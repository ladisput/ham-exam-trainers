#!/usr/bin/env python3
"""Headless check of the "New version ready" message (app/web/update.html and SW in tools/web.py).
Serves a scratch copy of web/, then "deploys" new versions into it: a current copy never shows the message, a new
version shows it on the main screens but never during a question, Update brings the new version in and keeps progress.
Usage: python3 tools/test_update.py [old-web-folder]    Screenshots go to shots/update-*.png
With a folder from before the message existed (git archive <commit> web), also checks that those copies update on reopening.
Needs the same as test_web.py."""
import asyncio, functools, http.server, json, os, re, shutil, sys, tempfile, threading, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(ROOT, "shots"); os.makedirs(out, exist_ok=True)
LEGACY = sys.argv[1] if len(sys.argv) > 1 else None
fails, clock = [], [time.time()]
def ok(cond, msg):
    print(("PASS " if cond else "FAIL ") + msg)
    if not cond: fails.append(msg)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def edit(path, f):
    s = open(path, encoding="utf-8").read(); open(path, "w", encoding="utf-8").write(f(s))
    clock[0] += 60; os.utime(path, (clock[0], clock[0]))  # the server compares whole seconds

def deploy(site, exam, tag, page=True, sw=True):
    """Give the scratch site a new version id, and mark the page so the test can tell which one it is looking at."""
    d = os.path.join(site, exam); bump = lambda s: re.sub(r"[0-9a-f]{12}@" + exam, f"{tag:0>12}@{exam}", s)
    if page: edit(os.path.join(d, "index.html"), lambda s: re.sub(r'<body( data-v="\w+")?', f'<body data-v="{tag}"', bump(s)))
    if sw: edit(os.path.join(d, "sw.js"), bump)

SHOWN = "getComputedStyle(document.getElementById('upd')).display!=='none'"
FRONT = "document.dispatchEvent(new Event('visibilitychange'))"  # what an installed app does when brought back
WAITING = "navigator.serviceWorker.getRegistration().then(r=>!!r.waiting)"
TAG = "document.body.dataset.v"

async def until(pg, js, secs=10):
    for _ in range(secs * 10):
        try:
            if await pg.evaluate(js): return True
        except Exception: pass  # the page is reloading
        await asyncio.sleep(.1)
    return False

async def run(b, exam, base, site):
    ls = json.load(open(os.path.join(ROOT, "exams", exam, "exam.json")))["ls"]; url = f"{base}/{exam}/"
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    await ctx.add_init_script(f"if(!localStorage.getItem('{ls}'))localStorage.setItem('{ls}',JSON.stringify({{course:{{tab:'practice',hi:1}}}}))")
    pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(url); await pg.wait_for_selector(".band")
    ok(await until(pg, "!!navigator.serviceWorker.controller"), f"{exam}: offline copy installs")
    await pg.evaluate(FRONT); await pg.wait_for_timeout(800)
    ok(not await pg.evaluate(SHOWN), f"{exam}: no message on a first visit")
    await pg.reload(); await pg.wait_for_selector(".band"); await pg.evaluate(FRONT); await pg.wait_for_timeout(800)
    ok(not await pg.evaluate(SHOWN), f"{exam}: no message when already current")
    # a new version goes out while someone is answering questions
    await pg.click(".band"); await pg.click("#full"); qid = (await pg.text_content(".card .cond")).strip(); await pg.click(".opt")
    deploy(site, exam, "b2"); await pg.evaluate(FRONT)
    ok(await until(pg, WAITING), f"{exam}: finds the new version when brought back to the front, without a reload")
    await pg.wait_for_timeout(500)
    ok(not await pg.evaluate(SHOWN), f"{exam}: stays out of the way during a question")
    ok(await pg.evaluate(TAG) is None and await pg.locator(".card .cond").count() > 0, f"{exam}: the open run is not reloaded or changed")
    await pg.goto(url); await pg.wait_for_selector(".band")
    ok(await until(pg, SHOWN), f"{exam}: message shows on the main screen")
    await pg.wait_for_timeout(1800)  # let it finish sliding in
    hit = await pg.evaluate("(()=>{const a=document.querySelector('#upd').getBoundingClientRect(),t=document.querySelector('.tabbar').getBoundingClientRect();return a.bottom<=t.top&&a.left>=0&&a.right<=innerWidth})()")
    ok(hit, f"{exam}: message sits above the tab bar, on screen")
    await pg.screenshot(path=f"{out}/update-{exam}-390.png")
    for w, h, scheme in ((320, 640, "dark"), (1200, 800, "light")):
        await pg.set_viewport_size({"width": w, "height": h}); await pg.emulate_media(color_scheme=scheme); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{out}/update-{exam}-{w}.png")
    await pg.set_viewport_size({"width": 390, "height": 844}); await pg.emulate_media(color_scheme="light")
    await pg.click("#upd .x"); ok(await until(pg, "!(" + SHOWN + ")"), f"{exam}: Not now hides it")
    await pg.evaluate(FRONT); ok(await until(pg, SHOWN), f"{exam}: and it returns next time the app is opened")
    two = await ctx.new_page(); await two.goto(url); await until(two, SHOWN)
    await pg.click("#upd .pri")
    ok(await until(pg, TAG + "==='b2'"), f"{exam}: Update opens the new version")
    await pg.wait_for_selector(".band"); await pg.evaluate(FRONT); await pg.wait_for_timeout(800)
    ok(not await pg.evaluate(SHOWN), f"{exam}: message is gone after updating")
    ok(qid in await pg.evaluate(f"Object.keys(JSON.parse(localStorage.getItem('{ls}')).h)"), f"{exam}: progress kept")
    ok(await two.evaluate(TAG) is None and await two.evaluate(SHOWN), f"{exam}: a second open tab is not reloaded, and still offers the update")
    await two.click("#upd .pri"); ok(await until(two, TAG + "==='b2'&&!(" + SHOWN + ")"), f"{exam}: which works there too"); await two.close()
    await ctx.set_offline(True); await pg.reload(); await pg.wait_for_selector(".band")
    ok(await pg.evaluate(TAG) == "b2", f"{exam}: the new version opens with no network"); await ctx.set_offline(False)
    # the host still serves the old page for a moment after a deploy
    deploy(site, exam, "c3", page=False); await pg.evaluate(FRONT); await pg.wait_for_timeout(2500)
    ok(not await pg.evaluate(SHOWN) and not await pg.evaluate(WAITING), f"{exam}: a half-finished deploy is not offered")
    deploy(site, exam, "c3", sw=False); await pg.evaluate(FRONT)
    ok(await until(pg, SHOWN), f"{exam}: and is offered once complete")
    # never tapped: closing and reopening is enough
    await pg.close(); await asyncio.sleep(1); pg = await ctx.new_page(); await pg.goto(url); await pg.wait_for_selector(".band"); await pg.wait_for_timeout(800)
    ok(await pg.evaluate(TAG) == "c3" and not await pg.evaluate(SHOWN), f"{exam}: closing and reopening also updates, with no message")
    ok(not errs, f"{exam}: no page errors {errs[:3]}")
    await ctx.close()

async def legacy(b, exam, base, site):
    cur = os.path.join(site, exam); new = cur + "-new"; shutil.move(cur, new); shutil.copytree(os.path.join(LEGACY, exam), cur)
    ctx = await b.new_context(); pg = await ctx.new_page(); await pg.goto(f"{base}/{exam}/")
    await until(pg, "!!navigator.serviceWorker.controller"); await pg.reload()
    shutil.rmtree(cur); shutil.move(new, cur)
    for f in ("index.html", "sw.js"): edit(os.path.join(cur, f), lambda s: s)
    await pg.close(); pg = await ctx.new_page(); await pg.goto(f"{base}/{exam}/")
    ok(await pg.locator("#upd").count() == 0, f"{exam}: an older copy opens as it was the first time")
    await until(pg, "navigator.serviceWorker.getRegistration().then(async r=>!r.installing&&!r.waiting&&(await caches.keys()).length===1&&!!(await (await caches.open((await caches.keys())[0])).match('./')).text)", 10)
    await pg.wait_for_timeout(2500); await pg.close(); pg = await ctx.new_page(); await pg.goto(f"{base}/{exam}/"); await pg.wait_for_timeout(1500)
    ok(await pg.locator("#upd").count() == 1 and not await pg.evaluate(SHOWN), f"{exam}: and is up to date the next time, with no message")
    await ctx.close()

async def main():
    tmp = tempfile.mkdtemp(); site = os.path.join(tmp, "web"); shutil.copytree(os.path.join(ROOT, "web"), site)
    srv = http.server.ThreadingHTTPServer(("localhost", 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
            async def one(exam):
                if LEGACY: await legacy(b, exam, f"http://localhost:{srv.server_port}", site)
                await run(b, exam, f"http://localhost:{srv.server_port}", site)
            await asyncio.gather(*map(one, ("technician", "general", "extra")))  # each has its own folder and browser profile
            await b.close()
    finally:
        srv.shutdown(); shutil.rmtree(tmp)
    print("All update checks passed." if not fails else f"{len(fails)} update check(s) failed.")
    sys.exit(1 if fails else 0)

asyncio.run(main())
