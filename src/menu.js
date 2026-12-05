/* ---------- the menu: every room of the house from anywhere, and a finder for anybody on file ----------
   On a laptop it is a page that slides out of the left edge (the diamond above the sound one, M-free: press / or Ctrl+K).
   On a phone it is a sheet from the dock. Same rooms, same finder. */
const MENU_ROOMS=()=>{const n=all().length,m=users().length,ch=chaptersOf().length;
  return{big:[
    {h:'archive',k:'stands',t:'Stands',j:'スタンド',d:n+' on file',on:view.name==='archive'&&ui.tab!=='users'||view.name==='stand'},
    {h:'users',k:'users',t:'Stand Users',j:'スタンド使い',d:m+' on file',on:view.name==='archive'&&ui.tab==='users'||view.name==='user'},
    {h:'duel',k:'duel',t:'Duel',j:'決闘',d:'Pick two, pick a room',on:view.name==='duel'&&!/^#duel\/(road|legends|cup)/.test(location.hash)},
    {h:'story',k:'story',t:'Story',j:'物語',d:ch?ch+(ch===1?' chapter':' chapters'):'Write the first chapter',on:/^story/.test(view.id)}],
  small:[
    ['duel/road','The Road','旅路'],['duel/legends','Legends','伝説'],['duel/cup','Tournament','大会'],['records','Records','戦績'],['duel/online','Fight online','対戦'],
    ['timeline','Timeline','年表'],n>1&&['compare','Compare','比較'],m>1&&['board','Relationships','相関図'],['guide','Guide','手引'],
    store.owner&&['inbox','Requests','依頼'],store.owner&&['new','Manifest a Stand','現'],store.owner&&['newuser','Add a Stand User','人']].filter(Boolean).map(([h,t,j])=>({h,t,j,on:location.hash.slice(1).split('/').slice(0,h.split('/').length).join('/')===h}))}};
function menuFill(c,{laptop}={}){const R=MENU_ROOMS();
  c.innerHTML=`<form class="mn-f" role="search"><label class="vh" for="mnq">Find a Stand or a user</label><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="11.5" cy="11.5" r="8" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M17.4 17.4L26 26" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg><input id="mnq" type="search" autocomplete="off" spellcheck="false" placeholder="Find a Stand or a user…"><ol class="mn-r" aria-live="polite"></ol></form>
  <nav class="mn-big" aria-label="Rooms">${R.big.map(x=>`<a class="mn-b mb-${x.k} ${x.on?'on':''}" href="#${x.h}" ${x.on?'aria-current="page"':''}><b aria-hidden="true">${x.j}</b><span>${x.t}</span><em>${esc(x.d)}</em></a>`).join('')}</nav>
  <nav class="mn-sm" aria-label="More">${R.small.map(x=>`<a class="mn-s ${x.on?'on':''}" href="#${x.h}" ${x.on?'aria-current="page"':''}><b aria-hidden="true">${x.j}</b>${x.t}</a>`).join('')}</nav>
  <div class="mn-t">${all().length>1?'<button type="button" class="mn-s" data-mn="draw"><b aria-hidden="true">籤</b>Draw at random</button>':''}<button type="button" class="mn-s" data-mn="sound"><b aria-hidden="true">響</b><span>${Snd.set.mute?'Sound is off':'Sound is on'}</span></button>${phone()&&'DeviceMotionEvent'in window?'<button type="button" class="mn-s" data-mn="sense"><b aria-hidden="true">感</b><span>Sense a Stand (shake)</span></button>':''}<button type="button" class="mn-s" data-mn="owner"><b aria-hidden="true">鍵</b>${store.owner?'Owner: '+esc(store.who):'Owner'}</button></div>
  ${laptop?'<p class="mn-k"><kbd>/</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd> opens this, <kbd>Esc</kbd> closes it. On a profile, <kbd>←</kbd> <kbd>→</kbd> turn the pages.</p>':''}`;
  const q=$('#mnq',c),r=$('.mn-r',c);let hits=[];
  const norm=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'');
  const paint=()=>{const v=norm(q.value.trim());if(!v){r.replaceChildren();hits=[];c.classList.remove('finding');return}c.classList.add('finding');
    const one=f=>{const t=f.filter(Boolean).map(norm);return t.some(s=>s.startsWith(v))?3:t.some(s=>s.split(/[\s-]+/).some(w=>w.startsWith(v)))?2:t.some(s=>s.includes(v))?1:0},sc=(own,more)=>one(own)*2||one(more);
    hits=[...all().map(s=>({x:s,u:false,s:sc([s.name,showName(s),s.jp],[s.type,...usersOf(s.id).map(u=>u.name)])})),...users().map(u=>({x:u,u:true,s:sc([u.name,u.jp],[find(u.stand)?.name])}))].filter(h=>h.s).sort((a,b)=>b.s-a.s).slice(0,7);
    r.innerHTML=hits.length?hits.map((h,i)=>`<li><a href="#${h.u?'user-':'stand-'}${esc(h.x.id)}" class="${i?'':'first'}" style="${h.u?uvars(h.x):vars(h.x)}"><i aria-hidden="true"></i><b>${esc(h.u?h.x.name:showName(h.x))}</b><em>${h.u?'Stand User'+(find(h.x.stand)?' · 「'+esc(find(h.x.stand).name)+'」':''):esc(h.x.type||'Stand')+(usersOf(h.x.id)[0]?' · '+esc(usersOf(h.x.id)[0].name):'')}</em></a></li>`).join(''):'<li class="mn-no">Nobody by that name. Yet.</li>'};
  q.oninput=paint;$('.mn-f',c).onsubmit=e=>{e.preventDefault();const a=$('a',r);if(a)a.click()};
  q.onkeydown=e=>{if(e.key==='ArrowDown'){const a=$('a',r);if(a){e.preventDefault();a.focus()}}};
  r.onkeydown=e=>{const L=$$('a',r),i=L.indexOf(document.activeElement);if(e.key==='ArrowDown'&&i<L.length-1){e.preventDefault();L[i+1].focus()}if(e.key==='ArrowUp'){e.preventDefault();(i>0?L[i-1]:q).focus()}};
  c.onclick=e=>{const b=e.target.closest('[data-mn]');if(!b)return;const k=b.dataset.mn;
    if(k==='sound'){Snd.change('mute',!Snd.set.mute);sndUI();$('span',b).textContent=Snd.set.mute?'Sound is off':'Sound is on';if(!Snd.set.mute)Snd.syn.btn()}
    else if(k==='draw'){if(phone()&&view.name==='archive')return menuShut(()=>drawOne());const l=[...all().map(x=>'stand-'+x.id),...users().map(x=>'user-'+x.id)];menuShut(()=>location.hash=l[Math.floor(Math.random()*l.length)])}
    else if(k==='owner')menuShut(()=>keyPanel())
    else if(k==='sense')senseAsk().then(ok=>{if(ok)menuShut(()=>{SENSE.last=0;sense()});else $('span',b).textContent='Your phone said no'})}}
/* laptop */
let menuFrom=null;
function menuOpen(find){if(phone()){if(!$('#sheet.on'))sheet('Menu',c=>{menuFill(c);c.closest('#sheet').classList.add('mn-sheet')},'mn-sheet');if(find)setTimeout(()=>$('#mnq')?.focus(),60);return}
  let m=$('#menu');if(m&&!m.hidden){if(find)$('#mnq',m).focus();return}
  if(!m){m=document.createElement('div');m.id='menu';m.hidden=true;m.innerHTML='<div class="mn-scrim"></div><div class="mn-p" role="dialog" aria-modal="true" aria-labelledby="mnh"><header><b aria-hidden="true">目次</b><h2 id="mnh">Menu</h2><button type="button" class="mn-x" aria-label="Close the menu"></button></header><div class="mn-c"></div></div>';document.body.append(m);
    $('.mn-scrim',m).onclick=$('.mn-x',m).onclick=()=>menuShut();
    m.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();const h=a.getAttribute('href');menuShut(()=>{if(location.hash===h)scrollTo({top:0,behavior:still()?'auto':'smooth'});else location.hash=h.slice(1)})}});
    m.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();menuShut()}else if(e.key==='Tab'){const f=$$('a[href],button,input',m).filter(x=>x.offsetParent),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}},true)}
  menuFrom=document.activeElement;menuFill($('.mn-c',m),{laptop:true});m.hidden=false;void m.offsetWidth;m.classList.add('on');document.body.classList.add('menued');$('#menub')?.setAttribute('aria-expanded','true');
  Snd.syn.paper();setTimeout(()=>(find?$('#mnq',m):$('.mn-b.on',m)||$('.mn-b',m))?.focus({preventScroll:true}),still()?0:120)}
function menuShut(then){if(phone()){if($('#sheet.on'))history.back();if(then)setTimeout(then,phone()?60:0);return}
  const m=$('#menu');if(!m||m.hidden){then?.();return}m.classList.remove('on');document.body.classList.remove('menued');$('#menub')?.setAttribute('aria-expanded','false');Snd.syn.paper();
  setTimeout(()=>{m.hidden=true},still()?0:260);if(then)then();else menuFrom?.focus?.({preventScroll:true})}
{const s=$('#snd'),b=document.createElement('button');b.type='button';b.id='menub';b.setAttribute('aria-label','Menu');b.setAttribute('aria-expanded','false');b.setAttribute('aria-haspopup','dialog');
  b.innerHTML='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 6h22v4H3ZM3 12h22v4H3ZM3 18h22v4H3Z"/></svg><span>Menu</span>';b.onclick=()=>$('#menu.on')?menuShut():menuOpen();s.prepend(b)}
addEventListener('keydown',e=>{const ty=/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)||document.activeElement?.isContentEditable;
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k'){if(document.body.classList.contains('reading')||$('.se'))return;e.preventDefault();$('#menu.on')&&document.activeElement?.id==='mnq'?menuShut():menuOpen(true)}
  else if(e.key==='/'&&!ty&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('#q')&&!document.body.classList.contains('reading')&&!$('.se')&&view.name!=='duel'){e.preventDefault();menuOpen(true)}});
addEventListener('hashchange',()=>{if($('#menu.on'))menuShut(()=>{})});

/* ---------- on a laptop, a long file has a rail down its right edge: where you are, and a way to any part of it ---------- */
let railP=[],railNow=-1,railT=0;
const railName=p=>{const[n,k]=CHN(p);if(n!=='More')return[n,k];const h=$('h2,h3',p);return[(h?.textContent||n).trim().replace(/\s+/g,' ').slice(0,30),k]};
function railBuild(){let r=$('#rail');const off=()=>{r?.remove();railP=[];document.body.classList.remove('railed')};if(phone()||!/^(stand|user)$/.test(view.name))return off();
  railP=$$('.hero,.uh,.sec',app).filter(e=>e.offsetHeight>40);if(railP.length<3)return off();document.body.classList.add('railed');
  if(!r){r=document.createElement('nav');r.id='rail';r.setAttribute('aria-label','Parts of this file');document.body.append(r);
    r.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const p=railP[+b.dataset.i];if(!p)return;Snd.syn.slash();scrollTo({top:p.getBoundingClientRect().top+scrollY,behavior:still()?'auto':'smooth'})}}
  const x=who();r.style.cssText=x?(x.kind==='user'?uvars(x):vars(x)):'';railNow=-1;
  r.innerHTML=railP.map((p,i)=>{const[n,k]=railName(p);return`<button type="button" data-i="${i}" aria-label="${esc(n)}"><span><b aria-hidden="true">${esc(k)}</b>${esc(n)}</span><i></i></button>`}).join('');railScroll()}
function railScroll(){const r=$('#rail');if(!r||!railP.length||!railP[0].isConnected)return;const y=innerHeight*.45;let cur=0;railP.forEach((p,i)=>{if(p.getBoundingClientRect().top<y)cur=i});
  r.classList.toggle('in',scrollY>innerHeight*.5);if(cur!==railNow){railNow=cur;[...r.children].forEach((b,i)=>{b.classList.toggle('on',i===cur);b.toggleAttribute('aria-current',i===cur)})}}
addEventListener('scroll',()=>{if(railT||phone())return;railT=requestAnimationFrame(()=>{railT=0;railScroll()})},{passive:true});
new MutationObserver(()=>{clearTimeout(railBuild.t);railBuild.t=setTimeout(railBuild,60)}).observe(app,{childList:true});
addEventListener('resize',()=>{clearTimeout(railBuild.t);railBuild.t=setTimeout(railBuild,200)});

/* ---------- a phone on its side: the challenge screen is drawn for 600px of height, so it is scaled to the screen instead of scrolled ---------- */
const SIDEWAYS=matchMedia('(min-width:701px) and (max-height:520px)');
function fitPick(){const p=$('.vs-pick');if(!p)return;if(!SIDEWAYS.matches){p.style.zoom=p.style.width='';return}const z=Math.min(1,innerHeight/600);p.style.zoom=z;p.style.width=Math.ceil(innerWidth/z)+'px'}
new MutationObserver(fitPick).observe(app,{childList:true});addEventListener('resize',()=>setTimeout(fitPick,80));SIDEWAYS.addEventListener?.('change',fitPick);
