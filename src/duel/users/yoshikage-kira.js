/* wants a quiet life. Keeps his distance, plans, and gets up close only when it is already over */
DuelSim.quirk('yoshikage-kira',{adapt:true,corner:'careful',mood:(S,f)=>f.hp<f.maxhp*.3?-.2:-.08,step(S,f){if(S.t===900)f.smart=Math.min(.98,f.smart+.03)}});
/*SHOW*/
(globalThis.DuelFaces=globalThis.DuelFaces||{})['yoshikage-kira']={faces:-1,cut:.36,face:[.5,.27,.2]};
