/* x-waveforms: a square wave built from odd harmonics, true RMS against an average-reading meter, and SSB peak against average power.
   presets: tab four|rms|pep, n = how many sine waves (1-12), w sine|square|tri|pulse, v voice|punchy|tone, gain 1-10 */
WIDGETS['x-waveforms']=(el,c)=>{
  const{T,L,R,C,P,plot}=XG,B=x=>Math.max(.02,Math.abs(Math.sin(x*.045)*.55+Math.sin(x*.113+1)*.3+Math.sin(x*.021+2)*.25)/.98);
  const env={};[['voice',2.5],['punchy',4]].forEach(([k,r])=>{let m=0;for(let x=0;x<272;x++)m=Math.max(m,B(x));let a=.05,b=6;for(let i=0;i<30;i++){const p=(a+b)/2;let s=0;for(let x=0;x<272;x++)s+=(B(x)/m)**(2*p);s/272>1/r?a=p:b=p}env[k]=x=>(B(x)/m)**a});env.tone=()=>1;
  const SH={sine:[t=>Math.sin(2*Math.PI*t),.7071,.6366],square:[t=>t%1<.5?1:-1,1,1],tri:[t=>{t%=1;return t<.25?4*t:t<.75?2-4*t:4*t-4},.5774,.5],pulse:[t=>{t%=1;return t<.1?1:t>=.5&&t<.6?-1:0},.4472,.2]};
  lab(el,c,{title:'Look inside the wave',lead:'Stack sine waves into a square, compare two meters, and see how peaky a voice is.',
  tabs:{four:'Build a square',rms:'True RMS',pep:'Voice peaks'},D:{n:2,w:'square',v:'voice',gain:5},h:186,
  ui:[{k:'n',t:'Sine waves added',min:1,max:12,tab:'four',u:v=>v===1?'just the fundamental':`${v} (up to the ${2*v-1}${{3:'rd',23:'rd',21:'st'}[2*v-1]||'th'} harmonic)`},{k:'w',opts:{sine:'Sine',square:'Square',tri:'Triangle',pulse:'Pulses'},tab:'rms'},{k:'v',opts:{voice:'Typical voice',punchy:'Peakier voice',tone:'Steady tone'},tab:'pep'},{k:'gain',t:'Amplifier gain',min:2,max:10,tab:'pep',u:v=>v+' of 10'}],
  draw(s){
    if(s.tab==='four'){
      const f=x=>{let y=0;for(let k=0;k<s.n;k++){const h=2*k+1;y+=Math.sin(2*Math.PI*h*(x-14)/136)/h}return 60-34*y*4/Math.PI};let g=R(14,8,272,104,'face',4,1,'line',1)+P('M14 26 H82 V94 H150 V26 H218 V94 H286','mute',1.2,'4 3')+P(plot(f,14,286,600));
      for(let k=0;k<12;k++){const h=2*k+1,on=k<s.n,x=24+k*22;g+=R(x,164-46/h,12,46/h,on?'blue':'line',1)+T(x+6,178,h,'middle',on?'blue':'mute',10)}
      return{g:g+T(286,130,'harmonics used, and how strong each is','end'),eq:s.n>7?'Nearly <em>square</em>':'Only <em>odd</em> harmonics',say:[['E8A01','<b>Fourier analysis</b> shows that a square wave is made up of a sine wave and its odd harmonics: 1, 3, 5, 7 and so on, each one weaker.'],['','Add more and the corners sharpen.']]};
    }
    if(s.tab==='rms'){
      const[f,r,a]=SH[s.w],m=a*1.1107,ok=Math.abs(m-r)<.003;
      return{g:R(14,8,272,90,'face',4,1,'line',1)+L(14,53,286,53,'line',1)+P(plot(x=>53-36*f((x-14)/136),14,286,800))+[['true-RMS meter',r,'ok'],['average-reading meter',m,ok?'ok':'red']].map(([n,v,k],i)=>T(14,122+36*i,n,'start','ink',12)+R(14,128+36*i,200,12,'tint',3)+R(14,128+36*i,200*v/1.2,12,k,3)+T(286,139+36*i,fmt(v,3)+' V','end',k,15)).join(''),
        eq:ok?'Both meters <em>agree</em>':`Off by <em>${fmt(Math.abs(m/r-1)*100,2)}%</em>`,say:[['E8A05','With a true-RMS calculating meter, <b>RMS is measured for both sinusoidal and non-sinusoidal signals</b>.'],['','An ordinary meter averages the wave and assumes it is a sine. For any other shape its number is wrong.']]};
    }
    const e=env[s.v],rt={voice:2.5,punchy:4,tone:1}[s.v],A=42*Math.sqrt(s.gain/10);let d='M14 60',b='';for(let x=0;x<=272;x+=1.5)d+=` L${(14+x).toFixed(1)} ${(60-A*e(x)).toFixed(1)}`;for(let x=272;x>=0;x-=1.5)b+=` L${(14+x).toFixed(1)} ${(60+A*e(x)).toFixed(1)}`;
    const W=s.gain*100;return{g:R(14,8,272,104,'face',4,1,'line',1)+P(d+b+' Z','blue',1,'','blue',.8)+[['PEP',W,'red'],['average',W/rt,'blue']].map(([n,v,k],i)=>T(62,136+26*i,n,'end','ink',12)+R(70,126+26*i,150*v/1000,13,k,2)+T(286,137+26*i,fmt(v,3)+' W','end',k,14)).join(''),
      eq:`PEP to average: <em>${rt} to 1</em>`,say:[['E8A06','An unprocessed single-sideband voice has peaks about <b>2.5 to 1</b> over its average power.'],['E8A07','What sets the ratio is <b>speech characteristics</b>: how peaky the voice is. Move the gain and both bars change together, but the ratio stays.']]};
  }});
};
