/* ===== PINBALL HALL: everything that hits something comes back faster ===== */
(D=>{
D.place('pinball',{id:'pinball',name:'Pinball Hall',jp:'遊技場',line:'Everything that hits something comes back faster.',chip:'coin',
 setup(S){const X=S.mx,H=D.H;for(const[x,y]of[[9,3],[5.6,2.1],[12.4,2.1],[6.9,5.1],[11.1,5.1]]){const b=D.mk(S,'bumper',X(x),y);b.keep=true}D.mk(S,'ball',X(3),H-.4);D.mk(S,'ball',X(15),H-.4);D.mk(S,'coil',X(2),H-.42);D.mk(S,'coil',X(16),H-.42);D.mk(S,'pipe',X(4.2),H-.12);D.mk(S,'plank',X(13.6),H-.12);D.mk(S,'coin',X(8.4),H-.2);D.mk(S,'coin',X(9.6),H-.2);D.mk(S,'hubcap',X(14.4),H-.4);D.mk(S,'rope',X(3.6),H-.2);S.pd={fl:[0,0],cd:[60,130],c:520,n:0,pts:0}},
 step(S){const p=S.pd,H=D.H;for(const k of[0,1]){if(p.fl[k]>0)p.fl[k]--;p.cd[k]--;const x0=k?10.2:4.8,x1=k?13.2:7.8,on=q=>q.x>x0-.2&&q.x<x1+.2&&q.y>H-1.75;
   if(p.cd[k]<=0&&(S.F.some(f=>on(f)&&f.y+f.r>H-.5)||p.cd[k]<-200)){p.cd[k]=100;p.fl[k]=14;D.ev(S,{e:'flip',k,x:(x0+x1)/2,y:H});const d=k?-1:1;
    for(const f of S.U)if(on(f)&&!f.inv){const hot=f.launched>0;f.vy=-13.5;f.vx+=d*4;f.hang=0;if(hot){f.launched=50;D.harmed(S,f,16,{obj:'flipper',dx:d*.3,dy:-1,force:.4,stun:6})}else f.inv=Math.max(f.inv,4)}
    for(const b of S.obs)if(!b.fix&&b.held<0&&on(b)){D.wake(b);b.stuck=0;b.vy=-14/Math.sqrt(.7+b.m*.12);b.vx+=d*5;b.w+=d*10;if(b.owner<0)b.ownT=S.t}}}
  for(const e of S.old||[])if(e.e==='bumper')p.pts+=100;
  if(--p.c<=0){p.c=640;const n=S.obs.filter(b=>b.type==='ball').length;if(n<5&&S.obs.length<26){D.mk(S,'ball',9+(S.rand()-.5),.6,{vx:(S.rand()<.5?-1:1)*(4+S.rand()*4),vy:2});D.ev(S,{e:'multiball',x:9,y:.8})}}}});
})(DuelSim);
