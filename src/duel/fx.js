/* ===== DUEL, THE BLOWS: particles in the world's own metres, the camera, freezes and flashes ===== */
const DuelFx=(()=>{
const A=DuelArt,{K,PAP,TAU,cv}=A,r=(a,b)=>a+Math.random()*(b-a);
let P=[],lines=[],flashN=0,flashT=-1e9,cap=300;
const add=o=>{if(P.length>cap&&o.soft)return;if(P.length>cap+80)P.splice(0,20);o.t=o.t||0;P.push(o)};
const kc={};
function kana(txt,col){const k=txt+col;if(kc[k])return kc[k];const c=cv(87*[...txt].length+36,116),x=c.getContext('2d');x.font='400 76px "Dela Gothic One","Noto Sans CJK JP",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=20;x.strokeStyle=K;x.strokeText(txt,c.width/2,60);x.lineWidth=8;x.strokeStyle=PAP;x.strokeText(txt,c.width/2,60);x.fillStyle=col;x.fillText(txt,c.width/2,60);return kc[k]=c}
/* a plain word on a slip of ink: what just happened */
const tc={};function tag(txt,col){const k=txt+col;if(tc[k])return tc[k];const m=cv(8,8).getContext('2d'),ft='400 54px "League Gothic","Noto Sans CJK JP","Arial Narrow",sans-serif';m.font=ft;const w=Math.ceil(m.measureText(txt).width*1.06)+44,c=cv(w,74),x=c.getContext('2d');A.poly2(x,[[10,4],[w-2,0],[w-12,70],[0,74]]);x.fillStyle=K;x.fill();x.fillStyle=col;x.fillRect(9,64,w-24,4);x.font=ft;x.letterSpacing='2px';x.textBaseline='middle';x.fillText(txt,22,35);return tc[k]=c}
/* impact stars, number digits: drawn once, reused */
/* every small piece is a stamp: unit size 1 = 24 px */
const pc={};function stamp(kind,col){const k=kind+col;if(pc[k])return pc[k];const c=cv(80,80),x=c.getContext('2d');x.translate(40,40);x.scale(24,24);x.lineJoin='round';x.fillStyle=col;x.strokeStyle=K;x.beginPath();
 if(kind==='bit'){x.moveTo(-1,-.3);x.lineTo(.9,-.15);x.lineTo(.5,.4);x.lineTo(-.7,.3);x.closePath();x.lineWidth=.22;x.stroke()}
 else if(kind==='star'){for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?.45:1;x.lineTo(q*Math.cos(a),q*Math.sin(a))}x.closePath();x.lineWidth=.3;x.stroke()}
 else if(kind==='shard'){x.moveTo(-1,-.25);x.lineTo(1.4,0);x.lineTo(-.7,.35);x.closePath();x.lineWidth=.24;x.stroke()}
 else if(kind==='spark'){x.moveTo(-1.5,0);x.lineTo(1,-.28);x.lineTo(1.5,0);x.lineTo(1,.28);x.closePath()}
 else if(kind==='tear'){x.moveTo(1.6,0);x.quadraticCurveTo(.5,.75,-.4,.8);x.quadraticCurveTo(-1.1,.7,-1.1,0);x.quadraticCurveTo(-1.1,-.7,-.4,-.8);x.quadraticCurveTo(.5,-.75,1.6,0)}
 else x.arc(0,0,1,0,TAU);x.fill();return pc[k]=c}
const put=(x,p,kind,s,sx=s)=>{x.drawImage(stamp(kind,p.col),-1.667*sx,-1.667*s,3.333*sx,3.333*s)};
const sc={};function starS(col,col2){const k=col+col2;if(sc[k])return sc[k];return sc[k]=[0,1,2].map(()=>{const c=cv(200,200),x=c.getContext('2d'),n=9+(Math.random()*5|0),p=[],a0=r(0,TAU);for(let i=0;i<n*2;i++){const q=i%2?r(.3,.46):r(.72,1.12),a=a0+i*Math.PI/n;p.push([Math.cos(a)*q,Math.sin(a)*q])}x.translate(100,100);x.scale(82,82);A.poly2(x,p);x.lineJoin='miter';x.lineWidth=.11;x.strokeStyle=K;x.stroke();x.fillStyle=col;x.fill();x.scale(.62,.62);A.poly2(x,p);x.fillStyle=col2;x.fill();return c})}
const dc={};function digits(col){if(dc[col])return dc[col];return dc[col]=[...'0123456789'].map(d=>{const c=cv(48,84),x=c.getContext('2d');x.font='400 78px "League Gothic","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=12;x.strokeStyle=K;x.strokeText(d,24,44);x.fillStyle=col;x.fillText(d,24,44);return c})}
const F={
 burst(x,y,n,v,cols,o={}){for(let i=0;i<n;i++){const a=r(0,TAU),s=r(.25,1)*v;add({k:o.k||(i%3?'shard':'star'),x,y,vx:Math.cos(a)*s+(o.dx||0)*v*.4,vy:Math.sin(a)*s+(o.dy||0)*v*.4-1,g:o.g??14,drag:.96,rot:a,vr:r(-9,9),s:r(.06,.18)*(o.s||1),col:cols[i%cols.length],life:r(.3,.75),soft:1})}},
 star(x,y,s,col,o={}){const l=starS(col,o.col2||PAP);add({k:'impact',x,y,s,c:l[Math.random()*3|0],rot:r(0,TAU),life:o.life||.17})},
 ring(x,y,R,col,w=.16,life=.4){add({k:'ring',x,y,R,col,w,life})},
 dust(x,y,n,nx=0,ny=-1,s=1){for(let i=0;i<n;i++)add({k:'puff',x:x+r(-.3,.3),y:y+r(-.1,.1),vx:nx*r(.5,3)+r(-1.6,1.6),vy:ny*r(.5,2.4)+r(-.6,.4),g:-.6,drag:.92,s:r(.14,.34)*s,col:'#e9d9c6',life:r(.35,.8),rot:0,vr:0,soft:1})},
 ink(x,y,n,v,dx,dy,col=K){for(let i=0;i<n;i++){const a=Math.atan2(dy,dx)+r(-.7,.7),s=r(.3,1)*v;add({k:'ink',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,g:18,drag:.98,s:r(.04,.13),col,life:r(.3,.6),soft:1})}},
 bits(x,y,n,cols,R,o={}){for(let i=0;i<n;i++){const a=r(0,TAU),s=r(1.5,7)*(o.v||1);add({k:'bit',x:x+Math.cos(a)*R*r(0,.8),y:y+Math.sin(a)*R*r(0,.8),vx:Math.cos(a)*s+(o.dx||0),vy:Math.sin(a)*s-r(0,3)+(o.dy||0),g:16,drag:.985,rot:a,vr:r(-12,12),s:r(.07,.22),col:cols[i%cols.length],life:r(.6,1.3),floor:1,soft:i>6})}},
 spark(x,y,n,cols=['#fff3b0','#ffc21a','#ff7a1a'],v=7){for(let i=0;i<n;i++){const a=r(0,TAU),s=r(.3,1)*v;add({k:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1.5,g:12,drag:.96,s:r(.03,.06),col:cols[i%cols.length],life:r(.2,.5),soft:1})}},
 ember(x,y,col,o={}){add({k:'ember',x:x+r(-.3,.3)*(o.w||1),y,vx:r(-.4,.4),vy:r(-2.2,-.8),g:-1.5,drag:.985,s:r(.05,.13),col,life:r(.5,1.1),rot:0,vr:0,sway:r(1,3),soft:1})},
 kana(x,y,txt,s,col,o={}){add({k:'kana',c:kana(txt,col),x,y,vx:o.vx??r(-.5,.5),vy:o.vy??r(-1.4,-.5),g:0,drag:.95,rot:o.rot??r(-.28,.28),vr:r(-.1,.1),s,life:o.life||.8,n:[...txt].length,shake:o.shake||0})},
 streak(x,y,dx,dy,len,col,w=.09){add({k:'streak',x,y,dx,dy,len,col,w,life:.14,soft:1})},
 fist(id,cols,x0,y0,x1,y1,s,life=.16){add({k:'fist',f:A.fist(id,cols),x0,y0,x:x1,y:y1,s,life,rot:Math.atan2(y1-y0,x1-x0)})},
 num(x,y,n,s,col){add({k:'num',d:digits(col),n:String(n),x,y,vx:r(-.7,.7),vy:-2.6,g:3.2,drag:.97,s,life:1.05})},
 word(x,y,txt,col,s=.4){add({k:'word',c:tag(txt,col),x,y,vx:0,vy:-.9,g:0,drag:.93,s,life:.95})},
 mring(x,y,a,s){add({k:'mring',x,y,a,s,life:.26})},
 ghost(fig,x,y,face,life=.22,al=.4){if(fig)add({k:'ghost',fig,x,y,face,life,al,soft:1})},
 slash(x,y,rot,s,col){add({k:'slash',x,y,rot,s,col,life:.22})},
 flame(x,y,w){add({k:'flame',x:x+r(-w,w),y,vx:r(-.3,.3),vy:r(-4.6,-2.4),g:-3,drag:.985,s:r(.1,.26),col:['#ffe14a','#ff9d2e','#ff5a1a','#e0218a'][Math.random()*4|0],life:r(.25,.55),rot:0,vr:0,soft:1})},
 lines(sx,sy,n,life,col=K,inw=0){if(still())return;lines.push({x:sx,y:sy,t:0,life,col,l:Array.from({length:Math.round(n*.5)},()=>({a:r(0,TAU),w:r(.006,.03),r:r(.16,.42)})),inw})},
 flash(n=1){if(still()||F.dim===0)return;const t=performance.now();if(t-flashT<360)return;flashT=t;flashN=n},
 /* the ground under everything has moved */
 shift(dx){for(const p of P){p.x+=dx;if(p.x0!==undefined)p.x0+=dx}},
 clear(){P=[];lines=[];flashN=0},
 /* for a picture: no flash, no speed lines, and the stars of an impact already small */
 calm(){lines=[];flashN=0;for(const p of P)if(p.k==='impact')p.s*=.62},get n(){return P.length},set cap(v){cap=v}};
/* loud things go behind the fighters; blows, numbers and words in front */
const back=p=>p.k==='puff'||p.k==='ring'||p.k==='kana'&&!p.shake&&p.s<1.2;
function draw(x,dt,floorY,layer){
 if(layer===0){const keep=[];for(const p of P){p.t+=dt;if(p.t>=p.life)continue;keep.push(p);
  if(p.vx!==undefined){p.vy+=(p.g||0)*dt;const d=Math.pow(p.drag||1,dt*60);p.vx*=d;p.vy*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.vr)p.rot+=p.vr*dt;if(p.floor&&p.y>floorY-p.s*.3&&p.vy>0){p.y=floorY-p.s*.3;p.vy*=-.35;p.vx*=.7;p.vr*=.5}}}P=keep}
 for(const p of P){if((back(p)?0:1)!==layer)continue;const k=p.t/p.life;
  switch(p.k){
  case'impact':{const e=k<.35?.5+k/.35*.6:1.1-(k-.35)*.5;x.save();x.translate(p.x,p.y);x.scale(p.s*e,p.s*e);x.globalAlpha=k>.7?(1-k)/.3:1;x.rotate(p.rot);x.drawImage(p.c,-1.22,-1.22,2.44,2.44);x.restore();break}
  case'ring':x.globalAlpha=1-k;x.lineWidth=p.w*(1-k)+.02;x.strokeStyle=p.col;x.beginPath();x.arc(p.x,p.y,p.R*(1-Math.pow(1-k,3)),0,TAU);x.stroke();break;
  case'puff':{x.globalAlpha=(1-k)*.55;const s=p.s*(.6+k*1.2);x.drawImage(stamp('dot',p.col),p.x-1.667*s,p.y-1.667*s,3.333*s,3.333*s);break}
  case'ink':{const v=Math.hypot(p.vx,p.vy);x.globalAlpha=1;x.save();x.translate(p.x,p.y);x.rotate(Math.atan2(p.vy,p.vx));put(x,p,'dot',p.s*(1-k*.4),p.s*(1+v*.14)*(1-k*.4));x.restore();break}
  case'spark':{x.globalAlpha=1-k*k;const v=Math.hypot(p.vx,p.vy);x.save();x.translate(p.x,p.y);x.rotate(Math.atan2(p.vy,p.vx));put(x,p,'spark',p.s*1.6,Math.max(p.s,v*.018));x.restore();break}
  case'ember':x.globalAlpha=1-k;x.fillStyle=p.col;x.save();x.translate(p.x+Math.sin(p.t*8+p.sway*5)*.12,p.y);x.rotate(.78);x.fillRect(-p.s/2,-p.s/2,p.s*(1-k*.5),p.s*(1-k*.5));x.restore();break;
  case'flame':x.globalAlpha=(1-k)*.9;x.save();x.translate(p.x,p.y);x.rotate(Math.atan2(p.vy,p.vx));put(x,p,'tear',p.s*.8*(1-k*.8),p.s*1.2*(1-k*.4));x.restore();break;
  case'streak':x.globalAlpha=1-k;x.strokeStyle=p.col;x.lineWidth=p.w*(1-k*.6);x.lineCap='butt';x.beginPath();x.moveTo(p.x-p.dx*p.len*(1-k*.6),p.y-p.dy*p.len*(1-k*.6));x.lineTo(p.x,p.y);x.stroke();break;
  case'fist':{const e=1-Math.pow(1-Math.min(1,k*2.2),2),X=p.x0+(p.x-p.x0)*e,Y=p.y0+(p.y-p.y0)*e;x.globalAlpha=k>.6?(1-k)/.4:1;x.save();x.translate(X,Y);x.rotate(p.rot);if(Math.abs(p.rot)>Math.PI/2)x.scale(1,-1);x.scale(p.s,p.s);x.drawImage(p.f.c,-p.f.ox,-p.f.oy,p.f.w,p.f.h);x.restore();break}
  case'num':{const u=p.s*(k<.1?.6+k*6:1.2-Math.min(.2,(k-.1))),w=u*.37;x.globalAlpha=k>.7?(1-k)/.3:1;[...p.n].forEach((d,j)=>x.drawImage(p.d[+d],p.x+(j-p.n.length/2)*w,p.y-u/2,u*.571,u));break}
  case'word':{const s=p.s*(k<.1?.6+k*5:1.1-Math.min(.1,(k-.1)*.6)),w=s*p.c.width/p.c.height;x.globalAlpha=k>.75?(1-k)/.25:1;x.drawImage(p.c,p.x-w/2,p.y-s/2,w,s);break}
  case'mring':{const e=1-Math.pow(1-Math.min(1,k*3),3);x.globalAlpha=k>.6?(1-k)/.4:1;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.scale(.36,1);for(const[c,w]of[[K,.17],['#e6b422',.11],['#a6ffd2',.035]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.arc(0,0,p.s*e,0,TAU);x.stroke()}x.fillStyle='rgba(110,255,190,.4)';x.fill();x.restore();break}
  case'ghost':x.globalAlpha=(1-k)*p.al;x.save();x.translate(p.x,p.y);x.scale(p.face*p.fig.faces,1);x.drawImage(p.fig.glow,-p.fig.w/2,-p.fig.h/2,p.fig.w,p.fig.h);x.restore();break;
  case'slash':{const e=Math.min(1,k*3),w=.16*p.s*(k<.3?1:1-(k-.3)/.7);x.globalAlpha=1;x.save();x.translate(p.x,p.y);x.rotate(p.rot);for(const[c,m]of[[K,1.9],[p.col,1.2],['#fff',.5]]){x.fillStyle=c;x.beginPath();x.moveTo(-p.s,0);x.quadraticCurveTo(-p.s+p.s*e,-w*m-.1*p.s,-p.s+2*p.s*e,0);x.quadraticCurveTo(-p.s+p.s*e,w*m-.1*p.s,-p.s,0);x.fill()}x.restore();break}
  case'kana':{const s=p.s*(k<.12?.5+k/.12*.62:1.12-Math.min(.12,(k-.12)*.6)),h=s,w=s*p.c.width/p.c.height;x.globalAlpha=k>.75?(1-k)/.25:1;x.save();x.translate(p.x+(p.shake?r(-p.shake,p.shake):0),p.y+(p.shake?r(-p.shake,p.shake):0));x.rotate(p.rot);x.drawImage(p.c,-w/2,-h/2,w,h);x.restore();break}
  case'bit':x.globalAlpha=k>.7?(1-k)/.3:1;x.save();x.translate(p.x,p.y);x.rotate(p.rot);put(x,p,'bit',p.s);x.restore();break;
  default:{x.globalAlpha=k>.65?(1-k)/.35:1;x.save();x.translate(p.x,p.y);x.rotate(p.rot);put(x,p,p.k==='star'?'star':'shard',p.s*(1-k*.4));x.restore()}}}
 x.globalAlpha=1}
/* in screen pixels, over everything */
function over(x,w,h,dt){const D=Math.hypot(w,h);lines=lines.filter(l=>(l.t+=dt)<l.life);for(const l of lines){const k=l.t/l.life,e=1-Math.pow(1-k,2);x.globalAlpha=k<.6?1:(1-k)/.4;x.fillStyle=l.col;for(const q of l.l){const r0=D*(q.r+(l.inw?(1-e)*.25:e*.28)),r1=D*1.1;x.beginPath();x.moveTo(l.x+r0*Math.cos(q.a),l.y+r0*Math.sin(q.a));x.lineTo(l.x+r1*Math.cos(q.a-q.w),l.y+r1*Math.sin(q.a-q.w));x.lineTo(l.x+r1*Math.cos(q.a+q.w),l.y+r1*Math.sin(q.a+q.w));x.fill()}}x.globalAlpha=1;
 if(flashN>0){flashN--;x.globalCompositeOperation='difference';x.fillStyle='#fff';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'}}
function warm(cols){for(const c of cols.slice(0,2))for(const t of['バキ','ドッ','ガッ','ゴッ','ドゴォ','バキィ','ズドン','ドグォ','ドドド','ドゴォン','ズガァン'])kana(t,c);for(const t of['ドド','ガガ','バババ','ゴ','ガシャン','パリン','ゴン','ガッ'])kana(t,PAP);for(const c of cols){starS(c,PAP);digits(c);for(const t of['ドド','ガガ','バババ','ゴ'])kana(t,c)}starS(PAP,PAP);starS('#ffe14a',PAP)}
/* separate layers of effects, so two clips side by side keep their own */const sets={};let cur='main';function use(k){if(k===cur)return;sets[cur]={P,lines,flashN,flashT};cur=k;const q=sets[k]||{P:[],lines:[],flashN:0,flashT:-1e9};P=q.P;lines=q.lines;flashN=q.flashN;flashT=q.flashT}
return{...F,warm,use,digits,tag,kc2:kana,get n(){return P.length},set cap(v){cap=v},draw,over,kc:kana}
})();
