/* ===== DUEL, THE SHOW: runs a fight and turns what happens into a manga page that moves ===== */
const duelBuzz=p=>buzz(p);
const Duel=(()=>{
/* the width of the ground: one room, unless the mode lays out more */
let W=DuelSim.W;
const A=DuelArt,D=DuelSim,Fz=DuelFx,S0=DuelSnd,{K,PAP,TAU,cv}=A,H=D.H,r=(a,b)=>a+Math.random()*(b-a),pickOf=a=>a[Math.floor(Math.random()*a.length)];
const LOOKS=globalThis.DuelLook||{},LOOK=id=>LOOKS[id]||{faces:1,face:[.5,.1,.16],calls:['Ability','Ability'],kj:['能力','能力'],frames:['slab','split','strip'],fist:['#f1e8dc','#cdbfd8'],hud(){},over(){},front(){}};
/* which way a user's picture looks, and where the face is */
const USERFACE=globalThis.DuelFaces||{};
let G=null; // the fight on screen
/* with more than two of them: who somebody is facing, and who stands for a side */
const opp=(g,i)=>{const f=g.S.F[i];return f&&f.o?f.o.i:1-i},many=g=>g.N>2,lead=(g,s)=>{if(g.ffa&&g.S.over?.who>=0&&s===g.S.over.win)return g.S.over.who;if(!many(g))return s;let b=-1;g.S.F.forEach((f,i)=>{if(g.sides[i]===s&&(b<0||(f.out?0:f.hp+1)>(g.S.F[b].out?0:g.S.F[b].hp+1)))b=i});return b};
/* a thing that never was a Stand: only itself is drawn */
const alone=s=>!!(s.modes||s.beast),ids=g=>Array.from({length:g.N},(_,i)=>i),zero=(n,v=0)=>Array(n).fill(v),springs=n=>Array.from({length:n*2},()=>({x:0,v:0}));

/* ---------- who can fight ---------- */
const ready=s=>!!D.kits[s.id];
const shades={};
function standIn(s){if(shades[s.id]&&shades[s.id].glow===s.look.glow)return shades[s.id].u;const L=all().filter(x=>D.kits[x.id]),want=Math.max(0,L.findIndex(x=>x.id===s.id))%4;let n='Unknown '+s.id,i=0;while(hash(n)%4!==want&&i<60)n='Unknown '+s.id+(++i);
 const u={kind:'user',id:'shade-'+s.id,name:'Unknown User',jp:'',stand:s.id,params:{},art:'',look:{},shade:true};u.look=userLook({...u,name:n},all());u.svg=sized(shade({...u,name:n}));shades[s.id]={u,glow:s.look.glow};return u}
const dummySvg=sized0(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560"><g stroke="${INK}" stroke-width="12" stroke-linejoin="round"><path d="M176 300H224V556H176Z" fill="#8f5430"/><path d="M40 236L360 222V268L40 282Z" fill="#a9683a"/><path d="M110 190Q200 150 290 190L276 400Q200 430 124 400Z" fill="#d9a05f"/><path d="M118 260Q200 290 284 258M122 330Q200 360 280 328" fill="none"/><circle cx="200" cy="104" r="78" fill="#e6b87a"/></g><g fill="none" stroke-width="15"><circle cx="200" cy="282" r="58" stroke="#b3123f"/><circle cx="200" cy="282" r="26" stroke="#fdf4e1"/></g><circle cx="200" cy="282" r="9" fill="#b3123f"/><path d="M164 84l26 26m0-26l-26 26M212 84l26 26m0-26l-26 26M168 144H234" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/></svg>`);
function sized0(s){return s.replace('<svg ','<svg width="400" height="560" ')}
let dum=null;const DUMMY=()=>dum||(dum=(()=>{const s={...blankStand(),id:'dummy',name:'DUMMY',params:{},art:'',look:{g1:'#4a2b1a',g2:'#6b4128',base:'#c98a4b',plate:'#eec48a',accent:'#b3123f',glow:'#ffcf7a',face:'stencil',frame:'stone',ground:'burst',emblem:'fist',layout:'duel'}};s.look=withLook(s);s.modes=[['still','Stands still'],['moves','Moves around'],['attacks','Fights back']].map(([id,name])=>{const u={kind:'user',id,name,jp:'',stand:'dummy',params:{},art:'',svg:dummySvg,dummy:true,look:{}};u.look=userLook(u,[s]);return u});return s})());
/*LEGENDS*/
globalThis.LEGEND_NAMES=LEGENDS.map(l=>[l.user.id,l.user.name]);
/* dressed like any Stand on file, but only for a fight */
const legends=()=>memo('legends',()=>LEGENDS.map(l=>{const s={...blankStand(),...l.stand,legend:l};s.look=withLook(s);const u={kind:'user',stand:s.id,...l.user,look:{}};u.look=userLook(u,[s]);s.team=[u];return s}));
const getL=id=>legends().find(s=>s.id===id),isLegend=p=>!!p.s.legend;
const getS=id=>id==='dummy'?DUMMY():getL(id)||BEASTS()[id]||find(id),isDummy=p=>p.s.id==='dummy';
const usersFor=s=>{if(s.modes)return s.modes;if(s.legend||s.beast)return s.team;const l=usersOf(s.id);return l.length?l:[standIn(s)]};
const userOf=(s,id)=>usersFor(s).find(u=>u.id===id)||usersFor(s)[0];
/* the words the kit was made from; if they change, only the owner is told */
const stale=s=>LOOKS[s.id]?.text&&LOOKS[s.id].text!==hash([s.main.title,s.main.body,...s.secondary.flatMap(x=>[x.title,x.body]),s.limitations].join('|')).toString(36);
const pair=(sid,uid)=>{const s=getS(sid);return s&&ready(s)?{s,u:userOf(s,uid)}:null};
/* drawn figures carry no size of their own, and a canvas needs one */
const sized=svg=>{const v=svg.match(/viewBox="([\d.\s-]+)"/),[,,w,h]=v?v[1].trim().split(/\s+/):[0,0,400,560];return svg.replace('<svg ',`<svg width="${w}" height="${h}" `)};
const bare=u=>!u.art;
const usrc=u=>u.art||memo('sh'+u.id+u.look.glow,()=>blobUrl(u.svg||sized(shade(u))));
const ssrc=s=>s.beast?usrc(s.team[0]):s.modes?memo('dm',()=>blobUrl(dummySvg)):s.art||memo('ss'+s.id+artKey(s.look),()=>blobUrl(sized(figureSvg(s.look,hash(s.name)))));
const spec=p=>({stand:{id:p.s.id,...p.s.params},user:{id:p.u.id,...p.u.params,...(p.u.corner?{corner:p.u.corner}:{})}});
/* a link remembers the rules and the grades it was fought under */
/* raise LV when a legend's own rules change: only their links grow old */
const LV=3,stamp=(A,B)=>D.RULES+(hash(JSON.stringify(Array.isArray(A)?[A.map(spec),B.map(spec)]:[spec(A),spec(B)])+([B].flat().some(isLegend)?'L'+LV:''))%46656).toString(36).padStart(3,'0');
const pid=p=>p.s.id+'~'+p.u.id,link=(a,b,pl,seed)=>`duel/${pid(a)}/${pid(b)}/${pl}/${(seed>>>0).toString(36)}.${stamp(a,b)}`;
const mlink=(md,A,B,pl,seed)=>!md||md==='duel'?link(A[0],B[0],pl,seed):`duel/@${md}/${A.map(pid)}/${B.map(pid)}/${pl}/${(seed>>>0).toString(36)}.${stamp(A,B)}`;
const tone2=(p,alt)=>{const L=p.s.look;return{g:alt?mix(L.g1,'#ff2e88',.35):L.g1,f:fieldOf(L),gl:alt?'#ff5aa6':L.glow,ba:L.base,ac:L.accent,pl:L.plate}};
/* its owner may have said which way it faces, how large it is in a fight and where it is torn off */
const frs=x=>x?.look?.frames||{},cutOfX=(x,d)=>frs(x).fight?.c!==undefined?frs(x).fight.c/100:d,sizeOf=x=>frs(x).fight?.z||1,facesOf=(x,d)=>frs(x).faces||d||1,own=(f,x)=>{if(f)f.own=x;return f};
const sopt=(p,ppm,alt)=>{const k=LOOK(p.s.id),z=sizeOf(p.s);return{cut:cutOfX(p.s,k.cut),faces:facesOf(p.s,k.faces),glow:alt?'#ff5aa6':p.s.look.glow,rim:alt?'#ff5aa6':p.s.look.glow,h:3.2,area:6.5*z*z,maxw:3.95*z,maxh:3.65*z,ppm,alt}};
const sfig=(p,ppm,alt)=>A.figure('s'+p.s.id,ssrc(p.s),{...sopt(p,ppm,alt),hint:LOOK(p.s.id).hint}).then(f=>own(f,p.s));
const spieces=(p,ppm,alt)=>LOOK(p.s.id).parts?A.pieces('s'+p.s.id,ssrc(p.s),{faces:1,glow:alt?'#ff5aa6':p.s.look.glow,rim:alt?'#ff5aa6':p.s.look.glow,h:1.34,ppm,boxes:[[0,.28,.52,.72],[.49,0,.51,.72]]}):Promise.resolve(null);
const ufig=(p,ppm,alt)=>{const k=USERFACE[p.u.id]||{faces:1},z=sizeOf(p.u);return A.figure('u'+p.u.id,usrc(p.u),{cut:p.u.dummy?.02:p.u.beast?0:bare(p.u)?.04:cutOfX(p.u,k.cut),faces:facesOf(p.u,k.faces),glow:alt?'#ff5aa6':p.s.look.glow,rim:PAP,h:(k.h||(p.u.beast?(p.s.id==='brute'?2.5:p.s.id==='hound'?1.5:1.95):bare(p.u)?2:2.3))*z,maxw:(k.maxw||2.6)*z,ppm,alt}).then(f=>own(f,p.u))};
/* a Stand whose rings are its own: the body without them, and each of them by itself */
const RINGART={W:780,H:1476,rings:[{src:'live/parallax-r0.webp',x:211,y:124.5,w:238,h:183,a:-.59},{src:'live/parallax-r1.webp',x:611,y:91.5,w:110,h:183,a:1.25},{src:'live/parallax-r2.webp',x:713,y:165.5,w:66,h:163,a:1.44}]};
async function orbit(p,ppm,alt){if(!LOOK(p.s.id).orbit)return null;const K0=aliveOf(p.s),K=K0&&K0.body?K0:RINGART;try{const O=sopt(p,ppm,alt),fig=K.body?await A.figure('o'+p.s.id,K.body.src,O).then(f=>own(f,p.s)):await sfig(p,ppm,alt);const im=await Promise.all([A.loadImg(K.body?K.body.src:ssrc(p.s)),...K.rings.map(r=>A.loadImg(r.src))]),bx=K.body?K.body.x:0,by=K.body?K.body.y:0,bw=K.body?im[0].naturalWidth:K.W,bh=(K.body?im[0].naturalHeight:K.H)*(1-(O.cut??.38)),z=(fig.w-.24)/bw;const gl=alt?'#ff5aa6':p.s.look.glow,edge=(m,w,h)=>{const S=96,P=.12*S,c=cv(Math.round(w*S+P*2),Math.round(h*S+P*2)),t=cv(c.width,c.height),y=t.getContext('2d'),x=c.getContext('2d');y.drawImage(m,P,P,w*S,h*S);const tint=k=>{const q=cv(c.width,c.height),v=q.getContext('2d');v.drawImage(t,0,0);v.globalCompositeOperation='source-in';v.fillStyle=k;v.fillRect(0,0,q.width,q.height);return q};for(const[k,r]of[[gl,.062],[INK,.034]]){const q=tint(k);for(let i=0;i<14;i++)x.drawImage(q,Math.cos(i/14*TAU)*r*S,Math.sin(i/14*TAU)*r*S)}x.drawImage(t,0,0);return c};return{fig,rings:K.rings.map((r,n)=>({im:edge(im[n+1],r.w*z,r.h*z),pw:r.w*z+.24,ph:r.h*z+.24,w:r.w*z,h:r.h*z,dx:(r.x-bx-bw/2)*z,dy:(r.y-by-bh/2)*z,a:r.a,len:Math.hypot(r.w*Math.cos(r.a),r.h*Math.sin(r.a))*z}))}}catch{return null}}
/* the figure without its rings, wherever only a figure is wanted */
const bodyFig=(g,i)=>g.ob?.[i]?.fig||g.sf[i];
/* somebody wants a ring somewhere, for a moment */
function ringJob(g,i,x,y,a,rad,life=.2){const o=g.ob?.[i];if(!o)return Fz.mring(x,y,a,rad);const q=(g.orbQ=g.orbQ||{});(q[i]=q[i]||[]).push({key:'m'+(g.orbN=(g.orbN||0)+1),x,y,a,rad,t:life,pr:3})}
/* there are three of them, and every one that is ever seen is one of the three: nearest free one goes; if all are out, one leaves what it was doing and another takes over */
function ringMove(g,f,X,Y,t,dt){const o=g.ob[f.i],face=f.face*o.fig.faces,big=f.big||1,st=(g.orb=g.orb||{})[f.i]=g.orb[f.i]||o.rings.map((r,n)=>({x:X+face*r.dx*big,y:Y+r.dy*big,r:0,s:big,f:face,job:'',tr:[]})),Q=((g.orbQ=g.orbQ||{})[f.i]||[]).filter(q=>(q.t-=dt)>0);g.orbQ[f.i]=Q;
 const D_=[...Q];for(const r of f.k.rings||[])D_.push({key:'s'+r.id,x:r.x,y:r.y,a:Math.atan2(r.ny,r.nx),rad:r.r,pr:2});
 const foe_=f.o,act=f.act,ea=foe_&&foe_.act,near=foe_&&Math.hypot(foe_.x-f.x,foe_.y-f.y)<4.6;
 if(f.guard>0&&!g.S.over){const gx=f.x+f.face*1.42,gy=f.y-.05;[[0,0,1.22],[-.1,-.5,1.15],[.1,.5,1.15]].forEach(([dx,da,r],n)=>D_.push({key:'g'+n,x:gx+dx*f.face,y:gy,a:(f.face>0?0:Math.PI)+da*.6+Math.sin(t*3+n)*.04,rad:r,pr:1}))}
 else if(near&&!g.S.over&&!f.stun&&(act&&act.n==='clash'||ea&&/^(barrage|punch|clash)$/.test(ea.n))){/* ready, in front, before anything arrives */const d=D.norm(foe_.x-f.sx,foe_.y-f.sy),a=Math.atan2(d[1],d[0]);for(let n=0;n<3;n++){const s=(n-1)*.72;D_.push({key:'r'+n,x:f.sx+d[0]*(1.15-.18*Math.abs(n-1))-d[1]*s,y:f.sy-.1+d[1]*1.1+d[0]*s,a:a+(n-1)*.35+Math.sin(t*6+n*2)*.08,rad:.46,pr:.5})}}
 D_.sort((a,b)=>b.pr-a.pr);const keys=new Map(D_.map(q=>[q.key,q]));for(const q of st){const d=keys.get(q.job);if(d)d.by=q;else q.job=''}
 for(const d of D_){if(d.by)continue;let best=null,bd=1e9;for(const q of st){const had=keys.get(q.job);if(had&&had.pr>=d.pr)continue;const c=Math.hypot(q.x-d.x,q.y-d.y)+(had?3+had.pr*4:0);if(c<bd){bd=c;best=q}}if(best){const had=keys.get(best.job);if(had)had.by=null;best.job=d.key;best.fresh=true;d.by=best;if(best.f<0&&d.pr>=1)best.f=1}}
 o.rings.forEach((r,n)=>{const q=st[n],d=keys.get(q.job),hx=X+face*r.dx*big+Math.sin(t*1.3+n*2)*.06,hy=Y+r.dy*big+Math.cos(t*1.1+n*1.7)*.08;q.out=!!d;const T=d?{x:d.x,y:d.y,r:d.a+Math.PI/2-r.a,s:d.rad*2.1/r.len}:{x:hx,y:hy,r:Math.sin(t*.9+n*2.1)*.12*face,s:big};if(d)q.f=1;else if(Math.hypot(q.x-hx,q.y-hy)<.5)q.f=face;
  let dr=T.r-q.r;dr-=Math.PI*Math.round(dr/Math.PI);if(!d)dr=T.r-q.r;const sp=d?d.pr>2?62:d.pr>1?34:d.pr===1?24:15:10,k=dt?1-Math.exp(-dt*sp):0,x0=q.x,y0=q.y;q.x+=(T.x-q.x)*k;q.y+=(T.y-q.y)*k;q.r+=dr*Math.min(1,k*1.2);q.s+=(T.s-q.s)*k;const mv=Math.hypot(q.x-x0,q.y-y0);if(dt){q.tr=q.tr.filter(e=>(e.t-=dt)>0);if(mv>.16){const c=Math.min(5,Math.ceil(mv/.3));for(let e=0;e<c;e++)q.tr.push({x:x0+(q.x-x0)*e/c,y:y0+(q.y-y0)*e/c,r:q.r,s:q.s,f:q.f,t:.11});if(q.tr.length>14)q.tr.splice(0,q.tr.length-14)}}
  if(!d){const far=Math.hypot(hx-q.x,hy-q.y);if(far<.35){q.x=hx;q.y=hy}q.away=far>.6}else q.away=true})}
/* at home behind it, and in front of it when they have been sent somewhere */
function rings3(g,x,f,X,Y,t,dt,rise,front){const o=g.ob?.[f.i];if(!o)return;f.vis=true;if(!front)ringMove(g,f,X,Y,t,dt);const st=g.orb[f.i];o.rings.forEach((r,n)=>{const q=st[n];if((q.out||q.away)!==front)return;const al=rise*gone_(g,f.i),one=(e,a)=>{x.save();x.globalAlpha=al*a;x.translate(e.x,e.y);x.rotate(e.r);x.scale(e.f*e.s,e.s);x.drawImage(r.im,-r.pw/2,-r.ph/2,r.pw,r.ph);x.restore()};for(const e of q.tr)one(e,.32*e.t/.11);
  if(q.job[0]==='m'||q.job[0]==='g'){x.save();x.globalAlpha=al*.34;x.translate(q.x,q.y);x.rotate(q.r+r.a);x.scale(1,.42);x.fillStyle='#6effbe';x.beginPath();x.arc(0,0,r.len*q.s*.47,0,TAU);x.fill();x.restore()}one(q,1)})}
const uface=p=>p.u.beast?{faces:1,face:[.5,.26,.4]}:p.u.dummy?{faces:1,face:[.5,.2,.28]}:bare(p.u)?{faces:1,face:[.5,.3,.3]}:USERFACE[p.u.id]||{faces:1,face:[.5,.1,.17]};

/* ---------- build the screen ---------- */
const barPts=s=>{const R=rng(s),p=['0% 0%'];p.push('100% 0%');for(let i=0;i<=6;i++)p.push(`calc(100% - ${i%2?2+R()*4|0:8+R()*9|0}px) ${i/6*100}%`);p.push('0% 100%');return p.join(',')};
function hudSide(p,i,alt,side=i,small=false){const c=tone2(p,alt),L=p.s.look;return`<div class="vs-side s${side}${small?' small':''}" data-i="${i}" style="--g:${c.g};--f:${c.f};--gl:${c.gl};--on:${onColor(c.gl)}">
 <div class="vs-por"><canvas width="132" height="132"></canvas></div>
 <div class="vs-bar" role="progressbar" aria-label="${esc(p.u.name)} health" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i class="vlag"></i><i class="vhp"></i><b class="vtear"></b><span class="vs-hn"></span></div>
 <div class="vs-en"><i></i>${D.kits[p.s.id].fists===false||isDummy(p)||small?'':'<u></u>'}<em>Energy</em><b></b></div>
 <div class="vs-nm"><span class="vs-st face-${L.face}">${esc(showName(p.s))}</span><span class="vs-us">${esc(p.u.name)}</span></div>
 <canvas class="vs-ic" width="440" height="112"></canvas><div class="vs-team"></div></div>`}
async function fight(cfg,own){
 stop();const{a,b,place,seed}=cfg,A_=cfg.A||[a],B_=cfg.B||[b],mode=D.modes[cfg.mode]||null,on=mode?.on?mode.on({on:cfg.on,teams:[A_,B_]}):[1,1],seats=[...A_.slice(0,on[0]).map((p,n)=>({p,n,side:0})),...B_.slice(0,on[1]).map((p,n)=>({p,n,side:1}))],N=seats.length,my=G={cfg,team:[A_,B_],N,on,at:N>2?seats.map(q=>q.n):[0,0],mode,figs:new Map(),roster:[],dead:false,t:0,acc:0,hold:0,slow:1,slowT:0,speed:1,paused:false,phase:'load',ev:[],shake:0,cam:{x:W/2,y:H/2,z:1},snaps:[],nar:{t:0,until:0},callT:-9,combo:zero(N),comboT:zero(N),sq:springs(N),flash:zero(N),rise:zero(N),ambient:[],wallMarks:[],stat:Array.from({length:N},()=>({max:0,hits:0,clash:0})),calm:still()};
 const alt=a.s.id===b.s.id;my.wide=mode?.wide||1;my.ffa=!!mode?.ffa;W=D.W*my.wide;my.cam.x=W/2;my.pl=seats.map(q=>q.p);my.alt=seats.map(q=>q.side===1&&!q.p.s.beast&&A_.some(z=>z.s.id===q.p.s.id));my.col=my.pl.map((p,i)=>tone2(p,my.alt[i]));my.look=my.pl.map(p=>LOOK(p.s.id));my.sides=seats.map(q=>q.side);my.L2=[0,on[0]];
 document.body.classList.add('vsing');pal=[my.col[0].g,my.col[my.L2[1]].g,my.col[0].gl,PAP];
 app.innerHTML=`<div class="vs vs-f" style="--lg:${my.col[0].g};--rg:${my.col[my.L2[1]].g};--lf:${my.col[0].f};--rf:${my.col[my.L2[1]].f}"><canvas id="vsc"></canvas>
 <div class="vs-hud${N>2?' many':''}">${N>2?`<div class="vs-col">${my.pl.map((p,i)=>my.sides[i]?'':hudSide(p,i,my.alt[i],0,true)).join('')}</div>`:hudSide(a,0)}<div class="vs-mid"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${star(50,50,50,38,12)}" fill="var(--ink)"/><path d="${star(50,50,43,33,12)}" fill="var(--gold)"/></svg><b>75</b><div class="vs-mode"></div></div>${N>2?`<div class="vs-col r">${my.pl.map((p,i)=>my.sides[i]?hudSide(p,i,my.alt[i],1,true):'').join('')}</div>`:hudSide(b,1,alt)}</div>
 <div class="vs-nar" aria-live="polite"><p></p></div><div class="vs-call" aria-hidden="true"></div><div class="vs-open" aria-hidden="true"></div>
 <div class="vs-ctl"><a class="vs-b" href="#duel" data-c="leave">Leave</a><button class="vs-b" data-c="pause">Pause</button><button class="vs-b" data-c="speed">1×</button><button class="vs-b" data-c="set" aria-label="Settings">⚙</button></div></div>`;
 my.root=$('.vs');my.c=$('#vsc');my.x=my.c.getContext('2d',{alpha:false});
 document.fonts?.load?.('400 1em "Dela Gothic One"','ゴドッバキガシャンズンメキ決闘残刻無駄オラ勝敗破裂屈折衝撃轟覚醒');document.fonts?.load?.('400 1em "League Gothic"');
 const T=await Promise.all(my.pl.map((p,i)=>loadFig(my,p,my.alt[i])));if(my.dead)return;my.pt=T.map(v=>v&&v[2]);my.ob=T.map(v=>v&&v[3]);loadTeam(my);my.train=isDummy(a)||isDummy(b);my.dsum=zero(N);my.tr={total:0,hits:0,max:0,last:0,log:[],kinds:{}};
 if(T.some(t=>!t||!t[0]||!t[1])){app.innerHTML=`<div class="vs vs-err"><h2>A picture could not be loaded</h2><a class="slab" href="#duel">Back</a></div>`;return}
 my.sf=T.map(v=>v[0]);my.uf=T.map(v=>v[1]);my.figK=my.pl.map((p,i)=>fkey(p,my.alt[i]));
 my.play=cfg.play?{i:cfg.me??0,tape:cfg.extra.tape}:null;my.S=D.start(setup(my));if(cfg.net)olArm(my,cfg.net);my.place=D.places[place];mark(my);my.roster=[{t:0,pl:[...my.pl]}];
 if(my.play)padOn(my);else if(my.train)trainer(my);ordersBar(my);my.ink=A.PLACE[place];size(my);portraits(my);teamHud(my);modeHud(my);const wm=()=>{if(!my.dead)Fz.warm([...new Set(my.col.flatMap(c=>[c.f,c.gl]))])};(document.fonts?.ready||Promise.resolve()).then(()=>setTimeout(wm,900));
 my.onres=()=>size(my);addEventListener('resize',my.onres);
 my.onvis=()=>{if(document.hidden)my.wasHidden=true;else my.last=performance.now()};document.addEventListener('visibilitychange',my.onvis);
 my.onkey=e=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;if(e.key===' '){if(my.play&&my.phase!=='open')return;e.preventDefault();my.phase==='open'?my.skip?.():my.phase==='fight'&&pause(my)}else if(e.key==='Enter'&&my.phase==='open')my.skip?.();else if(e.key==='Escape')location.hash='duel'};addEventListener('keydown',my.onkey);
 $('.vs-ctl').onclick=e=>{const k=e.target.closest('[data-c]')?.dataset.c;if(k==='pause')pause(my);if(k==='set')settings(my);if(k==='speed'){my.speed={1:2,2:.5,.5:1}[my.speed];e.target.textContent=my.speed===.5?'½×':my.speed+'×';Snd.syn.btn()}};
 my.root.addEventListener('click',e=>{if(my.phase==='open'&&!e.target.closest('.vs-ctl'))my.skip?.()});
 for(const i of ids(my))loadBig(my,i);
 if(!await allHere(my)||my.dead)return;my.last=performance.now();
 if(my.train)Snd.scene('menu');else{Snd.scene('menu',{soft:true});Snd.prepare('fight')}Snd.mood(my.train?'full':'tense',.5);ambient(my);my.last=performance.now();my.raf=requestAnimationFrame(t=>loop(my,t));
 opening(my)}
/* nothing starts until everything it needs is really there. Somebody in a hurry may go ahead */
async function allHere(g){if(g.train||!Snd.on)return true;const vs=[...new Set(g.pl.concat(...g.team).filter(isLegend).flatMap(p=>Object.values(LOOK(p.s.id).vox).flat()))],kq=[...g.pl,...g.team.flat()].some(p=>p.s.id==='killerqueen'),e=document.createElement('div');e.className='vs-load';e.innerHTML='<b>Getting everything here</b><i><u></u></i><button type="button" class="slab plain" hidden>Start without waiting</button>';let shown=false,go;const now=new Promise(k=>go=k),t1=setTimeout(()=>{if(!g.dead){shown=true;g.root.append(e)}},260),t2=setTimeout(()=>{$('button',e).hidden=false},4000);$('button',e).onclick=()=>go();
 await Promise.race([Snd.ensure([...Snd.ALL,...vs,...(vs.length?['tstop','tresume','erase']:[])],['fight','end',...(kq?['kira','kirakill']:[])],k=>{const u=$('u',e);if(u)u.style.width=Math.round(k*100)+'%'}),now,new Promise(k=>setTimeout(k,25000))]).catch(()=>{});clearTimeout(t1);clearTimeout(t2);if(shown)e.remove();return !g.dead}
function stop(){W=D.W;clipNow?.close(true);const g=G;if(!g)return;G=null;g.dead=true;g.padOff?.();if(g.frozen){g.frozen=false;Snd.thaw()}cancelAnimationFrame(g.raf);removeEventListener('resize',g.onres);removeEventListener('keydown',g.onkey);document.removeEventListener('visibilitychange',g.onvis);(g.timers||[]).forEach(clearTimeout);Fz.clear();document.body.classList.remove('vsing')}
const later=(g,ms,f)=>{(g.timers=g.timers||[]).push(setTimeout(()=>{if(!g.dead)f()},ms))};
function pause(g){if(g.phase!=='fight')return;g.paused=!g.paused;const b=$('.vs-ctl [data-c=pause]');if(b)b.textContent=g.paused?'Resume':'Pause';g.root.classList.toggle('paused',g.paused);Snd.syn.btn();Snd.mood(g.paused?'write':'full')}
function size(g){const vw=innerWidth,vh=innerHeight,d=Math.min(1.5,devicePixelRatio||1)*(g.lowres||1);g.vw=vw;g.vh=vh;g.d=d;g.c.width=Math.round(vw*d);g.c.height=Math.round(vh*d);
 g.tall=vw<vh*.9;const low=vh<460;g.top=g.tall?138:low?34:88;g.bot=g.tall?Math.max(200,vh*.26):low?6:22;
 const ah=vh-g.top-g.bot;g.fit=Math.min(vw/(D.W+(g.tall?.4:.9)),ah/(H+.95));g.cx=vw/2;g.cy=g.top+ah/2;g.area={w:vw,h:ah};
 const bp=Math.min(96,(g.tall?ah/(H+.95):g.fit)*d);g.bp=bp;g.bg=A.backdrop(g.S.place.id,bp,H);gutter(g);Fz.cap=vw<700?200:300}
/* the paper round the panel: each fighter's colours, meeting on a slant */
function gutter(g){const c=g.gut=cv(g.vw,g.vh),x=c.getContext('2d'),w=g.vw,h=g.vh;x.fillStyle=g.col[0].g;x.fillRect(0,0,w,h);x.fillStyle=g.col[g.L2[1]].g;x.beginPath();x.moveTo(w*.56,0);x.lineTo(w,0);x.lineTo(w,h);x.lineTo(w*.44,h);x.fill();
 for(const[i,s]of[[0,0],[1,1]]){x.save();x.beginPath();s?(x.moveTo(w*.56,0),x.lineTo(w,0),x.lineTo(w,h),x.lineTo(w*.44,h)):(x.moveTo(0,0),x.lineTo(w*.56,0),x.lineTo(w*.44,h),x.lineTo(0,h));x.clip();x.fillStyle=g.col[g.L2[i]].f;x.globalAlpha=.8;const st=15,hx=s?w:0;x.beginPath();for(let j=0;j*st<h;j++)for(let k=0;k*st<w*.5;k++){const X=s?w-k*st-(j&1?st/2:0):k*st+(j&1?st/2:0),Y=j*st,q=(1-k*st/(w*.5))*Math.abs(Y/h-.5)*13;if(q>.8){x.moveTo(X+q,Y);x.arc(X,Y,q,0,TAU)}}x.fill();x.restore()}
 x.fillStyle='rgba(18,10,24,.35)';x.fillRect(0,0,w,h);
 /* upright phones have room to spare: both Stands stand under the panel */
 if(g.tall&&g.sf){const fh=h*.215,y=h-80;for(const i of[0,1]){const f=g.big?.[g.L2[i]]||g.sf[g.L2[i]];if(!f)continue;const s=fh/f.h;x.save();x.translate(i?w*.78:w*.22,y-fh/2);x.scale((i?-1:1)*f.faces*s,s);x.drawImage(f.c,-f.w/2,-f.h/2,f.w,f.h);x.restore()}}}
/* where the face is: where its owner put it, where it was found, or where the kit says */
function faceOf(fig,f){const q=fig.src,x=fig.own,h=x?.look?.frames?.head;if(!q||!q.b||x?.legend||x?.shade)return f;const A_=q.an;if(!A_||isLegendId(x?.id))return f;const c=h?{x:h[0]*A_.W,y:h[1]*A_.H,d:h[2]*A_.H}:A_.kind==='photo'?null:A_.face;return c?[(c.x-q.b.x)/q.b.w,(c.y-q.b.y)/q.b.h,c.d/q.b.h]:f}
const isLegendId=id=>LEGENDS.some(l=>l.stand.id===id||l.user.id===id);
function head(x,fig,f,w,h,flip,zoom=1,pl='cutin'){if(!fig)return;const[fx,fy,fs]=faceOf(fig,f),P=.12,iw=fig.w-P*2,ih=fig.h-P*2,F=fig.own?.look?.frames?.[pl]||{},s=h/(ih*fs*2.1)*zoom*(F.z||1);x.save();x.translate(w/2+(F.x||0)/100*w*(flip?-1:1),h*.5+(F.y||0)/100*h);x.scale((flip?-1:1)*fig.faces*s,s);x.drawImage(fig.c,-fx*iw-P,-fy*ih-P,fig.w,fig.h);x.restore()}
function portraits(g){$$('.vs-por canvas').forEach((c,i)=>{const x=c.getContext('2d'),col=g.col[i],r=!!g.sides[i];if(!g.uf[i])return;x.fillStyle=col.f;x.fillRect(0,0,132,132);x.fillStyle=col.g;A.poly2(x,[[0,132],[0,60],[132,20],[132,132]]);x.fill();if(g.pl[i].s.beast){head(x,g.uf[i],uface(g.pl[i]).face,132,132,r,1,'hud');return}x.save();x.translate(r?16:-16,-8);head(x,g.sf[i],g.look[i].face,132,132,r,1.15,'hud');x.restore();x.save();x.translate(r?-36:36,34);head(x,g.uf[i],uface(g.pl[i]).face,132,132,r,.8,'hud');x.restore()})}
/* ---------- time ---------- */
function mark(g){for(const b of g.S.obs){b.rx=b.x;b.ry=b.y;b.ra=b.a}for(const f of g.S.F){if(f.k.orbs)for(const o of f.k.orbs){o.rx=o.x;o.ry=o.y}f.rx=f.x;f.ry=f.y;f.rsx=f.sx;f.rsy=f.sy}}
function loop(g,now){if(g.dead)return;g.raf=requestAnimationFrame(t=>loop(g,t));
 let dt=Math.max(0,Math.min(.05,(now-g.last)/1000));g.last=now;if(document.hidden)return;g.t+=dt;perf(g,dt);
 if(g.phase==='fight'||g.phase==='over'){
  if(!g.paused){
   if(g.hold>0)g.hold-=dt;else{let k=g.speed*g.slow;if(g.slowT>0){g.slowT-=dt;if(g.slowT<=0)g.slow=1}
    g.acc+=dt*k;let n=0;while(g.acc>=D.DT&&n<5){g.acc-=D.DT;n++;advance(g);if(g.hold>0){g.acc=0;break}}if(n>=5)g.acc=0}
   if(g.phase==='fight'){hud(g);quiet(g);if(g.train)trainStep(g);if(!g.S.over){const m=many(g)?1:Math.min(g.S.F[0].hp/g.S.F[0].maxhp,g.S.F[1].hp/g.S.F[1].maxhp);if(m<.36||g.S.sudden)S0.tension(Math.max(0,1-m/.36))}}}}
 draw(g,g.paused?0:dt)}
/* a tired laptop gets fewer pixels before it gets fewer frames */
function perf(g,dt){if(g.phase!=='fight'||g.paused)return;g.pf=(g.pf||0)*.96+dt*.04;g.pn=(g.pn||0)+1;if(g.pn>240&&g.pf>.0215&&(g.lowres||1)>.7){g.lowres=(g.lowres||1)*.86;g.pn=0;g.pf=.016;size(g)}}

/* ---------- what each event looks and sounds like ---------- */
const KANA={light:['バキ','ドッ','ガッ','ゴッ'],big:['ドゴォ','バキィ','ズドン','ドグォ'],glass:['ガシャン','パリン'],wood:['バキャ','メキ'],metal:['ガキン','ゴン'],stone:['ガラ','ドガッ'],wall:['ドゴォン','ズガァン']};
const MATC={wood:['#c98a4b','#8f5430','#eec48a'],stone:['#93809f','#5c4674','#cfc0d8'],glass:['#e8fbff','#9fd8ff','#ffffff'],ice:['#9fe6f2','#d9fbff','#5cbfd8'],metal:['#8f9db8','#dbe6f5','#4d5878'],gas:['#f06a1f','#ffc21a','#4d2030'],bamboo:['#57c06c','#1f7a42','#b8f0a0'],rope:['#d8b06a','#8f6530','#f3d9a4'],rubber:['#2b2436','#6b6080','#1d1628'],piano:['#1d1228','#fffaf0','#4a3566']};
const name=(g,i)=>g.pl[i].s.name,uname=(g,i)=>g.pl[i].u.dummy?'the dummy':g.pl[i].u.name==='Unknown User'?'The user of '+g.pl[i].s.name:g.pl[i].u.name;
function kick(g,k,v){const q=g.sq[k];q.v+=v}
const buzz=p=>{if(!S0.mute)duelBuzz(p)};
const frz=(g,ms)=>{if(!g.calm)g.hold=Math.max(g.hold,(g.play?Math.min(ms,70):ms)/1000)},quake=(g,a)=>{if(!g.calm)g.shake=Math.max(g.shake,a*SET.shake)},punchIn=(g,x,y,z,t)=>{if(g.calm||g.play&&g.phase==='fight')return;g.focus={x,y,z,t}};
const FORM={hammer:'HAMMER FIST',spike:'SPIKE',long:'LONG ARM',shell:'CLAY SHIELD',armor:'CLAY WRAP',cushion:'CUSHION',fist:'HEAVY FIST'},RING={shot:'RING SHOT',deflect:'RING: DEFLECT',fist:'RING: COUNTER',divert:'RING: DIVERT'},PROP={weight:'WEIGHT',sharp:'SHARPNESS',heat:'HEAT',hard:'HARDNESS',bounce:'BOUNCE',size:'SIZE',clear:'VISIBILITY',firm:'TOUGHNESS'},NM=n=>LOOKS.evolution?.N[n]||String(n).toUpperCase();
/* the fight in plain words */
function said(g,e){const i=e.i,T=(txt,pr,col,user)=>word_(g,i,txt,col,pr,user);switch(e.e){
 case'hit':if(e.blocked&&e.kind!=='barrage')T('BLOCKED',2,'#9fd8ff',1);else if(e.crit)word_(g,i,'CRITICAL','#ffe14a',2,1);break;
 case'charge':T('STORED '+Math.round(e.d),3,'#7ff0e0');break;case'release':T('RETURNED +'+Math.round(e.d)+(e.left?' · '+e.left+' LEFT':''),4,'#7ff0e0');break;case'full':T('FULL',2,'#ff9d2e');break;case'overload':T('OVERLOADED',5,'#ff5aa6');break;
 case'mold':if(FORM[e.form])T(FORM[e.form],2);break;case'wave':T('GROUND STRIKE',3);break;
 case'made':T(NM(e.n)+' BUILT',4);break;case'evolve':T('EVOLVED ×3',5,'#ffe14a');break;case'apart':T(e.why==='time'?'TIME IS UP':e.why==='worn'?'WORN OUT':e.why==='broken'?'BROKEN':'TAKEN APART',3);break;case'shield':T('SHIELDED',2);break;case'fire':T('FIRED',3);break;case'bound':word_(g,i,'BOUND','#d8b06a',4,1);break;
 case'ring':T(RING[e.why]||'RING',2);break;case'refract':T(e.what==='fist'?'PUNCH TURNED':e.what==='foe'?'DIVERTED':'REDIRECTED',4,'#8fffc8');break;case'mini':if(e.big)T('PUNCH TURNED',4,'#8fffc8');break;case'rim':T('HIT THE RIM',2,'#ff9d2e');break;case'tooBig':T('TOO LARGE',3,'#ff9d2e');break;
 case'mark':T('MARKED',1,'#6acdfb');break;case'exchange':T(PROP[e.p]+' SWAPPED',5,LOOKS.crossfade.P[e.p][4]);break;case'orbBlock':T('INTERCEPTED',3);break;case'spin':T('CIRCLE',2);break;case'pincer':T('PINCER',4);break;case'revolve':T('REVOLVE',3);break;case'patch':if(e.by>=0&&e.by!==e.i)word_(g,e.by,'THE WALL DID IT','#ff4f9a',3);break;case'reshape':T('RESHAPED '+word(e.type).toUpperCase(),2);break;case'unmake':T('TAKEN APART',3);break;case'jaws':T('JAWS SHUT',4);break;case'twang':T('TRIPPED',4);break;case'burst':T('MINE BURST',3);break;case'sprung':T('SPRUNG',3);break;case'fan':T('BLOWN AWAY',3);break;case'beat':T('WING BEAT',2);break;case'puppet':T('HIT THE PUPPET',2);break;
 case'barrage':T('BARRAGE',3);break;case'break free':T('BROKE FREE',4,null,1);break;case'dodge':T('DODGED',1,PAP,1);break;case'guard':T('GUARD',1);break;case'feint':T('FEINT',1,PAP,1);break;case'throw':T('THREW '+word(e.type).toUpperCase(),1);break;case'sever':T('CUT IT DOWN',3);break}}
/*WORLD*/
/*MATCH*/
/*EXTRA*/
function happen(g,e){const S=g.S,F=S.F,f=e.i!==undefined?F[e.i]:null;said(g,e);annEv(g,e);if(g.wide>1)royEv(g,e);remember(g,e);meeting(g,e);if(e.e==='hit'&&e.f>.1)spark_(g,e.x,e.y,1.4+e.f*3,.35);else if(/^(boom|release|clash|fists|evolve|exchange|fire)$/.test(e.e))spark_(g,e.x,e.y,3.4,.4);const c=e.i!==undefined?g.col[e.i]:g.col[0],oc=e.by>=0?g.col[e.by]:null;
 switch(e.e){
 case'hit':{const k=e.f,me=e.i,by=e.by;if(e.d>=.5&&e.kind!=='pressure')tally(g,e);g.flash[me]=e.kind==='barrage'?.035:.06+k*.06;kick(g,me*2+1,-(.6+k*2.4));if(e.blocked||e.soak)kick(g,me*2,-(1+k*2));
   if(by>=0&&by!==me){g.combo[by]++;g.comboT[by]=1.1;g.stat[by].hits++;if(e.d>g.stat[by].max)g.stat[by].max=e.d}
   const C=oc?[oc.gl,oc.f,PAP,K]:['#ffc21a','#ff5a1a',PAP,K];
   if(e.kind==='pressure')break;if(e.kind==='burn'){for(let i=0;i<6;i++)Fz.flame(e.x,e.y,.4);S0.hiss(e.x);break}
   if(e.kind==='drink'){Fz.ink(e.x,e.y,3,4,-e.dx,-.6,'#b3123f');Fz.spark(e.x,e.y,2,['#ff2e58','#b3123f']);break}if(e.kind==='donut'){Fz.star(e.x,e.y,2.2,'#ff2e58',{life:.3});Fz.ink(e.x,e.y,26,12,e.dx,e.dy,'#b3123f');Fz.ink(e.x,e.y,14,9,e.dx,e.dy);BAM(e.x,e.y-1.3,'ズブッ','#ff5aa6',1.5);frz(g,260);quake(g,.5);punchIn(g,e.x,e.y,1.45,.9);S0.fin(e.x);S0.clay(e.x,.8);vox(g,by,'donut',{gap:900});say(g,['It had gone straight through before anybody knew it was there.'],9);buzz(60);break}if(e.kind==='stopped'){Fz.star(e.x,e.y,r(.5,.9),C[0],{life:.2});Fz.burst(e.x,e.y,5,8,C,{dx:e.dx,dy:e.dy});Fz.streak(e.x+e.dx*1.6,e.y+e.dy*1.6,e.dx,e.dy,r(1.4,2.8),PAP,.12);S0.fists();break}
   if(e.kind==='barrage'){S0.flurry(e.x,(g.combo[by]%30)/30);Fz.star(e.x,e.y,r(.35,.6),C[0],{life:.1});if(g.combo[by]%2)Fz.spark(e.x,e.y,3,[C[0],PAP]);Fz.streak(e.x+e.dx*1.6,e.y+e.dy*1.6,e.dx,e.dy,r(1,2.2),PAP,.07);quake(g,.05);if(g.combo[by]%9===0){Fz.kana(e.x+r(-.8,.8),e.y+r(-1,0),pickOf(KANA.light),r(.6,.9),C[1]);S0.fists()}break}
   const s=.52+k*1.4;Fz.star(e.x,e.y,s,e.crit?'#ffe14a':C[0],{life:.14+k*.1});Fz.ring(e.x,e.y,.8+k*2,C[0],.1+k*.14);Fz.burst(e.x,e.y,6+k*16|0,5+k*8,C,{dx:e.dx,dy:e.dy});Fz.ink(e.x,e.y,3+k*10|0,5+k*9,e.dx,e.dy);
   e.kind==='finish'||e.kind==='clash'?(S0.fin(e.x),S0.heavy()):S0.hit(e.x,k);if(e.kind==='thorn')S0.stick(e.x);if(k>.35&&e.kind!=='finish')S0.fists();
   if(e.blocked){S0.guard(e.x);Fz.kana(e.x,e.y-.8,'ガッ',.7,PAP)}
   if(k>.5||e.crit)Fz.kana(e.x+r(-.5,.5),e.y-.9,pickOf(k>.72?KANA.big:KANA.light),.8+k*.8,C[1]);
   frz(g,k>.8?150:k>.45?70:k>.28?32:0);quake(g,k*.34);if(k>.8){Fz.flash(1);const p=toScr(g,e.x,e.y);Fz.lines(p.x,p.y,60,.34,K);punchIn(g,e.x,e.y,1.32,.5);buzz(30)}else if(k>.45){punchIn(g,e.x,e.y,1.14,.24);buzz(14)}
   if(k>.4&&e.d>30)moment(g,e.d*(e.kind==='finish'?1.3:1),e,e.kind);
   if(e.kind==='object'&&by>=0&&e.obj&&e.d>45)say(g,[`The ${word(e.obj)} found ${uname(g,me)}.`,`${name(g,by)} turned a ${word(e.obj)} into a weapon.`,`Nobody told ${uname(g,me)} about the ${word(e.obj)}.`],2);
   if(e.kind==='place'&&e.obj==='gas')say(g,['The gas bottle chose no side.'],3);else if(e.kind==='place'&&e.d>40)say(g,[`The ${word(e.obj)} belonged to no one. It fell anyway.`,`${uname(g,me)} forgot about the ${word(e.obj)}.`],2);
   if(e.kind==='finish'&&by>=0)vox(g,by,'finish');if(e.kind==='finish')say(g,[`The last blow carried everything the others had promised.`,`${uname(g,me)} left the ground.`,`That one was meant.`],3);break}
 case'mini':{S0.refract(e.x);const s=e.big?.5:.36,o=F[e.i].o;ringJob(g,e.i,e.x,e.y,Math.atan2(e.dy,e.dx),s*1.25,e.big?.3:.17);Fz.fist(g.pl[opp(g,e.i)].s.id,g.look[opp(g,e.i)].fist,e.x,e.y,o.x,o.y,e.big?.95:.72,.17);Fz.spark(e.x,e.y,e.big?8:3,['#8fffc8','#e6b422',PAP]);if(e.big){frz(g,50);quake(g,.1);Fz.kana(e.x,e.y-.9,'クルッ',.8,'#8fffc8');say(g,['The fist went in. It came out facing its owner.','Its own blow, given straight back.'],4);if(S.t-(g.miniT||-999)>200){g.miniT=S.t;callout(g,e.i,0)}moment(g,98,e,'refract')}else say(g,['Fist after fist, sent back where it came from.'],2);break}
 case'missring':ringJob(g,e.i,e.x,e.y,f.face>0?0:Math.PI,.42,.16);Fz.spark(e.x,e.y,2,['#e6b422']);break;
 case'wave':Fz.ring(e.x,e.y,4,'#7ff0e0',.4,.5);Fz.ring(e.x,e.y,2.8,PAP,.3,.4);Fz.dust(e.x,e.y+.6,14,0,-1,1.5);quake(g,.25);S0.slam(e.x,.7);break;
 /* CROSSFADE */
 case'mark':S0.ring(e.x);Fz.ring(e.x,e.y,.9,'#6acdfb',.1,.3);Fz.spark(e.x,e.y,5,['#6acdfb','#fff']);break;
 case'orbBlock':S0.guard(e.x);S0.thud(e.x,'metal',11);Fz.star(e.x,e.y,.9,'#6acdfb',{life:.14});Fz.spark(e.x,e.y,8,['#6acdfb','#e6b422',PAP]);frz(g,30);say(g,[`The ${word(e.type)} met a plate on the way.`],1);break;
 case'spin':S0.swing(e.x,.8);Fz.ring(e.x,e.y,2.2,c.gl,.14,.35);break;
 case'exchange':{S0.evolve(e.x);S0.refract(e.x2);const P=LOOKS.crossfade.P[e.p];for(const[X,Y]of[[e.x,e.y],[e.x2,e.y2]]){Fz.ring(X,Y,1.7,P[4],.2,.45);Fz.star(X,Y,.9,P[4],{life:.16})}Fz.kana(e.x,e.y-.8,e.up?P[1]:P[0],1.05,P[4],{life:1.2,vx:0});Fz.kana(e.x2,e.y2-.8,e.up?P[0]:P[1],1.05,P[4],{life:1.2,vx:0});frz(g,60);g.beam={x:e.x,y:e.y,x2:e.x2,y2:e.y2,c:P[4],t:.6};
  const w={weight:'weight',sharp:'sharpness',heat:'heat',hard:'hardness',bounce:'spring',size:'size',clear:'visibility',firm:'toughness'}[e.p],sf=[e.ta,e.tb].find(q=>/^(floor|wall|ceiling)$/.test(q)),ot=e.ta===sf?e.tb:e.ta;say(g,sf&&e.p!=='weight'?[`The ${sf} was not ${sf==='wall'?'a wall':'only a '+sf} any more.`,`The ${word(ot)} gave its ${w} to the ${sf}. The ${sf} did not mind who touched it.`]:e.spoil?[`The ${e.ta} was suddenly as soft as a ${word(e.tb)}.`]:[`The ${word(e.ta)} and the ${word(e.tb)} traded their ${w}.`,`Nothing moved. Only the ${w} did.`],4);moment(g,104,e,'exchange');break}
 case'graze':Fz.streak(e.x+e.dx,e.y+e.dy,e.dx,e.dy,r(.8,1.6),PAP,.05);S0.graze(e.x);break;
 case'wind':kick(g,e.i*2,1.2);if(e.kind==='hammer'||e.kind==='ora'||e.kind==='weapon')S0.wind(f.sx);break;
 case'swing':{const o=F[e.i].o,rc=f.act?.reach||f.reach,tx=e.at?e.at[0]:f.x+e.dx*Math.min(D.gapTo(f,o)+.3,rc+.4),ty=e.at?e.at[1]:f.y+e.dy*Math.min(D.gapTo(f,o)+.3,rc+.4),big=e.kind==='hammer'||e.kind==='ora'?1.75:e.kind==='finger'?0:e.kind==='donut'?1.5:e.kind==='medium'?1.4:e.kind==='longarm'?1:e.kind==='weapon'?0:e.kind==='spike'?.01:1.05;g.swing=g.swing||zero(g.N);g.swing[e.i]=1;
   if(big){Fz.fist(g.pl[e.i].s.id,g.look[e.i].fist,f.sx,f.sy,tx,ty,big,.2);Fz.streak(tx,ty,e.dx,e.dy,2.2,c.gl,.12)}else Fz.slash((f.sx+tx)/2,(f.sy+ty)/2,Math.atan2(e.dy,e.dx),1.7,c.gl);
   if(e.kind==='finger')g.finger={i:e.i,x:tx,y:ty,t:.3};if(e.kind==='ora')vox(g,e.i,'ora');
   if(e.kind==='longarm'||e.kind==='spike')g.arm={i:e.i,x:tx,y:ty,t:.22,spike:e.kind==='spike'};S0.swing(e.x,big>1.2?1:.4);break}
 case'whiff':Fz.dust(e.x,e.y,3);S0.swing(e.x,.2);break;
 case'barrage':vox(g,e.i,'barrage');S0.wind(f.sx);Fz.kana(f.sx,f.sy-1.2,'ドドド',.8,c.gl,{life:.9});break;
 case'windfin':S0.wind(f.sx);Fz.ring(f.sx,f.sy,1.6,c.gl,.14,.3);slowmo(g,.45,.22);break;
 case'break free':Fz.ring(e.x,e.y,2,PAP,.2,.35);Fz.kana(e.x,e.y-1,'ガッ',.9,g.col[e.i].f);S0.guard(e.x);say(g,[`${uname(g,e.i)} tore free.`],1);break;
 case'clash':{g.clash={i:e.i,t:0};punchIn(g,e.x,e.y,1.42,4);S0.clashUp(e.x);const p=toScr(g,e.x,e.y);Fz.lines(p.x,p.y,80,.5,K,1);Fz.flash(1);frz(g,120);say(g,['Fist met fist.','Neither would give a step.'],4);Snd.duck(.6,2);moment(g,120,e,'clash');break}
 case'fists':{S0.clash(e.x,e.k);if(Math.random()<.25)S0.fists();Fz.star(e.x,e.y,r(.4,.8),pickOf([g.col[0].gl,g.col[1].gl,PAP]),{life:.1});Fz.spark(e.x,e.y,4);quake(g,.07+e.k*.12);if(Math.random()<.16)Fz.ring(e.x,e.y,1.6+e.k*1.6,pickOf([PAP,g.col[0].gl,g.col[1].gl]),.1,.3);if(Math.random()<.14)Fz.kana(e.x+r(-1.6,1.6),e.y+r(-1.8,.8),pickOf(['ドド','ガガ','バババ']),r(.5,.9),pickOf([g.col[0].gl,g.col[1].gl]));buzz(8);break}
 case'clashEnd':{g.clash=null;g.stat[e.i].clash++;g.focus=null;Fz.ring(e.x,e.y,4.5,PAP,.4,.5);Fz.ring(e.x,e.y,3,g.col[e.i].gl,.3,.4);Fz.flash(1);say(g,[`${name(g,e.i)} was one blow faster.`,`One guard broke. It was not ${name(g,e.i)}'s.`],4);break}
 case'guard':Fz.ring(f.x+f.face*.9,f.y,.9,c.gl,.1,.25);S0.guard(f.x);kick(g,e.i*2,1.5);break;
 case'dodge':for(let i=0;i<3;i++)Fz.ghost(g.uf[e.i],f.x-f.vx*.02*i,f.y-f.vy*.02*i,f.face,.28,.5);Fz.dust(f.x,f.y+.5,4);S0.dodge(f.x);break;
 case'feint':Fz.ghost(bodyFig(g,e.i),f.sx,f.sy,f.face,.35,.6);Fz.ghost(g.uf[e.i],f.x,f.y,f.face,.35,.6);S0.dodge(f.x);if(Math.random()<.12)say(g,[`A feint.`,`${uname(g,e.i)} was never going that way.`],1);break;
 case'adapt':if(Math.random()<.5)say(g,[`That was not working. ${uname(g,e.i)} changed the plan.`],1);break;
 case'grab':S0.click(e.x);Fz.ring(e.x,e.y,.7,c.gl,.08,.25);break;
 case'throw':S0.swing(e.x,.6);Fz.streak(e.x,e.y,e.dx,e.dy,2.4,c.gl,.14);Fz.dust(e.x,e.y,3);kick(g,e.i*2,-1.6);if(e.m>8){say(g,[`${name(g,e.i)} threw the ${word(e.type)}.`],2);quake(g,.1)}break;
 case'sever':Fz.slash(e.x,e.y,r(-.4,.4),1.1,c.gl);say(g,[`${name(g,e.i)} cut what was holding it up.`],3);break;
 case'snap':S0.snap(e.x);Fz.burst(e.x,e.y-.6,5,4,['#d8b06a',PAP],{});if(e.type==='anvil')say(g,['The anvil had been waiting for this.'],2);break;
 case'bounce':if(e.v>3.4)S0.bounce(e.x,e.v);if(e.v>6)Fz.dust(e.x,e.y,3,e.nx,e.ny,.8);kick(g,e.i*2+1,-Math.min(1.6,e.v*.13));break;
 case'knock':S0.bounce(e.x,e.v);Fz.star(e.x,e.y,.5,PAP,{life:.1});break;
 case'slam':{const k=Math.min(1,e.v/17);S0.slam(e.x,k);Fz.dust(e.x,e.y,12,e.nx,e.ny,1.6);Fz.ring(e.x,e.y,1.4+k*1.6,PAP,.2,.4);Fz.bits(e.x,e.y,8+k*8|0,e.mat==='wall'?[g.ink.floor,K,g.ink.edge]:MATC[e.mat]||MATC.stone,.4,{dx:e.nx*3,dy:e.ny*3});Fz.kana(e.x+e.nx,e.y+e.ny*.9-.4,pickOf(KANA.wall),.9+k*.5,c.f);quake(g,.12+k*.3);frz(g,50+k*60);buzz(24);
   if(e.mat==='wall'&&e.v>8){const c=cv(240,240),y=c.getContext('2d');y.translate(120,120);y.scale(84,84);y.fillStyle=K;for(let i=0;i<11;i++){let a=Math.atan2(e.ny,e.nx)+r(-1.45,1.45),l=r(.35,1.15),w=r(.03,.08),px=0,py=0;const pts=[];for(let k=1;k<=3;k++){a+=r(-.5,.5);px+=Math.cos(a)*l/3;py+=Math.sin(a)*l/3;pts.push([px,py])}y.beginPath();y.moveTo(Math.cos(a+1.57)*w,Math.sin(a+1.57)*w);y.lineTo(pts[0][0]+w*.5,pts[0][1]);y.lineTo(pts[1][0]+w*.3,pts[1][1]);y.lineTo(pts[2][0],pts[2][1]);y.lineTo(pts[1][0],pts[1][1]+w*.3);y.lineTo(pts[0][0],pts[0][1]+w*.5);y.lineTo(Math.cos(a-1.57)*w,Math.sin(a-1.57)*w);y.fill()}y.beginPath();y.arc(0,0,.16,0,TAU);y.fill();g.wallMarks.push({x:e.x,y:e.y,c});if(g.wallMarks.length>14)g.wallMarks.shift()}break}
 case'thud':if(e.v>3.5)S0.thud(e.x,e.mat,e.v);if(e.v>7){Fz.dust(e.x,e.y,2,0,-1,.7);if(/metal|anvil|blade|pan/.test(e.mat))Fz.spark(e.x,e.y,5);if(e.m>9&&e.v>6){quake(g,.16);Fz.kana(e.x,e.y-.8,'ゴン',1,PAP);Fz.ring(e.x,e.y,1.5,PAP,.16,.35)}}break;
 case'stick':S0.stick(e.x);Fz.spark(e.x,e.y,4);break;
 case'break':{S0.thud(e.x,e.mat,14);e.mat==='glass'?S0.thud(e.x,'glass',16):0;if(e.mat==='stone')S0.slam(e.x,.4);const col=e.type==='gas'?MATC.gas:MATC[e.mat]||MATC.metal;Fz.bits(e.x,e.y,Math.min(24,8+e.r*12|0),col,e.r,{v:.8+e.r*.3});Fz.dust(e.x,e.y,4+e.r*5|0,0,-1,.8+e.r*.4);if(e.r>.4||e.mat==='glass')Fz.kana(e.x,e.y-.5,pickOf(KANA[e.mat]||KANA.wood),.5+Math.min(.7,e.r*.5),PAP);if(e.r>.9){quake(g,.14);Fz.ring(e.x,e.y,e.r*1.7,PAP,.12,.35)}
   if(e.mat==='glass')for(let i=0;i<8;i++)Fz.spark(e.x,e.y,1,['#ffffff','#bff4ff'],5);if(e.type==='boulder')say(g,['The boulder gave up.'],2);if(e.type==='tree')say(g,['Even the dead tree fell.'],2);break}
 case'boom':{S0.boom(e.x);Fz.flash(2);quake(g,.7);frz(g,140);Fz.star(e.x,e.y,4.2,'#ffc21a',{life:.4,col2:'#fff3b0'});Fz.star(e.x,e.y,3,'#ff5a1a',{life:.5});Fz.ring(e.x,e.y,5,PAP,.5,.6);Fz.ring(e.x,e.y,3.6,'#ff5a1a',.4,.5);Fz.bits(e.x,e.y,26,MATC.gas,1,{v:1.9});for(let i=0;i<30;i++)Fz.flame(e.x,e.y,1.6);Fz.dust(e.x,e.y,16,0,-1,2.4);Fz.kana(e.x,e.y-1.4,'ドッカァン',1.5,'#ffe14a',{life:1.2,shake:.04});moment(g,150,e,'boom');buzz([40,30,90]);break}
 case'flareWarn':S0.hiss(e.x);for(let i=0;i<8;i++)Fz.ember(e.x+r(-.8,.8),e.y,'#ffe14a');break;
 case'flare':S0.flare(e.x);Fz.kana(e.x,e.y-2.2,'ゴォォ',1,'#ff9d2e',{life:1});quake(g,.08);break;
 case'gust':S0.gust();g.gust={d:e.dir,t:2.4};say(g,['The wind picked a side for a moment.'],1);break;
 case'hoist':S0.click(e.x);say(g,['Something else was on its way down.'],1);break;
 case'pincer':S0.hit(e.x,.8);S0.guard(e.x);Fz.ring(e.x,e.y,2.2,'#6acdfb',.2,.35);Fz.kana(e.x,e.y-1.1,'ガキィン',1.1,'#6acdfb');frz(g,70);quake(g,.2);say(g,['From both sides at once.'],3);moment(g,92,e,'pincer');break;
 case'revolve':S0.wind(e.x);callout(g,e.i,0);break;
 case'patch':S0.crack(e.x);Fz.spark(e.x,e.y,10,['#ff4f9a','#fff',PAP]);Fz.ink(e.x,e.y,6,6,e.nx,e.ny);say(g,e.by===e.i?[`${uname(g,e.i)} met a change of ${name(g,e.i)}'s own.`]:['The wall had been changed. Nobody told '+uname(g,e.i)+'.'],3);moment(g,88,e,'patch');break;
 /* CLAYMORE */
 case'charge':S0.charge(e.x,e.n);kick(g,e.i*2,-2.4);Fz.ring(f.sx,f.sy,1.3,'#7ff0e0',.16,.4);Fz.kana(f.sx,f.sy-1.2,'グニィ',.7,'#7ff0e0');if(e.n===3)say(g,['Three charges. The clay was full.'],2);break;
 case'fade':Fz.ring(f.sx,f.sy,.8,'#7ff0e0',.05,.3);break;
 case'release':{S0.clay(e.x,1);const k=Math.min(1,.25+e.d/110);Fz.ring(e.x,e.y,e.wave?4.2:2.4,'#7ff0e0',.35*k+.1,.5);Fz.star(e.x,e.y,1+k,'#7ff0e0',{life:.2});if(e.n>2)callout(g,e.i,0);say(g,[`It gave the blow back, exactly as hard as it came.`,e.left?`One stored blow. ${e.left===1?'One':'Two'} still waiting.`:'The last of what it had been given.'],3);if(e.d>50)moment(g,e.d*1.1,e,'release');break}
 case'overload':S0.crack(e.x);Fz.bits(f.sx,f.sy,18,['#f4e6c8','#b4512d','#fdf4e1'],.9);Fz.kana(f.sx,f.sy-1,'ビシィ',1.1,'#ff2e88');frz(g,110);quake(g,.25);say(g,['Too much at once. The shell cracked.'],4);moment(g,95,e,'overload');break;
 case'mend':S0.clay(f.sx,.3);Fz.ring(f.sx,f.sy,1.2,'#f4e6c8',.1,.4);break;
 case'mold':S0.clay(f.sx,.6);kick(g,e.i*2,3);Fz.ring(f.sx,f.sy,1,'#c8623a',.12,.3);if(g.n_mold===undefined||S.t-g.n_mold>700){g.n_mold=S.t;callout(g,e.i,1)}break;
 /* EVOLUTION */
 case'click':S0.click(e.x);Fz.spark(e.x,e.y,2,['#ffe14a','#7fd8d2'],3);break;
 case'made':S0.made(e.x);Fz.ring(e.x,e.y,1.6,'#ffe14a',.2,.45);Fz.star(e.x,e.y,1,'#7fd8d2',{life:.2});Fz.kana(e.x,e.y-1,'ガシャ',.9,'#ffe14a');say(g,[`${list(e.types)}: now ${an(e.n)}.`,`It had been ${list(e.types).toLowerCase()}. Now it was ${an(e.n)}.`],3);moment(g,70,e,'made');break;
 case'evolve':S0.evolve(e.x);callout(g,e.i,1);Fz.flash(1);frz(g,120);Fz.kana(e.x+f.face,e.y-1.5,'進化',1.5,'#ffe14a',{life:1.5,vx:0,rot:-.08,shake:.02});Fz.star(e.x+f.face*1.2,e.y,2.4,'#ffe14a',{life:.4,col2:'#fff'});for(let q=0;q<14;q++)Fz.ember(e.x+f.face*1.2,e.y+r(-.6,.6),'#ffe14a',{w:3});Fz.ring(e.x,e.y,3,'#ffe14a',.3,.6);Fz.burst(e.x,e.y,18,8,['#ffe14a','#fdf4e1','#139a94']);say(g,[`The ${NM(e.n).toLowerCase()} understood what it was for.`,`One use was enough. The ${NM(e.n).toLowerCase()} changed.`],4);moment(g,110,e,'evolve');break;
 case'apart':S0.crack(e.x);Fz.bits(e.x,e.y,8,['#e0aa3e','#f1e8dc'],.6);if(e.why==='time')say(g,['Ninety seconds. The pieces remembered what they were.'],3);else if(e.why==='broken'){Fz.bits(e.x,e.y,18,['#e0aa3e','#f1e8dc','#8f9db8'],1);Fz.kana(e.x,e.y-.9,'バキャァ',1,PAP);quake(g,.16);say(g,[`${name(g,opp(g,e.i))} broke the ${NM(e.n).toLowerCase()}.`,`The ${NM(e.n).toLowerCase()} did not survive ${uname(g,opp(g,e.i))}.`],3)}else if(e.why==='worn')say(g,[`The ${NM(e.n).toLowerCase()} had given all it could.`],2);else say(g,[`${uname(g,e.i)} took it apart. There was a better idea.`],2);break;
 case'bolt':S0.swing(e.x,.2);Fz.streak(e.x,e.y,e.dx,e.dy,1.6,'#ffe14a',.07);Fz.star(e.x,e.y,.36,'#ffe14a',{life:.08});break;
 case'jaws':S0.thud(e.x,'metal',15);S0.crack(e.x);Fz.star(e.x+e.nx*.6,e.y+e.ny*.6,1.5,'#ffe14a',{life:.18});Fz.kana(e.x+e.nx*1.3,e.y+e.ny*1.3,'ガチン',1.2,'#ffe14a',{shake:.03});frz(g,80);quake(g,.22);say(g,[`${uname(g,opp(g,e.i))} found the trap.`,'It had been waiting with its mouth open.'],4);moment(g,104,e,'trap');break;
 case'twang':S0.snap(e.x);S0.thud(e.x,'spring',12);Fz.ring(e.x,e.y,1.8,'#d8b06a',.14,.3);say(g,['One rope, at exactly the wrong height.'],4);moment(g,98,e,'trap');break;
 case'burst':S0.crack(e.x);S0.hit(e.x,.5);Fz.star(e.x,e.y,1.5,'#ffe14a',{life:.16});Fz.ring(e.x,e.y,2.2,PAP,.16,.3);quake(g,.14);break;
 case'sprung':S0.thud(e.x,'spring',14);Fz.ring(e.x,e.y,1.5,'#8fffc8',.16,.35);Fz.kana(e.x+e.nx,e.y+e.ny,'ビヨン',.9,'#8fffc8');break;
 case'fan':{S0.gust();for(let q=0;q<14;q++)Fz.streak(e.x+e.dx*r(1,5)-e.dy*r(-1.4,1.4),e.y+e.dy*r(1,5)+e.dx*r(-1.4,1.4),e.dx,e.dy,r(1.4,3),PAP,.07);Fz.dust(e.x+e.dx,e.y+e.dy,8,e.dx*2,e.dy*2,1.4);if(e.big)quake(g,.18);break}
 case'beat':S0.dodge(e.x);Fz.dust(e.x,e.y,8,e.dx*2,e.dy*2,1.2);for(let q=0;q<6;q++)Fz.streak(e.x+r(-.6,.6),e.y+r(-.6,.6),e.dx,e.dy,1.8,PAP,.06);break;
 case'puppet':S0.thud(e.x,'wood',10);Fz.bits(e.x,e.y,5,['#c98a4b','#e0aa3e'],.5);say(g,['The blow was real. The one it hit was not.'],3);break;
 case'reshape':S0.clay(e.x,.5);S0.click(e.x);Fz.ring(e.x,e.y,1,'#e0aa3e',.12,.3);break;
 case'unmake':S0.click(e.x);S0.crack(e.x);Fz.ring(e.x,e.y,1.3,'#7fd8d2',.16,.35);Fz.star(e.x,e.y,.8,'#7fd8d2',{life:.14});say(g,[`The ${word(e.type)} came to pieces before it got there.`],2);moment(g,66,e,'unmake');break;
 case'scatter':S0.click(e.x);Fz.dust(e.x,e.y,4);break;
 case'fire':S0.swing(e.x,.8);S0.thud(e.x,'spring',10);Fz.star(e.x,e.y,.7,'#ffe14a',{life:.12});Fz.streak(e.x,e.y,e.dx,e.dy,3,'#ffe14a',.16);break;
 case'lash':S0.swing(e.x,.5);g.lash={x:e.x,y:e.y,tx:e.tx,ty:e.ty,t:.25,hit:e.hit};break;
 case'bound':say(g,[`${uname(g,e.i)} could not move.`],3);break;
 case'shield':S0.thud(e.x,'metal',9);Fz.ring(e.x,e.y,.9,'#ffe14a',.12,.25);Fz.spark(e.x,e.y,5);break;
 /* PARALLAX */
 case'ring':S0.ring(e.x);Fz.spark(e.x,e.y,4,['#8fffc8',PAP]);break;
 case'ringEnd':if(e.why!=='used')Fz.spark(e.x,e.y,4,['#8fffc8']);break;
 case'refract':{S0.refract(e.x);Fz.star(e.x,e.y,1.1,'#8fffc8',{life:.16});Fz.streak(e.x+e.ex*1.5,e.y+e.ey*1.5,e.ex,e.ey,2.6,'#8fffc8',.18);Fz.burst(e.x,e.y,10,6,['#8fffc8','#e6b422',PAP],{dx:e.ex,dy:e.ey,g:2});frz(g,46);quake(g,.06);
   if(e.what==='fist'){callout(g,e.i,0);say(g,['The fist went in. It came out facing its owner.'],4);moment(g,105,e,'refract')}else if(e.what==='foe'){callout(g,e.i,0);say(g,[`${uname(g,opp(g,e.i))} kept every bit of speed. Only the direction was gone.`],4);moment(g,100,e,'refract')}else{say(g,[`The ${word(e.what)} never arrived where it was going.`,`Same speed, same force. A different way.`,`It went through the ring and changed its mind.`],2);moment(g,62,e,'refract')}break}
 case'rim':S0.thud(e.x,'metal',8);Fz.spark(e.x,e.y,6,['#ffe14a','#fff']);say(g,['It struck the rim. Nothing changed.'],2);break;
 case'tooBig':S0.crack(e.x);Fz.bits(e.x,e.y,8,['#8fffc8','#e6b422'],.8);say(g,['Too large. The plane gave way.'],2);break;
 case'line':if(!e.foe)S0.ring(f.sx);break;
 /* both */
 case'call':if(e.soft){if(S.t-(g.softT||-999)>420){g.softT=S.t;callout(g,e.i,e.ab)}}else callout(g,e.i,e.ab);break;
 case'awaken':{if(g.pl[e.i].s.beast)break;if(isLegend(g.pl[opp(g,e.i)]))later(g,500,()=>vox(g,opp(g,e.i),'shut'));S0.awaken();if(g.clip||g.calm)callout(g,e.i,0,'覚醒','Awakening');else cutin(g,e.i,'覚醒','Awakening',`${g.pl[e.i].u.name==='Unknown User'?g.pl[e.i].s.name:g.pl[e.i].u.name} was not finished`);g.flood={i:e.i,t:0};Fz.flash(2);frz(g,260);quake(g,.5);Fz.ring(e.x,e.y,6,c.gl,.5,.8);Fz.ring(e.x,e.y,4,PAP,.3,.6);Fz.burst(e.x,e.y,30,11,[c.gl,c.f,PAP]);const p=toScr(g,e.x,e.y);Fz.lines(p.x,p.y,90,.7,c.gl);for(let i=0;i<5;i++)Fz.kana(e.x+r(-2,2),e.y+r(-1.5,1),'ゴ',r(.8,1.4),c.gl,{life:1.4});say(g,[`${uname(g,e.i)} was not finished.`,`Something in ${name(g,e.i)} woke up.`],6);moment(g,125,e,'awaken');buzz([20,40,60]);Snd.duck(.5,1.4);break}
 case'sudden':S0.rumble();g.root.classList.add('sudden');banner(g,'The walls close in','刻');say(g,['There was less and less room to be wrong in.'],6);quake(g,.3);for(let i=0;i<6;i++){Fz.kana(1+r(0,1),r(1,7),'ゴ',1.1,PAP,{life:1.6});Fz.kana(W-1-r(0,1),r(1,7),'ゴ',1.1,PAP,{life:1.6})}break;
 case'time':finish(g);break;case'fled':say(g,['The rest of them had seen enough.'],9);break;case'order':{const o=ORD[e.k];if(!g.clip){word_(g,S.F.findIndex(f=>!g.sides[f.i]&&!f.out),o[1].toUpperCase(),'#ffe14a',9);Fz.flash(1);S0.slam(W/2,.35)}break}case'marked':Fz.ring(e.x,e.y,2.4,'#ffe14a',.2,.5);break;case'find':word_(g,e.i,FINDS[e.k][1].toUpperCase(),'#ffe14a',8,e.k==='watch');Fz.star(e.x,e.y,1,'#ffe14a',{life:.16});break;
 case'after':if(g.phase==='fight'&&S.over&&S.over.by!=='time')finish(g);break;
 default:(WORLD[e.e]||MATCH[e.e])?.(g,e,f,c)}}
const WORDS={comet:'brass planet',dknife:'knife',roller:'road roller',wick:'one that burned down',sha:'Sheer Heart Attack',cone:'traffic cone',vending:'vending machine',sign:'road sign',acunit:'air conditioner',ball:'steel ball',card:'playing card',roulette:'roulette table',candle:'candlestick',pane:'stained glass',fang:'icicle',snow:'snowball',cog:'great gear',vase:'clay pot',sherd:'shard of clay',plant:'plant',sack:'sandbag',car:'wrecked car',flying:'flying carpet',spice:'sack of spice',bamboo:'bamboo',pole:'bamboo spear',tyre:'tyre',pebble:'stone',chip:'piece of the wall',icicle:'shard of ice',shard:'shard of glass',gas:'gas bottle',coil:'spring',rope:'rope',ice:'block of ice',bolt:'bolt',wall:'barricade',spikes:'spikes',hot:'hot wall',cold:'frozen wall',saw:'saw blade',tree:'tree',stove:'stove'};
const word=t=>WORDS[t]||t||'thing',an=n=>{const w=NM(n).toLowerCase();return/^(wings|armour|jaw trap)$/.test(w)?(w==='jaw trap'?'a jaw trap':w):(/^[aeiou]/.test(w)?'an ':'a ')+w};
const list=t=>{const w=t.map(word);const s=w.length<2?`a ${w[0]}`:w.slice(0,-1).map(x=>'a '+x).join(', ')+' and a '+w[w.length-1];return(s[0].toUpperCase()+s.slice(1)).replace(/\ba (ice|icicle|anvil)/gi,(m,w)=>(m[0]==='A'?'An ':'an ')+w)};
function slowmo(g,k,t){if(g.calm||g.phase!=='fight'||g.play)return;g.slow=k;g.slowT=t}
const toScr=(g,x,y)=>({x:(g.cx+(x-g.cam.x-(g.panX||0))*g.cam.s)*g.d,y:(g.cy+(y-g.cam.y)*g.cam.s)*g.d});
function say(g,lines,pr){const n=g.nar,t=g.t;if(g.phase!=='fight'&&pr<9)return;if(t<n.until&&pr<=n.pr)return;if(t<n.min)return;let l=pickOf(lines);if(l===n.last&&lines.length>1)l=lines.find(q=>q!==l);if(l===n.last&&pr<4)return;n.last=l;l=l.replace(/(\S )The user of/g,'$1the user of');n.pr=pr;n.until=t+3;n.min=t+1.2;const b=$('.vs-nar');if(!b)return;const p=$('p',b);p.textContent=l;b.classList.remove('on');void b.offsetWidth;b.classList.add('on');g.log=(g.log||[]);g.log.push(l);clearTimeout(g.narT);g.narT=setTimeout(()=>b.classList.remove('on'),3600);if(pr>2)Snd.syn.paper()}
function banner(g,t,j){const o=$('.vs-open');o.className='vs-open on ban';o.innerHTML=`<div class="vs-ban"><i>${j}</i><b>${t}</b></div>`;const me=o.firstChild;later(g,1900,()=>{if(o.firstChild===me){o.className='vs-open';o.innerHTML=''}})}
/* a panel cuts across the page */
function callout(g,i,ab,kj,title){if(g.phase!=='fight'||(g.t-g.callT<2.6&&!kj))return;g.callT=g.t;const L=g.look[i],c=g.col[i],o=$('.vs-call'),p=g.pl[i];let k=pickOf(L.frames);if(k===g.lastFrame)k=L.frames[(L.frames.indexOf(k)+1)%L.frames.length];g.lastFrame=k;
 const e=document.createElement('div');e.className=`vs-pan p-${k} s${i}`;e.style.cssText=`--g:${c.g};--f:${c.f};--gl:${c.gl};--gk:${onColor(c.gl)}`;
 e.innerHTML=`<span class="vpb"><i>${kj||L.kj[ab]||L.kj[0]}</i></span><b class="face-${p.s.look.face}">${esc(title||L.calls[ab]||p.s.name)}</b>`;$('.vpb',e).prepend(panel(g,i,k==='split'));o.replaceChildren(e);
 Snd.syn.slash();Snd.pluck(p.s,g.callN=(g.callN||0)+1);slowmo(g,.4,.3);setTimeout(()=>{if(e.isConnected)e.remove()},980)}
function panel(g,i,tall){const key=i+(tall?'t':'w')+fkey(g.pl[i],g.alt[i])+(g.big?.[i]?'B':'');g.pans=g.pans||{};if(g.pans[key])return g.pans[key];const L=g.look[i],c=g.col[i],w=tall?420:720,h=tall?560:240,cn=cv(w,h),x=cn.getContext('2d');x.fillStyle=c.f;x.fillRect(0,0,w,h);x.fillStyle=c.g;const cx=w*(i?.62:.38),cy=h*.45;for(let q=0;q<46;q++){const a=q/46*TAU+Math.random()*.06,z=.02+Math.random()*.05;x.beginPath();const q0=Math.min(w,h)*.4,q1=Math.max(w,h)*1.1;x.moveTo(cx+Math.cos(a)*q0,cy+Math.sin(a)*q0);x.lineTo(cx+Math.cos(a-z)*q1,cy+Math.sin(a-z)*q1);x.lineTo(cx+Math.cos(a+z)*q1,cy+Math.sin(a+z)*q1);x.fill()}
 x.save();x.translate(i?w*.1:-w*.1,tall?-h*.1:0);head(x,g.big?.[i]||g.sf[i],L.face,w,h,i===1,tall?.8:1);x.restore();return g.pans[key]=cn}
/* moments are found afterwards, from the record: see reel.js */
function moment(){}

/* ---------- drawing ---------- */
function camera(g,dt){if(g.wide>1)return wideCam(g,dt);const S=g.S,F=many(g)?around(S):S.F,c=g.cam;let tx=W/2,ty=H/2+.12,s=g.fit;
 if(g.tall){const dx=Math.abs(F[0].x-F[1].x),need=Math.max(8.2,Math.min(17,dx+3.8));s=Math.min(g.vw/need,g.area.h/(H+.95));tx=(F[0].x+F[1].x)/2}
 else{tx=W/2+((F[0].x+F[1].x)/2-W/2)*.05;ty+=((F[0].y+F[1].y)/2-H/2)*.04;
  /* lean in when they are close, so the fists are worth seeing */
  if((g.phase==='fight'||g.clip)&&!g.calm){const dx=Math.abs(F[0].x-F[1].x),dy=Math.abs(F[0].y-F[1].y),w=Math.max(1,Math.min(g.tight?3.4:g.clip?2.1:1.36,(W+.9)/(dx+(g.tight?4.4:g.clip?6.6:8)),(H+.95)/(dy+(g.tight?3.0:g.clip?4.4:4.6))));g.lean=(g.lean||1)+(w-(g.lean||1))*Math.min(1,dt*1.5);s*=g.lean;const k=Math.min(1,(g.lean-1)/.36);tx+=((F[0].x+F[1].x)/2-tx)*k*.9;ty+=((F[0].y+F[1].y)/2-ty)*k*.8}}
 if(g.cover){s=Math.max(g.vw/(W+.5),g.area.h/(H+.9));tx=g.cover.x??tx;ty=g.cover.y??ty}
 let z=1;const f=g.focus;if(f){f.t-=dt;z=f.z;tx+=(f.x-tx)*(g.tall?.8:.5);ty+=(f.y-ty)*.45;if(g.clash&&S.clash){f.x=S.clash.x;f.y=S.clash.y}if(f.t<=0)g.focus=null}
 if(g.open){tx=g.open.x;ty=g.open.y;z=g.open.z}
 const k=1-Math.pow(f||g.open?.0006:.02,dt);c.x+=(tx-c.x)*k;c.y+=(ty-c.y)*k;c.z+=(z-c.z)*k;c.b=c.b?c.b+(s-c.b)*(1-Math.pow(.02,dt)):s;c.s=c.b*c.z;
 /* never look past the panel further than the frame */
 const hw=g.vw/2/c.s;if(hw*2<W+.8)c.x=Math.max(hw-.4,Math.min(W+.4-hw,c.x));else c.x=W/2+(c.x-W/2)*.3;
 const hh=g.area.h/2/c.s;if(hh*2<H+1)c.y=Math.max(hh-.25,Math.min(H+.75-hh,c.y));else c.y=H/2+.18;
 /* and nobody slips under the numbers on top or off the bottom */
 if((g.phase==='fight'||g.clip)&&!f){const y0=Math.min(F[0].y,F[1].y)-2,y1=Math.max(F[0].y,F[1].y)+1.35,lo=y1-hh,hi=y0+hh;if(lo<hi){const q=Math.max(lo,Math.min(hi,c.y));c.y+=(q-c.y)*(1-Math.pow(.0004,dt))}}
 /* through a wall: the view has as far to go as they had */
 if(g.pan){g.panT+=dt;const k=Math.min(1,g.panT/(g.calm?.3:1.15)),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;g.panX=g.pan*(1-e);if(k>=1){g.pan=0;g.panX=0}}else g.panX=0;if(g.far){g.far.t+=dt;if(!g.pan&&!g.S.F.some(f=>f.pass)){g.far.a=(g.far.a??1)-dt*2.6;if(g.far.a<=0)g.far=null}}
 g.shake*=Math.pow(.002,dt);if(g.shake<.004)g.shake=0}
/* two corners of everybody who is still in */
function around(S){let a=99,b=-99,c=99,d=-99;for(const f of S.U){a=Math.min(a,f.x);b=Math.max(b,f.x);c=Math.min(c,f.y);d=Math.max(d,f.y)}return[{x:a,y:c},{x:b,y:d}]}
const lerp=(a,b,k)=>a+(b-a)*k;
function draw(g,dt){const x=g.x,S=g.S;camera(g,dt);/* nothing moves while time does not */if(S.stop||g.still&&!g.still.out)g.held=(g.held||0)+dt;const t=g.t-(g.held||0);if(g.clash&&!S.clash)g.clash=null;const c=g.cam,d=g.d,al=g.phase==='fight'||g.phase==='over'||g.clip?Math.min(1,g.acc/D.DT):1;
 x.setTransform(1,0,0,1,0,0);x.drawImage(g.gut,0,0,g.c.width,g.c.height);
 const sx=g.shake?r(-g.shake,g.shake):0,sy=g.shake?r(-g.shake,g.shake):0,s=c.s*d;
 x.setTransform(s,0,0,s,g.cx*d-(c.x+(g.panX||0)+sx)*s,g.cy*d-(c.y+sy)*s);
 /* the panel: the walls of the room are its borders */
 const bx=-.12,by=-.12,bw=W+.24,bh=H+.66;
 if(g.far){x.globalAlpha=g.far.a??1;farRoom(g,x,t,dt);x.globalAlpha=1}
 x.fillStyle=K;x.fillRect(bx-.16+.14,by-.16+.16,bw+.32,bh+.32);x.fillStyle=PAP;x.fillRect(bx-.16,by-.16,bw+.32,bh+.32);x.save();x.beginPath();if(g.far)x.rect(Math.min(bx,bx+g.far.off),by,bw+Math.abs(g.far.off),bh);else x.rect(bx,by,bw,bh);x.clip();
 if(g.far){x.save();x.beginPath();x.rect(bx,by,bw,bh);x.clip()}
 const room=()=>{{const P=A.PLACE[S.place.id];/* a place whose view moves covers the painting itself */if(P.solid&&!g.flood&&P.live){const k=g.bg.height/A.PH,y=(H-A.Y0)*k;x.drawImage(g.bg,0,y,g.bg.width,g.bg.height-y,A.X0,H,A.PW,A.PH-(H-A.Y0))}else x.drawImage(g.bg,A.X0,A.Y0,A.PW,A.PH)}
 if(!g.flood)A.PLACE[S.place.id].live?.(x,t,S,g)};if(g.wide>1)wideBack(g,x,room);else room();drawScars(g,x);backFx(g,x,t,S.stop?0:dt);patches(g,x,t);holes(g,x);if(g.far){x.restore();x.lineJoin='miter';x.strokeStyle=K;x.lineWidth=.26;x.strokeRect(bx,by,bw,bh);x.globalAlpha=g.far.a??1;holeThrough(g,x);x.globalAlpha=1}spots(g,x,al);
 /* ropes */
 for(const b of S.obs)if(b.rope){const X=lerp(b.rx??b.x,b.x,al),Y=lerp(b.ry??b.y,b.y,al);for(const[col,w]of[[K,.12],[b.type==='lamp'?'#2a2038':'#c79a52',.06]]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(b.rope.x,Math.max(-1,b.rope.y));x.lineTo(X,Y-b.br*.55);x.stroke()}if(b.type==='lamp'){x.save();x.globalCompositeOperation='screen';const q=x.createRadialGradient(X,Y+.2,.1,X,Y+.2,3.4);q.addColorStop(0,'rgba(255,240,168,.42)');q.addColorStop(1,'rgba(255,240,168,0)');x.fillStyle=q;x.fillRect(X-3.4,Y-3.2,6.8,6.8);x.restore()}}
 for(const b of S.obs){if(b.held>=0&&!b.part)continue;A.thing(x,b,S.place.id,b.type==='bolt'?Math.atan2(b.vy,b.vx):lerp(b.ra??b.a,b.a,al),lerp(b.rx??b.x,b.x,al),lerp(b.ry??b.y,b.y,al))}
 if(S.flame)fire(g,x,t,dt);
 for(const f of S.U)g.look[f.i].world?.(x,f,t,S);
 if(g.clash){x.fillStyle='rgba(18,10,24,.45)';x.fillRect(bx,by,bw,bh);const C=S.clash;if(C){x.save();x.translate(C.x,C.y);x.globalAlpha=.8;for(let i=0;i<16;i++){const a=i/16*TAU+t*.6,q=.05+.025*Math.sin(i*7+t*9);x.fillStyle=i%2?g.col[C.a].gl:g.col[C.b].gl;x.beginPath();x.moveTo(Math.cos(a)*2.6,Math.sin(a)*2.6);x.lineTo(Math.cos(a-q)*14,Math.sin(a-q)*14);x.lineTo(Math.cos(a+q)*14,Math.sin(a+q)*14);x.fill()}x.restore()}}
 for(const b of S.obs)if(b.alt&&b.held<0)tag(g,x,b,al);
 voidFx(g,x,t,dt);for(const f of S.U)aura(g,x,f,t,al);
 const order=many(g)?S.U.map(f=>f.i).sort((a,b)=>(/^(barrage|punch)$/.test(S.F[a].act?.n)?1:0)-(/^(barrage|punch)$/.test(S.F[b].act?.n)?1:0)):S.F[0].act?.n==='barrage'||S.F[0].act?.n==='punch'?[1,0]:[0,1];
 Fz.draw(x,g.tbc?0:g.hold>0?dt*.25:g.still&&!g.still.out?dt*.22:dt*(g.phase==='over'?Math.max(.35,g.slow):1),H,0);const lit=g.still?g.still.i:-1;
 /* whoever is held still leaves no trail */const dn=i=>lit>=0&&i!==lit&&!g.still.out?0:dt;for(const i of order)if(!out(S,i))stand(g,x,S.F[i],t,al,dn(i));
 for(const i of order)user(g,x,S.F[i],t,al,dn(i));
 for(const b of S.obs)if(b.held>=0&&!b.part)A.thing(x,b,S.place.id,b.a,lerp(b.rx??b.x,b.x,al),lerp(b.ry??b.y,b.y,al));
 for(const i of order)if(out(S,i))stand(g,x,S.F[i],t,al,dn(i));
 for(const i of order)extras(g,x,S.F[i],t,dn(i));
 if(lit>=0&&stillFx(g,x,Math.min(bx,bx+(g.far?.off||0)),by,bw+Math.abs(g.far?.off||0),bh,dt)){const f=S.F[lit];for(const q of S.stop?.both?[f,f.o]:[f]){aura(g,x,q,g.t,al);user(g,x,q,g.t,al,0);stand(g,x,q,g.t,al,0)}if(S.stop)for(const b of S.obs)if(b.hang_===S.stop)A.thing(x,b,S.place.id,b.a,b.x,b.y)}
 Fz.draw(x,0,H,1);
 A.PLACE[S.place.id].fore?.(x,t,S,g);puffs(g,x,t);modeFx(g,x,t,dt,al);frontFx(g,x,t,dt);if(S.mode?.id==='dark')darkFx(g,x,t,dt);walls(g,x,t);if(g.phase==='fight'||g.phase==='over'||g.clip)for(const f of S.U)if(!f.pass)plate(g,x,f,t,al,dt);if(g.play)padDraw(g,x,t,al);
 x.restore();
 x.lineJoin='miter';x.strokeStyle=K;x.lineWidth=.13;if(!g.far)x.strokeRect(bx,by,bw,bh);
 for(const m of g.wallMarks)x.drawImage(m.c,m.x-1.43,m.y-1.43,2.86,2.86);
 x.setTransform(1,0,0,1,0,0);Fz.over(x,g.c.width,g.c.height,dt);if(g.play)padOver(g,x);if(g.cutT>0){cutBands(g,x);g.cutT-=dt||.016}}
/* a sack of spice, all over the air */
function puffs(g,x,t){for(const c of g.S.clouds){const a=Math.min(1,c.t/60);for(let i=0;i<9;i++){const q=i*TAU/9+t*.12,d=c.r*(.35+.35*((i*37)%10)/10);x.globalAlpha=.2*a;x.fillStyle=i%3?'#ff8a3f':'#e0482a';x.beginPath();x.arc(c.x+Math.cos(q)*d,c.y+Math.sin(q)*d*.8+Math.sin(t+i)*.08,c.r*.55,0,TAU);x.fill()}x.globalAlpha=1}}
/* stretches of wall, floor and ceiling that are no longer only that */
function patches(g,x,t){for(const p of g.S.patch){const age=Math.min(1,(g.S.t-(p.at||0))/14),e=1-Math.pow(1-age,3),w=p.w;x.save();x.translate(p.x,p.y);x.rotate(Math.atan2(p.ny,p.nx)+Math.PI/2);
  if(Math.abs(p.heat)>.2){const hot=p.heat>0,k=Math.abs(p.heat);x.save();x.scale(w,1.25);const q=x.createRadialGradient(0,0,.05,0,0,1);q.addColorStop(0,`rgba(${hot?'255,110,30':'150,230,255'},${.8*k})`);q.addColorStop(1,`rgba(${hot?'255,90,26':'150,230,255'},0)`);x.fillStyle=q;x.fillRect(-1,-1,2,1);x.restore();
   if(hot){for(const[col,m]of[[K,1.22],['#e0218a',1.1],['#ff5a1a',.92],['#ffc21a',.6],['#fff3b0',.3]]){x.fillStyle=col;x.beginPath();x.moveTo(-w*Math.min(1,.8+m*.2),.04);for(let i=0;i<=8;i++){const X=-w+i*w/4,h=(.34+.3*Math.abs(Math.sin(i*2.1+t*(5+i%3))))*(1-Math.abs(i-4)/7)*m*e*(.5+.5*k)*1.5;x.lineTo(X,-h);if(i<8)x.lineTo(X+w/8,-h*.3)}x.lineTo(w*Math.min(1,.8+m*.2),.04);x.fill()}if(Math.random()<.4)Fz.ember(p.x+(p.nx?0:(Math.random()-.5)*w*2),p.y+(p.ny?0:(Math.random()-.5)*w*2),'#ff9d2e')}
   else{x.lineJoin='round';for(let i=0;i<9;i++){const X=-w+.25+i*(w*2-.5)/8,h=(.3+((i*53)%10)/13)*e*(.5+.5*k),l=(i-4)*.07;A.poly2(x,[[X-.2,.06],[X-.16+l*.6,-h*.7],[X+l,-h],[X+.16+l*.6,-h*.62],[X+.2,.06]]);x.fillStyle='#9fe6f2';x.fill();x.lineWidth=.055;x.strokeStyle=K;x.stroke();A.poly2(x,[[X-.13,.04],[X-.1+l*.6,-h*.66],[X+l,-h*.92],[X+l*.3,.04]]);x.fillStyle='#e6fdff';x.fill()}}}
  /* the stretch itself, drawn out into blades of whatever the room is made of */
  if(p.sharp>.2){const F=g.ink.floor,ed=g.ink.edge;x.fillStyle=K;x.beginPath();x.moveTo(-w-.25,.06);for(let i=0;i<=14;i++)x.lineTo(-w-.2+i*(w*2+.4)/14,-.06-.1*((i*29)%7)/7*e);x.lineTo(w+.25,.06);x.fill();for(const row of[0,1])for(let i=0;i<(row?7:8);i++){const n=row?7:8,X=-w+.26+(i+(row?.5:0))*(w*2-.5)/(n-1+(row?.5:0)),h=(row?.5:.78)*(.75+((i*37+row*5)%10)/18)*e*(.5+.5*Math.min(1,p.sharp)),l=((i*13+row*3)%5-2)*.1,b=row?.15:.2;A.poly2(x,[[X-b,.05],[X-b*.5+l*.4,-h*.5],[X+l,-h],[X+b*.55+l*.4,-h*.46],[X+b,.05]]);x.fillStyle='#e8eef8';x.fill();x.lineWidth=.055;x.lineJoin='round';x.strokeStyle=K;x.stroke();A.poly2(x,[[X+.02,.05],[X+l*.5,-h*.5],[X+l,-h],[X+b*.55+l*.4,-h*.46],[X+b,.05]]);x.fillStyle='#6f7da2';x.fill();A.poly2(x,[[X-b*.7,.03],[X-b*.4+l*.3,-h*.42],[X-b*.05+l*.5,-h*.6],[X-b*.2,.03]]);x.fillStyle=ed;x.globalAlpha=.55;x.fill();x.globalAlpha=1;x.strokeStyle=K;x.lineWidth=.02;x.beginPath();x.moveTo(X+b*.35,-h*.1);x.lineTo(X+b*.2+l*.3,-h*.34);x.moveTo(X+b*.55,-h*.06);x.lineTo(X+b*.4+l*.2,-h*.24);x.stroke()}}
  /* springs under a skin of floor */
  if(p.rest>.78){const sq=.5+.06*Math.sin(t*9);x.lineCap='round';x.lineJoin='round';for(let i=0;i<5;i++){const X=-w+.4+i*(w*2-.8)/4;for(const[lw,col]of[[.17,K],[.1,'#8fffc8'],[.03,'#ffffff']]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();for(let q=0;q<=7;q++)x.lineTo(X+(q%2?.17:-.17),.02-q/7*sq*e);x.stroke()}}A.poly2(x,[[-w,-sq*e],[-w+.12,-sq*e-.16],[w-.12,-sq*e-.16],[w,-sq*e]]);x.fillStyle=g.ink.floor;x.fill();x.lineWidth=.06;x.strokeStyle=K;x.stroke();x.fillStyle='#8fffc8';x.fillRect(-w+.16,-sq*e-.12,w*2-.32,.045);for(let i=0;i<3;i++){const q=((t*1.4+i/3)%1);x.globalAlpha=(1-q)*.8;x.strokeStyle='#8fffc8';x.lineWidth=.05;x.beginPath();x.moveTo(-.4,-sq*e-.4-q*.6);x.lineTo(0,-sq*e-.62-q*.6);x.lineTo(.4,-sq*e-.4-q*.6);x.stroke()}x.globalAlpha=1}
  if(p.hard<.75){x.strokeStyle=K;x.lineWidth=.06;for(let i=0;i<6;i++){const X=-w+.32+i*w*.35,r=.3+((i*7)%3)*.05;x.beginPath();x.ellipse(X,-.02,r,.26*e,0,Math.PI,0);x.fillStyle='#ffb3d9';x.fill();x.stroke();x.beginPath();x.ellipse(X-.08,-.1*e,r*.4,.07*e,0,Math.PI,0);x.strokeStyle='#fff';x.lineWidth=.04;x.stroke();x.strokeStyle=K;x.lineWidth=.06}}
  x.restore()}}
/* a pool of ink behind each fighter and a thread from user to Stand, so both stand out from the room and belong together */
function spots(g,x,al){if(!g.spot){const c=g.spot=cv(128,128),y=c.getContext('2d'),q=y.createRadialGradient(64,64,6,64,64,64);q.addColorStop(0,'rgba(18,10,24,.46)');q.addColorStop(.55,'rgba(18,10,24,.22)');q.addColorStop(1,'rgba(18,10,24,0)');y.fillStyle=q;y.fillRect(0,0,128,128)}
 for(const f of g.S.U){const X=lerp(f.rx??f.x,f.x,al),Y=lerp(f.ry??f.y,f.y,al),sx=lerp(f.rsx??f.sx,f.sx,al),sy=lerp(f.rsy??f.sy,f.sy,al);x.drawImage(g.spot,X-2.1,Y-2.1,4.2,4.2);if(g.rise[f.i]>.2&&!alone(g.pl[f.i].s)&&!g.pt[f.i]){x.drawImage(g.spot,sx-2.7,sy-2.7,5.4,5.4);
  const l=Math.hypot(sx-X,sy-Y);if(l>1.5){x.fillStyle=g.col[f.i].gl;x.globalAlpha=.75;for(let q=.4+(g.t*1.6%.42);q<l-.3;q+=.42){const r=.07*(1-Math.abs(q/l-.5));x.beginPath();x.arc(X+(sx-X)*q/l,Y+(sy-Y)*q/l,r+.02,0,TAU);x.fill()}x.globalAlpha=1}}}}
/* a man without a pulse has nothing left, as far as anyone can see */
const seen=f=>f.k.dead>0?0:Math.max(0,f.hp);
/* health and energy carried over the user's head, and one word for the state they are in */
const LASTW={reckless:'RECKLESS',careful:'CAREFUL',runner:'RUNNING',bluff:'BLUFFING',maker:'SCHEMING'};
const state=(f,S)=>f.req?['REQUIEM','#ffe9a0']:f.void?['NOT HERE','#ff5aa6']:S&&S.F.some(q=>q.k.bomb&&q.k.bomb.kind==='foe'&&q.k.bomb.o===f.i)?['A BOMB','#ff5a3a']:f.k.dead>0?['NO PULSE','#ff5aa6']:f.k.crack>0?['OVERLOADED','#ff5aa6']:f.bound>0?['BOUND','#d8b06a']:f.stun>9?['STUNNED','#ffe14a']:f.launched>0?['THROWN','#ff9d2e']:f.guard>0?['GUARDING','#9fd8ff']:f.k.armor>0?['WRAPPED','#f4e6c8']:f.awake>0?['AWAKENED','#ffe14a']:f.chill>0?['CHILLED','#9fe6f2']:f.last&&f.last.t>0?[LASTW[f.last.n],'#ff2e88']:null;
function plate(g,x,f,t,al,dt){const i=f.i,S=g.S,o=many(g)?S.U.filter(q=>q!==f).sort((a,b)=>D.len(a.x-f.x,a.y-f.y)-D.len(b.x-f.x,b.y-f.y))[0]||f:S.F[1-i],c=g.col[i],k=(many(g)&&f.kit.beast?.8:1)*Math.max(.72,Math.min(g.tight?.95:1.3,(g.tall?38:60)/g.cam.s)),w=2.1*k,at=q=>[lerp(q.rx??q.x,q.x,al),lerp(q.ry??q.y,q.y,al)];let[X,Y]=at(f);const[oX,oY]=at(o),dx=X-oX;Y-=1.5+.1*k;
 /* never on top of each other */
 if(Math.abs(Y-oY+1.5)<.8*k&&Math.abs(dx)<w*1.08)X+=Math.sign(dx||i-o.i||1)*(w*1.08-Math.abs(dx))/2;
 X=Math.max(w/2+.1,Math.min(W-w/2-.1,X));Y=Math.max(.5*k,Math.min(H-.6,Y));
 const p=seen(f)/f.maxhp,L=g.lagp=g.lagp||zero(g.N,1);L[i]=p>L[i]?p:L[i]+(p-L[i])*Math.min(1,dt*2.6);const gone=S.over&&(S.over.who>=0?S.over.who!==i:S.over.win>=0&&S.over.win!==g.sides[i]);if(g.phase==='over'&&!gone)return;
 const s=g.sides[i]?-1:1,h=.25*k,e=.1*k,bar=(a,b,y0,y1,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(X+s*(a-.5)*w+.05*k*s,Y+y0);x.lineTo(X+s*(b-.5)*w+.05*k*s,Y+y0);x.lineTo(X+s*(b-.5)*w-.05*k*s,Y+y1);x.lineTo(X+s*(a-.5)*w-.05*k*s,Y+y1);x.fill()};
 const low=p<.3&&Math.floor(t*6)%2;bar(-.035,1.035,-.06*k,h+e+.1*k,low?'#ff2e88':f.awake>0?'#ffe14a':K);if(low||f.awake>0)bar(-.02,1.02,-.03*k,h+e+.07*k,K);bar(0,1,0,h,'#3a2650');bar(0,L[i],0,h,'#fff6dc');bar(0,p,0,h,p<.3?'#ff5aa6':c.gl);bar(0,p,0,h*.28,'rgba(255,255,255,.4)');x.fillStyle=K;x.globalAlpha=.4;for(let q=1;q<4;q++)x.fillRect(X+(q/4-.5)*w-.012*k,Y,.024*k,h);x.globalAlpha=1;
 bar(0,1,h+.045*k,h+.045*k+e,'#2b1a3d');bar(0,Math.max(0,f.energy)/100,h+.045*k,h+.045*k+e,f.energy<12?'#b3123f':'#ffc21a');
 const st=state(f,S);if(st){const q=Fz.tag(st[0]+(st[0]==='AWAKENED'?' '+Math.ceil(f.awake/60):''),st[1]),z=.4*k;x.drawImage(q,X-z*q.width/q.height/2,Y-.12*k-z,z*q.width/q.height,z)}}
/* say what a Stand just did, beside it */
function word_(g,i,txt,col,pr=1,user){if(g.phase!=='fight'&&!g.clip)return;const w=g.wd=g.wd||Array.from({length:g.N},()=>({t:-9,pr:0,n:0})),q=w[i];if(g.t-q.t<(pr>q.pr?.18:.55))return;q.t=g.t;q.pr=pr;q.n++;const f=g.S.F[i],k=Math.max(.8,Math.min(1.6,60/g.cam.s)),X=user?f.x:f.sx,Y=(user?f.y-1.1:f.sy-1.75)-(q.n%2)*.2;Fz.word(Math.max(1.4,Math.min(W-1.4,X)),Math.max(.9,Y),txt,col||g.col[i].gl,.46*k)}
const out=(S,i)=>{const a=S.F[i].act;return S.F[i].front>.45||a&&/^(barrage|punch|clash|guard|bind|throw|fire|ringshot)$/.test(a.n)};
/* a Stand goes when its user does */
const gone_=(g,i)=>{const S=g.S,f=S.F[i];return S.over&&(S.over.who>=0?S.over.who!==i:S.over.win>=0&&S.over.win!==g.sides[i])?Math.max(0,1-(S.t-S.over.t)/40):S.m.next===i?Math.max(0,Math.min(1,(S.lull-78)/40)):f.k.dead>0?Math.max(0,1-f.k.dead/16):1};
function spring(q,dt){q.v+=(-q.x*260-q.v*17)*dt;q.x+=q.v*dt;if(q.x>.3)q.x=.3;if(q.x<-.34)q.x=-.34}
function body(x,fig,X,Y,face,sq,o={}){x.save();x.translate(X,Y);if(o.z)x.scale(o.z,o.z);x.scale(face*fig.faces*(1-sq*.8),1+sq);if(o.a!==undefined)x.globalAlpha=o.a;
 if(o.aura){x.globalAlpha=(o.a??1)*o.aura;const k=1.05+.025*Math.sin(o.t*7);x.drawImage(fig.glow,-fig.w/2*k,-fig.h*.5*k-.06,fig.w*k,fig.h*k);x.globalAlpha=o.a??1}
 x.drawImage(o.flash?fig.white:o.skin||fig.c,-fig.w/2,-fig.h/2,fig.w,fig.h);
 if(o.over){x.save();o.over(x,fig.w-.24,fig.h-.24);x.restore()}x.restore()}
function stand(g,x,f,t,al,dt){const i=f.i,fig=g.sf[i],rise=g.rise[i];if(rise<=0||alone(g.pl[i].s)||!fig)return;if(g.pt[i]){if(!f.k.orbs)return;plates(g,x,f,t,al,dt,rise);return}const q=g.sq[i*2];spring(q,dt||.0001);
 const X=lerp(f.rsx??f.sx,f.sx,al),Y=lerp(f.rsy??f.sy,f.sy,al)+Math.sin(t*2.1+i*2)*.09+(1-rise)*1.2-.22,aw=f.awake>0;
 if(aw&&Math.random()<.5&&dt)X_ember(g,i,X,Y+.8);else if(dt&&Math.random()<.14)X_ember(g,i,X,Y+1);
 if(f.req)reqGlow(x,fig,X,Y,f.face,t);const ob=g.ob?.[i];if(ob)rings3(g,x,f,X,Y,t,dt,rise,false);const stun=f.stun>0&&!g.S.over;body(x,ob?ob.fig:fig,X+(stun?r(-.05,.05):0),Y,f.face,q.x,{z:f.big,skin:worn(g,i,ob?ob.fig:fig,true),a:rise*gone_(g,i),aura:(aw?.7:.28)+.08*Math.sin(t*5+i),t,flash:g.flash[i]>.03&&f.act?.n==='guard',over:(c,w,h)=>g.look[i].over?.(c,f,w,h,t)});
 const a=f.act;if(a&&(a.n==='barrage'&&a.ph===1||a.n==='clash'))fury(g,x,f,X,Y,t);
 if(a&&a.n==='barrage'&&a.ph===2&&a.p<14){const d=D.norm(g.S.F[i].o.x-f.x,g.S.F[i].o.y-f.y),fi=A.fist(g.pl[i].s.id,g.look[i].fist);x.save();x.translate(X-d[0]*.6,Y-d[1]*.6);x.rotate(Math.atan2(d[1],d[0]));if(d[0]<0)x.scale(1,-1);const s=1.2+a.p*.05;x.scale(s,s);x.drawImage(fi.c,-fi.ox,-fi.oy,fi.w,fi.h);x.restore()}
 if(ob)rings3(g,x,f,X,Y,t,0,rise,true);
 if(a&&a.n==='barrage'&&a.ph===2&&a.p===14&&dt){const o=g.S.F[i].o;Fz.fist(g.pl[i].s.id,g.look[i].fist,X,Y,o.x,o.y,2.1,.26)}}
const X_ember=(g,i,x,y)=>Fz.ember(x+r(-.7,.7),y,Math.random()<.5?g.col[i].gl:g.col[i].f);
/* a Stand in pieces: each one goes where it is needed */
function plates(g,x,f,t,al,dt,rise){const i=f.i,q=g.sq[i*2];spring(q,dt||.0001);f.k.orbs.forEach((o,n)=>{const fig=g.pt[i][n]||g.pt[i][0],X=lerp(o.rx??o.x,o.x,al),Y=lerp(o.ry??o.y,o.y,al)+(1-rise)*1.2,v=Math.hypot(o.vx,o.vy);if(dt&&v>9&&g.S.t%2===0)Fz.ghost(fig,X-o.vx*.03,Y-o.vy*.03,f.face,.16,.4);if(dt&&Math.random()<.1)X_ember(g,i,X,Y+.4);
 if(o.job&&o.job.n!=='strike'){x.globalAlpha=.5;x.fillStyle='#6acdfb';const d=Math.hypot(o.tx-X,o.ty-Y);for(let s=(t*4)%.7;s<d;s+=.7)x.fillRect(X+(o.tx-X)*s/d-.06,Y+(o.ty-Y)*s/d-.06,.12,.12);x.globalAlpha=1}
 body(x,fig,X,Y,f.face,q.x*.6,{skin:worn(g,i,fig,true,n),a:rise*(o.dazed>0?.6:1)*gone_(g,i),aura:(f.awake>0?.75:.35)+.1*Math.sin(t*6+n*2),t,z:f.big})})}
/* what a thing has become since the trade */
function tag(g,x,b,al){const P=LOOKS.crossfade?.P[b.alt.p];if(!P)return;const age=(g.S.t-b.alt.t)/60,c=Fz.kc2(b.alt.up?P[1]:P[0],P[4]),X=lerp(b.rx??b.x,b.x,al),Y=lerp(b.ry??b.y,b.y,al)-b.br-.16;x.globalAlpha=age<3?1:Math.max(.5,1-(age-3)*.2);x.drawImage(c,X-.27*c.width/c.height,Y-.27,.54*c.width/c.height,.54);x.globalAlpha=1}
/* every blow says what it did; a rush adds up */
function tally(g,e){const n=Math.max(1,Math.round(e.d)),by=e.by>=0&&e.by!==e.i?e.by:-1;
 if(by>=0)g.dsum[by]=(g.comboT[by]>0?g.dsum[by]:0)+e.d;
 if(!(e.kind==='barrage'&&by>=0)&&SET.nums>0)Fz.num(Math.max(.8,Math.min(W-.8,e.x+r(-.3,.3))),Math.max(.6,e.y-.7),n,Math.min(1.5,.62+n/130)*(.4+.6*SET.nums),e.crit?'#ffe14a':e.blocked||e.soak?'#9fd8ff':e.kind==='ownfist'?'#8fffc8':by<0?'#ff9d2e':'#fdf4e1');
 if(g.train){const T=g.tr,C=g.demo?.clip;if(g.pl[e.i].s.modes&&(!C||(C.kind==='do'?e.cz===C.id:g.S.t>=C.at))){T.total+=e.d;T.hits++;T.max=Math.max(T.max,e.d);T.last=e.d;T.log.push([g.S.t,e.d]);T.kinds[e.kind]=(T.kinds[e.kind]||0)+e.d;T.new=true}else if(e.i===g.demo?.i&&(!C||g.S.forced)){T.took=(T.took||0)+e.d;T.got=(T.got||0)+1;if(e.blocked||e.soak)T.saved=(T.saved||0)+1}}}
/* ---------- training ---------- */
const COM=['sever','dodge','guard','throw','punch','barrage'];
const DOES={barrage:'Barrage',punch:'Punch',guard:'Guard',dodge:'Dodge',throw:'Throw something',sever:'Cut a rope',feint:'Feint',surge:'Medium blow (2 stored)',breaker:'Heavy blow (3 stored)',hammer:'Hammer fist',spike:'Spike',longarm:'Long arm',harden:'Clay wrap',shell:'Clay shield (things)',shield:'Clay shield (fists)',brace:'Guard and store',pound:'Ground strike',build:'Build something',weapon:'Use the creation',wreck:'Break a creation',smash:'Break a creation',spend:'Spend the oldest blow',scrap:'Take it apart',deflect:'Turn a thing',fist:'Turn a punch',ringshot:'Ring shot',divert:'Divert them',exchange:'Property Exchange',spoil:'Spoil a creation',prep:'Mark a source',snapwall:'Change the wall they fly at',seed:'Change the next bounce',revolve:'Revolve',pincer:'Pincer',ignite:'Set off the gas',drop:'Drop what hangs',volley:'Volley',sling:'Sling',defuse:'Make it weightless',wall:'Plates in front',reshape:'Reshape a thing',unmake:'Take it apart in the air',orb:'Plate strike',cue:'Strike a thing',intercept:'Intercept',spin:'Circle'};
/* training shows, it does not wait for you: every button starts the room over and plays that one thing once.
   The moment is found ahead of time in quiet runs of fresh fights (DuelSim.demo), and only a moment where the move proved itself is shown:
   its own blows landed (every hit knows which move caused it), or it blocked, or the dummy's attack really missed. */
const CANT={wreck:1,smash:1,spoil:1},DONE={made:'built it',apart:'took it apart',unmake:'took it apart in the air',mark:'marked it',mold:'wrapped in clay',spin:'circled them',orbBlock:'caught it',feint:'feinted'};
function trainer(g){const i=isDummy(g.pl[0])?1:0,f=g.S.F[i],e=document.createElement('div');e.className='vs-tr';const ids=[...new Set(f.rules.map(q=>q.id))].filter(q=>(q!=='feint'||f.quirk.feint)&&!CANT[q]&&(q!=='sever'||g.S.obs.some(o=>o.rope))).sort((a,b)=>COM.indexOf(a)-COM.indexOf(b));
 e.innerHTML=`<dl><div><dt>Total</dt><dd data-v="total">0</dd></div><div><dt>Hits</dt><dd data-v="hits">0</dd></div><div><dt>Per second</dt><dd data-v="dps">0</dd></div><div><dt>Biggest</dt><dd data-v="max">0</dd></div><div><dt>Last</dt><dd data-v="last">0</dd></div></dl><p class="vt-now" aria-live="polite">Pick a move: the room starts over and shows it once.</p><div class="vt-end" hidden><button type="button" data-y="again">Again</button><button type="button" data-y="new">Another</button><button type="button" data-y="free">Play on</button><div class="vt-sc"><button type="button" data-y="back" aria-label="One step back">◀</button><input type="range" class="vt-scrub" aria-label="Go through the clip" min="0" max="1" step="1"><button type="button" data-y="fwd" aria-label="One step on">▶</button><span class="vt-at"></span></div></div><button type="button" class="vt-cmp" data-y="cmp">Compare two moves</button><div class="vt-b">${ids.map(d=>`<button type="button" data-do="${d}">${DOES[d]||d}</button>`).join('')}<hr>${(f.kit.train||[]).map((q,n)=>`<button type="button" class="x" data-x="${n}">${q[0].replace(/^Make: (.+)/,(m,w)=>'Make: '+NM(w).toLowerCase())}</button>`).join('')}<button type="button" class="x" data-x="awake">Awaken</button></div>`;
 g.root.append(e);g.root.classList.add('train');g.demo={i};const sc=$('.vt-scrub',e);
 sc.oninput=()=>seek(g,+sc.value);
 e.onclick=ev=>{const b=ev.target.closest('button');if(!b||g.phase!=='fight')return;Snd.syn.btn();const y=b.dataset.y,Q=g.demo;
  if(y==='back'||y==='fwd'){if(Q.clip)seek(g,Math.max(Q.clip.from,Math.min(Q.clip.to,g.S.t+(y==='fwd'?1:-1))));return}
  if(y==='cmp'){Q.pick=Q.pick?null:[];b.classList.toggle('on',!!Q.pick);$('.vt-now',e).textContent=Q.pick?'Compare: pick the first move.':'Pick a move: the room starts over and shows it once.';return}
  if(y==='again'&&Q.clip)return play(g,Q.clip);if(y==='new'&&Q.want)return demo(g,Q.want,Q.btn);if(y==='free'){g.pre=null;Q.clip=null;$('.vt-end',e).hidden=true;$('.vt-now',e).textContent='Playing on. Pick a move to see it again.';g.root.classList.remove('shown');if(g.paused)pause(g);return}
  const want=b.dataset.do?{kind:'do',id:b.dataset.do,name:DOES[b.dataset.do]||b.dataset.do}:b.dataset.x?b.dataset.x==='awake'?{kind:'awake',id:'awake',name:'Awaken'}:{kind:'x',n:+b.dataset.x,id:'x'+b.dataset.x,name:b.textContent}:null;if(!want)return;
  if(Q.pick){Q.pick.push([want,b]);b.classList.add('on');if(Q.pick.length<2){$('.vt-now',e).textContent=`Compare ${want.name.toLowerCase()} with… pick the second move.`;return}const two=Q.pick;Q.pick=null;$('.vt-cmp',e).classList.remove('on');return versus(g,two)}
  demo(g,want,b)}}
/* the same fight, quietly: tries fresh seeds until the move proves itself, a little at a time */
async function findClip(g,want,say){const i=g.demo.i,dm=1-i,base=setup(g),tok=g.demo.tok,mine=base.f[dm].user.id,DD=D.demo,need=want.kind==='do'&&DD.FOE.test(want.id);
 const cfgOf=m=>{const f=base.f.map((q,j)=>j===dm?{...q,user:{...q.user,id:m}}:q);return{...base,seed:Math.floor(Math.random()*4294967295),f,teams:f.map(q=>[q])}};
 if(want.kind!=='do'){const cfg=cfgOf(mine);return{...want,cfg,i,m:mine,at:100,from:40,to:360,res:{P:'any'}}}
 let best=null,n=0;const t0=performance.now();
 while(n<40&&performance.now()-t0<2600&&!best?.res.good){const m=need||mine==='attacks'||n%2===0&&n<12?(need?'attacks':mine):'attacks',cfg=cfgOf(m),c={...want,cfg,i,m};n++;say?.(n);
  const it=DD.trial(cfg,c);let v;for(;;){v=it.next();if(v.done)break;await new Promise(requestAnimationFrame);if(g.dead||g.demo.tok!==tok)return undefined}
  const r=v.value;if(r.ok&&(!best||r.good))best={...c,at:r.at,from:r.from,to:r.to,res:r}}
 return best}
async function demo(g,want,btn){const tok=g.demo.tok=(g.demo.tok||0)+1,e=$('.vs-tr');g.demo.want=want;g.demo.btn=btn;
 $$('.vt-b button',e).forEach(q=>q.classList.toggle('on',q===btn));$('.vt-end',e).hidden=true;const now=$('.vt-now',e);now.textContent='Finding a real '+want.name.toLowerCase()+'…';
 const c=await findClip(g,want,n=>{if(n>6)now.textContent=`Finding a real ${want.name.toLowerCase()}… (${n} tries)`});if(c===undefined||g.dead||g.demo.tok!==tok)return;
 if(!c){now.textContent=`No clean ${want.name.toLowerCase()} turned up in 40 tries here. It needs something this place or the dummy rarely gives: try Another, or a different place.`;btn?.classList.remove('on');$('.vt-end',e).hidden=false;return}play(g,c)}
/* start the room at the clip's first moment, with nothing left over from before */
function rewind(g,c,t){const S=g.S=D.start(c.cfg);while(S.t<t){D.demo.drive(S,c);D.step(S);for(const q of S.ev)reseat(g,q)}mark(g);
 Fz.clear();Object.assign(g,{far:null,pan:0,panX:0,still:null,finger:null,hold:0,shake:0,focus:null,flood:null,clash:null,arm:null,lash:null,beam:null,gust:null,gone:null,orb:null,orbQ:null,wallMarks:[],scar:null,wear:{},hp:null,wd:null,acc:0,slow:1,slowT:0,combo:zero(g.N),comboT:zero(g.N),flash:zero(g.N),swing:zero(g.N),sq:springs(g.N),rise:zero(g.N,1)})}
function play(g,c){const e=$('.vs-tr'),i=c.i;c.ended=false;g.demo.clip=c;g.demo.shown=false;g.pre=null;rewind(g,c,c.from);g.tr={total:0,hits:0,max:0,last:0,log:[],kinds:{},new:true};
 g.root.classList.remove('shown');if(g.paused)pause(g);$('.vt-end',e).hidden=true;$('.vt-now',e).textContent='Showing: '+c.name+(c.m==='attacks'&&g.pl[1-i].u.id!=='attacks'?' (the dummy fights back for this one)':'');
 g.pre=S=>{D.demo.drive(S,c);if(S.forced&&!g.demo.shown){g.demo.shown=true;slowmo(g,.5,.7)}}}
/* a frozen clip can be gone through by hand: the fight is run again up to that moment */
let seekRaf=0;function seek(g,t){const c=g.demo.clip;if(!c)return;cancelAnimationFrame(seekRaf);seekRaf=requestAnimationFrame(()=>{if(g.dead)return;const keep=g.tr,mute=S0.mute;S0.mute=true;rewind(g,c,Math.max(c.from,t-6));while(g.S.t<t){mark(g);g.pre?.(g.S);D.step(g.S);for(const q of g.S.ev){reseat(g,q);happen(g,q)}}g.tr=keep;S0.mute=mute;Fz.calm?.();scrubShow(g)})}
function scrubShow(g){const c=g.demo.clip,e=$('.vs-tr');if(!c||!e)return;const s=$('.vt-scrub',e);s.min=c.from;s.max=c.to;s.value=g.S.t;const d=(g.S.t-c.at)/60;$('.vt-at',e).textContent=(d<0?'':'+')+d.toFixed(2)+' s'}
function said_(c,T){const P=c.res?.P||'hit',dealt=T.hits?`${T.hits} hit${T.hits>1?'s':''} landed, ${Math.round(T.total)} damage`:'';
 if(P==='block')return`blocked ${T.saved||0} of ${T.got||0} hit${T.got===1?'':'s'}, took ${Math.round(T.took||0)} damage`+(dealt?`; ${dealt}`:'');
 if(P==='avoid')return`the dummy's attack missed${T.got?` (later took ${Math.round(T.took)} damage)`:''}`+(dealt?`; ${dealt}`:'');
 if(DONE[P])return DONE[P]+(dealt?`, then ${dealt}`:'');return dealt||'it landed'}
function trainStep(g){const T=g.tr,e=$('.vs-tr');if(!e)return;const c=g.demo?.clip;if(c&&g.pre&&!c.ended&&g.S.t>=c.to&&!g.paused){c.ended=true;pause(g);g.root.classList.add('shown');$('.vt-now',e).textContent=`${c.name}: ${said_(c,T)}. Only what the move itself did is counted.`;$('.vt-end',e).hidden=false;scrubShow(g)}
 if(g.S.t%12)return;T.log=T.log.filter(q=>g.S.t-q[0]<300);const v={total:T.total,hits:T.hits,max:T.max,last:T.last,dps:T.log.reduce((a,q)=>a+q[1],0)/5};for(const k in v){const d=$(`[data-v=${k}]`,e),s=k==='dps'?v[k].toFixed(1):String(Math.round(v[k]));if(d.textContent!==s)d.textContent=s}}
/* two moves at once, each in its own room, side by side; only their own blows are counted */
async function versus(g,two){const e=$('.vs-tr'),now=$('.vt-now',e),tok=g.demo.tok=(g.demo.tok||0)+1;now.textContent=`Finding a real ${two[0][0].name.toLowerCase()} and ${two[1][0].name.toLowerCase()}…`;
 const C=[];for(const[w]of two){const c=await findClip(g,w);if(c===undefined||g.dead||g.demo.tok!==tok)return;C.push(c||null)}$$('.vt-b button',e).forEach(q=>q.classList.remove('on'));
 if(!C[0]||!C[1]){now.textContent=`No clean ${(C[0]?two[1]:two[0])[0].name.toLowerCase()} turned up here. Try again, or another place.`;return}
 now.textContent='Comparing.';if(!g.paused)pause(g);g.root.classList.add('shown');const tall=innerHeight>innerWidth,W_=tall?Math.min(innerWidth-16,700):Math.min(innerWidth*.47,760),H_=Math.round(W_*(tall?.62:.6)),dpr=Math.min(2,devicePixelRatio||1);
 const o=document.createElement('div');o.className='vt-vs'+(tall?' tall':'');o.innerHTML=`<div class="vv-box" role="dialog" aria-modal="true" aria-label="Two moves compared">${C.map((c,k)=>`<figure class="vv-s s${k}"><canvas width="${Math.round(W_*dpr)}" height="${Math.round(H_*dpr)}" style="width:${W_}px;height:${H_}px"></canvas><figcaption><b>${esc(c.name)}</b><span class="vv-n">…</span></figcaption></figure>`).join('')}<div class="vv-c"><button class="vs-b" data-k="again">Again</button><button class="vs-b x" data-k="x">Close</button></div></div>`;document.body.append(o);
 const side=C.map((c,k)=>{const R=reel(g,Math.round(W_*dpr),Math.round(H_*dpr)),cn=$$('canvas',o)[k];return{c,R,q:R.q,x:cn.getContext('2d',{alpha:false}),key:'vs'+k,T:null}});let raf=0,dead=false,last=0;
 const start=()=>{for(const s of side){const{R,q,c}=s;Fz.use(s.key);R.shape(Math.round(W_*dpr),Math.round(H_*dpr));R.fresh();q.train=false;q.tr={total:0,hits:0,max:0,last:0,log:[],kinds:{}};q.S=D.start(c.cfg);while(q.S.t<c.from){D.demo.drive(q.S,c);D.step(q.S);for(const v of q.S.ev)reseat(q,v)}mark(q);R.clean();R.snap();s.T={d:0,n:0,big:0,blk:0,took:0};s.done=false;Fz.use('main')}last=performance.now()};
 const tick=now=>{if(dead)return;raf=requestAnimationFrame(tick);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
  side.forEach((s,k)=>{const{R,q,c,T}=s;Fz.use(s.key);const mute=S0.mute;S0.mute=k===1;q.t+=dt;if(q.hold>0)q.hold-=dt;else if(q.S.t<c.to){const sl=q.S.forced&&q.S.t-q.S.forced<40?.5:1;q.acc+=dt*sl;let z=0;while(q.acc>=D.DT&&z++<5){q.acc-=D.DT;mark(q);D.demo.drive(q.S,c);D.step(q.S);for(const v of q.S.ev){reseat(q,v);happen(q,v);if(v.e==='hit'&&v.i!==c.i&&(c.kind==='do'?v.cz===c.id:q.S.t>=c.at)){T.d+=v.d;T.n++;T.big=Math.max(T.big,v.d)}if(v.e==='hit'&&v.i===c.i&&q.S.forced){T.took+=v.d;if(v.own===c.id&&(v.blocked||v.soak))T.blk++}}}}else s.done=true;
   R.paint(dt);s.x.drawImage(R.c,0,0);S0.mute=mute;Fz.use('main');const n=$$('.vv-n',o)[k],txt=`${T.n} hit${T.n===1?'':'s'} · ${Math.round(T.d)} damage · biggest ${Math.round(T.big)}`+(T.blk?` · blocked ${T.blk}`:'')+(T.took?` · took ${Math.round(T.took)}`:'');if(n.textContent!==txt)n.textContent=txt});
  if(side.every(s=>s.done)&&!o.classList.contains('end')){o.classList.add('end');const a=side[0].T.d,b=side[1].T.d;$$('.vv-s',o).forEach((f,k)=>f.classList.toggle('more',(k?b:a)>(k?a:b)))}};
 const close=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);for(const s of side){Fz.use(s.key);Fz.clear()}Fz.use('main');o.remove();removeEventListener('keydown',key,true);now.textContent='Pick a move: the room starts over and shows it once.';g.root.classList.remove('shown');if(g.paused)pause(g)};
 const key=ev=>{if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();close()}};addEventListener('keydown',key,true);
 o.onclick=ev=>{const b=ev.target.closest('[data-k]');if(!b){if(ev.target===o)close();return}Snd.syn.btn();if(b.dataset.k==='x')close();else{o.classList.remove('end');start()}};
 start();raf=requestAnimationFrame(tick)}
/* the rush itself: fists everywhere, never in the same place twice */
function fury(g,x,f,X,Y,t){const i=f.i,o=g.S.F[i].o,S=g.S,C=S.clash,tx=C?C.x:o.x,ty=C?C.y:o.y,d=D.norm(tx-X,ty-Y),L=Math.max(1.1,Math.min(3.6,D.len(tx-X,ty-Y))),fi=A.fist(g.pl[i].s.id,g.look[i].fist),n=C?7:8,a=Math.atan2(d[1],d[0]),tick=Math.floor(t*32);
 for(let k=0;k<n;k++){const R=rng(tick*31+k*977+i*5)(),R2=rng(tick*17+k*313+i*9)(),R3=rng(tick*53+k*101+i*3)(),e=.35+R*.7,off=(R2-.5)*(C?2.1:2.4),px=X+d[0]*L*e-d[1]*off,py=Y+d[1]*L*e+d[0]*off;x.save();x.globalAlpha=.35+R3*.65;x.translate(px,py);x.rotate(a+(R2-.5)*.5);
  x.fillStyle=k%2?PAP:g.col[i].gl;x.globalAlpha*=.5;x.fillRect(-1.7-R*1.2,-.07,1.9+R*1.2,.14);x.globalAlpha=.5+R3*.5;if(d[0]<0)x.scale(1,-1);const s=.7+R3*.45;x.scale(s,s);x.drawImage(fi.c,-fi.ox,-fi.oy,fi.w,fi.h);x.restore()}}
function user(g,x,f,t,al,dt){const i=f.i,fig=g.uf[i],q=g.sq[i*2+1];if(!fig)return;spring(q,dt||.0001);let X=lerp(f.rx??f.x,f.x,al),Y=lerp(f.ry??f.y,f.y,al);
 if(g.enter)X+=(g.sides[f.i]?1:-1)*(1-g.enter)*9;if(f.stun>0&&!g.S.over)X+=r(-.04,.04);
 const v=D.len(f.vx,f.vy);if(dt&&v>9.5&&g.S.t%(g.still?9:3)===0)X_ghost(g,i,f);
 if(f.chill>0){x.globalAlpha=.5;x.fillStyle='#9fe6f2';x.beginPath();x.arc(X,Y,1,0,TAU);x.globalAlpha=.16;x.fill();x.globalAlpha=1}
 body(x,fig,X,Y-.06,f.face,q.x,{z:f.big,skin:worn(g,i,fig,false),a:f.inv>150?Math.max(0,.35+S_lull(g)*.65):1,flash:g.flash[i]>0&&Math.floor(t*40)%2===0});if(g.flash[i]>0)g.flash[i]-=dt;
 if(f.bound>0){x.lineWidth=.15;for(const[c,w]of[[K,.16],['#d8b06a',.09]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let k=-1;k<2;k++){x.moveTo(X-.62,Y+k*.36+.1);x.quadraticCurveTo(X,Y+k*.36+.34,X+.62,Y+k*.36-.05)}x.stroke()}}
 if(f.inv>6&&f.act?.n==='dodge'){x.globalAlpha=.25;body(x,fig,X-f.vx*.05,Y-f.vy*.05,f.face,0,{a:.25})}x.globalAlpha=1}
const X_ghost=(g,i,f)=>Fz.ghost(g.uf[i],f.x,f.y,f.face,.2,.32);
function extras(g,x,f,t,dt){const i=f.i,L=g.look[i];if(g.swing){g.swing[i]=Math.max(0,g.swing[i]-dt*6)}
 const X=f.sx,Y=f.sy-.2;if(f.guard>0&&g.rise[i]>.5&&!g.S.over){const a=f.act,k=Math.min(1,(a?a.t:6)/6);x.save();x.translate(f.x,f.y-.05);x.scale(f.face,1);x.globalAlpha=a&&a.len?Math.min(1,(a.len-a.t)/6+.15):1;(L.guard||slabs)(x,.7+.3*(1-Math.pow(1-k,3)),t,g.col[i],Math.max(0,g.flash[i])*2);x.restore()}if(g.rise[i]>.5)L.front?.(x,f,X,Y,t,{place:g.S.place.id,swing:g.swing?g.swing[i]:0});
 if(g.arm&&g.arm.i===i){const a=g.arm;a.t-=dt;if(a.t<=0)g.arm=null;else{const k=Math.min(1,(.2-a.t)*12),ex=X+(a.x-X)*k,ey=Y+(a.y-Y)*k;const ax=X+f.face*.5,mx=(X+ex)/2,my=(Y+ey)/2-(a.spike?0:.4),P=q=>[(1-q)*(1-q)*ax+2*q*(1-q)*mx+q*q*ex,(1-q)*(1-q)*Y+2*q*(1-q)*my+q*q*ey],up=[],dn=[];for(let j=0;j<=12;j++){const q=j/12,[px,py]=P(q),[nx,ny]=P(Math.min(1,q+.02)),[lx,ly]=P(Math.max(0,q-.02)),l=Math.hypot(nx-lx,ny-ly)||1,ww=.26-.13*Math.sin(q*Math.PI)+(q>.8?(q-.8)*.5:0);up.push([px-(ny-ly)/l*ww,py+(nx-lx)/l*ww]);dn.unshift([px+(ny-ly)/l*ww,py-(nx-lx)/l*ww])}A.poly2(x,[...up,...dn]);A.fs(x,'#c8623a',.1);A.poly2(x,[...up.slice(0,13),...up.map((q,j)=>[q[0]*.6+dn[12-j][0]*.4,q[1]*.6+dn[12-j][1]*.4]).reverse()]);x.fillStyle='#e8a070';x.fill();x.lineCap='round';for(let j=7;j<13;j++){x.strokeStyle='#f0e2c2';x.lineWidth=.1;x.beginPath();x.moveTo(...up[j]);x.lineTo(...dn[12-j]);x.stroke();x.strokeStyle=K;x.lineWidth=.025;x.stroke()}if(a.spike){const q=Math.atan2(ey-Y,ex-X);x.save();x.translate(ex,ey);x.rotate(q);A.poly2(x,[[-.5,-.34],[.9,0],[-.5,.34]]);x.lineWidth=.09;x.strokeStyle=K;x.lineJoin='round';x.stroke();x.fillStyle='#f4e6c8';x.fill();A.poly2(x,[[-.5,.02],[.9,0],[-.5,.34]]);x.fillStyle='#b4512d';x.fill();x.restore()}}}
 if(g.finger&&g.finger.i===i){const a=g.finger;a.t-=dt;if(a.t<=0)g.finger=null;else{const k=Math.min(1,(.3-a.t)*14),bk=a.t<.1?a.t/.1:1,ax=X+f.face*.5,ay=Y+.05,an=Math.atan2(a.y-ay,a.x-ax),L_=Math.hypot(a.x-ax,a.y-ay)*k*bk;x.save();x.translate(ax,ay);x.rotate(an);x.lineJoin='round';for(const o of[-.085,.085]){A.poly2(x,[[-.2,o-.1],[L_*.5,o-.075],[L_,o*.6-.03],[L_+.2,o*.4],[L_,o*.6+.04],[L_*.5,o+.075],[-.2,o+.1]]);A.fs(x,'#8f76de',.06);x.strokeStyle='#d8caff';x.lineWidth=.03;x.beginPath();x.moveTo(0,o-.03);x.lineTo(L_,o*.5-.01);x.stroke();for(const q of[.33,.66]){x.strokeStyle=K;x.lineWidth=.035;x.beginPath();x.moveTo(L_*q,o-.08);x.lineTo(L_*q+.05,o+.08);x.stroke()}}x.restore()}}
 if(g.combo[i]>0){g.comboT[i]-=dt;if(g.comboT[i]<=0)g.combo[i]=0}}
/* what most Stands put up when they guard: three slabs of their own colour on an arc */
function slabs(x,k,t,c,hit){for(let n=-1;n<2;n++){x.save();x.rotate(n*.62*k+Math.sin(t*5+n)*.03);x.translate(1.45+hit*.4+(n?0:.12),0);A.poly2(x,[[-.16,-.5],[.14,-.6],[.3,-.1],[.26,.44],[-.02,.6],[-.2,.36]]);A.fs(x,c.pl||PAP,.07);A.poly2(x,[[-.16,-.5],[.02,-.55],[.08,.5],[-.02,.6],[-.2,.36]]);x.fillStyle=c.gl;x.fill();x.strokeStyle=K;x.lineWidth=.035;x.beginPath();x.moveTo(.06,-.3);x.lineTo(.22,-.34);x.moveTo(.08,.05);x.lineTo(.25,.03);x.moveTo(.08,.34);x.lineTo(.2,.34);x.stroke();x.restore()}}
/* behind the fighters: the flood of an awakening, wind, light */
function backFx(g,x,t,dt){const fl=g.flood;if(fl){fl.t+=dt;const f=g.S.F[fl.i],k=Math.min(1,fl.t*3.5),on=f.awake>0&&!g.S.over,a=on?(fl.t<1.4?.92:.92-Math.min(.5,(fl.t-1.4)*.6)):0;fl.a=(fl.a||0)+(a-(fl.a||0))*Math.min(1,dt*(on?9:3));if(!on&&fl.a<.02){g.flood=null}else{x.save();x.globalAlpha=fl.a;const c=g.col[fl.i],X=f.sx,Y=f.sy,R=24*k;x.beginPath();x.arc(X,Y,R,0,TAU);x.clip();x.fillStyle=c.g;x.fillRect(-1,-1,W+2,H+2);x.fillStyle=c.f;x.globalAlpha=fl.a*.55;for(let i=0;i<18;i++){const q=i/18*TAU+t*.25;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(q)*26,Y+Math.sin(q)*26);x.lineTo(X+Math.cos(q+.17)*26,Y+Math.sin(q+.17)*26);x.fill()}x.restore();x.fillStyle=g.ink.floor;x.globalAlpha=fl.a*.9;x.fillRect(-1,H,W+2,1);x.globalAlpha=1}}
 for(const m of g.ambient)m(x,t,dt);
 if(g.gust){g.gust.t-=dt;if(g.gust.t<=0)g.gust=null;else{x.strokeStyle='rgba(253,244,225,.5)';x.lineCap='round';for(let i=0;i<16;i++){const p=((t*(.5+i%5*.13)+i*.37)%1.3)-.15,X=g.gust.d>0?p*W:W-p*W,Y=(i*1.37%1)*H*.95+.3;x.lineWidth=.03+i%3*.02;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X-g.gust.d*1,Y+Math.sin(i+t*4)*.15,X-g.gust.d*(1.6+i%3),Y);x.stroke()}}}}
function ambient(g){const R=rng(g.cfg.seed),N=g.vw<700?14:26,p=Array.from({length:N},()=>({x:R()*W,y:R()*H,s:.02+R()*.05,v:.1+R()*.35,k:R()*6}));const pl=g.S?g.S.place.id:g.cfg.place,PL=A.PLACE[pl];
 const col=PL.air||{wasteland:'rgba(255,198,110,.55)',workshop:'rgba(255,214,120,.5)',kitchen:'rgba(190,255,240,.35)'}[pl]||'rgba(255,255,255,.3)',up=PL.rise||pl==='kitchen';
 g.ambient=[(x,t)=>{x.fillStyle=col;for(const q of p){const X=(q.x+t*q.v*(pl==='wasteland'?1.6:.4))%W,Y=(q.y+Math.sin(t*.6+q.k)*.4+H-(up?t*q.v:0)%H)%H;x.fillRect(X,Y,q.s*1.8,q.s*1.8)}}];
 if(pl==='workshop')g.ambient.push((x,t)=>{/* a slow wheel and swaying chains */if(!g.wheel){const c=g.wheel=cv(300,300),y=c.getContext('2d');y.translate(150,150);y.scale(100,100);y.fillStyle='#08252f';y.beginPath();for(let i=0;i<32;i++){const a=i/32*TAU,q=(i>>1)%2?1.15:1.4;y.lineTo(Math.cos(a)*q,Math.sin(a)*q)}y.arc(0,0,.5,0,TAU,true);y.fill()}x.save();x.translate(17.1,4.6);x.rotate(t*.18);x.drawImage(g.wheel,-1.5,-1.5,3,3);x.restore();x.fillStyle='#08252f';for(const[a,l]of[[.9,2.2],[6.9,1.2],[12.6,1.5]])for(let q=0;q<l;q+=.28){const k=q/l;x.fillRect(a+Math.sin(t*.9+a)*.28*k*k-.05,q,.1,.19)}});
 if(pl==='kitchen')g.ambient.push((x,t)=>{for(let i=0;i<4;i++){const k=(t*.22+i*.25)%1,X=g.S?.flame?g.S.flame.x+Math.sin(t+i*2)*.3:4;x.globalAlpha=(1-k)*.14;x.fillStyle='#fff';x.beginPath();x.arc(X,6.4-k*4.6,.3+k*.8,0,TAU);x.fill()}x.globalAlpha=1});
 if(pl==='wasteland')g.ambient.push((x,t)=>{x.strokeStyle='#1c1148';x.lineWidth=.045;for(let i=0;i<3;i++){const X=((t*.25+i*5.3)%22)-2,Y=1.4+i*.6+Math.sin(t+i)*.15,w=.16+.05*Math.sin(t*5+i);x.beginPath();x.moveTo(X-.3,Y-w);x.quadraticCurveTo(X-.1,Y-w,X,Y);x.quadraticCurveTo(X+.1,Y-w,X+.3,Y-w);x.stroke()}})}
function fire(g,x,t,dt){const f=g.S.flame,n=f.h>1.2?5:1;if(dt)for(let i=0;i<n;i++)if(Math.random()<.8)Fz.flame(f.x,f.y,f.w*.42);
 if(!g.fire)g.fire=Array.from({length:8},(_,n)=>{const c=cv(160,200),y=c.getContext('2d'),T=n*.78;for(const[col,w,h]of[['#e0218a',1,1],['#ff5a1a',.86,.92],['#ffc21a',.6,.75],['#fff3b0',.3,.5]]){y.fillStyle=col;y.beginPath();y.moveTo(80-80*w,200);const N=7;for(let i=0;i<=N;i++){const k=i/N,top=190*h*(.55+.45*Math.sin(i*2.4+T*(1+i%2)+w*3))*(1-Math.abs(k-.5)*1.1)+8;y.lineTo(80-80*w+160*w*k,200-top);if(i<N)y.lineTo(80-80*w+160*w*(k+.5/N),200-top*.35)}y.lineTo(80+80*w,200);y.fill()}return c});x.drawImage(g.fire[Math.floor(t*14)%8],f.x-f.w/2,f.y-f.h+.05,f.w,f.h);
 if(f.h>1.5){x.save();x.globalCompositeOperation='screen';const q=x.createRadialGradient(f.x,f.y-1,.3,f.x,f.y-1,5);q.addColorStop(0,'rgba(255,120,30,.4)');q.addColorStop(1,'rgba(255,120,30,0)');x.fillStyle=q;x.fillRect(f.x-5,f.y-6,10,9);x.restore()}}
function frontFx(g,x,t,dt){const bm=g.beam;if(bm){bm.t-=dt;if(bm.t<=0)g.beam=null;else{x.globalAlpha=Math.min(1,bm.t*5);const dx=bm.x2-bm.x,dy=bm.y2-bm.y,l=Math.hypot(dx,dy)||1,k=1-bm.t/.6;for(const sd of[-1,1]){const cxx=(bm.x+bm.x2)/2-dy/l*sd*(.5+l*.16),cyy=(bm.y+bm.y2)/2+dx/l*sd*(.5+l*.16);for(const[c,w]of[[K,.24],[sd>0?bm.c:'#fdf4e1',.14]]){x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(bm.x,bm.y);x.quadraticCurveTo(cxx,cyy,bm.x2,bm.y2);x.stroke()}
  for(let j=0;j<4;j++){let q=(k*1.6+j*.25)%1;if(sd<0)q=1-q;const px=(1-q)*(1-q)*bm.x+2*q*(1-q)*cxx+q*q*bm.x2,py=(1-q)*(1-q)*bm.y+2*q*(1-q)*cyy+q*q*bm.y2;x.save();x.translate(px,py);x.rotate(Math.atan2(dy,dx)+(sd<0?Math.PI:0));A.poly2(x,[[-.2,-.22],[.3,0],[-.2,.22],[-.06,0]]);A.fs(x,sd>0?bm.c:'#fdf4e1',.05);x.restore()}}x.globalAlpha=1}}
 const l=g.lash;if(l){l.t-=dt;if(l.t<=0)g.lash=null;else{const k=Math.min(1,(.25-l.t)*9);for(const[c,w]of[[K,.17],['#d8b06a',.09]]){x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(l.x,l.y);x.quadraticCurveTo((l.x+l.tx)/2,(l.y+l.ty)/2-1.2*(1-k),l.x+(l.tx-l.x)*k,l.y+(l.ty-l.y)*k);x.stroke()}}}
 for(const f of g.S.U){const n=g.combo[f.i];if(n>5&&g.phase==='fight'){const o=f.o,s=Math.min(1.25,.62+n*.012),k=Math.min(1,g.comboT[f.i]*2);x.save();x.globalAlpha=k;x.translate(Math.max(1.6,Math.min(W-1.6,o.x)),Math.max(.9,o.y-1.9));x.rotate(-.08);const D_=Fz.digits(g.col[f.i].gl),put=(str,z,Y,D2)=>{const dw=z*.37;[...str].forEach((d,j)=>x.drawImage(D2[+d],(j-str.length/2)*dw,Y,z*.571,z))};put(String(Math.round(g.dsum[f.i])),s,-s*.95,D_);put(String(n),s*.5,-s*1.4,Fz.digits(PAP));{const q=Fz.tag('HITS',PAP),z=s*.34;x.drawImage(q,String(n).length*s*.5*.185+.08,-s*1.36,z*q.width/q.height,z)}x.restore()}}}
/* sudden death: the borders of the panel walk inward */
function walls(g,x,t){const S=g.S;if(!S.sudden&&!(S.L>.05)||S.L<=(S.l0||0)+.02)return;for(const s of[0,1]){const e=s?S.R:S.L,w=s?W+.3-e:e+.3;if(w<.32)continue;x.save();x.translate(s?W+.3:-.3,0);x.scale(s?-1:1,1);x.fillStyle=PAP;x.beginPath();x.moveTo(0,-1);for(let i=0;i<=12;i++)x.lineTo(w+(i%2?.14:0)-.02,-.3+i*(H+1)/12);x.lineTo(0,H+1);x.fill();x.lineWidth=.14;x.strokeStyle=K;x.stroke();x.fillStyle=K;for(let j=0;j<40;j++)for(let i=0;i<w/.24;i++){const q=.1*(1-i*.24/w);if(q>.02){x.beginPath();x.arc(i*.24+(j&1?.12:0),j*.24-.2,q,0,TAU);x.fill()}}x.restore();
  if(w>1.1){x.save();x.globalAlpha=.9;for(let i=0;i<4;i++){const c=Fz.kc['ゴ'+PAP];if(c)x.drawImage(c,(s?e+.1:.05)+r(-.02,.02),.4+i*2+r(-.02,.02),Math.min(1.1,w),1.1)}x.restore()}}}

/* ---------- the numbers on top ---------- */
globalThis.DuelCap=(x,s,X,Y,col='#fdf4e1',z=13)=>{x.font='400 '+z+'px "League Gothic","Noto Sans CJK JP","Arial Narrow",sans-serif';x.letterSpacing='1px';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=4;x.strokeStyle=K;x.strokeText(s,X,Y);x.fillStyle=col;x.fillText(s,X,Y);x.letterSpacing='0px'};
function hud(g){const S=g.S;S.F.forEach((f,i)=>{const p=f.out?0:seen(f)/f.maxhp,h=g.hp=g.hp||zero(g.N,1);if(Math.abs(h[i]-p)>.0008){const was=h[i],el=$$('.vs-side')[i],bar=$('.vs-bar',el);$('.vhp',bar).style.transform=`translateX(${(g.sides[i]?-1:1)*(1-p)*100}%)`;bar.setAttribute('aria-valuenow',Math.round(p*100));el.classList.toggle('low',p<.3);
   if(was-p>.018&&!g.calm){const b=$('.vtear',bar).cloneNode();b.style.cssText=`display:block;${g.sides[i]?'right':'left'}:${p*100}%;width:${(was-p)*100}%`;b.className='vtear off';bar.append(b);setTimeout(()=>b.remove(),900)}h[i]=p;clearTimeout(g['lag'+i]);g['lag'+i]=setTimeout(()=>{const l=$('.vlag',bar);if(l)l.style.transform=`translateX(${(g.sides[i]?-1:1)*(1-g.hp[i])*100}%)`},360)}});
 if(S.t%4===0||!g.en){const N=g.en=g.en||$$('.vs-en').map((e,i)=>({i:$('i',e),b:$('b',e),e,h:$('.vs-hn',$$('.vs-side')[i])}));S.F.forEach((f,i)=>{const q=N[i],v=Math.max(0,Math.round(f.energy)),hp=Math.ceil(seen(f));if(q.v!==v){q.v=v;q.i.style.transform=`scaleX(${v/100})`;q.b.textContent=v;q.e.classList.toggle('dry',v<12)}if(q.hp!==hp){q.hp=hp;q.h.textContent=hp+' / '+f.maxhp}})}
 /* the narrator steps back when somebody is standing in the words */
 if(S.t%6===0){const n=$('.vs-nar p');if(n){const b=n.getBoundingClientRect(),in_=S.U.some(f=>{const p=toScr(g,f.x,f.y),X=p.x/g.d,Y=p.y/g.d,m=g.cam.s*1.1;return X>b.left-m&&X<b.right+m&&Y>b.top-m});n.style.opacity=in_?.3:''}}
 if(S.t%5===0||!g.ic){g.ic=g.ic||$$('.vs-ic').map(c=>c.getContext('2d',{willReadFrequently:true}));g.ic.forEach((x,i)=>{x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,220,56);x.save();if(i){/* keep the things readable, only their order mirrors */}g.look[i].hud?.(x,S.F[i],220,56,g.t);x.restore()})}
 if(g.mode&&S.t%6===0)modeHud(g);const st=S.stop&&S.stop.n>108?Math.ceil(S.stop.t/60):0,left=st?'s'+st:g.ffa?(S.m.said?-1:Math.max(0,Math.ceil((S.m.shut-(S.t-S.t0))/60))):S.sudden?-1:Math.max(0,Math.ceil((D.SUD-(S.t-S.t0))/60)),m=$('.vs-mid b');if(g.left!==left){g.left=left;m.textContent=st||(g.train?'練':g.ffa&&left===-1?'圏':S.sudden?'刻':left);if(st)S0.clock(W/2,st);m.classList.toggle('st',!!st);g.root.classList.toggle('sudden',!!(S.sudden||g.ffa&&S.m.said)&&!g.train);if(!g.train&&left<=5&&left>0&&!S.over)S0.tick(W/2)}}

/* ---------- the opening ---------- */
async function opening(g){const o=$('.vs-open'),pl=g.place,wait=ms=>new Promise(k=>{g.go=k;later(g,ms,k)});let skipped=false;g.phase='open';annStart(g);if(g.wide>1)roamStart(g);g.enter=.0001;g.rise=zero(g.N);g.skip=()=>{skipped=true;g.go?.()};
 const step=async(ms,f)=>{if(skipped||g.dead)return;f();await wait(ms)};
 const eyes=(i)=>{const c=cv(900,210),x=c.getContext('2d'),q=g.col[i];x.fillStyle=q.f;x.fillRect(0,0,900,210);x.fillStyle=q.g;for(let k=0;k<26;k++){x.fillRect(0,k*9,900*(.2+Math.random()*.8),2+Math.random()*4)}const draw_=f=>{x.save();x.translate(g.sides[i]?40:-40,-4);head(x,f,uface(g.pl[i]).face,900,210,!!g.sides[i],bare(g.pl[i].u)?1.1:1.55);x.restore()};draw_(g.uf[i]);ufig(g.pl[i],270,g.alt[i]).then(f=>f&&draw_(f));return c};
 if(g.calm)skipped=true;
 g.open={x:W/2,y:H/2+.1,z:1.06};
 await step(1250,()=>{o.className='vs-open on place';o.innerHTML=`<div class="vs-place"><i>${pl.jp}</i><b>${pl.name}</b><p>${pl.line}</p>${pl.home&&g.pl.some(p=>p.s.id===pl.home)?`<em>${esc(getS(pl.home).name)} is at home</em>`:''}</div>`;S0.count(W/2,0);Snd.syn.whoosh(1)});
 await step(620,()=>{o.className='vs-open';o.innerHTML='';const t0=performance.now();(function f(){if(g.dead||!g.enter)return;const k=Math.min(1,(performance.now()-t0)/480);g.enter=Math.max(.0001,1-Math.pow(1-k,3));if(k<1)requestAnimationFrame(f);else g.enter=0})();Snd.syn.whoosh(-1);later(g,430,()=>{S0.slam(3,.4);S0.slam(15,.4);quake(g,.16);for(const f of g.S.F)Fz.dust(f.x,f.y+.9,8)})});
 await step(1250,()=>{o.className='vs-open on eyes';o.innerHTML='<div class="vs-eyes e0"></div><div class="vs-eyes e1"></div>';$$('.vs-eyes',o).forEach((e,i)=>e.append(eyes(g.L2[i])));Snd.play('menace2',{g:.6});S0.count(W/2,0)});
 {const a=g.L2[0],b=g.L2[1],P=g.pl[a],Q=g.pl[b],A1=introOf(P,Q,g.cfg.seed),B1=introOf(Q,P,g.cfg.seed>>3);if(!g.train&&(A1||B1))await step(700+Math.min(2300,900+((A1||'').length+(B1||'').length)*26),()=>{o.className='vs-open on lines';o.innerHTML='';if(A1)o.append(bubble(g,a,A1,'intro'));if(B1)later(g,A1?620:0,()=>{if(o.classList.contains('lines')){o.append(bubble(g,b,B1,'intro'));Snd.syn.paper()}});Snd.syn.paper()})}
 g.enter=0;
 await step(1150,()=>{o.className='vs-open';o.innerHTML='';g.open={x:W/2,y:H/2,z:1.12};const t0=performance.now();(function f(){if(g.dead||g.phase!=='open')return;const k=Math.min(1,(performance.now()-t0)/620);g.rise.fill(k);if(Math.random()<.3)for(const q of g.S.F){Fz.kana(q.sx+r(-1,1),q.sy+r(-1,1),'ゴ',r(.5,.9),g.col[q.i].gl,{life:1.1});Fz.ring(q.sx,q.sy,1.6,g.col[q.i].gl,.06,.4)}if(k<1)requestAnimationFrame(f)})();Snd.play('summon',{g:.8});ids(g).filter(i=>isLegend(g.pl[i])).slice(0,2).forEach((i,k)=>later(g,260+k*900,()=>vox(g,i,'summon')));later(g,320,()=>Snd.pluck(g.pl[0].s,0));later(g,620,()=>Snd.pluck(g.pl[g.L2[1]].s,2))});
 await step(1150,()=>{annIntro(g);o.className='vs-open on names';o.innerHTML=[0,1].map(s=>{const i=g.L2[s],T=ids(g).filter(k=>g.sides[k]===s),bs=T.every(k=>g.pl[k].s.beast);return`<div class="vs-name n${s}" style="--g:${g.col[i].g};--gl:${g.col[i].gl};--on:${onColor(g.col[i].gl)}"><b class="face-${g.pl[i].s.look.face}" data-fit><span><span class="ln">${letters(bs?'The Unfiled':T.length>1?T.map(k=>showName(g.pl[k].s)).join(' + '):showName(g.pl[i].s))}</span></span></b><span>${esc(bs?`${g.team[s].length} of them`:T.length>1?T.map(k=>g.pl[k].u.name).join(' and '):g.pl[i].u.name)}</span></div>`}).join('');fitAll(o);Snd.motif(g.pl[0].s);S0.slam(W/2,.5);quake(g,.2)});
 await step(760,()=>{o.className='vs-open on kanji';o.innerHTML='<div class="vs-kan"><b>決</b><b>闘</b></div>';S0.count(W/2,1);S0.fin(W/2);Fz.flash(1);quake(g,.35)});
 if(g.dead)return;g.skip=null;o.className='vs-open';o.innerHTML='';g.enter=0;g.open=null;g.rise=zero(g.N,1);g.phase='fight';if(g.ann)later(g,Math.max(0,Math.min(900,g.ann.busy-performance.now())),()=>ann(g,'fight',{force:true}));if(!g.train){Snd.scene('fight',{top:true,in:.03,out:.09});Snd.mood('full',.12);later(g,9000,()=>Snd.prepare('end'))}g.acc=0;g.last=performance.now();g.root.classList.add('live');Fz.lines(g.c.width/2,g.c.height/2,50,.4,K);const l0=ids(g).find(i=>isLegend(g.pl[i]));if(l0!==undefined)vox(g,l0,'near')}

/* ---------- the end ---------- */
function finish(g){if(g.phase!=='fight')return;g.phase='over';const S=g.S,ov=S.over;g.paused=false;g.slow=.16;g.slowT=99;g.root.classList.add('over');$('.vs-call').replaceChildren();
 const kq=quietEnd(g);if(kq){g.kqEnd=true;Snd.mood('full',.05);Snd.scene('kirakill',{top:true,in:.006,out:.02})}
 else if(!g.train){Snd.mood('ko',.12);Snd.drag(.55,1500);later(g,2150,()=>{Snd.scene('end',{top:true,in:.5,out:.4});Snd.mood('full',.7)})}
 $('.vs-cut',g.root)?.remove();const x=ov.x??W/2,y=ov.y??H/2;punchIn(g,x,y,1.5,2.4);if(ov.by!=='time'){S0.ko(x);Fz.star(x,y,2.5,PAP,{life:.32,col2:'#ffe14a'});Fz.ring(x,y,7,PAP,.6,1);Fz.ring(x,y,5,g.col[ov.win<0?0:lead(g,ov.win)].gl,.4,.9);Fz.kana(x,y-1.4,'ドッゴォォン',1.5,'#ffe14a',{life:1.6,shake:.03});Fz.flash(2);quake(g,.9);frz(g,340);buzz([60,40,140]);if(!kq)Snd.duck(.25,2.6);const p=toScr(g,x,y);Fz.lines(p.x,p.y,110,1.1,K)}else{S0.rumble();banner(g,'Time','刻')}
 const tbc=SET.tbc&&!g.train&&!g.clip&&!kq&&ov.by!=='time'&&!g.calm&&G===g;if(tbc){g.tbcAt=performance.now();later(g,480,()=>tbcFreeze(g))}annEnd(g);
 {const wi=ov.win>=0?lead(g,ov.win):-1;if(wi>=0&&isLegend(g.pl[wi]))later(g,1300,()=>vox(g,wi,'won'))}const lw=lastWords(g);later(g,1500,()=>{g.slow=.5});later(g,3000+lw+(tbc?2900:0),()=>ending(g))}
/* the whole frame stops, goes old and brown, and the arrow comes in */
function tbcFreeze(g){if(g.dead||g.phase!=='over')return;g.hold=Math.max(g.hold,2.75);g.tbc=true;g.root.classList.add('tbc');Snd.play('freeze',{g:.7});Snd.duck(.3,2.6);const a=document.createElement('div');a.className='vs-tbc';a.innerHTML=TBC_ARROW;g.root.append(a);
 later(g,2700,()=>{g.tbc=false;g.root.classList.remove('tbc');a.classList.add('off');setTimeout(()=>a.remove(),400)})}
const sumOf=(g,s,k)=>g.stat.reduce((a,q,n)=>a+(g.sides[n]===s?q[k]:0),0);
function ending(g){if(g.dead)return;g.phase='end';cancelAnimationFrame(g.raf);const S=g.S,ov=S.over,w=ov.win,dbl=w<0,i=dbl?0:lead(g,w),p=g.pl[i],c=g.col[i];const M=g.M=best(g);
 const next=(sw,pl)=>mlink(g.cfg.mode,sw?g.team[1]:g.team[0],sw?g.team[0]:g.team[1],pl,Math.floor(Math.random()*4294967295)),one=g.mode&&/^(gauntlet|colossus|legend)$/.test(g.mode.id),cup=cupState(g,w),rd=g.cfg.road?roadState(g,w):null;const sec=Math.round(ov.t/60);
 const called=pledge.get(),right=called!==null&&!dbl&&called===w;if(called!==null&&!dbl)pledge.done(right);
 const e=document.createElement('div');e.className='vs-end'+(dbl?' dbl':'');e.style.cssText=`--g:${c.g};--f:${c.f};--gl:${c.gl};--gk:${onColor(c.gl)};--fk:${onColor(c.f)}`;
 e.innerHTML=`<div class="ve-win"><canvas class="ve-bg"></canvas><canvas class="ve-fig" width="1100" height="1000"></canvas><span class="ve-jp" aria-hidden="true">${dbl?'相打ち':'勝利'}</span>
  <div class="ve-t"><p class="ve-k">${dbl?'Neither is standing':g.mode?modeEnd(g,w):ov.by==='time'?'Decided by what was left':'The winner'}</p><h1 class="face-${p.s.look.face}" data-fit style="--max:170;--hmax:190"><span><span class="ln">${letters(dbl?'Double KO':showName(p.s))}</span></span></h1><p class="ve-u">${dbl?esc(g.pl[0].s.name)+' and '+esc(g.pl[1].s.name):esc(p.u.name)}</p>${called===null||dbl?'':`<p class="ve-call ${right?'yes':''}">${right?'You called it.':'You called the other one.'} <b>${pledge.score()}</b></p>`}</div></div>
 <div class="ve-pan n${M.length}">${M.map((m,k)=>`<button type="button" class="ve-p p${k} k-${m.type}" data-m="${k}" style="--i:${k};--c:${m.by>=0?g.col[m.by].gl:'var(--gold)'}"><canvas width="720" height="480"></canvas><span class="ve-no">${k+1}</span><span class="ve-play" aria-hidden="true"><svg viewBox="0 0 60 60"><path d="M16 8L52 30L16 52Z"/></svg></span><span class="ve-cap"><b>${esc(m.title)}</b><i>${esc(m.line)}</i></span></button>`).join('')}</div>
 <div class="ve-foot">${g.ffa?'':course(g,M)}<dl>${[['Time',Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')],['Blows landed',[0,1].map(s=>sumOf(g,s,'hits')).join(' : ')],['Hardest blow',[0,1].map(s=>Math.round(Math.max(0,...g.stat.filter((_,k)=>g.sides[k]===s).map(q=>q.max)))).join(' : ')],['Clashes won',[0,1].map(s=>sumOf(g,s,'clash')).join(' : ')]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 <div class="ve-b">${g.play?padEnd(g):''}${(()=>{try{const b=JSON.parse(sessionStorage.getItem('story-back')||'{}');return b.h&&Date.now()-b.at<36e5?`<a class="slab big" href="#${esc(b.h)}">Back to the story</a>`:''}catch{return''}})()}${g.play?'':rd?`<button class="slab big" id="vagain">${rd.state==='over'?'The road ends here':rd.state==='won'?'The end of the road':'Back to the road'}</button>`:cup?`<a class="slab big" id="vagain" href="#duel/cup">Back to the bracket</a>`:`<a class="slab big" id="vagain" href="#${next(0,g.cfg.place)}">Rematch</a>${one?'':`<a class="slab plain" href="#${next(1,g.cfg.place)}">Swap sides</a>`}<a class="slab plain" href="#${next(0,pickOf(D.open().filter(k=>k!==g.cfg.place)))}">Another place</a>`}${rd||g.play?'':'<button class="slab plain" id="vcopy">Copy this fight</button>'}<button class="slab plain" id="vmanga">Manga page</button><a class="slab plain" href="#duel">${g.play?'Back':'New duel'}</a></div></div>`;
 g.root.append(e);g.root.classList.add('ended');document.body.classList.remove('vsing');document.body.classList.add('vsdone');
 e.addEventListener('click',q=>{const b=q.target.closest('[data-m]');if(b)clip(g,M,+b.dataset.m)});e.addEventListener('pointerover',q=>{const b=q.target.closest('[data-m]');$$('.ve-p',e).forEach(z=>z.classList.toggle('lit',!!b&&z.dataset.m===b.dataset.m));$$('.ve-course button',e).forEach(z=>z.classList.toggle('on',!!b&&z.dataset.m===b.dataset.m))});
 setTimeout(()=>{if(!g.dead)stills(g,M,k=>{const p=$(`.ve-p.p${k}`,e);return p?[p.clientWidth,p.clientHeight]:[600,400]},(k,c)=>{const p=$(`.ve-p.p${k}`,e);if(p){const q=$('canvas',p);q.width=c.width;q.height=c.height;q.getContext('2d').drawImage(c,0,0);p.classList.add('in')}})},still()?0:700);
 const bg=$('.ve-bg',e);bg.width=bg.clientWidth||900;bg.height=bg.clientHeight||600;Ground.over(bg,[c.g,c.f,c.gl,PAP],10,null);
 const fc=$('.ve-fig',e),x=fc.getContext('2d');if(dbl){for(const j of[0,1]){if(!g.sf[g.L2[j]]||many(g))continue;x.save();x.translate(j?800:320,560);x.scale(j?-200:200,200);x.drawImage(g.sf[j].c,-g.sf[j].w/2*g.sf[j].faces*(j?1:1),-g.sf[j].h/2,g.sf[j].w,g.sf[j].h);x.restore()}}
 Promise.all([sfig(p,270,g.alt[i]),ufig(p,270,g.alt[i])]).then(([s,u])=>{if(!s||!u||dbl||!fc.isConnected)return;const k=980/(s.h+.2);x.save();x.translate(640,1000-s.h*k*.5);x.scale(s.faces*k,k);x.drawImage(s.c,-s.w/2,-s.h/2,s.w,s.h);x.restore();const q=600/u.h;x.save();x.translate(900,1000-u.h*q*.5);x.scale(u.faces*q,q);x.drawImage(u.c,-u.w/2,-u.h/2,u.w,u.h);x.restore()});
 fitAll(e);recordFight(g);loopBar(g,e);$('#vmanga',e).onclick=q=>mangaPage(g,M,q.currentTarget);if(rd)$('#vagain',e).onclick=()=>road();if($('#vcopy',e))$('#vcopy',e).onclick=async()=>{const l=location.href;try{await navigator.clipboard.writeText(l);toast('Link copied. It replays this exact fight.')}catch{prompt('Copy this link',l)}};
 S0.slam(W/2,.8);if(!dbl){Snd.motif(p.s);setTimeout(()=>{if(!g.dead)FX.burst({x:innerWidth*.35,y:innerHeight*.4},34,900)},200);if(right)FX.rain(60)}$('#vagain,#olre',e)?.focus({preventScroll:true})}
/* who do you think? kept on this device only */
const pledge={v:null,get(){return this.v},set(v){this.v=v},done(ok){try{const o=JSON.parse(localStorage.getItem('stand-calls')||'{"r":0,"n":0}');o.n++;if(ok)o.r++;localStorage.setItem('stand-calls',JSON.stringify(o));this.o=o}catch{}this.v=null},score(){const o=this.o||{r:0,n:0};return`${o.r} of ${o.n}`}};
/*REEL*/
/*PICK*/
/* for the studio: the same thing, drawn the same way */
async function framePreview(c,X,pl){const user=X.kind==='user',S_=user?find(X.stand)||all()[0]:X,p={s:user?S_:X,u:user?X:(usersOf(X.id)[0]||standIn(X))},col=tone2(p),x=c.getContext('2d'),f=await(user?ufig:sfig)(p,210);if(!f)return;own(f,X);const fc=user?uface(p).face:LOOK(X.id).face,back=(w,h)=>{c.width=w;c.height=h;x.fillStyle=col.f;x.fillRect(0,0,w,h);x.fillStyle=col.g;A.poly2(x,[[0,h],[0,h*.45],[w,h*.15],[w,h]]);x.fill()};
 if(pl==='fight'){back(900,700);x.save();x.translate(450,350);const s=150;x.scale(f.faces*s,s);x.drawImage(f.c,-f.w/2,-f.h/2,f.w,f.h);x.restore()}
 else if(pl==='cutin'){back(900,210);x.save();x.translate(-40,-4);head(x,f,fc,900,210,false,user?1.55:1.15,'cutin');x.restore()}
 else{const z=pl==='hud'?132:150;back(z*3,z*3);x.save();x.scale(3,3);if(pl==='hud'){x.translate(user?36:-16,user?34:-8);head(x,f,fc,z,z,false,user?.8:1.15,'hud')}else head(x,f,fc,z,z,false,1,'icon');x.restore()}}
/* a place by itself, for the story: painted, and alive if it should be */
function sceneDraw(x,id,w,h,{zoom=1,px=.5,t=0,alive=true,st=null}={}){const q=A.PLACE[id];if(!q)return;const s=Math.max(w/18,h/8.7)*zoom,vw=w/s,vh=h/s,ox=(18-vw)*px,oy=8.7-vh-(zoom>1?(8.7-vh)*.18:0);x.save();x.scale(s,s);x.translate(-ox,-oy);x.drawImage(A.backdrop(id,Math.max(24,Math.min(96,Math.ceil(s/12)*12)),H),A.X0,A.Y0,A.PW,A.PH);if(alive&&st){try{q.live?.(x,t,st,{})}catch{}try{q.fore?.(x,t,st,{})}catch{}}x.restore()}
const homeOf=id=>Object.values(D.places).find(p=>p.home===id)||null;
return{sceneDraw,legends,homeOf,places:()=>D.places,postcard:(id,w,h)=>A.postcard(id,w,h,H),backdrop:(id,ppm)=>A.backdrop(id,ppm,H),inkOf:id=>A.PLACE[id],at(id){ch.pl=id},requiemOf,framePreview,facing:x=>frs(x).faces||(x.kind==='user'?USERFACE[x.id]?.faces:LOOK(x.id).faces)||1,cutOf:x=>Math.round(((x.kind==='user'?USERFACE[x.id]?.cut:LOOK(x.id).cut)??{half:.17,bust:.05,mass:0}[anatomyNow(x.art)?.kind]??.38)*100),/* for other pages */face(s,x,z){sfig({s}).then(f=>f&&x.canvas.isConnected&&head(x,f,LOOK(s.id).face,z,z,false,1,'icon'))},relink(r){const a=pair(r.a,r.au),b=pair(r.b,r.bu);return a&&b&&D.places[r.pl]?link(a,b,r.pl,parseInt(r.seed,36)):''},fight,stop,route,pledge,link,mlink,ready,LOOK,get g(){return G},_frame(n){const g=G;Fz.clear();g.hold=0;g.shake=0;g.focus=null;g.combo.fill(0);for(let k=0;k<n;k++){if(k===n-8)Fz.clear();advance(g)}g.hold=0;g.acc=0}}
})();
