/* x-resonance: a series or parallel RLC circuit on a frequency sweep, with the voltages (series) or currents (parallel) as bars.
   presets: tab ser|par, R ohms, L uH, C pF, r = frequency / resonant frequency (1 = tuned) */
WIDGETS['x-resonance']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res,ind,cap}=XG;
  lab(el,c,{title:'Tune the circuit',lead:'Slide the frequency through resonance and watch what the coil and capacitor do. Then change R, L and C and see which ones move the peak.',
  tabs:{ser:'Series',par:'Parallel'},D:{R:100,L:50,C:40,r:1},h:236,
  ui:[{k:'r',t:'Frequency',min:.5,max:2,log:1,u:(v,s)=>`${fmt(v*159.155/Math.sqrt(s.L*s.C),3)} MHz${Math.abs(v-1)<.004?' (resonance)':''}`},
    {k:'L',t:'Inductance L',min:5,max:200,log:1,u:v=>fmt(v,3)+' µH'},{k:'C',t:'Capacitance C',min:5,max:200,log:1,u:v=>fmt(v,3)+' pF'},
    {k:'R',t:'Resistance R',min:10,max:20000,log:1,u:v=>v>=1000?fmt(v/1000,3)+' kΩ':fmt(v,3)+' Ω'}],
  draw(s){
    const ser=s.tab==='ser',f0=159.155/Math.sqrt(s.L*s.C),X0=2*Math.PI*f0*s.L,at=Math.abs(s.r-1)<.004;
    const Z=r=>{const x=X0*r-X0/r,b=r/X0-1/(r*X0);return ser?Math.hypot(s.R,x):1/Math.hypot(1/s.R,b)};
    const f=s.r*f0,lx=v=>40+240*Math.log(v/.5)/Math.log(80),amp=r=>ser?s.R/Z(r):Z(r)/s.R;
    let g='';
    if(ser)g+=P('M30 14 H70 M110 14 H130 M170 14 H190 M230 14 H270 V44 H30 V38 M30 14 V22','ink',2)+res(90,14)+ind(150,14)+cap(210,14)+C(30,30,8,'card','ink')+T(30,34,'~','middle','ink',14)+T(90,34,'R')+T(150,34,'L')+T(210,34,'C');
    else g+=P('M60 8 H250 M60 48 H250 M60 8 V20 M60 36 V48','ink',2)+res(130,28,40,1)+ind(190,28,40,1)+cap(250,28,40,1)+C(60,28,8,'card','ink')+T(60,32,'~','middle','ink',14)+T(146,32,'R')+T(206,32,'L')+T(268,32,'C');
    g+=R(40,66,240,76,'face',4,1,'line',1)+T(36,76,ser?'I':'Z','end','ink',12)+[1,3,10,30].map(m=>L(lx(m),66,lx(m),142,'line',1)+T(lx(m),154,m)).join('')+T(280,165,'MHz, resonance marked','end','mute',10);
    g+=P(plot(x=>139-68*amp(.5*Math.pow(80,(x-40)/240)/f0),40,280,240),'blue',2.5)+L(lx(f0),66,lx(f0),142,'red',1.5,'4 3')+(f>.5&&f<40?C(lx(f),139-68*amp(s.r),5,'red','card'):'');
    const I=1/Z(s.r),bars=ser?[['source',1],['across R',s.R*I],['across L',X0*s.r*I],['across C',X0/s.r*I]]:[['at the input',1/Z(s.r)*s.R],['in R',1],['in L',s.R/(X0*s.r)],['in C',s.R*s.r/X0]];
    const mx=Math.max(...bars.map(b=>b[1]));
    bars.forEach(([n,v],i)=>{const y=174+i*15;g+=T(92,y+9,(ser?'V ':'I ')+n,'end','ink',11)+R(98,y,130*v/mx,11,i>1?'red':'blue',2)+T(104+130*v/mx,y+9,fmt(v,3)+(ser?' V':' x'),'start','ink',11)});
    const X=X0*s.r-X0/s.r,why=`f = 1 / (2π √(LC)) = 1 / (2π √(${fmt(s.L,3)} µH x ${fmt(s.C,3)} pF)) = <b>${fmt(f0,3)} MHz</b>.`;
    return{g,alt:`${ser?'Series':'Parallel'} circuit, resonant at ${fmt(f0,3)} MHz`,
      eq:{_:at?(ser?`Z = R = <em>${fmt(s.R,3)} Ω</em>`:`Z = R = <em>${fmt(s.R,3)} Ω</em>`):`Z = ${fmt(Z(s.r),3)} Ω, off resonance`,E5A02:'<em>3.56 MHz</em>',E5A10:'<em>7.12 MHz</em>',E5A01:`${fmt(X0/s.R,3)} V across L from a 1 V source`,E5A06:'Circulating current: <em>maximum</em>',E5A07:'Input current: <em>minimum</em>',E5A08:'Voltage and current <em>in phase</em>'},
      say:[['E5A02|E5A10',why+' <b>R is a decoy</b>: move it and the peak changes shape, not place.'],
        ...(at?(ser?[['E5A03',`XL and XC are equal and opposite, so they cancel. What is left is the <b>impedance, approximately equal to the circuit resistance</b>: the lowest it gets.`],
          ['E5A01',`<b>Resonance</b> makes the current large, and that whole current still flows through L and C. Each one has ${fmt(X0/s.R,3)} times the applied voltage, but they oppose, so they cancel outside.`],
          ['E5A08','With the reactances cancelled the circuit acts like a plain resistor: <b>the voltage and current are in phase</b>.']]
          :[['E5A04','The L and C branch currents cancel, so the source sees only R: the impedance is <b>approximately equal to the circuit resistance</b>, the highest it gets.'],
          ['E5A06','Energy swings between L and C, so the <b>circulating current is at a maximum</b>.'],['E5A07','The source only has to feed R, so the current at the <b>input is at its minimum</b>.']])
        :[['',(s.r<1)===ser?`Off resonance the capacitor wins (${ser?'XC is larger':'its branch carries more current'}).`:`Off resonance the inductor wins (${ser?'XL is larger':'its branch carries more current'}).`],['','Slide the frequency back to the red line.']])]};
  }});
};
