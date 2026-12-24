/* x-phased-verticals: two quarter-wave verticals seen from above, spacing and phase sliders, live pattern.
   presets: sp spacing in wavelengths, ph phase degrees */
WIDGETS['x-phased-verticals']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,rad=Math.PI/180;
  lab(el,c,{title:'Steer it with a delay',lead:'Two identical verticals, seen from above. Change how far apart they stand and how late the second one is fed.',
  D:{sp:.5,ph:45},h:244,ui:[{k:'sp',t:'Spacing',min:.125,max:1,step:.125,u:v=>({.25:'1/4',.5:'1/2',.75:'3/4',.125:'1/8',.375:'3/8',.625:'5/8',.875:'7/8',1:'1'})[v]+' wavelength'},{k:'ph',t:'Phase of the second antenna',min:0,max:180,step:15,u:v=>v?v+'° behind':'in phase'}],
  draw(s){
    const F=a=>Math.abs(Math.cos((2*Math.PI*s.sp*Math.cos(a*rad)-s.ph*rad)/2)),cx=150,cy=112,K=92,o=[];for(let a=0;a<360;a+=2)o.push(F(a));const m=Math.max(...o);
    let g=C(cx,cy,K,'face','line',1)+L(40,cy,260,cy,'mute',1.2,'4 4')+P(o.map((v,i)=>(i?'L':'M')+(cx+K*v/m*Math.cos(i*2*rad)).toFixed(1)+' '+(cy-K*v/m*Math.sin(i*2*rad)).toFixed(1)).join('')+'Z','red',2.5,'','badbg');
    const q=s.sp*42;g+=C(cx-q,cy,6,'ink','card')+C(cx+q,cy,6,'blue','card')+T(cx-q,cy+20,'1','middle','ink',12)+T(cx+q,cy+20,'2','middle','blue',12)+T(263,cy+4,'axis','start')+T(150,14,'broadside')+T(150,222,'broadside')+T(150,239,'relative strength in each direction');
    const f0=F(0)/m,f1=F(180)/m,b=F(90)/m,ax=Math.min(f0,f1);
    const kind=s.sp===.5&&s.ph===0?'bs':s.sp===.5&&s.ph===180?'ef':s.sp===.25&&s.ph===90?'cd':Math.abs(f0-f1)>.75?'one':ax<.2&&b>.9?'bs':b<.2&&ax>.9?'ef':Math.min(...o)/m>.7?'om':'';
    const nm={bs:'<em>Figure-eight, broadside</em>',ef:'<em>Figure-eight along the axis</em>',cd:'<em>Cardioid</em>: one direction',one:'Mostly one direction',om:'Close to omni-directional','':'Something in between'}[kind];
    return{g,alt:'Pattern of two phased verticals',eq:{_:nm,E9E11:'Phasing <em>controls the pattern</em>'},say:[
      kind==='ef'&&['E9C01','1/2 wavelength apart, 180 degrees out of phase. Along the line, half a wave of travel undoes the half-cycle delay, so the two add: <b>a figure-eight oriented along the axis of the array</b>. Broadside they arrive together but opposite, and cancel.'],
      kind==='cd'&&['E9C02','1/4 wavelength apart, 90 degrees out of phase. One way the delay and the travel cancel out and the signals add; the other way they pile up to 180 degrees and vanish. The heart shape is a <b>cardioid</b>.'],
      kind==='bs'&&['E9C03','1/2 wavelength apart, in phase. Broadside, both are the same distance away and add. Along the line, one is half a wave late and cancels: <b>a figure-eight broadside to the axis of the array</b>.'],
      ['E9E11','That is why an array has several driven elements connected through phasing lines: <b>to control the antenna\'s radiation pattern</b>. No tower rotates; only the delay changes.'],
      !kind&&['','Find the three exam patterns: 1/2 wave in phase, 1/2 wave at 180°, 1/4 wave at 90°.']]};
  }});
};
