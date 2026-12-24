/* x-noise-tools: received audio (SSB or CW) with pulses, hiss or a carrier on it, and three tools to switch on: noise blanker, noise reduction, automatic notch. Listen plays the result.
   presets: mode ssb|cw, prob imp|hiss|car, nb, nr, anf, big (a very strong signal nearby) */
WIDGETS['x-noise-tools']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,N=264,W=2*Math.PI;
  const K=lab(el,c,{title:'Clean up the audio',lead:'Pick a noise, then try each tool. Some of them can also do harm.',
  D:{mode:'ssb',prob:'imp',nb:false,nr:false,anf:false,big:false},h:172,
  ui:[{k:'prob',opts:{imp:'Pops',hiss:'Hiss',car:'Whistle'}},{k:'nb',tog:'Noise blanker'},{k:'nr',tog:'Digital noise reduction'},{k:'anf',tog:'Automatic notch filter'},{k:'mode',opts:{ssb:'Receiving SSB',cw:'Receiving CW'}},{k:'big',tog:'Very strong station nearby'}],
  draw(s){
    const r=seeded(12),cw=s.mode==='cw',lostCW=cw&&s.anf,harm=s.nb&&s.big,clean={imp:s.nb||s.nr,hiss:s.nr,car:s.anf}[s.prob];
    const want=i=>{if(cw){const k=[1,1,1,0,1,0,1,1,1,0,1,0,0,0,1,1,1,0,1,1,1,0,1,0][Math.floor(i/11)]||0;return k*Math.sin(i*1.25)*.6}
      return Math.max(0,Math.sin(i/264*W*2.5))**.7*(.45*Math.sin(i*.55)+.28*Math.sin(i*1.13)+.16*Math.sin(i*1.9))};
    const raw=[],out=[];for(let i=0;i<N;i++){const w=want(i),q=r()*2-1,pop=i%37<2?(i%2?1:-1)*.98:0,n=s.prob==='imp'?pop:s.prob==='hiss'?q*.42:.42*Math.sin(i*.9);raw.push(Math.max(-1,Math.min(1,w+n)));
      let o=w,m=n;if(s.prob==='imp'){if(s.nb)m=0;else if(s.nr)m*=.3}if(s.prob==='hiss'&&s.nr)m*=.15;if(s.prob==='car'&&s.anf)m=0;if(lostCW)o*=.05;if(harm)o=(Math.floor(i/7)%2?1:.08)*Math.sign(o)*Math.min(.55,Math.abs(o)*2)+(i%7===0?.35*q:0);out.push(Math.max(-1,Math.min(1,o+m)))}
    const D=(a,y)=>pth(a.map((v,i)=>[20+i,y-30*v]));
    const g=T(20,12,'from the antenna','start','ink',12)+R(18,18,268,62,'face',4,1,'line',1)+P(D(raw,49),'mute',1.3)+T(20,98,'in your headphones','start','ink',12)+R(18,104,268,62,'face',4,1,'line',1)+P(D(out,135),lostCW||harm?'red':clean?'ok':'blue',1.5);
    return{g,eq:lostCW?'The CW is <em>gone too</em>':harm?'<em>Distorted</em>':clean?'<em>Cleaned up</em>':s.nb||s.nr||s.anf?'That tool doesn\'t fit this noise':'Try a tool',
      no:lostCW?'The notch can\'t tell a Morse signal from an unwanted carrier.':harm?'The blanker mistook a strong signal for noise pulses and kept chopping the audio.':'',ok:!lostCW&&!harm&&clean?'The signal is untouched.':'',say:[
      lostCW&&['E4E01','The automatic notch hunts for steady tones, and CW is a steady tone. The result is <b>removal of the CW signal as well as the interfering carrier</b>.'],
      s.nb&&s.big&&['E4E09','With a noise blanker on, <b>strong signals may be distorted and appear to cause spurious emissions</b>. The other station is fine. It is your blanker.'],
      s.nb&&['E4E03','A noise blanker removes <b>impulse noise</b>: it mutes the receiver for the instant of each pop. It does nothing for steady hiss, hum or buzz.'],
      s.nr&&['E4E02','Digital noise reduction can often reduce all of these: <b>broadband white noise, ignition noise and power line noise</b>. All these choices are correct.'],
      s.nr&&['E7F02','For an SSB signal the DSP audio filter that does this is <b>an adaptive filter</b>. It keeps adjusting itself to what sounds like speech and drops the rest.'],
      s.anf&&!cw&&['','On SSB the notch is a good tool: speech is never one steady tone, so only the whistle goes.'],!(s.nb||s.nr||s.anf)&&['','Pops, hiss and whistles each have a tool that fits.']]};
  }});
  el.querySelector('svg.circ').insertAdjacentHTML('afterend','<div class="row" style="margin-top:8px"><button class="smb lis">▶ Listen</button></div>');
  el.querySelector('.lis').onclick=()=>{const a=audioCtx();if(!a)return;const s=K.st,sr=a.sampleRate,sec=2.6,b=a.createBuffer(1,Math.floor(sr*sec),sr),d=b.getChannelData(0),cw=s.mode==='cw',harm=s.nb&&s.big,M='1110101110100011101110100000'.split('').map(Number),r=seeded(8);let lp=0,env=0;
    for(let i=0;i<d.length;i++){const t=i/sr;let w;if(cw){env+=((M[Math.floor(t/.085)%M.length]||0)-env)*.01;w=env*.4*Math.sin(W*650*t)}
      else{const f=125+18*Math.sin(W*1.3*t),y=Math.max(0,Math.sin(W*1.6*t))**.6*(1-.5*Math.max(0,Math.sin(W*.4*t))),v=Math.sin(W*.8*t);w=0;for(let h=2;h<18;h++){const F=f*h,A1=Math.exp(-(((F-550-150*v)/160)**2))+.6*Math.exp(-(((F-1500+400*v)/260)**2));w+=A1*Math.sin(W*125*h*t+h*18/1.3*-Math.cos(W*1.3*t)/1)}w*=.16*y}
      if(cw&&s.anf)w*=.03;if(harm)w=(Math.floor(t*90)%2?1:.05)*Math.max(-.3,Math.min(.3,w*3));
      const q=r()*2-1;let n=s.prob==='imp'?(t%.13<.0025?q*.9:0):s.prob==='hiss'?q*.13:.16*Math.sin(W*1100*t);
      if(s.prob==='imp')n*=s.nb?0:s.nr?.25:1;if(s.prob==='hiss'&&s.nr)n*=.12;if(s.prob==='car'&&s.anf)n=0;d[i]=(w+n)*.5}
    const o=a.createBufferSource(),g=a.createGain();g.gain.value=.7;o.buffer=b;o.connect(g).connect(a.destination);o.start()};
};
