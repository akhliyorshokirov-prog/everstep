const C='everstep-v2',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* the page itself: try the network first (so updates show at once), fall back to the saved copy offline.
   other files: show the saved copy at once and refresh it in the background */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(e.request.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)){e.respondWith(caches.open(C).then(async c=>{
    const net=fetch(e.request,{cache:'no-store'}).then(r=>{if(r&&r.ok)c.put('index.html',r.clone());return r});
    const late=new Promise(res=>setTimeout(res,4000));
    try{const r=await Promise.race([net,late.then(()=>null)]);if(r)return r}catch(_){}
    return (await c.match('index.html'))||net}));return}
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net}))});
