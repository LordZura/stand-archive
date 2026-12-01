/* ===== KITCHEN: hot, cold, sharp and breakable ===== */
(D=>{
D.place('kitchen',{id:'kitchen',name:'Kitchen',jp:'厨房',line:'Hot, cold, sharp and breakable.',chip:'chip',
 setup(S){const X=S.mx,H=D.H,s=S.ms;
  const st=D.mk(S,'stove',X(3.6),H-.675);st.keep=true;st.heat=.9;D.mk(S,'pot',X(3.1),H-1.67,{heat:.8});D.mk(S,'pan',X(4.2),H-1.48,{heat:.5});
  const sh=D.mk(S,'shelf',X(13.8),5.1);sh.holds=true;sh.keep=true;D.mk(S,'plate',X(12.9),4.92);D.mk(S,'plate',X(12.9),4.77);D.mk(S,'plate',X(12.9),4.62);D.mk(S,'pot',X(14.2),4.68);D.mk(S,'plate',X(15),4.92);
  for(let i=0;i<3;i++){const k=D.mk(S,'knife',X(17.6),2.5+i*.75,{a:S.flip?Math.PI*0:D.sin(0)+3.14159265});k.stuck=1;k.rack=true;k.keep2=true;k.stuck=1e9}
  D.mk(S,'ice',X(10.6+S.rand()),H-.5);D.mk(S,'gas',X(6.1),H-.65);
  const l=D.mk(S,'lamp',X(9),2.1,{rope:{x:X(9),y:0,len:2.1,hp:26}});l.x=l.rope.x+.4;S.pd={st,f:420+Math.floor(S.rand()*200),on:0,warn:0,h:.55}},
 step(S){const p=S.pd,st=p.st;if(p.warn>0){if(--p.warn===0){p.on=96;D.ev(S,{e:'flare',x:st.x,y:st.y-.7})}}
  else if(p.on>0){p.on--;if(!p.on)p.f=520+Math.floor(S.rand()*260)}
  else if(--p.f<=0){p.warn=46;D.ev(S,{e:'flareWarn',x:st.x,y:st.y-.7})}
  const tall=st.heat<.25?0:p.on>0?3.3:.55;/* a stove that has traded its heat away is just a box */p.h+=(tall-p.h)*.16;const top=st.y-.675-p.h,x0=st.x-1,x1=st.x+1;S.flame={x:st.x,y:st.y-.675,w:2,h:p.h};
  for(const f of S.F)if(p.h>.2&&f.x>x0-.45&&f.x<x1+.45&&f.y+f.r*.75>top&&f.y<st.y&&S.t%24===f.i*12){f.vy-=1.6;if(D.hurt(S,f,p.on>0?15:8,{by:f.launched>0?f.lastBy:-1,kind:'burn',obj:'stove',x:f.x,y:f.y+.6,dx:0,dy:-1,force:.25})>0)D.bump(f,'place',p.on>0?15:8)}
  for(const b of S.obs){if(b===st||b.fix||b.x<x0||b.x>x1||b.y+b.br<top||b.y>st.y)continue;if(p.h<.2)continue;b.heat=Math.min(1,b.heat+.012);if(b.type==='gas'&&p.on>0)D.harm(S,b,1.1,-1,b.x,b.y);else if(b.mat==='wood'||b.mat==='ice')D.harm(S,b,.35,-1,b.x,b.y)}}});
})(DuelSim);
