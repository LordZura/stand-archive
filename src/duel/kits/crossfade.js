/* ===== CROSSFADE: two plates that go where they are needed, and whatever they touch can trade what it is ===== */
(D=>{
const{begin,ready,spend,bump,check,ev,gapTo,threat,len,norm,melee}=D;
const REACH=f=>Math.min(16,f.reach*2.4),MARK=3600,FAR=20;
const PROPS={weight:b=>b.m,sharp:b=>b.sharp,heat:b=>b.heat,hard:b=>b.hard,bounce:b=>b.rest,size:b=>b.br,clear:b=>b.clear,firm:b=>b.maxhp};
/* walls, floor and ceiling are objects too: one stretch of them, taken as a thing with properties of its own */
const GROUND=7;
function stretch(S,x,y,nx,ny){for(const p of S.patch)if(p.nx===nx&&p.ny===ny&&Math.abs(nx?y-p.y:x-p.x)<1.3)return p;
 return{id:++S.nid,surf:true,type:ny<0?'floor':ny>0?'ceiling':'wall',x:nx?(nx>0?S.L:S.R):D.clamp(x,S.L+1,S.R-1),y:ny?(ny<0?D.H:0):D.clamp(y,1,D.H-1),nx,ny,w:1.9,br:.6,r:.6,m:GROUND,hard:1,sharp:0,heat:0,rest:.5,clear:0,hp:900,maxhp:900,fix:true,dead:false,held:-1,bw:0,bh:0,hitT:D.HT(),by:-1,born:S.t,vx:0,vy:0}}
const hold=(S,f,b)=>{if(b.surf&&!f.k.surf.some(p=>p.id===b.id)){f.k.surf.push(b);if(f.k.surf.length>6)f.k.surf.shift()}return b};
const find=(S,id)=>S.obs.find(b=>b.id===id&&!b.dead)||S.patch.find(p=>p.id===id)||S.U.map(f=>f.k.surf&&f.k.surf.find(p=>p.id===id)).find(Boolean);
/* where will they touch next, and when? the sharper the user, the closer the guess */
function landing(S,f,o,far=1.5){const ax=o.vx,ay=o.vy+(o.hang>0?0:D.UG*.35),tx=ax>.3?(S.R-o.r-o.x)/ax:ax<-.3?(S.L+o.r-o.x)/ax:9,ty=ay>.3?(D.H-o.r-o.y)/ay:ay<-.3?(o.r-o.y)/ay:9,t=Math.min(tx,ty);if(t>far||t<0)return null;const e=(1-f.smart)*2.6*t,x=o.x+ax*t+(S.rand()-.5)*e,y=o.y+ay*t+(S.rand()-.5)*e;return t===tx?{t,x:ax>0?S.R:S.L,y,nx:ax>0?-1:1,ny:0}:{t,x,y:ay>0?D.H:0,nx:0,ny:ay>0?-1:1}}
/* what would be worth giving a wall */
const SRC=b=>b.sharp>=.42?['sharp',b.sharp+.1]:b.heat>=.35?['heat',b.heat]:b.heat<=-.6?['heat',-b.heat*.75]:b.rest>=.9?['bounce',.85]:null;
function source(S,f){let best=null;for(const b of S.patch.length?[...S.obs,...S.patch]:S.obs){if(b.dead||b.held>=0||!b.surf&&(D.T[b.type].tmp||b.type==='gas'||b.type==='wall'))continue;if(b.surf&&len(b.x-D.foe(S,f).x,b.y-D.foe(S,f).y)<4)continue;const s=SRC(b),l=len(b.x-f.x,b.y-f.y);if(!s||l>REACH(f))continue;const w=s[1]*(1-.03*l)*(.75+S.rand()*.5);if(!best||w>best.w)best={b,p:s[0],w}}return best}
const orb=(f,n)=>f.k.orbs[n],idle=f=>f.k.orbs.filter(o=>!o.job);
function weigh(b,m){b.m=m;if(b.surf)return;const I=b.bw?m*(b.bw*b.bw+b.bh*b.bh)/12:m*b.br*b.br*.5;if(!b.fix){b.im=1/m;b.ii=1/I}}
function put(b,p,v){if(p==='weight')weigh(b,v);else if(p==='sharp')b.sharp=v;else if(p==='heat')b.heat=v;else if(p==='hard')b.hard=v;else if(p==='clear')b.clear=v;else if(p==='firm'){b.hp=v*Math.max(.2,b.hp/b.maxhp);b.maxhp=v}else if(p==='size'){if(!b.surf)resize(b,v)}else b.rest=v}
/* the same thing, as big as the other one was */
function resize(b,v){const z=v/b.br;b.br=v;b.sc*=z;if(b.r)b.r*=z;b.bw*=z;b.bh*=z;if(b.lv)for(const q of b.lv){q[0]*=z;q[1]*=z}weigh(b,b.m);D.verts(b)}
function unmark(f,id){f.k.marks=f.k.marks.filter(m=>m.id!==id)}
function mark(S,f,b,o){if(f.k.marks.some(m=>m.id===b.id))return;check(S,len(o.x-b.x,o.y-b.y)<b.br+1.1,'marked without touching');hold(S,f,b);if(f.k.marks.length>=2)f.k.marks.shift();f.k.marks.push({id:b.id,t:MARK});check(S,f.k.marks.length<=2,'three marks');bump(f,'mark');ev(S,{e:'mark',i:f.i,x:b.x,y:b.y,id:b.id})}
/* one property, both ways, and the marks are gone */
function exchange(S,f,p){const M=f.k.marks;if(M.length<2)return false;const a=find(S,M[0].id),b=find(S,M[1].id);f.k.marks=[];if(!a||!b||len(a.x-b.x,a.y-b.y)>FAR)return false;
 const u=PROPS[p](a),v=PROPS[p](b);put(a,p,v);put(b,p,u);check(S,PROPS[p](a)===v&&PROPS[p](b)===u,'exchange was not even');for(const[q,now,was]of[[a,v,u],[b,u,v]]){q.alt={p,up:now>was,t:S.t};if(q.surf){q.by=f.i;q.at=S.t;if(!S.patch.includes(q)){S.patch.push(q);if(S.patch.length>5)S.patch.shift()}bump(f,'surface');bump(f,'surface:'+p)}else{D.wake(q)}q.hitT=D.HT();if(p==='size'&&!q.fix)D.confine(S,q)}
 bump(f,'exchange');bump(f,'swap:'+p);ev(S,{e:'exchange',i:f.i,p,a:a.id,b:b.id,x:a.x,y:a.y,x2:b.x,y2:b.y,ta:a.type,tb:b.type,up:v>u});return true}
const hurtOf=(b,sp,m=b.m,sh=b.sharp,he=b.heat)=>Math.max(0,sp-2.4)*Math.sqrt(m)*(1+sh*.95+Math.abs(he)*.5);
const loose=(S,f,b)=>!D.T[b.type].tmp&&!b.dead&&!b.fix&&b.held<0&&!b.rope&&!(b.owner>=0&&S.F[b.owner]?.side===1-f.side&&b.fly>0);
/* Property Perception: what differs from what, and is it worth a trade? */
function plan(S,f,o){const cap=15*f.pw;let best=null;
 for(const P of S.obs){if(!loose(S,f,P)||P.m>cap||P.br>1)continue;if(len(P.x-f.x,P.y-f.y)>REACH(f))continue;const sp=D.throwSpeed(f,P),base=hurtOf(P,sp);
  const floor=len(P.x-P.x,D.H-P.y)<REACH(f)?stretch(S,P.x,D.H,0,-1):null;
  for(const Q of floor?[...S.obs,floor]:S.obs){if(Q===P||Q.dead||Q.held>=0||len(Q.x-f.x,Q.y-f.y)>REACH(f)||Q.rope)continue;
   for(const p of['weight','sharp','heat','bounce','size','clear','firm']){if(Q.surf&&p!=='weight')continue;if(Q.fix&&!Q.surf&&!/^(heat|sharp|bounce)$/.test(p))continue;const v=PROPS[p](Q),u=PROPS[p](P);let s=0;
    if(p==='weight'){if(v>=u*1.7&&v<=30)s=hurtOf(P,sp,v)}
    else if(p==='sharp'||p==='heat'){if(Math.abs(v)>=Math.abs(u)+.35)s=hurtOf(P,sp,P.m,p==='sharp'?v:P.sharp,p==='heat'?v:P.heat)}
    else if(p==='bounce'){if(v>=.75&&u<.5)s=base*1.5} // it comes back, and back again
    else if(p==='size'){if(v>=u*1.45&&v<=1.3)s=base*(1.12+.28*Math.min(2,v/u-1))} // harder to be anywhere else
    else if(p==='clear'){if(v>=.6&&u<.3)s=base*1.5} // nobody dodges what they cannot see
    else if((D.T[P.type].f||[]).length&&v<15&&u>30)s=base*1.45; // bursts on whatever it meets
    if(s<base*1.22)continue;const near=len(P.x-f.x,P.y-f.y)+len(Q.x-f.x,Q.y-f.y),w=s*(1-.018*near)*(.7+S.rand()*.6*(1.25-f.smart))*(p===f.k.lastP?.55:p===f.k.lastP2?.8:1);if(!best||w>best.w)best={w,s,P,Q,p}}}}
 return best}
function launchAt(S,f,o,b,k=1){const sp=D.throwSpeed(f,b)*k,d=D.aim(S,f,b.x,b.y,o,sp);D.confine(S,b);D.launch(S,f,b,d[0],d[1],sp);bump(f,'throws');ev(S,{e:'throw',i:f.i,x:b.x,y:b.y,type:b.type,dx:d[0],dy:d[1],v:sp,m:b.m})}
/* what a plate is doing; returns true when it is done */
const JOBS={
 strike(S,f,o,q,j){const d=norm(o.x-q.x,o.y-q.y);q.tx=o.x;q.ty=o.y;q.sp=15*f.spd;j.t++;if(j.t>62||o.inv>4&&j.t>30)return true;
  if(len(o.x-q.x,o.y-q.y)<o.r+.55){const far=len(q.x-f.x,q.y-f.y);if(o.kit.parry&&o.kit.parry(S,o,f,{kind:'orb',n:'orb',x:q.x,y:q.y,dx:d[0],dy:d[1],dmg:0})){q.vx=-d[0]*14;q.vy=-d[1]*14-2;q.dazed=40;return true}
   o.lastBy=f.i;let dm=23*f.pw*(1-.04*far),c=S.rand()<f.crit;if(c)dm*=1.5;D.hurt(S,o,dm*(f.awake>0?f.awakeK:1),{by:f.i,kind:'orb',x:q.x+d[0]*.4,y:q.y+d[1]*.4,dx:d[0],dy:d[1],stun:8,force:.34,crit:c});o.vx+=d[0]*3;o.vy+=d[1]*2.4;q.vx=-d[0]*7;q.vy=-d[1]*7-1.5;bump(f,'orbHit');return true}},
 mark(S,f,o,q,j){const b=find(S,j.id);if(!b||b.held>=0||++j.t>110)return true;q.tx=b.surf?b.x+b.nx*.5:b.x;q.ty=b.surf?b.y+b.ny*.5:b.y-(b.fix?b.br*.3:0);if(j.fast)q.sp=21*f.spd;q.sp=(j.fast?21:13)*f.spd;if(len(b.x-q.x,b.y-q.y)<b.br+.7){mark(S,f,b,q);return true}},
 cue(S,f,o,q,j){const b=find(S,j.id);if(!b||b.held>=0||++j.t>120)return true;q.tx=b.x;q.ty=b.y;q.sp=13*f.spd;if(len(b.x-q.x,b.y-q.y)<b.br+.6){if(j.mark)mark(S,f,b,q);j.at=j.at||j.t;q.tx=b.x;q.ty=b.y;if(j.wait&&j.wait()&&j.t-j.at<60)return false;launchAt(S,f,o,b,1);b.cue=f.i;j.fired&&j.fired(b);return true}},
 block(S,f,o,q,j){const b=find(S,j.id);if(!b||++j.t>34)return true;q.tx=b.x+b.vx*.05;q.ty=b.y+b.vy*.05;q.sp=22*f.spd;if(len(b.x-q.x,b.y-q.y)<b.br+.75){const v=len(b.vx,b.vy),e=D.turn(...norm(o.x-b.x,o.y-b.y),(S.rand()+S.rand()-1)*f.err*2.4);const k=Math.max(5,v*.75)*Math.min(1,2.6/Math.sqrt(b.m));b.vx=e[0]*k;b.vy=e[1]*k-1.5;b.owner=f.i;b.ownT=S.t-8;b.fly=0;q.vx=-e[0]*8;q.vy=-e[1]*8;bump(f,'blockOrb');ev(S,{e:'orbBlock',i:f.i,x:b.x,y:b.y,type:b.type});return true}},
 spoil(S,f,o,q,j){const c=o.k.made;if(!c||++j.t>80)return true;q.tx=c.put?c.x:o.sx+o.face*1.1;q.ty=c.put?c.y:o.sy;q.sp=15*f.spd;if(len(q.tx-q.x,q.ty-q.y)<.8){const p=c.parts[0].b;j.touch=true;const Q=find(S,j.other);if(!Q||!f.k.marks.some(m=>m.id===Q.id))return true;f.k.marks=[];const u=c.hard,v=Q.hard,pr='hard',z=Math.max(.15,v/Math.max(.1,u));c.dur*=z;if(c.wall)c.wall.hp*=z;c.hard=v;Q.hard=u;c.dulled=true;Q.alt={p:pr,up:true,t:S.t};bump(f,'exchange');bump(f,'spoil');ev(S,{e:'exchange',i:f.i,p:pr,a:-1,b:Q.id,x:o.sx,y:o.sy,x2:Q.x,y2:Q.y,ta:c.n,tb:Q.type,up:false,spoil:true});return true}},
 /* not at them: at what they have built */
 wreck(S,f,o,q,j){const c=o.kit.target?.(S,o,f);if(!c||++j.t>70)return true;q.tx=c.x;q.ty=c.y;q.sp=16*f.spd;if(len(c.x-q.x,c.y-q.y)<c.r+.55){const d=norm(c.x-q.x,c.y-q.y);bump(f,'wreck');o.kit.dent?.(S,o,f,c.x,c.y,.4,52*f.pw*(f.awake>0?f.awakeK:1),true);q.vx=-d[0]*9;q.vy=-d[1]*9-2;return true}},
 /* from both sides at once */
 pincer(S,f,o,q,j){j.t++;const s=j.s,hold=j.t<24;q.tx=o.x+(hold?s*2.5:0);q.ty=o.y+(hold?-.3:0);q.sp=(hold?17:21)*f.spd;if(j.t>64)return true;if(!hold&&len(o.x-q.x,o.y-q.y)<o.r+.55){const d=norm(o.x-q.x,o.y-q.y);q.vx=-d[0]*8;q.vy=-d[1]*8-2;if(o.kit.parry&&o.kit.parry(S,o,f,{kind:'orb',n:'orb',x:q.x,y:q.y,dx:d[0],dy:d[1],dmg:0})){q.dazed=40;return true}
   const both=S.t-(f.k.pinT||-99)<14;f.k.pinT=S.t;o.lastBy=f.i;if(D.hurt(S,o,(both?34:20)*f.pw*(f.awake>0?f.awakeK:1),{by:f.i,kind:'orb',x:q.x+d[0]*.4,y:q.y+d[1]*.4,dx:d[0],dy:d[1],stun:both?20:8,force:both?.65:.35})>0){bump(f,'orbHit');if(both){bump(f,'pincer');ev(S,{e:'pincer',i:f.i,x:o.x,y:o.y})}else{o.vx*=.3;o.vy*=.3}}return true}},
 /* picked up, whirled round, let go: faster than a push could make it */
 sling(S,f,o,q,j){const b=find(S,j.id);if(!b||(b.held>=0&&!j.got)||++j.t>150)return drop(S,f,j);
  if(!j.got){q.tx=b.x;q.ty=b.y;q.sp=14*f.spd;if(len(b.x-q.x,b.y-q.y)<b.br+.6){j.got=j.t;b.held=f.i;b.sleep=false;b.stuck=0;j.cx=b.x;j.cy=D.clamp(b.y-.8,1.4,D.H-1.4);ev(S,{e:'grab',i:f.i,x:b.x,y:b.y,type:b.type})}return false}
  const k=j.t-j.got,a=k*(.16+k*.012)*f.face;b.x=D.clamp(j.cx+D.cos(a)*1.05,S.L+b.br,S.R-b.br);b.y=D.clamp(j.cy+D.sin(a)*1.05,b.br,D.H-b.br);b.a=a;D.verts(b);q.x=q.tx=j.cx;q.y=q.ty=j.cy;q.vx=q.vy=0;
  if(k>=26){b.held=-1;launchAt(S,f,o,b,1.32);bump(f,'sling');return true}},
 /* one after another, whatever is small and near */
 volley(S,f,o,q,j){const b=find(S,j.ids[0]);if(++j.t>150)return true;if(!b||b.held>=0||b.fix){j.ids.shift();return !j.ids.length}q.tx=b.x;q.ty=b.y;q.sp=17*f.spd;if(len(b.x-q.x,b.y-q.y)<b.br+.6){launchAt(S,f,o,b,1);bump(f,'volley');j.ids.shift();return !j.ids.length}},
 /* something heavy is coming: touch it, and let it weigh what a pebble weighs */
 defuse(S,f,o,q,j){const b=find(S,j.id);if(!b||++j.t>46)return true;q.tx=b.x+b.vx*.06;q.ty=b.y+b.vy*.06;q.sp=22*f.spd;if(len(b.x-q.x,b.y-q.y)<b.br+.8){mark(S,f,b,{x:b.x,y:b.y});b.owner=f.i;b.ownT=S.t-8;return true}},
 /* what hangs over them does not have to */
 drop(S,f,o,q,j){const b=find(S,j.id);if(!b||!b.rope||++j.t>80)return true;q.tx=b.x;q.ty=b.y-.4;q.sp=16*f.spd;if(len(q.tx-q.x,q.ty-q.y)<b.br+.7){if(j.mark)mark(S,f,b,{x:b.x,y:b.y});D.cut(S,b,f.i);b.vy=Math.max(b.vy,3.5);bump(f,'sever');ev(S,{e:'sever',i:f.i,x:b.x,y:b.y-.6});j.fired&&j.fired();return true}}};
function drop(S,f,j){const b=j.got&&find(S,j.id);if(b&&b.held===f.i){b.held=-1;D.confine(S,b)}return true}
const send=(f,q,n,o={})=>{q.job={n,t:0,cz:f.cz||null,...o}};
const callOff=(S,f)=>{for(const q of f.k.orbs){if(q.job&&q.job.got)drop(S,f,q.job);q.job=null}};
D.kit('crossfade',{id:'crossfade',fists:false,ownCover:false,temper:-.3,skip:['barrage','punch','throw','guard','sever'],
 init(S,f){f.k={marks:[],surf:[],src:null,orbs:[0,1].map(n=>({n,x:f.x-f.face*(1+n*.6),y:f.y-1+n,vx:0,vy:0,tx:f.x,ty:f.y,sp:9,job:null,dazed:0})),plan:null,lastP:'',lastP2:'',spin:0,rev:0,pinT:-99}},
 mood:(S,f,o)=>(gapTo(f,o)>5?.3:gapTo(f,o)<2.5?-.35:0)+(f.k.plan?-.1:0),
 step(S,f,o){const k=f.k;for(const m of k.marks)m.t--;k.marks=k.marks.filter(m=>m.t>0&&find(S,m.id));check(S,k.marks.length<=2,'marks');
  if((f.stun>6||f.bound>0)&&k.orbs.some(q=>q.job&&q.job.n!=='block'))callOff(S,f);
  for(const q of k.orbs){if(q.dazed>0)q.dazed--;
   const side=q.n?1:-1,fr=f.front;q.sp=8*f.spd;
   if(f.act&&f.act.n==='revolve'){const a=f.act.t*.3+q.n*3.14159265,rr=f.act.ph?2.1:1.3;q.tx=o.x+D.cos(a)*rr;q.ty=o.y+D.sin(a)*rr;q.sp=26;q.job=null}
   else if(f.guard>0&&!q.job){q.tx=f.x+f.face*1.15;q.ty=f.y-.1+side*.62;q.sp=20}
   else if(k.spin>0){const a=S.t*.42+q.n*Math.PI*0+q.n*3.14159265;q.tx=f.x+D.cos(a)*1.75;q.ty=f.y+D.sin(a)*1.75;q.sp=24}
   else if(q.job){if(q.dazed<=0&&D.under(S,q.job.cz,()=>JOBS[q.job.n](S,f,o,q,q.job)))q.job=null}
   else{q.tx=f.x+f.face*((-1.15-.3*side)*(1-fr)+(1.05+.12*side)*fr);q.ty=f.y-.45+side*(.62+.16*fr)+D.sin(S.t*.05+q.n*2)*.1}
   const d=norm(q.tx-q.x,q.ty-q.y),l=len(q.tx-q.x,q.ty-q.y),v=Math.min(q.sp*(f.awake>0?1.35:1),l*9),s=q.dazed>0?.04:.24;q.vx+=(d[0]*v-q.vx)*s;q.vy+=(d[1]*v-q.vy)*s;q.x+=q.vx*D.DT;q.y+=q.vy*D.DT;
   const r=len(q.x-f.x,q.y-f.y);if(r>REACH(f)+.5){q.x=f.x+(q.x-f.x)*(REACH(f)+.5)/r;q.y=f.y+(q.y-f.y)*(REACH(f)+.5)/r;if(q.job&&!/^(cue|sling)$/.test(q.job.n))q.job=null}
   if(!f.pass)q.x=D.clamp(q.x,S.L+.4,S.R-.4);q.y=D.clamp(q.y,.4,D.H-.4)}
  f.sx=(k.orbs[0].x+k.orbs[1].x)/2;f.sy=(k.orbs[0].y+k.orbs[1].y)/2;
  if(k.spin>0){k.spin--;const g=len(o.x-f.x,o.y-f.y);if(g<f.r+o.r+1.15&&!k.hitSpin&&!o.inv){k.hitSpin=true;const d=norm(o.x-f.x,o.y-f.y);o.lastBy=f.i;if(o.act)D.cancel(S,o);D.hurt(S,o,22*f.pw,{by:f.i,kind:'orb',x:o.x-d[0]*.7,y:o.y-d[1]*.7,dx:d[0],dy:d[1]-.15,stun:10,launch:10.5,force:.5});bump(f,'repel')}
   for(const b of S.obs){if(b.fix||b.held>=0||b.rope||b.stuck>0)continue;const dx=b.x-f.x,dy=b.y-f.y,l=len(dx,dy);if(l<2.3&&l>.1&&len(b.vx,b.vy)>3&&b.owner!==f.i){b.vx=dx/l*9;b.vy=dy/l*9;b.owner=f.i;b.ownT=S.t-8}}}
  /* the trade happens while the thing is already on its way */
  const p=k.plan;if(p){p.t++;const P=find(S,p.P);if(!P||p.t>(p.defuse?60:p.wall?150:300)||(p.fired&&S.t-p.fired>70)){k.plan=null}
   else if(p.defuse||p.ignite||p.wall){if(k.marks.length===2&&k.marks.every(m=>m.id===p.P||m.id===p.Q)){if(exchange(S,f,p.p)){bump(f,p.defuse?'defuse':p.wall?'wallset':'ignite');if(p.ignite){o.lastBy=f.i;P.hp=0;D.shatter(S,P,f.i,P.x,P.y,0,0)}}k.plan=null}}
   else if(p.fired&&(S.t-p.fired>9+(p.wait||0)||len(P.x-o.x,P.y-o.y)<3.4)){exchange(S,f,p.p);k.plan=null}}},
 edge:()=>.72,
 shift(f,dx){for(const o of f.k.orbs)o.x+=dx},
 leave(S,f){callOff(S,f);f.k.marks=[];f.k.plan=null;f.k.src=null;f.k.surf=[]},
 awaken(S,f){f.cd.plan=0;f.cd.spin=0},
 acts:{
  /* both plates round and round them, closer each time */
  revolve:{start(S,f,a){f.cd.revolve=430;spend(f,28);a.len=Math.floor(f.bLen*.95*(f.awake>0?1.15:1));a.ph=0;a.hits=0;a.solid=false;callOff(S,f);f.k.plan=null;ev(S,{e:'revolve',i:f.i,x:f.sx,y:f.sy})},
   step(S,f,a){const o=D.foe(S,f),k=f.k,near=k.orbs.every(q=>len(q.x-o.x,q.y-o.y)<2.6);
    if(a.ph===0){if(a.t>34&&!near){D.learn(S,f,'revolve',false);return true}if(near&&a.t>8){a.ph=1;a.p=0}}
    else if(a.ph===1){a.p++;o.hang=2;const g=Math.max(6,Math.round(f.gap*1.75));
     if(a.p%g===0){const q=k.orbs[(a.p/g)&1],d=norm(o.x-q.x,o.y-q.y),x=o.x-d[0]*.6,y=o.y-d[1]*.6;if(!(o.kit.parryFist&&o.kit.parryFist(S,o,f,x,y,8.2*f.pw))&&S.rand()<f.acc&&!o.inv){o.lastBy=f.i;D.hurt(S,o,8.2*f.pw*(f.awake>0?f.awakeK:1),{by:f.i,kind:'barrage',x,y,dx:d[0],dy:d[1],stun:7,force:.16});a.hits++;bump(f,'orbHit');o.vx=o.vx*.5-d[0]*.4;o.vy=o.vy*.5-d[1]*.4}if(S.over)return true}
     if(len(o.x-f.x,o.y-f.y)>REACH(f)){return true}
     if(a.p%16===0&&a.p>18&&o.calm<=0&&S.rand()<.09+.11*o.smart){ev(S,{e:'break free',i:o.i,x:o.x,y:o.y});o.stun=0;o.hang=0;o.calm=40;bump(o,'free');o.inv=Math.max(o.inv,10);for(const q of k.orbs){const d=norm(q.x-o.x,q.y-o.y);q.vx=d[0]*12;q.vy=d[1]*12;q.dazed=30}return true}
     if(a.p>=a.len){a.ph=2;a.p=0;ev(S,{e:'windfin',i:f.i})}}
    else{a.p++;if(a.p===12){const d=norm(o.x-f.x,o.y-f.y);if(near&&!o.inv&&!(o.kit.parry&&o.kit.parry(S,o,f,{n:'barrage',kind:'finish',dmg:28*f.pw,stun:16,launch:12,hard:.6}))){o.calm=0;D.strike(S,f,o,{dmg:28*f.pw,kind:'finish',stun:16,launch:12.5*(.85+f.pw*.18),force:.95});bump(f,'finish')}D.learn(S,f,'revolve',true)}return a.p>20}
    return false}}},
 rules:[
  {id:'exchange',w(S,f,o){if(f.k.plan||!ready(f,'plan')||f.energy<20||idle(f).length<2)return 0;const p=plan(S,f,o);f._pl=p;return p?4+Math.min(2.4,p.s/38):0},
   do(S,f,o){const p=f._pl;f.cd.plan=f.awake>0?125:205;spend(f,17);f.k.lastP2=f.k.lastP;f.k.lastP=p.p;f.k.marks=[];const a=orb(f,0),b=orb(f,1);const da=len(a.x-p.P.x,a.y-p.P.y)+len(b.x-p.Q.x,b.y-p.Q.y),db=len(b.x-p.P.x,b.y-p.P.y)+len(a.x-p.Q.x,a.y-p.Q.y),[oP,oQ]=da<db?[a,b]:[b,a];
    const pl=f.k.plan={p:p.p,P:p.P.id,Q:p.Q.id,t:0,fired:0,wait:Math.floor(S.rand()*8)};hold(S,f,p.Q);send(f,oQ,'mark',{id:p.Q.id});
    send(f,oP,'cue',{id:p.P.id,mark:true,wait:()=>f.k.plan===pl&&!f.k.marks.some(m=>m.id===p.Q.id),fired:()=>{pl.fired=S.t}});ev(S,{e:'call',i:f.i,ab:0,x:f.sx,y:f.sy})}},
  {id:'spoil',w(S,f,o){const c=o.k.made;if(!c||c.dulled||!ready(f,'plan')||f.energy<20||idle(f).length<2||len(o.sx-f.x,o.sy-f.y)>REACH(f))return 0;let Q=null;for(const b of S.obs)if(loose(S,f,b)&&b.hard<c.hard*.6&&len(b.x-f.x,b.y-f.y)<REACH(f)&&(!Q||b.hard<Q.hard))Q=b;f._sp=Q;return Q?3.6:0},
   do(S,f,o){f.cd.plan=240;spend(f,18);f.k.marks=[];const[a,b]=f.k.orbs;send(f,a,'mark',{id:f._sp.id});send(f,b,'spoil',{other:f._sp.id,p:'hard'});ev(S,{e:'call',i:f.i,ab:0,x:f.sx,y:f.sy})}},
  {id:'smash',w(S,f,o){const c=o.kit.target?.(S,o,f);return c&&idle(f).length&&ready(f,'orb')&&f.energy>=6&&len(c.x-f.x,c.y-f.y)<REACH(f)-1?2.2+f.smart:0},do(S,f){f.cd.orb=56*f.cad;spend(f,5);send(f,idle(f)[0],'wreck')}},
  {id:'orb',w(S,f,o){const q=idle(f);return q.length&&ready(f,'orb')&&f.energy>=6&&gapTo(f,o)<REACH(f)-1.5?2.3+(gapTo(f,o)<3.5?1:0):0},do(S,f,o){const q=idle(f);f.cd.orb=56*f.cad;spend(f,5.5);send(f,q[0],'strike');if(q[1]&&S.rand()<f.smart*.5){f.cd.orb=92*f.cad;spend(f,5);send(f,q[1],'strike',{t:-9})}}},
  /* something sharp, hot or springy is kept marked, for when it is wanted */
  {id:'prep',reflex:1,p:.5,w(S,f,o){const k=f.k;if(k.plan||k.marks.length||!idle(f).length||f.energy<24||!ready(f,'prep'))return 0;k._s=source(S,f);return k._s?2.2*f.smart+(gapTo(f,o)>3?.8:0):0},do(S,f){f.cd.prep=200;spend(f,4);const s=f.k._s;f.k.src={id:s.b.id,p:s.p};send(f,idle(f)[0],'mark',{id:s.b.id})}},
  /* they are about to hit that wall: let it be sharp by then */
  {id:'snapwall',reflex:1,p:.85,w(S,f,o){const k=f.k,s=k.src;if(k.plan||!s||k.marks.length!==1||k.marks[0].id!==s.id||!ready(f,'plan')||f.energy<15||o.inv>6||!(o.launched>0||len(o.vx,o.vy)>6))return 0;const l=landing(S,f,o,1.1);if(!l||l.t<.12)return 0;const q=idle(f).find(q=>len(q.x-l.x,q.y-l.y)/(17*f.spd)<l.t+.02&&len(l.x-f.x,l.y-f.y)<REACH(f));if(!q)return 0;k._w=[l,q];return S.rand()<f.smart?6.2:0},
   do(S,f,o){const k=f.k,[l,q]=k._w,b=hold(S,f,stretch(S,l.x,l.y,l.nx,l.ny));f.cd.plan=f.awake>0?120:195;spend(f,15);k.plan={p:k.src.p,P:k.src.id,Q:b.id,t:0,fired:0,wall:true};k.src=null;bump(f,'snapwall');send(f,q,'mark',{id:b.id,fast:true});ev(S,{e:'call',i:f.i,ab:1,soft:1,x:f.sx,y:f.sy})}},
  /* or in good time: where they keep coming down */
  {id:'seed',w(S,f,o){const k=f.k;if(k.plan||!ready(f,'seed')||f.energy<18||idle(f).length<2||S.patch.length>4)return 0;const l=landing(S,f,o,1.6);if(!l||len(l.x-f.x,l.y-f.y)>REACH(f)||S.patch.some(p=>p.nx===l.nx&&p.ny===l.ny&&Math.abs(l.nx?p.y-l.y:p.x-l.x)<1.6))return 0;const s=source(S,f);k._d=s&&[s,l];return s&&s.b!==undefined?4.6+1.8*f.smart:0},
   do(S,f,o){const k=f.k,[s,l]=k._d,b=hold(S,f,stretch(S,l.x,l.y,l.nx,l.ny));f.cd.plan=f.awake>0?125:205;f.cd.seed=240;spend(f,17);k.marks=[];k.src=null;hold(S,f,s.b);k.plan={p:s.p,P:s.b.id,Q:b.id,t:0,fired:0,wall:true};const[u,v]=k.orbs,n=len(u.x-b.x,u.y-b.y)+len(v.x-s.b.x,v.y-s.b.y)<len(v.x-b.x,v.y-b.y)+len(u.x-s.b.x,u.y-s.b.y);send(f,n?u:v,'mark',{id:b.id,fast:true});send(f,n?v:u,'mark',{id:s.b.id,fast:true});ev(S,{e:'call',i:f.i,ab:0,x:f.sx,y:f.sy})}},
  {id:'revolve',w(S,f,o){return ready(f,'revolve')&&f.energy>=30&&o.inv<=0&&idle(f).length===2&&f.k.spin<=0&&gapTo(f,o)<REACH(f)*.62?(o.stun>0||o.bound>0?6:4.4)*(gapTo(f,o)<2?1.15:1):0},do:(S,f)=>begin(S,f,'revolve')},
  {id:'pincer',w(S,f,o){return ready(f,'pincer')&&f.energy>=13&&idle(f).length===2&&!f.k.plan&&gapTo(f,o)<REACH(f)-2.5?3.4+(o.stun>0||o.bound>0?1.5:0):0},do(S,f,o){f.cd.pincer=235*f.cad;spend(f,11);const[a,b]=f.k.orbs,s=a.x<b.x?-1:1;send(f,a,'pincer',{s});send(f,b,'pincer',{s:-s})}},
  {id:'ignite',w(S,f,o){if(f.k.plan||!ready(f,'plan')||f.energy<18||idle(f).length<2)return 0;let g=null,Q=null;for(const b of S.obs){if(b.type==='gas'&&!b.dead&&b.held<0&&len(b.x-o.x,b.y-o.y)<3.1&&len(b.x-f.x,b.y-f.y)>4.6&&len(b.x-f.x,b.y-f.y)<REACH(f))g=b;if(b.heat>=.4&&!b.dead&&b.held<0&&len(b.x-f.x,b.y-f.y)<REACH(f)&&(!Q||b.heat>Q.heat))Q=b}f._ig=g&&Q&&g!==Q?[g,Q]:null;return f._ig?7:0},do(S,f){const[g,Q]=f._ig;f.cd.plan=205;spend(f,17);f.k.marks=[];f.k.plan={p:'heat',P:g.id,Q:Q.id,t:0,fired:0,ignite:true};const[a,b]=f.k.orbs,n=len(a.x-g.x,a.y-g.y)<len(b.x-g.x,b.y-g.y);send(f,n?a:b,'mark',{id:g.id});send(f,n?b:a,'mark',{id:Q.id});ev(S,{e:'call',i:f.i,ab:0,x:f.sx,y:f.sy})}},
  {id:'drop',w(S,f,o){if(f.k.plan||!idle(f).length||f.energy<8||!ready(f,'drop'))return 0;for(const b of S.obs)if(b.rope&&!b.dead&&b.rope.hp!==undefined&&Math.abs(b.x-o.x)<1.5&&o.y>b.y+.5&&len(b.x-f.x,b.y-f.y)<REACH(f)){f._dr=b;return 6}return 0},do(S,f){const b=f._dr;f.cd.drop=160;spend(f,7);const I=idle(f);let Q=null;if(I.length===2&&f.energy>=14)for(const q of S.obs)if(loose(S,f,q)&&q.m>b.m*1.6&&len(q.x-f.x,q.y-f.y)<REACH(f)&&(!Q||q.m>Q.m))Q=q;
    if(Q&&ready(f,'plan')){f.cd.plan=205;spend(f,9);f.k.marks=[];const pl=f.k.plan={p:'weight',P:b.id,Q:Q.id,t:0,fired:0,wait:0};send(f,I[1],'mark',{id:Q.id});send(f,I[0],'drop',{id:b.id,mark:true,fired:()=>{pl.fired=S.t}})}else send(f,I[0],'drop',{id:b.id})}},
  {id:'volley',w(S,f,o){if(f.k.plan||!ready(f,'volley')||f.energy<15||!idle(f).length||D.dist(f,o)<2.4)return 0;const l=S.obs.filter(b=>loose(S,f,b)&&b.m<2&&len(b.x-f.x,b.y-f.y)<REACH(f)*.62).sort((p,q)=>hurtOf(q,10)-hurtOf(p,10)||p.id-q.id);f._vl=l;return l.length>=3?3.3:0},do(S,f){f.cd.volley=260;spend(f,14);const I=idle(f),l=f._vl.slice(0,I.length>1?6:3).map(b=>b.id);if(I.length>1){send(f,I[0],'volley',{ids:l.filter((_,i)=>i%2===0)});send(f,I[1],'volley',{ids:l.filter((_,i)=>i%2)})}else send(f,I[0],'volley',{ids:l})}},
  {id:'sling',w(S,f,o){if(f.k.plan||!ready(f,'sling')||f.energy<12||!idle(f).length||D.dist(f,o)<3)return 0;let best=null;for(const b of S.obs){if(!loose(S,f,b)||b.m>14*f.pw||b.m<.8)continue;const d=len(b.x-f.x,b.y-f.y);if(d>REACH(f)*.6)continue;const s=hurtOf(b,D.throwSpeed(f,b)*1.32)*(.75+S.rand()*.5)/(1+d*.05);if(!best||s>best.s)best={b,s}}f._sl=best;return best?1.8+Math.min(1.6,best.s/36):0},do(S,f){f.cd.sling=215;spend(f,11);send(f,idle(f)[0],'sling',{id:f._sl.b.id})}},
  {id:'defuse',reflex:1,p:.6,w(S,f){if(f.k.plan||!ready(f,'defuse')||f.energy<10||idle(f).length<2)return 0;const t=threat(S,f);if(!t||t.t<.14||t.b.m<3||D.T[t.b.type].tmp)return 0;let Q=null;for(const b of S.obs)if(loose(S,f,b)&&b!==t.b&&b.m<t.b.m*.4&&f.k.orbs.some(q=>len(q.x-b.x,q.y-b.y)<4)&&(!Q||b.m<Q.m))Q=b;f._df=Q&&[t.b,Q];return Q?6.4:0},do(S,f){const[b,Q]=f._df;f.cd.defuse=210;spend(f,9);f.k.marks=[];f.k.plan={p:'weight',P:b.id,Q:Q.id,t:0,fired:0,defuse:true};const[u,v]=f.k.orbs,n=len(u.x-b.x,u.y-b.y)<len(v.x-b.x,v.y-b.y);send(f,n?u:v,'defuse',{id:b.id});send(f,n?v:u,'mark',{id:Q.id})}},
  {id:'wall',reflex:1,p:.45,w(S,f,o){if(!ready(f,'guard')||f.energy<10||idle(f).length<2)return 0;const t=threat(S,f);if(t&&(t.b.x-f.x)*f.face>0&&t.t<.45)return t.d>14?5:2.4;const a=o.act;return a&&((a.n==='punch'&&a.t>=f.react-2&&a.t<a.w)||(a.n==='barrage'&&a.ph<=1))&&gapTo(o,f)<(a.reach||o.reach)+.7?4.2:0},do:(S,f)=>begin(S,f,'guard',{len:Math.floor(32+9*f.hold)})},
  {id:'cue',w(S,f,o){if(f.k.plan||!ready(f,'cue')||f.energy<9||!idle(f).length||D.dist(f,o)<2.6)return 0;let best=null;for(const b of S.obs){if(!loose(S,f,b)||b.m>16*f.pw)continue;const d=len(b.x-f.x,b.y-f.y);if(d>REACH(f)*.7)continue;const s=hurtOf(b,D.throwSpeed(f,b))*(.75+S.rand()*.5)/(1+d*.05);if(!best||s>best.s)best={b,s}}f._c=best;return best?1.5+Math.min(1.6,best.s/34):0},do(S,f){f.cd.cue=165;spend(f,10);send(f,idle(f)[0],'cue',{id:f._c.b.id})}},
  {id:'intercept',reflex:1,p:.75,w(S,f){if(!ready(f,'block')||f.energy<6)return 0;const t=threat(S,f);if(!t||t.t<.05)return 0;const q=f.k.orbs.filter(q=>!q.job&&q.dazed<=0&&len(q.x-t.b.x,q.y-t.b.y)<REACH(f)*.6);f._t=t;f._q=q[0];return q.length?6:0},do(S,f){f.cd.block=64;spend(f,7);send(f,f._q,'block',{id:f._t.b.id})}},
  {id:'spin',reflex:1,p:.5,w(S,f,o){return ready(f,'spin')&&f.energy>=14&&gapTo(f,o)<2.1&&(o.act||gapTo(f,o)<1.2)?5:0},do(S,f){f.cd.spin=270;spend(f,14);callOff(S,f);f.k.spin=34;f.k.hitSpin=false;ev(S,{e:'spin',i:f.i,x:f.x,y:f.y})}}],
 train:[['Sharpen the floor',(S,f)=>{const b=stretch(S,D.foe(S,f).x,D.H,0,-1);b.sharp=1;b.by=f.i;b.at=S.t;if(!S.patch.includes(b))S.patch.push(b)}],['Heat the nearest wall',(S,f)=>{const o=D.foe(S,f),l=o.x<(S.L+S.R)/2,b=stretch(S,l?S.L:S.R,o.y,l?1:-1,0);b.heat=.95;b.by=f.i;b.at=S.t;if(!S.patch.includes(b))S.patch.push(b)}],['Make the floor springy',(S,f)=>{const b=stretch(S,D.foe(S,f).x,D.H,0,-1);b.rest=.95;b.by=f.i;b.at=S.t;if(!S.patch.includes(b))S.patch.push(b)}],['Drop it some things',(S,f)=>{for(const t of['anvil','knife','pebble','pot','crate','ice'])if(S.obs.length<24)D.mk(S,t,D.clamp(f.x+(S.rand()-.5)*7,1.2,16.8),1.4)}]]});
/* for a person at the controls (pilots/crossfade.js) */
D.cf={GROUND,JOBS,PROPS,REACH,FAR,find,stretch,hold,mark,exchange,send,idle,callOff,loose,hurtOf,launchAt,orb};
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).crossfade={faces:1,cut:0,parts:2,text:'eid52k',face:[.71,.36,.62],calls:['Property Exchange','Property Perception'],kj:['交換','知覚'],frames:['lens','strip','split'],fist:['#f1e8dc','#6a2fb8'],hint:{x:0,y:0,w:1327,h:945},
 P:{weight:['軽','重','Light','Heavy','#c9d3ff'],sharp:['鈍','鋭','Blunt','Sharp','#ff4f9a'],heat:['冷','熱','Cold','Hot','#ff9d2e'],hard:['軟','硬','Soft','Hard','#e6b422'],bounce:['静','弾','Dead','Bouncy','#8fffc8'],size:['小','大','Small','Big','#ffb3d9'],clear:['現','透','Seen','Unseen','#d9fbff'],firm:['脆','固','Brittle','Tough','#f0c98e']},
 hud(x,f,w,h,t){const A=DuelArt,Y=21;for(let i=0;i<2;i++){const m=f.k.marks[i],X=24+i*46;x.save();x.translate(X,Y);x.rotate(m?t*1.5:0);for(const[c,lw]of[[A.K,10],[m?'#6acdfb':'#6b5a7c',4]]){x.strokeStyle=c;x.lineWidth=lw;x.lineJoin='round';x.beginPath();for(let q=0;q<8;q++){const a=q*Math.PI/4,r=q%2?6:15;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.stroke()}x.restore();if(m){x.strokeStyle='#ffc21a';x.lineWidth=3;x.beginPath();x.arc(X,Y,18.5,-1.57,-1.57+A.TAU*m.t/3600);x.stroke()}}
  DuelCap(x,'MARKS',20,48);const p=f.k.plan,P=p&&DuelLook.crossfade.P[p.p];
  if(P){x.font='400 21px "Dela Gothic One","Noto Sans CJK JP",sans-serif';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=7;x.strokeStyle=A.K;x.fillStyle=P[4];const q=P[1]+'⇄'+P[0];x.strokeText(q,96,Y);x.fillText(q,96,Y)}
  DuelCap(x,P?'SWAPPING '+{weight:'WEIGHT',sharp:'SHARPNESS',heat:'HEAT',hard:'HARDNESS',bounce:'BOUNCE',size:'SIZE',clear:'VISIBILITY',firm:'TOUGHNESS'}[p.p]:'EXCHANGE',88,48,P?P[4]:'#b9a9c9')},
 over(){},front(){},
 world(x,f,t,S){const A=DuelArt;const M=f.k.marks.map(m=>S.obs.find(b=>b.id===m.id)||f.k.surf.find(b=>b.id===m.id)||S.patch.find(b=>b.id===m.id)).filter(Boolean);
  if(M.length===2){x.save();x.globalAlpha=.5+.3*Math.sin(t*9);x.fillStyle='#6acdfb';const a=M[0],b=M[1],l=Math.hypot(b.x-a.x,b.y-a.y),g=Math.atan2(b.y-a.y,b.x-a.x);x.translate(a.x,a.y);x.rotate(g);for(let q=(t*3)%.6;q<l;q+=.6)x.fillRect(q,-.05,.3,.1);x.restore()}
  for(const b of M){x.save();x.translate(b.x,b.y);x.rotate(t*1.6);for(const[c,w]of[[A.K,.17],['#6acdfb',.08]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let q=0;q<8;q++){const a=q*Math.PI/4,r=q%2?.16:.46;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.stroke()}x.restore()}}};
