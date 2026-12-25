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
