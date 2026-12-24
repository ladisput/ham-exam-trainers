/* x-comparators-logic: a comparator with noise and hysteresis, CMOS threshold, pull-up resistor, tri-state bus, logic families, FPGA.
   presets: tab cmp|cm|pull|bus|fam|fpga, nz 0-100, hy 0-100, vdd volts, vin % of supply, rp none|up|down, sw (switch closed), d1 d2 0|1|z, fm cmos|bic|nmos|ttl|ecl, hd and|or|xor */
WIDGETS['x-comparators-logic']=(el,c)=>{
  const{T,L,R,C,P,plot,A,res,gnd}=XG,nzf=i=>Math.sin(i*2.7)*.5+Math.sin(i*1.31+1)*.3+Math.sin(i*4.3+2)*.35;
  lab(el,c,{title:'High, low, or neither',lead:'Everything here is about deciding whether a voltage counts as a 1 or a 0.',
  tabs:{cmp:'Comparator',cm:'CMOS input',pull:'Pull-up',bus:'Tri-state',fam:'Families',fpga:'FPGA'},D:{nz:50,hy:0,vdd:5,vin:30,rp:'none',sw:false,d1:'1',d2:'0',fm:'ttl',hd:'and'},h:s=>({cmp:180,cm:150,pull:150,bus:140,fam:130,fpga:140})[s.tab],
  ui:[{k:'nz',t:'Noise on the input',min:0,max:100,step:5,tab:'cmp',u:v=>v+'%'},{k:'hy',t:'Hysteresis',min:0,max:100,step:5,tab:'cmp',u:v=>v?v+'%':'none'},
    {k:'vdd',t:'Supply voltage',min:3,max:15,step:1,tab:'cm',u:v=>v+' V'},{k:'vin',t:'Input',min:0,max:100,step:1,tab:'cm',u:(v,s)=>fmt(v*s.vdd/100,2)+' V'},
    {k:'rp',opts:{none:'No resistor',up:'Pull-up',down:'Pull-down'},tab:'pull'},{k:'sw',tog:'Switch closed',tab:'pull'},
    {k:'d1',opts:{0:'A: 0',1:'A: 1',z:'A: high-Z'},tab:'bus'},{k:'d2',opts:{0:'B: 0',1:'B: 1',z:'B: high-Z'},tab:'bus'},
    {k:'fm',opts:{cmos:'CMOS',bic:'BiCMOS',nmos:'NMOS',ttl:'Schottky TTL',ecl:'ECL'},tab:'fam'},{k:'hd',opts:{and:'a & b',or:'a | b',xor:'a ^ b'},tab:'fpga'}],
  draw(s){
    if(s.tab==='cmp'){
      const N=300,h=s.hy*.2,y0=62,v=i=>40*Math.sin(i/N*4*Math.PI-.6)+s.nz*.17*nzf(i);let st=v(0)>0,k=0,a='',b='';
      for(let i=0;i<=N;i++){const x=30+i*.85,q=v(i);if(!st&&q>h||st&&q<-h){st=!st;k++}a+=(i?'L':'M')+x.toFixed(1)+' '+(y0-q).toFixed(1);b+=(i?`H${x.toFixed(1)} V`:`M${x} `)+(st?132:164)}
      const ok=k<=4;
      return{g:R(30,8,255,108,'face',3,1,'line',1)+(h?R(30,y0-h,255,2*h,'okbg'):'')+L(30,y0-h,285,y0-h,'amber',1.8,'5 4')+(h?L(30,y0+h,285,y0+h,'amber',1.8,'5 4'):'')+P(a,'blue',1.6)+P(b,ok?'ok':'red',2)+T(26,y0+4,'in','end','ink',12)+T(26,152,'out','end','ink',12)+T(284,127,h?'dashed: two thresholds':'dashed: threshold','end','ink',11),
        eq:`The output flips <em>${k} times</em>`,ok:ok?'Clean: one flip for each real crossing.':'',no:ok?'':'Chatter: the noise keeps crossing the threshold.',say:[
        ['E6C01','Hysteresis splits the threshold in two, <b>to prevent input noise from causing unstable output signals</b>. Once it has flipped, noise is too small to flip it back.'],
        ['E6C02','Each time the input crosses the threshold voltage, <b>the comparator changes its output state</b>. That is all a comparator does.']]};
    }
    if(s.tab==='cm'){
      const v=s.vin,hi=v>50,m=Math.abs(v-50),y=p=>132-p*1.1;
      return{g:R(60,22,50,110,'face',2,1,'ink',1.5)+R(60,22,50,55,'okbg')+R(60,77,50,55,'badbg')+L(52,77,200,77,'amber',2.5,'5 4')+T(56,28,`${s.vdd} V`,'end','ink',12)+T(56,134,'0 V','end','ink',12)+T(85,48,'1','middle','ok',18)+T(85,112,'0','middle','red',18)+T(128,72,`threshold ${fmt(s.vdd/2,3)} V`,'start','ink',12)+C(110,y(v),6,'blue','card')+L(116,y(v),150,y(v),'blue',2)+R(214,60,46,34,'card',3,1,'ink',2)+T(237,83,hi?1:0,'middle',hi?'ok':'red',18)+T(237,110,'reads as')+T(192,144,`noise needed to flip it: ${fmt(m*s.vdd/100,2)} V`,'middle','ink',12),
        eq:`Threshold: <em>half of ${s.vdd} V</em>`,say:[['E6C06','CMOS shrugs off noise because <b>the input switching threshold is about half the power supply voltage</b>. That leaves the widest margin on both sides.'],['','Raise the supply and the margin grows with it.']]};
    }
    if(s.tab==='pull'){
      const cl=s.sw,up=s.rp==='up',dn=s.rp==='down',sup=dn,v=cl?(sup?1:0):up?1:dn?0:null;
      let g=L(60,14,240,14,'red',2.5)+T(54,18,'+5 V','end','red',12)+L(120,70,200,70,'ink',2.5)+C(120,70,3,'ink')+R(200,52,60,36,'card',3,1,'ink',2)+T(230,48,'logic input','middle','mute',10)+T(230,76,v===null?'?':v,'middle',v===null?'red':'ok',20);
      const swt=(a,b)=>L(120,a,120,a+12,'ink',2.5)+L(120,b-12,120,b,'ink',2.5)+(cl?L(120,a+12,120,b-12,'ink',2.5):L(120,b-12,134,a+14,'ink',2.5))+C(120,a+12,2.5,'ink')+C(120,b-12,2.5,'ink'),rr=(a,b)=>res(120,(a+b)/2,b-a,1,'blue');
      g+=dn?swt(14,70)+rr(70,126)+gnd(120,126):(up?rr(14,70):'')+swt(70,126)+gnd(120,126);
      return{g:g+T(150,60,up||dn||cl?'':'floating','start','red',11),eq:v===null?'Input is <em>floating</em>':`Input is a solid <em>${v}</em>`,ok:v===null?'':cl?'The switch decides.':'The resistor decides.',no:v===null?'With the switch open nothing sets the voltage. It could read anything.':'',say:[['E6C07','A pull-up or pull-down resistor is <b>a resistor connected to the positive or negative supply used to establish a voltage when an input or output is an open circuit</b>.'],['',dn?'Pull-down: open reads 0.':'Pull-up: open reads 1, closed reads 0.']]};
    }
    if(s.tab==='bus'){
      const a=String(s.d1),b=String(s.d2),za=a==='z',zb=b==='z',cf=!za&&!zb&&a!==b,v=za?(zb?null:b):a,dev=(x,n,q)=>R(x,20,70,40,q==='z'?'tint':'card',4,1,q==='z'?'line':'ink',2)+T(x+35,38,n,'middle','ink',13)+T(x+35,54,q==='z'?'high-Z':q,'middle',q==='z'?'mute':'blue',13)+(q==='z'?L(x+35,60,x+35,70,'mute',2)+L(x+35,82,x+35,96,'mute',2)+L(x+35,82,x+48,70,'mute',2):L(x+35,60,x+35,96,cf?'red':'blue',3));
      return{g:dev(30,'A',a)+dev(200,'B',b)+L(16,96,284,96,cf?'red':v===null?'mute':'blue',5)+T(150,122,cf?'fight on the wire':v===null?'nobody is driving':`the shared wire carries ${v}`,'middle',cf?'red':'ink',13),
        eq:cf?'<em>Conflict</em>':za||zb?(v===null?'Everyone <em>let go</em>':`${za?'B':'A'} has the wire <em>to itself</em>`):'They <em>happen to agree</em>',ok:!cf&&(za!==zb)?'High impedance means disconnected.':'',no:cf?'One output pulls up while the other pulls down.':'',say:[['E6C03','Tri-state logic means <b>logic devices with 0, 1, and high-impedance output states</b>. The third state lets go of the wire so another chip can use it.'],['','It is still ordinary binary. Nothing counts in threes.']]};
    }
    if(s.tab==='fam'){
      const F={cmos:['CMOS',.95,.35,.06],bic:['BiCMOS',.95,.92,.2],nmos:['NMOS',.95,.3,.45],ttl:['Schottky TTL',.35,.85,.6],ecl:['ECL',.45,.92,1]}[s.fm],row=(y,t,v,cl)=>T(128,y+13,t,'end','ink',12)+R(134,y,150,18,'face',3,1,'line',1)+R(134,y,150*v,18,cl,3);
      return{g:T(150,16,F[0],'middle','ink',15)+row(28,'input impedance',F[1],'blue')+row(58,'output drive',F[2],'blue')+row(88,'power consumption',F[3],F[3]<.1?'ok':'red')+T(209,122,'typical, not to scale'),
        eq:s.fm==='cmos'?'<em>Lowest power</em>':s.fm==='bic'?'<em>Best of both</em>':s.fm==='ecl'?'Fast, but <em>power hungry</em>':`More power <em>than CMOS</em>`,say:[
        ['E6C05','Of these families <b>CMOS</b> has the lowest power consumption. It draws almost nothing except while switching.'],
        ['E6C04','BiCMOS <b>has the high input impedance of CMOS and the low output impedance of bipolar transistors</b>. Low output impedance is the same thing as strong drive. It is not cheaper, and static can still kill it.']]};
    }
    const op={and:['&amp;','AND','M170 36 H194 A22 22 0 0 1 194 80 H170 Z'],or:['|','OR','M166 36 Q180 58 166 80 H184 Q208 78 220 58 Q208 38 184 36 Z'],xor:['^','XOR','M166 36 Q180 58 166 80 H184 Q208 78 220 58 Q208 38 184 36 Z M159 36 Q173 58 159 80']}[s.hd];
    return{g:R(10,30,112,56,'tint',4,1,'line')+T(18,50,'module gate(...)','start','mute',11)+T(18,70,`y = a ${op[0]} b;`,'start','blue',15)+A(126,58,142,58,'ink')+R(146,14,146,92,'none',4,1,'ink',2)+P(op[2],'ink',2.5,'','card')+L(150,46,170,46)+L(150,70,170,70)+L(218,58,286,58)+T(219,98,op[1]+' gate inside the FPGA','middle','ink',11)+T(66,104,'your text')+T(150,130,'change the text, get different hardware','middle','ink',12),
      eq:'Written, <em>not wired</em>',say:[['E6C09','An FPGA\'s configuration is designed in a <b>hardware description language (HDL)</b>, such as Verilog or VHDL.'],['','It looks like a program, but it describes a circuit. Machine and assembly language are for processors.']]};
  }});
};
