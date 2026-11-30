/* ===== ART ENGINE: inks an original figure, ground and emblem for any Stand. Everything is drawn here; no outside artwork. ===== */
const INK='#120a18';
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const n1=n=>Math.round(n*10)/10;
const hex2=h=>{h=h.replace('#','');if(h.length===3)h=[...h].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16)||0)};
const rgb2=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const x=hex2(a),y=hex2(b);return rgb2(x.map((v,i)=>v+(y[i]-v)*t))};
const lum=h=>{const[r,g,b]=hex2(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const onColor=(h,d=INK,l='#fdf4e1')=>contrast(h,d)>=contrast(h,l)?d:l;
const toHsl=h=>{let[r,g,b]=hex2(h).map(v=>v/255),M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m,s=d?d/(1-Math.abs(2*l-1)):0,H=0;if(d)H=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return[H*60,s,l]};
const fromHsl=(H,s,l)=>{H=((H%360)+360)%360;const a=s*Math.min(l,1-l),f=k=>{k=(k+H/30)%12;return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))};return rgb2([f(0),f(8),f(4)])};

/* ink primitives */
/* paths that start and end on the centre line get no ink along it, so mirrored halves join without a seam */
const P=(d,fill,sw=6,x='')=>/^M0 /.test(d)&&/[LC ]0 -?[\d.]+Z$/.test(d)&&fill!=='none'
  ?`<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="1.6"/><path d="${d.slice(0,-1)}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`
  :`<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const F=(d,fill=INK,x='')=>`<path d="${d}" fill="${fill}" ${x}/>`;
const C=(x,y,r,fill,sw=6)=>`<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}"${sw?` stroke="${INK}" stroke-width="${sw}"`:''}/>`;
const B=(x0,y0,cx,cy,x1,y1,w=7,c=INK)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;
  return `<path d="M${n1(x0)} ${n1(y0)}Q${n1(cx+nx)} ${n1(cy+ny)} ${n1(x1)} ${n1(y1)}Q${n1(cx-nx)} ${n1(cy-ny)} ${n1(x0)} ${n1(y0)}Z" fill="${c}"/>`};
/* a row of tapered hatch strokes from p to q, each running (dx,dy) */
const H=(x0,y0,x1,y1,dx,dy,n=8,w=3,c=INK,seed=1)=>{const r=rng(seed+n*7+x0*3);let o='';for(let i=0;i<n;i++){const t=n>1?i/(n-1):0,k=.6+r()*.6,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;o+=B(x,y,x+dx*k*.35,y+dy*k*.35,x+dx*k,y+dy*k,w,c)}return o};
const poly=(a,f,sw=5)=>P('M'+a.map(p=>n1(p[0])+' '+n1(p[1])).join('L')+'Z',f,sw);
const pol=(cx,cy,r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
const star=(cx,cy,R,r,k,rot=-Math.PI/2)=>{let o='M';for(let i=0;i<k*2;i++){const p=pol(cx,cy,i%2?r:R,rot+i*Math.PI/k);o+=(i?'L':'')+n1(p[0])+' '+n1(p[1])}return o+'Z'};
const wedge=(cx,cy,r0,r1,a,w0,w1)=>{const p=[pol(cx,cy,r0,a-w0),pol(cx,cy,r1,a-w1),pol(cx,cy,r1,a+w1),pol(cx,cy,r0,a+w0)];return'M'+p.map(q=>n1(q[0])+' '+n1(q[1])).join('L')+'Z'};
const spiral=(cx,cy,R,turns=2.6,w=6,c=INK,dir=1)=>{let d='',N=Math.round(turns*18);for(let i=0;i<=N;i++){const t=i/N,p=pol(cx,cy,R*(1-t*.94),dir*t*turns*2*Math.PI);d+=(i?'L':'M')+n1(p[0])+' '+n1(p[1])}return`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`};
const gear=(cx,cy,R,k,f,sw=5,hole=.36)=>{let d='M';for(let i=0;i<k*4;i++){const a=(i+.5)*Math.PI/(k*2),rr=(i%4<2)?R:R*.8,p=pol(cx,cy,rr,a);d+=(i?'L':'')+n1(p[0])+' '+n1(p[1])}return P(d+'Z',f,sw)+C(cx,cy,R*hole,INK,0)+C(cx,cy,R*hole*.5,f,0)};
const rose=(x,y,R,f,sw=4)=>{let o='';for(let k=0;k<3;k++){const rr=R*(1-k*.3),m=6-k;for(let i=0;i<m;i++){const a=i*2*Math.PI/m+k*.6,p=pol(x,y,rr*.55,a);o+=C(p[0],p[1],rr*.48,mix(f,INK,k*.12),sw)}}return o+spiral(x,y,R*.36,1.6,sw*.9)};
const moth=(x,y,s,f)=>`<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">${[1,-1].map(k=>`<g transform="scale(${k} 1)">${P('M4 -10C30 -60 84 -62 96 -40C98 -14 60 4 30 6C64 10 70 40 48 52C26 58 10 30 4 14Z',f,6)}${C(62,-34,11,INK,0)}</g>`).join('')}${P('M0 -22C9 -18 9 26 0 40C-9 26 -9 -18 0 -22Z',INK,2)}</g>`;
const plane=(x,y,s,rot,f,f2)=>`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)}) scale(${n1(s*100)/100})">${P('M0 -70L50 46L14 34L0 60L-14 34L-50 46Z',f,5)}${F('M0 -70L14 34L0 60Z',f2)}${F('M0 -70L50 46L14 34Z',mix(f,INK,.18))}<path d="M0 -70L0 60M0 -70L14 34M0 -70L-14 34" stroke="${INK}" stroke-width="4" fill="none"/></g>`;
const shard=(x,y,w,h,rot,f)=>`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)})">${P(`M0 ${-h}L${w} ${-h*.3}L${w*.5} ${h*.7}L${-w*.4} ${h}L${-w} ${-h*.1}Z`,f,5)}${F(`M0 ${-h}L${w} ${-h*.3}L${w*.1} ${h*.05}Z`,mix(f,'#ffffff',.55))}${F(`M${w*.1} ${h*.05}L${w} ${-h*.3}L${w*.5} ${h*.7}Z`,mix(f,INK,.35))}</g>`;
const feather=(x,y,len,a,w,f)=>{const c=Math.cos(a),s=Math.sin(a),X=x+len*c,Y=y+len*s;return P(`M${n1(x)} ${n1(y)}Q${n1(x+len*.5*c-w*s)} ${n1(y+len*.5*s+w*c)} ${n1(X)} ${n1(Y)}Q${n1(x+len*.5*c+w*s)} ${n1(y+len*.5*s-w*c)} ${n1(x)} ${n1(y)}Z`,f,5)+B(x,y,x+len*.5*c,y+len*.5*s,X,Y,2)};

/* surface marks used on armour, shoulders and foreheads */
function mark(kind,x,y,R,c,r){
  switch(kind){
    case'spiral':return spiral(x,y,R,2.6,Math.max(4,R*.13),INK)+spiral(x,y,R*.97,2.6,Math.max(1.5,R*.04),c.a);
    case'gear':return gear(x,y,R,9,c.a,5);
    case'rose':return rose(x,y,R,c.a);
    case'star':return P(star(x,y,R,R*.42,5),c.a,5);
    case'eye':return P(`M${x-R} ${y}Q${x} ${y-R*1.1} ${x+R} ${y}Q${x} ${y+R*1.1} ${x-R} ${y}Z`,c.g,5)+C(x,y,R*.4,INK,0)+C(x-R*.12,y-R*.14,R*.12,'#fff',0);
    case'rivet':{let o='';for(let i=0;i<6;i++){const p=pol(x,y,R*.78,i*Math.PI/3+.5);o+=C(p[0],p[1],R*.13,c.a,3)}return C(x,y,R*.46,c.p2,5)+P(star(x,y,R*.3,R*.17,6),INK,0)+o}
    case'scale':{let o='';for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){const xx=x+(i+(j%2?.5:0))*R*.5,yy=y-R*.5+j*R*.42;o+=`<path d="M${n1(xx-R*.25)} ${n1(yy)}a${n1(R*.25)} ${n1(R*.3)} 0 0 0 ${n1(R*.5)} 0" fill="${c.a}" stroke="${INK}" stroke-width="4"/>`}return o}
    case'stripe':{let o='';for(let i=-2;i<=2;i++)o+=B(x-R+i*8,y+i*R*.38,x,y+i*R*.38-R*.28,x+R,y+i*R*.38+R*.12,R*.09);return o}
    case'crack':return`<path d="M${x-R} ${y-R*.4}l${R*.5} ${R*.3}l${-R*.1} ${R*.3}l${R*.5} ${R*.1}l${R*.1} ${R*.5}l${R*.5} ${R*.1}M${x-R*.1} ${y+R*.2}l${R*.3} ${-R*.6}l${R*.5} ${-R*.1}" fill="none" stroke="${c.g}" stroke-width="${R*.12}" stroke-linejoin="bevel"/><path d="M${x-R} ${y-R*.4}l${R*.5} ${R*.3}l${-R*.1} ${R*.3}l${R*.5} ${R*.1}l${R*.1} ${R*.5}l${R*.5} ${R*.1}M${x-R*.1} ${y+R*.2}l${R*.3} ${-R*.6}l${R*.5} ${-R*.1}" fill="none" stroke="${INK}" stroke-width="${R*.05}"/>`;
    case'web':{let o='';for(let i=0;i<8;i++){const p=pol(x,y,R,i*Math.PI/4);o+=`M${n1(x)} ${n1(y)}L${n1(p[0])} ${n1(p[1])}`}for(let k=1;k<4;k++){for(let i=0;i<8;i++){const a=pol(x,y,R*k/3.4,i*Math.PI/4),b=pol(x,y,R*k/3.4,(i+1)*Math.PI/4);o+=`M${n1(a[0])} ${n1(a[1])}Q${n1(x+(a[0]+b[0]-2*x)*.36)} ${n1(y+(a[1]+b[1]-2*y)*.36)} ${n1(b[0])} ${n1(b[1])}`}}return`<path d="${o}" fill="none" stroke="${c.a}" stroke-width="4"/>`}
    case'fold':return F(`M${x-R} ${y-R*.6}L${x+R*.2} ${y-R*.2}L${x-R*.1} ${y+R*.9}Z`,mix(c.p,INK,.22))+`<path d="M${x-R} ${y-R*.6}L${x+R} ${y+R*.5}M${x+R*.2} ${y-R}L${x-R*.1} ${y+R*.9}" stroke="${INK}" stroke-width="4"/>`;
    case'facet':return F(`M${x} ${y-R}L${x+R*.8} ${y}L${x} ${y+R*.2}Z`,mix(c.p,'#ffffff',.5))+F(`M${x} ${y+R*.2}L${x+R*.8} ${y}L${x+R*.1} ${y+R}Z`,mix(c.p,INK,.3))+`<path d="M${x} ${y-R}L${x+R*.8} ${y}L${x+R*.1} ${y+R}L${x-R*.7} ${y+R*.2}ZM${x-R*.7} ${y+R*.2}L${x} ${y+R*.2}L${x+R*.8} ${y}M${x} ${y-R}L${x} ${y+R*.2}L${x+R*.1} ${y+R}" fill="none" stroke="${INK}" stroke-width="4"/>`;
    case'moon':return P(`M${x+R*.3} ${y-R}A${R} ${R} 0 1 0 ${x+R*.3} ${y+R}A${R*.78} ${R*.78} 0 1 1 ${x+R*.3} ${y-R}Z`,c.a,5);
    case'flame':return P(`M${x} ${y-R}C${x+R*.2} ${y-R*.4} ${x+R*.8} ${y-R*.2} ${x+R*.6} ${y+R*.5}C${x+R*.4} ${y+R} ${x-R*.5} ${y+R} ${x-R*.6} ${y+R*.4}C${x-R*.7} ${y} ${x-R*.3} ${y-R*.1} ${x-R*.3} ${y-R*.5}C${x-R*.1} ${y-R*.4} ${x-R*.1} ${y-R*.7} ${x} ${y-R}Z`,c.a,5)+F(`M${x} ${y+R*.7}C${x+R*.4} ${y+R*.5} ${x+R*.2} ${y+R*.1} ${x} ${y-R*.2}C${x-R*.1} ${y+R*.2} ${x-R*.4} ${y+R*.4} ${x} ${y+R*.7}Z`,c.g);
  }
  return'';
}

/* ---------- heads: half drawings, x measured from the centre line ---------- */
const HEADS={
hero(c,r,L){return{sil:'M0 168C74 162 132 204 138 292C140 340 134 392 124 420C112 462 88 498 52 530C34 540 14 542 0 542Z',
 top:P('M36 362L116 330L106 364L62 378Z',c.g,4)+F('M78 346L96 338L94 366L80 370Z')+F('M28 354L118 316L124 328L60 358L34 366Z'),mid:['spiral','star','eye','moon','flame','web'].includes(L.surface)&&['none','hood','spikes','horns'].includes(L.gear)?mark(L.surface,400,222,L.surface==='spiral'?36:30,c,r):'',
 s:P('M0 168C74 162 132 204 138 292C140 340 134 392 124 420C112 462 88 498 52 530C34 540 14 542 0 542Z',c.b)
 +F('M132 356C110 392 80 424 66 478C88 468 108 448 124 420Z',c.b2)
 +F('M0 336L28 350L118 304L134 318L128 364L98 388L46 384L18 368L0 374Z')
 +P('M0 296L24 320L108 276L142 288L136 318L118 316L30 354L0 342Z',c.p)
 +P('M0 330L16 354L12 412L32 434L26 450L0 458Z',c.b,5)+F('M0 448L26 447L15 456L0 460Z')
 +B(40,444,60,468,62,506,5)+F('M0 480C12 471 24 473 54 484C34 492 14 491 0 494Z')
 +P('M0 494C16 493 34 492 48 489C36 510 14 514 0 514Z',c.lip,4)+B(10,526,24,519,38,522,4)
 +B(136,384,96,408,70,452,7)+H(116,400,90,448,16,26,6,2.6)+H(16,360,10,410,-14,12,6,2)
 +P('M132 298C164 292 172 330 162 374C154 404 138 410 126 402Z',c.p)+spiral(147,348,17,2,4)
 +P('M0 138C98 134 168 196 154 302L136 298C126 262 96 246 62 258L28 300L0 318Z',c.p)
 +B(22,150,44,210,30,284,5)+B(74,158,112,200,128,264,6)+H(96,170,140,240,-18,22,8,2.6)}},
mech(c,r,L){let vent='';for(let i=0;i<4;i++)vent+=F(`M${8+i*22} 440L${20+i*22} 438L${18+i*20} 506L${8+i*20} 510Z`);
 return{sil:'M0 170L88 182L142 236L152 330L132 372L138 430L100 502L60 542L0 550Z',
 top:P('M14 334L122 312L132 334L64 354L14 346Z',c.g,3)+F('M86 318L104 315L108 346L90 350Z'),
 s:P('M150 250L206 262L214 356L146 372Z',c.p2)+P('M158 262L196 270L200 346L156 356Z',c.b2,4)+C(178,308,20,c.a,5)+C(178,308,8,INK,0)
 +P('M0 170L88 182L142 236L152 330L132 372L138 430L100 502L60 542L0 550Z',c.b)
 +P('M0 170L54 178L74 250L44 298L0 302Z',c.p)+P('M54 178L88 182L142 236L148 290L74 250Z',c.p2,5)
 +F('M0 318L122 296L150 320L140 366L62 376L0 354Z')
 +P('M0 416L62 398L136 420L104 502L60 542L0 550Z',c.p)+vent
 +P('M0 378L22 382L30 412L0 420Z',c.a,5)+B(134,382,120,400,72,396,5)
 +C(118,268,7,c.a,3)+C(66,208,7,c.a,3)+C(112,440,7,c.a,3)+H(136,250,148,320,-20,6,7,2.6)
 +P('M0 112L16 118L22 176L0 182Z',c.a,5)+P('M100 188L132 130L150 60L158 132L142 236Z',c.p2,5)}},
skull(c,r,L){let t='';for(let i=0;i<4;i++)t+=P(`M${i*22} 470L${i*22+20} ${468-i*2}L${i*22+18} ${500-i*3}Q${i*22+10} ${508-i*3} ${i*22+2} ${502-i*2}Z`,c.p,4)+P(`M${i*20} 508L${i*20+18} ${506-i*3}L${i*20+16} ${528-i*4}L${i*20+2} ${530-i*3}Z`,c.p,4);
 return{sil:'M0 160C92 154 152 214 150 306C150 356 132 386 118 402C112 430 112 448 100 472L88 506C66 536 30 544 0 544Z',
 top:C(74,354,22,c.g,0)+F(star(74,354,42,9,4,0),c.g)+C(74,354,8,INK,0),
 s:P('M0 160C92 154 152 214 150 306C150 356 132 386 118 402C112 430 112 448 100 472L88 506C66 536 30 544 0 544Z',c.p)
 +P('M22 330C52 292 116 304 126 346C128 392 92 412 58 404C32 396 14 360 22 330Z',INK,4)
 +F('M0 388L22 432L14 450L0 440Z')+F('M126 408C106 420 96 436 92 470C82 452 90 420 104 406Z')
 +F('M0 460L96 452L86 512L60 536L0 542Z')+t
 +B(0,214,40,200,60,236,4)+B(34,208,48,240,40,270,4)+B(20,296,60,276,130,300,8)+H(120,210,146,300,-22,14,9,3)+H(30,268,90,262,4,18,6,2.4)}},
insect(c,r,L){let hx='';for(let j=0;j<7;j++)for(let i=0;i<6;i++)hx+=`M${n1(40+i*24+(j%2)*12)} ${n1(246+j*26)}l10 6v12l-10 6l-10 -6v-12z`;let an='';for(let i=0;i<9;i++){const t=i/8,x=44+170*t,y=200-150*Math.sin(t*1.5);an+=B(x,y,x+6,y-30,x+26-20*t,y-58+t*20,5)+B(x,y,x+20,y+10,x+34,y+26,4)}
 return{sil:'M0 190C60 184 124 214 132 280C130 360 92 430 52 500L24 534L0 538Z',
 back:B(44,206,130,30,226,44,10)+an,
 s:P('M30 500C64 494 92 516 88 566C78 598 44 606 18 590C44 576 50 548 30 530L12 520Z',c.a)+B(38,512,74,520,74,566,4)
 +P('M0 190C60 184 124 214 132 280C130 360 92 430 52 500L24 534L0 538Z',c.b)
 +P('M34 300C52 226 150 208 190 264C212 330 172 420 106 430C56 424 22 366 34 300Z',c.g)
 +`<clipPath id="ie"><path d="M34 300C52 226 150 208 190 264C212 330 172 420 106 430C56 424 22 366 34 300Z"/></clipPath><g clip-path="url(#ie)"><path d="${hx}" fill="none" stroke="${INK}" stroke-width="3" opacity=".65"/>${F('M150 220C210 250 220 400 110 436L90 420C160 400 180 300 150 220Z',INK,'opacity=".55"')}${F('M60 270C74 246 104 238 120 242C100 254 84 272 76 300Z','#ffffff','opacity=".85"')}</g>`
 +P('M0 196L34 206L26 268L0 300Z',c.p,5)+C(0,236,12,c.a,4)+P('M0 372L20 388L26 450L14 500L0 506Z',c.p2,5)+B(6,420,14,430,24,426,3)+B(6,450,14,460,20,456,3)
 +H(100,440,60,496,-18,-10,7,2.6)}},
mask(c,r,L){return{sil:'M0 180C74 176 126 226 128 312C128 398 86 492 36 534C22 544 8 546 0 546Z',
 top:P('M22 350C48 314 96 314 124 336C104 366 60 380 34 366Z','#fffaf0',4)+C(80,346,18,c.g,3)+C(80,346,8,INK,0)+C(74,339,4,'#fff',0)+F('M18 352C46 306 98 304 132 330L146 318L136 338L150 338L130 348C102 324 54 326 32 356Z'),
 s:P('M0 180C74 176 126 226 128 312C128 398 86 492 36 534C22 544 8 546 0 546Z',c.p)
 +F('M128 330C124 396 100 450 60 506C84 470 96 420 100 372Z',mix(c.p,INK,.2))
 +P('M0 258C34 276 60 250 132 246C150 290 138 366 108 396C84 402 62 392 34 380C18 372 10 360 0 356Z',c.a,5)
 +B(32,366,60,384,104,366,3)
 +B(22,304,70,268,124,296,6)+`<path d="M30 276q14 -10 24 2t20 -6t22 -8M112 272q10 -14 20 -6M104 384q14 18 4 34" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`
 +C(44,264,4,c.g,2)+C(84,256,4,c.g,2)+C(118,256,4,c.g,2)
 +B(8,360,18,404,20,426,4)+F('M2 440L22 432L18 444L6 448Z')
 +P('M0 474C8 464 20 462 46 480C28 488 12 486 0 490Z',c.lip,4)+P('M0 489C14 489 32 487 44 481C34 510 12 516 0 516Z',c.lip,4)+F('M6 496C16 500 24 498 30 494L24 504L10 506Z','#fff','opacity=".6"')
 +P('M0 190L18 214L0 252Z',c.g,4)+P('M84 430l10 14l-10 22l-10 -22z',c.a,3)+H(110,380,84,460,-14,10,7,2.2)}},
beast(c,r,L){return{sil:'M0 190L62 196L132 250L144 330L112 400L80 440L70 520L34 566L0 572Z',
 top:P('M40 344L116 302L108 336L70 350Z',c.g,4)+F('M80 322L90 318L88 344L80 346Z'),
 s:P('M64 214L118 130L176 92L170 180L136 262Z',c.b)+F('M96 206L128 152L156 130L146 186L124 232Z',c.b2)
 +[0,1,2,3].map(i=>P(`M${130-i*10} ${270+i*48}L${206-i*18} ${300+i*56}L${118-i*10} ${340+i*40}Z`,c.b2,5)).join('')
 +P('M0 190L62 196L132 250L144 330L112 400L80 440L70 520L34 566L0 572Z',c.b)
 +F('M16 330L120 280L134 300L118 346L64 360L26 356Z')
 +P('M0 226L24 260L18 318L0 340Z',c.p,5)+B(26,290,76,262,128,262,9)
 +P('M0 350L34 372L64 436L66 486L34 494L0 480Z',c.p)+P('M0 416C20 412 40 420 42 436C34 452 14 456 0 452Z',INK,3)+C(22,428,4,'#fff',0)
 +F('M0 484L64 486L58 530L26 552L0 556Z')+P('M20 486L36 488L30 528Z',c.t,4)+P('M50 486L62 486L58 516Z',c.t,4)+P('M12 552L24 552L22 524Z',c.t,4)+F('M0 534L14 526L22 548L0 554Z',c.a)
 +H(60,400,30,400,10,24,4,2.4)+H(136,300,110,396,-26,4,8,3)+[0,1,2].map(i=>C(44+(i%2)*10,446+i*12,3,INK,0)).join('')}},
crystal(c,r,L){const w=t=>mix(c.b,'#ffffff',t),k=t=>mix(c.b,INK,t);const T=[[[0,120],[64,190],[0,260]],[[64,190],[0,260],[70,300]],[[64,190],[140,260],[70,300]],[[140,260],[70,300],[132,380]],[[70,300],[0,260],[0,400]],[[70,300],[0,400],[60,440]],[[70,300],[132,380],[60,440]],[[132,380],[60,440],[84,480]],[[60,440],[0,400],[0,500]],[[60,440],[84,480],[0,500]],[[84,480],[0,500],[0,590]]],tint=[w(.7),w(.35),k(.1),k(.4),w(.15),c.p,k(.25),k(.5),w(.5),k(.15),k(.35)];
 return{sil:'M0 120L64 190L140 260L132 380L84 480L0 590Z',
 top:P('M18 340C40 318 70 322 88 340C70 362 40 366 18 340Z',c.g,3)+F('M52 324L58 342L52 360L46 342Z'),
 s:T.map((t,i)=>poly(t,tint[i],4)).join('')+P('M0 120L64 190L140 260L132 380L84 480L0 590Z','none',8)
 +P('M0 312C34 286 84 300 104 340C84 384 30 396 0 372Z',INK,4)+P('M150 280L196 250L188 330L152 370Z',c.p,5)+F('M150 280L196 250L170 320Z',w(.8))+P('M96 190L150 110L140 228Z',w(.3),5)+F('M96 190L150 110L124 200Z',w(.8))
 +B(20,470,40,480,56,470,4)+B(0,506,10,512,26,504,4)}},
orb(c,r,L){let o='';for(let i=0;i<24;i++){const a=i*Math.PI/12;o+=F(wedge(400,370,150,i%2?196:178,a,.05,.02))}
 let m='';m+=C(400,370,200,c.b,8)+o.replace(/fill="[^"]*"/g,`fill="${c.b2}"`)+C(400,370,146,c.p,7)+C(400,370,118,INK,0);
 for(let i=0;i<32;i++)m+=F(wedge(400,370,60,114,i*Math.PI/16,.012,.07),i%2?c.a:c.g);
 m+=C(400,370,56,INK,0)+C(400,370,34,c.g,0)+C(400,370,16,INK,0)+F(star(400,370,64,8,4),c.g)+C(400,370,12,INK,0)+F('M300 300C330 260 380 244 412 246C370 262 338 290 322 324Z','#ffffff','opacity=".85"');
 m+=P('M196 360C260 262 540 262 604 360C560 300 480 276 400 276C320 276 240 300 196 360Z',c.a,6)+P('M196 380C260 478 540 478 604 380C560 440 480 464 400 464C320 464 240 440 196 380Z',c.a,6);
 for(let i=0;i<8;i++){const p=pol(400,370,172,i*Math.PI/4+.39);m+=C(p[0],p[1],11,c.a,4)}
 let k='';for(let i=0;i<20;i++){const a=i*Math.PI/10,R=i%2?330:430;k+=P(`M${pol(400,370,190,a-.15).map(n1).join(' ')}Q${pol(400,370,R*.72,a-.02).map(n1).join(' ')} ${pol(400,370,R,a+.14).map(n1).join(' ')}Q${pol(400,370,R*.72,a+.12).map(n1).join(' ')} ${pol(400,370,190,a+.15).map(n1).join(' ')}Z`,i%2?c.g:c.a,7)}return{sil:'M0 170A200 200 0 0 1 0 570Z',s:'',mid:k+m}},
fold(c,r,L){const k=t=>mix(c.p,INK,t);return{sil:'M0 150L110 220L150 330L90 470L0 560Z',
 top:P('M50 350L96 326L86 350L62 360Z',c.g,3),
 s:poly([[0,150],[110,220],[0,330]],c.p,6)+poly([[110,220],[150,330],[0,330]],k(.1),6)+poly([[150,330],[90,470],[0,330]],k(.22),6)+poly([[90,470],[0,560],[0,330]],k(.06),6)
 +poly([[110,220],[216,150],[150,330]],c.a,6)+poly([[110,220],[216,150],[176,252]],mix(c.a,INK,.3),5)+poly([[150,330],[238,380],[120,400]],k(.16),6)
 +F('M22 352L112 306L96 356L52 372Z')+F('M0 470L44 456L30 490L0 500Z',c.lip)+`<path d="M0 470L44 456L30 490L0 500M0 152V560" fill="none" stroke="${INK}" stroke-width="5"/>`+`<path d="M0 418L22 430L0 440" fill="none" stroke="${INK}" stroke-width="5"/>`+P('M0 190L18 214L0 244L0 190Z',c.a,4)}}
};

/* ---------- headgear (half) ---------- */
const GEAR={
none:()=>'',
crest:c=>P('M0 60L18 84L26 150L28 262L0 300Z',c.a)+B(8,90,12,180,6,270,4)+P('M66 168L112 70L132 60L134 130L116 196Z',c.p)+B(116,80,108,130,92,174,4),
horns:c=>P('M74 176C96 120 160 110 206 60C214 130 190 200 132 230Z',c.t)+B(100,170,160,140,200,80,6)+H(118,200,186,130,-18,-14,7,3),
crown:c=>P('M0 196L0 84L24 132L46 70L70 138L104 84L108 150L148 120L136 226C96 196 46 188 0 196Z',c.a)+C(0,84,12,c.g,4)+C(46,70,9,c.g,4)+C(104,84,9,c.g,4)+C(148,120,9,c.g,4)+P('M0 188C50 182 100 194 138 222L132 246C96 218 46 208 0 214Z',c.p,5)+C(34,200,6,c.g,3)+C(76,208,6,c.g,3),
spikes:c=>[0,1,2,3,4].map(i=>{const a=-Math.PI/2+i*.36+.02,p=pol(0,310,150,a-.15),q=pol(0,310,270-i*20,a),s=pol(0,310,150,a+.15);return poly([p,q,s],i%2?c.a:c.p,6)}).join(''),
antenna:c=>B(40,190,90,90,150,70,7)+C(150,70,16,c.g,5)+C(150,70,6,INK,0)+B(0,180,0,110,0,60,6)+C(0,56,14,c.a,5),
roses:c=>P('M60 190C110 170 170 190 190 240C150 240 110 230 60 190Z',c.b2,5)+P('M120 250C170 250 200 290 190 330C160 320 130 300 120 250Z',c.b2,5)+rose(108,196,52,c.a)+rose(40,158,40,c.lip)+rose(152,262,34,c.lip),
moon:c=>P('M0 140C-1 140 70 130 96 60C150 130 120 214 40 214C20 214 6 210 0 206Z',c.a)+B(20,196,90,200,108,110,6)+C(0,96,15,c.g,5),
hood:c=>P('M0 96C120 84 214 190 208 350C204 450 180 520 150 590L118 580C150 500 164 400 150 316C134 220 70 190 0 190Z',c.b)+B(60,112,180,190,188,360,8)+B(120,220,170,330,146,500,6)+H(150,160,200,320,-24,18,9,3),
flame:c=>P('M0 70C24 100 18 140 40 150C44 110 70 90 78 40C110 80 100 130 116 160C134 140 136 120 150 100C176 160 160 230 136 256C96 190 40 190 0 196Z',c.a)+F('M0 120C16 140 20 168 44 176C56 158 70 140 78 100C92 140 96 170 116 190C122 200 128 214 124 222C88 182 40 182 0 188Z',c.g),
hat:c=>P('M0 60C60 54 104 70 112 110L120 200L0 214Z',c.b)+P('M0 188C80 180 180 190 236 236C180 262 70 246 0 250Z',c.p)+P('M0 160L118 168L120 204C80 198 40 196 0 200Z',c.a,5)+B(60,76,90,120,96,160,5)+H(130,220,220,236,-14,12,8,2.6)
};

/* ---------- bodies ---------- */
const NECK='M0 500L70 486C74 548 92 580 150 606L120 700L0 720Z';
const BODIES={
muscle(c,r,L){const D='M146 604C226 570 340 600 378 700C398 776 388 860 352 910C300 890 246 830 214 756C190 706 166 654 146 604Z',PE='M0 668C62 636 150 630 206 664C246 700 254 776 238 826C204 878 92 884 0 846Z';
 return{sil:[NECK,'M0 560L90 566C120 590 170 606 214 612L230 800L190 1000L0 1000Z',D,PE],
 s:P('M0 820L214 840L176 1000L0 1000Z',c.b)+[0,1].map(i=>P(`M6 ${862+i*76}C40 ${852+i*76} 84 ${856+i*76} 104 ${872+i*76}C108 ${900+i*76} 96 ${926+i*76} 84 ${932+i*76}C50 ${938+i*76} 24 ${936+i*76} 6 ${928+i*76}Z`,c.b,5)).join('')+H(206,846,180,980,-30,4,10,3.4)+B(0,690,0,760,0,842,4)+B(0,860,0,930,0,1000,4)
 +P(NECK,c.b)+F('M0 540C40 560 60 560 78 540C88 590 60 640 24 690L0 700Z',c.b2)+B(66,520,40,600,14,676,8)+B(96,590,70,640,30,690,6)
 +P('M60 560C100 586 150 604 210 616L150 668C100 660 60 660 30 690Z',c.b,5)
 +P(PE,c.b)+F('M236 826C204 878 92 884 0 846L0 826C90 862 190 858 238 780Z',c.b2)+B(20,700,90,660,196,680,5)+H(206,690,236,800,-34,8,10,3.2)
 +P(D,c.b)+B(176,640,290,640,338,760,7)+B(220,760,270,820,346,880,8)+F('M352 910C300 890 246 830 214 756C260 820 320 850 372 830Z',c.b2)+H(300,620,376,760,-20,30,9,3.4)
 +(L.surface!=='none'?mark(L.surface,286,716,62,c,r):'')}},
plate(c,r,L){const D='M140 596C236 548 360 590 396 704C410 780 396 830 360 870C310 862 250 826 214 760Z',PE='M0 660C62 632 156 624 216 660C258 704 262 782 240 836C196 888 92 894 0 856Z';
 return{sil:[NECK,'M0 560L90 566L230 620L230 800L190 1000L0 1000Z',D,PE,'M214 760C250 826 310 862 360 870L400 1000L230 1000Z'],
 s:P('M216 770C250 830 300 858 372 850L410 1000L240 1000Z',c.b)+B(300,870,330,930,330,1000,8)+H(370,870,396,1000,-34,6,9,3.4)
 +P('M0 820L222 830L184 1000L0 1000Z',c.b)+P('M0 868L96 876L110 930L0 950Z',c.p,5)+P('M0 950L104 936L100 1000L0 1000Z',c.p2,5)+H(206,850,184,990,-44,4,10,3.4)
 +P(NECK,c.b)+F('M0 540C40 560 60 560 78 540C88 590 60 640 24 690L0 700Z',c.b2)+B(66,520,40,600,14,676,8)+B(96,590,70,640,30,690,6)
 +P('M60 556C100 582 150 600 210 612L150 668C100 660 60 660 30 690Z',c.b,5)
 +P(PE,c.p)+F('M240 836C196 888 92 894 0 856L0 834C90 870 196 866 244 780Z',c.p2)+B(16,690,90,650,206,676,5)+P('M0 668L34 674L44 760L0 800Z',c.a,5)+H(214,700,240,810,-34,8,10,3.2)
 +P('M120 600L206 590L250 650L190 706Z',c.p2,5)
 +P(D,c.p)+P('M140 596C236 548 360 590 396 704L372 716C340 620 240 590 152 622Z',c.a,5)+B(230,756,280,820,352,852,7)+F('M360 870C310 862 250 826 214 760C268 816 330 830 400 790Z',c.p2)+H(330,622,392,740,-22,28,9,3.4)
 +(L.surface!=='none'?mark(L.surface,292,722,62,c,r)+mark(L.surface,132,762,40,c,r):'')}},
frame(c,r,L){return{sil:['M0 500L60 500L90 600L320 560L420 680L420 1000L0 1000Z'],
 s:P('M0 500L56 500L70 560L120 620L120 720L0 720Z',c.b2)+[0,1,2,3].map(i=>P(`M0 ${556+i*36}L${62+i*8} ${550+i*36}L${66+i*8} ${572+i*36}L0 ${580+i*36}Z`,c.p2,5)).join('')
 +P('M96 600L210 590L240 1000L0 1000L0 720Z',c.b)+P('M0 690L130 660L208 700L190 820L90 850L0 830Z',c.p)
 +P('M0 850L84 868L180 840L170 910L0 930Z',c.p2,5)+[0,1,2].map(i=>F(`M20 ${948+i*22}L150 ${938+i*22}L148 ${948+i*22}L20 ${958+i*22}Z`)).join('')
 +P('M150 640C190 600 220 640 236 700C250 770 214 800 230 880',"none",16)+`<path d="M150 640C190 600 220 640 236 700C250 770 214 800 230 880" fill="none" stroke="${c.a}" stroke-width="10" stroke-dasharray="14 7"/>`
 +P('M226 792L330 780L356 1000L236 1000Z',c.b2)+gear(286,850,56,10,c.a)
 +P('M196 560L330 540L424 640L430 770L352 800L240 780L190 690Z',c.p)+P('M196 560L330 540L424 640L396 660L318 576L206 594Z',c.a,5)+P('M352 800L430 770L430 720L340 748L236 730L240 780Z',c.p2,5)
 +[[226,626],[330,600],[392,690],[246,740],[340,770]].map(p=>C(p[0],p[1],9,c.a,4)).join('')+H(330,620,410,720,-26,30,8,3.4)
 +(L.surface!=='none'?mark(L.surface,304,672,54,c,r):''),mid:C(400,760,58,c.p2,6)+C(400,760,42,INK,0)+F(star(400,760,38,14,6),c.g)+C(400,760,11,INK,0)}},
robe(c,r,L){return{sil:[NECK,'M60 560C150 590 300 560 420 720L420 1000L0 1000L0 700Z'],
 s:P('M100 560C160 470 240 430 320 440C290 500 290 560 310 620L180 720Z',c.a)+P('M112 566C170 500 226 470 280 470C256 520 250 570 262 620L176 690Z',mix(c.a,INK,.35),4)+H(160,540,250,480,20,40,8,3)
 +P(NECK,c.p)+F('M0 540C40 560 60 560 78 540C88 590 60 640 24 690L0 700Z',mix(c.p,INK,.25))+B(66,520,40,600,14,676,6)+P('M0 596C34 604 60 596 84 580L92 604C60 624 30 630 0 626Z',c.a,5)+P('M0 616l14 20l-14 34z',c.g,4)
 +P('M70 600C160 600 320 560 430 740L430 1000L0 1000L0 760Z',c.b)+B(220,640,250,800,200,1000,10)+B(310,660,360,820,330,1000,10)+B(150,700,180,840,130,1000,8)+F('M430 740L430 1000L330 1000C380 900 380 800 340 660Z',c.b2)
 +P('M0 760L70 600C100 660 110 740 60 820L0 900Z',c.p)+B(60,650,80,740,20,830,5)
 +P('M70 600C120 610 150 660 150 720C120 800 60 860 0 920L0 884C60 830 100 760 92 690Z',c.a,5)+H(150,740,60,860,-20,-14,9,3)
 +(L.surface!=='none'?mark(L.surface,256,744,58,c,r):''),mid:mark(L.surface==='none'?'star':L.surface,400,922,36,c,r)}},
thorax(c,r,L){let fur='';for(let i=0;i<9;i++){const a=.1+i*.32;fur+=poly([pol(0,640,150,a-.16),pol(0,640,252+(i%2)*30,a),pol(0,640,150,a+.16)],i%2?c.p:c.p2,5)}
 return{sil:['M0 540L120 560L330 640L300 1000L0 1000Z'],
 s:P('M110 640C200 600 320 640 350 760C320 800 240 780 190 740Z',c.b)+B(160,670,260,660,320,740,6)+P('M300 740C360 790 380 880 372 1000L320 1000C326 900 300 830 262 780Z',c.b)
 +P('M0 760L170 760C200 850 170 940 120 1000L0 1000Z',c.b)+[0,1,2].map(i=>P(`M0 ${828+i*60}C70 ${822+i*60} 130 ${812+i*60} ${168-i*14} ${796+i*60}L${160-i*16} ${840+i*60}C110 ${866+i*60} 50 ${874+i*60} 0 ${872+i*60}Z`,i%2?c.a:c.p2,5)).join('')
 +fur+P('M0 520L56 520C70 570 110 590 150 620L90 720L0 740Z',c.p)+H(140,640,60,720,-12,-30,8,3)
 +P('M0 620L46 640L52 700L0 730Z',c.a,5),mid:L.surface!=='none'?mark(L.surface,400,678,30,c,r):''}},
shards(c,r,L){const w=t=>mix(c.b,'#ffffff',t),k=t=>mix(c.b,INK,t);return{sil:['M0 560L110 620L330 560L420 760L300 1000L0 1000Z'],
 s:poly([[0,560],[70,600],[40,700],[0,690]],k(.3),5)+poly([[60,640],[180,600],[250,720],[120,800]],w(.4),6)+poly([[180,600],[330,540],[410,690],[250,720]],w(.7),6)+poly([[250,720],[410,690],[390,860]],k(.2),6)+poly([[120,800],[250,720],[390,860],[210,900]],c.p,6)+poly([[0,690],[60,640],[120,800],[0,860]],w(.15),6)+poly([[0,860],[120,800],[210,900],[60,1000],[0,1000]],k(.15),6)+poly([[210,900],[390,860],[330,1000],[60,1000]],k(.45),6)
 +poly([[330,540],[372,410],[430,600],[410,690]],c.a,6)+poly([[330,540],[372,410],[380,610]],mix(c.a,'#ffffff',.6),4)+poly([[180,600],[214,500],[260,568]],w(.5),5),mid:mark('eye',400,760,46,c,r)}},
none(){return{sil:[],s:''}}
};

/* ---------- arms ---------- */
function fist(x,y,s,rot,c,wrap){return`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`
 +P('M-80 -54C-70 -86 62 -92 84 -60C94 -20 90 44 68 74C30 92 -44 92 -70 68C-92 30 -94 -26 -80 -54Z',c.b)
 +F('M84 -60C94 -20 90 44 68 74C52 82 30 86 8 87C50 60 64 0 50 -78Z',c.b2)
 +[-40,0,40].map((v,i)=>B(v,-78+Math.abs(i-1)*4,v+5,-30,v+2,26,5)).join('')
 +[-60,-20,20,60].map(v=>`<path d="M${v-17} ${-48}q17 -26 34 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`+B(v-12,-32,v,-40,v+12,-32,3)).join('')
 +P('M-78 24C-44 4 36 10 56 34C60 62 24 72 -14 66C-48 68 -80 60 -78 24Z',c.b,5)+B(-40,22,0,14,40,32,3)+P('M28 24C44 24 56 32 56 42C46 50 32 48 24 44Z',c.p,4)
 +(wrap?[0,1].map(i=>P(`M-86 ${-24+i*22}C-40 ${-36+i*22} 40 ${-38+i*22} 90 ${-26+i*22}L88 ${-6+i*22}C40 ${-18+i*22} -40 ${-16+i*22} -84 ${-4+i*22}Z`,c.p,4)).join(''):'')+`</g>`}
const ARMS={none:()=>'',
guard(c,r,L){const wrap=L.surface==='spiral'||L.surface==='stripe',bands=[0,1,2,3,4].map(i=>P(`M${112+i*18} ${846+i*36}C${170+i*20} ${852+i*32} ${230+i*20} ${840+i*26} ${286+i*16} ${812+i*28}L${300+i*16} ${838+i*28}C${240+i*20} ${872+i*26} ${176+i*20} ${884+i*32} ${124+i*18} ${878+i*36}Z`,i%2?c.p2:c.p,5)).join('');
 return P('M110 840C130 930 190 990 240 1010L430 1010C420 930 360 860 296 800Z',c.b)+F('M430 1010C420 930 360 860 296 800L270 820C340 880 372 950 372 1010Z',c.b2)+(wrap?bands:mark(L.surface==='none'?'rivet':L.surface,270,930,44,c,r)+B(140,870,200,950,270,990,6))+H(312,822,420,960,-34,16,9,3.6)+fist(190,778,1.06,-10,c,wrap)},
blades(c,r,L){return P('M300 1010C260 900 200 800 150 720C230 740 350 820 420 1010Z',c.p)+B(170,740,290,840,340,1000,8)+P('M150 720C120 640 110 540 150 440C190 540 236 660 262 780Z',c.a)+F('M150 440C150 560 180 680 262 780C236 660 190 540 150 440Z',mix(c.a,INK,.35))+H(176,560,240,720,-18,18,8,3)},
claws(c,r,L){const fing=(x,y,a,l,k)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${P(`M-24 20C-30 ${-l*.3} -26 ${-l*.5} -22 ${-l*.62}L22 ${-l*.62}C28 ${-l*.5} 28 ${-l*.3} 24 20Z`,c.b,6)}${F(`M24 20C28 ${-l*.3} 28 ${-l*.5} 22 ${-l*.62}L4 ${-l*.62}C14 ${-l*.4} 12 ${-l*.1} 6 20Z`,c.b2)}${P(`M-22 ${-l*.62}C-26 ${-l*.8} -24 ${-l*.96} -16 ${-l*1.08}L18 ${-l*1.06}C26 ${-l*.94} 26 ${-l*.8} 22 ${-l*.62}Z`,c.b,6)}${P(`M-18 ${-l*1.04}C-14 ${-l*1.3} 0 ${-l*1.5} 26 ${-l*1.66}C20 ${-l*1.4} 26 ${-l*1.2} 20 ${-l*1.04}Z`,c.t,6)}${B(-18,-l*.62,0,-l*.56,18,-l*.62,4)}${B(-12,-l*.3,0,-l*.24,12,-l*.3,3)}</g>`;
 return P('M252 1010C236 960 226 920 214 876L356 856C392 910 420 960 430 1010Z',c.b)+B(250,900,262,950,284,1004,6)+H(366,880,414,1000,-34,10,8,3.4)
 +fing(330,800,44,96,1)+fing(296,776,20,112,1)+fing(248,764,2,116,1)+fing(200,778,-16,104,1)
 +P('M186 784C210 756 310 752 348 790C372 830 372 880 342 910C300 934 240 930 206 898C184 866 176 820 186 784Z',c.b)+F('M348 790C372 830 372 880 342 910C318 924 288 928 262 926C320 900 344 850 330 776Z',c.b2)
 +P('M190 900C160 886 136 850 132 806C128 776 144 764 160 778C176 800 188 820 212 832Z',c.b,6)+P('M134 806C122 776 124 744 146 722C150 746 158 766 168 788Z',c.t,5)
 +B(212,820,262,800,326,820,5)+B(216,852,262,838,320,858,4)+B(232,800,222,850,244,906,5)+(L.surface!=='none'&&L.surface!=='stripe'?mark(L.surface,272,862,36,c,r):'')}
};

/* ---------- what rises behind the figure ---------- */
const BACKS={none:()=>'',
halo(c){let o=C(400,350,322,c.a,8)+C(400,350,286,INK,0)+C(400,350,276,c.p,0);for(let i=0;i<36;i++)o+=F(wedge(400,350,i%3?312:290,i%3?346:392,i*Math.PI/18,i%3?.03:.07,.004),i%3?INK:c.a,`stroke="${INK}" stroke-width="5"`);for(let i=0;i<48;i++)o+=F(wedge(400,350,90,272,i*Math.PI/24,.002,.028),c.a);return o+C(400,350,322,'none',8)},
moon(c){return C(430,330,310,c.p,8)+F('M430 20a310 310 0 0 1 0 620a360 360 0 0 0 0 -620Z',c.a)+C(330,220,44,mix(c.p,INK,.15),0)+C(520,470,60,mix(c.p,INK,.15),0)+C(300,440,30,mix(c.p,INK,.15),0)+C(470,150,24,mix(c.p,INK,.15),0)+C(430,330,310,'none',8)},
wings(c,r){const one=P('M40 520C120 300 250 120 396 40C420 180 380 330 300 430C380 440 400 560 350 680C290 780 160 800 60 720Z',c.b)+P('M90 500C150 340 250 190 356 110C370 210 340 310 270 400C210 470 150 500 90 500Z',c.p,5)+C(262,280,60,c.a,7)+C(262,280,34,INK,0)+C(262,280,16,c.g,0)+P('M90 560C170 500 290 480 330 540C350 620 290 700 220 720C150 720 110 660 90 560Z',c.p2,5)+C(242,610,38,c.a,6)+C(242,610,18,INK,0)+[0,1,2,3,4].map(i=>B(70,520,170+i*20,300+i*60,372-i*12,120+i*100,5)).join('')+H(390,80,350,660,-34,20,26,4);return`<g transform="translate(400 0)">${one}</g><g transform="translate(400 0) scale(-1 1)">${one}</g>`},
legs(c){const L=[[60,600,200,330,330,60,396,330],[60,640,260,470,372,330,400,620],[60,690,260,620,392,640,392,900],[60,740,220,760,330,820,330,1000]];const one=L.map(l=>`<path d="M${l[0]} ${l[1]}L${l[2]} ${l[3]}L${l[4]} ${l[5]}L${l[6]} ${l[7]}" fill="none" stroke="${INK}" stroke-width="48" stroke-linejoin="miter" stroke-linecap="butt"/><path d="M${l[0]} ${l[1]}L${l[2]} ${l[3]}L${l[4]} ${l[5]}L${l[6]} ${l[7]}" fill="none" stroke="${c.b}" stroke-width="33" stroke-linejoin="miter"/><path d="M${l[0]} ${l[1]}L${l[2]} ${l[3]}L${l[4]} ${l[5]}L${l[6]} ${l[7]}" fill="none" stroke="${c.a}" stroke-width="9" stroke-dasharray="34 26"/>`+C(l[2],l[3],28,c.p,7)+C(l[4],l[5],24,c.p,7)).join('');return`<g transform="translate(400 0)">${one}</g><g transform="translate(400 0) scale(-1 1)">${one}</g>`},
spikes(c,r){let o='';for(let i=0;i<22;i++){const a=-Math.PI+i*Math.PI/21,R=360+r()*130;o+=P(wedge(400,520,200,R,a,.12,.004),i%2?c.a:c.p2,6)}return o},
rings(c){const e=(rx,ry,rot,w,f)=>`<g transform="rotate(${rot} 400 400)"><ellipse cx="400" cy="400" rx="${rx}" ry="${ry}" fill="none" stroke="${INK}" stroke-width="${w+12}"/><ellipse cx="400" cy="400" rx="${rx}" ry="${ry}" fill="none" stroke="${f}" stroke-width="${w}"/></g>`;return e(370,120,-24,22,c.a)+e(340,150,38,16,c.p)+e(300,300,0,8,c.g)},
cape(c){const one=P('M60 560C220 480 340 520 398 640L400 1010L120 1010Z',c.a)+P('M110 620C230 560 300 600 340 700L330 1010L140 1010Z',mix(c.a,INK,.45),5)+B(250,540,360,740,360,1000,10)+H(380,640,396,1000,-40,10,16,4);return`<g transform="translate(400 0)">${one}</g><g transform="translate(400 0) scale(-1 1)">${one}</g>`},
gears(c){return gear(190,290,170,14,c.p2,8,.3)+gear(612,220,140,12,c.a,8,.3)+gear(640,560,150,13,c.p2,8,.3)+gear(150,620,120,11,c.a,8,.3)},
hair(c){const L=[[300,980,90],[372,820,80],[392,640,74],[380,470,66],[330,330,56]];const one=L.map((l,i)=>P(`M30 150C${130+i*22} ${100+i*18} ${230+i*14} ${190+i*10} ${l[0]-90} ${360+(4-i)*60}C${l[0]-130} ${l[1]-110} ${l[0]-60} ${l[1]-60} ${l[0]} ${l[1]}C${l[0]-100} ${l[1]+10} ${l[0]-190} ${l[1]-60} ${l[0]-210} ${l[1]-170}C${100} ${420} ${70} ${300} ${40} ${260}Z`,i%2?c.b2:c.b,7)).join('')+L.map((l,i)=>B(96,200+i*30,180+i*20,300+i*20,l[0]-96-i*20,l[1]-150,6,c.a)).join('');return`<g transform="translate(400 0)">${one}</g><g transform="translate(400 0) scale(-1 1)">${one}</g>`},
swarm(c,r){let o='';for(let i=0;i<30;i++){const a=i*.62+.4,R=170+i*9.5,x=400+R*Math.cos(a)*.98,y=470+R*Math.sin(a)*.9;o+=plane(x,y,.5+i*.018,(a*180/Math.PI)+165,i%4===0?c.a:c.p,mix(i%4===0?c.a:c.p,INK,.35))}return o},
shards(c,r){let o='';for(let i=0;i<20;i++){const a=i*.83,R=260+r()*150,p=pol(400,430,R,a);o+=shard(p[0],p[1],16+r()*26,46+r()*64,a*57+90,i%3?c.b:c.a)}return o},
flames(c,r){let o='';for(let k=0;k<3;k++)for(let i=0;i<7;i++){const x=20+i*126+(k%2)*60+r()*24,h=[640,430,240][k]+r()*150-Math.abs(i-3)*(k?20:-34),w=[84,74,62][k];o+=P(`M${n1(x-w)} 1010C${n1(x-w*1.5)} ${n1(1000-h*.36)} ${n1(x+w*.5)} ${n1(1000-h*.5)} ${n1(x-w*.2)} ${n1(1000-h)}C${n1(x+w*.5)} ${n1(1000-h*.8)} ${n1(x+w*.7)} ${n1(1000-h*.7)} ${n1(x+w*.6)} ${n1(1000-h*.56)}C${n1(x+w*.9)} ${n1(1000-h*.62)} ${n1(x+w)} ${n1(1000-h*.7)} ${n1(x+w*1.02)} ${n1(1000-h*.78)}C${n1(x+w*1.5)} ${n1(1000-h*.4)} ${n1(x+w*1.3)} ${n1(1000-h*.2)} ${n1(x+w)} 1010Z`,[mix(c.a,INK,.45),c.a,c.g][k],7)}return o},
petals(c,r){let o='';for(let k=0;k<3;k++){const m=13-k*2;for(let i=0;i<m;i++)o+=feather(400,470,430-k*90,i*2*Math.PI/m+k*.3,96-k*14,k%2?c.p:k?c.lip:c.a)}return o},
web(c){let d='',o='';const N=14;for(let i=0;i<N;i++){const p=pol(400,400,620,i*2*Math.PI/N);d+=`M400 400L${n1(p[0])} ${n1(p[1])}`}for(let k=1;k<9;k++)for(let i=0;i<N;i++){const R=k*62,a=pol(400,400,R,i*2*Math.PI/N),b=pol(400,400,R,(i+1)*2*Math.PI/N);d+=`M${n1(a[0])} ${n1(a[1])}Q${n1(400+(a[0]+b[0]-800)*.42)} ${n1(400+(a[1]+b[1]-800)*.42)} ${n1(b[0])} ${n1(b[1])}`}return`<path d="${d}" fill="none" stroke="${INK}" stroke-width="11"/><path d="${d}" fill="none" stroke="${c.p}" stroke-width="5"/>`}
};

/* ---------- compose ---------- */
function palette(L){const b=L.base,p=L.plate,a=L.accent,g=L.glow;return{b,p,a,g,b2:mix(b,INK,.42),p2:mix(p,INK,.28),lip:L.lip||mix(a,'#c2185b',.35),t:mix(p,'#fff6dd',.6)}}
function drawFigure(L,seed=1){
  const c=palette(L),r=rng(seed),M=s=>`<g transform="translate(400 0)">${s}</g><g transform="translate(400 0) scale(-1 1)">${s}</g>`;
  const head=(HEADS[L.head]||HEADS.hero)(c,r,L),body=(BODIES[L.body]||BODIES.muscle)(c,r,L);
  const clip=(id,ds)=>`<clipPath id="${id}">${ds.map(d=>`<path d="${d}" transform="translate(400 0)"/><path d="${d}" transform="translate(400 0) scale(-1 1)"/>`).join('')}</clipPath>`;
  const lit=`<pattern id="dt" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle cx="5.5" cy="5.5" r="3.6" fill="${INK}"/></pattern>`;
  const rim=(d,o)=>`<path d="${d.slice(0,-1)}" transform="translate(412 7) scale(-1 1)" fill="none" stroke="#ffffff" stroke-width="11" opacity="${o}"/>`;
  const head0=L.head==='orb'?'':`<g clip-path="url(#ch)">${rim(head.sil,.5)}${F('M416 100L424 300L446 350L418 400L436 436L420 470L430 560L640 620L640 100Z','url(#dt)','opacity=".5"')}${F('M486 100L482 250L520 330L490 400L506 440L470 500L440 570L640 620L640 100Z',INK,'opacity=".5"')}${H(486,180,446,540,-30,12,14,3.4)}</g>`;
  const body0=body.sil.length?`<g clip-path="url(#cb)">${F('M408 540L430 650L412 760L440 860L420 1000L840 1010L840 500Z','url(#dt)','opacity=".42"')}${F('M470 520L500 660L590 720L560 800L600 900L560 1010L840 1010L840 520Z',INK,'opacity=".42"')}${F('M300 520L330 590C360 630 440 630 470 590L500 520Z',INK,'opacity=".5"')}</g>`:'';
  const gear=(GEAR[L.gear]||GEAR.none)(c,r,L),arms=(ARMS[L.arms]||ARMS.none)(c,r,L),back=(BACKS[L.back]||BACKS.none)(c,r,L);
  const hoodUnder=L.gear==='hood'||L.gear==='horns'||L.gear==='spikes';
  return`<defs>${lit}${clip('ch',[head.sil])}${body.sil.length?clip('cb',body.sil):''}</defs>`
   +back+(head.back?M(head.back):'')+M(body.s)+(body.mid||'')+body0+(hoodUnder?M(gear):'')+M(head.s)+(head.mid||'')+head0+(head.top?M(head.top):'')+(hoodUnder?'':M(gear))+M(arms)
   +(arms?`<g opacity=".34">${F('M620 830C720 880 800 940 800 1010L660 1010C690 940 660 880 600 840Z',INK)}</g>`:'');
}
const svgWrap=(inner,vb,x='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${x}>${inner}</svg>`;
const uri=s=>'data:image/svg+xml,'+encodeURIComponent(s).replace(/%20/g,' ').replace(/%3D/g,'=').replace(/%3A/g,':').replace(/%2F/g,'/').replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29');
const figureSvg=(L,seed)=>svgWrap(drawFigure(L,seed),'-45 0 890 1000','width="890" height="1000"');

/* ---------- grounds ---------- */
function groundSvg(kind,c1,c2,seed=3){
  const r=rng(seed),c3=mix(c1,INK,.55);let o=`<rect width="1200" height="1000" fill="${c1}"/>`;
  const cx=640,cy=430;
  if(kind==='burst'){for(let i=0;i<56;i++){const a=(i+r()*.5)*Math.PI/28;o+=F(wedge(cx,cy,90+r()*90,1500,a,.002,.02+r()*.03),i%3?c2:c3)}}
  else if(kind==='speed'){for(let i=0;i<90;i++){const y=-600+i*24+r()*14,w=4+r()*r()*26,x=r()*300;o+=F(`M${n1(x-200)} ${n1(y+700)}L${n1(1300)} ${n1(y-100)}L1300 ${n1(y-100+w)}Z`,i%4?c2:c3)}}
  else if(kind==='spiral'){for(let k=0;k<5;k++){let d='';const a0=k*2*Math.PI/5;for(let i=0;i<=60;i++){const t=i/60,p=pol(cx,cy,20+t*t*1000,a0+t*4.4);d+=(i?'L':'M')+n1(p[0])+' '+n1(p[1])}for(let i=60;i>=0;i--){const t=i/60,p=pol(cx,cy,20+t*t*1000,a0+.5+t*4.4);d+='L'+n1(p[0])+' '+n1(p[1])}o+=F(d+'Z',k%2?c3:c2)}}
  else if(kind==='rings'){for(let i=14;i>0;i--)o+=`<circle cx="${cx}" cy="${cy}" r="${i*62}" fill="${i%2?c1:(i%4?c2:c3)}"/>`;for(let i=0;i<60;i++){const p=pol(cx,cy,120+r()*760,r()*6.3);o+=F(star(p[0],p[1],6+r()*12,2,4),'#ffffff')}}
  else if(kind==='grid'){let d='';for(let i=0;i<30;i++){d+=`M${i*50-100} 0L${i*50-100} 1000M0 ${i*50}L1200 ${i*50}`}o+=`<path d="${d}" stroke="${c2}" stroke-width="3" fill="none"/>`;for(let i=0;i<16;i++){const x=Math.floor(r()*24)*50,y=Math.floor(r()*20)*50,w=50*(1+Math.floor(r()*4));o+=`<rect x="${x}" y="${y}" width="${w}" height="50" fill="${i%2?c2:c3}"/>`}for(let i=0;i<26;i++)o+=F(`M${i*60-80} 1000L${i*60-50} 1000L${i*60+10} 930L${i*60-20} 930Z`,c3)}
  else if(kind==='facets'){const pts=[];for(let y=0;y<6;y++)for(let x=0;x<7;x++)pts.push([x*200+(r()-.5)*150,y*200+(r()-.5)*150]);for(let y=0;y<5;y++)for(let x=0;x<6;x++){const a=pts[y*7+x],b=pts[y*7+x+1],d=pts[(y+1)*7+x],e=pts[(y+1)*7+x+1];for(const t of[[a,b,d],[b,e,d]])o+=`<path d="M${t.map(p=>n1(p[0])+' '+n1(p[1])).join('L')}Z" fill="${mix(r()>.5?c1:c2,r()>.5?'#ffffff':INK,r()*.35)}" stroke="${c3}" stroke-width="3"/>`}}
  else if(kind==='petals'){for(let i=0;i<46;i++){const x=r()*1200,y=r()*1000,s=40+r()*90,a=r()*360;o+=`<path transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a)})" d="M0 ${n1(-s)}C${n1(s*.7)} ${n1(-s*.5)} ${n1(s*.5)} ${n1(s*.6)} 0 ${n1(s*.8)}C${n1(-s*.5)} ${n1(s*.6)} ${n1(-s*.7)} ${n1(-s*.5)} 0 ${n1(-s)}Z" fill="${i%3?c2:c3}"/>`}}
  else if(kind==='web'){let d='';const N=18;for(let i=0;i<N;i++){const p=pol(cx,cy,1300,i*2*Math.PI/N+.1);d+=`M${cx} ${cy}L${n1(p[0])} ${n1(p[1])}`}for(let k=1;k<13;k++)for(let i=0;i<N;i++){const R=k*k*5+k*28,a=pol(cx,cy,R,i*2*Math.PI/N+.1),b=pol(cx,cy,R,(i+1)*2*Math.PI/N+.1);d+=`M${n1(a[0])} ${n1(a[1])}Q${n1(cx+(a[0]+b[0]-2*cx)*.42)} ${n1(cy+(a[1]+b[1]-2*cy)*.42)} ${n1(b[0])} ${n1(b[1])}`}o+=`<path d="${d}" fill="none" stroke="${c2}" stroke-width="5"/>`}
  else if(kind==='waves'){for(let j=0;j<15;j++){let d=`M-60 ${j*74}`;for(let i=0;i<13;i++)d+=`q50 ${j%2?-64:-40} 100 0t0 0`;d+=`L1300 ${j*74+120}L-60 ${j*74+120}Z`;o+=`<path d="${d}" fill="${j%3===0?c3:j%2?c2:c1}" stroke="${INK}" stroke-width="4"/>`}}
  else if(kind==='checks'){for(let y=0;y<12;y++)for(let x=0;x<14;x++)if((x+y)%2)o+=`<path d="M${x*100-100+y*18} ${y*90}l100 0l18 90l-100 0z" fill="${y%3?c2:c3}"/>`}
  else{for(let y=0;y<26;y++)for(let x=0;x<31;x++){const R=18*(1-y/30);o+=`<circle cx="${x*40+(y%2)*20}" cy="${1000-y*38}" r="${n1(R)}" fill="${c2}"/>`}}
  return svgWrap(o,'0 0 1200 1000','preserveAspectRatio="xMidYMid slice" width="1200" height="1000"');
}

/* ---------- emblems (100x100, single colour + cut-outs) ---------- */
const EMBLEMS={
 fist:'M22 38q0-12 9-12q3-8 11-7q5-7 13-3q9-4 14 5q11 0 11 13v24q0 22-22 30H42Q22 76 22 54Z|M40 26v22M54 22v26M68 26v20M24 52q22-8 40 0q4 12-10 14H36',
 spiral:'|M50 50q6-8 12 0q4 14-12 16q-20 0-20-18q2-24 24-24q28 2 28 30q-4 30-34 30q-34-4-34-38q2-20 14-30',
 gear:'M43 8h14l3 12l9 4l11-6l10 10l-6 11l4 9l12 3v14l-12 3l-4 9l6 11l-10 10l-11-6l-9 4l-3 12H43l-3-12l-9-4l-11 6l-10-10l6-11l-4-9L0 65V51l12-3l4-9l-6-11l10-10l11 6l9-4Z|M50 38a14 14 0 1 0 .1 0',
 moon:'M62 8a44 44 0 1 0 22 70A38 38 0 0 1 62 8Z|M74 24l3 9l9 3l-9 3l-3 9l-3-9l-9-3l9-3Z',
 eye:'M4 50Q50 2 96 50Q50 98 4 50Z|M50 32a18 18 0 1 0 .1 0M50 44v12|M50 0v10M20 10l6 9M80 10l-6 9',
 rose:'M50 10q22-4 26 14q18 8 8 28q4 22-20 24q-14 14-28 0q-24-2-20-24q-10-20 8-28q4-18 26-14Z|M50 46q8-8 12 0q2 14-12 14q-18-2-16-18q4-16 22-14q18 4 16 24',
 spider:'M50 30a14 14 0 1 1-.1 0M50 56a18 20 0 1 1-.1 0|M50 66v18|M38 46L14 30L8 50M38 56L10 60L6 84M62 46L86 30L92 50M62 56L90 60L94 84M36 66L22 82L28 98M64 66L78 82L72 98M42 38L26 12L30 2M58 38L74 12L70 2',
 plane:'M50 2L92 84L60 74L50 98L40 74L8 84Z|M50 2L40 74M50 2L60 74M50 2v96',
 sun:'M50 24a26 26 0 1 1-.1 0|M50 40a10 10 0 1 0 .1 0|M50 0v14M50 86v14M0 50h14M86 50h14M15 15l10 10M75 75l10 10M85 15L75 25M25 75L15 85',
 star:'M50 2L64 36L98 38L70 60L80 96L50 76L20 96L30 60L2 38L36 36Z|',
 crystal:'M50 2L82 34L72 78L50 98L28 78L18 34Z|M18 34L50 44L82 34M50 44V98M28 78L50 44L72 78M50 2V44',
 flame:'M52 2q4 22 22 34q16 18 8 40q-10 22-34 22q-28-4-32-30q0-18 12-28q2 10 8 14q-2-32 16-52Z|M50 92q-14-4-14-18q4-12 14-20q12 10 14 20q-2 14-14 18',
 bolt:'M60 0L14 56H44L34 100L86 38H54Z|',
 skull:'M50 4q40 0 42 40q0 18-16 26v16q0 10-12 10H36q-12 0-12-10V70Q8 62 8 44Q10 4 50 4Z|M34 36a11 11 0 1 0 .1 0M66 36a11 11 0 1 0 .1 0M50 60l-6 10h12ZM40 82v14M50 82v14M60 82v14',
 key:'M30 6a24 24 0 1 1-.1 0M48 44l44 42l-8 10l-8-8l-8 8l-8-8l6-8l-30-30Z|M30 20a10 10 0 1 0 .1 0',
 clock:'M50 4a46 46 0 1 1-.1 0|M50 22v28l20 14M50 8v8M50 84v8M8 50h8M84 50h8',
 mask:'M8 12Q50 30 92 12Q98 70 50 96Q2 70 8 12Z|M22 42q12-12 22 2q-12 8-22-2M78 42q-12-12-22 2q12 8 22-2M34 70q16 12 32 0',
 moth:'M50 30q10-30 36-24q16 18-6 38q-10 6-24 6q22 4 20 24q-12 18-26-12q-14 30-26 12q-2-20 20-24q-14 0-24-6Q-2 24 14 6q26-6 36 24Z|M50 34v46M26 24a6 6 0 1 0 .1 0M74 24a6 6 0 1 0 .1 0|M50 28L38 2M50 28L62 2',
 blade:'M50 0L64 60H36Z M20 60H80V70H20Z M44 70H56V92L50 100L44 92Z|M50 0V60',
 drop:'M50 2Q84 46 84 66A34 32 0 0 1 16 66Q16 46 50 2Z|M32 66q2 16 16 18',
 hourglass:'M16 4H84V16Q80 38 60 50Q80 62 84 84V96H16V84Q20 62 40 50Q20 38 16 16Z|M30 26H70M50 46V80M34 86Q50 66 66 86',
 crown:'M4 24L28 48L50 8L72 48L96 24L86 84H14Z|M14 72H86M50 8v1M30 60h1M50 60h1M70 60h1',
 web:'|M50 50L50 0M50 50L93 25M50 50L93 75M50 50V100M50 50L7 75M50 50L7 25M50 8L86 30L86 70L50 92L14 70L14 30ZM50 22L74 36V64L50 78L26 64V36ZM50 36L62 43V57L50 64L38 57V43Z',
 hand:'M30 98V74Q10 56 12 44Q20 38 30 54V20q6-10 12 0V10q7-9 13 0v10q7-9 13 2v12q8-7 12 3v28q-2 20-14 24v10Z|M42 20v26M55 12v34M68 24v24',
 arrow:'M50 0L80 40L62 36L56 60L64 76L50 100L36 76L44 60L38 36L20 40Z|M50 18L58 32L50 46L42 32Z',
 wave:'M2 60Q20 8 56 14Q94 22 88 54Q80 34 62 38Q46 44 54 60Q74 82 98 70V96H2Z|M14 72Q30 88 52 84',
 chain:'|M24 34a14 14 0 0 1 20 0l10 10a14 14 0 0 1-20 20l-4-4M76 66a14 14 0 0 1-20 0L46 56a14 14 0 0 1 20-20l4 4',
 hex:'M50 2L92 26V74L50 98L8 74V26Z|M50 24L72 37V63L50 76L28 63V37Z'
};
function emblemSvg(name,fg,cut,size=100){const[f,s,t]=(EMBLEMS[name]||EMBLEMS.star).split('|');
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112" width="${size}" height="${size}" aria-hidden="true">${f?`<path d="${f}" fill="${fg}" stroke="${fg}" stroke-width="3" stroke-linejoin="round"/>`:''}${s?`<path d="${s}" fill="none" stroke="${f?cut:fg}" stroke-width="${f?5:8}" stroke-linecap="round" stroke-linejoin="round"/>`:''}${t?`<path d="${t}" fill="none" stroke="${fg}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`:''}</svg>`}
