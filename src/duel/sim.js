/* ===== DUEL, THE FIGHT: pure numbers. No page, no clock, no browser maths: the same seed is the same fight everywhere. ===== */
const DuelSim=(()=>{
/* a person at the controls (pilot.js): only ever asked about fighters marked `ctl`, so nobody else fights any differently */
let PILOT=null;
const RULES=6,DT=1/60,SUB=2,W=18,H=8.4,UR=.92,G=15,UG=3.2,PI=3.141592653589793;
const{sqrt,abs,floor,min,max,imul}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,len=(x,y)=>sqrt(x*x+y*y);
/* own sine: browsers are allowed to disagree about theirs */
function sin(x){x-=2*PI*floor((x+PI)/(2*PI));if(x>PI/2)x=PI-x;else if(x<-PI/2)x=-PI-x;const q=x*x;return x*(1+q*(-1/6+q*(1/120+q*(-1/5040+q*(1/362880-q/39916800)))))}
const cos=x=>sin(x+PI/2);
const atan=(y,x)=>{const a=abs(x),b=abs(y);if(!a&&!b)return 0;const m=min(a,b)/max(a,b),s=m*m;let r=((-.0464964749*s+.15931422)*s-.327622764)*s*m+m;if(b>a)r=1.57079637-r;if(x<0)r=PI-r;return y<0?-r:r};
/* the state sits on the function (r.st) so a fight can be copied and gone back to (online) */
const mul=seed=>{const st={s:seed|0},r=()=>{const s=st.s=st.s+0x6D2B79F5|0;let t=imul(s^s>>>15,1|s);t=t+imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};r.st=st;return r};
const norm=(x,y)=>{const l=len(x,y)||1;return[x/l,y/l]};
const turn=(x,y,a)=>{const c=cos(a),s=sin(a);return[x*c-y*s,x*s+y*c]};
/* a grade picks a number out of five; the infinite goes one step past A, the unknown counts as C */
const G_I={A:0,B:1,C:2,D:3,E:4,'?':2,'':2};
const grade=(g,l,inf)=>g==='∞'?inf??l[0]+(l[0]-l[1]):l[G_I[g]??2];

/* ---------- things ---------- */
/* sh: b box, c circle, p stone, t splinter. m mass, hard, sharp, heat -1..1, b bounce, hp, g tags, f what it breaks into, mat what it sounds like */
const T={
 rock:{sh:'p',r:.56,m:5,hard:.8,sharp:.15,b:.25,hp:130,g:'heavy round stone',f:[['pebble',3]],mat:'stone'},
 pebble:{sh:'p',r:.24,m:.9,hard:.8,sharp:.15,b:.35,hp:60,g:'small stone',mat:'stone'},
 boulder:{sh:'p',r:1.15,m:22,hard:.85,b:.12,hp:330,g:'heavy round stone huge',f:[['rock',2],['pebble',3]],mat:'stone'},
 tree:{sh:'b',w:.5,h:3.4,m:9,hard:.45,b:.3,hp:150,g:'long wood',fix:1,f:[['log',2],['branch',2]],mat:'wood'},
 log:{sh:'b',w:1.65,h:.4,m:3.2,hard:.45,b:.3,hp:90,g:'long wood',f:[['branch',2]],mat:'wood'},
 branch:{sh:'b',w:1.15,h:.17,m:.9,hard:.4,sharp:.5,b:.35,hp:34,g:'long small wood',mat:'wood'},
 crate:{sh:'b',w:1.1,h:1.1,m:4,hard:.4,b:.22,hp:78,g:'wood big',f:[['plank',3]],mat:'wood'},
 plank:{sh:'b',w:1.5,h:.2,m:1.2,hard:.42,sharp:.1,b:.3,hp:44,g:'long flat wood',mat:'wood'},
 anvil:{sh:'b',w:1.3,h:.78,m:15,hard:1,b:.08,hp:9999,g:'heavy metal',mat:'anvil'},
 pipe:{sh:'b',w:1.9,h:.2,m:2,hard:.8,b:.35,hp:400,g:'long metal',mat:'metal'},
 coil:{sh:'b',w:.54,h:.8,m:1.6,hard:.7,b:.95,hp:200,g:'springy metal small',mat:'spring'},
 rope:{sh:'b',w:.9,h:.34,m:.8,hard:.3,b:.1,hp:60,g:'flexible',mat:'rope'},
 saw:{sh:'c',r:.48,m:1.8,hard:.9,sharp:.9,b:.3,hp:320,g:'round metal sharp',mat:'metal',stick:1},
 wrench:{sh:'b',w:.95,h:.24,m:1.7,hard:.9,b:.3,hp:400,g:'long metal small',mat:'metal'},
 pot:{sh:'b',w:.86,h:.62,m:2.4,hard:.8,b:.3,hp:260,g:'metal round',mat:'pan'},
 pan:{sh:'b',w:1.35,h:.24,m:1.8,hard:.8,b:.35,hp:300,g:'flat metal long',mat:'pan'},
 knife:{sh:'b',w:.9,h:.17,m:.6,hard:.8,sharp:1,b:.2,hp:160,g:'metal sharp small',mat:'blade',stick:1},
 ice:{sh:'b',w:1.2,h:1,m:6,hard:.5,clear:.7,heat:-1,b:.1,hp:110,mu:.02,g:'heavy ice',f:[['icicle',3]],mat:'ice'},
 icicle:{sh:'t',r:.36,m:.6,hard:.4,clear:.7,sharp:.6,heat:-1,b:.15,hp:22,mu:.05,g:'small sharp ice',mat:'ice'},
 gas:{sh:'b',w:.62,h:1.3,m:5,hard:.6,b:.2,hp:95,g:'heavy metal round',boom:1,mat:'metal'},
 plate:{sh:'b',w:.82,h:.14,m:.5,hard:.3,sharp:.1,b:.1,hp:9,g:'flat small glass',f:[['shard',2]],mat:'glass'},
 shard:{sh:'t',r:.22,m:.22,hard:.4,clear:1,sharp:.9,b:.1,hp:12,g:'small sharp glass',mat:'glass',stick:1},
 lamp:{sh:'c',r:.46,m:3,hard:.3,clear:.6,b:.2,hp:40,heat:.6,g:'round glass',f:[['shard',3]],mat:'glass'},
 chip:{sh:'p',r:.2,m:.6,hard:.7,sharp:.2,b:.3,hp:40,g:'small stone',mat:'stone'},
 shelf:{sh:'b',w:3.1,h:.22,m:9,hard:.5,b:.4,hp:90,g:'wood',fix:1,f:[['plank',2]],mat:'wood'},
 bolt:{sh:'c',r:.17,m:.2,hard:.7,sharp:.5,b:.3,hp:30,g:'small metal',mat:'metal',tmp:150},
 wall:{sh:'b',w:.5,h:2.5,m:70,hard:.6,b:.5,hp:200,g:'big',fix:1,mat:'wood',tmp:1e9},
 stove:{sh:'b',w:2.5,h:1.35,m:99,hard:1,b:.4,hp:1e9,g:'metal',fix:1,mat:'metal'},
 /* the other places */
 cone:{sh:'b',w:.5,h:.64,m:.7,hard:.3,b:.4,hp:46,g:'small',mat:'rope'},
 vending:{sh:'b',w:1.3,h:2.3,m:60,hard:.8,b:.3,hp:230,g:'metal big',fix:1,f:[['can',5]],mat:'metal'},
 can:{sh:'c',r:.16,m:.4,hard:.6,b:.4,hp:70,g:'small round metal',mat:'pan'},
 sign:{sh:'b',w:.2,h:2.9,m:6,hard:.8,b:.35,hp:130,g:'long metal',fix:1,f:[['pipe',1],['hubcap',1]],mat:'metal'},
 acunit:{sh:'b',w:1.5,h:1,m:10,hard:.8,b:.15,hp:320,g:'heavy metal big',f:[['coil',1],['hubcap',1]],mat:'metal'},
 antenna:{sh:'b',w:.16,h:2.7,m:4,hard:.7,b:.4,hp:90,g:'long metal',fix:1,f:[['pipe',1]],mat:'metal'},
 bottle:{sh:'b',w:.24,h:.72,m:.6,hard:.35,clear:.6,b:.15,hp:11,g:'small glass long',f:[['shard',2]],mat:'glass'},
 barrel:{sh:'c',r:.56,m:5,hard:.45,b:.3,hp:95,g:'heavy round wood',f:[['plank',2]],mat:'wood'},
 harpoon:{sh:'b',w:2,h:.14,m:1.6,hard:.85,sharp:.95,b:.2,hp:260,g:'long metal sharp',mat:'blade',stick:1},
 ball:{sh:'c',r:.32,m:6,hard:1,b:.6,hp:9999,g:'heavy round metal',mat:'anvil'},
 card:{sh:'b',w:.46,h:.13,m:.22,hard:.45,sharp:.75,b:.1,hp:18,g:'small flat sharp',mat:'rope',stick:1},
 dice:{sh:'b',w:.5,h:.5,m:1.7,hard:.75,b:.5,hp:140,g:'small',mat:'stone'},
 coin:{sh:'c',r:.17,m:.45,hard:.9,b:.45,hp:220,g:'small round metal flat',mat:'blade'},
 chandelier:{sh:'b',w:1.9,h:.8,m:9,hard:.5,heat:.5,b:.1,hp:120,g:'heavy metal',f:[['shard',4]],mat:'glass'},
 roulette:{sh:'b',w:2.9,h:.95,m:40,hard:.6,b:.4,hp:240,g:'wood',fix:1,f:[['plank',2],['ball',1]],mat:'wood'},
 pew:{sh:'b',w:2.1,h:.9,m:8,hard:.45,b:.2,hp:95,g:'wood big',f:[['plank',3]],mat:'wood'},
 candle:{sh:'b',w:.44,h:1.6,m:2.4,hard:.8,heat:.55,b:.2,hp:210,g:'long metal',mat:'metal'},
 pillar:{sh:'b',w:.8,h:3.1,m:60,hard:.85,b:.35,hp:270,g:'heavy stone',fix:1,f:[['rock',2],['pebble',3]],mat:'stone'},
 bell:{sh:'c',r:.85,m:18,hard:1,b:.3,hp:9999,g:'heavy round metal',mat:'bell'},
 pane:{sh:'b',w:1,h:1.3,m:1.6,hard:.3,clear:.6,sharp:.2,b:.1,hp:16,g:'flat glass big',f:[['shard',4]],mat:'glass'},
 statue:{sh:'b',w:.75,h:1.8,m:13,hard:.8,b:.15,hp:210,g:'heavy stone',f:[['rock',1],['pebble',2]],mat:'stone'},
 bumper:{sh:'c',r:.56,m:40,hard:.9,b:.95,hp:1e9,g:'round springy metal',fix:1,kick:1,mat:'spring'},
 fang:{sh:'b',w:.4,h:1.25,m:3.2,hard:.5,clear:.6,sharp:.85,heat:-1,b:.1,hp:52,mu:.03,g:'long sharp ice',f:[['icicle',2]],mat:'ice'},
 snow:{sh:'c',r:.5,m:2.2,hard:.15,heat:-.8,b:.05,hp:24,g:'round',mat:'ice'},
 ingot:{sh:'b',w:.85,h:.32,m:6.5,hard:.95,heat:.85,b:.1,hp:9999,g:'heavy metal flat',mat:'anvil'},
 gear:{sh:'c',r:.52,m:6,hard:.95,sharp:.35,b:.2,hp:500,g:'heavy round metal',mat:'metal'},
 cog:{sh:'c',r:1.15,m:90,hard:1,b:.55,hp:1e9,g:'round metal',fix:1,mat:'metal'},
 chain:{sh:'b',w:1,h:.3,m:2.2,hard:.8,b:.1,hp:220,g:'flexible metal',mat:'metal'},
 coal:{sh:'p',r:.24,m:.9,hard:.4,heat:.5,b:.2,hp:40,g:'small stone',mat:'stone'},
 vase:{sh:'c',r:.4,m:1.9,hard:.4,b:.1,hp:15,g:'round',f:[['sherd',3]],mat:'glass'},
 sherd:{sh:'t',r:.22,m:.36,hard:.5,sharp:.7,b:.1,hp:22,g:'small sharp',mat:'stone'},
 shears:{sh:'b',w:.95,h:.26,m:.9,hard:.85,sharp:.95,b:.2,hp:220,g:'metal sharp small long',mat:'blade',stick:1},
 plant:{sh:'b',w:1,h:2.3,m:60,hard:.35,b:.3,hp:330,g:'wood',fix:1,f:[['log',1],['branch',2]],mat:'wood'},
 piano:{sh:'b',w:2.2,h:1.25,m:18,hard:.5,b:.12,hp:260,g:'heavy wood big',f:[['plank',3],['coil',1]],mat:'piano'},
 sack:{sh:'c',r:.42,m:6,hard:.2,b:.02,hp:160,g:'heavy round',mat:'rope'},
 car:{sh:'b',w:3.1,h:1.15,m:44,hard:.85,b:.12,hp:520,g:'heavy metal huge',f:[['hubcap',2],['tyre',2],['pipe',1]],mat:'metal'},
 tyre:{sh:'c',r:.46,m:2.2,hard:.45,b:.95,hp:220,g:'round springy',mat:'rubber'},
 fridge:{sh:'b',w:.95,h:1.7,m:10,hard:.8,heat:-.35,b:.12,hp:240,g:'heavy metal big',f:[['can',2],['plate',2]],mat:'metal'},
 hubcap:{sh:'c',r:.34,m:.8,hard:.7,sharp:.6,b:.4,hp:170,g:'round flat metal sharp small',mat:'pan',stick:1},
 carpet:{sh:'b',w:1.6,h:.3,m:1.4,hard:.2,b:.1,hp:95,g:'flexible flat',mat:'rope'},
 flying:{sh:'b',w:2.4,h:.2,m:30,hard:.3,b:1.02,hp:170,g:'',fix:1,f:[['carpet',1]],mat:'rope'},
 awning:{sh:'b',w:2.8,h:.18,m:9,hard:.3,b:1,hp:140,g:'wood',fix:1,f:[['plank',2]],mat:'rope'},
 scimitar:{sh:'b',w:1.15,h:.2,m:1,hard:.85,sharp:1,b:.2,hp:240,g:'metal sharp long',mat:'blade',stick:1},
 spice:{sh:'b',w:.66,h:.6,m:3,hard:.25,b:.05,hp:24,g:'small',puff:1,mat:'rope'},
 melon:{sh:'c',r:.33,m:1.7,hard:.25,b:.2,hp:10,g:'round',mat:'wood'},
 suitcase:{sh:'b',w:.95,h:.62,m:2.8,hard:.45,b:.25,hp:84,g:'big',mat:'wood'},
 umbrella:{sh:'b',w:1.15,h:.16,m:.7,hard:.5,sharp:.55,b:.3,hp:64,g:'long small sharp',mat:'wood'},
 seat:{sh:'b',w:1.2,h:1,m:30,hard:.5,b:.6,hp:170,g:'wood',fix:1,f:[['plank',1],['coil',1]],mat:'wood'},
 bamboo:{sh:'b',w:.24,h:4.4,m:8,hard:.4,b:.95,hp:62,g:'long wood springy',fix:1,f:[['pole',2]],mat:'bamboo'},
 pole:{sh:'b',w:1.9,h:.17,m:1.1,hard:.45,sharp:.6,b:.35,hp:62,g:'long wood sharp',mat:'bamboo'},
 /* what crosses the observatory */
 comet:{sh:'c',r:.27,m:1.2,hard:.75,b:.85,hp:170,g:'round',mat:'metal'},
 gnomon:{sh:'b',w:.42,h:1.4,m:90,hard:1,sharp:1,b:.4,hp:1e9,g:'metal',fix:1,mat:'metal'},
 /* the legends' own */
 dknife:{sh:'b',w:.72,h:.13,m:.4,hard:.8,sharp:1,b:.15,hp:60,g:'metal sharp small',mat:'blade',stick:1,life:420},
 roller:{sh:'b',w:3.5,h:1.9,m:90,hard:1,b:.04,hp:420,g:'heavy metal huge',f:[['tyre',2],['pipe',2],['gear',1]],mat:'metal',life:900},
 bench:{sh:'b',w:2.7,h:1.05,m:40,hard:.6,b:.4,hp:260,g:'wood',fix:1,f:[['plank',3]],mat:'wood'}};
const tagSets={};for(const k in T){tagSets[k]=new Set((T[k].g||'').split(' '))}
const has=(o,t)=>tagSets[o.type].has(t);

/* when something last touched each of them: as many as there can be in one room */
const HT=()=>[-99,-99,-99,-99,-99,-99,-99,-99];
function mk(S,type,x,y,o={}){
  const d=T[type],b={id:++S.nid,type,alt:null,mat:d.mat,sh:d.sh,x,y,a:o.a||0,vx:o.vx||0,vy:o.vy||0,w:o.w||0,m:d.m,hard:d.hard,sharp:d.sharp||0,heat:d.heat||0,rest:d.b,clear:d.clear||0,sc:1,spiked:false,tool:0,mu:d.mu??.45,hp:d.hp,maxhp:d.hp,fix:!!d.fix,
    owner:-1,ownT:-999,fly:0,held:-1,stuck:0,idle:0,sleep:false,rope:null,gen:o.gen||0,born:S.t,hitT:HT(),cuts:0,pvx:0,pvy:0,ax:0,ghost:undefined,ghostT:-1,part:0,keep:false,dead:false,holds:false,refr:0,ovl:0,bw:0,bh:0,lv:null,wv:null,r:0,br:0,im:0,ii:0};
  if(d.sh==='b'){b.bw=d.w;b.bh=d.h;b.lv=[[-d.w/2,-d.h/2],[d.w/2,-d.h/2],[d.w/2,d.h/2],[-d.w/2,d.h/2]]}
  else if(d.sh==='p'||d.sh==='t'){const n=d.sh==='t'?3:7,a0=S.rand()*6.28;b.lv=[];for(let i=0;i<n;i++){const a=a0+i*2*PI/n,r=d.r*(.9+S.rand()*.16);b.lv.push([cos(a)*r,sin(a)*r])}b.r=d.r}
  else b.r=d.r;
  b.br=b.lv?sqrt(max(...b.lv.map(v=>v[0]*v[0]+v[1]*v[1]))):b.r;
  const I=d.sh==='b'?b.m*(b.bw*b.bw+b.bh*b.bh)/12:b.m*b.br*b.br*.5;
  b.im=b.fix?0:1/b.m;b.ii=b.fix?0:1/I;if(o.heat!==undefined)b.heat=o.heat;if(o.rope)b.rope={...o.rope};if(o.stuck)b.stuck=o.stuck;
  verts(b);S.obs.push(b);return b}
function verts(b){if(!b.lv)return;const c=cos(b.a),s=sin(b.a);const L=b.lv,w=b.wv||(b.wv=L.map(()=>[0,0]));for(let i=0;i<L.length;i++){const v=L[i],q=w[i];q[0]=b.x+v[0]*c-v[1]*s;q[1]=b.y+v[0]*s+v[1]*c}}
const stat=b=>b.fix||b.stuck>0||b.held>=0;
const IM=b=>b.user?b.im:(b.fix||b.stuck>0||b.sleep)?0:b.im,II=b=>b.user?0:(b.fix||b.stuck>0||b.sleep)?0:b.ii;
function wake(b){if(b.sleep){b.sleep=false}b.idle=0}

/* ---------- touching ---------- */
const cs=[];
function add(a,b,nx,ny,pen,x,y){cs.push({a,b,nx,ny,pen,x,y,jn:0,jt:0})}
function circCirc(a,b){const dx=b.x-a.x,dy=b.y-a.y,r=a.r+b.r,d2=dx*dx+dy*dy;if(d2>=r*r)return;const d=sqrt(d2),nx=d?dx/d:1,ny=d?dy/d:0;add(a,b,nx,ny,r-d,a.x+nx*a.r,a.y+ny*a.r)}
function circPoly(c,p){
  const v=p.wv,n=v.length;let best=-1e9,bi=0;
  for(let i=0;i<n;i++){const p0=v[i],p1=v[(i+1)%n],ex=p1[0]-p0[0],ey=p1[1]-p0[1],l=len(ex,ey)||1,s=((c.x-p0[0])*ey-(c.y-p0[1])*ex)/l;if(s>c.r)return;if(s>best){best=s;bi=i}}
  const p0=v[bi],p1=v[(bi+1)%n],ex=p1[0]-p0[0],ey=p1[1]-p0[1],l=len(ex,ey)||1,nx=ey/l,ny=-ex/l;
  if(best>1e-6){const t=((c.x-p0[0])*ex+(c.y-p0[1])*ey)/(l*l);if(t<0||t>1){const q=t<0?p0:p1,dx=q[0]-c.x,dy=q[1]-c.y,d=len(dx,dy);if(d>=c.r)return;add(c,p,d?dx/d:-nx,d?dy/d:-ny,c.r-d,q[0],q[1]);return}}
  add(c,p,-nx,-ny,c.r-best,c.x-nx*min(c.r,best),c.y-ny*min(c.r,best))}
function axis(A,B){let best=-1e9,bi=0;const v=A.wv,n=v.length;
  for(let i=0;i<n;i++){const p0=v[i],p1=v[(i+1)%n],ex=p1[0]-p0[0],ey=p1[1]-p0[1],l=len(ex,ey)||1,nx=ey/l,ny=-ex/l;let m=1e9;for(const q of B.wv){const s=(q[0]-p0[0])*nx+(q[1]-p0[1])*ny;if(s<m)m=s}if(m>best){best=m;bi=i}if(best>0)return[best,bi]}
  return[best,bi]}
function polyPoly(A,B){
  const[sa,ia]=axis(A,B);if(sa>=0)return;const[sb,ib]=axis(B,A);if(sb>=0)return;
  let R=A,I=B,ri=ia,flip=false;if(sb>sa*.95+.001){R=B;I=A;ri=ib;flip=true}
  const v=R.wv,n=v.length,r0=v[ri],r1=v[(ri+1)%n],l=len(r1[0]-r0[0],r1[1]-r0[1])||1,tx=(r1[0]-r0[0])/l,ty=(r1[1]-r0[1])/l,nx=ty,ny=-tx;
  let k=0,md=1e9;const iv=I.wv,m=iv.length;for(let i=0;i<m;i++){const p0=iv[i],p1=iv[(i+1)%m],e=len(p1[0]-p0[0],p1[1]-p0[1])||1,d=((p1[1]-p0[1])*nx-(p1[0]-p0[0])*ny)/e;if(d<md){md=d;k=i}}
  let p=iv[k],q=iv[(k+1)%m];
  const clip=(ox,oy,cx,cy)=>{const dp=(p[0]-ox)*cx+(p[1]-oy)*cy,dq=(q[0]-ox)*cx+(q[1]-oy)*cy;if(dp<0&&dq<0)return false;if(dp*dq<0){const t=dp/(dp-dq),z=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];if(dp<0)p=z;else q=z}return true};
  if(!clip(r0[0],r0[1],tx,ty)||!clip(r1[0],r1[1],-tx,-ty))return;
  for(const z of[p,q]){const s=(z[0]-r0[0])*nx+(z[1]-r0[1])*ny;if(s<=0)flip?add(A,B,-nx,-ny,-s,z[0],z[1]):add(A,B,nx,ny,-s,z[0],z[1])}}
function touch(a,b){
  const dx=b.x-a.x,dy=b.y-a.y,r=(a.br||a.r)+(b.br||b.r);if(dx>r||dx<-r||dx*dx+dy*dy>r*r)return;
  if(a.held>=0||b.held>=0)return;if(!a.user&&!b.user&&(a.sleep||stat(a))&&(b.sleep||stat(b)))return;
  if(a.lv){if(b.lv)polyPoly(a,b);else{const n=cs.length;circPoly(b,a);for(let i=n;i<cs.length;i++){const c=cs[i];c.a=a;c.b=b;c.nx=-c.nx;c.ny=-c.ny}}}
  else if(b.lv)circPoly(a,b);else circCirc(a,b)}
function room(S,b){if(stat(b)||b.sleep)return;const R=b.br;
  if(b.x-R>S.L&&b.x+R<S.R&&b.y+R<H&&b.y-R>0)return;
  const roof=!(b.rope&&b.rope.y<0);if(b.lv)for(const q of b.wv){const x=q[0],y=q[1];if(x<S.L)add(b,null,-1,0,S.L-x,x,y);if(x>S.R)add(b,null,1,0,x-S.R,x,y);if(y>H)add(b,null,0,1,y-H,x,y);if(y<0&&roof)add(b,null,0,-1,-y,x,y)}
  else{const r=b.r;if(b.x-r<S.L)add(b,null,-1,0,S.L-b.x+r,b.x-r,b.y);if(b.x+r>S.R)add(b,null,1,0,b.x+r-S.R,b.x+r,b.y);if(b.y+r>H)add(b,null,0,1,b.y+r-H,b.x,b.y+r);if(b.y-r<0&&roof)add(b,null,0,-1,r-b.y,b.x,b.y-r)}}

/* ---------- one slice of physics ---------- */
function slice(S,h){
  const obs=S.obs,U=S.U;
  for(const b of obs){if(stat(b)||b.sleep)continue;b.vx+=S.gx*h;b.vy+=S.gy*h;if(b.ax)b.vx+=b.ax*h;if(b.y>S.water){const k=min(1,(b.y-S.water)/(b.br+.1));b.vy-=S.gy*h*k*(b.mat==='wood'||b.mat==='rope'||b.mat==='bamboo'||b.mat==='rubber'?1.35:b.mat==='ice'?1.15:.62);b.vx*=1-1.7*h;b.vy*=1-2.3*h;b.w*=1-1.5*h}if(S.belt&&b.y+b.br>H-.5)b.vx+=(S.belt-b.vx)*.04;b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.w*h;b.w*=.998;const sp=len(b.vx,b.vy);if(sp>26){b.vx*=26/sp;b.vy*=26/sp}if(b.w>24)b.w=24;if(b.w<-24)b.w=-24;
    if(b.rope){const R=b.rope,dx=b.x-R.x,dy=b.y-R.y,d=len(dx,dy);if(d>R.len){const nx=dx/d,ny=dy/d;b.x=R.x+nx*R.len;b.y=R.y+ny*R.len;const vn=b.vx*nx+b.vy*ny;if(vn>0){b.vx-=vn*nx;b.vy-=vn*ny}}b.vx*=.9985;b.vy*=.9985;b.a*=.985;b.w*=.97;if(b.y<-.9){b.y=-.9;b.vy=Math.max(0,b.vy)}}
    verts(b)}
  for(const f of U){if(f.pass){f.x+=f.vx*h;f.y=clamp(f.y+f.vy*h,f.r,H-f.r);continue}if(f.hang>0){f.vx*=.9;f.vy*=.9}else{f.vx+=S.ux*h;f.vy+=S.uy*h;if(f.y>S.water){f.vy-=S.uy*h*.8;f.vx*=1-.8*h;f.vy*=1-.8*h}}f.x+=f.vx*h;f.y+=f.vy*h;wallsUser(S,f)}
  cs.length=0;
  for(let i=0;i<obs.length;i++){const a=obs[i],qa=a.sleep||stat(a);for(let j=i+1;j<obs.length;j++){const b=obs[j];if(qa&&(b.sleep||stat(b)))continue;touch(a,b)}if(!qa)room(S,a)}
  for(const f of U)if(!f.pass&&!f.void)for(const b of obs){if(b.owner===f.i&&S.t-b.ownT<26)continue;if(b.owner>=0&&b.owner!==f.i&&S.t-b.ownT<60&&S.F[b.owner]?.side===f.side)continue;if(b.ghost===f.i)continue;touch(f,b)}
  for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++)if(!U[i].pass&&!U[j].pass&&!U[i].void&&!U[j].void&&!((U[i].thru||0)>S.t)&&!((U[j].thru||0)>S.t))touch(U[i],U[j]);
  for(const c of cs){const{a,b}=c;c.ax=c.x-a.x;c.ay=c.y-a.y;c.bx=b?c.x-b.x:0;c.by=b?c.y-b.y:0;
    const vax=a.vx-(a.w||0)*c.ay,vay=a.vy+(a.w||0)*c.ax,vbx=b?b.vx-(b.w||0)*c.by:0,vby=b?b.vy+(b.w||0)*c.bx:0,vn=(vbx-vax)*c.nx+(vby-vay)*c.ny;c.vn=-vn;
    if(c.vn>.7){if(a.sleep)wake(a);if(b&&b.sleep)wake(b)}
    c.ia=IM(a);c.ib=b?IM(b):0;c.ja=II(a);c.jb=b?II(b):0;
    const ra=c.ax*c.ny-c.ay*c.nx,rb=c.bx*c.ny-c.by*c.nx;c.k=c.ia+c.ib+ra*ra*c.ja+rb*rb*c.jb;
    const tx=-c.ny,ty=c.nx,qa=c.ax*ty-c.ay*tx,qb=c.bx*ty-c.by*tx;c.kt=c.ia+c.ib+qa*qa*c.ja+qb*qb*c.jb;
    const e=c.vn>1.2?max(a.rest||0,b?b.rest||0:0)*(a.user||(b&&b.user)?1:.8):0;c.bias=e*c.vn;c.mu=a.user||(b&&b.user)?.05:sqrt((a.mu??.4)*(b?b.mu??.4:.5))*S.slick}
  for(let it=0;it<7;it++)for(const c of cs){if(!c.k)continue;const{a,b,nx,ny}=c;
    let vx=(b?b.vx-(b.w||0)*c.by:0)-(a.vx-(a.w||0)*c.ay),vy=(b?b.vy+(b.w||0)*c.bx:0)-(a.vy+(a.w||0)*c.ax);
    let j=(c.bias-(vx*nx+vy*ny))/c.k,o=c.jn;c.jn=max(0,o+j);j=c.jn-o;push(c,-j*nx,-j*ny);
    vx=(b?b.vx-(b.w||0)*c.by:0)-(a.vx-(a.w||0)*c.ay);vy=(b?b.vy+(b.w||0)*c.bx:0)-(a.vy+(a.w||0)*c.ax);
    const tx=-ny,ty=nx;let jt=-(vx*tx+vy*ty)/(c.kt||1),ot=c.jt,mx=c.mu*c.jn;c.jt=clamp(ot+jt,-mx,mx);jt=c.jt-ot;push(c,-jt*tx,-jt*ty)}
  for(const c of cs){const{a,b}=c,k=c.ia+c.ib;if(!k)continue;const d=max(0,c.pen-.008)*.45/k;if(d<=0)continue;a.x-=c.nx*d*c.ia;a.y-=c.ny*d*c.ia;if(b){b.x+=c.nx*d*c.ib;b.y+=c.ny*d*c.ib}}
  for(const c of cs)if(c.vn>1.4){const k=(c.a.user?'u'+c.a.i:c.a.id)+'|'+(c.b?c.b.user?'u'+c.b.i:c.b.id:'w');const p=S.hits.get(k);if(!p||p.vn<c.vn)S.hits.set(k,c)}
  for(const f of U)if(!f.pass)inside(S,f);
  for(const b of obs)if(!stat(b)&&!b.sleep)verts(b)}
function push(c,jx,jy){const{a,b}=c;a.vx+=jx*c.ia;a.vy+=jy*c.ia;if(c.ja)a.w+=(c.ax*jy-c.ay*jx)*c.ja;if(b){b.vx-=jx*c.ib;b.vy-=jy*c.ib;if(c.jb)b.w-=(c.bx*jy-c.by*jx)*c.jb}}
function inside(S,f){f.x=clamp(f.x,S.L+f.r,S.R-f.r);f.y=clamp(f.y,f.r,H-f.r)}

/* ---------- users bounce ---------- */
function wallsUser(S,f){
  let hit=0,nx=0,ny=0;
  if(f.x<S.L+f.r){f.x=S.L+f.r;if(f.vx<0){nx=1;hit=-f.vx}}
  else if(f.x>S.R-f.r){f.x=S.R-f.r;if(f.vx>0){nx=-1;hit=f.vx}}
  if(f.y>H-f.r){f.y=H-f.r;if(f.vy>0&&f.vy>hit){nx=0;ny=-1;hit=f.vy}}
  else if(f.y<f.r){f.y=f.r;if(f.vy<0&&-f.vy>hit){nx=0;ny=1;hit=-f.vy}}
  if(!hit)return;
  const sp=len(f.vx,f.vy),pt=S.patch.length?patchAt(S,f,nx,ny):null,was=f.launched;
  if(f.launched>0&&hit>6.5)slam(S,f,hit,nx,ny,null,pt);
  if(pt)onPatch(S,f,pt,hit,nx,ny,was);
  else if(hit>2)ev(S,{e:'bounce',i:f.i,x:f.x-nx*f.r,y:f.y-ny*f.r,nx,ny,v:hit});
  if(ny<0)f.vy=-max(hit*.94,3.4+S.rand()*2.6);else if(ny>0)f.vy=max(hit*.9,1.2);else f.vx=nx*max(hit*.97,2.2);
  /* a bounce leans a little toward the other one, so they keep meeting */
  if(f.ctl){PILOT.wall(S,f,nx,ny,hit);return}
  if(!f.stun&&!f.launched){const o=f.o,d=norm(o.x-f.x,o.y-f.y),k=(.18+S.rand()*.34)*(f.want>0?.65+.6*f.want:max(-.35,.65+f.want*1.15)),s=len(f.vx,f.vy);let vx=f.vx*(1-k)+d[0]*s*k,vy=f.vy*(1-k)+d[1]*s*k;const r=turn(vx,vy,(S.rand()-.5)*.5);vx=r[0];vy=r[1];
    if(nx&&vx*nx<.8)vx=nx*(.8+S.rand()*1.5);if(ny&&vy*ny<.8)vy=ny*(1+S.rand()*2);f.vx=vx;f.vy=vy}}
/* parts of the walls, floor and ceiling that are no longer what they were. They do not care who steps on them */
function patchAt(S,f,nx,ny){let best=null;for(const p of S.patch)if(p.nx===nx&&p.ny===ny){const d=abs(nx?f.y-p.y:f.x-p.x);if(d<p.w+.3&&(!best||d<best[1]))best=[p,d]}return best&&best[0]}
function onPatch(S,f,p,v,nx,ny,was){if(S.t-p.hitT[f.i]<24||f.inv>2||S.over)return;p.hitT[f.i]=S.t;const by=p.by,x=f.x-nx*f.r,y=f.y-ny*f.r,o={by,kind:'surface',x,y,dx:nx,dy:ny,through:true};if(by!==f.i)f.lastBy=by;
  if(p.sharp>.25){hurt(S,f,(10+min(14,v)*2.8)*p.sharp,{...o,obj:'spikes',force:.4,stun:was>0?8:4});p.sharp*=.9}
  if(p.heat>.25)hurt(S,f,24*p.heat,{...o,obj:'hot',force:.3});else if(p.heat<-.25){hurt(S,f,14*-p.heat,{...o,obj:'cold',force:.2});f.chill=max(f.chill,90)}
  if(p.rest>.78){const k=was>0?1.5:1.25;f.vx*=k;f.vy*=k;if(was>0){f.launched=55;p.rest*=.97}ev(S,{e:'sprung',i:by,x,y,nx,ny})}
  ev(S,{e:'patch',i:f.i,by,x,y,nx,ny})}
function cruise(S,f){if(f.hang>0||f.launched>0)return;const s=len(f.vx,f.vy),v=f.cruise*(f.chill>0?.6:1)*(f.bound>0?.25:1)*(f.y>S.water?.82:1);
  if(!f.cruise)return;if(!f.act&&f.stun<=0){const o=f.o,dx=o.x-f.x,dy=o.y-f.y,d=len(dx,dy);const g=f.want>0?(d>2.4?.022+.05*f.want:0):d<7.5?f.want*(.022+.034*f.smart):.016;f.vx+=dx/d*g;f.vy+=dy/d*g*.65}
  if(s<.05){f.vx=(S.rand()-.5)*2;f.vy=-2;return}
  if(s<v*.85){const k=f.stun>0?1.004:1.03;f.vx*=k;f.vy*=k}else if(s>v*1.3){f.vx*=.975;f.vy*=.975}}

/* ---------- what a blow does ---------- */
const rouse=(S,f)=>{f.awoke=true;f.awake=f.awakeLen};
const ev=(S,e)=>{e.t=S.t;if(S.cause&&!('cz' in e))e.cz=S.cause.id;S.ev.push(e)};
/* whoever this one is facing; everybody on the other side; everybody else on this one */
const foe=(S,f)=>f.o,foes=(S,f)=>S.U.length===2&&f.o?[f.o]:S.U.filter(q=>q.side!==f.side),mates=(S,f)=>S.U.filter(q=>q!==f&&q.side===f.side),living=S=>{S.U=S.F.filter(f=>!f.out)};
const bump=(f,k,n=1)=>{f.n[k]=(f.n[k]||0)+n};
function check(S,ok,msg){if(!ok&&S.bad.length<40)S.bad.push(S.t+' '+msg)}
/* info: by, kind, x, y, dx, dy, force 0..1, stun, launch, obj */
function hurt(S,f,dmg,info){
  if(S.over&&S.t>S.over.t)return 0;if(S.lull>0)return 0;if(f.inv>0&&info.kind!=='pressure'||f.void){const w=shownBy(S,f);if(w&&info.by>=0&&info.by!==f.i)ev(S,{e:'avoid',i:f.i,by:info.by,own:w.id,kind:info.kind});return 0}
  const a=info.by>=0?S.F[info.by]:null;info.raw=dmg;if(f.out||f.phantom||a&&a!==f&&a.side===f.side)return 0;
  /* a quick user is sometimes simply not there any more */
  if(a&&a!==f&&f.stun<=0&&f.bound<=0&&f.hang<=0&&!f.act&&/^(punch|hammer|medium|longarm|spike|orb|weapon|object|ora|finger|touch)$/.test(info.kind)&&!f.kit.catches?.(f)&&S.rand()<f.evade){bump(f,'evade');f.vx-=(info.dy||0)*5*(S.rand()<.5?1:-1);f.vy-=2;ev(S,{e:'dodge',i:f.i,x:f.x,y:f.y});return 0}
  /* dk: whose strength is in this blow (a fist sent back through a ring carries its own thrower's, not the ring's) */
  {const dk=info.dk??(a&&a!==f?a.dealK:1);if(dk!==1){dmg*=dk;if(info.extra)info.extra*=dk}}if(f.takeK!==1){dmg*=f.takeK;if(info.extra)info.extra*=f.takeK}
  info.front=abs(info.dx||0)>.12&&info.dx*f.face<0;info.stun=info.stun||0;info.launch=info.launch||0;
  if(S.fury!==1){dmg*=S.fury;if(info.extra)info.extra*=S.fury}if(S.heat>1)dmg*=S.heat;let ex=(info.extra||0)*(S.heat>1?S.heat:1);
  if(f.guard>0&&info.front&&!info.through){if(!f.kit.ownGuard){dmg=(dmg-ex)*.35+ex*.6;ex*=.6}info.stun=floor(info.stun*.3);info.launch*=.3;info.blocked=true;bump(f,'blocked')}
  /* a Stand already standing in front catches part of what comes by hand, if its grades are up to it */
  else if(a&&a!==f&&info.front&&f.front>.7&&!f.kit.ownCover&&!info.through&&/^(punch|barrage|hammer|medium|longarm|weapon|orb|ora|touch)$/.test(info.kind)&&S.rand()<clamp((.1+.2*f.acc+.16*f.smart)*clamp(melee(S,f)/melee(S,a),.55,1.5),.04,.6)){dmg=(dmg-ex)*.6+ex;info.stun=floor(info.stun*.7);info.soak=.4;bump(f,'cover')}
  {const was=dmg;if(f.req?.struck)dmg=f.req.struck(S,f,dmg,info,a);if(f.kit.struck&&dmg>0)dmg=f.kit.struck(S,f,dmg,info);ex=was>0?ex*dmg/was:0}
  const c=f.chain;if(S.t-c.t>34)c.d=0;c.t=S.t;
  /* every blow lands whole, however long the beating (the user's rule: a big enough move is allowed to end it) */
  c.d+=dmg-ex;
  if(!S.train)f.hp-=dmg;bump(f,'taken',dmg);if(a&&a!==f)bump(a,'dealt',dmg);else bump(f,'self',a===f?dmg:0);if(info.kind==='place')bump(f,'place',dmg);
  if(info.stun&&f.calm<=0&&!(f.act&&(f.act.solid||(f.act.steady&&info.stun<12)))){f.stun=max(f.stun,floor(info.stun*f.stunK));drop(S,f,info)}
  if(info.launch){const k=info.launch*f.knock;f.vx=info.dx*k;f.vy=info.dy*k;f.launched=info.launch>9?60:0;f.hang=0}
  const cz=causeOf(S,info,f);if(cz&&info.launch)f.flung={cz,t:S.t};ev(S,{e:'hit',cz:cz?cz.id:undefined,own:shownBy(S,f)?.id,i:f.i,by:info.by,kind:info.kind,x:info.x,y:info.y,dx:info.dx||0,dy:info.dy||0,d:dmg,f:info.force||0,blocked:!!info.blocked,soak:info.soak||0,obj:info.obj,crit:!!info.crit,launch:info.launch||0,hp:f.hp/f.maxhp});
  if(!f.awoke&&!S.train&&f.hp>0&&f.hp<f.maxhp*f.awakeAt&&foe(S,f).hp/foe(S,f).maxhp>f.hp/f.maxhp+.07){rouse(S,f);f.inv=max(f.inv,24);f.stun=0;f.energy=min(100,f.energy+45);f.cd.barrage=min(f.cd.barrage||0,30);const o=foe(S,f),d=norm(o.x-f.x,o.y-f.y);if(len(o.x-f.x,o.y-f.y)<4.2){o.vx=d[0]*8;o.vy=d[1]*8-1.5;if(o.act)cancel(S,o)}if(f.act)cancel(S,f);f.kit.awaken?.(S,f);bump(f,'awake');ev(S,{e:'awaken',i:f.i,x:f.x,y:f.y})}
  S.mode?.hit?.(S,f,info,dmg,a);if(!f.last&&!S.train&&!S.over&&!f.kit.beast&&f.hp>0&&f.hp<f.maxhp*.1)corner(S,f);
  if(f.hp<f.maxhp*.1&&!S.over&&f.kit.brink?.(S,f,info))return dmg;
  if(f.hp<=0&&!S.over&&S.mode?.down?.(S,f,info)){f.hp=max(0,f.hp);return dmg}
  if(f.hp<=0&&!S.over&&(mates(S,f).some(q=>q.hp>0)||S.mode?.more?.(S,f))){if(!f.out)fall(S,f,info);return dmg}
  if(f.hp<=0&&!S.over){f.hp=0;S.over={t:S.t,win:1-f.side,by:info.kind,obj:info.obj||null,x:info.x,y:info.y,dx:info.dx||0,dy:info.dy||0};const l=max(13,info.launch||0);f.vx=(info.dx||0)*l;f.vy=(info.dy||0)*l-2;f.launched=90;f.stun=999;f.hang=0;drop(S,f,info)}
  else if(f.hp<=0&&S.over&&S.over.t===S.t&&S.over.win===f.side&&!mates(S,f).some(q=>q.hp>0)&&!S.mode?.more?.(S,f)){f.hp=0;S.over.win=-1}
  return dmg}
/* one of several is down; the rest go on without them */
function fall(S,f,info){settle(S,f);f.hp=0;f.out=S.t;living(S);const by=info.by>=0?S.F[info.by]:null;if(by)bump(by,'kills');ev(S,{e:'out',i:f.i,by:info.by,kind:info.kind,x:f.x,y:f.y,sx:f.sx,sy:f.sy,face:f.face,dx:info.dx||0,dy:info.dy||0});for(const q of S.U)if(q.o===f){if(q.act)cancel(S,q);face(S,q,true)}S.mode?.fallen?.(S,f,info)}
/* with more than one to choose from: the nearest, the weakest, and not always the same one everybody else is on */
function face(S,f,now){const L=foes(S,f);if(!L.length)return;if(!now&&(f.act||S.clash||S.stop||f.stun>0||f.bound>0))return;let best=null;for(const o of L){let s=len(o.x-f.x,o.y-f.y)+3*o.hp/o.maxhp+(o.inv>20?4:0)+(o===f.o?-1.2:0);for(const q of S.U)if(q!==f&&q.side===f.side&&q.o===o)s+=1.6;s+=S.rand()*1.4;if(!best||s<best.s)best={s,o}}if(best.o!==f.o){const was=f.o;f.o=best.o;f.kit.turned?.(S,f,best.o,was)}}
/* a tenth left: for ten seconds they do what they are like. Every one of these costs as much as it gives */
const CORNER={
 reckless:{deal:1.12,take:1.1,want:.6},
 careful:{deal:.94,react:-2,evade:.06,want:-.45},
 runner:{deal:.96,cruise:1.18,dodge:.8,want:-.7},
 bluff:{take:1.04,feint:1.7,dodge:.75,want:.1},
 maker:{deal:.94,pace:1.16,want:-.25}};
const nature=f=>{const c=f.spec.user?.corner||f.quirk.corner;if(CORNER[c])return c;const u=f.spec.user||{},v=k=>G_I[u[k]]??2;if(v('iq')<=1&&v('iq')<=v('strength'))return'careful';if(v('strength')<=1)return'reckless';if(v('speed')<=1)return'runner';return v('charm')<=1?'bluff':'maker'};
function corner(S,f){const n=nature(f),c=CORNER[n],w={deal:f.dealK,take:f.takeK,react:f.react,evade:f.evade,cruise:f.cruise,dodgeCd:f.dodgeCd,pace:f.pace,feint:f.quirk.feint};f.last={n,t:600,w};
 f.dealK*=c.deal||1;f.takeK*=c.take||1;f.react=max(4,f.react+(c.react||0));f.evade+=c.evade||0;f.cruise*=c.cruise||1;f.dodgeCd*=c.dodge||1;f.pace*=c.pace||1;if(c.feint)f.quirk={...f.quirk,feint:max(c.feint,f.quirk.feint||0)};f.wantT=0;bump(f,'cornered');ev(S,{e:'cornered',i:f.i,n,x:f.x,y:f.y})}
function uncorner(S,f){const l=f.last,w=l.w,c=CORNER[l.n];l.t=0;f.dealK/=c.deal||1;f.takeK/=c.take||1;f.react=w.react;f.evade-=c.evade||0;f.cruise/=c.cruise||1;f.dodgeCd/=c.dodge||1;f.pace/=c.pace||1;if(c.feint)f.quirk={...f.quirk,feint:w.feint}}
function cancel(S,f){const a=f.act;f.act=null;f.hang=0;f.guard=0;if(a){const P=f.ctl&&PILOT.act(f,a.n);if(P)P.end?.(S,f,a);else{ACTS[a.n]?.end?.(S,f,a);f.kit.acts?.[a.n]?.end?.(S,f,a)}}}
function drop(S,f){if(f.act)cancel(S,f);for(const b of S.obs)if(b.held===f.i&&!b.part){b.held=-1;b.owner=f.i;b.ownT=S.t;b.vx=f.vx*.4;b.vy=f.vy*.4;verts(b)}}
/* thrown into something */
function slam(S,f,v,nx,ny,b,pt){
  const d0=min(95,(v-5)*4.6*(b?1+b.sharp*.7+abs(b.heat)*.3:pt?.35+.65*min(1,pt.hard):1)),d=f.kit.cushion?f.kit.cushion(S,f,d0,nx,ny):d0;f.launched=0;ev(S,{e:'slam',i:f.i,x:f.x-nx*f.r,y:f.y-ny*f.r,nx,ny,v,mat:b?b.mat:'wall'});
  hurt(S,f,d,{by:f.lastBy,kind:'slam',x:f.x-nx*f.r,y:f.y-ny*f.r,dx:nx,dy:ny,force:clamp(v/18,0,1),stun:10,through:true});f.vx*=.6;f.vy*=.6;
  if(!b&&v>9&&S.obs.length<24&&S.place.chip!==false&&S.rand()<.7){for(let k=0;k<2;k++){const o=mk(S,S.place.chip||'chip',f.x-nx*(f.r-.3),f.y-ny*(f.r-.3),{vx:nx*(2+S.rand()*4)+(S.rand()-.5)*4,vy:ny*(2+S.rand()*3)-S.rand()*4,w:(S.rand()-.5)*10});o.ghost=f.i;o.ghostT=S.t+30}bump(f,'chips')}}
/* things take damage too */
function harm(S,b,d,by,x,y,dx=0,dy=0){
  if(b.dead||b.hp>1e8)return;b.hp-=d;b.cuts+=d;if(b.rope&&d>10&&b.rope.hp!==undefined){b.rope.hp-=d;if(b.rope.hp<=0)cut(S,b,by)}
  if(b.hp<=0)shatter(S,b,by,x,y,dx,dy)}
function cut(S,b,by=-1){if(!b.rope)return;ev(S,{e:'snap',x:b.x,y:b.y,rx:b.rope.x,ry:b.rope.y,type:b.type,id:b.id,by});b.rope=null;b.owner=by;b.ownT=by>=0?S.t-30:-999;wake(b)}
function shatter(S,b,by,x,y,dx,dy){
  if(b.dead)return;b.dead=true;ev(S,{e:'break',type:b.type,mat:b.mat,x:b.x,y:b.y,r:b.br,a:b.a,by,bw:b.bw,bh:b.bh});
  const bz=b.cause&&b.owner===b.cause.i&&by===b.owner?b.cause:null;if(T[b.type].boom)under(S,bz,()=>explode(S,b.x,b.y,by));if(T[b.type].puff){S.clouds.push({x:b.x,y:b.y,r:.4,R:2.1,t:330});ev(S,{e:'puff',x:b.x,y:b.y})}
  for(const[t,n]of T[b.type].f||[])for(let k=0;k<n;k++){if(S.obs.length>26)break;const a=S.rand()*6.28,r=b.br*.45,o=mk(S,t,b.x+cos(a)*r,b.y+sin(a)*r,{a:S.rand()*6.28,vx:b.vx*.6+cos(a)*(2+S.rand()*3)+dx*4,vy:b.vy*.6+sin(a)*(2+S.rand()*3)+dy*4-2,w:(S.rand()-.5)*14,gen:b.gen+1});o.owner=by;o.ownT=S.t-18;if(bz){o.cause=bz;o.causeT=o.ownT}o.heat=b.heat;confine(S,o)}
  if(b.holds)for(const q of S.obs)wake(q);
  for(const q of S.obs)if(!q.dead&&abs(q.x-b.x)<b.br+2)wake(q)}
function confine(S,b){const m=b.br;b.x=clamp(b.x,S.L+m,S.R-m);b.y=clamp(b.y,m,H-m);verts(b)}
function explode(S,x,y,by){
  ev(S,{e:'boom',x,y,by});const R=3.5;for(const f of S.U)f.kit.dent?.(S,f,null,x,y,R,130,false);
  for(const f of S.U){const dx=f.x-x,dy=f.y-y,d=len(dx,dy);if(d<R+f.r){const k=1-clamp((d-f.r)/R,0,1),n=norm(dx,dy);f.lastBy=by;hurt(S,f,40+80*k,{by,kind:'place',obj:'gas',x:f.x-n[0]*.5,y:f.y-n[1]*.5,dx:n[0],dy:n[1]-.2,force:1,stun:22,launch:9+7*k})}}
  for(const b of S.obs){if(b.dead||b.fix)continue;const dx=b.x-x,dy=b.y-y,d=len(dx,dy);if(d<R+b.br&&d>0){const k=1-clamp(d/(R+b.br),0,1),n=norm(dx,dy);if(b.rope)cut(S,b,by);wake(b);b.stuck=0;b.vx+=n[0]*14*k;b.vy+=n[1]*14*k-3*k;b.w+=(S.rand()-.5)*14;b.heat=max(b.heat,.7*k);b.owner=by;b.ownT=S.t-30;harm(S,b,70*k,by,b.x,b.y,n[0],n[1])}}}
/* somebody's own explosion: theirs to set off, and not entirely safe for them */
function blast(S,x,y,R,d,by,o={}){ev(S,{e:'blast',x,y,by,R});const a=S.F[by];for(const q of foes(S,a))q.kit.dent?.(S,q,a,x,y,R,d*1.1,false);
 for(const f of S.U){const own=f.i===by;if(!own&&f.side===a.side||own&&o.safe)continue;const dx=f.x-x,dy=f.y-y,l=len(dx,dy);if(l>=R+f.r)continue;const k=1-clamp((l-f.r)/R,0,1),n=l>.05?norm(dx,dy):[a.face,0],v=d*(.4+.6*k)*(own?.3:1);if(!own)f.lastBy=by;hurt(S,f,v,{by,kind:o.kind||'bomb',obj:o.obj,x:f.x-n[0]*.5,y:f.y-n[1]*.5,dx:n[0],dy:n[1]-.2,force:1,stun:18,launch:(own?4:8)+7*k,through:true})}
 for(const b of S.obs){if(b.dead||b.fix||b.held>=0)continue;const dx=b.x-x,dy=b.y-y,l=len(dx,dy);if(l<R+b.br&&l>0){const k=1-clamp(l/(R+b.br),0,1),n=norm(dx,dy);if(b.rope)cut(S,b,by);wake(b);b.stuck=0;b.vx+=n[0]*13*k;b.vy+=n[1]*13*k-3*k;b.w+=(S.rand()-.5)*14;b.heat=max(b.heat,.5*k);b.owner=by;b.ownT=S.t-30;harm(S,b,60*k,by,b.x,b.y,n[0],n[1])}}}
function contact(S,c){
  let{a,b}=c,nx=c.nx,ny=c.ny;const v=c.vn;
  if(b&&b.user&&!a.user){[a,b]=[b,a];nx=-nx;ny=-ny}
  /* someone flung past through rings goes by, not into, the other */
  if(a.user&&b&&b.user&&((a.thru||0)>S.t||(b.thru||0)>S.t))return;
  if(a.user&&b&&b.user){if(v>4){ev(S,{e:'knock',x:c.x,y:c.y,v});
   /* the users themselves run into each other: this, and not being thrown about, is what their strength is for */
   if(a.side!==b.side&&!S.clash&&S.t>S.bodyT&&a.hang<=0&&b.hang<=0&&!S.over){S.bodyT=S.t+45;for(const f of[a,b]){const o=f===a?b:a,k=f===a?-1:1,q=o.str/f.str;f.vx+=nx*k*3.2*q;f.vy+=ny*k*3.2*q;f.lastBy=o.i;hurt(S,f,7*o.str*o.str,{by:o.i,kind:'body',x:c.x,y:c.y,dx:nx*k,dy:ny*k,force:.15});bump(o,'body')}}
   if(a.side!==b.side)for(const f of[a,b]){const o=f===a?b:a;if(f.launched>0&&v>7){const h=min(60,(v-5)*5);f.launched=0;hurt(S,f,h,{by:o.i,kind:'slam',x:c.x,y:c.y,dx:f===a?-nx:nx,dy:f===a?-ny:ny,force:.5,stun:8,through:true})}}}return}
  if(a.user){const f=a;if(b.dead)return;
    /* (nx,ny) points from the user into the thing: how fast is the thing itself coming? */
    const own=-(b.pvx*nx+b.pvy*ny),by=b.owner>=0&&b.owner!==f.i?b.owner:b.owner===f.i?f.i:-1;
    if(b.stuck>0&&b.type!=='shelf'&&!b.keep){b.stuck=0;wake(b)}
    if(T[b.type].kick){if(S.t-b.hitT[f.i]<10)return;b.hitT[f.i]=S.t;const was=f.launched>0&&f.stun>=0&&f.lastBy>=0&&f.lastBy!==f.i,k=was?15:9.5;f.vx=-nx*k;f.vy=-ny*k;f.hang=0;ev(S,{e:'bumper',i:f.i,x:b.x,y:b.y,id:b.id,hard:was});if(was){f.launched=50;hurt(S,f,14,{by:f.lastBy,kind:'slam',x:c.x,y:c.y,dx:-nx,dy:-ny,force:.3,stun:5,through:true})}return}
    if(own>3&&S.t-b.hitT[f.i]>22&&b.im){
      b.hitT[f.i]=S.t;const s=sqrt(b.m),k=own-2.4;let d=min(150,k*s*2.2*(1+b.sharp*.95+abs(b.heat)*.5));
      if(b.sharp>.5)d=max(d,k*2.2);const heavy=clamp(b.m*own/90,0,1);
      f.lastBy=by;const got=hurt(S,f,d,{by,kind:by<0?'place':'object',obj:b.type,ob:b,x:c.x,y:c.y,dx:-nx,dy:-ny,force:clamp(d/110,.1,1),stun:d>14?6+floor(heavy*14):0,launch:heavy>.45?6+heavy*7:0});
      if(by>=0&&by!==f.i)bump(S.F[by],'objHits');if(b.heat<-.4&&got>0)f.chill=max(f.chill,70);
      harm(S,b,own*1.6/(b.hard+.2),by,c.x,c.y,-nx,-ny)}
    else if(f.launched>0&&v>6.5)slam(S,f,v,-nx,-ny,b);
    if(v>4&&!b.fix)ev(S,{e:'thud',mat:b.mat,v,m:b.m,x:c.x,y:c.y});else if(v>3&&b.fix)ev(S,{e:'bounce',i:f.i,x:c.x,y:c.y,nx:-nx,ny:-ny,v,mat:b.mat});
    if(f.launched>0||v>8)harm(S,b,v*1.5/(b.hard+.25),f.lastBy,c.x,c.y,nx,ny);return}
  if(b&&(T[a.type].kick||T[b.type].kick)){const k=T[a.type].kick,q=k?b:a,m=k?a:b,s=k?1:-1;if(!q.fix&&q.held<0){q.vx=nx*s*12.5;q.vy=ny*s*12.5;q.w+=(S.rand()-.5)*10;ev(S,{e:'bumper',i:-1,x:m.x,y:m.y,id:m.id})}return}
  const d=(x,o)=>max(0,v-4.2)*(o?min(2.4,sqrt(o.m/x.m)*1.15)*(1+o.sharp*.5):1)*1.75/(x.hard+.2);
  if(!a.dead&&v>3){ev(S,{e:'thud',mat:a.mat,v,m:a.m,x:c.x,y:c.y,o:b?b.mat:'wall'})}
  if(!b){if(T[a.type].stick&&v>7.5&&!a.dead&&S.rand()<.6){a.stuck=240+floor(S.rand()*240);a.vx=a.vy=a.w=0;ev(S,{e:'stick',x:c.x,y:c.y,type:a.type,id:a.id})}harm(S,a,d(a),a.owner,c.x,c.y,0,0);return}
  if(a.rope&&b.sharp>.4&&v>4)cut(S,a,b.owner);if(b.rope&&a.sharp>.4&&v>4)cut(S,b,a.owner);
  /* heat moves between things that touch */
  if(abs(a.heat-b.heat)>.3){const k=(b.heat-a.heat)*.06;a.heat+=k;b.heat-=k}
  if(v>3){const oa=a.owner,ob=b.owner;harm(S,a,d(a,b),ob,c.x,c.y,-nx,-ny);harm(S,b,d(b,a),oa,c.x,c.y,nx,ny)}
  if(v>5){if(a.owner>=0&&!b.fix&&b.owner<0){b.owner=a.owner;b.ownT=S.t-30;if(a.cause&&a.owner===a.cause.i){b.cause=a.cause;b.causeT=b.ownT}}else if(b.owner>=0&&!a.fix&&a.owner<0){a.owner=b.owner;a.ownT=S.t-30;if(b.cause&&b.owner===b.cause.i){a.cause=b.cause;a.causeT=a.ownT}}}}

/* a burst sack hangs in the air: nobody inside thinks straight */
function clouds(S){for(const c of S.clouds){c.t--;c.r=min(c.R,c.r+.06);for(const f of S.U)if(len(f.x-c.x,f.y-c.y)<c.r+.2&&(S.t+f.i*9)%26===0&&!S.over){f.think=max(f.think,12);f.energy=max(0,f.energy-2);ev(S,{e:'sneeze',i:f.i,x:f.x,y:f.y})}}S.clouds=S.clouds.filter(c=>c.t>0)}
/* ---------- fighters ---------- */
function fighter(S,i,spec,kit,quirk,side=i,rank=0){
  const p=spec.stand||{},u=spec.user||{},rev=side?-1:1;
  const f={user:true,i,side,rank,out:0,kit,quirk:quirk||{},spec,x:W/2-rev*(5.4+(rank%2)*1.7-(rank>1?.9:0)),y:4.4-(rank%2)*2.1+(rank>1?1.5:0),vx:0,vy:0,r:UR,im:1/6,ii:0,w:0,rest:.86,mu:.05,face:rev,
    sx:W/2-rev*6.6,sy:3.8,svx:0,svy:0,act:null,stun:0,inv:0,calm:0,guard:0,hang:0,launched:0,chill:0,bound:0,lastBy:-1,stunT:0,
    energy:60,cd:{},think:0,tries:{},avoid:{},chain:{d:0,t:-99},bindOk:0,n:{},k:{},awoke:false,awake:0,fists:0,dealK:1,takeK:1,last:null,void:0,req:null};
  f.pw=grade(p.power,[1.24,1.12,1,.89,.78],1.4);f.gap=grade(p.speed,[4,4.5,5,6,8],3);f.wind=grade(p.speed,[7,9,11,14,18],5);f.reach=grade(p.range,[4.2,3.5,2.95,2.5,2.05],5.2);
  f.regen=grade(p.persist,[15.5,12.2,9.2,7.2,5.4],20)/60;f.bLen=grade(p.persist,[126,108,92,76,60],150);f.hold=grade(p.persist,[1.3,1.15,1,.88,.76]);
  f.acc=grade(p.precision,[.92,.85,.76,.66,.55],.97);f.err=grade(p.precision,[.045,.085,.14,.21,.3],.02);f.crit=grade(p.precision,[.14,.11,.08,.05,.03]);
  f.awakeLen=grade(p.potential,[780,640,520,400,300],960);f.awakeK=grade(p.potential,[1.48,1.36,1.26,1.17,1.1]);f.awakeAt=grade(p.potential,[.37,.335,.3,.27,.24],.42);
  f.str=grade(u.strength,[1.3,1.15,1,.86,.74]);f.knock=grade(u.strength,[.84,.92,1,1.06,1.13]);f.cruise=grade(u.speed,[7.4,6.8,6.2,5.7,5.2],8.2);f.dodgeCd=grade(u.speed,[110,135,160,190,225]);
  f.react=grade(u.iq,[7,10,13,17,21],5);f.smart=grade(u.iq,[.92,.78,.64,.5,.36],.98);f.knows=grade(u.iq,[7,6,6,5,4],7);
  f.maxhp=grade(u.endurance,[1400,1330,1260,1195,1130],1550);f.stunK=grade(u.endurance,[.84,.92,1,1.06,1.12]);f.charm=grade(u.charm,[15,11,8,4,0],18);
  f.evade=grade(u.speed,[.15,.1,.06,.03,.01],.2);f.spd=grade(p.speed,[1.2,1.1,1,.9,.8],1.35);f.cad=1/f.spd;
  /* close-range worth: power first, then how fast the blows come, then how cleanly they land. Only the Stand's own grades: how strong its user is has nothing to do with it */
  f.hand=f.pw*f.pw*sqrt(5/f.gap)*(.72+.37*f.acc);f.front=0;f.want=0;f.wantT=0;f.temper=kit.temper||0;
  f.pace=grade(p.persist,[1.16,1.08,1,.92,.85],1.25);
  /* a short-armed Stand has to go and get it; a long-armed one can wait */
  f.temper+=clamp((2.95-f.reach)*.3,-.35,.3);f.hp=f.maxhp;f.think=30;kit.init?.(S,f);return f}
const melee=(S,f)=>f.hand*(.8+.2*f.energy/100)*(f.awake>0?f.awakeK:1)*(f.chill>0?.92:1)*(f.kit.edge?f.kit.edge(S,f):1);
const dist=(f,o)=>len(o.x-f.x,o.y-f.y),gapTo=(f,o)=>dist(f,o)-o.r;
const busy=f=>f.act||f.stun>0||f.bound>0;
function begin(S,f,n,o={}){f.act={n,t:0,...o};bump(f,'a:'+n);const A=f.ctl&&PILOT.act(f,n)||ACTS[n]||f.kit.acts?.[n];A.start?.(S,f,f.act);return f.act}
/* what they want right now: above 0 closes in, below 0 keeps away. Read from the grades, the state of things and the Stand's own temper; a sharper user reads it better. */
function mood(S,f){const o=foe(S,f),r=melee(S,f)/melee(S,o);let w=f.temper+(r-1)*1.5+(f.hp/f.maxhp-o.hp/o.maxhp)*.45+(humanoid(f)?(ready(f,'barrage')&&f.energy>=32?.16:-.2):0)+(humanoid(o)&&!ready(o,'barrage')?.12:0)+(f.awake>0?.35:0);
  if(o.stun>0||o.bound>0)w+=.4;if(f.kit.mood)w+=f.kit.mood(S,f,o);if(f.quirk.mood)w+=f.quirk.mood(S,f,o);if(f.last&&f.last.t>0)w+=CORNER[f.last.n].want;w+=(S.rand()-.5)*1.5*(1.05-f.smart);f.want=clamp(w,-1,1);f.wantT=14+f.react*2+floor(S.rand()*16);if(S.mode?.mood)f.want=clamp(f.want+S.mode.mood(S,f,o),-1,1)}
const ready=(f,k)=>!(f.cd[k]>0);
const spend=(f,n)=>{f.energy-=n};
/* did it work? some users stop trying what keeps failing */
function learn(S,f,id,ok){const q=f.tries;if(ok)q[id]=0;else{q[id]=(q[id]||0)+1;if(f.quirk.adapt&&q[id]>=2){q[id]=0;f.avoid[id]=S.t+420;ev(S,{e:'adapt',i:f.i,id})}}}
/* shared aim: lead the target and lift for the fall */
function aim(S,f,x,y,o,sp,err=1){let t=len(o.x-x,o.y-y)/sp;const tx=o.x+o.vx*t*.75,ty=o.y+o.vy*t*.75;t=len(tx-x,ty-y)/sp;const d=norm(tx-x-.5*S.gx*t*t,ty-y-.5*S.gy*t*t);return turn(d[0],d[1],(S.rand()+S.rand()-1)*f.err*err)}
function launch(S,f,b,dx,dy,sp){b.held=-1;b.part=0;b.stuck=0;wake(b);b.owner=f.i;b.ownT=S.t;b.vx=dx*sp;b.vy=dy*sp;b.w=(S.rand()-.5)*16;b.fly=0;if(has(b,'long')||b.sharp>.6)b.w*=.25;verts(b)}
const throwSpeed=(f,b)=>clamp(23*f.pw/sqrt(.6+b.m*.34),5.5,21);
/* anything heavy or fast heading for me */
function threat(S,f){let best=null;for(const b of S.obs){if(b.dead||stat(b)||b.sleep)continue;const v=len(b.vx,b.vy);if(v<6.5||b.fly<f.react)continue;if(b.owner===f.i&&S.t-b.ownT<40)continue;if(b.alt&&b.alt.p==='clear'&&b.clear>.5&&b.owner!==f.i)continue;
    const dx=f.x-b.x,dy=f.y-b.y,rvx=b.vx-f.vx,rvy=b.vy-f.vy,vv=rvx*rvx+rvy*rvy,t=(dx*rvx+dy*rvy)/vv;if(t<.06||t>.75)continue;const mx=dx-rvx*t,my=dy-rvy*t;if(len(mx,my)>f.r+b.br+.15)continue;
    const d=v*sqrt(b.m)*(1+b.sharp);if(!best||d>best.d)best={b,t,d,v}}return best}
/* blows land on whatever is in the way as well: things, and what the other one has built */
function smash(S,f,x,y,r,dx,dy,p){for(const o of foes(S,f))o.kit.dent?.(S,o,f,x,y,r,p*1.5,true);for(const b of S.obs){if(b.dead||b.held>=0)continue;if(len(b.x-x,b.y-y)>r+b.br)continue;if(b.rope&&p>14)b.rope.hp!==undefined&&harm(S,b,0,f.i,x,y);wake(b);if(b.stuck>0&&p>10)b.stuck=0;if(!b.fix){const k=p/(1.2+b.m);b.vx+=dx*k;b.vy+=dy*k-.3*k;b.w+=(S.rand()-.5)*k;b.owner=f.i;b.ownT=S.t-10;b.fly=0}harm(S,b,p*.9/(b.hard+.35)*.5,f.i,x,y,dx,dy)}}
function strike(S,f,o,{dmg,kind='punch',stun=10,launch:la=0,force=.4,x,y,through,crit=true,extra=0,kept=0}){
  /* force CLAYMORE kept simply makes this blow heavier: it is base damage now, and everything that acts on a blow acts on it */
  if(kept){dmg+=kept;extra=max(0,extra-kept)}
  const d=norm(o.x-f.x,o.y-f.y);let c=false;if(crit&&S.rand()<f.crit){dmg*=1.6;c=true;stun+=6}
  const X=x??o.x-d[0]*o.r*.7,Y=y??o.y-d[1]*o.r*.7;o.lastBy=f.i;
  return hurt(S,o,dmg*(f.awake>0?f.awakeK:1)+extra,{extra,by:f.i,kind,x:X,y:Y,dx:d[0],dy:d[1]-(la?.18:0),stun,launch:la,force,through,crit:c})}

/* ---------- what anyone can do ---------- */
const ACTS={
 punch:{ // wind up, dart in, hit
  start(S,f,a){a.w=max(4,(a.w||f.wind)-(f.front>.7?2:0));a.reach=a.reach||f.reach;a.dmg=a.dmg||33*f.pw;f.cd.punch=(a.cdn||46)*f.cad;spend(f,a.cost??4);ev(S,{e:'wind',i:f.i,kind:a.kind||'punch',w:a.w})},
  step(S,f,a){const o=foe(S,f),d=norm(o.x-f.x,o.y-f.y);
   if(a.t<a.w+2&&gapTo(f,o)>.5){f.vx+=d[0]*.42;f.vy+=d[1]*.36}
   if(a.t<a.w){f.tx=f.x-d[0]*1.3;f.ty=f.y-d[1]*1.1-.3;f.sk=260}
   else{const k=min(gapTo(f,o)-.2,a.reach);f.tx=f.x+d[0]*max(.6,k);f.ty=f.y+d[1]*max(.6,k);f.sk=1500}
   if(a.t===a.w+2){ev(S,{e:'swing',i:f.i,kind:a.kind||'punch',x:f.sx,y:f.sy,dx:d[0],dy:d[1]});f.kit.swing?.(S,f,a,o,d);
    if(gapTo(f,o)<=a.reach+.55){
     if(o.kit.parry&&o.kit.parry(S,o,f,a)){learn(S,f,a.kind||'punch',false)}
     else{const extra=o.inv>0?0:f.kit.release?.(S,f,a)||0,h=strike(S,f,o,{dmg:a.dmg,kind:a.kind||'punch',stun:(a.stun??11)+(o.front<.3?2:0)+floor(min(12,extra/9)),launch:a.launch?a.launch+min(7,extra/14):extra>34&&!a.hold?5+min(8,extra/15):0,through:a.through,force:a.force??(.35+min(.5,extra/120)),extra,kept:extra});if(extra)f.kit.landed?.(S,f,h>0);bump(f,'punchHit');learn(S,f,a.kind||'punch',h>a.dmg*.4);a.hit?.(S,f,o,h);if(!a.launch&&!a.hold&&h>0){o.vx+=d[0]*4.2*f.pw;o.vy+=d[1]*3.4}}}
    else{learn(S,f,a.kind||'punch',false);ev(S,{e:'whiff',i:f.i,x:f.x+d[0]*a.reach,y:f.y+d[1]*a.reach})}
    smash(S,f,f.x+d[0]*a.reach*.8,f.y+d[1]*a.reach*.8,.6,d[0],d[1],16*f.pw)}
   return a.t>a.w+12}},
 barrage:{
  start(S,f,a){f.cd.barrage=430;spend(f,30);a.len=floor(f.bLen*(f.awake>0?1.15:1));a.n=a.n;a.hits=0;a.ph=0;a.p=0;a.solid=true;ev(S,{e:'barrage',i:f.i})},
  step(S,f,a){const o=foe(S,f),d=norm(o.x-f.x,o.y-f.y),g=gapTo(f,o);
   f.tx=f.x+d[0]*clamp(g-.35,.7,f.reach+.8);f.ty=f.y+d[1]*clamp(g-.35,.7,f.reach+.8);f.sk=900;f.hang=2;
   if(a.ph===0){ // the dart
    if(g>f.reach+1.4&&a.t>6){learn(S,f,'barrage',false);f.cd.barrage=150;ev(S,{e:'whiff',i:f.i,x:f.sx,y:f.sy});return true}
    if(a.t>=11){
     const free=!S.clash&&!f.phantom&&!o.phantom,mutual=free&&o.act&&o.act.n==='barrage'&&o.act.ph<=1&&o.o===f,answer=free&&!mutual&&!o.ctl&&(o.o===f||!o.act)&&humanoid(o)&&!o.stun&&!(o.act&&o.act.n==='clash')&&ready(o,'barrage')&&o.energy>=28&&S.rand()<.12+.3*(o.smart-.3);
     if(mutual||answer){if(answer){if(o.act)cancel(S,o);o.o=f;begin(S,o,'barrage')}clash(S,f,o);return false}
     a.ph=1;a.p=0}}
   else if(a.ph===1){a.p++;
    if(floor(a.p/f.gap)>floor((a.p-1)/f.gap)){f.fists++;const jx=(S.rand()-.5)*1.3,jy=(S.rand()-.5)*1.5,x=o.x-d[0]*o.r*.55+jx*abs(d[1])+jx*.4,y=o.y-d[1]*o.r*.55+jy;
     if(!a.sure&&o.kit.parryFist&&g<f.reach+1.1&&o.kit.parryFist(S,o,f,x,y,7.1*f.pw)){if(S.over||f.act!==a)return true}
     else if(g<f.reach+1.1&&(S.rand()<f.acc||a.sure)){const b=o.hp;strike(S,f,o,{dmg:7.1*f.pw,kind:'barrage',stun:7,force:.16,x,y,crit:S.rand()<.4});a.hits++;bump(f,'barrageHit');o.hang=4;o.vx=o.vx*.5+d[0]*.5;o.vy=o.vy*.5+d[1]*.4-.1;if(S.over)return true}
     else ev(S,{e:'graze',i:f.i,x,y,dx:d[0],dy:d[1]});
     if(a.p%15===0)smash(S,f,o.x+d[0]*.8,o.y+d[1]*.8,.7,d[0],d[1],12*f.pw)}
    if(g>f.reach+2.1){learn(S,f,'barrage',a.hits>4);return true}
    /* the one being hit may tear free */
    if(!a.sure&&a.p%16===0&&a.p>20&&o.calm<=0&&S.rand()<.09+.11*o.smart){ev(S,{e:'break free',i:o.i,x:o.x,y:o.y});o.stun=0;o.hang=0;o.calm=40;bump(o,'free');
      if(ready(o,'dodge')){o.cd.dodge=o.dodgeCd;const s=S.rand()<.5?1:-1;o.vx=-d[1]*s*9+d[0]*3;o.vy=d[0]*s*9-2;o.inv=14;ev(S,{e:'dodge',i:o.i,x:o.x,y:o.y})}
      else{o.vx=d[0]*9;o.vy=d[1]*9-2;f.vx=-d[0]*4;f.vy=-d[1]*4}learn(S,f,'barrage',a.hits>8);return true}
    if(a.p>=a.len){a.ph=2;a.p=0;ev(S,{e:'windfin',i:f.i})}}
   else{a.p++;f.tx=f.x-d[0]*.9;f.ty=f.y-d[1]*.9-.5;if(a.p<12){if(a.hits>3&&g<f.reach+1.4)o.hang=3}
    else{f.tx=f.x+d[0]*(g+.3);f.ty=f.y+d[1]*(g+.3);f.sk=2200}
    if(a.p===14){if(g<f.reach+1.4&&!o.inv&&!(!a.sure&&o.kit.parry&&o.kit.parry(S,o,f,{n:'barrage',kind:'finish',dmg:30*f.pw,stun:16,launch:13,hard:.6}))){const ex=f.kit.release?.(S,f,a)||0;o.calm=0;const h=strike(S,f,o,{dmg:30*f.pw,extra:ex,kept:ex,kind:'finish',stun:16,launch:14.5*(.85+f.pw*.18)+min(5,ex/18),force:1});if(ex)f.kit.landed?.(S,f,h>0);bump(f,'finish');learn(S,f,'barrage',true);smash(S,f,o.x+d[0],o.y+d[1],1,d[0],d[1],30*f.pw)}else ev(S,{e:'whiff',i:f.i,x:f.sx,y:f.sy})}
    if(a.p>24)return true}
   return false}},
 clash:{step(S,f,a){f.hang=3;f.inv=2;const o=foe(S,f),d=norm(o.x-f.x,o.y-f.y),c=S.clash;if(!c)return true;f.tx=c.x-d[0]*1.15;f.ty=c.y-d[1]*1.15;f.sk=900;return false},end(S,f){if(S.clash)S.clash=null}},
 guard:{start(S,f,a){f.cd.guard=105;spend(f,8);a.len=a.len||floor(34+10*f.hold);ev(S,{e:'guard',i:f.i})},step(S,f,a){f.guard=2;f.tx=f.x+f.face*.95;f.ty=f.y-.1;f.sk=900;return a.t>a.len},end(S,f){f.guard=0}},
 dodge:{start(S,f,a){f.cd.dodge=f.dodgeCd;f.inv=13;f.vx=a.dx*9.4;f.vy=a.dy*9.4;ev(S,{e:'dodge',i:f.i,x:f.x,y:f.y})},step(S,f,a){return a.t>10}},
 feint:{start(S,f,a){f.cd.feint=260;const s=S.rand()<.5?1:-1,o=foe(S,f),d=norm(o.x-f.x,o.y-f.y);f.vx=-d[1]*s*8+d[0]*1.5;f.vy=d[0]*s*8+d[1]*1.5;o.think=max(o.think,16);ev(S,{e:'feint',i:f.i,x:f.x,y:f.y});bump(f,'feint')},step(S,f,a){const o=foe(S,f),d=norm(o.x-f.x,o.y-f.y);f.tx=f.x+d[0]*1.5;f.ty=f.y+d[1]*1.5;f.sk=600;return a.t>9}},
 throw:{start(S,f,a){f.cd.throw=125;spend(f,9);const b=a.b;b.held=f.i;b.sleep=false;if(b.rope)cut(S,b,f.i);b.stuck=0;a.hx=b.x;a.hy=b.y;ev(S,{e:'grab',i:f.i,x:b.x,y:b.y,type:b.type})},
  step(S,f,a){const b=a.b,o=foe(S,f);if(b.dead||b.held!==f.i)return true;const k=min(1,a.t/10),hx=f.x-f.face*.4,hy=f.y-1.5;b.x=a.hx+(hx-a.hx)*k;b.y=a.hy+(hy-a.hy)*k;b.a+=.12*f.face;verts(b);f.tx=b.x-f.face*.5;f.ty=b.y+.4;f.sk=700;
   if(a.t===18+floor(b.m*.5)){const sp=throwSpeed(f,b),d=aim(S,f,b.x,b.y,o,sp);confine(S,b);launch(S,f,b,d[0],d[1],sp);bump(f,'throws');ev(S,{e:'throw',i:f.i,x:b.x,y:b.y,type:b.type,dx:d[0],dy:d[1],v:sp,m:b.m});f.tx=f.x+d[0]*2;f.ty=f.y+d[1]*2;f.sk=1500}
   return a.t>30+floor(b.m*.5)},
  end(S,f,a){if(a.b.held===f.i){a.b.held=-1;verts(a.b)}}}};
/* not at them: at what they have built */
ACTS.wreck={start(S,f,a){a.w=max(5,f.wind);f.cd.punch=46*f.cad;spend(f,4);ev(S,{e:'wind',i:f.i,kind:'punch',w:a.w})},
 step(S,f,a){const o=foe(S,f),c=o.kit.target?.(S,o,f);if(!c&&a.t<a.w)return true;if(c){a.x=c.x;a.y=c.y}const d=norm(a.x-f.x,a.y-f.y),l=len(a.x-f.x,a.y-f.y);
  if(a.t<a.w){f.tx=f.x-d[0]*1.2;f.ty=f.y-d[1]-.3;f.sk=260}else{f.tx=f.x+d[0]*min(l,f.reach);f.ty=f.y+d[1]*min(l,f.reach);f.sk=1500}
  if(a.t===a.w+2){ev(S,{e:'swing',i:f.i,kind:'punch',x:f.sx,y:f.sy,dx:d[0],dy:d[1],at:[a.x,a.y]});if(c&&l<f.reach+c.r+.6){bump(f,'wreck');o.kit.dent?.(S,o,f,a.x,a.y,.5,62*f.pw*(f.awake>0?f.awakeK:1),true)}smash(S,f,a.x,a.y,.4,d[0],d[1],12*f.pw)}
  return a.t>a.w+11}};
const humanoid=f=>f.kit.fists!==false;
/* both fists at once: they meet in the middle */
function clash(S,f,o){
  const d=norm(o.x-f.x,o.y-f.y);for(const q of[f,o]){q.act={n:'clash',t:0,solid:true};q.hang=3;q.stun=0}
  S.clash={x:(f.x+o.x)/2,y:(f.y+o.y)/2,x0:(f.x+o.x)/2,y0:(f.y+o.y)/2,dx:d[0],dy:d[1],a:f.i,b:o.i,m:0,t:0,len:100+floor(S.rand()*70),dr:0};
  bump(f,'clash');ev(S,{e:'clash',x:S.clash.x,y:S.clash.y,i:f.i})}
function stepClash(S){
  const c=S.clash;if(!c)return;const f=S.F[c.a],o=S.F[c.b];if(S.over||!f.act||f.act.n!=='clash'||!o.act||o.act.n!=='clash'){S.clash=null;for(const q of[f,o])if(q.act&&q.act.n==='clash')q.act=null;return}
  c.t++;const pa=melee(S,f),pb=melee(S,o);
  c.dr=c.dr*.94+(S.rand()-.5)*.011;c.m+=c.dr+(pa-pb)/(pa+pb)*.05;
  for(const[q,s]of[[f,1],[o,-1]])if(q.kit.clashTick)c.m+=s*q.kit.clashTick(S,q,foe(S,q),c);
  const sep=4.6,k=dist(f,o)-sep;f.vx+=c.dx*k*.5;f.vy+=c.dy*k*.5;o.vx-=c.dx*k*.5;o.vy-=c.dy*k*.5;
  c.x=(f.x+o.x)/2+c.dx*c.m*1.1;c.y=(f.y+o.y)/2+c.dy*c.m*1.1;
  if(c.t%3===0)ev(S,{e:'fists',x:c.x+(S.rand()-.5)*.7,y:c.y+(S.rand()-.5)*1.2,k:c.t/c.len});
  if(c.t>=c.len||abs(c.m)>=1){const w=c.m>=0?f:o,l=w===f?o:f,s=w===f?1:-1;S.clash=null;f.act=o.act=null;f.hang=o.hang=0;f.inv=o.inv=0;l.calm=0;
    ev(S,{e:'clashEnd',i:w.i,x:c.x,y:c.y});bump(w,'clashWon');{const ex=w.kit.release?.(S,w,{n:'clash',kind:'clash'})||0;strike(S,w,l,{dmg:58*w.pw,extra:ex,kept:ex,kind:'clash',stun:20,launch:16,force:1,through:true,x:c.x+c.dx*s,y:c.y+c.dy*s,crit:false})};w.vx=-c.dx*s*2;w.vy=-c.dy*s*2;w.kit.landed?.(S,w,true);w.cd.barrage=max(w.cd.barrage,300)}}

/* ---------- instincts: if this, then that ---------- */
const COMMON=[
 {id:'guard',reflex:1,w(S,f,o){if(!ready(f,'guard')||f.energy<10)return 0;const t=threat(S,f);if(t&&(t.b.x-f.x)*f.face>0&&t.t<.45)return t.d>16?5:2;if(o.act&&o.act.n==='barrage'&&o.act.ph===0&&gapTo(f,o)<o.reach+1)return 2.2;if(o.act&&o.act.n==='punch'&&o.act.t>=f.react&&o.act.t<o.act.w&&gapTo(f,o)<o.act.reach+.4)return 2;return 0},p:.3,do:(S,f)=>begin(S,f,'guard')},
 {id:'dodge',reflex:1,w(S,f,o){if(!ready(f,'dodge'))return 0;const t=threat(S,f);if(t&&t.t<.4){f._t=t;return t.d>20?4:2}if(o.act&&o.act.n==='barrage'&&o.act.ph===0&&gapTo(f,o)<o.reach+1.2){f._t=null;return 1.6}return 0},p:.22,
  do(S,f,o){const t=f._t,v=t?norm(t.b.vx,t.b.vy):norm(f.x-o.x,f.y-o.y);let s=S.rand()<.5?1:-1;const px=-v[1]*s,py=v[0]*s;if(f.y+py*2<1||f.y+py*2>H-1||f.x+px*2<S.L+1||f.x+px*2>S.R-1)s=-s;begin(S,f,'dodge',{dx:-v[1]*s,dy:v[0]*s})}},
 {id:'barrage',w(S,f,o){return humanoid(f)&&ready(f,'barrage')&&f.energy>=32&&o.inv<=0&&gapTo(f,o)<f.reach+.55?5:0},do:(S,f)=>begin(S,f,'barrage')},
 {id:'punch',w(S,f,o){return ready(f,'punch')&&f.energy>=5&&gapTo(f,o)<f.reach+.35?3:0},do:(S,f)=>begin(S,f,'punch')},
 {id:'throw',w(S,f,o){if(!ready(f,'throw')||f.energy<10||dist(f,o)<3)return 0;f._b=pickThrow(S,f,o);return f._b?1.5+min(2,f._b.s/30):0},do:(S,f)=>begin(S,f,'throw',{b:f._b.b})},
 {id:'sever',w(S,f,o){f._b=null;for(const b of S.obs)if(b.rope&&!b.dead&&b.rope.hp!==undefined&&abs(b.x-o.x)<1.5&&o.y>b.y+.5&&len(b.x-f.x,b.y-f.y)<f.reach+4.4){f._b=b;return 5}return 0},do(S,f){const b=f._b;f.think=10;f.cd.punch=max(f.cd.punch||0,30);ev(S,{e:'sever',i:f.i,x:b.x,y:b.y-.6});f.sx=b.x;f.sy=b.y-1.4;bump(f,'sever');cut(S,b,f.i)}},
 {id:'wreck',w(S,f,o){if(!humanoid(f)||!ready(f,'punch')||f.energy<6)return 0;const c=o.kit.target?.(S,o,f);if(!c)return 0;const l=len(c.x-f.x,c.y-f.y)-c.r;if(l>f.reach+.3)return 0;return(gapTo(f,o)<f.reach+.35?1.1:3.1)*(.55+.6*f.smart)},do:(S,f)=>begin(S,f,'wreck')},
 {id:'feint',w(S,f,o){return f.quirk.feint&&ready(f,'feint')&&dist(f,o)<6?f.quirk.feint:0},do:(S,f)=>begin(S,f,'feint')}];
function pickThrow(S,f,o){const cap=24*f.pw*f.pw;let best=null;for(const b of S.obs){if(b.dead||b.fix||b.held>=0||b.m>cap||T[b.type].tmp||(b.owner>=0&&S.F[b.owner]?.side===1-f.side&&b.fly>0&&len(b.vx,b.vy)>7))continue;if(b.stuck>0&&b.keep)continue;const d=len(b.x-f.x,b.y-f.y);if(d>f.reach+1.1)continue;const sp=throwSpeed(f,b),s=(sp-2.4)*sqrt(b.m)*(1+b.sharp*.95+abs(b.heat)*.5)*(.75+S.rand()*.5)/(1+d*.06);if(!best||s>best.s)best={b,s}}return best}
function decide(S,f,reflex){
  const o=foe(S,f),L=[];let sum=0;
  for(const r of(f.rules))if(!!r.reflex===reflex&&!(f.avoid[r.id]>S.t)){let w=r.w(S,f,o);if(w>0){if(r.id==='barrage'||r.id==='punch')w*=1+.3*f.want;else if(r.id==='guard'||r.id==='dodge')w*=1-.35*f.want;if(f.quirk.box&&/^(punch|barrage|surge|breaker|hammer|spike)$/.test(r.id))w*=f.quirk.box;if(reflex&&S.rand()>(r.p??.3)*(.6+f.smart*.6))continue;L.push([r,w]);sum+=w}}
  if(!L.length)return;let r;
  if(S.rand()<f.smart)r=L.reduce((a,b)=>b[1]>a[1]?b:a)[0];else{let k=S.rand()*sum;for(const[q,w]of L){r=q;if((k-=w)<=0)break}}
  if(r.w(S,f,o)<=0)return;bump(f,'d:'+r.id);r.do(S,f,o)}

function follow(S,f){const K=f.sk,c=2*sqrt(K)*.9;for(let k=0;k<2;k++){f.svx+=((f.tx-f.sx)*K-f.svx*c)*DT/2;f.svy+=((f.ty-f.sy)*K-f.svy*c)*DT/2;f.sx+=f.svx*DT/2;f.sy+=f.svy*DT/2}
  if(!f.pass)f.sx=clamp(f.sx,S.L+.3,S.R-.3);f.sy=clamp(f.sy,.6,H-.4)}
/* flying through a hole in the wall, or running after whoever just did */
function passing(S,f){const p=f.pass,s=p.s,deep=s>0?f.x:W-f.x;p.t++;f.hang=0;f.tx=f.x+(p.first?s*.6:-s*1.2);f.ty=f.y-.5;f.sk=420;
  const v=p.first?15.5:max(13,min(21,(1.6-deep)*1.5));f.vx=s*v;f.vy=clamp((p.y-f.y)*(deep<-1?7:3),-11,11);
  if(deep>=(p.first?4.4:1.7)){f.pass=null;if(p.first){f.vx=s*9;f.vy=-2;f.launched=34;f.stun=max(f.stun,20)}else{f.vx=s*6.5;f.vy=-2.5}}}
/* where a blow came from. Only a demonstration sets a cause: the move it shows, and everything that move sets going (its acts, what it throws, what it sends) carries it, so a hit is counted for the move only if the move really made it */
function under(S,cz,fn){if(!cz)return fn();const was=S.cause,f=S.F[cz.i],own=new Map(S.obs.map(b=>[b,b.ownT])),inv=f.inv,gd=f.guard;S.cause=cz;f.cz=cz;
  try{return fn()}finally{for(const b of S.obs)if(b.owner===cz.i&&(!own.has(b)||own.get(b)!==b.ownT)){b.cause=cz;b.causeT=b.ownT}
   if(f.inv>inv)f.invCz={cz,t:S.t,n:f.inv};if(f.guard>gd)f.guardCz={cz,t:S.t,n:f.guard};if(f.act&&f.act.cause===undefined)f.act.cause=cz;S.cause=was;f.cz=was&&was.i===f.i?was:null}}
const causeOf=(S,info,f)=>{let c=S.cause||info.cz;if(!c&&info.ob&&info.ob.cause&&info.ob.owner===info.ob.cause.i)c=info.ob.cause;if(!c&&f.flung&&S.t-f.flung.t<80&&!info.ob&&/^(slam|place|spikes|hot|cold|bumper)$/.test(info.kind+'')&&f.lastBy===f.flung.cz.i)c=f.flung.cz;return c&&(c.i===info.by||info.by<0&&f.flung?.cz===c)?c:null};
const shownBy=(S,f)=>f.act?.cause||(f.invCz&&S.t-f.invCz.t<f.invCz.n?f.invCz.cz:null)||(f.guardCz&&S.t-f.guardCz.t<f.guardCz.n?f.guardCz.cz:null);
function stepFighter(S,f){
  if(f.void){f.void++;f.inv=max(f.inv,2);f.stun=f.bound=f.launched=0;f.kit.voided(S,f);follow(S,f);return}
  if(f.last&&f.last.t>0&&--f.last.t===0){f.last.t=1;uncorner(S,f);f.last.t=0}
  if(S.U.length>2&&(S.t+f.i*17)%70===0)face(S,f);
  const o=foe(S,f);if(f.ctl)PILOT.read(S,f,o);for(const k in f.cd)if(f.cd[k]>0)f.cd[k]-=f.pace;
  for(const k of['inv','calm','hang','chill','bound','launched','awake','guard'])if(f[k]>0)f[k]--;
  f.energy=min(100,f.energy+f.regen*(f.awake>0?1.5:1));
  if(f.stun>0){f.stun--;if(++f.stunT>110){f.stun=0;f.calm=60}}else if(f.bound<=0)f.stunT=0;
  if(f.launched>0&&len(f.vx,f.vy)<7.5)f.launched=0;
  const dx=o.x-f.x;if(f.ctl)PILOT.face(S,f,o);else if(abs(dx)>.5)f.face=dx>0?1:-1;
  f.quirk.step?.(S,f,o);f.kit.step?.(S,f,o);
  if(!f.ctl&&--f.wantT<=0)mood(S,f);
  /* a little outside striking distance the Stand already steps in front: sooner for the sharp, quicker for the fast */
  const near=gapTo(f,o)<f.reach+.7+1.5*f.smart+(f.spd-1)*2&&f.stun<=0&&!S.over;f.front=near?min(1,f.front+.04*f.spd*f.spd):max(0,f.front-.025);
  const fr=f.front*f.front*(3-2*f.front);f.tx=f.x+f.face*(-1.25+2.2*fr);f.ty=f.y-.62+.4*fr;f.sk=110*f.spd;
  if(f.act){const a=f.act,A=f.ctl&&PILOT.act(f,a.n)||ACTS[a.n]||f.kit.acts[a.n];if(under(S,a.cause,()=>A.step(S,f,a))){if(f.act===a){A.end?.(S,f,a);f.act=null;f.think=max(f.think,6)}}else a.t++}
  else if(!S.over&&!S.lull&&f.stun<=0&&f.bound<=0){
    if(f.ctl){if(f.launched<=0&&S.t>50)PILOT.think(S,f,o)}
    else{if(f.launched<=0&&S.t>50){if(S.hush!==f.i&&(S.t+(S.coin?S.F.length-1-f.i:f.i))%3===0)decide(S,f,true);
    if(!f.act&&S.force&&S.force.i===f.i){const q=f.rules.find(z=>z.id===S.force.id);f.energy=100;for(const k in f.cd)f.cd[k]=0;f.avoid={};if(!q||--S.force.t<=0)S.force=null;else if(q.w(S,f,o)>0){S.force=null;S.forced=S.t;const cz=S.cz={id:q.id,i:f.i};under(S,cz,()=>q.do(S,f,o));if(f.act&&!f.act.cause)f.act.cause=cz}}
    if(S.hush!==f.i&&!f.act&&--f.think<=0){f.think=floor(f.react*.6+S.rand()*9)+3;decide(S,f,false)}}}}
  /* the Stand follows on a spring */
  follow(S,f);if(f.pass){passing(S,f);return}if(f.ctl)PILOT.steer(S,f,o);else cruise(S,f);if(S.danger.length&&!f.ctl&&f.stun<=0&&f.bound<=0&&!(f.act&&f.act.solid))beware(S,f)}

/* ---------- the fight ---------- */
/* no inherited names: a place or Stand called "constructor" is simply not there */
const kits=Object.create(null),places=Object.create(null),quirks=Object.create(null),modes=Object.create(null);
const DEFAULT={};
function start(cfg){
  const rand=mul(cfg.seed),S={t:0,nid:0,rand,seed:cfg.seed,L:0,R:W,gx:0,gy:G,ux:0,uy:UG,slick:1,belt:0,water:H+9,danger:[],clouds:[],obs:[],ev:[],hits:new Map(),over:null,bad:[],heat:1,patch:[],clash:null,bodyT:0,wind:0,sudden:false,place:places[cfg.place],pd:{}};
  S.coin=rand()<.5?1:0;S.flip=rand()<.5;S.mx=x=>S.flip?W-x:x;S.ms=S.flip?-1:1;
  S.cfg=cfg;S.mode=modes[cfg.mode]||null;S.m={};S.lull=0;S.t0=0;S.fury=1;S.noSud=false;S.stop=null;S.places=0;S.l0=0;
  S.U=[];/* one against one; or as many as the mode puts on the floor at once */
  {const on=S.mode?.on?S.mode.on(cfg):null,L=on?[0,1].flatMap(s=>cfg.teams[s].slice(0,on[s]).map((spec,rank)=>({spec,side:s,rank}))):[0,1].map(s=>({spec:cfg.f[s],side:s,rank:0}));
   S.F=L.map((q,i)=>arm(S,i,q.spec,q.side,q.rank));living(S);for(const f of S.F)f.o=S.F.filter(q=>q.side!==f.side)[f.rank%S.F.filter(q=>q.side!==f.side).length]}
  S.train=S.F.some(f=>f.kit.dummy);S.force=null;
  for(const f of S.F){const o=foe(S,f);f.think=26+o.charm+floor(rand()*8);f.vx=f.face*(2.5+rand()*2);f.vy=-3-rand()*3}
  if(cfg.ctl&&PILOT)for(const i of cfg.ctl)if(S.F[i])PILOT.arm(S,S.F[i]);
  S.place.setup(S);S.mode?.start?.(S);return S}
function arm(S,i,spec,side=i,rank=0){const f=fighter(S,i,spec,kits[spec.stand.id]||DEFAULT,quirks[spec.user.id],side,rank);f.rules=[...COMMON.filter(r=>!(f.kit.skip||[]).includes(r.id)),...(f.kit.rules||[])];if(f.kit.only)f.rules=f.rules.filter(r=>f.kit.only(f).includes(r.id));return f}
/* everything a fighter is in the middle of, let go of cleanly */
function settle(S,f,soft){if(S.clash){S.clash=null;for(const q of S.F)if(q.act&&q.act.n==='clash')q.act=null}if(f.act)cancel(S,f);f.kit.leave?.(S,f,soft);for(const b of S.obs){if(b.held===f.i){b.held=-1;b.part=0;wake(b)}}f.hang=0;f.guard=0;f.bound=0;f.stun=0}
/* somebody else steps in. The room stays as it is */
function enter(S,i,spec,o={}){const old=S.F[i],q=S.F[1-i];settle(S,old);if(q.act)cancel(S,q);const f=arm(S,i,spec);S.F[i]=f;living(S);f.o=q;q.o=f;const left=o.x!==undefined?o.x<W/2:q.x>(S.L+S.R)/2;f.x=o.x??(left?S.L+1.6:S.R-1.6);f.y=o.y??2.6;f.sx=f.x;f.sy=f.y;f.vx=o.vx??(left?3:-3);f.vy=o.vy??-2;f.face=q.x>f.x?1:-1;f.inv=o.inv??50;f.energy=o.energy??60;f.think=26+q.charm;q.think=max(q.think,20+f.charm);if(o.hp)f.hp=o.hp;return f}
/* somebody else takes the place of one who fell, beside whoever is still standing */
function join(S,i,spec,o={}){const was=S.F[i],f=arm(S,i,spec,was.side,was.rank);S.F[i]=f;living(S);const s=f.side?-1:1;f.x=o.x??(s>0?S.L+1.4:S.R-1.4);f.y=o.y??2.4+f.rank*.8;f.sx=f.x;f.sy=f.y;f.vx=o.vx??s*3;f.vy=o.vy??-2;f.face=s;f.inv=o.inv??40;f.energy=o.energy??60;f.think=26;if(o.hp)f.hp=o.hp;face(S,f,true);if(!f.o)f.o=S.F.find(q=>q.side!==f.side);f.think+=f.o?f.o.charm:0;for(const q of S.U)if(q.side!==f.side&&(!q.o||q.o.out))face(S,q,true);return f}
/* the whole room is another room */
function move(S,id,side){for(const f of S.U){settle(S,f);f.hang=0;f.launched=0}S.obs=[];S.patch=[];S.clouds=[];S.danger=[];S.hits.clear();S.gx=S.ux=0;S.gy=G;S.uy=UG;S.slick=1;S.belt=0;S.water=H+9;S.flame=null;S.wind=0;S.tilt=0;S.l0=0;S.L=0;S.R=W;S.heat=1;S.sudden=false;S.t0=S.t;S.place=places[id];S.pd={};S.flip=S.rand()<.5;S.ms=S.flip?-1:1;S.mx=S.flip?x=>W-x:x=>x;S.place.setup(S);S.places++;ev(S,{e:'room',id,side})}
/* through a broken wall: one room ends where the next begins. The one behind stays as it was left, and can be gone back to */
const GAP=1.6,ROOM={obs:()=>[],patch:()=>[],clouds:()=>[],danger:()=>[],gx:()=>0,gy:()=>G,ux:()=>0,uy:()=>UG,slick:()=>1,belt:()=>0,water:()=>H+9,flame:()=>null,wind:()=>0,tilt:()=>0,place:()=>null,pd:()=>({}),flip:()=>false,ms:()=>1,mx:()=>x=>x};
function through(S,k,y,id,mem,first){const s=k?1:-1,dx=-s*(W+GAP),was={};for(const f of S.U)settle(S,f,true);for(const q in ROOM){was[q]=S[q];S[q]=ROOM[q]()}S.hits.clear();
  if(mem)Object.assign(S,mem);else{S.place=places[id];S.flip=S.rand()<.5;S.ms=S.flip?-1:1;S.mx=S.flip?x=>W-x:x=>x;S.place.setup(S)}
  S.places++;for(const f of S.U){f.x+=dx;f.sx+=dx;f.kit.shift?.(f,dx);f.launched=0;f.stun=0;f.inv=max(f.inv,30);f.pass={s,y,t:0,first:f.i===first}}
  /* whatever stood just behind the wall is in the way of it */
  for(const b of S.obs){const deep=s>0?b.x:W-b.x;if(b.dead||b.held>=0||deep-b.br>2.2||abs(b.y-y)>b.br+1.5)continue;if(b.fix)shatter(S,b,-1,b.x,b.y,s,0);else{if(b.rope)cut(S,b);wake(b);b.stuck=0;b.vx=s*(7+S.rand()*5);b.vy-=2+S.rand()*2;b.owner=-1}}
  for(let q=0;q<4&&S.obs.length<26;q++){const o=mk(S,was.place.chip||'chip',s>0?.5:W-.5,clamp(y+(q-1.5)*.6,.5,H-.5),{vx:s*(6+S.rand()*7),vy:-S.rand()*4,w:(S.rand()-.5)*12});o.ghost=0;o.ghostT=S.t+60}
  return was}
/* time stands still for everything but one. Nothing lands until it moves again */
function stopped(S){const q=S.stop,f=S.F[q.i],o=foe(S,f);S.t0++;q.t--;q.n++;
 /* somebody else who knows how: for as long as they can stand it, there are two of them in here */
 if(!q.both&&!q.spent&&o.kit.wakes?.(S,o,f,q)){q.both=true;q.lim=o.kit.limit?.(o)??300;const h=q.hits||[];q.hits=[];ev(S,{e:'wakes',i:o.i,x:o.x,y:o.y,n:h.length});f.kit.land?.(S,f,o,h,q);for(const z of[f,o]){z.think=4;z.hang=0}}
 if(q.both&&!S.over&&!S.lull){const all=S.U,ob=S.obs;S.U=[f,o];const k=S.t&1;stepFighter(S,k?f:o);stepFighter(S,k?o:f);stepClash(S);S.obs=[];for(let j=0;j<SUB;j++)slice(S,DT/SUB);S.obs=ob;for(const c of S.hits.values())contact(S,c);S.U=all;if(--q.lim<=0&&!S.clash){q.both=false;q.spent=true;if(o.act)cancel(S,o);ev(S,{e:'stiff',i:o.i,x:o.x,y:o.y})}}
 else{f.face=o.x>f.x?1:-1;f.tx=f.x+f.face;f.ty=f.y-.4;f.sk=260;f.kit.still(S,f,o,q);follow(S,f);f.x=clamp(f.x+f.vx*DT,S.L+f.r,S.R-f.r);f.y=clamp(f.y+f.vy*DT,f.r,H-f.r)}
 if((q.t<=0&&!(q.both&&S.clash))||S.over||S.lull>0){S.stop=null;f.kit.resume(S,f,o,q)}if(S.t%6===0)sane(S)}
/* somebody who is not there: where one of them would have been. Blows go through it */
function phantom(S,f){const p=fighter(S,f.i,f.spec,DEFAULT,{},f.side,f.rank);Object.assign(p,{phantom:true,x:f.x,y:f.y,vx:f.vx,vy:f.vy,sx:f.sx,sy:f.sy,face:f.face,hp:f.hp,maxhp:f.maxhp,energy:0,inv:1e6,o:f.o,rules:[]});return p}
function drift(S,p){const h=DT;p.vy+=S.uy*h;p.x+=p.vx*h;p.y+=p.vy*h;if(p.x<S.L+p.r){p.x=S.L+p.r;p.vx=abs(p.vx)}if(p.x>S.R-p.r){p.x=S.R-p.r;p.vx=-abs(p.vx)}if(p.y>H-p.r){p.y=H-p.r;p.vy=-max(3.4,abs(p.vy)*.95)}if(p.y<p.r){p.y=p.r;p.vy=abs(p.vy)}const s=len(p.vx,p.vy);if(s<p.cruise*.8){p.vx*=1.03;p.vy*=1.03}p.inv=1e6;p.energy=0;p.stun=p.bound=0;p.tx=p.x-p.face;p.ty=p.y-.6;p.sk=110;follow(S,p)}
/* somewhere is about to be a bad place to stand; whoever is sharp enough sees it coming */
function warn(S,x0,y0,x1,y1,t){S.danger.push({x0,y0,x1,y1,t,see:S.F.map(f=>S.rand()<.25+.7*f.smart)})}
function beware(S,f){for(const z of S.danger){if(!z.see[f.i]||f.x<z.x0-1.1||f.x>z.x1+1.1||f.y<z.y0-1.1||f.y>z.y1+1.1)continue;const l=f.x-z.x0+1.1,r=z.x1+1.1-f.x,u=f.y-z.y0+1.1,d=z.y1+1.1-f.y,L=f.x-l>S.L+f.r?l:99,R=f.x+r<S.R-f.r?r:99,U=f.y-u>f.r?u:99,B=f.y+d<H-f.r?d:99,m=min(L,R,U,B);if(m>=99)continue;const a=.4+.25*f.smart;if(m===L)f.vx-=a;else if(m===R)f.vx+=a;else if(m===U)f.vy-=a;else f.vy+=a;return}}
/* the place itself does something to someone */
const harmed=(S,f,d,o)=>hurt(S,f,d,{by:f.launched>0&&f.lastBy!==f.i?f.lastBy:-1,kind:'place',x:f.x,y:f.y,dx:0,dy:-1,force:.5,...o});
/* a stretch of floor, wall or ceiling that the place has changed */
function layPatch(S,x,y,nx,ny,o){S.patch=S.patch.filter(p=>!(p.own&&p.nx===nx&&p.ny===ny&&abs(nx?p.y-y:p.x-x)<1.2));const p={id:++S.nid,surf:true,own:true,type:ny<0?'floor':ny>0?'ceiling':'wall',x,y,nx,ny,w:1.5,br:.6,r:.6,m:7,hard:1,sharp:0,heat:0,rest:.5,clear:0,hp:900,maxhp:900,fix:true,dead:false,held:-1,bw:0,bh:0,hitT:HT(),by:-1,born:S.t,at:S.t,vx:0,vy:0,...o};S.patch.push(p);if(S.patch.length>6)S.patch.shift();return p}
const SUD=75*60,END=108*60;
function step(S){
  S.t++;S.old=S.ev;S.ev=[];S.hits.clear();if(S.ctl)PILOT.feed(S);if(S.stop){stopped(S);return S}if(S.lull>0)S.lull--;
  /* whoever is first to move takes turns, so no side is favoured */
  if(S.F.length===2){const first=(S.t+S.coin)&1;stepFighter(S,S.F[first]);stepFighter(S,S.F[1-first])}else{const n=S.F.length,k=(S.t+S.coin)%n;for(let q=0;q<n;q++){const f=S.F[(k+q)%n];if(!f.out)stepFighter(S,f)}}stepClash(S);if(S.danger.length){for(const z of S.danger)z.t--;S.danger=S.danger.filter(z=>z.t>0)}if(S.clouds.length)clouds(S);S.place.step?.(S);S.mode?.step?.(S);
  const clk=S.t-S.t0;if(!S.over&&!S.train&&!S.noSud&&!S.lull){if(clk>=SUD&&!S.sudden){S.sudden=true;ev(S,{e:'sudden'})}
    if(S.sudden){const k=clamp((clk-SUD)/(26*60),0,1);S.L=max(S.l0,k*4.6);S.R=W-S.L;S.heat=1+k*.9;
      for(const b of S.obs){if(b.fix&&!b.dead&&(b.x-b.br<S.L-.4||b.x+b.br>S.R+.4)&&S.t%10===0){b.hp=min(b.hp,1);shatter(S,b,-1,b.x,b.y,0,0)}if(b.rope&&(b.rope.x<S.L+.3||b.rope.x>S.R-.3))cut(S,b);if(b.stuck>0&&(b.x<S.L+.2||b.x>S.R-.2)){b.stuck=0;b.x=clamp(b.x,S.L+.4,S.R-.4)}if(!stat(b)){wake(b);b.x=clamp(b.x,S.L+.1,S.R-.1)}}
      if(clk>SUD+20*60&&S.t%12===0)for(const f of S.U)hurt(S,f,1.2+(clk-SUD-20*60)/60*.35,{by:-1,kind:'pressure',x:f.x,y:f.y,dx:0,dy:0})}
    if(clk>=END&&!S.over&&!(S.mode?.late&&S.mode.late(S))){const sum=s=>{let h=0,m=0;for(const f of S.U)if(f.side===s){h+=max(0,f.hp);m+=f.maxhp}return h/m},a=sum(0),b=sum(1);S.over={t:S.t,win:a===b?-1:a>b?0:1,by:'time',x:W/2,y:H/2,dx:0,dy:0};ev(S,{e:'time'})}}
  for(const b of S.obs){b.pvx=b.vx;b.pvy=b.vy;if(!stat(b)&&!b.sleep){b.fly=len(b.vx,b.vy)>6?b.fly+1:0}if(b.ghost!==undefined&&b.ghostT<S.t)b.ghost=undefined}
  for(let k=0;k<SUB;k++)slice(S,DT/SUB);
  for(const c of S.hits.values())contact(S,c);
  if(S.F.length===2){const q=S.F[(S.t>>1)+S.coin&1];q.kit.after?.(S,q,foe(S,q));const z=foe(S,q);z.kit.after?.(S,z,q)}else for(const q of[...S.U])if(!q.out)q.kit.after?.(S,q,foe(S,q));
  for(const b of S.obs){if(b.dead)continue;if(b.type==='bolt'&&S.t-b.born>T.bolt.tmp){b.dead=true;continue}if(T[b.type].life&&S.t-b.born>T[b.type].life&&b.held<0){b.dead=true;ev(S,{e:'gone',x:b.x,y:b.y,type:b.type,mat:b.mat});continue}if(b.stuck>0&&!b.keep){b.stuck--;if(b.stuck===0)wake(b)}
    if(stat(b)||b.rope)continue;const v=len(b.vx,b.vy)+abs(b.w)*.3;if(v<.32)b.idle+=3;else if(v<1.1)b.idle++;else b.idle=0;if(b.idle>110&&!b.sleep){b.sleep=true;b.vx=b.vy=b.w=0;b.owner=-1}
    if(b.sleep&&b.y<H-b.br-.4&&S.t%30===b.id%30&&!held(S,b))wake(b);
    if(b.owner>=0&&S.t-b.ownT>90&&v<3)b.owner=-1;
    if(b.heat>0&&b.type!=='lamp'&&!b.keep)b.heat=max(0,b.heat-.0006);if(b.type==='ice'&&b.heat>-.2)harm(S,b,.4,-1,b.x,b.y)}
  for(const p of S.patch){if(p.heat>0)p.heat=max(0,p.heat-(p.y>S.water?.02:.0009));else if(p.heat<0)p.heat=min(0,p.heat+.0006);if(S.sudden&&p.nx){p.x=p.nx>0?S.L:S.R}}
  if(S.patch.length&&S.t%30===0)S.patch=S.patch.filter(p=>p.sharp>.2||abs(p.heat)>.2||p.rest>.78||p.hard<.75);
  if(S.obs.some(b=>b.dead))S.obs=S.obs.filter(b=>!b.dead);
  /* two thin things can end up inside one another: ease them apart */
  if(S.t%20===0)for(let i=0;i<S.obs.length;i++)for(let j=i+1;j<S.obs.length;j++){const p=S.obs[i],q=S.obs[j];if(stat(p)||stat(q)||p.rope||q.rope)continue;const dx=q.x-p.x,dy=q.y-p.y,k=((p.bh||p.r*2)+(q.bh||q.r*2))*.5*.5;if(dx*dx+dy*dy<k*k){wake(p);wake(q);if(++q.ovl>3){q.ovl=0;if(q.hp<1e4)shatter(S,q,-1,q.x,q.y,0,0);continue}q.y-=.1;q.vy=-2.4;q.vx+=dx>=0?1.3:-1.3;p.vx-=dx>=0?1.3:-1.3;q.w+=dx>=0?2:-2;verts(q)}}
  if(S.over)ev(S,{e:'after'});
  if(S.t%6===0)sane(S);return S}
function held(S,b){for(const q of S.obs)if(q!==b&&!q.dead&&q.y>b.y&&abs(q.x-b.x)<q.br+b.br&&q.y-b.y<q.br+b.br+.2)return true;return false}
function sane(S){for(const f of S.U){check(S,f.x===f.x&&f.y===f.y&&f.vx===f.vx,'NaN fighter');check(S,f.pass||f.x>S.L-.6&&f.x<S.R+.6&&f.y>-.2&&f.y<H+.2,'fighter out '+f.x.toFixed(2)+','+f.y.toFixed(2));check(S,f.stunT<=150,'long stun');check(S,S.train||f.chain.d<=f.maxhp*.351,'chain')}
  for(const b of S.obs){check(S,b.x===b.x&&b.vx===b.vx&&b.a===b.a,'NaN '+b.type);if(stat(b))continue;check(S,b.x>S.L-1.6&&b.x<S.R+1.6&&b.y>-1.8&&b.y<H+1.2,'out '+b.type+' '+b.x.toFixed(1)+','+b.y.toFixed(1))}}

/* ---------- training: one real moment of one move against the dummy ----------
   The move is forced when the fight allows it; from then on the shown fighter does nothing else of its own, so what follows is only the move.
   A moment counts only if the move proved itself: its own damage landed (traced through `cause`), or it blocked, or something really missed. */
const FOE=/^(guard|dodge|shield|shell|brace|wall|deflect|fist|divert|intercept|surge|breaker|spend|pound)$/,PROOF={guard:'block',shield:'block',shell:'block',brace:'block',wall:'block',harden:'mold',dodge:'avoid',build:'made',scrap:'apart',unmake:'unmake',prep:'mark',snapwall:'mark',seed:'mark',spin:'spin',intercept:'orbBlock',feint:'feint'};
function drive(S,c){const F=S.F[c.i];if(c.kind==='do'){if(!S.force&&!S.forced&&S.t>50)S.force={i:c.i,id:c.id,t:420};if(S.forced&&S.t>S.forced)S.hush=c.i}
 else if(S.t===c.at){S.forced=S.t;const cz=S.cz={id:c.id,i:c.i};under(S,cz,()=>{if(c.kind==='awake'){F.kit.awaken?.(S,F);rouse(S,F);ev(S,{e:'awaken',i:c.i,x:F.x,y:F.y})}else F.kit.train[c.n][1](S,F)})}}
/* a quiet run of one fight; yields now and then so a page stays smooth */
function* trial(cfg,c){const S=start(cfg),P=c.kind==='do'?PROOF[c.id]||'hit':'any',dm=S.F[1-c.i];const pl=[],r={mine:0,pre:0,took:0,blocked:0,avoided:0,proof:0,last:0};let swung=-99,dodgeT=-1;
 while(S.t<1150){drive(S,c);step(S);const F=S.forced;
  for(const e of S.ev){const mine=e.cz===c.id||e.own===c.id;
   if(e.e==='hit'&&e.i===dm.i&&e.by===c.i){if(F&&e.cz===c.id){r.mine+=e.d;r.proof+=P==='hit'||P==='any'?1:0}else if(!F)pl.push([S.t,e.d])}
   if(F&&e.e==='hit'&&e.i===c.i&&e.by===dm.i){r.took+=e.d;if(e.own===c.id&&(e.blocked||e.soak)){r.blocked++;if(P==='block')r.proof++}}
   if(F&&e.e==='avoid'&&e.own===c.id){r.avoided++;if(P==='avoid')r.proof++}
   if(F&&e.e==='dodge'&&e.i===c.i&&mine)dodgeT=S.t;if(e.i===dm.i&&/^(wind|swing|throw|barrage|whiff|graze|windfin)$/.test(e.e))swung=S.t;
   if(F&&e.e!=='hit'&&e.cz===c.id&&(e.e===P||P==='any'))r.proof+=P==='hit'?0:1;
   if(F&&mine)r.last=S.t}
  /* a dodge proves itself if they were swinging and nothing reached */
  if(P==='avoid'&&dodgeT>0&&S.t===dodgeT+45&&swung>dodgeT-40&&r.took===0){r.avoided++;r.proof++}
  if(F&&S.t>=Math.max(F+(c.kind==='do'?90:240),r.last+50)||F&&S.t>F+(c.kind==='do'?330:300))break;
  if(S.t%150===0)yield}
 const F=S.forced;r.pre=pl.filter(q=>q[0]>=F-70).reduce((a,q)=>a+q[1],0);return{...r,ok:!!F&&r.proof>0&&!S.bad.length,good:!!F&&r.proof>0&&r.pre===0,at:F,from:F?Math.max(0,F-70):0,to:S.t,P}}
const demo={PROOF,FOE,drive,trial};

return{pilot:p=>{PILOT=p},mul,ACTS,clash,humanoid,follow,under,demo,/* the places anybody knows about */open:()=>Object.keys(places).filter(k=>!places[k].secret&&!places[k].home),homes:()=>Object.keys(places).filter(k=>places[k].home),atan,blast,CORNER,nature,phantom,drift,modes,mode:(id,m)=>{modes[id]=m},arm,settle,enter,join,fall,face,foes,mates,living,HT,move,through,GAP,mul,RULES,DT,W,H,UR,G,UG,T,SUD,END,start,step,kits,places,quirks,DEFAULT,
 kit:(id,k)=>{kits[id]=k},place:(id,p)=>{places[id]=p},quirk:(id,q)=>{quirks[id]=q},
 sin,cos,len,norm,turn,clamp,grade,has,mk,verts,wake,stat,ev,foe,bump,check,hurt,harm,cut,shatter,explode,confine,cancel,begin,ready,spend,learn,aim,launch,throwSpeed,threat,smash,strike,dist,gapTo,busy,melee,rouse,pickThrow,slam,held,verts,ACTS,warn,harmed,layPatch}
})();
