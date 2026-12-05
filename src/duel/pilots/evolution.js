/* ===== EVOLUTION at the controls. One key per kind of creation: 1 in the hand, 2 from a distance, 3 left somewhere, 4 worn. Hold it: a wheel of what the things within reach can become right now (only those); point and let go. A quick press makes the last one of that kind again.
   Something left somewhere goes where the aim is when it is finished. E uses what is made (traps work on their own; hook and fan go at the foe). 5 takes it apart; it is offered only while something is made.
   Q lifts as anyone does, but what it throws is drawn out into points first. Guarding while something flies at it takes the thing apart instead. ===== */
(D=>{const P=DuelPilot,B=P.B,{ready,begin,len,norm,ev,bump}=D,E=D.evo,K=()=>D.kits.evolution.acts;
const KEYS=Object.keys(E.DEF),CAT=['near','far','set','wear'],CK=[B.a1,B.a2,B.a3,B.a4];
const code=n=>KEYS.indexOf(n)+1,named=c=>KEYS[c-1];
/* what can be made of one kind, from what is within reach now */
const can=(S,f,cat)=>E.plans(S,f).filter(q=>E.DEF[q.n].c===cat);
/* aimed at the cursor; close enough to the foe, at the foe */
const at=(f,o)=>o&&!o.out&&len(f.in.ax-o.x,f.in.ay-o.y)<2.2?null:P.spot(f,o);
const aimed=act=>({start:(S,f,a)=>K()[act].start(S,f,a),step(S,f,a){f.k.at=at(f,D.foe(S,f));try{return K()[act].step(S,f,a)}finally{f.k.at=null}},end:(S,f,a)=>K()[act].end?.(S,f,a)});
const NEAR={spear:{dmg:50,reach:1.8,w:3,stun:13,la:0,cd:84},hammer:{dmg:62,reach:.7,w:10,stun:18,la:12,cd:120},drill:{dmg:41,reach:1,w:2,stun:12,la:0,cd:72},club:{dmg:50,reach:.5,w:4,stun:15,la:7,cd:88}};
function use(S,f,o){const c=f.k.made;if(!c||!ready(f,'weapon')||f.energy<9)return false;
 if(NEAR[c.n]){const A=NEAR[c.n],p=E.power(f,A.dmg);f.cd.weapon=A.cd*f.cad;begin(S,f,'punch',{tier:1,kind:'weapon',obj:c.n,through:c.n==='drill',w:f.wind+A.w,reach:f.reach+A.reach,dmg:p,st:A.stun,la:A.la*(c.evolved?1.2:1),force:c.evolved?.95:.6,cost:8,cdn:60,c,p,
  /* what it holds comes from the strike itself, never from here: the fight may be copied and gone back to */onHit(S,f,o,h,a){const c=a.c,p=a.p;if(h>4){D.bump(f,'weaponHit');c.uses++;E.wear(S,f,p*.8);if(f.k.made===c&&!c.evolved)E.grow(S,f);if(c.heat<-.4)o.chill=70}}});return true}
 if(c.n==='launcher'){const b=E.ammo(S,f);if(!b)return false;begin(S,f,'fire',{b});return true}
 const d=E.DEF[c.n];if(d.go&&f.energy>=d.cost&&!c.fly){begin(S,f,'tool',{c});return true}return false}
P.kit('evolution',{
 keys:[['1 · 2 · 3 · 4 (hold)','Make something: in the hand, from a distance, left somewhere, worn. Point, let go'],['E','Use what you made'],['5','Take it apart'],['Q','Lift and throw, drawn into points'],['Guard','Takes apart what flies at you']],
 slots:f=>[['1','HAND','build'],['2','DISTANCE','build'],['3','SET','build'],['4','WORN','build'],...(f.k.made?[['E','USE','weapon'],['5','TAKE APART','build']]:[])],
 arm(S,f){f.k.known=[...E.NAMES,'club'];f.pk={last:{}}},
 /* the wheel for a held key: only what can be made right now */
 wheel(S,f,b){const n=CK.indexOf(b);if(n<0)return null;const L=globalThis.DuelLook?.evolution?.N||{};return{title:['IN THE HAND','FROM A DISTANCE','LEFT SOMEWHERE','WORN'][n],empty:'Nothing within reach makes one',opts:can(S,f,CAT[n]).map(q=>({code:code(q.n),label:L[q.n]||q.n.toUpperCase(),sub:q.p.map(b=>b.type).join(' + '),last:f.pk.last[CAT[n]]===q.n}))}},
 /* the ultimate. With a creation: torn apart, every piece thrown at them. Without one: the three heaviest things in reach pulled together and rammed at them */
 ult:{name:'Tear it apart / Wrecking ram',go(S,f,o,hold){if(!o)return false;const E=D.evo,c=f.k.made;
  if(c){const parts=c.parts.map(p=>p.b),sp=c.evolved?30:22;E.fall(S,f,'ult');for(const b of parts){if(b.dead||!S.obs.includes(b))continue;const d=D.norm(o.x-b.x,o.y-b.y-.3);D.launch(S,f,b,d[0],d[1],sp)}
   f.cd.build=Math.max(f.cd.build||0,720);f.stun=Math.max(f.stun,40);bump(f,'tearApart');return true}
  const L=S.obs.filter(b=>!b.dead&&!b.fix&&b.held<0&&!b.part&&!b.rope&&!D.T[b.type].tmp&&D.len(b.x-f.sx,b.y-f.sy)<=E.R).sort((a,b)=>b.m-a.m).slice(0,3);if(!L.length)return false;
  const d=D.norm(o.x-f.x,o.y-f.y-.3);L.forEach((b,j)=>{b.x=f.sx+d[0]*(1.2+j*.5)+(j-1)*d[1]*.4;b.y=f.sy+d[1]*(1.2+j*.5)-(j-1)*d[0]*.4;D.confine(S,b);D.launch(S,f,b,d[0],d[1],20)});
  ev(S,{e:'call',i:f.i,ab:0,x:f.sx,y:f.sy});f.stun=Math.max(f.stun,60);bump(f,'ram');return true}},
 think(S,f,o){const k=f.pk;
  for(let n=0;n<4;n++){const r=P.up(S,f,CK[n]);if(!r)continue;P.done(f,CK[n]);if(!ready(f,'build')||f.energy<22)return true;const l=can(S,f,CAT[n]);
   const want=r.sel&&named(r.sel)&&E.DEF[named(r.sel)]?.c===CAT[n]?named(r.sel):r.hd<=10?k.last[CAT[n]]:null,p=l.find(q=>q.n===want);if(!p)return true;
   if(f.k.made)E.fall(S,f,'scrap');k.last[CAT[n]]=p.n;begin(S,f,'build',{n2:p.n,parts:p.p});return true}
  if(P.fresh(S,f,B.use)){P.use(f,B.use);if(use(S,f,o))return true}
  if(P.fresh(S,f,B.a5)&&f.k.made&&!f.k.made.fly){P.use(f,B.a5);D.bump(f,'scrap');E.fall(S,f,'scrap');f.cd.build=15;return true}
  if(P.fresh(S,f,B.guard)){const r=f.rules.find(q=>q.id==='unmake');if(r&&r.w(S,f,o)>0){P.use(f,B.guard);r.do(S,f,o);return true}}},
 lift:(S,f,b)=>ready(f,'reshape')&&f.energy>=22&&b.m<=6?'reshape':'throw',
 /* hook and fan work on the foe itself (a point under the cursor is not someone to hit): their act stays the kit's own */
 acts:{build:aimed('build'),fire:aimed('fire'),
  /* lifted and thrown like anything, but drawn out into points first */
  reshape:{start(S,f,a){P.ACT.throw.start(S,f,a);f.cd.reshape=205*f.cad;D.spend(f,4);D.ev(S,{e:'reshape',i:f.i,x:a.b.x,y:a.b.y,type:a.b.type})},
   step(S,f,a){const was=a.go,r=P.ACT.throw.step(S,f,a);if(!was&&a.go){const b=a.b;b.spiked=true;b.sharp=Math.max(b.sharp,.2+.6*b.hard);b.vx*=1.12;b.vy*=1.12;D.bump(f,'reshape')}return r},
   end(S,f,a){P.ACT.throw.end(S,f,a)}}},
 guide(g,x,f,w,t){const c=f.k.made,a=f.act;if(!(a&&a.n==='build'&&E.DEF[a.n2]?.put))return;const q=E.DEF[a.n2].put(g.S,f,P.spot({...f,in:{...f.in,ax:w.x,ay:w.y}},f.o));x.save();x.globalAlpha=.55+.25*Math.sin(t*8);x.strokeStyle='#ffc21a';x.lineWidth=.07;x.setLineDash([.15,.12]);x.beginPath();x.arc(q.x,q.y,.55,0,Math.PI*2);x.stroke();x.restore()}});
})(DuelSim);
