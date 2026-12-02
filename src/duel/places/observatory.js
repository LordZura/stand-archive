/* ===== OBSERVATORY: PARALLAX's own ground. Hardly anything to throw, hardly any weight, and six points on the compass nobody wants to be sent to */
(D=>{
D.place('observatory',{id:'observatory',home:'parallax',name:'Observatory',jp:'天文台',line:'Everything in it is on its way somewhere.',why:'Almost nothing to throw and almost no weight, so whoever is hit goes on going. Six brass points stand out of the floor, the ceiling and the walls, and only one of them chooses where other people end up.',chip:false,gy:D.G*.3,uy:D.UG*.5,
 setup(S){const X=S.mx,H=D.H;S.gy=this.gy;S.uy=this.uy;for(const[x,y,a]of[[4.4,H-.7,0],[13.6,H-.7,0],[6.4,.7,0],[11.6,.7,0],[.7,4.2,1.5708],[17.3,4.2,1.5708]]){const b=D.mk(S,'gnomon',x,y,{a});b.keep=true}for(const[x,y,v]of[[7,3,1],[11,5,-1],[9,2,1]])D.mk(S,'comet',X(x),y,{vx:2.4*v*S.ms,vy:1.1*v});S.pd={}},
 /* three small worlds, kept on their way round the middle */
 step(S){if(S.t%24===0)for(const b of S.obs){if(b.type!=='comet'||b.fix||b.held>=0||b.rope)continue;const dx=b.x-9,dy=(b.y-4)*1.9,l=D.len(dx,dy)||1;if(D.len(b.vx,b.vy)>4)continue;D.wake(b);b.idle=0;b.vx+=(-dy/l*2.6*S.ms-b.vx)*.3-dx/l*(l>5.4?.5:0);b.vy+=(dx/l*1.4*S.ms-b.vy)*.3-dy/l*(l>4.6?.35:0)}}});
})(DuelSim);
