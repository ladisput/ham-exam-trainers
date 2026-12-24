/* x-db-chains: dB staircase for ERP/EIRP and for a receiver's link margin; dBi vs. dBd.
   presets: tab erp|link|ref, w watts, l1 feed line, l2 duplexer, l3 circulator (dB), g gain, u dBd|dBi; tx dBm, ga antenna gains, cl cable loss, pl path loss, mds dBm, snr dB; gi dBi */
WIDGETS['x-db-chains']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,sg=v=>v===0?'0':(v>0?'+':'')+fmt(v,4);
  lab(el,c,{title:'Add up the dB',lead:'Gains step up, losses step down. Turn the answer into watts only once, at the end.',
  tabs:{erp:'Radiated power',link:'Link margin',ref:'dBi or dBd'},D:{w:100,l1:2,l2:2,l3:0,g:6,u:'dBd',tx:40,ga:10,cl:3,pl:130,mds:-103,snr:6,gi:6},h:s=>s.tab==='ref'?130:178,
  ui:[{k:'w',t:'Transmitter',min:10,max:500,step:10,tab:'erp',u:v=>v+' W'},{k:'l1',t:'Feed line loss',min:0,max:6,step:.1,tab:'erp',u:v=>fmt(v,2)+' dB'},{k:'l2',t:'Duplexer loss',min:0,max:6,step:.1,tab:'erp',u:v=>fmt(v,2)+' dB'},{k:'l3',t:'Circulator loss',min:0,max:3,step:.1,tab:'erp',u:v=>fmt(v,2)+' dB'},{k:'g',t:'Antenna gain',min:0,max:15,step:.5,tab:'erp',u:(v,s)=>v+' '+s.u},{k:'u',opts:{dBd:'Gain in dBd',dBi:'Gain in dBi'},tab:'erp'},
    {k:'tx',t:'Transmit power',min:20,max:62,step:1,tab:'link',u:v=>`+${v} dBm (${fmt(10**(v/10)/1000,3)} W)`},{k:'ga',t:'Antenna gains, total',min:0,max:30,tab:'link',u:v=>v+' dBi'},{k:'cl',t:'Cable loss',min:0,max:10,tab:'link',u:v=>v+' dB'},{k:'pl',t:'Path loss',min:80,max:160,tab:'link',u:v=>v+' dB'},{k:'mds',t:'Receiver MDS',min:-130,max:-80,tab:'link',u:v=>v+' dBm'},{k:'snr',t:'Required signal-to-noise',min:0,max:20,tab:'link',u:v=>v+' dB'},
    {k:'gi',t:'Gain over isotropic',min:0,max:15,step:.5,tab:'ref',u:v=>fmt(v,3)+' dBi'}],
  draw(s){
    const stairs=(st,lo,hi,h)=>{const Y=v=>14+h*(hi-v)/(hi-lo),bw=272/st.length;let v=0,g='';st.forEach(([n,d,abs],i)=>{const a=abs?d:v,b=abs?d:v+d,x=16+i*bw;if(!abs){g+=R(x+5,Math.min(Y(a),Y(b)),bw-10,Math.max(2,Math.abs(Y(a)-Y(b))),d>=0?'blue':'red',2)}else g+=L(x+4,Y(b),x+bw-4,Y(b),'ink',4);if(i<st.length-1)g+=L(x+bw-5,Y(b),x+bw+5,Y(b),'mute',1.5);g+=T(x+bw/2,h+34,n,'middle','mute',10)+T(x+bw/2,h+48,abs?fmt(d,4):sg(d),'middle',abs?'ink':d>=0?'blue':'red',13);v=b});return[g,v,Y]};
    if(s.tab==='erp'){
      const net=s.g-s.l1-s.l2-s.l3,W=s.w*10**(net/10),hi=Math.max(2,s.g-0),lo=-(s.l1+s.l2+s.l3)-1,nm=s.u==='dBd'?'ERP':'EIRP';
      const[g,,Y]=stairs([['feed line',-s.l1],['duplexer',-s.l2],['circulator',-s.l3],['antenna',s.g]].filter(x=>x[1]||x[0]==='antenna'),lo,Math.max(hi,net+1),104);
      return{g:L(16,Y(0),288,Y(0),'mute',1,'4 3')+T(18,Y(0)-5,`transmitter, ${s.w} W`,'start')+g+T(150,172,`net ${sg(net)} dB`,'middle','ink',14),
        eq:{_:`${nm} = <em>${fmt(W,3)} watts</em>`,E9A03:'<em>Effective radiated power</em>'},say:[
        ['E9A02|E9A06|E9A07',`Add the dB first: ${fmt(s.g,3)} - ${fmt(s.l1,2)} - ${fmt(s.l2,2)}${s.l3?` - ${fmt(s.l3,2)}`:''} = ${sg(net)} dB. Then ${s.w} W x 10^(${fmt(net,3)}/10) = ${s.w} x ${fmt(10**(net/10),3)} = <b>${fmt(W,3)} watts</b> ${nm}.`],
        ['E9A03','<b>Effective radiated power</b> is the figure that takes into account all gains and losses.'],
        ['','Gain in dBd (over a dipole) gives ERP. Gain in dBi (over isotropic) gives EIRP. The arithmetic is the same.']]};
    }
    if(s.tab==='link'){
      const rx=s.tx+s.ga-s.cl-s.pl,need=s.mds+s.snr,m=rx-need,lo=Math.min(rx,s.mds)-8;
      const[g,,Y]=stairs([['transmit',s.tx,1],['antennas',s.ga],['cable',-s.cl],['path',-s.pl],['received',rx,1]],lo,s.tx+s.ga+4,104);
      return{g:R(16,Y(need),272,Math.max(0,118-Y(need)),'red',0,.13)+L(16,Y(need),288,Y(need),'red',1.5,'4 3')+T(20,Y(need)-4,`needed: ${need} dBm`,'start','red',11)+g+T(150,172,`margin ${sg(m)} dB`,'middle',m>=0?'ok':'red',14),
        eq:{_:`Margin: <em>${sg(m)} dB</em>`,E4D13:`Received: <em>${fmt(rx,4)} dBm</em>`},ok:m>=0?'The signal clears the bar.':'',no:m<0?'Not enough signal to work with.':'',say:[
        ['E4D13',`Received = ${s.tx} + ${s.ga}${s.cl?` - ${s.cl}`:''} - ${s.pl} = <b>${rx} dBm</b>. Both antennas count, one at each end.`],
        ['E4D12',`Needed = MDS plus the required signal-to-noise = ${s.mds} + ${s.snr} = ${need} dBm. Link margin = ${rx} - (${need}) = <b>${sg(m)} dB</b>.`]]};
    }
    const X=v=>30+14*v,dd=s.gi-2.15;
    return{g:L(20,60,290,60,'mute',2)+C(X(0),60,5,'mute')+T(X(0),80,'isotropic')+C(X(2.15),60,5,'blue')+T(X(2.15)+4,48,'dipole 2.15','middle','blue')+C(X(s.gi),60,7,'red','card')+T(X(s.gi),28,`antenna ${s.gi} dBi`,s.gi>12?'end':s.gi<3?'start':'middle','red',13)+(Math.abs(dd)>.4?A(X(2.15),98,X(s.gi),98,'red',2):'')+T(150,122,`${fmt(dd,3)} dB over the dipole`,'middle','ink',14),
      eq:`${s.gi} - 2.15 = <em>${fmt(dd,3)} dB</em>`,say:[['E9A12',`A dipole already has 2.15 dB over isotropic. So ${s.gi} dBi is only ${s.gi} - 2.15 = <b>${fmt(dd,3)} dB</b> over a dipole.`],['','Compared to a dipole the number is always the smaller one.']]};
  }});
};
