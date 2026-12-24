/* x-filter-types: response families, single resonators for a repeater duplexer, and shape factor.
   presets: tab curve|dup|shape, k butter|cheb|ellip, res lc|hel|cav, n poles 2-10, off kHz to the neighbour */
WIDGETS['x-filter-types']=(el,c)=>{
  const{T,L,R,C,P,A,plot}=XG;
  const sn=(u,k)=>{const a=[1],cc=[k];let b=Math.sqrt(1-k*k);while(cc[cc.length-1]>1e-9){const i=a.length-1;cc.push((a[i]-b)/2);const an=(a[i]+b)/2;b=Math.sqrt(a[i]*b);a.push(an)}let N=a.length-1,p=2**N*a[N]*u;for(;N>0;N--)p=(p+Math.asin(cc[N]/a[N]*Math.sin(p)))/2;return Math.sin(p)};
  const K=k=>{let a=1,b=Math.sqrt(1-k*k);for(let i=0;i<9;i++)[a,b]=[(a+b)/2,Math.sqrt(a*b)];return Math.PI/2/a},kk=.8,zs=[2,4].map(m=>sn(m*K(kk)/5,kk)),el5=w=>w*zs.reduce((p,z)=>p*(w*w-z*z)/(1-kk*kk*z*z*w*w),1),e1=el5(1);
  const ep=Math.sqrt(10**.1-1),F={butter:w=>1+ep*ep*w**10,cheb:w=>1+ep*ep*(16*w**5-20*w**3+5*w)**2,ellip:w=>1+ep*ep*(el5(w)/e1)**2},NM={butter:'Butterworth',cheb:'Chebyshev',ellip:'Elliptical'};
  lab(el,c,{title:'Compare the curves',lead:'All three filters use five sections. They spend them differently.',
  tabs:{curve:'Filter shapes',dup:'VHF and UHF',shape:'Shape factor'},D:{k:'butter',res:'lc',n:4,off:3},h:184,
  ui:[{k:'k',opts:NM,tab:'curve'},{k:'res',opts:{lc:'Coil and capacitor',hel:'Helical',cav:'Cavity'},tab:'dup'},{k:'n',t:'Filter sections',min:2,max:10,tab:'shape'},{k:'off',t:'Neighbor signal',min:1.5,max:6,step:.1,tab:'shape',u:v=>v+' kHz away'}],
  draw(s){
    const Y=d=>18+Math.min(140,d<=3?d*12:36+(d-3)*1.75);
    if(s.tab==='curve'){
      const X=w=>40+w*98,g0=Object.keys(F).map(k=>k===s.k?'':P(plot(x=>Y(10*Math.log10(F[k]((x-40)/98))),40,286,600),'line',1.5)).join('');
      return{g:R(40,14,246,144,'face',3,1,'line',1)+R(40,14,98,144,'ok',0,.1)+L(138,14,138,158,'mute',1,'3 3')+g0+P(plot(x=>Y(10*Math.log10(F[s.k]((x-40)/98))),40,286,900),'blue')+T(89,174,'passband')+T(212,174,'stop band')+T(36,24,'0 dB','end')+T(36,57,'-3','end')+T(36,104,'-30','end')+T(36,156,'-60','end'),
        eq:{butter:'Butterworth: <em>flat</em>, gentle slope',cheb:'Chebyshev: <em>ripple</em>, sharp cutoff',ellip:'Elliptical: <em>notches</em>, sharpest cutoff'}[s.k],say:[
        s.k==='cheb'&&['E7C05','Ripple in the passband and a sharp cutoff: <b>a Chebyshev filter</b>.'],s.k==='ellip'&&['E7C06','An elliptical filter has an <b>extremely sharp cutoff with one or more notches in the stop band</b>.'],s.k==='butter'&&['','A Butterworth has no ripple at all. It pays with a slow slope.'],['','The top 3 dB are stretched here so that you can see the ripple. Grey: the other two.']]};
    }
    if(s.tab==='dup'){
      const Q={lc:100,hel:500,cav:5000}[s.res],nm={lc:'coil and capacitor',hel:'helical',cav:'cavity'}[s.res],X=f=>40+246*(f-145.8)/1.8,at=f=>10*Math.log10(1+(2*Q*(f-146.34)/146.34)**2),y=d=>20+d*3,a=at(146.94);
      return{g:R(40,14,246,140,'face',3,1,'line',1)+P(plot(x=>y(at(145.8+(x-40)/246*1.8)),40,286,900),'blue')+L(X(146.94),20,X(146.94),154,'red',2,'4 3')+C(X(146.94),y(a),6,'red','card')+T(X(146.34),170,'receive 146.34','middle','blue')+T(X(146.94)+4,170,'transmit 146.94','middle','red')+T(36,24,'0 dB','end')+T(36,114,'-30','end'),eq:`Own transmitter cut by <em>${fmt(a,2)} dB</em>`,say:[
        ['E7C10','A 2-meter repeater listens 600 kHz from its own transmitter. Only very high Q is that sharp, so the duplexer uses <b>a cavity filter</b>, usually several in a row.'],['E7C08','Cavities for this band are too big for a radio. Inside VHF and UHF transceivers the usual band-pass or notch filter is <b>a helical filter</b>: a coil in a small metal can.']]};
    }
    const r=(1e6/(10**.6-1))**(1/(2*s.n)),bw=2.4,B=v=>10*Math.log10(1+(10**.6-1)*(Math.abs(v)/(bw/2))**(2*s.n)),X=v=>150+v*21,y=d=>18+Math.min(75,d)*1.8,a=B(s.off);
    return{g:R(24,14,252,138,'face',3,1,'line',1)+P(plot(x=>y(B((x-150)/21)),24,276,600)+'','blue')+L(X(-bw/2),y(6),X(bw/2),y(6),'ok',3)+(bw*r/2<6?L(X(-bw*r/2),y(60),X(bw*r/2),y(60),'red',3):'')+T(150,y(6)+16,'6 dB wide','middle','ok')+T(150,y(60)-6,'60 dB wide','middle','red')+L(X(s.off),18,X(s.off),152,'ink',1.5,'3 3')+C(X(s.off),y(a),6,'ink','card')+T(150,170,`neighbor cut by ${fmt(a,2)} dB`,'middle','ink',13),eq:`${fmt(bw*r,3)} / ${bw} = shape factor <em>${fmt(r,2)}</em>`,say:[['E7C11','<b>Shape factor</b> compares the width far down the skirts with the width at the top. Closer to 1 means steeper sides and better rejection of adjacent channels.'],['','Add sections and watch the skirts close in.']]};
  }});
};
