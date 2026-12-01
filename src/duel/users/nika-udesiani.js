/* learns the other one, outsmarts rather than overpowers, and wants it most when someone is ahead */
DuelSim.quirk('nika-udesiani',{adapt:true,feint:.8,mood:(S,f)=>f.hp/f.maxhp<f.o.hp/f.o.maxhp-.08?.22:0,step(S,f){if((S.t===900||S.t===1800)&&f.hp/f.maxhp<f.o.hp/f.o.maxhp)f.smart=Math.min(.97,f.smart+.07)}});
