/* ===== EVOLUTION: takes what is lying around and makes it into something. Then that something learns. ===== */
(D=>{
const{begin,ready,spend,bump,check,ev,gapTo,has,len,norm,melee,clamp}=D;
const R=5,LIFE=90*60,H=D.H,free=(S,f,b)=>!b.dead&&!b.fix&&b.held<0&&!b.rope&&b.m<23&&!D.T[b.type].tmp&&len(b.x-f.sx,b.y-f.sy)<=R&&!(b.owner===1-f.i&&b.fly>0);

/* ---------- blueprints: what the parts must be, what it is good for, what it does ---------- */
const P={long:b=>has(b,'long')&&b.m<4,heavy:b=>b.m>=3.9&&b.hard>=.4,sharp:b=>b.sharp>=.45&&b.m<4,flat:b=>has(b,'flat')||has(b,'big')||b.type==='pot',springy:b=>has(b,'springy'),flex:b=>has(b,'flexible'),small:b=>b.m<=1.9,light:b=>b.m<6,metal:b=>has(b,'metal')&&b.m<6};
const or=(...l)=>b=>l.some(p=>p(b)),bulk=l=>[...l].sort((p,q)=>q.m*q.hard-p.m*p.hard||p.id-q.id);
const take=(l,...need)=>{const out=[];for(const n of need){const b=l.find(q=>!out.includes(q)&&n(q));if(!b)return null;out.push(b)}return out};
const DEF={
 /* in the hand */
 spear:{c:'near',w:4.2,bp:l=>take(l,b=>b.sharp>=.5&&b.m<4,b=>has(b,'long'))},
 hammer:{c:'near',w:4.2,bp:l=>take(bulk(l),P.heavy,P.long)},
 club:{c:'near',w:2,bp:l=>take(bulk(l),b=>b.m>=.8&&b.m<=9&&b.hard>=.35)},
 saw:{c:'near',w:4.4,bp:l=>take(l,b=>b.type==='saw',or(P.long,P.springy)),step:saw},
 shield:{c:'wear',w:3.1,bp:l=>{const a=l.filter(P.flat).sort((p,q)=>q.hard-p.hard||p.id-q.id);return a.length&&a[0].hard>=.4&&a.slice(0,3)}},
 /* from a distance */
 launcher:{c:'far',w:4.6,bp:l=>take(l,P.springy,or(P.long,P.metal))},
 scatter:{c:'far',w:4.4,cd:130,cost:11,wind:18,bp:l=>take(l,or(P.long,P.metal),P.small,P.small),can:(S,f,o)=>gapTo(f,o)<7.5,go(S,f,o,c){const n=c.evolved?8:5,d=norm(o.x+o.vx*.2-f.sx,o.y+o.vy*.2-f.sy);for(let i=0;i<n;i++){const q=D.turn(d[0],d[1],((i+.5)/n-.5)*(c.evolved?.42:.62)+(S.rand()-.5)*f.err);bolt(S,f,c,f.sx+d[0]*.8,f.sy+d[1]*.8,q[0],q[1],c.evolved?19:16)}wear(S,f,c.evolved?20:11)}},
 glaive:{c:'far',w:4.8,cd:105,cost:9,wind:13,bp:l=>take(l,P.sharp,P.light),can:(S,f,o,c)=>!c.fly&&gapTo(f,o)<7.5,go(S,f,o,c){const sp=c.evolved?18:14,d=D.aim(S,f,f.sx,f.sy,o,40);c.fly={x:f.sx,y:f.sy,vx:d[0]*sp,vy:d[1]*sp,t:0,back:false,cd:0,pass:c.evolved?3:1,sp}},step:glaive},
 net:{c:'far',w:4.5,cd:210,cost:11,wind:15,bp:l=>take(l,P.flex,P.light),can:(S,f,o,c)=>!c.fly&&o.bound<=0&&S.t>(o.bindOk||0)&&gapTo(f,o)<6.5,go(S,f,o,c){const d=D.aim(S,f,f.sx,f.sy,o,26);c.fly={x:f.sx,y:f.sy,vx:d[0]*13,vy:d[1]*13-.6,t:0}},step:net},
 hook:{c:'far',w:4.2,cd:200,cost:12,wind:14,bp:l=>take(l,or(P.flex,P.long),or(P.sharp,P.metal)),can:(S,f,o)=>!o.inv&&gapTo(f,o)<f.reach+3.2&&gapTo(f,o)>1.2,go:hook},
 fan:{c:'far',w:3.7,cd:170,cost:11,wind:12,bp:l=>take(l,P.flat,or(P.springy,P.small,P.light)),can:(S,f,o)=>gapTo(f,o)<f.reach+1.6,go:fan},
 /* left somewhere */
 jaws:{c:'set',w:4.4,bp:l=>take(l,or(P.sharp,P.metal),b=>b.hard>=.4&&b.m<9),put:surface,step:jaws},
 mine:{c:'set',w:4.5,bp:l=>take(l,or(P.springy,b=>b.type==='gas',P.metal,P.long),P.small,P.small)||take(l,or(P.springy,P.metal),P.small),put:surface,step:mine},
 pad:{c:'set',w:3.8,bp:l=>take(l,or(P.springy,P.flex),or(P.flat,P.long)),put:surface,step:pad},
 tripwire:{c:'set',w:4.5,bp:l=>take(l,P.flex,P.light),put:across,step:tripwire},
 turret:{c:'set',w:4.9,bp:l=>take(l,or(P.springy,P.metal,P.long),P.small),put:(S,f)=>{const up=f.sy<H/2;return{x:clamp(f.sx,S.L+1,S.R-1),y:clamp(up?0:H,f.sy-R+.1,f.sy+R-.1),nx:0,ny:up?1:-1}},step:turret},
 pendulum:{c:'set',w:4.5,ok:(S,f)=>f.sy<4.7,bp:l=>take(bulk(l),P.heavy,or(P.flex,P.long)),put:(S,f,o)=>({x:clamp((f.sx+o.x)/2,Math.max(S.L+1,f.sx-1.3),Math.min(S.R-1,f.sx+1.3)),y:0,nx:0,ny:1}),step:pendulum},
 barricade:{c:'set',w:2.9,bp:l=>{const a=bulk(l).filter(b=>P.flat(b)||b.m>=3.9);return a.length&&a.slice(0,3)},put:(S,f,o)=>{const d=norm(o.x-f.x,o.y-f.y),q=clamp(len(o.x-f.x,o.y-f.y)*.42,1.7,3.4);return{x:clamp(f.x+d[0]*q,S.L+.6,S.R-.6),y:clamp(f.y+d[1]*q,1.3,H-1.3),nx:d[0],ny:d[1]}},step:barricade},
 /* worn */
 wings:{c:'wear',w:3.2,bp:l=>take(l,or(P.flat,P.long),or(P.flat,P.long)),step:wings},
 armour:{c:'wear',w:3.9,bp:l=>take(bulk(l).filter(b=>!has(b,'long')&&b.m<9),b=>b.hard>=.7,b=>b.hard>=.7)},
 puppet:{c:'wear',w:3.8,bp:l=>take(bulk(l),b=>b.m>=.8&&b.m<9,P.light),step:puppet}};
const NAMES=Object.keys(DEF).filter(n=>n!=='club');
/* a recipe that always works, for training */
const RECIPE={spear:['knife','pipe'],hammer:['rock','pipe'],club:['log'],saw:['saw','wrench'],shield:['pan','pot'],launcher:['coil','pipe'],scatter:['pipe','pebble','pebble'],glaive:['saw','wrench'],net:['rope','pebble'],hook:['rope','knife'],fan:['pan','coil'],jaws:['saw','wrench'],mine:['coil','pebble','shard'],pad:['coil','plank'],tripwire:['rope','wrench'],turret:['coil','pebble'],pendulum:['rock','rope'],barricade:['crate','plank'],wings:['plank','plank'],armour:['rock','pot'],puppet:['crate','pebble']};

/* ---------- making, proving, breaking ---------- */
function plans(S,f){const l=S.obs.filter(b=>free(S,f,b)),out=[];if(!l.length)return out;for(const n of f.k.known){const d=DEF[n];if(d.ok&&!d.ok(S,f))continue;const p=d.bp(l);if(p)out.push({n,p})}return out}
/* how good an idea is it, against this one, now? */
function worth(S,f,o,n){const d=DEF[n],r=clamp(melee(S,f)/melee(S,o),.4,1.7),hp=f.hp/f.maxhp,far=clamp((gapTo(f,o)-2)/4,0,1),g=f.k.log[n]||0;
 return d.w*(d.c==='near'?.5+.42*r-.15*far:d.c==='far'?1.16-.16*r+.12*far:d.c==='set'?1.14-.14*r+(o.fists>0?.05:0):.82+.4*(1-hp))*clamp(1+g*.17,.5,1.45)}
function create(S,f,n,ps){const hard=ps.reduce((s,b)=>s+b.hard,0)/ps.length,m=ps.reduce((s,b)=>s+b.m,0),dur=(120+250*hard)*f.hold,d=DEF[n];
 const c=f.k.made={id:++S.nid,n,c:d.c,parts:ps.map(b=>({b,type:b.type})),t:LIFE,evolved:false,evAt:0,used:0,uses:0,hard,m,heat:ps.reduce((s,b)=>s+b.heat,0)/ps.length,sharp:Math.max(...ps.map(b=>b.sharp)),dur,max:dur,spin:0,x:f.sx,y:f.sy,nx:0,ny:-1,cd:40,put:!!d.put,fly:null,grip:0,pose:0,born:S.t};
 if(d.put){Object.assign(c,d.put(S,f,o_(S,f)));const l=len(c.x-f.sx,c.y-f.sy);if(l>R){c.x=f.sx+(c.x-f.sx)*R/l*.999;c.y=f.sy+(c.y-f.sy)*R/l*.999}check(S,len(c.x-f.sx,c.y-f.sy)<=R+.01,'set past 5 m')}
 if(n==='barricade'){const b=D.mk(S,'wall',c.x,c.y);b.hp=b.maxhp=dur;b.hard=hard;c.wall=b;c.last=dur}
 if(n==='wings')c.ev0=f.n.evade||0;
 bump(f,'made');bump(f,'made:'+n);f.k.last=n;return c}
const o_=(S,f)=>D.foe(S,f);
function fall(S,f,why){const c=f.k.made;if(!c)return;f.k.made=null;f.k.free=S.t;if(!c.evolved)f.k.log[c.n]=(f.k.log[c.n]||0)-1;f.cruise=f.k.cr0;f.evade=f.k.ev0;if(c.wall&&!c.wall.dead){c.wall.dead=true}ev(S,{e:'apart',i:f.i,why,n:c.n,x:c.x,y:c.y});
 for(const p of c.parts){p.b.held=-1;p.b.part=0;if(why==='worn')p.b.hp=Math.min(p.b.hp,p.b.maxhp*.35);if(S.obs.length>26&&p.b.m<1)continue;const b=p.b;b.x=c.x+(S.rand()-.5);b.y=c.y+(S.rand()-.5)*.6;b.vx=(S.rand()-.5)*5;b.vy=-S.rand()*4;b.w=(S.rand()-.5)*8;b.owner=f.i;b.ownT=S.t;b.dead=false;b.sleep=false;b.idle=0;D.confine(S,b);S.obs.push(b)}}
function grow(S,f){const c=f.k.made;if(!c||c.evolved)return;c.evolved=true;c.evAt=c.t;c.used++;f.k.log[c.n]=(f.k.log[c.n]||0)+1;bump(f,'evolved');bump(f,'ev:'+c.n);check(S,c.used===1,'evolved twice');ev(S,{e:'evolve',i:f.i,n:c.n,x:c.x,y:c.y})}
/* it did what it is for: that is all the proof it needs */
const used=(S,f,c,w=0)=>{c.uses++;bump(f,'weaponHit');if(w)wear(S,f,w);if(f.k.made===c)grow(S,f)};
/* three times better at its one job, as far as the material allows */
const power=(f,base)=>{const c=f.k.made;return Math.min(base*(c.evolved?3:1),c.evolved?58+c.hard*100:999)*(1+Math.abs(c.heat)*.2)};
const wear=(S,f,n)=>{const c=f.k.made;if(!c)return;c.dur-=n;if(c.dur<=0){bump(f,'worn');fall(S,f,'worn')}};
function strike(S,f,o,c,dmg,x,y,dx,dy,more={}){o.lastBy=f.i;return D.hurt(S,o,dmg*(f.awake>0?f.awakeK:1),{by:f.i,kind:'weapon',obj:c.n,x,y,dx,dy,force:c.evolved?.6:.35,...more})}
function bind(S,f,o,n,x,y){if(S.t<(o.bindOk||0)||o.inv>0)return false;n=Math.floor(n*o.stunK);if(o.act)D.cancel(S,o);o.bound=Math.max(o.bound,n);o.stun=0;o.launched=0;o.bindOk=S.t+n+150;bump(f,'bound');ev(S,{e:'bound',i:o.i,x:o.x,y:o.y,n});return true}
/* small things shot out: real ones, so they can be caught, turned and knocked away like anything else */
function bolt(S,f,c,x,y,dx,dy,sp){if(S.obs.length>36)return;const b=D.mk(S,'bolt',clamp(x,S.L+.3,S.R-.3),clamp(y,.3,H-.3));b.owner=f.i;b.ownT=S.t;b.vx=dx*sp;b.vy=dy*sp;b.tool=c.id;b.heat=c.heat;bump(f,'bolt');ev(S,{e:'bolt',i:f.i,x:b.x,y:b.y,dx,dy})}
function boltHits(S,f,o,c){for(const b of S.obs)if(b.tool===c.id&&b.hitT[o.i]>0){b.tool=-1;used(S,f,c,6);if(f.k.made!==c)return}}

/* ---------- where things are left ---------- */
/* on the wall, floor or ceiling the other one is about to bounce off */
function surface(S,f,o){const tx=o.vx>.2?(S.R-o.x)/o.vx:o.vx<-.2?(S.L-o.x)/o.vx:9,vy=o.vy+D.UG*.4,ty=vy>.2?(H-o.y)/vy:vy<-.2?-o.y/vy:9,t=Math.min(tx,ty,1.6);let x=o.x+o.vx*t,y=o.y+vy*t,nx=0,ny=0;
 x=clamp(x,f.sx-R*.9,f.sx+R*.9);y=clamp(y,f.sy-R*.9,f.sy+R*.9);const dl=x-S.L,dr=S.R-x,du=y,dd=H-y,m=Math.min(dl,dr,du,dd);
 if(m===dd){y=H;ny=-1}else if(m===du){y=0;ny=1}else if(m===dl){x=S.L;nx=1}else{x=S.R;nx=-1}
 x=clamp(x,S.L,S.R);y=clamp(y,0,H);const dx=x-f.sx,dy=y-f.sy;
 /* too far to reach: the floor or the ceiling, whichever is near */
 if(len(dx,dy)>R){const up=f.sy<H/2,yy=up?0:H,h=Math.abs(yy-f.sy),w=Math.sqrt(Math.max(0,R*R*.96-h*h));return{x:clamp(clamp(x,f.sx-w,f.sx+w),S.L+.8,S.R-.8),y:yy,nx:0,ny:up?1:-1}}
 return{x,y,nx,ny}}
/* a line strung right across the way between them */
function across(S,f,o){const d=norm(o.x-f.x,o.y-f.y),q=clamp(len(o.x-f.x,o.y-f.y)*.5,1.5,3.6),x=clamp(f.x+d[0]*q,S.L+.8,S.R-.8),y=clamp(f.y+d[1]*q,.8,H-.8);return{x,y,nx:d[0],ny:d[1]}}
const seg=(c,k=0)=>{const px=k?c.nx:-c.ny,py=k?c.ny:c.nx,L=2.3;return[c.x-px*L,c.y-py*L,c.x+px*L,c.y+py*L]};
const toSeg=(x,y,s)=>{const dx=s[2]-s[0],dy=s[3]-s[1],t=clamp(((x-s[0])*dx+(y-s[1])*dy)/(dx*dx+dy*dy||1),0,1);return len(s[0]+dx*t-x,s[1]+dy*t-y)};

/* ---------- what each one does, step by step ---------- */
function saw(S,f,o,c){c.spin+=c.evolved?.9:.5;if(f.stun>0||S.t%9||gapTo(f,o)>=(c.evolved?1.9:1.45)||o.inv)return;const d=norm(o.x-f.x,o.y-f.y);if(strike(S,f,o,c,power(f,10)*.9,o.x-d[0]*.7,o.y-d[1]*.7,d[0],d[1],{stun:3,force:.25})>0){o.vx+=d[0]*1.6;o.vy+=d[1]*1.6;bump(f,'weaponHit');c.uses++;wear(S,f,power(f,7));if(f.k.made===c&&c.uses>=2)grow(S,f)}}
function glaive(S,f,o,c){c.spin+=.5;const q=c.fly;if(!q)return;q.t++;if(q.cd>0)q.cd--;const tx=q.back?f.sx:o.x,ty=q.back?f.sy:o.y,d=norm(tx-q.x,ty-q.y),k=q.back?.16:c.evolved?.1:.055;q.vx+=(d[0]*q.sp-q.vx)*k;q.vy+=(d[1]*q.sp-q.vy)*k;q.x=clamp(q.x+q.vx*D.DT,S.L+.3,S.R-.3);q.y=clamp(q.y+q.vy*D.DT,.3,H-.3);
 if(!q.back&&q.t>46)q.back=true;if(!q.cd&&!S.over&&len(o.x-q.x,o.y-q.y)<o.r+(c.evolved?.62:.42)&&!o.inv){q.cd=16;const n=norm(q.vx,q.vy);if(o.kit.parry&&o.kit.parry(S,o,f,{kind:'orb',n:'orb',x:q.x,y:q.y,dx:n[0],dy:n[1],dmg:0})){q.back=true;q.vx=-n[0]*q.sp;q.vy=-n[1]*q.sp}
  else{const h=strike(S,f,o,c,power(f,30)*(c.evolved?.62:1),q.x,q.y,n[0],n[1],{stun:9});if(h>0){o.vx+=n[0]*3;o.vy+=n[1]*2.4;used(S,f,c,c.evolved?16:12);if(f.k.made!==c)return}if(--q.pass<=0)q.back=true;else{q.t=10;q.vx*=-.4;q.vy*=-.8}}}
 if(S.t%7===0)D.smash(S,f,q.x,q.y,.35,q.vx/q.sp,q.vy/q.sp,9*f.pw);
 if(q.back&&len(f.sx-q.x,f.sy-q.y)<.7)c.fly=null;else if(q.t>150)c.fly=null}
function net(S,f,o,c){const q=c.fly;if(!q)return;q.t++;q.vy+=.05;q.x+=q.vx*D.DT;q.y+=q.vy*D.DT;const r=c.evolved?1:.55;
 if(len(o.x-q.x,o.y-q.y)<o.r+r&&!S.over){c.fly=null;if(bind(S,f,o,c.evolved?118:50,q.x,q.y)){strike(S,f,o,c,power(f,7),o.x,o.y,0,1,{force:.2});used(S,f,c,c.evolved?95:50)}return}
 if(q.t>70||q.x<S.L||q.x>S.R||q.y<0||q.y>H)c.fly=null}
function hook(S,f,o,c){const hit=gapTo(f,o)<f.reach+3.6&&!o.inv,d=norm(o.x-f.x,o.y-f.y);ev(S,{e:'lash',i:f.i,x:f.sx,y:f.sy,tx:o.x,ty:o.y,hit});D.learn(S,f,'weapon',hit);if(!hit)return;
 /* swung at whatever is worst to land on */
 let ex=0,ey=o.y<H/2?1:-1,best=.5;for(const b of S.obs){if(b.dead||b.held>=0||b===c.wall)continue;const s=(b.sharp*2+Math.abs(b.heat)*1.5+(b.fix?.8:0)+(b.m>8?1:0))/(1+len(b.x-o.x,b.y-o.y)*.25);if(s>best){best=s;ex=b.x-o.x;ey=b.y-o.y}}
 const e=norm(ex,ey),v=(c.evolved?18.5:13)*o.knock;strike(S,f,o,c,power(f,11),o.x-d[0]*.6,o.y-d[1]*.6,e[0],e[1],{stun:10});if(o.act)D.cancel(S,o);o.vx=e[0]*v;o.vy=e[1]*v;o.launched=60;o.hang=0;used(S,f,c,c.evolved?42:24)}
function fan(S,f,o,c){const d=norm(o.x-f.x,o.y-f.y);ev(S,{e:'fan',i:f.i,x:f.sx,y:f.sy,dx:d[0],dy:d[1],big:c.evolved});for(const b of S.obs){if(b.fix||b.held>=0||b.rope||b.stuck>0)continue;const dx=b.x-f.sx,dy=b.y-f.sy,l=len(dx,dy);if(l>R||l<.1||(dx*d[0]+dy*d[1])/l<.45)continue;const v=(c.evolved?17:10.5)/Math.sqrt(.6+b.m*.22);D.wake(b);b.vx=d[0]*v+dx/l*2;b.vy=d[1]*v+dy/l*2-1;b.owner=f.i;b.ownT=S.t-8;b.fly=0}
 if(gapTo(f,o)<f.reach+2.1&&!o.inv){const v=(c.evolved?16.5:10)*o.knock;strike(S,f,o,c,power(f,9),o.x-d[0]*.7,o.y-d[1]*.7,d[0],d[1],{stun:c.evolved?10:4});if(o.act&&!o.act.solid)D.cancel(S,o);o.vx=d[0]*v;o.vy=d[1]*v-1;if(c.evolved)o.launched=60;o.hang=0;used(S,f,c,c.evolved?40:22)}}
function jaws(S,f,o,c){if(c.cd>0)c.cd--;if(c.evolved){/* it has grown legs */const px=-c.ny,py=c.nx,s=clamp((o.x-c.x)*px+(o.y-c.y)*py,-1,1)*.034;c.x=clamp(c.x+px*s,c.nx?c.x:S.L+.8,c.nx?c.x:S.R-.8);c.y=clamp(c.y+py*s,c.ny?c.y:.8,c.ny?c.y:H-.8);c.walk=(c.walk||0)+Math.abs(s)}
 if(c.grip>0){c.grip--;if(o.bound<=0||o.launched>0)c.grip=0;else{o.x+=(c.x+c.nx*1.05-o.x)*.18;o.y+=(c.y+c.ny*1.05-o.y)*.18;o.vx*=.4;o.vy*=.4}}
 if(c.cd<=0&&!S.over&&len(o.x-c.x-c.nx*.5,o.y-c.y-c.ny*.5)<o.r+(c.evolved?.62:.3)&&bind(S,f,o,c.evolved?96:48,c.x,c.y)){c.cd=210;c.grip=c.evolved?96:48;ev(S,{e:'jaws',i:f.i,x:c.x,y:c.y,nx:c.nx,ny:c.ny});strike(S,f,o,c,power(f,30),o.x-c.nx*.7,o.y-c.ny*.7,c.nx,c.ny,{force:.6});used(S,f,c,c.evolved?70:40)}}
function mine(S,f,o,c){if(c.cd>0)c.cd--;boltHits(S,f,o,c);if(f.k.made!==c)return;const near=len(o.x-c.x,o.y-c.y)<(c.evolved?3.1:2.3);
 if(c.arm>0){if(--c.arm===0){const n=c.evolved?9:5,d=norm(o.x-c.x,o.y-c.y);ev(S,{e:'burst',i:f.i,x:c.x,y:c.y});for(let i=0;i<n;i++){const q=D.turn(d[0],d[1],((i+.5)/n-.5)*1.7+(S.rand()-.5)*.2);bolt(S,f,c,c.x+c.nx*.4,c.y+c.ny*.4,q[0],q[1],c.evolved?18:15)}c.cd=c.evolved?105:190;wear(S,f,c.evolved?32:20)}}
 else if(c.cd<=0&&near&&!S.over&&!o.inv){c.arm=9;ev(S,{e:'click',i:f.i,x:c.x,y:c.y})}}
function pad(S,f,o,c){if(c.cd>0)c.cd--;if(c.own>0)c.own--;const on=(q,r)=>len(q.x-c.x,q.y-c.y)<q.r+r;
 if(c.cd<=0&&!S.over&&!o.inv&&on(o,c.evolved?.75:.4)){c.cd=70;const v=(c.evolved?20:15)*o.knock;if(o.act&&!o.act.solid)D.cancel(S,o);strike(S,f,o,c,power(f,11),o.x-c.nx*.8,o.y-c.ny*.8,c.nx,c.ny,{stun:9});o.vx=c.nx*v+o.vx*.15;o.vy=c.ny*v+o.vy*.15;o.launched=70;o.hang=0;ev(S,{e:'sprung',i:f.i,x:c.x,y:c.y,nx:c.nx,ny:c.ny});used(S,f,c,c.evolved?46:26);if(f.k.made!==c)return}
 if(!(c.own>0)&&f.stun<=0&&f.launched<=0&&on(f,.35)){c.own=80;const v=f.cruise*(c.evolved?1.9:1.5);f.vx=c.nx*v+f.vx*.4;f.vy=c.ny*v+f.vy*.4;f.inv=Math.max(f.inv,c.evolved?12:7);ev(S,{e:'sprung',i:f.i,x:c.x,y:c.y,nx:c.nx,ny:c.ny})}}
function tripwire(S,f,o,c){if(c.cd>0){c.cd--;return}if(S.over||o.inv>0)return;if(toSeg(o.x,o.y,seg(c))<o.r*.7||c.evolved&&toSeg(o.x,o.y,seg(c,1))<o.r*.7){if(bind(S,f,o,c.evolved?104:44,o.x,o.y)){c.cd=200;ev(S,{e:'twang',i:f.i,x:o.x,y:o.y});strike(S,f,o,c,power(f,12),o.x,o.y,0,1,{force:.3});used(S,f,c,c.evolved?80:46)}}}
function turret(S,f,o,c){boltHits(S,f,o,c);if(f.k.made!==c||S.over)return;if(--c.cd>0)return;const x=c.x+c.nx*.7,y=c.y+c.ny*.7;if(len(o.x-x,o.y-y)>9)return;const d=D.aim(S,f,x,y,o,17);c.cd=c.evolved?25:74;c.ax=d[0];c.ay=d[1];bolt(S,f,c,x+d[0]*.5,y+d[1]*.5,d[0],d[1],17);wear(S,f,c.evolved?4.5:5)}
function pendulum(S,f,o,c){if(c.cd>0)c.cd--;if(c.evolved)c.x=clamp(c.x+clamp(o.x-c.x,-1,1)*.03,S.L+1,S.R-1);c.pose+=c.evolved?.074:.052;const a=1.12*D.sin(c.pose),L=4.7,bx=clamp(c.x+D.sin(a)*L,S.L+.5,S.R-.5),by=D.cos(a)*L,vx=bx-(c.bx??bx),vy=by-(c.by??by);c.bx=bx;c.by=by;const v=len(vx,vy)*60;
 if(c.cd<=0&&!S.over&&v>2.4&&!o.inv&&len(o.x-bx,o.y-by)<o.r+(c.evolved?.8:.55)){c.cd=42;const n=norm(vx,vy),h=strike(S,f,o,c,power(f,34)*(c.evolved?.75:1),bx+n[0]*.4,by+n[1]*.4,n[0],n[1]-.2,{stun:12,launch:c.evolved?14:10});ev(S,{e:'thud',mat:c.parts[0].b.mat,v:11,m:9,x:bx,y:by});if(h>0)used(S,f,c,c.evolved?50:30)}
 else if(S.t%8===0&&v>3){const n=norm(vx,vy);D.smash(S,f,bx,by,.5,n[0],n[1],14*f.pw)}}
function barricade(S,f,o,c){const b=c.wall;if(!b||b.dead||!S.obs.includes(b)){bump(f,'worn');return fall(S,f,'worn')}if(c.cd>0)c.cd--;c.dur=b.hp;if(b.hp<c.last-4){c.last=b.hp;if(!c.evolved){used(S,f,c);b.hp=b.maxhp=c.dur=c.max=c.max*1.6;c.last=b.hp;b.sharp=.8}else c.uses++}
 if(c.evolved&&c.cd<=0&&!S.over&&!o.inv&&Math.abs(o.x-b.x)<o.r+.45&&Math.abs(o.y-b.y)<o.r+1.25){const d=norm(o.x-b.x,o.y-b.y);c.cd=40;if(strike(S,f,o,c,power(f,13),o.x-d[0]*.8,o.y-d[1]*.8,d[0],d[1],{stun:5})>0){o.vx+=d[0]*5;o.vy+=d[1]*3}}}
function wings(S,f,o,c){f.cruise=f.k.cr0*(c.evolved?1.45:1.18);f.evade=f.k.ev0+(c.evolved?.22:.08);f.vy-=.02;if(c.cd>0)c.cd--;if(!c.evolved&&(f.n.evade||0)>c.ev0)used(S,f,c,20);else if((f.n.evade||0)>c.ev0){c.ev0=f.n.evade;wear(S,f,26);if(f.k.made!==c)return}
 if(c.cd<=0&&!S.over&&gapTo(f,o)<1.3&&f.stun<=0&&f.launched<=0){/* one hard beat of them, and it is out of there */c.cd=c.evolved?120:230;const d=norm(f.x-o.x,f.y-o.y),v=c.evolved?11:8;f.vx=d[0]*v;f.vy=d[1]*v-2;f.inv=Math.max(f.inv,c.evolved?16:8);if(!o.inv&&!(o.act&&o.act.solid)){o.vx-=d[0]*(c.evolved?8:4);o.vy-=d[1]*(c.evolved?6:3)}ev(S,{e:'beat',i:f.i,x:f.x,y:f.y,dx:-d[0],dy:-d[1]});wear(S,f,16);if(f.k.made===c&&!c.evolved)used(S,f,c)}}
function puppet(S,f,o,c){if(c.cd>0)c.cd--;const tx=f.x+f.face*.95,ty=f.y+.15;c.px=(c.px??tx)+(tx-(c.px??tx))*.14;c.py=(c.py??ty)+(ty-(c.py??ty))*.14;if(c.evolved&&c.cd<=0&&!S.over&&f.stun<=0&&!o.inv&&len(o.x-c.px,o.y-c.py)<o.r+1.5){c.cd=64;c.hitT=12;const d=norm(o.x-c.px,o.y-c.py);ev(S,{e:'swing',i:f.i,kind:'weapon',x:c.px,y:c.py,dx:d[0],dy:d[1]});if(strike(S,f,o,c,power(f,9),o.x-d[0]*.7,o.y-d[1]*.7,d[0],d[1],{stun:7})>0){o.vx+=d[0]*4;wear(S,f,12)}}if(c.hitT>0)c.hitT--}
const HAND=/^(punch|barrage|hammer|medium|longarm|spike|orb|weapon|ownfist)$/;
/* what it has built stands between its user and the blow */
function cover(S,f,d,info){const c=f.k.made;if(!c||info.kind==='pressure'||info.kind==='burn')return d;let pass=1,ok=false;
 if(c.n==='shield'&&info.front)ok=true,pass=c.evolved?.15:.45;
 else if(c.n==='armour')ok=true,pass=c.evolved?.36:.7;
 else if(c.n==='barricade'&&c.wall&&!c.wall.dead&&HAND.test(info.kind)){const o=o_(S,f),s=[o.x,o.y,f.x,f.y];ok=toSeg(c.wall.x,c.wall.y,s)<.75&&len(c.wall.x-f.x,c.wall.y-f.y)<len(o.x-f.x,o.y-f.y);pass=c.evolved?.12:.3}
 else if(c.n==='puppet'&&info.kind!=='slam'&&S.rand()<(c.evolved?.62:.42)){ok=true;pass=0;ev(S,{e:'puppet',i:f.i,x:c.px??f.x,y:c.py??f.y})}
 if(!ok)return d;const b=d*(1-pass);info.soak=Math.max(info.soak||0,1-pass);ev(S,{e:'shield',i:f.i,n:c.n,x:info.x,y:info.y,f:info.force||.2});const k=c.evolved?.25:.6;info.stun=Math.floor(info.stun*k);info.launch*=k;c.uses++;bump(f,'weaponHit');
 if(c.wall)c.wall.hp-=b*.5;else wear(S,f,b*(c.n==='armour'?.55:c.n==='puppet'?.8:1)*(c.evolved?.7:1.15));if(f.k.made===c&&!c.evolved&&b>7)grow(S,f);return d*pass}

D.kit('evolution',{id:'evolution',temper:-.12,
 /* with something set or something that shoots, it would rather be chased; with a proven weapon it goes looking */
 mood:(S,f)=>{const c=f.k.made;return!c?-.35:c.c==='far'?-.32:c.c==='set'?-.28:c.n==='wings'?-.15:c.c==='wear'?.14:c.evolved?.5:.2},
 edge:(S,f)=>{const c=f.k.made;return c&&c.c==='near'?(c.evolved?1.16:1.06):1},
 train:[...Object.keys(DEF).map(n=>['Make: '+n,(S,f)=>{fall(S,f,'scrap');const ps=RECIPE[n].map(t=>{const b=D.mk(S,t,f.sx,f.sy);b.held=f.i;b.part=1;return b});S.obs=S.obs.filter(b=>!ps.includes(b));const c=create(S,f,n,ps);ev(S,{e:'made',i:f.i,n,x:c.x,y:c.y,types:RECIPE[n]})}]),['Evolve it now',(S,f)=>grow(S,f)],['Wear it out',(S,f)=>{if(f.k.made)fall(S,f,'worn')}],['Drop it some parts',(S,f)=>{for(const t of['knife','pipe','crate','plank','coil','saw','rope'])if(S.obs.length<24)D.mk(S,t,clamp(f.x+(S.rand()-.5)*5,1.2,16.8),1.4)}]],
 /* it can only make what its user understands */
 init(S,f){const l=[...NAMES],n=Math.round(NAMES.length*[.5,.5,.5,.5,.5,.66,.82,1][f.knows]);while(l.length>n)l.splice(Math.floor(S.rand()*l.length),1);f.k={made:null,known:[...l,'club'],count:0,log:{},last:'',cr0:f.cruise,ev0:f.evade}},
 step(S,f,o){const c=f.k.made;if(!c)return;c.t--;check(S,c.t>=0,'creation outlived its time');check(S,c.parts.length<=3,'too many parts');if(c.t<=0)return fall(S,f,'time');
  if(!c.put){c.x=f.sx;c.y=f.sy}for(const p of c.parts){p.b.x=c.x;p.b.y=c.y}
  if(c.n==='scatter'){boltHits(S,f,o,c);if(f.k.made!==c)return}
  DEF[c.n].step?.(S,f,o,c)},
 struck:cover,
 acts:{
  build:{start(S,f,a){spend(f,18);f.cd.build=110;f.k.count++;a.steady=true;a.len=Math.floor((30+a.parts.length*8)/f.spd*(f.awake>0?.45:1));for(const b of a.parts){b.held=f.i;b.part=1;b.sleep=false;b.stuck=0;b._x=b.x;b._y=b.y}check(S,a.parts.length<=3,'parts');for(const b of a.parts)check(S,len(b.x-f.sx,b.y-f.sy)<=R+.01,'reach 5 m');ev(S,{e:'call',i:f.i,ab:0,n:a.n2,x:f.sx,y:f.sy});bump(f,'build')},
   step(S,f,a){const k=Math.min(1,a.t/(a.len*.6)),e=k*k*(3-2*k);f.tx=f.x-f.face*.9;f.ty=f.y-1;f.sk=160;
    a.parts.forEach((b,i)=>{if(b.dead)return;const ang=a.t*.11+i*2.1,r=(1-k)*1+.35,x=f.sx+f.face*1.05+D.cos(ang)*r,y=f.sy+.1+D.sin(ang)*r*.6;b.x=b._x+(x-b._x)*e;b.y=b._y+(y-b._y)*e;b.a+=.09*(1-k)+.02;D.verts(b)});
    if(a.t%11===0)ev(S,{e:'click',i:f.i,x:f.sx+f.face,y:f.sy});
    if(a.t>=a.len){const ps=a.parts.filter(b=>!b.dead);if(!ps.length)return true;S.obs=S.obs.filter(b=>!ps.includes(b));const c=create(S,f,a.n2,ps);a.done=true;ev(S,{e:'made',i:f.i,n:a.n2,x:c.put?c.x:f.sx+f.face,y:c.y,types:ps.map(b=>b.type)});return true}
    return false},
   end(S,f,a){if(a.done)return;f.cd.build=Math.min(f.cd.build,90);for(const b of a.parts){if(b.held===f.i){b.held=-1;b.part=0;b.vx=(S.rand()-.5)*3;b.vy=-1;b.owner=f.i;b.ownT=S.t;D.confine(S,b)}}ev(S,{e:'scatter',i:f.i,x:f.sx,y:f.sy})}},
  fire:{start(S,f,a){f.cd.weapon=(f.k.made.evolved?112:105)*f.cad;spend(f,9);a.b.held=f.i;a.b.sleep=false;a.b.stuck=0;a.hx=a.b.x;a.hy=a.b.y},
   step(S,f,a){const b=a.b,o=o_(S,f);if(b.dead||b.held!==f.i||!f.k.made)return true;const k=Math.min(1,a.t/12);b.x=a.hx+(f.sx+f.face*.9-a.hx)*k;b.y=a.hy+(f.sy-a.hy)*k;D.verts(b);f.tx=f.x-f.face*.4;f.ty=f.y-.5;f.sk=200;
    if(a.t===22){const c=f.k.made,sp=Math.min(22,(c.evolved?21:15.5)),d=D.aim(S,f,b.x,b.y,o,sp,.7);D.confine(S,b);D.launch(S,f,b,d[0],d[1],sp);bump(f,'fired');ev(S,{e:'fire',i:f.i,x:b.x,y:b.y,dx:d[0],dy:d[1],type:b.type});c.uses++;wear(S,f,c.evolved?26:14);if(f.k.made&&!c.evolved)grow(S,f);a.more=c.evolved&&(a.k||0)<2?ammo(S,f):null}
    if(a.t===30&&a.more&&f.k.made){const n=(a.k||0)+1,b2=a.more;a.b=b2;a.k=n;a.t=8;b2.held=f.i;b2.sleep=false;b2.stuck=0;a.hx=b2.x;a.hy=b2.y;a.more=null}
    return a.t>34},end(S,f,a){if(a.b&&a.b.held===f.i){a.b.held=-1;D.verts(a.b)}}},
  /* winds up, then does the one thing the tool does */
  tool:{start(S,f,a){const d=DEF[a.c.n];f.cd.weapon=d.cd*f.cad;spend(f,d.cost);a.w=Math.max(6,Math.floor(d.wind*f.wind/11));ev(S,{e:'wind',i:f.i,kind:'weapon',w:a.w})},
   step(S,f,a){const o=o_(S,f),c=f.k.made,d=norm(o.x-f.x,o.y-f.y);if(c!==a.c)return true;if(a.t<a.w){f.tx=f.x-d[0]*.5;f.ty=f.y-d[1]*.4-.3;f.sk=260}else{f.tx=f.x+d[0]*1.3;f.ty=f.y+d[1]*1.1;f.sk=900}
    if(a.t===a.w){ev(S,{e:'swing',i:f.i,kind:'weapon',x:f.sx,y:f.sy,dx:d[0],dy:d[1]});DEF[c.n].go(S,f,o,c,a)}return a.t>a.w+11}},
  /* no tool at all: something near them is drawn out into points and sent the rest of the way */
  reshape:{start(S,f,a){f.cd.reshape=205*f.cad;spend(f,13);a.b.held=f.i;a.b.sleep=false;a.b.stuck=0;a.hx=a.b.x;a.hy=a.b.y;ev(S,{e:'reshape',i:f.i,x:a.b.x,y:a.b.y,type:a.b.type})},
   step(S,f,a){const b=a.b,o=o_(S,f);if(b.dead||b.held!==f.i)return true;b.y=a.hy-Math.min(1,a.t/14)*.5;b.a+=.25;D.verts(b);f.tx=f.x+f.face*.4;f.ty=f.y-.5;f.sk=220;
    if(a.t===16){b.spiked=true;b.sharp=Math.max(b.sharp,.2+.6*b.hard);const sp=Math.min(20,D.throwSpeed(f,b)*1.12),d=D.aim(S,f,b.x,b.y,o,sp);D.confine(S,b);D.launch(S,f,b,d[0],d[1],sp);bump(f,'reshape');ev(S,{e:'throw',i:f.i,x:b.x,y:b.y,type:b.type,dx:d[0],dy:d[1],v:sp,m:1})}
    return a.t>24},end(S,f,a){if(a.b.held===f.i){a.b.held=-1;D.verts(a.b)}}}},
 rules:[
  /* not working? take it apart and make something else */
  {id:'scrap',w(S,f,o){const c=f.k.made;if(!c||c.fly||!ready(f,'build')||f.energy<28)return 0;if(c.idle===undefined||c.u!==c.uses){c.u=c.uses;c.idle=S.t}if(S.t-c.idle<(f.quirk.adapt?300:480))return 0;const p=plans(S,f);return p.some(q=>q.n!==c.n&&worth(S,f,o,q.n)>2.6)?2.2:0},do(S,f){bump(f,'scrap');fall(S,f,'scrap');f.cd.build=15}},
  {id:'build',w(S,f,o){if(f.k.made||!ready(f,'build')||f.energy<22||gapTo(f,o)<1.1)return 0;const p=plans(S,f);if(!p.length)return 0;f._p=p;const poor=p.length===1&&p[0].n==='club';if(poor&&S.t-(f.k.free||0)<230)return 0;return(poor?1.8:3.8)+(f.want<0?1.2:0)+(f.quirk.maker||0)+(gapTo(f,o)>3?1.6:0)},
   do(S,f,o){let p=f._p;if(S.rand()<f.smart){const v=p.map(q=>worth(S,f,o,q.n)*(.55+S.rand()*.75)*(q.n===f.k.last?.4:1)*(q.n==='club'?.6:1));p=p[v.indexOf(Math.max(...v))]}else p=p[Math.floor(S.rand()*p.length)];begin(S,f,'build',{n2:p.n,parts:p.p})}},
  {id:'weapon',w(S,f,o){const c=f.k.made;if(!c||!ready(f,'weapon')||f.energy<9)return 0;const g=gapTo(f,o),n=c.evolved?0:1.4,d=DEF[c.n];
    if(c.n==='spear')return g<f.reach+1.7?4.6+n:0;if(c.n==='hammer')return g<f.reach+.8?4.8+n:0;if(c.n==='club')return g<f.reach+.65?3.9+n:0;
    if(c.n==='launcher'){f._b=gapTo(f,o)>1.6?ammo(S,f):null;return f._b?4.6:0}
    return d.go&&f.energy>=d.cost&&d.can(S,f,o,c)?4.8+n*.5:0},
   do(S,f){const c=f.k.made;if(c.n==='launcher')return begin(S,f,'fire',{b:f._b});if(DEF[c.n].go)return begin(S,f,'tool',{c});
    const A={spear:{dmg:50,reach:1.8,w:3,stun:13,la:0,cd:84},hammer:{dmg:62,reach:.7,w:10,stun:18,la:12,cd:120},club:{dmg:50,reach:.5,w:4,stun:15,la:7,cd:88}}[c.n];
    f.cd.weapon=A.cd*f.cad;const p=power(f,A.dmg);
    begin(S,f,'punch',{kind:'weapon',obj:c.n,w:f.wind+A.w,reach:f.reach+A.reach,dmg:p,stun:A.stun,launch:A.la*(c.evolved?1.2:1),force:c.evolved?.95:.6,cost:8,cdn:60,
     hit(S,f,o,h){if(h>4){bump(f,'weaponHit');c.uses++;wear(S,f,p*.8);if(f.k.made===c&&!c.evolved)grow(S,f);if(c.heat<-.4)o.chill=70}}})}},
  {id:'reshape',w(S,f,o){if(!ready(f,'reshape')||f.energy<15)return 0;let best=null;for(const b of S.obs){if(!free(S,f,b)||b.m>6)continue;const d=len(b.x-o.x,b.y-o.y);if(d<1.2||d>6)continue;const s=Math.sqrt(b.m)*(.4+b.hard)-d*.18+S.rand()*.3;if(!best||s>best.s)best={b,s}}f._r=best&&best.b;return best?2.3+Math.min(1.4,gapTo(f,o)*.25):0},do:(S,f)=>begin(S,f,'reshape',{b:f._r})},
  /* anything flying at it is only a collection of pieces */
  {id:'unmake',reflex:1,p:.6,w(S,f){if(!ready(f,'unmake')||f.energy<10)return 0;const t=D.threat(S,f);f._u=t&&t.b;return t&&t.b.type!=='gas'&&t.t<.5&&len(t.b.x-f.sx,t.b.y-f.sy)<=R?5.4:0},do(S,f){const b=f._u;f.cd.unmake=185;spend(f,9);bump(f,'unmake');ev(S,{e:'unmake',i:f.i,x:b.x,y:b.y,type:b.type});b.vx*=.12;b.vy=b.vy*.12-1;b.owner=f.i;b.ownT=S.t;if((D.T[b.type].f||[]).length)D.shatter(S,b,f.i,b.x,b.y,0,0);else if(D.T[b.type].tmp)b.dead=true}}]});
function ammo(S,f){let best=null;for(const b of S.obs){if(b.dead||b.fix||b.rope||b.held>=0||b.m>6.5||D.T[b.type].tmp)continue;const d=len(b.x-f.sx,b.y-f.sy);if(d>R)continue;const s=Math.sqrt(b.m)*(1+b.sharp)-d*.1;if(!best||s>best.s)best={b,s}}return best&&best.b}
D.evo={DEF,seg,RECIPE};
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).evolution={text:'1i634nq',faces:1,face:[.575,.2,.3],calls:['Material Reconfiguration','Functional Evolution'],kj:['再構成','機能進化'],frames:['gear','strip','split'],fist:['#f1e8dc','#cdbfd8'],hint:{x:0,y:0,w:1110,h:1314},
 hud(x,f,w,h,t){const A=DuelArt,c=f.k.made,Y=21,ev=c&&c.evolved;x.save();x.translate(24,Y);x.beginPath();x.arc(0,0,18,0,A.TAU);x.fillStyle=A.K;x.fill();x.lineWidth=3;x.strokeStyle=c?'#ffe14a':'#6b5a7c';x.stroke();if(c){const k=c.t/5400;x.beginPath();x.moveTo(0,0);x.arc(0,0,14,-Math.PI/2,-Math.PI/2+A.TAU*k);x.fillStyle=k<.2?'#ff2e88':'#ffe14a';x.fill()}x.strokeStyle=A.K;x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(0,-11);x.moveTo(0,0);const a=t*1.2;x.lineTo(Math.cos(a)*9,Math.sin(a)*9);x.stroke();x.restore();
  if(!c){DuelCap(x,'NOTHING BUILT',50,Y+1,'#b9a9c9',18);DuelCap(x,'CREATION',6,48);return}
  if(ev){A.poly2(x,[[50,3],[206,1],[200,29],[46,31]]);x.fillStyle=A.K;x.fill();A.poly2(x,[[53,6],[201,4],[196,26],[50,28]]);x.fillStyle='#ffe14a';x.fill();x.font='400 22px "League Gothic","Arial Narrow",sans-serif';x.textBaseline='middle';x.fillStyle=A.K;x.fillText('★ '+DuelLook.evolution.N[c.n]+'  ×3',58,17)}else DuelCap(x,DuelLook.evolution.N[c.n],52,Y-5,'#fdf4e1',22);
  x.fillStyle=A.K;x.fillRect(52,33,112,8);x.fillStyle=ev?'#ffe14a':'#139a94';x.fillRect(54,35,108*Math.max(0,c.dur/c.max),4);DuelCap(x,ev?'EVOLVED  '+Math.ceil(c.t/60)+' s':'PROTOTYPE  '+Math.ceil(c.t/60)+' s',6,49,ev?'#ffe14a':'#fdf4e1')},
 over(){},
 N:{jaws:'JAW TRAP',pad:'SPRING PAD',mine:'BURST MINE',net:'NET THROWER',hook:'GRAPPLE',fan:'BLOWER',scatter:'SCATTER GUN',launcher:'LAUNCHER',tripwire:'TRIPWIRE',turret:'TURRET',pendulum:'PENDULUM',barricade:'BARRICADE',wings:'WINGS',armour:'ARMOUR',puppet:'PUPPET',glaive:'GLAIVE',spear:'SPEAR',hammer:'HAMMER',club:'CLUB',saw:'SAW',shield:'SHIELD'},
 /* guarding: its floating armour comes together in front */
 guard(x,k,t,c,hit){const A=DuelArt;for(const[n,a]of[[0,-.78],[1,-.28],[2,.24],[3,.74]]){x.save();x.rotate(a*k);x.translate(1.5+(n%2?.16:0)+hit*.4+Math.sin(t*6+n)*.02,0);A.poly2(x,[[-.2,-.36],[.16,-.44],[.36,-.2],[.36,.24],[.12,.44],[-.22,.34]]);A.fs(x,'#f6eede',.065);A.poly2(x,[[-.2,.02],[.34,.04],[.34,.22],[.12,.41],[-.2,.32]]);x.fillStyle='#cdbfd8';x.fill();A.box(x,-.06,-.4,.1,.78,.02);A.fs(x,'#e0aa3e',.04);x.beginPath();x.arc(.2,0,.08,0,A.TAU);A.fs(x,'#139a94',.035);x.restore()}},
 M:{wood:['#c98a4b','#8f5430','#f0c98e'],stone:['#93809f','#5c4674','#cfc0d8'],ice:['#9fe6f2','#5cbfd8','#e6fdff'],glass:['#cfeefa','#8ac7e0','#ffffff'],rope:['#d8b06a','#8f6530','#f3d9a4'],blade:['#b9c6de','#5d6a8c','#f3f8ff'],anvil:['#5b6384','#343a5c','#a9b4d6'],metal:['#8f9db8','#4d5878','#dbe6f5']},
 /* pieces everything grown is made of */
 tk(x){const A=DuelArt,K=A.K,I='#f6eede',IS='#cdbfd8',B='#e0aa3e',T='#139a94',p=(l,col,w=.055)=>{A.poly2(x,l);A.fs(x,col,w)},fl=(l,col)=>{A.poly2(x,l);x.fillStyle=col;x.fill()},ring=(X,h,w=.11)=>{A.box(x,X-w/2,-h/2,w,h,.03);A.fs(x,B,.04)},gem=(X,Y,r,col=T)=>{x.beginPath();x.arc(X,Y,r,0,A.TAU);A.fs(x,col,.05);x.beginPath();x.arc(X-r*.25,Y-r*.3,r*.3,0,A.TAU);x.fillStyle='#bff7ee';x.fill()},
  shaft=(a,b,h=.18)=>{p([[a,-h/2],[b,-h/2],[b,h/2],[a,h/2]],I);fl([[a+.02,h*.12],[b-.02,h*.12],[b-.02,h*.38],[a+.02,h*.38]],IS);for(let X=a+.2;X<b-.1;X+=.42)ring(X,h*1.5)},ln=(l,w,...cols)=>{x.lineJoin='round';x.lineCap='round';cols.forEach((c,n)=>{x.strokeStyle=c;x.lineWidth=w*[1,.62,.22][n];x.beginPath();l.forEach((q,m)=>m?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke()})},disc=(X,Y,r,c,w=.055)=>{x.beginPath();x.arc(X,Y,r,0,A.TAU);A.fs(x,c,w)},zig=(X,y0,y1,w,n,cols)=>{const l=[];for(let q=0;q<=n;q++)l.push([X+(q%2?w:-w),y0+(y1-y0)*q/n]);ln(l,.15,...cols)};
  return{A,K,I,IS,B,T,p,fl,ring,gem,shaft,ln,disc,zig,M:c=>DuelLook.evolution.M[c.parts[0].b.mat]||DuelLook.evolution.M.metal}},
 /* grown: its own ivory and bronze round the material it was made from */
 grown(x,c,t,q){const L=DuelLook.evolution,{A,K,I,IS,B,T,p,fl,ring,gem,shaft,ln,disc,zig,M}=L.tk(x),m=M(c);
  if(c.n==='spear'){shaft(-1.2,1);for(const s of[-1,1]){p([[.95,s*.1],[.35,s*.62],[.62,s*.6],[.8,s*.42],[.98,s*.46],[1.18,s*.2]],I);p([[1,s*.05],[1.28,s*.44],[1.62,s*.2],[2.75,0],[1.3,0]],s<0?m[2]:m[0])}fl([[1.35,.02],[2.5,.01],[1.6,.15],[1.4,.22]],m[1]);gem(1.05,0,.15);p([[-1.2,-.14],[-1.55,0],[-1.2,.14]],B)}
  else if(c.n==='hammer'){x.rotate(-.55+q*1.5);shaft(-.35,1.15);p([[.72,-.72],[1.62,-.82],[1.72,0],[1.62,.82],[.72,.72]],m[0],.07);fl([[.76,.1],[1.66,.1],[1.58,.76],[.76,.67]],m[1]);fl([[.78,-.66],[1.0,-.69],[1.0,.0],[.78,.0]],m[2]);for(const s of[-1,1]){p([[.66,s*.66],[1.68,s*.76],[1.6,s*1.02],[.74,s*.92]],I);for(let j=0;j<3;j++)p([[.82+j*.27,s*.97],[.92+j*.27,s*1.28],[1.04+j*.27,s*.99]],B,.045)}p([[.6,-.2],[1.78,-.24],[1.78,.24],[.6,.2]],B);gem(1.2,0,.2);for(const s of[-1,1])p([[.62,s*.28],[.18,s*.42],[.3,s*.55],[.62,s*.58]],I)}
  else if(c.n==='club'){x.rotate(-.35+q*1.3);shaft(-.4,.75);for(let j=0;j<9;j++){const a=j*A.TAU/9+t*.4;x.save();x.translate(1.15,0);x.rotate(a);p([[.3,-.17],[.9,0],[.3,.17]],j%2?I:B,.05);x.restore()}x.beginPath();x.arc(1.15,0,.5,0,A.TAU);A.fs(x,m[0],.06);x.beginPath();x.arc(1.15,0,.46,.3,2.3);x.lineTo(1.15,0);x.fillStyle=m[1];x.fill();gem(1.15,0,.19)}
  else if(c.n==='saw'){shaft(-.9,.5,.24);x.save();x.translate(.95,0);x.save();x.rotate(c.spin);const teeth=[];for(let j=0;j<18;j++){const a=j*A.TAU/18;teeth.push([Math.cos(a)*.8,Math.sin(a)*.8],[Math.cos(a+.1)*1.12,Math.sin(a+.1)*1.12],[Math.cos(a+.22)*.84,Math.sin(a+.22)*.84])}p(teeth,m[0],.05);x.beginPath();x.arc(0,0,.66,0,A.TAU);x.fillStyle=m[2];x.fill();x.beginPath();x.moveTo(0,0);x.arc(0,0,.66,.4,1.5);x.fillStyle=m[1];x.fill();x.beginPath();x.moveTo(0,0);x.arc(0,0,.66,3.5,4.4);x.fillStyle='#fff';x.fill();x.rotate(-c.spin*2.3);const t2=[];for(let j=0;j<20;j++){const a=j*A.TAU/20,r=j%2?.34:.46;t2.push([Math.cos(a)*r,Math.sin(a)*r])}p(t2,B,.045);x.restore();x.beginPath();x.arc(0,0,1.3,Math.PI*.68,Math.PI*1.32);x.arc(0,0,1.02,Math.PI*1.32,Math.PI*.68,true);x.closePath();A.fs(x,I,.06);gem(0,0,.17);x.restore()}
  else if(c.n==='shield'){/* a tower of ivory, the old material showing through */p([[.1,-1.55],[.75,-1.2],[.9,-.2],[.75,.95],[.1,1.65],[-.45,.95],[-.55,-.2],[-.45,-1.2]],I,.085);p([[.1,-1.28],[.56,-1.02],[.68,-.2],[.56,.8],[.1,1.32],[-.28,.8],[-.36,-.2],[-.28,-1.02]],m[0],.05);fl([[.14,.02],[.66,0],[.54,.78],[.14,1.26]],m[1]);fl([[-.26,-1],[.06,-1.22],[.06,-.1],[-.34,-.16]],m[2]);p([[.02,-1.4],[.2,-1.4],[.2,1.45],[.02,1.45]],B,.045);p([[-.5,-.28],[.86,-.28],[.86,-.06],[-.5,-.06]],B,.045);
   x.beginPath();x.arc(.11,-.17,.34,0,A.TAU);A.fs(x,I,.06);x.beginPath();x.arc(.11,-.17,.25,0,A.TAU);A.fs(x,T,.04);x.strokeStyle=I;x.lineWidth=.05;x.lineCap='round';x.beginPath();x.moveTo(.11,-.17);x.lineTo(.11,-.35);x.moveTo(.11,-.17);x.lineTo(.11+Math.cos(t*2)*.14,-.17+Math.sin(t*2)*.14);x.stroke();
   for(const s of[-1,1])for(let j=0;j<2;j++)p([[.5+j*.16,s*(1.05-j*.5)],[1.02+j*.12,s*(1.2-j*.5)],[.72+j*.14,s*(.8-j*.5)]],B,.045);for(let j=0;j<3;j++){const z=(t*1.2+j/3)%1;x.globalAlpha=(1-z)*.8;x.strokeStyle='#ffe14a';x.lineWidth=.07;x.beginPath();x.arc(-.9,0,1.75+z*.5,-.7,.7);x.stroke()}x.globalAlpha=1}
  else if(c.n==='launcher'){x.strokeStyle=K;x.lineWidth=.05;x.beginPath();x.moveTo(.35,-1.12);x.lineTo(-.45,0);x.lineTo(.35,1.12);x.stroke();for(const s of[-1,1])p([[.5,s*.2],[.72,s*.75],[.3,s*1.2],[.2,s*1.1],[.45,s*.7],[.22,s*.22]],s<0?I:IS);p([[-.5,-.28],[1.55,-.22],[1.55,.22],[-.5,.28]],I,.07);fl([[-.46,.06],[1.5,.06],[1.5,.18],[-.46,.22]],IS);A.box(x,-.1,-.16,.8,.3,.05);A.fs(x,m[1],.045);x.strokeStyle=m[2];x.lineWidth=.07;x.lineJoin='round';x.beginPath();x.moveTo(-.05,.08);for(let j=0;j<7;j++)x.lineTo(.02+j*.1,j%2?.08:-.1);x.stroke();ring(.85,.6,.16);ring(1.2,.56,.13);p([[1.5,-.34],[1.95,-.46],[1.8,0],[1.95,.46],[1.5,.34]],B);x.beginPath();x.arc(1.6,0,.15,0,A.TAU);x.fillStyle=K;x.fill();x.beginPath();x.arc(-.3,.42,.28,0,A.TAU);A.fs(x,B,.05);gem(-.3,.42,.12)}
  else if(c.n==='scatter'){p([[-.6,-.3],[.35,-.36],[.35,.36],[-.6,.3]],I,.07);fl([[-.56,.06],[.33,.06],[.33,.3],[-.56,.25]],IS);for(const y of[-.34,0,.34]){x.save();x.translate(.35,y*.6);x.rotate(y*.5);p([[0,-.13],[1.05,-.17],[1.05,.17],[0,.13]],m[0]);fl([[0,.02],[1.05,.03],[1.05,.14],[0,.1]],m[1]);ring(.95,.46,.13);disc(1.05,0,.1,K,0);x.restore()}ring(.3,.8,.14);disc(-.22,.02,.24,B);gem(-.22,.02,.12)}
  else if(c.n==='glaive'){x.translate(.55,0);x.rotate(c.spin*1.4);for(let j=0;j<3;j++){x.rotate(A.TAU/3);p([[.18,-.2],[.5,-.42],[1.25,-.28],[.8,-.05],[.22,.16]],m[2]);fl([[.22,.12],[.8,-.06],[1.2,-.27],[.6,-.22],[.24,-.02]],m[1]);p([[.1,-.2],[.34,-.3],[.4,.06],[.12,.16]],I,.045)}disc(0,0,.3,B);gem(0,0,.16)}
  else if(c.n==='net'){shaft(-.7,.5,.2);p([[.4,-.36],[.95,-.46],[.95,.46],[.4,.36]],I,.06);for(let j=-1;j<2;j++){disc(.95,j*.28,.14,B,.045);disc(.95,j*.28,.06,K,0)}ln([[.5,-.2],[.82,.2]],.07,m[0]);ln([[.5,.2],[.82,-.2]],.07,m[0]);gem(.1,0,.14)}
  else if(c.n==='hook'){shaft(-.5,.6,.22);disc(-.15,.02,.36,m[0],.06);disc(-.15,.02,.22,m[1],.03);gem(-.15,.02,.13);for(const s of[-1,1]){p([[.55,s*.06],[.9,s*.1],[1.3,s*.5],[1.05,s*.62],[1.18,s*.46],[.8,s*.26],[.55,s*.2]],m[2])}p([[.5,-.1],[1.4,0],[.5,.1]],B)}
  else if(c.n==='fan'){shaft(-.9,.15,.22);x.save();x.translate(.45,0);x.scale(.55,1);x.rotate(t*(c.evolved?16:9));for(let j=0;j<5;j++){x.rotate(A.TAU/5);p([[.1,-.12],[.5,-.36],[1.15,-.3],[1.2,.06],[.5,.14]],j%2?I:m[0]);fl([[.2,.02],[1.15,0],[1.15,.05],[.5,.12]],IS)}disc(0,0,.26,B);gem(0,0,.14);x.restore();x.save();x.translate(.45,0);x.scale(.55,1);x.beginPath();x.arc(0,0,1.32,0,A.TAU);x.lineWidth=.16;x.strokeStyle=K;x.stroke();x.lineWidth=.08;x.strokeStyle=B;x.stroke();x.restore()}},
 proto(x,c,t,pl){const A=DuelArt,ps=c.parts.map(p=>p.b);return{P:(b,a,X,Y,s=1)=>A.thing(x,b,pl,a,X,Y,s),ps,band:(X,Y,w,h=.32)=>{x.fillStyle='#e0aa3e';x.strokeStyle=A.K;x.lineWidth=.04;x.beginPath();x.roundRect(X-w/2,Y-h/2,w,h,.05);x.fill();x.stroke();x.beginPath();x.arc(X,Y,.05,0,A.TAU);x.fillStyle='#4b2a6e';x.fill()}}},
 /* set down: drawn standing on whatever it was set on, up is away from it */
 placed(x,f,c,t,pl){const L=DuelLook.evolution,{A,K,I,IS,B,T,p,fl,ring,gem,shaft,ln,disc,zig,M}=L.tk(x),m=M(c),{P,ps,band}=L.proto(x,c,t,pl),ev=c.evolved,age=ev?(c.evAt-c.t)/60:0,pop=ev?1+.6*Math.exp(-age*5)*Math.cos(age*16):1;
  const at=(X,Y)=>{if(!ev)return;x.save();x.translate(X,Y);x.rotate(t*.7);const z=1.55+.06*Math.sin(t*7);x.globalAlpha=.42+.4*Math.exp(-age*2);x.drawImage(L.sun(),-z,-z,z*2,z*2);x.restore()};
  if(c.n==='pendulum'){const bx=c.bx??c.x,by=c.by??4.6;at(bx,by);for(const[w,col]of[[.16,K],[.085,ev?B:'#b98a2e']]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(c.x,-.2);x.lineTo(bx,by);x.stroke()}const l=Math.hypot(bx-c.x,by),n=Math.floor(l/.42);if(ev)for(let j=1;j<n;j++)disc(c.x+(bx-c.x)*j/n,by*j/n,.1,j%2?I:B,.04);A.box(x,c.x-.4,-.25,.8,.42,.06);A.fs(x,B,.06);
   x.save();x.translate(bx,by);x.rotate(Math.atan2(by,bx-c.x)-Math.PI/2);x.scale(pop,pop);if(ev){for(let j=0;j<10;j++){const a=j*A.TAU/10;x.save();x.rotate(a);p([[.5,-.16],[1.02,0],[.5,.16]],j%2?I:B,.05);x.restore()}disc(0,0,.66,m[0],.08);x.beginPath();x.arc(0,0,.62,.2,2.2);x.lineTo(0,0);x.fillStyle=m[1];x.fill();x.beginPath();x.arc(0,0,.58,3.3,4.5);x.lineTo(0,0);x.fillStyle=m[2];x.fill();ln([[-.6,0],[.6,0]],.2,K,B);gem(0,0,.22)}else{P(ps[0],0,0,.1,.95);band(0,-.35,.3)}x.restore();if(ev)tag(bx,by+1.35);return}
  if(c.n==='tripwire'){const S1=DuelSim.evo.seg(c),two=ev?[S1,DuelSim.evo.seg(c,1)]:[S1];at(c.x,c.y);for(const s of two){const sag=Math.sin(t*5)*.06;for(const[w,col]of[[.17,K],[.1,ev?m[0]:'#d8b06a'],[.03,'#fff3c9']]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(s[0],s[1]);x.quadraticCurveTo(c.x+sag,c.y+.16+sag,s[2],s[3]);x.stroke()}
    if(ev)for(let j=1;j<8;j++){const k=j/8,X=s[0]+(s[2]-s[0])*k,Y=s[1]+(s[3]-s[1])*k+.1*Math.sin(Math.PI*k);x.save();x.translate(X,Y);x.rotate(j+t);p([[-.2,-.04],[0,-.16],[.2,-.04],[0,.12]],B,.04);x.restore()}
    for(const[X,Y]of[[s[0],s[1]],[s[2],s[3]]]){if(ev){disc(X,Y,.26,I,.06);gem(X,Y,.13)}else{disc(X,Y,.2,'#b98a2e',.05)}}}
   if(!ev&&ps[1])P(ps[1],t,c.x,c.y,.6);if(ev)tag(c.x,c.y+.9);return}
  if(c.n==='barricade'){const b=c.wall;if(!b)return;const X=b.x,Y=b.y;at(X,Y);x.save();x.translate(X,Y);x.scale(pop,1);if(ev){for(const s of[-1,1])for(let j=-2;j<3;j++)p([[s*.2,j*.5-.17],[s*.86,j*.5-.06],[s*.2,j*.5+.17]],j%2?B:I,.05);for(let j=-2;j<3;j++){p([[-.34,j*.52-.3],[.34,j*.52-.26],[.34,j*.52+.22],[-.34,j*.52+.26]],j%2?m[0]:I,.06);fl([[-.3,j*.52+.04],[.3,j*.52+.02],[.3,j*.52+.2],[-.3,j*.52+.22]],j%2?m[1]:IS)}A.box(x,-.12,-1.4,.24,2.8,.05);A.fs(x,B,.05);gem(0,0,.2)}else{ps.forEach((q,n)=>P(q,Math.PI/2*(q.bw>q.bh?1:0),(n%2?.1:-.05),(n-(ps.length-1)/2)*(ps.length>1?.95:0),Math.min(1.2,1.1/(q.br||1))));if(ps.length===1)P(ps[0],0,0,.75,.7/(ps[0].br||1));for(const y of[-.8,.8]){A.box(x,-.5,y-.1,1,.2,.04);A.fs(x,'#b98a2e',.05)}A.box(x,-.09,-1.25,.18,2.5,.04);A.fs(x,'#b98a2e',.05)}
   const h=Math.max(0,c.dur/c.max);x.fillStyle=K;x.fillRect(-.5,1.36,1,.16);x.fillStyle=ev?'#ffe14a':'#139a94';x.fillRect(-.46,1.4,.92*h,.08);x.restore();if(ev)tag(X,Y+1.8);return}
  at(c.x+c.nx*.5,c.y+c.ny*.5);x.save();x.translate(c.x,c.y);x.rotate(Math.atan2(c.ny,c.nx)+Math.PI/2);x.scale(pop,pop);
  if(c.n==='jaws'){const op=c.grip>0?.1:ev?.92:.8;if(ev){for(const s of[-1,1])for(let j=0;j<2;j++){const w=Math.sin((c.walk||0)*9+j*2+s)*.12;ln([[s*.4,-.16],[s*(.85+j*.2),-.4+w],[s*(1.0+j*.25),0]],.14,K,B)}A.box(x,-.62,-.3,1.24,.3,.08);A.fs(x,I,.06);for(const s of[-1,1]){x.save();x.translate(s*.2,-.26);x.rotate(s*op);p([[-.14,0],[-.2,-.5],[-.1,-1.0],[0,-1.32],[.12,-.98],[.2,-.5],[.14,0]],m[0],.06);fl([[.02,0],[.14,-.02],[.18,-.5],[.1,-.98],[.02,-1.2]],m[1]);for(let j=0;j<4;j++)p([[-s*.14,-.25-j*.26],[-s*.44,-.34-j*.25],[-s*.12,-.42-j*.24]],I,.04);x.restore()}gem(0,-.16,.15,c.cd>0?'#b3123f':T)}else{for(const s of[-1,1]){const b=ps[s<0?0:1]||ps[0];x.save();x.translate(s*.16,-.12);x.rotate(s*op);P(b,Math.PI/2,0,-.42,Math.min(.95,.62/(b.br||.6)));x.restore()}band(0,-.12,.5,.26)}}
  else if(c.n==='mine'){const hot=c.arm>0;if(ev){for(let j=0;j<7;j++){x.save();x.translate(0,-.34);x.rotate((j-3)*.42);p([[-.1,-.42],[0,-.86],[.1,-.42]],j%2?B:m[2],.045);x.restore()}x.beginPath();x.arc(0,-.1,.62,Math.PI,0);x.lineTo(.74,0);x.lineTo(-.74,0);x.closePath();A.fs(x,I,.07);x.beginPath();x.arc(0,-.1,.58,-.9,0);x.lineTo(0,-.1);x.fillStyle=IS;x.fill();ln([[-.66,-.1],[.66,-.1]],.14,K,B);gem(0,-.38,.18,hot?'#ff2e58':c.cd>0?'#6b5a7c':T)}else{ps.forEach((b,n)=>P(b,n*1.1,(n-(ps.length-1)/2)*.42,-.28-(n%2)*.14,Math.min(1,.5/(b.br||.5))));band(0,-.2,.62,.22);disc(0,-.2,.09,hot?'#ff2e58':'#4b2a6e',.03)}}
  else if(c.n==='pad'){const sq=c.cd>56?-.5:c.own>70?-.4:0;if(ev){zig(-.4,0,-.5+sq*.5,.1,5,[K,B]);zig(.4,0,-.5+sq*.5,.1,5,[K,B]);zig(0,0,-.5+sq*.5,.12,5,[K,m[2]]);p([[-.95,-.5+sq*.5],[.95,-.5+sq*.5],[.82,-.74+sq*.5],[-.82,-.74+sq*.5]],I,.06);for(let j=0;j<3;j++){const y=-1-j*.24-(t*1.2%.24);x.globalAlpha=.9-j*.28;p([[-.34,y],[0,y-.2],[.34,y],[0,y-.08]],'#ffe14a',.03)}x.globalAlpha=1}else{P(ps[0],0,0,-.26,.8);P(ps[1],0,0,-.56+sq*.3,Math.min(1,.8/(ps[1].br||.8)));band(0,-.56+sq*.3,.2,.28)}}
  else if(c.n==='turret'){if(ev){for(const s of[-1,0,1])ln([[0,-.5],[s*.6,0]],.16,K,B);disc(0,-.62,.36,I,.06);gem(0,-.62,.17)}else{P(ps[0],0,0,-.36,.8);band(0,-.5,.5,.24)}}
  x.restore();
  if(c.n==='turret'){const X=c.x+c.nx*.62,Y=c.y+c.ny*.62,o=f.o,dx=c.ax??(o?o.x-X:f.face),dy=c.ay??(o?o.y-Y:0),a=Math.atan2(dy,dx),kick=c.cd>(ev?18:60)?.16:0;x.save();x.translate(X,Y);x.rotate(a);if(Math.abs(a)>Math.PI/2)x.scale(1,-1);x.translate(-kick,0);if(ev){for(const y of[-.15,.15]){p([[0,y-.1],[1.05,y-.08],[1.05,y+.08],[0,y+.1]],m[0],.05);ring(.95,.2,.1);x.save();x.translate(0,y);ring(.95,.24,.12);x.restore()}p([[-.4,-.3],[.4,-.34],[.4,.34],[-.4,.3]],I,.06);gem(0,0,.15)}else if(ps[1]){P(ps[1],0,.5,0,Math.min(.8,.4/(ps[1].br||.4)));band(.15,0,.3,.26)}x.restore()}
  if(ev)tag(c.x+c.nx*.4,c.y+(c.ny>0?1.9:c.ny<0?-1.75:1.2));
  function tag(X,Y){const k=DuelFx.tag('EVOLVED ×3','#ffe14a'),z=.36;x.drawImage(k,X-z*k.width/k.height/2,Y,z*k.width/k.height,z)}},
 /* in the air, or on its user's back */
 world(x,f,t,S){const c=f.k.made;if(!c)return;const L=DuelLook.evolution,pl=S.place.id,{A,K,I,IS,B,T,p,fl,ring,gem,ln,disc,M}=L.tk(x),m=M(c),{P,ps,band}=L.proto(x,c,t,pl),ev=c.evolved;
  if(c.put)return L.placed(x,f,c,t,pl);
  if(c.n==='wings'){const fp=Math.sin(t*(ev?15:11))*.34;for(const s of[-1,1]){x.save();x.translate(f.x+s*.35,f.y-.35);x.scale(s,1);x.rotate(-.35+fp*(ev?1:.8));if(ev){for(let j=0;j<5;j++){x.save();x.rotate(j*.3-.2);p([[0,-.1],[1.1-j*.1,-.2],[1.75-j*.2,.04],[1.05-j*.1,.14],[0,.1]],j%2?IS:I,.055);fl([[.1,.02],[1.5-j*.2,.04],[1,.11],[.1,.08]],m[0]);x.restore()}disc(0,0,.22,B);gem(0,0,.11)}else{const b=ps[s<0?0:1]||ps[0];P(b,.2,.75,0,Math.min(1.1,.8/(b.br||.8)));band(.1,0,.22,.3)}x.restore()}}
  const q=c.fly;if(!q)return;const a=Math.atan2(q.vy,q.vx);x.save();x.translate(q.x,q.y);
  if(c.n==='glaive'){if(ev){x.save();x.rotate(t*.7);x.globalAlpha=.5;x.drawImage(L.sun(),-1.3,-1.3,2.6,2.6);x.restore()}x.globalAlpha=.35;x.fillStyle=ev?'#ffe14a':'#fff';x.beginPath();x.arc(0,0,ev?1.1:.75,0,A.TAU);x.fill();x.globalAlpha=1;if(ev){x.translate(-.55,0);L.grown(x,c,t,0)}else{x.rotate(c.spin*1.4);P(ps[0],0,.2,0,.95);P(ps[1],1.6,-.2,0,.7);band(0,0,.22)}}
  else{/* net, opening as it goes */x.rotate(a);const o=Math.min(1,q.t/14)*(ev?1.35:.85);x.lineCap='round';for(const[w,col]of[[.12,K],[.065,ev?B:'#d8b06a']]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();for(let j=-3;j<4;j++){const y=j/3*o;x.moveTo(-.7,y*.35);x.quadraticCurveTo(.1,y,.25,y)}for(let j=0;j<4;j++){const X=-.55+j*.27,h=o*(.4+j*.2);x.moveTo(X,-h);x.quadraticCurveTo(X+.16,0,X,h)}x.stroke()}for(let j=-3;j<4;j+=2)disc(.27,j/3*o,.12,ev?I:'#8f9db8',.04)}
  x.restore()},
 sun(){const L=DuelLook.evolution;if(L._s)return L._s;const A=DuelArt,c=L._s=A.cv(320,320),x=c.getContext('2d');x.translate(160,160);const star=(n,a,b)=>{x.beginPath();for(let i=0;i<n*2;i++){const q=i*Math.PI/n,r=i%2?a:b;x.lineTo(Math.cos(q)*r,Math.sin(q)*r)}x.closePath()};star(16,96,156);x.fillStyle='#ffe14a';x.fill();x.lineWidth=5;x.strokeStyle=A.K;x.lineJoin='miter';x.stroke();star(16,66,112);x.fillStyle='#fff6c9';x.fill();return c},
 /* the made thing: a prototype is the very parts it took, strapped together. Once proven it has grown into something else, with the sun behind it */
 front(x,f,X,Y,t,ctx){const A=DuelArt,c=f.k.made;if(!c||c.put||c.n==='wings')return;const L=DuelLook.evolution,g=f.face,{P:P0,ps,band}=L.proto(x,c,t,ctx.place),q=ctx.swing||0,age=c.evolved?(c.evAt-c.t)/60:0,pop=c.evolved?1+.7*Math.exp(-age*5)*Math.cos(age*16):1;
  if(c.n==='armour')return L.plates(x,f,c,t,ctx.place);if(c.n==='puppet')return L.doll(x,f,c,t,ctx.place);
  if(c.fly&&c.n==='glaive')return;const hx=X+g*(1.15+q*1.5),hy=Y+.25-q*.1;
  if(c.evolved){x.save();x.translate(hx+g*.55,hy);x.rotate(t*.7);const z=(1.75+.07*Math.sin(t*7))*Math.min(1.5,pop);x.globalAlpha=.5+.4*Math.exp(-age*2);x.drawImage(L.sun(),-z,-z,z*2,z*2);x.restore()}
  x.save();x.translate(hx,hy);x.scale(g*pop,pop);
  if(c.evolved)L.grown(x,c,t,q);else{const P=P0;
  if(c.n==='spear'){P(ps[1],0,.1,0);P(ps[0],0,1.15,0);band(.78,0,.18)}
  else if(c.n==='hammer'){x.rotate(-.55+q*1.5);P(ps[1],0,.15,0);P(ps[0],Math.PI/2,1.0,0,.9);band(.6,0,.2)}
  else if(c.n==='saw'){P(ps[1],0,-.2,0,.8);P(ps[0],c.spin,.75,0,1.15);x.beginPath();x.arc(.75,0,.12,0,A.TAU);x.fillStyle='#e0aa3e';x.fill()}
  else if(c.n==='shield'){for(const y of[-.5,.5]){x.save();x.translate(.35,y);x.rotate(y*.12);A.box(x,-.36,-.09,.72,.18,.04);A.fs(x,'#b98a2e',.05);x.restore()}ps.forEach((b,i)=>P(b,Math.PI/2+(b.type==='pot'?-Math.PI/2:0),.35+(i%2?.12:0),(i-(ps.length-1)/2)*.52,1.05));x.strokeStyle=A.K;x.lineWidth=.16;x.beginPath();x.arc(-.55,0,1.25,-.75,.75);x.stroke();x.strokeStyle='#e0aa3e';x.lineWidth=.09;x.stroke();band(.35,-.5,.3);band(.35,.5,.3)}
  else if(c.n==='launcher'){P(ps[1],0,.35,0);P(ps[0],Math.PI/2,-.35,0,1.1);band(.15,0,.2);band(.9,0,.14)}
  else if(c.n==='scatter'){P(ps[0],0,.2,0,.85);P(ps[1],.4,.95,-.26,.8);P(ps[2]||ps[1],-.4,.95,.26,.8);band(.6,0,.26,.5)}
  else if(c.n==='glaive'){x.rotate(c.spin);P(ps[0],0,.45,0,.95);P(ps[1],1.6,.05,0,.7);band(.2,0,.22)}
  else if(c.n==='net'){P(ps[0],Math.sin(t*5)*.2,.2,0,1.1);P(ps[1],t*3,.75,.1,.7);band(.2,.28,.4,.18)}
  else if(c.n==='hook'){P(ps[0],0,.05,0,.9);P(ps[1],.5,.9,0,.9);band(.55,0,.18)}
  else if(c.n==='fan'){x.save();x.translate(.55,0);x.scale(.6,1);x.rotate(t*8);P(ps[0],0,0,0,1);x.restore();P(ps[1],0,-.2,0,.7);band(.2,0,.2)}
  else{x.rotate(-.35+q*1.3);P(ps[0],0,.45,0,1.05);band(0,0,.2)}}
  x.restore();
  if(c.evolved){const k=DuelFx.tag('EVOLVED ×3','#ffe14a'),z=.4;x.drawImage(k,hx+g*.55-z*k.width/k.height/2,hy+1.5,z*k.width/k.height,z)}},
 /* worn: what it found, strapped on; or what that became */
 plates(x,f,c,t,pl){const L=DuelLook.evolution,{A,I,IS,B,p,fl,gem,M}=L.tk(x),m=M(c),{P,ps,band}=L.proto(x,c,t,pl);x.save();x.translate(f.x,f.y);x.scale(f.face,1);if(c.evolved){x.save();x.rotate(t*.7);x.globalAlpha=.4;x.drawImage(L.sun(),-1.7,-1.7,3.4,3.4);x.restore();for(const s of[-1,1])p([[s*.3,-.52],[s*.86,-.66],[s*.98,-.2],[s*.6,-.06]],I,.065);p([[-.5,-.42],[.5,-.42],[.58,.1],[.3,.5],[-.3,.5],[-.58,.1]],m[0],.07);fl([[.02,-.36],[.46,-.36],[.52,.08],[.28,.45],[.02,.45]],m[1]);p([[-.12,-.46],[.12,-.46],[.1,.52],[-.1,.52]],B,.045);p([[-.52,.5],[.52,.5],[.62,.95],[.1,.84],[-.1,.84],[-.62,.95]],I,.06);gem(0,-.12,.2)}
  else{ps.forEach((b,n)=>P(b,n*.4,(n-(ps.length-1)/2)*.5,n%2?.15:-.1,Math.min(.75,.48/(b.br||.5))));band(0,.1,1.1,.14);band(0,-.28,.9,.12)}x.restore();if(c.evolved){const k=DuelFx.tag('EVOLVED ×3','#ffe14a'),z=.36;x.drawImage(k,f.x-z*k.width/k.height/2,f.y+1.15,z*k.width/k.height,z)}},
 doll(x,f,c,t,pl){const L=DuelLook.evolution,{A,K,I,IS,B,T,p,fl,gem,ln,disc,M}=L.tk(x),m=M(c),{P,ps,band}=L.proto(x,c,t,pl),X=c.px??f.x,Y=c.py??f.y,h=c.hitT>0;x.strokeStyle='#ffe14a';x.lineWidth=.025;x.globalAlpha=.6;x.beginPath();for(const d of[-.3,0,.3]){x.moveTo(f.sx+d,f.sy-.3);x.lineTo(X+d*1.4,Y-.5)}x.stroke();x.globalAlpha=1;
  x.save();x.translate(X,Y+Math.sin(t*6)*.04);x.scale(f.face,1);if(c.evolved){x.save();x.rotate(t*.7);x.globalAlpha=.42;x.drawImage(L.sun(),-1.4,-1.4,2.8,2.8);x.restore();for(const s of[-1,1])ln([[s*.2,.5],[s*.34,1.0]],.22,K,B);p([[-.36,-.34],[.36,-.34],[.42,.16],[.22,.56],[-.22,.56],[-.42,.16]],m[0],.065);fl([[.02,-.3],[.34,-.3],[.38,.14],[.2,.52],[.02,.52]],m[1]);ln([[-.36,-.2],[-.7,.2],[-.5,.5]],.2,K,I);ln([[.36,-.2],[h?1.1:.75,h?-.25:.1],[h?1.45:.62,h?-.25:.5]],.24,K,I);disc(h?1.45:.62,h?-.25:.5,.17,B);disc(0,-.68,.36,I,.06);p([[-.4,-.74],[0,-1.2],[.4,-.74]],B,.05);x.fillStyle=K;for(const s of[-1,1]){x.beginPath();x.arc(s*.13+.04,-.68,.06,0,A.TAU);x.fill()}gem(0,.08,.15)}
  else{P(ps[0],ps[0].bw>ps[0].bh*1.6?Math.PI/2:0,0,.25,Math.min(.9,.7/(ps[0].br||.7)));P(ps[1]||ps[0],.1,0,-.62,Math.min(.9,.38/((ps[1]||ps[0]).br||.4)));band(0,-.3,.3,.16);x.fillStyle=K;for(const s of[-1,1]){x.beginPath();x.arc(s*.1+.05,-.64,.05,0,A.TAU);x.fill()}}x.restore();if(c.evolved){const k=DuelFx.tag('EVOLVED ×3','#ffe14a'),z=.34;x.drawImage(k,X-z*k.width/k.height/2,Y+1.15,z*k.width/k.height,z)}}};
