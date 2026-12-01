/* never in a hurry; enjoys it; certain of the end from the start */
DuelSim.quirk('dio',{adapt:true,box:1.15,feint:.6,corner:'reckless',mood:(S,f)=>S.t<240?-.2:f.k.high?.25:.05});
/*SHOW*/
(globalThis.DuelFaces=globalThis.DuelFaces||{}).dio={faces:-1,cut:.26,face:[.43,.27,.24],h:2.5,maxw:2.85};
