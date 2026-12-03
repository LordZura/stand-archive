/* ===== STORY: a script anybody can type, with everything that can happen in it. This file knows the language; story-fx.js plays it, story-edit.js writes it ===== */
/* ---------- what can be done. t: [kind, default, ...]. Kinds: txt, num(min,max,step), sel(list), col, tog, place, stand, user, who, sound, track, label, font ---------- */
const ST_TIME='as painted|dawn|day|dusk|night|red|sepia|ink|negative|dream|cold|fire',ST_WX='none|rain|storm|snow|blizzard|embers|petals|ash|dust|fog|stars|bubbles|paper|leaves|fireflies|static|feathers|sparks',ST_CHG='fade|cut|iris|slash|blinds|ink|shutter|page',ST_FONT='body|serif|display|gothic|stencil|deco|comic|rock|glitch|wide|fashion|japanese|hand|typewriter|terminal|marker|roman',ST_AMB='none|rain|wind|sea|fire|city|crowd|train|clock|heartbeat|night|hum|static|drone|bells|school';
const SC={
 /* --- the stage --- */
 scene:{g:'Stage',j:'景',d:'Where it is. Any painted place from the Duel, at any hour, in any weather.',p:{place:['place',''],time:['sel','as painted',ST_TIME],weather:['sel','none',ST_WX],dim:['num',38,0,92,2],blur:['num',0,0,16,1],zoom:['num',1,1,2.6,.05],x:['num',50,0,100,1],drift:['num',2,-12,12,1],alive:['tog',1],change:['sel','fade',ST_CHG]}},
 ground:{g:'Stage',j:'地',d:'No place, just colour and a pattern.',p:{from:['who',''],c1:['col','#1c1030'],c2:['col','#3a2650'],ink:['col','#fdf4e1'],pattern:['sel','dots','none|dots|lines|rays|checks|waves|stars|grid|scales|spiral|halftone'],move:['num',1,0,10,1],change:['sel','fade',ST_CHG]}},
 weather:{g:'Stage',j:'天',d:'Change only the weather.',p:{kind:['sel','rain',ST_WX],amount:['num',5,1,10,1],wind:['num',0,-10,10,1],color:['col','']}},
 hour:{g:'Stage',j:'刻',d:'Change only the light.',p:{time:['sel','night',ST_TIME],dim:['num',38,0,92,2],over:['num',1.2,0,8,.1]}},
 page:{g:'Stage',j:'紙',d:'How the words sit on the page from here on.',p:{style:['sel','dark','dark|paper|clear|manga|night|blood|dream|film|old|ice'],font:['font','body'],size:['num',100,70,170,5],width:['sel','normal','narrow|normal|wide'],align:['sel','left','left|center|right'],color:['col','']}},
 enter:{g:'Stage',j:'入',d:'How every paragraph arrives from here on.',p:{how:['sel','rise','none|fade|rise|type|words|letters|slam|drop|blur|wipe|scramble|left|right'],speed:['num',5,1,10,1],voice:['sel','none','none|low|mid|high|robot|typewriter|bell|paper|drip']}},
 music:{g:'Sound',j:'曲',d:'Music from here on.',p:{track:['track','story'],mood:['sel','full','full|read|write|weak|tense|ko']}},
 ambience:{g:'Sound',j:'音',d:'What the place sounds like, until you change it.',p:{kind:['sel','rain',ST_AMB],volume:['num',5,1,10,1]}},
 sound:{g:'Sound',j:'響',d:'One sound.',p:{name:['sound','punch1'],volume:['num',8,1,10,1],pitch:['num',1,.4,2,.05],wait:['tog',0]}},
 silence:{g:'Sound',j:'静',d:'Everything goes quiet for a moment.',p:{time:['num',2,.3,10,.1]}},
 /* --- things that hit --- */
 impact:{g:'Impact',j:'撃',d:'Concentration lines, a word, everything stops for a blink.',tx:'the word',p:{text:['txt','ドン'],color:['col','#ffe14a'],size:['num',5,1,10,1],time:['num',.7,.2,3,.1],sound:['sound','punch2'],x:['num',50,0,100,1],y:['num',45,0,100,1]}},
 shake:{g:'Impact',j:'震',d:'The page shakes.',p:{power:['num',5,1,10,1],time:['num',.5,.1,5,.1]}},
 quake:{g:'Impact',j:'揺',d:'It goes on shaking, quietly, until you say stop.',p:{power:['num',2,0,10,1]}},
 flash:{g:'Impact',j:'閃',d:'A flash.',p:{color:['col','#ffffff'],times:['num',1,1,8,1]}},
 lines:{g:'Impact',j:'線',d:'Speed lines.',p:{way:['sel','in','in|left|right|up|down'],color:['col','#120a18'],time:['num',1.2,.2,8,.1]}},
 continued:{g:'Impact',j:'続',d:'“To Be Continued”: the page freezes, goes old and brown, and the arrow slides in.',p:{time:['num',3.5,1,15,.5]}},
 kana:{g:'Impact',j:'字',d:'A sound effect, drawn where you want it.',tx:'the letters',p:{text:['txt','ゴゴゴゴ'],x:['num',70,0,100,1],y:['num',35,0,100,1],size:['num',6,1,16,1],turn:['num',-8,-180,180,1],color:['col','#ff2e88'],font:['font','japanese'],how:['sel','slam','slam|rise|shake|drift|grow|fall|spin'],stay:['num',2,.3,60,.1]}},
 menace:{g:'Impact',j:'ゴ',d:'ゴゴゴゴ all round the page.',p:{text:['txt','ゴ'],count:['num',14,2,60,1],color:['col','#8a4be0'],time:['num',4,1,60,.5]}},
 rush:{g:'Impact',j:'連',d:'A rush. Fists and the shout, over and over, and then the last one.',tx:'the shout',p:{text:['txt','ORA'],who:['who',''],color:['col',''],side:['sel','left','left|right|both'],time:['num',2.6,.6,12,.1],speed:['num',6,1,10,1],last:['txt',''],sound:['sound','ora']}},
 slash:{g:'Impact',j:'斬',d:'The page is cut.',p:{count:['num',3,1,14,1],color:['col','#ffffff'],gap:['num',.16,.04,1,.02]}},
 crack:{g:'Impact',j:'割',d:'The screen cracks, and stays cracked until you mend it.',p:{x:['num',50,0,100,1],y:['num',50,0,100,1],size:['num',6,1,10,1]}},
 mend:{g:'Impact',j:'直',d:'Whatever is cracked, splashed or stuck on the screen goes.',p:{}},
 splash:{g:'Impact',j:'血',d:'Ink, blood, paint. With stay=0 it stays until @mend.',p:{color:['col','#b3123f'],amount:['num',6,1,10,1],x:['num',50,0,100,1],y:['num',40,0,100,1],drip:['tog',1],stay:['num',6,0,60,1]}},
 explode:{g:'Impact',j:'爆',d:'It goes up. If you like, so does the last thing that was said.',p:{words:['tog',1],color:['col','#ff9d2e'],size:['num',6,1,10,1],sound:['sound','kaboom']}},
 burst:{g:'Impact',j:'散',d:'Stars.',p:{amount:['num',5,1,10,1],x:['num',50,0,100,1],y:['num',45,0,100,1],color:['col','']}},
 fist:{g:'Impact',j:'拳',d:'A fist, through the page.',p:{who:['who',''],color:['col','#e8a93a'],x:['num',50,0,100,1],y:['num',50,0,100,1]}},
 /* --- the camera --- */
 zoom:{g:'Camera',j:'寄',d:'Closer, or further away. Stays until you change it.',p:{to:['num',1.2,.5,3,.05],x:['num',50,0,100,1],y:['num',50,0,100,1],time:['num',1,0,12,.1]}},
 tilt:{g:'Camera',j:'傾',d:'The whole page leans.',p:{turn:['num',-4,-180,180,1],time:['num',.8,0,12,.1]}},
 spin:{g:'Camera',j:'回',d:'Once round.',p:{times:['num',1,1,6,1],time:['num',1.1,.3,8,.1]}},
 bars:{g:'Camera',j:'幕',d:'Black bars, like a film.',p:{size:['num',12,0,30,1],time:['num',.8,0,5,.1]}},
 spot:{g:'Camera',j:'灯',d:'Everything dark but one place. It can follow the pointer.',p:{x:['num',50,0,100,1],y:['num',45,0,100,1],size:['num',30,5,90,1],follow:['tog',0],on:['tog',1]}},
 blackout:{g:'Camera',j:'暗',d:'Lights out. With a time they come back by themselves.',p:{time:['num',1.5,0,20,.1],color:['col','#000000']}},
 clear:{g:'Camera',j:'白',d:'A new, empty page.',p:{how:['sel','page',ST_CHG+'|shatter|whoosh|burn']}},
 /* --- time, and Stands --- */
 stop:{g:'Stands',j:'止',d:'Time stops. Everything said until @resume is said in it.',p:{who:['who',''],count:['num',5,0,20,1],say:['sel','none','none|tstopv|dworld|spworld'],sound:['sound','tstop']}},
 resume:{g:'Stands',j:'動',d:'Time moves again.',p:{sound:['sound','tresume']}},
 erase:{g:'Stands',j:'消',b:1,d:'What is written inside is read, and then never happened. Close it with @end.',p:{text:['txt','……'],keep:['num',0,0,6,1]}},
 rewind:{g:'Stands',j:'戻',d:'The last few things are taken back.',p:{count:['num',3,1,20,1],sound:['sound','btd']}},
 bomb:{g:'Stands',j:'弾',d:'The last thing that was said is a bomb. It has this long.',p:{time:['num',3,.5,12,.5],sound:['sound','kqclick']}},
 stand:{g:'Stands',j:'幽',d:'A Stand appears: its name, its picture, what it can do, its chart.',p:{id:['stand',''],show:['sel','all','all|name|chart|unknown'],side:['sel','right','left|right|center'],time:['num',3.4,1,12,.2]}},
 user:{g:'Stands',j:'人',d:'Somebody appears: who they are, and whose.',p:{id:['user',''],side:['sel','left','left|right'],time:['num',3,1,12,.2]}},
 chart:{g:'Stands',j:'測',d:'A chart, in the page.',p:{id:['who',''],text:['txt','']}},
 cutin:{g:'Stands',j:'眼',d:'A strip across the page, with their eyes.',tx:'what it says',p:{who:['who',''],text:['txt',''],side:['sel','left','left|right'],y:['num',40,5,90,1],time:['num',1.9,.6,10,.1]}},
 versus:{g:'Stands',j:'対',d:'One against another.',p:{a:['who',''],b:['who',''],text:['txt','VS'],time:['num',2.6,1,10,.2]}},
 fight:{g:'Stands',j:'闘',d:'A fight, to be watched for real. Paste a fight\'s link, or name two and a place.',p:{link:['txt',''],a:['stand',''],b:['stand',''],place:['place',''],text:['txt','Watch the fight']}},
 arrow:{g:'Stands',j:'矢',d:'The Arrow crosses the page.',p:{y:['num',40,5,95,1],way:['sel','right','left|right']}},
 aura:{g:'Stands',j:'気',d:'Something rises round the page.',p:{who:['who',''],color:['col','#ffe14a'],time:['num',3,.5,60,.5]}},
 requiem:{g:'Stands',j:'鎮',d:'Gold, and no way back.',tx:'what it says',p:{text:['txt','Requiem'],who:['who',''],time:['num',3.4,1,12,.2]}},
 /* --- pieces of paper --- */
 letter:{g:'Papers',j:'文',b:1,d:'A letter, by hand.',p:{from:['txt',''],to:['txt',''],date:['txt',''],font:['font','hand'],paper:['sel','cream','cream|white|blue|old|black|torn'],sign:['txt','']}},
 note:{g:'Papers',j:'札',b:1,d:'A scrap, stuck on.',p:{color:['col','#ffe9a0'],turn:['num',-3,-20,20,1],font:['font','hand']}},
 news:{g:'Papers',j:'報',b:1,d:'A newspaper.',p:{paper:['txt','THE MORNING'],head:['txt',''],date:['txt','']}},
 chat:{g:'Papers',j:'話',b:1,d:'Messages. Write "Name: words", and "me: words" for whoever is holding it.',p:{title:['txt',''],time:['txt',''],typing:['tog',1],dark:['tog',1]}},
 file:{g:'Papers',j:'書',b:1,d:'A typed file. Use {redact|words} for what may not be read.',p:{title:['txt',''],no:['txt',''],stamp:['txt','CONFIDENTIAL'],color:['col','#b3123f']}},
 terminal:{g:'Papers',j:'端',b:1,d:'A screen that types.',p:{color:['col','#4dff9a'],title:['txt',''],speed:['num',6,1,10,1]}},
 radio:{g:'Papers',j:'波',b:1,d:'A voice through a speaker.',p:{name:['txt','RADIO'],noise:['num',4,0,10,1]}},
 sign:{g:'Papers',j:'板',d:'A sign.',tx:'what it says',p:{text:['txt',''],color:['col','#1f5f8f'],shape:['sel','board','board|warning|neon|street|door|grave']}},
 poem:{g:'Papers',j:'詩',b:1,d:'Lines that keep their breaks.',p:{align:['sel','center','left|center|right'],font:['font','serif']}},
 quote:{g:'Papers',j:'言',d:'Somebody else\'s words.',tx:'the words',p:{text:['txt',''],by:['txt','']}},
 word:{g:'Papers',j:'辞',d:'A dictionary entry.',p:{word:['txt',''],say:['txt',''],kind:['txt','noun'],means:['txt','']}},
 /* --- how it is laid out --- */
 title:{g:'Layout',j:'題',d:'A title, the whole page.',tx:'the title',p:{text:['txt',''],jp:['txt',''],over:['txt',''],under:['txt',''],font:['font','display'],color:['col','#ffc21a'],how:['sel','slam','slam|letters|burn|glitch|open|type'],time:['num',2.8,1,12,.2]}},
 previously:{g:'Layout',j:'前',d:'What happened before, on a card at the start of a chapter.',tx:'what happened before',p:{text:['txt','']}},
 caption:{g:'Layout',j:'所',d:'Where and when, typed into a corner.',tx:'the words',p:{text:['txt',''],at:['sel','top left','top left|top right|bottom left|bottom right|center'],stay:['num',4,1,60,.5]}},
 big:{g:'Layout',j:'大',d:'A few words, as wide as the page.',tx:'the words',p:{text:['txt',''],font:['font','display'],color:['col',''],outline:['tog',0],how:['sel','slam','slam|rise|letters|wipe|glitch|none']}},
 panels:{g:'Layout',j:'枠',b:1,d:'A page of manga panels. Every line starting with | is a panel: | big dark ドン: words',p:{gap:['num',9,0,30,1],slant:['num',4,0,12,1]}},
 split:{g:'Layout',j:'分',b:1,d:'Two things at once. Put || alone on a line between them.',p:{left:['txt',''],right:['txt',''],line:['col','#ff2e88']}},
 stairs:{g:'Layout',j:'段',d:'One word at a time, going down.',tx:'the words',p:{text:['txt',''],step:['num',5,1,12,1],gap:['num',.35,.05,2,.05],font:['font','display']}},
 vertical:{g:'Layout',j:'縦',d:'Down the side, like a spine.',tx:'the words',p:{text:['txt',''],color:['col','#ffc21a'],size:['num',5,1,12,1],side:['sel','right','left|right'],stay:['num',0,0,60,1]}},
 gap:{g:'Layout',j:'間',d:'Empty space.',p:{size:['num',4,1,30,1]}},
 count:{g:'Layout',j:'数',d:'A number that runs.',p:{from:['num',0,-99999,99999,1],to:['num',100,-99999,99999,1],time:['num',2,.2,20,.1],before:['txt',''],after:['txt','']}},
 clock:{g:'Layout',j:'時',d:'A clock, and how far it goes.',p:{from:['txt','23:59:56'],to:['txt','00:00:00'],time:['num',4,0,60,.5],color:['col','#ff2e58']}},
 credits:{g:'Layout',j:'名',b:1,d:'Names, rolling.',p:{time:['num',9,3,60,1]}},
 /* --- pace --- */
 wait:{g:'Pace',j:'待',d:'A pause.',p:{time:['num',1,.1,30,.1]}},
 beat:{g:'Pace',j:'拍',d:'Nothing until they press.',p:{text:['txt','']}},
 together:{g:'Pace',j:'同',b:1,d:'Everything inside happens at once. Close it with @end.',p:{}},
 keep:{g:'Pace',j:'留',d:'The last thing stays at the top until @let.',p:{}},
 let:{g:'Pace',j:'放',d:'Lets go of what was kept.',p:{}},
 /* --- the reader's hands --- */
 choice:{g:'Reader',j:'選',d:'They decide. Under it, one per line: - words -> label',p:{text:['txt',''],time:['num',0,0,60,1],or:['label','']}},
 label:{g:'Reader',j:'標',d:'A name for this point.',tx:'the name',p:{text:['txt','here']}},
 goto:{g:'Reader',j:'跳',d:'Go on from a label.',tx:'the label',p:{text:['label','']}},
 set:{g:'Reader',j:'定',d:'Remember something: set trust=1, or trust=+1.',tx:'name=value',p:{text:['txt','']}},
 if:{g:'Reader',j:'若',b:1,d:'Only if it is so: if trust>1. @else is allowed. Close it with @end.',tx:'what must be so',p:{text:['txt','']}},
 else:{g:'Reader',j:'否',d:'Otherwise.',p:{}},
 ask:{g:'Reader',j:'問',d:'They type something, and you can use it as {name}.',tx:'the question',p:{text:['txt','What is your name?'],to:['txt','name'],or:['txt','Nobody']}},
 lock:{g:'Reader',j:'鍵',d:'A lock. Nothing goes on until they know the word.',tx:'what it says',p:{text:['txt','Locked.'],word:['txt',''],hint:['txt',''],after:['num',3,1,20,1]}},
 mash:{g:'Reader',j:'打',d:'They have to press it, fast, this many times.',tx:'what it says',p:{text:['txt','ORA'],times:['num',20,3,200,1],time:['num',0,0,60,1],or:['label',''],color:['col','#8a4be0']}},
 hold:{g:'Reader',j:'握',d:'They have to hold it down.',tx:'what it says',p:{text:['txt','Hold'],time:['num',2,.5,12,.1],color:['col','#ff2e88']}},
 find:{g:'Reader',j:'探',d:'A word is hidden on the page. Nothing goes on until they find it. Use {hidden|word}.',p:{text:['txt','Look again.']}},
 /* --- your own --- */
 cast:{g:'Yours',j:'役',d:'Somebody who is not on file, or somebody who is, done differently.',tx:'the name',p:{text:['txt',''],as:['who',''],color:['col','#ffc21a'],font:['font','body'],side:['sel','left','left|right'],bubble:['sel','round','round|sharp|box|cloud|jagged|none'],voice:['sel','none','none|low|mid|high|robot|typewriter|bell|paper|drip'],short:['txt','']}},
 define:{g:'Yours',j:'式',d:'A look of your own, to use as {its name|words}.',tx:'its name',p:{text:['txt',''],color:['col',''],font:['font',''],size:['num',100,40,400,5],glow:['col',''],outline:['col',''],back:['col',''],turn:['num',0,-180,180,1],space:['num',0,-5,30,1],move:['sel','none','none|shake|tremble|wave|pulse|float|swing|bounce|flicker|glitch|spin|drip|jump'],bold:['tog',0],italic:['tog',0],caps:['tog',0]}},
 macro:{g:'Yours',j:'術',b:1,d:'Several lines under one name of your own. Afterwards @its-name does all of them.',tx:'its name',p:{text:['txt','']}},
 end:{g:'Yours',j:'終',d:'Closes what was opened.',p:{}}};
/* inside a line: {name|words}, {name setting=value|words} */
const SI={
 big:{g:'Size',d:'Bigger.',p:{x:['num',1.6,1,6,.1]}},small:{g:'Size',d:'Smaller.',p:{}},huge:{g:'Size',d:'Very big.',p:{}},
 color:{g:'Colour',d:'A colour.',p:{c:['col','#ff2e88']}},glow:{g:'Colour',d:'Light coming off it.',p:{c:['col','#ffe14a']}},outline:{g:'Colour',d:'Drawn round.',p:{c:['col','#120a18']}},mark:{g:'Colour',d:'Marked with a pen.',p:{c:['col','#ffe14a']}},fade:{g:'Colour',d:'From one colour into another.',p:{a:['col','#ff2e88'],b:['col','#19d3c5']}},rainbow:{g:'Colour',d:'All of them.',p:{}},gold:{g:'Colour',d:'Gold leaf.',p:{}},blood:{g:'Colour',d:'It runs.',p:{}},fire:{g:'Colour',d:'It burns.',p:{}},ice:{g:'Colour',d:'It is frozen.',p:{}},
 font:{g:'Letters',d:'Another lettering.',p:{f:['font','gothic']}},bold:{g:'Letters',d:'Heavy.',p:{}},italic:{g:'Letters',d:'Leaning.',p:{}},under:{g:'Letters',d:'Underlined.',p:{}},strike:{g:'Letters',d:'Struck out, while they watch.',p:{}},caps:{g:'Letters',d:'All capitals.',p:{}},space:{g:'Letters',d:'W i d e.',p:{}},hand:{g:'Letters',d:'By hand.',p:{}},ruby:{g:'Letters',d:'Small letters above.',p:{over:['txt','スタンド']}},
 shake:{g:'Move',d:'It shakes.',p:{power:['num',3,1,10,1]}},tremble:{g:'Move',d:'It trembles.',p:{}},wave:{g:'Move',d:'It goes up and down.',p:{}},pulse:{g:'Move',d:'It beats.',p:{}},float:{g:'Move',d:'It floats.',p:{}},swing:{g:'Move',d:'It hangs.',p:{}},bounce:{g:'Move',d:'It jumps.',p:{}},spin:{g:'Move',d:'It turns.',p:{}},flicker:{g:'Move',d:'A bad lamp.',p:{}},glitch:{g:'Move',d:'Something is wrong with it.',p:{}},drip:{g:'Move',d:'It runs down.',p:{}},turn:{g:'Move',d:'At an angle.',p:{by:['num',-8,-180,180,1]}},flip:{g:'Move',d:'Upside down.',p:{}},mirror:{g:'Move',d:'The other way round.',p:{}},
 type:{g:'Arrive',d:'Typed.',p:{speed:['num',5,1,10,1]}},slow:{g:'Arrive',d:'Letter by letter, slowly.',p:{}},slam:{g:'Arrive',d:'It lands.',p:{}},drop:{g:'Arrive',d:'It falls in.',p:{}},scramble:{g:'Arrive',d:'It finds itself.',p:{}},blur:{g:'Arrive',d:'Out of focus, then not.',p:{}},stretch:{g:'Arrive',d:'Pulled into place.',p:{}},echo:{g:'Arrive',d:'Said three times.',p:{}},
 redact:{g:'Secret',d:'Blacked out. Press to read it.',p:{}},hide:{g:'Secret',d:'Out of focus until they point at it.',p:{}},hidden:{g:'Secret',d:'For @find: this is the word.',p:{}},swap:{g:'Secret',d:'Keeps changing. Put / between.',p:{time:['num',1.2,.2,10,.1]}},gone:{g:'Secret',d:'Disappears after they have read it.',p:{after:['num',2.5,.3,20,.1]}},bomb:{g:'Secret',d:'Goes off.',p:{after:['num',2,.2,20,.1]}},freeze:{g:'Secret',d:'Stops, grey.',p:{}},tip:{g:'Secret',d:'Says more when they point at it.',p:{says:['txt','…']}},ghost:{g:'Secret',d:'Barely there.',p:{}},
 link:{g:'Link',d:'To a Stand, a user or a chapter.',p:{to:['txt','stand:claymore']}},sfx:{g:'Link',d:'A sound, when it is reached.',alone:1,p:{name:['sound','punch1']}},wait:{g:'Link',d:'A breath, in the middle of the line.',alone:1,p:{s:['num',.6,.1,6,.1]}},kana:{g:'Link',d:'A sound effect in the line.',p:{}},voice:{g:'Link',d:'Read with another voice.',p:{v:['sel','low','none|low|mid|high|robot|typewriter|bell|paper|drip']}}};
const ST_COL={red:'#ff2e58',pink:'#ff2e88',orange:'#ff9d2e',yellow:'#ffe14a',gold:'#ffc21a',green:'#23c26a',teal:'#19d3c5',blue:'#3fa0ff',purple:'#a06bff',white:'#ffffff',black:'#120a18',grey:'#8d8496',brown:'#a8662f'};
const ST_MAN={whispers:'whisper',whisper:'whisper',shouts:'shout',shout:'shout',thinks:'think',think:'think',off:'off',phone:'phone',radio:'phone',cold:'cold',sings:'sing',sing:'sing',stand:'stand',laughs:'laugh',laugh:'laugh',cries:'cry',cry:'cry',dead:'dead',left:'left',right:'right'};

/* ---------- reading the script ---------- */
const okCol=v=>/^#[0-9a-f]{3,8}$/i.test(v)?v:ST_COL[String(v).toLowerCase()]||'';
function cmdArgs(s){const a={};const t=s.replace(/([a-z][\w]*)=("[^"]*"|[^\s"]+)/gi,(m,k,v)=>{a[k.toLowerCase()]=v[0]==='"'?v.slice(1,-1):v;return''}).replace(/\s+/g,' ').trim().replace(/^"(.*)"$/,'$1');return{a,t}}
/* every setting, with what it is when nothing was said, kept inside what makes sense */
function settle_(spec,a,t){const o={};for(const[k,q]of Object.entries(spec.p||{})){let v=a[k];if(v===undefined&&k==='text'&&t)v=t;if(v===undefined){o[k]=q[1];continue}if(q[0]==='num'){const n=parseFloat(v);o[k]=isFinite(n)?Math.max(q[2],Math.min(q[3],n)):q[1]}else if(q[0]==='tog')o[k]=/^(1|yes|on|true)$/i.test(v)?1:0;else if(q[0]==='col')o[k]=okCol(v)||q[1];else if(q[0]==='sel')o[k]=q[2].split('|').includes(v)?v:q[1];else if(q[0]==='font')o[k]=ST_FONT.split('|').includes(v)?v:q[1];else o[k]=String(v)}if(t&&spec.p?.text===undefined&&spec.p?.kind&&o.kind!==undefined&&!a.kind&&spec.p.kind[0]==='sel'&&spec.p.kind[2].split('|').includes(t))o.kind=t;else if(t&&spec.p?.text===undefined){/* the first setting may simply be said */const[k,q]=Object.entries(spec.p||{})[0]||[];if(k&&a[k]===undefined){if(q[0]==='num'){const n=parseFloat(t);if(isFinite(n))o[k]=Math.max(q[2],Math.min(q[3],n))}else if(q[0]==='sel'){if(q[2].split('|').includes(t))o[k]=t}else if(q[0]==='col')o[k]=okCol(t)||o[k];else if(q[0]!=='tog')o[k]=t}}return o}
const SAYRE=/^([A-ZÀ-ÞĀ-ſΑ-ΩА-ЯႠ-ჿ぀-ヿ一-鿿「][^:：{}@|>]{0,32}?)(?:\s*\(([^)]{1,24})\))?\s*[:：]\s+(\S.*)$/u;
function storyParse(text){const L=String(text||'').replace(/\r/g,'').split('\n'),D={blocks:[],labels:{},macros:{},cast:{},styles:{},problems:[],who:new Set(),words:0},bad=(n,s)=>D.problems.push({line:n,s});
 /* what is named anywhere counts everywhere */
 for(let i=0;i<L.length;i++){const m=L[i].match(/^\s*@macro\s+([\w-]+)/i);if(m){const body=[];let d=1,j=i+1;for(;j<L.length;j++){const c=L[j].match(/^\s*@([\w-]+)/);if(c){if(c[1]==='end'&&--d===0)break;else if(SC[c[1].toLowerCase()]?.b)d++}body.push(L[j])}D.macros[m[1].toLowerCase()]=body}}
 const W=s=>{D.words+=(String(s).replace(/\{[\w#-]+[^|{}]*\|?|\}|[*\\]/g,' ').match(/\S+/g)||[]).length};
 function run(lines,n0,out,depth){let i=0;const N=k=>n0<0?-n0:n0+k;
  while(i<lines.length){const raw=lines[i],s=raw.trim(),ln=N(i);if(!s||s.startsWith('//')){i++;continue}
   let m;if(m=s.match(/^@([\w-]+)\s*(.*)$/)){const name=m[1].toLowerCase(),spec=SC[name];
    if(name==='macro'){let d=1;i++;for(;i<lines.length;i++){const c=lines[i].match(/^\s*@([\w-]+)/);if(c){if(c[1]==='end'&&--d===0){i++;break}else if(SC[c[1].toLowerCase()]?.b)d++}}continue}
    if(!spec){if(D.macros[name]){if(depth>6)bad(ln,`@${name} calls itself`);else run(D.macros[name],-ln,out,depth+1);i++;continue}bad(ln,`There is no @${m[1]}`);i++;continue}
    const raw_=name==='set'||name==='if',{a,t}=raw_?{a:{},t:m[2].trim()}:cmdArgs(m[2]),o=settle_(spec,a,t);for(const k in a)if(!(k in(spec.p||{})))bad(ln,`@${name} has no setting called ${k}`);
    if(name==='end'){bad(ln,'This @end closes nothing');i++;continue}if(name==='else'){bad(ln,'@else belongs inside @if');i++;continue}
    const B={k:'cmd',n:name,o,line:ln};i++;
    if(spec.b){const body=[];let d=1,closed=false,els=-1;const b0=i;for(;i<lines.length;i++){const c=lines[i].match(/^\s*@([\w-]+)/);if(c){const q=c[1].toLowerCase();if(q==='end'&&--d===0){closed=true;i++;break}if(q==='else'&&d===1&&name==='if'){els=body.length}if(SC[q]?.b)d++}body.push(lines[i])}if(!closed)bad(ln,`@${name} is never closed with @end`);
     if(name==='if'){const q={k:'if',cond:o.text,line:ln,to:0};out.push(q);run(els<0?body:body.slice(0,els),n0<0?n0:n0+b0,out,depth+1);if(els>=0){const j={k:'jump',to:0};out.push(j);q.to=out.length;run(body.slice(els+1),n0<0?n0:n0+b0+els+1,out,depth+1);j.to=out.length;q.els=true}else q.to=out.length;q.mark=true;continue}
     if(name==='erase'){out.push({...B,n:'erase'});run(body,n0<0?n0:n0+b0,out,depth+1);out.push({k:'cmd',n:'unerase',o,line:ln});continue}
     if(name==='together'){B.sub=[];run(body,n0<0?n0:n0+b0,B.sub,depth+1);out.push(B);continue}
     B.body=body;body.forEach(W);if(/^(chat|panels|split)$/.test(name))for(const l of body){const q=l.trim().replace(/^\|\s*(?:(?:big|wide|tall|small|dark|light|red|gold|blue|speed|black|white|dots|rays|kana=\S+)\s+)*/i,'').match(SAYRE);if(q)D.who.add(q[1].trim().toLowerCase())}out.push(B);continue}
    if(name==='choice'){B.opts=[];while(i<lines.length){const c=lines[i].trim();const q=c.match(/^[-–•]\s*(.+?)\s*(?:->|→)\s*([\w-]+)\s*(.*)$/);if(q){const x=cmdArgs(q[3]||'');B.opts.push({t:q[1],to:q[2].toLowerCase(),if:x.a.if||'',set:x.a.set||'',line:N(i)});W(q[1]);i++}else if(!c)break;else break}if(!B.opts.length)bad(ln,'@choice needs at least one line like: - words -> label')}
    if(name==='label'){D.labels[o.text.toLowerCase()]=out===D.blocks?out.length:-1;if(out!==D.blocks&&depth===0)bad(ln,'A label cannot be inside @together')}
    if(name==='cast'){if(o.text)D.cast[o.text.toLowerCase()]={...o,name:o.text};continue}
    if(name==='define'){if(o.text)D.styles[o.text.toLowerCase()]=o;continue}
    for(const k of['text','words'])if(typeof o[k]==='string'&&/^(title|big|caption|quote|impact|stairs|sign|cutin)$/.test(name))W(o[k]);
    for(const k of['who','id','a','b','from'])if(o[k]&&spec.p[k]&&/^(who|stand|user)$/.test(spec.p[k][0]))D.who.add(o[k].toLowerCase());
    out.push(B);continue}
   if(m=s.match(/^(#{1,3})\s+(.+)$/)){out.push({k:'h',l:m[1].length,t:m[2],line:ln});W(m[2]);i++;continue}
   if(/^(---+|\*\*\*+|＊＊＊)$/.test(s)){out.push({k:'rule',line:ln});i++;continue}
   if(s[0]==='>'){const l=[];while(i<lines.length&&/^\s*>/.test(lines[i]))l.push(lines[i++].trim().replace(/^>\s?/,''));out.push({k:'narr',t:l.join('\n'),line:ln});W(l.join(' '));continue}
   if(s[0]!=='\\'&&(m=s.match(SAYRE))){const l=[m[3]];i++;while(i<lines.length){const c=lines[i].trim();if(!c||/^[@#>]/.test(c)||/^---+$/.test(c)||SAYRE.test(c))break;l.push(c);i++}const man=(m[2]||'').toLowerCase().split(/[,\s]+/).filter(Boolean);out.push({k:'say',w:m[1].replace(/^「|」$/g,'').trim(),m:man.map(q=>ST_MAN[q]||'').filter(Boolean),note:man.every(q=>ST_MAN[q])?'':m[2],t:l.join('\n'),line:ln});D.who.add(m[1].replace(/^「|」$/g,'').trim().toLowerCase());W(l.join(' '));continue}
   const l=[];while(i<lines.length){const c=lines[i].trim();if(!c||(l.length&&(/^[@#>]/.test(c)||/^---+$/.test(c)||SAYRE.test(c))))break;l.push(c.replace(/^\\/,''));i++}out.push({k:'p',t:l.join('\n'),line:ln});W(l.join(' '))}}
 run(L,1,D.blocks,0);
 /* labels must be where somebody can go */
 const need=(l,ln)=>{if(l&&D.labels[l.toLowerCase()]===undefined)bad(ln,`There is no label called ${l}`)};
 const walk=l=>{for(const b of l){if(b.n==='goto')need(b.o.text,b.line);if(b.n==='choice'){for(const q of b.opts)need(q.to,q.line);need(b.o.or,b.line)}if(b.n==='mash')need(b.o.or,b.line);if(b.k==='cmd'){const sp=SC[b.n];for(const[k,q]of Object.entries(sp?.p||{})){const v=b.o[k];if(!v)continue;if(q[0]==='stand'&&!find(slug(v))&&!storyWho(v,D))bad(b.line,`No Stand on file is called ${v}`);if(q[0]==='user'&&!findUser(slug(v))&&!storyWho(v,D))bad(b.line,`Nobody on file is called ${v}`);if(q[0]==='place'&&!DuelSim.places[v])bad(b.line,`There is no place called ${v}`)}}if(b.sub)walk(b.sub)}};walk(D.blocks);
 D.mins=Math.max(1,Math.round(D.words/210));D.problems.sort((x,y)=>x.line-y.line);return D}

/* ---------- inside a line ---------- */
function inlineParse(s,D){let i=0;const S=String(s);
 function seq(stop){const out=[];let buf='';const fl=()=>{if(buf){out.push({t:buf});buf=''}};
  while(i<S.length){const c=S[i];if(c==='\\'&&i+1<S.length){buf+=S[i+1];i+=2;continue}if(stop&&S.startsWith(stop,i)){fl();return out}
   if(c==='*'){const d=S[i+1]==='*'?'**':'*';if(S.indexOf(d,i+d.length)>0&&stop!==d){fl();i+=d.length;const k=seq(d);i+=d.length;out.push({n:d==='**'?'bold':'italic',a:{},c:k});continue}}
   if(c==='{'){const m=S.slice(i).match(/^\{\s*([#\w-]+)\s*([^|{}]*)(\||\})/);if(m){fl();i+=m[0].length;const n=m[1].toLowerCase(),{a,t}=cmdArgs(m[2]);if(m[3]==='|'){const k=seq('}');i++;out.push({n,a,t,c:k})}else out.push({n,a,t,alone:true});continue}}
   if(c==='\n'){fl();out.push({br:1});i++;continue}buf+=c;i++}
  fl();return out}
 return seq('')}
const plainOf=s=>String(s).replace(/\{[\w#-]+[^|{}]*\|/g,'').replace(/\{[\w#-]+[^|{}]*\}/g,'').replace(/[{}*]/g,'').replace(/\\(.)/g,'$1');

/* ---------- who somebody is ---------- */
function storyWho(name,D){const n=String(name||'').replace(/[「」]/g,'').trim().toLowerCase();if(!n)return null;const c=D?.cast?.[n],base=c?.as?storyWho(c.as,{}):null;
 if(c)return{...(base||{}),name:c.name,color:c.color||base?.color||'#ffc21a',font:c.font,side:c.side,bubble:c.bubble,voice:c.voice,short:c.short,custom:true,key:n};
 const U=users(),A=all(),u=U.find(x=>x.name.toLowerCase()===n||x.id===n)||(U.filter(x=>x.name.toLowerCase().split(/\s+/).includes(n)).length===1?U.find(x=>x.name.toLowerCase().split(/\s+/).includes(n)):null);
 if(u)return{x:u,kind:'user',name:u.name,short:u.name.split(' ')[0],color:u.look.glow,g:u.look.g1,face:u.look.face,key:'u:'+u.id};
 const s=A.find(x=>x.name.toLowerCase()===n||x.id===n);if(s)return{x:s,kind:'stand',name:s.name,short:showName(s),color:s.look.glow,g:s.look.g1,face:s.look.face,key:'s:'+s.id};
 for(const l of Duel.legends?.()||[]){const lu=l.team[0];if(l.name.toLowerCase()===n||l.id===n)return{x:l,kind:'stand',name:l.name,short:showName(l),color:l.look.glow,g:l.look.g1,face:l.look.face,key:'s:'+l.id,legend:true};if(lu.name.toLowerCase()===n||lu.id===n||lu.name.toLowerCase().split(/\s+/).includes(n))return{x:lu,kind:'user',name:lu.name,short:lu.name.split(' ')[0],color:lu.look.glow,g:lu.look.g1,face:lu.look.face,key:'u:'+lu.id,legend:true}}
 return null}

/* ---------- what is published ---------- */
const saga=()=>store.data.story||{title:'',jp:'',line:'',parts:[]};
const chaptersOf=()=>saga().parts.flatMap(p=>(p.chapters||[]).map(c=>({...c,part:p}))).filter(c=>!c.hidden||store.owner);
const chapterById=id=>saga().parts.flatMap(p=>(p.chapters||[]).map(c=>({...c,part:p}))).find(c=>c.id===id);
const storyFile=async c=>{const p=c.file;if(!p)return null;if(store.fresh[p])return JSON.parse(new TextDecoder().decode(un64(store.fresh[p].slice(store.fresh[p].indexOf(',')+1))));const get=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return r.json()};return get(RAW+p).catch(()=>get('data/'+p))};
/* who appears where, for the profiles */
const chaptersWith=key=>chaptersOf().filter(c=>!c.hidden&&(c.cast||[]).includes(key));
const plainObj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{};
const readLog={get(){try{const o=plainObj(JSON.parse(localStorage.getItem('story-read')||'{}'));for(const k in o)if(!o[k]||typeof o[k]!=='object')delete o[k];return o}catch{return{}}},set(id,v){try{const o=this.get();o[id]={...(o[id]||{}),...v};localStorage.setItem('story-read',JSON.stringify(o))}catch{}}};
const drafts={all(){try{const o=plainObj(JSON.parse(localStorage.getItem('story-drafts')||'{}'));for(const k in o){const d=o[k];if(!d||typeof d!=='object'||Array.isArray(d)){delete o[k];continue}d.id=String(d.id||k);if(typeof d.text!=='string')d.text=''}return o}catch{return{}}},get(id){return this.all()[id]||null},put(d){try{const o=this.all();o[d.id]={...d,at:Date.now()};localStorage.setItem('story-drafts',JSON.stringify(o));return true}catch{return false}},drop(id){try{const o=this.all();delete o[id];localStorage.setItem('story-drafts',JSON.stringify(o))}catch{}}};
const KNUM=n=>{const d='〇一二三四五六七八九';return n<10?d[n]:n===10?'十':n<20?'十'+d[n-10]:n<100?d[Math.floor(n/10)]+'十'+(n%10?d[n%10]:''):String(n)};
/* lettering that is only fetched when a story is opened */
function storyFonts(){if($('#stfont'))return;const l=document.createElement('link');l.id='stfont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Special+Elite&family=VT323&family=Permanent+Marker&family=Cinzel:wght@500;800&display=swap';document.head.append(l)}

/* ---------- the shelf ---------- */
PAGES.story=([a,b,c])=>{storyFonts();if(a==='write')return storyEdit(b||'new',c);if(a==='sampler')return storyRead({id:'sampler',title:'Everything at once',jp:'見本',by:'',part:{title:'Sampler',no:0,c:['#1c1030','#8a4be0','#ffe14a']},no:0,sampler:true},SAMPLER);if(a==='draft'){const d=drafts.get(b);return d?storyRead({id:'draft-'+d.id,title:d.title||'Untitled',jp:d.jp,by:d.by,part:{title:'Draft',no:0,c:['#1c1030','#8a4be0','#ffe14a']},no:0,draft:d.id},d.text):storyShelf()}if(a){const ch=chapterById(decodeURIComponent(a));if(ch)return storyOpen(ch)}storyShelf()};
async function storyOpen(ch){app.innerHTML=`<div class="stl"><b>第${KNUM(ch.no||1)}話</b><span>${esc(ch.title)}</span></div>`;document.title=`${ch.title} · Stand Archive`;try{const f=await storyFile(ch);if(!/^#story\//.test(location.hash))return;if(!f)throw 0;storyRead(ch,f.text,f)}catch{app.innerHTML=`<div class="archive"><div class="empty lone"><h2>This chapter could not be fetched</h2><p>Try again in a moment.</p><a class="slab" href="#story">Story</a></div></div>`}}
function storyShelf(){const S=saga(),own=store.owner,C=chaptersOf(),rd=readLog.get(),DR=Object.values(drafts.all()).sort((x,y)=>y.at-x.at),last=C.find(c=>rd[c.id]&&!rd[c.id].done&&rd[c.id].i>0)||C.find(c=>!rd[c.id]?.done),names=k=>{const w=k[0]==='u'?findUser(k.slice(2)):find(k.slice(2));return w};
 const c0=S.parts[0]?.c||['#2a0f4a','#8a1f5c','#ffc21a'];
 pageIn(S.title||'Story','sty',`<nav class="ptop"><a class="slab back" href="#archive">Archive</a><span class="pbtn">${own?'<button class="slab plain" id="sgt">Name the story</button>':''}<a class="slab plain" href="#story/write/new">${own?'Write a chapter':'Write one'}</a><a class="slab plain" href="#story/sampler">See every effect</a></span></nav>
 <header class="syh" style="--c1:${c0[0]};--c2:${c0[1]};--c3:${c0[2]}"><i aria-hidden="true">${esc(S.jp||'物語')}</i><h1 class="face-${esc(S.face||'slab')}">${esc(S.title||(C.length?'The story so far':'Story'))}</h1>${S.line?`<p>${esc(S.line)}</p>`:C.length?'':`<p>${own?'Nothing has been published yet. Write the first chapter: plain words are enough, and everything else is in the list beside them.':'Nothing has been published yet.'}</p>`}${last?`<a class="slab big" href="#story/${esc(last.id)}">${rd[last.id]?.i>0?'Go on reading':'Start reading'}</a>`:!C.length?'<a class="slab big" href="#story/write/new">Write the first chapter</a>':''}</header>
 <main class="sym">${S.parts.map((p,pi)=>{const L=(p.chapters||[]).filter(q=>!q.hidden||own);if(!L.length&&!own)return'';return`<section class="syp" style="--c1:${esc(p.c?.[0]||'#2a0f4a')};--c2:${esc(p.c?.[1]||'#8a1f5c')};--c3:${esc(p.c?.[2]||'#ffc21a')}" data-p="${esc(p.id)}"><header><em aria-hidden="true">第${KNUM(pi+1)}部</em><div><h2 class="face-${esc(p.face||'slab')}">${esc(p.title)}</h2>${p.jp?`<i>${esc(p.jp)}</i>`:''}${p.line?`<p>${esc(p.line)}</p>`:''}</div>${own?`<span class="syo"><button class="lnk" data-pe="${esc(p.id)}">Change</button>${pi?`<button class="lnk" data-pu="${esc(p.id)}">Up</button>`:''}</span>`:''}</header><ol>${L.map((q,qi)=>{const r=rd[q.id],w=(q.cast||[]).map(names).filter(Boolean).slice(0,6);const pc=r?.done?100:r?.i>0?Math.round(r.i/Math.max(1,r.n)*100):0;return`<li class="${q.hidden?'hid':''} ${r?.done?'read':''} ${last&&last.id===q.id&&r?.i>0&&!r.done?'here':''}" style="--p:${pc}%">${last&&last.id===q.id&&r?.i>0&&!r.done?'<em class="syhere">You stopped here</em>':''}<a href="#story/${esc(q.id)}"><b>${q.no??qi+1}</b><span><strong>${esc(q.title)}</strong>${q.jp?`<i>${esc(q.jp)}</i>`:''}<small>${q.hidden?'Hidden, ':''}${q.mins||1} min${q.by?`, by ${esc(q.by)}`:''}${r?.done?', read':r?.i>0?`, ${pc}%`:''}</small><em class="syr" data-r="${esc(q.id)}"></em></span><u>${w.map(x=>`<canvas width="80" height="80" data-w="${x.kind==='user'?'u':'s'}:${esc(x.id)}"></canvas>`).join('')}</u></a>${own?`<span class="syo"><a class="lnk" href="#story/write/${esc(q.id)}">Edit</a>${qi?`<button class="lnk" data-cu="${esc(q.id)}">Up</button>`:''}<button class="lnk" data-ch="${esc(q.id)}">${q.hidden?'Show':'Hide'}</button><button class="lnk" data-cd="${esc(q.id)}">Delete</button></span>`:''}</li>`}).join('')||'<li class="none">No chapters in this part yet.</li>'}</ol></section>`}).join('')}
 ${DR.length?`<section class="syd"><h2>On this device</h2><ol>${DR.map(d=>`<li><a href="#story/write/${esc(d.id)}"><b>${esc(d.title||'Untitled')}</b><span>${d.words||0} words, ${ago(d.at)}${d.from?`, from ${esc(d.from)}`:''}</span></a><span class="syo"><a class="lnk" href="#story/draft/${esc(d.id)}">Read</a><button class="lnk" data-dd="${esc(d.id)}">Throw away</button></span></li>`).join('')}</ol></section>`:''}</main>`,[c0[0],c0[1],c0[2],'#fdf4e1']);
 $$('[data-w]').forEach(cn=>{const w=names(cn.dataset.w);if(w)faceOn(cn,w)});
 rxAll().then(V=>$$('.syr').forEach(e=>{const n=rxCount(V,e.dataset.r),up=REACT.filter(q=>q[3]).reduce((a,q)=>a+(n[q[0]]||0),0),dn=REACT.filter(q=>!q[3]).reduce((a,q)=>a+(n[q[0]]||0),0);if(!up&&!dn)return;const top=REACT.filter(q=>n[q[0]]).sort((a,b)=>n[b[0]]-n[a[0]]).slice(0,3).map(q=>q[1]).join('');e.innerHTML=`<span aria-hidden="true">${top}</span> <b class="up">${up} liked</b>${dn?` · <b class="dn">${dn} didn’t</b>`:''}`;e.title=REACT.filter(q=>n[q[0]]).map(q=>`${q[2]}: ${n[q[0]]}`).join(', ')})).catch(()=>{});
 const save=async(msg,f)=>{try{await commit(msg,d=>{d.story=d.story||{title:'',parts:[]};f(d.story)});cache=null;toast('Saved');storyShelf()}catch(e){toast('That could not be saved: '+e.message)}};
 $('.sym').onclick=e=>{const t=e.target,d=t.dataset;if(d.dd)ask(t,'Throw it away?',()=>{drafts.drop(d.dd);storyShelf()});if(!own)return;const inP=(s,id)=>s.parts.find(p=>(p.chapters||[]).some(q=>q.id===id));
  if(d.cu)save('Story: move a chapter',s=>{const p=inP(s,d.cu),i=p.chapters.findIndex(q=>q.id===d.cu);if(i>0){[p.chapters[i-1],p.chapters[i]]=[p.chapters[i],p.chapters[i-1]];p.chapters.forEach((q,k)=>q.no=k+1)}});
  if(d.ch)save('Story: show or hide a chapter',s=>{const q=inP(s,d.ch).chapters.find(q=>q.id===d.ch);if(q.hidden)delete q.hidden;else q.hidden=true});
  if(d.cd)ask(t,'Delete it for good?',async()=>{try{await commit('Story: withdraw a chapter',(D_,F)=>{const p=D_.story.parts.find(p=>(p.chapters||[]).some(q=>q.id===d.cd)),i=p.chapters.findIndex(q=>q.id===d.cd);if(p.chapters[i].file)F[p.chapters[i].file]=null;for(const q of Object.values(p.chapters[i].sounds||{}))F[q]=null;p.chapters.splice(i,1);p.chapters.forEach((q,k)=>q.no=k+1)});cache=null;toast('Withdrawn');storyShelf()}catch(x){toast('That could not be saved: '+x.message)}});
  if(d.pu)save('Story: move a part',s=>{const i=s.parts.findIndex(p=>p.id===d.pu);if(i>0)[s.parts[i-1],s.parts[i]]=[s.parts[i],s.parts[i-1]]});
  if(d.pe)storyPart(S.parts.find(p=>p.id===d.pe),v=>save('Story: change a part',s=>{const p=s.parts.find(p=>p.id===d.pe);if(v===null){if((p.chapters||[]).length)return;s.parts=s.parts.filter(q=>q!==p)}else Object.assign(p,v)}))};
 if($('#sgt'))$('#sgt').onclick=()=>storyPart({title:S.title,jp:S.jp,line:S.line,face:S.face,saga:true},v=>save('Story: name it',s=>Object.assign(s,{title:v.title,jp:v.jp,line:v.line,face:v.face})))}
/* a picture of a face, whoever it is */
async function faceOn(c,x){const g=c.getContext('2d'),w=c.width;g.fillStyle=x.look.g1;g.fillRect(0,0,w,w);try{if(x.art)await drawPic(g,x,'say',0,0,w,w,{bleed:999});else{const im=await liveImg(figOf(x));const k=w*1.5/(im.naturalHeight||560)*1;g.drawImage(im,(w-(im.naturalWidth||400)*k)/2,w*.08,(im.naturalWidth||400)*k,(im.naturalHeight||560)*k)}}catch{}}
/* naming a part, or the whole thing */
function storyPart(p,on){const o=document.createElement('div');o.className='keyp';const f=(k,l,v,ph='')=>`<label class="fld"><span>${l}</span><input name="${k}" value="${esc(v||'')}" placeholder="${ph}" autocomplete="off"></label>`;o.innerHTML=`<div class="keyc stp"><h2>${p.saga?'The story':p.id?'This part':'A new part'}</h2><form>${f('title','Title',p.title)}${f('jp','In Japanese (optional)',p.jp)}${f('line','One line under it (optional)',p.line)}<label class="fld"><span>Lettering</span><select name="face">${Object.entries(LABEL.face).map(([v,t])=>`<option value="${v}" ${(p.face||'slab')===v?'selected':''}>${t}</option>`).join('')}</select></label>${p.saga?'':`<div class="stc">${['Ground','Second','Lettering'].map((t,i)=>`<label><input type="color" name="c${i}" value="${esc((p.c||['#2a0f4a','#8a1f5c','#ffc21a'])[i])}"><span>${t}</span></label>`).join('')}</div>`}<div class="stb"><button class="slab big">Save</button><button type="button" class="slab plain" data-x>Cancel</button>${p.id&&!(p.chapters||[]).length?'<button type="button" class="slab plain" data-rm>Delete this part</button>':''}</div></form></div>`;document.body.append(o);const shut=()=>o.remove();o.onclick=e=>{if(e.target===o||e.target.dataset.x!==undefined)shut();if(e.target.dataset.rm!==undefined){shut();on(null)}};$('form',o).onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));if(!d.title.trim())return;shut();on({title:d.title.trim(),jp:d.jp.trim(),line:d.line.trim(),face:d.face,...(p.saga?{}:{c:[d.c0,d.c1,d.c2]})})};$('input',o).focus()}
/* ---------- sending a chapter to the owner, sealed ---------- */
async function sealLetter(box,obj){const pub=await crypto.subtle.importKey('spki',un64(box.pub),{name:'RSA-OAEP',hash:'SHA-256'},false,['encrypt']),raw=crypto.getRandomValues(new Uint8Array(32)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt']),js=new TextEncoder().encode(JSON.stringify(obj)),pt=new Uint8Array(4+js.length);new DataView(pt.buffer).setUint32(0,js.length);pt.set(js,4);return[b64(await crypto.subtle.encrypt({name:'RSA-OAEP'},pub,raw)),b64(iv),b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,pt))].join('.')}
async function sendChapter(d,name,contact,note,say){const box=await mailbox();if(!box?.pub)throw new Error('the archive has no mailbox yet');const env=await sealLetter(box,{kind:'chapter',name,contact,note,text:'',chapter:{title:d.title,jp:d.jp,by:d.by||name,text:d.text,mode:d.mode}}),id=Array.from(crypto.getRandomValues(new Uint8Array(7)),q=>(q%36).toString(36)).join('')+Date.now().toString(36),N=Math.ceil(env.length/3600);if(N>390)throw new Error('it is too long to send in one piece. Split it in two');for(let i=0;i<N;i++)for(let t=0;;t++){try{await postLine(POST.mail,`m1 ${id} ${i}/${N} ${env.slice(i*3600,(i+1)*3600)}`);say((i+1)/N);break}catch(e){if(t>5)throw e;await new Promise(r=>setTimeout(r,/429|Too many/.test(e.message)?6000:1500*(t+1)))}}}
