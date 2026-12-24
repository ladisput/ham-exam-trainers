/* x-antenna-matching: gamma, hairpin, stub and quarter-wave Q-section matches with live SWR, and a Wilkinson divider.
   presets: tab gam|hp|stub|q|wil, on yagi|tower, tp tap %, xc ohms, el element length % vs. half wave, xl hairpin ohms, d/l stub position and length in wavelengths, zl load ohms, z section ohms, w watts, bad */
WIDGETS['x-antenna-matching']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res,ind,cap,gnd}=XG,swr=(r,x)=>{const d=(r+50)**2+x*x,g=Math.sqrt(((r-50)**2+x*x)/d);return Math.min(99,(1+g)/(1-Math.min(.98,g)))},S=v=>v<1.05?'1:1':v>20?'over 20:1':fmt(v,2)+':1';
  lab(el,c,{title:'Bring the SWR down',lead:'Pick a matching method, then adjust it until the meter reads close to 1:1 on 50 ohm coax.',
  tabs:{gam:'Gamma',hp:'Hairpin',stub:'Stub',q:'Q-section',wil:'Wilkinson'},D:{on:'yagi',tp:4,xc:0,el:0,xl:100,d:.05,l:.05,zl:100,z:50,w:100,bad:false},h:s=>s.tab==='q'?150:190,
  ui:[{k:'on',opts:{yagi:'Yagi element',tower:'Grounded tower'},tab:'gam'},{k:'tp',t:'Tap distance from the center',min:1,max:20,tab:'gam',u:v=>v+'% of the element'},{k:'xc',t:'Series capacitor',min:0,max:150,step:2,tab:'gam',u:v=>'-j'+v+' Ω'},
    {k:'el',t:'Driven element, against 1/2 wavelength resonance',min:-5,max:3,step:.1,tab:'hp',u:v=>v===0?'resonant':fmt(Math.abs(v),2)+'% '+(v<0?'shorter':'longer')},{k:'xl',t:'Hairpin reactance',min:15,max:200,tab:'hp',u:v=>'+j'+v+' Ω'},
    {k:'d',t:'Stub position, from the antenna',min:0,max:.25,step:.002,tab:'stub',u:v=>fmt(v,2)+' wavelength'},{k:'l',t:'Stub length (shorted)',min:.02,max:.24,step:.002,tab:'stub',u:v=>fmt(v,2)+' wavelength'},
    {k:'zl',t:'Antenna impedance',min:25,max:200,step:5,tab:'q',u:v=>v+' Ω'},{k:'z',opts:{50:'50 Ω',62:'62 Ω',75:'75 Ω',90:'90 Ω'},tab:'q'},{k:'w',t:'Power in',min:10,max:200,step:10,tab:'wil',u:v=>v+' W'},{k:'bad',tog:'Load 2 goes bad',tab:'wil'}],
  draw(s){
    const meter=(v,x,y,w)=>{const k=Math.min(1,Math.log(v)/Math.log(8));return R(x,y,w,12,'line',3)+R(x,y,Math.max(4,w*k),12,v<1.5?'ok':v<2.5?'amber':'red',3)+T(x+w/2,y+28,'SWR '+S(v),'middle',v<1.5?'ok':'red',14)};
    if(s.tab==='gam'){
      const tw=s.on==='tower',r=25*(1+s.tp*.1),X=6*s.tp-s.xc,v=swr(r,X);let g='';
      if(tw){const top=28+Math.max(6,96-s.tp*4.5);g=P('M84 146 L92 14 L100 146 M86 118 L98 96 M98 118 L86 96 M88 78 L96 56 M96 78 L88 56','ink',2)+gnd(92,146)+L(97,top,130,top,'blue',3)+L(130,top,130,138,'blue',3)+cap(152,138,44,0,'red')+L(174,138,196,138,'ink',2)+T(200,142,'coax center','start','ink')+T(76,80,'tower','end','ink',12)+T(138,74,'gamma rod','start','blue',12)+T(137,122,'capacitor','start','red',11)}
      else{const t=130+s.tp*6;g=L(20,30,240,30,'ink',5)+R(124,24,12,12,'mute',1)+T(130,16,'boom, center')+L(t,30,t,54,'blue',3)+L(152,54,t+8,54,'blue',3)+cap(146,54,24,0,'red')+P('M134 54 H130 V96','ink',2)+P('M124 36 V96','ink',2,'4 3')+T(112,84,'shield','end','ink')+T(136,84,'center conductor','start','ink')+T(t>225?236:Math.max(180,t+14),t>225?70:58,'gamma rod','start','blue',12)+T(146,72,'capacitor','start','red',11)}
      g+=meter(v,70,158,160)+T(284,112,`${fmt(r,3)} ${X<0?'-':'+'} j${Math.abs(X)} Ω`,'end','ink',13);
      return{g,alt:'Gamma match',eq:{_:`${fmt(r,3)} ${X<0?'-':'+'} j${Math.abs(X)} Ω: SWR <em>${S(v)}</em>`,E9E04:`+j${6*s.tp} rod, -j${s.xc} capacitor`},ok:v<1.2?'Matched.':'',no:v<1.2?'':'Move the tap for resistance, then the capacitor for reactance.',say:[
        tw?['E9E09','A grounded tower cannot be split at the base for a feed point. A <b>gamma match</b> feeds it from the side, part way up, with the base still grounded. A hairpin would need it insulated.']:['E9E02','A <b>gamma match</b> takes plain coax: <b>shield to the center of the antenna, conductor a fraction of a wavelength to one side</b>. The element stays in one piece and can be bolted to the boom.'],
        ['E9E04',`The rod is a length of wire, so it adds ${6*s.tp} ohms of inductive reactance. The series capacitor is there <b>to cancel unwanted inductive reactance</b>.`]]};
    }
    if(s.tab==='hp'){
      const X=13*s.el,R0=25,d=R0*R0+X*X,G=R0/d,B=-X/d-1/s.xl,m=G*G+B*B,r=G/m,x=-B/m,v=swr(r,x),k=s.el*2;
      let g=L(20-k,34,142,34,'ink',5)+L(158,34,280+k,34,'ink',5)+R(136,28,28,12,'amber',3,.8)+T(150,20,'insulator','middle','ink',11)+P(`M142 36 V${50+s.xl*.18} a8 8 0 0 0 16 0 V36`,'blue',3)+T(172,64,'hairpin','start','blue',12)+T(172,79,`+j${s.xl} Ω`,'start','blue',12)+T(20,62,`element: 25 ${X<0?'-':'+'} j${fmt(Math.abs(X),2)} Ω`,'start',X<0?'ok':'red',12)+T(20,78,X<-.5?'capacitive':X>.5?'inductive':'resistive','start',X<0?'ok':'red',12)+T(150,126,`together: ${fmt(r,3)} ${x<0?'-':'+'} j${Math.abs(x)<.05?0:fmt(Math.abs(x),2)} Ω`,'middle','ink',13)+meter(v,70,142,160);
      return{g,alt:'Hairpin match',eq:`SWR <em>${S(v)}</em>`,ok:v<1.2?'Matched: the capacitive element and the hairpin cancel.':'',no:v<1.2?'':X>=0?'A longer element is inductive, like the hairpin, so they can never cancel.':'Trim the element and the hairpin together.',say:[
        ['E9E05','The hairpin is an inductor, so the element has to supply the opposite: <b>capacitive, with the driven element electrically shorter than 1/2 wavelength</b>.'],
        ['E9E01','The hairpin bridges the two halves, so the driven element is split and must be insulated from the boom. That is the <b>beta or hairpin</b> match; gamma and T-matches leave the element whole.']]};
    }
    if(s.tab==='stub'){
      const t=Math.tan(2*Math.PI*s.d),yl=.5,den=1+yl*yl*t*t,G=yl*(1+t*t)/den,B=t*(1-yl*yl)/den-1/Math.tan(2*Math.PI*s.l),m=G*G+B*B,v=swr(50*G/m,-50*B/m),X=250-s.d*640;
      let g=P('M20 40 H250 M20 56 H250','ink',2.5)+R(250,30,14,36,'red',2)+T(257,24,'antenna','middle','red',12)+T(257,82,'100 Ω','middle','red',12)+P(`M${X-5} 40 V${64+s.l*220} H${X+5} V56`,'blue',2.5)+C(X-5,40,3,'blue')+C(X+5,56,3,'blue')+T(X-14,80,'stub','end','blue',12)+T(22,30,'50 Ω line to the radio','start','ink',12)+meter(v,70,146,160);
      return{g,alt:'Stub match',eq:`SWR <em>${S(v)}</em>`,ok:v<1.2?'Everything left of the stub is matched.':'',no:v<1.2?'':'Set the position first, then the length. Try about 0.15 for each.',say:[
        ['E9E03','A <b>stub match</b> is a short length of transmission line connected in parallel with the feed line at or near the feed point. No coil, no capacitor: the stub acts as one.'],['','Slide it to where the line shows the right resistance, then set its length to cancel the reactance left over.']]};
    }
    if(s.tab==='q'){
      const zi=s.z*s.z/s.zl,v=swr(zi,0),id=Math.sqrt(50*s.zl);return{g:L(16,40,84,40,'ink',5)+L(84,40,216,40,'blue',10)+R(216,24,30,32,'red',3)+T(50,28,'50 Ω line','middle','ink',12)+T(150,26,'quarter-wave section','middle','blue',12)+T(150,64,s.z+' Ω line','middle','blue',13)+T(231,72,s.zl+' Ω','middle','red',12)+T(50,64,`sees ${fmt(zi,3)} Ω`,'middle','ink',12)+meter(v,70,96,160),alt:'Quarter-wave matching section',
        eq:{_:`${s.z}² / ${s.zl} = ${fmt(zi,3)} Ω: SWR <em>${S(v)}</em>`,E9E06:'√(50 x 100) = 70.7, so <em>75 ohms</em>'},ok:v<1.2?'Close enough to 50 ohms.':'',no:v<1.2?'':`The ideal section here is ${fmt(id,3)} Ω.`,say:[
        ['E9E06',`The section should be the square root of the two impedances multiplied: √(50 x ${s.zl}) = ${fmt(id,3)} Ω. For a 100 ohm antenna that is 70.7, and the closest standard line is <b>75 ohms</b>.`],['','Try all four choices and read the SWR for each.']]};
    }
    const h=s.w/2;return{g:P('M16 88 H70','ink',3)+P('M70 88 C90 40 110 40 140 40 H206 M70 88 C90 136 110 136 140 136 H206','blue',4)+res(160,88,60,1,'amber')+P('M160 40 V58 M160 118 V136','ink',2)+R(206,28,24,24,'ok',3)+R(206,124,24,24,s.bad?'red':'ok',3)+T(16,78,s.w+' W','start','ink',14)+T(16,108,'50 Ω in','start','ink',12)+T(238,38,h+' W','start','ink',14)+T(238,53,'load 1','start')+T(238,134,s.bad?'bad load':h+' W','start',s.bad?'red':'ink',s.bad?12:14)+T(238,149,'load 2','start')+T(100,34,'1/4 wave','middle','blue')+T(100,152,'1/4 wave','middle','blue')+T(150,180,'the resistor keeps the two loads from affecting each other'),alt:'Wilkinson divider',
      eq:`${s.w} W in, <em>${h} W</em> to each load`,ok:s.bad?`Load 1 still gets its ${h} W.`:'',say:[['E9E08','A Wilkinson divider is used <b>to divide power equally between two 50-ohm loads while maintaining 50-ohm input impedance</b>. It divides power, never frequency.'],['','Wire two 50 ohm loads straight in parallel and the radio would see 25 ohms. The quarter-wave arms fix that.']]};
  }});
};
