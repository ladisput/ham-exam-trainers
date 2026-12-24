/* x-mod-index: FM carrier swinging with the audio, index worked live; PM index against carrier frequency. presets: tab fm|pm, dev, af kHz, fc MHz, peak (true: the question says 'deviation ratio') */
WIDGETS['x-mod-index']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG;
  lab(el,c,{title:'Swing the carrier',lead:'Deviation is how far the frequency swings each way. The index compares that swing with how fast the audio wiggles.',
  tabs:{fm:'FM index',pm:'PM and carrier'},D:{dev:5,af:2,fc:14},h:190,
  ui:[{k:'dev',t:'Deviation, each side of the carrier',min:.5,max:10,step:.5,tab:'fm',u:v=>`±${fmt(v,2)} kHz`},{k:'af',t:'Highest audio frequency',min:.5,max:5,step:.5,tab:'fm',u:v=>fmt(v,2)+' kHz'},{k:'fc',t:'RF carrier frequency',min:1.8,max:450,log:1,tab:'pm',u:v=>fmt(v,3)+' MHz'}],
  draw(s){
    const pm=s.tab==='pm',b=pm?2:s.dev/s.af,cy=pm?2:s.af,w=2*Math.PI*cy/272,N=pm?6+22*Math.log(s.fc/1.8)/Math.log(250):22,dv=pm?24:s.dev/10*42;
    let g=T(14,14,'frequency','start','mute')+R(14,20,272,96,'face',4,1,'line',1)+R(14,68-dv,272,2*dv,'red',0,.1)+L(14,68,286,68,'mute',1,'4 3')+P(plot(x=>68-dv*Math.sin((x-14)*w),14,286,300),'red')+T(286,14,pm?'phase swing: same at any carrier':`swings ±${fmt(s.dev,2)} kHz`,'end','red',12);
    g+=R(14,124,272,46,'#0d1420',4)+P(plot(x=>147-17*Math.cos(2*Math.PI*N*(x-14)/272-(pm?2:Math.min(4,s.dev*.8/s.af))*Math.cos((x-14)*w)),14,286,900),'#7be08f',1.5)+T(150,186,'the RF wave: bunched up, then stretched');
    return{g,eq:pm?`Index: <em>no change</em> at ${fmt(s.fc,3)} MHz`:`${fmt(s.dev,3)} / ${fmt(s.af,3)} = <em>${fmt(b,3)}</em>`,say:pm?[
      ['E8B02','The modulation index of a phase-modulated signal <b>does not depend on the RF carrier frequency</b>. The carrier gets faster, the phase swing stays put.']]:[
      ['E8B03|E8B04',`Index = deviation / audio frequency = ${fmt(s.dev,3)} kHz / ${fmt(s.af,3)} kHz = <b>${fmt(b,3)}</b>. Use the swing to one side, not both added up.`],
      ['E8B01','Modulation index is <b>the ratio of frequency deviation to modulating signal frequency</b>.'],
      ['E8B05|E8B06|E8B09',`Deviation ratio is the same sum done with the extremes: <b>the ratio of the maximum carrier frequency deviation to the highest audio modulating frequency</b>. Here ${fmt(s.dev,3)} / ${fmt(s.af,3)} = <b>${fmt(b,3)}</b>.`]]};
  }});
};
