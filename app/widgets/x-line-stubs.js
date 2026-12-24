/* x-line-stubs: a line shorted or open at the far end; slide its length, see the standing wave, the input impedance and the part it acts like.
   presets: end short|open, l wavelengths */
WIDGETS['x-line-stubs']=(el,c)=>{
  const{T,L,R,C,P,plot,A,ind,cap}=XG;
  lab(el,c,{title:'What does the generator see?',lead:'Short the far end or leave it open, then change the length. The same wire turns from a short into a coil, an open or a capacitor.',
  D:{end:'short',l:.06},h:226,ui:[{k:'end',opts:{short:'Shorted at the far end',open:'Open at the far end'}},{k:'l',t:'Line length',min:.005,max:.5,step:.005,u:v=>({.125:'1/8 ',.25:'1/4 ',.375:'3/8 ',.5:'1/2 '})[v]?({.125:'1/8 wavelength',.25:'1/4 wavelength',.375:'3/8 wavelength',.5:'1/2 wavelength'})[v]:fmt(v,2)+' wavelength'}],
  draw(s){
    const sh=s.end==='short',a=2*Math.PI*s.l,X=sh?50*Math.tan(a):-50/Math.tan(a),big=Math.abs(X)>1000,sm=Math.abs(X)<4,kind=big?'open':sm?'short':X>0?'L':'C',x1=270,x0=270-s.l*400,V=x=>{const q=2*Math.PI*(x1-x)/400;return Math.abs(sh?Math.sin(q):Math.cos(q))};
    let g=P(plot(x=>62-40*V(x),x0,x1),'red')+L(x0,64,x1,64,'ink',2.5)+L(x0,78,x1,78,'ink',2.5)+(sh?L(x1,64,x1,78,'ink',4):C(x1,64,3,'card','ink')+C(x1,78,3,'card','ink'))+C(x0-12,71,10,'card','ink')+T(x0-12,75,'~','middle','ink',14)+T(284,96,sh?'shorted end':'open end','end','ink',12)+T(284,14,'red: voltage along the line','end','red',11);
    const Y=v=>160-Math.max(-34,Math.min(34,v*.17)),f=q=>sh?50*Math.tan(2*Math.PI*q):-50/Math.tan(2*Math.PI*q),px=q=>120+q*320;let d='',pen=0,last=0;g+=R(120,122,160,76,'face',3,1,'line',1)+L(120,160,280,160,'line',1);
    for(let i=1;i<200;i++){const q=i/400,v=f(q);if(Math.abs(v)>215||(pen&&Math.sign(v)!==Math.sign(last)&&Math.abs(v)>60)){pen=0;continue}d+=(pen?'L':'M')+px(q).toFixed(1)+' '+Y(v).toFixed(1);pen=1;last=v}
    g+=P(d,'blue',2)+L(px(.25),122,px(.25),198,'mute',1,'3 3')+C(px(s.l),Y(X),5.5,'red','card')+T(276,134,'coil','end','mute',10)+T(276,194,'capacitor','end','mute',10)+[['1/8',.125],['1/4',.25],['3/8',.375],['1/2',.5]].map(([t,q])=>T(px(q),212,t)).join('');
    g+=T(60,124,'acts like','middle','mute',11);g+=kind==='L'?ind(60,150,60,0,'blue')+T(60,184,'an inductor','middle','blue',13):kind==='C'?cap(60,150,60,0,'blue')+T(60,184,'a capacitor','middle','blue',13):kind==='open'?L(30,150,50,150,'blue',2)+L(70,150,90,150,'blue',2)+C(50,150,3,'card','blue')+C(70,150,3,'card','blue')+T(60,184,'an open circuit','middle','blue',13):L(30,150,90,150,'blue',3)+T(60,184,'a short circuit','middle','blue',13);
    const at=q=>Math.abs(s.l-q)<.0026,z=big?'very high':sm?'very low':`${X>0?'+':'-'}j${fmt(Math.abs(X),3)} Ω`;
    return{g,alt:`${s.l} wavelength line, ${s.end}`,eq:big?'<em>Very high impedance</em>':sm?'<em>Very low impedance</em>':X>0?`+j${fmt(X,3)} Ω: <em>inductive</em>`:`-j${fmt(-X,3)} Ω: <em>capacitive</em>`,say:[
      sh&&at(.5)&&['E9F04','A half-wave line repeats whatever is at the far end. Shorted there, so the generator sees a <b>very low impedance</b>.'],
      sh&&at(.25)&&['E9F09','A quarter-wave line flips the far end over. Shorted there means a <b>very high impedance</b> here: no voltage at the short, full voltage at the generator.'],
      sh&&at(.125)&&['E9F10','Shorted and shorter than a quarter wave: <b>an inductive reactance</b>. Think of the loop of wire from one side round to the other: one turn of a coil.'],
      !sh&&at(.125)&&['E9F11','Open and shorter than a quarter wave: <b>a capacitive reactance</b>. Two wires side by side that never touch are the plates of a capacitor.'],
      !sh&&at(.25)&&['E9F12','A quarter-wave line flips the far end over. Open there means a <b>very low impedance</b> here.'],
      ['','1/4 wave inverts, 1/2 wave repeats. In between, start from the end: a short grows into a coil, an open grows into a capacitor.']]};
  }});
};
