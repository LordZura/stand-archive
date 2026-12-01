/* ===== STOPPED TIME: what walking about in it means, for anybody who can ===== */
(D=>{
const{ev,bump,norm,len,clamp}=D,H=D.H;
const SAY=108/* they say its name; by then nothing moves any more, and the seconds have not begun */;
/* stopped is not harmless: whatever was sharp or burning still is, for whoever walks into it. A rock is only a rock */
function scrape(S,f,o,q){q.hurtT=q.hurtT||{};const at=(id,x,y,d,obj,own)=>{if(S.over||S.lull>0||q.hurtT[id]&&q.n-q.hurtT[id]<70)return;q.hurtT[id]=q.n;const n=norm(f.x-x,f.y-y);bump(f,'scraped');D.hurt(S,f,d,{by:own?o.i:-1,kind:own?'thorn':'place',obj,x:x+n[0]*.3,y:y+n[1]*.3,dx:n[0],dy:n[1],force:.25,through:true});ev(S,{e:'scraped',i:f.i,x,y,obj,hot:d>0&&obj==='stove'})};
 for(const b of S.obs){if(b.dead||b.held>=0||b.hang_===S.stop||b.sharp<.5&&b.heat<.6||b.clear>.95)continue;if(len(b.x-f.x,b.y-f.y)>f.r*.8+b.br*.75)continue;at(b.id,b.x,b.y,8+14*Math.max(b.sharp>=.5?b.sharp:0,b.heat>=.6?b.heat*.9:0),b.type,false)}
 for(const p of S.patch){const d=p.nx?Math.abs(f.x-p.x):Math.abs(f.y-p.y),e=p.nx?Math.abs(f.y-p.y):Math.abs(f.x-p.x);if((p.sharp>.4||p.heat>.5)&&d<f.r+.18&&e<p.w)at('p'+p.id,f.x-p.nx*f.r,f.y-p.ny*f.r,8+14*Math.max(p.sharp,p.heat),p.sharp>.4?'spikes':'hot',false)}
 const h=o.kit.hazard?.(S,o);if(h&&len(h.x-f.x,h.y-f.y)<f.r*.8+h.r)at('trap',h.x,h.y,12+16*h.k,h.n,true);
 const F=S.flame;if(F&&F.h>.4&&Math.abs(f.x-F.x)<F.w/2+.3&&f.y>F.y-F.h&&f.y<F.y+.5)at('fire',F.x,f.y+.6,16,'stove',false)}
/* a place to stand beside them, with nothing sharp in the way if there is a choice */
function spot(S,f,o,s){let best=null;for(const k of[s,-s]){const x=o.x-k*1.9;if(x<S.L+1||x>S.R-1)continue;let c=k===s?0:.5;for(const b of S.obs)if(!b.dead&&b.held<0&&(b.sharp>=.5||b.heat>=.6)&&len(b.x-x,b.y-o.y)<f.r+b.br)c+=1;if(!best||c<best.c)best={c,x,k}}return best?[best.x,clamp(o.y,1,H-1)]:[clamp(o.x-s*1.9,S.L+1,S.R-1),clamp(o.y,1,H-1)]}
/* up to them, one side, the other side, and as many blows as there is time for */
function beat(S,f,o,q){const e=q.n;if(!q.at){q.hits=q.hits||[];q.at=spot(S,f,o,o.face||1)}
 else if(q.t===150&&q.there){q.at=spot(S,f,o,f.x>o.x?1:-1);q.there=false}
 const left=q.t,l=len(q.at[0]-f.x,q.at[1]-f.y);scrape(S,f,o,q);if(S.over||S.lull>0)return;
 if(l>.25&&!q.there){let d=norm(q.at[0]-f.x,q.at[1]-f.y);/* over them, not through them */if(q.hits.length&&len(o.x-f.x,o.y-f.y)<1.7)d=norm(d[0],d[1]+(f.y>2.6?-1.3:1.3));const v=Math.min(q.hits.length?11:7.5,l*8);f.vx=d[0]*v;f.vy=d[1]*v}
 else{q.there=true;f.vx=f.vy=0;const d=norm(o.x-f.x,o.y-f.y);f.tx=f.x+d[0]*.85;f.ty=f.y+d[1]*.85-.1;f.sk=700;
  if(left>20&&e%Math.max(3,Math.round(f.gap))===0){const x=o.x+(S.rand()-.5)*1.2,y=o.y+(S.rand()-.5)*1.4;q.hits.push([x,y]);ev(S,{e:'stillhit',i:f.i,x,y,n:q.hits.length})}
  if(left<=20){f.tx=f.x-d[0]*.5;f.ty=f.y-d[1]*.4-.4}}}
/* and everything arrives at once: every one of them, not only as many as a beating allows */
function land(S,f,o,h,last){const n=h.length,d=norm(o.x-f.x,o.y-f.y);if(!n||S.over||S.lull>0||o.phantom)return;o.lastBy=f.i;if(o.act)D.cancel(S,o);const pw=f.awake>0?f.awakeK:1,v=7.1*f.pw*pw,w=30*f.pw*pw;
 for(let j=0;j<n&&!S.over&&!S.lull&&D.foe(S,f)===o&&!o.out;j++){o.inv=0;D.hurt(S,o,v,{extra:v,by:f.i,kind:'stopped',x:h[j][0],y:h[j][1],dx:d[0],dy:d[1],stun:8,force:.2})}
 if(last&&!S.over&&!S.lull&&D.foe(S,f)===o&&!o.out){o.inv=0;D.hurt(S,o,w,{extra:w,by:f.i,kind:'finish',x:o.x-d[0]*.6,y:o.y-d[1]*.6,dx:d[0],dy:d[1]-.15,stun:22,launch:15.5,force:1})}}
D.TS={SAY,scrape,spot,beat,land};
})(DuelSim);
