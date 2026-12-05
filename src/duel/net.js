/* ===== a whole fight, copied, so it can be gone back to; and a short sum of it, so two screens can tell they still agree (online). Sim side: no page, no clock ===== */
const DuelNet=(D=>{
/* what never changes in a fight is shared, never copied: the Stands' rules, places, modes, the controls, and the fight's own setup (with both tapes) */
let base=null;
function fixed(S){if(!base){base=new Set();const walk=o=>{if(!o||typeof o!=='object'&&typeof o!=='function'||base.has(o))return;base.add(o);for(const k of Object.keys(o))walk(o[k])};
  for(const r of[D.kits,D.places,D.quirks,D.modes,D.ACTS,globalThis.DuelPilot])walk(r)}
 const s=new Set(base),c=S.cfg,walk=o=>{if(!o||typeof o!=='object'||s.has(o))return;s.add(o);if(o===c.tape){for(const k in o)s.add(o[k]);return}for(const k of Object.keys(o))walk(o[k])};walk(c);return s}
function copy(S,keep){if(!keep){if(!S._keep)Object.defineProperty(S,'_keep',{value:fixed(S),writable:true});keep=S._keep}const m=new Map();
 const c=v=>{if(v===null||typeof v!=='object'&&typeof v!=='function')return v;if(keep.has(v))return v;let r=m.get(v);if(r!==undefined)return r;
  if(typeof v==='function'){if(v.st){r=D.mul(0);r.st.s=v.st.s;m.set(v,r);return r}return v}
  if(Array.isArray(v)){r=new Array(v.length);m.set(v,r);for(let i=0;i<v.length;i++)r[i]=c(v[i]);return r}
  if(v instanceof Map){r=new Map();m.set(v,r);for(const[k,x]of v)r.set(c(k),c(x));return r}
  if(v instanceof Set){r=new Set();m.set(v,r);for(const x of v)r.add(c(x));return r}
  if(ArrayBuffer.isView(v)){r=v.slice();m.set(v,r);return r}
  const pr=Object.getPrototypeOf(v);if(pr!==Object.prototype&&pr!==null)return v;/* a canvas or anything else of the page's own is shared */
  r=Object.create(pr);m.set(v,r);for(const k of Object.keys(v))r[k]=c(v[k]);return r};
 const r=c(S);Object.defineProperty(r,'_keep',{value:keep,writable:true});/* the one tidy thing that holds the fight itself */r.mx=x=>r.flip?D.W-x:x;return r}
/* the short sum: every number that matters, bit for bit */
const buf=new Float64Array(1),u32=new Uint32Array(buf.buffer);
function sum(S){let h=2166136261>>>0;const n=v=>{buf[0]=+v||0;h=Math.imul(h^u32[0],16777619)>>>0;h=Math.imul(h^u32[1],16777619)>>>0};
 n(S.t);n(S.rand.st.s);for(const f of S.F){n(f.hp);n(f.x);n(f.y);n(f.vx);n(f.vy);n(f.energy);n(f.sx);n(f.sy);n(f.stun||0)}for(const b of S.obs){n(b.x);n(b.y);n(b.vx);n(b.vy)}return h>>>0}
return{copy,sum}})(DuelSim);
