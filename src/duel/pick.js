/* ---------- the challenge: two halves of one page ---------- */
const ch={a:null,b:null,pl:null,want:''};
function able(){return all().filter(ready)}
function route(rest){stop();document.body.classList.remove('vsdone');const m=rest&&decodeURIComponent(rest).match(/^\/([^/]+)\/([^/]+)\/([^/]+)\/([0-9a-z]+)\.([0-9a-z]+)$/);
 if(m){const q=k=>{const[s,u]=m[k].split('~');return pair(s,u)},a=q(1),b=q(2);if(a&&b&&D.places[m[3]]){if(stamp(a,b)!==m[5])return old(a,b,m);ch.a=a;ch.b=b;ch.pl=m[3];document.title=`${a.s.name} vs ${b.s.name}`;return fight({a,b,place:m[3],seed:parseInt(m[4],36)>>>0})}
  return old(null,null,m)}
 const t=rest&&rest.match(/^\/([^/~]+)(?:~([^/]+))?$/);if(t){const p=pair(t[1],t[2]);if(p){ch.a=p;if(ch.b&&ch.b.s.id===p.s.id)ch.b=null}}
 pick()}
function old(a,b,m){app.innerHTML=`<div class="vs vs-err"><i>旧</i><h2>${a?'This fight was recorded under older rules':'This fight cannot be found'}</h2><p>${a?'A grade or the rules have changed since, so it would not end the same way.':'A fighter in it is no longer on file.'}</p><div>${a?`<a class="slab" href="#${link(a,b,m[3],Math.floor(Math.random()*4294967295))}">Fight it again</a>`:''}<a class="slab plain" href="#duel">New duel</a></div></div>`}
function pick(){
 document.title='Duel';const L=able();if(L.length){if(!ch.a||!find(ch.a.s.id))ch.a=pair(pickOf(L).id);else ch.a=pair(ch.a.s.id,ch.a.u.id);if(!ch.b||!find(ch.b.s.id)){const o=L.filter(s=>s.id!==ch.a.s.id);ch.b=pair(pickOf(o.length?o:L).id)}else ch.b=pair(ch.b.s.id,ch.b.u.id)}
 const places=Object.keys(D.places);if(!ch.pl)ch.pl=pickOf(places);pledge.v=null;
 if(!L.length){app.innerHTML='<div class="vs vs-err"><i>決闘</i><h2>No Stand is ready to fight yet</h2><a class="slab" href="#archive">Archive</a></div>';return}
 const half=i=>`<section class="vk-half h${i}" aria-label="${i?'Right':'Left'} fighter"><canvas class="vk-bg"></canvas><span class="vk-jp" aria-hidden="true"></span><canvas class="vk-fig"></canvas><div class="vk-tx"><b class="vk-n"></b><button type="button" class="vk-u"></button><span class="vk-old" hidden>Battle kit is older than the profile</span><div class="vk-d"></div></div></section>`;
 const rost=i=>`<div class="vk-r r${i}" role="group" aria-label="${i?'Right':'Left'} fighter">${all().map(s=>{const ok=ready(s);return`<button type="button" class="vk-c ${ok?'':'no'}" data-i="${i}" data-s="${esc(s.id)}" ${ok?'':'disabled'} style="--g:${s.look.g1};--f:${fieldOf(s.look)};--gl:${s.look.glow}" aria-label="${esc(s.name)}${ok?'':', not battle ready'}"><canvas width="150" height="150"></canvas><span>${ok?esc(s.name):'Not battle ready'}</span></button>`}).join('')}</div>`;
 app.innerHTML=`<div class="vs vs-pick">${half(0)}${half(1)}<div class="vk-slash" aria-hidden="true"></div>
 <div class="vk-top"><a class="slab back" href="#archive">Archive</a><span><button type="button" class="slab plain" id="vswap">Swap sides</button><button type="button" class="slab plain" id="vrand">Random</button></span></div>
 ${rost(0)}${rost(1)}
 <button type="button" class="vk-go" id="vgo"><svg viewBox="0 0 200 200" aria-hidden="true"><path class="o" d="${star(100,100,100,74,16)}"/><path class="m" d="${star(100,100,90,66,16)}"/><path class="c" d="M104 18L84 74L112 92L82 128L106 146L92 184"/></svg><i aria-hidden="true">決闘</i><b>Duel</b></button>
 <div class="vk-bot"><div class="vk-call" role="group" aria-label="Who wins?"><span>Who wins?</span><button type="button" data-w="0"></button><button type="button" data-w="1"></button></div>
 <div class="vk-pl" role="radiogroup" aria-label="Place">${[...places,'any'].map((k,n)=>{const p=D.places[k];return`<button type="button" class="vk-p" role="radio" data-p="${k}" style="--n:${n-places.length/2}">${p?'<canvas width="360" height="190"></canvas>':'<em>？</em>'}<i>${p?p.jp:'運任せ'}</i><b>${p?p.name:'Anywhere'}</b></button>`}).join('')}</div></div></div>`;
 const root=$('.vs-pick');
 $$('.vk-c',root).forEach(c=>{const s=find(c.dataset.s),x=$('canvas',c).getContext('2d');x.fillStyle=fieldOf(s.look);x.fillRect(0,0,150,150);x.fillStyle=s.look.g1;A.poly2(x,[[0,150],[0,70],[150,20],[150,150]]);x.fill();if(ready(s)){const k=LOOK(s.id);sfig({s}).then(f=>{if(f&&x.canvas.isConnected)head(x,f,k.face,150,150,c.dataset.i==='1',1)})}else{A.loadImg(ssrc(s)).then(im=>{x.filter='brightness(0)';const h=190,w=h*(im.naturalWidth||400)/(im.naturalHeight||560);x.drawImage(im,75-w/2,12,w,h);x.filter='none'}).catch(()=>{});}});
 $$('.vk-p',root).forEach(b=>{const k=b.dataset.p,c=$('canvas',b);if(c){const p=A.postcard(k,360,190,H);c.getContext('2d').drawImage(p,0,0)}b.onclick=()=>{ch.pl=k==='any'?'any':k;places_();Snd.syn.paper();S0.thud(W/2,k==='kitchen'?'pan':k==='workshop'?'anvil':'stone',9)}});
 const places_=()=>$$('.vk-p',root).forEach(b=>{const on=b.dataset.p===ch.pl;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});places_();
 root.onclick=e=>{const c=e.target.closest('.vk-c');if(c&&!c.disabled){const k=c.dataset.i==='0'?'a':'b',p=pair(c.dataset.s);if(ch[k].s.id===p.s.id){Snd.pluck(p.s,0);return}ch[k]=p;put(+c.dataset.i,true);return}
  const u=e.target.closest('.vk-u');if(u){const i=u.closest('.h1')?1:0,k=i?'b':'a',l=usersFor(ch[k].s);if(l.length>1){ch[k]={s:ch[k].s,u:l[(l.findIndex(q=>q.id===ch[k].u.id)+1)%l.length]};put(i,true)}return}
  const w=e.target.closest('[data-w]');if(w){const v=+w.dataset.w;pledge.v=pledge.v===v?null:v;calls();Snd.syn.stamp();return}};
 const calls=()=>$$('.vk-call button',root).forEach((b,i)=>{b.textContent=(i?ch.b:ch.a).s.name;b.classList.toggle('on',pledge.v===i);b.setAttribute('aria-pressed',pledge.v===i)});
 $('#vswap').onclick=()=>{[ch.a,ch.b]=[ch.b,ch.a];if(pledge.v!==null)pledge.v=1-pledge.v;put(0,true);put(1,true);Snd.syn.whoosh(1)};
 $('#vrand').onclick=()=>{const l=able(),a=pickOf(l),o=l.filter(s=>s!==a);ch.a=pair(a.id,pickOf(usersFor(a)).id);const b=o.length?pickOf(o):a;ch.b=pair(b.id,pickOf(usersFor(b)).id);ch.pl=pickOf(places);places_();put(0,true);put(1,true)};
 $('#vgo').onclick=()=>{const b=$('#vgo');if(b.classList.contains('fired'))return;b.classList.add('fired');S0.fin(W/2);Snd.play('punch1',{g:.9,rate:.8});FX.burst(mid(b),40,950);FX.lines(mid(b),500,INK);shake(14,360,root);buzz([30,30,70]);const pl=ch.pl==='any'?pickOf(places):ch.pl;setTimeout(()=>{location.hash=link(ch.a,ch.b,pl,Math.floor(Math.random()*4294967295))},still()?0:420)};
 async function put(i,hit){const p=i?ch.b:ch.a,alt=i===1&&ch.a.s.id===ch.b.s.id,c=tone2(p,alt),h=$('.vk-half.h'+i,root),L=p.s.look;h.style.cssText=`--g:${c.g};--f:${c.f};--gl:${c.gl};--on:${onColor(c.gl)};--ong:${onColor(c.g)};${vars(p.s)}`;
  $$(`.vk-c[data-i="${i}"]`,root).forEach(b=>{const on=b.dataset.s===p.s.id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $('.vk-jp',h).textContent=p.s.jp||'幽波紋';const n=$('.vk-n',h);n.className='vk-n face-'+L.face;n.dataset.fit='';n.innerHTML=`<span><span class="ln">${letters(showName(p.s))}</span></span>`;
  $('.vk-old',h).hidden=!(store.owner&&stale(p.s));const many=usersFor(p.s).length>1,ub=$('.vk-u',h);ub.innerHTML=`<span>${esc(p.u.name)}</span>${many?'<em>Change</em>':''}`;ub.disabled=!many;
  $('.vk-d',h).innerHTML=`<span style="${vars(p.s)}">${miniRadar(p.s,118)}</span><span style="${uvars(p.u)}">${p.u.params&&Object.keys(p.u.params).length?miniPent(p.u,104):miniPent({...p.u,params:{strength:'C',speed:'C',iq:'C',endurance:'C',charm:'C'}},104)}</span>`;fitAll(h);calls();
  const bg=$('.vk-bg',h);Ground.over(bg,[c.g,c.f,c.gl,L.plate],i?11:10,null);
  if(i===0&&ch.b&&ch.b.s.id===ch.a.s.id&&hit)put(1);else if(i===0&&hit&&$('.h1',root).dataset.alt==='1'&&ch.b.s.id!==ch.a.s.id)put(1);h.dataset.alt=alt?1:0;
  const fig=$('.vk-fig',h),tk=h.dataset.k=p.s.id+p.u.id+alt+Math.random();const[s,u]=await Promise.all([sfig(p,210,alt),ufig(p,210,alt)]);if(!fig.isConnected||h.dataset.k!==tk||!s||!u)return;
  const w=fig.width=1180,H2=fig.height=860,x=fig.getContext('2d'),m=i?-1:1,k=222;x.clearRect(0,0,w,H2);
  x.save();x.translate(i?w-450:450,H2-s.h*k*.5-34);x.scale(m*s.faces*k,k);x.globalAlpha=.6;x.drawImage(s.glow,-s.w/2*1.05,-s.h/2*1.06,s.w*1.05,s.h*1.06);x.globalAlpha=1;x.drawImage(s.c,-s.w/2,-s.h/2,s.w,s.h);x.restore();
  x.save();x.translate(i?w-815:815,H2-u.h*k*.5+6);x.scale(m*u.faces*k,k);x.drawImage(u.c,-u.w/2,-u.h/2,u.w,u.h);x.restore();
  if(!still()){fig.animate([{translate:(i?60:-60)+'% 6%',scale:1.25,opacity:0},{translate:'0 0',scale:.97,opacity:1,offset:.6},{scale:1}],{duration:hit?460:620,easing:'cubic-bezier(.1,.9,.2,1)'})}
  if(hit){setTimeout(()=>{if(!fig.isConnected)return;const q=mid(fig);pal=[c.g,c.f,c.gl,PAP];FX.burst(q,20,700);shake(7,220,root);S0.slam(i?14:4,.35);Snd.play('punch2',{g:.6,rate:.9});Snd.motif(p.s)},still()?0:150)}}
 put(0);put(1);Snd.mood('full');Snd.play('menace2',{g:.6});fitAll(root)}
