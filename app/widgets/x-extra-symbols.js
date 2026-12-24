/* x-extra-symbols: build a FET, diode or logic gate symbol from its features and see which number it is in the pool's figures E6-1, E6-2, E6-3.
   presets: tab fet|dio|gate, ins (insulated gate), two (gates), ar in|out, bar flat|z|s|arc|led, body and|or|tri, bub, a, b (gate inputs) */
WIDGETS['x-extra-symbols']=(el,c)=>{
  const{T,L,R,C,P,A}=XG;
  // figure file, pixel size, ring radius, center of each symbol in figure pixels
  const F={fet:['e6-1',801,570,26,{1:[114,138],2:[408,138],3:[702,138],4:[114,430],5:[408,430],6:[702,430]}],dio:['e6-2',826,540,20,{1:[110,173],3:[492,173],4:[695,173],5:[118,398],6:[296,398]}],gate:['e6-3',790,533,22,{1:[108,150],2:[388,150],3:[662,150],4:[118,425],5:[388,425]}]};
  lab(el,c,{title:'Build the symbol',lead:'Change one feature at a time. The ring shows which symbol in the exam figure you have built.',
  tabs:{fet:'FETs (E6-1)',dio:'Diodes (E6-2)',gate:'Gates (E6-3)'},D:{ins:true,two:false,ar:'in',bar:'flat',body:'and',bub:false,a:true,b:false},h:s=>126+300*F[s.tab][2]/F[s.tab][1],
  ui:[{k:'ins',tog:'Insulated gate (MOSFET)',tab:'fet'},{k:'two',tog:'Two gates',tab:s=>s.tab==='fet'&&s.ins},{k:'ar',opts:{in:'Arrow points in',out:'Arrow points out'},tab:'fet'},
    {k:'bar',opts:{flat:'Plain bar',z:'Slanted ends',s:'Hooked ends',led:'Light arrows',arc:'Curved line'},tab:'dio'},
    {k:'body',opts:{and:'Flat back, round front',or:'Curved back, pointed',tri:'Triangle'},tab:'gate'},{k:'bub',tog:'Bubble on the output',tab:'gate'},{k:'a',tog:'Input A high',tab:'gate'},{k:'b',tog:'Input B high',tab:s=>s.tab==='gate'&&s.body!=='tri'}],
  draw(s){
    let g='',n=0,name='',say=[];
    if(s.tab==='fet'){
      const i=s.ar==='in',two=s.two&&s.ins;g=C(150,60,44,'none','ink',3);
      const ah=(x,l)=>P(l?`M${x} 60 l14 -8 v16 Z`:`M${x+14} 60 l-14 -8 v16 Z`,'red',1,'','red');
      g+=L(150,28,150,92,'ink',3)+L(150,42,222,42,'ink',2.5)+L(150,78,222,78,'ink',2.5)+T(228,46,'D','start','ink',13)+T(228,82,'S','start','ink',13);
      if(!s.ins)g+=L(78,60,150,60,'ink',2.5)+T(72,64,'G','end','ink',13)+ah(i?132:118,!i);
      else{g+=(two?L(138,30,138,54,'ink',3)+L(138,66,138,90,'ink',3)+L(78,54,138,54,'ink',2.5)+L(78,72,138,72,'ink',2.5)+T(72,56,'G2','end','ink',13)+T(72,78,'G1','end','ink',13):L(138,34,138,86,'ink',3)+L(78,78,138,78,'ink',2.5)+T(72,82,'G','end','ink',13))+L(150,60,178,60,'ink',2.5)+L(178,60,178,78,'ink',2.5)+C(178,78,3.5,'ink')+ah(i?152:158,i)}
      n=!s.ins?(i?6:1):two?(i?4:5):(i?2:3);name=`${i?'N':'P'}-channel ${s.ins?(two?'dual-gate ':'')+'MOSFET':'junction FET'}`;
      say=[['E6A10',`N-channel dual-gate MOSFET is symbol <b>4</b>: two gates that don't touch the channel, and the arrow pointing in. N = poi<b>N</b>ting i<b>N</b>.`],['E6A11','P-channel junction FET is symbol <b>1</b>: the gate wire runs right into the channel, and the arrow points out. P = <b>P</b>ointing out.'],
        ['',s.ins?'A gap between gate and channel means insulated gate: a MOSFET.':'The gate touches the channel: a junction FET.']];
    }else if(s.tab==='dio'){
      g=L(70,60,120,60,'ink',3)+P('M120 38 L160 60 L120 82 Z','ink',2,'','ink')+L(160,60,226,60,'ink',3);const b=s.bar;
      g+=b==='z'?P('M148 24 L160 34 V86 L172 96','red',4):b==='s'?P('M150 44 V34 H160 V86 H170 V76','red',4):L(160,34,160,86,'ink',4);
      if(b==='led')g+=A(160,32,184,10,'red',3)+A(176,38,200,16,'red',3);if(b==='arc')g+=P('M130 24 Q146 60 130 96','red',4);
      n={flat:4,z:3,s:6,led:5,arc:1}[b];name={flat:'Ordinary diode',z:'Zener diode',s:'Schottky diode',led:'Light-emitting diode',arc:'Diode with a curved line'}[b];
      say=[['E6B10','The Schottky diode is symbol <b>6</b>: both ends of its bar are hooked, like a squared-off S. S for Schottky.'],['','The Zener\'s bar has slanted ends, like a Z. That is symbol 3, the look-alike.']];
    }else{
      const tri=s.body==='tri',or=s.body==='or',A1=s.a,B1=s.b,raw=tri?A1:or?A1||B1:A1&&B1,out=s.bub?!raw:raw,ex=tri?156:or?176:172,wc=v=>v?'ok':'mute';
      g=(tri?L(70,60,112,60,wc(A1),4):L(70,44,or?116:110,44,wc(A1),4)+L(70,76,or?116:110,76,wc(B1),4))+L(ex+(s.bub?14:0),60,226,60,wc(out),4);
      g+=P(tri?'M112 34 L156 60 L112 86 Z':or?'M106 28 Q124 60 106 92 H128 Q160 88 176 60 Q160 32 128 28 Z':'M110 28 H140 A32 32 0 0 1 140 92 H110 Z','ink',4,'','card')+(s.bub?C(ex+7,60,7,'card','red',3.5):'');
      g+=T(62,tri?65:49,(tri?'':'A ')+(A1?1:0),'end',wc(A1),14)+(tri?'':T(62,81,'B '+(B1?1:0),'end',wc(B1),14))+T(234,65,out?1:0,'start',wc(out),18);
      n=tri?(s.bub?5:0):or?(s.bub?4:3):(s.bub?2:1);name=tri?(s.bub?'NOT gate (inverter)':'Buffer'):(s.bub?'N':'')+(or?'OR':'AND')+' gate';
      say=[['E6C08','NAND is symbol <b>2</b>: the AND shape with a bubble. The bubble flips the output, so it is low only when both inputs are high.'],['E6C10','NOR is symbol <b>4</b>: the OR shape with a bubble. The output is high only when both inputs are low.'],['E6C11','NOT is symbol <b>5</b>: a triangle with a bubble. Whatever goes in comes out flipped.'],['','The bubble always means “the opposite”.']].filter(x=>!x[0]||x[0]===({21:'E6C08',41:'E6C10',51:'E6C11'}[n*10+1]||''));
    }
    const[f,w,ph,r,pt]=F[s.tab],p=pt[n],k=300/w;
    g+=`<image href="fig/${f}.png" x="0" y="122" width="300" height="${ph*k}"/>`+(p?C(p[0]*k,122+p[1]*k,r,'none','red',3):'');
    return{g,alt:`${name}, ${n?'symbol '+n+' in the figure':'not in the figure'}`,eq:n?`<em>Symbol ${n}</em>: ${name}`:`${name}: <em>not in the figure</em>`,say};
  }});
};
