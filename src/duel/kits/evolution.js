/* ===== EVOLUTION: takes what is lying around and makes it into something. Then that something learns. ===== */
(D=>{
const{begin,ready,spend,bump,check,ev,gapTo,has,len,norm}=D;
const R=5,LIFE=90*60,free=(S,f,b)=>!b.dead&&!b.fix&&b.held<0&&!b.rope&&b.m<23&&len(b.x-f.sx,b.y-f.sy)<=R&&!(b.owner===1-f.i&&b.fly>0);
/* blueprints: what the parts must be, best first */
const BP={
 spear:l=>{const a=l.find(b=>b.sharp>=.5&&b.m<4),c=l.find(b=>b!==a&&has(b,'long'));return a&&c&&[a,c]},
 hammer:l=>{const c=l.find(b=>has(b,'long')&&b.m<4),a=l.filter(b=>b!==c&&b.m>=3.9&&b.hard>=.4).sort((p,q)=>q.m*q.hard-p.m*p.hard||p.id-q.id)[0];return a&&c&&[a,c]},
 shield:l=>{const a=l.filter(b=>has(b,'flat')||has(b,'big')||b.type==='pot').sort((p,q)=>q.hard-p.hard||p.id-q.id);return a.length&&a[0].hard>=.4&&a.slice(0,3)},
 saw:l=>{const a=l.find(b=>b.type==='saw'),c=l.find(b=>b!==a&&(has(b,'long')||has(b,'springy')));return a&&c&&[a,c]},
 snare:l=>{const a=l.find(b=>has(b,'flexible')),c=l.find(b=>b!==a&&b.m<6);return a&&c&&[a,c]},
 launcher:l=>{const a=l.find(b=>has(b,'springy')),c=l.find(b=>b!==a&&(has(b,'long')||has(b,'metal'))&&b.m<6);return a&&c&&[a,c]},
 club:l=>{const a=l.filter(b=>b.m>=.8&&b.m<=9&&b.hard>=.35).sort((p,q)=>q.m*q.hard-p.m*p.hard||p.id-q.id)[0];return a&&[a]}};
const WORTH={saw:5,spear:4.7,hammer:4.6,launcher:4.8,snare:4.7,shield:3.2,club:2.2},NAMES=['hammer','spear','shield','saw','snare','launcher'];
function plans(S,f){const l=S.obs.filter(b=>free(S,f,b)),out=[];if(!l.length)return out;for(const n of f.k.known){const p=BP[n](l);if(p)out.push({n,p})}return out}
function fall(S,f,why){const c=f.k.made;if(!c)return;f.k.made=null;f.k.shieldHit=null;f.k.free=S.t;ev(S,{e:'apart',i:f.i,why,n:c.n,x:f.sx,y:f.sy});
 for(const p of c.parts){p.b.held=-1;p.b.part=0;if(why==='worn'){p.b.hp=Math.min(p.b.hp,p.b.maxhp*.35)}if(S.obs.length>26&&p.b.m<1)continue;const b=p.b;b.x=f.sx+(S.rand()-.5);b.y=f.sy+(S.rand()-.5)*.6;b.vx=(S.rand()-.5)*5;b.vy=-S.rand()*4;b.w=(S.rand()-.5)*8;b.owner=f.i;b.ownT=S.t;b.dead=false;b.sleep=false;b.idle=0;D.confine(S,b);S.obs.push(b)}}
function grow(S,f){const c=f.k.made;if(!c||c.evolved)return;c.evolved=true;c.evAt=c.t;c.used++;bump(f,'evolved');ev(S,{e:'evolve',i:f.i,n:c.n,x:f.sx,y:f.sy})}
const over=f=>{const c=f.k.made;return!c||!c.evolved?1:3};
/* three times better at its one job, as far as the material allows */
const power=(f,base)=>{const c=f.k.made;return Math.min(base*over(f),c.evolved?58+c.hard*100:999)*(1+Math.abs(c.heat)*.2)};
const wear=(S,f,n)=>{const c=f.k.made;if(!c)return;c.dur-=n;if(c.dur<=0){bump(f,'worn');fall(S,f,'worn')}};
D.kit('evolution',{id:'evolution',temper:-.12,
 /* without a tool it would rather not be near; with a proven one it would */
 mood:(S,f)=>{const c=f.k.made;return!c?-.4:c.n==='launcher'?-.3:c.n==='shield'?.1:c.evolved?.5:.2},
 edge:(S,f)=>{const c=f.k.made;return c&&/spear|hammer|club|saw/.test(c.n)?(c.evolved?1.16:1.06):1},
 train:[['Drop it some parts',(S,f)=>{for(const t of['knife','pipe','crate','plank','coil','saw','rope'])if(S.obs.length<24)D.mk(S,t,D.clamp(f.x+(S.rand()-.5)*5,1.2,16.8),1.4)}],['Make it wear out',(S,f)=>{if(f.k.made)fall(S,f,'worn')}]],
 init(S,f){const l=[...NAMES];while(l.length>f.knows-1)l.splice(Math.floor(S.rand()*l.length),1);f.k={made:null,known:[...l,'club'],count:0}},
 step(S,f,o){const k=f.k,c=k.made;
  if(c){c.t--;c.spin+=c.n==='saw'?(c.evolved?.9:.5):0;check(S,c.t>=0,'creation outlived its time');check(S,c.parts.length<=3,'too many parts');if(c.t<=0)return fall(S,f,'time');
   for(const p of c.parts){p.b.x=f.sx;p.b.y=f.sy}
   if(c.n==='saw'&&!S.over&&f.stun<=0&&S.t%9===0&&gapTo(f,o)<(c.evolved?1.9:1.45)&&!o.inv){const d=norm(o.x-f.x,o.y-f.y);o.lastBy=f.i;const h=D.hurt(S,o,power(f,10)*.9,{by:f.i,kind:'weapon',obj:'saw',x:o.x-d[0]*.7,y:o.y-d[1]*.7,dx:d[0],dy:d[1],stun:3,force:.25});if(h>0){bump(f,'weaponHit');o.vx+=d[0]*1.6;o.vy+=d[1]*1.6;if(!c.evolved){c.uses++;if(c.uses>=2)grow(S,f)}wear(S,f,h*.75)}}}},
 acts:{
  build:{start(S,f,a){spend(f,20);f.cd.build=210;f.k.count++;a.steady=true;a.len=Math.floor((32+a.parts.length*9)/f.spd*(f.awake>0?.45:1));for(const b of a.parts){b.held=f.i;b.part=1;b.sleep=false;b.stuck=0;b._x=b.x;b._y=b.y}check(S,a.parts.length<=3,'parts');for(const b of a.parts)check(S,len(b.x-f.sx,b.y-f.sy)<=R+.01,'reach 5 m');ev(S,{e:'call',i:f.i,ab:0,n:a.n2,x:f.sx,y:f.sy});bump(f,'build')},
   step(S,f,a){const k=Math.min(1,a.t/(a.len*.6)),e=k*k*(3-2*k);f.tx=f.x-f.face*.9;f.ty=f.y-1;f.sk=160;
    a.parts.forEach((b,i)=>{if(b.dead)return;const ang=a.t*.11+i*2.1,r=(1-k)*1+.35,x=f.sx+f.face*1.05+D.cos(ang)*r,y=f.sy+.1+D.sin(ang)*r*.6;b.x=b._x+(x-b._x)*e;b.y=b._y+(y-b._y)*e;b.a+=.09*(1-k)+.02;D.verts(b)});
    if(a.t%11===0)ev(S,{e:'click',i:f.i,x:f.sx+f.face,y:f.sy});
    if(a.t>=a.len){const ps=a.parts.filter(b=>!b.dead);if(!ps.length)return true;const hard=ps.reduce((s,b)=>s+b.hard,0)/ps.length,m=ps.reduce((s,b)=>s+b.m,0);
      S.obs=S.obs.filter(b=>!ps.includes(b));f.k.made={n:a.n2,parts:ps.map(b=>({b,type:b.type})),t:LIFE,evolved:false,used:0,uses:0,hard,m,heat:ps.reduce((s,b)=>s+b.heat,0)/ps.length,sharp:Math.max(...ps.map(b=>b.sharp)),dur:(120+250*hard)*f.hold,max:(120+250*hard)*f.hold,spin:0};
      if(a.n2==='shield')f.k.shieldHit=shield;a.done=true;bump(f,'made');bump(f,'made:'+a.n2);ev(S,{e:'made',i:f.i,n:a.n2,x:f.sx+f.face,y:f.sy,types:ps.map(b=>b.type)});return true}
    return false},
   end(S,f,a){if(a.done)return;f.cd.build=Math.min(f.cd.build,150);for(const b of a.parts){if(b.held===f.i){b.held=-1;b.part=0;b.vx=(S.rand()-.5)*3;b.vy=-1;b.owner=f.i;b.ownT=S.t;D.confine(S,b)}}ev(S,{e:'scatter',i:f.i,x:f.sx,y:f.sy})}},
  fire:{start(S,f,a){f.cd.weapon=f.k.made.evolved?120:110;spend(f,9);a.b.held=f.i;a.b.sleep=false;a.b.stuck=0;a.hx=a.b.x;a.hy=a.b.y},
   step(S,f,a){const b=a.b,o=D.foe(S,f);if(b.dead||b.held!==f.i||!f.k.made)return true;const k=Math.min(1,a.t/12);b.x=a.hx+(f.sx+f.face*.9-a.hx)*k;b.y=a.hy+(f.sy-a.hy)*k;D.verts(b);f.tx=f.x-f.face*.4;f.ty=f.y-.5;f.sk=200;
    if(a.t===22){const c=f.k.made,sp=Math.min(22,(c.evolved?21:15.5)),d=D.aim(S,f,b.x,b.y,o,sp,.7);D.confine(S,b);D.launch(S,f,b,d[0],d[1],sp);bump(f,'fired');ev(S,{e:'fire',i:f.i,x:b.x,y:b.y,dx:d[0],dy:d[1],type:b.type});c.uses++;wear(S,f,c.evolved?26:14);if(f.k.made&&!c.evolved)grow(S,f);a.more=c.evolved&&(a.k||0)<2?ammo(S,f):null}
    if(a.t===30&&a.more&&f.k.made){const n=(a.k||0)+1,b2=a.more;a.b=b2;a.k=n;a.t=8;b2.held=f.i;b2.sleep=false;b2.stuck=0;a.hx=b2.x;a.hy=b2.y;a.more=null}
    return a.t>34},end(S,f,a){if(a.b&&a.b.held===f.i){a.b.held=-1;D.verts(a.b)}}},
  bind:{start(S,f,a){f.cd.weapon=330;spend(f,12)},step(S,f,a){const o=D.foe(S,f),d=norm(o.x-f.x,o.y-f.y);f.tx=f.x+d[0]*.8;f.ty=f.y+d[1]*.6;f.sk=400;if(!f.k.made)return true;
    if(a.t===16){const c=f.k.made,hit=gapTo(f,o)<f.reach+1.25&&!o.inv;ev(S,{e:'lash',i:f.i,x:f.sx,y:f.sy,tx:o.x,ty:o.y,hit});if(hit){const n=c.evolved?120:44;if(o.act)D.cancel(S,o);o.bound=Math.max(o.bound,n);o.stun=0;bump(f,'bound');ev(S,{e:'bound',i:o.i,x:o.x,y:o.y,n});D.hurt(S,o,10,{by:f.i,kind:'weapon',obj:'snare',x:o.x,y:o.y,dx:d[0],dy:d[1],force:.2});wear(S,f,c.evolved?110:60);if(f.k.made&&!c.evolved)grow(S,f)}D.learn(S,f,'weapon',hit)}
    return a.t>30}}},
 rules:[
  /* not working? take it apart and make something else */
  {id:'scrap',w(S,f,o){const c=f.k.made;if(!c||!f.quirk.adapt||!ready(f,'build')||f.energy<30)return 0;if(c.idle===undefined||c.u!==c.uses){c.u=c.uses;c.idle=S.t}if(S.t-c.idle<520)return 0;const p=plans(S,f);return p.some(q=>WORTH[q.n]>2.5&&q.n!==c.n)?2:0},do(S,f){bump(f,'scrap');fall(S,f,'scrap');f.cd.build=20}},
  {id:'build',w(S,f,o){if(f.k.made||!ready(f,'build')||f.energy<26||gapTo(f,o)<1.1)return 0;const p=plans(S,f);if(!p.length)return 0;f._p=p;const poor=p.length===1&&p[0].n==='club';if(poor&&S.t-(f.k.free||0)<230)return 0;return(poor?1.8:3.6)+(f.want<0?1.2:0)+(f.quirk.maker||0)+(gapTo(f,o)>3?1.6:0)},
   do(S,f){let p=f._p;if(S.rand()<f.smart){const v=p.map(q=>WORTH[q.n]*(.6+S.rand()*.6)*(q.n===f.k.last?.5:1)*(q.n==='club'?.6:1));p=p[v.indexOf(Math.max(...v))]}else p=p[Math.floor(S.rand()*p.length)];f.k.last=p.n;begin(S,f,'build',{n2:p.n,parts:p.p})}},
  {id:'weapon',w(S,f,o){const c=f.k.made;if(!c||!ready(f,'weapon')||f.energy<9)return 0;const g=gapTo(f,o),n=c.evolved?0:1.4;
    if(c.n==='spear')return g<f.reach+1.7?4.6+n:0;if(c.n==='hammer')return g<f.reach+.8?4.8+n:0;if(c.n==='club')return g<f.reach+.65?3.9+n:0;
    if(c.n==='snare')return g<f.reach+1.05&&o.bound<=0?4.4:0;if(c.n==='launcher'){f._b=dist3(S,f,o)?ammo(S,f):null;return f._b?4.6:0}return 0},
   do(S,f){const c=f.k.made;if(c.n==='launcher')return begin(S,f,'fire',{b:f._b});if(c.n==='snare')return begin(S,f,'bind');
    const A={spear:{dmg:50,reach:1.8,w:3,stun:13,la:0,cd:84},hammer:{dmg:62,reach:.7,w:10,stun:18,la:12,cd:120},club:{dmg:50,reach:.5,w:4,stun:15,la:7,cd:88}}[c.n];
    f.cd.weapon=A.cd*f.cad;const p=power(f,A.dmg);
    begin(S,f,'punch',{kind:'weapon',obj:c.n,w:f.wind+A.w,reach:f.reach+A.reach,dmg:p,stun:A.stun,launch:A.la*(c.evolved?1.2:1),force:c.evolved?.95:.6,cost:8,cdn:60,
     hit(S,f,o,h){if(h>4){bump(f,'weaponHit');c.uses++;wear(S,f,p*.8);if(f.k.made===c&&!c.evolved)grow(S,f);if(c.heat<-.4)o.chill=70}}})}}]});
function ammo(S,f){let best=null;for(const b of S.obs){if(b.dead||b.fix||b.rope||b.held>=0||b.m>6.5)continue;const d=len(b.x-f.sx,b.y-f.sy);if(d>R)continue;const s=Math.sqrt(b.m)*(1+b.sharp)-d*.1;if(!best||s>best.s)best={b,s}}return best&&best.b}
const dist3=(S,f,o)=>gapTo(f,o)>1.6;
function shield(S,f,d,info){const c=f.k.made;if(!c||!info.front||info.kind==='pressure')return d;const pass=c.evolved?.15:.45,b=d*(1-pass);info.soak=Math.max(info.soak||0,1-pass);info.shield=true;c.uses++;bump(f,'weaponHit');ev(S,{e:'shield',i:f.i,x:info.x,y:info.y,f:info.force||.2});info.stun=Math.floor(info.stun*(c.evolved?.2:.6));info.launch*=c.evolved?.2:.6;wear(S,f,b*(c.evolved?.75:1.25));if(f.k.made===c&&!c.evolved&&b>7)grow(S,f);return d*pass}
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).evolution={text:'1i634nq',faces:1,face:[.575,0.1771,0.2657],calls:['Material Reconfiguration','Functional Evolution'],kj:['再構成','機能進化'],frames:['gear','strip','split'],fist:['#f1e8dc','#cdbfd8'],hint:{x:0,y:0,w:1110,h:1314},
 hud(x,f,w,h,t){const A=DuelArt,c=f.k.made,Y=21,ev=c&&c.evolved;x.save();x.translate(24,Y);x.beginPath();x.arc(0,0,18,0,A.TAU);x.fillStyle=A.K;x.fill();x.lineWidth=3;x.strokeStyle=c?'#ffe14a':'#6b5a7c';x.stroke();if(c){const k=c.t/5400;x.beginPath();x.moveTo(0,0);x.arc(0,0,14,-Math.PI/2,-Math.PI/2+A.TAU*k);x.fillStyle=k<.2?'#ff2e88':'#ffe14a';x.fill()}x.strokeStyle=A.K;x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(0,-11);x.moveTo(0,0);const a=t*1.2;x.lineTo(Math.cos(a)*9,Math.sin(a)*9);x.stroke();x.restore();
  if(!c){DuelCap(x,'NOTHING BUILT',50,Y+1,'#b9a9c9',18);DuelCap(x,'CREATION',6,48);return}
  if(ev){A.poly2(x,[[50,3],[178,1],[172,29],[46,31]]);x.fillStyle=A.K;x.fill();A.poly2(x,[[53,6],[173,4],[168,26],[50,28]]);x.fillStyle='#ffe14a';x.fill();x.font='400 22px "League Gothic","Arial Narrow",sans-serif';x.textBaseline='middle';x.fillStyle=A.K;x.fillText('★ '+c.n.toUpperCase()+'  ×3',58,17)}else DuelCap(x,c.n.toUpperCase(),52,Y-5,'#fdf4e1',22);
  x.fillStyle=A.K;x.fillRect(52,33,112,8);x.fillStyle=ev?'#ffe14a':'#139a94';x.fillRect(54,35,108*Math.max(0,c.dur/c.max),4);DuelCap(x,ev?'EVOLVED  '+Math.ceil(c.t/60)+' s':'PROTOTYPE  '+Math.ceil(c.t/60)+' s',6,49,ev?'#ffe14a':'#fdf4e1')},
 over(){},
 /* guarding: its floating armour comes together in front */
 guard(x,k,t,c,hit){const A=DuelArt;for(const[n,a]of[[0,-.78],[1,-.28],[2,.24],[3,.74]]){x.save();x.rotate(a*k);x.translate(1.5+(n%2?.16:0)+hit*.4+Math.sin(t*6+n)*.02,0);A.poly2(x,[[-.2,-.36],[.16,-.44],[.36,-.2],[.36,.24],[.12,.44],[-.22,.34]]);A.fs(x,'#f6eede',.065);A.poly2(x,[[-.2,.02],[.34,.04],[.34,.22],[.12,.41],[-.2,.32]]);x.fillStyle='#cdbfd8';x.fill();A.box(x,-.06,-.4,.1,.78,.02);A.fs(x,'#e0aa3e',.04);x.beginPath();x.arc(.2,0,.08,0,A.TAU);A.fs(x,'#139a94',.035);x.restore()}},
 M:{wood:['#c98a4b','#8f5430','#f0c98e'],stone:['#93809f','#5c4674','#cfc0d8'],ice:['#9fe6f2','#5cbfd8','#e6fdff'],glass:['#cfeefa','#8ac7e0','#ffffff'],rope:['#d8b06a','#8f6530','#f3d9a4'],blade:['#b9c6de','#5d6a8c','#f3f8ff'],anvil:['#5b6384','#343a5c','#a9b4d6'],metal:['#8f9db8','#4d5878','#dbe6f5']},
 /* grown: its own ivory and bronze round the material it was made from */
 grown(x,c,t,q){const A=DuelArt,K=A.K,L=DuelLook.evolution,m=L.M[c.parts[0].b.mat]||L.M.metal,I='#f6eede',IS='#cdbfd8',B='#e0aa3e',T='#139a94',p=(l,col,w=.055)=>{A.poly2(x,l);A.fs(x,col,w)},fl=(l,col)=>{A.poly2(x,l);x.fillStyle=col;x.fill()},ring=(X,h,w=.11)=>{A.box(x,X-w/2,-h/2,w,h,.03);A.fs(x,B,.04)},gem=(X,Y,r)=>{x.beginPath();x.arc(X,Y,r,0,A.TAU);A.fs(x,T,.05);x.beginPath();x.arc(X-r*.25,Y-r*.3,r*.3,0,A.TAU);x.fillStyle='#bff7ee';x.fill()};
  const shaft=(a,b,h=.18)=>{p([[a,-h/2],[b,-h/2],[b,h/2],[a,h/2]],I);fl([[a+.02,h*.12],[b-.02,h*.12],[b-.02,h*.38],[a+.02,h*.38]],IS);for(let X=a+.2;X<b-.1;X+=.42)ring(X,h*1.5)};
  if(c.n==='spear'){shaft(-1.2,1);for(const s of[-1,1]){p([[.95,s*.1],[.35,s*.62],[.62,s*.6],[.8,s*.42],[.98,s*.46],[1.18,s*.2]],I);p([[1,s*.05],[1.28,s*.44],[1.62,s*.2],[2.75,0],[1.3,0]],s<0?m[2]:m[0])}fl([[1.35,.02],[2.5,.01],[1.6,.15],[1.4,.22]],m[1]);gem(1.05,0,.15);p([[-1.2,-.14],[-1.55,0],[-1.2,.14]],B)}
  else if(c.n==='hammer'){x.rotate(-.55+q*1.5);shaft(-.35,1.15);p([[.72,-.72],[1.62,-.82],[1.72,0],[1.62,.82],[.72,.72]],m[0],.07);fl([[.76,.1],[1.66,.1],[1.58,.76],[.76,.67]],m[1]);fl([[.78,-.66],[1.0,-.69],[1.0,.0],[.78,.0]],m[2]);for(const s of[-1,1]){p([[.66,s*.66],[1.68,s*.76],[1.6,s*1.02],[.74,s*.92]],I);for(let j=0;j<3;j++)p([[.82+j*.27,s*.97],[.92+j*.27,s*1.28],[1.04+j*.27,s*.99]],B,.045)}p([[.6,-.2],[1.78,-.24],[1.78,.24],[.6,.2]],B);gem(1.2,0,.2);for(const s of[-1,1])p([[.62,s*.28],[.18,s*.42],[.3,s*.55],[.62,s*.58]],I)}
  else if(c.n==='club'){x.rotate(-.35+q*1.3);shaft(-.4,.75);for(let j=0;j<9;j++){const a=j*A.TAU/9+t*.4;x.save();x.translate(1.15,0);x.rotate(a);p([[.3,-.17],[.9,0],[.3,.17]],j%2?I:B,.05);x.restore()}x.beginPath();x.arc(1.15,0,.5,0,A.TAU);A.fs(x,m[0],.06);x.beginPath();x.arc(1.15,0,.46,.3,2.3);x.lineTo(1.15,0);x.fillStyle=m[1];x.fill();gem(1.15,0,.19)}
  else if(c.n==='saw'){shaft(-.9,.5,.24);x.save();x.translate(.95,0);x.save();x.rotate(c.spin);const teeth=[];for(let j=0;j<18;j++){const a=j*A.TAU/18;teeth.push([Math.cos(a)*.8,Math.sin(a)*.8],[Math.cos(a+.1)*1.12,Math.sin(a+.1)*1.12],[Math.cos(a+.22)*.84,Math.sin(a+.22)*.84])}p(teeth,m[0],.05);x.beginPath();x.arc(0,0,.66,0,A.TAU);x.fillStyle=m[2];x.fill();x.beginPath();x.moveTo(0,0);x.arc(0,0,.66,.4,1.5);x.fillStyle=m[1];x.fill();x.beginPath();x.moveTo(0,0);x.arc(0,0,.66,3.5,4.4);x.fillStyle='#fff';x.fill();x.rotate(-c.spin*2.3);const t2=[];for(let j=0;j<20;j++){const a=j*A.TAU/20,r=j%2?.34:.46;t2.push([Math.cos(a)*r,Math.sin(a)*r])}p(t2,B,.045);x.restore();x.beginPath();x.arc(0,0,1.3,Math.PI*.68,Math.PI*1.32);x.arc(0,0,1.02,Math.PI*1.32,Math.PI*.68,true);x.closePath();A.fs(x,I,.06);gem(0,0,.17);x.restore()}
  else if(c.n==='shield'){/* a tower of ivory, the old material showing through */p([[.1,-1.55],[.75,-1.2],[.9,-.2],[.75,.95],[.1,1.65],[-.45,.95],[-.55,-.2],[-.45,-1.2]],I,.085);p([[.1,-1.28],[.56,-1.02],[.68,-.2],[.56,.8],[.1,1.32],[-.28,.8],[-.36,-.2],[-.28,-1.02]],m[0],.05);fl([[.14,.02],[.66,0],[.54,.78],[.14,1.26]],m[1]);fl([[-.26,-1],[.06,-1.22],[.06,-.1],[-.34,-.16]],m[2]);p([[.02,-1.4],[.2,-1.4],[.2,1.45],[.02,1.45]],B,.045);p([[-.5,-.28],[.86,-.28],[.86,-.06],[-.5,-.06]],B,.045);
   x.beginPath();x.arc(.11,-.17,.34,0,A.TAU);A.fs(x,I,.06);x.beginPath();x.arc(.11,-.17,.25,0,A.TAU);A.fs(x,T,.04);x.strokeStyle=I;x.lineWidth=.05;x.lineCap='round';x.beginPath();x.moveTo(.11,-.17);x.lineTo(.11,-.35);x.moveTo(.11,-.17);x.lineTo(.11+Math.cos(t*2)*.14,-.17+Math.sin(t*2)*.14);x.stroke();
   for(const s of[-1,1])for(let j=0;j<2;j++)p([[.5+j*.16,s*(1.05-j*.5)],[1.02+j*.12,s*(1.2-j*.5)],[.72+j*.14,s*(.8-j*.5)]],B,.045);for(let j=0;j<3;j++){const z=(t*1.2+j/3)%1;x.globalAlpha=(1-z)*.8;x.strokeStyle='#ffe14a';x.lineWidth=.07;x.beginPath();x.arc(-.9,0,1.75+z*.5,-.7,.7);x.stroke()}x.globalAlpha=1}
  else if(c.n==='launcher'){x.strokeStyle=K;x.lineWidth=.05;x.beginPath();x.moveTo(.35,-1.12);x.lineTo(-.45,0);x.lineTo(.35,1.12);x.stroke();for(const s of[-1,1])p([[.5,s*.2],[.72,s*.75],[.3,s*1.2],[.2,s*1.1],[.45,s*.7],[.22,s*.22]],s<0?I:IS);p([[-.5,-.28],[1.55,-.22],[1.55,.22],[-.5,.28]],I,.07);fl([[-.46,.06],[1.5,.06],[1.5,.18],[-.46,.22]],IS);A.box(x,-.1,-.16,.8,.3,.05);A.fs(x,m[1],.045);x.strokeStyle=m[2];x.lineWidth=.07;x.lineJoin='round';x.beginPath();x.moveTo(-.05,.08);for(let j=0;j<7;j++)x.lineTo(.02+j*.1,j%2?.08:-.1);x.stroke();ring(.85,.6,.16);ring(1.2,.56,.13);p([[1.5,-.34],[1.95,-.46],[1.8,0],[1.95,.46],[1.5,.34]],B);x.beginPath();x.arc(1.6,0,.15,0,A.TAU);x.fillStyle=K;x.fill();x.beginPath();x.arc(-.3,.42,.28,0,A.TAU);A.fs(x,B,.05);gem(-.3,.42,.12)}
  else{/* snare: three hooked lines round one ring */for(let j=0;j<3;j++){const a=t*2.2+j*A.TAU/3,w=Math.sin(t*6+j)*.2;x.save();x.translate(.3,0);x.rotate(a);for(const[col,lw]of[[K,.22],[m[0],.13],[m[2],.04]]){x.strokeStyle=col;x.lineWidth=lw;x.lineCap='round';x.beginPath();x.moveTo(.2,0);x.quadraticCurveTo(.6,.35+w,1.15,w);x.stroke()}x.translate(1.15,w);p([[-.08,-.16],[.36,-.22],[.16,0],[.36,.22],[-.08,.16]],B,.05);x.restore()}x.beginPath();x.arc(.3,0,.34,0,A.TAU);A.fs(x,I,.06);gem(.3,0,.2)}},
 sun(){const L=DuelLook.evolution;if(L._s)return L._s;const A=DuelArt,c=L._s=A.cv(320,320),x=c.getContext('2d');x.translate(160,160);const star=(n,a,b)=>{x.beginPath();for(let i=0;i<n*2;i++){const q=i*Math.PI/n,r=i%2?a:b;x.lineTo(Math.cos(q)*r,Math.sin(q)*r)}x.closePath()};star(16,96,156);x.fillStyle='#ffe14a';x.fill();x.lineWidth=5;x.strokeStyle=A.K;x.lineJoin='miter';x.stroke();star(16,66,112);x.fillStyle='#fff6c9';x.fill();return c},
 /* the made thing: a prototype is the very parts it took, strapped together. Once proven it has grown into something else, with the sun behind it */
 front(x,f,X,Y,t,ctx){const A=DuelArt,c=f.k.made;if(!c)return;const g=f.face,ps=c.parts.map(p=>p.b),pl=ctx.place,q=ctx.swing||0,age=c.evolved?(c.evAt-c.t)/60:0,pop=c.evolved?1+.7*Math.exp(-age*5)*Math.cos(age*16):1,hx=X+g*(1.15+q*1.5),hy=Y+.25-q*.1;
  if(c.evolved){x.save();x.translate(hx+g*.55,hy);x.rotate(t*.7);const z=(1.75+.07*Math.sin(t*7))*Math.min(1.5,pop);x.globalAlpha=.5+.4*Math.exp(-age*2);x.drawImage(DuelLook.evolution.sun(),-z,-z,z*2,z*2);x.restore()}
  x.save();x.translate(hx,hy);x.scale(g*pop,pop);
  if(c.evolved)DuelLook.evolution.grown(x,c,t,q);else{
  const P=(b,a,X,Y,s=1)=>A.thing(x,b,pl,a,X,Y,s),band=(X,Y,w)=>{x.fillStyle='#e0aa3e';x.strokeStyle=A.K;x.lineWidth=.04;x.beginPath();x.roundRect(X-w/2,Y-.16,w,.32,.05);x.fill();x.stroke();x.beginPath();x.arc(X,Y,.05,0,A.TAU);x.fillStyle='#4b2a6e';x.fill()};
  if(c.n==='spear'){P(ps[1],0,.1,0);P(ps[0],0,1.15,0);band(.78,0,.18)}
  else if(c.n==='hammer'){x.rotate(-.55+q*1.5);P(ps[1],0,.15,0);P(ps[0],Math.PI/2,1.0,0,.9);band(.6,0,.2)}
  else if(c.n==='saw'){P(ps[1],0,-.2,0,.8);P(ps[0],c.spin,.75,0,1.15);x.beginPath();x.arc(.75,0,.12,0,A.TAU);x.fillStyle='#e0aa3e';x.fill()}
  else if(c.n==='shield'){/* a bronze frame holds whatever flat things there were */for(const y of[-.5,.5]){x.save();x.translate(.35,y);x.rotate(y*.12);A.box(x,-.36,-.09,.72,.18,.04);A.fs(x,'#b98a2e',.05);x.restore()}ps.forEach((b,i)=>P(b,Math.PI/2+(b.type==='pot'?-Math.PI/2:0),.35+(i%2?.12:0),(i-(ps.length-1)/2)*.52,1.05));x.strokeStyle=A.K;x.lineWidth=.16;x.beginPath();x.arc(-.55,0,1.25,-.75,.75);x.stroke();x.strokeStyle='#e0aa3e';x.lineWidth=.09;x.stroke();band(.35,-.5,.3);band(.35,.5,.3)}
  else if(c.n==='launcher'){P(ps[1],0,.35,0);P(ps[0],Math.PI/2,-.35,0,1.1);band(.15,0,.2);band(.9,0,.14)}
  else if(c.n==='snare'){P(ps[0],Math.sin(t*5)*.2,.2,0,1.1);P(ps[1],t*3,.75,.1,.7)}
  else{x.rotate(-.35+q*1.3);P(ps[0],0,.45,0,1.05);band(0,0,.2)}}
  x.restore();
  if(c.evolved){const k=DuelFx.tag('EVOLVED ×3','#ffe14a'),z=.4;x.drawImage(k,hx+g*.55-z*k.width/k.height/2,hy+1.5,z*k.width/k.height,z)}}};
