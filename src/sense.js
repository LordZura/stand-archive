/* ===== SENSE: Stand users attract each other ===== */

/* ---------- shake a phone: it buzzes harder as it closes in, then tells you which Stand is near ---------- */
const SENSE={on:false,last:0,busy:false,ask:false,hist:[]};
const senseHere=()=>/^(archive|users|stand|user)$/.test(view.name)&&!layers.length&&!$('.sn-card,.ec-card')&&!document.body.classList.contains('seek');
function senseStart(){if(SENSE.on||!('DeviceMotionEvent'in window)||!phone())return;SENSE.on=true;
 addEventListener('devicemotion',e=>{const a=e.accelerationIncludingGravity||e.acceleration;if(!a||a.x==null)return;const t=performance.now(),h=SENSE.hist,p=h[h.length-1],m=[a.x,a.y,a.z||0];
  if(p){const j=Math.hypot(m[0]-p.m[0],m[1]-p.m[1],m[2]-p.m[2]);h.push({t,m,j})}else h.push({t,m,j:0});while(h.length&&t-h[0].t>900)h.shift();
  /* a real shake: several hard jolts inside a second, not one bump */
  if(h.filter(q=>q.j>17).length>=4&&t-SENSE.last>15000&&!SENSE.busy&&senseHere()&&!document.hidden){SENSE.last=t;h.length=0;sense()}},{passive:true})}
/* iPhones ask first; that question only ever comes from a tap on "Sense a Stand" in the menu */
async function senseAsk(){try{if(typeof DeviceMotionEvent.requestPermission==='function'){const r=await DeviceMotionEvent.requestPermission();if(r!=='granted')return false}}catch{return false}senseStart();return true}
function sense(){const L=all().filter(s=>!s.legend&&figOf(s));if(!L.length)return;SENSE.busy=true;const here=view.name==='stand'?who()?.id:null,pool=L.filter(s=>s.id!==here),s=(pool.length?pool:L)[Math.floor(Math.random()*(pool.length||L.length))];
 const e=document.createElement('div');e.className='sn-card';e.setAttribute('role','dialog');e.setAttribute('aria-label','A Stand is near');e.innerHTML=`<div class="sn-rad" aria-hidden="true"><i></i><i></i><i></i></div><p class="sn-say">Stand users attract each other…</p>`;document.body.append(e);
 Snd.play('menace2',{g:.6});const beats=[260,210,170,140,115,95,80];let at=0;beats.forEach((g,k)=>{at+=g;setTimeout(()=>{if(!e.isConnected)return;buzz(18+k*4);FX.kana({x:innerWidth/2+(Math.random()-.5)*140,y:innerHeight*.42},'ゴ',1,40,.55)},at)});
 setTimeout(()=>{if(!e.isConnected){SENSE.busy=false;return}buzz([90,40,160]);Snd.play('summon',{g:.8});const u=users().find(q=>q.stand===s.id);e.classList.add('found');e.style.setProperty('--c',s.look?.glow||'#ffc21a');e.style.setProperty('--g',s.look?.g1||'#2a1a3d');
  e.innerHTML=`<a class="sn-hit" href="#stand-${esc(s.id)}"><span class="sn-fig"><img src="${figOf(s)}" alt=""></span><span class="sn-tx"><em>It's close.</em><b class="face-${esc(s.look?.face||'slab')}">${esc(showName(s))}</b>${u?`<small>${esc(u.name)} is near</small>`:''}</span></a><button type="button" class="sn-x" aria-label="Close">×</button>`;
  FX.burst({x:innerWidth/2,y:innerHeight*.45},34,800);const shut=()=>{e.classList.add('off');setTimeout(()=>e.remove(),300);SENSE.busy=false};$('.sn-x',e).onclick=shut;$('.sn-hit',e).onclick=()=>{SENSE.busy=false;e.remove()};setTimeout(()=>e.isConnected&&shut(),7000)},at+300)}
senseStart();

/* ---------- now and then, while you look around, somebody notices you ---------- */
/* rare on purpose: never on a first visit, never in the first minutes, at most once a visit and once a day, never while reading, writing or fighting */
const ENC={k:'stand-meet',views:0,since:performance.now(),done:false};
const encSet={get(){try{return JSON.parse(localStorage.getItem(ENC.k)||'{}')}catch{return{}}},put(v){try{localStorage.setItem(ENC.k,JSON.stringify({...this.get(),...v}))}catch{}}};
{const m=encSet.get(),today=new Date().toISOString().slice(0,10);if(!m.first)encSet.put({first:today});ENC.today=today;ENC.old=m.first&&m.first!==today}
function encounterMaybe(){if(ENC.done||!ENC.old)return;const m=encSet.get();if(m.never||m.day===ENC.today)return;ENC.views++;
 if(ENC.views<4||performance.now()-ENC.since<150000||!/^(archive|users|stand|user)$/.test(view.name)||layers.length||document.hidden||$('.sn-card,.ec-card')||document.activeElement?.matches?.('input,textarea,[contenteditable]'))return;
 if(Math.random()>.35)return;ENC.done=true;encSet.put({day:ENC.today});setTimeout(()=>{if(/^(archive|users|stand|user)$/.test(view.name)&&!layers.length)encounter()},2500+Math.random()*4000)}
function encounter(){const U=users().filter(u=>u.stand&&find(u.stand)&&!find(u.stand).legend),pageU=view.name==='user'?who():view.name==='stand'?users().find(u=>u.stand===who()?.id):null,pool=U.filter(u=>u!==pageU);if(!pool.length)return;
 const u=pool[Math.floor(Math.random()*pool.length)],s=find(u.stand),me=pageU&&find(pageU.stand)?pageU:U.filter(q=>q!==u)[Math.floor(Math.random()*(U.length-1))];if(!me)return;
 const vs=u.lines?.vs?.[me.id],intro=u.lines?.intro,line=typeof vs==='string'?vs:Array.isArray(vs)?vs[0]:Array.isArray(intro)&&intro.length?intro[Math.floor(Math.random()*intro.length)]:'';
 const pl=Duel.homeOf(s.id)?.id||'rooftop',href='#'+Duel.relink({a:find(me.stand).id,au:me.id,b:s.id,bu:u.id,pl,seed:Math.floor(Math.random()*4294967295).toString(36)});if(href==='#')return;
 const e=document.createElement('aside');e.className='ec-card';e.style.setProperty('--c',u.look?.glow||'#ffc21a');e.style.setProperty('--g',u.look?.g1||'#2a1a3d');e.setAttribute('aria-label',u.name+' noticed you');
 e.innerHTML=`<span class="ec-fig"><img src="${figOf(u)}" alt=""></span><div class="ec-tx"><em>Stand users attract each other</em><b>${esc(u.name)}</b><small>and ${esc(showName(s))} noticed ${esc(me.name.split(' ')[0])}</small>${line?`<q>${esc(line)}</q>`:''}<div class="ec-b"><a class="slab" href="${esc(href)}">Fight</a><button type="button" class="lnk" data-x>Not now</button><button type="button" class="lnk ec-no" data-never>Don't ask again</button></div></div>`;
 document.body.append(e);Snd.play('menace2',{g:.5});FX.kana({x:innerWidth-120,y:innerHeight-160},'ゴゴ',3,60,.6);
 const shut=()=>{e.classList.add('off');setTimeout(()=>e.remove(),350)};e.onclick=ev=>{if(ev.target.closest('[data-x]'))shut();else if(ev.target.closest('[data-never]')){encSet.put({never:1});shut()}else if(ev.target.closest('a'))setTimeout(()=>e.remove(),50)};setTimeout(()=>e.isConnected&&!e.matches(':hover,:focus-within')&&shut(),11000)}
addEventListener('hashchange',()=>{$('.ec-card')?.remove();setTimeout(encounterMaybe,600)});
