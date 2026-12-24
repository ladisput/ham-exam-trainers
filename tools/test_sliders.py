"""Slider audit: every family page of an exam, every widget, every slider.
Checks (1) any code that sets a slider value the slider cannot hold (clamped by min/max),
(2) touching a slider's thumb without moving it does not change the number shown in its label,
(3) dragging end to end works without page errors.
Usage: CHROME=... python3 tools/test_sliders.py <exam> [k/n]   (exits 1 on any problem)
k/n checks every nth page starting at the kth, so n copies can run side by side: 1/4 2/4 3/4 4/4"""
import asyncio, json, os, re, subprocess, sys, time
from playwright.async_api import async_playwright

site, port = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "exams", sys.argv[1], "site"), os.environ.get("PORT", "8795")
shard, shards = map(int, sys.argv[2].split("/")) if len(sys.argv) > 2 else (1, 1)
port = str(int(port) + shard - 1)
HOOK = r"""
window.__clamp=[];
const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
Object.defineProperty(HTMLInputElement.prototype,'value',{get(){return d.get.call(this)},set(v){d.set.call(this,v);
 if(this.type==='range'&&v!==''&&isFinite(+v)){const got=+d.get.call(this),st=+(this.step)||1,lo=+(this.min||0),hi=+(this.max===''?100:this.max);
  if(Math.abs(got-(+v))>st*1.01) window.__clamp.push({id:this.id,want:+v,got,min:lo,max:hi,stp:this.step});}}});
"""
num = lambda s: [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', s or '')]

async def touch_ok(pg, inp):
    """Read the slider's own value back into the widget (what any touch does); return (before,after) label text if the number jumped."""
    box = await inp.bounding_box()
    if not box or box['width'] < 20: return None
    info = await inp.evaluate("i=>({v:+i.value,lo:+(i.min||0),hi:+(i.max||100),lab:(document.querySelector(`label[for='${i.id}']`)||i.previousElementSibling||{}).textContent||''})")
    frac = (info['v'] - info['lo']) / ((info['hi'] - info['lo']) or 1)
    tw = 22  # approx thumb width
    x = box['x'] + tw / 2 + frac * (box['width'] - tw); y = box['y'] + box['height'] / 2
    await inp.evaluate("i=>i.dispatchEvent(new Event('input',{bubbles:true}))")  # the slider's own value read back, as on any touch
    after = await inp.evaluate("i=>(document.querySelector(`label[for='${i.id}']`)||i.previousElementSibling||{}).textContent||''")
    a, b = num(info["lab"]), num(after)
    if os.environ.get("DBG"): print("T", info, after, flush=True)
    if a and b and a[0] != 0 and b[0] != 0 and (a[0] * b[0] < 0 or max(abs(a[0] / b[0]), abs(b[0] / a[0])) > 1.15):
        return (info['lab'].strip(), after.strip())
    return None

async def drag_ends(pg, inp):
    box = await inp.bounding_box()
    if not box or box['width'] < 20: return
    y = box['y'] + box['height'] / 2
    for fx in (0.02, 0.98, 0.5):
        await pg.mouse.click(box['x'] + fx * box['width'], y)
    x = box['x'] + box['width'] / 2
    await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + 40, y, steps=10); await pg.mouse.up()

async def main():
    srv = subprocess.Popen([sys.executable, "-m", "http.server", port], cwd=site, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    fams = [f[:-5] for f in sorted(os.listdir(os.path.join(site, 'families'))) if f.endswith('.json') and not f.startswith('_')][shard - 1::shards]
    problems = []; nsl = 0
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
            for fam in fams:
                pg = await b.new_page(viewport={"width": 390, "height": 844}, service_workers="block")
                errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
                await pg.add_init_script(HOOK)
                await pg.goto(f"http://localhost:{port}/index.html#family-{fam}")
                try: await pg.wait_for_selector("#fdrill", timeout=8000)
                except Exception: problems.append((fam, 'page did not load')); await pg.close(); continue
                await pg.wait_for_timeout(300)
                wgs = await pg.query_selector_all('.wg')
                seen = set()
                for wi, wg in enumerate(wgs):
                    # states to test: default, each preset chip
                    chips = await wg.query_selector_all('.chip')
                    for ci in range(-1, len(chips)):
                        if ci >= 0:
                            await chips[ci].scroll_into_view_if_needed(); await chips[ci].click()
                        for inp in await wg.query_selector_all('input[type=range]'):
                            if not await inp.is_visible(): continue
                            iid = await inp.get_attribute('id'); seen.add(iid)
                            await inp.scroll_into_view_if_needed()
                            r = await touch_ok(pg, inp)
                            if r: problems.append((fam, f'{iid} touch changed value (state {ci})', r))
                    # tabs / toggles: reveal hidden sliders and drag them end to end
                    for bt in await wg.query_selector_all('button[data-k]'):
                        if not await bt.is_visible(): continue
                        await bt.scroll_into_view_if_needed(); await bt.click()
                        for inp in await wg.query_selector_all('input[type=range]'):
                            if not await inp.is_visible(): continue
                            iid = await inp.get_attribute('id')
                            await inp.scroll_into_view_if_needed()
                            r = await touch_ok(pg, inp)
                            if r: problems.append((fam, f'{iid} touch changed value (after button)', r))
                            if iid not in seen: seen.add(iid)
                            await drag_ends(pg, inp)
                nsl += len(seen)
                cl = await pg.evaluate("window.__clamp")
                uniq = {}
                for c in cl: uniq.setdefault((c['id'], c['want']), c)
                for c in list(uniq.values())[:6]: problems.append((fam, 'clamped', c))
                for e in errs: problems.append((fam, 'page error', e))
                print(fam, len(seen), 'sliders', 'clamps', len(uniq), 'errs', len(errs), flush=True)
                await pg.close()
            await b.close()
    finally:
        srv.terminate()
    print('TOTAL sliders', nsl)
    print(json.dumps(problems, indent=1))
    sys.exit(1 if problems else 0)

asyncio.run(main())
