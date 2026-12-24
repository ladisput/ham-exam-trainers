/* x-adc-bits: a wave turned into steps (bits, reference voltage), dither against distortion with a computed spectrum, successive approximation vs. flash, and the filter after a DAC.
   presets: tab step|dith|adc|dac, n bits 1-14, vr reference volts, dn bits 2-6, di dither, kind sar|flash, v input 0-15, st step 0-4, lp low-pass filter */
WIDGETS['x-adc-bits']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,memo={};
  const spec=(n,di)=>memo[n+'|'+di]||(memo[n+'|'+di]=(()=>{const N=512,F=5,q=2/2**n,r=seeded(11),A=Array(17).fill(0),B=Array(17).fill(0),K=di?80:1;for(let z=0;z<K;z++){const y=[];for(let i=0;i<N;i++){const x=.8*Math.sin(2*Math.PI*F*i/N+.3)+(di?(r()+r()-1)*q:0);y.push((Math.floor(x/q)+.5)*q)}
      for(let h=1;h<=16;h++){let a=0,b=0;for(let i=0;i<N;i++){const p=2*Math.PI*F*h*i/N;a+=y[i]*Math.cos(p);b+=y[i]*Math.sin(p)}A[h]+=a;B[h]+=b}}return A.map((a,h)=>Math.hypot(a,B[h])*2/N/K)})());
  const mv=v=>v>=1?fmt(v,3)+' V':v>=.0001?fmt(v*1000,3)+' mV':fmt(v*1e6,3)+' µV';
  lab(el,c,{title:'Count the steps',lead:'A converter can only say certain values. More bits means more, smaller steps.',
  tabs:{step:'Bits',dith:'Dither',adc:'ADC',dac:'DAC'},D:{n:3,vr:1,dn:3,di:false,kind:'sar',v:10.4,st:4,lp:false},h:172,
  ui:[{k:'n',t:'Bits',min:1,max:14,tab:'step',u:v=>`${v} (${fmt(2**v)} levels)`},{k:'vr',t:'Reference voltage (full range)',min:.5,max:5,step:.5,tab:'step',u:v=>v+' V'},
    {k:'dn',t:'Bits',min:2,max:6,tab:'dith',u:v=>v},{k:'di',tog:'Add dither',tab:'dith'},
    {k:'kind',opts:{sar:'Successive approximation',flash:'Flash'},tab:'adc'},{k:'v',t:'Input voltage',min:0,max:15.9,step:.1,tab:'adc',u:v=>v.toFixed(1)+' of 16'},{k:'st',t:'Steps done',min:0,max:4,tab:s=>s.tab==='adc'&&s.kind==='sar',u:v=>v},
    {k:'lp',tog:'Low-pass filter on the output',tab:'dac'}],
  draw(s){
    const w=x=>.5+.46*Math.sin((x-36)/248*4*Math.PI);
    if(s.tab==='step'){
      const N=2**s.n,q=s.vr/N,Y=v=>136-118*v;let g=R(36,16,248,122,'face',4,1,'line',1);
      if(s.n<=5)for(let i=0;i<=N;i++)g+=L(36,Y(i/N),284,Y(i/N),'line',.7);
      g+=P(plot(x=>Y(w(x)),36,284,200),'mute',1.5,'3 3')+P(plot(x=>Y((Math.floor(w(x)*N)+.5)/N),36,284,500),'blue',2.5)+T(32,24,s.vr+' V','end')+T(32,138,'0','end')+T(150,158,`smallest step: ${mv(q)}`,'middle','red',14);
      return{g,eq:{_:`2<sup>${s.n}</sup> = <em>${fmt(N)}</em> levels`,E7F06:`<em>10 bits</em>: 1 V / 1024 = ${mv(q)}`},say:[
        ['E7F06',`1 volt in 1 millivolt steps needs 1000 steps. 9 bits gives 512, too few. <b>10 bits</b> gives 1024, just enough.${s.n===10?'':' Try it: set 10 bits and 1 V.'}`],
        s.n===8&&['E8A09','8 bits: 2 x 2 x 2 x 2 x 2 x 2 x 2 x 2 = <b>256</b> levels. Each extra bit doubles the count.'],
        ['E7F11','With no outside noise, the weakest signal a direct-sampling receiver can detect is one step. So the <b>reference voltage level and sample width in bits</b> set the limit. Move either slider and the smallest step changes.']]};
    }
    if(s.tab==='dith'){
      const a=spec(s.dn,s.di),db=h=>20*Math.log10(a[h]/a[1]+1e-9),q=2/2**s.dn,r=seeded(5),Y=v=>36-24*v,thd=100*Math.sqrt(a.slice(2).reduce((t,x)=>t+x*x,0))/a[1];
      let g=P(plot(x=>{const v=.8*Math.sin((x-20)/264*4*Math.PI)+(s.di?(r()+r()-1)*q:0);return Y((Math.floor(v/q)+.5)*q)},20,284,264),'blue',1.6)+L(28,142,284,142,'mute',1.5)+T(24,86,'0','end')+T(24,146,'-60','end');
      for(let h=1;h<=16;h++){const y=82-Math.max(-60,db(h));g+=R(20+h*15.6,y,9,142-y,h===1?'blue':'red',1)}
      if(s.di)g+=R(36,136,248,6,'amber',0,.6);g+=T(36,157,'signal','start','blue',12)+T(284,157,s.di?'orange: a soft, even hiss':'false tones the steps add','end',s.di?'ink':'red',12);
      return{g,eq:{_:`Distortion: <em>${fmt(thd,2)}%</em>`,E8A04:s.di?'Rounding error becomes a soft hiss':'No dither yet'},say:[
        ['E8A04','Dither is <b>a small amount of noise added to the input signal to reduce quantization noise</b>. It sounds backwards, but random wobble breaks up the staircase pattern, so the false tones fade into a soft hiss.'],
        ['E8A11','The red bars are harmonics the converter invents. Added together they are the <b>total harmonic distortion</b>, a measure of a converter\'s quality. More bits lowers it too.'],['','Switch dither on and off and watch the red bars.']]};
    }
    if(s.tab==='adc'){
      const f=s.kind==='flash',Y=v=>152-v*8.6,V=s.v;let g=R(56,14,30,138,'face',3,1,'line',1)+T(52,18,'16','end')+T(52,154,'0','end')+L(48,Y(V),288,Y(V),'red',2);let lo=0,hi=16;const bits=[];
      if(f){for(let i=1;i<16;i++){const on=V>=i;g+=R(120,Y(i)-3.2,100,6.4,on?'ok':'line',2)}g+=T(254,Y(V)<90?130:40,`${Math.floor(V)}`,'middle','ink',26)+T(254,Y(V)<90?146:56,'all at once')}
      else{for(let i=0;i<s.st;i++){const m=(lo+hi)/2,on=V>=m;bits.push(on?1:0);g+=R(100+i*34,Y(hi),28,Y(lo)-Y(hi),'tint')+L(100+i*34,Y(m),128+i*34,Y(m),'blue',3);if(on)lo=m;else hi=m;g+=T(114+i*34,167,bits[i],'middle','ink',14)}g+=R(57,Y(hi),28,Y(lo)-Y(hi),'blue',0,.5)+T(262,167,s.st===4?`= ${lo}`:'','middle','ink',14)}
      g+=T(262,Y(V)-5,'input','middle','red',12);
      return{g,eq:f?'<em>One step</em>, 15 comparators':`Step ${s.st} of 4: ${s.st?bits.join(''):'start'}`,say:[
        !f&&['E8A02','<b>Successive approximation</b> is a type of analog-to-digital conversion. It plays higher or lower: test the middle, keep the half with the signal in it, repeat. One bit per step.'],
        f&&['E8A08','A flash converter compares the input with every level at the same time. That <b>very high speed allows digitizing high frequencies</b>, so it suits a software defined radio.'],['',f?'The price: 4 bits needs 15 comparators, 8 bits needs 255.':'Slide the steps from 0 to 4 and watch the guess close in.']]};
    }
    const N=22,Y=v=>132-112*v,st=x=>w(36+Math.floor((x-36)/248*N+1e-6)*248/N);
    return{g:R(36,16,248,122,'face',4,1,'line',1)+P(plot(x=>Y(st(x)),36,284,500),s.lp?'line':'red',s.lp?1.5:2.5)+(s.lp?P(plot(x=>Y(w(x-248/N/2)),36,284,200),'blue',3):'')+T(160,158,s.lp?'smooth again':'straight out of the converter: sharp corners','middle',s.lp?'blue':'red',13),
      eq:s.lp?'Artifacts <em>removed</em>':'Steps still in the signal',say:[['E8A10','A digital-to-analog converter puts out stairs. Those sharp corners are high frequencies that were never in the signal. The low-pass filter is there to <b>remove spurious sampling artifacts from the output signal</b>.'],['',s.lp?'Switch the filter off to see the raw steps.':'Switch the filter on.']]};
  }});
};
