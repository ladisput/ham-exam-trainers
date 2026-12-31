"""The ham radio pages as Red Loom shows them: its colors, letters and square corners, its bar at the bottom, and no screen in the way.
tools/acp.py calls trainer() and hub() on the exported pages. The website in web/ keeps its own look. Lessons, order and drawings are untouched.
Every change to a page is checked: if the page it expects has changed, the export stops and says where."""
import os
import re

LOOK = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "acp", "look")
INK, RED = "#0a0a0a", "#c11616"


def css(name):
    with open(os.path.join(LOOK, name + ".css"), encoding="utf-8") as f:
        return f.read()


def swap(text, pairs):
    return re.sub("|".join(map(re.escape, sorted(pairs, key=len, reverse=True))), lambda m: pairs[m[0]], text)


def change(html, *pairs):
    for old, new in pairs:
        assert html.count(old) == 1, f"{html.count(old)} times in the page: {old}"
        html = html.replace(old, new)
    return html


def weave(name, base, warp, weft, scale):
    """Ham radio's own weave ("plain" in tools/acp.py: two over, two under), as a fill for the pictures."""
    x, y = 9, 7
    over = "".join(f"M{i * x - .5} {j * y + y / 2}h{x + 1}" for j in range(4) for i in range(4) if (i // 2 + j // 2) % 2 == 0)
    down = "".join(f"M{i * x + x / 2} 0V{4 * y}" for i in range(0, 4, 2))
    return (f'<defs><pattern id="{name}" width="{4 * x}" height="{4 * y}" patternUnits="userSpaceOnUse" patternTransform="scale({scale})">'
            f'<path d="M0 0H{4 * x}V{4 * y}H0Z" fill="{base}"/><path d="{down}" stroke="{warp}" stroke-width="1.2"/><path d="{over}" stroke="{weft}" stroke-width="5"/></pattern>')


def technician(art):
    art = change(art, ('<path d="M575.0 318.0L562.0 206.0" stroke="#ffd98a"', '<path d="M575.0 318.0L562.0 206.0" stroke="#8a7d7c"'), ('fill="url(#tn)"', 'fill="url(#weave-t)"'))
    art = swap(art, {"#ffc24a": "#fff", "#ff9c45": "#fff", "#ff7747": "#ffdcdc", "#f26a4b": "#ddd3d2", "#d94f4a": "#cbbfbe", "#b53a50": "#8a7d7c", "#8d2c4e": "#6a5e5e",
                     "#6d2449": "#352b2c", "#4a1b40": "#1d1617", "#ffe3a3": "#e9dddc", "#fff3cf": RED, "#7a2649": "#574c4c", "#32142f": INK, "#26102a": "#000",
                     "#ffd166": "#ffe9e4", "#ffb25e": "#8a7d7c", "#1f0d25": INK})
    return art.replace("<defs>", weave("weave-t", "#a80f0f", "#7c0a0a", "#d11d1d", 1.5), 1)


def general(art):
    art = swap(art, {"#1531d8": RED, "#3b6cff": "#cf2020", "#8db9ff": "#e84a42", "#0c7fb0": "#3b0a0b", "#0a5a9e": "#210506", "#092f7a": "#120203", "#a9c4ff": "#ffb9b2",
                     "#e4edff": "#ffe4e0", "#b9d6ff": "#ff9d94", "#d9e9ff": "#ffd2cc", "#d79b45": "#b9aba9", "#5fb0dd": "#b24a46", "#0a1a55": INK, "#ffd166": "#ff5a4a",
                     'fill="#f3c969"': 'fill="url(#weave-g)"'})
    return art.replace("<defs>", weave("weave-g", "#f1ebe9", "#cfc2c0", "#ffffff", 1.1), 1)


def extra(art):
    art = change(art, ('fill="url(#em)"', 'fill="url(#weave-e)"'))
    named = {"#ff5a3c": "#f23030", "#ffd166": "#f23030", "#0b0d2a": INK, "#1b2257": "#170b0c", "#3a4a94": "#4a1012"}

    def gray(m):  # the night sky's blues and creams, as grays with a little warmth
        if m[0] in named:
            return named[m[0]]
        r, g, b = (int(m[0][i:i + 2], 16) for i in (1, 3, 5))
        light = .3 * r + .59 * g + .11 * b
        return "#%02x%02x%02x" % (min(255, int(light * 1.04)), int(light * .97), int(light * .97))
    return re.sub(r"#[0-9a-f]{6}", gray, art).replace("<defs>", weave("weave-e", "#e9e2e1", "#cfc6c5", "#ffffff", 1.1), 1)


def wider(art):
    """The hills repeat every 1600 units but were drawn only 2400 wide, so on a big screen the land stopped short of the edges."""
    art, n = re.subn(r'<path [^>]*?d="M-800 540[^>]*/>', lambda m: "".join(f'<g transform="translate({x})">{m[0]}</g>' for x in (-1600, 1600)) + m[0], art)
    assert n > 1, n
    # straight down, so the copies meet without a seam
    return re.sub(r'<linearGradient id="t([123])"[^>]*>', r'<linearGradient id="t\1" x1="0" y1="0" x2="0" y2="1">', art)


def layers(art):
    """A moving part makes the browser draw everything it overlaps again, every frame. So the picture is one still layer,
    with the small moving parts (the dots, the inner rings) together in a second one. The wide rings stand still."""
    moving = []

    def lift(m):
        r = re.search(r' r="(\d+)"', m[0])
        if m[1] == "rg" and int(r[1]) > 80:
            return m[0].replace('class="rg" ', "")
        moving.append(m[0])
        return ""
    still = re.sub(r'<(?:path|circle) class="(rg|hop)"[^>]*/>', lift, art)
    assert moving and 'class="hop"' not in still
    svg = re.match(r"<svg[^>]*>", art)[0].replace(' class="art"', "")
    return '<div class="art" aria-hidden="true">' + still.replace(' class="art"', "", 1) + svg.replace("<svg", '<svg class="mv"', 1) + "".join(moving) + "</svg></div>"


ART = {"technician": technician, "general": general, "extra": extra}
ICON = {  # 24 by 24, drawn with a line, like the ones the pages already have
    "home": '<path d="M3.5 11L12 4l8.5 7M5.5 9.5V20h13V9.500M10 20v-5.500h4V20"/>',
    "course": '<path d="M12 6.5C10 5 7 4.5 3.5 4.7V18.5C7 18.3 10 18.8 12 20.3C14 18.8 17 18.3 20.5 18.5V4.7C17 4.5 14 5 12 6.5ZM12 6.5V20"/>',
    "practice": '<path d="M3.5 17.5A9 9 0 1 1 20.5 17.5M12 15.5L16 8.5M12 17.2v.1"/>',
    "topics": '<path d="M4 5.5h7v6H4zM13.5 5.5H20v6h-6.5zM4 14h7v6H4zM13.5 14H20v6h-6.5z"/>',
    "more": '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h7M15 17h5"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="13" cy="17" r="2"/>'}
TABS = (("course", "Courses"), ("practice", "Practice"), ("topics", "Topics"), ("more", "More"))


def icon(name):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICON[name]}</svg>'


def drawings(html):
    """Words inside the drawings, in Barlow Condensed at a quarter more: as wide as they were drawn for, and easier to read."""
    size = lambda m: f'{m[1]}{float(m[2]) * 1.25:g}px'
    rule = lambda m: re.sub(r"((?:\d{3} ))([\d.]+)px(?:/1)? Barlow,sans-serif", lambda f: size(f) + ' "Barlow Condensed",sans-serif', m[0])
    html, n = re.subn(r"\{[^{}]*font:\d{3} [\d.]+px Barlow,sans-serif;fill:[^{}]*\}|\{fill:[^{}]*font:\d{3} [\d.]+px Barlow,sans-serif[^{}]*\}", rule, html)
    assert n >= 12, n
    html = re.sub(r'(class="lbl[^>`]*?font-size:)([\d.]+)px', size, html)
    html = html.replace("font:600 ${z}px Barlow,sans-serif", "font:600 ${z*1.25}px 'Barlow Condensed',sans-serif")  # not on Technician's page
    assert "z}px Barlow" not in html
    html = html.replace("c='mute',z=11)=>`<text", "c='mute',z=11)=>(c=c==='amber'?'light-dark(#875800,#d9942b)':c)&&`<text")  # amber words were too pale to read
    # two places where words sat on top of each other
    for scene, old, new in (("azmap", "(n==='Honolulu'?14:4)", "(n==='Sydney'?22:n==='Honolulu'?14:4)"), ("['Path',-150]", "i===2?Y(a)-6", "i>1?Y(a)-6")):
        if scene in html:
            html = change(html, (old, new))
    return change(html, ("(x,y,t,a='middle',s=11,cl='lbl')=>`<text class=\"${cl}\" x=\"${x}\" y=\"${y}\" style=\"font-size:${s}px", "(x,y,t,a='middle',s=11,cl='lbl')=>`<text class=\"${cl}\" x=\"${x}\" y=\"${y}\" style=\"font-size:${s*1.3}px"), (".circ .aqlb{font-size:11px", ".circ .aqlb{font-size:13px"))


def common(html, style):
    html = re.sub(r"border-radius:(?!50%|0)[^;}\"']+", "border-radius:0", html)
    html = re.sub(r"(?<![\w-])Barlow(?! Condensed)(?=,)", "Inter", html)  # the drawings stay in Barlow Condensed
    return html.replace("</style>", css(style) + "</style>", 1)


def trainer(html, exam):
    html, n = re.subn(r'<svg class="art".*?</svg>', lambda m: layers(ART[exam](m[0] if exam == "general" else wider(m[0]))), html, flags=re.S)
    assert n == 1, exam
    html = drawings(html)
    html, n = re.subn(r"function tabbar\(on\)\{.*\n", lambda m: (
        "function tabbar(on){app.classList.add('tabbed');return`<nav class=\"tabbar\" aria-label=\"Main\"><a href=\"../\">" + icon("home") + "Home</a>"
        + "".join(f'<button data-ct="{k}" aria-pressed="${{on===\'{k}\'}}">{icon(k)}{l}</button>' for k, l in TABS) + "</nav>`}\n"
        # the same screen for the other licenses
        "const lsw=t=>`<nav class=\"lsw\" aria-label=\"License\">${[['technician','Technician'],['general','General'],['extra','Extra']].map(([k,n])=>`<a href=\"${k===CFG.exam?'#'+t:`../${k}/#${t}`}\"${k===CFG.exam?' aria-current=\"page\"':''}>${n}</a>`).join('')}</nav>`;\n"), html)
    assert n == 1, exam
    return common(change(
        html,
        ('<a class="hhome" href="../">All licenses</a>', '<a class="hhome" href="../../">Red Loom</a>'),
        # opens on the course. "Help me choose" is there for whoever wants it
        ("if(!pc().hi){welcome();return true}", ""),
        ("if(sec==='topics'||sec==='more'||tab!=='course')return false;courseHome();return true", "if(sec==='topics'||sec==='more'||tab!=='course')return false;sec='course';courseHome();return true"),
        ("${prog?'':installTip()}`;", "${tabbar('')}`;"),
        # how to install the app is on the More screen only
        ("${fresh?installTip():''}", ""),
        ('${installTip()}<div class="card meter">', '<div class="card meter">'),
        ('id="sback">Choose something else</button></div></main>`;', 'id="sback">Choose something else</button></div></main>${tabbar(\'\')}`;'),
        # #course, #practice, #topics and #more open that screen, for the links from the other pages
        ("function route(){if(CFG.course", "function route(){const to=location.hash.match(/^#(course|practice|topics|more)$/);if(to){goSec(to[1]);return}if(CFG.course"),
        ('<header class="chero">', '${lsw(\'course\')}<header class="chero">'),
        ('<div class="chint"><p>', '${lsw(\'practice\')}<div class="chint"><p>'),
        ('  <div class="find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><input id="find"', '  ${lsw(\'topics\')}<div class="find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><input id="find"'),
    ), "trainer")


def hub(html):
    exams = iter(ART)

    def picture(m):
        return layers(ART[next(exams)](m[0]))
    html, n = re.subn(r'<svg class="art".*?</svg>', picture, html, flags=re.S)
    assert n == 3
    for exam in ART:  # each card opens its course or its practice exams, instead of being one big link
        html = change(html, (f'<a class="lic {exam}" href="{exam}/"', f'<div class="lic {exam}"'))
        html, n = re.subn(rf'(<div class="lic {exam}".*?<h3>)(.*?)(</h3>.*?</div>)<i></i></div></a>', lambda m: (
            f'{m[1]}<a href="{exam}/#course">{m[2]}</a>{m[3]}<div class="go2"><a href="{exam}/#course" aria-label="{m[2]} course">Course</a>'
            f'<a href="{exam}/#practice" aria-label="{m[2]} practice exams">Practice exams</a></div></div></div>'), html, count=1, flags=re.S)
        assert n == 1, exam
    start, end = html.index("const N={"), html.index("const ST=[")
    html = html[:start] + (
        "const dk=matchMedia('(prefers-color-scheme:dark)').matches,N={a:'#0a0a0a',b:'#ffffff',c:'#c11616',k:'#ffffff'},G={a:'#c11616',b:'#ffffff',c:'#ff8f86',k:'#ffffff'},\n"
        " T=dk?{a:'#0b0708',b:'#f23030',c:'#8a7d7c',k:'#ffffff'}:{a:'#ffffff',b:'#c11616',c:'#a39897',k:'#0a0a0a'};\n") + html[end:]
    sky = "cx.fillStyle=c.sky;cx.fillRect(0,0,W,H);"
    bar = ('<nav class="tabbar" aria-label="Main"><a href="./" aria-current="page">' + icon("home") + "Home</a>"
           + "".join(f'<a href="technician/#{k}" data-to="{k}">{icon(k)}{l}</a>' for k, l in TABS) + "</nav>")
    return common(change(
        html,
        # the canvas draws the wave alone. The color and the loom lines are behind it, and change only when they have to
        (sky, "cx.clearRect(0,0,W,H);"),
        ("hdr.style.setProperty('--a',sky);hdr.style.setProperty('--k',t<.5?A.k:B.k);", "if(sky!==was){was=sky;hdr.style.setProperty('--a',sky);hdr.style.setProperty('--k',t<.5?A.k:B.k)}"),
        ("$('#sc').setAttribute('transform',`translate(${W/2-x*step} 0)`);", "const at=W/2-x*step;if(at!==slid)$('#sc').setAttribute('transform',`translate(${slid=at} 0)`);"),
        ("let W=0,H=0,D=1,step=118;", "let W=0,H=0,D=1,step=118,was,slid,lo=0,hi=0;"),
        ("t.append(e)});paint(0)}", "t.append(e)});slid=null;place();paint(0)}\nfunction place(){const r=hdr.getBoundingClientRect().top;lo=$('#cta').getBoundingClientRect().bottom-r;hi=$('.rx').getBoundingClientRect().top-r}"),
        ("const c=read(),lo=$('#cta').getBoundingClientRect().bottom-hdr.getBoundingClientRect().top,hi=$('.rx').getBoundingClientRect().top-hdr.getBoundingClientRect().top,off", "const c=read(),off"),
        ("$('#fq').textContent=(p*Math.pow(q/p,fr)).toFixed(3)+' MHz';", "const mhz=(p*Math.pow(q/p,fr)).toFixed(3)+' MHz';if($('#fq').textContent!==mhz)$('#fq').textContent=mhz;"),
        # it starts on the dark 20 meter stop
        ("home=ST.findIndex(s=>s.n==='2 meters')", "home=ST.findIndex(s=>s.f==='14.160')"),
        # pictures off the screen stand still
        ("/* ---- Try one */", "const eye=new IntersectionObserver(l=>l.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)));document.querySelectorAll('.lic .art').forEach(a=>eye.observe(a));\n/* ---- Try one */"),
        ("document.querySelector(`a[href=\"${e.id}/\"].lic .b div`)", "document.querySelector(`.lic.${e.id} .b div`)"),
        # the bar goes to the license they were last in
        ("let best=null;", "let best=null,lately=null;"),
        ("if(!P)continue;", "if(!P)continue;if(!lately||(P.ts||0)>lately.ts){lately={ts:P.ts||0};document.querySelectorAll('[data-to]').forEach(a=>{a.href=`${e.id}/#${a.dataset.to}`})}"),
        ("<main>", bar + "\n<main>"),
    ), "hub")
