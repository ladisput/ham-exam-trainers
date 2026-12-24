/* x-aprs: a packet hopping between digipeaters while the path counts down, a beacon frame against a connected exchange, and a balloon whose reach grows with height.
   presets: tab path|frame|bal, n hops asked 1-3, h hops used 0-3, fr ui|con, alt thousands of feet */
WIDGETS['x-aprs']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,tower=(x,y,k)=>P(`M${x-8} ${y} L${x} ${y-34} L${x+8} ${y} M${x-5} ${y-12} H${x+5} M${x-3} ${y-22} H${x+3}`,k,2);
  lab(el,c,{title:'Follow the packet',lead:'APRS sends short position reports that anyone can hear. Ask for hops, then step the packet along.',
  tabs:{path:'Packet path',frame:'The frame',bal:'Balloon'},D:{n:3,h:0,fr:'ui',alt:20},h:170,
  ui:[{k:'n',opts:{1:'WIDE1',2:'WIDE2',3:'WIDE3'},t:'Hops requested',tab:'path'},{k:'h',t:'Digipeaters it has been through',min:0,max:3,tab:'path',u:(v,s)=>Math.min(v,s.n)},
    {k:'fr',opts:{ui:'APRS beacon',con:'Connected packet'},tab:'frame'},{k:'alt',t:'Balloon height',min:1,max:100,tab:'bal',u:v=>fmt(v*1000)+' ft'}],
  draw(s){
    if(s.tab==='path'){
      const n=+s.n,h=Math.min(s.h,n),left=n-h,X=[30,102,174,246];let g=P('M0 128 Q40 112 102 118 T246 116 T300 124 V140 H0 Z','none',0,'','tint');
      g+=R(16,98,28,14,'ink',4)+C(23,113,4,'ink')+C(37,113,4,'ink')+L(30,98,30,80,'ink',2)+T(30,146,'you','middle','ink',12);
      for(let i=1;i<=3;i++){g+=tower(X[i],116,i<=h?'red':i<=n?'ink':'line')+T(X[i],146,`digi ${i}`,'middle',i<=h?'red':'mute',12);if(i<=h)g+=P(`M${X[i-1]} ${i===1?78:80} Q${(X[i-1]+X[i])/2} 40 ${X[i]-3} 78`,'red',2.5)+P(`M${X[i]-3} 80 l-9 -4 l7 -5 z`,'red',1,'','red')}
      if(h)g+=C(X[h],80,15,'none','red',1.5)+C(X[h],80,24,'none','red',1);
      g+=T(150,26,`WIDE${n}-${left}`,'middle','ink',22)+T(150,164,left?`${left} more digipeater${left>1?'s':''} may repeat it`:'0 left: nobody repeats it again','middle','mute',12);
      return{g,alt:`WIDE${n}-${left}`,eq:`WIDE${n}-${left}: <em>${n} requested, ${left} remaining</em>`,say:[
        ['E2D10',`First number: hops asked for. Second number: hops left. WIDE${n}-${left} means <b>${['','one','two','three'][n]} digipeater hop${n>1?'s are':' is'} requested with ${['none','one','two','three'][left]} remaining</b>. Each digipeater takes one off the second number.`],
        ['E2D11','The towers are how APRS stations relay data: <b>by packet digipeaters</b>. Each one hears the packet and sends it out again on the same frequency.']]};
    }
    if(s.tab==='frame'){
      const ui=s.fr==='ui';let g=T(40,14,'sender','middle','ink',12)+T(258,14,ui?'everybody':'one station','middle','ink',12)+L(40,20,40,102,'line',2)+L(258,20,258,102,'line',2);
      (ui?[['position report',1]]:[['connect?',1],['acknowledged',-1],['data',1],['acknowledged',-1]]).forEach(([t,d],i)=>{const y=ui?60:36+i*20;g+=d>0?A(44,y,252,y,'blue',2):A(254,y,46,y,'red',2);g+=T(149,y-4,t,'middle',d>0?'blue':'red',11)});
      [['To',38],['From',44],['Path',50],[ui?'UI':'I',34],['Data',98]].reduce((x,[t,w],i)=>{g+=R(x,116,w-3,28,i===3?(ui?'red':'blue'):'face',4,1,'line',1)+T(x+w/2-1.5,135,t,'middle',i===3?'card':'ink',12);return x+w},20);
      g+=T(150,162,ui?'AX.25 frame: UI = unnumbered information':'AX.25 frame: I = numbered information');
      return{g,eq:{_:ui?'<em>Unnumbered Information</em> frame':'Connected: every frame confirmed',E2D07:'<em>AX.25</em>'},ok:ui?'Sent once. No connection, no answer expected.':'',no:ui?'':'Far too slow for hundreds of moving stations, and it only reaches one of them.',say:[
        ui&&['E2D08','An APRS beacon travels in an <b>Unnumbered Information</b> (UI) frame. Nothing counts the frames, so nobody has to acknowledge them.'],
        ['E2D07','Both kinds are <b>AX.25</b>, the amateur packet protocol that APRS uses.']]};
    }
    const ft=s.alt*1000,mi=1.415*Math.sqrt(ft),x=v=>150+v*.29,y=112-s.alt*.88;
    let g=P('M0 146 Q150 118 300 146 V170 H0 Z','none',0,'','tint')+L(150,y+18,x(-mi),132+Math.pow((mi*.29)/150,2)*13,'line',1.5,'4 3')+L(150,y+18,x(mi),132+Math.pow((mi*.29)/150,2)*13,'line',1.5,'4 3');
    [-420,-250,-90,120,290,400].forEach(v=>{const on=Math.abs(v)<=mi,px=x(v),py=132+Math.pow((px-150)/150,2)*13;g+=L(px,py,px,py-14,on?'ok':'line',2.5)+C(px,py-16,3.5,on?'ok':'line')});
    g+=C(150,y,10,'red')+L(150,y+10,150,y+18,'ink',1)+R(146,y+16,8,6,'ink',1)+T(168,y+4,`${fmt(ft)} ft`,'start','ink',12)+T(150,164,`heard about ${fmt(mi,2)} miles away in every direction`);
    return{g,eq:'Tracked live with <em>APRS</em>',say:[['E2D04','Balloons carrying amateur radio transmitters are tracked in real time with <b>APRS</b>: every minute or so the balloon sends its GPS position, and every station in range puts it on a map.'],['','Slide the balloon up. Height is reach, so a tiny transmitter covers several states. (Green towers hear it.)']]};
  }});
};
