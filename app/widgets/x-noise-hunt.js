/* x-noise-hunt: what each noise source looks like on a waterfall, the cure for car charging and motor noise, currents on cables, and a corroded joint mixing two AM stations.
   presets: tab look|cure|cable|bolt, src smps|net|arc, off (source unplugged), what car|motor, fix none|choke|line|cap, cur cm|dm, sh shielded, a b kHz, rust */
WIDGETS['x-noise-hunt']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG;
  lab(el,c,{title:'Noise detective',lead:'Each source leaves its own fingerprint. Learn the pattern, then fit the cure.',
  tabs:{look:'Patterns',cure:'Cures',cable:'Cables',bolt:'Rust'},D:{src:'smps',off:false,what:'car',fix:'none',cur:'cm',sh:false,a:1070,b:840,rust:true},h:180,
  ui:[{k:'src',opts:{smps:'Power supply',net:'Network gear',arc:'Arcing contacts'},tab:'look'},{k:'off',tog:'Unplug it',tab:'look'},
    {k:'what',opts:{car:'Car charging system',motor:'AC motor'},tab:'cure'},{k:'fix',opts:{none:'Nothing',choke:'Ferrite chokes',line:'AC-line filter',cap:'Series capacitor'},tab:'cure'},
    {k:'cur',opts:{cm:'Common mode',dm:'Differential mode'},tab:'cable'},{k:'sh',tog:'Shielded cable',tab:'cable'},
    {k:'a',t:'AM station 1',min:540,max:1700,step:10,tab:'bolt',u:v=>v+' kHz'},{k:'b',t:'AM station 2',min:540,max:1700,step:10,tab:'bolt',u:v=>v+' kHz'},{k:'rust',tog:'Corroded joint nearby',tab:'bolt'}],
  draw(s){
    if(s.tab==='look'){
      const r=seeded(21),NX=66,NY=20,on=y=>s.src==='arc'?[3,4,5,6,11,12,16,17,18].includes(y):true;let g=R(18,10,264,140,'#0d1b33',3);
      const wob=[14,31,37,52].map((x,k)=>y=>x+Math.round(1.6*Math.sin(y*.5+k*2)+(k===1&&y>9?3:0)));
      for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){let v=r()*.16;if(!s.off){if(s.src==='smps'&&x%11===5)v=.95;if(s.src==='smps'&&(x%11===4||x%11===6))v=.3;if(s.src==='net')wob.forEach((f,k)=>{if(f(y)===x)v=.9;else if(k%2&&Math.abs(f(y)-x)===1&&y%3)v=.6});if(s.src==='arc'&&on(y))v=.45+r()*.5}
        if(v>.1)g+=R(18+x*4,10+y*7,4.1,7.1,v>.75?'#ffe08a':v>.4?'#e58b3a':'#4d7fc4',0,Math.min(1,.25+v))}
      g+=T(150,164,'frequency →','middle','ink',12)+T(8,82,'time ↓','middle','ink',11).replace('<text ','<text transform="rotate(-90 8 78)" ');
      return{g,eq:s.off?'<em>Gone</em>. You found it.':{smps:'Evenly spaced <em>carriers</em>',net:'Wandering <em>signals</em>',arc:'Bursts across <em>everything</em>'}[s.src],say:[
        s.src==='smps'&&['E4E12','A series of carriers at regular intervals across a wide frequency range means <b>switch-mode power supplies</b>. The supply switches at one steady rate, and every harmonic of it shows up.'],
        s.src==='net'&&['E4E06','Computer network equipment causes <b>the appearance of unstable modulated or unmodulated signals at specific frequencies</b>. They drift, and they are not evenly spaced.'],
        s.src==='arc'&&['E4E10','Loud roaring or buzzing that comes and goes on the AC line: <b>arcing contacts in a thermostatically controlled device, a defective doorbell or doorbell transformer inside a nearby residence, or a malfunctioning illuminated advertising display</b>. All these choices are correct.'],
        ['','To track noise down, switch things off one at a time and watch for the pattern to vanish.']]};
    }
    if(s.tab==='cure'){
      const car=s.what==='car',ok=car?s.fix==='choke':s.fix==='line',dead=s.fix==='cap',lv=ok?.12:s.fix==='none'?1:.8,r=seeded(3),r2=seeded(4);
      let g=R(16,30,84,48,'card',7,1,'ink',2)+T(58,51,car?'Alternator':'AC motor','middle','ink',12)+T(58,67,car?'whine':'brush sparks')+R(204,30,80,48,'card',7,1,'ink',2)+T(244,51,car?'Battery':'AC line','middle','ink',12)+T(244,67,car?'and radio':'to the radio');
      g+=L(100,46,204,46,'ink',2.5)+L(100,64,204,64,'ink',2.5);
      if(s.fix==='choke')g+=[46,64].map(y=>R(136,y-7,32,14,'mute',5)).join('');if(s.fix==='line')g+=R(126,36,52,38,'card',5,1,'ok',2.5)+T(152,59,'filter','middle','ok',12);if(s.fix==='cap')g+=R(148,38,8,16,'card')+L(148,37,148,55,'red',2.5)+L(156,37,156,55,'red',2.5);
      g+=T(152,20,{none:'bare leads',choke:'ferrite chokes on the leads',line:'brute-force AC-line filter',cap:'capacitor in series'}[s.fix],'middle',ok?'ok':'ink',12);
      g+=T(20,104,'noise in the receiver','start','ink',12)+R(18,110,266,52,'face',4,1,'line',1)+(dead?'':P(plot(x=>136-22*lv*(r()*2-1)*(car?.6+.4*Math.sin(x*.4):Math.abs(Math.sin(x*.075))),20,282,262),ok?'ok':'red',1.4))+(dead?T(150,140,car?'quiet, but nothing charges':'quiet, but the motor is starved','middle','red',13):'');
      return{g,eq:ok?'<em>Cured</em>':s.fix==='none'?'Pick a cure':'Wrong cure',ok:ok?'Power gets through. RF noise doesn\'t.':'',no:ok||s.fix==='none'?'':dead?car?'A series capacitor blocks DC, so the battery would never charge.':'A small capacitor in series chokes off the 60 Hz power the motor needs.':car?'That filter is made for 120 V AC wiring, not for a car\'s DC charging leads.':'A choke alone is not enough for a sparking motor. It needs a full filter in its power leads.',say:[
        car&&['E4E04','Conducted noise from an automobile charging system is suppressed <b>by installing ferrite chokes on the charging system leads</b>.'],
        !car&&['E4E05','For a line-driven AC motor use <b>a brute-force AC-line filter in series with the motor\'s power leads</b>.'],['','Car: chokes. Motor: line filter. Switch the source and see.']]};
    }
    if(s.tab==='cable'){
      const cm=s.cur==='cm',Y=[52,76,100];let g=s.sh?R(40,34,220,84,'tint',10,1,'mute',3):'';
      Y.forEach((y,i)=>{const right=cm||i!==1,k=cm?'red':i===1?'blue':i===0?'red':'line';g+=L(24,y,276,y,'ink',2);if(cm||i<2)[70,140,210].forEach(x=>g+=right?A(x-14,y,x+16,y,k,3.5):A(x+16,y,x-14,y,k,3.5))});
      if(s.sh&&cm)g+=[90,170].map(x=>A(x,34,x+34,34,'red',3)+A(x,118,x+34,118,'red',3)).join('');
      if(cm)g+=[0,1,2].map(i=>P(`M${110-i*8} ${24-i*7} q40 -12 ${80+i*16} 0`,'red',1.8,'','none',.8-i*.2)+P(`M${110-i*8} ${128+i*7} q40 12 ${80+i*16} 0`,'red',1.8,'','none',.8-i*.2)).join('');
      g+=T(150,168,cm?'all the same way: the cable is an antenna':'out and back: the fields cancel','middle',cm?'red':'ok',13);
      return{g,eq:cm?'Common mode: it <em>radiates</em>':'Differential mode: it stays quiet',say:[
        cm&&['E4E08','Current that flows equally on all conductors of an unshielded multiconductor cable is <b>common-mode current</b>.'],
        cm&&['E4E07',`Shielding doesn't save you here. <b>Common-mode currents on the shield and conductors</b> cause shielded cables to radiate or receive interference.${s.sh?'':' Switch on the shield and look.'}`],
        !cm&&['','This is the normal current that does the work: out on one wire, back on another.'],['','Flip between the two and compare the arrows.']]};
    }
    const a=Math.max(s.a,s.b),b=Math.min(s.a,s.b),X=k=>18+k*.0755,pr=[[a+b,'sum'],[a-b,'difference'],[2*a-b,'']].filter(([f])=>f>0),in160=[a+b,2*a-b].find(f=>f>=1800&&f<=2000);
    let g=R(X(1800),40,X(2000)-X(1800),76,'okbg',0,1,'ok')+T(X(1900),32,'160 m','middle','ok',12)+L(18,116,284,116,'mute',1.5)+L(X(a),116,X(a),56,'blue',5)+L(X(b),116,X(b),56,'blue',5);
    if(s.rust)pr.forEach(([f])=>g+=L(X(f),116,X(f),84,'red',4));
    [0,1000,2000,3000].forEach(f=>g+=T(X(f)+(f?0:4),132,f/1000));g+=T(284,132,'MHz','end')+T(18,152,'blue: two local AM stations','start','blue',12)+T(18,170,s.rust?`red: new ones made by the rust, ${a+b} kHz and more`:'no joint, no new signals','start',s.rust?'red':'ink',12);
    return{g,eq:s.rust?`${a} + ${b} = <em>${a+b} kHz</em>`:'Only the real stations',no:s.rust&&in160?`One of them, ${in160} kHz, lands in the 160 meter band.`:'',ok:s.rust?'':'Clean or insulate the joint and the false signals stop.',say:[
      ['E4E11','AM broadcast signals combine when <b>nearby corroded metal connections are mixing and reradiating the broadcast signals</b>. Rust between two pieces of metal acts like a diode: a fence, a gutter, a tower joint.'],['','The stations are not at fault, and neither is your receiver.']]};
  }});
};
