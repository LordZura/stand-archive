/* ===== ELEVATOR: it is not always going up ===== */
(D=>{
D.place('lift',{id:'lift',name:'Elevator',jp:'昇降機',line:'It is not always going up.',chip:'chip',
 setup(S){const X=S.mx,H=D.H;for(const x of[4,5.2,13.4])D.mk(S,'crate',X(x),H-.56);D.mk(S,'crate',X(4.6),H-1.67);D.mk(S,'suitcase',X(7.4),H-.31);D.mk(S,'suitcase',X(11.4),H-.31);D.mk(S,'chain',X(9),H-.2);D.mk(S,'pipe',X(10.4),H-.12);D.mk(S,'fridge',X(15),H-.85);D.mk(S,'umbrella',X(8.2),H-.2);D.mk(S,'bottle',X(12.4),H-.4);D.mk(S,'coil',X(2.6),H-.42);D.mk(S,'lamp',X(9),1.4,{rope:{x:X(9),y:0,len:1.4,hp:26}});D.mk(S,'gear',X(6.4),H-.52);S.pd={c:460,warn:0,fall:0,v:1.5,y:0,hit:0}},
 step(S){const p=S.pd;p.y+=p.v*D.DT;if(p.hit>0)p.hit--;
  if(p.fall>0){p.fall--;p.v+=(-26-p.v)*.03;if(p.fall===0){S.gy=D.G;S.uy=D.UG;p.hit=40;p.v=0;D.ev(S,{e:'landing',x:9,y:D.H});for(const f of S.U){if(f.inv>0)continue;f.hang=0;f.vy+=11;f.launched=45;f.lastBy=f.lastBy}for(const b of S.obs)if(!D.stat(b)){D.wake(b);b.vy+=13}}
   else if(S.t%8===0)for(const b of S.obs)if(!D.stat(b)){D.wake(b);b.vx+=(S.rand()-.5)*.5;b.vy-=S.rand()*.4}}
  else if(p.warn>0){if(--p.warn===0){p.fall=170;S.gy=-.5;S.uy=-.1;for(const b of S.obs)if(!D.stat(b)){D.wake(b);b.vy-=1.5+S.rand()*2;b.w+=(S.rand()-.5)*4}D.ev(S,{e:'fall',x:9,y:0})}}
  else{p.v+=(1.5-p.v)*.02;if(--p.c<=0){p.c=620+Math.floor(S.rand()*240);p.warn=56;D.ev(S,{e:'groan',x:9,y:0})}}}});
})(DuelSim);
