/* ===== STAGE: what every screen, Stand and button does when you touch it ===== */
for(const ev of['pointerdown','touchend','click','keydown'])addEventListener(ev,()=>Snd.unlock(),{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>Snd.hidden());
const letters=t=>[...t].map((c,i)=>`<b style="--l:${i}">${c===' '?'&nbsp;':esc(c)}</b>`).join('');
const words=t=>t.split(/\s+/).filter(Boolean).map((w,i)=>`<span class="wd" style="--w:${i}">${esc(w)}</span>`).join(' ');
const kanji=t=>[...t].map((c,i)=>`<i style="--k:${i}">${esc(c)}</i>`).join('');
const centre=()=>({x:innerWidth/2,y:innerHeight/2});
const here=()=>view.name==='stand'?find(view.id):null;
const who=()=>view.name==='user'?findUser(view.id):here();
const palOf=x=>x.kind==='user'?userPal(x):standPal(x);
const ART=()=>$('.hart,.ufig');
const heard=new Set(),once=k=>!heard.has(k)&&!!heard.add(k);
const gradeNum=(s,k)=>{const g=gradeOf(s,k);return g==='∞'?6:GRADE_VAL[g]||0};

/* ---- page turn: slabs in the next page's colours, and its name in kana ---- */
let turning=false;
function wipe(to,then){
  const w=$('#wipe'),s=to,c=s?palOf(s):pal,st=w.style;['--w1','--w2','--w3','--w4'].forEach((v,i)=>st.setProperty(v,[c[3],c[2],'#120a18',c[1]][i]));
  const t=$('#wipe b');t.textContent=s?(s.jp||(s.kind==='user'?'使い手':'幽波紋')):/^(new|edit)/.test(location.hash.slice(1))?'発現':/^duel/.test(location.hash.slice(1))?'決闘':'図鑑';t.style.fontSize=Math.min(26,84/Math.max(2,[...t.textContent].length))+'vw';
  turning=true;w.classList.remove('run');void w.offsetWidth;w.classList.add('run');Snd.syn.whoosh(s?1:-1);
  setTimeout(()=>{turning=false;then()},410);setTimeout(()=>{if(!turning)w.classList.remove('run')},980)}

/* ---- what each screen does when it arrives ---- */
function arrive(){
  hush();stir();const n=view.name;if(n==='duel')return;if(n==='page'&&/^story\/(?!write)/.test(view.id)){Snd.scene('site');Snd.mood('full');return}{const z=who(),st=z&&(z.kind==='user'?find(z.stand):z);if(st&&st.theme){Snd.own('own:'+st.theme,artUrl(st.theme));Snd.scene('own:'+st.theme,{top:true,in:.4,out:.4})}else Snd.scene('site')}
  if(n==='archive'){Snd.mood('full');
    for(let i=0;i<5;i++)beat(160+i*85,()=>Snd.syn.tap());
    $$('.mp').forEach((m,i)=>beat(420+i*130,()=>{Snd.syn.thud();shake(5,200,$('.mast'));FX.burst(mid(m),9,420)}));beat(900,()=>Snd.syn.beam());
    $$('.card').slice(0,6).forEach((c,i)=>beat(700+i*90,()=>{Snd.syn.paper();const s=cardOf(c);s&&Snd.pluck(s,i)}))}
  else if(n==='stand'||n==='user'){const s=who();if(!s)return;Snd.mood('full');
    beat(60,()=>Snd.play('menace2',{g:.7}));
    beat(430,()=>{const h=ART();if(!h)return;const p=mid(h);p.y=Math.min(p.y,innerHeight*.55);Snd.play('punch1',{g:.9,rate:.85,gap:0});Snd.syn.thud();FX.burst(p,32,900);FX.lines(p,560,pal[2]);shake(13,360)});
    const k=Math.min(12,$$('.hn.front .ln b').length);for(let i=0;i<k;i++)beat(560+i*48,()=>Snd.syn.tap());
    beat(640+k*48,()=>{Snd.motif(s);const f=$('.hn.front');if(f)FX.kana({x:innerWidth*.5,y:innerHeight*.9},'ゴ',6,innerWidth*.35)});
    if(fresh===s.id){fresh='';beat(900,()=>{Snd.voice('dojyan');FX.lines(centre(),800,PAPER);FX.rain(80)})}}
  else{Snd.mood('write');Snd.play('hamon',{g:.5});for(let i=0;i<4;i++)beat(140+i*100,()=>{Snd.syn.paper();Snd.syn.tap()})}}
let fresh='';
/* changing doors: the wall falls away and the other one slams in */
function swapTab(go){const g=$('#grid'),u=/users/.test(location.hash);hush();Snd.syn.slash();Snd.play(u?'menace2':'summon2',{g:.6});
  $$('.door').forEach(d=>d.classList.toggle('on',d.dataset.tab===(u?'users':'stands')));
  const y=scrollY,done=()=>{go(true);scrollTo(0,y)};
  const an=$$('.card,.mp',app).map((c,i)=>c.animate([{},{translate:(u?-1:1)*140+'px 0',opacity:0}],{duration:200,delay:Math.min(i,5)*24,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'}));setTimeout(done,still()||!an.length?0:290)}
const cardOf=c=>c.dataset.kind==='user'?findUser(c.dataset.id):find(c.dataset.id);
/* Enter looses the arrow */
function loose(){Snd.syn.strike();const a=$('.ah');if(!a||still())return;const p=mid(a);a.animate([{translate:'0 0'},{translate:'-26px 0',offset:.3},{translate:'34px 0',offset:.5},{translate:'0 0'}],{duration:520,easing:'ease-out'});FX.burst({x:p.x+80,y:p.y},20,700);FX.lines({x:p.x+90,y:p.y},380,pal[2],40);shake(5,220,$('.arrow'))}

/* ---- painted ground follows the page, and takes on the colours of whatever Stand you point at ---- */
function ground(n,instant){if(n==='page'){$('#bgs').style.visibility='';return}
  if(n==='stand'||n==='user'){const s=who();if(s)pal=palOf(s);$('#bgs').style.visibility='hidden';return}
  if(n==='duel'){$('#bgs').style.visibility='hidden';return}
  $('#bgs').style.visibility='';
  if(/form/.test(n))Ground.set(C_FORGE,14,3,instant);else if(ui.tab==='users')Ground.set(C_USERS,6,1,instant);else Ground.set(C_HOME,4,0,instant)}
let dwell=0;
function tint(card){clearTimeout(dwell);if(view.name!=='archive'||still())return;
  dwell=setTimeout(()=>{if(view.name!=='archive'||turning)return;const s=card&&card.isConnected&&cardOf(card);if(s)Ground.set(palOf(s),4+2*(hash(s.name)%5),hash(s.name)%4);else ground('archive')},card?240:500)}
/* the Stand's emblem, woven into its own backdrop */
const tiles={};
function heroInk(s){const c=$('.hero .hp,.uh .hp');if(!c)return;const k=s.look.emblem;
  const want=s.kind==='user'||s.look.layout==='split'?11:10;const go=t=>{if(c.isConnected)Ground.over(c,palOf(s),want,t)};
  if(tiles[k])return go(tiles[k]);const im=new Image();im.onload=()=>{tiles[k]=im;go(im)};im.onerror=()=>go(null);
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(emblemSvg(k,INK,'#fff',132).replace(/^<svg(?![^>]*xmlns=)/,'<svg xmlns="http://www.w3.org/2000/svg"'))}

/* ---- depth: layers slide against the pointer ---- */
const D={x:0,y:0,tx:0,ty:0,run:false};
function driftF(){D.x+=(D.tx-D.x)*.1;D.y+=(D.ty-D.y)*.1;const a=!/^(stand|user)$/.test(view.name);
  if(a)$('#bgs').style.transform='translate3d('+(D.x*12).toFixed(1)+'px,'+(D.y*12).toFixed(1)+'px,0)';
  const h=scrollY<innerHeight&&$('.hero,.mast,.uh');if(h){h.style.setProperty('--px',D.x.toFixed(3));h.style.setProperty('--py',D.y.toFixed(3))}
  if(Math.abs(D.tx-D.x)+Math.abs(D.ty-D.y)>.01)requestAnimationFrame(driftF);else D.run=false}
addEventListener('pointermove',e=>{stir();if(still()||e.pointerType==='touch')return;D.tx=1-2*e.clientX/innerWidth;D.ty=1-2*e.clientY/innerHeight;if(!D.run){D.run=true;requestAnimationFrame(driftF)}},{passive:true});
addEventListener('pointerdown',e=>{ptr={x:e.clientX,y:e.clientY};stir()},{capture:true,passive:true});
addEventListener('pointermove',e=>{if(e.target.closest?.('.card,.mp'))ptr={x:e.clientX,y:e.clientY}},{passive:true});

/* ---- THE RUSH: hold a Stand and it lets loose ---- */
const CRIES={ora:['oras','オラ'],muda:['muda','無駄'],dora:['dora','ドラ'],none:['','ドド']};
const weapon=s=>s.look.arms==='blades'||/\b(sword|blade|katana|scythe|sabre|saber|axe|knives|knife)s?\b/i.test(s.appearance+' '+s.type)?'cut':s.look.arms==='claws'?'claw':'fist';
let rush=null;
function rushStart(s,at,auto){
  if(rush||turning)return;const art=phone()?phRush(s):$('.hart')||$('.oart');if(!art)return;const SX=phone()?120:210,hall=()=>phone()?phStage():$('.hero');
  const sp=gradeNum(s,'speed'),po=gradeNum(s,'power'),cry=CRIES[s.look.cry]||CRIES.ora,wp=weapon(s);
  const r=rush={s,hits:0,at,on:true,t0:performance.now(),step:[130,170,140,112,88,68,52][sp],amp:3+po*1.5,wp,cry};
  Snd.duck(.25,4.5);if(cry[0])Snd.voice(cry[0],{gap:0,duck:.2});
  const box=document.createElement('div');box.className='hits';if(phone())box.style.cssText=vars(s);box.innerHTML='<b>0</b><span>hits</span>';(phone()?document.body:$('.hero')||document.body).append(box);r.box=box;r.hall=hall;
  document.body.classList.add('rushing');const img=$('img',art);
  (function hit(){if(!r.on)return;r.hits++;const p={x:r.at.x+rand(-SX,SX),y:r.at.y+rand(-150,150)},c=standPal(s);
    if(wp==='fist')FX.fist(p,[c[3],r.s.look.accent,c[2]][r.hits%3],rand(52,78)+po*5);else if(wp==='cut')FX.cut(p,[c[2],c[3]][r.hits%2],rand(150,300));else{const a=rand(-1,1);for(let i=-1;i<2;i++)FX.cut({x:p.x+i*28*Math.sin(a),y:p.y+i*28*Math.cos(a)},c[2],150,a)}
    if(wp==='fist'){if(r.hits%2)Snd.play('punch'+(r.hits%3+1),{g:.42,rate:rand(.9,1.2)+sp*.03,gap:0})}else Snd.syn.cut();
    if(r.hits%3===0)shake(r.amp,120,hall());
    if(r.hits%5===0)FX.kana({x:p.x,y:p.y},cry[1],1,60);
    if(!still()&&img)img.animate([{translate:rand(-16,16)+'px '+rand(-10,10)+'px',scale:1.04},{translate:'0 0',scale:1}],{duration:r.step*1.2});
    box.firstChild.textContent=r.hits;if(!still())box.firstChild.animate([{scale:1.35},{scale:1}],{duration:90});
    if(performance.now()-r.t0>(auto||3800))return rushEnd();r.tm=setTimeout(hit,r.step)})()}
function rushEnd(){const r=rush;if(!r||!r.on)return;r.on=false;clearTimeout(r.tm);document.body.classList.remove('rushing');
  const c=standPal(r.s),po=gradeNum(r.s,'power'),short=r.hits<4;rush=null;
  if(short){Snd.hushVoice();Snd.play('punch1',{g:.9});Snd.syn.thud();FX.burst(r.at,18,600);shake(7,220,r.hall())}
  else{setTimeout(()=>{Snd.hushVoice();Snd.syn.crack();Snd.play('kaboom',{g:.35+po*.12,gap:0,duck:.2});Snd.play('punch1',{rate:.7,gap:0});Snd.syn.thud();FX.fist(r.at,c[3],200+po*18);FX.burst(r.at,50,1150);FX.lines(r.at,760,c[2]);FX.lines(r.at,520,INK);shake(8+po*3,520,r.hall())},130)}
  r.box.classList.add('end');if(phone())phRushEnd();setTimeout(()=>r.box.remove(),still()?900:1700)}
document.addEventListener('pointerdown',e=>{if(e.button||view.name!=='stand'||!e.target.closest?.('.hero .hart,.oart'))return;const s=here();if(!s)return;const x=e.clientX,y=e.clientY;
  if(e.pointerType==='touch'){clearTimeout(rushT);rushT=setTimeout(()=>rushStart(s,{x,y}),160)}else rushStart(s,{x,y})});
let rushT=0;
addEventListener('pointermove',e=>{if(rush&&!rush.pin)rush.at={x:e.clientX,y:e.clientY}},{passive:true});
for(const ev of['pointerup','pointercancel','blur'])addEventListener(ev,()=>{clearTimeout(rushT);if(rush&&!rush.auto)rushEnd()});
document.addEventListener('contextmenu',e=>{if(e.target.closest?.('.hero .hart'))e.preventDefault()});
document.addEventListener('dragstart',e=>{if(e.target.closest?.('.hart,.oart,.mp,.ufig'))e.preventDefault()});

/* ---- parameters: press a grade and the Stand proves it ---- */
function dash(s,ms){const b=document.createElement('div');b.className='dash';b.innerHTML=[0,1,2,3].map(()=>`<img src="${figOf(s)}" alt="">`).join('');document.body.append(b);
  const a=[...b.children].map((i,n)=>i.animate([{transform:'translateX(-70vw) skewX(-12deg)'},{transform:'translateX(120vw) skewX(-12deg)'}],{duration:ms,delay:n*ms*.07,easing:'cubic-bezier(.5,0,.5,1)',fill:'both'}));
  a[3].finished.then(()=>b.remove(),()=>b.remove())}
let proving=0;
function prove(k,el){const s=who();if(!s||performance.now()-proving<260)return;proving=performance.now();
  const g=gradeNum(s,k),p=mid(el),c=centre(),cl=palOf(s);
  if(!still())el.animate([{scale:1},{scale:1.16,rotate:'-3deg'},{scale:1}],{duration:360,easing:'ease-out'});
  Snd.syn.grade(g);
  if(!g){Snd.play('menace2');FX.kana(p,'？',5,120);return}
  if(g===6){Snd.voice('ger');FX.rain(60)}
  if(k==='power'||k==='strength'){Snd.syn.rise();beat(420,()=>{Snd.play(g>3?'kaboom':'punch'+(g%3+1),{g:.4+g*.12,gap:0,duck:.4});Snd.syn.thud();if(g>2)Snd.syn.crack();FX.fist(c,cl[3],70+g*42);FX.burst(c,8+g*9,300+g*190);if(g>1)FX.lines(c,300+g*90,INK,20+g*18);shake(g*4.5,160+g*80)})}
  else if(k==='iq'){ /* sees the moves ahead: one tap for each, and only a good mind lands the last */
    const n=2+g,pts=[];for(let i=0;i<n;i++)pts.push({x:innerWidth*(.14+.72*i/(n-1)),y:innerHeight*(i%2?.3:.66)+rand(-30,30)*(6-g)/3});
    pts.forEach((q,i)=>beat(i*150,()=>{Snd.syn.lock();Snd.syn.blip(3+i*2);FX.target(q,34+(i===n-1?30:0),cl[2],1.7-i*.1);if(i)FX.cut({x:(q.x+pts[i-1].x)/2,y:(q.y+pts[i-1].y)/2},cl[2],Math.hypot(q.x-pts[i-1].x,q.y-pts[i-1].y)/2,Math.atan2(q.y-pts[i-1].y,q.x-pts[i-1].x))}));
    beat(n*150+60,()=>{if(g>3){const q=pts[n-1];FX.burst(q,30,800);FX.lines(q,460,cl[2]);Snd.syn.thud();if(g>4)Snd.voice('yesiam')}else if(g<2){Snd.voice('omg');FX.kana(c,'？',4,160)}})}
  else if(k==='endurance'){const n=2+g*2;for(let i=0;i<n;i++)beat(i*130,()=>{Snd.play('punch'+(i%3+1),{g:.6,gap:0,rate:rand(.9,1.15)});const q={x:c.x+rand(-220,220),y:c.y+rand(-150,150)};FX.fist(q,[cl[3],cl[1]][i%2],80);shake(5,120)});
    beat(n*130+160,()=>{if(g>3){Snd.play('aura');FX.aura({x:c.x,y:innerHeight},innerWidth*.3,24);if(g>4)Snd.voice('nice')}else if(g<2){Snd.syn.crack();Snd.voice('yare')}else Snd.syn.thud()})}
  else if(k==='charm'){Snd.syn.level(Math.min(6,g));FX.rise({x:p.x,y:p.y},4+g*9);FX.kana(c,g>3?'キラ':'★',g*2,innerWidth*.3);if(g>3){FX.rain(g*16);FX.lines(c,600,cl[2])}if(g>4)Snd.voice('dojyan');if(g<2)Snd.play('hand',{g:.6})}
  else if(k==='speed'){Snd.syn.whoosh(1);if(!still())dash(s,[0,2600,1400,820,520,340,220][g]);if(g>3){FX.lines({x:-200,y:c.y},500,cl[2],50);Snd.play('tresume',{g:.25,rate:1.4})}}
  else if(k==='range'){const R=Math.hypot(innerWidth,innerHeight)*[0,.07,.15,.28,.5,.9,1.3][g];for(let i=0;i<3;i++)beat(i*260,()=>{Snd.syn.sonar(5-g+i);FX.range(p,R*(.5+i*.25),[cl[2],cl[3],cl[1]][i])})}
  else if(k==='persist'){const d=.5+g*.75;Snd.syn.hum(d);for(let t=0;t<d*1000;t+=110)beat(t,()=>FX.aura({x:rand(innerWidth*.1,innerWidth*.9),y:innerHeight+20},90,3));beat(d*1000,()=>Snd.syn.tap())}
  else if(k==='precision'){FX.target(c,130,cl[2],1.9);const off=[0,210,130,74,34,6,0][g];for(let i=0;i<7;i++){beat(250+i*90+330,()=>{Snd.syn.lock()});FX.dart(c,off*(.6+Math.random()*.4),i,cl[3])}beat(1260,()=>{if(g>4){FX.burst(c,20,500);Snd.voice('nice')}else if(g<2)Snd.voice('yare')})}
  else if(k==='potential'){Snd.syn.level(Math.min(6,g));FX.rise({x:p.x,y:p.y},6+g*12);FX.kana(p,'ドド',g+1,60+g*30);if(g>4)Snd.play('aura')}}

/* ---- sections arriving while you scroll ---- */
function secIn(e){if(Date.now()-born<500||!Snd.on&&still())return;const c=e.classList,n=q=>$$(q,e).length;
  if(c.contains('app')){Snd.syn.paper();for(let i=0;i<3;i++)beat(120+i*120,()=>{Snd.syn.paper();Snd.syn.tap()})}
  else if(c.contains('main')){const s=here();Snd.play('hamon',{g:.5});s&&Snd.pluck(s,0,.16);const r=$('.mring',e);beat(260,()=>{if(!r)return;Snd.syn.thud();FX.burst(mid(r),18,620);shake(5,200,e)})}
  else if(c.contains('sub')||c.contains('ext')){Snd.syn.slash();const s=here();for(let i=0;i<Math.min(8,n('.strips li'));i++)beat(150+i*60,()=>{Snd.syn.paper();s&&Snd.pluck(s,i,.07)})}
  else if(c.contains('lim')){Snd.play('menace',{g:.6,duck:.5});Snd.syn.heart();beat(760,()=>Snd.syn.heart());for(let i=0;i<Math.min(9,n('.ll li'));i++)beat(140+i*60,()=>Snd.syn.stamp());FX.ink({x:innerWidth*.3,y:innerHeight*.4},8)}
  else if(c.contains('utwo')){Snd.syn.paper();for(let i=0;i<4;i++)beat(120+i*100,()=>{Snd.syn.paper();Snd.syn.tap()})}
  else if(c.contains('usec')){Snd.syn.rise();const s=who();UPARAMS.forEach((p,i)=>beat(300+i*100,()=>Snd.syn.blip(3+(s?gradeNum(s,p[0]):i)*2)))}
  else if(c.contains('prm')){Snd.syn.rise();const s=here();PARAMS.forEach((p,i)=>beat(300+i*90,()=>Snd.syn.blip(3+(s?gradeNum(s,p[0]):i)*2)))}
  else if(c.contains('ovr')){Snd.syn.whoosh(-1);beat(260,()=>{const a=$('.oart',e);Snd.syn.thud();a&&FX.burst(mid(a),18,600);const s=here();s&&Snd.motif(s,.1)})}}
/* the music sinks while you read what it cannot do */
let weakIO;
function moods(){weakIO?.disconnect();const l=$('.lim');if(!('IntersectionObserver'in window))return;
  /* the music sags while the weakness is in the middle of the screen; only once it has settled there, so a fast scroll past it never makes the music wobble */
  if(l){let was=null,t=0;weakIO=new IntersectionObserver(es=>{const w=es[0].isIntersecting;clearTimeout(t);t=setTimeout(()=>{if(view.name!=='stand'||w===was||!l.isConnected)return;was=w;Snd.mood(w?'weak':'full')},w?420:160)},{rootMargin:'-42% 0px -42% 0px'});weakIO.observe(l)}}

/* ---- things you can write that wake something up ---- */
const WAKE=[[/za warudo|the world|ザ・?ワールド|toki wo tomare/i,()=>timeStop(true)],[/muda[ ,]+muda/i,'muda','無駄'],[/ora[ ,]+ora/i,'oras','オラ'],[/dora[ ,]+dora|josuke/i,'dora','ドラ'],[/yare yare/i,'yare'],[/wry{2,}/i,'wry'],[/arrivederci|bucciarati/i,'arri','アリ'],[/kono dio|\bdio\b/i,'dio'],[/speedwagon/i,'speedwagon'],[/dojya+n/i,'dojyan'],[/pizza/i,'pizza'],[/killer queen/i,'kq'],[/oh my god/i,'omg'],[/king crimson|diavolo/i,'erase'],[/sticky fingers/i,'sticky'],[/rero rero/i,'rero','レロ'],[/golden wind|giorno/i,()=>{Snd.voice('piano',{duck:.05});FX.rain(60)}],[/star platinum|jotaro/i,'starp'],[/pillar m[ae]n|ayaya/i,'pillar'],[/za hando/i,'hand'],[/emerald splash/i,'emerald'],[/\bhamon\b/i,'hamon'],[/\brequiem\b/i,'ger'],[/bites? the dust/i,'btd'],[/yoshikage|\bkira\b/i,'kira'],[/chumimi+n|chimimi/i,'chimimi']],woke=new Map();
function wake(e){const v=e.value||'',t=v.slice(Math.max(0,(e.selectionStart??v.length)-40),e.selectionStart??v.length),now=Date.now();
  WAKE.forEach((w,i)=>{if(!w[0].test(t)||now-(woke.get(i)||0)<20000)return;woke.set(i,now);if(typeof w[1]==='function')w[1]();else{Snd.voice(w[1]);FX.kana(mid(e),w[2]||'ゴ',7,260);shake(5)}})}
let idleT,idleHit=false;
function stir(){if(idleHit){idleHit=false;if(once('approach'))Snd.voice('approach')}
  clearTimeout(idleT);idleT=setTimeout(()=>{if(document.hidden||/form/.test(view.name)||document.body.classList.contains('reading'))return;idleHit=true;Snd.play('menace',{duck:.5});FX.kana({x:innerWidth*.16,y:innerHeight*.8},'ゴ',6,120);FX.kana({x:innerWidth*.86,y:innerHeight*.7},'ゴ',6,110)},45000)}
addEventListener('keydown',stir,{passive:true});addEventListener('wheel',stir,{passive:true});

/* ---- pointing at things ---- */
document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch'||!e.target.closest)return;const from=e.relatedTarget,nw=q=>{const x=e.target.closest(q);return x&&!(from&&x.contains(from))?x:null};let x;
  if(x=nw('a.mp')){const s=cardOf(x);if(s&&Date.now()-born>1200){Snd.pluck(s,1,.14);beat(80,()=>Snd.pluck(s,4,.1));Snd.play('menace2',{g:.35,gap:2500});const m=mid(x);FX.kana({x:m.x,y:x.getBoundingClientRect().bottom-60},'ゴ',3,70);FX.aura({x:m.x,y:x.getBoundingClientRect().bottom-20},x.offsetWidth*.35,6);tint(x)}}
  else if(x=nw('.door'))Snd.syn.hover(x.dataset.tab==='users'?7:4);
  else if(x=nw('.ust,.husr')){Snd.syn.hover(5)}
  else if(x=nw('a.card')){const s=cardOf(x);if(s){Snd.pluck(s,0,.14);beat(90,()=>Snd.pluck(s,3,.1))}if(Date.now()-born>1500){Snd.play('menace2',{g:.35,gap:2500});FX.aura({x:mid(x).x,y:x.getBoundingClientRect().bottom},x.offsetWidth*.4,8)}tint(x)}
  else if(x=nw('.dnode'))Snd.syn.blip(3+$$('.dnode').indexOf(x)*2);
  else if(x=nw('.plist .pi'))Snd.syn.blip(3+$$('.plist .pi').indexOf(x)*2);
  else if(x=nw('.chip'))Snd.syn.blip(4+$$('.chip').indexOf(x));
  else if(x=nw('.gr label'))Snd.syn.hover(6-GRADES.indexOf($('input',x)?.value));
  else if(nw('.ems button'))Snd.syn.hover(rand(0,5)|0);
  else if(x=nw('.strips li')){const s=here();s&&Snd.pluck(s,$$('.strips li').indexOf(x),.1)}
  else if(x=nw('.ll li'))Snd.syn.tap();
  else if(nw('.lens'))Snd.syn.paper();
  else if(nw('.mring'))Snd.syn.hover(8);
  else if(nw('.slab,#sndb,#sndp button,.rushb,.step button,.lnk,.tnext,.tprev'))Snd.syn.btn();
  else if(nw('.hero .hart,.ufig'))Snd.play('menace2',{g:.35,gap:2500})});
document.addEventListener('pointerout',e=>{const c=e.target.closest?.('a.card,a.mp');if(c&&!(e.relatedTarget&&c.contains(e.relatedTarget)))tint(null)});
document.addEventListener('focusin',e=>{if(/TEXTAREA/.test(e.target.tagName)||e.target.type==='search'||e.target.matches?.('.fld input:not([type=range])'))Snd.syn.dip()});

/* ---- touching things ---- */
const CRY=[['ora','オラ'],['muda','無駄'],['dora','ドラ'],['yare','ゴ'],['wry','ゴ'],['nice','★'],['omg','ゴ'],['arri','アリ'],['pillar','ゴ'],['pizza','★'],['dio','ゴ'],['speedwagon','★'],['rero','レロ'],['kira','ゴ'],['oras','オラ']];let cry=0;
function poke(el){const[v,k]=CRY[cry++%CRY.length],p={...ptr};Snd.play('punch'+(cry%3+1),{g:.7});Snd.voice(v);FX.burst(p,24,720);FX.kana(p,k,6,180);shake(8,260,$('.uh,.mast'));
  if(!still())el.animate([{scale:1},{scale:.95},{scale:1.04},{scale:1}],{duration:380,easing:'ease-out'})}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;let x;
  if(x=t.closest('a.card,a.mp,.ust,.husr')){Snd.play('summon',{late:1500});FX.burst(ptr,30,760);return}
  if(x=t.closest('.ufig'))return poke(x);
  if(t.closest('.door'))return;
  if(x=t.closest('.dnode'))return prove(x.dataset.p,x);
  if(x=t.closest('.plist .pi'))return prove(x.dataset.p,$('.pg',x));
  if(x=t.closest('.mring'))return spinRing(x);
  if(t.closest('.rushb')){const s=here();if(s&&!rush){const b=$('.hart').getBoundingClientRect();rushStart(s,{x:b.x+b.width/2,y:Math.min(b.y+b.height*.4,innerHeight*.5)},2200);if(rush)rush.auto=true}return}
  if(x=t.closest('.chip')){Snd.syn.slash();return}
  if(x=t.closest('.lens')){Snd.syn.lock();if(!still())x.animate([{scale:1},{scale:1.12,rotate:'2deg'},{scale:1}],{duration:420,easing:'cubic-bezier(.2,1.6,.35,1)'});FX.burst(ptr,8,300);return}
  if(x=t.closest('a.slab')){if(x.classList.contains('back')){Snd.syn.rewind();Snd.play('skip',{g:.45})}else{Snd.play('summon2',{g:.7,late:1500});FX.burst(mid(x),26,700)}return}
  if(x=t.closest('.tnext,.tprev')){Snd.play('tresume',{g:.7});FX.burst(ptr,20,700);return}
  if(x=t.closest('button')){const i=x.id;
    if(i==='draw'){Snd.syn.zip(true);Snd.play('summon')}
    else if(i==='shuf'){Snd.syn.zip(true);Snd.syn.stamp();const p=$('#prev');p&&FX.burst(mid(p),18,560)}
    else if(i==='auto'||i==='tpl'||i==='addsub')Snd.syn.paper();
    else if(i==='backup'||i==='dl'){Snd.syn.coin()}
    else if(x.dataset.st||x.dataset.e){Snd.syn.hover(rand(0,9)|0);Snd.syn.tap()}
    else if(x.dataset.rm!==undefined||x.dataset.xrm!==undefined){Snd.play('hand',{g:.7})}
    else if(i==='del'||i==='noimg'||i==='noart'){}
    else if(x.classList.contains('slab'))Snd.syn.btn()}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.plist .pi')){e.preventDefault();prove(e.target.dataset.p,$('.pg',e.target))}});
function spinRing(x){const a=$('.rspin',x)?.getAnimations()[0];Snd.play('hamon',{g:.8});Snd.syn.beam();const p=mid(x);FX.burst(p,30,820);FX.lines(p,480,pal[2]);shake(7,240);const s=here();s&&beat(160,()=>Snd.motif(s));
  if(!still())x.animate([{scale:1},{scale:.94},{scale:1.06},{scale:1}],{duration:420,easing:'ease-out'});
  if(a){const t0=performance.now();(function f(){const k=Math.min(1,(performance.now()-t0)/2600);a.playbackRate=1+38*(1-k)*(1-k);if(k<1&&x.isConnected)requestAnimationFrame(f)})()}}
/* writing */
document.addEventListener('input',e=>{const t=e.target,ty=e.inputType||'';
  if(t.id==='vm'||t.id==='vs')return;
  if(t.type==='range'){Snd.syn.slide(t.value/(t.max||100));return}
  if(t.type==='color'){Snd.syn.slide(Math.random());return}
  if(t.type==='radio'){const g=t.value==='∞'?6:GRADE_VAL[t.value]||0;Snd.syn.grade(g);Snd.syn.stamp();const l=t.closest('label');l&&FX.burst(mid(l),6+g*3,200+g*70);if(g===6&&once('inf'+t.name))Snd.voice('ger');return}
  if(t.tagName==='SELECT'){Snd.syn.tap();if(t.dataset.l==='cry'&&CRIES[t.value]?.[0])Snd.voice(CRIES[t.value][0]);return}
  if(/INPUT|TEXTAREA/.test(t.tagName)){if(/^delete/.test(ty))Snd.syn.pen(.55);else if(/LineBreak|Paragraph/.test(ty))Snd.syn.stamp();else if(/Paste|Drop/.test(ty))Snd.syn.paper();else Snd.syn.pen(1);
    if(Math.random()<.14){const b=t.getBoundingClientRect();FX.ink({x:rand(b.x,b.right),y:b.bottom},2)}wake(t)}});
/* a profile has been read: each part it recognised lands with a stamp */
function readBeats(n){hush();for(let i=0;i<n;i++)beat(i*80,()=>{Snd.syn.blip(i*2);Snd.syn.stamp()});beat(n*80+60,()=>{Snd.play('aura',{g:.7});const p=$('#prev');if(p){FX.burst(mid(p),30,760);FX.lines(mid(p),420,'#ffc21a',40)}shake(6)})}
const boom=()=>{Snd.play('kaboom',{duck:.2,gap:0});FX.burst(ptr,60,1100);FX.lines(ptr,700);shake(18,500)};

/* up up down down left right left right B A */
const KON=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];let kon=0;
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.length===1?e.key.toLowerCase():e.key;kon=k===KON[kon]?kon+1:k===KON[0]?1:0;if(kon===KON.length){kon=0;Snd.voice('piano',{duck:.03,gap:0});FX.rain(130);FX.lines(centre(),900,'#ffc21a')}});
/* volume panel */
function sndUI(){const b=$('#sndb'),off=Snd.set.mute;b.classList.toggle('off',off);$('#vm').value=Snd.set.m*100;$('#vs').value=Snd.set.s*100;$('#mute').textContent=off?'Turn sound on':'Mute everything';$('#sndwaves').style.display=off?'none':''}
$('#sndb').addEventListener('click',()=>{const p=$('#sndp');p.hidden=!p.hidden;$('#sndb').setAttribute('aria-expanded',!p.hidden)});
$('#vm').addEventListener('input',e=>{if(Snd.set.mute)Snd.change('mute',false);Snd.change('m',e.target.value/100);sndUI()});
$('#vs').addEventListener('input',e=>{if(Snd.set.mute)Snd.change('mute',false);Snd.change('s',e.target.value/100);Snd.syn.slide(Snd.set.s);sndUI()});
$('#vs').addEventListener('change',()=>Snd.play('punch2'));
$('#mute').addEventListener('click',()=>{Snd.change('mute',!Snd.set.mute);sndUI();if(!Snd.set.mute)Snd.play('chimimi')});
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){Snd.change('mute',!Snd.set.mute);sndUI()}});
addEventListener('pointerdown',e=>{if(!e.target.closest?.('#snd')&&!$('#sndp').hidden){$('#sndp').hidden=true;$('#sndb').setAttribute('aria-expanded',false)}});
sndUI();
let born=0;
$('#strike').innerHTML=`<svg viewBox="0 0 300 110"><path d="M4 48H160V62H4L14 55Z" fill="#7a4a24" stroke="var(--ink)" stroke-width="5"/><g transform="translate(154 0) scale(.58)">${arrowHead()}</g></svg>`;
let gr,gw=innerWidth,gHt=innerHeight;addEventListener('resize',()=>{clearTimeout(gr);gr=setTimeout(()=>{if(innerWidth===gw&&matchMedia('(pointer:coarse)').matches&&innerHeight<=gHt)return;gw=innerWidth;gHt=innerHeight;Ground.again();const s=who();s&&heroInk(s)},140)});
setTimeout(()=>{Snd.init();FX.warm()},2400);

/* hold a user's picture: ゴゴゴ rises round them, more the longer it is held. A quick tap still pokes */
{let t=0,loop=0,on=false,at=null,box=null,t0=0;
 const stop=()=>{clearTimeout(t);clearInterval(loop);if(on){box?.classList.remove('menacing');setTimeout(()=>{on=false},0)}box=null};
 document.addEventListener('pointerdown',e=>{if(e.button||view.name!=='user'||still())return;/* on a phone the name lies over the picture: a press anywhere over it counts, unless it is on something to press */const f=e.target.closest?.('.ufig')||(!e.target.closest?.('a,button,input,textarea,select,label,[role=button]')&&[...document.querySelectorAll('.ufig')].find(q=>{const r=q.getBoundingClientRect();return r.width&&e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom}));if(!f)return;stop();box=f;at={x:e.clientX,y:e.clientY};
  t=setTimeout(()=>{if(!box)return;on=true;t0=performance.now();box.classList.add('menacing');Snd.play('menace',{g:.8});buzz([10,60,10,60,10]);
   const r=box.getBoundingClientRect();loop=setInterval(()=>{if(!box||!box.isConnected)return stop();const k=Math.min(1,(performance.now()-t0)/2600);FX.kana({x:r.left+r.width*(.2+Math.random()*.6),y:r.top+r.height*(.35+Math.random()*.4)},'ゴゴ',1+Math.round(k*2),r.width*.32,.7+k*.5);if(Math.random()<.25+k*.3)buzz(6)},190)},380)});
 addEventListener('pointermove',e=>{if(box&&!on&&at&&Math.hypot(e.clientX-at.x,e.clientY-at.y)>12)stop()},{passive:true});
 for(const k of['pointerup','pointercancel','blur'])addEventListener(k,stop);
 /* the tap that ends a hold is not also a poke */
 document.addEventListener('click',e=>{if(on){e.stopImmediatePropagation();e.preventDefault()}},true)}
