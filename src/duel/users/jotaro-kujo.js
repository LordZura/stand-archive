/* watches, says little, and works out what he is up against; the angrier he is, the calmer it looks */
DuelSim.quirk('jotaro-kujo',{adapt:true,box:1.12,mood:(S,f)=>S.t<300?-.1:.06,step(S,f){if(S.t===900||S.t===1800){f.smart=Math.min(.98,f.smart+.03);f.react=Math.max(4,f.react-1)}}});
/*SHOW*/
(globalThis.DuelFaces=globalThis.DuelFaces||{})['jotaro-kujo']={faces:-1,cut:.36,face:[.55,.22,.21]};
