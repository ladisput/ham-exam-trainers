/* x-impedance-plane: an impedance dropped on the R-X plane, from parts (with the points of Figure E5-1) or from R and X, rectangular or polar;
   and linear vs. logarithmic response graphs. presets: tab parts|pt|resp, R, part L|C, uH, pF, f MHz; r, x (pt tab), view rect|polar; scale lin|log */
WIDGETS['x-impedance-plane']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,PT=[[300,-400],[400,300],[300,400],[400,-300],[-400,-300],[400,-10],[-300,-400],[300,30]];
  const n=v=>fmt(Math.abs(v)<1e-9?0:v,3);
  lab(el,c,{title:'Drop a point on the plane',lead:'Right is resistance. Up is inductive, down is capacitive. Change a part and watch the point move.',
  tabs:{parts:'From parts',pt:'From R and X',resp:'Graph scale'},D:{R:300,part:'L',uH:10,pF:50,f:7,r:60,x:45,view:'rect',scale:'log'},h:s=>s.tab==='resp'?170:262,
  ui:[{k:'part',opts:{L:'R + inductor',C:'R + capacitor'},tab:'parts'},{k:'R',t:'Resistor',min:0,max:600,step:10,tab:'parts',u:v=>v+' Ω'},{k:'uH',t:'Inductor',min:1,max:30,step:.5,tab:s=>s.tab==='parts'&&s.part==='L',u:v=>v+' µH'},{k:'pF',t:'Capacitor',min:10,max:200,step:1,tab:s=>s.tab==='parts'&&s.part==='C',u:v=>v+' pF'},{k:'f',t:'Frequency',min:1,max:30,step:.005,tab:'parts',u:v=>fmt(v,4)+' MHz'},
    {k:'view',opts:{rect:'Rectangular',polar:'Polar'},tab:'pt'},{k:'r',t:'Resistance',min:0,max:100,step:5,tab:'pt',u:v=>v+' Ω'},{k:'x',t:'Reactance',min:-100,max:100,step:5,tab:'pt',u:v=>v>0?`${v} Ω inductive`:v<0?`${-v} Ω capacitive`:'0'},
    {k:'scale',opts:{lin:'Linear Y axis',log:'Logarithmic Y axis'},tab:'resp'}],
  draw(s){
    if(s.tab==='resp'){
      const h=x=>{const f=Math.pow(10,-1+2*(x-44)/236),q=20*(f-1/f);return 1/Math.sqrt(1+q*q)},log=s.scale==='log';
      const y=x=>log?20+120*Math.min(1,-20*Math.log10(h(x))/60):140-120*h(x);
      return{g:R(44,20,236,120,'face',4,1,'line',1)+[0,1,2,3].map(i=>L(44,20+40*i,280,20+40*i,'line',1)+T(40,24+40*i,log?(i?`-${20*i} dB`:'0 dB'):['1','0.67','0.33','0'][i],'end')).join('')+P(plot(y,44,280,300))+T(162,158,'frequency'),
        eq:log?'<em>Logarithmic</em>: the skirts show up':'Linear: only the tip shows',say:[['E5C04','Circuit frequency response is most often graphed with a <b>logarithmic</b> Y axis (dB). A signal a thousand times weaker still shows; on a linear axis it lies flat on the bottom.']]};
    }
    const fp=s.tab==='parts',M=fp?600:100,k=110/M,ox=fp?150:150,oy=126,rr=fp?s.R:s.r,x=fp?(s.part==='L'?2*Math.PI*s.f*s.uH:-1e6/(2*Math.PI*s.f*s.pF)):s.x,xx=Math.max(-M,Math.min(M,x));
    const mag=Math.hypot(rr,x),ang=Math.atan2(x,rr)*180/Math.PI,px=ox+rr*k,py=oy-xx*k,polar=!fp&&s.view==='polar';let g='';
    if(polar)g+=[.33,.67,1].map(q=>C(ox,oy,110*q,'none','line',1)).join('')+[30,60].map(a=>[-a,a].map(b=>L(ox,oy,ox+110*Math.cos(b*Math.PI/180),oy-110*Math.sin(b*Math.PI/180),'line',1)).join('')).join('');
    else for(let i=-3;i<=3;i++)g+=L(ox+i*36.67,16,ox+i*36.67,236,'line',1)+L(40,oy+i*36.67,260,oy+i*36.67,'line',1);
    g+=L(40,oy,264,oy,'mute',1.5)+L(ox,12,ox,240,'mute',1.5)+T(268,oy+4,'R','start','ink',12)+T(ox,254,'- capacitive (-j)','middle','mute',11)+T(ox+6,10,'+ inductive (+j)','start','mute',11);
    if(fp){g+=PT.map(([a,b],i)=>C(ox+a*k,oy-b*k,3,'mute')+T(ox+a*k+(i===2||i===0?-6:7),oy-b*k+(i===7?-5:i===5?12:4),i+1,i===2||i===0?'end':'start','mute',11)).join('')}
    else g+=T(ox+110,oy+14,'100','end','mute',10);
    if(polar){g+=A(ox,oy,px,py,'blue',3);if(Math.abs(ang)>1){const e=ang*Math.PI/180;g+=P(`M${ox+34} ${oy} A34 34 0 0 ${ang>0?0:1} ${ox+34*Math.cos(e)} ${oy-34*Math.sin(e)}`,'red',2)}}
    else g+=L(ox,oy,px,oy,'blue',3)+L(px,oy,px,py,x>=0?'blue':'red',3)+C(px,py,6,'red','card');
    const rect=`${n(rr)} ${x<0?'-':'+'} j${n(Math.abs(x))}`,pol=`${n(mag)} Ω at ${n(ang)}°`;
    if(fp){const hit=PT.findIndex(([a,b])=>Math.hypot(a-rr,b-x)<14);
      return{g,alt:'Impedance '+rect,eq:hit>=0?`${rect} = <em>point ${hit+1}</em>`:`<em>${rect} Ω</em>`,say:[
        s.part==='L'?['E5C11',`XL = 2π f L = 2π x ${fmt(s.f,4)} MHz x ${s.uH} µH = ${n(x)} Ω. An inductor goes <b>up</b>: right ${rr}, up ${n(x)}.${hit>=0?` That is <b>Point ${hit+1}</b> on Figure E5-1.`:''}`]
        :['E5C10|E5C12',`XC = 1 / (2π f C) = 1 / (2π x ${fmt(s.f,4)} MHz x ${s.pF} pF) = ${n(-x)} Ω. A capacitor goes <b>down</b>: right ${rr}, down ${n(-x)}.${hit>=0?` That is <b>Point ${hit+1}</b> on Figure E5-1.`:''}`],
        ['','The numbered dots are the points on the exam figure. Points 5 and 7 are on the negative side, where no real resistor can put you.']]}}
    const pure=rr===0&&x!==0;
    return{g,alt:'Impedance '+rect,eq:polar?`<em>${pol}</em>`:`<em>${rect} Ω</em>`,say:polar?[
        ['E5C02',`Polar coordinates describe an impedance <b>by magnitude and phase angle</b>: ${pol}.`],
        ['E5C08','<b>Polar coordinates</b> are often used to display the phase angle of a circuit.'],
        ['E5C05','Arrows like this one, drawn together at one frequency, make a <b>phasor diagram</b>: it shows the phase relationship between impedances.'],
        ['E5C03',pure&&x>0?'Pure inductive reactance points straight up: <b>a positive 90 degree phase angle</b>.':pure?'Pure capacitive reactance points straight down: a negative 90 degree phase angle.':'Set R to 0 and the arrow points straight up (inductive) or straight down (capacitive).']]
      :[['E5C09','<b>The X axis represents the resistive component and the Y axis represents the reactive component.</b>'],
        x===0?['E5C07','Pure resistance has no up or down, so it is plotted <b>on the horizontal axis</b>.']:pure?['E5C01',`No resistance, and ${n(Math.abs(x))} ohms of ${x<0?'capacitive':'inductive'} reactance: written <b>${rect}</b>.`]:['E5C06',`${rect} means <b>${n(rr)} ohms resistance in series with ${n(Math.abs(x))} ohms ${x<0?'capacitive':'inductive'} reactance</b>. The sign of j tells you which.`]]};
  }});
};
