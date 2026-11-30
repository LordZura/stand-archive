/* ===== CLAYMORE: takes the blow, keeps it, gives it back ===== */
(D=>{
const{begin,ready,spend,bump,check,ev,gapTo,threat,len}=D;
const ORD=24,CAP=3,LIFE=600,OVER=150;
D.kit('claymore',{id:'claymore',
 init(S,f){f.k={ch:[],fill:0,crack:0,form:'',formT:0,took:0,gave:0,press:[]}},
 step(S,f){const k=f.k;for(const c of k.ch)c.t--;const n=k.ch.length;k.ch=k.ch.filter(c=>c.t>0);if(k.ch.length<n)ev(S,{e:'fade',i:f.i});
  if(k.crack>0&&--k.crack===0)ev(S,{e:'mend',i:f.i});if(k.formT>0&&--k.formT===0)k.form='';
  check(S,k.ch.length<=CAP,'claymore charges');check(S,k.gave<=k.took+.001,'claymore gave more than it took');for(const c of k.ch)check(S,c.t<=LIFE,'claymore charge age')},
 /* the clay stands close: it catches much of what comes from the front, and everything while it guards */
 struck(S,f,d,info){const k=f.k;if(info.kind==='pressure'||info.kind==='burn')return d;
  if(k.crack>0)return d*1.15;
  const barr=info.kind==='barrage',near=info.blocked||(f.act&&f.act.n==='barrage')||(info.front&&S.rand()<(barr?.7:.55));if(!near)return d;
  if(k.form==='shell'&&info.obj){info.soak=.6;return d*.55}
  if(info.raw>OVER){k.ch=[];k.fill=0;k.crack=300;bump(f,'overload');ev(S,{e:'overload',i:f.i,x:info.x,y:info.y});return d*1.1}
  const aw=f.awake>0?1.8:1,keep=d*.36;k.took+=keep;info.soak=keep/d;k.fill+=keep*aw;k.press.push({x:(info.x-f.sx),y:(info.y-f.sy),t:18,f:info.force||.2});if(k.press.length>5)k.press.shift();
  bump(f,'soak');
  if(k.fill>=ORD*.62){if(k.ch.length<CAP){const e=Math.min(k.fill,k.took-k.gave-k.ch.reduce((s,c)=>s+c.e,0));k.ch.push({e:Math.max(0,e),t:LIFE});k.fill=0;bump(f,'charge');ev(S,{e:'charge',i:f.i,n:k.ch.length,x:info.x,y:info.y})}
   else if(info.raw>95&&S.rand()<.4){k.ch=[];k.fill=0;k.crack=300;bump(f,'overload');ev(S,{e:'overload',i:f.i,x:info.x,y:info.y});return d}
   else k.fill=ORD*.6}
  return d-keep},
 /* whatever is stored goes out with the blow */
 release(S,f,a){const k=f.k;if(!k.ch.length||a.kind==='longarm')return 0;const fin=a.n==='barrage',old=k.ch.some(c=>c.t<150);
  if(!fin&&k.ch.length<2&&!old&&D.foe(S,f).hp>140&&S.rand()<.4)return 0;
  let e=0;for(const c of k.ch)e+=c.e;const n=k.ch.length;k.ch=[];k.gave+=e;bump(f,'release');ev(S,{e:'release',i:f.i,n,d:e,x:f.sx,y:f.sy});return e},
 awaken(S,f){f.k.crack=0},
 acts:{
  pound:{start(S,f,a){f.cd.pound=420;spend(f,16);ev(S,{e:'call',i:f.i,ab:0,x:f.x,y:f.y})},
   step(S,f,a){const o=D.foe(S,f);f.hang=2;f.tx=f.x+f.face*.6;f.ty=a.t<18?f.y-1.4:f.y+1;f.sk=a.t<18?240:1800;
    if(a.t===21){const k=f.k;let e=0;for(const c of k.ch)e+=c.e;const n=k.ch.length;k.ch=[];k.gave+=e;bump(f,'release');ev(S,{e:'release',i:f.i,n,d:e,x:f.x,y:f.y,wave:1});const R=3.3,g=gapTo(f,o);
     if(g<R){const q=D.norm(o.x-f.x,o.y-f.y);o.lastBy=f.i;D.hurt(S,o,12+e,{by:f.i,kind:'release',x:o.x-q[0]*.6,y:o.y-q[1]*.6,dx:q[0],dy:q[1]-.25,stun:14,launch:10+Math.min(5,e/40),force:Math.min(1,.4+e/160)})}
     for(const b of S.obs){const dx=b.x-f.x,dy=b.y-f.y,l=len(dx,dy);if(b.fix||l>R+.6||!l)continue;D.wake(b);b.stuck=0;b.owner=f.i;b.ownT=S.t-10;const v=Math.min(13,(4+e*.09)/Math.sqrt(.5+b.m*.4));b.vx+=dx/l*v;b.vy+=dy/l*v-2;b.w+=(S.rand()-.5)*10}}
    return a.t>34}}},
 rules:[
  {id:'hammer',w(S,f,o){return ready(f,'hammer')&&ready(f,'punch')&&f.energy>14&&gapTo(f,o)<f.reach+.35?(f.k.ch.length?4.2:2.6):0},do(S,f){f.cd.hammer=260;f.k.form='hammer';f.k.formT=46;bump(f,'mold');ev(S,{e:'mold',i:f.i,form:'hammer'});begin(S,f,'punch',{kind:'hammer',w:f.wind+9,dmg:56*f.pw,stun:20,launch:9.5,force:.75,cost:12,cdn:70})}},
  {id:'longarm',w(S,f,o){const g=gapTo(f,o);return ready(f,'longarm')&&ready(f,'punch')&&f.energy>10&&g>f.reach&&g<f.reach+1.25?3.4:0},do(S,f){f.cd.longarm=190;f.k.form='long';f.k.formT=34;bump(f,'mold');ev(S,{e:'mold',i:f.i,form:'long'});begin(S,f,'punch',{kind:'longarm',reach:f.reach+1.3,dmg:27*f.pw,stun:12,cost:8})}},
  {id:'shell',reflex:1,p:.5,w(S,f){const t=threat(S,f);return ready(f,'shell')&&f.energy>10&&t&&(t.b.x-f.x)*f.face>0&&t.d>9?5:0},do(S,f){f.cd.shell=200;f.k.form='shell';f.k.formT=44;bump(f,'mold');ev(S,{e:'mold',i:f.i,form:'shell'});begin(S,f,'guard',{len:40})}},
  {id:'brace',w(S,f,o){return ready(f,'brace')&&ready(f,'guard')&&f.energy>14&&f.k.ch.length<3&&f.k.crack<=0&&gapTo(f,o)<4&&(o.act||!ready(f,'barrage'))?2.4:0},do(S,f){f.cd.brace=170;begin(S,f,'guard',{len:40})}},
  {id:'pound',w(S,f,o){const k=f.k;return ready(f,'pound')&&f.energy>18&&k.ch.length>1&&gapTo(f,o)<3.1?k.ch.length*1.5:0},do:(S,f)=>begin(S,f,'pound')}]});
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).claymore={text:'qw9zuo',faces:1,face:[.45,.085,.13],calls:['Pressure Storage','Molding'],kj:['蓄圧','成形'],frames:['slab','split','strip'],fist:['#c8623a','#e07d4e'],
 hint:{x:0,y:0,w:508,h:1517},spots:[[.2,.16],[.5,.06],[.42,.52]],
 /* three spirals, one for each charge it holds */
 hud(x,f,w,h,t){const A=DuelArt;for(let i=0;i<3;i++){const c=f.k.ch[i],X=26+i*46,Y=h/2;x.save();x.translate(X,Y);x.rotate(c?t*2.4:0);x.lineCap='round';for(const[col,lw]of[[A.K,10],[c?'#7ff0e0':'#6b5a7c',5]]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();for(let k=0;k<40;k++){const a=k*.36,r=1+k*.4;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.stroke()}x.restore();if(c){x.strokeStyle='#ffc21a';x.lineWidth=3;x.beginPath();x.arc(X,Y,20,-Math.PI/2,-Math.PI/2+A.TAU*c.t/600);x.stroke()}}
  if(f.k.crack>0){x.strokeStyle='#ff2e88';x.lineWidth=4;x.beginPath();x.moveTo(4,10);x.lineTo(50,30);x.lineTo(70,12);x.lineTo(110,34);x.lineTo(148,14);x.stroke()}},
 /* drawn over the figure: lit spirals, cracks */
 over(x,f,w,h,t){const A=DuelArt,S=DuelLook.claymore.spots;f.k.ch.forEach((c,i)=>{const[a,b]=S[i],r=.15+.03*Math.sin(t*9+i);const C=DuelLook.claymore;if(!C.sp){const c=C.sp=A.cv(96,96),y=c.getContext('2d');y.translate(48,48);y.lineCap='round';for(const[col,lw]of[['#0a5a54',17],['#7ff0e0',11],['#ffffff',4]]){y.strokeStyle=col;y.lineWidth=lw;y.beginPath();for(let k=0;k<60;k++){const q=k*.22,e=38*k/60;y.lineTo(Math.cos(q)*e,Math.sin(q)*e)}y.stroke()}}x.save();x.translate(a*w-w/2,b*h-h/2);x.rotate(t*3);x.drawImage(C.sp,-r*1.25,-r*1.25,r*2.5,r*2.5);x.restore()});
  if(f.k.crack>0){x.strokeStyle=A.K;x.lineJoin='bevel';for(const[lw,col]of[[.085,A.K],[.03,'#ff8a4a']]){x.lineWidth=lw;x.strokeStyle=col;x.beginPath();for(const p of[[[-.3,-.35],[-.1,-.2],[-.18,-.02],[.08,.1],[0,.3]],[[.3,-.3],[.12,-.1],[.2,.06],[.02,.2]],[[-.1,-.2],[.1,-.28],[.16,-.42]]])p.forEach((q,i)=>i?x.lineTo(q[0]*w*.8,q[1]*h*.8):x.moveTo(q[0]*w*.8,q[1]*h*.8));x.stroke()}}},
 front(x,f,X,Y,t){const A=DuelArt;if(f.k.form==='shell'&&f.k.formT>0){x.save();x.translate(X+f.face*.95,Y+.1);x.scale(f.face,1);const k=Math.min(1,(44-f.k.formT)/6);x.scale(k,.6+.4*k);const cres=()=>{x.beginPath();x.arc(-.9,0,1.62,-.98,.98);x.quadraticCurveTo(.42,.62,.42,0);x.quadraticCurveTo(.42,-.62,Math.cos(-.98)*1.62-.9,Math.sin(-.98)*1.62);x.closePath()};cres();x.lineJoin='round';x.lineWidth=.16;x.strokeStyle=A.K;x.stroke();x.fillStyle='#b4512d';x.fill();x.save();cres();x.clip();x.fillStyle='#f4e6c8';for(const[a,b]of[[-.9,-.36],[-.26,.26],[.36,.9]]){x.beginPath();x.arc(-.9,0,1.66,a,b);x.arc(-.9,0,1.4,b,a,true);x.fill()}x.fillStyle='#7a2f1c';x.fillRect(.36,-1.2,.12,2.4);x.strokeStyle=A.K;x.lineWidth=.035;x.beginPath();for(const a of[-.31,.31]){x.moveTo(-.9+Math.cos(a)*1.3,Math.sin(a)*1.3);x.lineTo(-.9+Math.cos(a)*1.7,Math.sin(a)*1.7)}x.stroke();x.restore();x.strokeStyle=A.K;x.lineWidth=.04;x.beginPath();for(let q=0;q<30;q++){const a=q*.42,r=.02+q*.0052;x.lineTo(.57+Math.cos(a)*r*.7,Math.sin(a)*r)}x.stroke();x.restore()}}};
