/* ===== PARALLAX at the controls. Three rings at most, each within five metres of the Stand; whatever goes through one comes out the way it was set.
   1 Ring: press where it goes, drag the way things should come out, let go (a quick press sends them at the foe). 2 Ring shot: lift something, let go to throw it where you aim; a ring on the way turns it at the foe.
   (A ring works on anyone who moves through it, the foe too: put one in their path.) 3 Ring chain: two hand rings in a row in front of you; punch through them for four times the damage, but it tears at you and throws you. R, the ultimate, once a fight: three of them, eight times, and it throws you across the room. 4 Hand ring: just in front of you, toward the aim: a fist that goes in always comes back out; your own punch out through its back hits twice as hard and flings you after it.
   No waiting between rings: three at most, and each lasts until it is used or five seconds pass. Front side turns, back side (orange) doubles the speed. Reading fists and rushes stays the Stand's own. ===== */
(D=>{const P=DuelPilot,B=P.B,{ready,begin,spend,len,norm,ev,bump}=D,X=D.plx;
const can=f=>ready(f,'ring')&&f.k.rings.length<3&&f.energy>=9;
/* where a ring may stand: within reach of the Stand */
const inReach=(f,x,y)=>{const d=len(x-f.sx,y-f.sy);return d>X.R?[f.sx+(x-f.sx)*X.R/d*.999,f.sy+(y-f.sy)*X.R/d*.999]:[x,y]};
/* which way out, from a press and a let-go: a short drag means "at them" */
function outOf(S,f,o,x,y,ax,ay){const l=len(ax-x,ay-y);return l<.7?X.toward(S,f,x,y,o,12):norm(ax-x,ay-y)}
P.kit('parallax',{
 keys:[['1 (hold, drag)','Ring: where you press; drag the way things (or people) come out'],['2 (hold)','Ring shot: lift, aim, let go'],['3','Ring chain: 2 hand rings in a row; punch through for x4, it hurts you and flings you'],['4','Hand ring: their fist always comes back; punch through it yourself for double, and you fly with it']],
 slots:f=>[['1','RING','ring',()=>f.k.rings.length<3],['2','RING SHOT','ringshot'],['3','RING CHAIN','ring',()=>f.k.rings.length<2],['4','HAND RING','ring',()=>f.k.rings.length<3]],
 read(S,f,o){const k=f.pk=f.pk||{};if(S.t===f.prs[B.a1]){const[x,y]=inReach(f,f.in.ax,f.in.ay);k.spot={x,y}}
  /* a fist that comes at a hand ring is read with it */
  const a=o&&o.act;if(a&&a.n==='punch'&&!a._ring){const r=f.k.rings.find(r=>r.why==='fist'&&len(r.x-f.x,r.y-f.y)<2.2);if(r)a._ring=r}},
 /* the punch through the ultimate's rings costs nothing more: the energy went into the rings */
 strike(S,f,o,t){return f.k.rings.some(r=>r.ult)?{cost:0}:{}},
 think(S,f,o){const k=f.pk=f.pk||{};
  const r1=P.up(S,f,B.a1);if(r1&&k.spot){P.done(f,B.a1);if(can(f)){const{x,y}=k.spot,e=outOf(S,f,o,x,y,r1.ax,r1.ay);ev(S,{e:'call',i:f.i,ab:0,soft:1,x,y});X.ring(S,f,x,y,e[0],e[1],e[0],e[1],'deflect',X.RR)}k.spot=null;return true}
  if(P.fresh(S,f,B.a2)&&ready(f,'ringshot')&&ready(f,'throw')&&f.energy>=18){const b=P.grabbable(S,f);P.use(f,B.a2);if(b&&b.br<=.8){begin(S,f,'pshot',{b});return true}}
  /* a row of hand rings, one behind the other toward the aim: two, or three if the key was held */
  const r3=P.up(S,f,B.a3);if(r3){P.done(f,B.a3);const want=2,free=3-f.k.rings.length;if(free>=2&&ready(f,'ring')&&f.energy>=9*want){const d=norm(r3.ax-f.x,r3.ay-f.y);ev(S,{e:'call',i:f.i,ab:0,soft:1,x:f.x+d[0],y:f.y+d[1]});for(let j=0;j<Math.min(want,free);j++)X.ring(S,f,f.x+d[0]*(1+j*.55),f.y+d[1]*(1+j*.55),-d[0],-d[1],d[0],d[1],'fist',X.HAND*1.4)}return true}
  if(P.fresh(S,f,B.a4)&&can(f)){P.use(f,B.a4);const d=norm(f.in.ax-f.x,f.in.ay-f.y),x=f.x+d[0]*1.15,y=f.y+d[1]*1.15,r=X.ring(S,f,x,y,-d[0],-d[1],d[0],d[1],'fist',X.HAND*1.4);if(r&&o&&o.act&&o.act.n==='punch'&&!o.act._ring)o.act._ring=r;return true}},
 /* the ultimate: every ring there is, three in a row at the hand. Punch through them: eight times as hard, and it costs the body dearly */
 ult:{name:'Ring chain x8',go(S,f,o){const d=norm(f.in.ax-f.x,f.in.ay-f.y);for(const r of[...f.k.rings])X.pop(S,f,r,'ult');ev(S,{e:'call',i:f.i,ab:0,x:f.x+d[0],y:f.y+d[1]});for(let j=0;j<3;j++){const r=X.ring(S,f,f.x+d[0]*(1+j*.55),f.y+d[1]*(1+j*.55),-d[0],-d[1],d[0],d[1],'fist',X.HAND*1.4);if(r)r.ult=true;f.energy=Math.min(100,f.energy+9)}}},
 acts:{
  /* lifted while the key is held; thrown where the aim is, through a ring that turns it at the foe */
  pshot:{start(S,f,a){P.ACT.throw.start(S,f,a);f.cd.ringshot=230},
   step(S,f,a){const was=a.go,r=P.ACT.throw.step(S,f,a);if(!was&&a.go){const b=a.b,o=D.foe(S,f);if(can(f)){/* on its own path, a little way along: where it will be, heading the way it will be heading */const sp=len(b.vx,b.vy),t=D.clamp(len(f.in.ax-b.x,f.in.ay-b.y)*.7,2,3.6)/sp,[x,y]=inReach(f,b.x+b.vx*t,b.y+b.vy*t+.5*S.gy*t*t),d=norm(b.vx,b.vy+S.gy*t),e=X.toward(S,f,x,y,o,sp);ev(S,{e:'call',i:f.i,ab:0,x:f.sx,y:f.sy});X.ring(S,f,x,y,d[0],d[1],e[0],e[1],'shot',X.FIT(b.br))}}return r},
   end(S,f,a){P.ACT.throw.end(S,f,a)}}},
 guide(g,x,f,w,t){const k=f.pk;if(!k?.spot)return;x.save();x.globalAlpha=.25;x.strokeStyle='#fff';x.lineWidth=.03;x.setLineDash([.12,.16]);x.beginPath();x.arc(f.sx,f.sy,X.R,0,Math.PI*2);x.stroke();x.setLineDash([]);
  if(k?.spot){const{x:sx,y:sy}=k.spot,l=Math.hypot(w.x-sx,w.y-sy);x.globalAlpha=.9;x.strokeStyle='#ffc21a';x.lineWidth=.07;x.beginPath();x.ellipse(sx,sy,X.RR,.3,Math.atan2(w.y-sy,w.x-sx)+Math.PI/2,0,Math.PI*2);x.stroke();
   if(l>=.7){const a=Math.atan2(w.y-sy,w.x-sx);x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+Math.cos(a)*Math.min(l,2.6),sy+Math.sin(a)*Math.min(l,2.6));x.stroke();x.beginPath();x.moveTo(sx+Math.cos(a)*Math.min(l,2.6),sy+Math.sin(a)*Math.min(l,2.6));x.lineTo(sx+Math.cos(a-2.6)*.4+Math.cos(a)*Math.min(l,2.6),sy+Math.sin(a-2.6)*.4+Math.sin(a)*Math.min(l,2.6));x.lineTo(sx+Math.cos(a+2.6)*.4+Math.cos(a)*Math.min(l,2.6),sy+Math.sin(a+2.6)*.4+Math.sin(a)*Math.min(l,2.6));x.closePath();x.fillStyle='#ffc21a';x.fill()}}
  x.restore()}});
})(DuelSim);
