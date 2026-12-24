/* x-ve-exams: walk an exam session (who may be tested, what to do in the room, pass or fail paperwork), who does what, and the VE's money and penalties.
   presets: tab room|res|org|own, cand rel|friend|emp|other, act warn|stop|close|none, pass, n VEs signing, r vec|ve|fcc|arrl, cost exam|class|book, honest */
WIDGETS['x-ve-exams']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,man=(x,y,col)=>C(x,y,8,col)+P(`M${x-13} ${y+30} Q${x-13} ${y+12} ${x} ${y+12} Q${x+13} ${y+12} ${x+13} ${y+30} Z`,col,1,'',col);
  lab(el,c,{title:'You are one of three examiners',lead:'Run the session: decide who sits down, what to do about trouble, and where the paper goes.',
  tabs:{room:'In the room',res:'After the test',org:'Who does what',own:'Money and honesty'},D:{cand:'other',brk:false,act:'none',pass:true,n:'3',r:'vec',cost:'exam',honest:true},h:s=>s.tab==='org'?124:138,
  ui:[{k:'cand',opts:{other:'Stranger',friend:'Friend',emp:'Employee',rel:'Relative'},tab:'room'},{k:'brk',tog:'Candidate ignores instructions',tab:s=>s.tab==='room'&&s.cand!=='rel'},{k:'act',opts:{none:'Do nothing',warn:'Warn',stop:'End that exam',close:'End every exam'},tab:s=>s.tab==='room'&&s.cand!=='rel'&&s.brk},
    {k:'pass',tog:'The candidate passed',tab:'res'},{k:'n',opts:{1:'1 VE signs',2:'2 VEs sign',3:'3 VEs sign'},tab:s=>s.tab==='res'&&s.pass},
    {k:'r',opts:{vec:'VEC',ve:'VE',fcc:'FCC'},tab:'org'},
    {k:'cost',opts:{exam:'Exam room and copies',class:'Teaching a class',book:'Study books'},tab:s=>s.tab==='own'&&s.honest},{k:'honest',tog:'Honest session',tab:'own'}],
  draw(s){
    const ves=(col)=>[0,1,2].map(i=>man(28+i*32,36,col||'blue')).join('')+T(60,86,'VEs: all three','middle','ink',12)+T(60,100,'are responsible','middle','ink',12);
    if(s.tab==='room'){
      const rel=s.cand==='rel',ok=!rel&&(!s.brk||s.act==='stop'),out=rel||s.brk&&(s.act==='stop'||s.act==='close'),all=s.brk&&!rel&&s.act==='close';
      const n={other:'stranger',friend:'friend',emp:'employee',rel:'relative'}[s.cand];
      return{g:ves()+man(180,36,out?'red':'ink')+man(228,36,all?'red':'mute')+man(270,36,all?'red':'mute')+R(160,68,122,8,'mute',1,.5)+T(180,92,n,'middle',out?'red':'ink',12)+T(249,92,'others')+(s.brk&&!rel?T(180,16,s.act==='stop'?'exam ended':'“no, I won\'t”','middle','red',12):'')+T(150,130,rel?'may not be examined by this VE':'','middle','red',12),
        eq:rel?'<em>Step aside</em>':s.brk?(s.act==='stop'?'<em>Ended at once</em>':{none:'<em>You must act</em>',warn:'<em>No warnings</em>',close:'<em>Too much</em>'}[s.act]):'<em>You may examine them</em>',
        ok:ok?(s.brk?'Only that candidate is out. The rest carry on.':'Friends, employees and strangers are all fine.'):'',no:ok?'':rel?'A VE may not test their own family.':{none:'Every administering VE has to keep the session proper.',warn:'The rule does not ask for a warning first.',close:'The other candidates did nothing wrong.'}[s.act],say:[
        ['E1E08','A VE may not administer an examination to <b>relatives of the VE as listed in the FCC rules</b>.'],
        ['E1E07','When a candidate fails to follow the examiner\'s instructions, <b>immediately terminate the candidate\'s examination</b>.'],
        ['E1E06','Responsibility for the session falls on <b>each administering VE</b>, not just a manager and not the VEC.']]};
    }
    if(s.tab==='res'){
      const three=+s.n===3,ok=!s.pass||three;
      const g=R(20,22,84,84,'card',2,1,s.pass?'ok':'red',2)+T(62,44,'application','middle','ink',12)+T(62,64,s.pass?'PASS':'FAIL','middle',s.pass?'ok':'red',17)+(s.pass?[0,1,2].map(i=>P(`M${32+i*22} 90 q4 -10 8 0 q4 6 8 -4`,i<+s.n?'blue':'line',2)).join(''):'')+T(62,122,s.pass?`${s.n} of 3 signatures`:'')+(s.pass?A(112,62,186,62,three?'ok':'line',3)+R(194,42,84,40,'card',4,1,three?'ok':'line',2)+T(236,67,'VEC','middle',three?'ok':'mute',17):A(112,62,186,62,'red',3)+man(236,44,'ink')+T(236,96,'the examinee','middle','ink',12));
      return{g,eq:!s.pass?'Give it <em>back</em>':three?'Off to the <em>VEC</em>':'Needs <em>three VEs</em>',ok:s.pass&&ok?'Certified by all three.':'',no:ok?'':'Not enough signatures yet.',say:s.pass?[
        ['E1E11','<b>Three VEs must certify that the examinee is qualified for the license grant and that they have complied with the administering VE requirements</b>. The VEs don\'t hand out licenses.'],
        ['E1E10','Then <b>submit the application document to the coordinating VEC according to the coordinating VEC instructions</b>. Not straight to the FCC, and the VEC is not there to grade it.']]
        :[['E1E05','No pass: <b>return the application document to the examinee</b>. Don\'t file it, forward it or destroy it.'],['','Press the switch to see what happens after a pass.']]};
    }
    if(s.tab==='org'){
      const on=k=>s.r===k,bx=(x,k,t)=>R(x,36,72,40,on(k)?'okbg':'card',5,1,on(k)?'ok':'line',on(k)?3:1.5)+T(x+36,61,t,'middle',on(k)?'ok':'ink',17);
      return{g:bx(16,'fcc','FCC')+bx(114,'vec','VEC')+bx(212,'ve','VE')+L(90,56,112,56,'mute',2)+A(188,56,210,56,'mute',2)+T(101,28,'agreement')+T(199,28,'accredits')+T(150,104,{vec:'an organization',ve:'a person',fcc:'the government'}[s.r],'middle','ink',14),
        eq:{vec:'VEC: an <em>organization</em>',ve:'VE: a <em>person</em>',fcc:'The FCC <em>stands back</em>'}[s.r],say:s.r==='vec'?[
        ['E1E03','A Volunteer Examiner Coordinator is <b>an organization that has entered into an agreement with the FCC to coordinate, prepare, and administer amateur operator license examinations</b>.'],
        ['E1E02','Keeping up the pools of questions for all US amateur exams is the job of <b>the VECs</b>, not the FCC or the ARRL.']]
        :s.r==='ve'?[['E1E04','To be accredited, <b>a VEC must confirm that the VE applicant meets FCC requirements to serve as an examiner</b>. It is not automatic, and the FCC gives no VE test.']]
        :[['','The FCC signs agreements with the VECs and grants the licenses. It doesn\'t write the question pools, accredit the VEs or run the sessions.']]};
    }
    const ok=s.honest&&s.cost==='exam';
    return{g:s.honest?R(30,34,104,60,'card',3,1,'line')+T(82,56,'receipt','middle','mute',12)+T(82,78,{exam:'room, copies',class:'class time',book:'books'}[s.cost],'middle','ink',14)+A(144,64,184,64,ok?'ok':'red',3)+T(236,60,ok?'paid back':'not paid','middle',ok?'ok':'red',16)+T(236,78,ok?'exam expense':'not an exam expense'):
      R(24,30,116,64,'badbg',3,1,'red')+T(82,54,'station license','middle','ink',12)+T(82,76,'REVOKED','middle','red',17)+R(160,30,116,64,'badbg',3,1,'red')+T(218,54,'operator license','middle','ink',12)+T(218,76,'SUSPENDED','middle','red',17),
      eq:s.honest?(ok?'<em>Reimbursed</em>':'<em>Your own cost</em>'):'You lose <em>both licenses</em>',ok:ok?'It went into giving the exam.':'',no:s.honest?(ok?'':'Teaching and study material are not exam costs.'):'The penalty for a fraudulent exam.',say:s.honest?[
      ['E1E01','VEs and VECs may be reimbursed for <b>preparing, processing, administering, and coordinating an examination for an amateur radio operator license</b>.']]
      :[['E1E09','Fraudulently giving or certifying an exam can bring <b>revocation of the VE\'s amateur station license grant and the suspension of the VE\'s amateur operator license grant</b>.'],['','The $1,000 fine and the year in prison are decoys.']]};
  }});
};
