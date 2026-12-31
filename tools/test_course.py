"""Headless walk through every written lesson of one exam's course at phone size, plus the unit checkpoints, leaving and resuming,
and the practice tab. Usage: tools/web.py build, then
  CHROME=/path python3 tools/test_course.py [technician|general|extra] [dark] [320x568] [unit numbers or lesson ids...]
Screenshots of every scene (before and after) go to shots/course/<exam>/. Shared scenes are solved from the lesson's cfg; a new one-off
scene needs its winning moves in MOVES (tools/course_moves.json), under its name or, when a lesson sets it up its own way, under
'lesson:scene' ('lesson:scene:2' the second time): 'k=v' taps a choice, 'k:v' sets a slider, '!k' presses a button, '~ms' waits.
It also reports text in a scene that overlaps other text or runs outside its drawing."""
import asyncio,json,os,re,subprocess,sys,time,socket
from playwright.async_api import async_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZE=next(([int(n) for n in a.split('x')] for a in sys.argv if re.fullmatch(r'\d+x\d+',a)),[390,760])
EXAM=next((a for a in sys.argv[1:] if os.path.isdir(f'{ROOT}/courses/{a}')),'technician')
with socket.socket() as k: k.bind(('',0));PORT=k.getsockname()[1]  # its own port, so several runs can go side by side
U=f'http://localhost:{PORT}/{EXAM}/'
MOVES=json.load(open(ROOT+'/tools/course_moves.json'))
MAP=json.load(open(f'{ROOT}/courses/{EXAM}/_course.json'))
load=lambda l:json.load(open(f'{ROOT}/web/{EXAM}/courses/{l}.json'))  # as built: the practice problems have their sets of numbers
PRAC=load('_practice');tried=set()
built=lambda l:os.path.exists(f'{ROOT}/courses/{EXAM}/{l}.json')
O=f'{ROOT}/shots/course/{EXAM}';os.makedirs(O,exist_ok=True)
RESUME={'technician':'radio-wave','general':'day-night','extra':'other-countries'}[EXAM]  # this lesson is left and resumed
bad=[]
def note(*a): bad.append(' '.join(map(str,a)));print('PROBLEM',*a,flush=True)
TEXTS="""()=>{const o=[],s=document.querySelector('.cscene svg.cs');if(!s)return o;const b=s.getBoundingClientRect(),t=[...s.querySelectorAll('text')].filter(e=>e.textContent.trim()&&!e.closest('svg svg')&&e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(),h=r.height;return[e.textContent,{left:r.left,right:r.right,top:r.top+h*.22,bottom:r.bottom-h*.2,width:r.width}]}).filter(x=>x[1].width);
for(const[i,x]of t.entries()){const r=x[1];if(r.left<b.left-1||r.right>b.right+1||r.top<b.top-2||r.bottom>b.bottom+2)o.push('outside: '+x[0]);for(const y of t.slice(i+1)){const q=y[1];if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>2&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)o.push('overlap: '+x[0]+' / '+y[0])}}return o}"""
async def setr(g,k,v): await g.evaluate("([k,v])=>{const i=document.querySelector(k?`.cscene [data-r=${k}]`:'.cscene input');i.value=v;i.dispatchEvent(new Event('input'))}",[k,v])
async def solve(g,st,l,d):
  sc,C=st['scene'],st.get('cfg',{})
  tap=lambda s:g.click('.cscene '+s,timeout=4000)
  if sc=='sort':
    ids=[b[0] for b in C['bins']]
    await tap(f'[data-b="{next(i for i in ids if i!=C["items"][0][1])}"]')
    if not await g.inner_text('.cscene .csay'): note('no hint',st['h'])
    for x in C['items']: await tap(f'[data-b="{x[1]}"]')
  elif sc=='talk':
    for t in C['turns']:
      if 'pick' in t:
        for w in [i for i in range(len(t['pick'])) if i!=t['c']]:
          await tap(f'[data-p="{w}"]')
          if len(await g.inner_text('.cscene .csay'))<8: note('no reason given',st['h'],t['pick'][w])
        await tap(f'[data-p="{t["c"]}"]')
  elif sc=='lock':
    await tap('[data-b=go]');await g.wait_for_timeout(1000)
    for i,d in enumerate(C['dials']): await tap(f'[data-k=d{i}][data-v="{d[2]}"]')
    await tap('[data-b=go]')
  elif sc=='path':
    for i,r in enumerate(C['routes']):
      if len(C['routes'])>1: await tap(f'[data-k=r][data-v="{i}"]')
      await tap('[data-b=go]');await g.wait_for_function("t=>document.querySelector('.cscene .csay').textContent===t",arg=r['note'],timeout=9000)
  elif sc=='gap':
    for i in range(len(C['gaps'])): await tap(f'[data-k=g][data-v="{i}"]')
    await tap(f'[data-k=g][data-v="{C["right"]}"]')
  elif sc=='order':
    await tap(f'[data-o="{len(C["items"])-1}"]')
    for i in range(len(C['items'])): await tap(f'[data-o="{i}"]')
  elif sc=='wires':
    for i in range(len(C['pairs'])): await tap(f'[data-l="{i}"]');await tap(f'[data-m="{i}"]')
  elif sc=='find':
    for i in range(len(C['find'])): await tap(f'[data-s="{i}"]')
  elif sc=='cards':
    for i in range(len(C['cards'])): await tap(f'[data-n="{i}"]')
  elif sc=='units': await tap(f'[data-u="{C["goal"]}"]')
  elif sc=='tri':
    for k in (C['left'],C['right'],C['top']): await tap(f'[data-v="{k}"]')
  elif sc=='ohm': await setr(g,'v',C['win'][0]);await setr(g,'r',C['win'][1])
  elif sc=='probe':
    for k in ('i','a') if C['want']=='v' else ('a','i'): await tap(f'[data-v={k}]');await g.wait_for_timeout(200)
  elif sc=='dbsteps':
    for i in C['win']: await tap(f'[data-x="{i}"]')
  elif sc=='offset': await setr(g,'o',C['off'])
  else:
    n=[s for s in d['steps'] if s.get('scene')==sc].index(st)+1;key=f'{l}:{sc}'+(f':{n}' if n>1 else '')
    for m in MOVES.get(key) or MOVES[sc]:
      if m[0]=='!': await tap(f'[data-b={m[1:]}]')
      elif m[0]=='~': await g.wait_for_timeout(int(m[1:]))
      elif m[0]=='@': await tap(m[1:])
      elif m[0]=='%': await g.fill('.cscene input',m[1:])
      elif m=='hold':
        bx=await (await g.query_selector('.ptt')).bounding_box();await g.mouse.move(bx['x']+70,bx['y']+70);await g.mouse.down();await g.wait_for_timeout(900);await g.mouse.up()
      elif ':' in m: k,v=m.split(':');await setr(g,k,v)
      else: k,v=m.split('=');await tap(f'[data-k={k}][data-v="{v}"]')
async def practice(g,st,at='.cstep',rounds=3):  # every halfway value, slip and hint, then the right answer; a few sets of numbers
  async def enter(v,tap=False):  # Enter key for the tries, the button for the right answer once the page has stopped scrolling
    await g.keyboard.press('Escape')
    for c in f'{v:.10f}'.rstrip('0').rstrip('.'): await g.keyboard.press(c)
    if tap: await g.wait_for_timeout(450);await g.click(at+' .cgive')
    else: await g.keyboard.press('Enter')
  said=lambda:g.inner_text(at+' .ccalc ~ .cafter');now=lambda:g.get_attribute(at+' [data-set]','data-set');seen=set()
  before=await now();await g.click(at+' .cnew')
  if await now()==before: note('Different numbers changed nothing',st['q'])
  for i in range(rounds):
    n=await now();q=st['sets'][int(n)]
    if n in seen: note('same numbers twice',st['q'])
    seen.add(n)
    for kind,start in (('steps','Good so far.'),('slips','Not yet.')):
      for k,m in st.get(kind,[]):
        if abs(q[k])<1e-6 or abs(q[k])>1e11: continue
        await enter(q[k]);t=await said();m=re.sub(r'\*\*','',m).split('{')[0][:25]
        if not t.startswith(start) or m not in t: note(kind,'not caught',st['q'],k,q,await g.inner_text(at+' .cx1'),t)
    await enter(q['ans']*1.7)
    if 'Not yet' not in await said() and 'Good so far' not in await said(): note('wrong answer accepted',st['q'],q)
    for _ in st['hints']: await g.click(at+' .chint1')
    if '{' in await g.inner_text('.cstep'): note('unfilled number',st['q'],await g.inner_text('.cstep'))
    await enter(q['ans'],True)
    if not await g.query_selector(at+' .ccalc ~ .cafter .cmore'): note('right answer refused',st['q'],q)
    elif i<rounds-1: await g.wait_for_timeout(450);await g.click(at+' .ccalc ~ .cafter .cmore')
async def extra(g,l,n):  # the offer under an answered question; each problem is played once per run
  b=await g.query_selector('.ctry')
  if not b: return
  who=await g.query_selector('.ctag.ex span');asked=await g.inner_text('.q')
  pid=PRAC['by'].get(await who.inner_text()) if who else next(s['more'] for s in load(l)['steps'] if s.get('more') and s['q']==asked)
  if pid in tried: return
  tried.add(pid);await g.wait_for_timeout(450);await b.click();await g.wait_for_selector('.cextra .ccalc');await g.wait_for_timeout(200)
  if (y:=await g.evaluate("document.querySelector('.cextra h2').getBoundingClientRect().top"))<50 or y>SIZE[1]*.6: note('practice opened out of sight',l,pid,y)
  await g.screenshot(path=f'{O}/{l}-extra-{pid}-0.png')
  await practice(g,PRAC['sets'][pid],'.cextra',2);await ov(g,f'{l} {pid}');await g.wait_for_timeout(300);await g.screenshot(path=f'{O}/{l}-extra-{pid}-1.png',full_page=True)
  if await g.inner_text('.cnext')!='Continue': note('Continue is gone after extra practice',l,pid)
async def ov(g,tag):
  w=await g.evaluate('document.documentElement.scrollWidth')
  if w>SIZE[0]: note('page is too wide',tag,w,await g.evaluate("[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('svg')).slice(0,4).map(e=>e.tagName+'.'+e.className+' '+e.textContent.slice(0,40)).join(' | ')"))
async def lesson(g,l,pool):
  d=load(l);await g.evaluate("l=>location.hash='lesson-'+l",l);await g.wait_for_selector('.cprog');missed=False;n=sums=0
  while True:
    await g.wait_for_timeout(60)
    if await g.query_selector('.clog'): break
    n+=1
    if n>90: note('lesson never ends',l);break
    if await g.query_selector('.cgoal'):
      h=await g.inner_text('h2');i,st=next((i,s) for i,s in enumerate(d['steps']) if s['t']=='play' and s['h']==h);sc=st['scene'];f=f'{O}/{l}-{i:02d}-{sc}'
      await g.wait_for_timeout(250);await g.screenshot(path=f+'-0.png')
      for x in await g.evaluate(TEXTS): note(l,sc,'start',x)
      try: await solve(g,st,l,d);await g.wait_for_selector('.cgoal.ok',timeout=12000)
      except Exception as e: note('NOT SOLVED',l,sc,str(e)[:160])
      await g.wait_for_timeout(450);await g.screenshot(path=f+'-1.png')
      for x in await g.evaluate(TEXTS): note(l,sc,'end',x)
    elif await g.query_selector('.ccalc'):
      await practice(g,[s for s in d['steps'] if s['t']=='solve'][sums]);sums+=1;await g.wait_for_timeout(300);await g.screenshot(path=f'{O}/{l}-solve-{n:02d}.png',full_page=True)
    elif await g.query_selector('.cwork') and await g.inner_text('.cnext')=='Continue': await g.screenshot(path=f'{O}/{l}-work-{n:02d}.png',full_page=True)
    elif await g.query_selector('.opt'):
      ex=await g.query_selector('.ctag.ex span')
      if ex:
        q=pool[await ex.inner_text()];k=q['c']
        if not missed: k=(k+1)%4;missed=True
        await g.click(f'.opt[data-k="{k}"]')
        if l==RESUME and k!=q['c']:  # leave right after answering, reload, resume
          await g.click('.cx');await g.wait_for_selector('.chero');await g.reload();await g.wait_for_selector('.chero');await g.click('.cgo');await g.wait_for_selector('.cprog');await g.wait_for_timeout(200)
          if (await g.get_attribute('.cprog','aria-valuenow'))=='0': note('did not resume where it left off')
          continue
      else: await g.click('.opt')
      await extra(g,l,n)
    await ov(g,f'{l} {n}');await g.click('.cnext')
  await g.screenshot(path=f'{O}/{l}-end.png');print(l,n,'screens',flush=True)
async def unit(b,u,L,check,pool,dark,first):
  c=await b.new_context(viewport={'width':SIZE[0],'height':SIZE[1]},has_touch=True,is_mobile=True,service_workers='block',color_scheme='dark' if dark else 'light')
  ls=json.load(open(f'{ROOT}/exams/{EXAM}/exam.json'))['ls']  # past the welcome screen; test_start.py covers that
  await c.add_init_script(f"if(!localStorage.getItem('{ls}'))localStorage.setItem('{ls}',JSON.stringify({{course:{{hi:1}}}}))")
  g=await c.new_page();g.set_default_timeout(15000);g.on('pageerror',lambda e:note('page error',u['id'],e))
  await g.goto(U);await g.wait_for_selector('.chero')
  if first: await g.screenshot(path=O+'/home0.png',full_page=True)
  for l in L:
    try: await lesson(g,l,pool)
    except Exception as e: note('stopped in',l,str(e)[:900])
  if check:
    await g.evaluate("u=>location.hash='checkpoint-'+u",u['id']);await g.wait_for_selector('.opt')
    for i in range(10):
      q=pool[await g.inner_text('.ctag span')];await g.click(f'.opt[data-k="{(q["c"]+(i<1))%4}"]')
    await g.wait_for_selector('.cscore');s=await g.inner_text('.cscore');print(u['id'],'checkpoint',s.replace('\n',' '))
    if first: await g.screenshot(path=O+'/check.png',full_page=True)
  await g.evaluate("location.hash=''");await g.wait_for_selector('.chero')
  if first:
    await g.screenshot(path=O+'/home1.png',full_page=True);await ov(g,'home')
    await g.click('[data-ct=practice]');await g.wait_for_selector('.meter');await ov(g,'practice')
    await g.evaluate("location.hash='band-"+EXAM[0].upper()+"3'");await g.wait_for_selector('#back');await g.click('#back');await g.wait_for_selector('.meter')
    await g.click('[data-ct=topics]');await g.click('#app [data-fam]');await g.wait_for_selector('#fback');await g.click('#fback');await g.wait_for_selector('#app [data-fam]');await ov(g,'topics')
  await c.close()
async def main():
  args=sys.argv[1:];dark='dark' in args;args=[a for a in args if a not in('dark',EXAM) and not re.fullmatch(r'\d+x\d+',a)]
  units=[(i,u) for i,u in enumerate(MAP['units'],1) if any(built(l['id']) for l in u['lessons'])]
  only=[a for a in args if not a.isdigit()];nums=[int(a) for a in args if a.isdigit()]
  if nums: units=[x for x in units if x[0] in nums]
  if only: units=[x for x in units if any(l['id'] in only for l in x[1]['lessons'])]
  srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd=ROOT+'/web',stdout=-3,stderr=-3);time.sleep(1)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'))
      pool={q['id']:q for q in json.load(open(f'{ROOT}/web/{EXAM}/pool.json'))['qs']}
      gate=asyncio.Semaphore(9)
      jobs=[]  # a few lessons at a time, side by side; the last group of a unit also takes its checkpoint
      for _,u in units:
        L=[l['id'] for l in u['lessons'] if built(l['id']) and (not only or l['id'] in only)];n=[L[i:i+3] for i in range(0,len(L),3)]
        jobs+=[(u,x,i==len(n)-1 and len(L)==len(u['lessons'])) for i,x in enumerate(n)]
      if not jobs: note('no lessons match',*args)
      async def go(k,u,L,check):
        async with gate: await unit(b,u,L,check,pool,dark,k==0 and not only)
      await asyncio.gather(*[go(k,*j) for k,j in enumerate(jobs)])
  finally: srv.kill()
  if not sys.argv[2:] and (left:=set(PRAC['by'].values())-tried): note('never offered',*sorted(left))
  print('PASS' if not bad else f'{len(bad)} problem(s)');sys.exit(1 if bad else 0)
asyncio.run(main())
