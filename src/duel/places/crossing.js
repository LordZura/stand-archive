/* ===== CROSSING: the light changes, the truck does not stop ===== */
(D=>{
D.place('crossing',{id:'crossing',name:'Crossing',jp:'交差点',line:'The light changes. The truck does not stop.',chip:'chip',
 setup(S){const X=S.mx,H=D.H;const v=D.mk(S,'vending',X(2.1),H-1.15);v.keep=true;const g=D.mk(S,'sign',X(15.9),H-1.45);g.keep=true;D.mk(S,'lamp',X(9),1.7,{rope:{x:X(9),y:0,len:1.7,hp:30}});
  for(const x of[4.6,7.4,11.2])D.mk(S,'cone',X(x),H-.32);D.mk(S,'tyre',X(13.4),H-.46);D.mk(S,'crate',X(14.4),H-.56);D.mk(S,'pipe',X(6),H-.12);D.mk(S,'can',X(3.4),H-.2);D.mk(S,'can',X(3.8),H-.2);D.mk(S,'hubcap',X(12.4),H-.34);D.mk(S,'bottle',X(10),H-.36);D.mk(S,'rope',X(8.4),H-.2);S.pd={c:560+Math.floor(S.rand()*200),warn:0,dir:1,x:null,light:0,hit:[0,0,0,0,0,0,0,0]}},
 step(S){const p=S.pd,H=D.H;if(p.x!==null){p.x+=p.dir*19*D.DT;for(const f of S.U)if(p.hit[f.i]<S.t-90&&f.y+f.r>H-2.75&&Math.abs(f.x-p.x)<2.5+f.r*.6&&!f.inv){p.hit[f.i]=S.t;if(D.harmed(S,f,58,{obj:'truck',dx:p.dir,dy:-.55,launch:15,stun:20,force:1,x:f.x-p.dir*.6})>0)D.ev(S,{e:'run',i:f.i,x:f.x,y:f.y})}
   for(const b of S.obs){if(b.dead||b.held>=0||b.y<H-3||Math.abs(b.x-p.x)>2.4+b.br)continue;if(b.fix){if(S.t%6===0)D.harm(S,b,60,-1,b.x,b.y,p.dir,0);continue}D.wake(b);b.stuck=0;b.owner=-1;b.vx=p.dir*(13+S.rand()*5);b.vy-=2+S.rand()*3;b.w+=p.dir*8;D.harm(S,b,14,-1,b.x,b.y,p.dir,0)}
   for(const f of S.U){const c=f.kit.target?.(S,f,f);if(c&&Math.abs(c.x-p.x)<2.4&&c.y>H-2.6)f.kit.dent?.(S,f,null,c.x,c.y,.5,70,false)}
   if(p.x<-5||p.x>D.W+5){p.x=null;p.c=820+Math.floor(S.rand()*380);p.light=0}}
  else if(p.warn>0){if(--p.warn===0){p.x=p.dir>0?-4:D.W+4;D.ev(S,{e:'truck',dir:p.dir})}}
  else if(--p.c<=0){p.warn=74;p.light=2;p.dir=S.rand()<.5?1:-1;D.warn(S,-2,H-2.6,D.W+2,H,128);D.ev(S,{e:'horn',dir:p.dir})}
  else if(p.c<110)p.light=1}});
})(DuelSim);
