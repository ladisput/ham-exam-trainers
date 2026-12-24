/* x-amp-circuits: Figure E7-1 with live bias, three hookups compared, and a power stage that wants to oscillate.
   presets: tab fig|three|osc, look all|r12|r3, r2 kohms, r3 (fitted), dt warm-up in degrees C, k ce|cf|gg, sup, neut */
WIDGETS['x-amp-circuits']=(el,c)=>{
  const{T,L,R,C,P,plot,res,cap,gnd}=XG;
  const npn=(x,y,k='ink')=>C(x,y,17,'card',k,2.5)+L(x-6,y-10,x-6,y+10,k,2.5)+P(`M${x-6} ${y-4} L${x+8} ${y-14} M${x-6} ${y+4} L${x+8} ${y+14}`,k,2)+P(`M${x+8} ${y+14} l-7 -1 l4 -5 Z`,k,1,'',k);
  lab(el,c,{title:'Work on the amplifier',lead:'Change the bias, warm it up, take a part out, and watch what reaches the output.',
  tabs:{fig:'Figure E7-1',three:'Three hookups',osc:'Unwanted oscillation'},D:{look:'all',r2:8.2,r3:true,dt:0,k:'ce',sup:false,neut:false},h:s=>s.tab==='fig'?206:s.tab==='three'?170:140,
  ui:[{k:'look',opts:{all:'Whole circuit',r12:'R1 and R2',r3:'R3'},tab:'fig'},{k:'r2',t:'R2',min:4,max:15,step:.2,tab:'fig',u:v=>v+' kΩ'},{k:'dt',t:'Transistor warms up by',min:0,max:40,step:5,tab:'fig',u:v=>v+' °C'},{k:'r3',tog:'R3 fitted',tab:'fig'},{k:'k',opts:{ce:'Common emitter',cf:'Emitter follower',gg:'Grounded grid'},tab:'three'},{k:'sup',tog:'Parasitic suppressor',tab:'osc'},{k:'neut',tog:'Neutralize the stage',tab:'osc'}],
  draw(s){
    if(s.tab==='fig'){
      const vb=12*s.r2/(47+s.r2),I=s.r3?Math.max(0,(vb-.65+.002*s.dt)/470*1000):2.4*Math.exp(s.dt*.077),vc=Math.max(.3,12-2.2*I),h12=s.look==='r12'?'red':'ink',h3=s.look==='r3'?'red':'ink',on=I>.02;
      let g=L(50,20,130,20)+L(50,94,50,112)+res(50,58,76,1,h12)+res(50,140,60,1,h12)+gnd(50,170)+T(38,62,'R1','end',h12,13)+T(38,144,'R2','end',h12,13)+L(22,102,86,102)+cap(24,102,20)+T(12,92,'in','middle')+C(50,102,3)+npn(92,102);
      g+=P('M100 88 V76','ink',2)+res(100,48,56,1)+C(100,76,3)+cap(118,76,36)+T(140,80,'out','start')+T(134,24,'+12 V','start')+P('M100 116 V126 H124','ink',2)+C(100,126,3)+(s.r3?res(100,150,48,1,h3)+gnd(100,174):P('M100 126 V174','red',3)+gnd(100,174))+T(92,154,s.r3?'R3':'no R3','end',h3==='red'||!s.r3?'red':'ink',13)+cap(134,126,20)+P('M144 126 V174','ink',2)+gnd(144,174)+T(134,146,'C3');
      const Y=v=>118-v*8,raw=x=>vc-(on?4:0)*Math.sin((x-186)/50*2*Math.PI),clip=on&&(vc+4>12.05||vc-4<.2);g+=R(186,20,100,100,'face',3,1,'line',1)+T(236,14,'collector volts','middle','ink')+P(plot(x=>Y(Math.max(.2,Math.min(12,raw(x)))),186,286,160),clip||!on?'red':'blue')+L(186,Y(vc),286,Y(vc),'mute',1,'3 3')+T(236,140,`base ${fmt(vb,3)} V`,'middle','ink',12)+T(236,158,`resting at ${fmt(vc,2)} V`,'middle','ink',12)+T(236,176,clip||!on?'clipped':'clean','middle',clip||!on?'red':'ok',13);
      return{g,eq:{_:clip?'<em>Clipping</em>':on?'Clean swing':'<em>Cut off</em>',E7B10:'R1, R2: <em>voltage divider bias</em>',E7B11:'R3: <em>self bias</em>',E7B12:'<em>Common emitter</em>'},say:[
        ['E7B10',`R1 and R2 are <b>voltage divider bias</b>. They split the 12 V supply to put ${fmt(vb,3)} V on the base.`],
        ['E7B11',s.r3?'R3 is <b>self bias</b>. If the current rises, the voltage across R3 rises and pushes it back down. Warm it up and the resting point hardly moves.':'Without R3, warming the transistor sends the current up with nothing to stop it. R3 is the <b>self bias</b>.'],
        ['E7B12','In at the base, out at the collector. The emitter is the terminal left over, held at ground for signals by C3: <b>common emitter</b>.']]};
    }
    if(s.tab==='three'){
      const k=s.k,x=78,y=66;let g=k==='gg'?C(x,y,24,'card','ink',2.5)+L(x-10,y-12,x+10,y-12,'ink',3)+L(x-14,y,x+14,y,'ink',2,'4 3')+P(`M${x-10} ${y+14} q10 -8 20 0`,'ink',2.5)+L(x,y-12,x,24)+P(`M${x+14} ${y} H112 V74`,'ink',2)+gnd(112,74)+P(`M${x-10} ${y+14} V112 H26`,'blue',2.5)+P(`M${x} 30 H122`,'red',2.5)+T(26,130,'in: cathode','start','blue',12)+T(126,34,'out','start','red',12)+T(120,72,'grid','start'):
        npn(x,y)+L(24,y,x-6,y,'blue',2.5)+T(10,y-8,'in: base','start','blue',12)+P(`M${x+8} ${y-14} V20`,'ink',2)+P(`M${x+8} ${y+14} V112`,'ink',2)+gnd(x+8,112)+(k==='ce'?L(x+8,38,122,38,'red',2.5)+T(126,42,'out','start','red',12):L(x+8,94,122,94,'red',2.5)+T(126,98,'out','start','red',12));
      const A=k==='cf'?14:26,sg=k==='ce'?-1:1,W=(y0,a,sg)=>plot(x=>y0-sg*a*Math.sin((x-170)/58*2*Math.PI),170,286,160);g+=R(170,12,116,40,'face',3,1,'line',1)+P(W(32,14,1),'blue')+R(170,66,116,64,'face',3,1,'line',1)+P(W(98,A,sg),'red')+L(228,12,228,130,'mute',1,'3 3')+T(228,146,k==='ce'?'upside down':'in step','middle','ink',12);
      g+=T(14,160,{ce:'input: about 1 kΩ',cf:'input: high, output: low',gg:'input: about 50 Ω'}[k],'start','ink',13);return{g,eq:{ce:'Bigger, and <em>inverted</em>',cf:'Same size, <em>in phase</em>',gg:'<em>Low input impedance</em>'}[k],say:[
        k==='cf'&&['E7B09','Emitter follower (common collector): <b>input and output signals in-phase</b>. The emitter simply follows the base.'],
        k==='gg'&&['E7B06','Grounded grid: you drive the cathode, which gives a <b>low input impedance</b>, close to the 50 Ω a radio wants.'],
        k==='ce'&&['','When the base goes up, the collector goes down.'],['','The name tells you which terminal is at ground, or shared, for signals.']]};
    }
    const n=(s.sup?0:1)+(s.neut?0:1),ok=n<2;return{g:R(14,10,272,96,'#0d1420',6)+P(plot(x=>58-26*Math.sin((x-14)/68*2*Math.PI)-(ok?0:15*Math.sin(x*1.9)),14,286,900),ok?'#7be08f':'#ff8a70',1.8)+T(150,128,ok?'only the signal you put in':'the signal, plus an oscillation nobody asked for','middle','ink',12),eq:ok?'<em>Stable</em>':'It is <em>oscillating</em>',say:[
      ['E7B05','To prevent unwanted oscillations in an RF power amplifier: <b>install parasitic suppressors and/or neutralize the stage</b>.'],['','A suppressor soaks up very high frequency oscillation. Neutralizing feeds back an opposite signal to cancel what leaks through the tube or transistor.']]};
  }});
};
