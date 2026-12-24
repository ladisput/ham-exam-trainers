/* x-band-edges: a carrier with its sideband against a band edge, how wide a signal may be, and a 60 m channel.
   presets: tab sb|wd|ch, e 20t|20d|75 (which edge), off kHz from the edge, bw kHz, sb usb|lsb, k hf|60 (width limit), w kHz, cw kHz from the bottom of the channel */
WIDGETS['x-band-edges']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,E={'20t':[14350,0,'top of 20 m'],'20d':[14150,0,'top of the 20 m data segment'],75:[3600,1,'bottom of 75 m phone']};
  const M=k=>(k/1000).toFixed(4).replace(/0$/,'')+' MHz',near=(a,b)=>Math.abs(a-b)<.011;
  lab(el,c,{title:'Keep the whole signal inside',lead:'The dial shows the carrier, but the signal spreads out to one side of it. Every bit of it has to stay in the band.',
  tabs:{sb:'Sideband',wd:'Signal width',ch:'60 m channel'},D:{e:'20t',off:-5,bw:3,sb:'usb',k:'hf',w:6,cw:.4},h:s=>s.tab==='sb'?158:140,
  ui:[{k:'e',opts:{'20t':'20 m top edge','20d':'20 m data edge',75:'75 m phone edge'},tab:'sb'},{k:'sb',opts:{usb:'USB',lsb:'LSB'},tab:'sb'},
    {k:'off',t:'Carrier',min:-6,max:6,step:.1,tab:'sb',u:(v,s)=>M(E[s.e][0]+v)},{k:'bw',t:'Signal bandwidth',min:.5,max:4,step:.1,tab:'sb',u:v=>fmt(v,3)+' kHz'},
    {k:'k',opts:{hf:'Digital voice or SSTV on HF',60:'Data on 60 m'},tab:'wd'},{k:'w',t:'Signal bandwidth',min:.2,max:20,step:.2,tab:'wd',u:v=>fmt(v,3)+' kHz'},
    {k:'cw',t:'CW signal',min:0,max:2.8,step:.1,tab:'ch',u:v=>near(v,1.4)?'center of the channel':fmt(v,2)+' kHz above the channel\'s lower edge'}],
  draw(s){
    if(s.tab==='sb'){
      const[ed,low,nm]=E[s.e],f=ed+s.off,lo=s.sb==='usb'?f:f-s.bw,hi=lo+s.bw,x=k=>150+(k-ed)*13.5,X0=16,X1=284;
      const out=low?Math.max(0,Math.min(s.bw,ed-lo)):Math.max(0,Math.min(s.bw,hi-ed)),ok=out<.001,cl=v=>Math.max(X0,Math.min(X1,v));
      let g=R(X0,42,X1-X0,78,'badbg')+R(low?150:X0,42,134,78,'okbg')+T(low?280:20,136,low?'phone allowed':'inside',low?'end':'start','ok',12)+T(low?20:280,136,'outside',low?'start':'end','red',12);
      const blk=(a,b,col)=>b>a?R(cl(x(a)),66,cl(x(b))-cl(x(a)),54,col,2):'';
      g+=low?blk(lo,Math.min(hi,ed),'red')+blk(Math.max(lo,ed),hi,'blue'):blk(Math.max(lo,ed),hi,'red')+blk(lo,Math.min(hi,ed),'blue');
      g+=L(150,36,150,124,'ink',2.5)+T(150,152,`${(ed/1000).toFixed(3)} MHz, ${nm}`,'middle','ink',12);
      g+=L(x(f),30,x(f),120,'amber',3)+T(Math.max(60,Math.min(240,x(f))),14,`carrier ${M(f)}`,'middle','ink',12);
      g+=A(x(f),56,x(s.sb==='usb'?f+2.2:f-2.2),56,'amber',2);
      const far=s.sb==='usb'?hi:lo;
      return{g,alt:`Carrier at ${M(f)}, signal from ${M(lo)} to ${M(hi)}`,eq:{_:`Signal covers ${M(lo).replace(' MHz','')} to <em>${M(hi)}</em>`,E1A03:`14.150 - 0.0028 = <em>${M(f)}</em>`,E1A02:`Lowest LSB carrier: edge + <em>${fmt(s.off,2)} kHz</em>`},
        ok:ok?'The whole signal is inside.':'',no:ok?'':`${out>=s.bw-.001?'The whole signal is':`The ${low?'lower':'upper'} ${fmt(out,2)} kHz of the signal is`} outside.`,
        say:(s.e==='20t'?[['E1A01',s.sb==='usb'?`USB spreads upward: ${M(f)} + ${fmt(s.bw,2)} kHz = ${M(far)}. The band ends at 14.350 MHz${ok?', so this fits.':`, so <b>the upper ${fmt(out,2)} kHz of the signal is outside the 20-meter band</b>, even though the dial reads inside it.`}`:'LSB spreads down, away from this edge. But phone on 20 m is USB, so the top edge is the one to watch.']]
          :s.e==='20d'?[['E1A03',`The 20 m data segment stops at 14.150 MHz. USB spreads up by its full width, so back the carrier off by that much: <b>${M(ed-s.bw)}</b> is the highest one.`]]
          :[['E1A02',`LSB spreads downward, so the carrier must sit one full bandwidth <b>above the lower band edge</b>. For a normal 3 kHz signal that is <b>3 kHz</b>.`],
            ['E1A04',ok?'Extra phone starts at 3.600 MHz. This carrier is far enough up.':`<b>No, you can't answer there: the sideband components extend beyond the edge of the phone band segment</b> at 3.600 MHz, down to ${M(lo)}.`]])
          .concat([['',s.sb==='usb'?'USB: watch the top edge.':'LSB: watch the bottom edge.']])};
    }
    if(s.tab==='wd'){
      const lim=String(s.k)==='60'?2.8:3,ok=s.w<=lim+1e-9,x=k=>150+k*12.5,w=s.w/2;
      let g=R(16,26,268,74,'face',4,1,'line',1)+R(x(-lim/2),26,lim*12.5,74,'okbg')+R(x(-w),50,s.w*12.5,50,ok?'blue':'red',2,.85);
      g+=L(x(-lim/2),20,x(-lim/2),100,'ok',2,'4 3')+L(x(lim/2),20,x(lim/2),100,'ok',2,'4 3')+T(150,14,`limit ${lim} kHz`,'middle','ok',12)+L(x(-w),110,x(w),110,'ink',2)+T(150,128,`your signal ${fmt(s.w,3)} kHz`,'middle','ink',12);
      return{g,eq:ok?`<em>${fmt(s.w,3)} kHz</em> fits`:`${fmt(s.w,3)} kHz is <em>too wide</em>`,ok:ok?'Within the limit.':'',no:ok?'':`Over the ${lim} kHz limit.`,say:[
        lim===3?['E1B02','Digital voice and slow-scan TV on HF get the same room as an ordinary SSB voice signal: <b>3 kHz</b>.']:['E1C01','A data emission on 60 meters may be at most <b>2.8 kHz</b> wide.'],
        ['',lim===3?'The 10, 15 and 20 kHz answers would cover several voice signals.':'Do not mix it up with 3 kHz: the 60 m number is a little smaller.']]};
    }
    const x=k=>45+k*75,ok=near(s.cw,1.4);
    return{g:R(45,24,210,76,'okbg')+L(45,18,45,106,'ink',2)+L(255,18,255,106,'ink',2)+L(150,24,150,100,'mute',1.5,'4 3')+T(150,16,'center','middle','mute',12)+R(x(s.cw)-3,38,6,62,ok?'blue':'red',2)+L(45,116,255,116,'mute',1.5)+T(150,132,'one 60 m channel, 2.8 kHz wide'),
      eq:ok?'On the <em>center frequency</em>':'Off center',ok:ok?'That is where CW goes.':'',no:ok?'':'Inside the channel, but not where the rule puts CW.',say:[
      ['E1A06','On a 60 m channel a CW signal goes <b>at the center frequency of the channel</b>. Being somewhere inside it is not enough.']]};
  }});
};
