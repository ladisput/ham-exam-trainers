/* ---- The course ----
   courses/_course.json = the map (units, lessons, each lesson's exam questions); courses/<lesson>.json = one lesson's steps (format in SPEC.md).
   Three screens: the course home (#app, no hash), a lesson (#lesson-<id>) and a unit checkpoint (#checkpoint-<unit>).
   Progress is P.course = {done:{lesson:{t,s,n}}, at:{id,q,i,first}, cp:{unit:{t,s,n}}, tab}; answers to exam questions also go into P.h, so the
   practice side's S-meter moves as you learn. */
const COURSE=(()=>{
  let C=null,LES={},ORDER=[],S=null,stop=null,tab=null,DOC={};
  const pc=()=>{const c=P.course=P.course||{};c.done=c.done||{};c.cp=c.cp||{};c.at=c.at||null;return c}; // the same object every time: callers write to it
  const rich=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
  const built=id=>LES[id]&&LES[id].built,unitOf=id=>C.units.find(u=>u.lessons.some(l=>l.id===id));
  const doneN=()=>ORDER.filter(id=>pc().done[id]).length;
  const nextId=()=>ORDER.find(id=>built(id)&&!pc().done[id]);
  const halt=()=>{if(stop){try{stop()}catch(e){}stop=null}};
  const pickTab=t=>{tab=t;pc().tab=t;save();if(location.hash)history.replaceState(null,'',location.pathname+location.search);home();scrollTo(0,0)};
  const tabsHtml=t=>`<div class="ctabs" role="group" aria-label="Choose a section"><button data-ct="course" aria-pressed="${t==='course'}">Course</button><button data-ct="practice" aria-pressed="${t==='practice'}">Practice exams</button></div>`;
  const wireTabs=()=>app.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>pickTab(b.dataset.ct));
  function init(map){C=map;C.units.forEach(u=>u.lessons.forEach(l=>{LES[l.id]=l;ORDER.push(l.id)}));
    const p=pc();tab=p.tab||(Object.keys(P.h).length&&!Object.keys(p.done).length?'practice':'course')}

  /* Unit dial: every unit is a mark on a tuning scale; the needle sits at how far you are. */
  function dial(){
    const n=C.units.length,X=k=>16+308*k/n,pos=doneN()/ORDER.length*n;let g='';
    let c=0;C.units.forEach((u,i)=>{const d=u.lessons.filter(l=>pc().done[l.id]).length;u.lessons.forEach((l,j)=>{if(j)g+=`<path d="M${X(i+j/u.lessons.length)} 30V38" class="tk"/>`});g+=`<path d="M${X(i)} 22V38" class="tk m"/><text x="${X(i+.5)}" y="19">${i+1}</text>`;c+=d});
    g+=`<path d="M${X(n)} 22V38" class="tk m"/>`;
    const at=ORDER.find(id=>!pc().done[id]),u=at?C.units.indexOf(unitOf(at)):n,li=at?unitOf(at).lessons.findIndex(l=>l.id===at)/unitOf(at).lessons.length:0,x=X(Math.min(n,u+li));
    return`<svg class="cdial" viewBox="0 0 340 50" role="img" aria-label="${doneN()} of ${ORDER.length} lessons done"><path d="M16 38H324" class="tk m"/>${g}<path d="M${x} 8V46" class="cndl"/></svg>`;
  }
  function courseHome(){
    view='course';R=null;S=null;halt();
    const p=pc(),nx=p.at&&built(p.at.id)&&!p.done[p.at.id]?p.at.id:nextId(),fresh=!doneN()&&!p.at,cov=new Set();
    Object.keys(p.done).forEach(id=>LES[id]&&LES[id].questions.forEach(q=>cov.add(q)));
    const nl=nx&&LES[nx],nu=nx&&unitOf(nx),mid=p.at&&p.at.id===nx&&(p.at.i>0||p.at.next>0);
    app.innerHTML=`${tabsHtml('course')}
    <header class="chero"><h1>${fresh?'Get your ham radio license, starting from zero':'Technician course'}</h1>
    <p>${fresh?`${ORDER.length} short lessons that take you from “what is a radio wave?” to ready for the Technician exam. You learn by doing things, and you answer the real exam questions as you go.`:`<b>${doneN()}</b> of ${ORDER.length} lessons done. <b>${cov.size}</b> of ${POOL.qs.length} exam questions covered.`}</p>
    ${dial()}
    ${nl?`<button class="pri cgo" data-l="${nx}"><span>${fresh?'Start with lesson 1':mid?'Pick up where you left off':'Next lesson'}</span><b>${esc(nl.title)}</b></button>`:`<p class="cbuilt">You have finished every lesson that is ready so far.</p>`}
    ${fresh?'<p class="small mute" style="margin:10px 0 0">No experience, equipment or math background needed. Your place is saved on this device.</p>':''}</header>
    ${C.preview?`<p class="cprev"><b>Being built.</b> ${esc(C.preview)}</p>`:''}
    ${fresh?installTip():''}
    ${C.units.map((u,i)=>{const d=u.lessons.filter(l=>p.done[l.id]).length,any=u.lessons.some(l=>l.built),open=u===nu||(any&&d>0&&d<u.lessons.length)||(fresh&&i===0),cp=p.cp[u.id],all=u.lessons.every(l=>l.built);
      return`<details class="cunit" ${open?'open':''}><summary><span class="cnum">${i+1}</span><span class="cut"><b>${esc(u.title)}</b><span>${esc(u.blurb)}</span></span><span class="cct">${cp&&cp.ok?'Cleared':d?`${d}/${u.lessons.length}`:`${u.lessons.length} lessons`}</span></summary>
      <ol class="crail">${u.lessons.map(l=>{const dn=p.done[l.id],cur=l.id===nx;return`<li class="${dn?'dn':''} ${cur?'cur':''} ${l.built?'':'soon'}">${l.built?`<button data-l="${l.id}">`:'<div>'}<b>${esc(l.title)}</b><span>${dn?`Done · ${dn.s} of ${dn.n} right first try`:l.built?`About ${l.minutes} minutes · ${l.questions.length} exam questions`:`Planned · ${l.questions.length} exam questions`}</span>${l.built?'</button>':'</div>'}</li>`}).join('')}
      ${all?`<li class="ck ${cp&&cp.ok?'dn':''}"><button data-cp="${u.id}"><b>Unit ${i+1} checkpoint</b><span>${cp?`Best: ${cp.s} of ${cp.n}`:'10 mixed questions. Know this already? Take it now and skip ahead.'}</span></button></li>`:''}</ol></details>`}).join('')}
    <div class="cfinal"><b>Then: exam day</b><p>When the lessons are done, <button class="clink" data-ct="practice">Practice exams</button> gives you full mock exams until you pass every time. The exam is ${EX} questions, and ${PASS} right is a pass.</p></div>`;
    wireTabs();
    app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{location.hash='lesson-'+b.dataset.l});
    app.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>{location.hash='checkpoint-'+b.dataset.cp});
    if($('#instx'))$('#instx').onclick=()=>{try{localStorage.setItem(LS+'-tipdone','1')}catch(e){}courseHome()};
    if($('#inst'))$('#inst').onclick=async()=>{const e=window.__bip;if(!e)return;window.__bip=null;e.prompt();try{await e.userChoice}catch(x){}courseHome()};
  }

  /* ---- Lesson player ---- */
  /* Warm-up: up to two exam questions from finished lessons, missed ones first, then the ones seen longest ago. */
  function warmups(id){const p=pc(),ds=ORDER.filter(x=>x!==id&&p.done[x]).sort((a,b)=>p.done[a].t-p.done[b].t),out=[];
    ds.flatMap(x=>shuffle(LES[x].questions)).sort((a,b)=>(last(a)==='0'?0:1)-(last(b)==='0'?0:1)).forEach(q=>{if(out.length<2)out.push('w:'+q)});return out}
  async function lesson(id){
    halt();R=null;view='lesson';app.innerHTML='<p class="mute">Loading…</p>';
    let d=DOC[id];if(!d){try{d=DOC[id]=await fetch('courses/'+id+'.json').then(r=>{if(!r.ok)throw 0;return r.json()})}catch(e){app.innerHTML='<p>This lesson didn\'t load. Check your connection and try again.</p><button id="cx">Back to the course</button>';$('#cx').onclick=leave;return}}
    if(location.hash!=='#lesson-'+id)return;
    const p=pc();
    if(!p.at||p.at.id!==id||p.at.v!==d.steps.length)p.at={id,v:d.steps.length,q:[...warmups(id),...d.steps.map((_,i)=>String(i))],i:0,first:{}};
    if(p.at.next>p.at.i)p.at.i=p.at.next; // left right after answering: don't ask it again
    S={id,d,at:p.at};save();step();
  }
  const leave=()=>{halt();S=null;location.hash=''};
  function shell(n,i,label,body){
    app.innerHTML=`<div class="cbar"><button class="cx" aria-label="Leave and save my place">✕</button><div class="cprog" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}" aria-label="${esc(label)}">${Array.from({length:n+1},()=>'<i></i>').join('')}<u style="left:${i/n*100}%"></u></div></div>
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
    const box=app.querySelector('.cstep');({say:rSay,play:rPlay,ask:rAsk,pool:rPool})[st.t](box,st);
    const h=box.querySelector('h2,.q');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
  }
  const paras=a=>(a||[]).map(x=>`<p>${rich(x)}</p>`).join('');
  function rSay(box,s){
    box.innerHTML=`<h2>${esc(s.h)}</h2>${paras(s.p)}${s.formula?`<div class="cform">${esc(s.formula)}</div>`:''}${s.table?`<table class="ctab">${s.table.map(r=>`<tr>${r.map((c,i)=>`<${i?'td':'th'}>${esc(c)}</${i?'td':'th'}>`).join('')}</tr>`).join('')}</table>`:''}`;
  }
  function rPlay(box,s){
    box.innerHTML=`<h2>${esc(s.h)}</h2>${paras(s.p)}<p class="cgoal">${esc(s.goal)}</p><div class="cscene"></div><div class="cafter" aria-live="polite"></div>`;
    const nx=NEXT();nx.textContent='Skip this one';nx.classList.remove('pri');
    const done=()=>{if(!box.isConnected)return;nx.textContent='Continue';nx.classList.add('pri');box.querySelector('.cgoal').classList.add('ok');const a=box.querySelector('.cafter');a.innerHTML=`<p>${rich(s.after)}</p>`;reveal(a)};
    try{stop=SCENES[s.scene](box.querySelector('.cscene'),done,s)||null}catch(e){done()}
  }
  function reveal(el){requestAnimationFrame(()=>{const r=el.getBoundingClientRect(),lim=innerHeight-96;if(r.bottom>lim)scrollBy({top:Math.min(r.bottom-lim,Math.max(0,r.top-70)),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})})}
  function choices(box,opts,right,cb){
    const nx=NEXT();nx.hidden=true;
    box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const k=+b.dataset.k,ok=k===right;box.querySelectorAll('.opt').forEach(o=>{const kk=+o.dataset.k;o.disabled=true;if(kk===right)o.classList.add('right');else if(kk===k)o.classList.add('wrong')});cb(ok,k);nx.hidden=false;nx.focus({preventScroll:true})});
  }
  const optHtml=(a,ord)=>`<div class="copts">${ord.map(k=>`<button class="opt" data-k="${k}">${esc(a[k])}</button>`).join('')}</div><div class="cafter" aria-live="polite"></div>`;
  function rAsk(box,s){
    const g=s.kind==='guess';
    box.innerHTML=`<p class="ctag">${g?'Take a guess. It doesn\'t count.':'Quick check. Not on the exam.'}</p><p class="q">${esc(s.q)}</p>${optHtml(s.a,s.a.map((_,i)=>i))}`;
    choices(box,s.a,s.c,ok=>{const a=box.querySelector('.cafter');a.innerHTML=`<p><b>${ok?(g?'Good instinct.':'Right.'):(g?'A fair guess.':'Not this time.')}</b> ${rich(s.why)}</p>`;reveal(a)});
  }
  function rPool(box,s){
    const id=s.q,q=BY[id],at=S.at,why=s.why||(Object.values(DOC).flatMap(d=>d.steps).find(x=>x.t==='pool'&&x.q===id)||{}).why||hookOf(id);
    box.innerHTML=`<p class="ctag ex">${s.mode==='w'?'Warm-up from an earlier lesson':s.mode==='r'?'One more look at this one':'Real exam question'}<span>${id}</span></p><p class="q">${esc(q.q)}</p>
    ${q.f?`<div class="fig"><img src="fig/${q.f}" alt="Figure ${esc(q.f.replace('.png','').toUpperCase())} from the question pool"></div>`:''}${optHtml(q.a,shuffle([0,1,2,3]))}`;
    choices(box,q.a,q.c,ok=>{
      record(id,ok);if(!s.mode&&at.first[id]===undefined)at.first[id]=ok;
      if(!ok&&!at.q.slice(at.i+1).includes('r:'+id))at.q.push('r:'+id);
      at.next=at.i+1;save();const a=box.querySelector('.cafter');a.innerHTML=`<p><b>${ok?'Right.':'Not quite.'}</b> ${rich(why)}</p>${ok?'':'<p class="small mute">You will see this one again before the lesson ends.</p>'}`;reveal(a)});
  }
  function finishLesson(){
    const p=pc(),id=S.id,L=LES[id],v=Object.values(S.at.first),s=v.filter(Boolean).length,n=v.length;
    p.done[id]={t:Date.now(),s,n};p.at=null;save();
    const u=unitOf(id),uDone=u.lessons.every(l=>p.done[l.id]),nx=nextId(),d=S.d;S=null;view='course';
    const log=ORDER.filter(x=>p.done[x]).sort((a,b)=>p.done[b].t-p.done[a].t).slice(0,4);
    app.innerHTML=`<main class="cstep cend"><h1>That's one for the logbook</h1><p>${s===n?`All ${n} exam questions right on the first try.`:`${s} of ${n} exam questions right on the first try, and you went back and fixed the rest.`}</p>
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
    home(){if(!C)return false;if(tab!=='course')return false;courseHome();return true},
    tabs(){if(!C)return;app.insertAdjacentHTML('afterbegin',tabsHtml('practice'));wireTabs()},
    route(){if(!C)return false;halt();const h=location.hash,l=h.match(/^#lesson-([a-z0-9-]+)$/),k=h.match(/^#checkpoint-([a-z0-9-]+)$/);
      if(l&&built(l[1])){lesson(l[1]);return true}if(k&&C.units.some(u=>u.id===k[1]&&u.lessons.every(x=>x.built))){checkpoint(k[1]);return true}return false}};
})();
