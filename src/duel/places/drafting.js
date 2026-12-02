/* ===== DRAWING OFFICE: EVOLUTION's own ground. Parts for nearly every idea, never far away, and more on the way */
(D=>{
const PARTS=['gear','coil','saw','rope','pipe','coin'],TUBE=[4,9,14];
D.place('drafting',{id:'drafting',home:'evolution',name:'Drawing Office',jp:'製図室',line:'Nothing in it is finished.',why:'Gears, springs, blades, pipe, rope and small change: something hard, something long, something that springs and something that ties, in reach of wherever it stands. What is used up is sent down the tubes again.',chip:'chip',
 setup(S){const X=S.mx,H=D.H;for(const[k,x,y]of[['hubcap',2.4,.36],['pipe',3.6,.12],['gear',4.8,.52],['coil',5.8,.42],['coin',6.5,.2],['rope',7.2,.2],['saw',8.3,.5],['gear',9.3,.52],['wrench',10.2,.14],['coil',11,.42],['coin',11.8,.2],['rope',12.5,.2],['gear',13.4,.52],['chain',14.3,.2],['coil',15.2,.42]])D.mk(S,k,X(x),H-y);S.pd={c:240,next:null}},
 step(S){const p=S.pd,X=S.mx;if(p.next&&--p.next.t<=0){const q=p.next;p.next=null;D.mk(S,q.k,q.x,.4,{vy:4,w:(S.rand()-.5)*5});D.ev(S,{e:'delivered',x:q.x,y:.5,type:q.k})}
  if(--p.c<=0){p.c=200+Math.floor(S.rand()*60);if(S.sudden||S.obs.length>=17)return;let few=99,l=[];for(const k of PARTS){const n=S.obs.filter(b=>!b.dead&&b.type===k).length;if(n<few){few=n;l=[k]}else if(n===few)l.push(k)}const k=l[Math.floor(S.rand()*l.length)],x=X(TUBE[Math.floor(S.rand()*3)]);p.next={k,x,t:44};D.ev(S,{e:'tube',x,y:.3})}}});
})(DuelSim);
