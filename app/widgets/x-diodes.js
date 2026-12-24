/* x-diodes: one tab per diode and its job. Example values: silicon drop 0.7 V, Schottky 0.3 V, 5.1 V Zener fed through 100 ohms, 1 A rated diode.
   presets: tab sch|zen|led|var|pin|hot, d si|sch|pc, job rect|det, vs volts, eg eV, vr volts, i mA, a amps */
WIDGETS['x-diodes']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res,cap,gnd}=XG,di=(x,y,k)=>P(`M${x-9} ${y-9} V${y+9} L${x+9} ${y} Z`,'ink',2,'','ink')+(k==='sch'?P(`M${x+5} ${y-6} V${y-10} H${x+10} V${y+10} H${x+15} V${y+6}`,'ink',2):k==='zen'?P(`M${x+5} ${y-13} L${x+10} ${y-9} V${y+9} L${x+15} ${y+13}`,'ink',2):L(x+10,y-10,x+10,y+10,'ink',2));
  lab(el,c,{title:'Six diodes, six jobs',lead:'Every diode here is picked for one special trick. Find it with the slider.',
  tabs:{sch:'Schottky',zen:'Zener',led:'LED',var:'Varactor',pin:'PIN',hot:'Overload'},D:{d:'si',job:'rect',vs:12,eg:1.9,vr:4,i:0,a:1},h:s=>({sch:170,zen:150,led:130,var:166,pin:146,hot:140})[s.tab],
  ui:[{k:'d',opts:{si:'Silicon',sch:'Schottky',pc:'Point-contact'},tab:'sch'},{k:'job',opts:{rect:'In a power supply',det:'At VHF/UHF'},tab:s=>s.tab==='sch'&&s.d!=='pc'},{k:'vs',t:'Supply voltage',min:7,max:15,step:.5,tab:'zen',u:v=>fmt(v,3)+' V'},
    {k:'eg',t:'Band gap of the material',min:1.7,max:3.1,step:.1,tab:'led',u:v=>fmt(v,2)+' eV'},{k:'vr',t:'Reverse voltage',min:0,max:20,step:.5,tab:'var',u:v=>fmt(v,3)+' V'},{k:'i',t:'Forward DC bias current',min:0,max:50,step:1,tab:'pin',u:v=>v+' mA'},{k:'a',t:'Current through a 1 A diode',min:0,max:5,step:.1,tab:'hot',u:v=>fmt(v,2)+' A'}],
  draw(s){
    if(s.tab==='sch'){
      const sch=s.d==='sch',pc=s.d==='pc',det=pc||s.job==='det',vf=sch?.3:.7;
      if(!det){const X=v=>50+v*230,cv=v0=>x=>130-Math.min(108,100*Math.exp(((x-50)/230-v0)/.035));
        return{g:R(50,20,230,110,'face',4,1,'line',1)+P(plot(cv(.3),50,122,200),sch?'red':'line',sch?3:2)+P(plot(cv(.7),50,214,200),sch?'line':'red',sch?2:3)+T(X(.3)-6,44,'Schottky','end',sch?'red':'mute',12)+T(X(.7)-6,44,'silicon','end',sch?'mute':'red',12)+[0,.3,.7].map(v=>T(X(v),145,v+' V','middle','ink')).join('')+T(165,164,'forward voltage at full current')+T(44,30,'I','end','ink',13),
          eq:`Drop: <em>${vf} V</em>, ${fmt(vf*10,2)} W at 10 A`,say:[
          ['E6B02','As a power supply rectifier, a Schottky beats silicon because of its <b>lower forward voltage drop</b>. Less drop, less heat.'],
          ['E6B08','A Schottky barrier diode is a <b>metal-semiconductor junction</b>: metal pressed against silicon, with no P side at all.'],
          ['E6B06','It is also fast, which makes it a common <b>VHF/UHF mixer or detector</b>. Switch the job to see it.']]};}
      const env=x=>.55+.45*Math.sin((x-30)/19),slow=s.d==='si',o=x=>env(x)*(slow?.12:1);
      return{g:T(24,18,'RF in','start','mute',12)+P(plot(x=>52-26*env(x)*Math.sin((x-24)*1.5),24,134,600),'blue',1.2)+(pc?P('M150 60 h22 M158 62 L166 44 L172 40 h8','ink',2.5)+T(164,76,'cat\'s whisker','middle','mute',10):di(162,52,s.d))+T(192,18,'audio out','start','mute',12)+L(192,78,288,78,'line',1)+P(plot(x=>78-46*o(x-160),192,288),slow?'red':'ok',3)+T(150,112,slow?'too slow: hardly any output':pc?'a fine wire touching a crystal':'fast enough to follow the RF','middle',slow?'red':'ok',13),
        eq:pc?'Point-contact: <em>RF detector</em>':slow?'Silicon junction: <em>too slow</em>':'Schottky: <em>mixer or detector</em>',say:[
        pc?['E6B09','A common use for point-contact diodes is <b>as an RF detector</b>. That is the old crystal set.']:['E6B06','Common use of a Schottky diode: <b>as a VHF/UHF mixer or detector</b>. No charge is stored in the junction, so it switches very fast.'],
        ['E6B08','A Schottky barrier diode is a <b>metal-semiconductor junction</b>.']]};
    }
    if(s.tab==='zen'){const i=(s.vs-5.1)/100*1000;
      return{g:P('M40 36 H76 M116 36 H232 M170 36 V64 M170 88 V112 M40 112 H232','ink',2)+res(96,36)+`<g transform="rotate(-90 170 76)">${di(170,76,'zen')}</g>`+C(170,36,3,'ink')+T(34,30,fmt(s.vs,3)+' V','start','ink',13)+T(96,62,'100 Ω')+T(238,66,'5.1 V','start','ok',19)+T(238,82,'output','start','mute',11)+T(186,96,`${fmt(i,3)} mA`,'start','red',13)+T(40,128,'Zener current','start','red',11)+R(40,133,i*2,10,'red',2),
        eq:'Output holds at <em>5.1 V</em>',say:[['E6B01','A Zener\'s useful trait: <b>a constant voltage drop under conditions of varying current</b>. The supply moves, the current moves, the voltage does not.'],['E7D03','That makes <b>a Zener diode</b> the part to use as a stable voltage reference.']]};}
    if(s.tab==='led'){const nm=1240/s.eg,cl=nm>620?'#d9342b':nm>590?'#ef8a17':nm>565?'#d8b400':nm>500?'#2f9e44':nm>450?'#2f7de1':'#7048c6',cn=nm>620?'red':nm>590?'orange':nm>565?'yellow':nm>500?'green':nm>450?'blue':'violet';
      return{g:C(84,58,34,cl,'none').replace('opacity:1','')+C(84,58,46,'none',cl,2)+P('M84 92 V112','ink',2.5)+T(84,126,cn,'middle','ink',14)+T(150,40,'band gap','start','mute',12)+R(150,46,s.eg*38,14,'amber',2)+T(150,84,'forward drop','start','mute',12)+R(150,90,s.eg*38,14,'blue',2),
        eq:`About <em>${fmt(s.eg,2)} V</em> to light it`,say:[['E6B03','An LED\'s forward voltage drop is set by the <b>band gap</b> of its semiconductor material. A bigger gap needs more volts and gives bluer light.'],['','Junction depth and capacitance have nothing to do with it.']]};}
    if(s.tab==='var'){const pf=v=>60/Math.sqrt(1+v/.7),X=v=>44+v*11.8,Y=p=>134-p*1.8,p=pf(s.vr);
      return{g:R(44,20,236,114,'face',4,1,'line',1)+P(plot(x=>Y(pf((x-44)/11.8)),44,280))+C(X(s.vr),Y(p),6,'red','card')+R(196-(6+s.vr*.8)-14,42,14,36,'mute',1)+R(196+(6+s.vr*.8),42,14,36,'mute',1)+T(196,94,'plates move apart','middle','mute',11)+T(40,28,'pF','end')+[0,10,20].map(v=>T(X(v),148,v)).join('')+T(162,163,'reverse volts'),
        eq:`${fmt(s.vr,3)} V gives <em>${fmt(p,2)} pF</em>`,say:[['E6B04','The <b>varactor diode</b> is made to be a voltage-controlled capacitor. More reverse voltage widens the depletion region, which is like spreading the plates.']]};}
    if(s.tab==='pin'){const r=s.i?Math.min(3000,40/Math.pow(s.i,.9)):0,on=s.i>0,at=on?20*Math.log10(1+r/100):45,o=Math.pow(10,-at/20);
      return{g:P(plot(x=>54-26*Math.sin((x-20)*.38),20,96,300),'blue',2)+L(100,54,138,54,'ink',2)+di(150,54)+L(160,54,200,54,'ink',2)+P(plot(x=>54-26*o*Math.sin((x-20)*.38),204,280,300),on?'ok':'red',2)+T(58,16,'RF in')+T(242,16,'RF out')+T(150,86,on?`${s.i} mA DC`:'no bias','middle','amber',13)+R(40,108,220,14,'face',3,1,'line',1)+R(40,108,220*Math.min(1,at/45),14,on?'ok':'red',3)+T(150,138,`attenuation ${fmt(at,2)} dB`,'middle','ink',12),
        eq:on?`Switch on: <em>${fmt(at,2)} dB</em> lost`:'Switch <em>off</em>',say:[['E6B11','The attenuation of RF through a PIN diode is controlled by the <b>forward DC bias current</b>. More DC, less loss.'],['E6B05','It is a good RF switch because of its <b>low junction capacitance</b>: with the bias off, almost no RF sneaks across.']]};}
    const t=25+s.a*.9*55,bad=t>150;
    return{g:R(24,46,150,44,'tint',3,1,'ink',2)+R(24,46,16,44,'mute',1)+L(4,68,24,68,'ink',3)+L(174,68,194,68,'ink',3)+C(100,68,8+s.a*2.4,bad?'red':'amber','none',0)+T(100,110,'junction','middle','ink',12)+R(232,16,18,100,'face',9,1,'line',1.5)+R(234,116-Math.min(98,t*.35),14,Math.min(98,t*.35),bad?'red':'ok',6)+L(226,116-52.5,256,116-52.5,'red',2)+T(260,67,'150 C','start','red',12)+T(241,134,`${fmt(t,3)} C`,'middle',bad?'red':'ink',13)+(bad?P('M84 52 L96 66 L90 72 L104 86','card',3):''),
      eq:bad?'<em>Cooked</em>':'Junction at <em>'+fmt(t,3)+' C</em>',no:bad?'Too hot: the junction is destroyed.':'',ok:bad?'':'Within limits.',say:[['E6B07','Too much current kills a junction diode through <b>excessive junction temperature</b>. The current makes heat, and the heat does the damage.'],['','Excessive inverse voltage is a different way to break one.']]};
  }});
};
