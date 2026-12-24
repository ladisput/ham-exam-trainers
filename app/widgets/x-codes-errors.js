/* x-codes-errors: binary and Gray counters side by side, a character with a parity bit that gets damaged on the way (ARQ asks again), and words sent in Baudot and ASCII.
   presets: tab gray|par|code, n 0-15, bad bits damaged 0-3, arq, word lower|cap|mix */
WIDGETS['x-codes-errors']=(el,c)=>{
  const{T,L,R,C,P,A}=XG,box=(x,y,b,k,w=26,h=28,o)=>R(x,y,w,h,k||(b==='1'?'blue':'face'),4,1,o||'line',o?2.5:1)+T(x+w/2,y+h/2+5,b,'middle',k||b==='1'?'card':'ink',14);
  const FG={2:'11001',7:'11100',3:'10000'};
  lab(el,c,{title:'Flip the bits',lead:'Count, damage a character on the way, or spell a word. See what each code can and can\'t do.',
  tabs:{gray:'Gray code',par:'Errors',code:'Characters'},D:{n:7,bad:1,arq:false,word:'mix'},h:186,
  ui:[{k:'n',t:'Count',min:0,max:15,tab:'gray',u:v=>v},{k:'bad',t:'Bits damaged on the way',min:0,max:3,tab:'par',u:v=>v},{k:'arq',tog:'ARQ',tab:'par'},{k:'word',opts:{lower:'ham',cap:'Ham',mix:'K7R2'},tab:'code'}],
  draw(s){
    if(s.tab==='gray'){
      const b=v=>v.toString(2).padStart(4,'0'),G=v=>b(v^(v>>1)),nx=(s.n+1)%16,row=(y,f)=>{const p=f(s.n),q=f(nx);let d=0,g='';for(let i=0;i<4;i++){const ch=p[i]!==q[i];d+=ch;g+=box(84+i*31,y,p[i])+box(84+i*31,y+34,q[i],0,26,28,ch?'red':'')}return[g,d]};
      const[a,da]=row(24,b),[g2,db]=row(114,G);
      return{g:T(14,42,'Binary','start','ink',14)+T(14,132,'Gray','start','ink',14)+T(76,43,s.n,'end')+T(76,77,nx,'end')+T(76,133,s.n,'end')+T(76,167,nx,'end')+a+g2+L(14,103,286,103,'line',1)+T(286,60,`${da} bit${da>1?'s':''} change`,'end',da>1?'red':'ink',13)+T(286,150,'1 bit changes','end','ok',13),
        eq:`${s.n} to ${nx}: Gray changes <em>1 bit</em>`,say:[['E8C09','<b>Gray code</b> allows only one bit to change between sequential code values. If a bit is misread, you land on the value next door instead of somewhere wild.'],['',s.n===7?'Plain binary has to change all four bits here. Slide the count and compare.':`Plain binary changes ${da} here. Going from 7 to 8 it changes all four.`]]};
    }
    if(s.tab==='par'){
      const B='1001011',par=[...B].filter(x=>x==='1').length%2,full=B+par,hit=[2,5,3].slice(0,s.bad),rx=[...full].map((x,i)=>hit.includes(i)?(x==='1'?'0':'1'):x),odd=rx.filter(x=>x==='1').length%2,det=odd===1,again=s.arq&&det;
      const row=(y,bits,h)=>[...bits].map((x,i)=>box(40+i*30,y,x,i===7?(x==='1'?'ok':''):0,26,28,h&&h.includes(i)?'red':'')).join('');
      let g=T(40,14,'sent','start','ink',12)+T(276,14,'parity bit','end','ok',12)+row(20,full)+A(150,54,150,76,s.bad?'red':'mute')+T(162,70,s.bad?'noise on the way':'clean path','start',s.bad?'red':'mute',12)+row(82,rx,hit)+T(40,128,`${rx.filter(x=>x==='1').length} ones: ${odd?'odd, so something broke':'even, as it should be'}`,'start',odd?'red':'ok',13);
      g+=T(40,154,again?'“Please repeat” → sent again → received clean':s.arq?'no error noticed, no repeat requested':det?'error known, but not which bit':s.bad?'two mistakes cancel out: missed':'accepted','start',again?'ok':'ink',12);
      return{g,eq:{_:s.bad===0?'No damage':det?'Error <em>detected</em>':'Error <em>missed</em>',E8C08:'Detected? <em>Ask again</em>'},ok:again?'The second copy arrived clean.':'',no:s.bad===2?'Two flipped bits leave the count even, so parity sees nothing wrong.':'',say:[
        ['E8D06','The parity bit makes the number of ones even. So <b>some types of errors can be detected</b>: one flipped bit, or three. Not two, and nothing is repaired.'],
        ['E8C08','ARQ (automatic repeat request) corrects by repeating: <b>if errors are detected, a retransmission is requested</b>.']]};
    }
    const w={lower:'ham',cap:'Ham',mix:'K7R2'}[s.word],bd=[];let m='L';for(const ch of w){const f=/\d/.test(ch);if(f&&m==='L'){bd.push(['FIGS','11011']);m='F'}if(!f&&m==='F'){bd.push(['LTRS','11111']);m='L'}bd.push([ch.toUpperCase(),f?FG[ch]:ITA2[ch.toUpperCase()]])}
    const as=[...w].map(ch=>[ch,ch.charCodeAt(0).toString(2).padStart(7,'0')]),row=(y,A,n)=>{const W=262/7;return A.map(([t,b],i)=>R(20+i*W,y,W-3,46,/S$/.test(t)&&t.length>1?'red':'face',4,1,'line',1)+T(20+i*W+(W-3)/2,y+21,t,'middle',t.length>1?'card':'ink',t.length>1?11:16)+T(20+i*W+(W-3)/2,y+38,b,'middle',t.length>1?'card':'mute',n===7?8.5:10)).join('')};
    return{g:T(20,16,`Baudot: ${bd.length} codes x 5 bits = ${bd.length*5}`,'start','ink',13)+row(24,bd,5)+T(20,102,`ASCII: ${as.length} codes x 7 bits = ${as.length*7}`,'start','ink',13)+row(110,as,7)+T(20,178,bd.some(x=>x[0].length>1)?'red: shift codes, no character of their own':s.word==='mix'?'':'Baudot has no lowercase, so it prints HAM','start',s.word==='mix'?'red':'ink',12),
      eq:s.word==='mix'?'Baudot needs <em>shift codes</em>':s.word==='cap'?'ASCII keeps <em>Ham</em>, Baudot sends HAM':'ASCII keeps <em>ham</em>, Baudot sends HAM',say:[
      ['E8D10','<b>Baudot uses 5 data bits per character, ASCII uses 7 or 8; Baudot uses 2 characters as letters/figures shift codes, ASCII has no letters/figures shift code</b>.'],
      ['E8D11','With 7 bits there is room for everything, so in ASCII <b>it is possible to transmit both uppercase and lowercase text</b>.'],['','Five bits make only 32 codes. That is why Baudot has to shift between letters and figures.']]};
  }});
};
