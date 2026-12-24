/* x-wire-antennas: long wire with lobes and a terminating resistor, plain vs. folded dipole, feed point position and its impedance on four bands,
   length of a center-fed wire, and the parts of a G5RV.
   presets: tab long|feed|len|fold|g5, w long-wire length, term, x feed position % from the end, l center-fed length, fold, pt wire|line|bal|coax */
WIDGETS['x-wire-antennas']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,rad=Math.PI/180,pol=(f,cx,cy,K,n=2)=>{const o=[];for(let a=0;a<360;a+=n)o.push(f((a+.01)*rad));const m=Math.max(...o);return{d:o.map((v,i)=>(i?'L':'M')+(cx+K*v/m*Math.cos(i*n*rad)).toFixed(1)+' '+(cy-K*v/m*Math.sin(i*n*rad)).toFixed(1)).join('')+'Z',o,m}};
  const CF=l=>t=>Math.abs((Math.cos(Math.PI*l*Math.cos(t))-Math.cos(Math.PI*l))/Math.sin(t)),gain=l=>{const f=CF(l);let s=0;for(let i=0;i<400;i++){const t=(i+.5)*Math.PI/400;s+=f(t)**2*Math.sin(t)*Math.PI/400}return 10*Math.log10(2*f(Math.PI/2)**2/s)-2.15};
  lab(el,c,{title:'One wire, many names',lead:'Lengthen it, fold it, move the feed point. Each change has a name on the exam.',
  tabs:{long:'Long wire',feed:'Feed point',len:'Center-fed length',fold:'Folded',g5:'G5RV'},D:{w:2,term:false,x:50,l:.5,fold:true,pt:'line'},h:s=>({long:212,feed:176,len:176,fold:140,g5:170})[s.tab],
  ui:[{k:'w',t:'Wire length',min:.5,max:8,step:.5,tab:'long',u:v=>v+' wavelength'+(v>1?'s':'')},{k:'term',tog:'Terminating resistor at the far end',tab:'long'},{k:'x',t:'Feed point, measured from one end',min:0,max:50,tab:'feed',u:v=>v===50?'50% (center)':v===0?'0% (the end)':v+'%'},
    {k:'l',t:'Overall length',min:.5,max:1.5,step:.05,tab:'len',u:v=>fmt(v,3)+' wavelength'},{k:'fold',tog:'Second wire joining the two ends',tab:'fold'},{k:'pt',opts:{wire:'Wire',line:'Open-wire line',bal:'Balun',coax:'Coax'},tab:'g5'}],
  draw(s){
    if(s.tab==='long'){
      const w=s.w,cx=150,cy=102,odd=(w*2)%2===1,f=s.term?t=>Math.abs(Math.sin(t)/(1-Math.cos(t))*Math.sin(Math.PI*w*(1-Math.cos(t)))):t=>Math.abs((odd?Math.cos:Math.sin)(Math.PI*w*Math.cos(t))/Math.sin(t)),q=pol(f,cx,cy,88,1);
      let best=0,bv=0;for(let a=1;a<=90;a++){const v=f(a*rad);if(v>bv*1.001){bv=v;best=a}}const n=Math.round(w*2)*2;
      let g=C(cx,cy,90,'face','line',1)+P(q.d,'red',2,'','badbg')+L(62,cy,238,cy,'ink',3);g+=s.term?R(238,cy-7,20,14,'amber',2,1,'ink')+T(248,cy+22,'resistor','middle','ink'):'';g+=C(62,cy,5,'blue','card')+T(48,cy-10,'feed','middle','blue',12)+T(150,207,`strongest lobe ${best}° from the wire`,'middle','ink',12);
      return{g,alt:'Long wire pattern',eq:{_:s.term?'Terminated: <em>one direction</em>':`${n} lobes, both ways`,E9C04:'Longer: <em>more lobes, closer to the wire</em>'},say:[
        ['E9C04','Lengthen the unterminated wire: <b>additional lobes form, with major lobes increasingly aligned with the axis of the antenna</b>. At half a wavelength the signal goes out sideways; at 8 it hugs the wire.'],
        ['E9C06','Without a resistor the wave bounces off the far end and radiates backward too. The terminating resistor soaks it up, which <b>changes the radiation pattern from bidirectional to unidirectional</b>, on a long wire or a rhombic.']]};
    }
    if(s.tab==='feed'){
      const x=Math.max(.004,s.x/100),Rr=[73,94,114,135],nm=['80 m','40 m','20 m','10 m'],Z=[1,2,4,8].map((n,i)=>Math.min(5000,Rr[i]/Math.max(.0001,Math.sin(Math.PI*x*n)**2))),X=30+240*s.x/100,end=s.x===0,ocf=s.x>=30&&s.x<=36,b=v=>150*Math.log(v/40)/Math.log(125);
      let g=L(30,24,270,24,'ink',4)+C(X,24,6,'red','card')+L(X,30,X,46,'red',2.5)+T(X<50?44:X,60,'feed','middle','red',12)+T(270,14,'half wavelength on 80 m','end');
      Z.forEach((z,i)=>{const y=76+i*22;g+=T(52,y+11,nm[i],'end','ink',12)+R(58,y,Math.max(2,b(z)),14,z<400?'ok':'red',2)+T(64+b(z),y+11,z>=4999?'thousands Ω':Math.round(z)+' Ω','start','ink',12)});g+=T(150,172,'estimated feed point resistance by band');
      return{g,alt:'Feed point resistance on four bands',eq:{_:end?'End-fed half wave: a <em>Zepp</em>':ocf?'Off center: <em>similar on every band</em>':s.x===50?'Center-fed: easy on 80 m only':'The bands disagree'},ok:ocf?'One transformer can match all four bands.':'',say:[
        ['E9C05','Feed it about a third of the way along and the resistance comes out close on all these bands. That is the purpose of the off-center feed: <b>to create a similar feed point impedance on multiple bands</b>.'],
        ['E9C10','Slide the feed all the way to the end and it is a Zepp: <b>an end-fed half-wavelength dipole</b>. The end is a high-voltage point, so the impedance is very high.'],['','Slide between 50%, 33% and 0% and compare the four bars.']]};
    }
    if(s.tab==='len'){
      const l=s.l,G=gain(l),ez=Math.abs(l-1.25)<.001,q=pol(CF(l),84,88,68),k=G-gain(.5);let g=C(84,88,70,'face','line',1)+P(q.d,'red',2.2,'','badbg')+L(84-28*l,88,84+28*l,88,'ink',3)+C(84,88,4,'blue','card')+T(84,174,'wire left to right');
      const X=v=>178+(v-.5)*106,Y=v=>128-(v+.5)*24;g+=R(178,30,106,98,'face',2,1,'line',1)+P(plot(x=>Math.min(128,Y(gain(.5+(x-178)/106))),178,284,50))+C(X(l),Math.min(126,Y(G)),5.5,'red','card')+T(231,22,'gain broadside','middle','blue',12)+T(178,144,'0.5','start')+T(231,144,'1.0')+T(284,144,'1.5 λ','end');
      return{g,alt:'Center-fed wire '+l+' wavelengths long',eq:ez?`1.25 wavelengths: <em>+${fmt(k,2)} dB</em>, the most broadside`:`${fmt(l,3)} wavelength: ${k>=0?'+':''}${fmt(k,2)} dB over a dipole`,ok:ez?'This is the extended double Zepp.':'',say:[
        ['E9C12','Broadside gain climbs with length, peaks at 1.25 wavelengths, then the side lobes steal it. That sweet spot is the extended double Zepp: <b>a center-fed 1.25-wavelength dipole antenna</b>.'],['','Go on to 1.5 and see the main lobe collapse. That is why 1.5 is a wrong answer.']]};
    }
    if(s.tab==='fold'){
      const f=s.fold;let g=P(f?'M144 40 H30 Q18 40 18 52 Q18 64 30 64 H270 Q282 64 282 52 Q282 40 270 40 H156':'M144 40 H18 M156 40 H282','ink',4)+L(144,40,144,22,'blue',2)+L(156,40,156,22,'blue',2)+T(150,16,'feed point','middle','blue',12);
      const a=f?10:20;[60,240].forEach(x=>{g+=A(x-a,f?52:54,x+a,f?52:54,'red',2.5);if(f)g+=A(x-a,76,x+a,76,'red',2.5)});g+=T(150,102,f?'the current splits between two wires':'one wire carries all the current','middle','red',12)+T(150,126,f?'half the current, 4 times the impedance':'about 72 Ω','middle','ink',13);
      return{g,alt:f?'Folded dipole':'Plain dipole',eq:f?'4 x 72 = <em>about 300 ohms</em>':'<em>72 ohms</em>, plain dipole',say:[
        ['E9C08','A folded dipole is <b>a half-wave dipole with an additional parallel wire connecting its two ends</b>. Nothing hangs down and it is still half a wavelength long.'],
        ['E9C07','Same power, but each wire carries half the current. Half the current at the feed point means four times the impedance: 4 x 72 is 288, or <b>approximately 300 ohms</b>.']]};
    }
    const p=s.pt,on=k=>p===k?'red':'ink',tx={wire:'One wire fed in the exact center, 102 ft long in the common version.',line:'A specific length of open-wire line. It is part of the antenna system: it transforms the impedance on each band.',bal:'The balun joins balanced line to unbalanced coax.',coax:'Ordinary coax the rest of the way to the shack.'}[p];
    let g=L(20,26,145,26,on('wire'),4)+L(155,26,280,26,on('wire'),4)+L(145,26,145,92,on('line'),2)+L(155,26,155,92,on('line'),2);for(let y=34;y<90;y+=9)g+=L(145,y,155,y,on('line'),1.2);g+=R(134,92,32,20,p==='bal'?'red':'mute',3)+L(150,112,150,138,on('coax'),5)+R(126,138,48,22,'card',3,1,'ink')+T(150,153,'radio','middle','ink',12);
    g+=T(36,18,'wire','start',on('wire'),12)+T(166,64,'open-wire line','start',on('line'),12)+T(174,106,'balun','start',on('bal'),12)+T(162,130,'coax','start',on('coax'),12);
    return{g,alt:'Parts of a G5RV',eq:'<em>G5RV</em>: wire, open-wire line, balun, coax',say:[['E9C09','Read it top to bottom: <b>a wire antenna center-fed through a specific length of open-wire line connected to a balun and coaxial feed line</b>. No traps, no loops.'],['',tx]]};
  }});
};
