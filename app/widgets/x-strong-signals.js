/* x-strong-signals: oscillator phase noise copied onto a strong neighbor, the right filter for each unwanted signal, image frequency against IF, a converter clipping, and FM capture.
   presets: tab pn|filt|img|adc|fm, pn 0-10, off kHz 1-20, prob out|near|adj, fix none|pre|roof|shift, ifm MHz, v volts, d dB (B above A) */
WIDGETS['x-strong-signals']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG;
  lab(el,c,{title:'Living next to a loud one',lead:'You want a weak signal. Something strong is on the air too. Find out how it gets in, and how to stop it.',
  tabs:{pn:'Phase',filt:'Filter',img:'Image',adc:'ADC',fm:'FM'},D:{pn:7,off:5,prob:'out',fix:'none',ifm:9,v:.6,d:-10},h:176,
  ui:[{k:'pn',t:'Oscillator phase noise',min:0,max:10,step:.5,tab:'pn',u:v=>v<2?'very clean':v<5?'fair':v<8?'dirty':'terrible'},{k:'off',t:'Strong signal is away by',min:1,max:20,step:.5,tab:'pn',u:v=>v+' kHz'},
    {k:'prob',opts:{out:'Out of band',near:'5 kHz away',adj:'Overlap'},tab:'filt'},{k:'fix',opts:{none:'None',pre:'Preselector',roof:'Roofing',shift:'IF shift'},tab:'filt'},
    {k:'ifm',t:'Intermediate frequency',min:.455,max:70,log:1,tab:'img',u:v=>fmt(v,3)+' MHz'},{k:'v',t:'Input signal peak',min:.1,max:2,step:.05,tab:'adc',u:v=>fmt(v,3)+' V'},{k:'d',t:'Station B compared with station A',min:-20,max:20,tab:'fm',u:v=>(v>0?'+':'')+v+' dB'}],
  draw(s){
    if(s.tab==='pn'){
      const X=k=>70+k*10,sk=k=>Math.min(1,(.015+s.pn*.1)/(1+Math.pow(Math.abs(k)/3.2,1.15))),nz=sk(s.off)*92,bad=nz>24,r=seeded(6);
      let g=L(20,146,290,146,'mute',1.5)+P(plot(x=>146-Math.max(0,sk((x-X(s.off))/10)*92-r()*3),20,290,270)+'L290 146 L20 146 Z','red',1,'','red',.4)+L(X(s.off),146,X(s.off),30,'red',5)+L(X(0),146,X(0),116,'blue',5)+T(X(0),162,'yours','middle','blue',12)+T(Math.min(250,X(s.off)),20,'strong station','middle','red',12);
      if(s.off>=4)g+=T(Math.min(X(s.off)-6,222),162,`${s.off} kHz away`,'start','ink',11);
      return{g,eq:bad?'Your signal is <em>buried</em>':'Your signal is <em>clear</em>',no:bad?'The noise is not on the air. Your own oscillator put it there.':'',ok:bad?'':'A clean oscillator, or more distance, and the skirt stays low.',say:[
        ['E4C13','Reciprocal mixing is <b>local oscillator phase noise mixing with adjacent strong signals to create interference to desired signals</b>. The oscillator\'s fuzz gets copied onto the strong station, and the copy spreads over yours.'],
        ['E4C01','In an SDR the master clock plays the same part: excess phase noise <b>can combine with strong signals on nearby frequencies to generate interference</b>.']]};
    }
    if(s.tab==='filt'){
      const p=s.prob,f=s.fix,ok={out:'pre',near:'roof',adj:'shift'}[p]===f,base=140;
      const xs={out:236,near:196,adj:166}[p],bw=p==='adj'?30:p==='near'?6:5,cx=120;
      const F={none:()=>1,pre:x=>p==='out'?1/(1+Math.pow(Math.abs(x-cx)/62,6)):1,roof:x=>p==='adj'?1/(1+Math.pow(Math.abs(x-cx)/62,8)):1/(1+Math.pow(Math.abs(x-cx)/(p==='near'?34:14),8)),shift:x=>p==='adj'?1/(1+Math.pow(Math.abs(x-cx+22)/38,14)):1/(1+Math.pow(Math.abs(x-cx+4)/14,8))}[f];
      const lv=f==='shift'&&p!=='adj'||f==='roof'&&p==='out'?1:F(xs);
      let g=L(20,base,284,base,'mute',1.5)+R(cx-(p==='adj'?30:4),base-44,p==='adj'?60:8,44,'blue',2,.8)+(p==='adj'?R(xs-15,base-96*lv,bw+16,96*lv,'red',2,.7):R(xs-bw,base-104*lv,bw*2,104*lv,'red',2,.85));
      g+=p==='adj'?P(`M${xs-15} ${base} V${base-96} H${xs+bw+1} V${base}`,'red',1.2,'3 3'):P(`M${xs-bw} ${base} V${base-104} H${xs+bw} V${base}`,'red',1.2,'3 3');if(f!=='none')g+=P(plot(x=>base-112*F(x),20,284,264),'ok',2.5);
      g+=T(cx,base+16,'yours','middle','blue',12)+T(p==='adj'?188:xs,base+16,p==='out'?'another band':p==='near'?'5 kHz away':'too close','middle','red',12)+(f==='none'?'':T(20,20,{pre:'preselector, at the antenna',roof:'roofing filter, at the first IF',shift:'passband slid sideways'}[f],'start','ok',12));
      const no={pre:'A preselector is as wide as a whole band. This signal is inside it.',roof:p==='out'?'The roofing filter sits after the first mixer. By then the out-of-band signal has already overloaded the front end.':'The filter is wide enough to pass both, so the overlap stays.',shift:p==='out'?'IF shift works late in the receiver. The damage happens at the front.':'IF shift comes late in the receiver. The strong signal has already blocked the early stages.',none:'It goes straight in.'}[f];
      return{g,eq:ok?'<em>Fixed</em>':f==='none'?'Pick a filter':'Wrong tool',ok:ok?{out:'Stopped before the first stage.',near:'Stopped before it can block the later stages.',adj:'The overlap is outside the passband now.'}[p]:'',no:ok?'':no,say:[
        p==='out'&&['E4C02','Strong out-of-band signals are eliminated by <b>a front-end filter or preselector</b>.'],p==='out'&&['E4D09','The job of the preselector is <b>to increase the rejection of signals outside the band being received</b>.'],
        p==='near'&&['E4C12','A narrow-band roofing filter <b>improves blocking dynamic range by attenuating strong signals near the receive frequency</b>.'],
        p==='adj'&&['E4C14','IF shift is there <b>to reduce interference from stations transmitting on adjacent frequencies</b>. Your transmit frequency stays the same.'],['','Far away: preselector. Nearby: roofing filter. Touching: IF shift.']]};
    }
    if(s.tab==='img'){
      const rf=14.2,im=rf+2*s.ifm,lo=rf+s.ifm,X=f=>24+Math.log(f/8)/Math.log(25)*256,F=f=>1/Math.sqrt(1+Math.pow(f/rf-rf/f,2)*64),rej=-20*Math.log10(F(im)),ok=rej>=25,h=86*F(im),near=X(im)-X(rf)<44;
      let g=L(20,136,286,136,'mute',1.5)+P(plot(x=>{const f=8*Math.pow(25,(x-24)/256);return 136-96*F(f)},24,284,260),'ok',2.5)+L(X(rf),136,X(rf),52,'blue',5)+L(X(im),136,X(im),50,'line',5)+L(X(im),136,X(im),136-h,'red',5)+L(X(lo),136,X(lo),122,'ink',2);
      g+=T(X(rf)-6,152,'14.2 MHz','middle','blue',12)+T(near?X(rf)+30:Math.min(264,X(im)),152,near?`${fmt(im,3)}`:`image ${fmt(im,3)}`,near?'start':'middle','red',12)+T(284,20,'green: front-end filter','end','ok',12)+T(150,170,'image = wanted + 2 x IF','middle','ink',12);
      return{g,eq:`Image weakened by <em>${Math.round(rej)} dB</em>`,ok:ok?'The image is far down the side of the filter.':'',no:ok?'':'The image is so close that the front-end filter lets it in too.',say:[['E4C09','Why pick a high IF? It is <b>easier for front-end circuitry to eliminate image responses</b>. The image sits two IFs away, so a high IF pushes it far from the signal you want.'],['','The short black line is the local oscillator, halfway between.']]};
    }
    if(s.tab==='adc'){
      const over=s.v>1,Y=v=>80-v*30;let g=R(20,14,264,132,'face',4,1,'line',1)+R(20,14,264,Y(1)-14,'badbg')+R(20,Y(-1),264,146-Y(-1),'badbg')+[1,-1].map(v=>L(20,Y(v),284,Y(v),'red',2,'5 3')).join('')+P(plot(x=>Y(s.v*Math.sin((x-20)/264*6*Math.PI)),20,284,300),'mute',1.5,'3 3')+P(plot(x=>Y(Math.max(-1,Math.min(1,s.v*Math.sin((x-20)/264*6*Math.PI)))),20,284,400),over?'red':'blue',3);
      return{g:g+T(26,32,'reference voltage: 1 V','start','red',12)+T(152,166,'solid: what the converter reports','middle','ink',12),eq:over?'<em>Overloaded</em>':'Within range',no:over?'The tops are cut off. Every signal in the receiver is damaged at once.':'',ok:over?'':'The converter can follow the whole wave.',say:[['E4C08','An SDR is overloaded when its input exceeds <b>the reference voltage of the analog-to-digital converter</b>. The converter has no numbers for anything higher.'],['','Slide the input past 1 volt.']]};
    }
    const B=s.d>0,m=Math.abs(s.d),lock=m>=4,ba=60,hb=v=>30+v*1.5;
    const w=(x,k)=>k==='A'?Math.sin((x-20)/22):Math.sign(Math.sin((x-20)/9)),mix=x=>{const q=1/(1+Math.exp(-s.d*1.1));return (1-q)*w(x,'A')+q*w(x,'B')};
    const g=T(70,14,'station A','middle','blue',12)+R(40,ba+14-hb(-s.d),60,hb(-s.d),'blue',3)+T(230,14,'station B','middle','red',12)+R(200,ba+14-hb(s.d),60,hb(s.d),'red',3)+T(150,46,'same','middle','ink',12)+T(150,60,'frequency','middle','ink',12)+R(20,96,264,56,'face',4,1,'line',1)+P(plot(x=>124-20*mix(x),20,284,500),lock?(B?'red':'blue'):'mute',2)+T(152,170,'the audio you hear','middle','ink',12);
    return{g,eq:lock?`You hear only <em>station ${B?'B':'A'}</em>`:'A garbled fight',ok:lock?`${m} dB stronger is enough to take over.`:'',no:lock?'':'Nearly equal: neither one wins.',say:[['E4C03','An FM receiver suppresses the weaker of two signals on the same frequency. That is the <b>capture effect</b>.'],['','On AM or SSB you would hear both.']]};
  }});
};
