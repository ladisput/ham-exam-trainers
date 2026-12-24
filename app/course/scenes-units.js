/* One-off scenes, in unit order. Most are a drawing function handed to lab() (scenes-kit.js). */

/* ---- Unit 2: talking on the air ---- */
SCENES.hill=(el,done)=>lab(el,done,{alt:'You and a friend with a hill between you',vb:[340,190],anim:true,hold:1,
  ctl:[{k:'w',type:'seg',label:'Your friend is',opts:[['near','Next door'],['far','Behind the hill']],val:'near'},{k:'m',type:'seg',label:'You talk',opts:[['s','Direct'],['r','Through the repeater']],val:'s'}],
  draw:(s,t)=>{const far=s.w==='far',fx=far?308:88,rep=s.m==='r',ok=rep||!far,pt=[];let g=cD('M0 172H110C150 172 160 78 196 78C232 78 236 172 268 172H340V190H0Z','cland')+cI('ht',34,172,'')+`<g transform="translate(196 80) scale(.72)">${ICON.tower}</g>`+cI('ht',fx,172,'')+cT(34,187,'You')+cT(fx,187,'Friend')+(rep?cT(196,14,'Repeater'):'');
    const seg=(a,b,c)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),p=[];for(let d=0;d<=L;d+=2){const w=4*Math.sin((d-t*70)/5);p.push([a[0]+(b[0]-a[0])*d/L-(b[1]-a[1])/L*w,a[1]+(b[1]-a[1])*d/L+(b[0]-a[0])/L*w])}return cD(cPath(p),c)};
    const you=[30,98],top=[196,24],fr=[fx-9,98];g+=rep?seg(you,top,'cwv')+seg(top,fr,'cok'):seg(you,far?[133,98]:fr,far?'cbad':'cok');if(rep)g+=cT(94,46,'146.340','crow mid')+cT(276,46,'146.940','crow mid');
    return{g,say:rep?(far?'The repeater hears you up there and says it again, louder.':'It works, but you tied up the repeater to talk next door.'):far?'The hill is in the way.':'Close enough to talk directly.',ok:far&&rep}}});

SCENES.offset=(el,done,{cfg:C})=>lab(el,done,{alt:'The repeater\'s two frequencies and yours',vb:[340,150],
  ctl:[{k:'o',type:'range',label:'Your offset',min:-C.max,max:C.max,step:C.step,val:0,fmt:v=>(v>0?'+':v<0?'−':'')+(C.mhz?Math.abs(v)/1000+' MHz':Math.abs(v)+' kHz')}],
  draw:s=>{const X=k=>170+(k-C.off/2)*C.px,ok=s.o===C.off,x=X(s.o);return{g:cD('M10 92H330','cbr')+cT(X(0),20,'It sends here')+cT(X(0),42,C.out.toFixed(3),'cnum3')+cD(`M${X(0)} 50V92`,'cbr')+cT(X(C.off),20,'It listens here')+cT(X(C.off),42,(C.out+C.off/1000).toFixed(3),'cnum3')+cD(`M${X(C.off)} 50V92`,'cbr')
    +cD(`M${x} 92V112`,ok?'cok k5':'cndl')+cT(Math.max(50,Math.min(290,x)),132,'You send '+(C.out+s.o/1000).toFixed(3),ok?'tok':'tbad'),say:ok?'You send where it listens. It answers where you listen.':s.o===0?'You are sending on its output. It isn\'t listening there.':'Not on its input yet.',ok}}});

SCENES.squelch=(el,done)=>{const H=[];return lab(el,done,{alt:'Signal level over time with the squelch line across it',vb:[340,170],anim:true,hold:3,
  ctl:[{k:'q',type:'range',label:'Squelch',min:0,max:100,val:4}],
  draw:(s,t,dt)=>{const v=(t%5)>2.2&&(t%5)<4.4,l=v?.66+.05*Math.sin(t*9):.2+.09*Math.random();H.push([t,l,v]);while(t-H[0][0]>3.4)H.shift();const q=s.q/100*.95,Y=a=>140-a*130,on=l>q,p=H.map(h=>[262-(t-h[0])*74,Y(h[1])]);
    return{g:(p.length>1?cD(cPath(p),'cwv'):'')+cD(`M10 ${Y(q)}H262`,'cndl')+cT(14,Y(q)-7,'squelch','crow l')+`<path d="M284 84h12l16 -14v52l-16 -14h-12z" class="${on?'cfl '+(v?'g':'m'):'cbk'}"/>`+(on?cD('M320 82q8 14 0 28M327 74q14 22 0 44',v?'cok':'cbad'):cD('M320 86l14 20m0 -20l-14 20','cxx'))+cT(306,150,on?(v?'voice':'hiss'):'quiet'),
      say:q<.3?'The line is under the noise, so you hear hiss all day.':q<.6?'Quiet between calls. The voice still gets through.':'Too high. Even the voice is shut out.',ok:q>=.3&&q<.6}}})};

SCENES.spell=(el,done)=>{
  const N={A:'Alfa',B:'Bravo',C:'Charlie',D:'Delta',E:'Echo',F:'Foxtrot',G:'Golf',H:'Hotel',I:'India',J:'Juliett',K:'Kilo',L:'Lima',M:'Mike',N:'November',O:'Oscar',P:'Papa',Q:'Quebec',R:'Romeo',S:'Sierra',T:'Tango',U:'Uniform',V:'Victor',W:'Whiskey',X:'X-ray',Y:'Yankee',Z:'Zulu',0:'Zero',1:'One',2:'Two',3:'Three',4:'Four',5:'Five',6:'Six',7:'Seven',8:'Eight',9:'Nine'};let ok=false,tm;
  el.innerHTML=`<label class="cl">Type a name<input type="text" class="cspi" maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><div class="cspl" aria-live="polite"></div>`;
  const i=el.querySelector('input'),o=el.querySelector('.cspl');i.oninput=()=>{const L=[...i.value.toUpperCase()].filter(c=>N[c]);o.innerHTML=L.map(c=>`<p><b>${c}</b>${N[c]}</p>`).join('');clearTimeout(tm);if(L.length>1&&!ok)tm=setTimeout(()=>{ok=true;done()},900)};return()=>clearTimeout(tm);
};

SCENES.mic=(el,done)=>lab(el,done,{alt:'A person speaking into a microphone, with a loudness meter',vb:[340,180],anim:true,hold:1.2,
  ctl:[{k:'d',type:'range',label:'Distance from your mouth',min:2,max:80,val:3,fmt:v=>(v/10).toFixed(1)+' in'}],
  draw:(s,t)=>{const d=s.d/10,l=Math.min(1.5,1.9/(d+.6)),x=92+d*22,p=[];for(let i=0;i<=300;i+=1.5){const e=.35+.65*Math.abs(Math.sin(i/38-t*1.4)),v=l*e;p.push([20+i,142-(v>1?0:22*v*Math.sin(i*.55-t*16))])}const hot=l>1,ok=l>.4&&l<.95;
    return{g:cD('M58 86C30 84 22 60 30 38C38 14 74 14 82 36L84 48L92 56L84 60V68L76 72V82C76 88 66 88 58 86Z','cf6')+`<rect x="${x}" y="50" width="16" height="26" rx="8" class="cf1"/><path d="M${x+8} 76V104" class="cl1"/>`+cBar(20,110,300,8,l/1.5,hot?'r':ok?'g':'m')+cD('M220 104V124','cbr')+cT(224,104,'too loud','crow l')+cD(cPath(p),hot?'cbd':'cwv')+cT(170,178,hot?'Your voice drops out on the loud parts':ok?'Clean audio':'Faint','crow mid'),
      say:hot?'Too close. The loudest parts go missing.':ok?'Good. Your loudest words stay under the limit.':'Too far. You are hard to hear.',ok}}});

SCENES.fmoff=(el,done)=>lab(el,done,{alt:'An FM signal and the channel your receiver is listening to',vb:[340,172],anim:true,hold:.8,
  ctl:[{k:'o',type:'range',label:'Your receiver is off by',min:-80,max:80,step:5,val:55,fmt:v=>Math.abs(v/10).toFixed(1)+' kHz'}],
  draw:(s,t)=>{const o=s.o/10,b=Math.min(1,Math.abs(o)/6),x=170+o*13,p=[],Q=[];for(let i=-90;i<=90;i+=3)p.push([170+i,70-46*Math.exp(-i*i/2600)]);for(let i=0;i<=300;i+=2){const w=Math.sin(i/15-t*6);Q.push([20+i,136-16*(b>.2?Math.max(-1+b*.9,Math.min(1-b*.7,w*1.3))+b*.6*Math.sin(i*1.9+t*40)*Math.max(0,w):w)])}
    return{g:`<rect x="${x-62}" y="18" width="124" height="54" rx="6" class="cwin"/>`+cD(cPath(p),'cwv')+cD('M20 72H320','cbr')+cT(Math.max(54,Math.min(286,x)),11,'you listen here','crow mid')+cT(170,90,'their signal')+cD(cPath(Q),b<.12?'cok':'cbd')+cT(170,168,b<.12?'Clear voice':'Garbled voice',b<.12?'tok':'tbad'),say:b<.12?'Centered on the signal.':'Part of the signal falls outside, so the voice comes out bent.',ok:b<.12}}});

SCENES.slots=(el,done)=>{const A='Meet at the trailhead at nine'.split(' '),B='Lunch is on the picnic table'.split(' '),seen=new Set();return lab(el,done,{alt:'One channel divided into quick alternating turns',vb:[340,170],anim:true,hold:2.4,
  ctl:[{k:'l',type:'seg',label:'Your radio listens to',opts:[[0,'Both at once'],[1,'Slot 1'],[2,'Slot 2']],val:0}],
  on:(k,s)=>{if(s.l)seen.add(s.l)},
  draw:(s,t)=>{let g='',o=(t*42)%80;for(let i=-1;i<9;i++){const x=i*40-o+12,one=((i%2)+2)%2===0,off=s.l&&(s.l===1)!==one,u=Math.floor(t*42/80)*2+i,w=(one?A:B)[((Math.floor(u/2)%A.length)+A.length)%A.length].slice(0,5);g+=`<g style="opacity:${off?.15:1}"><rect x="${x}" y="40" width="37" height="42" rx="5" class="cfl ${one?'':'r'}"/><text x="${x+18.5}" y="66" class="cslt">${w}</text></g>`}
    return{g:`<svg x="0" y="0" width="340" height="170">${g}</svg>`+cT(10,26,'One channel, 12.5 kHz wide','crow l')+cT(170,122,s.l===1?A.join(' '):s.l===2?B.join(' '):'Meet Lunch at is the on trailhead…','tok')+cT(170,148,s.l?'What you hear':'Useless without the slots','crow mid'),say:s.l?`Slot ${s.l} only. The other conversation is still there, between your turns.`:'Two conversations, chopped up and taking turns.',ok:seen.size===2}}})};

/* ---- Unit 3: your license ---- */
SCENES.term=(el,done)=>lab(el,done,{alt:'A timeline from passing the exam to an expired license',vb:[340,140],hold:.6,
  ctl:[{k:'t',type:'range',label:'Time',min:0,max:1000,val:20}],
  draw:s=>{const S=[[0,120,'Exam passed','Waiting for the FCC database',0,0,'You passed, but the FCC hasn\'t posted your license yet.'],[120,640,'Licensed','Year '+(1+Math.floor(Math.max(0,Math.min(.99,(s.t-120)/520))*9.75)),1,0,'Ten years to use it.'],[640,740,'Last 90 days','Still licensed',1,1,'Renew any time in this window.'],[740,900,'Expired','Two year grace period',0,1,'You can still renew without a new exam, but stay off the air until it goes through.'],[900,1001,'Too late','Grace period over',0,0,'Now you would have to take the exam again.']],z=S.find(q=>s.t>=q[0]&&s.t<q[1]),X=v=>10+v*.32;
    return{g:S.map(q=>`<rect x="${X(q[0])+1}" y="66" width="${(q[1]-q[0])*.32-2}" height="22" rx="3" class="${q[4]?'cfl g':'cbk'}" style="opacity:${q===z?1:.45}"/>`).join('')+cD(`M${X(s.t)} 58V96`,'cndl')+cT(10,28,z[2],'cnum2 l')+cT(10,50,z[3],'crow l')+cT(10,122,'May transmit: '+(z[4]?'yes':'no'),z[4]?'tok l':'tbad l')+cT(180,122,'May renew: '+(z[5]?'yes':'no'),z[5]?'tok l':'tbad l'),say:z[6],ok:z===S[2]}}});

SCENES.callsign=(el,done)=>lab(el,done,{alt:'A call sign under construction',vb:[340,110],hold:.6,
  ctl:[{k:'p',type:'seg',label:'Letters in front',opts:[[1,'One'],[2,'Two']],val:1},{k:'s',type:'seg',label:'Letters at the end',opts:[[1,'One'],[2,'Two'],[3,'Three']],val:1}],
  draw:s=>{const c=(s.p===1?'W':'KF')+'1'+'XYZ'.slice(0,s.s),k=s.p+'x'+s.s,G={'1x1':['Special event','Short loan for an event, not a personal call sign.'],'1x2':['Group A','Reserved for Amateur Extra.'],'2x1':['Group A','Reserved for Amateur Extra.'],'2x2':['Group B','For Advanced and Extra.'],'1x3':['Group C','Open to Technicians, but only if you ask for one. More on that next.'],'2x3':['Group D','The kind a new Technician is given.']}[k];
    return{g:`<rect x="50" y="8" width="240" height="62" rx="9" class="cf1"/>`+`<text x="170" y="54" class="cplate">${c}</text>`+cT(170,98,G[0],k==='2x3'?'tok':'tbad'),say:G[1],ok:k==='2x3'}}});

SCENES.idclock=(el,done)=>{
  let t=0,last=0,run=false,over=false,fin=false;
  el.innerHTML=`<svg class="cs" viewBox="0 0 340 160" role="img" aria-label="A conversation clock"></svg><p class="csay" aria-live="polite">A 25 minute chat, sped up.</p><button class="pri cbtn" data-b="go">Start talking</button>`;
  const v=el.firstChild,say=el.querySelector('.csay'),b=el.querySelector('.cbtn');
  b.onclick=()=>{if(!run&&!over){run=true;t=last=0;b.textContent='Say your call sign';say.textContent='Your call sign: KF1ABC';return}last=t;if(over){over=false;run=false;b.disabled=true;b.textContent='Contact finished';say.textContent='Signed off properly.';if(!fin){fin=true;done()}}else say.textContent=`"KF1ABC" at ${Math.floor(t)} minutes. The ten minutes start over.`};
  return cLoop((_,dt)=>{if(run){t+=dt*1.7;if(t-last>10){run=false;say.textContent='More than ten minutes without your call sign. Try again.';b.textContent='Start over';t=last=0}else if(t>=25){run=false;over=true;t=25;say.textContent='The chat is ending. One more thing to say.'}}
    const f=(t-last)/10;v.innerHTML=cT(20,34,Math.floor(t)+' min','cnum2 l')+cT(320,34,over?'Time to end':'of 25','crow e')+cBar(20,48,300,10,t/25,'m')+cT(20,92,'Since your last call sign','crow l')+cT(320,92,Math.floor(t-last)+' min','crow e')+cBar(20,102,300,26,f,f>.8?'r':'g')+cD('M320 98V134','cbr')+cT(320,150,'10 min limit','crow e')});
};

/* ---- Unit 4: the rules ---- */
SCENES.bands=(el,done)=>{const B={10:[28,28.5,[[28,28.2,'Morse and digital','No voice down here for a Technician.'],[28.2,28.3,'Beacons live here','Automatic beacons run here so you can hear if the band is open.'],[28.3,28.5,'Voice','Your slice of HF for talking.']]],6:[50,54,[[50,50.1,'Morse only','The bottom sliver is for CW and nothing else.'],[50.1,54,'Voice, digital and Morse','Wide open to you.']]],2:[144,148,[[144,144.1,'Morse only','The bottom sliver is for CW and nothing else.'],[144.1,148,'Voice, digital and Morse','Wide open to you.']]]};
  return lab(el,done,{alt:'A band with its segments',vb:[340,130],hold:.6,
    ctl:[{k:'b',type:'seg',label:'Band',opts:[[10,'10 meters'],[6,'6 meters'],[2,'2 meters']],val:2},{k:'f',type:'range',label:'Tune',min:0,max:1000,val:4}],
    draw:s=>{const[a,z,Z]=B[s.b],f=a+(z-a)*s.f/1000,X=q=>12+316*(q-a)/(z-a),m=Z.find(q=>f<q[1])||Z[Z.length-1];return{g:cT(12,30,f.toFixed(3)+' MHz','cnum2 l')+Z.map(q=>`<rect x="${X(q[0])}" y="48" width="${Math.max(6,X(q[1])-X(q[0])-1.5)}" height="34" rx="3" class="cfl ${q[2][0]==='V'?'g':q[2][0]==='B'?'':'m'}" style="opacity:${q===m?1:.4}"/>`).join('')+cD(`M${X(f)} 42V90`,'cndl')+cT(12,106,a.toFixed(s.b===10?3:0),'crow l')+cT(328,106,z.toFixed(s.b===10?3:0),'crow e')+cT(170,124,m[2],m[2][0]==='V'?'tok':'tbad'),say:m[3],ok:s.b===10&&m===Z[2]}}})};

SCENES.edge=(el,done)=>lab(el,done,{alt:'A voice signal close to the end of a band',vb:[340,140],hold:.8,
  ctl:[{k:'f',type:'range',label:'Your dial',min:284880,max:285020,step:5,val:285000,fmt:v=>(v/10000).toFixed(4)+' MHz'}],
  draw:s=>{const X=k=>20+(k-284880)*2.1,x=X(s.f),E=X(285000),w=63,over=s.f+30>285000,ok=!over&&s.f>=284940;let h='';for(let i=0;i<=w;i+=5)h+=`M${x+i} 92V${92-12-34*Math.abs(Math.sin(i*1.7+1))}`;
    return{g:`<rect x="20" y="28" width="${E-20}" height="64" class="cbo"/><rect x="${E}" y="28" width="${336-E}" height="64" class="cbx"/>`+cT(28,46,'yours','crow l')+cT(E+(336-E)/2,46,'not')+cD(h,over?'cbd':'cok')+cD('M20 92H336','cbr')+cD(`M${x} 92V106`,'cndl')+cT(Math.min(300,x),122,'your dial')+cD(`M${E} 18V92`,'cbr')+cT(E,14,'28.500'),say:over?'Your voice spreads 3 kHz above the dial. Part of it is outside the band.':ok?'All of your signal is inside.':'Safe. You could go a little closer.',ok}}});
