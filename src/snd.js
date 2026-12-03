/* ===== SOUND: music, voice clips from sounds/, and everything else synthesised on the spot ===== */
/* ---------- sound ---------- */
const Snd=(()=>{
  const LS='stand-audio',set={m:.5,s:.85,mute:false};
  try{const o=JSON.parse(localStorage.getItem(LS));if(o)for(const k of['m','s'])if(o[k]>=0&&o[k]<=1)set[k]=+o[k];if(o)set.mute=!!o.mute}catch(e){}
  let ac,master,bus,vbus,mus,musF,duckG,noise,voiceSrc,voiceGain,frozen=false;const buf={},load={},last={};
  const ALL='punch1 punch2 punch3 summon summon2 skip muda dojyan menace menace2 hand aura ora hamon tresumev freeze chimimi tstop tresume bomb kaboom yare dora emerald starp nice yes yesiam approach omg wry kira kq dio arri sticky speedwagon pizza btd erase tstopv ger rero pillar piano oras'.split(' ');
  async function bytes(n){
    const b=window.SND&&window.SND[n];
    if(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer}
    if(/^(https?:|data:|blob:)/.test(n)){const r=await fetch(n);if(!r.ok)throw new Error(n);return r.arrayBuffer()}
    /* from beside the page, else from the archive itself; a bad line gets more than one chance */
    for(let k=0;;k++){try{if(location.protocol==='file:'||k%2)throw 0;const r=await fetch('sounds/'+n+'.mp3',{cache:k?'reload':'default'});if(!r.ok)throw 0;return await r.arrayBuffer()}catch(e){try{const r=await fetch(RAW.replace(/data\/$/,'')+'sounds/'+n+'.mp3');if(!r.ok)throw 0;return await r.arrayBuffer()}catch(_){if(k>3)throw new Error(n);await new Promise(f=>setTimeout(f,500*(k+1)*(k+1)))}}}}
  /* what could not be had now is asked for again next time */
  const get=n=>load[n]||(load[n]=bytes(n).then(b=>ac.decodeAudioData(b)).then(b=>buf[n]=b).catch(()=>{delete load[n];return null}));
  /* built early and silent; only the first touch may start it */
  function init(){
    if(ac)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    ac=new A();master=ac.createDynamicsCompressor();master.threshold.value=-10;master.ratio.value=5;master.connect(ac.destination);
    const g=v=>{const n=ac.createGain();n.gain.value=v;return n};
    bus=g(0);vbus=g(0);mus=g(0);duckG=g(1);musF=ac.createBiquadFilter();musF.type='lowpass';musF.frequency.value=19000;
    bus.connect(master);vbus.connect(master);musF.connect(duckG);duckG.connect(mus);mus.connect(master);
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    levels(true);mood(moodNow);
    const q=[...ALL];for(let k=0;k<3;k++)(async()=>{while(q.length)await get(q.shift())})()}
  let begun=false;
  function unlock(){if(FRAMING)return;init();if(!ac)return;if(ac.state!=='running'&&!document.hidden)ac.resume();if(!begun){begun=true;music()}else if(cur&&cur.el.paused)roll()}
  /* seven record players, so one piece can come in while another goes out. `tail`: how long before its end a piece starts over, under itself */
  const TR={site:['soundtrack',4.5],menu:['duelmenu',3.4],fight:['duelfight',2.6],end:['duelend',5],kira:['duelkira',1.2],kirakill:['duelkirakill',3]},deck=[];
  /* whole pieces, kept, so nothing has to arrive while it plays */
  const whole={},KIND={ogg:'audio/ogg',opus:'audio/ogg',m4a:'audio/mp4',wav:'audio/wav',flac:'audio/flac',aac:'audio/aac'};const track=name=>whole[name]||(whole[name]=bytes(TR[name][2]||TR[name][0]).then(b=>whole[name].url=URL.createObjectURL(new Blob([b],{type:KIND[String(TR[name][2]||'').split('.').pop().split('?')[0]]||'audio/mpeg'}))).catch(()=>{delete whole[name];return''}));
  let cur=null,want='site',wantO={};
  function music(){
    const hush='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
    for(let i=0;i<7;i++){const el=new Audio(),g=ac.createGain();el.preservesPitch=false;g.gain.value=0;ac.createMediaElementSource(el).connect(g);g.connect(musF);const d={el,g,name:'',n:0};deck.push(d);
      /* phones only let a player start later if it was first touched now */
      el.src=hush;const p=el.play();p&&p.then(()=>{if(!d.name)el.pause()}).catch(()=>{});
      el.ontimeupdate=()=>{if(d!==cur||!el.duration||frozen||dragging)return;if(el.currentTime>el.duration-TR[d.name][1])start(d.name,{top:true,in:.5,out:1.2})};
      el.onended=()=>{if(d===cur)start(d.name,{top:true,in:.1,out:.1})}}
    start(want,wantO)}
  const busyDeck=d=>d===cur||d.n>ac.currentTime;
  function load_(d,name){if(d.name===name&&d.el.src)return;const f=TR[name][2]||TR[name][0],el=d.el;d.name=name;el.playbackRate=1;el.preload='auto';el.crossOrigin=/^https/.test(f)?'anonymous':null;if(whole[name]&&whole[name].url){el.onerror=null;el.src=whole[name].url;return}
    const blob=()=>bytes(f).then(b=>{if(d.name!==name)return;el.onerror=null;el.src=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));if(d===cur)roll()}).catch(()=>{});
    if(location.protocol==='file:'||window.SND)return blob();let t=0;const bad=()=>{clearTimeout(t);el.onerror=el.onstalled=null;if(d.name===name&&el.readyState<3)blob()};el.onerror=bad;el.onstalled=()=>{clearTimeout(t);t=setTimeout(bad,5000)};el.src=/^(https?:|blob:|data)/.test(f)?f:'sounds/'+f+'.mp3'}
  const free=name=>deck.find(d=>!busyDeck(d)&&d.name===name)||deck.find(d=>!busyDeck(d)&&!d.name)||deck.filter(d=>d!==cur).sort((a,b)=>a.n-b.n)[0];
  /* have the next piece waiting with the needle down */
  function prepare(name){if(!begun||!ac||cur&&cur.name===name||deck.some(d=>d.name===name))return;track(name).then(()=>{if(!deck.some(d=>d.name===name))load_(free(name),name)})}
  function start(name,o={}){
    const d=free(name),old=cur,g=d.g.gain;load_(d,name);d.n=0;d.el.playbackRate=1;if(o.top&&d.el.currentTime>.05)try{d.el.currentTime=0}catch(e){}
    cur=d;let gone=false;
    /* the old piece only goes once the new one is really sounding, so a slow connection leaves no hole */
    const swap=()=>{if(gone)return;gone=true;d.el.removeEventListener('playing',swap);const t=ac.currentTime;if(d===cur){g.cancelScheduledValues(t);g.setTargetAtTime(1,t,o.in??.22)}
      if(old&&old!==cur){const k=o.out??.26;old.g.gain.cancelScheduledValues(t);old.g.gain.setTargetAtTime(0,t,k);old.n=t+k*5;setTimeout(()=>{if(old!==cur&&ac.currentTime>=old.n-.1){old.el.pause();old.g.gain.cancelScheduledValues(ac.currentTime);old.g.gain.value=0}},k*5200)}};
    if(old){old.n=ac.currentTime+9;d.el.addEventListener('playing',swap);setTimeout(swap,set.mute||!set.m?0:3500)}else swap();
    roll()}
  /* which piece belongs to where you are. soft: keep whatever already plays, unless it is the site's */
  function scene(name,o={}){if(!begun||!ac){want=name;wantO={};return}if(o.soft&&cur&&cur.name!=='site')return;want=name;undrag();if(cur&&cur.name===name&&!o.top)return;start(name,o)}
  function roll(){if(!cur||frozen)return;const no=set.mute||!set.m||document.hidden;for(const d of deck){if(no){if(d.name)d.el.pause()}else if(d===cur||d.n>ac.currentTime){const p=d.el.play();p&&p.catch(()=>{})}}}
  /* the record slows under the last blow */
  let dragging=0;function undrag(){if(!dragging)return;cancelAnimationFrame(dragging);dragging=0}
  function drag(to,ms){const d=cur;if(!d)return;undrag();const t0=performance.now(),from=d.el.playbackRate||1;(function f(){const k=Math.min(1,(performance.now()-t0)/ms);try{d.el.playbackRate=from+(to-from)*k*(2-k)}catch(e){}dragging=k<1?requestAnimationFrame(f):0})()}
  function levels(slow){if(!ac)return;const t=ac.currentTime,k=slow?1.1:.08;
    bus.gain.setTargetAtTime(set.mute?0:set.s,t,.03);vbus.gain.setTargetAtTime(set.mute?0:set.s*1.05,t,.03);
    mus.gain.setTargetAtTime(set.mute?0:set.m*set.m*.75,t,k);roll()}
  let moodNow='full';
  /* writing screens muffle the music so it sits behind your thoughts */
  function mood(m,k=1){moodNow=m;if(!ac)return;const t=ac.currentTime,[f,g]={full:[19000,1],read:[9000,.8],write:[1100,.75],weak:[620,.8],tense:[520,.55],ko:[420,.5]}[m];
    musF.frequency.cancelScheduledValues(t);musF.frequency.setTargetAtTime(f,t,.5*k);duckG.gain.cancelScheduledValues(t);duckG.gain.setTargetAtTime(g,t,.4*k);duckG.base=g;if(cur&&!frozen&&!spinning&&m!=='ko'){const to=m==='weak'?.94:1;if(Math.abs(cur.el.playbackRate-to)>.001)drag(to,k>.5?700:200)}}
  function duck(to,secs){if(!ac)return;const t=ac.currentTime,b=duckG.base||1;duckG.gain.cancelScheduledValues(t);duckG.gain.setTargetAtTime(b*to,t,.06);duckG.gain.setTargetAtTime(b,t+secs,.45)}
  const ok=(n,ms)=>{const t=performance.now();if(t-(last[n]||-1e9)<ms)return false;last[n]=t;return true};
  async function play(n,o={}){
    if(!ac||!begun||set.mute||!set.s||!ok(n,o.gap??70))return;
    const asked=performance.now();let b=buf[n]||await get(n);if(!b||performance.now()-asked>(o.late||500))return;
    const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=o.rate||1;g.gain.value=o.g??1;s.connect(g);g.connect(o.voice?vbus:bus);
    if(o.voice){if(voiceSrc){voiceGain.gain.setTargetAtTime(0,ac.currentTime,.03);const v=voiceSrc;setTimeout(()=>{try{v.stop()}catch(e){}},150)}voiceSrc=s;voiceGain=g;s.onended=()=>{if(voiceSrc===s)voiceSrc=null}}
    if(o.duck!==0&&(o.voice||o.duck))duck(o.duck||.4,b.duration*.9);
    s.start();return b.duration}
  const hushVoice=()=>{if(!voiceSrc)return;const v=voiceSrc;voiceSrc=null;voiceGain.gain.setTargetAtTime(0,ac.currentTime,.05);setTimeout(()=>{try{v.stop()}catch(e){}},260)};
  const voice=(n,o={})=>play(n,{voice:true,late:1500,gap:400,...o});
  function tone(type,f0,f1,dur,g,at=0,pan=0){const t=ac.currentTime+at,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.004);a.gain.exponentialRampToValueAtTime(.0006,t+dur);o.connect(a);out(a,pan);o.start(t);o.stop(t+dur+.02)}
  function hiss(type,f0,f1,q,dur,g,at=0,pan=0,att=.005){const t=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+att);a.gain.exponentialRampToValueAtTime(.0006,t+dur);s.connect(f);f.connect(a);out(a,pan);s.start(t,Math.random()*.8);s.stop(t+dur+.02)}
  function out(a,pan){if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));a.connect(p);p.connect(bus)}else a.connect(bus)}
  const SCALE=[0,3,5,7,10],note=i=>220*Math.pow(2,(SCALE[i%5]+12*(i/5|0))/12);
  const raw={
    hover:i=>{tone('triangle',note(5+i),note(5+i)*1.02,.09,.07,0,(i-1.5)*.2);hiss('highpass',5000,7000,.5,.025,.04)},
    btn:()=>{tone('square',180,240,.05,.03);hiss('highpass',4200,7000,.5,.03,.05)},
    blip:i=>{tone('sine',note(i%15+3),note(i%15+3),.22,.09,0,(i-11)/14);tone('sine',note(i%15+3)*3,note(i%15+3)*3,.07,.025)},
    slash:()=>{hiss('bandpass',1200,7500,1.2,.2,.32,0,.3);tone('sawtooth',1400,180,.13,.05)},
    whoosh:d=>{hiss('bandpass',300,3000,.9,.34,.3,0,-.5*d,.12);hiss('bandpass',2200,500,.9,.3,.16,.16,.6*d,.08)},
    paper:()=>{for(let i=0;i<4;i++)hiss('bandpass',rand(1500,3200),rand(2500,5200),1.4,rand(.04,.08),.1,i*.032,rand(-.4,.4))},
    thud:()=>{tone('sine',150,38,.34,.6);hiss('lowpass',900,120,.6,.12,.35)},
    tap:()=>{tone('sine',110,60,.1,.22);hiss('bandpass',900,500,1,.05,.12)},
    pen:k=>{hiss('bandpass',rand(2300,3600)*k,rand(2600,4600)*k,2.4,rand(.03,.07),.09,0,rand(-.25,.25));if(Math.random()<.25)tone('triangle',rand(170,230)*k,120,.03,.035)},
    stamp:()=>{tone('sine',190,60,.12,.28);hiss('lowpass',2400,300,.7,.07,.22)},
    dip:()=>{tone('sine',520,1150,.09,.1);tone('sine',880,1500,.07,.05,.07)},
    zip:u=>{for(let i=0;i<15;i++){const k=u?i:14-i;hiss('bandpass',900+k*210,1100+k*230,5,.026,.2,i*.015,(i-7)*.05)}},
    rewind:()=>{tone('sawtooth',160,1500,.26,.05);tone('square',1500,240,.2,.03,.1);hiss('bandpass',5200,500,2,.32,.18,0,-.4)},
    level:v=>{for(let i=0;i<=v;i++){tone('triangle',note(6+i*2),note(6+i*2),.3,.1,i*.07);tone('sine',note(11+i*2),note(11+i*2),.4,.05,i*.07)}hiss('highpass',3500,9000,.4,.5,.06,v*.07,0,.1)},
    rise:()=>{tone('sawtooth',60,180,.9,.06);hiss('bandpass',200,2600,1,.9,.12,0,0,.7)},
    strike:()=>{hiss('bandpass',600,9000,1.5,.32,.4,0,-.5,.22);tone('sine',1900,2600,.5,.1,.32);tone('sine',2850,2800,.7,.05,.32);tone('sine',170,36,.5,.7,.32);hiss('lowpass',3000,200,.5,.25,.4,.32)},
    coin:()=>{tone('square',988,988,.07,.04);tone('square',1318,1318,.22,.04,.07)},
    crack:()=>{hiss('highpass',2200,900,.7,.16,.3);tone('square',900,90,.06,.08);for(let i=0;i<5;i++)hiss('bandpass',rand(2000,6000),1200,3,.04,.09,.03+i*rand(.02,.05),rand(-.6,.6))},
    heart:()=>{tone('sine',62,40,.16,.5);tone('sine',56,36,.2,.42,.2)},
    sonar:k=>{tone('sine',1250-k*90,1240-k*90,.6,.1,0,0);tone('sine',620-k*40,610-k*40,.4,.06,.02)},
    lock:()=>{tone('square',1760,1760,.03,.035);tone('square',2350,2350,.05,.03,.05);tone('sine',140,60,.1,.2)},
    hum:d=>{tone('sawtooth',110,108,d,.05);tone('sine',165,164,d,.09,.02);tone('sine',220,221,d,.07,.04);hiss('bandpass',700,1500,2,d,.04,0,0,d*.3)},
    grade:v=>{for(let i=0;i<v;i++)tone('triangle',note(4+i*2),note(4+i*2),.22,.09,i*.045);if(v<2)tone('triangle',180,90,.25,.1)},
    cut:()=>{hiss('bandpass',2500,9500,1.4,.16,.22,0,rand(-.4,.4));tone('sine',2600,3400,.2,.035)},
    beam:()=>{tone('sawtooth',90,700,.35,.08);hiss('bandpass',400,6500,1.1,.4,.22)},
    down:()=>{tone('triangle',420,130,.22,.12)},
    slide:v=>tone('triangle',200+v*700,220+v*700,.05,.08)};
  /* every framing is an instrument; every Stand has its own short theme, worked out from its name and grades */
  const INST={
    stone:(f,g,at,p)=>{tone('triangle',f,f*.99,.34,g,at,p);tone('sine',f*.5,f*.3,.2,g*1.5,at,p);hiss('lowpass',1500,160,.8,.1,g*.9,at,p)},
    machine:(f,g,at,p)=>{tone('square',f,f,.11,g*.45,at,p);tone('sawtooth',f*2.01,f*1.98,.07,g*.22,at,p);hiss('bandpass',3100,2600,9,.14,g*.8,at,p)},
    ornate:(f,g,at,p)=>{tone('sine',f*2,f*2,.9,g*.7,at,p);tone('sine',f*5.52,f*5.5,.45,g*.28,at,p);tone('sine',f*8.1,f*8,.2,g*.16,at,p)},
    arch:(f,g,at,p)=>{tone('triangle',f,f,.9,g*.6,at,p);tone('sine',f*1.5,f*1.5,.9,g*.45,at+.03,-p);tone('sine',f*3,f*2.99,.5,g*.2,at,p)},
    fold:(f,g,at,p)=>{tone('triangle',f*2,f*1.96,.18,g*.8,at,p);hiss('bandpass',2400,5200,1.4,.09,g*.8,at,p)},
    web:(f,g,at,p)=>{tone('sawtooth',f,f*.995,.26,g*.4,at,p);tone('sawtooth',f*1.007,f,.22,g*.3,at,-p);hiss('highpass',6000,3000,.6,.03,g*.4,at,p)},
    shard:(f,g,at,p)=>{tone('sine',f*4,f*4,.6,g*.5,at,p);tone('sine',f*6.27,f*6.2,.3,g*.3,at,p);hiss('highpass',7000,11000,.8,.07,g*.4,at,p)},
    flow:(f,g,at,p)=>{tone('sine',f*.8,f*1.04,.42,g*1.1,at,p);tone('sine',f*2.1,f*2,.3,g*.35,at+.02,-p)}};
  const MODES=[[0,3,5,7,10],[0,1,4,5,7,8,11],[0,2,3,6,7,8,11],[0,2,4,6,8,10],[0,1,3,5,7,8,10]];
  const themes={};
  function theme(s){const L=s.look||{},v=s.params||{},k=s.name+L.frame+v.speed+v.power;if(themes[k])return themes[k];
    const R=rng(hash(s.name||'?')),sc=MODES[R()*MODES.length|0],root=98*Math.pow(2,Math.floor(R()*9)/12),deg=i=>root*Math.pow(2,(sc[((i%sc.length)+sc.length)%sc.length]+12*Math.floor(i/sc.length))/12);
    const beat={A:.095,B:.11,C:.135,D:.16,E:.2,'∞':.085}[v.speed]||.13,n=6+Math.floor(R()*3);let at=0,i=Math.floor(R()*4)+2;const out=[];
    for(let j=0;j<n;j++){out.push([deg(i),at]);at+=beat*[1,1,2,1.5][R()*4|0];i+=[-2,-1,1,2,3][R()*5|0];i=Math.max(0,Math.min(10,i))}
    out.push([deg(0)*2,at+beat*.5,1.6]);return themes[k]={inst:INST[L.frame]||INST.stone,notes:out,heavy:GRADE_VAL[v.power]||2}}
  const live=()=>ac&&ac.state==='running'&&!set.mute&&set.s;
  const motif=(s,g=.13)=>{if(!live()||!ok('~motif',900))return;const t=theme(s);t.notes.forEach(([f,at,m],i)=>t.inst(f,g*(m||1),at,(i%2?1:-1)*.25));const e=t.notes[t.notes.length-1][1];tone('sine',70+t.heavy*8,30,.3+t.heavy*.06,.1+t.heavy*.07,e)};
  const pluck=(s,i=0,g=.1)=>{if(!live()||!ok('~pluck',60))return;const t=theme(s);t.inst(t.notes[i%t.notes.length][0],g,0,((i%5)-2)*.16)};
  const syn={};for(const k in raw)syn[k]=v=>{if(ac&&ac.state==='running'&&!set.mute&&set.s&&ok('~'+k,k==='pen'?38:k==='cut'?45:k==='hover'||k==='blip'||k==='slide'?34:60))raw[k](v)};
  /* time stop drags the record to a halt, then lets it go */
  let spinning=false;const spin=(a,b,ms,end)=>{const el=cur&&cur.el;if(!el)return end&&end();spinning=true;const t0=performance.now();(function f(){const k=Math.min(1,(performance.now()-t0)/ms);try{el.playbackRate=Math.max(.08,a+(b-a)*k)}catch(e){}if(k<1)requestAnimationFrame(f);else{spinning=false;end&&end()}})()};
  /* everything a fight will need, in full, before it starts. says how far along it is */
  async function ensure(names,tracks,on){if(!ac||set.mute)return;const jobs=[...names.map(n=>()=>get(n)),...tracks.map(t=>()=>track(t))];let done=0,k=0;on&&on(0);await Promise.all([0,1,2,3].map(async()=>{while(k<jobs.length){await jobs[k++]();on&&on(++done/jobs.length)}}))}
  /* a piece of its own for a profile */
  function own(id,url){TR[id]=[id,2.5,url]}
  let tap=null;const stream=()=>{if(!ac)return null;if(!tap){tap=ac.createMediaStreamDestination();master.connect(tap)}return tap.stream};
  return{init,unlock,play,voice,ensure,own,stream,ALL,get scened(){return want},fetch(l){if(ac)for(const n of l)get(n)},hushVoice,syn,mood,duck,scene,prepare,drag,set,motif,pluck,lab:{tone,hiss},get on(){return !!live()},
    freeze(){if(frozen)return;frozen=true;spin(1,.08,650,()=>cur&&cur.el.pause())},
    thaw(){if(!frozen)return;frozen=false;roll();spin(.08,1,900)},
    change(k,v){set[k]=v;try{localStorage.setItem(LS,JSON.stringify(set))}catch(e){}levels()},
    hidden(){if(!ac)return;roll();document.hidden?ac.suspend():begun&&ac.resume()},
    get state(){return{ctx:ac&&ac.state,loaded:Object.keys(buf).length,total:ALL.length,music:cur&&{name:cur.name,t:cur.el.currentTime,paused:cur.el.paused,rate:cur.el.playbackRate,gain:cur.g.gain.value,f:musF.frequency.value,v:duckG.gain.value,decks:deck.map(d=>d.name+':'+d.g.gain.value.toFixed(2)+(d.el.paused?'p':''))},frozen}},
    get ac(){return ac},get master(){return master}}
})();
