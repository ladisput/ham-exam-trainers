/* x-reading-patterns: the pool's Figures E9-1 and E9-2 redrawn from their curves, with a movable cursor and measuring tools.
   presets: tab az|el, a = cursor angle, m = cur|bw|fb|fs (E9-1), e = cur|pk|fb (E9-2) */
WIDGETS['x-reading-patterns']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,rad=Math.PI/180;
  const AZ=[.995,.99,.97,.93,.885,.84,.77,.7,.62,.54,.44,.36,.29,.3,.34,.38,.41,.435,.442,.435,.4,.36,.31,.27,.24,.23,.27,.3,.32,.335,.345,.35,.35,.35,.35,.35,.35];
  const EL=[.02,.38,.92,1,.85,.55,.43,.6,.88,.9,.78,.51,.42,.54,.72,.78,.77,.68,.48,.37,.34,.35,.43,.48,.51,.5,.48,.46,.43,.39,.36,.32,.29,.24,.21,.18,.15,.14,.12,.12,.12,.13,.15,.17,.19,.2,.18,.16,.14,.14,.16,.17,.16,.15,.13,.14,.19,.24,.23,.13,.02];
  const at=(t,st,a)=>{const i=Math.min(t.length-1.0001,a/st),k=Math.floor(i);const u=i-k,p=t[k],q=t[k+1],a0=t[Math.max(0,k-1)],b0=t[Math.min(t.length-1,k+2)];return Math.max(.01,Math.min(1,.5*(2*p+(q-a0)*u+(2*a0-5*p+4*q-b0)*u*u+(3*p-a0-3*q+b0)*u*u*u)))},az=a=>{a=Math.abs(((a+180)%360+360)%360-180);return at(AZ,5,a)},ele=a=>at(EL,3,a);
  const dA=r=>2*Math.log(r)/Math.log(.89),dE=r=>10*Math.log(r)/Math.log(.6);
  lab(el,c,{title:'Read the pattern',lead:'Slide the cursor around the curve and read how far it is below the peak. The buttons take the measurement the exam asks for.',
  tabs:{az:'Figure E9-1',el:'Figure E9-2'},D:{a:0,m:'cur',e:'cur',ae:45},h:s=>s.tab==='az'?238:176,
  ui:[{k:'m',opts:{cur:'Cursor',bw:'3 dB beamwidth',fb:'Front-to-back',fs:'Front-to-side'},tab:'az'},{k:'e',opts:{cur:'Cursor',pk:'Peak angle',fb:'Front-to-back'},tab:'el'},{k:'a',t:'Cursor angle',min:-180,max:180,step:5,tab:s=>s.tab==='az'&&s.m==='cur',u:v=>v+'°'},{k:'ae',t:'Cursor angle',min:0,max:180,step:1.5,tab:s=>s.tab==='el'&&s.e==='cur',u:v=>v+'°'}],
  draw(s){
    if(s.tab==='az'){
      const cx=150,cy=119,K=100,pt=(r,a)=>[cx+K*r*Math.cos(a*rad),cy-K*r*Math.sin(a*rad)],ring=d=>K*.89**(d/2);let g=C(cx,cy,K,'face','mute',1);
      if(s.m==='bw'){const p=pt(1,25),q=pt(1,-25);g+=P(`M${cx} ${cy} L${p.join(' ')} A${K} ${K} 0 0 1 ${q.join(' ')} Z`,'none',0,'','okbg')}
      [3,6,12,24].forEach(d=>g+=`<circle cx="${cx}" cy="${cy}" r="${ring(d)}" style="fill:none;stroke:var(--${d===3&&s.m==='bw'?'ok':'line'});stroke-width:${d===3&&s.m==='bw'?2.5:1.2}"/>`);
      for(let a=0;a<360;a+=30)g+=L(cx,cy,...pt(1,a),'line',.8);
      let d='';for(let a=-180;a<=180;a+=5)d+=(d?'L':'M')+pt(az(a),a).map(v=>v.toFixed(1)).join(' ');g+=P(d+'Z','ink',3);
      [3,6,12,24].forEach(v=>{const y=cy+ring(v);g+=R(cx-11,y+2,22,11,'face',2,.9)+T(cx,y+11.5,'-'+v,'middle','blue',11)});
      g+=T(256,cy+4,'0','start')+T(cx,14,'90')+T(44,cy+4,'180','end')+T(cx,234,'-90');
      const mark=(a,l)=>{const p=pt(az(a),a);return L(cx,cy,...p,'red',2.5)+C(...p,5.5,'red','card')};
      if(s.m==='bw')g+=mark(25)+mark(-25);if(s.m==='fb')g+=mark(0)+mark(180);if(s.m==='fs')g+=mark(0)+mark(90);if(s.m==='cur')g+=mark(s.a);
      const db=dA(az(s.a));return{g,alt:'Antenna pattern from Figure E9-1',eq:s.m==='bw'?'25 + 25 = <em>50 degrees</em>':s.m==='fb'?'0 dB down to -18 dB: <em>18 dB</em>':s.m==='fs'?'0 dB down to -14 dB: <em>14 dB</em>':`At ${s.a}°: <em>${db<.3?'0 dB, the peak':'-'+Math.round(db)+' dB'}</em>`,say:[
        s.m==='bw'&&['E9B01','Find where the main lobe crosses the -3 ring: 25 degrees on each side. Beamwidth covers both sides, so <b>50 degrees</b>. The 25 is offered as a wrong answer.'],
        s.m==='fb'&&['E9B02','Peak at 0 degrees touches the outer ring, 0 dB. Straight back at 180 the curve sits halfway between the -12 and -24 rings, about -18. The difference is <b>18 dB</b>.'],
        s.m==='fs'&&['E9B03','Same peak, now read 90 degrees, straight to the side. The bump sits just inside the -12 ring, about -14. The difference is <b>14 dB</b>.'],
        s.m==='cur'&&['','The outer ring is the peak, 0 dB. Each ring inward is that many dB weaker.'],s.m==='cur'&&['','Try 25°, 90° and 180°: those three readings answer three exam questions.']]};
    }
    const cx=150,cy=142,K=118,pt=(r,a)=>[cx+K*r*Math.cos(a*rad),cy-K*r*Math.sin(a*rad)],arc=r=>`M${cx-K*r} ${cy} A${K*r} ${K*r} 0 0 1 ${cx+K*r} ${cy}`;
    let g=P(arc(1)+'Z','mute',1,'','face')+[.6,.36,.216,.13].map(r=>P(arc(r),'line',1.2)).join('');for(let a=15;a<180;a+=15)g+=L(cx,cy,...pt(1,a),'line',.8);
    let d='';for(let a=0;a<=180;a+=1.5)d+=(d?'L':'M')+pt(ele(a),a).map(v=>v.toFixed(1)).join(' ');g+=P(d,'ink',2.8)+L(20,cy,280,cy,'#7a9a6a',3);
    [['-10',.6],['-20',.36],['-30',.216]].forEach(([t,r])=>g+=T(cx+K*r,cy+15,t,'middle','blue',10));g+=T(272,cy+15,'0°','start')+T(24,cy+15,'180°')+T(cx,18,'90°')+T(258,72,'30°','start')+T(150,172,'the flat line is the ground');
    const mark=a=>{const p=pt(ele(a),a);return L(cx,cy,...p,'red',2.5)+C(...p,5.5,'red','card')};if(s.e==='pk')g+=mark(7.5);if(s.e==='fb')g+=mark(7.5)+mark(172.5);if(s.e==='cur')g+=mark(s.ae);
    const db=dE(ele(s.ae));return{g,alt:'Elevation pattern from Figure E9-2',eq:{_:s.e==='pk'?'Peak response: <em>7.5 degrees</em>':s.e==='fb'?'0 dB down to -28 dB: <em>28 dB</em>':`At ${s.ae}°: <em>${db<.4?'0 dB, the peak':db>40?'below -40 dB':'-'+Math.round(db)+' dB'}</em>`,E9B05:'Half circle over ground: <em>elevation</em>'},say:[
      ['E9B05','Half a circle from 0 to 180 degrees with the ground along the bottom: this is a side view, an <b>elevation</b> pattern. An azimuth pattern looks down from above and goes all the way round.'],
      s.e==='pk'&&['E9B06','The only lobe that touches the outer ring is the lowest one, halfway to the first 15 degree line: <b>7.5 degrees</b>. The lobes near 25 and 45 degrees are real but weaker.'],
      s.e==='fb'&&['E9B04','Compare the peak on the right with the small lobe straight behind, on the left. It just clears the -30 ring, about -28, so front-to-back is <b>28 dB</b>.']]};
  }});
};
