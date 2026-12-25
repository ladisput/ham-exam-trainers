/* One-off scenes for the General course, in unit order. Built like scenes-units.js; `cfg` options are noted above a scene that has them. */

/* ---- Unit 1: your new bands ---- */
/* All the MF and HF bands with what each license may use. cfg {pick:1} = tap the four bands with Extra-only slices. */
SCENES.unlock=(el,done,{cfg:C={}})=>{
  const B=['160','80','60','40','30','20','17','15','12','10'],T={80:[[3525,3600]],40:[[7025,7125]],15:[[21025,21200]],10:[[28000,28500]]},E=['80','40','20','15'],hit=new Set(),P=k=>USPLAN[k]||{lo:0,hi:1,s:[[0,1,'all','G']]};
  if(C.pick){el.innerHTML=`<div class="gubs">${B.map(k=>{const p=P(k),w=p.hi-p.lo;return`<button data-b="${k}"><b>${k} m</b><i>${p.s.map(s=>`<u class="${s[3]==='E'?'x':''}" style="flex:${(s[1]-s[0])/w}"></u>`).join('')}</i></button>`}).join('')}</div><p class="csay" aria-live="polite">0 of 4 found</p>`;
    const say=el.querySelector('.csay');el.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const k=b.dataset.b;if(E.includes(k)){hit.add(k);b.classList.add('ok');b.disabled=true;say.textContent=`${k} meters has an Extra slice. ${hit.size} of 4 found.`;if(hit.size===4)done()}else{say.textContent=`${k} meters is all yours.`;b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}});return}
  return lab(el,done,{alt:'Every band from 160 to 10 meters, with the part your license may use',vb:[340,216],hold:.6,
    ctl:[{k:'l',type:'seg',label:'Your license',opts:[['T','Technician'],['G','General'],['E','Extra']],val:'T'}],
    draw:s=>({g:B.map((k,i)=>{const p=P(k),y=6+i*21,X=f=>50+280*(f-p.lo)/(p.hi-p.lo),R=(a,b,c)=>`<rect x="${X(a)}" y="${y}" width="${Math.max(2,X(b)-X(a)-1)}" height="14" rx="2" class="${c}"/>`;return cT(42,y+12,k+' m','crow e')+R(p.lo,p.hi,'cbk')+(s.l==='T'?(T[k]||[]).map(q=>R(q[0],q[1],'cfl')).join(''):p.s.map(q=>s.l==='E'||q[3]==='G'?R(q[0],q[1],'cfl g'):'').join(''))}).join(''),
      say:s.l==='T'?'Four small pieces, and voice on only one of them.':s.l==='G'?'Every band is open. A few gaps are left for Extra.':'Everything, with no gaps.',ok:s.l==='G'})})};

/* Tune across a band looking for a voice spot. cfg {bands, want: how many bands to land on, sweep: a band with no voice that must be searched first, zone:[lo,hi,name] = land here instead} */
SCENES.gband=(el,done,{cfg:C})=>{const got=new Set();let a=1,b=0;
  return lab(el,done,{alt:'A band with its segments and your dial',vb:[340,140],hold:.4,
    ctl:[...(C.bands.length>1?[{k:'b',type:'seg',label:'Band',opts:C.bands.map(k=>[k,k+' meters']),val:C.bands[0]}]:[]),{k:'f',type:'range',label:'Tune',min:0,max:1000,val:C.zone?100:20}],
    on:(k,s)=>{if(k==='f'&&(s.b||C.bands[0])===C.sweep){a=Math.min(a,s.f/1000);b=Math.max(b,s.f/1000)}},
    draw:s=>{const n=s.b||C.bands[0],p=USPLAN[n],f=p.lo+(p.hi-p.lo)*s.f/1000,X=q=>12+316*(q-p.lo)/(p.hi-p.lo),z=p.s.find(q=>f<q[1])||p.s[p.s.length-1],ph=z[2]==='ph'||z[2]==='all',mine=ph&&z[3]==='G',Z=C.zone,inZ=Z&&f>=Z[0];
      if(!Z&&mine)got.add(n);const swept=!C.sweep||b-a>.5,ok=Z?inZ:got.size>=C.want&&swept;
      return{g:cT(12,30,(f/1000).toFixed(3)+' MHz','cnum2 l')+p.s.map(q=>`<rect x="${X(q[0])}" y="48" width="${Math.max(3,X(q[1])-X(q[0])-1.5)}" height="34" rx="3" class="cfl ${q[3]==='E'?'r':q[2]==='cw'?'m':'g'}" style="opacity:${q===z?1:.4}"/>`).join('')+(Z?`<rect x="${X(Z[0])}" y="44" width="${X(Z[1])-X(Z[0])}" height="42" rx="4" class="cwin"/>`:'')+cD(`M${X(f)} 40V90`,'cndl')+cT(12,106,(p.lo/1000).toFixed(3),'crow l')+cT(328,106,(p.hi/1000).toFixed(3),'crow e')
        +cT(170,130,Z?(inZ?Z[2]:ph?'Voice':'Morse and data'):z[3]==='E'?'Extra only':ph?'Voice, and it is yours':'Morse and data only',(Z?inZ:mine)?'tok':'tbad'),
        say:Z?(inZ?'You found them.':'Keep going up.'):z[3]==='E'?(ph?'Voice, but only for Extra. Keep going up.':'This end belongs to Extra.'):ph?(got.size<C.want?`Good. ${got.size} of ${C.want} bands done.`:'You can talk here.'):n===C.sweep&&swept?'No voice anywhere on this band. Try the other one.':'No voice down here.',ok}}})};

SCENES.plimit=(el,done)=>{const M={160:1500,30:200,20:1500,10:1500},hit=new Set();return lab(el,done,{alt:'Your transmitter power against the legal limit',vb:[340,130],hold:.4,
  ctl:[{k:'b',type:'seg',label:'Band',opts:[[160,'160 m'],[30,'30 m'],[20,'20 m'],[10,'10 m']],val:160},{k:'p',type:'range',label:'Transmitter power',min:50,max:2000,step:50,val:100,fmt:v=>v.toLocaleString('en-US')+' W'}],
  draw:s=>{const m=M[s.b],over=s.p>m,X=p=>20+300*p/2000;if(s.p===m)hit.add(s.b);return{g:cBar(20,46,300,30,s.p/2000,over?'r':s.p===m?'g':'')+cT(20,30,`${s.b} meters`,'cnum3 l').replace('cnum3 l','cnum2 l')+(over||s.p===m?cD(`M${X(m)} 38V84`,'cndl')+cT(Math.min(290,X(m)),102,'limit '+m.toLocaleString('en-US')+' W'):'')+cT(320,30,`${hit.size} of 4 bands`,'crow e'),
    say:over?'Over the legal limit. Back off.':s.p===m?`${m.toLocaleString('en-US')} watts is the most allowed on ${s.b} meters.`:'Legal. You could use more.',ok:hit.size===4}}})};

SCENES.flipsb=(el,done)=>{const N={160:'1.9 MHz',40:'7.2 MHz',20:'14.25 MHz',2:'144.2 MHz'},hit=new Set();return lab(el,done,{alt:'A station\'s voice on one side of its carrier and your receiver listening on one side',vb:[340,164],hold:.5,
  ctl:[{k:'b',type:'seg',label:'Band',opts:[[160,'160 m'],[40,'40 m'],[20,'20 m'],[2,'2 m']],val:160},{k:'s',type:'seg',label:'Your radio listens to',opts:[['L','Lower (LSB)'],['U','Upper (USB)']],val:'U'}],
  draw:s=>{const up=s.b===20||s.b===2,ok=(s.s==='U')===up;if(ok)hit.add(s.b);const d=up?1:-1;let h='';for(let i=1;i<=12;i++)h+=`M${170+d*i*8} 98V${98-14-46*Math.abs(Math.sin(i*1.3+.6))*(1-i/18)}`;const w=s.s==='U'?170:66;
    return{g:`<rect x="${w}" y="28" width="104" height="70" rx="6" class="cwin"/>`+cD(h,ok?'cok k4':'cbd k4')+cD('M20 98H320','cbr')+cD('M170 22V98','cbad cdash')+cT(170,114,N[s.b])+cT(w+52,20,'you listen here')+cT(170,146,ok?'“Good evening from Ohio”':'“Gwuh ivnuk frahm Oyhuh”',ok?'tok':'tbad'),say:ok?`Clear. ${hit.size} of 4 bands done.`:'They are on the other side of the carrier. It sounds like a duck.',ok:hit.size===4}}})};

/* Put a 3 kHz SSB signal as close to a band edge as it can go. cfg {side:'U'|'L', edge: MHz, lo:1 = the lower edge} */
SCENES.edge2=(el,done,{cfg:C})=>{const u=C.side==='U'?1:-1,D=C.lo?1:-1;return lab(el,done,{alt:'Your voice signal next to a band edge',vb:[340,146],hold:.7,
  ctl:[{k:'d',type:'range',label:'Your dial',min:-60,max:80,step:5,val:D>0?70:-50,fmt:v=>(C.edge+v/10000).toFixed(4)+' MHz'}],
  draw:s=>{const X=v=>170+v*1.7-D*0,x=X(s.d),far=s.d+u*30,over=D>0?Math.min(s.d,far)<0:Math.max(s.d,far)>0,gap=D>0?Math.min(s.d,far):-Math.max(s.d,far),ok=!over&&gap===0;let h='';for(let i=0;i<=50;i+=5)h+=`M${x+u*i} 92V${92-12-34*Math.abs(Math.sin(i*1.7+1))}`;const yl=D>0?170:0,nl=D>0?0:170;
    return{g:`<rect x="${yl}" y="28" width="170" height="64" class="cbo"/><rect x="${nl}" y="28" width="170" height="64" class="cbx"/>`+cT(D>0?330:10,44,'yours',D>0?'crow e':'crow l')+cT(D>0?10:330,44,'not yours',D>0?'crow l':'crow e')+cD(h,over?'cbd':'cok')+cD('M0 92H340','cbr')+cD(`M${x} 92V106`,'cndl')+cT(Math.max(30,Math.min(310,x)),122,'your dial')+cD('M170 18V92','cbr')+cT(170,14,C.edge.toFixed(3))+cT(170,142,`your signal: ${(C.edge+Math.min(s.d,far)/10000).toFixed(4)} to ${(C.edge+Math.max(s.d,far)/10000).toFixed(4)}`),
      say:over?'Part of your voice is outside. That is illegal.':ok?'Exactly at the edge, and still legal.':'Inside. You can go closer.',ok}}})};

/* ---- Unit 2: how HF travels ---- */
/* one bounce between the ground and a region h miles up, leaving at a degrees: miles along the ground */
const gHop=(h,a)=>{const R=3959,q=a*Math.PI/180;return 2*R*(Math.acos(R*Math.cos(q)/(R+h))-q)};
SCENES.hop=(el,done)=>lab(el,done,{alt:'A signal bouncing off the ionosphere to a friend 2,200 miles away',vb:[340,176],hold:.7,
  ctl:[{k:'r',type:'seg',label:'The signal bends in the',opts:[['E','E region'],['F','F2 region']],val:'E'},{k:'a',type:'range',label:'Angle above the horizon',min:3,max:50,val:22,fmt:v=>v+'°'}],
  draw:s=>{const G=x=>140-26*(1-Math.pow((x-170)/170,2)),I=(x,h)=>G(x)-h,X=m=>30+m*.122,F=s.r==='F',d=gHop(F?232:60,s.a),x=X(d),fx=X(2200),e=[],a=[],b=[];for(let q=0;q<=340;q+=5){e.push([q,G(q)]);a.push([q,I(q,30)]);b.push([q,I(q,88)])}const m=(30+x)/2,ok=Math.abs(d-2200)<130;
    return{g:`<path d="${cPath(e)}L340 176L0 176Z" class="cland"/>`+cD(cPath(b),'ciono'+(F?' on':''))+cD(cPath(a),'ciono'+(F?'':' on'))+cT(334,I(334,88)+16,'F2','crow e')+cT(334,I(334,30)-9,'E','crow e')+cD(`M30 ${G(30)}L${m} ${I(m,F?88:30)+4}L${x} ${G(x)}`,ok?'cok':'cwv')+`<g transform="translate(${fx} ${G(fx)}) scale(.6)">${ICON.house}</g><g transform="translate(30 ${G(30)}) scale(.45)">${ICON.ant}</g>`+cT(30,162,'You')+cT(fx,162,'Friend, 2,200 miles').replace(`x="${fx}"`,'x="272"'),
      say:ok?'Right on your friend.':`Comes down about ${(Math.round(d/50)*50).toLocaleString('en-US')} miles away.${F?'':s.a<5?' That is as far as E goes.':''}`,ok}}});

const gSun=h=>Math.max(0,Math.sin((h-6)/12*Math.PI)); // 0 at night, 1 at noon
const gClock=h=>{const q=Math.round(h)%24;return q===0?'Midnight':q===12?'Noon':(q%12)+(q<12?' a.m.':' p.m.')};
SCENES.dayband=(el,done)=>lab(el,done,{alt:'The sky by day and by night with a signal going up',vb:[340,186],anim:true,hold:1.2,
  ctl:[{k:'b',type:'seg',label:'Band',opts:[[80,'80 m'],[40,'40 m'],[20,'20 m'],[10,'10 m']],val:80},{k:'h',type:'range',label:'Time of day',min:0,max:24,val:12,fmt:gClock}],
  draw:(s,t)=>{const u=gSun(s.h),low=s.b>=40,eat=low&&u>.2,thin=!low&&u<(s.b===10?.5:.25),back=!eat&&!thin,P=eat?[[36,158],[86,104]]:thin?[[36,158],[190,6]]:[[36,158],[170,36],[304,158]],W=[];let d=0;
    for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let q=0;q<=l;q+=2){const w=3.5*Math.sin((d+q-t*70)/4)*(eat?1-q/l:1);W.push([a[0]+(b[0]-a[0])*q/l+(b[1]-a[1])/l*w,a[1]+(b[1]-a[1])*q/l-(b[0]-a[0])/l*w])}d+=l}
    const sx=20+300*Math.max(0,Math.min(1,(s.h-6)/12));return{g:`<rect x="0" y="0" width="340" height="160" class="gnight" style="opacity:${.32*(1-u)}"/><rect x="0" y="0" width="340" height="186" class="cland" style="clip-path:inset(158px 0 0 0)"/>`+cD('M0 34H340','ciono'+(u>.25?' on':''))+cT(8,20,'F region','crow l')+`<rect x="0" y="88" width="340" height="24" class="gdlay" style="opacity:${u}"/>`+(u>.3?cT(334,104,'D region','crow e'):'')+(u>0?`<circle cx="${sx}" cy="${62-10*u}" r="10" class="clamp" style="stroke:none"/>`:'')+cD(cPath(W),back?'cok':eat?'cbd':'cwv')+cT(36,177,'You')+cT(290,177,'1,500 miles'),
      say:eat?'The D region soaks it up on the way.':thin?'The sky is too thin for this band now. It goes to space.':low?'No D region. It gets through and comes back.':'High enough to get through the D region.',ok:back&&s.b===80}}});

/* cfg {m:'best' = find the spot under the MUF | 'flare' = raise the LUF past the MUF} */
SCENES.mufwin=(el,done,{cfg:C})=>{const Fl=C.m==='flare';return lab(el,done,{alt:'Signal strength against frequency, between the lowest and highest usable frequency',vb:[340,168],hold:.9,
  ctl:[Fl?{k:'x',type:'range',label:'Strength of the flare',min:0,max:100,val:5}:{k:'f',type:'range',label:'Frequency',min:20,max:400,val:120,fmt:v=>(v/10).toFixed(1)+' MHz'}],
  draw:s=>{const M=27,Lf=Fl?6+s.x*.32:6,X=f=>14+f*7.8,A=f=>f<Lf||f>M?0:Math.pow((f-Lf)/(M-Lf),.7),f=Fl?0:s.f/10,a=A(f),shut=Lf>=M,ok=Fl?shut:a>.9,p=[[X(Lf),120]];if(!shut)for(let q=Lf;q<=M;q+=.25)p.push([X(q),120-84*A(q)]);p.push([X(M),120]);
    return{g:`<rect x="14" y="30" width="${X(Math.min(Lf,40))-14}" height="90" class="cbx"/><rect x="${X(M)}" y="30" width="${326-X(M)}" height="90" class="cbx"/>`+(shut?'':`<path d="${cPath(p)}Z" class="cbo"/>`+cD(cPath(p),'cok'))+cD('M14 120H326','cbr')+cD(`M${X(M)} 26V120`,'cndl')+cD(`M${X(Lf)} 26V120`,'cndl')+cT(X(M)+(shut?-24:0),18,'MUF','cnum3')+cT(X(Lf)+(shut?24:0),18,'LUF','cnum3')+[10,20,30,40].map(q=>cT(X(q)-(q===40?6:0),136,q)).join('')+cT(170,160,'megahertz')+(Fl?'':cD(`M${X(f)} 120V${a?120-84*a:104}`,ok?'cok k5':'cbd k5')),
      say:Fl?(shut?'The two have crossed. Nothing gets through.':`Usable: about ${Math.round(Lf)} to ${M} MHz.`):f<Lf?'Absorbed before it gets there.':f>M?'Out into space.':a>.9?'Strong. You are just below the top edge.':'It gets there, but weak. Can you do better?',ok}}})};

/* cfg {f: MHz, 7 or 14}: a layer that returns 8 MHz straight up */
SCENES.takeoff=(el,done,{cfg:C})=>{const lim=C.f<=8?90:Math.asin(8/C.f)*180/Math.PI;return lab(el,done,{alt:'A signal leaving at an angle toward the ionosphere',vb:[340,176],anim:true,hold:.9,
  ctl:[{k:'a',type:'range',label:'Takeoff angle',min:10,max:90,val:14,fmt:v=>v+'°'}],
  draw:(s,t)=>{const back=s.a<=lim,q=s.a*Math.PI/180,x0=36,dx=110/Math.tan(q)*.46,P=back?[[x0,150],[x0+dx,42],[x0+2*dx,150]]:[[x0,150],[x0+dx*1.36,4]],W=[];let d=0;for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let z=0;z<=l;z+=2){const w=3*Math.sin((d+z-t*70)/4);W.push([a[0]+(b[0]-a[0])*z/l+(b[1]-a[1])/l*w,a[1]+(b[1]-a[1])*z/l-(b[0]-a[0])/l*w])}d+=l}
    const ok=C.f===7?s.a>=84:back&&lim-s.a<=2;return{g:`<svg x="0" y="0" width="340" height="152">`+cD('M0 38H340','ciono on')+cD(cPath(W),back?'cok':'cbd')+'</svg>'+'<rect x="0" y="150" width="340" height="12" class="cland"/>'+cT(36,175,'You')+cT(332,24,'ionosphere','crow e')+cT(332,136,`${C.f} MHz at ${s.a}°`,'crow e'),
      say:!back?'Too steep. It goes through and is gone.':ok?(C.f===7?'Straight up, and straight back down on your own area.':'Just barely. One step more and it would be lost.'):C.f===7?'It comes back. Go steeper.':'It comes back. Can it be steeper?',ok}}})};

/* A horizontal dipole's pattern seen from the side. cfg {want:'up' | 'low', start: height in hundredths of a wavelength} */
SCENES.dipht=(el,done,{cfg:C})=>lab(el,done,{alt:'Where a horizontal dipole sends its power, seen from the side',vb:[340,186],hold:.8,
  ctl:[{k:'h',type:'range',label:'Height above ground',min:8,max:100,val:C.start,fmt:v=>(v/100).toFixed(2)+' wavelengths'}],
  draw:s=>{const h=s.h/100,A=e=>Math.abs(Math.sin(2*Math.PI*h*Math.sin(e))),p=[];let mx=0,at=0;for(let i=0;i<=90;i++){const v=A(i*Math.PI/180);if(v>mx+.001){mx=v;at=i}}for(let i=0;i<=180;i+=2){const e=i*Math.PI/180,r=118*A(e)/mx;p.push([170+r*Math.cos(e),146-r*Math.sin(e)])}
    const up=A(Math.PI/2)/mx>.95,ok=C.want==='up'?up&&h<=.26&&h>=.1:at<=30&&h>=.5&&h<=1;return{g:`<path d="${cPath(p)}Z" class="clobe"/><rect x="0" y="146" width="340" height="10" class="cland"/>`+cD(`M170 146V${146-h*46}M156 ${146-h*46}H184`,'cl1 k5')+cT(170,176,'the ground')+cT(326,136,'horizon','crow e'),
      say:C.want==='up'?(ok?'Nearly everything goes straight up.':h<.1?'So low that the ground soaks up much of it.':up?'':'The power is moving out toward the horizon. Come down.'):ok?'A strong lobe near the horizon. That is the angle for distance.':'Most of the power goes up. Raise it.',ok}}});

SCENES.skipz=(el,done)=>lab(el,done,{alt:'Rings around your station: ground wave, skip zone and skywave',vb:[340,190],hold:.8,
  ctl:[{k:'d',type:'range',label:'Your distance from the station',min:5,max:900,step:5,val:10,fmt:v=>v+' miles'}],
  draw:s=>{const X=d=>30+Math.sqrt(d)*9.7,g=X(60),k=X(480),x=X(s.d),z=s.d<60?0:s.d<480?1:2;return{g:`<rect x="${k}" y="126" width="${340-k}" height="16" class="cfl g"/><rect x="${g}" y="126" width="${k-g}" height="16" class="cfl m" style="opacity:.35"/><rect x="0" y="126" width="${g}" height="16" class="cfl"/>`+cD('M0 20H340','ciono on')+cD(`M30 122Q${(30+g)/2} 108 ${g} 124`,'cwv')+[480,650,850].map(d=>cD(`M30 124L${(30+X(d))/2} 24L${X(d)} 124`,'cok thin')).join('')+cI('ant',30,126,'').replace('scale','scale')+cT(70,160,'ground wave')+cT((g+k)/2+6,160,'?')+cT((k+340)/2,160,'skywave')+`<g transform="translate(${x} 126) scale(.7)">${ICON.man}</g>`+cT(170,184,z===1?'You hear nothing':'You hear the station',z===1?'tbad':'tok'),
    say:z===0?'Near enough for the wave that follows the ground.':z===1?'The ground wave has died out, and the skywave passes over your head.':'Now the signal comes down from the sky.',ok:z===1}}});

SCENES.scat=(el,done)=>lab(el,done,{alt:'Several scattered copies of a signal and their sum',vb:[340,176],anim:true,hold:1.2,
  ctl:[{k:'n',type:'range',label:'Paths reaching you',min:1,max:6,val:1}],
  draw:(s,t)=>{const p=[],D=[0,2.1,4.4,1.2,5.6,3.3];let g=cD('M0 14H340','ciono on');for(let i=0;i<s.n;i++)g+=cD(`M30 92L${90+i*38} ${16+i%2*4}L300 92`,'cwv thin');for(let x=0;x<=300;x+=2){let v=0;for(let i=0;i<s.n;i++)v+=Math.sin(x/9-t*5+D[i]+Math.sin(t*(2+i)+i)*(i?1.6:0));p.push([20+x,132-22*v/Math.sqrt(s.n)/1.35*(.55+.45*Math.sin(x/40-t))])}const bad=s.n>=4;
    return{g:g+cT(30,108,'Them')+cT(300,108,'You')+cD(cPath(p),bad?'cbd':'cok')+cT(170,173,s.n===1?'Clear voice':bad?'Fluttery and distorted':'A little rough',bad?'tbad':'tok'),say:s.n===1?'One path, one clean copy.':`${s.n} copies, each a little late.`,ok:bad}}});

SCENES.cycle11=(el,done)=>{const seen=new Set();return lab(el,done,{alt:'The sun with its spots, and which bands are open by day',vb:[340,176],hold:.5,
  ctl:[{k:'y',type:'range',label:'Years since the last quiet spell',min:0,max:110,val:20,fmt:v=>(v/10).toFixed(1)}],
  draw:s=>{const n=Math.round(5+150*Math.pow(Math.sin(Math.PI*s.y/110),2)),B=[[20,0],[17,20],[15,45],[12,70],[10,95]],o=B.filter(b=>n>=b[1]);if(n<20)seen.add('lo');if(n>=95)seen.add('hi');let sp='';const P=[[0,-8],[18,14],[-20,10],[10,-26],[-12,-24],[26,-8],[-4,28],[-30,-8],[4,8],[-14,34],[30,16],[16,34]];for(let i=0;i<Math.round(n/13);i++)sp+=`<ellipse cx="${72+P[i][0]}" cy="${76+P[i][1]}" rx="${4+i%3*1.6}" ry="${3+i%2}" class="cf1"/>`;
    return{g:`<circle cx="72" cy="76" r="50" class="clamp" style="stroke:none"/>`+sp+cT(72,150,`sunspot number ${n}`)+B.map((b,i)=>{const on=n>=b[1];return cT(172,30+i*28,b[0]+' m','cnum3')+cBar(196,18+i*28,90,14,on?1:.12,on?'g':'m')+cT(294,30+i*28,on?'open':'quiet','crow l')}).join(''),say:n<20?'The quiet end of the cycle. Only 20 meters holds up.':n>=95?'A busy sun. Every band is alive.':`${o.length} of 5 bands open by day.`,ok:seen.size===2}}})};

SCENES.sunspin=(el,done)=>{let away=false;return lab(el,done,{alt:'The turning sun with one group of spots, seen from Earth',vb:[340,160],hold:.7,
  ctl:[{k:'d',type:'range',label:'Days from now',min:0,max:35,val:0,fmt:v=>v+(v===1?' day':' days')}],
  draw:s=>{const a=s.d/27*2*Math.PI,z=Math.cos(a),x=100+52*Math.sin(a);if(z<0||s.d>20)away=true;const ok=away&&s.d>=26&&s.d<=28;return{g:`<circle cx="100" cy="76" r="60" class="clamp" style="stroke:none"/>`+(z>0?`<ellipse cx="${x}" cy="66" rx="${2+9*z}" ry="7" class="cf1"/><ellipse cx="${x+6*z}" cy="80" rx="${1+5*z}" ry="4" class="cf1"/>`:'')+cT(100,156,'what we see from Earth')+cT(262,70,s.d,'cbig')+cT(262,94,'days'),say:s.d===0?'The spots face us now.':z<=0?'On the far side. We can\'t see them.':ok?'There they are again.':s.d<14?'Turning away from us.':s.d<26?'Coming back around the edge.':'Past us again.',ok}}})};

SCENES.flare=(el,done)=>{const T=['The moment it erupts','4 minutes','8 minutes','1 hour','6 hours','15 hours','1 day','2 days'],L=[0,.5,1,1,1,1,1,1],M=[0,0,0,.03,.3,.8,.96,1];return lab(el,done,{alt:'The sun on the left and Earth on the right with a flash and a cloud between them',vb:[340,170],hold:.6,
  ctl:[{k:'t',type:'range',label:'Time since the eruption',min:0,max:7,val:0,fmt:v=>T[v]}],
  draw:s=>{const l=L[s.t],m=M[s.t],x=62+226*l,c=74+200*m;return{g:`<circle cx="24" cy="80" r="38" class="clamp" style="stroke:none"/><circle cx="304" cy="80" r="16" class="cearth"/>`+(s.t&&l<1?cD(`M${x} 44Q${x+12} 80 ${x} 116`,'cok k5')+cT(x,36,'X-rays and ultraviolet').replace(`x="${x}"`,`x="${Math.max(120,x)}"`):'')+(s.t>=2?cT(304,48,'light','crow mid')+cD('M284 60l8 6M284 100l8 -6','cok'):'')+`<g class="cbx2">${[[-12,-12,13],[4,-18,15],[10,2,17],[-8,12,15],[-16,2,12]].map(q=>`<circle cx="${c+q[0]}" cy="${80+q[1]}" r="${q[2]*(.6+m*.5)}" class="cfl r" style="opacity:.35"/>`).join('')}</g>`+cT(Math.min(268,Math.max(92,c)),128,'cloud of particles')+cT(304,146,'Earth'),
    say:['A flash and a cloud leave together.','The flash is halfway here. The cloud has barely moved.','The flash arrives. The D region thickens at once.','The cloud is still close to the sun.','Still on its way.','A fast cloud can arrive about now.','Many clouds are here by now.','This one has arrived, and the magnetic storm begins.'][s.t],ok:s.t===7}}})};

SCENES.sid=(el,done)=>lab(el,done,{alt:'Signal strength on four bands during a flare',vb:[340,166],hold:.8,
  ctl:[{k:'x',type:'range',label:'Strength of the flare',min:0,max:100,val:0}],
  draw:s=>{const B=[[80,.16],[40,.34],[20,.62],[10,1.15]],v=B.map(b=>Math.max(0,1-s.x/100/b[1]));const ok=v[2]===0&&v[3]>.2;return{g:B.map((b,i)=>cT(48,30+i*36,b[0]+' m','cnum3')+cBar(76,16+i*36,210,18,v[i],v[i]>.3?'g':'r')+(v[i]===0?cT(180,30+i*36,'absorbed'):'')).join(''),say:s.x<5?'An ordinary sunny day.':v[1]>0?'The lowest band goes first.':ok?'Only 10 meters gets through.':v[3]<=.2?'A monster. Even 10 meters is fading.':'20 meters is going too.',ok}}});

SCENES.kidx=(el,done)=>lab(el,done,{alt:'Earth from above the pole with an auroral ring and two radio paths',vb:[340,190],hold:.8,
  ctl:[{k:'k',type:'range',label:'Storm strength (K index)',min:0,max:9,val:1,fmt:v=>v}],
  draw:s=>{const r=20+s.k*3.6,dead=s.k>=6;return{g:`<circle cx="112" cy="94" r="84" class="cearth"/><circle cx="112" cy="94" r="42" class="corb"/><circle cx="112" cy="94" r="${r}" fill="none" class="gaur" style="stroke-width:${3+s.k*2.1};opacity:${.2+s.k*.08}"/>`+`<circle cx="112" cy="94" r="3" class="cdot"/>`+cD('M66 134Q100 96 156 46',dead?'cbad cdash':'cok k5')+cD('M66 134Q112 168 158 134','cok k5')+`<circle cx="66" cy="134" r="5" class="cel"/><circle cx="156" cy="46" r="5" class="cel"/><circle cx="158" cy="134" r="5" class="cel"/>`+cT(212,40,'Over the pole','crow l')+cT(212,62,dead?'broken':s.k>=4?'fading':'good',dead?'tbad l':'tok l')+cT(212,100,'Farther south','crow l')+cT(212,122,'still good','tok l')+cT(212,160,'Aurora','crow l')+cT(212,182,s.k>=6?'bright':s.k>=4?'faint':'none',s.k>=6?'tok l':'tbad l'),
    say:dead?'The ring of aurora has spread across the path. HF through it falls apart.':s.k>=4?'Getting unsettled.':'Calm. Both paths work.',ok:dead}}});

SCENES.wspr=(el,done)=>{const N={80:[8,.12,.3],20:[22,.2,.98],10:[2,.04,.1]},tried=new Set(),rnd=seeded(11),pts=[];for(let i=0;i<22;i++)pts.push([rnd(),rnd()]);
  return lab(el,done,{alt:'A map of stations that received your signal',vb:[340,186],anim:true,hold:.6,
  ctl:[{k:'b',type:'seg',label:'Band',opts:[[80,'80 m'],[20,'20 m'],[10,'10 m']],val:80},{k:'go',type:'btn',label:'Transmit for one minute'}],on:(k,s)=>{if(k==='b')s.go=0},
  draw:(s,t)=>{const a=s.go?Math.min(1,(t-s.goAt)/1.2):0,n=N[s.b],R=84;let far=0,g=[28,56,84].map((r,i)=>`<circle cx="112" cy="94" r="${r}" class="corb"/>`).join('')+cT(112,86,'You')+`<circle cx="112" cy="94" r="4" class="cdot"/>`;if(a>0&&a<1)g+=`<circle cx="112" cy="94" r="${R*a}" class="ring" style="opacity:${1-a}"/>`;
    for(let i=0;i<n[0];i++){const q=pts[i],r=R*(n[1]+(n[2]-n[1])*q[1]),z=q[0]*6.283;far=Math.max(far,r/R);if(a*R>=r)g+=`<circle cx="${112+r*Math.cos(z)}" cy="${94+r*Math.sin(z)}" r="4" class="cel"/>`}if(a===1)tried.add(s.b);const mi=s.b===80?'600 miles':s.b===20?'9,200 miles':'40 miles';
    return{g:g+cT(270,56,a===1?n[0]:'…','cbig')+cT(270,78,'stations heard you')+cT(270,122,'farthest')+cT(270,146,a===1?mi:'…','cnum3')+cT(112,186,'each ring is about 3,000 miles').replace('y="186"','y="184"'),say:!s.go?'Pick a band and send your call sign.':a<1?'Reports are coming in.':s.b===20?'Heard on the other side of the world.':s.b===10?'Only a few neighbors. The band is closed.':'Regional only at this hour. Try another band.',ok:s.b===20&&a===1&&tried.size>1}}})};

SCENES.bcn=(el,done)=>{const F=[[14,'14.100'],[18,'18.110'],[21,'21.150'],[24,'24.930'],[28,'28.200']],B=[['Argentina',28,1],['Japan',18,1],['Kenya',21,1],['Hawaii',21,1],['Finland',18,1],['New York',28,0]],seen=new Set();
  return lab(el,done,{alt:'Beacons heard on the chosen frequency',vb:[340,170],anim:true,hold:.9,
  ctl:[{k:'f',type:'seg',label:'Listen on (MHz)',opts:F,val:0}],on:(k,s)=>seen.add(s.f),
  draw:(s,t)=>{const top={14:.95,18:.8,21:.55,24:0,28:0}[s.f]||0,L=['Argentina','Japan','Kenya','Hawaii','Finland','Australia'],S={14:[.6,.9,.7,1,.8,.6],18:[.7,.6,.5,.8,.4,.3],21:[.6,0,.4,.5,0,0],24:[0,0,0,0,0,0],28:[0,0,0,0,0,0]}[s.f]||[0,0,0,0,0,0],i=Math.floor(t*1.3)%6;
    return{g:L.map((n,j)=>cT(110,22+j*25,n,'crow e')+cBar(120,11+j*25,190,13,s.f?S[j]*(j===i?1:.86):0,S[j]?'g':'')).join('')+(s.f?`<circle cx="22" cy="${17+i*25}" r="5" class="cdot"/>`:''),say:!s.f?'Pick a frequency.':top?(s.f===21?'21 MHz still reaches Africa and South America. The two above it are silent.':'Plenty here. Is anything higher open too?'):'Silence. This band is closed right now.',ok:s.f===21&&seen.size>1}}})};

/* An azimuthal map centred on Kansas with a beam to turn. cfg {city, long:1 = aim the long way} */
SCENES.azmap=(el,done,{cfg:C})=>{const H=[39,-98],Z={London:[51.5,0],Tokyo:[35.7,139.7],Sydney:[-33.9,151.2],'Cape Town':[-33.9,18.4],Rio:[-22.9,-43.2],Honolulu:[21.3,-157.9]},r=Math.PI/180,
  B=([a,o])=>{const p=H[0]*r,q=a*r,l=(o-H[1])*r,d=Math.acos(Math.sin(p)*Math.sin(q)+Math.cos(p)*Math.cos(q)*Math.cos(l)),b=Math.atan2(Math.sin(l)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(l));return[(b/r+360)%360,d/Math.PI]},T=B(Z[C.city]),aim=C.long?(T[0]+180)%360:T[0];
  return lab(el,done,{alt:'A map centered on you, with a beam you can turn',vb:[340,214],hold:.7,
  ctl:[{k:'h',type:'range',label:'Beam heading',min:0,max:359,val:C.long?Math.round(T[0]):270,fmt:v=>v+'°'}],
  draw:s=>{const R=92,X=(b,d)=>[170+R*d*Math.sin(b*r),106-R*d*Math.cos(b*r)],e=Math.abs(((s.h-aim+540)%360)-180),ok=e<=6,A=X(s.h-14,1),D=X(s.h+14,1),P=[];const q=X(T[0],T[1]);if(ok)P.push(cD(C.long?`M170 106L${X(aim,1).join(' ')}M${X(T[0],1).join(' ')}L${q.join(' ')}`:`M170 106L${q.join(' ')}`,'cok k5'));
    return{g:`<circle cx="170" cy="106" r="${R}" class="csea"/><circle cx="170" cy="106" r="${R/2}" class="corb"/><path d="M170 106L${A.join(' ')}A${R} ${R} 0 0 1 ${D.join(' ')}Z" class="clobe"/>`+P.join('')+Object.entries(Z).map(([n,c])=>{const b=B(c),p=X(b[0],b[1]);return`<circle cx="${p[0]}" cy="${p[1]}" r="4" class="${n===C.city?'cdot':'cel'}"/>`+cT(p[0]+(p[0]>170?8:-8),p[1]+(n==='Honolulu'?14:4),n,p[0]>170?'crow l':'crow e')}).join('')+`<circle cx="170" cy="106" r="4" class="cf6"/>`+cT(170,10,'N')+cT(170,211,'S'),
      say:ok?(C.long?'Off the opposite side of the map, and around to Tokyo.':'Straight at Tokyo.'):`${s.h}°. ${C.long?'Turn away from Tokyo and go around the back of the Earth.':'Not lined up yet.'}`,ok}}})};
