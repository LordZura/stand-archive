/* ===== AT THE CONTROLS: what a person's hands mean to a fighter. Pure numbers, like sim.js: the same seed with the same hands is the same fight everywhere.
   The hands arrive as one small record per step on a tape (cfg.tape[i][t]); a replay, a clip or the other player's screen reads the same tape.
   A person's acts carry the same names and fields as the instincts' (punch, barrage, guard, throw), so whoever fights them reads them the same way. ===== */
const DuelPilot=(D=>{
const{len,norm,clamp,ev,bump,spend,ready,begin,cancel,strike,smash,learn,foe,gapTo,throwSpeed,launch,wake,cut,confine,verts}=D;
/* the buttons, one bit each */
const B={hit:1,guard:2,dodge:4,grab:8,a1:16,a2:32,a3:64,a4:128,a5:256,use:512,rush:1024,ult:2048}; // rush: a phone's held stick, a barrage straight away. ult: the ultimate
/* the ultimate: once a fight, whenever you like, for most of the energy there is. Each Stand's own is its controls' `ult` ({cost, name, go}) */
const ULT=75,ULTHOLD=20;
const BITS=Object.values(B);
/* how it feels. Every number of the hands is here */
const FEEL={
 run:1.08,      // top running speed, times the user's own (Speed grade)
 grip:7.5,      // how quickly a run reaches it (per second)
 coast:1.7,     // how quickly it fades with nothing pressed
 float:.5,      // holding up takes this much of the fall away
 dive:9,        // holding down pulls this much harder
 jump:6.4,      // up while touching the floor
 hop:3.1,       // the floor's own bounce, nothing pressed (at least)
 low:1.2,       // the floor's bounce with down held: staying low
 wallJump:[5.2,6.2],
 cap:1.3,       // fastest climb, times the run
 fall:1.9,      // fastest fall, times the run
 hold:12,       // steps a press must last to be a hold (the barrage)
 buffer:8,      // a press waits this long for the fighter to be free
 keep:20,       // a let-go (with its aim and choice) waits this long
 snap:.94,      // aim help: within this cosine of the foe it leans toward them
 lean:.6,       // and this much
 mash:.016};    // each press in a clash
/* light, medium, heavy: picked by how far from the user the aim is. w wind-up, r reach, d damage, s stun, l launch, cd cooldown, c energy */
const TIER=[{w:.6,r:.62,d:.7,s:8,l:0,cd:30,c:3},{w:1,r:1,d:1,s:11,l:0,cd:46,c:4},{w:1.65,r:1.22,d:1.45,s:15,l:7.5,cd:84,c:9}];
const RING=[.58,1.02];
const tierAt=(f,l)=>l<f.reach*RING[0]?0:l<f.reach*RING[1]?1:2;
const blank=f=>({mx:0,my:0,ax:f.x+f.face*3,ay:f.y,b:0,sel:0});
/* what goes on the tape: rounded, so every machine reads exactly the same numbers */
const q7=v=>Math.round(clamp(v,-1,1)*127)/127,q5=v=>Math.round(v*32)/32;
function put(tape,i,t,h){const r={mx:q7(h.mx||0),my:q7(h.my||0),ax:q5(h.ax),ay:q5(h.ay),b:h.b|0,sel:h.sel|0};(tape[i]=tape[i]||[])[t]=r;return r}
/* the Stands' own controls (pilots/<id>.js) */
const KITS=Object.create(null);
const own=f=>KITS[f.spec.stand.id];

function arm(S,f){f.ctl=true;(S.ctl=S.ctl||[]).push(f.i);
 /* the person's own skill takes the place of the user's mind: no wobble, no Battle IQ. The same for everyone */
 f.err=0;f.smart=.64;f.react=13;f.knows=6;f.want=0;f.temper=0;f.quirk={};
 f.in=blank(f);f.pin=f.in;f.hd={};f.prs={};f.rel={};for(const b of BITS){f.hd[b]=0;f.prs[b]=-99}own(f)?.arm?.(S,f)}
/* this step's hands */
function feed(S){const T=S.cfg.tape||{};for(const i of S.ctl){const f=S.F[i];if(!f)continue;const l=T[i],h=l&&(l[S.t]||l[l.length-1]);f.pin=f.in;f.in=h||f.in}}
/* a press waits a little for the fighter to be free; one that is still held waits until it is used */
const down=(f,b)=>!!(f.in.b&b),fresh=(S,f,b)=>f.prs[b]>=0&&(S.t-f.prs[b]<=FEEL.buffer||b!==B.hit&&down(f,b)),use=(f,b)=>{f.prs[b]=-99};
/* a let-go waits too, with where the aim was and what was chosen at that moment */
const up=(S,f,b)=>{const r=f.rel[b];return r&&S.t-r.t<=FEEL.keep?r:null},done=(f,b)=>{f.rel[b]=null};
function read(S,f,o){for(const b of BITS){if(f.in.b&b){if(!(f.pin.b&b)){f.prs[b]=S.t;f.rel[b]=null}f.hd[b]++}else{if(f.hd[b])f.rel[b]={t:S.t,hd:f.hd[b],ax:f.in.ax,ay:f.in.ay,sel:f.in.sel};f.hd[b]=0}}
 own(f)?.read?.(S,f,o);
 /* a dodge cuts a wind-up short */
 if(fresh(S,f,B.dodge)&&f.act&&f.stun<=0&&f.bound<=0&&ready(f,'dodge')&&(f.act.n==='punch'&&f.act.t<f.act.w||f.act.n==='guard')){cancel(S,f);dodge(S,f,o)}}
function face(S,f){const dx=f.in.ax-f.x;if(Math.abs(dx)>.3)f.face=dx>0?1:-1}
/* where they are aiming, with a little help: close to the foe leans onto them */
function aimAt(S,f,o,reach){let dx=f.in.ax-f.x,dy=f.in.ay-f.y;const l=len(dx,dy);if(l<.05){dx=f.face;dy=0}else{dx/=l;dy/=l}
 if(o&&!o.out){const e=norm(o.x-f.x,o.y-f.y),c=dx*e[0]+dy*e[1];if(c>FEEL.snap&&gapTo(f,o)<reach+1){const k=FEEL.lean;[dx,dy]=norm(dx+(e[0]-dx)*k,dy+(e[1]-dy)*k)}}
 return{dx,dy,l}}
/* nearest point of a straight blow to somebody */
function along(x,y,dx,dy,L,p){const t=clamp((p.x-x)*dx+(p.y-y)*dy,0,L);return len(p.x-x-dx*t,p.y-y-dy*t)}
/* what the hands can lift: near the aim, within the Stand's reach */
function grabbable(S,f){const cap=24*f.pw*f.pw;let best=null;for(const b of S.obs){if(b.dead||b.fix||b.held>=0||b.m>cap||D.T[b.type].tmp||b.part)continue;if(b.stuck>0&&b.keep)continue;const u=len(b.x-f.x,b.y-f.y);if(u>f.reach+1.1)continue;const s=len(b.x-f.in.ax,b.y-f.in.ay)+u*.5;if(!best||s<best.s)best={b,s}}return best&&best.b}
function dodge(S,f,o){let dx=f.in.mx,dy=f.in.my;if(len(dx,dy)<.3){dx=-f.face;dy=-.3}[dx,dy]=norm(dx,dy);use(f,B.dodge);begin(S,f,'dodge',{dx,dy})}

/* free to act: what was pressed, in order */
function think(S,f,o){if(f.act)return;const K=own(f),fist=D.humanoid(f);
 if(fresh(S,f,B.dodge)&&ready(f,'dodge'))return dodge(S,f,o);
 {const r=up(S,f,B.ult);if(r){done(f,B.ult);const u=K?.ult,hold=r.hd>=ULTHOLD;
  /* go() may say no (nothing to use it on): then nothing is spent and it stays for later */
  if(u&&!f.ultUsed&&f.stun<=0&&f.energy>=(u.cost??ULT)&&u.go(S,f,o,hold)!==false){f.ultUsed=true;spend(f,u.cost??ULT);bump(f,'ult');ev(S,{e:'ult',i:f.i,name:hold&&u.hold?u.hold:u.name,x:f.sx,y:f.sy})}return}}
 if(K?.think?.(S,f,o))return;
 if(down(f,B.guard)&&(fist||K?.guard)&&f.energy>=6&&ready(f,'guard'))return begin(S,f,'guard',K?.guarding?.(S,f,o)||{});
 if(fresh(S,f,B.grab)&&fist&&ready(f,'throw')&&f.energy>=9){const b=grabbable(S,f);use(f,B.grab);if(b)return begin(S,f,K?.lift?.(S,f,b)||'throw',{b})}
 if(!fist)return;
 if((f.hd[B.hit]>=FEEL.hold||down(f,B.rush))&&ready(f,'barrage')&&f.energy>=32){use(f,B.hit);return begin(S,f,'barrage')}
 if(fresh(S,f,B.hit)&&ready(f,'punch')){const z=aimAt(S,f,o,f.reach),t=tierAt(f,z.l),q={tier:t,...K?.strike?.(S,f,o,t,z)};if(f.energy>=(q.cost??TIER[t].c)){use(f,B.hit);return begin(S,f,'punch',q)}}}

/* moving: close to how they always moved, but steered. No flying: up only lightens the fall, the floor and the walls give the height */
function steer(S,f){if(f.launched>0||f.hang>0)return;const q=f.in,DT=D.DT;
 const run=f.cruise*FEEL.run*(f.chill>0?.6:1)*(f.bound>0?.25:1)*(f.y>S.water?.82:1),k=(f.stun>0?.25:1)*(f.act&&f.act.solid?.5:1);
 if(Math.abs(q.mx)>.05)f.vx+=(q.mx*run-f.vx)*Math.min(1,FEEL.grip*DT*k);else f.vx-=f.vx*FEEL.coast*DT*k;
 if(q.my<-.05)f.vy-=S.uy*DT*FEEL.float*-q.my*k;else if(q.my>.05)f.vy+=FEEL.dive*DT*q.my*k;
 if(f.vy<-run*FEEL.cap)f.vy+=(-run*FEEL.cap-f.vy)*.2;if(f.vy>run*FEEL.fall)f.vy+=(run*FEEL.fall-f.vy)*.2;if(Math.abs(f.vx)>run*1.35)f.vx*=.95}
/* touching a wall, the floor or the ceiling (the plain bounce has already happened) */
function wall(S,f,nx,ny,hit){if(f.launched>0||f.stun>0)return;const q=f.in;
 if(ny<0){f.vy=q.my<-.4?-FEEL.jump:q.my>.4?-FEEL.low:-clamp(hit*.55,FEEL.hop,4.4)}
 else if(nx){const into=q.mx*nx<-.3;if(into&&q.my<-.4){f.vx=nx*FEEL.wallJump[0];f.vy=-FEEL.wallJump[1]}else if(into){f.vx=nx*.5;f.vy*=.85}else f.vx=nx*Math.max(hit*.6,1.6)}}

/* ---------- what a person's Stand does when told ---------- */
const ACT={
 /* a strike: the tier gives the numbers, a Stand's own controls may change any of them (kind, dmg, reach, w, st, la, cdn, cost, through, hold, plain, force, onHit) */
 punch:{start(S,f,a){const T=TIER[a.tier??1];a.w=Math.max(3,(a.w??Math.round(f.wind*T.w))-(f.front>.7?2:0));a.reach=a.reach??f.reach*T.r;a.dmg=a.dmg??33*f.pw*T.d;a.st=a.st??T.s;a.la=a.la??T.l;a.kind=a.kind||'punch';a.dx=f.face;a.dy=0;a.l=a.reach;f.cd.punch=(a.cdn??T.cd)*f.cad;spend(f,a.cost??T.c);ev(S,{e:'wind',i:f.i,kind:a.kind,w:a.w,tier:a.tier})},
  step(S,f,a){const o=foe(S,f);if(a.t<=a.w){const z=aimAt(S,f,o,a.reach);a.dx=z.dx;a.dy=z.dy;a.l=z.l}const dx=a.dx,dy=a.dy;
   if(a.t<a.w){f.tx=f.x-dx*1.3;f.ty=f.y-dy*1.1-.3;f.sk=260;if(a.tier===2){f.vx+=dx*.22;f.vy+=dy*.18}}
   else{const k=clamp(a.l,.6,a.reach);f.tx=f.x+dx*k;f.ty=f.y+dy*k;f.sk=1500}
   if(a.t===a.w+2){ev(S,{e:'swing',i:f.i,kind:a.kind,x:f.sx,y:f.sy,dx,dy});f.kit.swing?.(S,f,a,o,[dx,dy]);
    if(o&&!o.out&&along(f.x,f.y,dx,dy,a.reach+.2,o)<o.r+.5){
     if(o.kit.parry&&o.kit.parry(S,o,f,a))learn(S,f,a.kind,false);
     else{const extra=o.inv>0?0:f.kit.release?.(S,f,a)||0,h=strike(S,f,o,{dmg:a.dmg,kind:a.kind,stun:a.st+(o.front<.3?2:0)+Math.floor(Math.min(12,extra/9)),launch:a.la?a.la+Math.min(7,extra/14):extra>34&&!a.hold?5+Math.min(8,extra/15):0,through:a.through,force:a.force??(.35+(a.tier===2?.3:0)+Math.min(.5,extra/120)),extra,kept:extra});
      if(extra)f.kit.landed?.(S,f,h>0);bump(f,'punchHit');a.hit=h>0;a.onHit?.(S,f,o,h,a);if(!a.la&&!a.hold&&h>0){const d=norm(o.x-f.x,o.y-f.y);o.vx+=d[0]*4.2*f.pw;o.vy+=d[1]*3.4}}}
    else{ev(S,{e:'whiff',i:f.i,x:f.x+dx*a.reach,y:f.y+dy*a.reach});a.onMiss?.(S,f)}
    smash(S,f,f.x+dx*a.reach*.8,f.y+dy*a.reach*.8,.6,dx,dy,16*f.pw*(a.tier===2?1.4:1))}
   return a.t>a.w+12}},
 barrage:{start(S,f,a){f.cd.barrage=430;spend(f,30);a.len=Math.floor(f.bLen*(f.awake>0?1.15:1));a.hits=0;a.ph=0;a.p=0;a.solid=true;a.reach=f.reach;a.last=0;ev(S,{e:'barrage',i:f.i})},
  step(S,f,a){const o=foe(S,f),z=aimAt(S,f,o,f.reach+.6),l=clamp(z.l,.9,f.reach+.6),X=f.x+z.dx*l,Y=f.y+z.dy*l,inZ=r=>o&&!o.out&&len(o.x-X,o.y-Y)<o.r+r;a.zx=X;a.zy=Y;
   f.tx=X-z.dx*.35;f.ty=Y-z.dy*.35;f.sk=900;f.hang=2;
   if(a.ph===0){if(a.t>=11){
     const free=!S.clash&&!f.phantom&&o&&!o.phantom,mutual=free&&o.act&&o.act.n==='barrage'&&o.act.ph<=1&&o.o===f&&inZ(1.6),
      answer=free&&!mutual&&!o.ctl&&inZ(1)&&(o.o===f||!o.act)&&D.humanoid(o)&&!o.stun&&!(o.act&&o.act.n==='clash')&&ready(o,'barrage')&&o.energy>=28&&S.rand()<.12+.3*(o.smart-.3);
     if(mutual||answer){if(answer){if(o.act)cancel(S,o);o.o=f;begin(S,o,'barrage')}D.clash(S,f,o);return false}
     a.ph=1;a.p=0}}
   else if(a.ph===1){a.p++;
    if(Math.floor(a.p/f.gap)>Math.floor((a.p-1)/f.gap)){f.fists++;const jx=(S.rand()-.5)*1.3,jy=(S.rand()-.5)*1.5,x=X+jx*.5,y=Y+jy*.6;
     if(inZ(.85)&&o.kit.parryFist&&o.kit.parryFist(S,o,f,x,y,7.1*f.pw)){if(S.over||f.act!==a)return true}
     else if(inZ(.85)&&S.rand()<f.acc){const d=norm(o.x-f.x,o.y-f.y);strike(S,f,o,{dmg:7.1*f.pw,kind:'barrage',stun:7,force:.16,x,y,crit:S.rand()<.4});a.hits++;a.last=a.p;bump(f,'barrageHit');o.hang=4;o.vx=o.vx*.5+d[0]*.5;o.vy=o.vy*.5+d[1]*.4-.1;if(S.over)return true}
     else ev(S,{e:'graze',i:f.i,x,y,dx:z.dx,dy:z.dy});
     if(a.p%15===0)smash(S,f,X,Y,.7,z.dx,z.dy,12*f.pw)}
    /* nothing there: it stops early and costs less waiting */
    if(a.p>=30&&!a.hits){learn(S,f,'barrage',false);f.cd.barrage=150;ev(S,{e:'whiff',i:f.i,x:X,y:Y});return true}
    if(a.hits&&a.p%16===0&&a.p>20&&a.p-a.last<10&&o.calm<=0&&S.rand()<.09+.11*o.smart){ev(S,{e:'break free',i:o.i,x:o.x,y:o.y});o.stun=0;o.hang=0;o.calm=40;bump(o,'free');const d=norm(o.x-f.x,o.y-f.y);
     if(ready(o,'dodge')){o.cd.dodge=o.dodgeCd;const s=S.rand()<.5?1:-1;o.vx=-d[1]*s*9+d[0]*3;o.vy=d[0]*s*9-2;o.inv=14;ev(S,{e:'dodge',i:o.i,x:o.x,y:o.y})}else{o.vx=d[0]*9;o.vy=d[1]*9-2;f.vx=-d[0]*4;f.vy=-d[1]*4}return true}
    /* letting go of the button ends it with the last blow */
    if(a.p>=a.len||!down(f,B.hit)&&!down(f,B.rush)&&a.p>=12){a.ph=2;a.p=0;ev(S,{e:'windfin',i:f.i})}}
   else{a.p++;f.tx=f.x-z.dx*.9;f.ty=f.y-z.dy*.9-.5;if(a.p<12){if(a.hits>3&&inZ(1.4))o.hang=3}else{f.tx=X+z.dx*.3;f.ty=Y+z.dy*.3;f.sk=2200}
    if(a.p===14){if(inZ(1.3)&&!o.inv&&!(o.kit.parry&&o.kit.parry(S,o,f,{n:'barrage',kind:'finish',dmg:30*f.pw,stun:16,launch:13,hard:.6}))){const ex=f.kit.release?.(S,f,a)||0;o.calm=0;const h=strike(S,f,o,{dmg:30*f.pw,extra:ex,kept:ex,kind:'finish',stun:16,launch:14.5*(.85+f.pw*.18)+Math.min(5,ex/18),force:1});if(ex)f.kit.landed?.(S,f,h>0);bump(f,'finish');learn(S,f,'barrage',true);smash(S,f,o.x+z.dx,o.y+z.dy,1,z.dx,z.dy,30*f.pw)}else ev(S,{e:'whiff',i:f.i,x:f.sx,y:f.sy})}
    if(a.p>24)return true}
   return false}},
 /* held for as long as the button is, while there is breath for it */
 guard:{start(S,f,a){spend(f,6);a.max=Math.floor(46+56*f.hold);ev(S,{e:'guard',i:f.i})},
  step(S,f,a){f.guard=2;f.tx=f.x+f.face*.95;f.ty=f.y-.1;f.sk=900;f.energy=Math.max(0,f.energy-.1);return a.t>=6&&!down(f,B.guard)||a.t>a.max||f.energy<1},
  end(S,f){f.guard=0;f.cd.guard=22}},
 /* lifted for as long as the button is held, thrown where the aim is when it is let go */
 throw:{start(S,f,a){f.cd.throw=90;spend(f,9);const b=a.b;b.held=f.i;b.sleep=false;if(b.rope)cut(S,b,f.i);b.stuck=0;a.hx=b.x;a.hy=b.y;a.go=0;ev(S,{e:'grab',i:f.i,x:b.x,y:b.y,type:b.type})},
  step(S,f,a){const b=a.b;if(b.dead||b.held!==f.i&&!a.go)return true;
   if(!a.go){const k=Math.min(1,a.t/10),hx=f.x-f.face*.4,hy=f.y-1.5;b.x=a.hx+(hx-a.hx)*k;b.y=a.hy+(hy-a.hy)*k;b.a+=.12*f.face;verts(b);f.tx=b.x-f.face*.5;f.ty=b.y+.4;f.sk=700;
    if(a.t>=10+Math.floor(b.m*.5)&&(!down(f,B.grab)||a.t>240)){const sp=throwSpeed(f,b),d=lob(S,b,f.in.ax,f.in.ay,sp);confine(S,b);launch(S,f,b,d[0],d[1],sp);a.go=a.t;bump(f,'throws');ev(S,{e:'throw',i:f.i,x:b.x,y:b.y,type:b.type,dx:d[0],dy:d[1],v:sp,m:b.m});f.tx=f.x+d[0]*2;f.ty=f.y+d[1]*2;f.sk=1500}
    return false}
   return a.t>a.go+12},
  end(S,f,a){if(a.b.held===f.i){a.b.held=-1;verts(a.b)}}},
 /* a clash is won by the Stand, and a little by the hands */
 clash:{step(S,f,a){f.hang=3;f.inv=2;const o=foe(S,f),d=norm(o.x-f.x,o.y-f.y),c=S.clash;if(!c)return true;f.tx=c.x-d[0]*1.15;f.ty=c.y-d[1]*1.15;f.sk=900;
   if(S.t===f.prs[B.hit]){c.m+=(c.a===f.i?1:-1)*FEEL.mash;f.mash=(f.mash||0)+1}return false},end(S,f){if(S.clash)S.clash=null}}};
/* straight at a point, lifted for the fall */
function lob(S,b,x,y,sp){let t=len(x-b.x,y-b.y)/sp;t=Math.min(t,1.2);return norm(x-b.x-.5*S.gx*t*t,y-b.y-.5*S.gy*t*t)}
const act=(f,n)=>own(f)?.acts?.[n]||ACT[n];
/* the aim, as a somebody: for what was written to go after a foe */
const spot=(f,o)=>({x:f.in.ax,y:f.in.ay,vx:0,vy:0,r:.92,i:o?o.i:-1,side:o?o.side:1-f.side,kit:{},k:{},act:null,inv:0,hp:1,maxhp:1,spot:true});
const P={B,ULT,FEEL,TIER,RING,tierAt,blank,put,arm,feed,read,face,think,steer,wall,act,aimAt,grabbable,lob,down,fresh,use,up,done,along,spot,kit:(id,k)=>{KITS[id]=k},kits:KITS,ACT};
D.pilot(P);return P})(DuelSim);
