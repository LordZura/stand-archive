DuelArt.stage('rooftop',({K,TAU,P,B,C,L,ST,ground,glow,halftone,hatch,X0,Y0,PW,PH})=>({ink:'#101c3c',edge:'#d8ff5a',floor:'#2c3450',air:'rgba(190,220,255,0)',paint(x,H){
 ['#0a0f2a','#121a3e','#1b2856','#2a3a6e','#41508a','#5f6a9a'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();const b=[Y0,.7,2,3.3,4.4,5.3][i];x.moveTo(X0,b);for(let k=0;k<=24;k++)x.lineTo(X0+k*PW/24,b+(i?Math.sin(k*.9+i*1.7)*.34+Math.sin(k*.37+i)*.3:0));x.lineTo(X0+PW,9.6);x.lineTo(X0,9.6);x.fill()});
 /* heavy cloud, cut out */
 const cloud=(X,Y,s,c)=>{x.fillStyle=c;x.beginPath();for(const[a,b,r]of[[0,0,1],[1.1,-.35,.9],[2.1,.05,.8],[-1,.15,.75],[.6,.35,1]]){x.moveTo(X+a*s+r*s,Y+b*s);x.arc(X+a*s,Y+b*s,r*s,0,TAU)}x.fill()};cloud(3,.6,1.25,'#0e1536');cloud(12.6,.2,1.5,'#0e1536');cloud(8,-.1,1.1,'#162048');cloud(16.8,1.3,.9,'#162048');
 halftone(x,X0,Y0,PW,4,.22,(u,v)=>(1-v)*.5,'#060a1e');
 /* the city a long way down */
 const R=rng(31);for(const[y,c,n]of[[5.2,'#1a2550',15],[6,'#131c40',11]]){let a=X0;for(let i=0;i<n;i++){const w=PW/n*(.7+R()*.6),h=.4+R()*1.7;P(x,[[a,9],[a,y-h],[a+w*.5,y-h-(R()<.3?.35:0)],[a+w,y-h],[a+w,9]],c);x.fillStyle='#ffe9a0';for(let j=0;j<9;j++)if(R()<.55)x.fillRect(a+.12+R()*(w-.3),y-h+.2+R()*1.5,.07,.1);a+=w}}
 /* water tank */
 for(const q of[11.2,12.6])L(x,[[q,7.6],[q+(q<12?.1:-.1),4.6]],.13);L(x,[[11.2,7],[12.6,5.4]],.07);L(x,[[12.6,7],[11.2,5.4]],.07);B(x,10.8,2.7,2.2,2,'#232f5c',.08,.1);x.fillStyle='#182248';x.fillRect(12,2.75,.95,1.9);P(x,[[10.6,2.75],[13.2,2.75],[11.9,1.8]],'#2f3d74',.08);for(const y of[3.3,4])L(x,[[10.8,y],[13,y]],.05);
 /* billboard from behind */
 for(const q of[2.2,3.6,5])L(x,[[q,7.6],[q,3]],.1);B(x,1.4,1.6,4.4,2.2,'#1b2550',.09);for(let i=0;i<5;i++)L(x,[[1.4+i*1.1,1.6],[1.4+i*1.1,3.8]],.05);L(x,[[1.4,2.7],[5.8,2.7]],.05);
 /* fence */
 x.strokeStyle='#0c1230';x.lineWidth=.035;x.beginPath();for(let i=0;i<60;i++){const a=X0+i*.42;x.moveTo(a,5.7);x.lineTo(a+1.9,7.6);x.moveTo(a,5.7);x.lineTo(a-1.9,7.6)}x.stroke();for(let i=0;i<8;i++)L(x,[[X0+i*2.8,5.5],[X0+i*2.8,7.7]],.09,'#0c1230');L(x,[[X0,5.6],[X0+PW,5.6]],.07,'#0c1230');
 B(x,X0,7.5,PW,.95,'#26304f',.07);x.fillStyle='#3a4670';x.fillRect(X0,7.5,PW,.14);
 ground(x,H,'#2c3450','#4a567e',()=>{const R=rng(4);for(let i=0;i<9;i++){x.fillStyle='#48609a';x.beginPath();x.ellipse(X0+R()*PW,H+.25,.4+R()*.9,.07,0,0,TAU);x.fill()}});halftone(x,X0,6.8,PW,1.7,.2,(u,v)=>v*.6,'#0a1028')},
 live(x,t,S){const p=S.pd;if(p.k>6){x.fillStyle='rgba(216,255,90,.16)';x.fillRect(-1,-1,20,10)}const b=.5+.5*Math.sin(t*2.6);glow(x,11.9,1.75,.8,'rgba(255,46,88,.7)',b);C(x,11.9,1.75,.09,'#ff2e58',.03)},
 fore(x,t,S){const p=S.pd;x.strokeStyle='rgba(200,225,255,.3)';x.lineWidth=.028;x.beginPath();for(let i=0;i<46;i++){const X=(i*1.713+t*2.2)%20-1,Y=(i*2.37+t*(15+i%5*2))%10-.8;x.moveTo(X,Y);x.lineTo(X+.09,Y+.62)}x.stroke();
  if(p.warn>0){const k=1-p.warn/62,q=.5+.5*Math.sin(t*40);x.globalAlpha=.2+.5*k*q;x.fillStyle='#d8ff5a';x.fillRect(p.x-.05-.35*(1-k),-.2,.1+.7*(1-k),8.6);x.globalAlpha=1;for(let i=0;i<4;i++){const a=t*6+i*1.6;L(x,[[p.x+Math.cos(a)*.6,p.y+Math.sin(a)*.4],[p.x+Math.cos(a+.5)*.3,p.y+Math.sin(a+.5)*.2]],.04,'#f4ffc8')}}
  if(p.k>0){const R=rng(p.k*7+3),pts=[[p.x,-.3]],n=9,Y=Math.max(1,p.y||8.4);for(let i=1;i<n;i++)pts.push([p.x+(R()-.5)*1.1,-.3+(Y+.3)*i/n]);pts.push([p.x,Y]);x.globalAlpha=Math.min(1,p.k/8);L(x,pts,.55,K);L(x,pts,.36,'#d8ff5a');L(x,pts,.14,'#ffffff');for(const j of[3,5]){const b=[pts[j],[pts[j][0]+(R()-.5)*2.6,pts[j][1]+.8],[pts[j][0]+(R()-.5)*3.4,pts[j][1]+1.5]];L(x,b,.2,K);L(x,b,.11,'#eaffa0')}x.globalAlpha=1}}}));
