/* ===== BAZAAR: everything is for sale, nothing is nailed down ===== */
(D=>{
D.place('bazaar',{id:'bazaar',name:'Bazaar',jp:'市場',line:'Everything is for sale. Nothing is nailed down.',chip:'sherd',
 setup(S){const X=S.mx,H=D.H;const a=D.mk(S,'awning',X(3.6),4.5),b=D.mk(S,'awning',X(14.4),4.5);a.keep=b.keep=true;a.a=S.ms*.12;b.a=-S.ms*.12;D.verts(a);D.verts(b);const c=D.mk(S,'flying',X(9),3);c.keep=true;c.vx=1.6;S.pd={c,d:1};for(const x of[2.4,3.2,12.8])D.mk(S,'vase',X(x),H-.4);D.mk(S,'spice',X(5),H-.3);D.mk(S,'spice',X(13.8),H-.3);D.mk(S,'spice',X(13.9),H-.95);D.mk(S,'carpet',X(7.4),H-.2);D.mk(S,'scimitar',X(10.6),H-.2);D.mk(S,'melon',X(15),H-.4);D.mk(S,'melon',X(15.7),H-.4);D.mk(S,'crate',X(16),H-1.2);D.mk(S,'lamp',X(6.6),1.5,{rope:{x:X(6.6),y:0,len:1.5,hp:20}});D.mk(S,'lamp',X(11.4),1.5,{rope:{x:X(11.4),y:0,len:1.5,hp:20}});D.mk(S,'pole',X(9),H-.15);D.mk(S,'pot',X(4.2),H-.4)},
 step(S){const c=S.pd.c;if(c.dead)return;c.x+=c.vx*D.DT;const y=3+D.sin(S.t*.02)*.5;c.vy=(y-c.y)*60;c.y=y;c.a=D.sin(S.t*.02+1)*.07;if(c.x>S.R-2||c.x<S.L+2)c.vx=-c.vx,c.x=D.clamp(c.x,S.L+2,S.R-2);D.verts(c)}});
})(DuelSim);
