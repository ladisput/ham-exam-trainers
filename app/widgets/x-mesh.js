/* x-mesh: a hillside mesh where nodes switch on and off and the route re-forms, the gear and frequency that make a node, and what may be sent.
   presets: tab net|gear|msg, B C D (node on), eq router|vhf|echo|uhf, f hf|m60|catv|wifi, msg email|third|hide */
WIDGETS['x-mesh']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,N={A:[34,132],B:[96,62],C:[118,140],D:[196,48],E:[262,118]},IP={A:'10.7.1.1',B:'10.7.2.1',C:'10.7.3.1',D:'10.7.4.1',E:'10.7.5.1'},LK=['AB','AC','BC','BD','CD','CE','DE'];
  lab(el,c,{title:'Build a mesh',lead:'Your node is A and the shelter is E. Switch nodes off and on and see how the message still gets there.',
  tabs:{net:'Network',gear:'Gear',msg:'Messages'},D:{B:true,C:true,D:true,eq:'router',f:'wifi',msg:'email'},h:178,
  ui:[{k:'B',tog:'Node B (water tower)',tab:'net'},{k:'C',tog:'Node C (school)',tab:'net'},{k:'D',tog:'Node D (hilltop)',tab:'net'},
    {k:'eq',opts:{router:'Wireless router',vhf:'2 m rig, 1200 baud',uhf:'440 rig, 9600 baud',echo:'EchoLink PC'},tab:'gear'},{k:'f',opts:{wifi:'Wi-Fi frequencies',hf:'HF digital',m60:'60 meters',catv:'Cable TV channels'},tab:'gear'},
    {k:'msg',opts:{email:'Email',third:'Third party traffic',hide:'Encoded to hide its meaning'},tab:'msg'}],
  draw(s){
    const on=k=>k==='A'||k==='E'||s.tab!=='net'||s[k],up=LK.filter(l=>on(l[0])&&on(l[1]));
    if(s.tab==='gear'){
      const a=s.eq==='router',b=s.f==='wifi',ok=a&&b,f={wifi:'2.4 GHz',hf:'14 MHz',m60:'5373 kHz',catv:'cable only'}[s.f];
      const node=(x,n)=>R(x,56,64,38,'card',6,1,a?'ok':'red',2.5)+(a?L(x+12,56,x+6,34,'ink',2.5)+L(x+52,56,x+58,34,'ink',2.5):L(x+32,56,x+32,24,'ink',2.5))+T(x+32,79,n,'middle','ink',14);
      let g=node(34,'You')+node(202,'Node')+(ok?[0,1,2].map(i=>P(`M${112+i*10} ${88+i*4} a30 30 0 0 0 0 ${-36-i*8}`,'ok',2)).join('')+T(168,68,'linked','middle','ok',13):T(150,80,'✕','middle','red',26));
      g+=T(66,112,{router:'router with',vhf:'2 m transceiver',uhf:'440 transceiver',echo:'EchoLink PC'}[s.eq],'middle','ink',12)+T(66,126,{router:'custom firmware',vhf:'and modem',uhf:'and modem',echo:'(internet)'}[s.eq],'middle','ink',12)+T(234,112,f,'middle','ink',12)+T(150,160,ok?'cheap gear, new software, ham rules':'');
      return{g,eq:ok?'Node <em>on the air</em>':'No mesh here',no:!a?'That gear is too slow or not a radio node at all: a mesh needs a fast data radio in every node.':!b?{hf:'HF channels are far too narrow for network traffic.',m60:'One narrow 60 meter channel can\'t carry a network.',catv:'Those channels live inside a cable, not on the air.'}[s.f]:'',say:[
        ['E2C09','A node is commonly <b>a wireless router running custom firmware</b>. The firmware moves it onto amateur frequencies and adds the mesh software.'],
        ['E2C04','Mesh networks use <b>frequencies shared with various unlicensed wireless data services</b>, because that is what the routers were built for.']]};
    }
    const prev={A:null},q=['A'];while(q.length){const n=q.shift();for(const l of up)if(l.includes(n)){const m=l.replace(n,'');if(!(m in prev)){prev[m]=n;q.push(m)}}}
    const bad=s.tab==='msg'&&s.msg==='hide',path=[];if('E'in prev&&!bad)for(let n='E';n;n=prev[n])path.unshift(n);
    let g=P('M0 178 V150 Q50 140 90 86 Q130 150 160 110 Q196 50 220 90 Q250 140 300 128 V178 Z','none',0,'','tint');
    LK.forEach(l=>{const[a,b]=[N[l[0]],N[l[1]]],u=up.includes(l),i=path.indexOf(l[0]),r=i>=0&&(path[i+1]===l[1]||path[i-1]===l[1]);g+=L(...a,...b,r?'red':u?'ok':'line',r?4:2,u?'':'3 5')});
    for(const k in N){const[x,y]=N[k],o=on(k);g+=C(x,y,13,o?'card':'face',o?(path.includes(k)?'red':'ok'):'line',2.5)+T(x,y+5,k,'middle',o?'ink':'mute',14)+(o?T(x,k==='A'||k==='C'||k==='E'?y+27:y-18,IP[k],'middle','ink',11):T(x,k==='C'?y+27:y-18,'off','middle','mute',11))}
    if(s.tab==='msg')return{g:g+T(150,14,bad?'stays home':'delivered','middle',bad?'red':'ok',13),eq:bad?'<em>Not allowed</em> on the air':'Fine to send',ok:bad?'':'Anyone could read it if they listened, and that is the point.',no:bad?'Hiding the meaning is the problem, not the network.':'',say:[
      ['E1F09','What can\'t go over a mesh: <b>messages encoded to obscure their meaning</b>. It is still amateur radio, so no secrets.'],['','Email and third party traffic are fine.']]};
    return{g,alt:path.length?'Route '+path.join(' to '):'No route',eq:path.length?`Route: <em>${path.join(' → ')}</em>`:'No path to E',ok:path.length?(up.length<7?'A node is gone and the network simply re-formed.':''):'',no:path.length?'':'A can\'t reach E until some node in between is on.',say:[
      ['E8C15','Nobody draws this map. Each node uses <b>discovery and link establishment protocols</b>: it calls out, hears its neighbors, and links up by itself.'],
      ['E8C14','Every node has an <b>Internet Protocol (IP)</b> address, because this is a computer network that happens to use ham radio.']]};
  }});
};
