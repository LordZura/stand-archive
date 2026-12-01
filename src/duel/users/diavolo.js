/* nobody has seen his face twice. Walks straight in, because he has already seen how it goes */
DuelSim.quirk('diavolo',{adapt:true,box:1.1,corner:'reckless',mood:(S,f)=>f.energy>40?.15:-.15});
/*SHOW*/
(globalThis.DuelFaces=globalThis.DuelFaces||{}).diavolo={faces:-1,cut:.03,face:[.71,.14,.18]};
