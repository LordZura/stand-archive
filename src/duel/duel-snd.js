/* ===== DUEL, THE NOISE: nothing recorded but the site's own punches; everything else is made here, placed left to right, pitched by how hard it was ===== */
const DuelSnd=(()=>{
const last={},ok=(k,ms)=>{const t=performance.now();if(t-(last[k]||-1e9)<ms)return false;last[k]=t;return true};
const L=()=>!S.mute&&Snd.on&&Snd.lab,r=(a,b)=>a+Math.random()*(b-a);
let P=0,pulse=null,beat=0;
const pan=x=>Math.max(-.85,Math.min(.85,(x/DuelSim.W*2-1)*.85));
const go=(k,ms,f)=>(x,...a)=>{const l=L();if(!l||!ok(k,ms))return;f(l.tone,l.hiss,typeof x==='number'?pan(x):0,...a)};
const MAT={
 wood:(t,h,p,v)=>{t('triangle',r(170,230)*(1.3-v*.4),90,.09,.14*v,0,p);h('bandpass',r(700,1100),400,1.6,.07,.24*v,0,p)},
 stone:(t,h,p,v)=>{t('sine',r(95,130),45,.14,.3*v,0,p);h('lowpass',1100,220,.7,.12,.3*v,0,p)},
 metal:(t,h,p,v)=>{const f=r(620,900);for(const[k,g]of[[1,.07],[2.76,.05],[5.4,.03]])t('sine',f*k,f*k*.995,.28,g*v,0,p);h('highpass',4000,2500,.6,.04,.14*v,0,p)},
 anvil:(t,h,p,v)=>{const f=r(380,430);for(const[k,g]of[[1,.12],[2.4,.1],[4.1,.06],[6.9,.04]])t('sine',f*k,f*k*.998,.7,g*v,0,p);t('sine',90,34,.3,.5*v,0,p)},
 pan:(t,h,p,v)=>{const f=r(480,560);for(const[k,g]of[[1,.09],[1.5,.06],[2.9,.04]])t('triangle',f*k,f*k*.97,.34,g*v,0,p);h('bandpass',2300,1500,2,.06,.14*v,0,p)},
 blade:(t,h,p,v)=>{const f=r(2100,2900);t('sine',f,f*1.01,.3,.06*v,0,p);t('sine',f*1.6,f*1.6,.2,.04*v,0,p);h('highpass',6000,8000,.6,.05,.1*v,0,p)},
 glass:(t,h,p,v)=>{for(let i=0;i<3;i++)t('sine',r(2600,5200),r(2400,4800),.1,.045*v,i*.018,p);h('highpass',5500,7000,.6,.05,.12*v,0,p)},
 ice:(t,h,p,v)=>{t('sine',r(1500,2100),1200,.08,.07*v,0,p);h('bandpass',3200,1500,1.4,.08,.2*v,0,p)},
 spring:(t,h,p,v)=>{for(let i=0;i<4;i++)t('sine',300+i*120,520+i*90,.12,.06*v,i*.045,p)},
 rubber:(t,h,p,v)=>{t('sine',210,120,.12,.2*v,0,p);t('sine',420,260,.07,.06*v,0,p)},
 bamboo:(t,h,p,v)=>{const f=r(420,560);t('triangle',f,f*.8,.09,.16*v,0,p);t('sine',f*2.6,f*2.2,.05,.06*v,0,p);h('bandpass',1500,700,2,.04,.14*v,0,p)},
 bell:(t,h,p,v)=>{for(const[k,g]of[[1,.14],[2.02,.09],[2.99,.07],[5.2,.04]])t('sine',196*k,195*k,1.6,g*v,0,p);t('sine',98,97,1.8,.1*v,0,p)},
 piano:(t,h,p,v)=>{for(const f of[131,139,196,208,311,330])t('triangle',f*r(.99,1.01),f,.9,.045*v,r(0,.03),p);h('lowpass',900,200,.7,.12,.24*v,0,p)},
 rope:(t,h,p,v)=>h('lowpass',700,250,.8,.09,.16*v,0,p),wall:(t,h,p,v)=>{t('sine',120,40,.2,.36*v,0,p);h('lowpass',900,160,.7,.1,.26*v,0,p)}};
const S={
 thud:(x,mat,v)=>{const l=L();if(!l||!ok('th'+mat,55))return;(MAT[mat]||MAT.wood)(l.tone,l.hiss,pan(x),Math.min(1,.18+v/16))},
 hit:go('hit',34,(t,h,p,f)=>{t('sine',190-f*70,46,.1+f*.22,.22+f*.5,0,p);h('lowpass',2600-f*900,260,.8,.06+f*.1,.24+f*.3,0,p);h('bandpass',1500,700,1.3,.04,.2,0,p);if(f>.5)t('sawtooth',90,30,.26,.16*f,0,p)}),
 flurry:go('fl',44,(t,h,p,k)=>{const u=1+k*.5;t('sine',r(150,205)*u,60,.06,.26,0,p);h('bandpass',r(1200,2100)*u,600,1.4,.045,.26,0,p)}),
 swing:go('sw',60,(t,h,p,f)=>h('bandpass',500+f*200,2600-f*900,1.1,.14+f*.1,.2+f*.14,0,p,.04)),
 graze:go('gz',70,(t,h,p)=>h('bandpass',1400,3400,1.2,.06,.09,0,p)),
 fin:go('fin',200,(t,h,p)=>{t('sine',130,26,.75,.9,0,p);t('sawtooth',70,24,.5,.25,0,p);h('lowpass',3800,120,.6,.5,.6,0,p);h('highpass',3000,900,.6,.14,.3,0,p);t('square',900,70,.08,.12,0,p)}),
 wind:go('wd',120,(t,h,p)=>{t('sawtooth',70,210,.22,.06,0,p);h('bandpass',300,1900,1,.22,.12,0,p,.12)}),
 clash:go('cl',42,(t,h,p,k)=>{t('square',r(240,360)*(1+k*.6),120,.05,.07,0,p);h('bandpass',r(1800,3200),900,2,.05,.3,0,p);t('sine',r(120,160),50,.08,.3,0,p)}),
 clashUp:go('cu',400,(t,h,p)=>{t('sawtooth',80,640,1.5,.07,0,p);h('bandpass',400,5200,1,1.5,.14,0,p,.8)}),
 guard:go('gd',120,(t,h,p)=>{t('triangle',420,300,.12,.14,0,p);h('bandpass',900,500,2,.09,.18,0,p)}),
 dodge:go('dg',120,(t,h,p)=>{h('bandpass',2400,700,1.2,.18,.22,0,p,.03)}),
 slam:go('sl',120,(t,h,p,f)=>{t('sine',105,26,.5,.5+f*.4,0,p);h('lowpass',1900,90,.6,.35,.5,0,p);for(let i=0;i<4;i++)h('bandpass',r(600,1800),400,2,.05,.12,.07+i*.045,p)}),
 bounce:go('bo',45,(t,h,p,v)=>{t('sine',150+v*6,90,.07,.06+v*.008,0,p)}),
 stick:go('st',60,(t,h,p)=>{h('highpass',5000,2500,.7,.03,.3,0,p);for(let i=0;i<5;i++)t('triangle',560-i*20,520-i*20,.05,.09/(1+i*.5),i*.045,p)}),
 snap:go('sn',100,(t,h,p)=>{h('highpass',2500,6000,.7,.07,.4,0,p);t('square',700,120,.07,.1,0,p)}),
 boom:go('bm',300,(t,h,p)=>{t('sine',95,20,1.2,1,0,p);h('lowpass',4200,60,.5,1.1,.9,0,p);h('bandpass',900,200,.7,.5,.4,.02,p);t('sawtooth',60,20,.7,.3,0,p)}),
 flare:go('fr',300,(t,h,p)=>{h('bandpass',300,1500,.7,1.2,.36,0,p,.25);t('sawtooth',55,80,.8,.06,0,p)}),
 hiss:go('hs',200,(t,h,p)=>h('highpass',4200,7000,.5,.6,.14,0,p,.15)),
 gust:go('gu',500,(t,h)=>{h('bandpass',260,900,.8,2.3,.3,0,-.4,.8);h('bandpass',500,240,.8,2.2,.2,.2,.5,.6)}),
 ring:go('rg',70,(t,h,p)=>{for(const[f,a]of[[1320,0],[1980,.05],[2640,.1]])t('sine',f,f*1.004,.5,.07,a,p);h('highpass',7000,9000,.6,.1,.06,0,p)}),
 refract:go('rf',70,(t,h,p)=>{t('sine',2600,900,.16,.12,0,p);t('sine',3900,5200,.34,.07,.05,-p);t('triangle',1300,1950,.26,.09,.04,p);h('bandpass',2500,9000,1.4,.2,.2,0,p)}),
 clay:go('cy',60,(t,h,p,f)=>{t('sine',95,150,.16,.3+f*.2,0,p);h('lowpass',420,180,2,.16,.4,0,p)}),
 charge:go('ch',100,(t,h,p,n)=>{for(let i=0;i<n;i++){t('triangle',330*(1+i*.25),336*(1+i*.25),.4,.1,i*.06,p)}h('bandpass',500,1800,3,.3,.12,0,p,.1)}),
 crack:go('ck',100,(t,h,p)=>{h('highpass',2200,900,.7,.16,.36,0,p);t('square',900,90,.06,.1,0,p);for(let i=0;i<6;i++)h('bandpass',r(2000,6000),1200,3,.04,.12,.03+i*r(.02,.05),p)}),
 click:go('ck2',60,(t,h,p)=>{t('square',r(1200,1700),900,.025,.06,0,p);h('bandpass',4200,3000,3,.025,.14,0,p);t('sine',180,90,.05,.12,.02,p)}),
 made:go('md',200,(t,h,p)=>{for(let i=0;i<4;i++){t('square',[440,554,659,880][i],[440,554,659,880][i],.12,.05,i*.06,p);h('bandpass',3000,2200,4,.03,.16,i*.06,p)}t('sine',120,50,.2,.4,.24,p)}),
 evolve:go('ev',300,(t,h,p)=>{for(let i=0;i<9;i++){const f=[330,415,494,622,659,831,988,1244,1319][i];t('sawtooth',f,f*1.01,.2,.035,i*.05,p);t('sine',f*2,f*2,.25,.05,i*.05,p)}h('highpass',2000,9000,.5,.7,.14,0,p,.3)}),
 horn:go('hn',900,(t,h,p)=>{for(const f of[233,294,311])t('sawtooth',f,f*.97,1.1,.06,0,p);h('lowpass',500,200,.6,1.1,.2,0,p,.2)}),
 horn2:go('hn2',900,(t,h,p)=>{t('sawtooth',62,48,.9,.1,0,p);t('square',124,90,.7,.03,0,p);h('bandpass',300,160,1,.8,.16,0,p,.3)}),
 screech:go('sc',900,(t,h,p)=>{t('sawtooth',2300,1500,.8,.02,0,p);t('sine',3100,2400,.8,.035,0,p);h('bandpass',3600,1800,3,.8,.16,0,p,.15)}),
 toll:go('tl',700,(t,h,p)=>{for(const[k,g]of[[1,.3],[2.02,.18],[2.98,.12],[4.1,.07],[5.4,.04]])t('sine',147*k,146.4*k,3.2,g,0,p);t('sine',73,72,3.4,.24,0,p);h('lowpass',1400,300,.6,.16,.3,0,p)}),
 rewind:go('rw',300,(t,h,p)=>{t('sine',1800,120,.9,.12,0,p);t('sawtooth',900,60,.9,.04,0,p);for(let i=0;i<9;i++)h('bandpass',r(1200,3400),r(600,900),3,.05,.16,i*.07,p);h('highpass',8000,1200,.6,.9,.16,0,p,.6)}),
 tick:go('tk',300,(t,h,p)=>{t('square',1900,1900,.015,.03,0,p)}),
 awaken:go('aw',500,(t,h)=>{t('sawtooth',55,220,1.1,.12);t('sine',110,440,1.1,.16);h('bandpass',200,5200,1,1.1,.2,0,0,.8);for(const f of[220,277,330,440,554])t('sawtooth',f,f*1.005,1.3,.05,1);t('sine',70,28,.8,.8,1);h('lowpass',4000,200,.5,.6,.4,1)}),
 rumble:go('ru',900,(t,h)=>{t('sawtooth',44,40,1.2,.16);h('lowpass',260,120,1.2,1.2,.5,0,0,.2)}),
 count:go('ct',100,(t,h,p,n)=>{t('sine',n?190:120,40,.5,.8);h('lowpass',1800,160,.6,.14,.4)}),
 ko:go('ko',600,(t,h,p)=>{t('sine',140,18,1.8,1,0,p);t('sawtooth',85,20,1.1,.34,0,p);h('lowpass',6000,60,.4,1.6,.8,0,p);h('highpass',2400,600,.5,.3,.4,0,p);t('sine',1800,1780,1.6,.05,.1,-p)}),
 frozen:()=>S.mute||Snd.play('tstop',{g:1.15,late:4000}),thawed:()=>S.mute||Snd.play('tresume',{g:1.15,late:4000}),
 clock:go('clk',300,(t,h,p,n)=>{t('square',n%2?1500:1900,n%2?1480:1880,.03,.13,0,p);h('highpass',4500,2500,2,.03,.2,0,p);t('sine',n%2?150:190,60,.12,.3,0,p)}),
 fists:()=>S.mute||Snd.play('punch'+(1+Math.floor(Math.random()*3)),{g:.55,rate:r(.85,1.15),gap:60}),
 heavy:()=>S.mute||Snd.play('punch1',{g:.95,rate:r(.72,.84),gap:120,duck:.5})};
/* a heartbeat that quickens as it gets close */
function tension(k){const l=L();if(!l)return;const t=performance.now();if(t<beat)return;beat=t+1150-k*640;l.tone('sine',54+k*14,36,.16,.16+k*.3);l.tone('sine',50+k*12,34,.18,.12+k*.24,.18-k*.05)}
S.tension=tension;S.mute=false;return S
})();
