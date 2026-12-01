/* ===== MODEL: the profile format. Reads a pasted profile (Markdown, or plain text copied from a chat), writes it back in the same shape. ===== */
const PARAMS=[['power','Destructive Power','破壊力'],['speed','Speed','スピード'],['range','Range','射程距離'],['persist','Persistence','持続力'],['precision','Precision','精密動作性'],['potential','Development Potential','成長性']];
const GRADES=['A','B','C','D','E','∞','?'];
const GRADE_WORD={A:'Excellent',B:'Good',C:'Average',D:'Poor',E:'Very poor','∞':'Infinite','?':'Unknown'};
const GRADE_VAL={A:5,B:4,C:3,D:2,E:1,'∞':5.6,'?':0,'':0};
const slug=s=>(String(s).normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'stand-'+hash(s).toString(36)).slice(0,60);
const blankStand=()=>({id:'',no:0,name:'',jp:'',type:'',appearance:'',main:{title:'',body:''},secondary:[],limitations:'',params:{},overall:'',extra:[],look:{},art:'',theme:''});
const clean=s=>s.replace(/\r/g,'').replace(/ /g,' ').replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n').trim();
const strip=s=>s.replace(/^[\s#>*_]+|[\s*_:]+$/g,'').replace(/\*\*|__/g,'').trim();
const LOOK_KEYS=['head','body','arms','back','gear','surface','base','plate','accent','glow','lip','ground','g1','g2','face','frame','layout','emblem','cry'];
function readGrade(v){v=String(v||'').replace(/[*_`|]/g,'').trim();if(/^(∞|infin)/i.test(v))return'∞';if(/^(\?|none|n\/?a|null|unknown|-|–|—)/i.test(v))return'?';const m=v.match(/^([A-E])(?![a-z])/i);return m?m[1].toUpperCase():''}
const paramKey=l=>{const t=strip(l).toLowerCase();if(/^(destructive|destruction)/.test(t)||t==='power')return'power';if(/^speed/.test(t))return'speed';if(/^(range|effective range)/.test(t))return'range';if(/^(persist|stamina|durability|staying|endurance)/.test(t))return'persist';if(/^precision/.test(t)||/^accuracy/.test(t))return'precision';if(/^(development|growth|learning|potential)/.test(t))return'potential';return''};

function parseProfile(text){
  const s=blankStand();text=clean(text);s.found=[];
  const fm=text.match(/^---\n([\s\S]*?)\n---\n?/);
  if(fm){text=text.slice(fm[0].length).trim();for(const l of fm[1].split('\n')){const i=l.indexOf(':');if(i<0)continue;const k=l.slice(0,i).trim(),v=l.slice(i+1).trim();if(LOOK_KEYS.includes(k))s.look[k]=v;else if(k==='no')s.no=+v||0;else if(k==='jp')s.jp=v;else if(k==='example')s.example=/^(y|t|1)/i.test(v);else if(k==='art')s.art=v}}
  const fence=text.match(/^```[a-z]*\n([\s\S]*?)\n```$/i);if(fence)text=fence[1].trim();
  const lines=text.split('\n');let cur=null,buf=[];const secs=[];
  const open=(kind,title='',rest='')=>{cur={kind,title,lines:rest?[rest]:[]};secs.push(cur)};
  const tail=t=>t.replace(/^\s*[—–\-:：|]+\s*/,'').trim();
  for(let i=0;i<lines.length;i++){
    const raw=lines[i],t=strip(raw),isH=/^\s{0,3}#{1,6}\s/.test(raw),bold=/^\s*(\*\*|__)/.test(raw);
    let m;
    if(!t){if(cur)cur.lines.push('');continue}
    if(/^\s*([-*_]\s*){3,}$/.test(raw))continue;
    const isList=/^\s*([-*•·]|\d+[.)])\s+/.test(raw)&&!bold;
    if(!isList&&!/^\s*\|/.test(raw)){
      if(/^stand profile$/i.test(t))continue;
      if((m=t.match(/^(?:stand )?(?:type|class|classification)\s*(?:\*\*)?\s*[:：]\s*(.*)$/i))&&!s.type){s.type=strip(m[1]);cur=s.type?null:{kind:'type',lines:[]};if(cur)secs.push(cur);continue}
      if((m=t.match(/^(?:stand name|name)\s*[:：]\s*(.+)$/i))&&!s.name){s.name=strip(m[1]);continue}
      if(/^(appearance|physical (appearance|description)|design)(\s*(&|and).*)?$/i.test(t)){open('appearance');continue}
      if((m=t.match(/^(?:main|primary|core)\s+(?:stand\s+)?abilit(?:y|ies)\b(.*)$/i))&&(isH||bold||t.length<90)){open('main',tail(m[1]));continue}
      if((m=t.match(/^(?:secondary|second|third|tertiary|additional|sub|other|minor|special)[\s-]*abilit(?:y|ies)\b(?:\s*#?\d+)?(.*)$/i))&&(isH||bold||t.length<90)){open('secondary',tail(m[1]));continue}
      if((m=t.match(/^ability\b\s*(?:#?\d+)?(.*)$/i))&&(isH||t.length<70)){open(secs.some(x=>x.kind==='main')?'secondary':'main',tail(m[1]));continue}
      if(/^(limitations?|weakness(es)?|drawbacks?|restrictions?)(\s*(&|and|\/).*)?$/i.test(t)){open('limitations');continue}
      if(/^(stand )?(parameters|stats|statistics|stand stats)$/i.test(t)){open('params');continue}
      if((m=t.match(/^(?:overall(?: characteristics| summary)?|summary)\s*(?:\*\*)?\s*[:：]?\s*(.*)$/i))&&(isH||bold||/^overall characteristics/i.test(t))){open('overall','',m[1].replace(/^\**\s*/,''));continue}
      if(isH){const lvl=raw.match(/#+/)[0].length;if(!s.name&&(lvl===1||!secs.length)){s.name=t;cur=null;continue}if(lvl<=2){open('extra',t);continue}}
      if(!s.name&&!cur&&t.length<=60&&!/[.!?]$/.test(t)){s.name=t;continue}
    }
    if(cur)cur.lines.push(raw.replace(/^\s*[•·]\s*/,'- '));else if(s.name)open('intro','',raw);
  }
  for(const x of secs){const b=clean(x.lines.join('\n'));
    if(x.kind==='type'){const l=b.split('\n');s.type=strip(l[0]||'');}
    else if(x.kind==='appearance')s.appearance=clean(s.appearance+'\n\n'+b);
    else if(x.kind==='main'){if(s.main.body||s.main.title)s.secondary.push({title:x.title,body:b});else s.main={title:x.title,body:b}}
    else if(x.kind==='secondary')s.secondary.push({title:x.title,body:b});
    else if(x.kind==='limitations')s.limitations=clean(s.limitations+'\n\n'+b);
    else if(x.kind==='overall')s.overall=b;
    else if(x.kind==='extra'&&b)s.extra.push({title:x.title,body:b});
    else if(x.kind==='intro'&&b)s.extra.push({title:'Introduction',body:b});
  }
  /* grades: table rows, "Speed: B", tab-separated, or a label with its grade on the next line */
  const ps=secs.filter(x=>x.kind==='params');const scan=(ps.length?ps.flatMap(x=>x.lines):lines).map(l=>l.trim()).filter(Boolean);
  for(let i=0;i<scan.length;i++){const parts=scan[i].replace(/^[-*•]\s+/,'').replace(/^\||\|$/g,'').split(/\||\t|\s*[:：]\s*|\s+[—–-]\s+|\s{2,}/).map(x=>x.trim()).filter(Boolean);
    let k=paramKey(parts[0]||''),g=parts[1]!==undefined?readGrade(parts[1]):'';
    if(k&&!g&&parts.length===1){const m=strip(scan[i]).match(/^(.*\S)\s+([A-E∞?])$/);if(m&&paramKey(m[1]))g=readGrade(m[2]);else if(scan[i+1]&&scan[i+1].length<30&&!paramKey(scan[i+1]))g=readGrade(scan[i+1])}
    if(k&&g&&!s.params[k])s.params[k]=g}
  /* a closing "Overall Characteristics" line can sit inside the table section of plain-text copies; already split above */
  s.name=strip(s.name);s.id=slug(s.name);
  s.found=[s.name&&'name',s.type&&'type',s.appearance&&'appearance',s.main.body&&'main ability',s.secondary.length&&(s.secondary.length>1?s.secondary.length+' secondary abilities':'secondary ability'),s.limitations&&'limitations',Object.keys(s.params).length&&Object.keys(s.params).length+' of 6 grades',s.overall&&'overall characteristics'].filter(Boolean);
  s.missing=[!s.name&&'name',!s.type&&'type',!s.appearance&&'appearance',!s.main.body&&'main ability',!s.limitations&&'limitations',Object.keys(s.params).length<6&&'some grades',!s.overall&&'overall characteristics'].filter(Boolean);
  return s;
}
function toMarkdown(s,withLook){
  let o='';
  if(withLook){o+='---\n';if(s.no)o+=`no: ${s.no}\n`;if(s.jp)o+=`jp: ${s.jp}\n`;if(s.example)o+='example: yes\n';for(const k of LOOK_KEYS)if(s.look?.[k])o+=`${k}: ${s.look[k]}\n`;o+='---\n'}
  o+=`# ${s.name}\n*Stand Profile*\n\n**Stand Type:** ${s.type}\n\n## Appearance\n\n${s.appearance}\n\n## Main Ability${s.main.title?' — '+s.main.title:''}\n\n${s.main.body}\n`;
  for(const x of s.secondary)o+=`\n## Secondary Ability${x.title?' — '+x.title:''}\n\n${x.body}\n`;
  for(const x of s.extra||[])o+=`\n## ${x.title}\n\n${x.body}\n`;
  o+=`\n## Limitations\n\n${s.limitations}\n\n## Stand Parameters\n\n| Parameter | Grade |\n|---|:---:|\n`+PARAMS.map(p=>`| ${p[1]} | ${s.params[p[0]]||'?'} |`).join('\n')+`\n\n**Overall Characteristics:** ${s.overall}\n`;
  return o;
}
/* a small, safe subset of Markdown: paragraphs, lists, bold, italics */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inl=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[\s(])\*(\S[^*]*?)\*(?=[\s).,;:!?]|$)/g,'$1<i>$2</i>');
function blocks(body){const out=[];let para=[],list=null;const fp=()=>{if(para.length){out.push({p:para.join(' ')});para=[]}};
  for(const l of clean(body||'').split('\n')){const m=l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);if(m){fp();if(!list){list={list:[]};out.push(list)}list.list.push(m[1])}else if(!l.trim()){fp();list=null}else{if(list&&/^\s{2,}/.test(l)){list.list[list.list.length-1]+=' '+l.trim();continue}list=null;para.push(strip(l)===l.trim()?l.trim():l.trim().replace(/^#+\s*/,''))}}fp();return out}
const mdHtml=body=>blocks(body).map(b=>b.p?`<p>${inl(b.p)}</p>`:`<ul>${b.list.map(x=>`<li>${inl(x)}</li>`).join('')}</ul>`).join('');
const plain=body=>blocks(body).map(b=>b.p||b.list.join(' ')).join(' ').replace(/\*+/g,'');

/* ---------- choose a look from the words of the profile ---------- */
const COLORS={terracotta:'#b4512d',clay:'#a8552f',ivory:'#f4e6c8',cream:'#f6ead0',bronze:'#b07a35',brass:'#c9a13a',copper:'#b8622e',gold:'#e6b422',golden:'#e6b422',silver:'#b9c4cf',steel:'#6c7a88',iron:'#4c5560',gunmetal:'#4c5560',chrome:'#c3ccd6',white:'#f7f2e6',pale:'#e9e2d0',porcelain:'#ffeede',bone:'#e9e2d0',black:'#2a2233',obsidian:'#221a2e',charcoal:'#3a3640',grey:'#7d7a86',gray:'#7d7a86',red:'#d42a2a',crimson:'#c0143c',scarlet:'#e02a2a',blood:'#9a1220',ruby:'#c8143c',orange:'#ff7a1a',amber:'#f5a623',yellow:'#f7c81e',lime:'#a6e22b',green:'#1f9a58',emerald:'#0f9d6e',jade:'#2aa97c',olive:'#7a7a2a',mint:'#8ef0b0',teal:'#139a94',turquoise:'#22c5b8',cyan:'#25c9e8',aqua:'#3fd3e0',blue:'#2f5fd0',azure:'#2f9bf0',cobalt:'#1f3fb0',navy:'#1b2a6e',indigo:'#3b2a88',violet:'#7a3fe0',purple:'#6a2fb8',plum:'#5a1f5a',lavender:'#b9a4ea',magenta:'#e0218a',pink:'#ff5bb0',rose:'#e0506e',brown:'#7a4a2a',wood:'#8a5a34',sand:'#d9b77a',rust:'#a8481f',neon:'#4dff9a'};
const WORDS={
 head:{mech:'robot|machine|mechanical|automaton|android|gear|engine|metal plating|visor|industrial|steel|circuit|cyber|turret|piston',insect:'insect|moth|beetle|mantis|butterfly|compound eye|mandible|antenna|wasp|bee|locust|cicada',crystal:'crystal|glass|gem|diamond|mirror|prism|facet|quartz|ice|frozen|shard',mask:'mask|elegant|theatrical|feminine|woman|lady|dancer|doll|porcelain|mannequin|slender|noble|veil|gown|dress',fold:'paper|origami|fold|card|page|swarm|colony|book|letter',skull:'skull|skelet|bone|death|reaper|corpse|ghost|phantom|spectre|specter|wraith|hood',orb:'sphere|orb|sun|planet|eyeball|abstract|phenomenon|formless|floating eye|star-like|black hole',beast:'beast|wolf|dog|cat|lion|tiger|dragon|animal|fang|claw|fur|reptil|lizard|snake|shark|bird|crow|horned|demon|monst',hero:'humanoid|muscular|athletic|warrior|fighter|boxer|knight|statue'},
 body:{frame:'robot|machine|mechanical|automaton|android|industrial|piston',thorax:'insect|moth|beetle|wing|fur|butterfly',shards:'crystal|glass|gem|prism|ice',robe:'robe|gown|dress|coat|cloak|elegant|slender|veil|cape|hood',plate:'armor|armour|plate|knight|ceramic|shell|carapace',none:'sphere|orb|swarm|colony|floating eye|formless',muscle:'muscular|athletic|humanoid|powerful'},
 arms:{guard:'fist|box|punch|forearm|brawl|close-range',blades:'blade|sword|scythe|sickle|razor',claws:'claw|talon|hand|finger|grip',none:'long-range|colony|orb'},
 back:{wings:'wing|moth|butterfly|bird|angel',legs:'spider|legs|insect limb|tendril|tentacle',gears:'gear|clock|machine|mechanical|engine',flames:'flame|fire|burn|sun|heat|inferno',shards:'crystal|glass|shard|ice|mirror',swarm:'paper|swarm|colony|plane|card',web:'web|thread|string|silk|net',hair:'hair|mane|elegant|woman|lady',rings:'ring|orbit|halo|planet|gravity|magnet|sound|wave',cape:'cape|cloak|coat|royal|king',petals:'flower|petal|rose|leaf|plant|feather',moon:'moon|night|lunar|dream|sleep',spikes:'spike|thorn|quill|spine|beast',halo:'sculpt|statue|holy|sacred|divine|clay|ceramic|saint'},
 gear:{hood:'hood|cloak|reaper|monk',crown:'crown|king|queen|royal|emperor|noble',horns:'horn|demon|devil|bull|ram|oni',roses:'rose|flower|bloom|petal',moon:'crescent|moon|lunar',flame:'flame|fire|burn',antenna:'antenna|radio|signal|satellite',spikes:'spike|thorn|quill',crest:'crest|helmet|mohawk|knight|fin',hat:'hat|gentleman|detective|magician'},
 surface:{spiral:'spiral|clay|swirl|whirl|coil|rotation|spin',gear:'gear|clock|mechan',rivet:'metal|rivet|machine|steel|iron|robot',rose:'rose|flower|petal|love',star:'star|space|cosm',eye:'eye|sight|vision|watch',scale:'scale|fish|snake|dragon|reptil',stripe:'stripe|tiger|bee|zebra|bandage|wrap',crack:'crack|stone|lava|lightning|broken|electric',web:'web|spider|thread|silk',fold:'paper|fold|origami',facet:'crystal|glass|gem|diamond',moon:'moon|night|lunar',flame:'flame|fire|heat|burn'},
 ground:{grid:'machine|mechan|digital|data|computer|city|robot',rings:'moon|space|orbit|sound|star|night',facets:'crystal|glass|mirror|ice|gem',petals:'flower|rose|love|elegant|leaf',web:'web|spider|thread|trap|net',waves:'water|sea|ocean|wave|rain|beast',spiral:'spiral|gravity|time|hypno|rotation|sun|dream',speed:'speed|fast|wind|paper|flight|velocity',checks:'game|chess|card|circus|magic|contract',dots:'bubble|dust|spore|gas|sand',burst:'impact|punch|force|explo|power|energy|strike'},
 emblem:{fist:'fist|punch|impact|box|strike',gear:'gear|machine|mechan|robot',moon:'moon|night|lunar',eye:'eye|sight|vision|watch',rose:'rose|flower|petal|love',spider:'spider|web',plane:'paper|plane|flight',sun:'sun|light|noon|solar',star:'star|cosm|space',crystal:'crystal|glass|gem|diamond|ice',flame:'flame|fire|burn|heat',bolt:'electric|lightning|thunder|bolt|shock',skull:'skull|death|bone|corpse',key:'key|lock|door|secret',clock:'time|clock|hour|minute',mask:'mask|theat|disguise|face',moth:'moth|butterfly|insect|wing',blade:'blade|sword|cut|slice|knife',drop:'blood|water|liquid|drop|ink|poison',hourglass:'delay|age|aging|memory|past|future',crown:'king|queen|royal|crown|command',web:'thread|string|net',hand:'hand|touch|finger|grab',wave:'wave|sea|ocean|sound|vibrat',chain:'chain|bind|promise|contract|link',spiral:'spiral|spin|rotation|clay|swirl',arrow:'arrow|arc|pierce',hex:'hex|shield|barrier|structure'},
 face:{stencil:'machine|mechan|robot|industrial|military|metal',gothic:'moon|death|gothic|church|vampire|night|curse',deco:'elegant|love|theat|noble|dance|woman|luxur',comic:'paper|play|toy|game|colony|swarm|child',rock:'spider|skull|demon|metal|poison|horror|beast',glitch:'glass|mirror|digital|glitch|illusion|distort|reflection',wide:'sun|gravity|phenomenon|orb|planet|massive',fashion:'silk|fashion|perfume|beauty|mask',slab:'fist|punch|clay|power|muscular'},
 frame:{machine:'machine|mechan|robot|metal|industrial',shard:'crystal|glass|mirror|blade|ice',ornate:'elegant|noble|royal|love|rose|theat',fold:'paper|card|book|letter',web:'spider|web|thread|silk',arch:'moon|night|death|holy|church|dream',flow:'organic|water|flame|sun|liquid|plant|gravity|smoke',stone:'clay|stone|rock|statue|muscular|impact|earth'}};
const FACES=['slab','gothic','stencil','deco','comic','rock','glitch','wide','fashion'],FRAMES=['stone','machine','ornate','arch','fold','web','shard','flow'],LAYOUTS=['duel','totem','split'],
 GROUNDS=['burst','speed','spiral','rings','grid','facets','petals','web','waves','checks','dots'];
const SURFACES=['none','spiral','gear','rose','star','eye','rivet','scale','stripe','crack','web','fold','facet','moon','flame'];
const PALS=[['#6a3fd0','#ffd34d','#e8266f','#9ffcff','#0f7a64','#17a083'],['#1f7a8c','#f2d7b0','#ff7a1a','#fff36b','#a81f56','#d43f74'],['#0e5a4a','#f7f0dc','#e6b422','#ff5a8a','#3d1a6e','#6230a8'],['#c0143c','#ffe9c9','#1fc7b6','#fff04a','#17225e','#27389a'],['#2f5fd0','#ffe14a','#ff4f8b','#baffd9','#c2421a','#ee6a2c'],['#3a3640','#e9e2d0','#4dff9a','#ff3da0','#4b1497','#7a2fd0'],['#e0218a','#fff0f6','#22c5d6','#ffe14a','#123a2c','#1d6a4c'],['#b8622e','#ffe9b8','#7a3fe0','#8ff7ff','#14304a','#1f5580']];
function pick(map,text,seed,fallback,title=''){let best='',bs=0;for(const k in map){const re=new RegExp('(?:^|[^a-z])(?:'+map[k]+')','gi');const n=(text.match(re)||[]).length+(title.match(re)||[]).length*2;if(n>bs){bs=n;best=k}}return best||fallback}
function deriveLook(s,salt=0){
  const full=[s.name,s.type,s.appearance,s.main?.title,s.main?.body,...(s.secondary||[]).map(x=>x.title+' '+x.body),s.overall].join(' ').toLowerCase(),app=(s.type+' '+s.appearance).toLowerCase(),title=(s.name+' '+(s.main?.title||'')).toLowerCase();
  const seed=hash(s.name+'|'+salt),r=rng(seed),any=a=>a[Math.floor(r()*a.length)];
  const L={};
  L.head=pick(WORDS.head,app,seed,any(['hero','mask','beast','mech','skull','crystal']),title);
  L.body=L.head==='orb'||L.head==='fold'?'none':pick(WORDS.body,app,seed,{mech:'frame',insect:'thorax',crystal:'shards',mask:'robe',skull:'robe'}[L.head]||any(['muscle','plate']));
  L.arms=L.body==='none'||L.body==='shards'?'none':pick(WORDS.arms,app+' '+title,seed,any(['none','guard','claws']));
  L.back=pick(WORDS.back,app,seed,any(['halo','spikes','rings','cape','petals','moon']),title);
  L.gear=['mech','orb','fold','crystal','insect'].includes(L.head)?'none':pick(WORDS.gear,app,seed,any(['none','crest','none','spikes']),title);
  L.surface=pick(WORDS.surface,app,seed,any(['star','eye','none','stripe','crack']),title);
  L.ground=pick(WORDS.ground,full,seed,any(GROUNDS),title);
  L.emblem=pick(WORDS.emblem,full,seed,any(Object.keys(EMBLEMS)),title);
  L.face=pick(WORDS.face,full,seed,any(FACES),title);L.frame=pick(WORDS.frame,full,seed,any(FRAMES),title);L.layout=any(LAYOUTS);
  const found=[];for(const m of app.matchAll(/[a-z]+/g)){const k=COLORS[m[0]]?m[0]:'';if(k&&!found.some(f=>COLORS[f]===COLORS[k]))found.push(k)}
  const pal=[...any(PALS)];
  if(salt===0||r()>.45){if(found[0])pal[0]=COLORS[found[0]];if(found[1])pal[1]=COLORS[found[1]];if(found[2])pal[2]=COLORS[found[2]];if(found[3])pal[3]=COLORS[found[3]]}
  if(salt&&!found.length){const sh=r()*360;for(let i=0;i<6;i++){const[h,sa,l]=toHsl(pal[i]);pal[i]=fromHsl(h+sh,sa,l)}}
  /* keep the figure readable: body, plates and accent must differ; the ground sits across the wheel from the body */
  if(contrast(pal[0],pal[1])<1.6)pal[1]=lum(pal[0])>.35?mix(pal[0],INK,.6):mix(pal[0],'#fff3d6',.75);
  if(contrast(pal[2],pal[1])<1.25&&contrast(pal[2],pal[0])<1.25){const[h]=toHsl(pal[2]);pal[2]=fromHsl(h+150,.8,.52)}
  if(found.length){const[h,sa]=toHsl(pal[0]);const gh=sa<.18?r()*360:h+165+r()*40;pal[4]=fromHsl(gh,.66,lum(pal[0])>.4?.24:.3);pal[5]=fromHsl(gh+12,.68,lum(pal[0])>.4?.36:.44)}
  if(toHsl(pal[3])[1]<.25||lum(pal[3])<.25){const[h]=toHsl(pal[2]);pal[3]=fromHsl(h+170,.95,.7)}
  [L.base,L.plate,L.accent,L.glow,L.g1,L.g2]=pal;
  return L;
}
/* every Stand is completed with a full look, whatever its file provides */
function withLook(s){const auto=deriveLook(s,s.look?.salt||0);return{cry:['ora','muda','dora'][hash(s.name||'')%3],...auto,...Object.fromEntries(Object.entries(s.look||{}).filter(([,v])=>v!==''&&v!=null))}}
