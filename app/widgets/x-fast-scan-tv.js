/* x-fast-scan-tv: an interlaced raster drawn line by line, a vestigial sideband spectrum, digital TV coding rate and symbols, and a cable-ready TV on 70 cm.
   presets: tab scan|vsb|dig|chan, n lines drawn 0-525, lo MHz of lower sideband kept 0-4.2, rate 1/2|2/3|3/4|5/6|7/8, mod qpsk|q16|q64, tuner cable|air, ch 55-63 */
WIDGETS['x-fast-scan-tv']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,rnd=seeded(7),snow=Array.from({length:330},()=>rnd());
  const px=(u,v)=>Math.hypot((u-.76)*1.6,v-.26)<.15?'#ffd34d':v>.8-.28*Math.exp(-Math.pow((u-.3)/.2,2))?(v>.86?'#2f7d4f':'#4c9a62'):v<.35?'#5aa9e6':'#9ccdf2';
  const line=(x,y,w,h,v)=>{let s='',a=0,k=px(0,v);for(let i=1;i<=44;i++){const q=i<44?px(i/44,v):null;if(q!==k){s+=R(x+w*a/44,y,w*(i-a)/44+.3,h,k);a=i;k=q}}return s};
  lab(el,c,{title:'Inside a TV signal',lead:'Draw a picture one line at a time, trim its sideband, or send it as digital blocks.',
  tabs:{scan:'Scan',vsb:'Sideband',dig:'Digital',chan:'70 cm'},D:{n:120,lo:.75,rate:'3/4',mod:'qpsk',tuner:'cable',ch:57},h:176,
  ui:[{k:'n',t:'Lines drawn so far',min:0,max:525,step:5,tab:'scan',u:v=>`${v} of 525`},
    {k:'lo',t:'Lower sideband kept',min:0,max:4.2,step:.05,tab:'vsb',u:v=>fmt(v,3)+' MHz'},
    {k:'rate',opts:{'1/2':'1/2','2/3':'2/3','3/4':'3/4','5/6':'5/6','7/8':'7/8'},tab:'dig'},{k:'mod',opts:{qpsk:'QPSK',q16:'16-QAM',q64:'64-QAM'},tab:'dig'},
    {k:'tuner',opts:{cable:'Tuner set to cable',air:'Set to antenna'},tab:'chan'},{k:'ch',t:'TV channel',min:55,max:63,tab:'chan',u:v=>v}],
  draw(s){
    if(s.tab==='scan'){
      const N=21,h=6.4,y0=14,d=s.n/525*N,odd=11;let g=R(56,y0-4,188,N*h+8,'#15191d',5),cur=-1;
      for(let i=0;i<N;i++){const r=i<odd?i*2:(i-odd)*2+1;if(i<d){const f=Math.min(1,d-i);g+=line(62,y0+r*h,176,h-.8,r/(N-1));if(f<1)g+=R(62+176*f,y0+r*h,176*(1-f),h-.8,'#15191d');if(i>=d-1&&d<N){cur=r;g+=C(62+176*f,y0+r*h+h/2,4,'card','red')}}}
      const f1=s.n<=262;g+=T(150,170,s.n>=525?'both fields done: one frame':f1?'field 1: odd-numbered lines':'field 2: even lines fill the gaps','middle','ink',12);
      return{g,alt:`${s.n} of 525 lines drawn`,eq:{_:s.n>=525?'2 fields = 1 frame = <em>525 lines</em>':f1?'Field 1: <em>odd lines</em>':'Field 2: <em>even lines</em>',E2B02:'<em>525</em> lines in a frame'},say:[
        ['E2B03','Interlaced: the picture is built by <b>scanning odd-numbered lines in one field and even-numbered lines in the next</b>. Drag the slider and watch it come back to fill the gaps.'],
        ['E2B02','A fast-scan (NTSC) frame has <b>525</b> horizontal lines. (Each stripe drawn here stands for 25 of them.)']]};
    }
    if(s.tab==='vsb'){
      const X=f=>150+f*26,lo=s.lo,bw=lo+4.2,am=lo>4,ssb=lo<.3;
      let g=L(16,120,284,120,'mute',1.5)+P(`M${X(-4.2)} 120 V52 H${X(4)} L${X(4.2)} 120 Z`,'line',1.5,'4 3')+P(`M${X(-lo-.12)} 120 L${X(-lo)} 52 H${X(4)} L${X(4.2)} 120 Z`,'blue',2,'','tint')+L(X(0),120,X(0),28,'red',3)+T(X(0),20,'carrier','middle','red',12);
      g+=T(X(2.1),82,'complete upper','middle','ink',11)+T(X(2.1),96,'sideband','middle','ink',11)+(lo>1.9?T(X(-lo/2),90,am?'full lower':'part of lower','middle','ink',11):'');
      g+=A(X(0),138,X(-lo),138)+A(X(0),138,X(4.2),138)+T(150,158,`${fmt(bw,3)} MHz wide`,'middle','red',13);
      return{g,eq:am?`Plain AM: ${fmt(bw,3)} MHz`:ssb?`One sideband: ${fmt(bw,3)} MHz`:`One and a bit: <em>${fmt(bw,3)} MHz</em>`,
        ok:!am&&!ssb?'Narrower than AM, and the low video frequencies survive.':'',no:am?'Both complete sidebands: twice the space for the same picture.':ssb?'The filter now cuts right at the carrier, where the low video frequencies (the big areas of the picture) sit.':'',say:[
        ['E2B06','Vestigial sideband is <b>amplitude modulation in which one complete sideband and a portion of the other are transmitted</b>. The leftover portion is the vestige.'],
        ['E2B05','Why keep a piece? <b>Vestigial sideband reduces the bandwidth while increasing the fidelity of low frequency video components</b>, which sit right beside the carrier.']]};
    }
    if(s.tab==='dig'){
      const[a,b]=String(s.rate).split('/').map(Number),n=b*3,w=264/n,k={qpsk:2,q16:4,q64:8}[s.mod];let g=T(18,16,'One stretch of the data stream','start');
      for(let i=0;i<n;i++)g+=R(18+i*w,24,w-2,28,i%b<a?'blue':'red',3);
      g+=T(18,68,'blue: picture data','start','blue',12)+T(282,68,'red: error correction','end','red',12);
      g+=L(60,122,140,122,'line',1)+L(100,82,100,162,'line',1);for(let i=0;i<k;i++)for(let j=0;j<k;j++)g+=C(100+(k===2?(i?26:-26):(i-(k-1)/2)*64/(k-1)),122+(k===2?(j?26:-26):(j-(k-1)/2)*64/(k-1)),k===8?2.5:4,'ink');
      g+=T(160,112,`${k*k} different symbols`,'start','ink',12)+T(160,130,`${Math.log2(k*k)} bits in each`,'start','ink',12)+T(160,148,'phase and amplitude','start');
      const p=Math.round(1000*(b-a)/b)/10;
      return{g,eq:{_:`Rate ${a}/${b}: <em>${p}%</em> error correction`,E2B07:'<em>QAM and QPSK</em>'},say:[
        ['E2B01',`Coding rate ${a}/${b} means ${a} of every ${b} bits are picture. The other <b>${p}% of the data sent is forward error correction data</b>, which lets the receiver repair damage without asking again.`],
        ['E2B07','DVB-T digital television signals use <b>QAM and QPSK</b>. Each dot is one symbol the transmitter can send.'],
        ['','Lower rate: tougher signal, less room for picture.']]};
    }
    const on=s.tuner==='cable'&&s.ch===60,cab=s.tuner==='cable',f0=cab?420+(s.ch-57)*6:0,X=f=>20+(f-408)*260/48;let g='';
    g+=R(96,8,108,76,'#15191d',6);for(let i=0;i<11;i++)if(on)g+=line(102,14+i*5.8,96,6,i/10);else for(let j=0;j<16;j++){const q=Math.round(60+snow[i*16+j]*170);g+=R(102+j*6,14+i*5.8,6.2,6,`rgb(${q},${q},${q})`)}
    g+=T(214,40,'TV on','start')+T(214,56,`channel ${s.ch}`,'start','ink',12);
    g+=R(X(420),104,X(450)-X(420),24,'okbg',3,1,'ok')+T(X(435),99,'70 cm band, 420 to 450 MHz','middle','ok',11)+L(20,128,280,128,'mute',1.5);
    for(let i=0;i<8;i++)g+=L(X(408+i*6),122,X(408+i*6),134,'mute',1)+T(X(411+i*6),146,55+i);
    g+=R(X(438),108,X(444)-X(438),16,'red',2)+T(X(441),120,'ATV','middle','card',10)+(cab&&s.ch<63?R(X(f0),134,X(f0+6)-X(f0),16,'none',3,1,'red',2):'')+T(150,168,cab?'cable channel numbers, 6 MHz each':'over-the-air UHF starts up at 470 MHz: off this chart');
    return{g,eq:on?'Picture on <em>cable channel 60</em>':'Snow',ok:on?'An ordinary cable-ready analog TV is the receiver.':'',no:on?'':cab?'The ham station is on 439.25 MHz. Slide the TV to its channel.':'On the antenna setting the TV skips 420 to 450 MHz completely.',say:[
      ['E2B08','Cable TV put channels where the 70 cm band is. By <b>transmitting on channels shared with cable TV</b>, hams can be watched on a commercial analog TV with no extra gear.'],['','Cable channels 57 to 61 fall inside the 70 cm band.']]};
  }});
};
