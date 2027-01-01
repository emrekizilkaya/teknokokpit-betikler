// İnternet yokken panel yine açılsın. Yalnız sayfanın kendi dosyaları saklanır; GitHub'dan gelen bilgi buraya girmez.
// Navigasyonun yol ağı (ag.json) ve ses paketi (ses.bin) büyüktür: ilk kullanımda iner, ancak içeriği değişince yenilenir.
const SV='7119a72f7b8d',AD='panel-'+SV,AG='panel-ag-10a32d57e0ef',SES='panel-ses-cefb9b6dc29f',DOSYA=['./','panel.js','web.js','gun.js','nav.js','kamera.js','harita.js','sokak.json','kapi.json','simge.png'];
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
// Mozilla'da Git'e basılınca panel kapalıysa gelen bildirim (01 `itme`) ve Mac'ten gelen iş bildirimi (09 `sifre it`; başlığı `b`).
// Dokununca panel açılır; hangi iş olduğu 'git' ya da 'is' kaydından okunur (web.js `dokunulan`). İş bildirimleri birbirini silmez.
self.addEventListener('push',e=>e.waitUntil((async()=>{
  let d={};try{d=e.data.json()||{}}catch{}
  if(d.b)return self.registration.showNotification(String(d.b),{body:String(d.m||''),icon:'simge.png',tag:String(d.g||'is'),data:{is:1,no:String(d.no||''),t:+d.t||0}});
  for(const n of await self.registration.getNotifications().catch(()=>[]))if(n.tag==='git')n.close();
  await self.registration.showNotification('📍 '+(d.ad||'Yeni hedef'),{body:'Navigasyonu açmak için dokun',icon:'simge.png',tag:'git',data:{no:String(d.no||''),t:+d.t||0}});
})()));
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    const d=e.notification.data;if(d?.is||d?.no)await caches.open('git').then(c=>c.put(d.is?'is':'git',new Response(JSON.stringify(d.is?{no:d.no,t:d.t,z:Date.now()}:d)))).catch(()=>{});
    const p=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>new URL(c.url).pathname===new URL('./',location.href).pathname);
    if(!p)return self.clients.openWindow('./');
    p.postMessage({git:1});return p.focus();
  })());
});
