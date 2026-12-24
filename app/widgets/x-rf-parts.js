/* x-rf-parts: parasitics against frequency. presets: tab skin|lead|part|thick, f MHz, len mm, part ele|film|coil, d mm (element diameter) */
WIDGETS['x-rf-parts']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,hz=f=>f>=1000?fmt(f/1000,3)+' GHz':f>=1?fmt(f,3)+' MHz':fmt(f*1000,3)+' kHz';
  const PR={ele:{n:'Electrolytic capacitor',C:10e-6,L:20e-9},film:{n:'Film capacitor',C:10e-9,L:8e-9},coil:{n:'Coil',L:10e-6,C:2e-12}};
  lab(el,c,{title:'Turn up the frequency',lead:'At DC a wire is a wire. Raise the frequency and hidden parts show up.',
  tabs:{skin:'Skin effect',lead:'Leads',part:'Self-resonance',thick:'Thickness'},D:{f:.01,len:20,part:'coil',d:2},h:s=>s.tab==='part'?186:160,
  ui:[{k:'part',opts:{ele:'Electrolytic',film:'Film',coil:'Coil'},tab:'part'},{k:'f',t:'Frequency',min:.001,max:10000,log:1,tab:s=>s.tab!=='thick',u:hz},{k:'len',t:'Lead length',min:1,max:50,tab:'lead',u:v=>v+' mm'},{k:'d',t:'Element diameter',min:1,max:100,log:1,tab:'thick',u:v=>fmt(v,2)+' mm'}],
  draw(s){
    if(s.tab==='skin'){
      const a=1,d=.066/Math.sqrt(s.f),dd=Math.min(a,d),ar=1-(1-dd)**2,x=Math.max(1.2,56*dd);
      return{g:C(80,76,56,'#c47a2c')+(dd<1?C(80,76,56-x,'face','none'):'')+T(16,150,'a wire, cut across','start')+T(160,40,'copper in use','start','mute',12)+R(160,48,120,14,'tint',3)+R(160,48,Math.max(1.5,120*ar),14,'#c47a2c',3)+T(160,90,'RF resistance','start','mute',12)+T(160,112,`${fmt(1/ar,2)} x the DC value`,'start','ink',16),
        eq:`Current goes ${dd<1?`<em>${fmt(d*1000,2)} µm</em> deep`:'all the way through'}`,say:[
        ['E5D01','Skin effect: <b>resistance increases as frequency increases because RF current flows closer to the surface</b>. The middle of the wire stops helping.'],
        ['E5D08','The thin metal in a film capacitor suffers the same way: <b>skin effect</b> is the primary cause of its loss at RF.']]};
    }
    if(s.tab==='lead'){
      const nh=s.len*.8,X=2*Math.PI*s.f*nh/1000,ph=360*s.len/(299792/s.f),l=20+s.len*2.6;
      return{g:R(20,44,40,30,'tint',4,1,'ink')+L(60,59,60+l,59,'#c47a2c',4)+C(60+l,59,5,'ink')+T(40,92,'part')+T(66,48,s.len+' mm of lead','start')+T(20,122,'reactance','start')+R(90,112,190,12,'tint',3)+R(90,112,Math.min(190,X/200*190),12,X>50?'red':'blue',3)+T(20,146,'phase shift','start')+R(90,136,190,12,'tint',3)+R(90,136,Math.min(190,ph/180*190),12,ph>20?'red':'blue',3),
        eq:`${X<.1?'under 0.1':fmt(X,3)} Ω, ${ph<.1?'under 0.1':fmt(ph,3)}° of phase`,say:[
        ['E5D02',`Every lead is a small coil, about ${fmt(nh,2)} nH here. At VHF and above keep leads short <b>to minimize inductive reactance</b>.`],
        ['E5D04','At microwave frequencies even millimeters are a real part of a wavelength. Short connections are used <b>to reduce phase shift along the connection</b>.']]};
    }
    if(s.tab==='thick'){
      const lam=20000,k=1/(1-.2257/(Math.log(lam/s.d)-1)),w=Math.max(2,2+6*Math.log10(s.d)),W=200;
      return{g:R(50,40-w/2,W,w,'#c47a2c',w/2)+T(150,18,'same physical length, 10 m')+L(50,62,50,112,'line',1)+L(250,62,250,112,'line',1)+T(150,88,'electrical length','middle','ink',12)+R(50,96,W+(k-1)*W*3.2,12,'blue',2)+T(150,134,`acts ${fmt((k-1)*100,2)}% longer than it measures`,'middle','red',13)+T(150,152,'(extra drawn larger than life)'),
        eq:`Electrically <em>${fmt((k-1)*100,2)}% longer</em>`,say:[['E5D10','As a conductor gets thicker, its electrical length <b>increases</b>. So a fat antenna element has to be cut a little shorter than a thin one.']]};
    }
    const p=PR[s.part],coil=s.part==='coil',Z=f=>{const w=2*Math.PI*f*1e6,xl=w*p.L,xc=1/(w*p.C);return coil?1/Math.hypot(1/(xl*60),1/xl-1/xc):Math.hypot(Math.max(xl,.02)*.05+.02,xl-xc)};
    const f0=1/(2*Math.PI*Math.sqrt(p.L*p.C))/1e6,X=f=>44+236*(Math.log10(f)+3)/7,F=x=>10**(-3+7*(x-44)/236),lo=coil?-1:-2,sp=coil?6:6,Y=z=>140-118*Math.max(0,Math.min(1,(Math.log10(z)-lo)/sp)),like=(s.f<f0)===coil?'an inductor':'a capacitor';
    return{g:R(44,22,236,118,'face',4,1,'line',1)+[.001,.1,10,1000].map(f=>L(X(f),22,X(f),140,'line',1)+T(X(f),154,f<1?f*1000+' kHz':f>=1000?'1 GHz':f+' MHz')).join('')+P(plot(x=>Y(Z(F(x))),44,280,400))+L(X(f0),22,X(f0),140,'red',1.5,'4 3')+T(X(f0),16,'self-resonance '+hz(+f0.toPrecision(2)),X(f0)>200?'end':'middle','red')+C(X(s.f),Y(Z(s.f)),6,'red','card')+T(38,82,'Z','end','ink',13)+T(162,174,`${p.n} acts like ${like}`,'middle','ink',12),
      eq:`Acts like <em>${like}</em>`,say:[
      ['E5D07','Self-resonance comes from <b>the component\'s nominal and parasitic reactance</b> combining: the value on the label, and the one nobody ordered.'],
      coil&&['E5D06','A coil\'s neighbouring turns form tiny capacitors. That <b>inter-turn capacitance</b> creates its self-resonance; above it the coil acts like a capacitor.'],
      s.part==='ele'&&['E5D05','An electrolytic capacitor is a long rolled-up strip, so it has a lot of <b>inductance</b>. That makes it unsuitable for use at RF.']]};
  }});
};
