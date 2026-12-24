/* x-contest-dx: contest bands, where the action is on VHF, working a split pileup, and where logs and confirmations go.
   presets: tab band|vhf|pile|log, b 40|30|20|6|70|33, f MHz on 2 m, split, call full|two|long|grid, to spon|prog|lotw|mgr */
WIDGETS['x-contest-dx']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,BN={40:'40 m',30:'30 m',20:'20 m',6:'6 m',70:'70 cm',33:'33 cm'};
  lab(el,c,{title:'At the contest desk',lead:'Pick a band, find the crowd, break the pileup, then send the paperwork to the right place.',
  tabs:{band:'Which band',vhf:'VHF contest',pile:'Pileup',log:'Logs and cards'},D:{b:20,f:146,split:false,call:'two',to:'spon'},h:s=>({band:120,vhf:140,pile:160,log:120})[s.tab],
  ui:[{k:'b',opts:{40:'40 m',30:'30 m',20:'20 m',6:'6 m',70:'70 cm',33:'33 cm'},tab:'band'},{k:'f',t:'Tune 2 meters',min:144,max:148,step:.05,tab:'vhf',u:v=>v.toFixed(2)+' MHz'},
    {k:'split',tog:'DX station listens on another frequency',tab:'pile'},{k:'call',opts:{full:'“K1ABC”',two:'“BC, BC”',grid:'“K1ABC FN42”',long:'“DX DX DX this is…”'},tab:'pile'},
    {k:'to',opts:{spon:'To the contest sponsor',prog:'To another log program',lotw:'To LoTW',mgr:'To a DX QSL manager'},tab:'log'}],
  draw(s){
    if(s.tab==='band'){
      const no=String(s.b)==='30';let g=R(20,34,260,54,'face',4,1,'line',1);
      for(let i=0;i<(no?3:26);i++){const r=k=>{const z=Math.sin((i+1)*k)*43758.5;return z-Math.floor(z)},x=28+r(12.9)*244,h=no?14:14+r(78.2)*32;g+=L(x,88,x,88-h,no?'mute':'blue',3)}
      return{g:g+T(150,24,`${BN[s.b]} on a contest weekend`,'middle','ink',12)+T(150,108,no?'a refuge for everyone else':'packed with contest stations','middle',no?'ok':'mute',12),
        eq:no?'30 m: <em>no contesting</em>':`${BN[s.b]}: <em>contest away</em>`,say:[['E2C03','Contesting is generally kept off <b>30 meters</b>. (17 and 12 meters are contest-free too.)'],['','6 meters, 70 cm and 33 cm all have contest activity, so they are the wrong answers.']]};
    }
    if(s.tab==='vhf'){
      const act=f=>f<144.1||f>144.6?.04:.04+.96*Math.exp(-Math.pow((f-144.2)/.07,2)),x=f=>20+(f-144)*65,near=Math.abs(s.f-144.2)<.11,n=act(s.f);
      return{g:R(20,24,260,74,'face',3,1,'line',1)+R(x(144.05),24,x(144.4)-x(144.05),74,'okbg')+P(plot(p=>96-66*act(144+(p-20)/65),20,280,400),'blue',2)+L(x(s.f),18,x(s.f),98,'red',2.5)+T(x(144.4)+6,40,'calling frequency 144.200','start','ok',12)+L(x(144.2),30,x(144.2),24,'ok',2)+T(20,114,'144','start')+T(280,114,'148 MHz','end')+T(150,132,'SSB and CW activity in a contest'),
        eq:near?'<em>Here they are</em>':'<em>Quiet</em>',ok:near?'Weak-signal segment, beside the calling frequency.':'',no:near?'':'Hardly any SSB or CW here. Tune down.',say:[['E2C06','In a VHF/UHF contest, look <b>in the weak signal segment of the band, with most of the activity near the calling frequency</b>.'],['','Not the middle of the band and not the top.']]};
    }
    if(s.tab==='pile'){
      const ok=s.call==='full',sp=s.split;let g=R(16,36,268,58,'face',3,1,'line',1);
      for(let i=0;i<22;i++){const x=(sp?150:62)+((i*53)%96)*(sp?1.25:.42)-(sp?0:12);g+=L(x,94,x,94-14-((i*31)%24),'mute',2.5)}
      g+=L(70,94,70,46,'red',5)+T(70,28,'DX','middle','red',14)+T(sp?210:120,28,sp?'callers, 5 up':'callers','middle','mute',12)+T(150,112,sp?'you can hear the DX station':'the callers bury the DX station','middle',sp?'ok':'red',12)+T(150,142,{full:'“K1ABC”',two:'“BC, BC”',grid:'“K1ABC FN42”',long:'“DX DX DX this is K1ABC K1ABC K1ABC”'}[s.call],'middle',ok?'ok':'red',s.call==='long'?13:17);
      return{g,eq:ok&&sp?'<em>In the log</em>':ok?'Good call, <em>bad traffic</em>':'<em>Fix your call</em>',ok:ok&&sp?'A clear call on the right frequency.':'',no:ok?(sp?'':'Everyone is calling on top of the DX station.'):{two:'A partial call only makes the DX station ask again.',grid:'Nobody asked for your grid. It wastes time.',long:'Far too long.'}[s.call],say:[
        ['E2C11','In a contest or a pileup, <b>send your full call sign once or twice</b>. Nothing shorter, nothing longer.'],
        ['E2C10','DX stations work split <b>to separate the calling stations from the DX station</b>, <b>to improve operating efficiency by reducing interference</b>, and <b>because the DX station may be transmitting on a frequency that is prohibited to some responding stations</b>. All these choices are correct.']]};
    }
    const D={spon:['Cabrillo','contest sponsor','Use the <em>Cabrillo</em> format'],prog:['ADIF','other software','Use an <em>ADIF</em> file'],lotw:['confirmations','LoTW','<em>LoTW</em> takes them all'],mgr:['QSL cards','QSL manager','Ask the <em>QSL manager</em>']}[s.to];
    return{g:R(20,34,70,48,'card',3,1,'ink',2)+[46,56,66].map(y=>L(30,y+2,80,y+2,'line',2)).join('')+T(55,100,'your log','middle','ink',12)+A(98,58,196,58,'blue',3)+T(147,48,D[0],'middle','blue',14)+R(202,34,84,48,'okbg',4,1,'ok',2)+T(244,62,D[1],'middle','ink',11),
      eq:D[2],say:{spon:[['E2C07','Cabrillo is <b>a standard for submission of electronic contest logs</b>. C for contest.'],['','It does not set the rules, and it is not used during the contact.']],
        prog:[['E2C02','To exchange amateur radio log data between programs, the format is <b>ADIF</b>.'],['','NEC, ARLD and OCF are unrelated. For a contest entry use Cabrillo.']],
        lotw:[['E2C08','Logbook of The World can confirm <b>special event contacts between stations in the US</b>, <b>contacts between a US station and a non-US station</b>, and <b>contacts for Worked All States credit</b>. All these choices are correct.']],
        mgr:[['E2C05','A DX QSL manager\'s job is to <b>handle the receiving and sending of confirmations for a DX station</b>.'],['','They don\'t run the frequency or the pileup.']]}[s.to]};
  }});
};
