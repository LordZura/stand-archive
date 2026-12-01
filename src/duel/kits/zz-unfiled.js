/* ===== THE UNFILED: Stands that were only ever sketched. Nobody stands behind them. Only on the road ===== */
(D=>{
const{begin,ready,spend,bump,ev,gapTo,threat,len,norm,clamp}=D,W=D.W,H=D.H;
const base=(x)=>({beast:true,skip:['barrage','feint','wreck','sever',...(x.skip||[])],temper:x.temper||0,
 init(S,f){f.k={};f.maxhp=x.hp;f.hp=x.hp;f.r=D.UR*(x.r||1);f.pw*=x.pw||1;f.reach=x.reach||1.5;f.cruise=x.cruise||5.4;f.evade=x.evade||0;f.knock=x.knock||1.15;f.awakeAt=-1;f.big=x.big||1;f.cd.barrage=1e9;f.energy=60;x.init?.(S,f)},
 mood:x.mood,step(S,f,o){f.cd.barrage=1e9;f.sx+=(f.x-f.sx)*.5;f.sy+=(f.y-.2-f.sy)*.5;x.step?.(S,f,o)},leave:x.leave,after:x.after,acts:x.acts,rules:x.rules||[]});
const K_={
 /* walks up, hits */
 husk:base({hp:210,pw:.55,reach:1.5,cruise:5,temper:.35}),
 /* low and fast */
 hound:base({hp:150,pw:.5,reach:1.25,cruise:8.2,evade:.14,r:.85,temper:.6,skip:['throw'],acts:{lunge:{start(S,f,a){f.cd.lunge=110;spend(f,6);ev(S,{e:'wind',i:f.i,kind:'punch',w:8})},step(S,f,a){const o=D.foe(S,f),d=norm(o.x-f.x,o.y-f.y);if(a.t<9){f.vx*=.8;f.vy*=.8;return false}if(a.t===9){f.vx=d[0]*15;f.vy=d[1]*13;ev(S,{e:'dodge',i:f.i,x:f.x,y:f.y})}if(!a.hit&&gapTo(f,o)<.95){a.hit=true;D.strike(S,f,o,{dmg:24,kind:'punch',stun:8,force:.3});f.vx=-d[0]*5;f.vy=-4}return a.t>30}}},rules:[{id:'lunge',w:(S,f,o)=>ready(f,'lunge')&&f.energy>8&&gapTo(f,o)<5.5&&gapTo(f,o)>1?4.4:0,do:(S,f)=>begin(S,f,'lunge')}]}),
 /* keeps away and throws what it tears off itself */
 slinger:base({hp:140,pw:.8,reach:1.3,cruise:5.4,temper:-.8,skip:['punch'],mood:(S,f,o)=>gapTo(f,o)<4?-.5:.2,acts:{sling:{start(S,f,a){f.cd.sling=100;spend(f,7);ev(S,{e:'wind',i:f.i,kind:'punch',w:12})},step(S,f,a){const o=D.foe(S,f);f.hang=1;if(a.t===13&&S.obs.length<32){const b=D.mk(S,S.rand()<.35?'card':'pebble',f.x+f.face*.8,f.y-.6),d=D.aim(S,f,b.x,b.y,o,13.5,1.3);D.launch(S,f,b,d[0],d[1],13.5);bump(f,'throws');ev(S,{e:'throw',i:f.i,x:b.x,y:b.y,type:b.type,dx:d[0],dy:d[1],v:13,m:1})}return a.t>22}}},rules:[{id:'sling',w:(S,f,o)=>ready(f,'sling')&&f.energy>9&&gapTo(f,o)>1.6?4:0,do:(S,f)=>begin(S,f,'sling')}]}),
 /* too much of it */
 brute:base({hp:560,pw:.95,reach:2.1,cruise:4.4,r:1.22,big:1.3,knock:.55,temper:.4,rules:[{id:'ora',w:(S,f,o)=>ready(f,'ora')&&ready(f,'punch')&&f.energy>12&&gapTo(f,o)<f.reach+.4?3.8:0,do(S,f){f.cd.ora=200;begin(S,f,'punch',{kind:'hammer',w:24,dmg:50,stun:18,launch:13,force:.85,cost:12,cdn:80})}}]}),
 /* burns down, and goes off */
 wick:base({hp:95,pw:.4,reach:1,cruise:6.6,r:.85,temper:.9,skip:['throw','punch','guard'],init(S,f){f.k.f=0},step(S,f,o){const k=f.k;if(S.over||f.out)return;if(k.f>0){k.f++;f.vx*=.9;if(k.f%10===0)ev(S,{e:'fizz',i:f.i,x:f.x,y:f.y});if(k.f>46){k.f=-1;D.blast(S,f.x,f.y,2.3,62,f.i,{safe:true,kind:'place',obj:'wick'});if(!S.over&&!f.out){f.inv=0;D.hurt(S,f,9999,{extra:9999,by:f.i,kind:'place',obj:'wick',x:f.x,y:f.y,dx:0,dy:-1,through:true})}}}else if(!k.f&&f.stun<=0&&gapTo(f,o)<1.2&&S.t>60){k.f=1;ev(S,{e:'fizz',i:f.i,x:f.x,y:f.y,first:true})}}})};
for(const id in K_)D.kit(id,{...K_[id],id});
})(DuelSim);
/*SHOW*/
for(const id of['husk','hound','slinger','brute','wick'])(globalThis.DuelLook=globalThis.DuelLook||{})[id]={faces:1,cut:0,face:[.5,.2,.3],calls:['',''],kj:['',''],frames:['slab'],fist:['#f1e8dc','#8d7ba6'],hud(){},over(){},front(){},beast:true};
