#!/usr/bin/env python3
"""Check the ACP.us party app (tools/acp.py) the way the platform runs it: the app on a Unix socket, behind a stand-in for the
platform's nginx that adds its Content Security Policy, with a stand-in for the party's sign-in that lets everyone in.
Opens every lesson, topic and reference page of an exam at 375px wide, and reports blocked scripts, styles or requests,
page errors, and sideways scrolling. Then it checks signing in, the offline copy, what happens when the sign-in runs out, and that a page error reaches the server.

Usage: CHROME=/path python3 tools/test_acp.py <package> <exam> [part/parts]
       ... serve [port]    only runs the app, to look at it or to point another test at it
<package> is what `nix build .#redloom` makes in the exported repository."""
import asyncio, base64, http.client, http.server, json, os, socket, subprocess, sys, tempfile, threading, time, urllib.parse

BINARY, WHAT = sys.argv[1:3]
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
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        c = Unix("app"); c.request(self.command, self.path, body, {k: v for k, v in self.headers.items() if k.lower() not in ("connection", "content-length")})
        r = c.getresponse(); data = r.read(); c.close()
        if self.path == "/errors": errors_posted.append((r.status, body.decode()))
        self.answer(r.status, [(k, v) for k, v in r.getheaders() if k.lower() not in ("content-length", "connection", "transfer-encoding", "date")], data)
    do_POST = do_HEAD = do_GET


KEY = os.path.join(os.path.dirname(SOCKET), "key.pem")
b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()
signins = []


class Provider(http.server.BaseHTTPRequestHandler):
    """Stands in for the party's sign-in: sends everyone straight back, signed in. /authorize?...&code is the nonce."""
    def log_message(self, *a): pass
    def reply(self, v):
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(json.dumps(v).encode())
    def do_GET(self):
        me, path, q = f"http://localhost:{self.server.server_address[1]}", *(self.path.split("?") + [""])[:2]
        if path == "/authorize":
            q = dict(urllib.parse.parse_qsl(q)); signins.append(q)
            self.send_response(303); self.send_header("Location", q["redirect_uri"] + "?" + urllib.parse.urlencode({"code": q["nonce"], "state": q["state"]})); self.end_headers()
        elif path == "/jwks":
            n = subprocess.run(["openssl", "rsa", "-in", KEY, "-noout", "-modulus"], capture_output=True, text=True, check=True).stdout.strip().split("=")[1]
            self.reply({"keys": [{"kty": "RSA", "kid": "1", "alg": "RS256", "use": "sig", "e": "AQAB", "n": b64(bytes.fromhex(n))}]})
        else:
            self.reply({"issuer": me, "authorization_endpoint": me + "/authorize", "token_endpoint": me + "/token", "jwks_uri": me + "/jwks", "id_token_signing_alg_values_supported": ["RS256"]})
    def do_POST(self):
        form = dict(urllib.parse.parse_qsl(self.rfile.read(int(self.headers["Content-Length"])).decode()))
        claims = {"iss": f"http://localhost:{self.server.server_address[1]}", "aud": "ham", "sub": "someone", "nonce": form["code"], "exp": int(time.time()) + 60}
        text = b64(b'{"alg":"RS256","kid":"1"}') + "." + b64(json.dumps(claims).encode())
        signature = subprocess.run(["openssl", "dgst", "-sha256", "-sign", KEY], input=text.encode(), capture_output=True, check=True).stdout
        self.reply({"access_token": "x", "token_type": "Bearer", "id_token": text + "." + b64(signature)})


def serve(handler, port=0):
    web = http.server.ThreadingHTTPServer(("localhost", port), handler); web.daemon_threads = True
    threading.Thread(target=web.serve_forever, daemon=True).start()
    return web


def start(port=0):
    subprocess.run(["openssl", "genrsa", "-out", KEY, "2048"], capture_output=True, check=True)
    web, provider = serve(Nginx, port), serve(Provider)
    app = subprocess.Popen([os.path.join(BINARY, "bin", "redloom")], stderr=subprocess.DEVNULL, env={
        "SOCKET_PATH": SOCKET, "SESSION_KEY": "k" * 64, "ACP_OIDC_ISSUER": f"http://localhost:{provider.server_address[1]}", "ACP_OIDC_CLIENT_ID": "ham",
        "ACP_OIDC_CLIENT_SECRET": "secret", "ACP_OIDC_SCOPES": "openid", "ACP_OIDC_REDIRECT_URI": f"http://localhost:{web.server_address[1]}/auth/oidc/callback"})
    while not os.path.exists(SOCKET): time.sleep(.05)
    return app, web.server_address[1]


async def walk(exam, part, parts):
    from playwright.async_api import async_playwright
    app, port = start(); url = f"http://localhost:{port}/radio/{exam}/"; bad = []
    load = lambda f: json.load(open(os.path.join(ROOT, "web", exam, f)))
    ls = json.load(open(os.path.join(ROOT, "exams", exam, "exam.json")))["ls"]
    pages = [f"#family-{f['id']}" for f in load("families/_index.json")["families"]] + [f"#ref-{r['id']}" for r in load("references/_index.json")["references"]]
    pages += [f"#lesson-{l['id']}" for u in load("courses/_course.json")["units"] for l in u["lessons"]] + ["", "../", "../../", "#practice", "#topics", "#more"]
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
                if h in ("#practice", "#topics", "#more"):  # where the bar on the front page leads
                    on = await g.evaluate("[...document.querySelectorAll('.tabbar [aria-pressed=true]')].map(e=>e.dataset.ct).join()")
                    if on != h[1:]: bad.append(f"{h}: opened {on or 'something else'}")
                opened.append((h, state["seen"])); await g.close()
            opened, c, gate = [], await context(service_workers="block"), asyncio.Semaphore(6)
            g = await c.new_page(); await g.goto(url); await g.close()  # signs in, for every page after it
            if len(signins) != 1: bad.append(f"{len(signins)} sign-ins on the first visit")
            async def one(h):
                async with gate: await visit(c, h)
            await asyncio.gather(*map(one, pages))
            if part == 1:  # offline copy, then an error on the page
                c = await context(); g = await c.new_page(); await g.goto(url)
                await g.evaluate("navigator.serviceWorker.ready"); await g.reload(); await c.set_offline(True); await g.reload()
                try: await g.wait_for_function("navigator.serviceWorker.controller&&document.body.innerText.length>100", timeout=10000)
                except Exception: bad.append("doesn't open offline")
                await c.set_offline(False)
                for front in (url + "../../", url + "../"):  # the front pages have an offline copy of their own
                    f = await context(); k = await f.new_page(); await k.goto(front)
                    try:
                        await k.evaluate("Promise.race([navigator.serviceWorker.ready,new Promise((_,no)=>setTimeout(no,5000,'no offline copy'))])")
                        await f.set_offline(True); await k.goto(front); assert len(await k.inner_text("body")) > 100
                    except Exception as e: bad.append(f"{front} doesn't open offline: {e}")
                    await f.close()
                # The sign-in runs out: the saved page opens, sends the person to sign in, and comes back with their progress
                await g.evaluate("localStorage.setItem('test-progress','kept')"); await c.clear_cookies(); before = len(signins)
                await g.goto(url + "#ref-abbreviations"); await g.reload(); await g.wait_for_timeout(1500); await g.wait_for_load_state("networkidle")
                if len(signins) != before + 1: bad.append(f"{len(signins) - before} sign-ins after the first ran out")
                if g.url != url + "#ref-abbreviations" or await g.evaluate("localStorage.getItem('test-progress')") != "kept": bad.append(f"came back to {g.url}")
                if not await g.evaluate("fetch('/auth/session').then(r=>r.status===204)"): bad.append("not signed in again")
                await c.clear_cookies()  # and without a connection, or when signing in fails, the saved page still opens
                await c.set_offline(True); await g.reload(); await g.wait_for_timeout(500)
                if len(await g.inner_text("body")) < 100: bad.append("doesn't open offline after the sign-in ran out")
                await c.set_offline(False); await c.route("**/authorize?*", lambda r: r.abort())
                await g.reload(); await g.wait_for_timeout(1500)  # the party's sign-in is down: back to the saved page, which stays put
                await g.goto(url); await g.wait_for_timeout(1500)
                if g.url != url or len(await g.inner_text("body")) < 100: bad.append(f"sign-in down: at {g.url}")
                await c.unroute("**/authorize?*"); await g.goto(url.rsplit("/", 2)[0] + "/"); await g.goto(url)
                await g.evaluate("setTimeout(()=>{throw new Error('test error')})"); await g.wait_for_timeout(500)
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
    app, port = start(int(sys.argv[3]) if len(sys.argv) > 3 else 8080); print(f"http://localhost:{port}/", flush=True)
    try: app.wait()
    finally: app.terminate()
else:
    part, parts = map(int, (sys.argv[3] if len(sys.argv) > 3 else "1/1").split("/"))
    asyncio.run(walk(WHAT, part, parts))
