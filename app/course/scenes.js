/* Course scenes: the hands-on pictures inside lessons. SCENES[name](el, done, step) fills el and calls done() once the learner has
   done what the step's `goal` asks; it returns a function that stops any animation. Colours come from the page's CSS variables. */
const SCENES={};
const cLoop=f=>{let id,on=true,t0=performance.now(),last=t0;const go=t=>{if(!on)return;f((t-t0)/1000,Math.min(.05,(t-last)/1000));last=t;id=requestAnimationFrame(go)};id=requestAnimationFrame(go);return()=>{on=false;cancelAnimationFrame(id)}};
const cPath=p=>'M'+p.map(a=>a[0].toFixed(1)+' '+a[1].toFixed(1)).join('L');
/* a handheld radio, 58 wide, standing on y=176; led: off | tx | rx */
const cHT=(x,name,f,id)=>`<g id="${id}" class="ht"><path d="M${x+11} 92 V38" class="hant"/><rect x="${x}" y="90" width="58" height="86" rx="8" class="hbody"/><circle cx="${x+46}" cy="98" r="3.5" class="hled"/>
<rect x="${x+7}" y="104" width="44" height="19" rx="3" class="hscr"/><text x="${x+29}" y="118" class="hfreq">${f}</text>${[0,1,2,3].map(i=>`<path d="M${x+14} ${134+i*8} H${x+44}" class="hgr"/>`).join('')}<text x="${x+29}" y="193" class="hname">${name}</text></g>`;
const cLed=(el,id,s)=>{el.querySelector('#'+id).dataset.led=s};

SCENES.ptt=(el,done)=>{
  el.innerHTML=`<svg class="cs" viewBox="0 0 340 200" role="img" aria-label="Two handheld radios, yours on the left and your friend's on the right"><g class="wv"></g>${cHT(26,'You','146.520','ha')}${cHT(256,'Friend','146.520','hb')}
  <g class="bub" style="display:none"><rect class="bb" x="110" y="104" width="120" height="34" rx="9"/><text class="bt" x="170" y="126"></text></g></svg>
  <button class="ptt" aria-label="Push to talk. Press and hold."><b>Hold to talk</b></button><p class="csay" aria-live="polite">Listening</p>`;
  const b=el.querySelector('.ptt'),say=el.querySelector('.csay'),wv=el.querySelector('.wv'),bub=el.querySelector('.bub'),bt=el.querySelector('.bt');
  let tx=0,held=0,from=null,reply=null,ok=false;const rings=[];
  const talk=(t)=>{bub.style.display=t?'':'none';bt.textContent=t||''};
  const down=e=>{e.preventDefault();if(tx||from==='b')return;tx=performance.now();clearTimeout(reply);from='a';b.classList.add('on');b.firstChild.textContent='On the air';cLed(el,'ha','tx');cLed(el,'hb','rx');say.textContent='Sending. Your friend is listening.';talk('"Hello, hello"')};
  const up=()=>{if(!tx)return;held=performance.now()-tx;tx=0;from=null;b.classList.remove('on');b.firstChild.textContent='Hold to talk';cLed(el,'ha','');cLed(el,'hb','');talk('');
    if(held<500){say.textContent='That was quick. Hold it down a bit longer.';return}
    say.textContent='Back to listening.';
    reply=setTimeout(()=>{from='b';cLed(el,'hb','tx');cLed(el,'ha','rx');talk('"Loud and clear!"');say.textContent='Your friend is sending. You are listening.';
      reply=setTimeout(()=>{from=null;cLed(el,'ha','');cLed(el,'hb','');talk('');say.textContent='Listening';if(!ok){ok=true;done()}},1700)},500)};
  b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch(x){}down(e)});['pointerup','pointercancel','lostpointercapture','blur'].forEach(n=>b.addEventListener(n,up));
  b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)down(e);else if(e.key===' '||e.key==='Enter')e.preventDefault()});b.addEventListener('keyup',up);b.addEventListener('contextmenu',e=>e.preventDefault());
  let next=0;const stop=cLoop((t,dt)=>{if(from&&t>next){rings.push({r:6,b:from==='b'});next=t+.28}
    rings.forEach(o=>o.r+=dt*150);while(rings.length&&rings[0].r>250)rings.shift();
    wv.innerHTML=rings.map(o=>`<path d="${o.b?`M${267-o.r*.94} ${38-o.r*.34}A${o.r} ${o.r} 0 0 0 ${267-o.r*.94} ${38+o.r*.34}`:`M${37+o.r*.94} ${38-o.r*.34}A${o.r} ${o.r} 0 0 1 ${37+o.r*.94} ${38+o.r*.34}`}" class="ring" style="opacity:${Math.max(0,1-o.r/250)}"/>`).join('')});
  return()=>{stop();clearTimeout(reply)};
};

SCENES.tune=(el,done)=>{
  let f=146.58,ok=false,tm;
  el.innerHTML=`<svg class="cs" viewBox="0 0 340 200" role="img" aria-label="Your radio and your friend's radio">${cHT(26,'You','146.580','ha')}${cHT(256,'Friend','146.520','hb')}<g class="tn"></g></svg>
  <div class="vfo"><button data-d="-1" aria-label="Down 20 kilohertz">−</button><div class="vscale" aria-hidden="true"><i></i><svg viewBox="0 0 240 44" preserveAspectRatio="xMidYMid slice"></svg></div><button data-d="1" aria-label="Up 20 kilohertz">+</button></div>
  <label class="cl">Tuning dial<input type="range" min="146400" max="146640" step="20" value="146580"></label><p class="csay" aria-live="polite"></p>`;
  const inp=el.querySelector('input'),say=el.querySelector('.csay'),tn=el.querySelector('.tn'),sc=el.querySelector('.vscale svg');
  const draw=()=>{const k=+inp.value;f=k/1000;el.querySelector('#ha .hfreq').textContent=f.toFixed(3);const on=k===146520;
    let g='';for(let q=146340;q<=146700;q+=5){const x=120+(q-k)*2.2;if(x<-20||x>260)continue;const M=q%20===0;g+=`<path d="M${x} 44V${M?26:35}" class="tk${M?' m':''}"/>`+(M&&q%40===0?`<text x="${x}" y="18">${(q/1000).toFixed(2)}</text>`:'')}
    sc.innerHTML=g;cLed(el,'ha','tx');cLed(el,'hb',on?'rx':'');
    const y=62,p=[];for(let x=74;x<=244;x+=2)p.push([x,y+(on?7:5)*Math.sin((x-74)/(on?6:6-(k-146520)/60))]);
    tn.innerHTML=`<path d="${cPath(p)}" class="${on?'cok':'cbad'}"/><text x="170" y="98" class="${on?'tok':'tbad'}">${on?'They hear you':'Nothing heard'}</text>`;
    say.textContent=on?'Matched.':`You are ${Math.abs(k-146520)} kHz too ${k>146520?'high':'low'}.`;
    clearTimeout(tm);if(on&&!ok)tm=setTimeout(()=>{ok=true;done()},500)};
  inp.oninput=draw;el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{inp.value=+inp.value+20*b.dataset.d;draw()});draw();
  return()=>clearTimeout(tm);
};

SCENES.voice=(el,done)=>{
  let on=false,ok=false,lvl=0,ph=0,tm;
  el.innerHTML=`<svg class="cs" viewBox="0 0 340 190" role="img" aria-label="Your voice, the steady carrier, and the two combined">
  ${[['Your voice',10],['Carrier',70],['What you send',130]].map(([t,y])=>`<text x="8" y="${y+8}" class="crow">${t}</text>`).join('')}<path class="cA cvo"/><path class="cB cca"/><path class="cC cmo"/></svg><button class="pri cbtn">Speak</button>`;
  const q=s=>el.querySelector(s),b=q('.cbtn');
  b.onclick=()=>{on=!on;b.textContent=on?'Stop':'Speak';if(on&&!ok)tm=setTimeout(()=>{ok=true;done()},1300)};
  const stop=cLoop((t,dt)=>{lvl+=((on?1:0)-lvl)*Math.min(1,dt*6);const v=x=>lvl*(Math.sin(x*.035-t*2.2)*.7+Math.sin(x*.071-t*3.1)*.3);
    const A=[],B=[],C=[];let p=0;for(let x=6;x<=334;x+=1.2){const s=v(x);A.push([x,38-15*s]);B.push([x,98-13*Math.sin(x*.42-t*4)]);p+=1.2*(.42+.27*s);C.push([x,158-13*Math.sin(p-t*4)])}
    q('.cA').setAttribute('d',cPath(A));q('.cB').setAttribute('d',cPath(B));q('.cC').setAttribute('d',cPath(C))});
  return()=>{stop();clearTimeout(tm)};
};

SCENES.lap=(el,done)=>{
  let st=0,run=false,ok=false;const D=6;
  el.innerHTML=`<svg class="cs" viewBox="0 0 340 210" role="img" aria-label="A signal circling the Earth"><circle cx="120" cy="105" r="62" class="cearth"/><path d="M120 43a30 62 0 0 0 0 124a30 62 0 0 0 0-124M58 105H182M66 74H174M66 136H174" class="cgrid"/><circle cx="120" cy="105" r="82" class="corb"/><path class="ctrail"/><circle r="7" class="cdot" cx="120" cy="23"/>
  <text x="280" y="78" class="cbig lapn">0.0</text><text x="280" y="98" class="crow mid">laps</text><text x="280" y="142" class="cbig sec">0.00</text><text x="280" y="162" class="crow mid">seconds</text></svg><button class="pri cbtn">Send the signal</button><p class="csay">Shown six times slower than real life.</p>`;
  const q=s=>el.querySelector(s),b=q('.cbtn');b.onclick=()=>{st=performance.now();run=true;b.disabled=true};
  const pt=a=>[120+82*Math.sin(a),105-82*Math.cos(a)];
  const stop=cLoop(()=>{if(!run)return;const s=Math.min(1,(performance.now()-st)/1000/D),L=7.5*s,a=L*2*Math.PI,[x,y]=pt(a),dot=q('.cdot');dot.setAttribute('cx',x);dot.setAttribute('cy',y);
    const tr=[];for(let k=Math.max(0,a-1.4);k<=a;k+=.1)tr.push(pt(k));if(tr.length>1)q('.ctrail').setAttribute('d',cPath(tr));q('.lapn').textContent=L.toFixed(1);q('.sec').textContent=s.toFixed(2);
    if(s===1){run=false;b.disabled=false;b.textContent='Send it again';if(!ok){ok=true;done()}}});
  return stop;
};

SCENES.race=(el,done)=>{
  let pickd=null,st=0,run=false,ok=false;const F=[['146 MHz',.13],['440 MHz',.3],['10,000 MHz',.95]];
  el.innerHTML=`<div class="cpick" role="group" aria-label="Pick a winner">${F.map((f,i)=>`<button data-i="${i}" aria-pressed="false">${f[0]}</button>`).join('')}</div><svg class="cs" viewBox="0 0 340 150" role="img" aria-label="Three signals racing to a finish line"><path d="M318 8V142" class="cfin"/>${F.map((f,i)=>`<path d="M10 ${28+i*46}H318" class="cgrid"/><path class="cr${i} cwv"/><circle r="6" cx="10" cy="${28+i*46}" class="cdot d${i}"/>`).join('')}</svg><button class="pri cbtn" disabled>Start the race</button><p class="csay" aria-live="polite"></p>`;
  const q=s=>el.querySelector(s),b=q('.cbtn');el.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{pickd=+x.dataset.i;el.querySelectorAll('[data-i]').forEach(z=>{z.classList.toggle('sel',z===x);z.setAttribute('aria-pressed',z===x)});if(!run)b.disabled=false});
  b.onclick=()=>{st=performance.now();run=true;b.disabled=true;q('.csay').textContent=''};
  return cLoop(()=>{if(!run)return;const s=Math.min(1,(performance.now()-st)/2600),X=10+308*s;F.forEach((f,i)=>{const p=[];for(let x=10;x<=X;x+=1)p.push([x,28+i*46-11*Math.sin((x-10)*f[1])]);if(p.length>1)q('.cr'+i).setAttribute('d',cPath(p));q('.d'+i).setAttribute('cx',X)});
    if(s===1){run=false;b.disabled=false;b.textContent='Race again';q('.csay').textContent='All three cross the line together.';if(!ok){ok=true;done()}}});
};

SCENES.fields=(el,done)=>{
  let ok=false;
  el.innerHTML=`<svg class="cs" viewBox="0 0 340 210" role="img" aria-label="Electric and magnetic fields of a wave"></svg><label class="cl">Turn the wave<input type="range" min="0" max="100" value="0" aria-label="Turn the wave: 0 is from the side, 100 is from the front"></label><p class="csay" aria-live="polite"></p>`;
  const s=el.querySelector('svg'),inp=el.querySelector('input');
  const draw=()=>{const k=inp.value/100,a=(28+62*k)*Math.PI/180,e=(20*(1-k))*Math.PI/180;
    const P=(x,y,z)=>{const X=z*Math.cos(a)+x*Math.sin(a),d=-z*Math.sin(a)+x*Math.cos(a);return[170+X,105-(y*Math.cos(e)-d*Math.sin(e))]};
    const E=[],B=[];let g='',A=58;for(let z=-170;z<=170;z+=4){const w=Math.sin(z/27);E.push(P(0,A*w,z));B.push(P(A*w,0,z));if(z%12===-2||z%12===10){const o=P(0,0,z),u=P(0,A*w,z),v=P(A*w,0,z);g+=`<path d="M${o}L${u}" class="cst e"/><path d="M${o}L${v}" class="cst m"/>`}}
    g+=`<path d="${cPath([P(0,0,-185),P(0,0,185)])}" class="cax"/><path d="${cPath(B)}" class="cfm"/><path d="${cPath(E)}" class="cfe"/>`;
    if(k>.93){g+=`<path d="M170 91H184V105" class="crt"/><text x="190" y="88" class="tok" style="text-anchor:start">90°</text>`}
    g+=`<text x="10" y="18" class="crow" style="fill:var(--blue)">electric</text><text x="10" y="36" class="crow" style="fill:var(--red)">magnetic</text>`;
    s.innerHTML=g;el.querySelector('.csay').textContent=k>.93?'Straight on.':k>.5?'Keep turning.':'Seen from the side.';if(k>.93&&!ok){ok=true;done()}};
  inp.oninput=draw;draw();
};

SCENES.cycle=(el,done)=>{
  let f=1,ph=0,ok=false,tm;const H=[];
  el.innerHTML=`<svg class="cs" viewBox="0 0 340 150" role="img" aria-label="A dot moving up and down, drawing a wave"><path d="M8 75H332" class="cgrid"/><path d="M60 128H300M60 123V133M300 123V133" class="cbr"/><text x="180" y="146" class="crow mid">one second</text><path class="cwv tr"/><circle r="9" cx="300" class="cdot"/></svg>
  <p class="cread"><b class="fv">1</b> <span>cycle per second</span></p><label class="cl">Speed<input type="range" min="1" max="6" step="1" value="1"></label>`;
  const q=s=>el.querySelector(s),inp=q('input');inp.oninput=()=>{f=+inp.value;q('.fv').textContent=f;q('.cread span').textContent=f===1?'cycle per second':'cycles per second';clearTimeout(tm);if(f===3&&!ok)tm=setTimeout(()=>{ok=true;done()},1300)};
  const stop=cLoop((t,dt)=>{ph+=dt*f*2*Math.PI;H.push([t,Math.sin(ph)]);while(H[0]&&t-H[0][0]>1.25)H.shift();const y=75-42*Math.sin(ph);q('.cdot').setAttribute('cy',y);if(H.length>1)q('.tr').setAttribute('d',cPath(H.map(h=>[300-(t-h[0])*240,75-42*h[1]])))});
  return()=>{stop();clearTimeout(tm)};
};

SCENES.ruler=(el,done)=>{
  let ok=false,tm;const S=28,lo=28,hi=450; // 28 drawing units per metre, so the person (1.83 m) is to scale
  el.innerHTML=`<svg class="cs" viewBox="0 0 340 172" role="img"></svg><div class="cread2"><p><b class="fv"></b> MHz</p><p><b class="lv"></b> <span></span></p></div><label class="cl">Frequency<input type="range" min="0" max="1000" value="260"></label>`;
  const q=s=>el.querySelector(s),inp=q('input');
  const draw=()=>{const f=lo*Math.pow(hi/lo,inp.value/1000),L=300/f,w=L*S,p=[];for(let x=0;x<=280;x+=1)p.push([52+x,62-30*Math.sin(2*Math.PI*x/w)]);const hit=L>1.9&&L<2.1;
    q('svg').innerHTML=`<path d="M8 146H334" class="cgr"/><g class="cman"><circle cx="24" cy="${146-46.5}" r="4.8"/><path d="M24 ${146-41}V${146-22}M24 ${146-22}L18 146M24 ${146-22}L30 146M14 ${146-28}L24 ${146-37}L34 ${146-28}"/></g>
    <path d="M52 62H334" class="cgrid"/><path d="${cPath(p)}" class="cwv"/><path d="M52 ${108}H${52+w}M52 103V113M${52+w} 103V113" class="cbr${hit?' hit':''}"/><text x="${Math.max(100,Math.min(290,52+w/2))}" y="130" class="crow mid">one wave</text>`;
    q('svg').setAttribute('aria-label',`One wave is ${L.toFixed(1)} meters long, next to a person about 1.8 meters tall`);
    q('.fv').textContent=Math.round(f);q('.lv').textContent=L.toFixed(1);q('.cread2 span').textContent='meters long';clearTimeout(tm);if(hit&&!ok)tm=setTimeout(()=>{ok=true;done()},500)};
  inp.oninput=draw;draw();return()=>clearTimeout(tm);
};

SCENES.shift=(el,done)=>{
  const U={Hz:['146,520,000','hertz'],kHz:['146,520','kilohertz'],MHz:['146.520','megahertz'],GHz:['0.146520','gigahertz']};let ok=false;
  el.innerHTML=`<div class="cdisp"><b></b><span></span></div><div class="cunits" role="group" aria-label="Units, small to large">${Object.keys(U).map(u=>`<button data-u="${u}">${u}</button>`).join('')}</div><div class="cends"><span>smaller unit, bigger number</span><span>bigger unit, smaller number</span></div>`;
  const set=u=>{el.querySelector('b').textContent=U[u][0];el.querySelector('.cdisp span').textContent=u;el.querySelectorAll('[data-u]').forEach(b=>{const on=b.dataset.u===u;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on)});if(u==='kHz'&&!ok){ok=true;done()}};
  el.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>set(b.dataset.u));set('MHz');
};

SCENES.sweep=(el,done)=>{
  const W=[[5.9,6.3,'Shortwave broadcasts','International stations'],[7,7.3,'Ham radio','The 40 meter band'],[9.3,10,'Shortwave broadcasts','International stations'],[14,14.35,'Ham radio','The 20 meter band'],[26.9,27.5,'CB radio','Truckers and hobbyists'],[28,29.7,'Ham radio','The 10 meter band'],[50,54,'Ham radio','The 6 meter band'],[88,108,'FM broadcast radio','Music, news and traffic'],[118,137,'Aircraft','Pilots and control towers'],[144,148,'Ham radio','The 2 meter band'],[156,162,'Boats','Marine radio'],[162.3,163,'Weather radio','Nonstop forecasts'],[420,450,'Ham radio','The 70 centimeter band'],[462,468,'Walkie-talkies','The kind sold in stores'],[470,608,'Television','Over-the-air TV'],[1560,1590,'GPS','Satellites telling you where you are'],[2400,2484,'Wi-Fi and Bluetooth','And microwave ovens']];
  let ok=false,tm;const X=f=>10+320*Math.log10(f/3)/3;
  el.innerHTML=`<svg class="cs" viewBox="0 0 340 104" role="img"></svg><div class="cwho"><b></b><span></span></div><label class="cl">Tune<input type="range" min="0" max="1500" value="90"></label>`;
  const s=el.querySelector('svg'),inp=el.querySelector('input');
  const draw=()=>{const f=3*Math.pow(1000,inp.value/1500),x=X(f),m=W.find(w=>f>=w[0]*.994&&f<=w[1]*1.006);
    s.innerHTML=[['HF',3,30],['VHF',30,300],['UHF',300,3000]].map(([n,a,b],i)=>`<rect x="${X(a)}" y="26" width="${X(b)-X(a)}" height="44" class="cz z${i}${f>=a&&f<b?' on':''}"/><text x="${(X(a)+X(b))/2}" y="18" class="czn${f>=a&&f<b?' on':''}">${n}</text>`).join('')+W.map(w=>`<rect x="${X(w[0])}" y="42" width="${Math.max(2,X(w[1])-X(w[0]))}" height="28" class="${w[2]==='Ham radio'?'cham':'cust'}${w===m?' on':''}"/>`).join('')+[3,30,300,3000].map((v,i)=>`<path d="M${X(v)} 70v6" class="cbr"/><text x="${X(v)}" y="92" class="crow" style="text-anchor:${i===0?'start':i===3?'end':'middle'}">${v}</text>`).join('')+`<path d="M${x} 22V78" class="cndl"/>`;
    s.setAttribute('aria-label',`Dial at ${f.toFixed(0)} megahertz`);const w=el.querySelector('.cwho');w.innerHTML=`<em>${f<100?f.toFixed(1):Math.round(f)} MHz</em><b>${m?m[2]:'Other users'}</b><span>${m?m[3]:'Keep tuning'}</span>`;w.classList.toggle('ham',!!m&&m[2]==='Ham radio');
    clearTimeout(tm);if(m&&m[0]===88&&!ok)tm=setTimeout(()=>{ok=true;done()},500)};
  inp.oninput=draw;draw();return()=>clearTimeout(tm);
};

SCENES.sort=(el,done)=>{
  const I=[['7.2','HF'],['146.52','VHF'],['446','UHF'],['28.4','HF'],['52.525','VHF']];let i=0;const got={HF:[],VHF:[],UHF:[]};
  el.innerHTML=`<div class="cdisp"><b></b><span>MHz</span></div><div class="cbins">${['HF','VHF','UHF'].map(b=>`<button data-b="${b}"><b>${b}</b><span>${{HF:'3 to 30',VHF:'30 to 300',UHF:'300 to 3000'}[b]}</span><i></i></button>`).join('')}</div><p class="csay" aria-live="polite">1 of ${I.length}</p>`;
  const say=el.querySelector('.csay'),show=()=>{el.querySelector('.cdisp b').textContent=i<I.length?I[i][0]:'Sorted';el.querySelector('.cdisp span').textContent=i<I.length?'MHz':'';Object.keys(got).forEach(k=>el.querySelector(`[data-b=${k}] i`).textContent=got[k].join(', '))};
  el.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{if(i>=I.length)return;const[f,r]=I[i];if(b.dataset.b===r){got[r].push(f);i++;say.textContent=i<I.length?`Right. ${i+1} of ${I.length}`:'All five in place.';show();if(i===I.length){el.querySelectorAll('[data-b]').forEach(x=>x.disabled=true);done()}}
    else{say.textContent=`Not there. Is ${f} below 30, or above 300?`;b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}});show();
};

SCENES.who=(el,done)=>{
  const W={You:['Technician license','ok','Technician frequencies','You',"It's your station and you are running it."],Sam:['Amateur Extra license','ok','Everything Extra class allows','You and Sam','Sam is running it, with your permission. You are still the licensee, so you both answer for it.'],Riley:['No license','no','None at all','You','A station needs a licensed person in charge. Riley can still talk on your radio, as long as you stay in control.']};
  const seen=new Set();let ok=false;
  el.innerHTML=`<div class="cpick">${Object.keys(W).map(n=>`<button data-n="${n}" aria-pressed="false"><b>${n}</b><span>${n==='Riley'?'No license':W[n][0].replace(' license','')}</span></button>`).join('')}</div><div class="cstn"><p class="mute" style="margin:0">Your station. Nobody is in charge yet.</p></div>`;
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const n=b.dataset.n,w=W[n];seen.add(n);el.querySelectorAll('[data-n]').forEach(x=>{x.classList.toggle('sel',x===b);x.classList.toggle('seen',seen.has(x.dataset.n));x.setAttribute('aria-pressed',x===b)});
    el.querySelector('.cstn').innerHTML=`<p class="cver ${w[1]}">${w[1]==='ok'?'May transmit':'May not transmit'}</p><dl><dt>In charge</dt><dd>${n}, ${w[0].toLowerCase().replace('technician','Technician').replace('amateur extra','Amateur Extra')}</dd><dt>Frequencies</dt><dd>${w[2]}</dd><dt>Responsible</dt><dd>${w[3]}</dd></dl><p>${w[4]}</p>`;
    if(seen.size===3&&!ok){ok=true;done()}});
};
