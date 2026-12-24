/* x-doping: dope a silicon crystal, bias the junction, compare materials.
   presets: tab dope|jn|mat, imp none|don|acc, n atoms, v volts, cmp race|mmic, t 0-100, m si|sin|sio2|gan */
WIDGETS['x-doping']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,minus=(x,y,r=5)=>C(x,y,r,'blue')+L(x-2.6,y,x+2.6,y,'card',1.6),hole=(x,y,r=5)=>C(x,y,r,'card','red',2);
  lab(el,c,{title:'Build a semiconductor',lead:'Swap in impurity atoms, join the two types, and put a voltage across them.',
  tabs:{dope:'Dope it',jn:'PN junction',mat:'Materials'},D:{imp:'none',n:4,v:0,cmp:'race',t:60,m:'si'},h:s=>s.tab==='mat'?136:166,
  ui:[{k:'imp',opts:{none:'Pure silicon',don:'Donor',acc:'Acceptor'},tab:'dope'},{k:'n',t:'Impurity atoms',min:1,max:8,step:1,tab:s=>s.tab==='dope'&&s.imp!=='none'},
    {k:'v',t:'Voltage on the P side',min:-10,max:.8,step:.1,tab:'jn',u:v=>`${fmt(v,2)} V${v<-.05?' (reverse bias)':v>.05?' (forward bias)':''}`},
    {k:'cmp',opts:{race:'Race the electrons',mmic:'Best for an MMIC'},tab:'mat'},{k:'t',t:'Time',min:0,max:100,step:1,tab:s=>s.tab==='mat'&&s.cmp==='race',u:v=>v+'%'},{k:'m',opts:{si:'Silicon',sin:'Silicon nitride',sio2:'Silicon dioxide',gan:'Gallium nitride'},tab:s=>s.tab==='mat'&&s.cmp==='mmic'}],
  draw(s){
    if(s.tab==='dope'){
      const at=[[2,1],[5,2],[0,3],[7,0],[4,0],[1,2],[6,3],[3,3]].slice(0,s.imp==='none'?0:s.n),don=s.imp==='don';let g='';
      for(let i=0;i<8;i++)for(let j=0;j<4;j++){const x=32+i*34,y=24+j*36;if(i<7)g+=L(x,y,x+34,y,'line',2);if(j<3)g+=L(x,y,x,y+36,'line',2)}
      for(let i=0;i<8;i++)for(let j=0;j<4;j++){const x=32+i*34,y=24+j*36,d=at.some(a=>a[0]===i&&a[1]===j);g+=C(x,y,9,d?(don?'blue':'red'):'tint',d?'none':'mute',1.5)+(d?T(x,y+4,don?'D':'A','middle','card',11):'');if(d)g+=don?minus(x+(i===7?-17:17),y+(j===3?-18:18)):hole(x+(i===7?-17:17),y)}
      const k=at.length;
      return{g:g+T(150,162,s.imp==='none'?'every bond filled, hardly anything free':don?`${k} free electron${k>1?'s':''}`:`${k} hole${k>1?'s':''} where an electron is missing`,'middle','ink',12),alt:'Silicon crystal lattice',
        eq:s.imp==='none'?'Pure: <em>poor conductor</em>':don?'<em>N-type</em>: extra electrons':'<em>P-type</em>: extra holes',say:[
        ['E6A02','<b>N-type</b> material contains excess free electrons. N for negative, like the electrons.'],
        ['E6A04','An <b>acceptor impurity</b> adds holes: it is one electron short and accepts one from a neighbor. A donor gives one away instead.']]};
    }
    if(s.tab==='jn'){
      const w=s.v>=.6?0:Math.sqrt(Math.max(0,.7-s.v))*17,on=s.v>=.6,mid=150;let g=R(20,34,130,80,'badbg',2)+R(150,34,130,80,'okbg',2);
      if(w)g+=R(mid-w,34,2*w,80,'card',0,1,'mute',1.5);
      for(let i=0;i<5;i++)for(let j=0;j<3;j++){const f=(130-w-16)/4;g+=hole(30+i*f,50+j*24)+minus(270-i*f,50+j*24)}
      g+=T(24,26,'P (holes)','start','red',13)+T(276,26,'N (electrons)','end','blue',13)+(w>8?T(150,130,'depletion region','middle','ink',12)+(w>30?T(150,78,'empty','middle','mute',12):''):'')+(on?A(110,146,190,146,'ok',4)+T(150,164,'current flows','middle','ok',12):T(150,152,'no current','middle','red',13));
      return{g,alt:`PN junction at ${s.v} volts`,eq:on?'<em>Conducting</em>':s.v<-.05?'Reverse biased: <em>blocked</em>':'<em>Not yet</em>',ok:on?'The depletion region is gone, so the charges meet and cross.':'',say:[
        ['E6A03','Reverse bias blocks because <b>holes in P-type material and electrons in the N-type material are separated by the applied voltage, widening the depletion region</b>. Nothing is left near the junction to carry current.'],
        ['','Slide to the right: around 0.6 V the gap closes.']]};
    }
    if(s.cmp==='race'){
      const f=s.t/100,x=m=>78+Math.min(1,m/8500*f)*190;
      return{g:T(70,46,'Si','end','ink',14)+T(70,90,'GaAs','end','ink',14)+R(78,32,200,20,'face',10,1,'line',1)+R(78,76,200,20,'face',10,1,'line',1)+minus(x(1400)+4,42,7)+minus(x(8500)+4,86,7)+T(150,124,'same voltage, same length of crystal'),
        eq:'GaAs electrons: <em>6 times faster</em>',say:[
        ['E6E01','Gallium arsenide is useful at UHF and higher frequencies for its <b>higher electron mobility</b>: the electrons get across before the signal reverses.'],
        ['E6A01','So you find it <b>in microwave circuits</b>, not in power rectifiers or audio amplifiers.']]};
    }
    const M={si:['Silicon',.25,'It works, but it runs out first.'],sin:['Silicon nitride',0,'An insulator. It protects chips, it does not amplify.'],sio2:['Silicon dioxide',0,'Glass. An insulator.'],gan:['Gallium nitride',1,'']};
    return{g:['si','sin','sio2','gan'].map((k,i)=>{const on=s.m===k,m=M[k];return T(110,27+i*28,m[0],'end',on?'ink':'mute',12)+R(118,14+i*28,166,18,'face',3,1,'line',1)+(m[1]?R(118,14+i*28,160*m[1],18,on?(k==='gan'?'ok':'red'):'mute',3,on?1:.4):T(126,27+i*28,'insulator','start','mute',11))}).join('')+T(200,130,'frequency it can reach (not to scale)','middle','mute',11),
      eq:s.m==='gan'?'<em>Gallium nitride</em> wins':`Not ${M[s.m][0].toLowerCase()}`,ok:s.m==='gan'?'The highest frequency of these four.':'',no:M[s.m][2],say:[['E6E03','Of these materials in an MMIC, <b>gallium nitride</b> supports the highest frequency of operation.'],['','The other three answers all start with silicon.']]};
  }});
};
