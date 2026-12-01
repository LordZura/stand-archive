/* ===== FOUNDRY: the floor is moving and the ceiling is pouring ===== */
(D=>{
D.place('foundry',{id:'foundry',name:'Foundry',jp:'鋳造所',line:'The floor moves. The ceiling pours.',chip:'chip',
 setup(S){const X=S.mx,H=D.H;S.belt=S.ms*1.7;D.mk(S,'anvil',X(6),H-.4);D.mk(S,'ingot',X(4),H-.2);D.mk(S,'ingot',X(12),H-.2);D.mk(S,'ingot',X(12.2),H-.55);D.mk(S,'gear',X(8),H-.52);D.mk(S,'gear',X(14.6),H-.52);D.mk(S,'chain',X(10),H-.2);D.mk(S,'pipe',X(3),H-.12);D.mk(S,'coal',X(13),H-.3);D.mk(S,'coal',X(13.5),H-.3);D.mk(S,'wrench',X(9),H-.14);D.mk(S,'coil',X(15.6),H-.42);const s=D.mk(S,'shelf',X(15.2),4.6);s.holds=true;s.keep=true;D.mk(S,'gas',X(15.6),3.8);D.mk(S,'plank',X(5),H-.4);S.pd={x:9,c:420,warn:0,on:0,tx:9,v:0}},
 step(S){const p=S.pd,H=D.H;if(S.t%10===0)for(const b of S.obs)if(b.sleep&&!b.fix&&b.y+b.br>H-.5)D.wake(b);if(S.t%420===0){S.belt=-S.belt;D.ev(S,{e:'belt',d:S.belt>0?1:-1})}
  /* what the belt has carried to the end is dropped back in the middle */
  if(S.t%50===0)for(const b of S.obs)if(!b.fix&&b.held<0&&!b.rope&&b.y>H-.9&&(b.x<S.L+.9&&S.belt<0||b.x>S.R-.9&&S.belt>0)&&b.owner<0&&S.rand()<.4){b.vy=-9-S.rand()*3;b.vx=(S.belt<0?1:-1)*(5+S.rand()*4)}
  if(p.on>0){p.on--;p.len=Math.min(H,(p.len||0)+.4);for(const f of S.U)if(Math.abs(f.x-p.x)<.5+f.r*.7&&f.y<p.len+f.r&&S.t%22===f.i*11)if(D.hurt(S,f,13,{by:f.launched>0?f.lastBy:-1,kind:'burn',obj:'molten metal',x:f.x,y:f.y-.6,dx:0,dy:1,force:.3})>0)D.bump(f,'place',13);
   for(const b of S.obs)if(b.held<0&&Math.abs(b.x-p.x)<.6+b.br*.5&&b.y<p.len){b.heat=Math.min(1,b.heat+.05);if(!b.fix&&S.t%12===0)D.wake(b);if(b.mat==='wood'||b.mat==='rope')D.harm(S,b,1.4,-1,b.x,b.y);if(b.type==='gas'&&b.heat>.8)D.harm(S,b,3,-1,b.x,b.y)}
   if(!p.on){D.layPatch(S,p.x,H,0,-1,{heat:.95,w:1.5});p.c=560+Math.floor(S.rand()*240);p.len=0;D.ev(S,{e:'poured',x:p.x,y:H})}}
  else if(p.warn>0){if(p.warn>26){const t=S.F[p.who];p.tx=D.clamp(t.x,S.L+1,S.R-1)}p.x+=D.clamp(p.tx-p.x,-.075,.075);if(p.warn===26)D.warn(S,p.x-.7,0,p.x+.7,H,130);if(--p.warn===0){p.on=96;p.len=0;D.ev(S,{e:'pour',x:p.x,y:0})}}
  else{p.x+=D.clamp(9+D.sin(S.t*.006)*6-p.x,-.04,.04);if(--p.c<=0){p.warn=96;p.who=S.rand()<.5?0:1;D.ev(S,{e:'ladle',x:p.x,y:0})}}}});
})(DuelSim);
