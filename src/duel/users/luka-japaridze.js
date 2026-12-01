/* watches first, then answers; a boxer with patience who reads people better the longer it goes on */
DuelSim.quirk('luka-japaridze',{adapt:true,box:1.18,mood:(S,f)=>S.t<480?-.28:.06,step(S,f){if(S.t===720||S.t===1500){f.smart=Math.min(.97,f.smart+.05);f.react=Math.max(5,f.react-1)}}});
