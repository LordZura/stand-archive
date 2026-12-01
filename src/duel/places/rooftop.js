/* ===== ROOFTOP: closer to the lightning than is wise ===== */
(D=>{
D.place('rooftop',{id:'rooftop',name:'Rooftop',jp:'屋上',line:'Closer to the lightning than is wise.',chip:'chip',
 setup(S){const X=S.mx,H=D.H;const a=D.mk(S,'antenna',X(14.8),H-1.35);a.keep=true;const b=D.mk(S,'antenna',X(3),H-1.35);b.keep=true;D.mk(S,'acunit',X(5.4),H-.5);D.mk(S,'acunit',X(12),H-.5);D.mk(S,'pipe',X(8),H-.12);D.mk(S,'plank',X(10),H-.12);D.mk(S,'bottle',X(4.1),H-.4);D.mk(S,'bottle',X(13.3),H-.4);D.mk(S,'coil',X(6.6),H-.42);D.mk(S,'wrench',X(9),H-.14);D.mk(S,'rope',X(11),H-.2);D.mk(S,'crate',X(16.4),H-.56);D.mk(S,'umbrella',X(7.2),H-.2);S.pd={c:330+Math.floor(S.rand()*160),warn:0,x:9,y:0,k:0}},
 step(S){const p=S.pd,H=D.H;if(p.warn>0){p.warn--;const q=p.t;if(p.warn>24&&q&&!q.dead){p.x=q.x;p.y=q.user?q.y:q.y-(q.br||0)*.7}
   if(p.warn===24)D.warn(S,p.x-.9,0,p.x+.9,H,26);
   if(p.warn===0){const thing=q&&!q.user&&!q.dead?q:null;p.k=16;D.ev(S,{e:'lightning',x:p.x,y:thing?p.y:H,t:p.x});
    for(const f of S.U)if(Math.abs(f.x-p.x)<.95+f.r*.4&&(!thing||f.y<p.y+1.2))D.harmed(S,f,46,{obj:'lightning',dx:f.x<p.x?-.5:.5,dy:.8,stun:24,force:.95,launch:9});
    if(thing){D.wake(thing);thing.heat=1;thing.stuck=0;if(!thing.fix){thing.vy-=5;thing.vx+=(S.rand()-.5)*8}D.harm(S,thing,34,-1,thing.x,thing.y);for(const f of S.U)if(D.len(f.x-thing.x,f.y-thing.y)<2.3)D.harmed(S,f,24,{obj:'lightning',dx:f.x<thing.x?-1:1,dy:-.3,stun:14,force:.6})}
    for(const b of S.obs)if(b!==thing&&!b.fix&&b.held<0&&Math.abs(b.x-p.x)<1.1){D.wake(b);b.heat=Math.min(1,Math.max(0,b.heat)+.5);b.vy-=3}
    p.c=400+Math.floor(S.rand()*260)}}
  else{if(p.k>0)p.k--;if(--p.c<=0){/* the highest, and metal before flesh */let best=null;for(const b of S.obs){if(b.dead||b.held>=0||!D.has(b,'metal'))continue;const s=(H-b.y)+(b.br>1?3.4:1.6)+S.rand()*3;if(!best||s>best.s)best={q:b,s}}for(const f of S.U){const s=(H-f.y)*1.05+S.rand()*3.4;if(!best||s>best.s)best={q:f,s}}p.t=best.q;p.x=p.t.x;p.y=p.t.y;p.warn=62;D.ev(S,{e:'charge up',x:p.x,y:p.y})}}}});
})(DuelSim);
