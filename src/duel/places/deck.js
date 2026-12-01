/* ===== SHIP DECK: nothing stays where it was put ===== */
(D=>{
D.place('deck',{id:'deck',name:'Ship Deck',jp:'甲板',line:'Nothing stays where it was put.',chip:'plank',
 setup(S){const X=S.mx,H=D.H;for(const x of[4,5.3,12.6,14])D.mk(S,'barrel',X(x),H-.56);D.mk(S,'crate',X(8.4),H-.56);D.mk(S,'crate',X(15.6),H-.56);D.mk(S,'harpoon',X(10.4),H-.1);D.mk(S,'harpoon',X(2.8),H-.1);D.mk(S,'rope',X(7),H-.2);D.mk(S,'chain',X(11.4),H-.2);D.mk(S,'ball',X(6.2),H-.32);D.mk(S,'ball',X(13.2),H-.32);D.mk(S,'lamp',X(9),1.8,{rope:{x:X(9),y:0,len:1.8,hp:26}});D.mk(S,'plank',X(3.4),H-.12);S.pd={a:S.rand()*6,s:0,w:null,cd:200,hit:[0,0,0,0,0,0,0,0]}},
 step(S){const p=S.pd,H=D.H;p.a+=.0105;const k=Math.min(1,S.t/240);p.s=D.sin(p.a)*k;S.tilt=p.s;S.gx=D.G*.36*p.s;S.ux=D.UG*.5*p.s;if(S.t%12===0&&Math.abs(p.s)>.22)for(const b of S.obs)if(b.sleep)D.wake(b);
  if(p.w){const w=p.w;w.x+=w.d*10*D.DT;w.t++;for(const f of S.U)if(f.y>H-2.9&&Math.abs(f.x-w.x)<1.2&&S.t-p.hit[f.i]>80){p.hit[f.i]=S.t;if(D.harmed(S,f,13,{obj:'wave',dx:w.d,dy:-.3,launch:8,force:.35,stun:6})>0)f.chill=Math.max(f.chill,40)}
   for(const b of S.obs)if(!b.fix&&b.held<0&&b.y>H-2.4&&Math.abs(b.x-w.x)<1){D.wake(b);b.stuck=0;b.vx+=(w.d*9-b.vx)*.2;b.heat*=.8}
   for(const q of S.patch)if(q.ny<0&&Math.abs(q.x-w.x)<1.4)q.heat*=.8;if(w.x<-2||w.x>D.W+2)p.w=null}
  else if(--p.cd<=0&&Math.abs(p.s)>.93){p.cd=520;const d=p.s>0?-1:1;p.w={x:d>0?-1.4:D.W+1.4,d,t:0};D.warn(S,d>0?0:D.W-7,H-2.6,d>0?7:D.W,H,50);D.ev(S,{e:'wave in',x:d>0?0:D.W,dir:d})}}});
})(DuelSim);
