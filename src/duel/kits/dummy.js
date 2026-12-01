/* ===== THE DUMMY: takes the hits. No Stand, no health, no hard feelings. ===== */
(D=>{
D.kit('dummy',{id:'dummy',dummy:true,ownCover:true,temper:0,
 only:f=>f.mode==='attacks'?['barrage','punch','throw','guard']:[],
 init(S,f){f.mode=f.spec.user.id;f.k={hx:f.x,hy:5.2}},
 step(S,f){if(f.mode==='still'){f.vx+=(f.k.hx-f.x)*.012;f.vy+=(f.k.hy-f.y)*.016-D.UG/60*.9;f.vx*=.965;f.vy*=.965;f.cruise=0}}});
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).dummy={faces:1,cut:.02,face:[.5,.18,.26],calls:['',''],kj:['',''],frames:['slab','split','strip'],fist:['#d9a05f','#b37a3f'],hud(){},over(){},front(){}};
