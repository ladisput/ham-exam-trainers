/* x-space-telecommand: who sends what between ground and space (telemetry down, telecommand up), one-way stations, and telecommand near the ground.
   presets: tab dir|one|low, way tm|tc|es, who space|beacon|tcs|rpt|fwd, low bal|sta|craft, w watts, lic, own, op (posted papers) */
WIDGETS['x-space-telecommand']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,dish=(x,y,col)=>P(`M${x-14} ${y-26} Q${x-4} ${y-6} ${x+16} ${y-14} M${x} ${y-12} V${y} M${x} ${y-14} L${x+8} ${y-28}`,col||'ink',2.5),sat=(x,y,col)=>R(x-9,y-8,18,16,'card',2,1,col||'ink',2)+R(x-36,y-6,24,12,'tint',1,1,col||'ink',1.5)+R(x+12,y-6,24,12,'tint',1,1,col||'ink',1.5);
  lab(el,c,{title:'Up is a command, down is a reading',lead:'Choose who is transmitting and watch which way the signal goes.',
  tabs:{dir:'Satellite',one:'One-way?',low:'Balloon and model'},D:{way:'es',who:'rpt',low:'bal',w:5,lic:true,own:false,op:false},h:s=>s.tab==='dir'?172:s.tab==='one'?120:140,
  ui:[{k:'way',opts:{tm:'Telemetry',tc:'Telecommand',es:'Ordinary contact'},tab:'dir'},
    {k:'who',opts:{space:'Space station',beacon:'Beacon',tcs:'Telecommand station',rpt:'Repeater',fwd:'Message forwarding'},tab:'one'},
    {k:'low',opts:{bal:'Balloon telemetry',sta:'Station run by telecommand',craft:'Model craft'},tab:'low'},
    {k:'w',t:'Transmitter power',min:.1,max:10,log:1,tab:s=>s.tab==='low'&&s.low==='craft',u:v=>fmt(v,2)+' W'},
    {k:'lic',tog:'Copy of the station license',tab:s=>s.tab==='low'&&s.low==='sta'},{k:'own',tog:'Licensee: name, address, phone',tab:s=>s.tab==='low'&&s.low==='sta'},{k:'op',tog:'Control operator: name, address, phone',tab:s=>s.tab==='low'&&s.low==='sta'}],
  draw(s){
    if(s.tab==='dir'){
      const w=s.way;let g=P('M0 160 Q150 128 300 160','ink',2,'','tint')+sat(150,30,w==='tm'?'blue':w==='tc'?'red':'ink');
      g+=w==='es'?dish(70,146,'blue')+dish(230,146,'blue')+A(84,112,132,48,'blue')+A(168,48,216,112,'blue')+T(62,168,'Earth station','middle','ink',12)+T(238,168,'Earth station','middle','ink',12):dish(150,140,w==='tc'?'red':'blue')+(w==='tm'?A(150,46,150,104,'blue',3)+T(162,72,'battery 7.4 V','start','blue',13)+T(162,88,'temperature 12 C','start','blue',13)+T(150,164,'listening on the ground','middle','ink',12):A(150,104,150,46,'red',3)+T(162,80,'“transponder on”','start','red',13)+T(150,164,'space telecommand station','middle','ink',12));
      const S={tm:['Telemetry: <em>measurements down</em>',[['E1D01','Telemetry is <b>one-way transmission of measurements at a distance from the measuring instrument</b>. Tele-metry, like a meter you read from far away.'],['','If it controls something, it is telecommand.']]],
        tc:['Telecommand: <em>orders up</em>',[['E1D03','A space telecommand station is <b>an amateur station that transmits communications to initiate, modify, or terminate functions of a space station</b>.'],['E1D10','Which stations may do it? <b>Any amateur station so designated by the space station licensee</b>. The owner of the satellite picks, not AMSAT or the ITU.']]],
        es:['Two <em>Earth stations</em>',[['E1D11','<b>Any amateur station, subject to the privileges of the class of operator license held by the control operator</b>, may be an Earth station. No course and no Extra ticket needed.'],['','It just talks through the satellite. It does not control it.']]]}[w];
      return{g,eq:S[0],say:S[1]};
    }
    if(s.tab==='one'){
      const ok=['space','beacon','tcs'].includes(s.who),n={space:'space station',beacon:'beacon',tcs:'telecommand',rpt:'repeater',fwd:'forwarding'}[s.who];
      return{g:R(20,38,96,34,ok?'okbg':'card',4,1,ok?'ok':'line')+T(68,59,n,'middle','ink',13)+A(122,48,196,48,'blue',3)+(ok?T(159,88,'nobody answers','middle','mute',12):A(196,64,122,64,'blue',3))+R(202,38,78,34,'card',4,1,'line')+T(241,59,ok?'anyone':'stations','middle','ink',13)+T(150,106,ok?'one-way':'two-way','middle',ok?'ok':'mute',13),
        eq:ok?'One-way: <em>allowed</em>':'<em>Two-way</em> by nature',ok:ok?'This station may transmit without a conversation.':'',no:ok?'':'It relays traffic between stations. It is not on the one-way list.',say:[['E1D12','One-way communications may come from <b>a space station, beacon station, or telecommand station</b>.']]};
    }
    if(s.low==='bal')return{g:P('M150 74 L138 58 Q118 14 150 10 Q182 14 162 58 Z','blue',2.5,'','tint')+L(150,74,150,92,'ink',2)+R(138,92,24,16,'card',2,1,'ink',2)+[0,1].map(i=>P(`M${172+i*12} 92 q8 8 0 16`,'blue',2.5)).join('')+T(208,104,'“K1ABC”','start','ok',15)+T(40,96,'balloon','start')+T(40,110,'telemetry','start'),
      eq:'Identify with the <em>call sign</em>',say:[['E1D04','A balloon-borne telemetry station has to send its <b>call sign</b> in its identification. Power and grid locator are optional extras.']]};
    if(s.low==='craft'){const ok=s.w<=1.001;return{g:P('M60 84 H128 L152 74 L128 64 H60 L50 46 H40 L46 74 L40 84 Z M84 74 L104 104 H92 L70 74 M88 64 L104 40 H94 L74 64','ink',2,'','tint')+R(200,56,60,40,'card',5,1,'ink',2)+C(216,76,6,'none','ink')+C(244,76,6,'none','ink')+L(230,56,230,24,'ink',2)+[0,1].map(i=>P(`M${190-i*12} 62 q-8 10 0 20`,ok?'blue':'red',2.5)).join('')+T(230,114,'transmitter')+T(150,134,`${fmt(s.w,2)} W of 1 W allowed`,'middle',ok?'ok':'red',13),
      eq:`${fmt(s.w,2)} W: <em>${ok?'legal':'too much'}</em>`,ok:ok?'Plenty for something you can see.':'',no:ok?'':'Over the model craft limit.',say:[['E1D06','Telecommand of a model craft is limited to <b>1 watt</b> of transmitter output.']]};}
    const n=[s.lic,s.own,s.op].filter(Boolean).length,ok=n===3;
    return{g:R(16,14,268,96,'tint',4,1,'line')+[['license copy',s.lic],['licensee',s.own],['control op',s.op]].map(([t,on],i)=>R(26+i*86,26,76,70,on?'card':'none',2,1,on?'ok':'line',on?2:1.5)+T(64+i*86,on?50:65,on?t:'missing','middle',on?'ink':'red',12)+(on?(i?T(64+i*86,68,'name, address')+T(64+i*86,82,'telephone'):T(64,72,'K1ABC','middle','mute',14)):'')).join('')+T(150,130,'posted at the station'),
      eq:`<em>${n} of 3</em> posted`,ok:ok?'All three are up.':'',no:ok?'':'All of them are required.',say:[['E1D05','A station operated by telecommand on or within 50 km of the Earth\'s surface must post <b>a photocopy of the station license</b>, plus <b>a label with the name, address, and telephone number of the station licensee</b> and <b>of the control operator</b>. All these choices are correct.']]};
  }});
};
