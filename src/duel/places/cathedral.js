/* ===== CATHEDRAL: whoever strikes the bell is heard ===== */
(D=>{
D.place('cathedral',{id:'cathedral',name:'Cathedral',jp:'聖堂',line:'Whoever strikes the bell is heard.',chip:'chip',
 setup(S){const X=S.mx,H=D.H;const b=D.mk(S,'bell',X(9),1.9,{rope:{x:X(9),y:-.4,len:2.3,hp:1e8}});S.pd={b,cuts:0,cd:120,c:700,toll:0};for(const x of[2.2,15.8]){const q=D.mk(S,'pillar',X(x),H-1.55);q.keep=true}D.mk(S,'pew',X(5.2),H-.45);D.mk(S,'pew',X(12.8),H-.45);D.mk(S,'candle',X(3.6),H-.8);D.mk(S,'candle',X(14.4),H-.8);D.mk(S,'pane',X(6.2),2.4,{rope:{x:X(6.2),y:0,len:2.4,hp:12}});D.mk(S,'pane',X(11.8),2.4,{rope:{x:X(11.8),y:0,len:2.4,hp:12}});D.mk(S,'statue',X(8),H-.9);D.mk(S,'rope',X(10),H-.2);D.mk(S,'plate',X(10.8),H-.1);D.mk(S,'bottle',X(7),H-.4)},
 step(S){const p=S.pd,b=p.b;if(p.cd>0)p.cd--;if(p.toll>0)p.toll--;const hard=b.cuts-p.cuts;p.cuts=b.cuts;if(!p.cd&&!b.dead&&(hard>3||b.rope&&--p.c<=0)){p.cd=150;p.c=780+Math.floor(S.rand()*260);p.toll=60;b.vx+=(S.rand()-.5)*5;const by=hard>3?b.owner:-1;D.ev(S,{e:'toll',x:b.x,y:b.y,by});
   for(const f of S.U){const dx=f.x-b.x,dy=f.y-b.y,l=D.len(dx,dy)||1;if(l>8.5||f.i===by)continue;const k=1-l/10;f.vx+=dx/l*9*k;f.vy+=dy/l*9*k;if(f.act&&!f.act.solid)D.cancel(S,f);D.harmed(S,f,9*k+3,{obj:'bell',dx:dx/l,dy:dy/l,force:.3,stun:Math.floor(12*k)+4})}
   for(const q of S.obs){if(q===b||q.fix||q.held>=0)continue;const dx=q.x-b.x,dy=q.y-b.y,l=D.len(dx,dy)||1;if(l>8)continue;D.wake(q);q.vx+=dx/l*4;q.vy+=dy/l*3;if(q.mat==='glass')D.harm(S,q,9,by,q.x,q.y)}}}});
})(DuelSim);
