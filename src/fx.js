/* ===== MOTION: painted grounds, particles, set pieces ===== */
/* phones get a layout of their own (src/phone.js, src/phone.css); wider screens never enter any branch that asks this */
const PHQ=matchMedia('(max-width:700px),(min-width:701px) and (max-width:900px) and (min-height:521px)'),phone=()=>PHQ.matches,fine=()=>phone()?Math.min(2,devicePixelRatio||1):1;
const FRAMING=(()=>{try{return parent!==window&&/[?&]frame=1/.test(location.search)&&!!parent.STUDIO}catch{return false}})();if(FRAMING)document.body.classList.add('framing');
const still=()=>calmMQ.matches||FRAMING,calmMQ=matchMedia('(prefers-reduced-motion:reduce)');
const rand=(a,b)=>a+Math.random()*(b-a);
let ptr={x:innerWidth/2,y:innerHeight/2};
const mid=e=>{const b=e.getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2}};
/* shake only the piece of page you are looking at, so the rest never has to be redrawn */
function shake(a=7,ms=260,el){if(still())return;el=el||document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('.hero,.uh,.sec,.mast,.grid,.forge')||document.querySelector('.hero,.uh,.mast,.forge');if(!el)return;const k=[];for(let i=0;i<7;i++)k.push({translate:i===6?'0 0':rand(-a,a)*(1-i/7)+'px '+rand(-a,a)*(1-i/7)+'px'});el.animate(k,{duration:ms,easing:'linear'})}
let beats=[];const beat=(ms,f)=>beats.push(setTimeout(f,ms)),hush=()=>{beats.forEach(clearTimeout);beats=[]};

/* ---- the painted ground ---- */
const C_USERS=['#b3123f','#19c9d3','#ffc21a','#fdf4e1'],C_HOME=['#4b1497','#ffc21a','#ff2e88','#19d3c5'],C_FORGE=['#a80f2d','#f2b705','#19d3c5','#fdf4e1'];
let pal=C_HOME;
const Ground=(()=>{
  let seed=4,kind=0,key='',front=null,anim=null,wait=0;
  /* everything above the base colour; also used, transparent, over a Stand's own backdrop */
  function ink(x,W,H,[g1,g2,p,q],seed,kind,tile,base){
    const R=rng(seed*7919+13),f=seed%2,fx=W*(f?.8:.2)+R()*W*.06,fy=H*(.3+R()*.35),D=Math.hypot(W,H);
    if(base){x.fillStyle=g1;x.fillRect(0,0,W,H);x.fillStyle='rgba(20,10,31,.2)';for(let i=0;i<26;i++){const a=i*Math.PI/13+R()*.08,w=.05+R()*.07;x.beginPath();x.moveTo(fx,fy);x.lineTo(fx+D*Math.cos(a),fy+D*Math.sin(a));x.lineTo(fx+D*Math.cos(a+w),fy+D*Math.sin(a+w));x.fill()}}
    const s0=W*(.5+R()*.12),s1=s0-(f?-1:1)*W*(.18+R()*.1),reg=()=>{x.beginPath();if(f){x.moveTo(0,0);x.lineTo(W-s0,0);x.lineTo(W-s1,H);x.lineTo(0,H)}else{x.moveTo(s0,0);x.lineTo(W,0);x.lineTo(W,H);x.lineTo(s1,H)}x.closePath()};
    x.save();reg();x.fillStyle=g2;x.fill();x.clip();x.globalAlpha=.3;x.fillStyle=INK;
    if(tile){x.globalAlpha=.26;const T=118;for(let yy=-1;yy*T<H+T;yy++)for(let xx=-1;xx*T<W+T;xx++){x.save();x.translate(xx*T+(yy&1?T/2:0),yy*T);x.rotate(-.22);x.drawImage(tile,-33,-33,66,66);x.restore()}}
    else{const T=kind===1?76:88;
    for(let yy=-1;yy*T<H+T;yy++)for(let xx=-1;xx*T<W+T;xx++){const X=xx*T+(yy&1?T/2:0),Y=yy*T;x.beginPath();
      if(kind===0){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?9:24;x.lineTo(X+r*Math.cos(a),Y+r*Math.sin(a))}}
      else if(kind===1){x.moveTo(X,Y-T);x.lineTo(X+T/2,Y);x.lineTo(X,Y+T);x.lineTo(X-T/2,Y);if(yy&1)continue}
      else if(kind===2){x.moveTo(X,Y-26);x.lineTo(X+14,Y+8);x.lineTo(X+3,Y+2);x.lineTo(X+3,Y+30);x.lineTo(X-3,Y+30);x.lineTo(X-3,Y+2);x.lineTo(X-14,Y+8)}
      else{x.moveTo(X-32,Y);x.quadraticCurveTo(X,Y-28,X+32,Y);x.quadraticCurveTo(X,Y+28,X-32,Y);x.moveTo(X+11,Y);x.arc(X,Y,11,0,7,true)}
      x.fill()}}
    x.restore();
    x.save();reg();x.lineWidth=16;x.strokeStyle=INK;x.stroke();x.lineWidth=5;x.strokeStyle=p;x.stroke();x.restore();
    const hx=f?W:0,hy=H,step=15,rad=Math.min(W,1100)*.62;x.fillStyle=INK;x.beginPath();
    for(let j=0;j<rad/step;j++)for(let i=0;i<rad/step;i++){const X=hx+(f?-1:1)*(i*step+(j&1?step/2:0)),Y=hy-j*step,d=Math.hypot(X-hx,Y-hy)/rad,r=(1-d)*9.4;if(r>.7){x.moveTo(X+r,Y);x.arc(X,Y,r,0,7)}}x.fill();
    x.lineWidth=12;x.strokeStyle=q;x.beginPath();x.arc(fx,fy,Math.min(W,H)*.43,0,7);x.stroke();x.lineWidth=3;x.strokeStyle=INK;x.beginPath();x.arc(fx,fy,Math.min(W,H)*.43+14,0,7);x.stroke();
    x.fillStyle=INK;for(let i=0;i<120;i++){const a=R()*6.283,w=.002+R()*.011,r0=D*(.46+R()*.26),r1=D*1.3;x.beginPath();x.moveTo(fx+r0*Math.cos(a),fy+r0*Math.sin(a));x.lineTo(fx+r1*Math.cos(a-w),fy+r1*Math.sin(a-w));x.lineTo(fx+r1*Math.cos(a+w),fy+r1*Math.sin(a+w));x.fill()}
    const sx=f?W*.12:W*.9,sy=H*.16;for(let i=0;i<46;i++){const a=R()*6.283,d=Math.pow(R(),2)*190,r=Math.max(1.2,(1-d/190)*17*R());x.beginPath();x.ellipse(sx+d*Math.cos(a),sy+d*Math.sin(a),r*1.5,r,a,0,7);x.fill()}
    x.fillStyle='rgba(253,244,225,.13)';for(let i=0;i<W*H/900;i++)x.fillRect(R()*W|0,R()*H|0,1,1);
  }
  function paint(c){const K=fine(),W=c.clientWidth,H=c.clientHeight,x=c.getContext('2d');c.width=W*K;c.height=H*K;if(K!==1)x.scale(K,K);ink(x,W,H,pal,seed,kind,null,true)}
  function settle(){if(!anim)return;const{a,back}=anim;anim=null;a.onfinish=null;a.cancel();front.style.visibility='hidden';front=back}
  function swap(instant){
    settle();const[a,b]=document.getElementById('bgs').children,back=front===a?b:a;
    paint(back);back.style.visibility='visible';back.style.zIndex=2;if(front)front.style.zIndex=1;
    if(instant||!front||still()||document.hidden){if(front)front.style.visibility='hidden';front=back;return}
    const X=ptr.x+14,Y=ptr.y+14,D=Math.hypot(Math.max(X,back.clientWidth-X),Math.max(Y,back.clientHeight-Y)),at=' at '+X+'px '+Y+'px)';
    const an=back.animate([{clipPath:'circle(0px'+at},{clipPath:'circle('+D+'px'+at}],{duration:560,easing:'cubic-bezier(.3,.1,.2,1)'});anim={a:an,back};an.onfinish=settle}
  return{
    set(c,s,k,instant){const n=s+'|'+k+'|'+c;pal=c;if(n===key)return;key=n;seed=s;kind=k;cancelAnimationFrame(wait);if(instant||!front)swap(true);else wait=requestAnimationFrame(()=>swap())},
    again(){if(front)swap(true)},
    over(c,colors,seed,tile){const K=fine(),W=c.clientWidth,H=c.clientHeight,x=c.getContext('2d');c.width=W*K;c.height=H*K;if(K!==1)x.scale(K,K);if(W&&H)ink(x,W,H,colors,seed,0,tile,false)}}
})();
/* a Stand's second field colour: whichever loud ink sits furthest from everything the figure wears */
const FIELDS=['#ffc21a','#ff4f9a','#8a4be0','#ff5a36','#b8e62a','#19c9d3','#c79bff','#f0386b','#3f6bff'];
const fieldRank=L=>memo('f'+[L.g1,L.base,L.plate,L.accent,L.glow],()=>{const v=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),d=(a,b)=>{const x=v(a),y=v(b),m=(x[0]+y[0])/2;return Math.sqrt((2+m/256)*(x[0]-y[0])**2+4*(x[1]-y[1])**2+(2+(255-m)/256)*(x[2]-y[2])**2)};
  const n=f=>Math.min(d(f,L.g1),d(f,L.base),d(f,L.accent),d(f,L.plate),d(f,L.glow));return[...FIELDS].sort((a,b)=>n(b)-n(a))}),fieldOf=L=>fieldRank(L)[0];
const standPal=s=>{const L=s.look;return[L.g1,fieldOf(L),L.glow,L.plate]};

/* particles: one canvas that only exists while something is flying */
const FX=(()=>{
  const PAPER='#fdf4e1';
  let c,x,ps=[],on=false,last=0,K=1;
  function frame(t){
    const dt=Math.min(.04,(t-last)/1000)||.016;last=t;x.clearRect(0,0,c.width,c.height);
    ps=ps.filter(p=>(p.t+=dt)<p.life);
    for(const p of ps){if(p.t<0)continue;const k=p.t/p.life;
      if(p.kind==='ring'){x.globalAlpha=1-k;x.lineWidth=p.w*(1-k)+1;x.strokeStyle=p.col;x.beginPath();x.arc(p.x,p.y,p.r*(1-Math.pow(1-k,3)),0,7);x.stroke();continue}
      if(p.kind==='lines'){const e=1-Math.pow(1-k,2),D=Math.hypot(c.width,c.height)/K;x.globalAlpha=k<.7?1:(1-k)/.3;x.fillStyle=p.col;x.beginPath();
        for(const l of p.l){const r0=D*(l.r+e*.3),r1=D*1.1;x.moveTo(p.x+r0*Math.cos(l.a),p.y+r0*Math.sin(l.a));x.lineTo(p.x+r1*Math.cos(l.a-l.w),p.y+r1*Math.sin(l.a-l.w));x.lineTo(p.x+r1*Math.cos(l.a+l.w),p.y+r1*Math.sin(l.a+l.w))}x.fill();continue}
      if(p.kind==='fist'){const e=1-Math.pow(1-k,3),z=p.s*(.25+e*.95)/60;x.globalAlpha=k<.6?1:(1-k)/.4;x.fillStyle=INK;x.beginPath();for(const l of p.l){const c0=Math.cos(l.a),s0=Math.sin(l.a),n0=p.s*.8*e,n1=p.s*(1.1+l.r)*(.5+e);x.moveTo(p.x+c0*n0-s0*l.w,p.y+s0*n0+c0*l.w);x.lineTo(p.x+c0*n1,p.y+s0*n1);x.lineTo(p.x+c0*n0+s0*l.w,p.y+s0*n0-c0*l.w)}x.fill();
        x.save();x.translate(p.x-p.vx*(1-e),p.y-p.vy*(1-e));x.rotate(p.rot);x.scale(z,z);x.lineJoin='round';x.lineWidth=9;x.strokeStyle=INK;x.stroke(PF[0]);x.fillStyle=p.col;x.fill(PF[0]);x.lineWidth=5;x.lineCap='round';x.stroke(PF[1]);x.restore();continue}
      if(p.kind==='cut'){const e=Math.min(1,k*3.2),w=p.w*(k<.3?1:1-(k-.3)/.7);x.save();x.translate(p.x,p.y);x.rotate(p.rot);for(const[c,m]of[[INK,1.9],[p.col,1.2],['#fff',.5]]){x.fillStyle=c;x.beginPath();x.moveTo(-p.s,0);x.quadraticCurveTo(-p.s+p.s*e,-w*m-p.s*.12,-p.s+2*p.s*e,0);x.quadraticCurveTo(-p.s+p.s*e,w*m-p.s*.12,-p.s,0);x.fill()}x.restore();continue}
      if(p.kind==='dart'){const e=Math.min(1,p.t/.34),u=1-Math.pow(1-e,2),X=p.x0+(p.x-p.x0)*u,Y=p.y0+(p.y-p.y0)*u,A=Math.atan2(p.y-p.y0,p.x-p.x0);x.globalAlpha=k>.8?(1-k)/.2:1;x.save();x.translate(X,Y);x.rotate(A);x.fillStyle=INK;x.beginPath();x.moveTo(8,0);x.lineTo(-64,-13);x.lineTo(-50,0);x.lineTo(-64,13);x.fill();x.fillStyle=p.col;x.beginPath();x.moveTo(1,0);x.lineTo(-58,-8);x.lineTo(-46,0);x.lineTo(-58,8);x.fill();x.restore();continue}
      if(p.kind==='target'){x.globalAlpha=k>.85?(1-k)/.15:1;for(const[r,c]of[[p.r,INK],[p.r-6,PAPER],[p.r*.66,p.col],[p.r*.34,INK],[p.r*.2,PAPER]]){x.fillStyle=c;x.beginPath();x.arc(p.x,p.y,Math.max(1,r*Math.min(1,p.t*6)),0,7);x.fill()}continue}
      p.vy+=p.g*dt;const dr=Math.pow(p.drag,dt*60);p.vx*=dr;p.vy*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
      x.save();x.translate(p.x+(p.sway?Math.sin(p.t*9+p.rot)*p.sway:0),p.y);x.rotate(p.rot);x.globalAlpha=k>.65?(1-k)/.35:1;
      const s=p.s*(p.kind==='kana'?Math.min(1,p.t*7):1-k*.5);x.fillStyle=p.col;
      if(p.kind==='kana'){x.font=s+'px "Dela Gothic One","Noto Sans CJK JP",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=s*.22;x.strokeStyle=INK;x.strokeText(p.txt,0,0);x.fillText(p.txt,0,0)}
      else{x.beginPath();
        if(p.kind==='star')for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?s*.45:s;x.lineTo(r*Math.cos(a),r*Math.sin(a))}
        else if(p.kind==='shard'){x.moveTo(-s,-s*.25);x.lineTo(s*1.3,0);x.lineTo(-s*.7,s*.35)}
        else x.arc(0,0,s*.5,0,7);
        x.closePath();x.lineWidth=3;x.strokeStyle=INK;if(p.kind!=='dot')x.stroke();x.fill()}
      x.restore()}
    x.globalAlpha=1;
    if(ps.length)requestAnimationFrame(frame);else{on=false;c.style.display='none'}}
  function kick(){if(on)return;c=c||document.getElementById('fx');x=x||c.getContext('2d');K=phone()?Math.min(1.6,devicePixelRatio||1):1;const w=Math.round(innerWidth*K),h=Math.round(innerHeight*K);if(c.width!==w||c.height!==h){c.width=w;c.height=h;if(K!==1)x.setTransform(K,0,0,K,0,0)}c.style.display='block';on=true;last=performance.now();requestAnimationFrame(frame)}
  const add=(...a)=>{if(still()||document.hidden)return;if(ps.length>260)return;ps.push(...a);kick()};
  const cols=()=>[pal[2],pal[3],PAPER,INK];
  const PF=window.Path2D?[new Path2D('M-40-30Q-40-44-27-44Q-14-44-13-31Q-11-46 1-46Q14-46 15-31Q17-44 28-43Q41-42 41-28V10Q41 40 12 44H-14Q-40 40-40 8Z'),new Path2D('M-13-31V-6M15-31V-6M-40-8Q-20 2 0-4Q22-12 26 2Q28 16 8 18Q-14 20-24 12')]:[];
  return{
    /* first use is the slow one, so spend it off screen while nothing is happening */
    warm(){const q={x:-900,y:-900};this.burst(q,12,10);this.lines(q,300,'rgba(0,0,0,.004)',6);this.kana(q,'ゴ無駄オラ',4,1)},
    burst(p,n=26,v=620){const C=cols();add({kind:'ring',x:p.x,y:p.y,r:170,w:16,col:C[0],t:0,life:.45},{kind:'ring',x:p.x,y:p.y,r:250,w:7,col:PAPER,t:-.05,life:.5});
      for(let i=0;i<n;i++){const a=rand(0,6.283),s=rand(.25,1)*v;add({kind:['star','shard','shard','dot'][i%4],x:p.x,y:p.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-120,g:900,drag:.955,rot:a,vr:rand(-9,9),s:rand(7,20),col:C[i%4],t:0,life:rand(.5,1)})}},
    lines(p,ms=520,col=INK,n=70){add({kind:'lines',x:p.x,y:p.y,col,t:0,life:ms/1000,l:Array.from({length:n},()=>({a:rand(0,6.283),w:rand(.003,.014),r:rand(.12,.4)}))})},
    kana(p,txt='ゴ',n=4,spread=160,sz=1){const C=[pal[2],pal[3],PAPER];for(let i=0;i<n;i++)add({kind:'kana',txt:txt[i%txt.length],x:p.x+rand(-spread,spread),y:p.y+rand(-20,20),vx:rand(-20,20),vy:rand(-190,-110)*Math.min(1,sz*1.4),g:0,drag:.992,rot:rand(-.3,.3),vr:rand(-.2,.2),sway:5,s:rand(34,74)*sz,col:C[i%3],t:-i*.13,life:rand(1.2,1.9)})},
    fist(p,col,s=70){add({kind:'fist',x:p.x,y:p.y,vx:rand(-160,160),vy:rand(-120,160),rot:rand(-.5,.5),s,col,t:0,life:.24,l:Array.from({length:9},(_,i)=>({a:i*.7+rand(0,.5),w:rand(4,11),r:rand(0,.7)}))})},
    cut(p,col,s=200,rot=rand(-1.2,1.2)){add({kind:'cut',x:p.x,y:p.y,rot,s,w:s*.07,col,t:0,life:.26})},
    range(p,r,col){add({kind:'ring',x:p.x,y:p.y,r,w:20,col,t:0,life:1},{kind:'ring',x:p.x,y:p.y,r:r*.97,w:8,col:PAPER,t:-.06,life:1})},
    target(p,r,col,life=1.6){add({kind:'target',x:p.x,y:p.y,r,col,t:0,life})},
    dart(p,off,i,col){const a=rand(0,6.283),b=rand(0,6.283),D=Math.hypot(innerWidth,innerHeight)*.6;add({kind:'dart',x:p.x+Math.cos(b)*off,y:p.y+Math.sin(b)*off,x0:p.x+Math.cos(a)*D,y0:p.y+Math.sin(a)*D,col,t:-.25-i*.09,life:1.1})},
    aura(p,w,n=4){const C=cols();for(let i=0;i<n;i++)add({kind:['shard','dot','star'][i%3],x:p.x+rand(-w,w),y:p.y,vx:rand(-20,20),vy:rand(-420,-160),g:-160,drag:.985,rot:-1.57,vr:0,sway:4,s:rand(8,20),col:C[i%3],t:-rand(0,.3),life:rand(.7,1.5)})},
    rise(p,n){for(let i=0;i<n;i++)add({kind:'star',x:p.x+rand(-200,200),y:p.y+rand(-20,40),vx:rand(-60,60),vy:rand(-900,-400),g:700,drag:.99,rot:rand(0,6),vr:rand(-6,6),s:rand(12,30),col:['#ffc21a','#ffe14d',pal[2],PAPER][i%4],t:-i*.012,life:rand(1,1.8)})},
    ink(p,n=3){for(let i=0;i<n;i++)add({kind:'dot',x:p.x,y:p.y,vx:rand(-70,70),vy:rand(-150,-40),g:700,drag:.98,rot:0,vr:0,s:rand(4,9),col:i%3?INK:pal[2],t:0,life:rand(.35,.6)})},
    rain(n=70){for(let i=0;i<n;i++)add({kind:'star',x:rand(0,innerWidth),y:-30,vx:rand(-40,40),vy:rand(160,380),g:160,drag:1,rot:rand(0,6),vr:rand(-5,5),s:rand(10,26),col:['#ffc21a','#ffe14d',pal[2],PAPER][i%4],t:-rand(0,2.2),life:rand(2,3.4)})}
  }})();

/* ---------- set pieces ---------- */
let scene=false;
async function timeStop(say,hold=1500){
  if(scene)return;scene=true;
  Snd.freeze();Snd.play(say?'tstopv':'tstop',{voice:true,late:1500,duck:0,gap:0});
  if(!still()){
    const za=$('#za'),gr=$('#gray');za.style.visibility='visible';
    const c=say?1900:250;
    await new Promise(r=>setTimeout(r,c));
    FX.lines({x:innerWidth/2,y:innerHeight/2},700);shake(10,500);
    await za.animate([{scale:0},{scale:1}],{duration:620,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'}).finished;
    gr.style.visibility='visible';
    await za.animate([{scale:1},{scale:0}],{duration:520,easing:'cubic-bezier(.6,0,.4,1)',fill:'forwards'}).finished;
    za.style.visibility='hidden';
  }
  await new Promise(r=>setTimeout(r,hold));
  Snd.play('tresume',{voice:true,late:1500,duck:0});Snd.thaw();
  if(!still())await $('#gray').animate([{opacity:1},{opacity:0}],{duration:700,easing:'ease-in'}).finished;
  $('#gray').style.visibility='hidden';scene=false}
/* the arrow chooses you */
async function strike(target){
  Snd.syn.strike();Snd.play('summon2',{g:.8});
  if(still())return;
  const e=$('#strike'),p=mid(target);e.style.visibility='visible';
  await e.animate([{transform:'translate(-340px,'+(p.y-260)+'px) rotate(14deg)'},{transform:'translate('+(p.x-290)+'px,'+(p.y-60)+'px) rotate(4deg)'}],{duration:330,easing:'cubic-bezier(.7,0,1,.6)',fill:'forwards'}).finished;
  FX.burst(p,34,820);FX.lines(p,600,pal[2]);shake(12,340);Snd.play('aura');
  await e.animate([{rotate:'0deg'},{rotate:'2deg'},{rotate:'-1.5deg'},{rotate:'0deg'}],{duration:260}).finished;
  e.getAnimations().forEach(a=>a.cancel());e.style.visibility='hidden'}

/* "To Be Continued": the arrow from the end of an episode */
const TBC_ARROW=`<svg class="tbc-a" viewBox="0 0 620 150" aria-label="To Be Continued" role="img"><defs><linearGradient id="tbcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a6a2e"/><stop offset=".55" stop-color="#4c4219"/><stop offset="1" stop-color="#2f2a10"/></linearGradient></defs><path d="M8 75 L96 8 L96 32 L588 32 Q612 32 612 56 L612 94 Q612 118 588 118 L96 118 L96 142 Z" fill="url(#tbcg)" stroke="#f1e3b4" stroke-width="7" stroke-linejoin="round"/><path d="M30 75 L88 32 L88 46 L586 46 Q598 46 598 58 L598 66 L88 66 Z" fill="#fff6d4" opacity=".16"/><text x="352" y="92" text-anchor="middle" font-family="Bodoni Moda,Georgia,serif" font-style="italic" font-weight="800" font-size="50" letter-spacing="2" fill="#f6e8b8" stroke="#1d1a08" stroke-width="2" paint-order="stroke">To Be Continued</text></svg>`;
