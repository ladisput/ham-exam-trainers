/* x-control-links: remote control (latency, link failure, call sign), message forwarding, and who or what is allowed.
   presets: tab lat|fail|fwd|who, ms, min minutes on the air after the link fails, src 1-4 (where the message began), w id|auto|aux, m rtty|data|ssb|cw, cl n|t|g|e, suf none|st|r */
WIDGETS['x-control-links']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,ant=(x,y,col)=>P(`M${x} ${y} V${y-30} M${x-9} ${y-38} L${x} ${y-28} L${x+9} ${y-38}`,col||'ink',2.5);
  lab(el,c,{title:'Run a station you are not sitting at',lead:'Work the link, break it, pass a bad message along, and see what the rules say each time.',
  tabs:{lat:'Delay',fail:'Link fails',fwd:'Forwarding',who:'Who and what'},D:{ms:150,min:1,src:1,w:'id',m:'ssb',cl:'t',suf:'none'},h:s=>s.tab==='lat'?120:s.tab==='fail'?130:s.tab==='fwd'?120:110,
  ui:[{k:'ms',t:'Link delay',min:0,max:1000,step:50,tab:'lat',u:v=>v+' ms'},{k:'min',t:'Still transmitting after the link failed',min:0,max:10,step:.5,tab:'fail',u:v=>fmt(v,3)+(v===1?' minute':' minutes')},
    {k:'src',opts:{1:'From A',2:'From B',3:'From C',4:'From D'},tab:'fwd'},
    {k:'w',opts:{id:'Remote call sign',auto:'Third-party traffic',aux:'Auxiliary station'},tab:'who'},
    {k:'suf',opts:{none:'K1ABC',st:'K1ABC/CA',r:'K1ABC/R6'},tab:s=>s.tab==='who'&&s.w==='id'},{k:'m',opts:{rtty:'RTTY',data:'Data',ssb:'SSB',cw:'CW'},tab:s=>s.tab==='who'&&s.w==='auto'},
    {k:'cl',opts:{t:'Technician',g:'General',a:'Advanced',e:'Extra',n:'Novice'},tab:s=>s.tab==='who'&&s.w==='aux'}],
  draw(s){
    if(s.tab==='lat'){
      const x0=70,k=.13,d=s.ms*k,on=(y,sh,col)=>[[0,34],[46,12],[70,34]].map(([a,w])=>R(x0+a+sh,y,w,18,col,2)).join('');
      return{g:T(62,37,'your key','end','ink',12)+L(x0,42,285,42,'line',1)+on(24,0,'mute')+T(62,79,'on the air','end','ink',12)+L(x0,84,285,84,'line',1)+on(66,d,'blue')+(d>1?L(x0,50,x0,96,'red',1.5,'3 3')+L(x0+d,58,x0+d,96,'red',1.5,'3 3')+L(x0,100,x0+d,100,'red',3):'')+T(Math.max(x0+d/2,x0+36),116,`latency ${s.ms} ms`,'middle','red',12),
        eq:`Latency: <em>${s.ms} ms</em>`,say:[['E2C12','The delay between what the operator does and the change in the transmitted signal is <b>latency</b>.'],['','Jitter is latency that keeps changing. Hang time and anti-VOX belong to other circuits.']]};
    }
    if(s.tab==='fail'){
      const ok=s.min<=3,x=m=>30+m*24;
      return{g:R(20,14,62,24,'card',4,1,'line')+T(51,30,'operator','middle','ink',12)+L(86,26,136,26,'red',2.5,'5 5')+L(104,18,118,34,'red',3)+L(118,18,104,34,'red',3)+R(140,14,76,24,'card',4,1,'line')+T(178,30,'transmitter','middle','ink',12)+ant(240,42,s.min?'red':'mute')
        +R(30,66,72,16,'okbg')+R(102,66,168,16,'badbg')+R(30,69,s.min*24,10,ok?'blue':'red',2)+L(102,58,102,90,'ink',2)+T(102,104,'3 min','middle','ink',12)+T(30,104,'0')+T(270,104,'10 min')+T(150,124,'time since the control link was lost'),
        eq:`${fmt(s.min,3)} of <em>3 minutes</em>`,ok:ok?'Within the limit. The station has to shut itself off by 3 minutes.':'',no:ok?'':'Too long. It should have stopped at 3 minutes.',say:[['E1C08','If the control link malfunctions, a remotely controlled station may keep transmitting for <b>3 minutes</b> at most.'],['','So the far end needs a timer: with the link gone, you can\'t switch it off yourself.']]};
    }
    if(s.tab==='fwd'){
      let g='';['A','B','C','D'].forEach((n,i)=>{const x=40+i*73,on=i+1===+s.src,later=i+1>+s.src;if(i)g+=A(x-48,60,x-25,60,i>=+s.src?'blue':'line',2);g+=R(x-20,42,40,36,on?'badbg':'card',5,1,on?'red':'line',on?3:1.5)+T(x,66,n,'middle',on?'red':'ink',17)+T(x,96,on?'originates':later?'forwards':'',undefined,on?'red':'mute',11)});
      return{g:g+T(150,20,'an illegal message moves down the line','middle','ink',12),eq:`Station <em>${'ABCD'[s.src-1]}</em> is accountable`,say:[['E1A08',`Whoever put the message on the air first answers for it: <b>the control operator of the originating station</b> is primarily accountable. ${s.src<4?'The stations that only passed it along are not.':''}`],['','Move the starting point and the responsibility moves with it.']]};
    }
    if(s.w==='id'){const ok=s.suf==='none',id={none:'K1ABC',st:'K1ABC/CA',r:'K1ABC/R6'}[s.suf];
      return{g:R(16,34,70,30,'card',4,1,'line')+T(51,53,'you, Maine','middle','ink',12)+L(90,49,164,49,'blue',2,'5 4')+T(127,40,'internet','middle','blue',11)+R(168,34,84,30,'card',4,1,'line')+T(210,53,'rig, California','middle','ink',12)+ant(270,64)+T(150,94,`“CQ CQ de ${id}”`,'middle',ok?'ok':'mute',17),
        eq:ok?'<em>K1ABC</em>, nothing added':`${id}: not needed`,ok:ok?'Just your call sign.':'',say:[['E2C01','US operator, transmitter in the US: <b>no additional indicator is required</b>, even if the rig is across the country.'],['','State letters, a district number and an ARRL section are all invented extras here.']]};}
    if(s.w==='auto'){const ok=s.m==='rtty'||s.m==='data',n={rtty:'RTTY',data:'Data',ssb:'SSB',cw:'CW'}[s.m];
      return{g:R(16,34,92,30,'card',4,1,'line')+T(62,53,'no one at the key','middle','ink',11)+A(112,49,150,49,'mute')+R(154,34,72,30,ok?'okbg':'badbg',4,1,ok?'ok':'red')+T(190,54,n,'middle',ok?'ok':'red',15)+ant(256,64,ok?'ok':'red')+T(150,94,'message for a third party, automatic control'),
        eq:`${n}: <em>${ok?'allowed':'not allowed'}</em>`,ok:ok?'Third-party messages can go through on their own.':'',no:ok?'':'Automatic control plus third-party traffic needs RTTY or data.',say:[['E1C05','A station under automatic control may send third-party communications <b>only when transmitting RTTY or data emissions</b>.']]};}
    const ok=s.cl!=='n';
    return{g:['Novice','Technician','General','Advanced','Extra'].map((n,i)=>{const on={n:0,t:1,g:2,a:3,e:4}[s.cl]===i;return R(12+i*56,30,52,34,i?'okbg':'badbg',4,1,on?(i?'ok':'red'):'none',3)+T(38+i*56,51,n,'middle',i?'ok':'red',9.5)}).join('')+T(150,88,'control operator of an auxiliary station'),
      eq:ok?'<em>Allowed</em>':'<em>Not allowed</em>',ok:ok?'This class may run an auxiliary station.':'',no:ok?'':'Novice is the one class left out.',say:[['E1F10','<b>Only Technician, General, Advanced, or Amateur Extra class operators</b> may be the control operator of an auxiliary station.'],['','“Any licensed amateur” is the trap: a few people still hold Novice licenses.']]};
  }});
};
