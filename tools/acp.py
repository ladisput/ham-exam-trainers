#!/usr/bin/env python3
"""Export the website as the ACP.us party app's repository (acp-devs/ham-trainers on forgejo.acp.us).

Usage:
  python3 tools/acp.py export <folder>                after `tools/web.py build`; <folder> is a clone of the app's repository
  python3 tools/acp.py register <registry> <folder>   after committing in <folder>; <registry> is a clone of acp-devs/app-registry

export copies acp/app/ (the Go server, flake and docs) and web/ (as site/) into <folder>. It replaces those files and
leaves the rest, .git included. Each page gets acp/app/report.html, which sends page errors to the party's error
tracker, so each trainer's version changes too: otherwise phones would keep a copy without it.
register adds the app to the registry, or moves it to <folder>'s latest commit. It needs Nix, but no access to the
party's Forgejo. How it all fits together: acp/README.md.
"""
import hashlib, json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP, WEB = os.path.join(ROOT, "acp", "app"), os.path.join(ROOT, "web")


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


def export(out):
    site = os.path.join(out, "site")
    if os.path.isdir(site):
        shutil.rmtree(site)
    shutil.copytree(APP, out, dirs_exist_ok=True)
    shutil.copytree(WEB, site, ignore=shutil.ignore_patterns("_headers"))  # Cloudflare's settings
    for exam in ("general", "extra"):  # the pages use "web" here; "url" is for the copy on claude.ai
        path = os.path.join(site, exam, "courses", "_course.json")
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
        html = html.replace("<script>", report + "<script>", 1)
        if "sw.js" in files:
            worker = read(os.path.join(d, "sw.js"))
            old, exam = re.search(r'const VERSION = "([0-9a-f]{12})@(\w+)"', worker).groups()
            new = hashlib.sha256((old + html).encode()).hexdigest()[:12]
            assert f"{old}@{exam}" in html, page
            html = html.replace(f"{old}@{exam}", f"{new}@{exam}")
            write(os.path.join(d, "sw.js"), worker.replace(f"{old}@{exam}", f"{new}@{exam}"))
        write(page, html)
    print(f"Exported to {out}. Run `nix flake check` there, then commit.")


def register(registry, app):
    name, repo = "app-ham-trainers", "https://forgejo.acp.us/acp-devs/ham-trainers"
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
    maintainers = re.search(r"maintainers = \[ (.*?) \];", read(os.path.join(registry, "apps", "ham-trainers", "default.nix"))).group(1)
    line = "apps/ham-trainers/.* " + " ".join("@" + m.strip('"') for m in maintainers.split())
    lines = [l for l in read(path).rstrip("\n").split("\n") if not l.startswith("apps/ham-trainers/")]
    first = next(i for i, l in enumerate(lines) if l.startswith("apps/"))
    write(path, "\n".join(lines[:first] + sorted(lines[first:] + [line])) + "\n")
    print(f"Registered ham-trainers at {rev[:10]} in {registry}. Commit there and open a pull request.")


if __name__ == "__main__":
    paths = [os.path.abspath(p) for p in sys.argv[2:]]
    if sys.argv[1:2] == ["export"] and len(paths) == 1:
        export(*paths)
    elif sys.argv[1:2] == ["register"] and len(paths) == 2:
        register(*paths)
    else:
        sys.exit(__doc__)
