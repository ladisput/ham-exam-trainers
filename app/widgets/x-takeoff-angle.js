/* x-takeoff-angle: elevation patterns of a horizontal antenna against height and ground slope, and of a vertical over soil or seawater.
   presets: tab hgt|slp|sea, h wavelengths, sl slope degrees, g soil|sea */
WIDGETS['x-takeoff-angle']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,rad=Math.PI/180,H=h=>e=>Math.abs(Math.sin(2*Math.PI*h*Math.sin(e)))*1,pk=h=>h<=.25?90:Math.asin(1/(4*h))/rad;
  const cs=(a,b)=>{const r=Math.hypot(a,b),t=Math.atan2(b,a)/2;return[Math.sqrt(r)*Math.cos(t),Math.sqrt(r)*Math.sin(t)]},V=(er,sg)=>e=>{const x=60*sg*21.4,S=Math.sin(e),K=Math.cos(e),[a,b]=cs(er-K*K,-x),n=[er*S-a,-x*S-b],d=[er*S+a,-x*S+b],m=d[0]*d[0]+d[1]*d[1],g=[(n[0]*d[0]+n[1]*d[1])/m,(n[1]*d[0]-n[0]*d[1])/m];return Math.hypot(1+g[0],g[1])/2*(K<.01?0:Math.cos(Math.PI/2*S)/K)},soil=V(13,.005),sea=V(81,5);
  lab(el,c,{title:'Aim low without moving the beam',lead:'Low angles go far. Height, a slope and salt water all push the signal down toward the horizon.',
  tabs:{hgt:'Height',slp:'Slope',sea:'Seawater'},D:{h:.5,sl:10,g:'soil'},h:178,
  ui:[{k:'h',t:'Height of the horizontal antenna',min:.25,max:2,step:.05,tab:'hgt|slp',u:v=>fmt(v,3)+' wavelength'},{k:'sl',t:'Slope of the ground',min:0,max:20,tab:'slp',u:v=>v+'°'},{k:'g',opts:{soil:'Over soil',sea:'Over seawater'},tab:'sea'}],
  draw(s){
    const half=(f,cx,cy,K,rot=0)=>{let d='';for(let a=0;a<=180;a+=1){const e=(a<=90?a:180-a)*rad,r=K*f(e),t=(a-rot)*rad;d+=(d?'L':'M')+(cx+r*Math.cos(t)).toFixed(1)+' '+(cy-r*Math.sin(t)).toFixed(1)}return d};
    if(s.tab==='sea'){
      const f=s.g==='sea'?sea:soil,cx=150,cy=136,K=122;let g=R(14,136,272,16,s.g==='sea'?'blue':'#b48a5a',0,.5)+P(half(s.g==='sea'?soil:sea,cx,cy,K),'mute',1.8,'4 3')+P(half(f,cx,cy,K),'red')+L(cx,cy,cx,cy-30,'ink',4)+[10,30].map(a=>L(cx,cy,cx+130*Math.cos(a*rad),cy-130*Math.sin(a*rad),'line',1)+T(cx+136*Math.cos(a*rad),cy-136*Math.sin(a*rad)+4,a+'°','start')).join('')+T(150,169,`dashed: the same antenna over ${s.g==='sea'?'soil':'seawater'}`);
      const e10=f(10*rad)/sea(10*rad);
      return{g,alt:'Vertical over '+(s.g==='sea'?'seawater':'soil'),eq:s.g==='sea'?'Low angles: <em>much stronger</em>':'Low angles: soaked up by the soil',say:[
        ['E9C11',`Seawater is a far better mirror than soil for a vertically polarized antenna, so <b>radiation at low angles increases</b>. At 10 degrees the sea is worth about ${fmt(20*Math.log10(sea(10*rad)/soil(10*rad)),2)} dB here.`],['','Worked out for a quarter-wave vertical on 20 meters. No new lobes appear; the same lobe fills in near the horizon.']]};
    }
    const p=pk(s.h),f=H(s.h);
    if(s.tab==='hgt'){
      const cx=150,cy=142,K=124;let g=R(14,142,272,10,'#b48a5a',0,.5)+P(`M${cx-K} ${cy} A${K} ${K} 0 0 1 ${cx+K} ${cy}`,'line',1)+P(half(f,cx,cy,K),'red')+L(cx,cy,cx+134*Math.cos(p*rad),cy-Math.min(134,134)*Math.sin(p*rad),'blue',1.6,'5 3')+C(cx,cy-s.h*22,4,'ink');
      g+=T(18,18,`lowest lobe: ${Math.round(p)}°`,'start','blue',14)+T(150,170,'side view; dot: the antenna');
      return{g,alt:'Elevation pattern',eq:`${fmt(s.h,3)} λ up: takeoff angle <em>${Math.round(p)}°</em>`,say:[['E9C13','Raise a horizontally polarized antenna and <b>the takeoff angle of the lowest elevation lobe decreases</b>. Extra lobes grow above it, but the lowest one keeps dropping, and that is the one for DX.'],['','Try 1/4, 1/2 and 1 wavelength: straight up, 30°, then about 14°.']]};
    }
    const cx=150,cy=100,sl=s.sl,t=Math.tan(sl*rad),dn=p-sl,K=88,x2=cx+96;let g=P(`M14 ${cy-136*t} L286 ${cy+136*t} L286 158 L14 158 Z`,'none',0,'','line')+L(14,cy-136*t,286,cy+136*t,'#b48a5a',3)+L(cx,cy,280,cy,'mute',1,'3 3');
    g+=P(half(f,cx,cy,K,sl),'red')+L(cx,cy,cx+120*Math.cos(dn*rad),cy-120*Math.sin(dn*rad),'blue',2,'5 3')+T(22,134,`downhill: ${Math.round(dn)}° above the horizon`,'start','blue',12)+T(22,150,`flat ground: ${Math.round(p)}°`,'start','ink',12)+T(150,173,'dotted: the horizon');
    return{g,alt:'Pattern over a slope',eq:`Downhill takeoff: ${Math.round(p)} - ${sl} = <em>${Math.round(dn)}°</em>`,say:[['E9C14','The pattern is built by the ground in front of the antenna, so it tilts with the slope. <b>The main lobe takeoff angle decreases in the downhill direction</b>, by about the angle of the slope.'],['','Uphill it is the reverse: the lobe is tipped up. Only the vertical angle shifts, not the horizontal beamwidth.']]};
  }});
};
