/* ===== STORY, WRITTEN: plain words on one side, what they become on the other. Anybody may write; only the owner publishes ===== */
/* what to put there when something is picked from the list */
const ST_SMP={impact:'@impact ドン',kana:'@kana ゴゴゴゴ',title:'@title Title jp=題名',caption:'@caption Somewhere, 2:14 in the morning',big:'@big NOT TODAY',stairs:'@stairs one step at a time',sign:'@sign Closed',quote:'@quote "Words somebody else said" by="Somebody"',vertical:'@vertical 黄金の風',word:'@word word=stand say=stænd kind=noun means="A fighting spirit."',requiem:'@requiem Requiem',cutin:'@cutin who=%A text="I see."',rush:'@rush ORA who=%S',stand:'@stand id=%S',user:'@user id=%A',versus:'@versus a=%A b=%B',fight:'@fight a=%S b=%T',chart:'@chart id=%S',scene:'@scene place=rooftop time=night weather=rain',ground:'@ground from=%S pattern=rays',cast:'@cast The Stranger color=#ff9d2e side=right bubble=box voice=low',define:'@define villain color=#ff2e58 font=gothic glow=#b3123f move=tremble',label:'@label here',goto:'@goto here',set:'@set trust=+1',music:'@music track=fight',ambience:'@ambience kind=rain',
 letter:'@letter to="Dear you," from="Me" date="Tuesday"\nI am writing this with my left hand.\n\nDo not come after me.\n@end',note:'@note\nback at nine\n@end',news:'@news paper="THE MORNING" head="NOBODY SAW ANYTHING" date="Wednesday"\nPolice are asking anybody who did to come forward.\n@end',chat:'@chat title="Us" time=02:14\n%A: are you awake\nme: no\n%A: come to the roof\n@end',file:'@file title="SUBJECT" no="No. 14"\nName: {redact|unknown}\nLast seen: the bridge.\n@end',terminal:'@terminal title="CONNECTED"\n> who are you\n> who are you\n> who are you\n@end',radio:'@radio name="RADIO"\n…and the road is closed until morning…\n@end',poem:'@poem\nNobody came.\nThen everybody came.\n@end',panels:'@panels\n| wide dark Nothing moved.\n| kana=ドン He turned round.\n| big red %A: You.\n| small %B: Me.\n@end',split:'@split left="Here" right="There"\nOn this side it rained.\n||\nOn that side it did not.\n@end',credits:'@credits\nWritten by\nUs\n@end',erase:'@erase\nThis was said.\n\n%A: And this.\n@end',together:'@together\n@flash\n@shake power=8\n@sound punch3\n@end',if:'@if trust>0\nThey believed it.\n@else\nThey did not.\n@end',choice:'@choice What now?\n- Open the door -> door\n- Walk away -> away\n\n@label door\nIt was not locked.\n\n@goto after\n\n@label away\nBehind them, it opened by itself.\n\n@label after',macro:'@macro boom\n@flash\n@shake power=9 time=.6\n@impact ドン\n@end\n\n@boom',find:'Somewhere in here is a {hidden|word}.\n\n@find',lock:'@lock Locked. word="rain" hint="What is it doing outside?"',mash:'@mash ORA times=20',hold:'@hold Hold your breath time=3'};
const stFill=s=>{const U=users(),A=all(),w=(x,d)=>x?x.name.split(' ')[0]:d,id=(x,d)=>x?x.id:d;return s.replace(/%A/g,w(U[0],'Somebody')).replace(/%B/g,w(U[1],'Somebody else')).replace(/%S/g,id(A[0],'claymore')).replace(/%T/g,id(A[1]||A[0],'claymore'))};
const ST_TPL={blank:['Nothing','',''],cold:['Straight into it','It opens in the middle of something','@scene place=rooftop time=night weather=rain\n@ambience rain\n@bars 12\n@caption Where it happened, and when\n\nFirst line. Keep it short.\n\n%A: Somebody speaks.\n\n%B (shouts): Somebody answers!\n\n@impact ドン\n\nAnd then everything went wrong.\n\n@bars 0\n@title The title of the chapter jp=題名\n\nNow begin.\n'],fight:['A fight','Two of them, and a real duel in the middle','@scene place=crossing time=dusk weather=dust\n@music fight\n@versus a=%A b=%B\n\n%A: You should not have come.\n\n%B: And yet.\n\n@menace\n@wait 1\n\n@stand %S\n\nIt stood there as if it had always been there.\n\n@cutin who=%B text="So that is yours."\n\n@stand %T\n\n@rush ORA who=%S last="ORA!"\n@splash\n@shake 8\n\nNobody said anything for a while.\n\n@fight a=%S b=%T\n\n@music site\n'],letter:['A letter','Somebody writes to somebody','@ground pattern=lines c1=#2a1d12 c2=#3c2a1a\n@page style=paper font=serif\n@ambience fire\n\nIt had been folded eight times.\n\n@letter to="You know who you are," from="Me" date="A Tuesday" font=hand\nWrite the letter here.\n\nLeave an empty line between paragraphs.\n@end\n\n%A read it twice, and burned it.\n'],choice:['They decide','It goes where the reader goes','@scene place=train time=night\n@ambience train\n\nThe train did not stop where it should have.\n\n@choice What does %A do?\n- Pull the brake -> brake set=brave=+1\n- Wait -> wait_\n\n@label brake\n@shake 9\n@sound freeze\n{shake|Everything} remembered that it was moving.\n\n@goto after\n\n@label wait_\nThe lights went out, one carriage at a time.\n\n@blackout 2\n\n@label after\n@if brave>0\n%A was already standing.\n@else\n%A was still sitting down.\n@end\n\nThe doors opened.\n'],two:['Two places at once','Side by side','@scene place=library time=sepia\n\n@split left="Midnight" right="Midnight, elsewhere"\n%A turned the page.\n\n%A: Nothing.\n||\n%B turned the key.\n\n%B: Something.\n@end\n\n@rewind 1\n\nBut it had happened the other way round.\n']};
const ST_GAPS=/^(scene|ground|weather|hour|page|enter|music|ambience|quake|bars|spot|zoom|tilt)$/;

/* ---------- the desk ---------- */
function storyEdit(id,from){const own=store.owner,ch=id!=='new'?chapterById(id):null;let d=id!=='new'?drafts.get(id):null,loaded=false;
 const base={id:ch?ch.id:'d'+Date.now().toString(36),title:ch?.title||'',jp:ch?.jp||'',by:ch?.by||'',mode:ch?.mode||'scroll',text:'',part:ch?.part?.id||''};
 if(id==='new'){return storyNew()}
 if(!d&&!ch){location.replace('#story');return}
 const go=x=>{d=x;desk()};if(d)go(d);else{app.innerHTML=`<div class="stl"><span>Fetching it…</span></div>`;storyFile(ch).then(f=>go({...base,text:f?.text||'',mode:f?.mode||base.mode,sounds:f?.sounds||ch.sounds||{}}),()=>go(base))}
 function desk(){document.title=`Writing ${d.title||'a chapter'} · Stand Archive`;d.sounds=d.sounds||{};let newSounds={},P=null,doc=null,follow=!phone(),tab='write';
  const groups=l=>{const G={};for(const[k,s]of Object.entries(l))(G[s.g]=G[s.g]||[]).push([k,s]);return G},skip=new Set(['end','else','unerase']);
  app.innerHTML=`<div class="se" data-tab="write"><header class="se-h"><a class="slab back" href="#story">Story</a><input class="se-t" aria-label="Title" placeholder="Title of the chapter" value="${esc(d.title)}" maxlength="80"><span class="se-st"></span><button type="button" class="slab plain" data-k="about">About it</button><button type="button" class="slab plain" data-k="read">Read it</button><button type="button" class="slab" data-k="out">${own?ch?'Publish the changes':'Publish':'Send to the owner'}</button></header>
  <nav class="se-tabs">${[['write','Write'],['fx','Effects'],['view','Preview']].map(([k,t])=>`<button type="button" data-tab="${k}" class="${k==='write'?'on':''}">${t}</button>`).join('')}</nav>
  <aside class="se-pal"><input type="search" placeholder="Find an effect" aria-label="Find an effect"><div class="se-pl">${Object.entries(groups(Object.fromEntries(Object.entries(SC).filter(([k])=>!skip.has(k))))).map(([g,l])=>`<section><h3>${g}</h3><div>${l.map(([k,s])=>`<button type="button" data-c="${k}" title="${esc(s.d)}"><i>${s.j}</i>${k}</button>`).join('')}</div></section>`).join('')}<h2>On words</h2><p>Select some words first.</p>${Object.entries(groups(SI)).map(([g,l])=>`<section><h3>${g}</h3><div>${l.map(([k,s])=>`<button type="button" data-i="${k}" title="${esc(s.d)}">${k}</button>`).join('')}</div></section>`).join('')}</div><p class="se-inf" aria-live="polite">Point at an effect to see what it does. Press it to put it where you are writing.</p></aside>
  <section class="se-ed"><div class="se-tb"><button type="button" data-w="**" title="Bold"><b>B</b></button><button type="button" data-w="*" title="Italic"><i>I</i></button><button type="button" data-i="color" title="A colour">Colour</button><button type="button" data-i="big">Big</button><button type="button" data-i="shake">Shake</button><button type="button" data-i="type">Type</button><button type="button" data-i="redact">Redact</button><span class="se-wc"></span></div>
   <div class="se-box"><pre class="se-hl" aria-hidden="true"></pre><textarea class="se-tx" spellcheck="true" aria-label="The script" placeholder="Just write.&#10;&#10;Somebody: and this is how they talk.&#10;&#10;@ brings up everything that can happen."></textarea><div class="se-ac" hidden></div></div>
   <div class="se-in"></div><div class="se-pb"></div></section>
  <section class="se-pv"><div class="se-vh"><button type="button" data-v="start">From the start</button><button type="button" data-v="here">From here</button><button type="button" data-v="line">This line</button><label><input type="checkbox" ${follow?'checked':''}>Follow me</label></div><div class="se-vw"><div class="srr sr-in"></div></div></section></div>`;
  const root=$('.se'),tx=$('.se-tx',root),hl=$('.se-hl',root),ac=$('.se-ac',root),ins=$('.se-in',root),pb=$('.se-pb',root),st=$('.se-st',root);tx.value=d.text;
  /* ---- saving on this device ---- */
  let sv=0;const keep=()=>{clearTimeout(sv);sv=setTimeout(()=>{d.text=tx.value;d.words=doc?.words||0;st.textContent=drafts.put(d)?'Kept on this device':'This device has no room left';},500)};
  const say=s=>{st.textContent=s};
  /* ---- text that can be undone ---- */
  let quiet=0;const put=(a,b,s,selA,selB)=>{quiet=1;tx.focus({preventScroll:true});tx.setSelectionRange(a,b);let ok=false;try{ok=document.execCommand(s?'insertText':'delete',false,s)}catch{}if(!ok||tx.value.slice(a,a+s.length)!==s&&s){tx.setRangeText(s,a,tx.selectionEnd>a?b:b,'end')}if(selA!==undefined)tx.setSelectionRange(selA,selB??selA);changed();quiet=0};
  const lineAt=p=>{const v=tx.value,a=v.lastIndexOf('\n',p-1)+1;let b=v.indexOf('\n',p);if(b<0)b=v.length;return{a,b,s:v.slice(a,b),n:v.slice(0,a).split('\n').length}};
  /* ---- colours in the script ---- */
  const E=s=>esc(s);
  const hInline=s=>E(s).replace(/\{([#\w-]+)([^|{}]*)\|/g,(m,n,a)=>`<u class="ix">{${n}<s>${a}</s>|</u>`).replace(/\{([\w-]+)([^|{}]*)\}/g,(m,n,a)=>`<u class="ix">{${n}<s>${a}</s>}</u>`).replace(/\}/g,'<u class="ix">}</u>').replace(/\*\*([^*]+)\*\*/g,'<b>**$1**</b>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>*$2*</i>');
  const paint=()=>{const bad=new Set((doc?.problems||[]).map(p=>p.line)),cur=lineAt(tx.selectionStart).n;hl.innerHTML=tx.value.split('\n').map((l,i)=>{const s=l.trim();let h;let m;if(s.startsWith('//'))h=`<span class="cm">${E(l)}</span>`;else if(m=l.match(/^(\s*)@([\w-]+)(.*)$/)){const ok=SC[m[2].toLowerCase()]||doc?.macros[m[2].toLowerCase()];h=`${m[1]}<span class="at ${ok?'':'no'}">@${E(m[2])}</span>`+E(m[3]).replace(/([a-z]\w*)=(&quot;.*?&quot;|\S+)/gi,'<span class="ky">$1</span>=<span class="vl">$2</span>')}else if(/^#{1,3}\s/.test(s))h=`<span class="hd">${E(l)}</span>`;else if(/^---+$/.test(s))h=`<span class="cm">${E(l)}</span>`;else if(s[0]==='>')h=`<span class="nr">${hInline(l)}</span>`;else if(s[0]!=='\\'&&(m=l.match(SAYRE))){const w=storyWho(m[1],doc),k=l.indexOf(':')>=0?l.search(/[:：]/):0;h=`<span class="sp" style="color:${w?w.color:'#ffc21a'}">${E(l.slice(0,k+1))}</span>${hInline(l.slice(k+1))}`}else h=hInline(l);return`<span class="ln ${bad.has(i+1)?'bad':''} ${i+1===cur?'cur':''}">${h||' '}</span>`}).join('\n')+'\n'};
  const scrollSync=()=>{hl.scrollTop=tx.scrollTop;hl.scrollLeft=tx.scrollLeft};
  tx.addEventListener('scroll',scrollSync,{passive:true});
  /* ---- reading it ---- */
  let pt=0;const read=()=>{doc=storyParse(tx.value);$('.se-wc',root).textContent=`${doc.words} words, ${doc.mins} min`;pb.innerHTML=doc.problems.length?`<b>${doc.problems.length} ${doc.problems.length===1?'thing':'things'} to look at</b>${doc.problems.slice(0,6).map(p=>`<button type="button" data-ln="${p.line}">Line ${p.line}: ${esc(p.s)}</button>`).join('')}`:'';paint()};
  let ft=0;const changed=()=>{clearTimeout(pt);pt=setTimeout(()=>{read();inspect();if(follow&&tab!=='fx'){clearTimeout(ft);ft=setTimeout(()=>play('here'),700)}},140);paint();keep();if(quiet)ac.hidden=true;else auto()};
  tx.addEventListener('input',changed);
  /* ---- the preview ---- */
  const play=how=>{const L=lineAt(tx.selectionStart);doc=storyParse(tx.value);if(how==='line'){if(!P||P.S.dead)return play('here');const s=blockText(L);P.try(s);return}P?.stop();const host=$('.se-vw',root);host.innerHTML='<div class="srr sr-in"></div>';P=StoryPlayer(host.firstChild,doc,{mode:'step',sounds:{...Object.fromEntries(Object.entries(d.sounds).map(([k,p])=>[k,artUrl(p)])),...newSounds}});if(how==='here'&&L.n>1)P.start(L.n,{line:true});else P.start(0)};
  /* a line, with everything that belongs to it */
  const blockText=L=>{const m=L.s.match(/^\s*@([\w-]+)/),v=tx.value.split('\n');if(m&&SC[m[1].toLowerCase()]?.b){let i=L.n,dp=1;const out=[L.s];for(;i<v.length;i++){out.push(v[i]);const c=v[i].match(/^\s*@([\w-]+)/);if(c){if(c[1]==='end'&&--dp===0)break;else if(SC[c[1].toLowerCase()]?.b)dp++}}return out.join('\n')}return L.s};
  $('.se-vh',root).onclick=e=>{const k=e.target.dataset.v;if(k){Snd.syn.btn();play(k)}};$('.se-vh input',root).onchange=e=>{follow=e.target.checked};
  /* ---- what is under the cursor, and everything about it ---- */
  const tokenAt=()=>{const p=tx.selectionStart,L=lineAt(p),x=p-L.a;/* inside {..}? */let dp=0;for(let i=Math.min(x,L.s.length)-1;i>=0;i--){if(L.s[i]==='}')dp++;else if(L.s[i]==='{'){if(dp>0){dp--;continue}const m=L.s.slice(i).match(/^\{([#\w-]+)([^|{}]*)(\||\})/);if(m&&SI[m[1].toLowerCase()])return{k:'in',n:m[1].toLowerCase(),a:L.a+i,b:L.a+i+m[0].length,args:m[2],close:m[3],spec:SI[m[1].toLowerCase()]};break}}
   const m=L.s.match(/^(\s*)@([\w-]+)\s*(.*)$/);if(m&&SC[m[2].toLowerCase()])return{k:'cmd',n:m[2].toLowerCase(),a:L.a,b:L.b,args:m[3],spec:SC[m[2].toLowerCase()],line:L.n};
   const s=L.s.match(SAYRE);if(s&&L.s.trim()[0]!=='\\')return{k:'say',a:L.a,b:L.b,who:s[1],man:s[2]||'',rest:s[3]};return null};
  const optList=(q,v)=>{const o=(val,t)=>`<option value="${esc(val)}" ${String(v)===String(val)?'selected':''}>${esc(t??val)}</option>`;switch(q[0]){case'sel':return q[2].split('|').map(x=>o(x)).join('');case'font':return['',...ST_FONT.split('|')].filter(x=>x||q[1]==='').map(x=>o(x,x||'as it is')).join('');case'place':return o('','none')+Object.values(DuelSim.places).filter(p=>!p.secret).map(p=>o(p.id,p.name)).join('');case'stand':return o('','choose')+[...all(),...(Duel.legends?.()||[])].map(s=>o(s.id,s.name)).join('');case'user':return o('','choose')+[...users(),...(Duel.legends?.()||[]).map(l=>l.team[0])].map(u=>o(u.id,u.name)).join('');case'who':return o('','nobody')+[...users(),...all(),...(Duel.legends?.()||[]).flatMap(l=>[l.team[0],l])].map(x=>o(x.id,x.name)).join('')+Object.values(doc?.cast||{}).map(c=>o(c.name)).join('');case'sound':{const own_=Object.keys({...d.sounds,...newSounds});return o('none')+own_.map(x=>o(x,x+' (yours)')).join('')+[...new Set([...Snd.ALL,...ST_SND])].sort().map(x=>o(x)).join('')}case'track':return[...trackList(),...Object.keys({...d.sounds,...newSounds}).map(x=>[x,x+' (yours)'])].map(([a,b])=>o(a,b)).join('')+(v&&!trackList().some(t=>t[0]===v)?o(v):'');case'label':return o('','none')+Object.keys(doc?.labels||{}).map(x=>o(x)).join('')}return''};
  let insK='';const inspect=()=>{const t=tokenAt(),k=t?t.k+t.n+(t.line||t.a):'';if(!t){insK='';ins.innerHTML='';ins.hidden=true;return}ins.hidden=false;if(ins.contains(document.activeElement)&&insK===k)return;insK=k;
   if(t.k==='say'){const w=storyWho(t.who,doc),man=t.man.toLowerCase().split(/[,\s]+/).filter(Boolean);ins.innerHTML=`<header><b>${esc(t.who)}</b><span>${w?w.custom?'Your own':w.kind==='stand'?'A Stand on file':'On file':'Not on file. @cast gives them a colour and a voice.'}</span></header><div class="se-f"><label><span>Who</span><select data-who>${[...new Set([t.who,...users().map(u=>u.name.split(' ')[0]),...all().map(showName),...Object.values(doc?.cast||{}).map(c=>c.name)])].map(n=>`<option ${n===t.who?'selected':''}>${esc(n)}</option>`).join('')}</select></label>${['whispers','shouts','thinks','cold','laughs','cries','sings','phone','off','dead','left','right'].map(m=>`<label class="tg"><input type="checkbox" data-man="${m}" ${man.includes(m)?'checked':''}><span>${m}</span></label>`).join('')}</div>`;return}
   const{a,t:txt}=/^(set|if)$/.test(t.n)?{a:{},t:t.args.trim()}:cmdArgs(t.args),o=settle_(t.spec,a,txt),F=Object.entries(t.spec.p||{});
   ins.innerHTML=`<header><b>${t.k==='cmd'?'@'+t.n:'{'+t.n+'}'}</b><span>${esc(t.spec.d)}</span>${t.k==='cmd'?'<button type="button" data-try>Try it</button>':''}<button type="button" data-rm>Remove</button></header><div class="se-f">${F.map(([k,q])=>{const v=o[k],lab=k==='text'?t.spec.tx||'text':k;if(q[0]==='num')return`<label class="nm"><span>${lab}</span><input type="range" data-p="${k}" min="${q[2]}" max="${q[3]>1000?1000:q[3]}" step="${q[4]}" value="${v}"><input type="number" data-p="${k}" min="${q[2]}" max="${q[3]}" step="${q[4]}" value="${v}"></label>`;if(q[0]==='tog')return`<label class="tg"><input type="checkbox" data-p="${k}" ${v?'checked':''}><span>${lab}</span></label>`;if(q[0]==='col')return`<label class="cl"><span>${lab}</span><input type="color" data-p="${k}" value="${v&&v.length===7?v:'#ffc21a'}">${q[1]===''?`<button type="button" data-cl="${k}" ${v?'':'disabled'}>as it is</button>`:''}</label>`;if(q[0]==='txt')return`<label class="tx"><span>${lab}</span><input type="text" data-p="${k}" value="${esc(v)}" maxlength="300"></label>`;return`<label><span>${lab}</span><select data-p="${k}">${(h=>v&&!h.includes(`value="${esc(v)}" selected`)&&!h.includes('selected')?`<option selected value="${esc(v)}">${esc(v)}</option>`+h:h)(optList(q,v))}</select></label>`}).join('')}</div>`};
  const quote=v=>/[\s"=]/.test(v)||v===''?`"${String(v).replace(/"/g,'”')}"`:v;
  const rewrite=(t,patch)=>{const raw_=/^(set|if)$/.test(t.n),{a,t:txt}=raw_?{a:{},t:t.args.trim()}:cmdArgs(t.args),o={...settle_(t.spec,a,txt),...patch},out=[];let main='';for(const[k,q]of Object.entries(t.spec.p||{})){let v=o[k];if(k==='text'&&t.k==='cmd'){if(v!==q[1]||txt)main=v;continue}if(q[0]==='num')v=+(+v).toFixed(3);if(String(v)===String(q[1]))continue;out.push(`${k}=${quote(String(v))}`)}const mainS=main&&!raw_&&/\w=/.test(main)?`text=${quote(main)}`:main;return t.k==='cmd'?['@'+t.n,mainS,...out].filter(Boolean).join(' '):`{${[t.n,...out].join(' ')}${t.close}`};
  let hold=0;ins.addEventListener('input',e=>{const t=tokenAt();if(!t)return;const el=e.target,k=el.dataset.p;if(t.k==='say'){const man=$$('[data-man]',ins).filter(x=>x.checked).map(x=>x.dataset.man),who=$('[data-who]',ins).value,s=`${who}${man.length?` (${man.join(' ')})`:''}: ${t.rest}`;swap(t.a,t.b,s);return}if(!k)return;const v=el.type==='checkbox'?(el.checked?1:0):el.value;if(el.type==='range'||el.type==='number')$$(`[data-p="${k}"]`,ins).forEach(x=>{if(x!==el)x.value=el.value});swap(t.a,t.b,rewrite(t,{[k]:el.type==='range'||el.type==='number'?parseFloat(v)||0:v}));clearTimeout(hold);if(t.k==='cmd')hold=setTimeout(()=>{if(!follow)play('line')},500)});
  /* changes made from the panel go in as one piece, and the cursor stays */
  const swap=(a,b,s)=>{const f=document.activeElement,sc=tx.scrollTop,v=tx.value;if(v.slice(a,b)===s)return;quiet=1;tx.setRangeText(s,a,b,'preserve');const c=a+Math.max(1,s.length-1);tx.setSelectionRange(c,c);tx.scrollTop=sc;changed();quiet=0;f?.focus?.({preventScroll:true})};
  ins.addEventListener('click',e=>{const t=tokenAt();if(!t)return;const el=e.target;if(el.dataset.try!==undefined)play('line');if(el.dataset.cl)swap(t.a,t.b,rewrite(t,{[el.dataset.cl]:''}));if(el.dataset.rm!==undefined){if(t.k==='cmd'){const s=blockText(lineAt(tx.selectionStart));put(t.a,Math.min(tx.value.length,t.a+s.length+1),'')}else{let dp=1,i=t.b;if(t.close==='|'){for(;i<tx.value.length;i++){if(tx.value[i]==='{')dp++;else if(tx.value[i]==='}'&&--dp===0)break}const inner=tx.value.slice(t.b,i);put(t.a,i+1,inner)}else put(t.a,t.b,'')}}});
  /* ---- picking from the list ---- */
  const insCmd=k=>{const p=tx.selectionStart,L=lineAt(p),smp=stFill(ST_SMP[k]||('@'+k+(SC[k].b?'\n\n@end':''))),empty=!L.s.trim();const pre=empty?'':'\n\n',at_=empty?L.a:L.b,post=tx.value.slice(empty?L.b:L.b).startsWith('\n\n')||at_===tx.value.length?'':'\n';put(at_,empty?L.b:L.b,pre+smp+post,at_+pre.length+Math.min(2,smp.length));read();inspect();if(!follow){if(!P||P.S.dead)play('here');else P.try(smp)}};
  const insIn=k=>{const a=tx.selectionStart,b=tx.selectionEnd,s=tx.value.slice(a,b);if(SI[k].alone){put(a,b,`{${k}}`,a+1);return}const w=s||'words',h=`{${k}|`;put(a,b,h+w+'}',a+1,a+1);if(!s)tx.setSelectionRange(a+h.length,a+h.length+w.length);read();inspect()};
  root.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.c){insCmd(t.dataset.c);Snd.syn.stamp();if(phone())setTab('write')}else if(t.dataset.i){insIn(t.dataset.i);Snd.syn.tap();if(phone())setTab('write')}else if(t.dataset.w){const w=t.dataset.w,a=tx.selectionStart,b=tx.selectionEnd;put(a,b,w+(tx.value.slice(a,b)||'words')+w,a+w.length,b+w.length)}else if(t.dataset.ln){const v=tx.value.split('\n').slice(0,+t.dataset.ln-1).join('\n').length+(+t.dataset.ln>1?1:0);tx.focus();tx.setSelectionRange(v,v);const lh=parseFloat(getComputedStyle(tx).lineHeight);tx.scrollTop=Math.max(0,(+t.dataset.ln-4)*lh);scrollSync();paint();inspect()}else if(t.dataset.tab)setTab(t.dataset.tab);else if(t.dataset.k==='about')about();else if(t.dataset.k==='read'){d.text=tx.value;drafts.put(d);location.hash='story/draft/'+d.id}else if(t.dataset.k==='out')own?publish():send()});
  const setTab=k=>{tab=k;root.dataset.tab=k;$$('.se-tabs button',root).forEach(b=>b.classList.toggle('on',b.dataset.tab===k));if(k==='view')play('here')};
  const inf=$('.se-inf',root);$('.se-pal',root).addEventListener('pointerover',e=>{const b=e.target.closest('[data-c],[data-i]');if(b)inf.innerHTML=`<b>${b.dataset.c?'@'+b.dataset.c:'{'+b.dataset.i+'|…}'}</b> ${esc((SC[b.dataset.c]||SI[b.dataset.i]).d)}`});$('.se-pal',root).addEventListener('focusin',e=>{const b=e.target.closest('[data-c],[data-i]');if(b)inf.innerHTML=`<b>${b.dataset.c?'@'+b.dataset.c:'{'+b.dataset.i+'|…}'}</b> ${esc((SC[b.dataset.c]||SI[b.dataset.i]).d)}`});
  $('.se-pal input',root).oninput=e=>{const q=e.target.value.toLowerCase().trim();$$('.se-pl button',root).forEach(b=>{const k=b.dataset.c||b.dataset.i,s=SC[b.dataset.c]||SI[b.dataset.i];b.hidden=!!q&&!(k.includes(q)||s.d.toLowerCase().includes(q)||s.g.toLowerCase().includes(q))});$$('.se-pl section',root).forEach(s=>s.hidden=![...s.querySelectorAll('button')].some(b=>!b.hidden))};
  /* ---- while typing @ or { ---- */
  let acL=[],acI=0,acA=0;const auto=()=>{const p=tx.selectionStart,L=lineAt(p),pre=L.s.slice(0,p-L.a);let m,l=[];if(m=pre.match(/^\s*@([\w-]*)$/)){acA=p-m[1].length;const q=m[1].toLowerCase();l=[...Object.keys(SC),...Object.keys(doc?.macros||{})].filter(k=>k.startsWith(q)&&k!==q||q&&k.includes(q)&&k!==q).sort((a,b)=>b.startsWith(q)-a.startsWith(q)||a.localeCompare(b)).slice(0,8).map(k=>({k,d:SC[k]?.d||'Yours',c:1}))}else if(m=pre.match(/\{([\w-]*)$/)){acA=p-m[1].length;const q=m[1].toLowerCase();l=[...Object.keys(SI),...Object.keys(doc?.styles||{})].filter(k=>k.startsWith(q)&&k!==q).slice(0,8).map(k=>({k,d:SI[k]?.d||'Yours'}))}acL=l;acI=0;if(!l.length){ac.hidden=true;return}ac.innerHTML=l.map((x,i)=>`<button type="button" tabindex="-1" data-ac="${i}" class="${i?'':'on'}"><b>${x.c?'@':'{'}${x.k}</b><span>${esc(x.d)}</span></button>`).join('');const s=getComputedStyle(tx),lh=parseFloat(s.lineHeight),cw=parseFloat(s.fontSize)*.6;ac.hidden=false;ac.style.top=Math.min(tx.clientHeight-60,(L.n)*lh+14-tx.scrollTop)+'px';ac.style.left=Math.min(Math.max(8,tx.clientWidth-340),(p-L.a)*cw+14)+'px'};
  const acTake=i=>{const x=acL[i];if(!x)return;ac.hidden=true;acL=[];const p=tx.selectionStart;if(x.c&&SC[x.k]&&ST_SMP[x.k]){const L=lineAt(p);put(L.a,L.b,stFill(ST_SMP[x.k]),L.a+2)}else if(x.c)put(acA,p,x.k+(SC[x.k]?.b?'\n\n@end':''),acA+x.k.length);else put(acA,p,SI[x.k]?.alone?x.k+'}':x.k+'|}',acA+x.k.length+(SI[x.k]?.alone?1:1));read();inspect()};
  ac.onpointerdown=e=>{const b=e.target.closest('[data-ac]');if(b){e.preventDefault();acTake(+b.dataset.ac)}};
  tx.addEventListener('keydown',e=>{if(!ac.hidden&&acL.length){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();acI=(acI+(e.key==='ArrowDown'?1:-1)+acL.length)%acL.length;$$('[data-ac]',ac).forEach((b,i)=>b.classList.toggle('on',i===acI));return}if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();acTake(acI);return}if(e.key==='Escape'){e.stopPropagation();ac.hidden=true;return}}if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();play('here')}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='b'){e.preventDefault();$('[data-w="**"]',root).click()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='i'){e.preventDefault();$('[data-w="*"]',root).click()}});
  let mv=0;document.addEventListener('selectionchange',function f(){if(!root.isConnected)return document.removeEventListener('selectionchange',f);if(document.activeElement!==tx)return;clearTimeout(mv);mv=setTimeout(()=>{paint();inspect();if(!ac.hidden)auto()},60)});tx.addEventListener('blur',()=>setTimeout(()=>{ac.hidden=true},150));
  root.addEventListener('dragover',e=>e.preventDefault());root.addEventListener('drop',async e=>{const f=[...(e.dataTransfer?.files||[])].find(f=>/\.(txt|md)$/i.test(f.name));if(f){e.preventDefault();e.stopPropagation();put(0,tx.value.length,await f.text())}});
  $('.se-t',root).oninput=e=>{d.title=e.target.value.trim();keep()};
  /* ---- everything round it ---- */
  function about(){const o=document.createElement('div');o.className='keyp';const snds=()=>[...Object.keys(d.sounds),...Object.keys(newSounds)].map(k=>`<li>${esc(k)} <button type="button" class="lnk" data-sx="${esc(k)}">Remove</button></li>`).join('')||'<li>None of your own.</li>';o.innerHTML=`<div class="keyc stp"><h2>About it</h2><form><label class="fld"><span>In Japanese (optional)</span><input name="jp" value="${esc(d.jp||'')}" autocomplete="off"></label><label class="fld"><span>Written by</span><input name="by" value="${esc(d.by||'')}" autocomplete="off" placeholder="Names, as they should be shown"></label><label class="fld"><span>Read by</span><select name="mode"><option value="scroll" ${d.mode!=='step'?'selected':''}>Scrolling</option><option value="step" ${d.mode==='step'?'selected':''}>Pressing, one thing at a time</option></select></label>${own?`<div class="fld"><span>Sounds and music of its own</span><ul class="stsn">${snds()}</ul><label class="slab plain thu"><input type="file" accept="audio/*"><span>Add one</span></label><em></em></div>`:''}<div class="stb"><button type="button" class="slab plain" data-dl>Save as a file</button><button type="button" class="slab plain" data-cp>Copy the script</button><label class="slab plain thu"><input type="file" accept=".txt,.md,text/plain" data-im><span>Open a file</span></label>${ch?'<button type="button" class="slab plain" data-rv>Back to what is published</button>':''}</div><div class="stb"><button class="slab big">Done</button></div></form></div>`;document.body.append(o);const shut=()=>o.remove();o.onclick=async e=>{const t=e.target;if(t===o)shut();if(t.dataset.dl!==undefined)saveFile(slug(d.title||'chapter')+'.txt',tx.value);if(t.dataset.cp!==undefined){try{await navigator.clipboard.writeText(tx.value);toast('Copied')}catch{}}if(t.dataset.sx){delete d.sounds[t.dataset.sx];delete newSounds[t.dataset.sx];$('.stsn',o).innerHTML=snds();keep()}if(t.dataset.rv!==undefined)ask(t,'Throw your changes away?',()=>{drafts.drop(d.id);shut();storyEdit(id)})};
   $('[data-im]',o).onchange=async e=>{const f=e.target.files[0];if(f){put(0,tx.value.length,await f.text());shut()}};const sf=$('.fld input[type=file]',o);if(sf)sf.onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>9*1048576){$('.fld em',o).textContent='Keep it under 9 MB.';return}const r=new FileReader();r.onload=()=>{newSounds[slug(f.name.replace(/\.\w+$/,''))]=r.result;$('.stsn',o).innerHTML=snds();$('.fld em',o).textContent='It is saved when you publish.'};r.readAsDataURL(f)};
   $('form',o).onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));Object.assign(d,{jp:f.jp.trim(),by:f.by.trim(),mode:f.mode});keep();shut()}}
  function publish(){read();if(!d.title){toast('Give it a title first');$('.se-t',root).focus();return}const S=saga(),o=document.createElement('div');o.className='keyp';o.innerHTML=`<div class="keyc stp"><h2>Publish</h2>${doc.problems.length?`<p class="stw">${doc.problems.length} ${doc.problems.length===1?'thing is':'things are'} not right in the script yet. It can be published anyway; those lines just do nothing.</p>`:''}<form><label class="fld"><span>Part</span><select name="part">${S.parts.map(p=>`<option value="${esc(p.id)}" ${(ch?.part?.id||d.part||S.parts[S.parts.length-1]?.id)===p.id?'selected':''}>${esc(p.title)}</option>`).join('')}<option value="+" ${S.parts.length?'':'selected'}>A new part</option></select></label><label class="fld stnp" ${S.parts.length?'hidden':''}><span>Its title</span><input name="np" placeholder="Part One"></label><label class="tg"><input type="checkbox" name="hid" ${ch?.hidden?'checked':''}><span>Hidden from everybody else for now</span></label><div class="stb"><button class="slab big">Publish</button><button type="button" class="slab plain" data-x>Not yet</button></div><output></output></form></div>`;document.body.append(o);const shut=()=>o.remove();o.onclick=e=>{if(e.target===o||e.target.dataset.x!==undefined)shut()};const sel=$('[name=part]',o);sel.onchange=()=>{$('.stnp',o).hidden=sel.value!=='+'};
   $('form',o).onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),out=$('output',o);if(f.part==='+'&&!f.np.trim()){out.textContent='Name the part.';return}out.textContent='Publishing…';$('button',e.target).disabled=true;d.text=tx.value;
    const cast=[...new Set([...doc.who].map(n=>storyWho(n,doc)).filter(w=>w&&!w.legend&&w.x).map(w=>w.key))],cid=ch?ch.id:slug(d.title)||d.id,ts=Date.now().toString(36);
    try{await commit(ch?`Story: ${d.title} was rewritten`:`Story: ${d.title} was published`,(D_,F)=>{const st_=D_.story=D_.story||{title:'',parts:[]};let p=st_.parts.find(q=>q.id===f.part);if(f.part==='+'){p={id:slug(f.np)+'-'+ts,title:f.np.trim(),jp:'',line:'',c:['#2a0f4a','#8a1f5c','#ffc21a'],chapters:[]};st_.parts.push(p)}if(!p)throw new Error('That part is gone');p.chapters=p.chapters||[];let old=null;for(const q of st_.parts){const i=(q.chapters||[]).findIndex(z=>z.id===cid);if(i>=0&&(ch||q===p)){old=q.chapters[i];if(q!==p)q.chapters.splice(i,1)}}let nid=cid;if(!ch){let n=2;while(st_.parts.some(q=>(q.chapters||[]).some(z=>z.id===nid)))nid=cid+'-'+n++;old=null}
     const sounds={...d.sounds};for(const[k,v]of Object.entries(newSounds)){const ext=(q=>({mpeg:'mp3',mp4:'m4a',wave:'wav'})[q]||q||'mp3')((v.match(/^data:audio\/(?:x-|vnd\.)?(\w+)/)||[])[1]),sp=`story/snd-${nid}-${k}-${ts}.${ext}`;F[sp]=v;sounds[k]=sp}for(const[k,v]of Object.entries(old?.sounds||{}))if(!Object.values(sounds).includes(v))F[v]=null;
     const path=`story/${nid}-${ts}.json`;F[path]='data:application/json;base64,'+b64(new TextEncoder().encode(JSON.stringify({v:1,id:nid,title:d.title,jp:d.jp,by:d.by,mode:d.mode,sounds,text:d.text})));if(old?.file)F[old.file]=null;
     const rec={id:nid,title:d.title,jp:d.jp||'',by:d.by||'',mode:d.mode||'scroll',words:doc.words,mins:doc.mins,cast,file:path,at:old?.at||Date.now(),changed:Date.now(),...(Object.keys(sounds).length?{sounds}:{}),...(f.hid?{hidden:true}:{})};const i=p.chapters.findIndex(z=>z.id===nid);if(i>=0)p.chapters[i]=rec;else p.chapters.push(rec);p.chapters.forEach((z,k)=>z.no=k+1);d.pub=nid});
     drafts.drop(d.id);cache=null;shut();P?.stop();Snd.syn.strike();toast(f.hid?'Published, hidden':'Published');FX.rain(60);location.hash='story'}catch(x){out.textContent='That did not save: '+x.message+'. Your words are still here.';$('button',e.target).disabled=false}}}
  function send(){read();if(!d.title){toast('Give it a title first');$('.se-t',root).focus();return}const o=document.createElement('div');o.className='keyp';o.innerHTML=`<div class="keyc stp"><h2>Send it</h2><p>It goes to the owner of the archive, sealed. Nobody else can open it. If they publish it, your name is on it.</p><form><label class="fld"><span>Your name</span><input name="n" maxlength="60" value="${esc(d.by||'')}" required></label><label class="fld"><span>How to reach you (optional)</span><input name="c" maxlength="80"></label><label class="fld"><span>Anything to say about it (optional)</span><input name="m" maxlength="300"></label><div class="stb"><button class="slab big">Send</button><button type="button" class="slab plain" data-x>Not yet</button></div><output></output></form></div>`;document.body.append(o);const shut=()=>o.remove();o.onclick=e=>{if(e.target===o||e.target.dataset.x!==undefined)shut()};$('form',o).onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),out=$('output',o),b=$('button',e.target);b.disabled=true;d.text=tx.value;if(!d.by)d.by=f.n.trim();out.textContent='Sealing it…';try{await sendChapter(d,f.n.trim(),f.c.trim(),f.m.trim(),k=>{out.textContent=`Sending, ${Math.round(k*100)}%`});out.textContent='Sent. It is there within the hour.';Snd.syn.coin();keep();setTimeout(shut,1800)}catch(x){out.textContent='It was not sent: '+x.message+'.';b.disabled=false}}}
  read();scrollSync();tx.focus({preventScroll:true});tx.setSelectionRange(0,0);inspect();if(!phone())play('start');if(drafts.get(d.id)&&ch)say('Your own changes, not published yet')}
 }
/* sounds that are there besides the ones every page loads */
const ST_SND='dsummon dworld dresume dmuda dhigh droller dlaugh dlate kqsummon kqtouch kqsha kqlook kqclick kqname kqask kcnear kcking kcback kcdia spora spworld spresume spfinal spnear spshut spangry'.split(' ');
/* a new one: from nothing, or from something */
function storyNew(){pageIn('Write','sty',`<nav class="ptop"><a class="slab back" href="#story">Story</a></nav><header class="pgh"><i aria-hidden="true">執筆</i><h1>Write a chapter</h1><p>${store.owner?'Pick something to start from. Everything can be changed afterwards.':'Anybody can write one. It stays on this device until you send it, and it goes to the owner sealed.'}</p></header><main class="stn">${Object.entries(ST_TPL).map(([k,[t,l]])=>`<button type="button" data-k="${k}"><b>${t}</b><span>${l||'An empty page'}</span></button>`).join('')}<button type="button" data-k="sampler"><b>The sampler</b><span>Every effect there is, to take apart</span></button></main>`,['#1c1030','#3a2650','#ffc21a','#fdf4e1']);$('.stn').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k,d={id:'d'+Date.now().toString(36),title:k==='sampler'?'Sampler':'',jp:'',by:'',mode:'scroll',text:k==='sampler'?SAMPLER:stFill(ST_TPL[k][2]),part:''};drafts.put(d);Snd.syn.stamp();location.replace('#story/write/'+d.id)}}

/* ---------- everything at once ---------- */
const SAMPLER_=`// Every effect there is. Open it in the desk and take it apart.
@scene place=rooftop time=night weather=rain dim=46
@ambience rain
@caption A sampler, after dark
@bars 10

# How it works

Everything you type is simply said. An empty line starts a new paragraph. *One star* leans, **two stars** weigh more.

> A line that starts with > is the narrator. It comes in a box, and takes its time.

%A: A name, a colon, and somebody is speaking. If they are on file, their face and their colour come with them.

%B (whispers): In brackets: how they say it.

%A (shouts): OR HOW LOUD!

%B (thinks): Or not out loud at all.

@cast The Stranger color=#ff9d2e side=right bubble=box voice=low font=typewriter

The Stranger: And somebody who is not on file, with a colour, a voice and a lettering of their own.

---

## On words

{big|Bigger}, {small|smaller}, {#ff2e58|any colour}, {glow c=#ffe14a|glowing}, {mark|marked}, {gold|gold}, {rainbow|rainbow}, {fade|from one into another}, {fire|on fire}, {ice|frozen}, {blood|bleeding}.

{shake|Shaking}, {tremble|trembling}, {wave|going up and down}, {pulse|beating}, {float|floating}, {swing|hanging}, {bounce|jumping}, {flicker|a bad lamp}, {glitch|something wrong with it}, {drip|running down}, {flip|upside down}, {mirror|backwards}.

{type|Typed, letter by letter.} {slam|Landed.} {scramble|Found itself.} {stretch|Pulled into place.} {echo|Echo.} {blur|Out of focus, then not.}

{redact|Press this to read it.} {hide|Point at this.} {tip says="There is always more to say."|This says more.} {swap|yes / no / maybe} {gone after=4|this will not be here for long} {strike|struck out}

{font f=gothic|Blackletter}, {hand|by hand}, {font f=terminal|a machine}, {font f=marker|a marker}, {font f=roman|stone}, {ruby over=スタンド|Stand}.

@define villain color=#ff2e58 font=gothic glow=#b3123f move=tremble

And {villain|a look of your own}, made once and used wherever you like.

---

## Things that hit

@impact ドン
@shake 6
@wait .4

@kana ゴゴゴゴ x=80 y=30
@menace count=16 time=3

Press on. It gets louder.

@slash 4
@flash times=2

@rush ORA who=%S last="ORA!"

@crack x=62 y=38
@splash x=24 y=70 stay=0

The screen stays broken until somebody mends it.

@mend

@cutin who=%A text="I see."

@versus a=%A b=%B

@stand %S

@quote "Nothing is ever only a drawing." by="The archive"

---

## Where it is

@scene place=observatory time="as painted" change=iris weather=stars

Any place from the Duel.

@hour time=red over=2

At any hour.

@ground from=%S pattern=rays change=slash

Or only a colour.

@weather petals

In any weather.

@zoom 1.25 time=2
@tilt 3

Closer, and leaning.

@zoom 1 time=1
@tilt 0

@spot size=34 follow=1

Only where they look.

@spot on=0

---

## Time

@scene place=crossing time=dusk change=blinds
@stop count=5

%A: Time has stopped. Nobody else can hear this.

@resume

@erase keep=0
This was said.

%B: And this was answered.
@end

But nobody remembers it.

It happened. It happened. It happened.

@rewind 1

This is the last thing anybody said.

@bomb time=3

---

## Paper

@letter to="Dear you," from="Me" date="Tuesday"
By hand, on paper.

Do not come after me.
@end

@chat title="Us" time=02:14
%A: are you awake
me: no
%A: come to the roof
@end

@news paper="THE MORNING" head="NOBODY SAW ANYTHING" date="Wednesday"
Police are asking anybody who did to come forward.
@end

@file title="SUBJECT" no="No. 14"
Name: {redact|unknown}
Last seen: the bridge.
@end

@terminal title="CONNECTED"
> who are you
> who are you
@end

@sign This way shape=neon color=#ff2e88

---

## The page

@big NOT TODAY

@panels
| wide dark Nothing moved.
| kana=ドン It turned round.
| big red %A: You.
| small speed %B: Me.
@end

@split left="Here" right="There"
On this side it rained.
||
On that side it did not.
@end

@stairs one step at a time

@count to=100 after="%" before="Certain:"

@clock from=23:59:57 to=00:00:00 time=3

---

## Their turn

@ask What should it call you? to=name

Good evening, {name}.

@choice What now?
- Open the door -> door set=brave=+1
- Walk away -> away

@label door
It was not locked.

@goto after

@label away
Behind you, it opened by itself.

@label after

@if brave>0
You did open it. It remembers.
@else
You walked away. It remembers.
@end

@mash MUDA times=14

@hold Hold your breath time=2

There is a {hidden|word} in this sentence.

@find

@lock It wants to know what is falling outside. word="rain|petals|stars" hint="Look up." after=2

@requiem The end of it

@title That is everything jp=以上 how=letters

Now write yours.
`;
Object.defineProperty(globalThis,'SAMPLER',{get:()=>stFill(SAMPLER_)});
