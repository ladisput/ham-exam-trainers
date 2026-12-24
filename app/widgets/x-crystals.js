/* x-crystals: piezoelectric effect both ways, equivalent circuit with its reactance, load capacitance, crystal lattice filter.
   Example crystal: 10 MHz, motional C 0.02 pF, holder C 5 pF, specified load 20 pF.
   presets: tab pz|eqc|ld|fl, way sq|v, x -100..100, part all|ser|sh, f kHz above 9980, cl pF, n crystals */
WIDGETS['x-crystals']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res,ind,cap}=XG;
  lab(el,c,{title:'Squeeze a crystal',lead:'Quartz turns force into voltage and voltage into movement. That makes it a superb tuned circuit.',
  tabs:{pz:'Piezo effect',eqc:'Equivalent circuit',ld:'Load capacitance',fl:'Filter'},D:{way:'sq',x:0,part:'all',f:10,cl:40,n:2},h:s=>({pz:150,eqc:226,ld:130,fl:160})[s.tab],
  ui:[{k:'way',opts:{sq:'Press on it',v:'Apply a voltage'},tab:'pz'},{k:'x',t:'Amount',min:-100,max:100,step:5,tab:'pz',u:(v,s)=>s.way==='sq'?(v>0?'squeeze ':v<0?'stretch ':'')+Math.abs(v)+'%':v+' V'},
    {k:'part',opts:{all:'Whole crystal',ser:'The quartz itself',sh:'Electrodes'},tab:'eqc'},{k:'f',t:'Frequency',min:0,max:60,step:.5,tab:'eqc',u:v=>(9.98+v/1000).toFixed(4)+' MHz'},
    {k:'cl',t:'Parallel capacitance across the crystal',min:5,max:60,step:1,tab:'ld',u:v=>v+' pF'},{k:'n',t:'Crystals in the filter',min:1,max:8,step:1,tab:'fl',u:v=>v}],
  draw(s){
    if(s.tab==='pz'){
      const q=s.x/100,sq=s.way==='sq',h=64-18*q,w=110+16*q,y=74-h/2,x=110-w/2;let g=R(x,y,w,h,'tint',3,1,'ink',2)+R(x,y-6,w,6,'mute')+R(x,y+h,w,6,'mute')+T(110,78,'quartz','middle','ink',14);
      if(sq&&q)g+=q>0?A(110,8,110,y-9,'red',3)+A(110,142,110,y+h+9,'red',3):A(110,y-9,110,8,'red',3)+A(110,y+h+9,110,142,'red',3);
      g+=P(`M${x+w} ${y-3} H232 V48 M${x+w} ${y+h+3} H232 V100`,sq?'blue':'red',2)+C(232,74,26,'card',sq?'blue':'red',2.5)+T(232,79,(q>0?'+':'')+Math.round(s.x*(sq?.5:1))+' V','middle',sq?'blue':'red',14)+T(232,136,sq?'voltmeter':'battery');
      return{g,alt:'Quartz slab with electrodes',eq:sq?(q?'Force in, <em>voltage out</em>':'Press on it'):(q?'Voltage in, <em>it flexes</em>':'Apply a voltage'),say:[
        ['E6D01','Piezoelectricity is <b>a characteristic of materials that generate a voltage when stressed and that flex when a voltage is applied</b>. It works in both directions.'],
        ['E6D03','One side of the effect: <b>mechanical deformation of material due to the application of a voltage</b>. Voltage, not a magnetic field and not light.']]};
    }
    if(s.tab==='eqc'){
      const se=s.part!=='sh',sh=s.part!=='ser',f=9.98+s.f/1000,X0=6.28*5e-6,cm=.02,fs=10,xs=f=>{const w=2*Math.PI*f;return 1e6/(w*cm)*((f/fs)**2-1)},xp=f=>-1e6/(2*Math.PI*f*5),xt=f=>{const a=xs(f),b=xp(f);return s.part==='ser'?a:s.part==='sh'?b:a*b/(a+b)};
      const Y=v=>166-Math.max(-42,Math.min(42,v/160)),X=f=>40+(f-9.98)*4000,v=xt(f);
      let g=L(24,50,54,50,'ink',2)+L(246,50,276,50,'ink',2)+P('M54 50 V22 H76 M224 22 H246 V50',se?'blue':'line',2.5)+res(96,22,40,0,se?'blue':'line')+ind(150,22,40,0,se?'blue':'line')+cap(204,22,40,0,se?'blue':'line')+L(116,22,130,22,se?'blue':'line',2.5)+L(170,22,184,22,se?'blue':'line',2.5)+P('M54 50 V80 H130 M170 80 H246 V50',sh?'red':'line',2.5)+cap(150,80,40,0,sh?'red':'line');
      g+=T(150,46,'series RLC: the quartz','middle',se?'blue':'mute',12)+T(150,104,'shunt C: electrodes and stray','middle',sh?'red':'mute',12);
      let d='',pv=null;for(let i=0;i<=480;i++){const ff=9.98+i*.06/480,q=xt(ff);if(pv===null||Math.abs(q-pv)>9e3)d+='M';else d+='L';d+=X(ff).toFixed(1)+' '+Y(q).toFixed(1);pv=q}
      g+=R(40,122,240,88,'face',3,1,'line',1)+L(40,166,280,166,'mute',1)+P(d,'ink',2)+C(X(f),Y(v),5,'red','card')+T(36,134,'coil','end','mute',10)+T(36,206,'cap','end','mute',10)+T(120,222,'10.000')+T(200,222,'10.020')+T(278,222,'MHz','end');
      return{g,alt:'Crystal equivalent circuit and its reactance',eq:{_:Math.abs(v)<700?'Series resonance: <em>low impedance</em>':Math.abs(v)>6000?'Parallel resonance: <em>high impedance</em>':v>0?'Looks like a <em>coil</em>':'Looks like a <em>capacitor</em>',E6D02:'Two paths <em>side by side</em>'},say:[
        ['E6D02','A quartz crystal\'s equivalent circuit is <b>series RLC in parallel with a shunt C representing electrode and stray capacitance</b>. The vibrating quartz is the RLC; its metal plates are the extra capacitor.'],['','Slide the frequency: because of that shunt C the crystal has two resonances, very close together.']]};
    }
    if(s.tab==='ld'){
      const df=.01*(1/(5+s.cl)-1/25)*1e7,ok=Math.abs(s.cl-20)<.6,x=150+Math.max(-125,Math.min(125,df/33));
      return{g:P('M60 26 H110 M60 70 H110 M60 26 V40 M60 56 V70 M50 40 H70 M50 56 H70','ink',2)+R(50,44,20,8,'card',1,1,'ink',2)+cap(110,48,44,1,ok?'ok':'red')+T(44,53,'crystal','end','ink',12)+T(124,53,`${s.cl} pF`,'start',ok?'ok':'red',14)+T(236,40,`${(10+df/1e6).toFixed(5)}`,'middle',ok?'ok':'red',19)+T(236,58,'MHz')+L(25,100,275,100,'line',2)+L(150,92,150,108,'ok',3)+C(x,100,6,ok?'ok':'red','card')+T(150,124,'marked 10.00000 MHz, 20 pF load'),
        eq:ok?'<em>On frequency</em>':`<em>${fmt(Math.abs(df)/1000,2)} kHz ${df>0?'high':'low'}</em>`,ok:ok?'That is the load the maker had in mind.':'',no:ok?'':'Wrong load, wrong frequency.',say:[['E7H12','To land on the marked frequency, <b>provide the crystal with a specified parallel capacitance</b>.'],['','Not an inductance, and no particular bias voltage or current. Quartz has no bias.']]};
    }
    const H=x=>1/Math.sqrt(1+Math.pow(Math.abs(x-160)/30,2*s.n)),dB=x=>Math.max(-60,20*Math.log10(H(x)));
    return{g:R(40,16,240,104,'face',4,1,'line',1)+R(130,16,60,104,'okbg')+P(plot(x=>20-dB(x)*1.6,40,280,240),'blue',2.5)+T(160,134,'the signal you want','middle','ok',11)+T(36,24,'0','end')+T(36,118,'-60','end')+T(36,72,'dB','end')+Array.from({length:s.n},(_,i)=>{const x=160+(i-(s.n-1)/2)*22;return R(x-3,142,6,14,'card',1,1,'ink',1.5)+L(x-7,142,x-7,156,'ink',2)+L(x+7,142,x+7,156,'ink',2)}).join(''),
      eq:s.n<4?'<em>Gentle</em> skirts':'<em>Steep</em> skirts',say:[['E7C09','A crystal lattice filter is <b>a filter for low-level signals made using quartz crystals</b>. Low-level because quartz can only stand a little power.'],['','“Lattice” is how the crystals are wired together, not the shape they are cut to.']]};
  }});
};
