/* x-time-constants: RC charge/discharge curve against time, parts combined, series filter capacitors with equalizing resistors, step-start.
   presets: tab rc|eq|step, n = capacitors and resistors in parallel 1|2, C uF, R megohms, t in time constants, dir up|down, eqr, ss */
WIDGETS['x-time-constants']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res,cap,gnd}=XG;
  lab(el,c,{title:'Charge it up',lead:'A capacitor fills fast at first, then slower and slower. The time constant is the yardstick.',
  tabs:{rc:'RC curve',eq:'Series capacitors',step:'Step-start'},D:{n:'1',C:220,R:1,t:1,dir:'up',eqr:false,ss:false,sec:1},h:176,
  ui:[{k:'t',t:'Time',min:0,max:5,step:.1,tab:'rc',u:(v,s)=>`${fmt(v,2)} time constant${v===1?'':'s'}, ${fmt(v*s.R*s.C,4)} s`},{k:'dir',opts:{up:'Charge',down:'Discharge'},tab:'rc'},
    {k:'n',opts:{1:'One R, one C',2:'Two of each, in parallel'},tab:'rc'},{k:'C',t:'Each capacitor',min:10,max:500,step:10,tab:'rc',u:v=>v+' µF'},{k:'R',t:'Each resistor',min:.1,max:2,step:.1,tab:'rc',u:v=>fmt(v,2)+' MΩ'},
    {k:'eqr',tog:'Equal-value resistors across the capacitors',tab:'eq'},{k:'ss',tog:'Step-start circuit',tab:'step'}],
  draw(s){
    if(s.tab==='rc'){
      const two=String(s.n)==='2',Ct=two?s.C*2:s.C,Rt=two?s.R/2:s.R,tau=Ct*Rt,fn=t=>s.dir==='up'?1-Math.exp(-t):Math.exp(-t),X=t=>44+46*t,Y=v=>140-116*v,v=fn(s.t);
      const g=R(44,18,236,122,'face',4,1,'line',1)+[1,2,3,4,5].map(i=>L(X(i),18,X(i),140,'line',1)+T(X(i),154,i)).join('')+P(plot(x=>Y(fn((x-44)/46)),44,280))+L(X(s.t),140,X(s.t),Y(v),'red',1.5,'4 3')+L(44,Y(v),X(s.t),Y(v),'red',1.5,'4 3')+C(X(s.t),Y(v),6,'red','card')+T(40,Y(1)+4,'100%','end')+T(40,Y(0)+2,'0','end')+T(162,170,'time constants');
      return{g,eq:{_:`<em>${fmt(v*100,3)}%</em> after ${fmt(s.t,2)} time constant${s.t===1?'':'s'}`,E5B04:`440 µF x 0.5 MΩ = <em>220 seconds</em>`},say:[
        ['E5B01',`<b>One time constant</b> is the time to charge to 63.2% of the applied voltage, or to discharge to 36.8% of the starting voltage.`],
        ['E5B04',`${two?`Two ${s.C} µF capacitors in parallel add: ${Ct} µF. Two ${fmt(s.R,2)} MΩ resistors in parallel halve: ${fmt(Rt,2)} MΩ.`:`One capacitor of ${s.C} µF and one resistor of ${fmt(s.R,2)} MΩ.`} R x C = <b>${fmt(tau,4)} seconds</b> (megohms times microfarads gives seconds).`],
        ['','Adding a second one of each in parallel changes nothing: C doubles, R halves.']]};
    }
    if(s.tab==='eq'){
      const V=s.eqr?[1000,1000]:[1240,760];
      let g=P('M60 20 H190 M60 156 H190 M130 20 V32 M130 72 V104 M130 144 V156 M130 88 H190','ink',2)+cap(130,52,40,1)+cap(130,124,40,1)+T(56,24,'+2000 V','end','ink',12)+T(56,160,'0 V','end','ink',12);
      if(s.eqr)g+=P('M190 20 V32 M190 72 V104 M190 144 V156','blue',2)+res(190,52,40,1,'blue')+res(190,124,40,1,'blue');else g=g.replace('H190 M130 20','H130 M130 20').replace(' M130 88 H190','').replace('M60 156 H190','M60 156 H130');
      V.forEach((v,i)=>g+=T(230,56+72*i,v+' V','start',v>1100?'red':'ink',16));
      return{g,eq:s.eqr?'<em>1000 V</em> each':'1240 V and 760 V',ok:s.eqr?'The voltage splits evenly.':'',no:s.eqr?'':'Real capacitors leak unequally, so one takes more than its share and can fail.',say:[
        ['E7D14','Equal-value resistors across the capacitors do three jobs: they <b>equalize the voltage across each capacitor</b>, they <b>discharge the capacitors when voltage is removed</b>, and they <b>provide a minimum load on the supply</b>. All these choices are correct.']]};
    }
    const V=x=>s.ss?1-Math.exp(-x*3.2):1-Math.exp(-x*40),I=x=>s.ss?.22*Math.exp(-x*3.2):Math.exp(-x*40),X=x=>40+240*x;
    return{g:R(40,16,240,130,'face',4,1,'line',1)+P(plot(x=>140-100*V((x-40)/240),40,280,300))+P(plot(x=>140-118*I((x-40)/240),40,280,300),'red')+T(276,34,'capacitor voltage','end','blue',12)+T(s.ss?110:52,s.ss?108:60,'inrush current','start','red',12)+T(160,162,'the first moments after switch-on'),
      eq:s.ss?'Capacitors charge <em>gradually</em>':'Full inrush at switch-on',ok:s.ss?'The current stays small.':'',no:s.ss?'':'An empty capacitor looks like a short circuit, so the current spikes.',say:[
      ['E7D15','In a high-voltage supply, a step-start circuit is there <b>to allow the filter capacitors to charge gradually</b>. It feeds them through a resistance first, then switches to full voltage.']]};
  }});
};
