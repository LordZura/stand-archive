/* ===== THE CLAY RING: CLAYMORE's own ground. Nothing in it but the two of them, and not much room */
(D=>{
D.place('clayring',{id:'clayring',home:'claymore',name:'The Clay Ring',jp:'土俵',line:'Packed earth, and nobody else.',why:'Nothing to throw, nothing to build with, nothing to trade, and half of the room is gone. Whoever is better up close is better here.',chip:false,
 setup(S){S.l0=5;S.L=5;S.R=D.W-5;S.pd={n:0}},
 /* wet earth: whoever is driven into it has to get out of it again */
 step(S){const p=S.pd;for(const e of S.old||[])if(e.e==='slam'&&e.v>6){p.n++;const f=S.F[e.i];if(f&&!f.out&&f.inv<=0)f.stun=Math.max(f.stun,16)}}});
})(DuelSim);
