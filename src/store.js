/* ===== STORE: everything lives in the GitHub repository. Anyone can read it; only someone GitHub lets push can change it. ===== */
const REPO={owner:'LordZura',name:'stand-archive',branch:'main',dir:'site/data/'};
{const b=new URLSearchParams(location.search).get('branch');if(b&&/^[\w.-]+$/.test(b))REPO.branch=b}
const API=`https://api.github.com/repos/${REPO.owner}/${REPO.name}`,RAW=`https://raw.githubusercontent.com/${REPO.owner}/${REPO.name}/${REPO.branch}/${REPO.dir}`;
const TK='stand-archive-key';
const store={owner:false,who:'',key:'',ready:false,data:{rev:0,stands:[],users:[]},near:new Set(),fresh:{}};
try{store.key=localStorage.getItem(TK)||''}catch{}
async function gh(path,o={}){const r=await fetch(path.startsWith('http')?path:API+path,{cache:'no-store',...o,headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(store.key?{Authorization:'Bearer '+store.key}:{}),...(o.headers||{})}});
  if(!r.ok){let m='';try{m=(await r.json()).message}catch{}const e=new Error(m||'GitHub answered '+r.status);e.status=r.status;throw e}return r}
const good=d=>d&&Array.isArray(d.stands)&&Array.isArray(d.users)?d:null;
const getJson=async u=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw 0;return good(await r.json())};
/* the copy shipped with the page and the newest one in the repository; whichever is newer wins */
async function loadStore(){
  if(FRAMING){const d=parent.STUDIO.data();store.data=d.data;store.near=d.near;store.fresh=d.fresh;store.ready=true;return opened()}
  if(location.protocol==='file:'&&window.SHIPPED)for(const x of[...SHIPPED.stands,...SHIPPED.users])if(x.art)store.near.add(x.art);
  const own=store.key?checkKey(store.key).catch(e=>{if(e.status===401)forget()}):null;
  const local=location.protocol==='file:'?Promise.resolve(null):getJson('data/archive.json').catch(()=>null);
  const far=(async()=>{if(own){await own;if(store.owner)try{return good(await(await gh(`/contents/${REPO.dir}archive.json?ref=${REPO.branch}`,{headers:{Accept:'application/vnd.github.raw+json'}})).json())}catch{}}
    return getJson(RAW+'archive.json?'+Math.floor(Date.now()/60000)).catch(()=>null)})();
  const take=d=>{if(d&&(d.rev>store.data.rev||!store.ready)){store.data=d;store.ready=true;opened();refresh()}};
  const a=local.then(d=>{if(d){for(const x of[...d.stands,...d.users])if(x.art)store.near.add(x.art);return Promise.race([far,new Promise(r=>setTimeout(r,own?2200:1000))]).then(()=>take(d))}}),b=far.then(take);
  await Promise.all([a,b]);if(own)await own;
  if(!store.ready&&window.SHIPPED){store.data=window.SHIPPED;store.ready=true}
  opened();refresh()}
async function checkKey(k){const was=store.key;store.key=k;try{const r=await(await gh('')).json();if(!r.permissions?.push){const e=new Error('That key can read the archive but not change it. Give it Contents: Read and write.');e.status=403;throw e}
    store.owner=true;store.who=r.owner?.login||REPO.owner;document.body.classList.add('owner');return true}catch(e){store.key=was===k?'':was;throw e}}
function forget(){store.key='';store.owner=false;document.body.classList.remove('owner');try{localStorage.removeItem(TK)}catch{}}
const artUrl=p=>!p?'':store.fresh[p]||(/^(data|blob|https?):/.test(p)?p:store.near.has(p)?'data/'+p:RAW+p);
const KIND={stand:'stands',user:'users'};
/* one change, one commit: read the newest archive, change it, push it. If someone (you, on another device) got there first, do it again on top. */
let line=Promise.resolve();
function commit(message,change){const job=line.then(()=>doCommit(message,change));line=job.catch(()=>{});return job}
async function doCommit(message,change){if(!store.owner)throw new Error('Only the owner can change the archive');
  const json=async(p,o)=>(await gh(p,o)).json(),post=(p,b,method='POST')=>json(p,{method,body:JSON.stringify(b)});
  for(let t=0;;t++){try{
    const head=(await json(`/git/ref/heads/${REPO.branch}`)).object.sha,tree=(await json('/git/commits/'+head)).tree.sha;
    const d=good(await(await gh(`/contents/${REPO.dir}archive.json?ref=${head}`,{headers:{Accept:'application/vnd.github.raw+json'}})).json());if(!d)throw new Error('The archive file could not be read');
    const files={};change(d,files);d.rev=Math.max(Date.now(),(d.rev||0)+1);
    const entries=[{path:REPO.dir+'archive.json',mode:'100644',type:'blob',content:JSON.stringify(d,null,1)}];
    for(const[p,v]of Object.entries(files)){if(v)entries.push({path:REPO.dir+p,mode:'100644',type:'blob',sha:(await post('/git/blobs',{content:v.slice(v.indexOf(',')+1),encoding:'base64'})).sha});else if((await fetchHas(p,head)))entries.push({path:REPO.dir+p,mode:'100644',type:'blob',sha:null})}
    const nt=await post('/git/trees',{base_tree:tree,tree:entries}),c=await post('/git/commits',{message,tree:nt.sha,parents:[head]});
    await post(`/git/refs/heads/${REPO.branch}`,{sha:c.sha,force:false},'PATCH');
    for(const[p,v]of Object.entries(files))if(v)store.fresh[p]=v;store.data=d;cache=null;return d}
  catch(e){if((e.status===422||e.status===409)&&t<3){await new Promise(r=>setTimeout(r,500*(t+1)));continue}throw e}}}
const fetchHas=(p,ref)=>gh(`/contents/${REPO.dir}${p}?ref=${ref}`,{method:'HEAD'}).then(()=>true,()=>false);
const artExt=src=>(src.match(/^data:image\/(\w+)/)||[])[1]==='jpeg'?'jpg':(src.match(/^data:image\/(\w+)/)||['','webp'])[1];
const artName=(kind,id,src)=>`art/${kind==='user'?'user-':''}${id}-${Date.now().toString(36)}.${artExt(src)}`;
const nextNo=l=>Math.max(0,...l.map(x=>x.no||0))+1;
/* v: the entry. art: undefined keeps the picture, '' removes it, a data: address replaces it. from: its old id when renamed. */
function putInto(d,files,kind,id,v,{art,theme,from=id}={}){const l=d[KIND[kind]],i=l.findIndex(x=>x.id===from),old=i<0?null:l[i];
  const{id:_,found,missing,example,artPath,art:__,...rest}=v,x={id,...rest,art:old?.art||''};
  if(art!==undefined){if(old?.art)files[old.art]=null;x.art='';if(art){const p=artName(kind,id,art);files[p]=art;x.art=p}}
  if(kind==='stand'){x.theme=old?.theme||'';if(theme!==undefined){if(old?.theme)files[old.theme]=null;x.theme='';if(theme){const p=`audio/${id}-${Date.now().toString(36)}.${(q=>({mpeg:'mp3',mp4:'m4a',wave:'wav'})[q]||q||'mp3')((theme.match(/^data:audio\/(?:x-|vnd\.)?(\w+)/)||[])[1])}`;files[p]=theme;x.theme=p}}if(!x.theme)delete x.theme}
  if(!x.no)x.no=old?.no||nextNo(l);x.updated=Date.now();
  if(i<0)l.push(x);else l[i]=x;l.sort((a,b)=>a.no-b.no);
  if(kind==='stand'&&from!==id)for(const u of d.users)if(u.stand===from)u.stand=id;
  return x}
const putItem=(kind,id,v,o={})=>commit(`${o.from?(o.from===id?'Update ':'Rename to '):'Add '}${v.name}`,(d,f)=>putInto(d,f,kind,id,v,o));
const dropItem=(kind,id,name)=>commit('Remove '+name,(d,f)=>{const l=d[KIND[kind]],i=l.findIndex(x=>x.id===id);if(i<0)return;if(l[i].art)f[l[i].art]=null;l.splice(i,1)});
/* give someone a picture (or take it away) straight from their page */
async function setImage(kind,id,file){if(!store.owner)return;const s=(kind==='user'?findUser:find)(id);if(!s)return;
  let im=null;if(file){toast('Reading the image…');im=await readImage(file);if(!im)return}
  const look={...s.look};delete look.cut;delete look.fy;delete look.crop;delete look.frames;if(im?.cut)look.cut='yes';toast('Saving to GitHub…');
  try{await putItem(kind,id,{...s,look},{art:im?im.src:'',from:id});route(true);toast(im?'Image saved':'Image removed');
    if(im){Snd.voice('dojyan');Snd.play('aura');if(/^(stand|user)$/.test(view.name)){FX.burst(centre(),40,900);FX.lines(centre(),600,pal[2]);shake(10,320,$('.hero,.uh'))}}else Snd.play('hand')}
  catch(e){toast('The image could not be saved: '+e.message)}}
let cache=null;
function build(){if(cache)return cache;const d=store.data;
  const stands=d.stands.map(s=>{const x={...blankStand(),...s,artPath:s.art||''};x.art=artUrl(s.art);x.look=withLook(x);if(FRAMING&&parent.STUDIO.kind==='stand'&&parent.STUDIO.id===x.id)x.look.frames=parent.STUDIO.frames();return x}).sort((a,b)=>a.no-b.no);
  const users=d.users.map(u=>{const x={...blankUser(),...u,artPath:u.art||'',kind:'user'};x.art=artUrl(u.art);x.look=userLook(x,stands);if(FRAMING&&parent.STUDIO.kind==='user'&&parent.STUDIO.id===x.id)x.look.frames=parent.STUDIO.frames();return x}).sort((a,b)=>a.no-b.no);
  return cache={stands,users}}
const all=()=>build().stands,users=()=>build().users,find=id=>all().find(s=>s.id===id),findUser=id=>users().find(u=>u.id===id);
const usersOf=id=>users().filter(u=>u.stand===id);
let shown='';const stampOf=x=>[x.id,x.no,x.updated,x.artPath].join();
const sig=()=>store.owner+(view.name==='stand'?(x=>x?stampOf(x)+usersOf(x.id).map(stampOf):'')(find(view.id)):view.name==='user'?(x=>x?stampOf(x)+(find(x.stand)?.updated||''):'')(findUser(view.id)):JSON.stringify([...all(),...users()].map(stampOf)));
function refresh(){cache=null;if(turning||!view.name||/form|duel|page/.test(view.name))return;if(sig()===shown&&!(view.name==='stand'&&!find(view.id))&&!(view.name==='user'&&!findUser(view.id)))return;const q=document.activeElement?.id==='q',y=scrollY;route(true);if(q)$('#q')?.focus();scrollTo(0,y)}
/* ---- the owner's key ---- */
function keyPanel(){const p=document.createElement('div');p.className='keyp';p.innerHTML=store.owner?`<div class="keyc" role="dialog" aria-label="Owner"><h2>Signed in</h2><p>You can add, edit and delete. Every change is saved to <b>github.com/${REPO.owner}/${REPO.name}</b>.</p><div class="keyb"><button class="slab plain" id="kout">Sign out</button><button class="slab plain" id="kx">Close</button></div></div>`
 :`<div class="keyc" role="dialog" aria-label="Owner sign in"><h2>Owner sign in</h2><ol><li><a class="slab plain" target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new?name=Stand%20Archive&description=Edit%20the%20Stand%20Archive&contents=write&expires_in=366">Make a key on GitHub</a></li><li>Under <b>Repository access</b> choose <b>Only select repositories</b>, then <b>${REPO.name}</b>. Under <b>Permissions</b> make sure <b>Contents</b> says <b>Read and write</b>.</li><li>Generate it, copy it and paste it here.</li></ol><form id="kf"><label class="vh" for="kk">Key</label><input id="kk" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"><button class="slab">Sign in</button></form><p class="ksm" id="kmsg" aria-live="polite">The key stays in this browser and is only ever sent to GitHub. Don't sign in on a shared computer.</p><button class="slab plain" id="kx" type="button">Close</button></div>`;
  const shut=()=>{p.remove();$('#ownb')?.focus()};p.onclick=e=>{if(e.target===p)shut()};p.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')shut()};document.body.append(p);$('#kx',p).onclick=shut;
  if(store.owner){$('#kout',p).onclick=()=>{forget();shut();cache=null;route(true);toast('Signed out')};$('#kx',p).focus();return}
  $('#kk',p).focus();$('#kf',p).onsubmit=async e=>{e.preventDefault();const k=$('#kk',p).value.trim(),m=$('#kmsg',p);if(!k)return;m.textContent='Checking with GitHub…';
    try{await checkKey(k);try{localStorage.setItem(TK,k)}catch{}shut();Snd.voice('yesiam');FX.rain(60);toast('Welcome back');await loadStore();cache=null;route(true)}
    catch(x){Snd.voice('muda');m.textContent=x.status===401?'GitHub does not know that key. Copy it again.':x.status===404?'That key cannot see '+REPO.name+'. Select that repository when you make it.':x.message||'GitHub could not be reached.'}}}
