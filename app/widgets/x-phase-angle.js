/* x-phase-angle: voltage and current waves of a series circuit beside the R-X triangle.
   presets: part rlc|c|l (a lone capacitor or inductor), R, XL, XC ohms */
WIDGETS['x-phase-angle']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG;
  lab(el,c,{title:'Who gets there first?',lead:'Slide XL and XC against each other. The wave whose peak comes first (further left) is leading.',
  D:{part:'rlc',R:100,XL:75,XC:25},h:226,
  ui:[{k:'part',opts:{rlc:'Series RLC',l:'Inductor only',c:'Capacitor only'}},{k:'XL',t:'XL (inductor)',min:0,max:1000,step:5,tab:s=>s.part==='rlc',u:v=>v+' Ω'},{k:'XC',t:'XC (capacitor)',min:0,max:1000,step:5,tab:s=>s.part==='rlc',u:v=>v+' Ω'},{k:'R',t:'R',min:10,max:1000,step:10,tab:s=>s.part==='rlc',u:v=>v+' Ω'}],
  draw(s){
    const rlc=s.part==='rlc',X=s.part==='l'?100:s.part==='c'?-100:s.XL-s.XC,r=rlc?s.R:0,a=Math.atan2(X,r),d=Math.abs(a*180/Math.PI),w=2*Math.PI/130,lead=X>0;
    let g=R(14,10,272,96,'face',4,1,'line',1)+L(14,58,286,58,'line',1)+P(plot(x=>58-38*Math.cos((x-110)*w),14,286,200),'red')+P(plot(x=>58-38*Math.cos((x-110)*w+a),14,286,200),'blue');
    const xv=110-a/w;g+=L(110,20,110,106,'red',1.2,'3 3')+(X?L(xv,20,xv,106,'blue',1.2,'3 3'):'')+T(110,122,'blue: voltage','end','blue',12)+T(124,122,'red: current','start','red',12)+T(286,122,'time →','end');
    const k=64/Math.max(r,Math.abs(X)),ox=90,oy=X>=0?208:142,ex=ox+r*k,ey=oy-X*k*.95;
    g+=A(ox,oy,Math.max(ex,ox+.01),oy,'mute',2)+(X?A(ex,oy,ex,ey,X>0?'blue':'red',2):'')+(r?A(ox,oy,ex,ey,'ink',3):'');
    g+=T(196,150,rlc?`R = ${s.R} Ω`:'R = 0','start','ink',12)+T(196,168,rlc?`X = ${s.XL} - ${s.XC}`:'X only','start','ink',12)+T(196,186,`= ${X} Ω`,'start',X>0?'blue':X<0?'red':'ink',12)+T(196,206,`angle ${fmt(d,3)}°`,'start','ink',14);
    const dd=d<20?d.toFixed(1):Math.round(d),wh=X?(lead?'leading':'lagging'):'';
    return{g,alt:`Voltage ${wh||'in phase with'} the current, ${dd} degrees`,eq:X?`${dd}°, voltage <em>${wh}</em>`:'0°, <em>in phase</em>',say:[
      s.part==='l'&&['E5B10','In an inductor the <b>voltage leads the current by 90 degrees</b>. ELI: E (voltage) before I in an L.'],
      s.part==='c'&&['E5B09','In a capacitor the <b>current leads the voltage by 90 degrees</b>. ICE: I before E (voltage) in a C.'],
      rlc&&['E5B07|E5B08|E5B11',`X = XL - XC = ${s.XL} - ${s.XC} = ${X} Ω. Angle = arctan(${Math.abs(X)} / ${s.R}) = <b>${dd} degrees</b>${X?`, <b>with the voltage ${wh} the current</b>, because the ${lead?'inductor':'capacitor'} wins`:': the reactances cancel'}.`],
      rlc&&['','Two steps, in order. First the winner: XL bigger means voltage leads, XC bigger means it lags. Then the size, with the arctangent.']]};
  }});
};
