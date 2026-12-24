/* x-satellite-bands: tap a band to see whether space stations may use it; build a mode designator from uplink and downlink.
   presets: tab al|md, rg hf|vhf|uhf, b band key, up V|U|L|S, dn V|U|L|S */
WIDGETS['x-satellite-bands']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,G={hf:[['80',0],['40',1],['30',0],['20',1],['17',2],['15',1],['12',2],['10',1]],vhf:[['6',0],['2',1],['1.25',0]],uhf:[['70',1],['33',0],['23',0],['13',1]]},M={V:['2 m','145 MHz'],U:['70 cm','435 MHz'],L:['23 cm','1.2 GHz'],S:['13 cm','2.4 GHz']};
  const all=o=>Object.fromEntries(o.map(k=>[k,`${k} = ${M[k][0]}`])),sat=(x,y)=>R(x-9,y-8,18,16,'card',2,1,'ink',2)+R(x-36,y-6,24,12,'tint',1,1,'ink',1.5)+R(x+12,y-6,24,12,'tint',1,1,'ink',1.5);
  lab(el,c,{title:'Up on one band, down on another',lead:'Build a satellite\'s mode letters, then see which bands have room for space stations.',
  tabs:{md:'Mode letters',al:'Which bands'},D:{up:'U',dn:'V',rg:'hf'},h:s=>s.tab==='md'?166:128,
  ui:[{k:'up',t:'Uplink',opts:Object.fromEntries(['V','U','L','S'].map(k=>[k,`Up ${k}`])),tab:'md'},{k:'dn',t:'Downlink',opts:Object.fromEntries(['V','U','L','S'].map(k=>[k,`Down ${k}`])),tab:'md'},
    {k:'rg',opts:{hf:'HF',vhf:'VHF',uhf:'UHF'},tab:'al'}],
  draw(s){
    if(s.tab==='md'){
      const u=M[s.up],d=M[s.dn],same=s.up===s.dn,LS=/[LS]/.test(s.up)||/[LS]/.test(s.dn);
      return{g:sat(150,26)+A(66,128,128,46,'red',3)+A(172,46,234,128,'blue',3)+T(78,78,`${s.up}: ${u[0]}`,'end','red',15)+T(78,94,u[1],'end','red',11)+T(222,78,`${s.dn}: ${d[0]}`,'start','blue',15)+T(222,94,d[1],'start','blue',11)+T(56,146,'you transmit','middle','ink',12)+T(244,146,'you receive','middle','ink',12)+L(20,152,280,152,'line',2)+T(150,130,`${s.up}/${s.dn}`,'middle','ink',30),
        eq:`Mode <em>${s.up}/${s.dn}</em>`,no:same?'Up and down on the same band: the satellite would deafen itself.':'',say:[
        ['E2A04','A satellite\'s mode is <b>the satellite\'s uplink and downlink frequency bands</b>. It has nothing to do with the orbit.'],
        ['E2A05',`The letters specify <b>the uplink and downlink frequency ranges</b>, uplink first: ${s.up} up is ${u[0]}, ${s.dn} down is ${d[0]}.`],
        ['E2A09','L band and S band are <b>the 23- and 13-centimeter bands</b>. L comes before S, and 23 cm is the lower frequency.']]};
    }
    const B=G[s.rg],w=268/B.length,un=s.rg==='uhf'?' cm':' m';
    const nm={hf:['E1D07','40, 20, 15, 10 m','On HF, space stations have <b>40 meters, 20 meters, 15 meters, and 10 meters</b>. 30 m has no space station allocation, so an answer with it is wrong. (17 and 12 m are open too, but no answer lists them with these four.)'],vhf:['E1D08','2 m only','On VHF it is <b>2 meters</b> alone. Not 6 m and not 1.25 m.'],uhf:['E1D09','70 cm and 13 cm','On UHF the answer is <b>70 centimeters and 13 centimeters</b>. 33 cm is the decoy.']}[s.rg];
    return{g:T(150,16,'space stations allowed','middle','ok',12)+B.filter(b=>b[0]!=='23').map(([n,on],i,X)=>{const w=268/X.length,x=16+i*w;return R(x+2,on===1?28:52,w-4,on===1?66:42,on?'okbg':'tint',3,1,on===1?'ok':'line')+T(x+w/2,on===1?66:78,n,'middle',on?'ok':'mute',s.rg==='hf'?15:20)}).join('')+T(150,116,s.rg==='uhf'?'centimeter bands in the question':'meter bands in the question'),
      eq:`${s.rg.toUpperCase()}: <em>${nm[1]}</em>`,say:[[nm[0],nm[2]]]};
  }});
};
