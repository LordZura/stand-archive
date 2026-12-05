/* ===== PARALLAX: nothing has to arrive where it was going ===== */
(D=>{
const{begin,ready,spend,bump,check,ev,gapTo,threat,len,norm,turn}=D;
const R=5,RR=1.12,DIV=1.75,LIFE=300,HAND=.36,FIT=b=>Math.max(.5,Math.min(1.22,b*1.3+.3));
/* can it read this fist in time? precision and wits against the other's speed and power */
function odds(S,f,o,hard=1){const k=.34+.95*(f.acc-.76)+.5*(f.smart-.64)+.55*(f.spd-o.spd)+.22*(D.melee(S,f)/D.melee(S,o)-1)+.1*f.front+(f.awake>0?.1:0);return D.clamp(k*hard,.04,.8)}
const tired=f=>f.energy<3||f.bound>0;
function turned(S,f,o,x,y,dmg,info){const d=norm(o.x-f.x,o.y-f.y);spend(f,info.cost||2.4);bump(f,'refract');bump(f,'refract:fist');bump(f,'ring');ev(S,{e:'mini',i:f.i,x,y,dx:d[0],dy:d[1],big:!!info.big});o.lastBy=f.i;const was=o.calm;if(!info.big)o.calm=Math.max(o.calm,1);D.hurt(S,o,dmg*(o.awake>0?o.awakeK:1),{dk:o.dealK,by:f.i,kind:'ownfist',x:o.x-d[0]*.6,y:o.y-d[1]*.6,dx:d[0],dy:d[1],stun:info.stun||0,launch:info.launch||0,force:info.force||.2});if(!info.big)o.calm=was;return true}
/* a ring on the line the thing is travelling, turned so that what leaves heads the given way */
function ring(S,f,x,y,ix,iy,ex,ey,why,size){const k=f.k;if(k.rings.length>=3)return null;const d=len(x-f.sx,y-f.sy);if(d>R){x=f.sx+(x-f.sx)*R/d*.999;y=f.sy+(y-f.sy)*R/d*.999}
 const e=turn(ex,ey,(S.rand()+S.rand()-1)*f.err*.8);let nx=ix+e[0],ny=iy+e[1];if(nx*nx+ny*ny<.25){nx=ix;ny=iy}const n=norm(nx,ny);
 /* one of the three that are really there */const r={cz:f.cz||null,id:++S.nid,n:[0,1,2].find(q=>!k.rings.some(z=>z.n===q)),x,y,nx:n[0],ny:n[1],ex:e[0],ey:e[1],t:LIFE,r:size||RR,why,born:S.t};k.rings.push(r);spend(f,9);bump(f,'ring');bump(f,'ring:'+why);
 check(S,k.rings.length<=3,'four planes');check(S,len(x-f.sx,y-f.sy)<=R+.01,'plane past 5 m');ev(S,{e:'ring',i:f.i,x,y,nx:n[0],ny:n[1],ex:e[0],ey:e[1],why});return r}
const pop=(S,f,r,why)=>{f.k.rings=f.k.rings.filter(q=>q!==r);ev(S,{e:'ringEnd',i:f.i,x:r.x,y:r.y,why})};
/* where to send it: at the other one, if it can get there */
function toward(S,f,x,y,o,sp){const t=len(o.x-x,o.y-y)/Math.max(5,sp);const d=norm(o.x+o.vx*t*.7-x,o.y+o.vy*t*.7-y-.5*D.G*t*t);return d}
/* two sides. In through the front: it leaves the way the ring was set, just as fast. In through the back: it carries on the way it was going, twice as fast */
const BOOST=2,STRAIN=[50,180]; // what four and eight times as fast does to the arm and the body behind it
function cross(S,f,r,b,x0,y0,x1,y1,size,mover){
 const s0=(x0-r.x)*r.nx+(y0-r.y)*r.ny,s1=(x1-r.x)*r.nx+(y1-r.y)*r.ny;if(s0*s1>0||s0===s1)return;const t=s0/(s0-s1),px=x0+(x1-x0)*t,py=y0+(y1-y0)*t,off=Math.abs((px-r.x)*-r.ny+(py-r.y)*r.nx);
 if(off>r.r)return;const v0=len(b.vx,b.vy);if(v0<1.2)return; // it has to be moving
 if(off+size*.55>Math.max(r.r,size*.8)*1.12){ev(S,{e:'rim',i:f.i,x:px,y:py});bump(f,'rim');return}
 if(S.rand()<Math.max(0,size/Math.max(RR,r.r)-.42)*.85){ev(S,{e:'tooBig',i:f.i,x:px,y:py});bump(f,'tooBig');pop(S,f,r,'strain');return}
 const back=s0>0;if(back){const d=norm(b.vx,b.vy);b.vx*=BOOST;b.vy*=BOOST;b.x=px+d[0]*.05;b.y=py+d[1]*.05}
 else{b.vx=r.ex*v0;b.vy=r.ey*v0;b.x=px+r.ex*.05;b.y=py+r.ey*.05;check(S,Math.abs(len(b.vx,b.vy)-v0)<1e-6*Math.max(1,v0),'refraction changed speed')}
 if(mover==='thing'){D.verts(b);b.owner=f.i;b.ownT=S.t-6;b.fly=0;b.refr=S.t}
 else{b.hang=0;b.refr=S.t;if(f.cz&&b!==f){b.flung={cz:f.cz,t:S.t};b.lastBy=f.i}}
 bump(f,'refract');bump(f,'refract:'+mover);if(back)bump(f,'boost');const go=back?norm(b.vx,b.vy):[r.ex,r.ey];ev(S,{e:'refract',i:f.i,x:px,y:py,ex:go[0],ey:go[1],nx:r.nx,ny:r.ny,what:mover==='thing'?b.type:mover,v:v0,back});pop(S,f,r,'used')}
D.kit('parallax',{id:'parallax',temper:.05,
 init(S,f){f.k={rings:[],line:null,px:new Map(),lost:0}},
 step(S,f,o){const k=f.k;if(k.strain&&S.t>=k.strain.t){const q=k.strain;k.strain=null;D.hurt(S,f,q.d,{by:-1,kind:'strain',x:f.x,y:f.y,dx:-q.dx,dy:-q.dy,force:.3,through:true});bump(f,'strain')}for(const r of[...k.rings]){r.t--;check(S,r.t>=0,'plane age');if(r.t<=0)pop(S,f,r,'time');/* a hand ring stays at the hand */else if(r.why==='fist'){if(r.ox==null){r.ox=r.x-f.x;r.oy=r.y-f.y}r.x=f.x+r.ox;r.y=f.y+r.oy}}
  /* Afterline: one moving subject at a time, and only while it really moves */
  const L=k.line;if(L){const b=L.foe?o:S.obs.find(q=>q.id===L.id),v=b?len(b.vx,b.vy):0;if(!b||b.dead||b.held>=0||v<1.5||--L.t<=0){k.line=null;k.lost=20;ev(S,{e:'lineEnd',i:f.i})}
   else{const n=norm(b.vx,b.vy),c=n[0]*L.dx+n[1]*L.dy;if(c<.62){L.sure=0;k.lost=12;ev(S,{e:'lineLost',i:f.i,x:b.x,y:b.y});bump(f,'lineLost')}else L.sure=Math.min(1,L.sure+.06);L.dx=n[0];L.dy=n[1];L.x=b.x;L.y=b.y;L.v=v}}
  if(k.lost>0)k.lost--;
  if(!k.line&&k.lost<=0&&!S.over&&f.stun<=0){const t=threat(S,f);if(t)k.line={id:t.b.id,foe:false,x:t.b.x,y:t.b.y,dx:t.b.vx/t.v,dy:t.b.vy/t.v,v:t.v,t:120,sure:.4};
   else if(len(o.vx,o.vy)>4){const n=norm(o.vx,o.vy);k.line={foe:true,id:-1,x:o.x,y:o.y,dx:n[0],dy:n[1],v:len(o.vx,o.vy),t:90,sure:.1}}
   if(k.line){bump(f,'line');ev(S,{e:'line',i:f.i,foe:k.line.foe})}}
  else if(k.line&&k.line.foe){const t=threat(S,f);if(t)k.line={id:t.b.id,foe:false,x:t.b.x,y:t.b.y,dx:t.b.vx/t.v,dy:t.b.vy/t.v,v:t.v,t:120,sure:.4}}},
 /* after everything has moved: what went through a ring? */
 after(S,f,o){const k=f.k;if(k.rings.length){for(const r of[...k.rings]){if(!k.rings.includes(r))continue;
   for(const b of S.obs){if(b.dead||b.fix||b.held>=0||b.stuck>0||b.sleep||b.rope)continue;const p=k.px.get(b.id);if(p&&k.rings.includes(r))D.under(S,r.cz,()=>cross(S,f,r,b,p[0],p[1],b.x,b.y,b.br,'thing'))}
   if(r.r>.95)for(const q of S.U){if(q.out||!k.rings.includes(r)||(q.act&&q.act.n==='clash'))continue;const p=k.px.get('u'+q.i);if(p)D.under(S,r.cz,()=>cross(S,f,r,q,p[0],p[1],q.x,q.y,q.r,q===f?'self':q.side===f.side?'friend':'foe'))}}}
  k.px.clear();if(k.rings.length||k.line){for(const b of S.obs)if(!b.sleep)k.px.set(b.id,[b.x,b.y]);for(const q of S.U)k.px.set('u'+q.i,[q.x,q.y])}},
 /* a single punch can be sent back out of the ring */
 parry(S,f,o,a){const k=f.k,pr=a._ring,set=pr&&k.rings.includes(pr);if(!set&&(k.rings.length>=3||tired(f)||!ready(f,'fistring')))return false;
  if(a.kind==='orb'){if(S.rand()>odds(S,f,o,.55))return false;f.cd.fistring=70;spend(f,6);bump(f,'refract');ev(S,{e:'mini',i:f.i,x:a.x,y:a.y,dx:a.dx,dy:a.dy,big:true});return true}
  if(!(set&&pr.why==='fist')&&S.rand()>odds(S,f,o,(set?1.75:.85)*(a.hard||1)*(a.obj?.6:1)*(a.kind==='hammer'?.8:1))){if(set)pop(S,f,pr,'strain');bump(f,'parryMiss');ev(S,{e:'missring',i:f.i,x:f.x+f.face,y:f.y});return false}
  f.cd.fistring=34;const extra=o.kit.release?.(S,o,a)||0;if(extra)o.kit.landed?.(S,o,true);
  if(!set)return turned(S,f,o,f.x+f.face*1,f.y-.1,a.dmg+extra,{big:true,stun:a.stun??11,launch:a.launch||0,force:.55,cost:6});pop(S,f,pr,'used');const d=norm(o.x-f.x,o.y-f.y);bump(f,'refract');bump(f,'refract:fist');ev(S,{e:'refract',i:f.i,x:pr.x,y:pr.y,ex:d[0],ey:d[1],nx:pr.nx,ny:pr.ny,what:'fist',v:10});
  o.lastBy=f.i;D.hurt(S,o,a.dmg*(o.awake>0?o.awakeK:1)+extra,{dk:o.dealK,cz:pr.cz,by:f.i,kind:'ownfist',x:o.x-d[0]*.6,y:o.y-d[1]*.6,dx:d[0],dy:d[1],stun:a.stun??11,launch:a.launch||0,force:.5});return true},
 /* its own fist out through the back of a hand ring: twice as fast at the end, so twice as hard, and the body goes with it */
 /* several hand rings in a row: twice, four, eight times as fast at the end. The arm is a step ahead of the shoulder each time, so the body pays for it */
 swing(S,f,a,o,d){const k=f.k,L=k.rings.filter(r=>r.why==='fist'&&len(r.x-f.x,r.y-f.y)<3.4&&((r.x-f.x)*d[0]+(r.y-f.y)*d[1])>0);if(!L.length||a.ringed)return;
  const n=Math.min(L.some(r=>r.ult)?3:2,L.length),m=Math.pow(BOOST,n),[v,fly,hurt]=[[15,22,0],[21,34,STRAIN[0]],[30,60,STRAIN[1]]][n-1];
  a.ringed=true;a.dmg*=m;a.reach+=1.4+(n-1)*.6;for(const r of L.slice(0,n))pop(S,f,r,'used');f.hang=0;f.vx=d[0]*v;f.vy=d[1]*v-1;f.launched=Math.max(f.launched,fly);if(n>1)f.thru=S.t+fly;f.stun=Math.max(f.stun,14+(n-1)*10);
  if(hurt)k.strain={d:hurt,t:S.t+1,dx:d[0],dy:d[1]};
  bump(f,'refract');bump(f,'boost');bump(f,'ringPunch');if(n>1)bump(f,'ringPunch'+n);for(const r of L.slice(0,n))ev(S,{e:'refract',i:f.i,x:r.x,y:r.y,ex:d[0],ey:d[1],nx:r.nx,ny:r.ny,what:'fist',v,back:true})},
 /* in the middle of a rush: a ring no bigger than a hand, one fist at a time */
 parryFist(S,f,o,x,y,dmg){if(!ready(f,'fistring')||f.k.rings.length>=3||tired(f))return false;if(S.rand()>odds(S,f,o,.5))return false;f.cd.fistring=f.awake>0?3:6;return turned(S,f,o,x,y,dmg,{})},
 clashTick(S,f,o,c){if(c.t%20!==9||tired(f)||S.rand()>odds(S,f,o,.8))return 0;turned(S,f,o,c.x,c.y,7.1*o.pw,{});return .07},
 /* somebody else to watch */turned(S,f){if(f.k.line&&f.k.line.foe)f.k.line=null},
 leave(S,f,soft){if(soft){f.k.rings=[];f.k.line=null;f.k.px.clear()}},
 mood:(S,f)=>(ready(f,'ring')?.12:-.12)+(f.energy<14?-.35:0),
 awaken(S,f){f.cd.ring=0},
 acts:{
  ringshot:{start(S,f,a){f.cd.throw=125;f.cd.ringshot=230;spend(f,9);const b=a.b;b.held=f.i;b.sleep=false;b.stuck=0;a.hx=b.x;a.hy=b.y;ev(S,{e:'grab',i:f.i,x:b.x,y:b.y,type:b.type});ev(S,{e:'call',i:f.i,ab:0,x:f.sx,y:f.sy})},
   step(S,f,a){const b=a.b,o=D.foe(S,f);if(b.dead||b.held!==f.i)return true;const k=Math.min(1,a.t/10);b.x=a.hx+(f.x-f.face*.3-a.hx)*k;b.y=a.hy+(f.y-1.45-a.hy)*k;b.a+=.1;D.verts(b);f.tx=b.x-f.face*.4;f.ty=b.y+.4;f.sk=700;
    if(a.t===20){D.confine(S,b);const sp=D.throwSpeed(f,b),d0=norm(o.x-f.x,o.y-f.y);let s=(o.y<f.y)?-1:1;if(f.y<3)s=1;else if(f.y>D.H-3)s=-1;let d=turn(d0[0],d0[1],s*f.face*(.75+S.rand()*.35));let L=3+S.rand()*.6,x=b.x+d[0]*L,y=b.y+d[1]*L;if(y<1||y>D.H-1){d=turn(d0[0],d0[1],-s*f.face*.6);x=b.x+d[0]*L;y=b.y+d[1]*L}
     x=D.clamp(x,S.L+1,S.R-1);y=D.clamp(y,.9,D.H-.9);d=norm(x-b.x,y-b.y);L=len(x-b.x,y-b.y);const tt=L/sp,drop=.5*D.G*tt*tt,e=toward(S,f,x,y,o,sp);
     ring(S,f,x,y,d[0],d[1],e[0],e[1],'shot',FIT(b.br));const dd=norm(x-b.x,y-b.y-drop);D.launch(S,f,b,dd[0],dd[1],sp);bump(f,'throws');ev(S,{e:'throw',i:f.i,x:b.x,y:b.y,type:b.type,dx:dd[0],dy:dd[1],v:sp,m:b.m})}
    return a.t>34},end(S,f,a){if(a.b.held===f.i){a.b.held=-1;D.verts(a.b)}}}},
 rules:[
  {id:'deflect',reflex:1,p:.8,w(S,f,o){const k=f.k,L=k.line;if(!L||L.foe||!ready(f,'ring')||k.rings.length>2||f.energy<9||L.sure<.45)return 0;const b=S.obs.find(q=>q.id===L.id);if(!b||b.br>RR*1.05)return 0;const t=threat(S,f);return t&&t.b===b&&t.t>.1?6:0},
   do(S,f,o){const L=f.k.line,b=S.obs.find(q=>q.id===L.id),t=threat(S,f),q=Math.max(.06,t.t*.45),x=b.x+b.vx*q,y=b.y+b.vy*q+.5*D.G*q*q,e=toward(S,f,x,y,o,L.v),d=norm(b.vx,b.vy+D.G*q);if(len(x-f.x,y-f.y)<.5)return;ev(S,{e:'call',i:f.i,ab:0,soft:1,x,y});ring(S,f,x,y,d[0],d[1],e[0],e[1],'deflect',FIT(b.br))}},
  {id:'fist',reflex:1,p:.5,w(S,f,o){const a=o.act;return a&&a.n==='punch'&&!a._ring&&!a.obj&&a.t>=Math.min(f.react,o.wind-2)&&a.t<a.w&&ready(f,'ring')&&f.k.rings.length<3&&f.energy>=9&&gapTo(o,f)<a.reach+.3?4:0},
   do(S,f,o){const d=norm(f.x-o.x,f.y-o.y),x=f.x-d[0]*1.15,y=f.y-d[1]*1.15,r=ring(S,f,x,y,d[0],d[1],-d[0],-d[1],'fist',HAND*1.4);if(r)o.act._ring=r}},
  {id:'ringshot',w(S,f,o){if(!ready(f,'ringshot')||!ready(f,'throw')||!ready(f,'ring')||f.energy<20||f.k.rings.length>2||D.dist(f,o)<3.2)return 0;f._b=D.pickThrow(S,f,o);if(!f._b||f._b.b.br>.8)return 0;return 3.2+(o.guard>0?2:0)},do:(S,f)=>begin(S,f,'ringshot',{b:f._b.b})},
  /* send the other one somewhere they did not mean to go */
  {id:'divert',w(S,f,o){const L=f.k.line;if(!L||!L.foe||L.sure<.8||!ready(f,'ring')||!ready(f,'divert')||f.k.rings.length>2||f.energy<16)return 0;const v=len(o.vx,o.vy);return v>5.2&&len(o.x-f.sx,o.y-f.sy)<R&&gapTo(f,o)<4.2&&(o.launched>0||(o.x-f.x)*o.vx+(o.y-f.y)*o.vy<0)?(o.launched>0?4.4:2):0},
   do(S,f,o){f.cd.divert=200;const n=norm(o.vx,o.vy),q=.2,x=o.x+o.vx*q,y=o.y+o.vy*q;
    /* at the nastiest thing near, else straight into the floor */
    let ex=n[0]*.25,ey=1;let best=0;for(const b of S.obs){if(b.dead||b.held>=0)continue;const s=(b.sharp*2+Math.abs(b.heat)*1.5+(b.fix?1:0)+(b.m>8?1:0))/(1+len(b.x-x,b.y-y)*.3);if(s>best&&len(b.x-x,b.y-y)<6){best=s;ex=b.x-x;ey=b.y-y}}
    const e=norm(ex,ey);ring(S,f,x,y,n[0],n[1],e[0],e[1],'divert',DIV)}}]});
/* for a person at the controls (pilots/parallax.js) */
D.plx={ring,pop,toward,R,RR,DIV,HAND,FIT};
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).parallax={text:'yy1whh',orbit:true,faces:1,face:[.557,.095,.19],calls:['Refraction','Afterline'],kj:['屈折','残線'],frames:['lens','split','strip'],fist:['#fbf1d8','#e9d9ad'],hint:{x:0,y:0,w:311,h:596},
 ims(){return this._im||(this._im=[0,1,2].map(i=>{const q=new Image();q.src='live/parallax-r'+i+'.webp';return q}))},
 C3:[['#e6b422','#fff3b0'],['#1f9a58','#a6ffd2'],['#f1e8c8','#ffffff']],
 hud(x,f,w,h,t){const A=DuelArt,Y=21;const RI=DuelLook.parallax.ims();for(let i=0;i<3;i++){const r=f.k.rings[i],X=24+i*36,im=RI[i];if(im&&im.complete&&im.naturalWidth){const R0=[-.59,1.25,1.44][i],q=31/Math.max(im.naturalWidth,im.naturalHeight);x.save();x.translate(X,Y);x.rotate(-R0*(i?1:1)+(i-1)*.35);x.globalAlpha=r?1:.5;if(r){x.save();x.rotate(R0);x.scale(1,.5);x.fillStyle='rgba(127,255,190,'+(.35+.25*Math.sin(t*8))+')';x.beginPath();x.arc(0,0,13,0,A.TAU);x.fill();x.restore()}x.drawImage(im,-im.naturalWidth*q/2,-im.naturalHeight*q/2,im.naturalWidth*q,im.naturalHeight*q);x.restore();if(r){x.strokeStyle='#fdf4e1';x.lineWidth=3;x.beginPath();x.arc(X,Y,17,-Math.PI/2,-Math.PI/2+A.TAU*r.t/300);x.stroke()}}}
  DuelCap(x,'RINGS',30,48);
  /* Afterline: an eye, and what it is watching */
  const L=f.k.line,X=142,co=L?(L.foe?'#8fffc8':'#ffe14a'):'#6b5a7c',eye=()=>{x.beginPath();x.moveTo(X-20,Y);x.quadraticCurveTo(X,Y-17,X+20,Y);x.quadraticCurveTo(X,Y+17,X-20,Y);x.closePath()};eye();x.lineJoin='round';x.lineWidth=9;x.strokeStyle=A.K;x.stroke();x.fillStyle=A.K;x.fill();eye();x.lineWidth=4;x.strokeStyle=co;x.stroke();x.beginPath();x.arc(X+(L?L.dx*7:0),Y+(L?L.dy*4:0),6,0,A.TAU);x.fillStyle=co;x.fill();
  DuelCap(x,L?(L.foe?'AFTERLINE: FOE':'AFTERLINE: OBJECT'):'AFTERLINE',114,48,L?co:'#fdf4e1')},
 over(){},front(){},
 /* guarding: all three drawn together into one lens */
 /* guarding: the real three are drawn together (show.js); here only the light between them */
 guard(x,k,t,c,hit){x.translate(1.42+hit*.3,0);x.save();x.scale(.36,1);x.fillStyle='rgba(120,255,200,.2)';x.beginPath();x.arc(0,0,1.15*k,0,DuelArt.TAU);x.fill();x.restore();x.strokeStyle='#fff';x.lineWidth=.05;x.beginPath();x.moveTo(.02,-.7);x.quadraticCurveTo(.2,0,.02,.7);x.stroke()},
 world(x,f,t,S){const A=DuelArt,L=f.k.line;
  /* Afterline: brackets on what is watched, and a ribbon of light down the way it is going */
  if(L){const n=L.foe?4.6:7,col=L.foe?'#8fffc8':'#ffe14a',al=(L.foe?.5:.95)*(.35+.65*L.sure);x.save();x.translate(L.x,L.y);x.globalAlpha=al;const z=(L.foe?1.15:.75)+.06*Math.sin(t*9);for(const[c,w]of[[A.K,.13],[col,.07]]){x.strokeStyle=c;x.lineWidth=w;x.lineCap='butt';x.lineJoin='miter';x.beginPath();for(const a of[-1,1])for(const b of[-1,1]){x.moveTo(a*z,b*(z-.3));x.lineTo(a*z,b*z);x.lineTo(a*(z-.3),b*z)}x.stroke()}
   x.rotate(Math.atan2(L.dy,L.dx));A.poly2(x,[[z*.9,-.17],[n,-.015],[n,.015],[z*.9,.17]]);x.globalAlpha=al*.45;x.fillStyle=col;x.fill();x.fillStyle='#fff';for(let q=z+(t*5%.9);q<n;q+=.9){const k=1-q/n;x.globalAlpha=al*Math.min(1,k*1.6);A.poly2(x,[[q-.14,-.22*k-.05],[q+.2,0],[q-.14,.22*k+.05],[q-.02,0]]);x.fill()}x.restore()}
  f.k.rings.forEach((r,i)=>{const age=(S.t-r.born)/60,k=Math.min(1,age*7),e=1-Math.pow(1-k,3),sq=.36,ang=Math.atan2(r.ny,r.nx);x.save();x.translate(r.x,r.y);
   x.globalAlpha=r.t<40?r.t/40:1;x.save();x.rotate(ang);x.scale(sq,1);
   x.fillStyle='rgba(110,255,190,.26)';x.beginPath();x.arc(0,0,r.r*e,0,A.TAU);x.fill();x.strokeStyle='#ff9a3a';x.lineWidth=.07;x.beginPath();x.arc(0,0,r.r*e,-Math.PI/2,Math.PI/2);x.stroke();x.strokeStyle='rgba(230,255,240,.75)';x.lineWidth=.04;x.beginPath();for(let q=-2;q<3;q++){x.moveTo(-r.r*.7*e,q*.28+Math.sin(t*5+q)*.07);x.quadraticCurveTo(0,q*.28-.14,r.r*.7*e,q*.28+Math.cos(t*4+q)*.07)}x.stroke();
   x.restore();
   /* which way it will leave */
   const a2=Math.atan2(r.ey,r.ex);x.rotate(a2);x.globalAlpha*=.5+.4*Math.sin(t*10);x.fillStyle='#ffe14a';for(let q=0;q<3;q++){const X=.5+q*.36+(t*1.2%.36);A.poly2(x,[[X,-.14],[X+.2,0],[X,.14],[X+.07,0]]);x.fill()}x.restore()})}};
