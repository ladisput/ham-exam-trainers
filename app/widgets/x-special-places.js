/* x-special-places: monitoring-station distance, Line A and 420-430 MHz, the National Radio Quiet Zone on a map, towers (airport, zoning, HOA), interference duties.
   US outline simplified from Natural Earth (public domain).
   presets: tab mon|la|qz|tw|ri, mi miles, n north|south of Line A, f MHz, z gb|md|nm|fl, by air|city|hoa, ask any|fair|ban, v radar|bc */
WIDGETS['x-special-places']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,US='M23 18L153 18L153 16L154 16L155 19L157 20L169 23L173 22L180 24L185 22L201 31L202 33L205 33L206 35L208 36L207 37L212 40L214 50L209 59L211 62L229 55L228 51L230 50L239 50L241 48L248 42L264 42L265 40L268 39L271 32L275 27L276 29L279 28L282 30L282 38L285 43L271 50L267 55L267 58L269 61L271 61L270 59L272 60L271 62L258 64L254 66L261 65L262 66L255 68L252 68L253 67L251 69L253 69L252 73L248 78L248 77L245 75L247 81L243 88L244 84L242 82L241 77L240 79L241 83L238 82L242 84L242 90L243 90L244 98L241 103L236 105L233 108L231 108L229 111L228 113L223 117L218 123L217 127L218 131L224 150L222 160L221 161L219 160L218 158L216 156L211 144L212 140L207 132L205 131L200 134L194 129L189 130L185 129L179 131L181 136L180 137L178 136L176 137L173 137L169 133L165 134L162 133L155 135L143 145L142 151L143 156L142 156L135 153L132 146L125 135L122 133L118 133L115 138L111 136L109 134L106 128L99 121L91 121L91 124L78 124L60 116L61 115L49 116L49 113L46 110L43 109L43 107L33 104L32 101L28 95L24 85L18 78L18 73L15 70L16 60L15 55L16 50L18 39L17 31L14 23L14 22L21 24L24 29L25 28Z',tower=(x,y,h,col)=>P(`M${x-7} ${y} L${x} ${y-h} L${x+7} ${y} M${x-5} ${y-h*.3} H${x+5} M${x-3} ${y-h*.6} H${x+3} M${x-12} ${y-h} H${x+12}`,col||'ink',2);
  const Z={gb:[225,81,'Green Bank, WV'],md:[239,77,'Laurel, MD'],nm:[100,117,'White Sands, NM'],fl:[221,141,'Cape Canaveral, FL']};
  lab(el,c,{title:'Location, location',lead:'Some places come with their own rules. Move the station and see what changes.',
  tabs:{mon:'Monitoring station',la:'Line A',qz:'Quiet Zone',tw:'Towers',ri:'Interference'},D:{mi:5,n:'south',f:440,z:'fl',by:'air',ask:'any',v:'radar',fix:false},h:s=>s.tab==='la'||s.tab==='qz'?s.tab==='la'?212:176:150,
  ui:[{k:'mi',t:'Distance to the FCC monitoring facility',min:.2,max:20,log:1,tab:'mon',u:v=>fmt(v,2)+(fmt(v,2)==='1'?' mile':' miles')},
    {k:'n',opts:{south:'South of Line A',north:'North of Line A'},tab:'la'},{k:'f',t:'Frequency',min:420,max:450,step:.5,tab:'la',u:v=>fmt(v,4)+' MHz'},
    {k:'z',opts:{gb:'West Virginia',md:'Maryland',nm:'New Mexico',fl:'Florida'},tab:'qz'},
    {k:'by',opts:{air:'Airport nearby',city:'City zoning',hoa:'Homeowners association'},tab:'tw'},{k:'ask',opts:{any:'No limits at all',fair:'Reasonable antenna',ban:'City bans it'},tab:s=>s.tab==='tw'&&s.by==='city'},
    {k:'v',opts:{radar:'70 cm repeater vs. radar',bc:'HF station vs. broadcast'},tab:'ri'},{k:'fix',tog:'Repeater changed or shut down',tab:s=>s.tab==='ri'&&s.v==='radar'}],
  draw(s){
    if(s.tab==='mon'){
      const x=60+Math.log10(s.mi/.2)*105,x1=60+Math.log10(5)*105,near=s.mi<=1.005;
      return{g:R(60,40,x1-60,72,'badbg')+R(x1,40,280-x1,72,'okbg')+L(x1,34,x1,112,'red',2,'5 4')+P('M44 112 V78 M30 66 Q44 88 58 66 M44 77 L44 62','ink',2.5)+L(20,112,284,112,'line',2)+tower(x,112,42,near?'red':'blue')+T(x1,28,'1 mile','middle','red',13)+T(44,130,'FCC monitor','middle','ink',11)+T(Math.max(108,Math.min(262,x)),130,'you','middle',near?'red':'blue',12)+T(280,146,'not to scale','end','mute',10),
        eq:near?'<em>Inside 1 mile</em>: protect it':`${fmt(s.mi,2)} miles: <em>outside</em>`,no:near?'You must keep harmful interference away from it.':'',ok:near?'':'Beyond the special distance.',say:[['E1B03','An amateur station must protect an FCC monitoring facility from harmful interference if it is within <b>1 mile</b>.'],['','The 3, 10 and 30 mile answers are decoys.']]};
    }
    if(s.tab==='la'){
      const N=s.n==='north',bad=N&&s.f<430,x=f=>30+(f-420)*8;
      const la='M14 27 L145 27 Q176 32 196 40 L212 53 L230 58 L248 50 L268 46 L284 46';
      return{g:P(US,'line',1.5,'','tint')+P(la,'red',2.5,'6 4')+T(110,42,'Line A','middle','red',13)+T(110,11,'Canada')+C(74,N?22.5:90,5,bad?'red':'blue','card')+T(84,N?22.5+3:94,N?'':'you','start','blue',12)
        +R(x(420),180,80,14,N?'badbg':'okbg')+R(x(430),180,160,14,'okbg')+L(x(s.f),174,x(s.f),200,bad?'red':'blue',3)+T(x(420),210,'420','middle')+T(x(430),210,'430','middle')+T(x(450),210,'450 MHz','middle')+(N?T(x(425),170,'closed','middle','red',11):''),
        eq:`${fmt(s.f,4)} MHz: <em>${bad?'not here':'allowed'}</em>`,ok:bad?'':N?'Above 430 MHz, Line A does not matter.':'South of the line the whole 70 cm band is open.',no:bad?'North of Line A, 420 to 430 MHz is off limits.':'',say:[
        ['E1F05','In the contiguous 48 states and north of Line A, amateurs may not transmit on <b>420 MHz - 430 MHz</b>.'],['E1F04','Line A is <b>a line roughly parallel to and south of the border between the US and Canada</b>.']]};
    }
    if(s.tab==='qz'){
      const[x,y,n]=Z[s.z],ok=s.z==='gb';
      return{g:P(US,'line',1.5,'','tint')+Object.entries(Z).map(([k,[a,b]])=>k===s.z?'':C(a,b,3.5,'mute')).join('')+(ok?R(x-13,y-13,26,26,'okbg',2,1,'ok',2):'')+C(x,y,5,ok?'ok':'red','card')+T(s.z==='nm'?100:170,s.z==='nm'?106:s.z==='fl'?146:s.z==='gb'?100:64,n,s.z==='nm'?'middle':'middle',ok?'ok':'red',12),
        eq:ok?'<em>The Quiet Zone</em>':'Not this one',ok:ok?'Radio telescopes listen here, so transmitters keep quiet.':'',no:ok?'':{md:'Laurel has an FCC facility, but not the Quiet Zone.',nm:'White Sands is a missile range.',fl:'Cape Canaveral launches rockets.'}[s.z],say:[['E1B05','The National Radio Quiet Zone is <b>an area surrounding the National Radio Astronomy Observatory</b> at Green Bank, West Virginia.']]};
    }
    if(s.tab==='tw'){
      const b=s.by,ok=b==='city'?s.ask==='fair':null;let g=L(16,124,284,124,'line',2)+tower(84,124,b==='city'&&s.ask==='any'?104:70,b==='city'&&s.ask==='ban'?'mute':'blue');
      g+=b==='air'?L(170,121,276,121,'mute',5)+P('M188 76 Q186 71 192 69 L246 52 Q254 50 252 56 L196 77 Z M216 66 L200 46 H208 L230 60 Z M222 66 L226 88 L233 85 L236 60 Z M194 70 L186 58 L193 57 L203 67 Z','ink',1.5,'','ink')+T(223,140,'public use airport')+T(84,140,'your tower'):b==='city'?R(200,78,56,46,'card',0,1,'ink',2)+P('M194 78 L228 54 L262 78 Z','ink',2,'','card')+T(228,104,'CITY','middle','ink',13)+T(228,140,'zoning board')+T(84,140,'your tower'):[180,216,252].map(x=>P(`M${x-14} 124 V102 L${x} 90 L${x+14} 102 V124 Z`,'ink',2,'','card')).join('')+T(216,140,'private covenants')+T(84,140,'your tower');
      const S={air:['Check with the <em>FAA</em> and <em>FCC</em>',[['E1B06','At or near a public use airport <b>you may have to notify the Federal Aviation Administration and register the structure with the FCC as required by Part 17 of the FCC rules</b>.'],['','Part 17 is the tower part. There is no environmental filing and no airport construction permit.']]],
        city:[{any:'Unlimited? <em>No</em>',fair:'<em>Reasonable accommodation</em>',ban:'A flat ban? <em>No</em>'}[s.ask],[['E1B11','PRB-1 says <b>reasonable accommodations of amateur radio must be made</b>. The city can still set some limits, but it can\'t simply say no.'],['E1B07','PRB-1 applies to <b>state and local zoning</b>.']]],
        hoa:['PRB-1 <em>does not reach here</em>',[['','A homeowners association works by private agreement. PRB-1 covers only state and local zoning.']]]}[b];
      return{g,eq:S[0],ok:ok===true?'Both sides give a little.':'',no:ok===false?(s.ask==='any'?'PRB-1 does not give you any size you like.':'The city has to make room for a reasonable antenna.'):'',say:S[1]};
    }
    if(s.v==='radar'){
      const ok=s.fix;return{g:L(16,124,284,124,'line',2)+tower(70,124,64,ok?'mute':'blue')+P('M230 124 V92 M208 70 Q222 100 252 92 M228 84 L240 66','ink',2.5)+(ok?T(150,80,'clear','middle','ok',14):[0,1,2].map(i=>P(`M${104+i*28} 62 q12 14 0 28`,'red',2.5)).join(''))+T(70,142,'70 cm repeater')+T(230,142,'radiolocation (radar)'),
        eq:ok?'<em>Problem solved</em>':'Your repeater has to <em>give way</em>',ok:ok?'The radar has its frequency back.':'',no:ok?'':'Radiolocation comes first on 70 cm.',say:[['E1B04','If a radiolocation system gets interference from your 70 cm repeater, you must <b>cease operation or make changes to the repeater that mitigate the interference</b>.'],['','Hams are secondary there, so lowering the antenna alone is not the rule, and no FAA notice helps.']]};
    }
    return{g:R(30,60,240,26,'okbg',3)+R(190,60,60,26,'badbg',0,1,'red',2)+T(220,77,'quiet','middle','red',13)+T(110,77,'may transmit','middle','ok',13)+T(30,102,'midnight','start')+T(150,102,'noon')+T(270,102,'midnight','end')+T(150,44,'the frequency that causes the trouble','middle','ink',12)+T(150,130,'example hours'),
      eq:'<em>Quiet hours</em>, not a shutdown',say:[['E1B08','If well-designed receivers still pick up interference to domestic broadcasts, the FCC may say <b>the amateur station must avoid transmitting during certain hours on frequencies that cause the interference</b>.'],['','Other hours and other frequencies stay open to you. A poor receiver is not your problem.']]};
  }});
};
