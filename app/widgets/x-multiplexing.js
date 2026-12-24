/* x-multiplexing: a time-frequency grid shared by FDM or TDM, OFDM subcarriers with adjustable spacing, frequency hopping past an interfering signal, direct sequence spreading and despreading.
   presets: tab share|ofdm|fh|ds, m fdm|tdm, k streams 2-4, sp spacing 0.6-1.4, key right|wrong, cp chips per bit 1-16, code receiver applies the code */
WIDGETS['x-multiplexing']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,K=['blue','red','ok','amber'],HOP=[4,1,6,2,7,0,5,3,6,1,4,7,2,5,0,3],WR=[2,5,1,7,3,6,0,4,1,3,7,0,5,2,6,4],CHIP=[1,-1,-1,1,1,1,-1,1,-1,-1,1,-1,1,1,-1,-1];
  lab(el,c,{title:'Sharing the air',lead:'Several streams, one channel. Slice it by frequency, by time, or spread everything out.',
  tabs:{share:'Share',ofdm:'OFDM',fh:'Hopping',ds:'Direct'},D:{m:'fdm',k:3,sp:1,key:'right',cp:8,code:true},h:176,
  ui:[{k:'m',opts:{fdm:'By frequency (FDM)',tdm:'By time (TDM)'},tab:'share'},{k:'k',t:'Data streams',min:2,max:4,tab:'share',u:v=>v},
    {k:'sp',t:'Subcarrier spacing',min:.6,max:1.4,step:.05,tab:'ofdm',u:v=>Math.abs(v-1)<.01?'exactly right':v<1?'too close':'off'},
    {k:'key',opts:{right:'Receiver knows the sequence',wrong:'Wrong sequence'},tab:'fh'},
    {k:'cp',t:'Code bits per data bit',min:1,max:16,tab:'ds',u:v=>v},{k:'code',tog:'Receiver applies the code',tab:'ds'}],
  draw(s){
    const grid=(nx,ny,fn)=>{let g='';const w=248/nx,h=124/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const q=fn(i,j);g+=R(36+i*w+.7,10+j*h+.7,w-1.4,h-1.4,q?q[0]:'face',2,q?q[1]||1:1)}return g+T(160,152,'time →','middle','ink',12)+T(24,76,'frequency →','middle','ink',12).replace('<text ','<text transform="rotate(-90 24 72)" ')};
    if(s.tab==='share'){
      const f=s.m==='fdm',k=s.k;
      return{g:grid(12,12,(i,j)=>f?(j%(12/k)<12/k-(k===4?.9:1)||true)&&[K[Math.floor(j*k/12)]]:[K[i%k]])+T(160,170,f?`${k} narrow bands, all day long`:`${k} streams taking turns`),
        eq:f?'Everyone gets a <em>band</em>':'Everyone gets a <em>turn</em>',say:[
        f&&['E8B10','Frequency division multiplexing is <b>dividing the transmitted signal into separate frequency bands that each carry a different data stream</b>. Each color runs the whole time.'],
        !f&&['E8B11','In digital time division multiplexing, <b>two or more signals are arranged to share discrete time slots of a data transmission</b>. Each color gets the whole width, briefly.'],
        ['','Flip between the two: the stripes turn sideways.']]};
    }
    if(s.tab==='ofdm'){
      const sinc=x=>Math.abs(x)<1e-6?1:Math.sin(Math.PI*x)/(Math.PI*x),W=30,X=i=>160+(i-2)*W*s.sp,leak=[0,1,3,4].reduce((a,i)=>a+Math.abs(sinc((2-i)*s.sp)),0),ok=leak<.02;
      let g=L(24,118,296,118,'mute',1);for(let i=0;i<5;i++)g+=P(plot(x=>118-88*sinc((x-X(i))/W),24,296,300),i===2?'red':'blue',i===2?2.8:1.5,'','none',i===2?1:.75);
      g+=L(X(2),20,X(2),126,'red',1.2,'3 3')+T(160,14,'at this peak, every other signal should be zero','middle','red',11)+T(160,156,ok?'the others cross zero right here':`${Math.round(leak*100)}% of junk from the neighbors`,'middle',ok?'ok':'red',13);
      return{g,eq:ok?'Neighbors read <em>zero</em>':'Subcarriers <em>interfere</em>',ok:ok?'They overlap, yet each can be read cleanly.':'',no:ok?'':'Slide the spacing back until the other curves cross zero at the dashed line.',say:[
        ['E8B08','OFDM is <b>a digital modulation technique using subcarriers at frequencies chosen to avoid intersymbol interference</b>. The spacing is the whole trick.'],['E8B07','Amateurs use OFDM for <b>digital modes</b>. Many slow subcarriers together carry a lot of data.']]};
    }
    if(s.tab==='fh'){
      const ok=s.key==='right';let hit=0;const g=grid(16,8,(i,j)=>{const jam=j===3,h=HOP[i]===j,l=(ok?HOP:WR)[i]===j;if(h&&l&&!jam)hit++;return h?[l&&!jam?'ok':l?'red':'blue']:jam?['amber',.75]:l?['line']:null});
      return{g:g+T(36,170,'orange: a station parked on one frequency','start','ink',11),eq:ok?`<em>${hit} of 16</em> hops heard`:`${hit} of 16 hops heard`,ok:ok?'The parked station spoils only the hops that land on it.':'',no:ok?'':'Without the same sequence you are almost never on the right frequency.',say:[
        ['E8D03','Frequency hopping is <b>rapidly varying the frequency of a transmitted signal according to a pseudorandom sequence</b>. It looks random, but both ends know the list.']]};
    }
    const cp=s.cp,D2=[1,-1],w=264/(2*cp),on=s.code;let d1='',d2='';
    for(let b=0;b<2;b++){d1+=`${b?'L':'M'}${18+b*132} ${D2[b]>0?14:32} H${150+b*132}`;for(let i=0;i<cp;i++){const v=D2[b]*(cp===1?1:CHIP[i]);d2+=`${b+i?'L':'M'}${(18+(b*cp+i)*w).toFixed(1)} ${v>0?44:62} H${(18+(b*cp+i+1)*w).toFixed(1)}`}}
    const S=(x0,wd,h,k,o=1)=>P(plot(x=>158-h*Math.exp(-Math.pow((x-x0)/wd,2)),18,282,264),k,2,'',k,o),wide=5+cp*4.2,low=64/Math.pow(cp,.6);
    const g=P(d1,'ink',2)+P(d2,'blue',1.8)+T(18,80,'your data on top, what is sent below','start')+L(18,158,282,158,'mute',1.5)+(on?S(170,wide,low,'amber',.55)+S(130,5,64,'blue',.7):S(130,wide,low,'blue',.55)+S(170,3,64,'amber',.75))+T(110,100,on?'yours':'','end','blue',12)+T(190,100,on?'':'interference','start','ink',12)+T(on?200:18,on?132:112,on?'interference':'yours','start',on?'ink':'blue',12)+T(150,173,'frequency →');
    return{g,eq:on?'Your signal <em>pops out</em>':`Spread ${cp} times wider`,ok:on&&cp>=4?'The interference is the one that gets smeared out.':'',no:on&&cp<4?'With so few code bits there is hardly any spreading. Add more.':'',say:[
      ['E8D02','<b>Direct sequence</b> uses a high-speed binary bit stream to shift the phase of the carrier. The fast code spreads a narrow signal over a wide one.'],
      ['E8D01','In the receiver, the same code squeezes your signal back together. <b>Signals not using the spread spectrum algorithm are suppressed in the receiver</b>. Switch the code on and off to see it.']]};
  }});
};
