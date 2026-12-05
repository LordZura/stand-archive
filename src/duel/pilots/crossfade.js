/* ===== CROSSFADE at the controls. Two plates; you never steer them, you say where.
   Strike: a short aim sends the nearest free plate there, a long one sends both from either side (pincer); holding is Revolve.
   1 Mark (hold): the reticle snaps to the nearest thing, or a stretch of wall, floor or ceiling; let go and a free plate goes and touches it. Two marks at most.
   2 Throw (hold): on something loose a plate goes and takes it; aim, let go, and the plate throws it there.
   3 Exchange (hold, with two marks): a wheel of only the properties the two can really trade; point, let go. A quick press trades the last one again.
   4 Spin: the plates whirl round you and knock away whoever and whatever is close. Guard: the plates stand in front. ===== */
(D=>{const P=DuelPilot,B=P.B,{ready,begin,spend,len,norm,ev,bump}=D,C=D.cf,J=C.JOBS;
const ORDER=['weight','sharp','heat','hard','bounce','size','clear','firm'];
const reach=f=>C.REACH(f),split=f=>C.REACH(f)*.45;
/* a plate sent at a point; on the way, the foe is hit if it is there */
J.shot=(S,f,o,q,j)=>{if(j.foe||len(o.x-q.x,o.y-q.y)<o.r+.55)return J.strike(S,f,o,q,j);j.t++;q.tx=j.x;q.ty=j.y;q.sp=15*f.spd;return j.t>44||len(j.x-q.x,j.y-q.y)<.35};
/* goes to the thing, keeps it, throws it where the aim was when the key was let go */
J.toss=(S,f,o,q,j)=>{const b=C.find(S,j.id);if(!b||b.dead||b.fix||++j.t>180)return true;q.tx=b.x;q.ty=b.y;q.sp=14*f.spd;if(len(b.x-q.x,b.y-q.y)>b.br+.6)return false;
 if(b.held>=0&&b.held!==f.i)return true;j.got=true;if(!j.go){b.vx*=.5;b.vy=Math.min(b.vy,0)*.5;return false}
 const sp=D.throwSpeed(f,b),d=P.lob(S,b,j.go.ax,j.go.ay,sp);D.confine(S,b);D.launch(S,f,b,d[0],d[1],sp);b.cue=f.i;bump(f,'throws');ev(S,{e:'throw',i:f.i,x:b.x,y:b.y,type:b.type,dx:d[0],dy:d[1],v:sp,m:b.m});q.vx=-d[0]*5;q.vy=-d[1]*5;return true};
/* what the reticle settles on: the nearest thing, or the nearest stretch of the room's own edge */
function target(S,f,x,y){let best=null;for(const b of S.obs){if(b.dead||b.held>=0||D.T[b.type].tmp)continue;const d=len(b.x-x,b.y-y)-b.br;if(d<1&&(!best||d<best.d))best={b,d}}
 const e=[[x-S.L,1,0],[S.R-x,-1,0],[y,0,1],[D.H-y,0,-1]].reduce((a,c)=>c[0]<a[0]?c:a);if(!best||e[0]<best.d-.2)best={surf:{x:e[1]?(e[1]>0?S.L:S.R):x,y:e[2]?(e[2]>0?0:D.H):y,nx:e[1],ny:e[2]},d:e[0]};
 const p=best.b||best.surf;return len(p.x-f.x,p.y-f.y)<=reach(f)?best:null}
/* what the two marks could trade, and what each would become */
function trades(S,f){const M=f.k.marks;if(M.length<2)return[];const a=C.find(S,M[0].id),b=C.find(S,M[1].id);if(!a||!b||len(a.x-b.x,a.y-b.y)>C.FAR)return[];
 return ORDER.filter(p=>{if(p==='size'&&(a.surf||b.surf))return false;const u=C.PROPS[p](a),v=C.PROPS[p](b);return Math.abs(u-v)>Math.max(.02,Math.abs(u)*.03)}).map(p=>({p,a,b,u:C.PROPS[p](a),v:C.PROPS[p](b),s:worth(a,b,p)}))}
/* Property Perception: how much harder would either of them hit, thrown? */
function worth(a,b,p){let s=0;for(const[X,w]of[[a,C.PROPS[p](b)],[b,C.PROPS[p](a)]]){if(X.surf){s+=p==='sharp'||p==='heat'?Math.max(0,Math.abs(w)-Math.abs(X[p==='sharp'?'sharp':'heat']))*40:p==='bounce'&&w>.78?20:0;continue}
  const was=C.hurtOf(X,12),now=C.hurtOf(X,12,p==='weight'?w:X.m,p==='sharp'?w:X.sharp,p==='heat'?w:X.heat);s+=Math.max(0,now-was)}return s}
P.kit('crossfade',{guard:true,
 /* a plate holding something throws it the moment the key is let go, whatever else is going on */
 read(S,f){this.ultWatch(S,f);const r=P.up(S,f,B.a2);if(!r)return;const q=f.k.orbs.find(q=>q.job&&q.job.n==='toss'&&!q.job.go);if(q){P.done(f,B.a2);q.job.go={ax:r.ax,ay:r.ay}}},
 keys:[['Left click','A plate strikes where you aim (far aim: both, a pincer)'],['Hold left','Revolve'],['1 (hold)','Mark: snaps to a thing or a wall, let go'],['2 (hold)','Throw: a plate takes it, aim, let go'],['3 (hold)','Exchange: pick what the two marks trade'],['4','Spin: plates whirl round you'],['Right click · Shift','Plates stand in front']],
 slots:f=>[['1','MARK','',()=>f.k.orbs.some(q=>!q.job)],['2','THROW','',()=>f.k.orbs.some(q=>!q.job)],['3','EXCHANGE','swap',()=>f.k.marks.length===2],['4','SPIN','spin']],
 rings:f=>[{r:split(f),label:'ONE PLATE'},{r:reach(f),label:'PINCER'}],tier:(f,l)=>l<split(f)?0:1,tiers:['ONE PLATE','PINCER'],
 target,trades,
 wheel(S,f,b){if(b!==B.a3)return null;const L=globalThis.DuelLook?.crossfade?.P||{},T=trades(S,f),top=T.reduce((m,q)=>q.s>(m?.s??0)?q:m,null);
  return{title:'EXCHANGE',empty:f.k.marks.length<2?'Mark two things first (1)':'These two are the same in every way',opts:T.map(q=>{const w=L[q.p]||['-','+','','','#fff'];return{code:ORDER.indexOf(q.p)+1,label:{weight:'WEIGHT',sharp:'SHARPNESS',heat:'HEAT',hard:'HARDNESS',bounce:'BOUNCE',size:'SIZE',clear:'VISIBILITY',firm:'TOUGHNESS'}[q.p],sub:`A ${q.v>q.u?w[1]:w[0]} ⇄ ${q.u>q.v?w[1]:w[0]} B`,col:w[4],best:q===top&&q.s>4,last:f.pk?.last===q.p,
   at:[{x:q.a.x,y:q.a.y,t:'A '+fmt(q.p,q.u)+' → '+fmt(q.p,q.v)},{x:q.b.x,y:q.b.y,t:'B '+fmt(q.p,q.v)+' → '+fmt(q.p,q.u)}]}})}},
 /* the ultimate: both plates out at once to mark two things, and one exchange the moment both are marked.
    Hold: the floor under them and the worst thing near (heat or sharpness). Tap: the ceiling over them and the heaviest thing (weight): the stretch breaks off and falls.
    After, the plates are spent: no marking for ten seconds. Nobody is protected from what changed, its own user included */
 ult:{name:'The ceiling drops',hold:'The ground gives way',go(S,f,o,hold){if(!o)return false;const C=D.cf;
  const surf=hold?C.stretch(S,o.x,D.H,0,-1):C.stretch(S,o.x,0,0,1);let best=null,p=null;
  for(const b of S.obs){if(!C.loose(S,f,b)&&!(b.fix&&!b.surf))continue;if(b.dead||b.held>=0||D.T[b.type].tmp||D.len(b.x-surf.x,b.y-surf.y)>C.FAR)continue;
   const s=hold?Math.max(b.heat,b.sharp):b.m;if(hold&&s<.35)continue;if(!hold&&b.m<=9)continue;if(!best||s>best.s)best={b,s}}
  if(!best)return false;p=hold?(best.b.heat>=best.b.sharp?'heat':'sharp'):'weight';
  const a=C.hold(S,f,surf);C.callOff(S,f);f.k.marks=[];const[q0,q1]=f.k.orbs;C.send(f,q0,'mark',{id:a.id,fast:true});C.send(f,q1,'mark',{id:best.b.id,fast:true});
  f.pk=f.pk||{};f.pk.ult={p,a:a.id,b:best.b.id,t:S.t+150,drop:!hold};f.k.spent=S.t+600;return true}},
 ultWatch(S,f){const u=f.pk?.ult;if(!u)return;const M=f.k.marks.map(m=>m.id);
  if(M.includes(u.a)&&M.includes(u.b)){f.pk.ult=null;const C=D.cf,a=C.find(S,u.a);if(C.exchange(S,f,u.p)&&u.drop&&a&&a.m>C.GROUND*1.4){
    /* a stretch of ceiling as heavy as that does not stay up */const r=D.mk(S,'rock',a.x,1.1);r.m=a.m;r.im=1/r.m;r.ii=1/(r.m*r.br*r.br*.5);r.owner=f.i;r.ownT=S.t;r.vy=2;a.m=C.GROUND;D.wake(r);bump(f,'ceilingDrop');ev(S,{e:'call',i:f.i,ab:0,x:a.x,y:1})}}
  /* the plates never got there: it did not happen, so it is not spent */
  else if(S.t>u.t||f.k.orbs.every(q=>!q.job)&&!(M.includes(u.a)&&M.includes(u.b))&&S.t>u.t-140){f.pk.ult=null;f.ultUsed=false;f.energy=Math.min(100,f.energy+(this.ult.cost??P.ULT));f.k.spent=0;D.bump(f,'ultBack')}},
 think(S,f,o){const k=f.pk=f.pk||{},idle=C.idle(f),near=pl=>idle.reduce((a,q)=>!a||len(q.x-pl.x,q.y-pl.y)<len(a.x-pl.x,a.y-pl.y)?q:a,null);
  /* a throw already waiting for its let-go */
  if(P.fresh(S,f,B.a2)&&idle.length&&f.energy>=9&&ready(f,'cue')){P.use(f,B.a2);let best=null;for(const b of S.obs){if(!C.loose(S,f,b)||b.m>16*f.pw||len(b.x-f.x,b.y-f.y)>reach(f))continue;const d=len(b.x-f.in.ax,b.y-f.in.ay)-b.br;if(d<1.2&&(!best||d<best.d))best={b,d}}
   if(best){f.cd.cue=60;spend(f,9);const q=near(best.b);C.send(f,q,'toss',{id:best.b.id});/* already let go: it goes where the aim was */if(!P.down(f,B.a2)){const r=P.up(S,f,B.a2);P.done(f,B.a2);q.job.go={ax:r?r.ax:f.in.ax,ay:r?r.ay:f.in.ay}}return true}}
  const r1=P.up(S,f,B.a1);if(r1){P.done(f,B.a1);if(f.k.spent>S.t)return true;const z=target(S,f,r1.ax,r1.ay),q=z&&near(z.b||z.surf);if(q&&f.energy>=4){const b=z.b||C.hold(S,f,C.stretch(S,z.surf.x,z.surf.y,z.surf.nx,z.surf.ny));spend(f,4);bump(f,'aim:mark');C.send(f,q,'mark',{id:b.id,fast:true});ev(S,{e:'call',i:f.i,ab:1,soft:1,x:b.x,y:b.y})}return true}
  const r3=P.up(S,f,B.a3);if(r3){P.done(f,B.a3);if(!ready(f,'swap')||f.energy<10)return true;const T=trades(S,f),want=r3.sel?ORDER[r3.sel-1]:r3.hd<=10?k.last:null,t=T.find(q=>q.p===want);
   if(t&&C.exchange(S,f,t.p)){k.last=t.p;f.cd.swap=40;spend(f,10);ev(S,{e:'call',i:f.i,ab:0,x:f.sx,y:f.sy})}return true}
  if(P.fresh(S,f,B.a4)&&ready(f,'spin')&&f.energy>=14){P.use(f,B.a4);f.cd.spin=270;spend(f,14);C.callOff(S,f);f.k.spin=34;f.k.hitSpin=false;ev(S,{e:'spin',i:f.i,x:f.x,y:f.y});return true}
  if((f.hd[B.hit]>=P.FEEL.hold||P.down(f,B.rush))&&ready(f,'revolve')&&f.energy>=30&&idle.length===2&&f.k.spin<=0){P.use(f,B.hit);begin(S,f,'revolve');return true}
  if(P.fresh(S,f,B.hit)){const z=P.aimAt(S,f,o,split(f)),x=f.x+z.dx*Math.min(z.l,reach(f)),y=f.y+z.dy*Math.min(z.l,reach(f)),onFoe=o&&!o.out&&len(o.x-x,o.y-y)<1.5;
   if(z.l>=split(f)&&idle.length===2&&ready(f,'pincer')&&f.energy>=13){P.use(f,B.hit);f.cd.pincer=235*f.cad;spend(f,11);const[a,b]=f.k.orbs,s=a.x<b.x?-1:1;if(onFoe){C.send(f,a,'pincer',{s});C.send(f,b,'pincer',{s:-s})}else{C.send(f,a,'shot',{x:x-s*.4,y});C.send(f,b,'shot',{x:x+s*.4,y})}return true}
   if(idle.length&&ready(f,'orb')&&f.energy>=6){P.use(f,B.hit);f.cd.orb=56*f.cad;spend(f,5.5);C.send(f,near({x,y}),'shot',{x,y,foe:onFoe});return true}}},
 guide(g,x,f,w,t){const S=g.S,c=g.col[f.i].gl;x.save();
  if(f.hd?.[B.a1]>0){const z=target(S,f,w.x,w.y);if(z){const p=z.b||z.surf;x.strokeStyle='#6acdfb';x.lineWidth=.08;x.globalAlpha=.9;x.beginPath();if(z.b)x.arc(p.x,p.y,p.br+.25,0,Math.PI*2);else if(p.nx)x.rect(p.x-.15,p.y-.95,.3,1.9);else x.rect(p.x-.95,p.y-.15,1.9,.3);x.stroke()}}
  if(f.hd?.[B.a2]>0){const q=f.k.orbs.find(q=>q.job&&q.job.n==='toss'),b=q&&C.find(S,q.job.id);if(b&&q.job.got){const sp=D.throwSpeed(f,b),d=P.lob(S,b,w.x,w.y,sp);let px=b.x,py=b.y,vx=d[0]*sp,vy=d[1]*sp;x.fillStyle=c;for(let n=0;n<34;n++){for(let k=0;k<3;k++){vx+=S.gx*.035;vy+=S.gy*.035;px+=vx*.035;py+=vy*.035}if(px<S.L||px>S.R||py<0||py>D.H)break;x.globalAlpha=.75*(1-n/40);x.beginPath();x.arc(px,py,.07,0,Math.PI*2);x.fill()}}
   else if(!q){for(const b of S.obs){if(!C.loose(S,f,b)||b.m>16*f.pw||len(b.x-w.x,b.y-w.y)-b.br>1.2)continue;x.globalAlpha=.6;x.strokeStyle=c;x.lineWidth=.05;x.setLineDash([.12,.1]);x.beginPath();x.arc(b.x,b.y,b.br+.22,0,Math.PI*2);x.stroke();x.setLineDash([]);break}}}
  x.restore()}});
const fmt=(p,v)=>p==='weight'?v.toFixed(1)+'kg':p==='firm'?Math.round(v)+'':p==='size'?v.toFixed(2)+'m':v.toFixed(2);
})(DuelSim);
