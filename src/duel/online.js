/* ---------- fighting another person, online: a room for two, by four letters. Both screens run the same fight from the same seed;
   only hands travel. Each screen guesses the other's hands (the last ones it heard) and, when the real ones arrive different, goes back to the
   last step both were known and plays forward again (DuelNet.copy). Only that known fight may end the match. ---------- */
const OL={ws:null,code:'',you:-1,room:null,g:null,rtt:150,ping:0,want:'',why:''};
globalThis.DuelOL=OL;/* for tests from outside */
const OL_LETTERS='ABCDEFGHJKLMNPQRSTUVWXYZ',OL_MAX=24;
const olSend=m=>{if(OL.ws&&OL.ws.readyState===1)OL.ws.send(JSON.stringify(m))};
const olPlayable=()=>able().map(s=>pair(s.id)).filter(canPlay);
const olPair=q=>{const[s,u]=String(q||'').split('~');return pair(s,u)};
const olName=q=>{const p=olPair(q);return p?p.s.name:'?'};
/* leaving the room's pages closes the room */
addEventListener('hashchange',()=>{if(OL.ws&&!location.hash.toUpperCase().startsWith('#DUEL/ONLINE/'+OL.code))olClose()});
function olClose(){olRtcDrop();const w=OL.ws;OL.ws=null;OL.room=null;OL.g=null;clearInterval(OL.ping);if(w)try{w.close(1000)}catch{}}
/* ---------- the front door ---------- */
function onlineHome(){olClose();document.title='Fight someone · Stand Archive';
 app.innerHTML=`<div class="ol"><div class="ol-top"><a class="slab back" href="#duel">Stand Duel</a></div>
 <h1>Fight someone</h1><p class="ol-lead">You play one Stand, another person plays the other, each on their own screen.</p>
 <div class="ol-door"><button type="button" class="slab big" id="olnew">Make a room</button><form id="oljoin"><label for="olcode">Have a code?</label><input id="olcode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD"><button class="slab plain">Join</button></form></div>
 ${olGuide()}<section class="ol-board"><h2>How each Stand does</h2><p class="ol-small">Fights between people only, counted here and nowhere else (not in Records or Seasons). The same Stand on both sides is not counted.</p><div id="olboard">Loading…</div></section>
 <p class="ol-small">Rather practise first? Pick two Stands on the <a href="#duel">duel page</a> and press <b>Play it yourself</b>.</p></div>`;
 $('#olnew').onclick=()=>{const b=crypto.getRandomValues(new Uint8Array(4));Snd.syn.btn();location.hash='duel/online/'+[...b].map(v=>OL_LETTERS[v%OL_LETTERS.length]).join('')};
 $('#oljoin').onsubmit=e=>{e.preventDefault();const c=$('#olcode').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length===4)location.hash='duel/online/'+c;else toast('A room code is four letters')};
 olBoard()}
const olGuide=()=>`<details class="ol-guide" open><summary>How it works</summary><ol>
 <li>Make a room and send the link (or the four letters) to someone.</li><li>Each of you picks a Stand. Legends are not playable. Then both press <b>Ready</b>.</li>
 <li>Controls are the same as in practice: keys and mouse, or two thumbs on a phone held sideways. <b>H</b> shows them during the fight.</li>
 <li>No pausing. Leaving in the middle of a fight counts as a loss.</li></ol></details>`;
async function olBoard(){const e=$('#olboard');if(!e)return;try{const r=await fetch('/api/board');if(!r.ok)throw 0;const{rows}=await r.json();if(!$('#olboard'))return;
  const L=rows.map(q=>({...q,p:olPair(q.stand)})).filter(q=>q.p);
  e.innerHTML=L.length?`<table><thead><tr><th>Stand</th><th>Fights</th><th>Won</th></tr></thead><tbody>${L.map(q=>`<tr><td>${esc(q.p.s.name)}</td><td>${q.games}</td><td>${Math.round(100*q.wins/q.games)}%</td></tr>`).join('')}</tbody></table>`:'<p class="ol-small">No fights between people yet.</p>'}
 catch{e.innerHTML='<p class="ol-small">The board could not be reached.</p>'}}
/* ---------- the room ---------- */
function onlineRoom(code){document.title=`Room ${code} · Stand Archive`;OL.want=OL.want||localStorage.getItem('ol-pick')||'';
 if(OL.ws&&OL.code===code&&OL.ws.readyState<=1){olRoomView();return}
 olClose();OL.code=code;OL.why='';olRoomView();
 let ws;try{ws=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/api/room/'+code)}catch{OL.why='The room could not be reached.';return olRoomView()}OL.ws=ws;
 ws.onopen=()=>{olSend({t:'hi',v:typeof DUEL_V==='string'?DUEL_V:''});if(OL.want&&canPlay(olPair(OL.want)))olSend({t:'pick',s:OL.want});OL.ping=setInterval(()=>olHands({t:'ping',at:performance.now()}),1000)};
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(ws===OL.ws)olOn(m)};
 ws.onclose=e=>{if(ws!==OL.ws)return;OL.ws=null;clearInterval(OL.ping);const g=OL.g;
  if(g&&g.net&&!g.net.off&&!g.dead)return olBroken(g,'The connection dropped','This fight is lost: leaving mid-fight counts as a loss, even by accident.');
  if(!OL.why)OL.why=e.code===4000?'This room already has two people in it.':e.code===4001?'Your page is older than the other person’s. Reload it, then join again.':'The room closed.';if(!G)olRoomView()}}
function olOn(m){const g=OL.g;switch(m.t){
 case'room':OL.room=m;OL.you=m.you;{const it=m.seats[1-m.you];if(it&&it.here)olRtc();else olRtcDrop()}if(g&&!g.dead&&g.phase!=='end')return;if(g&&!g.dead&&g.phase==='end')return olEndState(g);return olRoomView();
 case'go':return olGo(m);
 case'in':if(g&&g.net&&!g.dead)olIn(g,m);else if(OL.pend)OL.pend.push(m);return;
 case'ping':return olHands({t:'pong',at:m.at,d:m.d});
 case'pong':{const r=performance.now()-m.at;if(r>=0&&r<5000&&!!m.d===!!OL.dc){OL.rtt=OL.rtt0?r:OL.rtt*.8+r*.2;OL.rtt0=false;olPing()}return}
 case'rtc':return olRtcMsg(m);
 case'gone':if(g&&g.net&&!g.net.off&&!g.dead)olBroken(g,'They left','The fight ends here and counts as your win.');return}}
function olRoomView(){if(G&&!G.dead)stop();const r=OL.room,me=r?r.seats[OL.you]:null,it=r?r.seats[1-OL.you]:null,L=olPlayable(),url=location.href.split('#')[0]+'#duel/online/'+OL.code;
 app.innerHTML=`<div class="ol"><div class="ol-top"><a class="slab back" href="#duel/online">Leave the room</a></div>
 <h1>Room <b class="ol-code">${esc(OL.code)}</b></h1>
 ${OL.why?`<p class="ol-why">${esc(OL.why)}</p><p><a class="slab" href="#duel/online/${OL.code}" id="olagain">Try again</a></p>`:!r?'<p class="ol-small">Opening the room…</p>':`
 <div class="ol-share"><span>Send this to the other person:</span><input readonly value="${esc(url)}" aria-label="Room link"><button type="button" class="slab plain" id="olcopy">Copy</button></div>
 <div class="ol-seats">${[['You',me],[it&&it.here?'Them':'Waiting for someone to join…',it]].map(([w,s],k)=>`<div class="ol-seat${s&&s.ready?' ready':''}${s&&s.here?'':' empty'}"><span>${w}</span><b>${s&&s.pick?esc(olName(s.pick)):s&&s.here?'Choosing…':'—'}</b><i>${s&&s.ready?'Ready':''}</i>${k&&s&&s.here?'<small class="ol-ping"></small>':''}</div>`).join('<em>vs</em>')}</div>
 <h2>Your Stand</h2><div class="ol-picks">${L.map(p=>`<button type="button" class="ol-pick${me&&me.pick===pid(p)?' on':''}" data-p="${esc(pid(p))}"><b>${esc(p.s.name)}</b><span>${esc(p.u.name)}</span></button>`).join('')}</div>
 <p class="ol-go"><button type="button" class="slab big" id="olready" ${me&&me.pick?'':'disabled'}>${me&&me.ready?'Not ready':'Ready'}</button><span class="ol-small">${!me||!me.pick?'Pick a Stand first.':me.ready?it&&it.ready?'Starting…':'Waiting for them to be ready.':it&&it.ready?'They are ready.':''}</span></p>
 ${olGuide()}`}</div>`;
 $('#olcopy')&&($('#olcopy').onclick=()=>{navigator.clipboard?.writeText(url).then(()=>toast('Link copied'),()=>{$('.ol-share input').select()})});
 $$('.ol-pick').forEach(b=>b.onclick=()=>{OL.want=b.dataset.p;try{localStorage.setItem('ol-pick',OL.want)}catch{}Snd.syn.btn();olSend({t:'pick',s:OL.want})});
 olPing();$('#olready')&&($('#olready').onclick=()=>{Snd.syn.btn();olSend({t:'ready',on:!(me&&me.ready)})});
 $('#olagain')&&($('#olagain').onclick=e=>{e.preventDefault();olClose();onlineRoom(OL.code)})}
/* ---------- the fight ---------- */
function olGo(m){const a=olPair(m.picks[0]),b=olPair(m.picks[1]);if(!a||!b||!canPlay(a)||!canPlay(b)){OL.why='The other person picked a Stand this page does not know. Reload and try again.';olClose();return olRoomView()}
 OL.g=null;OL.pend=[];const L=D.open().slice().sort(),place=L[m.seed%L.length],tape={0:[],1:[]};document.title=`${a.s.name} vs ${b.s.name} · Room ${OL.code}`;
 fight({a,b,place,seed:m.seed,play:true,me:m.you,net:{delay:m.delay,round:m.round},extra:{ctl:[0,1],tape}})}
/* called by the fight once it exists: the first steps of both tapes are empty hands, so both screens start alike */
function olArm(g,net){const P=DuelPilot,T=g.play.tape,d=net.delay|0;for(const i of[0,1])for(let t=0;t<=d;t++)P.put(T,i,t,P.blank(g.S.F[i]));
 g.net={delay:d,C:DuelNet.copy(g.S),rk:d,rt:d,pred:T[1-g.play.i][d],miss:false,off:false,mine:{},theirs:{},out:[],sum:null,set:false,their:false,stall:0,odd:false};OL.g=g;g.root.classList.add('net');/* what came while the pictures loaded */for(const m of OL.pend||[])olIn(g,m);OL.pend=null}
const olSame=(a,b)=>a&&b&&a.mx===b.mx&&a.my===b.my&&a.ax===b.ax&&a.ay===b.ay&&a.b===b.b&&a.sel===b.sel;
/* the other side's hands arriving: in order, each step once */
function olIn(g,m){const N=g.net,o=1-g.play.i,T=g.play.tape;if(m.set)N.their=true;N.fut=N.fut||{};
 /* the direct line and the server can overtake each other: anything early waits for its turn */
 const L=[];for(const q of m.l||[])if(q[0]>N.rk)N.fut[q[0]]=q;while(N.fut[N.rk+1+L.length])L.push(N.fut[N.rk+1+L.length]);for(const q of L)N.fut[q[0]]=undefined;
 for(const q of L){const[t,mx,my,ax,ay,b,sel]=q;if(t!==N.rk+1)continue;const h=DuelPilot.put(T,o,t,{mx:mx/127,my:my/127,ax:ax/32,ay:ay/32,b,sel});N.rk=N.rt=t;if(t<=g.S.t&&!olSame(h,N.pred))N.miss=true}
 if(m.s){N.theirs[m.s[0]]=m.s[1];olCheck(g,m.s[0])}}
function olCheck(g,t){const N=g.net;if(N.mine[t]!==undefined&&N.theirs[t]!==undefined&&N.mine[t]!==N.theirs[t]&&!N.odd){N.odd=true;olSend({t:'end',win:-1,odd:true});olBroken(g,'The two screens stopped agreeing','Something made the two fights differ, so this one cannot count. Try a rematch; if it keeps happening, reload both pages.')}}
function olFlush(g,all){const N=g.net;if(!N.out.length&&!N.sum&&N.set)return;if(!all&&N.out.length<2&&!N.sum&&N.set)return;olHands({t:'in',l:N.out,...(N.sum?{s:N.sum}:{}),...(N.set?{}:{set:1})});N.set=true;N.out=[];N.sum=null}
/* one step of the screen's fight (instead of advance) */
function olAdvance(g){const N=g.net,P=DuelPilot,me=g.play.i,T=g.play.tape;
 if(N.odd)return;
 if(N.off){mark(g);D.step(g.S);sample(g);for(const e of g.S.ev){note(g,e);reseat(g,e);happen(g,e)}return}
 /* both screens begin together */
 if(!N.set)olFlush(g,true);if(!N.their){olWaitShow(g,++N.stall);return}
 const t=g.S.t+1;if(t-N.rk>OL_MAX){olWaitShow(g,++N.stall);g.acc=0;return}if(N.stall){N.stall=0;olWaitShow(g,0)}
 /* my hands, for a few steps from now */
 const h=P.put(T,me,t+N.delay,padRead(g));N.out.push([t+N.delay,Math.round(h.mx*127),Math.round(h.my*127),Math.round(h.ax*32),Math.round(h.ay*32),h.b,h.sel]);
 /* what is now certain moves forward; a wrong guess sends the screen back to it */
 const known=Math.min(N.rk,g.S.t);
 if(known>N.C.t&&!N.C.over){const c=DuelNet.copy(N.C);while(c.t<known&&!c.over){D.step(c);if(c.t%60===0){N.mine[c.t]=DuelNet.sum(c);N.sum=[c.t,N.mine[c.t]];olCheck(g,c.t)}}N.C=c;
  if(N.miss){N.miss=false;const S=DuelNet.copy(c);while(S.t<g.S.t&&!S.over)D.step(S);g.S=S}}
 /* the known fight is over: that is the result, on both screens */
 if(N.C.over){N.off=true;g.S=N.C;g.speed=1;olFlush(g,true);olSend({t:'end',win:N.C.over.win});if(N.C.over.by==='time')finish(g);return}
 mark(g);D.step(g.S);sample(g);for(const e of g.S.ev){note(g,e);reseat(g,e);if(e.e!=='after'&&e.e!=='time')happen(g,e)}
 N.pred=T[1-me][N.rk];olFlush(g);
 /* the screen that runs ahead slows a little, so neither waits */
 const lat=OL.rtt/2/16.67,adv=g.S.t-(N.rt-N.delay+lat);g.speed=adv>8?.82:adv>2?.93:1}
function olWaitShow(g,n){let e=$('.ol-wait',g.root);if(n<30){if(e)e.hidden=true;return}if(!e){e=document.createElement('div');e.className='ol-wait';g.root.append(e)}e.hidden=false;
 const long=n>900;if(e.dataset.long!==String(long)){e.dataset.long=String(long);e.innerHTML=`<b>Waiting for the other side…</b>${long?`<span>Nothing has come for a while.</span><button type="button" class="slab plain" data-ol="quit">Leave without a result</button>`:''}`}}
/* the fight cannot go on: say why, and offer the room */
function olBroken(g,title,why){const N=g.net;if(N)N.off=N.odd=true;g.phase='end';cancelAnimationFrame(g.raf);let e=$('.ol-over',g.root);if(!e){e=document.createElement('div');e.className='ol-over';g.root.append(e)}
 e.innerHTML=`<h2>${esc(title)}</h2><p>${esc(why)}</p><p>${OL.ws?'<button type="button" class="slab big" data-ol="room">Back to the room</button>':''}<a class="slab plain" href="#duel/online">Leave</a></p>`}
/* the end screen's buttons, for a fight between people */
function olEnd(g){setTimeout(()=>olEndState(g));return`<button type="button" class="slab big" data-ol="again" id="olre">Rematch</button><button type="button" class="slab plain" data-ol="room">Change Stand</button><a class="slab plain" href="#duel/online">Leave the room</a><span class="ol-re"></span>`}
function olEndState(g){const r=OL.room,e=$('.ol-re');if(!e||!r)return;const me=r.seats[OL.you],it=r.seats[1-OL.you];
 e.textContent=!it||!it.here?'They left the room.':me&&me.ready?(it.ready?'Starting…':'Waiting for them.'):it.ready?'They want a rematch.':'';const b=$('#olre');if(b){b.textContent=me&&me.ready?'Not yet':'Rematch';b.disabled=!it||!it.here}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ol]');if(!b)return;const k=b.dataset.ol,g=OL.g,r=OL.room,me=r&&r.seats[OL.you];
 if(k==='again')olSend({t:'ready',on:!(me&&me.ready)});
 else if(k==='room'){if(G&&!G.dead)stop();olRoomView()}
 else if(k==='quit'){olSend({t:'end',win:-1,odd:true});if(g)olBroken(g,'Left without a result','The other side stopped answering, so this fight does not count.')}});
/* leaving with the button mid-fight is a loss: ask first */
document.addEventListener('click',e=>{const a=e.target.closest?.('.vs.net .vs-ctl [data-c=leave]');if(!a)return;const g=OL.g;if(g&&g.net&&!g.net.off&&g.phase==='fight'&&!confirm('Leaving now counts as a loss. Leave?')){e.preventDefault();e.stopImmediatePropagation()}},true);
/* ---------- a direct line between the two browsers, when the networks allow it (same Wi-Fi nearly always does). The room introduces them;
   hands and pings then go straight across. If it never opens, or drops, everything simply keeps going through the room ---------- */
function olHands(m){const d=OL.dc;if(d&&d.readyState==='open'){try{d.send(JSON.stringify({...m,...(m.t==='ping'?{d:1}:{})}));return}catch{}}olSend(m)}
function olRtc(){if(OL.pc||typeof RTCPeerConnection!=='function'||!OL.ws)return;let pc;try{pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]})}catch{return}OL.pc=pc;OL.ice=[];
 pc.onicecandidate=e=>{if(e.candidate)olSend({t:'rtc',c:e.candidate.toJSON()})};
 pc.onconnectionstatechange=()=>{if(OL.pc===pc&&/failed|closed/.test(pc.connectionState))olRtcDrop()};
 pc.ondatachannel=e=>olDc(e.channel);
 if(OL.you===0){olDc(pc.createDataChannel('hands'));pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>olSend({t:'rtc',d:pc.localDescription.toJSON()})).catch(()=>{})}}
function olDc(dc){dc.onopen=()=>{if(OL.pc){OL.dc=dc;OL.rtt0=true;olPing()}};dc.onclose=()=>{if(OL.dc===dc){OL.dc=null;OL.rtt0=true;olPing()}};
 dc.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(m.t==='in'||m.t==='ping'||m.t==='pong')olOn(m)}}
async function olRtcMsg(m){if(!OL.pc)olRtc();const pc=OL.pc;if(!pc)return;
 try{if(m.d){await pc.setRemoteDescription(m.d);for(const c of OL.ice.splice(0))await pc.addIceCandidate(c).catch(()=>{});if(m.d.type==='offer'){await pc.setLocalDescription(await pc.createAnswer());olSend({t:'rtc',d:pc.localDescription.toJSON()})}}
  else if(m.c){if(pc.remoteDescription)await pc.addIceCandidate(m.c);else OL.ice.push(m.c)}}catch{}}
function olRtcDrop(){const pc=OL.pc;OL.pc=null;if(OL.dc){OL.dc=null;OL.rtt0=true}if(pc)try{pc.close()}catch{}olPing()}
/* the ping, wherever the room or the fight shows it */
function olPing(){const ms=Math.round(OL.rtt),how=OL.dc?'Direct':'Via server',c=ms<80?'ok':ms<160?'meh':'bad',txt=`${how} · ${ms} ms`;
 for(const e of $$('.ol-ping')){e.textContent=txt;e.dataset.q=c;e.title=OL.dc?'Your browsers are connected to each other directly':'Going through the archive’s server'}
 const g=OL.g;if(g&&g.net&&!g.dead&&g.root){let e=$('.ol-pingf',g.root);if(!e){e=document.createElement('div');e.className='ol-ping ol-pingf';g.root.append(e)}e.textContent=txt;e.dataset.q=c}}
