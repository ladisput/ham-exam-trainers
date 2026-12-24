"""Deep check of the family pages built on widget modules (app/widgets/).
For every pool-question chip: the widget lights up the line for that question, that result says what the pool's correct
answer says (every number, and most of the words), nothing shows NaN/undefined, and no drawing label runs off the
drawing or over another label. Then every button and slider end is tried. Questions without a chip are listed.
Usage: CHROME=... python3 tools/test_presets.py <exam> [family ...]   SHOT=<dir> saves pictures of every chip's state.
Exits 1 on any problem."""
import asyncio, http.server, functools, json, os, re, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
exam, only = sys.argv[1], sys.argv[2:]
site, SHOT = os.path.join(ROOT, "exams", exam, "site"), os.environ.get("SHOT")
POOL = {q["id"]: q for q in json.load(open(os.path.join(site, "pool.json")))["qs"]}
STOP = set("a an the of to is are be in on at or and by for from with it its that this which any as all has have can may must than into not if when only these choices correct approximately".split())
norm = lambda s: s.lower().replace("’", "'").replace("−", "-").replace("–", "-").replace("½", "1/2").replace("¼", "1/4").replace("⅛", "1/8").replace(",", "")
words = lambda s: {w[:5] for w in re.findall(r"[a-z]{2,}", norm(s)) if w not in STOP}
nums = lambda s: {float(x) for x in re.findall(r"\d+(?:\.\d+)?", norm(s))}
LABELS = """()=>{const s=document.querySelector('#widget svg.circ'),v=s.viewBox.baseVal,m=s.getScreenCTM().inverse(),out=[];
 const b=[...s.querySelectorAll('text')].filter(t=>t.textContent.trim()).map(t=>{const r=t.getBoundingClientRect(),q=(x,y)=>new DOMPoint(x,y).matrixTransform(m),a=q(r.left,r.top),z=q(r.right,r.bottom);return{t:t.textContent,x:a.x,y:a.y+2,X:z.x,Y:z.y-2}});
 b.forEach((p,i)=>{if(p.x<-1||p.X>v.width+1||p.y<-1||p.Y>v.height+1)out.push('off the drawing: '+p.t);
  b.slice(i+1).forEach(q=>{if(Math.min(p.X,q.X)-Math.max(p.x,q.x)>2&&Math.min(p.Y,q.Y)-Math.max(p.y,q.y)>2)out.push('labels overlap: '+p.t+' / '+q.t)})});return out}"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


async def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url, bad, n = f"http://127.0.0.1:{srv.server_port}/index.html", [], 0
    fams = [f["id"] for f in json.load(open(os.path.join(site, "families", "_index.json")))["families"] if not only or f["id"] in only]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])
        gate = asyncio.Semaphore(min(4, os.cpu_count() or 1))
        async def one(fid):
            nonlocal n
            async with gate:
                doc = json.load(open(os.path.join(site, "families", fid + ".json")))
                if not os.path.exists(os.path.join(ROOT, "app", "widgets", doc["widget"]["type"] + ".js")): return
                pg = await b.new_page(viewport={"width": 360, "height": 800}); errs = []
                say = lambda m: bad.append(f"{fid}: {m}")
                pg.on("pageerror", lambda e: errs.append(str(e)))
                await pg.goto(f"{url}#family-{fid}"); await pg.wait_for_selector("#fdrill"); n += 1
                if not await pg.locator("#widget").count(): say("widget card missing (it threw while building)"); return
                async def shot(name):  # the whole card, and the drawing alone (d-...)
                    await pg.locator("#widget").screenshot(path=f"{SHOT}/{fid}-{name}.png")
                    await pg.locator("#widget svg.circ").screenshot(path=f"{SHOT}/d-{fid}-{name}.png")
                async def state(tag):
                    t = await pg.inner_text("#widget"); h = await pg.inner_html("#widget svg.circ")
                    if re.search(r"NaN|undefined|Infinity|\[object", t + h): say(f"{tag}: NaN/undefined on the page")
                    for x in await pg.evaluate(LABELS): say(f"{tag}: {x}")
                await state("start")
                if SHOT: await shot("0")
                pres = doc["widget"]["config"].get("presets", [])
                for i, pr in enumerate(pres):
                    q = POOL[pr["q"]]; ans = q["a"][q["c"]]; tag = pr["q"]
                    await pg.locator("#widget .chip").nth(i).click(); await state(tag)
                    hl = await pg.locator("#widget .wres .hl").all_inner_texts()
                    if not hl: say(f"{tag}: no line lights up"); continue
                    res = " ".join(hl) + " " + await pg.inner_text("#widget .wres .eq")
                    if "choices are correct" in ans: ans = " ".join(a for k, a in enumerate(q["a"]) if k != q["c"])
                    W = words(ans); miss = W - words(res); nm = nums(ans) - nums(res)
                    if (W and len(miss) / len(W) > .4) or nm: say(f"{tag}: result doesn't say the answer '{ans}' (missing {sorted(miss)} {sorted(nm)})")
                    if SHOT: await shot(f"{i+1}-{tag}")
                left = [x for x in doc["questions"] if x not in {pr["q"] for pr in pres}]
                for k in range(await pg.locator("#widget button[data-k]").count()):
                    bt = pg.locator("#widget button[data-k]").nth(k)
                    if not await bt.is_visible(): continue
                    await bt.click(); name = "button " + (await bt.inner_text())
                    await state(name)
                    for r in await pg.query_selector_all("#widget input[type=range]"):
                        if not await r.is_visible(): continue
                        for end in ("min", "max"):
                            await r.evaluate("(i,e)=>{i.value=i[e];i.dispatchEvent(new Event('input',{bubbles:true}))}", end)
                            await state(f"{name}, slider {await r.get_attribute('data-k')} at {end}")
                over = await pg.evaluate("document.documentElement.scrollWidth-innerWidth")
                if over > 0: say(f"page is {over}px wider than a 360px screen")
                for e in errs: say("page error " + e)
                print(f"{fid}: {len(pres)} chips" + (f"; no chip for {', '.join(left)}" if left else ""), flush=True); await pg.close()
        await asyncio.gather(*(one(f) for f in fams))
        await b.close()
    bad = list(dict.fromkeys(bad))
    print(f"{n} pages checked;", f"{len(bad)} problems" if bad else "no problems", *bad, sep="\n  ")
    sys.exit(1 if bad else 0)
asyncio.run(main())
