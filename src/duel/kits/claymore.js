/* ===== CLAYMORE: takes the blow, keeps it, gives exactly that back on top of its own ===== */
(D=>{
const{begin,ready,spend,bump,check,ev,gapTo,threat,len,melee}=D;
const CAP=3,LIFE=600,OVER=115,KEEP=.75,MOST=48,LEAST=7; // a quarter of an absorbed blow still gets through; one charge holds so much and no more
const store=(S,f,e,x,y)=>{const k=f.k;if(e<LEAST)return;if(k.ch.length>=CAP){/* full: only a harder blow can take the weakest one's place */const w=k.ch.reduce((a,b)=>b.e<a.e?b:a);if(w.e>=e)return;k.lost+=w.e;k.ch=k.ch.filter(c=>c!==w)}
 k.ch.push({e,t:LIFE});bump(f,'charge');ev(S,{e:'charge',i:f.i,n:k.ch.length,d:e,x,y})};
const flow=(S,f)=>{const k=f.k;if(k.flow>0){const e=k.flow;k.flow=0;store(S,f,e,f.sx,f.sy)}};
/* one stored blow, or everything at once: it depends on what is in front of it, and on how well the user reads that */
function dump(S,f,a){const k=f.k,o=D.foe(S,f),n=k.ch.length;if(n<2)return false;let sum=0,old=1e9;for(const c of k.ch){sum+=c.e;old=Math.min(old,c.t)}
 let w=0;if(o.hp<sum+30*f.pw)w+=3;if(old<140)w+=1.2;if(o.guard>0||o.k.made&&o.k.made.n==='shield')w-=1.6;if(o.stun>0||o.bound>0||o.front<.3)w+=.8;if(f.hp<f.maxhp*.3)w+=.7;if(n>=3)w+=.5;
 if(a.kind==='medium')w-=2;if(a.kind==='hammer'&&n>=3)w+=1.1;if(a.kind==='finish'||a.n==='barrage')w+=.6;if(a.kind==='pound')w+=1.2;if(a.kind==='longarm')w-=.9;if(a.kind==='clash')w+=a.m<-.12?1.6:a.m>.5?-.8:0;
 return w+(S.rand()-.5)*2.4*(1.1-f.smart)>.7}
function take(S,f,a){const k=f.k,n=k.ch.length;if(!n)return 0;const all=dump(S,f,a);let e=0,out;if(all)out=k.ch;else out=[n>=3?k.ch.reduce((p,q)=>q.e>p.e?q:p):k.ch[0]];for(const c of out)e+=c.e;k.ch=k.ch.filter(c=>!out.includes(c));k.gave+=e;bump(f,'release');bump(f,all?'releaseAll':'release'+n);ev(S,{e:'release',i:f.i,n,all,used:out.length,d:e,kind:a.kind,x:f.sx,y:f.sy});return e}
const mold=(S,f,form,t)=>{f.k.form=form;f.k.formT=t;bump(f,'mold');bump(f,'mold:'+form);ev(S,{e:'mold',i:f.i,form})};
D.kit('claymore',{id:'claymore',temper:.35,ownCover:true,
 init(S,f){f.k={ch:[],flow:0,flowT:0,crack:0,form:'',formT:0,armor:0,took:0,gave:0,lost:0,counter:0}},
 step(S,f){const k=f.k;for(const c of k.ch)c.t--;const n=k.ch.length;for(const c of k.ch)if(c.t<=0)k.lost+=c.e;k.ch=k.ch.filter(c=>c.t>0);if(k.ch.length<n)ev(S,{e:'fade',i:f.i});
  if(k.flow>0&&--k.flowT<=0)flow(S,f);if(k.crack>0&&--k.crack===0)ev(S,{e:'mend',i:f.i});if(k.formT>0&&--k.formT===0)k.form='';if(k.armor>0)k.armor--;if(k.counter>0)k.counter--;
  let held=k.flow;for(const c of k.ch)held+=c.e;
  check(S,k.ch.length<=CAP,'claymore charges');check(S,k.gave+held+k.lost<=k.took+.001,'claymore gave more than it took');for(const c of k.ch)check(S,c.t<=LIFE,'claymore charge age')},
 edge:(S,f)=>(f.k.crack>0?.82:1)*(1+Math.min(3,f.k.ch.length)*.05),
 mood:(S,f)=>f.k.crack>0?-.6:f.k.ch.length*.16,
 /* the clay stands close: it catches much of what comes from the front, and everything while it guards */
 struck(S,f,d,info){const k=f.k;if(info.kind==='pressure'||info.kind==='burn')return d;
  if(k.armor>0&&!info.through){d*=.72;info.soak=.28}
  if(k.crack>0)return d*1.12;
  const barr=info.kind==='barrage',near=info.blocked||(f.act&&f.act.n==='barrage')||(info.front&&S.rand()<(barr?.5:.38)+.24*f.front+.1*f.smart);if(!near)return d;
  if(k.form==='shell'&&info.blocked){info.soak=.75;if(info.obj)return d*.5;k.counter=40;f.think=1;f.cd.punch=0;bump(f,'counter');return d*.6}
  /* its own fist, turned round, is not somebody else's force */
  if(info.kind==='ownfist')return d;
  if(info.raw>OVER){for(const c of k.ch)k.lost+=c.e;k.ch=[];k.lost+=k.flow;k.flow=0;k.crack=300;bump(f,'overload');ev(S,{e:'overload',i:f.i,x:info.x,y:info.y});return d*1.1}
  if(k.ch.length>=CAP&&info.raw>95&&S.rand()<.25){for(const c of k.ch)k.lost+=c.e;k.ch=[];k.lost+=k.flow;k.flow=0;k.crack=260;bump(f,'overload');ev(S,{e:'overload',i:f.i,x:info.x,y:info.y});return d}
  /* nowhere left to put it: the whole blow lands */
  if(k.ch.length>=CAP){info.full=true;return d}
  const keep=Math.min(MOST,d*(f.awake>0?.85:KEEP));k.took+=keep;info.soak=keep/d;bump(f,'soak');
  if(barr||keep<LEAST){k.flow+=keep;k.flowT=36;if(k.flow>=40)flow(S,f)}else store(S,f,keep,info.x,info.y);
  return d-keep},
 /* thrown at something hard, the clay gets between and takes the shape of it */
 cushion(S,f,d,nx,ny){const k=f.k;if(k.crack>0)return d;if(S.rand()>.3+.4*f.smart)return d;bump(f,'cushion');mold(S,f,'cushion',26);if(k.ch.length>=CAP)return d*.75;const keep=Math.min(MOST,d*KEEP);k.took+=keep;if(keep<LEAST)k.lost+=keep;else store(S,f,keep,f.x,f.y);return d-keep},
 release:(S,f,a)=>a.plain?0:take(S,f,a),
 /* in a clash the stored blows go in one after another */
 clashTick(S,f,o,c){if(!f.k.ch.length||c.t%34!==8)return 0;const e=take(S,f,{kind:'clash',n:'clash',m:(c.a===f.i?1:-1)*c.m});return Math.min(.8,e/95)},
 awaken(S,f){f.k.crack=0},
 acts:{
  pound:{start(S,f,a){f.cd.pound=420;spend(f,14);ev(S,{e:'call',i:f.i,ab:1,x:f.x,y:f.y})},
   step(S,f,a){const o=D.foe(S,f);f.hang=2;f.tx=f.x+f.face*.6;f.ty=a.t<18?f.y-1.4:f.y+1;f.sk=a.t<18?240:1800;
    if(a.t===21){const e=take(S,f,{kind:'pound'}),R=3.2,g=gapTo(f,o);ev(S,{e:'wave',i:f.i,x:f.x,y:f.y,d:e});
     if(g<R){const q=D.norm(o.x-f.x,o.y-f.y);o.lastBy=f.i;D.hurt(S,o,18*f.pw+e,{by:f.i,kind:'release',x:o.x-q[0]*.6,y:o.y-q[1]*.6,dx:q[0],dy:q[1]-.25,stun:14,launch:10,force:Math.min(1,.4+e/120)})}
     for(const b of S.obs){const dx=b.x-f.x,dy=b.y-f.y,l=len(dx,dy);if(b.fix||l>R+.6||!l)continue;D.wake(b);b.stuck=0;b.owner=f.i;b.ownT=S.t-10;const v=Math.min(13,(4+e*.09)/Math.sqrt(.5+b.m*.4));b.vx+=dx/l*v;b.vy+=dy/l*v-2;b.w+=(S.rand()-.5)*10}}
    return a.t>34}},
  harden:{start(S,f){f.cd.harden=520;spend(f,12);f.k.armor=170;mold(S,f,'armor',24)},step(S,f,a){f.tx=f.x+f.face*.7;f.ty=f.y-.2;f.sk=300;return a.t>14}}},
 rules:[
  /* two stored: a middling blow that keeps them close, so more can follow */
  {id:'surge',w(S,f,o){return f.k.ch.length===2&&ready(f,'punch')&&f.energy>8&&gapTo(f,o)<f.reach+.5?5.6:0},do(S,f){mold(S,f,'fist',30);begin(S,f,'punch',{kind:'medium',w:f.wind+3,dmg:40*f.pw,stun:25,hold:true,force:.6,cost:8,cdn:40,hit(S,f,o,h){if(h>6){o.hang=16;o.vx*=.2;o.vy*=.2;f.cd.punch=9;f.think=1;f.follow=S.t}}})}},
  /* three stored: everything at once, and they leave the ground */
  {id:'breaker',w(S,f,o){return f.k.ch.length>=3&&ready(f,'punch')&&f.energy>10&&gapTo(f,o)<f.reach+.45?6.2:0},do(S,f){mold(S,f,'hammer',46);begin(S,f,'punch',{kind:'hammer',w:f.wind+8,dmg:54*f.pw,stun:18,launch:12.5,force:.9,cost:12,cdn:64})}},
  {id:'hammer',w(S,f,o){return ready(f,'hammer')&&ready(f,'punch')&&f.energy>14&&gapTo(f,o)<f.reach+.35?2.8:0},do(S,f){f.cd.hammer=240;mold(S,f,'hammer',46);begin(S,f,'punch',{kind:'hammer',w:f.wind+9,dmg:54*f.pw,stun:20,launch:9.5,force:.75,cost:12,cdn:66})}},
  {id:'spike',w(S,f,o){return ready(f,'spike')&&ready(f,'punch')&&f.energy>10&&gapTo(f,o)<f.reach+.8?(o.guard>0||(o.k.made&&o.k.made.n==='shield')?6:o.front>.7?3.5:2.4):0},do(S,f){f.cd.spike=230;mold(S,f,'spike',34);begin(S,f,'punch',{kind:'spike',through:true,reach:f.reach+.55,dmg:33*f.pw,stun:12,cost:9,force:.5})}},
  {id:'longarm',w(S,f,o){const g=gapTo(f,o);return ready(f,'longarm')&&ready(f,'punch')&&f.energy>10&&g>f.reach&&g<f.reach+1.6?3.6:0},do(S,f){f.cd.longarm=165;mold(S,f,'long',34);begin(S,f,'punch',{kind:'longarm',reach:f.reach+1.7,dmg:28*f.pw,stun:12,cost:8})}},
  {id:'harden',w(S,f,o){return ready(f,'harden')&&f.energy>20&&f.k.armor<=0&&gapTo(f,o)<6?(f.want<0?3.4:o.act&&o.act.n==='barrage'?3:gapTo(f,o)<4?1.7:0):0},do:(S,f)=>begin(S,f,'harden')},
  {id:'shell',reflex:1,p:.55,w(S,f){const t=threat(S,f);return ready(f,'shell')&&f.energy>10&&t&&(t.b.x-f.x)*f.face>0&&t.d>9?5:0},do(S,f){f.cd.shell=170;mold(S,f,'shell',44);begin(S,f,'guard',{len:40})}},
  {id:'shield',reflex:1,p:.4,w(S,f,o){const a=o.act;return ready(f,'shell')&&f.energy>10&&a&&((a.n==='punch'&&a.t>=f.react-3&&a.t<a.w)||(a.n==='barrage'&&a.ph<=1))&&gapTo(o,f)<(a.reach||o.reach)+.6?4.5:0},do(S,f){f.cd.shell=170;mold(S,f,'shell',40);begin(S,f,'guard',{len:34})}},
  {id:'brace',w(S,f,o){return ready(f,'brace')&&ready(f,'guard')&&f.energy>14&&f.k.ch.length<3&&f.k.crack<=0&&gapTo(f,o)<4&&(o.act||!ready(f,'barrage'))?2.3:0},do(S,f){f.cd.brace=170;begin(S,f,'guard',{len:38})}},
  {id:'pound',w(S,f,o){return ready(f,'pound')&&f.energy>18&&f.k.ch.length>0&&gapTo(f,o)<2.9&&(!ready(f,'punch')||S.force)?3.2:0},do:(S,f)=>begin(S,f,'pound')}],
 train:[['Give it a blow (30)',(S,f)=>{f.k.took+=30;store(S,f,30,f.sx,f.sy)}],['Give it a heavy blow (60)',(S,f)=>{f.k.took+=60;store(S,f,60,f.sx,f.sy)}]]});
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).claymore={text:'qw9zuo',faces:1,face:[.45,.085,.13],calls:['Pressure Storage','Molding'],kj:['蓄圧','成形'],frames:['slab','split','strip'],fist:['#c8623a','#e07d4e'],
 hint:{x:0,y:0,w:508,h:1517},spots:[[.2,.16],[.5,.06],[.42,.52]],
 /* three spirals, one for each charge it holds */
 hud(x,f,w,h,t){const A=DuelArt;for(let i=0;i<3;i++){const c=f.k.ch[i],X=26+i*46,Y=h/2;x.save();x.translate(X,Y);x.rotate(c?t*2.4:0);x.lineCap='round';for(const[col,lw]of[[A.K,10],[c?'#7ff0e0':'#6b5a7c',5]]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();for(let k=0;k<40;k++){const a=k*.36,r=1+k*.4;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.stroke()}x.restore();if(c){x.strokeStyle='#ffc21a';x.lineWidth=3;x.beginPath();x.arc(X,Y,20,-Math.PI/2,-Math.PI/2+A.TAU*c.t/600);x.stroke()}}
  if(f.k.crack>0){x.strokeStyle='#ff2e88';x.lineWidth=4;x.beginPath();x.moveTo(4,10);x.lineTo(50,30);x.lineTo(70,12);x.lineTo(110,34);x.lineTo(148,14);x.stroke()}},
 /* drawn over the figure: lit spirals, cracks */
 over(x,f,w,h,t){const A=DuelArt;if(f.k.armor>0){x.save();x.globalAlpha=Math.min(1,f.k.armor/30)*.9;x.lineJoin='round';for(const[a,b,c,d]of[[-.3,-.3,.24,.2],[.06,-.3,.24,.2],[-.22,-.06,.4,.2],[-.26,.18,.22,.22],[.06,.18,.22,.22]]){x.beginPath();x.roundRect(a*w,b*h,c*w,d*h,.12);x.fillStyle='#f4e6c8';x.fill();x.lineWidth=.06;x.strokeStyle=A.K;x.stroke();x.fillStyle='rgba(180,81,45,.4)';x.fillRect((a+c*.6)*w,b*h+.05,c*.3*w,d*h-.1)}x.restore()}const S=DuelLook.claymore.spots;f.k.ch.forEach((c,i)=>{const[a,b]=S[i],r=.15+.03*Math.sin(t*9+i);const C=DuelLook.claymore;if(!C.sp){const c=C.sp=A.cv(96,96),y=c.getContext('2d');y.translate(48,48);y.lineCap='round';for(const[col,lw]of[['#0a5a54',17],['#7ff0e0',11],['#ffffff',4]]){y.strokeStyle=col;y.lineWidth=lw;y.beginPath();for(let k=0;k<60;k++){const q=k*.22,e=38*k/60;y.lineTo(Math.cos(q)*e,Math.sin(q)*e)}y.stroke()}}x.save();x.translate(a*w-w/2,b*h-h/2);x.rotate(t*3);x.drawImage(C.sp,-r*1.25,-r*1.25,r*2.5,r*2.5);x.restore()});
  if(f.k.crack>0){x.strokeStyle=A.K;x.lineJoin='bevel';for(const[lw,col]of[[.085,A.K],[.03,'#ff8a4a']]){x.lineWidth=lw;x.strokeStyle=col;x.beginPath();for(const p of[[[-.3,-.35],[-.1,-.2],[-.18,-.02],[.08,.1],[0,.3]],[[.3,-.3],[.12,-.1],[.2,.06],[.02,.2]],[[-.1,-.2],[.1,-.28],[.16,-.42]]])p.forEach((q,i)=>i?x.lineTo(q[0]*w*.8,q[1]*h*.8):x.moveTo(q[0]*w*.8,q[1]*h*.8));x.stroke()}}},
 front(x,f,X,Y,t){const A=DuelArt;if(f.k.form==='shell'&&f.k.formT>0){x.save();x.translate(X+f.face*.95,Y+.1);x.scale(f.face,1);const k=Math.min(1,(44-f.k.formT)/6);x.scale(k,.6+.4*k);const cres=()=>{x.beginPath();x.arc(-.9,0,1.62,-.98,.98);x.quadraticCurveTo(.42,.62,.42,0);x.quadraticCurveTo(.42,-.62,Math.cos(-.98)*1.62-.9,Math.sin(-.98)*1.62);x.closePath()};cres();x.lineJoin='round';x.lineWidth=.16;x.strokeStyle=A.K;x.stroke();x.fillStyle='#b4512d';x.fill();x.save();cres();x.clip();x.fillStyle='#f4e6c8';for(const[a,b]of[[-.9,-.36],[-.26,.26],[.36,.9]]){x.beginPath();x.arc(-.9,0,1.66,a,b);x.arc(-.9,0,1.4,b,a,true);x.fill()}x.fillStyle='#7a2f1c';x.fillRect(.36,-1.2,.12,2.4);x.strokeStyle=A.K;x.lineWidth=.035;x.beginPath();for(const a of[-.31,.31]){x.moveTo(-.9+Math.cos(a)*1.3,Math.sin(a)*1.3);x.lineTo(-.9+Math.cos(a)*1.7,Math.sin(a)*1.7)}x.stroke();x.restore();x.strokeStyle=A.K;x.lineWidth=.04;x.beginPath();for(let q=0;q<30;q++){const a=q*.42,r=.02+q*.0052;x.lineTo(.57+Math.cos(a)*r*.7,Math.sin(a)*r)}x.stroke();x.restore()}}};
