/* ===== THE WORLD: the same kind of Stand, and a man who has had a hundred years to think about it. As far and as long as it was there ===== */
(D=>{
const{begin,ready,spend,bump,ev,gapTo,threat,len,norm,clamp}=D,{SAY,spot,beat,land}=D.TS,W=D.W,H=D.H;
const STOP=f=>f.k.high?540/* nine, once he has had the blood */:300/* five */,CALL=8,KNIVES=16;
/* a knife leaves his hand and hangs where time left it */
function toss(S,f,o,q,n){for(let j=0;j<n&&q.kn.length<KNIVES&&S.obs.length<44;j++){const k=q.kn.length,side=k%2?1:-1,a=(Math.floor(k/2)*.27+.1)*side+(S.rand()-.5)*.1+(f.x<o.x?Math.PI:0),R=2.15+(k%3)*.42,tx=clamp(o.x+D.cos(a)*R,S.L+.4,S.R-.4),ty=clamp(o.y+D.sin(a)*R,.4,H-.4),b=D.mk(S,'dknife',f.x+f.face*.6,f.y-.5);b.held=f.i;b.part=1;b.hang_=S.stop;b.owner=f.i;b.ownT=S.t;q.kn.push({b,x0:b.x,y0:b.y,tx,ty,t:0});ev(S,{e:'knife',i:f.i,x:b.x,y:b.y})}}
function glide(S,o,q){for(const k of q.kn){if(k.t>=12)continue;k.t++;const e=k.t/12,z=1-(1-e)*(1-e),b=k.b;b.x=k.x0+(k.tx-k.x0)*z;b.y=k.y0+(k.ty-k.y0)*z;const d=norm(o.x-k.tx,o.y-k.ty);b.a=D.atan(d[1],d[0]);D.verts(b)}}
function release(S,f,o,q){for(const k of q.kn||[]){const b=k.b;b.held=-1;b.part=0;b.x=k.tx;b.y=k.ty;const d=D.turn(...norm(o.x-b.x,o.y-b.y),(S.rand()+S.rand()-1)*f.err*.6);b.vx=d[0]*18;b.vy=d[1]*18-.4;b.owner=f.i;b.ownT=S.t-30;b.fly=9;D.wake(b);D.verts(b)}q.kn=[]}
D.kit('theworld',{id:'theworld',temper:.2,
 init(S,f){f.k={stops:0,roller:false,high:false,healed:0,blink:0,plan:''};f.cd.world=430;f.cd.knives=90;f.cd.drink=200;f.cd.blink=120},
 /* a vampire: what is cut closes */
 step(S,f,o){const k=f.k;if(f.cd.barrage>270)f.cd.barrage=270;if(!S.over&&f.hp>0&&f.hp<f.maxhp&&f.stun<=0&&!S.lull){const h=f.maxhp*(k.high?.0009:.00045)/1;f.hp=Math.min(f.maxhp,f.hp+h*.16);k.healed+=h*.16}if(k.blink>0)k.blink--},
 mood:(S,f,o)=>(ready(f,'world')?.15:-.05)+(o.hp/o.maxhp<.35?.25:0),
 /* the best he has ever felt */
 awaken(S,f){f.k.high=true;f.hp=Math.min(f.maxhp,f.hp+f.maxhp*.08);f.cd.world=Math.min(f.cd.world||0,40);ev(S,{e:'high',i:f.i,x:f.x,y:f.y})},
 still(S,f,o,q){f.hang=0;
  if(q.n<=SAY){q.t++;f.vx=f.vy=0;f.tx=f.x+f.face*.5;f.ty=f.y-.8;return}
  if(q.n===SAY+1){ev(S,{e:'begin',i:f.i,x:f.x,y:f.y});const r=S.rand();q.kn=[];q.hits=[];q.plan=!f.k.roller&&!o.phantom&&(f.k.high||o.hp<o.maxhp*.4)&&S.F.length<3&&r<.8?'roller':r<.46?'knives':'fists';f.k.plan=q.plan;if(q.plan==='roller')f.k.roller=true;bump(f,'plan:'+q.plan)}
  if(q.t===112)ev(S,{e:'soon',i:f.i,x:f.x,y:f.y});
  glide(S,o,q);
  if(q.plan==='knives'){const far=len(o.x-f.x,o.y-f.y),d=norm(o.x-f.x,o.y-f.y);if(!q.st&&far<3.1){f.vx=-d[0]*5;f.vy=-d[1]*3}else if(!q.st&&far>4.6){f.vx=d[0]*6;f.vy=d[1]*5}else{q.st=true;f.vx=f.vy=0}
   D.TS.scrape(S,f,o,q);if(S.over||S.lull>0)return;f.tx=f.x+f.face*.7;f.ty=f.y-.4;if(q.t>70&&q.n%13===0)toss(S,f,o,q,2);if(q.kn.length>=KNIVES&&!q.mate){q.mate=true;ev(S,{e:'mate',i:f.i,x:f.x,y:f.y})}
   /* and then, because there is still time */
   if(q.mate&&q.t>120)beat(S,f,o,q);return}
  if(q.plan==='roller'&&q.t<Math.min(150,STOP(f)*.45)){if(!q.up){q.up=true;q.hits=q.hits||[];ev(S,{e:'rollercall',i:f.i,x:o.x,y:1});const b=q.ro=D.mk(S,'roller',clamp(o.x,S.L+1.9,S.R-1.9),-2.4);b.held=f.i;b.part=1;b.hang_=S.stop;b.owner=f.i}
   const b=q.ro,y=Math.min(1.55,o.y-3);b.y+=(Math.max(.2,y)-b.y)*.06;b.a=0;D.verts(b);const tx=b.x,ty=Math.max(f.r,b.y-1.85),l=len(tx-f.x,ty-f.y),d=norm(tx-f.x,ty-f.y),v=Math.min(14,l*7);f.vx=d[0]*v;f.vy=d[1]*v;f.tx=f.x+f.face*.4;f.ty=f.y+.2;return}
  beat(S,f,o,q)},
 wakes:(S,f,o,q)=>q.n>=SAY+46,limit:f=>STOP(f),land(S,f,o,h,q){release(S,f,o,q);land(S,f,o,h,false)},
 resume(S,f,o,q){const h=q.hits||[],kn=(q.kn||[]).length;f.k.stops++;f.vx=f.vy=0;f.think=10;bump(f,'stopped');ev(S,{e:'resume',i:f.i,x:f.x,y:f.y,n:h.length+kn,kn});release(S,f,o,q);land(S,f,o,h,q.plan!=='roller');
  if(q.ro&&!q.ro.dead){if(S.over||S.lull||o.out){q.ro.held=-1;q.ro.part=0}else begin(S,f,'roller',{b:q.ro})}},
 acts:{
  world:{start(S,f,a){f.cd.world=f.k.high?470:600;spend(f,24);a.steady=true;bump(f,'world');ev(S,{e:'worldcall',i:f.i,x:f.sx,y:f.sy})},
   step(S,f,a){f.hang=2;f.tx=f.x+f.face*.5;f.ty=f.y-.8;f.sk=240;if(a.t===CALL){if(S.clash||S.lull||S.over||S.erase||S.stop)return true;S.stop={i:f.i,t:STOP(f),n:0};f.act=null;ev(S,{e:'stop',i:f.i,x:f.sx,y:f.sy,s:STOP(f)/60});return true}return a.t>CALL+4}},
  /* straight down, with him on top of it */
  roller:{start(S,f,a){a.solid=true;a.ph=0;f.inv=20;ev(S,{e:'roller',i:f.i,x:a.b.x,y:a.b.y})},
   step(S,f,a){const b=a.b,o=D.foe(S,f);f.hang=3;f.inv=Math.max(f.inv,3);f.stun=0;if(b.dead)return true;
    if(a.ph===0){b.y+=.12+a.t*.028;const hit=!o.inv&&Math.abs(o.x-b.x)<1.75+o.r*.5&&b.y+.95>o.y-o.r&&b.y<o.y+.4;if(hit&&!a.pin){a.pin=true;o.lastBy=f.i;if(o.act)D.cancel(S,o);const w=.11*o.maxhp*f.pw;D.hurt(S,o,w,{extra:w,by:f.i,kind:'roller',obj:'roller',x:o.x,y:o.y-.6,dx:0,dy:1,force:1,stun:30,through:true});if(S.over||S.lull)return true}
     if(a.pin){o.y=Math.min(H-o.r,Math.max(o.y,b.y+1.5));o.x+=(clamp(o.x,b.x-1.2,b.x+1.2)-o.x)*.3;o.vx=o.vy=0;o.hang=3;o.stun=Math.max(o.stun,6)}
     const fl=H-(a.pin?1.75:.95);if(b.y>=fl){b.y=fl;a.ph=1;a.p=0;ev(S,{e:'rollerhit',i:f.i,x:b.x,y:H,pin:!!a.pin});if(a.pin){const w=.06*o.maxhp*f.pw;D.hurt(S,o,w,{extra:w,by:f.i,kind:'roller',obj:'roller',x:o.x,y:H-.4,dx:0,dy:1,force:1,stun:30,through:true});if(S.over||S.lull)return true}for(const q of S.obs)if(q!==b&&!q.fix&&!D.stat(q)){D.wake(q);q.vy-=5+S.rand()*4}}}
    else{a.p++;if(a.pin&&a.p<66){o.hang=3;o.vx=o.vy=0;o.stun=Math.max(o.stun,6);if(a.p%5===0){const w=.0085*o.maxhp*f.pw;D.hurt(S,o,w,{extra:w,by:f.i,kind:'roller',obj:'roller',x:b.x+(S.rand()-.5)*2,y:b.y,dx:0,dy:1,force:.3,through:true});ev(S,{e:'rollerpunch',i:f.i,x:b.x+(S.rand()-.5)*2.2,y:b.y-.7});if(S.over||S.lull)return true}}
     if(a.p>=(a.pin?70:14)){if(a.pin){const s=o.x<W/2?1:-1;D.hurt(S,o,24*f.pw,{extra:24*f.pw,by:f.i,kind:'finish',x:o.x,y:o.y,dx:s*.8,dy:-.5,stun:20,launch:14,force:1,through:true})}b.held=-1;b.part=0;b.owner=f.i;b.ownT=S.t;b.vy=-1.5;b.hang_=null;D.wake(b);D.confine(S,b);f.vy=-6;return true}}
    b.a=0;D.verts(b);f.x+=(b.x-f.x)*.35;f.y+=(Math.max(f.r,b.y-1.85)-f.y)*.5;f.vx=f.vy=0;f.tx=b.x+f.face*.7;f.ty=b.y-1.5;f.sk=900;return false},
   end(S,f,a){const b=a.b;if(b&&b.held===f.i){b.held=-1;b.part=0;b.hang_=null;D.wake(b);D.confine(S,b)}}},
  /* three at a time, underhand */
  knives:{start(S,f,a){f.cd.knives=230;spend(f,9);a.kn=0},step(S,f,a){const o=D.foe(S,f);f.hang=1;f.tx=f.x+f.face*.8;f.ty=f.y-.3;f.sk=600;if(a.t>=9&&a.t%4===1&&a.kn<(f.k.high?6:4)&&S.obs.length<40){a.kn++;const b=D.mk(S,'dknife',f.x+f.face*.7,f.y-.5+(a.kn%2)*.25),d=D.aim(S,f,b.x,b.y,o,17,1.2);b.a=D.atan(d[1],d[0]);D.launch(S,f,b,d[0],d[1],17);b.w=0;bump(f,'throws');ev(S,{e:'knife',i:f.i,x:b.x,y:b.y,fly:true})}return a.t>30}},
  /* fingers into the neck */
  drink:{start(S,f,a){f.cd.drink=560;spend(f,8);a.steady=true;a.got=0},step(S,f,a){const o=D.foe(S,f),d=norm(o.x-f.x,o.y-f.y);f.hang=2;if(a.t===7){if(gapTo(f,o)>1.5||o.inv>0||o.guard>0)return true;a.on=true;ev(S,{e:'drink',i:f.i,x:o.x,y:o.y-.6})}
    if(a.t<7&&gapTo(f,o)>.4){f.vx+=d[0]*.8;f.vy+=d[1]*.7}if(a.on){o.hang=3;o.vx=f.vx;o.vy=f.vy;if(o.act)D.cancel(S,o);if(a.t%7===0){const g=D.hurt(S,o,.012*o.maxhp,{by:f.i,kind:'drink',x:o.x-d[0]*.4,y:o.y-.5,dx:d[0],dy:d[1],force:.1,stun:9,through:true});f.hp=Math.min(f.maxhp,f.hp+g*1.5);a.got+=g;if(S.over||S.lull)return true}if(a.t>52){if(a.got>30)f.energy=Math.min(100,f.energy+20);o.vx=d[0]*8;o.vy=-3;return true}}return a.t>60}}},
 rules:[
  {id:'world',w(S,f,o){return ready(f,'world')&&f.energy>=26&&!S.clash&&!S.lull&&!S.stop&&!o.phantom&&o.inv<=0&&o.bound<=0&&gapTo(f,o)<15&&!(f.stun>0)?(threat(S,f)||o.act?5.6:4.4):0},do:(S,f)=>begin(S,f,'world')},
  /* the shortest stop there is: he was there, and now he is there */
  {id:'blink',reflex:1,p:.9,w(S,f,o){if(!ready(f,'blink')||f.energy<12||S.stop||S.clash||o.phantom)return 0;const t=threat(S,f),a=o.act;if(t&&t.d>14&&t.t<.3)return 5;return a&&(a.n==='punch'&&a.t>=a.w-3&&a.t<a.w+2&&gapTo(o,f)<(a.reach||2)+.4||a.n==='barrage'&&a.ph===0&&a.t>6&&gapTo(o,f)<o.reach+.8)?5.4:0},
   do(S,f,o){f.cd.blink=f.k.high?170:270;spend(f,10);const x0=f.x,y0=f.y,[x,y]=spot(S,f,o,f.x<o.x?-1:1);f.x=x;f.y=y;f.sx=x;f.sy=y-.5;f.vx=(o.x>x?1:-1)*2;f.vy=-1.5;f.inv=Math.max(f.inv,8);f.k.blink=20;f.think=1;f.face=o.x>x?1:-1;bump(f,'blink');ev(S,{e:'blink',i:f.i,x:x0,y:y0,x2:x,y2:y})}},
  {id:'drink',w(S,f,o){return ready(f,'drink')&&f.energy>10&&gapTo(f,o)<1.6&&o.inv<=0&&(o.stun>8||f.hp<f.maxhp*.6)?4+(o.stun>8?1.4:0):0},do:(S,f)=>begin(S,f,'drink')},
  {id:'knives',w(S,f,o){const g=gapTo(f,o);return ready(f,'knives')&&f.energy>14&&g>f.reach+.4&&S.obs.length<34?3.2:0},do:(S,f)=>begin(S,f,'knives')},
  /* one arm, straight through */
  {id:'ora',w(S,f,o){return ready(f,'ora')&&ready(f,'punch')&&f.energy>12&&gapTo(f,o)<f.reach+.35?(o.stun>4?5.2:2.9):0},do(S,f){f.cd.ora=190;begin(S,f,'punch',{kind:'ora',w:f.wind+3,dmg:58*f.pw,stun:18,launch:13,force:.9,cost:12,cdn:56})}}]});
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).theworld={faces:-1,cut:.42,face:[.69,.39,.22],calls:['The World','Knives'],kj:['世界','短刀'],frames:['slab','split','strip'],fist:['#e8b530','#8a5a12'],wear:'plate',aura:{c0:'rgba(255,205,60,.36)',c1:'rgba(110,24,140,.24)',f1:'#ffd23a',f2:'#9a3bd8',txt:['ゴ','ド','ゴ','ゴ'],col:'#ffd23a'},
 vox:{summon:'dsummon',near:'approach',world:'tstopv',resume:'tresumev',barrage:'dmuda',finish:'muda',ora:'muda',high:'dhigh',roller:'droller',late:'dlate',won:['wry','dlaugh'],shut:'dio',next:'dlaugh',kono:'dio'},
 hud(x,f,w,h,t){const A=DuelArt,cd=Math.max(0,f.cd.world||0),full=f.k.high?470:600,k=Math.max(0,1-cd/full),on=cd<=0&&f.energy>=26;x.save();x.translate(30,28);x.beginPath();x.arc(0,0,23,0,A.TAU);x.fillStyle=A.K;x.fill();x.beginPath();x.moveTo(0,0);x.arc(0,0,19,-Math.PI/2,-Math.PI/2+A.TAU*k);x.fillStyle=on?'#ffe14a':'#b3123f';x.fill();x.beginPath();x.arc(0,0,11,0,A.TAU);x.fillStyle='#fdf4e1';x.fill();x.strokeStyle=A.K;x.lineWidth=2.5;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(0,-8);x.moveTo(0,0);const a=on?-.4:t*2;x.lineTo(Math.cos(a)*6,Math.sin(a)*6);x.stroke();x.restore();
  DuelCap(x,on?'THE WORLD: READY':'THE WORLD '+Math.ceil(cd/69)+' S',62,17,on?'#ffe14a':'#fdf4e1',15);DuelCap(x,(f.k.high?'9 SECONDS':'5 SECONDS')+(f.k.roller?'':' · ROLLER READY'),62,38,f.k.high?'#ff5aa6':'#e8b530',13)},
 over(){},front(){},
 guard(x,k,t,c,hit){const A=DuelArt;for(let n=0;n<4;n++){x.save();x.rotate((n-1.5)*.42*k);x.translate(1.3+hit*.3+(n%2)*.16,0);x.rotate(-.5+n*.3);x.scale(.95,.95);const f=A.fist('theworld',['#e8b530','#8a5a12']);x.drawImage(f.c,-f.ox,-f.oy,f.w,f.h);x.restore()}}};
