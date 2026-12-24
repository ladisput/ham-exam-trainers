/* x-sampling: a wave with sample dots and the false wave they trace when the rate is too low; a decimator folding high signals down; how much a direct-sampling SDR can see.
   presets: tab smp|dec|sdr, f kHz 1-10, fs kHz 2-40, M decimate by 1-4, aa anti-alias filter, rate Msps, how dir|mix, bits 8|16 */
WIDGETS['x-sampling']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,fold=(f,s)=>Math.abs(f-s*Math.round(f/s));
  lab(el,c,{title:'Connect the dots',lead:'A digital receiver only keeps the dots. Take too few of them and they draw a wave that was never there.',
  tabs:{smp:'Sample it',dec:'Decimator',sdr:'SDR'},D:{f:5,fs:30,M:1,aa:false,rate:60,how:'dir',bits:16},h:176,
  ui:[{k:'fs',t:'Sample rate',min:2,max:40,step:.5,tab:'smp',u:v=>v+' thousand per second'},{k:'f',t:'Signal frequency',min:1,max:10,step:.5,tab:'smp',u:v=>v+' kHz'},
    {k:'M',opts:{1:'Keep all',2:'Every 2nd',3:'Every 3rd',4:'Every 4th'},tab:'dec'},{k:'aa',tog:'Anti-aliasing filter',tab:'dec'},
    {k:'rate',t:'Sample rate',min:2,max:125,log:1,tab:'sdr',u:v=>fmt(v,3)+' million per second'},{k:'bits',opts:{8:'8 bits',16:'16 bits'},tab:'sdr'},{k:'how',opts:{dir:'Direct sampling',mix:'Mix down first'},tab:'sdr'}],
  draw(s){
    if(s.tab==='smp'){
      const ms=1.6,X=t=>16+268*t/ms,Y=v=>78-52*v,ok=s.fs>=2*s.f,k=Math.round(s.f/s.fs),fa=s.f-k*s.fs,W=f=>plot(x=>Y(Math.sin(2*Math.PI*f*(x-16)/268*ms+.6)),16,284,400);
      let g=R(16,16,268,124,'face',4,1,'line',1)+P(W(s.f),ok?'blue':'line',ok?2.5:1.5)+(ok?'':P(W(fa),'red',2.5));
      for(let i=0;i<=s.fs*ms+1e-9;i++){const t=i/s.fs;g+=L(X(t),78,X(t),Y(Math.sin(2*Math.PI*s.f*t+.6)),'mute',1)+C(X(t),Y(Math.sin(2*Math.PI*s.f*t+.6)),3.6,ok?'ink':'red','card',1)}
      g+=T(16,158,ok?'blue: the real wave':'gray: the real wave','start',ok?'blue':'mute',12)+(ok?'':T(284,158,'red: what the dots draw','end','red',12));
      return{g,alt:ok?'Samples follow the wave':`False wave at ${fmt(Math.abs(fa),3)} kHz`,eq:{_:ok?`${fmt(s.fs/s.f,3)} samples per cycle: <em>good copy</em>`:`False signal at <em>${fmt(Math.abs(fa),3)} kHz</em>`,E7F05:'At least <em>twice</em> the highest frequency'},ok:ok?`${s.fs} is at least 2 x ${s.f} = ${2*s.f}.`:'',no:ok?'':`${s.fs} is less than 2 x ${s.f} = ${2*s.f}. The dots can't keep up.`,say:[
        ['E7F05','To reproduce a signal accurately, sample <b>at least twice the rate of the highest frequency component of the signal</b>.'],
        !ok&&['E4A06','This is aliasing. On a digital oscilloscope <b>a false, jittery low-frequency version of the waveform is displayed</b>. Raise the sample rate and the true wave returns.'],
        ['',ok?'Now slide the sample rate down until it goes wrong.':'The false wave passes through every dot, so the software can\'t tell.']]};
    }
    if(s.tab==='dec'){
      const M=+s.M,fs=48/M,ny=fs/2,X=f=>24+f*10.5,hi=fold(17,fs),bad=17>ny&&!s.aa;let g=T(24,14,'samples kept','start');
      for(let i=0;i<24;i++){const on=i%M===0,v=Math.sin(i*.42)*9;g+=C(29+i*10.7,34-v,on?4:2.5,on?'blue':'line')}
      g+=L(24,130,284,130,'mute',1.5)+R(X(0),62,X(ny)-X(0),68,'okbg')+R(X(ny),62,X(24)-X(ny),68,'face')+L(X(ny),58,X(ny),130,'ok',2,'4 3');
      if(s.aa&&M>1)g+=P(`M${X(0)} 70 H${X(ny*.8)} L${X(ny)} 128`,'amber',2.5);
      g+=L(X(3),130,X(3),76,'blue',5)+T(X(3),146,'3','middle','blue',12);
      if(17<=ny)g+=L(X(17),130,X(17),76,'ink',5)+T(X(17),146,'17','middle','ink',12);
      else{g+=L(X(17),130,X(17),s.aa?122:76,'mute',3,'3 3')+T(X(17),146,'17','middle','mute',12)+(s.aa?'':L(X(hi),130,X(hi),76,'red',5)+P(`M${X(17)} 72 Q${(X(17)+X(hi))/2} 44 ${X(hi)+3} 72`,'red',1.5,'4 3')+(Math.abs(hi-3)>1.9?T(X(hi),146,`${hi}`,'middle','red',12):''))}
      g+=T(X(ny)+(M===1?-4:4),170,`kHz. Limit: ${ny} (half the new rate)`,M===1?'end':'middle','ok',12);
      return{g,eq:{_:M===1?'48 thousand samples per second':`48 / ${M} = <em>${fs} thousand</em> per second`,E7F09:'Filter first, <em>then</em> drop samples'},ok:M>1&&!bad?(s.aa?'The 17 kHz signal is gone before it can fold.':'17 kHz still fits under the limit.'):'',no:bad?`17 kHz no longer fits, so it reappears as a false ${hi} kHz signal.`:'',say:[
        ['E7F08','Decimation is <b>reducing the effective sample rate by removing samples</b>. Less data to process, but a lower frequency limit.'],
        ['E7F09',`The anti-aliasing filter has to come first: <b>it removes high-frequency signal components that would otherwise be reproduced as lower frequency components</b>.`]]};
    }
    const d=s.how==='dir',top=s.rate/2,X=f=>20+f*4.05,B=(x,w,t,u,k)=>R(x,20,w,38,'card',6,1,k||'ink',k?3:2)+T(x+w/2,37,t,'middle','ink',12)+T(x+w/2,51,u);
    let g=P('M16 40 V14 M9 6 L16 14 L23 6','ink',2);
    g+=d?A(16,40,58,40,'red')+B(62,86,'ADC',s.bits+' bits','red')+A(148,40,190,40,'blue')+B(194,90,'Software','all the rest'):A(16,40,30,40,'red')+B(34,62,'Mixer','')+A(65,82,65,62,'mute',2)+T(65,95,'local oscillator')+A(96,40,112,40,'red')+B(116,70,'ADC',s.bits+' bits')+A(186,40,202,40,'blue')+B(206,80,'Software','');
    g+=R(X(0),112,X(Math.min(65,top))-X(0),26,d?'okbg':'tint',3,1,d?'ok':'mute')+L(20,138,284,138,'mute',1.5);
    [[3.5,'80'],[7,'40'],[14,'20'],[21,'15'],[28,'10'],[50,'6 m']].forEach(([f,n])=>{const on=d&&f<=top;g+=L(X(f),138,X(f),120,on?'blue':'line',4)+T(X(f)-(n==='80'?4:0)+(n==='40'?4:0),152,n,'middle',on?'blue':'mute',12)});
    g+=T(150,170,d?`receives up to ${fmt(top,3)} MHz at once`:`window ${fmt(top,3)} MHz wide, moved by the oscillator`,'middle','ink',12);
    return{g,eq:d?`${fmt(s.rate,3)} / 2 = <em>${fmt(top,3)} MHz</em> of bandwidth`:'One extra step: a mixer',say:[
      d&&['E7F01','Direct sampling means the <b>incoming RF is digitized by an analog-to-digital converter without being mixed with a local oscillator signal</b>. Antenna, converter, software.'],
      ['E7F10','The <b>sample rate</b> sets the maximum receive bandwidth: half the rate, no more. Switch the bits and the width doesn\'t budge.'],!d&&['','A mixer and a local oscillator bring the signal down before the converter. Direct sampling skips both.']]};
  }});
};
