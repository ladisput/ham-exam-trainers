#!/usr/bin/env python3
"""Check the ACP.us party app (tools/acp.py) the way the platform runs it: the app on a Unix socket, behind a stand-in for the
platform's nginx that adds its Content Security Policy and serves the static package itself.
Opens every lesson, topic and reference page of an exam at 375px wide, and reports blocked scripts, styles or requests,
page errors, and sideways scrolling. Then it checks the offline copy and that a page error reaches the server.

Usage: CHROME=/path python3 tools/test_acp.py <app binary> <static package> <exam> [part/parts]
       ... serve [port]    only runs the app, to look at it or to point another test at it
The two paths are what `nix build .#ham-trainers` and `nix build .#static` make in the exported repository."""
import asyncio, http.client, http.server, json, os, socket, subprocess, sys, tempfile, threading, time

BINARY, STATIC, WHAT = sys.argv[1:4]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# lib/app/content-security-policy.nix in the registry: what nginx adds to every answer, and what it adds when the app sends no policy
BASE = ("base-uri 'self'; child-src 'self'; connect-src 'self'; font-src 'self' https://fonts.gstatic.com; form-action 'self'; frame-ancestors 'self'; "
        "frame-src 'self'; img-src 'self' blob: data:; manifest-src 'self'; media-src 'self'; object-src 'none'; worker-src 'self'")
FALLBACK = ["script-src 'self'", "style-src 'self' https://fonts.googleapis.com"]
SOCKET = os.path.join(tempfile.mkdtemp(), "http.sock")
errors_posted = []


class Unix(http.client.HTTPConnection):
    def connect(self):
        self.sock = socket.socket(socket.AF_UNIX); self.sock.connect(SOCKET)


class Nginx(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def answer(self, status, headers, body):
        self.send_response(status)
        for k, v in headers: self.send_header(k, v)
        self.send_header("Content-Security-Policy", BASE)
        if not any(k.lower() == "content-security-policy" for k, _ in headers):
            for p in FALLBACK: self.send_header("Content-Security-Policy", p)
        if status != 304: self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD": self.wfile.write(body)
    def do_GET(self):
        f = os.path.join(STATIC, self.path.split("?")[0].lstrip("/"))
        if os.path.isfile(f) and self.command == "GET":  # served without reaching the app, cached for an hour
            kind = {"json": "application/json", "png": "image/png", "css": "text/css", "woff2": "font/woff2"}.get(f.rsplit(".", 1)[-1], "text/plain")
            return self.answer(200, [("Content-Type", kind), ("Cache-Control", "max-age=3600"), ("X-From", "static")], open(f, "rb").read())
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        c = Unix("app"); c.request(self.command, self.path, body, {k: v for k, v in self.headers.items() if k.lower() not in ("connection", "content-length")})
        r = c.getresponse(); data = r.read(); c.close()
        if self.path == "/errors": errors_posted.append((r.status, body.decode()))
        self.answer(r.status, [(k, v) for k, v in r.getheaders() if k.lower() not in ("content-length", "connection", "transfer-encoding", "date")], data)
    do_POST = do_HEAD = do_GET


def start(port=0):
    app = subprocess.Popen([os.path.join(BINARY, "bin", "ham-trainers")], env={"SOCKET_PATH": SOCKET}, stderr=subprocess.DEVNULL)
    while not os.path.exists(SOCKET): time.sleep(.05)
    web = http.server.ThreadingHTTPServer(("localhost", port), Nginx); web.daemon_threads = True
    threading.Thread(target=web.serve_forever, daemon=True).start()
    return app, web.server_address[1]


async def walk(exam, part, parts):
    from playwright.async_api import async_playwright
    app, port = start(); url = f"http://localhost:{port}/{exam}/"; bad = []
    load = lambda f: json.load(open(os.path.join(ROOT, "web", exam, f)))
    ls = json.load(open(os.path.join(ROOT, "exams", exam, "exam.json")))["ls"]
    pages = [f"#family-{f['id']}" for f in load("families/_index.json")["families"]] + [f"#ref-{r['id']}" for r in load("references/_index.json")["references"]]
    pages += [f"#lesson-{l['id']}" for u in load("courses/_course.json")["units"] for l in u["lessons"]] + ["", "../"]
    pages = pages[part - 1::parts]
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--no-sandbox"])
            async def context(**kw):
                c = await b.new_context(viewport={"width": 375, "height": 760}, **kw)
                await c.add_init_script("window.__csp=[];addEventListener('securitypolicyviolation',e=>__csp.push(e.effectiveDirective+' '+e.blockedURI+' '+e.sample))")
                return c
            async def visit(c, h):
                g = await c.new_page(); g.on("pageerror", lambda e: bad.append(f"{h or 'home'}: error {e}"))
                g.on("requestfailed", lambda r: bad.append(f"{h or 'home'}: {r.url} failed"))
                await g.goto(url + h if h != "../" else url + h); await g.wait_for_load_state("networkidle")
                state = await g.evaluate("""()=>({csp:__csp,wide:document.documentElement.scrollWidth,
                    seen:[...document.querySelectorAll('body>*')].filter(e=>e.offsetHeight).map(e=>e.id||e.tagName).join(),text:document.body.innerText})""")
                if state["csp"]: bad.append(f"{h or 'home'}: blocked {state['csp'][:3]}")
                if state["wide"] > 375: bad.append(f"{h or 'home'}: {state['wide']}px wide")
                if len(state["text"]) < 40: bad.append(f"{h or 'home'}: nothing on it but {state['text']!r}")
                opened.append((h, state["seen"])); await g.close()
            opened, c, gate = [], await context(service_workers="block"), asyncio.Semaphore(6)
            async def one(h):
                async with gate: await visit(c, h)
            await asyncio.gather(*map(one, pages))
            if part == 1:  # offline copy, then an error on the page
                c = await context(); g = await c.new_page(); await g.goto(url)
                await g.evaluate("navigator.serviceWorker.ready"); await g.reload(); await c.set_offline(True); await g.reload()
                try: await g.wait_for_function("navigator.serviceWorker.controller&&document.body.innerText.length>100", timeout=10000)
                except Exception: bad.append("doesn't open offline")
                await c.set_offline(False); await g.evaluate("setTimeout(()=>{throw new Error('test error')})"); await g.wait_for_timeout(500)
                if not any(s == 204 and "test error" in e for s, e in errors_posted): bad.append(f"the page error didn't arrive: {errors_posted}")
            elif errors_posted: bad.append(f"errors reported: {errors_posted[:3]}")
            await b.close()
        kinds = {}
        for h, seen in opened: kinds.setdefault((h.split("-")[0] or "home", seen), []).append(h)
        for (k, seen), hs in kinds.items(): print(f"{exam}: {len(hs)} {k} pages opened in {seen}")
    finally: app.terminate()
    for x in bad: print("PROBLEM", x)
    print(f"{exam} {part}/{parts}:", "PASS" if not bad else f"{len(bad)} problem(s)"); sys.exit(1 if bad else 0)


if WHAT == "serve":
    app, port = start(int(sys.argv[4]) if len(sys.argv) > 4 else 8080); print(f"http://localhost:{port}/", flush=True)
    try: app.wait()
    finally: app.terminate()
else:
    part, parts = map(int, (sys.argv[4] if len(sys.argv) > 4 else "1/1").split("/"))
    asyncio.run(walk(WHAT, part, parts))
