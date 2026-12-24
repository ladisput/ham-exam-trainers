/* x-transistors: bias an NPN and read beta, alpha against frequency, depletion or enhancement FET, input impedance, a Zener-protected gate.
   Example values: 10 uA base current at 0.6 V, alpha cutoff 100 MHz, bipolar input 2 kohm, FET input 10 Mohm.
   presets: tab bjt|al|fet|zin|esd, v Vbe, beta, f MHz, md dep|enh, vg volts, rs kohm, z zener fitted */
WIDGETS['x-transistors']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res}=XG,amp=a=>a>=.1?fmt(a,3)+' A':a>=1e-3?fmt(a*1e3,3)+' mA':a>=1e-6?fmt(a*1e6,3)+' µA':a>1e-10?fmt(a*1e9,2)+' nA':'0';
  lab(el,c,{title:'Transistor bench',lead:'Turn the input up and down and watch what the output does.',
  tabs:{bjt:'Bipolar',al:'Gain vs. frequency',fet:'FET',zin:'Input impedance',esd:'Static'},D:{v:.5,beta:100,f:1,md:'enh',vg:0,rs:10,z:false},h:s=>({bjt:166,al:166,fet:166,zin:150,esd:130})[s.tab],
  ui:[{k:'v',t:'Base-to-emitter voltage',min:0,max:.7,step:.01,tab:'bjt',u:v=>fmt(v,2)+' V'},{k:'beta',t:'Beta of this transistor',min:20,max:300,step:10,tab:'bjt',u:v=>v},
    {k:'f',t:'Frequency',min:.001,max:1000,log:1,tab:'al',u:v=>v<1?fmt(v*1000,3)+' kHz':fmt(v,3)+' MHz'},
    {k:'md',opts:{dep:'Depletion-mode',enh:'Enhancement-mode'},tab:'fet'},{k:'vg',t:'Gate voltage',min:-4,max:4,step:.1,tab:'fet',u:v=>fmt(v,2)+' V'},
    {k:'rs',t:'Resistance of the signal source',min:.1,max:1000,log:1,tab:'zin',u:v=>v>=1000?'1 MΩ':v<1?fmt(v*1000,2)+' Ω':fmt(v,2)+' kΩ'},{k:'z',tog:'Zener diodes on the gate',tab:'esd'}],
  draw(s){
    if(s.tab==='bjt'){
      const ib=v=>v<.45?0:1e-5*Math.exp((v-.6)/.04),i=ib(s.v),ic=i*s.beta,on=s.v>=.595,X=v=>44+v*320,Y=a=>132-Math.min(1,a/.0366)*106;
      return{g:R(44,20,236,112,'face',4,1,'line',1)+R(X(.6),20,X(.7)-X(.6),112,'okbg')+T(X(.65),14,'on','middle','ok',12)+P(plot(x=>Y(ib((x-44)/320)*s.beta),44,268,200))+L(X(s.v),20,X(s.v),132,'red',1.5,'4 3')+C(X(s.v),Y(ic),6,'red','card')+[0,.2,.4,.6].map(v=>T(X(v),146,v)).join('')+T(156,162,'base-to-emitter volts')+T(40,30,'Ic','end','ink',13)+T(52,56,`base ${amp(i)}`,'start','red',13)+T(52,74,`collector ${amp(ic)}`,'start','blue',13),
        eq:{_:on?`${amp(ic)} / ${amp(i)} = <em>${s.beta}</em>`:'<em>Off</em>',E6A07:`${fmt(s.v,2)} V: <em>biased on</em>`},ok:on?'Turned on: a small base current controls a big collector current.':'',no:on?'':'Not enough voltage to turn the junction on.',say:[
        ['E6A07','A silicon NPN is biased on when you measure a <b>base-to-emitter voltage of approximately 0.6 volts to 0.7 volts</b>. Volts, not ohms, and not 6 or 7.'],
        ['E6A06','Beta is <b>the change in collector current with respect to the change in base current</b>. Move the beta slider: same base current, different collector current.']]};
    }
    if(s.tab==='al'){
      const al=f=>1/Math.hypot(1,f/100),X=f=>44+236*Math.log10(f/.001)/6,Y=a=>132-a*96,a=al(s.f),cut=Math.abs(a-.707)<.012;
      return{g:R(44,20,236,112,'face',4,1,'line',1)+P(plot(x=>Y(al(.001*Math.pow(10,(x-44)/236*6))),44,280))+L(44,Y(.7),280,Y(.7),'amber',2,'5 4')+T(50,Y(.7)+14,'0.7 of the 1 kHz gain','start','ink',12)+L(X(100),Y(.7),X(100),132,'red',1.5,'4 3')+C(X(s.f),Y(a),6,'red','card')+[[.001,'1 kHz'],[.1,'100 kHz'],[10,'10 MHz'],[1000,'1 GHz']].map(([f,t],i)=>T(X(f),146,t,i===0?'middle':i===3?'end':'middle')).join('')+T(162,162,'grounded-base current gain (alpha)'),
        eq:`Gain is <em>${fmt(a,2)}</em> of its 1 kHz value`,no:cut?'':'',ok:cut?'This is the cutoff frequency.':'',say:[
        ['E6A08','The frequency where grounded-base current gain has dropped to 0.7 is the <b>alpha cutoff frequency</b>. Grounded base goes with alpha, not beta.'],['','Example transistor: cutoff at 100 MHz.']]};
    }
    if(s.tab==='fet'){
      const dep=s.md==='dep',th=dep?-3:1.5,id=v=>v<=th?0:Math.min(1,Math.pow((v-th)/(dep?5:3.5),2)*1.3),X=v=>150+v*30,Y=i=>126-i*92,i=id(s.vg),z=Math.abs(s.vg)<.05;
      return{g:R(30,20,240,106,'face',4,1,'line',1)+L(150,20,150,126,'line',1.5)+P(plot(x=>Y(id((x-150)/30)),30,270,240))+C(X(0),Y(id(0)),4,'amber')+L(X(s.vg),20,X(s.vg),126,'red',1.5,'4 3')+C(X(s.vg),Y(i),6,'red','card')+[-4,-2,0,2,4].map(v=>T(X(v),140,v)).join('')+T(150,158,'gate volts')+T(30,14,'source to drain current','start','ink',12),
        eq:i>0?`Current flows${z?', <em>with 0 V on the gate</em>':''}`:`<em>No current</em>${z?' at 0 V':''}`,say:[
        ['E6A09','A depletion-mode FET is <b>an FET that exhibits a current flow between source and drain when no gate voltage is applied</b>. You use the gate to choke it off.'],
        ['',dep?'Slide the gate negative until the current stops.':'Enhancement-mode is the other way round: nothing flows until you apply gate voltage.']]};
    }
    if(s.tab==='zin'){
      const f=zi=>zi/(zi+s.rs),a=f(2),b=f(1e4),row=(y,n,v,z)=>T(16,y+15,n,'start','ink',13)+T(16,y+30,z,'start','mute',11)+R(96,y+4,150,20,'face',3,1,'line',1)+R(96,y+4,150*v,20,v>.5?'ok':'red',3)+T(252,y+19,fmt(v*100,2)+'%','start',v>.5?'ok':'red',13);
      return{g:T(171,16,'signal that survives at the input','middle','mute',12)+row(26,'Bipolar',a,'about 2 kΩ')+row(80,'FET',b,'megohms'),
        eq:'FET input: <em>much higher</em>',say:[['E6A05','<b>An FET has higher input impedance</b> than a bipolar transistor. Its gate draws almost no current, so it barely loads the source.'],['','Raise the source resistance. The bipolar input drags the signal down, the FET hardly notices.']]};
    }
    const z=s.z,dz=(y,d)=>P(d?`M178 ${y} h16 l-8 13 z M176 ${y+15} l3 -2 h14 l3 -2`:`M178 ${y+13} h16 l-8 -13 z M176 ${y+2} l3 -2 h14 l3 -2`,'blue',2,'','tint');
    return{g:P('M26 18 L16 40 H28 L18 62','amber',4)+T(42,34,'static spark','start','ink',12)+L(30,56,214,56,'ink',2)+L(214,30,214,82,'ink',3)+L(222,28,222,84,z?'ink':'red',4)+P('M222 34 H256 V16 M222 78 H256 V104','ink',2)+T(262,24,'D','start','ink',13)+T(262,102,'S','start','ink',13)+T(206,48,'G','end','ink',13)+(z?L(186,56,186,64,'blue',2)+dz(64,true)+dz(82,false)+L(186,79,186,82,'blue',2)+L(186,95,186,104,'blue',2)+L(186,104,256,104,'blue',2)+A(150,66,168,96,'amber',2.5):P('M216 48 l5 5 l-6 4 l6 6','red',2.5))+T(150,124,z?'the spark goes around the gate':'the thin gate insulation is punched through','middle',z?'ok':'red',12),
      eq:z?'Gate <em>survives</em>':'Gate <em>destroyed</em>',ok:z?'The Zeners conduct before the insulation breaks.':'',no:z?'':'A spark you can\'t even feel is enough.',say:[['E6A12','Zener diodes between a MOSFET gate and its source or drain are there <b>to protect the gate from static damage</b>.'],['','They are not a voltage reference here, and they don\'t prevent overheating.']]};
  }});
};
