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
   /* a breath for whoever is still standing */o.energy=Math.min(100,o.energy+25);x.rest?.(S,o);S.t0=S.t;S.sudden=false;S.heat=1;S.L=S.l0;S.R=W-S.l0;m.in[i]=S.t;ev(S,{e:'enter',i,n:m.n[i],x:f.x,y:f.y,gift:inh&&inh.what});if(inh&&inh.awake){rouse(S,f)}}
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
 justice:{jp:'正義',name:'Justice',line:'What is left is shared evenly.',on(S){const k=(frac(S.F[0])+frac(S.F[1]))/2;for(const f of S.U)f.hp=Math.max(1,f.maxhp*k)}},
 devil:{jp:'悪魔',name:'The Devil',line:'What you take, you keep.',hit(S,f,info,d,a){if(a&&a!==f)a.hp=Math.min(a.maxhp,a.hp+d*.4)}},
 moon:{jp:'月',name:'The Moon',line:'Nobody sees far.',on(S){for(const f of S.U){f.was={react:f.react,acc:f.acc,smart:f.smart};f.react*=1.8;f.acc*=.82;f.smart*=.6}},off(S){for(const f of S.U)if(f.was){Object.assign(f,f.was);f.was=null}}},
 sun:{jp:'太陽',name:'The Sun',line:'Nobody tires.',step(S){for(const f of S.U)f.energy=Math.min(100,f.energy+.55)}},
 wheel:{jp:'運命の輪',name:'Wheel of Fortune',line:'They are each where the other was.',on(S){const[a,b]=S.F;for(const f of S.U)if(f.act)cancel(S,f);for(const k of['x','y','vx','vy']){const t=a[k];a[k]=b[k];b[k]=t}for(const f of S.U){f.sx=f.x;f.sy=f.y;f.inv=Math.max(f.inv,16);f.launched=0}}},
 world:{jp:'世界',name:'The World',line:'They are somewhere else.',on(S){const l=D.open().filter(k=>k!==S.place.id);move(S,l[Math.floor(S.rand()*l.length)],0);for(const f of S.U)f.inv=Math.max(f.inv,30)}},
 judgement:{jp:'審判',name:'Judgement',line:'Whoever has less left wakes up.',on(S){const f=frac(S.F[0])<=frac(S.F[1])?S.F[0]:S.F[1];f.kit.awaken?.(S,f);rouse(S,f);f.energy=Math.min(100,f.energy+40);ev(S,{e:'awaken',i:f.i,x:f.x,y:f.y})}},
 chariot:{jp:'戦車',name:'The Chariot',line:'Everything happens sooner.',on(S){for(const f of S.U){f.was={cruise:f.cruise,pace:f.pace,cad:f.cad};f.cruise*=1.35;f.pace*=1.7;f.cad*=.7}},off(S){for(const f of S.U)if(f.was){Object.assign(f,f.was);f.was=null}}},
 death:{jp:'死神',name:'Death',line:'The next solid blow counts three times.',on(S){S.m.scythe=true},pre:1,off(S){S.m.scythe=false}},
 star:{jp:'星',name:'The Star',line:'Both get a little back.',on(S){for(const f of S.U)f.hp=Math.min(f.maxhp,f.hp+f.maxhp*.12)}},
 magician:{jp:'魔術師',name:'The Magician',line:'Everything loose gets up and goes.',step(S,t){if(t%150!==30)return;for(const b of S.obs){if(D.stat(b)||b.rope)continue;D.wake(b);const f=S.F[S.rand()<.5?0:1],d=norm(f.x-b.x,f.y-b.y-.5),v=Math.min(14,15/Math.sqrt(.6+b.m*.3));b.vx=d[0]*v;b.vy=d[1]*v-2;b.owner=-1;b.fly=0}}},
 hermit:{jp:'隠者',name:'The Hermit',line:'There is not much room.',step(S,t,left){const k=Math.min(1,t/60,left/40)*4.2;S.L=Math.max(S.l0,k);S.R=W-S.L;for(const b of S.obs)if(!D.stat(b)){D.wake(b);b.x=clamp(b.x,S.L+.1,S.R-.1)}},off(S){S.L=S.l0;S.R=W-S.l0}}};
function grav(S){const p=S.place;S.gy=p.gy||G;S.uy=p.uy||UG;for(const b of S.obs)if(!D.stat(b))D.wake(b)}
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

/* ---------- through the wall ---------- */
/* an ordinary duel, except that a wall only takes so much. Whoever is driven through one goes on into the next room, and so does the fight */
D.mode('walls',{id:'walls',start(S){S.l0=0;S.L=0;S.R=W;const r=D.mul(S.cfg.seed^0x5bd1e995),l=D.open().filter(k=>k!==S.cfg.place);for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}S.m={l,n:0,pos:0,ids:{0:S.cfg.place},mem:{},wall:[100,100],hole:[null,null],go:false}},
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
/* and one against another */
D.mode('myth',{...relay(),id:'myth'});

/* ---------- side by side ---------- */
/* everybody on the floor at once. Whoever falls is replaced, if there is anybody left to replace them */
const left_=(S,side)=>S.cfg.teams[side].length-S.m.next[side];
const squad=(x={})=>({squad:true,
 on:cfg=>(cfg.on||x.on||[2,2]).map((n,s)=>Math.max(1,Math.min(n,cfg.teams[s].length))),
 start(S){const on=this.on(S.cfg);S.m={next:[...on],at:S.F.map(f=>f.rank),wait:[],lost:[[],[]],on};x.start?.(S)},
 /* not over while there is somebody to come in */
 more:(S,f)=>left_(S,f.side)>0||S.m.wait.some(w=>S.F[w.i].side===f.side),
 fallen(S,f,info){const m=S.m;m.lost[f.side].push({i:f.i,n:m.at[f.i],t:S.t});if(left_(S,f.side)>0){m.wait.push({i:f.i,n:m.next[f.side]++,t:x.gap||100});if(!S.U.some(q=>q.side===f.side))S.lull=Math.max(S.lull,x.gap||100)}x.fallen?.(S,f,info)},
 step(S){const m=S.m;if(S.over)return;for(const w of m.wait)w.t--;const go=m.wait.filter(w=>w.t<=0);if(go.length){m.wait=m.wait.filter(w=>w.t>0);for(const w of go){const side=S.F[w.i].side,f=D.join(S,w.i,S.cfg.teams[side][w.n]);m.at[w.i]=w.n;x.enter?.(S,f);if(S.t-S.t0>40*60){S.t0=S.t-20*60;S.sudden=false;S.L=S.l0;S.R=W-S.l0;S.heat=1}ev(S,{e:'join',i:w.i,n:w.n,x:f.x,y:f.y})}}x.step?.(S)}});
D.mode('duo',{...squad(),id:'duo'});
/* the road: carried wounds, whatever was picked up on the way, and somebody giving orders */
const found=(S,k)=>(S.cfg.finds||[]).includes(k),ours=S=>S.U.filter(f=>!f.side),theirs=S=>S.U.filter(f=>f.side);
const ORDERS={
 /* everything now */go(S,m){m.go=210;for(const f of ours(S)){if(!f.pressed){f.pressed=true;f.dealK*=1.35}for(const k in f.cd)if(f.cd[k]<1e5)f.cd[k]=0;f.energy=Math.min(100,f.energy+18);f.wantT=0}},
 /* away from it, whatever it is */out(S){for(const f of ours(S)){settle(S,f);f.launched=0;const o=foe(S,f),d=norm(f.x-o.x,f.y-o.y);f.vx=d[0]*12;f.vy=d[1]*8-3;f.inv=Math.max(f.inv,48);f.think=Math.max(f.think,6);ev(S,{e:'dodge',i:f.i,x:f.x,y:f.y})}},
 /* a breath */rest(S){for(const f of ours(S)){f.energy=Math.min(100,f.energy+35);f.hp=Math.min(f.maxhp,f.hp+f.maxhp*.06);ev(S,{e:'mended',i:f.i,x:f.x,y:f.y})}},
 /* all of you, that one */mark(S,m){const l=theirs(S).filter(f=>f.i!==m.mark);const t=(l.length?l:theirs(S)).sort((a,b)=>frac(a)-frac(b))[0];if(!t)return;m.mark=t.i;m.markT=420;ev(S,{e:'marked',i:t.i,x:t.x,y:t.y})},
 /* not yet */up(S,m){const w=S.F.find(f=>!f.side&&f.out&&!m.wait.some(q=>q.i===f.i));if(!w||m.lost[0].length===0)return;const n=m.at[w.i],f=D.join(S,w.i,S.cfg.teams[0][n]);gifts(S,f);f.hp=Math.round(f.maxhp*.25);m.lost[0]=m.lost[0].filter(q=>q.i!==w.i);if(m.go>0){f.pressed=true;f.dealK*=1.35}ev(S,{e:'join',i:w.i,n,x:f.x,y:f.y,up:true})}};
const RSQ=squad({gap:70,
 start(S){const m=S.m,c=S.cfg,tw=c.twist;Object.assign(m,{oi:0,go:0,mark:-1,markT:0,chalk:[],watch:false,lead:-1});for(const f of S.F)arrive(S,f);if(tw==='low'){S.gy*=.42;S.uy*=.5}
  if(tw==='leader'){const l=S.F.find(f=>f.side);l.maxhp=Math.round(l.maxhp*1.7);l.hp=l.maxhp;l.dealK*=1.12;l.big=(l.big||1)*1.2;m.lead=l.i}},
 enter:(S,f)=>arrive(S,f),
 fallen(S,f){if(S.m.lead===f.i&&!S.over){const o=ours(S)[0];S.over={t:S.t,win:0,by:'leader',obj:null,x:f.x,y:f.y,dx:0,dy:0};void o;ev(S,{e:'fled'})}},
 step(S){const m=S.m,c=S.cfg,O=c.orders||[];while(m.oi<O.length&&O[m.oi].t<=S.t){const o=O[m.oi++];ORDERS[o.k]?.(S,m);ev(S,{e:'order',k:o.k,i:0})}
  if(m.go>0&&--m.go===0)for(const f of S.F)if(f.pressed){f.pressed=false;f.dealK/=1.35}
  if(m.markT>0&&m.mark>=0){m.markT--;const t=S.F[m.mark];if(t.out||!m.markT){m.mark=-1;m.markT=0}else if(S.t%6===0&&!S.stop&&!S.clash)for(const f of ours(S)){if(f.o===t||f.act||f.stun>0||f.bound>0)continue;const was=f.o;f.o=t;f.kit.turned?.(S,f,t,was)}}
  if(found(S,'candle'))for(const f of ours(S))if(frac(f)<.3)f.hp+=f.maxhp*.008/60;
  if(c.twist==='hold'&&S.t>=30*60&&!S.over&&!S.lull&&ours(S).length){S.over={t:S.t,win:0,by:'time',x:W/2,y:H/2,dx:0,dy:0};ev(S,{e:'time',held:true})}}});
function arrive(S,f){gifts(S,f);const k=S.cfg.carry?.[S.m.at[f.i]];if(!f.side){if(k!==undefined)f.hp=Math.max(1,Math.round(f.maxhp*k));if(found(S,'shoe'))f.evade+=.07;if(found(S,'splinter'))f.awakeAt=Math.max(f.awakeAt,.5);if(S.m.go>0){f.pressed=true;f.dealK*=1.35}}else{if(found(S,'bell')){f.stun=Math.max(f.stun,50);f.think+=40}if(S.cfg.twist==='angry'){f.dealK*=1.2;f.takeK*=1.25}if(S.cfg.twist==='thin'){f.maxhp=Math.round(f.maxhp*.6);f.hp=f.maxhp;f.pace*=1.35;f.cruise*=1.2}}if(S.cfg.twist==='dark')dim(f,true)}
D.mode('road',{...RSQ,id:'road',ORDERS,
 hit(S,f,info,d,a){const m=S.m;if(!a||a===f||a.side===f.side){if(!f.side&&info.kind==='place'&&found(S,'coat'))f.hp+=d*.6;return}
  if(!a.side){let x=0;if(found(S,'chalk')&&d>6&&!m.chalk.includes(a.i)){m.chalk.push(a.i);x+=d*2;ev(S,{e:'find',k:'chalk',i:f.i,x:info.x,y:info.y})}if(found(S,'whet')&&/^(object|weapon)$/.test(info.kind))x+=d*.45;if(found(S,'tape')&&/^(barrage|finish)$/.test(info.kind))x+=d*.3;if(found(S,'die')&&d>4&&S.rand()<.125){x+=d;ev(S,{e:'find',k:'die',i:f.i,x:info.x,y:info.y})}if(m.mark===f.i)x+=d*.15;f.hp-=x}
  else{if(found(S,'mirror')&&d>2)a.hp=Math.max(1,a.hp-d*.18);if(found(S,'thread')&&f.hp>0){const q=ours(S).filter(z=>z!==f).sort((p,r)=>frac(r)-frac(p))[0];if(q&&frac(q)>frac(f)){const s_=Math.min(d*.3,q.hp-1);if(s_>0){f.hp+=s_;q.hp-=s_}}}}},
 down(S,f){const m=S.m;if(f.side||m.watch||!found(S,'watch'))return false;m.watch=true;f.hp=Math.max(1,f.maxhp*.1);f.inv=100;f.stun=0;f.energy=Math.min(100,f.energy+30);ev(S,{e:'find',k:'watch',i:f.i,x:f.x,y:f.y});return true},
 mood:(S,f)=>(!f.side&&S.m.go>0?.9:0)+(f.side&&S.cfg.twist==='angry'?.3:0)});
function gifts(S,f){const g=S.cfg.gifts;if(f.side){const l=S.cfg.level||0,h=S.cfg.hard||0;f.maxhp=Math.round(f.maxhp*(1+l*.06)*(h>=1?1.12:1)*(h>9?1+.06*(h-9):1));f.hp=f.maxhp;f.dealK*=(1+l*.035)*(h>=9?1.12:1);return}if(!g)return;if(g.power)f.dealK*=1+.12*g.power;if(g.guard)f.takeK*=Math.pow(.88,g.guard);if(g.speed){f.cruise*=1+.08*g.speed;f.pace*=1+.06*g.speed}if(g.energy){f.regen*=1+.2*g.energy;f.energy=Math.min(100,f.energy+15*g.energy)}if(g.eye){f.smart=Math.min(.98,f.smart+.06*g.eye);f.react=Math.max(4,f.react-g.eye)}if(g.awake&&S.t<2){f.kit.awaken?.(S,f);rouse(S,f);f.awake=Math.min(f.awake,420)}}

/* ---------- lights out ---------- */
/* every so often, and nobody knows when. In the dark everyone guesses a little more, unless they shine */
const DIM={react:1.7,acc:.8,smart:.62,evade:.5};
const dim=(f,on)=>{for(const k in DIM){if(on)f[k]*=DIM[k];else f[k]/=DIM[k]}f.dim=on};
D.mode('dark',{id:'dark',start(S){S.m={dark:false,t:480+Math.floor(S.rand()*260),n:0}},
 step(S){const m=S.m;if(S.over){if(m.dark){m.dark=false;for(const f of S.F)if(f.dim)dim(f,false);ev(S,{e:'lights',on:true})}return}if(S.stop||S.lull)return;m.t--;
  if(!m.dark&&m.t===48)ev(S,{e:'flicker'});
  if(m.t<=0){m.dark=!m.dark;m.t=m.dark?330+Math.floor(S.rand()*220):560+Math.floor(S.rand()*420);m.n+=m.dark?1:0;ev(S,{e:'lights',on:!m.dark})}
  for(const f of S.U){const want=m.dark&&!(f.awake>0)&&!f.req;if(want!==!!f.dim)dim(f,want)}}});

/* ---------- the arrow ---------- */
/* it falls into the fight. Whoever it goes through is something else for a while, and there is no answer to that */
const REQLEN=22*60,hitAll=(S,f,o,d,kind,x,y,dx,dy,more={})=>{o.lastBy=f.i;return hurt(S,o,d,{extra:d,by:f.i,kind,x,y,dx,dy,force:.6,through:true,...more})};
const REQ={
 /* nothing that reaches it is lost, and all of it goes into every blow */
 claymore:{struck(S,f,d,info,a){if(!a||a===f)return d*.2;f.k.reqE=Math.min(900,(f.k.reqE||60)+d);if(S.t-(f.k.reqT||-99)>14){f.k.reqT=S.t;ev(S,{e:'reqeat',i:f.i,x:info.x,y:info.y,d:f.k.reqE})}return 0},
  hit(S,f,o,d,info){if(info.req)return;const e=Math.min(170,30+(f.k.reqE||60)*.22);o.hp-=e;ev(S,{e:'reqhit',i:f.i,o:o.i,x:info.x,y:info.y,d:e})},
  step(S,f,o){if(f.req.t%170===60&&!S.over){const l=len(o.x-f.x,o.y-f.y);ev(S,{e:'reqwave',i:f.i,x:f.x,y:f.y,r:l});if(!o.inv&&l<11){const d=norm(o.x-f.x,o.y-f.y);hitAll(S,f,o,50+(f.k.reqE||60)*.12,'release',o.x,o.y,d[0],d[1]-.2,{launch:15,stun:20,req:true})}}}},
 /* it does not need a use to understand what something is for */
 evolution:{step(S,f,o){const q=f.req;if(q.t%26===0&&!S.over){let best=null;for(const b of S.obs){if(b.dead||b.held>=0||b.q_===q||b.fix)continue;const s=b.m+S.rand()*4;if(!best||s>best.s)best={b,s}}
   const b=best?best.b:S.obs.length<34?D.mk(S,'bolt',f.sx,f.sy):null;if(b){b.q_=q;q.n=(q.n||0)+1;b.held=-1;b.stuck=0;if(b.rope)D.cut(S,b,f.i);D.wake(b);b.sharp=Math.max(b.sharp,.9);b.hard=1;b.hp=b.maxhp=Math.max(b.maxhp,300);b.home=S.t+110;b.owner=f.i;b.ownT=S.t;b.evo=true;b.vy=-6;ev(S,{e:'reqmake',i:f.i,x:b.x,y:b.y,type:b.type})}}
  for(const b of S.obs){if(!b.home||b.dead)continue;if(S.t>b.home){b.home=0;b.q_=null;continue}if(S.t<b.home-95)continue;const d=norm(o.x-b.x,o.y-b.y),v=15;b.vx+=(d[0]*v-b.vx)*.13;b.vy+=(d[1]*v-b.vy)*.13;b.fly=9;b.owner=f.i;b.ownT=S.t-30;b.hitT[f.i]=S.t}},
  hit(S,f,o,d,info){if(info.kind==='object'&&!info.req){const e=26;o.hp-=e;ev(S,{e:'reqhit',i:f.i,o:o.i,x:info.x,y:info.y,d:e})}}},
 /* every direction there is belongs to it */
 parallax:{struck(S,f,d,info,a){if(!a||a===f)return 0;if(info.req)return 0;const n=norm(a.x-f.x,a.y-f.y);ev(S,{e:'reqturn',i:f.i,x:f.x+n[0],y:f.y+n[1],dx:n[0],dy:n[1]});hurt(S,a,d*1.5,{extra:d*1.5,by:f.i,kind:'ownfist',x:a.x-n[0]*.6,y:a.y-n[1]*.6,dx:n[0],dy:n[1],stun:info.stun||6,force:.4,req:true,through:true});return 0},
  step(S,f,o){if(S.over)return;for(const b of S.obs){if(b.dead||b.fix||b.held>=0||b.rope||b.owner===f.i)continue;if(len(b.x-f.x,b.y-f.y)<3.2&&len(b.vx,b.vy)>3){const d=norm(o.x-b.x,o.y-b.y),v=len(b.vx,b.vy)*1.25;b.vx=d[0]*v;b.vy=d[1]*v;b.owner=f.i;b.ownT=S.t-30}}
   if(f.req.t%64===20&&o.inv<=0){const a=S.rand()*6.283,c=[[1,0],[-1,0],[0,1],[0,-1]][Math.floor(S.rand()*4)];void a;if(o.act)cancel(S,o);o.vx=c[0]*19;o.vy=c[1]*19;o.launched=50;o.hang=0;o.lastBy=f.i;o.stun=Math.max(o.stun,14);ev(S,{e:'reqthrow',i:f.i,o:o.i,x:o.x,y:o.y,dx:c[0],dy:c[1]})}}},
 /* it trades anything for anything: wounds, places, strength */
 crossfade:{start(S,f,o){trade(S,f,o)},step(S,f,o){const q=f.req;if(S.over)return;if(q.t%150===75){if(frac(o)>frac(f)+.02)trade(S,f,o);else{for(const k of['x','y']){const t=f[k];f[k]=o[k];o[k]=t}f.sx=f.x;f.sy=f.y;if(o.act)cancel(S,o);o.stun=Math.max(o.stun,26);o.takeK*=1.25;ev(S,{e:'reqswap',i:f.i,x:f.x,y:f.y,x2:o.x,y2:o.y,what:'place'})}}
   if(q.t%34===0&&!o.inv&&len(o.x-f.x,o.y-f.y)<16){const d=norm(o.x-f.x,o.y-f.y);hitAll(S,f,o,17,'orb',o.x-d[0]*.5,o.y-d[1]*.5,d[0],d[1],{stun:5})}}},
 /* anything else: simply more of everything */
 any:{step(S,f,o){f.energy=100;if(f.req.t%8===0)for(const k in f.cd)if(f.cd[k]>0&&f.cd[k]<1e5)f.cd[k]=Math.max(0,f.cd[k]-14)},hit(S,f,o,d,info){if(info.req)return;const e=Math.min(40,d*.8);o.hp-=e}}};
function trade(S,f,o){const a=frac(f),b=frac(o);f.hp=Math.max(1,f.maxhp*Math.max(a,b));o.hp=Math.max(1,o.maxhp*Math.min(a,b));ev(S,{e:'reqswap',i:f.i,x:f.x,y:f.y,x2:o.x,y2:o.y,what:'wounds'})}
function ascend(S,f){const R=REQ[f.spec.stand.id]||REQ.any,o=foe(S,f);settle(S,f);if(o.act)cancel(S,o);f.req={t:0,struck:R.struck,R};f.was=null;f.dealK*=1.9;f.takeK*=.3;f.regen*=2.4;f.cruise*=1.22;f.pace*=1.6;f.energy=100;f.hp=Math.min(f.maxhp,f.hp+f.maxhp*.25);f.inv=Math.max(f.inv,96);f.chill=f.bound=f.stun=0;if(!f.awoke)f.kit.awaken?.(S,f);rouse(S,f);f.awake=REQLEN;for(const k in f.cd)if(f.cd[k]<1e5)f.cd[k]=0;S.lull=Math.max(S.lull,110);const d=norm(o.x-f.x,o.y-f.y);o.vx=d[0]*13;o.vy=d[1]*8-3;bump(f,'requiem');ev(S,{e:'requiem',i:f.i,x:f.x,y:f.y});R.start?.(S,f,o)}
function descend(S,f){f.req=null;f.dealK/=1.9;f.takeK/=.3;f.regen/=2.4;f.cruise/=1.22;f.pace/=1.6;f.awake=0;for(const b of S.obs){b.home=0}ev(S,{e:'reqend',i:f.i,x:f.x,y:f.y})}
D.REQ=REQ;
D.mode('requiem',{id:'requiem',start(S){S.m={arrow:null,t:620+Math.floor(S.rand()*320),n:0}},
 step(S){const m=S.m;for(const f of S.U)if(f.req){if(!S.lull)f.req.t++;if(!S.over&&!S.lull)f.req.R.step?.(S,f,foe(S,f));if(f.req&&f.req.t>=REQLEN&&!S.clash){descend(S,f);m.t=540}}
  if(S.over||S.lull||S.stop||S.clash)return;const up=S.U.some(f=>f.req);
  if(!m.arrow){if(up)return;if(--m.t<=0){m.arrow={x:W/2+(S.rand()-.5)*9,y:-1.5,vy:.6,t:0,a:0};m.n++;ev(S,{e:'arrow',x:m.arrow.x,y:1})}return}
  const a=m.arrow;a.t++;if(a.t>70){const ty=3+2.6*Math.abs(D.sin(a.t*.011+m.n));a.y+=clamp(ty-a.y,-.045,.045);a.x+=D.sin(a.t*.017+m.n*2)*.022;a.x=clamp(a.x,S.L+1.2,S.R-1.2)}else a.y+=(1.6-a.y)*.05;
  /* both of them know what it is */
  for(const f of S.U){if(f.stun>0||f.bound>0||f.hang>0||f.launched>0)continue;const d=norm(a.x-f.x,a.y-f.y),l=len(a.x-f.x,a.y-f.y),k=(.12+.1*f.smart)*(f.act?.4:1);if(a.t>50){f.vx+=d[0]*k;f.vy+=d[1]*k-.02}
   if(l<f.r+.42&&a.t>80){m.arrow=null;ascend(S,f);break}}},
 hit(S,f,info,d,a){if(a&&a!==f&&a.req)a.req.R.hit?.(S,a,f,d,info)},
 mood:(S,f)=>S.m.arrow?-.15:foe(S,f).req?-.5:0});
/* ---------- battle royale: everybody against everybody, on ground three rooms wide, and the ground closes in ----------
   Each fighter is their own side here (the screen still shows two columns: f.seat). The place is laid out three times,
   the middle one mirrored so the edges meet. After a while the walls come in from both ends towards one spot. */
const RW=W*3;
D.mode('royale',{id:'royale',ffa:true,wide:3,
 on:cfg=>[cfg.teams[0].length,cfg.teams[1].length],
 start(S){const R=D.mul((S.cfg.seed^0x2545f491)>>>0);S.l0=0;S.L=0;S.R=RW;S.noSud=true;
  /* the place again, twice over: copies of what was set up, mirrored in the middle */
  const orig=S.obs.slice();for(const k of[1,2]){const tx=k===1?x=>W*2-x:x=>W*2+x,flip=k===1;
   for(const b of orig){if(b.dead)continue;const c=D.mk(S,b.type,tx(b.x),b.y,{a:flip?-b.a:b.a});for(const p of['keep','fix','alt','spiked','sc','hp','maxhp','tool','heat','bw','bh','r','br'])c[p]=b[p];
    if(b.lv)c.lv=b.lv.map(([x,y])=>[flip?-x:x,y]);if(b.rope)c.rope={...b.rope,x:tx(b.rope.x)}}}
  /* everybody for themselves, spread over the ground */
  const n=S.F.length,spots=Array.from({length:n},(_,i)=>2.2+(RW-4.4)*(i+.5)/n);for(let i=n-1;i>0;i--){const j=Math.floor(R()*(i+1)),t=spots[i];spots[i]=spots[j];spots[j]=t}
  S.F.forEach((f,i)=>{f.seat=f.side;f.side=i;f.x=f.sx=spots[i];f.y=f.sy=2+R()*1.5;f.vx=0;f.vy=-2;f.face=f.x<RW/2?1:-1});
  for(const f of S.F){f.o=null;D.face(S,f,true);if(!f.o)f.o=S.F.find(q=>q!==f)}
  S.m={cx:W*1.1+R()*W*.8,shut:45*60,len:80*60,said:false,two:false}},
 /* the end of the clock is not the end: the walls are */
 late:()=>true,
 down(S,f,info){const left=S.U.filter(q=>q!==f&&q.hp>0&&!q.out);
  if(left.length>1){D.fall(S,f,info);if(left.length===2&&!S.m.two){S.m.two=true;ev(S,{e:'final'})}return true}
  if(left.length===1){const w=left[0];S.over={t:S.t,win:w.seat,who:w.i,by:info.kind,obj:info.obj||null,x:info.x??f.x,y:info.y??f.y,dx:info.dx||0,dy:info.dy||0};
   settle(S,f);f.hp=0;const l=Math.max(13,info.launch||0);f.vx=(info.dx||0)*l;f.vy=(info.dy||0)*l-2;f.launched=90;f.stun=999;f.hang=0;ev(S,{e:'out',i:f.i,by:info.by,kind:info.kind,x:f.x,y:f.y,last:true});return true}
  return false},
 step(S){const m=S.m;if(S.over)return;const t=S.t-S.t0;if(t<m.shut)return;if(!m.said){m.said=true;ev(S,{e:'zone',x:m.cx})}
  const k=clamp((t-m.shut)/m.len,0,1),e=k*k*(3-2*k),half=7.5;S.L=e*(m.cx-half);S.R=RW-e*(RW-(m.cx+half));S.heat=1+e*.9;
  if(S.t%10===0)for(const b of S.obs){if(b.fix&&!b.dead&&(b.x-b.br<S.L-.4||b.x+b.br>S.R+.4)){b.hp=Math.min(b.hp,1);D.shatter(S,b,-1,b.x,b.y,0,0)}else if(!b.fix&&!b.dead&&b.held<0){if(b.rope&&(b.rope.x<S.L+.3||b.rope.x>S.R-.3))D.cut(S,b);b.x=clamp(b.x,S.L+.2,S.R-.2)}}
  /* long after the walls have stopped, the room itself wears everybody down */
  /* (the room is not a beating: it does not count towards the limit on one, nor keep one going) */
  if(t>m.shut+m.len+20*60&&S.t%12===0)for(const f of S.U){const c=f.chain,d=c.d,ct=c.t;c.d=0;hurt(S,f,1.2+(t-m.shut-m.len-20*60)/60*.35,{by:-1,kind:'pressure',x:f.x,y:f.y,dx:0,dy:0});c.d=d;c.t=ct}}});

})(DuelSim);
