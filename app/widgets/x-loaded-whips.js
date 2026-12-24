/* x-loaded-whips: an 8 ft whip below its resonant frequency with a loading coil you move, coil Q and a top hat; radiation resistance, efficiency and bandwidth worked live.
   presets: f MHz, p coil height %, Q coil reactance/resistance, hat, coil */
WIDGETS['x-loaded-whips']=(el,c)=>{
  const{T,L,R,C,P,plot,A,ind}=XG,Z0=350,Rg=5;
  const W=(f,p,Q,hat,coil)=>{const th=Math.min(1.5706,2*Math.PI*f*2.44/299.8*1.03),full=36.5*((1-Math.cos(th))/Math.sin(th))**2,k=coil?(hat?.92:(1+p)/2)/.5:hat?1.84:1,Rr=Math.min(36.5,full*(1+(k*k-1)*Math.max(0,Math.cos(th)))),Xa=Z0/Math.tan(th)/(hat?3:1),XL=coil?Xa/(hat?1:1-p):0,Rc=XL/Q,Rt=Rr+Rc+Rg;return{th,Rr,Xa,XL,Rc,Rt,eff:Rr/Rt,bw:coil?f*1000*Rt/Math.max(60,XL+Xa)*1.0:0}};
  lab(el,c,{title:'Load the short whip',lead:'An 8 ft whip is a full quarter wave near 30 MHz. Tune lower and it gets electrically short. Now make it work: move the coil, improve it, add a hat.',
  D:{f:7,p:0,Q:200,coil:true,hat:false},h:216,ui:[{k:'f',t:'Frequency',min:3.5,max:29,log:1,u:v=>fmt(v,3)+' MHz'},{k:'coil',tog:'Loading coil'},{k:'p',t:'Coil position',min:0,max:80,step:5,tab:s=>s.coil&&!s.hat,u:v=>v===0?'at the base':v+'% of the way up'},{k:'Q',t:'Coil reactance / resistance',min:50,max:600,step:10,tab:s=>s.coil,u:v=>v},{k:'hat',tog:'Top loading (capacitance hat)'}],
  draw(s){
    const p=s.hat?0:s.p/100,w=W(s.f,p,s.Q,s.hat,s.coil),x=70,b=176,H=140,y=q=>b-H*q;
    let d=`M${x} ${b}`;for(let i=0;i<=40;i++){const q=i/40,I=s.hat?1-.16*q:s.coil&&p>0?(q<=p?1-.05*q:(1-.05*p)*(1-q)/(1-p)):1-q;d+=` L${(x+34*I).toFixed(1)} ${y(q).toFixed(1)}`}
    let g=P(d+` L${x} ${y(1)} Z`,'red',1.2,'','badbg')+L(x,b,x,y(1),'ink',4)+L(20,b,140,b,'#b48a5a',4);if(s.coil){const cy=Math.min(b-14,y(p));g+=R(x-6,cy-12,12,24,'card',0)+ind(x,cy,30,1,'blue')+T(x-14,cy+4,'coil','end','blue',12)}
    if(s.hat)g+=L(x-28,y(1),x+28,y(1),'ink',3.5)+T(x+34,y(1)+4,'hat','start','ink',12);g+=T(x+10,b+18,'pink: current along the whip','middle','red',11);
    const rows=[['radiation resistance',w.Rr/36.5,fmt(w.Rr,2)+' Ω','red'],['coil loss',Math.min(1,w.Rc/36.5),s.coil?fmt(w.Rc,2)+' Ω':'none','mute'],['efficiency',w.eff,fmt(w.eff*100,2)+'%','ok']];
    rows.forEach(([t,v,u,k],i)=>{const Y=22+i*42;g+=T(150,Y,t,'start','ink',11)+R(150,Y+6,142,13,'line',2)+R(150,Y+6,Math.max(1,142*v),13,k,2)+T(292,Y,u,'end','ink',11)});
    const res=Math.abs(w.th-1.5706)<.03;g+=T(156,152,'whip alone','start','ink',12)+T(286,152,res?'resonant':`-j${fmt(w.Xa,2)} Ω`,'end','blue',12)+T(156,170,'coil adds','start','ink',12)+T(286,170,s.coil?`+j${fmt(w.XL,2)} Ω`:'nothing','end','blue',12)+T(156,190,s.coil||res?'resonant':'not resonant','start',s.coil||res?'ok':'red',13)+T(150,211,`ground loss held at ${Rg} Ω; numbers are estimates`,'middle','mute',10);
    const best=[0,10,20,30,40,50,60,70,80].reduce((a,q)=>W(s.f,q/100,s.Q,false,true).eff>W(s.f,a/100,s.Q,false,true).eff?q:a,0),fullBw=s.f*1000*41.5/275,base=W(s.f,0,s.Q,false,true);
    return{g,alt:'Loaded whip',eq:{_:s.coil||res?`<em>${fmt(w.eff*100,2)}%</em> efficient at ${fmt(s.f,3)} MHz`:'Not resonant: it looks like a <em>capacitor</em>',E9D06:`About ${fmt(w.bw,2)} kHz wide; full size, ${fmt(fullBw,2)} kHz`,E9D10:`Radiation resistance: <em>${fmt(w.Rr,2)} Ω</em>, down from 36`,E9D09:`-j${fmt(w.Xa,2)} + j${fmt(w.XL,2)}: <em>cancelled</em>`},say:[
      ['E9D09','A short whip looks like a small capacitor. The coil is there <b>to resonate the antenna by cancelling the capacitive reactance</b>. It does not lower losses; it adds some.'],
      ['E9D10','Below its resonant frequency the whip is a smaller and smaller piece of a wavelength, so its <b>radiation resistance decreases</b>. Slide the frequency down and watch the red bar vanish.'],
      s.coil&&['E9D03',`Current is strong below the coil and tapers off above it. Higher up means more current in the whip, but also a bigger, lossier coil. The best trade is <b>near the center of the vertical radiator</b>; here the peak is at ${best}%.`],
      s.coil&&['E9D04','The coil needs a fixed reactance. A high ratio of reactance to resistance means less loss resistance for the same job: <b>to maximize efficiency</b>.'],
      s.coil&&['E9D06','A loaded short antenna stores a lot of energy and radiates little, so it is sharply tuned: its <b>SWR bandwidth is decreased</b>, wherever the coil sits.'],
      s.hat&&['E9D07',`A hat gives the current somewhere to go at the top, so it stays strong all the way up, and the coil shrinks. The advantage is <b>improved radiation efficiency</b>: ${fmt(w.eff*100,2)}% here against ${fmt(base.eff*100,2)}% with only a base coil.`]]};
  }});
};
