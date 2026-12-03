/* ===== PHONE: a layout of its own. On anything wider than 700px nothing in here adds, changes or listens for a thing on the page. ===== */
const PHI={back:'<path d="M14 2L2 14l12 12v-7h12V9H14Z"/>',
 stands:'<path d="M14 1l3.4 8.6 9.2.5-7.1 5.9 2.4 9L14 20l-7.9 5 2.4-9L1.4 10.1l9.2-.5Z"/>',
 users:'<path d="M6 8.6C6 4.4 9 2 13.6 2c4 0 6.6 2 7 5l4.6 1.6-1 2.2-3.4-.4C20 14.6 17.6 17 14 17c-4.8 0-7.6-3.6-8-8.4ZM2 27c.6-5.6 4.6-8.6 12-8.6S25.4 21.4 26 27Z"/>',
 draw:'<path d="M3 6.500L13.400 3l2 5.800h-4.600v13.600L9 23Z" opacity=".55"/><path d="M12.500 8h13v18h-13Z"/><path d="M19 11.500l1.500 3.600 3.800.2-2.900 2.500.9 3.800-3.300-2.100-3.300 2.100.9-3.800-2.900-2.500 3.800-.2Z" fill="var(--ink)"/>',
 add:'<path d="M11 2h7l-.8 9.200H26l-.6 6h-8.700L16 26H9l.8-8.800H1.600l.6-6h8Z"/>',
 pages:'<path d="M2 4.500C6 2.600 10 3 13 5v19.500C10 22.600 6 22.400 2 24ZM26 4.500C22 2.600 18 3 15 5v19.500c3-1.900 7-2.100 11-.5Z"/>',
 more:'<path d="M5 8l5 6-5 6-5-6ZM14 8l5 6-5 6-5-6ZM23 8l5 6-5 6-5-6Z"/>',
 swap:'<path d="M9 2L1 9l8 7v-4.500h13V6.500H9ZM19 12l8 7-8 7v-4.500H6v-5h13Z"/>',
 menu:'<path d="M3 5h22v4.400H3ZM3 11.800h22v4.400H3ZM3 18.600h22V23H3Z"/>',
 eye:'<path d="M0 14C5 6 9 4 14 4s9 2 14 10c-5 8-9 10-14 10S5 22 0 14Z"/><circle cx="14" cy="14" r="5.600" fill="var(--ink)"/><circle cx="14" cy="14" r="2.200"/>'};
const phNav=navigator;let hap=true;try{hap=localStorage.getItem('stand-haptics')!=='off'}catch{}
const buzz=p=>{if(!hap||!phone()||still()||!phNav.vibrate||!phNav.userActivation?.hasBeenActive)return;try{phNav.vibrate(p)}catch{}};
/* what you hear hard, you also feel */
for(const[k,p]of Object.entries({thud:18,stamp:9,lock:8,crack:[16,24,34],strike:[8,30,40],heart:[22,90,16],slash:10,coin:8})){const f=Snd.syn[k];Snd.syn[k]=v=>{buzz(p);return f(v)}}
{const f=Snd.play;Snd.play=(n,o)=>{if(n==='kaboom')buzz([34,30,90]);else if(/^punch/.test(n))buzz(13);return f(n,o)}}

/* ---- things that slide over the page: each one is a step the phone's own back button undoes ---- */
const layers=[];let seekY=0;
function layer(shut,state={}){layers.push({shut});history.pushState({...state,layer:layers.length},'')}
addEventListener('popstate',e=>{const n=/^#?(archive|users)?$/.test(location.hash)||e.state?.layer?e.state?.layer||0:0;while(layers.length>n)layers.pop().shut(location.hash)});
function sheet(title,fill,cls=''){let s=$('#sheet');if(!s){s=document.createElement('div');s.id='sheet';s.innerHTML='<div class="scrim"></div><div class="shb" role="dialog" aria-modal="true"><button type="button" class="shx" aria-label="Close"></button><h2></h2><div class="shc"></div></div>';document.body.append(s);
    $('.scrim',s).onclick=$('.shx',s).onclick=()=>history.back();
    const b=$('.shb',s);let y0=0,dy=0,live=false;b.addEventListener('touchstart',e=>{live=b.scrollTop<=0;y0=e.touches[0].clientY;dy=0},{passive:true});b.addEventListener('touchmove',e=>{if(!live)return;dy=e.touches[0].clientY-y0;if(dy<0||b.scrollTop>0){dy=0;b.style.translate='';return}b.style.translate='0 '+dy+'px'},{passive:true});
    b.addEventListener('touchend',()=>{if(dy>90)history.back();b.animate([{translate:'0 '+dy+'px'},{translate:'0 0'}],{duration:180});b.style.translate='';live=false})
    s.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();replaced=true;location.replace(a.getAttribute('href'))}})}
  s.className=cls;const x=who();s.style.cssText=x?(x.kind==='user'?uvars(x):vars(x)):'';$('h2',s).textContent=title;const c=$('.shc',s);c.replaceChildren();fill(c);$('.shb',s).scrollTop=0;void s.offsetWidth;s.classList.add('on');document.body.classList.add('sheeted');Snd.syn.paper();buzz(8);
  layer(()=>{s.classList.remove('on');document.body.classList.remove('sheeted');Snd.syn.paper()})}

/* ---- the dock ---- */
const dk=(k,label,o={})=>`<${o.href?`a href="#${o.href}"`:'button type="button"'} class="dk ${o.on?'on':''}" data-d="${k}" ${o.on?'aria-current="page"':''}><svg viewBox="0 0 28 28" aria-hidden="true">${PHI[o.icon||k]}</svg><span>${label}</span></${o.href?'a':'button'}>`;
const core=(label,inner,cls='')=>`<button type="button" class="core ${cls}" data-d="core" aria-label="${label}"><i>${inner}</i><span>${label}</span></button>`;
const burst=`<svg class="cb" viewBox="0 0 100 100" aria-hidden="true"><path d="${star(50,50,50,40,14)}" fill="var(--ink)"/><path d="${star(50,50,43,34,14)}" fill="var(--dc)"/></svg>`;
const trail=[];let replaced=false;
function phTrail(){const h=location.hash||'#archive';if(replaced)trail[trail.length-1]=h;else if(trail[trail.length-2]===h)trail.pop();else if(trail[trail.length-1]!==h)trail.push(h);replaced=false}
function phBack(){Snd.syn.rewind();Snd.play('skip',{g:.45});if(trail.length>1)history.back();else location.hash=/user/.test(view.name)?'users':'archive'}
function phRoute(){if(!phone()){$('#dock')?.remove();$('#pbar')?.remove();$('#home')?.remove();$('#sheet')?.remove();layers.length=0;document.body.classList.remove('seek','sheeted');return}
  phInstall();phTrail();$('#sheet')?.classList.remove('on');document.body.classList.remove('sheeted');
  let d=$('#dock');if(!d){d=document.createElement('nav');d.id='dock';d.setAttribute('aria-label','Main');document.body.append(d);dockEvents(d)}
  const n=view.name,x=who(),seek=document.body.classList.contains('seek');d.className='d-'+n;d.style.cssText=x?(x.kind==='user'?uvars(x)+';--dc:var(--gl)':vars(x)+';--dc:var(--gl)'):'';
  if(n==='archive'){const u=ui.tab==='users',add=store.owner;
    d.innerHTML=dk('stands','Stands',{href:'archive',on:!u})+dk('users','Users',{href:'users',on:u})+core(seek?'Close':'Search',`<svg class="ca" viewBox="-6 -8 262 206" aria-hidden="true">${arrowHead()}</svg>`,seek?'x':'')+dk('menu','Menu')+'<b class="slot">Sound</b>'}
  else if(n==='stand'&&x)d.innerHTML=dk('back','Back')+dk('pages','Pages')+core('Hold',burst+em(x,'var(--ink)','var(--dc)',46),'hold')+dk('more','More')+'<b class="slot">Sound</b>';
  else if(n==='user'&&x){const st=find(x?.stand);d.innerHTML=dk('back','Back')+dk('pages','Pages')+core(st?'Summon':'Poke',burst+em(x,'var(--ink)','var(--dc)',46),'')+dk('more','More')+'<b class="slot">Sound</b>'}
  else if(n==='page'||n==='duel'&&/^#duel\/(road|legends)/.test(location.hash))d.innerHTML=dk('back','Back')+dk('stands','Stands',{href:'archive'})+core('Duel',burst+'<b class="dkj" aria-hidden="true">決</b>','vsc')+dk('menu','Menu')+'<b class="slot">Sound</b>';
  else if(n==='duel')d.innerHTML=dk('back','Back')+dk('swap',location.hash==='#duel/cup'?'Skip':'Swap')+core('Fight',burst+'<b class="dkj" aria-hidden="true">決</b>','vsc')+dk('draw','Random')+'<b class="slot">Sound</b>';
  else d.innerHTML=dk('back','Back')+dk('pages','Parts')+core('Save',`<svg class="ca" viewBox="-6 -8 262 206" aria-hidden="true">${arrowHead()}</svg>`,'')+dk('eye','Preview')+'<b class="slot">Sound</b>';
  /* a ribbon straight back to the wall, from anywhere that is not it */
  let hm=$('#home');if(n==='archive')hm?.remove();else{if(!hm){hm=document.createElement('a');hm.id='home';hm.innerHTML=`<svg viewBox="0 0 28 28" aria-hidden="true">${PHI.stands}</svg><span>Archive</span>`;hm.onclick=e=>{e.preventDefault();Snd.syn.rewind();buzz(10);document.activeElement?.blur?.();location.hash=hm.getAttribute('href').slice(1)};document.body.append(hm)}hm.href='#'+(ui.tab==='users'?'users':'archive');hm.style.cssText=x?(x.kind==='user'?uvars(x):vars(x)):'';hm.className='h-'+n}
  if(!/^(stand|user)$/.test(n)||!x)$('#pbar')?.remove();
  barColour(n==='duel'?INK:n==='archive'||/form/.test(n)?(ui.tab==='users'?C_USERS:C_HOME)[0]:x?x.look.g1:INK);
  document.body.classList.remove('low')}
/* the browser's own bar takes the colour of whatever is on screen */
function barColour(c){let m=$('meta[name=theme-color]');if(!m){m=document.createElement('meta');m.name='theme-color';document.head.append(m)}if(m.content!==c)m.content=c}
function drawOne(){const l=matches();if(!l.length)return;const u=ui.tab==='users',x=l[Math.floor(Math.random()*l.length)];
  const a=$('#dock .ca');buzz([10,20,60]);Snd.syn.strike();Snd.play('summon');
  if(a&&!still()){a.animate([{translate:'0 0'},{translate:'0 10px',offset:.2},{translate:'0 -120vh'}],{duration:460,easing:'cubic-bezier(.7,0,.9,.5)'});FX.lines({x:innerWidth/2,y:innerHeight},460,pal[2],50)}
  setTimeout(()=>location.hash=(u?'user-':'stand-')+x.id,still()?0:300)}
function dockEvents(d){let t=0,charged=false,down=false,skip=-999;
  const charge=()=>{charged=true;d.classList.add('charge');Snd.syn.rise();buzz([12,50,12,40,12,30,12,20,12]);(function f(){if(!charged||!down)return;FX.aura({x:innerWidth/2,y:innerHeight-30},60,3);setTimeout(f,120)})()};
  d.addEventListener('pointerdown',e=>{const c=e.target.closest('[data-d]');if(!c)return;buzz(8);
    if(c.dataset.d!=='core')return;down=true;charged=false;
    if(view.name==='archive'&&!document.body.classList.contains('seek'))t=setTimeout(charge,340);
    else if(view.name==='stand'){const s=here();if(s&&!rush){const p={x:innerWidth/2,y:innerHeight*.42};rushStart(s,p);if(rush)rush.pin=true;d.classList.add('charge')}}});
  const up=ok=>{if(!down)return;down=false;clearTimeout(t);d.classList.remove('charge');const was=charged;charged=false;
    if(ok&&was&&view.name==='archive'){skip=performance.now();drawOne()}};
  addEventListener('pointerup',e=>up(!!e.target.closest?.('#dock .core')));addEventListener('pointercancel',()=>up(false));
  d.addEventListener('contextmenu',e=>e.preventDefault());
  d.addEventListener('click',e=>{const c=e.target.closest('[data-d]');if(!c)return;const k=c.dataset.d;
    if(layers.length&&k!=='core'&&!document.body.classList.contains('seek')){e.preventDefault();history.back();if(k==='pages'||k==='more'||k==='eye'||k==='menu')return;}
    if(k==='back')return setTimeout(phBack,layers.length?60:0);
    if(view.name==='page'||$('.vs-road,.vs-gal')||view.name==='duel'&&location.hash==='#duel/road'){if(k==='core')$('#vagain')?$('#vagain').click():location.hash='duel';return}
    if(view.name==='duel'){if($('.vs-cup')){if(k==='draw')$('#cnew')?.click();if(k==='swap')$('#cskip')?.click();if(k==='core')($('#cgo')||$('#cnew2'))?.click();return}if(k==='draw')($('#vrand')||$('.ve-b a:nth-child(3)'))?.click();if(k==='swap')($('#vswap')||$('.ve-b a:nth-child(2)'))?.click();if(k==='core')($('#vgo')||$('#vagain'))?.click();return}
    if(k==='draw')return drawOne();
    if(k==='stands'||k==='users'){if(c.classList.contains('on')&&!document.body.classList.contains('seek')){e.preventDefault();scrollTo({top:0,behavior:'smooth'});Snd.syn.whoosh(-1)}return}
    if(k==='pages')return phPages();
    if(k==='more')return sheet(who()?.name||'',c=>{if(phActs)c.append(phActs);const m=document.createElement('div');m.className='mn-in';m.innerHTML='<h3>Everywhere else</h3><div></div>';c.append(m);menuFill(m.lastChild)},'acts');
    if(k==='menu')return menuOpen();
    if(k==='eye'){const p=$('#prev');return sheet('Preview',c=>{c.append(p);requestAnimationFrame(()=>fitAll(p))},'prevs')}
    if(k==='core'){if(view.name==='archive'){if(performance.now()-skip<700)return;if(document.body.classList.contains('seek'))history.back();else openSeek()}else if(view.name==='user'){const u=who(),st=find(u?.stand);if(st){Snd.play('summon',{late:1500});FX.burst({x:innerWidth/2,y:innerHeight-60},30,760);location.hash='stand-'+st.id}else{ptr=centre();const f=$('.ufig');f&&poke(f)}}
      else if(/form/.test(view.name))$('#save')?.click()}})}
/* ---- search: the arrow comes up, the wall becomes a list ---- */
function openSeek(){if(view.name!=='archive')return;seekY=scrollY;document.body.classList.add('seek');layer(shutSeek,{seek:1});scrollTo(0,0);fitAll($('#grid'));Snd.syn.slash();const q=$('#q');q&&q.focus({preventScroll:true});phRoute()}
function shutSeek(to){if(to&&!/^#?(archive|users)?$/.test(to))return;document.body.classList.remove('seek');if(view.name!=='archive')return;ui.q='';ui.kind='';const q=$('#q');if(q){q.value='';q.blur()}$$('.chip').forEach(x=>x.classList.toggle('on',!x.dataset.k));paintGrid();fitAll($('#grid'));scrollTo(0,seekY);phRoute()}
/* before and after the archive is drawn */
function phPre(){if(!phone())return;const s=!!history.state?.seek;document.body.classList.toggle('seek',s);if(s&&!layers.length)layers.push({shut:shutSeek});if(!s){ui.q='';ui.kind=''}}
/* a manga page for one column of thumb: one wide panel, then a leaning pair */
function phGrid(list,make){let o='',i=0,r=0;while(i<list.length){const two=r%2===1&&list.length-i>1;
    if(two){const k=[6,-7,8,-5][(r>>1)%4];o+=make(list[i],{cls:'kt hasr',style:`--i:${i+1};--r:${k}px;--l:0px`});i++;o+=make(list[i],{cls:'kt hasl',style:`--i:${i+1};--l:${k}px;--r:0px`});i++}
    else{o+=make(list[i],{cls:'kw'+((r>>1)%2?' flip':''),style:`--i:${i+1};--l:0px;--r:0px`});i++}r++}
  return o}
let litIO,bandT;
function phArchive(){
  const t=document.createElement('div');t.className='tape pht';t.setAttribute('aria-hidden','true');const u=ui.tab==='users';
  const line=['Hold the arrow and it chooses','★','Best with sound on','✦',u?'Tap a face':'Tap a panel','★','Turn pages with a swipe','✦','Shake to sense a Stand','★'].map(x=>x.length<2?`<i>${x}</i>`:`<span>${x}</span>`).join('').repeat(3);t.innerHTML=`<div>${line}${line}</div>`;$('.mast').after(t);
  const q=$('#q');q.placeholder=u?'Name or Stand':'Name or ability';q.enterKeyHint='search';
  const f=$('.foot p');if(f&&store.owner)f.textContent='Open a Stand and press More to change its picture, edit it or delete it. Everything is saved to GitHub.';
  for(const n of $$('.mpn b')){let z=parseFloat(getComputedStyle(n).fontSize);while(n.scrollWidth>n.clientWidth+1&&z>15)n.style.fontSize=(z-=1.5)+'px'}
  clearInterval(bandT);let b=0;const bands=$$('.mp');if(bands.length&&!still())bandT=setInterval(()=>{if(view.name!=='archive'||document.hidden||scrollY>innerHeight*.7||document.body.classList.contains('seek'))return;bands.forEach((m,i)=>m.classList.toggle('lit',i===b));b=(b+1)%bands.length},1900)}
/* whatever panel is under your eyes comes alive, as it does under a mouse */
function phLit(){litIO?.disconnect();if(!phone()||!('IntersectionObserver'in window))return;litIO=new IntersectionObserver(es=>{let n=0;for(const e of es){e.target.classList.toggle('lit',e.isIntersecting);if(e.isIntersecting&&!n++&&Date.now()-born>1800&&!document.body.classList.contains('seek')){const s=cardOf(e.target);s&&Snd.pluck(s,0,.1);buzz(5)}}},{rootMargin:'-44% 0px -44% 0px'});$$('#grid .card').forEach(c=>litIO.observe(c))}

/* ---- a Stand's page ---- */
let phActs=null;
function phProfile(x){if(!phone())return;const u=x.kind==='user',list=u?users():all(),i=list.findIndex(y=>y.id===x.id);
  phActs=$('.ptop .pbtn');phActs.remove();
  if(navigator.share){const b=document.createElement('button');b.className='slab plain';b.type='button';b.textContent='Share';b.onclick=()=>navigator.share({title:x.name+' · Stand Archive',text:x.name,url:location.href}).catch(()=>{});phActs.prepend(b)}
  const hero=$('.hero,.uh');if(u){const t=$('.utx'),w=document.createElement('div');w.className='utp';w.append(...[...t.children].slice(1));t.append(w)}
  if(list.length>1){const nx=list[(i+1)%list.length],pv=list[(i-1+list.length)%list.length];hero.insertAdjacentHTML('beforeend',`<span class="edge l" style="${u?uvars(pv):vars(pv)}" aria-hidden="true"><b>${esc(showName(pv))}</b></span><span class="edge r" style="${u?uvars(nx):vars(nx)}" aria-hidden="true"><b>${esc(showName(nx))}</b></span>`);hero.dataset.next=nx.id;hero.dataset.prev=pv.id;phNudge(hero)}
  const a=$('.aps');if(a){a.className='aps scope';a.innerHTML=`<span class="sck" aria-hidden="true">外見</span><span class="sct" aria-hidden="true"></span>${x.art?`<span class="scp frb">${pic(x,'scope').replace('class="fr"','class="fr scf2"')}</span>`:`<img class="scf" src="${artSrc(x)}" alt="">`}<span class="scl"><i></i><em></em></span><span class="sch">Drag the glass</span>`;scope(a,x)}
  /* ability names are set like posters: one or two words to a line, each as wide as the page */
  for(const n of $$('.main .sn,.sub .sn',app)){const f=[...n.classList].find(c=>c.startsWith('face-')),l=nameLines({name:n.textContent.trim(),look:{face:f.slice(5)}});let w=0;n.dataset.fit='';n.innerHTML=l.map(t=>`<span><span class="ln">${t.split(' ').map(y=>`<span class="wd" style="--w:${w++}">${esc(y)}</span>`).join(' ')}</span></span>`).join('')}
  fitAll();phHero();const ph=$('.phint');if(ph)ph.textContent='Tap a grade to see it proven';
  phBar()}
/* the glass: drag it over the figure to look closer; left alone, it wanders */
function scope(box,s){const im=$('.scf,.scf2',box),l=$('.scl',box),g=$('i',l),Z=3.1;let x=.5,y=.12,tx=.5,ty=.12,hold=false,raf=0,seen=false,free=0,wp=0;const WP=[[.5,.1],[.36,.26],[.64,.34],[.5,.2],[.3,.48],[.56,.62],[.5,.09]];
  const size=()=>{const b=box.getBoundingClientRect(),n=im.naturalWidth/im.naturalHeight||1,iw=im.clientWidth,ih=im.clientHeight,w=Math.min(iw,ih*n),h=w/n;const px=im.parentNode===box?0:im.parentNode.offsetLeft,py=im.parentNode===box?0:im.parentNode.offsetTop;return{w,h,ox:px+im.offsetLeft+(iw-w)/2,oy:py+im.offsetTop+(ih-h),R:l.offsetWidth/2}};let m=null;
  const put=()=>{const cx=m.ox+x*m.w,cy=m.oy+y*m.h;l.style.transform=`translate(${(cx-m.R).toFixed(1)}px,${(cy-m.R).toFixed(1)}px)`;g.style.backgroundPosition=`${(m.R-x*m.w*Z).toFixed(1)}px ${(m.R-y*m.h*Z).toFixed(1)}px`};
  const frame=()=>{raf=0;if(!box.isConnected||!seen)return;if(!hold&&performance.now()>free){if(Math.abs(tx-x)+Math.abs(ty-y)<.012){free=performance.now()+700;[tx,ty]=WP[++wp%WP.length]}}
    const k=hold?.35:.035;x+=(tx-x)*k;y+=(ty-y)*k;put();raf=requestAnimationFrame(frame)};
  const go=()=>{m=size();g.style.backgroundImage=`url("${im.src}")`;g.style.backgroundSize=`${m.w*Z}px ${m.h*Z}px`;put();if(seen&&!raf&&!still())raf=requestAnimationFrame(frame)};
  if(im.classList.contains('fr')){const f=anatomyNow(im.getAttribute('src'));if(f?.face){WP[0]=WP[6]=[f.face.x/f.W,f.face.y/f.H];WP[3]=[f.face.x/f.W,Math.min(.9,f.face.y/f.H+.1)];x=WP[0][0];y=WP[0][1]}im.addEventListener('seat',go);im.addEventListener('load',go)}if(im.complete&&im.naturalWidth)go();else im.onload=go;
  if('IntersectionObserver'in window)new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(seen)go()}).observe(box);
  addEventListener('resize',function r(){if(!box.isConnected)return removeEventListener('resize',r);go()});
  const at=e=>{const b=box.getBoundingClientRect();tx=Math.max(0,Math.min(1,(e.clientX-b.left-m.ox)/m.w));ty=Math.max(0,Math.min(1,(e.clientY-b.top-m.oy-70)/m.h));if(still()){x=tx;y=ty;put()}};
  l.addEventListener('pointerdown',e=>{if(!m)return;hold=true;l.setPointerCapture(e.pointerId);l.classList.add('on');box.classList.add('used');Snd.syn.lock();at(e);e.preventDefault()});
  l.addEventListener('pointermove',e=>{if(!hold)return;const ox=tx,oy=ty;at(e);if((Math.floor(tx*9)!==Math.floor(ox*9)||Math.floor(ty*14)!==Math.floor(oy*14)))buzz(3)});
  for(const ev of['pointerup','pointercancel'])l.addEventListener(ev,()=>{hold=false;l.classList.remove('on');free=performance.now()+2600})}
/* where you are in the file, along the top like a story */
const CHN=e=>e.matches('.hero,.uh')?['Cover','表紙']:e.matches('.app')?['Appearance','外見']:e.matches('.main')?['Main Ability','能力']:e.matches('.sub')?[$('.sn',e)?.textContent||'Secondary Ability','副能力']:e.matches('.lim')?['Limitations','弱点']:e.matches('.prm,.usec')?['Parameters','測定']:e.matches('.hmg')?['Own ground','本拠']:e.matches('.rqm')?['Requiem','鎮魂歌']:e.matches('.ovr')?['Overall','総評']:e.matches('.utwo')?['The person','人物']:e.matches('.ext')?[$('.sk',e)?.textContent||'More','記録']:['More','記録'];
function phHero(){const h=$('.hero .hid');if(h&&phone()){const H=$('.hero');H.style.setProperty('--hb',h.offsetHeight+'px');H.style.setProperty('--hk',H.getBoundingClientRect().bottom-h.getBoundingClientRect().top+'px')}}
addEventListener('resize',()=>setTimeout(phHero,160));document.fonts?.addEventListener?.('loadingdone',phHero);
let parts=[],partNow=-1;
function phBar(){parts=$$('.hero,.uh,.sec',app);partNow=-1;let b=$('#pbar');if(!b){b=document.createElement('div');b.id='pbar';b.setAttribute('aria-hidden','true');document.body.append(b)}b.innerHTML=parts.map(()=>'<i><b></b></i>').join('');const x=who();b.style.cssText=x.kind==='user'?uvars(x):vars(x);phScroll()}
function phScroll(){const b=$('#pbar');if(!b||!parts.length||!parts[0].isConnected)return;const y=innerHeight*.5;let cur=0;parts.forEach((p,i)=>{const r=p.getBoundingClientRect(),k=Math.max(0,Math.min(1,(y-r.top)/Math.max(1,r.height)));if(r.top<y)cur=i;const e=b.children[i]?.firstChild;if(e)e.style.transform=`scaleX(${i===0&&scrollY<4?.06:k.toFixed(3)})`});
  if(cur!==partNow){partNow=cur;const t=$('#dock [data-d=pages] span');if(t)t.textContent=cur?CHN(parts[cur])[1]:'Pages';const c=getComputedStyle(parts[cur]).backgroundColor;barColour(/rgba\(0, 0, 0, 0\)/.test(c)?INK:c)}}
let psT=0,awayY=0;addEventListener('scroll',()=>{if(psT||!phone())return;psT=requestAnimationFrame(()=>{psT=0;if(/^(stand|user)$/.test(view.name))phScroll();else if(/form/.test(view.name))phJump();const y=scrollY;if(Math.abs(y-awayY)>9){document.body.classList.toggle('away',y>awayY&&y>140);awayY=y}})},{passive:true});
function phPages(){const form=/form/.test(view.name),list=form?$$('.forge .fs:not([hidden])'):parts;
  sheet(form?'Parts':'Pages',c=>{c.innerHTML=list.map((p,i)=>{const[n,k]=form?[($('h2,.fl',p)?.textContent||'Part'),String(i+1)]:CHN(p);return`<button type="button" class="pgl ${!form&&i===partNow?'on':''}"><b>${k}</b><span>${esc(n)}</span></button>`}).join('');
    $$('.pgl',c).forEach((b,i)=>b.onclick=()=>{Snd.syn.slash();buzz(10);history.back();setTimeout(()=>{const y=list[i].getBoundingClientRect().top+scrollY-(form?64:0);scrollTo({top:y,behavior:still()?'auto':'smooth'})},80)})},'pgs')}

/* ---- swipe the cover to turn to the next one ---- */
let sw=null;const swSet=(h,v)=>h.style.setProperty('--sw',v.toFixed(4));
document.addEventListener('pointerdown',e=>{if(!phone()||e.pointerType==='mouse'||turning||!/^(stand|user)$/.test(view.name))return;const h=e.target.closest?.('.hero,.uh');if(!h||!h.dataset.next||e.clientX<20||e.clientX>innerWidth-20||e.target.closest('a,button'))return;sw={x:e.clientX,y:e.clientY,h,on:false,dx:0,t:performance.now()}});
addEventListener('pointermove',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
  if(!sw.on){if(rush||Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){sw=null;return}if(Math.abs(dx)<12)return;sw.on=true;clearTimeout(rushT);sw.h.classList.add('swiping')}
  const was=Math.abs(sw.dx)>90;sw.dx=dx;swSet(sw.h,dx/innerWidth);const far=Math.abs(dx)>90;if(far!==was){buzz(far?14:6);Snd.syn.tap()}sw.h.classList.toggle('far',far)},{passive:true});
const swEnd=ok=>{const s=sw;sw=null;if(!s||!s.on)return;const fast=Math.abs(s.dx)>40&&performance.now()-s.t<240;s.h.classList.remove('swiping','far');
  if(ok&&(Math.abs(s.dx)>90||fast)){Snd.play('tresume',{g:.5});const dir=s.dx<0?-1:1;let v=s.dx/innerWidth;(function f(){v+=dir*.09;swSet(s.h,v);if(Math.abs(v)<1.3&&s.h.isConnected)requestAnimationFrame(f)})();replaced=true;location.replace('#'+(view.name==='user'?'user-':'stand-')+(dir<0?s.h.dataset.next:s.h.dataset.prev));return}
  let v=s.dx/innerWidth,k=0;(function f(){k+=(0-v)*.2;k*=.72;v+=k;if(Math.abs(v)+Math.abs(k)<.002)v=0;swSet(s.h,v);if(v&&s.h.isConnected&&!sw)requestAnimationFrame(f)})()};
addEventListener('pointerup',()=>swEnd(true));addEventListener('pointercancel',()=>swEnd(false));

/* the first time, the cover leans over to show that it turns */
function phNudge(h){try{if(still()||localStorage.getItem('stand-turned'))return;localStorage.setItem('stand-turned','1')}catch{return}setTimeout(()=>{if(!h.isConnected||sw||rush)return;const t0=performance.now();(function f(){const k=Math.min(1,(performance.now()-t0)/900);swSet(h,-.16*Math.sin(Math.PI*k)*(1-k*.3));if(k<1&&h.isConnected&&!sw)requestAnimationFrame(f);else if(!sw)swSet(h,0)})()},2300)}

/* ---- hold the dock's burst anywhere in the file: if the cover is out of sight the Stand comes to you ---- */
function phRush(s){const h=$('.hero'),b=h?.getBoundingClientRect();if(b&&b.bottom>innerHeight*.62)return $('.hart');
  $('.summon')?.remove();const o=document.createElement('div');o.className='summon';o.style.cssText=vars(s);o.innerHTML=`<span class="smg"></span><span class="smh"></span><div class="sma ${isCut(s)?'':'photo'}${kcls(s)}">${s.art?pic(s,'summon'):`<img src="${artSrc(s)}" alt="">`}</div>`;document.body.append(o);return $('.sma',o)}
const phStage=()=>$('.summon')||$('.hero');
function phRushEnd(){const o=$('.summon');if(!o)return;setTimeout(()=>{o.classList.add('out');setTimeout(()=>o.remove(),still()?0:420)},still()?500:1150)}

/* ---- tilt: the layers move with the phone in your hand ---- */
let gB=null,scrolled=0;addEventListener('scroll',()=>scrolled=performance.now(),{passive:true});
function gyro(e){if(!phone()||still()||e.gamma==null||performance.now()-scrolled<160||!/^(archive|stand|user)$/.test(view.name))return;const g=Math.max(-40,Math.min(40,e.gamma)),b=e.beta;gB=gB==null?b:gB+(b-gB)*.02;const nx=-Math.max(-1,Math.min(1,g/20)),ny=-Math.max(-1,Math.min(1,(b-gB)/16));
  if(Math.abs(nx-D.tx)+Math.abs(ny-D.ty)<.05)return;D.tx=nx;D.ty=ny;if(!D.run){D.run=true;requestAnimationFrame(driftF)}}
let installed=false;
function phInstall(){if(installed)return;installed=true;const h=document.head,el=(t,o)=>{const e=document.createElement(t);Object.assign(e,o);h.append(e)};
  if(location.protocol!=='file:'){el('link',{rel:'manifest',href:'app.webmanifest'});el('link',{rel:'apple-touch-icon',href:'icons/apple.png'})}
  for(const[n,c]of[['mobile-web-app-capable','yes'],['apple-mobile-web-app-capable','yes'],['apple-mobile-web-app-title','Stand Archive'],['apple-mobile-web-app-status-bar-style','black-translucent']])el('meta',{name:n,content:c});
  const ask=/iP(hone|ad|od)/.test(navigator.userAgent)&&window.DeviceOrientationEvent?.requestPermission,p=$('#sndp');
  if(ask){const b=document.createElement('button');b.type='button';b.textContent='Move with the phone';b.onclick=()=>ask.call(DeviceOrientationEvent).then(r=>{if(r==='granted'){addEventListener('deviceorientation',gyro);b.remove();toast('Tilt it')}}).catch(()=>{});p.append(b)}
  else if(window.DeviceOrientationEvent)addEventListener('deviceorientation',gyro);
  if(navigator.vibrate){const b=document.createElement('button'),t=()=>b.textContent=hap?'Vibration off':'Vibration on';b.type='button';t();b.onclick=()=>{hap=!hap;try{localStorage.setItem('stand-haptics',hap?'on':'off')}catch{}t();buzz(30)};p.append(b)}}

/* ---- writing on a phone ---- */
function phForm(){if(!phone())return;
  const dz=$('#dzb')?.nextElementSibling;if(dz)dz.textContent='Tap to choose one from your photos. A transparent PNG stands free of its panel.';
  const p=$('#paste');if(p&&navigator.clipboard?.readText){const b=document.createElement('button');b.type='button';b.className='slab plain clipb';b.textContent='Paste from clipboard';b.onclick=async()=>{try{const t=await navigator.clipboard.readText();if(!t)return;p.value=t;p.dispatchEvent(new Event('input',{bubbles:true}));Snd.syn.paper()}catch{toast('Long-press the box to paste instead');p.focus()}};p.after(b)}
  const fs=$$('.forge .fs:not([hidden])'),j=document.createElement('nav');j.className='jump';j.setAttribute('aria-label','Parts of the form');j.innerHTML=`<button type="button" class="jb" aria-label="Back"><svg viewBox="0 0 28 28" aria-hidden="true">${PHI.back}</svg></button>`+fs.map(f=>`<button type="button">${esc($('h2,.fl',f)?.textContent||'Part')}</button>`).join('');
  $('.jb',j).onclick=()=>{document.activeElement?.blur?.();document.body.classList.remove('typing');phBack()};
  $$('button:not(.jb)',j).forEach((b,i)=>b.onclick=()=>{Snd.syn.blip(4+i);buzz(8);scrollTo({top:fs[i].getBoundingClientRect().top+scrollY-62,behavior:still()?'auto':'smooth'})});$('.fh').after(j);
  const m=$('#smsg');m&&new MutationObserver(()=>m.textContent&&toast(m.textContent)).observe(m,{childList:true,characterData:true,subtree:true});phJump()}
let jNow=-1;function phJump(){const j=$('.jump');if(!j)return;const fs=$$('.forge .fs:not([hidden])');let c=0;fs.forEach((f,i)=>{if(f.getBoundingClientRect().top<130)c=i});[...j.children].slice(1).forEach((b,i)=>b.classList.toggle('on',i===c));if(c!==jNow){jNow=c;const b=j.children[c+1];b&&j.scrollTo({left:b.offsetLeft-innerWidth/2+b.offsetWidth/2,behavior:'smooth'})}}
/* the dock steps aside only while the keyboard is really up; some phones close it without letting go of the field */
let typedAt=0;
window.visualViewport?.addEventListener('resize',()=>{if(!document.body.classList.contains('typing')||performance.now()-typedAt<900)return;if(innerHeight-visualViewport.height<110&&Math.abs(innerHeight-fullH)<110){document.body.classList.remove('typing');document.activeElement?.blur?.()}});
let fullH=innerHeight;addEventListener('resize',()=>{if(!document.body.classList.contains('typing'))fullH=innerHeight});
document.addEventListener('focusin',e=>{typedAt=performance.now();if(phone()&&e.target.matches?.('input:not([type=range]):not([type=color]):not([type=radio]):not([type=file]),textarea'))document.body.classList.add('typing')});
document.addEventListener('focusout',()=>document.body.classList.remove('typing'));
PHQ.addEventListener?.('change',()=>{/* turning the phone never costs the reader their place, or the writer what they typed */if(view.name==='duel'||document.body.classList.contains('reading')||/form/.test(view.name)||$('#app textarea, #app input[type=text]:not(:placeholder-shown)')){phRoute();return}if(view.name){layers.length=0;document.body.classList.remove('seek','sheeted');route(true);if(!phone())phRoute()}});
