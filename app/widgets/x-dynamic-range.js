/* x-dynamic-range: signal and third-order lines meeting at the intercept point, a strong signal compressing the receiver, odd-order products of two signals, and two repeaters mixing.
   presets: tab ip3|block|odd|rep, p input dBm, ip intercept dBm, big strong signal dBm, att attenuator, f1 f2 MHz, lin linear, circ circulator */
WIDGETS['x-dynamic-range']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG;
  lab(el,c,{title:'How strong is too strong?',lead:'Every receiver has a bottom (noise) and a top (overload). The space between is its dynamic range.',
  tabs:{ip3:'IP3',block:'Blocking',odd:'Products',rep:'Repeaters'},D:{p:-20,ip:20,big:-40,att:false,f1:7.1,f2:7.12,lin:false,circ:false},h:190,
  ui:[{k:'p',t:'Each of two input signals',min:-100,max:40,tab:'ip3',u:v=>v+' dBm'},{k:'ip',t:'Third-order intercept',min:-10,max:40,tab:'ip3',u:v=>v+' dBm'},
    {k:'big',t:'Strong signal nearby',min:-80,max:10,tab:'block',u:v=>v+' dBm'},{k:'att',tog:'Add a 20 dB attenuator',tab:'block'},
    {k:'f1',t:'Signal 1',min:7,max:7.3,step:.01,tab:'odd',u:v=>v.toFixed(2)+' MHz'},{k:'f2',t:'Signal 2',min:7,max:7.3,step:.01,tab:'odd',u:v=>v.toFixed(2)+' MHz'},{k:'lin',tog:'Perfectly linear circuit',tab:'odd'},{k:'circ',tog:'Terminated circulator on repeater A',tab:'rep'}],
  draw(s){
    if(s.tab==='ip3'){
      const X=v=>44+(v+100)*1.6,Y=v=>160-(v+130)*.86,im=3*s.p-2*s.ip,fl=-130,ly=v=>Math.max(-130,v),d=s.p-im;
      let g=R(44,Y(45),240,160-Y(45),'face',4,1,'line',1)+R(44,154,240,6,'mute',0,.5)+T(280,150,'noise floor','end','ink',11);for(const v of[-80,-40,0,40])g+=T(X(v),174,v)+T(40,Y(v)+4,v,'end');
      const p0=(2*s.ip-130)/3;g+=L(X(-100),Y(-100),X(45),Y(45),'blue',2.5)+L(X(p0),Y(-130),X(Math.min(45,(45+2*s.ip)/3)),Y(Math.min(45,3*45-2*s.ip)),'red',2.5)+C(X(s.ip),Y(s.ip),7,'none','ink',2);
      g+=L(X(s.p),160,X(s.p),Y(ly(Math.max(s.p,im))),'mute',1.2,'3 3')+C(X(s.p),Y(s.p),5,'blue','card')+C(X(s.p),Y(Math.min(45,ly(im))),5,'red','card')+T(52,30,'blue: your two signals','start','blue',12)+T(52,45,'red: third-order product','start','red',12)+T(164,187,'input, dBm','middle','ink',11);
      return{g,alt:`Product ${im} dBm`,eq:{_:im<fl?'Product is <em>under the noise</em>':d===0?'Product = signals':d>0?`Product is <em>${d} dB</em> below`:`Product ${-d} dB above (theory only)`,E4D10:'At the intercept the lines <em>meet</em>'},say:[
        ['E4D10',`An intercept of ${s.ip} dBm means <b>a pair of ${s.ip} dBm input signals will theoretically generate a third-order intermodulation product that has the same output amplitude as either of the input signals</b>. Theoretically, because a real receiver overloads long before that.`],
        ['','The red line climbs three times as fast: 10 dB more input makes 30 dB more trash. A higher intercept pushes it to the right.']]};
    }
    if(s.tab==='block'){
      const P1=-20,b=s.big-(s.att?20:0),cp=10*Math.log10(1+.2589*10**((b-P1)/10)),X=v=>30+(v+140)*1.65,hit=cp>=.95,W=Math.max(0,1-cp/25);
      let g=T(30,14,'level at the first stage, dBm','start');g+=R(X(-140),24,X(-130)-X(-140),26,'mute',3)+R(X(-130),24,X(P1)-X(-130),26,'okbg')+R(X(P1),24,X(12)-X(P1),26,'badbg',3)+L(X(-130),20,X(-130),56,'ink',2)+L(X(P1),20,X(P1),56,'red',2)+T(X(-130),68,'floor -130')+T(X(P1),68,'1 dB lost','middle','red',11)+P(`M${X(b)} 24 l-6 -9 h12 z`,'red',1,'','red')+L(X(b),24,X(b),50,'red',4);
      g+=A(X(-75),82,X(-130),82,'ok',2)+A(X(-75),82,X(P1),82,'ok',2)+T(X(-75),98,'blocking dynamic range: 110 dB','middle','ok',12);
      g+=L(30,172,284,172,'mute',1.5)+R(74,172-60*W,34,60*W,'blue',3)+P('M74 172 V112 H108 V172','blue',1.2,'3 3')+R(196,172-62,34,62,'red',3)+T(91,187,'weak one you want','middle','blue',12)+T(213,187,'strong one nearby','middle','red',12);
      return{g,eq:cp<.1?'Full <em>sensitivity</em>':`Sensitivity down <em>${cp.toFixed(1)} dB</em>`,no:hit?'The strong signal is using up the receiver. The weak one fades.':'',ok:hit?'':s.att&&s.big>=P1?'The attenuator dropped the strong signal back into the safe zone.':'',say:[
        ['E4D01','Blocking dynamic range is <b>the difference in dB between the noise floor and the level of an incoming signal that will cause 1 dB of gain compression</b>. The green arrow, end to end.'],
        ['E4D06','A strong signal near your frequency reducing the receiver\'s sensitivity is <b>desensitization</b>.'],
        ['E4D07','To make it less likely, <b>insert attenuation before the first RF stage</b>. More gain there would only make it worse.'],
        ['E4D02','Poor dynamic range brings <b>spurious signals caused by cross modulation and desensitization from strong adjacent signals</b>.']]};
    }
    if(s.tab==='odd'){
      const a=Math.min(s.f1,s.f2),b=Math.max(s.f1,s.f2),lo=2*a-b,hi=2*b-a,X=f=>20+f*11,Z=f=>150+(f-7.15)*640,same=b-a<.005,n=s.lin||same?0:[lo,hi].filter(f=>f>=7&&f<=7.3).length;
      let g=T(20,14,'the whole spectrum, MHz','start','ink',12)+L(20,62,290,62,'mute',1.5)+R(X(7)-2,24,8,38,'okbg',2,1,'ok')+L(X(a),62,X(a),30,'blue',3);
      if(!s.lin&&!same)g+=L(X(b-a)+1,62,X(b-a)+1,44,'amber',3)+L(X(a+b),62,X(a+b),44,'amber',3)+L(X(2*a+b),62,X(2*a+b),48,'red',3);
      g+=T(X(0)+2,77,'0')+T(X(7.1),77,'7')+T(X(14.2),77,'14')+T(X(21.3),77,'21')+T(284,40,s.lin||same?'':'far off: easy to filter','end','mute',10);
      g+=T(20,104,'the 40 meter band, up close','start','ink',12)+R(Z(7),112,Z(7.3)-Z(7),50,'okbg',0,1,'ok')+L(20,162,284,162,'mute',1.5)+L(Z(a),162,Z(a),118,'blue',5)+L(Z(b),162,Z(b),118,'blue',5)+T(Z(7),177,'7.0')+T(Z(7.3),177,'7.3');
      if(!s.lin&&!same)[lo,hi].forEach(f=>{if(Z(f)>22&&Z(f)<282)g+=L(Z(f),162,Z(f),136,'red',5)});
      return{g,eq:s.lin?'Linear: <em>nothing new</em>':same?'Move them apart':`2 x ${a.toFixed(2)} - ${b.toFixed(2)} = <em>${lo.toFixed(2)} MHz</em>`,no:n?`${n===2?'Both red products land':'One red product lands'} inside the band you are listening to.`:'',ok:!s.lin||same?'':'Two signals in, the same two signals out.',say:[
        ['E4D11','<b>Odd-order products of two signals in the band being received are also likely to be within the band</b>, where no filter can touch them. The even-order ones (orange) land far away.'],
        ['E4D08',`Mixing needs <b>nonlinear circuits or devices</b>. ${s.lin?'In a linear circuit the products vanish.':'Switch on the linear circuit and the products vanish.'}`]]};
    }
    const c1=s.circ,tw=(x,n,k)=>P(`M${x-10} 86 L${x} 28 L${x+10} 86 M${x-6} 66 H${x+6} M${x-3} 48 H${x+3}`,k,2)+R(x-34,88,68,24,'card',5,1,k,2)+T(x,104,n,'middle','ink',12);
    let g=tw(66,'final amp A',c1?'ok':'red')+tw(234,'repeater B','ink')+A(222,36,c1?96:80,36,'blue',2.5)+T(156,28,'146.76','middle','blue',12);
    if(c1)g+=C(84,62,11,'card','ok',2.5)+P('M78 62 a6 6 0 1 1 6 6','ok',2)+T(100,58,'circulator sends it','start','ok',11)+T(100,71,'to a dummy load','start','ok',11);else g+=A(76,42,70,84,'blue',2)+T(92,62,'down the feed line','start','ink',11)+T(92,75,'into the amplifier','start','ink',11);
    const X=f=>150+(f-146.85)*330;g+=L(20,164,284,164,'mute',1.5);[[146.76,30,'blue'],[146.94,30,'blue'],[146.58,16,'red'],[147.12,16,'red']].forEach(([f,h,k])=>{if(k==='blue'||!c1)g+=L(X(f),164,X(f),164-h,k,5)+T(X(f),180,f,'middle',k,12)});
    return{g,eq:c1?'No mixing, <em>no spurs</em>':'New signals at <em>146.58 and 147.12</em>',ok:c1?'The visiting signal never reaches the amplifier.':'',no:c1?'':'2 x 146.94 - 146.76 = 147.12, and 2 x 146.76 - 146.94 = 146.58.',say:[
      ['E4D03','Two repeaters close together: <b>the output signals mix in the final amplifier of one or both transmitters</b>. An amplifier at full power is not perfectly linear, so it acts as a mixer.'],
      ['E4D04','The cure is <b>a properly terminated circulator at the output of the repeater\'s transmitter</b>. Power goes out, but whatever comes back in is sent to a load.']]};
  }});
};
