/* x-vna: S parameters by port, calibration, a load on a line, and what an antenna analyzer reads.
   presets: tab s|cal|load|an, sp S11|S21|S12|S22, ks/ko/k5 (calibration loads done), r load ohms, fw watts, m swr|cable|vf|lc */
WIDGETS['x-vna']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res,gnd}=XG;
  lab(el,c,{title:'Two ports and a question',lead:'An analyzer sends a signal in and measures what comes back or gets through.',
  tabs:{s:'S parameters',cal:'Calibrate',load:'Reflections',an:'Antenna analyzer'},D:{sp:'S11',ks:false,ko:false,k5:false,r:75,fw:100,m:'swr'},h:178,
  ui:[{k:'sp',opts:{S11:'S11',S21:'S21',S12:'S12',S22:'S22'},tab:'s'},{k:'ks',tog:'Measure a short circuit',tab:'cal'},{k:'ko',tog:'Measure an open circuit',tab:'cal'},{k:'k5',tog:'Measure a 50-ohm load',tab:'cal'},{k:'r',t:'Load',min:10,max:300,step:5,tab:'load',u:v=>v+' Ω on a 50 Ω line'},{k:'fw',t:'Forward power',min:10,max:200,step:10,tab:'load',u:v=>v+' W'},{k:'m',opts:{swr:'Antenna',cable:'Cable length',vf:'Velocity factor',lc:'Tuned circuit'},tab:'an'}],
  draw(s){
    const box=(x,t,k)=>R(x,22,44,40,'card',6,1,k||'ink',2)+T(x+22,46,t,'middle',k||'ink',12);
    const H=x=>1/(1+((x-160)/26)**6);
    if(s.tab==='s'){
      const o=+s.sp[1],i=+s.sp[2],xs={1:62,2:238},same=o===i,k=same?'red':'blue';let g=box(18,'Port 1',i===1||o===1?k:0)+box(238,'Port 2',i===2||o===2?k:0)+R(118,18,64,48,'tint',6,1,'ink',2)+T(150,40,'filter','middle','ink',12)+T(150,56,'under test');
      if(same){const a=i===1?66:234,b=i===1?114:186;g+=A(a,32,b,32,k)+A(b,52,a,52,k)}else g+=A(xs[i]+(i===1?4:-4),42,i===1?114:186,42,k)+A(i===1?186:114,42,xs[o]+(i===1?48:-48)-(i===1?52:-52),42,k);
      const f=same?x=>92+58*H(x):x=>92+58*(1-H(x));g+=R(34,86,252,70,'face',4,1,'line',1)+P(plot(f,34,286,240),k)+T(160,172,'frequency')+T(30,96,'0 dB','end','mute',10);
      const nm={S11:'reflected back at the input port',S21:'forward gain, through the filter',S12:'backward, from output to input',S22:'reflected back at the output port'}[s.sp];
      return{g,eq:`${s.sp}: <em>${{S11:'input reflection',S21:'forward gain',S12:'reverse gain',S22:'output reflection'}[s.sp]}</em>`,say:[
        ['E4B07',`The subscripts are <b>the port or ports at which measurements are made</b>. Read them backwards: ${s.sp} is out at ${o}, from a signal into ${i}.`],
        s.sp==='S21'&&['E4B03','Forward gain goes in at 1 and comes out at 2: <b>S21</b>.'],s.sp==='S11'&&['E4B04','In at 1 and back out at 1: <b>S11</b> is the input port return loss or reflection coefficient (equivalent to VSWR).'],
        ['E4B09','With two ports you can send a signal through a device, so a two-port analyzer measures <b>filter frequency response</b>. That curve is drawn above.'],
        ['E4B11','A vector network analyzer measures <b>input impedance, output impedance and reflection coefficient</b>. All these choices are correct.']]};
    }
    if(s.tab==='cal'){
      const all=s.ks&&s.ko&&s.k5,n=s.ks+s.ko+s.k5,J=all?0:(3-n)*4;let g='';
      [['short',s.ks],['open',s.ko],['50 Ω',s.k5]].forEach(([t,on],i)=>{const x=60+i*90;g+=L(x-20,20,x-4,20,on?'ok':'mute',2.5)+L(x-20,52,x-4,52,on?'ok':'mute',2.5)+(i===0?L(x-4,20,x-4,52,on?'ok':'mute',2.5):i===2?P(`M${x-4} 20 v6 l-5 3 l10 4 l-10 4 l10 4 l-5 3 V52`,on?'ok':'mute',2.5):'')+T(x+14,40,t,'start',on?'ok':'mute',13)});
      return{g:g+R(34,76,252,74,'face',4,1,'line',1)+P(plot(x=>98+J*Math.sin(x*.16)+J*.7*Math.sin(x*.41+1),34,286,300),all?'ok':'red')+L(34,98,286,98,'mute',1,'4 3')+T(160,168,'a perfect load should read as a flat line'),eq:all?'<em>Calibrated</em>':`${n} of 3 loads measured`,ok:all?'The analyzer now knows its own cables and can subtract them.':'',say:[
        ['E4B05','The three test loads that calibrate a vector network analyzer are a <b>short circuit, an open circuit, and 50 ohms</b>.']]};
    }
    if(s.tab==='load'){
      const G=(s.r-50)/(s.r+50),rf=s.fw*G*G,ab=s.fw-rf,sw=(1+Math.abs(G))/(1-Math.abs(G)),w=v=>4+v/200*18;
      return{g:R(14,30,56,70,'card',6,1,'ink',2)+T(42,69,'radio','middle','ink',12)+R(230,30,56,70,'card',6,1,'ink',2)+T(258,62,'load','middle','ink',12)+T(258,80,s.r+' Ω','middle','ink',12)+A(78,50,222,50,'blue',Math.max(2,w(s.fw)/2.4))+(rf>.05?A(222,86,78,86,'red',Math.max(1.5,w(rf)/2.4)):'')+T(150,36,`forward ${s.fw} W`,'middle','blue',13)+T(150,112,`reflected ${fmt(rf,3)} W`,'middle','red',13)+T(150,142,`absorbed ${fmt(ab,3)} W`,'middle','ok',16)+T(150,166,`reflection coefficient ${fmt(G,2)}, SWR ${fmt(sw,3)}`,'middle','ink',12),
        eq:{_:`${s.fw} - ${fmt(rf,3)} = <em>${fmt(ab,3)} watts</em>`,E9E07:`Reflection coefficient <em>${fmt(G,2)}</em>`},say:[
        ['E4B06',`Power absorbed by the load = forward minus reflected = ${s.fw} - ${fmt(rf,3)} = <b>${fmt(ab,3)} watts</b>.`],
        ['E9E07','The <b>reflection coefficient</b> describes the interaction of a load and transmission line: how much of the wave bounces. At 50 Ω it is zero.']]};
    }
    const M={swr:['SWR 1.4, 52 Ω',x=>94-58*Math.min(1,(Math.abs(x-150)/80)**1.4),'antenna: dip where it matches'],cable:['41 ft',x=>65+22*Math.sin(x*.12),'cable: ripples give its length'],vf:['VF 0.66',x=>65+22*Math.sin(x*.12+1),'known length + ripples = velocity factor'],lc:['7.05 MHz',x=>90-50*Math.exp(-(((x-190)/9)**2)),'tuned circuit: peak at resonance']}[s.m];
    return{g:R(44,14,212,144,'#2b2f2d',12)+R(58,26,184,84,'#0d1420',4)+P(plot(x=>M[1](x)+4,60,240,300),'#7be08f',2)+`<text x="150" y="140" style="font:700 20px 'Barlow Condensed',sans-serif;fill:#ffd84a;text-anchor:middle">${M[0]}</text>`+T(150,174,M[2]),eq:`Reads <em>${M[0]}</em>`,say:[
      ['E4A07','The advantage over an SWR bridge: <b>antenna analyzers compute SWR and impedance automatically</b>. They measure. They don\'t tune anything.'],
      ['E4A11','It can measure <b>velocity factor</b>, <b>cable length</b> and the <b>resonant frequency of a tuned circuit</b>. All these choices are correct.'],
      ['E4A08','SWR can be measured with a <b>directional wattmeter</b>, a <b>vector network analyzer</b> or an <b>antenna analyzer</b>. All these choices are correct.']]};
  }});
};
