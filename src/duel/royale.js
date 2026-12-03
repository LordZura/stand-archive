
/* ===== BATTLE ROYALE, the screen: ground several rooms wide, a camera that looks after itself unless you take it, and who is out ===== */
const ROAM_IDLE=4500;
/* the room painted once per stretch of ground; every other one the other way round, so the edges meet */
function wideBack(g,x,paint){const n=g.wide;for(let k=0;k<n;k++){x.save();x.beginPath();x.rect(k*D.W-(k?0:1),-2,D.W+(k?0:1)+(k===n-1?1:0),H+4);x.clip();if(k%2){x.translate((k+1)*D.W,0);x.scale(-1,1)}else x.translate(k*D.W,0);paint();x.restore()}}
/* how far out and how far in anybody may look: out only as far as there is ground left to see (and never so far the fighters are specks), in to a few steps */
function roamLimits(g){const S=g.S,v=g.vw,fitH=g.area.h/(H+.95),open=Math.max(6,S.R-S.L),floor=v/(g.tall?D.W*1.3:D.W*2.3),lo=Math.min(fitH*1.6,Math.max(v/(open+1.4),floor));return[lo,Math.max(lo,Math.min(g.fit*2.4,fitH*2.6))]}
function wideCam(g,dt){const S=g.S,c=g.cam,v=g.vw,ah=g.area.h,now=performance.now(),[lo,hi]=roamLimits(g),cl=(a,b,q)=>Math.max(a,Math.min(b,q));
 if((g.rp=(g.rp||0)+1)%30===1)roamPlace(g);
 if(g.free&&now-g.free.at>ROAM_IDLE)roamAuto(g);
 /* a moment worth a closer look: only the big ones, and not one straight after another, except the last */
 const f=g.focus;if(f){g.focus=null;if(!g.free&&f.z>=1.3&&f.t>=.8&&(g.phase==='over'||now-(g.dirT||0)>6000)){g.dir={x:f.x,y:f.y,w:D.W/(f.z*1.2),until:now+Math.min(2600,f.t*1000)};g.dirT=now}}
 let tx,ty,s;
 if(g.free){const q=g.free;q.s=cl(lo,hi,q.s);s=q.s;tx=q.x;ty=q.y}
 else{const U=S.U.length?S.U:S.F,d=g.dir&&now<g.dir.until?g.dir:null;let a=99,b=-99,ya=99,yb=-99;for(const p of U){a=Math.min(a,p.x);b=Math.max(b,p.x);ya=Math.min(ya,p.y);yb=Math.max(yb,p.y)}
  let need=Math.max(g.tall?8.5:12.5,b-a+5);if(d){need=d.w;a=b=d.x;ya=yb=d.y}
  s=cl(lo,hi,v/need);tx=(a+b)/2;ty=(ya+yb)/2;
  /* more ground than view: look where most of them are, and stay there unless somewhere else has more */
  const span=v/s-3;if(!d&&b-a>span){const xs=U.map(p=>p.x).sort((p,q)=>p-q),was=g.autoX??tx;let best=-1;for(let i=0,j=0;i<xs.length;i++){while(xs[i]-xs[j]>span)j++;const m=(xs[i]+xs[j])/2,k=i-j+1+(Math.abs(m-was)<span/2?.5:0);if(k>best){best=k;tx=m}}const ys=U.filter(p=>Math.abs(p.x-tx)<span/2+1).map(p=>p.y);if(ys.length)ty=ys.reduce((p,q)=>p+q,0)/ys.length}
  g.autoX=tx}
 const hh=ah/2/s,hw=v/2/s;ty=hh*2>=H+1?H/2+.18:cl(hh-.25,H+.75-hh,ty);const L=S.L-.6+hw,R=S.R+.6-hw;tx=L>R?(S.L+S.R)/2:cl(L,R,tx);
 if(g.free){g.free.x=tx;g.free.y=ty}
 const kp=1-Math.pow(g.free?1e-7:g.dir?.004:.03,dt),ks=1-Math.pow(g.free?1e-7:g.dir?.006:.06,dt);
 c.x+=(tx-c.x)*kp;c.y+=(ty-c.y)*kp;c.s=c.s?c.s+(s-c.s)*ks:s;c.b=c.s;c.z=1;g.panX=0;
 g.shake*=Math.pow(.002,dt);if(g.shake<.004)g.shake=0}
/* you take the camera by dragging, pinching or scrolling; it goes back by itself when you stop, or when you tap twice */
function roamAuto(g){if(!g.free)return;g.free=null;roamChip(g)}
function roamTake(g){if(!g.free)g.free={x:g.cam.x,y:g.cam.y,s:g.cam.s};g.free.at=performance.now();roamChip(g)}
function roamChip(g){const b=$('.vs-roam',g.root);if(!b)return;b.classList.toggle('free',!!g.free);b.innerHTML=g.free?'<b>Free camera</b><span>tap twice for auto</span>':'<b>Auto camera</b><span>drag or pinch to look around</span>'}
function roamStart(g){const c=g.c;if(!c)return;c.style.touchAction='none';g.root.insertAdjacentHTML('beforeend','<button type="button" class="vs-roam" aria-label="Camera"></button><div class="vs-feed" aria-live="polite"></div>');$('.vs-roam',g.root).onclick=()=>{if(G!==g)return;if(g.free)roamAuto(g);else{roamTake(g);g.free.at=performance.now()}};roamChip(g);
 if(c.dataset.roam)return;c.dataset.roam='1';const P=new Map();let tap=0,tx=0,ty=0,moved=false,pinch=null;const on=()=>G&&G.wide>1&&!G.dead?G:null;
 c.addEventListener('pointerdown',e=>{const g=on();if(!g)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;if(P.size===2){const[a,b]=[...P.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),s:g.free?.s??g.cam.s}}});
 c.addEventListener('pointermove',e=>{const g=on(),p=P.get(e.pointerId);if(!g||!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(P.size===1){if(!moved&&Math.hypot(dx,dy)<7)return;moved=true;roamTake(g);g.free.x-=dx/g.free.s;g.free.y-=dy/g.free.s;p.x=e.clientX;p.y=e.clientY}
  else if(P.size===2&&pinch){p.x=e.clientX;p.y=e.clientY;const[a,b]=[...P.values()];roamTake(g);g.free.s=pinch.s*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(20,pinch.d);moved=true}});
 const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(P.size<2)pinch=null;const g=on();if(!g||moved||e.type!=='pointerup')return;const now=performance.now();if(now-tap<330&&Math.hypot(e.clientX-tx,e.clientY-ty)<40){tap=0;roamAuto(g)}else{tap=now;tx=e.clientX;ty=e.clientY}};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 /* the wheel zooms towards the pointer */
 c.addEventListener('wheel',e=>{const g=on();if(!g)return;e.preventDefault();roamTake(g);const q=g.free,wx=q.x+(e.clientX-g.cx)/q.s,[lo,hi]=roamLimits(g);q.s=Math.max(lo,Math.min(hi,q.s*Math.exp(-e.deltaY*.0015)));q.x=wx-(e.clientX-g.cx)/q.s},{passive:false})}
/* on a phone the corners are taken: the list goes just under the bars, the camera button just under the ground */
function roamPlace(g){const f=$('.vs-feed',g.root),b=$('.vs-roam',g.root);if(!f||!b)return;if(!g.tall){f.style.top=b.style.top='';f.style.bottom=b.style.bottom='';return}let hb=0;for(const e of $$('.vs-side',g.root))hb=Math.max(hb,e.getBoundingClientRect().bottom);f.style.top=Math.round(hb+8)+'px';f.style.bottom='auto';b.style.top=Math.round(g.vh-g.bot+8)+'px';b.style.bottom='auto'}
/* who is out, in the corner, for a moment */
function royEv(g,e){if(e.e==='out'&&!e.last){const p=g.pl[e.i],by=e.by>=0&&e.by!==e.i?g.pl[e.by]:null,f=$('.vs-feed',g.root);$$('.vs-side')[e.i]?.classList.add('gone');
  if(!g.free){g.dir={x:e.x,y:e.y,w:9.5,until:performance.now()+1500};g.dirT=performance.now()}
  if(f){const q=document.createElement('p');q.style.setProperty('--gl',p.s.look.glow);q.innerHTML=`<b>${esc(showName(p.s))}</b> <span>${by?`out, by ${esc(showName(by.s))}`:'out'}</span> <i>${g.S.U.length} left</i>`;f.prepend(q);setTimeout(()=>{q.classList.add('off');setTimeout(()=>q.remove(),500)},6500);while(f.children.length>(g.tall?2:4))f.lastChild.remove()}}
 else if(e.e==='zone'){say(g,['The ground is closing in. Whoever is caught at the edge goes with it.'],6);Fz.flash(.5);quake(g,.2)}}
