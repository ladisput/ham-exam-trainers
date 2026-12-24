/* x-weak-signal-modes: how weak a signal each WSJT-X mode decodes, with its tones and purpose; timed transmit slots with a clock error; the FT8/FT4 VHF contest exchange.
   presets: tab mode|clock|test, m msk|q65|jt65|ft8|ft4|fst4|wspr, snr dB, job ft8|eme, off seconds of clock error, con (contest exchange on) */
WIDGETS['x-weak-signal-modes']=(el,c)=>{
  const{T,L,R,C,P,A}=XG;
  const M={wspr:['WSPR',-31,4,'propagation reports'],fst4:['FST4',-28,4,'LF and MF'],q65:['Q65',-27,65,'moonbounce (EME)'],jt65:['JT65',-25,65,'very weak signals'],ft8:['FT8',-21,8,'quick contacts'],ft4:['FT4',-17,4,'contests'],msk:['MSK144',-8,2,'meteor scatter']};
  const SAY={msk:[['E2D01','<b>MSK144</b> is the one designed for meteor scatter. A meteor trail lasts a blink, so it repeats a very short, fast message. It needs a stronger signal, but the ping is strong.']],
    q65:[['E2D03','<b>Q65</b> is designed for EME, bouncing signals off the Moon: faint, fluttering, and in no hurry.'],['E2E07','Q65 differs from JT65 because <b>multiple receive cycles are averaged</b>. Each pass adds a little more signal until the message appears.']],
    jt65:[['E2D05','JT65 <b>decodes signals with a very low signal-to-noise ratio</b>, far below what you can hear. The 65 is its number of tones, not hertz or baud.'],['E2D09','JT65 sends one of 65 audio tones at a time: that is <b>multitone AFSK</b>.']],
    ft4:[['E2E03','The 4 is <b>four-tone continuous-phase frequency shift keying</b>. FT8 has eight tones.']],
    fst4:[['E2E04','FST4 has <b>four-tone Gaussian frequency shift keying</b>, <b>variable transmit/receive periods</b> and <b>seven different tone spacings</b>. All these choices are correct.']],
    wspr:[['E2E05','<b>WSPR</b> does not support keyboard-to-keyboard operation. It is a beacon: call sign, location and power, sent so others can report how far it got.']],
    ft8:[['','FT8 is the everyday mode: eight tones, a 15-second cycle, and short fixed messages.']]};
  lab(el,c,{title:'How faint can it go?',lead:'0 dB means as strong as the noise. Slide the signal down and see which modes still decode, then tap one to meet it.',
  tabs:{mode:'Modes',clock:'Timing',test:'Contest'},D:{m:'ft8',snr:-12,job:'ft8',off:0,con:false},h:186,
  ui:[{k:'snr',t:'Signal compared with the noise',min:-35,max:5,tab:'mode',u:v=>v+' dB'},{k:'m',opts:{msk:'MSK144',ft4:'FT4',ft8:'FT8',jt65:'JT65',q65:'Q65',fst4:'FST4',wspr:'WSPR'},tab:'mode'},
    {k:'job',opts:{ft8:'FT8 on HF',eme:'Moonbounce'},tab:'clock'},{k:'off',t:'Your computer clock is off by',min:0,max:10,step:.5,tab:'clock',u:v=>v+' s'},{k:'con',tog:'VHF contest exchange',tab:'test'}],
  draw(s){
    if(s.tab==='mode'){
      const X=d=>62+(d+35)*5.6;let g='';
      Object.entries(M).forEach(([k,[n,th]],i)=>{const y=8+i*16,ok=s.snr>=th,me=k===s.m;g+=(me?R(4,y-3,292,16,'tint',3):'')+T(56,y+9,n,'end','ink',me?13:11)+R(X(th),y,X(5)-X(th),10,ok?'ok':'line',3)});
      g+=L(X(s.snr),2,X(s.snr),120,'red',2.5)+T(X(-30),132,'-30')+T(X(-20),132,'-20')+T(X(-10),132,'-10')+T(X(0),132,'0 dB');
      const[n,th,k,use]=M[s.m],r=seeded(k+3);let d='';for(let i=0;i<24;i++){const y=178-34*(k===2?(r()>.5?1:0):Math.floor(r()*k)/(k-1));d+=`${i?'L':'M'}${92+i*8.2} ${y.toFixed(1)} H${92+(i+1)*8.2}`}
      g+=P(d,'blue',2)+T(84,158,`${k} tones`,'end','blue',12)+T(84,172,'over time','end');
      const ok=s.snr>=th;
      return{g,alt:`${n} at ${s.snr} dB: ${ok?'decodes':'too weak'}`,eq:`${n}: <em>${use}</em>`,ok:ok?`At ${s.snr} dB, ${n} decodes.`:'',no:ok?'':`At ${s.snr} dB, ${n} is lost. It needs about ${th} dB.`,say:[...SAY[s.m],['','A green bar means that mode decodes at this strength.']]};
    }
    if(s.tab==='clock'){
      const e=s.job==='eme',p=e?60:15,X=t=>62+t*224/(p*4),good=s.off<=2;let g=T(56,42,'You','end','ink',12)+T(56,92,e?'Station':'Them','end','ink',12);
      for(let i=0;i<4;i++){g+=L(X(i*p),16,X(i*p),112,'line',1)+T(X(i*p),126,e?`${i}:00`:`:${String(i*p).padStart(2,'0')}`);const y=i%2?76:26,w=p*(e?.8:.85),o=i%2?0:s.off*(e?1:1);g+=R(X(i*p+o),y,X(w)-X(0),24,i%2?'blue':good?'ok':'red',4)+T(X(i*p+o)+(X(w)-X(0))/2,y+16,i%2?'they send':'you send','middle','card',10)}
      g+=L(X(4*p),16,X(4*p),112,'line',1)+T(150,150,e?'one-minute turns':`one cycle = ${p} seconds`,'middle','ink',13)+T(150,168,e?'the echo is far too weak to sort out by ear':'');
      return{g,eq:{_:good?'In step':`${s.off} s off: <em>no decode</em>`,E2E06:'<em>15 seconds</em>',E2D06:'Take turns <em>by the clock</em>'},ok:good?'Both ends know exactly when to send and when to listen.':'',no:good?'':'Your transmission no longer lines up with the slot the other station is decoding.',say:[
        ['E2E02','Nothing in the signal keeps the two stations in step. It is the <b>synchronization of computer clocks</b> that times transmit and receive, so set yours from the internet or GPS.'],
        !e&&['E2E06','An FT8 transmission cycle is <b>15 seconds</b>: four turns a minute.'],
        e&&['E2D06','EME contacts are made with <b>time-synchronous transmissions alternating between stations</b>. You send for a fixed period, then listen for one.']]};
    }
    const Q=s.con?[['CQ TEST','K1ABC','FN42'],['K1ABC','W9XYZ','EN37'],['W9XYZ','K1ABC','R FN42'],['K1ABC','W9XYZ','RR73']]:[['CQ','K1ABC','FN42'],['K1ABC','W9XYZ','EN37'],['W9XYZ','K1ABC','-11'],['K1ABC','W9XYZ','R-09']];
    let g=T(20,14,'to','start')+T(110,14,'from','start')+T(196,14,'then','start');Q.forEach((q,i)=>{const y=22+i*36,h=i>=1&&(s.con?i<3:i>1);g+=R(12,y,276,30,i%2?'tint':'face',5,1,'line',1)+T(20,y+20,q[0],'start','ink',14)+T(110,y+20,q[1],'start','ink',14)+T(196,y+20,q[2],'start',h?'red':'ink',14)});
    return{g,eq:s.con?'Exchange: <em>grid square</em>':'Exchange: signal report in dB',say:[
      s.con&&['E2D02','In a VHF contest the <b>grid square</b> replaces the signal-to-noise ratio in the message. Location is what scores points there.'],!s.con&&['','An ordinary contact trades signal-to-noise reports such as -11. Switch on the contest exchange and watch what takes their place.']]};
  }});
};
