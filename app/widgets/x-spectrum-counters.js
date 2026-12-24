/* x-spectrum-counters: two-tone test on a spectrum analyzer, a counter with prescaler and time base error, voltmeter loading.
   presets: tab sa|cnt|vm, drive 0-10, two (AF tones on), f MHz, pre, ppm, opv kohms per volt, fs volts */
WIDGETS['x-spectrum-counters']=(el,c)=>{
  const{T,L,R,C,P,plot,res,gnd}=XG;
  lab(el,c,{title:'The test bench',lead:'Three instruments, and the one thing that limits each.',
  tabs:{sa:'Spectrum analyzer',cnt:'Counter',vm:'Voltmeter'},D:{drive:3,two:true,f:50,pre:false,ppm:1,opv:20,fs:10},h:s=>s.tab==='vm'?150:172,
  ui:[{k:'two',tog:'Two audio tones into the microphone jack',tab:'sa'},{k:'drive',t:'Transmitter drive',min:1,max:10,tab:'sa',u:v=>v<6?v+' (clean)':v+' (too much)'},{k:'f',t:'Input signal',min:10,max:900,log:1,tab:'cnt',u:v=>fmt(v,3)+' MHz'},{k:'pre',tog:'Prescaler, divide by 10',tab:'cnt'},{k:'ppm',t:'Time base error',min:0,max:20,step:.5,tab:'cnt',u:v=>v+' parts per million'},{k:'opv',t:'Sensitivity',min:1,max:100,log:1,tab:'vm',u:v=>fmt(v,2)+' kΩ per volt'},{k:'fs',t:'Full scale range',min:10,max:50,step:10,tab:'vm',u:v=>v+' V'}],
  draw(s){
    if(s.tab==='sa'){
      let g=R(34,10,252,120,'#0d1420',6);const pk=(x,h,k)=>`<path d="M${x-5} 122 L${x} ${122-h} L${x+5} 122" style="fill:none;stroke:${k};stroke-width:2"/>`,imd=Math.max(0,(s.drive-3)*13);
      if(s.two){g+=pk(140,92,'#7be08f')+pk(180,92,'#7be08f');[[100,1],[220,1],[60,.65],[260,.65]].forEach(([x,m])=>{if(imd*m>3)g+=pk(x,Math.min(80,imd*m),'#ff8a70')})}
      g+=L(38,122,282,122,'#4a5f7a',1);return{g:g+T(160,148,'frequency →','middle','ink',12)+`<g transform="translate(22 76) rotate(-90)">${T(0,0,'amplitude →','middle','ink',12)}</g>`+T(160,166,s.two?(imd>3?'red: distortion products beside the two tones':'just the two tones'):'no audio, no output'),
        eq:{_:s.two?(imd>3?'<em>Intermodulation</em> showing':'Clean'):'Nothing to test',E4A02:'Amplitude <em>and frequency</em>',E4A03:'<em>Spectrum analyzer</em>'},say:[
        ['E4A02','A spectrum analyzer displays <b>signal amplitude</b> (up) <b>and frequency</b> (across). A scope would show time across.'],
        ['E4A03','Spurious signals and intermodulation products are extra frequencies, so the instrument that shows them is the <b>spectrum analyzer</b>.'],
        ['E4B10','To measure intermodulation in an SSB transmitter: <b>modulate the transmitter using two AF signals having non-harmonically related frequencies and observe the RF output with a spectrum analyzer</b>. AF means audio: they go in the microphone jack.']]};
    }
    if(s.tab==='cnt'){
      const fi=s.pre?s.f/10:s.f,over=fi>100,rd=s.f*(1+s.ppm/1e6),X=v=>30+240*Math.log10(v/1)/3;
      return{g:R(20,10,260,56,'#0d1420',8)+`<text x="268" y="50" style="font:700 30px 'Barlow Condensed',sans-serif;fill:${over?'#ff8a70':'#7be08f'};text-anchor:end">${over?'OVER RANGE':rd.toFixed(6)+' MHz'}</text>`+L(30,110,270,110,'mute',2)+R(30,100,X(100)-30,20,'ok',3,.25)+T(32,94,'counter works to 100 MHz','start','ok')+[1,10,100,1000].map(v=>T(X(v),136,v)).join('')+C(X(fi),110,7,over?'red':'blue','card')+(s.pre?C(X(s.f),110,4,'mute')+T(X(s.f),154,'signal','middle')+T(X(fi),154,'counter sees','middle','blue'):T(X(fi),154,'counter sees','middle',over?'red':'blue')),
        eq:{_:over?'Too fast to count':`Off by <em>${fmt(Math.abs(rd-s.f)*1e6,3)} Hz</em>`,E4B01:`Off by <em>${fmt(Math.abs(rd-s.f)*1e6,3)} Hz</em>`},no:over?'Switch the prescaler on.':'',say:[
        ['E4A05','A prescaler divides the input, to <b>reduce the signal frequency to within the counter\'s operating range</b>. The display multiplies it back.'],
        ['E4B01','A counter counts cycles during a gate it times itself. If that clock is off, so is every reading: <b>time base accuracy</b> matters most.']]};
    }
    const Rm=s.opv*s.fs,p=100*Rm/(100+Rm),v=10*p/(100+p);
    return{g:P('M30 20 H110 V28 M110 68 V76 M110 116 V126 H30 M110 72 H210 V52 M210 100 V126 H110','ink',2)+res(110,48,40,1)+res(110,96,40,1)+C(210,76,24,'card','red',2.5)+T(210,82,fmt(v,3)+' V','middle','red',14)+T(96,52,'100 kΩ','end')+T(96,100,'100 kΩ','end')+T(24,24,'10 V','end','ink',11)+T(286,38,`meter ${fmt(Rm,3)} kΩ`,'end','ink',12)+T(286,144,'true voltage here: 5 V','end'),
      eq:{_:`Reads ${fmt(v,3)} V, true 5 V`,E4B02:`${s.fs} V x ${fmt(s.opv,2)} kΩ/V = <em>${fmt(Rm,3)} kΩ</em>`},say:[
      ['E4B02',`<b>The full scale reading of the voltmeter multiplied by its ohms per volt rating is the input impedance of the voltmeter</b>: ${s.fs} V x ${fmt(s.opv,2)} kΩ/V = ${fmt(Rm,3)} kΩ.`],['','A low-impedance meter steals current and pulls the voltage down. More ohms per volt disturbs the circuit less.']]};
  }});
};
