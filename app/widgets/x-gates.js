/* x-gates: one two-input gate with switches, voltages, lamp and truth table. presets: k nand|or|xnor, a, b */
WIDGETS['x-gates']=(el,c)=>{
  const{T,L,R,C,P}=XG,F={nand:(a,b)=>!(a&&b),or:(a,b)=>a||b,xnor:(a,b)=>a===b},N={nand:'NAND',or:'OR',xnor:'XNOR'};
  lab(el,c,{title:'Flip the inputs',lead:'Switch A and B and watch the lamp. The table keeps score of all four combinations.',
  D:{k:'nand',a:true,b:true},h:214,
  ui:[{k:'k',opts:{nand:'NAND',or:'OR',xnor:'Exclusive NOR'}},{k:'a',tog:'Input A'},{k:'b',tog:'Input B'}],
  draw(s){
    const o=F[s.k](s.a,s.b),v=x=>x?'5 V = 1':'0 V = 0',W=x=>x?'blue':'mute',inv=s.k!=='or';
    let g=L(66,36,122,36,W(s.a),3)+L(66,72,122,72,W(s.b),3)+T(60,40,'A  '+v(s.a),'end',W(s.a),13)+T(60,76,'B  '+v(s.b),'end',W(s.b),13);
    g+=s.k==='nand'?P('M116 18 H146 A36 36 0 0 1 146 90 H116 Z','ink',2.5,'','card'):P('M112 18 Q132 54 112 90 Q160 90 184 54 Q160 18 112 18 Z','ink',2.5,'','card')+(s.k==='xnor'?P('M103 18 Q123 54 103 90','ink',2.5):'');
    const ex=s.k==='nand'?182:184;g+=(inv?C(ex+6,54,5.5,'card','ink',2.5):'')+L(ex+(inv?12:0),54,232,54,W(o),3)+C(250,54,17,o?'#f2b33d':'tint','ink',2)+T(250,88,v(o),'middle',o?'ink':'mute',13);
    [[0,0],[0,1],[1,0],[1,1]].forEach(([a,b],i)=>{const y=126+i*20,on=a==s.a&&b==s.b;if(on)g+=R(80,y-1,140,20,'blue',4,.16);const q=+F[s.k](!!a,!!b);[a,b,q].forEach((z,j)=>g+=T(105+j*45,y+14,z,'middle',on?'blue':j===2?'ink':'mute',14))});
    g+=T(105,120,'A')+T(150,120,'B')+T(195,120,'Out');
    return{g,alt:`${N[s.k]} gate, output ${+o}`,eq:`${+s.a} ${N[s.k]} ${+s.b} = <em>${+o}</em>`,say:[
      s.k==='nand'&&['E7A07','A NAND gate <b>produces a 0 at its output only if all inputs are 1</b>. The small circle on the symbol means the output is flipped.'],
      s.k==='or'&&['E7A08','An OR gate <b>produces a 1 at its output if any input is 1</b>.'],
      s.k==='xnor'&&['E7A09','An exclusive NOR gate <b>produces a 0 at its output if one and only one of its inputs is 1</b>. When they match, it gives 1.'],
      ['E7A10','The grid is a truth table: <b>a list of inputs and corresponding outputs for a digital device</b>.'],
      ['E7A11','Positive logic: <b>high voltage represents a 1, low voltage a 0</b>. Read the volts beside each wire.']]};
  }});
};
