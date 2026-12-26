// İnternet yokken panel yine açılsın. Yalnız sayfanın kendi dosyaları saklanır; GitHub'dan gelen bilgi buraya girmez.
// Navigasyonun yol ağı (ag.json) ve ses paketi (ses.bin) büyüktür: ilk kullanımda iner, ancak içeriği değişince yenilenir.
const SV='d6c42cafe191',AD='panel-'+SV,AG='panel-ag-857d72ce682a',SES='panel-ses-cefb9b6dc29f',DOSYA=['./','panel.js','web.js','nav.js','harita.js','sokak.json','simge.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(AD).then(c=>c.addAll(DOSYA.map(d=>new Request(d,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('panel-')&&x!==AD&&x!==AG&&x!==SES).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),kok=new URL('./',location.href).pathname;if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(kok))return;
  e.respondWith((async()=>{
    const ay={[kok+'ag.json']:AG,[kok+'ses.bin']:SES}[u.pathname];if(ay){const c=await caches.open(ay),v=await c.match(u.pathname);if(v)return v;const r=await fetch(e.request.url,{cache:'no-cache'});if(r.ok)await c.put(u.pathname,r.clone());return r}
    const c=await caches.open(AD),eski=await c.match(u.origin+u.pathname),al=()=>fetch(e.request.url,{cache:'no-cache'});
    if(!eski)return al();
    // Sayfa: önce yenisi; üç saniyede gelmezse saklanan açılır.
    if(u.pathname===kok){const yeni=al().then(r=>r.ok?r:eski,()=>eski);return Promise.race([yeni,new Promise(r=>setTimeout(r,3000,eski))])}
    // Betikler: sayfa hangi sürümü istiyorsa o verilir. Yeni sayfa eski betikle açılmasın diye başka sürüm beklenir.
    return !u.search||u.search==='?'+SV?eski:al().then(r=>r.ok?r:eski,()=>eski);
  })());
});
