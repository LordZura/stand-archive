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
function grow(S,f){const c=f.k.made;if(!c||c.evolved)return;c.evolved=true;c.used++;bump(f,'evolved');ev(S,{e:'evolve',i:f.i,n:c.n,x:f.sx,y:f.sy})}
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
  build:{start(S,f,a){spend(f,20);f.cd.build=210;f.k.count++;a.steady=true;a.len=Math.floor((32+a.parts.length*9)*(f.awake>0?.45:1));for(const b of a.parts){b.held=f.i;b.part=1;b.sleep=false;b.stuck=0;b._x=b.x;b._y=b.y}check(S,a.parts.length<=3,'parts');for(const b of a.parts)check(S,len(b.x-f.sx,b.y-f.sy)<=R+.01,'reach 5 m');ev(S,{e:'call',i:f.i,ab:0,n:a.n2,x:f.sx,y:f.sy});bump(f,'build')},
   step(S,f,a){const k=Math.min(1,a.t/(a.len*.6)),e=k*k*(3-2*k);f.tx=f.x-f.face*.9;f.ty=f.y-1;f.sk=160;
    a.parts.forEach((b,i)=>{if(b.dead)return;const ang=a.t*.11+i*2.1,r=(1-k)*1+.35,x=f.sx+f.face*1.05+D.cos(ang)*r,y=f.sy+.1+D.sin(ang)*r*.6;b.x=b._x+(x-b._x)*e;b.y=b._y+(y-b._y)*e;b.a+=.09*(1-k)+.02;D.verts(b)});
    if(a.t%11===0)ev(S,{e:'click',i:f.i,x:f.sx+f.face,y:f.sy});
    if(a.t>=a.len){const ps=a.parts.filter(b=>!b.dead);if(!ps.length)return true;const hard=ps.reduce((s,b)=>s+b.hard,0)/ps.length,m=ps.reduce((s,b)=>s+b.m,0);
      S.obs=S.obs.filter(b=>!ps.includes(b));f.k.made={n:a.n2,parts:ps.map(b=>({b,type:b.type})),t:LIFE,evolved:false,used:0,uses:0,hard,m,heat:ps.reduce((s,b)=>s+b.heat,0)/ps.length,sharp:Math.max(...ps.map(b=>b.sharp)),dur:120+250*hard,max:120+250*hard,spin:0};
      if(a.n2==='shield')f.k.shieldHit=shield;a.done=true;bump(f,'made');bump(f,'made:'+a.n2);ev(S,{e:'made',i:f.i,n:a.n2,x:f.sx+f.face,y:f.sy,types:ps.map(b=>b.type)});return true}
    return false},
   end(S,f,a){if(a.done)return;f.cd.build=Math.min(f.cd.build,150);for(const b of a.parts){if(b.held===f.i){b.held=-1;b.part=0;b.vx=(S.rand()-.5)*3;b.vy=-1;b.owner=f.i;b.ownT=S.t;D.confine(S,b)}}ev(S,{e:'scatter',i:f.i,x:f.sx,y:f.sy})}},
  fire:{start(S,f,a){f.cd.weapon=f.k.made.evolved?120:110;spend(f,9);a.b.held=f.i;a.b.sleep=false;a.b.stuck=0;a.hx=a.b.x;a.hy=a.b.y},
   step(S,f,a){const b=a.b,o=D.foe(S,f);if(b.dead||b.held!==f.i||!f.k.made)return true;const k=Math.min(1,a.t/12);b.x=a.hx+(f.sx+f.face*.9-a.hx)*k;b.y=a.hy+(f.sy-a.hy)*k;D.verts(b);f.tx=f.x-f.face*.4;f.ty=f.y-.5;f.sk=200;
    if(a.t===22){const c=f.k.made,sp=Math.min(22,(c.evolved?21:15.5)),d=D.aim(S,f,b.x,b.y,o,sp,.7);D.confine(S,b);D.launch(S,f,b,d[0],d[1],sp);bump(f,'fired');ev(S,{e:'fire',i:f.i,x:b.x,y:b.y,dx:d[0],dy:d[1],type:b.type});c.uses++;wear(S,f,c.evolved?26:14);if(f.k.made&&!c.evolved)grow(S,f);a.more=c.evolved&&(a.k||0)<2?ammo(S,f):null}
    if(a.t===30&&a.more&&f.k.made){const n=(a.k||0)+1,b2=a.more;a.b=b2;a.k=n;a.t=8;b2.held=f.i;b2.sleep=false;b2.stuck=0;a.hx=b2.x;a.hy=b2.y;a.more=null}
    return a.t>34},end(S,f,a){if(a.b&&a.b.held===f.i){a.b.held=-1;D.verts(a.b)}}},
  bind:{start(S,f,a){f.cd.weapon=330;spend(f,12)},step(S,f,a){const o=D.foe(S,f),d=norm(o.x-f.x,o.y-f.y);f.tx=f.x+d[0]*.8;f.ty=f.y+d[1]*.6;f.sk=400;if(!f.k.made)return true;
    if(a.t===16){const c=f.k.made,hit=gapTo(f,o)<4.2&&!o.inv;ev(S,{e:'lash',i:f.i,x:f.sx,y:f.sy,tx:o.x,ty:o.y,hit});if(hit){const n=c.evolved?120:44;if(o.act)D.cancel(S,o);o.bound=Math.max(o.bound,n);o.stun=0;bump(f,'bound');ev(S,{e:'bound',i:o.i,x:o.x,y:o.y,n});D.hurt(S,o,10,{by:f.i,kind:'weapon',obj:'snare',x:o.x,y:o.y,dx:d[0],dy:d[1],force:.2});wear(S,f,c.evolved?110:60);if(f.k.made&&!c.evolved)grow(S,f)}D.learn(S,f,'weapon',hit)}
    return a.t>30}}},
 rules:[
  /* not working? take it apart and make something else */
  {id:'scrap',w(S,f,o){const c=f.k.made;if(!c||!f.quirk.adapt||!ready(f,'build')||f.energy<30)return 0;if(c.idle===undefined||c.u!==c.uses){c.u=c.uses;c.idle=S.t}if(S.t-c.idle<520)return 0;const p=plans(S,f);return p.some(q=>WORTH[q.n]>2.5&&q.n!==c.n)?2:0},do(S,f){bump(f,'scrap');fall(S,f,'scrap');f.cd.build=20}},
  {id:'build',w(S,f,o){if(f.k.made||!ready(f,'build')||f.energy<26||gapTo(f,o)<1.1)return 0;const p=plans(S,f);if(!p.length)return 0;f._p=p;const poor=p.length===1&&p[0].n==='club';if(poor&&S.t-(f.k.free||0)<230)return 0;return(poor?1.8:3.6)+(f.want<0?1.2:0)+(f.quirk.maker||0)+(gapTo(f,o)>3?1.6:0)},
   do(S,f){let p=f._p;if(S.rand()<f.smart){const v=p.map(q=>WORTH[q.n]*(.6+S.rand()*.6)*(q.n===f.k.last?.5:1)*(q.n==='club'?.6:1));p=p[v.indexOf(Math.max(...v))]}else p=p[Math.floor(S.rand()*p.length)];f.k.last=p.n;begin(S,f,'build',{n2:p.n,parts:p.p})}},
  {id:'weapon',w(S,f,o){const c=f.k.made;if(!c||!ready(f,'weapon')||f.energy<9)return 0;const g=gapTo(f,o),n=c.evolved?0:1.4;
    if(c.n==='spear')return g<f.reach+1.7?4.6+n:0;if(c.n==='hammer')return g<f.reach+.8?4.8+n:0;if(c.n==='club')return g<f.reach+.65?3.9+n:0;
    if(c.n==='snare')return g<4&&o.bound<=0?4.4:0;if(c.n==='launcher'){f._b=dist3(S,f,o)?ammo(S,f):null;return f._b?4.6:0}return 0},
   do(S,f){const c=f.k.made;if(c.n==='launcher')return begin(S,f,'fire',{b:f._b});if(c.n==='snare')return begin(S,f,'bind');
    const A={spear:{dmg:50,reach:1.8,w:3,stun:13,la:0,cd:84},hammer:{dmg:62,reach:.7,w:10,stun:18,la:12,cd:120},club:{dmg:50,reach:.5,w:4,stun:15,la:7,cd:88}}[c.n];
    f.cd.weapon=A.cd;const p=power(f,A.dmg);
    begin(S,f,'punch',{kind:'weapon',obj:c.n,w:f.wind+A.w,reach:f.reach+A.reach,dmg:p,stun:A.stun,launch:A.la*(c.evolved?1.2:1),force:c.evolved?.95:.6,cost:8,cdn:60,
     hit(S,f,o,h){if(h>4){bump(f,'weaponHit');c.uses++;wear(S,f,p*.8);if(f.k.made===c&&!c.evolved)grow(S,f);if(c.heat<-.4)o.chill=70}}})}}]});
function ammo(S,f){let best=null;for(const b of S.obs){if(b.dead||b.fix||b.rope||b.held>=0||b.m>6.5)continue;const d=len(b.x-f.sx,b.y-f.sy);if(d>R)continue;const s=Math.sqrt(b.m)*(1+b.sharp)-d*.1;if(!best||s>best.s)best={b,s}}return best&&best.b}
const dist3=(S,f,o)=>gapTo(f,o)>1.6;
function shield(S,f,d,info){const c=f.k.made;if(!c||!info.front||info.kind==='pressure')return d;const pass=c.evolved?.15:.45,b=d*(1-pass);info.soak=Math.max(info.soak||0,1-pass);info.shield=true;c.uses++;bump(f,'weaponHit');ev(S,{e:'shield',i:f.i,x:info.x,y:info.y,f:info.force||.2});info.stun=Math.floor(info.stun*(c.evolved?.2:.6));info.launch*=c.evolved?.2:.6;wear(S,f,b*(c.evolved?.75:1.25));if(f.k.made===c&&!c.evolved&&b>7)grow(S,f);return d*pass}
})(DuelSim);
/*SHOW*/
(globalThis.DuelLook=globalThis.DuelLook||{}).evolution={text:'1i634nq',faces:1,face:[.575,.2,.3],calls:['Material Reconfiguration','Functional Evolution'],kj:['再構成','機能進化'],frames:['gear','strip','split'],fist:['#f1e8dc','#cdbfd8'],hint:{x:0,y:0,w:1110,h:1314},
 hud(x,f,w,h,t){const A=DuelArt,c=f.k.made,Y=h/2;x.save();x.translate(24,Y);x.beginPath();x.arc(0,0,18,0,A.TAU);x.fillStyle=A.K;x.fill();x.lineWidth=3;x.strokeStyle=c?'#ffe14a':'#6b5a7c';x.stroke();if(c){const k=c.t/5400;x.beginPath();x.moveTo(0,0);x.arc(0,0,14,-Math.PI/2,-Math.PI/2+A.TAU*k);x.fillStyle=k<.2?'#ff2e88':'#ffe14a';x.fill()}x.strokeStyle=A.K;x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(0,-11);x.moveTo(0,0);const a=t*1.2;x.lineTo(Math.cos(a)*9,Math.sin(a)*9);x.stroke();x.restore();
  if(c){x.font='400 22px "League Gothic","Arial Narrow",sans-serif';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=5;x.strokeStyle=A.K;x.fillStyle=c.evolved?'#ffe14a':'#fdf4e1';const s=(c.evolved?'★ ':'')+c.n.toUpperCase();x.strokeText(s,52,Y-5);x.fillText(s,52,Y-5);x.fillStyle=A.K;x.fillRect(52,Y+8,96,8);x.fillStyle='#139a94';x.fillRect(54,Y+10,92*Math.max(0,c.dur/c.max),4)}},
 over(){},
 /* the made thing, put together from the very parts it took */
 front(x,f,X,Y,t,ctx){const A=DuelArt,c=f.k.made;if(!c)return;const g=f.face,ps=c.parts.map(p=>p.b),big=c.evolved?1.22:1,pl=ctx.place,q=ctx.swing||0;
  x.save();x.translate(X+g*(1.15+q*1.5),Y+.25-q*.1);x.scale(g*big,big);
  if(c.evolved){x.save();x.globalAlpha=.5+.2*Math.sin(t*8);x.strokeStyle='#ffe14a';x.lineWidth=.05;x.beginPath();for(let i=0;i<3;i++){const a=t*2+i*2.1;x.moveTo(Math.cos(a)*.5,Math.sin(a)*.5);x.arc(0,0,.5+i*.22,a,a+1.3)}x.stroke();x.restore()}
  const P=(b,a,X,Y,s=1)=>A.thing(x,b,pl,a,X,Y,s),band=(X,Y,w)=>{x.fillStyle='#e0aa3e';x.strokeStyle=A.K;x.lineWidth=.04;x.beginPath();x.roundRect(X-w/2,Y-.16,w,.32,.05);x.fill();x.stroke()},fin=(X,Y,r,k=1)=>{if(!c.evolved)return;x.fillStyle='#f1e8dc';x.strokeStyle=A.K;x.lineWidth=.04;for(const s of[-1,1]){A.poly2(x,[[X,Y+s*.1],[X+.5*k,Y+s*.1],[X+.1*k,Y+s*(.1+r)]]);x.fill();x.stroke()}};
  if(c.n==='spear'){P(ps[1],0,.1,0);fin(.55,0,.35);P(ps[0],ps[0].type==='knife'?0:t*.0,1.15,0);band(.78,0,.18)}
  else if(c.n==='hammer'){x.rotate(-.55+q*1.5);P(ps[1],0,.15,0);P(ps[0],Math.PI/2,1.0,0,.9);band(.6,0,.2);fin(1.1,0,.6,-.7)}
  else if(c.n==='saw'){P(ps[1],0,-.2,0,.8);fin(.1,0,.4);P(ps[0],c.spin,.75,0,c.evolved?1.45:1.15);x.beginPath();x.arc(.75,0,.12,0,A.TAU);x.fillStyle='#e0aa3e';x.fill()}
  else if(c.n==='shield'){ps.forEach((b,i)=>P(b,Math.PI/2+(b.type==='pot'?-Math.PI/2:0),.35,(i-(ps.length-1)/2)*.5,1.05));band(.35,-.45,.3);band(.35,.45,.3);if(c.evolved){x.strokeStyle='#ffe14a';x.lineWidth=.08;x.beginPath();x.arc(-.6,0,1.25,-.9,.9);x.stroke()}}
  else if(c.n==='launcher'){P(ps[1],0,.35,0);P(ps[0],Math.PI/2,-.35,0,1.1);band(.15,0,.2);band(.9,0,.14);fin(.4,0,.4)}
  else if(c.n==='snare'){P(ps[0],Math.sin(t*5)*.2,.2,0,1.1);P(ps[1],t*3,.75,.1,.7)}
  else{x.rotate(-.35+q*1.3);P(ps[0],0,.45,0,1.05);band(0,0,.2);fin(.3,0,.5)}
  x.restore()}};
