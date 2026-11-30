/* ===== WORKSHOP: everything here was made to build something ===== */
(D=>{
D.place('workshop',{id:'workshop',name:'Workshop',jp:'工房',line:'Everything here was made to build something.',chip:'chip',
 setup(S){const X=S.mx,H=D.H,s=S.ms;
  const a=D.mk(S,'anvil',X(9.2+S.rand()*.8-.4),2.1,{rope:{x:0,y:0,len:2.1,hp:60}});a.rope.x=a.x;
  D.mk(S,'crate',X(14.6),H-.56);D.mk(S,'crate',X(15.8),H-.56);D.mk(S,'crate',X(15.2),H-1.67);
  const sh=D.mk(S,'shelf',X(4),5.3);sh.holds=true;sh.keep=true;D.mk(S,'wrench',X(3.2),5.06);D.mk(S,'saw',X(4.2),4.7);D.mk(S,'coil',X(5.1),4.78);D.mk(S,'coil',X(13.4),H-.42);D.mk(S,'rope',X(8),H-.2);
  D.mk(S,'pipe',X(6.4),H-.12);D.mk(S,'plank',X(12.2),H-.12);D.mk(S,'rope',X(2.2),H-.2);D.mk(S,'wrench',X(10.6),H-.14);D.mk(S,'pipe',X(11.4),H-.12);S.pd={c:780,n:0}},
 step(S){const p=S.pd;if(p.o){if(p.o.dead||!p.o.rope){p.o=null}else{p.o.rope.len=Math.min(2.3,p.o.rope.len+.03);if(--p.t<=0){D.cut(S,p.o);p.o=null}}}
  if(--p.c<=0){p.c=840+Math.floor(S.rand()*300);if(S.obs.length<18&&!S.sudden){const x=4+S.rand()*10,o=D.mk(S,S.rand()<.7?'crate':'pipe',x,-.2,{rope:{x,y:-1,len:.8,hp:24}});p.o=o;p.t=210;D.ev(S,{e:'hoist',x})}}}});
})(DuelSim);
