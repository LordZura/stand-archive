/* ===== WASTELAND: nothing to hide behind ===== */
(D=>{
D.place('wasteland',{id:'wasteland',name:'Wasteland',jp:'荒野',line:'Bare ground. Nothing to hide behind.',chip:'chip',
 setup(S){const X=S.mx,H=D.H;D.mk(S,'boulder',X(9.4+S.rand()*.8),H-1.15);D.mk(S,'rock',X(5.2+S.rand()),H-.6);D.mk(S,'rock',X(13.2+S.rand()),H-.6);D.mk(S,'rock',X(15.6),H-.6);const t=D.mk(S,'tree',X(2.5),H-1.7);t.keep=true;D.mk(S,'branch',X(7),H-.2);D.mk(S,'pebble',X(11.6),H-.3);S.pd={w:500+Math.floor(S.rand()*300),on:0,dir:1}},
 step(S){const p=S.pd;if(p.on>0){p.on--;const k=p.dir*4.6;for(const b of S.obs){if(D.stat(b))continue;b.ax=b.m<3?k*1.5:0;if(b.m<3&&S.t%20===0)D.wake(b)}for(const f of S.F)if(f.hang<=0)f.vx+=p.dir*.028;S.wind=p.dir;if(!p.on){S.wind=0;for(const b of S.obs)b.ax=0;p.w=560+Math.floor(S.rand()*420)}}
  else if(--p.w<=0){p.on=150;p.dir=S.rand()<.5?-1:1;D.ev(S,{e:'gust',dir:p.dir})}}});
})(DuelSim);
