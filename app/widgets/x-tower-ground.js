/* x-tower-ground: climb a tower moving two lanyards one at a time; lanyard anchor points; lightning, the ground rod and the single point ground panel.
   presets: tab climb|clip|gnd, step 0-8, at legs|rung|mast|guy, hgt head|waist|feet, spg (single point ground panel), ac panel|outlet|spg|rod */
WIDGETS['x-tower-ground']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,twr=(x,y0,y1,w=34)=>{let g=L(x-w/2,y0,x-w/2,y1,'ink',4)+L(x+w/2,y0,x+w/2,y1,'ink',4);for(let y=y1+14;y<y0;y+=22)g+=L(x-w/2,y,x+w/2,y,'mute',2);return g};
  const man=(x,y)=>C(x,y-20,7,'blue')+L(x,y-13,x,y+10,'blue',5)+P(`M${x} ${y+10} L${x-8} ${y+28} M${x} ${y+10} L${x+7} ${y+26} M${x} ${y-8} L${x-12} ${y-2}`,'blue',3.5);
  lab(el,c,{title:'Up the tower, down to earth',lead:'Climb with two lanyards, choose where to clip, then let lightning hit the antenna.',
  tabs:{climb:'Climb',clip:'Where to clip',gnd:'Lightning'},D:{step:0,both:false,at:'rung',hgt:'waist',spg:false,ac:'outlet'},h:s=>s.tab==='gnd'?186:200,
  ui:[{k:'step',t:'Climb',min:0,max:8,step:1,tab:'climb',u:v=>['both clipped','moving lanyard 1','both clipped','moving lanyard 2','both clipped, one step higher','moving lanyard 1','both clipped','moving lanyard 2','both clipped at the top'][v]},{k:'both',tog:'Shortcut: unclip both',tab:'climb'},
    {k:'at',opts:{legs:'Tower legs',rung:'Rungs',mast:'Mast',guy:'Guy brackets'},tab:'clip'},{k:'hgt',opts:{head:'Above your head',waist:'At your waist',feet:'Below you'},tab:'clip'},
    {k:'spg',tog:'Single point ground panel',tab:'gnd'},{k:'ac',opts:{panel:'AC service panel',outlet:'AC outlet',spg:'Ground panel',rod:'Ground rod'},t:'AC surge protector on',tab:'gnd'}],
  draw(s){
    if(s.tab==='climb'){
      const k=s.step,lift=Math.floor(k/4)*34,y=132-lift,a1=y-44-(k%4>=2?34:0),a2=y-44,m1=k%4===1,m2=k%4===3,ends=[[m1||s.both,a1,87,'1'],[m2||s.both,a2-(k%4===0?10:0),121,'2']],on=ends.filter(e=>!e[0]).length;
      let g=L(20,190,280,190,'line',2)+twr(104,190,8)+man(136,y);
      ends.forEach(([off,yy,x,n])=>{g+=off?P(`M132 ${y} Q${152+(n==='2'?14:0)} ${y+24} ${168+(n==='2'?10:0)} ${y+(n==='2'?22:34)}`,'red',2.5):L(132,y-2,x,Math.max(14,yy),'ok',2.5)+C(x,Math.max(14,yy),4.5,'ok','card')});
      g+=T(214,60,`${on} of 2`,'start',on?'ok':'red',20)+T(214,76,'attached','start',on?'ok':'red',13);
      return{g,alt:`${on} lanyards attached`,eq:on?`<em>${on===2?'Both':'One'}</em> attached`:'<em>Nothing</em> holding you',ok:on?'Tied off 100% of the time.':'',no:on?'':'One slip here is a fall to the ground.',say:[['E0A07','100% tie-off means <b>at least one lanyard attached to the tower at all times</b>. That is why climbers carry two: one holds while the other moves up.'],['','It is about you, not about tools, ropes or circuit breakers.']]};
    }
    if(s.tab==='clip'){
      const y=126,ya={head:62,waist:122,feet:166}[s.hgt],pt={legs:[87,ya],rung:[104,{head:66,waist:110,feet:154}[s.hgt]],mast:[104,12],guy:[121,40]}[s.at],fall={head:'short',waist:'longer',feet:'longest'}[s.hgt],len={head:16,waist:38,feet:60}[s.hgt];
      const okA=s.at==='legs',okH=s.hgt==='head',ok=okA&&okH,ap=s.at==='mast'||s.at==='guy';
      return{g:L(20,190,280,190,'line',2)+twr(104,190,30)+L(104,30,104,4,'mute',4)+L(121,40,270,120,'mute',1.5)+L(87,40,20,100,'mute',1.5)+R(118,36,10,8,'mute')+man(136,y)+L(132,y-2,pt[0],pt[1],ok?'ok':'red',2.5)+C(pt[0],pt[1],5,ok?'ok':'red','card')+(ap?'':A(196,y,196,y+len,okH?'ok':'red',3)+T(204,y+len/2+4,`${fall} fall`,'start',okH?'ok':'red',13)),
        eq:ok?'<em>Good clip</em>':'<em>Move it</em>',ok:ok?'Strong point, short fall.':'',no:ok?'':!okA?'That part is not built to catch a falling person.':'The lower the clip, the farther you drop before it catches.',say:[
        ['E0A11','While climbing, attach lanyards to the <b>tower legs</b>, the strongest members. Rungs, mast and guy brackets are the decoys.'],
        ['E0A12','A shock-absorbing lanyard goes on the tower <b>above the climber\'s head level</b>.']]};
    }
    const ok=s.spg&&s.ac==='spg',col=ok?'ok':'red';
    let g=L(0,150,300,150,'ink',2)+P('M34 150 V58 M22 48 L34 60 L46 48','ink',3)+P('M52 2 L38 24 H50 L38 46','amber',3.5)+L(34,110,96,110,'ink',2)+R(150,44,132,106,'none',0,1,'line',2)+T(276,58,'station','end','mute',11)+R(206,84,60,28,'card',3,1,'ink',2)+T(236,102,'radio','middle','ink',12)+T(276,142,'AC line','end','mute',11);
    g+=s.spg?R(96,92,30,44,'tint',2,1,'blue',2)+R(102,98,18,10,s.ac==='spg'?'ok':'amber',1)+R(102,114,18,10,'amber',1)+T(118,84,'ground panel','middle','blue',11)+L(126,104,206,104,'ink',2)+L(126,120,282,120,'mute',2):L(96,110,206,104,'ink',2)+L(200,120,282,120,'mute',2);
    g+=L(111,s.spg?136:112,111,150,'ink',3)+L(111,150,111,176,'ok',5)+T(120,176,'ground rod','start','ok',12);
    g+=A(34,118,34,144,'amber',2)+(ok?'':A(166,107,200,104,'red',3))+(s.ac==='spg'?(s.spg?'':T(170,80,'no panel yet','middle','red',11)):R({panel:270,outlet:226,rod:106}[s.ac],{panel:115,outlet:115,rod:155}[s.ac],10,10,'red',1));
    return{g,alt:'Lightning path from the antenna to the ground rod',eq:ok?'Everything <em>acts together</em>':'Surge gets <em>into the station</em>',ok:ok?'One panel, one ground, all the protectors firing at once.':'',no:ok?'':s.spg?'The AC protector is somewhere else, so it sees a different ground.':'With no common panel, each part sits at a different voltage during the strike.',say:[
      ['E0A01','The main job of an external earth connection or ground rod is <b>lightning charge dissipation</b>.'],
      ['E4E13','Put the station AC surge protector <b>on the single point ground panel</b>, next to the antenna-line protectors.'],
      ['E4E14','A single point ground panel is there to <b>ensure all lightning protectors activate at the same time</b>.']]};
  }});
};
