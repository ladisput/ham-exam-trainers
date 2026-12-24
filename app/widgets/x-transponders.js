/* x-transponders: an inverting linear transponder (tune the uplink, raise the power, let the satellite approach), passes and orbits, antenna polarization, store-and-forward.
   Example passband: up 145.900-146.000 MHz, down 435.800-435.900 MHz, local oscillator 581.800 MHz.
   presets: tab tp|orb|ant|sf, u kHz above 145.900, sb usb|lsb, e watts ERP, dop, sig a|b|c, o asc|desc|geo, t 0-100, r degrees, an lin|circ, p 0-100 */
WIDGETS['x-transponders']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,sat=(x,y,k=1)=>R(x-8,y-7,16,14,'card',2,1,'ink',2)+R(x-30,y-5,20,10,'tint',1,1,'ink',1.5)+R(x+10,y-5,20,10,'tint',1,1,'ink',1.5);
  const O=[[20,'A'],[72,'B']];
  lab(el,c,{title:'Work the bird',lead:'Tune your uplink and watch the downlink go the other way. Then turn up the power and see who suffers.',
  tabs:{tp:'Transponder',orb:'Orbits',ant:'Antenna',sf:'Store-and-forward'},D:{u:40,sb:'lsb',e:50,dop:false,sig:'b',o:'asc',t:35,r:60,an:'lin',p:0},h:s=>({tp:190,orb:176,ant:140,sf:140})[s.tab],
  ui:[{k:'u',t:'Your uplink',min:0,max:100,step:1,tab:'tp',u:v=>(145.9+v/1000).toFixed(3)+' MHz'},{k:'sb',opts:{lsb:'Send LSB',usb:'Send USB'},tab:'tp'},{k:'e',t:'Your ERP',min:10,max:2000,log:1,tab:'tp',u:v=>fmt(v,2)+' W'},{k:'dop',tog:'Satellite coming toward you',tab:'tp'},{k:'sig',opts:{a:'FM, CW',b:'SSB, SSTV',c:'PSK, packet'},tab:'tp'},
    {k:'o',opts:{asc:'Ascending',desc:'Descending',geo:'Geostationary'},tab:'orb'},{k:'t',t:'Time',min:0,max:100,step:1,tab:'orb',u:(v,s)=>s.o==='geo'?fmt(v*.24,2)+' hours':fmt(v*.15,2)+' minutes into the pass'},
    {k:'an',opts:{lin:'Linear antenna',circ:'Circular antenna'},tab:'ant'},{k:'r',t:'Signal\'s polarization has turned',min:0,max:180,step:5,tab:'ant',u:v=>v+'°'},
    {k:'p',t:'Satellite\'s trip',min:0,max:100,step:1,tab:'sf',u:v=>v<25?'over you':v<75?'over the ocean':'over your friend'}],
  draw(s){
    if(s.tab==='tp'){
      const x=k=>40+k*2.3,y1=66,y2=150,sh=Math.max(1,s.e/100),big=30*Math.min(1,.55+.45*Math.log10(Math.max(10,s.e)/10)/2.3),oth=26/sh,me=s.u,dn=100-me;
      let g=R(40,34,230,32,'tint',2,1,'line',1)+R(40,112,230,38,'tint',2,1,'line',1)+T(34,54,'up','end','red',13)+T(34,136,'down','end','blue',13);
      O.forEach(([k,n])=>{g+=L(x(k),y1,x(k),y1-20,'mute',4)+T(x(k)-6,y1-9,n,'end','mute',10)+L(x(k),y1,x(100-k),y2-38,'line',1)+L(x(100-k),y2,x(100-k),y2-Math.max(1,oth),'mute',4)});
      g+=L(x(me),y1,x(me),y1-28,'red',5)+L(x(me),y1,x(dn),y2-38,'amber',2,'4 3')+L(x(dn),y2,x(dn),y2-big,'blue',5);
      const up=s.sb;g+=T(155,14,`you: ${(145.9+me/1000).toFixed(3)} MHz ${up.toUpperCase()}`,'middle','red',13)+T(155,168,`heard: ${(435.8+dn/1000).toFixed(3)} MHz ${up==='lsb'?'USB':'LSB'}`,'middle','blue',13);
      g+=T(155,186,s.dop?'Doppler: up +3.4 kHz arrives as -3.4, down +10.2: net +6.8 kHz':`${{a:'FM and CW',b:'SSB and SSTV',c:'PSK and packet'}[s.sig]} pass straight through. A, B: other stations`,'middle','mute',10);
      return{g,alt:'Uplink and downlink passbands of an inverting transponder',eq:{_:`581.800 - ${(145.9+me/1000).toFixed(3)} = <em>${(435.8+dn/1000).toFixed(3)} MHz</em>`,E2A07:'<em>All of them</em> go through',E2A08:'Your signal is <em>eating the downlink</em>'},no:s.e>100?`Everyone else is down to ${fmt(100/sh,2)}% of the power they had.`:'',say:[
        ['E2A03','The satellite does not decode you. <b>The signal is mixed with a local oscillator signal and the difference product is transmitted</b>. Subtracting is what turns the band around.'],
        ['E2A02','Inverting does three things: the <b>signal position in the band is reversed</b>, <b>upper sideband on the uplink becomes lower sideband on the downlink, and vice versa</b>, and <b>Doppler shift is reduced because the uplink and downlink shifts are in opposite directions</b>. All these choices are correct.'],
        ['E2A08','All users share one downlink transmitter. Limit your ERP <b>to avoid reducing the downlink power to all other users</b>.'],
        ['E2A07','A linear transponder passes whatever you send: <b>FM and CW</b>, <b>SSB and SSTV</b>, <b>PSK and packet</b>. All these choices are correct.']]};
    }
    if(s.tab==='orb'){
      const geo=s.o==='geo',cx=94,cy=88,q=s.t/100;let g;
      if(geo){const a=q*2*Math.PI,px=cx+30*Math.cos(a),py=cy-30*Math.sin(a),sx=cx+74*Math.cos(a),sy=cy-74*Math.sin(a);g=C(cx,cy,74,'none','line',1.5)+C(cx,cy,30,'tint','ink')+L(px,py,sx,sy,'ok',1.5,'4 3')+C(px,py,4.5,'red')+C(sx,sy,6,'blue','card')+T(cx,cy+4,'Earth')+T(186,40,'seen from above','start')+T(186,56,'the North Pole','start')+T(192,112,'you','start','red',13)+T(192,130,'satellite','start','blue',13);}
      else{const up=s.o==='asc',k=up?q:1-q,sy=148-120*k,sx=76+36*k;g=C(cx,cy,66,'tint','ink')+P('M28 88 H160','line',1.5)+T(cx,14,'N','middle','ink',13)+T(cx,170,'S','middle','ink',13)+A(76,148,112,28,'line',2).replace(/^/,'')+(up?A(76,148,112,28,'blue',2):A(112,28,76,148,'blue',2))+C(sx,sy,7,'blue','card')+C(120,74,4,'red')+T(130,78,'you','start','red',12)+T(186,72,up?'south':'north','start','ink',14)+T(186,90,'to','start')+T(186,108,up?'north':'south','start','blue',14);}
      return{g,alt:'Satellite orbit',eq:geo?'It <em>stays put</em> in your sky':s.o==='asc'?'Ascending: <em>south to north</em>':'Descending: <em>north to south</em>',say:[
        geo?['E2A10','A <b>geostationary</b> satellite goes around once while the Earth turns once, so it appears to stay in one position.']:['E2A01','On an ascending pass the satellite travels <b>from south to north</b>: up the map. East and west are not part of the definition.'],
        ['E2A06','Keplerian elements are <b>parameters that define the orbit of a satellite</b>. Tracking software turns them into where to point and when.']]};
    }
    if(s.tab==='ant'){
      const circ=s.an==='circ',v=circ?.5:Math.cos(s.r*Math.PI/180)**2,a=s.r*Math.PI/180,m=Math.max(0,v);
      return{g:T(60,18,'arriving wave','middle','mute',12)+C(60,66,36,'none','line',1.5)+L(60-34*Math.sin(a),66+34*Math.cos(a),60+34*Math.sin(a),66-34*Math.cos(a),'red',4)+T(150,18,'your antenna','middle','mute',12)+C(150,66,36,'none','line',1.5)+(circ?P('M150 66 a6 6 0 0 1 10 6 a14 14 0 0 1 -24 -2 a20 20 0 0 1 34 -12 a26 26 0 0 1 4 24','blue',3.5):L(150,100,150,32,'blue',4))+T(238,18,'received','middle','mute',12)+R(222,30,32,74,'face',3,1,'line',1)+R(222,104-74*m,32,74*m,m<.12?'red':'ok',2)+T(238,124,m<.0001?'gone':`${fmt(10*Math.log10(m),2)} dB`,'middle',m<.12?'red':'ink',13),
        eq:circ?'<em>Steady</em> at any angle':m<.12?'<em>Deep fade</em>':'Fine, <em>for now</em>',ok:circ?'A steady 3 dB cost buys you no fades.':'',no:!circ&&m<.12?'The wave is crosswise to the antenna.':'',say:[
        ['E2A11','A spinning satellite and Faraday rotation both keep turning the polarization. <b>A circularly polarized antenna</b> receives it equally at every angle.'],['','Turn the slider with the linear antenna, then switch.']]};
    }
    const X=40+s.p*2.2,has=s.p>=25,got=s.p>=75;
    return{g:P('M0 124 Q150 96 300 124','ink',2,'','tint')+sat(X,34)+(has&&!got?R(X-8,48,16,11,'amber',1,1,'ink',1)+T(X,74,'holding 1 message','middle','ink',12).replace(/^/,''):'')+(s.p<25?A(48,98,X-2,46,'red'):got?A(X,46,250,98,'ok'):'')+T(40,136,'you','middle','red',13)+T(260,136,'friend','middle','ok',13),
      eq:!has?'Message <em>going up</em>':got?'Message <em>delivered</em>':'Satellite <em>holds it</em>',say:[['E2A12','Digital store-and-forward is there <b>to hold digital messages in the satellite for later download</b>. You never have to be in view at the same time.'],['','It does not pass messages between satellites.']]};
  }});
};
