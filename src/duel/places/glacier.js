/* ===== ICE CAVE: quiet, or it comes down ===== */
(D=>{
D.place('glacier',{id:'glacier',name:'Ice Cave',jp:'氷窟',line:'Quiet, or it comes down.',chip:'icicle',
 setup(S){const X=S.mx,H=D.H;S.slick=.1;for(const x of[3.2,5.6,7.6,10.6,12.6,15]){const l=.5+S.rand()*.5;D.mk(S,'fang',X(x),l+.6,{rope:{x:X(x),y:0,len:l+.6,hp:13},a:1.5707963})}D.mk(S,'ice',X(4.4),H-.5);D.mk(S,'ice',X(13.4),H-.5);D.mk(S,'snow',X(6.6),H-.5);D.mk(S,'snow',X(11.4),H-.5);D.mk(S,'rock',X(9),H-.6);D.mk(S,'branch',X(8),H-.2);D.mk(S,'rope',X(10.2),H-.2);D.mk(S,'icicle',X(2.4),H-.3);S.pd={c:500,bl:0,d:1}},
 step(S){const p=S.pd;for(const b of S.obs)if(b.rope&&b.type==='fang'){b.a+=(1.5707963-b.a)*.2;D.verts(b)}
  for(const e of S.old||[])if(e.e==='slam'&&e.v>11||e.e==='boom'){let n=e.e==='boom'?3:1;for(const b of S.obs)if(n>0&&b.rope&&b.type==='fang'&&Math.abs(b.x-e.x)<4.5&&S.rand()<.6){n--;D.cut(S,b,-1)}}
  if(p.bl>0){p.bl--;for(const f of S.U){f.vx+=p.d*.02;if(S.t%50===f.i*25)f.chill=Math.max(f.chill,34)}for(const b of S.obs)b.ax=p.bl>1&&!D.stat(b)&&b.m<4?p.d*6:0}
  else if(--p.c<=0){p.c=620+Math.floor(S.rand()*320);if(S.rand()<.5){p.bl=170;p.d=S.rand()<.5?-1:1;D.ev(S,{e:'blizzard',dir:p.d})}else{const l=S.obs.filter(b=>b.rope&&b.type==='fang');D.ev(S,{e:'tremor',x:9,y:0});if(l.length)for(let k=0;k<2;k++){const b=l[Math.floor(S.rand()*l.length)];D.warn(S,b.x-.5,b.y,b.x+.5,D.H,40);D.cut(S,b,-1)}else if(S.obs.length<24)for(let k=0;k<3;k++){const x=2+S.rand()*14,y=.9;D.mk(S,'fang',x,y,{rope:{x,y:0,len:y,hp:13},a:1.5707963})}}}}});
})(DuelSim);
