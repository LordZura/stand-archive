/* ===== KILLER QUEEN: whatever it touches is a bomb, until he presses. And, from the left hand, one that looks for warmth. Before the arrow: nothing is ever undone ===== */
(D=>{
const{begin,ready,spend,bump,ev,gapTo,threat,len,norm,clamp,check}=D,H=D.H,W=D.W;
const find=(S,k)=>k.bomb&&k.bomb.kind==='thing'?S.obs.find(b=>b.id===k.bomb.id&&!b.dead):null;
const prime=(S,f,o)=>{f.k.bomb={kind:'foe',o:o.i,at:S.t};bump(f,'primed');ev(S,{e:'primed',i:f.i,o:o.i,x:o.x,y:o.y})};
/* a thing that has been touched. Set off by him, or by whoever touches it next */
const charge=(S,f,b,how)=>{f.k.bomb={kind:'thing',id:b.id,how,at:S.t};b.kq=f.i;bump(f,'bombs');ev(S,{e:'charged',i:f.i,x:b.x,y:b.y,type:b.type,how})};
/* the thing goes with it: not a splinter left */
function burst(S,f,b,why){f.k.bomb=null;b.dead=true;b.hp=0;bump(f,'burst:'+why);ev(S,{e:'kqboom',i:f.i,x:b.x,y:b.y,r:b.br,why});D.blast(S,b.x,b.y,2.3+Math.min(.8,b.br*.4),104*f.pw*(f.awake>0?f.awakeK:1),f.i,{obj:b.type})}
const who=(S,f)=>{const k=f.k;return k.bomb&&k.bomb.kind==='foe'?S.F[k.bomb.o]:null};
/* ---------- the second bomb ---------- */
function heart(S,f,o){const k=f.k,s=k.sha;if(!s)return;s.t--;if(s.cd>0)s.cd--;if(s.knock>0)s.knock--;
 /* the warmest thing there is */
 let best=null;const see=(x,y,h,w,q)=>{const v=h*10-len(x-s.x,y-s.y)*.35;if(!best||v>best.v)best={v,x,y,w,q}};
 for(const q of D.foes(S,f))if(!q.out)see(q.x,q.y,.62+(q.awake>0?.2:0)+(q.stun>0?0:.04)-(q.chill>0?.5:0),'foe',q);
 for(const b of S.obs)if(!b.dead&&b.heat>.5&&b.held<0)see(b.x,b.y,b.heat,'thing',b);const F=S.flame;if(F&&F.h>.4)see(F.x,F.y-.4,.9,'fire',null);
 s.goal=best&&best.w;if(best&&s.knock<=0){const dx=best.x-s.x,dy=best.y-s.y,v=7.2*Math.sign(dx);s.vx+=(v-s.vx)*.09;s.face=dx>0?1:-1;if(s.y>H-.6&&dy<-1.1&&Math.abs(dx)<2.6&&S.t%24===0){s.vy=-Math.min(12.5,5+Math.sqrt(-dy)*4.2);s.vx=dx*1.1}}
 s.vy+=D.G*D.DT;s.x+=s.vx*D.DT;s.y+=s.vy*D.DT;s.roll+=s.vx*D.DT*2;if(s.x<S.L+.5){s.x=S.L+.5;s.vx=Math.abs(s.vx)}if(s.x>S.R-.5){s.x=S.R-.5;s.vx=-Math.abs(s.vx)}if(s.y>H-.45){s.y=H-.45;if(s.vy>0)s.vy=s.vy>4?-s.vy*.25:0}if(s.y<.5){s.y=.5;s.vy=Math.abs(s.vy)}
 if(s.cd<=0&&best){const q=best.q,R=best.w==='foe'?q.r+.55:best.w==='thing'?q.br+.6:.9;if(len(best.x-s.x,best.y-s.y)<R&&!(best.w==='foe'&&q.inv>6)){s.cd=96;s.vx=-s.face*5;s.vy=-5;bump(f,'sha');ev(S,{e:'shaboom',i:f.i,x:s.x,y:s.y});if(best.w==='thing')D.harm(S,q,400,f.i,q.x,q.y,0,0);D.blast(S,s.x,s.y,2,66*f.pw,f.i,{safe:true,obj:'sha'})}}
 if(S.t%70===0)ev(S,{e:'look',i:f.i,x:s.x,y:s.y});
 if(s.t<=0&&s.cd<=0||S.over){k.sha=null;f.cd.sha=600;ev(S,{e:'shaback',i:f.i,x:s.x,y:s.y})}}
D.kit('killerqueen',{id:'killerqueen',temper:-.12,
 init(S,f){f.k={bomb:null,sha:null,thumb:0};f.cd.sha=360;f.cd.bombthrow=100;f.cd.touch=260},
 step(S,f,o){const k=f.k;if(k.bomb&&k.bomb.kind==='thing'&&!find(S,k)){k.bomb=null}if(k.bomb&&k.bomb.kind==='foe'){const q=who(S,f);if(!q||q.out||q.hp<=0)k.bomb=null}if(k.thumb>0)k.thumb--;heart(S,f,o)},
 /* whoever touches it */
 after(S,f,o){const k=f.k,b=find(S,k);if(!b||b.held>=0||S.over||S.t-k.bomb.at<14||k.bomb.how!=='contact')return;for(const q of D.foes(S,f))if(!q.inv&&!q.void&&len(q.x-b.x,q.y-b.y)<q.r+b.br+.12){burst(S,f,b,'contact');return}
  if(b.fly>0&&S.t-k.bomb.at>150&&len(b.vx,b.vy)<2)k.bomb.how='switch'},
 mood:(S,f,o)=>f.k.bomb&&f.k.bomb.kind==='foe'?-.75:f.k.sha?-.35:ready(f,'touch')&&(o.stun>0||o.energy<25)?.5:-.1,
 /* nothing breaks it. It can only be thrown aside */
 dent(S,f,by,x,y,r,p){const s=f.k.sha;if(!s||len(s.x-x,s.y-y)>r+.6)return;const d=norm(s.x-x,s.y-y);s.vx=d[0]*9;s.vy=d[1]*6-4;s.knock=26;s.cd=Math.max(s.cd,20);ev(S,{e:'shaknock',i:f.i,x:s.x,y:s.y})},
 leave(S,f,soft){f.k.sha=null;if(!soft)f.k.bomb=null},shift(f,dx){if(f.k.sha)f.k.sha.x+=dx},
 awaken(S,f){f.cd.sha=0;f.cd.touch=0},
 acts:{
  /* the thumb goes down */
  press:{start(S,f,a){f.cd.press=40;a.steady=true;f.k.thumb=30;ev(S,{e:'thumb',i:f.i,x:f.sx,y:f.sy})},
   step(S,f,a){f.hang=2;f.tx=f.x-f.face*.4;f.ty=f.y-.9;f.sk=300;const k=f.k;if(!k.bomb)return true;if(a.t===19){ev(S,{e:'click!',i:f.i,x:f.sx,y:f.sy})}
    if(a.t===25){const q=who(S,f),b=find(S,k);if(b)burst(S,f,b,'switch');else if(q&&!q.void&&!q.out){k.bomb=null;bump(f,'erased');ev(S,{e:'kqboom',i:f.i,x:q.x,y:q.y,r:1,why:'foe',o:q.i});q.inv=0;q.lastBy=f.i;const all=q.maxhp*1.2;D.hurt(S,q,all,{extra:all,by:f.i,kind:'bomb',obj:'self',x:q.x,y:q.y,dx:q.x>f.x?.6:-.6,dy:-.5,force:1,stun:40,launch:16,through:true})}return true}
    return a.t>30}},
  bombthrow:{start(S,f,a){f.cd.bombthrow=210;f.cd.throw=90;spend(f,10);const b=a.b;b.held=f.i;b.sleep=false;if(b.rope)D.cut(S,b,f.i);b.stuck=0;a.hx=b.x;a.hy=b.y;ev(S,{e:'grab',i:f.i,x:b.x,y:b.y,type:b.type})},
   step(S,f,a){const b=a.b,o=D.foe(S,f);if(b.dead||b.held!==f.i)return true;const k=Math.min(1,a.t/10),hx=f.x+f.face*.2,hy=f.y-1.3;b.x=a.hx+(hx-a.hx)*k;b.y=a.hy+(hy-a.hy)*k;D.verts(b);f.tx=b.x-f.face*.4;f.ty=b.y+.3;f.sk=700;if(a.t===12)charge(S,f,b,'contact');
    if(a.t===20){const sp=D.throwSpeed(f,b),d=D.aim(S,f,b.x,b.y,o,sp);D.confine(S,b);D.launch(S,f,b,d[0],d[1],sp);bump(f,'throws');ev(S,{e:'throw',i:f.i,x:b.x,y:b.y,type:b.type,dx:d[0],dy:d[1],v:sp,m:b.m})}return a.t>30},
   end(S,f,a){if(a.b.held===f.i){a.b.held=-1;D.verts(a.b)}}},
  sha:{start(S,f,a){f.cd.sha=1e6;spend(f,16);a.steady=true;ev(S,{e:'sha',i:f.i,x:f.sx,y:f.sy})},step(S,f,a){f.hang=2;f.tx=f.x+f.face*.8;f.ty=f.y-.2;f.sk=400;if(a.t===16){f.k.sha={x:f.x+f.face*.8,y:f.y,vx:f.face*6,vy:-3,t:f.awake>0?900:660,cd:24,knock:0,face:f.face,roll:0}}return a.t>26}}},
 rules:[
  {id:'press',w(S,f,o){const k=f.k;if(!k.bomb||!ready(f,'press')||S.erase&&S.erase.i!==f.i)return 0;const q=who(S,f);if(q)return 9;const b=find(S,k);if(!b||b.held>=0||S.t-k.bomb.at<20)return 0;if(len(b.x-f.x,b.y-f.y)<3)return 0;return D.foes(S,f).some(z=>len(b.x-z.x,b.y-z.y)<2)?7:0},do:(S,f)=>begin(S,f,'press')},
  /* the hand on the person, not on what stands in front of them */
  {id:'touch',w(S,f,o){return ready(f,'touch')&&ready(f,'punch')&&f.energy>8&&!who(S,f)&&gapTo(f,o)<f.reach+.3&&!o.phantom&&(o.front<.6||o.stun>0||o.bound>0||o.act)?4.6+(o.stun>4?2:0):0},do(S,f){f.cd.touch=240;begin(S,f,'punch',{kind:'touch',dmg:20*f.pw,stun:12,cost:8,w:Math.max(5,f.wind-2),force:.4,hit(S,f,o,h){if(h>0&&!S.over&&!o.out&&h>a_(f)*.62)prime(S,f,o)}})}},
  {id:'bombthrow',w(S,f,o){if(!ready(f,'bombthrow')||f.energy<14||f.k.bomb||D.dist(f,o)<3)return 0;f._b=D.pickThrow(S,f,o);return f._b?3.8:0},do:(S,f)=>begin(S,f,'bombthrow',{b:f._b.b})},
  /* something lying where they are about to be */
  {id:'trap',w(S,f,o){if(!ready(f,'trap')||f.energy<10||f.k.bomb)return 0;let g=null;for(const b of S.obs){if(b.dead||b.fix||b.held>=0||b.rope||len(b.x-f.x,b.y-f.y)>f.reach+1.2)continue;const l=len(b.x-o.x,b.y-o.y);if(l>2&&l<6.5&&(!g||l<g.l))g={b,l}}f._t2=g;return g?2.4:0},do(S,f){const b=f._t2.b;f.cd.trap=300;spend(f,6);f.sx=b.x-f.face*.4;f.sy=b.y-.4;f.think=12;charge(S,f,b,'contact')}},
  {id:'sha',w(S,f,o){return ready(f,'sha')&&!f.k.sha&&f.energy>22&&!S.clash&&gapTo(f,o)>1.4?3.6+(f.hp<f.maxhp*.6?1.2:0):0},do:(S,f)=>begin(S,f,'sha')}]});
/* how hard a touch that lands cleanly is */
const a_=f=>20*f.pw*(f.awake>0?f.awakeK:1)*f.dealK;
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).killerqueen={faces:-1,cut:.1,face:[.65,.23,.24],calls:['Killer Queen','Sheer Heart Attack'],kj:['爆弾','熱源'],frames:['slab','split','strip'],fist:['#e8d4dc','#b08aa6'],wear:'flesh',
 vox:{summon:'kqsummon',near:'kqname',primed:'kqtouch',sha:'kqsha',look:'kqlook',won:'kira',press:'kqclick',next:'kira',shut:'kqask'},
 hud(x,f,w,h,t){const A=DuelArt,k=f.k,b=k.bomb;x.save();x.translate(28,26);x.beginPath();x.arc(0,2,16,0,A.TAU);x.fillStyle=A.K;x.fill();x.beginPath();x.arc(0,2,12,0,A.TAU);x.fillStyle=b?(Math.floor(t*6)%2?'#ff2e58':'#ff9d2e'):'#6b5a7c';x.fill();x.fillStyle=A.K;x.fillRect(-4,-17,8,6);x.restore();
  DuelCap(x,b?(b.kind==='foe'?'THEY ARE THE BOMB':'SOMETHING IS A BOMB'):'NOTHING PRIMED',56,17,b?(b.kind==='foe'?'#ff2e58':'#ff9d2e'):'#fdf4e1',15);DuelCap(x,k.sha?'SHEER HEART ATTACK: OUT '+Math.ceil(k.sha.t/60):f.cd.sha>1e5?'...':f.cd.sha>0?'SHEER HEART ATTACK '+Math.ceil(f.cd.sha/60):'SHEER HEART ATTACK: READY',56,38,k.sha?'#ff9d2e':'#c79bff',13)},
 over(){},
 /* a bomb, for anybody who could see it, and a small tank with a skull on it */
 world(x,f,t,S){const A=DuelArt,K=A.K,k=f.k,b=k.bomb;
  if(b){const q=b.kind==='foe'?S.F[b.o]:S.obs.find(z=>z.id===b.id);if(q){const r=(q.br||1.05)+.25,n=Math.sin(t*12)*.5+.5;x.save();x.translate(q.x,q.y);x.globalAlpha=.35+.4*n;const g=x.createRadialGradient(0,0,r*.3,0,0,r*1.25);g.addColorStop(0,'rgba(255,60,40,.1)');g.addColorStop(.75,'rgba(255,90,40,.55)');g.addColorStop(1,'rgba(255,90,40,0)');x.fillStyle=g;x.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6);x.globalAlpha=1;x.strokeStyle='#ff5a3a';x.lineWidth=.07;for(let i=0;i<4;i++){x.beginPath();x.arc(0,0,r,i*A.TAU/4+t*2,i*A.TAU/4+t*2+.8);x.stroke()}x.restore()}}
  const s=k.sha;if(s)DuelLook.killerqueen.tank(x,s,t)},
 tank(x,s,t){const A=DuelArt,K=A.K;x.save();x.translate(s.x,s.y);x.scale(s.face,1);x.rotate(s.vy*.02);
   x.fillStyle=K;x.beginPath();x.roundRect(-.62,.02,1.24,.46,.22);x.fill();x.fillStyle='#3a2f4d';x.beginPath();x.roundRect(-.55,.08,1.1,.34,.17);x.fill();for(let i=0;i<5;i++){const q=((i*.24+s.roll*.3)%1.2+1.2)%1.2-.6;x.fillStyle='#8d7ba6';x.fillRect(q-.04,.06,.07,.38)}
   for(const q of[-.36,0,.36]){x.beginPath();x.arc(q,.25,.11,0,A.TAU);x.fillStyle='#6b5a7c';x.fill();x.lineWidth=.03;x.strokeStyle=K;x.stroke()}
   x.beginPath();x.moveTo(-.5,.06);x.quadraticCurveTo(-.56,-.5,-.02,-.54);x.quadraticCurveTo(.5,-.5,.56,-.05);x.lineTo(.5,.08);x.closePath();x.fillStyle='#4a6fae';x.fill();x.lineWidth=.07;x.strokeStyle=K;x.stroke();x.beginPath();x.moveTo(-.38,-.1);x.quadraticCurveTo(-.36,-.4,-.02,-.45);x.lineTo(-.02,-.36);x.quadraticCurveTo(-.26,-.32,-.28,-.08);x.fillStyle='#8fb0e0';x.fill();
   x.save();x.translate(.36,-.14);x.beginPath();x.ellipse(0,0,.24,.26,0,0,A.TAU);x.fillStyle='#f4ecd8';x.fill();x.lineWidth=.05;x.stroke();x.fillStyle=K;x.beginPath();x.ellipse(-.07,-.04,.07,.085,0,0,A.TAU);x.ellipse(.11,-.04,.07,.085,0,0,A.TAU);x.fill();x.fillStyle='#ff3a2a';x.beginPath();x.arc(-.06,-.04,.028,0,A.TAU);x.arc(.11,-.04,.028,0,A.TAU);x.fill();x.fillStyle=K;x.fillRect(-.09,.12,.2,.035);for(let i=0;i<4;i++)x.fillRect(-.085+i*.055,.1,.018,.09);x.restore();
   x.strokeStyle=K;x.lineWidth=.06;x.beginPath();x.moveTo(-.18,-.5);x.lineTo(-.3,-.74);x.stroke();x.beginPath();x.arc(-.31,-.78,.06,0,A.TAU);x.fillStyle=Math.floor(t*6)%2?'#ff3a2a':'#ffe14a';x.fill();x.restore()},
 /* the thumb */
 front(x,f,X,Y,t){const A=DuelArt,a=f.act;if(!(a&&a.n==='press'))return;const k=Math.min(1,a.t/10),d=a.t>18?1:0;x.save();x.translate(f.x-f.face*.9,f.y-1.5);x.scale(f.face*(.8+.4*k),.8+.4*k);x.lineJoin='round';x.beginPath();x.moveTo(-.3,.42);x.lineTo(-.34,-.1);x.lineTo(-.2,-.26);x.lineTo(.3,-.24);x.lineTo(.38,.05);x.lineTo(.34,.42);x.closePath();x.fillStyle='#e8d4dc';x.fill();x.lineWidth=.07;x.strokeStyle=A.K;x.stroke();for(const q of[-.06,.08,.22]){x.beginPath();x.moveTo(.06,q);x.lineTo(.36,q);x.lineWidth=.03;x.stroke()}x.beginPath();x.moveTo(-.22,-.24);x.lineTo(-.16,-.62+d*.3);x.lineTo(.06,-.64+d*.3);x.lineTo(.12,-.24);x.closePath();x.fillStyle='#f4e6ec';x.fill();x.lineWidth=.07;x.stroke();if(d){x.strokeStyle='#ffe14a';x.lineWidth=.06;for(let i=0;i<6;i++){const q=i/6*A.TAU;x.beginPath();x.moveTo(-.04+Math.cos(q)*.3,-.5+Math.sin(q)*.3);x.lineTo(-.04+Math.cos(q)*.55,-.5+Math.sin(q)*.55);x.stroke()}}x.restore()}};
