/* ===== STAR PLATINUM: nothing but itself. What it does here it did in the story, as far and for as long as it did it there ===== */
(D=>{
const{begin,ready,spend,bump,check,ev,gapTo,threat,len,norm,clamp}=D;
const STOP=120/* two seconds, as against DIO */,FINGER=2.3,W=D.W,H=D.H;
D.kit('starplatinum',{id:'starplatinum',temper:.18,
 init(S,f){f.k={stops:0,heart:false,dead:0,caught:0};f.cd.world=560;f.cd.inhale=260},
 step(S,f,o){const k=f.k;if(k.dead>1){/* down, and lying there */f.hang=2;f.vx*=.86;f.vy=0;f.y=Math.min(H-f.r,f.y+.085)}if(k.dead>0&&--k.dead===0){/* the heart starts again, and whoever came to look is far too close */f.stun=0;f.stunT=0;f.inv=26;S.lull=0;f.hp=Math.min(f.maxhp,f.hp+f.maxhp*.06);f.energy=100;f.cd.barrage=f.cd.punch=f.cd.ora=0;f.cd.world=Math.min(f.cd.world||0,200);f.think=1;o.think=Math.max(o.think,30);o.vx*=.2;o.vy*=.2;if(!f.awoke)D.rouse(S,f);ev(S,{e:'heartbeat',i:f.i,x:f.x,y:f.y})}},
 mood:(S,f,o)=>(ready(f,'world')?.15:0)+(o.hp/o.maxhp<.35?.2:0),
 awaken(S,f){f.cd.world=Math.min(f.cd.world||0,90);ev(S,{e:'angry',i:f.i,x:f.x,y:f.y})},
 /* once: Star Platinum stops its own user's heart, and nobody can tell him from a dead man */
 brink(S,f,info){const k=f.k;if(k.heart||S.train||S.clash)return false;k.heart=true;f.hp=Math.max(f.hp,f.maxhp*.06);D.settle(S,f);k.dead=104;f.stun=104;f.inv=130;f.launched=0;f.vx=(info.dx||0)*6;f.vy=-2;S.lull=Math.max(S.lull,116);const o=D.foe(S,f);if(o.act)D.cancel(S,o);o.bound=0;o.stun=0;bump(f,'heart');ev(S,{e:'feign',i:f.i,x:f.x,y:f.y});return true},
 /* while nothing else moves: round to the other side of them, and as many as there is time for */
 still(S,f,o,q){const e=q.n;if(e<14){f.vx=f.vy=0;return}
  if(!q.at){const s=o.face||1;let x=o.x-s*1.9;/* behind them, unless there is a wall there */if(x<S.L+1||x>S.R-1)x=o.x+s*1.9;q.at=[clamp(x,S.L+1,S.R-1),clamp(o.y,1,H-1)];q.hits=[]}
  if(q.t===82)ev(S,{e:'soon',i:f.i,x:f.x,y:f.y});
  const left=q.t,l=len(q.at[0]-f.x,q.at[1]-f.y);
  if(l>.25&&!q.there){const d=norm(q.at[0]-f.x,q.at[1]-f.y),v=Math.min(13,l*9);f.vx=d[0]*v;f.vy=d[1]*v}
  else{q.there=true;f.vx=f.vy=0;const d=norm(o.x-f.x,o.y-f.y);f.tx=f.x+d[0]*.85;f.ty=f.y+d[1]*.85-.1;f.sk=700;
   if(left>16&&e%Math.max(3,Math.round(f.gap))===0){const x=o.x+(S.rand()-.5)*1.2,y=o.y+(S.rand()-.5)*1.4;q.hits.push([x,y]);ev(S,{e:'stillhit',i:f.i,x,y,n:q.hits.length})}
   if(left<=16){f.tx=f.x-d[0]*.5;f.ty=f.y-d[1]*.4-.4}}
  /* a thing hanging in the air on its way to him is turned round before it knows */
  for(const b of S.obs){if(b.dead||b.fix||b.held>=0||b.rope||b.q_===S.stop||b.owner===f.i)continue;const v=len(b.vx,b.vy);if(v<5||len(b.x-f.sx,b.y-f.sy)>f.reach*.8)continue;b.q_=S.stop;const d=norm(o.x-b.x,o.y-b.y-.3);b.vx=d[0]*v;b.vy=d[1]*v;b.owner=f.i;b.ownT=S.t;b.fly=0;bump(f,'turned');ev(S,{e:'flick',i:f.i,x:b.x,y:b.y,dx:d[0],dy:d[1],type:b.type})}},
 /* and everything arrives at once */
 resume(S,f,o,q){const h=q.hits||[],n=h.length,d=norm(o.x-f.x,o.y-f.y);f.k.stops++;f.vx=f.vy=0;f.think=10;bump(f,'stopped');ev(S,{e:'resume',i:f.i,x:f.x,y:f.y,n});o.lastBy=f.i;if(!n)return;if(o.act)D.cancel(S,o);const pw=f.awake>0?f.awakeK:1;
  for(let j=0;j<n&&!S.over&&o.inv<=0&&S.F[1-f.i]===o;j++)D.hurt(S,o,7.1*f.pw*pw,{by:f.i,kind:'stopped',x:h[j][0],y:h[j][1],dx:d[0],dy:d[1],stun:8,force:.2});
  if(!S.over&&o.inv<=0&&!S.lull)D.hurt(S,o,30*f.pw*pw,{by:f.i,kind:'finish',x:o.x-d[0]*.6,y:o.y-d[1]*.6,dx:d[0],dy:d[1]-.15,stun:18,launch:15,force:1})},
 acts:{
  world:{start(S,f,a){f.cd.world=f.awoke?900:1150;spend(f,40);a.steady=true;f.inv=0;bump(f,'world');ev(S,{e:'worldcall',i:f.i,x:f.sx,y:f.sy})},
   step(S,f,a){f.hang=2;f.tx=f.x+f.face*.5;f.ty=f.y-.8;f.sk=240;if(a.t===34){if(S.clash||S.lull||S.over)return true;S.stop={i:f.i,t:STOP,n:0};f.act=null;check(S,STOP<=120,'stopped for longer than two seconds');ev(S,{e:'stop',i:f.i,x:f.sx,y:f.sy});return true}return a.t>40}},
  /* its eyes and fingers were quick enough for a bullet */
  grab:{start(S,f,a){f.cd.grab=64;spend(f,4);const b=a.b;a.v=len(b.vx,b.vy);b.held=f.i;b.sleep=false;b.stuck=0;f.k.caught++;bump(f,'caught');ev(S,{e:'caught',i:f.i,x:b.x,y:b.y,type:b.type});a.hx=b.x;a.hy=b.y},
   step(S,f,a){const b=a.b,o=D.foe(S,f);if(b.dead||b.held!==f.i)return true;f.hang=2;const k=Math.min(1,a.t/6),x=f.x+f.face*1,y=f.y-.4;b.x=a.hx+(x-a.hx)*k;b.y=a.hy+(y-a.hy)*k;D.verts(b);f.tx=b.x-f.face*.4;f.ty=b.y+.1;f.sk=900;
    if(a.t===13){const sp=clamp(Math.max(D.throwSpeed(f,b),a.v*.9),6,22),d=D.aim(S,f,b.x,b.y,o,sp);D.confine(S,b);D.launch(S,f,b,d[0],d[1],sp);bump(f,'throws');ev(S,{e:'throw',i:f.i,x:b.x,y:b.y,type:b.type,dx:d[0],dy:d[1],v:sp,m:b.m});f.sk=1500}
    return a.t>20},end(S,f,a){if(a.b.held===f.i){a.b.held=-1;D.verts(a.b)}}},
  /* it once breathed in a fog the size of a town */
  inhale:{start(S,f,a){f.cd.inhale=520;spend(f,10);a.steady=true;ev(S,{e:'inhale',i:f.i,x:f.sx,y:f.sy})},
   step(S,f,a){const o=D.foe(S,f),X=f.sx+f.face*.6,Y=f.sy-.6;f.hang=2;f.tx=f.x+f.face*.9;f.ty=f.y-.5;f.sk=300;
    const l=len(X-o.x,Y-o.y);if(l<8&&l>1.6&&!o.inv&&!(o.act&&o.act.solid)){const k=.34*(1-l/10),d=norm(X-o.x,Y-o.y);o.vx+=d[0]*k;o.vy+=d[1]*k}
    for(const b of S.obs){if(b.dead||D.stat(b)&&!b.sleep||b.fix||b.held>=0||b.rope||b.m>7)continue;const q=len(X-b.x,Y-b.y);if(q>7||q<1.4)continue;D.wake(b);const d=norm(X-b.x,Y-b.y),k=.62*(1-q/8)/Math.sqrt(.6+b.m*.3);b.vx+=d[0]*k;b.vy+=d[1]*k-.12;b.ghost=f.i;b.ghostT=S.t+14}
    for(const c of S.clouds){c.x+=(X-c.x)*.06;c.y+=(Y-c.y)*.06;c.t=Math.min(c.t,40)}
    if(a.t>44){f.cd.punch=0;f.think=1;return true}return false}}},
 rules:[
  {id:'world',w(S,f,o){return ready(f,'world')&&f.energy>=42&&!S.clash&&!S.lull&&o.inv<=0&&o.bound<=0&&gapTo(f,o)<9&&!(f.stun>0)?(threat(S,f)||o.act?5.4:4.2):0},do:(S,f)=>begin(S,f,'world')},
  {id:'grab',reflex:1,p:.85,w(S,f){if(!ready(f,'grab')||f.energy<5)return 0;const t=threat(S,f);f._g=null;if(!t||t.t>.3||t.b.m>24*f.pw*f.pw||t.b.fix||t.b.rope||D.T[t.b.type].boom)return 0;f._g=t.b;return 5.5},do(S,f){if(f._g&&S.rand()<f.acc)begin(S,f,'grab',{b:f._g});else f.cd.grab=40}},
  /* two fingers, further than an arm */
  {id:'finger',w(S,f,o){const g=gapTo(f,o);return ready(f,'finger')&&ready(f,'punch')&&f.energy>9&&g>f.reach*.7&&g<f.reach+FINGER-.1?3.8+(o.guard>0?1.6:0):0},do(S,f){f.cd.finger=200;ev(S,{e:'call',i:f.i,ab:1,x:f.sx,y:f.sy,soft:true});begin(S,f,'punch',{kind:'finger',through:true,reach:f.reach+FINGER,dmg:31*f.pw,stun:14,cost:9,force:.55})}},
  /* one, and it is enough */
  {id:'ora',w(S,f,o){return ready(f,'ora')&&ready(f,'punch')&&f.energy>12&&gapTo(f,o)<f.reach+.35?(o.stun>4?5.2:2.9):0},do(S,f){f.cd.ora=250;begin(S,f,'punch',{kind:'ora',w:f.wind+4,dmg:50*f.pw,stun:18,launch:12.5,force:.9,cost:12,cdn:58})}},
  {id:'inhale',w(S,f,o){const g=gapTo(f,o);return ready(f,'inhale')&&f.energy>30&&g>f.reach+.6&&g<6.5&&f.want>-.1?(S.clouds.length?3.4:2):0},do:(S,f)=>begin(S,f,'inhale')}]});
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).starplatinum={faces:-1,cut:.47,face:[.5,.28,.2],calls:['Star Platinum: The World','Star Finger'],kj:['時止','流星指刺'],frames:['slab','split','strip'],fist:['#8a6fd8','#5f47a8'],
 /* what he really said, and when */
 vox:{summon:'starp',near:'spnear',world:'spworld',resume:'spresume',angry:'spangry',shut:'spshut',barrage:'oras',finish:['ora','spora'],ora:['spora','ora'],rise:'yare',next:'yare',won:['yare','spfinal']},
 /* a watch: how long until it can stop time again, and whether the heart has been spent */
 hud(x,f,w,h,t){const A=DuelArt,cd=Math.max(0,f.cd.world||0),full=f.awoke?900:1150,k=Math.max(0,1-cd/full),on=cd<=0&&f.energy>=42;x.save();x.translate(30,28);x.beginPath();x.arc(0,0,23,0,A.TAU);x.fillStyle=A.K;x.fill();x.beginPath();x.moveTo(0,0);x.arc(0,0,19,-Math.PI/2,-Math.PI/2+A.TAU*k);x.fillStyle=on?'#ffe14a':'#8a6fd8';x.fill();x.beginPath();x.arc(0,0,11,0,A.TAU);x.fillStyle='#fdf4e1';x.fill();x.strokeStyle=A.K;x.lineWidth=2.5;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(0,-8);x.moveTo(0,0);const a=on?-.4:t*2;x.lineTo(Math.cos(a)*6,Math.sin(a)*6);x.stroke();x.restore();
  DuelCap(x,on?'THE WORLD: READY':'THE WORLD '+Math.ceil(cd/69)+' S',62,17,on?'#ffe14a':'#fdf4e1',15);DuelCap(x,f.k.heart?'HEART: USED':'HEART: BEATING',62,38,f.k.heart?'#8d7ba6':'#ff5aa6',13)},
 over(x,f,w,h,t){},
 /* the two fingers, drawn out, and the breath going in */
 front(x,f,X,Y,t,o){const A=DuelArt,a=f.act;if(a&&a.n==='inhale'){x.save();x.translate(f.sx+f.face*.55,f.sy-.75);x.lineCap='round';for(let i=0;i<14;i++){const q=1-((t*1.5+i*.37)%1),an=(i/14-.5)*1.5+Math.sin(t*3+i)*.08,r0=.4+q*5.4,r1=r0+.5+q*.9;x.globalAlpha=(1-q)*.8+.1;x.strokeStyle=i%3?'#fdf4e1':'#c79bff';x.lineWidth=.04+.05*(1-q);x.beginPath();x.moveTo(Math.cos(an)*r0*f.face,Math.sin(an)*r0*.8);x.lineTo(Math.cos(an)*r1*f.face,Math.sin(an)*r1*.8);x.stroke()}x.restore()}},
 /* crossed arms: four fists and the studs on them */
 guard(x,k,t,c,hit){const A=DuelArt;for(let n=0;n<4;n++){x.save();x.rotate((n-1.5)*.42*k);x.translate(1.3+hit*.3+(n%2)*.16,0);x.rotate(-.5+n*.3);x.scale(.95,.95);const f=A.fist('starplatinum',['#8a6fd8','#5f47a8']);x.drawImage(f.c,-f.ox,-f.oy,f.w,f.h);x.restore()}}};
