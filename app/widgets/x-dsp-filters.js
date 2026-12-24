/* x-dsp-filters: a low-pass FIR filter's response computed from its number of taps, the tapped delay line stepping a sample along, equal delay (FIR) vs. unequal, and an FFT view.
   presets: tab taps|line|delay|fft, n taps 5-161, st step 0-6, kind fir|other, a b c tone levels 0-1, view time|freq */
WIDGETS['x-dsp-filters']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,memo={},FC=.2;
  const taps=n=>memo[n]||(memo[n]=(()=>{const m=(n-1)/2,h=[];for(let i=0;i<n;i++){const k=i-m;h.push((k?Math.sin(2*Math.PI*FC*k)/(Math.PI*k):2*FC)*(.54+.46*Math.cos(Math.PI*k/(m+1))))}const s=h.reduce((a,b)=>a+b);return h.map(x=>x/s)})());
  const mag=(n,f)=>{const h=taps(n),m=(n-1)/2;let a=0;for(let i=0;i<n;i++)a+=h[i]*Math.cos(2*Math.PI*f*(i-m));return Math.abs(a)};
  lab(el,c,{title:'A filter made of math',lead:'No coils or capacitors here. A DSP filter delays the samples, multiplies them and adds them up.',
  tabs:{taps:'Sharpness',line:'Taps',delay:'Delay',fft:'FFT'},D:{n:15,st:2,kind:'fir',a:1,b:.6,c:.3,view:'time'},h:170,
  ui:[{k:'n',t:'Number of taps',min:5,max:161,step:2,tab:'taps',u:v=>v},{k:'st',t:'Clock steps',min:0,max:6,tab:'line',u:v=>v},{k:'kind',opts:{fir:'FIR filter',other:'Analog-style filter'},tab:'delay'},
    {k:'view',opts:{time:'Time view',freq:'Frequency view (FFT)'},tab:'fft'},{k:'a',t:'1 kHz tone',min:0,max:1,step:.05,tab:'fft',u:v=>Math.round(v*100)+'%'},{k:'b',t:'3 kHz tone',min:0,max:1,step:.05,tab:'fft',u:v=>Math.round(v*100)+'%'},{k:'c',t:'7 kHz tone',min:0,max:1,step:.05,tab:'fft',u:v=>Math.round(v*100)+'%'}],
  draw(s){
    if(s.tab==='taps'){
      const X=f=>30+f*504,Y=v=>132-108*v,k=(()=>{let a=0,b=0;for(let f=.1;f<.5;f+=.001){const m=mag(s.n,f);if(!a&&m<.9)a=f;if(!b&&m<.1){b=f;break}}return[a,b||.5]})(),hz=Math.round((k[1]-k[0])*12000),q=mag(s.n,.25);
      const g=R(30,16,252,116,'face',4,1,'line',1)+R(X(k[0]),16,X(k[1])-X(k[0]),116,'red',0,.13)+P(plot(x=>Y(mag(s.n,(x-30)/504)),30,282,126),'blue',3)+L(X(.1),132,X(.1),36,'ok',4)+L(X(.25),132,X(.25),Y(.9*Math.max(q,.01)),'red',4)+T(X(.1),148,'wanted','middle','ok',12)+T(X(.25),148,'neighbor','middle','red',12)+T(156,166,`the slope is ${fmt(hz,2)} Hz wide`,'middle','ink',12);
      return{g,alt:`${s.n} taps`,eq:`${s.n} taps: <em>${s.n>60?'sharp':s.n>25?'fair':'soft'}</em>`,ok:q<.1?'The neighbor is gone.':'',no:q<.1?'':`${Math.round(q*100)}% of the neighbor still gets through.`,say:[['E7F14','Want a sharper filter response? Use <b>more taps</b>. Each one gives the math one more sample to work with, and the slope gets steeper.'],['','This curve is calculated from the taps, not drawn by hand.']]};
    }
    if(s.tab==='line'){
      const sig=[0,0,0,0,1,.3,-.6,-1,-.2,.7,.4],w=[.1,.2,.4,.2,.1],now=[0,1,2,3,4].map(i=>sig[4+s.st-i]);let g=T(12,22,'samples in','start');
      now.forEach((v,i)=>{const x=22+i*56,me=s.st===i;g+=(i?A(x-20,46,x-3,46,'mute',2):'')+R(x,30,34,32,me?'red':'card',5,1,me?'red':'ink',2)+T(x+17,51,v.toFixed(1),'middle',me?'card':'ink',13)+L(x+17,62,x+17,76,'mute',1.5)+C(x+17,88,12,'tint','line',1)+T(x+17,92,'×'+w[i],'middle','ink',9)+L(x+17,100,x+17,114,'mute',1.5)+T(x+17,24,i?`tap ${i+1}`:'','middle','mute',10)});
      const o=now.reduce((a,v,i)=>a+v*w[i],0);g+=R(22,114,258,24,'tint',5)+T(151,131,'add them all','middle','ink',12)+T(151,160,`output = ${o.toFixed(2)}`,'middle','blue',15);
      return{g,eq:`Step ${s.st}: output <em>${o.toFixed(2)}</em>`,say:[['E7F13','Each box holds the sample one clock tick longer than the box before. That is what taps are for: they <b>provide incremental signal delays for filter algorithms</b>.'],['','Slide the clock and follow the red sample from tap to tap.']]};
    }
    if(s.tab==='delay'){
      const f=s.kind==='fir',W=(x,d1,d2)=>-Math.sin((x-d1)/62*2*Math.PI)*15-Math.sin((x-d2)/62*6*Math.PI)*8;
      const g=T(16,14,'in: a low tone plus a high one','start','ink',12)+P(plot(x=>48+W(x,16,16),16,284,300),'blue',2.5)+T(16,96,'out','start','ink',12)+P(plot(x=>126+W(x,f?46:58,f?46:23),16,284,300),f?'ok':'red',2.5)+T(150,164,f?'same shape, just later':'the low tone came out later than the high one','middle',f?'ok':'red',12);
      return{g,eq:f?'Every frequency <em>equally late</em>':'Different delays: <em>shape ruined</em>',say:[f&&['E7F12','<b>FIR filters can delay all frequency components of the signal by the same amount</b>. The waveform keeps its shape, which matters a lot for data.'],['',f?'Switch to the other filter and compare.':'Both tones are still there at full strength. Only their timing changed.']]};
    }
    const t=s.view==='time',X=k=>30+k*28,lv=[[1,s.a],[3,s.b],[7,s.c]];let g=R(30,14,252,120,'face',4,1,'line',1);
    if(t)g+=P(plot(x=>74-30*lv.reduce((z,[k,v])=>z+v*Math.sin((x-30)/252*2*Math.PI*2*k),0)*.62,30,282,500),'blue',2)+T(156,150,'time →','middle','ink',12)+T(18,78,'amplitude','middle','ink',11).replace('<text ','<text transform="rotate(-90 18 74)" ');
    else g+=lv.map(([k,v])=>R(X(k)-6,134-112*v,12,112*v,'red',2)+T(X(k),148,k)).join('')+T(156,166,'frequency, kHz →','middle','ink',12)+T(18,78,'amplitude','middle','ink',11).replace('<text ','<text transform="rotate(-90 18 74)" ');
    return{g,eq:{_:t?'Time domain':'Frequency domain',E7F07:'FFT: <em>time → frequency</em>'},say:[['E7F07','A Fast Fourier Transform is good at <b>converting signals from the time domain to the frequency domain</b>. The tangle turns into three clean bars. That is how a waterfall display is made.'],
      ['E8A03','In the time domain you see <b>amplitude at different times</b>, like an oscilloscope. In the frequency domain you see amplitude at each frequency.'],['','Change the tones, then flip the view.']]};
  }});
};
