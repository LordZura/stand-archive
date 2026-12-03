/* ===== CARRY: the archive used to live at lordzura.github.io/stand-archive. That address now sends everybody here, and brings what their device remembered (what they read, found and set; never keys or passwords) in the part of the address no server ever sees ===== */
(()=>{const h=location.hash;if(!h.startsWith('#carry='))return;
 const m=/^#carry=([^&]*)(?:&to=(.*))?$/.exec(h),to=m&&m[2]?decodeURIComponent(m[2]):'';
 history.replaceState(null,'',location.pathname+location.search+to);
 if(!m||!/^https:\/\/lordzura\.github\.io\//.test(document.referrer))return;
 try{const o=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));if(!o||typeof o!=='object'||Array.isArray(o))return;
  for(const[k,v]of Object.entries(o))if(/^(stand|story|duel)-[a-z-]{2,30}$/.test(k)&&!/key$/.test(k)&&typeof v==='string'&&v.length<2e6&&localStorage.getItem(k)===null)localStorage.setItem(k,v)}catch{}})();
