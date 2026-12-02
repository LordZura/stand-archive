DuelArt.stage('clayring',({K,TAU,P,B,C,L,ST,ground,glow,halftone,hatch,X0,Y0,PW,PH,PALS})=>{PALS.clayring=['#b4512d','#7a2f1c','#e08a58'];
 const rope=(x,X,y0,y1,w)=>{for(let y=y0;y<y1;y+=w*.62){x.save();x.translate(X,y);x.rotate(-.5);B(x,-w*.62,-w*.22,w*1.24,w*.44,'#e8d3a0',.035,w*.2);x.fillStyle='#a98a54';x.fillRect(-w*.5,w*.02,w*1,w*.16);x.restore()}};
 const coil=(x,X,Y,r,c,lw)=>{x.lineWidth=lw;x.strokeStyle=c;x.lineCap='round';x.beginPath();for(let k=0;k<60;k++){const a=k*.26,q=r*k/60;x.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q*.5)}x.stroke()};
 return{ink:'#1c0c08',edge:'#7ff0e0',floor:'#b4512d',air:'rgba(255,220,170,.35)',paint(x,H){
 x.fillStyle='#190c12';x.fillRect(X0,Y0,PW,PH);
 /* the hall: seats going up into the dark, and nobody in them */
 const R=rng(12);for(let j=0;j<7;j++){const y=6.9-j*.92,c=['#4a2018','#421d18','#391a18','#301718','#271318','#1f1016','#190c12'][j];P(x,[[X0,y],[3.4+j*.12,y-.14],[14.6-j*.12,y-.14],[X0+PW,y],[X0+PW,y+1],[X0,y+1]],c);x.fillStyle='rgba(255,190,120,'+(.14-j*.018).toFixed(3)+')';x.fillRect(X0,y-.02,PW,.06);for(let i=0;i<24;i++){const a=X0+i*.86+(j%2)*.43;if(R()<.75){x.fillStyle=`rgba(${30+R()*20|0},14,18,.75)`;x.fillRect(a,y+.16,.62,.44)}}}
 halftone(x,X0,Y0,PW,6,.24,(u,v)=>(1-v)*.5,'#0c0509');
 /* lanterns in two rows */
 for(const[y,n,s]of[[1.9,9,.2],[3.5,7,.26]])for(let i=0;i<n;i++){const a=X0+.9+i*(PW-1.8)/(n-1);if(a>5.4&&a<12.6&&y<3)continue;L(x,[[a,y-1.1],[a,y-.3]],.02);B(x,a-s*.7,y-s,s*1.4,s*2,'#f0c27a',.03,s*.5);x.fillStyle='#b3522a';x.fillRect(a-s*.7,y-.04,s*1.4,.08);x.fillStyle='#7a2a18';x.fillRect(a-s*.4,y-s-.06,s*.8,.07);x.fillRect(a-s*.4,y+s-.02,s*.8,.07)}
 /* the light that only falls on the ring */
 x.save();x.globalAlpha=.16;P(x,[[5.8,1.5],[12.2,1.5],[15,9],[3,9]],'#ffe2b0');x.globalAlpha=.14;P(x,[[7.2,1.5],[10.8,1.5],[12.9,9],[5.1,9]],'#fff2d0');x.restore();
 /* the roof, hung from nothing anybody can see */
 for(const a of[4.6,13.4])L(x,[[a,Y0],[a,.2]],.07,'#0c0509');
 P(x,[[3.6,1.05],[5.1,-.3],[6.4,-.95],[11.6,-.95],[12.9,-.3],[14.4,1.05],[14.1,1.3],[12.6,.62],[5.4,.62],[3.9,1.3]],'#5a2c1c',.08);P(x,[[5.1,-.3],[6.4,-.95],[11.6,-.95],[12.9,-.3],[12.6,.1],[5.4,.1]],'#7a4228');for(let i=0;i<24;i++){const a=5.2+i*.33;L(x,[[a,.1],[a+(a-9)*.04,-.85]],.025,'#3c1c12')}B(x,5.6,-1.12,6.8,.24,'#e6b422',.05,.06);for(const a of[6.4,9,11.6])ST(x,a,-1,4,.05,.16,'#7a1030');
 /* the curtain under it */
 const pts=[[4.9,1.18]];for(let i=0;i<=9;i++)pts.push([4.9+i*.911,1.18+(i%2?.5:.28)]);pts.push([13.1,1.18]);P(x,[...pts.slice(0,1),...pts.slice(1,-1),pts[pts.length-1]],'#5a1a6b',.06);x.fillStyle='#7a2f8f';for(let i=0;i<9;i++)x.fillRect(5.05+i*.911,1.2,.22,.22);for(let i=0;i<5;i++)ST(x,5.6+i*1.7,1.38,8,.08,.19,'#fdf4e1');
 /* the posts, wound with rope: this is where the room ends */
 for(const s of[0,1]){const X=s?13.18:4.82;B(x,X-.3,.9,.6,8,'#6b3a22',.08);x.fillStyle='#8f5430';x.fillRect(X-.24,.95,.14,7.6);x.fillStyle='rgba(18,10,24,.35)';x.fillRect(X+.08,.95,.18,7.6);rope(x,X,2.6,4.1,.62);rope(x,X,5.6,6.4,.62);for(const y of[4.2,6.5])for(const q of[-.2,.14])P(x,[[X+q,y],[X+q+.16,y+.18],[X+q+.02,y+.36],[X+q+.2,y+.62],[X+q+.04,y+.62],[X+q-.12,y+.34],[X+q+.04,y+.18]],'#fdf4e1',.025)}
 /* outside the ring it is lower, and dark */
 P(x,[[X0,H+.5],[X0+PW,H+.5],[X0+PW,H+3],[X0,H+3]],'#2a1410');x.fillStyle='#3c1c14';x.fillRect(X0,H+.5,PW,.08);
 /* the mound */
 P(x,[[4.4,H],[13.6,H],[15.2,H+3],[2.8,H+3]],'#a3482a',.08);P(x,[[4.4,H],[13.6,H],[13.72,H+.22],[4.28,H+.22]],'#d9774a');
 for(let i=0;i<7;i++){const a=5.2+i*1.16;coil(x,a+R()*.3,H+.75+R()*.5,.2+R()*.16,'rgba(90,30,16,.55)',.04)}hatch(x,4.6,H+.5,13.2,H+.4,-.2,.9,26,.025);halftone(x,3,H+.3,12,2.4,.22,(u,v)=>v*.6,'#5a2416');
 /* straw bales along the rim, and the two lines in the middle */
 for(const s of[0,1])for(let i=0;i<3;i++){const X=s?13.1-i*.02:4.9+i*.02;B(x,X-.36+(s?-.1:.1),H-.1+i*.3,.72,.26,'#d8b878',.05,.12);for(let k=0;k<3;k++)L(x,[[X-.22+k*.2,H-.08+i*.3],[X-.22+k*.2,H+.14+i*.3]],.02,'#8f6a34')}
 for(const a of[8,9.6])B(x,a,H+.03,.42,.09,'#fdf4e1',.02);L(x,[[4.4,H],[13.6,H]],.07)},
 live(x,t,S){/* tassels */[[5.3,'#1f3f8f'],[6.5,'#1f7a4a'],[11.5,'#b3123f'],[12.7,'#fdf4e1']].forEach(([X,c],i)=>{const w=Math.sin(t*1.1+i*1.7)*.07;x.save();x.translate(X,1.42);x.rotate(w);L(x,[[0,0],[0,.3]],.05);B(x,-.11,.26,.22,.2,'#e6b422',.03);P(x,[[-.13,.46],[.13,.46],[.19,1.5],[-.19,1.5]],c,.04);for(let k=0;k<3;k++)L(x,[[-.08+k*.08,.5],[-.1+k*.1,1.46]],.015);x.restore()});
  for(let i=0;i<4;i++){const X=[.6,2,16,17.4][i];glow(x,X,3.5,1.2,'rgba(255,190,110,.35)',.6+.25*Math.sin(t*2.4+i*2))}
  /* dust in the light */for(let i=0;i<14;i++){const k=(t*.05+i*.0714)%1,X=5+((i*2.37)%8)+Math.sin(t*.6+i)*.3;x.globalAlpha=.35*Math.sin(k*Math.PI);x.fillStyle='#ffe9c4';x.fillRect(X,7.6-k*6,.05,.05)}x.globalAlpha=1},
 fore(){}}});
