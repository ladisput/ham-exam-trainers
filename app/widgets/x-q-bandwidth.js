/* x-q-bandwidth: response curve with half-power points; Q from the bandwidth, from R and X (series and parallel), and an antenna's SWR curve.
   presets: tab bw|rx|ant, f MHz, Q, kind ser|par, R, X ohms */
WIDGETS['x-q-bandwidth']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res,ind,cap}=XG;
  lab(el,c,{title:'Sharpen the peak',lead:'Q is how sharp a tuned circuit is. Raise it and the curve gets narrower.',
  tabs:{bw:'Bandwidth',rx:'Q from R and X',ant:'Antenna'},D:{f:7.1,Q:60,kind:'ser',R:20,X:1000},h:170,
  ui:[{k:'Q',t:'Q',min:5,max:300,log:1,tab:'bw',u:v=>fmt(v,3)},{k:'f',t:'Resonant frequency',min:1.8,max:30,step:.1,tab:'bw',u:v=>fmt(v,3)+' MHz'},
    {k:'kind',opts:{ser:'Series',par:'Parallel'},tab:'rx'},{k:'R',t:'Resistance R',min:5,max:50000,log:1,tab:'rx',u:v=>fmt(v,3)+' Ω'},{k:'X',t:'Reactance of L or C',min:50,max:5000,log:1,tab:'rx',u:v=>fmt(v,3)+' Ω'},
    {k:'Q',t:'Antenna Q',min:5,max:300,log:1,tab:'ant',u:v=>fmt(v,3)}],
  draw(s){
    if(s.tab==='bw'){
      const bw=s.f/s.Q*1000,span=600,y=x=>{const d=(x-160)/240*span,q=2*d*s.Q/(s.f*1000);return 134-112/(1+q*q)},w=Math.min(118,bw/2/span*240);
      let g=R(40,14,240,122,'face',4,1,'line',1)+R(160-w,14,2*w,122,'red',0,.12)+P(plot(y,40,280,300))+L(40,78,280,78,'mute',1,'4 3')+T(44,74,'half power','start')+[-1,1].map(k=>C(160+k*w,78,4,'red')).join('');
      g+=A(160,150,160-w,150)+A(160,150,160+w,150)+T(160,165,`${fmt(bw,3)} kHz`,'middle','red',13)+T(40,150,'-300 kHz','middle','mute',10)+T(280,150,'+300 kHz','middle','mute',10);
      return{g,eq:{_:`${fmt(s.f,3)} MHz / ${fmt(s.Q,3)} = <em>${fmt(bw,3)} kHz</em>`,E5A05:'Q up, <em>bandwidth down</em>',E5A13:`${fmt(s.Q,3)} times the voltage inside`},say:[
        ['E5A11|E5A12',`Half-power bandwidth = resonant frequency / Q = ${fmt(s.f*1000,6)} kHz / ${fmt(s.Q,3)} = <b>${fmt(bw,3)} kHz</b>. Watch the units: MHz in gives MHz out.`],
        ['E4B08',`Run it backwards to measure Q: read the <b>bandwidth of the circuit's frequency response</b> off the curve and divide it into the resonant frequency. ${fmt(s.f*1000,6)} / ${fmt(bw,3)} = ${fmt(s.Q,3)}.`],
        ['E5A05','In an impedance-matching circuit the same thing happens: more Q, and the <b>matching bandwidth is decreased</b>.'],
        ['E5A13',`In a series circuit each reactance carries Q times the applied voltage, so more Q means the <b>internal voltages increase</b>: 10 V in, ${fmt(10*s.Q,3)} V across the coil.`]]};
    }
    if(s.tab==='rx'){
      const par=s.kind==='par',q=par?s.R/s.X:s.X/s.R;let g='';
      if(par)g=P('M60 20 H240 M60 80 H240','ink',2)+res(100,50,60,1)+ind(170,50,60,1)+cap(240,50,60,1)+T(118,54,'R')+T(188,54,'L')+T(258,54,'C');
      else g=P('M30 50 H60 M100 50 H130 M170 50 H200 M240 50 H270','ink',2)+res(80,50)+ind(150,50)+cap(220,50)+T(80,76,'R')+T(150,76,'L')+T(220,76,'C');
      const w=Math.max(0,Math.min(200,100*Math.log10(q*1.0001)*.8));g+=T(50,124,'Q','end','ink',13)+R(58,112,200,14,'tint',3)+R(58,112,w,14,'red',3)+[1,10,100].map((v,i)=>T(58+80*i,142,v)).join('');
      return{g,eq:{_:par?`R / X = <em>${fmt(q,3)}</em>`:`X / R = <em>${fmt(q,3)}</em>`},say:[
        par?['E5A09','Parallel: Q = <b>resistance divided by the reactance</b> of either the inductance or the capacitance. A big R across the circuit wastes little, so more R is more Q.']:['','Series: Q = reactance divided by the resistance. R is in the current path, so less R is more Q.'],
        ['','Switch between series and parallel: the fraction flips over. That flip is the wrong answer the exam offers.']]};
    }
    const sw=x=>{const d=(x-160)/240*.1,q=2*d*s.Q,r2=q*q/(4+q*q);const m=Math.sqrt(r2);return Math.min(6,(1+m)/(1-Math.min(m,.99)))},half=.7071/(2*s.Q)/.1*240;
    const wx=Math.min(120,half),Y=v=>140-(v-1)*24;
    return{g:R(40,14,240,128,'face',4,1,'line',1)+R(160-wx,14,2*wx,128,'ok',0,.12)+P(plot(x=>Y(sw(x)),40,280,300))+L(40,Y(2),280,Y(2),'mute',1,'4 3')+[1,2,3,5].map(v=>T(35,Y(v)+4,v+':1','end')).join('')+T(40,160,'frequency, 5% either side','start')+T(280,160,'green: SWR below 2:1','end','ok',12),
      eq:`SWR under 2:1 across <em>${fmt(70.7/s.Q,2)}%</em> of the frequency`,say:[['E9D08',`As an antenna's Q goes up, its <b>SWR bandwidth decreases</b>: it matches on one spot and gets away from you as you tune.`],['','Same rule as any tuned circuit. High Q is sharp, low Q is broad.']]};
  }});
};
