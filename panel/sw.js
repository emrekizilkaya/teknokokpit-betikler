// İnternet yokken panel yine açılsın. Yalnız sayfanın kendi dosyaları saklanır; GitHub'dan gelen bilgi buraya girmez.
const AD='panel-af472f0916ba',DOSYA=['./','panel.js','web.js','harita.js','sokak.json','simge.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(AD).then(c=>c.addAll(DOSYA.map(d=>new Request(d,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('panel-')&&x!==AD).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL('./',location.href).pathname))return;
  // Önce yenisi; üç saniyede gelmezse saklanan açılır.
  e.respondWith((async()=>{
    const c=await caches.open(AD),eski=await c.match(e.request,{ignoreSearch:true}),yeni=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(u.origin+u.pathname,r.clone());return r});
    if(!eski)return yeni;yeni.catch(()=>{});
    return Promise.race([yeni.catch(()=>eski),new Promise(r=>setTimeout(r,3000,eski))]);
  })());
});
