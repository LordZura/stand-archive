DuelArt.stage('library',({K,TAU,P,B,C,L,ST,ground,glow,halftone,X0,Y0,PW,PH})=>({ink:'#1a0f24',edge:'#e0aa3e',floor:'#4a2f1a',air:'rgba(255,220,150,.4)',paint(x,H){
 x.fillStyle='#231238';x.fillRect(X0,Y0,PW,PH);const R=rng(21),COL=['#b3123f','#1f5f8f','#e0aa3e','#1f9a58','#7a2a8a','#c8623a','#f4e6c8','#3a5fae','#8c1030','#139a94'];
 /* shelves all the way up */
 for(let r=0;r<6;r++){const y=-1.1+r*1.72;B(x,X0,y,PW,1.5,'#1c0f2c',0);let X=X0+.1;while(X<X0+PW-.2){const w=.12+R()*.2,h=.75+R()*.62,c=COL[Math.floor(R()*COL.length)];if(R()<.07){X+=.3;continue}const lean=R()<.06?.22:0;x.save();x.translate(X+w/2,y+1.46);x.rotate(lean);B(x,-w/2,-h,w,h,c,.035);x.fillStyle='rgba(18,10,24,.28)';x.fillRect(w*.12,-h,w*.36,h);x.fillStyle='rgba(255,240,200,.75)';x.fillRect(-w*.34,-h*.82,w*.68,h*.07);x.fillRect(-w*.34,-h*.3,w*.68,h*.04);x.restore();X+=w+.015+lean}B(x,X0,y+1.46,PW,.2,'#6b4128',.05);x.fillStyle='#8f5430';x.fillRect(X0,y+1.46,PW,.07)}
 for(const a of[-.6,4.1,8.9,13.9,18.6]){B(x,a-.2,Y0,.4,PH,'#4a2b1a',.06);x.fillStyle='#8f5430';x.fillRect(a-.16,Y0,.1,PH)}
 x.globalAlpha=.5;x.fillStyle='#0d0618';x.fillRect(X0,Y0,PW,PH);x.globalAlpha=1;
 /* a round window, with the star */
 C(x,9,3.1,2.1,'#0f1c44',.14);for(let i=0;i<28;i++){const a=R()*TAU,q=R()*1.9;x.fillStyle='#fdf4e1';x.fillRect(9+Math.cos(a)*q,3.1+Math.sin(a)*q,.03,.03)}ST(x,9,3.1,5,.8,1.85,'#ff2e88',.08,-Math.PI/2);x.lineWidth=.16;x.strokeStyle='#e0aa3e';x.beginPath();x.arc(9,3.1,2.1,0,TAU);x.stroke();
 halftone(x,X0,4,PW,4.4,.22,(u,v)=>v*.55,'#0a0414');
 /* cabinets with drawers on both sides */
 for(const s of[0,1])for(let j=0;j<6;j++){const X=s?17.1:-.2;B(x,X,.6+j*1.22,1.1,1.1,'#5a3420',.05);B(x,X+.12,.72+j*1.22,.86,.86,'#7a4a2c',.035);B(x,X+.3,.9+j*1.22,.5,.2,'#f4e6c8',.03);C(x,X+.55,1.36+j*1.22,.07,'#e0aa3e',.03)}
 ground(x,H,'#5a3420','#8f5430',()=>{for(let i=0;i<9;i++){L(x,[[X0+i*2.4,H],[X0+i*2.4-.7,H+2]],.035)}})},
 live(x,t,S){for(const[X,Y]of[[4.2,6.8],[13.4,6.8]]){x.save();x.globalCompositeOperation='screen';const q=x.createRadialGradient(X,Y,.1,X,Y,2.8);q.addColorStop(0,`rgba(255,190,90,${.3+.06*Math.sin(t*7+X)})`);q.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=q;x.fillRect(X-2.8,Y-2.8,5.6,5.6);x.restore()}
  const o=S.pd.open;if(o){const k=Math.min(1,(70-o.t)/8,o.t/14),X=o.k?17.1-k*.9:-.2+k*.9;B(x,X,o.y-.42,1.1,.84,'#7a4a2c',.06);B(x,X+.1,o.y-.34,.9,.2,'#1c0f2c',.03);for(let i=0;i<5;i++){x.fillStyle=['#fdf4e1','#e6d9c0'][i%2];x.fillRect(X+.14+i*.17,o.y-.5-((i*37)%5)*.03,.12,.3)}}
  /* a sheet or two, coming down */for(let i=0;i<5;i++){const p=((t*.07+i*.21)%1),X=2+i*3.4+Math.sin(t*.8+i*2)*.7,Y=-1+p*9.6;x.save();x.translate(X,Y);x.rotate(Math.sin(t+i)*.8);x.globalAlpha=.6;B(x,-.16,-.22,.32,.44*Math.abs(Math.cos(t*1.3+i)),'#fdf4e1',.02);x.restore()}},
 fore(){}}));
