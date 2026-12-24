/* x-keying-bandwidth: a CW envelope and its spectrum (speed, rise time; Listen plays the clicks), FSK bandwidth from baud and shift, PSK phase flips and pulse shape, FT8's eight tones.
   presets: tab cw|fsk|psk|ft8, wpm, rise ms 0.3-12, shift Hz, baud, flip zero|peak, pulse sin|sq, sym 0-20 */
WIDGETS['x-keying-bandwidth']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,W=2*Math.PI;
  const K=lab(el,c,{title:'How wide is your signal?',lead:'Faster and sharper means wider. Soften the edges and watch the spectrum pull in.',
  tabs:{cw:'CW',fsk:'FSK',psk:'PSK',ft8:'FT8'},D:{wpm:20,rise:5,shift:170,baud:45,flip:'zero',pulse:'sin',sym:20},h:190,
  ui:[{k:'rise',t:'Rise and fall time',min:.3,max:12,log:1,tab:'cw',u:v=>fmt(v,2)+' ms'},{k:'wpm',t:'Keying speed',min:5,max:40,tab:'cw',u:v=>v+' WPM'},
    {k:'baud',t:'Baud',min:45,max:9600,log:1,tab:'fsk',u:v=>fmt(Math.round(v))},{k:'shift',t:'Frequency shift',min:50,max:6000,log:1,tab:'fsk',u:v=>fmt(Math.round(v))+' Hz'},
    {k:'flip',opts:{zero:'Flip at zero crossing',peak:'Flip at the peak'},tab:'psk'},{k:'pulse',opts:{sin:'Sinusoidal pulses',sq:'Square pulses'},tab:'psk'},{k:'sym',t:'Symbols sent',min:1,max:20,tab:'ft8',u:v=>v}],
  draw(s){
    const lb=el.querySelector('.lis');if(lb)lb.style.display=s.tab==='cw'?'':'none';
    if(s.tab==='cw'){
      const tr=s.rise,X=t=>20+t*2.6,d=36,env=t=>{const u=t-12;return u<0||u>d+tr?0:u<tr?.5-.5*Math.cos(Math.PI*u/tr):u<d?1:.5+.5*Math.cos(Math.PI*(u-d)/tr)};
      let g=P(plot(x=>42-26*env((x-20)/2.6)*Math.cos(x*1.7),20,170,900),'blue',1.3)+P(plot(x=>42-26*env((x-20)/2.6),20,170,300),'red',2)+T(184,38,'one dit,','start','ink',12)+T(184,54,'edges magnified','start');
      const Td=1200/s.wpm,S=f=>{f=Math.abs(f)/1000;const a=1/Math.sqrt(1+(Math.PI*f*Td)**2),q=2*f*tr;return 20*Math.log10(a/(1+q*q))},Y=v=>164-Math.max(0,v+62)*1.45,F=x=>(x-150)/130*1000;
      g+=R(20,74,260,90,'face',4,1,'line',1)+P(plot(x=>Y(S(F(x))),20,280,260)+'L280 164 L20 164 Z','red',2,'','badbg')+R(150-2*s.wpm*.13,74,4*s.wpm*.13,90,'ok',0,.35)+T(20,178,'-1 kHz','start')+T(150,178,'your frequency','middle','ink',11)+T(280,178,'+1 kHz','end');
      const click=tr<2;
      return{g,eq:{_:click?'<em>Key clicks</em> up and down the band':`4 x ${s.wpm} WPM = about <em>${4*s.wpm} Hz</em>`,E8C05:'4 x 13 = <em>52 Hz</em>'},ok:click?'':tr>=4?'Smooth edges: little reaches the neighbors.':'',no:click?'The edges are nearly vertical, so every dit starts and ends with a click heard far away.':'',say:[
        ['E8C05',`Rule of thumb: CW bandwidth is about 4 times the speed. ${s.wpm} WPM takes about <b>${4*s.wpm} Hz</b> (the green strip).`],
        ['E8D04','An extremely short rise or fall time causes <b>the generation of key clicks</b>.'],['E8D05','The cure: <b>increase keying waveform rise and fall times</b>. A filter at the output can\'t help, because the clicks sit right beside your signal.'],
        ['E8C12','Two things set the bandwidth of a CW signal: <b>keying speed and shape factor (rise and fall time)</b>. You have a slider for each.']]};
    }
    if(s.tab==='fsk'){
      const b=Math.round(s.baud),h=Math.round(s.shift),bw=b+1.2*h,k=236/Math.max(bw,1);
      let g=T(32,20,'baud','start','blue',12)+R(32,28,b*k,30,'blue',3)+T(268,20,'1.2 x shift','end','red',12)+R(32+b*k,28,1.2*h*k,30,'red',3)+A(150,76,32,76,'ink',2)+A(150,76,268,76,'ink',2)+T(150,96,`${fmt(bw/1000,5)} kHz`,'middle','ink',18);
      const X=f=>150+f/bw*200;g+=L(20,172,280,172,'mute',1.5)+P(plot(x=>{const f=(x-150)/200*bw,w=Math.max(b*.24,bw*.03);return 172-50*Math.min(1.1,Math.exp(-(((f-h/2)/w)**2))+Math.exp(-(((f+h/2)/w)**2)))},20,280,260),'blue',2.2,'','tint')+T(150,186,'the two tones on the air');
      return{g,eq:`${fmt(b)} + 1.2 x ${fmt(h)} = <em>${fmt(bw/1000,5)} kHz</em>`,say:[['E8C07',`Bandwidth = baud + 1.2 x shift = ${fmt(b)} + ${fmt(1.2*h)} = ${fmt(bw)} Hz, which is <b>${fmt(bw/1000,5)} kHz</b>.`],['','Both parts matter. Slide each one and see which takes up more of the bar.']]};
    }
    if(s.tab==='psk'){
      const z=s.flip==='zero',sn=s.pulse==='sin',x0=150,ph=z?0:Math.PI/2,w=W/26;
      const e=x=>sn?Math.abs(Math.sin(Math.min(1,Math.abs(x-x0)/110)*Math.PI/2)):1,wide=sn?(z?14:20):z?44:80;
      let g=L(20,46,280,46,'line',1)+P(plot(x=>46-32*e(x)*(x<x0?1:-1)*Math.sin((x-x0)*w+ph),20,280,900),'blue',2)+L(x0,8,x0,84,'red',1.5,'4 3')+T(x0,98,'phase flips here','middle','red',12);
      g+=L(20,168,280,168,'mute',1.5)+P(plot(x=>{const d=Math.abs(x-150);return 168-56*(sn?Math.exp(-((d/wide)**2)):Math.max(Math.exp(-((d/14)**2)),.62/(1+(d/wide)**2)))},20,280,260),'red',2,'','badbg')+T(150,184,sn&&z?'narrow':sn?'a little wider':z?'wide':'splatter');
      return{g,eq:sn&&z?'Minimum <em>bandwidth</em>':'Wider than it needs to be',ok:sn&&z?'No sudden jump anywhere in the wave.':'',no:sn&&z?'':z?'The wave starts its next cycle at full strength in the wrong direction: a sharp corner.':sn?'Shaping hides most of it, but the zero crossing is still the smoothest place to flip.':'The wave leaps from top to bottom in an instant. Jumps cost bandwidth.',say:[
        ['E8C03','Change the phase at the zero crossing of the RF signal <b>to minimize bandwidth</b>. There, the wave is passing through zero anyway.'],['E8C04','PSK31 stays narrow through <b>use of sinusoidal data pulses</b>: the signal fades to nothing just as the phase flips.']]};
    }
    const r=seeded(4);let g=T(20,14,'eight tones, 6.25 Hz apart','start','ink',12);
    for(let i=0;i<8;i++)g+=L(56,30+i*13,284,30+i*13,'line',1)+T(50,34+i*13,`tone ${8-i}`,'end','mute',10);
    for(let i=0;i<20;i++){const t=Math.floor(r()*8);if(i<s.sym)g+=R(58+i*11.3,24+t*13,10.4,12,'red',2)}
    g+=T(170,146,'time →')+R(20,158,264,14,'tint',3,1,'line',1)+R(150,158,264*50/2500,14,'red',1)+T(20,186,'one voice channel','start')+T(152,186,'FT8','middle','red',12);
    return{g,eq:'8 x 6.25 Hz = <em>50 Hz</em>',say:[['E8C06','An FT8 signal is about <b>50 Hz</b> wide: eight tones packed close together, sent one at a time.'],['','The wrong answer 2.4 kHz is the width of the whole voice channel that FT8 signals share.']]};
  }});
  el.querySelector('svg.circ').insertAdjacentHTML('afterend','<div class="row" style="margin-top:8px"><button class="smb lis">▶ Listen</button></div>');
  el.querySelector('.lis').onclick=()=>{const a=audioCtx();if(!a)return;const s=K.st,o=a.createOscillator(),g=a.createGain(),v=a.createGain(),u=1.2/s.wpm,r=Math.min(s.rise/1000,u*.45);let t=a.currentTime+.06;const t0=t;o.frequency.value=600;v.gain.value=.25;g.gain.setValueAtTime(0,t);o.connect(g).connect(v).connect(a.destination);
    const curve=up=>Float32Array.from({length:32},(_,i)=>{const q=.5-.5*Math.cos(Math.PI*i/31);return up?q:1-q});
    '-.-. --.-'.split('').forEach(ch=>{if(ch===' '){t+=2*u;return}const d=ch==='-'?3*u:u;g.gain.setValueCurveAtTime(curve(true),t,r);g.gain.setValueCurveAtTime(curve(false),t+d,r);t+=d+u});o.start(t0);o.stop(t+.1)};
};
