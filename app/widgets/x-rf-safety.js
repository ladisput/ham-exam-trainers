/* x-rf-safety: MPE limit against frequency (controlled and uncontrolled), a shared site with the 5 percent rule, dish gain and E/H fields, evaluation rules.
   Limits are the FCC's power-density MPE (47 CFR 1.1310). presets: tab lim|site|beam|ev, f MHz, who nb|you, a b c percent of MPE from three transmitters, g dBi, bd near|sar, rig, w watts */
WIDGETS['x-rf-safety']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,lim=(f,u)=>u?(f<1.34?100:f<30?180/f/f:f<300?.2:f<1500?f/1500:1):(f<3?100:f<30?900/f/f:f<300?1:f<1500?f/300:5);
  lab(el,c,{title:'How much is too much?',lead:'Slide through the spectrum, share a hilltop with other stations, and point a dish.',
  tabs:{lim:'The limit',site:'Shared site',beam:'Dish and fields',ev:'Do I evaluate?'},D:{f:7,who:'you',a:70,b:36,c:3,part:'dish',g:10,rig:'hf',w:100},h:s=>s.tab==='lim'?176:s.tab==='site'?150:s.tab==='beam'?150:124,
  ui:[{k:'f',t:'Frequency',min:.5,max:3000,log:1,tab:'lim',u:v=>v>=1000?fmt(v/1000,3)+' GHz':fmt(v,3)+' MHz'},{k:'who',opts:{you:'You (controlled)',nb:'Neighbor (uncontrolled)'},tab:'lim'},
    {k:'a',t:'Transmitter A, % of its MPE limit',min:0,max:100,step:1,tab:'site',u:v=>v+'%'},{k:'b',t:'Transmitter B',min:0,max:100,step:1,tab:'site',u:v=>v+'%'},{k:'c',t:'Transmitter C',min:0,max:100,step:1,tab:'site',u:v=>v+'%'},
    {k:'part',opts:{dish:'Microwave dish',eh:'E and H fields',sar:'SAR'},tab:'beam'},{k:'g',t:'Antenna gain',min:0,max:30,step:1,tab:s=>s.tab==='beam'&&s.part==='dish',u:v=>v+' dBi'},
    {k:'rig',opts:{hf:'80 m station',ht:'Handheld sold before May 3, 2021',dish:'Small dish'},tab:'ev'},{k:'w',t:'Power',min:1,max:1500,log:1,tab:s=>s.tab==='ev'&&s.rig!=='ht',u:v=>fmt(v,3)+' W'}],
  draw(s){
    if(s.tab==='lim'){
      const X=f=>40+240*Math.log10(f/.5)/Math.log10(6000),Y=v=>132-Math.log10(v/.1)*36,F=x=>.5*Math.pow(6000,(x-40)/240),u=s.who==='nb',m=lim(s.f,u),low=s.f>=30&&s.f<=300;
      let g=R(40,16,240,120,'face',4,1,'line',1)+R(X(30),16,X(300)-X(30),120,'badbg')+[1,3,30,300,3000].map(f=>L(X(f),136,X(f),140,'mute',1)+T(X(f),152,f>=1000?'3 GHz':f)).join('')+T(150,168,'frequency, MHz')+T((X(30)+X(300))/2,30,'strictest','middle','red',12);
      g+=P(plot(x=>Y(lim(F(x),false)),40,280),u?'line':'blue',u?2:3)+P(plot(x=>Y(lim(F(x),true)),40,280),u?'red':'line',u?3:2)+T(277,60,'controlled','end',u?'mute':'blue',11)+T(277,131,'uncontrolled','end',u?'red':'mute',11)+C(X(s.f),Y(m),6,u?'red':'blue','card')+T(36,24,'more','end','mute',10)+T(36,136,'less','end','mute',10);
      return{g,alt:'Exposure limit against frequency',eq:`Limit here: <em>${fmt(m,2)} mW/cm²</em>`,no:low?'The tightest part of the curve.':'',say:[
        ['E0A03','The limits are most restrictive from <b>30 - 300 MHz</b>. A human body is a good antenna at those wavelengths, so it soaks up the most.'],
        ['E0A02',`At a neighbor's home, <b>ensure signals from your station are less than the uncontrolled maximum permissible exposure (MPE) limits</b>. Neighbors haven't agreed to anything, so they get the lower line. And the E in MPE is exposure, not emission.`]]};
    }
    if(s.tab==='site'){
      const v=[s.a,s.b,s.c],t=v[0]+v[1]+v[2],over=t>100,x=p=>30+p*.8,cl=['blue','amber','mute'];let at=30,g='';
      v.forEach((p,i)=>{g+=R(at,34,p*.8,24,cl[i],0,.85);at+=p*.8});g+=L(x(100),24,x(100),68,'red',2.5)+T(x(100),18,'100% of the limit','middle','red',12);
      v.forEach((p,i)=>{const r=over&&p>=5;g+=R(24+i*88,84,76,46,r?'badbg':'card',4,1,r?'red':'line',r?2.5:1.5)+T(62+i*88,102,`${'ABC'[i]}: ${p}%`,'middle','ink',13)+T(62+i*88,120,!over?'fine':r?'must act':'under 5%','middle',r?'red':'mute',12)});
      const who=v.map((p,i)=>p>=5?'ABC'[i]:'').filter(Boolean);
      return{g,eq:over?`Total ${t}%: <em>${who.join(' and ')} must fix it</em>`:`Total ${t}%: <em>under the limit</em>`,ok:over?'':'Nobody has to do anything.',no:over?'The spot is over the limit when you add them up.':'',say:[
        ['E0A04','Responsible for fixing it: <b>each transmitter that produces 5 percent or more of its MPE limit in areas where the total MPE limit is exceeded</b>. Duty cycle isn\'t the test, and being the smaller one is no excuse.']]};
    }
    if(s.tab==='beam'){
      if(s.part==='dish'){const w=62-s.g*1.85,k=Math.pow(10,s.g/10);return{g:P(`M64 75 L270 ${75-w} L270 ${75+w} Z`,'red',1,'','red',.12+s.g*.016)+P('M58 46 Q82 75 58 104','ink',4)+L(58,75,76,75,'ink',2)+C(222,56,8,'ink')+P('M210 100 Q210 68 222 68 Q234 68 234 100 Z','ink',1,'','ink')+T(292,142,'same power, same distance','end')+T(58,124,'antenna'),
        eq:`<em>${fmt(k,2)}x</em> the exposure in the beam`,say:[['E0A05','At microwave frequencies <b>the high gain antennas commonly used can result in high exposure levels</b>. The power is squeezed into a narrow beam.'],['','Microwaves are not ionizing radiation. The danger is concentration.']]};}
      if(s.part==='eh'){const e=x=>Math.abs(Math.cos((x-40)/38)),h=x=>Math.abs(Math.sin((x-40)/38));return{g:L(40,112,280,112,'mute',1.5)+P(plot(x=>112-78*e(x),40,280),'blue')+P(plot(x=>112-78*h(x),40,280),'red')+T(40,22,'E field','start','blue',13)+T(100,22,'H field','middle','red',13)+T(160,132,'distance from a reflecting surface'),
        eq:'Two fields, <em>two limits</em>',say:[['E0A06','Below 300 MHz they are checked separately because <b>the body reacts to electromagnetic radiation from both the E and H fields</b>, <b>ground reflections and scattering cause the field strength to vary with location</b>, and <b>E and H field radiation intensity peaks can occur at different locations</b>. All these choices are correct.'],['','In the drawing one field peaks right where the other vanishes. Measure only one and you can miss it.']]};}
      return{g:C(150,36,13,'badbg','red')+P('M124 126 Q120 56 150 54 Q180 56 176 126 Z','red',2,'','badbg')+[62,82,102].map(y=>A(40,y,112,y,'blue',2)).join('')+T(66,50,'RF energy','middle','blue',12)+T(192,86,'absorbed:','start','red',13)+T(192,102,'watts per kilogram','start','red',12),
        eq:'SAR: <em>absorption rate</em>',say:[['E0A08','SAR, the specific absorption rate, measures <b>the rate at which RF energy is absorbed by the body</b>.'],['','It has nothing to do with signal loss or reflections.']]};
    }
    const ht=s.rig==='ht';
    return{g:(ht?R(130,34,26,62,'card',4,1,'ink',2)+L(136,34,136,10,'ink',3)+R(134,42,18,14,'tint',1,1,'ink',1):s.rig==='hf'?P('M60 24 H240 M150 24 V70','ink',2)+R(120,70,60,28,'card',3,1,'ink',2)+T(150,88,'80 m','middle','ink',12):P('M130 26 Q168 58 130 90 M130 58 H152 M140 82 V98','ink',3))+T(150,118,ht?'sold before May 3, 2021':`${fmt(s.w,3)} W`,'middle','ink',13),
      eq:ht?'<em>Exempt</em>':'<em>Evaluate it</em>',ok:ht?'The one exemption in the list.':'',no:ht?'':'Low power, CW or a small antenna doesn\'t get you out of it.',say:[
      ht?['E0A09','Exempt from RF exposure evaluations: <b>hand-held transceivers sold before May 3, 2021</b>.']:['E0A10','On 80 meters, and everywhere else, <b>an evaluation must always be performed</b>. Slide the power down: the answer stays the same.']]};
  }});
};
