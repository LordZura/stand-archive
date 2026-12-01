/* a boxer who teases, leaves things to the last minute, and keeps showing up */
DuelSim.quirk('nika-mushkudiani',{box:1.25,feint:.9,mood:(S,f)=>f.hp<f.maxhp*.4?.22:.05,step(S,f){if(f.hp<f.maxhp*.4){f.energy=Math.min(100,f.energy+f.regen*.2);if(!f.k.late){f.k.late=true;f.smart=Math.min(.97,f.smart+.1)}}}});
