/* x-oscilloscope: probe compensation and ground lead, sampling and aliasing, trigger choice for ripple.
   presets: tab probe|samp|trig, trim -5..5, long (ground lead), f MHz, fs MS/s, mode line|edge|single */
WIDGETS['x-oscilloscope']=(el,c)=>{
  const{T,L,R,C,P,plot}=XG,G='#7be08f';
  const scr=()=>{let g=R(14,8,272,130,'#0d1420',6);for(let i=1;i<8;i++)g+=L(14+34*i,8,14+34*i,138,'#26364a',1);for(let i=1;i<4;i++)g+=L(14,8+32.5*i,286,8+32.5*i,'#26364a',1);return g};
  lab(el,c,{title:'Drive the scope',lead:'Trim the probe, choose a sample rate and pick a trigger. The screen shows what you would see.',
  tabs:{probe:'Probe',samp:'Sampling',trig:'Trigger'},D:{trim:3,long:false,f:4,fs:50,mode:'edge'},h:160,
  ui:[{k:'trim',t:'Probe trimmer',min:-5,max:5,tab:'probe',u:v=>v===0?'compensated':v>0?'over':'under'},{k:'long',tog:'Long ground lead',tab:'probe'},{k:'f',t:'Signal',min:1,max:24,step:.5,tab:'samp',u:v=>v+' MHz'},{k:'fs',t:'Sampling rate',min:5,max:100,step:1,tab:'samp',u:v=>v+' million a second'},{k:'mode',opts:{line:'Line',edge:'Edge',single:'Single-shot'},tab:'trig'}],
  draw(s){
    if(s.tab==='probe'){
      const y=x=>{const t=(x-14)%136,hi=t<68,u=hi?t:t-68,sg=hi?1:-1,ring=s.long?12*Math.exp(-u/14)*Math.cos(u*.9):0;return 73-sg*(38+s.trim*5*Math.exp(-u/13)+ring)};
      const flat=s.trim===0;return{g:scr()+P(plot(y,14,286,900),G,2)+T(150,154,'square wave from the calibrator'),eq:flat?(s.long?'Flat, but it <em>rings</em>':'<em>Flat tops</em>'):s.trim>0?'Corners overshoot':'Corners rounded',ok:flat&&!s.long?'Compensated.':'',no:flat&&!s.long?'':flat?'The long ground lead adds inductance.':'Keep adjusting.',say:[
        ['E4A04','To compensate a probe, <b>a square wave is displayed, and the probe is adjusted until the horizontal portions of the displayed wave are as nearly flat as possible</b>.'],
        ['E4A09','Good practice: <b>minimize the length of the probe\'s ground connection</b>. A long one adds inductance, and sharp edges ring.']]};
    }
    if(s.tab==='samp'){
      const W=1.2,X=t=>14+272*t/W,Y=t=>73-42*Math.sin(2*Math.PI*s.f*t+.4),bad=s.f>=s.fs/2,al=Math.abs(s.f-Math.round(s.f/s.fs)*s.fs);let d='',dots='';for(let i=0;i/s.fs<=W;i++){const t=i/s.fs;d+=(i?'L':'M')+X(t).toFixed(1)+' '+Y(t).toFixed(1);dots+=C(X(t),Y(t),2.6,'#ffd84a')}
      return{g:scr()+P(plot(x=>Y((x-14)/272*W),14,286,900),'#4a5f7a',1.2)+P(d,G,2)+dots+T(150,154,'grey: real signal. dots: samples. green: what is drawn'),eq:bad?`Shows about <em>${fmt(al,3)} MHz</em>: false`:`Shows <em>${s.f} MHz</em>: right`,ok:bad?'':`Good up to half the sampling rate: ${s.fs/2} MHz.`,no:bad?`Too slow. ${s.f} MHz is above half the sampling rate (${s.fs/2} MHz).`:'',say:[
        ['E4A01','The highest frequency a digital oscilloscope can display accurately is limited by the <b>sampling rate of the analog-to-digital converter</b>.'],
        ['E4A06','Sample too slowly and you get aliasing: <b>a false, jittery low-frequency version of the waveform is displayed</b>.']]};
    }
    const rp=(x,o)=>{const t=((x-14+o)%68+68)%68;return t<20?100-50*Math.sin(t/20*Math.PI/2):50+50*(t-20)/48},ok=s.mode==='line';
    return{g:scr()+(ok?[0]:s.mode==='edge'?[0,9,17,31]:[0]).map((o,i)=>P(plot(x=>rp(x,o)+(s.mode==='edge'?i*3-4:0),14,s.mode==='single'?100:286,400),G,ok?2:1.4,'','none',ok?1:.55)).join('')+T(150,154,'supply ripple, magnified'),eq:ok?'Locked: <em>Line</em>':s.mode==='edge'?'It slips around':'One quick look, then nothing',ok:ok?'The picture stands still.':'',no:ok?'':s.mode==='edge'?'Small, noisy ripple gives the trigger no clean edge to hold on to.':'A single sweep is for one-time events.',say:[
      ['E4A10','A linear supply\'s ripple comes from the AC power line, so it keeps step with it. The <b>line</b> trigger mode starts every sweep at the same point of the power line cycle.']]};
  }});
};
