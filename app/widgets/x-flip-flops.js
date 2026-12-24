/* x-flip-flops: a divider chain, a decade counter and the three multivibrators. presets: tab div|dec|mv, n flip-flops 1-4, p pulses, k bi|mono|astable */
WIDGETS['x-flip-flops']=(el,c)=>{
  const{T,L,R,C,P,A}=XG;
  const sq=(y,per,n,w,k,x0=70)=>{let d=`M${x0} ${y+12}`;for(let i=0;i*per<w-.01;i++)d+=` H${x0+i*per} V${y} H${x0+i*per+per/2} V${y+12}`;return P(d+` H${x0+w}`,k,2)};
  lab(el,c,{title:'Count the pulses',lead:'Each flip-flop passes on one pulse for every two it gets.',
  tabs:{div:'Divide by 2',dec:'Decade counter',mv:'Multivibrators'},D:{n:2,p:12,k:'bi'},h:s=>s.tab==='div'?172:150,
  ui:[{k:'n',t:'Flip-flops in a row',min:1,max:4,tab:'div'},{k:'p',t:'Input pulses',min:0,max:30,tab:'dec'},{k:'k',opts:{bi:'Bistable (flip-flop)',mono:'Monostable',astable:'Astable'},tab:'mv'}],
  draw(s){
    if(s.tab==='div'){let g=sq(8,13.5,16,216,'mute')+T(64,20,'input','end','mute',12);for(let i=1;i<=4;i++){const on=i<=s.n;if(on)g+=sq(8+i*30,13.5*2**i,16/2**i,216,i===s.n?'red':'blue')+T(64,20+i*30,`FF${i}  ÷${2**i}`,'end',i===s.n?'red':'blue',12)}
      return{g:g+T(178,164,`16 pulses in, ${16/2**s.n} out`,'middle','ink',13),eq:`2^${s.n} = <em>divide by ${2**s.n}</em>`,say:[['E7A03','<b>A flip-flop</b> changes state once per input pulse, so it takes two pulses to make one full output cycle: it divides the frequency by 2.'],['E7A04',`To divide by 16 you need 2 x 2 x 2 x 2: <b>4</b> flip-flops.${s.n<4?` You have ${s.n}, which divides by ${2**s.n}.`:''}`]]}}
    if(s.tab==='dec'){const o=Math.floor(s.p/10);let g=T(14,22,'input','start','mute',12)+T(14,112,'output','start','red',12);for(let i=0;i<30;i++){const x=62+(i%30)*7.6;g+=R(x,12,4,14,i<s.p?'blue':'line',1);}for(let i=0;i<3;i++)g+=R(62+(i*10+9)*7.6,102,4,14,i<o?'red':'line',1)+L(62+(i*10+9)*7.6+2,30,62+(i*10+9)*7.6+2,98,i<o?'red':'line',1,'3 3');
      g+=T(170,72,s.p%10,'middle','ink',34)+T(150,142,`${s.p} in, ${o} out`,'middle','ink',13);return{g,eq:`${s.p} in, <em>${o} out</em>`,say:[['E7A02','A decade counter <b>produces one output pulse for every 10 input pulses</b>. It divides by ten.'],['','It counts. Showing the digit on a display is a decoder\'s job.']]}}
    const tr=[80,150,220],k=s.k;let g=T(64,30,'trigger','end','mute',12)+T(64,92,'output','end','ink',12)+L(70,34,286,34,'line',1.5);if(k!=='astable')tr.forEach(x=>g+=A(x,12,x,32,'mute',2));
    const d=k==='bi'?'M70 100 H80 V64 H150 V100 H220 V64 H286':k==='mono'?'M70 100 H80 V64 H112 V100 H150 V64 H182 V100 H220 V64 H252 V100 H286':'M70 100 H84 V64 H106 V100 H128 V64 H150 V100 H172 V64 H194 V100 H216 V64 H238 V100 H260 V64 H282 V100 H286';
    return{g:g+P(d,'red',3)+T(178,130,{bi:'each trigger flips it, and it stays',mono:'each trigger makes one timed pulse',astable:'no trigger needed'}[k],'middle','ink',12),eq:{bi:'<em>Two</em> stable states',mono:'<em>One</em> stable state',astable:'<em>No</em> stable state'}[k],say:[
      k==='bi'&&['E7A01','Bistable means two states it will happily stay in: <b>a flip-flop</b>.'],k==='mono'&&['E7A06','A monostable multivibrator <b>switches temporarily to an alternate state for a set time</b>, then falls back. A one-shot.'],k==='astable'&&['E7A05','An <b>astable multivibrator</b> continuously alternates between two states without an external clock signal.'],
      ['','The prefix counts the stable states: bi is two, mono is one, a- is none.']]};
  }});
};
