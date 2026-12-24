/* x-matching-networks: Pi, T and Pi-L with their response, and a two-step match on the impedance plane.
   presets: tab net|match, k pi|t|pil, f frequency relative to cutoff, r ohms, x ohms, can (cancel reactance), tr (transform resistance) */
WIDGETS['x-matching-networks']=(el,c)=>{
  const{T,L,R,C,P,A,plot,ind,cap,gnd}=XG;
  lab(el,c,{title:'Build the network',lead:'Series parts carry the signal along. Shunt parts lead it to ground. Which goes where decides everything.',
  tabs:{net:'Networks',match:'Matching a load'},D:{k:'pi',f:2,r:25,x:40,can:false,tr:false},h:s=>s.tab==='net'?206:200,
  ui:[{k:'k',opts:{pi:'Pi',t:'T',pil:'Pi-L'},tab:'net'},{k:'f',t:'Test signal',min:.25,max:4,log:1,tab:'net',u:v=>fmt(v,2)+' x cutoff'},{k:'r',t:'Load resistance',min:10,max:100,step:5,tab:'match',u:v=>v+' Ω'},{k:'x',t:'Load reactance',min:-80,max:80,step:5,tab:'match',u:v=>(v<0?'-j':'+j')+Math.abs(v)+' Ω'},{k:'can',tog:'1. Cancel the reactance',tab:'match'},{k:'tr',tog:'2. Change the resistance to 50 Ω',tab:'match'}],
  draw(s){
    if(s.tab==='net'){
      const y=26,hp=s.k==='t',n=s.k==='pil'?8:6,att=w=>10*Math.log10(1+(hp?1/w:w)**n),xs=s.k==='pil'?[86,170]:[92,208];let g=T(10,y+4,'in','start','ink',12)+T(290,y+4,'out','end','ink',12);
      if(hp)g+=L(28,y,60,y)+cap(100,y,80,0,'blue')+cap(200,y,80,0,'blue')+L(140,y,160,y)+L(240,y,264,y)+C(150,y,3)+ind(150,52,52,1,'red')+gnd(150,78);
      else{g+=L(28,y,xs[0],y)+ind((xs[0]+xs[1])/2,y,xs[1]-xs[0],0,'red');xs.forEach(x=>g+=C(x,y,3)+cap(x,52,52,1,'blue')+gnd(x,78));g+=s.k==='pil'?ind(214,y,xs[1]?88:0,0,'red')+L(256,y,264,y):L(xs[1],y,264,y)}
      const X=w=>40+240*(Math.log2(w)+2)/4,Y=a=>112+Math.min(60,a)*1.05,a=att(s.f);g+=R(40,108,240,68,'face',3,1,'line',1)+P(plot(x=>Y(att(2**((x-40)/60-2))),40,280),'ink')+(s.k==='pil'?P(plot(x=>Y(10*Math.log10(1+(2**((x-40)/60-2))**6)),40,280),'mute',1.5,'4 3'):'')+C(X(s.f),Y(a),6,'red','card')+T(36,116,'0 dB','end')+T(36,176,'-60','end')+[.25,.5,1,2,4].map(v=>T(X(v),190,v===1?'cutoff':v)).join('')+(s.k==='pil'?T(48,170,'dashed: plain Pi','start'):'');
      return{g,alt:`${s.k} network, ${hp?'high':'low'}-pass`,eq:{_:`${hp?'<em>High-pass</em>':'<em>Low-pass</em>'}: ${a<.5?'passes':fmt(a,2)+' dB down'}`,E7C03:`Second harmonic <em>${fmt(att(2),2)} dB</em> down`},say:[
        s.k==='pi'&&['E7C01','The Pi: <b>a capacitor is connected between the input and ground, another capacitor is connected between the output and ground, and an inductor is connected between the input and output</b>. It looks like the letter π.'],
        hp&&['E7C02','Series capacitors block low frequencies, and the shunt inductor leads them to ground. So this T is <b>high-pass</b>.'],
        s.k==='pil'&&['E7C07','Pi-L: <b>a Pi-network with an additional output series inductor</b>. L is for the extra inductor.'],
        s.k==='pil'&&['E7C03',`The extra inductor buys <b>greater harmonic suppression</b>. At twice the cutoff it takes off ${fmt(att(2),2)} dB, against 18 dB for the plain Pi.`],
        ['','Inductors pass lows. Capacitors pass highs. Trace the signal and you can work out any network.']]};
    }
    const X=v=>60+v*2,Y=v=>98-v,x2=s.can?0:s.x,r2=s.tr?50:s.r,ok=x2===0&&r2===50;let g=[0,25,50,75,100].map(v=>L(X(v),14,X(v),182,'line',1)+T(X(v),196,v)).join('')+L(60,98,266,98,'mute',1.5)+T(290,102,'R','end','ink',13)+T(54,24,'+j','end')+T(54,180,'-j','end')+C(X(50),98,10,'none','ok',2.5)+T(X(50)+14,90,'goal','start','ok',12);
    if(s.can&&s.x)g+=A(X(s.r),Y(s.x),X(s.r),98,'red');if(s.tr&&s.r!==50)g+=A(X(s.r),Y(x2),X(50),Y(x2),'blue');g+=C(X(r2),Y(x2),6,ok?'ok':'red','card')+C(X(s.r),Y(s.x),4,'mute');
    return{g,eq:`${r2} ${x2<0?'- j':'+ j'}${Math.abs(x2)} Ω${ok?': <em>matched</em>':''}`,ok:ok?'Pure 50 ohms.':'',say:[['E7C04','A matching circuit does two jobs: <b>it cancels the reactive part of the impedance and changes the resistive part to the desired value</b>.'],['','An inductive load (+j) is cancelled with capacitance, a capacitive one (-j) with inductance.']]};
  }});
};
