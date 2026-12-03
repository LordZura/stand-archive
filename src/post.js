/* ===== POST: how anything gets from a visitor to the archive without a server. A line anybody may add to and nobody can take from (ntfy.sh), emptied every hour by this repository's own workflow, which checks what it finds ===== */
const POST={host:'https://ntfy.sh/',fights:'stand-archive-fights-7q2kz9v4',mail:'stand-archive-mail-7q2kz9v4'};
{const t=new URLSearchParams(location.search).get('post');if(t&&/^[\w-]{6,40}$/.test(t)){POST.fights=t+'-f';POST.mail=t+'-m'}}
const BRANCH=(b,p)=>`https://raw.githubusercontent.com/${REPO.owner}/${REPO.name}/${b}/${p}`;
async function postLine(topic,text){const r=await fetch(POST.host+topic,{method:'POST',body:text,headers:{Cache:'yes',Firebase:'no'}});if(!r.ok)throw new Error(r.status===429?'Too many at once. Try again in a little while.':'The line answered '+r.status);return r.json()}
async function readLine(topic,since='12h'){const r=await fetch(`${POST.host}${topic}/json?poll=1&since=${since}`,{cache:'no-store',signal:AbortSignal.timeout?.(7000)});if(!r.ok)throw new Error('The line answered '+r.status);return(await r.text()).split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch{return null}}).filter(m=>m&&m.event==='message')}

/* ---------- fights that were watched to the end ---------- */
const FKEY='duel-sent';
const sent={has(k){try{return JSON.parse(localStorage.getItem(FKEY)||'[]').includes(k)}catch{return false}},add(k){try{const l=JSON.parse(localStorage.getItem(FKEY)||'[]');l.push(k);localStorage.setItem(FKEY,JSON.stringify(l.slice(-400)))}catch{}}};
/* only what is needed to fight it again: who, where, and the number it started from. The workflow fights it itself and believes nothing else */
async function recordFight(g){try{if(g.cfg.mode&&g.cfg.mode!=='duel')return;if(g.train||many_(g)||g.team[0].length>1||g.team[1].length>1)return;const[a,b]=g.pl;if(a.s.legend||b.s.legend||a.u.shade||b.u.shade||a.s.id===b.s.id)return;if(location.protocol==='file:'||/^(127\.|localhost)/.test(location.hostname)&&!/post=/.test(location.search))return;if(location.search.includes('branch='))return;const k=[a.s.id,a.u.id,b.s.id,b.u.id,g.cfg.place,(g.cfg.seed>>>0).toString(36)].join(' ');if(sent.has(k))return;sent.add(k);await postLine(POST.fights,`f1 ${DuelSim.RULES} ${k} ${g.S.over.win} ${g.S.over.t}`)}catch{}}
const many_=g=>g.N>2;
/* ---------- how a chapter landed: anybody may say, once per chapter on each device; the latest word counts ---------- */
POST.react='stand-archive-react-7q2kz9v4';{const t=new URLSearchParams(location.search).get('post');if(t&&/^[\w-]{6,40}$/.test(t))POST.react=t+'-r'}
/* good on top, bad below: never in doubt which is which */
const REACT=[['hype','🔥','Hyped',1],['love','💛','Loved it',1],['laugh','😂','Funny',1],['wow','😮','Didn’t see it coming',1],['meh','😐','Boring',0],['lost','😕','Confusing',0],['no','👎','Not for me',0]];
const RXK=new Set(REACT.map(q=>q[0])),RXG=Object.fromEntries(REACT.map(q=>[q[0],q[3]]));
const fnv=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
/* a little work before each reaction is sent (a phone needs a moment): one is nothing, a flood of them costs real time */
const RXBITS=18,worked=(c,k,d,n)=>fnv(`r1 ${c} ${k} ${d} ${n}`)>>>(32-RXBITS)===0;
async function rxWork(c,k,d){let n=0;for(;;){const t=performance.now();while(performance.now()-t<12){if(worked(c,k,d,n))return n;n++}await new Promise(r=>setTimeout(r,0))}}
const rxMe=()=>{try{let d=localStorage.getItem('story-me');if(!/^[a-z0-9]{10}$/.test(d||'')){d=Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');localStorage.setItem('story-me',d)}return d}catch{return null}};
const rxMine={get(c){try{return JSON.parse(localStorage.getItem('story-rx')||'{}')[c]||null}catch{return null}},set(c,k){try{const o=JSON.parse(localStorage.getItem('story-rx')||'{}');o[c]=k;localStorage.setItem('story-rx',JSON.stringify(o))}catch{}}};
/* what everybody said: the hourly file, and whatever came in since; one vote per device per chapter */
let rxCache=null;async function rxAll(fresh){if(rxCache&&!fresh&&Date.now()-rxCache.at<60000)return rxCache.v;const[file,live]=await Promise.all([fetch(BRANCH('records','reactions.json')+'?'+Math.floor(Date.now()/60000)).then(r=>r.ok?r.json():null).catch(()=>null),readLine(POST.react).catch(()=>[])]);
 const V={};const f=file&&file.v===1?file:{until:0,votes:{}};for(const c in f.votes||{})if(f.votes[c]&&typeof f.votes[c]==='object')V[c]={...f.votes[c]};
 for(const m of live.sort((a,b)=>a.time-b.time)){if(m.time*1000<=(f.until||0))continue;const q=String(m.message).match(/^r1 ([a-z0-9-]{1,80}) ([a-z]{2,6}) ([a-z0-9]{10}) (\d{1,9})$/);if(!q||!RXK.has(q[2])||!worked(q[1],q[2],q[3],q[4]))continue;(V[q[1]]=V[q[1]]||{})[q[3]]=q[2]}
 rxCache={at:Date.now(),v:V};return V}
const rxCount=(V,c)=>{const n={};for(const k of Object.values(V[c]||{}))if(RXK.has(k))n[k]=(n[k]||0)+1;return n};
/* under the end of a chapter */
async function reactions(box,c){const me=rxMe(),local=location.protocol==='file:'||/^(127\.|localhost)/.test(location.hostname)&&!/post=/.test(location.search);let mine=rxMine.get(c),N={};
 const draw=()=>{const g=[1,0].map(ok=>`<div class="rx-g ${ok?'up':'down'}"><em>${ok?'Liked it':'Didn’t'}</em>${REACT.filter(q=>q[3]===ok).map(([k,e,l])=>`<button type="button" class="rx ${mine===k?'on':''}" data-k="${k}" aria-pressed="${mine===k}"><span aria-hidden="true">${e}</span><b>${l}</b>${N[k]?`<i>${N[k]}</i>`:''}</button>`).join('')}</div>`).join('');box.innerHTML=`<h3>How was it?</h3>${g}<p class="rx-s" aria-live="polite">${mine?'Thanks. You can change it any time.':'One tap. Nobody sees who said what.'}</p>`};
 draw();rxAll().then(V=>{N=rxCount(V,c);if(mine&&!(V[c]||{})[me])N[mine]=(N[mine]||0)+1;draw()}).catch(()=>{});
 box.onclick=async ev=>{const b=ev.target.closest('[data-k]');if(!b||box.classList.contains('busy')||!me)return;const k=b.dataset.k;if(k===mine)return;Snd.syn.btn();box.classList.add('busy');$('.rx-s',box).textContent='Sending…';
  try{const n=await rxWork(c,k,me);if(!local)await postLine(POST.react,`r1 ${c} ${k} ${me} ${n}`);if(mine)N[mine]=Math.max(0,(N[mine]||1)-1);N[k]=(N[k]||0)+1;mine=k;rxMine.set(c,k);rxCache=null;draw()}catch(e){$('.rx-s',box).textContent=String(e.message||e)}finally{box.classList.remove('busy')}}}

async function records(){const[file,live]=await Promise.all([fetch(BRANCH('records','record.json')+'?'+Math.floor(Date.now()/60000)).then(r=>r.ok?r.json():null).catch(()=>null),readLine(POST.fights).catch(()=>[])]);const R=file&&file.v===1?file:{v:1,at:0,pairs:{},auto:{},recent:[],days:[]};const pend=[];for(const m of live){if(m.time*1000<=(R.until||0))continue;const q=String(m.message).split(' ');if(q[0]!=='f1'||q.length<10||+q[1]!==DuelSim.RULES)continue;const[,,a,au,b,bu,pl,seed,w,t]=q;if(!find(a)||!find(b)||!DuelSim.places[pl])continue;{const h=DuelSim.places[pl].home;if(h&&h!==a&&h!==b)continue}pend.push({a,b,au,bu,pl,seed,w:+w,t:+t,at:m.time*1000})}
 const seen_=new Set(R.recent.map(r=>r.k));const P=[];for(const p of pend){const k=[p.a,p.b,p.pl,p.seed].join(' ');if(seen_.has(k))continue;seen_.add(k);P.push(p)}return{R,pend:P,ok:!!file||!!live.length}}

/* ---------- sealed letters: only the owner can open one ---------- */
const b64=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const MBOX='mailbox.json';
async function mailbox(){try{const r=await fetch(RAW+MBOX+'?'+Math.floor(Date.now()/60000));return r.ok?await r.json():null}catch{return null}}
const passKey=async(pass,salt,it)=>crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
/* made once, by the owner. The half that opens letters is kept locked with a password only they know */
async function makeMailbox(pass){const k=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:3072,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']),pub=await crypto.subtle.exportKey('spki',k.publicKey),prv=await crypto.subtle.exportKey('pkcs8',k.privateKey),salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),it=600000,ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await passKey(pass,salt,it),prv);return{box:{v:1,made:Date.now(),pub:b64(pub),lock:{it,salt:b64(salt),iv:b64(iv),ct:b64(ct)}},prv:b64(prv)}}
async function openMailbox(box,pass){const L=box.lock;const prv=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(L.iv)},await passKey(pass,un64(L.salt),L.it),un64(L.ct));return b64(prv)}
const privOf=p=>crypto.subtle.importKey('pkcs8',un64(p),{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
/* key.iv.letter. Inside: how long the words are, the words, then the pictures as they are */
async function unseal(prv,env){const[k,i,c]=env.split('.'),key=await crypto.subtle.decrypt({name:'RSA-OAEP'},prv,un64(k)),a=await crypto.subtle.importKey('raw',key,'AES-GCM',false,['decrypt']),pt=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(i)},a,un64(c))),n=new DataView(pt.buffer).getUint32(0),d=JSON.parse(new TextDecoder().decode(pt.subarray(4,4+n)));let at=4+n;for(const q of['face','sketch']){const z=d[q];d[q]='';if(z&&z.n>0&&/^image\/(webp|jpeg|png)$/.test(z.t)){d[q]=URL.createObjectURL(new Blob([pt.slice(at,at+z.n)],{type:z.t}));d[q+'T']=z.t.split('/')[1].replace('jpeg','jpg');at+=z.n}}return d}
/* pieces of letters, put back together */
function gather(lines){const M={};for(const l of lines){const m=String(l.text).match(/^m1 ([a-z0-9]{8,20}) (\d+)\/(\d+) (.+)$/s);if(!m)continue;const q=M[m[1]]=M[m[1]]||{id:m[1],n:+m[3],p:[],at:l.at};q.p[+m[2]]=m[4];q.at=Math.min(q.at,l.at)}return Object.values(M).filter(q=>q.n>0&&q.n<400&&Array.from({length:q.n},(_,i)=>q.p[i]).every(Boolean)).map(q=>({id:q.id,at:q.at,env:q.p.slice(0,q.n).join('')}))}
