/* ===== DUEL, THE INK: figures, things and places. Reads the fight, never touches it. ===== */
const DuelArt=(()=>{
const K='#120a18',PAP='#fdf4e1',PPM=118,TAU=Math.PI*2;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const poly2=(x,p,close=true)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));close&&x.closePath()};
const box=(x,a,b,w,h,r=0)=>{x.beginPath();r?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)};

/* ---------- pictures: measured, cut, torn, outlined ---------- */
const figs=new Map(),large=[];
function loadImg(src){return new Promise((ok,no)=>{const im=new Image();if(/^https?:/.test(src))im.crossOrigin='anonymous';im.onload=()=>ok(im);im.onerror=()=>{const j=new Image();j.onload=()=>ok(j);j.onerror=no;j.src=src};im.src=src;im.decoding='async'})}
function bounds(im,hint){const W=im.naturalWidth||im.width||400,H=im.naturalHeight||im.height||560,k=Math.min(1,360/Math.max(W,H)),c=cv(W*k,H*k),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);
 try{const d=x.getImageData(0,0,c.width,c.height).data;let a=c.width,b=c.height,e=-1,f=-1,n=0;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(d[(j*c.width+i)*4+3]>18){n++;if(i<a)a=i;if(i>e)e=i;if(j<b)b=j;if(j>f)f=j}
  if(f<0)throw 0;return{x:a/k,y:b/k,w:(e-a+1)/k,h:(f-b+1)/k,solid:n>c.width*c.height*.985}}catch(_){return hint||{x:0,y:0,w:W,h:H,solid:false}}}
/* opt: cut, faces (1 right, -1 left), glow, rim, size in metres (height target), area, maxw, ppm */
async function figure(key,src,opt){const k=key+'|'+src+'|'+(opt.ppm||PPM)+opt.glow+(opt.alt||'');if(!figs.has(k))figs.set(k,make(src,opt).catch(()=>{figs.delete(k);return null}));
 /* the very large ones are only kept while somebody is using them */
 if(opt.ppm>=200){const i=large.indexOf(k);if(i>=0)large.splice(i,1);large.push(k);if(large.length>10)figs.delete(large.shift())}return figs.get(k)}
/* a picture of separate pieces, taken apart along the space between them */
async function pieces(key,src,o){const k='P'+key+'|'+src+'|'+(o.ppm||PPM)+o.glow;if(!figs.has(k))figs.set(k,(async()=>{const im=await loadImg(src),W=im.naturalWidth,H=im.naturalHeight,z=Math.min(1,420/Math.max(W,H)),w=Math.ceil(W*z),h=Math.ceil(H*z),c=cv(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);let D;
 const cut=(m,box)=>{const t=cv(W,H),y=t.getContext('2d');y.drawImage(im,0,0);y.globalCompositeOperation='destination-in';y.imageSmoothingQuality='high';y.drawImage(m,0,0,W,H);return make(null,{...o,im:t,cut:0})};
 try{D=x.getImageData(0,0,w,h).data}catch(_){return Promise.all((o.boxes||[[0,0,.5,1],[.5,0,.5,1]]).map(([a,b,e,f])=>{const m=cv(w,h),y=m.getContext('2d');y.beginPath();y.ellipse((a+e/2)*w,(b+f/2)*h,e*w/2,f*h/2,0,0,TAU);y.fill();return cut(m)}))}
 const lab=new Int32Array(w*h),size=[0];for(let i=0;i<w*h;i++){if(lab[i]||D[i*4+3]<90)continue;const id=size.length;size.push(0);const st=[i];lab[i]=id;while(st.length){const p=st.pop();size[id]++;const X=p%w;for(const q of[X?p-1:-1,X<w-1?p+1:-1,p-w,p+w])if(q>=0&&q<w*h&&!lab[q]&&D[q*4+3]>=90){lab[q]=id;st.push(q)}}}
 const big=size.map((n,i)=>[n,i]).slice(1).sort((a,b)=>b[0]-a[0]).slice(0,2).map(q=>q[1]);if(big.length<2)big.push(big[0]);
 /* the soft edge goes to whichever piece is nearest */
 return Promise.all(big.map(id=>{const m=cv(w,h),y=m.getContext('2d'),d=y.createImageData(w,h);for(let i=0;i<w*h;i++){let on=lab[i]===id;if(!on&&!lab[i])for(const q of[i-1,i+1,i-w,i+w,i-w-1,i-w+1,i+w-1,i+w+1])if(lab[q]===id){on=true;break}if(on)d.data[i*4+3]=255}y.putImageData(d,0,0);return cut(m)}))})().catch(()=>{figs.delete(k);return null}));return figs.get(k)}
async function make(src,o){
 const im=o.im||await loadImg(src),b=bounds(im,o.hint),cut=b.solid?.12:o.cut??.38,sh=b.h*(1-cut),ppm=o.ppm||PPM;
 /* equal presence: same visible area, but nobody wider than the cap */
 let h=o.h,w=h*b.w/sh;if(o.area){const s=Math.sqrt(o.area/(w*h));h*=s;w*=s}if(o.maxw&&w>o.maxw){h*=o.maxw/w;w=o.maxw}if(o.maxh&&h>o.maxh){w*=o.maxh/h;h=o.maxh}
 const pad=Math.ceil(ppm*.12),pw=Math.round(w*ppm),ph=Math.round(h*ppm),c=cv(pw+pad*2,ph+pad*2),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,b.x,b.y,b.w,sh,pad,pad,pw,ph);
 if(b.solid){x.globalCompositeOperation='destination-in';poly2(x,[[pad+pw*.06,pad],[pad+pw,pad+ph*.04],[pad+pw*.94,pad+ph],[pad,pad+ph*.95]]);x.fill();x.globalCompositeOperation='source-over'}
 /* the torn edge */
 if(cut){const R=rng(hash(src||'')),tear=[],amp=ph*.06;let X=pad-4,up=true;while(X<pad+pw+6){tear.push([X,pad+ph-(up?R()*amp*1.35:R()*amp*.25)]);X+=ppm*(.05+R()*.09);up=!up}
 x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(-9,c.height+9);tear.forEach(p=>x.lineTo(p[0],p[1]));x.lineTo(c.width+9,c.height+9);x.fill();x.restore();
 x.save();x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,pad+ph*.7,0,pad+ph);g.addColorStop(0,o.glow+'00');g.addColorStop(.75,o.glow+'b8');g.addColorStop(1,o.glow+'ff');x.fillStyle=g;x.fillRect(0,pad+ph*.7,c.width,ph*.3+pad);
 const st=ppm*.075;x.fillStyle=K;for(let j=0;j<6;j++)for(let i=0;i<pw/st+2;i++){const r=st*.48*(1-j/6);x.beginPath();x.arc(pad+i*st+(j&1?st/2:0),pad+ph-j*st*.85,r*.62,0,TAU);x.fill()}
 x.lineWidth=ppm*.05;x.strokeStyle=K;x.lineJoin='round';poly2(x,tear,false);x.stroke();x.restore()}
 const tint=col=>{const t=cv(c.width,c.height),y=t.getContext('2d');y.drawImage(c,0,0);y.globalCompositeOperation='source-in';y.fillStyle=col;y.fillRect(0,0,t.width,t.height);return t};
 const ink=tint(K),glow=tint(o.glow),rim=tint(o.rim||o.glow),out=cv(c.width,c.height),y=out.getContext('2d');
 const ring=(m,r,n)=>{for(let i=0;i<n;i++){const a=i/n*TAU;y.drawImage(m,Math.cos(a)*r,Math.sin(a)*r)}};ring(rim,ppm*.062,16);ring(ink,ppm*.034,12);y.drawImage(c,0,0);
 const white=cv(c.width,c.height),q=white.getContext('2d');q.drawImage(tint('#ffffff'),0,0);
 return{c:out,white,ink,glow,w:c.width/ppm,h:c.height/ppm,faces:o.faces||1,ppm,solid:b.solid}}

/* ---------- things ---------- */
const OL=.05,hatch=(x,x0,y0,x1,y1,dx,dy,n,w=.018)=>{x.strokeStyle=K;x.lineWidth=w;x.lineCap='round';x.beginPath();for(let i=0;i<n;i++){const t=n>1?i/(n-1):0,a=x0+(x1-x0)*t,b=y0+(y1-y0)*t,k=.6+((i*37)%10)/18;x.moveTo(a,b);x.lineTo(a+dx*k,b+dy*k)}x.stroke()};
const fs=(x,fill,w=OL)=>{x.fillStyle=fill;x.fill();if(w){x.lineWidth=w;x.strokeStyle=K;x.lineJoin='round';x.stroke()}};
const inside=(x,f)=>{x.save();x.clip();f();x.restore()};
const PALS={wasteland:['#a58aa6','#6c4f7d','#d9c3cf'],workshop:['#b9583e','#7b2f2c','#e39a74'],kitchen:['#9fd8c4','#4c8f8c','#e4fff2']};
const STONE=['#93809f','#5c4674','#cfc0d8'];
function stone(x,b,c){poly2(x,b.lv);fs(x,c[0]);poly2(x,b.lv);inside(x,()=>{const n=b.lv.length;poly2(x,[...b.lv.slice(Math.floor(n*.25),Math.floor(n*.8)),[b.r*.1,-b.r*.1]]);x.fillStyle=c[1];x.fill();poly2(x,[b.lv[n-1],b.lv[0],b.lv[1],[b.r*.1,-b.r*.1]]);x.fillStyle=c[2];x.fill();x.strokeStyle=K;x.lineWidth=.03;x.beginPath();for(const i of[0,Math.floor(n*.35),Math.floor(n*.7)]){x.moveTo(b.r*.1,-b.r*.1);x.lineTo(b.lv[i][0]*.98,b.lv[i][1]*.98)}x.stroke();hatch(x,-b.r*.1,b.r*.2,b.r*.5,b.r*.7,b.r*.3,-b.r*.1,7,.02)});poly2(x,b.lv);x.lineWidth=OL;x.strokeStyle=K;x.lineJoin='round';x.stroke()}
function wood(x,w,h,c,{torn=0,grain=3}={}){const p=torn?[[-w/2,-h/2],[w/2-.05,-h/2],[w/2,-h*.2],[w/2-.08,0],[w/2+.02,h*.2],[w/2-.06,h/2],[-w/2+.04,h/2],[-w/2-.02,h*.1],[-w/2+.07,-h*.1]]:[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];poly2(x,p);fs(x,c[0]);poly2(x,p);inside(x,()=>{x.fillStyle=c[1];x.fillRect(-w,h*.12,w*2,h);x.fillStyle=c[2];x.fillRect(-w,-h/2,w*2,h*.16);x.strokeStyle=K;x.lineWidth=.016;x.beginPath();for(let i=0;i<grain;i++){const y=-h/2+h*(i+.8)/(grain+.4);x.moveTo(-w/2,y);x.bezierCurveTo(-w*.2,y+h*.12,w*.1,y-h*.12,w/2,y)}x.stroke()});poly2(x,p);x.lineWidth=OL;x.strokeStyle=K;x.lineJoin='round';x.stroke()}
const WOOD=['#c98a4b','#8f5430','#eec48a'],OLDW=['#8a6a78','#573f58','#bfa0a8'],STEEL=['#8f9db8','#4d5878','#dbe6f5'];
const PAINT={
 rock:(x,b)=>stone(x,b,STONE),pebble:(x,b)=>stone(x,b,STONE),boulder:(x,b)=>stone(x,b,STONE),chip:(x,b,p)=>stone(x,b,PALS[p]||STONE),
 crate(x){const s=1.1;box(x,-s/2,-s/2,s,s);fs(x,WOOD[0]);box(x,-s/2,-s/2,s,s);inside(x,()=>{x.fillStyle=WOOD[1];for(let i=0;i<4;i++)x.fillRect(-s/2,-s/2+s*(i+.78)/4,s,.05);x.strokeStyle=K;x.lineWidth=.028;x.beginPath();for(let i=1;i<4;i++){x.moveTo(-s/2,-s/2+s*i/4);x.lineTo(s/2,-s/2+s*i/4)}x.stroke();
   poly2(x,[[-s/2,s/2-.2],[s/2-.2,-s/2],[s/2,-s/2+.2],[-s/2+.2,s/2]]);fs(x,WOOD[2],.035)});
  for(const[a,c,w,h]of[[-s/2,-s/2,s,.17],[-s/2,s/2-.17,s,.17],[-s/2,-s/2,.17,s],[s/2-.17,-s/2,.17,s]]){box(x,a,c,w,h);fs(x,'#dba565',.035)}x.fillStyle=K;for(const a of[-1,1])for(const c of[-1,1]){x.beginPath();x.arc(a*(s/2-.085),c*(s/2-.085),.032,0,TAU);x.fill()}box(x,-s/2,-s/2,s,s);x.lineWidth=OL*1.2;x.strokeStyle=K;x.stroke()},
 plank:x=>{wood(x,1.5,.2,WOOD,{torn:1});x.fillStyle=K;for(const a of[-.6,.6]){x.beginPath();x.arc(a,-.02,.025,0,TAU);x.fill()}},
 log:x=>{wood(x,1.65,.4,OLDW,{grain:4});x.beginPath();x.ellipse(.82,0,.1,.2,0,0,TAU);fs(x,'#d9bfa8',.04);x.beginPath();x.ellipse(.82,0,.05,.1,0,0,TAU);x.lineWidth=.02;x.stroke()},
 branch:x=>{poly2(x,[[-.57,-.05],[-.1,-.08],[.12,-.26],[.17,-.23],[.06,-.06],[.57,-.015],[.58,.02],[.05,.07],[-.2,.2],[-.24,.17],[-.14,.07],[-.57,.08]]);fs(x,OLDW[0],.04);hatch(x,-.5,.03,.4,.02,.1,.02,7,.016)},
 tree(x){const p=[[-.25,1.7],[-.2,.6],[-.75,.1],[-1.0,-.75],[-.9,-.8],[-.62,-.1],[-.2,.2],[-.16,-.5],[-.5,-1.1],[-.42,-1.55],[-.34,-1.5],[-.36,-1.12],[-.05,-.75],[0,-1.7],[.1,-1.7],[.12,-.6],[.55,-.95],[.95,-1.0],[.97,-.9],[.6,-.82],[.18,-.2],[.2,.5],[.3,1.7]];poly2(x,p);fs(x,OLDW[0],.06);poly2(x,p);inside(x,()=>{x.fillStyle=OLDW[1];x.fillRect(.02,-2,.4,4);hatch(x,-.1,1.5,-.05,-1,.06,-.25,12,.022);hatch(x,.12,1.5,.08,-.6,.04,-.2,9,.022)});poly2(x,p);x.lineWidth=.06;x.stroke();x.beginPath();x.ellipse(-.02,.62,.07,.13,0,0,TAU);x.fillStyle=K;x.fill()},
 anvil(x){const p=[[-.65,-.39],[.45,-.39],[.65,-.3],[.65,-.2],[.3,-.06],[.16,.08],[.2,.2],[.42,.26],[.42,.39],[-.42,.39],[-.42,.26],[-.2,.2],[-.16,.08],[-.3,-.06],[-.62,-.16]];poly2(x,p);fs(x,'#5b6384',.065);poly2(x,p);inside(x,()=>{x.fillStyle='#343a5c';x.fillRect(-.7,-.02,1.4,.5);x.fillStyle='#a9b4d6';x.fillRect(-.7,-.39,1.4,.08);hatch(x,-.1,.05,.14,.3,.1,-.02,6,.02)});poly2(x,p);x.lineWidth=.065;x.stroke()},
 pipe(x){box(x,-.9,-.075,1.8,.15);fs(x,STEEL[0]);x.fillStyle=STEEL[2];x.fillRect(-.88,-.055,1.76,.03);x.fillStyle=STEEL[1];x.fillRect(-.88,.02,1.76,.04);for(const a of[-.95,.79]){box(x,a,-.12,.16,.24,.02);fs(x,'#c9a13a',.04)}},
 coil(x){for(const y of[-.4,.32]){box(x,-.27,y,.54,.1,.02);fs(x,STEEL[0],.04)}x.lineJoin='round';for(const[c,w]of[[K,.15],['#e6edf8',.075]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-.2,-.28);for(let i=0;i<5;i++)x.lineTo(i%2?-.2:.2,-.2+i*.11);x.stroke()}},
 rope(x){for(const[y,w]of[[.1,.44],[0,.4],[-.1,.33]]){x.beginPath();x.ellipse(0,y,w,.1,0,0,TAU);fs(x,'#d8b06a',.045);x.strokeStyle='#8f6530';x.lineWidth=.02;x.beginPath();for(let i=-5;i<6;i++){x.moveTo(i*w/6,y-.08);x.lineTo(i*w/6+.05,y+.08)}x.stroke()}x.beginPath();x.ellipse(0,-.11,.15,.04,0,0,TAU);x.fillStyle=K;x.fill();x.strokeStyle=K;x.lineWidth=.1;x.beginPath();x.moveTo(.36,.1);x.quadraticCurveTo(.5,.06,.46,.2);x.stroke();x.strokeStyle='#d8b06a';x.lineWidth=.05;x.stroke()},
 saw(x){const p=[];for(let i=0;i<44;i++){const a=i/44*TAU,r=i%2?.4:.5;p.push([Math.cos(a+(i%2?.08:0))*r,Math.sin(a+(i%2?.08:0))*r])}poly2(x,p);fs(x,STEEL[0],.04);x.beginPath();x.arc(0,0,.33,0,TAU);x.fillStyle=STEEL[2];x.fill();x.beginPath();x.moveTo(0,0);x.arc(0,0,.33,.5,1.7);x.fillStyle=STEEL[1];x.fill();x.beginPath();x.moveTo(0,0);x.arc(0,0,.33,3.6,4.3);x.fillStyle='#fff';x.fill();x.beginPath();x.arc(0,0,.14,0,TAU);fs(x,'#c9a13a',.04);x.beginPath();x.arc(0,0,.045,0,TAU);x.fillStyle=K;x.fill()},
 wrench(x){const p=[[-.48,-.05],[-.44,-.12],[-.3,-.12],[-.22,-.05],[.2,-.05],[.28,-.13],[.46,-.14],[.36,-.04],[.36,.04],[.46,.14],[.28,.13],[.2,.05],[-.22,.05],[-.3,.12],[-.44,.12],[-.48,.05]];poly2(x,p);fs(x,STEEL[0],.045);x.fillStyle=STEEL[2];x.fillRect(-.24,-.035,.44,.025);x.beginPath();x.arc(-.37,0,.05,0,TAU);x.fillStyle=K;x.fill()},
 pot(x){for(const s of[-1,1]){x.strokeStyle=K;x.lineWidth=.13;x.beginPath();x.arc(s*.43,-.02,.1,0,TAU);x.stroke();x.strokeStyle='#e0432f';x.lineWidth=.05;x.stroke()}const p=[[-.43,-.22],[.43,-.22],[.39,.25],[.33,.31],[-.33,.31],[-.39,.25]];poly2(x,p);fs(x,'#e0432f');poly2(x,p);inside(x,()=>{x.fillStyle='#9d1f2d';x.fillRect(.08,-.3,.5,.7);x.fillStyle='#ff9a7a';x.fillRect(-.36,-.2,.09,.4)});poly2(x,p);x.lineWidth=OL;x.stroke();box(x,-.47,-.3,.94,.1,.04);fs(x,'#ffc9a8',.045)},
 pan(x){box(x,-.02,-.05,.7,.1,.04);fs(x,'#2b2238',.045);const p=[[-.67,-.1],[.1,-.1],[.03,.12],[-.6,.12]];poly2(x,p);fs(x,'#4a4560');x.fillStyle='#8b86a8';x.fillRect(-.6,-.075,.64,.03);x.beginPath();x.arc(.58,0,.025,0,TAU);x.fillStyle=PAP;x.fill()},
 knife(x){poly2(x,[[-.1,-.085],[.3,-.075],[.46,.06],[.4,.085],[-.1,.085]]);fs(x,STEEL[2],.04);poly2(x,[[-.1,.02],[.43,.05],[.4,.075],[-.1,.075]]);x.fillStyle=STEEL[0];x.fill();box(x,-.45,-.065,.36,.13,.03);fs(x,'#3a1f2c',.04);x.fillStyle='#e6b422';for(const a of[-.36,-.2]){x.beginPath();x.arc(a,0,.022,0,TAU);x.fill()}},
 ice(x){box(x,-.6,-.5,1.2,1);fs(x,'#9fe6f2');box(x,-.6,-.5,1.2,1);inside(x,()=>{x.fillStyle='#d9fbff';poly2(x,[[-.6,-.5],[.1,-.5],[-.35,.5],[-.6,.5]]);x.fill();x.fillStyle='#5cbfd8';poly2(x,[[.6,-.1],[.6,.5],[.05,.5]]);x.fill();x.strokeStyle='#fff';x.lineWidth=.04;x.beginPath();x.moveTo(-.45,-.35);x.lineTo(-.2,-.35);x.moveTo(-.45,-.35);x.lineTo(-.45,.05);x.moveTo(.1,-.1);x.lineTo(.3,.16);x.lineTo(.22,.34);x.stroke()});box(x,-.6,-.5,1.2,1);x.lineWidth=OL;x.strokeStyle=K;x.stroke()},
 icicle:(x,b)=>{poly2(x,b.lv);fs(x,'#b7f1f7',.04);x.fillStyle='#fff';poly2(x,[b.lv[0],b.lv[1],[0,0]]);x.fill()},
 gas(x){box(x,-.31,-.5,.62,1.14,.16);fs(x,'#f06a1f',.06);box(x,-.31,-.5,.62,1.14,.16);inside(x,()=>{x.fillStyle='#a83412';x.fillRect(.06,-.6,.4,1.4);x.fillStyle='#ffc08a';x.fillRect(-.25,-.5,.07,1.1);x.fillStyle=K;x.fillRect(-.4,.02,.8,.3);x.fillStyle='#ffe14a';poly2(x,[[0,.04],[.1,.2],[.05,.3],[-.06,.3],[-.1,.18],[-.03,.2]]);x.fill()});box(x,-.31,-.5,.62,1.14,.16);x.lineWidth=.06;x.strokeStyle=K;x.stroke();box(x,-.13,-.65,.26,.17,.04);fs(x,'#c9a13a',.045)},
 plate(x){poly2(x,[[-.41,-.07],[.41,-.07],[.22,.07],[-.22,.07]]);fs(x,'#fffaf0',.04);x.fillStyle='#4aa3df';x.fillRect(-.36,-.045,.72,.025)},
 shard:(x,b)=>{poly2(x,b.lv);fs(x,'#e8fbff',.03)},
 lamp(x){poly2(x,[[-.16,-.42],[.16,-.42],[.5,.18],[-.5,.18]]);fs(x,'#1f8f86',.05);poly2(x,[[.02,-.42],[.16,-.42],[.5,.18],[.1,.18]]);x.fillStyle='#0f5a5c';x.fill();x.beginPath();x.arc(0,.2,.2,0,Math.PI);fs(x,'#fff0a8',.04);box(x,-.08,-.5,.16,.1);fs(x,K,0)},
 shelf(x){wood(x,3.1,.2,WOOD,{grain:2});for(const a of[-1.2,1.2]){poly2(x,[[a-.06,.1],[a+.06,.1],[a+.06,.5],[a-.06,.5]]);fs(x,'#3a2a44',.04)}},
 bolt(x){poly2(x,[[.26,0],[.02,-.13],[-.2,-.1],[-.28,-.16],[-.24,0],[-.28,.16],[-.2,.1],[.02,.13]]);fs(x,'#f1e8dc',.045);x.fillStyle='#e0aa3e';x.fillRect(-.1,-.09,.09,.18)},wall(){},
 bench(x){for(const a of[-1.1,1.1]){poly2(x,[[a-.13,-.3],[a+.13,-.3],[a+.09,.52],[a-.09,.52]]);fs(x,WOOD[1],.05)}poly2(x,[[-1.12,.1],[1.12,.1],[1.12,.26],[-1.12,.26]]);fs(x,WOOD[1],.045);x.save();x.translate(0,-.36);wood(x,2.7,.32,WOOD,{grain:2});x.restore();x.save();x.translate(0,-.1);wood(x,2.3,.22,['#b0743c','#7a4728','#dba86a'],{grain:1});x.restore();poly2(x,[[-.5,-.16],[-.3,-.16],[-.3,-.06],[-.5,-.06]]);fs(x,'#e0a21c',.03);poly2(x,[[.3,-.16],[.5,-.16],[.5,-.06],[.3,-.06]]);fs(x,'#e0a21c',.03)},
 stove(x){const w=2.5,h=1.35;box(x,-w/2,-h/2,w,h,.06);fs(x,'#2f2a4a',.07);box(x,-w/2,-h/2,w,h,.06);inside(x,()=>{x.fillStyle='#1d1833';x.fillRect(.2,-h,w,h*2);x.fillStyle='#6b6394';x.fillRect(-w/2,-h/2+.02,w,.07)});box(x,-.86,-.2,1.72,.62,.05);fs(x,'#0d0818',.05);const g=x.createLinearGradient(0,-.2,0,.42);g.addColorStop(0,'#ff7a1a');g.addColorStop(1,'#c0143c');x.fillStyle=g;poly2(x,[[-.74,.34],[-.6,.02],[-.45,.2],[-.25,-.1],[-.05,.16],[.15,-.12],[.35,.18],[.55,0],[.74,.34]]);x.fill();x.strokeStyle=K;x.lineWidth=.045;for(const a of[-.4,0,.4]){x.beginPath();x.moveTo(a,-.2);x.lineTo(a,.42);x.stroke()}
  for(const a of[-1,-.6,-.2,.2,.6,1]){x.beginPath();x.arc(a,-.4,.085,0,TAU);fs(x,'#e6b422',.035);x.strokeStyle=K;x.lineWidth=.03;x.beginPath();x.moveTo(a,-.4);x.lineTo(a,-.47);x.stroke()}box(x,-.95,.5,1.9,.07,.03);fs(x,'#c9c2e8',.03);for(const a of[-.6,.6]){box(x,a-.34,-h/2-.07,.68,.09,.02);fs(x,'#0d0818',.03)}}};
const EXT={tree:[1.2,1.9],shelf:[1.7,.6],stove:[1.4,.85],lamp:[.6,.55],log:[1,.3],pipe:[1.1,.2],pan:[.8,.2]};
function sprite(b,place){const st=b.hp>1e8?0:Math.min(3,Math.floor((1-b.hp/b.maxhp)*4)),q=b._sp;if(q&&q.st===st&&(!b.lv||b.sh==='b'||q.br===b.br))return q;
 const e=EXT[b.type]||[b.br+.12,b.br+.12],P=b.type==='boulder'||b.type==='stove'||b.type==='tree'?104:PPM,c=cv(e[0]*2*P,e[1]*2*P),x=c.getContext('2d');x.translate(c.width/2,c.height/2);x.scale(P,P);(PAINT[b.type]||PAINT.rock)(x,b,place);
 if(st>0){const R=rng(b.id*77);x.globalCompositeOperation='source-atop';x.lineJoin='bevel';for(let i=0;i<st*2;i++){const a=R()*TAU,r=b.br;let px=Math.cos(a)*r,py=Math.sin(a)*r;x.beginPath();x.moveTo(px,py);for(let k=0;k<4;k++){px+=(-px*.45)+(R()-.5)*r*.5;py+=(-py*.45)+(R()-.5)*r*.5;x.lineTo(px,py)}x.lineWidth=.06;x.strokeStyle=K;x.stroke();x.lineWidth=.018;x.strokeStyle='#fff8';x.stroke()}}
 return b._sp={c,st,br:b.br,w:c.width/P,h:c.height/P,hot:null,P}}
function hotOf(s,cold){const k=cold?'cold':'hot';if(s[k])return s[k];const t=cv(s.c.width,s.c.height),y=t.getContext('2d');y.drawImage(s.c,0,0);y.globalCompositeOperation='source-in';y.fillStyle=cold?'#bff4ff':'#ff5a1a';y.fillRect(0,0,t.width,t.height);return s[k]=t}
let spk;const spikes=()=>{if(spk)return spk;spk=cv(240,240);const x=spk.getContext('2d');x.translate(120,120);x.scale(56,56);for(let i=0;i<11;i++){const a=i*TAU/11,q=1.25+((i*37)%10)/14;x.save();x.rotate(a);poly2(x,[[.5,-.2],[.9,-.12],[q,.03],[.9,.13],[.5,.2]]);fs(x,'#f4ead6',.07);poly2(x,[[.5,.02],[q,.03],[.9,.13],[.5,.2]]);x.fillStyle='#b9a8c6';x.fill();poly2(x,[[.62,-.12],[.95,-.06],[.98,-.02],[.62,-.04]]);x.fillStyle='#fff';x.fill();poly2(x,[[.5,-.22],[.68,-.2],[.68,.2],[.5,.22]]);fs(x,'#d9a03a',.05);x.restore()}return spk};
function thing(x,b,place,a=b.a,X=b.x,Y=b.y,sc=1){const s=sprite(b,place);if(b.sc!==1&&(b.sh==='b'||b.sh==='c'))sc*=b.sc;x.save();x.translate(X,Y);x.rotate(a);if(sc!==1)x.scale(sc,sc);if(b.alt&&b.alt.p==='clear'&&b.clear>.5)x.globalAlpha*=.2;if(b.spiked)x.drawImage(spikes(),-b.br*1.7/ (b.sc||1),-b.br*1.7/(b.sc||1),b.br*3.4/(b.sc||1),b.br*3.4/(b.sc||1));x.drawImage(s.c,-s.w/2,-s.h/2,s.w,s.h);if(b.heat>.08&&b.type!=='lamp'&&b.type!=='stove'){x.globalAlpha*=Math.min(.75,b.heat*.75);x.drawImage(hotOf(s),-s.w/2,-s.h/2,s.w,s.h)}x.restore()}

/* ---------- fists: one pointing right, per Stand ---------- */
const FIST={
 base(x,c,arm){poly2(x,[[-.1,-.2],[-1.35,-.15],[-1.5,0],[-1.35,.15],[-.1,.2]]);arm?arm(x):fs(x,c[0],.06);
  x.beginPath();x.moveTo(-.2,-.24);x.lineTo(.1,-.3);x.quadraticCurveTo(.36,-.32,.4,-.16);x.quadraticCurveTo(.46,-.08,.42,.02);x.quadraticCurveTo(.46,.12,.4,.2);x.quadraticCurveTo(.34,.32,.12,.3);x.lineTo(-.2,.24);x.closePath();fs(x,c[0],.06);
  x.strokeStyle=K;x.lineWidth=.035;x.lineCap='round';x.beginPath();x.moveTo(.4,-.16);x.lineTo(.2,-.14);x.moveTo(.43,.02);x.lineTo(.22,.02);x.moveTo(.4,.18);x.lineTo(.2,.16);x.stroke();
  x.beginPath();x.moveTo(-.12,.02);x.quadraticCurveTo(.1,-.06,.22,.08);x.quadraticCurveTo(.26,.2,.1,.22);x.lineTo(-.1,.2);x.closePath();fs(x,c[1],.045)},
 claymore(x){FIST.base(x,['#c8623a','#e07d4e'],x=>{fs(x,'#f0e2c2',.06);x.strokeStyle='#8a7350';x.lineWidth=.03;x.beginPath();for(let i=0;i<8;i++){x.moveTo(-.2-i*.15,-.18);x.lineTo(-.28-i*.15,.18)}x.stroke()});x.strokeStyle=K;x.lineWidth=.03;x.beginPath();for(let i=0;i<26;i++){const a=i*.42,r=.012+i*.0038;x.lineTo(.02+Math.cos(a)*r,-.14+Math.sin(a)*r)}x.stroke()},
 evolution(x){for(let i=0;i<3;i++){const X=-.42-i*.36;poly2(x,[[X,-.2],[X+.24,-.23],[X+.2,.22],[X-.05,.17]]);fs(x,'#f1e8dc',.05);box(x,X-.02,-.21,.05,.42,.02);fs(x,'#e0aa3e',.03)}FIST.base(x,['#f1e8dc','#cdbfd8'],()=>{});box(x,-.28,-.27,.09,.54,.03);fs(x,'#e0aa3e',.04);x.beginPath();x.arc(.02,-.14,.06,0,TAU);fs(x,'#4b2a6e',.03)},
 /* black glove, bare knuckles, gold studs */
 starplatinum(x){FIST.base(x,['#8f76de','#6049ab'],x=>{fs(x,'#23202e',.06);poly2(x,[[-.3,-.2],[-1.2,-.24],[-1.35,.02],[-.4,.02]]);fs(x,'#3a3548',0);x.strokeStyle='#e0b252';x.lineWidth=.05;x.beginPath();x.moveTo(-.34,-.2);x.lineTo(-.3,.2);x.stroke()});poly2(x,[[-.3,-.28],[-.02,-.3],[-.06,.28],[-.28,.26]]);fs(x,'#2b2735',.04);for(let i=0;i<4;i++){x.beginPath();x.arc(.02+(i%2)*.02,-.21+i*.14,.062,0,TAU);fs(x,'#e8bd5c',.03);x.beginPath();x.arc(0,-.225+i*.14,.02,0,TAU);x.fillStyle='#fff3b0';x.fill()}},
 parallax(x){FIST.base(x,['#fbf1d8','#e9d9ad'],x=>{fs(x,'#fbf1d8',.06);poly2(x,[[-.3,-.1],[-1.1,-.08],[-1.25,.02],[-.4,.1]]);fs(x,'#23a05f',.03)});box(x,-.3,-.3,.1,.6,.04);fs(x,'#e6b422',.045);poly2(x,[[.0,-.24],[.18,-.22],[.1,-.1],[-.04,-.12]]);fs(x,'#2aa97c',.025)}};
const fists={};
function fist(id,col){if(fists[id])return fists[id];const P=96,c=cv(2.2*P,1*P),x=c.getContext('2d');x.translate(1.62*P,.5*P);x.scale(P,P);FIST[id]?FIST[id](x):FIST.base(x,[col[0],col[1]]);return fists[id]={c,ox:1.62,oy:.5,w:2.2,h:1}}

/* ---------- places: painted once, big and quiet, like a poster behind the fight ---------- */
const X0=-1.2,Y0=-1.2,PW=20.4,PH=10.8;
const halftone=(x,x0,y0,w,h,st,fn,col)=>{x.fillStyle=col;x.beginPath();for(let j=0;j*st<h;j++)for(let i=0;i*st<w;i++){const X=x0+i*st+(j&1?st/2:0),Y=y0+j*st,r=st*.5*fn((X-x0)/w,(Y-y0)/h);if(r>.012){x.moveTo(X+r,Y);x.arc(X,Y,r,0,TAU)}}x.fill()};
const PLACE={
 wasteland:{ink:'#3a1c58',edge:'#f6a13c',floor:'#8f4a35',paint(x,H){
  const sky=['#1c1148','#2c1658','#471d68','#6d2670','#9a3270','#c74a63'],bh=[0,1.5,2.9,4.1,5.1,5.9];sky.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.moveTo(X0,Y0+(i?bh[i]+1.2:0));for(let k=0;k<=20;k++)x.lineTo(X0+k*PW/20,(i?bh[i]:Y0)+(i?Math.sin(k*.8+i*2)*.16:0));x.lineTo(X0+PW,9);x.lineTo(X0,9);x.fill()});
  halftone(x,X0,Y0,PW,4,.26,(u,v)=>(1-v)*.55*Math.abs(u-.5)*2,'#0e0a30');
  /* the sun, cut by the heat */
  x.save();x.beginPath();x.arc(12.4,5.5,2.35,0,TAU);x.fillStyle='#ff9d4a';x.fill();x.clip();x.fillStyle='#c74a63';for(let i=0;i<6;i++)x.fillRect(9,5.05+i*.42,8,.07+i*.045);x.fillStyle='#ffc66e';x.beginPath();x.arc(12.1,4.6,1.5,0,TAU);x.globalAlpha=.55;x.fill();x.restore();
  x.strokeStyle='#1c1148';x.lineWidth=.06;x.beginPath();x.arc(12.4,5.5,2.35,Math.PI*1.02,TAU*.99);x.stroke();
  const mesa=(p,c,l)=>{poly2(x,p);x.fillStyle=c;x.fill();if(l){x.strokeStyle=K;x.lineWidth=.05;poly2(x,p,false);x.stroke()}};
  mesa([[X0,6.2],[.4,6.1],[.9,4.6],[2.7,4.4],[3.2,5.4],[4,5.5],[4.5,6.5],[7.6,6.7],[8.3,5.8],[9.2,5.7],[9.8,6.6],[14,6.8],[14.6,5.1],[16.4,4.9],[17,5.9],[17.9,6],[19.2,6.6],[19.2,9],[X0,9]],'#5a1f5e',1);hatch(x,1,4.9,2.8,4.7,.1,1.2,9,.03);hatch(x,14.8,5.4,16.4,5.2,.1,1.1,8,.03);
  mesa([[X0,7],[3,7.2],[5.5,6.9],[9,7.35],[13,7],[16,7.25],[19.2,6.9],[19.2,9],[X0,9]],'#44184f',1);
  /* telegraph poles going nowhere */
  x.strokeStyle=K;for(const[a,h,w]of[[6.2,2.2,.09],[7.4,1.6,.07],[8.3,1.15,.05]]){x.lineWidth=w;x.beginPath();x.moveTo(a,7.2);x.lineTo(a,7.2-h);x.moveTo(a-h*.2,7.2-h*.88);x.lineTo(a+h*.2,7.2-h*.88);x.stroke()}x.lineWidth=.025;x.beginPath();x.moveTo(6.2,5.3);x.quadraticCurveTo(6.9,6,7.4,5.8);x.quadraticCurveTo(7.9,6.25,8.3,6.2);x.stroke();
  x.fillStyle='#6b2f3c';x.fillRect(X0,7.75,PW,3);x.fillStyle='#9c5138';x.fillRect(X0,H,PW,3);x.fillStyle='#c97a45';x.fillRect(X0,H,PW,.14);x.strokeStyle=K;x.lineWidth=.07;x.beginPath();x.moveTo(X0,H);x.lineTo(X0+PW,H);x.stroke();
  const R=rng(9);x.lineWidth=.03;x.beginPath();for(let i=0;i<26;i++){let a=X0+R()*PW,b=H+.1+R()*.2;x.moveTo(a,b);for(let k=0;k<4;k++){a+=(R()-.4)*.5;b+=R()*.2;x.lineTo(a,b)}}x.stroke();x.fillStyle='#4a1d35';for(let i=0;i<50;i++){x.beginPath();x.ellipse(X0+R()*PW,7.85+R()*.45,.05+R()*.18,.02+R()*.03,0,0,TAU);x.fill()}}},
 workshop:{ink:'#0c2f3c',edge:'#ffb53a',floor:'#4a3340',paint(x,H){
  x.fillStyle='#0f3a46';x.fillRect(X0,Y0,PW,PH);const R=rng(21);
  for(let j=0;j<24;j++)for(let i=-1;i<22;i++){const w=1,h=.42,a=X0+i*w+(j&1?.5:0),b=Y0+j*h;if(R()<.22){x.fillStyle=['#134753','#0c313d','#17525b'][R()*3|0];x.fillRect(a+.02,b+.02,w-.04,h-.04)}}
  x.strokeStyle='#08252f';x.lineWidth=.035;x.beginPath();for(let j=0;j<24;j++){const b=Y0+j*.42;x.moveTo(X0,b);x.lineTo(X0+PW,b);for(let i=-1;i<22;i++){const a=X0+i+(j&1?.5:0);x.moveTo(a,b);x.lineTo(a,b+.42)}}x.stroke();
  /* tall windows, evening behind them */
  for(const a of[2.2,7.6,13]){box(x,a,.5,2.9,4.1);x.fillStyle=K;x.fill();const g=x.createLinearGradient(0,.5,0,4.6);g.addColorStop(0,'#c9692b');g.addColorStop(.6,'#e09a3c');g.addColorStop(1,'#efbf72');x.fillStyle=g;x.fillRect(a+.14,.64,2.62,3.82);x.fillStyle='#a94f2a';poly2(x,[[a+.14,4.46],[a+.14,3.7],[a+.6,3.7],[a+.6,3.1],[a+.95,3.1],[a+.95,3.8],[a+1.7,3.6],[a+1.7,2.7],[a+1.9,2.7],[a+1.9,3.9],[a+2.76,3.5],[a+2.76,4.46]]);x.fill();x.strokeStyle=K;x.lineWidth=.11;x.beginPath();for(const k of[1,2]){x.moveTo(a+2.9*k/3,.5);x.lineTo(a+2.9*k/3,4.6)}for(const k of[1,2,3]){x.moveTo(a,.5+4.1*k/4);x.lineTo(a+2.9,.5+4.1*k/4)}x.stroke()}
  /* light falling across the room */
  x.save();x.globalAlpha=.13;x.fillStyle='#ffcf6a';for(const a of[2.2,7.6,13]){poly2(x,[[a,.5],[a+2.9,.5],[a+5.6,9],[a+1.6,9]]);x.fill()}x.restore();
  /* tools on the wall, as shadows */
  x.fillStyle='#08252f';const tool=(a,b,f)=>{x.save();x.translate(a,b);f();x.restore()};
  tool(6,1.4,()=>{x.fillRect(-.06,0,.12,1.5);x.fillRect(-.35,-.15,.7,.32)});tool(6.7,1.3,()=>{poly2(x,[[-.1,0],[.1,0],[.16,1.6],[-.16,1.6]]);x.fill();x.fillRect(-.14,-.3,.28,.35)});tool(11.4,1.2,()=>{x.beginPath();x.arc(0,.5,.5,0,TAU);x.arc(0,.5,.22,0,TAU,true);x.fill();x.fillRect(-.07,.9,.14,1)});tool(12.2,1.3,()=>{poly2(x,[[-.28,0],[.28,0],[.1,.3],[.1,1.7],[-.1,1.7],[-.1,.3]]);x.fill()});tool(17,1.3,()=>{x.fillRect(-.06,0,.12,1.6);x.fillRect(-.3,0,.6,.16);x.fillRect(-.3,.3,.6,.1)});
  x.fillStyle='#0a2a35';x.fillRect(X0,Y0,PW,1.4);x.strokeStyle=K;x.lineWidth=.08;for(let i=0;i<7;i++){const a=X0+i*3.2;x.beginPath();x.moveTo(a,.2);x.lineTo(a+1.6,Y0);x.lineTo(a+3.2,.2);x.stroke()}x.fillStyle=K;x.fillRect(X0,.14,PW,.16);
  halftone(x,X0,5,PW,3.4,.24,(u,v)=>v*.6,'#072029');
  x.fillStyle='#0a2730';x.fillRect(X0,7.6,PW,1);x.fillStyle='#6a4a3e';x.fillRect(X0,H,PW,3);x.fillStyle='#93694d';x.fillRect(X0,H,PW,.12);x.strokeStyle=K;x.lineWidth=.07;x.beginPath();x.moveTo(X0,H);x.lineTo(X0+PW,H);x.stroke();x.lineWidth=.035;x.beginPath();for(let i=0;i<14;i++){const a=X0+i*1.5;x.moveTo(a,H);x.lineTo(a-.3,H+2)}x.stroke()}},
 kitchen:{ink:'#4a0f2a',edge:'#7ff0d8',floor:'#1f5a58',paint(x,H){
  x.fillStyle='#5e1232';x.fillRect(X0,Y0,PW,PH);
  /* tiles */
  const s=.62;for(let j=0;j<10;j++)for(let i=0;i<34;i++){const a=X0+i*s,b=2.9+j*s;if(b>8)break;x.fillStyle=(i*7+j*3)%5===0?'#7c1c40':(i+j)%2?'#6c1738':'#651535';x.fillRect(a+.02,b+.02,s-.04,s-.04);if((i*5+j*11)%17===0){x.fillStyle='#a8325a';x.beginPath();for(let k=0;k<8;k++){const r=k%2?.07:.2,t=k*Math.PI/4;x.lineTo(a+s/2+Math.cos(t)*r,b+s/2+Math.sin(t)*r)}x.fill()}}
  x.fillStyle=K;x.fillRect(X0,2.72,PW,.14);x.fillStyle='#e6b422';x.fillRect(X0,2.76,PW,.05);
  /* night window */
  box(x,7,.1,4.2,2.3);x.fillStyle=K;x.fill();x.fillStyle='#123a52';x.fillRect(7.12,.22,3.96,2.06);x.fillStyle='#1c5a6e';x.beginPath();x.arc(10,1,.5,0,TAU);x.fill();x.fillStyle='#e9fff4';x.beginPath();x.arc(10,1,.42,0,TAU);x.fill();x.fillStyle='#0b2436';let a=7.12;const R=rng(5);while(a<11){const w=.25+R()*.4,h=.3+R()*.9;x.fillRect(a,2.28-h,Math.min(w,11.08-a),h);x.fillStyle='#ffd36a';for(let k=0;k<3;k++)if(R()<.5&&a+w<11)x.fillRect(a+.05+R()*w*.5,2.28-h+.08+k*.2,.05,.07);x.fillStyle='#0b2436';a+=w}x.strokeStyle=K;x.lineWidth=.09;x.beginPath();x.moveTo(9.1,.1);x.lineTo(9.1,2.4);x.moveTo(7,1.2);x.lineTo(11.2,1.2);x.stroke();
  /* hood, rails, hanging pans: shadows */
  x.fillStyle='#380a20';poly2(x,[[1.8,2.72],[5.4,2.72],[4.6,1.4],[4.4,Y0],[2.8,Y0],[2.6,1.4]]);x.fill();poly2(x,[[14.4,2.72],[18,2.72],[17.2,1.4],[17,Y0],[15.4,Y0],[15.2,1.4]]);x.fill();
  x.strokeStyle='#380a20';x.lineWidth=.08;x.beginPath();x.moveTo(5.8,3.5);x.lineTo(12.4,3.5);x.stroke();x.fillStyle='#4a0f2a';for(const[b,k,t]of[[6.3,.5,0],[7.2,.36,1],[8.1,.44,0],[10.1,.4,1],[11,.52,0],[11.9,.36,1]]){x.fillRect(b-.03,3.5,.06,.7);x.beginPath();t?x.rect(b-k*.7,4.15,k*1.4,k*1.2):x.arc(b,4.15+k,k,0,TAU);x.fill()}
  halftone(x,X0,5.2,PW,3.2,.24,(u,v)=>v*.62,'#3a0a22');
  x.save();x.globalAlpha=.16;x.fillStyle='#8ffff0';poly2(x,[[8.4,2.2],[9.6,2.2],[13.6,9],[4.4,9]]);x.fill();x.restore();
  x.fillStyle='#153f44';x.fillRect(X0,7.5,PW,1.2);x.fillStyle='#1d5357';for(let i=0;i<8;i++){box(x,X0+.2+i*2.6,7.6,2.2,.7);x.fill()}
  for(let i=0;i<34;i++){x.fillStyle=i%2?'#123c42':'#a9e8d6';x.fillRect(X0+i*.62,H,.62,.34);x.fillStyle=i%2?'#a9e8d6':'#123c42';x.fillRect(X0+i*.62,H+.34,.62,.4);x.fillStyle='#123c42';x.fillRect(X0+i*.62,H+.74,.62,2)}x.fillStyle='rgba(18,10,24,.35)';x.fillRect(X0,H+.14,PW,2);x.strokeStyle=K;x.lineWidth=.07;x.beginPath();x.moveTo(X0,H);x.lineTo(X0+PW,H);x.stroke()}}};
const bgs=new Map();
function backdrop(id,ppm,H){const k=id+Math.round(ppm);if(bgs.has(k)){const c=bgs.get(k);bgs.delete(k);bgs.set(k,c);return c}const c=cv(PW*ppm,PH*ppm),x=c.getContext('2d',{alpha:false});x.scale(ppm,ppm);x.translate(-X0,-Y0);PLACE[id].paint(x,H);bgs.set(k,c);if(bgs.size>3)bgs.delete(bgs.keys().next().value);return c}
const cards={};
function postcard(id,w,h,H){const k=id+w+'x'+h;if(cards[k])return cards[k];const c=cv(w,h),x=c.getContext('2d'),s=Math.max(w/18,h/8.6);x.scale(s,s);x.translate(-(18-w/s)/2,-(8.7-h/s));PLACE[id].paint(x,H);const q=PLACE[id];if(q.live){try{const S=DuelSim.start({f:[0,1].map(()=>({stand:{id:'-'},user:{id:'-'}})),place:id,seed:5});q.live(x,1.3,S,{});for(const b of S.obs){if(b.rope){x.strokeStyle=K;x.lineWidth=.09;x.beginPath();x.moveTo(b.rope.x,b.rope.y);x.lineTo(b.x,b.y-b.br*.5);x.stroke()}thing(x,b,id)}}catch(_){}}return cards[k]=c}
return{K,PAP,PPM,TAU,cv,poly2,box,fs,hatch,halftone,inside,stone,wood,PAINT,EXT,PALS,WOOD,OLDW,STEEL,STONE,OL,FIST,figure,figs,pieces,sprite,thing,fist,PLACE,backdrop,postcard,X0,Y0,PW,PH,loadImg}
})();
