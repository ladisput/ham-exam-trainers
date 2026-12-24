/* x-ducts-aurora: a microwave duct under a temperature inversion, the auroral oval against the K index, and geographic vs. radio horizon.
   presets: tab duct|aur|hor, sur sea|mtn, inv 0-100, d miles, K 0-9, m cw|ssb|fm, h feet */
WIDGETS['x-ducts-aurora']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG;
  lab(el,c,{title:'Past the horizon',lead:'Three ways VHF, UHF and microwave signals get farther than you can see. Build a duct, stir up an aurora, raise an antenna.',
  tabs:{duct:'Duct',aur:'Aurora',hor:'Radio horizon'},D:{sur:'sea',inv:70,d:200,K:2,m:'cw',h:100},h:s=>s.tab==='aur'?196:172,
  ui:[{k:'sur',opts:{sea:'Large body of water',mtn:'Mountains'},tab:'duct'},{k:'inv',t:'Temperature inversion',min:0,max:100,tab:'duct',u:v=>v<40?'weak':v<75?'good':'strong'},{k:'d',t:'Distance to the other station',min:10,max:600,step:10,tab:'duct',u:v=>v+' miles'},
    {k:'K',t:'K index',min:0,max:9,tab:'aur',u:v=>v+(v>=8?' (severe storm)':v>=5?' (storm)':' (quiet)')},{k:'m',opts:{cw:'CW',ssb:'SSB',fm:'FM'},tab:'aur'},
    {k:'h',t:'Antenna height',min:10,max:2000,log:1,tab:'hor',u:v=>fmt(v,2)+' ft'}],
  draw(s){
    if(s.tab==='duct'){
      const sea=s.sur==='sea',duct=sea&&s.inv>=40,near=s.d<=30,far=s.d>300,ok=near||(duct&&!far),X=d=>30+240*d/600,top=62,bot=122;
      let g=sea?R(14,bot,272,20,'blue',0,.35):P('M14 142 L50 88 L78 118 L112 70 L150 120 L186 80 L222 120 L252 94 L286 142 Z','mute',1.5,'','line');
      g+=R(14,38,272,24,'red',0,.05+s.inv/100*.3)+T(150,30,'warm air on top')+(sea?T(278,88,'cool air','end','blue'):'');
      if(sea){const e=X(duct?Math.min(s.d,330):20),n=duct?2*Math.max(1,Math.round((e-30)/44)):2;let d=`M30 ${bot-1}`;if(duct)for(let i=1;i<=n;i++)d+=`L${30+(e-30)*i/n} ${i%2?top+1:bot-1}`;g+=P(d,'red',2.5,far&&duct?'5 3':'');if(!duct)g+=A(42,bot-20,130,14,'red',2)}else g+=A(30,86,64,18,'red',2);
      g+=C(30,sea?bot:112,5,'ink')+C(X(s.d),sea?bot:112,6,ok?'ok':'card','ink')+[0,100,300,600].map(d=>T(X(d),158,d+(d===600?' mi':''))).join('')+R(X(100),163,X(300)-X(100),5,'ok',2);
      return{g,alt:'Microwave signal over '+(sea?'water':'mountains'),eq:{_:ok?`${s.d} miles: <em>${near?'plain line of sight':'ducted'}</em>`:`${s.d} miles: no signal`,E3A11:'Typical duct: <em>100 to 300 miles</em>'},ok:ok&&!near?'Trapped between the water and the warm air.':'',no:ok?'':!sea?'Rough ground mixes the air, so no steady layer forms.':s.inv<40?'No duct: the signal leaves for space.':'Past the typical range of a duct.',say:[
        ['E3A07','Microwave ducts often form over <b>large bodies of water</b>, where warm air slides over cool, damp air and traps the signal below it.'],
        ['E3A11','A duct typically carries microwaves <b>100 miles to 300 miles</b>: far past the horizon, but not across an ocean.']]};
    }
    if(s.tab==='aur'){
      const k=s.K,on=k>=5,cx=78,cy=88,ri=20+k*2.6,w=5+k*1.5;
      let g=C(cx,cy,72,'tint','blue',1.5)+`<circle cx="${cx}" cy="${cy}" r="${ri}" style="fill:none;stroke:var(--ok);stroke-width:${w};opacity:${.25+k*.07}"/>`+C(cx,cy,2.5,'ink')+T(cx,cy-6,'N pole','middle','ink',10);
      g+=L(26,72,130,112,on?'red':'ink',2.5,on?'4 4':'')+C(26,72,4.5,'ink')+C(130,112,4.5,'ink')+T(cx,176,'green: auroral oval','middle','ok',12)+T(cx,191,on?'HF path through it: absorbed':'HF path through it: fair','middle',on?'red':'mute',11);
      const bw={cw:4,ssb:34,fm:52}[s.m],sm=on?7+k*1.1:0,x0=226,H=on?70*(s.m==='cw'?.75:s.m==='ssb'?.32:.2):0;
      g+=R(166,26,120,92,'face',3,1,'line',1)+T(226,18,'VHF, off the aurora','middle','ink',11);
      if(on){const noise=x=>4+3*Math.sin(x*2.3)*Math.sin(x*.9);g+=P(plot(x=>{const q=Math.max(0,Math.abs(x-x0)-bw/2)/sm;return 116-noise(x)-H*Math.exp(-q*q)*(1-.18*Math.abs(Math.sin(x*1.9)))},168,284,240),'red',2)}else g+=P(plot(x=>112+2*Math.sin(x*2.3),168,284,200),'mute',1.5);
      g+=T(226,136,on?(s.m==='cw'?'raspy, but still a signal':s.m==='ssb'?'hoarse whisper':'just noise'):'nothing comes back','middle','ink',12)+T(226,152,on?'smeared in frequency':'','middle');
      return{g,alt:'Auroral oval at K '+k,eq:{_:on?`K${k}: the aurora <em>reflects VHF</em>`:`K${k}: quiet, no auroral signals`,E3A13:'Best mode: <em>CW</em>',E3C03:'<em>Through the auroral oval</em>: absorbed'},ok:on&&s.m==='cw'?'CW gets through as a buzzing hiss you can copy.':'',no:on&&s.m!=='cw'?'The smearing ruins it. Try CW.':'',say:[
        ['E3A12','Auroral propagation needs <b>severe geomagnetic storms</b>. Slide K up from quiet and the oval brightens and spreads.'],
        ['E3A13','The moving curtain smears every signal over hundreds of hertz. A <b>CW</b> tone turns to a buzz but its on and off survive; voice does not.'],
        ['E3C03','When the A or K index is up, HF paths <b>through the auroral oval</b> suffer the most absorption. The storm that helps VHF hurts HF.']]};
    }
    const g0=1.225*Math.sqrt(s.h),r0=1.415*Math.sqrt(s.h),k=140/63.3*1.02,hh=12+44*Math.log(s.h/10)/Math.log(200);
    const xg=30+Math.min(200,60+140*Math.log(s.h/10)/Math.log(200)),xr=30+(xg-30)*1.155,E=x=>118+(x-30)*(x-30)*.0006;
    const y0=E(30)-hh,yg=E(xg),yr=E(xr);
    let g=P(plot(E,14,290)+' L290 160 L14 160 Z','ink',2,'','tint')+L(30,E(30),30,y0,'ink',3)+C(30,y0,4,'red')+L(30,y0,xg,yg,'mute',2,'5 3')+P(`M30 ${y0} Q${(30+xr)/2} ${(y0+yr)/2-13} ${xr} ${yr}`,'red')+C(xg,yg,5,'mute','card')+C(xr,yr,5,'red','card');
    g+=T(286,22,`radio horizon ${fmt(r0,3)} miles`,'end','red',13)+T(286,40,`geographic horizon ${fmt(g0,3)} miles`,'end','mute',12)+T(150,154,'Earth, curve exaggerated');
    return{g,alt:'Radio horizon beyond the geographic horizon',eq:`${fmt(r0,3)} / ${fmt(g0,3)} = <em>15% farther</em>`,say:[
      ['E3C06','The air bends VHF and UHF slightly down around the curve, so the radio horizon is <b>approximately 15 percent farther</b> than the geographic one. Height changes both distances, never the 15 percent.'],['','Try 30 ft, then 1000 ft: both distances grow, and their ratio stays put.']]};
  }});
};
