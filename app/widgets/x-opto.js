/* x-opto: solar cell, photoconductor, optoisolator and solid-state relay, optical shaft encoder.
   presets: tab pv|pc|iso|enc, li light %, ef efficiency %, k iso|ssr|wire, on, fault, a degrees, look cell|eff */
WIDGETS['x-opto']=(el,c)=>{
  const{T,L,R,C,P,A,res}=XG,sun=(x,y,q)=>C(x,y,13,'amber','none',0)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4,r=18+10*q;return q?L(x+17*Math.cos(a),y+17*Math.sin(a),x+r*Math.cos(a),y+r*Math.sin(a),'amber',2.5):''}).join('');
  lab(el,c,{title:'Let there be light',lead:'Turn up the light on four devices and see what each one does with it.',
  tabs:{pv:'Solar cell',pc:'Photoconductor',iso:'Optoisolator',enc:'Shaft encoder'},D:{li:40,ef:20,look:'cell',k:'wire',on:true,fault:false,a:0},h:s=>({pv:150,pc:130,iso:150,enc:150})[s.tab],
  ui:[{k:'look',opts:{cell:'Inside the cell',eff:'Efficiency'},tab:'pv'},{k:'li',t:'Light',min:0,max:100,step:5,tab:s=>s.tab==='pc'||s.tab==='pv'&&s.look==='cell',u:v=>v?v+'%':'dark'},{k:'ef',t:'Efficiency',min:5,max:40,step:1,tab:s=>s.tab==='pv'&&s.look==='eff',u:v=>v+'%'},
    {k:'k',opts:{wire:'Direct wire',iso:'Optoisolator',ssr:'Solid-state relay'},tab:'iso'},{k:'on',tog:'Control signal on',tab:'iso'},{k:'fault',tog:'120 V fault',tab:'iso'},{k:'a',t:'Shaft turned',min:0,max:360,step:5,tab:'enc',u:v=>v+'°'}],
  draw(s){
    const q=s.li/100;
    if(s.tab==='pv'){
      if(s.look==='eff')return{g:A(16,62,96,62,'amber',14).replace(/stroke-width:14/,'stroke-width:22')+T(50,38,'light: 100%','middle','ink',12)+R(104,30,22,66,'blue',2)+T(115,24,'cell')+A(132,42,250,42,'ok',Math.max(1.5,s.ef*.3))+T(190,28,`electricity ${s.ef}%`,'middle','ok',13)+A(132,82,250,82,'red',Math.max(3,(100-s.ef)*.2))+T(190,110,`heat and reflection ${100-s.ef}%`,'middle','red',12),
        eq:`<em>${s.ef}%</em> becomes current`,say:[['E6F09','A photovoltaic cell\'s efficiency is <b>the relative fraction of light that is converted to current</b>. Not volts over amps, and not lumens.'],['','Typical silicon panels turn roughly a fifth of the light into electricity.']]};
      const v=q?Math.max(0,.5+.03*Math.log(q)):0,n=Math.round(q*8);let g=sun(34,32,q)+R(90,54,130,28,'okbg',0,1,'ink',1.5)+R(90,82,130,34,'badbg',0,1,'ink',1.5)+T(96,71,'N','start','blue',13)+T(96,106,'P','start','red',13);
      for(let i=0;i<Math.ceil(q*4);i++)g+=A(62+i*30,18,104+i*30,50,'amber',2);for(let i=0;i<n;i++)g+=C(118+i*12.5,68+(i%2)*6,4.5,'blue');for(let i=0;i<n;i++)g+=C(118+i*12.5,96+(i%2)*8,4,'card','red',1.8);
      return{g:g+P('M220 62 H252 V72 M220 108 H252 V98','ink',2)+C(252,85,0)+T(256,90,fmt(v,2)+' V','middle','ok',17)+T(155,140,q?'blue: electrons knocked loose by the light':'dark: nothing moves','middle','ink',11),
        eq:q?`Open circuit: <em>${fmt(v,2)} V</em>`:'<em>No light, no voltage</em>',say:[
        ['E6F01','The light\'s energy is absorbed by <b>electrons</b>. They break free and become the current. (Photons are the light itself.)'],
        ['E6F04','The photovoltaic effect is <b>the conversion of light to electrical energy</b>.'],
        ['E6F11','A fully illuminated silicon cell gives about <b>0.5 volts</b> with nothing connected. More light mostly means more current, not more voltage.'],
        ['E6F10','Power-generating cells are most commonly made of <b>silicon</b>.']]};
    }
    if(s.tab==='pc'){
      const r=1e6*Math.pow(10,-3*q),n=Math.round(q*14);let g=sun(40,30,q)+R(84,56,132,34,'tint',4,1,'ink',2);for(let i=0;i<n;i++)g+=C(94+(i*47)%112,64+(i*13)%20,3.5,'blue');for(let i=0;i<Math.ceil(q*4);i++)g+=A(70+i*32,20,104+i*32,52,'amber',2);
      return{g:g+L(56,73,84,73,'ink',2.5)+L(216,73,244,73,'ink',2.5)+T(150,118,r>=1e6?'1 MΩ':r>=1000?fmt(r/1000,2)+' kΩ':fmt(r,2)+' Ω','middle',q>.5?'ok':'red',20),
        eq:`Resistance: <em>${r>=1e6?'1 MΩ':r>=1000?fmt(r/1000,2)+' kΩ':fmt(r,2)+' Ω'}</em>`,say:[['E6F02','When light shines on photoconductive material, its <b>resistance decreases</b>. Light frees charge carriers, and more carriers means easier going.'],['E6F06','These devices are most commonly made of <b>crystalline semiconductor</b>.']]};
    }
    if(s.tab==='iso'){
      const w=s.k==='wire',ssr=s.k==='ssr',on=s.on,hurt=w&&s.fault;let g=R(8,48,66,40,hurt?'badbg':'card',4,1,hurt?'red':'ink',2)+T(41,66,'controller','middle',hurt?'red':'ink',11)+T(41,80,hurt?'destroyed':'5 V','middle',hurt?'red':'mute',11)+R(226,48,66,40,'card',4,1,'ink',2)+T(259,66,'120 VAC','middle','ink',12)+T(259,80,s.fault?'fault':on?'load on':'load off','middle',s.fault?'red':on?'ok':'mute',11);
      if(w)g+=L(74,68,226,68,hurt?'red':'ink',3)+T(150,58,'copper all the way','middle',hurt?'red':'mute',11);
      else g+=R(100,28,100,80,'none',5,1,ssr?'blue':'ink',2.5)+L(74,56,118,56,'ink',2)+L(74,80,118,80,'ink',2)+P('M110 58 H126 L118 74 Z M110 75 H126 M118 56 V58 M118 75 V80','ink',2,'',on?'red':'card')+(on?A(130,62,152,62,'red',2.5)+A(130,72,152,72,'red',2.5):'')+L(164,54,164,82,'ink',4)+P('M164 60 L180 50 V44 H226 V48 M164 76 L180 86 V94 H226 V88','ink',2)+T(119,96,'LED','middle','mute',10)+T(152,104,ssr?'switch':'transistor','middle','mute',10);
      return{g:g+T(150,136,w?'fault current has a path back':s.fault?'only light crosses the gap, so the controller is safe':ssr?'no coil, no contacts, nothing moves':'only light crosses the gap','middle',hurt?'red':'ink',11),eq:hurt?'The fault <em>reaches the controller</em>':w?'<em>Nothing in between</em>':s.fault?'Controller <em>protected</em>':ssr?'A relay with <em>no moving parts</em>':on?'LED lit, transistor <em>conducts</em>':'LED dark, transistor <em>off</em>',ok:!w&&s.fault?'There is no wire between the two sides.':'',no:hurt?'That is why you isolate.':'',say:ssr?[['E6F07','A solid-state relay is <b>a device that uses semiconductors to implement the functions of an electromechanical relay</b>.'],['','It doesn\'t drive a relay coil. There is no coil.']]:[
        ['E6F03','The usual optoisolator or optocoupler is <b>an LED and a phototransistor</b> in one package. No lasers, no lenses.'],
        ['E6F08','They are used with solid-state circuits that control 120 VAC because <b>optoisolators provide an electrical isolation between a control circuit and the circuit being switched</b>.']]};
    }
    const cx=74,cy=70,sl=8,open=a=>((a%(360/sl))+360)%(360/sl)<360/sl/2,lit=open(s.a),n=Math.floor(s.a/(360/sl));let g=C(cx,cy,52,'mute','ink',2);
    for(let i=0;i<sl;i++){const a0=(i*45-s.a-0)*Math.PI/180,a1=a0+Math.PI/8,p=(r,a)=>`${(cx+r*Math.cos(a)).toFixed(1)} ${(cy+r*Math.sin(a)).toFixed(1)}`;g+=P(`M${p(30,a0)} L${p(46,a0)} A46 46 0 0 1 ${p(46,a1)} L${p(30,a1)} A30 30 0 0 0 ${p(30,a0)} Z`,'ink',1,'','card')}
    let d='';for(let a=0;a<=s.a;a+=2.5)d+=(a?`H${(150+a*.36).toFixed(1)} V`:`M150 `)+(open(a)?44:74);
    return{g:g+C(cx,cy,6,'ink')+C(cx+38,cy+4,5.5,lit?'amber':'ink','red',2)+T(74,140,'light behind the wheel')+R(146,34,138,50,'face',2,1,'line',1)+P(d,'blue',2.5)+T(215,26,'light sensor','middle','mute',11)+T(215,112,`${n} slot${n===1?'':'s'} counted`,'middle','ink',15),
      eq:lit?'Light <em>gets through</em>':'Light <em>blocked</em>',say:[['E6F05','An optical shaft encoder is <b>a device that detects rotation by interrupting a light source with a patterned wheel</b>. Count the flashes and you know how far the knob has turned.'],['','Many radios read their tuning knob this way.']]};
  }});
};
