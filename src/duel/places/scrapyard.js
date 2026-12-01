/* ===== SCRAPYARD: the magnet is not picky ===== */
(D=>{
D.place('scrapyard',{id:'scrapyard',name:'Scrapyard',jp:'廃車場',line:'The magnet is not picky.',chip:'hubcap',
 setup(S){const X=S.mx,H=D.H;D.mk(S,'car',X(4.2),H-.58);D.mk(S,'fridge',X(13.6),H-.85);D.mk(S,'tyre',X(7),H-.46);D.mk(S,'tyre',X(7.1),H-1.4);D.mk(S,'tyre',X(12),H-.46);D.mk(S,'hubcap',X(8.6),H-.34);D.mk(S,'hubcap',X(10.4),H-.34);D.mk(S,'pipe',X(9.4),H-.12);D.mk(S,'gear',X(15.2),H-.52);D.mk(S,'coil',X(11),H-.42);D.mk(S,'chain',X(2),H-.2);D.mk(S,'can',X(6),H-.2);D.mk(S,'saw',X(16.3),H-.5);D.mk(S,'acunit',X(16),H-.5);S.pd={x:9,y:1,m:'roam',t:240,b:null,who:0}},
 step(S){const p=S.pd;p.t--;const held=p.b&&!p.b.dead&&p.b.rope===p.r;
  if(p.m==='roam'){p.x+=D.clamp(9+D.sin(S.t*.008)*6.5-p.x,-.05,.05);if(p.t<=0){/* over the best piece of metal */let best=null;for(const b of S.obs){if(b.dead||b.fix||b.held>=0||b.rope||!D.has(b,'metal'))continue;const s=b.m+S.rand()*16;if(!best||s>best.s)best={b,s}}if(best){p.m='seek';p.b=best.b;p.t=200}else p.t=120}}
  else if(p.m==='seek'){const b=p.b;if(b.dead||b.held>=0||p.t<=0){p.m='roam';p.t=160;return}p.x+=D.clamp(b.x-p.x,-.075,.075);if(Math.abs(b.x-p.x)<.12){p.m='pull';p.t=64;D.ev(S,{e:'magnet on',x:p.x,y:1})}}
  else if(p.m==='pull'){for(const b of S.obs){if(b.fix||b.held>=0||b.rope||!D.has(b,'metal'))continue;const dx=p.x-b.x,dy=1.2-b.y;if(Math.abs(dx)>1.5+(b===p.b?3:0))continue;D.wake(b);b.stuck=0;b.vy+=(dy*2.2-b.vy)*.12-.3;b.vx+=dx*.2}
   if(p.t<=0){const b=p.b;if(b.dead||b.held>=0){p.m='roam';p.t=160;return}p.m='carry';p.t=300;p.who=S.rand()<.5?0:1;b.rope=p.r={x:p.x,y:.5,len:Math.max(1.5,D.len(b.x-p.x,b.y-.5)),hp:1e8};D.wake(b)}}
  else if(p.m==='carry'){if(!held){p.m='roam';p.t=200;return}const f=S.F[p.who];p.x+=D.clamp(f.x-p.x,-.06,.06);p.r.x=p.x;p.r.len=Math.max(1.5+p.b.br*.3,p.r.len-.05);D.wake(p.b);if(p.r.len<2.6&&Math.abs(f.x-p.x)<.6&&f.y>p.b.y+1||p.t<=0){D.warn(S,p.x-1.2,p.b.y,p.x+1.2,D.H,50);D.cut(S,p.b,-1);p.b.vy=Math.max(p.b.vy,4);p.b=null;p.m='roam';p.t=300+Math.floor(S.rand()*160);D.ev(S,{e:'magnet off',x:p.x,y:1})}}}});
})(DuelSim);
