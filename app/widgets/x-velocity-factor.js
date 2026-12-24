/* x-velocity-factor: two pulses racing in air and in cable, physical length for an electrical length, line types compared, a microstrip cross-section.
   presets: tab race|len|cmp|ms, die air|foam|solid, t 0-100 %, f MHz, fr fraction of a wavelength, k lad|foam|solid, w trace width mm */
WIDGETS['x-velocity-factor']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,VF={air:1,foam:.82,solid:.66},NM={air:'air-insulated line',foam:'foam coax',solid:'solid plastic coax'};
  lab(el,c,{title:'Race a pulse down the line',lead:'Send a pulse through open air and another through the line, then change what the line is filled with.',
  tabs:{race:'Race',len:'Cut to length',cmp:'Compare lines',ms:'Microstrip'},D:{die:'solid',t:60,m:30,f:14.1,fr:.5,k:'foam',w:3},h:s=>s.tab==='cmp'?166:s.tab==='ms'?150:160,
  ui:[{k:'die',opts:{air:'Air',foam:'Foam',solid:'Solid plastic'},tab:'race|len'},{k:'t',t:'Time',min:0,max:100,step:2,tab:'race',u:(v,s)=>fmt(v/100*s.m/.2998,3)+' ns'},{k:'m',t:'Line length',min:5,max:100,step:5,tab:'race',u:v=>v+' m'},
    {k:'f',t:'Frequency',min:1.8,max:150,log:1,tab:'len',u:v=>fmt(v,4)+' MHz'},{k:'fr',opts:{'0.25':'1/4 wave','0.5':'1/2 wave'},tab:'len'},{k:'k',opts:{lad:'Parallel conductor',foam:'Foam coax',solid:'Solid coax'},tab:'cmp'},{k:'w',t:'Trace width',min:.5,max:6,step:.1,tab:'ms',u:v=>fmt(v,2)+' mm'}],
  draw(s){
    const v=VF[s.die];
    if(s.tab==='race'){
      const X=q=>24+q*250,a=s.t/100,b=a*v,pu=(x,y,k)=>P(plot(z=>y-26*Math.exp(-(((z-x)/7)**2)),24,274,250),k,2.5);
      return{g:T(24,22,'in a vacuum (air is nearly the same)','start','ink',12)+pu(X(a),62,'red')+L(274,34,274,64,'ink',2)+T(24,92,'in the '+NM[s.die],'start','ink',12)+R(24,122,250,10,{air:'card',foam:'tint',solid:'line'}[s.die],2,1,'mute')+pu(X(b),120,'blue')+L(274,98,274,132,'ink',2)+T(24,152,'start','start')+T(274,152,s.m+' m','end'),alt:'Two pulses racing',
        eq:{_:`${s.die==='air'?300:fmt(v*300,3)} / 300 = velocity factor <em>${v===1?'about 1':v}</em>`,E9F02:'It is the <em>insulation</em>',E9F03:'Slower inside, so <em>electrically longer</em>'},say:[
        ['E9F01','Velocity factor is <b>the velocity of a wave in the transmission line divided by the velocity of light in a vacuum</b>. Slower than light, so it is always below 1. If you multiplied, the number would be enormous.'],
        ['E9F02','Change the line length: both pulses keep the same ratio. Change the filling: the ratio moves. What matters is <b>the insulating dielectric material</b>.'],
        ['E9F03',`<b>Electromagnetic waves move more slowly in a coaxial cable than in air</b>, so more wavelengths fit in the same piece. ${s.m} m of this line acts like ${fmt(s.m/v,3)} m electrically.`]]};
    }
    if(s.tab==='len'){
      const full=300/s.f*s.fr,ph=full*v,n={'0.25':'1/4','0.5':'1/2'}[s.fr],w=250*v;
      return{g:T(24,24,`${n} wavelength in air: ${fmt(full,3)} m`,'start','ink',12)+L(24,40,274,40,'mute',5)+T(24,78,`${n} wavelength of ${NM[s.die]}: ${fmt(ph,3)} m`,'start','blue',12)+L(24,94,24+w,94,'blue',9)+(v<1?L(24+w,82,24+w,108,'red',2)+T(Math.min(274,24+w),124,'cut here','middle','red',12):T(274,124,'full length','end','ok',12))+T(150,150,'physical length = velocity factor x length in air'),alt:'Cutting a line to electrical length',
        eq:`300 / ${fmt(s.f,4)} x ${n}${v<1?' x '+v:''} = <em>${fmt(ph,3)} meters</em>`,say:[['E9F06',`A half wave in meters is 150 / f. 150 / 14.10 = <b>10.6 meters</b>. Air-insulated line has a velocity factor of about 1, so there is nothing more to multiply by.`],['','Now switch to solid plastic: the 7.0 meters among the answers is what you would get for coax.']]};
    }
    if(s.tab==='cmp'){
      const D={lad:[.08,.95,.97],foam:[.45,.82,.6],solid:[.62,.66,.92]},K=[['loss per 100 ft at 14 MHz',0,v=>fmt(v,2)+' dB',.7],['velocity factor',1,v=>fmt(v,2),1]];let g='';const ks=['lad','foam','solid'],nm=['parallel','foam coax','solid coax'];
      K.forEach(([t,j,u,mx],r)=>{const Y=14+r*54;g+=T(16,Y,t,'start','ink',12);ks.forEach((k,i)=>{const y=Y+5+i*13,W=130*D[k][j]/mx;g+=T(84,y+10,nm[i],'end',s.k===k?'ink':'mute',11)+R(90,y,W,11,s.k===k?(j?'blue':'red'):'line',2)+T(95+W,y+10,u(D[k][j]),'start',s.k===k?'ink':'mute',11)})});
      g+=T(16,122,'safe operating voltage, same size coax','start','ink',12);[['foam','lower'],['solid','higher']].forEach(([k,t],i)=>g+=T(84,137+i*14,k+' coax','end',s.k===k?'ink':'mute',11)+R(90,127+i*14,i?130:86,11,s.k===k?'ok':'line',2)+T(i?226:182,137+i*14,t,'start',s.k===k?'ink':'mute',11));
      return{g,alt:'Line types compared',eq:{lad:'Parallel conductor: <em>lower loss</em>',foam:'Foam: <em>faster, lower loss, less voltage</em>',solid:'Solid plastic: slower, lossier, tougher'}[s.k],say:[
        ['E9F07','Parallel conductor line is mostly air, and air wastes almost nothing. Compared with plastic-dielectric coax it has <b>lower loss</b>, and a <i>higher</i> velocity factor.'],
        ['E9F08','Foam is plastic full of air bubbles. That gives it <b>lower safe maximum operating voltage</b>, <b>lower loss per unit of length</b> and <b>higher velocity factor</b>. All these choices are correct.'],['','Typical values for lines of similar size.']]};
    }
    const h=1.6,er=4.4,u=s.w/h,ee=(er+1)/2+(er-1)/2/Math.sqrt(1+12/u),z=u<=1?60/Math.sqrt(ee)*Math.log(8/u+u/4):120*Math.PI/Math.sqrt(ee)/(u+1.393+.667*Math.log(u+1.444)),W=s.w*14;
    let g=R(30,62,240,36,'ok',0,.25)+R(30,98,240,7,'amber',0)+R(150-W/2,54,W,8,'amber',1);for(let i=-2;i<=2;i++)g+=L(150+i*W*.2,63,150+i*W*.28,97,'red',1.2);g+=T(150,44,'printed conductor','middle','ink',12)+T(36,84,'circuit board','start','ink',11)+T(150,122,'ground plane','middle','ink',12)+T(150,142,`${fmt(z,3)} Ω, the same all along the trace`,'middle','blue',13);
    return{g,alt:'Microstrip cross-section',eq:`${fmt(s.w,2)} mm wide: <em>${fmt(z,3)} Ω</em>`,say:[['E9F05','Microstrip is <b>precision printed circuit conductors above a ground plane that provide constant impedance interconnects at microwave frequencies</b>. No coax involved: the board itself is the line.'],['','The width sets the impedance. About 3 mm gives 50 ohms on this common 1.6 mm board.']]};
  }});
};
