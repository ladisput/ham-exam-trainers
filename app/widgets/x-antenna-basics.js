/* x-antenna-basics: gain vs. an isotropic radiator, efficiency from two resistances, a ground-mounted vertical's radials and soil,
   a dipole's height (feed impedance and ground reflection), and the first Fresnel zone.
   presets: tab iso|eff|rad|hgt|fr, g dBi, Rr, Rl ohms, n radials, soil poor|avg|good, h wavelengths, b GHz, km */
WIDGETS['x-antenna-basics']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res}=XG,rad=Math.PI/180;
  const Q=(f,a,b,n=160)=>{let s=0,h=(b-a)/n;for(let i=0;i<n;i++)s+=f(a+(i+.5)*h);return s*h},Ci=x=>.5772157+Math.log(x)+Q(t=>(Math.cos(t)-1)/t,0,x,60+Math.ceil(x*8));
  const Rd=h=>{const d=2*h,q=Math.hypot(d,.5),p=2*Math.PI;return 73.1-30*(2*Ci(p*d)-Ci(p*(q+.5))-Ci(p*(q-.5)))},curve=Array.from({length:61},(_,i)=>{const h=.05+i*.0325;return[h,Rd(h)]});
  lab(el,c,{title:'Where does the power go?',lead:'An antenna can only aim the power it is given, or waste it. Slide the gain, the losses and the ground.',
  tabs:{iso:'Gain',eff:'Efficiency',rad:'Radials',hgt:'Height',fr:'Fresnel zone'},D:{g:9,Rr:36,Rl:12,n:4,soil:'avg',h:.5,b:2.4,km:10},h:s=>({iso:190,eff:130,rad:176,hgt:190,fr:150})[s.tab],
  ui:[{k:'g',t:'Antenna gain',min:0,max:12,step:.5,tab:'iso',u:v=>v===0?'0 dBi (isotropic)':fmt(v,3)+' dBi'},{k:'Rr',t:'Radiation resistance',min:1,max:100,tab:'eff',u:v=>v+' Ω'},{k:'Rl',t:'Loss resistance',min:0,max:100,tab:'eff',u:v=>v+' Ω'},
    {k:'n',t:'Ground radials',min:0,max:60,tab:'rad',u:v=>v},{k:'soil',opts:{poor:'Rocky, dry soil',avg:'Average soil',good:'Wet, conductive soil'},tab:'rad'},{k:'h',t:'Antenna height',min:.05,max:2,step:.05,tab:'hgt',u:v=>fmt(v,3)+' wavelength'},
    {k:'b',opts:{'0.9':'900 MHz','2.4':'2.4 GHz','3.4':'3.4 GHz','5.8':'5.8 GHz'},tab:'fr'},{k:'km',t:'Path length',min:1,max:20,tab:'fr',u:v=>v+' km'}],
  draw(s){
    if(s.tab==='iso'){
      const G=10**(s.g/10),cx=s.g>3?104:120,cy=92,k=25,rr=t=>k*Math.sqrt(G*((1+Math.cos(t))/2)**(G-1));let d='';for(let i=0;i<=180;i++){const t=(i*2-180)*rad,r=rr(t);d+=(i?'L':'M')+(cx+r*Math.cos(t)).toFixed(1)+' '+(cy-r*Math.sin(t)).toFixed(1)}
      return{g:P(d+'Z','red',2.5,'','badbg')+`<circle cx="${cx}" cy="${cy}" r="${k}" style="fill:none;stroke:var(--blue);stroke-width:2;stroke-dasharray:5 3"/>`+C(cx,cy,3,'ink')+T(16,20,'dashed: isotropic, 0 dBi','start','blue',12)+T(16,36,'red: this antenna','start','red',12)+T(16,166,'power in: 100 W each','start','ink',12)+T(16,182,'power radiated: 100 W each','start','ok',12),alt:'Pattern of an antenna against an isotropic radiator',
        eq:{_:`${fmt(s.g,3)} dBi: ${fmt(G,3)} times as strong straight ahead`,E9B07:'Total radiated power: <em>the same</em>',E9A01:'Isotropic: <em>equal in all directions</em>'},say:[
        ['E9A01','The dashed ball is an isotropic radiator: <b>a hypothetical, lossless antenna having equal radiation intensity in all directions, used as a reference for antenna gain</b>. Nobody can build one. The i in dBi is for isotropic.'],
        ['E9B07','Give both 100 W and both radiate 100 W: <b>they are the same</b>. Gain only squeezes the power into one direction by taking it from the others, like a lamp with a reflector.']]};
    }
    if(s.tab==='eff'){
      const t=s.Rr+s.Rl,e=s.Rr/t,w=260;return{g:R(20,34,w*e,40,'red')+R(20+w*e,34,w*(1-e),40,'mute',0,.6)+T(20,24,`radiated ${fmt(100*e,3)} W`,'start','red',13)+T(280,24,`heat ${fmt(100*(1-e),3)} W`,'end','mute',13)+T(20,94,`radiation ${s.Rr} Ω`,'start','ink',12)+T(280,94,`loss ${s.Rl} Ω`,'end','ink',12)+T(150,118,'100 W delivered to the antenna'),alt:'Power split between radiation and heat',
        eq:`${s.Rr} / (${s.Rr} + ${s.Rl}) = <em>${fmt(100*e,3)}%</em>`,say:[['E9A09','Antenna efficiency is <b>radiation resistance divided by total resistance</b>. Total means radiation plus loss, so it can never come out above 100%.'],['','Both resistances carry the same current, so the power splits in the ratio of the ohms.']]};
    }
    if(s.tab==='rad'){
      const k={poor:2.2,avg:1,good:.45}[s.soil],lo=1+k*28/(1+s.n/6),e=36/(36+lo),cx=108,cy=104;
      let g=`<ellipse cx="${cx}" cy="${cy}" rx="96" ry="34" style="fill:#b48a5a;opacity:${{poor:.25,avg:.42,good:.65}[s.soil]}"/>`;for(let i=0;i<s.n;i++){const a=2*Math.PI*i/s.n;g+=L(cx,cy,cx+88*Math.cos(a),cy+30*Math.sin(a),'blue',s.n>30?.9:1.4)}
      g+=L(cx,cy,cx,20,'red',4)+C(cx,cy,4,'ink');const y=e*110;g+=R(236,20,28,110,'line',2)+R(236,130-y,28,y,'ok',2)+T(250,148,fmt(e*100,2)+'%','middle','ink',14)+T(250,164,'efficiency')+T(cx,160,s.n?`${s.n} radials on ${{poor:'poor',avg:'average',good:'conductive'}[s.soil]} soil`:'no radials: soil carries it all','middle','ink',12);
      return{g,alt:'Ground-mounted vertical with radials',eq:{_:`Ground loss about ${fmt(lo,2)} Ω, <em>${fmt(e*100,2)}%</em> efficient`,E9A11:'It comes down to the <em>soil</em>'},say:[
        ['E9A10','A quarter-wave vertical is half an antenna. The return current flows in the ground, so <b>installing a ground radial system</b> gives it copper to travel in instead of dirt.'],
        ['E9A11','What the current meets in the dirt depends on <b>soil conductivity</b>, and that determines the ground losses. Switch soils with no radials, then with 60: radials make the soil matter less.'],['','Loss ohms here are typical values for illustration.']]};
    }
    if(s.tab==='hgt'){
      const X=h=>44+(h-.05)*121,Y=r=>172-r*.92,r=Rd(s.h),gy=172,hy=0;let g=R(44,72,236,100,'face',3,1,'line',1)+L(44,Y(73),280,Y(73),'mute',1,'4 3')+P(curve.map(([h,v],i)=>(i?'L':'M')+X(h).toFixed(1)+' '+Y(v).toFixed(1)).join(''))+C(X(s.h),Y(r),6,'red','card')+[0,50,100].map(v=>T(40,Y(v)+4,v,'end')).join('')+T(278,Y(73)+13,'73 Ω in free space','end','mute',10)+[.5,1,1.5,2].map(h=>T(X(h),186,h+' λ')).join('');
      const y=50-Math.min(1.2,s.h)*30;g+=R(44,54,236,6,'#b48a5a',0,.5)+L(70,y,110,y,'red',3.5);const gx=92+(54-y)/.35,rx=Math.min(250,92+(y-4)/.35),bx=Math.min(262,gx+143);g+=A(92,y,rx,y-(rx-92)*.35,'red',1.6)+L(92,y,gx,54,'blue',1.6)+A(gx,54,bx,54-(bx-gx)*.35,'blue',1.6)+T(284,69,'ground reflection','end','blue',10);
      return{g,alt:'Dipole over ground: feed impedance against height',eq:{_:`${fmt(s.h,3)} λ up: <em>${fmt(r,3)} Ω</em>`,E9A05:'Direct plus reflected: <em>ground gain</em>'},say:[
        ['E9A04','<b>Antenna height</b> changes the feed point impedance, because the wave that bounces off the ground comes back and hits the antenna. Your feed line, tuner and power level cannot change what the antenna itself is.'],
        ['E9A05','Ground gain is <b>an increase in signal strength from ground reflections in the environment of the antenna</b>. Where the blue ray lands in step with the red one, they add. It has nothing to do with a ground wire.'],['','A half-wave dipole over perfect ground.']]};
    }
    const f=+s.b,r=8.656*Math.sqrt(s.km/f),y=r*1.9,bh=62;
    return{g:`<ellipse cx="150" cy="${bh}" rx="118" ry="${Math.max(2,y)}" style="fill:var(--blue);opacity:.2"/><ellipse cx="150" cy="${bh}" rx="118" ry="${Math.max(2,y)}" style="fill:none;stroke:var(--blue);stroke-width:1.5"/>`+L(32,bh,268,bh,'red',1.5,'5 3')+L(32,bh,32,126,'ink',3)+L(268,bh,268,126,'ink',3)+L(14,126,286,126,'#7a9a6a',4)+T(150,144,`widest point: ${fmt(2*r,2)} m across`,'middle','ink',12),alt:'First Fresnel zone',
      eq:{_:`${f<1?'900 MHz':f+' GHz'}: radius <em>${fmt(r,2)} m</em>`},say:[['E9A08',`The first Fresnel zone is the football of space a signal needs clear, not just the straight line. Higher frequency, smaller zone, so of these bands <b>5.8 GHz</b> has the smallest.`],['','Path length swells every band alike. For the exam, look for the highest frequency.']]};
  }});
};
