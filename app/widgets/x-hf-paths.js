/* x-hf-paths: MUF and absorption over 24 hours against a band, hop length from takeoff angle (to scale), long path vs. short path, ground-wave range vs. frequency.
   presets: tab muf|ang|lp|gw, hr 0-23, b meters, e degrees, d miles (short path), f MHz */
WIDGETS['x-hf-paths']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,rad=Math.PI/180,clk=v=>{const h=Math.floor(v)%24;return(h%12||12)+(h<12?' am':' pm')},F={160:1.9,80:3.7,40:7.1,20:14.1,15:21.1,10:28.3};
  const muf=h=>{const x=(h-14+24)%24,d=x>12?24-x:x;return 9.2+16*Math.exp(-d*d/26)},luf=h=>h<5.5||h>18.5?1.5:1.5+4.6*Math.sin(Math.PI*(h-5.5)/13)**.7;
  const near=(h,k)=>['160','80','40','20','15','10'].filter(b=>F[b]<=muf(h)*.98&&F[b]>=luf(h));
  lab(el,c,{title:'Pick the band for the hour',lead:'The path is open while your band sits between the two curves. Move the clock and watch bands open and close.',
  tabs:{muf:'Hour and band',ang:'Takeoff angle',lp:'Long path',gw:'Ground wave'},D:{hr:14,b:20,e:10,d:7000,f:7},h:s=>s.tab==='muf'?196:s.tab==='ang'?130:s.tab==='gw'?160:190,
  ui:[{k:'hr',t:'Time on the path',min:0,max:23,tab:'muf',u:clk},{k:'b',opts:{160:'160 m',80:'80 m',40:'40 m',20:'20 m',15:'15 m',10:'10 m'},tab:'muf|lp'},{k:'e',t:'Elevation angle',min:1,max:60,tab:'ang',u:v=>v+'°'},{k:'d',t:'Short path to the other station',min:2000,max:12000,step:100,tab:'lp',u:v=>v.toLocaleString('en-US')+' miles'},{k:'f',t:'Frequency',min:1.8,max:30,log:1,tab:'gw',u:v=>fmt(v,3)+' MHz'}],
  draw(s){
    if(s.tab==='muf'){
      const X=h=>44+h*10,Y=f=>160-140*Math.log(f/1.2)/Math.log(28),f=F[s.b],hi=f>muf(s.hr)*.98,lo=f<luf(s.hr),dark=s.hr<6||s.hr>=19,ok=!hi&&!lo,op=near(s.hr);
      const up=plot(x=>Y(muf((x-44)/10)),44,284),dn=plot(x=>Y(luf((x-44)/10)),284,44).replace('M','L');
      let g=R(44,16,60,144,'ink',0,.13)+R(234,16,50,144,'ink',0,.13)+P(up+dn+'Z','none',0,'','okbg')+P(up,'red')+P(plot(x=>Y(luf((x-44)/10)),44,284),'blue');
      g+=T(142,30,'MUF','middle','red',12)+T(164,154,'absorbed by day','middle','blue',11)+T(74,32,'night')+T(262,32,'night');
      [160,80,40,20,15,10].forEach(b=>g+=L(44,Y(F[b]),284,Y(F[b]),+s.b===b?'ink':'line',+s.b===b?2:1,+s.b===b?'':'2 4')+T(40,Y(F[b])+4,b+' m','end',+s.b===b?'ink':'mute',+s.b===b?12:10));
      g+=L(X(s.hr),16,X(s.hr),160,'red',1.2,'3 3')+C(X(s.hr),Y(f),6.5,ok?'ok':'red','card')+[0,6,12,18].map(h=>T(X(h),175,['12 am','6 am','noon','6 pm'][h/6])).join('')+T(164,191,'a typical path (illustration)');
      return{g,alt:`${s.b} meters at ${clk(s.hr)}`,eq:{_:`${s.b} m at ${clk(s.hr)}: <em>${ok?'open':'closed'}</em>`,E3C11:'VOACAP models <em>HF propagation</em>',E3B05:'160 m: <em>darkness all the way</em>'},ok:ok?`Open now: ${op.join(', ')} m.`:'',no:ok?'':hi?`${fmt(f,3)} MHz is above the MUF, so it goes out to space. Open now: ${op.join(', ')} m.`:`Sunlight absorbs it on the way through. Open now: ${op.join(', ')} m.`,say:[
        ['E3A06','As darkness falls the MUF drops below your frequency. To keep the contact going, <b>switch to a lower frequency HF band</b>, one that is under the curve again.'],
        ['E3B05','160 meters is swallowed by the sunlit lower ionosphere. It goes far only over <b>a path entirely in darkness</b>. Slide to noon and it is gone.'],
        ['E3C11','This chart is the kind of answer <b>VOACAP</b> gives: it is software that models <b>HF propagation</b>, hour by hour and band by band, for a path you name.']]};
    }
    if(s.tab==='ang'){
      const Re=6371,h=300,hop=e=>{const a=e*rad;return Re*(Math.acos(Re*Math.cos(a)/(Re+h))-a)*2},D=hop(s.e),k=.0685,cx=150,R0=Re*k,cy=100+R0-19,th=D/2/Re,pt=(r,a)=>[cx+r*k*Math.sin(a),cy-r*k*Math.cos(a)],A0=.312;
      const arc=r=>{const p=pt(r,-A0),q=pt(r,A0);return`M${p[0]} ${p[1]} A${r*k} ${r*k} 0 0 1 ${q[0]} ${q[1]}`},a=pt(Re,-th),b=pt(Re+h,0),z=pt(Re,th);
      return{g:P(arc(Re),'ink',2.5)+P(arc(Re+h),'blue',5,'','none',.3)+L(...a,...b,'red',2.5)+A(...b,...z,'red',2.5)+C(...a,4.5,'ink')+C(...z,4.5,'ink')+T(150,44,'ionosphere, about 190 miles up','middle','blue')+T(150,122,'Earth, drawn to scale'),alt:'One hop',eq:`${s.e}° takeoff: one hop covers <em>${(Math.round(D/1.609/10)*10).toLocaleString('en-US')} miles</em>`,say:[
        ['E3B07','Lower the angle and <b>the distance covered by each hop increases</b>. The signal meets the ionosphere farther out, so it lands farther out. Fewer hops for the same trip means less loss.'],['','The angle is the antenna\'s doing. It does not change the critical frequency; that belongs to the ionosphere.']]};
    }
    if(s.tab==='lp'){
      const cx=92,cy=94,r=62,h=s.d/24900*Math.PI,LP=24900-s.d,good=+s.b===40||+s.b===20,pt=(rr,a)=>[cx+rr*Math.sin(a),cy-rr*Math.cos(a)],p=pt(r,-h),q=pt(r,h),o=[pt(r+12,-h),pt(r+12,h)];
      let g=C(cx,cy,r,'tint','ink',1.5)+T(cx,cy+4,'Earth','middle','ink',12)+P(`M${o[0].join(' ')} A${r+12} ${r+12} 0 ${h>Math.PI/2?1:0} 1 ${o[1].join(' ')}`,'blue',3)+P(`M${o[0].join(' ')} A${r+12} ${r+12} 0 ${h>Math.PI/2?0:1} 0 ${o[1].join(' ')}`,'red',3)+C(...p,5,'ink','card')+C(...q,5,'ink','card');
      g+=T(180,48,'short path','start','blue',13)+T(180,64,s.d.toLocaleString('en-US')+' miles','start','ink',12)+T(180,96,'long path','start','red',13)+T(180,112,LP.toLocaleString('en-US')+' miles','start','ink',12)+T(180,146,'most often on','start')+T(180,162,'40 m and 20 m','start','ok',13);
      return{g,alt:'Short and long path round the Earth',eq:good?`${s.b} m: <em>a long-path band</em>`:`${s.b} m: long path is less common`,ok:good?'Turn the beam around and try the long way.':'',no:good?'':+s.b>40?'Low bands need darkness the whole way, and the long way round is rarely all dark.':'High bands need a high MUF the whole way, and the long way round usually crosses night.',say:[
        ['E3B06','Long path goes the other way round the Earth. It is most frequent on <b>40 meters and 20 meters</b>: high enough to escape daytime absorption, low enough to stay under the MUF at night.'],['','Short path plus long path is always the whole way round, about 24,900 miles.']]};
    }
    const rg=f=>150/Math.pow(f,.85),X=f=>44+236*Math.log(f/1.8)/Math.log(30/1.8),Y=v=>126-1.15*v;
    return{g:R(44,16,236,110,'face',3,1,'line',1)+P(plot(x=>Y(rg(1.8*Math.pow(30/1.8,(x-44)/236))),44,280))+L(X(s.f),Y(rg(s.f)),X(s.f),126,'red',1.5,'3 3')+C(X(s.f),Y(rg(s.f)),6,'red','card')+[1.8,3.5,7,14,30].map(f=>T(X(f),141,f)).join('')+T(162,156,'MHz')+T(40,26,'far','end')+T(40,126,'near','end'),alt:'Ground wave range falls with frequency',eq:'Frequency up, ground-wave range <em>down</em>',say:[
      ['E3B08','The ground soaks up higher frequencies faster, so as frequency increases the maximum ground-wave range <b>decreases</b>. There is no peak along the way.'],['',`About ${fmt(rg(s.f),2)} miles here, as an illustration. Soil and salt water change the number, not the direction.`]]};
  }});
};
