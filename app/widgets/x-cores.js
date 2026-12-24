/* x-cores: wind a coil on different cores, saturate one, laminate one, warm one up, compare toroid and solenoid, and tame a parasitic with a bead.
   Example cores: ferrite AL 400, powdered iron AL 5, no core AL 0.6, brass AL 0.45 nH per turn squared.
   presets: tab w|sat|lam|tc|sh|bd, m air|fe|pi|br, n turns, i amps, lay, t degrees C, k tor|sol, bead */
WIDGETS['x-cores']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,AL={air:.6,fe:400,pi:5,br:.45},NM={air:'nothing (air)',fe:'ferrite',pi:'powdered iron',br:'brass'};
  lab(el,c,{title:'Wind a coil',lead:'The core decides how much inductance each turn gives you, and what can go wrong.',
  tabs:{w:'Winding',sat:'Saturation',lam:'Thin layers',tc:'Heat',sh:'Toroid',bd:'Beads'},D:{m:'air',n:10,i:1,lay:1,t:70,k:'sol',bead:false},h:s=>({w:156,sat:166,lam:140,tc:136,sh:150,bd:140})[s.tab],
  ui:[{k:'m',opts:{air:'Air',fe:'Ferrite',pi:'Powdered iron',br:'Brass'},tab:'w'},{k:'n',t:'Turns',min:1,max:60,step:1,tab:'w',u:v=>v},{k:'i',t:'Current in the winding',min:0,max:5,step:.1,tab:'sat',u:v=>fmt(v,2)+' A'},{k:'lay',t:'Layers in the core',min:1,max:12,step:1,tab:'lam',u:v=>v},
    {k:'t',t:'Core temperature',min:25,max:85,step:5,tab:'tc',u:v=>v+' °C'},{k:'k',opts:{sol:'Solenoid',tor:'Toroid'},tab:'sh'},{k:'bead',tog:'Ferrite beads on the leads',tab:'bd'}],
  draw(s){
    if(s.tab==='w'){
      const u=AL[s.m]*s.n*s.n/1000,need=Math.max(1,Math.round(Math.sqrt(1e4/AL[s.m]))),cl={air:'none',fe:'mute',pi:'red',br:'amber'}[s.m],k=Math.min(s.n,22),sp=190/k,x=v=>50+200*(Math.log10(Math.max(1e-3,v))+3)/7,lb=v=>v>=1000?fmt(v/1000,3)+' mH':v>=1?fmt(v,3)+' µH':fmt(v*1000,3)+' nH';
      let g=s.m==='air'?R(50,34,200,26,'none',3,1,'line',1.5):R(50,34,200,26,cl,3,.75);for(let i=0;i<k;i++)g+=P(`M${55+i*sp} 64 C${55+i*sp-3} 24 ${55+i*sp+sp*.8} 24 ${55+i*sp+sp*.7} 64`,'ink',2);
      g+=T(150,18,`${s.n} turn${s.n>1?'s':''} on ${NM[s.m]}`,'middle','ink',13)+R(50,92,200,14,'face',2,1,'line',1)+R(50,92,x(u)-50,14,'blue',2)+L(x(10),84,x(10),112,'ok',2.5)+T(x(10),126,'10 µH','middle','ok',12)+T(150,150,`turns needed for 10 µH: ${need}`,'middle','ink',13);
      return{g,alt:`Coil of ${s.n} turns, ${lb(u)}`,eq:`<em>${lb(u)}</em>`,say:[
        ['E6D05',`Ferrite is far more permeable than powdered iron, so <b>ferrite cores generally require fewer turns to produce a given inductance value</b>: 5 turns against 45 for 10 µH here.`],
        ['E6D06','The core property that sets the inductance is its <b>permeability</b>. (Permittivity belongs to capacitors.)'],
        ['E6D11','<b>Brass</b> lowers the inductance when you slide it into a coil. It isn\'t magnetic, and currents induced in it push back against the field.']]};
    }
    if(s.tab==='sat'){
      const B=i=>Math.tanh(i/1.6),Ld=i=>1-Math.tanh(i/1.6)**2,X=i=>44+i*47,p=Ld(s.i),bad=p<.5;
      return{g:R(44,20,236,112,'face',4,1,'line',1)+L(44,34,280,34,'red',1.5,'5 4')+T(50,30,'the core can hold no more','start','red',11).replace(/^/,'')+P(plot(x=>128-94*B((x-44)/47),44,280))+C(X(s.i),128-94*B(s.i),6,'red','card')+T(40,84,'flux','end','ink',12)+T(162,148,'current')+T(272,118,`inductance ${fmt(p*100,2)}%`,'end',bad?'red':'ok',13),
        eq:bad?'<em>Saturated</em>':'Inductance at <em>'+fmt(p*100,2)+'%</em>',no:bad?'More current adds hardly any flux, so the inductance collapses.':'',ok:bad?'':'Flux still follows the current.',say:[['E6D12','Inductor saturation comes from <b>operation at excessive magnetic flux</b>. Too much current drives it there, not too high a frequency.']]};
    }
    if(s.tab==='lam'){
      const n=s.lay,loss=1/n/n,h=92/n;let g='';for(let i=0;i<n;i++){const y=20+i*h;g+=R(40,y,110,Math.max(2,h-2),'tint',1,1,'mute',1.2);if(h>6)g+=`<ellipse cx="95" cy="${y+h/2-1}" rx="46" ry="${Math.max(1.5,h/2-5)}" style="fill:none;stroke:var(--red);stroke-width:${Math.max(1,4*Math.sqrt(loss)).toFixed(1)}"/>`}
      return{g:g+T(95,130,`${n} layer${n>1?'s':''}, end view`)+T(180,40,'eddy current loss','start','mute',12)+R(180,48,104,18,'face',3,1,'line',1)+R(180,48,104*loss,18,'red',3)+T(180,86,fmt(loss*100,2)+'%','start','red',18),
        eq:n>1?`Loss down to <em>${fmt(loss*100,2)}%</em>`:'One solid block: <em>full loss</em>',say:[['E6D04','Cores are built from thin, insulated layers <b>to reduce power loss from eddy currents in the core</b>. Each layer leaves only a small loop for the current to circle in.'],['','It isn\'t cheaper or easier to build.']]};
    }
    if(s.tab==='tc'){
      const d=s.t-25,fe=d*.8,pi=d*.0095,row=(y,n,v,cl)=>T(110,y+14,n,'end','ink',13)+R(116,y,130,20,'face',3,1,'line',1)+R(116,y,Math.max(1,130*v/50),20,cl,3)+T(252,y+15,fmt(v,2)+'%','start',cl,13);
      return{g:T(181,24,'change in permeability','middle','mute',12)+row(34,'Ferrite',fe,'red')+row(74,'Powdered iron',pi,'ok')+T(150,122,'example materials, starting from 25 °C'),
        eq:'Powdered iron <em>holds steady</em>',say:[['E6D08','<b>Powdered iron</b> has the highest temperature stability of its magnetic characteristics. Pick it for tuned circuits that must not drift.'],['','Ferrite wins on turns, powdered iron wins on stability.']]};
    }
    if(s.tab==='sh'){
      const tor=s.k==='tor';let g='';
      if(tor){g+=C(90,72,34,'none','mute',16)+C(90,72,34,'none','blue',2.5);for(let a=0;a<14;a++){const q=a/14*2*Math.PI;g+=L(90+24*Math.cos(q),72+24*Math.sin(q),90+45*Math.cos(q),72+45*Math.sin(q),'ink',2)}}
      else{g+=R(72,40,36,64,'mute',2,.6);for(let i=0;i<7;i++)g+=L(68,46+i*9,112,42+i*9,'ink',2);[24,42,62].forEach((r,i)=>{g+=P(`M96 40 C${96+r} ${10-i*2} ${112+r*1.35} 40 ${112+r*1.35} 72 C${112+r*1.35} 104 ${96+r} ${134+i*2} 96 104 M84 40 C${84-r} ${10-i*2} ${68-r} 40 ${68-r} 72 C${68-r} 104 ${84-r} ${134+i*2} 84 104`,'blue',1.8)})}
      g+=R(222,48,28,48,'tint',2,1,'ink',1.5);for(let i=0;i<5;i++)g+=L(218,56+i*8,254,53+i*8,'ink',2);
      return{g:g+T(236,114,'another coil')+T(236,38,tor?'undisturbed':'picks it up','middle',tor?'ok':'red',13)+T(90,146,tor?'field stays in the ring':'field spreads around','middle','blue',12),
        eq:tor?'Field <em>stays home</em>':'Field <em>leaks</em>',say:[['E6D10','The advantage of a toroid over a solenoid: <b>toroidal cores confine most of the magnetic field within the core material</b>. Neighboring parts don\'t feel it, so there is less need for shielding.']]};
    }
    const b=s.bead;
    return{g:P('M56 44 V92 L108 68 Z','ink',2.5,'','card')+L(16,68,56,68,'ink',2.5)+L(108,68,150,68,'ink',2.5)+T(76,73,'HF','middle','ink',12)+(b?R(28,60,18,16,'mute',3)+R(120,60,18,16,'mute',3)+T(82,116,'a bead at the input and the output','middle','ink',11):T(82,116,'transistor HF amplifier','middle','mute',11))+R(168,24,116,84,'face',3,1,'line',1)+P(plot(x=>66-26*Math.sin((x-168)*.11)-(b?0:9*Math.sin((x-168)*1.7)),168,284,500),b?'ok':'red',1.8)+T(226,126,b?'clean output':'VHF oscillation on top','middle',b?'ok':'red',12),
      eq:b?'Parasitic <em>gone</em>':'Parasitic <em>oscillation</em>',say:[['E6D09','<b>Ferrite beads</b> at the input and output terminals of a transistor HF amplifier work as VHF and UHF parasitic suppressors. HF slips through; the higher frequencies are soaked up.']]};
  }});
};
