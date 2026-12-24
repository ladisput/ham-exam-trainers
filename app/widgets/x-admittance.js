/* x-admittance: an impedance arrow and its admittance arrow side by side. presets: m = magnitude in ohms, a = angle in degrees */
WIDGETS['x-admittance']=(el,c)=>{
  const{T,L,R,C,P,A}=XG;
  lab(el,c,{title:'Flip it over',lead:'Left: impedance. Right: the same circuit as admittance. Make one longer and the other shrinks; tilt one up and the other tilts down.',
  D:{m:50,a:30},h:190,
  ui:[{k:'m',t:'Impedance magnitude',min:20,max:100,step:5,u:v=>v+' Ω'},{k:'a',t:'Impedance angle',min:-90,max:90,step:5,u:v=>v+'°'}],
  draw(s){
    const t=s.a*Math.PI/180,Y=1000/s.m,z=s.m/100*78,y=Y/50*78,rx=s.m*Math.cos(t),x=s.m*Math.sin(t),G=Y*Math.cos(t),B=-Y*Math.sin(t),n=v=>fmt(Math.abs(v)<.05?0:v,3);
    const ax=(o,l,h,v)=>L(o,92,o+96,92,'line',1.5)+L(o,10,o,174,'line',1.5)+T(o+98,106,h,'end','mute',11)+T(o+5,18,v,'start','mute',11)+T(o+48,188,l,'middle','ink',12);
    const ar=(o,l,q,k)=>{const X=o+l*Math.cos(q),W=92-l*Math.sin(q);return L(X,92,X,W,k,1.5,'4 3')+L(o,W,X,W,k,1.5,'4 3')+A(o,92,X,W,k,3.5)};
    return{g:ax(30,'Impedance Z','R','X')+ax(180,'Admittance Y = 1/Z','G','B')+ar(30,z,t,'blue')+ar(180,y,-t,'red'),
      eq:{_:`${s.m} Ω at ${s.a}° → <em>${n(Y)} mS at ${-s.a||0}°</em>`,E5B02:'Susceptance = <em>B</em>',E5B05:`B = 1 / ${s.m} Ω = <em>${n(Y)} mS</em>`},say:[
      ['E5B03',`In polar form, <b>take the reciprocal of the magnitude and change the sign of the angle</b>: 1 / ${s.m} Ω = ${n(Y)} millisiemens, and ${s.a}° becomes ${-s.a||0}°.`],
      ['E5B12','Admittance (Y) is <b>the inverse of impedance</b>: how easily current flows instead of how hard it is.'],
      ['E5B02|E5B06',`Impedance is R and X. Admittance is G (conductance) and <b>B, susceptance: the imaginary part of admittance</b>, the up-and-down part of the red arrow. Here Z = ${n(rx)} ${x<0?'-':'+'} j${n(Math.abs(x))} Ω and Y = ${n(G)} ${B<0?'-':'+'} j${n(Math.abs(B))} mS.`],
      Math.abs(s.a)===90?['E5B05','This is pure reactance. Turned into susceptance, its magnitude <b>is replaced by its reciprocal</b>.']:['','Set the angle to 90° or -90° for pure reactance.']]};
  }});
};
