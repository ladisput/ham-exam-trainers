"""Headless walk through every written Technician course lesson, a unit checkpoint, leaving and resuming, and the practice tab.
Usage: tools/web.py build, then CHROME=/path python3 tools/test_course.py [dark]. Screenshots go to shots/course/.
A new hands-on scene needs its winning move added to solve()."""
import asyncio,json,subprocess,sys,time
from playwright.async_api import async_playwright
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
O=ROOT+'/shots/course';os.makedirs(O,exist_ok=True)
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8799'],cwd=ROOT+'/web',stdout=-3,stderr=-3);time.sleep(1)
  try:
   async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'))
    dark=len(sys.argv)>1
    c=await b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,service_workers='block',color_scheme='dark' if dark else 'light')
    g=await c.new_page();errs=[];g.on('pageerror',lambda e:errs.append(str(e)))
    pool={q['id']:q for q in json.load(open(ROOT+'/web/technician/pool.json'))['qs']}
    U='http://localhost:8799/technician/'
    await g.goto(U);await g.wait_for_selector('.chero');await g.screenshot(path=O+'/home0.png',full_page=True)
    async def ov(tag):
      w=await g.evaluate('document.documentElement.scrollWidth');
      if w>390: print('OVERFLOW',tag,w)
    await ov('home')
    async def setr(v): await g.evaluate("v=>{const i=document.querySelector('.cscene input');i.value=v;i.dispatchEvent(new Event('input'))}",v)
    async def solve(sc):
      if sc=='ptt':
        bx=await (await g.query_selector('.ptt')).bounding_box();await g.mouse.move(bx['x']+70,bx['y']+70);await g.mouse.down();await g.wait_for_timeout(900);await g.screenshot(path=O+'/ptt-held.png');await g.mouse.up()
      elif sc=='tune': await setr(146520)
      elif sc in('voice','lap'): await g.click('.cbtn')
      elif sc=='race': await g.click('[data-i="2"]');await g.click('.cbtn')
      elif sc=='fields': await setr(100)
      elif sc=='cycle': await setr(3)
      elif sc=='ruler': await setr(604)
      elif sc=='shift': await g.click('[data-u=kHz]')
      elif sc=='sweep': await setr(762)
      elif sc=='sort':
        for x in ['UHF','HF','VHF','UHF','HF','VHF']: await g.click(f'[data-b={x}]')
      elif sc=='who':
        for x in ['You','Sam','Riley']: await g.click(f'[data-n={x}]')
    for l in ['press-to-talk','radio-wave','frequency-wavelength','big-numbers','hf-vhf-uhf','control-operator']:
      d=json.load(open(f'{ROOT}/courses/technician/{l}.json'))
      await g.evaluate("l=>location.hash='lesson-'+l",l);await g.wait_for_selector('.cprog');missed=False;n=0
      while True:
        await g.wait_for_timeout(120)
        if await g.query_selector('.clog'): break
        n+=1;goal=await g.query_selector('.cgoal');opt=await g.query_selector('.opt')
        if goal:
          h=await g.inner_text('h2');sc=next(s['scene'] for s in d['steps'] if s['t']=='play' and s['h']==h)
          await g.wait_for_timeout(200);await g.screenshot(path=f'{O}/s-{sc}-0.png')
          await solve(sc)
          try: await g.wait_for_selector('.cgoal.ok',timeout=9000)
          except Exception: print('NOT SOLVED',sc)
          await g.wait_for_timeout(500);await g.screenshot(path=f'{O}/s-{sc}-1.png')
        elif opt:
          ex=await g.query_selector('.ctag.ex span')
          if ex:
            q=pool[await ex.inner_text()];k=q['c']
            if not missed: k=(k+1)%4;missed=True
            await g.click(f'.opt[data-k="{k}"]')
            if k!=q['c']:
              await g.wait_for_timeout(500);await g.screenshot(path=f'{O}/miss-{l}.png')
              if l=='radio-wave':  # leave right after answering, reload, resume
                await g.click('.cx');await g.wait_for_selector('.chero');await g.reload();await g.wait_for_selector('.chero');print('resume card:',await g.inner_text('.cgo'));await g.click('.cgo');await g.wait_for_selector('.cprog');await g.wait_for_timeout(200)
                print('resumed at',await g.get_attribute('.cprog','aria-valuenow'));continue
          else: await g.click('.opt')
        else: await g.screenshot(path=f'{O}/say-{l}-{n}.png')
        await ov(l+str(n));await g.click('.cnext')
      await g.screenshot(path=f'{O}/end-{l}.png',full_page=True);print(l,n,'steps')
      if l=='hf-vhf-uhf':
        await g.click('.cnext');await g.wait_for_selector('.opt')
        for i in range(10):
          q=pool[await g.inner_text('.ctag span')];await g.click(f'.opt[data-k="{(q["c"]+(i<1))%4}"]')
        await g.wait_for_selector('.cscore');await g.screenshot(path=O+'/check.png',full_page=True)
    await g.evaluate("location.hash=''");await g.wait_for_selector('.chero');await g.screenshot(path=O+'/home1.png',full_page=True)
    await g.click('[data-ct=practice]');await g.wait_for_selector('.meter');await g.screenshot(path=O+'/practice.png');await ov('practice')
    await g.evaluate("location.hash='band-T3'");await g.wait_for_selector('#back');await g.click('#back');await g.wait_for_selector('.meter')
    await g.click('[data-fam]');await g.wait_for_selector('#fback');await g.click('#fback');await g.wait_for_selector('.meter')
    print('errors',errs);sys.exit(1 if errs else 0)
  finally: srv.kill()
asyncio.run(main())
