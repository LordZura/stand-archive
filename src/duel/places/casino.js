/* ===== CASINO: the machine plays too ===== */
(D=>{
D.place('casino',{id:'casino',name:'Casino',jp:'賭場',line:'The machine plays too.',chip:'coin',
 setup(S){const X=S.mx,H=D.H;const r=D.mk(S,'roulette',X(4.2),H-.48);r.keep=true;D.mk(S,'chandelier',X(9),1.7,{rope:{x:X(9),y:0,len:1.7,hp:44}});D.mk(S,'dice',X(11.6),H-.25);D.mk(S,'dice',X(12.3),H-.25);for(let i=0;i<4;i++)D.mk(S,'card',X(6.6+i*.9),H-.1);D.mk(S,'bottle',X(3.6),H-1.35);D.mk(S,'bottle',X(13.2),H-.4);D.mk(S,'vase',X(16.2),H-.4);const b=D.mk(S,'bench',X(14.6),H-.55);b.keep=true;D.mk(S,'plate',X(14.2),H-1.2);D.mk(S,'coin',X(8),H-.2);D.mk(S,'coin',X(10.2),H-.2);D.mk(S,'umbrella',X(5.8),H-.2);S.pd={c:420,spin:0,r:[0,1,2],res:0,pay:0}},
 step(S){const p=S.pd;if(p.pay>0){p.pay--;if(p.pay%6===0&&S.obs.length<32){const a=(S.rand()-.5)*1.7,o=D.mk(S,'coin',9+(S.rand()-.5)*.4,3.1,{vx:D.sin(a)*9,vy:-D.cos(a)*5-2,w:S.rand()*10});o.born=S.t}}
  if(p.spin>0){p.spin--;if(p.spin%26===0)D.ev(S,{e:'reel',x:9,y:2.4});if(p.spin===0){const q=S.rand();p.res=q<.34?1:q<.6?2:q<.84?3:0;p.c=520+Math.floor(S.rand()*200);p.r=p.res?[p.res,p.res,p.res]:[1,2,3];D.ev(S,{e:'slot',r:p.res,x:9,y:2.4});
    if(p.res===1)p.pay=54;else if(p.res===2)for(const f of S.F)f.energy=Math.min(100,f.energy+45);
    else if(p.res===3){const c=S.obs.find(b=>b.type==='chandelier'&&b.rope);if(c){D.warn(S,c.x-1,c.y,c.x+1,D.H,60);D.cut(S,c,-1)}else for(let i=0;i<3&&S.obs.length<30;i++)D.mk(S,'dice',3+S.rand()*12,.5,{vx:(S.rand()-.5)*6,w:8})}}}
  else if(--p.c<=0){p.spin=96;D.ev(S,{e:'spin up',x:9,y:2.4})}
  if(S.t%60===0&&S.obs.length>24){const c=S.obs.find(b=>b.type==='coin'&&b.sleep);if(c)c.dead=true}}});
})(DuelSim);
