/* ===== CLAYMORE: takes the blow, keeps it, gives exactly that back on top of its own ===== */
(D=>{
const{begin,ready,spend,bump,check,ev,gapTo,threat,len,melee}=D;
const WRAP=.8; // wrapped in clay, a blow it cannot keep still lands a fifth softer
const CAP=3,LIFE=600,OVER=115,KEEP=.9,LEAST=7; // what it stores it does not feel, and it never weakens a blow it does not store. A tenth always gets through
const store=(S,f,e,x,y)=>{const k=f.k;if(k.ch.length>=CAP){/* full: only a harder blow can take the weakest one's place */const w=k.ch.reduce((a,b)=>b.e<a.e?b:a);if(w.e>=e)return;k.lost+=w.e;k.ch=k.ch.filter(c=>c!==w)}
 k.ch.push({e,t:LIFE});bump(f,'charge');ev(S,{e:'charge',i:f.i,n:k.ch.length,d:e,x,y})};
/* many small blows run together into one charge; a last drop too small for one joins the newest */
const flow=(S,f)=>{const k=f.k;if(k.flow>0){const e=k.flow,n=k.ch.length;k.flow=0;if(e<LEAST&&n)k.ch[n-1].e+=e;else store(S,f,e,f.sx,f.sy)}};
const room=k=>k.ch.length+(k.flow>0?1:0)<CAP;
/* the only way it ever takes less: what is kept here is exactly what is not felt */
/* wrapped in clay (Clay wrap) it keeps all of it: nothing gets through */
function keep(S,f,d,x,y,small){const k=f.k,q=d*(k.armor>0?1:KEEP),run=small||q<LEAST;if(run?!(k.flow>0||room(k)):!room(k))return 0;k.took+=q;bump(f,'soak');if(run){k.flow+=q;k.flowT=36;if(k.flow>=40)flow(S,f)}else store(S,f,q,x,y);return q}
/* always one stored blow, whatever the attack: the rest stay for the next ones. Spent only if it really lands */
function take(S,f,a){const k=f.k,n=k.ch.length;if(!n)return 0;
 /* the ultimate: every stored blow in this one, never more than was taken */
 if(k.all>S.t){let e=0,t=0;for(const c of k.ch){e+=c.e;t=Math.max(t,c.t)}const c={e,t};k.ch=[];k.all=0;k.out={c,n,kind:a.kind,all:true};k.gave+=e;return e}
/* a heavy attack spends the biggest, anything else the one that would fade first */const c=n>=3||/^(hammer|finish|pound)$/.test(a.kind)||a.n==='barrage'?k.ch.reduce((p,q)=>q.e>p.e?q:p):k.ch[0];k.ch=k.ch.filter(q=>q!==c);k.out={c,n,kind:a.kind};k.gave+=c.e;return c.e}
function landed(S,f,ok){const k=f.k,q=k.out;if(!q)return;k.out=null;
 /* that much force through its own body splits the clay */
 if(q.all&&ok){k.crack=Math.max(k.crack,360);bump(f,'allOut');ev(S,{e:'overload',i:f.i,x:f.sx,y:f.sy})}
if(!ok){k.gave-=q.c.e;k.ch.unshift(q.c);if(k.ch.length>CAP){const w=k.ch.reduce((a,b)=>b.e<a.e?b:a);k.lost+=w.e;k.ch=k.ch.filter(c=>c!==w)}return}
 if(k.ch.length)f.cd.punch=Math.min(f.cd.punch||0,24*f.cad);/* with more waiting, the next one follows sooner */
 bump(f,'release');bump(f,'release'+q.n);ev(S,{e:'release',i:f.i,n:q.n,left:k.ch.length,used:1,d:q.c.e,kind:q.kind,x:f.sx,y:f.sy})}
const mold=(S,f,form,t)=>{f.k.form=form;f.k.formT=t;bump(f,'mold');bump(f,'mold:'+form);ev(S,{e:'mold',i:f.i,form})};
D.kit('claymore',{id:'claymore',temper:.35,ownCover:true,ownGuard:true,
 /* no reason to slip a blow it can keep */
 catches:f=>f.k.crack<=0&&room(f.k),
 init(S,f){f.k={ch:[],out:null,flow:0,flowT:0,crack:0,form:'',formT:0,armor:0,took:0,gave:0,lost:0,counter:0}},
 step(S,f){const k=f.k;for(const c of k.ch)c.t--;const n=k.ch.length;for(const c of k.ch)if(c.t<=0)k.lost+=c.e;k.ch=k.ch.filter(c=>c.t>0);if(k.ch.length<n)ev(S,{e:'fade',i:f.i});
  if(k.flow>0&&--k.flowT<=0)flow(S,f);if(k.crack>0&&--k.crack===0)ev(S,{e:'mend',i:f.i});if(k.formT>0&&--k.formT===0)k.form='';if(k.armor>0)k.armor--;if(k.counter>0)k.counter--;
  let held=k.flow;for(const c of k.ch)held+=c.e;
  check(S,k.ch.length<=CAP,'claymore charges');check(S,k.gave+held+k.lost<=k.took+.001,'claymore gave more than it took');for(const c of k.ch)check(S,c.t<=LIFE,'claymore charge age')},
 edge:(S,f)=>(f.k.crack>0?.82:1)*(1+Math.min(3,f.k.ch.length)*.05),
 mood:(S,f)=>f.k.crack>0?-.6:f.k.ch.length*.2+(f.k.ch.some(c=>c.t<200)?.3:0),
 /* the clay catches whatever hits it, from any side, while it has room; only the floor's heat and pressure, and a cracked body, get past */
 struck(S,f,d,info){const k=f.k,w=k.armor>0?WRAP:1;if(info.kind==='pressure'||info.kind==='burn'||info.kind==='slam')return d*w;
  if(k.crack>0)return d*1.12*w;
  /* Fortress: whoever hits it gets a stored blow straight back */
  if(f.act&&f.act.n==='fortress'&&info.by>=0&&info.by!==f.i)k.cq=info.by;
  /* every blow, from any side, of any kind, is caught while there is room: the archive says so, and the user wants it exactly so */
  const barr=info.kind==='barrage';
  if(k.form==='shell'&&info.blocked){k.counter=40;f.think=1;f.cd.punch=0;bump(f,'counter')}
  if(info.raw>OVER){for(const c of k.ch)k.lost+=c.e;k.ch=[];k.lost+=k.flow;k.flow=0;k.crack=info.raw>OVER?300:260;bump(f,'overload');ev(S,{e:'overload',i:f.i,x:info.x,y:info.y});return d*1.1*w}
  const q=keep(S,f,d,info.x,info.y,barr);if(!q){/* nowhere left to put it: the whole blow lands */info.full=true;if(!barr)ev(S,{e:'full',i:f.i});return d*w}
  info.soak=q/d;return d-q},
 /* thrown at something hard, the clay gets between and takes that too, if it has somewhere to put it */
 cushion(S,f,d){const k=f.k,w=k.armor>0?WRAP:1;if(k.crack>0)return d*w;const q=keep(S,f,d,f.x,f.y);if(q){bump(f,'cushion');mold(S,f,'cushion',26);return d-q}return d*w},
 release:(S,f,a)=>a.plain?0:take(S,f,a),landed,
 /* in a clash the stored blows go in one after another */
 clashTick(S,f,o,c){if(!f.k.ch.length||c.t%34!==8)return 0;const e=take(S,f,{kind:'clash',n:'clash'});landed(S,f,true);return Math.min(.8,e/95)},
 awaken(S,f){f.k.crack=0},
 acts:{
  pound:{start(S,f,a){f.cd.pound=420;spend(f,14);ev(S,{e:'call',i:f.i,ab:1,x:f.x,y:f.y})},
   step(S,f,a){const o=D.foe(S,f);f.hang=2;f.tx=f.x+f.face*.6;f.ty=a.t<18?f.y-1.4:f.y+1;f.sk=a.t<18?240:1800;
    if(a.t===21){const R=f.reach+.7,g=gapTo(f,o),near=g<R&&!o.inv,e=near?take(S,f,{kind:'pound'}):0;ev(S,{e:'wave',i:f.i,x:f.x,y:f.y,d:e});
     if(near){const q=D.norm(o.x-f.x,o.y-f.y);o.lastBy=f.i;landed(S,f,D.hurt(S,o,18*f.pw+e,{by:f.i,kind:'release',x:o.x-q[0]*.6,y:o.y-q[1]*.6,dx:q[0],dy:q[1]-.25,stun:14,launch:10+Math.min(6,e/16),force:Math.min(1,.4+e/120)})>0)}
     D.foe(S,f).kit.dent?.(S,D.foe(S,f),f,f.x,f.y,R,30+e*.6,false);
     for(const b of S.obs){const dx=b.x-f.x,dy=b.y-f.y,l=len(dx,dy);if(b.fix||l>R+.6||!l)continue;D.wake(b);b.stuck=0;b.owner=f.i;b.ownT=S.t-10;const v=Math.min(13,(4+e*.09)/Math.sqrt(.5+b.m*.4));b.vx+=dx/l*v;b.vy+=dy/l*v-2;b.w+=(S.rand()-.5)*10}}
    return a.t>34}},
  /* the ultimate, held: every layer it has, rooted where it stands; each blow it catches goes straight back. After, it is stuck open */
  fortress:{start(S,f,a){a.solid=true;f.k.armor=Math.max(f.k.armor,250);f.k.cq=null;mold(S,f,'armor',250);ev(S,{e:'call',i:f.i,ab:1,x:f.sx,y:f.sy})},
   step(S,f,a){const k=f.k;f.vx*=.5;f.vy=Math.min(f.vy,0)*.5;f.tx=f.x+f.face*.6;f.ty=f.y-.2;f.sk=400;
    if(k.cq!=null){const o=S.F[k.cq];k.cq=null;if(o&&!o.out&&gapTo(f,o)<f.reach+.8&&k.ch.length&&k.crack<=0){const e=take(S,f,{kind:'counter'}),h=D.strike(S,f,o,{dmg:24*f.pw,extra:e,kept:e,kind:'counter',stun:14,launch:7,force:.7});landed(S,f,h>0);bump(f,'fortressHit')}}
    return a.t>=240},end(S,f){f.k.cq=null;f.k.armor=0;f.stun=Math.max(f.stun,45)}},
  harden:{start(S,f){f.cd.harden=520;spend(f,12);f.k.armor=170;mold(S,f,'armor',24)},step(S,f,a){f.tx=f.x+f.face*.7;f.ty=f.y-.2;f.sk=300;return a.t>14}}},
 rules:[
  /* two stored: a middling blow that keeps them close, so more can follow */
  {id:'surge',w(S,f,o){return f.k.ch.length===2&&ready(f,'punch')&&f.energy>8&&gapTo(f,o)<f.reach+.5?5.6:0},do(S,f){mold(S,f,'fist',30);begin(S,f,'punch',{kind:'medium',w:f.wind+3,dmg:40*f.pw,stun:25,hold:true,force:.6,cost:8,cdn:40,hit(S,f,o,h){if(h>6){o.hang=16;o.vx*=.2;o.vy*=.2;f.cd.punch=9;f.think=1;f.follow=S.t}}})}},
  /* three stored: everything at once, and they leave the ground */
  {id:'breaker',w(S,f,o){return f.k.ch.length>=3&&ready(f,'punch')&&f.energy>10&&gapTo(f,o)<f.reach+.45?6.2:0},do(S,f){mold(S,f,'hammer',46);begin(S,f,'punch',{kind:'hammer',w:f.wind+8,dmg:54*f.pw,stun:18,launch:12.5,force:.9,cost:12,cdn:64})}},
  {id:'hammer',w(S,f,o){return ready(f,'hammer')&&ready(f,'punch')&&f.energy>14&&gapTo(f,o)<f.reach+.35?2.8:0},do(S,f){f.cd.hammer=240;mold(S,f,'hammer',46);begin(S,f,'punch',{kind:'hammer',w:f.wind+9,dmg:54*f.pw,stun:20,launch:9.5,force:.75,cost:12,cdn:66})}},
  /* one about to fade is better spent than lost */
  {id:'spend',w(S,f,o){return f.k.ch.length&&f.k.ch[0].t<170&&ready(f,'punch')&&f.energy>5&&gapTo(f,o)<f.reach+.4?4.4:0},do:(S,f)=>begin(S,f,'punch')},
  {id:'spike',w(S,f,o){return ready(f,'spike')&&ready(f,'punch')&&f.energy>10&&gapTo(f,o)<f.reach+.8?(o.guard>0||(o.k.made&&o.k.made.n==='shield')?6:o.front>.7?3.5:2.4):0},do(S,f){f.cd.spike=230;mold(S,f,'spike',34);begin(S,f,'punch',{kind:'spike',through:true,reach:f.reach+.55,dmg:33*f.pw,stun:12,cost:9,force:.5})}},
  {id:'longarm',w(S,f,o){const g=gapTo(f,o);return ready(f,'longarm')&&ready(f,'punch')&&f.energy>10&&g>f.reach&&g<f.reach+1.6?3.6:0},do(S,f){f.cd.longarm=165;mold(S,f,'long',34);begin(S,f,'punch',{kind:'longarm',reach:f.reach+1.7,dmg:28*f.pw,stun:12,cost:8})}},
  {id:'harden',w(S,f,o){return ready(f,'harden')&&f.energy>20&&f.k.armor<=0&&room(f.k)&&f.k.crack<=0&&gapTo(f,o)<6?(f.want<0?3.4:o.act&&o.act.n==='barrage'?3:gapTo(f,o)<4?1.7:0):0},do:(S,f)=>begin(S,f,'harden')},
  {id:'shell',reflex:1,p:.55,w(S,f){const t=threat(S,f);return ready(f,'shell')&&f.energy>10&&t&&(t.b.x-f.x)*f.face>0&&t.d>9?5:0},do(S,f){f.cd.shell=170;mold(S,f,'shell',44);begin(S,f,'guard',{len:40})}},
  {id:'shield',reflex:1,p:.4,w(S,f,o){const a=o.act;return ready(f,'shell')&&f.energy>10&&a&&((a.n==='punch'&&a.t>=f.react-3&&a.t<a.w)||(a.n==='barrage'&&a.ph<=1))&&gapTo(o,f)<(a.reach||o.reach)+.6?4.5:0},do(S,f){f.cd.shell=170;mold(S,f,'shell',40);begin(S,f,'guard',{len:34})}},
  {id:'brace',w(S,f,o){return ready(f,'brace')&&ready(f,'guard')&&f.energy>14&&f.k.ch.length<3&&f.k.crack<=0&&gapTo(f,o)<4&&(o.act||!ready(f,'barrage'))?2.3:0},do(S,f){f.cd.brace=170;begin(S,f,'guard',{len:38})}},
  {id:'pound',w(S,f,o){return ready(f,'pound')&&f.energy>18&&f.k.ch.length>0&&gapTo(f,o)<f.reach+.4&&(!ready(f,'punch')||S.force)?3.2:0},do:(S,f)=>begin(S,f,'pound')}],
 train:[['Give it a blow (30)',(S,f)=>{f.k.took+=30;store(S,f,30,f.sx,f.sy)}],['Give it a heavy blow (60)',(S,f)=>{f.k.took+=60;store(S,f,60,f.sx,f.sy)}]]});
/* for a person at the controls (pilots/claymore.js) */
D.clay={take,landed,mold,room,store,CAP};
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).claymore={text:'1lggb9m',faces:1,face:[.45,.085,.13],calls:['Pressure Storage','Molding'],kj:['蓄圧','成形'],frames:['slab','split','strip'],fist:['#c8623a','#e07d4e'],
 hint:{x:0,y:0,w:508,h:1517},spots:[[.2,.16],[.5,.06],[.42,.52]],
 /* three spirals, one for each charge it holds, and how hard each will hit */
 hud(x,f,w,h,t){const A=DuelArt;for(let i=0;i<3;i++){const c=f.k.ch[i],X=24+i*54,Y=21;x.save();x.translate(X,Y);x.rotate(c?t*2.4:0);x.lineCap='round';for(const[col,lw]of[[A.K,10],[c?'#7ff0e0':'#6b5a7c',5]]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();for(let k=0;k<40;k++){const a=k*.36,r=1+k*.36;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.stroke()}x.restore();if(c){x.strokeStyle='#ffc21a';x.lineWidth=3;x.beginPath();x.arc(X,Y,18.5,-Math.PI/2,-Math.PI/2+A.TAU*c.t/600);x.stroke();x.textAlign='center';DuelCap(x,'+'+Math.round(c.e),X,Y+1,'#fff',19);x.textAlign='left'}}
  DuelCap(x,f.k.crack>0?'OVERLOADED '+Math.ceil(f.k.crack/60):f.k.ch.length===3?'STORED BLOWS: FULL':'STORED BLOWS',6,48,f.k.crack>0?'#ff5aa6':f.k.ch.length===3?'#ffc21a':'#fdf4e1');
  if(f.k.crack>0){x.strokeStyle='#ff2e88';x.lineWidth=4;x.beginPath();x.moveTo(4,10);x.lineTo(50,30);x.lineTo(70,12);x.lineTo(110,34);x.lineTo(148,14);x.stroke()}},
 /* drawn over the figure: lit spirals, cracks */
 over(x,f,w,h,t){const A=DuelArt;const S=DuelLook.claymore.spots;f.k.ch.forEach((c,i)=>{const[a,b]=S[i],r=.17+.03*Math.sin(t*9+i);const C=DuelLook.claymore;if(!C.sp){const c=C.sp=A.cv(96,96),y=c.getContext('2d');y.translate(48,48);y.lineCap='round';for(const[col,lw]of[['#0a5a54',17],['#7ff0e0',11],['#ffffff',4]]){y.strokeStyle=col;y.lineWidth=lw;y.beginPath();for(let k=0;k<60;k++){const q=k*.22,e=38*k/60;y.lineTo(Math.cos(q)*e,Math.sin(q)*e)}y.stroke()}}x.save();x.translate(a*w-w/2,b*h-h/2);x.rotate(t*3);x.drawImage(C.sp,-r*1.25,-r*1.25,r*2.5,r*2.5);x.restore()});
  if(f.k.crack>0){x.strokeStyle=A.K;x.lineJoin='bevel';for(const[lw,col]of[[.085,A.K],[.03,'#ff8a4a']]){x.lineWidth=lw;x.strokeStyle=col;x.beginPath();for(const p of[[[-.3,-.35],[-.1,-.2],[-.18,-.02],[.08,.1],[0,.3]],[[.3,-.3],[.12,-.1],[.2,.06],[.02,.2]],[[-.1,-.2],[.1,-.28],[.16,-.42]]])p.forEach((q,i)=>i?x.lineTo(q[0]*w*.8,q[1]*h*.8):x.moveTo(q[0]*w*.8,q[1]*h*.8));x.stroke()}}},
 /* guarding: a wall of its own clay, thumbed into shape, with the great spiral that swallows the blow */
 guard(x,k,t,c,hit){const A=DuelArt,K=A.K,arc=(r,a,b,rev)=>x.arc(0,0,r,a,b,rev);x.save();x.scale((.55+.45*k)*.9,(.5+.5*k)*.82);x.translate(-.05-hit*.25,0);
  /* the slab, with fingermarks along its edge */
  const out=[],inn=[];for(let q=0;q<=40;q++){const a=-1.12+q*.056,e=Math.abs(q-20)/20;out.push([Math.cos(a)*(1.98+.05*Math.abs(Math.sin(q*.55))-.1*e*e),Math.sin(a)*1.98*1.06]);inn.unshift([Math.cos(a)*(1.36+.22*e*e),Math.sin(a)*1.36*1.12])}
  A.poly2(x,[...out,...inn]);A.fs(x,'#a8472a',.11);x.save();A.poly2(x,[...out,...inn]);x.clip();
  x.beginPath();arc(1.52,-1.4,1.4);x.lineWidth=.22;x.strokeStyle='#7a2f1c';x.stroke();
  /* fired ivory plates set into it */
  for(const[a,b]of[[-1.02,-.66],[-.6,-.3],[.3,.6],[.66,1.02]]){x.beginPath();arc(1.94,a,b);arc(1.62,b,a,true);x.closePath();A.fs(x,'#f4e6c8',.045);x.beginPath();arc(1.94,a,b);arc(1.84,b,a,true);x.closePath();x.fillStyle='#fffaf0';x.fill();x.beginPath();arc(1.7,a,b);arc(1.62,b,a,true);x.closePath();x.fillStyle='#cdb48a';x.fill()}
  x.strokeStyle=K;x.lineWidth=.022;x.beginPath();for(let q=-9;q<10;q++){const a=q*.115;x.moveTo(Math.cos(a)*1.38,Math.sin(a)*1.38*1.1);x.lineTo(Math.cos(a+.03)*1.56,Math.sin(a+.03)*1.56*1.06)}x.stroke();x.restore();A.poly2(x,[...out,...inn]);x.lineWidth=.07;x.strokeStyle=K;x.lineJoin='round';x.stroke();
  /* the spiral boss */
  x.translate(1.76,0);x.scale(.62,1);x.beginPath();x.arc(0,0,.52,0,A.TAU);A.fs(x,'#e0aa3e',.09);x.beginPath();x.arc(0,0,.42,0,A.TAU);A.fs(x,'#c8623a',.05);x.rotate(-t*5);x.lineCap='round';for(const[col,lw]of[[K,.13],[hit>.01?'#ffffff':'#7ff0e0',.065]]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();for(let q=0;q<34;q++){const a=q*.42,r=.02+q*.0108;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.stroke()}x.restore()},
 /* wrapped: rings of clay turning round its user, nothing open on any side */
 front(x,f,X,Y,t){const A=DuelArt,K=A.K,k=f.k;if(!(k.armor>0))return;const q=Math.min(1,(170-k.armor)/16),e=1-Math.pow(1-q,3);x.save();x.translate(f.x+(f.sx-f.x)*(1-e),f.y+(f.sy-f.y)*(1-e));x.globalAlpha=Math.min(1,k.armor/24);x.lineJoin='round';
  for(let n=0;n<6;n++){const a=n*A.TAU/6+t*.7,r=1.28+.04*Math.sin(t*4+n);x.save();x.rotate(a);x.scale(e,e);const seg=(r0,r1,w)=>{x.beginPath();x.arc(0,0,r1,-w,w);x.arc(0,0,r0,w,-w,true);x.closePath()};
   seg(r-.2,r+.2,.43);A.fs(x,'#b4512d',.085);seg(r-.06,r+.15,.39);A.fs(x,'#f4e6c8',.04);seg(r+.07,r+.15,.39);x.fillStyle='#fffaf0';x.fill();
   x.translate(r+.03,0);x.lineCap='round';x.strokeStyle=n%2?'#b4512d':K;x.lineWidth=.035;x.beginPath();for(let z=0;z<26;z++){const b=z*.45,s=.01+z*.0034;x.lineTo(Math.cos(b)*s,Math.sin(b)*s*1.4)}x.stroke();
   x.strokeStyle=K;x.lineWidth=.02;x.beginPath();for(const y of[-.36,-.28,.28,.36]){x.moveTo(-.1,y);x.lineTo(.04,y*1.04)}x.stroke();x.restore()}x.restore()}};
