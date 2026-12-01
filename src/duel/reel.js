/* ---------- what is worth remembering: read from everything that happened ---------- */
const HITW={punch:'a punch',barrage:'a barrage',finish:'the last blow of a rush',clash:'the blow that won the clash',medium:'a heavy fist',hammer:'a hammer fist',spike:'a spike',longarm:'a long arm',release:'a ground strike',weapon:'a creation',object:'a thrown thing',place:'the room',slam:'a wall',ownfist:'their own fist',orb:'a sphere',surface:'a changed wall',burn:'the fire',body:'a collision',pressure:'the closing walls'};
const hitw=h=>h.kind==='weapon'&&h.obj?an(h.obj):(h.kind==='object'||h.kind==='place')&&h.obj&&WORDS[h.obj]!==undefined?'a '+word(h.obj):(h.kind==='object'||h.kind==='place')&&h.obj?(/^[aeiou]/.test(h.obj)?'an ':'a ')+word(h.obj):HITW[h.kind]||'a blow';
function note(g,e){const R=g.rec=g.rec||{h:[],e:[],s:[]};if(e.e==='hit'){if(e.d>=.5&&e.kind!=='pressure')R.h.push({t:e.t,i:e.i,by:e.by,k:e.kind,kind:e.kind,obj:e.obj,d:e.d,hp:e.hp,x:e.x,y:e.y,crit:e.crit})}
 else if(/^(clash|clashEnd|awaken|evolve|release|exchange|bound|boom|refract|mini|jaws|twang|patch|pincer|dodge|overload|break free|made)$/.test(e.e))R.e.push({...e,n:e.n,k:e.e})}
function sample(g){const S=g.S;if(S.t%6)return;const R=g.rec=g.rec||{h:[],e:[],s:[]};R.s.push([S.t,Math.max(0,S.F[0].hp/S.F[0].maxhp),Math.max(0,S.F[1].hp/S.F[1].maxhp),S.F[0].energy,S.F[1].energy])}
function best(g){const R=g.rec||{h:[],e:[],s:[]},S=g.S,ov=S.over,w=ov.win,M=[],mx=S.F.map(f=>f.maxhp),H=R.h.filter(h=>h.t<=ov.t),mine=H.filter(h=>h.by>=0&&h.by!==h.i),at=t=>R.s[Math.max(0,Math.min(R.s.length-1,Math.floor(t/6)-1))]||[0,1,1,60,60],add=(t,t0,t1,title,line,score,type,by,hit)=>M.push({t,t0,t1,title,line,score,type,by,x:hit?.x,y:hit?.y});
 const sum=(by,a,b)=>mine.reduce((s,h)=>h.by===by&&h.t>=a&&h.t<=b?s+h.d:s,0),nm=i=>g.pl[i].s.name,pc=v=>Math.max(1,Math.round(v*100))+'%',top=(by,a,b)=>mine.filter(h=>h.by===by&&h.t>=a&&h.t<=b).reduce((p,h)=>!p||h.d>p.d?h:p,null);
 /* the hardest single blow */
 const hard=mine.reduce((p,h)=>h.t<ov.t-20&&(!p||h.d>p.d)?h:p,null);if(hard&&hard.d>45)add(hard.t,hard.t-95,hard.t+80,'The hardest blow',`${n0(hard.d)} from ${hitw(hard)}`,58+hard.d*.35,'hard',hard.by,hard);
 for(const by of[0,1]){const o=1-by,L=mine.filter(h=>h.by===by);
  /* a great deal of damage in very little time */
  let b=null;for(const h of L){const v=sum(by,h.t-150,h.t);if(!b||v>b.v)b={v,h}}if(b&&b.v>mx[o]*.17)add(b.h.t,b.h.t-170,b.h.t+60,'All at once',`${n0(b.v)} damage in two and a half seconds`,46+b.v/mx[o]*230,'burst',by,top(by,b.h.t-150,b.h.t));
  /* almost nothing left to do it with */
  let em=null;for(const h of L){const s=at(h.t-100);if(s[3+by]<17&&s[3+o]>48){const v=sum(by,h.t-100,h.t);if(v>55&&(!em||v>em.v))em={v,h,s}}}if(em)add(em.h.t,em.h.t-125,em.h.t+70,'On empty',`${n0(em.s[3+by])} energy against ${n0(em.s[3+o])}, and still ${n0(em.v)} damage`,78+em.v*.3,'empty',by,top(by,em.h.t-100,em.h.t));
  /* many different things in a row, with no answer */
  let run=[],bc=null;const shut=()=>{const k=[...new Set(run.map(h=>h.k==='weapon'?h.obj:h.k==='object'?h.obj:h.k==='finish'?'barrage':h.k))],v=run.reduce((s,h)=>s+h.d,0);if(run.length&&k.length>=3&&k.filter(q=>q!=='barrage'&&q!=='slam').length>1&&v>mx[o]*.1&&(!bc||k.length*30+v*.4>bc.s))bc={s:k.length*30+v*.4,k,v,a:run[0],z:run[run.length-1],l:[...run]};run=[]};
  for(const h of H){if(h.i===by&&h.by===o&&h.d>9)shut();else if(h.by===by&&h.i===o){if(run.length&&h.t-run[run.length-1].t>62)shut();run.push(h)}}shut();
  if(bc){const seen=new Set(),l=[];for(const h of bc.l){const q=(h.k==='finish'?'a barrage':hitw(h)).replace(/^(an?|the) /,'');if(!seen.has(q)){seen.add(q);l.push(q)}}add(bc.z.t,bc.a.t-60,bc.z.t+60,`${bc.k.length}-part combo`,`${l.slice(0,4).join(', ')}: ${n0(bc.v)} without an answer`,52+bc.k.length*13+bc.v/mx[o]*90,'combo',by,bc.z)}
  /* held, then punished */
  for(const e of R.e)if(e.k==='bound'&&e.i===o){const v=sum(by,e.t,e.t+e.n+25);if(v>60){const z=top(by,e.t,e.t+e.n+25);add(z.t,e.t-70,Math.min(e.t+e.n+70,z.t+90),'Caught, then punished',`${n0(v)} while ${uname(g,o)} could not move`,74+v*.32,'trap',by,z)}}
  /* awake */
  const aw=R.e.find(e=>e.k==='awaken'&&e.i===by);if(aw){const v=sum(by,aw.t,aw.t+420),u=sum(o,aw.t,aw.t+420);if(v>mx[o]*.18&&v>u*1.4){const z=top(by,aw.t,aw.t+420);add(aw.t+8,aw.t-70,aw.t+150,'Awakening',`${n0(v)} damage in the seven seconds after`,66+v/mx[o]*90,'awaken',by,aw)}}
  /* nothing would land */
  const D_=R.e.filter(e=>e.k==='dodge'&&e.i===by);for(let k=2;k<D_.length;k++)if(D_[k].t-D_[k-2].t<150&&at(D_[k].t)[1+by]<.4&&sum(o,D_[k-2].t,D_[k].t)<12){add(D_[k].t,D_[k-2].t-50,D_[k].t+60,'Untouchable',`Three dodges in a row with ${pc(at(D_[k].t)[1+by])} left`,72,'dodge',by,D_[k]);break}
  /* given back */
  let gb=null;for(const h of L)if(h.k==='ownfist'||h.k==='release'){const v=mine.reduce((s,q)=>q.by===by&&(q.k==='ownfist'||q.k==='release')&&Math.abs(q.t-h.t)<70?s+q.d:s,0);if(!gb||v>gb.v)gb={v,h}}if(gb&&gb.v>38)add(gb.h.t,gb.h.t-95,gb.h.t+75,'Given back',`${n0(gb.v)} of their own`,50+gb.v*.45,'back',by,gb.h);
  for(const e of R.e)if(e.k==='release'&&e.i===by&&e.all&&e.used>1&&e.d>55)add(e.t,e.t-95,e.t+75,'Everything returned',`${e.used} stored blows, +${n0(e.d)} at once`,60+e.d*.4,'release',by,e);
  for(const e of R.e)if(e.k==='exchange'&&e.i===by){const z=mine.find(h=>h.by===by&&h.t>=e.t&&h.t<e.t+110&&(h.k==='object'||h.k==='surface'||h.k==='place')&&h.d>26);if(z)add(z.t,e.t-70,z.t+80,'A trade that paid',/^(floor|wall|ceiling)$/.test(e.tb)&&e.p!=='weight'||z.k==='surface'?`The ${[e.ta,e.tb].find(q=>/^(floor|wall|ceiling)$/.test(q))||'wall'} took the ${PROP[e.p].toLowerCase()} of the ${word([e.ta,e.tb].find(q=>!/^(floor|wall|ceiling)$/.test(q))||'thing')}`:`The ${word(e.ta)} took the ${PROP[e.p].toLowerCase()} of the ${word(e.tb)}: ${n0(z.d)}`,62+z.d*.45,'trade',by,z)}
  const ce=R.e.filter(e=>e.k==='clashEnd'&&e.i===by);if(ce.length){const e=ce[ce.length-1],st=R.e.filter(q=>q.k==='clash'&&q.t<e.t).pop();add(e.t,Math.max((st?st.t:e.t-90)-25,e.t-170),e.t+75,'Fist against fist',`${nm(by)} was one blow faster`,64,'clash',by,e)}}
 /* both giving everything */
 let ex=null;for(const h of mine){const a=sum(0,h.t-180,h.t),b=sum(1,h.t-180,h.t),m=Math.min(a/mx[1],b/mx[0]);if(!ex||m>ex.m)ex={m,a,b,h}}if(ex&&ex.m>.085)add(ex.h.t,ex.h.t-190,ex.h.t+50,'A huge exchange',`${n0(ex.a)} for ${n0(ex.b)}, inside three seconds`,52+ex.m*330,'trade2',-1,ex.h);
 const bm=R.e.find(e=>e.k==='boom');if(bm)add(bm.t,bm.t-90,bm.t+90,'The gas bottle','It chose no side',70,'boom',-1,bm);
 const own=H.filter(h=>h.by===h.i||h.by<0).reduce((p,h)=>!p||h.d>p.d?h:p,null);if(own&&own.d>42)add(own.t,own.t-95,own.t+75,own.by===own.i?'Nobody else to blame':'The room joins in',`${n0(own.d)} from ${hitw(own)}`,50+own.d*.35,'own',-1,own);
 /* the one who should have lost */
 if(w>=0){let lo=null;for(const s of R.s){const p=s[1+w],q=s[2-w];if(s[0]<ov.t&&q-p>.2&&p<.36&&(!lo||q-p>lo.g))lo={g:q-p,p,q,t:s[0]}}
  if(lo){let b=null;for(const h of mine)if(h.by===w&&h.t>lo.t&&h.t<ov.t-30){const v=sum(w,h.t-140,h.t);if(!b||v>b.v)b={v,h}}const h=b?b.h:{t:lo.t};add(h.t,h.t-160,h.t+70,'Clutch',`${pc(lo.p)} left against ${pc(lo.q)}, and still won`,120+lo.g*130,'clutch',w,b&&top(w,h.t-140,h.t))}
  const lead=R.s.find(s=>s[0]>ov.t*.5&&0);void lead}
 const last=H.filter(h=>h.t===ov.t&&h.i===(w<0?0:1-w)).pop(),left=w>=0?S.F[w].hp/mx[w]:0;
 const fin={t:ov.t,t0:ov.t-130,t1:ov.t+95,title:ov.by==='time'?'Time':w>=0&&left<.07?'By a thread':'The last blow',line:ov.by==='time'?'Decided by what was left':w<0?'Both went down together':`${last?hitw(last)[0].toUpperCase()+hitw(last).slice(1)+(last.d>=1?', '+n0(last.d):''):'One more'}. ${pc(left)} to spare`,score:999,type:'final',by:w,x:ov.x,y:ov.y};
 /* the best of them, all different, none on top of another */
 const out=[],seen=new Set();for(const m of M.sort((a,b)=>b.score-a.score)){if(out.length>=4)break;m.t0=Math.max(50,Math.floor(m.t0));m.t1=Math.min(ov.t+95,Math.floor(Math.max(m.t1,m.t0+110)));if(m.t1-m.t0>330)m.t0=m.t1-330;if(seen.has(m.type)||out.some(q=>Math.abs(q.t-m.t)<100)||Math.abs(m.t-ov.t)<70&&m.type!=='clutch')continue;seen.add(m.type);out.push(m)}
 return[...out.sort((a,b)=>a.t-b.t),fin]}

/* ---------- the same fight again: the same seed is the same fight, so any moment can be gone back to ---------- */
function reel(g,cw,chh){const c=cv(cw,chh),fit=Math.min(cw/(W+.9),chh/(H+.95));
 const q={...g,c,x:c.getContext('2d',{alpha:false}),S:null,phase:'clip',clip:true,dead:false,tall:false,paused:false,hold:0,acc:0,slow:1,slowT:0,shake:0,focus:null,flood:null,clash:null,arm:null,lash:null,beam:null,gust:null,open:null,enter:0,rise:[1,1],combo:[0,0],comboT:[0,0],dsum:[0,0],flash:[0,0],swing:[0,0],wallMarks:[],sq:[0,1,2,3].map(()=>({x:0,v:0})),cam:{x:W/2,y:H/2,z:1},lean:1,lagp:null,wd:null,rec:null,ambient:[],fire:g.fire,wheel:g.wheel,vw:cw,vh:chh,d:1,top:0,bot:0,fit,cx:cw/2,cy:chh/2,area:{w:cw,h:chh},calm:g.calm,t:0,callT:1e9,nar:{t:0,until:0}};
 const shape=(w,h,ox=.5,oy=.5)=>{cw=w;chh=h;c.width=w;c.height=h;const fit=Math.min(w/(W+.9),h/(H+.95));Object.assign(q,{vw:w,vh:h,fit,cx:w*ox,cy:h*oy,area:{w,h},lean:1});paper()},paper=()=>{q.gut=cv(cw,chh);const y=q.gut.getContext('2d');y.fillStyle=g.col[0].g;y.fillRect(0,0,cw,chh);y.fillStyle=g.col[1].g;A.poly2(y,[[cw*.56,0],[cw,0],[cw,chh],[cw*.44,chh]]);y.fill()};paper();ambient(q);
 const fresh=()=>{q.S=D.start({f:[spec(g.pl[0]),spec(g.pl[1])],place:g.cfg.place,seed:g.cfg.seed});mark(q)};
 const clean=()=>{Fz.clear();Object.assign(q,{hold:0,shake:0,focus:null,flood:null,clash:null,arm:null,lash:null,beam:null,gust:null,combo:[0,0],comboT:[0,0],dsum:[0,0],flash:[0,0],swing:[0,0],sq:[0,1,2,3].map(()=>({x:0,v:0})),lagp:[0,1].map(i=>Math.max(0,q.S.F[i].hp/q.S.F[i].maxhp)),wd:null,acc:0,slow:1,wallMarks:[]});for(const i of[0,1])if(q.S.F[i].awake>0)q.flood={i,t:2,a:.5}};
 const step=loud=>{mark(q);D.step(q.S);if(loud)for(const e of q.S.ev)happen(q,e)};
 const snap=()=>{q.acc=0;q.lean=0;q.cam.b=0;for(let k=0;k<14;k++)camera(q,.3)};
 return{q,c,fresh,clean,step,snap,shape,
  /* quietly forward, a little at a time so nothing stutters */
  async to(t){if(!q.S||q.S.t>t)fresh();while(q.S.t<t){const t0=performance.now();while(q.S.t<t&&performance.now()-t0<9){D.step(q.S);q.S.ev.length=0}if(q.S.t<t)await new Promise(requestAnimationFrame)}mark(q)},
  paint(dt){draw(q,dt)}}}
/* one clear picture of each: a moment after it landed, both of them in frame */
async function stills(g,M,size,put){const R=reel(g,720,480);S0.mute=true;try{for(const[k,m]of M.map((m,k)=>[k,m]).sort((a,b)=>a[1].t-b[1].t)){R.q.tight=true;const[w,h]=size(k),z=Math.min(1.5,900/Math.max(w,1));R.shape(Math.round(w*z),Math.round(h*z),.54,.43);
 await R.to(Math.max(1,m.t-30));if(g.dead)return;R.clean();R.snap();const q=R.q,end=m.t+(m.type==='final'?5:6);while(q.S.t<end&&!(q.S.over&&q.S.t>end)){R.step(true);q.t+=D.DT;q.hold=0;Fz.draw(q.x,D.DT,H,0)}
 q.shake=0;q.focus=null;q.flash=[0,0];Fz.calm();R.snap();R.paint(0);
 /* who is who, and what it did */
 const x=R.c.getContext('2d'),s=q.cam.s,to=(X,Y)=>[q.cx+(X-q.cam.x)*s,q.cy+(Y-q.cam.y)*s],th=Math.max(17,R.c.height*.075);x.setTransform(1,0,0,1,0,0);
 for(const f of q.S.F){const t=Fz.tag(g.pl[f.i].u.name==='Unknown User'?g.pl[f.i].s.name:g.pl[f.i].u.name.split(' ')[0].toUpperCase(),g.col[f.i].gl),[X,Y]=to(f.x,f.y+1.25),w=th*t.width/t.height;x.drawImage(t,Math.max(4,Math.min(R.c.width-w-4,X-w/2)),Math.max(4,Math.min(R.c.height*.72,Y)),w,th)}
 const L=g.rec.h.filter(e=>e.t<=m.t+2&&e.t>m.t-14&&e.d>=3),e=L.reduce((p,e)=>!p||e.d>p.d?e:p,null);if(e){const t=Fz.tag('−'+n0(e.d),'#ff5aa6'),[X,Y]=to(e.x,e.y-1.2),hh=th*1.75,w=hh*t.width/t.height;x.drawImage(t,Math.max(6,Math.min(R.c.width-w-60,X-w/2)),Math.max(6,Math.min(R.c.height*.5,Y-hh/2)),w,hh)}
 put(k,R.c);Fz.clear();await new Promise(requestAnimationFrame);if(g.dead)return}}finally{S0.mute=false;Fz.clear()}}
/* the clip itself: what led to it, what happened, what it did */
let clipNow=null;
function clip(g,M,k){clipNow?.close(true);const o=document.createElement('div');o.className='vs-clip';o.style.cssText=`--gl:${g.col[0].gl};--g:${g.col[0].g}`;o.innerHTML=`<div class="vc-box" role="dialog" aria-modal="true" aria-label="Replay"><div class="vc-scr"><canvas></canvas><i class="vc-bar"><b></b><u></u></i><span class="vc-s0"></span><span class="vc-s1"></span></div><div class="vc-t"><b></b><span></span></div><div class="vc-c"><button class="vs-b" data-k="prev">Earlier</button><button class="vs-b" data-k="again">Again</button><button class="vs-b" data-k="slow">½×</button><button class="vs-b" data-k="next">Later</button><button class="vs-b x" data-k="x">Close</button></div></div>`;document.body.append(o);
 const cw=Math.min(1280,innerWidth*(innerWidth<700?1.5:.9))|0,chh=Math.round(cw*(innerWidth<700&&innerHeight>innerWidth?.86:.56)),R=reel(g,cw,chh),q=R.q,cn=$('canvas',o),x=cn.getContext('2d',{alpha:false});cn.width=cw;cn.height=chh;let m,raf=0,dead=false,last=0,speed=1,first=true,run=0,prev=document.activeElement;
 const hp=i=>Math.max(0,q.S.F[i].hp/q.S.F[i].maxhp);
 async function play(n,again){const me=++run;cancelAnimationFrame(raf);if(!again){k=n;first=true}m=M[k];const c=m.by>=0?g.col[m.by]:g.col[0];o.style.cssText=`--gl:${c.gl};--g:${c.g}`;$('.vc-t b',o).textContent=m.title;$('.vc-t span',o).textContent=m.line;$('[data-k=prev]',o).disabled=k===0;$('[data-k=next]',o).disabled=k===M.length-1;$('.vc-bar u',o).style.left=((m.t-m.t0)/(m.t1-m.t0)*100)+'%';o.classList.add('wait');
  await R.to(m.t0);if(dead||me!==run)return;R.clean();R.snap();o.classList.remove('wait');const h0=[hp(0),hp(1)];S0.mute=!first;last=performance.now();let end=0;
  (function f(now){if(dead||me!==run)return;raf=requestAnimationFrame(f);if(document.hidden){last=now||performance.now();return}now=now||performance.now();let dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;q.t+=dt;
   const near=q.S.t>m.t-9&&q.S.t<m.t+16,sl=near?.32:1;if(q.hold>0)q.hold-=dt;else if(q.S.t<m.t1){q.acc+=dt*speed*sl;let z=0;while(q.acc>=D.DT&&z++<5){q.acc-=D.DT;R.step(true);if(q.S.t>=m.t1||q.hold>.13){q.hold=Math.min(q.hold,.13);q.acc=0;break}}}
   else{end+=dt;if(end>.9){first=false;play(k,true);return}}
   R.paint(dt);x.drawImage(R.c,0,0);$('.vc-bar b',o).style.width=Math.min(100,(q.S.t-m.t0)/(m.t1-m.t0)*100)+'%';
   for(const i of[0,1]){const e=$('.vc-s'+i,o),s=`${g.pl[i].s.name} ${Math.round(hp(i)*100)}%`,d=Math.round((h0[i]-hp(i))*100);const T=s+(d>0?`  −${d}`:'');if(e.textContent!==T){e.textContent=T;e.style.color=g.col[i].gl}}})()}
 const close=quiet=>{if(dead)return;dead=true;run++;cancelAnimationFrame(raf);S0.mute=false;Fz.clear();o.remove();removeEventListener('keydown',key,true);clipNow=null;Snd.mood('full',.4);if(!quiet)prev?.focus?.({preventScroll:true})};
 const shut=()=>phone()&&layered?history.back():close();
 const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();shut()}else if(e.key==='ArrowRight'&&k<M.length-1)play(k+1);else if(e.key==='ArrowLeft'&&k>0)play(k-1);else if(e.key===' '){e.preventDefault();play(k)}};addEventListener('keydown',key,true);
 o.onclick=e=>{const b=e.target.closest('[data-k]');if(!b){if(e.target===o)shut();return}Snd.syn.btn();const a=b.dataset.k;if(a==='x')shut();else if(a==='again')play(k);else if(a==='prev'&&k>0)play(k-1);else if(a==='next'&&k<M.length-1)play(k+1);else if(a==='slow'){speed=speed===1?.4:1;b.classList.toggle('on',speed!==1)}};
 let layered=false;if(phone()){layered=true;layer(()=>close())}
 clipNow={close};Snd.mood('read',.4);play(k);$('[data-k=again]',o).focus({preventScroll:true})}
/* who was ahead, from the first second to the last, with a stamp for everything on the page */
function course(g,M){const R=g.rec.s,T=g.S.over.t,N=R.length,L=[[0,0],...R.filter((s,n)=>s[0]<=T&&(n%2===0||n>N-4)).map(s=>[s[0],s[1]-s[2]])],mx=Math.max(.22,...L.map(p=>Math.abs(p[1]))),X=t=>(t/T*1000).toFixed(1),Y=v=>(50-v/mx*42).toFixed(1),d='M'+L.map(p=>X(p[0])+' '+Y(p[1])).join('L'),u='vc'+(N%997);
 const at=m=>{const s=R[Math.min(N-1,Math.max(0,Math.floor(m.t/6)-1))]||[0,1,1];return s[1]-s[2]};
 return`<div class="ve-course"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><clipPath id="${u}a"><rect width="1000" height="50"/></clipPath><clipPath id="${u}b"><rect y="50" width="1000" height="50"/></clipPath>${[['a',0],['b',1]].map(([k,i])=>`<path d="${d}L1000 50L0 50Z" fill="${g.col[i].gl}" clip-path="url(#${u}${k})"/>`).join('')}<path d="M0 50H1000" stroke="var(--paper)" stroke-width="2" vector-effect="non-scaling-stroke" opacity=".5"/><path d="${d}" fill="none" stroke="var(--ink)" stroke-width="4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><b class="c0" style="color:${g.col[0].gl}">${esc(g.pl[0].s.name)} ahead</b><b class="c1" style="color:${g.col[1].gl}">${esc(g.pl[1].s.name)} ahead</b>${M.map((m,k)=>`<button type="button" data-m="${k}" style="left:${Math.min(98.6,m.t/T*100).toFixed(2)}%;top:${Y(at(m))}%;--gl:${m.by>=0?g.col[m.by].gl:'var(--gold)'}" aria-label="${esc(m.title)}"><span>${k+1}</span></button>`).join('')}</div>`}
