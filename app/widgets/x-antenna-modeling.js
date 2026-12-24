/* x-antenna-modeling: a half-wave wire cut into segments (current steps, computed impedance), and a pattern worked out at a chosen distance from the antenna.
   presets: tab mom|far, n segments per half wavelength, d distance in wavelengths */
WIDGETS['x-antenna-modeling']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,rad=Math.PI/180,N=9;
  const pat=d=>{const o=[];for(let a=0;a<360;a+=3){let x=0,y=0;const px=d*Math.cos(a*rad),py=d*Math.sin(a*rad);for(let i=0;i<N;i++){const q=(i-(N-1)/2)*.5,r=Math.max(.25,Math.hypot(px,py-q)),k=2*Math.PI*r;x+=Math.cos(k)*d/r;y+=Math.sin(k)*d/r}o.push(Math.hypot(x,y))}const m=Math.max(...o);return o.map(v=>v/m)},ref=pat(4000);
  lab(el,c,{title:'Inside the modeling program',lead:'Antenna software chops the wire into pieces and adds up what each piece radiates. Change the number of pieces, then the distance you look from.',
  tabs:{mom:'Cut the wire',far:'Step back'},D:{n:6,d:2},h:s=>s.tab==='mom'?170:200,
  ui:[{k:'n',t:'Segments per half wavelength',min:2,max:40,tab:'mom',u:v=>v},{k:'d',t:'Distance from the antenna',min:2,max:300,log:1,tab:'far',u:v=>fmt(v,2)+' wavelengths'}],
  draw(s){
    if(s.tab==='mom'){
      const n=s.n,w=240/n,I=x=>Math.sin(Math.PI*(x-30)/240),ok=n>=10,z=73*(1+(n%2?1:-1)*2.6/(n*n)*(n<10?2.2:1));let g='';
      for(let i=0;i<n;i++){const x=30+i*w,h=88*I(x+w/2);g+=R(x,104-h,w,h,'blue',0,.35,'blue',1)+R(x+.6,112,Math.max(1,w-1.2),7,'ink')}
      g+=P(plot(x=>104-88*I(x),30,270),'red',2,'5 3')+T(30,136,'the wire, in segments','start','ink',12)+T(270,136,'red: true current','end','red',12)+T(150,160,`feed point impedance (illustration): ${ok?'about ':''}${fmt(z,3)} Ω`,'middle',ok?'ok':'red',13);
      return{g,alt:n+' segments',eq:{_:`${n} segments: <em>${ok?'good enough':'too coarse'}</em>`,E9B09:'<em>Method of Moments</em>'},ok:ok?'The steps follow the true current closely.':'',no:ok?'':'Fewer than 10 per half wavelength: do not trust the impedance.',say:[
        ['E9B10','Each blue block is flat on top. That is the principle: <b>a wire is modeled as a series of segments, each having a uniform value of current</b>. Current, not voltage.'],
        ['E9B09','The usual analysis for modeling antennas is the <b>Method of Moments</b>. NEC, the engine inside most antenna programs, works this way.'],
        ['E9B11','Below 10 segments per half wavelength the steps get so crude that <b>the computed feed point impedance may be incorrect</b>. The numbers shown illustrate the effect; a free-space dipole is about 73 Ω.']]};
    }
    const p=pat(s.d),err=Math.sqrt(p.reduce((q,v,i)=>q+(v-ref[i])**2,0)/p.length),far=s.d>=32,cx=110,cy=100,K=86,path=o=>o.map((v,i)=>(i?'L':'M')+(cx+K*v*Math.cos(i*3*rad)).toFixed(1)+' '+(cy-K*v*Math.sin(i*3*rad)).toFixed(1)).join('')+'Z';
    return{g:C(cx,cy,K,'face','line',1)+P(path(ref),'mute',1.8,'4 3')+P(path(p),'red')+L(cx,cy-7,cx,cy+7,'ink',4)+T(206,66,'red: shape','start','red',12)+T(206,82,'at this distance','start','red',12)+T(206,110,'dashed: final','start','mute',12)+T(206,126,'shape','start','mute',12)+T(206,160,far?'far field':'too close','start',far?'ok':'red',14),alt:'Pattern shape at a distance',
      eq:far?'<em>Far field</em>: the shape has settled':'Still changing shape',ok:far?'Go farther and nothing changes but strength.':'',no:far?'':'Move away and watch the red line shift.',say:[
      ['E9B08','The far field is <b>the region where the shape of the radiation pattern no longer varies with distance</b>. The signal still gets weaker out there, but the lobes stay put.'],['','This is an array 4 wavelengths long. Up close, its near and far ends are at different distances from you, so the parts do not add up the same way.']]};
  }});
};
