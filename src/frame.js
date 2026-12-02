/* ===== FRAMING: how every picture sits in every place it is shown. One look at the picture finds the body, the head and where it ends; every place then asks for the same part of everybody ===== */
const AN_V=1,anat={};
const anKey=src=>'an'+AN_V+':'+(src.startsWith('data:')||src.startsWith('blob:')?'':src.replace(/^.*\/(?=[^/]+$)/,''));
/* the picture, made small: what is there, how thick it is, what hangs together */
function readMask(im){const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,z=Math.min(1,260/Math.max(W,H)),w=Math.max(8,Math.round(W*z)),h=Math.max(8,Math.round(H*z)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,w,h);return{D:x.getImageData(0,0,w,h).data,w,h,z,W,H}}
function anatomyOf(im){const{D,w,h,z,W,H}=readMask(im),N=w*h,m=new Uint8Array(N);let a=w,b=h,e=-1,f=-1,clear=0;
 for(let i=0;i<N;i++){if(D[i*4+3]>70){m[i]=1;const X=i%w,Y=i/w|0;if(X<a)a=X;if(X>e)e=X;if(Y<b)b=Y;if(Y>f)f=Y}else clear++}
 if(f<0)return null;
 const out=o=>({W,H,...o});
 if(clear<N*.04){/* a whole picture, with nothing cut away: look where the drawing is busiest, a little above the middle */let sx=0,sy=0,s=0;for(let Y=1;Y<h-1;Y++)for(let X=1;X<w-1;X++){const i=(Y*w+X)*4,g=Math.abs(D[i]-D[i+4])+Math.abs(D[i+1]-D[i+w*4+1])+Math.abs(D[i]-D[i-4]);const q=g*g*(1-.55*Y/h)*(1-.5*Math.abs(X/w-.5));sx+=X*q;sy+=Y*q;s+=q}return out({kind:'photo',x:0,y:0,w:W,h:H,fx:s?sx/s/w:.5,fy:s?Math.min(.5,sy/s/h):.25,head:null})}
 /* pieces */
 const lab=new Int32Array(N),P=[];for(let i=0;i<N;i++){if(!m[i]||lab[i])continue;const id=P.length+1,q={id,n:0,x0:w,y0:h,x1:0,y1:0};P.push(q);const st=[i];lab[i]=id;while(st.length){const p=st.pop(),X=p%w,Y=p/w|0;q.n++;if(X<q.x0)q.x0=X;if(X>q.x1)q.x1=X;if(Y<q.y0)q.y0=Y;if(Y>q.y1)q.y1=Y;for(const r of[X?p-1:-1,X<w-1?p+1:-1,p-w,p+w])if(r>=0&&r<N&&m[r]&&!lab[r]){lab[r]=id;st.push(r)}}}
 P.sort((u,v)=>v.n-u.n);const big=P.filter(q=>q.n>P[0].n*.45),B={x0:Math.min(...big.map(q=>q.x0)),y0:Math.min(...big.map(q=>q.y0)),x1:Math.max(...big.map(q=>q.x1)),y1:Math.max(...big.map(q=>q.y1))},ids=new Set(big.map(q=>q.id)),bw=B.x1-B.x0+1,bh=B.y1-B.y0+1;
 const body=new Uint8Array(N);for(let i=0;i<N;i++)if(ids.has(lab[i]))body[i]=1;
 /* small holes between pieces of armour are still the same body */
 const row=Y=>{let l=-1,r=-1,n=0;for(let X=0;X<w;X++)if(body[Y*w+X]){if(l<0)l=X;r=X;n++}return{l,r,n}};
 /* cut off flat at the bottom: somebody seen from the waist up */
 const last=row(B.y1),near=row(Math.max(B.y0,B.y1-Math.max(2,Math.round(bh*.02)))),flat=last.n>bw*.26&&last.n>near.n*.82&&(last.r-last.l)>bw*.24;
 /* thickness */
 const dt=new Float32Array(N);for(let i=0;i<N;i++)dt[i]=body[i]?1e4:0;const R2=Math.SQRT2;
 for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const i=Y*w+X;if(!dt[i])continue;let v=dt[i];v=Math.min(v,(X?dt[i-1]:0)+1,(Y?dt[i-w]:0)+1,(X&&Y?dt[i-w-1]:0)+R2,(Y&&X<w-1?dt[i-w+1]:0)+R2);dt[i]=v}
 for(let Y=h-1;Y>=0;Y--)for(let X=w-1;X>=0;X--){const i=Y*w+X;if(!dt[i])continue;let v=dt[i];v=Math.min(v,(X<w-1?dt[i+1]:0)+1,(Y<h-1?dt[i+w]:flat?v:0)+1,(X<w-1&&Y<h-1?dt[i+w+1]:flat&&Y===h-1?v:0)+R2,(X&&Y<h-1?dt[i+w-1]:flat&&Y===h-1?v:0)+R2);dt[i]=v}
 const asp=bw/bh,solo=big.length===1;
 /* the trunk: the thickest part of the upper half, nearer the middle if in doubt */
 let T={s:-1};const low=B.y0+bh*(flat?.92:asp>.8?.75:.5);for(let Y=B.y0;Y<low;Y++)for(let X=B.x0;X<=B.x1;X++){const i=Y*w+X;if(!dt[i])continue;const s=dt[i]*(1-.22*Math.abs((X-B.x0)/bw-.5)*2);if(s>T.s)T={s,x:X,y:Y,r:dt[i]}}
 /* the head: a smaller round part above the trunk, close to its line, with more drawn in it than elsewhere */
 const C=[];const sat=new Float64Array((w+1)*(h+1));for(let Y=0;Y<h;Y++){let s=0;for(let X=0;X<w;X++){const i=(Y*w+X)*4,l=(D[i]*.3+D[i+1]*.59+D[i+2]*.11),q=X<w-1&&Y<h-1&&m[Y*w+X]?Math.abs(l-(D[i+4]*.3+D[i+5]*.59+D[i+6]*.11))+Math.abs(l-(D[i+w*4]*.3+D[i+w*4+1]*.59+D[i+w*4+2]*.11)):0;s+=q;sat[(Y+1)*(w+1)+X+1]=sat[Y*(w+1)+X+1]+s}}
 const area=(x0,y0,x1,y1)=>{x0=Math.max(0,x0|0);y0=Math.max(0,y0|0);x1=Math.min(w,x1|0);y1=Math.min(h,y1|0);return x1<=x0||y1<=y0?0:(sat[y1*(w+1)+x1]-sat[y0*(w+1)+x1]-sat[y1*(w+1)+x0]+sat[y0*(w+1)+x0])/((x1-x0)*(y1-y0))},all=area(B.x0,B.y0,B.x1+1,B.y1+1)||1;
 for(let Y=B.y0+1;Y<T.y;Y++)for(let X=Math.max(1,B.x0);X<Math.min(w-1,B.x1);X++){const i=Y*w+X,v=dt[i];if(v<T.r*.16||v<2.2)continue;if(v<dt[i-1]||v<dt[i+1]||v<dt[i-w]||v<dt[i+w])continue;const up=(T.y-Y)/T.r,dx=Math.abs(X-T.x)/T.r;if(up<.75)continue;const k=Math.atan2(dx,up);
  let clearUp=0;/* what is above a head is nothing */for(let q=1;q<=Math.ceil(v*3.2);q++){const j=Y-Math.round(v+q);if(j<0||!body[j*w+X])clearUp++}clearUp/=Math.ceil(v*3.2);
  const size=v/T.r,s=1.15*Math.exp(-((k/.62)**2))+.75*Math.exp(-(((size-.5)/.28)**2))+.55*Math.min(1.6,area(X-v,Y-v,X+v+1,Y+v+1)/all)+.75*clearUp+.35*Math.min(1,up/1.6)-.5*Math.max(0,up-3.4)-.35*Math.max(0,dx-1.1);C.push({x:X,y:Y,r:v,s,k,size,clearUp,up})}
 C.sort((u,v)=>v.s-u.s);let Hd=C[0]||null;
 const kind=!solo||asp>1.12&&!flat?'mass':flat?'bust':asp>.74?'half':'figure';
 if(kind==='mass'&&!solo)Hd=null;
 if(Hd){/* crown and chin: the column through it, and the hair it wears */let top=Hd.y;while(top>0&&body[(top-1)*w+Hd.x])top--;Hd={...Hd,top:Math.max(top,Hd.y-Hd.r*3.4)};}
 const up=v=>v/z;
 /* how wide it is at every height: enough to ask about any part of it later */
 const VB=20,VC=40,pf=new Array(VB*VC).fill(0),vw=e-a+1,vh=f-b+1;for(let Y=b;Y<=f;Y++)for(let X=a;X<=e;X++)if(m[Y*w+X])pf[Math.min(VB-1,(Y-b)/vh*VB|0)*VC+Math.min(VC-1,(X-a)/vw*VC|0)]++;
 /* the part of it worth a closer look that is not the face */
 const side=Math.max(8,Math.round(Math.min(bw*.42,bh*.26)));let Dt=null;const cover=(x0,y0)=>{let n=0,q=0;for(let Y=y0;Y<y0+side;Y+=2)for(let X=x0;X<x0+side;X+=2){q++;if(m[Y*w+X])n++}return n/q};for(let Y=Math.round(Hd?Hd.y+Hd.r*1.5:B.y0);Y+side<B.y0+bh*(kind==='figure'?.66:1);Y+=2)for(let X=B.x0;X+side<=B.x1;X+=2){if(X+side>w||Y+side>h)continue;const c=cover(X,Y);if(c<.62)continue;const v=area(X,Y,X+side,Y+side)/all*(.5+.5*c);if(!Dt||v>Dt.v)Dt={v,x:X+side/2,y:Y+side/2,d:side}}
 const two=kind==='mass'&&!solo?[...big].sort((u,v)=>v.x1-u.x1)[0]:null,face=Hd?{x:up(Hd.x+.5),y:up(Hd.y+.5),d:up(Hd.r*2.5)}:two?{x:up((two.x0+two.x1)/2),y:up((two.y0+two.y1)/2),d:up(two.y1-two.y0)}:{x:up(T.x),y:up(T.y),d:up(T.r*2)};
 return out({kind,x:up(a),y:up(b),w:up(e-a+1),h:up(f-b+1),bx:up(B.x0),by:up(B.y0),bw:up(bw),bh:up(bh),trunk:{x:up(T.x+.5),y:up(T.y+.5),r:up(T.r)},head:Hd?{x:up(Hd.x+.5),y:up(Hd.y+.5),r:up(Hd.r),top:up(Hd.top),s:Hd.s}:null,flat,asp:+asp.toFixed(3),VB,VC,pf,face,detail:Dt?{x:up(Dt.x),y:up(Dt.y),d:up(Dt.d)}:null})}
/*RUN*/
let anSaved=null;const anStore=()=>{if(!anSaved)try{anSaved=JSON.parse(localStorage.getItem('stand-anat')||'{}')}catch{anSaved={}}return anSaved};
function anatomyNow(src){const a=anat[src];if(a&&!a.then)return a;const k=anKey(src),v=k.length>5&&anStore()[k];return v?anat[src]=v:null}
function anatomy(src){const n=anatomyNow(src);if(n)return Promise.resolve(n);return anat[src]?.then?anat[src]:anat[src]=(async()=>{const im=new Image();if(/^https?:/.test(src))im.crossOrigin='anonymous';im.src=src;await im.decode();const A=anatomyOf(im);if(!A)throw 0;const k=anKey(src);if(k.length>5){const o=anStore();const l=Object.keys(o);if(l.length>80)for(const q of l.slice(0,30))delete o[q];o[k]=A;try{localStorage.setItem('stand-anat',JSON.stringify(o))}catch{}}return anat[src]=A})().catch(e=>{delete anat[src];throw e})}
/* what its owner says about the picture itself comes before what was found in it */
function anatOf(x,A){const h=x.look?.frames?.head;if(!A||!h||A.kind==='photo'&&!h)return A;const hx=h[0]*A.W,hy=h[1]*A.H,d=h[2]*A.H;return{...A,head:{x:hx,y:hy,r:d/2.5,top:Math.max(0,hy-d*.55)},face:{x:hx,y:hy,d}}}
/* ---- the places. top: where the crown of the head is. show: how much of a whole body, from the crown down, is inside. cx: where its middle stands. over: how far arms may leave the box.
   my/mf/mh: for what has no body: middle, share of the width, share of the height. face/cy: a close-up, its size and height. detail: the other close-up ---- */
const PLACES={
 cover:{n:'Cover panel',k:'su',go:'#archive',top:.12,show:.5,cx:.57,over:.42,my:.46,mf:1.5,mh:.62,ph:{top:.1,show:.4,cx:.64,over:.2,my:.5,mf:1.05,mh:.92}},
 card:{n:'Archive card',k:'s',go:'list',top:.14,show:.5,cx:.5,over:.24,my:.54,mf:1.1,mh:.74,ph:{top:.13,show:.5,cx:.5,over:.16}},
 ucard:{n:'Archive card',k:'u',go:'list',top:.19,show:.48,cx:.48,over:.24,my:.54,mf:1,mh:.74,ph:{top:.2,show:.46,cx:.46,over:.24}},
 wide:{n:'Wide archive card',k:'s',go:'list',top:.09,show:.6,cx:.52,over:.12,my:.52,mf:1.04,mh:.8},
 seek:{n:'Search result',k:'su',go:'seek',phone:1,top:.1,show:.3,cx:.5,over:.3,my:.5,mf:1.1,mh:.9},
 hero:{n:'Top of the profile',k:'s',go:'self',top:.09,show:.58,cx:.52,over:.06,my:.45,mf:1.02,mh:.72,ph:{top:.11,show:.6,cx:.5,over:.16,my:.42,mf:1.12,mh:.66}},
 user:{n:'Top of the profile',k:'u',go:'self',top:.1,show:.62,cx:.5,over:.1,my:.5,mf:1,mh:.8,ph:{top:.1,show:.62,cx:.5,over:.16}},
 figa:{n:'Appearance, Fig. A',k:'s',go:'.app',top:.08,show:.42,cx:.5,over:.4,my:.5,mf:1.06,mh:.86},
 figb:{n:'Appearance, Fig. B',k:'s',go:'.app',face:.56,cy:.5},
 figc:{n:'Appearance, Fig. C',k:'s',go:'.app',detail:.92},
 scope:{n:'Appearance, under the glass',k:'s',go:'.app',phone:1,top:.05,show:.72,cx:.5,over:.02,my:.5,mf:.98,mh:.9},
 lim:{n:'Limitations',k:'s',go:'.lim',top:.1,show:.5,cx:.56,over:.1,my:.5,mf:1,mh:.86,ph:{top:.14,show:.38,cx:.5,over:.1,my:.52,mf:1,mh:.86}},
 overall:{n:'Overall characteristics',k:'s',go:'.ovr',flip:1,top:.1,show:.54,cx:.5,over:.1,my:.5,mf:1,mh:.82,ph:{top:.06,show:.5,cx:.5,over:.1,my:.5,mf:1,mh:.9}},
 next:{n:'Link to it from the one before',k:'s',go:'next',top:.1,show:.3,cx:.6,over:.3,my:.5,mf:.9,mh:1.15,ph:{top:.12,show:.5,cx:.5,over:.14,my:.38,mf:1.05,mh:.6}},
 ustand:{n:'On its user\'s page',k:'s',go:'ustand',top:.1,show:.3,cx:.55,over:.3,my:.5,mf:.95,mh:1.1},
 cmp:{n:'Compare',k:'s',go:'cmp',top:.07,show:.52,cx:.5,over:.12,my:.48,mf:1.04,mh:.8},
 tcard:{n:'Trading card',k:'su',go:'tcard',top:.05,show:.56,cx:.52,over:.06,my:.5,mf:1.02,mh:.84},
 summon:{n:'Coming out of the page',k:'s',go:'summon',phone:1,top:.12,show:.6,cx:.5,over:.2,my:.45,mf:1.1,mh:.7},
 board:{n:'Relationships',k:'u',go:'board',top:.1,show:.36,cx:.5,over:.3,my:.5,mf:1,mh:.9},
 line:{n:'Timeline',k:'su',go:'timeline',top:.1,show:.34,cx:.5,over:.3,my:.5,mf:1,mh:.95},
 champ:{n:'Hall of champions',k:'s',go:'champ',top:.07,show:.5,cx:.5,over:.2,my:.5,mf:1.04,mh:.84},
 say:{n:'Story: when they speak',k:'su',go:'say',face:.66,cy:.52,cx:.5},
 versus:{n:'Story: when they appear',k:'su',go:'versus',top:.1,show:.56,cx:.5,over:.2,my:.5,mf:1.06,mh:.86},
 /* in the Duel these are drawn, not laid out */
 hud:{n:'Duel: health bar',k:'su',duel:[132,132],face:.62,cy:.5,cx:.5},
 icon:{n:'Duel: choosing',k:'s',duel:[150,150],face:.62,cy:.5,cx:.5},
 cutin:{n:'Duel: close-up when it matters',k:'su',duel:[900,210],face:1.5,cy:.5,cx:.5},
 fight:{n:'Duel: in the fight',k:'su',duel:[0,0]}};
const isPh=()=>phone();
const ruleOf=pl=>{const P=PLACES[pl];return P?(isPh()&&P.ph?{...P,...P.ph}:P):PLACES.card};
/* what its owner set for a place. A phone follows the laptop until it is told otherwise */
const frameOf=(x,pl,ph=isPh())=>{const f=x.look?.frames;if(!f)return null;return ph&&f['p:'+pl]||f[pl]||null};
const mirror=A=>{const q=o=>o&&{...o,x:A.W-o.x},pf=new Array(A.VB*A.VC);for(let j=0;j<A.VB;j++)for(let i=0;i<A.VC;i++)pf[j*A.VC+i]=A.pf[j*A.VC+A.VC-1-i];return A.pf?{...A,x:A.W-A.x-A.w,bx:A.W-A.bx-A.bw,head:q(A.head),trunk:q(A.trunk),face:q(A.face),detail:q(A.detail),pf}:{...A,fx:1-A.fx}};
/* between two heights of the picture: where it begins, ends and weighs */
function span(A,y0,y1){const c=new Float64Array(A.VC);let t=0;for(let j=0;j<A.VB;j++){const a=A.y+A.h*j/A.VB,b=A.y+A.h*(j+1)/A.VB,k=Math.max(0,Math.min(b,y1)-Math.max(a,y0))/(b-a);if(k>0)for(let i=0;i<A.VC;i++){c[i]+=A.pf[j*A.VC+i]*k;t+=A.pf[j*A.VC+i]*k}}if(!t)return{l:A.x,r:A.x+A.w,c:A.x+A.w/2};const at=q=>{let s=0;for(let i=0;i<A.VC;i++){if(s+c[i]>=t*q)return A.x+A.w*(i+(c[i]?(t*q-s)/c[i]:0))/A.VC;s+=c[i]}return A.x+A.w};let s=0;for(let i=0;i<A.VC;i++)s+=c[i]*(i+.5);return{l:at(.025),r:at(.975),c:A.x+A.w*s/t/A.VC}}
/* picture pixels -> box pixels: left, top, scale, and the line below which nothing is shown */
function solve(x,A0,w,h,P,F,ph){F=F||{};let A=anatOf(x,A0);const flip=!!P.flip!==!!F.f;if(flip)A=mirror(A);let X,Y,k,end=A.H,bleed=P.bleed??40;const L=x.look||{};
 if(A.kind==='photo'&&!(P.face&&A.head)){k=Math.max(w/A.W,h/A.H);X=Math.min(0,Math.max(w-A.W*k,w*.5-A.fx*A.W*k));Y=L.fy!==undefined?(h-A.H*k)*L.fy/100:Math.min(0,Math.max(h-A.H*k,h*.42-A.fy*A.H*k));bleed=1e5}
 else if(P.face){const f=A.face||{x:A.W/2,y:A.H*.2,d:A.H*.2};k=h*P.face/f.d;X=w*(P.cx??.5)-f.x*k;Y=h*P.cy-f.y*k;bleed=1e5}
 else if(P.detail){const d=A.detail||{x:A.x+A.w/2,y:A.y+A.h/2,d:Math.min(A.w,A.h)*.5};k=Math.min(w,h)*P.detail/d.d;X=w/2-d.x*k;Y=h/2-d.y*k;bleed=1e5}
 else if(A.kind==='mass'){k=Math.min(w*P.mf/A.w,h*P.mh/A.h);X=w*(P.cx??.5)-(A.x+A.w/2)*k;const ow=A.w*k;X=ow<=w?Math.max(0-A.x*k,Math.min(w-(A.x+A.w)*k,X)):w/2-(A.x+A.w/2)*k;Y=h*P.my-(A.y+A.h/2)*k;bleed=1e5;if(F.c!==undefined)end=A.y+A.h*(1-F.c/100)}
 else{const crown=A.head?A.head.top:A.by,bust=A.kind==='bust',half=A.kind==='half',c=F.c??(bust?0:half?10:28);end=A.y+A.h*(1-c/100);const U=bust?Math.max(A.by+A.bh-crown,A.head?A.head.r*17:A.bh*1.5):A.by+A.bh-crown,avail=Math.max(A.h*.15,end-crown),want=Math.min(avail,U*(half?Math.min(1,P.show+.24):P.show)),s=span(A,crown,crown+want),cw=Math.max(1,s.r-s.l),kh=h*(1-P.top)/want,kw=w*(1+P.over)/cw;k=Math.min(kh,Math.max(kw,kh*.76));
  const mid=A.head?.5*A.head.x+.5*s.c:s.c;X=w*P.cx-mid*k;const l=s.l*k+X,r=s.r*k+X,m=w*.015;if(cw*k<=w-2*m){if(l<m)X+=m-l;else if(r>w-m)X-=r-(w-m)}else{const d=(l+r)/2-w/2;X-=Math.sign(d)*Math.max(0,Math.abs(d)-w*.06);if(A.head){const hx=A.head.x*k+X;if(hx<w*.2)X+=w*.2-hx;if(hx>w*.8)X-=hx-w*.8}}
  Y=h*P.top-crown*k;const low=-h*.02-A.y*k;if(Y<low)Y=Math.min(low,h*(P.top+.08)-crown*k);if(end*k+Y<h+1)Y=h+1-end*k}
 if(F.z||F.x||F.y){const z=F.z||1;X=(X-w/2)*z+w/2+(F.x||0)/100*w;Y=(Y-h/2)*z+h/2+(F.y||0)/100*h;k*=z}
 const bot=Math.min(end*k+Y,h+bleed);return{X,Y,k,W:A.W*k,H:A.H*k,flip,rot:F.r||0,clip:Math.max(0,A.H*k+Y-bot),end}}
/* ---- pictures on the page ---- */
const picSrc={};
function pic(x,pl,alt='',more=''){if(!x.art)return`<img src="${figOf(x)}" alt="${alt}" ${more}>`;picSrc[x.kind==='user'?'u:'+x.id:'s:'+x.id]=x;return`<img class="fr" data-fr="${x.kind==='user'?'u:':'s:'}${esc(x.id)}" data-pl="${pl}" src="${x.art}" alt="${alt}" draggable="false" ${more}>`}
const frBoxes=new WeakMap(),frRO=new ResizeObserver(l=>{for(const e of l)for(const i of e.target.querySelectorAll(':scope>img.fr'))seatPic(i)});
const picX=i=>{const k=i.dataset.fr,id=k.slice(2);return id==='preview'?picSrc[k]:(k[0]==='u'?findUser(id):find(id))||picSrc[k]};
const placeOf=i=>{const pl=i.dataset.pl;return(pl==='card'||pl==='wide'||pl==='ucard')&&document.body.classList.contains('seek')&&i.closest('#grid')?'seek':pl==='wide'&&isPh()?'card':pl};
function seatPic(i){const box=i.parentNode;if(!box||!i.isConnected)return;const x=picX(i);if(!x)return;const src=i.getAttribute('src'),A=anatomyNow(src);if(!A){anatomy(src).then(()=>seatPic(i),()=>i.classList.add('on','raw'));return}
 const cs=getComputedStyle(box),pl=parseFloat(cs.paddingLeft)||0,pt=parseFloat(cs.paddingTop)||0,w=box.clientWidth-pl-(parseFloat(cs.paddingRight)||0),h=box.clientHeight-pt-(parseFloat(cs.paddingBottom)||0);if(w<2||h<2)return;const p=placeOf(i),q=solve(x,A,w,h,ruleOf(p),frameOf(x,p)),s=i.style;s.left=(pl+q.X).toFixed(2)+'px';s.top=(pt+q.Y).toFixed(2)+'px';s.width=q.W.toFixed(2)+'px';s.height=q.H.toFixed(2)+'px';s.scale=q.flip?'-1 1':'';s.rotate=q.rot?q.rot+'deg':'';s.clipPath=q.clip>.5&&A.kind!=='photo'?`inset(-60px -60px ${q.clip.toFixed(1)}px -60px)`:'';i._fr=q;i.classList.add('on');i.dispatchEvent(new Event('seat'))}
function wirePics(root){const l=root.matches?.('img.fr')?[root]:root.querySelectorAll?.('img.fr')||[];for(const i of l){if(frBoxes.has(i))continue;frBoxes.set(i,1);seatPic(i);frRO.observe(i.parentNode)}}
const reseatPics=(root=document)=>root.querySelectorAll('img.fr').forEach(seatPic);
new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.nodeType===1)wirePics(n)}).observe(document.documentElement,{childList:true,subtree:true});
/* the same, on a canvas */
async function drawPic(g,x,pl,X,Y,w,h,o={}){const A=await anatomy(x.art),im=o.im||await liveImg(x.art),q=solve(x,A,w,h,{...ruleOf(pl),...o.rule},o.F||frameOf(x,pl));g.save();g.translate(X,Y);g.beginPath();g.rect(-9999,-9999,19999,9999+Math.min(h+(o.bleed??0),q.Y+q.H-q.clip));g.clip();if(q.rot||q.flip){g.translate(q.X+q.W/2,q.Y+q.H/2);g.rotate(q.rot*Math.PI/180);g.scale(q.flip?-1:1,1);g.translate(-q.X-q.W/2,-q.Y-q.H/2)}g.imageSmoothingQuality='high';g.drawImage(im,q.X,q.Y,q.W,q.H);g.restore();return q}
