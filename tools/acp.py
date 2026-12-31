#!/usr/bin/env python3
"""Export the ACP.us party app, Red Loom: its front page plus the website as its first course, as the app's repository (acp-devs/redloom on forgejo.acp.us).

Usage:
  python3 tools/acp.py export <folder>                after `tools/web.py build`; <folder> is a clone of the app's repository
  python3 tools/acp.py register <registry> <folder>   after committing in <folder>; <registry> is a clone of acp-devs/app-registry

export copies acp/app/ (the Go server, flake and docs) acp/home/ (site/) and web/ (site/radio/) into <folder>. It replaces those files and
leaves the rest, .git included. Each page gets acp/app/report.html, which sends page errors to the party's error
tracker, so each trainer's version changes too: otherwise phones would keep a copy without it.
register adds the app to the registry, or moves it to <folder>'s latest commit. It needs Nix, but no access to the
party's Forgejo. How it all fits together: acp/README.md.
"""
import hashlib, json, os, re, shutil, subprocess, sys

from PIL import Image, ImageDraw

import acp_look

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP, HOME, WEB = os.path.join(ROOT, "acp", "app"), os.path.join(ROOT, "acp", "home"), os.path.join(ROOT, "web")
ENTRY = os.path.join(ROOT, "acp", "registry", "redloom")


def read(path):
    with open(path, encoding="utf-8", newline="") as f:
        return f.read()


def write(path, text):
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write(text)


def without_claude(html):
    """Drops progress syncing, which only works in the copies on claude.ai, and comments that name files in this project."""
    start = "\n(async()=>{\n  try{\n    if(!window.claude"
    if start in html:
        i = html.index(start)
        end = "\n  }catch(e){}\n})();\n"
        html = html[:i] + html[html.index(end, i) + len(end) - 1:]
    html = re.sub(r"/\*(?:(?!\*/).)*\*/\n?", lambda m: "" if re.search(r"tools/\w+\.py|SPEC\.md|\(S3\)|TWC-", m[0]) else m[0], html, flags=re.S)
    assert "claude" not in html.lower()
    return html


# The radio course's front page, where the party's version says something else than the website
PARTY = {
    "<b>Ham exam trainers</b>": '<a href="../" style="font:800 18px/1 var(--disp);letter-spacing:-.01em">Red Loom</a>',
    "<title>Ham exam trainers</title>": "<title>Ham radio | Red Loom</title>",
    "<h3>No account</h3><p>No sign-up and no tracking. Your progress stays on your device.</p>":
        "<h3>Your progress is yours</h3><p>It stays on your device. Nobody else sees what you got wrong.</p>",
}


LICENSES = {"technician": "Talk across town and your whole region.", "general": "Reach other continents by bouncing off the sky.",
            "extra": "Every frequency hams are allowed to use."}


# How courses are told apart on the front page. The rules, and why, are in acp/README.md; courses() stops the export if one is broken.
COLORS = ("white", "red", "black")


def wave(n, m):
    return abs(n % (2 * m) - m)


# Each weave is a 24 by 24 repeat: true where the colored thread is on top. They differ in shape, not only in detail, so they still read on a phone.
WEAVES = {
    "plain": lambda x, y: (x // 2 + y // 2) % 2 == 0,
    "diagonal": lambda x, y: (x + y) % 8 < 4,
    "diamonds": lambda x, y: 3 <= wave(x, 6) + wave(y, 6) < 6,
    "zigzag": lambda x, y: (y + wave(x, 4)) % 6 < 3,
    "blocks": lambda x, y: (x // 6 + y // 6) % 2 == 0,
    "rows": lambda x, y: y % 6 < 3,
    "columns": lambda x, y: x % 6 < 3,
    "windows": lambda x, y: x % 8 < 2 or y % 8 < 2,
    "rings": lambda x, y: int(max(abs(x % 12 - 5.5), abs(y % 12 - 5.5))) in (0, 1, 4),
    "arrows": lambda x, y: (x + wave(y, 6)) % 12 < 5,
    "dots": lambda x, y: (x % 8 < 3 and y % 8 < 3) or ((x + 4) % 8 < 3 and (y + 4) % 8 < 3),
    "triangles": lambda x, y: wave(x, 6) <= y % 12 // 2,
}


# One plain drawing per subject, 24 by 24, in the color of the words
ICONS = {
    "radio": '<path d="M12 10v12M7 22h10M8.5 13.5a5 5 0 1 1 7 0M5.5 16.5a9.2 9.2 0 1 1 13 0"/>',
}


def tiles():
    """The weaves as the page reads them: 24 rows of 24 bits."""
    return {name: [sum(1 << x for x in range(24) if on(x, y)) for y in range(24)] for name, on in WEAVES.items()}


def alike(a, b):
    """The least two weaves differ, however they are laid over each other: 0 is the same cloth, 1 the exact opposite."""
    turned = [[(r << d | r >> 24 - d) & 0xFFFFFF for r in b] for d in range(24)]
    return min(sum(bin(a[y] ^ t[(y + d) % 24]).count("1") for y in range(24)) for t in turned for d in range(24)) / 576


def band(tag, color, weave, name, line, note, attributes="", part=1.0, icon=""):
    drawing = f'<svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>' if icon else ""
    return (f'<{tag} class="b c{COLORS.index(color)}" data-w="{list(WEAVES).index(weave)}" data-part="{part:.2f}"{attributes}><canvas aria-hidden="true"></canvas>'
            f'<span class="tx">{drawing}<b>{name}</b><i>{line}</i><span class="n">{note}</span></span></{tag}>')


def check(subjects):
    """Stop the export when two courses could be mistaken for each other."""
    cloth = tiles()
    names = list(cloth)
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            if alike(cloth[a], cloth[b]) < 0.2:
                sys.exit(f"Courses: the weaves {a} and {b} look too much alike")
    for key in ("weave", "icon", "name"):
        used = [s[key] for s in subjects]
        for value in used:
            if used.count(value) > 1:
                sys.exit(f"Courses: two subjects have the same {key}: {value}")
    groups = [s["group"] for s in subjects]
    if any(g in groups[:i] and groups[i - 1] != g for i, g in enumerate(groups)):
        sys.exit("Courses: keep the subjects of a group together. Then showing one group can never put two bands of the same color side by side")
    for s, following in zip(subjects, subjects[1:] + [None]):
        run = [(s["name"], s["color"])] + [(l[2], l[5]) for l in s["levels"] if len(s["levels"]) > 1]
        after = [(following["name"], following["color"])] if following else []
        for (a, x), (b, y) in list(zip(run, run[1:] + after)) + [(p, q) for p in run[:1] for q in after]:
            if x == y:
                sys.exit(f"Courses: {a} and {b} can be neighbors and are both {x}")


def courses(subjects):
    """The courses on the front page. One subject shows its licenses straight away. More than one, and each subject is a band that opens.
    A subject is {name, line, group, color, weave, icon, levels: [(id, address, name, line, note, color)]}. Past six, buttons show one group at a time."""
    check(subjects)
    def level(s, k):
        id, href, name, line, note, color = s["levels"][k]
        return band("a", color, s["weave"], name, line, note, f' id="l-{id}" href="{href}"', (k + 1) / len(s["levels"]))
    if len(subjects) == 1:
        s = subjects[0]
        return (f'  <h2><svg viewBox="0 0 24 24" aria-hidden="true">{s["icon"]}</svg>{s["name"]}</h2>\n  <p>{s["line"]}</p>\n  <div class="cl one">'
                + "".join(level(s, k) for k in range(len(s["levels"]))) + "</div>")
    out = "  <h2>Courses</h2>\n"
    if len(subjects) > 6:
        out += '  <div class="fl" role="group" aria-label="Show">' + "".join(
            f'<button value="{g}" aria-pressed="{"false" if g else "true"}">{g or "All"}</button>' for g in dict.fromkeys([""] + [s["group"] for s in subjects])) + "</div>\n"
    else:
        out += '  <p>Pick a subject to see what’s in it.</p>\n'
    out += '  <div class="cl">'
    for s in subjects:
        look, group = (s["color"], s["weave"], s["name"], s["line"]), f' data-g="{s["group"]}"'
        if len(s["levels"]) == 1:
            id, href, _, _, note, _ = s["levels"][0]
            out += band("a", *look, note, f' id="l-{id}" href="{href}"{group}', icon=s["icon"])
        else:
            out += (f"<details{group}>" + band("summary", *look, ", ".join(l[2] for l in s["levels"]), icon=s["icon"])
                    + f'<div class="lv c{COLORS.index(s["color"])}">' + "".join(level(s, k) for k in range(len(s["levels"]))) + "</div></details>")
    return out + "</div>"


def home(site, hub):
    """Red Loom's own front page, icons and manifest. Numbers come from the courses themselves."""
    exams = json.loads(re.search(r"const E=(\[.*?\]);", hub).group(1))
    page = read(os.path.join(HOME, "index.html"))
    radio = {"name": "Ham radio", "line": "Reach people when the phones and the internet are down.", "group": "Communication", "color": "black", "weave": "plain", "icon": ICONS["radio"], "levels": [
        (e["id"], f'radio/{e["id"]}/', e["name"], LICENSES[e["id"]], f'{e["les"]} lessons, {e["n"]} questions', COLORS[i % 3]) for i, e in enumerate(exams)]}
    for key, value in {"courses": courses([radio]), "weaves": json.dumps(list(tiles().values())), "exams": json.dumps([{k: e[k] for k in ("id", "name", "ls", "les")} for e in exams])}.items():
        page = page.replace("{{" + key + "}}", value)
    write(os.path.join(site, "index.html"), page)
    os.makedirs(os.path.join(site, "fonts"))
    for font in ["fonts.css", "OFL.txt"] + re.findall(r"url\((.*?)\)", read(os.path.join(WEB, "fonts", "fonts.css"))):
        shutil.copy(os.path.join(WEB, "fonts", font), os.path.join(site, "fonts", font))
    shutil.copy(os.path.join(HOME, "inter.woff2"), os.path.join(site, "fonts", "inter.woff2"))
    for folder in (os.path.join(site, "fonts"), os.path.join(site, "radio", "fonts")):
        write(os.path.join(folder, "OFL.txt"), "Inter: Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)\n" + read(os.path.join(folder, "OFL.txt")))
    threads = [tuple(map(int, t)) for t in re.findall(r"M(\d+) (\d+)h(\d+)v(\d+)", read(os.path.join(ENTRY, "icon.svg")))]
    for name, size in (("icon-192", 192), ("icon-512", 512), ("apple-touch-icon", 180)):
        big, unit = Image.new("RGB", (size * 4, size * 4), "#c11616"), size * 4 / 40  # drawn at 4x; the mark fills 24 of 40, inside every mask
        draw = ImageDraw.Draw(big)
        for x, y, w, h in threads:
            draw.rectangle([(8 + x) * unit, (8 + y) * unit, (8 + x + w) * unit - 1, (8 + y + h) * unit - 1], fill="#ffeeda")
        big.resize((size, size), Image.LANCZOS).save(os.path.join(site, name + ".png"), optimize=True)
    write(os.path.join(site, "manifest.webmanifest"), json.dumps({
        "name": "Red Loom", "short_name": "Red Loom", "id": "./", "start_url": "./", "scope": "./", "display": "standalone",
        "background_color": "#ffffff", "theme_color": "#ffffff", "description": "Skills courses and practice exams. Works offline.",
        "icons": [{"src": f"icon-{s}.png", "sizes": f"{s}x{s}", "type": "image/png", "purpose": p} for s, p in ((192, "any"), (512, "any"), (512, "maskable"))]}, indent=1) + "\n")


def offline(site):
    """The front pages' offline copy. Runs last, because its version covers the finished pages."""
    files = ["./", "radio/", "manifest.webmanifest", "icon-192.png", "apple-touch-icon.png"]
    files += [f"{d}fonts/{f}" for d in ("", "radio/") for f in sorted(os.listdir(os.path.join(site, "fonts"))) if f != "OFL.txt" and os.path.exists(os.path.join(site, d + "fonts", f))]
    digest = hashlib.sha256()
    for f in files:
        with open(os.path.join(site, f, "index.html") if f.endswith("/") else os.path.join(site, f), "rb") as source:
            digest.update(source.read())
    write(os.path.join(site, "sw.js"), read(os.path.join(HOME, "sw.js")).replace("__VERSION__", digest.hexdigest()[:12]).replace("__FILES__", json.dumps(files, indent=0)))


def export(out):
    site = os.path.join(out, "site")
    if os.path.isdir(site):
        shutil.rmtree(site)
    shutil.copytree(APP, out, dirs_exist_ok=True)
    radio = os.path.join(site, "radio")
    shutil.copytree(WEB, radio, ignore=shutil.ignore_patterns("_headers"))  # Cloudflare's settings
    hub = read(os.path.join(radio, "index.html"))
    for old, new in PARTY.items():
        assert hub.count(old) == 1, old
        hub = hub.replace(old, new)
    hub = acp_look.hub(hub)
    # saves both front pages for offline use, also for people who come straight here
    hub = hub.replace("</body>", "<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('../sw.js').then(r=>r.update()).catch(()=>{}))</script>\n</body>")
    write(os.path.join(radio, "index.html"), hub)
    home(site, hub)
    shutil.copy(os.path.join(HOME, "inter.woff2"), os.path.join(radio, "fonts", "inter.woff2"))
    for exam in ("general", "extra"):  # the pages use "web" here; "url" is for the copy on claude.ai
        path = os.path.join(radio, exam, "courses", "_course.json")
        text, n = re.subn(r'\n *"url": "https://claude\.ai/[^"]*",', "", read(path))
        assert n == 1, path
        write(path, text)
    report = read(os.path.join(APP, "report.html"))
    for d, _, files in os.walk(site):
        if "index.html" not in files:
            continue
        page = os.path.join(d, "index.html")
        html = read(page)
        assert "<script>" in html, page
        html = without_claude(html)
        exam = os.path.basename(d)
        if exam in acp_look.ART:
            html = acp_look.trainer(html, exam)
        html = html.replace("<script>", report + "<script>", 1)
        if "sw.js" in files and d != site:
            worker = read(os.path.join(d, "sw.js"))
            old, exam = re.search(r'const VERSION = "([0-9a-f]{12})@(\w+)"', worker).groups()
            new = hashlib.sha256((old + html).encode()).hexdigest()[:12]
            assert f"{old}@{exam}" in html, page
            html = html.replace(f"{old}@{exam}", f"{new}@{exam}")
            worker = worker.replace('"../fonts/fonts.css"', '"../fonts/fonts.css",\n"../fonts/inter.woff2"')
            assert "inter.woff2" in worker
            write(os.path.join(d, "sw.js"), worker.replace(f"{old}@{exam}", f"{new}@{exam}").replace(" Generated by tools/web.py;", ""))
        write(page, html)
    offline(site)
    print(f"Exported to {out}. Run `nix flake check` there, then commit.")


def register(registry, app):
    name, repo = "app-redloom", "https://forgejo.acp.us/acp-devs/redloom"
    git = lambda *a: subprocess.run(["git", "-C", app, *a], check=True, capture_output=True, text=True).stdout.strip()
    assert not git("status", "--porcelain"), f"commit the changes in {app} first"
    rev = git("rev-parse", "HEAD")
    shutil.copytree(os.path.join(ROOT, "acp", "registry"), os.path.join(registry, "apps"), dirs_exist_ok=True)

    path = os.path.join(registry, "flake.nix")
    text, url = read(path), f"git+{repo}?ref=main&rev={rev}&shallow=1"
    block = f'    {name} = {{\n      inputs.nixpkgs.follows = "nixpkgs";\n      url = "{url}";\n    }};\n'
    text = re.sub(rf"    {name} = {{\n.*?\n    }};\n", "", text, flags=re.S)
    after = re.search(r'    app-calendar\.url = "[^"]*";\n', text)
    write(path, text[:after.end()] + block + text[after.end():])

    # What `nix flake lock` would write. It reads the same commit from <folder>, so it works before the push too
    fetched = json.loads(subprocess.run(["nix", "flake", "prefetch", "--json", f"git+file://{app}?ref=main&rev={rev}&shallow=1"],
                                        check=True, capture_output=True, text=True).stdout)
    path = os.path.join(registry, "flake.lock")
    lock = json.loads(read(path))
    pin = {"ref": "main", "rev": rev, "shallow": True, "type": "git", "url": repo}
    lock["nodes"][name] = {"inputs": {"nixpkgs": ["nixpkgs"]}, "locked": {"lastModified": fetched["locked"]["lastModified"], "narHash": fetched["hash"], **pin},
                           "original": pin}
    lock["nodes"] = dict(sorted(lock["nodes"].items()))
    lock["nodes"]["root"]["inputs"] = dict(sorted({**lock["nodes"]["root"]["inputs"], name: name}.items()))
    write(path, json.dumps(lock, indent=2, ensure_ascii=False) + "\n")

    # .forgejo/CODEOWNERS lists apps in order, each owned by its maintainers
    path = os.path.join(registry, ".forgejo", "CODEOWNERS")
    maintainers = re.search(r"maintainers = \[ (.*?) \];", read(os.path.join(registry, "apps", "redloom", "default.nix"))).group(1)
    line = "apps/redloom/.* " + " ".join("@" + m.strip('"') for m in maintainers.split())
    lines = [l for l in read(path).rstrip("\n").split("\n") if not l.startswith("apps/redloom/")]
    first = next(i for i, l in enumerate(lines) if l.startswith("apps/"))
    write(path, "\n".join(lines[:first] + sorted(lines[first:] + [line])) + "\n")
    print(f"Registered redloom at {rev[:10]} in {registry}. Commit there and open a pull request.")


if __name__ == "__main__":
    paths = [os.path.abspath(p) for p in sys.argv[2:]]
    if sys.argv[1:2] == ["export"] and len(paths) == 1:
        export(*paths)
    elif sys.argv[1:2] == ["register"] and len(paths) == 2:
        register(*paths)
    else:
        sys.exit(__doc__)
