"""Plays the "where to start" screens of a course as different people: brand new, no license yet, knows some, studied, coming back, finished.
Usage: tools/web.py build, then CHROME=... python3 tools/test_start.py [technician|general|extra] [dark]. Screenshots go to shots/start/<exam>/."""
import asyncio,json,os,socket,subprocess,sys,time
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));EXAM=next((a for a in sys.argv[1:] if a!='dark'),'technician');O=f'{ROOT}/shots/start/{EXAM}';os.makedirs(O,exist_ok=True)
with socket.socket() as k: k.bind(('',0));PORT=k.getsockname()[1]
U=f'http://localhost:{PORT}/{EXAM}/';CFG=json.load(open(f'{ROOT}/exams/{EXAM}/exam.json'));LS,EX=CFG['ls'],CFG.get('ex',35)
MAP=json.load(open(f'{ROOT}/courses/{EXAM}/_course.json'));IDS=[l['id'] for u in MAP['units'] for l in u['lessons']];N=len(MAP['units'])
bad=[]
LOW='General' if EXAM=='extra' else 'Technician'  # where someone without the earlier license is sent
def ok(c,m):
  print('PASS' if c else 'FAIL',m)
  if not c: bad.append(m)
async def main():
  dark='dark' in sys.argv;srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd=ROOT+'/web',stdout=-3,stderr=-3);time.sleep(1)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'))
      pool={q['id']:q for q in json.load(open(f'{ROOT}/web/{EXAM}/pool.json'))['qs']};byq={' '.join(q['q'].split()):q for q in pool.values()};A,B=list(pool)[:2]
      async def page(state=None,size=(390,760)):
        c=await b.new_context(viewport={'width':size[0],'height':size[1]},has_touch=True,is_mobile=True,service_workers='block',color_scheme='dark' if dark else 'light')
        if state is not None: await c.add_init_script(f"if(!localStorage.getItem('{LS}'))localStorage.setItem('{LS}',{json.dumps(json.dumps(state))})")
        g=await c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:ok(False,f'page error {e}'));await g.goto(U);await g.wait_for_selector('#app button');return g
      async def shot(g,n):
        await g.wait_for_timeout(150);await g.screenshot(path=f'{O}/{n}.png',full_page=True)
        ok(await g.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'{n}: fits the screen')
      async def check(g,right):  # answer the starting check; right = how many to get right before missing everything
        await g.click('#wsome');k=0
        while True:
          await g.wait_for_timeout(60)
          if not await g.query_selector('.cidk'): return k
          q=byq[await g.inner_text('.q')]
          if k==0: await shot(g,'check')
          await g.click(f'.opt[data-k="{q["c"]}"]' if k<right else '.cidk');k+=1
      async def hsh(g): return await g.evaluate('location.hash')
      async def new():
        g=await page();ok(await g.query_selector('#wnew') and not await g.query_selector('#wgo'),'first visit: welcome, no "been here before"');await shot(g,'welcome')
        await g.reload();await g.wait_for_selector('#wnew');ok(True,'refresh before choosing: welcome again')
        await g.click('#wnew');await g.wait_for_selector('#sgo');await shot(g,'new')
        await g.go_back();await g.wait_for_selector('#wnew');ok(True,'phone back button returns to the choices')
        await g.click('#wnew');await g.click('#sgo');await g.wait_for_selector('.cprog');ok(await hsh(g)=='#lesson-'+IDS[0],'new to this: lesson 1')
        await g.click('.cx');await g.wait_for_selector('.chero');await g.reload();await g.wait_for_selector('.chero');await shot(g,'home')
        ok('Teaches you' in await g.inner_text('.hero'),'refresh after choosing: course home says it teaches, no welcome')
        await g.click('[data-ct=practice]');await g.wait_for_selector('.chint');ok('Tests what you know' in await g.inner_text('.hero'),'practice says it tests');await shot(g,'practice');await g.click('#thelp');await g.wait_for_selector('#wgo');await shot(g,'welcome-back')
        await g.click('#wgo');await g.wait_for_selector('.chint');ok(True,'been here before: back to the side they were on')
        if not MAP['text'].get('none'): return
        g=await page();await g.click('#wnone');await g.wait_for_selector('#sgo');await shot(g,'no-license');ok(LOW in await g.inner_text('h1'),f'no license yet: pointed to {LOW}')
        await g.click('#salt');await g.wait_for_timeout(200);ok(not await g.query_selector('#wnone'),'no license, but wants to look: carries on');await shot(g,'no-license-look')
        g=await page();await g.click('#wnone');await g.click('#sgo');await g.wait_for_url(f'**/{LOW.lower()}/**');await g.wait_for_selector('#wnew');ok(True,f'the button opens the {LOW} welcome')
      async def some():
        g=await page();n=await check(g,3);await g.wait_for_selector('#sgo');ok(n==6,f'check stops at the third miss ({n} asked)');await shot(g,'result-unit')
        ok('unit 4' in await g.inner_text('h1'),'suggests the first unit missed');await g.click('#sgo');await g.wait_for_selector('.cprog')
        ok(await hsh(g)=='#lesson-'+MAP['units'][3]['lessons'][0]['id'],'opens that unit');await g.click('.cx');await g.wait_for_selector('.cgo');await shot(g,'home-unit4')
        ok(MAP['units'][3]['lessons'][0]['title'] in await g.inner_text('.cgo'),'home keeps suggesting that lesson')
        g=await page();n=await check(g,0);ok(n==3 and 'lesson 1' in await g.inner_text('h1'),'knew nothing: lesson 1')
        g=await page();n=await check(g,1);await shot(g,'result-unit2');ok('unit 2' in await g.inner_text('h1'),'knew one: unit 2')
        g=await page();n=await check(g,N-2);ok(n==N and 'practice exam' in await g.inner_text('h1'),f'knew {N-2} of {N}: practice exam');await shot(g,'result-exam')
      async def studied():
        g=await page();await g.click('#wtest');await g.wait_for_selector('#sgo');await shot(g,'exam');await g.click('#sgo');await g.wait_for_selector('.qhead')
        for i in range(EX):
          q=byq[await g.inner_text('.q')];await g.click(f'.opt[data-k="{(q["c"]+(i>9))%4}"]')
        await g.wait_for_selector('#aft');await g.screenshot(path=f'{O}/failed.png');await g.click('#aft');await g.wait_for_selector('.cprog');ok((await hsh(g)).startswith('#lesson-'),'failed exam: opens a lesson that teaches a missed question')
      async def back():
        g=await page({'h':{A:'1',B:'0'},'runs':{},'exams':[]});await g.wait_for_selector('#wgo');await shot(g,'returning');await g.click('#wgo');await g.wait_for_selector('.meter')
        ok((await g.evaluate(f"JSON.parse(localStorage.getItem('{LS}')).h.{A}"))=='1','old practice progress kept')
        g=await page({'h':{},'runs':{},'exams':[],'course':{'done':{i:{'t':1,'s':1,'n':1} for i in IDS[:7]},'tab':'course'}});await g.click('#wgo');ok(IDS[7] and [l for u in MAP['units'] for l in u['lessons'] if l['id']==IDS[7]][0]['title'] in await g.inner_text('.cgo'),'course progress kept, next lesson shown')
        await g.click('[data-ct=practice]');await shot(g,'practice-mid')
        g=await page({'h':{},'runs':{},'exams':[],'course':{'hi':1,'done':{i:{'t':1,'s':1,'n':1} for i in IDS},'tab':'course'}});await g.wait_for_selector('#cex');await shot(g,'finished');await g.click('[data-ct=practice]');ok('finished the course' in await g.inner_text('.chint'),'finished: told to take practice exams')
        g=await page({'h':{},'runs':{},'exams':[],'course':{'hi':1,'cp':{MAP['units'][0]['id']:{'t':1,'s':9,'n':10,'ok':True}},'tab':'course'}});ok(MAP['units'][1]['lessons'][0]['title'] in await g.inner_text('.cgo'),'cleared checkpoint skips ahead')
        g=await page(size=(320,568));await shot(g,'small')
      await asyncio.gather(new(),some(),studied(),back())
  finally: srv.kill()
  print('PASS' if not bad else f'{len(bad)} problem(s)');sys.exit(1 if bad else 0)
asyncio.run(main())
