/* ===== THE ANNOUNCER: one voice above the fight, for the moments worth a shout. One line at a time, never often,
   never in training. His lines are recorded by tools/announcer.py into sounds/ann; Settings > Announcer sets how loud (0 = never) ===== */
const ANN={idx:null,p:null,load(){return this.p||(this.p=fetch('sounds/ann/index.json').then(r=>r.ok?r.json():null).catch(()=>null).then(x=>this.idx=x))}};
/* how much each moment matters (a higher one may talk over the quiet gap) and how long before the same kind again */
const ANNP={fight:[3,0],vs:[3,0],first:[1,99],big:[2,9],combo:[2,9],clash:[2,12],dodge:[1,14],ropes:[2,99],comeback:[3,99],awaken:[3,30],requiem:[3,30],stop:[3,20],resume:[2,20],barrage:[1,16],streak:[2,25],ko:[4,0],double:[4,0],perfect:[4,0],close:[4,0],time:[4,0],winner:[4,0],royale:[3,0],out:[3,3],final:[3,99],zone:[3,99]};
const annOn=g=>SET.ann>0&&!g.train&&!g.clip&&G===g&&!g.dead;
function annStart(g){g.ann={busy:0,last:{},took:{},seen:new Set(),runs:{},hurt:{},low:{},chain:[]};if(!annOn(g))return;
 ANN.load().then(ix=>{if(!ix||g.dead)return;const L=[];for(const[k,t]of Object.entries(ix.lines))for(let n=0;n<t.length;n++)L.push(`ann/${k}${n}`);for(const i of ids(g)){const s=g.pl[i].s.id;if(ix.names.includes(s))L.push('ann/n-'+s,'ann/w-'+s)}Snd.fetch(L)})}
/* the words across the top, the same moment the voice says them */
function annBanner(g,text,p){let b=$('.vs-ann',g.root);if(!b){b=document.createElement('div');b.className='vs-ann';b.setAttribute('aria-live','polite');g.root.append(b)}
 const s=document.createElement('b');s.textContent=text;s.className='p'+p;b.replaceChildren(s);clearTimeout(b.t);b.t=setTimeout(()=>s.classList.add('off'),1500)}
/* say one kind of thing, if now is a good time for it */
async function ann(g,key,o={}){const A=g.ann;if(!A||!annOn(g))return 0;const ix=ANN.idx||await ANN.load();if(!ix||g.dead)return 0;const[p,cool]=ANNP[key]||[1,10],now=performance.now();
 const file=o.file||(()=>{const t=ix.lines[key];if(!t)return null;let n=Math.floor(Math.random()*t.length);if(t.length>1&&n===A.took[key])n=(n+1)%t.length;A.took[key]=n;return[`ann/${key}${n}`,t[n]]})();if(!file)return 0;
 if(!o.force){if(now<A.busy&&p<4)return 0;if(now-(A.last[key]||-1e9)<cool*1000)return 0;if(now-(A.lastAny||-1e9)<(p>=3?600:2600))return 0}
 A.last[key]=A.lastAny=now;annBanner(g,o.text||file[1],p);const d=await Snd.play(file[0],{g:SET.ann*1.15,gap:0,late:900,duck:.5})||1.1;A.busy=performance.now()+d*1000;return d}
/* several in a row, each when the last is nearly done */
function annChain(g,L,gap=.1){let at=0;for(const q of L){const run=async()=>{if(!annOn(g)||g.phase!=='open')return;const d=await ann(g,q.key,{force:true,file:q.file,text:q.text});void d};later(g,at,run);at+=(q.d||.9)*1000+gap*1000}}
/* the two names before the fight, if he knows them */
function annIntro(g){const ix=ANN.idx;if(!ix||!annOn(g))return;if(g.ffa){ann(g,'royale');return}if(ids(g).length!==2)return;const[a,b]=ids(g).map(i=>g.pl[i].s);if(!ix.names.includes(a.id)||!ix.names.includes(b.id))return;
 annChain(g,[{key:'vs',file:['ann/n-'+a.id,showName(a)+'!'],d:.85},{key:'vs',file:['ann/vs0','VERSUS!'],d:.6},{key:'vs',file:['ann/n-'+b.id,showName(b)+'!'],d:.85}],.04)}
/* what happened, as it happens */
function annEv(g,e){const A=g.ann;if(!A||!annOn(g)||g.phase!=='fight')return;const S=g.S,F=S.F;
 switch(e.e){
 case'hit':{if(e.by<0||e.by===e.i||e.kind==='pressure'||!(e.d>0))return;const f=F[e.i];
  if(e.blocked||e.soak)return;
  if(!A.seen.has('first')){A.seen.add('first');if(S.t<60*40){ann(g,'first');break}}
  A.hurt[e.i]=S.t;const bar=/barrage/.test(e.kind);if(bar)break;const r=A.runs[e.by]&&A.runs[e.by].on===e.i&&S.t-A.runs[e.by].t<100?A.runs[e.by]:(A.runs[e.by]={on:e.i,n:0,clean:A.runs[e.by]?.clean||0});r.n++;r.t=S.t;
  const c=A.clean||(A.clean={});c[e.by]=(c[e.by]||0)+1;c[e.i]=0;
  if(e.d>=f.maxhp*.15){ann(g,'big');break}
  if(r.n===5){ann(g,'combo');break}
  if(c[e.by]===12){ann(g,'streak');break}
  /* who was far behind and is now ahead */
  if(F.length===2&&!S.over){const k=F.map(q=>q.hp/q.maxhp);for(const i of[0,1]){if(k[1-i]-k[i]>.35)A.low[i]=true;if(A.low[i]&&k[i]-k[1-i]>.06&&!A.seen.has('cb'+i)){A.seen.add('cb'+i);ann(g,'comeback');return}}}
  break}
 case'out':if(g.ffa&&!e.last)ann(g,S.U.length===2?'final':'out');break;
 case'zone':ann(g,'zone');break;
 case'clash':ann(g,'clash');break;
 case'barrage':ann(g,'barrage');break;
 case'cornered':if(!A.seen.has('rp'+e.i)){A.seen.add('rp'+e.i);ann(g,'ropes')}break;
 case'awaken':ann(g,'awaken');break;case'requiem':ann(g,'requiem');break;
 case'stop':ann(g,'stop');break;case'resume':ann(g,'resume');break;
 case'dodge':A.dodge={i:e.i,t:S.t};break;
 case'whiff':if(A.dodge&&A.dodge.i!==e.i&&S.t-A.dodge.t<40){A.dodge=null;ann(g,'dodge')}break}}
/* the end: the blow, then who is left, then how */
function annEnd(g){const A=g.ann,ix=ANN.idx;if(!A||!ix||!annOn(g))return;const S=g.S,ov=S.over;if(!ov)return;
 const L=[];if(ov.win<0)L.push({key:'double',d:1.2});else{const wi=lead(g,ov.win),w=g.pl[wi],f=S.F[wi],k=f?f.hp/f.maxhp:0;
  L.push(ov.by==='time'?{key:'time',d:1}:{key:'ko',d:1});
  L.push(ix.names.includes(w.s.id)&&!many(g)?{key:'winner',file:['ann/w-'+w.s.id,showName(w.s)+' WINS!'],d:1.2}:{key:'winner',d:.9});
  if(k>=.999)L.push({key:'perfect',d:.8});else if(k<.1)L.push({key:'close',d:1})}
 let at=g.tbcAt?250:350;for(const q of L){later(g,at,()=>{if(!g.dead&&SET.ann>0)ann(g,q.key,{force:true,file:q.file||(()=>{const t=ix.lines[q.key];const n=Math.floor(Math.random()*t.length);return[`ann/${q.key}${n}`,t[n]]})(),text:q.file?.[1]})});at+=(q.d||1)*1000+(g.tbcAt&&q.key==='ko'?2600:150)}}
