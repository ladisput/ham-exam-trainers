/* x-hf-digital: four HF modes compared by width and by time to send a message, PSK31's variable-length letters, direct vs. audio FSK, and an ALE radio scanning.
   presets: tab cmp|code|fsk|ale, ch characters, bin (binary file), l letter, how dir|aud, bit 0|1, t scan step 0-12, call me|other */
WIDGETS['x-hf-digital']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,M=[['FT8',50,.43],['RTTY 170/45',250,6],['MFSK16',316,3.9],['PACTOR IV',2400,690]];
  const V={e:'11',t:'101',a:'1011',h:'101011',z:'111010101',Q:'111011101'},F=['3.6','7.1','10.1','14.1','18.1'];
  const tm=v=>v<1?'under 1 s':v<90?fmt(v,2)+' s':v<5400?fmt(v/60,2)+' min':fmt(v/3600,2)+' h';
  lab(el,c,{title:'Pick a mode for the job',lead:'Same message, very different signals. Change its length and compare how wide each mode is and how long it takes.',
  tabs:{cmp:'Compare',code:'Letters',fsk:'FSK',ale:'ALE'},D:{ch:200,bin:false,l:'e',how:'dir',bit:0,t:0,call:'me'},h:178,
  ui:[{k:'ch',t:'Message length',min:10,max:5000,log:1,tab:'cmp',u:v=>Math.round(v)+' characters'},{k:'bin',tog:'It is a binary file',tab:'cmp'},
    {k:'l',opts:{e:'e',t:'t',a:'a',h:'h',z:'z',Q:'Q'},tab:'code'},{k:'how',opts:{dir:'Direct FSK',aud:'Audio FSK'},tab:'fsk'},{k:'bit',opts:{1:'Send mark',0:'Send space'},tab:'fsk'},
    {k:'t',t:'Scanning',min:0,max:12,tab:'ale',u:(v,s)=>`step ${v}`},{k:'call',opts:{me:'Calling you (W7QQ)',other:'Calling K5ZZ'},tab:'ale'}],
  draw(s){
    if(s.tab==='cmp'){
      let g=T(90,12,'width, to scale','start')+T(292,12,'time to send','end');
      M.forEach(([n,w,cps],i)=>{const y=24+i*32,no=s.bin&&i<3;g+=T(82,y+15,n,'end',no?'mute':'ink',12)+R(90,y,Math.max(3,w*.054),20,no?'line':i===3?'blue':'red',2)+T(i===3?160:96+w*.054,y+15,`${w} Hz`,i===3?'middle':'start',i===3?'card':'ink',11)+T(292,y+15,no?'can\'t':tm(s.ch/cps),'end',no?'red':'ink',12)});
      g+=T(90,162,'0','middle')+T(90+1000*.054,162,'1 kHz')+T(90+2000*.054,162,'2 kHz')+L(90,148,226,148,'mute',1);
      return{g,eq:{_:s.bin?'Binary file: <em>PACTOR</em>':`${Math.round(s.ch)} characters: <em>${tm(s.ch/690)}</em> to ${tm(s.ch/.43)}`,E2E10:'Narrowest here: <em>FT8</em>',E2E13:'Fastest here: <em>PACTOR IV</em>'},say:[
        s.bin&&['E2E08','<b>PACTOR</b> can transfer binary files. It checks every block and repeats the bad ones, so the file arrives exactly as sent. RTTY, PSK31 and AMTOR just send typed characters.'],
        ['E2E10','<b>FT8</b> is the narrowest of these, about 50 Hz. Dozens of them fit in one voice channel.'],
        ['E2E13','<b>PACTOR IV</b> has the highest data throughput when conditions are clear. It fills a whole voice channel to do it.'],['','Speeds are typical figures.']]};
    }
    if(s.tab==='code'){
      const b=V[s.l],r=BAUD(s.l.toUpperCase()),row=(y,bits,k)=>[...bits].map((x,i)=>R(24+i*28,y,25,28,x==='1'?k:'face',4,1,'line',1)+T(36.5+i*28,y+20,x,'middle',x==='1'?'card':'ink',14)).join('');
      return{g:T(24,20,'PSK31','start','ink',13)+row(28,b,'blue')+T(24,72,`${b.length} bits`,'start','blue',12)+T(24,108,'RTTY','start','ink',13)+row(116,r,'red')+T(24,160,'5 bits, every time','start','red',12)+T(276,20,`letter ${s.l}`,'end','ink',16),
        eq:`${s.l} in PSK31: <em>${b.length} bits</em>`,say:[['E2E09','<b>PSK31</b> uses variable-length character coding: common letters like e are short, rare ones like Q are long. Morse code works the same way.'],['','Tap through the letters. The PSK31 row stretches; the RTTY row never does.']]};
    }
    if(s.tab==='fsk'){
      const d=s.how==='dir',m=+s.bit===1,B=(x,w,t,u,k)=>R(x,26,w,40,'card',6,1,k||'ink',k?3:2)+T(x+w/2,44,t,'middle','ink',12)+T(x+w/2,58,u);
      let g=d?B(12,70,'Keyboard','1s and 0s')+A(84,46,112,46,'red')+B(116,76,'VFO','shifts itself','red')+A(194,46,210,46,'mute')+B(214,74,'Amplifier','')
        :B(12,70,'Computer','two tones','red')+A(84,46,112,46,'red')+B(116,76,'SSB input','audio')+A(194,46,210,46,'mute')+B(214,74,'Transmitter','');
      const x=m?172:128;g+=T(47,84,d?`bit ${m?1:0}`:`${m?2125:2295} Hz tone`,'middle','red',12);
      g+=L(20,154,280,154,'mute',1.5)+P(plot(q=>154-46*Math.exp(-Math.pow((q-x)/5,2)),20,280,260),'blue',2.5,'','tint')+L(128,154,128,102,'line',1,'3 3')+L(172,154,172,102,'line',1,'3 3')+T(128,170,'space')+T(172,170,'mark')+T(284,120,'on the air:','end')+T(284,134,'170 Hz shift','end');
      return{g,eq:{_:d?'The <em>VFO</em> moves':'The <em>audio tone</em> moves',E2E01:'<em>FSK</em>'},say:[
        ['E2E11','The difference is where the shift happens. <b>Direct FSK modulates the transmitter VFO</b>. Audio FSK leaves the VFO alone and shifts the audio tone fed to an SSB transmitter. On the air they look the same.'],
        ['E2E01','Either way the signal hops between two frequencies. <b>FSK</b> is the modulation used for data emissions below 30 MHz.']]};
    }
    const me=s.call==='me',hit=me&&s.t>=8,i=hit?3:s.t%5;let g=T(150,16,hit?'awake on 14.1 MHz':'speaker silent, scanning','middle',hit?'ok':'ink',14);
    F.forEach((f,k)=>{const x=10+k*57;g+=R(x,54,52,38,k===i?(hit?'ok':'red'):'face',6,1,'line',1)+T(x+26,78,f,'middle',k===i?'card':'ink',14)});
    g+=P(`M${36+i*57} 50 l-7 -11 h14 z`,'red',1,'','red')+(s.t>=6?A(207,146,207,98,me?'ok':'mute')+T(207,162,me?'W7QQ, W7QQ':'K5ZZ, K5ZZ','middle','ink',12):T(207,162,'(no call yet)'))+T(20,110,'MHz','start');
    return{g,eq:hit?'Call sign heard: <em>radio on</em>':s.t>=8?'Not for you: keep scanning':'Scanning the list',say:[['E2E12','<b>ALE constantly scans a list of frequencies, activating the radio when the designated call sign is received</b>. (ALE: automatic link establishment.)'],['',me?'Slide the scan forward. The call arrives on 14.1 MHz.':'A call for somebody else doesn\'t wake it.']]};
  }});
};
