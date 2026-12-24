/* x-reactive-power: voltage, current and power over time for R in series with X. presets: R, X ohms, I amps RMS */
WIDGETS['x-reactive-power']=(el,c)=>{
  const{T,L,R,C,P,plot}=XG;
  lab(el,c,{title:'Where does the power go?',lead:'Blue shading is power used up. Red shading is power handed back to the source. Take the resistance away and watch them balance.',
  D:{R:100,X:0,I:1},h:206,
  ui:[{k:'R',t:'Resistance',min:0,max:200,step:10,u:v=>v+' Ω'},{k:'X',t:'Inductive reactance',min:0,max:200,step:10,u:v=>v+' Ω'},{k:'I',t:'Current',min:.5,max:2,step:.5,u:v=>v+' A'}],
  draw(s){
    const Z=Math.hypot(s.R,s.X),a=s.R||s.X?Math.atan2(s.X,s.R):0,w=2*Math.PI/136,Pr=s.I**2*s.R,Q=s.I**2*s.X,S=s.I**2*Z,none=Z===0;
    const v=x=>none?0:Math.cos((x-14)*w+a),i=x=>Math.cos((x-14)*w),m=140,pw=x=>none?0:v(x)*i(x)*Math.min(1,.75+S/3000)*56,cl=(x,up)=>m-(up?Math.max(0,pw(x)):Math.min(0,pw(x)));
    let g=R(14,8,272,66,'face',4,1,'line',1)+L(14,41,286,41,'line',1)+P(plot(x=>41-28*v(x),14,286),'blue')+P(plot(x=>41-22*i(x),14,286),'red')+T(14,88,'blue: voltage','start','blue')+T(100,88,'red: current','start','red')+T(286,88,`${fmt(a*180/Math.PI,3)}° apart`,'end','ink',12);
    g+=P(plot(x=>cl(x,1),14,286)+` L286 ${m} L14 ${m} Z`,'blue',1,'','blue',.45)+P(plot(x=>cl(x,0),14,286)+` L286 ${m} L14 ${m} Z`,'red',1,'','red',.45)+L(14,m,286,m,'ink',1.5)+T(14,204,'power at each instant: used (above), given back (below)','start');
    return{g,eq:{_:s.R?`${fmt(Pr,3)} W real, ${fmt(Q,3)} VAR reactive`:`<em>0 W</em> real power`,E5D11:`I² x R = <em>${fmt(Pr,3)} watts</em>`},say:[
      ['E5D11',`Only the resistor uses power: P = I² x R = ${s.I}² x ${s.R} = <b>${fmt(Pr,3)} watts</b>. The ${s.X}-ohm reactance adds nothing.`],
      ['E5D03',`For purely reactive power, current and voltage <b>are 90 degrees out of phase</b>.${s.R?' Set R to 0 to see it.':' Half of each swing is above the line and half below, so it averages to zero.'}`],
      ['E5D12','Reactive power is <b>wattless, nonproductive power</b>: it sloshes back and forth and does no work.'],
      ['E5D09','In ideal inductors and capacitors, <b>energy is stored in magnetic or electric fields, but power is not dissipated</b>. It comes back every half cycle.']]};
  }});
};
