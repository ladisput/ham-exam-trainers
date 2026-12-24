/* x-extra-amp-classes: bias sets the conduction angle; a switching stage and its filter.
   presets: tab bias|sw, b bias -0.8..1 (1 = class A, 0 = class B), duty 10-90, filt output filter on */
WIDGETS['x-extra-amp-classes']=(el,c)=>{
  const{T,L,R,C,P,plot}=XG;
  lab(el,c,{title:'Slide the bias',lead:'The bias decides how much of each cycle the transistor conducts. That one choice names the class.',
  tabs:{bias:'Classes A, AB, B, C',sw:'Class D: switching'},D:{b:1,duty:50,filt:false},h:s=>s.tab==='bias'?190:180,
  ui:[{k:'b',t:'Bias point',min:-.7,max:1,step:.05,tab:'bias',u:v=>v>=1?'halfway up':v<=0?(v===0?'at cutoff':'below cutoff'):`${Math.round(v*50)}% of the way up`},{k:'filt',tog:'Output filter',tab:'sw'}],
  draw(s){
    if(s.tab==='bias'){
      const b=Math.round(s.b*100)/100,ang=b>=1?360:Math.round(180+2*Math.asin(b)*180/Math.PI),k=b>=1?'A':b>0?'AB':b===0?'B':'C',a=ang/2*Math.PI/180,ef=Math.round(100*(2*a-Math.sin(2*a))/(4*(Math.sin(a)-a*Math.cos(a)))),y=i=>132-i*56;
      const f=x=>Math.max(0,Math.min(2,b+Math.sin((x-110)/88*2*Math.PI))),sig=x=>b+Math.sin((x-110)/88*2*Math.PI);
      const col=k==='A'?'ok':k==='AB'?'blue':k==='B'?'blue':'red',yb=y(b);let g=L(20,20,92,132,'mute',2)+L(20,12,20,140,'line',1)+L(14,132,286,132,'mute',1.2,'4 3')+L(14,20,286,20,'mute',1.2,'4 3')+T(286,14,'saturation: fully on','end')+T(286,186,'dashed: the part it cuts off','end')+T(14,146,'cutoff: off','start');
      g+=C(20+(Math.max(20,Math.min(160,yb))-20)*72/112,Math.min(168,yb),6,col,'card')+P(plot(x=>Math.min(172,y(sig(x))),110,286,240),'mute',1.3,'4 3')+P(plot(x=>y(f(x)),110,286,300)+' L286 132 L110 132 Z',col,2.5,'',col,.35)+P(plot(x=>y(f(x)),110,286,300),col,2.5);
      return{g:g+T(14,166,'load line','start'),alt:`Class ${k}, conducting ${ang} degrees`,eq:`Class <em>${k}</em>: conducts ${ang}°, up to ${ef}% efficient`,say:[
        k==='AB'&&['E7B01',`Class AB conducts <b>more than 180 degrees but less than 360 degrees</b>. In push-pull, a second transistor covers the missing part.`],
        k==='A'&&['E7B04','Class A sits <b>approximately halfway between saturation and cutoff</b>, so the signal has equal room up and down.'],
        k==='C'&&['E7B07','Class C keeps only the tips. Feed it single sideband and you get <b>signal distortion and excessive bandwidth</b>.'],
        k==='B'&&['','Exactly half the cycle, 180 degrees.'],['','Less conduction means better efficiency and a worse copy of the signal.']]};
    }
    let d='M14 88',on=0;const per=13,w=272,v=x=>.5+.42*Math.sin((x-14)/136*2*Math.PI);for(let x=14;x<14+w-1;x+=per){const u=v(x+per/2)*per;d+=` V24 H${(x+u).toFixed(1)} V88 H${Math.min(286,x+per).toFixed(1)}`}
    const S=[[60,60],[110,s.filt?2:22],[160,s.filt?1:14],[210,s.filt?1:30],[260,s.filt?1:18]];
    return{g:R(14,16,272,80,'face',4,1,'line',1)+P(d,s.filt?'line':'blue',1.6)+(s.filt?P(plot(x=>88-64*v(x),14,286,200),'ok',3):'')+T(14,112,s.filt?'after the filter: smooth':'the transistor: fully on or fully off','start','ink',12)+S.map(([x,h],i)=>R(x-6,166-h*.75,12,h*.75,i?'red':'blue',1)).join('')+L(30,166,286,166,'mute',1.5)+T(60,178,'signal','middle','blue')+T(185,178,'harmonics and switching junk','middle','red'),
      eq:s.filt?'<em>Clean</em> signal out':'Efficient, but full of <em>harmonics</em>',say:[
      ['E7B02','Class D is <b>an amplifier that uses switching technology to achieve high efficiency</b>.'],['E7B03','Square-edged pulses are rich in harmonics, so an RF switching amplifier needs <b>a filter to remove harmonic content</b>.'],['E7B08','<b>The switching device is at saturation or cutoff most of the time.</b> Fully on, it has almost no voltage across it. Off, no current. Either way it wastes almost nothing.']]};
  }});
};
