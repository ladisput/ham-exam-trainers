/* x-tep-es-chordal: transequatorial path on a globe, a month-by-hour sporadic-E map, and chordal hops against ground-bounce hops.
   presets: tab tep|es|hop, d miles, dir degrees to the geomagnetic equator, hr local hour, mo month 1-12, way multi|chord, n hops */
WIDGETS['x-tep-es-chordal']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,rad=Math.PI/180,clk=v=>{const h=Math.floor(v)%24;return(h%12||12)+(h<12?' am':' pm')},M=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const sea=m=>{const g=(a,w)=>{let d=Math.abs(m-a);d=Math.min(d,12-d);return Math.exp(-d*d/w)};return Math.min(1,g(6.4,2.6)+.42*g(12.4,1.1))},day=h=>h<5.5||h>20.5?.05:.05+.95*Math.sin(Math.PI*(h-5.5)/15)**.6;
  lab(el,c,{title:'Open the path',lead:'Each of these needs its own place, hour or season. Slide until the path opens.',
  tabs:{tep:'Across the equator',es:'Sporadic E',hop:'Chordal hop'},D:{d:2500,dir:90,hr:12,mo:3,way:'multi',n:3},h:s=>s.tab==='hop'?170:190,
  ui:[{k:'d',t:'Stations apart',min:500,max:7500,step:100,tab:'tep',u:v=>v.toLocaleString('en-US')+' miles'},{k:'dir',t:'Angle to the geomagnetic equator',min:0,max:90,step:5,tab:'tep',u:v=>v+'°'+(v===90?' (perpendicular)':v===0?' (along it)':'')},{k:'hr',t:'Local time',min:0,max:23,tab:'tep|es',u:clk},
    {k:'mo',t:'Month (northern hemisphere)',min:1,max:12,tab:'es',u:v=>M[v-1]},{k:'way',opts:{multi:'Multi-hop',chord:'Chordal hop'},tab:'hop'},{k:'n',t:'Refractions',min:2,max:4,tab:'hop',u:v=>v}],
  draw(s){
    if(s.tab==='tep'){
      const cx=92,cy=94,r=78,tilt=-10,a=(tilt-s.dir)*rad,q=r*Math.sin(s.d/2/3959),p1=[cx+q*Math.cos(a),cy+q*Math.sin(a)],p2=[cx-q*Math.cos(a),cy-q*Math.sin(a)],tm=s.hr>=14&&s.hr<=20,di=s.dir>=65,rg=s.d<=5000,sw=s.d>=2000&&s.d<=3000,big=s.d>=1800,ok=tm&&di&&rg&&big;
      const ex=r*Math.cos(tilt*rad),ey=r*Math.sin(tilt*rad);
      let g=C(cx,cy,r,'tint','blue',1.5)+L(cx-ex,cy-ey,cx+ex,cy+ey,'amber',2.5,'6 3')+L(p1[0],p1[1],p2[0],p2[1],ok?'red':'mute',ok?3.5:2,ok?'':'4 4')+C(...p1,5,'ink','card')+C(...p2,5,'ink','card');
      g+=T(92,187,'dashed: geomagnetic equator','middle','amber',11);
      [['Crosses it squarely',di],['Afternoon or evening',tm],['Within 5,000 miles',rg&&big]].forEach(([t,v],i)=>g+=T(188,52+i*34,v?'✓':'✗','start',v?'ok':'red',15)+T(204,52+i*34,t.split(' ').slice(0,t.startsWith('Within')?1:2).join(' '),'start','ink',12)+T(204,66+i*34,t.split(' ').slice(t.startsWith('Within')?1:2).join(' '),'start','ink',12));
      return{g,alt:'Transequatorial path',eq:{_:ok?(sw?'TEP: <em>most likely</em>':'TEP: <em>possible</em>'):'No TEP',E3B02:'Maximum: about <em>5,000 miles</em>',E3B03:'<em>Afternoon or early evening</em>'},ok:ok?`Open${sw?', right in the usual range':''}.`:'',no:ok?'':!di?'The path has to cross the geomagnetic equator, not run along it.':!tm?'Wrong time of day.':!big?'Too close together.':'Past the maximum range.',say:[
        ['E3B01','TEP is most likely <b>between points separated by 2,000 miles to 3,000 miles over a path perpendicular to the geomagnetic equator</b>: one station on each side, roughly north and south.'],
        ['E3B02','The usual distance is 2,000 to 3,000 miles, but the <b>approximate maximum range is 5,000 miles</b>. Two different questions, two different numbers.'],
        ['E3B03','The ionosphere on both sides of the equator is thickest in the <b>afternoon or early evening</b>, after a day of sun.']]};
    }
    if(s.tab==='es'){
      const X=m=>44+(m-1)*20,Y=h=>16+h*5.8;let g='';
      for(let m=1;m<=12;m++)for(let h=0;h<24;h+=2)g+=R(X(m),Y(h),20,11.8,'red',0,.04+.86*sea(m)*day(h+1));
      g+=R(44,16,240,139.2,'none',0,1,'line',1)+[0,6,12,18].map(h=>T(40,Y(h)+(h?4:9),['12 am','6 am','noon','6 pm'][h/6],'end','mute',10)).join('')+'JFMAMJJASOND'.split('').map((t,i)=>T(X(i+1)+10,168,t,'middle',i+1===s.mo?'red':'mute',i+1===s.mo?13:11)).join('')+C(X(s.mo)+10,Y(s.hr)+3,7,'card','ink',3)+T(164,186,'darker red: more likely (illustration)');
      const v=sea(s.mo)*day(s.hr);return{g,alt:'Sporadic E by month and hour',eq:{_:v>.6?'Sporadic E: <em>likely</em>':v>.2?'Sporadic E: a fair chance':'Sporadic E: unlikely',E3B09:'<em>Summer solstice</em> first, winter second',E3B11:'<em>Between sunrise and sunset</em>'},say:[
        ['E3B09','Season: <b>around the solstices, especially the summer solstice</b>. Look at the big patch in June and the small one in December. The equinoxes are the gaps.'],
        ['E3B11','Hour: <b>between sunrise and sunset</b>. The top and bottom of the chart, the night, stay pale.']]};
    }
    const n=s.n,ch=s.way==='chord',cx=150,cy=330,r=236,ri=282,A0=30*rad,pt=(rr,a)=>[cx+rr*Math.sin(a),cy-rr*Math.cos(a)],arc=(rr,a)=>{const p=pt(rr,-a),q=pt(rr,a);return`M${p[0]} ${p[1]} A${rr} ${rr} 0 0 1 ${q[0]} ${q[1]}`};
    let g=P(arc(r,A0*1.12),'ink',2.5)+P(arc(ri,A0*1.0),'blue',12,'','none',.18)+T(150,30,'ionosphere','middle','blue',12)+T(150,126,'Earth','middle','ink',12),pts=[pt(r,-A0*.95)],W=A0*1.9;
    if(ch)for(let i=0;i<n;i++)pts.push(pt(ri-3,-A0*.95+W*(.16+.68*i/(n-1))));else for(let i=0;i<n;i++){pts.push(pt(ri-3,-A0*.95+W*(i+.5)/n));if(i<n-1)pts.push(pt(r,-A0*.95+W*(i+1)/n))}
    pts.push(pt(r,A0*.95));pts.slice(1).forEach((q,i)=>g+=L(...pts[i],...q,'red',ch?3:Math.max(1,3.2-Math.floor((i+1)/2)*.6)));
    if(!ch)pts.forEach((q,i)=>{if(i&&i<pts.length-1&&i%2===0)g+=C(...q,6,'none','amber',2.5)});
    g+=C(...pts[0],5,'ink')+C(...pts[pts.length-1],5,'ink')+T(150,152,ch?'ground bounces: 0':`ground bounces: ${n-1}`,'middle',ch?'ok':'red',13);
    return{g,alt:ch?'Chordal hop':'Multi-hop',eq:ch?'<em>No ground bounce</em>, less loss':`${n-1} ground bounce${n>2?'s':''}, each one costs signal`,say:[
      ['E3B12','A chordal hop is <b>successive ionospheric refractions without an intermediate reflection from the ground</b>. The signal skips along the inside of the ionosphere.'],
      ['E3B10','The ground is a poor mirror, and each bounce means two more trips through the absorbing lower layers. So with chordal hops <b>the signal experiences less loss compared to multi-hop propagation, which uses Earth as a reflector</b>.']]};
  }});
};
