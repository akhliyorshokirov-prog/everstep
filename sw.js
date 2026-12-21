const V='2.0',C='everstep-'+V,M='everstep-meta',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
/* A new version downloads in the background, but the app keeps running the version the person approved
   (stored in M) until they tap Update. */
let ok=null;
const approved=()=>ok||(ok=caches.open(M).then(c=>c.match('approved')).then(r=>r?r.text():null).then(async v=>{if(v&&await caches.has('everstep-'+v))return v;await setOk(V);return V}));
const setOk=v=>caches.open(M).then(c=>c.put('approved',new Response(v))).then(()=>{ok=Promise.resolve(v)});
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(approved().then(a=>caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==M&&k!=='everstep-'+a).map(k=>caches.delete(k)))))
  .then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{const port=e.ports&&e.ports[0];
  if(e.data==='ver')approved().then(a=>port&&port.postMessage({v:V,approved:a}));
  if(e.data==='go')setOk(V).then(()=>caches.keys()).then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==M).map(k=>caches.delete(k)))).then(()=>port&&port.postMessage('done'))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(/version\.json$/.test(u.pathname)||u.search)return;
  const nav=e.request.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
  e.respondWith(approved().then(async a=>{for(const n of ['everstep-'+a,C]){const c=await caches.open(n);const hit=nav?((await c.match('index.html'))||(await c.match('./'))):(await c.match(e.request,{ignoreSearch:true}));if(hit)return hit}return fetch(e.request)}))});
