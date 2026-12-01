/* ===== STAND USERS: smaller files, a five-sided chart ===== */
const UPARAMS=[['strength','Strength','力'],['speed','Speed','速さ'],['iq','Battle IQ','戦術'],['endurance','Endurance','耐久'],['charm','Charm','魅力']];
const blankUser=()=>({id:'',no:0,name:'',jp:'',stand:'',height:'',age:'',gender:'',appearance:'',personality:'',params:{},look:{},art:'',lines:{},corner:''});
const uKey=l=>{const t=strip(l).toLowerCase();return/^(strength|power|physical)/.test(t)?'strength':/^speed|^agility/.test(t)?'speed':/^(battle\s*iq|iq|intelligence|tactic)/.test(t)?'iq':/^(endurance|stamina|durab)/.test(t)?'endurance':/^charm|^charisma/.test(t)?'charm':''};
/* reads a pasted profile in any reasonable shape: markdown, a table, or "Age: 17" lines */
function parseUser(text){const u=blankUser();u.found=[];let cur='';const body={appearance:[],personality:[]};
  text=clean(text.replace(/^```[a-z]*\n([\s\S]*?)\n```$/i,'$1'));
  for(const raw of text.split('\n')){const t=strip(raw);if(!t){if(cur)body[cur].push('');continue}
    if(/^\s*([-*_]\s*){3,}$/.test(raw)||/^\|?[\s:|-]+\|?$/.test(raw)||/^stand user( profile)?$/i.test(t))continue;
    const row=raw.match(/^\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/)||raw.match(/^\s*(?:[-*•]\s*)?(?:\*\*|__)?([A-Za-z /]+?)(?:\*\*|__)?\s*[:：\-–—]\s*(?:\*\*|__)?\s*([A-E∞?][+-]?|infinite|unknown|none)\s*(?:\*\*|__)?\s*(?:\(.*\))?$/i);
    if(row){const k=uKey(row[1]),g=readGrade(row[2]);if(k&&g){u.params[k]=g;cur='';continue}}
    let hit=0;for(const part of raw.split(/\s+[|·•/]\s+(?=\**\s*(?:height|age|gender|sex|stand)\b)/i)){const m=strip(part.replace(/^\s*[-*•]\s+/,'').replace(/^\||\|$/g,'').replace(/\|/,':')).replace(/\*\*|__/g,'').match(/^(height|age|gender|sex|stand(?: name)?|name|japanese(?: name)?)\s*[:：]+\s*(.+)$/i);if(!m)continue;
      const k=m[1].toLowerCase(),v=strip(m[2]).replace(/^[「『"“]|[」』"”]$/g,'');if(k==='sex')u.gender=v;else if(/^jap/.test(k))u.jp=v;else if(/^stand/.test(k))u.stand=slug(v);else u[k]=v;hit++}
    if(hit){cur='';continue}
    const h=t.match(/^(appearance|physical (?:appearance|description)|looks|personality|character)\s*[:：]?\s*(.*)$/i);
    if(h&&(/^\s*#/.test(raw)||/^\s*\*\*/.test(raw)||t.length<30||/[:：]/.test(t.slice(0,h[1].length+2)))){cur=/^(app|phy|loo)/i.test(h[1])?'appearance':'personality';if(h[2])body[cur].push(h[2]);continue}
    if(/^(stats|parameters|attributes|user parameters|chart|grades)$/i.test(t)){cur='';continue}
    if(/^\s*#/.test(raw)||!u.name){if(!u.name&&t.length<60){u.name=t;continue}if(/^\s*#/.test(raw)){cur='';continue}}
    if(cur)body[cur].push(raw.replace(/\s+$/,''))}
  u.appearance=clean(body.appearance.join('\n'));u.personality=clean(body.personality.join('\n'));u.id=slug(u.name);
  for(const[k,l]of[['name','name'],['stand','Stand'],['height','height'],['age','age'],['gender','gender'],['appearance','appearance'],['personality','personality']])if(u[k])u.found.push(l);
  const n=UPARAMS.filter(p=>u.params[p[0]]).length;if(n)u.found.push(n+' of 5 grades');return u}
const isUserText=t=>/stand user profile|battle\s*iq|\bcharm\b.*[|:]\s*\**[A-E∞]/i.test(t);
function userMd(u){const st=find(u.stand);return`# ${u.name}\n*Stand User Profile*\n\n${st?`**Stand:** ${st.name}\n\n`:''}**Height:** ${u.height||'Unknown'}\n\n**Age:** ${u.age||'Unknown'}\n\n**Gender:** ${u.gender||'Unknown'}\n\n## Appearance\n\n${u.appearance}\n\n## Personality\n\n${u.personality}\n\n## Parameters\n\n| Parameter | Grade |\n|---|:---:|\n${UPARAMS.map(p=>`| ${p[1]} | ${u.params[p[0]]||'?'} |`).join('\n')}\n`}
/* a user wears the Stand's colours turned inside out, or a palette of their own */
const UPALS=[['#b3123f','#ffc21a','#19d3c5'],['#1c3fa8','#ff5aa6','#ffe14d'],['#0d7a5f','#ff6b3d','#f7e6b0'],['#5a1aa8','#b8e62a','#ff8ad0'],['#c2410c','#3fd0ff','#fff0b8'],['#7a1030','#7ae0c8','#ffb02e'],['#15294f','#ff4f5e','#ffd23f'],['#8a1f7a','#ffcf33','#6df0ff']];
function userLook(u,list){const o=u.look||{},st=(list||all()).find(s=>s.id===u.stand),p=UPALS[((o.salt||0)+hash(u.name||'?'))%UPALS.length];
  let a=p;if(st&&!o.salt){const f=fieldOf(st.look);a=[lum(f)>.5?mix(f,'#120a18',.12):f,st.look.g1,st.look.glow]}
  const faces=['slab','fashion','wide','stencil','comic','deco','gothic'];
  const L={g1:a[0],field:a[1],glow:a[2],face:faces[hash('f'+(u.name||'')+(o.salt||0))%faces.length],ground:GROUNDS[hash('g'+(u.name||''))%GROUNDS.length],...Object.fromEntries(Object.entries(o).filter(([,v])=>v!==''&&v!=null))};
  return{...L,g2:mix(L.g1,lum(L.g1)>.4?'#120a18':'#ffffff',.16),base:L.field,plate:'#fdf4e1',accent:L.field,frame:'id',layout:'duel',emblem:st?.look.emblem||'star'}}
const userPal=u=>[u.look.g1,u.look.field,u.look.glow,'#fdf4e1'];
const uvars=u=>vars(u)+`;--fd:${u.look.field};--on-fd:${onColor(u.look.field)}`;
/* someone without a picture yet is a shape in the dark */
function shade(u){const h=hash(u.name||'?')%4,L=u.look,hair=['M118 168Q92 60 196 44Q330 22 326 96Q322 120 284 120Q300 150 286 190L120 196Z','M104 176L86 92L128 118L132 48L176 92L208 26L232 88L286 50L280 112L322 96L296 182Z','M112 190Q84 70 202 56Q318 66 296 190Q330 300 312 372Q284 400 268 360L140 360Q110 404 92 366Q74 290 112 190Z','M96 150Q104 70 200 66Q300 70 306 150L340 162Q346 178 320 180L100 178Q80 170 96 150Z'][h];
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560"><g transform="translate(9 9)" fill="${L.glow}"><path d="${hair}"/><path d="M126 160Q124 274 200 292Q276 274 276 160Z"/><path d="M160 270L158 322Q60 340 34 430L14 560H386L366 430Q340 340 242 322L240 270Z"/></g><g fill="${INK}"><path d="${hair}"/><path d="M126 160Q124 274 200 292Q276 274 276 160Z"/><path d="M160 270L158 322Q60 340 34 430L14 560H386L366 430Q340 340 242 322L240 270Z"/></g><text x="200" y="258" text-anchor="middle" font-family="Dela Gothic One,sans-serif" font-size="120" fill="${L.glow}">？</text><path d="M200 340L176 430L200 560L224 430Z" fill="${L.field}"/></svg>`}
const userSrc=u=>u.art||memo('u'+u.name+u.look.glow+u.look.field,()=>blobUrl(shade(u)));
/* ---- a cut-out on its panel: the lowest part of what can be seen is hidden, 30% unless its owner chose otherwise ---- */
const CROP=30,cropOf=x=>Math.max(0,Math.min(75,x.look.crop??CROP)),isOwn=x=>!!x.art&&x.look.cut==='yes',cuts={},BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const kcls=x=>isOwn(x)?' kc':'';
function cutImg(x,alt='',more=''){if(!isOwn(x))return`<img src="${figOf(x)}" alt="${alt}" ${more}>`;const k=cropOf(x)+'|'+x.art,d=cuts[k];return`<img class="kci" ${typeof d==='string'?`src="${d}"`:`src="${BLANK}" data-crop="${cropOf(x)}" data-of="${x.art}"`} alt="${alt}" ${more}>`}
const seen={};
/* where the picture really begins and ends, whatever empty room is around it */
function visible(src){return seen[src]||(seen[src]=(async()=>{const im=new Image();if(/^https?:/.test(src))im.crossOrigin='anonymous';im.src=src;await im.decode();const W=im.naturalWidth,H=im.naturalHeight,z=Math.min(1,500/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*z));c.height=Math.max(1,Math.round(H*z));const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,0,c.width,c.height);
  const d=q.getImageData(0,0,c.width,c.height).data;let a=c.width,b=c.height,e=-1,f=-1;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(d[(j*c.width+i)*4+3]>24){if(i<a)a=i;if(i>e)e=i;if(j<b)b=j;if(j>f)f=j}if(f<0)throw 0;return{im,x:a/z,y:b/z,w:(e-a+1)/z,h:(f-b+1)/z}})().catch(e=>{delete seen[src];throw e}))}
function cutOut(src,crop){const k=crop+'|'+src;return cuts[k]||(cuts[k]=visible(src).then(v=>{const c=document.createElement('canvas'),h=v.h*(1-crop/100);c.width=Math.max(1,Math.round(v.w));c.height=Math.max(1,Math.round(h));c.getContext('2d').drawImage(v.im,v.x,v.y,v.w,h,0,0,c.width,c.height);return new Promise(r=>c.toBlob(b=>r(b?URL.createObjectURL(b):src),'image/webp',.92))}).then(u=>{const l=Object.keys(cuts);if(l.length>60)for(const o of l.slice(0,20))if(typeof cuts[o]==='string'&&cuts[o].startsWith('blob:')&&![...document.images].some(i=>i.src===cuts[o])){URL.revokeObjectURL(cuts[o]);delete cuts[o]}return cuts[k]=u}).catch(()=>{delete cuts[k];return src}))}
function fillCuts(root){for(const i of root.matches?.('img[data-crop]')?[root]:root.querySelectorAll?.('img[data-crop]')||[]){const s=i.dataset.of,c=+i.dataset.crop;delete i.dataset.crop;Promise.resolve(cutOut(s,c)).then(u=>{i.src=u})}}
new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.nodeType===1)fillCuts(n)}).observe(document.documentElement,{childList:true,subtree:true});
/* on a tall card the cut sits just behind the top of the text */
function seat(root=document){for(const c of $$('.card .cart.kc',root)){const p=$('.cpl',c.parentNode);if(p)c.style.setProperty('--pb',Math.max(0,p.offsetHeight-64)+'px')}}
const figOf=x=>x.kind==='user'?userSrc(x):artSrc(x),cutOf=x=>!x.art||x.look.cut==='yes';
const facts=u=>[['Height',u.height],['Age',u.age],['Gender',u.gender]];
const pent=(v,cx=50,cy=53,r=8)=>'M'+UPARAMS.map((p,i)=>pol(cx,cy,(typeof v==='function'?v(p[0]):v)*r,-Math.PI/2+i*Math.PI*.4).map(n1).join(' ')).join('L')+'Z';
const miniPent=(u,size=86)=>`<svg class="mini-p" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><path d="${pent(5.9)}" fill="var(--ink)" stroke="var(--paper)" stroke-width="3" stroke-linejoin="round"/><path d="${pent(3.4)}${UPARAMS.map((p,i)=>'M50 53L'+pol(50,53,43,-Math.PI/2+i*Math.PI*.4).map(n1).join(' ')).join('')}" fill="none" stroke="var(--paper)" stroke-opacity=".35" stroke-width="1.5"/><path d="${pent(k=>Math.max(.5,GRADE_VAL[gradeOf(u,k)]*.98))}" fill="var(--fd)" fill-opacity=".9" stroke="var(--gl)" stroke-width="3" stroke-linejoin="round"/></svg>`;
function ucard(u,o={}){const st=find(u.stand);
  return`<a class="card ucard ${o.cls||''}" ${o.dead?'tabindex="-1"':`href="#user-${esc(u.id)}"`} style="${uvars(u)};${o.style||''}" data-id="${esc(u.id)}" data-kind="user" aria-label="${esc(u.name)}, Stand User"><span class="cin"><span class="cg"></span><span class="ucf"></span><span class="ch"></span>
  <span class="cgo" aria-hidden="true"><i>ド</i><i>ド</i><i>ド</i></span>
  <span class="cart ${cutOf(u)?'':'photo'} ${u.art?'':'shade'}${kcls(u)}">${cutImg(u)}</span>
  <span class="ucp">${miniPent(u)}</span>
  ${st?`<span class="ucs" style="${vars(st)}"><i>「</i>${esc(showName(st))}<i>」</i></span>`:''}
  <span class="cpl"><span class="nm face-${u.look.face}" data-fit>${nameLines(u).map(l=>`<span><span class="ln">${letters(l)}</span></span>`).join('')}</span><span class="ucd">${facts(u).map(([k,v])=>`<span><i>${k}</i><b>${esc(v||'?')}</b></span>`).join('')}</span></span></span></a>`}
const uhay=u=>memo('uh'+u.id+(u.updated||''),()=>[u.name,u.jp,u.appearance,u.personality,u.height,u.age,u.gender,find(u.stand)?.name,find(u.stand)?.jp].join(' ').toLowerCase());

function udial(u){const cx=450,cy=470,U=56,a=i=>-Math.PI/2+i*Math.PI*.4,val=k=>GRADE_VAL[gradeOf(u,k)],pt=(r,i)=>pol(cx,cy,r,a(i)).map(n1).join(' ');
  const five=r=>'M'+[0,1,2,3,4].map(i=>pt(r,i)).join('L')+'Z';
  return`<svg class="dial udial" viewBox="0 0 900 900" role="img" aria-label="Chart: ${UPARAMS.map(p=>p[1]+' '+gradeOf(u,p[0])).join(', ')}">
  <path d="${five(404)}" fill="var(--ink)" stroke="var(--ink)" stroke-width="26" stroke-linejoin="round"/><path d="${five(396)}" fill="var(--fd)" stroke="var(--paper)" stroke-width="7" stroke-linejoin="round"/>
  <g class="uspin"><path d="${star(cx,cy,312,120,5)}" fill="var(--ink)" opacity=".2"/></g>
  <path d="${five(U*5+12)}" fill="var(--ink)" stroke="var(--ink)" stroke-width="16" stroke-linejoin="round"/>
  ${[5,4,3,2,1].map(v=>`<path d="${five(v*U)}" fill="${v%2?'#ffffff12':'none'}" stroke="var(--paper)" stroke-width="${v===5?4:1.8}" stroke-opacity="${v===5?1:.5}"/>`).join('')}
  ${[0,1,2,3,4].map(i=>`<path d="M${cx} ${cy}L${pt(U*5,i)}" stroke="var(--paper)" stroke-width="1.8" stroke-opacity=".6"/>`).join('')}
  ${['E','D','C','B','A'].map((g,i)=>`<text x="${cx+8}" y="${n1(cy-(i+1)*U+24)}" class="dscale">${g}</text>`).join('')}
  <g class="dpoly" style="transform-origin:${cx}px ${cy}px"><path d="${pent(k=>Math.max(.25,val(k)),cx,cy,U)}" fill="var(--g1)" fill-opacity=".92" stroke="var(--ink)" stroke-width="14" stroke-linejoin="round"/><path d="${pent(k=>Math.max(.25,val(k)),cx,cy,U)}" fill="none" stroke="var(--gl)" stroke-width="7" stroke-linejoin="round"/>${UPARAMS.map((p,i)=>{const q=pol(cx,cy,Math.max(.25,val(p[0]))*U,a(i));return`<path d="${star(q[0],q[1],19,9,5)}" fill="var(--gl)" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/>`}).join('')}</g>
  ${UPARAMS.map((p,i)=>{const q=pol(cx,cy,364,a(i));return`<g class="dnode" data-p="${p[0]}" style="--d:${i}"><path d="${star(q[0],q[1],92,56,5,a(i))}" fill="var(--ink)" stroke="var(--ink)" stroke-width="12" stroke-linejoin="round"/><path d="${star(q[0],q[1],82,50,5,a(i))}" fill="var(--paper)"/><text x="${n1(q[0])}" y="${n1(q[1]+23)}" class="dl" text-anchor="middle">${gradeOf(u,p[0])}</text></g>`}).join('')}</svg>`}
function renderUser(id){const u=findUser(id);
  if(!u){if(store.ready)app.innerHTML=`<div class="archive"><div class="empty lone"><h2>That user is not on file</h2><p>They may have been renamed or removed.</p><a class="slab" href="#users">Back to the archive</a></div></div>`;return}
  const st=find(u.stand),L=u.look,list=users(),i=list.findIndex(x=>x.id===id),next=list[(i+1)%list.length];document.title=u.name+' · Stand Archive';
  app.innerHTML=`<article class="uprof prof fc-${L.face}" style="${uvars(u)}">
  <nav class="ptop" aria-label="Profile"><a class="slab back" href="#users">Archive</a><span class="pbtn">${store.owner?`<label class="slab plain upl">${u.art?'Change image':'Upload image'}<input type="file" id="pimg" accept="image/*"></label>${u.art?'<button class="slab plain" id="noimg">Remove image</button>':''}`:''}${find(u.stand)&&Duel.ready(find(u.stand))?`<a class="slab plain" href="#duel/${esc(u.stand)}~${esc(u.id)}">Challenge</a>`:''}<button class="slab plain" id="cardb">Card</button><button class="slab plain" id="copy">Copy profile</button>${store.owner?`<a class="slab plain" href="#edituser-${esc(id)}">Edit</a><button class="slab plain" id="del">Delete</button>`:''}</span></nav>
  <header class="uh"><div class="hg"></div><canvas class="hp" aria-hidden="true"></canvas><div class="hh"></div>
   <span class="uhk" aria-hidden="true">${kanji('スタンド使い')}</span>
   <div class="ufig ${cutOf(u)?'':'photo'} ${u.art?'':'shade'}${kcls(u)}">${cutImg(u,u.art?'Picture of '+esc(u.name):'')}</div>
   <div class="utx"><h1 aria-label="${esc(u.name)}"><span aria-hidden="true" class="hn front face-${L.face}" data-fit>${nameLines(u).map(l=>`<span><span class="ln">${letters(l)}</span></span>`).join('')}</span></h1>
    ${u.jp?`<p class="ujp">${esc(u.jp)}</p>`:''}
    <dl class="uf">${facts(u).map(([k,v],n)=>`<div style="--j:${n}"><dt>${k}</dt><dd>${esc(v||'Unknown')}</dd></div>`).join('')}</dl>
    ${st?`<a class="ust" href="#stand-${esc(st.id)}" style="${vars(st)}"><img src="${artSrc(st)}" alt="" class="${isCut(st)?'':'photo'}"><span>Stand</span><b class="face-${st.look.face}">「${esc(showName(st))}」</b></a>`:''}</div>
  </header>
  <section class="sec usec"><div class="pgd" aria-hidden="true"></div><div class="wrap"><div class="pdial">${udial(u)}<p class="phint">Press a grade to see it proven</p></div>
   <div class="plist" role="group" aria-label="Parameters">${UPARAMS.map((p,j)=>{const g=gradeOf(u,p[0]),v=GRADE_VAL[g];return`<div class="pi" data-p="${p[0]}" tabindex="0" role="button" style="--j:${j}"><span class="pg">${g}</span><span class="pn">${p[1]}<i aria-hidden="true">${p[2]}</i></span><span class="pb" aria-hidden="true">${[1,2,3,4,5].map(n=>`<i class="${v>=n?'on':''}"></i>`).join('')}${v>5?'<i class="on inf"></i>':''}</span><span class="pw">${GRADE_WORD[g]||''}</span></div>`}).join('')}</div></div></section>
  ${u.appearance||u.personality?`<section class="sec utwo"><div class="wrap">${u.appearance?`<div class="uap">${secTitle('Appearance','',L.face)}<div class="prose drop">${mdHtml(u.appearance)}</div></div>`:''}${u.personality?`<div class="upe">${secTitle('Personality','',L.face)}<div class="prose">${mdHtml(u.personality)}</div></div>`:''}</div></section>`:''}
  ${list.length>1?`<nav class="nextn" aria-label="More Stand Users"><a class="tnext" href="#user-${esc(next.id)}" style="${uvars(next)}"><img class="${cutOf(next)?'':'photo'}" src="${userSrc(next)}" alt=""><span>Next Stand User</span><b class="face-${next.look.face}">${esc(showName(next))}</b></a></nav>`:''}
  </article>`;
  fitAll();heroInk(u);$('#copy').onclick=e=>copyText(userMd(u),e.currentTarget);
  if(store.owner){$('#pimg').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)setImage('user',id,f)};if($('#noimg'))$('#noimg').onclick=e=>ask(e.currentTarget,'Remove it?',()=>setImage('user',id,null));
   $('#del').onclick=e=>ask(e.currentTarget,`Delete ${u.name}?`,async()=>{await dropItem('user',id,u.name);boom();location.hash='users';toast(u.name+' deleted')})}
  $('#cardb').onclick=()=>cardSheet(u);enliven($('.ufig'),u);phProfile(u);watch()}

/* ---- add and edit ---- */
let ud=null;const UDRAFT='stand-user-draft';
function renderUserForm(id){const editing=id?findUser(id):null;if(id&&!editing)return renderUser(id);
  let d=editing?JSON.parse(JSON.stringify({...editing,look:store.data.users.find(x=>x.id===id).look||{}})):null;
  if(!d)try{const x=JSON.parse(localStorage.getItem(UDRAFT)||'null');if(x?.name)d={...x,art:''}}catch{}
  ud={...blankUser(),...d};ud.id0=editing?id:'';ud.art0=ud.art;ud.look=ud.look||{};
  document.title=(editing?'Edit '+editing.name:'Add a Stand User')+' · Stand Archive';
  const F=(k,l,ph='')=>`<label class="fld"><span>${l}</span><input id="u-${k}" data-u="${k}" value="${esc(ud[k]||'')}" autocomplete="off" placeholder="${ph}"></label>`;
  app.innerHTML=`<div class="forge uforge"><nav class="ptop"><a class="slab back" href="#${editing?'user-'+esc(id):'users'}">${editing?'Back':'Archive'}</a></nav>
  <header class="fh"><h1>${editing?'Revise<br>'+esc(editing.name):'Add a<br>Stand User'}</h1>${editing?'':'<p>Paste a profile and the fields fill themselves, or just type.</p>'}</header>
  <div class="fgrid"><div class="fcol">
   <section class="fs paste"><label class="fl" for="paste">Paste the profile</label><textarea id="paste" rows="4" spellcheck="false" placeholder="# NAME&#10;**Height:** 182 cm&#10;**Age:** 17 …"></textarea><div class="prow"><output id="pmsg" aria-live="polite">Markdown or plain text both work.</output></div></section>
   <section class="fs img"><h2>Image</h2><div class="dzr"><label class="dz" id="dz"><input id="artf" type="file" accept="image/*"><span class="dzp" id="dzp"></span><span class="dzt"><b id="dzb">Upload an image</b><span>Click to choose one, drop it here, or paste it. A transparent PNG stands free of its panel.</span></span></label><div class="dzo" id="dzo" hidden><label class="fld" id="fyl"><span>Move the picture up or down</span><input type="range" id="fy" min="0" max="100"></label>${CROPFLD}<button class="slab plain" type="button" id="noart">Remove image</button></div></div></section>
   <section class="fs"><h2>Identity</h2><div class="f2">${F('name','Name')}${F('jp','Name in Japanese (optional)')}<label class="fld"><span>Stand</span><select id="u-stand" data-u="stand"><option value="">None on file</option>${all().map(s=>`<option value="${esc(s.id)}" ${ud.stand===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label></div><div class="f2">${F('height','Height','182 cm')}${F('age','Age','17')}${F('gender','Gender')}</div></section>
   <section class="fs"><h2>Parameters</h2><div class="gset">${UPARAMS.map(p=>`<fieldset class="gr"><legend>${p[1]}</legend>${GRADES.map((g,n)=>`<label><input type="radio" name="ug-${p[0]}" id="ug-${p[0]}-${n}" value="${g}" ${ud.params[p[0]]===g?'checked':''}><span>${g}</span></label>`).join('')}</fieldset>`).join('')}</div></section>
   <section class="fs"><h2>Appearance</h2><label class="fld"><span>Description</span><textarea data-u="appearance" id="u-appearance" rows="6">${esc(ud.appearance)}</textarea></label></section>
   <section class="fs"><h2>Personality</h2><label class="fld"><span>Description</span><textarea data-u="personality" id="u-personality" rows="6">${esc(ud.personality)}</textarea></label></section>
   ${sayForm()}</div>
  <aside class="fside"><div class="fprev" id="prev"></div><section class="fs look"><h2>Colours</h2><div class="lbtn"><button class="slab plain" type="button" id="shuf">Reshuffle</button><button class="slab plain" type="button" id="auto">${'Match the Stand'}</button></div><div class="cols">${[['g1','Backdrop'],['field','Second'],['glow','Lettering']].map(c=>`<label><input type="color" data-uc="${c[0]}" id="uc-${c[0]}"><span>${c[1]}</span></label>`).join('')}</div><div class="steps"><div class="step"><label for="ul-face">Lettering style</label><span><select id="ul-face" data-ul="face">${Object.entries(LABEL.face).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></span></div></div></section>
   <div class="fsave"><button class="slab big" type="button" id="save">${editing?'Save changes':'File this user'}</button><output id="smsg" aria-live="polite"></output></div></aside></div></div>`;
  let pt=0;const prev=()=>{clearTimeout(pt);pt=setTimeout(()=>{if(!$('#prev'))return;const u={...ud,id:'preview',name:ud.name||'Unnamed',kind:'user'};u.look=userLook(u);$('#prev').innerHTML=ucard(u,{dead:true});fitAll($('#prev'));
    for(const e of $$('[data-uc]'))e.value=u.look[e.dataset.uc];$('#ul-face').value=u.look.face;const own=!!ud.art;$('#dzo').hidden=!own;$('#fyl').hidden=ud.look.cut==='yes';$('#fy').value=ud.look.fy??20;cropForm(ud.look);$('#dzb').textContent=own?'Change the image':'Upload an image';$('#dzp').style.backgroundImage=own?`url("${ud.art}")`:'';
    try{localStorage.setItem(UDRAFT,editing?'null':JSON.stringify({...ud,art:'',art0:''}))}catch{}},60)};
  const keep=()=>Object.fromEntries(['cut','fy','crop'].filter(k=>ud.look[k]!==undefined).map(k=>[k,ud.look[k]]));
  const img=async f=>{const im=await readImage(f);if(!im)return;ud.art=im.src;delete ud.look.fy;delete ud.look.crop;if(im.cut)ud.look.cut='yes';else delete ud.look.cut;prev();Snd.voice('dojyan');setTimeout(()=>$('#prev')&&FX.burst(mid($('#prev')),30,760),120)};
  app.oninput=e=>{const t=e.target;if(view.name!=='uform')return;
    if(t.dataset.say||t.dataset.vs!==undefined||t.id==='u-corner'){sayRead();prev();return}
    if(t.dataset.u)ud[t.dataset.u]=t.value;else if(t.name?.startsWith('ug-'))ud.params[t.name.slice(3)]=t.value;else if(t.dataset.uc)ud.look[t.dataset.uc]=t.value;else if(t.dataset.ul)ud.look[t.dataset.ul]=t.value;else if(t.id==='fy')ud.look.fy=+t.value;else if(t.id==='crop')ud.look.crop=+t.value;
    else if(t.id==='paste'){if(t.value.trim().length<8)return;const p=parseUser(t.value);if(!p.found.length){$('#pmsg').textContent='No profile found in that text yet.';return}
      if(p.found.length!==+t.dataset.n){t.dataset.n=p.found.length;readBeats(p.found.length)}
      for(const k of['name','jp','stand','height','age','gender','appearance','personality'])if(p[k])ud[k]=p[k];Object.assign(ud.params,p.params);
      for(const x of $$('[data-u]'))x.value=ud[x.dataset.u]||'';for(const q of UPARAMS)for(const r of $$(`[name="ug-${q[0]}"]`))r.checked=r.value===ud.params[q[0]];$('#pmsg').innerHTML=`<b>Read:</b> ${esc(p.found.join(', '))}.`}
    else return;prev()};
  app.onpaste=async e=>{const f=[...(e.clipboardData?.files||[])].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();await img(f)}};useUserImage=img;
  $('#artf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)img(f)};$('#noart').onclick=()=>{ud.art='';delete ud.look.cut;delete ud.look.fy;delete ud.look.crop;prev()};$('#crop0').onclick=()=>{delete ud.look.crop;prev()};
  $('#shuf').onclick=()=>{ud.look={salt:1+Math.floor(Math.random()*1e6),...keep()};prev()};$('#auto').onclick=()=>{ud.look=keep();prev()};
  $('#save').onclick=async()=>{const m=$('#smsg');ud.name=ud.name.trim();if(!ud.name){m.textContent='Give them a name first.';Snd.voice('muda');shake(6,260,$('.fside'));$('#u-name').focus();return}
    if(!store.owner){m.textContent='Sign in as the owner first.';keyPanel();return}
    let nid=slug(ud.name);if(nid!==ud.id0){let b=nid,n=2;while(findUser(nid))nid=b+'-'+n++}
    sayRead();const{id0,art0,art,kind,artPath,...v}=ud;for(const k of['height','age','gender','jp'])v[k]=(v[k]||'').trim();
    const hit=strike(phone()&&$('#dock .core')||$('#save'));$('#save').disabled=true;m.textContent='Saving to GitHub…';
    try{await putItem('user',nid,v,{art:art===art0?undefined:art,from:id0||undefined});try{localStorage.removeItem(UDRAFT)}catch{}await hit;if(!id0)fresh=nid;urls.clear();replaced=true;location.replace('#user-'+nid);toast(id0?'Changes saved':v.name+' is on file')}
    catch(e){Snd.voice('omg');$('#save').disabled=false;m.textContent='That did not save: '+e.message+'. Your text is still here.'}};
  sayWire(prev);prev();phForm()}
let useUserImage=null;
/* ---- what somebody says in a fight, and what they are like with a tenth left ---- */
const CORNERS=[['','Decided by their grades'],['reckless','Reckless: hits harder, is hit harder'],['careful','Careful: reads everything, risks nothing'],['runner','Runs: faster, keeps away'],['bluff','Bluffs: never goes where it looks'],['maker','Schemes: everything comes a little sooner']];
const foesOf=()=>[...users().filter(u=>u.id!==ud.id0).map(u=>[u.id,u.name]),...(globalThis.LEGEND_NAMES||[])];
const vsRow=(id,t)=>`<div class="vsr"><select data-vs="id" aria-label="Against">${foesOf().map(([v,n])=>`<option value="${esc(v)}" ${v===id?'selected':''}>${esc(n)}</option>`).join('')}</select><input data-vs="t" value="${esc(t)}" placeholder="What they say to them" autocomplete="off" aria-label="Line"><button type="button" class="lnk" data-vsx>Remove</button></div>`;
function sayForm(){const l=ud.lines||{};return`<section class="fs say"><h2>In a fight</h2><p class="fnote">Only used in the Duel. One line of text is one thing they might say.</p><label class="fld"><span>Before a fight</span><textarea data-say="intro" rows="4" placeholder="Let's see what you have.">${esc((l.intro||[]).join('\n'))}</textarea></label><label class="fld"><span>Last words, when they lose</span><textarea data-say="last" rows="4" placeholder="I was so sure of it.">${esc((l.last||[]).join('\n'))}</textarea></label><div class="fld"><span>To somebody in particular, before a fight</span><div id="vsl">${Object.entries(l.vs||{}).map(([k,t])=>vsRow(k,t)).join('')}</div><button type="button" class="slab plain" id="vsadd">Add somebody</button></div><label class="fld"><span>With a tenth of their health left</span><select id="u-corner">${CORNERS.map(([v,t])=>`<option value="${v}" ${(ud.corner||'')===v?'selected':''}>${t}</option>`).join('')}</select></label></section>`}
function sayRead(){const L={};for(const k of['intro','last']){const t=$(`[data-say="${k}"]`)?.value.split('\n').map(x=>x.trim()).filter(Boolean)||[];if(t.length)L[k]=t}const v={};for(const r of $$('.vsr')){const id=$('select',r).value,t=$('input',r).value.trim();if(id&&t)v[id]=t}if(Object.keys(v).length)L.vs=v;ud.lines=L;ud.corner=$('#u-corner')?.value||''}
function sayWire(prev){const l=$('#vsl');if(!l)return;$('#vsadd').onclick=()=>{const used=$$('.vsr select').map(x=>x.value),n=foesOf().find(f=>!used.includes(f[0]))||foesOf()[0];if(!n)return;l.insertAdjacentHTML('beforeend',vsRow(n[0],''));$('.vsr:last-child input',l).focus();prev()};l.addEventListener('click',e=>{const b=e.target.closest('[data-vsx]');if(b){b.closest('.vsr').remove();sayRead();prev()}})}
