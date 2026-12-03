/* ===== APP ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const app=$('#app'),calm=FRAMING?{matches:true,addEventListener(){}}:matchMedia('(prefers-reduced-motion:reduce)');
const PAPER='#fdf4e1';
const LABEL={
 head:{hero:'Heroic',mask:'Masked',mech:'Machine',skull:'Skull',insect:'Insect',beast:'Beast',crystal:'Crystal',fold:'Folded paper',orb:'Celestial eye'},
 body:{muscle:'Muscular',plate:'Plated',robe:'Robed',frame:'Mechanical',thorax:'Thorax',shards:'Shards',none:'None'},
 arms:{none:'Hidden',guard:'Fists raised',claws:'Open claws',blades:'Blades'},
 back:{none:'Nothing',halo:'Tarot halo',moon:'Moon',wings:'Wings',legs:'Spider legs',spikes:'Spikes',rings:'Rings',cape:'Cape',gears:'Gears',hair:'Long hair',swarm:'Swarm',shards:'Shards',flames:'Flames',petals:'Petals',web:'Web'},
 gear:{none:'Bare',crest:'Crest',horns:'Horns',crown:'Crown',spikes:'Spikes',antenna:'Antennae',roses:'Roses',moon:'Crescents',hood:'Hood',flame:'Flame',hat:'Hat'},
 surface:Object.fromEntries(SURFACES.map(k=>[k,k==='none'?'Plain':k[0].toUpperCase()+k.slice(1)])),
 ground:Object.fromEntries(GROUNDS.map(k=>[k,k[0].toUpperCase()+k.slice(1)])),
 face:{slab:'Condensed',gothic:'Blackletter',stencil:'Stencil',deco:'Art deco',comic:'Swash',rock:'Rocker',glitch:'Glitch',wide:'Heavy',fashion:'Fashion italic'},
 frame:{stone:'Chiselled',machine:'Industrial',ornate:'Ornate',arch:'Arcana',fold:'Folded',web:'Spiked',shard:'Splintered',flow:'Flowing'},
 cry:{ora:'Ora ora',muda:'Muda muda',dora:'Dora dora',none:'Silent'},
 layout:{duel:'Duel (art right)',totem:'Totem (art centre)',split:'Split (art left)'}
};
const LOOK_UI=[['head','Head'],['body','Body'],['arms','Arms'],['back','Behind it'],['gear','Headwear'],['surface','Markings'],['ground','Backdrop'],['face','Lettering'],['frame','Framing'],['layout','Cover layout'],['cry','Rush cry']];
const COLOR_UI=[['base','Body'],['plate','Armour'],['accent','Accent'],['glow','Glow'],['g1','Backdrop'],['g2','Backdrop rays']];

/* ---------- storage: built-in files + what you add (artifact database when hosted there, this browser otherwise) ---------- */
//STORE//
/* ---------- pictures ---------- */
const urls=new Map();
const blobUrl=svg=>URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
function memo(k,f){if(!urls.has(k))urls.set(k,f());return urls.get(k)}
const artKey=L=>LOOK_KEYS.map(k=>L[k]).join();
const artSrc=s=>s.art||memo('a'+artKey(s.look)+s.name,()=>blobUrl(figureSvg(s.look,hash(s.name))));
const groundSrc=(L,seed=3)=>memo('g'+L.ground+L.g1+L.g2+seed,()=>blobUrl(groundSvg(L.ground,L.g1,L.g2,seed)));
const chassis=(kind,a,b,seed)=>memo('c'+kind+a+b+seed,()=>blobUrl(groundSvg(kind,a,b,seed)));
const isCut=s=>!s.art||s.look.cut==='yes';
/* every Stand paints its own variables */
const tone=(h,l)=>{const[a,b]=toHsl(h);return fromHsl(a,b<.12?b+.08:Math.min(.8,Math.max(b,.5)),l)};
function vars(s){const L=s.look,safe=(c,bg,min,to)=>{let x=c,i=0;while(contrast(x,bg)<min&&i++<14)x=mix(x,to,.14);return x};
  const pale=mix(L.plate,PAPER,.62),v={g1:L.g1,g2:L.g2,ba:L.base,pl:L.plate,ac:L.accent,gl:L.glow,pale:lum(pale)<.55?mix(pale,'#fff8ea',.7):pale,deep:tone(L.g1,.1),mid:tone(L.g1,.21)};
  v.mo=lum(L.g1)>.3?.1:.34;v.fy=(L.fy??20)+'%';v['on-g1']=onColor(L.g1);v['on-ac']=onColor(L.accent);v['on-pl']=onColor(L.plate);v['on-gl']=onColor(L.glow);v['on-mid']=onColor(v.mid);
  v['ac-ink']=safe(L.accent,INK,5,'#ffffff');v['ac-pale']=safe(L.accent,v.pale,4.6,INK);v['gl-ink']=safe(L.glow,INK,6,'#ffffff');v['ac-g1']=safe(L.accent,L.g1,3.2,lum(L.g1)>.3?INK:'#ffffff');
  return Object.entries(v).map(([k,x])=>`--${k}:${x}`).join(';')+`;--ground:url('${groundSrc(L,hash(s.name)%97)}')`}
const pad=n=>String(n).padStart(3,'0');
const TITLECASE=['gothic','rock','comic','fashion'];
const showName=s=>{const n=s.name||'Unnamed';return TITLECASE.includes(s.look.face)&&n===n.toUpperCase()?n.toLowerCase().replace(/(^|[\s\-'’])(\p{L})/gu,(m,a,b)=>a==='’'||a==="'"?m:a+b.toUpperCase()):['slab','stencil','deco','wide','glitch'].includes(s.look.face)?n.toUpperCase():n};
function nameLines(s){const w=showName(s).split(/\s+/).filter(Boolean);if(w.length<2)return w;if(w.length===2)return w;
  let best=null;const tot=w.join(' ').length,k=w.length===3&&Math.min(...w.map(x=>x.length))>=4?3:Math.min(3,Math.ceil(w.length/2));
  const rec=(i,left,acc)=>{if(left===1){const l=[...acc,w.slice(i).join(' ')];const m=Math.max(...l.map(x=>x.length));if(!best||m<best.m)best={m,l};return}for(let j=i+1;j<=w.length-left+1;j++)rec(j,left-1,[...acc,w.slice(i,j).join(' ')])};
  rec(0,k,[]);return best.l}
const kinds=s=>(s.type||'').split(/[\/,;·|]+/).map(x=>x.trim()).filter(Boolean);
const gradeOf=(s,k)=>s.params?.[k]||'?';
const em=(s,fg,cut,size)=>emblemSvg(s.look.emblem,fg,cut,size);
const starPath='M50 0L61 36L98 35L68 57L79 93L50 71L21 93L32 57L2 35L39 36Z';

function miniRadar(s,size=74){const pt=(i,v)=>pol(50,50,v*8,-Math.PI/2+i*Math.PI/3).map(n1).join(' ');
  const hexa=v=>'M'+[0,1,2,3,4,5].map(i=>pt(i,v)).join('L')+'Z';
  return`<svg class="mini-r" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><path d="${hexa(5.6)}" fill="var(--ink)" stroke="var(--paper)" stroke-width="3"/><path d="${hexa(3.4)}M50 50L${pt(0,5.2)}M50 50L${pt(1,5.2)}M50 50L${pt(2,5.2)}M50 50L${pt(3,5.2)}M50 50L${pt(4,5.2)}M50 50L${pt(5,5.2)}" fill="none" stroke="var(--paper)" stroke-opacity=".35" stroke-width="1.5"/><path d="M${PARAMS.map((p,i)=>pt(i,Math.max(.5,GRADE_VAL[gradeOf(s,p[0])]*.98))).join('L')}Z" fill="var(--ac)" fill-opacity=".85" stroke="var(--gl)" stroke-width="3" stroke-linejoin="round"/></svg>`}
const miniGrades=s=>`<span class="grades">${PARAMS.map(p=>`<span title="${p[1]}"><b>${gradeOf(s,p[0])}</b><i>${{power:'Pow',speed:'Spd',range:'Rng',persist:'Per',precision:'Pre',potential:'Pot'}[p[0]]}</i></span>`).join('')}</span>`;

function card(s,o={}){
  const ab=plain(s.main?.body||s.appearance).slice(0,200);
  return`<a class="card fr-${s.look.frame} ${o.cls||''}" ${o.dead?'tabindex="-1"':`href="#stand-${esc(s.id)}"`} style="${vars(s)};${o.style||''}" data-id="${esc(s.id)}" aria-label="${esc(s.name)}, ${esc(s.type)}">
  <span class="cin"><span class="cg"></span><span class="ch"></span>
   <span class="cgo" aria-hidden="true"><i>ゴ</i><i>ゴ</i><i>ゴ</i></span>
   <span class="cno" aria-hidden="true">${pad(s.no)}</span>
   <span class="cart ${isCut(s)?'':'photo'}${kcls(s)}">${pic(s,/wide/.test(o.cls||'')?'wide':'card')}</span>
   <span class="cdeco" aria-hidden="true"></span>
   <span class="cem" aria-hidden="true">${em(s,'var(--ink)','var(--gl)',52)}</span>
   ${s.jp?`<span class="cjp" style="--jl:${[...s.jp].length}" aria-hidden="true">${esc(s.jp)}</span>`:''}
   <span class="cpl">
    <span class="nm face-${s.look.face}" data-fit>${nameLines(s).map(l=>`<span><span class="ln">${letters(l)}</span></span>`).join('')}</span>
    <span class="cty">${esc(s.type||'Unclassified')}</span>
    <span class="cab"><b>${esc(s.main?.title||'Main ability')}</b> <span>${esc(ab)}</span></span>
    <span class="cst">${miniRadar(s)}${miniGrades(s)}</span>
   </span></span></a>`}

/* ---------- ARCHIVE ---------- */
//USERS//
const ui={q:'',kind:'',sort:'no',tab:'stands'};
const USORTS=[['no','Archive number'],['name','Name'],...UPARAMS.map(p=>[p[0],'Highest '+p[1]])];
const SORTS=[['no','Archive number'],['name','Name'],...PARAMS.map(p=>[p[0],'Highest '+p[1]])];
const hay=s=>memo('h'+s.id+(s.updated||''),()=>[s.name,s.jp,s.type,s.appearance,s.main?.title,s.main?.body,...(s.secondary||[]).flatMap(x=>[x.title,x.body]),...(s.extra||[]).flatMap(x=>[x.title,x.body]),s.limitations,s.overall,pad(s.no)].join(' ').toLowerCase());
function matches(){const isU=ui.tab==='users',t=ui.q.toLowerCase().split(/\s+/).filter(Boolean),h=isU?uhay:hay,kd=ui.kind.toLowerCase();let l=(isU?users():all()).filter(s=>(!kd||(isU?(find(s.stand)?'with a stand on file':'stand unknown')===kd:kinds(s).some(k=>k.toLowerCase()===kd)))&&t.every(w=>h(s).includes(w)));
  if(t.length)l=[...l].sort((a,b)=>(b.name.toLowerCase().includes(ui.q.toLowerCase())-a.name.toLowerCase().includes(ui.q.toLowerCase()))||a.no-b.no);
  if(ui.sort==='name')l=[...l].sort((a,b)=>a.name.localeCompare(b.name));else if(ui.sort!=='no')l=[...l].sort((a,b)=>GRADE_VAL[gradeOf(b,ui.sort)]-GRADE_VAL[gradeOf(a,ui.sort)]||a.no-b.no);
  if(FRAMING){const i=l.findIndex(x=>x.id===parent.STUDIO.id);if(i>=0){const[q]=l.splice(i,1);l.splice(globalThis.FRAME_PL==='card'&&l.length>1?1:0,0,q)}}
  return l}
/* panels are set in rows of two and three like a manga page, with gutters that lean a different way each time */
function rows(n){const r=[];let k=0;while(n>0){let take=[2,3,3,2,3][k%5];if(n===1)take=1;if(n===4&&take===3)take=2;if(n-take===1&&take===2&&n===3)take=3;take=Math.min(take,n);if(n-take===1)take=take===3?2:3;take=Math.min(take,n);r.push(take);n-=take;k++}return r}
const SPANS={1:[[12]],2:[[7,5],[5,7],[6,6]],3:[[4,4,4],[5,3,4],[3,4,5]]},SLANT=[20,-26,16,-18,28,-14,22];
function gridHtml(list){if(phone())return phGrid(list,card);let i=0,o='',used={1:0,2:0,3:0};
  rows(list.length).forEach((n,ri)=>{const sp=SPANS[n][used[n]++%SPANS[n].length];
    for(let j=0;j<n;j++){const s=list[i++],l=j?SLANT[(ri*3+j)%7]:0,r=j<n-1?SLANT[(ri*3+j+1)%7]:0;
      o+=card(s,{cls:`${sp[j]>=6?'wide':'tall'} span${sp[j]} ${j?'hasl':''} ${j<n-1?'hasr':''} row${n}`,style:`--span:${sp[j]};--l:${l}px;--r:${r}px;--i:${i}`})}});
  return o}
/* the Stand Arrow: a broad leaf with two bites out of it, a trefoil eye, gold edge and filigree, stacked collars, thin straight shaft */
const HALF='M246 95C224 48 166 8 88 2L106 40C134 30 160 44 157 63C154 77 131 75 117 78L94 64L86 79L66 82V95Z',
 EDGE='M229 95C208 58 160 22 108 15L115 30C146 24 172 44 168 66C164 84 138 85 120 86L97 77L91 87L72 90V95Z';
const arrowHead=()=>{const half=f=>`<g${f?' transform="matrix(1 0 0 -1 0 190)"':''}><path d="${HALF}" fill="${f?'#c98a12':'#f6c12c'}"/><path d="M246 95C224 48 166 8 88 2L92 10C164 18 214 56 234 95Z" fill="${f?'#e0a51c':'#ffeaa0'}"/><path d="${EDGE}" fill="${f?'#12352b':'#235a48'}"/>
 <g fill="none" stroke="${f?'#d59a1c':'#ffd95a'}" stroke-width="3" stroke-linecap="round"><path d="M122 25C150 21 180 40 177 66C175 80 160 88 142 90M134 25q4-9 13-6t5 12M154 31q9-5 14 3t-2 14M170 46q10 0 11 10t-8 12M172 72q9 6 3 14t-14 2M152 88q-6 8-14 2"/><path d="M187 52q10 8 14 20M192 47q4 2 7 8M196 78q-8-3-12 4"/><circle cx="186" cy="40" r="4"/><circle cx="148" cy="18" r="3"/></g></g>`;
 return`<g><path d="${HALF}" stroke="var(--ink)" stroke-width="11" stroke-linejoin="round" fill="var(--ink)"/><path d="${HALF}" transform="matrix(1 0 0 -1 0 190)" stroke="var(--ink)" stroke-width="11" stroke-linejoin="round" fill="var(--ink)"/>${half(0)}${half(1)}
 <path d="M246 95L205 91H112L72 95L112 99H205Z" fill="#8fd6b4" opacity=".5"/>
 <g class="eye"><circle cx="183" cy="95" r="10"/><circle cx="170" cy="85" r="10"/><circle cx="170" cy="105" r="10"/><path d="M172 91h-16v8h16z"/></g>
 <g stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"><path d="M70 79Q60 74 52 80L34 82V108L52 110Q60 116 70 111Z" fill="#2c6b55"/><path d="M52 80L34 82V92H70V79Q60 74 52 80Z" fill="#4d9a7c" stroke="none"/><path d="M70 79Q60 74 52 80L34 82V108L52 110Q60 116 70 111Z" fill="none"/><rect x="24" y="72" width="13" height="46" rx="6" fill="#f6c12c"/><rect x="10" y="76" width="14" height="38" rx="6" fill="#2c6b55"/><rect x="-2" y="70" width="13" height="50" rx="6" fill="#f6c12c"/></g><path d="M27 78h7M1 77h7" stroke="#fff3c0" stroke-width="5" stroke-linecap="round"/></g>`};
const fletch=()=>{const v=f=>`<g${f?' transform="matrix(1 0 0 -1 0 150)"':''}><path d="M52 64L8 8H66L84 26L90 12H140L196 64Z" fill="${f?'#8d93a6':'#c9cede'}"/><path d="M52 64L8 8H30L84 64Z" fill="${f?'#737a90':'#eef1f8'}"/><path d="M70 64L34 14M92 64L62 20M114 64L92 28M136 64L112 24M158 64L134 28" fill="none" stroke="var(--ink)" stroke-width="3.5"/><path d="M52 64L8 8H66L84 26L90 12H140L196 64Z" fill="none" stroke="var(--ink)" stroke-width="7" stroke-linejoin="round"/></g>`;return v(0)+v(1)};
function parade(list){if(FRAMING&&parent.STUDIO){const i=list.find(x=>x.id===parent.STUDIO.id),N=phone()?3:4;if(i)return[i,...list.filter(x=>x!==i)].slice(0,N)}const r=rng(hash(new Date().toISOString().slice(0,10))),l=[...list].sort((a,b)=>!!b.art-!!a.art||a.no-b.no);const N=phone()?3:4;if(l.length<=N)return l;const pool=l.filter(x=>!!x.art).length>=N?l.filter(x=>x.art):l,c=[];while(c.length<N&&pool.length)c.push(pool.splice(Math.floor(r()*pool.length),1)[0]);return c}
/* the cover is cut into panels, one for each, and every one of them is alive */
const coverPanel=(x,i,f)=>{const u=x.kind==='user';return`<a class="mp ${cutOf(x)?'':'photo'} ${x.art?'own':''} ${u&&!x.art?'shade':''}" href="#${u?'user':'stand'}-${esc(x.id)}" data-id="${esc(x.id)}" data-kind="${u?'user':'stand'}" style="${u?uvars(x):vars(x)};--fd:${f};--i:${i}" aria-label="${esc(x.name)}"><span class="mpi"><span class="mpg"></span><span class="mpf"></span><span class="mpr"></span><span class="mpd"></span><span class="mpa${kcls(x)}">${pic(x,'cover','',x.art?'':`onload="this.parentNode.classList.toggle('long',this.naturalHeight>this.naturalWidth*1.5)"`)}</span><span class="mpk">ゴゴゴ</span></span><span class="mpn"><b class="face-${x.look.face}">${esc(showName(x))}</b></span></a>`};
function renderArchive(){
  phPre();
  const isU=ui.tab==='users',list=isU?users():all(),ks={};if(isU)for(const u of list){const k=find(u.stand)?'With a Stand on file':'Stand unknown';ks[k]=(ks[k]||0)+1}else for(const s of list)for(const k of kinds(s))ks[k]=(ks[k]||0)+1;
  if(ui.kind&&!Object.keys(ks).some(k=>k.toLowerCase()===ui.kind.toLowerCase()))ui.kind='';
  const chips=Object.entries(ks).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])),pr=parade(list),sorts=isU?USORTS:SORTS;if(!sorts.some(x=>x[0]===ui.sort))ui.sort='no';
  const n=all().length,m=users().length,door=(k,t,j,c)=>`<a class="door d-${k} ${ui.tab===k?'on':''}" href="#${k==='users'?'users':'archive'}" data-tab="${k}" ${ui.tab===k?'aria-current="page"':''}><span class="dj" aria-hidden="true">${j}</span><span class="dt">${t}</span><span class="dc">${c}</span></a>`;
  app.innerHTML=`<div class="archive t-${ui.tab}">
  <header class="mast"><svg class="bigstar" viewBox="0 0 100 94" aria-hidden="true"><path d="${starPath}" fill="var(--ink)" transform="translate(1.6 1.8)"/><path d="${starPath}" fill="var(--pink)"/><path d="${starPath}" fill="none" stroke="var(--ink)" stroke-width="1.2" transform="translate(9 9) scale(.82)"/></svg>
   <div class="cut n${pr.length}">${(()=>{const used=[];return pr.map((x,i)=>{const f=x.kind==='user'?x.look.field:fieldRank(x.look).find(c=>!used.includes(c))||fieldOf(x.look);used.push(f);return coverPanel(x,i,f)}).join('')})()}</div>
   <span class="mjp" aria-hidden="true">幽波紋大図鑑</span><span class="go g1" aria-hidden="true">ゴ</span><span class="go g2" aria-hidden="true">ゴ</span><span class="go g3" aria-hidden="true">ゴ</span>
   <div class="mt"><h1 aria-label="Stand Archive"><span class="w1" aria-hidden="true">${letters('Stand')}</span><span class="w2" aria-hidden="true">${letters('Archive')}</span></h1><p><b>${n}</b> ${n===1?'Stand':'Stands'} and <b>${m}</b> ${m===1?'user':'users'} on file.</p></div>
   <div class="mact">${store.owner?`<a class="slab big" href="#${isU?'newuser':'new'}">${isU?'Add a Stand User':'Manifest a Stand'}</a>`:''}${list.length>1?`<button class="slab ${store.owner?'plain':'big'}" id="draw">${store.owner?'Draw one at random':'Draw a '+(isU?'user':'Stand')}</button>`:''}${store.owner?'':'<span class="hint">Best with sound on</span>'}</div>
  </header>
  <form class="arrow" role="search"><span class="ash"><label class="vh" for="q">Search the archive</label><input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="${isU?'Name, Stand, personality…':'Name, ability, weakness…'}" value="${esc(ui.q)}"><output id="cnt" for="q" aria-live="polite"></output></span>
   <svg class="afl" viewBox="0 0 200 150" aria-hidden="true">${fletch()}</svg><span class="abind b1" aria-hidden="true"></span><svg class="ah" viewBox="-6 -8 262 206" aria-hidden="true">${arrowHead()}</svg></form>
  <nav class="doors" aria-label="Archive sections">${door('stands','Stands','スタンド',n)}${door('users','Stand Users','スタンド使い',m)}${chaptersOf().some(c=>!c.hidden)?`<a class="door d-story" href="#story"><span class="dj" aria-hidden="true">物語</span><span class="dt">Story</span></a>`:''}<a class="door d-duel" href="#duel"><span class="dj" aria-hidden="true">決闘</span><span class="dt">Duel</span></a></nav>
  <nav class="bar" aria-label="Filter and sort"><div class="chips"><button class="chip ${ui.kind?'':'on'}" data-k="">All <b>${list.length}</b></button>${chips.map(([k,n])=>`<button class="chip ${ui.kind===k?'on':''}" data-k="${esc(k)}">${esc(k)} <b>${n}</b></button>`).join('')}</div>
   <label class="sort"><span>Order</span><select id="sort">${sorts.map(x=>`<option value="${x[0]}" ${ui.sort===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></label></nav>
  <main class="grid" id="grid"></main>
  <footer class="foot"><p>${store.owner?'Drop profile files (.md or .txt) anywhere on this page to file them, or drop an image on a panel to give it that picture. Everything is saved to GitHub.':'An illustrated record of original Stands and the people behind them.'}</p><div class="fbtn"><button class="slab plain" id="ownb">${store.owner?'Owner: '+esc(store.who):'Owner'}</button></div></footer></div>`;
  paintGrid(true);
  const q=$('#q');let qn=q.value.length,qt=0;q.oninput=()=>{ui.q=q.value.trim();paintGrid();const n=q.value.length,grew=n>qn;qn=n;if(grew&&!still()&&performance.now()-qt>60){qt=performance.now();dodo(q)}};$('.arrow').onsubmit=e=>{e.preventDefault();loose();const l=matches();if(l.length===1)location.hash=(isU?'user-':'stand-')+l[0].id;else q.blur()};
  $$('.chip').forEach(b=>b.onclick=()=>{ui.kind=b.dataset.k;$$('.chip').forEach(x=>x.classList.toggle('on',x===b));paintGrid()});
  $('#sort').onchange=e=>{ui.sort=e.target.value;paintGrid()};
  if($('#draw'))$('#draw').onclick=()=>{const l=matches();if(l.length)location.hash=(isU?'user-':'stand-')+l[Math.floor(Math.random()*l.length)].id};
  $('#ownb').onclick=keyPanel;footMore();if(phone())phArchive();
}
let gridIds='';
function paintGrid(first){const l=matches(),g=$('#grid'),ids=l.map(s=>s.id).join(),was=!first&&!still()&&!phone()?Object.fromEntries($$('.card',g).map(c=>[c.dataset.id,c.getBoundingClientRect()])):null;
  if(first||ids!==gridIds||!l.length){if(!first&&ids!==gridIds&&!l.length){Snd.voice('muda');FX.kana(centre(),'無駄',6,220);shake(6)}else if(!first&&ids!==gridIds)Snd.syn.paper();gridIds=ids;if(!first)tint(null);
  const isU=ui.tab==='users',tot=(isU?users():all()).length;g.className='grid n'+Math.min(l.length,3)+(isU?' ug':'');
  g.innerHTML=l.length?(isU?phone()?phGrid(l,ucard):l.map((u,i)=>ucard(u,{style:`--i:${i+1}`})).join(''):gridHtml(l)):`<div class="empty"><span class="ejp" aria-hidden="true">？</span><h2>${tot?(isU?'Nobody answers to that':'No Stand answers to that'):isU?'No users on file yet':'The archive is waiting'}</h2><p>${tot?'Try a shorter word, or clear the search.':isU?'Every Stand belongs to someone.':'The first profile has yet to be filed.'}</p>${tot?'<button class="slab plain" id="clr">Clear search</button>':store.owner?`<a class="slab" href="#${isU?'newuser':'new'}">${isU?'Add a Stand User':'Manifest a Stand'}</a>`:''}</div>`;
  if(was)$$('.card',g).forEach((c,i)=>{const o=was[c.dataset.id],n=c.getBoundingClientRect();c.animate(o?[{transform:`translate(${o.x-n.x}px,${o.y-n.y}px) scale(${o.width/n.width},${o.height/n.height})`,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}]:[{scale:.8,opacity:0},{}],{duration:420,delay:o?0:i*40,easing:'cubic-bezier(.2,1.2,.35,1)',fill:'backwards'})});
  }
  $('#cnt').textContent=ui.q||ui.kind?`${l.length} found`:'';
  if($('#clr'))$('#clr').onclick=()=>{ui.q='';ui.kind='';renderArchive()};
  if(!g.dataset.fit||first||g.dataset.fit!==ids){g.dataset.fit=ids;fitAll(g);tilt(g);phLit()}}
function tilt(g){if(!matchMedia('(hover:hover)').matches||calm.matches)return;$$('.card',g).forEach(c=>{let f=0;c.onpointermove=e=>{if(f)return;f=requestAnimationFrame(()=>{f=0;const b=c.getBoundingClientRect();c.style.setProperty('--mx',((e.clientX-b.left)/b.width-.5).toFixed(3));c.style.setProperty('--my',((e.clientY-b.top)/b.height-.5).toFixed(3))})};c.onpointerleave=()=>{c.style.setProperty('--mx',0);c.style.setProperty('--my',0)}})}
/* set each line of a name as large as its box allows */
const CROPFLD=`<p class="fnote cropf" id="cropl"></p>`;
function cropForm(kind,id){const e=$('#cropl');e.innerHTML=id?`<a class="slab plain" href="#frame/${kind}/${esc(id)}">Adjust every place it is shown</a>`:'Every place frames it by itself. Once it is saved, its page has a Framing button to adjust each one.'}
function fitAll(root=document){fitText(root);seat(root)}
function fitText(root){const els=$$('[data-fit]',root);const jobs=els.map(el=>{const w=el.clientWidth,cs=getComputedStyle(el),max=parseFloat(cs.getPropertyValue('--max'))||400,hmax=parseFloat(cs.getPropertyValue('--hmax'))||9999;const ls=$$('.ln',el).map(l=>{l.style.fontSize='100px';return l});return{el,w,max,hmax,ls}});
  for(const j of jobs)j.ws=j.ls.map(l=>l.getBoundingClientRect().width/(l.closest('.tw')?1:1));
  for(const j of jobs){let sz=j.ws.map(w=>Math.min(j.max,100*j.w/Math.max(w,1)*.985));if(sz.length>1){const mn=Math.min(...sz);sz=sz.map(x=>Math.min(x,mn*1.9))}const tot=sz.reduce((a,b)=>a+b*.86,0);const k=tot>j.hmax?j.hmax/tot:1;j.ls.forEach((l,i)=>l.style.fontSize=(sz[i]*k).toFixed(1)+'px')}}

/* ---------- PROFILE ---------- */
const inStory=k=>{const L=chaptersWith(k);return L.length?`<section class="sec ins"><div class="wrap"><h2><i aria-hidden="true">登場</i>In the story</h2><div>${L.map(c=>`<a href="#story/${esc(c.id)}" style="--c1:${esc(c.part.c?.[0]||'#2a0f4a')};--c3:${esc(c.part.c?.[2]||'#ffc21a')}"><b>${c.no}</b><span>${esc(c.title)}</span></a>`).join('')}</div></div></section>`:''};
const JPW={appearance:'外見',main:'能力',secondary:'副能力',limits:'弱点',params:'測定',overall:'総評',extra:'記録'};
function dial(s){ // the diagnostic instrument
  const cx=450,cy=430,U=44,a=i=>-Math.PI/2+i*Math.PI/3,hexa=v=>'M'+[0,1,2,3,4,5].map(i=>pol(cx,cy,v*U,a(i)).map(n1).join(' ')).join('L')+'Z';
  let o='';for(let i=0;i<120;i++){const A=i*Math.PI/60,k=i%20===10?0:i%5===0?18:9;if(k){const p=pol(cx,cy,372,A),q=pol(cx,cy,372-k,A);o+=`M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}`}}
  const val=k=>GRADE_VAL[gradeOf(s,k)];
  const poly2='M'+PARAMS.map((p,i)=>pol(cx,cy,Math.max(.25,val(p[0]))*U,a(i)).map(n1).join(' ')).join('L')+'Z';
  let wedges='';for(let i=0;i<6;i++)if(i%2)wedges+=`<path d="M${cx} ${cy}L${pol(cx,cy,250,a(i)-.52).map(n1).join(' ')}A250 250 0 0 1 ${pol(cx,cy,250,a(i)+.52).map(n1).join(' ')}Z" fill="var(--ac)" opacity=".12"/>`;
  return`<svg class="dial" viewBox="20 0 860 866" role="img" aria-label="Parameter chart: ${PARAMS.map(p=>p[1]+' '+gradeOf(s,p[0])).join(', ')}">
  <circle cx="${cx}" cy="${cy}" r="376" fill="var(--ink)" stroke="var(--pale)" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="346" fill="none" stroke="var(--pale)" stroke-width="1.5" stroke-opacity=".5"/><path d="${o}" stroke="var(--pale)" stroke-width="2.5" stroke-opacity=".8"/>
  <g><path d="${star(cx,cy,342,300,36)}" fill="none" stroke="var(--ac-ink)" stroke-width="2" stroke-opacity=".55"/></g>
  <circle cx="${cx}" cy="${cy}" r="252" fill="var(--deep)"/>${wedges}
  ${[5,4,3,2,1].map(v=>`<path d="${hexa(v)}" fill="${v%2?'none':'var(--pale)'}" fill-opacity=".05" stroke="var(--pale)" stroke-width="${v===5?4:1.8}" stroke-opacity="${v===5?1:.5}"/>`).join('')}
  ${[0,1,2,3,4,5].map(i=>{const p=pol(cx,cy,262,a(i));return`<path d="M${cx} ${cy}L${n1(p[0])} ${n1(p[1])}" stroke="var(--pale)" stroke-width="1.8" stroke-opacity=".6"/>`}).join('')}
  ${['E','D','C','B','A'].map((g,i)=>`<text x="${cx+7}" y="${cy-(i+1)*U+18}" class="dscale">${g}</text>`).join('')}
  <g class="dpoly"><path d="${poly2}" fill="var(--ac)" fill-opacity=".8" stroke="var(--ink)" stroke-width="12" stroke-linejoin="round"/><path d="${poly2}" fill="none" stroke="var(--gl)" stroke-width="6" stroke-linejoin="round"/>${PARAMS.map((p,i)=>{const q=pol(cx,cy,Math.max(.25,val(p[0]))*U,a(i));return`<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="9" fill="var(--gl)" stroke="var(--ink)" stroke-width="4"/>`}).join('')}</g>
  <g transform="translate(${cx-27} ${cy-27})" class="dem">${em(s,'var(--ink)','var(--gl)',54)}</g>
  ${PARAMS.map((p,i)=>{const low=i>=2&&i<=4,R=low?412:390,d=.62,A=a(i),[u,v]=low?[A+d,A-d]:[A-d,A+d],m=pol(cx,cy,R,u).map(n1).join(' '),e=pol(cx,cy,R,v).map(n1).join(' ');return`<path id="da${i}" d="M${m}A${R} ${R} 0 0 ${low?0:1} ${e}" fill="none"/><text class="dn" text-anchor="middle"><textPath href="#da${i}" startOffset="50%">${p[1]}</textPath></text>`}).join('')}
  ${PARAMS.map((p,i)=>{const q=pol(cx,cy,312,a(i)),up=Math.sin(a(i))<-.9,dn=Math.sin(a(i))>.9,rt=Math.cos(a(i))>.1;return`<g class="dnode" data-p="${p[0]}" style="--d:${i}"><path d="${star(q[0],q[1],64,54,18)}" fill="var(--ink)"/><path d="${star(q[0],q[1],56,48,18)}" fill="var(--pale)"/><text x="${n1(q[0])}" y="${n1(q[1])+23}" class="dl" text-anchor="middle">${gradeOf(s,p[0])}</text></g>`}).join('')}</svg>`}
function ring(s,txt){const t=(txt+' ✦ ').toUpperCase();const rep=Math.max(2,Math.round(52/t.length));return`<svg class="ring" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="194" fill="var(--ink)"/><circle cx="200" cy="200" r="186" fill="var(--ac)"/><circle cx="200" cy="200" r="132" fill="var(--ink)"/><path d="${star(200,200,126,104,12)}" fill="var(--gl)"/><circle cx="200" cy="200" r="92" fill="var(--pale)" stroke="var(--ink)" stroke-width="7"/><g transform="translate(136 136)">${em(s,'var(--ink)','var(--pale)',128)}</g></svg><svg class="rspin" viewBox="0 0 400 400" aria-hidden="true"><defs><path id="rp" d="M200 200m-147 0a147 147 0 1 1 294 0a147 147 0 1 1 -294 0"/></defs><text class="rt"><textPath href="#rp" textLength="912" lengthAdjust="spacing">${esc(t.repeat(rep).trim()+' ')}</textPath></text></svg>`}
const CROPS={a:[50,36,1.75],b:[50,35,3.1],c:[76,74,2.7],d:[70,30,2.3]};
const lens=(s,k,cap)=>{const cut=isCut(s),[x,y,z]=CROPS[k==='c'&&s.look.body==='none'?'d':k];if(s.art)return`<figure class="lens ln-${k}"><span class="lw frb">${pic(s,'fig'+k)}</span><figcaption>${cap}</figcaption></figure>`;return`<figure class="lens ln-${k}"><span class="lw"><img style="${cut?`width:${z*100}%;`:`width:${z*72}%;`}translate:${-x}% ${-y}%" src="${artSrc(s)}" alt=""></span><figcaption>${cap}</figcaption></figure>`};
function bodyHtml(body){const b=blocks(body);let o='',ps=[];const fl=list=>{if(!ps.length)return;const lead=list&&/:$/.test(ps[ps.length-1])?ps.pop():'';if(ps.length)o+=`<div class="prose">${ps.map(p=>`<p>${inl(p)}</p>`).join('')}</div>`;if(lead)o+=`<p class="lead">${inl(lead)}</p>`;ps=[]};
  for(const x of b){if(x.p)ps.push(x.p);else{fl(true);o+=`<ul class="strips">${x.list.map((t,j)=>`<li style="--j:${j}"><span>${inl(t)}</span></li>`).join('')}</ul>`}}fl();return o}
function secTitle(main,title,face){return`<h2 class="st"><span class="sk">${words(main)}</span>${title?`<span class="sn face-${face}" style="--len:${Math.max(6,Math.min(22,title.length))}">${words(['slab','stencil','deco','wide','glitch'].includes(face)?title.toUpperCase():title)}</span>`:''}</h2>`}
const tapeText=s=>{const u=`<span class="face-${s.look.face}">${esc(showName(s))}</span><i>✦</i><span>${esc(s.type||'Stand')}</span><i>★</i><span class="tj">${esc(s.jp||'幽波紋')}</span><i>✦</i><span class="ts">${esc(s.main?.title||s.name)}</span><i>★</i>`;return u.repeat(Math.max(2,Math.ceil(150/(s.name.length+(s.type||'').length+(s.main?.title||'').length+12))))};
function renderStand(id){
  const s=find(id);if(!s){if(store.ready){app.innerHTML=`<div class="archive"><div class="empty lone"><h2>That Stand is not on file</h2><p>It may have been renamed or removed.</p><a class="slab" href="#archive">Back to the archive</a></div></div>`}return}
  const L=s.look,list=all(),i=list.findIndex(x=>x.id===id),next=list[(i+1)%list.length],prev=list[(i-1+list.length)%list.length];
  const lim=blocks(s.limitations),limItems=lim.flatMap(b=>b.list||[]),limText=lim.filter(b=>b.p);
  const nl=nameLines(s),nameHtml=c=>`<span class="hn face-${L.face} ${c}" data-fit ${c==='ghost'?'aria-hidden="true"':''}>${nl.map(l=>`<span><span class="ln">${c==='ghost'?esc(l):letters(l)}</span></span>`).join('')}</span>`;
  document.title=s.name+' · Stand Archive';
  app.innerHTML=`<article class="prof fr-${L.frame} lay-${L.layout} fc-${L.face}" style="${vars(s)}">
  <nav class="ptop" aria-label="Profile"><a class="slab back" href="#archive">Archive</a><span class="pbtn">${store.owner?`<label class="slab plain upl">${s.art?'Change image':'Upload image'}<input type="file" id="pimg" accept="image/*"></label>${s.art?`<a class="slab plain" href="#frame/stand/${esc(id)}">Framing</a><button class="slab plain" id="noimg">Remove image</button>`:''}`:''}${Duel.ready(s)?`<a class="slab plain" href="#duel/${esc(s.id)}">Challenge</a>`:''}<button class="slab plain" id="cardb">Card</button>${all().length>1?`<a class="slab plain" href="#compare/${esc(s.id)}">Compare</a>`:''}<button class="slab plain" id="copy">Copy profile</button><button class="slab plain" id="dl">Download</button>${store.owner?`<a class="slab plain" href="#edit-${esc(s.id)}">Edit</a><button class="slab plain" id="del">Delete</button>`:''}</span></nav>
  <header class="hero"><div class="hg"></div><canvas class="hp" aria-hidden="true"></canvas><div class="hh"></div><div class="hsl" aria-hidden="true"></div>
   <span class="hno" aria-hidden="true">${pad(s.no)}</span>
   ${nameHtml('ghost')}
   <div class="hart ${isCut(s)?'':'photo'} ${s.art?'own':''}${kcls(s)}">${pic(s,'hero','Artwork of '+esc(s.name))}</div>
   <h1 aria-label="${esc(s.name)}">${nameHtml('front').replace('<span ','<span aria-hidden="true" ')}</h1>
   <span class="hjp" aria-hidden="true">${esc(s.jp||'幽波紋')}</span>
   <span class="hgo" aria-hidden="true"><i>ゴ</i><i>ゴ</i><i>ゴ</i><i>ゴ</i></span>
   <div class="hid"><span class="hem" aria-hidden="true">${em(s,'var(--ink)','var(--gl)',72)}</span><div><p class="hty">${esc(s.type||'Unclassified')}</p><p class="hab">${esc(s.main?.title||'')}</p>${usersOf(s.id).map(u=>`<a class="husr" href="#user-${esc(u.id)}" style="${uvars(u)}">User <b>${esc(u.name)}</b></a>`).join('')}</div></div>
   <div class="hst">${miniRadar(s,120)}${miniGrades(s)}</div>
   <div class="hdeco" aria-hidden="true"></div>
   <button type="button" class="rushb">Hold the Stand to unleash it</button>
  </header>
  <div class="tape" aria-hidden="true"><div>${tapeText(s)}${tapeText(s)}</div></div>
  ${s.appearance?`<section class="sec app"><div class="wrap"><div class="apt">${secTitle('Appearance','',L.face)}<div class="prose drop">${mdHtml(s.appearance.replace(/^\s*#+\s*appearance\s*\n+/i,''))}</div></div>
   <div class="aps" aria-hidden="true">${lens(s,'a','Fig. A')}${lens(s,'b','Fig. B')}${lens(s,'c','Fig. C')}<span class="apx"></span></div><span class="vj" aria-hidden="true">${kanji(JPW.appearance)}</span></div></section>`:''}
  ${s.main?.body||s.main?.title?`<section class="sec main"><div class="mgd" aria-hidden="true"></div><span class="mclip" aria-hidden="true"><svg class="mbu" viewBox="-500 -500 1000 1000" aria-hidden="true">${Array.from({length:44},(_,k)=>`<path d="${wedge(0,0,250+(k*37%90),500,k*Math.PI/22,.004,.02+(k%3)*.014)}" fill="var(--${k%2?'ac':'g2'})"/>`).join('')}</svg></span><div class="wrap">${secTitle('Main Ability',s.main.title,L.face)}<div class="mtx">${bodyHtml(s.main.body)}</div><div class="mring">${ring(s,s.main.title||s.name)}</div><span class="vj" aria-hidden="true">${kanji(JPW.main)}</span></div></section>`:''}
  ${(s.secondary||[]).map((x,k)=>`<section class="sec sub ${k%2?'alt':''}"><div class="sgd" aria-hidden="true"></div><div class="sem" aria-hidden="true">${em(s,'var(--pale)','var(--g1)',600)}</div><div class="wrap">${secTitle('Secondary Ability',x.title,L.face)}<div class="stx">${bodyHtml(x.body)}</div><span class="vj" aria-hidden="true">${kanji(JPW.secondary)}</span></div></section>`).join('')}
  ${(s.extra||[]).map(x=>`<section class="sec ext"><div class="wrap">${secTitle(x.title,'',L.face)}<div class="etx">${bodyHtml(x.body)}</div><span class="vj" aria-hidden="true">${kanji(JPW.extra)}</span></div></section>`).join('')}
  ${s.limitations?`<section class="sec lim"><div class="limart ${isCut(s)?'':'photo'}${kcls(s)}" aria-hidden="true">${pic(s,'lim')}</div><div class="limtone" aria-hidden="true"></div><div class="wrap"><h2 class="lh"><span>Limitations</span></h2><div class="lbody">${limText.map(b=>`<p class="lp">${inl(b.p)}</p>`).join('')}<ul class="ll">${limItems.map((t,j)=>`<li style="--j:${j}"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 2L30 22L54 4L40 30L58 54L30 40L6 58L20 30Z" fill="var(--lx)"/></svg><span>${inl(t)}</span></li>`).join('')}</ul></div><span class="vj" aria-hidden="true">${kanji(JPW.limits)}</span></div></section>`:''}
  <section class="sec prm"><div class="pgd" aria-hidden="true"></div><div class="wrap">${secTitle('Stand Parameters','',L.face)}<div class="pdial">${dial(s)}<p class="phint">Press a grade to see it proven</p></div><div class="plist" role="group" aria-label="Parameters">${PARAMS.map((p,j)=>{const g=gradeOf(s,p[0]),v=GRADE_VAL[g];return`<div class="pi" data-p="${p[0]}" tabindex="0" role="button" style="--j:${j}"><span class="pg">${g}</span><span class="pn">${p[1]}<i aria-hidden="true">${p[2]}</i></span><span class="pb" aria-hidden="true">${[1,2,3,4,5].map(n=>`<i class="${v>=n?'on':''}"></i>`).join('')}${v>5?'<i class="on inf"></i>':''}</span><span class="pw">${GRADE_WORD[g]||''}</span></div>`}).join('')}</div><span class="vj" aria-hidden="true">${kanji(JPW.params)}</span></div></section>
  ${Duel.ready(s)?(h=>h?`<section class="sec hmg"><canvas width="1280" height="560" aria-hidden="true"></canvas><div class="wrap"><h2><i aria-hidden="true">${h.jp}</i><span>Own ground</span>${esc(h.name)}</h2><p class="hml">${esc(h.line)}</p><p>${h.why}</p><a class="slab" href="#duel/${esc(s.id)}" data-home="${h.id}">Fight here</a></div></section>`:'')(Duel.homeOf(s.id)):''}
  ${Duel.ready(s)?(R=>`<section class="sec rqm"><svg class="rqa" viewBox="-6 -8 262 206" aria-hidden="true">${arrowHead()}</svg><div class="wrap">${secTitle('Requiem',R.title,L.face)}<p class="rql">${esc(R.line)}</p><div class="rqg">${R.list.map(([a,b],j)=>`<div style="--j:${j}"><b>${a}</b><p>${b}</p></div>`).join('')}</div><p class="rqn">In the Duel's Requiem mode, for whoever the Arrow goes through.</p><span class="vj" aria-hidden="true">${kanji('鎮魂歌')}</span></div></section>`)(Duel.requiemOf(s)):''}
  ${s.overall?`<section class="sec ovr"><div class="ogd" aria-hidden="true"></div><div class="wrap"><h2 class="ok">Overall Characteristics</h2><blockquote>${blocks(s.overall).map(b=>b.p?`<p>${/[<*_`]/.test(b.p)?inl(b.p):words(b.p)}</p>`:`<ul>${b.list.map(x=>`<li>${inl(x)}</li>`).join('')}</ul>`).join('')}</blockquote><div class="oart ${isCut(s)?'':'photo'}${kcls(s)}" aria-hidden="true">${pic(s,'overall')}</div></div></section>`:''}
  ${inStory('s:'+s.id)}
  ${list.length>1?`<nav class="nextn two" aria-label="More Stands"><a class="tprev" href="#stand-${esc(prev.id)}" style="${vars(prev)}"><span>Previous</span><b class="face-${prev.look.face}">${esc(showName(prev))}</b></a><a class="tnext" href="#stand-${esc(next.id)}" style="${vars(next)}"><span class="tna frx ${isCut(next)?'':'photo'}${kcls(next)}">${pic(next,'next')}</span><span class="tnl">Next Stand</span><b class="face-${next.look.face}">${esc(showName(next))}</b></a></nav>`:''}
  </article>`;
  fitAll();heroInk(s);moods();
  $('#copy').onclick=e=>copyText(toMarkdown(s),e.currentTarget);
  $('#dl').onclick=()=>saveFile(s.id+'.md',toMarkdown(s,true));
  if(store.owner){$('#pimg').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)setImage('stand',s.id,f)};if($('#noimg'))$('#noimg').onclick=e=>ask(e.currentTarget,'Remove it?',()=>setImage('stand',s.id,null));
   $('#del').onclick=e=>ask(e.currentTarget,`Delete ${s.name}?`,async()=>{toast('Deleting…');await dropItem('stand',s.id,s.name);boom();location.hash='archive';toast(s.name+' deleted')})}
  $$('.plist .pi').forEach(li=>{const on=v=>$$('.dnode').forEach(n=>n.classList.toggle('hot',v&&n.dataset.p===li.dataset.p));li.onpointerenter=li.onfocus=()=>on(true);li.onpointerleave=li.onblur=()=>on(false)});
  {const h=$('.hmg');if(h){const c=$('canvas',h),a=$('[data-home]',h);a.addEventListener('click',()=>Duel.at(a.dataset.home));const io2=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;io2.disconnect();c.getContext('2d').drawImage(Duel.postcard(a.dataset.home,1280,560),0,0);c.classList.add('in')},{rootMargin:'400px'});io2.observe(h)}}$('#cardb').onclick=()=>cardSheet(s);demos(s);enliven($('.hero .hart'),s);phProfile(s);watch();
}
let io;function watch(){io?.disconnect();if(calm.matches||!('IntersectionObserver'in window))return;io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('play');secIn(e.target);io.unobserve(e.target)}}),phone()?{rootMargin:'0px 0px -12% 0px'}:{threshold:.18});$$('.sec').forEach(s=>io.observe(s))}

/* ---------- MANIFEST: create and edit ---------- */
let draft=null;
const TEMPLATE=`# STAND NAME\n*Stand Profile*\n\n**Stand Type:** Humanoid / Close-Range\n\n## Appearance\n\n\n\n## Main Ability — Title\n\n\n\n## Secondary Ability — Title\n\n\n\nIt can:\n- \n- \n\n## Limitations\n\n- \n- \n\n## Stand Parameters\n\n| Parameter | Grade |\n|---|:---:|\n| Destructive Power | C |\n| Speed | C |\n| Range | C |\n| Persistence | C |\n| Precision | C |\n| Development Potential | C |\n\n**Overall Characteristics:** \n`;
const draftKey='stand-archive-draft';
const saveDraft=()=>{try{localStorage.setItem(draftKey,JSON.stringify({...draft,art:'',themeNew:undefined}))}catch{}};
function renderForm(id){
  const editing=id?find(id):null;
  if(id&&!editing){app.innerHTML='';return renderStand(id)}
  let d=editing?JSON.parse(JSON.stringify(editing)):null;
  if(!d){try{const x=JSON.parse(localStorage.getItem(draftKey)||'null');if(x&&!x.id0&&(x.name||x.appearance||x.main?.body))d=x}catch{}}
  draft=d||blankStand();draft.id0=editing?id:'';draft.art0=editing?editing.art||'':'';draft.look=draft.look||{};
  if(editing){draft.art=editing.art||''}
  document.title=(editing?'Edit '+editing.name:'Manifest a Stand')+' · Stand Archive';
  const F2=(k,l,v,x='')=>`<label class="fld ${x}"><span>${l}</span><input id="f-${k}" data-f="${k}" value="${esc(v)}" autocomplete="off"></label>`,
   T2=(k,l,v,r=5,x='')=>`<label class="fld ${x}"><span>${l}</span><textarea id="f-${k}" data-f="${k}" rows="${r}">${esc(v)}</textarea></label>`;
  app.innerHTML=`<div class="forge">
  <nav class="ptop"><a class="slab back" href="#${editing?'stand-'+esc(id):'archive'}">${editing?'Back':'Archive'}</a></nav>
  <header class="fh"><h1>${editing?'Reshape<br>'+esc(editing.name):'Manifest<br>a Stand'}</h1>${editing?'':'<p>Paste a whole profile. The archive reads it, fills every field and inks the figure. Then adjust anything you like.</p>'}</header>
  <div class="fgrid"><div class="fcol">
   <section class="fs paste"><label class="fl" for="paste">${editing?'Paste a new version':'Paste the profile'}</label><textarea id="paste" rows="${editing?4:6}" spellcheck="false" placeholder="# CLAYMORE&#10;*Stand Profile*&#10;&#10;**Stand Type:** Humanoid / Close-Range&#10;&#10;## Appearance …"></textarea><div class="prow"><output id="pmsg" aria-live="polite">Markdown or plain text both work.</output><button class="slab plain" type="button" id="tpl">Start from a blank template</button></div></section>
   <section class="fs img"><h2>Image</h2><div class="dzr"><label class="dz" id="dz"><input id="artf" type="file" accept="image/*"><span class="dzp" id="dzp"></span><span class="dzt"><b id="dzb">Upload an image</b><span>Click to choose one, drop it here, or paste it. PNG, JPG, WebP, GIF and SVG work. A transparent PNG stands free of its panel.</span></span></label>
    <div class="dzo" id="dzo" hidden><label class="fld" id="fyl"><span>Move the picture up or down</span><input type="range" id="fy" min="0" max="100" step="1"></label>${CROPFLD}<button class="slab plain" type="button" id="noart">Remove image</button></div></div></section>
   <section class="fs"><h2>Identity</h2><div class="f2">${F2('name','Name',draft.name)}${F2('type','Stand type',draft.type)}${F2('jp','Name in Japanese (optional)',draft.jp)}</div></section>
   <section class="fs"><h2>Appearance</h2>${T2('appearance','Description',draft.appearance,7)}</section>
   <section class="fs"><h2>Abilities</h2><div class="abil">${F2('main.title','Main ability',draft.main.title)}${T2('main.body','What it does',draft.main.body,6)}</div><div id="subs"></div><button class="slab plain" type="button" id="addsub">Add a secondary ability</button></section>
   <section class="fs"><h2>Limitations</h2>${T2('limitations','One per line, each starting with a dash',draft.limitations,7)}</section>
   <section class="fs"><h2>Parameters</h2><div class="gset">${PARAMS.map(p=>`<fieldset class="gr"><legend>${p[1]}</legend>${GRADES.map(g=>`<label><input type="radio" name="g-${p[0]}" id="g-${p[0]}-${GRADES.indexOf(g)}" value="${g}" ${draft.params[p[0]]===g?'checked':''}><span>${g}</span></label>`).join('')}</fieldset>`).join('')}</div></section>
   <section class="fs"><h2>Overall characteristics</h2>${T2('overall','Summary',draft.overall,4)}</section>
   <section class="fs thm"><h2>Theme music</h2><p class="fnote">Plays on this Stand's page, and its user's, instead of the archive's own music. MP3, OGG, M4A or WAV, up to 15 MB.</p><div class="thr"><label class="slab plain thu"><input id="thf" type="file" accept="audio/*"><span id="thb">Choose a piece of music</span></label><button class="slab plain" type="button" id="thx">Remove it</button></div><audio id="tha" controls preload="none"></audio><output id="thm" aria-live="polite"></output></section>
   <section class="fs" id="exs" hidden><h2>Other sections</h2><div id="exl"></div></section>
  </div>
  <aside class="fside"><div class="fprev" id="prev"></div>
   <section class="fs look"><h2>Drawn look</h2><div class="lbtn"><button class="slab plain" type="button" id="shuf">Reshuffle</button><button class="slab plain" type="button" id="auto">Match the text</button></div>
    <div class="cols">${COLOR_UI.map(c=>`<label><input type="color" id="c-${c[0]}" data-c="${c[0]}"><span>${c[1]}</span></label>`).join('')}</div>
    <div class="steps">${LOOK_UI.map(([k,l])=>`<div class="step"><label for="l-${k}">${l}</label><span><button type="button" data-st="${k}" data-d="-1" aria-label="Previous ${l}">‹</button><select id="l-${k}" data-l="${k}">${Object.entries(LABEL[k]).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select><button type="button" data-st="${k}" data-d="1" aria-label="Next ${l}">›</button></span></div>`).join('')}</div>
    <fieldset class="ems"><legend>Emblem</legend>${Object.keys(EMBLEMS).map(k=>`<button type="button" data-e="${k}" aria-label="${k}">${emblemSvg(k,'currentColor','var(--pbg)',30)}</button>`).join('')}</fieldset></section>
   <div class="fsave"><button class="slab big" type="button" id="save">${editing?'Save changes':'File this Stand'}</button><output id="smsg" aria-live="polite"></output></div>
  </aside></div></div>`;
  const subs=()=>{$('#subs').innerHTML=draft.secondary.map((x,i)=>`<div class="abil"><label class="fld"><span>Secondary ability</span><input id="s-t${i}" data-si="${i}" data-sk="title" value="${esc(x.title)}" autocomplete="off"></label><label class="fld"><span>What it does</span><textarea id="s-b${i}" data-si="${i}" data-sk="body" rows="6">${esc(x.body)}</textarea></label><button type="button" class="lnk" data-rm="${i}">Remove this ability</button></div>`).join('');
    const ex=draft.extra||[];$('#exs').hidden=!ex.length;$('#exl').innerHTML=ex.map((x,i)=>`<div class="abil"><label class="fld"><span>Heading</span><input id="x-t${i}" data-xi="${i}" data-sk="title" value="${esc(x.title)}"></label><label class="fld"><span>Text</span><textarea id="x-b${i}" data-xi="${i}" data-sk="body" rows="4">${esc(x.body)}</textarea></label><button type="button" class="lnk" data-xrm="${i}">Remove this section</button></div>`).join('')};
  const put=()=>{ // model -> fields
    for(const e of $$('[data-f]')){const k=e.dataset.f.split('.');e.value=(k[1]?draft[k[0]][k[1]]:draft[k[0]])||''}
    for(const p of PARAMS)for(const r of $$(`[name="g-${p[0]}"]`))r.checked=r.value===draft.params[p[0]];subs()};
  let pt=0;const prev=()=>{clearTimeout(pt);pt=setTimeout(()=>{if(!$('#prev'))return;const s={...draft,id:'preview',no:editing?editing.no:Math.max(0,...all().map(x=>x.no))+1,look:withLook({...draft}),name:draft.name||'Unnamed'};s.look.cut=draft.look.cut;s.look.fy=draft.look.fy;
     $('#prev').innerHTML=card(s,{cls:'tall',dead:true});for(const[k,u]of[...urls]){if(k[0]==='a'&&urls.size>90){URL.revokeObjectURL(u);urls.delete(k)}}fitAll($('#prev'));
     for(const e of $$('[data-c]'))e.value=s.look[e.dataset.c];for(const e of $$('[data-l]'))e.value=s.look[e.dataset.l];for(const e of $$('[data-e]'))e.classList.toggle('on',e.dataset.e===s.look.emblem);
     const own=!!draft.art;$('#dzo').hidden=!own;$('#fyl').hidden=draft.look.cut==='yes';$('#fy').value=draft.look.fy??20;cropForm('stand',draft.id0);$('#dzb').textContent=own?'Change the image':'Upload an image';$('#dzp').style.backgroundImage=own?`url("${draft.art}")`:'';$('#dzp').style.backgroundPosition=`50% ${draft.look.fy??20}%`;saveDraft()},60)};
  app.oninput=e=>{const t=e.target;if(view.name!=='form')return;
    if(t.dataset.f){const k=t.dataset.f.split('.');if(k[1])draft[k[0]][k[1]]=t.value;else draft[k[0]]=t.value}
    else if(t.dataset.si!==undefined)draft.secondary[t.dataset.si][t.dataset.sk]=t.value;
    else if(t.dataset.xi!==undefined)draft.extra[t.dataset.xi][t.dataset.sk]=t.value;
    else if(t.name?.startsWith('g-'))draft.params[t.name.slice(2)]=t.value;
    else if(t.id==='fy')draft.look.fy=+t.value;
    else if(t.dataset.c)draft.look[t.dataset.c]=t.value;
    else if(t.dataset.l)draft.look[t.dataset.l]=t.value;
    else if(t.id==='paste'){if(t.value.trim().length<8)return;const p=parseProfile(t.value);if(p.found.length&&p.found.length!==+t.dataset.n){t.dataset.n=p.found.length;readBeats(p.found.length)}const keep={id0:draft.id0,art:draft.art,no:draft.no};
      if(!p.found.length){$('#pmsg').textContent='No profile found in that text yet.';return}
      const look={...(editing&&!Object.keys(p.look).length?draft.look:p.look),...keepImg()};Object.assign(draft,blankStand(),p,keep,{look,jp:p.jp||draft.jp});delete draft.found;delete draft.missing;put();
      $('#pmsg').innerHTML=`<b>Read:</b> ${esc(p.found.join(', '))}.${p.missing.length?` <b class="warn">Not found:</b> ${esc(p.missing.join(', '))}.`:''}`}
    else return;prev()};
  app.onclick=e=>{const t=e.target.closest('button');if(!t||view.name!=='form')return;const d=t.dataset;
    if(d.rm!==undefined){draft.secondary.splice(+d.rm,1);subs();prev()}else if(d.xrm!==undefined){draft.extra.splice(+d.xrm,1);subs();prev()}
    else if(d.e){draft.look.emblem=d.e;prev()}
    else if(d.st){const ks=Object.keys(LABEL[d.st]),c=withLook(draft)[d.st];draft.look[d.st]=ks[(ks.indexOf(c)+ +d.d+ks.length)%ks.length];prev()}};
  $('#addsub').onclick=()=>{draft.secondary.push({title:'',body:''});subs();$('#s-t'+(draft.secondary.length-1)).focus();prev()};
  $('#tpl').onclick=()=>{const p=$('#paste');p.value=TEMPLATE;p.focus();p.setSelectionRange(2,12);p.dispatchEvent(new Event('input',{bubbles:true}))};
  const keepImg=()=>Object.fromEntries(['cut','fy','crop','frames'].filter(k=>draft.look[k]!==undefined).map(k=>[k,draft.look[k]]));
  $('#shuf').onclick=()=>{draft.look={salt:1+Math.floor(Math.random()*1e6),...keepImg()};prev()};
  $('#auto').onclick=()=>{draft.look=keepImg();prev()};
  $('#artf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)await useImage(f,prev)};
  $('#noart').onclick=()=>{draft.art='';delete draft.look.cut;delete draft.look.fy;delete draft.look.crop;delete draft.look.frames;prev()};
  $('#save').onclick=async()=>{const m=$('#smsg');draft.name=draft.name.trim();if(!draft.name){m.textContent='Give it a name first.';Snd.voice('muda');shake(6,260,$('.fside'));FX.kana(mid(m),'無駄',5,150);$('#f-name').focus();return}
    if(!store.owner){m.textContent='Sign in as the owner first.';keyPanel();return}
    const id0=draft.id0;let id=slug(draft.name);if(id!==id0){let b=id,n=2;while(find(id))id=b+'-'+n++}
    const v={name:draft.name,jp:draft.jp||'',type:draft.type.trim(),appearance:draft.appearance,main:draft.main,secondary:draft.secondary.filter(x=>x.title||x.body),limitations:draft.limitations,params:draft.params,overall:draft.overall,extra:draft.extra||[],look:{...withLook(draft)},no:editing?editing.no:draft.no&&!all().some(x=>x.no===draft.no)?draft.no:Math.max(0,...all().map(x=>x.no))+1,updated:Date.now()};
    const hit=strike(phone()&&$('#dock .core')||$('#save'));$('#save').disabled=true;m.textContent='Saving to GitHub…';
    try{await putItem('stand',id,v,{art:draft.art===draft.art0?undefined:draft.art,theme:draft.themeNew,from:id0||undefined});
      try{localStorage.removeItem(draftKey)}catch{}await hit;if(!editing)fresh=id;cache=null;urls.clear();replaced=true;location.replace('#stand-'+id);toast(editing?'Changes saved':v.name+' is on file')}
    catch(err){Snd.voice('omg');$('#save').disabled=false;m.textContent='That did not save ('+(err?.message||err?.code||'unknown error')+'). Copy your text before leaving this page.'}};
  app.onpaste=async e=>{if(view.name!=='form')return;const f=[...(e.clipboardData?.files||[])].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();await useImage(f,prev)}};
  themeForm();subs();prev();phForm();
}
/* a piece of music of its own */
function themeForm(){const show=()=>{const own=draft.themeNew!==undefined?draft.themeNew:draft.theme?artUrl(draft.theme):'';$('#thb').textContent=own?'Change the music':'Choose a piece of music';$('#thx').hidden=!own;$('#tha').hidden=!own;if(own&&$('#tha').dataset.s!==own.slice(0,80)+own.length){$('#tha').dataset.s=own.slice(0,80)+own.length;$('#tha').src=own}};draft.themeNew=undefined;show();
 $('#thf').onchange=async e=>{const f=e.target.files[0],m=$('#thm');e.target.value='';if(!f)return;if(!f.type.startsWith('audio/')&&!/\.(mp3|ogg|m4a|wav|opus|aac|flac)$/i.test(f.name)){m.textContent='That is not a piece of music.';return}if(f.size>15*1048576){m.textContent=`That file is ${(f.size/1048576).toFixed(1)} MB. Keep it under 15.`;return}m.textContent='Reading it…';const r=new FileReader();r.onload=()=>{let d=r.result;if(!/^data:audio/.test(d))d='data:audio/'+(f.name.split('.').pop()||'mp3').toLowerCase()+';base64,'+d.slice(d.indexOf(',')+1);draft.themeNew=d;m.textContent=`${f.name}, ${(f.size/1048576).toFixed(1)} MB. It is saved with everything else.`;show()};r.onerror=()=>m.textContent='That file could not be read.';r.readAsDataURL(f)};
 $('#thx').onclick=()=>{draft.themeNew='';$('#tha').pause();$('#thm').textContent='It goes when you save.';show()};$('#tha').onplay=()=>Snd.duck(.1,600)}
/* shrink an uploaded picture so it stores and loads quickly; a transparent one is trimmed and treated as a cut-out */
async function readImage(file){
  try{let im,url='';
    try{im=await createImageBitmap(file)}catch{url=URL.createObjectURL(file);im=new Image();im.src=url;await im.decode()}
    const iw=im.naturalWidth||im.width||1000,ih=im.naturalHeight||im.height||1250;
    let k=Math.min(/svg/.test(file.type)?99:1,1600/iw,2000/ih),c=document.createElement('canvas');c.width=Math.max(1,Math.round(iw*k));c.height=Math.max(1,Math.round(ih*k));
    let x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);if(url)URL.revokeObjectURL(url);
    const W=c.width,Ht=c.height,d=x.getImageData(0,0,W,Ht).data,A=(X,Y)=>d[(Y*W+X)*4+3];
    let clear=0,n=0;for(let i=0;i<100;i++){const X=Math.floor(i/100*W),Y=Math.floor(i/100*Ht*.6);for(const v of[A(X,0),A(0,Y),A(W-1,Y)]){n++;if(v<40)clear++}}
    const isC=clear/n>.5;
    if(isC){let x0=W,y0=Ht,x1=0,y1=0;for(let Y=0;Y<Ht;Y+=2)for(let X=0;X<W;X+=2)if(A(X,Y)>24){if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}
      if(x1>x0&&y1>y0){const t=document.createElement('canvas');t.width=Math.min(W-x0,x1-x0+2);t.height=Math.min(Ht-y0,y1-y0+2);t.getContext('2d').drawImage(c,-x0,-y0);c=t}}
    const enc=q=>{const w=c.toDataURL('image/webp',q);return w.startsWith('data:image/webp')?w:isC?c.toDataURL('image/png'):c.toDataURL('image/jpeg',q)};
    let q=.9,src=enc(q),g=0;while(src.length>760000&&g++<12){if(q>.62)q-=.14;else{const t=document.createElement('canvas');t.width=Math.round(c.width*.8);t.height=Math.round(c.height*.8);t.getContext('2d').drawImage(c,0,0,t.width,t.height);c=t}src=enc(q)}
    return{src,cut:isC}}
  catch{toast('That file could not be read as an image. Try PNG, JPG or WebP');return null}}
async function useImage(file,done){const im=await readImage(file);if(!im)return;draft.art=im.src;delete draft.look.fy;delete draft.look.crop;delete draft.look.frames;if(im.cut)draft.look.cut='yes';else delete draft.look.cut;done();Snd.voice('dojyan');Snd.play('aura',{g:.7});setTimeout(()=>{const p=$('#prev');p&&FX.burst(mid(p),30,760)},120)}

/* ---------- small helpers ---------- */
let tt=0;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');if(/not|blocked|can look/.test(m))Snd.voice('omg');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
function ask(btn,label,yes){if(btn.dataset.sure){delete btn.dataset.sure;Promise.resolve().then(yes).catch(e=>toast('That could not be saved: '+(e?.message||'try again')));return}const old=btn.textContent;Snd.voice('bomb');btn.dataset.sure=1;btn.textContent=label;btn.classList.add('sure');setTimeout(()=>{if(btn.isConnected&&btn.dataset.sure){delete btn.dataset.sure;btn.textContent=old;btn.classList.remove('sure')}},3500)}
async function copyText(t,btn){const ok=()=>{const o=btn.textContent;btn.textContent='Copied';Snd.syn.coin();FX.burst(mid(btn),18,520);setTimeout(()=>btn.isConnected&&(btn.textContent=o),1600)};
  try{await navigator.clipboard.writeText(t);ok()}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{document.execCommand('copy');ok()}catch{toast('Copying is blocked here')}a.remove()}}
async function saveFile(name,data){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
async function importFiles(files){if(!store.owner)return keyPanel();let n=0,bad=0;const st=[],us=[];
  for(const f of files){try{const t=await f.text();if(isUserText(t)){const{found,missing,id,...v}=parseUser(t);if(v.name&&found.length>1)us.push([id,v]);else bad++}else{const{found,missing,id,...v}=parseProfile(t);if(v.name&&found.length>1){v.look=withLook(v);st.push([id,v])}else bad++}}catch{bad++}}
  n=st.length+us.length;if(!n){toast('That could not be read as a profile');return}toast('Saving to GitHub…');
  try{await commit(`File ${n} profile${n>1?'s':''}`,(d,f)=>{for(const[id,v]of st)putInto(d,f,'stand',id,v);for(const[id,v]of us)putInto(d,f,'user',id,v)});urls.clear();route(true);toast(`${n} filed${bad?`, ${bad} could not be read`:''}`)}catch(e){toast('That could not be saved: '+e.message)}}
addEventListener('dragover',e=>{if([...(e.dataTransfer?.types||[])].includes('Files')){e.preventDefault();document.body.classList.add('drag')}});
addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('drag')});
addEventListener('drop',async e=>{const fs=[...(e.dataTransfer?.files||[])];document.body.classList.remove('drag');if(!fs.length)return;e.preventDefault();
  if(!store.owner&&view.name==='archive'){toast('Only the owner can file things here');return}
  if(view.name==='uform'){const im=fs.find(f=>f.type.startsWith('image/'));if(im)useUserImage(im);else{const p=$('#paste');p.value=await fs[0].text();p.dispatchEvent(new Event('input',{bubbles:true}))}return}
  if(view.name==='form'){const im=fs.find(f=>f.type.startsWith('image/'));if(im){await useImage(im,()=>$('#f-name').dispatchEvent(new Event('input',{bubbles:true})));return}const t=await fs[0].text(),p=$('#paste');p.value=t;p.dispatchEvent(new Event('input',{bubbles:true}));return}
  const pic=fs.find(f=>f.type.startsWith('image/'));if(pic){const c=e.target.closest?.('.card,.mp'),k=/^(stand|user)$/.test(view.name)?view.name:c?.dataset.kind||'stand',id=/^(stand|user)$/.test(view.name)?view.id:c?.dataset.id;if(id)setImage(k,id,pic);else toast('Drop the image on a panel');return}
  importFiles(fs)});
addEventListener('paste',e=>{if(!/^(stand|user)$/.test(view.name)||!store.owner)return;const f=[...(e.clipboardData?.files||[])].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();setImage(view.name,view.id,f)}});
addEventListener('keydown',e=>{const ty=/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='/'&&!ty&&$('#q')){e.preventDefault();$('#q').focus()}
  if($('.keyp'))return;if(/^(stand|user)$/.test(view.name)&&!ty&&!turning){const us=view.name==='user';if(e.key==='Escape'){Snd.syn.rewind();location.hash=us?'users':'archive'}const l=us?users():all(),pre=view.name+'-',i=l.findIndex(x=>x.id===view.id);if(l.length>1&&i>=0){if(e.key==='ArrowRight')location.hash=pre+l[(i+1)%l.length].id;if(e.key==='ArrowLeft')location.hash=pre+l[(i-1+l.length)%l.length].id}}});

/* ---------- routes ---------- */
const view={name:'',id:''};let keepY=0,last=[innerWidth/2,innerHeight/2];
addEventListener('pointerdown',e=>{last=[e.clientX,e.clientY]},true);
try{history.scrollRestoration='manual'}catch{}
function route(quiet){const was=view.name;
  if(was==='archive'&&!quiet&&!turning)keepY=scrollY;
  const go=tab=>{const h=decodeURIComponent(location.hash.slice(1));let m;Duel.stop();document.body.classList.remove('vsdone');app.oninput=app.onclick=app.onpaste=null;if(rush){rushEnd()}
    document.body.classList.toggle('q',!!quiet);document.body.classList.toggle('tabin',tab===true);
    if(m=h.match(/^stand-(.+)$/)){view.name='stand';view.id=m[1];renderStand(m[1])}
    else if(m=h.match(/^user-(.+)$/)){view.name='user';view.id=m[1];renderUser(m[1])}
    else if(PAGES[h.split('/')[0]]){view.name='page';view.id=h;PAGES[h.split('/')[0]](h.split('/').slice(1))}
    else if(m=h.match(/^duel(\/.*)?$/)){view.name='duel';view.id='';Duel.route(m[1])}
    else if((h==='newuser'||(m=h.match(/^edituser-(.+)$/)))&&store.owner){view.name='uform';view.id=m?m[1]:'';renderUserForm(view.id)}
    else if((h==='new'||(m=h.match(/^edit-(.+)$/)))&&store.owner){view.name='form';view.id=m?m[1]:'';renderForm(view.id)}
    else{const t=h==='users'||h==='newuser'?'users':'stands';if(t!==ui.tab){ui.tab=t;ui.kind='';ui.q=''}view.name='archive';view.id='';document.title=ui.tab==='users'?'Stand Users · Stand Archive':'Stand Archive';renderArchive()}
    shown=/form|duel|page/.test(view.name)?'':sig();if(!quiet)scrollTo(0,view.name==='archive'?keepY:0);document.body.dataset.view=view.name;if(view.name!=='stand'){io?.disconnect();weakIO?.disconnect()}
    ground(view.name,!quiet);phRoute();if(!quiet){born=Date.now();arrive()}};
  if(quiet||!was||calm.matches)return go();
  if(was==='archive'&&/^#?(archive|users)?$/.test(location.hash)&&!turning)return swapTab(go);
  if(turning)return;wipe(dest(),go)}
const dest=()=>{const m=decodeURIComponent(location.hash).match(/^#(stand|user)-(.+)$/);return m&&(m[1]==='user'?findUser(m[2]):find(m[2]))};
addEventListener('hashchange',()=>route());
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>fitAll(),120)});
document.fonts?.addEventListener?.('loadingdone',()=>fitAll());
//STAGE//
//DUEL//
//MORE//
//PHONE//
/* the archive opens once its Stands are in, so nobody watches it assemble twice */
let isOpen=false;
function opened(){if(isOpen)return;isOpen=true;cache=null;const b=$('#boot');
  if(calm.matches){b?.remove();return route()}
  ground('archive',true);
  setTimeout(()=>wipe(dest(),()=>{b?.remove();route()}),Math.max(0,650-performance.now()+t0))}
const t0=performance.now();setTimeout(()=>{if(store.ready)opened()},2500);loadStore();
try{for(const f of['500 1em "Alegreya Sans"','800 1em "Alegreya Sans"','italic 800 1em "Bodoni Moda"','italic 700 1em "Bodoni Moda"','800 1em "Grenze Gotisch"','400 1em "League Gothic"'])document.fonts.load(f);document.fonts.load('400 1em "Dela Gothic One"','ゴ無駄オラ幽波紋大図鑑発現')}catch{}
/* kept for when there is no connection; the network still always comes first (site/sw.js) */
if('serviceWorker'in navigator&&location.protocol==='https:'&&!location.search.includes('branch='))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

/* ドドド: every letter typed into the search pushes one up from where the words end */
const dodoC=document.createElement('canvas').getContext('2d');
function dodo(q){const r=q.getBoundingClientRect(),cs=getComputedStyle(q);dodoC.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;const w=Math.min(r.width-8,dodoC.measureText(q.value).width-q.scrollLeft);FX.kana({x:r.left+parseFloat(cs.paddingLeft||0)+w+6,y:r.top+r.height*.3},'ドド',1,6,.42)}
