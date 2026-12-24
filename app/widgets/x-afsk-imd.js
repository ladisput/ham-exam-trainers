/* x-afsk-imd: an idling PSK signal's two tones through a transmitter that runs out of headroom: envelope, computed spectrum and IMD reading.
   presets: vol computer volume 5-100 %, gain radio audio gain 5-100 % */
WIDGETS['x-afsk-imd']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,W=2*Math.PI,N=256,memo={};
  const sat=v=>v/Math.pow(1+Math.pow(Math.abs(v),4),.25),sp=d=>{const k=d.toFixed(3);return memo[k]||(memo[k]=[1,3,5,7].map(h=>{let a=0;for(let i=0;i<N;i++)a+=sat(d*Math.cos(W*i/N))*Math.cos(W*h*i/N);return Math.abs(a)*2/N}))};
  lab(el,c,{title:'Turn it down',lead:'An idling PSK signal is just two clean tones. Push the audio too hard and extra ones grow beside them.',
  D:{vol:40,gain:50},h:200,
  ui:[{k:'vol',t:'Computer volume',min:5,max:100,u:v=>v+'%'},{k:'gain',t:'Radio audio input gain',min:5,max:100,u:v=>v+'%'}],
  draw(s){
    const d=Math.max(.02,s.vol*s.gain/10000*3.1),a=sp(d),imd=Math.max(-45,20*Math.log10(a[1]/a[0]+1e-9)),ok=imd<=-30,pw=Math.min(100,Math.round(100*a[0]*a[0]/1.2));
    let g=P(plot(x=>36-28*sat(d*Math.cos((x-20)/65*Math.PI))*Math.cos(x*1.9),20,280,1300),'blue',1.1)+L(20,8,280,8,'red',1,'4 3')+T(284,78,d>1.05?'tops squashed flat':'rounded tops: room to spare','end',d>1.05?'red':'ok',12);
    const Y=v=>172-(v+45)*1.75;g+=R(44,93,236,79,'face',4,1,'line',1)+L(44,Y(-30),280,Y(-30),'ok',1.5,'5 3')+T(40,Y(-30)+4,'-30','end','ok',12)+T(40,Y(0)+6,'0 dB','end');
    for(let i=0;i<4;i++){const v=Math.max(-45,20*Math.log10(a[i]/a[0]+1e-9));for(const z of[-1,1])g+=R(162+z*(12+i*30)-4,Y(v),8,172-Y(v),i?'red':'blue',1)}
    g+=T(162,188,'blue: your two tones, red: distortion','middle','ink',12);
    return{g,alt:`IMD ${Math.round(imd)} dB`,eq:{_:`IMD: <em>${imd<=-45?'below -45':Math.round(imd)} dB</em>`,E8D09:`Limit: <em>-30 dB</em>. Yours: ${Math.round(imd)}`},ok:ok?'Clean. The red tones stay under the line.':'',no:ok?'':'Too wide: you are covering the stations beside you.',say:[
      ['E8D07','The usual cause of overmodulated AFSK is <b>excessive transmit audio levels</b>. Either slider can do it.'],
      ['E8D08','The number that measures this damage is <b>Intermodulation Distortion (IMD)</b>: how strong the extra tones are compared with the real ones.'],
      ['E8D09','For an idling PSK signal, <b>-30 dB</b> is the acceptable maximum. It is a negative number because the distortion must be far below the signal. Lower is better.']]};
  }});
};
