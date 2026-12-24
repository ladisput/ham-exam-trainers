/* x-op-amps: the inverting amplifier of Figure E7-3, gain against frequency, ringing in a filter, and the chip itself.
   presets: tab amp|resp|ring|chip, r1, rf ohms, vin; kind cap|open|ideal; gq (gain and Q setting 1-10); off mV */
WIDGETS['x-op-amps']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res,cap,gnd}=XG,oh=v=>v>=1000?fmt(v/1000,3)+' kΩ':fmt(v,3)+' Ω';
  const tri=(x,y,z=1)=>P(`M${x} ${y-32*z} L${x+54*z} ${y} L${x} ${y+32*z} Z`,'ink',2.5,'','card')+T(x+10*z,y-12*z,'−','middle','ink',15)+T(x+10*z,y+21*z,'+','middle','ink',15);
  lab(el,c,{title:'Two resistors set the gain',lead:'An op-amp has far more gain than you want. The feedback resistor hands some back, and the ratio decides what is left.',
  tabs:{amp:'Gain',resp:'Frequency',ring:'Ringing',chip:'The chip'},D:{r1:1000,rf:10000,vin:.2,kind:'cap',gq:3,off:2},h:176,
  ui:[{k:'rf',t:'RF (feedback)',min:100,max:100000,log:1,tab:'amp',u:oh},{k:'r1',t:'R1 (input)',min:10,max:10000,log:1,tab:'amp',u:oh},{k:'vin',t:'Input voltage',min:-.5,max:.5,step:.01,tab:'amp',u:v=>fmt(v,3)+' V'},
    {k:'kind',opts:{cap:'Capacitor across RF',open:'Open loop, real chip',ideal:'Ideal op-amp'},tab:'resp'},{k:'gq',t:'Filter gain and Q',min:1,max:10,step:1,tab:'ring',u:v=>v<5?'modest':v<8?'high':'very high'},{k:'off',t:'Voltage between the inputs',min:-5,max:5,step:.5,tab:'chip',u:v=>fmt(v,2)+' mV'}],
  draw(s){
    if(s.tab==='amp'){
      const G=s.rf/s.r1,vo=-G*s.vin,cl=Math.abs(vo)>12,g=P('M20 88 H30 M90 88 H126 M108 88 V34 H124 M184 34 H214 V100 M180 100 H270 M126 112 H108 V132','ink',2)+res(60,88,60)+res(154,34,60)+tri(126,100)+gnd(108,132)+C(16,88,4,'card','ink')+C(274,100,4,'card','ink')+C(108,88,3)+C(214,100,3);
      return{g:g+T(60,72,'R1 '+oh(s.r1),'middle','ink',12)+T(154,20,'RF '+oh(s.rf),'middle','ink',12)+T(16,112,fmt(s.vin,3)+' V','start','blue',14)+T(290,126,(cl?(vo>0?'+12':'-12'):fmt(vo,3))+' V out','end','red',16)+T(290,144,cl?'(hits the supply)':'','end')+T(20,168,'Same circuit as Figure E7-3','start'),
        eq:{_:`${fmt(vo,3)} V out`,...Object.fromEntries(['E7G07','E7G10','E7G11'].map(q=>[q,`RF / R1 = <em>${Math.round(G)}</em>`]))},say:[
        ['E7G07|E7G10|E7G11',`Voltage gain = RF / R1 = ${fmt(s.rf,5)} / ${fmt(s.r1,5)} = ${fmt(G,3)}, so about <b>${G>=10?Math.round(G):fmt(G,3)}</b>.`],
        ['E7G09',`The signal enters at the minus input, so the output is upside down: -${fmt(G,3)} x ${fmt(s.vin,3)} V = <b>${fmt(vo,3)} volts</b>.${cl?' A real chip stops at its supply voltage.':''}`]]};
    }
    if(s.tab==='resp'){
      const X=d=>44+236*d/7,Y=db=>Math.min(144,140-db*1.1),k=s.kind,f=x=>7*(x-44)/236,gn=k==='cap'?x=>20-10*Math.log10(1+10**(2*(f(x)-3.5))):k==='open'?x=>Math.max(-4,100-10*Math.log10(1+10**(2*(f(x)-1)))):()=>100;
      let g=R(44,18,236,126,'face',4,1,'line',1)+['1 Hz','100','10 k','1 M'].map((t,i)=>T(X(i*2),158,t)).join('')+T(40,Y(100)+4,'100k','end')+T(40,Y(0)+4,'1','end')+T(40,Y(50)+4,'gain','end','ink',12)+P(plot(x=>Y(gn(x)),44,280,300))+T(162,172,'frequency');
      if(k==='open')g+=L(44,Y(0),X(6),Y(0),'red',1.5,'4 3')+C(X(6),Y(0),5,'red')+T(50,Y(0)-8,'gain = 1 at 1 MHz','start','red',12);
      return{g,eq:k==='cap'?'<em>Low-pass filter</em>':k==='open'?'Gain-bandwidth: <em>1 MHz</em> here':'<em>Flat</em> at every frequency',say:[
        k==='cap'&&['E7G02','At high frequencies the capacitor becomes an easy path around RF. Less feedback resistance is less gain, so the highs drop off: a <b>low-pass filter</b>.'],
        k==='open'&&['E7G06','Gain-bandwidth is <b>the frequency at which the open-loop gain of the amplifier equals one</b>: where the curve crosses the bottom line.'],
        k==='ideal'&&['E7G08','The gain of an ideal op-amp <b>does not vary with frequency</b>. Real ones roll off.']]};
    }
    if(s.tab==='ring'){
      const z=.9/s.gq**1.05,bad=s.gq>=6,w=.18,wd=w*Math.sqrt(Math.max(.02,1-z*z)),y=x=>{const t=x-70;if(t<0)return 120;return 120-60*(1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t)))};
      return{g:R(14,10,272,130,'face',4,1,'line',1)+P('M14 126 H70 V66 H286','mute',1.5,'4 3')+P(plot(x=>y(x)+6,14,286,400),bad?'red':'blue')+T(150,158,'dashed: input step. solid: filter output'),
        eq:bad?'It <em>rings</em>':'Clean',ok:bad?'':'Settles without ringing.',no:bad?'A click goes in, a ping comes out.':'',say:[['E7G05','To prevent unwanted ringing and audio instability in an op-amp audio filter, <b>restrict both gain and Q</b>. Either one too high and it rings.']]};
    }
    const o=(s.off-1.5)*20,vo=Math.max(-10,Math.min(10,o));
    return{g:P('M40 72 H110 M40 104 H110 M191 88 H262','ink',2)+tri(110,88,1.5)+T(66,64,'very high Ω in','middle','blue',12)+T(234,78,'very low Ω out','middle','red',12)+T(26,92,`${fmt(s.off,2)} mV apart`,'start','ink',12)+T(262,110,`${fmt(vo,2)} V`,'end','ink',16)+(vo===0?T(262,130,'zeroed','end','ok',13):''),
      eq:{_:vo===0?'Output at <em>zero</em>':`Output ${fmt(vo,2)} V`,E7G01:'Output impedance: <em>very low</em>',E7G03:'Input impedance: <em>very high</em>'},say:[
      ['E7G12','An op-amp is <b>a high-gain, direct-coupled differential amplifier with very high input impedance and very low output impedance</b>.'],
      ['E7G03','Input impedance: <b>very high</b>. It listens without loading the circuit in front.'],['E7G01','Output impedance: <b>very low</b>. It can drive what comes next.'],
      ['E7G04','Real chips aren\'t perfectly balanced. The input offset voltage is <b>the differential input voltage needed to bring the open loop output voltage to zero</b>: 1.5 mV for this one. Find it with the slider.']]};
  }});
};
