/* x-receiving-antennas: a direction-finding loop with shield and sense antenna, a terminated Beverage, a terminated loop (pennant), directivity against loss in noise, and loop output voltage.
   presets: tab df|bev|pen|rdf|vol, a loop heading 0-360, sh shield, se sense, len wavelengths, rt ohms, rp ohms, dir 0-10, loss dB, n turns, ar square feet */
WIDGETS['x-receiving-antennas']=(el,c)=>{
  const{T,L,R,C,P,plot,A}=XG,rad=Math.PI/180,pol=(f,x,y,K,rot=0,mx=0)=>{const o=[];for(let a=0;a<360;a+=2)o.push(f(a*rad));const m=mx||Math.max(...o);return o.map((v,i)=>(i?'L':'M')+(x+K*v/m*Math.cos((i*2+rot)*rad)).toFixed(1)+' '+(y-K*v/m*Math.sin((i*2+rot)*rad)).toFixed(1)).join('')+'Z'};
  lab(el,c,{title:'Hear less, find more',lead:'Receiving antennas win by what they leave out. Turn the loop until the station disappears: the null points at it.',
  tabs:{df:'Direction finding',bev:'Beverage',pen:'Pennant',rdf:'Noise',vol:'Loop output'},D:{a:0,sh:true,se:false,len:.5,rt:150,rp:3000,dir:3,loss:10,n:4,ar:4},h:s=>({df:206,bev:206,pen:186,rdf:166,vol:166})[s.tab],
  ui:[{k:'a',t:'Turn the antenna',min:0,max:355,step:5,tab:'df',u:v=>v+'°'},{k:'sh',tog:'Electrostatic shield',tab:'df'},{k:'se',tog:'Sense antenna',tab:'df'},{k:'len',t:'Beverage length',min:.25,max:3,step:.25,tab:'bev',u:v=>v+' wavelength'+(v>1?'s':'')},{k:'rt',t:'Terminating resistor',min:100,max:2000,log:1,tab:'bev',u:v=>fmt(v,2)+' Ω'},{k:'rp',t:'Terminating resistor',min:100,max:9000,log:1,tab:'pen',u:v=>fmt(v,2)+' Ω'},
    {k:'dir',t:'Directivity',min:0,max:12,tab:'rdf',u:v=>v===0?'hears every direction alike':v+' dB RDF'},{k:'loss',t:'Antenna loss',min:0,max:40,tab:'rdf',u:v=>v+' dB'},{k:'n',t:'Turns',min:1,max:20,tab:'vol',u:v=>v},{k:'ar',t:'Loop area',min:1,max:25,tab:'vol',u:v=>v+' square feet'}],
  draw(s){
    if(s.tab==='df'){
      const lk=s.sh?.02:.3,f=t=>s.se?Math.max(lk*.5,(1-Math.cos(t))/2):Math.hypot(Math.sin(t),lk),cx=106,cy=100,K=78,lv=f((40-s.a)*rad),sx=cx+90*Math.cos(40*rad),sy=cy-90*Math.sin(40*rad);
      let g=C(cx,cy,K,'face','line',1)+P(pol(f,cx,cy,K,s.a,1.05),'red',2,'','badbg');const nl=(q,k)=>L(cx,cy,cx+84*Math.cos(q*rad),cy-84*Math.sin(q*rad),k,1.8,'5 3');g+=nl(s.a,'blue')+(s.se?'':nl(s.a+180,'blue'))+C(cx,cy,4,'ink')+C(sx,sy,7,'ok','card')+T(cx,198,'dashed blue: null','middle','blue',12);
      const db=20*Math.log10(lv);g+=T(248,44,'transmitter:')+T(248,58,'green dot','middle','ok',12)+R(236,72,24,84,'line',3)+R(236,156-84*Math.max(.02,1+db/40),24,84*Math.max(.02,1+db/40),db<-20?'blue':'red',3)+T(248,172,fmt(db,2)+' dB','middle','ink',13)+T(248,188,'signal');
      const hit=Math.abs(((s.a-40+540)%360)-180)<4,hit2=!s.se&&Math.abs(((s.a+180-40+540)%360)-180)<4;
      return{g,alt:'Loop direction finding',eq:{_:s.se?'<em>One</em> null: no doubt':'<em>Two</em> nulls: which way?'},ok:hit&&s.se?'The null points at the transmitter, and only one way.':hit||hit2?'You found the line. Is it ahead or behind? Turn on the sense antenna.':'',say:[
        !s.se&&['E9H05','A small loop\'s problem: <b>it has a bidirectional null pattern</b>. The null is clear, but there are two, half a turn apart.'],
        s.se&&['E9H08','The sense antenna\'s signal adds on one side and cancels on the other. <b>It modifies the pattern of a DF antenna to provide a null in only one direction</b>.'],
        s.se&&['E9H11','This heart shape is a cardioid. What makes it useful for direction finding is <b>a single null</b>. The peak is far too broad to point with.'],
        ['E9H04','The electrostatic shield <b>eliminates unbalanced capacitive coupling to the antenna\'s surroundings, improving the depth of its nulls</b>. Switch it off and the null fills in.']]};
    }
    if(s.tab==='bev'){
      const G=Math.abs(s.rt-450)/(s.rt+450),W=t=>{const u=Math.PI*s.len*(1-Math.cos(t));return(Math.abs(u)<1e-6?1:Math.abs(Math.sin(u)/u))*(.25+.75*Math.abs(Math.cos(t)))},f=t=>Math.hypot(W(t),G*W(Math.PI-t)),cx=96,cy=88,ok=s.len>=1,m=G<.12,fb=-20*Math.log10(Math.max(.01,f(Math.PI)/f(0)));
      let g=C(cx,cy,74,'face','line',1)+P(pol(f,cx,cy,74),'red',2,'','badbg')+L(cx-30,cy,cx+30,cy,'ink',3)+R(cx+30,cy-5,12,10,'amber',1,1,'ink')+T(cx,182,'long, low wire; resistor at the far end')+R(192,30,92,70,'face',3,1,'line',1)+P(plot(x=>{const q=(x-192)/92*4*Math.PI;return 88-46*G*(1+Math.sin(q)*.95)},192,284,100),'blue',2.2)+T(238,22,'SWR across the band','middle','blue',11)+T(238,116,m?'nearly flat':'swings up and down','middle',m?'ok':'red',12)+T(238,146,`front-to-back ${fmt(fb,2)} dB`,'middle','ink',12)+T(238,164,ok?'long enough':'too short','middle',ok?'ok':'red',12);
      return{g,alt:'Beverage antenna pattern',eq:{_:ok&&m?'<em>One direction</em>, quiet behind':!ok?'Too short to be directional':'Still hearing from behind',E9H06:m?'SWR barely moves: <em>right value</em>':'SWR swings: wrong value'},say:[
        ['E9H01','A Beverage is a long wire near the ground that builds up signal as the wave runs along it. For good performance <b>it should be at least one wavelength long</b>. It is mounted low, not high.'],
        ['E9H07','Signals from behind run to the far end of the wire and would bounce back to the receiver. The termination resistor is there to <b>absorb signals from the reverse direction</b>.'],
        ['E9H06','You know the resistance is right when there is <b>minimum variation in SWR over the desired frequency range</b>. A wrong value reflects, and the reflection makes ripples.']]};
    }
    if(s.tab==='pen'){
      const k=Math.min(s.rp/900,900/s.rp),q=s.rp<900,f=t=>q?Math.abs(1+k*Math.cos(t)):Math.abs(k+Math.cos(t)),cd=k>.88,cx=96,cy=92;
      return{g:C(cx,cy,76,'face','line',1)+P(pol(f,cx,cy,76),'red',2,'','badbg')+C(cx,cy,3,'ink')+P('M276 92 L200 56 V128 Z','ink',3)+R(192,84,16,16,'amber',2,1,'ink')+C(276,92,5,'blue','card')+T(274,114,'feed','middle','blue',12)+T(200,148,'resistor','middle','ink',12)+T(234,40,'pennant, one turn','middle','ink',12)+T(cx,182,'seen from above'),alt:'Terminated loop pattern',eq:cd?'<em>Cardioid</em>: one null, at the back':q?'Resistor too small: hears all round':'Resistor too large: hears front and back',ok:cd?'Terminated correctly.':'',say:[
        ['E9H09','A single-turn, terminated loop such as a pennant makes a <b>cardioid</b> pattern. The resistor balances the loop\'s two ways of picking up signal, so they cancel off the back.'],['','Take the resistor far from its value (about 900 Ω) and you lose the null.']]};
    }
    if(s.tab==='rdf'){
      const S0=60-s.loss,No=56-s.loss-s.dir,Nr=6,N=10*Math.log10(10**(No/10)+10**(Nr/10)),snr=S0-N,X=v=>92+Math.max(1,v)*2.7;
      return{g:T(86,34,'signal','end','ink',12)+R(92,22,X(S0)-92,16,'ok',2)+T(86,62,'band noise','end','ink',12)+R(92,50,X(No)-92,16,'red',2)+T(86,90,'receiver noise','end','ink',12)+R(92,78,X(Nr)-92,16,'mute',2)+T(150,126,`signal over noise: ${fmt(snr,2)} dB`,'middle',snr>8?'ok':'ink',15)+T(150,146,'bars in dB above the receiver\'s own floor','middle'),alt:'Signal and noise at the receiver',eq:`${s.dir} dB of RDF, ${s.loss} dB of loss: <em>${fmt(snr,2)} dB</em> SNR`,say:[
        ['E9H02','Add loss: signal and band noise shrink together, and nothing changes until you reach the receiver\'s own noise. Add directivity: only the noise shrinks. On 160 and 80 meters <b>atmospheric noise is so high that directivity is much more important than losses</b>.'],
        ['E9H03','The number to compare is RDF: <b>peak antenna gain compared to average gain over the hemisphere around and above the antenna</b>. Noise comes from that whole hemisphere; your signal comes from the peak.']]};
    }
    const m2=s.ar*.0929,uv=2*Math.PI*s.n*m2*100/83,sd=14+Math.sqrt(s.ar)*17;let g='';for(let i=0;i<Math.min(s.n,20);i++){const o=i*1.6;g+=R(70-sd/2+o*.7,84-sd/2-o*.4,sd,sd,'none',2,1,'red',1.3)}
    const bar=Math.min(110,uv*.4);g+=R(222,30,30,112,'line',3)+R(222,142-bar,30,bar,'ok',3)+T(237,158,fmt(uv,2)+' µV','middle','ink',14)+T(237,22,'output')+T(80,158,`${s.n} turn${s.n>1?'s':''}, ${s.ar} square feet`,'middle','ink',12);
    return{g,alt:'Receiving loop output',eq:`${s.n} x ${s.ar}: <em>${fmt(uv,2)} µV</em>`,say:[['E9H10','The output voltage goes up <b>by increasing the number of turns and/or the area enclosed by the loop</b>. Double either one and the voltage doubles. Shield material and wire type are decoys.'],['','Worked for a 100 µV per meter signal on 80 meters.']]};
  }});
};
