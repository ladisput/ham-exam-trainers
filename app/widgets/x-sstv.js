/* x-sstv: a tone slider that paints brightness, a colour picture arriving line by line (VIS code, sync, one color at a time), and which receiver decodes digital (DRM) SSTV.
   Listen plays the tone or the current part of the signal.  presets: tab tone|pic|rx, f Hz 1200-2300, t = 0 (VIS) to 36 (colour lines sent, .0-1 = sync then colour), rx ssb|am|aredn|cdma */
WIDGETS['x-sstv']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,G=v=>{const q=Math.round(Math.max(0,Math.min(1,v))*255);return`rgb(${q},${q},${q})`},NR=9,NC=20;
  const px=(i,j)=>{const u=i/(NC-1),v=j/(NR-1);return Math.hypot((u-.74)*1.7,v-.28)<.2?[1,.83,.25]:v>.74-.35*Math.exp(-Math.pow((u-.3)/.22,2))?[.22,.6,.35]:[.4,.7,.95]};
  const CN=['green','blue','red'],CI=[1,2,0],CC=['#2f9e5b','#3b82d6','#d64545'];
  const K=lab(el,c,{title:'Turn tones into a picture',lead:'SSTV is a picture sung as audio. Slide the pitch to paint, then watch a whole picture arrive.',
  tabs:{tone:'One tone',pic:'Whole picture',rx:'Receiver'},D:{f:1700,t:0,rx:'ssb'},h:196,
  ui:[{k:'f',t:'Tone frequency',min:1200,max:2300,step:20,tab:'tone',u:v=>v+' Hz'},{k:'t',t:'Time',min:0,max:28,step:.1,tab:'pic',u:v=>v<1?'the header':`line ${Math.min(9,Math.floor((v-1)/3)+1)}, ${CN[Math.min(26,Math.floor(v-1))%3]}`},
    {k:'rx',opts:{ssb:'SSB',am:'AM',aredn:'AREDN',cdma:'CDMA'},tab:'rx'}],
  draw(s){
    const lb=el.querySelector('.lis');if(lb)lb.style.display=s.tab==='rx'?'none':'';
    if(s.tab==='tone'){
      const b=(s.f-1500)/800,sync=s.f<1300,X=f=>24+(f-1200)*252/1100;let g=R(24,10,104,82,sync?'face':G(b),6,1,'mute',2);
      if(sync)g+=T(76,48,'new line','middle','red',14)+T(76,64,'(sync)','middle','red',12);
      g+=P(plot(x=>50-30*Math.sin((x-146)/130*2*Math.PI*s.f/260),146,276,400),'blue',1.8)+T(211,104,'the audio you hear');
      for(let i=0;i<32;i++)g+=R(X(1500+i*25),126,X(1525)-X(1500)+.4,22,G(i/31));
      g+=R(X(1500),126,X(2300)-X(1500),22,'none',0,1,'mute',1)+R(X(1200)-3,126,8,22,'red',2)+T(X(1200)-3,164,'1200','start','red')+T(X(1200)-3,177,'sync','start','red')+T(X(1500),164,'1500')+T(X(1500),177,'black')+T(X(1900),164,'1900')+T(X(1900),177,'gray')+T(X(2300)+6,164,'2300','end')+T(X(2300)+6,177,'white','end')+P(`M${X(s.f)} 124 l-6 -10 h12 z`,'red',1,'','red');
      return{g,eq:{_:sync?'1200 Hz: <em>start a new line</em>':`${s.f} Hz = ${b<=0?'black':b>=1?'white':Math.round(b*100)+'% bright'}`,E2B10:'<em>Tone frequency</em> = brightness'},say:[
        ['E2B10','The <b>tone frequency</b> encodes the brightness: low pitch dark, high pitch bright. How loud the tone is doesn\'t matter.'],
        ['E2B12','A <b>specific tone frequency</b> (1200 Hz, below black, so it can never be part of the picture) tells the software to begin a new picture line. SSTV uses <b>specific tone frequencies</b> for all its signals.']]};
    }
    if(s.tab==='pic'){
      const vis=s.t<1,n=vis?0:Math.min(27,s.t-1),row=Math.min(NR-1,Math.floor(n/3)),k=Math.floor(n)%3,done=n>=27;let g=R(58,8,184,102,'#15191d',5);
      for(let j=0;j<NR;j++)for(let i=0;i<NC;i++){const p=px(i,j),q=[0,0,0];for(let z=0;z<3;z++)if(j*3+z+(i+1)/NC<=n+.001||done)q[CI[z]]=p[CI[z]];if(q[0]+q[1]+q[2])g+=R(62+i*8.8,12+j*10.4,9.3,10.8,`rgb(${q.map(v=>Math.round(v*255))})`)}
      if(!vis&&!done)g+=T(50,21+row*10.4,'▶','end','red',12);
      g+=R(20,124,260,46,'face',4,1,'line',1);
      if(vis){const w=260/11,B=[0,1,1,1,1,0,1,0,1,0,0];g+=P(B.map((b,i)=>`${i?'L':'M'}${20+i*w} ${b?160:136} H${20+(i+1)*w}`).join(' '),'red',2.5)+T(150,186,'the VIS code: a burst of tones that is just a number','middle','ink',11)}
      else{const w=80,yy=v=>166-34*v;CN.forEach((m,z)=>{const x0=40+z*w;let d='';for(let i=0;i<NC;i++)d+=`${i?'L':'M'}${x0+i*w/NC} ${yy(px(i,row)[CI[z]])} H${x0+(i+1)*w/NC}`;g+=P(d,CC[z],2.2)+(!done&&z===k?R(x0,124,w,46,CC[z],0,.16):'')+T(x0+w/2,186,m,'middle',CC[z],12)});g+=R(22,126,16,42,'red',2,.85)+T(29,186,'sync','middle','red')}
      return{g,eq:{_:vis?'First, the <em>VIS code</em>':done?'Picture complete':`Now sending <em>${CN[k]}</em>, line ${row+1}`,E2B12:'Sync = a <em>specific tone</em>'},say:[
        vis&&['E2B11','The <b>vertical interval signaling (VIS)</b> code comes before the picture, <b>to identify the SSTV mode being used</b>. Now the software knows how many lines and colors to expect.'],
        !vis&&['E2B04','<b>Color lines are sent sequentially</b>: all the green of the line, then all the blue, then all the red. The software stacks the three.'],
        !vis&&['E2B12','Software begins a new picture line when it hears the sync: <b>specific tone frequencies</b> set aside for that job, not elapsed time and not loudness.'],
        ['',vis?'Slide the time forward to receive the picture.':'The graph is tone frequency across the line: up is brighter.']]};
    }
    const ok=s.rx==='ssb',B=(x,t,u,col)=>R(x,40,76,44,'card',6,1,col||'ink',2)+T(x+38,60,t,'middle','ink',13)+T(x+38,75,u);
    let g=P('M20 62 V24 M12 14 L20 24 L28 14','ink',2)+A(22,62,38,62,'mute')+B(42,s.rx.toUpperCase(),'receiver',ok?'ok':'red')+A(120,62,138,62,ok?'ok':'mute')+B(142,'Computer','DRM decoder')+A(220,62,236,62,ok?'ok':'mute')+R(240,38,50,48,'#15191d',4);
    for(let j=0;j<5;j++)for(let i=0;i<6;i++){const p=px(Math.round(i*3.6),j*2);g+=ok?R(243+i*7.4,41+j*8.4,7.6,8.6,`rgb(${p.map(v=>Math.round(v*255))})`):''}
    g+=(ok?'':T(265,67,'?','middle','red',20))+T(150,118,'The signal is a bundle of tones the width of a voice.','middle','ink',12)+R(90,134,120,18,ok?'ok':'mute',3,.5)+T(150,168,'about 2.4 kHz','middle');
    return{g,eq:ok?'<em>SSB</em> receiver + software':`${s.rx.toUpperCase()}: no picture`,ok:ok?'Picture decoded.':'',no:{am:'An AM detector follows the strength of a carrier, so the pitch and phase of the tones are lost.',aredn:'AREDN is mesh networking firmware for wireless routers.',cdma:'CDMA is a cell phone system.'}[s.rx]||'',say:[
      ['E2B09','SSTV over the Digital Radio Mondiale (DRM) protocol fits in a voice channel, so an ordinary <b>SSB</b> receiver hears it and the computer does the rest.']]};
  }});
  el.querySelector('svg.circ').insertAdjacentHTML('afterend','<div class="row" style="margin-top:8px"><button class="smb lis">▶ Listen</button></div>');
  el.querySelector('.lis').onclick=()=>{const a=audioCtx();if(!a)return;const s=K.st,o=a.createOscillator(),g=a.createGain(),t0=a.currentTime+.05;let t=t0;o.connect(g).connect(a.destination);g.gain.value=.16;
    if(s.tab==='tone'){o.frequency.value=s.f;t+=1}
    else if(s.tab==='pic'&&s.t<1){[0,1,1,1,1,0,1,0,1,0,0].forEach(b=>{o.frequency.setValueAtTime(b?1100:1300,t);t+=.06});}
    else{const r=s.tab==='pic'?Math.min(NR-1,Math.floor((s.t-1)/3)):4;for(let j=0;j<3;j++){o.frequency.setValueAtTime(1200,t);t+=.03;for(let z=0;z<3;z++)for(let i=0;i<NC;i++){o.frequency.setValueAtTime(1500+800*px(i,r)[CI[z]],t);t+=.012}}}
    o.start(t0);o.stop(t)};
};
