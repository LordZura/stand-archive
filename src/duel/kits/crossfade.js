/* ===== CROSSFADE: two plates that go where they are needed, and whatever they touch can trade what it is ===== */
(D=>{
const{ready,spend,bump,check,ev,gapTo,threat,len,norm,melee}=D;
const REACH=f=>Math.min(16,f.reach*2.4),MARK=3600,FAR=20;
const PROPS={weight:b=>b.m,sharp:b=>b.sharp,heat:b=>b.heat,hard:b=>b.hard,bounce:b=>b.rest};
const find=(S,id)=>S.obs.find(b=>b.id===id&&!b.dead);
const orb=(f,n)=>f.k.orbs[n],idle=f=>f.k.orbs.filter(o=>!o.job);
function weigh(b,m){b.m=m;const I=b.bw?m*(b.bw*b.bw+b.bh*b.bh)/12:m*b.br*b.br*.5;if(!b.fix){b.im=1/m;b.ii=1/I}}
function put(b,p,v){if(p==='weight')weigh(b,v);else if(p==='sharp')b.sharp=v;else if(p==='heat')b.heat=v;else if(p==='hard')b.hard=v;else b.rest=v}
function unmark(f,id){f.k.marks=f.k.marks.filter(m=>m.id!==id)}
function mark(S,f,b,o){if(f.k.marks.some(m=>m.id===b.id))return;check(S,len(o.x-b.x,o.y-b.y)<b.br+1.1,'marked without touching');if(f.k.marks.length>=2)f.k.marks.shift();f.k.marks.push({id:b.id,t:MARK});check(S,f.k.marks.length<=2,'three marks');bump(f,'mark');ev(S,{e:'mark',i:f.i,x:b.x,y:b.y,id:b.id})}
/* one property, both ways, and the marks are gone */
function exchange(S,f,p){const M=f.k.marks;if(M.length<2)return false;const a=find(S,M[0].id),b=find(S,M[1].id);f.k.marks=[];if(!a||!b||len(a.x-b.x,a.y-b.y)>FAR)return false;
 const u=PROPS[p](a),v=PROPS[p](b);put(a,p,v);put(b,p,u);check(S,PROPS[p](a)===v&&PROPS[p](b)===u,'exchange was not even');for(const[q,now,was]of[[a,v,u],[b,u,v]]){q.alt={p,up:now>was,t:S.t};D.wake(q);q.hitT=[-99,-99]}
 bump(f,'exchange');bump(f,'swap:'+p);ev(S,{e:'exchange',i:f.i,p,a:a.id,b:b.id,x:a.x,y:a.y,x2:b.x,y2:b.y,ta:a.type,tb:b.type,up:v>u});return true}
const hurtOf=(b,sp,m=b.m,sh=b.sharp,he=b.heat)=>Math.max(0,sp-2.4)*Math.sqrt(m)*(1+sh*.95+Math.abs(he)*.5);
const loose=(S,f,b)=>!b.dead&&!b.fix&&b.held<0&&!b.rope&&!(b.owner===1-f.i&&b.fly>0);
/* Property Perception: what differs from what, and is it worth a trade? */
function plan(S,f,o){const cap=15*f.pw;let best=null;
 for(const P of S.obs){if(!loose(S,f,P)||P.m>cap||P.br>1)continue;if(len(P.x-f.x,P.y-f.y)>REACH(f))continue;const sp=D.throwSpeed(f,P),base=hurtOf(P,sp);
  for(const Q of S.obs){if(Q===P||Q.dead||Q.held>=0||len(Q.x-f.x,Q.y-f.y)>REACH(f)||Q.rope)continue;
   for(const p of['weight','sharp','heat']){if(Q.fix&&p!=='heat')continue;const v=PROPS[p](Q),u=PROPS[p](P);if(p==='weight'?v<u*1.7||v>30:Math.abs(v)<Math.abs(u)+.35)continue;
    const s=hurtOf(P,sp,p==='weight'?v:P.m,p==='sharp'?v:P.sharp,p==='heat'?v:P.heat),near=len(P.x-f.x,P.y-f.y)+len(Q.x-f.x,Q.y-f.y);
    if(s<base*1.22)continue;const w=s*(1-.018*near)*(.7+S.rand()*.6*(1.15-f.smart))*(p===f.k.lastP?.75:1);if(!best||w>best.w)best={w,s,P,Q,p}}}}
 return best}
function launchAt(S,f,o,b,k=1){const sp=D.throwSpeed(f,b)*k,d=D.aim(S,f,b.x,b.y,o,sp);D.confine(S,b);D.launch(S,f,b,d[0],d[1],sp);bump(f,'throws');ev(S,{e:'throw',i:f.i,x:b.x,y:b.y,type:b.type,dx:d[0],dy:d[1],v:sp,m:b.m})}
/* what a plate is doing; returns true when it is done */
const JOBS={
 strike(S,f,o,q,j){const d=norm(o.x-q.x,o.y-q.y);q.tx=o.x;q.ty=o.y;q.sp=15*f.spd;j.t++;if(j.t>62||o.inv>4&&j.t>30)return true;
  if(len(o.x-q.x,o.y-q.y)<o.r+.55){const far=len(q.x-f.x,q.y-f.y);if(o.kit.parry&&o.kit.parry(S,o,f,{kind:'orb',n:'orb',x:q.x,y:q.y,dx:d[0],dy:d[1],dmg:0})){q.vx=-d[0]*14;q.vy=-d[1]*14-2;q.dazed=40;return true}
   o.lastBy=f.i;let dm=23*f.pw*(1-.04*far),c=S.rand()<f.crit;if(c)dm*=1.5;D.hurt(S,o,dm*(f.awake>0?f.awakeK:1),{by:f.i,kind:'orb',x:q.x+d[0]*.4,y:q.y+d[1]*.4,dx:d[0],dy:d[1],stun:8,force:.34,crit:c});o.vx+=d[0]*3;o.vy+=d[1]*2.4;q.vx=-d[0]*7;q.vy=-d[1]*7-1.5;bump(f,'orbHit');return true}},
 mark(S,f,o,q,j){const b=find(S,j.id);if(!b||b.held>=0||++j.t>110)return true;q.tx=b.x;q.ty=b.y-(b.fix?b.br*.3:0);q.sp=13*f.spd;if(len(b.x-q.x,b.y-q.y)<b.br+.7){mark(S,f,b,q);return true}},
 cue(S,f,o,q,j){const b=find(S,j.id);if(!b||b.held>=0||++j.t>120)return true;q.tx=b.x;q.ty=b.y;q.sp=13*f.spd;if(len(b.x-q.x,b.y-q.y)<b.br+.6){if(j.mark)mark(S,f,b,q);j.at=j.at||j.t;q.tx=b.x;q.ty=b.y;if(j.wait&&j.wait()&&j.t-j.at<60)return false;launchAt(S,f,o,b,1);b.cue=f.i;j.fired&&j.fired(b);return true}},
 block(S,f,o,q,j){const b=find(S,j.id);if(!b||++j.t>34)return true;q.tx=b.x+b.vx*.05;q.ty=b.y+b.vy*.05;q.sp=22*f.spd;if(len(b.x-q.x,b.y-q.y)<b.br+.75){const v=len(b.vx,b.vy),e=D.turn(...norm(o.x-b.x,o.y-b.y),(S.rand()+S.rand()-1)*f.err*2.4);const k=Math.max(5,v*.75)*Math.min(1,2.6/Math.sqrt(b.m));b.vx=e[0]*k;b.vy=e[1]*k-1.5;b.owner=f.i;b.ownT=S.t-8;b.fly=0;q.vx=-e[0]*8;q.vy=-e[1]*8;bump(f,'blockOrb');ev(S,{e:'orbBlock',i:f.i,x:b.x,y:b.y,type:b.type});return true}},
 spoil(S,f,o,q,j){const c=o.k.made;if(!c||++j.t>80)return true;q.tx=o.sx+o.face*1.1;q.ty=o.sy;q.sp=15*f.spd;if(len(q.tx-q.x,q.ty-q.y)<.8){const p=c.parts[0].b;j.touch=true;const Q=find(S,j.other);if(!Q||!f.k.marks.some(m=>m.id===Q.id))return true;f.k.marks=[];const pr=j.p,u=pr==='hard'?c.hard:c.sharp,v=pr==='hard'?Q.hard:Q.sharp;if(pr==='hard'){c.dur*=Math.max(.15,v/Math.max(.1,u));c.hard=v;Q.hard=u}else{c.sharp=v;Q.sharp=u;c.dulled=true}Q.alt={p:pr,up:true,t:S.t};bump(f,'exchange');bump(f,'spoil');ev(S,{e:'exchange',i:f.i,p:pr,a:-1,b:Q.id,x:o.sx,y:o.sy,x2:Q.x,y2:Q.y,ta:c.n,tb:Q.type,up:false,spoil:true});return true}}};
const send=(f,q,n,o={})=>{q.job={n,t:0,...o}};
const callOff=f=>{for(const q of f.k.orbs)q.job=null};
D.kit('crossfade',{id:'crossfade',fists:false,ownCover:false,temper:-.3,skip:['barrage','punch','throw','guard','sever'],
 init(S,f){f.k={marks:[],orbs:[0,1].map(n=>({n,x:f.x-f.face*(1+n*.6),y:f.y-1+n,vx:0,vy:0,tx:f.x,ty:f.y,sp:9,job:null,dazed:0})),plan:null,lastP:'',spin:0}},
 mood:(S,f,o)=>(gapTo(f,o)>5?.3:gapTo(f,o)<2.5?-.35:0)+(f.k.plan?-.1:0),
 step(S,f,o){const k=f.k;for(const m of k.marks)m.t--;k.marks=k.marks.filter(m=>m.t>0&&find(S,m.id));check(S,k.marks.length<=2,'marks');
  if((f.stun>6||f.bound>0)&&k.orbs.some(q=>q.job&&q.job.n!=='block'))callOff(f);
  for(const q of k.orbs){if(q.dazed>0)q.dazed--;
   const side=q.n?1:-1,fr=f.front;q.sp=8*f.spd;
   if(k.spin>0){const a=S.t*.42+q.n*Math.PI*0+q.n*3.14159265;q.tx=f.x+D.cos(a)*1.75;q.ty=f.y+D.sin(a)*1.75;q.sp=24}
   else if(q.job){if(q.dazed<=0&&JOBS[q.job.n](S,f,o,q,q.job))q.job=null}
   else{q.tx=f.x+f.face*((-1.15-.3*side)*(1-fr)+(1.05+.12*side)*fr);q.ty=f.y-.45+side*(.62+.16*fr)+D.sin(S.t*.05+q.n*2)*.1}
   const d=norm(q.tx-q.x,q.ty-q.y),l=len(q.tx-q.x,q.ty-q.y),v=Math.min(q.sp*(f.awake>0?1.35:1),l*9),s=q.dazed>0?.04:.24;q.vx+=(d[0]*v-q.vx)*s;q.vy+=(d[1]*v-q.vy)*s;q.x+=q.vx*D.DT;q.y+=q.vy*D.DT;
   const r=len(q.x-f.x,q.y-f.y);if(r>REACH(f)+.5){q.x=f.x+(q.x-f.x)*(REACH(f)+.5)/r;q.y=f.y+(q.y-f.y)*(REACH(f)+.5)/r;if(q.job&&q.job.n!=='cue')q.job=null}
   q.x=D.clamp(q.x,S.L+.4,S.R-.4);q.y=D.clamp(q.y,.4,D.H-.4)}
  f.sx=(k.orbs[0].x+k.orbs[1].x)/2;f.sy=(k.orbs[0].y+k.orbs[1].y)/2;
  if(k.spin>0){k.spin--;const g=len(o.x-f.x,o.y-f.y);if(g<f.r+o.r+1.15&&!k.hitSpin&&!o.inv){k.hitSpin=true;const d=norm(o.x-f.x,o.y-f.y);o.lastBy=f.i;if(o.act)D.cancel(S,o);D.hurt(S,o,22*f.pw,{by:f.i,kind:'orb',x:o.x-d[0]*.7,y:o.y-d[1]*.7,dx:d[0],dy:d[1]-.15,stun:10,launch:10.5,force:.5});bump(f,'repel')}
   for(const b of S.obs){if(b.fix||b.held>=0||b.rope||b.stuck>0)continue;const dx=b.x-f.x,dy=b.y-f.y,l=len(dx,dy);if(l<2.3&&l>.1&&len(b.vx,b.vy)>3&&b.owner!==f.i){b.vx=dx/l*9;b.vy=dy/l*9;b.owner=f.i;b.ownT=S.t-8}}}
  /* the trade happens while the thing is already on its way */
  const p=k.plan;if(p){p.t++;const P=find(S,p.P);if(!P||p.t>300||(p.fired&&S.t-p.fired>70)){k.plan=null}else if(p.fired&&(S.t-p.fired>9+(p.wait||0)||len(P.x-o.x,P.y-o.y)<3.4)){exchange(S,f,p.p);k.plan=null}}},
 edge:()=>.72,
 awaken(S,f){f.cd.plan=0;f.cd.spin=0},
 acts:{},
 rules:[
  {id:'exchange',w(S,f,o){if(f.k.plan||!ready(f,'plan')||f.energy<20||idle(f).length<2)return 0;const p=plan(S,f,o);f._pl=p;return p?3.4+Math.min(2.4,p.s/38):0},
   do(S,f,o){const p=f._pl;f.cd.plan=f.awake>0?140:235;spend(f,19);f.k.lastP=p.p;f.k.marks=[];const a=orb(f,0),b=orb(f,1);const da=len(a.x-p.P.x,a.y-p.P.y)+len(b.x-p.Q.x,b.y-p.Q.y),db=len(b.x-p.P.x,b.y-p.P.y)+len(a.x-p.Q.x,a.y-p.Q.y),[oP,oQ]=da<db?[a,b]:[b,a];
    const pl=f.k.plan={p:p.p,P:p.P.id,Q:p.Q.id,t:0,fired:0,wait:Math.floor(S.rand()*8)};send(f,oQ,'mark',{id:p.Q.id});
    send(f,oP,'cue',{id:p.P.id,mark:true,wait:()=>f.k.plan===pl&&!f.k.marks.some(m=>m.id===p.Q.id),fired:()=>{pl.fired=S.t}});ev(S,{e:'call',i:f.i,ab:0,x:f.sx,y:f.sy})}},
  {id:'spoil',w(S,f,o){const c=o.k.made;if(!c||c.dulled||!ready(f,'plan')||f.energy<20||idle(f).length<2||len(o.sx-f.x,o.sy-f.y)>REACH(f))return 0;let Q=null;for(const b of S.obs)if(loose(S,f,b)&&b.hard<c.hard*.6&&len(b.x-f.x,b.y-f.y)<REACH(f)&&(!Q||b.hard<Q.hard))Q=b;f._sp=Q;return Q?3.6:0},
   do(S,f,o){f.cd.plan=240;spend(f,18);f.k.marks=[];const[a,b]=f.k.orbs;send(f,a,'mark',{id:f._sp.id});send(f,b,'spoil',{other:f._sp.id,p:'hard'});ev(S,{e:'call',i:f.i,ab:0,x:f.sx,y:f.sy})}},
  {id:'orb',w(S,f,o){const q=idle(f);return q.length&&ready(f,'orb')&&f.energy>=6&&gapTo(f,o)<REACH(f)-1.5?2.3+(gapTo(f,o)<3.5?1:0):0},do(S,f,o){const q=idle(f);f.cd.orb=56*f.cad;spend(f,5.5);send(f,q[0],'strike');if(q[1]&&S.rand()<f.smart*.5){f.cd.orb=92*f.cad;spend(f,5);send(f,q[1],'strike',{t:-9})}}},
  {id:'cue',w(S,f,o){if(f.k.plan||!ready(f,'cue')||f.energy<9||!idle(f).length||D.dist(f,o)<2.6)return 0;let best=null;for(const b of S.obs){if(!loose(S,f,b)||b.m>16*f.pw)continue;const d=len(b.x-f.x,b.y-f.y);if(d>REACH(f)*.7)continue;const s=hurtOf(b,D.throwSpeed(f,b))*(.75+S.rand()*.5)/(1+d*.05);if(!best||s>best.s)best={b,s}}f._c=best;return best?1.5+Math.min(1.6,best.s/34):0},do(S,f){f.cd.cue=165;spend(f,10);send(f,idle(f)[0],'cue',{id:f._c.b.id})}},
  {id:'intercept',reflex:1,p:.75,w(S,f){if(!ready(f,'block')||f.energy<6)return 0;const t=threat(S,f);if(!t||t.t<.05)return 0;const q=f.k.orbs.filter(q=>!q.job&&q.dazed<=0&&len(q.x-t.b.x,q.y-t.b.y)<REACH(f)*.6);f._t=t;f._q=q[0];return q.length?6:0},do(S,f){f.cd.block=64;spend(f,7);send(f,f._q,'block',{id:f._t.b.id})}},
  {id:'spin',reflex:1,p:.5,w(S,f,o){return ready(f,'spin')&&f.energy>=14&&gapTo(f,o)<2.1&&(o.act||gapTo(f,o)<1.2)?5:0},do(S,f){f.cd.spin=270;spend(f,14);callOff(f);f.k.spin=34;f.k.hitSpin=false;ev(S,{e:'spin',i:f.i,x:f.x,y:f.y})}}],
 train:[['Drop it some things',(S,f)=>{for(const t of['anvil','knife','pebble','pot','crate','ice'])if(S.obs.length<24)D.mk(S,t,D.clamp(f.x+(S.rand()-.5)*7,1.2,16.8),1.4)}]]});
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).crossfade={faces:1,cut:0,parts:2,text:'al2lh',face:[.71,.36,.62],calls:['Property Exchange','Property Perception'],kj:['交換','知覚'],frames:['lens','strip','split'],fist:['#f1e8dc','#6a2fb8'],hint:{x:0,y:0,w:1327,h:945},
 P:{weight:['軽','重','Light','Heavy','#c9d3ff'],sharp:['鈍','鋭','Blunt','Sharp','#ff4f9a'],heat:['冷','熱','Cold','Hot','#ff9d2e'],hard:['軟','硬','Soft','Hard','#e6b422'],bounce:['静','弾','Dead','Bouncy','#8fffc8']},
 hud(x,f,w,h,t){const A=DuelArt,Y=21;for(let i=0;i<2;i++){const m=f.k.marks[i],X=24+i*46;x.save();x.translate(X,Y);x.rotate(m?t*1.5:0);for(const[c,lw]of[[A.K,10],[m?'#6acdfb':'#6b5a7c',4]]){x.strokeStyle=c;x.lineWidth=lw;x.lineJoin='round';x.beginPath();for(let q=0;q<8;q++){const a=q*Math.PI/4,r=q%2?6:15;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.stroke()}x.restore();if(m){x.strokeStyle='#ffc21a';x.lineWidth=3;x.beginPath();x.arc(X,Y,18.5,-1.57,-1.57+A.TAU*m.t/3600);x.stroke()}}
  DuelCap(x,'MARKS',20,48);const p=f.k.plan,P=p&&DuelLook.crossfade.P[p.p];
  if(P){x.font='400 21px "Dela Gothic One","Noto Sans CJK JP",sans-serif';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=7;x.strokeStyle=A.K;x.fillStyle=P[4];const q=P[1]+'⇄'+P[0];x.strokeText(q,96,Y);x.fillText(q,96,Y)}
  DuelCap(x,P?'SWAPPING '+{weight:'WEIGHT',sharp:'SHARPNESS',heat:'HEAT',hard:'HARDNESS',bounce:'BOUNCE'}[p.p]:'EXCHANGE',88,48,P?P[4]:'#b9a9c9')},
 over(){},front(){},
 world(x,f,t,S){const A=DuelArt;const M=f.k.marks.map(m=>S.obs.find(b=>b.id===m.id)).filter(Boolean);
  if(M.length===2){x.save();x.globalAlpha=.5+.3*Math.sin(t*9);x.fillStyle='#6acdfb';const a=M[0],b=M[1],l=Math.hypot(b.x-a.x,b.y-a.y),g=Math.atan2(b.y-a.y,b.x-a.x);x.translate(a.x,a.y);x.rotate(g);for(let q=(t*3)%.6;q<l;q+=.6)x.fillRect(q,-.05,.3,.1);x.restore()}
  for(const b of M){x.save();x.translate(b.x,b.y);x.rotate(t*1.6);for(const[c,w]of[[A.K,.17],['#6acdfb',.08]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let q=0;q<8;q++){const a=q*Math.PI/4,r=q%2?.16:.46;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.stroke()}x.restore()}}};
