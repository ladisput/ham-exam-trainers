/* x-smith-chart: a live Smith chart. Place an impedance (r circle, x arc, prime center you can reassign), walk along a line at constant SWR, match with a stub, name the parts.
   presets: tab z|line|stub|part, r, x ohms, z0 ohms, l wavelengths, d, s stub position and length, pt out|str|cir|arc|mid */
let XSM=0;
WIDGETS['x-smith-chart']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,cx=150,cy=130,K=116,id='xsm'+(++XSM),rc=(r,k,w,o=1)=>`<circle cx="${cx+K*r/(r+1)}" cy="${cy}" r="${K/(r+1)}" style="fill:none;stroke:${XG.col(k)};stroke-width:${w};opacity:${o}"/>`,xa=(x,k,w)=>`<circle cx="${cx+K}" cy="${cy-K/x}" r="${K/Math.abs(x)}" clip-path="url(#${id})" style="fill:none;stroke:${XG.col(k)};stroke-width:${w}"/>`;
  const gam=(r,x)=>{const d=(r+1)**2+x*x;return[(r*r+x*x-1)/d,2*x/d]},imp=([a,b])=>{const d=(1-a)**2+b*b;return[(1-a*a-b*b)/d,2*b/d]},rot=([a,b],l)=>{const t=-4*Math.PI*l,q=Math.cos(t),s=Math.sin(t);return[a*q-b*s,a*s+b*q]},pt=g=>[cx+K*g[0],cy-K*g[1]];
  const grid=(hr,hx)=>`<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${K}"/></clipPath></defs>`+C(cx,cy,K,'face')+[.2,.5,1,2,5].map(r=>rc(r,hr,hr==='line'?1.1:1.8)).join('')+[.2,.5,1,2,5].map(x=>xa(x,hx,hx==='line'?1.1:1.8)+xa(-x,hx,hx==='line'?1.1:1.8)).join('')+C(cx,cy,K,'none','mute',1.5)+L(cx-K,cy,cx+K,cy,'mute',1.3);
  const nm=(r,x)=>`${fmt(r,3)} ${x<0?'-':'+'} j${fmt(Math.abs(x),3)}`,sw=g=>{const m=Math.min(.985,Math.hypot(...g));return(1+m)/(1-m)};
  lab(el,c,{title:'Walk around the Smith chart',lead:'Every impedance is one point: where a resistance circle crosses a reactance arc. Place one, then slide along the line and watch it circle.',
  tabs:{z:'Place a point',line:'Along a line',stub:'Match with a stub',part:'Name the parts'},D:{r:100,x:50,z0:50,l:0,d:0,s:0,pt:'out'},h:266,
  ui:[{k:'r',t:'Resistance',min:0,max:300,step:5,tab:'z|line',u:v=>v+' Ω'},{k:'x',t:'Reactance',min:-300,max:300,step:5,tab:'z|line',u:v=>(v<0?'-j':'+j')+Math.abs(v)+' Ω'},{k:'z0',opts:{50:'Center = 50 Ω',75:'Center = 75 Ω',300:'Center = 300 Ω'},tab:'z'},{k:'l',t:'Move back along the line',min:0,max:.5,step:.005,tab:'line',u:v=>fmt(v,3)+' wavelength'},
    {k:'d',t:'Stub position, from the antenna',min:0,max:.25,step:.002,tab:'stub',u:v=>fmt(v,2)+' wavelength'},{k:'s',t:'Stub length',min:0,max:.2,step:.002,tab:'stub',u:v=>fmt(v,2)+' wavelength'},{k:'pt',opts:{out:'Outer circle',str:'Straight line',cir:'Circles',arc:'Arcs',mid:'Center'},tab:'part'}],
  draw(s){
    if(s.tab==='part'){
      const p=s.pt;let g=grid(p==='cir'?'blue':'line',p==='arc'?'red':'line');if(p==='out')g+=C(cx,cy,K,'none','red',5);if(p==='str')g+=L(cx-K,cy,cx+K,cy,'blue',5);if(p==='mid')g+=C(cx,cy,7,'ok','card');
      const n={out:['the reactance axis','red'],str:['the resistance axis','blue'],cir:['points of constant resistance','blue'],arc:['points of constant reactance','red'],mid:['the prime center','ok']}[p];g+=T(150,262,n[0],'middle',n[1],13);
      return{g,alt:'Smith chart part: '+n[0],eq:{out:'Outer circle: <em>reactance axis</em>',str:'Straight line: <em>resistance axis</em>',cir:'Full circles: <em>resistance</em>',arc:'Arcs: <em>reactance</em>',mid:'Center: <em>prime center</em>'}[p],say:[
        p==='out'&&['E9G06','In Figure E9-3 every reactance arc ends on the big outer circle, and its values are printed there. So the outer circle is the <b>reactance axis</b>.'],
        p==='str'&&['E9G07','There is only one straight line, left to right through the middle. Along it the reactance is zero, so it reads pure resistance: <b>the resistance axis</b>.'],
        ['E9G02','The coordinates are <b>resistance circles and reactance arcs</b>. No voltage and no current anywhere on it.'],
        p==='mid'&&['','A perfect match lands here: SWR 1:1.'],p==='arc'&&['','Above the line is inductive, below is capacitive.']]};
    }
    if(s.tab==='stub'){
      const g0=gam(2,0),g1=rot(g0,s.d),z1=imp(g1),xs=Math.tan(2*Math.PI*s.s),z2=[z1[0],z1[1]+xs],g2=gam(...z2),v=sw(g2),a=pt(g0),b=pt(g1),e=pt(g2);
      let g=grid('line','line')+rc(1,'ok',2.5)+`<circle cx="${cx}" cy="${cy}" r="${K/3}" style="fill:none;stroke:var(--red);stroke-width:1.5;stroke-dasharray:4 3"/>`+C(...a,4.5,'mute','card')+C(...b,5.5,'blue','card')+(s.s>0?C(...e,6.5,v<1.2?'ok':'red','card'):'')+T(8,14,'antenna: 100 Ω','start','ink',11)+T(292,14,'line: 50 Ω','end','ink',11)+T(150,262,'gray: antenna; blue: at the stub; red: with the stub','middle','ink',11);
      const on=Math.abs(z1[0]-1)<.04;return{g,alt:'Matching with a stub',eq:`SWR <em>${v<1.05?'1:1':fmt(v,2)+':1'}</em>`,ok:v<1.15?`Stub ${fmt(s.d,2)} wavelength back, ${fmt(s.s,2)} long. Matched.`:'',no:v<1.15?'':on?'On the green circle. Now lengthen the stub to slide to the center.':'First move back until the blue point sits on the green circle.',say:[
        ['E9G05','This is the classic job: <b>determine the length and position of an impedance matching stub</b>. Position gets you onto the green circle; length slides you along it to the center.'],['','This stub is in series with the line. A parallel stub works the same way on the chart turned half way round.']]};
    }
    const n=s.tab==='z'?s.z0:50,r=s.r/n,x=s.x/n,g0=gam(r,x),v=sw(g0),a=pt(g0);
    if(s.tab==='z'){
      let g=grid('line','line')+rc(r,'blue',2.5)+(Math.abs(x)>.01?xa(x,'red',2.5):L(cx-K,cy,cx+K,cy,'red',2.5))+C(...a,6.5,'ink','card')+C(cx,cy,3,'ok')+T(6,14,`blue: r = ${fmt(r,3)}`,'start','blue',12)+T(294,14,`red: x = ${fmt(x,3)}`,'end','red',12)+T(150,262,`divide by ${n} Ω`,'middle','ink',12);
      return{g,alt:'Impedance on a Smith chart',eq:`(${s.r} ${x<0?'-':'+'} j${Math.abs(s.x)}) / ${n} = <em>${nm(r,x)}</em>`,say:[
        ['E9G04','The point sits where one blue circle meets one red arc. The two families that make up the chart are <b>resistance and reactance</b>.'],
        ['E9G10','Change only the resistance and the point slides along the red arc. So an arc is a set of <b>points with constant reactance</b>. A circle is constant resistance.'],
        ['E9G08','To normalize the chart you <b>reassign the prime center\'s impedance value</b>. Call the center 50, 75 or 300 ohms and divide everything by it. The point moves; the chart does not.']]};
    }
    const gl=rot(g0,s.l),z=imp(gl),b=pt(gl),m=Math.hypot(...g0)*K,big=z[0]>40||Math.abs(z[1])>40;let arc='';for(let i=0;i<=60;i++){const p=pt(rot(g0,s.l*i/60));arc+=(i?'L':'M')+p.map(q=>q.toFixed(1)).join(' ')}
    let g=grid('line','line')+`<circle cx="${cx}" cy="${cy}" r="${m}" style="fill:none;stroke:var(--ok);stroke-width:1.8;stroke-dasharray:4 3"/>`+(s.l>0?P(arc,'red',3):'')+C(...a,5,'mute','card')+C(...b,6.5,'red','card');
    for(let i=0;i<10;i++){const t=Math.PI-i*2*Math.PI/10,q=[cx+K*Math.cos(t),cy-K*Math.sin(t)],o=[cx+(K+5)*Math.cos(t),cy-(K+5)*Math.sin(t)];g+=L(...q,...o,'ink',1.5)}g+=T(6,14,'gray: antenna','start','ink',12)+T(294,14,'red: here','end','red',12)+T(150,262,'green: constant SWR; each tick is 0.05 wavelength','middle','ink',11);
    return{g,alt:'Moving along a line on a Smith chart',eq:{_:big?'Here: a very high impedance':`Here: <em>${fmt(z[0]*50,3)} ${z[1]<0?'-':'+'} j${fmt(Math.abs(z[1]*50),3)} Ω</em>`,E9G03:`SWR <em>${fmt(v,3)}:1</em> all along the line`,E9G09:'The green one: <em>constant SWR</em>'},say:[
      ['E9G01','Slide back along the line and read a new impedance at every step. That is what the chart calculates: <b>impedance along transmission lines</b>. It knows nothing about patterns or propagation.'],
      ['E9G03',`Both numbers come off the same picture: <b>impedance and SWR values in transmission lines</b>. The size of the green circle is the SWR, ${fmt(v,3)}:1 here.`],
      ['E9G09','The third family often added for matching work is <b>constant-SWR circles</b>, centered on the prime center. Moving along a lossless line keeps you on one.'],
      ['E9G11','The scale round the rim reads <b>fractions of transmission line electrical wavelength</b>. Once around is only half a wavelength, because everything on a line repeats every half wave.']]};
  }});
};
