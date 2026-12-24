/* x-allowed-or-not: pick a transmission and change its conditions; the verdict lamp turns legal or not.
   presets: tab ss|enc|msg|rac|sta, f MHz (spread spectrum), to sat|rpt|aux|mesh, enc, what email|third|secret (mesh traffic), pay, gain (pecuniary interest), topic biz|pol|rel|lang, cert, rf own|gov, why exp|call|ve|upg */
WIDGETS['x-allowed-or-not']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,bd=[[28,29.7,'10 m'],[50,54,'6 m'],[144,148,'2 m'],[222,225,'1.25 m'],[420,450,'70 cm'],[902,928,'33 cm'],[1240,1300,'23 cm']];
  const lamp=(ok,t)=>C(262,34,15,ok?'ok':'red','card')+T(262,64,ok?'legal':'not legal','middle',ok?'ok':'red',12);
  lab(el,c,{title:'Legal or not?',lead:'Change one condition at a time and watch the lamp.',
  tabs:{ss:'Spread spectrum',enc:'Codes',msg:'Messages',rac:'RACES',sta:'STA'},D:{f:146,to:'mesh',enc:true,pay:false,gain:false,topic:'biz',cert:false,rf:'own',why:'upg'},h:s=>s.tab==='ss'?104:s.tab==='enc'?120:112,
  ui:[{k:'f',t:'Frequency',min:28,max:1300,log:1,tab:'ss',u:v=>fmt(v,3)+' MHz'},
    {k:'to',opts:{sat:'Commands to a satellite',rpt:'Commands to a repeater',aux:'Repeater audio link',mesh:'Mesh network'},tab:'enc'},{k:'enc',tog:'Hide the meaning',tab:'enc'},
    {k:'topic',opts:{biz:'To a business',pol:'Politics',rel:'Religion',lang:'In Spanish'},tab:'msg'},{k:'gain',tog:'You or your employer stand to gain money',tab:s=>s.tab==='msg'&&s.topic==='biz'},{k:'pay',tog:'You are paid to send it',tab:'msg'},
    {k:'cert',tog:'Certified by the civil defense organization',tab:'rac'},{k:'rf',opts:{own:'My license\'s frequencies',gov:'Local government channel'},tab:'rac'},
    {k:'why',opts:{exp:'Experimental communications',call:'Special event call',ve:'Two-person VE team',upg:'Waiting for an upgrade'},tab:'sta'}],
  draw(s){
    if(s.tab==='ss'){
      const x=f=>16+268*Math.log(f/28)/Math.log(1300/28),B=bd.find(b=>s.f>=b[0]*.995&&s.f<=b[1]*1.005),ok=s.f>=222;
      let g=R(x(28),34,x(222)-x(28),30,'badbg')+R(x(222),34,284-x(222),30,'okbg')+bd.map(([a,b,n],i)=>R(x(a),38,Math.max(5,x(b)-x(a)),22,a>=222?'ok':'red',1,.75)+T(x((a+b)/2),i%2?90:78,n,'middle','mute',10)).join('')+L(x(222),22,x(222),68,'ink',2)+T(x(222),16,'222 MHz','middle','ink',12);
      return{g:g+L(x(s.f),28,x(s.f),68,'blue',4),eq:`${fmt(s.f,3)} MHz: <em>${!ok?'not allowed':B?'allowed':'no ham band here'}</em>`,ok:ok&&B?`Spread spectrum is fine on ${B[2]}.`:'',no:ok?'':'Too low for spread spectrum.',say:[['E1F01','Spread spectrum is permitted <b>only on amateur frequencies above 222 MHz</b>. The 1.25 m band is where it starts.']]};
    }
    if(s.tab==='enc'){
      const sat=s.to==='sat',ok=!s.enc||sat,n={sat:'satellite',rpt:'repeater',aux:'repeater site',mesh:'mesh node'}[s.to];
      return{g:R(16,38,70,34,'card',4,1,'line')+T(51,59,s.to==='mesh'?'mesh node':s.to==='aux'?'repeater':'control','middle','ink',12)+A(90,55,128,55,ok?'ok':'red')+R(134,38,84,34,'card',4,1,'line')+T(176,59,n,'middle','ink',12)+T(108,98,s.enc?'x7#Qp!v9':{sat:'“beacon off”',rpt:'“repeater off”',aux:'“CQ CQ”',mesh:'“email, third-party traffic”'}[s.to],'middle',ok?'ok':'red',15)+lamp(ok),
        eq:ok?(s.enc?'Encryption <em>allowed</em>':'<em>In the clear</em>: fine'):'Encryption <em>prohibited</em>',ok:ok?(s.enc?'The one place it is allowed: nobody should be able to hijack a satellite.':'Anyone can read it.'):'',no:ok?'':'Its meaning is hidden, and this is not a satellite command.',say:[
        ['E1D02','Encrypted messages may be sent only as <b>telecommand signals from a space telecommand station</b>. Commands to a repeater on the ground don\'t qualify.'],
        ['E1F09','A mesh network can\'t carry <b>messages encoded to obscure their meaning</b>. Email and third-party traffic are fine.']]};
    }
    if(s.tab==='msg'){
      const biz=s.topic==='biz',ok=!s.pay&&!(biz&&s.gain),m={biz:'“Is your store open?”',pol:'“Vote on Tuesday”',rel:'“See you at church”',lang:'“Hola, ¿qué tal?”'}[s.topic];
      return{g:R(16,24,196,36,ok?'okbg':'badbg',8,1,ok?'ok':'red')+T(114,47,m,'middle',ok?'ok':'red',15)+(s.pay?T(114,84,'$ paid to send it','middle','red',13):biz&&s.gain?T(114,84,'$ money interest','middle','red',13):T(114,84,'no money involved','middle','ok',13))+lamp(ok),
        eq:ok?'<em>Go ahead</em>':'<em>Prohibited</em>',ok:ok?(biz?'Even a business can be called when nobody profits.':'The subject and the language are not the problem.'):'',no:ok?'':'Follow the money: that is what makes it illegal.',say:[
        ['E1F07','You may message a business <b>when neither the amateur nor their employer has a pecuniary interest in the communications</b>. Not $25, not $50: none.'],
        ['E1F08','Prohibited: <b>communications transmitted for hire or material compensation, except as otherwise provided in the rules</b>.'],['','Political content, religious content and other languages are all allowed.']]};
    }
    if(s.tab==='rac'){
      const ok=s.cert&&s.rf==='own';
      return{g:R(16,24,196,26,s.cert?'okbg':'badbg',4,1,s.cert?'ok':'red')+T(114,41,s.cert?'certified by civil defense':'not certified','middle',s.cert?'ok':'red',12)+R(16,60,196,26,s.rf==='own'?'okbg':'badbg',4,1,s.rf==='own'?'ok':'red')+T(114,77,s.rf==='own'?'on amateur frequencies':'on a government channel','middle',s.rf==='own'?'ok':'red',12)+lamp(ok),
        eq:ok?'<em>RACES station</em>':'<em>Not yet</em>',ok:ok?'Any class of license can do this.':'',no:ok?'':!s.cert?'The local civil defense organization has to certify the station.':'RACES gives you no extra channels.',say:[
        ['E1B09','RACES stations are <b>any FCC-licensed amateur station certified by the responsible civil defense organization for the area served</b>. Technicians too.'],
        ['E1B10','Under RACES you may use <b>all amateur service frequencies authorized to the control operator</b>. Nothing added, nothing taken away.']]};
    }
    const ok=s.why==='exp';
    return{g:R(24,18,178,76,'card',4,1,'line')+T(113,38,'Special Temporary Authority','middle','ink',12)+T(113,60,{exp:'to run an experiment',call:'for a special call sign',ve:'to test with two VEs',upg:'to use new privileges early'}[s.why],'middle','mute',12)+T(113,84,ok?'GRANTED':'NOT FOR THIS','middle',ok?'ok':'red',16)+lamp(ok).replace(/not legal|legal/,ok?'yes':'no'),
      eq:ok?'<em>That is what an STA is for</em>':'<em>Not an STA</em>',ok:ok?'It lets you try something the normal rules do not cover.':'',no:ok?'':'There is no STA for this.',say:[['E1F06','The FCC may issue a Special Temporary Authority <b>to provide for experimental amateur communications</b>.'],['','Special event calls, short-handed exam teams and early upgrades are the decoys.']]};
  }});
};
