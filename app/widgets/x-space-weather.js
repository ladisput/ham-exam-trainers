/* x-space-weather: flare class with HF absorption and noise; Bz and the solar wind driving K and the G scale; 304A against solar flux; reporting networks.
   presets: tab fl|bz|uv|net, x = flare level 0-5 (A B C M X), t minutes after the flare, bz nT, v km/s, u = 304A level, m ft8|cw|ssb */
WIDGETS['x-space-weather']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,cls=x=>{const i=Math.min(4,Math.floor(x)),n=Math.pow(10,x-i);return'ABCMX'[i]+(n>=9.95?'10':n.toFixed(1))};
  const Kf=(b,v)=>Math.max(0,Math.min(9,Math.round(b<0?1+(-b)*v/2400:1+(v-400)/400-b*.02)));
  lab(el,c,{title:'Run the Sun',lead:'Set off a flare, or turn the magnetic field in the solar wind, and see what the Earth gets.',
  tabs:{fl:'Flare',bz:'Solar wind',uv:'304A',net:'Reports'},D:{x:2.5,t:0,bz:5,v:450,u:150,m:'ft8'},h:s=>s.tab==='net'?160:s.tab==='fl'?232:190,
  ui:[{k:'x',t:'Flare class',min:0,max:5,step:.05,tab:'fl',u:cls},{k:'t',t:'Time after the flare',min:0,max:120,step:5,tab:'fl',u:v=>v+' min'},
    {k:'bz',t:'Bz',min:-30,max:30,tab:'bz',u:v=>v===0?'0':`${Math.abs(v)} nT ${v<0?'southward':'northward'}`},{k:'v',t:'Solar wind speed',min:300,max:900,step:10,tab:'bz',u:v=>v+' km/s'},
    {k:'u',t:'304A reading',min:80,max:240,step:5,tab:'uv',u:v=>v},{k:'m',opts:{ft8:'FT8',cw:'CW',ssb:'Voice'},tab:'net'}],
  draw(s){
    if(s.tab==='fl'){
      const sev=Math.max(0,s.x-3),dur=20+sev*45,now=Math.max(0,sev*Math.max(0,1-s.t/dur)),X=i=>40+i*48;let g='';
      'ABCMX'.split('').forEach((l,i)=>g+=R(X(i),64-i*11,44,10+i*11,s.x>=i?(i===4?'red':i===3?'amber':'blue'):'line',2,s.x>=i?1:.6)+T(X(i)+22,90,l,'middle',Math.min(4,Math.floor(s.x))===i?'ink':'mute',14));
      g+=T(40,18,'X-ray flare class','start')+T(40,110,'HF on the sunlit side','start');
      [['3.5',1.6],['7',1.15],['14',.7],['21',.4],['28',.2]].forEach(([f,k],i)=>{const a=Math.min(1,now*k*1.1);g+=R(X(i),118,44,34,'okbg',2,1,'line',1)+R(X(i),118,44,34*a,'red',2)+T(X(i)+22,167,f)});
      g+=T(160,184,'MHz; red: absorbed');
      const nz=sev*Math.max(0,1-s.t/30),wn=x=>Math.sin(x*2.1)*Math.sin(x*.83+1);g+=R(40,194,236,18,'face',2,1,'line',1)+P(plot(x=>209-1.5*wn(x)-(nz?Math.min(13,5+5*nz)*(.8+.2*wn(x*1.3)):0),40,276,220),nz?'red':'mute',1.5)+T(160,227,nz?'background noise: up everywhere':'background noise across HF: normal','middle',nz?'red':'mute');const bo=now>.35;return{g,alt:'Flare '+cls(s.x),eq:{_:bo?`${cls(s.x)} flare: <em>radio blackout</em>`:`${cls(s.x)} flare: ${sev>0&&s.t>0?'the bands are back':'little effect on HF'}`,E3C07:'A, B, C, M, <em>X</em>',E3C12:'Noise jumps across HF: <em>the Sun did it</em>'},say:[
        ['E3C07','The classes climb A, B, C, M, <b>X</b>, each ten times the one before. <b>Class X</b> is the greatest intensity. There is no class Z.'],
        ['E3C01','Short-term radio blackouts are caused by <b>solar flares</b>. Their X-rays arrive at the speed of light, thicken the absorbing layer, and it all recovers in an hour or two. Slide the time and see.'],
        ['E3C12','If background noise suddenly rises across a large part of HF, <b>a coronal mass ejection impact or a solar flare has occurred</b>. One noisy neighbor would not cover the whole spectrum.']]};
    }
    if(s.tab==='bz'){
      const K=Kf(s.bz,s.v),G=K-4,so=s.bz<0,cx=196,cy=70;let g=T(38,16,'solar wind','middle');
      for(let i=0;i<3;i++){const x=18+i*28,y=74,l=Math.max(3,Math.abs(s.bz)*1.3);g+=s.bz?A(x,y+(so?-l:l),x,y+(so?l:-l),so?'red':'blue',2.5):C(x,y,2,'mute')}
      g+=A(98,70,128,70,'mute',2)+T(38,134,s.bz?(so?'Bz: south':'Bz: north'):'Bz: zero','middle',so?'red':'blue',12);
      [1,1.6].forEach(k=>[-1,1].forEach(z=>g+=P(`M${cx} ${cy-14} C${cx+z*38*k} ${cy-44*k} ${cx+z*38*k} ${cy+44*k} ${cx} ${cy+14}`,'blue',1.5)));g+=C(cx,cy,15,'tint','ink')+T(cx,cy+4,'Earth','middle','ink',10);
      if(so&&K>=4)for(let i=0;i<Math.min(6,K-2);i++){g+=L(134+i*5,44-i*3,cx-9,cy-17,'red',1.2)+L(134+i*5,96+i*3,cx-9,cy+17,'red',1.2)}
      for(let i=0;i<=9;i++)g+=R(24+i*26,144,23,16,i<=K?(i>=8?'red':i>=5?'amber':'ok'):'line',2)+T(35.5+i*26,156,i,'middle',i<=K?'card':'mute',11);
      g+=T(24,176,'K index','start','ink',12)+T(281,176,G>0?`storm level G${G}`:'no storm','end',G>0?'red':'mute',13);
      return{g,alt:`K index ${K}`,eq:{_:G>0?`K${K}: <em>G${G} storm</em>`:`K${K}: no storm`,E3C04:`Bz = ${Math.abs(s.bz)} nT, <em>${so?'southward':'northward'}</em>`,E3C05:'<em>Southward</em> lets the storm in',E3C02:`K${K}: <em>more disturbed</em>`},say:[
        ['E3C04','Bz is the <b>north-south strength of the interplanetary magnetic field</b>, the field that rides along in the solar wind.'],
        ['E3C05','Earth\'s field points north out here. A <b>southward</b> Bz links up with it and opens the door, so charged particles get in. Flip it north at the same speed and the storm stops.'],
        ['E3C02','A rising A-index or K-index means <b>increasing disturbance of the geomagnetic field</b>. High is bad: quiet conditions read low.'],
        ['E3C08','Geomagnetic storms run G1 to G5, and <b>G5</b> is extreme. X5 and M9 look similar, but those are flares.'],['','K here is worked out from a simple model to show the direction, not a forecast.']]};
    }
    if(s.tab==='uv'){
      const X=u=>44+(u-80)*1.475,sf=u=>60+u*.75,Y=v=>140-(v-110)*.88;
      let g=R(44,16,236,124,'face',3,1,'line',1)+L(X(80),Y(sf(80)),X(240),Y(sf(240)),'blue',2.5);
      for(let i=0;i<34;i++){const u=84+(i*47)%152,d=26*((Math.sin(i*127.1+3)*43758.5)%1);g+=C(X(u),Math.max(20,Math.min(137,Y(sf(u)+d))),2,'mute')}
      g+=L(X(s.u),140,X(s.u),Y(sf(s.u)),'red',1.5,'3 3')+C(X(s.u),Y(sf(s.u)),6,'red','card')+T(162,160,'304A: ultraviolet at 304 angstroms')+T(50,30,'solar flux index','start','blue',12)+T(162,178,'(relationship sketched, not measured data)','middle','mute',10);
      return{g,alt:'304A against solar flux',eq:'304A up, <em>solar flux up</em>',say:[
        ['E3C10','304A measures <b>UV emissions at 304 angstroms, correlated to the solar flux index</b>. The A is for angstroms, a wavelength. It is not an angle and not gigahertz.'],['','More of this ultraviolet means a more strongly ionized upper ionosphere.']]};
    }
    const ok=s.m!=='ssb',pts=[[92,36],[136,96],[196,40],[236,104],[262,56]];let g=C(40,74,6,'red')+T(40,96,'you','middle','ink',12);
    pts.forEach(([x,y])=>g+=L(46,74,x-6,y,ok?'red':'line',1.5,ok?'':'3 4')+R(x-6,y-6,12,12,ok?'ok':'card',2,1,'ink'));
    g+=T(166,140,ok?`${s.m==='cw'?'CW':'FT8'} decoded by 5 stations and posted to the map`:'no automatic decode, so nothing is posted','middle','ink',11);
    return{g,alt:'Receivers reporting a signal',eq:ok?'Heard, decoded, <em>reported</em>':'Voice: not reported',say:[
      ['E3C09','Amateur propagation reporting networks collect what automatic receivers can decode: <b>digital-mode and CW signals</b>, with who heard whom and how strong.'],['','They report real signals, not solar flux or field strength. Call CQ and see where you land.']]};
  }});
};
