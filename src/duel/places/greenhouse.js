/* ===== GREENHOUSE: one of the plants is hungry ===== */
(D=>{
D.place('greenhouse',{id:'greenhouse',name:'Greenhouse',jp:'温室',line:'One of the plants is hungry.',chip:'sherd',
 setup(S){const X=S.mx,H=D.H;const a=D.mk(S,'plant',X(15.4),H-1.15);a.keep=true;S.pd={a,cd:120,hold:0,who:-1,grow:0,c:620,rain:0,hx:a.x,hy:a.y-1.4};for(const x of[3,4.1,8.6,11.8])D.mk(S,'vase',X(x),H-.4);const t=D.mk(S,'bench',X(6),H-.55);t.keep=true;D.mk(S,'vase',X(5.4),H-1.5);D.mk(S,'vase',X(6.5),H-1.5);D.mk(S,'shears',X(7.6),H-.2);D.mk(S,'pane',X(10.4),2.2,{rope:{x:X(10.4),y:0,len:2.2,hp:10}});D.mk(S,'pane',X(3.2),2.2,{rope:{x:X(3.2),y:0,len:2.2,hp:10}});D.mk(S,'log',X(12.8),H-.25);D.mk(S,'rope',X(9.6),H-.2);D.mk(S,'pipe',X(10.8),H-.12);D.mk(S,'pot',X(2),H-.4)},
 step(S){const p=S.pd,a=p.a;if(p.rain>0){p.rain--;for(const b of S.obs)if(b.heat>0&&!b.keep)b.heat*=.97;for(const q of S.patch)if(q.heat>0)q.heat*=.98;p.grow=Math.min(1,p.grow+.0016)}else if(--p.c<=0){p.c=760;p.rain=200;D.ev(S,{e:'sprinkle'})}
  if(a.dead){if(p.hold>0&&p.who>=0){S.F[p.who].bound=0;p.hold=0}return}if(p.cd>0)p.cd--;const R=2+p.grow*.9,bx=a.x,by=a.y-1;let near=null;for(const f of S.F){const l=D.len(f.x-bx,f.y-by);if(l<R+f.r+1.4&&(!near||l<near.l))near={f,l}}
  if(p.hold>0){p.hold--;const f=S.F[p.who];p.hx+=(bx-p.hx)*.08;p.hy+=(by-.9-p.hy)*.08;f.x+=(p.hx-f.x)*.3;f.y+=(p.hy-f.y)*.3;f.vx*=.5;f.vy*=.5;if(f.bound<=0)p.hold=0;if(!p.hold){f.bound=0;const o=S.F[1-f.i],d=D.norm(9-f.x,-1);f.vx=d[0]*12;f.vy=-7;f.launched=40;D.ev(S,{e:'spat',i:f.i,x:p.hx,y:p.hy})}}
  else{const tx=near?near.f.x:bx+D.sin(S.t*.03)*.4,ty=near?near.f.y:by-.9,d=D.norm(tx-bx,ty-by),l=Math.min(near?R*.75:.9,D.len(tx-bx,ty-by));p.hx+=(bx+d[0]*l-p.hx)*(near&&!p.cd?.14:.05);p.hy+=(by+d[1]*l-p.hy)*(near&&!p.cd?.14:.05);
   if(near&&!p.cd&&!S.over&&!near.f.inv&&D.len(near.f.x-p.hx,near.f.y-p.hy)<near.f.r+.45){const f=near.f;p.cd=330;if(D.harmed(S,f,24,{obj:'plant',dx:0,dy:-1,force:.6})>0&&S.t>(f.bindOk||0)){if(f.act)D.cancel(S,f);f.bound=34;f.bindOk=S.t+190;p.hold=34;p.who=f.i}D.ev(S,{e:'bite',i:f.i,x:p.hx,y:p.hy})}}
  if(near&&near.l<R&&p.cd<40&&p.cd>0&&S.t%30===0)D.warn(S,bx-R,by-R,bx+R,by+R,40)}});
})(DuelSim);
