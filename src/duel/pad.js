/* ---------- your own hands, on screen: the mouse aims, the keys move and act. What they mean to the fight is pilot.js; this only reads them and draws the guides ---------- */
const PADK={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',Space:'dodge',ShiftLeft:'guard',ShiftRight:'guard',KeyQ:'grab',KeyE:'use',Digit1:'a1',Digit2:'a2',Digit3:'a3',Digit4:'a4',Digit5:'a5',KeyR:'ult'};
const PAD_TIER=['LIGHT','MEDIUM','HEAVY'];
/* a page point, as a point in the room, and back */
function toRoom(g,cx,cy){const r=g.c.getBoundingClientRect();return{x:(cx-r.left-g.cx)/g.cam.s+g.cam.x+(g.panX||0),y:(cy-r.top-g.cy)/g.cam.s+g.cam.y}}
function toPage(g,x,y){return{x:g.cx+(x-g.cam.x-(g.panX||0))*g.cam.s,y:g.cy+(y-g.cam.y)*g.cam.s}}
const padMe=g=>g.S.F[g.play.i],padKit=g=>DuelPilot.kits[g.pl[g.play.i].s.id],padFist=g=>D.kits[g.pl[g.play.i].s.id].fists!==false;
function padOn(g){const P=DuelPilot,h=g.pad={keys:new Set(),mb:0,cx:0,cy:0,seen:false,sel:0,wheel:null,help:!localStorage.getItem('play-seen'),cdMax:{}};
 const kd=e=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;const k=PADK[e.code];if(k){e.preventDefault();if(!h.keys.has(k)){h.keys.add(k);padWheelOpen(g,k)}}
   if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(g.phase==='fight'&&!g.net)pause(g)}else if(e.code==='KeyH'){h.help=!h.help;try{localStorage.setItem('play-seen','1')}catch{}padHelp(g)}},
  ku=e=>{const k=PADK[e.code];if(k){h.keys.delete(k);if(h.wheel?.k===k)h.wheel.closing=true}},
  mm=e=>{if(e.pointerType==='touch')return;h.cx=e.clientX;h.cy=e.clientY;h.seen=true},
  md=e=>{if(e.pointerType==='touch'||e.target.closest?.('.vs-ctl,.vs-end,.vs-keys button,.vs-set'))return;h.cx=e.clientX;h.cy=e.clientY;h.seen=true;h.mb|=1<<e.button;if(e.button)e.preventDefault()},
  mu=e=>{if(e.pointerType!=='touch')h.mb&=~(1<<e.button)},cm=e=>e.preventDefault(),blur=()=>{h.keys.clear();h.mb=0;h.wheel=null};
 addEventListener('keydown',kd,true);addEventListener('keyup',ku);addEventListener('pointermove',mm);addEventListener('pointerdown',md);addEventListener('pointerup',mu);g.root.addEventListener('contextmenu',cm);addEventListener('blur',blur);
 /* no zooming while playing (iPhone zooms on a quick second tap, and on pinches): undone on leaving */
 const vp=document.querySelector('meta[name=viewport]'),vp0=vp?.content;if(vp&&!/user-scalable/.test(vp0))vp.content=vp0+',maximum-scale=1,user-scalable=no';document.documentElement.classList.add('playing');
 let tapT=-1e9;const te=e=>{if(e.timeStamp-tapT<380&&!e.target.closest?.('.vs-end,.ol-over'))e.preventDefault();tapT=e.timeStamp},gs=e=>e.preventDefault();
 addEventListener('touchend',te,{passive:false});addEventListener('gesturestart',gs,{passive:false});addEventListener('dblclick',gs,{passive:false});
 const unzoom=()=>{if(vp)vp.content=vp0;document.documentElement.classList.remove('playing');removeEventListener('touchend',te);removeEventListener('gesturestart',gs);removeEventListener('dblclick',gs)};
 g.unzoom=unzoom;g.padOff=()=>{unzoom();h.T?.off();removeEventListener('keydown',kd,true);removeEventListener('keyup',ku);removeEventListener('pointermove',mm);removeEventListener('pointerdown',md);removeEventListener('pointerup',mu);removeEventListener('blur',blur)};
 g.root.classList.add('play');
 /* every step, what the hands are doing goes on the tape before the fight reads it */
 g.pre=S=>P.put(g.play.tape,g.play.i,S.t+1,padRead(g));
 const k=document.createElement('div');k.className='vs-keys';g.root.append(k);const s=document.createElement('div');s.className='vs-slots';g.root.append(s);padHelp(g);if(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches)padTouch(g)}
/* a held key with choices opens a wheel where the cursor is; the aim stays where it was */
function padWheelOpen(g,k){const h=g.pad,K=padKit(g),f=padMe(g),b=DuelPilot.B[k];if(!K?.wheel||!b||!h.seen||g.phase!=='fight')return;const w=K.wheel(g.S,f,b);if(!w)return;const a=toRoom(g,h.cx,h.cy),m=200;h.wheel={k,cx:Math.max(m,Math.min(innerWidth-m,h.cx)),cy:Math.max(m-20,Math.min(innerHeight-m+40,h.cy)),ax:a.x,ay:a.y,t:g.t};h.sel=0}
function padWheelPick(g){const h=g.pad,W=h.wheel;if(!W)return null;const K=padKit(g),w=K.wheel(g.S,padMe(g),DuelPilot.B[W.k]);if(!w)return null;const n=w.opts.length,dx=h.cx-W.cx,dy=h.cy-W.cy;let at=-1;
 if(n&&Math.hypot(dx,dy)>26){const a=(Math.atan2(dy,dx)+Math.PI/2+TAU)%TAU;at=Math.floor((a+Math.PI/n)/(TAU/n))%n}return{w,at}}
function padRead(g){const P=DuelPilot,B=P.B,h=g.pad,k=h.keys,f=padMe(g),o=f.o;if(h.T)return padReadTouch(g);
 let w=h.seen?toRoom(g,h.cx,h.cy):{x:o?o.x:f.x+f.face*3,y:o?o.y:f.y};
 /* choosing on a wheel: the aim is held, and the choice is what is under the cursor */
 if(h.wheel){const q=padWheelPick(g);w={x:h.wheel.ax,y:h.wheel.ay};h.sel=q&&q.at>=0?q.w.opts[q.at].code:0;if(h.wheel.closing)h.wheel=null}
 if(g.phase!=='fight'||g.paused)return{mx:0,my:0,ax:w.x,ay:w.y,b:0,sel:h.sel};
 let b=0;if(h.mb&1)b|=B.hit;if(h.mb&4||k.has('guard'))b|=B.guard;if(h.mb&2||k.has('grab'))b|=B.grab;if(k.has('dodge'))b|=B.dodge;if(k.has('use'))b|=B.use;if(k.has('ult'))b|=B.ult;for(let n=1;n<=5;n++)if(k.has('a'+n))b|=B['a'+n];
 return{mx:(k.has('r')?1:0)-(k.has('l')?1:0),my:(k.has('d')?1:0)-(k.has('u')?1:0),ax:w.x,ay:w.y,b,sel:h.sel}}
/* the controls, in a corner, until they are known */
function padHelp(g){const e=$('.vs-keys',g.root);if(!e)return;const K=padKit(g),own=K?.keys||[],fist=padFist(g);
 const rows=[['WASD','Move · up at the floor jumps, down stays low'],['Mouse','Aim'+(fist?' · how far picks light, medium or heavy':'')],...(fist?[['Left click','Strike'],['Hold left','Rush (barrage)'],['Right click · Shift','Guard'],['Q · middle click','Lift, aim, let go to throw']]:[]),...own.map(q=>[q[0],q[1]]),...(K?.ult?[['R','Ultimate'+(K.ult.hold?' (tap): ':': ')+K.ult.name+(K.ult.hold?'. Hold R: '+K.ult.hold:'')+'. Once a fight, '+(K.ult.cost??DuelPilot.ULT)+' energy']]:[]),['Space','Dodge'],['P · Esc','Pause'],['H','Hide this']];
 e.innerHTML=`<button type="button" aria-expanded="${g.pad.help}">${g.pad.help?'Hide':'Controls'} <kbd>H</kbd></button>${g.pad.help?`<dl>${rows.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`:''}`;
 $('button',e).onclick=()=>{g.pad.help=!g.pad.help;try{localStorage.setItem('play-seen','1')}catch{}padHelp(g)}}
/* the Stand's own moves along the bottom, each with what is left of its wait */
/* the ultimate, after the Stand's own moves, while it has not been used */
const padUlt=(K,f)=>K?.ult?[['R','ULTIMATE','',()=>!f.ultUsed&&f.energy>=(K.ult.cost??DuelPilot.ULT),'ult']]:[];
function padSlots(g){const e=$('.vs-slots',g.root),K=padKit(g),f=padMe(g),h=g.pad;if(!e||!K?.slots)return;const L=[...K.slots(f),...padUlt(K,f)],key=L.map(q=>q[0]+q[1]).join();
 if(e.dataset.k!==key){e.dataset.k=key;e.innerHTML=L.map(q=>`<div class="vs-slot"><kbd>${esc(q[0])}</kbd><b>${esc(q[1])}</b><i></i></div>`).join('')}
 const B=DuelPilot.B;$$('.vs-slot',e).forEach((el,n)=>{const q=L[n],cd=q[2]?Math.max(0,f.cd[q[2]]||0):0,m=h.cdMax[q[2]]=Math.max(h.cdMax[q[2]]||1,cd),ok=(!q[3]||q[3]())&&cd<=0,held=f.hd?.[B['a'+q[0]]]>0||q[0]==='E'&&f.hd?.[B.use]>0||q[4]==='ult'&&f.hd?.[B.ult]>0;
  el.classList.toggle('ult',q[4]==='ult');el.classList.toggle('used',q[4]==='ult'&&!!f.ultUsed);el.classList.toggle('no',!ok);el.classList.toggle('on',!!held);$('i',el).style.transform=`scaleY(${cd>0?cd/m:0})`})}
/* the guides, drawn in the room */
function padDraw(g,x,t,al){const P=DuelPilot,S=g.S,f=padMe(g),h=g.pad;if(!f||f.out||g.phase!=='fight'||!h)return;padSlots(g);const o=f.o,c=g.col[g.play.i].gl,X=lerp(f.rx??f.x,f.x,al),Y=lerp(f.ry??f.y,f.y,al);
 /* on a phone the guides show only while a thumb is aiming */if(h.T&&!h.T.aiming)return;
 const w=h.wheel?{x:h.wheel.ax,y:h.wheel.ay}:h.T?h.aimW:h.seen?toRoom(g,h.cx,h.cy):{x:o?o.x:X+f.face*3,y:o?o.y:Y};let dx=w.x-X,dy=w.y-Y;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
 const fist=padFist(g),KP=padKit(g),a=f.act;
 /* how far each strength goes: the ring the aim is in is lit */
 const R=KP?.rings?KP.rings(f):fist?[f.reach*P.RING[0],f.reach*P.RING[1],f.reach*P.TIER[2].r].map((r,n)=>({r,label:PAD_TIER[n]})):[],tier=KP?.tier?KP.tier(f,l):P.tierAt(f,l);
 x.save();x.lineCap='round';
 if(R.length&&!(a&&a.n==='throw')){R.forEach((q,n)=>{x.globalAlpha=n===tier?.6:.16;x.strokeStyle=n===tier?c:PAP;x.lineWidth=n===tier?.05:.03;x.setLineDash(n===tier?[]:[.14,.18]);x.beginPath();x.arc(X,Y,q.r,0,TAU);x.stroke()});x.setLineDash([]);
  const r=Math.min(l,R[R.length-1].r);x.globalAlpha=.35;x.strokeStyle=c;x.lineWidth=.04;x.setLineDash([.1,.14]);x.beginPath();x.moveTo(X+dx*.5,Y+dy*.5);x.lineTo(X+dx*r,Y+dy*r);x.stroke();x.setLineDash([])}
 KP?.guide?.(g,x,f,w,t,al);
 /* what Q would lift, and where a lifted thing will go */
 if(fist&&a&&(a.n==='throw'||a.n==='pshot'||a.n==='reshape')&&!a.go&&a.b&&!a.b.dead){const b=a.b,sp=D.throwSpeed(f,b),d=P.lob(S,b,w.x,w.y,sp);let px=b.x,py=b.y,vx=d[0]*sp,vy=d[1]*sp;x.fillStyle=c;for(let n=0;n<34;n++){const q=.035;for(let k=0;k<3;k++){vx+=S.gx*q;vy+=S.gy*q;px+=vx*q;py+=vy*q}if(px<S.L||px>S.R||py<0||py>H)break;x.globalAlpha=.75*(1-n/40);x.beginPath();x.arc(px,py,.07,0,TAU);x.fill()}}
 else if(fist&&D.ready(f,'throw')&&f.energy>=9){const b=P.grabbable(S,f);if(b&&Math.hypot(b.x-w.x,b.y-w.y)<1.8){x.globalAlpha=.55+.2*Math.sin(t*7);x.strokeStyle=c;x.lineWidth=.05;x.setLineDash([.12,.1]);x.beginPath();x.arc(b.x,b.y,b.br+.22,0,TAU);x.stroke();x.setLineDash([]);padTag(g,x,b.x,b.y-b.br-.45,'Q',c)}}
 if(a&&a.n==='barrage'&&a.zx!==undefined){x.globalAlpha=.35;x.strokeStyle=c;x.lineWidth=.06;x.beginPath();x.arc(a.zx,a.zy,1,0,TAU);x.stroke()}
 /* the aim itself, instead of the arrow */
 const snap=o&&!o.out&&(dx*(o.x-X)+dy*(o.y-Y))/(Math.hypot(o.x-X,o.y-Y)||1)>P.FEEL.snap&&D.gapTo(f,o)<(R.length?R[R.length-1].r:f.reach)+1,col=snap?'#ffc21a':c;
 if(!h.wheel){x.globalAlpha=1;for(const[s,lw]of[[K,.13],[col,.06]]){x.strokeStyle=s;x.lineWidth=lw;x.beginPath();x.arc(w.x,w.y,.3,0,TAU);x.stroke();for(let n=0;n<4;n++){const q=n*TAU/4+t*.6;x.beginPath();x.moveTo(w.x+Math.cos(q)*.42,w.y+Math.sin(q)*.42);x.lineTo(w.x+Math.cos(q)*.62,w.y+Math.sin(q)*.62);x.stroke()}}
  /* holding the button: the rush is coming */
  const hd=f.hd?.[P.B.hit]||0,rush=fist?'barrage':'revolve';if(hd>0&&hd<P.FEEL.hold+4&&D.ready(f,rush)&&f.energy>=30){x.strokeStyle=col;x.lineWidth=.08;x.beginPath();x.arc(w.x,w.y,.5,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,hd/P.FEEL.hold));x.stroke()}
  /* the rush comes back: a thin ring round the aim */
  if(!D.ready(f,rush)){x.globalAlpha=.5;x.strokeStyle=PAP;x.lineWidth=.03;x.beginPath();x.arc(w.x,w.y,.74,-Math.PI/2,-Math.PI/2+TAU*(1-f.cd[rush]/430));x.stroke()}
  if(R.length)padTag(g,x,w.x,w.y+.95,KP?.tiers?.[tier]??R[tier]?.label??'',col)}
 x.restore()}
/* on top of everything, in page pixels: the wheel */
function padOver(g,x){const h=g.pad;if(h?.T)padSticks(g,x);if(!h?.wheel||g.phase!=='fight')return;const q=padWheelPick(g);if(!q)return;const{w,at}=q,d=g.d,W=h.wheel,n=w.opts.length,R0=34,R1=Math.min(n>4?150:128,innerHeight*.34),t=g.t;
 x.save();x.setTransform(d,0,0,d,0,0);x.translate(W.cx,W.cy);x.globalAlpha=.94;
 x.fillStyle='rgba(18,10,24,.82)';x.beginPath();x.arc(0,0,R1+8,0,TAU);x.fill();x.strokeStyle=PAP;x.lineWidth=3;x.stroke();
 x.font='400 15px "League Gothic","Dela Gothic One",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffc21a';x.fillText(w.title,0,-R1-22);
 if(!n){x.fillStyle=PAP;x.font='600 13px system-ui,sans-serif';x.fillText(w.empty,0,0);x.restore();return}
 for(let k=0;k<n;k++){const o=w.opts[k],a0=-Math.PI/2+(k-.5)*TAU/n,a1=a0+TAU/n,on=k===at;x.beginPath();x.arc(0,0,R1,a0+.02,a1-.02);x.arc(0,0,R0,a1-.02,a0+.02,true);x.closePath();
  x.fillStyle=on?(o.col||g.col[g.play.i].gl):'rgba(255,255,255,.07)';x.fill();if(o.best){x.strokeStyle='#ffc21a';x.lineWidth=2+1.5*Math.sin(t*8);x.stroke()}
  const m=(a0+a1)/2,r=(R0+R1)/2+6,X=Math.cos(m)*r,Y=Math.sin(m)*r;x.fillStyle=on?K:PAP;x.font=`400 ${n>6?14:17}px "League Gothic","Dela Gothic One",sans-serif`;x.fillText(o.label,X,Y-7);x.font=`600 ${n>6?10:11}px "Noto Sans CJK JP",system-ui,sans-serif`;x.globalAlpha=on?1:.75;x.fillText(o.sub||'',X,Y+9);x.globalAlpha=.94;
  if(o.last){x.fillStyle=on?K:'#ffc21a';x.beginPath();x.arc(Math.cos(m)*(R1-10),Math.sin(m)*(R1-10),3.5,0,TAU);x.fill()}}
 x.fillStyle=at<0?'#ffc21a':PAP;x.beginPath();x.arc(0,0,R0-8,0,TAU);x.globalAlpha=.25;x.fill();x.globalAlpha=1;x.font='600 10px system-ui,sans-serif';x.fillStyle=PAP;x.fillText(at<0?'LET GO: NONE':'LET GO',0,0);
 /* what the chosen one would do, written beside what it is done to */
 const o=at>=0&&w.opts[at];x.setTransform(d,0,0,d,0,0);if(o&&o.at)for(const p of o.at){const s=toPage(g,p.x,p.y);x.font='600 13px system-ui,sans-serif';x.lineWidth=4;x.strokeStyle=K;x.strokeText(p.t,s.x,s.y-34);x.fillStyle=o.col||PAP;x.fillText(p.t,s.x,s.y-34)}
 x.restore()}
/* a word in the room, at a size that reads */
function padTag(g,x,X,Y,txt,col){const s=g.cam.s*g.d;x.save();x.translate(X,Y);x.scale(1/s,1/s);x.globalAlpha=.9;x.font=`400 ${Math.round(15*g.d)}px "League Gothic","Dela Gothic One",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=4*g.d;x.strokeStyle=K;x.strokeText(txt,0,0);x.fillStyle=col;x.fillText(txt,0,0);x.restore()}
/* ---------- on a phone held sideways: the left thumb moves, the right one aims. A quick flick strikes and its length picks the strength; holding it rushes. Buttons are tapped, or held and dragged to aim; a button with choices opens its wheel ---------- */
const PAD_DRAG=90;
/* how far a full drag reaches in the room: just past the outermost ring */
const padReach=g=>{const f=padMe(g),K=padKit(g),R=K?.rings?K.rings(f):[{r:f.reach*DuelPilot.TIER[2].r}];return R[R.length-1].r*1.05};
function padTouch(g){const h=g.pad,T=h.T={L:null,R:null,btn:new Map(),flick:0,last:null,aiming:false,tip:7},root=g.root;root.classList.add('touch');h.help=false;padHelp(g);
 const box=document.createElement('div');box.className='vs-tb';root.append(box);const turn=document.createElement('div');turn.className='vs-turn';turn.innerHTML='<b>Turn your phone sideways</b><span>The fight is played with both thumbs</span>';root.append(turn);
 const tip=document.createElement('div');tip.className='vs-tip';tip.innerHTML='<span><b>Left thumb</b> moves</span><span><b>Right thumb</b> aims · flick to strike, the longer the harder · hold to rush</span><span><b>Buttons</b> tap, or hold and drag to aim</span>';root.append(tip);setTimeout(()=>tip.classList.add('off'),9000);
 let full=false;const go=()=>{if(full)return;full=true;const d=document.documentElement;d.requestFullscreen?.({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{})};
 const down=e=>{if(e.pointerType!=='touch'||g.phase==='end'||e.target.closest('.vs-ctl,.vs-end,.vs-set,.vs-keys'))return;go();e.preventDefault();const b=e.target.closest('.vs-tb button');const p={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,age:0};
   if(b){const r=b.getBoundingClientRect();p.x0=r.left+r.width/2;p.y0=r.top+r.height/2;p.k=b.dataset.k;b.classList.add('on');p.el=b;T.btn.set(e.pointerId,p);const K=padKit(g),B=DuelPilot.B;if(K?.wheel?.(g.S,padMe(g),B[p.k])&&g.phase==='fight'){h.cx=p.x0;h.cy=p.y0;h.seen=true;const a=T.last||{x:padMe(g).o?.x??0,y:padMe(g).o?.y??0};h.wheel={k:p.k,cx:p.x0,cy:p.y0,ax:a.x,ay:a.y,t:g.t,touch:p.id};h.sel=0;p.wheel=true}return}
   if(e.clientX<innerWidth*.45){if(!T.L)T.L=p}else if(!T.R)T.R=p},
  move=e=>{if(e.pointerType!=='touch')return;for(const p of[T.L,T.R,T.btn.get(e.pointerId)])if(p&&p.id===e.pointerId){p.x=e.clientX;p.y=e.clientY;if(p.wheel){h.cx=p.x;h.cy=p.y}}},
  up=e=>{if(e.pointerType!=='touch')return;if(T.L?.id===e.pointerId)T.L=null;if(T.R?.id===e.pointerId){const p=T.R,l=Math.hypot(p.x-p.x0,p.y-p.y0);if(p.age<=13){T.flick=2;T.last=l>=18?padDragAim(g,p,padReach(g)):null;if(T.last)T.last.t=36}T.R=null}
   const b=T.btn.get(e.pointerId);if(b){b.el.classList.remove('on');T.btn.delete(e.pointerId);if(h.wheel?.touch===e.pointerId)h.wheel.closing=true}};
 root.addEventListener('pointerdown',down,{passive:false});addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
 T.off=()=>{root.removeEventListener('pointerdown',down);removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})}}
function padDragAim(g,p,max){const f=padMe(g),dx=p.x-p.x0,dy=p.y-p.y0,l=Math.hypot(dx,dy);if(l<14)return null;const k=Math.min(1.1,l/PAD_DRAG)*max;return{x:f.x+dx/l*k,y:f.y+dy/l*k}}
function padReadTouch(g){const P=DuelPilot,B=P.B,h=g.pad,T=h.T,f=padMe(g),o=f.o;
 let mx=0,my=0;if(T.L){let dx=(T.L.x-T.L.x0)/60,dy=(T.L.y-T.L.y0)/60;const l=Math.hypot(dx,dy);if(l<.18)dx=dy=0;else if(l>1){dx/=l;dy/=l}mx=dx;my=dy}
 let w=o&&!o.out?{x:o.x,y:o.y}:{x:f.x+f.face*3,y:f.y},b=0;T.aiming=false;
 if(T.R){T.R.age++;const a=padDragAim(g,T.R,padReach(g));if(a){w=a;T.last={...a,t:36};T.aiming=true;if(T.R.age>13)b|=B.rush}}
 else if(T.flick>0){T.flick--;b|=B.hit;if(T.last)w=T.last}
 else if(T.last&&T.last.t>0){T.last.t--;w=T.last;T.aiming=T.last.t>20}
 for(const p of T.btn.values()){b|=B[p.k]||0;if(p.wheel)continue;const a=padDragAim(g,p,5);if(a){w=a;T.last={...a,t:36};T.aiming=true}}
 if(h.wheel){const q=padWheelPick(g);w={x:h.wheel.ax,y:h.wheel.ay};h.sel=q&&q.at>=0?q.w.opts[q.at].code:0;if(h.wheel.closing)h.wheel=null}
 h.aimW=w;if(g.phase!=='fight'||g.paused)return{mx:0,my:0,ax:w.x,ay:w.y,b:0,sel:h.sel};
 return{mx,my,ax:w.x,ay:w.y,b,sel:h.sel}}
/* the buttons: the Stand's own moves round the corner, the plain ones nearest the thumb */
function padButtons(g){const e=$('.vs-tb',g.root),K=padKit(g),f=padMe(g),h=g.pad;if(!e)return;const fist=padFist(g),own=[...(K?.slots?K.slots(f):[]),...padUlt(K,f)].map(q=>({k:q[4]==='ult'?'ult':q[0]==='E'?'use':'a'+q[0],n:q[1],cd:q[2],ok:q[3]})),base=[{k:'dodge',n:'DODGE',cd:'dodge',big:1},{k:'guard',n:'GUARD',cd:'guard'},...(fist?[{k:'grab',n:'THROW',cd:'throw'}]:[])],L=[...base,...own],key=L.map(q=>q.k+q.n).join()+'|'+innerWidth+'x'+innerHeight;/* turning the phone lays them out again */
 if(e.dataset.k!==key){e.dataset.k=key;const W=innerWidth,H_=innerHeight,s=Math.max(.72,Math.min(1,H_/420)),cx=W-62*s,cy=H_-58*s;
  e.innerHTML=L.map((q,n)=>{let x=cx,y=cy;if(n){const ring=n<=3?0:1,m=ring?n-4:n-1,c=ring?Math.max(1,L.length-4):Math.min(3,L.length-1),R=(ring?172:98)*s,a=Math.PI*(1+.5*(c>1?m/(c-1):.5));x=cx+Math.cos(a)*R;y=cy+Math.sin(a)*R}
   return`<button type="button" data-k="${q.k}" class="${q.big?'big':''}" style="left:${Math.round(x)}px;top:${Math.round(y)}px;--s:${s}"><b>${esc(q.n)}</b><i></i></button>`}).join('')}
 $$('button',e).forEach((el,n)=>{const q=L[n],cd=q.cd?Math.max(0,f.cd[q.cd]||0):0,m=h.cdMax[q.cd]=Math.max(h.cdMax[q.cd]||1,cd);el.classList.toggle('no',!((!q.ok||q.ok())&&cd<=0));$('i',el).style.transform=`scaleY(${cd>0?cd/m:0})`})}
/* where the thumbs are */
function padSticks(g,x){const h=g.pad,T=h.T,d=g.d;padButtons(g);if(g.phase!=='fight')return;if(innerHeight>innerWidth&&!g.paused&&!g.net)pause(g);x.save();x.setTransform(d,0,0,d,0,0);
 for(const[p,lab]of[[T.L,'MOVE'],[T.R,'AIM']]){if(!p)continue;const dx=p.x-p.x0,dy=p.y-p.y0,l=Math.hypot(dx,dy),m=lab==='MOVE'?60:PAD_DRAG,k=l>m?m/l:1;x.globalAlpha=.5;x.strokeStyle=PAP;x.lineWidth=3;x.beginPath();x.arc(p.x0,p.y0,m,0,TAU);x.stroke();
  if(lab==='AIM'){/* the same rings as in the room, at the thumb */const f=padMe(g),K=padKit(g),R=K?.rings?K.rings(f).map(q=>q.r):padFist(g)?[f.reach*DuelPilot.RING[0],f.reach*DuelPilot.RING[1]]:[],M=padReach(g);x.globalAlpha=.3;x.lineWidth=2;for(const r of R){x.beginPath();x.arc(p.x0,p.y0,r/M*PAD_DRAG,0,TAU);x.stroke()}}
  x.globalAlpha=.85;x.fillStyle=lab==='AIM'&&p.age>13?'#ffc21a':g.col[g.play.i].gl;x.beginPath();x.arc(p.x0+dx*k,p.y0+dy*k,22,0,TAU);x.fill()}
 x.restore()}
/* ---------- playing it yourself: you against the computer, in practice ---------- */
const canPlay=p=>!!p&&!isLegend(p)&&!isDummy(p)&&!p.s.beast&&!p.s.modes&&ready(p.s);
const playLink=(me,it,pl,seed=Math.floor(Math.random()*4294967295))=>`duel/play/${pid(me)}/${pid(it)}/${pl}/${(seed>>>0).toString(36)}`;
function playRoute(m){const P=q=>{const[s,u]=q.split('~');return pair(s,u)},a=P(m[1]),b=P(m[2]);if(!canPlay(a)||!b||isLegend(b)||!D.places[m[3]])return old(null,null,null,null,'This practice room cannot be found');
 document.title=`${a.s.name} (you) vs ${b.s.name} · Stand Archive`;const tape={};return fight({a,b,place:m[3],seed:m[4]?parseInt(m[4],36)>>>0:Math.floor(Math.random()*4294967295),play:true,extra:{ctl:[0],tape}})}
function padEnd(g){g.unzoom?.();/* the end screen scrolls and zooms like any page */if(g.net)return olEnd(g);const[a,b]=g.pl,pl=g.cfg.place,other=pickOf(D.open().filter(k=>k!==pl));return`<a class="slab big" id="vagain" href="#${playLink(a,b,pl)}">Again</a><a class="slab plain" href="#${playLink(a,b,other)}">Another place</a>${canPlay(b)&&a.s.id!==b.s.id?`<a class="slab plain" href="#${playLink(b,a,pl)}">Play as ${esc(b.s.name)}</a>`:''}`}
