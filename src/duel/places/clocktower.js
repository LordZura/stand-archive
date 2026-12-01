/* ===== CLOCK TOWER: the pendulum has the right of way ===== */
(D=>{
D.place('clocktower',{id:'clocktower',name:'Clock Tower',jp:'時計塔',line:'The pendulum has the right of way.',chip:'chip',
 setup(S){const X=S.mx,H=D.H;const a=D.mk(S,'cog',X(2.2),2.3),b=D.mk(S,'cog',X(15.8),2.3);a.keep=b.keep=true;a.w=1.9;b.w=-1.9;S.pd={cogs:[a,b],a:1.5,hit:[0,0,0,0,0,0,0,0],bx:9,by:6,c:0};D.mk(S,'gear',X(5),H-.52);D.mk(S,'gear',X(13),H-.52);D.mk(S,'coil',X(6.4),H-.42);D.mk(S,'coil',X(11.4),H-.42);D.mk(S,'chain',X(8),H-.2);D.mk(S,'pipe',X(10),H-.12);D.mk(S,'plank',X(3.4),H-.12);D.mk(S,'saw',X(14.6),H-.5);D.mk(S,'wrench',X(7),H-.14);D.mk(S,'crate',X(15.6),H-.56);D.mk(S,'statue',X(2),H-.9)},
 step(S){const p=S.pd;for(const g of p.cogs){g.a+=g.w*D.DT}p.a+=.0165;const an=.86*D.sin(p.a),L=8,px=9+D.sin(an)*L,py=-1.6+D.cos(an)*L,vx=(px-p.bx)*60,vy=(py-p.by)*60;p.bx=px;p.by=py;p.an=an;const v=D.len(vx,vy);
  for(const f of S.U)if(S.t-p.hit[f.i]>170&&!f.inv&&v>2.4&&D.len(f.x-px,f.y-py)<f.r+.8){p.hit[f.i]=S.t;const n=D.norm(vx,vy);D.harmed(S,f,25,{obj:"pendulum",dx:n[0],dy:n[1]-.2,launch:11,stun:10,force:.7,x:px,y:py});D.ev(S,{e:'swept',i:f.i,x:px,y:py})}
  if(S.t%4===0&&v>2.2)for(const b of S.obs)if(!b.fix&&b.held<0&&!b.rope&&D.len(b.x-px,b.y-py)<b.br+.8){D.wake(b);b.stuck=0;const n=D.norm(vx,vy);b.vx+=n[0]*v*.8/Math.sqrt(1+b.m*.1);b.vy+=n[1]*v*.6-1.5;b.owner=-1;D.harm(S,b,7,-1,b.x,b.y,n[0],n[1])}
  if(S.t%20===0){const a2=.86*D.sin(p.a+.42);D.warn(S,9+D.sin(a2)*L-.8,-1.6+D.cos(a2)*L-.8,9+D.sin(a2)*L+.8,-1.6+D.cos(a2)*L+.8,20)}
  if(++p.c%600===0)D.ev(S,{e:'strike hour',x:9,y:2})}});
})(DuelSim);
