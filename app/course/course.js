/* ---- The course ----
   courses/_course.json = the map (units, lessons, each lesson's exam questions); courses/<lesson>.json = one lesson's steps (format in SPEC.md);
   courses/_practice.json = practice with new numbers for the exam's math questions ({by:{question:problem}, sets:{problem:a solve step}}).
   Screens: the welcome (#start, and in place of home until hi is set; format in SPEC.md), the course home (no hash), a lesson (#lesson-<id>) and a unit checkpoint (#checkpoint-<unit>).
   Progress is P.course = {done:{lesson:{t,s,n}}, at:{id,q,i,first}, cp:{unit:{t,s,n}}, tab, hi, from}
   (hi: has chosen where to start; from: the unit the starting check suggested); answers to exam questions also go into P.h, so the
   practice side's S-meter moves as you learn. */
const COURSE=(()=>{
  let C=null,T=null,LES={},ORDER=[],S=null,stop=null,tab=null,DOC={},PRAC=null;
  const pc=()=>{const c=P.course=P.course||{};c.done=c.done||{};c.cp=c.cp||{};c.at=c.at||null;return c}; // the same object every time: callers write to it
  const rich=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
  const built=id=>LES[id]&&LES[id].built,unitOf=id=>C.units.find(u=>u.lessons.some(l=>l.id===id));
  const doneN=()=>ORDER.filter(id=>pc().done[id]).length;
  /* The next lesson: in order from the suggested unit, then back to anything before it. Units cleared at a checkpoint are skipped. */
  const nextId=()=>{const p=pc(),i=p.from?ORDER.indexOf(unitById(p.from).lessons[0].id):0;return[...ORDER.slice(i),...ORDER.slice(0,i)].find(id=>built(id)&&!p.done[id]&&!(p.cp[unitOf(id).id]||{}).ok)};
  const unitById=id=>C.units.find(u=>u.id===id)||C.units[0];
  const halt=()=>{if(stop){try{stop()}catch(e){}stop=null}};
  const pickTab=t=>{sec=t;tab=t;pc().tab=t;save();if(location.hash)history.replaceState(null,'',location.pathname+location.search);home();scrollTo(0,0)};
  function init(map){C=map;T=C.text;C.units.forEach(u=>u.lessons.forEach(l=>{LES[l.id]=l;ORDER.push(l.id)}));
    const p=pc();tab=p.tab||(Object.keys(P.h).length&&!Object.keys(p.done).length?'practice':'course')}

  /* Progress along the whole course: one block per unit, as wide as its lessons. */
  function dial(){return`<div class="cdial" role="img" aria-label="${doneN()} of ${ORDER.length} lessons done">${C.units.map(u=>{const n=u.lessons.length,d=(pc().cp[u.id]||{}).ok?n:u.lessons.filter(l=>pc().done[l.id]).length;return`<i class="${d===n?'dn':''}" style="--n:${n};--d:${(d/n).toFixed(3)}"></i>`}).join('')}</div>`}
  /* ---- Where to start ----
     Everyone sees this once, and it comes back on every visit until they choose. Later it is one tap away ("Help me choose"). */
  const choose=(t,h)=>{sec=t;const p=pc();p.hi=1;p.tab=tab=t;save();if(h)location.hash=h;else{history.replaceState(null,'',location.pathname+location.search);home();scrollTo(0,0)}};
  const goExam=()=>{choose('practice');startExam()};
  const goTo=h=>()=>{location.hash=h};
  function wireInstall(again){
    if($('#instx'))$('#instx').onclick=()=>{try{localStorage.setItem(LS+'-tipdone','1')}catch(e){}again()};
    if($('#inst'))$('#inst').onclick=async()=>{const e=window.__bip;if(!e)return;window.__bip=null;e.prompt();try{await e.userChoice}catch(x){}again()};
  }
  const txt=t=>rich(t.replace('{n}',ORDER.length)),way=(id,w)=>`<button id="${id}"><b>${esc(w[0])}</b><span>${esc(w[1])}</span></button>`;
  function welcome(){
    view='course';R=null;S=null;halt();app.classList.remove('tabbed');
    const p=pc(),prog=doneN()||p.at||Object.keys(P.h).length,nx=nextId();
    app.innerHTML=`${hero(esc(CFG.name),prog?'Where to next?':'Find your starting point','',false)}<main class="cwel">
    <p>${txt(T.welcome)}</p>
    <dl><div><dt>Course</dt><dd><b>Teaches you.</b> ${txt(T.teaches)}</dd></div><div><dt>Practice exams</dt><dd><b>Test you.</b> Real exam questions with a score, but no lesson first.</dd></div></dl>
    <h2>Which one sounds like you?</h2>
    <div class="cways">${prog?`<button id="wgo"><b>I’ve been here before</b><span>${tab==='practice'?'Take me back to the practice exams.':`Take me back to the course${nx?`. Next lesson: ${esc(LES[nx].title)}`:''}.`}</span></button>`:''}
    ${way('wnew',T.ways.new)}${way('wsome',T.ways.some)}${way('wtest',T.ways.test)}${T.none?way('wnone',T.ways.none):''}</div>
    <p class="small mute">You can’t pick wrong. Both parts stay open, and you can switch whenever you like.</p></main>${prog?'':installTip()}`;
    if(prog)$('#wgo').onclick=()=>choose(tab);
    $('#wnew').onclick=goTo('start-new');$('#wsome').onclick=goTo('start-check');$('#wtest').onclick=goTo('start-exam');if(T.none)$('#wnone').onclick=goTo('start-none');wireInstall(welcome);scrollTo(0,0);
  }
  /* One suggestion, one big button. */
  function suggest(h,ps,label,what,go,alt){
    view='course';R=null;S=null;halt();app.classList.remove('tabbed');
    app.innerHTML=`<main class="cwel"><p class="ctag">Our suggestion</p><h1>${esc(h)}</h1>${ps.map(x=>`<p>${rich(x)}</p>`).join('')}
    <button class="pri cgo" id="sgo"><span>${esc(label)}</span><b>${esc(what)}</b></button>
    <div class="calt">${alt?`<button class="clink" id="salt">${esc(alt[0])}</button>`:''}<button class="clink" id="sback">Choose something else</button></div></main>`;
    $('#sgo').onclick=go;$('#sback').onclick=goTo('start');if(alt)$('#salt').onclick=alt[1];scrollTo(0,0);
  }
  const fromUnit=id=>()=>{const p=pc();if(id)p.from=id;else delete p.from;p.at=null;choose('course','lesson-'+(nextId()||ORDER[0]))};
  const sugNew=()=>suggest('Start with the course',[T.lesson1,'Lessons take about 7 minutes each. Your place is saved on this device, so stop whenever you like.','When you’ve finished the lessons, the practice exams show you when you’re ready for the real one.'],'Start lesson 1',LES[ORDER[0]].title,fromUnit(null));
  /* Someone who needs an earlier license first (only where the map's text has `none`). */
  const sugNone=()=>suggest(T.none.h,T.none.p,T.none.label,T.none.what,()=>{location.href=CFG.web?T.none.web:T.none.url},[T.none.alt,goTo('start-new')]);
  const sugExam=(h,ps)=>suggest(h||'Start with a practice exam',ps||[`It works like the real one: ${EX} questions, no hints, and ${PASS} right is a pass.`,'Afterward you see every question you missed, with the right answer and why.','If it goes badly, that’s fine. The course teaches all of it.'],'Start now',`Practice exam, ${EX} questions`,goExam);
  /* Starting check: one question per unit, in course order. The third miss ends it, because by then the answer is known: start at the first unit missed. */
  function startCheck(){
    halt();R=null;S=null;view='lesson';const qs=C.units.map(u=>shuffle(u.check)[0]),res=[];
    const answer=ok=>{record(qs[res.length],ok);save();res.push(ok);const miss=res.filter(x=>!x).length;if(miss===3||res.length===qs.length)end(miss);else next()};
    const next=()=>{const k=res.length,q=BY[qs[k]];
      shell(qs.length,k,'Starting check',`<p class="ctag">Finding your starting point</p><p class="q">${esc(q.q)}</p>${optHtml(q.a,shuffle([0,1,2,3]))}<button class="cidk">I don’t know this one</button>${k?'':'<p class="small mute">This isn’t a test. Guessing only gets you a worse suggestion, so say when you don’t know.</p>'}`);
      app.querySelector('.cfoot').hidden=true;app.querySelector('.cx').setAttribute('aria-label','Stop and go back');app.querySelector('.cx').onclick=goTo('start');
      app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.k===q.c));app.querySelector('.cidk').onclick=()=>answer(false)};
    const end=miss=>{const f=res.indexOf(false),got=res.filter(Boolean).length;
      if(miss<3)return sugExam('You’re ready for a practice exam',[`You knew ${got} of ${qs.length}, across the whole course.`,`A practice exam is ${EX} questions, and ${PASS} right is a pass. Afterward you see what you missed and why.`,'The course is there for anything you want to look up.']);
      if(!f)return suggest('Start at lesson 1',['The first idea in the course was new to you, and everything else builds on it.','Parts you already know will go quickly.'],'Start lesson 1',LES[ORDER[0]].title,fromUnit(null));
      const u=C.units[f];suggest(`Start at unit ${f+1}`,[`You knew the question${f>1?'s':''} from ${f>1?`the first ${f} units`:'the first unit'}. **${u.title}** is where it got new.`,`We’ll take you there. The earlier lessons stay open if you want them.`],`Start unit ${f+1}`,LES[u.lessons[0].id].title,fromUnit(u.id),['Start from lesson 1 instead',fromUnit(null)])};
    next();
  }
  function courseHome(){
    view='course';R=null;S=null;halt();app.classList.remove('tabbed');
    const p=pc(),nx=p.at&&built(p.at.id)&&!p.done[p.at.id]?p.at.id:nextId(),fresh=!doneN()&&!p.at&&!p.from,cov=new Set();
    Object.keys(p.done).forEach(id=>LES[id]&&LES[id].questions.forEach(q=>cov.add(q)));
    const nl=nx&&LES[nx],nu=nx&&unitOf(nx),mid=p.at&&p.at.id===nx&&(p.at.i>0||p.at.next>0);
    app.innerHTML=`${hero('Teaches you',fresh?esc(T.fresh.h):esc(CFG.name)+' course',fresh?esc(T.fresh.sub):'')}<header class="chero">
    <p>${fresh?txt(T.fresh.p):`<b>${doneN()}</b> of ${ORDER.length} lessons done. <b>${cov.size}</b> of ${POOL.qs.length} exam questions covered.`}</p>
    ${fresh?'':dial()}
    ${nl?`<button class="pri cgo" data-l="${nx}"><span>${fresh?'Start with lesson 1':mid?'Pick up where you left off':'Next lesson'}</span><b>${esc(nl.title)}</b></button>`:`<p class="cbuilt">You’ve been through the whole course. Now take practice exams until you pass every time.</p><button class="pri cgo" id="cex"><span>What to do next</span><b>Take a practice exam</b></button>`}
    ${fresh?`<p class="small mute" style="margin:10px 0 0">${esc(T.fresh.foot)}</p>`:''}
    <p class="chelp"><button class="clink" id="chelp">Not sure where to start? Help me choose</button></p></header>
    ${C.preview?`<p class="cprev"><b>Being built.</b> ${esc(C.preview)}</p>`:''}
    ${fresh?installTip():''}
    <div class="lh"><h2>${C.units.length} units</h2><span class="small mute">${ORDER.length} lessons, in order</span></div>
    ${C.units.map((u,i)=>{const d=u.lessons.filter(l=>p.done[l.id]).length,any=u.lessons.some(l=>l.built),open=u===nu||(any&&d>0&&d<u.lessons.length)||(fresh&&i===0),cp=p.cp[u.id],all=u.lessons.every(l=>l.built);
      return`<details class="cunit ${(cp&&cp.ok)||d===u.lessons.length?'dn':u===nu?'cur':''}" ${open?'open':''}><summary><span class="cnum">${i+1}</span><span class="cut"><b>${esc(u.title)}</b><span>${esc(u.blurb)}</span></span><span class="cct">${cp&&cp.ok?'Cleared':d===u.lessons.length?'Done':d?`${d}/${u.lessons.length}`:`${u.lessons.length} lessons`}</span></summary>
      <ol class="crail">${u.lessons.map(l=>{const dn=p.done[l.id],cur=l.id===nx;return`<li class="${dn?'dn':''} ${cur?'cur':''} ${l.built?'':'soon'}">${l.built?`<button data-l="${l.id}">`:'<div>'}<b>${esc(l.title)}</b><span>${dn?`Done · ${dn.s} of ${dn.n} right first try`:l.built?`About ${l.minutes} minutes · ${l.questions.length} exam questions`:`Planned · ${l.questions.length} exam questions`}</span>${l.built?'</button>':'</div>'}</li>`}).join('')}
      ${all?`<li class="ck ${cp&&cp.ok?'dn':''}"><button data-cp="${u.id}"><b>Unit ${i+1} checkpoint</b><span>${cp?`Best: ${cp.s} of ${cp.n}`:'10 mixed questions. Know this already? Take it now and skip ahead.'}</span></button></li>`:''}</ol></details>`}).join('')}
    <div class="cfinal"><b>Then: exam day</b><p>When the lessons are done, <button class="clink" data-ct="practice">Practice exams</button> gives you full mock exams until you pass every time. The exam is ${EX} questions, and ${PASS} right is a pass.</p></div>${tabbar('course')}`;
    wireCall();
    app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{location.hash='lesson-'+b.dataset.l});
    app.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>{location.hash='checkpoint-'+b.dataset.cp});
    $('#chelp').onclick=goTo('start');if($('#cex'))$('#cex').onclick=goExam;wireInstall(courseHome);
  }

  /* ---- Lesson player ---- */
  /* Warm-up: up to two exam questions from finished lessons, missed ones first, then the ones seen longest ago. */
  function warmups(id){const p=pc(),ds=ORDER.filter(x=>x!==id&&p.done[x]).sort((a,b)=>p.done[a].t-p.done[b].t),out=[];
    ds.flatMap(x=>shuffle(LES[x].questions)).sort((a,b)=>(last(a)==='0'?0:1)-(last(b)==='0'?0:1)).forEach(q=>{if(out.length<2)out.push('w:'+q)});return out}
  async function lesson(id){
    halt();R=null;view='lesson';app.innerHTML='<p class="mute">Loading…</p>';
    let d=DOC[id];if(!d){try{d=DOC[id]=await fetch('courses/'+id+'.json').then(r=>{if(!r.ok)throw 0;return r.json()})}catch(e){app.innerHTML='<p>This lesson didn\'t load. Check your connection and try again.</p><button id="cx">Back to the course</button>';$('#cx').onclick=leave;return}}
    if(!PRAC)PRAC=await fetch('courses/_practice.json').then(r=>r.ok?r.json():null).catch(()=>null);
    if(location.hash!=='#lesson-'+id)return;
    const p=pc();
    if(!p.at||p.at.id!==id||p.at.v!==d.steps.length)p.at={id,v:d.steps.length,q:[...warmups(id),...d.steps.map((_,i)=>String(i))],i:0,first:{}};
    if(p.at.next>p.at.i)p.at.i=p.at.next; // left right after answering: don't ask it again
    S={id,d,at:p.at};save();step();
  }
  const leave=()=>{halt();S=null;location.hash=''};
  function shell(n,i,label,body){
    app.classList.remove('tabbed');
    app.innerHTML=`<div class="cbar"><button class="cx" aria-label="Leave and save my place">✕</button><div class="cprog" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}" aria-label="${esc(label)}">${Array.from({length:n},(_,k)=>`<i class="${k<=i?'on':''} ${k===i?'nw':''}"></i>`).join('')}</div></div>
    <main class="cstep">${body}</main><div class="cfoot"><div><button class="cback" ${i?'':'hidden'} aria-label="Back one step">Back</button><button class="pri cnext">Continue</button></div></div>`;
    app.querySelector('.cx').onclick=leave;scrollTo(0,0);
  }
  const NEXT=()=>app.querySelector('.cnext');
  function step(){
    halt();const at=S.at,key=at.q[at.i];delete at.next;if(key===undefined)return finishLesson();
    const m=key.match(/^([wr]):(.+)$/),st=m?{t:'pool',q:m[2],mode:m[1]}:S.d.steps[+key];
    shell(at.q.length,at.i,'Lesson progress','');
    app.querySelector('.cback').onclick=()=>{at.i--;save();step()};
    const go=()=>{at.i++;save();step()};NEXT().onclick=go;
    const box=app.querySelector('.cstep');({say:rSay,play:rPlay,ask:rAsk,pool:rPool,work:rWork,solve:rSolve})[st.t](box,st);
    const h=box.querySelector('h2,.q');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
  }
  const paras=a=>(a||[]).map(x=>`<p>${rich(x)}</p>`).join('');
  function rSay(box,s){
    box.innerHTML=`<h2>${esc(s.h)}</h2>${paras(s.p)}${s.formula?`<div class="cform">${maths(s.formula)}</div>`:''}${s.table?`<table class="ctab">${s.table.map(r=>`<tr>${r.map((c,i)=>`<${i?'td':'th'}>${esc(c)}</${i?'td':'th'}>`).join('')}</tr>`).join('')}</table>`:''}${brush(s)}`;
  }
  /* An optional refresher from the license before this one, closed until asked for. */
  const brush=s=>s.brush?`<details class="cbrush"><summary>${esc(s.brush.h)}</summary>${paras(s.brush.p)}</details>`:'';
  /* A worked example, one line at a time. */
  function rWork(box,s){
    let i=0;const nx=NEXT(),go=nx.onclick;
    box.innerHTML=`<h2>${esc(s.h)}</h2>${paras(s.p)}${brush(s)}<ol class="cwork" aria-live="polite"></ol><div class="cafter"></div>`;
    const add=()=>{const[a,m]=s.lines[i++],li=document.createElement('li');li.innerHTML=`<span>${rich(a)}</span>${m?`<b>${maths(m)}</b>`:''}`;box.querySelector('.cwork').append(li);
      if(i===s.lines.length){nx.textContent='Continue';nx.onclick=go;if(s.after){const a=box.querySelector('.cafter');a.innerHTML=`<p>${rich(s.after)}</p>`;reveal(a);return}}reveal(li)};
    nx.textContent='Next step';nx.onclick=add;add();
  }
  /* Practice with numbers: a calculator, hints one at a time, and a fresh set of numbers on request. Our own problems, not exam questions.
     `extra` = opened under a question that is already answered, so Continue stays as it is. */
  function rSolve(box,s,extra){
    let k=0,n,h=0,E='';const nx=NEXT(),ALL=s.sets.map((_,i)=>i),deck=extra?shuffle(ALL):[0,...shuffle(ALL.slice(1))],fill=t=>t.replace(/\{(\w+)\}/g,(m,x)=>x in s.sets[n]?num(s.sets[n][x]):m),
      num=v=>typeof v==='number'?v.toLocaleString('en-US',{maximumFractionDigits:6}).replace('-','−'):v,KEYS=['7','8','9','÷','√','4','5','6','×','²','1','2','3','−','(','0','.','⌫','+',')'],
      SAY={'÷':'divided by','√':'square root','×':'times','²':'squared','−':'minus','⌫':'delete','+':'plus','(':'open parenthesis',')':'close parenthesis','.':'decimal point'};
    const show=()=>{const v=calc(E);box.querySelector('.cx1').textContent=E||'0';box.querySelector('.cx2').textContent=E&&/[^\d.]/.test(E)&&isFinite(v)?'= '+num(+v.toPrecision(6)):'\u00a0'};
    const press=k=>{if(k==='⌫')E=E.slice(0,-1);else if(k==='C')E='';else if(E.length<26)E+=k;show()};
    const fresh=()=>{k=(k+1)%deck.length;set();if(extra)top();else scrollTo(0,0)},top=()=>{box.scrollIntoView({block:'start'});const t=box.querySelector('h2');t.tabIndex=-1;t.focus({preventScroll:true})};
    const set=()=>{h=0;E='';n=deck[k];const q=s.sets[n];
      box.innerHTML=`<p class="ctag" data-set="${n}">Practice. Not on the exam.</p><h2>${esc(s.h||'Same idea, new numbers')}</h2><p>${rich(fill(s.q))}</p><div class="ccalc"><div class="cdisp"><b class="cx1">0</b><span class="cx2">\u00a0</span></div><div class="ckeys">${KEYS.map(k=>`<button data-c="${k}"${SAY[k]?` aria-label="${SAY[k]}"`:''}>${k==='²'?'x²':k}</button>`).join('')}</div>
      <div class="cseg cgoes"><button class="chint1">Give me a hint</button><button class="pri cgive">Is it right?</button></div></div><button class="clink cnew">Different numbers</button><div class="chints" aria-live="polite"></div><div class="cafter" aria-live="polite"></div>${brush(s)}`;
      box.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>press(b.dataset.c));
      box.querySelector('.cnew').onclick=fresh;
      const hb=box.querySelector('.chint1');hb.onclick=()=>{const d=document.createElement('p');d.innerHTML=hint(fill(s.hints[h++]));box.querySelector('.chints').append(d);if(h>=s.hints.length)hb.disabled=true;reveal(d)};
      box.querySelector('.cgive').onclick=()=>{const v=calc(E),a=box.querySelector('.cafter');if(!E||!isFinite(v)){a.innerHTML='<p>Tap in your answer first. You can type the whole sum and let it do the math.</p>';return}
        /* Right, halfway there, or a usual slip. site.py makes sure no two of them share a number. */
        const tol=s.tol||.02,near=(x,t)=>Math.abs(v-x)<=Math.abs(x)*t+1e-9,find=l=>(l||[]).find(x=>near(q[x[0]],Math.min(tol,.02))),
          ok=near(q.ans,tol),half=!ok&&find(s.steps),sl=!ok&&!half&&find(s.slips);
        a.innerHTML=ok?`<p><b>${num(q.ans)}${s.unit?' '+esc(s.unit):''}.</b> ${rich(fill(s.after))}</p><button class="cmore">Try one with different numbers</button>`:half?`<p><b>Good so far.</b> ${rich(fill(half[1]))}</p>`:`<p><b>Not yet.</b> ${sl?rich(fill(sl[1])):v>q.ans?'That’s too high.':'That’s too low.'}</p>`;
        if(ok){if(!extra){nx.textContent='Continue';nx.classList.add('pri')}box.querySelector('.ccalc').inert=true;hb.disabled=true;box.querySelector('.cnew').hidden=true;a.querySelector('.cmore').onclick=fresh}reveal(a)};show()};
    const hint=t=>{const p=t.split('||');return rich(p[0])+(p[1]?`<b class="cmth">${maths(p[1])}</b>`:'')};
    const key=e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest('button,summary')&&(e.key==='Enter'||e.key===' '))return;const k={'*':'×',x:'×','/':'÷','-':'−','^':'²',Backspace:'⌫',Escape:'C'}[e.key]||e.key;if(k==='Enter'){box.querySelector('.ccalc').inert||box.querySelector('.cgive').click();e.preventDefault()}else if(KEYS.includes(k)||k==='C'){press(k);e.preventDefault()}};
    addEventListener('keydown',key);stop=()=>removeEventListener('keydown',key);if(!extra){nx.textContent='Skip this one';nx.classList.remove('pri')}set();if(extra)top();
  }
  /* The offer under an answered math question: the same kind of problem with numbers of its own. */
  function offer(box,id,said){
    const p=PRAC&&PRAC.sets[id];if(!p)return;const b=document.createElement('button');b.className='cmore ctry';b.textContent=/\d/.test(said)?'Try this with different numbers':'Try it with numbers';
    b.onclick=()=>{const d=document.createElement('div');d.className='cextra';box.append(d);b.remove();rSolve(d,p,true)};box.querySelector('.cafter').append(b);
  }
  /* The calculator's arithmetic: + − × ÷ √ ² and parentheses, usual order. NaN while the sum is unfinished. */
  function calc(t){let i=0;const eat=c=>t[i]===c&&++i;
    const atom=()=>{let v;if(eat('√'))return Math.sqrt(atom());if(eat('−'))return-atom();if(eat('(')){v=sum();if(!eat(')')&&i<t.length)return NaN}else{const m=t.slice(i).match(/^(\d+\.?\d*|\.\d+)/);if(!m)return NaN;i+=m[0].length;v=+m[0]}while(eat('²'))v*=v;return v};
    const prod=()=>{let v=atom();for(;;){if(eat('×'))v*=atom();else if(eat('÷'))v/=atom();else if(t[i]==='('||t[i]==='√')v*=atom();else return v}};
    const sum=()=>{let v=prod();for(;;){if(eat('+'))v+=prod();else if(eat('−'))v-=prod();else return v}};
    const v=sum();return i<t.length?NaN:v}
  function rPlay(box,s){
    box.innerHTML=`<h2>${esc(s.h)}</h2>${paras(s.p)}${brush(s)}<p class="cgoal">${esc(s.goal)}</p><div class="cscene"></div><div class="cafter" aria-live="polite"></div>`;
    const nx=NEXT();nx.textContent='Skip this one';nx.classList.remove('pri');
    const done=()=>{if(!box.isConnected)return;nx.textContent='Continue';nx.classList.add('pri');box.querySelector('.cgoal').classList.add('ok');const a=box.querySelector('.cafter');a.innerHTML=`<p>${rich(s.after)}</p>`;reveal(a)};
    try{stop=SCENES[s.scene](box.querySelector('.cscene'),done,s)||null}catch(e){done()}
  }
  function reveal(el){requestAnimationFrame(()=>{const r=el.getBoundingClientRect(),lim=innerHeight-96;if(r.bottom>lim)scrollBy({top:Math.min(r.bottom-lim,Math.max(0,r.top-70)),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})})}
  function choices(box,opts,right,cb){
    const nx=NEXT();nx.hidden=true;
    box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k,ok=k===right;box.querySelectorAll('.opt').forEach(o=>{const kk=+o.dataset.k;o.disabled=true;if(kk===right)o.classList.add('right');else if(kk===k)o.classList.add('wrong')});cb(ok,k);nx.hidden=false;nx.focus({preventScroll:true})});
  }
  const optHtml=(a,ord)=>`<div class="copts">${ord.map((k,n)=>`<button class="opt" data-k="${k}"><span aria-hidden="true">${'ABCD'[n]}</span><em style="font-style:normal">${esc(a[k])}</em></button>`).join('')}</div><div class="cafter" aria-live="polite"></div>`;
  function rAsk(box,s){
    const g=s.kind==='guess';
    box.innerHTML=`<p class="ctag">${g?'Take a guess. It doesn\'t count.':'Quick check. Not on the exam.'}</p><p class="q">${esc(s.q)}</p>${optHtml(s.a,s.a.map((_,i)=>i))}`;
    choices(box,s.a,s.c,ok=>{const a=box.querySelector('.cafter');a.innerHTML=`<p><b>${ok?(g?'Good instinct.':'Right.'):(g?'A fair guess.':'Not this time.')}</b> ${rich(s.why)}</p>`;offer(box,s.more,s.q);reveal(a)});
  }
  function rPool(box,s){
    const id=s.q,q=BY[id],at=S.at,why=s.why||(Object.values(DOC).flatMap(d=>d.steps).find(x=>x.t==='pool'&&x.q===id)||{}).why||hookOf(id);
    box.innerHTML=`<p class="ctag ex">${s.mode==='w'?'Warm-up from an earlier lesson':s.mode==='r'?'One more look at this one':'Real exam question'}<span>${id}</span></p><p class="q">${esc(q.q)}</p>
    ${q.f?`<div class="fig"><img src="fig/${q.f}" alt="Figure ${esc(q.f.replace('.png','').toUpperCase())} from the question pool"></div>`:''}${optHtml(q.a,shuffle([0,1,2,3]))}`;
    choices(box,q.a,q.c,ok=>{
      record(id,ok);if(!s.mode&&at.first[id]===undefined)at.first[id]=ok;
      if(!ok&&!at.q.slice(at.i+1).includes('r:'+id))at.q.push('r:'+id);
      at.next=at.i+1;save();const a=box.querySelector('.cafter');a.innerHTML=`<p><b>${ok?'Right.':'Not quite.'}</b> ${rich(why)}</p>${ok?'':'<p class="small mute">You will see this one again before the lesson ends.</p>'}`;offer(box,PRAC&&PRAC.by[id],q.q);reveal(a)});
  }
  /* The QSL card: hams mail these postcards to confirm a contact; here one confirms a lesson. */
  const qsl=(r,id)=>`<div class="qsl" role="img" aria-label="Lesson ${ORDER.indexOf(id)+1} confirmed">${ART}<div class="qc">${esc(P.call||'Lesson '+(ORDER.indexOf(id)+1))}</div><dl><div><dt>Confirmed</dt><dd>${new Date(r.t).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</dd></div><div><dt>Lesson</dt><dd>${ORDER.indexOf(id)+1} of ${ORDER.length}</dd></div><div><dt>First try</dt><dd>${r.s} of ${r.n}</dd></div></dl></div>`;
  function finishLesson(){
    const p=pc(),id=S.id,L=LES[id],v=Object.values(S.at.first),s=v.filter(Boolean).length,n=v.length;
    p.done[id]={t:Date.now(),s,n};p.at=null;save();
    const u=unitOf(id),uDone=u.lessons.every(l=>p.done[l.id]),nx=nextId(),d=S.d;S=null;view='course';
    const log=ORDER.filter(x=>p.done[x]).sort((a,b)=>p.done[b].t-p.done[a].t).slice(0,4);
    app.innerHTML=`<main class="cstep cend">${qsl(p.done[id],id)}<h1>That's one for the logbook</h1><p>${s===n?`${n===1?'You got the exam question':`All ${n} exam questions`} right on the first try.`:`${s} of ${n} exam questions right on the first try, and you went back and fixed the rest.`}</p>
    <h3>You now know</h3><ul>${d.recap.map(r=>`<li>${rich(r)}</li>`).join('')}</ul>
    <table class="clog"><caption>Your logbook</caption><tr><th>Date</th><th>Lesson</th><th>First try</th></tr>${log.map(x=>`<tr><td>${new Date(p.done[x].t).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</td><td>${esc(LES[x].title)}</td><td>${p.done[x].s}/${p.done[x].n}</td></tr>`).join('')}</table>
    ${L.page&&FAM[L.page]?`<button class="fambtn" data-fam="${L.page}"><span>Want to play with this some more?</span><b>${esc(FAM[L.page].title)}</b></button>`:''}</main>
    <div class="cfoot"><div><button class="cback">Course</button>${uDone&&u.lessons.every(l=>l.built)&&!(p.cp[u.id]||{}).ok?`<button class="pri cnext" data-h="checkpoint-${u.id}">Take the unit checkpoint</button>`:nx?`<button class="pri cnext" data-h="lesson-${nx}">Next: ${esc(LES[nx].title)}</button>`:'<button class="pri cnext" data-h="">Back to the course</button>'}</div></div>`;
    app.querySelector('.cback').onclick=leave;NEXT().onclick=e=>{location.hash=e.currentTarget.dataset.h};scrollTo(0,0);
  }

  /* ---- Unit checkpoint: 10 questions, no help until the end, 80% clears the unit ---- */
  function checkpoint(uid){
    halt();R=null;view='lesson';const u=C.units.find(x=>x.id===uid),i=C.units.indexOf(u)+1,qs=shuffle(u.lessons.flatMap(l=>l.questions)).slice(0,10),res=[];
    const next=()=>{const k=res.length;if(k===qs.length)return end();const q=BY[qs[k]];
      shell(qs.length,k,'Checkpoint progress',`<p class="ctag ex">Unit ${i} checkpoint<span>${q.id}</span></p><p class="q">${esc(q.q)}</p>${q.f?`<div class="fig"><img src="fig/${q.f}" alt="Figure from the question pool"></div>`:''}${optHtml(q.a,shuffle([0,1,2,3]))}`);
      app.querySelector('.cfoot').hidden=true;app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const c=+b.dataset.k,ok=c===q.c;record(q.id,ok);save();res.push({id:q.id,c,ok});next()})};
    const end=()=>{const s=res.filter(r=>r.ok).length,ok=s>=8,p=pc(),old=p.cp[uid];p.cp[uid]={t:Date.now(),s:Math.max(s,old?old.s:0),n:10,ok:ok||!!(old&&old.ok)};
      const miss=res.filter(r=>!r.ok),back=[...new Set(miss.map(r=>u.lessons.find(l=>l.questions.includes(r.id))))];
      save();view='course';
      app.innerHTML=`<main class="cstep cend"><p class="cscore ${ok?'ok':''}"><b>${s}</b> of 10</p><h1>${ok?`Unit ${i} cleared`:'Close. A little more time on this unit'}</h1><p>${ok?'You would hold your own on these questions on exam day.':'8 of 10 clears the unit. Go back over what you missed, then try again. You will get a different mix.'}</p>
      ${back.length?`<h3>Worth another look</h3>${back.map(l=>`<button class="fambtn" data-l="${l.id}"><span>Lesson</span><b>${esc(l.title)}</b></button>`).join('')}`:''}
      ${miss.map(r=>`<div class="miss"><p style="margin:0">${esc(BY[r.id].q)}</p><div class="ans w">${esc(BY[r.id].a[r.c])}</div><div class="ans r">${esc(BY[r.id].a[BY[r.id].c])}</div><p class="small" style="margin:6px 0 0">${esc(hookOf(r.id))}</p></div>`).join('')}</main>
      <div class="cfoot"><div><button class="cback">Course</button><button class="pri cnext">${ok?'Continue':'Try again'}</button></div></div>`;
      app.querySelector('.cback').onclick=leave;NEXT().onclick=()=>ok?leave():checkpoint(uid);app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{location.hash='lesson-'+b.dataset.l});scrollTo(0,0)};
    next();
  }

  return{init,
    pick(t){pickTab(t)},
    home(){if(!C)return false;if(!pc().hi){welcome();return true}if(sec==='topics'||sec==='more'||tab!=='course')return false;courseHome();return true},
    /* Practice home: the tabs, then one line that says what this side is for and points to the course when that is the better next step. */
    tabs(){if(!C)return;const p=pc(),nx=nextId(),go=nx&&(doneN()||p.at),ready=odds().pass>.5;
      app.querySelector('.hero').insertAdjacentHTML('afterend',`<div class="chint"><p>${!nx?'<b>You’ve finished the course.</b> Take practice exams until you pass every time.':go?`<b>These questions test you. They don’t teach first.</b> Your next lesson is waiting in the course: ${esc(LES[nx].title)}.`:ready?'<b>These questions test you.</b> If a topic feels shaky, the course explains it.':'<b>These questions test you. They don’t teach first.</b> '+esc(T.hint)}</p>
      <div class="row">${nx?`<button id="tgo">${go?'Next lesson':'Go to the course'}</button>`:''}<button class="clink" id="thelp">Help me choose</button></div></div>`);
      if(nx)$('#tgo').onclick=()=>go?choose('course','lesson-'+(p.at&&built(p.at.id)&&!p.done[p.at.id]?p.at.id:nx)):pickTab('course');$('#thelp').onclick=goTo('start')},
    /* After a failed mock exam: the first lesson, in course order, that teaches something they missed. */
    after(d){if(!C||!d.exam||d.s>=PASS||!d.miss.length)return;const l=ORDER.find(id=>built(id)&&LES[id].questions.some(q=>d.miss.some(m=>m.id===q)));
      app.querySelector('.card').insertAdjacentHTML('beforeend',`<button class="fambtn" id="aft"><span>The course teaches what you missed. Start here:</span><b>${esc(LES[l].title)}</b></button>`);$('#aft').onclick=()=>choose('course','lesson-'+l)},
    route(){if(!C)return false;halt();const h=location.hash,s=h.match(/^#start(?:-(new|check|exam|none))?$/),l=h.match(/^#lesson-([a-z0-9-]+)$/),k=h.match(/^#checkpoint-([a-z0-9-]+)$/);
      if(s){({new:sugNew,check:startCheck,exam:()=>sugExam(),none:T.none&&sugNone}[s[1]]||welcome)();return true}
      if(l&&built(l[1])){lesson(l[1]);return true}if(k&&C.units.some(u=>u.id===k[1]&&u.lessons.every(x=>x.built))){checkpoint(k[1]);return true}return false}};
})();
