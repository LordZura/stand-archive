/* ===== KING CRIMSON: sees what is coming, and takes the part it does not like out of time. What everybody did in there still happened. Nobody knows that it did ===== */
(D=>{
const{begin,ready,spend,bump,ev,gapTo,threat,len,norm,clamp}=D,H=D.H,W=D.W;
const LONG=f=>f.awake>0?600:360,SHORT=46;
/* from here on only one of them is really there; the rest do what they were always going to do, to somebody who is not */
function erase(S,f,n,short){const o=f.o;if(f.act)D.cancel(S,f);f.void=1;f.stun=f.bound=f.launched=0;f.hang=0;const p=f.k.ph=D.phantom(S,f);for(const q of S.U)if(q.side!==f.side&&q.o===f)q.o=p;f.k.n=n;f.k.short=short;f.k.from=[o.x,o.y];S.erase={i:f.i,t:0,n,short};f.k.seen++;bump(f,short?'skip':'erase');ev(S,{e:'erase',i:f.i,x:f.x,y:f.y,n,short})}
function back(S,f){const k=f.k,p=k.ph;f.void=0;k.ph=null;const sh=k.short,was=S.erase;S.erase=null;for(const q of S.U)if(q.o===p){q.o=f;if(!S.over){if(q.act)D.cancel(S,q);q.think=Math.max(q.think,sh?16:40);q.guard=0;q.tries={}}}f.inv=4;f.vx*=.2;f.vy*=.2;f.think=1;ev(S,{e:'erased',i:f.i,x:f.x,y:f.y,short:sh,n:was?was.n:0});
 if(S.over||S.lull||f.o.out)return;const o=f.o,d=norm(o.x-f.x,o.y-f.y);f.face=o.x>f.x?1:-1;if(!sh){f.cd.donut=0;begin(S,f,'donut',{sure:true})}else{f.cd.punch=0;if(gapTo(f,o)<f.reach+.3&&f.energy>8)begin(S,f,'punch',{kind:'ora',w:4,dmg:50*f.pw,stun:16,launch:9,force:.7,cost:6})}}
D.kit('kingcrimson',{id:'kingcrimson',temper:.28,skip:['barrage'],
 init(S,f){f.k={ph:null,seen:0,n:0,short:false,fore:null};f.cd.barrage=1e9;f.cd.erase=300;f.cd.skip=60},
 step(S,f,o){/* Epitaph: where they will be */const v=.75;f.k.fore=f.stun>0||o.phantom?null:{x:clamp(o.x+o.vx*v*.7,S.L+1,S.R-1),y:clamp(o.y+o.vy*v*.6+.5,1,H-1),f:o.face};f.cd.barrage=1e9},
 /* what he does while nobody else is really there */
 voided(S,f){const k=f.k,o=S.U.filter(q=>q.side!==f.side).sort((a,b)=>len(a.x-f.x,a.y-f.y)-len(b.x-f.x,b.y-f.y))[0]||f.o,n=f.void,left=k.n-n;D.drift(S,k.ph);k.ph.face=o.x>k.ph.x?1:-1;f.energy=Math.max(0,f.energy-(k.short?.06:.055));
  const s=o.face||1,tx=clamp(o.x-s*1.65,S.L+f.r,S.R-f.r),ty=clamp(o.y,f.r,H-f.r),l=len(tx-f.x,ty-f.y),d=norm(tx-f.x,ty-f.y);
  let v;if(k.short)v=Math.min(15,l*8);else if(left<70)v=Math.min(16,Math.max(l*9,0));else{/* no hurry at all */const far=len(o.x-f.x,o.y-f.y);v=far>3.4?3.4:far<2.2?-1.6:.5}
  f.vx+=((left<70||k.short?d[0]:norm(o.x-f.x,o.y-f.y)[0])*v-f.vx)*.16;f.vy+=((left<70||k.short?d[1]:norm(o.x-f.x,o.y-f.y)[1])*v-f.vy)*.16;f.vy-=S.uy*D.DT;f.x=clamp(f.x,S.L+f.r,S.R-f.r);f.y=clamp(f.y,f.r,H-f.r);f.hang=0;f.face=o.x>f.x?1:-1;f.tx=f.x-f.face*.9;f.ty=f.y-.6;f.sk=180;
  if(!k.short&&S.t%6===0)ev(S,{e:'trace',i:f.i,o:o.i,x:o.x,y:o.y,f:o.face});
  if(n>=k.n||S.over||f.energy<=0&&n>30)back(S,f)},
 mood:(S,f,o)=>(ready(f,'erase')?.2:0)+(f.energy<20?-.45:.1),
 leave(S,f){if(f.void)back(S,f);f.k.ph=null},
 awaken(S,f){f.cd.erase=0;f.cd.skip=0},
 acts:{
  /* through the middle, from behind */
  donut:{start(S,f,a){f.cd.donut=200;a.solid=true;a.w=a.sure?5:9;f.cd.punch=60;spend(f,a.sure?0:14);ev(S,{e:'wind',i:f.i,kind:'ora',w:a.w})},
   step(S,f,a){const o=D.foe(S,f),d=norm(o.x-f.x,o.y-f.y);f.hang=2;if(a.t<a.w){f.tx=f.x-d[0]*.9;f.ty=f.y-d[1]*.8-.2;f.sk=400;if(a.sure&&gapTo(f,o)>1){f.x+=d[0]*.12;f.y+=d[1]*.12}}
    else{f.tx=f.x+d[0]*Math.min(1.9,gapTo(f,o)+.7);f.ty=f.y+d[1]*Math.min(1.9,gapTo(f,o)+.7);f.sk=2200}
    if(a.t===a.w){ev(S,{e:'swing',i:f.i,kind:'donut',x:f.sx,y:f.sy,dx:d[0],dy:d[1]});if(gapTo(f,o)>(a.sure?2.6:f.reach+.4)||o.inv>0&&!a.sure){ev(S,{e:'whiff',i:f.i,x:f.sx,y:f.sy});return true}if(o.act)D.cancel(S,o);if(a.sure)o.inv=0;o.lastBy=f.i;const w=(a.sure?.27:.1)*o.maxhp*f.pw;a.in=D.hurt(S,o,40*f.pw+w,{extra:w,by:f.i,kind:'donut',x:o.x,y:o.y,dx:d[0],dy:d[1]-.05,stun:a.sure?46:18,force:1,through:true})>0;if(S.over||S.lull)return true;if(!a.in)return true;bump(f,'donut')}
    if(a.in&&a.t<a.w+30&&a.sure){o.hang=3;o.vx=o.vy=0;o.stun=Math.max(o.stun,6)}
    if(a.t>=a.w+(a.sure&&a.in?31:12)){if(a.in&&a.sure){o.vx=d[0]*9;o.vy=-4;o.launched=30}return true}return false}}},
 rules:[
  {id:'erase',w(S,f,o){return ready(f,'erase')&&f.energy>=36&&!S.clash&&!S.lull&&!S.stop&&!S.erase&&!o.phantom&&f.stun<=0?4.8+(o.act?1:0):0},do(S,f){f.cd.erase=f.awake>0?330:500;spend(f,16);erase(S,f,LONG(f),false)}},
  /* it has already been seen to land. So that second never happens */
  {id:'skip',reflex:1,p:1,w(S,f,o){if(!ready(f,'skip')||f.energy<10||S.clash||S.lull||S.stop||S.erase||o.phantom)return 0;const t=threat(S,f),a=o.act;if(t&&t.t<.3&&t.d>7)return 7;if(!a)return 0;const g=gapTo(o,f);
    if(a.n==='punch'&&a.t>=a.w-4&&a.t<a.w+2&&g<(a.reach||o.reach)+.6)return 7;if(a.n==='barrage'&&a.ph===0&&g<o.reach+1.2)return 7;if(/^(world|press|pound|revolve|donut)$/.test(a.n)&&a.t>2)return 8;return o.k.orbs&&o.k.orbs.some(q=>q.job&&/^(strike|pincer)$/.test(q.job.n)&&len(q.x-f.x,q.y-f.y)<1.7)?5:0},do(S,f){f.cd.skip=f.awake>0?70:130;spend(f,8);erase(S,f,SHORT,true)}},
  {id:'donut',w(S,f,o){return ready(f,'donut')&&ready(f,'punch')&&f.energy>16&&gapTo(f,o)<f.reach+.2&&(o.stun>6||o.bound>0)?5.4:0},do:(S,f)=>begin(S,f,'donut')},
  /* the edge of the hand */
  {id:'chop',w(S,f,o){return ready(f,'chop')&&ready(f,'punch')&&f.energy>10&&gapTo(f,o)<f.reach+.4?3.6:0},do(S,f){f.cd.chop=110;begin(S,f,'punch',{kind:'ora',w:f.wind+2,dmg:54*f.pw,stun:17,launch:10,force:.8,cost:9,cdn:50})}}]});
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).kingcrimson={faces:1,cut:.34,face:[.41,.16,.17],calls:['King Crimson','Epitaph'],kj:['消飛','墓碑銘'],frames:['slab','split','strip'],fist:['#d92a4c','#c9ccd8'],wear:'plate',
 vox:{summon:'kcking',near:'kcnear',erase:'kcking',erased:'kcback',won:'kcdia',next:'kcdia',shut:'kcdia'},
 hud(x,f,w,h,t){const A=DuelArt,cd=Math.max(0,f.cd.erase||0),on=cd<=0&&f.energy>=36,k=f.k;x.save();x.translate(30,28);x.rotate(Math.PI/4);x.fillStyle=A.K;x.fillRect(-18,-18,36,36);x.fillStyle=f.void?'#fff':on?'#ff2e58':'#5a2a3d';x.fillRect(-14,-14,28,28);x.strokeStyle='#fdf4e1';x.lineWidth=2;for(const q of[-7,0,7]){x.beginPath();x.moveTo(q,-14);x.lineTo(q,14);x.moveTo(-14,q);x.lineTo(14,q);x.stroke()}x.restore();
  DuelCap(x,f.void?'NOBODY WILL REMEMBER':on?'KING CRIMSON: READY':'KING CRIMSON '+(cd>0?Math.ceil(cd/50)+' S':'TIRED'),60,17,on||f.void?'#ff5aa6':'#fdf4e1',15);DuelCap(x,f.energy<10?'EPITAPH: BLIND':'EPITAPH: WATCHING',60,38,f.energy<10?'#8d7ba6':'#c79bff',13)},
 over(){},
 /* Epitaph: a faint outline of where they are about to be */
 world(x,f,t,S){const A=DuelArt,q=f.k.fore;if(!q||f.void||S.over||f.energy<10)return;x.save();x.translate(q.x,q.y);x.globalAlpha=.34+.12*Math.sin(t*9);x.strokeStyle='#ff5aa6';x.lineWidth=.06;x.setLineDash([.2,.14]);x.lineDashOffset=-t*.8;x.beginPath();x.arc(0,0,.95,0,A.TAU);x.stroke();x.setLineDash([]);x.lineWidth=.035;for(const s of[-1,1]){x.beginPath();x.moveTo(s*.6,0);x.lineTo(s*.25,0);x.moveTo(0,s*.6);x.lineTo(0,s*.25);x.stroke()}x.restore()},
 front(){},
 guard(x,k,t,c,hit){const A=DuelArt;for(let n=-1;n<2;n++){x.save();x.rotate(n*.5*k);x.translate(1.4+hit*.4,0);A.poly2(x,[[-.2,-.52],[.18,-.6],[.34,0],[.18,.6],[-.2,.52]]);A.fs(x,'#d92a4c',.08);x.strokeStyle='#f1e8dc';x.lineWidth=.07;x.beginPath();x.moveTo(-.16,-.4);x.lineTo(.24,.4);x.moveTo(.2,-.44);x.lineTo(-.14,.4);x.stroke();x.restore()}}};
