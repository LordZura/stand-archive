/* ===== DUEL, THE MODES: what a fight is for. Pure rules, like sim.js: same seed, same match ===== */
(D=>{
const{ev,bump,hurt,enter,move,settle,rouse,cancel,foe,clamp,len,norm,W,H,G,UG}=D,frac=f=>Math.max(0,f.hp)/f.maxhp;
const LET=['A','B','C','D','E'],val=g=>g==='∞'?-1:LET.includes(g)?LET.indexOf(g):2;
const STANDP=['power','speed','range','persist','precision','potential'],USERP=['strength','speed','iq','endurance','charm'];

/* ---------- one after another ---------- */
/* whoever falls is gone; the next of their side walks in, the room stays wrecked, the other keeps what they have left */
function fallen(S,f,info){if(S.lull)return false;const m=S.m,i=f.i,l=S.cfg.teams[i];m.lost[i].push({n:m.n[i],t:S.t});const last=m.n[i]+1>=l.length;ev(S,{e:'fell',i,n:m.n[i],last,by:info.by,kind:info.kind,x:info.x??f.x,y:info.y??f.y});bump(foe(S,f),'kills');if(last)return false;
 settle(S,f);f.hp=0;const k=Math.max(13,info.launch||0);f.vx=(info.dx||0)*k;f.vy=(info.dy||0)*k-2;f.launched=90;f.stun=999;f.inv=999;m.next=i;S.lull=118;const o=foe(S,f);if(o.act)cancel(S,o);o.bound=0;o.stun=0;return true}
const relay=(x={})=>({teams:true,start(S){S.m={n:[0,0],lost:[[],[]],next:-1,in:[S.t,S.t]};x.start?.(S)},down:fallen,
 step(S){const m=S.m;if(m.next>=0&&!S.lull){const i=m.next,o=S.F[1-i],was=S.F[i];m.next=-1;m.n[i]++;let spec=S.cfg.teams[i][m.n[i]];const inh=x.pass?.(S,i,was,spec);if(inh)spec=inh.spec;const f=enter(S,i,spec);x.enter?.(S,f,was);if(inh){m.gift=m.gift||{};S.cfg.teams[i]=S.cfg.teams[i].map((q,n)=>n===m.n[i]?spec:q)}
   /* a breath for whoever is still standing */o.energy=Math.min(100,o.energy+25);x.rest?.(S,o);S.t0=S.t;S.sudden=false;S.heat=1;S.L=0;S.R=W;m.in[i]=S.t;ev(S,{e:'enter',i,n:m.n[i],x:f.x,y:f.y,gift:inh&&inh.what});if(inh&&inh.awake){rouse(S,f)}}
  x.step?.(S)},
 /* out of time: whoever has less left is the one who falls */
 late(S){const a=S.F[0],b=S.F[1],f=frac(a)<=frac(b)?a:b;if(!fallen(S,f,{by:-1,kind:'time',x:f.x,y:f.y,dx:0,dy:0}))return false;return true}});
D.mode('team',{...relay(),id:'team'});
/* one against everybody, getting a little back after each */
D.mode('gauntlet',{...relay({rest(S,o){if(o.i===0){o.hp=Math.min(o.maxhp,o.hp+o.maxhp*.3);ev(S,{e:'mended',i:0,x:o.x,y:o.y})}}}),id:'gauntlet'});
/* what the fallen were best at is not lost */
D.mode('inherit',{...relay({pass(S,i,was,spec){const a=was.spec,out={stand:{...spec.stand},user:{...spec.user}};let best=null;for(const[k,L]of[['stand',STANDP],['user',USERP]])for(const p of L){const up=val(spec[k][p])-val(a[k][p]);if(a[k][p]&&up>0&&(!best||up>best.up))best={k,p,up,g:a[k][p]}}if(best)out[best.k][best.p]=best.g;return{spec:out,what:best?{k:best.k,p:best.p,g:best.g}:null,awake:was.awoke}}}),id:'inherit'});
/* one far too big for anyone alone */
D.mode('colossus',{...relay({start(S){const f=S.F[0],n=S.cfg.teams[1].length;f.big=1.42;f.maxhp=Math.round(f.maxhp*(1+.62*(n-1)));f.hp=f.maxhp;f.knock*=.45;f.stunK*=.6;f.reach*=1.25;f.evade*=.3;f.cruise*=.92;f.hand*=1.2}}),id:'colossus'});

/* ---------- fate ---------- */
/* a card every twelve seconds; until the next one, it is true */
const DROP=['rock','anvil','barrel','saw','crate','ball','vase','tyre'];
const CARDS={
 fool:{jp:'愚者',name:'The Fool',line:'Nothing weighs anything.',on(S){S.gy=.6;S.uy=.05;for(const b of S.obs)if(!D.stat(b)){D.wake(b);b.vy-=2+S.rand()*2}},off:grav},
 hanged:{jp:'吊人',name:'The Hanged Man',line:'Up is down.',on(S){S.gy=-G;S.uy=-UG;for(const b of S.obs)if(!D.stat(b))D.wake(b)},off:grav},
 strength:{jp:'力',name:'Strength',line:'Every blow lands half again as hard.',on(S){S.fury=1.5},off(S){S.fury=1}},
 temperance:{jp:'節制',name:'Temperance',line:'Every blow lands half as hard.',on(S){S.fury=.5},off(S){S.fury=1}},
 tower:{jp:'塔',name:'The Tower',line:'The sky is full of things.',step(S,t){if(t%46===20&&S.obs.length<30)D.mk(S,DROP[Math.floor(S.rand()*DROP.length)],2+S.rand()*14,.7,{vx:(S.rand()-.5)*5,vy:4,w:(S.rand()-.5)*9})}},
 lovers:{jp:'恋人',name:'The Lovers',line:'They cannot stay apart.',step(S){const[a,b]=S.F,d=norm(b.x-a.x,b.y-a.y),l=len(b.x-a.x,b.y-a.y);if(l>2.4){for(const[f,k]of[[a,1],[b,-1]])if(!f.hang){f.vx+=d[0]*k*.16;f.vy+=d[1]*k*.13}}}},
 justice:{jp:'正義',name:'Justice',line:'What is left is shared evenly.',on(S){const k=(frac(S.F[0])+frac(S.F[1]))/2;for(const f of S.F)f.hp=Math.max(1,f.maxhp*k)}},
 devil:{jp:'悪魔',name:'The Devil',line:'What you take, you keep.',hit(S,f,info,d,a){if(a&&a!==f)a.hp=Math.min(a.maxhp,a.hp+d*.4)}},
 moon:{jp:'月',name:'The Moon',line:'Nobody sees far.',on(S){for(const f of S.F){f.was={react:f.react,acc:f.acc,smart:f.smart};f.react*=1.8;f.acc*=.82;f.smart*=.6}},off(S){for(const f of S.F)if(f.was){Object.assign(f,f.was);f.was=null}}},
 sun:{jp:'太陽',name:'The Sun',line:'Nobody tires.',step(S){for(const f of S.F)f.energy=Math.min(100,f.energy+.55)}},
 wheel:{jp:'運命の輪',name:'Wheel of Fortune',line:'They are each where the other was.',on(S){const[a,b]=S.F;for(const f of S.F)if(f.act)cancel(S,f);for(const k of['x','y','vx','vy']){const t=a[k];a[k]=b[k];b[k]=t}for(const f of S.F){f.sx=f.x;f.sy=f.y;f.inv=Math.max(f.inv,16);f.launched=0}}},
 world:{jp:'世界',name:'The World',line:'They are somewhere else.',on(S){const l=Object.keys(D.places).filter(k=>k!==S.place.id);move(S,l[Math.floor(S.rand()*l.length)],0);for(const f of S.F)f.inv=Math.max(f.inv,30)}},
 judgement:{jp:'審判',name:'Judgement',line:'Whoever has less left wakes up.',on(S){const f=frac(S.F[0])<=frac(S.F[1])?S.F[0]:S.F[1];f.kit.awaken?.(S,f);rouse(S,f);f.energy=Math.min(100,f.energy+40);ev(S,{e:'awaken',i:f.i,x:f.x,y:f.y})}},
 chariot:{jp:'戦車',name:'The Chariot',line:'Everything happens sooner.',on(S){for(const f of S.F){f.was={cruise:f.cruise,pace:f.pace,cad:f.cad};f.cruise*=1.35;f.pace*=1.7;f.cad*=.7}},off(S){for(const f of S.F)if(f.was){Object.assign(f,f.was);f.was=null}}},
 death:{jp:'死神',name:'Death',line:'The next solid blow counts three times.',on(S){S.m.scythe=true},pre:1,off(S){S.m.scythe=false}},
 star:{jp:'星',name:'The Star',line:'Both get a little back.',on(S){for(const f of S.F)f.hp=Math.min(f.maxhp,f.hp+f.maxhp*.12)}},
 magician:{jp:'魔術師',name:'The Magician',line:'Everything loose gets up and goes.',step(S,t){if(t%150!==30)return;for(const b of S.obs){if(D.stat(b)||b.rope)continue;D.wake(b);const f=S.F[S.rand()<.5?0:1],d=norm(f.x-b.x,f.y-b.y-.5),v=Math.min(14,15/Math.sqrt(.6+b.m*.3));b.vx=d[0]*v;b.vy=d[1]*v-2;b.owner=-1;b.fly=0}}},
 hermit:{jp:'隠者',name:'The Hermit',line:'There is not much room.',step(S,t,left){const k=Math.min(1,t/60,left/40)*4.2;S.L=k;S.R=W-k;for(const b of S.obs)if(!D.stat(b)){D.wake(b);b.x=clamp(b.x,S.L+.1,S.R-.1)}},off(S){S.L=0;S.R=W}}};
function grav(S){const p=S.place;S.gy=G;S.uy=UG;for(const b of S.obs)if(!D.stat(b))D.wake(b)}
const EVERY=12*60;
D.mode('fate',{id:'fate',cards:CARDS,start(S){S.m={card:null,t:-240,bag:[],seen:0}},
 turn(S){const m=S.m,old=m.card&&CARDS[m.card];old?.off?.(S);if(!m.bag.length){m.bag=Object.keys(CARDS);for(let i=m.bag.length-1;i>0;i--){const j=Math.floor(S.rand()*(i+1)),t=m.bag[i];m.bag[i]=m.bag[j];m.bag[j]=t}}let id=m.bag.pop();if(S.F.some(f=>frac(f)<.2)&&id==='death'&&m.bag.length)id=m.bag.pop();m.card=id;m.t=0;m.seen++;ev(S,{e:'card',id});CARDS[id].on?.(S)},
 step(S){const m=S.m;if(S.over)return;m.t++;if(m.t>=(m.card?EVERY:0)&&!S.clash)return this.turn(S);const c=m.card&&CARDS[m.card];c?.step?.(S,m.t,EVERY-m.t)},
 hit(S,f,info,d,a){const m=S.m,c=m.card&&CARDS[m.card];c?.hit?.(S,f,info,d,a);if(m.scythe&&a&&a!==f&&d>16&&info.kind!=='barrage'){m.scythe=false;f.hp-=d*2;ev(S,{e:'scythe',i:f.i,d:d*3,x:info.x,y:info.y})}},
 late:()=>false});

/* ---------- hot potato ---------- */
/* one of them is holding it. Hitting the other hands it over */
D.mode('bomb',{id:'bomb',start(S){S.m={h:S.rand()<.5?0:1,t:0,fuse:540+Math.floor(S.rand()*360),cd:60,n:0}},
 step(S){const m=S.m;if(S.over||S.lull)return;if(m.cd>0)m.cd--;if(m.wait>0){if(--m.wait===0){m.h=1-m.last;m.t=0;m.fuse=480+Math.floor(S.rand()*360);m.cd=40;ev(S,{e:'bomb new',i:m.h,x:S.F[m.h].x,y:S.F[m.h].y})}return}
  m.t++;const left=m.fuse-m.t;if(left<240&&left%(left<90?9:left<150?15:24)===0)ev(S,{e:'bomb tick',i:m.h,left});
  if(left<=0){const f=S.F[m.h],o=S.F[1-m.h];m.last=m.h;m.wait=150;m.n++;ev(S,{e:'bomb boom',i:f.i,x:f.x,y:f.y});f.inv=0;settle(S,f);hurt(S,f,f.maxhp*.17+20,{by:-1,kind:'place',obj:'bomb',x:f.x,y:f.y,dx:(S.rand()-.5),dy:-.9,launch:15,stun:20,force:1,through:true});const l=len(o.x-f.x,o.y-f.y);if(l<2.6&&!S.over)hurt(S,o,40,{by:f.i,kind:'place',obj:'bomb',x:o.x,y:o.y,dx:(o.x-f.x)/l,dy:-.4,launch:11,force:.8});for(const b of S.obs){const dx=b.x-f.x,dy=b.y-f.y,q=len(dx,dy);if(b.fix||b.held>=0||q>3.4||!q)continue;D.wake(b);b.vx+=dx/q*9;b.vy+=dy/q*9-3}}},
 hit(S,f,info,d,a){const m=S.m;if(m.wait>0||m.cd>0||!a||a===f||a.i!==m.h||d<2||!/^(punch|barrage|finish|hammer|medium|longarm|spike|orb|weapon|release|clash|ownfist|body)$/.test(info.kind))return;m.h=f.i;m.cd=info.kind==='barrage'?95:55;bump(a,'handed');ev(S,{e:'bomb pass',i:f.i,x:f.x,y:f.y,left:m.fuse-m.t})},
 mood:(S,f)=>S.m.wait>0?0:S.m.h===f.i?.85:-.75});

/* ---------- all over the place ---------- */
/* the room is another room every fifteen seconds */
const STAY=15*60;
D.mode('tour',{id:'tour',start(S){const r=D.mul(S.cfg.seed^0x2545f491),l=Object.keys(D.places).filter(k=>k!==S.cfg.place);for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}S.m={l,n:0,t:0}},
 step(S){const m=S.m;if(S.over)return;m.t++;if(m.t===STAY-70)ev(S,{e:'leaving'});if(m.t<STAY||S.clash)return;m.t=0;move(S,m.l[m.n++%m.l.length],0);for(const f of S.F)f.inv=Math.max(f.inv,24)}});

/* ---------- through the wall ---------- */
/* an ordinary duel, except that a wall only takes so much. Whoever is driven through one goes on into the next room, and so does the fight */
D.mode('walls',{id:'walls',start(S){const r=D.mul(S.cfg.seed^0x5bd1e995),l=Object.keys(D.places).filter(k=>k!==S.cfg.place);for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}S.m={l,n:0,pos:0,ids:{0:S.cfg.place},mem:{},wall:[100,100],hole:[null,null],go:false}},
 /* which room is on the other side */
 beyond(m,k){const p=m.pos+(k?1:-1);return m.ids[p]??m.l[m.n%m.l.length]},
 step(S){const m=S.m;if(m.go){if(S.F.some(f=>f.pass))S.lull=Math.max(S.lull,4);else{m.go=false;S.lull=0;ev(S,{e:'through'})}return}
  if(S.over||S.lull||S.sudden||S.stop||S.clash)return;
  for(const e of S.old||[]){if(!(e.e==='slam'&&e.mat==='wall'&&e.nx)&&!(e.e==='thud'&&e.o==='wall'&&e.m>3.5&&e.v>7&&(e.x<.9||e.x>W-.9)))continue;const k=e.x<W/2?0:1,d=e.e==='slam'?Math.max(18,(e.v-3)*9.6):Math.min(26,(e.v-5)*Math.sqrt(e.m)*.9);
   m.wall[k]=Math.max(0,m.wall[k]-d);ev(S,{e:'wall',k,left:m.wall[k],x:k?W:0,y:e.y});
   if(m.wall[k]<=0&&e.e==='slam'){const f=S.F[e.i],y=clamp(e.y,1.5,H-1.5),from=S.place.id,p=m.pos+(k?1:-1),id=this.beyond(m,k);
    m.wall[k]=50;m.hole[k]=y;const was=D.through(S,k,y,id,m.mem[p]&&m.mem[p].room,f.i);m.mem[m.pos]={room:was,wall:m.wall,hole:m.hole};
    const mem=m.mem[p];if(!mem){m.ids[p]=id;m.n++}m.wall=mem?mem.wall:[100,100];m.hole=mem?mem.hole:[null,null];m.wall[1-k]=50;m.hole[1-k]=y;const far=m.pos;m.pos=p;m.go=true;S.lull=4;f.inv=Math.max(f.inv,40);bump(foe(S,f),'breach');
    ev(S,{e:'breach',k,i:f.i,id,from,far,dx:(k?-1:1)*(W+D.GAP),x:k?0:W,y});return}}}});

/* ---------- against a legend ---------- */
/* one of the originals, exactly as strong as they were. Whoever falls on the other side is replaced */
D.mode('legend',{...relay({rest(S,o){if(o.i===1){o.energy=Math.min(100,o.energy+10);o.vx*=.4}}}),id:'legend'});
})(DuelSim);
