/* x-eme-meteor: Earth-Moon-Earth geometry with station separation, Moon distance and libration; timed EME sequences; a meteor trail with frequency.
   presets: tab eme|seq|met, sep miles, md thousand miles to the Moon, wob, off = seconds the other clock is off, f MHz, t seconds after the meteor */
WIDGETS['x-eme-meteor']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,rad=Math.PI/180;
  lab(el,c,{title:'Bounce it off something in the sky',lead:'Move the stations apart until one loses sight of the Moon. Then try a meteor.',
  tabs:{eme:'Moon path',seq:'Taking turns',met:'Meteor trail'},D:{sep:6000,md:239,wob:false,off:0,f:50,t:0},h:s=>s.tab==='seq'?150:206,
  ui:[{k:'sep',t:'Stations apart, along the ground',min:500,max:12400,step:100,tab:'eme',u:v=>v.toLocaleString('en-US')+' miles'},{k:'md',t:'Distance to the Moon',min:225,max:252,tab:'eme',u:v=>v+',000 miles'+(v<=227?' (perigee)':v>=251?' (apogee)':'')},{k:'wob',tog:'Moon wobbles (libration)',tab:'eme'},
    {k:'off',t:'Their clock is off by',min:0,max:60,step:5,tab:'seq',u:v=>v+' s'},
    {k:'f',t:'Frequency',min:1.8,max:450,log:1,tab:'met',u:v=>fmt(v,3)+' MHz'},{k:'t',t:'Time after the meteor',min:0,max:3,step:.1,tab:'met',u:v=>fmt(v,2)+' s'}],
  draw(s){
    if(s.tab==='eme'){
      const h=s.sep/2/3959,see=s.sep/2<=6170,ex=58,ey=78,r=40,mx=218+(s.md-225)*1.9,my=78,pa=[ex+r*Math.cos(h),ey-r*Math.sin(h)],pb=[ex+r*Math.cos(h),ey+r*Math.sin(h)];
      let g=C(ex,ey,r,'tint','blue')+T(ex-4,ey+4,'Earth','middle','ink',12)+C(mx,my,13,'line','mute')+T(Math.min(mx,262),my+30,'Moon','middle','ink',12);
      [pa,pb].forEach(q=>g+=L(q[0],q[1],mx-12,my,see?'red':'mute',2,see?'':'3 4')+C(q[0],q[1],5,see?'red':'ink','card'));
      g+=T(170,20,'(not to scale)','middle','mute',10);
      const lvl=s.wob?x=>172-(16+11*Math.sin(x*.9)*Math.sin(x*.37+1)+7*Math.sin(x*1.7+2)):()=>172-20;
      g+=R(80,142,206,40,'face',3,1,'line',1)+(see?P(plot(x=>Math.max(145,Math.min(180,lvl(x))),80,286,200),'red',2):'')+T(74,166,'echo','end','ink',12)+T(183,198,see?(s.wob?'fluttery, irregular':'steady'):'no echo','middle');
      const db=40*Math.log10(s.md/225.7);
      return{g,alt:'Two stations on Earth and the Moon',eq:{_:see?'Both can see the Moon: <em>path open</em>':'One station has lost the Moon',E3A02:'Fading: <em>fluttery and irregular</em>',E3A03:db<.1?'Perigee: <em>least path loss</em>':`${fmt(db,2)} dB more loss than at perigee`,E3A01:'Up to about <em>12,000 miles</em>'},
        no:see?'':'Past about 12,000 miles the Moon is below the horizon for one of them.',say:[
        ['E3A01','The only limit is that <b>the Moon is visible by both stations</b>. That works out to about <b>12,000 miles</b>, nearly halfway round the Earth. Perigee and apogee barely change it.'],
        ['E3A03',`The signal makes the trip twice, so distance costs double. <b>When the Moon is at perigee</b> (closest) the loss is least; apogee costs about 2 dB more. ${db<.1?'You are there now.':`Right now: ${fmt(db,2)} dB more.`}`],
        s.wob?['E3A02','The Moon rocks slightly, so the many little reflections off its rough face keep adding and cancelling. The result is <b>fluttery, irregular fading</b>.']:['','Turn on the wobble and watch the echo.']]};
    }
    if(s.tab==='seq'){
      const X=t=>50+t*236/240;let g='',ov=Math.min(s.off,60);
      for(let i=0;i<4;i++){g+=L(X(i*60),18,X(i*60),112,'line',1);const a=i%2===0;if(a)g+=R(X(i*60),26,59,26,'red',2);else{const x=X(i*60+s.off);g+=R(x,72,Math.min(59,286-x),26,'blue',2)}}
      g+=L(286,18,286,112,'line',1)+T(44,43,'You','end','red',12)+T(44,89,'Them','end','blue',12);
      if(ov>0)g+=R(X(120),20,ov*236/240,84,'amber',0,.35);
      [0,1,2,3,4].forEach(i=>g+=T(X(i*60),126,i+' min',i===4?'end':'middle'));g+=T(168,144,ov?'yellow: both sending, nobody hears':'one sends while the other listens','middle',ov?'red':'mute',11);
      return{g,eq:ov?`${ov} s of every turn is lost`:'<em>Synchronized</em>: every turn is heard',ok:ov?'':'The clocks agree, so there is always a listener.',no:ov?'You are both sending at once.':'',say:[
        ['E2D06','Echoes are too weak to call and hope. EME stations use <b>time-synchronous transmissions alternating between stations</b>: fixed periods by the clock, one sends, the other listens.'],['',ov?'Slide the clock error back to zero.':'Give their clock an error and watch the turns collide.']]};
    }
    const good=s.f>=28&&s.f<=148,tau=.7*Math.pow(50/s.f,2),lv=s.f<28?0:Math.exp(-s.t/Math.max(.02,tau))*Math.min(1,Math.pow(148/s.f,2)),on=lv>.12;
    const Y=k=>132-k*.32,bands=[['F2',300],['F1',200],['E',110],['D',75]];
    let g=R(14,132,272,8,'#7a9a6a',0,.5);bands.forEach(([n,k])=>g+=R(44,Y(k)-5,242,10,n==='E'?'amber':'blue',2,n==='E'?.35:.1)+T(40,Y(k)+4,n,'end',n==='E'?'red':'mute',12));
    g+=A(238,12,188,Y(128),'mute',1.5)+T(244,22,'meteor','start','ink')+L(188,Y(128),156,Y(95),'red',2+5*Math.max(.05,lv||.5*Math.exp(-s.t)));
    if(on)g+=L(60,130,172,Y(110),'red',2)+A(172,Y(110),278,130,'red',2);else g+=L(60,130,172,Y(110),'mute',1.5,'3 4');
    g+=C(60,132,4,'ink')+C(280,132,4,'ink');
    const lx=f=>30+240*Math.log(f/1.8)/Math.log(250);g+=R(30,158,240,10,'line',2)+R(lx(28),158,lx(148)-lx(28),10,'ok',0)+C(lx(s.f),163,6,'red','card')+[1.8,10,28,148,450].map(f=>T(lx(f),184,f)).join('')+T(150,200,'MHz; green is the meteor-scatter range');
    return{g,alt:'Meteor trail in the E region',eq:{_:good?`<em>${on?'Signal!':'The trail has faded'}</em> at ${fmt(s.f,3)} MHz`:s.f<28?'Too low for meteor scatter':'Too high: the echo is weak and brief',E3A08:'The trail forms in the <em>E region</em>'},ok:good&&on?'The trail reflects your signal.':'',no:good&&on?'':good?'Trails last seconds at most. Wait for the next one.':'',say:[
      ['E3A08','A meteor burns up about 60 miles high and leaves a line of ionized gas. That height is <b>the E region</b>.'],
      ['E3A09','<b>28 MHz to 148 MHz</b> suits meteor scatter best. Lower than that, normal skip and absorption take over; higher, the echo gets weaker and dies faster.'],
      ['','Slide time forward and watch the trail spread out and vanish. It goes sooner at higher frequencies.']]};
  }});
};
