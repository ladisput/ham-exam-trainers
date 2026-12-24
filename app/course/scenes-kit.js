/* Shared scenes, set up from the lesson file: a play step's `cfg` holds the content. The lab() helper below is also what the
   one-off scenes in scenes-units.js are built on. */
const cT=(x,y,t,c='crow mid')=>`<text x="${x}" y="${y}" class="${c}">${t}</text>`;
const cD=(d,c)=>`<path d="${d}" class="${c}"/>`;
const cBar=(x,y,w,h,f,c='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="cbk"/><rect x="${x}" y="${y}" width="${Math.max(0,Math.min(1,f))*w}" height="${h}" rx="3" class="cfl ${c}"/>`;
const cFade=(x,c)=>x?c:'';
/* A picture with controls under it. ctl: {k,type:'range',label,min,max,step,val,fmt} | {k,type:'seg',label,opts:[[value,text]],val} | {k,type:'btn',label}.
   draw(s,t) returns {g:svg, say, ok}; the goal is met once ok has held for `hold` ms after the learner touched something.
   s holds each control's value; a button's value counts its presses, and s[k+'At'] is when it was last pressed (seconds, same clock as t). */
const lab=(el,done,o)=>{
  const s=Object.assign({},o.state),t0=performance.now(),now=()=>(performance.now()-t0)/1000;let fin=false,since=0,touched=false,dirty=true,said=null;
  const c=o.ctl.map(k=>k.type==='range'?`<label class="cl"><span>${k.label}</span>${k.fmt?`<b class="cv" data-v="${k.k}"></b>`:''}<input type="range" data-r="${k.k}" min="${k.min}" max="${k.max}" step="${k.step||1}" value="${k.val}"></label>`
    :k.type==='seg'?`${k.label?`<p class="cl cll">${k.label}</p>`:''}<div class="cseg" role="group" aria-label="${k.label||o.alt}" style="--n:${k.opts.length}">${k.opts.map(p=>`<button data-k="${k.k}" data-v="${p[0]}">${p[1]}</button>`).join('')}</div>`
    :`<button class="pri cbtn" data-b="${k.k}">${k.label}</button>`).join('');
  el.innerHTML=`<svg class="cs" viewBox="0 0 ${(o.vb||[340,200]).join(' ')}" role="img" aria-label="${o.alt}"></svg><p class="csay" aria-live="polite"></p>${c}`;
  const svg=el.firstChild,say=el.querySelector('.csay');
  const touch=(k,v)=>{s[k]=v;touched=true;dirty=true;if(o.on)o.on(k,s,now())};
  o.ctl.forEach(k=>{
    if(k.type==='range'){s[k.k]=k.val;const i=el.querySelector(`[data-r=${k.k}]`),f=()=>{if(k.fmt)el.querySelector(`.cv[data-v=${k.k}]`).textContent=k.fmt(s[k.k],s)};f();i.oninput=()=>{touch(k.k,+i.value);f()}}
    else if(k.type==='seg'){s[k.k]=k.val;const bs=[...el.querySelectorAll(`[data-k=${k.k}]`)],m=()=>bs.forEach(b=>{const on=b.dataset.v===String(s[k.k]);b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on)});m();bs.forEach((b,i)=>b.onclick=()=>{touch(k.k,k.opts[i][0]);m()})}
    else{s[k.k]=0;el.querySelector(`[data-b=${k.k}]`).onclick=()=>{s[k.k+'At']=now();touch(k.k,s[k.k]+1)}}});
  return cLoop((_,dt)=>{if(!dirty&&!o.anim&&!since)return;const t=now();
    if(dirty||o.anim){const r=o.draw(s,t,dt);svg.innerHTML=r.g;if(r.say!==undefined&&r.say!==said){said=r.say;say.textContent=r.say}
      if(r.ok&&touched&&!fin){since=since||t}else if(!r.ok)since=0;dirty=false}
    if(since&&!fin&&t-since>=(o.hold===undefined?.5:o.hold)){fin=true;since=0;done()}});
};

/* small drawings, about 44 wide, standing on y=0 at their centre */
const ICON={
  ht:'<path d="M-9 -44V-70" class="cl1 k5"/><rect x="-15" y="-46" width="30" height="46" rx="5" class="cf1"/><rect x="-11" y="-40" width="22" height="11" rx="2" class="cf2"/><path d="M-7 -21H7M-7 -14H7M-7 -7H7" class="cl2"/>',
  rig:'<rect x="-24" y="-28" width="48" height="24" rx="4" class="cf1"/><rect x="-19" y="-23" width="22" height="13" rx="2" class="cf2"/><circle cx="13" cy="-16" r="6" class="cf3"/><path d="M-18 -4V0M18 -4V0" class="cl1"/>',
  tower:'<path d="M-13 0L-3 -62H3L13 0M-10 -18H10M-8 -34H8M-5 -48H5M-13 0L8 -34M13 0L-8 -34M0 -62V-78" class="cl1"/>',
  ant:'<path d="M0 0V-52M0 -52L-16 -74M0 -52L16 -74M-16 -74H16" class="cl1"/>',
  net:'<path d="M-20 -8a11 11 0 0 1 3 -21a15 15 0 0 1 28 -5a12 12 0 0 1 9 26z" class="cf4"/>',
  pc:'<rect x="-22" y="-40" width="44" height="29" rx="3" class="cf1"/><rect x="-18" y="-36" width="36" height="21" class="cf2"/><path d="M-28 -4H28" class="cl1 k5"/>',
  phone:'<rect x="-11" y="-42" width="22" height="42" rx="4" class="cf1"/><rect x="-8" y="-37" width="16" height="28" class="cf2"/>',
  house:'<path d="M-24 -24L0 -46L24 -24M-18 -28V0H18V-28M-5 0V-15H5V0" class="cl1"/>',
  box:'<rect x="-20" y="-32" width="40" height="30" rx="4" class="cf1"/><circle cx="-11" cy="-10" r="2.5" class="cf5"/><circle cx="-3" cy="-10" r="2.5" class="cf5"/>',
  psu:'<rect x="-22" y="-32" width="44" height="30" rx="4" class="cf1"/><path d="M-14 -17H-4M-9 -22V-12M5 -17H15" class="cl3"/>',
  sat:'<rect x="-8" y="-40" width="16" height="22" rx="2" class="cf1"/><path d="M-28 -36H-11V-22H-28zM11 -36H28V-22H11zM0 -18V-8" class="cl1"/>',
  man:'<circle cx="0" cy="-42" r="7" class="cf6"/><path d="M0 -35V-16M0 -16L-8 0M0 -16L8 0M-11 -24L0 -31L11 -24" class="cl1"/>',
  tv:'<rect x="-24" y="-40" width="48" height="32" rx="3" class="cf1"/><rect x="-20" y="-36" width="40" height="24" class="cf2"/><path d="M-10 0L0 -8L10 0" class="cl1"/>',
  bat:'<rect x="-20" y="-28" width="40" height="28" rx="3" class="cf1"/><path d="M-12 -28V-33M12 -28V-33" class="cl1 k5"/><path d="M-16 -15H-8M-12 -19V-11M8 -15H16" class="cl3"/>',
  flag:'<path d="M-10 0V-46M-10 -46H16L8 -36L16 -26H-10" class="cl1"/>'
};
const cI=(n,x,y,l,c='')=>`<g transform="translate(${x} ${y})" class="${c}">${ICON[n]}</g>${l?String(l).split('|').map((q,i)=>cT(x,y+16+i*14,q)).join(''):''}`;

/* sort: cfg {unit, bins:[[id,name,sub]], items:[[text,bin,hint]]} */
SCENES.sort=(el,done,{cfg:C})=>{
  const I=C.items,got={};let i=0;C.bins.forEach(b=>got[b[0]]=0);const word=I.some(x=>x[0].length>9);
  el.innerHTML=`<div class="cdisp${word?' cw':''}"><b></b><span></span></div><div class="cbins n${C.bins.length}">${C.bins.map(b=>`<button data-b="${b[0]}"><b>${b[1]}</b>${b[2]?`<span>${b[2]}</span>`:''}<i></i></button>`).join('')}</div><p class="csay" aria-live="polite">1 of ${I.length}</p>`;
  const say=el.querySelector('.csay'),show=()=>{el.querySelector('.cdisp b').textContent=i<I.length?I[i][0]:'All sorted';el.querySelector('.cdisp span').textContent=i<I.length?C.unit||'':'';Object.keys(got).forEach(k=>el.querySelector(`[data-b="${k}"] i`).textContent=got[k]||'')};
  el.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{if(i>=I.length)return;const x=I[i];if(b.dataset.b===x[1]){got[x[1]]++;i++;say.textContent=`Right.${i<I.length?` ${i+1} of ${I.length}`:''}`;show();if(i===I.length){el.querySelector('.cdisp').remove();el.querySelectorAll('[data-b]').forEach(z=>{z.disabled=true;z.classList.add('all');z.querySelector('i').innerHTML=I.filter(q=>q[1]===z.dataset.b).map(q=>`<u>${q[0]}</u>`).join('')});say.textContent='All sorted.';done()}}
    else{say.textContent=x[2]||C.hint;b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}});show();
};

/* talk: a conversation on the air. cfg {freq, turns:[{who,hear}|{pick:[…],c,no:[why each wrong one is wrong]}]} */
SCENES.talk=(el,done,{cfg:C})=>{
  let i=0,tm;el.innerHTML=`<div class="ctalk"><p class="ctf">${C.freq}</p><div class="ctl" aria-live="polite"></div></div><div class="cto"></div><p class="csay" aria-live="polite"></p>`;
  const log=el.querySelector('.ctl'),op=el.querySelector('.cto'),say=el.querySelector('.csay');
  const add=(w,t,me)=>{const d=document.createElement('p');d.className=me?'me':'';d.innerHTML=`<span>${w}</span>${t}`;log.append(d)};
  const next=()=>{op.innerHTML='';if(i>=C.turns.length){done();return}const u=C.turns[i];
    if(u.hear){add(u.who,u.hear);i++;tm=setTimeout(next,i<C.turns.length&&C.turns[i].hear?700:250);return}
    op.innerHTML=u.pick.map((p,k)=>`<button class="opt" data-p="${k}">${p}</button>`).join('');
    op.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=+b.dataset.p;if(k===u.c){say.textContent='';add('You',u.pick[k],1);i++;op.innerHTML='';tm=setTimeout(next,500)}else{b.disabled=true;b.classList.add('wrong');say.textContent=u.no[k]}})};
  next();return()=>clearTimeout(tm);
};

/* lock: match every setting, then key up. cfg {sheet:[[name,value]], dials:[[label,[choices],right,start,hint]], btn, target, yes} */
SCENES.lock=(el,done,{cfg:C})=>{
  const card=document.createElement('table'),box=document.createElement('div');card.className='ctab csheet';card.innerHTML=C.sheet.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('');el.append(card,box);
  let res=null;
  return lab(box,done,{alt:'Your radio trying to reach '+C.target,vb:[340,112],anim:true,hold:.9,ctl:[...C.dials.map((d,i)=>({k:'d'+i,type:'seg',label:d[0],opts:d[1].map((x,j)=>[j,x]),val:d[3]})),{k:'go',type:'btn',label:C.btn||'Press the button and talk'}],
    on:(k,s)=>{if(k==='go'){const j=C.dials.findIndex((d,i)=>s['d'+i]!==d[2]);res=j<0?true:C.dials[j][4]}else res=null},
    draw:(s,t)=>{const a=s.goAt?Math.min(1,(t-s.goAt)/.8):0,on=res===true&&a===1,p=[];if(res!==null)for(let x=66;x<=66+206*a;x+=2)p.push([x,46+5*Math.sin((x-t*90)/5)]);
      return{g:cI('ht',44,92,'You')+cI(C.icon||'tower',292,92,C.target)+(p.length>1?cD(cPath(p),on?'cok':'cwv'):'')+(a===1&&res!==null?cT(170,30,on?'You are in':'No answer',on?'tok':'tbad'):''),say:res===null?'':a<1?'Calling…':res===true?C.yes:res,ok:on}}});
};

/* path: watch a message travel. cfg {btn, routes:[{name,nodes:[[icon,label]],stop,note}]}; every route has to be sent once */
SCENES.path=(el,done,{cfg:C})=>{
  const R=C.routes,sent=new Set();
  return lab(el,done,{alt:'A message passing from one station to the next',vb:[340,128],anim:true,hold:.2,ctl:[...(R.length>1?[{k:'r',type:'seg',label:C.label||'',opts:R.map((r,i)=>[i,r.name]),val:0}]:[]),{k:'go',type:'btn',label:C.btn||'Send a message'}],
    on:(k,s)=>{if(k==='r')s.go=0},
    draw:(s,t)=>{const r=R[s.r||0],n=r.nodes.length,X=i=>36+i*268/(n-1),end=r.stop===undefined?n-1:r.stop,D=.75*(n-1),a=s.go?Math.min(end,(t-s.goAt)/D*(n-1)):0,x=X(0)+a*268/(n-1),there=s.go&&a===end;if(there)sent.add(s.r||0);
      let g=r.nodes.slice(1).map((_,i)=>cD(`M${X(i)+26} 62H${X(i+1)-26}`,a>=i+1?'cok':'cln')).join('')+r.nodes.map((d,i)=>cI(d[0],X(i),92,d[1])).join('');
      if(s.go&&!there)g+=`<circle cx="${x}" cy="62" r="7" class="cdot"/>`;if(there&&r.stop!==undefined&&end<n-1)g+=cD(`M${X(end)+38} 54l14 16m0 -16l-14 16`,'cxx');
      return{g,say:there?r.note:s.go?'On its way…':R.length>1&&sent.size?`${sent.size} of ${R.length} tried`:'',ok:sent.size===R.length}}});
};

/* gap: where does the part belong? cfg {nodes:[[icon,label]], part, gaps:[why], right} (gaps sit between nodes) */
SCENES.gap=(el,done,{cfg:C})=>{
  const n=C.nodes.length,X=i=>40+i*260/(n-1);
  return lab(el,done,{alt:C.nodes.map(x=>x[1]).join(', then ').replace(/\|/g,' '),vb:[340,132],ctl:[{k:'g',type:'seg',label:C.part+' goes in',opts:C.gaps.map((_,i)=>[i,'Spot '+'ABCD'[i]]),val:-1}],
    draw:s=>{let g=cD(`M${X(0)} 60H${X(n-1)}`,'cln k5')+C.nodes.map((d,i)=>`<rect x="${X(i)-27}" y="26" width="54" height="62" class="cpg"/>`+cI(d[0],X(i),84,d[1])).join('');
      for(let i=0;i<n-1;i++){const x=(X(i)+X(i+1))/2,on=s.g===i;g+=`<rect x="${x-13}" y="46" width="26" height="26" rx="13" class="cgp${on?(i===C.right?' ok':' no'):''}"/>`+cT(x,64,'ABCD'[i],'cgt'+(on?' on':''))}
      return{g,say:s.g<0?'':C.gaps[s.g],ok:s.g===C.right}}});
};

/* order: tap the pieces in the right order. cfg {items:[[name,what it does]], shuffle:[…indexes], hint} */
SCENES.order=(el,done,{cfg:C})=>{
  let i=0;const I=C.items;
  el.innerHTML=`<ol class="cord">${I.map(()=>'<li></li>').join('')}</ol><div class="cchips">${C.shuffle.map(k=>`<button data-o="${k}">${I[k][0]}</button>`).join('')}</div><p class="csay" aria-live="polite">${C.start||'What comes first?'}</p>`;
  const say=el.querySelector('.csay'),li=el.querySelectorAll('li');li[0].className='nx';
  el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const k=+b.dataset.o;if(k===i){li[i].className='in';li[i].innerHTML=`<b>${I[i][0]}</b><span>${I[i][1]}</span>`;b.disabled=true;b.style.visibility='hidden';i++;if(li[i])li[i].className='nx';say.textContent=i<I.length?'Yes. What is next?':'';if(i===I.length){el.querySelector('.cchips').remove();done()}}
    else{say.textContent=C.hint;b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}});
};

/* wires: join each thing on the left to its partner on the right. cfg {heads:[left,right], pairs:[[a,b,why]], shuffle:[…]} */
SCENES.wires=(el,done,{cfg:C})=>{
  let a=null;const P=C.pairs,ok=new Set();
  el.innerHTML=`<div class="cwire"><svg aria-hidden="true"></svg><div>${C.heads?`<p>${C.heads[0]}</p>`:''}${P.map((p,i)=>`<button data-l="${i}">${p[0]}</button>`).join('')}</div><div>${C.heads?`<p>${C.heads[1]}</p>`:''}${C.shuffle.map(i=>`<button data-m="${i}">${P[i][1]}</button>`).join('')}</div></div><p class="csay" aria-live="polite">Tap one on the left.</p>`;
  const w=el.firstChild,svg=w.querySelector('svg'),say=el.querySelector('.csay'),L=i=>w.querySelector(`[data-l="${i}"]`),M=i=>w.querySelector(`[data-m="${i}"]`);
  const draw=()=>{const b=w.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${b.width} ${b.height}`);svg.innerHTML=[...ok].map(i=>{const p=L(i).getBoundingClientRect(),q=M(i).getBoundingClientRect(),x=p.right-b.left,y=p.top+p.height/2-b.top,X=q.left-b.left,Y=q.top+q.height/2-b.top;return`<path d="M${x} ${y}C${(x+X)/2} ${y} ${(x+X)/2} ${Y} ${X} ${Y}" class="cok k5"/>`}).join('')};
  w.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{a=+b.dataset.l;w.querySelectorAll('[data-l]').forEach(z=>z.classList.toggle('sel',z===b));say.textContent='Now its partner on the right.'});
  w.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{if(a===null){say.textContent='Tap one on the left first.';return}if(+b.dataset.m===a){ok.add(a);[L(a),b].forEach(z=>{z.disabled=true;z.classList.remove('sel');z.classList.add('dn')});say.textContent=P[a][2]||'Connected.';a=null;draw();if(ok.size===P.length)done()}else{say.textContent='Those two don\'t go together. Try another.';b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}});
  addEventListener('resize',draw);return()=>removeEventListener('resize',draw);
};

/* find: tap the named part of an exam figure. cfg {fig, view:[centre x%, centre y%, zoom], find:[[x%,y%,name,how to spot it,number]]} */
SCENES.find=(el,done,{cfg:C})=>{
  let i=0;const F=C.find,V=C.view;
  el.innerHTML=`<p class="cfind"></p><div class="fig cfig"><div style="width:${V[2]*100}%;height:${V[2]*100}%;left:${50-V[0]*V[2]}%;top:${50-V[1]*V[2]}%"><img src="fig/${C.fig}" alt="Exam figure ${C.fig.slice(0,3).toUpperCase()}">${F.map((f,k)=>`<button data-s="${k}" style="left:${f[0]}%;top:${f[1]}%" aria-label="Part ${f[4]}"></button>`).join('')}</div></div><p class="csay" aria-live="polite"></p>`;
  const say=el.querySelector('.csay'),show=()=>{el.querySelector('.cfind').innerHTML=i<F.length?`Tap the <b>${F[i][2]}</b><span>${F[i][3]}</span>`:'<b>Found them all</b><span>You can read this drawing.</span>'};
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(i>=F.length)return;const k=+b.dataset.s;if(k===i){b.classList.add('ok');b.disabled=true;say.textContent=`Number ${F[k][4]} is the ${F[k][2]}.`;i++;show();if(i===F.length)done()}else{say.textContent=`That one is the ${F[k][2]}.`;b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}});show();
};

/* cards: open each one. cfg {cards:[[name,sub,title,text]]} */
SCENES.cards=(el,done,{cfg:C})=>{
  const seen=new Set(),n=C.cards.length;
  el.innerHTML=`<div class="cpick n${n}">${C.cards.map((c,i)=>`<button data-n="${i}" aria-pressed="false"><b>${c[0]}</b>${c[1]?`<span>${c[1]}</span>`:''}</button>`).join('')}</div><div class="cstn sm" aria-live="polite"><p class="mute" style="margin:0">${C.empty||'Tap one to open it.'}</p></div>`;
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const i=+b.dataset.n;seen.add(i);el.querySelectorAll('[data-n]').forEach(x=>{x.classList.toggle('sel',x===b);x.classList.toggle('seen',seen.has(+x.dataset.n));x.setAttribute('aria-pressed',x===b)});el.querySelector('.cstn').innerHTML=`<p class="cver">${C.cards[i][2]}</p><p>${C.cards[i][3]}</p>`;if(seen.size===n)done()});
};

/* units: the same amount in different units. cfg {name, base, units:[[symbol,power of ten,plural name]], start, goal} */
SCENES.units=(el,done,{cfg:C})=>{
  const fmt=p=>{const v=C.base*Math.pow(10,-p);return v>=1?v.toLocaleString('en-US',{maximumFractionDigits:6}):v.toFixed(12).replace(/0+$/,'')};
  el.innerHTML=`<div class="cdisp"><b></b><span></span></div><div class="cunits" role="group" aria-label="Units, small to large" style="grid-template-columns:repeat(${C.units.length},1fr)">${C.units.map((u,i)=>`<button data-u="${i}">${u[0]}</button>`).join('')}</div><div class="cends"><span>smaller unit, bigger number</span><span>bigger unit, smaller number</span></div><p class="csay"></p>`;
  let ok=false;const set=i=>{el.querySelector('b').textContent=fmt(C.units[i][1]);el.querySelector('.cdisp span').textContent=C.units[i][0];el.querySelector('.csay').textContent=C.units[i][2];el.querySelectorAll('[data-u]').forEach((b,j)=>{b.classList.toggle('sel',i===j);b.setAttribute('aria-pressed',i===j)});if(i===C.goal&&!ok){ok=true;done()}};
  el.querySelectorAll('[data-u]').forEach((b,i)=>b.onclick=()=>set(i));set(C.start);
};

/* tri: the formula triangle. Cover the one you want. cfg {top, left, right, names:{letter:text}} */
SCENES.tri=(el,done,{cfg:C})=>{
  const seen=new Set(),k=[C.top,C.left,C.right];
  return lab(el,done,{alt:'Formula triangle with '+k.join(', '),vb:[340,176],hold:.2,ctl:[{k:'h',type:'seg',label:'I want to find',opts:k.map(x=>[x,C.names[x]]),val:''}],
    draw:s=>{if(s.h)seen.add(s.h);const c=(l,x,y)=>(s.h===l?`<rect x="${x-28}" y="${y-42}" width="56" height="50" rx="8" class="cfl"/>`+cT(x,y-8,'?','ctq'):cT(x,y,l,'ctr'));
      const f=s.h===C.top?`${C.top} = ${C.left} × ${C.right}`:s.h===C.left?`${C.left} = ${C.top} ÷ ${C.right}`:s.h?`${C.right} = ${C.top} ÷ ${C.left}`:'';
      return{g:cD('M170 6L272 170H68Z','ctg')+cD('M119 88H221M170 88V170','cln')+c(C.top,170,76)+c(C.left,132,148)+c(C.right,208,148),say:f||'Cover the letter you want to find.',ok:seen.size===3}}});
};
