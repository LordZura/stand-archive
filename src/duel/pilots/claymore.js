/* ===== CLAYMORE at the controls. The strike's distance picks what is spent: a light jab keeps every stored blow, a medium spends the one about to fade (with two stored it is the surge that keeps them close), a heavy is the hammer and spends the biggest (with three stored it is the breaker). The guard is the shell: a blow it blocks opens a counter.
   1 Spike: through a guard. 2 Long arm: further than it should reach. 3 Harden: wrapped in clay. 4 Pound: a wave all round, one stored blow in it. ===== */
(D=>{const P=DuelPilot,B=P.B,{ready,begin,bump}=D,C=D.clay;
const mold=(S,f,form,t)=>C.mold(S,f,form,t);
P.kit('claymore',{
 keys:[['1','Spike: goes through a guard'],['2','Long arm: reaches further'],['3','Harden: wrapped in clay, nothing gets through'],['4','Pound: a wave all round you, spends a stored blow']],
 slots:f=>[['1','SPIKE','spike'],['2','LONG ARM','longarm'],['3','HARDEN','harden'],['4','POUND','pound',()=>f.k.ch.length>0]],
 strike(S,f,o,t){const n=f.k.ch.length;
  if(t===0)return{plain:true};
  if(t===1){if(n!==2)return{};mold(S,f,'fist',30);return{kind:'medium',hold:true,dmg:40*f.pw,st:25,force:.6,cost:8,cdn:40,onHit(S,f,o,h){if(h>6){o.hang=16;o.vx*=.2;o.vy*=.2;f.cd.punch=9}}}}
  mold(S,f,'hammer',46);return n>=3?{kind:'hammer',dmg:54*f.pw,st:18,la:12.5,force:.9,cost:12,cdn:64}:{kind:'hammer',dmg:54*f.pw,st:20,la:9.5,force:.75,cost:12,cdn:66}},
 /* the ultimate. Tap: every stored blow in one hammer fist, and the clay cracks. Hold: Fortress */
 ult:{name:'Everything at once',hold:'Fortress',go(S,f,o,hold){if(hold){begin(S,f,'fortress');return true}
  if(!f.k.ch.length||f.k.crack>0)return false;f.k.all=S.t+70;mold(S,f,'hammer',60);begin(S,f,'punch',{tier:2,kind:'hammer',dmg:54*f.pw,st:22,la:14,force:1,cost:0,cdn:70});return true}},
 guarding(S,f){mold(S,f,'shell',90);return{}},
 think(S,f,o){
  if(P.fresh(S,f,B.a1)&&ready(f,'spike')&&ready(f,'punch')&&f.energy>10){P.use(f,B.a1);f.cd.spike=230;mold(S,f,'spike',34);begin(S,f,'punch',{tier:1,kind:'spike',through:true,reach:f.reach+.55,dmg:33*f.pw,st:12,cost:9,force:.5});return true}
  if(P.fresh(S,f,B.a2)&&ready(f,'longarm')&&ready(f,'punch')&&f.energy>10){P.use(f,B.a2);f.cd.longarm=165;mold(S,f,'long',34);begin(S,f,'punch',{tier:1,kind:'longarm',reach:f.reach+1.7,dmg:28*f.pw,st:12,cost:8});return true}
  if(P.fresh(S,f,B.a3)&&ready(f,'harden')&&f.energy>20&&f.k.armor<=0&&f.k.crack<=0){P.use(f,B.a3);begin(S,f,'harden');return true}
  if(P.fresh(S,f,B.a4)&&ready(f,'pound')&&f.energy>18&&f.k.ch.length>0){P.use(f,B.a4);begin(S,f,'pound');return true}}});
})(DuelSim);
