/* x-constellations: QPSK/QAM points stepped symbol by symbol with noise, two carriers 90 degrees apart being added, and symbol rate against data rate.
   presets: tab con|iq|rate, m qpsk|q16|q64, i symbol number, nz noise 0-1, I Q carrier levels -1 to 1, bd symbols per second, b bits per symbol 1|2|4|6 */
WIDGETS['x-constellations']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,S={qpsk:2,q16:4,q64:8},W=2*Math.PI;
  lab(el,c,{title:'Every dot is a message',lead:'A digital signal jumps between a few exact states. Each one is a dot: distance is amplitude, direction is phase.',
  tabs:{con:'Dots',iq:'Two carriers',rate:'Data rate'},D:{m:'q16',i:6,nz:0,I:.8,Q:.4,bd:1200,b:2},h:176,
  ui:[{k:'m',opts:{qpsk:'QPSK',q16:'16-QAM',q64:'64-QAM'},tab:'con'},{k:'i',t:'Symbol being sent',min:0,max:63,tab:'con',u:(v,s)=>`number ${v%(S[s.m]**2)+1} of ${S[s.m]**2}`},{k:'nz',t:'Noise',min:0,max:1,step:.02,tab:'con',u:v=>Math.round(v*100)+'%'},
    {k:'I',t:'Carrier 1 amplitude (I)',min:-1,max:1,step:.1,tab:'iq',u:v=>fmt(v,2)},{k:'Q',t:'Carrier 2 amplitude (Q), 90° apart',min:-1,max:1,step:.1,tab:'iq',u:v=>fmt(v,2)},
    {k:'bd',t:'Symbol rate',min:300,max:2400,step:100,tab:'rate',u:v=>`${v} symbols per second = ${v} baud`},{k:'b',opts:{1:'1 bit each',2:'2 bits',4:'4 bits',6:'6 bits'},tab:'rate'}],
  draw(s){
    if(s.tab==='con'){
      const n=S[s.m],N=n*n,cur=s.i%N,pos=j=>n===2?j*2-1:-1+2*j/(n-1),X=v=>84+v*56,Y=v=>84-v*56,r=seeded(3);let g=L(14,84,154,84,'line',1)+L(84,14,84,154,'line',1),bad=0,tot=0;
      const cx=cur%n,cy=Math.floor(cur/n),I=pos(cx),Q=pos(cy),am=Math.hypot(I,Q)/Math.SQRT2,ph=(Math.atan2(Q,I)*180/Math.PI+360)%360,gap=1/(n-1);
      for(let a=0;a<n;a++)for(let b=0;b<n;b++){g+=C(X(pos(a)),Y(pos(b)),n===8?2.5:4,'ink');if(s.nz)for(let z=0;z<(n===8?2:n===4?5:12);z++){const u=Math.sqrt(-2*Math.log(r()+1e-6))*.3*s.nz,t=W*r(),dx=u*Math.cos(t),dy=u*Math.sin(t),e=Math.abs(dx)>gap||Math.abs(dy)>gap;tot++;if(e)bad++;g+=C(Math.max(8,Math.min(160,X(pos(a)+dx))),Math.max(8,Math.min(160,Y(pos(b)+dy))),1.5,e?'red':'mute')}}
      g+=L(84,84,X(I),Y(Q),'red',2)+C(X(I),Y(Q),n===8?5:7,'none','red',2.5);
      g+=T(232,22,'on the air','middle','mute',11)+P(plot(x=>62-30*am*Math.cos((x-176)/112*W*3+ph*Math.PI/180),176,288,200),'red',2.5)+L(176,62,288,62,'line',1)+T(176,118,`amplitude ${Math.round(am*100)}%`,'start','ink',13)+T(176,136,`phase ${Math.round(ph)}°`,'start','ink',13)+T(84,172,`${N} dots = ${Math.log2(N)} bits per symbol`);
      const e=tot?Math.round(100*bad/tot):0;
      return{g,eq:{_:s.nz?`${e}% of symbols misread`:`Amplitude ${Math.round(am*100)}%, phase ${Math.round(ph)}°`,E2B07:'<em>QAM and QPSK</em>'},say:[
        ['E8C13','A constellation diagram shows <b>the possible phase and amplitude states for each symbol</b>. Slide through the symbols and watch the wave change to match its dot.'],
        ['E2B07','DVB-T digital television uses <b>QAM and QPSK</b>: strong path, more dots; weak path, just four.'],['','Add noise: crowded dots get confused first (red).']]};
    }
    if(s.tab==='iq'){
      const F=(y,fn,k,w)=>L(60,y,284,y,'line',1)+P(plot(x=>y-fn((x-60)/224*W*3),60,284,300),k,w),am=Math.hypot(s.I,s.Q),ph=(Math.atan2(s.Q,s.I)*180/Math.PI+360)%360;
      const g=F(28,t=>18*s.I*Math.cos(t),'blue',2)+F(74,t=>-18*s.Q*Math.sin(t),'ok',2)+F(130,t=>22*(s.I*Math.cos(t)-s.Q*Math.sin(t)),'red',2.8)+T(12,32,'I','start','blue',14)+T(12,78,'Q','start','ok',14)+T(12,134,'I + Q','start','red',14)+T(172,172,'same frequency, a quarter cycle apart');
      return{g,eq:am<.05?'Nothing sent':`Sum: ${fmt(am,2)} at <em>${Math.round(ph)}°</em>`,say:[['E8C01','QAM is the <b>transmission of data by modulating the amplitude of two carriers of the same frequency but 90 degrees out of phase</b>. Only two volume knobs, yet the sum can have any amplitude and any phase.'],['','Move the sliders. Every position is a different dot on the constellation.']]};
    }
    const b=+s.b,lv=2**b,r=seeded(9),n=Math.round(s.bd/150),w=264/n,rate=s.bd*b;let d='';for(let i=0;i<n;i++){const y=66-46*Math.floor(r()*lv)/(lv-1);d+=`${i?'L':'M'}${(18+i*w).toFixed(1)} ${y.toFixed(1)} H${(18+(i+1)*w).toFixed(1)}`}
    const g=P(d,'blue',2)+T(150,86,`${n} symbols drawn, ${lv} possible states each`)+T(18,110,'bandwidth','start','ink',12)+R(96,99,190*s.bd/2400,14,'mute',3)+T(18,136,'data rate','start','ink',12)+R(96,125,Math.max(3,190*rate/14400),14,'red',3)+T(150,164,`${fmt(s.bd)} x ${b} = ${rate.toLocaleString('en-US')} bits per second`,'middle','ink',14);
    return{g,eq:{_:`${s.bd} baud, <em>${rate.toLocaleString('en-US')}</em> bits per second`,E8C11:'Symbol rate = baud'},say:[
      ['E8C02','Symbol rate is <b>the rate at which the waveform changes to convey information</b>. Count the steps in the drawing.'],
      ['E8C11','Symbol rate and baud: <b>they are the same</b>.'],
      ['E8C10','To raise the data rate without increasing bandwidth, keep the symbol rate and pack more bits in each symbol, <b>using a more efficient digital code</b>. The gray bar stays put, the red one grows.']]};
  }});
};
