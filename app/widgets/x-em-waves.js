/* x-em-waves: a wave in 3D (electric and magnetic fields, linear to circular), the same wave entering a denser medium,
   the ionosphere's two-way split, and a ground wave with vertical or horizontal polarization.
   presets: tab wave|slow|split|gnd, p = second field component 0-100 %, t = time 0-360 degrees, n = index of refraction, dep 0-100, pol v|h, d miles */
WIDGETS['x-em-waves']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,rad=Math.PI/180;
  lab(el,c,{title:'Watch a wave go by',lead:'Red is the electric field, blue is the magnetic field. Slide the wave from linear to circular, then let time run.',
  tabs:{wave:'The wave',slow:'Slow it down',split:'Ionosphere',gnd:'Ground wave'},D:{p:0,t:40,n:1.5,dep:60,pol:'v',d:20},h:s=>s.tab==='wave'?220:172,
  ui:[{k:'p',t:'Polarization',min:0,max:100,tab:'wave',u:v=>v===0?'linear':v===100?'circular':'elliptical'},{k:'t',t:'Time',min:0,max:360,step:5,tab:'wave',u:v=>fmt(v/360,2)+' of a cycle'},
    {k:'n',t:'Index of refraction',min:1,max:3,step:.05,tab:'slow',u:v=>fmt(v,3)},{k:'dep',t:'Distance traveled in the ionosphere',min:0,max:100,tab:'split',u:v=>v+'%'},
    {k:'pol',opts:{v:'Vertical',h:'Horizontal'},tab:'gnd'},{k:'d',t:'Distance along the ground',min:1,max:50,tab:'gnd',u:v=>v+' miles'}],
  draw(s){
    if(s.tab==='wave'){
      const p=s.p/100,X=u=>24+u*212,y0=62,px=(u,v,h)=>[X(u)-h*.34,y0-v+h*.32],F=u=>{const a=(u*720-s.t)*rad;return[40*Math.cos(a),40*p*Math.sin(a)]};
      let e='',m='';for(let i=0;i<=44;i++){const u=i/44,[v,h]=F(u),a=px(u,v,h),b=px(u,-h,v);e+=L(X(u),y0,a[0],a[1],'red',1.3);m+=L(X(u),y0,b[0],b[1],'blue',1.1)}
      const pt=f=>Array.from({length:121},(_,i)=>f(i/120)).map((q,i)=>(i?'L':'M')+q.map(z=>z.toFixed(1)).join(' ')).join('');
      let g=m+P(pt(u=>{const[v,h]=F(u);return px(u,-h,v)}),'blue',1.5)+e+P(pt(u=>{const[v,h]=F(u);return px(u,v,h)}),'red',2)+A(16,y0,284,y0,'ink',2)+T(286,50,'travel','end','ink',12);
      const cx=70,cy=168,[v,h]=F(1);
      g+=C(cx,cy,46,'face','line',1)+`<ellipse cx="${cx}" cy="${cy}" rx="${Math.max(.5,40*p)}" ry="40" style="fill:none;stroke:var(--red);stroke-width:1.2;stroke-dasharray:3 3"/>`+A(cx,cy,cx-h,cy-v,'red',3)+A(cx,cy,cx-v,cy+h,'blue',2.5);
      g+=T(128,140,'Looking straight at the wave','start','ink',12)+T(128,158,'red: electric field','start','red',12)+T(128,174,'blue: magnetic field','start','blue',12)+T(128,194,'the arrows are always square','start')+T(128,208,'to each other','start');
      return{g,alt:'Electric and magnetic fields at right angles, both across the direction of travel',eq:{_:p===0?'<em>Linear</em>: the field stays in one line':p===1?'<em>Circular</em>: both fields rotate':'<em>Elliptical</em>: rotating, but squashed',E3A04:'Travel is <em>across both fields</em>',E3A05:'E and H: <em>at right angles</em>'},say:[
        ['E3A04','Follow the black arrow. The wave <b>travels at a right angle to the electric and magnetic fields</b>, both of them, whatever their phase.'],
        ['E3A05','Compare the red and blue arrows in the circle. The two <b>fields are at right angles</b> to each other. They peak together, so they are not 90 degrees out of <i>phase</i>.'],
        p>.99&&['E3A14','Circular polarization means <b>waves with rotating electric and magnetic fields</b>. Move the time slider: the arrows turn like clock hands. Nothing is bent into a circle.'],
        p<=.99&&['','Slide polarization all the way over, then move time. The arrows stop swinging and start turning.']]};
    }
    if(s.tab==='slow'){
      const w=2*Math.PI/44,f=x=>70-34*Math.sin(x<130?(x-130)*w:(x-130)*w*s.n);
      return{g:R(130,14,156,112,'blue',0,Math.min(.45,.06+.16*(s.n-1)))+R(14,14,272,112,'none',3,1,'line',1)+P(plot(f,14,286,400),'red')+L(130,14,130,126,'ink',1.5)+T(72,28,'air, index 1')+T(208,28,`medium, index ${fmt(s.n,3)}`)+T(72,144,'300 million m/s','middle','ink',12)+T(208,144,`${fmt(300/s.n,3)} million m/s`,'middle','ink',12)+T(150,163,'same frequency, so a slower wave is a shorter one'),
        eq:`Speed = c / ${fmt(s.n,3)} = <em>${fmt(100/s.n,3)}%</em> of light speed`,say:[
        ['E3A10','The medium\'s <b>index of refraction</b> sets the speed: divide the speed of light by it. Raise the index and the wave crowds up because it is moving slower.'],['','Resistance and reactance belong to circuits, not to a wave\'s speed.']]};
    }
    if(s.tab==='split'){
      const D=s.dep/100,o=u=>[90+150*u,96-62*u+14*u*u],x=u=>[90+150*u,96-34*u+30*u*u];
      const ell=([a,b],cl,dir)=>`<g transform="translate(${a} ${b}) rotate(${dir*25})"><ellipse rx="8" ry="15" style="fill:none;stroke:var(--${cl});stroke-width:2"/>`+P(`M${-3*dir} -19 L${3*dir} -15 L${-3*dir} -11`,cl,2)+'</g>';
      const path=f=>Array.from({length:31},(_,i)=>f(D*i/30));
      let g=R(90,14,196,120,'tint',0)+T(188,152,'ionosphere')+A(16,126,90,96,'ink',2.5)+T(18,152,'one signal in','start','ink',12);
      if(D>.02){g+=P('M'+path(o).map(q=>q.join(' ')).join('L'),'red')+P('M'+path(x).map(q=>q.join(' ')).join('L'),'blue');}
      if(D>.3){g+=ell(o(D),'red',1)+ell(x(D),'blue',-1)}
      if(D>.5)g+=T(110,36,'ordinary','start','red',12)+T(130,126,'extraordinary','start','blue',12);
      return{g,eq:D>.3?'One signal in, <em>two waves</em> out':'One wave, just going in',say:[
        ['E3B04','The ionosphere splits a signal in two: the ordinary and extraordinary waves are <b>independently propagating, elliptically polarized waves created in the ionosphere</b>. They turn opposite ways and take slightly different paths.'],
        ['','"Extraordinary" does not mean rare or long-distance. Every signal that enters makes both.']]};
    }
    const v=s.pol==='v',st=v?Math.exp(-s.d/45):Math.exp(-s.d/1.6),X=d=>50+226*d/50;
    let g=R(14,112,272,24,'#b48a5a',0,.35)+L(14,112,286,112,'ink',2)+L(40,112,40,50,'ink',3)+T(40,42,'transmitter','middle','ink');
    for(let i=0;i<14;i++){const x=58+i*16.5,k=v?Math.exp(-(x-50)/203):Math.exp(-(x-50)/7.2),h=44*k;if(h>2)g+=v?L(x,106,x,106-h,'red',2.5):L(x-5,98,x+5,98,'red',Math.max(.6,3*k))}
    g+=A(X(s.d),152,X(s.d),118,'blue',2)+T(Math.min(262,Math.max(46,X(s.d))),166,s.d+' mi','middle','blue',12)+T(286,26,`field left: ${st<.01?'almost none':fmt(st*100,2)+'%'}`,'end','ink',13);
    return{g,eq:v?'<em>Vertical</em>: the ground wave keeps going':'Horizontal: shorted out by the ground',ok:v?'Supported.':'',no:v?'':'The field lies flat along the ground, and the ground shorts it out.',say:[
      ['E3B13','Ground wave supports <b>vertical</b> polarization. A vertical field stands on the ground and slides along it. A horizontal one lies in the conductor and is shorted out.'],['','The numbers here are an illustration; real distance depends on the soil and the frequency.']]};
  }});
};
