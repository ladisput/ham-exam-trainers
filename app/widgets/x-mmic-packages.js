/* x-mmic-packages: package types on a board, lead inductance against frequency, MMIC response and hookup, preamp noise figure.
   Example inductances: DIP lead 10 nH, surface mount 0.6 nH. presets: tab pk|ld|rs|hk|nf, p dip|plcc|bga|sot|ax|to, f MHz, feed in|out|none, line ms|coax|wg|pw, n dB */
WIDGETS['x-mmic-packages']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res,ind,cap}=XG,N={dip:'DIP',plcc:'PLCC',bga:'BGA',sot:'SOT',ax:'Axial lead'};
  lab(el,c,{title:'Every bit of wire counts',lead:'At UHF the legs of a chip are part of the circuit. Swap packages, then wire up an MMIC.',
  tabs:{pk:'Packages',ld:'Lead length',rs:'What an MMIC does',hk:'Hook it up',nf:'Noise figure'},D:{p:'sot',f:10,feed:'in',line:'coax',n:4},h:s=>({pk:150,ld:140,rs:160,hk:160,nf:140})[s.tab],
  ui:[{k:'p',opts:{dip:'DIP',plcc:'PLCC',bga:'BGA',sot:'SOT',ax:'Axial lead'},tab:s=>s.tab==='pk'||s.tab==='ld'},{k:'f',t:'Frequency',min:1,max:5000,log:1,tab:s=>s.tab==='ld'||s.tab==='rs',u:v=>v>=999.5?fmt(v/1000,3)+" GHz":fmt(v,3)+' MHz'},
    {k:'feed',opts:{in:'Feed at the input',out:'Feed at the output',none:'No supply'},tab:'hk'},{k:'line',opts:{ms:'Microstrip',coax:'Miniature coax',pw:'Parallel wire',wg:'Waveguide'},tab:'hk'},{k:'n',t:'Preamp noise figure',min:.5,max:8,step:.5,tab:'nf',u:v=>fmt(v,2)+' dB'}],
  draw(s){
    if(s.tab==='pk'){
      const th=s.p==='dip'||s.p==='ax',by=96;let g=R(16,by,150,14,'okbg',0,1,'ok',1.5);
      if(s.p==='dip')g+=R(56,52,70,28,'ink',3)+[56,126].map((x,i)=>P(`M${x} 66 h${i?8:-8} V126`,'mute',4)).join('')+T(91,142,'pins go through');
      else if(s.p==='ax')g+=R(66,62,50,18,'amber',8)+P('M66 71 H44 V126 M116 71 H138 V126','mute',3)+T(91,142,'wires go through');
      else if(s.p==='plcc')g+=R(56,64,70,26,'ink',2)+P('M56 76 h-6 v18 h10 M126 76 h6 v18 h-10','mute',4)+T(91,142,'soldered on top');
      else if(s.p==='bga')g+=R(56,68,70,18,'ink',2)+[0,1,2,3,4].map(i=>C(64+i*13.5,91,4.5,'mute')).join('')+T(91,142,'solder balls underneath');
      else g+=R(74,72,34,18,'ink',2)+P('M74 82 h-8 v12 h-8 M108 82 h8 v12 h8','mute',3.5)+T(91,142,'soldered on top');
      g+=T(91,30,N[s.p]+', side view','middle','ink',12);
      if(s.p==='dip')g+=R(206,24,44,90,'ink',4)+[0,1,2,3,4,5].map(i=>R(196,31+i*13.5,10,7,'mute')+R(250,31+i*13.5,10,7,'mute')).join('')+T(228,142,'from above');
      else if(s.p==='bga')g+=R(196,36,66,66,'tint',3,1,'ink',2)+[0,1,2,3,4].map(i=>[0,1,2,3,4].map(j=>C(205+i*12,45+j*12,3.5,'mute')).join('')).join('')+T(229,142,'from below');
      else if(s.p==='plcc')g+=[0,1,2,3,4].map(i=>R(204+i*11,32,6,76,'mute')+R(192,44+i*11,76,6,'mute')).join('')+R(200,40,60,60,'ink',3)+T(230,142,'from above');
      else if(s.p==='sot')g+=R(206,54,48,32,'ink',2)+R(212,86,7,10,'mute')+R(241,86,7,10,'mute')+R(226,44,7,10,'mute')+T(230,142,'from above');
      return{g,alt:N[s.p]+' package',eq:th?'<em>Through-hole</em>':'<em>Surface mount</em>',say:[
        ['E6E02','The through-hole type in the list is <b>DIP</b>. PLCC, BGA and SOT all sit on the surface.'],
        ['E6E11','DIP means <b>dual in-line package: two rows of connecting pins on opposite sides of the package</b>. Not two chips.'],
        ['E6E10','Surface mount gives you a <b>smaller circuit area</b>, <b>shorter circuit board traces</b>, and <b>components with less parasitic inductance and capacitance</b>. All these choices are correct.']]};
    }
    if(s.tab==='ld'){
      const nH={dip:10,plcc:3,bga:.5,sot:.6,ax:15}[s.p],sm=nH<5,x=2*Math.PI*s.f*nH/1000,bad=x>10,w=Math.min(1,x/50),lw=Math.min(90,nH*6);
      return{g:R(40,34,40,28,'ink',3)+L(80,48,80+lw,48,'mute',4)+T(60,80,N[s.p],'middle','ink',13)+T(86,34,`${nH} nH`,'start','ink',12)+T(230,34,'reactance of one lead','middle','mute',11)+T(230,60,`${fmt(x,2)} Ω`,'middle',bad?'red':'ok',20)+R(40,100,220,16,'face',3,1,'line',1)+R(40,100,Math.max(1,220*w),16,bad?'red':'ok',3)+T(40,132,'0','start')+T(260,132,'50 Ω, a whole circuit\'s worth','end'),
        eq:`<em>${fmt(x,2)} Ω</em> you did not ask for`,ok:bad?'':'Small enough to ignore.',no:bad?'The leads are now part of the circuit.':'',say:[
        ['E6E12','DIP through-hole ICs are not typically used at UHF and higher because of their <b>excessive lead length</b>. Lead length is inductance.'],
        ['E6E09','Above HF, <b>surface mount</b> packages have the least parasitic effects. No leads, almost no stray inductance.']]};
    }
    if(s.tab==='rs'){
      const X=f=>44+236*Math.log10(f)/3.7,G=f=>20/Math.sqrt(1+Math.pow(f/9000,2)),g0=G(s.f);
      return{g:R(44,18,236,104,'face',4,1,'line',1)+P(plot(x=>122-4*G(Math.pow(10,(x-44)/236*3.7)),44,280))+L(44,92,280,92,'ok',2.5)+T(52,36,'gain','start','blue',12)+T(52,86,'50 Ω in and out','start','ok',12)+C(X(s.f),122-4*g0,6,'red','card')+C(X(s.f),92,5,'red','card')+[[1,'1 MHz'],[30,'30'],[300,'300'],[5000,'5 GHz']].map(([f,t],i)=>T(X(f),136,t,i===3?'end':'middle')).join('')+T(162,154,'example amplifier MMIC'),
        eq:`${fmt(g0,3)} dB, <em>still 50 Ω</em>`,say:[
        ['E6E04','The most common input and output impedance of MMICs is <b>50 ohms</b>, so it drops straight into a 50 ohm line.'],
        ['E6E06','MMICs are popular from VHF through microwave for their <b>controlled gain, low noise figure, and constant input and output impedance over the specified frequency range</b>. Not infinite gain, not high Q.']]};
    }
    if(s.tab==='hk'){
      const o=s.feed==='out',i=s.feed==='in',ms=s.line==='ms',lc=ms?'ok':'mute';let g=R(16,104,268,20,ms?'okbg':'tint',0,1,ms?'ok':'line')+T(150,118,ms?'ground plane under the board':'','middle','ok',11);
      const tr=(a,b)=>ms?R(a,80,b-a,12,'amber',1):s.line==='coax'?R(a,78,b-a,16,'none',7,1,'ink',2)+L(a,86,b,86,'ink',2):s.line==='pw'?L(a,82,b,82,'ink',2)+L(a,92,b,92,'ink',2):R(a,72,b-a,26,'none',1,1,'ink',2);
      g+=tr(16,126)+tr(174,284)+P('M126 66 V106 L174 86 Z','ink',2.5,'','card')+T(140,90,o?'on':'','middle','ok',11);
      const fx=o?200:80;if(o||i)g+=L(fx,80,fx,72,'blue',2.5)+ind(fx,54,36,1,'blue')+res(fx+36,16,40,0,'blue')+P(`M${fx} 36 V16 H${fx+16}`,'blue',2.5)+T(fx+60,20,'+V','start','blue',13)+T(fx+12,58,'RF choke','start','blue',11);
      return{g:g+T(18,146,'in: 50 Ω','start')+T(282,146,'out: 50 Ω','end'),eq:o?'It <em>amplifies</em>':'<em>No output</em>',ok:o?'Supply and signal share the output lead.':'',no:o?'':i?'The supply is on the wrong lead.':'An MMIC still needs power.',say:[
        ['E6E08','The most common MMICs get their power <b>through a resistor and/or RF choke connected to the amplifier output lead</b>. The choke lets DC in and keeps the RF from leaking out.'],
        ['E6E07','The usual transmission line to an MMIC is <b>microstrip</b>: a flat trace over a ground plane, made right on the circuit board.']]};
    }
    const nz=k=>Math.sin(k*2.7)*.5+Math.sin(k*1.31+1)*.3+Math.sin(k*4.3+2)*.4,am=3+s.n*3.6,good=s.n<=1;
    return{g:R(20,16,260,92,'face',4,1,'line',1)+P(plot(x=>86-am*Math.abs(nz(x*.7))-(Math.abs(x-150)<5?34*(1-Math.abs(x-150)/5):0),20,280,520),good?'ok':'red',1.6)+T(150,130,'a weak UHF signal in the middle of the band','middle','ink',12),
      eq:good?'The signal <em>stands out</em>':s.n<4?'<em>Getting</em> buried':'<em>Lost</em> in the noise',say:[['E6E05','A low-noise UHF preamplifier typically has a noise figure of about <b>0.5 dB</b>.'],['','A noise figure is a small positive number of dB. Negative values and dBm are impossible answers.']]};
  }});
};
