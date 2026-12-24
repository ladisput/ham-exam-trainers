/* x-lf-bands: 2200 m and 630 m. EIRP against each band's limit, the UTC notice with its 30-day wait, phone across 630 m.
   presets: tab pw|utc|ph, b 2200|630, w transmitter watts, g antenna gain dBi, sent, day, km to power line system, f kHz */
WIDGETS['x-lf-bands']=(el,c)=>{
  const{T,L,R,C,P,A}=XG;
  lab(el,c,{title:'Get on 2200 and 630 meters',lead:'Tiny power limits, measured as EIRP, and a notice to file before your first transmission.',
  tabs:{pw:'Power',utc:'Before you transmit',ph:'Phone on 630 m'},D:{b:'630',w:100,g:-10,sent:false,day:0,km:5,f:475},h:s=>s.tab==='pw'?150:s.tab==='utc'?160:110,
  ui:[{k:'b',opts:{2200:'2200 m',630:'630 m'},tab:'pw'},{k:'w',t:'Transmitter power',min:1,max:500,log:1,tab:'pw',u:v=>fmt(v,3)+' W'},{k:'g',t:'Antenna gain',min:-30,max:0,step:1,tab:'pw',u:v=>v+' dBi'},
    {k:'sent',tog:'Notify the UTC: call sign and coordinates',tab:'utc'},{k:'day',t:'Days since the notice',min:0,max:45,step:1,tab:'utc',u:(v,s)=>s.sent?v:'not sent yet'},{k:'km',t:'Nearest power line (PLC) system',min:.2,max:5,step:.1,tab:'utc',u:v=>fmt(v,2)+' km'},
    {k:'f',t:'Your phone signal',min:473.5,max:477.5,step:.1,tab:'ph',u:v=>'centered on '+fmt(v,4)+' kHz'}],
  draw(s){
    if(s.tab==='pw'){
      const big=String(s.b)==='2200',lim=big?1:5,e=s.w*Math.pow(10,s.g/10),ok=e<=lim*1.003,x=v=>40+230*Math.max(0,Math.min(1,Math.log10(v/.01)/4.7));
      let g=T(40,14,'transmitter','start','mute',12)+R(40,20,x(s.w)-40,18,'mute',3,.55)+T(40,58,`after ${s.g} dBi of antenna: EIRP`,'start','ink',12)+R(40,64,Math.max(2,x(e)-40),22,ok?'blue':'red',3);
      g+=L(x(lim),50+12,x(lim),98,'ok',2.5)+T(x(lim),114,`limit ${lim} W EIRP`,'middle','ok',13)+[.01,.1,1,10,100].map(v=>L(x(v),122,x(v),127,'mute',1.5)+T(x(v),140,v+' W','middle','mute',10)).join('')+L(40,122,270,122,'mute',1.5);
      return{g,alt:`EIRP ${fmt(e,3)} watts, limit ${lim}`,eq:`<em>${fmt(e,3)} W EIRP</em> of ${lim} W allowed`,ok:ok?'Legal.':'',no:ok?'':'Too much. Turn down the transmitter.',say:[
        big?['E1A07','On 2200 m the maximum is <b>1 watt EIRP (equivalent isotropic radiated power)</b>. Big band number, small power.']:['E1A09','On 630 m the maximum is <b>5 watts EIRP (equivalent isotropic radiated power)</b>, except in some parts of Alaska. Smaller band number, bigger power.'],
        ['','EIRP counts what leaves the antenna, not what the transmitter makes. An answer in PEP is wrong for both bands.']]};
    }
    if(s.tab==='utc'){
      const near=s.km<=1,ok=s.sent&&s.day>=30&&!near,x=d=>30+d*5.33;
      let g=R(30,20,160,16,'badbg',3)+R(190,20,80,16,'okbg',3)+L(190,14,190,42,'ink',2)+T(110,12,'wait')+T(230,12,'may operate')+T(190,54,'day 30','middle','ink',12);
      g+=s.sent?C(x(s.day),28,8,'blue','card'):T(110,32,'no notice sent','middle','red',12);
      const X=60+s.km*42;g+=R(60,86,42,34,'badbg')+T(81,82,'1 km','middle','red',12)+L(30,120,280,120,'line',2)+P('M60 120 V84 M50 90 H70 M52 97 H68','ink',2)+T(60,136,'PLC system')+P(`M${X} 120 V92 M${X-7} 86 L${X} 94 L${X+7} 86`,near?'red':'blue',3)+T(Math.max(138,Math.min(X,268)),152,near?'you: too close':'you','middle',near?'red':'blue',12);
      return{g,alt:'Notice timeline and distance to a power line system',eq:ok?'You <em>may operate</em>':!s.sent?'<em>Notify the UTC</em> first':near?'The UTC tells you <em>no</em>':`Wait <em>${30-s.day} more day${s.day===29?'':'s'}</em>`,
        ok:ok?'30 days have passed and nobody objected.':'',no:ok?'':'Do not transmit yet.',say:[
        ['E1C07','Before using 630 or 2200 m, <b>operators must inform the Utilities Technology Council (UTC) of their call sign and the coordinates of the station</b>. Not the FCC, not the FAA.'],
        ['E1C03','You <b>may operate after 30 days, providing you have not been told that your station is within 1 kilometer of PLC systems using those frequencies</b>. Silence means yes; there is no approval letter to wait for.']]};
    }
    const x=k=>30+(k-472)*34.3;
    return{g:R(30,34,240,40,'okbg')+R(x(s.f-1.5),44,103,30,'blue',3)+T(x(s.f),64,'phone','middle','card',13)+T(30,92,'472 kHz','start')+T(270,92,'479 kHz','end')+T(150,24,'630 m: phone allowed everywhere','middle','ok',13),
      eq:'Phone on <em>the entire band</em>',ok:'Legal here, and anywhere else you slide it.',say:[['E1C12','Phone emissions are permitted in <b>the entire band</b>. There is no 3 kHz corner set aside for voice at the top or the bottom.']]};
  }});
};
