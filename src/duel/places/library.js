/* ===== THE STACKS: where everything is kept. Not on the list */
(D=>{
D.place('library',{id:'library',secret:true,name:'The Stacks',jp:'書庫',line:'Everything that was ever filed. Some of it objects.',chip:'plank',
 setup(S){const X=S.mx,H=D.H;D.mk(S,'shelf',X(3.4),4.5);D.mk(S,'shelf',X(14.6),4.5);D.mk(S,'shelf',X(9),2.6);D.mk(S,'chandelier',X(9),1.2,{rope:{x:X(9),y:0,len:1.2,hp:40}});D.mk(S,'crate',X(2.4),H-.55);D.mk(S,'crate',X(15.4),H-.55);D.mk(S,'crate',X(15.2),H-1.66);D.mk(S,'pew',X(6),H-.45);D.mk(S,'candle',X(4.2),H-.8);D.mk(S,'candle',X(13.4),H-.8);D.mk(S,'statue',X(11.6),H-.9);D.mk(S,'plank',X(8),H-.12);D.mk(S,'shears',X(10),H-.2);D.mk(S,'vase',X(3.2),4.1);D.mk(S,'vase',X(14.8),4.1);D.mk(S,'ball',X(9.6),2.2);S.pd={c:300,open:null}},
 step(S){const p=S.pd;if(p.open&&--p.open.t<=0)p.open=null;if(--p.c<=0){p.c=360+Math.floor(S.rand()*200);const k=S.rand()<.5?0:1,y=1.6+S.rand()*5.2;p.open={k,y,t:70};D.warn(S,k?9:0,y-.7,k?18:9,y+.7,30);D.ev(S,{e:'drawer',x:k?17.6:.4,y,k});p.fire={k,y,t:26,n:0}}
  const f=p.fire;if(f&&--f.t<=0){f.t=5;if(f.n++<4&&S.obs.length<30){const b=D.mk(S,'card',f.k?17.2:.8,f.y+(S.rand()-.5)*.3,{vx:(f.k?-1:1)*(13+S.rand()*4),vy:-1.5+S.rand()*1.6,w:(S.rand()-.5)*20});b.fly=9;D.ev(S,{e:'filed',x:b.x,y:b.y})}else p.fire=null}}});
})(DuelSim);
