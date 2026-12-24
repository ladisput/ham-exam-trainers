/* x-emission-limits: a spurious signal against the -43 dB line, FM modulation index below 29 MHz, and the external amplifier rules.
   presets: tab sp|fm|am, lv dB, wh in|out, dev kHz, af kHz, cert, ham, full watts, part sell|test */
WIDGETS['x-emission-limits']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,pw=w=>w>=1?fmt(w,3)+' W':w>=.001?fmt(w*1e3,3)+' mW':fmt(w*1e6,3)+' µW';
  lab(el,c,{title:'Keep it clean',lead:'Push a spur up to the limit, widen an FM signal, and put an amplifier through the rules.',
  tabs:{sp:'Spurs',fm:'FM below 29 MHz',am:'Amplifiers'},D:{lv:-30,wh:'out',dev:5,af:3,part:'sell',cert:false,ham:false,full:1000},h:s=>s.tab==='sp'?170:s.tab==='fm'?140:150,
  ui:[{k:'wh',opts:{out:'Tap: the harmonic',in:'Tap: the voice sidebands'},tab:'sp'},{k:'lv',t:'Harmonic level',min:-70,max:-10,step:1,tab:'sp',u:v=>`${v} dB (${pw(100*Math.pow(10,v/10))} from a 100 W signal)`},
    {k:'dev',t:'Peak deviation',min:.5,max:9,step:.5,tab:'fm',u:v=>fmt(v,3)+' kHz'},{k:'af',t:'Highest audio frequency',min:1.5,max:4,step:.5,tab:'fm',u:v=>fmt(v,3)+' kHz'},
    {k:'part',opts:{sell:'May a dealer sell it?',test:'Certification test'},tab:'am'},{k:'cert',tog:'Has FCC certification',tab:s=>s.tab==='am'&&s.part==='sell'},{k:'ham',tog:'Built or modified by a ham, for an amateur station',tab:s=>s.tab==='am'&&s.part==='sell'},
    {k:'full',t:'Full output power',min:200,max:2500,step:100,tab:s=>s.tab==='am'&&s.part==='test',u:v=>v+' W'}],
  draw(s){
    if(s.tab==='sp'){
      const y=d=>28-d*1.6,ok=s.lv<=-43,o=s.wh==='out';
      let g=R(44,20,240,124,'face',4,1,'line',1)+[0,-20,-40,-60].map(d=>T(40,y(d)+4,d,'end')+(d?L(44,y(d),284,y(d),'line',1):'')).join('')+T(40,14,'dB','end');
      g+=R(76,y(0),20,144-y(0),'blue',2,o?.55:1)+(o?'':R(72,24,28,122,'none',3,1,'red',2))+T(108,40,'your signal','start','ink',12)+R(222,y(s.lv),12,Math.max(0,144-y(s.lv)),ok?'ok':'red',2)+(o?R(217,y(s.lv)-4,22,Math.max(0,148-y(s.lv)),'none',3,1,'red',2):'');
      g+=L(44,y(-43),284,y(-43),'amber',2.5,'6 4')+T(106,y(-43)-5,'-43 dB limit','start','ink',12)+T(86,158,'7.2 MHz')+T(228,158,'14.4 MHz harmonic');
      return{g,eq:o?{_:`${s.lv} dB: <em>${ok?'clean enough':'too strong'}</em>`,E1B01:'Outside, and <em>not needed</em>'}:'Not spurious: <em>it is your voice</em>',ok:ok?'At least 43 dB below the fundamental.':'',no:ok?'':`${43+s.lv} dB over the limit. Filter it.`,say:[
        o?['E1B01','A spurious emission is <b>an emission outside the signal\'s necessary bandwidth that can be reduced or eliminated without affecting the information transmitted</b>. Remove this harmonic and nobody misses a word.']:['','The sidebands are inside the necessary bandwidth. Take them away and the message is gone, so they are not spurious.'],
        ['E1C10','Below 30 MHz, the mean power of a spur may be at most <b>-43 dB</b> relative to the fundamental. From 100 watts that is 5 milliwatts.']]};
    }
    if(s.tab==='fm'){
      const m=s.dev/s.af,ok=m<=1.0001,w=s.dev+s.af,x=k=>150+k*10;
      return{g:R(16,16,268,64,'face',4,1,'line',1)+R(x(-w),30,w*20,50,ok?'blue':'red',3,.25)+R(x(-s.dev),42,s.dev*20,38,ok?'blue':'red',3,.7)+L(150,22,150,80,'ink',2.5)
        +A(150,94,x(s.dev),94,'red',2)+T(146,98,`deviation ${fmt(s.dev,3)} kHz`,'end','red',12)+A(150,114,x(s.af),114,'blue',2)+T(146,118,`audio ${fmt(s.af,3)} kHz`,'end','blue',12)+T(150,136,'shaded: roughly the space it takes up'),
        eq:`${fmt(s.dev,3)} / ${fmt(s.af,3)} = <em>${m.toFixed(2)}</em>`,ok:ok?'Index is 1.0 or less: legal below 29.0 MHz.':'',no:ok?'':'Index is over 1.0: too wide below 29.0 MHz.',say:[
        ['E1C09','Modulation index is deviation divided by the modulating frequency. Below 29.0 MHz the highest allowed at the highest modulation frequency is <b>1.0</b>, so deviation can\'t exceed the top audio frequency.'],['','That keeps FM on 10 m narrow. Wide FM belongs above 29 MHz.']]};
    }
    const amp=(lab)=>R(100,30,100,56,'card',5,1,'ink',2)+P('M136 42 L136 74 L164 58 Z','ink',2)+L(100,58,136,58)+L(164,58,200,58)+T(150,24,lab,'middle','ink',12);
    if(s.part==='sell'){
      const ok=s.cert||s.ham;
      return{g:amp('covers bands below 144 MHz')+T(94,62,'drive','end')+T(206,62,'antenna','start')+R(40,100,104,24,s.cert?'okbg':'tint',4,1,s.cert?'ok':'line')+T(92,116,s.cert?'FCC certified':'not certified','middle',s.cert?'ok':'mute',12)+R(156,100,104,24,s.ham?'okbg':'tint',4,1,s.ham?'ok':'line')+T(208,116,s.ham?'ham-built':'factory-built','middle',s.ham?'ok':'mute',12),
        eq:ok?'A dealer <em>may sell it</em>':'<em>No sale</em>',ok:ok?(s.cert?'Certified amplifiers are fine.':'The one exception for an uncertified amplifier.'):'',no:ok?'':'Uncertified, and not ham-made.',say:[
        ['E1F03','Without FCC certification, a dealer may sell it only if <b>the amplifier is constructed or modified by an amateur radio operator for use at an amateur station</b>.'],['','A kit the dealer put together, or foreign paperwork, does not count.']]};
    }
    const t=Math.min(1500,s.full),x=w=>30+w*.096;
    return{g:T(30,20,`full output ${s.full} W`,'start','ink',12)+R(30,28,x(s.full)-30,20,'mute',3,.55)+L(x(1500),14,x(1500),108,'amber',2.5,'5 4')+T(x(1500),124,'1500 W','middle','ink',12)+T(30,70,`test it at ${t} W`,'start','red',13)+R(30,78,x(t)-30,20,'red',3)+T(150,144,'the lesser of the two'),
      eq:`Tested at <em>${t} W</em>`,say:[['E1F11','To be certified, an amplifier <b>must satisfy the FCC\'s spurious emission standards when operated at the lesser of 1500 watts or its full output power</b>.'],['',s.full>1500?'This one can do more than the legal limit, so it is tested at 1500 W.':'This one never reaches 1500 W, so it is tested flat out.']]};
  }});
};
