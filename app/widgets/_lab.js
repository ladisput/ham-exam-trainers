/* Shared by every widget module (app/widgets/<type>.js). Included once, before the modules, on exams that use one.
   XG: small SVG drawing helpers. Colours are names: ink mute line red blue ok amber face card tint.
     T(x,y,text,anchor,colour,size)  L(x1,y1,x2,y2,colour,width,dash)  R(x,y,w,h,fill,rx,opacity,stroke)  C(x,y,r,fill,stroke,width)
     P(d|points,colour,width,dash,fill)  plot(fn,x0,x1,n) -> path string from fn(x)=y  A(x1,y1,x2,y2,colour,width) arrow
     res/ind/cap(x,y,len,vertical,colour) part symbols centred on x,y   gnd(x,y)
   lab(el,c,o): a whole hands-on card from a description, on top of kit().
     o.title, o.lead, o.tabs {value:label} (state key 'tab'), o.D default state, o.h drawing height (viewBox 300 x h; number or fn(st)),
     o.ui [controls]: slider {k,t,min,max,step,log,u:fn(v,st)->text,tab}, buttons {k,opts:{v:label},t,tab}, switch {k,tog:label,tab}; tab: 'a|b' or fn(st)
     o.draw(st) -> {g: svg, alt, eq, say, ok, no}
       eq: headline html, or {_: default, QID: headline for that question}
       say: [[key, html], ...] key = question id(s) 'E5A01|E5A03' (or ''); a preset lights up the line with its own question id, moves it first and leaves one other line under it.
     Presets are {q, ...state}. A preset key that isn't in D, or a button value that doesn't exist, throws (the tests catch it). */
const XG=(()=>{
  const col=c=>!c||c==='none'?'none':/^(ink|mute|line|red|blue|ok|face|card|tint|okbg|badbg)$/.test(c)?`var(--${c})`:c==='amber'?'#d9942b':c;
  const n=v=>Math.round(v*10)/10;
  const T=(x,y,t,a='middle',c='mute',z=11)=>`<text x="${n(x)}" y="${n(y)}" style="font:600 ${z}px Barlow,sans-serif;fill:${col(c)};text-anchor:${a}">${t}</text>`;
  const L=(a,b,x,y,c='ink',w=2,d='')=>`<line x1="${n(a)}" y1="${n(b)}" x2="${n(x)}" y2="${n(y)}" style="stroke:${col(c)};stroke-width:${w}${d?`;stroke-dasharray:${d}`:''}" stroke-linecap="${d?'butt':'round'}"/>`;
  const R=(x,y,w,h,f='card',r=0,o=1,s='none',sw=1.5)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0,w))}" height="${n(Math.max(0,h))}" rx="${r}" style="fill:${col(f)};opacity:${o};stroke:${col(s)};stroke-width:${sw}"/>`;
  const C=(x,y,r,f='ink',s='none',w=2)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" style="fill:${col(f)};stroke:${col(s)};stroke-width:${w}"/>`;
  const P=(d,c='blue',w=2.5,da='',f='none',o=1)=>`<path d="${typeof d==='string'?d:pth(d)}" style="fill:${col(f)};stroke:${col(c)};stroke-width:${w};opacity:${o}${da?`;stroke-dasharray:${da}`:''}" stroke-linejoin="round"/>`;
  const plot=(fn,x0,x1,N=150)=>{let s='';for(let i=0;i<=N;i++){const x=x0+(x1-x0)*i/N;s+=(i?'L':'M')+n(x)+' '+n(fn(x))}return s};
  const A=(a,b,x,y,c='red',w=2.5)=>{const t=Math.atan2(y-b,x-a),h=7;return L(a,b,x,y,c,w)+`<path d="M${n(x)} ${n(y)} L${n(x-h*Math.cos(t-.5))} ${n(y-h*Math.sin(t-.5))} L${n(x-h*Math.cos(t+.5))} ${n(y-h*Math.sin(t+.5))} Z" style="fill:${col(c)};stroke:${col(c)}"/>`};
  const at=(x,y,v,s)=>`<g transform="translate(${n(x)} ${n(y)})${v?' rotate(90)':''}">${s}</g>`;
  const res=(x,y,l=40,v=false,c='ink')=>{let d=`M${-l/2} 0 H-12`;for(let i=0;i<6;i++)d+=` L${-10+i*4} ${i%2?7:-7}`;return at(x,y,v,P(d+` L12 0 H${l/2}`,c,2))};
  const ind=(x,y,l=40,v=false,c='ink')=>at(x,y,v,P(`M${-l/2} 0 H-14 a3.5 4.5 0 0 1 7 0 a3.5 4.5 0 0 1 7 0 a3.5 4.5 0 0 1 7 0 a3.5 4.5 0 0 1 7 0 H${l/2}`,c,2));
  const cap=(x,y,l=40,v=false,c='ink')=>at(x,y,v,P(`M${-l/2} 0 H-3 M-3 -9 V9 M3 -9 V9 M3 0 H${l/2}`,c,2));
  const gnd=(x,y,c='ink')=>P(`M${x} ${y} v6 M${x-9} ${y+6} h18 M${x-6} ${y+10} h12 M${x-3} ${y+14} h6`,c,2);
  return{T,L,R,C,P,plot,A,res,ind,cap,gnd,col};
})();
let XLAB=0;
function lab(el,c,o){
  const id='xl'+(++XLAB),D=()=>Object.assign(o.tabs?{tab:Object.keys(o.tabs)[0]}:{},structuredClone(o.D||{}),{focus:null}),d0=D();
  const opts={};if(o.tabs)opts.tab=Object.keys(o.tabs);(o.ui||[]).forEach(u=>{if(u.opts)opts[u.k]=(opts[u.k]||[]).concat(Object.keys(u.opts))});
  const presets=(c.presets||[]).map(p=>{for(const k in p){if(k==='q')continue;if(!(k in d0))throw Error(`${p.q}: no setting '${k}'`);if(opts[k]&&!opts[k].includes(String(p[k])))throw Error(`${p.q}: ${k} can't be '${p[k]}'`)}return{focus:p.q,...p}});
  el.classList.add('wg');
  el.innerHTML=`<h3>${o.title}</h3><p class="small mute lead">${o.lead}</p>${o.tabs?tabRow('tab',o.tabs).replace('seg tabs','seg xseg tabs'):''}<svg class="circ" role="img"></svg>
  ${(o.ui||[]).map((u,i)=>`<div class="xui" data-i="${i}">${u.opts?`<div class="seg xseg" role="group" aria-label="${u.t||''}">${Object.entries(u.opts).map(([v,t])=>`<button data-k="${u.k}" data-v="${v}">${t}</button>`).join('')}</div>`
    :u.tog?`<button class="xtog" data-k="${u.k}" data-v="!">${u.tog}</button>`
    :`<label for="${id}-${i}">${u.t}: <b></b></label><input id="${id}-${i}" type="range" data-k="${u.k}" ${u.log?`data-log="${u.min},${u.max}" min="0" max="1000" step="1"`:`min="${u.min}" max="${u.max}" step="${u.step||1}"`}>`}</div>`).join('')}
  <div class="wres"></div>`;
  const sv=el.querySelector('svg.circ'),res=el.querySelector('.wres'),ui=[...el.querySelectorAll('.xui')];
  const draw=st=>{
    ui.forEach((n,i)=>{const u=o.ui[i];n.hidden=u.tab?!(typeof u.tab==='function'?u.tab(st):u.tab.split('|').includes(String(st.tab))):false;const b=n.querySelector('label b');if(b)b.innerHTML=u.u?u.u(st[u.k],st):fmt(st[u.k],3)});
    const r=o.draw(st),h=typeof o.h==='function'?o.h(st):o.h||150,f=st.focus;
    sv.setAttribute('viewBox',`0 0 300 ${h}`);sv.innerHTML=r.g||'';sv.setAttribute('aria-label',r.alt||o.title);
    const say=(r.say||[]).filter(Boolean).map(([k,t])=>[f&&k.split('|').includes(f),t]);say.sort((a,b)=>b[0]-a[0]);if(say[0]&&say[0][0])say.length=Math.min(say.length,2);
    const eq=typeof r.eq==='object'?(r.eq[f]||r.eq._):r.eq;
    wsay(res,eq,say.map(([on,t])=>on?`<span class="hl">${t}</span>`:t),r.ok?`<div class="verdict ok">${r.ok}</div>`:r.no?`<div class="verdict no">${r.no}</div>`:'');
  };
  return kit(el,{...c,presets},D,draw,el.querySelector('.tabs')||sv);
}
