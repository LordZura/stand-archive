/* ===== NIGHT TRAIN: hold on to something ===== */
(D=>{
D.place('train',{id:'train',name:'Night Train',jp:'夜行列車',line:'Hold on to something.',chip:'chip',
 setup(S){const X=S.mx,H=D.H;for(const x of[3,15]){const q=D.mk(S,'seat',X(x),H-.5);q.keep=true}const r=D.mk(S,'shelf',X(5.2),2.4),q=D.mk(S,'shelf',X(12.8),2.4);r.holds=q.holds=true;r.keep=q.keep=true;D.mk(S,'suitcase',X(4.5),1.95);D.mk(S,'suitcase',X(5.8),1.95);D.mk(S,'suitcase',X(12.8),1.95);D.mk(S,'umbrella',X(13.9),2.15);D.mk(S,'bottle',X(8),H-.4);D.mk(S,'bottle',X(8.6),H-.4);D.mk(S,'pot',X(10),H-.32);D.mk(S,'plate',X(10.8),H-.1);D.mk(S,'pipe',X(7),H-.12);D.mk(S,'rope',X(11.6),H-.2);D.mk(S,'barrel',X(9.2),H-.56);D.mk(S,'lamp',X(9),1.5,{rope:{x:X(9),y:0,len:1.5,hp:24}});S.pd={v:1,x:0,c:420,warn:0,j:0,d:1,tun:0,k:0}},
 step(S){const p=S.pd;p.x+=p.v*13*D.DT*S.ms;if(p.tun>0)p.tun--;
  if(p.j>0){p.j--;S.gx=p.d*11;S.ux=p.d*4.6;p.v+=((p.d*S.ms>0?.35:1.5)-p.v)*.03;if(S.t%10===0)for(const b of S.obs)if(b.sleep)D.wake(b);for(const f of S.F)if(!f.hang&&!f.inv)f.vx+=p.d*.06;if(!p.j){S.gx=0;S.ux=0}}
  else{p.v+=(1-p.v)*.01;if(p.warn>0){if(--p.warn===0){p.j=78;D.ev(S,{e:'jolt',dir:p.d})}}else if(--p.c<=0){p.c=480+Math.floor(S.rand()*220);if(S.rand()<.26){p.tun=220;D.ev(S,{e:'tunnel'})}else{p.d=S.rand()<.5?-1:1;p.warn=34;D.ev(S,{e:'brakes',dir:p.d})}}}}});
})(DuelSim);
