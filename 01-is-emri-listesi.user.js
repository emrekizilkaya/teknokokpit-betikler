// ==UserScript==
// @name         TeknoKokpit - İş Emri Listesi
// @namespace    teknodesk-aktar
// @version      5.59.202612261545
// @updateURL    https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/01-is-emri-listesi.user.js
// @downloadURL  https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/01-is-emri-listesi.user.js
// @description  Giriş, POS iş emri listesi, filtreler ve liste barkodu.
// @match        https://teknodesk.teknosergroup.com/*
// @grant        none
// @noframes
// @run-at       document-start
// ==/UserScript==

// Yazı boyutu (yazdırmada ve yazdırma sayfalarında devre dışı, fiş biçimi korunur): TEKNOSER açıkken sayfadaki tüm yazılar %90 boyutunda (ortak blok; birden çok betik yüklense de bir kez çalışır, OFF'ta geri alınır).
(function tsFontScale(){
  if(window.__tsFs||/print/i.test(location.pathname))return;window.__tsFs=1;
  const F=0.9,MK='tdk_tab_mode_557',done=new Map(),sheets=new WeakMap(),docs=new WeakSet();
  let active=false,queued=false,printing=false;
  const on=()=>{try{let s=sessionStorage.getItem(MK);const o=window.opener;if(s==null&&o&&!o.closed&&o.location.origin===location.origin)s=o.sessionStorage.getItem(MK);return s!=='off'}catch(e){return true}};
  const scale=v=>{v=String(v||'').trim();let m=/^(-?\d*\.?\d+)(px|rem|pt|vw|vh|vmin|vmax)$/i.exec(v);if(m)return +(m[1]*F).toFixed(3)+m[2];if(/^(calc|clamp|min|max)\(/i.test(v)&&!/\d(em|%)|var\(/i.test(v))return 'calc('+v+' * '+F+')';return ''};
  function fix(st){
    const cur=st.getPropertyValue('font-size'),d=done.get(st);if(!cur||(d&&d[2]===cur))return;
    const nv=scale(cur);if(!nv)return;const pr=st.getPropertyPriority('font-size');
    st.setProperty('font-size',nv,pr);done.set(st,[cur,pr,st.getPropertyValue('font-size')]);
  }
  function walk(rules){for(const r of rules){if(r.style)fix(r.style);if(r.cssRules&&!r.style)walk(r.cssRules)}}
  function scan(doc){
    for(const sh of doc.styleSheets){if(sh.ownerNode&&sh.ownerNode.closest&&sh.ownerNode.closest('#tk-progress'))continue;let rs;try{rs=sh.cssRules}catch(e){continue}if(!rs||sheets.get(sh)===rs.length)continue;walk(rs);sheets.set(sh,rs.length)}
    for(const el of doc.querySelectorAll('[style*="font"]'))if(!el.closest('#tk-progress'))fix(el.style);
    for(const f of doc.querySelectorAll('iframe,frame')){try{const d=f.contentDocument;if(d&&d.documentElement)hook(d)}catch(e){}if(!f.__tsFs){f.__tsFs=1;f.addEventListener('load',run)}}
  }
  function revert(){for(const [st,[v,pr,mine]] of done)if(st.getPropertyValue('font-size')===mine)st.setProperty('font-size',v,pr);done.clear()}
  function run(){
    queued=false;tsLast=performance.now();const want=on()&&!printing;
    if(!want){if(active){revert();active=false}return}
    if(!active){active=true;for(const d of [document])sheetsReset(d)}
    try{scan(document)}catch(e){}
    for(const f of document.querySelectorAll('iframe,frame')){try{const d=f.contentDocument;if(d&&d.documentElement)scan(d)}catch(e){}}
  }
  function sheetsReset(){/* OFF→ON dönüşünde tüm kurallar baştan işlenir */for(const sh of document.styleSheets)sheets.delete(sh);for(const f of document.querySelectorAll('iframe,frame')){try{for(const sh of f.contentDocument.styleSheets)sheets.delete(sh)}catch(e){}}}
  let tsLast=0;const kick=()=>{if(queued)return;queued=true;const w=performance.now()<4000?0:tsLast+150-performance.now();if(w>0)setTimeout(()=>requestAnimationFrame(run),w);else requestAnimationFrame(run)};
  // Yalnız yazı boyutu getirebilecek değişiklikte taranır: yeni öğe, yeni biçim metni ya da öğenin kendi yazı boyutu. Sayaç ve kaydırma çubuğu tetiklemez.
  const needs=m=>{if(m.type!=='attributes'){for(const n of m.addedNodes)if(n.nodeType===1||m.target.nodeName==='STYLE')return true;return false}const st=m.target.style,v=st&&st.fontSize;if(!v)return false;const d=done.get(st);return !d||d[2]!==v};
  function hook(doc){if(docs.has(doc))return;docs.add(doc);new MutationObserver(r=>{if(!queued&&r.some(needs))kick()}).observe(doc,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});doc.addEventListener('load',kick,true);const w=doc.defaultView;if(w){w.addEventListener('beforeprint',()=>{printing=true;run()});w.addEventListener('afterprint',()=>{printing=false;kick()})}}
  hook(document);addEventListener('tdk-mode-557',kick);addEventListener('pageshow',kick);addEventListener('focus',kick);kick();
})();

  function arnavutBranch(bank,district,note,type,branch){
    const norm=s=>String(s||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
    const b=norm(bank),n=norm(note),t=norm(type),d=norm(district);
    const den=/^(denizbank|deniz bank|deniz|dnz|den)\b/.test(b);
    if(!den&&!/^(garanti(?:bbva)?|gar)\b/.test(b))return;
    if(!branch&&!/bankadan\s*geri\s*alim/.test(t)&&!(/geri\s*alim/.test(t)&&/\bbankadan\b/.test(n)))return;
    if(/kurulum/.test(t)||/bankadan\s+randevulu|(?:sube\w*|bankadan)\s+(?:degil|alinmayacak)|isyerinden\s+alinacak/.test(n))return;
    if(d&&!/\barnavutkoy\b/.test(d)&&!/arnavutkoy\s+sube/.test(n))return;
    const other=/\b([a-z]+)\s+sube/.exec(n);
    if(other&&!/^(arnavutkoy|merkez|ilgili|bu|banka|bankasi|denizbank|deniz|garanti|bbva|cihaz|pos|alinacak)$/.test(other[1]))return;
    if(/hadimkoy|havalimani|\bsube\s*(?:no)?\s*:?\s*\d+\s*[-–]\s*(?!\s*arnavutkoy)[a-z]/.test(n))return;
    if(/\b(?:cad|cd|caddesi|sokak|sk|sok|mahallesi|mah)\b/.test(n)&&!(den?/eski edirne.*1414\b/:/fatih.*39(?:\s*\/?\s*a)?\b/).test(n))return;
    return den
      ? ['DenizBank','Arnavutköy','Merkez Mahallesi Eski Edirne Caddesi No: 1414/A, Arnavutköy/İstanbul','Arnavutköy',41.18428,28.73906,'https://yandex.com.tr/maps/org/denizbank/1311872975']
      : ['Garanti BBVA','Arnavutköy Şubesi','Fatih Caddesi No: 39A, Arnavutköy/İstanbul','Arnavutköy',41.18628,28.73889,'https://yandex.com.tr/maps/org/garanti_bbva/5744525634'];
  }

  // iPhone bildirimi (Bark): anahtar yalnız bu cihazın localStorage'ında ('ts-bark'); betikte ve depoda yok.
  // ntfy.sh tarayıcıdan gelen istekleri 403 ile reddettiği için Bark kullanılıyor (GET, yanıt okunmaz).
  // Yuvarlak simge türü söyler: 'is' mint, 'sla' kırmızı (sesli), 'uyari' sarı. icon verilirse işin Yandex listesindeki simge (tsListIcon) kullanılır; SLA'da aynı simge kırmızı zeminde.
  // Dosyalar simgeler/ klasöründen yayinla.sh ile çıkar. Renk adın içindedir: Bark resmi adresine göre sakladığı için renk değişince ad da değişmeli.
  const TS_SIMGE='https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/simge-';
  function tsBark(key,title,body,kind,icon,sira){try{if(!key)return;const u='/'+encodeURIComponent(title)+'/'+encodeURIComponent(body||' ')+'?group=TEKNOSER&icon='+encodeURIComponent(TS_SIMGE+(icon||(kind==='banka'?'is':kind||'is'))+'.png')+(kind==='sla'?'&level=timeSensitive&sound=alarm':kind==='banka'?'&level=timeSensitive&sound=bell':'&sound=alarm');
    // Mac'te TEKNOSER uygulaması aynı bildirimi zaten gönderir. Oradaki Firefox göndermez, sıraya yazar; uygulama kapalıysa 09 widget-sunucu.py gönderir (çift bildirim, 2026-12-26).
    if(sira&&tsMacFirefox()){let q=[];try{q=JSON.parse(localStorage.getItem('ts-bark-sira'))||[];}catch(e){}q.push({t:Date.now(),p:u});localStorage.setItem('ts-bark-sira',JSON.stringify(q.slice(-20)));return;}
    const i=new Image();i.referrerPolicy='no-referrer';i.src='https://api.day.app/'+encodeURIComponent(key)+u;}catch(e){}}
  function tsMacFirefox(){const u=navigator.userAgent||'';return /Macintosh/.test(u)&&/Firefox\//.test(u)&&!(navigator.maxTouchPoints>1)&&localStorage.getItem('ts-mac-monitor')==='1';}
  try{if(tsMacFirefox()&&!localStorage.getItem('ts-bark-sira'))localStorage.setItem('ts-bark-sira','[]');}catch(e){}
  // Tam adres ya da yalnız anahtar kabul edilir; büyük harf (Api.Day.App), boşluk, görünmez karakter, sondaki / veya parametreler sorun olmaz.
  function tsBarkKey(v){const t=String(v||'').replace(/[\s\u00A0\u200B-\u200D\u2060\uFEFF]/g,'');return t.split(/[\/?#&=]/).find(x=>/^[A-Za-z0-9]{16,40}$/.test(x))||'';}
  // Kurulum bağlantısı: ...#ts-bark=<anahtar> açılınca anahtar bu cihaza kaydedilir; bağlantının diğer parçaları (ör. ts-mac-monitor) korunur.
  (function(){try{if(window.top!==window)return;const m=/[#&]ts-bark=([A-Za-z0-9]{10,40})/.exec(location.hash);if(!m)return;
    localStorage.setItem('ts-bark',m[1]);try{localStorage.removeItem('ts-ntfy');}catch(e){}
    const rest=location.hash.slice(1).split('&').filter(x=>x&&!/^ts-bark=/.test(x)).join('&');
    history.replaceState(null,'',location.href.split('#')[0]+(rest?'#'+rest:''));
    tsBark(m[1],'✅ TEKNOSER · Deneme','Bu cihaz bağlandı, iPhone bildirimi açık');
    const say=()=>{try{alert('iPhone bildirimi (Bark) açıldı. iPhone’a deneme bildirimi gönderildi.');}catch(e){}};
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(say,300),{once:true});else say();
  }catch(e){}})();

  // iPhone widget (Scriptable): yalnız Mac'te ve #ts-mac-monitor=on ile açılmış cihazda. Özet localStorage 'ts-widget'
  // anahtarına yazılır; Mac'teki 09 - iPhone Widget/widget-sunucu.py Firefox'un kayıt dosyasından okuyup iCloud'a koyar.
  // (Firefox yerel ağ koruması sayfadan 127.0.0.1'e isteği engellediği için ağ kullanılmaz.)
  // Telefonda yalnız kullanıcı web panelini bu tarayıcıya bağladıysa ('ts-panel-bag', 11/kopru.js) çalışır; orada özetin saati listenin okunduğu andır.
  (function(){try{if(window.top!==window)return;const ua=navigator.userAgent;
    const bagli=!!localStorage.getItem('ts-panel-bag');
    if(!bagli&&(/Android|iPhone|iPad|iPod|Mobile/i.test(ua)||!/Macintosh/.test(ua)||navigator.maxTouchPoints>1||localStorage.getItem('ts-mac-monitor')!=='1'))return;
    let last='',lastT=0,timer=0,pend=null;
    // Telefon paneli: bankadan alınacak açık işlerin şubesi. Şubesi belli değilse ad boş kalır.
    const subeler=()=>{try{const all=JSON.parse(localStorage.getItem('isemri_v1')||'{}')||{},out={};
      for(const k in all){const o=all[k],r=o&&o.no&&o.st==='open'&&tsSube(o);if(r)out[String(o.no).trim()]={ad:r.branch||'',adr:r.branch?r.adr:'',ilce:r.branch?r.ilce:''};}
      const s=JSON.stringify(out);if(localStorage.getItem('ts-sube')!==s)localStorage.setItem('ts-sube',s);}catch(e){}};
    const send=()=>{timer=0;if(!pend)return;subeler();const key=JSON.stringify(Object.assign({},pend,{t:0}));
      if(key===last&&Date.now()-lastT<120000)return;last=key;lastT=Date.now();
      try{localStorage.setItem('ts-widget',JSON.stringify(pend));}catch(e){last='';}};
    window.tsWidgetSend=function(d){pend=d;if(!timer)timer=setTimeout(send,1500);};
    if(!bagli)setInterval(()=>{if(pend){pend.t=Date.now();send();}},150000);
  }catch(e){}})();

  // Cihaz bankadan mı alınacak? İş haritasındaki kural (prepareLocation) yanıtlar: null değil, {branch,adr,ilce} bankadan.
  function tsSube(o){
    let r=null;const got=e=>{try{r=JSON.parse(e.detail);}catch(x){}};
    document.addEventListener('ts-branch',got);
    try{document.dispatchEvent(new CustomEvent('ts-branch-query',{detail:JSON.stringify({mus:o.mus,isy:o.isy,ilce:o.ilce,adr:o.adr,ac:o.ac,tip:o.tip,mc:o.mc,pr:o.pr})}));}catch(x){}
    document.removeEventListener('ts-branch',got);
    return r;
  }

  // Açıklamadaki "güncel/yeni adres: ..." ifadesi: kayıtlı adresten farklıysa döner. Kart, uyarı çubuğu ve iş haritası kullanır.
  function tsNoteAdr(adr,ac){
    var note=String(ac||''),address=String(adr||'');if(!note)return '';
    var fd=function(s){return String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');};
    var f=fd(note),src0=f.length===note.length?note:f,k=function(s){return fd(s).replace(/[^a-z0-9]/g,'');},a=k(address);
    var r=/adres(?:i)?\s*[:\-]\s*/g,x;
    var stop=/[;\n|]|\btel\d*\s*[:\-]|telefon|\bgsm\b|cep\s*tel|irtibat|yetkili|en\s+guncel|versiyon|mudahale|(?:\+?90|0)?\s*\(?5\d{2}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}/;
    while((x=r.exec(f))){
      var st=x.index+x[0].length,rest=f.slice(st),cut=rest.search(stop),len=Math.min(cut>=0?cut:rest.length,160);
      var out=src0.slice(st,st+len).replace(/^[\s:,.\-\/]+|[\s,;:\-\/.]+$/g,''),fa=fd(out),c=k(out);
      if(out.length<12||!/\d/.test(fa)||!/\b(?:mahallesi|mahalle|mah|mh)\b|(?:sokak|sokagi|sok|sk|caddesi|cadde|cad|cd|bulvari|blv)\b/.test(fa)||/\?|belki|olabilir|teyit|iptal/.test(fa))continue;
      if(a&&(a.indexOf(c)>=0||c.indexOf(a)>=0))continue;
      return out;
    }
    return '';
  }
  // Açıklamada "adres:" yazmadan geçen başka ilçe ya da başka cadde/sokak (yarım yamalak yazılsa da) — uyarı içindir, haritayı değiştirmez.
  function tsNoteHint(adr,ilce,ac){
    // E-postadaki ilçe adı adres değildir ("zeytinburnu…@…").
    var note=String(ac||'').replace(/[\w.+\-]+@[\w.\-]+?\.(?:com|net|org|gov|edu|[a-z]{2})(?:\.tr)?/gi,' ');if(!note)return null;
    var fd=function(s){return String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');};
    var N='Küçükçekmece,Büyükçekmece,Gaziosmanpaşa,Bahçelievler,Zeytinburnu,Sultanbeyli,Beylikdüzü,Sancaktepe,Başakşehir,Bayrampaşa,Arnavutköy,Eyüpsultan,Sultangazi,Kağıthane,Ataşehir,Ümraniye,Beşiktaş,Bakırköy,Çekmeköy,Esenyurt,Bağcılar,Güngören,Avcılar,Esenler,Kadıköy,Sarıyer,Silivri,Üsküdar,Maltepe,Beyoğlu,Çatalca,Adalar,Beykoz,Kartal,Pendik,Tuzla,Fatih,Şişli,Eyüp,Şile'.split(','),D=N.map(function(x){return fd(x).replace(/[^a-z]/g,'');});
    var home=fd(ilce).replace(/[^a-z]/g,'')||'arnavutkoy',ha=fd(adr).replace(/[^a-z0-9]/g,'');
    var phone=/(?:\+?90|0)?\s*\(?5\d{2}\)?[\s.\-]?\d{3}[\s.\-]?\d{2}[\s.\-]?\d{2}/g;
    var segs=note.split(/[;\n|]+/);
    for(var i=0;i<segs.length;i++){
      var seg=segs[i],s=fd(seg);
      if(/^\s*(?:tel\d*|telefon|gsm|cep|irtibat|yetkili|e-?posta|mail)\b/.test(s))continue;
      var sp=s.replace(phone,' ').replace(/[^a-z0-9]+/g,' ').trim(),g=sp.replace(/ /g,''),hit='';
      for(var j=0;j<D.length&&!hit;j++){
        var d=D[j];
        if(d===home||home.indexOf(d)>=0||ha.indexOf(d)>=0)continue;
        var found=d.length>=7?g.indexOf(d)>=0:new RegExp('(?:^| )'+d+'(?: |$)').test(sp);
        if(found&&!new RegExp(d+' ?(?:mahallesi|mah|mh|caddesi|cad|cd|sokagi|sokak|sok|sk|bulvari|blv)\\b').test(sp))hit=d;
      }
      var m=sp.match(/([a-z0-9]{3,}) (?:caddesi|cadde|cad|cd|sokagi|sokak|sok|sk|bulvari|blv) (?:no )?\d+/);
      var other=m&&ha.indexOf(m[1])<0&&!/^\d+$/.test(m[1]);
      if(!hit&&!other)continue;
      var txt=seg.replace(phone,' ').replace(/\s+/g,' ').replace(/^[\s:,.\-\/]+|[\s,;:\-\/.]+$/g,'');
      if(txt.length>140)txt=txt.slice(0,140)+'…';
      if(txt.length<8)continue;
      return {txt:txt,ilce:hit?N[D.indexOf(hit)]:''};
    }
    return null;
  }

  function tsPosYandexStreet(address,fallback){
    const text=String(address||'').replace(/\s+/g,' ').trim();
    const road=/(?:^|\s)(sokak|sokağ[ıI]|sok|sk|cadde|caddes[iİ]|cad|cd|bulvar[ıI]|bulvar|blv)(?=[.,:;\s]|$)/giu;
    const hits=Array.from(text.matchAll(road));
    if(!hits.length)return fallback;
    const hit=hits[hits.length-1];
    const name=text.slice(0,hit.index).split(/(?<!\S)(?:mahalles[iİ]|mah|mh|köyü|cadde|caddes[iİ]|cad|cd|bulvar[ıI]|blv)\.?\s+|[,;]/iu).pop().trim();
    if(!name||name.split(' ').length>6||/[/:]/.test(name))return fallback;
    const type=/^s/i.test(hit[1])?'Sokak':/^c/i.test(hit[1])?'Cadde':'Bulvar';
    const tail=text.slice(hit.index+hit[0].length).replace(/^[.,;:\s]+/,'')
      .replace(/(?:^|[\s,;])(?:[iİ]ç\s*kap[ıiI]|da[iİ]re|d\.?|kat)(?:\s*(?:no|numarası)\.?)?\s*[:=.-]?\s*\d+[a-z]?(?=$|[\s,;])/giu,' ');
    const explicit=/(?:^|[\s,;])(?:d[ıiI]ş\s*kap[ıiI]\s*(?:no)?|no\.?|n\s*:)\s*[:.-]?\s*(\d{1,4}[a-z]?(?:\s*\/\s*[a-z0-9]+)?)(?=$|[.,;\s-])/iu.exec(tail);
    const bare=/^(?!034(?:\s|$))(\d{1,4}[a-z]?(?:\s*\/\s*[a-z0-9]+)?)(?=$|[.,;\s-])/iu.exec(tail);
    const number=(explicit||bare)?.[1].replace(/\s/g,'').toLocaleUpperCase('tr');
    const title=name.toLocaleLowerCase('tr').replace(/(^|\s)\p{L}/gu,c=>c.toLocaleUpperCase('tr'));
    return [title,type,number].filter(Boolean).join(' ');
  }

(function startTeknoser() {
'use strict';
// Döngü koruması: bilgilendirme sayfası kısa sürede tekrar tekrar yüklenirse betik bu sayfada 2 dk çalışmaz, site kendi hâliyle kalır.
if(/popupposinfirmation\.aspx$/i.test(location.pathname)){try{const K='ts-info-loop-01',now=Date.now();let o=JSON.parse(sessionStorage.getItem(K)||'{}');if(o.off&&now-o.off<120000)return;const h=(o.h||[]).filter(t=>now-t<12000);h.push(now);if(h.length>=3){sessionStorage.setItem(K,JSON.stringify({off:now}));console.warn('[TEKNOSER] bilgilendirme döngüsü, betik bu sayfada durduruldu');return;}sessionStorage.setItem(K,JSON.stringify({h}));}catch(e){}}
if (!document.documentElement) {
  const waitForRoot = new MutationObserver(() => {
    if (!document.documentElement) return;
    waitForRoot.disconnect();
    startTeknoser();
  });
  waitForRoot.observe(document, {childList:true});
  return;
}
var listPage = /\/SapIsEmriDownloadAndList\.aspx$/i.test(location.pathname) &&
  (!new URLSearchParams(location.search).has('operationtype') ||
   /^pos$/i.test(new URLSearchParams(location.search).get('operationtype')));
function cockpitTabKind(tab,text) {
  var fold=function(v){return String(v||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();};
  if(text!=null)return fold(text);
  var selected=tab&&tab.querySelector('.rtsSelected,[aria-selected="true"]');return selected?fold(selected.textContent):'';
}
function cockpitPrimary(tab){
  if(!tab)return '';
  var li=Array.from(tab.querySelectorAll('.rtsLI')).find(function(n){
    var k=cockpitTabKind(tab,n.textContent);return k&&!/^(dosyalar|harita)/.test(k)&&n.style.display!=='none'&&!n.hidden;
  });
  return li?cockpitTabKind(tab,li.textContent):'';
}
// Scope the preference to this tab and its same-origin task windows.
var modeKey='tdk_tab_mode_557', modeEvent='tdk-mode-557', memoryMode=true;
function modeOwner(){
  try{
    var parent=window.opener;
    if(parent && !parent.closed && parent.location.origin===location.origin &&
       /\/popup\/|\/(?:popup)?isemridetaypos(?:bankalar)?\.aspx$/i.test(location.pathname))return parent;
  }catch(e){}
  return window;
}
function preferredModeOn() {
  try{
    var owner=modeOwner();
    return (owner===window?sessionStorage:owner.sessionStorage).getItem(modeKey)!=='off';
  }catch(e){return memoryMode;}
}
window.__tsPreferredModeOn=preferredModeOn;
function saveMode(on){
  var owner=modeOwner(),value=on?'on':'off';
  memoryMode=on;
  try{sessionStorage.setItem(modeKey,value);}catch(e){}
  if(owner!==window){
    owner.sessionStorage.setItem(modeKey,value);
    owner.dispatchEvent(new owner.Event(modeEvent));
  }
}
function modeOn() { return detailModeAtOpen === null || detailModeAtOpen === undefined ? preferredModeOn() : detailModeAtOpen; }
if (window.top !== window) return;
function installPortalTheme(){
  const root=document.documentElement, key='teknoser-theme';
  const job=/\/(?:popup)?isemridetaypos(?:bankalar)?\.aspx$/i.test(location.pathname);
  if(document.getElementById('ts-portal-theme'))return;
  const style=document.createElement('style');style.id='ts-portal-theme';
  style.textContent=`@media screen {
html[data-ts-theme=light]{color-scheme:light;--ts-page:#edf3f0;--ts-panel:#fff;--ts-text:#18362c;--ts-border:#adc6bb}
html[data-ts-theme=light] body #tdk-box{background:#edf3f0!important}
html[data-ts-theme=light] body #tdk-search{background:#e3efe9!important;border-bottom-color:#c9d8d2!important}
html[data-ts-theme=light] body #tdk-search input[type=search]{background:#fff!important;color:#17332b!important;border-color:#9fcdb6!important;outline-color:#2f8f6a!important}
html[data-ts-theme=light] body #tdk-search input[type=search]::placeholder{color:#5d7a70!important}
html[data-ts-theme=light] body #tdk-search span{color:#2f7d61!important}
html[data-ts-theme=light] body #tdk-search>button:not([role=switch]){background:#dff1e8!important;color:#17332b!important;border-color:#9fcdb6!important}
html[data-ts-theme=light] body #tdk-search>button[aria-checked=false]>span{background:#b9c7c1!important;box-shadow:inset 0 1px 3px rgba(0,0,0,.18)!important}html[data-ts-theme=light] body #tdk-topnav{filter:invert(1) hue-rotate(180deg) brightness(.86) contrast(1.12)}/* Açık tema: üst bar ters çevirme filtresi yerine gerçek renklerle (aynı görünüm, daha hafif). */html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav{filter:none!important;background:#b3c9c4!important;color:#a3c0b6!important;border-color:#a3c0b6!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav>a,html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav>a *{color:#0b3a28!important;-webkit-text-fill-color:#0b3a28!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav>a svg :is(path,polygon,rect,text){fill:#0b3a28!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav button{background:#9db9b1!important;color:#000100!important;border-color:#83a097!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav #tk-sim-open svg{stroke:#002d5b!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav #tk-stock-open svg{stroke:#002b0e!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav button[title^=Gelen] svg{stroke:#441500!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav #ts-transfer-open svg{stroke:#3f1d8a!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav #ts-map-open svg{stroke:#003311!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav button[title=Menü] svg{stroke:#000!important}html[data-ts-theme=light] body #tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav#tdk-topnav :is(img,video,canvas,picture,[style*=background-image]){filter:none!important}
html[data-ts-theme=light] body #tdk-topnav :is(img,video,canvas,picture,[style*=background-image]){filter:invert(1) hue-rotate(180deg)!important}
html[data-ts-theme=dark]{color-scheme:dark;--ts-page:#171d20;--ts-panel:#23302f;--ts-text:#edf6f1;--ts-border:#51655d}
html[data-ts-theme][data-ts-theme] body{background-color:var(--ts-page)!important;color:var(--ts-text)!important}
html[data-ts-theme] body :is(#divServisForm,#tdk-stock,#tk-ops,.swal2-popup,.sweet-alert,.modal-content,[role=alertdialog],.rwWindowContent,#pwGenel,#pwDosyalar,#pwMalzemeler){background:var(--ts-panel)!important;color:var(--ts-text)!important;border-color:var(--ts-border)!important}
html[data-ts-theme] body :is(.swal2-popup,.sweet-alert,.modal-content,[role=alertdialog],.rwWindowContent) :is(p,h1,h2,h3,.swal2-html-container){color:var(--ts-text)!important}
html[data-ts-theme=light] body #list .card{background:#fff!important;color:#18362c!important}
html[data-ts-theme=light] body #list .card.cmp{background:#fff!important;color:#17332b!important;border:1px solid #dbe5e1!important;box-shadow:0 1px 6px #0001!important}
html[data-ts-theme=light] body #list .card.cmp :is(.isy,.job-details,.cmp-name,span,b){color:#17332b!important;-webkit-text-fill-color:#17332b!important}html[data-ts-theme=light] body #list .card.cmp .tk-open-date{color:#4d6a61!important;-webkit-text-fill-color:#4d6a61!important}html[data-ts-theme=light] body #list .card.cmp .sla :is(.slar,b){background:#e3f6ef!important;color:#0f7a55!important;-webkit-text-fill-color:#0f7a55!important}html[data-ts-theme=light] body #list .card.cmp .sla{background:#e3f6ef!important;border-radius:999px!important}html[data-ts-theme=light] body #list .card.cmp :is(.bn,.tb) *{color:inherit!important;-webkit-text-fill-color:inherit!important}
html[data-ts-theme=light] body #list#list .card .lastbtn :is(small,b){color:#fff!important;-webkit-text-fill-color:#fff!important}
html[data-ts-theme=light] body #dueAlerts#dueAlerts button{background:#fdf3e1!important;background-image:none!important;color:#5c3b06!important;border-color:#e9c98f!important;box-shadow:none!important} html[data-ts-theme=light] body #dueAlerts#dueAlerts button :is(i,small,b,span){color:inherit!important;-webkit-text-fill-color:currentColor!important} html[data-ts-theme=light] body #dueAlerts#dueAlerts button[data-urgent="1"]{background:#fde5e3!important;color:#7a1a12!important;border-color:#f0b4ad!important}
html[data-ts-theme=light] body #cats#cats>button:not(.on){background:#eef5f2!important;background-image:none!important;border:1px solid #c6dbd2!important;color:#17332b!important;box-shadow:none!important} html[data-ts-theme=light] body #cats#cats>button:not(.on) *{color:inherit!important} html[data-ts-theme=light] body #cats#cats>button.on{background:#2f7d61!important;color:#fff!important;border-color:#2f7d61!important} html[data-ts-theme=light] body #cats#cats>button.on *{color:#fff!important} html[data-ts-theme=light] body #newb#newb .newb{background:#e3f1fb!important;color:#0f3f5f!important;border:1px solid #b6d6ec!important} html[data-ts-theme=light] body #jobAlerts#jobAlerts>button[data-watch=branch]{background:#fbeedd!important;color:#6b3d08!important;border:1px solid #ebcfa8!important} html[data-ts-theme=light] body #jobAlerts#jobAlerts>button[data-watch=install]{background:#eeeafc!important;color:#3d2f7a!important;border:1px solid #d3cbf1!important} html[data-ts-theme=light] body #jobAlerts#jobAlerts>button:not([data-watch=branch]):not([data-watch=install]){background:#e3f4ec!important;color:#14503a!important;border:1px solid #bfe0d0!important} html[data-ts-theme=light] body :is(#newb .newb,#jobAlerts>button) b{color:inherit!important;-webkit-text-fill-color:currentColor!important}
}`;
  (document.head||root).append(style);
  let theme='light';
  // Saate göre tema: 16:30–07:00 koyu, 07:00–16:30 açık. Elle seçim bir sonraki geçişe kadar geçerli.
  const slotKey='teknoser-theme-slot';
  function slot(){
    const d=new Date(),m=d.getHours()*60+d.getMinutes(),dark=m>=990||m<420;
    if(m<420)d.setDate(d.getDate()-1);
    return {id:d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()+(dark?'-d':'-l'),theme:dark?'dark':'light'};
  }
  function read(){
    if(job)return 'light';
    try{
      const s=slot();
      if(localStorage.getItem(slotKey)!==s.id){localStorage.setItem(slotKey,s.id);localStorage.setItem(key,s.theme);}
      return localStorage.getItem(key)==='dark'?'dark':'light';
    }catch{return 'light';}
  }
  function apply(){
    theme=read();root.dataset.tsTheme=theme;root.dataset.theme=theme;
  }
  // Ortak menü (tsMenu) seçimi buradan okur ve değiştirir; iş emri ekranı açık renkli kalsa da seçim korunur.
  if(window.top===window)window.__tsTheme={
    get(){read();try{return localStorage.getItem(key)==='dark'?'dark':'light';}catch{return theme;}},
    toggle(){try{const next=this.get()==='dark'?'light':'dark';localStorage.setItem(slotKey,slot().id);localStorage.setItem(key,next);}catch{return;}apply();}
  };
  apply();window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply();});
  setInterval(()=>{if(read()!==theme)apply();},30000);
  // Okunabilirlik koruması (açık tema, tüm sayfalar ve aynı kökenli iframe'ler):
  // yazı rengi zeminle yetersiz kontrastta ise zemine göre koyu ya da açık yapılır.
  // filter:invert alanları görsel renge çevrilerek hesaplanır. Koyu temada işaretler geri alınır.
  (function tsReadable(){
    const DARK=[23,51,43],LIGHT=[244,250,247],seen=new WeakSet();
    // Aynı renk metni sayfada yüzlerce kez geçer; bir kez çözülür (dönen dizi değiştirilmez).
    const parsed=new Map();
    const rgb=s=>{
      if(!s)return null;
      let c=parsed.get(s);if(c!==undefined)return c;
      const m=/rgba?\(([^)]+)\)/.exec(s);
      if(!m)c=null;else{const p=m[1].split(/[\s,/]+/).filter(Boolean).map(Number);c=[p[0],p[1],p[2],p.length>3?p[3]:1];}
      if(parsed.size>600)parsed.clear();
      parsed.set(s,c);return c;
    };
    const lum=c=>{const f=v=>(v/=255)<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]);};
    const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
    const mix=(a,b,t)=>[0,1,2].map(i=>a[i]*t+b[i]*(1-t));
    // Bu projede ters çevirme hep invert(1)+hue-rotate(180deg) çiftidir; dönüşüm kendi tersidir.
    const inv=c=>{const r=255-c[0],g=255-c[1],b=255-c[2],k=v=>Math.max(0,Math.min(255,v));return [k(-.574*r+1.43*g+.144*b),k(.426*r+.43*g+.144*b),k(.426*r+1.43*g-.856*b),c[3]];};
    const css=c=>'rgb('+c.map(Math.round).slice(0,3).join(',')+')';
    const SKIP=/^(SCRIPT|STYLE|NOSCRIPT|IMG|SVG|CANVAS|VIDEO|IFRAME|OPTION|BR|HR|PICTURE|TEMPLATE)$/i;
    const NOFIELD=/^(checkbox|radio|range|color|file|hidden|image)$/i;
    function info(el,w,memo){
      let r=memo.get(el);if(r)return r;
      const p=el.parentElement?info(el.parentElement,w,memo):{bg:[255,255,255],inv:false,op:1};
      const cs=w.getComputedStyle(el),flt=cs.filter,f=flt!=='none'&&/invert\(\s*(1|100%|0?\.[5-9]\d*|[5-9]\d%)?\s*\)/.test(flt);
      const iv=p.inv!==f,img=cs.backgroundImage||'',g=/gradient/.test(img)&&rgb(img),own=g||rgb(cs.backgroundColor);
      let bg=p.bg;
      if(img!=='none'&&!g)bg=null;
      else if(own&&own[3]>0){const v=iv?inv(own):own;bg=own[3]>=.9?v:(p.bg?mix(v,p.bg,own[3]):null);}
      r={bg,inv:iv,op:p.op*(+cs.opacity||0),cs};memo.set(el,r);return r;
    }
    function hasText(el){for(const n of el.childNodes)if(n.nodeType===3&&n.nodeValue.trim())return true;return false;}
    function undo(el){
      for(const [k,p] of [['tsRdC','color'],['tsRdF','-webkit-text-fill-color']]){
        const o=el.dataset[k]||'';const i=o.indexOf('|');
        if(i>0)el.style.setProperty(p,o.slice(i+1),o.slice(0,i)==='!'?'important':'');else el.style.removeProperty(p);
        delete el.dataset[k];
      }
      delete el.dataset.tsRd;
    }
    // Açık tema: koyu, nötr (renksiz) zeminler açık tona çevrilir (kart, kutu, sayfa zemini).
    // Renkli düğmeler, sabit konumlu çubuklar/düğmeler ve ters çevrilmiş alanlar olduğu gibi kalır.
    const LP=[['background-color','tsLpB'],['background-image','tsLpI'],['border-color','tsLpD']];
    function lpUndo(el){
      for(const [p,k] of LP){const o=el.dataset[k];if(o===undefined)continue;const i=o.indexOf('|');
        if(i>0&&o.slice(i+1))el.style.setProperty(p,o.slice(i+1),o.slice(0,i)==='!'?'important':'');else el.style.removeProperty(p);delete el.dataset[k];}
      delete el.dataset.tsLp;
    }
    function lpSet(el,p,k,v){
      if(el.dataset[k]===undefined)el.dataset[k]=(el.style.getPropertyPriority(p)==='important'?'!|':'|')+el.style.getPropertyValue(p);
      el.style.setProperty(p,v,'important');el.dataset.tsLp='1';
    }
    const darkNeutral=c=>c&&c[3]>=.45&&Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2])<48&&lum(c)<.1;
    const lightOf=(c,field)=>{if(field)return 'rgb(255,255,255)';const g=(c[0]+c[1]+c[2])/3,v=Math.min(255,Math.round(234+g*.45));return 'rgb('+(v-3)+','+v+','+(v-2)+')';};
    // Yalnız ekranda olan parçalar gezilir. Kapalı sekme ve pencereler burada bekler, açıldıkları anda taranır.
    const closed=new Set();
    const walker=(doc,w,part)=>doc.createTreeWalker(part,1,{acceptNode(el){
      if(SKIP.test(el.tagName))return 2;
      if(w.getComputedStyle(el).display==='none'){closed.add(el);return 2;}
      return 1;
    }});
    function shown(doc,w,part){
      const out=[];
      if(part!==doc.body&&!part.getClientRects().length&&w.getComputedStyle(part).display!=='contents'){closed.add(part);return out;}
      out.push(part);
      const tw=walker(doc,w,part);
      while(tw.nextNode())out.push(tw.currentNode);
      return out;
    }
    // Önce hepsi ölçülür, sonra yazılır: her yazmadan sonra stilin yeniden hesaplanması açılışı yavaşlatıyordu.
    function lightPaint(doc,w,part,list){
      const memo=new Map(),jobs=[];
      const skipUp=el=>{if(!el||el===doc.documentElement)return false;let r=memo.get(el);if(r!==undefined)return r;const cs=w.getComputedStyle(el);
        r=(cs.position==='fixed'&&!(el.offsetWidth>=w.innerWidth*.9&&el.offsetHeight>=w.innerHeight*.8))||/invert\(/.test(cs.filter)||el.hasAttribute('data-ts-rd-skip')||skipUp(el.parentElement);memo.set(el,r);return r;};
      for(const el of list[0]===doc.body?[doc.documentElement,...list]:list){
        if(!el.dataset||el.dataset.tsLp)continue;
        const cs=w.getComputedStyle(el);if(cs.display==='none')continue;
        const bg=rgb(cs.backgroundColor),img=cs.backgroundImage||'none',gr=/gradient/.test(img)?rgb(img):null;
        const dbg=darkNeutral(bg),dgr=gr&&darkNeutral(gr);
        const bc=rgb(cs.borderTopColor),dbd=parseFloat(cs.borderTopWidth)>0&&darkNeutral(bc);
        if(!dbg&&!dgr&&!dbd)continue;
        if(skipUp(el))continue;
        if(cs.position==='fixed'&&bg&&bg[3]<.9)continue; // yarı saydam perde
        const field=/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)||el.classList.contains('riTextBox')||el.classList.contains('rcbInput');
        jobs.push([el,dgr?lightOf(gr,field):dbg?lightOf(bg,field):'',dgr,dbd]);
      }
      for(const [el,color,dgr,dbd] of jobs){
        if(dgr)lpSet(el,'background-image','tsLpI','none');
        if(color)lpSet(el,'background-color','tsLpB',color);
        if(dbd)lpSet(el,'border-color','tsLpD','#c9d8d1');
      }
      if(job&&jobs.length&&doc===document)again.add(part);
    }
    // Rengi yavaş geçen ya da perde arkasında duran yazı ilk bakışta doğru ölçülemez: kısa süre sonra bir kez daha bakılır.
    const again=new Set(),faint=new Set();let eyes=0,eyeTimer=0;
    const moving=()=>new Set((document.getAnimations?.()||[]).filter(a=>/^(color|background-color|opacity|-webkit-text-fill-color)$/.test(a.transitionProperty)&&a.playState==='running').map(a=>a.effect?.target));
    const sliding=(el,set)=>{if(set.size)for(let e=el;e;e=e.parentElement)if(set.has(e))return true;return false;};
    const look=()=>{
      eyeTimer=0;
      for(const part of again)if(part.isConnected)dirty.add(part);
      again.clear();
      const memo=new Map(),slide=faint.size?moving():null;
      for(const el of faint){
        if(!el.isConnected){faint.delete(el);continue;}
        const n=info(el,window,memo);
        if(n.cs.visibility==='visible'&&n.op>=.15&&!sliding(el,slide)){faint.delete(el);dirty.add(el);}
      }
      if(dirty.size)kick();
      if(faint.size&&eyes++<12)eyeTimer=setTimeout(look,400);
    };
    const lightNow=()=>root.dataset.tsTheme==='light'&&!(job&&root.hasAttribute('data-job-native'));
    const undoAll=doc=>{for(const e of doc.querySelectorAll('[data-ts-rd]'))undo(e);for(const e of doc.querySelectorAll('[data-ts-lp]'))lpUndo(e);};
    // İç çerçeve bu denetleyicinin kendi kopyasını taşıyorsa (iş listesi) onu yalnız kendisi tarar; aynı kartlar iki kez ölçülmez.
    const hooked=new WeakSet();
    const framesIn=(doc,part)=>{
      const out=[];
      for(const f of part.querySelectorAll('iframe')){
        // Sonradan yüklenen ya da başka sayfaya geçen pencere yüklendiği anda taranır.
        if(!hooked.has(f)){hooked.add(f);f.addEventListener('load',()=>{if(!job)try{const d=f.contentDocument;if(d&&!f.contentWindow.__tsReadable)scan(d);}catch{}});}
        try{const d=f.contentDocument;if(d&&d!==doc&&!f.contentWindow.__tsReadable)out.push(d);}catch{}
      }
      return out;
    };
    function scan(doc,part=doc.body){
      const w=doc.defaultView;if(!w||!doc.body)return;
      watch(doc);
      if(!lightNow())undoAll(doc);
      else check(doc,w,part,shown(doc,w,part));
      for(const d of framesIn(doc,part))scan(d);
    }
    function check(doc,w,part,list){
      try{lightPaint(doc,w,part,list);}catch{}
      const memo=new Map(),jobs=[],slide=job&&doc===document?moving():new Set();
      for(const el of list){
        if(el===doc.body)continue;
        const field=/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
        if(field?NOFIELD.test(el.type||''):!hasText(el))continue;
        if(el.closest('[data-ts-rd-skip]'))continue;
        if(el.disabled||!el.getClientRects().length)continue;
        const n=info(el,w,memo),cs=n.cs;
        if(cs.visibility!=='visible'||n.op<.15||sliding(el,slide)){if(job&&doc===document)faint.add(el);continue;}
        if(!n.bg)continue;
        let fg=rgb(cs.webkitTextFillColor)||rgb(cs.color);
        if(!fg||fg[3]===0)continue;
        if(n.inv)fg=inv(fg);
        const seenFg=mix(fg,n.bg,fg[3]*n.op),size=parseFloat(cs.fontSize)||14;
        const big=size>=18.6||(size>=14&&+cs.fontWeight>=700);
        if(ratio(seenFg,n.bg)>=(big?3:4.5))continue;
        // Rengin tonu korunur: hedef (koyu/açık) yönüne yeterli kontrasta kadar yaklaştırılır.
        const need=big?3:4.5,to=ratio(DARK,n.bg)>=ratio(LIGHT,n.bg)?DARK:LIGHT;
        let want=to;for(let t=.8;t>.05;t-=.1){const c=mix(fg,to,t);if(ratio(mix(c,n.bg,n.op),n.bg)>=need){want=c;break;}}
        jobs.push([el,css(n.inv?inv(want):want)]);
      }
      for(const [el,color] of jobs){
        if(!el.dataset.tsRd){
          el.dataset.tsRdC=el.style.getPropertyPriority('color')==='important'?'!|'+el.style.getPropertyValue('color'):'|'+el.style.getPropertyValue('color');
          el.dataset.tsRdF=el.style.getPropertyPriority('-webkit-text-fill-color')==='important'?'!|'+el.style.getPropertyValue('-webkit-text-fill-color'):'|'+el.style.getPropertyValue('-webkit-text-fill-color');
          el.dataset.tsRd='1';
        }
        el.style.setProperty('color',color,'important');
        el.style.setProperty('-webkit-text-fill-color',color,'important');
      }
    }
    // Tam tarama ekran boştayken küçük dilimlerle yürür; dokunma ve kaydırma arada beklemez (iş emri ekranı dışındaki sayfalar).
    function* pieces(doc){
      const w=doc.defaultView;if(!w||!doc.body)return;
      watch(doc);
      if(!lightNow()){undoAll(doc);return;}
      const tw=walker(doc,w,doc.body);
      let list=[doc.body];
      while(tw.nextNode()){list.push(tw.currentNode);if(list.length>=30){check(doc,w,doc.body,list);list=[];yield;}}
      if(list.length)check(doc,w,doc.body,list);
      yield;
      for(const d of framesIn(doc,doc.body))yield* pieces(d);
    }
    let sweeping=null,sweepTimer=0,sweptAt=0,stale=false,rerun=false;
    const idle=window.requestIdleCallback?f=>window.requestIdleCallback(f,{timeout:500}):f=>setTimeout(f,16);
    function pump(){
      if(!sweeping)return;
      if(document.hidden){sweeping=null;stale=true;return;}
      if(performance.now()-lastScroll<250){setTimeout(pump,260);return;}
      const end=performance.now()+4;
      try{let r;do r=sweeping.next();while(!r.done&&performance.now()<end);if(r.done)sweeping=null;}catch{sweeping=null;}
      if(sweeping)idle(pump);
      else if(rerun){rerun=false;sweep(300);}
    }
    const sweep=ms=>{
      if(sweeping){rerun=true;return;}
      if(sweepTimer)return;
      sweepTimer=setTimeout(()=>{sweepTimer=0;stale=false;sweptAt=performance.now();sweeping=pieces(document);idle(pump);},ms);
    };
    // Kaydırma sırasında ve hemen sonrasında ölçüm yapılmaz (kasma); metin (SLA sayacı) değişimi tetiklemez.
    // Kaydırma sırasında en çok 1 sn ertelenir; iç liste çerçevesinde metin (SLA sayacı) değişimi tetiklemez.
    let timer=0,lastScroll=0,since=0,lastRun=0;
    // Detayda değişen paneli bir kez tara. Saat ve sayaç metni tüm formu taratmasın.
    const dirty=new Set();
    const run=()=>{
      const now=performance.now(),q=now-lastScroll;
      if(q<250&&now-since<1000){timer=setTimeout(run,260-q);return;}
      timer=0;since=0;
      for(const el of closed){if(!el.isConnected)closed.delete(el);else if(el.getClientRects().length){closed.delete(el);dirty.add(el);}}
      const all=[...dirty];dirty.clear();lastRun=now;
      // İç içe parçalardan yalnız en dıştaki taranır; çok parça varsa sayfa bir kez taranır.
      const parts=all.length>60?[]:all.filter(p=>p.isConnected&&!all.some(q=>q!==p&&q.contains(p)));
      try{
        if(all.length&&!parts.length&&all.length<=60)return;
        if(!parts.length||parts.includes(document.body)){sweeping=null;sweptAt=now;stale=false;scan(document);}
        else for(const part of parts)scan(part.ownerDocument,part);
      }catch{}
      if(job&&!eyeTimer&&(again.size||faint.size)){eyes=0;eyeTimer=setTimeout(look,450);}
    };
    const kick=()=>{if(!timer){since=performance.now();timer=setTimeout(run,job?Math.max(0,60-(since-lastRun)):200);}};
    const later=records=>{
      if(job){
        if(Array.isArray(records)){
          for(const m of records){
            const el=m.target;
            if(el.ownerDocument!==document){dirty.add(document.body);break;}
            if(el.closest('#ts-job-opening,#ts-job-update,#tdk-upload-status'))continue;
            // Yalnız eklenen ya da gerçekten değişen parça taranır; aynı değerin yeniden yazılması değişiklik sayılmaz.
            if(m.type==='childList'){for(const n of m.addedNodes)if(n.nodeType===1&&!SKIP.test(n.tagName))dirty.add(n);continue;}
            if(m.oldValue===el.getAttribute(m.attributeName)||m.attributeName==='style'&&!closed.has(el))continue;
            if(el===root||el===document.body){dirty.add(document.body);break;}
            dirty.add(el);
          }
          if(!dirty.size)return;
        }else dirty.add(document.body);
      }else if(Array.isArray(records)){
        // Koyu temada ölçülecek bir şey yoktur; yalnız tema değişince çalışılır.
        const themed=records.some(m=>m.attributeName==='data-ts-theme'&&m.oldValue!==m.target.getAttribute('data-ts-theme'));
        if(themed)dirty.add(document.body);
        else if(!lightNow())return;
        else for(const m of records)changed(m);
        if(!dirty.size)return;
      }else dirty.add(document.body);
      kick();
    };
    // Sayaç gibi zaten yazısı olan öğede yalnız metin değişince renk değişmez; o öğe yeniden ölçülmez.
    const written=new WeakSet();
    const text=el=>{if(!el||el.nodeType!==1||written.has(el)||SKIP.test(el.tagName)||!hasText(el))return;written.add(el);dirty.add(el);};
    function changed(m){
      const el=m.target;
      if(m.type==='characterData')return text(el.parentElement);
      if(m.type==='childList'){
        if(el.tagName==='STYLE')return sweep(300);
        const added=[...m.addedNodes].filter(n=>n.nodeType===1);
        if(added.some(n=>/^(STYLE|LINK|IFRAME)$/.test(n.tagName)||n.querySelector('iframe')))sweep(200);
        const own=added.filter(n=>n.isConnected&&!SKIP.test(n.tagName));
        if(own.length>8)dirty.add(el);else for(const n of own)dirty.add(n);
        if(!added.length&&m.addedNodes.length)text(el);
        else if(own.length)stale=true;
        return;
      }
      if(m.oldValue===el.getAttribute(m.attributeName)||m.attributeName==='style'&&!closed.has(el))return;
      stale=true;
      if(el===el.ownerDocument.documentElement||el===el.ownerDocument.body){if(m.attributeName!=='style')sweep(200);return;}
      dirty.add(el);
    }
    function watch(doc){
      if(seen.has(doc))return;seen.add(doc);
      new MutationObserver(later).observe(doc.documentElement,{childList:true,subtree:true,characterData:!job&&doc===document,attributes:true,attributeOldValue:true,attributeFilter:['class','style','hidden','open','data-ts-theme','data-job-native','aria-expanded','disabled']});
      doc.addEventListener('scroll',()=>{lastScroll=performance.now();},{capture:true,passive:true});
      if(!job)doc.addEventListener('click',()=>{if(lightNow())sweep(400);},true);
      if(!job)doc.addEventListener('input',()=>{lastScroll=performance.now();},{capture:true,passive:true});
      doc.defaultView?.addEventListener('load',later);
    }
    window.__tsReadable=1;
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
    // Gözlemcinin göremediği değişiklikler için arada bir tam tur; hiçbir şey değişmediyse dakikada bir.
    if(!job)setInterval(()=>{if(!document.hidden&&lightNow()&&(stale||performance.now()-sweptAt>60000))sweep(0);},6000);
  })();
}

if(preferredModeOn())installPortalTheme();
// Sitede yakınlaştırma yok: çift dokunma ve iki parmak kapalı (kullanıcı isteği).
if(preferredModeOn())(function tsNoZoom(){
  const spec='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no';
  function fix(){
    if(!document.head)return;
    const tags=document.head.querySelectorAll('meta[name="viewport"]');
    if(!tags.length){const m=document.createElement('meta');m.name='viewport';m.content=spec;document.head.prepend(m);}
    else for(const m of tags)if(!/user-scalable=no/.test(m.content))m.content=spec;
  }
  const st=document.createElement('style');st.textContent='html,body{touch-action:manipulation}';(document.head||document.documentElement).append(st);
  fix();document.addEventListener('DOMContentLoaded',fix,{once:true});window.addEventListener('load',fix,{once:true});
})();
// İş kartı: cihaz satırına kırmızı IP düğmesi. Banka IP/port tablosu kullanıcının listesinden.
// Mobil/sabit: model kataloğu (04 ile aynı) + model adı ipuçları; bulunamazsa ikisi de gösterilir.
// Operatör şifresi koda yazılmaz; marka başına kullanıcı girer, localStorage'da kalır.
const TS_BANK_IP=[
  ['turkiyefinans','Türkiye Finans',{m:'192.168.1.3:7777',s:'77.72.184.61:8888',x:['NII 997']}],
  ['ziraatkatilim|zktl','Ziraat Katılım',{m:'172.17.1.200:7557',s:'185.188.39.26:7777'}],
  ['vakifkatilim|vaktl','Vakıf Katılım',{m:'185.152.21.249:2324',s:'185.188.39.26:7777'}],
  ['garanti|^gar','Garanti BBVA',{m:'10.24.160.151:8351',s:'194.29.211.40:8501'}],
  ['isbank|^is$|^isb','İş Bankası',{m:'10.200.40.75:7000',s:'213.161.144.89:7000',get x(){const d=new Date();return ['Yılın günü '+(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5]}}],
  ['deniz|^dnz|^den','DenizBank',{m:'10.0.2.192:25252',s:'93.94.192.82:33270'}],
  ['yapikredi|^ykb|^yapi','Yapı Kredi',{m:'192.168.202.199:4153',s:'193.254.228.149:4153'}],
  ['akbank|^akb','Akbank',{m:'10.129.0.24:26002',s:'217.169.192.99:26090'}],
  ['seker|^sek','Şekerbank',{m:'10.1.3.16:16000',s:'91.235.105.100:16000',x:['NII 0003']}],
  ['qnb|finansbank|^fns','QNB Finansbank',{m:'10.81.60.154:25252',s:'62.108.64.138:23232'}],
  ['ziraat|^zrt','Ziraat Bankası',{m:'2.71.51.66:25252',s:'195.177.206.34:42007',x:['Firma kodu 11111']}],
  ['enpara|^enp','Enpara',{m:'10.144.58.98:25252',s:'62.108.90.118:23232'}],
  ['halk|^hlb','Halkbank',{m:'192.168.48.247:25252',s:'193.108.213.169:12345',x:['Firma kodu 88889']}],
  ['vakif|^vkf|^vak','VakıfBank',{m:'172.31.40.20:25252',s:'195.142.246.30:23232'}],
  ['^ing','ING',{m:'10.110.105.206:9998',s:'85.158.100.253:9999',x:['NII 0444']}],
  ['kuveyt|^kvt','Kuveyt Türk',{m:'192.168.255.240-241:25252',s:'91.208.199.83:12345',x:['Banka kodu 9999']}],
  ['^teb','TEB',{t:[['Turkcell','172.19.2.11:25252'],['Avea','172.19.2.12:25252'],['Vodafone','172.19.2.15:25252']],x:['Hugin cihazda port 5003']}]
];
const TS_DEV_TYPE={DX4000:'s',DESK3500:'s',DESK2600:'s',DSK2600:'s',DSK3500:'s',DSK:'s',DESK:'s',ICT250:'s',ICT2:'s',V400C:'s',VX520:'s',VX820:'s',MOVE3500:'m',MOVE5000:'m',MOVE:'m',IWL:'m',V240M:'m',T650P:'m',V660P:'m',VX675:'m',VX680:'m',N910:'m',N86:'m',PAXD230:'m',D230:'m',PAXS920:'m',S920:'m',A910:'m',A920:'m',SUNMIP3:'m',T650:'m',V660:'m',A80:'s',VER_675:'m',VER_520:'s'};
function tsIpButtons(doc){
  const win=doc.defaultView;if(!win||doc.__tsIp)return;doc.__tsIp=1;
  const st=doc.createElement('style');
  st.textContent='html body #list#list#list .card .dev button.tk-ip{flex:none!important;width:auto!important;margin:0 0 0 8px!important;padding:0 16px!important;min-height:44px!important;min-width:56px!important;align-self:center!important;border:0!important;border-radius:12px!important;background:#d92d20!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:800 16px system-ui!important;letter-spacing:.05em!important;cursor:pointer;box-shadow:0 2px 6px #d92d2055!important;touch-action:manipulation}'+
    // Model üstte, SN altında tek satır; IP düğmesi ikisinin yanında durur. Uzun model ve SN ortadan bölünmez.
    'html body #list#list#list#list .card .dev:has(>.tk-ip){display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;gap:4px 8px!important;padding-left:10px!important;padding-right:8px!important}'+
    'html body #list#list#list#list .card .dev:has(>.tk-ip) .dn{grid-area:1/1!important;min-width:0!important;overflow-wrap:anywhere!important;font-size:13.5px!important;letter-spacing:-.1px}'+
    'html body #list#list#list#list .card .dev:has(>.tk-ip) .dsn{grid-area:2/1!important;justify-self:start!important;min-width:0!important;max-width:100%!important;overflow-wrap:anywhere!important;white-space:normal!important;text-align:left!important;padding:6px 8px!important;font-size:12px!important;letter-spacing:0!important;border-radius:9px!important}'+
    'html body #list#list#list#list .card .dev:has(>.tk-ip)>button.tk-ip{grid-area:1/2/3/3!important;margin:0!important;padding:0 8px!important;min-width:48px!important;font-size:15px!important}'+
    '#tk-ip-dlg .pw{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0}#tk-ip-dlg .pw b{font:800 16px ui-monospace,monospace;cursor:copy}#tk-ip-dlg .pw button{border:1px solid #3c5a52;background:transparent;color:inherit;border-radius:8px;padding:4px 10px;font:700 12px system-ui;min-height:32px}html[data-ts-theme=light] #tk-ip-dlg .pw button{border-color:#9fcdb6}'+
    '#tk-ip-dlg{margin:7vh auto auto;width:min(360px,92vw);border:1px solid #3c5a52;border-radius:16px;padding:14px;background:#1c2826;color:#eef6f2;font:14px/1.4 system-ui;box-shadow:0 10px 32px #0006}'+
    '#tk-ip-dlg::backdrop{background:rgba(6,13,16,.6)}#tk-ip-dlg h3{margin:0 0 8px;font:800 15px system-ui;color:#9ff0d2}'+
    '#tk-ip-dlg .r{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid #2e413b}#tk-ip-dlg .r small{opacity:.75;font-weight:700}#tk-ip-dlg .r b{font:800 15px ui-monospace,monospace;cursor:copy}'+
    '#tk-ip-dlg .ip b{color:#ffb4ab}#tk-ip-dlg input{width:100%;box-sizing:border-box;margin-top:4px;min-height:40px;border-radius:10px;border:1px solid #3c5a52;background:#121f25;color:inherit;font:700 15px ui-monospace,monospace;padding:6px 10px}'+
    '#tk-ip-dlg .note{font-size:12px;opacity:.7;margin-top:6px}#tk-ip-dlg button.x{margin-top:10px;width:100%;min-height:42px;border:0;border-radius:11px;background:#98e4c5;color:#112b24;font:800 14px system-ui}'+
    'html[data-ts-theme=light] #tk-ip-dlg{background:#f7fffb;color:#17332b;border-color:#9fcdb6;box-shadow:0 10px 32px #1a3a2a33}html[data-ts-theme=light] #tk-ip-dlg::backdrop{background:rgba(20,40,30,.45)}'+
    'html[data-ts-theme=light] #tk-ip-dlg h3{color:#2f7d61}html[data-ts-theme=light] #tk-ip-dlg .r{border-color:#d3e2dc}html[data-ts-theme=light] #tk-ip-dlg .ip b{color:#b3261e}'+
    '#tk-ip-dlg .dv{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:-2px 0 8px;padding:6px 9px;border-radius:9px;background:#ffffff12;font:700 12px/1.3 ui-monospace,Consolas,monospace}#tk-ip-dlg .dv span{opacity:.75;overflow-wrap:anywhere;text-align:right}#tk-ip-dlg .dv b i{font-style:normal;color:#ff7a45}html[data-ts-theme=light] #tk-ip-dlg .dv{background:#0b62490f}html[data-ts-theme=light] #tk-ip-dlg .dv b i{color:#c2410c}html[data-ts-theme=light] #tk-ip-dlg input{background:#fff;border-color:#9fcdb6}html[data-ts-theme=light] #tk-ip-dlg button.x{background:#25785a;color:#fff}';
  doc.head.appendChild(st);
  const fold=s=>String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]/g,'');
  const order=card=>{const k=card.getAttribute('data-k'),all=Object.values(win.tkJobs?.()||{});return all.find(o=>o.no===k)||all.find(o=>{try{return win.tkKey(o)===k}catch{return false}});};
  const bankOf=o=>{const name=(()=>{try{return win.tkBankName(o.mus)}catch{return o.mus}})()||'';const keys=[fold(name),fold(o.mus),fold(String(o.mc||'').split(/[_ -]/).pop())];
    return TS_BANK_IP.find(b=>keys.some(k=>k&&new RegExp(b[0]).test(k)))||null;};
  const devType=o=>{const t=fold([o.mk,o.md,o.mc].join(' ')).toUpperCase();const hit=Object.keys(TS_DEV_TYPE).sort((a,b)=>b.length-a.length).find(k=>t.includes(k));return hit?TS_DEV_TYPE[hit]:'';};
  const brandOf=o=>{const t=fold([o.mk,o.mc,o.md].join(' '));return /verifone|^vf|vx\d|v240|v400|t650|v660/.test(t)?'Verifone':/ingenico|^ing|iwl|ict|move|desk/.test(t)?'Ingenico':/pax/.test(t)?'PAX':/hugin|n910/.test(t)?'Hugin':/nexgo|n86/.test(t)?'Nexgo':/sunmi/.test(t)?'Sunmi':/beko/.test(t)?'Beko':/profilo/.test(t)?'Profilo':(o.mk||'Cihaz');};
  function open(o){
    doc.getElementById('tk-ip-dlg')?.remove();
    const d=doc.createElement('dialog');d.id='tk-ip-dlg';
    const addOne=(label,value,cls)=>{const r=doc.createElement('div');r.className='r'+(cls?' '+cls:'');const s=doc.createElement('small');s.textContent=label;const b=doc.createElement('b');b.textContent=value||'—';b.title='Kopyalamak için dokun';b.onclick=()=>{try{win.navigator.clipboard.writeText(value);b.style.opacity=.5;setTimeout(()=>b.style.opacity='',400)}catch{}};r.append(s,b);d.append(r);};
    // IP:Port bitişik gösterilmez: IP ve Port ayrı satırda, ayrı kopyalanır.
    const add=(label,value,cls)=>{const m=cls==='ip'&&String(value||'').trim().match(/^([\d.]+):(\d+)$/);if(!m)return addOne(label,value,cls);const base=label.replace(/\s*IP:Port$/,'');addOne((base?base+' ':'')+'IP',m[1],cls);addOne('Port',m[2],cls);};
    const bank=bankOf(o),type=devType(o),brand=brandOf(o);
    const h=doc.createElement('h3');h.textContent=bank?bank[1]:(o.mus||'Banka');d.append(h);
    {const sn=String(o.sn||o.rs||'').trim(),md=o.mc||[o.mk,o.md].filter(Boolean).join(' ');if(sn||md){const v=doc.createElement('div');v.className='dv';const b=doc.createElement('b');if(sn){b.append('SN '+sn.slice(0,-3));const i=doc.createElement('i');i.textContent=sn.slice(-3);b.append(i);}const m=doc.createElement('span');m.textContent=md||'';v.append(b,m);d.append(v);}}
    add('Üye işyeri',o.uno);add('Terminal',o.trm);
    if(!bank){const n=doc.createElement('div');n.className='note';n.textContent='Bu banka için IP bilgisi yok.';d.append(n);}
    else if(bank[2].t)bank[2].t.forEach(([op,ip])=>add(op,ip,'ip'));
    else{if(type!=='s')add(type?'Mobil IP:Port':'Mobil',bank[2].m,'ip');if(type!=='m')add(type?'Sabit IP:Port':'Sabit',bank[2].s,'ip');}
    (bank?.[2].x||[]).forEach(x=>{const i=x.lastIndexOf(' ');add(x.slice(0,i),x.slice(i+1));});
    if(!type&&bank&&!bank[2].t){const n=doc.createElement('div');n.className='note';n.textContent='Cihaz tipi modelden çıkarılamadı; ikisi de gösterildi.';d.append(n);}
    const x=doc.createElement('button');x.type='button';x.className='x';x.textContent='Kapat';x.onclick=()=>d.close();d.append(x);
    d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>d.remove());
    doc.body.append(d);d.showModal();try{if(d.contains(doc.activeElement))doc.activeElement.blur();}catch{}
  }
  function scan(){
    doc.querySelectorAll('.card .dev').forEach(dev=>{
      if(dev.querySelector('.tk-ip'))return;const card=dev.closest('.card');if(!card||card.classList.contains('cmp'))return;
      const b=doc.createElement('button');b.type='button';b.className='tk-ip';b.textContent='IP';b.setAttribute('aria-label','Banka IP bilgileri');
      b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const o0=order(card);if(!o0)return;
        // Kartta görünen Üye/Terminal no kayıtta yoksa karttan alınır (kart başka kaynaktan tamamlanmış olabilir).
        const ref=re=>{const x=[...card.querySelectorAll('.job-refs [data-c]')].find(n=>re.test(n.querySelector('small')?.textContent||''));return x?x.getAttribute('data-c'):'';};
        open(Object.assign({},o0,{uno:o0.uno||ref(/^\s*ÜYE/i),trm:o0.trm||ref(/^\s*TRM/i)}));});
      dev.append(b);
    });
  }
  let q=0;scan();new win.MutationObserver(()=>{if(q)return;q=1;win.requestAnimationFrame(()=>{q=0;scan();});}).observe(doc.body,{childList:true,subtree:true});
}
// Keep native handlers, keyboard focus, validation, and every choice intact.
let assignmentHint=0;const acknowledgedNotices=new WeakSet(),emptyCandidates=new WeakSet(),emptyReady=new WeakSet();
(function tsNoticeTheme(){
  const root=document.documentElement;
  function update(){
    let active=preferredModeOn();
    try{
      const order=sessionStorage.getItem('tdk_order_mode_559:'+location.pathname+location.search);
      if(order&&/isemridetaypos/i.test(location.pathname))active=order==='on';
    }catch{}
    if(document.getElementById('tk-ops'))active=root.classList.contains('tk-ops');
    const stock=document.getElementById('tdk-stock');
    if(stock)active=!stock.hidden;
    root.toggleAttribute('data-ts-notices',active);
  }
  update();
  window.addEventListener(modeEvent,update);
  window.addEventListener('pageshow',update);
  for(const name of ['DOMContentLoaded','tk-stock-ready','tk-ops-ready','tk-stock-view'])document.addEventListener(name,()=>queueMicrotask(update));
  new MutationObserver(update).observe(root,{attributes:true,attributeFilter:['class']});
  // Pencerenin içinde ne olduğu ":has(…)" ile değil işaretle bilinir: o seçici sayfadaki her değişiklikte bütün ekranı
  // yeniden hesaplatıyordu. Gözlemci çizimden önce çalışır, pencere eski görünümüyle parlamaz.
  const flag=(el,name,value)=>{if(el.getAttribute(name)!==value)value===null?el.removeAttribute(name):el.setAttribute(name,value);};
  const mark=()=>{for(const el of document.querySelectorAll('.tdk-uyari,.tdk-info-panel,.sweet-alert,.swal2-popup,.swal-modal,.jconfirm-box,.ui-dialog,.modal .modal-content,.rwDialogPopup,[role=dialog],[role=alertdialog],dialog')){
    flag(el,'data-ts-nf',el.querySelector('input[type=password],textarea,select,input[type=text]')?'':null);
    flag(el,'data-ts-nt',[el.querySelector('.ui-dialog-buttonpane')&&'u',el.querySelector('.modal-title,.swal-title,.ui-dialog-title,[role=heading]')&&'h',el.querySelector('button')&&'b'].filter(Boolean).join(' ')||null);
  }};
  mark();new MutationObserver(records=>{if(records.some(m=>m.type==='attributes'||m.addedNodes.length||m.removedNodes.length))mark();}).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['role','open']});
  const style=document.createElement('style');
  const panel='html[data-ts-notices] body :is(#ts-notice-specificity,.tdk-uyari,.tdk-info-panel,.sweet-alert,.swal2-popup,.swal-modal,.jconfirm-box,.ui-dialog[data-ts-nt~=u],.modal.show .modal-content,.modal.in .modal-content,.rwDialogPopup,[role=dialog][data-ts-nt~=h],[role=alertdialog],dialog[open][data-ts-nt~=b]):not([data-ts-nf],x-y[x])';const lp=panel.replace('html[data-ts-notices]','html[data-ts-notices][data-ts-theme=light]');
  style.textContent=`@media screen {
   ${panel}{
     box-sizing:border-box!important;max-width:calc(100vw - 24px)!important;max-height:86vh!important;max-height:86dvh!important;overflow:auto!important;
     background:#1d292b!important;border:1px solid #465f5a!important;border-radius:17px!important;
     box-shadow:0 12px 30px #0005!important;color:#f2f8f6!important;font:500 15px/1.5 system-ui!important;overflow-wrap:anywhere!important
   }
   ${panel}:is(.sweet-alert,.swal-modal,.swal2-popup,.tdk-uyari){padding:19px 16px 15px!important}
   ${panel}.sweet-alert{left:50%!important;top:50%!important;margin:0!important;transform:translate(-50%,-50%)!important;width:min(390px,92vw)!important}
   ${panel} :is(.modal-body,.modal-footer,.modal-header,.swal2-content,.swal2-html-container,.swal-text,.jconfirm-content,.ui-dialog-content,.rwAlertMessage,p,font,.swal-footer){
     background:transparent!important;color:#eff6f4!important;-webkit-text-fill-color:currentColor!important;opacity:1!important;font:500 15px/1.5 system-ui!important;white-space:normal!important;overflow-wrap:anywhere!important
   }
   ${panel} :is(h1,h2,h3,h4,.modal-title,.swal-title,.swal2-title,.tdk-ut,.rwTitle,.ui-dialog-title,.jconfirm-title){
     box-sizing:border-box!important;background:transparent!important;color:#a1ecd1!important;-webkit-text-fill-color:currentColor!important;
     font:800 17px/1.35 system-ui!important;letter-spacing:.2px!important;padding:3px 34px!important;margin:0 0 10px!important;white-space:normal!important;text-align:center!important
   }
   ${panel} :is(button,input[type=button],input[type=submit],.rwPopupButton):not(.close,.btn-close,.tdk-ux,.swal2-close,.ui-dialog-titlebar-close,.tdk-info-toggle,[aria-label=Close]){
     background:#99e4c5!important;color:#102f26!important;-webkit-text-fill-color:currentColor!important;border:1px solid #85caae!important;box-shadow:none!important;
     min-height:44px!important;min-width:88px!important;border-radius:11px!important;font:750 15px system-ui!important;max-width:100%!important
   }
   ${panel} :is(button,input):is(.cancel,.swal2-cancel,.swal-button--cancel,.btn-secondary,[value=Hayır],[value=İptal]){background:#35434c!important;color:white!important;border-color:#53636a!important}
   ${panel} :is(button,input):is(.swal2-deny,.btn-danger,.swal-button--danger){background:#9b4139!important;color:white!important}
   ${panel} :is(.tdk-ux,.swal2-close,.close,.btn-close){position:absolute!important;inset:7px 7px auto auto!important;min-width:0!important;width:34px!important;min-height:34px!important;height:34px!important;background:#314144!important;border:0!important;border-radius:9px!important;color:white!important;font:600 18px system-ui!important;padding:0!important;margin:0!important}
   ${panel} .tdk-ux:has(+.close),${panel}:has(.swal2-close:not([hidden],[style*="display: none"]),.modal-header .close) .tdk-ux{display:none!important}
   html[data-ts-notices] body :is(.alert-danger,.alert-warning,.alert-success,.alert-info,.validation-summary-errors,.toast.show):not(:empty){
     background:#202e32!important;color:#f4faf9!important;border:1px solid #48605f!important;border-left:4px solid #8dddbc!important;border-radius:11px!important;padding:10px 12px!important;white-space:normal!important;overflow-wrap:anywhere!important;font:550 14px/1.45 system-ui!important
   }
   html[data-ts-notices] body :is(.alert-danger,.validation-summary-errors):not(:empty){border-left-color:#ff9485!important}
   html[data-ts-notices] body .alert-warning:not(:empty){border-left-color:#ffc47a!important}
   html[data-ts-notices] body #tdk-eirs{bottom:calc(70px + env(safe-area-inset-bottom))!important;max-width:540px;margin:auto;z-index:2147483645!important}
   html[data-ts-notices] body #tdk-eirs a{font:800 14px/1.25 system-ui!important;background:#ffad63!important;color:#311e0c!important;border:0!important;box-shadow:0 4px 15px #0004!important;padding:5px 8px!important;text-align:center;flex-wrap:wrap;min-width:0}
   html[data-ts-notices] body #tdk-eirs button{background:#29383c!important;border:1px solid #506765!important;box-shadow:none!important}
   html:not([data-ts-notices]) #tdk-eirs{display:none!important}
  }`;
  (document.head||root).append(style);
  style.textContent+=`@media screen{
html[data-ts-notices] [data-ts-silent-info]{opacity:0!important;pointer-events:none!important}
${lp}{background:#f7fffb!important;border:1px solid #9fcdb6!important;box-shadow:0 14px 34px #1a3a2a2e!important;color:#17332b!important}
${lp} :is(.modal-body,.modal-footer,.modal-header,.swal2-content,.swal2-html-container,.swal-text,.jconfirm-content,.ui-dialog-content,.rwAlertMessage,p,font,.swal-footer){color:#26473c!important}
${lp} :is(h1,h2,h3,h4,.modal-title,.swal-title,.swal2-title,.tdk-ut,.rwTitle,.ui-dialog-title,.jconfirm-title){color:#1f6b50!important}
${lp} :is(button,input[type=button],input[type=submit],.rwPopupButton):not(.close,.btn-close,.tdk-ux,.swal2-close,.ui-dialog-titlebar-close,.tdk-info-toggle,[aria-label=Close]){background:#25785a!important;color:#fff!important;border:1px solid #25785a!important;box-shadow:0 2px 6px #1a3a2a26!important}
${lp} :is(button,input):is(.cancel,.swal2-cancel,.swal-button--cancel,.btn-secondary,[value=Hayır],[value=İptal],[data-ts-answer=hayir],[data-ts-answer=iptal],[data-ts-answer=vazgec]){background:#fff!important;color:#17332b!important;border:1px solid #b9d3c7!important;box-shadow:none!important}
${lp} :is(button,input):is(.swal2-deny,.btn-danger,.swal-button--danger){background:#c0392b!important;color:#fff!important;border-color:#c0392b!important}
${lp} :is(.tdk-ux,.swal2-close,.close,.btn-close){background:#e3efe9!important;color:#17332b!important}
${lp} :is(.swal2-icon){border-color:#9fcdb6!important}
html[data-ts-notices][data-ts-theme=light] body :is(.swal2-container.swal2-backdrop-show,.swal2-container.swal2-center,.sweet-overlay,.modal-backdrop,.swal-overlay){background:rgba(20,40,30,.14)!important}
html[data-ts-notices][data-ts-theme=light][data-ts-dialog-cover] body{background:#edf3f0!important}
html[data-ts-notices][data-ts-theme=light] body :is(.alert-danger,.alert-warning,.alert-success,.alert-info,.validation-summary-errors,.toast.show):not(:empty){background:#fff!important;color:#17332b!important;border-color:#c9dcd3!important}
${panel} :is(button,input)[data-ts-answer=evet][data-ts-answer],${lp} :is(button,input)[data-ts-answer=evet][data-ts-answer]{background:#16a34a!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;border-radius:999px!important;min-width:120px!important;padding:0 22px!important;box-shadow:0 4px 12px #16a34a40!important;font:800 16px system-ui!important}
${panel} :is(button,input)[data-ts-answer=hayir][data-ts-answer],${lp} :is(button,input)[data-ts-answer=hayir][data-ts-answer]{background:#dc2626!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;border-radius:999px!important;min-width:120px!important;padding:0 22px!important;box-shadow:0 4px 12px #dc262640!important;font:800 16px system-ui!important}
${panel} button[data-ts-answer=evet]::before{content:"✓";margin-right:8px;font-weight:900}
${panel} button[data-ts-answer=hayir]::before{content:"✕";margin-right:8px;font-weight:900}
${panel} :is(.swal2-actions,.sa-button-container,.modal-footer,.swal-footer){display:flex!important;flex-wrap:wrap!important;justify-content:center!important;gap:12px!important}
${panel} [data-ts-service-go]{border-radius:999px!important;padding:0 22px!important;font:800 16px system-ui!important}

    html[data-ts-notices][data-ts-dialog-cover] body{background:#151c22!important}
    html[data-ts-theme=light][data-ts-notices][data-ts-dialog-cover] body{background:#edf3f0!important}
    html[data-ts-notices][data-ts-dialog-cover] body :is(form,.navbar,.page-header,.page-sidebar,.page-content,.rgMasterTable,.page-container){visibility:hidden!important}
    html[data-ts-notices][data-ts-dialog-cover] body :is(.tdk-uyari,.sweet-alert,.swal-modal,.swal2-popup,.modal.show,.modal.in,.ui-dialog,.jconfirm-box,.rwWindowContent,[role=alertdialog],dialog[open],[data-ts-current-alert],#tdk-kart-btn,#tk-progress){visibility:visible!important}
    html[data-ts-notices][data-ts-dialog-cover] body [data-ts-current-alert] form{visibility:visible!important}
    html[data-ts-notices][data-ts-dialog-cover] body :is(#tdk-box,#tdk-topnav,#tk-progress),html[data-ts-dialog-cover] #ts-entry{display:none!important}
  }`;
  
  let last=null,holdUntil=0;
  function check(){
    const dialog=root.hasAttribute('data-ts-notices')&&Array.from(document.querySelectorAll('.tdk-uyari,.sweet-alert,.swal-modal,.swal2-popup,.modal.show .modal-content,.modal.in .modal-content,.ui-dialog,.jconfirm-box,.rwWindowContent,[role=alertdialog],dialog[open]')).find(n=>n.getClientRects().length&&n.getAttribute('aria-hidden')!=='true'&&n.textContent.trim()&&!n.closest('#tdk-box,#tk-progress,#ts-entry'));
    if(dialog && (listPage || homePage) && modeOn() && !signedOut() && acceptAssignment(dialog)){root.removeAttribute('data-ts-dialog-cover');return;}
    if(dialog&&/isemridetaypos/i.test(location.pathname)&&acceptAssignment(dialog)&&!dialog.isConnected)return;
    if(dialog&&!last){
      const actions=Array.from(dialog.querySelectorAll('button:not(.tdk-ux,.swal2-close,.close,.btn-close),[type=button]:not(button),[type=submit]:not(button)')).filter(el=>el.getClientRects().length);
      if(/teknoser\s+uyar/i.test(dialog.textContent)&&actions.length===1&&actions[0].tagName==='BUTTON'&&!actions[0].children.length&&/^ok$/i.test(actions[0].textContent.trim())){
        actions[0].textContent='Kapat';
      }
      const text=dialog.textContent.toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/\s+/g,' ');
      const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
      if(text.includes(today)&&/tarihine ait e\s*[-–]?\s*irsaliye.{0,16}oluşturmadiniz/.test(text)){
        try{sessionStorage.setItem('tdk_eirs',new Date().toDateString());sessionStorage.setItem('ts-ei-notice',String(Date.now()))}catch{}
      }
    }






    if(last!==dialog){last?.removeAttribute?.('data-ts-current-alert');last=dialog||null;if(last)last.setAttribute('data-ts-current-alert','')}
    // Pencere kapanınca liste çizilene kadar (en fazla 4 sn) örtüyü tut; eski site parlamasın.
    if(!dialog&&last===null&&root.hasAttribute('data-ts-dialog-cover')&&(listPage||homePage)&&modeOn()&&!holdUntil){holdUntil=Date.now()+4000;setTimeout(check,4050);}
    const hold=!dialog&&holdUntil>Date.now()&&!document.getElementById('tdk-box');
    if(dialog||!hold)holdUntil=0;
    root.toggleAttribute('data-ts-dialog-cover',(!!dialog||hold)&&(listPage||homePage||/isemridetaypos/i.test(location.pathname))&&!document.querySelector('input[type=password],.error-page'));
  }
  let tsChkF=0;const tsChkQ=()=>{if(!tsChkF)tsChkF=requestAnimationFrame(()=>{tsChkF=0;check()})};
  const watch=new MutationObserver(records=>{
    if(records.some(c=>c.target===root||c.target.closest?.('.tdk-uyari,.sweet-alert,.swal2-popup,.swal-modal,.modal,[role=alertdialog],.ui-dialog,.rwWindowContent')||c.type==='childList'&&[...c.addedNodes,...c.removedNodes].some(n=>n.nodeType===1)))tsChkQ();
  });
  watch.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-ts-notices','class','style','aria-hidden','open','hidden']});
  check();
})();
var detailRoute = /\/popup\/|\/(?:popup)?isemridetaypos(?:bankalar)?\.aspx$|\/[^/]*bankalar[^/]*\.aspx$/i.test(location.pathname);
// Pages with independent layouts provide their own native-view control.
if(!listPage&&!/\/(?:popup)?isemridetaypos(?:bankalar)?\.aspx$/i.test(location.pathname)&&!/^\/teknodesk\/login\.aspx$/i.test(location.pathname)&&!/popupposinfirmation\.aspx$/i.test(location.pathname)){
  function fallbackToggle(){
    if(document.querySelector('#tdk-kart-btn,#tk-ops,#tdk-stock,#tk-mode-fallback,#ts-ops-switch'))return;
    const toggle=makeModeSwitch();toggle.id='tk-mode-fallback';
    const on=preferredModeOn();toggle.__paint(on);toggle.setAttribute('aria-checked',String(on));
    toggle.title=on?'Orijinal görünüm':'TEKNOSER görünümü';
    toggle.onclick=()=>{
      if(window.Sys?.WebForms?.PageRequestManager?.getInstance()?.get_isInAsyncPostBack?.())return;
      if(!confirm('Görünüm değişince sayfa yeniden açılacak. Kaydedilmemiş bilgiler kaybolabilir. Devam edilsin mi?'))return;
      saveMode(!on);location.replace(location.href);
    };
    const paper=document.createElement('style');paper.textContent='@media print{#tk-mode-fallback{display:none!important}}';document.head.append(paper);
    document.body.append(toggle);
  }
  if(document.readyState==='complete')setTimeout(fallbackToggle,0);else window.addEventListener('load',()=>setTimeout(fallbackToggle,0),{once:true});
  if(!preferredModeOn())return;
}
if (!listPage && (serviceFormPath(location.pathname) || detailRoute)) return;
var botStyle=document.createElement('style');
botStyle.textContent=`
:is([id*="teknobot" i],[class*="teknobot" i],[id*="chatbot" i],[class*="chatbot" i],
[id*="tekno-bot" i],[class*="tekno-bot" i],[aria-label*="teknobot" i],[title*="teknobot" i],
img[src*="teknobot" i],img[src*="chatbot" i],img[src*="robot" i],iframe[src*="teknobot" i],iframe[src*="chatbot" i]),
:is(a,button,div[style*="fixed"]):has(>img:is([src*="teknobot" i],[src*="chatbot" i],[src*="robot" i],[alt*="teknobot" i])){display:none!important}`;
(document.head||document.documentElement).appendChild(botStyle);
var loginPage = /^\/teknodesk\/login\.aspx$/i.test(location.pathname);
var homePage = /^(?:\/|\/teknodesk(?:\/(?:default|index|home|main|anasayfa|dashboard)\.aspx|\/?)?)$/i.test(location.pathname);
var planningSettled=false;
var loginKey = 'tdk_manual_pos_once';
function resetIntro(){
  try{localStorage.removeItem('ts-sim-day-v1');}catch(_){}
  try{sessionStorage.removeItem('tk-list-opened');sessionStorage.removeItem('tk-intro-start');}catch(_){}
}
// Native logout links share the same signed-out state as the menu button.
if(!loginPage && (homePage || listPage)){
  document.addEventListener('click',function(e){
    if(!e.isTrusted || !e.target.closest)return;
    var el=e.target.closest('a,button,[role="menuitem"],[onclick],li');
    if(el && /^(logout|oturumu kapat|oturumdan cikis yap|cikis yap|guvenli cikis|cikis)$/.test(authFold(el.textContent||el.value))){
    leaving();

    }
  },true);
}
function takeLogin() {
  try {
    var stamp = Number(sessionStorage.getItem(loginKey));
    sessionStorage.removeItem(loginKey);
    return stamp > 0 && Date.now() >= stamp && Date.now() - stamp < 90000;
  } catch (e) { return false; }
}
// 01 ve 02 bağımsız yüklenir. Geçici pencere ve asıl sayfa aynı göstergeyi kullanır.
function tsBankToks(doc,no){
  var parts=[],own=String(no||'').replace(/^0+/,'');
  doc.querySelectorAll('td,span,label,div').forEach(function(e){if(!e.children.length)parts.push(e.textContent)});
  doc.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=image]),textarea').forEach(function(e){parts.push(e.value||e.getAttribute('value')||'')});
  doc.querySelectorAll('select').forEach(function(e){var o=e.options[e.selectedIndex]||e.querySelector('option[selected]');if(o)parts.push(o.text)});
  var seen={},out=[];
  (parts.join(' ').match(/[A-Za-z0-9]{5,}/g)||[]).forEach(function(t){if(!/\d/.test(t)||t.length>20||seen[t]||t.replace(/^0+/,'')===own)return;seen[t]=1;out.push(t)});
  return out.slice(0,40).join(' ');
}
// Ortak POS işlerinin bankalar sayfasını (Tüm bankaların terminal sayfası) arka planda bir kez okur; aramada diğer bankaların terminal/üye no'su da bulunur.
// Sıralı ve aralıklı; okunan iş bir daha okunmaz. Yalnız okuma (GET), sayfada hiçbir işlem yapılmaz.
function tsBankScan(f){
  var KEY='ts-bank-idx',w=f.contentWindow;if(!w)return;
  var idx={};try{idx=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(_){idx={}}
  var now=Date.now();for(var k in idx)if(!idx[k]||now-idx[k].t>14*864e5)delete idx[k];
  function pub(){var m={};for(var k in idx)if(idx[k].v)m[k]=idx[k].v;try{w.__tsBk=m}catch(_){}}
  pub();
  if(window.__tsBankScanOn)return;window.__tsBankScanOn=1;
  var fails=0,qi=w.__tsSearch||null,ph=qi?qi.placeholder:'';
  function note(t){if(qi)qi.placeholder=t?ph+' · '+t:ph}
  function next(){
    if(!f.isConnected){window.__tsBankScanOn=0;note('');return;}
    var S=w.__tsS,isO=w.__tsIsOrtak;if(!S||!S.orders||typeof isO!=='function'){setTimeout(next,3000);return;}
    var job=null,left=0,tot=0;for(var key in S.orders){var o=S.orders[key];if(!o||!o.no||o.st==='done'||!isO(o))continue;tot++;var e=idx[o.no];if(!e||(!e.v&&Date.now()-e.t>864e5)){left++;if(!job)job=o.no}}
    if(!job){note('');setTimeout(next,30000);return;}
    note('bankalar okunuyor '+(tot-left)+'/'+tot);
    var bn=String(job).replace(/\D/g,'').padStart(12,'0');
    fetch(location.origin+'/TEKNODESK/SAPCONTENT/popup/pages/popupisemridetayposbankalar.aspx?opentype=new&bildirimno='+bn+'&banktip=Y&callbackfunc=Y',{credentials:'same-origin'})
      .then(function(r){if(!r.ok||!/posbankalar/i.test(r.url))throw 0;return r.text()})
      .then(function(h){
        var d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('script,style').forEach(function(x){x.remove()});
        var v=tsBankToks(d,job);idx[job]={t:Date.now(),v:v};fails=v?0:fails+1;
        try{localStorage.setItem(KEY,JSON.stringify(idx))}catch(_){}
        pub();
        try{var q=w.document.getElementById('q');if(q&&q.value)q.dispatchEvent(new w.Event('input',{bubbles:true}))}catch(_){}
      })
      .catch(function(){fails++;idx[job]={t:Date.now(),v:''}})
      .then(function(){if(fails>=3){fails=0;note('');setTimeout(next,300000);return}setTimeout(next,1500)});
  }
  setTimeout(next,2500);
}
function showJobLoading(doc){
  try{(doc.defaultView||window).sessionStorage.setItem('ts-open-t0',String(Date.now()));}catch(_){}
  if(doc.location.href==='about:blank'&&doc.head&&!doc.querySelector('meta[name="viewport"]')){
    const meta=doc.createElement('meta');meta.name='viewport';meta.content='width=device-width, initial-scale=1';doc.head.append(meta);
  }
  const root=doc.documentElement;
  const host=doc.createElement('div');
  host.id='ts-job-opening';
  host.style.cssText='position:fixed!important;inset:0!important;display:grid!important;place-items:center!important;visibility:visible!important;z-index:2147483647!important;overflow:auto!important;background:#edf3f0!important';
  const panel=host.attachShadow({mode:'open'});
  panel.innerHTML=`<style>
    section{box-sizing:border-box;width:94vw;max-width:420px;overflow-wrap:anywhere;font:650 17px/1.4 system-ui;text-align:center;padding:12px 0;color:#17382d}
    strong{display:block;font-size:26px;letter-spacing:1px;margin-bottom:8px}
    progress{display:block;width:260px;max-width:70vw;height:10px;accent-color:#2e956f;margin:14px auto 6px}
    b{display:block;font:700 14px system-ui;opacity:.8}
    button{background:transparent;color:inherit;border:1px solid currentColor;border-radius:10px;padding:10px 16px;font:600 16px system-ui;margin-top:10px}
  </style><section><strong>TEKNOSER</strong><span role="status">İş emri açılıyor…</span>
  <progress max="100" value="0" aria-label="İş emri yükleniyor"></progress><b></b><button hidden type="button">Sayfayı göster</button></section>`;
  const button=panel.querySelector('button');
  // Yüzde: açılış başlangıcından (liste penceresinde başlar, iş emri sayfasında devam eder) geçen süreye göre ilerler, %95'te bekler.
  const win=doc.defaultView||window;let t0=Date.now();
  try{const v=+win.sessionStorage.getItem('ts-open-t0');if(v&&Date.now()-v<30000)t0=v;else win.sessionStorage.setItem('ts-open-t0',String(t0));}catch(_){}
  const bar=panel.querySelector('progress'),pct=panel.querySelector('b');
  const tick=()=>{const p=Math.min(95,Math.round(95*(1-Math.exp(-(Date.now()-t0)/2500))));bar.value=p;pct.textContent='%'+p;};
  tick();const iv=setInterval(tick,120);
  const slow=setTimeout(()=>{button.hidden=false;},8000);
  function close(){
    clearTimeout(slow);clearInterval(iv);
    host.remove();
  }
  button.onclick=close;
  root.append(host);
  return close;
}
function tkStart(doc,caption,percent){
  let layer=doc.getElementById('tk-progress');
  if(!layer){
    layer=doc.createElement('div');layer.id='tk-progress';layer.className='tk-intro';layer.setAttribute('role','status');try{if((doc.defaultView.localStorage.getItem('teknoser-theme')||'light')!=='dark')layer.classList.add('tk-light');}catch(_){layer.classList.add('tk-light');}
    layer.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#14191f;visibility:visible;display:block;color:#f3f6fb;font:14px system-ui;text-align:center';
    // Ölçü bir kez seçilir ve oturum boyunca aynı kalır: giriş boyunca sayfa değişse de kart aynı boyda.
    {let h=0;try{h=+sessionStorage.getItem('tk-intro-h')||0;if(!h){h=window.innerHeight||800;sessionStorage.setItem('tk-intro-h',String(h));}}catch(_){h=window.innerHeight||800;}if(h<=700)layer.classList.add('tk-h700');if(h<=490)layer.classList.add('tk-h490');}
    layer.innerHTML=`<style>
      html[data-tk-starting],html[data-tk-starting] body{overflow-x:hidden!important;overscroll-behavior-x:none!important}
      html[data-tk-starting]{background:#14191f!important}
      html[data-tk-starting] body{isolation:isolate!important}
      html[data-tk-starting] #tdk-kart-btn{visibility:hidden!important}
      #tk-progress,#tk-progress *{box-sizing:border-box!important;min-width:0!important}
      #tk-progress{position:fixed!important;overflow:hidden!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;transform:none!important;direction:ltr}
      #tk-progress[hidden]{display:none!important}
      /* Yatay merkez kaydırma çubuğundan bağımsız (50vw): sayfa değişince kutu sağa sola kaymaz. */
      #tk-progress .tk-center{position:absolute;top:43%;left:50vw;transform:translate(-50%,-50%);width:min(88%,350px);max-height:84%;overflow-y:auto;overflow-x:hidden;overflow-wrap:anywhere}
      #tk-progress .tk-name{font:800 clamp(20px,6vw,27px) system-ui;letter-spacing:4px;color:#f5f6f8}
      #tk-progress .tk-name b{color:#98e6c5}#tk-progress .tk-center{background:#1b252e;border:1px solid #354752;border-radius:20px;padding:18px;box-sizing:border-box;top:50%}#tk-progress .tk-path{background:#30424a}@media(prefers-reduced-motion:reduce){#tk-progress *{animation:none!important;transition:none!important}}
      #tk-progress .tk-sub{color:#9da7b4;font:600 10px system-ui;letter-spacing:3px;margin-top:7px}
      #tk-progress svg{display:block;margin:16px auto 5px;width:min(55%,185px);height:160px}
      #tk-progress .tk-waves{animation:tkPulse 1.45s ease-out infinite;transform-origin:center}
      #tk-progress .tk-scan{animation:tkScan 1.6s ease-in-out infinite alternate}
      #tk-progress .tk-path{height:5px;border-radius:8px;overflow:hidden;background:#313a44;margin:17px auto 12px}
      #tk-progress .tk-path i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#56c9ae,#a2edcc);transition:width .28s ease}
      #tk-progress .tk-path i.busy{animation:tkSweep 1.6s ease-in-out infinite alternate}
      #tk-progress .tk-amount{font:750 36px system-ui;font-variant-numeric:tabular-nums}
      #tk-progress .tk-a{display:block;color:#e1e5ed;font:600 15px system-ui;margin-top:5px}
      #tk-progress .tk-log{font:12px/1.7 monospace;color:#83e2b4;text-align:left;background:#101419;border:1px solid #343c45;padding:8px 12px;border-radius:10px;white-space:pre-line}
      #tk-progress button{margin-top:12px;color:#fff;background:#303a45;border:1px solid #56606c;border-radius:10px;padding:10px}
      @keyframes tkPulse{0%{opacity:0;transform:scale(.82)}35%{opacity:1}100%{opacity:0;transform:scale(1.08)}}
      @keyframes tkScan{to{transform:translateY(35px)}}@keyframes tkSweep{to{transform:translateX(160%)}}
      #tk-progress [hidden]{display:none!important}
      #tk-progress.tk-intro{background:#101c1c!important}
      #tk-progress.tk-intro .tk-path i{background:linear-gradient(90deg,#32997c,#a8f3d5)!important}
      #tk-progress.tk-intro .tk-name b{color:#a8f3d5!important}
      #tk-progress.tk-intro .tk-device{animation:tkPosFloat 1.35s ease-in-out infinite}
      #tk-progress.tk-intro .tk-center{width:min(94%,440px);max-height:97%;padding:28px min(5vw,22px);border-radius:22px;background:#15181d;color:#f4f5f7;text-align:center}
      #tk-progress.tk-intro .tk-name{font:850 clamp(19px,7vw,27px)/1.2 system-ui;letter-spacing:3px;color:#f4f5f7}
      #tk-progress.tk-intro .tk-name b{font:inherit;color:#ff963f}
      #tk-progress.tk-intro .tk-sub{font:400 clamp(9px,3vw,11px)/1.3 system-ui;letter-spacing:clamp(1.5px,.75vw,3px);color:#9ca3af;margin-top:9px}
      #tk-progress.tk-intro svg{width:240px;max-width:100%;height:auto;max-height:190px;margin:15px auto 0}
      #tk-progress .tk-device{animation:tkPosFloat 2s ease-in-out infinite}
      #tk-progress .tk-wave{animation:tkPosPulse 1.5s infinite}
      #tk-progress .tk-beam{animation:tkPosScan 1.8s infinite}
      @keyframes tkPosFloat{50%{transform:translateY(-7px)}}
      @keyframes tkPosPulse{50%{opacity:.25}}
      @keyframes tkPosScan{50%{transform:translateY(32px)}}
      #tk-progress.tk-intro .tk-amount{font:750 54px/1.2 system-ui;font-variant-numeric:tabular-nums}
      #tk-progress.tk-intro .tk-a{font:400 17px/1.3 system-ui;color:#dce0e7;margin:8px 0 24px}
      #tk-progress.tk-intro .tk-path{background:#30343b;height:8px;border-radius:10px;margin:0}
      #tk-progress.tk-intro .tk-path i{background:linear-gradient(90deg,#f77b25,#ffc473);border-radius:10px;transition:width .1s linear}
      #tk-progress.tk-intro .tk-log{display:flex;flex-direction:column;justify-content:flex-end;gap:9px;height:130px;overflow:hidden;background:#10141a;border:1px solid #333b46;border-radius:13px;margin:25px 0 18px;padding:14px;text-align:left;font:12px/1.3 monospace;color:#adb6c3}
      #tk-progress .tk-log div{animation:tkPosLine .25s ease-out}
      @keyframes tkPosLine{from{opacity:.25;transform:translateY(7px)}}
      #tk-progress .tk-log div:last-child{color:#62d9ad}
      #tk-progress .tk-auto{text-align:left;font:400 10px system-ui;color:#9ca6b5}
      #tk-progress .tk-auto span{color:#48c991}
      /* Boyut, açılışta bir kez ekran yüksekliğine göre seçilir (adres çubuğu açılıp kapanınca kart oynamaz). */
      @media all{
        #tk-progress.tk-h700.tk-intro .tk-center{padding-block:16px}
        #tk-progress.tk-h700.tk-intro svg{margin-top:6px;max-height:160px}
        #tk-progress.tk-h700.tk-intro .tk-amount{font-size:44px}
        #tk-progress.tk-h700.tk-intro .tk-a{margin:5px 0 14px}
        #tk-progress.tk-h700.tk-intro .tk-log{height:98px;margin:14px 0 12px;padding:10px;gap:6px}
      }
      @media all{
        #tk-progress.tk-h490.tk-intro .tk-center{padding-block:8px}
        #tk-progress.tk-h490.tk-intro .tk-log{height:64px;margin:8px 0;padding:5px;gap:2px}
        #tk-progress.tk-h490.tk-intro .tk-amount{font-size:28px}
        #tk-progress.tk-h490.tk-intro .tk-a{font-size:14px;margin:2px 0 6px}
        #tk-progress.tk-h490.tk-intro .tk-sub{margin-top:2px}
        #tk-progress.tk-h490.tk-intro svg{max-height:105px}
      }
      #tk-progress.tk-light{background:#edf3f0!important;color:#17332b!important}
      html[data-tk-starting]:has(#tk-progress.tk-light){background:#edf3f0!important}
      #tk-progress.tk-light .tk-center{background:#fff!important;border-color:#d3e2dc!important;box-shadow:0 10px 30px #0f3a2a1a}
      #tk-progress.tk-light .tk-name{color:#17332b!important}#tk-progress.tk-light .tk-name b{color:#0f8a5f!important}
      #tk-progress.tk-light .tk-sub{color:#5d7a70!important}
      #tk-progress.tk-light :is(.tk-path){background:#dfe9e5!important}
      #tk-progress.tk-light :is(.tk-a,.tk-amount){color:#17332b!important}
      #tk-progress.tk-light .tk-log{background:#f3f7f5!important;color:#0f6e4c!important;border-color:#dfe9e5!important}
      #tk-progress.tk-light button{background:#e6f0ec!important;color:#17332b!important;border-color:#c9d8d2!important}
      #tk-progress.tk-light ellipse{fill:#cfdcd6}      @media(prefers-reduced-motion:reduce){#tk-progress *{animation:none!important;transition:none!important}}
    </style><div class="tk-center"><div class="tk-name">TEKNO<b>SER</b></div><div class="tk-sub">SAHA OPERASYON MERKEZİ</div>
    <svg viewBox="0 0 260 230" aria-hidden="true">
      <ellipse cx="130" cy="215" rx="76" ry="9" fill="#0d1014"/>
      <g class="tk-wave" stroke="#b77942" fill="none" stroke-width="1.5"><path d="M52 62Q4 96 52 130M65 74Q35 96 65 118M208 62Q256 96 208 130M195 74Q225 96 195 118"/></g>
      <g class="tk-device">
      <rect x="69" y="22" width="122" height="181" rx="21" fill="#303a46" stroke="#687687" stroke-width="2.5"/>
      <rect x="84" y="39" width="92" height="69" rx="7" fill="#111b25"/>
      <path d="M121 56h18M113 64h34M103 72h54" stroke="#62d9ad" stroke-width="4" stroke-linecap="round"/>
      <path class="tk-beam" d="M87 46h86" stroke="#62d9ad" opacity=".4" stroke-width="2"/>
      <g fill="#7c8896"><rect x="89" y="122" width="22" height="11" rx="3"/><rect x="119" y="122" width="22" height="11" rx="3"/><rect x="149" y="122" width="22" height="11" rx="3"/>
      <rect x="89" y="140" width="22" height="11" rx="3"/><rect x="119" y="140" width="22" height="11" rx="3"/><rect x="149" y="140" width="22" height="11" rx="3"/>
      <rect x="89" y="158" width="22" height="11" rx="3"/><rect x="119" y="158" width="22" height="11" rx="3"/><rect x="149" y="158" width="22" height="11" rx="3"/></g>
      <rect x="89" y="177" width="22" height="10" rx="3" fill="#f36a70"/><rect x="119" y="177" width="22" height="10" rx="3" fill="#f8c454"/><rect x="149" y="177" width="22" height="10" rx="3" fill="#48c991"/></g></svg>
    <div class="tk-amount"></div><span class="tk-a"></span><div class="tk-path"><i></i></div><div class="tk-log" hidden></div><div class="tk-auto"><span>●</span> OTOMASYON SİSTEMİ</div><button type="button" hidden>Sayfayı göster</button></div>`;
    {
    const view=doc.defaultView, vv=view.visualViewport;
    function fit(){
      const w=Math.floor(vv?.width||view.innerWidth),h=Math.floor(vv?.height||view.innerHeight);
      if(!w||!h)return;
      const x=Math.max(0,Math.floor(vv?.offsetLeft||0)),y=Math.max(0,Math.floor(vv?.offsetTop||0));
      layer.style.setProperty('left',x+'px','important');
      layer.style.setProperty('top',y+'px','important');
      layer.style.setProperty('width',w+'px','important');
      layer.style.setProperty('height',h+'px','important');
    }
    layer._release=()=>{
      clearInterval(layer._tick);layer._tick=null;
      view.removeEventListener('resize',fit);vv?.removeEventListener('resize',fit);vv?.removeEventListener('scroll',fit);
      doc.documentElement.removeAttribute('data-tk-starting');
    };
    doc.documentElement.setAttribute('data-tk-starting','');
    view.addEventListener('resize',fit);vv?.addEventListener('resize',fit);vv?.addEventListener('scroll',fit);
    fit();
    doc.documentElement.append(layer);

    }
    layer.querySelector('button').onclick=()=>{layer.hidden=true;layer._release?.();};
  }
  layer.hidden=false;
  const get=s=>layer.querySelector(s);
  get('.tk-center').style.top='50%';
  get('.tk-name').hidden=false;get('.tk-sub').hidden=false;
  get('.tk-log').hidden=false;
  clearTimeout(layer._timer);
  layer._timer=setTimeout(()=>{
    if(!layer.isConnected||layer.hidden)return;
    get('.tk-a').textContent='Yanıt gecikti. Sayfayı kontrol edebilirsin.';
    get('button').hidden=false;
    layer._timer=setTimeout(()=>{if(layer._end)layer._end();else{layer.hidden=true;layer._release?.();}},5000);
  },12000);
  return layer;
}
var fromLoginSubmission = takeLogin();
function earlyViewport(){
  // Firefox ilk yerleşimi geniş masaüstü ölçülerinde yapmadan önce mobil genişliği tanımla.
  function apply(){
    if(!document.head)return false;
    if(!document.querySelector('meta[name="viewport"]')){
      const tag=document.createElement('meta');
      tag.name='viewport';tag.content='width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no';
      document.head.prepend(tag);
    }
    return true;
  }
  if(!apply()){
    const waitHead=new MutationObserver(()=>{if(apply())waitHead.disconnect();});
    waitHead.observe(document.documentElement,{childList:true});
  }
}
let startup=null,manualTimer,entryObserver,noticeTimer,done=false,level=-1;

function transitionCover(){
  const cover=document.createElement('div');
  cover.id='ts-transition';
  // Geçiş perdesi temaya uyar: açık temada açık zemin, koyuda koyu (geçişte ters renk parlaması olmasın).
  let coverLight=true;try{coverLight=(document.documentElement.dataset.tsTheme||localStorage.getItem('teknoser-theme')||'light')!=='dark';}catch(_){}
  const coverBg=coverLight?'#edf3f0':'#14191f',coverFg=coverLight?'#2f7d61':'#a0e3c5';
  cover.style.cssText='position:fixed;inset:0;background:'+coverBg+';z-index:2147483647;display:grid;place-items:center;color:'+coverFg+';font:750 15px system-ui;letter-spacing:2px';
  cover.innerHTML='<style>html[data-ts-wait] body{isolation:isolate!important}html[data-ts-wait]{background:'+coverBg+'!important}</style><span>TEKNOSER</span>';
  if(tsTransferRoute()){
    earlyViewport();
    cover.setAttribute('role','status');
    cover.innerHTML+='<style>#ts-transition{align-content:center;gap:11px}#ts-transition i{width:144px;height:3px;background:#314942;overflow:hidden;border-radius:4px}#ts-transition i:before{content:"";display:block;background:#90eac5;height:100%;width:44%;animation:tsTravel .9s ease-in-out infinite alternate}@keyframes tsTravel{to{transform:translateX(127%)}}@media(prefers-reduced-motion:reduce){#ts-transition i:before{animation:none;width:100%}}#ts-transition small{font:500 13px system-ui;letter-spacing:0;color:#cedddc}</style><i></i><small>Sayfa yükleniyor</small>';
  }
  document.documentElement.setAttribute('data-ts-wait','');
  document.documentElement.append(cover);
  cover._release=()=>{document.documentElement.removeAttribute('data-ts-wait');cover.remove()};
  cover._timer=setTimeout(()=>{cover._release();if(cover===startup)dismissEntry()},3200);
  return cover;
}
function tsTransferRoute(){
  return /\/StockAssign\.aspx$/i.test(location.pathname)||(/\/SAPStockReportList\.aspx$/i.test(location.pathname)&&[...new URLSearchParams(location.search)].some(([k,v])=>/^(pagetype|callbackfunc)$/i.test(k)&&/^(stoktransfer|stokturdegistir)$/i.test(v)));
}
function tsTransferOff(){
  try{return tsTransferRoute()&&sessionStorage.getItem('ts-native-view:'+location.pathname.split('/').pop().split('.')[0].toLowerCase())==='1'}catch{return false}
}
if(!tsTransferOff()&&preferredModeOn()&&/^\/TEKNODESK\/SAPCONTENT\/Forms\/(?:Stock(?:Assign|TurDegistir|DeponaCek|Report\w*)|SAPStockReportList)\.aspx$/i.test(location.pathname)){
  const curtain=transitionCover();
  const release=()=>{clearTimeout(curtain._timer);curtain._release();document.removeEventListener('keydown',escape)};
  function escape(e){if(e.key==='Escape')release()}
  document.addEventListener('keydown',escape);
  for(const name of ['tk-stock-ready','tk-ops-ready'])document.addEventListener(name,release,{once:true});
  document.addEventListener('DOMContentLoaded',()=>{if(!document.querySelector('#tdk-stock,#tk-ops'))setTimeout(release,1500)},{once:true});
}
// Kullanıcının açık çıkış tercihi giriş sayfasındaki otomatik denemeden önce okunur.
// F5 / Ctrl+R / Cmd+R: form gönderimiyle yüklenen sayfada Firefox'un "yeniden gönder" penceresi çıkmasın.
// Yenileme, adresi temiz (GET) yükleyerek yapılır; son işlem tekrar gönderilmez. Aynı kökenli iframe'lerde de çalışır.
(function tsCleanReload(){
  const onKey=e=>{
    const k=e.key||'',r=k==='F5'||((e.ctrlKey||e.metaKey)&&!e.altKey&&(k==='r'||k==='R'));
    if(!r||e.defaultPrevented)return;
    e.preventDefault();e.stopPropagation();
    try{location.assign(location.href.split('#')[0]);}catch(_){location.reload();}
  };
  window.addEventListener('keydown',onKey,true);
  const hook=w=>{try{if(w&&!w.__tsCleanReload){w.__tsCleanReload=1;w.addEventListener('keydown',onKey,true);}}catch(_){}};
  const scan=()=>document.querySelectorAll('iframe').forEach(f=>{try{hook(f.contentWindow);f.addEventListener('load',()=>hook(f.contentWindow));}catch(_){}});
  window.addEventListener('load',scan);setTimeout(scan,2000);
  let seen=0;try{new MutationObserver(()=>{const n=document.getElementsByTagName('iframe').length;if(n!==seen){seen=n;scan();}}).observe(document.documentElement,{childList:true,subtree:true});}catch(_){}
})();
// Otomatik giriş anahtarı (localStorage 'ts-auto-login'): giriş/çıkış ve yenilemede değişmez; varsayılan açık.
function tsAutoLoginOn(){try{return localStorage.getItem('ts-auto-login')!=='0';}catch{return true;}}
// Masaüstü Mac Firefox'ta giriş ve POS menüsü aynı görünürlük kuralını kullanır.
function waitForEntryTab(){
  if(!document.hidden)return false;
  const ua=navigator.userAgent;
  return !/Macintosh/.test(ua)||!/Firefox\//.test(ua)||/Mobile|iPad|iPhone|Android/.test(ua)||
    navigator.maxTouchPoints>1||!preferredModeOn()||!tsAutoLoginOn()||signedOut();
}
function signedOut(){
  try{if(localStorage.getItem('ts-signed-out'))return true;}catch{}
  try{return Date.now()-Number(sessionStorage.getItem('tdkLogout'))<120000;}catch{return false;}
}
function manualLogin(){
  try{localStorage.removeItem('ts-signed-out');}catch{}
  try{sessionStorage.removeItem('tdkLogout');}catch{}
}
let stageTimer=null;
function stage(text,action,callback){
  if(!preferredModeOn())return;
  if(action && startup && !startup.hidden)dismissEntry();
  const root=document.documentElement;
  let cover=document.getElementById('ts-entry');
  if(!cover){
    cover=document.createElement('section');cover.id='ts-entry';
    cover.innerHTML='<div><strong>TEKNOSER</strong><p role="status"></p><button type="button" hidden></button></div>';
    root.append(cover);
  }
  const msg=cover.querySelector('p'),btn=cover.querySelector('button');
  if(msg.textContent!==text)msg.textContent=text;
  btn.hidden=!action;btn.onclick=callback||null;
  if(action&&btn.textContent!==action)btn.textContent=action;
}
function releaseStage(){
  clearTimeout(stageTimer);
  document.getElementById('ts-entry')?.remove();
}
function stageBlocked(){
  return Array.from(document.querySelectorAll('input[type=password],.alert-danger:not(:empty),.error-page,.validation-summary-errors:not(:empty),iframe[src*=captcha i]')).some(nativeUsable);
}
function leaving(){
  resetIntro();
  try{sessionStorage.setItem('tdkLogout',String(Date.now()));sessionStorage.removeItem(loginKey);sessionStorage.removeItem('tdkReturn');sessionStorage.removeItem('tdkLast');sessionStorage.removeItem('tdkFresh');}catch{}
  try{localStorage.setItem('ts-signed-out',String(Date.now()));}catch{}
  dismissEntry();stage('Çıkış yapılıyor…');
  clearTimeout(stageTimer);
  stageTimer=setTimeout(()=>stage('Çıkış doğrulanamadı.','Giriş ekranına git',()=>location.assign('/TEKNODESK/Login.aspx')),8500);
}
if(listPage||homePage||loginPage){
  const originalAlert=window.alert;
  window.alert=function(message){
    const info=modeOn()&&!signedOut()&&startupNotice(message);
    if(info){rememberStartupNotice(info);return;}
    return originalAlert.apply(this,arguments);
  };
}
if(loginPage||listPage||homePage||/\/logout\.aspx$/i.test(location.pathname)){
  const css=document.createElement('style');
  css.textContent='@media screen{'+
  'html[data-ts-notices],html[data-ts-notices] body{background:#141b21!important;color-scheme:dark}'+
  '#ts-entry{position:fixed;inset:0;z-index:2147483010;background:#141b21;display:grid;place-items:center;font:600 15px/1.5 system-ui;color:#bfd2da;text-align:center}'+
  '#ts-entry>div{padding:22px;max-width:330px}#ts-entry strong{font:800 21px system-ui;color:#a5eed1;letter-spacing:2px}#ts-entry p{margin:12px 0}'+
  '#ts-entry button{border:0;background:#99e5c5;color:#142d28;border-radius:11px;padding:10px 18px;font:750 15px system-ui;min-height:44px}'+
  'html[data-ts-dialog-cover] :is(#tk-progress,#ts-entry,#tdk-box),html:not([data-ts-notices]) #ts-entry{display:none!important}'+
  // Açık tema: giriş/yükleniyor perdesi ve sayfa zemini açık renkte; geçişte siyah parlama olmasın.
  'html[data-ts-theme=light][data-ts-notices],html[data-ts-theme=light][data-ts-notices] body{background:#edf3f0!important;color-scheme:light}'+
  'html[data-ts-theme=light] #ts-entry{background:#edf3f0;color:#3d5b52}html[data-ts-theme=light] #ts-entry strong{color:#2f7d61}html[data-ts-theme=light] #ts-entry button{background:#25785a;color:#fff}'+
  'html[data-ts-notices]:has(body input[type=password]) body{background:#141b21!important;color:#eef6f5!important;font-family:system-ui!important}'+
  'html[data-ts-notices] form:has(input[type=password]) :is(.login-box,.login-form,.panel,.card,.content){background:#202c34!important;color:#ecf6f2!important;border:1px solid #344c54!important;border-radius:14px!important}'+
  'html[data-ts-notices] form:has(input[type=password]) :is(input[type=text],input[type=password],input:not([type])){color:#f0f7f8!important;background:#121f25!important;border:1px solid #405967!important;border-radius:10px!important;min-height:44px!important;padding:6px 12px!important;box-sizing:border-box!important}'+
  'html[data-ts-notices] form:has(input[type=password]) :is([id$=btnOk],button[type=submit]){background:#98e4c5!important;color:#112b24!important;border-radius:10px!important;min-height:44px!important}'+
  '}';
  (document.head||document.documentElement).append(css);
  document.addEventListener('ts-logout-start',leaving);
  window.addEventListener('storage',e=>{if(e.key==='ts-signed-out'&&e.newValue&&!loginPage)stage('Başka bir pencereden çıkış istendi.','Giriş ekranı',()=>location.assign('/TEKNODESK/Login.aspx'));});
  if(!loginPage&&preferredModeOn()){
    if(signedOut()||/\/logout\.aspx$/i.test(location.pathname))stage('Çıkış istendi.','Giriş ekranı',()=>location.assign('/TEKNODESK/Login.aspx'));
    else if(listPage||fromLoginSubmission||/^\/teknodesk\/default\.aspx$/i.test(location.pathname)){
      stage('İşler hazırlanıyor…');
      if(homePage)stageTimer=setTimeout(()=>{if(stageBlocked())releaseStage();else stage('İş listesi açılamadı.','Tekrar dene',()=>location.assign('/TEKNODESK/SAPCONTENT/Forms/SapIsEmriDownloadAndList.aspx?operationtype=POS'));},12000);
    }
  }
  document.addEventListener('DOMContentLoaded',()=>{if(stageBlocked())releaseStage();},{once:true});
}

if(loginPage)resetIntro();
// Giriş ekranı: modern kart tasarımı (yalnız görünüm; form, alanlar ve otomatik giriş akışı aynen korunur).
function tsLoginSkin(){
  const root=document.documentElement;root.classList.add('ts-login');
  const P='html.ts-login.ts-login';
  const css=document.createElement('style');css.id='ts-login-skin';
  css.textContent=`@media screen{
${P}{--lg-bg:#e9f2ee;--lg-bg2:#f6f9f7;--lg-glow:rgba(47,143,106,.16);--lg-card:#ffffff;--lg-line:#d5e4dd;--lg-ink:#17332b;--lg-mut:#5f7a71;--lg-field:#f4f8f6;--lg-fline:#c9dbd3;--lg-acc:#2f8f6a;--lg-acc2:#23775a;--lg-on:#ffffff;--lg-ring:rgba(47,143,106,.28);--lg-note:#fff7e8;--lg-noteline:#f0c77a;--lg-noteink:#7a4b00;background:var(--lg-bg)!important;color-scheme:light}
${P}[data-ts-theme=dark]{--lg-bg:#0f161a;--lg-bg2:#131d22;--lg-glow:rgba(152,228,197,.12);--lg-card:#1a252b;--lg-line:#2c3d44;--lg-ink:#eef6f3;--lg-mut:#9fb6ae;--lg-field:#121c21;--lg-fline:#365058;--lg-acc:#98e4c5;--lg-acc2:#7fd6b2;--lg-on:#112b24;--lg-ring:rgba(152,228,197,.25);--lg-note:#2a2416;--lg-noteline:#7a6230;--lg-noteink:#f3d9a0;color-scheme:dark}
${P} body{margin:0!important;min-height:100vh!important;min-height:100dvh!important;background:radial-gradient(120% 70% at 50% -10%,var(--lg-glow),transparent 60%),linear-gradient(180deg,var(--lg-bg),var(--lg-bg2))!important;background-attachment:fixed!important;color:var(--lg-ink)!important;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;-webkit-font-smoothing:antialiased}
${P} body>.container{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;width:100%!important;max-width:none!important;min-height:100vh!important;min-height:100dvh!important;margin:0!important;padding:24px 16px 96px!important;box-sizing:border-box!important}
${P} .page-header{margin:0!important;padding:0!important;border:0!important}
${P} .page-header h1{margin:0!important;line-height:1!important}
${P} .page-header img{display:none!important}
${P} #lblEnvironment:not(:empty){display:inline-block!important;margin:0 0 10px!important;padding:4px 10px!important;border-radius:999px!important;background:#b3261e!important;color:#fff!important;font:800 12px system-ui!important;letter-spacing:.5px}
${P} #form{float:none!important;width:100%!important;max-width:400px!important;margin:0 auto!important;padding:0!important}
${P} #tblLogin,${P} #tblLogin>tbody,${P} #tblLogin tr,${P} #tblLogin td{display:block!important;width:100%!important;box-sizing:border-box!important;text-align:left!important;padding:0!important;border:0!important}
${P} #tblLogin{background:var(--lg-card)!important;border:1px solid var(--lg-line)!important;border-radius:22px!important;padding:26px 22px 22px!important;box-shadow:0 1px 2px rgba(15,40,30,.06),0 18px 48px rgba(15,40,30,.12)!important;animation:ts-lg-in .32s ease-out both}
${P}[data-ts-theme=dark] #tblLogin{box-shadow:0 18px 48px rgba(0,0,0,.45)!important}
@keyframes ts-lg-in{from{transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){${P} #tblLogin{animation:none}}
${P} #ts-login-brand{display:flex;align-items:center;gap:12px;margin:0 0 18px}
${P} #ts-login-brand i{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:linear-gradient(145deg,var(--lg-acc),var(--lg-acc2));color:var(--lg-on);font:900 24px/1 system-ui;font-style:normal;box-shadow:0 6px 16px var(--lg-ring)}
${P} #ts-login-brand b{display:block;font:850 21px/1.1 system-ui;letter-spacing:2px;color:var(--lg-ink)}
${P} #ts-login-brand small{display:block;margin-top:4px;font:600 13px/1.3 system-ui;color:var(--lg-mut)}
${P} #tblLogin tr:first-child td>div:not(#ts-login-brand){display:none!important}
${P} #tblLogin tr:first-child td>div.ts-keep-note{max-width:none!important;min-width:0!important;margin:0 0 18px!important;padding:10px 12px 10px 38px!important;position:relative;border-radius:12px!important;background:var(--lg-note)!important;border:1px solid var(--lg-noteline)!important;color:var(--lg-noteink)!important;font:600 12.5px/1.45 system-ui!important}
${P} #tblLogin tr:first-child td>div:not(#ts-login-brand)::before{content:"i";position:absolute;left:12px;top:10px;display:grid;place-items:center;width:17px;height:17px;border-radius:50%;background:var(--lg-noteline);color:var(--lg-note);font:900 11px/1 Georgia,serif}
${P} #tblLogin .form-group{position:relative!important;width:100%!important;max-width:none!important;margin:0 0 14px!important;text-align:left!important}
${P} #tblLogin .form-group:not(:has(input)){display:none!important}
${P} #tblLogin td>br{display:none!important}
${P} #tblLogin .nbMessageText{display:block!important;margin:0 0 6px 2px!important;color:var(--lg-ink)!important;font:700 13.5px system-ui!important}
${P} body #txtUsername,${P} body #txtPassword{display:block!important;width:100%!important;max-width:none!important;height:54px!important;box-sizing:border-box!important;padding:0 16px!important;border:1.5px solid var(--lg-fline)!important;border-radius:14px!important;background:var(--lg-field)!important;color:var(--lg-ink)!important;-webkit-text-fill-color:var(--lg-ink)!important;font:500 17px system-ui!important;box-shadow:none!important;outline:0!important;transition:border-color .15s,box-shadow .15s,background .15s}
${P} body #txtPassword{padding-right:56px!important}
${P} body :is(#txtUsername,#txtPassword)::placeholder{color:var(--lg-mut)!important;-webkit-text-fill-color:var(--lg-mut)!important;opacity:.75}
${P} body :is(#txtUsername,#txtPassword):focus{border-color:var(--lg-acc)!important;background:var(--lg-card)!important;box-shadow:0 0 0 4px var(--lg-ring)!important}
${P} body :is(#txtUsername,#txtPassword):is(:-webkit-autofill,:autofill){-webkit-box-shadow:0 0 0 40px var(--lg-field) inset!important;box-shadow:0 0 0 40px var(--lg-field) inset!important;-webkit-text-fill-color:var(--lg-ink)!important}
${P} #ts-login-eye{position:absolute;right:6px;bottom:6px;display:grid;place-items:center;width:44px;height:42px;padding:0;border:0;border-radius:10px;background:transparent;color:var(--lg-mut);cursor:pointer}
${P} #ts-login-eye:hover,${P} #ts-login-eye:focus-visible{background:var(--lg-ring);color:var(--lg-ink);outline:0}
${P} #ts-login-eye svg{width:22px;height:22px}
${P} #ts-login-eye .ts-off{display:none}${P} #ts-login-eye[aria-pressed=true] .ts-on{display:none}${P} #ts-login-eye[aria-pressed=true] .ts-off{display:block}
${P} #ts-login-caps{display:none;margin:6px 0 0 2px;color:#b45309;font:700 12.5px system-ui}
${P}[data-ts-theme=dark] #ts-login-caps{color:#fbbf24}
${P} #ts-login-caps[data-on]{display:block}
${P} body #btnOk{display:block!important;width:100%!important;max-width:none!important;height:56px!important;margin:8px 0 0!important;border:0!important;border-radius:14px!important;background:linear-gradient(180deg,var(--lg-acc),var(--lg-acc2))!important;color:var(--lg-on)!important;-webkit-text-fill-color:var(--lg-on)!important;font:800 17px system-ui!important;letter-spacing:.3px;box-shadow:0 8px 20px var(--lg-ring)!important;cursor:pointer;transition:transform .12s,filter .12s}
${P} body #btnOk:hover{filter:brightness(1.05)}
${P} body #btnOk:active{transform:scale(.985)}
${P} body #btnOk:focus-visible{outline:3px solid var(--lg-ring)!important;outline-offset:3px}
${P} #tblLogin tr:last-child td>div:last-child{margin-top:18px!important;padding-top:14px!important;border-top:1px solid var(--lg-line)!important;text-align:center!important}
${P} #tblLogin tr:last-child td>div:last-child p{margin:0!important;height:auto!important}
${P} #tblLogin tr:last-child td>div:last-child p:not(:has(span)){display:none!important}
${P} #tblLogin tr:last-child td>div:last-child a{display:none!important}
${P} #ts-login-auto{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:48px;margin:12px 0 0;padding:6px 4px 6px 2px;border:0;background:transparent;color:var(--lg-ink);font:700 15px system-ui;text-align:left;cursor:pointer}
${P} #ts-login-auto small{display:block;margin-top:2px;color:var(--lg-mut);font:600 12px/1.3 system-ui}
${P} #ts-login-auto i{flex:none;position:relative;width:50px;height:30px;border-radius:999px;background:var(--lg-fline);transition:background .15s}
${P} #ts-login-auto i::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .15s}
${P} #ts-login-auto[aria-checked=true] i{background:var(--lg-acc)}
${P} #ts-login-auto[aria-checked=true] i::after{transform:translateX(20px)}
${P}[data-ts-theme=dark] #ts-login-auto[aria-checked=true] i::after{background:#112b24}
${P} #ts-login-auto:focus-visible{outline:3px solid var(--lg-ring);outline-offset:2px;border-radius:12px}
@media (prefers-reduced-motion:reduce){${P} #ts-login-auto i,${P} #ts-login-auto i::after{transition:none}}
${P} #Label6{color:var(--lg-mut)!important;font:600 12px/1.4 system-ui!important}
}`;
  (document.head||root).append(css);
  const build=()=>{
    const u=document.getElementById('txtUsername'),p=document.getElementById('txtPassword'),tbl=document.getElementById('tblLogin');
    if(!u||!p||!tbl||document.getElementById('ts-login-brand'))return;
    const td=tbl.querySelector('td');
    const brand=document.createElement('div');brand.id='ts-login-brand';
    brand.innerHTML='<i aria-hidden="true">T</i><div><b>TEKNOSER</b><small>Saha servis girişi</small></div>';
    td&&td.prepend(brand);
    const lu=document.getElementById('lblKullanici'),ls=document.getElementById('lblSifre');
    if(lu)lu.textContent='Kullanıcı adı';
    if(ls)ls.textContent='Şifre';
    // Etiketi alana bağla (ekran okuyucu + etikete dokununca odak).
    [[lu,u],[ls,p]].forEach(([l,f])=>{if(l&&f){l.addEventListener('click',()=>f.focus());f.setAttribute('aria-labelledby',l.id);}});
    u.setAttribute('autocapitalize','none');u.setAttribute('autocorrect','off');u.setAttribute('spellcheck','false');
    // Şifreyi göster/gizle: type=button, formu göndermez; göndermeden önce alan yeniden gizlenir.
    const eye=document.createElement('button');eye.type='button';eye.id='ts-login-eye';eye.setAttribute('aria-pressed','false');eye.setAttribute('aria-label','Şifreyi göster');
    eye.innerHTML='<svg class="ts-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><svg class="ts-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
    eye.addEventListener('click',()=>{const show=p.type==='password';p.type=show?'text':'password';eye.setAttribute('aria-pressed',String(show));eye.setAttribute('aria-label',show?'Şifreyi gizle':'Şifreyi göster');p.focus();});
    p.parentNode.appendChild(eye);
    const caps=document.createElement('div');caps.id='ts-login-caps';caps.setAttribute('role','status');caps.textContent='Caps Lock açık';
    p.parentNode.appendChild(caps);
    const capsCheck=e=>{try{caps.toggleAttribute('data-on',!!(e.getModifierState&&e.getModifierState('CapsLock')));}catch(_){}};
    p.addEventListener('keyup',capsCheck);p.addEventListener('keydown',capsCheck);p.addEventListener('blur',()=>caps.removeAttribute('data-on'));
    const hide=()=>{if(p.type!=='password'){p.type='password';eye.setAttribute('aria-pressed','false');eye.setAttribute('aria-label','Şifreyi göster');}};
    (p.form||document).addEventListener('submit',hide,true);
    const ok=document.getElementById('btnOk');ok?.addEventListener('click',hide,true);
    // Otomatik giriş anahtarı: tarayıcı kayıtlı kullanıcı adı/şifreyi doldurunca doğrudan giriş yapar.
    if(ok&&!document.getElementById('ts-login-auto')){
      const sw=document.createElement('button');sw.type='button';sw.id='ts-login-auto';sw.setAttribute('role','switch');
      sw.innerHTML='<span>Otomatik giriş<small>Kayıtlı bilgiler dolunca doğrudan girer</small></span><i aria-hidden="true"></i>';
      const paint=()=>sw.setAttribute('aria-checked',String(tsAutoLoginOn()));paint();
      sw.addEventListener('click',()=>{try{localStorage.setItem('ts-auto-login',tsAutoLoginOn()?'0':'1');}catch(_){}paint();});
      window.addEventListener('storage',e=>{if(e.key==='ts-auto-login')paint();});
      ok.parentNode.after(sw);
    }
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build,{once:true});else build();
}
if(loginPage&&preferredModeOn())tsLoginSkin();
else if(fromLoginSubmission){try{sessionStorage.removeItem('tk-list-opened');}catch(_){}}
let returning=false;
if(listPage){
  try{returning=sessionStorage.getItem('tk-list-opened')==='1';}catch(_){}
}
// Açılış yüzdesi: her aşama, bu cihazdaki son sürelerine göre kendi payını doldurur; sayfalar arasında geri gitmez.
const introCap={login:20,home:40,list:60,sap:92,veri:92,check:98},introName={login:'Giriş',home:'Ana sayfa',list:'Liste sayfası',sap:'SAP sorgusu',veri:'Veri Al',check:'Kontrol'};
let intro=null,introMs=null;
function introState(){
  if(intro)return intro;
  const now=Date.now();
  try{
    introMs=JSON.parse(localStorage.getItem('ts-open-ms'))||{};
    const old=JSON.parse(sessionStorage.getItem('tk-intro-state')),start=Number(sessionStorage.getItem('tk-intro-start'));
    if(old&&old.start===start&&now>=start&&now-start<45000&&Array.isArray(old.log))intro=old;
  }catch{}
  introMs=introMs||{};
  // Liste doğrudan açıldıysa sayfanın sunucudan beklendiği süre de sayılsın.
  const born=Math.round(performance.timeOrigin),begin=listPage&&document.readyState==='loading'&&now-born<15000?born:now;
  return intro=intro||{start:begin,val:0,from:0,phase:'',at:begin,text:'',log:[]};
}
function introValue(st){
  const cap=introCap[st.phase]||0,tau=(introMs[st.phase]||(st.phase==='sap'?900:2000))/2;
  return Math.max(st.val,st.from+(cap-st.from)*(1-Math.exp(-(Date.now()-st.at)/tau)));
}
function introSec(ms){return (ms/1000).toFixed(1).replace('.',',')+' sn';}
function introPhase(phase,text){
  if(!startup||startup.hidden||done)return;
  const st=introState(),now=Date.now();
  // SAP yanıtı tam sayfa olarak gelirse aynı bekleme yeni sayfada da sürer.
  if(phase==='list'&&(st.phase==='sap'||st.phase==='veri'))phase=st.phase;
  else st.text=text;
  if(st.phase!==phase){
    st.val=st.from=introValue(st);
    if(st.phase){
      const ms=now-st.at;if(ms>=100)st.log.push([st.phase,ms]);
      introMs[st.phase]=Math.round(Math.min(12000,Math.max(300,((introMs[st.phase]||ms)+ms)/2)));
    }
    st.at=st.phase?now:st.start;st.phase=phase;
  }
  try{
    sessionStorage.setItem('tk-intro-start',String(st.start));sessionStorage.setItem('tk-intro-state',JSON.stringify(st));
    localStorage.setItem('ts-open-ms',JSON.stringify(introMs));
  }catch{}
  introPaint();
  if(!startup._tick)startup._tick=setInterval(introPaint,120);
}
function introPaint(){
  if(!startup||startup.hidden||!startup.isConnected||!intro)return;
  const st=intro,sec=Math.floor((Date.now()-st.at)/1000),value=Math.floor(introValue(st))+'%';
  const line=st.text+(sec?' · '+sec+' sn':''),set=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
  set(startup.querySelector('.tk-amount'),value);startup.querySelector('.tk-path i').style.width=value;
  set(startup.querySelector('.tk-a'),line);
  const box=startup.querySelector('.tk-log'),rows=st.log.map(l=>'✓ '+introName[l[0]]+' · '+introSec(l[1])).concat('› '+line);
  while(box.childElementCount>rows.length)box.lastChild.remove();
  rows.forEach((text,i)=>set(box.children[i]||box.appendChild(document.createElement('div')),text));
}
function introEnd(){
  if(intro?.phase)try{
    const now=Date.now();
    // Son açılışın aşama süreleri: yavaşlık olursa nerede geçtiği buradan okunur.
    localStorage.setItem('ts-open-last',JSON.stringify({at:now,total:now-intro.start,phases:intro.log.concat([[intro.phase,now-intro.at]])}));
  }catch{}
  intro=null;
  try{sessionStorage.removeItem('tk-intro-state');}catch{}
}
function entryStep(label,percent){
  if(signedOut()||percent<12||!preferredModeOn()||done||percent<=level)return;
  level=percent;
  if(percent>=12)clearTimeout(manualTimer);
  startup=tkStart(document,label,percent);
  startup.querySelector('button').onclick=dismissEntry;
  startup._end=dismissEntry;
  if(loginPage)introPhase('login','Giriş yapılıyor');
  else if(!listPage)introPhase('home',percent>=38?'İş listesine geçiliyor':'Ana sayfa açılıyor');
  else if(percent<72)introPhase('list','Liste sayfası yükleniyor');
  clearTimeout(startup._timer);
  startup._timer=setTimeout(()=>{
    if(!listPage)return dismissEntry();
    dismissEntry();
    stage('Tüm İşler açılamadı.','Yeniden dene',()=>location.reload());
  },listPage?18000:12000);
}
function dismissEntry(){
  if(done)return;
  try{
    sessionStorage.removeItem('tk-intro-start');
    if(listPage)sessionStorage.setItem('tk-list-opened','1');
  }catch(_){}
  introEnd();
  done=true;
  clearTimeout(noticeTimer);clearTimeout(manualTimer);
  entryObserver?.disconnect();
  if(startup){
    startup.hidden=true;
    if(startup._readyFrame)cancelAnimationFrame(startup._readyFrame);
    clearTimeout(startup._timer);startup._release?.();
  }
}
function canShowJobs(doc,frame,box,entry,manager){
  if(doc.readyState==='loading'||!box.isConnected||
    frame.contentDocument!==doc||!frame.getClientRects().length)return false;
  const card=doc.querySelector('#list .card');
  return !!(doc.getElementById('q')&&(card ? card.getClientRects().length&&doc.defaultView.getComputedStyle(card).visibility==='visible' : doc.getElementById('list')?.getClientRects().length));
}
if((loginPage||listPage||homePage)&&preferredModeOn()){
  earlyViewport();
  window.addEventListener('pagehide',()=>{
    if(startup&&!startup.hidden){
      clearTimeout(startup._timer);startup._release?.();entryObserver?.disconnect();
      if(startup._readyFrame)cancelAnimationFrame(startup._readyFrame);
      clearTimeout(noticeTimer);clearTimeout(manualTimer);done=true;
    }
  },{once:true});
  if(!signedOut() && (loginPage || listPage || homePage)) entryStep(loginPage?'Giriş yapılıyor':'İşler listeleniyor',12);





  window.addEventListener('pageshow',e=>{if(e.persisted){dismissEntry();if(signedOut()&&!loginPage&&!hasEntryForm())stage('Çıkış istendi.','Giriş ekranı',()=>location.assign('/TEKNODESK/Login.aspx'));}});
  document.addEventListener('invalid',dismissEntry,true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'||(e.isTrusted&&e.target.matches?.('input,textarea')))dismissEntry();},true);
  function unblock(){
    if(!startup||startup.hidden||done)return;
    const selector='.validation-summary-errors,.field-validation-error,.alert-danger,[id*=lblError i],[id*=lblHata i],input[autocomplete=one-time-code],iframe[src*=captcha i],input[id*=captcha i]';
    if(Array.from(document.querySelectorAll(selector)).some(el=>el.getClientRects().length&&
        (el.matches('input,iframe')||el.textContent.trim())&&getComputedStyle(el).visibility==='visible'))return dismissEntry();
    if(!posDialogs().length||noticeTimer)return;
    noticeTimer=setTimeout(()=>{
      noticeTimer=null;
      if(done||startup.hidden)return;
      const dialogs=posDialogs();
      if(!dialogs.length)return;
      if(!loginPage&&dialogs.length===1&&acceptAssignment(dialogs[0]))return;
      dismissEntry();
    },120);
  }
  if(startup){
    entryObserver=new MutationObserver(changes=>{
      if(changes?.length&&changes.every(change=>startup.contains(change.target)))return;
      unblock();
    });
    entryObserver.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-hidden','open','hidden','class','style']});
    unblock();
  }
}
var directKey='tdk_pos_direct_attempt';
if(listPage){
  try{sessionStorage.removeItem(directKey);}catch(e){}
}
if(/^\/teknodesk\/default\.aspx$/i.test(location.pathname)){
  function directJobs(){
  if(signedOut()&&!hasEntryForm())return;
    if(document.querySelector('input[type="password"]')){
      dismissEntry();
      setupEntry();
      return;
    }
    try{
      sessionStorage.removeItem('tdk_first_planning_refresh_v557');
      sessionStorage.removeItem('tdkReturn');
      sessionStorage.removeItem('tdk_authenticated_home_to_pos');
      sessionStorage.removeItem('tdk_pos_direct_attempt');
    }catch(e){}
    // Keep the native POS menu path alive while a notice is open. The menu
    // engine waits through the notice and then expands/clicks the exact POS item;
    // it uses the POS URL only as a timed fallback if native menu controls fail.
    maybeOpenAuthenticatedHome(new AbortController().signal);
  }
  if(fromLoginSubmission || document.readyState!=='loading')directJobs();
  else document.addEventListener('DOMContentLoaded',directJobs,{once:true});
  return;
}
// A completed trip to the list should not suppress a new dashboard visit.
if(listPage){try{sessionStorage.removeItem('tdk_authenticated_home_to_pos');}catch(e){}}
function cameFromLogin() {
  try {
    var ref=new URL(document.referrer);
    var entry=window.performance && performance.getEntriesByType('navigation')[0];
    if (entry && entry.type!=='navigate') return false;
    return ref.origin===location.origin && /^\/teknodesk\/login\.aspx$/i.test(ref.pathname);
  } catch(e) { return false; }
}
function startEntryLogin(signal) {
  var autoAttemptKey = 'tdk_auto_login_try548';
  var loginPoll = null, manuallyEditing = false;
  signal.addEventListener('abort',stopLoginPoll,{once:true});
  function stopLoginPoll() {
    if (loginPoll !== null) { window.clearInterval(loginPoll); loginPoll = null; }
  }
  function remember() {
    manualLogin();entryStep('Giriş yapılıyor',12);
    try { sessionStorage.setItem(loginKey, String(Date.now())); return true; }
    catch (e) { return false; }
  }
  function loginField(id) { return document.getElementById(id) || document.querySelector('[id$="_'+id+'"]'); }
  function hintLogin(){
    if(!loginPage||!modeOn())return;
    const user=loginField('txtUsername'),pass=loginField('txtPassword');
    if(!user||pass?.type!=='password'||!user.form||user.form!==pass.form)return;
    user.autocomplete='username';pass.autocomplete='current-password';
  }
  hintLogin();window.addEventListener('pageshow',hintLogin,{signal});

  function loginButton() {
    var nativeButton=loginField('btnOk'), p=loginField('txtPassword');
    if(nativeButton&&p&&nativeButton.form===p.form)return nativeButton;
    if(!p||!p.form)return null;
    var buttons=Array.from(p.form.querySelectorAll('button,input[type=submit],input[type=button],input[type=image]')).filter(function(b){
      return /^giris(?: yap)?$/.test(authFold(b.textContent||b.getAttribute('value')||b.getAttribute('alt')||b.getAttribute('title')));
    });
    return buttons.length===1?buttons[0]:null;
  }
  function visible(el) { return !!(el && el.getClientRects().length); }
  function browserFilled(el) {
    // Autofill state is supplied by the browser; never read the password value.
    return [':autofill',':-moz-autofill',':-webkit-autofill'].some(function(sel) {
      try { return el.matches(sel); } catch (e) { return false; }
    });
  }
  function hasNativeEntry(el) {
    // Probe only the browser's empty-field flag. Never access either credential value.
    if(!el.validity || typeof el.required!=='boolean' || !el.willValidate)return false;
    var wasRequired=el.required;
    try { if(!wasRequired)el.required=true; return el.validity.valueMissing===false; }
    finally { if(!wasRequired)el.required=false; }
  }
  function trySavedLogin() {
    if (signal.aborted || (!loginPage && !modeOn()) || (signedOut() && !(loginPage && tsAutoLoginOn()))) { stopLoginPoll(); return; }
    if (waitForEntryTab() || manuallyEditing || !tsAutoLoginOn()) return;
    var u=loginField('txtUsername'), p=loginField('txtPassword'), b=loginButton(), form=b&&b.form;
    if (!u || !p || p.type!=='password' || !form || u.form!==form || p.form!==form ||
        u.disabled || p.disabled || !nativeUsable(b) ||
        !visible(u) || !visible(p) || !visible(b) || (u.validity && u.validity.valueMissing) ||
        (!(browserFilled(p) || hasNativeEntry(p)) || !(browserFilled(u) || hasNativeEntry(u)))) return;
    var challenge='[role="alert"],[role="alertdialog"],[aria-modal="true"],input[autocomplete="one-time-code"],[id*="captcha" i],[id*="otp" i],iframe[src*="recaptcha" i],iframe[src*="turnstile" i]';
    if (Array.from(document.querySelectorAll(challenge)).concat(Array.from(form.querySelectorAll(challenge))).some(visible)) {
      stopLoginPoll(); dismissEntry(); return;
    }
    try {
      if ([form.action,b.getAttribute('formaction')].some(function(url){return url && new URL(url,location.href).origin!==location.origin;})) { stopLoginPoll(); return; }
      var last=Number(sessionStorage.getItem(autoAttemptKey)), now=Date.now();
      if (last && now-last<120000) { stopLoginPoll(); return; }
      sessionStorage.setItem(autoAttemptKey,String(now));
    } catch (e) { stopLoginPoll(); return; }
    stopLoginPoll();
    if (remember()) b.click();
  }
  function stopForManualEntry(e) {
    if (!e.isTrusted || (e.target!==loginField('txtUsername') && e.target!==loginField('txtPassword'))) return;
    if (e.type==='keydown' && (e.key==='Tab' || e.key==='Shift' || /^Arrow/.test(e.key||''))) return;
    manuallyEditing=true;stopLoginPoll();
  }
  ['keydown','paste','drop','compositionstart'].forEach(function(type){document.addEventListener(type,stopForManualEntry,{capture:true,signal:signal});});
  document.addEventListener('invalid',takeLogin,{capture:true,signal:signal});
  document.addEventListener('click',function(e) {
    if (!e.isTrusted || !e.target.closest) return;
    var b=loginButton();
    if(b&&(e.target===b||b.contains(e.target))){stopLoginPoll();remember();}
    else if(loginField('txtPassword')&&e.target.closest('a[href]')){stopLoginPoll();takeLogin();}
  },{capture:true,signal:signal});
  document.addEventListener('submit',function(e) {
    var b=loginButton();
    if(e.isTrusted && (!signedOut()||manuallyEditing) && b&&e.target===b.form) { stopLoginPoll(); remember(); }
  },{capture:true,signal:signal});
  document.addEventListener('visibilitychange',function(){
    if(loginPoll!==null)trySavedLogin();
  },{signal:signal});
  // 08 aynı formu ikinci kez göndermesin. Elle giriş ve hata durumunda da sahiplik 01'de kalır.
  if(loginPage||hasEntryForm())document.documentElement.setAttribute('data-ts-entry-login','');
  loginPoll=window.setInterval(trySavedLogin,350);
  trySavedLogin();
}
function hasEntryForm() {
  return !!document.querySelector('input[type="password"][id="txtPassword"],input[type="password"][id$="_txtPassword"]');
}
function setupEntry() {

  var toggle=makeModeSwitch(), lifetime=null;
  function apply(){
    var on=preferredModeOn();
    if(on)installPortalTheme();
    toggle.__paint(on);toggle.setAttribute('aria-checked',String(on));
    if(loginPage){
      if(!on){dismissEntry();if(lifetime)lifetime.abort();lifetime=null;return;}
      if(!lifetime){lifetime=new AbortController();startEntryLogin(lifetime.signal);}
      return;
    }
    if(!on && lifetime){lifetime.abort();lifetime=null;}
    if(!on || lifetime)return;
    lifetime=new AbortController();
    if(homePage){try{sessionStorage.removeItem('tdkReturn');}catch(e){}}
    startEntryLogin(lifetime.signal);
  }
  var menuLifetime;
  function openJobs(){
    if(signedOut()||!preferredModeOn()||!homePage || /^\/teknodesk\/default\.aspx$/i.test(location.pathname))return;
    if(menuLifetime)menuLifetime.abort();
    menuLifetime=new AbortController();
    maybeOpenAuthenticatedHome(menuLifetime.signal);
  }
  toggle.title='TEKNOSER 5.59 · '+(loginPage?'Giriş':'Ana ekran');
  toggle.addEventListener('click',function(){
    try{saveMode(!preferredModeOn());}catch(e){return;}
    apply();
  });
  window.addEventListener(modeEvent,apply);
  window.addEventListener('pageshow',function(e){if(e.persisted){apply();openJobs();}});
  document.body.appendChild(toggle);apply();openJobs();
}
if(loginPage || homePage){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setupEntry,{once:true});
  else setupEntry();
  return;
}
var detailPopup = /\/(?:popup)?isemridetaypos(?:bankalar)?\.aspx$/i.test(location.pathname);
var detailModeAtOpen = detailPopup ? preferredModeOn() : null;

function stylePortalNotices(){
  var style=document.createElement('style');
  style.textContent=`
  html body :is(.sweet-alert,.swal2-popup,.modal.show .modal-content,dialog[open]:has(button):not([id^="tdk-"]),[role="alertdialog"]:not([id^="tdk-"])){
    box-sizing:border-box;background:#f3f8f5!important;color:#20362e!important;
    border:1px solid #a8c7ba!important;border-radius:16px!important;box-shadow:0 14px 40px #10291f50!important;
  }
  html body :is(.sweet-alert,.swal2-popup,.modal.show .modal-content,[role="alertdialog"]) :is(h2,p,.swal2-html-container){color:#20362e!important}
  html body :is(.sweet-alert,.swal2-popup,.modal.show .modal-content,[role="alertdialog"]) button:not(.swal2-close){
    min-height:46px!important;min-width:82px!important;border-radius:9px!important;font-weight:700!important;
  }`;
  (document.head||document.documentElement).appendChild(style);
}
if(modeOn())stylePortalNotices();


if (!listPage && !modeOn()) {
  if (detailPopup) {
    var nativeOnly = function () { ready(true); };
    if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',nativeOnly,{once:true});
    else nativeOnly();
  }
  return;
}

/* ===== v5.23 ERKEN BLOK (document-start): /popup/ sayfalarında beyaz/siyah titreme yok; bilgilendirme sayfasında yeşil tik (#btnClose) hemen otomatik ===== */
function startFeatures(session) {
  // Only the Jobs document gets a disposable activation. Other windows keep their own lifetime.
  var setTimeout = session ? session.timeout : window.setTimeout.bind(window);
  var setInterval = session ? session.interval : window.setInterval.bind(window);
  var clearInterval = session ? session.clear : window.clearInterval.bind(window);
  function listen(element, type, fn) {
    element.addEventListener(type, fn, session ? {signal: session.abort.signal} : false);
  }
  function owned(node) { if (session) session.nodes.add(node); return node; }
  var TDK_SCAN_ICON = '<svg width="42" height="28" viewBox="0 0 44 30" fill="none"><polygon points="18,8.5 27,3 27,23" fill="rgba(255,60,60,.38)"/><rect x="1" y="3" width="17" height="10" rx="2.8" fill="#f0eee6"/><rect x="14.5" y="5.5" width="3.5" height="5" rx="1" fill="#3a3a38"/><rect x="5" y="12" width="6.5" height="16" rx="2.6" fill="#f0eee6" transform="rotate(8 8 20)"/><rect x="12" y="14.5" width="2.2" height="4.5" rx="1" fill="#d97757"/><rect x="27" y="3" width="16" height="20" rx="2.2" fill="#fff"/><g fill="#111"><rect x="29" y="6" width="1.6" height="14"/><rect x="31.6" y="6" width=".9" height="14"/><rect x="33.4" y="6" width="2.2" height="14"/><rect x="36.5" y="6" width="1" height="14"/><rect x="38.4" y="6" width="1.8" height="14"/><rect x="41" y="6" width=".9" height="14"/></g><line x1="25" y1="13" x2="44" y2="13" stroke="#ff2d2d" stroke-width="1.8" stroke-linecap="round"/></svg>';


/* ===== v5.30: "+" butonu doğrudan iş emri detayına girsin (bilgilendirme popup'ı atlanır) ===== */
window.__tdkJobUrl = function (no) {
  var m = location.pathname.match(/^(\/[^\/]+)\/SAPCONTENT\//i);
  var base = m ? m[1] + '/SAPCONTENT/' : '/TEKNODESK/SAPCONTENT/';
  return base + 'popup/pages/popupisemridetaypos.aspx?opentype=inform&BildirimNo=' + encodeURIComponent(no);
};
window.__tdkOpenJob = function (no) {
  if (session && !session.active) return false;
  var url = window.__tdkJobUrl(no), w = null;
  try { w = window.open(url, 'tdk_job_' + String(no).replace(/[^a-z0-9]/gi, ''), 'width=1200,height=920,left=60,top=20,resizable=yes,scrollbars=yes'); } catch (e) {}
  if (w) { try { if(w.location.href==='about:blank')showJobLoading(w.document);w.focus(); } catch (e) {} return true; }
  return false;
};

function openCardJob(no) {
  if ((session && !session.active) || !modeOn()) return;
  if (signedOut()) return alert('Oturum kapalı. Önce giriş yapın.');
  if (!/^\d+$/.test(String(no))) return alert('İş emri numarası geçersiz.');
  if (!window.__tdkOpenJob(no)) alert('İş detayı açılamadı. Firefox açılır pencere iznini kontrol edin.');
}

/* Bölüm 1 */

(function () {
  'use strict';

  var BTN_ID = 'tdk-kart-btn';
  var panel = null;
  var SAVEDY = 0;

  // ---- Tema CSS (eski "Kart Tema" scriptinden birleştirildi) ----
  var TEMA_CSS = [
    ':root:root:root{--bg:#faf9f5;--card:#fff;--fg:#1f1e1d;--mut:#6b6a64;--line:#e3e0d5;--blue:#c96442;--acc:#c96442;--gl:#f0eee6;--gl2:#faf9f5;--gl-bd:#e3e0d5;--gl-hi:transparent;--gl-sh:transparent;--under:transparent;--red:#b4584e;--redbg:#f6e9e6;--c-ok:#4f8a68;--c-soon:#a87722;--c-over:#b4584e;--c-fut:#4f78ad}',
    '@media (prefers-color-scheme:dark){:root:root:root:not([data-theme="light"]){--bg:#262624;--card:#30302e;--fg:#f0eee6;--mut:#a6a49b;--line:#46453f;--blue:#d97757;--acc:#d97757;--gl:#3a3a37;--gl2:#262624;--gl-bd:#46453f;--red:#d1766b;--redbg:#3a2b29;--c-ok:#7cc29a;--c-soon:#e0b46c;--c-over:#e58a80;--c-fut:#8fb0dc}}',
    ':root:root:root[data-theme="dark"]{--bg:#262624;--card:#30302e;--fg:#f0eee6;--mut:#a6a49b;--line:#46453f;--blue:#d97757;--acc:#d97757;--gl:#3a3a37;--gl2:#262624;--gl-bd:#46453f;--red:#d1766b;--redbg:#3a2b29;--c-ok:#7cc29a;--c-soon:#e0b46c;--c-over:#e58a80;--c-fut:#8fb0dc}',
    '§ .card.card{background:var(--card)!important;border:1px solid var(--line)!important;border-left:5px solid var(--stripe,var(--line))!important;border-radius:16px!important;box-shadow:none!important;padding:14px!important;outline:0;position:relative}',
    '§ .card.kur{--stripe:#7a68ad}',
    '§ .card.ari{--stripe:#5a82b8}',
    '§ .card.ger{--stripe:#548f6b}',
    '§ .card.proje{--stripe:#5b9aa0}',
    '§ .card.bank{--stripe:#b4584e}',
    '§ .card.vip{--stripe:#b86a8a}',
    '§ .card.onc{--stripe:#c4903c}',
    '§ .card.isnew{outline:2px solid var(--acc)!important;outline-offset:1px}',
    '§ .isyrow{display:flex!important;flex-wrap:wrap;align-items:center;gap:0;margin:0 0 6px!important;padding-right:54px}',
    '§ .isy{order:1;flex:1 1 100%;font:700 19px/1.2 Georgia,"Iowan Old Style","Palatino Linotype",Palatino,serif!important;letter-spacing:-.2px;color:var(--fg);margin-bottom:8px}',
    '§ .isy::after{content:"";display:block;width:38px;height:3px;border-radius:2px;background:var(--stripe,var(--acc));margin-top:7px}',
    '§ .isyrow>.plus{position:absolute!important;top:10px;right:10px;width:44px!important;height:44px!important;padding:0!important;font-size:30px!important;line-height:1!important;border-radius:10px!important;background:var(--acc)!important;color:#fff!important;border:0!important;margin:0!important}',
    '§ .tbar{display:flex!important;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:6px 0 8px!important}',
    '§ .tbar>.bn{order:1}',
    '§ .tbar>.tb{order:2}',
    '§ .tbar>.cpy{order:3}',
    '§ .tbar>.mal{order:4}',
    '§ .tbar>.sbp{order:5}',
    '§ .tbar>.pj{order:6}',
    '§ .tbar::before{content:"";order:7;flex:0 0 100%;height:0}',
    '§ .tbar>.bno{order:8}',
    '§ .tbar>.ids{order:9;flex:1 1 0;min-width:0}',
    '§ .bn{background:var(--gl)!important;border:1px solid var(--line)!important;box-shadow:none!important;border-radius:8px!important;font-size:12px;padding:4px 7px;text-transform:none;letter-spacing:0}',
    '§ .tb{background:var(--tbc,#8a8780)!important;box-shadow:none!important;color:#fff!important;font-size:11px;letter-spacing:.3px;border-radius:8px!important;padding:5px 8px}',
    '§ .tb.kur{--tbc:#7a68ad}',
    '§ .tb.ari{--tbc:#5a82b8}',
    '§ .tb.ger{--tbc:#548f6b}',
    '§ .mal{background:#c4903c!important;color:#1f1e1d!important;border-radius:8px;padding:5px 7px;font-size:11px;font-weight:800;margin:0!important}',
    '§ .sbp{background:#b4584e!important;color:#fff!important;border-radius:8px;padding:5px 9px;font-size:12px;font-weight:800}',
    '§ .pj{background:#5b9aa0!important;color:#fff!important;border-radius:8px;padding:5px 9px;font-size:12px;margin:0!important}',
    '§ .bno{font:700 12px ui-monospace,Menlo,monospace!important;padding:5px 8px!important;border-radius:8px!important;background:var(--gl)!important;border:1px solid var(--line)!important;color:var(--fg)!important}',
    '§ .ids{opacity:1!important;font-size:12px!important;gap:2px 8px!important}',
    '§ .sla.ok{--sc:var(--c-ok);--sb:rgba(127,127,127,.12)}',
    '§ .sla.soon{--sc:var(--c-soon);--sb:rgba(127,127,127,.12)}',
    '§ .sla.over{--sc:var(--c-over);--sb:rgba(127,127,127,.12)}',
    '§ .sla.fut{--sc:var(--c-fut);--sb:rgba(127,127,127,.12)}',
    '§ .sec.day,§ .sec.prj{background:var(--card)!important;color:var(--fg)!important;border:1px solid var(--line)!important;border-radius:12px!important;box-shadow:none!important;font-size:15px}',
    '§ .sec.day{border-left:5px solid #5a82b8!important}',
    '§ .sec.prj{border-left:5px solid #5b9aa0!important}',
    '§ .cats .d{background:color-mix(in srgb,#5a82b8 15%,var(--card))!important;color:var(--fg)!important;border:1px solid color-mix(in srgb,#5a82b8 40%,var(--line))!important;box-shadow:none!important;border-radius:14px!important}',
    '§ .cats .p{background:color-mix(in srgb,#5b9aa0 15%,var(--card))!important;color:var(--fg)!important;border:1px solid color-mix(in srgb,#5b9aa0 40%,var(--line))!important;box-shadow:none!important;border-radius:14px!important}',
    '§ .cats .d.on{background:color-mix(in srgb,#5a82b8 34%,var(--card))!important;color:var(--fg)!important;border:2px solid #5a82b8!important}',
    '§ .cats .p.on{background:color-mix(in srgb,#5b9aa0 34%,var(--card))!important;color:var(--fg)!important;border:2px solid #5b9aa0!important}',
    '§ .cats button{flex:1 1 0!important;min-width:0!important}',
    '§ .cats .tot{background:color-mix(in srgb,#8b5cf6 28%,var(--card))!important;color:var(--fg)!important;border:2px solid #8b5cf6!important;box-shadow:none!important;border-radius:14px!important}',
    '§ .cats .tot b{color:var(--fg)!important}',
    '§ .cats .tot.on{background:color-mix(in srgb,#8b5cf6 50%,var(--card))!important;border-color:#6d28d9!important}',
    '§ .cats .fltb{flex:1!important;width:auto!important;height:auto!important;align-self:stretch!important;padding:5px 8px!important;background:color-mix(in srgb,#8a94a3 22%,var(--card))!important;color:var(--fg)!important;border:1px solid color-mix(in srgb,#8a94a3 45%,var(--line))!important;border-radius:14px!important;font-size:22px!important;font-weight:800!important;box-shadow:none!important}',
    '§ .cats .fltb.act{border-color:var(--acc)!important;color:var(--acc)!important}',
    '§ #cats#cats#cats>button.fltb{flex:0 0 44px!important;width:44px!important;min-height:44px!important;display:grid!important;place-content:center;place-items:center;font-size:0!important;gap:6px!important}',
    '§ .cats .fltb::before{content:"";width:20px;height:13px;--bar:linear-gradient(currentColor,currentColor);background:var(--bar) top/100% 3px,var(--bar) center/70% 3px,var(--bar) bottom/40% 3px;background-repeat:no-repeat}',
    '§ .cats .fltb::after{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}',
    '§ .cats .fltb[aria-expanded=true]::after{transform:translateY(4px) rotate(225deg)}',
    '§ .card.card.cmp{padding:7px 8px 7px 10px!important;margin:5px 0!important;border-radius:14px!important;cursor:pointer}',
    '§ .cmr{display:grid!important;grid-template-columns:minmax(0,1fr) auto;column-gap:8px;row-gap:4px;align-items:center;padding:0!important}',
    '§ .cmr .isy{grid-column:1;grid-row:1;order:0!important;min-width:0!important;margin:0!important;font:700 13.5px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;letter-spacing:0!important;white-space:normal!important;word-break:normal!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}', // Safari motoru kutunun içindeki etiketi tam satıra yayıyordu.
    '§ .cmr .isy:has(>.optag){display:block!important;max-height:2.5em}',
    '§ .cmr .isy::after{display:none!important}',
    '§ .cmr .cmm{grid-column:1;grid-row:2;display:flex;flex-wrap:wrap;gap:4px;align-items:center;min-width:0}',
    '§ .cmp .cpl{flex:none;display:flex;gap:4px;align-items:center}',
    '§ .cmp .cpl>span{font-size:10.5px!important;padding:3px 6px!important;margin:0!important;white-space:nowrap;border-radius:999px!important;letter-spacing:0!important;line-height:1.2!important}',
    '§ .cmp .sla{display:inline-flex!important;flex:none;margin:0!important;padding:0!important;border:0!important;background:none!important;min-width:0}',
    '§ .cmp .sla .slar{padding:3px 7px!important;border-radius:999px!important;max-width:none!important;white-space:nowrap;font-size:11px!important}',
    '§ .cmp .sla .slar b{font:800 11px/1.2 system-ui,sans-serif!important;color:inherit!important}',
    '§ .cmp .sla .slar small{display:none!important}',
    '§ .cmp .bn .bl{height:14px!important;max-width:58px!important;width:auto!important;object-fit:contain;vertical-align:middle;display:block}',
    '§ .cmp .gobtn.plus{position:static!important;flex:none;width:38px!important;height:38px!important;font-size:24px!important;margin:0!important;grid-column:2;grid-row:1 / span 2;align-self:center}',
    '§ .newb{background:var(--acc)!important;box-shadow:none!important;border-radius:12px!important}',
    '§ .newtag{background:var(--acc)!important}',
    '§ .warn{background:rgba(196,144,60,.18)!important;color:var(--fg)!important;border-left:4px solid #c4903c;border-radius:8px}',
    '§ .mzr{background:rgba(196,144,60,.14)!important;border:1px solid rgba(196,144,60,.45)!important}',
    '§ .gobtn{background:var(--acc)!important;color:#fff!important;border:0!important}',
    '§ .copied{background:#548f6b!important;color:#fff!important;border-color:#548f6b!important}',
    '§ .cpy{padding:4px 9px!important;font-size:12px!important;border-radius:8px!important;background:var(--gl)!important;border:1px solid var(--line)!important;color:var(--fg)!important;margin:0!important;box-shadow:none!important}',
    '§ .arow{margin:6px 0 4px!important;gap:5px!important}',
    '§ .arow .gbtn{flex:0 0 38%!important;max-width:42%!important;padding:8px 6px!important;font-size:12px!important;border-radius:10px!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:5px;line-height:1.15;text-align:left}','§ .arow .gbtn .gmi{margin:0!important;flex:none}',
    '§ .arow .go{padding:8px 10px!important;font-size:13px!important;border-radius:10px!important}',
    '§ .mzr{flex-wrap:nowrap!important;align-items:center!important;gap:6px!important;padding:4px 8px!important;margin:0 0 6px!important;font-size:12px!important}',
    '§ .mzr>b{flex:none;font-size:14px!important;letter-spacing:0!important}','§ .mzr>span{flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px!important;font-weight:600}',
    '§ .mzr>.bno{flex:none;font-size:11px!important;padding:3px 6px!important}',
    '§ .mzr>.plus{flex:none;position:static!important;width:28px!important;height:28px!important;padding:0!important;font-size:18px!important;border-radius:8px!important;margin-left:0!important}',
    '§ .bn[style*=\"--bk\"]{background:color-mix(in srgb,var(--bk) 16%,var(--card))!important;border:1.5px solid var(--bk)!important;font-weight:700}',
    '§ .pcall{background:#3f9b64!important;border:0!important;color:#fff!important;border-radius:10px!important}',
    '§ .dts{background:var(--gl)!important;border:1px solid var(--line)!important;color:var(--fg)!important;border-radius:10px!important;box-shadow:none!important}',
    '§ .card.last{outline:3px solid #8b5cf6!important;outline-offset:1px;box-shadow:0 0 0 5px rgba(139,92,246,.22)!important}',
    '§ .gobtn.lastbtn{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px;height:44px;width:auto!important;padding:0 12px!important;border:0!important;border-radius:10px!important;background:linear-gradient(135deg,#a78bfa,#7c3aed)!important;color:#fff!important;line-height:1.05;box-shadow:0 3px 8px -2px rgba(124,58,237,.6)!important}',
    '§ .gobtn.lastbtn small{font-size:8.5px;font-weight:800;letter-spacing:.5px;opacity:.92}',
    '§ .gobtn.lastbtn b{font-size:13px;font-weight:900;white-space:nowrap}',
    '§ .isyrow>.lastbtn{position:absolute!important;top:10px;right:62px;margin:0!important}',
    '§ .card.last .isyrow{padding-right:172px}',
    '§ .gw{grid-column:2;grid-row:1 / span 2;align-self:center;display:flex;gap:6px;align-items:center}',
    '§ .cmp .gobtn.lastbtn{height:38px}',
    '§ .sec.day{background:linear-gradient(90deg,#1d4a8a,#2c66b8)!important;color:#fff!important;border:0!important;border-left:6px solid #8cc0ff!important;box-shadow:0 3px 10px -3px rgba(44,102,184,.7)!important;margin-top:14px!important;letter-spacing:.04em}',
    '§ .sec.prj{background:linear-gradient(90deg,#17636b,#238a93)!important;color:#fff!important;border:0!important;border-left:6px solid #7fe0e8!important;box-shadow:0 3px 10px -3px rgba(35,138,147,.7)!important;margin-top:14px!important;letter-spacing:.04em}',
    '§ .card.last{margin-top:14px!important;margin-bottom:14px!important}',
    '§ .card.last .isyrow{padding-top:12px!important;padding-bottom:12px!important;min-height:76px;box-sizing:border-box}',
    '§ .isyrow>.lastbtn{top:50%!important;transform:translateY(-50%)}',
    '§ .card:not(.cmp) .lastbtn{display:none!important}',
    '§ .card.last:not(.cmp) .isyrow{padding-right:0!important}'
  ].join('\n').replace(/§/g, ':root:root:root:root:root:root');

  function txt(el) {
    return (el.innerText || el.textContent || '').replace(/[\t\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function fold(s) {
    return s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  // Başlık satırı "Adres" sütununu içeren tabloyu bulur, veri satırlarını aynı sütun sayısına göre toplar.
  function extract() {
    var tabs = [].slice.call(document.querySelectorAll('table'));
    var hcells = null, hrow = null;
    for (var a = 0; a < tabs.length && !hcells; a++) {
      var rs = tabs[a].rows;
      for (var i = 0; i < Math.min(rs.length, 8); i++) {
        var cs = [].map.call(rs[i].cells, txt);
        if (cs.length >= 5 && cs.some(function (c) { return fold(c) === 'adres'; })) {
          hcells = cs; hrow = rs[i]; break;
        }
      }
    }
    if (!hcells) return null;

    var n = hcells.length, best = [], bestOrtak = [], dataTable = null, hf = hcells.map(fold).join('|');
    tabs.forEach(function (t) {
      var rows = [], ortak = [];
      for (var i = 0; i < t.rows.length; i++) {
        var r = t.rows[i];
        if (r === hrow || r.cells.length !== n) continue;
        var cs = [].map.call(r.cells, txt);
        if (cs.filter(Boolean).length < 2) continue;
        if (cs.map(fold).join('|') === hf) continue;
        rows.push(cs);
        // Terminal sütunundaki iki cihazlı simge (bank_ortak.png) ortak POS işini belirtir.
        ortak.push(!!r.querySelector('img[src*="bank_ortak" i]'));
      }
      if (rows.length > best.length) { best = rows; bestOrtak = ortak; dataTable = t; }
    });
    return { head: hcells, rows: best, ortak: bestOrtak, header: hrow.closest('table'), table:dataTable };
  }

  var APP = "<!DOCTYPE html>\n<html lang=\"tr\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<meta name=\"format-detection\" content=\"telephone=yes\">\n<title>TEKNODESK</title>\n<meta name=\"claude:search\" content=\"Saha iş emirlerini listeleyen, haritada açan ve SLA başlangıç ile bitiş tarih ve saatini kartın üstünde gösteren iş emri takip sayfası. Liste xls ya da yapıştırma ile eklenir; arıza, kurulum ve geri alım işleri ayrılır. Sıvı cam görünümlüdür, açık ve koyu temayı destekler.\">\n<style>\n:root{--bg:#f4f5f7;--card:#fff;--fg:#1b1f24;--mut:#667;--line:#d8dce2;--blue:#0b57d0;--red:#d92d20;--redbg:#fff1f0;--ok:#16794c;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]){--bg:#101215;--card:#1b1f24;--fg:#eceff3;--mut:#9aa3ad;--line:#333a42;--blue:#6ea8ff;--red:#ff6b5e;--redbg:#2b1715;--ok:#4cc38a;color-scheme:dark}}\n:root[data-theme=\"dark\"]{--bg:#101215;--card:#1b1f24;--fg:#eceff3;--mut:#9aa3ad;--line:#333a42;--blue:#6ea8ff;--red:#ff6b5e;--redbg:#2b1715;--ok:#4cc38a;color-scheme:dark}\n*{box-sizing:border-box}\nhtml,body,#list{overflow-anchor:none}html{scroll-padding-top:env(safe-area-inset-top,0px)}\nbody{margin:0;background:var(--bg);color:var(--fg);font:16px/1.4 -apple-system,system-ui,\"Segoe UI\",Roboto,sans-serif;padding:12px;max-width:640px;margin-inline:auto}\nh1{font-size:20px;margin:4px 0 10px}\ndetails{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px}\nsummary{font-weight:600;cursor:pointer}\ntextarea{width:100%;height:90px;margin-top:8px;font-size:14px;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:8px}\ninput[type=file]{margin-top:8px;max-width:100%}\nbutton,.btn{font:inherit;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:10px;padding:8px 12px;cursor:pointer;text-decoration:none;display:inline-block}\n.pri{background:var(--blue);border-color:var(--blue);color:#fff}\n.tabs,.chips{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}\n.tabs button.on,.chips button.on{background:var(--blue);border-color:var(--blue);color:#fff}\n.chips button{padding:5px 10px;font-size:14px;border-radius:999px}\n.msg{font-size:14px;color:var(--mut);margin:6px 0;min-height:18px}\n.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin:10px 0}\n.card.bank{border:3px solid var(--red);background:var(--redbg)}\n.card.kur{background:#e1d4f8;box-shadow:inset 6px 0 0 #8b5cf6}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .card.kur{background:#2e2254}}\n:root[data-theme=\"dark\"] .card.kur{background:#2e2254}\n.card.ari{background:#d6e6fb;box-shadow:inset 6px 0 0 #2f7de1}\n.card.ger{background:#d5f2dc;box-shadow:inset 6px 0 0 #2fa35a}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .card.ari{background:#1a2f52}:root:not([data-theme=\"light\"]) .card.ger{background:#173a24}}\n:root[data-theme=\"dark\"] .card.ari{background:#1a2f52}\n:root[data-theme=\"dark\"] .card.ger{background:#173a24}\n.card.vip{border:3px solid var(--red);background:#fde6ee}\n.card.onc{border:4px solid #f59e0b;background:#ffefd6}\n.warn{background:#f59e0b;color:#1b1f24;font-weight:800;border-radius:8px;padding:6px 10px;margin-bottom:8px}\n.btn.call{background:#e0f3e8;color:#1f5f3b;border-color:#bfe3cd}\n.btn.yc{background:#f4ead2;color:#5a4516;border-color:#e6d6aa;font-weight:600}\n.btn.yc.copied{background:#d4eddf;border-color:#b3dcc3;color:#245c3c}\n.btn.yb{display:block;text-align:center;font-size:17px;padding:14px 10px;border-radius:12px;margin:0 0 6px}\n.prow{display:flex;gap:6px;margin:6px 0}\n.prow>*{display:flex;flex:none;align-items:center;justify-content:center;gap:5px;box-sizing:border-box;min-height:44px;padding:4px 6px!important;white-space:nowrap}\n.prow .pno{flex:1 0 auto;padding:4px!important;font-size:clamp(15px,4.8vw,19px);font-weight:800}\n.prow .wa{width:44px;background:#1f9d55!important;border-color:#1f9d55!important;color:#fff!important}\n.prow .wa svg{width:23px;height:23px}\n.prow .call{min-width:62px}\n.prow .call svg{width:17px;height:17px}\n.gh{font-weight:700;font-size:14px;margin:14px 2px 2px;color:var(--mut)}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .btn.yc{background:#3a3322;color:#f0dfb0;border-color:#5a4e30}:root:not([data-theme=\"light\"]) .btn.yc.copied{background:#264232;border-color:#37604a;color:#bfe8cf}}\n:root[data-theme=\"dark\"] .btn.yc{background:#3a3322;color:#f0dfb0;border-color:#5a4e30}\n:root[data-theme=\"dark\"] .btn.yc.copied{background:#264232;border-color:#37604a;color:#bfe8cf}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .card.vip{background:#3a2230}:root:not([data-theme=\"light\"]) .card.onc{background:#3a2a14}:root:not([data-theme=\"light\"]) .btn.call{background:#1f3329;color:#bfe8cf;border-color:#2f5742}}\n:root[data-theme=\"dark\"] .card.vip{background:#3a2230}\n:root[data-theme=\"dark\"] .card.onc{background:#3a2a14}\n:root[data-theme=\"dark\"] .btn.call{background:#1f3329;color:#bfe8cf;border-color:#2f5742}\n.card.done{opacity:.6}\n.top{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:var(--mut);margin-bottom:6px}\n.tip{font-weight:700;color:var(--fg);text-transform:uppercase}\n.tbar{color:var(--mut);font-weight:700;text-transform:uppercase;letter-spacing:.5px;font-size:13px;margin-bottom:4px}\n.isy{font-weight:700;font-size:18px;word-break:break-word}\n.isyrow{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:6px}\n.isyrow button{flex:none}\n.copied{background:#d4eddf;border-color:#b3dcc3;color:#245c3c}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .copied{background:#26423200;background:#264232;border-color:#37604a;color:#bfe8cf}}\n:root[data-theme=\"dark\"] .copied{background:#264232;border-color:#37604a;color:#bfe8cf}\n.mal{background:#f5a524;color:#1b1f24;border-radius:6px;padding:1px 6px;font-size:12px;margin-left:6px}\n.band{background:var(--red);color:#fff;font-weight:700;border-radius:8px;padding:6px 10px;margin-bottom:8px}\n.mus{font-size:13px;color:var(--mut);margin-bottom:2px}\n.bn{display:inline-block;font-weight:700;font-size:15px;padding:3px 10px;border-radius:999px;background:rgba(127,127,127,.2);color:var(--fg)}\n.go{display:block;text-align:center;background:#e4ecf8;color:#24406e;border:1px solid #c9d8ef;font-weight:500;border-radius:10px;padding:6px 8px;margin:0;text-decoration:none;font-size:12px;line-height:1.3;text-align:left;flex:1 1 auto;min-width:0;word-break:break-word}\n.arow{display:flex;gap:6px;align-items:stretch;margin:8px 0 6px}\n.btn.yb2{flex:none;display:flex;align-items:center;text-align:center;font-size:13px;line-height:1.2;font-weight:700;padding:6px 10px;border-radius:10px;max-width:38%}\n.sec{font-weight:800;font-size:17px;letter-spacing:.5px;border-radius:10px;padding:10px 14px;margin:14px 0 6px;color:#fff}\n.cats{display:flex;gap:8px;margin:8px 0}\n.cats button{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;font-weight:800;font-size:13px;letter-spacing:.3px;padding:10px 6px;border-radius:12px;border:2px solid;line-height:1.1}\n.cats button b{font-size:28px;font-variant-numeric:tabular-nums}\n.cats .d{border-color:var(--blue);color:var(--blue);background:rgba(11,87,208,.08)}\n.cats .p{border-color:#06b6d4;color:#22b8cf;background:rgba(6,182,212,.10)}\n.cats .d.on{background:#0b57d0;border-color:#0b57d0;color:#fff}\n.cats .p.on{background:#0e7490;border-color:#0e7490;color:#fff}\n\n\n.sec.day{background:#0b57d0}\n.sec.prj{background:#0e7490;margin-top:28px}\n.sec small{font-weight:600;opacity:.85;letter-spacing:0}\n.pj{background:#0e7490;color:#fff;border-radius:6px;padding:1px 6px;font-size:12px;margin-left:6px;text-transform:none}\n.card.proje{border:2px dashed #06b6d4!important;background:rgba(6,182,212,.22)!important;box-shadow:inset 6px 0 0 #06b6d4!important}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .go{background:#253347;color:#cfe0ff;border-color:#34475f}}\n:root[data-theme=\"dark\"] .go{background:#253347;color:#cfe0ff;border-color:#34475f}\n.bigfile{display:block;text-align:center;padding:28px 12px;margin-top:10px;font-size:20px;font-weight:700;border:2px dashed var(--line);border-radius:14px;background:var(--bg);cursor:pointer}\n.sr{display:flex;align-items:center;gap:8px;margin-bottom:10px}\n.sr input{flex:1;min-width:0;font-size:17px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--fg)}\n#cnt{font-weight:700;white-space:nowrap}\n.hd{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}\n.hd h1{margin:4px 0}\n.row{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}\n.sm{font-size:13px;padding:6px 10px}\n.ac{font-size:16px;font-weight:700;line-height:1.35;margin:8px 0;padding:8px 10px;border-left:4px solid var(--blue);background:rgba(127,127,127,.12);border-radius:8px;white-space:pre-wrap;word-break:break-word}\n.sub{border-top:1px dashed var(--line);margin-top:8px;padding-top:8px;font-size:14px}\n.sub b{display:block;margin-bottom:4px}\n.q{font-size:13px;color:var(--mut);margin-bottom:4px}\n.st{display:flex;gap:6px;margin-top:10px}\n.st button{flex:1;font-weight:600}\n.ok{color:var(--ok)}\n.foot{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}\n.tag{background:var(--line);border-radius:6px;padding:1px 6px;font-size:12px;margin-left:6px}\n\n.sla{display:flex;align-items:center;gap:8px;border:2px solid var(--line);border-radius:10px;padding:5px 8px;margin:0 0 6px;background:rgba(127,127,127,.08)}\n.sla .slag{flex:1 1 auto;min-width:0}\n.sla .slar{flex:none;max-width:38%;text-align:center;font-size:12px;line-height:1.2;font-weight:800;border-radius:10px;padding:4px 8px;color:#fff;background:var(--blue)}\n.sla .slag{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:center}\n.sla .slag.one{grid-template-columns:1fr}\n.sla .slag small{display:inline;font-size:10px;font-weight:700;color:var(--mut);margin-right:4px}\n.sla .slag b{display:inline;font-size:22px;line-height:1.1;font-weight:800;font-variant-numeric:tabular-nums}\n.sla .slag i{display:block;font-style:normal;font-size:12px;font-weight:600;color:var(--fg);opacity:.75}\n.sla .slag .arr{font-size:16px;color:var(--mut)}\n.sla .slag div:last-child{text-align:right}\n.sla .slag.one div:last-child{text-align:left}\n.sla.ok{border-color:#16794c;background:rgba(22,121,76,.12)}.sla.ok .slar{background:#16794c}\n.sla.soon{border-color:#f59e0b;background:rgba(245,158,11,.16)}.sla.soon .slar{background:#f59e0b;color:#1b1f24}\n.sla.over{border-color:#d92d20;background:rgba(217,45,32,.14)}.sla.over .slar{background:#d92d20}\n.sla.fut{border-color:#0b57d0;background:rgba(11,87,208,.10)}.sla.fut .slar{background:#0b57d0}\n/* ---- sıvı cam katmanı ---- */\n:root{--g1:#bcd6ff;--g2:#e8cfff;--g3:#bff3e3;--gl:rgba(255,255,255,.5);--gl2:rgba(255,255,255,.4);--gl-bd:rgba(255,255,255,.8);--gl-hi:rgba(255,255,255,.95);--gl-sh:rgba(40,60,110,.3);--under:rgba(255,255,255,.42)}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]){--g1:#1d3a8a;--g2:#4a2390;--g3:#0e5a62;--gl:rgba(255,255,255,.08);--gl2:rgba(18,22,30,.55);--gl-bd:rgba(255,255,255,.18);--gl-hi:rgba(255,255,255,.3);--gl-sh:rgba(0,0,0,.6);--under:rgba(255,255,255,.05)}}\n:root[data-theme=\"dark\"]{--g1:#1d3a8a;--g2:#4a2390;--g3:#0e5a62;--gl:rgba(255,255,255,.08);--gl2:rgba(18,22,30,.55);--gl-bd:rgba(255,255,255,.18);--gl-hi:rgba(255,255,255,.3);--gl-sh:rgba(0,0,0,.6);--under:rgba(255,255,255,.05)}\nbody::before{content:\"\";position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(60vmax 60vmax at 8% 0%,var(--g1),transparent 62%),radial-gradient(55vmax 55vmax at 100% 38%,var(--g2),transparent 62%),radial-gradient(60vmax 60vmax at 15% 100%,var(--g3),transparent 62%)}\n.topbar{position:sticky;top:env(safe-area-inset-top,0px);z-index:20;margin:-12px -12px 10px;padding:12px 12px 8px;background:var(--gl2);-webkit-backdrop-filter:blur(22px) saturate(1.8);backdrop-filter:blur(22px) saturate(1.8);border-bottom:1px solid var(--gl-bd);border-radius:0 0 24px 24px;box-shadow:inset 0 -1px 0 rgba(255,255,255,.12),0 12px 30px -16px var(--gl-sh)}\n.topbar .hd{margin-bottom:8px}\n.topbar .sr{margin-bottom:0}\n@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.topbar{background:var(--bg)}}\n.sr input{background:var(--gl);border:1px solid var(--gl-bd);border-radius:999px;padding:11px 16px;box-shadow:inset 0 1px 0 var(--gl-hi),inset 0 2px 8px rgba(0,0,0,.06)}\ndetails,.bigfile,textarea{background:var(--gl);border:1px solid var(--gl-bd);border-radius:20px;box-shadow:inset 0 1px 0 var(--gl-hi),0 10px 28px -14px var(--gl-sh)}\ntextarea{border-radius:14px}\n.card{border-radius:22px;border-color:var(--gl-bd)}\n.card.card{--tint:transparent;background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,0) 48%),linear-gradient(var(--tint),var(--tint)),linear-gradient(var(--under),var(--under))!important;box-shadow:inset 5px 0 0 var(--stripe,transparent),inset 0 1px 0 var(--gl-hi),0 14px 30px -16px var(--gl-sh)!important}\n.card.bank{--tint:rgba(217,45,32,.2)}\n.card.kur{--tint:rgba(139,92,246,.3);--stripe:#8b5cf6}\n.card.ari{--tint:rgba(47,125,225,.3);--stripe:#2f7de1}\n.card.ger{--tint:rgba(47,163,90,.28);--stripe:#2fa35a}\n.card.vip{--tint:rgba(236,72,153,.22)}\n.card.onc{--tint:rgba(245,158,11,.3)}\n.card.proje{--tint:rgba(6,182,212,.26);--stripe:#06b6d4}\nbutton:not(.pri),.btn:not(.pri){background:var(--gl);border-color:var(--gl-bd);border-radius:14px;box-shadow:inset 0 1px 0 var(--gl-hi),0 6px 16px -8px var(--gl-sh)}\nbutton,.btn{transition:transform .4s cubic-bezier(.34,1.56,.64,1),box-shadow .2s,background .2s;-webkit-tap-highlight-color:transparent}\nbutton:active,.btn:active{transform:scale(.94)}\n@media (hover:hover){button:hover,.btn:hover{transform:scale(1.03)}}\n@media (prefers-reduced-motion:reduce){button,.btn{transition:none}button:active,.btn:active,button:hover,.btn:hover{transform:none}}\n.pri{background:linear-gradient(180deg,rgba(255,255,255,.3),rgba(255,255,255,0) 55%),var(--blue);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 8px 20px -8px var(--blue)}\n.btn.call{background:var(--gl)!important;color:var(--fg)!important}\n.btn.yc{background:var(--gl)!important;color:var(--fg)!important}\n.go{background:var(--gl)!important;color:var(--fg)!important;border-color:var(--gl-bd)!important;box-shadow:inset 0 1px 0 var(--gl-hi)}\nbutton.copied,.copied,.btn.yc.copied{background:rgba(34,197,94,.34)!important}\n.chips button{border-radius:999px}\n.chips button.on{box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 6px 18px -6px var(--blue)}\n.cats button{border-radius:20px;box-shadow:inset 0 1px 0 var(--gl-hi),0 10px 24px -14px var(--gl-sh)}\n.cats .d{background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,0) 60%),linear-gradient(rgba(11,87,208,.14),rgba(11,87,208,.14))}\n.cats .p{background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,0) 60%),linear-gradient(rgba(6,182,212,.14),rgba(6,182,212,.14))}\n.cats .d.on{background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,0) 55%),linear-gradient(135deg,#0b57d0,#4f8dff);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 10px 26px -8px rgba(11,87,208,.8)}\n.cats .p.on{background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,0) 55%),linear-gradient(135deg,#0e7490,#22d3ee);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 10px 26px -8px rgba(6,182,212,.8)}\n.sec{border-radius:16px;border:1px solid rgba(255,255,255,.35);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 10px 24px -10px rgba(0,0,0,.5)}\n.sec.day{background:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,0) 55%),linear-gradient(135deg,#0b57d0,#3b82f6)}\n.sec.prj{background:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,0) 55%),linear-gradient(135deg,#0e7490,#22d3ee)}\n.sla{border-radius:16px;box-shadow:inset 0 1px 0 var(--gl-hi)}\n.sla .slar{box-shadow:inset 0 1px 0 rgba(255,255,255,.5)}\n.sla .slag{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:4px;text-align:left}\n.sla .slar{max-width:26%;font-size:11px}\n.sla .slr{display:flex;flex-wrap:nowrap;align-items:center;justify-content:flex-start;gap:4px;text-align:left;white-space:nowrap}\n.sla .lb{flex:none;min-width:60px;text-align:center;font-size:10px;font-weight:800;letter-spacing:.3px;color:#fff;border-radius:8px;padding:3px 6px}\n.sla .lb.s{background:#16a34a}.sla .lb.e{background:#dc2626}\n.sla .slr b.dt{font-size:13px;font-weight:800;font-variant-numeric:tabular-nums}\n.sla .slr b.tm{font-size:15px;font-weight:800;font-variant-numeric:tabular-nums}\n.sla .slr b.tm.s{color:#16a34a}.sla .slr b.tm.e{color:#dc2626}\n.sla .slr b.mt{opacity:.45}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .sla .slr b.tm.s{color:#4ade80}:root:not([data-theme=\"light\"]) .sla .slr b.tm.e{color:#f87171}}\n:root[data-theme=\"dark\"] .sla .slr b.tm.s{color:#4ade80}\n:root[data-theme=\"dark\"] .sla .slr b.tm.e{color:#f87171}\n.ids{display:inline-flex;flex-wrap:wrap;gap:2px 10px;font-size:12px;font-weight:600;color:var(--fg);opacity:.9}\n.ids span{white-space:nowrap;user-select:all;-webkit-user-select:all}\n.bn{display:inline-flex;align-items:center}\n.bl{height:18px;width:auto;background:#fff;border-radius:6px;padding:2px 6px;margin-right:6px}\n.ids i{font-style:normal;font-size:10px;font-weight:800;color:var(--mut);margin-right:3px}\n.mzr{display:flex;gap:8px;align-items:baseline;margin:0 0 6px;padding:6px 10px;border-radius:12px;background:rgba(245,165,36,.18);border:1px solid rgba(245,165,36,.5);font-size:14px;font-weight:600;word-break:break-word}\n.mzr b{flex:none;font-size:11px;letter-spacing:.4px;color:#b45309}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .mzr b{color:#fbbf24}}\n:root[data-theme=\"dark\"] .mzr b{color:#fbbf24}\n.tbar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:6px}\n.tb{display:inline-flex;align-items:center;gap:4px;font-weight:800;font-size:13px;letter-spacing:.4px;text-transform:uppercase;color:#fff;border-radius:12px;padding:6px 12px;white-space:nowrap;background:linear-gradient(180deg,rgba(255,255,255,.3),rgba(255,255,255,0) 55%),linear-gradient(var(--tbc,#64748b),var(--tbc,#64748b));box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 6px 14px -6px var(--tbc,#000)}\n.tb.kur{--tbc:#8b5cf6}.tb.ari{--tbc:#2f7de1}.tb.ger{--tbc:#2fa35a}\n.bn{white-space:nowrap;font-size:14px;padding:5px 10px;border-radius:12px;background:var(--gl);border:1px solid var(--gl-bd);box-shadow:inset 0 1px 0 var(--gl-hi)}\n.sbp{background:var(--red);color:#fff;border-radius:10px;padding:5px 9px;font-size:12px;font-weight:800;white-space:nowrap}\n.mal{margin-left:0}\n.pj{margin-left:0;max-width:55%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.ac{border-left:4px solid var(--stripe,rgba(127,127,127,.4))}\ndetails.flt{background:none;border:0;box-shadow:none;padding:0;margin:2px 0 8px;border-radius:0}\n.flt summary{list-style:none;display:flex;align-items:center;justify-content:center;gap:4px;width:56px;height:28px;margin:0 auto;border-radius:999px;background:var(--gl);border:1px solid var(--gl-bd);box-shadow:inset 0 1px 0 var(--gl-hi);color:var(--mut);cursor:pointer}\n.flt summary::-webkit-details-marker{display:none}\n.flt summary::before{content:\"▾\";font-size:16px}\n.flt[open] summary::before{content:\"▴\"}\n.flt.act summary::after{content:\"●\";color:var(--blue);font-size:9px}\n.flt .chips{margin-top:10px}\n.newb{display:flex;align-items:center;gap:8px;width:100%;margin:6px 0;border:0;border-radius:14px;padding:9px 12px;background:linear-gradient(135deg,#f97316,#ef4444);color:#fff;font:800 15px system-ui,sans-serif;box-shadow:0 4px 14px rgba(239,68,68,.35);text-align:left}#newb{position:relative}#newb .newb.newb{padding-right:52px!important}#newb .newx.newx{position:absolute!important;top:-4px;right:0;display:flex!important;justify-content:center!important;width:48px!important;height:calc(100% + 8px)!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important}html[data-ts-theme=light] #newb .newx.newx{color:#0f3f5f!important}.newx svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}#list .card.ts-yakinda:not(.last){outline:2px solid #93e9c6!important;outline-offset:1px;margin-top:12px!important;margin-bottom:12px!important}html[data-ts-theme=light] #list .card.ts-yakinda:not(.last){outline-color:#2f9c78!important}.newb small{margin-left:auto;font-size:11px;font-weight:700;opacity:.9}.newb.on{outline:3px solid rgba(255,255,255,.75)}.newb .bell{display:inline-block;animation:bellr 1.8s ease-in-out infinite;transform-origin:50% 0}@keyframes bellr{0%,60%,100%{transform:rotate(0)}10%{transform:rotate(14deg)}20%{transform:rotate(-12deg)}30%{transform:rotate(8deg)}40%{transform:rotate(-6deg)}}@media (prefers-reduced-motion:reduce){.newb .bell{animation:none}}.card.isnew{box-shadow:0 0 0 3px #f97316,0 6px 18px rgba(249,115,22,.3)}.newtag{display:inline-block;margin:0 0 6px;padding:3px 10px;border-radius:999px;background:linear-gradient(135deg,#f97316,#ef4444);color:#fff;font:800 12px system-ui,sans-serif}\n/* SLA v6: tarih+saat yan yana, geri sayım */.sla,.sla.ok,.sla.soon,.sla.over,.sla.fut{--sc:#16794c;--sb:rgba(22,121,76,.13);display:flex;align-items:stretch;gap:10px;padding:6px 6px 6px 10px;margin:0 0 6px;border:0;border-left:4px solid var(--sc);border-radius:12px;background:rgba(127,127,127,.07);box-shadow:none}.sla.soon{--sc:#b45309;--sb:rgba(217,119,6,.15)}.sla.over{--sc:#c62828;--sb:rgba(220,38,38,.13)}.sla.fut{--sc:#1d4ed8;--sb:rgba(37,99,235,.12)}@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .sla.ok{--sc:#4ade80}:root:not([data-theme=\"light\"]) .sla.soon{--sc:#fbbf24}:root:not([data-theme=\"light\"]) .sla.over{--sc:#f87171}:root:not([data-theme=\"light\"]) .sla.fut{--sc:#60a5fa}}:root[data-theme=\"dark\"] .sla.ok{--sc:#4ade80}:root[data-theme=\"dark\"] .sla.soon{--sc:#fbbf24}:root[data-theme=\"dark\"] .sla.over{--sc:#f87171}:root[data-theme=\"dark\"] .sla.fut{--sc:#60a5fa}.sla .slag{flex:1 1 auto;min-width:0;display:grid;grid-template-columns:auto auto 1fr;column-gap:6px;row-gap:4px;align-items:center;justify-content:start;text-align:left}.sla .slr{display:contents}.sla .lb,.sla .lb.s,.sla .lb.e{width:auto;min-width:0;padding:0;background:none;color:var(--mut);font-size:9px;font-weight:800;letter-spacing:.4px;text-align:left;border-radius:0;box-shadow:none}.sla .slr b.dt{font-size:13px;font-weight:600;opacity:.85;white-space:nowrap}.sla .slr b.tm{font-size:16px;font-weight:800;justify-self:start;white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--fg)!important}.sla .slr b.tm.e{color:var(--sc)!important}.sla .slar,.sla.ok .slar,.sla.soon .slar,.sla.over .slar,.sla.fut .slar{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:96px;max-width:none;margin:0;padding:4px 10px;border-radius:10px;background:var(--sb);color:var(--sc);box-shadow:none;text-align:center;line-height:1.1}.sla .slar small{display:block;font-size:9px;font-weight:800;letter-spacing:.6px;opacity:.9}.sla .slar b{display:block;font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;font-feature-settings:'tnum';white-space:nowrap}\n.gorow{margin:6px 0 2px}.gobtn{width:100%;border:0;border-radius:12px;padding:11px 10px;background:#0b57d0;color:#fff;font:800 15px system-ui,sans-serif}.gobtn:active{transform:scale(.98)}\n.card{content-visibility:auto;contain-intrinsic-size:auto 300px}html.ts-jump .card{content-visibility:visible}.topbar{-webkit-backdrop-filter:blur(10px)!important;backdrop-filter:blur(10px)!important}\n.top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 0}.gobtn{width:auto;flex:none;padding:7px 14px;font-size:13px;border-radius:10px}.row .btn.gbtn,.row button.sm{flex:none;padding:5px 10px;font-size:12px}.dt2{margin:6px 0}.dt2 summary{cursor:pointer;list-style:none;padding:8px 10px;border-radius:10px;background:rgba(127,127,127,.12);font-size:13px;font-weight:600;line-height:1.3}.dt2 summary::-webkit-details-marker{display:none}.dt2 summary:before{content:'▸ '}.dt2[open] summary:before{content:'▾ '}.dt2[open] summary{margin-bottom:6px}.acl{color:var(--red,#c0392b);font-weight:800;letter-spacing:.3px}.flt>summary{display:none!important}.flt:not([open]){margin:0!important}.cats .fltb{flex:none;width:34px;height:30px;padding:0;align-self:center;border-radius:999px;font-size:16px;font-weight:700}.cats .tot{flex:.85;border-color:#16a34a;color:#16a34a;background:rgba(22,163,74,.10)}.cats .tot.on{background:#15803d;border-color:#15803d;color:#fff}.sr .sw{flex:none;width:54px;height:32px;padding:0!important;border:0!important;border-radius:999px!important;position:relative;background:#c5cbd3!important;box-shadow:inset 0 1px 3px rgba(0,0,0,.3)!important;transition:background .2s}.sr .sw i{position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.35);transition:transform .2s;font-style:normal;font-size:17px;font-weight:800;line-height:26px;text-align:center;color:#8a929c}.sr .sw.on{background:#34c759!important}.sr .sw.on i{transform:translateX(22px);color:#34c759}.card.cmp{padding:6px 8px!important;margin:5px 0!important;border-radius:14px!important}.cmr{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:nowrap}.cmr .isy{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px!important;font-weight:700;margin:0!important}.cmp .cpl{flex:none;display:flex;gap:4px;align-items:center}.cmp .cpl>span{font-size:11px!important;padding:3px 7px!important;margin:0!important;white-space:nowrap;border-radius:999px!important;letter-spacing:0!important}.cmp .gobtn.plus{flex:none;width:38px!important;height:38px!important;font-size:24px!important}.cmp .sla{display:inline-flex!important;flex:none;margin:0!important;padding:0!important;border:0!important;background:none!important}.cmp .sla .slar{padding:3px 7px!important;font-size:11px!important;border-radius:999px!important;max-width:none!important;white-space:nowrap}.cmp .sla .slar small{display:none!important}.dtw{margin:6px 0}.dtr{display:flex;gap:8px;align-items:stretch}.dts{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:6px;height:42px;padding:0 12px;text-align:left;font-size:13px;font-weight:600;border-radius:10px}.dts span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dts::before{content:'▸';flex:none}.dts.open::before{content:'▾'}.pcall{flex:none;width:52px;height:42px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;padding:0;margin:0;border-radius:10px;cursor:pointer;text-decoration:none;background:#3f9b64;border:0;color:#fff}.pcall svg{width:20px;height:20px}.dtc{margin-top:6px;padding:8px 10px;border-radius:10px;background:rgba(127,127,127,.10)}.dtc[hidden]{display:none}.gmi{height:16px;width:16px;vertical-align:-3px;margin-right:5px}.ymi{height:16px;width:16px;vertical-align:-3px;margin-right:6px}.mrc{color:#b45309}.mzr b.mzi{color:#3f9b64!important}.mzr b.mzi svg{width:18px;height:18px;display:block}\n.bno{font:800 16px ui-monospace,Menlo,monospace;letter-spacing:.5px;padding:7px 12px;border-radius:10px;font-variant-numeric:tabular-nums}.dev{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:4px 0;padding:6px 10px;border-radius:10px;background:rgba(127,127,127,.12)}.dn{font-weight:800;font-size:14px;min-width:0;word-break:break-word}.dn i{display:block;font-style:normal;font-weight:500;font-size:11px;opacity:.7}.dsn{flex:none;font-size:12px;padding:5px 9px}.arow .gbtn{flex:0 0 38%;max-width:44%;display:flex;align-items:center;justify-content:center;text-align:center;padding:14px 8px;font-size:13px;line-height:1.2;font-weight:700}.arow .go{display:flex;align-items:center;padding:14px 10px;font-size:13px}\n.tbar .bno{font-size:13px;padding:4px 8px}button.gobtn{background:#0b57d0!important;color:#fff!important;border:0!important}.plus{flex:none;width:46px;height:46px;padding:0;border-radius:12px;font-size:28px;font-weight:800;line-height:1}.bkr{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 0;border-top:1px solid rgba(127,127,127,.2)}.bkr b{flex:1 1 100%;font-size:13px}.bkr small{font-weight:500;opacity:.7}.bkr .sm{font-size:12px;padding:4px 8px}/* LITE: hafif grafik */.lite body::before{display:none}.lite body{background:var(--bg)}.lite *{box-shadow:none!important;text-shadow:none!important;transition:none!important;animation:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}.lite .topbar{background:var(--bg)}.lite .card.card{background:#f3f5fa!important;border-left:6px solid var(--stripe,#cbd5e1)}.lite .card.kur{background:#e6defb!important}.lite .card.ari{background:#d8e8fb!important}.lite .card.ger{background:#d9f1e2!important}.lite .card.vip{background:#fde6ee!important}.lite .card.onc{background:#ffefd6!important}.lite .card.proje{background:#d6f3f7!important}.lite .card.isnew{outline:3px solid #f97316}.lite button:not(.pri):not(.gobtn),.lite .btn:not(.pri){background:rgba(127,127,127,.18)}@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]).lite .card.card{background:#1b2130!important}:root:not([data-theme=\"light\"]).lite .card.kur{background:#2a2250!important}:root:not([data-theme=\"light\"]).lite .card.ari{background:#1a2f52!important}:root:not([data-theme=\"light\"]).lite .card.ger{background:#173a28!important}:root:not([data-theme=\"light\"]).lite .card.vip{background:#3a2230!important}:root:not([data-theme=\"light\"]).lite .card.onc{background:#3a2a14!important}:root:not([data-theme=\"light\"]).lite .card.proje{background:#12383f!important}}\n.bkrow{margin:4px 0}.bkrow .gobtn{width:100%;padding:10px;font-size:14px}\n.card .job-details{min-height:44px;text-align:left}.card.cmp .cmr{display:grid;grid-template-columns:minmax(0,1fr) auto}.cmr .job-details{white-space:normal;overflow-wrap:anywhere}.cmp .cmm{grid-column:1;display:flex;flex-wrap:wrap;gap:4px}.cmp .gw{grid-column:2;grid-row:1/3}.cmp .sla .slar small{display:inline!important;margin-right:4px}.cmp .gobtn.plus{width:44px!important;height:44px!important}\n.job-refs button,.job-refs button *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none}\n.optag{display:inline-block;float:right;margin:1px 0 0 8px;padding:1px 7px;border-radius:999px;background:#1f5d4c;color:#c9f5e4;font:800 11px/1.6 system-ui,sans-serif;letter-spacing:.02em;vertical-align:middle;white-space:nowrap}\n/* Açık iş kartında ortak yüzey, yazı ve boşluklar. */\n#list#list .card:not(.cmp){padding:12px!important;border-radius:14px!important;box-shadow:none!important}\n#list#list .card:not(.cmp) .tbar{gap:6px!important;margin:6px 0 10px!important}\n#list#list .card:not(.cmp) .tbar::before{display:none!important}\n#list#list .card:not(.cmp) .tbar>.newtag{order:99;margin:0 0 0 auto!important;padding:4px 8px!important;border-radius:6px!important;background:#263f42!important;color:#b7e9d7!important;font:700 11px/1.3 system-ui!important;white-space:nowrap}\n#list#list .card:not(.cmp) .map-section .arow{grid-template-columns:repeat(2,minmax(0,1fr))!important;margin:0!important;gap:7px!important}\n#list#list .card:not(.cmp) .map-section .arow>a{width:100%!important;max-width:none!important;height:42px!important;min-height:42px!important;margin:0!important;padding:6px!important;border-radius:8px!important}\n#list#list .card:not(.cmp) .isyrow{margin:0!important}\n#list#list .card:not(.cmp) .isy{font:750 17px/1.25 system-ui!important;text-align:left!important}\n#list#list .card:not(.cmp) .tbar{margin:0 0 7px!important}\n#list#list .card:not(.cmp) :is(.job-refs,.dev,.map-section,.sla){background:transparent!important;border:0!important;border-radius:0!important;margin:0!important;padding:9px 0!important}\n#list#list .card:not(.cmp) .sla{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:5px!important;border-block:1px solid #71899855!important}\n#list#list .card:not(.cmp) .sla .tk-sla-side{order:-1!important;display:block!important;min-width:0!important}\n#list#list .card:not(.cmp) .sla .tk-open-date{display:none!important}\n#list#list .card:not(.cmp) .sla .slar{display:flex!important;flex-direction:column!important;align-items:start!important;background:none!important;padding:0!important}\n#list#list .card:not(.cmp) .sla .slar b{font:750 clamp(15px,4.6vw,21px)/1.18 system-ui!important;font-variant-numeric:tabular-nums!important}\n#list#list .card:not(.cmp) .sla .slag{display:grid!important;gap:4px!important;flex:0 1 auto!important;width:auto!important}\n#list#list .card:not(.cmp) .sla .slr{display:flex!important;justify-content:space-between!important;gap:6px!important;align-items:center!important}\n#list#list .card:not(.cmp) .sla .slr :is(.lb,.ts-sla-stamp){font:600 11px/1.4 system-ui!important;white-space:nowrap!important}\n#list#list .card:not(.cmp) .sla .slr .lb{opacity:.75}\n#list#list .card:not(.cmp) .map-address{font:550 13px/1.45 system-ui!important;margin:0 0 8px!important}\n#list#list .card:not(.cmp) .map-address:before{content:\"⌖\";color:#91e2c5;margin-right:7px}\n#list#list .card:not(.cmp) .job-refs{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;border-top:1px solid #71899855!important}\n#list#list .card:not(.cmp) .job-refs>:is(.bno,.ref){grid-column:auto!important;display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:start!important;gap:3px!important;min-width:0!important;padding:0!important;border:none!important;background:none!important;text-align:left!important}\n#list#list .card:not(.cmp) .job-refs :is(.bno,b){font:650 12px/1.35 system-ui!important;white-space:normal!important;overflow-wrap:anywhere!important}\n#list#list .card:not(.cmp) .job-refs small{font:650 10px/1.3 system-ui!important;letter-spacing:.05em!important}\n#list#list .card:not(.cmp) .dev{padding-top:0!important;flex-wrap:wrap!important}\n#list#list .card:not(.cmp) .dsn{overflow-wrap:anywhere!important;white-space:normal!important;max-width:100%!important}\n#list#list .card:not(.cmp) :is(.isy,.bno,.dsn,.dts,.plus){appearance:none!important;box-shadow:none!important;border:0!important}\n#list#list .card:not(.cmp) :is(.job-refs,.job-refs .bno,.job-refs b,.map-address,.sla .slr .ts-sla-stamp,.dts,.dsn){color:#e5eef4!important}\n#list#list .card:not(.cmp) :is(.job-refs small,.sla .slr .lb){color:#afc6d1!important;opacity:1!important}\n#list#list .card:not(.cmp) .sla.ok .slar :is(b,small){color:#96e7c9!important}\n#list#list .card:not(.cmp) .plus{background:#98e5c8!important;color:#122c28!important;border-radius:11px!important}\n#list#list .card:not(.cmp) .dts{background:#293b46!important}\n#list#list .card:not(.cmp) .dts b{color:#9de5d0!important}\n#list#list .card:not(.cmp) .job-refs{grid-template-columns:1fr 1.3fr 1fr!important}\n#list#list .card:not(.cmp) .job-refs>*{min-width:0!important;overflow:hidden!important;cursor:pointer}\n#list#list .card:not(.cmp) .job-refs>:not(.full) b,#list#list .card:not(.cmp) .job-refs>.bno:not(.full){white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;overflow-wrap:normal!important}\n#list#list .card:not(.cmp) .job-refs>:not(.full) b{display:block!important}\nhtml body #list#list#list#list#list .card:not(.cmp) .job-refs>.full b,html body #list#list#list#list#list .card:not(.cmp) .job-refs>.bno.full,html body #list#list#list#list#list .card:not(.cmp) .job-refs>.bno.full>:not(small){text-overflow:clip!important;white-space:normal!important;overflow-wrap:anywhere!important}\n#list#list .card:not(.cmp) .tbar span{box-shadow:none!important;border:none!important}\n:root[data-theme=light] #list#list .card:not(.cmp) :is(.job-refs,.job-refs .bno,.job-refs b,.map-address,.sla .slr .ts-sla-stamp,.job-refs small,.sla .slr .lb,.sla.ok .slar b,.sla.ok .slar small){color:#184339!important}\n#list#list .card:not(.cmp){background:#1c2932!important;border:1px solid #40545e!important;border-radius:16px!important;padding:14px!important}\n#list#list .card:not(.cmp) .isyrow{margin:0 0 8px!important}\n#list#list .card:not(.cmp) .isy{font:730 18px/1.27 system-ui!important}\n#list#list .card:not(.cmp) .tbar{display:flex!important;flex-wrap:nowrap!important;align-items:center!important}\n#list#list .card:not(.cmp) .tbar>.bn{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#list#list .card:not(.cmp) .dev{background:#142029!important;border-radius:9px!important;padding:8px 10px!important;align-items:center!important}\n#list#list .card:not(.cmp) .job-refs{border:0!important;padding:8px 0!important}\n#list#list .card:not(.cmp) .sla{padding:7px 0!important;border:0!important}\n#list#list .card:not(.cmp) .map-section{background:#24343e!important;border-radius:10px!important;padding:10px!important}\n#list#list .card:not(.cmp) .map-address{padding:0!important;color:#e4edf2!important}\n#list#list .card:not(.cmp) .dtr{margin-top:6px!important}\n</style>\n<style>html:not(.ts-classic) #list .card{background:#20292e!important;border-radius:14px!important;margin-block:6px!important;box-shadow:0 2px 7px #0002}html:not(.ts-classic) #list .bn{padding:3px 7px!important;font:700 11px system-ui!important}html:not(.ts-classic) #list .tbar{gap:6px!important;flex-wrap:wrap}#ts-design{display:block;margin:12px auto 70px;color:#bbe6db;background:#243331;border:1px solid #48605c;padding:10px 18px;border-radius:12px}#cats#cats#cats{flex-wrap:nowrap!important;gap:5px!important;grid-template-columns:repeat(4,minmax(0,1fr)) 44px!important}#cats#cats#cats:not(:has(.kap)){grid-template-columns:repeat(3,minmax(0,1fr)) 44px!important}#cats#cats#cats>button{flex:1 1 0!important;min-width:0!important;padding:5px 2px!important;font-size:10.5px!important;overflow:hidden}#cats#cats#cats>button.fltb{flex:0 0 44px!important;width:44px!important;padding:0!important}.cats .kap{border-radius:10px!important;background:#b45309!important;border:2px solid #b45309!important;color:#fff!important;-webkit-text-fill-color:#fff!important;box-shadow:none!important}.cats .kap b{color:#fff!important}.cats button{text-transform:uppercase;letter-spacing:.04em!important}html[data-ts-theme=light] body #cats#cats#cats .tot.tot{background:#ede9fe!important;border:2px solid #7c3aed!important;color:#4c1d95!important;-webkit-text-fill-color:#4c1d95!important}html[data-ts-theme=light] body #cats#cats#cats .tot.tot b{color:#4c1d95!important}html[data-ts-theme=light] body #cats#cats#cats .tot.tot.on{background:#7c3aed!important;color:#fff!important;-webkit-text-fill-color:#fff!important}html[data-ts-theme=light] body #cats#cats#cats .tot.tot.on b{color:#fff!important}html[data-ts-theme=light] body #cats#cats#cats .d.d:not(.on){background:#dbeafe!important;border:2px solid #2563eb!important;color:#1e3a8a!important;-webkit-text-fill-color:#1e3a8a!important}html[data-ts-theme=light] body #cats#cats#cats .p.p:not(.on){background:#cffafe!important;border:2px solid #0891b2!important;color:#155e75!important;-webkit-text-fill-color:#155e75!important}html[data-ts-theme=light] body #cats#cats#cats :is(.d,.p).on{color:#fff!important;-webkit-text-fill-color:#fff!important}html[data-ts-theme=light] body #cats#cats#cats .kap.kap{background:#fef3c7!important;border-color:#d97706!important;color:#78350f!important;-webkit-text-fill-color:#78350f!important}html[data-ts-theme=light] body #cats#cats#cats .kap.kap b{color:#78350f!important}html[data-ts-theme=light] body #cats#cats#cats .fltb.fltb{background:#e2ece7!important;border:2px solid #8fb3a3!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important}html[data-ts-theme=light] body #flt#flt#flt button{background:#eef6f2!important;background-image:none!important;border:1px solid #b9d3c7!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important;box-shadow:none!important}html[data-ts-theme=light] body #flt#flt#flt button[aria-pressed=true],html[data-ts-theme=light] body #flt#flt#flt button.on{background:#cde9db!important;border-color:#2f8f6a!important}</style></head>\n<body>\n<div class=\"topbar\"><div class=\"hd\"><h1>🗺️ İş Emirleri</h1><span style=\"display:flex;gap:6px\"><button id=\"undoBtn\" class=\"sm\" style=\"display:none\">↩️ Geri al</button><button id=\"clrTop\" class=\"sm\">🗑️ Temizle</button></span></div>\n\n<div class=\"sr\"><input id=\"q\" type=\"search\" placeholder=\"🔎 Ara: işyeri, adres, telefon...\" autocomplete=\"off\"><button type=\"button\" id=\"cmpT\" class=\"sw\" data-cmp=\"1\" role=\"switch\" aria-checked=\"false\" aria-label=\"Tek satır görünüm\" title=\"Tek satır görünüm\"><i>≡</i></button></div></div>\n\n\n\n\n\n<details id=\"imp\">\n  <summary>Liste ekle (xls veya yapıştır)</summary>\n  <label class=\"bigfile\">📂 Dosya seç<input type=\"file\" id=\"file\" accept=\".xls,.xlsx,.html,.htm,.txt,.csv\" hidden></label>\n  <textarea id=\"paste\" placeholder=\"Dosya yok mu? Tabloyu buraya yapıştır (başlık satırıyla birlikte)\"></textarea>\n  <div class=\"row\"><button class=\"pri\" id=\"btnPaste\">Listele</button></div>\n</details>\n<div class=\"msg\" id=\"msg\"></div>\n<div id=\"dueAlerts\"></div><div class=\"cats\" id=\"cats\"></div>\n<details class=\"flt\" id=\"flt\"><summary aria-label=\"Filtreler ve araçlar\"></summary>\n<div class=\"chips\" id=\"chips\"></div>\n<div class=\"row\" style=\"margin:0 0 6px\"><button class=\"sm\" id=\"btnTxt\" data-l=\"📄 Listeyi kopyala\">📄 Listeyi kopyala</button></div><button type=\"button\" id=\"ts-design\">Önceki kart görünümü</button></details>\n<div id=\"newb\"></div><div id=\"ilaveb\"></div><div id=\"jobAlerts\"></div>\n<div id=\"list\"></div>\n<div class=\"foot\">\n  <button id=\"clrAll\">Hepsini sil</button>\n</div>\n\n<script>\n(function(){\n'use strict';\nvar KEY='isemri_v1',MKEY='isemri_mal_v1',SLAT='⏱ SLA';\nvar BANKS={İŞB:'İş Bankası',ISB:'İş Bankası',GAR:'Garanti',DEN:'Denizbank',ZKB:'Ziraat Katılım',FNS:'QNB Finansbank',ZRT:'Ziraat Bankası',YKB:'Yapı Kredi'};\nvar BKC={İŞB:'#0b5cad',ISB:'#0b5cad',GAR:'#43a047',DEN:'#00a3e0',ZKB:'#c8102e',FNS:'#7b2d8b',ZRT:'#e30613',YKB:'#2b3990'};\nfunction tsBank(value){\nconst key=String(value||'').trim().toLocaleLowerCase('tr').normalize('NFD').replace(/ı/g,'i').replace(/[\\u0300-\\u036f]/g,'').split(/\\s+/)[0];\nreturn [\n['gar garanti','Garanti BBVA','#08724b'],['ykb yapi','Yapı Kredi','#074593'],['den dnz denizbank','DenizBank','#0063a3'],['zrt ziraat','Ziraat Bankası','#b71933'],['halk halkbank hlb','Halkbank','#00658c'],['vak vakifbank vkf','VakıfBank','#ffcb29'],['isb is','İş Bankası','#124886'],['akb akbank','Akbank','#bd1226'],['qnb fns finansbank','QNB','#703578'],['teb','TEB','#007354'],['ingb','ING','#af4600'],['hsbc','HSBC','#b71830'],['citi citibank','Citibank','#095296'],['kvt kuveyt','Kuveyt Türk','#006558'],['albt albaraka','Albaraka Türk','#00736c']\n].find(a=>a[0].split(' ').includes(key))}\nfunction bkStyle(mus){const brand=tsBank(mus);if(brand&&!document.documentElement.classList.contains('ts-classic'))return ' style=\"background:'+brand[2]+'!important;color:'+(brand[2]==='#ffcb29'?'#102744':'white')+'!important;border-color:transparent!important\"';var k=(mus||'').trim().split(/\\s+/)[0].toLocaleUpperCase('tr'),c=BKC[k];return c?' style=\"--bk:'+c+'\"':''}\nvar STOP=['banka','bankadan','alinacak','alinir','ilgili','bu','ve','teslim','cihaz','sube','subesi','subeden','ticari'];\nvar ACR=/\\S+\\s+(?:mahallesi|mah\\.?|mh\\.?)\\s+[\\s\\S]{0,70}?(?:sokak|sok\\.?|sk\\.?|cadde|cad\\.?|cd\\.?)[\\s\\S]{0,40}?\\bno\\s*[:.]?\\s*\\d+(?:\\s*\\/\\s*(?:\\d+|[A-Za-z]\\b))?/i;\nvar S={orders:{},mal:{},q:'',tab:'open',type:'Tümü'};window.__tsS=S;window.__tsIsOrtak=isOrtak;S.cmp=true;try{S.cmp=localStorage.getItem('tdk_cmp')!==''}catch(e){}var EXP={};\nvar $=function(id){return document.getElementById(id)};\nvar MZM={},KUR={};\nfunction buildMz(arr){MZM={};KUR={};arr.forEach(function(o){var k=ky(o);if(o.mz){(MZM[k]=MZM[k]||[]).push(o)}else if(fold(o.tip).indexOf('kurulum')>=0)KUR[k]=1})}\nfunction malOf(o){if(o.mz||fold(o.tip).indexOf('kurulum')<0)return null;return MZM[ky(o)]||null}\nfunction mzText(o,r,H,c){\n  var p=[];\n  H.forEach(function(f,i){if(i===c.tip||!r[i])return;if(/malzeme|urun|parca/.test(f)||/^(cins|marka|model)$/.test(f)){var v=String(r[i]).trim();if(v&&p.indexOf(v)<0)p.push(v)}});\n  if(o.ac&&p.indexOf(o.ac)<0)p.push(o.ac);\n  var t=p.join(' · ');return t.length>240?t.slice(0,240)+'…':t;\n}\nfunction ky(o){var k=fold(o.isy||'').replace(/\\s+/g,' ').trim();return k||fold(temizle(o.adr)+' '+o.ilce)}\nfunction isBank(o){\n  if(/okc/.test(fold([o.tip,o.mus,o.mc].join(' '))))return false;\n  var t=fold(etip(o)),note=fold(o.ac);\n  if(o.pr||/kurulum/.test(t)||/bankadan\\s+randevulu/.test(note))return false;\n  return /geri\\s*alim/.test(t)?/sube/.test(note):/banka|sube/.test(note);\n}\nfunction prj(v){v=(v||'').trim();return v&&!/^[-–—.\\/]*$/.test(v)?v:''}\nfunction emo(t){var f=fold(t);return /ariza|degisim/.test(f)?'🔧 ':/kurulum/.test(f)?'📦 ':/geri\\s*alim/.test(f)?'🗑️ ':''}\nvar RED3=['FNS','ZRT','YKB'],PRI2=['FNS','ZRT'];\nfunction ccode(o){var m=(o.mus||'').match(/[A-Za-zÇĞİÖŞÜçğıöşü]+/);return m?m[0].toLocaleUpperCase('tr'):''}\nfunction vip(o){return RED3.indexOf(ccode(o))>=0}\nfunction pri(o){return PRI2.indexOf(ccode(o))>=0&&/kurulum/.test(fold(etip(o)))}\nfunction phones(t){var out=[],m,re=/(?:\\d[\\s.-]?){10,14}/g;while((m=re.exec(t||''))){var d=m[0].replace(/\\D/g,'').replace(/^0+/,'');if(d.length===12&&d.indexOf('90')===0)d=d.slice(2);if(d.length===10){var p='0'+d;if(p.indexOf('05')===0&&out.indexOf(p)<0)out.push(p)}}return out}\nfunction mapBar(arr){\n  var st=[];\n  arr.forEach(function(o){if(o.adr)st.push((temizle(tmz2(o.adr,o.isy))+' '+(o.ilce||'')+' İstanbul').replace(/\\s+/g,' ').trim())});\n  if(!st.length)return '';\n  var h='<div class=\"mus\">🗺️ Haritada göster ('+st.length+' adres) · 10 adreslik gruplar</div>';\n  for(var i=0;i<st.length&&i<60;i+=10){\n    var ch=st.slice(i,i+10),lb=(i+1)+'–'+(i+ch.length),gw=ch.slice(0,-1);\n    var g='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(ch[ch.length-1])+(gw.length?'&waypoints='+gw.map(encodeURIComponent).join('%7C'):'');\n    var y='https://yandex.com.tr/maps/?rtext='+ch.map(encodeURIComponent).join('~')+'&rtt=auto';\n    h+='<div class=\"row\"><span class=\"mus\" style=\"align-self:center;min-width:52px\">'+lb+'</span><a class=\"btn sm\" target=\"_blank\" rel=\"noopener\" href=\"'+esc(y)+'\">Yandex</a><a class=\"btn sm\" target=\"_blank\" rel=\"noopener\" href=\"'+esc(g)+'\">Google</a></div>';\n  }\n  return h;\n}\nfunction summary(all){\n  if(!all.length)return '';\n  var c={},ord=[];\n  all.forEach(function(o){var t=etip(o);if(!c[t]){c[t]=0;ord.push(t)}c[t]++});\n  var p=[all.length+' iş'];\n  ord.forEach(function(t){p.push(emo(t)+c[t]+' '+t)});\n  var n1=all.filter(function(o){return pri(o)}).length,n2=all.filter(function(o){return isBank(o)}).length,n3=all.filter(function(o){return malOf(o)}).length;\n  if(n1)p.push('⚠️ '+n1+' öncelikli');\n  if(n2)p.push('🏦 '+n2+' banka/şube');\n  if(n3)p.push('+ '+n3+' malzemeli');\n  var n4=all.filter(hasSla).length;\n  if(n4){var ov=all.filter(function(o){var s=slaSt(o,Date.now());return s&&s.c==='over'}).length;p.push('⏱ '+n4+' SLA’lı'+(ov?' · 🔴 '+ov+' aşıldı':''))}\n  var n6=all.filter(function(o){return o.pr}).length;if(n6)p.push('📁 '+n6+' projeli');\n  return p.join(' · ');\n}\nfunction mhName(o){\n  var w=tmz2(o.adr||'',o.isy).split(' '),i=-1;\n  for(var k=0;k<w.length;k++){if(/^(mah|mahalle|mahallesi|mh)$/.test(fold(w[k]).replace(/[^a-z]/g,''))){i=k;break}}\n  return i>=0?w.slice(0,i+1).join(' ').trim():'Mahalle bilinmiyor';\n}\nfunction gl2(o){return mhName(o)+(o.ilce?' · '+o.ilce:'')}\nfunction gk(o){return fold(o.ilce||'')+'|'+fold(mhName(o))}\nfunction gname(o){return pri(o)?'⚠️ Öncelikli':hasSla(o)?'⏱ SLA (günlük işler)':'📍 '+gl2(o)}\nvar LASTO=null;\nfunction lastNo(){try{return localStorage.getItem('tdk_last')||''}catch(e){return ''}}\nfunction isLast(o){return !!LASTO&&o===LASTO}\nfunction findLast(arr){return findNo(arr,lastNo())}\nfunction findNo(arr,n){if(!n)return null;for(var i=0;i<arr.length;i++){var o=arr[i];if(o.no===n)return o;var m=malOf(o);if(m&&m.some(function(x){return x.no===n}))return o}return null}\n// Çok yakındaki iş: dış betik (tsNearJob) konumdan bulur, parent.tsYakin={no,m,tam} yazar; bu iş listenin en üstünde durur.\nvar NEARO=null,NEARN='',TOUCHED=0;\nfunction nearNow(){try{var y=parent.tsYakin;return y&&y.no?y:null}catch(e){return null}}\nfunction nearText(y){return '📍 '+(y.tam?'':'~')+(y.m<1000?y.m+' m':(y.m<10000?(y.m/1000).toFixed(1).replace('.',','):Math.round(y.m/1000))+' km')}\nfunction nearTag(o){var y=o===NEARO&&nearNow();return y?'<span class=\"optag ts-yakin\" title=\"Konumuna en yakın iş\">'+nearText(y)+'</span>':''}\n// Sıra, okurken değişmesin: liste baştayken ve son dokunuştan 6 sn sonra yenilenir.\nfunction nearTick(){\n  var y=nearNow(),t;\n  if((y?y.no:'')!==NEARN){if(window.scrollY<120&&Date.now()-TOUCHED>6000)render();return}\n  if(y&&(t=document.querySelector('.ts-yakin'))&&t.textContent!==nearText(y))t.textContent=nearText(y);\n}\nwindow.addEventListener('pointerdown',function(){TOUCHED=Date.now()},true);\nfunction lastSm(){return '<button class=\"gobtn plus tk-devam\" data-act=\"goto\" data-no=\"'+esc(lastNo())+'\" title=\"Son açılan işe devam et\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 12h14M13 6l6 6-6 6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg><span>Devam</span></button>'}\nfunction lastBtn(){return '<button class=\"gobtn lastbtn\" data-act=\"goto\" data-no=\"'+esc(lastNo())+'\" title=\"Son açılan işe devam et\"><small>SON AÇILAN İŞ</small><b>DEVAM ET ›</b></button>'}\nvar pickBank='',pickOpen={type:false,bank:false};\nfunction jobBank(o){\n  var s=bankKey(o);\n  if(/^(qnb|fns|finans)/.test(s))return 'QNB';\n  if(/^(ykb|yapikredi)/.test(s))return 'Yapı Kredi';\n  if(/^(garanti|gar$)/.test(s))return 'Garanti BBVA';\n  if(/^(zrt|ziraat(?!katilim))/.test(s))return 'Ziraat Bankası';\n  if(/^(deniz|dnz|den$)/.test(s))return 'Denizbank';\n  return bankaAdi(o.mus||'');\n}\nfunction drawPicks(all){\n  var box=$('chips');box.replaceChildren();\n  function button(parent,label){\n    var b=document.createElement('button');b.type='button';b.textContent=label;parent.append(b);return b;\n  }\n  for(const [title,kind,name] of [['İş türleri','type',etip],['Bankalar','bank',jobBank]]){\n    const counts=new Map();\n    for(const job of all){const label=name(job);if(label)counts.set(label,(counts.get(label)||0)+1)}\n    if(kind==='bank'&&!counts.has(pickBank))pickBank='';\n    const selected=kind==='bank'?pickBank:S.type==='Tümü'?'':S.type;\n    const head=button(box,title+(selected?' · '+selected:'')+(pickOpen[kind]?'  ▴':'  ▾'));\n    head.className='fh';head.dataset.group=kind;head.setAttribute('aria-expanded',String(pickOpen[kind]));\n    head.classList.toggle('on',!!selected);\n    head.onclick=()=>{pickOpen[kind]=!pickOpen[kind];drawPicks(all);box.querySelector('[data-group='+kind+']').focus({preventScroll:true})};\n    if(!pickOpen[kind])continue;\n    const grid=document.createElement('div');grid.className='fg';box.append(grid);\n    for(const [label,count] of [...counts].sort((a,b)=>b[1]-a[1])){\n      const b=button(grid,'');b.setAttribute('aria-pressed',String(selected===label));\n      const logo=kind==='bank'&&window.__tsLogos?.[label];\n      if(logo){const img=new Image();img.alt='';img.src=logo;b.append(img)}\n      const text=document.createElement('span'),total=document.createElement('strong');\n      text.textContent=label;total.textContent=count;b.append(text,total);\n      b.onclick=()=>{\n        alertMode='';S.newOnly=false;\n        if(kind==='bank')pickBank=selected===label?'':label;\n        else S.type=selected===label?'Tümü':label;\n        render();\n      };\n    }\n  }\n  for(const [age,label] of [['old','Eski günlük'],['new','Yeni']]){\n    const count=all.filter(o=>jobAge(o)===age).length,b=button(box,label+' · '+count);\n    b.dataset.age=age;b.disabled=!count;b.setAttribute('aria-pressed',String(S.age===age));\n    b.onclick=()=>{alertMode='';S.newOnly=false;S.cat='';S.age=S.age===age?'':age;render()};\n  }\n}\n\nfunction listHtml(arr){\n  var L=LASTO&&arr.indexOf(LASTO)>=0?[LASTO]:[],rest=L.length?arr.filter(function(o){return o!==LASTO}):arr;\n  var d=rest.filter(function(o){return !o.pr}),p=rest.filter(function(o){return o.pr}),out=L.length?listHtml0(L):'';\n  if(d.length)out+=listHtml0(d);\n  if(p.length)out+=listHtml0(p);\n  return out;\n}\nfunction listHtml0(arr){\n  if(S.sort!=='mah')return arr.map(card).join('');\n  var cnt={},out='',last=null;\n  arr.forEach(function(o){var g=gname(o);cnt[g]=(cnt[g]||0)+1});\n  arr.forEach(function(o){var g=gname(o);if(g!==last){out+='<div class=\"gh\">'+esc(g)+' ('+cnt[g]+')</div>';last=g}out+=card(o)});\n  return out;\n}\nfunction listText(arr){\n  var L=[arr.length+' iş · '+new Date().toLocaleDateString('tr-TR'),''];\n  arr.forEach(function(o,i){\n    var ph=phones(o.ac).join(', '),t=etip(o);\n    L.push((i+1)+'. '+emo(t)+t.toLocaleUpperCase('tr')+(pri(o)?' ⚠️ ÖNCELİKLİ':'')+(isBank(o)?' 🏦 BANKA/ŞUBE':'')+(malOf(o)?' + MALZEMELİ':''));\n    if(o.isy)L.push('   '+o.isy);\n    if(hasSla(o))L.push('   ⏱ SLA: '+fmtDT(o.ss,o.hs)+' → '+fmtDT(o.se,o.he));\n    if(o.mus)L.push('   '+bankaAdi(o.mus));\n    if(o.adr)L.push('   📍 '+temizle(tmz2(o.adr,o.isy)));\n    if(ph)L.push('   📞 '+ph);\n    if(o.ac)L.push('   📝 '+o.ac);\n    L.push('');\n  });\n  return L.join('\\n');\n}\nfunction cp(t,b){\n  var ok=function(){b.textContent='Kopyalandı ✓';b.classList.add('copied');setTimeout(function(){b.textContent=b.dataset.l;b.classList.remove('copied')},2500)};\n  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,function(){if(fb(t))ok()})}\n  else if(fb(t))ok();\n}\nfunction hay(o){return fold([o.no,o.tip,o.mus,o.isy,o.adr,o.ilce,o.ac,o.uno,o.trm,o.sn,o.rs,o.mc,o.md,(window.__tsBk||{})[o.no]].join(' '))}\nfunction tcls(o){var f=fold(etip(o));return /kurulum/.test(f)?' kur':/ariza|degisim/.test(f)?' ari':/geri\\s*alim/.test(f)?' ger':''}\nfunction tc2(t){var f=fold(t);return /kurulum/.test(f)?'ck':/ariza|degisim/.test(f)?'ca':/geri\\s*alim/.test(f)?'cg':''}\nfunction tRank(o){var f=fold(etip(o));return /okc/.test(f)&&/ariza/.test(f)?0:/kurulum/.test(f)?1:/ariza/.test(f)?2:/degisim/.test(f)?3:/geri\\s*alim/.test(f)?5:4}\nfunction isIlave(o){return /ortak\\s*pos\\s*ilave/.test(fold(etip(o)))}\nfunction etip(o){return /geri\\s*alim/.test(fold(o.tip))&&/bankadan\\s+randevulu/.test(fold(o.ac))?'Arıza':o.tip}\n\nfunction load(){try{var r=localStorage.getItem(KEY);if(r)S.orders=JSON.parse(r)||{};var m=localStorage.getItem(MKEY);if(m)S.mal=JSON.parse(m)||{};}catch(e){}}\nfunction save(){try{localStorage.setItem(KEY,JSON.stringify(S.orders));localStorage.setItem(MKEY,JSON.stringify(S.mal))}catch(e){msg('Kayıt yapılamadı, liste kapatınca silinebilir.')}}\nfunction msg(t){$('msg').textContent=(t&&t.length>70)?'':t}\nfunction esc(s){return String(s==null?'':s).replace(/[&<>\"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]})}\nfunction fold(s){return (s||'').replace(/İ/g,'i').replace(/I/g,'i').toLowerCase().replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u')}\nfunction temizle(m){\n  m=(m||'').replace(/\\s+/g,' ').trim();\n  var no=/\\bno\\s*[:.]?\\s*(\\d+)(?:\\s*\\/\\s*(?:\\d+|[A-Za-z]\\b))?/i.exec(m);\n  if(no)return m.slice(0,no.index+no[0].length).trim();\n  var d=/\\b(d|daire|kat|blok)\\s*[:.]?\\s*\\d/i.exec(m);\n  return d?m.slice(0,d.index).trim():m;\n}\nfunction yl(q){return 'https://yandex.com.tr/maps/?text='+encodeURIComponent(q)}\nfunction gl(q){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)}\nfunction tmz(adres,isy){var a=(adres||'').replace(/\\s+/g,' ').trim();if(!isy)return a;var fi=fold(isy).replace(/\\s+/g,' ').trim(),fa=fold(a),i=fi?fa.indexOf(fi):-1;if(i>=0)return (a.slice(0,i)+' '+a.slice(i+fi.length)).replace(/\\s+/g,' ').trim();var set=fi.replace(/[.,]/g,'').split(' '),w=a.split(' ');while(w.length>3&&set.indexOf(fold(w[0]).replace(/[.,]/g,''))>=0)w.shift();return w.join(' ')}\nfunction tmz2(adres,isy){\n  var a=(adres||'').replace(/\\s+/g,' ').trim(),w=a.split(' '),fw=w.map(function(x){return fold(x).replace(/[^a-z0-9]/g,'')}),mi=-1,i;\n  for(i=0;i<w.length;i++){if(/^(mah|mahalle|mahallesi|mh)$/.test(fw[i])){mi=i;break}}\n  if(mi<0)return tmz(adres,isy);\n  var set={};fold(isy||'').split(/[^a-z0-9]+/).forEach(function(t){if(t)set[t]=1});\n  var take=[];\n  for(var j=mi-1;j>=0&&take.length<2;j--){var t=fw[j];if(!t||set[t]||/^(ltd|sti|as|ve|tic|ticaret)$/.test(t)||(!/\\d/.test(t)&&t.length<3))break;take.unshift(w[j])}\n  return take.length?take.concat(w.slice(mi)).join(' '):w.slice(mi+1).join(' ');\n}\nfunction sorgu(adres,ilce,isy){return (temizle(tmz2(adres,isy))).replace(/\\s+/g,' ').trim()}\n\nfunction subeAdi(ac){\n  var f=fold(ac),m=/sube\\s*(?:no)?\\s*:?\\s*\\d+\\s*[-–]\\s*([^\\d,;.\\n(]{2,30})/.exec(f);\n  if(m){var i=m.index+m[0].length-m[1].length;return ac.slice(i,i+m[1].length).trim()}\n  var re=/([a-z]+(?:\\s+ticari)?)\\s+sube/g,x;\n  while((x=re.exec(f))){\n    if(STOP.indexOf(x[1].split(' ')[0])<0)return ac.slice(x.index,x.index+x[1].length).trim();\n  }\n  return '';\n}\nvar GMLOGO='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg viewBox=\"0 0 32 32\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M2 11.9556C2 8.47078 2 6.7284 2.67818 5.39739C3.27473 4.22661 4.22661 3.27473 5.39739 2.67818C6.7284 2 8.47078 2 11.9556 2H20.0444C23.5292 2 25.2716 2 26.6026 2.67818C27.7734 3.27473 28.7253 4.22661 29.3218 5.39739C30 6.7284 30 8.47078 30 11.9556V20.0444C30 23.5292 30 25.2716 29.3218 26.6026C28.7253 27.7734 27.7734 28.7253 26.6026 29.3218C25.2716 30 23.5292 30 20.0444 30H11.9556C8.47078 30 6.7284 30 5.39739 29.3218C4.22661 28.7253 3.27473 27.7734 2.67818 26.6026C2 25.2716 2 23.5292 2 20.0444V11.9556Z\" fill=\"white\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M24 12.8116L23.9999 12.8541C23.9998 12.872 23.9996 12.8899 23.9994 12.9078C23.9998 12.9287 24 12.9498 24 12.971C24 16.3073 21.4007 19.2604 19.6614 21.2367C19.1567 21.8101 18.7244 22.3013 18.449 22.6957C17.4694 24.0986 16.9524 25.6184 16.8163 26.2029C16.8163 26.6431 16.4509 27 16 27C15.5491 27 15.1837 26.6431 15.1837 26.2029C15.0476 25.6184 14.5306 24.0986 13.551 22.6957C13.2756 22.3013 12.8433 21.8101 12.3386 21.2367C10.5993 19.2604 8 16.3073 8 12.971C8 12.9498 8.0002 12.9287 8.0006 12.9078C8.0002 12.8758 8 12.8437 8 12.8116C8 8.49736 11.5817 5 16 5C20.4183 5 24 8.49736 24 12.8116ZM16 15.6812C17.7132 15.6812 19.102 14.325 19.102 12.6522C19.102 10.9793 17.7132 9.62319 16 9.62319C14.2868 9.62319 12.898 10.9793 12.898 12.6522C12.898 14.325 14.2868 15.6812 16 15.6812Z\" fill=\"#34A851\"/><path d=\"M23.1054 9.21856C22.1258 7.37546 20.4161 5.96177 18.3504 5.34277L13.7559 10.5615C14.3208 9.98352 15.1174 9.62346 16.0002 9.62346C17.7134 9.62346 19.1022 10.9796 19.1022 12.6524C19.1022 13.3349 18.8711 13.9646 18.4811 14.4711L23.1054 9.21856Z\" fill=\"#4285F5\"/><path d=\"M12.4311 21.3425C12.4004 21.3076 12.3695 21.2725 12.3383 21.2371C11.1918 19.9344 9.67162 18.2073 8.76855 16.2257L13.5439 10.8018C13.1387 11.3136 12.8976 11.9556 12.8976 12.6526C12.8976 14.3254 14.2865 15.6816 15.9997 15.6816C16.8675 15.6816 17.6521 15.3336 18.2151 14.7727L12.4311 21.3425Z\" fill=\"#F9BB0E\"/><path d=\"M9.89288 7.76562C8.71207 9.12685 8 10.8881 8 12.8117C8 12.8438 8.0002 12.8759 8.0006 12.9079C8.0002 12.9288 8 12.9499 8 12.9711C8 14.1082 8.30196 15.2009 8.76889 16.2254L13.5362 10.8106L9.89288 7.76562Z\" fill=\"#E74335\"/><path d=\"M18.3499 5.34254C17.6068 5.11988 16.8176 5 15.9997 5C13.5514 5 11.36 6.07387 9.89258 7.76553L13.5359 10.8105L13.5438 10.8015C13.6101 10.7178 13.6807 10.6375 13.7554 10.5611L18.3499 5.34254Z\" fill=\"#1A73E6\"/></svg>');\nvar YLOGO=\"<svg aria-hidden=\\\"true\\\" viewBox=\\\"0 0 32 32\\\"><circle cx=\\\"16\\\" cy=\\\"16\\\" r=\\\"16\\\" fill=\\\"#fc3f1d\\\"/><path fill=\\\"white\\\" d=\\\"M16 5l8 20-8-4.5L8 25z\\\"/></svg>\";\nvar GMI='<img class=\"gmi\" alt=\"\" src=\"'+GMLOGO+'\"> ';\nvar WAI='<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z\"/></svg>';var PHI='<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z\"/></svg>';\nvar PKI='<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 8l-9-5-9 5v8l9 5 9-5z\"/><path d=\"M3.3 7.5L12 12.5l8.7-5\"/><path d=\"M12 22.5v-10\"/></svg>';\nfunction mzTxt(t){t=String(t||'');var re=/[iİıI][şŞsS]yerine\\s+g[öÖoO]rsel\\s+malzeme\\s+teslim\\s+edilmelidir\\.?/i;if(re.test(t)){return '<b class=\"mrc\">MRC VERİLMELİ</b>'}return esc(t)}\nvar ISBLOGO='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"12.734993 84.199 157.40266 49.418259\"><path fill=\"#00559f\" d=\"m 112.95023,111.15275 c 0,0.76156 -0.5061,1.25552 -1.58238,1.25552 h -2.94686 v -2.49526 h 2.94686 c 1.07628,8.2e-4 1.58238,0.4164 1.58238,1.23974 m -0.34731,-3.85484 c 0,0.53752 -0.33313,0.90922 -1.25063,0.90922 h -2.92988 v -1.83177 h 2.81608 c 0.96976,0 1.36443,0.31711 1.36443,0.92255 m 2.62965,3.82944 c 0,-1.05935 -0.66468,-1.7628 -1.55331,-2.10664 0.73126,-0.38482 1.17315,-1.04846 1.17315,-1.87537 0,-1.65138 -1.36205,-2.54852 -3.51586,-2.54852 h -5.08735 v 9.64441 h 5.03894 c 2.37656,0 3.94443,-1.08842 3.94443,-3.11388 m 6.90946,-0.86566 h -2.53763 l 0.71429,-1.75187 c 0.22284,-0.56297 0.44203,-1.14172 0.55332,-1.50129 0.11394,0.35966 0.33312,0.93832 0.55568,1.50129 z m 4.07156,3.97954 -4.21565,-9.64441 h -2.15381 l -4.24471,9.64441 h 2.37419 l 0.87289,-2.14897 h 4.05586 l 0.87047,2.14897 z m 9.93498,0 v -9.64441 h -2.18772 v 4.08007 c 0,0.53634 0.032,1.74825 0.032,2.10782 -0.14414,-0.24801 -0.51094,-0.73127 -0.77849,-1.08964 l -3.9297,-5.09825 h -2.12115 v 9.64441 h 2.1853 v -4.24228 c 0,-0.53753 -0.032,-1.75064 -0.032,-2.10902 0.14185,0.24802 0.50608,0.73127 0.77607,1.08842 l 4.07155,5.26169 h 1.98185 z m 30.06163,-2.92018 c 0,-2.09332 -1.94803,-2.61753 -3.70837,-2.97591 -1.75672,-0.35966 -2.23252,-0.55208 -2.23252,-1.15861 0,-0.42601 0.3949,-0.86685 1.58476,-0.86685 1.01461,0 1.80394,0.35829 2.51828,0.99031 l 1.59812,-1.3475 c -1.04485,-0.9516 -2.31246,-1.51819 -4.03888,-1.51819 -2.18772,0 -3.96018,1.0751 -3.96018,2.82698 0,1.89957 1.4262,2.46496 3.46864,2.8778 2.09327,0.41411 2.47343,0.68771 2.47343,1.30756 0,0.72884 -0.61746,1.04727 -1.93467,1.04727 -1.06179,0 -2.05942,-0.31986 -2.83548,-1.10173 l -1.60054,1.23855 c 0.84145,1.07386 2.4565,1.74945 4.31128,1.74945 3.02433,0.002 4.35613,-1.23737 4.35613,-3.06913 m 3.92746,-6.72299 h -2.21796 v 9.64317 h 2.21796 z m -17.31414,3.91176 c -0.22285,-0.56297 -0.44433,-1.14172 -0.55575,-1.50129 -0.11119,0.35966 -0.33312,0.93832 -0.55326,1.50129 l -0.71429,1.75187 h 2.53516 z m -4.8755,5.73141 h -0.95525 -1.70707 l -3.00978,-4.65512 -1.77369,1.81726 v 2.83786 h -2.21797 v -9.64441 h 2.21797 v 2.74222 c 0,0.35829 -0.0183,1.22647 -0.032,1.53155 0.15879,-0.22285 0.57024,-0.66222 0.87052,-0.97947 l 3.10664,-3.2943 h 2.67564 l -3.24707,3.3343 3.50496,5.43118 3.85971,-8.76548 h 2.1538 l 4.21323,9.64441 h -2.44076 l -0.87312,-2.14897 h -4.05582 l -0.87051,2.14897 z M 55.177174,102.75051 c 0,-0.68405 0.555686,-1.23975 1.242163,-1.23975 0.684041,0 1.239735,0.5557 1.239735,1.23975 0,0.68404 -0.555694,1.23978 -1.239735,1.23978 -0.686477,8.2e-4 -1.242163,-0.5545 -1.242163,-1.23978 m -23.448778,7.23393 v -5.38762 h -2.219209 v 5.41544 c 0,1.54124 -0.871703,2.49284 -2.279739,2.49284 -1.409274,0 -2.266423,-0.97704 -2.266423,-2.52066 v -5.38762 h -2.215591 v 5.41544 c 0,2.80885 1.805135,4.37911 4.483204,4.37911 2.81731,0.002 4.497758,-1.61145 4.497758,-4.40693 m -7.420361,-7.25087 c 0,-0.68523 0.555695,-1.24216 1.240974,-1.24216 0.68281,0 1.239743,0.55693 1.239743,1.24216 0,0.68281 -0.556933,1.23856 -1.239743,1.23856 -0.685279,8.1e-4 -1.240974,-0.55451 -1.240974,-1.23856 m 3.412951,0 c 0,-0.68523 0.553274,-1.24216 1.239743,-1.24216 0.684041,0 1.238546,0.55693 1.238546,1.24216 0,0.68281 -0.554505,1.23856 -1.238546,1.23856 -0.686469,8.1e-4 -1.239743,-0.55451 -1.239743,-1.23856 m 50.159147,11.50766 v -1.88746 h -5.719328 v -2.32696 h 3.186588 v -1.87418 h -3.186588 v -1.66831 h 5.483253 v -1.8875 h -7.698795 v 9.64322 h 7.93487 z m -8.759391,-9.64317 h -2.518234 l -1.569068,2.2882 c -0.411824,0.60534 -0.996391,1.52788 -1.203407,1.88626 -0.205908,-0.35828 -0.806357,-1.30874 -1.204686,-1.88626 l -1.567829,-2.2882 h -2.549715 l 4.198675,5.86946 v 3.77371 h 2.21801 v -3.81609 z m -15.07559,9.64317 -4.070369,-6.31011 3.247119,-3.33306 h -2.678069 l -3.104219,3.29187 c -0.300175,0.31848 -0.7131,0.75909 -0.871703,0.98066 0.01377,-0.30522 0.03203,-1.17316 0.03203,-1.53031 v -2.74222 h -2.219022 v 9.64317 h 2.219209 v -2.83786 l 1.774878,-1.81726 3.008591,4.65512 z m -13.639686,-6.54499 c 0,0.84021 -0.554505,1.25429 -1.583622,1.25429 h -2.90082 v -2.48076 h 2.90082 c 0.981894,0 1.583622,0.35829 1.583622,1.22647 m 2.280929,6.54499 -2.122334,-3.74832 c 1.409226,-0.47941 2.122334,-1.38987 2.122334,-2.83663 0,-2.05213 -1.727663,-3.05822 -3.817327,-3.05822 h -5.164816 v 9.64317 h 2.21801 v -3.47107 h 2.233706 l 1.980712,3.47107 z m -21.36274,-7.74117 v -1.902 h -8.588662 v 1.902 h 3.185301 v 7.74117 h 2.218011 v -7.74117 z m 36.203453,-1.902 h -2.21797 v 9.64317 h 2.21797 z m 28.474398,20.59879 c 0.295596,0.0691 1.776076,0.5799 1.776076,0.5799 1.090837,0.45886 1.998869,0.78696 3.011011,0.9698 -0.870472,0.43243 -1.471003,1.33177 -1.471003,2.37172 0,1.11871 0.694936,1.98918 1.673204,2.33667 0.387581,0.18898 0.434706,0.32808 0.545997,0.67434 0.09426,0.2956 -0.214155,1.48798 -0.214155,1.48798 h 0.685287 c 0,0 0.444315,-0.54846 1.066627,-1.40928 0.272265,-0.3743 0.690087,-1.13078 0.93828,-1.46614 0.33313,-0.48912 0.602918,-0.95526 0.602918,-1.62233 0,-0.91531 -0.466097,-1.72163 -1.168309,-2.19861 0.161072,-0.005 0.19859,-0.0138 0.19859,-0.0138 1.530311,-0.0897 2.949242,-0.67439 2.949242,-0.67439 4.862169,-1.65014 5.971179,-5.94208 5.971179,-5.94208 0.19127,-0.72642 0.29789,-1.49159 0.29789,-2.27974 0,-2.60788 -1.38141,-4.95662 -3.182925,-6.57409 0,0 -0.555694,-0.53634 -1.014562,-0.8729 -0.945558,-0.73612 -3.977161,-2.3524 -3.977161,-2.3524 0,0 -5.092201,-2.76643 -6.3755,-3.56794 -1.282159,-0.80169 -1.887497,-1.43247 -1.887497,-1.43247 -0.983075,-0.84022 -1.615101,-1.98309 -1.615101,-3.433503 0,-2.254346 2.035213,-3.829443 4.40697,-4.227772 0,0 0.162442,-0.01834 0.393522,-0.03203 v 8.634705 l 4.653933,2.56788 V 93.368855 c 0.03659,-0.345019 -0.123547,-1.523075 1.130783,-1.859627 l 0.68281,-0.179375 v -0.662267 h -8.27993 v 0.662267 l 0.651331,0.172057 c 1.289387,0.326717 1.123555,1.519408 1.161073,1.868094 v 0.891057 c -0.192642,0.01369 -0.397181,0.02746 -0.578707,0.06177 -4.166005,0.588413 -7.202447,3.879054 -7.202447,7.856209 0,2.96136 1.406846,4.81495 3.650255,6.499 1.164691,0.87536 1.956502,1.2531 3.360879,2.02309 l 0.77121,0.42876 v 8.43976 c -0.03659,0.35006 0.124923,1.5255 -1.129545,1.86087 l -0.684049,0.18394 v 0.65984 h 8.27993 v -0.65984 l -0.652561,-0.17296 c -1.288197,-0.32809 -1.123514,-1.52065 -1.158653,-1.87295 l -0.0024,-5.84282 0.905562,0.50847 c 0,0 2.726522,1.32695 3.776183,3.72896 1.054507,2.402 0.366988,5.84767 -3.833063,7.35863 0,0 -4.997754,1.55331 -9.528181,-2.69139 0,0 -1.563021,-1.6393 -2.334237,-3.84034 -0.121256,-0.34273 -0.260367,-0.89591 -0.260367,-0.89591 h -0.65499 v 8.36106 h 0.555743 c 0,0 0.334035,-0.48669 0.622272,-0.72157 0.07644,-0.0641 0.133154,-0.1089 0.203626,-0.15145 0.365609,-0.22285 0.891055,-0.5109 2.186521,-0.21553 z M 100.12793,95.097699 v -0.386204 h -0.600538 l -0.317109,0.48184 c -0.288278,0.367894 -0.548418,0.498815 -1.104161,0.558164 -0.642856,0.07277 -1.468525,-0.277301 -1.468525,-0.277301 l -1.218002,-0.486689 v 1.230038 c 0.527866,0.296516 0.763982,0.53634 1.021831,0.725233 0.319856,0.237484 0.823291,0.728834 1.414124,1.523025 0.590792,0.79542 1.024219,1.805175 1.165889,2.234945 0.104323,0.31253 0.243434,0.97342 0.309783,1.35601 l 0.08236,0.51332 h 0.714298 z M 89.23769,86.900082 c 0,1.490365 1.209494,2.70104 2.699851,2.70104 1.492785,0 2.70351,-1.210675 2.70351,-2.70104 0,-1.491587 -1.210725,-2.701082 -2.70351,-2.701082 -1.490357,0 -2.699851,1.209495 -2.699851,2.701082\"/></svg>');\nfunction bankIcon(mus){return '🏦 '}\nfunction bankaAdi(mus){const brand=tsBank(mus);if(brand&&!document.documentElement.classList.contains('ts-classic'))return brand[1];\n  var k=(mus||'').trim().split(/\\s+/)[0].toLocaleUpperCase('tr');\n  return BANKS[k]||(mus||'').trim();\n}\n\n/* ---- okuma ---- */\nfunction decode(buf){\n  var b=new Uint8Array(buf),enc='utf-8';\n  if(b[0]===0xFF&&b[1]===0xFE)enc='utf-16le';\n  else if(b[0]===0xFE&&b[1]===0xFF)enc='utf-16be';\n  var t=new TextDecoder(enc).decode(b);\n  if(enc==='utf-8'&&t.indexOf('\\uFFFD')>=0)t=new TextDecoder('windows-1254').decode(b);\n  return t;\n}\nfunction rowsFromHtml(t){\n  var doc=new DOMParser().parseFromString(t,'text/html');\n  return [].map.call(doc.querySelectorAll('tr'),function(tr){\n    return [].map.call(tr.children,function(c){return c.textContent.replace(/\\s+/g,' ').trim()});\n  }).filter(function(r){return r.length>1});\n}\nfunction rowsFromText(t){\n  return t.split(/\\r?\\n/).map(function(l){return (l.indexOf('\\t')<0&&l.indexOf('|')>=0?l.split('|'):l.split('\\t')).map(function(x){return x.trim()})})\n    .filter(function(r){return r.some(function(x){return x})});\n}\nfunction ingest(rows){\n  var hi=-1;\n  for(var i=0;i<rows.length;i++){if(rows[i].some(function(c){return fold(c)==='adres'})){hi=i;break}}\n  if(hi<0){msg('ADRES sütunu bulunamadı. Başlık satırı da dahil mi?');return}\n  var H=rows[hi].map(fold);\n  function ix(fn){for(var i=0;i<H.length;i++)if(fn(H[i]))return i;return -1}\n  var c={\n    no:ix(function(f){return f.indexOf('emri')>=0&&/no|numara|id/.test(f)&&f.indexOf('tip')<0}),\n    tip:ix(function(f){return /\\btip|\\btur/.test(f)&&f.indexOf('musteri')<0}),\n    mus:ix(function(f){return f.indexOf('musteri')>=0&&f.indexOf('ad')>=0}),\n    adr:H.indexOf('adres'),ilce:H.indexOf('ilce'),ac:H.indexOf('aciklama'),pr:H.indexOf('proje')\n  };\n  c.isy=ix(function(f){return /isyeri|uye|firma|unvan/.test(f)&&/adi|ismi|isim|unvan/.test(f)});\n  if(c.isy<0)c.isy=ix(function(f){return /isyeri|uye|firma|unvan/.test(f)});\n  c.uno=ix(function(f){return /uye/.test(f)&&/\\bno\\b|numara|kod/.test(f)&&!/adi|ismi|unvan/.test(f)});\n  if(c.uno<0)c.uno=ix(function(f){return /isyeri/.test(f)&&/\\bno\\b|numara|kod/.test(f)&&!/adi|ismi|unvan/.test(f)});\n  c.trm=ix(function(f){return /terminal/.test(f)&&/\\bno\\b|numara|\\bid\\b|kod/.test(f)});\n  if(c.trm<0)c.trm=ix(function(f){return (/terminal/.test(f)&&!/tip|model|marka|durum|adi/.test(f))||/(^|[^a-z])tid([^a-z]|$)/.test(f)});\n  c.sn=ix(f=>/^(?:cihaz |pos )?seri (?:no|numarasi)$/.test(f));c.rs=ix(f=>/^(?:referans|ref) seri (?:no|numarasi)$/.test(f));c.mk=H.indexOf('marka');c.md=H.indexOf('model');c.mc=H.indexOf('malzeme');\n  var slaC={s:[],s2:[],e:[],x:[],opened:[]};\n  H.forEach(function(f,i){\n    var hs=/(^|[^a-z])sla([^a-z]|$)/.test(f),zt=/tarih|saat|zaman/.test(f);\n    var sd=/\\bbasl|\\bbas\\b|start|bildirim/.test(f),s2=/olusturma|acilis|acilma|kayit\\s*tarih/.test(f),ed=/\\bbit|hedef|termin|son\\s*(tarih|saat)|\\bend\\b/.test(f);\n    if(zt&&!hs&&!ed&&/olusturma|olusturulma|acilis|acilma|kayit|bildirim/.test(f))slaC.opened.push(i);\n    if(sd)slaC.s.push(i);else if(ed)slaC.e.push(i);else if(hs)slaC.x.push(i);else if(s2)slaC.s2.push(i);\n  });\n  c.sla=slaC.s.length+slaC.s2.length+slaC.e.length+slaC.x.length>0;\n  if(!slaC.s.length&&!slaC.s2.length&&(slaC.e.length||slaC.x.length)){\n    var body=rows.slice(hi+1,hi+300),bestJ=-1,bestM=Infinity;\n    var endOf=function(r){var b=parseDTs(slaC.e.map(function(i){return r[i]||''}).join(' ')),x=parseDTs(slaC.x.map(function(i){return r[i]||''}).join(' '));var E=b[0]||(x.length>1?x[1]:x[0]);return E?E.t:0};\n    for(var j=0;j<H.length;j++){\n      if(slaC.e.indexOf(j)>=0||slaC.x.indexOf(j)>=0)continue;\n      var ds=[],cnt=0,bad=0;\n      body.forEach(function(r){var a=parseDTs(r[j]||'')[0],e=endOf(r);if(!a||!e)return;cnt++;if(e>=a.t)ds.push(e-a.t);else bad++});\n      if(cnt>=3&&bad<=cnt*0.2&&ds.length){ds.sort(function(p,q){return p-q});var m=ds[Math.floor(ds.length/2)];if(m<bestM){bestM=m;bestJ=j}}\n    }\n    if(bestJ>=0){slaC.auto=bestJ;slaC.s=[bestJ]}\n  }\n  var yeni=0,var_=0,malN=0,slaN=0,adds=[],chg=[],malNew=[],mzS=null;\n  rows.slice(hi+1).forEach(function(r){\n    if(r.length<H.length*0.5)return;\n    function g(i){return i>=0&&r[i]?r[i]:''}\n    var o={no:g(c.no),tip:g(c.tip)||'Diğer',mus:g(c.mus),isy:g(c.isy),adr:g(c.adr),ilce:g(c.ilce),ac:g(c.ac),pr:prj(g(c.pr)),uno:g(c.uno),trm:g(c.trm),op:H.indexOf('ortak pos')>=0&&!!g(H.indexOf('ortak pos')),sn:g(c.sn),rs:g(c.rs),mk:g(c.mk),md:g(c.md),mc:g(c.mc)};\n    var od=parseDTs(slaC.opened.slice().sort((a,b)=>Number(/bildirim/.test(H[a]))-Number(/bildirim/.test(H[b]))).map(g).join(' '))[0];o.opened=od?od.t:0;\n    if(c.sla){\n      var a=parseDTs((slaC.s.length?slaC.s:slaC.s2).map(g).join(' ')),b=parseDTs(slaC.e.map(g).join(' ')),x=parseDTs(slaC.x.map(g).join(' '));\n      var S0=a[0]||(x.length>1?x[0]:null),E0=b[0]||(x.length>1?x[1]:x.length===1?x[0]:null);\n      o.ss=S0?S0.t:0;o.hs=S0&&S0.ht?1:0;o.se=E0?E0.t:0;o.he=E0&&E0.ht?1:0;\n    }\n    if(fold(o.tip).indexOf('malzeme')>=0){o.mz=1;o.mt=mzText(o,r,H,c);if(!mzS)mzS=r.map(function(x){return String(x==null?'':x)});malN++}\n    if(!o.no&&!o.adr&&!o.ac)return;\n    if(o.se)slaN++;\n    var id=o.no||fold([o.mus,o.adr,o.ilce,o.ac].join('|')).slice(0,120);\n    if(S.orders[id]){var_++;var ex=S.orders[id],before=JSON.stringify(ex);ex.tip=o.tip;ex.mus=o.mus;ex.isy=o.isy;ex.adr=o.adr;ex.ilce=o.ilce;ex.ac=o.ac;if(c.pr>=0)ex.pr=o.pr;if(c.uno>=0)ex.uno=o.uno;if(c.trm>=0)ex.trm=o.trm;ex.sn=o.sn;ex.rs=o.rs;ex.mk=o.mk;ex.md=o.md;ex.mc=o.mc;ex.opened=o.opened;ex.mz=o.mz;ex.mt=o.mt;if(c.sla){ex.ss=o.ss;ex.hs=o.hs;ex.se=o.se;ex.he=o.he}if(JSON.stringify(ex)!==before)chg.push(ex);return}\n    o.id=id;o.st='open';o.t=Date.now();\n    S.orders[id]=o;yeni++;adds.push(o);\n  });\n  try{if(DB){var sx=function(a){return (a||[]).map(function(x){return String(x==null?'':x).slice(0,200)})};DB.doc('meta/hdr').set({h:sx(rows[hi]),s:[sx(rows[hi+1]),sx(rows[hi+2]),sx(rows[hi+3])].map(function(a){return a.join(' | ')}),m:mzS?sx(mzS).join(' | '):'',t:Date.now()}).catch(function(){})}}catch(e){}\n  persist(adds.concat(chg),malNew);\n  msg(yeni+' yeni iş emri eklendi'+(var_?', '+var_+' tanesi zaten listedeydi':'')+(malN?', '+malN+' malzeme kaydı kurulumlara işlendi':'')+(slaN?', '+slaN+' tanesi SLA’lı':'')+'.'+(c.pr<0?' (Proje sütunu yok)':'')+slaInfo(rows[hi],slaC)+' Üye işyeri no: '+(c.uno>=0?rows[hi][c.uno]:'BULUNAMADI')+' · Terminal no: '+(c.trm>=0?rows[hi][c.trm]:'BULUNAMADI')+'.');\n  render();\n  if(yeni)$('imp').open=false;\n}\n\n/* ---- SLA ---- */\nvar GUN=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];\nfunction p2(n){return (n<10?'0':'')+n}\nvar DTRE=/(\\d{1,2})[.\\/-](\\d{1,2})[.\\/-](\\d{2,4})(?:[ T,]+(\\d{1,2}):(\\d{2})(?::\\d{2})?)?|(\\d{4})-(\\d{1,2})-(\\d{1,2})(?:[ T,]+(\\d{1,2}):(\\d{2})(?::\\d{2})?)?/g;\nfunction mkDT(m){\n  var d,mo,y,h,mi;\n  if(m[6]){y=+m[6];mo=+m[7];d=+m[8];h=m[9];mi=m[10]}\n  else{d=+m[1];mo=+m[2];y=+m[3];if(y<100)y+=2000;h=m[4];mi=m[5]}\n  if(mo<1||mo>12||d<1||d>31)return null;\n  var ht=h!=null&&h!=='';\n  return {t:new Date(y,mo-1,d,ht?+h:0,ht?+mi:0,0,0).getTime(),ht:ht};\n}\nfunction parseDTs(s){\n  s=String(s||'').trim();if(!s)return [];\n  if(/[a-zA-ZçğıöşüÇĞİÖŞÜ]{4,}/.test(s)){var MON=['ocak','subat','mart','nisan','mayis','haziran','temmuz','agustos','eylul','ekim','kasim','aralik'];s=fold(s).replace(/(\\d{1,2})\\s+(ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik)\\s+(\\d{4})/g,function(_,d,m,y){return d+'.'+(MON.indexOf(m)+1)+'.'+y})}\n  if(/^\\d{5}(\\.\\d+)?$/.test(s)){\n    var n=parseFloat(s);\n    if(n>30000&&n<80000){var u=new Date(Math.round((n-25569)*1440)*60000);return [{t:new Date(u.getUTCFullYear(),u.getUTCMonth(),u.getUTCDate(),u.getUTCHours(),u.getUTCMinutes()).getTime(),ht:n%1>0}]}\n  }\n  var out=[],m;DTRE.lastIndex=0;\n  while((m=DTRE.exec(s))){var r=mkDT(m);if(r)out.push(r)}\n  return out;\n}\nfunction hasSla(o){return !!(o&&(o.se||o.ss))}\nfunction slaKey(o){return o.se||o.ss||0}\nfunction fmtDur(ms){var m=Math.round(Math.abs(ms)/60000),d=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60;return d?d+' gün '+h+' sa':h?h+' sa '+mi+' dk':mi+' dk'}\nfunction fmtDT(t,ht){if(!t)return '—';var d=new Date(t);return p2(d.getDate())+'.'+p2(d.getMonth()+1)+'.'+d.getFullYear()+(ht?' '+p2(d.getHours())+':'+p2(d.getMinutes()):'')}\nfunction dLab(t){\n  var d=new Date(t),n=new Date();\n  var a=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime(),b=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();\n  var df=Math.round((b-a)/86400000);\n  return {d:df===0?'Bugün':df===1?'Yarın':df===-1?'Dün':'',f:p2(d.getDate())+'.'+p2(d.getMonth()+1)+'.'+d.getFullYear()+' '+GUN[d.getDay()]};\n}\nfunction fmtHMS(ms){var s=Math.floor(Math.abs(ms)/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),c=s%60;return (d?d+'g ':'')+h+':'+(m<10?'0':'')+m+':'+(c<10?'0':'')+c}\nfunction slaSt(o,now){\n  var s=o.ss||0,e=o.se||0;\n  if(e){\n    var endT=o.he?e:e+86399000;\n    if(now>endT)return {c:'over',l:'SÜRE AŞILDI',v:'+'+fmtHMS(now-endT),t:'SLA AŞILDI · '+fmtDur(now-endT)+' önce'};\n    if(s&&now<s)return {c:'fut',l:'BAŞLAMASINA',v:fmtHMS(s-now),t:fmtDur(s-now)+' sonra başlar'};\n    var left=endT-now;\n    return {c:left<7200000?'soon':'ok',l:'KALAN',v:fmtHMS(left),t:'Kalan '+fmtDur(left)};\n  }\n  if(s)return now<s?{c:'fut',l:'BAŞLAMASINA',v:fmtHMS(s-now),t:fmtDur(s-now)+' sonra başlar'}:{c:'ok',l:'GEÇEN SÜRE',v:fmtHMS(now-s),t:'Başladı · '+fmtDur(now-s)+' önce'};\n  return null;\n}\nfunction slaBox(o){\n  if(!hasSla(o))return '';\n  var st=slaSt(o,Date.now());\n  function row(cls,lbl,t,ht){\n    if(!t)return '<div class=\"slr\"><span class=\"lb '+cls+'\">'+lbl+'</span><b class=\"dt mt\">—</b></div>';\n    var d=new Date(t);\n    return '<div class=\"slr\"><span class=\"lb '+cls+'\">'+lbl+'</span><span class=\"ts-sla-stamp\">'+fmtDT(t,0)+' '+(ht?p2(d.getHours())+':'+p2(d.getMinutes()):'--:--')+'</span></div>';\n  }\n  var g=row('s','BAŞLANGIÇ',o.ss,o.hs)+row('e','BİTİŞ',o.se,o.he);\n  return '<div class=\"sla '+st.c+'\" data-ss=\"'+(o.ss||0)+'\" data-se=\"'+(o.se||0)+'\" data-he=\"'+(o.he?1:0)+'\"><div class=\"slag\">'+g+'</div><span class=\"tk-sla-side\">'+(o.opened?'<span class=\"tk-open-date\"'+odStyle(o.opened)+' title=\"Kayıt açılışı\">'+esc(openedLabel(o.opened))+'</span>':'')+'<span class=\"slar\"><small>'+esc(st.l)+'</small><b>'+esc(st.v)+'</b></span></span></div>';\n}\nvar SCR=0,SCT=0;\nwindow.addEventListener('scroll',function(){SCR=1;clearTimeout(SCT);SCT=setTimeout(function(){SCR=0;slaTick()},200)},{passive:true});\n// Geçici önizleme. Normal eşikler 60 ve 15 dakika.\nvar SLA_LIMIT=60,SLA_HOT=15;\nvar alertPool=[],alertMode='',alertStamp='';\nfunction bankKey(o){return fold(o.mus).replace(/[^a-z]/g,'')}\nfunction installJob(o){var b=jobBank(o);return (b==='QNB'||b==='Yapı Kredi'||/^(fns|qnb|finans|ykb|yapi(ve)?kredi)/.test(bankKey(o)))&&/kurulum/.test(fold(etip(o)))}\nfunction remaining(o,now){\n  if(!o.se||!o.he||o.st==='done'||(/geri\\s*alim/.test(fold(o.tip))&&!/^(ykb|yapikredi)/.test(bankKey(o))))return 0;\n  var delta=o.se-now;return delta>0&&delta<=SLA_LIMIT*60000?Math.ceil(delta/1000):0;\n}\nfunction inAlert(o){\n  return !alertMode||(o.st!=='done'&&(alertMode==='branch'?isBank(o):alertMode==='install'?installJob(o):alertMode==='alt'?!!altAdr(o):!!remaining(o,Date.now())));\n}\nfunction altAdr(o){var address=o.adr||'',note=o.ac||'';if(!address||!note)return '';var f=fold(note);var stop=/(?:tel(?:efon)?|gsm|cep(?:\\s*tel)?|irt(?:ibat)?|yetkili|sahip|not)\\s*[:\\-]|iade\\s*kodu|mng|\\byetkili\\b|(?:\\+?90|0)?\\s*\\(?5\\d{2}\\)?[\\s.-]?\\d{3}[\\s.-]?\\d{2}[\\s.-]?\\d{2}/i;var starts=[],m,r1=/(?:^|[\\n;|.]\\s*|\\s)(?:(?:yeni|servis|kurulum|islem|teslimat)\\s+)?adres(?:i)?\\s*(?:[:\\-]\\s*|\\s+)(?=\\S)/gi,r2=/(?:[a-z0-9.'-]+\\s+)?[a-z0-9.'-]+\\s+(?:mahallesi|mahalle|mah|mh)\\b/gi;while((m=r1.exec(f)))starts.push(m.index+m[0].length);while((m=r2.exec(f)))starts.push(m.index);var key=function(s){return fold(s).replace(/[^a-z0-9]/g,'')};var canon=function(s){return key(s).replace(/mahalle(si)?|mah/g,'mh').replace(/sokak|sokagi|sok/g,'sk').replace(/cadde(si)?|cad/g,'cd').replace(/kapi|numara|no/g,'')};var street=function(s){var x=fold(s).match(/([a-z0-9]+)\\s+(?:sokak|sokagi|sok|sk|caddesi|cadde|cad|cd|bulvari|blv)(?=[.\\s,])/);return x?x[1]:''};var a=canon(address);for(var i=0;i<starts.length;i++){var st=starts[i],rest=f.slice(st),lead=(rest.match(/^\\s*adres(?:i)?\\s*[:\\-]?\\s*/i)||[''])[0].length;rest=rest.slice(lead);var cut=rest.search(stop),len=Math.min(cut>=0?cut:rest.length,200);var alt=note.slice(st+lead,st+lead+len).replace(/^[\\s:,.\\-\\/]+|[\\s,;:\\-\\/.]+$/g,'');var c=canon(alt),fa=fold(alt);if(alt.length<12||!street(alt)||!/(?:no|numara)\\s*[:.]?\\s*\\d/.test(fa)||/\\?|belki|olabilir|teyit|iptal/.test(fa)||a.indexOf(c)>=0||c.indexOf(a)>=0||key(street(address))===key(street(alt)))continue;return alt;}return '';}\nfunction warningBars(all){\n  alertPool=all.filter(o=>o.st!=='done');\n  var parts=[];\n  function bar(id,count,label){\n    if(count)parts.push('<button type=\"button\" data-watch=\"'+id+'\" aria-pressed=\"'+(alertMode===id)+'\">'+count+' '+label+'<b>'+(alertMode===id?'Tümünü göster':'Göster')+'</b></button>');\n    else if(alertMode===id)alertMode='';\n  }\n  bar('branch',alertPool.filter(isBank).length,'şubeden iş');\n  bar('install',alertPool.filter(installJob).length,'QNB / YKB kurulum');\n  bar('alt',alertPool.filter(altAdr).length,'açıklamada farklı adres');\n  $('jobAlerts').innerHTML=parts.join('');\n  alertStamp=null;updateUrgent(true);\n}\nfunction updateUrgent(initial){\n  var now=Date.now(),near=alertPool.filter(o=>remaining(o,now)).sort((a,b)=>a.se-b.se);\n  var stamp=near.map(o=>o.no+'-'+o.se).join('|');\n  if(!initial&&alertMode==='sla'&&stamp!==alertStamp){render();return}\n  if(!near.length&&alertMode==='sla')alertMode='';\n  if(stamp!==alertStamp){\n    alertStamp=stamp;\n    $('dueAlerts').innerHTML=near.length?'<button type=\"button\" data-watch=\"sla\" aria-pressed=\"'+(alertMode==='sla')+'\">⏰ 1 saatten az kaldı · '+near.length+' iş<b>'+(alertMode==='sla'?'Tümünü göster':'Göster')+'</b></button><div>'+near.map((o,i)=>'<button type=\"button\" data-urgent=\"'+i+'\"><span><i>'+esc(o.isy||o.no)+'</i><small>'+esc(etip(o))+'</small></span><b></b></button>').join('')+'</div>':'';\n  }\n  $('dueAlerts').querySelectorAll('[data-urgent]').forEach((b,i)=>{\n    var sec=remaining(near[i],now);b.job=near[i];b.classList.toggle('hot',sec<=SLA_HOT*60);\n    b.lastChild.textContent=(sec>=3600?Math.floor(sec/3600)+':':'')+String(Math.floor(sec/60)%60).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');\n  });\n}\nfunction resetQuick(){pickBank='';\n  S.type='Tümü';S.cat='';S.newOnly=false;S.age='';S.q='';$('q').value='';\n  try{var input=window.__tsSearch;if(input)input.value=''}catch(_){}\n}\n\nfunction slaTick(){\n  updateUrgent(false);\n  if(SCR)return;\n  nearTick();\n  var n=Date.now(),vh=window.innerHeight||800;\n  [].forEach.call(document.querySelectorAll('.sla[data-se]'),function(el){\n    var r=el.getBoundingClientRect();\n    if(r.bottom<-60||r.top>vh+60)return;\n    var st=slaSt({ss:+el.dataset.ss,se:+el.dataset.se,he:+el.dataset.he},n);\n    if(!st)return;\n    if(el.dataset.cmp){var co={ss:+el.dataset.ss,se:+el.dataset.se,he:+el.dataset.he},cs=cmpSla(st,co,n);st={c:cmpCls(st,co,n),v:cs.v,l:cs.l}}\n    var cn='sla '+st.c;if(el.className!==cn)el.className=cn;\n    var b=el.querySelector('.slar b'),sm=el.querySelector('.slar small');\n    if(b&&sm){if(b.textContent!==st.v)b.textContent=st.v;if(sm.textContent!==st.l)sm.textContent=st.l}\n  });\n}\nfunction slaInfo(h,C){\n  var s=C.s.length?C.s:C.s2;\n  function nm(a){return a.map(function(i){return h[i]}).join(' + ')}\n  if(!s.length&&!C.e.length&&!C.x.length)return ' ⚠️ SLA sütunu bulunamadı. Başlıklar: '+h.join(' | ');\n  var dh=h.filter(function(x){return /tarih|saat|zaman|sla|sure|basl|bitis/.test(fold(x))}).join(' | ');\n  return ' SLA başlangıç: '+(s.length?nm(s)+(C.auto!=null?' (tahmin)':''):'BULUNAMADI')+' · SLA bitiş: '+(C.e.length?nm(C.e):C.x.length?nm(C.x):'BULUNAMADI')+(s.length?'':' ⚠️ Tarih/saat başlıkları: '+dh);\n}\nvar DAYN=new Date().getDate();\nsetInterval(function(){if(new Date().getDate()!==DAYN){DAYN=new Date().getDate();render()}else slaTick()},30000);\nsetInterval(slaTick,1000);\ndocument.addEventListener('visibilitychange',function(){if(!document.hidden){if(new Date().getDate()!==DAYN){DAYN=new Date().getDate();render()}else slaTick()}});\n\n/* ---- çizim ---- */\nfunction copyBtn(t){return '<button class=\"sm\" data-act=\"copy\" data-c=\"'+esc(t)+'\">📋 Adres</button>'}\nfunction mapRow(q,big,label,ctext){\n  var h='';\n  if(big)h+='<section class=\"map-section\"><div class=\"map-address\">'+esc(label)+'</div><div class=\"arow\"><a class=\"btn sm gbtn\" target=\"_blank\" rel=\"noopener\" href=\"'+esc(gl(q))+'\">'+\"<svg aria-hidden=\\\"true\\\" viewBox=\\\"0 0 24 34\\\"><path fill=\\\"#4285f4\\\" d=\\\"M12 0C8 0 5 2 3 4l6 5 7-8Z\\\"/><path fill=\\\"#ea4335\\\" d=\\\"M3 4a12 12 0 0 0-3 9l5 2 4-6Z\\\"/><path fill=\\\"#fbbc04\\\" d=\\\"M0 13q0 5 5 10l6-7-2-7Z\\\"/><path fill=\\\"#1a73e8\\\" d=\\\"M16 0.7 9 9l6 6 7-9Q20 2 16 .7\\\"/><path fill=\\\"#34a853\\\" d=\\\"M22 5.5 5 23q5 6 6 10a1 1 0 0 0 2 0c2-8 15-15 9-27.5Z\\\"/><circle cx=\\\"12\\\" cy=\\\"12\\\" r=\\\"4.4\\\" fill=\\\"#173657\\\"/></svg>\"+'Google</a><a class=\"go'+(ctext?' yc':'')+'\" target=\"_blank\" rel=\"noopener\"'+(ctext?' data-c=\"'+esc(ctext)+'\"':'')+' href=\"'+esc(yl(q))+'\">'+YLOGO+'Yandex Maps</a></div>';\n  if(big)return h+'</section>';\n  h+='<div class=\"row\">';\n  if(!big)h+='<a class=\"btn sm\" target=\"_blank\" rel=\"noopener\" href=\"'+esc(yl(q))+'\">Yandex</a>';\n  h+='<a class=\"btn sm gbtn\" target=\"_blank\" rel=\"noopener\" href=\"'+esc(gl(q))+'\">'+GMI+'Google Haritalar</a>'+copyBtn(q.replace(/ İstanbul$/,''))+'</div>';\n  return h;\n}\n// Yeni iş: bugün başlayan ya da üzerine bugün atanan (ts-known-jobs ilk görülme anı). Bugün kurulan kayıtta ilk okumadaki işlerin ne zaman atandığı bilinmez.\nvar KN={t:0,k:{},ilk:0};\nfunction isNew(o){\n  var b=new Date().setHours(0,0,0,0),n=Date.now();if(o.ss>=b&&o.ss<b+864e5)return true;\n  if(n-KN.t>3000||n<KN.t){var k={};try{k=JSON.parse(localStorage.getItem('ts-known-jobs')||'{}')||{}}catch(e){}KN={t:n,k:k,ilk:Math.min.apply(null,Object.keys(k).map(function(x){return k[x]}))}}\n  if(!isFinite(KN.ilk)||KN.ilk>=b&&!KN.k[String(o.no).trim()])return false;\n  var g=KN.k[String(o.no).trim()];return !g||g>=b&&g!==KN.ilk;\n}\nfunction nw(o){return isNew(o)&&o.st!=='done'}\n// Yeni iş şeridi × ile gizlenir; gizlenen işler sayılmaz, sonra gelen yeni iş şeridi geri getirir.\nvar NEWX=null;\nfunction newKey(o){return String(o.no||ky(o)).trim()}\nfunction newbar(o){if(!NEWX){try{NEWX=JSON.parse(localStorage.getItem('ts-yeni-gizle')||'[]')}catch(e){}if(!Array.isArray(NEWX))NEWX=[]}return nw(o)&&NEWX.indexOf(newKey(o))<0}\nfunction jobAge(o){return o.pr||o.st==='done'?'':isNew(o)?'new':'old'}\nfunction isOrtak(o){return !!o.op||/ortak\\s*pos/.test(fold(o.tip))}\nfunction opTag(o){return isOrtak(o)?'<span class=\"optag\">Ortak POS</span>':''}\nfunction bkRow(o){\n  if(!CAN_GO||!o.no||!isOrtak(o))return '';\n  return '<div class=\"bkrow\"><button class=\"gobtn\" data-act=\"banks\" data-no=\"'+esc(o.no)+'\"><svg class=\"bkic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 9.5 12 4l9 5.5M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 20h18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg><span>Tüm bankaların terminal sayfası</span></button></div>';\n}\nfunction devRow(o){\n  var nm=[o.mk,o.md].filter(Boolean).join(' '),code=o.mc||'',sn=o.sn||o.rs||'';\n  if(!nm&&!code&&!sn)return '';\n  return '<div class=\"dev\"><span class=\"dn\">📟 '+esc(nm||code||'Cihaz')+(nm&&code?'<i>'+esc(code)+'</i>':'')+'</span>'+(sn?'<button class=\"sm dsn\" data-act=\"copy\" data-c=\"'+esc(sn)+'\">SN '+esc(sn)+'</button>':'')+'</div>';\n}\nfunction odStyle(t){var d=new Date(t),n=new Date();n.setHours(0,0,0,0);return Number.isFinite(+d)&&d<n?' style=\"color:#ef4444!important;-webkit-text-fill-color:#ef4444!important;font-weight:800\"':'';}\nfunction openedLabel(t){if(!t)return '';var d=new Date(t);if(!Number.isFinite(+d))return '';return new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long'}).format(d);}\nfunction endLabel(o){if(!o.se)return '';var d=new Date(o.se);if(!Number.isFinite(+d))return '';var h=o.he?p2(d.getHours())+':'+p2(d.getMinutes()):'';if(d.toDateString()===new Date().toDateString())return 'Bitiş '+(h||'bugün');return (new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'short'}).format(d)+' '+h).trim();}\nfunction openedAge(t){var d=new Date(t),n=new Date();if(!t||!Number.isFinite(+d))return 0;d.setHours(0,0,0,0);n.setHours(0,0,0,0);return Math.max(0,Math.round((n-d)/86400000));}\nfunction openedTag(t){var l=openedLabel(t),a=openedAge(t);return l?'<span class=\"tk-open-date'+(a>1?' tk-od2':a?' tk-od1':'')+'\" title=\"Geliş tarihi\">'+esc(l+(a>1?' · '+a+' gün önce':''))+'</span>':'';}\n// Bugün veya yarın 11:00'dan önce dolan iş: saat sarı.\nfunction earlyEnd(o,now){if(!o.se||!o.he||o.se<now)return false;var d=new Date(o.se),a=new Date(now),b=new Date(o.se);a.setHours(0,0,0,0);b.setHours(0,0,0,0);return d.getHours()<11&&Math.round((b-a)/86400000)<=1;}\nfunction cmpCls(st,o,now){return st.c+(st.c!=='soon'&&st.c!=='over'&&earlyEnd(o,now)?' tk-sabah':'');}\n// Kompakt kart kutusu: sayaç yalnız son 3 saatte ve süre aşımında sayar; daha uzunsa yalnız bitiş saati.\nfunction cmpSla(st,o,now){if(o.se&&st.c!=='over'&&(o.he?o.se:o.se+86399000)-now>10800000){var d=new Date(o.se),t=d.toDateString()===new Date(now).toDateString(),g=t?'Bugün':new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'short'}).format(d);return o.he?{v:p2(d.getHours())+':'+p2(d.getMinutes()),l:t?'Bitiş':'Bitiş '+g}:{v:g,l:'Bitiş'};}if(st.c==='fut')return {v:st.v,l:'Başlamasına'};return {v:st.v,l:endLabel(o)};}\nfunction cmpRow(o,bank,mal){var p='',sl='<span class=\"tk-nosla\">Bitiş yok</span>';if(o.mus)p+='<span class=\"bn\"'+bkStyle(o.mus)+'>'+esc(bankaAdi(o.mus))+'</span>';p+='<span class=\"tb'+tcls(o)+'\">'+esc(etip(o))+'</span>';if(o.se){var st=slaSt(o,Date.now());if(st){var cs=cmpSla(st,o,Date.now());sl='<span class=\"sla '+cmpCls(st,o,Date.now())+'\" data-cmp=\"1\" data-ss=\"'+(o.ss||0)+'\" data-se=\"'+(o.se||0)+'\" data-he=\"'+(o.he?1:0)+'\"><span class=\"slar\"><b>'+esc(cs.v)+'</b><small>'+esc(cs.l)+'</small></span></span>'}}return '<div class=\"cmr\"><button type=\"button\" class=\"isy job-details\" aria-expanded=\"false\" title=\"İş ayrıntılarını aç\">'+(pri(o)?'⚠️ ':'')+nearTag(o)+opTag(o)+(nw(o)?'<span style=\"color:#60d5ff\">● </span>':'')+esc(o.isy||o.no||'İş ayrıntıları')+' ▸</button><div class=\"cmm\"><span class=\"cpl\">'+p+'</span>'+openedTag(o.opened)+sl+'</div><span class=\"gw\">'+(isLast(o)?lastSm():CAN_GO&&o.no?'<button class=\"gobtn plus\" data-act=\"goto\" data-no=\"'+esc(o.no)+'\" title=\"İş emrine gir\">+</button>':'')+'</span></div>'}\nfunction card(o){\n  var bank=isBank(o);\n  var ml=malOf(o),mal=!!ml;\n  \n  var h='<div class=\"card'+(bank&&tcls(o)!==' ari'?' bank':'')+tcls(o)+(pri(o)?' onc':(vip(o)&&tcls(o)!==' ari')?' vip':'')+(o.pr?' proje':'')+(nw(o)?' isnew':'')+(isLast(o)?' last':'')+(o===NEARO?' ts-yakinda':'')+(S.cmp?(EXP[o.no||ky(o)]?' tk-focused-job':' cmp'):'')+(S.cmp?'\" data-k=\"'+esc(o.no||ky(o)):'')+'\">';\n  if(S.cmp&&!EXP[o.no||ky(o)])return h+cmpRow(o,bank,mal)+'</div>';\n  if(S.cmp||o.isy||(CAN_GO&&o.no))h+='<div class=\"isyrow\">'+(S.cmp?'<button type=\"button\" class=\"isy job-details\" aria-expanded=\"true\">'+nearTag(o)+opTag(o)+esc(o.isy||o.no||'İş ayrıntıları')+' ▴</button>':'<div class=\"isy\">'+esc(o.isy||o.no)+'</div>')+(isLast(o)?lastBtn():'')+(CAN_GO&&o.no?'<button class=\"gobtn plus\" data-act=\"goto\" data-no=\"'+esc(o.no)+'\" title=\"İş emrine gir\">+</button>':'')+'</div>';\n  h+='<div class=\"tbar\">'+(nw(o)?'<span class=\"newtag\">Yeni iş</span>':'')+(o.mus?'<span class=\"bn\"'+bkStyle(o.mus)+'>'+esc(bankaAdi(o.mus))+'</span>':'')+'<span class=\"tb'+tcls(o)+'\">'+esc(etip(o))+'</span>'+(bank?'<span class=\"sbp\">🏦 ŞUBE</span>':'')+(mal?'<span class=\"mal\">+ MALZEMELİ</span>':'')+(o.pr?'<span class=\"pj\">📁 '+esc(o.pr)+'</span>':'')+'</div>';\n\n\n  if(pri(o))h+='<div class=\"warn\">⚠️ ÖNCELİKLİ KURULUM</div>';\n\n\n\n  h+='<div class=\"job-refs\">'+(o.no?'<button class=\"sm bno\" data-act=\"copy\" data-c=\"'+esc(o.no)+'\" title=\"İş emri numarasını kopyala\"><small>İŞ EMRİ ⧉</small>'+esc(String(o.no).replace(/^0+/,''))+'</button>':'')+\n    (o.uno?'<button class=\"sm ref\" data-act=\"copy\" data-c=\"'+esc(o.uno)+'\" title=\"Üye işyeri numarasını kopyala\"><small>ÜYE ⧉</small><b>'+esc(String(o.uno).replace(/^0+(?=\d)/,''))+'</b></button>':'')+\n    (o.trm?'<button class=\"sm ref\" data-act=\"copy\" data-c=\"'+esc(o.trm)+'\" title=\"Terminal numarasını kopyala\"><small>TRM ⧉</small><b>'+esc(String(o.trm).replace(/^0+(?=\d)/,''))+'</b></button>':'')+'</div>';\n  h+=bkRow(o);h+=devRow(o);h+=slaBox(o);\n  if(o.adr)h+=mapRow(sorgu(o.adr,o.ilce,o.isy),true,o.adr,o.isy);\n  if(ml)h+=ml.map(function(m){return '<div class=\"mzr\"><b class=\"mzi\" title=\"Malzeme\">'+PKI+'</b>'+(m.no?'<button class=\"sm bno\" data-act=\"copy\" data-c=\"'+esc(m.no)+'\">📋 '+esc(m.no)+'</button>':'')+'<span title=\"'+esc(m.mt||'')+'\">'+mzTxt(m.mt)+'</span>'+(CAN_GO&&m.no?'<button class=\"gobtn plus\" data-act=\"goto\" data-no=\"'+esc(m.no)+'\" title=\"Malzeme çağrısına gir\">+</button>':'')+'</div>'}).join('');\n  \n  \n\n  if(o.ac){\n    var det='<div class=\"ac\">'+esc(o.ac)+'</div>';\n    var ph=phones(o.ac);\n    if(ph.length)det=ph.map(function(p){return '<div class=\"prow\">'+(p.indexOf('05')===0?'<a class=\"btn sm wa\" target=\"_blank\" rel=\"noopener\" href=\"https://wa.me/90'+p.slice(1)+'\" title=\"WhatsApp\" aria-label=\"WhatsApp\">'+WAI+'</a>':'')+'<button class=\"sm pno\" data-act=\"copy\" data-c=\"'+p+'\" title=\"Numarayı kopyala\">'+p.slice(0,4)+' '+p.slice(4,7)+' '+p.slice(7,9)+' '+p.slice(9)+'</button><a class=\"btn sm call\" target=\"_top\" href=\"tel:'+p+'\">'+PHI+'Ara</a></div>'}).join('')+det;\n    var m=ACR.exec(o.ac);\n    if(m)det+='<div class=\"sub\"><b>'+(bank?'🏦 Banka/şube adresi':'📍 Açıklamadaki adres')+'</b>'+esc(m[0])+mapRow(sorgu(m[0],o.ilce),false)+'</div>';\n    if(bank){\n      var sb=subeAdi(o.ac),banka=bankaAdi(o.mus),q2=(banka+' '+(sb||o.ilce)+' Şubesi İstanbul').replace(/\\s+/g,' ').trim();\n      det+='<div class=\"sub\"><b>🔎 Şube araması</b><div class=\"q\">'+esc(q2)+(sb?'':' (şube adı bulunamadı, ilçe kullanıldı)')+'</div>'\n        +'<div class=\"row\"><a class=\"btn sm\" target=\"_blank\" rel=\"noopener\" href=\"'+esc(yl(q2))+'\">Yandex\\'te ara</a>'\n        +'<a class=\"btn sm\" target=\"_blank\" rel=\"noopener\" href=\"'+esc(gl(q2))+'\">Google Haritalar\\'da ara</a></div></div>';\n    }\n    var K=esc(ky(o)),op=!!OPEN[ky(o)],pc='';\n    if(ph.length)pc=ph.length===1?'<a class=\"pcall\" target=\"_top\" href=\"tel:'+ph[0]+'\" aria-label=\"Telefonla ara\" title=\"Ara\">'+PHI+'<span>Ara</span></a>':'<button class=\"pcall\" data-dtk=\"'+K+'\" data-open=\"1\" aria-label=\"Telefonları göster\" title=\"Telefonlar\">'+PHI+'<span>Numaralar</span></button>';\n    h+='<div class=\"dtw\"><div class=\"dtr\"><button class=\"dts'+(op?' open':'')+'\" data-dtk=\"'+K+'\"><b class=\"acl\">AÇIKLAMA</b><span>'+esc(o.ac)+'</span></button>'+pc+'</div><div class=\"dtc\"'+(op?'':' hidden')+'>'+det+'</div></div>';\n  }\n  return h+'</div>';\n}\n/* ---- iPhone widget özeti (yalnız Mac açıkken; gönderimi dış betik yapar) ---- */\nvar WLAST=null;\nfunction wPush(all,nd,np){\n  try{if(!parent.tsWidgetSend)return}catch(e){return}\n  WLAST=[all,nd,np];\n  var now=Date.now(),jobs=[],kap=0;\n  try{kap=parent.tsClosedMineStats().today}catch(e){}\n  all.forEach(function(o){\n    if(o.st==='done')return;\n    var w=[],se=0;\n    if(o.se&&o.se>now&&o.se-now<=4*3600000&&remaining(o,o.se-1000))se=o.se;\n    if(altAdr(o))w.push('adres');\n    if(installJob(o))w.push(jobBank(o)==='Yapı Kredi'?'ykb':'qnb');\n    if(se||w.length)jobs.push({no:String(o.no||''),ad:String(o.isy||o.mus||o.no||'').slice(0,40),tip:String(etip(o)||'').slice(0,24),se:se,w:w});\n  });\n  jobs.sort(function(a,b){return (a.se||9e15)-(b.se||9e15)});\n  parent.tsWidgetSend({v:1,t:now,toplam:all.length,gunluk:nd,proje:np,kapama:kap,yeni:all.filter(nw).length,isler:jobs.slice(0,40)});\n}\nsetInterval(function(){if(WLAST)try{wPush(WLAST[0],WLAST[1],WLAST[2])}catch(e){}},60000);\nfunction render(){\n  var all0=Object.keys(S.orders).map(function(k){return S.orders[k]});buildMz(all0);var all=all0.filter(function(o){return !(o.mz&&KUR[ky(o)])});\n  if(S.hideIlave==null){try{S.hideIlave=localStorage.getItem('ts-hide-ilave')==='1'}catch(e){S.hideIlave=false}}\n  var ilvN=all.filter(isIlave).length;if(S.hideIlave&&!S.q)all=all.filter(function(o){return !isIlave(o)});\n  $('ilaveb').innerHTML=ilvN?'<button type=\"button\" class=\"newb ilvb\" data-ilave=\"1\" aria-pressed=\"'+!!S.hideIlave+'\">'+(S.hideIlave?ilvN+' Ortak POS İlave gizli':'Ortak POS İlave · '+ilvN)+'<b>'+(S.hideIlave?'Göster':'Gizle')+'</b></button>':'';\n  \n  var inTab=all;\n  var types=[];all.forEach(function(o){var t=etip(o);if(types.indexOf(t)<0)types.push(t)});\n  if(S.type===SLAT)S.type='Tümü';\n  if(S.type!=='Tümü'&&types.indexOf(S.type)<0)S.type='Tümü';\n  if(S.age&&!all.some(function(o){return jobAge(o)===S.age}))S.age='';\n\n  var nn=all.filter(newbar).length;if(!nn)S.newOnly=false;\n  $('newb').innerHTML=nn?'<button type=\"button\" class=\"newb\" data-newf=\"1\" aria-pressed=\"'+!!S.newOnly+'\">'+nn+' yeni iş geldi<b>'+(S.newOnly?'Tümünü göster':'Göster')+'</b></button><button type=\"button\" class=\"newx\" data-newx=\"1\" aria-label=\"Yeni iş şeridini gizle\" title=\"Gizle\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6 6 18\"/></svg></button>':'';\n  warningBars(all);\n  var nd=all.filter(function(o){return !o.pr}).length,np=all.length-nd;\n  $('cats').innerHTML='<button type=\"button\" class=\"tot\" data-all=\"1\"><b>'+all.length+'</b>TOPLAM</button><button type=\"button\" data-cat=\"d\" class=\"d'+(S.cat==='d'?' on':'')+'\"><b>'+nd+'</b>GÜNLÜK</button><button type=\"button\" data-cat=\"p\" class=\"p'+(S.cat==='p'?' on':'')+'\"><b>'+np+'</b>PROJE</button>'+(function(){try{var s=parent.tsClosedMineStats();return '<button type=\"button\" class=\"kap\" data-kap=\"1\" aria-label=\"Bugün kapatılan işler\"><b>'+s.today+'</b>KAPAMA</button>'}catch(e){return ''}})()+'<button type=\"button\" class=\"fltb\" data-fltb=\"1\" aria-controls=\"flt\" aria-expanded=\"'+$('flt').open+'\" aria-label=\"Filtreler ve araçlar\">▾</button>';\n  try{localStorage.setItem('ts-gunluk-adet',nd)}catch(e){}\n  try{wPush(all,nd,np)}catch(e){}\n  var kapB=$('cats').querySelector('.kap');if(kapB)kapB.onclick=function(ev){ev.stopPropagation();try{parent.tsShowClosedMine()}catch(e){}};\n  drawPicks(all);\n\n\n  var shown=inTab.filter(function(o){return (!pickBank||jobBank(o)===pickBank)&&inAlert(o)&&(S.type==='Tümü'||etip(o)===S.type)&&(!S.age||jobAge(o)===S.age)&&(!S.cat||(S.cat==='p')===!!o.pr)&&(!S.q||hay(o).indexOf(fold(S.q))>=0)&&(!S.newOnly||newbar(o))});\n  shown.sort(function(a,b){\n    var xa=a.pr?1:0,xb=b.pr?1:0;if(xa!==xb)return xa-xb;var wa=nw(a)?0:1,wb=nw(b)?0:1;if(wa!==wb)return wa-wb;var pa=pri(a)?0:1,pb=pri(b)?0:1;if(pa!==pb)return pa-pb;var ta=tRank(a),tb=tRank(b);if(ta!==tb)return ta-tb;var sa=hasSla(a)?0:1,sb=hasSla(b)?0:1;if(sa!==sb)return sa-sb;if(!sa&&slaKey(a)!==slaKey(b))return slaKey(a)-slaKey(b);var ba=isBank(a)?0:1,bb=isBank(b)?0:1;\n    return ba-bb||a.t-b.t;\n  });\n  if(S.sort==='mah')shown.sort(function(a,b){var xa=a.pr?1:0,xb=b.pr?1:0;if(xa!==xb)return xa-xb;var pa=pri(a)?0:1,pb=pri(b)?0:1;if(pa!==pb)return pa-pb;var za=hasSla(a)?0:1,zb=hasSla(b)?0:1;if(za!==zb)return za-zb;if(!za)return slaKey(a)-slaKey(b);var ka=gk(a),kb=gk(b);if(ka!==kb)return ka<kb?-1:1;var ca=fold(temizle(tmz2(a.adr,a.isy))),cb=fold(temizle(tmz2(b.adr,b.isy)));return ca<cb?-1:ca>cb?1:0});\n  try{var IDM={};all.forEach(function(q){if(q&&q.no&&(q.uno||q.trm))IDM[q.no]={u:q.uno||'',t:q.trm||'',ss:q.ss||0,se:q.se||0,hs:q.hs?1:0,he:q.he?1:0}});localStorage.setItem('tdk_ids',JSON.stringify(IDM))}catch(e){}var tb=$('cats').querySelector('.tot b');if(tb){tb.textContent=(S.q||pickBank||S.age||S.type!=='Tümü'?shown.length+'/':'')+all.length;if(DB)tb.parentNode.title='Tüm işleri göster ☁️'}var ct=$('cmpT');if(ct){ct.classList.toggle('on',!!S.cmp);ct.setAttribute('aria-checked',S.cmp?'true':'false')}\n  LASTO=findLast(shown);if(LASTO)shown=[LASTO].concat(shown.filter(function(x){return x!==LASTO}));\n  var ny=nearNow();NEARN=ny?ny.no:'';NEARO=findNo(shown,NEARN);if(NEARO)shown=[NEARO].concat(shown.filter(function(x){return x!==NEARO}));\n  S.cur=shown;$('flt').classList.toggle('act',!!pickBank||!!S.age||S.type!=='Tümü'||S.sort==='mah');var fb=$('cats').querySelector('.fltb');if(fb){fb.textContent=$('flt').open?'▴':'▾';fb.classList.toggle('act',$('flt').classList.contains('act'))}$('list').innerHTML=shown.length?listHtml(shown):'<div class=\"msg\">Bu listede iş emri yok.</div>';\n}\n\n/* ---- olaylar ---- */\ndocument.addEventListener('click',function(e){\n  var cm=e.target.closest('.card[data-k]');var control=e.target.closest('button,a,input,select,textarea,label,summary,[role=\"button\"],[data-act],[tabindex]');if(cm&&S.cmp&&(!control||control.classList.contains('job-details'))){var sw=function(on){var o=null,c=S.cur||[];for(var i=0;i<c.length;i++)if((c[i].no||ky(c[i]))===cm.dataset.k){o=c[i];break}if(!o){render();return}if(on)EXP[cm.dataset.k]=1;else delete EXP[cm.dataset.k];var t=document.createElement('div');t.innerHTML=card(o);if(t.firstChild){var next=t.firstChild;cm.replaceWith(next);var toggle=next.querySelector(\".job-details\");if(toggle)toggle.focus();}else render()};if(cm.classList.contains('cmp')){sw(1);return}if(e.target.closest('.isyrow,.tbar')){sw(0);return}}\n  var rf=e.target.closest('.job-refs [data-act=full]');if(rf){rf.classList.toggle('full');return}var el=e.target.closest('button');if(!el)return;\n  if(el.dataset.dtk){var dk=el.dataset.dtk,w=el.closest('.dtw'),c=w&&w.querySelector('.dtc'),bb=w&&w.querySelector('.dts');if(c){var sh=el.dataset.open?true:c.hidden;c.hidden=!sh;if(bb)bb.classList.toggle('open',sh);if(sh)OPEN[dk]=1;else delete OPEN[dk]}return}\n  if(el.dataset.tab){S.tab=el.dataset.tab;render();return}\n  if(el.dataset.watch||el.job){\n    var target=el.job,mode=el.dataset.watch;resetQuick();\n    alertMode=target||mode===alertMode?'':mode;\n    if(target)EXP[target.no||ky(target)]=1;\n    render();\n    if(target){\n      var row=Array.from(document.querySelectorAll('.card')).find(n=>n.dataset.k===(target.no||ky(target)))||document.querySelectorAll('.card')[S.cur.indexOf(target)];\n      if(row){\n        var rm=matchMedia('(prefers-reduced-motion: reduce)').matches,de=document.documentElement;de.classList.add('ts-jump');row.getBoundingClientRect();row.scrollIntoView({block:'center',behavior:rm?'instant':'smooth'});clearTimeout(window.__tsJump);var fix=function(){clearTimeout(window.__tsJump);removeEventListener('scrollend',fix);if(row.isConnected){var bx=row.getBoundingClientRect();if(bx.top<0||bx.bottom>innerHeight)row.scrollIntoView({block:bx.height>innerHeight?'start':'center',behavior:'instant'})}de.classList.remove('ts-jump')};removeEventListener('scrollend',window.__tsFix||fix);window.__tsFix=fix;if(rm)setTimeout(fix,50);else{addEventListener('scrollend',fix);window.__tsJump=setTimeout(fix,1800)}\n        var ring=document.createElement('span');ring.className='ts-beacon';ring.setAttribute('aria-hidden','true');var badge=document.createElement('b');badge.textContent='👉 Bu iş';badge.style.cssText='position:absolute;right:8px;bottom:6px;background:#ffda65;color:#231e12;padding:3px 9px;border-radius:8px';ring.append(badge);row.append(ring);\n        if(!matchMedia('(prefers-reduced-motion: reduce)').matches)ring.animate([{opacity:.65},{opacity:1}],{duration:650,iterations:1});\n        setTimeout(()=>ring.remove(),2700);\n      }\n    }\n    return;\n  }\n  if(el.dataset.ilave){S.hideIlave=!S.hideIlave;try{localStorage.setItem('ts-hide-ilave',S.hideIlave?'1':'')}catch(e){}render();return}\n  if(el.dataset.newx){NEWX=Object.keys(S.orders).map(function(k){return S.orders[k]}).filter(nw).map(newKey);try{localStorage.setItem('ts-yeni-gizle',JSON.stringify(NEWX))}catch(e){}S.newOnly=false;render();return}\n  if(el.dataset.newf){var show=!S.newOnly;alertMode='';resetQuick();S.newOnly=show;render();return}\n  if(el.dataset.all||el.dataset.cat)alertMode='';\n  if(el.dataset.cmp){S.cmp=!S.cmp;EXP={};try{localStorage.setItem('tdk_cmp',S.cmp?'1':'')}catch(e){}render();return}\n  if(el.dataset.all){resetQuick();render();return}\n  if(el.dataset.fltb){var ff=$('flt');ff.open=!ff.open;return}\n  if(el.dataset.cat){S.age='';S.cat=S.cat===el.dataset.cat?'':el.dataset.cat;render();return}\n  var act=el.dataset.act;\n  if(act==='full'){el.classList.toggle('full');return}\n  if(act==='copy'){\n    if(el.closest('.job-refs'))el.classList.toggle('full');\n    var t=el.dataset.c,ok=false;\n    var done=function(){if(el.closest('.job-refs')){var label=el.querySelector('small');if(!label.dataset.l)label.dataset.l=label.textContent;label.textContent=ok?'Kopyalandı ✓':'Kopyalanamadı';clearTimeout(el.copyTimer);el.copyTimer=setTimeout(()=>label.textContent=label.dataset.l,1500);return}if(!el.dataset.orig)el.dataset.orig=el.textContent;el.textContent=ok?'Kopyalandı ✓':'Kopyalanamadı';if(ok)el.classList.add('copied');clearTimeout(el.copyTimer);el.copyTimer=setTimeout(function(){el.textContent=el.dataset.orig;el.classList.remove('copied')},1500)};\n    if(navigator.clipboard&&navigator.clipboard.writeText){\n      navigator.clipboard.writeText(t).then(function(){ok=true;done()},function(){ok=fb(t);done()});\n    }else{ok=fb(t);done()}\n    return;\n  }\n  if(act==='goto'){try{localStorage.setItem('tdk_last',el.dataset.no)}catch(e){}try{window.parent.__tdkOpen(el.dataset.no)}catch(e){}return}\n  if(act==='banks'){try{window.parent.__tdkBanks(el.dataset.no)}catch(e){}return}\n  var o=S.orders[el.dataset.id];if(!o)return;\n  if(act==='done')o.st='done';else if(act==='post')o.st='post';else if(act==='open')o.st='open';\n  save();render();\n});\nfunction fb(t){\n  var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';\n  document.body.appendChild(a);a.select();var ok=false;\n  try{ok=document.execCommand('copy')}catch(e){}\n  a.remove();return ok;\n}\n$('file').addEventListener('change',function(){\n  var f=this.files[0];if(!f)return;\n  var r=new FileReader();\n  r.onload=function(){\n    try{\n      var t=decode(r.result),rows=/<tr/i.test(t)?rowsFromHtml(t):rowsFromText(t);\n      ingest(rows);\n    }catch(err){msg('Dosya okunamadı: '+err.message)}\n  };\n  r.readAsArrayBuffer(f);this.value='';\n});\n// Yenilemede açık kartları ve aramayı koru, tamamlanmış işleri listeden çıkar.\nwindow.tkJobs=function(){return S.orders};window.tkBankName=function(m){return bankaAdi(m)};window.tkKey=function(o){return ky(o)};\nwindow.tkReplaceJobs=function(value){\n var rows=rowsFromText(value), saved=S.orders, oldMal=S.mal;\n if(rows.length<2||!rows[0].some(function(v){return fold(v)==='adres'}))return false;\n S.orders={};S.mal={};\n try{ingest(rows);if(Object.keys(S.orders).length)return true;}catch(e){}\n S.orders=saved;S.mal=oldMal;render();return false;\n};\n$('btnPaste').addEventListener('click',function(){\n  var t=$('paste').value;if(!t.trim()){msg('Önce tabloyu yapıştır.');return}\n  ingest(rowsFromText(t));$('paste').value='';\n});\nvar armed=0,armT;\nfunction disarm(){armed=0;$('clrTop').textContent='🗑️ Temizle';$('clrAll').textContent='Hepsini sil'}\nfunction clearAll(){\n  if(!armed){armed=1;$('clrTop').textContent='Emin misin? Tekrar dokun';$('clrAll').textContent='Emin misin? Tekrar dokun';armT=setTimeout(disarm,4000);return}\n  clearTimeout(armT);var had=Object.keys(S.orders).length;UNDO={o:S.orders,m:S.mal};S.orders={};S.mal={};save();disarm();render();msg('Liste temizlendi.');if(had)$('undoBtn').style.display='';CLRP=clearDb();\n}\n$('clrAll').addEventListener('click',clearAll);\n$('clrTop').addEventListener('click',clearAll);\n$('q').addEventListener('input',function(){S.q=this.value;render()});\ndocument.addEventListener('click',function(e){\n  var a=e.target.closest('a.yc');if(!a||!a.dataset.c)return;\n  var t=a.dataset.c,cd=a.closest('.card'),b=cd&&cd.querySelector('.cpy');\n  var ok=function(){a.classList.add('copied');if(b){b.textContent='Kopyalandı ✓';b.classList.add('copied')}};\n  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,function(){if(fb(t))ok()})}\n  else if(fb(t))ok();\n});\n$('btnTxt').addEventListener('click',function(){cp(listText(S.cur||[]),this)});\n\n$('paste').addEventListener('paste',function(){var ta=this;setTimeout(function(){if(ta.value.trim()){ingest(rowsFromText(ta.value));ta.value=''}},50)});\n$('undoBtn').addEventListener('click',function(){\n  if(!UNDO)return;\n  var u=UNDO;UNDO=null;this.style.display='none';\n  Promise.resolve(CLRP).then(function(){\n    S.orders=u.o;S.mal=u.m;save();render();\n    persist(Object.keys(u.o).map(function(k){return u.o[k]}),Object.keys(u.m));\n    msg('Liste geri getirildi.');\n  });\n});\ndocument.addEventListener('toggle',function(e){if(e.target.id==='flt'){var b=document.querySelector('.fltb');if(b)b.setAttribute('aria-expanded',String(e.target.open));if(b)b.textContent=e.target.open?'▴':'▾'}},true);\nvar OPEN={};document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.dataset&&d.dataset.k){if(d.open)OPEN[d.dataset.k]=1;else delete OPEN[d.dataset.k]}},true);\nvar CAN_GO=false;try{CAN_GO=!!(window.parent&&window.parent!==window&&window.parent.__tdkOpen)}catch(e){}\nif(CAN_GO)document.documentElement.classList.add('lite');\nvar DB=null,BATCHES={},MIG=false,CLR=0,UNDO=null,CLRP=null,AO=0;\nfunction autoOpen(){if(AO)return;AO=1;$('imp').open=!Object.keys(S.orders).length}\nvar LO=JSON.parse(JSON.stringify(S.orders)),LM=JSON.parse(JSON.stringify(S.mal)),SYNCED=false;\ntry{SYNCED=!!localStorage.getItem('isemri_sync_v1')}catch(e){}\nfunction rebuild(){\n  var O={},M={};\n  Object.keys(BATCHES).sort().forEach(function(b){\n    var d=BATCHES[b]||{};\n    (d.orders||[]).forEach(function(o){if(o&&o.id)O[o.id]=JSON.parse(JSON.stringify(o))});\n    (d.mal||[]).forEach(function(k){if(typeof k==='string'){if(!M[k])M[k]=1}else if(k&&k.k)M[k.k]=k.t||M[k.k]||1});\n  });\n  S.orders=O;S.mal=M;\n}\nfunction onSnap(snap){\n  if(CLR)return;\n  BATCHES={};snap.docs.forEach(function(d){BATCHES[d.id]=d.data()||{}});\n  rebuild();autoOpen();\n  if(!MIG&&!snap.metadata.fromCache){MIG=true;migrate()}\n  save();render();\n}\nfunction migrate(){\n  try{localStorage.setItem('isemri_sync_v1','1')}catch(e){}\n  if(SYNCED)return;\n  var add=[],am=[];\n  Object.keys(LO).forEach(function(k){if(!S.orders[k])add.push(LO[k])});\n  Object.keys(LM).forEach(function(k){if(!S.mal[k])am.push({k:k,t:typeof LM[k]==='string'?LM[k]:''})});\n  if(add.length||am.length){\n    add.forEach(function(o){if(o&&o.id)S.orders[o.id]=o});\n    am.forEach(function(m){S.mal[m.k]=m.t||1});\n    writeBatch(add,am).then(function(){msg(add.length+' kayıt diğer cihazlarla eşitlendi.')}).catch(function(e){msg('Eşitleme hatası: '+(e&&e.message||e))});\n  }\n}\nasync function writeBatch(ords,mal){\n  var i=0,first=true;\n  do{\n    var part=ords.slice(i,i+150);i+=150;\n    var id='b'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);\n    await DB.collection('imports').doc(id).set({orders:part,mal:first?mal:[],t:Date.now()});\n    first=false;\n  }while(i<ords.length);\n}\nfunction persist(ords,mal){\n  if(DB){\n    if(ords.length||mal.length)writeBatch(ords,mal).catch(function(e){msg('Senkron hatası: '+(e&&e.message||e))});\n  }else save();\n}\nasync function clearDb(){\n  if(!DB)return;\n  CLR=1;\n  var ids=Object.keys(BATCHES);\n  try{for(var i=0;i<ids.length;i++){await DB.doc('imports/'+ids[i]).delete()}}\n  catch(e){msg('Silinemedi: '+(e&&e.message||e))}\n  CLR=0;BATCHES={};rebuild();render();\n}\nload();render();\nif(window.claude&&claude.use){\n  claude.use('db').then(function(db){\n    if(!db){autoOpen();return}\n    DB=db;\n    DB.collection('imports').onSnapshot(onSnap,function(e){msg('Senkron durdu: '+(e&&e.code||''))});\n  }).catch(function(){autoOpen()});\n  setTimeout(autoOpen,4000);\n}else autoOpen();\nconst design=document.getElementById('ts-design');\nfunction setClassic(on){document.documentElement.classList.toggle('ts-classic',on);design.textContent=on?'Yeni kart görünümü':'Önceki kart görünümü'}\nsetClassic(false);\ndesign.onclick=()=>{const on=!document.documentElement.classList.contains('ts-classic');setClassic(on);try{localStorage.setItem('ts-classic',+on)}catch{}render()};\nvar LD=new Date().getDate();setInterval(function(){var d=new Date().getDate();if(d!==LD){LD=d;render()}},60000);\n})();\n</script>\n</body>\n</html>\n";
  APP=APP.replace('var bank=isBank(o);',()=>arnavutBranch.toString()+`
  var bank=isBank(o),localBranch=arnavutBranch(o.mus,o.ilce,o.ac,o.tip,bank);
  if(localBranch)o=Object.assign({},o,{adr:localBranch[2],ilce:localBranch[3]});`)
    .replace('if(o.adr)h+=mapRow(', 'var _na=!bank&&!localBranch&&tsNoteAdr(o.adr,o.ac);var _nh=!_na&&!bank&&!localBranch&&tsNoteHint(o.adr,o.ilce,o.ac);if(_nh)h+=\'<div class="tsna" style="margin:8px 0 2px;padding:8px 10px;border-radius:10px;border:1px solid #fb923c;background:rgba(251,146,60,.16);font:800 14px/1.35 system-ui">⚠️ Açıklamada farklı adres olabilir\'+(_nh.ilce?\' · \'+esc(_nh.ilce):\'\')+\'<small style="display:block;font-weight:600;opacity:.85;margin-top:3px">\'+esc(_nh.txt)+\'</small><a href="https://yandex.com.tr/maps/?text=\'+encodeURIComponent(_nh.txt+(_nh.ilce?\' \'+_nh.ilce:\'\')+\' İstanbul\')+\'" target="_blank" rel="noopener" style="display:inline-block;margin-top:6px;color:#fb923c;font-weight:800">Bu adresi haritada ara ›</a></div>\';if(localBranch)h+=mapRow(localBranch[2],true,localBranch[2],o.isy,localBranch[6]);else if(_na){h+=\'<div class="tsna" style="margin:8px 0 2px;padding:8px 10px;border-radius:10px;border:1px solid #fb923c;background:rgba(251,146,60,.16);font:800 14px/1.35 system-ui">⚠️ Açıklamada farklı adres\'+(o.adr?\'<small style="display:block;font-weight:600;opacity:.8">Kayıtlı: \'+esc(o.adr)+\'</small>\':\'\')+\'</div>\'+mapRow(sorgu(_na,o.ilce,o.isy),true,_na,o.isy);}else if(o.adr)h+=mapRow(')
    .replace('<span class="newtag">Yeni iş</span>\':\'\')+', '<span class="newtag">Yeni iş</span>\':\'\')+(!isBank(o)&&(tsNoteAdr(o.adr,o.ac)||tsNoteHint(o.adr,o.ilce,o.ac))?\'<span class="newtag" style="background:rgba(251,146,60,.22)!important;color:#fb923c!important;-webkit-text-fill-color:#fb923c!important;border:1px solid #fb923c!important">Farklı adres</span>\':\'\')+')
    .replace('function altAdr(o){', ()=>tsNoteAdr.toString()+'\n'+tsNoteHint.toString()+'\nfunction altAdr(o){var _n=tsNoteAdr(o.adr,o.ac);if(_n)return _n;')
    .replace('function mapRow(q,big,label,ctext)', 'function mapRow(q,big,label,ctext,org)')
    .replace('if(bank){\n      var sb=', 'if(bank&&!localBranch){\n      var sb=')
    .replace('function yl(q)',()=>tsPosYandexStreet.toString()+'\nfunction yl(q)')
    .replaceAll('esc(yl(q))','esc(org||yl(tsPosYandexStreet(label||q,q)))');

  // Aramada her harfte bütün kartlar yeniden çizilir: sadeleştirilen metin, banka eşlemesi ve tarih biçimleyicisi saklanır.
  APP=APP.replace('function fold(s){return ',"var FK=new Map();function fold(s){s=s||'';if(typeof s!=='string'||s.length>600)return fold0(s);var r=FK.get(s);if(r===undefined){if(FK.size>3000)FK.clear();FK.set(s,r=fold0(s))}return r}\nfunction fold0(s){return ")
    .replace('function tsBank(value){',"var BKM=new Map();function tsBank(value){var k=String(value||''),r=BKM.get(k);if(r===undefined){if(BKM.size>500)BKM.clear();BKM.set(k,r=tsBank0(k)||null)}return r||undefined}\nfunction tsBank0(value){")
    .replaceAll("new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long'})","tsDf('long')")
    .replaceAll("new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'short'})","tsDf('short')")
    .replace('function openedLabel(t){',"var DFM={};function tsDf(m){return DFM[m]||(DFM[m]=new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:m}))}\nfunction openedLabel(t){");

  // Açık iş kartı için yeni görünüm (varsayılan). Filtreler panelindeki düğmeyle eskiye dönülür (localStorage 'ts-card2'='0').
  // Kapalıyken hiçbir kural uygulanmaz: eski görünüm aynen kalır.
  (function(){
    var P='html.ts-card2 body #list#list#list .card:not(.cmp)';
    var css=[
      'html.ts-card2{--c2-bg:#17232a;--c2-head:#1f2f38;--c2-tile:#22343e;--c2-line:#344a55;--c2-ink:#eef6f8;--c2-mut:#a6bec9;--c2-acc:#98e5c8}',
      'html.ts-card2:is([data-theme=light],[data-ts-theme=light]){--c2-bg:#ffffff;--c2-head:#eef6f2;--c2-tile:#f1f6f4;--c2-line:#cfe0d9;--c2-ink:#15332c;--c2-mut:#4a6a62;--c2-acc:#0b6249}',
      P+'{--c2-type:var(--c2-acc);display:flex!important;flex-direction:column!important;gap:8px!important;padding:0 0 12px!important;overflow:hidden!important;background:var(--c2-bg)!important;border:1px solid var(--c2-line)!important;border-radius:18px!important;box-shadow:0 3px 12px #0003!important}',
      P+'.ari{--c2-type:#2f7de1}'+P+'.kur{--c2-type:#8b5cf6}'+P+'.ger{--c2-type:#2fa35a}',
      P+'>*{margin:0 12px!important}',
      P+'>.isyrow{order:1;margin:0!important;padding:12px 12px 10px 16px!important;background:var(--c2-head)!important;border-bottom:1px solid var(--c2-line)!important;box-shadow:inset 5px 0 0 var(--c2-type)!important;align-items:center!important}',
      P+' .isy{font:760 19px/1.25 system-ui!important;color:var(--c2-ink)!important;-webkit-text-fill-color:currentColor!important;background:none!important}',
      P+' .isyrow .plus{width:48px!important;height:48px!important;font-size:28px!important;border-radius:13px!important}',
      // Başlık satırı: + ve Son açılan iş düğmesi akışta durur, rozetlerin üstüne binmez.
      P+'>.isyrow{position:relative!important;display:flex!important;flex-wrap:wrap!important;justify-content:flex-end!important;gap:8px!important;padding-right:12px!important}',
      P+'>.isyrow>.isy{flex:1 1 55%!important;min-width:0!important;margin:0!important;order:1!important}',
      '@media(min-width:360px){'+P+'>.isyrow:has(>.lastbtn)>.isy{flex-basis:125px!important;overflow-wrap:anywhere}}',
      P+'>.isyrow>:not(.isy){position:static!important;transform:none!important;flex:none!important;margin:0!important;order:5!important}',
      P+'>.isyrow>.isy+:not(.isy){margin-left:auto!important}',
      P+'>.isyrow>.lastbtn{order:8!important}',
      P+'>.isyrow>.plus{order:9!important}',
      P+'>.tbar{order:2;flex-wrap:wrap!important;gap:6px!important}',
      P+'>.tbar>span{font:750 12px/1 system-ui!important;padding:6px 10px!important;border-radius:999px!important}',
      P+'>.warn{order:3}',
      // SLA: kalan süre büyük ve solda, başlangıç/bitiş sağda; durum rengine göre zemin.
      P+'>.sla{order:4;display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;align-items:center!important;gap:12px!important;padding:12px 14px!important;border-radius:14px!important;background:color-mix(in srgb,var(--sc,var(--c2-acc)) 15%,var(--c2-tile))!important;border:1px solid color-mix(in srgb,var(--sc,var(--c2-acc)) 45%,transparent)!important}',
      P+' .sla .tk-sla-side{order:-1!important;display:block!important}',
      P+' .sla .slar{display:flex!important;flex-direction:column!important;align-items:flex-start!important;background:none!important;padding:0!important}',
      P+' .sla .slar small{font:700 10px/1.3 system-ui!important;letter-spacing:.06em!important;text-transform:uppercase!important;color:var(--c2-mut)!important;opacity:1!important}',
      P+' .sla .slar b{font:800 17px/1.35 system-ui!important;font-variant-numeric:tabular-nums!important;color:var(--sc,var(--c2-ink))!important}',
      P+' .sla .slag{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:5px!important;justify-self:end!important;width:100%!important;max-width:220px!important;flex:none!important}',
      P+' .sla .slr{display:flex!important;justify-content:space-between!important;align-items:baseline!important;gap:8px!important;min-width:0!important;font:600 11.5px/1.35 system-ui!important;white-space:nowrap!important}',
      P+' .sla .slr :is(.lb,.ts-sla-stamp){font:inherit!important;font-weight:650!important}',
      P+' .sla .slr .lb{color:var(--c2-mut)!important;opacity:1!important}',
      P+' .sla .slr .ts-sla-stamp{color:var(--c2-ink)!important;font-variant-numeric:tabular-nums!important}',
      // Dar kartta sayaç ile tarihler aynı satıra sığmıyor.
      P+'>.sla{container-type:inline-size;row-gap:5px!important;padding-block:8px!important}',
      '@container (max-width:355px){',
      P+' .sla .tk-sla-side,'+P+' .sla .slag{grid-column:1/-1;width:100%!important;max-width:none!important}',
      P+' .sla .slar{flex-direction:row!important;flex-wrap:wrap!important;align-items:center!important;justify-content:space-between!important;gap:2px 8px!important}',
      P+' .sla .slr{width:100%!important;flex-wrap:wrap;gap:2px 8px!important}',
      '}',
      // Açıklama + Ara: büyük dokunma alanı.
      P+'>.dtw{order:5}',
      P+' .dtr{margin:0!important;gap:8px!important}',
      P+' .dts{min-height:50px!important;height:auto!important;padding:8px 12px!important;border-radius:12px!important;background:var(--c2-tile)!important;color:var(--c2-ink)!important;border:1px solid var(--c2-line)!important}',
      P+' .dts b{color:var(--c2-acc)!important}',
      P+' .pcall{width:auto!important;min-width:64px!important;height:auto!important;min-height:50px!important;padding:0 12px!important;gap:6px!important;border-radius:12px!important;font:700 13px system-ui!important}',
      P+' .pcall span{display:inline!important}',
      P+' .dtc{background:var(--c2-tile)!important;border-radius:12px!important}',
      // Adres ve harita düğmeleri.
      P+'>.map-section{order:6;background:var(--c2-tile)!important;border:1px solid var(--c2-line)!important;border-radius:14px!important;padding:10px!important}',
      P+' .map-address{font:600 14px/1.45 system-ui!important;color:var(--c2-ink)!important;margin:0 0 8px!important}',
      'html body #list#list#list .card:not(.cmp) .map-section:not(.ts-mapopen) .arow{display:none!important}',
      // Harita düğmeleri adrese dokununca açılır (tekrar dokununca kapanır).
      'html body #list#list#list .card:not(.cmp) .map-address{cursor:pointer!important}',
      'html body #list#list#list .card:not(.cmp) .map-address::after{content:"🗺️ ▾";margin-left:auto;padding-left:8px;flex:none;font-size:12px;opacity:.75;white-space:nowrap}',
      'html body #list#list#list .card:not(.cmp) .map-section.ts-mapopen .map-address::after{content:"🗺️ ▴"}',
      'html body #list#list#list .card:not(.cmp) .map-section.ts-mapopen .arow{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;margin:8px 0 0!important}',
      P+' .map-section .addr,'+P+' .map-section>*:last-child{margin-bottom:0!important}',
      P+' .map-section .arow>a{height:48px!important;min-height:48px!important;border-radius:12px!important;font:700 14px system-ui!important}',
      // Numaralar: üç eşit kutu.
      // Numaralar içeriğe göre genişler: uzun üye no geniş, kısa iş emri dar; sığmazsa alt satıra geçer.
      P+'>.job-refs{order:7;display:flex!important;flex-wrap:wrap!important;gap:6px!important;padding:0!important;border:0!important}',
      P+' .job-refs>*{flex:1 1 auto!important;width:auto!important;min-width:0!important;max-width:none!important;margin:0!important}',
      P+' .job-refs>* :is(b,strong,span,div){white-space:nowrap!important}',
      P+' .job-refs>*{background:var(--c2-tile)!important;border:1px solid var(--c2-line)!important;border-radius:11px!important;padding:8px 9px!important;min-height:50px!important;color:var(--c2-ink)!important}',
      P+' .job-refs small{color:var(--c2-mut)!important}',
      P+'>.dev{order:8;background:var(--c2-tile)!important;border:1px solid var(--c2-line)!important;border-radius:11px!important;padding:8px 10px!important}',
      P+'>.bkrow{order:9}'+P+'>.mzr{order:10}',
      '#flt :is(#ts-card2,#ts-design){display:none!important}',
      '#flt #ts-card2{display:flex;align-items:center;justify-content:center;width:100%;min-height:42px;margin:0 0 8px;padding:8px;border-radius:10px;background:#243331;color:#bbe6db;border:1px solid #48605c;font:650 14px system-ui;cursor:pointer}',
      '#flt #ts-card2[aria-pressed=true]{background:#29453f;border-color:#8cd9ba;color:#c1f6e1}',
      ':root:is([data-theme=light],[data-ts-theme=light]) #flt #ts-card2{background:#eef6f2;color:#17382d;border-color:#b9d6cb}',
      ':root:is([data-theme=light],[data-ts-theme=light]) #flt #ts-card2[aria-pressed=true]{background:#d4efe3;border-color:#2f7d61;color:#0d3d2d}'
    ].join('\n');
    var js='(function(){var b=document.getElementById("ts-card2");function set(on){document.documentElement.classList.toggle("ts-card2",on);if(b){b.setAttribute("aria-pressed",String(on));b.textContent=on?"Açık kart: eski görünüme dön":"Açık kart: yeni görünüme geç";}}'+
      'set(true);'+
      'if(b)b.onclick=function(){var n=!document.documentElement.classList.contains("ts-card2");set(n);try{localStorage.setItem("ts-card2",n?"1":"0")}catch(e){}};'+
      'document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest(".card:not(.cmp) .map-address");if(!a)return;var s=a.closest(".map-section");if(!s)return;e.stopPropagation();e.preventDefault();s.classList.toggle("ts-mapopen");try{var k=a.closest(".card"),g=k.querySelector("[data-act=goto]");parent.tsMiniMap(s,g?g.dataset.no:k.dataset.k)}catch(x){}},true);})();';
    APP=APP.replace('<button type="button" id="ts-design">Önceki kart görünümü</button>',function(m){return m+'<button type="button" id="ts-card2" aria-pressed="true">Açık kart: eski görünüme dön</button>';})
      .replace('</body>',function(){return '<style id="ts-card2-css">'+css+'</style><script>'+js+'<\/script></body>';});
  })();

  var boxMeta = null;

  // Panel içine (iframe) enjekte edilen sade görünüm: sadece istenen kaldırmalar
  var SLIM_CSS = [
    'body{padding-bottom:72px!important}',
    /* kaldırılanlar: üst başlık+Temizle, Liste ekle, alttaki Hepsini sil */
    '.topbar,#imp,.foot,.hd{display:none!important}',
    '.msg:empty{display:none!important}',
    /* günlük / projeli butonları: düz renk, küçük */
    '.cats{gap:6px!important;margin:4px 0!important}',
    '.cats button{flex-direction:row!important;justify-content:center!important;align-items:center!important;gap:8px!important;padding:5px 8px!important;border-radius:10px!important;font-size:11px!important;border:0!important;color:#fff!important;box-shadow:none!important}',
    '.cats button b{font-size:16px!important}',
    '.cats .d,.cats .d.on{background:#0b57d0!important}',
    '.cats .p,.cats .p.on{background:#0e7490!important}',
    '.cats button.on{outline:2px solid #fff!important;outline-offset:-3px!important}'
  ].join('\n');

  // Panel butonu: açıksa kapatır (eski liste görünür), kapalıysa açar
    function nf(x) { return String(x || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/\s+/g, ' ').trim(); }
    function findRefresh(strict) {
      if(strict && session)return session.planningRefresh();
      var hd = session ? session.refreshHeader() : window.__tdkHdr; if (!hd || !document.body.contains(hd)) return null;
      var cs = [].slice.call(hd.querySelectorAll('a,button,input,img,[onclick]')), list = [];
      cs.forEach(function (e) {
        if (e.tagName === 'INPUT' && !/^(image|button|submit)$/i.test(e.type)) return;
        var c = e.tagName === 'IMG' ? (e.closest('a,button,[onclick]') || e) : e;
        if (list.indexOf(c) < 0) list.push(c);
      });
      function at(e) { return nf([e.id, e.name, e.title, e.alt, e.src, e.getAttribute('onclick'), e.className, e.getAttribute('href'), (e.querySelector && e.querySelector('img') ? e.querySelector('img').src + ' ' + e.querySelector('img').alt : '')].join(' ')); }
      var ok = list.filter(function (e) { return !/excel|xls|export|aktar|calendar|takvim|tarih|date/.test(at(e)); });
      var pick = null;
      var re=strict?/yenile|refresh|reload/:/yenile|refresh|reload|getir|listele|search|ara\b/;
      for (var i = 0; i < ok.length && !pick; i++) if (re.test(at(ok[i]))) pick=ok[i];
      pick=pick||(!strict?ok[0]:null)||null;
      
      return pick;
    }
    function selectAllPlanning(refresh, onlyChanged, inspectOnly) {
      // The planning selector and refresh control are not always in the same form/header.
      // Search the whole portal and ignore hidden duplicate controls.
      var root=document;
      var named=[], fallback=[];
      Array.from(root.querySelectorAll('select')).forEach(function(sel){
        if(sel.disabled||sel.multiple||sel.closest('#tdk-box'))return;
        if(sel.getClientRects && !sel.getClientRects().length)return;
        var options=Array.from(sel.options), target=options.findIndex(function(o){return !o.disabled&&/^(tum kayitlar|tum isler)$/.test(nf(o.textContent));});
        if(target<0)return;
        var labels=Array.from(sel.labels||[]).map(function(l){return l.textContent;}).join(' ');
        var identity=nf([sel.id,sel.name,labels,sel.getAttribute&&sel.getAttribute('aria-label')].join(' '));
        var pair={el:sel,index:target};
        if(/planlama|planlanma/.test(identity))named.push(pair);
        else if(options.some(function(o){return /^planlanmis$/.test(nf(o.textContent));}))fallback.push(pair);
      });
      var group=named.length?named:fallback;
      if(group.length!==1)return false;
      // Native Yenile submits the new selection. Do not dispatch a second, potentially postback-producing change event.
      if(onlyChanged){
        var selected=group[0].el.options[group[0].el.selectedIndex];
        if(!selected)return false;
        if(nf(selected.textContent)!=='planlanmis'){
          if(session){session.firstPlanning=false;}
          return false;
        }
      }
      if(inspectOnly)return group[0];
      group[0].el.selectedIndex=group[0].index;
      return group[0].el;
    }

  function open_(options) {
    var replacement=options?.replacement;
    var query='';
    var ex = session ? panel : document.getElementById('tdk-box');
    if (ex) {
      if(replacement&&ex.isConnected&&ex.tkUpdate?.(replacement))return;
      try { SAVEDY = ex.querySelector('iframe').contentWindow.scrollY || 0; } catch (e) {}
      if(replacement)query=ex.querySelector('input[type=search]')?.value||'';
      window.__tdkUserClosed = !replacement;   // elle kapatıldı: otomatik tekrar açma
      ex.remove(); panel = null;
      if (session) { session.nodes.delete(ex); session.nodes.delete(boxMeta); }
      if (boxMeta) { boxMeta.remove(); boxMeta = null; }
      if(!replacement)return;
    }
    var d = replacement || extract();
    if (!d || !d.rows.length) { alert('Liste bulunamadı. Listenin yüklendiğinden emin ol.'); return; }
    window.__tdkUserClosed = false;
    var op = d.ortak && d.ortak.some(Boolean);
    var tsv = [d.head.join('\t') + (op ? '\tOrtak POS' : '')].concat(d.rows.map(function (r, i) { return r.join('\t') + (op ? '\t' + (d.ortak[i] ? 'Evet' : '') : ''); })).join('\n');

    // Her açılışta eski kayıtları sil: kartlar sadece TEKNODESK'teki güncel listeyi göstersin.
    try { localStorage.removeItem('isemri_v1'); localStorage.removeItem('isemri_mal_v1'); } catch (e) {}

    if (!session) {
      var meta = document.createElement('meta');
      meta.name = 'viewport';
      meta.content = 'width=device-width, initial-scale=1';
      document.head.appendChild(meta);
      boxMeta = owned(meta);
    }

    var box = document.createElement('div');
    box.id = 'tdk-box'; panel = owned(box);
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:#101215;display:flex;flex-direction:column';

    // Arama satırı (panelin en üstünde)
    var sr = document.createElement('div');
    sr.className = 'tdk-keep';sr.id = 'tdk-search';
    sr.style.cssText = 'display:flex;align-items:center;gap:8px;padding:6px 8px;background:#1b1f24;border-bottom:1px solid #333a42;flex:none';
    var qi = document.createElement('input');
    qi.value=query;
    qi.type = 'search';
    qi.placeholder = 'İş emri ara';qi.setAttribute('aria-label','İşyeri, adres, bildirim veya telefon ara');
    qi.autocomplete = 'off';
    qi.style.cssText='flex:1;min-width:0;height:40px;font:500 15px system-ui;padding:0 8px 0 35px;width:100%;border:1px solid #3d5c54;border-radius:11px;background:#132622;color:#eaf5f0;outline-color:#89d9b6;box-sizing:border-box';
    sr.style.background='#11201f';sr.style.gap='6px';
    var cn = document.createElement('span');
    cn.style.cssText = 'font:700 13px system-ui,sans-serif;color:#eceff3;white-space:nowrap';
    // Tek satır görünüm anahtarı (iç sayfadaki gizli #cmpT düğmesini tetikler)
    var sw = document.createElement('button');
    sw.type = 'button';
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-checked', 'false');
    sw.title = 'Tek satır görünüm';
    sw.setAttribute('aria-label', sw.title);
    sw.style.cssText = 'appearance:none;box-sizing:border-box;flex:0 0 54px;width:54px;height:44px;min-height:44px;border:0;padding:0;margin:0;position:relative;background:transparent;box-shadow:none;cursor:pointer';
    var track = document.createElement('span');
    track.style.cssText = 'position:absolute;left:0;top:50%;transform:translateY(-50%);width:54px;height:32px;box-sizing:border-box;border-radius:999px;background:#4a525c;transition:background .2s;box-shadow:inset 0 1px 3px rgba(0,0,0,.45)';
    sw.appendChild(track);
    var kn = document.createElement('i');
    kn.textContent = '≡';
    kn.style.cssText = 'position:absolute;top:50%;transform:translate(0,-50%);left:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.4);transition:transform .2s;font:800 17px/26px system-ui,sans-serif;font-style:normal;text-align:center;color:#8a929c';
    track.appendChild(kn);
    function paintSw(on) {
      track.style.background = on ? '#34c759' : '#4a525c';
      kn.style.transform = on ? 'translate(22px,-50%)' : 'translate(0,-50%)';
      kn.style.color = on ? '#34c759' : '#8a929c';
      sw.setAttribute('aria-checked', on ? 'true' : 'false');
    }
    listen(sw, 'click', function () {
      var doc = f.contentDocument, b = doc && doc.getElementById('cmpT');
      if (b) { b.click(); paintSw(b.classList.contains('on')); }
    });
    var sl = document.createElement('span');
    sl.textContent = 'Tek satır';
    sl.style.cssText = 'flex:none;font:700 11px/1.1 system-ui,sans-serif;color:#cfd6dd;text-align:right;max-width:44px';
    var qw = document.createElement('div');
    qw.style.cssText = 'flex:1;min-width:0;position:relative;display:flex';
    var qs = document.createElement('span');
    qs.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6.7"/><path d="M15 15l6 6"/></svg>';
    qs.style.cssText='position:absolute;left:10px;top:50%;transform:translateY(-50%);color:#95d8bf;pointer-events:none;display:flex';
    var qx = document.createElement('button');
    qx.type='button';qx.innerHTML='<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" style="display:block;margin:auto"><circle cx="10" cy="10" r="10" fill="#8fb3a7"/><path d="M6.7 6.7l6.6 6.6M13.3 6.7l-6.6 6.6" fill="none" stroke="#132622" stroke-width="1.9" stroke-linecap="round"/></svg>';qx.setAttribute('aria-label','Aramayı temizle');qx.hidden=!qi.value;
    // Dokunma alanı 44px; görünen yalnız ortadaki 20px daire (#tdk-box button{min-height:44px} daireyi uzatmasın).
    qx.style.cssText='position:absolute;right:0;top:50%;transform:translateY(-50%);width:44px;height:44px;margin:0;border:0;border-radius:11px;background:none;box-shadow:none;cursor:pointer;padding:0';
    qi.style.paddingRight='44px';
    qi.addEventListener('input',function(){qx.hidden=!qi.value});
    qx.addEventListener('click',function(){qi.value='';qx.hidden=true;qi.dispatchEvent(new Event('input',{bubbles:true}));qi.focus()});
    qw.append(qi,qs,qx);sr.append(qw);
    sr.appendChild(sl);
    sr.appendChild(sw);


    // ===== v5.21: Sabit üst çubuk: İŞLER | STOK LİSTE | YENİLE | barkod | ☰ =====

    var bar = document.createElement('div');
    bar.id='tdk-topnav';
    bar.className = 'tdk-keep';
    bar.style.cssText = 'display:flex;align-items:center;gap:6px;padding:8px 8px;background:#262624;border-bottom:1px solid #46453f;flex:none;box-sizing:border-box';
    function mkBtn(label, on) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.style.cssText = 'flex:1 1 auto;min-width:0;height:44px;padding:0 8px;border-radius:12px;white-space:nowrap;cursor:pointer;font:800 12.5px system-ui,sans-serif;letter-spacing:.04em;' +
        (on ? 'border:0;background:#d97757;color:#fff;box-shadow:0 3px 0 rgba(0,0,0,.3)' : 'border:1px solid #46453f;background:#30302e;color:#f0eee6;box-shadow:0 3px 0 rgba(0,0,0,.3)');
      return b;
    }
    function siteLinkByText(want) {
      var all = document.querySelectorAll('a');
      for (var i = 0; i < all.length; i++) { if (box.contains(all[i]) || all[i].closest('[id^="tdk-"]')) continue; if (nf(all[i].textContent) === want) return all[i]; }
      return null;
    }
    var bSt = mkBtn('STOK LİSTE', false), bYe = mkBtn('YENİLE', false);
    bYe.style.display = 'flex'; bYe.style.alignItems = 'center'; bYe.style.justifyContent = 'center'; bYe.style.gap = '6px';
    bYe.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 21v-5h-5"/></svg><span>YENİLE</span>';
    function yeTxt(t) { var sp = bYe.querySelector('span'); if (sp) sp.textContent = t; }

    listen(bSt, 'click', function () {
      var a = siteLinkByText('stok listele');
      if (a) { a.click(); return; }
      try { console.log('[TDK] "Stok Listele" bağlantısı bulunamadı'); } catch (e) {}
      alert('Stok Listele bağlantısı bulunamadı.');
    });
    // Sitenin eski başlığındaki "iş emri yenile" ikonunu bulur (excel/takvim ikonlarını atlar)
    function tsvOf(d) { var op = d.ortak && d.ortak.some(Boolean); return [d.head.join('\t') + (op ? '\tOrtak POS' : '')].concat(d.rows.map(function (r, i) { return r.join('\t') + (op ? '\t' + (d.ortak[i] ? 'Evet' : '') : ''); })).join('\n'); }
    box.__tsv = tsv;
    listen(bYe, 'click', function () { if(session?.retryList)session.retryList();else runRenew(false); });
    function runRenew(first) {
      if (bYe.disabled) return;
      var el = findRefresh(first);
      if(first){
        var guard='tdk_first_planning_refresh_v557';
        try {
          var last=Number(sessionStorage.getItem(guard));
          if(Date.now()-last<12000 || !el || !selectAllPlanning(el,true))return;
          sessionStorage.setItem(guard,String(Date.now()));
        } catch(e){return;}
      }
      if (!el) { alert('Sitenin yenile butonu bulunamadı.'); return; }
      if (!selectAllPlanning(el)) {
        alert('Planlama filtresinde “Tüm Kayıtlar” seçilemedi. Liste yenilenmedi.');
        return;
      }
      bYe.disabled = true; yeTxt('Bekle…');
      var before = box.__tsv || '', n = 0, repairAttempts = 0, allStable = 0;
      function fin() { bYe.disabled = false; yeTxt('Yenile'); }
      try { el.click(); } catch (e) { fin(); return; }
      var t = setInterval(function () {
        n++;
        if (!document.body.contains(box)) { clearInterval(t); return; }   // sayfa yeniden kuruldu
        var current = selectAllPlanning(null, false, true);
        var selected = current && current.el.options[current.el.selectedIndex];
        var allSelected = !!(selected && nf(selected.textContent) === 'tum kayitlar');
        // Do not treat the just-set local value as server confirmation. The async
        // refresh can restore Planlanmış after the first tick, so keep checking and
        // reapply Tüm Kayıtlar (with its native change event) if it snaps back.
        if (allSelected) allStable++;
        else {
          allStable = 0;
          if (n >= 3 && (n - 3) % 5 === 0 && current && selected && repairAttempts < 3) {
            repairAttempts++;
            current.el.selectedIndex = current.index;
            current.el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
        var d = null; try { d = extract(); } catch (e) {}
        if (allSelected && allStable >= 3 && d && d.rows.length && tsvOf(d) !== before) {
          clearInterval(t);
          if(panel===box)open_({replacement:d});
          return;
        }
        if (n >= 30) { clearInterval(t); fin(); }
      }, 700);
    }
    var bBc = document.createElement('button'); bBc.type = 'button'; bBc.title = 'Barkod oluştur'; bBc.setAttribute('aria-label','Barkod oluştur');
    bBc.style.cssText = 'flex:none;width:52px;height:44px;padding:0;border-radius:12px;border:1px solid #46453f;background:#1f1f1e;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.3)';
    bBc.innerHTML = String(TDK_SCAN_ICON).replace('width="42" height="28"', 'width="38" height="26"');
    listen(bBc, 'click', function () { if (window.__tdkOpenBc) window.__tdkOpenBc({}); else alert('Barkod penceresi hazır değil.'); });
    var bMn = document.createElement('button'); bMn.type = 'button'; bMn.title = 'Menü';
    bMn.style.cssText = 'flex:none;width:48px;height:44px;padding:0;border-radius:12px;border:0;background:linear-gradient(135deg,#e58a6a,#c96442);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.3)';
    bMn.innerHTML = '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><path d="M4 7h18M4 13h18M4 19h18"/></svg>';
    var brand=document.createElement('a');
    brand.innerHTML='<svg width="27" height="27" viewBox="0 0 32 32" aria-hidden="true"><path fill="#97e7c4" d="M2 5h28l-4 6h-8l-6 16H5l6-16H2z"/></svg>TEKNOSER';
    brand.style.cssText='display:flex;gap:7px;align-items:center;color:#b5f5db;font:800 17px system-ui;letter-spacing:-.5px';
    bSt.textContent='Stok Listele';

    bBc.innerHTML='<svg width="26" height="24" viewBox="0 0 26 24" stroke="currentColor" fill="none" stroke-width="2"><path d="M2 8V3h5m12 0h5v5M2 16v5h5m12 0h5v-5M6 7v10m4-10v10m6-10v10m4-10v10"/><path stroke="#93eac2" d="M13 7v10"/></svg>';
    bBc.setAttribute('aria-label','Barkod');
    bMn.setAttribute('aria-label','Menü');
    brand.setAttribute('aria-label','TEKNOSER · İş emirleri');
    brand.title='İş emirleri';
    brand.href='/TEKNODESK/SAPCONTENT/Forms/SapIsEmriDownloadAndList.aspx?operationtype=POS';
    brand.style.cssText+=';text-decoration:none;min-height:40px;white-space:nowrap';
    // Çubukta görünmez; ☰ menüdeki "Stok listele" bu düğmeyi kullanır.
    bSt.style.setProperty('display','none','important');bSt.id='tk-stock-open';bSt.title='Stok Listele';bSt.setAttribute('aria-label','Stok Listele');
    bSt.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" stroke="#a0e3c5" stroke-width="1.7" fill="none" stroke-linejoin="round"><path d="M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 4.8l9 5"/></svg>';
    yeTxt('Yenile');bYe.title='Listeyi yenile';bYe.setAttribute('aria-label',bYe.title);
    bYe.style.cssText='flex:none;display:flex;gap:4px;align-items:center;background:#35413e;color:#c9f5db;border:1px solid #526760;border-radius:9px;height:39px;padding:0 7px;font:700 12px system-ui';
    sl.replaceWith(bYe);sw.setAttribute('aria-label','Tek satır');
    function openIncoming(){
      const label=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[^a-z]/g,'');
      const docs=[document];
      try{if(window.opener?.document)docs.push(window.opener.document);}catch(_){}
      for(const doc of docs){
        const link=Array.from(doc.links).find(a=>/^gelenonaybekleyentransfer/.test(label(a.textContent)));
        if(link){link.click();if(doc!==document)doc.defaultView.focus();return;}
      }
      try{
        const url=new URL(sessionStorage.getItem('tk-incoming-url')||'about:blank');
        if(url.origin===location.origin && /\/Forms\/StockReport(?!SendList)[\w]+\.aspx$/i.test(url.pathname)){location.assign(url.href);return;}
      }catch(_){}
      alert('Gelen transfer bağlantısı bulunamadı. İşler sayfasındaki Cihaz & Stok Yönetimi menüsünü açın.');
    }
    var incoming=document.createElement('button');incoming.type='button';
    incoming.title='Gelen onay bekleyen transferler';incoming.setAttribute('aria-label',incoming.title);
    incoming.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffce8b" stroke-width="2" stroke-linejoin="round"><path d="M12 2v12m-5-5 5 5 5-5M3 12v8h18v-8"/></svg>';
    incoming.onclick=openIncoming;
    var mapB=document.createElement('button');mapB.type='button';mapB.id='ts-map-open';mapB.title='İş haritası';mapB.setAttribute('aria-label',mapB.title);
    mapB.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#8fe3c0" stroke-width="1.9" stroke-linejoin="round"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>';
    mapB.onclick=()=>document.dispatchEvent(new CustomEvent('ts-map-open'));
    var transferB=document.createElement('button');transferB.type='button';transferB.id='ts-transfer-open';
    transferB.title='Stok transfer et';transferB.setAttribute('aria-label',transferB.title);
    transferB.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#d3bbff" stroke-width="1.8" stroke-linejoin="round"><path d="M2 6h12v10H2zM14 10h4l4 3.5V16h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/></svg>';
    transferB.onclick=()=>location.assign('/TEKNODESK/SAPCONTENT/Forms/StockAssign.aspx?opentype=new');
    bar.append(brand,bBc,bSt,transferB,incoming,mapB,bMn);
    var navStyle=document.createElement('style');
    navStyle.textContent=`
    html body #tdk-topnav#tdk-topnav{display:grid!important;grid-template-columns:minmax(0,1fr) repeat(5,clamp(34px,10.6vw,42px));align-items:center;gap:4px 5px!important;background:#122924!important;padding:4px 9px 8px!important;box-sizing:border-box!important;height:auto!important;border-bottom:1px solid #427061!important;position:sticky!important;top:0!important}
    html body #tdk-topnav#tdk-topnav button{display:flex!important;align-items:center;justify-content:center;flex:1 1 0!important;min-width:0!important;width:100%!important;padding:0!important;margin:0!important;height:40px!important;min-height:40px!important;box-shadow:none!important;border-radius:10px!important;background:#203d35!important;border:1px solid #39574e!important;color:#e6f6ef!important;font:700 13px system-ui!important;letter-spacing:0!important}
    html body #tdk-topnav#tdk-topnav nav button:first-child{background:#98dfba!important;color:#122e24!important}
    #tdk-topnav>a svg{flex:none}
    @media(max-width:420px){#tdk-topnav>a{font-size:14px!important;gap:3px!important}#tdk-topnav>a svg{width:20px}}
    @media(max-width:360px){html body #tdk-topnav#tdk-topnav{gap:4px!important;padding:5px 6px!important}#tdk-topnav>a{font-size:13px!important}}
    @media(max-width:315px){#tdk-topnav>a{font-size:0!important}#tdk-topnav>a svg{width:27px}}
    html body #tdk-topnav#tdk-topnav button:active{filter:brightness(.86)}
    `;
    navStyle.id='tdk-nav-skin';
    if(!document.getElementById(navStyle.id))document.head.appendChild(navStyle);

    bMn.setAttribute('aria-haspopup','dialog');
    listen(bMn, 'click', () => document.dispatchEvent(new CustomEvent('ts-menu',{cancelable:true})));

    var f = document.createElement('iframe');
    f.style.cssText = 'flex:1;border:0;width:100%';

    listen(qi, 'input', function () {
      var doc = f.contentDocument, q = doc && doc.getElementById('q');
      if (q) { q.value = qi.value; q.dispatchEvent(new Event('input', { bubbles: true })); }
    });

    // Doğrulanmış SAP satırları hazırken iç çerçeve başlatılamazsa listeyi erişilebilir tut.
    let rowsShown=false;
    if(session && replacement)session.timeout(()=>{
      if(rowsShown||!session.active||!box.isConnected||panel!==box||signedOut()||
         stageBlocked()||posDialogs().length||box.__tsv!==tsv)return;
      const table=document.createElement('table'),scroll=document.createElement('section');
      scroll.setAttribute('aria-label','Tüm İşler');scroll.style.cssText='overflow:auto;flex:1;background:white;color:#172a2b;padding:12px';
      for(const [index,values] of [d.head,...d.rows].entries()){
        const row=table.insertRow();
        for(const value of values){const cell=document.createElement(index?'td':'th');cell.textContent=value;row.append(cell);}
      }
      scroll.append(table);f.replaceWith(scroll);rowsShown=true;dismissEntry();releaseStage();
    },8000);
    f.onload = function () {
      if (session && (!session.active || panel !== box || !box.isConnected)) return;
      var doc = f.contentDocument, ta = doc && doc.getElementById('paste');
      if (!ta) return;
      var sty = doc.createElement('style');
      sty.textContent = SLIM_CSS;
      doc.head.appendChild(sty);
      var sty2 = doc.createElement('style');
      sty2.id = 'tdk-tema';
      f.contentWindow.__tsLogos={"Ziraat Bankası":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDQuNTMgNzQuODIiPgo8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMTE2LjA3IC02My40NSkiPgogIDxwYXRoIGZpbGw9IiMyMTFEMUQiIGQ9Ik0gMTY0LjMzOTg0NCAxMTYuMjE4NzUgTCAxODMuNjg3NSA5MC45MDIzNDQgTCAxNjQuOTQ5MjE5IDkwLjkwMjM0NCBMIDE2NC45NDkyMTkgODMuODAwNzgxIEwgMTk0LjU0Mjk2OSA4My44MDA3ODEgTCAxOTQuNTQyOTY5IDg5LjkxMDE1NiBMIDE3NS4xOTUzMTIgMTE1LjIzMDQ2OSBMIDE5NC41NDI5NjkgMTE1LjIzMDQ2OSBMIDE5NC41NDI5NjkgMTIyLjMyODEyNSBMIDE2NC4zMzk4NDQgMTIyLjMyODEyNSBaIE0gMTY0LjMzOTg0NCAxMTYuMjE4NzUgIi8+CiAgPHBhdGggZmlsbD0iIzIxMUQxRCIgZD0iTSAxOTkuOTY0ODQ0IDkyLjgyODEyNSBMIDIwOC41NzgxMjUgOTIuODI4MTI1IEwgMjA4LjU3ODEyNSAxMjIuMzI4MTI1IEwgMTk5Ljk2NDg0NCAxMjIuMzI4MTI1IFogTSAxOTkuOTY0ODQ0IDkyLjgyODEyNSAiLz4KICA8cGF0aCBmaWxsPSIjMjExRDFEIiBkPSJNIDIxNC40ODA0NjkgOTIuODI4MTI1IEwgMjIzLjA4OTg0NCA5Mi44MjgxMjUgTCAyMjMuMDg5ODQ0IDk4LjA1NDY4OCBDIDIyNC43MzA0NjkgOTQuNDgwNDY5IDIyNy4yNzczNDQgOTIuMTEzMjgxIDIzMS44ODY3MTkgOTIuMzMyMDMxIEwgMjMxLjg4NjcxOSAxMDAuODA4NTk0IEwgMjMxLjUyMzQzOCAxMDAuODA4NTk0IEMgMjI2LjE4MzU5NCAxMDAuODA4NTk0IDIyMy4wODk4NDQgMTAzLjcyNjU2MiAyMjMuMDg5ODQ0IDEwOS45NDUzMTIgTCAyMjMuMDg5ODQ0IDEyMi4zMjgxMjUgTCAyMTQuNDgwNDY5IDEyMi4zMjgxMjUgWiBNIDIxNC40ODA0NjkgOTIuODI4MTI1ICIvPgogIDxwYXRoIGZpbGw9IiMyMTFEMUQiIGQ9Ik0gMjU0LjE0NDUzMSAxMDcuODUxNTYyIEwgMjU0LjE0NDUzMSAxMDcuMzAwNzgxIEMgMjU0LjE0NDUzMSAxMDIuMjM4MjgxIDI1MS40MTQwNjIgOTkuMTAxNTYyIDI0Ny43NzczNDQgOTkuMTAxNTYyIEMgMjQ0LjEzNjcxOSA5OS4xMDE1NjIgMjQxLjQ2ODc1IDEwMi4yMzgyODEgMjQxLjQ2ODc1IDEwNy4zMDA3ODEgTCAyNDEuNDY4NzUgMTA3Ljg1MTU2MiBDIDI0MS40Njg3NSAxMTIuOTE3OTY5IDI0NC4xMzY3MTkgMTE2LjA1NDY4OCAyNDcuNzc3MzQ0IDExNi4wNTQ2ODggQyAyNTEuNDE0MDYyIDExNi4wNTQ2ODggMjU0LjE0NDUzMSAxMTIuOTE3OTY5IDI1NC4xNDQ1MzEgMTA3Ljg1MTU2MiBNIDIzMi44NTU0NjkgMTA4LjAxOTUzMSBMIDIzMi44NTU0NjkgMTA3LjEzNjcxOSBDIDIzMi44NTU0NjkgOTcuMDY2NDA2IDIzOC43MzgyODEgOTIuMjc3MzQ0IDI0NS4yMzA0NjkgOTIuMjc3MzQ0IEMgMjQ5LjU5NzY1NiA5Mi4yNzczNDQgMjUyLjE0MDYyNSA5NC40MjE4NzUgMjU0LjAyMzQzOCA5Ni42MjUgTCAyNTQuMDIzNDM4IDkyLjgyODEyNSBMIDI2Mi42MzY3MTkgOTIuODI4MTI1IEwgMjYyLjYzNjcxOSAxMjIuMzI4MTI1IEwgMjU0LjAyMzQzOCAxMjIuMzI4MTI1IEwgMjU0LjAyMzQzOCAxMTguMjU3ODEyIEMgMjUyLjE0MDYyNSAxMjAuNzM0Mzc1IDI0OS41MzUxNTYgMTIyLjg3ODkwNiAyNDUuMjMwNDY5IDEyMi44Nzg5MDYgQyAyMzguODAwNzgxIDEyMi44Nzg5MDYgMjMyLjg1NTQ2OSAxMTguMDg5ODQ0IDIzMi44NTU0NjkgMTA4LjAxOTUzMSAiLz4KICA8cGF0aCBmaWxsPSIjMjExRDFEIiBkPSJNIDI4Ny45NDE0MDYgMTA3Ljg1MTU2MiBMIDI4Ny45NDE0MDYgMTA3LjMwMDc4MSBDIDI4Ny45NDE0MDYgMTAyLjIzODI4MSAyODUuMjEwOTM4IDk5LjEwMTU2MiAyODEuNTc0MjE5IDk5LjEwMTU2MiBDIDI3Ny45MzM1OTQgOTkuMTAxNTYyIDI3NS4yNjU2MjUgMTAyLjIzODI4MSAyNzUuMjY1NjI1IDEwNy4zMDA3ODEgTCAyNzUuMjY1NjI1IDEwNy44NTE1NjIgQyAyNzUuMjY1NjI1IDExMi45MTc5NjkgMjc3LjkzMzU5NCAxMTYuMDU0Njg4IDI4MS41NzQyMTkgMTE2LjA1NDY4OCBDIDI4NS4yMTA5MzggMTE2LjA1NDY4OCAyODcuOTQxNDA2IDExMi45MTc5NjkgMjg3Ljk0MTQwNiAxMDcuODUxNTYyIE0gMjY2LjY1NjI1IDEwOC4wMTk1MzEgTCAyNjYuNjU2MjUgMTA3LjEzNjcxOSBDIDI2Ni42NTYyNSA5Ny4wNjY0MDYgMjcyLjUzNTE1NiA5Mi4yNzczNDQgMjc5LjAyNzM0NCA5Mi4yNzczNDQgQyAyODMuMzk0NTMxIDkyLjI3NzM0NCAyODUuOTQxNDA2IDk0LjQyMTg3NSAyODcuODIwMzEyIDk2LjYyNSBMIDI4Ny44MjAzMTIgOTIuODI4MTI1IEwgMjk2LjQzMzU5NCA5Mi44MjgxMjUgTCAyOTYuNDMzNTk0IDEyMi4zMjgxMjUgTCAyODcuODIwMzEyIDEyMi4zMjgxMjUgTCAyODcuODIwMzEyIDExOC4yNTc4MTIgQyAyODUuOTQxNDA2IDEyMC43MzQzNzUgMjgzLjMzMjAzMSAxMjIuODc4OTA2IDI3OS4wMjczNDQgMTIyLjg3ODkwNiBDIDI3Mi41OTc2NTYgMTIyLjg3ODkwNiAyNjYuNjU2MjUgMTE4LjA4OTg0NCAyNjYuNjU2MjUgMTA4LjAxOTUzMSAiLz4KICA8cGF0aCBmaWxsPSIjMjExRDFEIiBkPSJNIDMwMi41NTg1OTQgMTE0Ljk1MzEyNSBMIDMwMi41NTg1OTQgOTkuNDMzNTk0IEwgMjk5LjI4NTE1NiA5OS40MzM1OTQgTCAyOTkuMjg1MTU2IDkyLjgyODEyNSBMIDMwMi41NTg1OTQgOTIuODI4MTI1IEwgMzAyLjU1ODU5NCA4NS4yODUxNTYgTCAzMTEuMTcxODc1IDg1LjI4NTE1NiBMIDMxMS4xNzE4NzUgOTIuODI4MTI1IEwgMzE3LjU5NzY1NiA5Mi44MjgxMjUgTCAzMTcuNTk3NjU2IDk5LjQzMzU5NCBMIDMxMS4xNzE4NzUgOTkuNDMzNTk0IEwgMzExLjE3MTg3NSAxMTMuMzU1NDY5IEMgMzExLjE3MTg3NSAxMTUuMDYyNSAzMTIuMDgyMDMxIDExNS44OTA2MjUgMzEzLjgzOTg0NCAxMTUuODkwNjI1IEMgMzE1LjIzNDM3NSAxMTUuODkwNjI1IDMxNi4zODY3MTkgMTE1LjU1ODU5NCAzMTcuNTM5MDYyIDExNS4wNjI1IEwgMzE3LjUzOTA2MiAxMjEuMjgxMjUgQyAzMTUuODM5ODQ0IDEyMi4xNjQwNjIgMzEzLjc3NzM0NCAxMjIuODI0MjE5IDMxMS4xNzE4NzUgMTIyLjgyNDIxOSBDIDMwNi4xMzY3MTkgMTIyLjgyNDIxOSAzMDIuNTU4NTk0IDEyMS4xMTcxODggMzAyLjU1ODU5NCAxMTQuOTUzMTI1ICIvPgogIDxwYXRoIGZpbGw9IiMyMTFEMUQiIGQ9Ik0gMzU0Ljk4ODI4MSAxMTEuMDQ2ODc1IEMgMzU0Ljk4ODI4MSAxMDcuNjg3NSAzNTIuMTM2NzE5IDEwNS42NTIzNDQgMzQ2LjczODI4MSAxMDUuNjUyMzQ0IEwgMzM4LjEyODkwNiAxMDUuNjUyMzQ0IEwgMzM4LjEyODkwNiAxMTYuNjYwMTU2IEwgMzQ3LjA0Mjk2OSAxMTYuNjYwMTU2IEMgMzUxLjg5NDUzMSAxMTYuNjYwMTU2IDM1NC45ODgyODEgMTE0LjY3OTY4OCAzNTQuOTg4MjgxIDExMS4xNTYyNSBaIE0gMzUzLjE2Nzk2OSA5NC42NDQ1MzEgQyAzNTMuMTY3OTY5IDkxLjMzOTg0NCAzNTAuNTYyNSA4OS40Njg3NSAzNDUuOTUzMTI1IDg5LjQ2ODc1IEwgMzM4LjEyODkwNiA4OS40Njg3NSBMIDMzOC4xMjg5MDYgMTAwLjE0ODQzOCBMIDM0NS41MjczNDQgMTAwLjE0ODQzOCBDIDM1MC4xMzY3MTkgMTAwLjE0ODQzOCAzNTMuMTY3OTY5IDk4LjMzMjAzMSAzNTMuMTY3OTY5IDk0Ljc1MzkwNiBaIE0gMzMxLjI3MzQzOCA4My44MDA3ODEgTCAzNDYuNDM3NSA4My44MDA3ODEgQyAzNTEuMTA1NDY5IDgzLjgwMDc4MSAzNTQuOTI1NzgxIDg0Ljk1NzAzMSAzNTcuMjkyOTY5IDg3LjEwMTU2MiBDIDM1OS4xNzE4NzUgODguODA4NTk0IDM2MC4xNDQ1MzEgOTEuMDExNzE5IDM2MC4xNDQ1MzEgOTMuNTk3NjU2IEwgMzYwLjE0NDUzMSA5My43NjE3MTkgQyAzNjAuMTQ0NTMxIDk4LjQ5NjA5NCAzNTcuMTA5Mzc1IDEwMC45MTc5NjkgMzUzLjg5ODQzOCAxMDIuNDAyMzQ0IEMgMzU4LjU2NjQwNiAxMDMuODkwNjI1IDM2MS45NjQ4NDQgMTA2LjQ3NjU2MiAzNjEuOTY0ODQ0IDExMS41OTc2NTYgTCAzNjEuOTY0ODQ0IDExMS44MTY0MDYgQyAzNjEuOTY0ODQ0IDExOC41ODU5MzggMzU1Ljg5ODQzOCAxMjIuMzI4MTI1IDM0Ni44NjMyODEgMTIyLjMyODEyNSBMIDMzMS4yNzM0MzggMTIyLjMyODEyNSBaIE0gMzMxLjI3MzQzOCA4My44MDA3ODEgIi8+CiAgPHBhdGggZmlsbD0iIzIxMUQxRCIgZD0iTSAzODYuOTE0MDYyIDEwOC4wMTk1MzEgTCAzODYuOTE0MDYyIDEwNy40Njg3NSBDIDM4Ni45MTQwNjIgMTAxLjc0MjE4OCAzODMuMzk4NDM4IDk4LjEwOTM3NSAzNzkuMjEwOTM4IDk4LjEwOTM3NSBDIDM3NS4wMjczNDQgOTguMTA5Mzc1IDM3MS44MTI1IDEwMS41NzgxMjUgMzcxLjgxMjUgMTA3LjQ2ODc1IEwgMzcxLjgxMjUgMTA3Ljk2NDg0NCBDIDM3MS44MTI1IDExMy43OTY4NzUgMzc1LjA4NTkzOCAxMTcuMzc1IDM3OS4yMTA5MzggMTE3LjM3NSBDIDM4My4zOTg0MzggMTE3LjM3NSAzODYuOTE0MDYyIDExMy43NDIxODggMzg2LjkxNDA2MiAxMDguMDE5NTMxIE0gMzY0Ljg5ODQzOCAxMDguMTI4OTA2IEwgMzY0Ljg5ODQzOCAxMDcuMzU5Mzc1IEMgMzY0Ljg5ODQzOCA5Ny41NjI1IDM3MC44NDM3NSA5Mi42MDU0NjkgMzc3LjMzMjAzMSA5Mi42MDU0NjkgQyAzODIgOTIuNjA1NDY5IDM4NC44NTE1NjIgOTUuMDI3MzQ0IDM4Ni43MzQzNzUgOTcuNjE3MTg4IEwgMzg2LjczNDM3NSA5My4xNTYyNSBMIDM5My42NDQ1MzEgOTMuMTU2MjUgTCAzOTMuNjQ0NTMxIDEyMi4zMjgxMjUgTCAzODYuNzM0Mzc1IDEyMi4zMjgxMjUgTCAzODYuNzM0Mzc1IDExNy42NTIzNDQgQyAzODQuNzkyOTY5IDEyMC40NTcwMzEgMzgxLjk0MTQwNiAxMjIuODc4OTA2IDM3Ny4zMzIwMzEgMTIyLjg3ODkwNiBDIDM3MC44NDM3NSAxMjIuODc4OTA2IDM2NC44OTg0MzggMTE4LjAzNTE1NiAzNjQuODk4NDM4IDEwOC4xMjg5MDYgIi8+CiAgPHBhdGggZmlsbD0iIzIxMUQxRCIgZD0iTSAzOTguOTkyMTg4IDkzLjE1NjI1IEwgNDA1Ljg0Mzc1IDkzLjE1NjI1IEwgNDA1Ljg0Mzc1IDk3LjM5NDUzMSBDIDQwNy43MjI2NTYgOTQuODA4NTk0IDQxMC4yNzM0MzggOTIuNjA1NDY5IDQxNC42MzY3MTkgOTIuNjA1NDY5IEMgNDIwLjg4NjcxOSA5Mi42MDU0NjkgNDI0LjUyMzQzOCA5Ni40NjA5MzggNDI0LjUyMzQzOCAxMDIuNzg5MDYyIEwgNDI0LjUyMzQzOCAxMjIuMzI4MTI1IEwgNDE3LjYwOTM3NSAxMjIuMzI4MTI1IEwgNDE3LjYwOTM3NSAxMDQuNjA1NDY5IEMgNDE3LjYwOTM3NSAxMDAuNDIxODc1IDQxNS41NDY4NzUgOTguMjIyNjU2IDQxMS45MTAxNTYgOTguMjIyNjU2IEMgNDA4LjMzMjAzMSA5OC4yMjI2NTYgNDA1Ljg0Mzc1IDEwMC42NDQ1MzEgNDA1Ljg0Mzc1IDEwNC42NjAxNTYgTCA0MDUuODQzNzUgMTIyLjMyODEyNSBMIDM5OC45OTIxODggMTIyLjMyODEyNSBaIE0gMzk4Ljk5MjE4OCA5My4xNTYyNSAiLz4KICA8cGF0aCBmaWxsPSIjMjExRDFEIiBkPSJNIDQyOS4xODc1IDgzLjgwMDc4MSBMIDQzNi4wMzkwNjIgODMuODAwNzgxIEwgNDM2LjAzOTA2MiAxMDUuOTgwNDY5IEwgNDQ3LjAxOTUzMSA5My4xNTYyNSBMIDQ1NS4xNDQ1MzEgOTMuMTU2MjUgTCA0NDQuNDcyNjU2IDEwNS4wNDY4NzUgTCA0NTUuNDQ5MjE5IDEyMi4zMjgxMjUgTCA0NDcuNTYyNSAxMjIuMzI4MTI1IEwgNDM5LjczODI4MSAxMDkuODM1OTM4IEwgNDM2LjAzOTA2MiAxMTMuOTYwOTM4IEwgNDM2LjAzOTA2MiAxMjIuMzI4MTI1IEwgNDI5LjE4NzUgMTIyLjMyODEyNSBaIE0gNDI5LjE4NzUgODMuODAwNzgxICIvPgogIDxwYXRoIGZpbGw9IiMyMTFEMUQiIGQ9Ik0gNDc3Ljc5Njg3NSAxMDguMDE5NTMxIEwgNDc3Ljc5Njg3NSAxMDcuNDY4NzUgQyA0NzcuNzk2ODc1IDEwMS43NDIxODggNDc0LjI4MTI1IDk4LjEwOTM3NSA0NzAuMDkzNzUgOTguMTA5Mzc1IEMgNDY1LjkxMDE1NiA5OC4xMDkzNzUgNDYyLjY5NTMxMiAxMDEuNTc4MTI1IDQ2Mi42OTUzMTIgMTA3LjQ2ODc1IEwgNDYyLjY5NTMxMiAxMDcuOTY0ODQ0IEMgNDYyLjY5NTMxMiAxMTMuNzk2ODc1IDQ2NS45NzI2NTYgMTE3LjM3NSA0NzAuMDkzNzUgMTE3LjM3NSBDIDQ3NC4yODEyNSAxMTcuMzc1IDQ3Ny43OTY4NzUgMTEzLjc0MjE4OCA0NzcuNzk2ODc1IDEwOC4wMTk1MzEgTSA0NTUuNzgxMjUgMTA4LjEyODkwNiBMIDQ1NS43ODEyNSAxMDcuMzU5Mzc1IEMgNDU1Ljc4MTI1IDk3LjU2MjUgNDYxLjcyNjU2MiA5Mi42MDU0NjkgNDY4LjIxNDg0NCA5Mi42MDU0NjkgQyA0NzIuODg2NzE5IDkyLjYwNTQ2OSA0NzUuNzM0Mzc1IDk1LjAyNzM0NCA0NzcuNjE3MTg4IDk3LjYxNzE4OCBMIDQ3Ny42MTcxODggOTMuMTU2MjUgTCA0ODQuNTMxMjUgOTMuMTU2MjUgTCA0ODQuNTMxMjUgMTIyLjMyODEyNSBMIDQ3Ny42MTcxODggMTIyLjMyODEyNSBMIDQ3Ny42MTcxODggMTE3LjY1MjM0NCBDIDQ3NS42NzU3ODEgMTIwLjQ1NzAzMSA0NzIuODI0MjE5IDEyMi44Nzg5MDYgNDY4LjIxNDg0NCAxMjIuODc4OTA2IEMgNDYxLjcyNjU2MiAxMjIuODc4OTA2IDQ1NS43ODEyNSAxMTguMDM1MTU2IDQ1NS43ODEyNSAxMDguMTI4OTA2ICIvPgogIDxwYXRoIGZpbGw9IiMyMTFEMUQiIGQ9Ik0gNDg3LjI1NzgxMiAxMTguODA0Njg4IEwgNDkwLjQxNDA2MiAxMTQuMzQ3NjU2IEMgNDkzLjMyNDIxOSAxMTYuNDk2MDk0IDQ5Ni40MTc5NjkgMTE3Ljc2MTcxOSA0OTkuMzI4MTI1IDExNy43NjE3MTkgQyA1MDIuMTc5Njg4IDExNy43NjE3MTkgNTAzLjc1NzgxMiAxMTYuMzgyODEyIDUwMy43NTc4MTIgMTE0LjU3MDMxMiBMIDUwMy43NTc4MTIgMTE0LjQ1NzAzMSBDIDUwMy43NTc4MTIgMTEyLjQyMTg3NSA1MDEuMjY5NTMxIDExMS40ODQzNzUgNDk3LjM4NjcxOSAxMTAgQyA0OTIuNjU2MjUgMTA4LjA3NDIxOSA0ODguNjU2MjUgMTA2LjE0ODQzOCA0ODguNjU2MjUgMTAxLjM1OTM3NSBMIDQ4OC42NTYyNSAxMDEuMjUgQyA0ODguNjU2MjUgOTUuOTY0ODQ0IDQ5My4yNjE3MTkgOTIuNzE4NzUgNDk5LjI2OTUzMSA5Mi43MTg3NSBDIDUwMi45MDYyNSA5Mi43MTg3NSA1MDYuNjA1NDY5IDkzLjg3MTA5NCA1MDkuNjk5MjE5IDk1Ljg1NTQ2OSBMIDUwNi43ODkwNjIgMTAwLjQyMTg3NSBDIDUwNC4zNjMyODEgOTguOTM3NSA1MDEuNjMyODEyIDk3LjgzNTkzOCA0OTkuMTQ0NTMxIDk3LjgzNTkzOCBDIDQ5Ni41MzkwNjIgOTcuODM1OTM4IDQ5NS4wODIwMzEgOTkuMTAxNTYyIDQ5NS4wODIwMzEgMTAwLjY5OTIxOSBMIDQ5NS4wODIwMzEgMTAwLjgwODU5NCBDIDQ5NS4wODIwMzEgMTAyLjczNDM3NSA0OTcuNTcwMzEyIDEwMy43MjY1NjIgNTAxLjM5MDYyNSAxMDUuMjY1NjI1IEMgNTA2LjM2MzI4MSAxMDcuMzA0Njg4IDUxMC4xMjUgMTA5LjM5NDUzMSA1MTAuMTI1IDExMy45NjQ4NDQgTCA1MTAuMTI1IDExNC4wNzQyMTkgQyA1MTAuMTI1IDExOS43NDIxODggNTA1LjI3MzQzOCAxMjIuODc4OTA2IDQ5OS4xNDQ1MzEgMTIyLjg3ODkwNiBDIDQ5NS4yNjU2MjUgMTIyLjg3ODkwNiA0OTAuODk4NDM4IDEyMS42MTMyODEgNDg3LjI1NzgxMiAxMTguODA0Njg4ICIvPgogIDxwYXRoIGZpbGw9IiMyMTFEMUQiIGQ9Ik0gNTEzLjY4NzUgOTMuMTU2MjUgTCA1MjAuNjAxNTYyIDkzLjE1NjI1IEwgNTIwLjYwMTU2MiAxMjIuMzI4MTI1IEwgNTEzLjY4NzUgMTIyLjMyODEyNSBaIE0gNTEzLjY4NzUgOTMuMTU2MjUgIi8+CiAgPHBhdGggZmlsbD0iIzIxMUQxRCIgZD0iTSAyMDkuMDUwNzgxIDg1LjExMzI4MSBDIDIwOS4wNTA3ODEgOTEuNDEwMTU2IDE5OS40ODgyODEgOTEuNDEwMTU2IDE5OS40ODgyODEgODUuMTEzMjgxIEMgMTk5LjQ4ODI4MSA3OC44MTI1IDIwOS4wNTA3ODEgNzguODEyNSAyMDkuMDUwNzgxIDg1LjExMzI4MSAiLz4KICA8cGF0aCBmaWxsPSIjQTgzNTNEIiBkPSJNIDEzMS40NDE0MDYgMTAxLjk3MjY1NiBDIDEzMi4yNDYwOTQgMTAxLjI3MzQzOCAxMzEuODA4NTk0IDEwMC4zNTE1NjIgMTMxLjMyNDIxOSA5OS43MjY1NjIgQyAxMzEuMDU4NTk0IDk5LjM4NjcxOSAxMzAuNzg1MTU2IDk5LjE0MDYyNSAxMzAuNjk5MjE5IDk5LjA2MjUgTCAxMjcuMjQyMTg4IDEwMS45NjQ4NDQgTCAxMjkuMzUxNTYyIDEwMy43MjY1NjIgWiBNIDEzMS40NDE0MDYgMTAxLjk3MjY1NiAiLz4KICA8cGF0aCBmaWxsPSIjRTEyNjI3IiBkPSJNIDEzMS4xMjg5MDYgMTE2LjkxNzk2OSBDIDEzMS4yMTg3NSAxMTcuMDAzOTA2IDEzMS4zMjAzMTIgMTE3LjA3NDIxOSAxMzEuNDQxNDA2IDExNy4xMjg5MDYgQyAxMzEuNTYyNSAxMTcuMTc5Njg4IDEzMS42OTE0MDYgMTE3LjIwMzEyNSAxMzEuODI0MjE5IDExNy4yMDMxMjUgQyAxMzEuOTYwOTM4IDExNy4yMDMxMjUgMTMyLjA4OTg0NCAxMTcuMTc5Njg4IDEzMi4yMDcwMzEgMTE3LjEyODkwNiBDIDEzMi4zMjQyMTkgMTE3LjA3NDIxOSAxMzIuNDI5Njg4IDExNy4wMDM5MDYgMTMyLjUxOTUzMSAxMTYuOTE3OTY5IEMgMTMyLjYwNTQ2OSAxMTYuODE2NDA2IDEzMi42Nzk2ODggMTE2LjcyMjY1NiAxMzIuNzMwNDY5IDExNi42MDU0NjkgQyAxMzIuNzgxMjUgMTE2LjQ4ODI4MSAxMzIuODA4NTk0IDExNi4zNTU0NjkgMTMyLjgwODU5NCAxMTYuMjI2NTYyIEwgMTMyLjgwODU5NCAxMDguNDg4MjgxIEMgMTMyLjgwODU5NCAxMDcuOTI1NzgxIDEzMi42OTE0MDYgMTA3LjM5NDUzMSAxMzIuNDkyMTg4IDEwNi45MTc5NjkgQyAxMzIuMjg5MDYyIDEwNi40Mzc1IDEzMS45OTYwOTQgMTA2LjAwMzkwNiAxMzEuNjI1IDEwNS42MzI4MTIgTCAxMTcuNzUgOTQgQyAxMTcuNjY0MDYyIDkzLjg5ODQzOCAxMTcuNTU0Njg4IDkzLjgyODEyNSAxMTcuNDMzNTk0IDkzLjc4MTI1IEMgMTE3LjMxNjQwNiA5My43MzA0NjkgMTE3LjE5MTQwNiA5My42OTUzMTIgMTE3LjA1ODU5NCA5My42OTUzMTIgQyAxMTYuOTE3OTY5IDkzLjY5NTMxMiAxMTYuNzg1MTU2IDkzLjczMDQ2OSAxMTYuNjc1NzgxIDkzLjc4MTI1IEMgMTE2LjU1NDY4OCA5My44MjgxMjUgMTE2LjQ0OTIxOSA5My44OTg0MzggMTE2LjM1OTM3NSA5NCBDIDExNi4yNzM0MzggOTQuMDgyMDMxIDExNi4xOTUzMTIgOTQuMTg3NSAxMTYuMTQ0NTMxIDk0LjMwNDY4OCBDIDExNi4wOTc2NTYgOTQuNDI1NzgxIDExNi4wNzAzMTIgOTQuNTU0Njg4IDExNi4wNzAzMTIgOTQuNjkxNDA2IEwgMTE2LjA3MDMxMiAxMDIuNDE3OTY5IEMgMTE2LjA3MDMxMiAxMDIuOTcyNjU2IDExNi4xODc1IDEwMy41IDExNi4zODY3MTkgMTAzLjk4ODI4MSBDIDExNi41ODU5MzggMTA0LjQ2MDkzOCAxMTYuODg2NzE5IDEwNC45MTAxNTYgMTE3LjI1NzgxMiAxMDUuMjY5NTMxIFogTSAxMzEuMTI4OTA2IDExNi45MTc5NjkgIi8+CiAgPHBhdGggZmlsbD0iI0E4MzUzRCIgZD0iTSAxMjAuMjc3MzQ0IDEwNy44MDg1OTQgTCAxMTcuNDQ5MjE5IDExMC4xNzk2ODggQyAxMTcuMTUyMzQ0IDExMC40NDE0MDYgMTE3LjAxNTYyNSAxMTAuNzI2NTYyIDExNi45OTYwOTQgMTExLjAxNTYyNSBMIDExNi45OTYwOTQgMTExLjE0NDUzMSBMIDExNy4wMDc4MTIgMTExLjE5NTMxMiBDIDExNy4wMDc4MTIgMTExLjIzODI4MSAxMTcuMDA3ODEyIDExMS4yNjU2MjUgMTE3LjAwNzgxMiAxMTEuMjY1NjI1IEMgMTE3LjAxMTcxOSAxMTEuMzAwNzgxIDExNy4wMTU2MjUgMTExLjMxNjQwNiAxMTcuMDIzNDM4IDExMS4zMzU5MzggQyAxMTcuMDM5MDYyIDExMS40MjE4NzUgMTE3LjA2MjUgMTExLjUwMzkwNiAxMTcuMDkzNzUgMTExLjU5Mzc1IEMgMTE3LjA5Mzc1IDExMS42MDE1NjIgMTE3LjEwMTU2MiAxMTEuNjEzMjgxIDExNy4xMDE1NjIgMTExLjYxMzI4MSBDIDExNy4xMzY3MTkgMTExLjcwNzAzMSAxMTcuMTc1NzgxIDExMS43OTI5NjkgMTE3LjIxMDkzOCAxMTEuODcxMDk0IEwgMTE3LjIzNDM3NSAxMTEuOTA2MjUgQyAxMTcuMjc3MzQ0IDExMS45ODgyODEgMTE3LjMyMDMxMiAxMTIuMDcwMzEyIDExNy4zNzUgMTEyLjE0ODQzOCBDIDExNy4zODI4MTIgMTEyLjE1NjI1IDExNy4zODI4MTIgMTEyLjE2NDA2MiAxMTcuMzgyODEyIDExMi4xNjQwNjIgQyAxMTcuNDQ1MzEyIDExMi4yNTM5MDYgMTE3LjUgMTEyLjMyODEyNSAxMTcuNTU0Njg4IDExMi40MTAxNTYgQyAxMTcuNjEzMjgxIDExMi40ODQzNzUgMTE3LjY3MTg3NSAxMTIuNTUwNzgxIDExNy43MjY1NjIgMTEyLjYwOTM3NSBDIDExNy43NDIxODggMTEyLjYyODkwNiAxMTcuNzUzOTA2IDExMi42NDg0MzggMTE3Ljc1MzkwNiAxMTIuNjQ4NDM4IEMgMTE3LjgxNjQwNiAxMTIuNzIyNjU2IDExNy44NjcxODggMTEyLjc3MzQzOCAxMTcuOTE0MDYyIDExMi44MTI1IEMgMTE4LjA1ODU5NCAxMTIuOTY0ODQ0IDExOC4xNjc5NjkgMTEzLjA2MjUgMTE4LjE5OTIxOSAxMTMuMDg1OTM4IEwgMTIyLjM3ODkwNiAxMDkuNTY2NDA2IFogTSAxMjAuMjc3MzQ0IDEwNy44MDg1OTQgIi8+CiAgPHBhdGggZmlsbD0iI0UxMjYyNyIgZD0iTSAxMzIuNSAxMjUuNjQwNjI1IEMgMTMyLjI4OTA2MiAxMjUuMTY0MDYyIDEzMS45OTYwOTQgMTI0LjcyMjY1NiAxMzEuNjI1IDEyNC4zNTU0NjkgTCAxMTguMTc5Njg4IDExMy4wNzgxMjUgQyAxMTguMTQwNjI1IDExMy4wMzkwNjIgMTE4LjA1MDc4MSAxMTIuOTUzMTI1IDExNy45Mzc1IDExMi44Mzk4NDQgTCAxMTcuOTE3OTY5IDExMi44MTI1IEMgMTE3Ljg2NzE4OCAxMTIuNzY5NTMxIDExNy44MTY0MDYgMTEyLjcxODc1IDExNy43Njk1MzEgMTEyLjY2NDA2MiBDIDExNy43Njk1MzEgMTEyLjY2NDA2MiAxMTcuNzQyMTg4IDExMi42Mjg5MDYgMTE3LjcyNjU2MiAxMTIuNjA5Mzc1IEMgMTE3LjY3MTg3NSAxMTIuNTUwNzgxIDExNy42MTMyODEgMTEyLjQ4NDM3NSAxMTcuNTU0Njg4IDExMi40MTQwNjIgQyAxMTcuNSAxMTIuMzI4MTI1IDExNy40NDUzMTIgMTEyLjI1MzkwNiAxMTcuMzgyODEyIDExMi4xNjc5NjkgQyAxMTcuMzgyODEyIDExMi4xNjc5NjkgMTE3LjM4MjgxMiAxMTIuMTU2MjUgMTE3LjM3MTA5NCAxMTIuMTQ4NDM4IEMgMTE3LjMyMDMxMiAxMTIuMDcwMzEyIDExNy4yNzM0MzggMTExLjk4ODI4MSAxMTcuMjM0Mzc1IDExMS45MDYyNSBMIDExNy4yMTA5MzggMTExLjg3MTA5NCBDIDExNy4xNzU3ODEgMTExLjc5Mjk2OSAxMTcuMTM2NzE5IDExMS43MDcwMzEgMTE3LjEwNTQ2OSAxMTEuNjI1IEMgMTE3LjEwNTQ2OSAxMTEuNjI1IDExNy4wOTM3NSAxMTEuNjAxNTYyIDExNy4wOTM3NSAxMTEuNTg5ODQ0IEMgMTE3LjA1ODU5NCAxMTEuNDk2MDk0IDExNy4wMzkwNjIgMTExLjQyNTc4MSAxMTcuMDIzNDM4IDExMS4zMzU5MzggTCAxMTcuMDE5NTMxIDExMS4zMjQyMTkgQyAxMTcuMDE5NTMxIDExMS4zMjQyMTkgMTE3LjAwNzgxMiAxMTEuMjkyOTY5IDExNy4wMDc4MTIgMTExLjI4NTE1NiBDIDExNy4wMDc4MTIgMTExLjI4NTE1NiAxMTcuMDA3ODEyIDExMS4yMzgyODEgMTE3LjAwNzgxMiAxMTEuMjEwOTM4IEwgMTE3IDExMS4xNDQ1MzEgTCAxMTcgMTExLjAxNTYyNSBDIDExNy4wMTk1MzEgMTEwLjcyNjU2MiAxMTcuMTUyMzQ0IDExMC40NDE0MDYgMTE3LjQ0OTIxOSAxMTAuMTc5Njg4IEwgMTE3LjMzMjAzMSAxMTAuMjg1MTU2IEMgMTE3LjMxMjUgMTEwLjI5Njg3NSAxMTcuMjk2ODc1IDExMC4zMjAzMTIgMTE3LjI3MzQzOCAxMTAuMzQzNzUgQyAxMTcuMTE3MTg4IDExMC41MDM5MDYgMTE2Ljg3ODkwNiAxMTAuNzg1MTU2IDExNi42Nzk2ODggMTExLjI0MjE4OCBMIDExNi42NzU3ODEgMTExLjI1IEMgMTE2LjQzMzU5NCAxMTEuNzg1MTU2IDExNi4yMDcwMzEgMTEyLjU0Njg3NSAxMTYuMTIxMDk0IDExMy42MTMyODEgQyAxMTYuMTA1NDY5IDExMy43MzgyODEgMTE2LjA5NzY1NiAxMTMuODcxMDk0IDExNi4wODk4NDQgMTE0LjAwMzkwNiBDIDExNi4wODU5MzggMTE0LjE0MDYyNSAxMTYuMDgyMDMxIDExNC4yODEyNSAxMTYuMDc4MTI1IDExNC40MjE4NzUgQyAxMTYuMDc4MTI1IDExNC40NjA5MzggMTE2LjA3MDMxMiAxMjMuNDg4MjgxIDExNi4wNzAzMTIgMTIzLjQ4ODI4MSBDIDExNi4wNzAzMTIgMTI0LjA0Njg3NSAxMTYuMTkxNDA2IDEyNC41NzAzMTIgMTE2LjM5MDYyNSAxMjUuMDU4NTk0IEMgMTE2LjU4NTkzOCAxMjUuNTMxMjUgMTE2Ljg5NDUzMSAxMjUuOTcyNjU2IDExNy4yNTc4MTIgMTI2LjMzNTkzOCBMIDEzMS4xMzI4MTIgMTM3Ljk4MDQ2OSBDIDEzMS4yMjI2NTYgMTM4LjA3NDIxOSAxMzEuMzI0MjE5IDEzOC4xMzY3MTkgMTMxLjQzNzUgMTM4LjE5NTMxMiBDIDEzMS41NTg1OTQgMTM4LjIzODI4MSAxMzEuNjkxNDA2IDEzOC4yNjk1MzEgMTMxLjgyNDIxOSAxMzguMjY5NTMxIEMgMTMxLjk2MDkzOCAxMzguMjY5NTMxIDEzMi4wOTM3NSAxMzguMjM4MjgxIDEzMi4yMTQ4NDQgMTM4LjE5NTMxMiBDIDEzMi4zMjQyMTkgMTM4LjEzNjcxOSAxMzIuNDMzNTk0IDEzOC4wNzQyMTkgMTMyLjUyMzQzOCAxMzcuOTgwNDY5IEMgMTMyLjYxMzI4MSAxMzcuODg2NzE5IDEzMi42ODM1OTQgMTM3Ljc4OTA2MiAxMzIuNzM0Mzc1IDEzNy42NjQwNjIgQyAxMzIuNzg1MTU2IDEzNy41NDY4NzUgMTMyLjgwNDY4OCAxMzcuNDI1NzgxIDEzMi44MDQ2ODggMTM3LjI4OTA2MiBMIDEzMi44MDQ2ODggMTI3LjIxNDg0NCBDIDEzMi44MDQ2ODggMTI2LjY1MjM0NCAxMzIuNjk1MzEyIDEyNi4xMjEwOTQgMTMyLjUgMTI1LjY0MDYyNSAiLz4KICA8cGF0aCBmaWxsPSIjRTEyNjI3IiBkPSJNIDEzMi40OTIxODggODcuMDg1OTM4IEMgMTMyLjI4OTA2MiA4Ni42MDE1NjIgMTMxLjk5NjA5NCA4Ni4xNjQwNjIgMTMxLjYyNSA4NS44MDQ2ODggTCAxMTcuNzUgNzQuMTYwMTU2IEMgMTE3LjY2NDA2MiA3NC4wNjI1IDExNy41NTQ2ODggNzMuOTk2MDk0IDExNy40Mzc1IDczLjk0OTIxOSBDIDExNy4zMTY0MDYgNzMuODk4NDM4IDExNy4xOTE0MDYgNzMuODYzMjgxIDExNy4wNTg1OTQgNzMuODYzMjgxIEMgMTE2LjkyMTg3NSA3My44NjMyODEgMTE2Ljc4NTE1NiA3My44OTg0MzggMTE2LjY3NTc4MSA3My45NDkyMTkgQyAxMTYuNTU0Njg4IDczLjk5NjA5NCAxMTYuNDQ5MjE5IDc0LjA2MjUgMTE2LjM1OTM3NSA3NC4xNjAxNTYgQyAxMTYuMjczNDM4IDc0LjI1IDExNi4xOTUzMTIgNzQuMzUxNTYyIDExNi4xNDQ1MzEgNzQuNDY0ODQ0IEMgMTE2LjA5NzY1NiA3NC41ODU5MzggMTE2LjA3MDMxMiA3NC43MTQ4NDQgMTE2LjA3MDMxMiA3NC44NDc2NTYgTCAxMTYuMDcwMzEyIDg0LjkyMTg3NSBDIDExNi4wNzAzMTIgODUuNDgwNDY5IDExNi4xODc1IDg2LjAwNzgxMiAxMTYuMzg2NzE5IDg2LjUwMzkwNiBDIDExNi41ODU5MzggODYuOTgwNDY5IDExNi44ODY3MTkgODcuNDEwMTU2IDExNy4yNTc4MTIgODcuNzczNDM4IEwgMTMwLjY5OTIxOSA5OS4wNjI1IEMgMTMwLjczODI4MSA5OS4xMDE1NjIgMTMwLjgzMjAzMSA5OS4xNzk2ODggMTMwLjk0OTIxOSA5OS4zMDA3ODEgQyAxMzEuMDU0Njg4IDk5LjQxNDA2MiAxMzEuMTkxNDA2IDk5LjU1NDY4OCAxMzEuMzI0MjE5IDk5LjcyNjU2MiBDIDEzMS41NjI1IDEwMC4wNDI5NjkgMTMxLjc5Mjk2OSAxMDAuNDIxODc1IDEzMS44NjcxODggMTAwLjgyMDMxMiBDIDEzMS45Mjk2ODggMTAxLjIxNDg0NCAxMzEuODQzNzUgMTAxLjYyNSAxMzEuNDM3NSAxMDEuOTc2NTYyIEMgMTMxLjQzNzUgMTAxLjk3NjU2MiAxMzEuODU1NDY5IDEwMS42NzU3ODEgMTMyLjIwMzEyNSAxMDAuOTAyMzQ0IEwgMTMyLjIxMDkzOCAxMDAuODg2NzE5IEMgMTMyLjQ1MzEyNSAxMDAuMzQ3NjU2IDEzMi42NzU3ODEgOTkuNTg5ODQ0IDEzMi43NjE3MTkgOTguNTE5NTMxIEMgMTMyLjc2OTUzMSA5OC40MDIzNDQgMTMyLjc4NTE1NiA5OC4yNjU2MjUgMTMyLjc4OTA2MiA5OC4xMzI4MTIgQyAxMzIuNzkyOTY5IDk4IDEzMi44MDQ2ODggOTcuODYzMjgxIDEzMi44MDQ2ODggOTcuNzE0ODQ0IEwgMTMyLjgwNDY4OCA5My4xNDg0MzggQyAxMzIuODA0Njg4IDkwLjg5ODQzOCAxMzIuODA0Njg4IDg4LjY1MjM0NCAxMzIuODA0Njg4IDg4LjY1MjM0NCBDIDEzMi44MDQ2ODggODguMDkzNzUgMTMyLjY5NTMxMiA4Ny41NjI1IDEzMi40OTIxODggODcuMDg1OTM4ICIvPgogIDxwYXRoIGZpbGw9IiNBODM1M0QiIGQ9Ik0gMTM3LjAzOTA2MiAxMTcuMDcwMzEyIEwgMTM3LjAzOTA2MiAxMjQuMTI1IEwgMTM5Ljc0NjA5NCAxMjEuODUxNTYyIEwgMTM5Ljc0NjA5NCAxMTQuODMyMDMxIEwgMTM5LjU2NjQwNiAxMTQuOTc2NTYyIEwgMTM3LjI4MTI1IDExNi44OTg0MzggQyAxMzcuMjA3MDMxIDExNi45Njg3NSAxMzcuMTI4OTA2IDExNy4wMjM0MzggMTM3LjAzOTA2MiAxMTcuMDcwMzEyICIvPgogIDxwYXRoIGZpbGw9IiNBODM1M0QiIGQ9Ik0gMTM5Ljc1IDk3LjMyNDIxOSBMIDEzOS42MDU0NjkgOTcuNDMzNTk0IEwgMTM3LjI3NzM0NCA5OS4zOTQ1MzEgQyAxMzcuMjE0ODQ0IDk5LjQ1NzAzMSAxMzcuMTQwNjI1IDk5LjUxNTYyNSAxMzcuMDU4NTk0IDk5LjU1NDY4OCBMIDEzNy4wNDI5NjkgOTkuNTYyNSBMIDEzNy4wNDI5NjkgMTA1LjM4NjcxOSBMIDEzOS43NSAxMDMuMTE3MTg4IFogTSAxMzkuNzUgOTcuMzI0MjE5ICIvPgogIDxwYXRoIGZpbGw9IiNFMTI2MjciIGQ9Ik0gMTUxLjc4NTE1NiA5OS44MjAzMTIgQyAxNTIuMTE3MTg4IDk5LjM4MjgxMiAxNTIuMzM5ODQ0IDk4Ljg1NTQ2OSAxNTIuMzM5ODQ0IDk4LjEzMjgxMiBMIDE1Mi4zMzk4NDQgNzQuODA0Njg4IEMgMTUyLjMzOTg0NCA3NC42NjQwNjIgMTUyLjMxNjQwNiA3NC41MzEyNSAxNTIuMjczNDM4IDc0LjQxNzk2OSBDIDE1Mi4yMTg3NSA3NC4yOTY4NzUgMTUyLjE1MjM0NCA3NC4xOTE0MDYgMTUyLjA2MjUgNzQuMTA1NDY5IEMgMTUxLjk3MjY1NiA3NC4wMTE3MTkgMTUxLjg2MzI4MSA3My45NDUzMTIgMTUxLjc0NjA5NCA3My44OTA2MjUgQyAxNTEuNjI1IDczLjgzOTg0NCAxNTEuNDk2MDk0IDczLjgxMjUgMTUxLjM2MzI4MSA3My44MTI1IEMgMTUxLjIzMDQ2OSA3My44MTI1IDE1MS4xMDE1NjIgNzMuODM5ODQ0IDE1MC45ODA0NjkgNzMuODkwNjI1IEMgMTUwLjg1OTM3NSA3My45NDUzMTIgMTUwLjc1MzkwNiA3NC4wMTE3MTkgMTUwLjY2NDA2MiA3NC4xMDU0NjkgTCAxMzYuNzc3MzQ0IDg1Ljc1MzkwNiBDIDEzNi40MTQwNjIgODYuMTIxMDk0IDEzNi4xMTMyODEgODYuNTYyNSAxMzUuOTE0MDYyIDg3LjAzOTA2MiBDIDEzNS43MTA5MzggODcuNTE5NTMxIDEzNS42MDE1NjIgODguMDUwNzgxIDEzNS42MDE1NjIgODguNjA5Mzc1IEwgMTM1LjYwMTU2MiA5OC42OTUzMTIgQyAxMzUuNjAxNTYyIDk4LjgzMjAzMSAxMzUuNjI4OTA2IDk4Ljk2MDkzOCAxMzUuNjcxODc1IDk5LjA3ODEyNSBDIDEzNS43MjY1NjIgOTkuMTk5MjE5IDEzNS43OTI5NjkgOTkuMzAwNzgxIDEzNS44ODI4MTIgOTkuMzk0NTMxIEMgMTM1Ljk3MjY1NiA5OS40ODA0NjkgMTM2LjA4NTkzOCA5OS41NTQ2ODggMTM2LjE5NTMxMiA5OS42MDU0NjkgQyAxMzYuMzE2NDA2IDk5LjY1MjM0NCAxMzYuNDQ1MzEyIDk5LjY4MzU5NCAxMzYuNTgyMDMxIDk5LjY4MzU5NCBDIDEzNi43MTg3NSA5OS42ODM1OTQgMTM2Ljg0NzY1NiA5OS42NTIzNDQgMTM2Ljk2NDg0NCA5OS42MDU0NjkgQyAxMzYuOTk2MDk0IDk5LjU4OTg0NCAxMzcuMDI3MzQ0IDk5LjU2MjUgMTM3LjA1ODU5NCA5OS41NTQ2ODggQyAxMzcuMTM2NzE5IDk5LjUxMTcxOSAxMzcuMjE0ODQ0IDk5LjQ1NzAzMSAxMzcuMjgxMjUgOTkuMzk0NTMxIEwgMTM5LjYwMTU2MiA5Ny40MzM1OTQgTCAxNDcuODc1IDkwLjQ5NjA5NCBDIDE0Ny45NjA5MzggOTAuNDE0MDYyIDE0OC4wNjI1IDkwLjMzOTg0NCAxNDguMTg3NSA5MC4yODkwNjIgQyAxNDguMzA0Njg4IDkwLjIzNDM3NSAxNDguNDI5Njg4IDkwLjIxNDg0NCAxNDguNTcwMzEyIDkwLjIxNDg0NCBDIDE0OC43MDMxMjUgOTAuMjE0ODQ0IDE0OC44MzU5MzggOTAuMjM0Mzc1IDE0OC45NDkyMTkgOTAuMjg1MTU2IEMgMTQ5LjA3MDMxMiA5MC4zMzk4NDQgMTQ5LjE3OTY4OCA5MC40MDYyNSAxNDkuMjYxNzE5IDkwLjQ5NjA5NCBDIDE0OS4zNDc2NTYgOTAuNTg1OTM4IDE0OS40MjU3ODEgOTAuNjkxNDA2IDE0OS40NzI2NTYgOTAuODA4NTk0IEMgMTQ5LjUxOTUzMSA5MC45MjU3ODEgMTQ5LjU1NDY4OCA5MS4wNTg1OTQgMTQ5LjU1NDY4OCA5MS4xOTE0MDYgTCAxNDkuNTU0Njg4IDkzLjAyNzM0NCBDIDE0OS41NTQ2ODggOTMuNTgyMDMxIDE0OS40MzM1OTQgOTQuMTIxMDk0IDE0OS4yMzgyODEgOTQuNTk3NjU2IEMgMTQ5LjAyNzM0NCA5NS4wODU5MzggMTQ4LjczNDM3NSA5NS41MTk1MzEgMTQ4LjM3MTA5NCA5NS44ODI4MTIgTCAxMzkuNzQ2MDk0IDEwMy4xMTMyODEgTCAxMzkuNzQ2MDk0IDEwMy4xMjEwOTQgTCAxMzcuMDM5MDYyIDEwNS4zODY3MTkgTCAxMzYuNzc3MzQ0IDEwNS42MDkzNzUgQyAxMzYuNDE0MDYyIDEwNS45NzI2NTYgMTM2LjExMzI4MSAxMDYuNDE0MDYyIDEzNS45MTQwNjIgMTA2Ljg5MDYyNSBDIDEzNS43MTA5MzggMTA3LjM2NzE4OCAxMzUuNjAxNTYyIDEwNy45MDIzNDQgMTM1LjYwMTU2MiAxMDguNDYwOTM4IEwgMTM1LjYwMTU2MiAxMTYuMTk1MzEyIEMgMTM1LjYwMTU2MiAxMTYuMzM1OTM4IDEzNS42Mjg5MDYgMTE2LjQ2ODc1IDEzNS42NzE4NzUgMTE2LjU4OTg0NCBDIDEzNS43MjY1NjIgMTE2LjcwNzAzMSAxMzUuNzk2ODc1IDExNi44MDg1OTQgMTM1Ljg4MjgxMiAxMTYuODk4NDM4IEMgMTM1Ljk3MjY1NiAxMTYuOTg4MjgxIDEzNi4wODU5MzggMTE3LjA1ODU5NCAxMzYuMTk1MzEyIDExNy4xMDkzNzUgQyAxMzYuMzE2NDA2IDExNy4xNTYyNSAxMzYuNDQ1MzEyIDExNy4xODc1IDEzNi41ODIwMzEgMTE3LjE4NzUgQyAxMzYuNzE4NzUgMTE3LjE4NzUgMTM2Ljg0NzY1NiAxMTcuMTU2MjUgMTM2Ljk2NDg0NCAxMTcuMTA5Mzc1IEMgMTM2Ljk2NDg0NCAxMTcuMTA5Mzc1IDEzNy4wMTE3MTkgMTE3LjA4MjAzMSAxMzcuMDM5MDYyIDExNy4wNzAzMTIgQyAxMzcuMTI4OTA2IDExNy4wMjM0MzggMTM3LjIwNzAzMSAxMTYuOTY4NzUgMTM3LjI4MTI1IDExNi44OTg0MzggTCAxMzkuNTY2NDA2IDExNC45NzY1NjIgTCAxNDcuODc1IDEwOC4wMDc4MTIgQyAxNDcuOTYwOTM4IDEwNy45MTAxNTYgMTQ4LjA2MjUgMTA3Ljg0Mzc1IDE0OC4xODc1IDEwNy43OTY4NzUgQyAxNDguMzA0Njg4IDEwNy43NSAxNDguNDI5Njg4IDEwNy43MTg3NSAxNDguNTcwMzEyIDEwNy43MTg3NSBDIDE0OC43MDMxMjUgMTA3LjcxODc1IDE0OC44MzU5MzggMTA3Ljc1IDE0OC45NDkyMTkgMTA3Ljc5Mjk2OSBDIDE0OS4wNzAzMTIgMTA3Ljg0Mzc1IDE0OS4xNzk2ODggMTA3LjkxMDE1NiAxNDkuMjY1NjI1IDEwOC4wMDM5MDYgQyAxNDkuMzQ3NjU2IDEwOC4wOTM3NSAxNDkuNDI1NzgxIDEwOC4xOTUzMTIgMTQ5LjQ3MjY1NiAxMDguMzIwMzEyIEMgMTQ5LjUxOTUzMSAxMDguNDM3NSAxNDkuNTU0Njg4IDEwOC41NzAzMTIgMTQ5LjU1NDY4OCAxMDguNjk5MjE5IEwgMTQ5LjU1NDY4OCAxMTEuNzU3ODEyIEMgMTQ5LjU1NDY4OCAxMTIuMzE2NDA2IDE0OS40Mzc1IDExMi44NDM3NSAxNDkuMjM4MjgxIDExMy4zMzIwMzEgQyAxNDkuMDI3MzQ0IDExMy44MjAzMTIgMTQ4LjczNDM3NSAxMTQuMjUzOTA2IDE0OC4zNzEwOTQgMTE0LjYxMzI4MSBMIDEzNi43NzczNDQgMTI0LjMzOTg0NCBDIDEzNi40MTQwNjIgMTI0LjcxMDkzOCAxMzYuMTEzMjgxIDEyNS4xNDg0MzggMTM1LjkxNDA2MiAxMjUuNjI4OTA2IEMgMTM1LjcxMDkzOCAxMjYuMTEzMjgxIDEzNS42MDE1NjIgMTI2LjY0MDYyNSAxMzUuNjAxNTYyIDEyNy4xOTkyMTkgTCAxMzUuNjAxNTYyIDEzNy4yODUxNTYgQyAxMzUuNjAxNTYyIDEzNy40MjU3ODEgMTM1LjYyODkwNiAxMzcuNTQ2ODc1IDEzNS42NzE4NzUgMTM3LjY2NDA2MiBDIDEzNS43MjY1NjIgMTM3Ljc4OTA2MiAxMzUuNzk2ODc1IDEzNy44OTA2MjUgMTM1Ljg4MjgxMiAxMzcuOTgwNDY5IEMgMTM1Ljk3MjY1NiAxMzguMDc0MjE5IDEzNi4wODU5MzggMTM4LjEzNjcxOSAxMzYuMTk1MzEyIDEzOC4xOTE0MDYgQyAxMzYuMzE2NDA2IDEzOC4yMzgyODEgMTM2LjQ0NTMxMiAxMzguMjY1NjI1IDEzNi41ODIwMzEgMTM4LjI2NTYyNSBDIDEzNi43MTg3NSAxMzguMjY1NjI1IDEzNi44NDc2NTYgMTM4LjIzODI4MSAxMzYuOTY0ODQ0IDEzOC4xOTE0MDYgQyAxMzcuMDg1OTM4IDEzOC4xMzY3MTkgMTM3LjE4NzUgMTM4LjA3NDIxOSAxMzcuMjgxMjUgMTM3Ljk4MDQ2OSBMIDE1MS4xNjAxNTYgMTI2LjMyODEyNSBDIDE1MS41MzEyNSAxMjUuOTU3MDMxIDE1MS44MjQyMTkgMTI1LjUxOTUzMSAxNTIuMDMxMjUgMTI1LjAzMTI1IEMgMTUyLjIzNDM3NSAxMjQuNTU0Njg4IDE1Mi4zMzk4NDQgMTI0LjAyMzQzOCAxNTIuMzM5ODQ0IDEyMy40NzI2NTYgTCAxNTIuMzM5ODQ0IDEwMS41NjI1IEMgMTUyLjMzMjAzMSAxMDEuNDUzMTI1IDE1Mi4zMDA3ODEgMTAxLjMzOTg0NCAxNTIuMjUzOTA2IDEwMS4yNDYwOTQgQyAxNTIuMjA3MDMxIDEwMS4xNDg0MzggMTUyLjE0NDUzMSAxMDEuMDYyNSAxNTIuMDY2NDA2IDEwMC45OTIxODggQyAxNTEuOTgwNDY5IDEwMC45MDIzNDQgMTUxLjg3NSAxMDAuODI4MTI1IDE1MS43NTM5MDYgMTAwLjc4MTI1IEMgMTUxLjYzNjcxOSAxMDAuNzM0Mzc1IDE1MS41MDc4MTIgMTAwLjY5OTIxOSAxNTEuMzcxMDk0IDEwMC42OTkyMTkgQyAxNTEuMjQyMTg4IDEwMC42OTkyMTkgMTUxLjEwMTU2MiAxMDAuNzIyNjU2IDE1MC45ODgyODEgMTAwLjc3MzQzOCBDIDE1MC44NzEwOTQgMTAwLjgyMDMxMiAxNTAuNzc3MzQ0IDEwMC44NzEwOTQgMTUwLjc3NzM0NCAxMDAuODcxMDk0IEMgMTUxLjE0MDYyNSAxMDAuNTAzOTA2IDE1MS40NTcwMzEgMTAwLjI1MzkwNiAxNTEuNzg1MTU2IDk5LjgyMDMxMiAiLz4KICA8cGF0aCBmaWxsPSIjRTEyNjI3IiBkPSJNIDEzMi43NjU2MjUgNjkuMTM2NzE5IEMgMTMyLjczODI4MSA2OS4wNzQyMTkgMTMyLjY5OTIxOSA2OS4wMjczNDQgMTMyLjY0NDUzMSA2OC45ODA0NjkgTCAxMjYuMTUyMzQ0IDYzLjU0Njg3NSBDIDEyNi4xMTMyODEgNjMuNTE5NTMxIDEyNi4wNjI1IDYzLjQ4ODI4MSAxMjYuMDA3ODEyIDYzLjQ2MDkzOCBDIDEyNS45NTMxMjUgNjMuNDUzMTI1IDEyNS45MDYyNSA2My40NDUzMTIgMTI1Ljg1MTU2MiA2My40NDUzMTIgQyAxMjUuODE2NDA2IDYzLjQ0NTMxMiAxMjUuNzg1MTU2IDYzLjQ0NTMxMiAxMjUuNzUzOTA2IDYzLjQ1MzEyNSBDIDEyNS43MjI2NTYgNjMuNDYwOTM4IDEyNS42ODM1OTQgNjMuNDYwOTM4IDEyNS42ODM1OTQgNjMuNDYwOTM4IEMgMTI1LjU3NDIxOSA2My41MjM0MzggMTI1LjUwNzgxMiA2My41ODU5MzggMTI1LjQ1NzAzMSA2My42NTYyNSBDIDEyNS40MTQwNjIgNjMuNzI2NTYyIDEyNS4zODI4MTIgNjMuODA4NTk0IDEyNS4zODI4MTIgNjMuOTA2MjUgTCAxMjUuMzgyODEyIDY3Ljk3NjU2MiBDIDEyNS4zODI4MTIgNjguMDQyOTY5IDEyNS40MDYyNSA2OC4xMDU0NjkgMTI1LjQyNTc4MSA2OC4xNjc5NjkgQyAxMjUuNDU3MDMxIDY4LjIyNjU2MiAxMjUuNSA2OC4yOTI5NjkgMTI1LjU1MDc4MSA2OC4zMjgxMjUgTCAxMjcuNjA1NDY5IDcwLjAxNTYyNSBMIDEyNy42MDU0NjkgNzMuODEyNSBMIDEyNi44MzIwMzEgNzMuMTc5Njg4IEMgMTI2Ljc5Mjk2OSA3My4xNDQ1MzEgMTI2Ljc0MjE4OCA3My4xMjEwOTQgMTI2LjY5NTMxMiA3My4xMDE1NjIgQyAxMjYuNjQwNjI1IDczLjA4NTkzOCAxMjYuNTkzNzUgNzMuMDc4MTI1IDEyNi41MzEyNSA3My4wNzgxMjUgQyAxMjYuNSA3My4wNzgxMjUgMTI2LjQ2MDkzOCA3My4wODIwMzEgMTI2LjQzMzU5NCA3My4wODk4NDQgQyAxMjYuNDAyMzQ0IDczLjA5Mzc1IDEyNi4zNjcxODggNzMuMTAxNTYyIDEyNi4zNjcxODggNzMuMTAxNTYyIEMgMTI2LjI1NzgxMiA3My4xNjAxNTYgMTI2LjE5MTQwNiA3My4yMjI2NTYgMTI2LjE0ODQzOCA3My4yODkwNjIgQyAxMjYuMDk3NjU2IDczLjM2NzE4OCAxMjYuMDc0MjE5IDczLjQ0OTIxOSAxMjYuMDc0MjE5IDczLjUzOTA2MiBMIDEyNi4wNzQyMTkgNzcuMzI4MTI1IEMgMTI2LjA3NDIxOSA3Ny4zOTg0MzggMTI2LjA4NTkzOCA3Ny40NjQ4NDQgMTI2LjEyMTA5NCA3Ny41MzEyNSBDIDEyNi4xNDg0MzggNzcuNTg1OTM4IDEyNi4xODM1OTQgNzcuNjQ0NTMxIDEyNi4yMzgyODEgNzcuNjc5Njg4IEwgMTMwLjkxNDA2MiA4MS41ODIwMzEgQyAxMzAuOTQ5MjE5IDgxLjYxNzE4OCAxMzEgODEuNjQwNjI1IDEzMS4wNTA3ODEgODEuNjY0MDYyIEMgMTMxLjEwMTU2MiA4MS42Nzk2ODggMTMxLjE1MjM0NCA4MS42ODc1IDEzMS4yMTA5MzggODEuNjg3NSBDIDEzMS4yMzgyODEgODEuNjg3NSAxMzEuMjY5NTMxIDgxLjY4MzU5NCAxMzEuMzA4NTk0IDgxLjY3OTY4OCBDIDEzMS4zMzk4NDQgODEuNjcxODc1IDEzMS4zNzEwOTQgODEuNjU2MjUgMTMxLjQwNjI1IDgxLjY0MDYyNSBDIDEzMS40ODQzNzUgODEuNjAxNTYyIDEzMS41NTA3ODEgODEuNTQ2ODc1IDEzMS41OTc2NTYgODEuNDY4NzUgQyAxMzEuNjQ0NTMxIDgxLjM5ODQzOCAxMzEuNjc1NzgxIDgxLjMxMjUgMTMxLjY3NTc4MSA4MS4yMjI2NTYgTCAxMzEuNjc1NzgxIDc3LjQ1MzEyNSBDIDEzMS42NzU3ODEgNzcuMzg2NzE5IDEzMS42NTYyNSA3Ny4zMjAzMTIgMTMxLjYyNSA3Ny4yNjU2MjUgQyAxMzEuNTk3NjU2IDc3LjE5NTMxMiAxMzEuNTU0Njg4IDc3LjE0NDUzMSAxMzEuNTAzOTA2IDc3LjEwMTU2MiBMIDEzMC42MTcxODggNzYuMzQzNzUgTCAxMzAuNjE3MTg4IDcyLjU4NTkzOCBMIDEzMi4wNDY4NzUgNzMuNzg5MDYyIEMgMTMyLjA4OTg0NCA3My44MTY0MDYgMTMyLjEzNjcxOSA3My44NTE1NjIgMTMyLjE4MzU5NCA3My44NjcxODggQyAxMzIuMjM4MjgxIDczLjg4MjgxMiAxMzIuMjg5MDYyIDczLjg5ODQzOCAxMzIuMzQzNzUgNzMuODk4NDM4IEMgMTMyLjM4MjgxMiA3My44OTg0MzggMTMyLjQxNDA2MiA3My44ODI4MTIgMTMyLjQ0NTMxMiA3My44ODI4MTIgQyAxMzIuNDgwNDY5IDczLjg3NSAxMzIuNTExNzE5IDczLjg2MzI4MSAxMzIuNTQyOTY5IDczLjg1MTU2MiBDIDEzMi42MjUgNzMuODEyNSAxMzIuNjkxNDA2IDczLjc0NjA5NCAxMzIuNzM4MjgxIDczLjY3NTc4MSBDIDEzMi43ODEyNSA3My42MDE1NjIgMTMyLjgwNDY4OCA3My41MTk1MzEgMTMyLjgwNDY4OCA3My40Mjk2ODggTCAxMzIuODA0Njg4IDY5LjMzNTkzOCBDIDEzMi44MDQ2ODggNjkuMjY1NjI1IDEzMi43OTI5NjkgNjkuMTk5MjE5IDEzMi43NjU2MjUgNjkuMTM2NzE5ICIvPgogIDxwYXRoIGZpbGw9IiNFMTI2MjciIGQ9Ik0gMTQyLjc5Njg3NSA2OC40MDIzNDQgQyAxNDIuODQ3NjU2IDY4LjM1NTQ2OSAxNDIuODkwNjI1IDY4LjI5Njg3NSAxNDIuOTE3OTY5IDY4LjI0MjE4OCBDIDE0Mi45NDkyMTkgNjguMTc1NzgxIDE0Mi45NTcwMzEgNjguMTE3MTg4IDE0Mi45NTcwMzEgNjguMDQ2ODc1IEwgMTQyLjk1NzAzMSA2My45NDUzMTIgQyAxNDIuOTU3MDMxIDYzLjg1NTQ2OSAxNDIuOTM3NSA2My43NjU2MjUgMTQyLjg5MDYyNSA2My42OTUzMTIgQyAxNDIuODM5ODQ0IDYzLjYyMTA5NCAxNDIuNzc3MzQ0IDYzLjU2NjQwNiAxNDIuNjkxNDA2IDYzLjUxOTUzMSBDIDE0Mi42NjAxNTYgNjMuNTAzOTA2IDE0Mi42Mjg5MDYgNjMuNDk2MDk0IDE0Mi41OTM3NSA2My40OTIxODggQyAxNDIuNTkzNzUgNjMuNDkyMTg4IDE0Mi41MjM0MzggNjMuNDc2NTYyIDE0Mi40ODQzNzUgNjMuNDc2NTYyIEMgMTQyLjQzNzUgNjMuNDc2NTYyIDE0Mi4zODI4MTIgNjMuNDg4MjgxIDE0Mi4zMzIwMzEgNjMuNTAzOTA2IEMgMTQyLjI4NTE1NiA2My41MTk1MzEgMTQyLjIyNjU2MiA2My41NTA3ODEgMTQyLjE4NzUgNjMuNTg1OTM4IEwgMTM1Ljc2NTYyNSA2OS4wMDM5MDYgQyAxMzUuNzEwOTM4IDY5LjA1MDc4MSAxMzUuNjY3OTY5IDY5LjExMzI4MSAxMzUuNjQwNjI1IDY5LjE2NDA2MiBDIDEzNS42MDkzNzUgNjkuMjMwNDY5IDEzNS41OTc2NTYgNjkuMjk2ODc1IDEzNS41OTc2NTYgNjkuMzcxMDk0IEwgMTM1LjU5NzY1NiA4Mi4xODM1OTQgQyAxMzUuNTk3NjU2IDgyLjI3NzM0NCAxMzUuNjI4OTA2IDgyLjM2MzI4MSAxMzUuNjY3OTY5IDgyLjQzNzUgQyAxMzUuNzE4NzUgODIuNTAzOTA2IDEzNS43ODUxNTYgODIuNTY2NDA2IDEzNS44NjMyODEgODIuNjA5Mzc1IEMgMTM1LjkwMjM0NCA4Mi42Mjg5MDYgMTM1LjkzMzU5NCA4Mi42MzI4MTIgMTM1Ljk2NDg0NCA4Mi42NDA2MjUgQyAxMzUuOTY0ODQ0IDgyLjY0MDYyNSAxMzYuMDMxMjUgODIuNjUyMzQ0IDEzNi4wNjI1IDgyLjY1MjM0NCBDIDEzNi4xMjEwOTQgODIuNjUyMzQ0IDEzNi4xNjc5NjkgODIuNjQwNjI1IDEzNi4yMjI2NTYgODIuNjI4OTA2IEMgMTM2LjI3MzQzOCA4Mi42MDkzNzUgMTM2LjMyMDMxMiA4Mi41NzgxMjUgMTM2LjM2MzI4MSA4Mi41NDI5NjkgTCAxNDIuNzk2ODc1IDc3LjE0NDUzMSBDIDE0Mi44NDc2NTYgNzcuMDk3NjU2IDE0Mi44OTA2MjUgNzcuMDQyOTY5IDE0Mi45MTc5NjkgNzYuOTg0Mzc1IEMgMTQyLjk0OTIxOSA3Ni45MjE4NzUgMTQyLjk1NzAzMSA3Ni44NTE1NjIgMTQyLjk1NzAzMSA3Ni43ODUxNTYgTCAxNDIuOTU3MDMxIDcyLjk2ODc1IEMgMTQyLjk1NzAzMSA3Mi44NzUgMTQyLjkzNzUgNzIuNzgxMjUgMTQyLjg5MDYyNSA3Mi43MTA5MzggQyAxNDIuODM5ODQ0IDcyLjY0MDYyNSAxNDIuNzc3MzQ0IDcyLjU3MDMxMiAxNDIuNjkxNDA2IDcyLjU0Mjk2OSBDIDE0Mi42NjAxNTYgNzIuNTMxMjUgMTQyLjYyODkwNiA3Mi41MTk1MzEgMTQyLjU5Mzc1IDcyLjUgQyAxNDIuNTU4NTk0IDcyLjUgMTQyLjUyMzQzOCA3Mi40OTYwOTQgMTQyLjQ4NDM3NSA3Mi40OTYwOTQgQyAxNDIuNDM3NSA3Mi40OTYwOTQgMTQyLjM4MjgxMiA3Mi41IDE0Mi4zMzIwMzEgNzIuNTIzNDM4IEMgMTQyLjI4NTE1NiA3Mi41NDI5NjkgMTQyLjIyNjU2MiA3Mi41NzAzMTIgMTQyLjE4NzUgNzIuNjA5Mzc1IEwgMTM4LjY1MjM0NCA3NS41ODU5MzggTCAxMzguNjUyMzQ0IDcxLjg3ODkwNiBaIE0gMTQyLjc5Njg3NSA2OC40MDIzNDQgIi8+CjwvZz4KPC9zdmc+Cg==","Halkbank":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgNTYwIDEwOC41IiB2ZXJzaW9uPSIxLjEiIGlkPSJMYXllcl8xIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB4PSIwcHgiIHk9IjBweCIKCSBzdHlsZT0iZW5hYmxlLWJhY2tncm91bmQ6bmV3IDAgMCA1NjAgMTA4LjU7IiB4bWw6c3BhY2U9InByZXNlcnZlIj4KPHN0eWxlIHR5cGU9InRleHQvY3NzIj4KCS5zdDB7ZmlsbC1ydWxlOmV2ZW5vZGQ7Y2xpcC1ydWxlOmV2ZW5vZGQ7ZmlsbDojMDA1Njk2O30KCS5zdDF7ZmlsbDojMDA1Njk2O30KPC9zdHlsZT4KPGc+Cgk8Zz4KCQk8cGF0aCBjbGFzcz0ic3QwIiBkPSJNMTQ5LjgsNTUuN3Y1LjJjMCw1LTAuMSw5LjUtMC4yLDEzLjVjLTAuMSwzLjktMC4zLDcuNy0wLjUsMTEuNWMxLTAuMSwyLjItMC4yLDMuNC0wLjJjMS4yLDAsMi42LDAsNC4xLDAKCQkJYzEuNSwwLDIuOSwwLDQuMSwwYzEuMiwwLDIuMywwLjEsMy40LDAuMmMtMC4yLTMuOC0wLjQtNy42LTAuNS0xMS41Yy0wLjEtMy45LTAuMi04LjQtMC4yLTEzLjVWNDguNWMwLTUsMC4xLTkuNSwwLjItMTMuNAoJCQljMC4xLTMuOSwwLjMtNy45LDAuNS0xMS44Yy0xLDAuMS0yLjIsMC4yLTMuNCwwLjRjLTEuMiwwLjEtMi42LDAuMS00LjEsMC4xYy0xLjUsMC0yLjksMC00LjEtMC4xYy0xLjItMC4xLTIuMy0wLjItMy40LTAuNAoJCQljMC4yLDMuOSwwLjQsNy45LDAuNSwxMS43YzAuMSwzLjgsMC4yLDguMiwwLjIsMTMuM2MtMS44LDAuMS0zLjcsMC4xLTUuNywwLjJjLTIuMSwwLTQuNywwLTgsMGMtMy4zLDAtNiwwLTguMywwCgkJCWMtMi4yLTAuMS00LjEtMC4xLTUuNi0wLjJjMC01LDAtOS41LDAuMS0xMy4zYzAuMS0zLjksMC4zLTcuOCwwLjYtMTEuN2MtMSwwLjEtMi4yLDAuMi0zLjQsMC40Yy0xLjIsMC4xLTIuNiwwLjEtNC4xLDAuMQoJCQljLTEuNSwwLTIuOSwwLTQuMS0wLjFjLTEuMi0wLjEtMi4zLTAuMi0zLjQtMC40YzAuMiwzLjksMC40LDcuOSwwLjUsMTEuOGMwLjEsMy45LDAuMiw4LjMsMC4yLDEzLjR2MTIuNGMwLDUtMC4xLDkuNS0wLjIsMTMuNQoJCQljLTAuMSwzLjktMC4zLDcuNy0wLjUsMTEuNWMxLTAuMSwyLjItMC4yLDMuNC0wLjJjMS4yLDAsMi42LDAsNC4xLDBjMS41LDAsMi45LDAsNC4xLDBjMS4yLDAsMi4zLDAuMSwzLjQsMC4yCgkJCWMtMC4yLTMuOC0wLjQtNy42LTAuNS0xMS41Yy0wLjEtMy45LTAuMi04LjQtMC4yLTEzLjV2LTUuMmMyLjMtMC4xLDQuNi0wLjIsNi45LTAuM2MyLjMtMC4xLDQuNi0wLjEsNi45LTAuMQoJCQljMi4zLDAsNC42LDAuMSw2LjksMC4yQzE0NS4yLDU1LjYsMTQ3LjUsNTUuNywxNDkuOCw1NS43eiIvPgoJCTxwYXRoIGNsYXNzPSJzdDAiIGQ9Ik0xOTYuMyw0MC40Yy0xLjYsMy42LTMuMSw3LjItNC41LDEwLjhjLTEuNCwzLjUtMi44LDcuMS00LjEsMTAuOGgxNi42Yy0xLjMtMy43LTIuNy03LjMtNC0xMC44CgkJCUMxOTkuMSw0Ny43LDE5Ny43LDQ0LjEsMTk2LjMsNDAuNHogTTIyOC41LDg1LjhjLTEuNS0wLjEtMi44LTAuMi00LjItMC4yYy0xLjMsMC0yLjUsMC0zLjgsMGMtMS4zLDAtMi42LDAtMy45LDAKCQkJYy0xLjMsMC0yLjUsMC4xLTMuOCwwLjJjLTEtMy0yLTYtMy05LjFjLTEtMy4xLTIuMS02LjItMy4zLTkuM2MtMS45LTAuMS0zLjktMC4xLTUuOC0wLjFjLTEuOS0wLjEtMy45LTAuMS01LjgtMC4xCgkJCWMtMS42LDAtMy4yLDAtNC43LDAuMWMtMS42LDAtMy4yLDAtNC43LDAuMWMtMS4yLDMuMS0yLjMsNi4yLTMuNCw5LjNjLTEsMy4xLTIsNi4xLTIuOCw5LjFjLTAuNy0wLjEtMS41LTAuMi0yLjItMC4yCgkJCWMtMC43LDAtMS40LDAtMi4xLDBjLTAuNywwLTEuNSwwLTIuMiwwYy0wLjcsMC0xLjUsMC4xLTIuNCwwLjJjMC43LTEuNiwxLjctMy44LDIuOS02LjVjMS4yLTIuOCwyLjUtNS45LDQtOS41CgkJCWMxLjUtMy41LDMtNy4zLDQuNi0xMS4zYzEuNy00LjEsMy40LTguMiw1LTEyLjNjMS43LTQuMSwzLjMtOC4yLDQuOS0xMi4yYzEuNi00LDMuMS03LjcsNC41LTExLjJjMC42LDAuMSwxLjIsMC4yLDEuNywwLjQKCQkJYzAuNSwwLjEsMS4xLDAuMSwxLjcsMC4xYzAuNiwwLDEuMiwwLDEuNy0wLjFjMC41LTAuMSwxLjEtMC4yLDEuNy0wLjRjMS45LDUuMiw0LDEwLjcsNi4yLDE2LjZjMi4yLDUuOSw0LjUsMTEuNyw2LjcsMTcuNAoJCQljMi4yLDUuNiw0LjQsMTEsNi41LDE2LjFDMjI0LjgsNzgsMjI2LjcsODIuMywyMjguNSw4NS44eiIvPgoJCTxwYXRoIGNsYXNzPSJzdDAiIGQ9Ik0yMzUuNSw0OC41djEyLjRjMCw1LTAuMSw5LjUtMC4yLDEzLjVjLTAuMSwzLjktMC4zLDcuNy0wLjUsMTEuNWMwLjUtMC4xLDEuMS0wLjEsMS43LTAuMmMwLjcsMCwxLjgsMCwzLjEsMAoJCQljMS40LDAsMy4yLDAsNS41LDBjMi4zLDAsNS4zLDAsOSwwYzQuMiwwLDcuNSwwLDkuOCwwYzIuNCwwLjEsNC41LDAuMSw2LjEsMC4yYy0wLjEtMC40LTAuMi0wLjgtMC4zLTEuNAoJCQljLTAuMS0wLjUtMC4xLTEuMy0wLjEtMi4zYzAtMSwwLTEuNywwLjEtMi4zYzAuMS0wLjUsMC4yLTEuMiwwLjMtMS44Yy0zLjUsMC40LTcsMC43LTEwLjUsMC45Yy0zLjUsMC4yLTYuOSwwLjMtMTAuNCwwLjMKCQkJYy0wLjEtMi40LTAuMS01LjItMC4yLTguNGMwLTMuMiwwLTYuNiwwLTEwVjQ4LjVjMC01LDAuMS05LjUsMC4yLTEzLjRjMC4xLTMuOSwwLjMtNy45LDAuNS0xMS44Yy0xLDAuMS0yLjIsMC4yLTMuNCwwLjQKCQkJYy0xLjIsMC4xLTIuNiwwLjEtNC4xLDAuMWMtMS41LDAtMi45LDAtNC4xLTAuMWMtMS4yLTAuMS0yLjMtMC4yLTMuNC0wLjRjMC4yLDMuOSwwLjQsNy45LDAuNSwxMS44CgkJCUMyMzUuNSwzOS4xLDIzNS41LDQzLjUsMjM1LjUsNDguNXoiLz4KCQk8cGF0aCBjbGFzcz0ic3QwIiBkPSJNMjkxLjQsNTcuNmgwLjJjMy4xLDQuNyw2LjEsOS41LDkuMSwxNC4zYzMsNC43LDYsOS40LDkuMSwxNGMxLjMtMC4xLDIuNi0wLjIsMy45LTAuMmMxLjMsMCwyLjcsMCw0LDAKCQkJYzEuMywwLDIuNywwLDQuMSwwYzEuNCwwLDMsMC4xLDQuNywwLjJjLTEuMi0xLjUtMi44LTMuNi00LjgtNi41Yy0yLTIuOS00LjItNi4xLTYuNS05LjVjLTIuMy0zLjUtNC42LTctNy0xMC42CgkJCWMtMi40LTMuNi00LjUtNi45LTYuNS05LjhjMS4yLTEuNSwyLjktMy40LDUuMS01LjljMi4yLTIuNSw0LjUtNS4yLDYuOC03LjhjMi40LTIuNyw0LjctNS4yLDYuOC03LjVjMi4xLTIuMywzLjctNCw0LjctNQoJCQljLTEsMC4xLTIsMC4yLTIuOSwwLjRjLTAuOCwwLjEtMS43LDAuMS0yLjUsMC4xYy0wLjgsMC0xLjcsMC0yLjUtMC4xYy0wLjgtMC4xLTEuNy0wLjItMi42LTAuNGMtMC44LDEuMi0yLjEsMi45LTMuOCw1LjIKCQkJYy0xLjgsMi4yLTMuNyw0LjctNS45LDcuNWMtMi4yLDIuNy00LjUsNS42LTYuOCw4LjVjLTIuNCwyLjgtNC42LDUuNS02LjYsNy45di04LjdjMC00LjQsMC04LjUsMC4xLTEyLjFjMC4xLTMuNiwwLjMtNi40LDAuNi04LjIKCQkJYy0xLDAuMS0yLjIsMC4yLTMuNCwwLjRjLTEuMiwwLjEtMi42LDAuMS00LjEsMC4xYy0xLjUsMC0yLjksMC00LjEtMC4xYy0xLjItMC4xLTIuMy0wLjItMy40LTAuNGMwLjIsMy45LDAuNCw3LjksMC41LDExLjgKCQkJYzAuMSwzLjksMC4yLDguMywwLjIsMTMuNHYxMi40YzAsNS0wLjEsOS41LTAuMiwxMy41Yy0wLjEsMy45LTAuMyw3LjctMC41LDExLjVjMS0wLjEsMi4yLTAuMiwzLjQtMC4yYzEuMiwwLDIuNiwwLDQuMSwwCgkJCWMxLjUsMCwyLjksMCw0LjEsMGMxLjIsMCwyLjMsMC4xLDMuNCwwLjJjLTAuNC0yLjgtMC42LTYuNS0wLjYtMTEuM0MyOTEuNCw2OS44LDI5MS40LDY0LjIsMjkxLjQsNTcuNnoiLz4KCQk8cGF0aCBjbGFzcz0ic3QwIiBkPSJNMzYwLjcsNjguNmMwLDItMC4zLDMuOC0wLjgsNS4zYy0wLjUsMS41LTEuMywyLjgtMi4yLDMuOWMtMC45LDEtMiwxLjgtMy4yLDIuNGMtMS4yLDAuNS0yLjUsMC44LTMuOCwwLjgKCQkJYy0xLDAtMS45LDAtMi42LDBjLTAuNy0wLjEtMS41LTAuMS0yLjQtMC4yYzAtMC44LDAtMS44LTAuMS0zYzAtMS4yLDAtMi41LDAtNGMwLTEuNSwwLTIuOS0wLjEtNC41YzAtMS41LDAtMywwLTQuNQoJCQljMC0xLjksMC0zLjUsMC00LjhjMC4xLTEuNCwwLjEtMi43LDAuMS00YzAuNSwwLDEuMSwwLDEuNywwYzAuNi0wLjEsMS4zLTAuMSwyLjItMC4xYzMuNiwwLDYuNCwxLjEsOC4zLDMuMgoJCQlDMzU5LjcsNjEuMiwzNjAuNyw2NC4zLDM2MC43LDY4LjZ6IE0zNjAuMSwzOS4yYzAsMS45LTAuMywzLjYtMC45LDUuMWMtMC42LDEuNS0xLjQsMi43LTIuNCwzLjZjLTEsMC45LTIuMSwxLjYtMy40LDIuMQoJCQljLTEuMiwwLjUtMi41LDAuNy0zLjcsMC43aC00LjFjMC0xLjYsMC0zLjEtMC4xLTQuNWMwLTEuNSwwLTMuMSwwLTQuN2MwLTEuNiwwLTMuNSwwLjEtNS44YzAuMS0yLjMsMC4yLTQuNiwwLjMtNi44CgkJCWMwLjYtMC4xLDEuMi0wLjIsMS42LTAuMmMwLjUtMC4xLDEuNS0wLjEsMi44LTAuMWMxLjgsMCwzLjMsMC4zLDQuNSwwLjljMS4yLDAuNSwyLjIsMS4zLDMsMi4zYzAuOCwwLjksMS4zLDIsMS42LDMuNAoJCQlDMzU5LjksMzYuNCwzNjAuMSwzNy43LDM2MC4xLDM5LjJ6IE0zMzIuMSw0OC41djEyLjRjMCw1LTAuMSw5LjUtMC4yLDEzLjVjLTAuMSwzLjktMC4zLDcuNy0wLjUsMTEuNWMxLTAuMSwyLjQtMC4yLDQuMS0wLjIKCQkJYzEuOCwwLDMuNSwwLDUuMSwwYzIuMywwLDQuNSwwLDYuNiwwLjFjMi4xLDAuMSw0LjQsMC4xLDYuOCwwLjFjMi43LDAsNS40LTAuMyw3LjktMC44YzIuNS0wLjYsNC44LTEuNiw2LjctMy4xCgkJCWMyLTEuNSwzLjYtMy4zLDQuNy01LjZjMS4yLTIuMywxLjgtNS4xLDEuOC04LjRjMC0yLjctMC42LTUtMS44LTYuOWMtMS4yLTEuOS0yLjYtMy41LTQuMy00LjdjLTEuNy0xLjItMy41LTIuMS01LjQtMi42CgkJCWMtMS45LTAuNi0zLjUtMC45LTQuOS0xdi0wLjJjMS40LTAuMiwyLjktMC43LDQuNi0xLjRjMS44LTAuNywzLjQtMS42LDQuOC0yLjdjMS41LTEuMiwyLjgtMi43LDMuOC00LjVjMS0xLjgsMS41LTQsMS41LTYuNQoJCQljMC0yLjUtMC41LTQuNi0xLjQtNi40Yy0wLjgtMS44LTIuMS0zLjMtMy43LTQuNGMtMS42LTEuMi0zLjYtMi01LjgtMi41Yy0yLjItMC41LTQuNy0wLjgtNy41LTAuOGMtMi42LDAtNS4zLDAuMS04LjIsMC4zCgkJCWMtMi45LDAuMS01LjYsMC4yLTguMiwwLjJjLTEuNSwwLTIuOSwwLTQuMS0wLjFjLTEuMi0wLjEtMi4zLTAuMi0zLjQtMC40YzAuMiwzLjksMC40LDcuOSwwLjUsMTEuOAoJCQlDMzMyLDM5LjEsMzMyLjEsNDMuNSwzMzIuMSw0OC41eiIvPgoJCTxwYXRoIGNsYXNzPSJzdDAiIGQ9Ik00MDQuNSw0MC40Yy0xLjYsMy42LTMuMSw3LjItNC41LDEwLjhjLTEuNCwzLjUtMi44LDcuMS00LjEsMTAuOGgxNi42Yy0xLjMtMy43LTIuNy03LjMtNC0xMC44CgkJCUM0MDcuMyw0Ny43LDQwNS45LDQ0LjEsNDA0LjUsNDAuNHogTTQzNi43LDg1LjhjLTEuNS0wLjEtMi45LTAuMi00LjItMC4yYy0xLjMsMC0yLjUsMC0zLjgsMGMtMS4zLDAtMi42LDAtMy45LDAKCQkJYy0xLjMsMC0yLjUsMC4xLTMuOCwwLjJjLTEtMy0yLTYtMy05LjFjLTEtMy4xLTIuMS02LjItMy4zLTkuM2MtMS45LTAuMS0zLjktMC4xLTUuOC0wLjFjLTEuOS0wLjEtMy45LTAuMS01LjgtMC4xCgkJCWMtMS42LDAtMy4yLDAtNC43LDAuMWMtMS42LDAtMy4yLDAtNC43LDAuMWMtMS4yLDMuMS0yLjMsNi4yLTMuNCw5LjNjLTEsMy4xLTIsNi4xLTIuOCw5LjFjLTAuNy0wLjEtMS41LTAuMi0yLjItMC4yCgkJCWMtMC43LDAtMS40LDAtMi4xLDBjLTAuNywwLTEuNSwwLTIuMiwwYy0wLjcsMC0xLjUsMC4xLTIuNCwwLjJjMC43LTEuNiwxLjctMy44LDIuOS02LjVjMS4yLTIuOCwyLjUtNS45LDQtOS41CgkJCWMxLjUtMy41LDMtNy4zLDQuNi0xMS4zYzEuNy00LjEsMy40LTguMiw1LTEyLjNjMS43LTQuMSwzLjMtOC4yLDQuOS0xMi4yYzEuNi00LDMuMS03LjcsNC41LTExLjJjMC42LDAuMSwxLjIsMC4yLDEuNywwLjQKCQkJYzAuNSwwLjEsMS4xLDAuMSwxLjcsMC4xYzAuNiwwLDEuMiwwLDEuNy0wLjFjMC41LTAuMSwxLjEtMC4yLDEuNy0wLjRjMS45LDUuMiw0LDEwLjcsNi4yLDE2LjZjMi4yLDUuOSw0LjUsMTEuNyw2LjcsMTcuNAoJCQljMi4yLDUuNiw0LjQsMTEsNi41LDE2LjFDNDMzLDc4LDQzNC45LDgyLjMsNDM2LjcsODUuOHoiLz4KCQk8cGF0aCBjbGFzcz0ic3QwIiBkPSJNNDQ0LjYsNDEuNGMwLDQuNi0wLjEsOS40LTAuMywxNC41Yy0wLjEsNS0wLjMsOS42LTAuNSwxMy45Yy0wLjIsNC4yLTAuNCw3LjktMC41LDEwLjgKCQkJYy0wLjIsMy0wLjMsNC43LTAuNSw1LjJjMS40LTAuMSwyLjgtMC4yLDQuMi0wLjJjMC43LDAsMS40LDAsMi4xLDBjMC43LDAsMS41LDAuMSwyLjIsMC4yYy0wLjEtMC43LTAuMS0xLjUtMC4yLTIuNgoJCQljLTAuMS0xLjItMC4xLTIuNi0wLjItNC40Yy0wLjEtMS44LTAuMS0zLjktMC4yLTYuNWMwLTIuNSwwLTUuNiwwLTkuM1Y1Mi41YzAtMS44LDAtMy42LDAtNS40YzAuMS0xLjgsMC4xLTMuNSwwLjItNS4zCgkJCWMxNCwxNC43LDI3LjMsMjkuNCwzOS44LDQzLjljMS0wLjEsMi4yLTAuMiwzLjUtMC4yYzEuMywwLDIuNSwwLjEsMy43LDAuMlY3NC45YzAtNC40LDAtOC41LDAtMTIuM2MwLjEtMy45LDAuMi03LjgsMC4zLTExLjcKCQkJYzAuMS0zLjksMC4zLTguMSwwLjUtMTIuNmMwLjItNC41LDAuNC05LjUsMC43LTE1Yy0xLjcsMC4zLTMuMSwwLjUtNC4xLDAuNWMtMSwwLTIuNC0wLjEtNC4xLTAuNWMwLjEsMC42LDAuMiwxLjgsMC4zLDMuNQoJCQljMC4xLDEuOCwwLjIsMy45LDAuMiw2LjNjMC4xLDIuNCwwLjEsNS4xLDAuMSw4YzAuMSwyLjksMC4xLDUuOCwwLjEsOC43djguOHY3LjljLTYuOC03LjMtMTMuNC0xNC42LTE5LjktMjEuNwoJCQljLTYuNC03LjEtMTIuOS0xNC4zLTE5LjYtMjEuNmMtMS43LDAuMy0zLjEsMC41LTQuMSwwLjVjLTEsMC0yLjQtMC4xLTQuMS0wLjVjMC4xLDIuMiwwLjIsNC43LDAuMyw3LjYKCQkJQzQ0NC41LDMzLjcsNDQ0LjYsMzcuMyw0NDQuNiw0MS40eiIvPgoJCTxwYXRoIGNsYXNzPSJzdDAiIGQ9Ik01MjQuOSw1Ny42aDAuMmMzLjEsNC43LDYuMSw5LjUsOS4xLDE0LjNjMyw0LjcsNiw5LjQsOS4xLDE0YzEuMy0wLjEsMi42LTAuMiwzLjktMC4yYzEuMywwLDIuNywwLDQsMAoJCQljMS4zLDAsMi43LDAsNC4xLDBjMS40LDAsMywwLjEsNC43LDAuMmMtMS4yLTEuNS0yLjgtMy42LTQuOC02LjVjLTItMi45LTQuMi02LjEtNi41LTkuNWMtMi4zLTMuNS00LjYtNy03LTEwLjYKCQkJYy0yLjQtMy42LTQuNS02LjktNi41LTkuOGMxLjItMS41LDIuOS0zLjQsNS4xLTUuOWMyLjItMi41LDQuNS01LjIsNi44LTcuOGMyLjQtMi43LDQuNy01LjIsNi44LTcuNWMyLjEtMi4zLDMuNy00LDQuNy01CgkJCWMtMSwwLjEtMiwwLjItMi45LDAuNGMtMC44LDAuMS0xLjcsMC4xLTIuNSwwLjFjLTAuOCwwLTEuNywwLTIuNS0wLjFjLTAuOC0wLjEtMS43LTAuMi0yLjUtMC40Yy0wLjgsMS4yLTIuMSwyLjktMy44LDUuMgoJCQljLTEuOCwyLjItMy43LDQuNy01LjksNy41Yy0yLjIsMi43LTQuNSw1LjYtNi44LDguNWMtMi40LDIuOC00LjYsNS41LTYuNiw3Ljl2LTguN2MwLTQuNCwwLTguNSwwLjEtMTIuMWMwLjEtMy42LDAuMy02LjQsMC42LTguMgoJCQljLTEsMC4xLTIuMiwwLjItMy40LDAuNGMtMS4yLDAuMS0yLjYsMC4xLTQuMSwwLjFjLTEuNSwwLTIuOSwwLTQuMS0wLjFjLTEuMi0wLjEtMi4zLTAuMi0zLjQtMC40YzAuMiwzLjksMC40LDcuOSwwLjUsMTEuOAoJCQljMC4xLDMuOSwwLjIsOC4zLDAuMiwxMy40djEyLjRjMCw1LTAuMSw5LjUtMC4yLDEzLjVjLTAuMSwzLjktMC4zLDcuNy0wLjUsMTEuNWMxLTAuMSwyLjItMC4yLDMuNC0wLjJjMS4yLDAsMi42LDAsNC4xLDAKCQkJYzEuNSwwLDIuOSwwLDQuMSwwYzEuMiwwLDIuMywwLjEsMy40LDAuMmMtMC40LTIuOC0wLjYtNi41LTAuNi0xMS4zQzUyNC45LDY5LjgsNTI0LjksNjQuMiw1MjQuOSw1Ny42eiIvPgoJPC9nPgoJPHBhdGggY2xhc3M9InN0MSIgZD0iTTE1LjYsMTAuNnY4OC43aC0zLjFWMTAuNkgxNS42eiBNOS41LDE5LjhWOTBINi4zVjE5LjhIOS41eiBNMy4xLDI5djUySDBWMjlIMy4xeiBNNjgsMTA4LjV2LTUySDIxLjh2NTJoLTMuMQoJCVYxLjRoMy4xdjUySDY4di01MmgzLjF2MTA3LjFINjh6IE03NC4zLDk5LjRWMTAuN2gzLjF2ODguN0g3NC4zeiBNODAuNCw5MC4xVjE5LjloMy4xdjcwLjJIODAuNHogTTg2LjcsODFWMjloMy4xdjUySDg2Ljd6CgkJIE02MS44LDUwLjJoLTM0bC0zLjEsMFYxMC41aDMuMXYzNi42aDM0bDAtMzYuNkg2NXYzOS43QzY1LDUwLjIsNjEuOCw1MC4yLDYxLjgsNTAuMnogTTU3LjUsNDRIMzQuMUwzMSw0NFYxOS43aDMuMXYyMS4yaDIxLjYKCQlWMTkuN2gzLjFWNDRDNTguOCw0NCw1Ny41LDQ0LDU3LjUsNDR6IE01MC42LDM4SDQwLjFMMzcsMzh2LTkuMWgzLjF2Nmg5LjN2LTZoMy4xVjM4QzUyLjYsMzgsNTAuNiwzOCw1MC42LDM4eiBNMjcuOCw1OS40aDM0CgkJbDMuMSwwdjM5LjdoLTMuMVY2Mi42aC0zNGwwLDM2LjZoLTMuMVY1OS41QzI0LjcsNTkuNSwyNy45LDU5LjUsMjcuOCw1OS40eiBNMzIuMiw2NS42aDIzLjRsMy4xLDB2MjQuM2gtMy4xVjY4LjhIMzR2MjEuMmgtMy4xCgkJVjY1LjdDMzAuOSw2NS43LDMyLjIsNjUuNywzMi4yLDY1LjZ6IE0zOSw3MS42aDEwLjVsMy4xLDB2OS4xaC0zLjF2LTZoLTkuM3Y2aC0zLjF2LTkuMUMzNy4xLDcxLjcsMzksNzEuNywzOSw3MS42eiIvPgo8L2c+Cjwvc3ZnPgo=","Vakıfbank":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMTQ5LjQxODg1IDE4LjA1MzYzNyIKICAgeG1sbnM6ZGM9Imh0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvIgogICB4bWxuczpjYz0iaHR0cDovL2NyZWF0aXZlY29tbW9ucy5vcmcvbnMjIgogICB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiCiAgIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sbnM6c29kaXBvZGk9Imh0dHA6Ly9zb2RpcG9kaS5zb3VyY2Vmb3JnZS5uZXQvRFREL3NvZGlwb2RpLTAuZHRkIgogICB4bWxuczppbmtzY2FwZT0iaHR0cDovL3d3dy5pbmtzY2FwZS5vcmcvbmFtZXNwYWNlcy9pbmtzY2FwZSIKICAKICAKICAKICAgdmVyc2lvbj0iMS4xIgogICBpZD0ic3ZnOCIKICAgc29kaXBvZGk6ZG9jbmFtZT0iVmFrxLFmYmFua19sb2dvLnN2ZyIKICAgaW5rc2NhcGU6dmVyc2lvbj0iMC45Mi4zICgyNDA1NTQ2LCAyMDE4LTAzLTExKSI+CiAgPGRlZnMKICAgICBpZD0iZGVmczIiIC8+CiAgPHNvZGlwb2RpOm5hbWVkdmlldwogICAgIGlkPSJiYXNlIgogICAgIHBhZ2Vjb2xvcj0iIzAwZmZmZiIKICAgICBib3JkZXJjb2xvcj0iIzY2NjY2NiIKICAgICBib3JkZXJvcGFjaXR5PSIxLjAiCiAgICAgaW5rc2NhcGU6cGFnZW9wYWNpdHk9IjAiCiAgICAgaW5rc2NhcGU6cGFnZXNoYWRvdz0iMiIKICAgICBpbmtzY2FwZTp6b29tPSIwLjQ5NDk3NDc1IgogICAgIGlua3NjYXBlOmN4PSIzMi4yNTQ1NzQiCiAgICAgaW5rc2NhcGU6Y3k9Ii04Mi45Mjg3MDMiCiAgICAgaW5rc2NhcGU6ZG9jdW1lbnQtdW5pdHM9Im1tIgogICAgIGlua3NjYXBlOmN1cnJlbnQtbGF5ZXI9ImxheWVyMSIKICAgICBzaG93Z3JpZD0iZmFsc2UiCiAgICAgaW5rc2NhcGU6d2luZG93LXdpZHRoPSIxOTIwIgogICAgIGlua3NjYXBlOndpbmRvdy1oZWlnaHQ9IjEwMDEiCiAgICAgaW5rc2NhcGU6d2luZG93LXg9Ii05IgogICAgIGlua3NjYXBlOndpbmRvdy15PSItOSIKICAgICBpbmtzY2FwZTp3aW5kb3ctbWF4aW1pemVkPSIxIgogICAgIGZpdC1tYXJnaW4tdG9wPSIwIgogICAgIGZpdC1tYXJnaW4tbGVmdD0iMCIKICAgICBmaXQtbWFyZ2luLXJpZ2h0PSIwIgogICAgIGZpdC1tYXJnaW4tYm90dG9tPSIwIiAvPgogIAogIDxnCiAgICAgaW5rc2NhcGU6bGFiZWw9IkxheWVyIDEiCiAgICAgaW5rc2NhcGU6Z3JvdXBtb2RlPSJsYXllciIKICAgICBpZD0ibGF5ZXIxIgogICAgIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0yNy4xMjAyNjIsLTEyOS41MzIwNSkiPgogICAgPGcKICAgICAgIGlkPSJnNjk3IgogICAgICAgdHJhbnNmb3JtPSJtYXRyaXgoMS4zNTYzMzEsMCwwLDEuMzU2MzMxLDIwLjMzODYwNywxMjIuNzQ5OTEpIj4KICAgICAgPHBhdGgKICAgICAgICAgaWQ9InBhdGg2ODEiCiAgICAgICAgIGQ9Ik0gMjQuNjg3LDguNzA3IEMgMjQuOTM5LDcuMjcxIDIzLjYxNyw1LjI3IDIwLjAxOCw1LjI3IEggMTEuMDc1IEMgOC42MjQsNS4yNyA3LjA4Nyw2Ljk1MyA2LjgxNCw4LjY0OCBMIDUsMTguMTg0IGMgMS41OTMsLTAuMDA0IDEyLjA4OSwwIDEyLjA2NywwIGggMC42ODIgYyAzLjc1OSwtMC4wMjEgNS45MjMsLTAuODY1IDYuMzE4LC0zLjU5MyAwLjI2MiwtMS44MzYgLTEuMzUsLTMuMDIxIC0yLjY2NywtMy4yNzMgMS4zMzIsLTAuMjQzIDIuOTUxLC0wLjY5NiAzLjI4NywtMi42MTEgeiIKICAgICAgICAgaW5rc2NhcGU6Y29ubmVjdG9yLWN1cnZhdHVyZT0iMCIKICAgICAgICAgc3R5bGU9ImZpbGw6I2ZiYzM0ZSIgLz4KICAgICAgPHBhdGgKICAgICAgICAgaWQ9InBhdGg2ODMiCiAgICAgICAgIGQ9Im0gMTYuMjg5LDkuMjY2IGMgLTAuOTEyLDEuMTU1IC00LjIyNyw1LjE2NCAtNC44OTcsNS45MjUgLTEuNDk3LDEuNzAzIC00LjU4NCwxLjQ0OSAtNC42MDUsMS40MDYgMCwtMC4wMDIgMS4xMTMsLTUuMjY1IDEuNDc0LC02Ljc0OSAwLjk4OSwtNC4wMzUgNC40MDEsLTMuMDggNC40MDEsLTMuMDggMCwwIC0wLjkwOSwwLjEzMSAtMS41NTEsMC45NSAtMC42NTEsMC44MyAtMS4zODksNC44NzQgLTEuODA2LDYuNzY0IDEuOTU1LC0yLjI4NSA0LjYzNSwtNS4yMzMgNS4wOTIsLTUuNzg1IDEuOTQ4LC0yLjM1OCA0Ljk5OSwtMi4wMzMgNC45OTksLTIuMDMzIDAsMCAtMS4xODgsMC4xNjYgLTMuMTA3LDIuNjAyIHoiCiAgICAgICAgIGlua3NjYXBlOmNvbm5lY3Rvci1jdXJ2YXR1cmU9IjAiCiAgICAgICAgIHN0eWxlPSJmaWxsOiNmZmZmZmYiIC8+CiAgICAgIDxwYXRoCiAgICAgICAgIGlkPSJwYXRoNjg1IgogICAgICAgICBkPSJNIDM2LjA0MiwxOC4xODQgNDMuMTEyLDUuMjY5IEggNDAuNjQ0IEwgMzUuNDU3LDE1LjM5OCAzNC4xMTUsNS4yNjkgaCAtMi43OTEgbCAyLjM5NCwxMi45MTUgeiBtIDEwLjkzNSwtNS4wNzUgLTAuNzUsNC4wNjMgYyAtMC40NjEsMC4wMzcgLTAuNzM0LDAuMDMzIC0xLjU0OSwwLjAxNyAtMS4yLC0wLjAyNiAtMi4yNDgsLTAuNTIxIC0yLjA1OSwtMS43MzMgMC4yNiwtMS42NzcgMS44OCwtMi4xNiA0LjM1OCwtMi4zNDcgbSAyLjY0NiwtMS4xNzYgYyAwLjQ0OCwtMi4zOTQgLTEuNDA0LC0zLjI5OSAtMy42NTIsLTMuMjk5IC0xLjQ2OCwwIC0yLjI5LDAuMTg3IC0zLjE2LDAuNTQ0IGwgLTAuNzMxLDEuNDI3IGMgMS4wNzIsLTAuNDUgMi4yMjIsLTAuNTgzIDMuMTg3LC0wLjU4MyAxLjMzNSwwIDIuMjI4LDAuMzggMi4wMDQsMS41ODYgbCAtMC4wOTUsMC40OTcgYyAtMy42NCwwLjIwMSAtNi41NzcsMS4wMzMgLTYuOTU4LDMuMzQ4IC0wLjI3NSwxLjY2OCAxLjQ4MiwyLjg1NiA0LjQsMi44NTYgMS41MTUsMCAyLjgyNywtMC4wNjkgMy44MzQsLTAuMTQ2IHogbSA2LjU2OCwxLjIxIDQuNzM0LC00LjI1NCBoIC0yLjYyMiBsIC00LjQ2LDQuMjQ1IDEuNDgxLC03Ljg2NSBIIDUyLjg2MyBMIDUwLjQzLDE4LjE4NCBoIDIuNDc1IGwgMC44OTQsLTQuNzkxIDIuOTUzLDQuNzc2IGggMi44OTcgeiBtIDYuNzYyLDUuMDI2IDEuNzQ2LC05LjI4IGggLTIuMzM4IGwgLTEuNzQzLDkuMjggeiBNIDczLjY1Miw1LjY0NiBDIDczLjk0NSw1LjM1NiA3NC40NTEsNS4yMDkgNzQuNDUxLDUuMjA5IDcxLjU2NCw0LjU1IDY4LjQyNiw1LjQ2NSA2Ny45Myw3Ljc3MSBMIDY3LjcyMyw4Ljg5IGggLTEuNjA0IGwgLTAuMjUyLDEuMzQzIGggMS42MDQgbCAtMS40OTIsNy45MzggaCAyLjQ1OSBsIDEuNDkyLC03LjkzOCBoIDEuODYyIEwgNzIuMDUzLDguODkgSCA3MC4xOCBsIDAuMTM1LC0wLjcwMiBjIDAuMjI2LC0xLjE4OSAwLjYzOCwtMi4zMDUgMi45OCwtMS45MjUgMCwtMC4wMDEgMC4wNzgsLTAuMzU0IDAuMzU3LC0wLjYxNyBtIDcuNTEsMy4wMjEgYyAtMC4yNTIsMS4zMzEgLTEuMjg3LDIuMTE5IC00LjAxMiwyLjA0NCAtMC43ODUsLTAuMDE5IC0wLjk3OCwtMC4wNjMgLTAuOTc4LC0wLjA2MyBsIDAuNzY3LC00LjA1MiBjIDAuNTA0LC0wLjE5MiAwLjk4NSwtMC4yOTkgMS42OTksLTAuMjk5IDEuODUsMCAyLjgxOSwwLjc5MSAyLjUyNCwyLjM3IG0gLTUuMTgyLDMuMjA4IDAuNzU0LC0wLjAyNSBjIDMuMDYzLC0wLjEwNCAzLjk2NywxLjEzNCAzLjYxOSwyLjc3MSAtMC4zMzQsMS41NjUgLTEuNjg3LDIuMjIzIC0zLjUxOSwyLjIyMyAtMC43NjIsMCAtMS4xNiwtMC4wMDIgLTEuODIxLC0wLjAzMyB6IG0gNy44MTcsLTMuMzM0IGMgMC4yNjIsLTEuNDc4IC0xLjE2NCwtMy41MzkgLTQuODc1LC0zLjUzOSAtMS44NTQsMCAtNC4zNjMsMC40MjQgLTQuNjI5LDEuODI2IGwgLTIuMTExLDExLjMzNSBjIDEuMjczLDAuMTQ2IDIuNTIzLDAuMTQ2IDQuNDY1LDAuMTMxIDMuODc1LC0wLjAyIDYuMTA1LC0wLjg5MSA2LjUxMywtMy42OTYgMC4yNzEsLTEuODkgLTEuMzkyLC0zLjEwOSAtMi43NDgsLTMuMzY5IDEuMzY5LC0wLjI1MSAzLjAzOSwtMC43MTcgMy4zODUsLTIuNjg4IG0gNi44NzcsNC41NjggLTAuNzU0LDQuMDYzIGMgLTAuNDU3LDAuMDM3IC0wLjczLDAuMDMzIC0xLjU0OSwwLjAxNyAtMS4yMDEsLTAuMDI2IC0yLjI0NiwtMC41MjEgLTIuMDU1LC0xLjczMyAwLjI1NiwtMS42NzcgMS44ODEsLTIuMTYgNC4zNTgsLTIuMzQ3IG0gMi42NCwtMS4xNzYgYyAwLjQ1MSwtMi4zOTQgLTEuNCwtMy4yOTkgLTMuNjUsLTMuMjk5IC0xLjQ2NywwIC0yLjMwMywwLjE4NCAtMy4xNzYsMC41NDEgbCAtMC43MTcsMS40MzQgYyAxLjA3NCwtMC40NDQgMi4yMjUsLTAuNTg1IDMuMTg4LC0wLjU4NSAxLjMzNCwwIDIuMjMyLDAuMzggMi4wMDQsMS41ODYgbCAtMC4wOTQsMC40OTcgYyAtMy42MzcsMC4yMDEgLTYuNTc2LDEuMDMzIC02Ljk1NywzLjM0OCAtMC4yNzEsMS42NjggMS40ODQsMi44NTYgNC4zOTgsMi44NTYgMS41MTYsMCAyLjgyOCwtMC4wNjkgMy44MzQsLTAuMTQ2IHogbSAxMC43NjYsLTAuMzU2IGMgMC4yODMsLTEuNTAxIC0wLjU4NiwtMi44NDYgLTMuOTk0LC0yLjg0NiAtMS45MjIsMCAtMy4zNCwwLjMwOCAtNC40OTgsMC43MiBsIC0xLjY1LDguNzMyIGggMi40OTggbCAxLjQ1OSwtNy43OTMgYyAwLjUwNiwtMC4xODYgMC45OTQsLTAuMzI4IDEuODQyLC0wLjMyOCAxLjYyNywwIDIuMDMxLDAuNzY4IDEuODkyLDEuNTI2IGwgLTEuMjM3LDYuNTk1IGggMi40MjYgeiBtIDQuMDU1LDEuNTMgLTAuMDQ1LC0wLjAxMiAxLjQ3MSwtNy44MjcgaCAtMi40NjUgbCAtMi40MywxMi44OTcgaCAyLjQ3NyBsIDAuODg1LC00LjcxNyBoIDAuMDM5IGwgMi45Miw0LjczMyBoIDIuODk2IGwgLTMuNDUyLC01LjAyNCA0LjczMywtNC4yNTUgaCAtMi42MjEgeiIKICAgICAgICAgaW5rc2NhcGU6Y29ubmVjdG9yLWN1cnZhdHVyZT0iMCIgLz4KICAgIDwvZz4KICA8L2c+Cjwvc3ZnPgo=","Vakıf Katılım":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjE2LjAgNDguMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHhtbG5zOnY9Imh0dHBzOi8vdmVjdGEuaW8vbmFubyI+PHBhdGggZD0iTTIwLjQ3MSA5LjQwNmMtLjI3LjI3LS4yNy43MSAwIC45OGwyLjg0OCAyLjg0OWEuNjkuNjkgMCAwIDAgLjk3OS0uMDAxbDIuODQ3LTIuODQ3YS42OS42OSAwIDAgMCAuMDAxLS45OGwtMi44NDgtMi44NDljLS4yNy0uMjctLjcwOS0uMjctLjk3OS4wMDFsLTIuODQ4IDIuODQ3em0xLjk4NCA5LjcxM2wtNy44NjgtNy44NjljLS43NDktLjc0Ny0uNzQ5LTEuOTYtLjAwMS0yLjcwOEwyMi40NTUuNjc0Yy43NDgtLjc0OCAxLjk2LS43NDggMi43MDgtLjAwMWw3Ljg2OCA3Ljg2OGMuNzQ3Ljc0OS43NDggMS45NjEgMCAyLjcwOWwtNy44NjggNy44NjhjLS43NDkuNzQ3LTEuOTYxLjc0Ny0yLjcwOCAwaDB6IiBmaWxsPSIjZDEyNTgwIi8+PHBhdGggZD0iTTc2LjYwNiAzMC4wN2MtLjA5Ni0uMzI1LS4zOTEtLjU1OS0uNzQzLS41NTloLTQuMDM0Yy0uMzMzIDAtLjYxNi4yMS0uNzI1LjUwNWwtLjg3NyAyLjk1M2EuNzcuNzcgMCAwIDEtLjU3LjUzMmwtMi45MzUuMDE0YS43Ny43NyAwIDAgMS0uNjg2LS43NjZjMC0uMDgxLjAxMi0uMTU5LjAzNS0uMjMybDUuNTgzLTE3LjM2NWEuNzcuNzcgMCAwIDEgLjczNC0uNTM0aDIuOTA5YS43Ny43NyAwIDAgMSAuNzMxLjUzMmw1LjU3IDE3LjM0OGMuMDI3LjA4OS4wNC4xNjguMDQuMjVhLjc3Ljc3IDAgMCAxLS43NzEuNzcxaC0yLjY4NWEuNzcuNzcgMCAwIDEtLjc0My0uNTY3bC0uODM0LTIuODgzem0tNC4zMDEtNC4wOWgzLjExOGwtMS41MzctNS4zMTYtMS41ODEgNS4zMTZ6bTk1LjAwOC0xMS4zNjFjLjQ2NCAwIC44MjYuMjcxLjgyNi42MnYyLjY4NmMwIC4zNDctLjM2Mi42MTktLjgyNi42MTloLTQuMzNjLS40MTQuMDA0LS43NDguMzQxLS43NDcuNzU3bC0uMDAxIDEzLjM5M2MwIC40NjMtLjI3Mi44MjYtLjYxOC44MjZoLTIuNjg5Yy0uMzQ2IDAtLjYxOC0uMzYzLS42MTgtLjgyNmwtLjAwMi0xMy4zOTNjLS4wMDktLjQyNy0uMzQtLjc1My0uNzQ2LS43NTdoLTQuMzMxYy0uNDYzIDAtLjgyNi0uMjcxLS44MjYtLjYxN3YtMi42ODhjMC0uMzQ4LjM2Mi0uNjE5LjgyNi0uNjE5bDE0LjA4LS4wMDF6bTQ3LjEwNSAwYy4zNDYgMCAuNjE4LjM2My42MTguODI2djE3LjI0OWMwIC40NjMtLjI3MS44MjYtLjYxOC44MjZoLTIuNjg4Yy0uMzQ3IDAtLjYxOC0uMzYzLS42MTgtLjgyNnYtOS44MDFsLTQuMTc0IDYuODM5Yy0uMTg3LjMyNy0uODUzLjMzMi0xLjA3IDBsLTQuMTkxLTYuODYydjkuODIzYzAgLjQ2My0uMjcyLjgyNi0uNjE4LjgyNmgtMi42ODhjLS4zNDYgMC0uNjE5LS4zNjMtLjYxOS0uODI2VjE1LjQ0NGMwLS40NjMuMjczLS44MjYuNjE5LS44MjZsMS45NDUuMDA1Yy4yNzcgMCAuNjczLjIyOS44NTguNjUxbDUuMTY5IDkuMjY0IDUuMTk3LTkuMTM4Yy4xMy0uNDczLjU3NC0uNzc3LjkwMy0uNzc3aDEuOTYybC4wMTQtLjAwNXptLTI2LjQwNSAxNS4zMjljLjQ2MyAwIC44MjYuMjcxLjgyNi42MTh2Mi4zMzNjMCAuMzQ2LS4zNjMuNjE4LS44MjYuNjE4bC0zLjYwNC4wMDRoLTYuODM5Yy0uMzQ4IDAtLjYxOC0uMzYzLS42MTgtLjgyNlYxNS40NDVjMC0uNDYzLjI3LS44MjcuNjE4LS44MjdoMi41NjZjLjM0OCAwIC42MTkuMzYzLjYxOS44Mjd2LjgwOWwuMDAzIDQuNTY3djguMjk2YzAgLjQ2My4yNzMuODI2LjYxOS44MjZoMS41MTRsNS4xMjIuMDA0em0tNTUuNzU5LTUuMzY3bDYuNDYyIDguMDM1Yy4xODguMjIuMjQ3LjQ1OS4xNTcuNjUzLS4wNzEuMTU2LS4yMjYuMjUxLS40MDMuMjUxaC0zLjI3M2MtLjQ4NyAwLS43NjctLjMzMS0xLjA5Mi0uNzEybC0xLjg4OC0yLjMwMS0zLjItMy45MTctMS4yMDggMS41ODd2NC41MTZjMCAuNDYzLS4yNzIuODI2LS42MTkuODI2aC0yLjY4OGMtLjM0NiAwLS42MTgtLjM2My0uNjE4LS44MjZWMTUuNDQ0YzAtLjQ2My4yNzEtLjgyNi42MTgtLjgyNmgyLjY4OGMuMzQ3IDAgLjYxOS4zNjMuNjE5LjgyNnY2LjIyN3MuMDI3LjI0OS4xNDguMjQ5Yy4wNTYgMCAuMjIyLS4wNDIuNTU2LS40MzlsNC4wMS00Ljc3NSAxLjEzMy0xLjM3OGMuMzI0LS4zODEuNjA1LS43MSAxLjA5My0uNzFoMy4yNzJhLjYuNiAwIDAgMSAuNTIxLjMyOGMuMDQ5LjEwNy4wOTkuMzIzLS4xMTguNTc5bC02LjIzOSA3LjMyN2MtLjY3LjcxLS4wMTIgMS42MTkuMDY5IDEuNzI4em02MS44NTItOS45NjJjLjM0OCAwIC42Mi4zNjMuNjIuODI2djE3LjI0OWMwIC40NjMtLjI3Mi44MjYtLjYxOC44MjZoLTIuNjg4Yy0uMzQ2IDAtLjYxOC0uMzYzLS42MTgtLjgyNlYxNS40NDRjMC0uNDYzLjI3MS0uODI2LjYxOC0uODI2aDIuNjg2em0tMjAuNjQ4IDBjLjM0NyAwIC42MTkuMzYzLjYxOS44MjZ2MTcuMjQ5YzAgLjQ2My0uMjcyLjgyNi0uNjE5LjgyNmgtMi42ODdjLS4zNDcgMC0uNjE5LS4zNjMtLjYxOS0uODI2VjE1LjQ0NGMwLS40NjMuMjcyLS44MjYuNjE5LS44MjZoMi42ODd6bS02Mi40MjEgMTEuMzE0bC0uNDA2LjAwM2MtLjM0NiAwLS42MTguMzY0LS42MTguODI2di41NTVzLS4wMDQgMC0uMDA0IDQuNTY5di44MDljMCAuNDYzLS4yNzIuODI3LS42MTkuODI3aC0yLjU2N2MtLjM0NyAwLS42MTktLjM2NC0uNjE5LS44MjdWMTUuNDQ1YzAtLjQ2My4yNzItLjgyNy42MTktLjgyN2wxMC40NDMuMDA1Yy40NjUgMCAuODI3LjI3Mi44MjcuNjE4djIuMzMyYzAgLjM0Ni0uMzYzLjYxNy0uODI3LjYxN2wtNi42MzUuMDA1Yy0uMzQ2IDAtLjYxOC4zNjMtLjYxOC44MjZ2Mi42NzljMCAuMzExLjI5LjU1OS42ODQuNjA3bDUuMTg4LjAwMmMuNDYzIDAgLjgyOC4yNzIuODI4LjYxOHYyLjM4NmMwIC4zNDctLjM2NC42MTktLjgyOC42MTloLTQuODQ4ek05MS4zNiAyNC41OGw2LjQ2MiA4LjAzNWMuMTg3LjIyLjI0Ni40NTkuMTU3LjY1My0uMDcuMTU2LS4yMjUuMjUxLS40MDMuMjUxaC0zLjI3MmMtLjQ4NyAwLS43NjktLjMzMS0xLjA5My0uNzEybC0xLjg4OS0yLjMwMS0zLjE5OC0zLjkxNy0xLjIwOSAxLjU4N3Y0LjUxNmMwIC40NjMtLjI3MS44MjYtLjYxOS44MjZoLTIuNjg3Yy0uMzQ4IDAtLjYxOC0uMzYzLS42MTgtLjgyNlYxNS40NDRjMC0uNDYzLjI3LS44MjYuNjE4LS44MjZoMi42ODdjLjM0OCAwIC42MTkuMzYzLjYxOS44MjZ2Ni4yMjdzLjAyNi4yNDkuMTQ3LjI0OWMuMDU3IDAgLjIyMi0uMDQyLjU1OC0uNDM5bDQuMDEtNC43NzUgMS4xMzEtMS4zNzhjLjMyNi0uMzgxLjYwNy0uNzEgMS4wOTMtLjcxaDMuMjcxYS42LjYgMCAwIDEgLjUyMi4zMjhjLjA1LjEwNy4xLjMyMy0uMTE5LjU3OWwtNi4yMzcgNy4zMjdjLS42NzEuNzEtLjAxMiAxLjYxOS4wNjggMS43Mjh6bTExLjM1LTkuOTYyYy4zNDcgMCAuNjE4LjM2My42MTguODI2djE3LjI0OWMwIC40NjMtLjI3MS44MjYtLjYxOC44MjZoLTIuNjg4Yy0uMzQ3IDAtLjYxOC0uMzYzLS42MTgtLjgyNlYxNS40NDRjMC0uNDYzLjI3MS0uODI2LjYxOC0uODI2aDIuNjg3ek01OC4xNzQgMzIuOTgxbC01LjU3LTE3LjI1MmMtLjAyNC0uMDc5LS4wMzctLjE1Ny0uMDM3LS4yMzlhLjc3Ljc3IDAgMCAxIC43Ny0uNzcxbDIuNjU4LS4wMDNjLjM4LjAwMy42NzUuMjM3Ljc2OS41NTZsMy41NSAxMi4xODJMNjMuOTcgMTUuMjdjLjA5NS0uMzE5LjM5MS0uNTUxLjczOS0uNTUxaDIuNjc5YS43Ny43NyAwIDAgMSAuNzcuNzcxLjc1Ljc1IDAgMCAxLS4wMzcuMjM3bC01LjU3NyAxNy4yNjZhLjc3Ljc3IDAgMCAxLS43MzEuNTI3aC0yLjkwNWEuNzcuNzcgMCAwIDEtLjczNC0uNTM5em04Ny4xMjUtNy4wMDFoMy4xMTdsLTEuNTM3LTUuMzE2LTEuNTggNS4zMTZ6bTQuMyA0LjA5Yy0uMDk3LS4zMjUtLjM5Mi0uNTU5LS43NDItLjU1OWgtNC4wMzVhLjc3Ljc3IDAgMCAwLS43MjQuNTA1bC0uODc3IDIuOTUzYS43Ny43NyAwIDAgMS0uNTcxLjUzMmwtMi45MzMuMDE0YS43Ny43NyAwIDAgMS0uNjg3LS43NjZjMC0uMDgxLjAxNC0uMTU5LjAzNy0uMjMybDUuNTgyLTE3LjM2NWEuNzcuNzcgMCAwIDEgLjczNC0uNTM0aDIuOTA3YS43Ny43NyAwIDAgMSAuNzMzLjUzMmw1LjU3IDE3LjM0OGMuMDI3LjA4OS4wNC4xNjguMDQuMjVhLjc3Ljc3IDAgMCAxLS43NzEuNzcxaC0yLjY4N2EuNzcuNzcgMCAwIDEtLjc0My0uNTY3bC0uODMzLTIuODgzek0yNS4xNjYgNDcuMTcyYy0uNzQ4Ljc0OC0xLjk2MS43NDgtMi43MDkgMEwuNTYgMjUuMjc1YTEuOTIgMS45MiAwIDAgMSAwLTIuNzA5bDcuODY5LTcuODY3Yy43NDctLjc0OCAxLjk2MS0uNzQ4IDIuNzA3IDBsNy44NjkgNy44NjljLjc0Ny43NDcuNzQ3IDEuOTU5IDAgMi43MDhsLTQuNzY1IDQuNzY0Yy0uNDQuNzIxLS4zNTQgMS42NzIuMjcxIDIuMjk2bDguMDI5IDguMDI4Yy43MDIuNzA0IDEuODQxLjcwNCAyLjU0NCAwbDguMTA0LTguMTA1Yy41NjYtLjU5Ny42NDUtMS40ODIuMjM5LTIuMTYzbC00LjgxNS00LjgxNWMtLjc0OC0uNzQ4LS43NDgtMS45NjEgMC0yLjcwOWw3Ljg2Ni03Ljg2OGExLjkyIDEuOTIgMCAwIDEgMi43MSAwbDcuODY4IDcuODY5Yy43NDguNzQ5Ljc0OCAxLjk2MSAwIDIuNzA5TDI1LjE2NiA0Ny4xNzJ6bTkuMzMtMjMuNzM3Yy0uMjcuMjctLjI3LjcwOSAwIC45ODFsMi44NDkgMi44NDdjLjI3MS4yNzEuNzEuMjcxLjk4LjAwMWwyLjg0OS0yLjg0OGMuMjctLjI3MS4yNy0uNzExIDAtLjk4MWwtMi44NDktMi44NDhjLS4yNzEtLjI3MS0uNzEtLjI3MS0uOTggMGwtMi44NDggMi44NDh6bS0yMS4zNzUuOTc1Yy4yNzEtLjI3LjI3MS0uNzA5IDAtLjk4MWwtMi44NDgtMi44NDhjLS4yNy0uMjcxLS43MTEtLjI3MS0uOTgtLjAwMWwtMi44NDggMi44NDljLS4yNy4yNy0uMjcuNzA5IDAgLjk4MWwyLjg0OCAyLjg0OGMuMjcuMjcuNzEuMjcuOTggMGwyLjg0OC0yLjg0OHptMTAuMjA5IDMuNDI1Yy4yNy0uMjcuNzA5LS4yNy45NzkgMGwyLjg0OSAyLjg0OGMuMjcuMjcuMjcuNzEtLjAwMi45ODFsLTIuODQ4IDIuODQ4Yy0uMjcxLjI3LS43MDguMjctLjk3OSAwbC0yLjg0OC0yLjg0N2MtLjI3MS0uMjcxLS4yNzEtLjcwOSAwLS45ODFsMi44NDgtMi44NDh6IiBmaWxsPSIjMjU0NzdiIi8+PC9zdmc+","İş Bankası":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMTU3LjQwMjY2IDQ5LjQxODI1OSIKICAgeG1sbnM6ZGM9Imh0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvIgogICB4bWxuczpjYz0iaHR0cDovL2NyZWF0aXZlY29tbW9ucy5vcmcvbnMjIgogICB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiCiAgIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sbnM6c29kaXBvZGk9Imh0dHA6Ly9zb2RpcG9kaS5zb3VyY2Vmb3JnZS5uZXQvRFREL3NvZGlwb2RpLTAuZHRkIgogICB4bWxuczppbmtzY2FwZT0iaHR0cDovL3d3dy5pbmtzY2FwZS5vcmcvbmFtZXNwYWNlcy9pbmtzY2FwZSIKICAKICAKICAKICAgdmVyc2lvbj0iMS4xIgogICBpZD0ic3ZnOCIKICAgc29kaXBvZGk6ZG9jbmFtZT0iVMO8cmtpeWVfxLDFn19CYW5rYXPEsV9sb2dvLnN2ZyIKICAgaW5rc2NhcGU6dmVyc2lvbj0iMC45Mi4zICgyNDA1NTQ2LCAyMDE4LTAzLTExKSI+CiAgPGRlZnMKICAgICBpZD0iZGVmczIiIC8+CiAgPHNvZGlwb2RpOm5hbWVkdmlldwogICAgIGlkPSJiYXNlIgogICAgIHBhZ2Vjb2xvcj0iIzAwZmZmZiIKICAgICBib3JkZXJjb2xvcj0iIzY2NjY2NiIKICAgICBib3JkZXJvcGFjaXR5PSIxLjAiCiAgICAgaW5rc2NhcGU6cGFnZW9wYWNpdHk9IjAiCiAgICAgaW5rc2NhcGU6cGFnZXNoYWRvdz0iMiIKICAgICBpbmtzY2FwZTp6b29tPSIwLjk4OTk0OTQ5IgogICAgIGlua3NjYXBlOmN4PSIxMjMuNDkyMjIiCiAgICAgaW5rc2NhcGU6Y3k9Ii0xLjc5NzYzNzUiCiAgICAgaW5rc2NhcGU6ZG9jdW1lbnQtdW5pdHM9Im1tIgogICAgIGlua3NjYXBlOmN1cnJlbnQtbGF5ZXI9ImxheWVyMSIKICAgICBzaG93Z3JpZD0iZmFsc2UiCiAgICAgaW5rc2NhcGU6d2luZG93LXdpZHRoPSIxOTIwIgogICAgIGlua3NjYXBlOndpbmRvdy1oZWlnaHQ9IjEwMDEiCiAgICAgaW5rc2NhcGU6d2luZG93LXg9Ii05IgogICAgIGlua3NjYXBlOndpbmRvdy15PSItOSIKICAgICBpbmtzY2FwZTp3aW5kb3ctbWF4aW1pemVkPSIxIgogICAgIGZpdC1tYXJnaW4tdG9wPSIwIgogICAgIGZpdC1tYXJnaW4tbGVmdD0iMCIKICAgICBmaXQtbWFyZ2luLXJpZ2h0PSIwIgogICAgIGZpdC1tYXJnaW4tYm90dG9tPSIwIiAvPgogIAogIDxnCiAgICAgaW5rc2NhcGU6bGFiZWw9IkxheWVyIDEiCiAgICAgaW5rc2NhcGU6Z3JvdXBtb2RlPSJsYXllciIKICAgICBpZD0ibGF5ZXIxIgogICAgIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0xMi43MzQ5OTMsLTg0LjE5OSkiPgogICAgPHBhdGgKICAgICAgIGlkPSJwYXRoNjcxIgogICAgICAgZD0ibSAxMTIuOTUwMjMsMTExLjE1Mjc1IGMgMCwwLjc2MTU2IC0wLjUwNjEsMS4yNTU1MiAtMS41ODIzOCwxLjI1NTUyIGggLTIuOTQ2ODYgdiAtMi40OTUyNiBoIDIuOTQ2ODYgYyAxLjA3NjI4LDguMmUtNCAxLjU4MjM4LDAuNDE2NCAxLjU4MjM4LDEuMjM5NzQgbSAtMC4zNDczMSwtMy44NTQ4NCBjIDAsMC41Mzc1MiAtMC4zMzMxMywwLjkwOTIyIC0xLjI1MDYzLDAuOTA5MjIgaCAtMi45Mjk4OCB2IC0xLjgzMTc3IGggMi44MTYwOCBjIDAuOTY5NzYsMCAxLjM2NDQzLDAuMzE3MTEgMS4zNjQ0MywwLjkyMjU1IG0gMi42Mjk2NSwzLjgyOTQ0IGMgMCwtMS4wNTkzNSAtMC42NjQ2OCwtMS43NjI4IC0xLjU1MzMxLC0yLjEwNjY0IDAuNzMxMjYsLTAuMzg0ODIgMS4xNzMxNSwtMS4wNDg0NiAxLjE3MzE1LC0xLjg3NTM3IDAsLTEuNjUxMzggLTEuMzYyMDUsLTIuNTQ4NTIgLTMuNTE1ODYsLTIuNTQ4NTIgaCAtNS4wODczNSB2IDkuNjQ0NDEgaCA1LjAzODk0IGMgMi4zNzY1NiwwIDMuOTQ0NDMsLTEuMDg4NDIgMy45NDQ0MywtMy4xMTM4OCBtIDYuOTA5NDYsLTAuODY1NjYgaCAtMi41Mzc2MyBsIDAuNzE0MjksLTEuNzUxODcgYyAwLjIyMjg0LC0wLjU2Mjk3IDAuNDQyMDMsLTEuMTQxNzIgMC41NTMzMiwtMS41MDEyOSAwLjExMzk0LDAuMzU5NjYgMC4zMzMxMiwwLjkzODMyIDAuNTU1NjgsMS41MDEyOSB6IG0gNC4wNzE1NiwzLjk3OTU0IC00LjIxNTY1LC05LjY0NDQxIGggLTIuMTUzODEgbCAtNC4yNDQ3MSw5LjY0NDQxIGggMi4zNzQxOSBsIDAuODcyODksLTIuMTQ4OTcgaCA0LjA1NTg2IGwgMC44NzA0NywyLjE0ODk3IHogbSA5LjkzNDk4LDAgdiAtOS42NDQ0MSBoIC0yLjE4NzcyIHYgNC4wODAwNyBjIDAsMC41MzYzNCAwLjAzMiwxLjc0ODI1IDAuMDMyLDIuMTA3ODIgLTAuMTQ0MTQsLTAuMjQ4MDEgLTAuNTEwOTQsLTAuNzMxMjcgLTAuNzc4NDksLTEuMDg5NjQgbCAtMy45Mjk3LC01LjA5ODI1IGggLTIuMTIxMTUgdiA5LjY0NDQxIGggMi4xODUzIHYgLTQuMjQyMjggYyAwLC0wLjUzNzUzIC0wLjAzMiwtMS43NTA2NCAtMC4wMzIsLTIuMTA5MDIgMC4xNDE4NSwwLjI0ODAyIDAuNTA2MDgsMC43MzEyNyAwLjc3NjA3LDEuMDg4NDIgbCA0LjA3MTU1LDUuMjYxNjkgaCAxLjk4MTg1IHogbSAzMC4wNjE2MywtMi45MjAxOCBjIDAsLTIuMDkzMzIgLTEuOTQ4MDMsLTIuNjE3NTMgLTMuNzA4MzcsLTIuOTc1OTEgLTEuNzU2NzIsLTAuMzU5NjYgLTIuMjMyNTIsLTAuNTUyMDggLTIuMjMyNTIsLTEuMTU4NjEgMCwtMC40MjYwMSAwLjM5NDksLTAuODY2ODUgMS41ODQ3NiwtMC44NjY4NSAxLjAxNDYxLDAgMS44MDM5NCwwLjM1ODI5IDIuNTE4MjgsMC45OTAzMSBsIDEuNTk4MTIsLTEuMzQ3NSBjIC0xLjA0NDg1LC0wLjk1MTYgLTIuMzEyNDYsLTEuNTE4MTkgLTQuMDM4ODgsLTEuNTE4MTkgLTIuMTg3NzIsMCAtMy45NjAxOCwxLjA3NTEgLTMuOTYwMTgsMi44MjY5OCAwLDEuODk5NTcgMS40MjYyLDIuNDY0OTYgMy40Njg2NCwyLjg3NzggMi4wOTMyNywwLjQxNDExIDIuNDczNDMsMC42ODc3MSAyLjQ3MzQzLDEuMzA3NTYgMCwwLjcyODg0IC0wLjYxNzQ2LDEuMDQ3MjcgLTEuOTM0NjcsMS4wNDcyNyAtMS4wNjE3OSwwIC0yLjA1OTQyLC0wLjMxOTg2IC0yLjgzNTQ4LC0xLjEwMTczIGwgLTEuNjAwNTQsMS4yMzg1NSBjIDAuODQxNDUsMS4wNzM4NiAyLjQ1NjUsMS43NDk0NSA0LjMxMTI4LDEuNzQ5NDUgMy4wMjQzMywwLjAwMiA0LjM1NjEzLC0xLjIzNzM3IDQuMzU2MTMsLTMuMDY5MTMgbSAzLjkyNzQ2LC02LjcyMjk5IGggLTIuMjE3OTYgdiA5LjY0MzE3IGggMi4yMTc5NiB6IG0gLTE3LjMxNDE0LDMuOTExNzYgYyAtMC4yMjI4NSwtMC41NjI5NyAtMC40NDQzMywtMS4xNDE3MiAtMC41NTU3NSwtMS41MDEyOSAtMC4xMTExOSwwLjM1OTY2IC0wLjMzMzEyLDAuOTM4MzIgLTAuNTUzMjYsMS41MDEyOSBsIC0wLjcxNDI5LDEuNzUxODcgaCAyLjUzNTE2IHogbSAtNC44NzU1LDUuNzMxNDEgaCAtMC45NTUyNSAtMS43MDcwNyBsIC0zLjAwOTc4LC00LjY1NTEyIC0xLjc3MzY5LDEuODE3MjYgdiAyLjgzNzg2IGggLTIuMjE3OTcgdiAtOS42NDQ0MSBoIDIuMjE3OTcgdiAyLjc0MjIyIGMgMCwwLjM1ODI5IC0wLjAxODMsMS4yMjY0NyAtMC4wMzIsMS41MzE1NSAwLjE1ODc5LC0wLjIyMjg1IDAuNTcwMjQsLTAuNjYyMjIgMC44NzA1MiwtMC45Nzk0NyBsIDMuMTA2NjQsLTMuMjk0MyBoIDIuNjc1NjQgbCAtMy4yNDcwNywzLjMzNDMgMy41MDQ5Niw1LjQzMTE4IDMuODU5NzEsLTguNzY1NDggaCAyLjE1MzggbCA0LjIxMzIzLDkuNjQ0NDEgaCAtMi40NDA3NiBsIC0wLjg3MzEyLC0yLjE0ODk3IGggLTQuMDU1ODIgbCAtMC44NzA1MSwyLjE0ODk3IHogTSA1NS4xNzcxNzQsMTAyLjc1MDUxIGMgMCwtMC42ODQwNSAwLjU1NTY4NiwtMS4yMzk3NSAxLjI0MjE2MywtMS4yMzk3NSAwLjY4NDA0MSwwIDEuMjM5NzM1LDAuNTU1NyAxLjIzOTczNSwxLjIzOTc1IDAsMC42ODQwNCAtMC41NTU2OTQsMS4yMzk3OCAtMS4yMzk3MzUsMS4yMzk3OCAtMC42ODY0NzcsOC4yZS00IC0xLjI0MjE2MywtMC41NTQ1IC0xLjI0MjE2MywtMS4yMzk3OCBtIC0yMy40NDg3NzgsNy4yMzM5MyB2IC01LjM4NzYyIGggLTIuMjE5MjA5IHYgNS40MTU0NCBjIDAsMS41NDEyNCAtMC44NzE3MDMsMi40OTI4NCAtMi4yNzk3MzksMi40OTI4NCAtMS40MDkyNzQsMCAtMi4yNjY0MjMsLTAuOTc3MDQgLTIuMjY2NDIzLC0yLjUyMDY2IHYgLTUuMzg3NjIgaCAtMi4yMTU1OTEgdiA1LjQxNTQ0IGMgMCwyLjgwODg1IDEuODA1MTM1LDQuMzc5MTEgNC40ODMyMDQsNC4zNzkxMSAyLjgxNzMxLDAuMDAyIDQuNDk3NzU4LC0xLjYxMTQ1IDQuNDk3NzU4LC00LjQwNjkzIG0gLTcuNDIwMzYxLC03LjI1MDg3IGMgMCwtMC42ODUyMyAwLjU1NTY5NSwtMS4yNDIxNiAxLjI0MDk3NCwtMS4yNDIxNiAwLjY4MjgxLDAgMS4yMzk3NDMsMC41NTY5MyAxLjIzOTc0MywxLjI0MjE2IDAsMC42ODI4MSAtMC41NTY5MzMsMS4yMzg1NiAtMS4yMzk3NDMsMS4yMzg1NiAtMC42ODUyNzksOC4xZS00IC0xLjI0MDk3NCwtMC41NTQ1MSAtMS4yNDA5NzQsLTEuMjM4NTYgbSAzLjQxMjk1MSwwIGMgMCwtMC42ODUyMyAwLjU1MzI3NCwtMS4yNDIxNiAxLjIzOTc0MywtMS4yNDIxNiAwLjY4NDA0MSwwIDEuMjM4NTQ2LDAuNTU2OTMgMS4yMzg1NDYsMS4yNDIxNiAwLDAuNjgyODEgLTAuNTU0NTA1LDEuMjM4NTYgLTEuMjM4NTQ2LDEuMjM4NTYgLTAuNjg2NDY5LDguMWUtNCAtMS4yMzk3NDMsLTAuNTU0NTEgLTEuMjM5NzQzLC0xLjIzODU2IG0gNTAuMTU5MTQ3LDExLjUwNzY2IHYgLTEuODg3NDYgaCAtNS43MTkzMjggdiAtMi4zMjY5NiBoIDMuMTg2NTg4IHYgLTEuODc0MTggaCAtMy4xODY1ODggdiAtMS42NjgzMSBoIDUuNDgzMjUzIHYgLTEuODg3NSBoIC03LjY5ODc5NSB2IDkuNjQzMjIgaCA3LjkzNDg3IHogbSAtOC43NTkzOTEsLTkuNjQzMTcgaCAtMi41MTgyMzQgbCAtMS41NjkwNjgsMi4yODgyIGMgLTAuNDExODI0LDAuNjA1MzQgLTAuOTk2MzkxLDEuNTI3ODggLTEuMjAzNDA3LDEuODg2MjYgLTAuMjA1OTA4LC0wLjM1ODI4IC0wLjgwNjM1NywtMS4zMDg3NCAtMS4yMDQ2ODYsLTEuODg2MjYgbCAtMS41Njc4MjksLTIuMjg4MiBoIC0yLjU0OTcxNSBsIDQuMTk4Njc1LDUuODY5NDYgdiAzLjc3MzcxIGggMi4yMTgwMSB2IC0zLjgxNjA5IHogbSAtMTUuMDc1NTksOS42NDMxNyAtNC4wNzAzNjksLTYuMzEwMTEgMy4yNDcxMTksLTMuMzMzMDYgaCAtMi42NzgwNjkgbCAtMy4xMDQyMTksMy4yOTE4NyBjIC0wLjMwMDE3NSwwLjMxODQ4IC0wLjcxMzEsMC43NTkwOSAtMC44NzE3MDMsMC45ODA2NiAwLjAxMzc3LC0wLjMwNTIyIDAuMDMyMDMsLTEuMTczMTYgMC4wMzIwMywtMS41MzAzMSB2IC0yLjc0MjIyIGggLTIuMjE5MDIyIHYgOS42NDMxNyBoIDIuMjE5MjA5IHYgLTIuODM3ODYgbCAxLjc3NDg3OCwtMS44MTcyNiAzLjAwODU5MSw0LjY1NTEyIHogbSAtMTMuNjM5Njg2LC02LjU0NDk5IGMgMCwwLjg0MDIxIC0wLjU1NDUwNSwxLjI1NDI5IC0xLjU4MzYyMiwxLjI1NDI5IGggLTIuOTAwODIgdiAtMi40ODA3NiBoIDIuOTAwODIgYyAwLjk4MTg5NCwwIDEuNTgzNjIyLDAuMzU4MjkgMS41ODM2MjIsMS4yMjY0NyBtIDIuMjgwOTI5LDYuNTQ0OTkgLTIuMTIyMzM0LC0zLjc0ODMyIGMgMS40MDkyMjYsLTAuNDc5NDEgMi4xMjIzMzQsLTEuMzg5ODcgMi4xMjIzMzQsLTIuODM2NjMgMCwtMi4wNTIxMyAtMS43Mjc2NjMsLTMuMDU4MjIgLTMuODE3MzI3LC0zLjA1ODIyIGggLTUuMTY0ODE2IHYgOS42NDMxNyBoIDIuMjE4MDEgdiAtMy40NzEwNyBoIDIuMjMzNzA2IGwgMS45ODA3MTIsMy40NzEwNyB6IG0gLTIxLjM2Mjc0LC03Ljc0MTE3IHYgLTEuOTAyIGggLTguNTg4NjYyIHYgMS45MDIgaCAzLjE4NTMwMSB2IDcuNzQxMTcgaCAyLjIxODAxMSB2IC03Ljc0MTE3IHogbSAzNi4yMDM0NTMsLTEuOTAyIGggLTIuMjE3OTcgdiA5LjY0MzE3IGggMi4yMTc5NyB6IG0gMjguNDc0Mzk4LDIwLjU5ODc5IGMgMC4yOTU1OTYsMC4wNjkxIDEuNzc2MDc2LDAuNTc5OSAxLjc3NjA3NiwwLjU3OTkgMS4wOTA4MzcsMC40NTg4NiAxLjk5ODg2OSwwLjc4Njk2IDMuMDExMDExLDAuOTY5OCAtMC44NzA0NzIsMC40MzI0MyAtMS40NzEwMDMsMS4zMzE3NyAtMS40NzEwMDMsMi4zNzE3MiAwLDEuMTE4NzEgMC42OTQ5MzYsMS45ODkxOCAxLjY3MzIwNCwyLjMzNjY3IDAuMzg3NTgxLDAuMTg4OTggMC40MzQ3MDYsMC4zMjgwOCAwLjU0NTk5NywwLjY3NDM0IDAuMDk0MjYsMC4yOTU2IC0wLjIxNDE1NSwxLjQ4Nzk4IC0wLjIxNDE1NSwxLjQ4Nzk4IGggMC42ODUyODcgYyAwLDAgMC40NDQzMTUsLTAuNTQ4NDYgMS4wNjY2MjcsLTEuNDA5MjggMC4yNzIyNjUsLTAuMzc0MyAwLjY5MDA4NywtMS4xMzA3OCAwLjkzODI4LC0xLjQ2NjE0IDAuMzMzMTMsLTAuNDg5MTIgMC42MDI5MTgsLTAuOTU1MjYgMC42MDI5MTgsLTEuNjIyMzMgMCwtMC45MTUzMSAtMC40NjYwOTcsLTEuNzIxNjMgLTEuMTY4MzA5LC0yLjE5ODYxIDAuMTYxMDcyLC0wLjAwNSAwLjE5ODU5LC0wLjAxMzggMC4xOTg1OSwtMC4wMTM4IDEuNTMwMzExLC0wLjA4OTcgMi45NDkyNDIsLTAuNjc0MzkgMi45NDkyNDIsLTAuNjc0MzkgNC44NjIxNjksLTEuNjUwMTQgNS45NzExNzksLTUuOTQyMDggNS45NzExNzksLTUuOTQyMDggMC4xOTEyNywtMC43MjY0MiAwLjI5Nzg5LC0xLjQ5MTU5IDAuMjk3ODksLTIuMjc5NzQgMCwtMi42MDc4OCAtMS4zODE0MSwtNC45NTY2MiAtMy4xODI5MjUsLTYuNTc0MDkgMCwwIC0wLjU1NTY5NCwtMC41MzYzNCAtMS4wMTQ1NjIsLTAuODcyOSAtMC45NDU1NTgsLTAuNzM2MTIgLTMuOTc3MTYxLC0yLjM1MjQgLTMuOTc3MTYxLC0yLjM1MjQgMCwwIC01LjA5MjIwMSwtMi43NjY0MyAtNi4zNzU1LC0zLjU2Nzk0IC0xLjI4MjE1OSwtMC44MDE2OSAtMS44ODc0OTcsLTEuNDMyNDcgLTEuODg3NDk3LC0xLjQzMjQ3IC0wLjk4MzA3NSwtMC44NDAyMiAtMS42MTUxMDEsLTEuOTgzMDkgLTEuNjE1MTAxLC0zLjQzMzUwMyAwLC0yLjI1NDM0NiAyLjAzNTIxMywtMy44Mjk0NDMgNC40MDY5NywtNC4yMjc3NzIgMCwwIDAuMTYyNDQyLC0wLjAxODM0IDAuMzkzNTIyLC0wLjAzMjAzIHYgOC42MzQ3MDUgbCA0LjY1MzkzMywyLjU2Nzg4IFYgOTMuMzY4ODU1IGMgMC4wMzY1OSwtMC4zNDUwMTkgLTAuMTIzNTQ3LC0xLjUyMzA3NSAxLjEzMDc4MywtMS44NTk2MjcgbCAwLjY4MjgxLC0wLjE3OTM3NSB2IC0wLjY2MjI2NyBoIC04LjI3OTkzIHYgMC42NjIyNjcgbCAwLjY1MTMzMSwwLjE3MjA1NyBjIDEuMjg5Mzg3LDAuMzI2NzE3IDEuMTIzNTU1LDEuNTE5NDA4IDEuMTYxMDczLDEuODY4MDk0IHYgMC44OTEwNTcgYyAtMC4xOTI2NDIsMC4wMTM2OSAtMC4zOTcxODEsMC4wMjc0NiAtMC41Nzg3MDcsMC4wNjE3NyAtNC4xNjYwMDUsMC41ODg0MTMgLTcuMjAyNDQ3LDMuODc5MDU0IC03LjIwMjQ0Nyw3Ljg1NjIwOSAwLDIuOTYxMzYgMS40MDY4NDYsNC44MTQ5NSAzLjY1MDI1NSw2LjQ5OSAxLjE2NDY5MSwwLjg3NTM2IDEuOTU2NTAyLDEuMjUzMSAzLjM2MDg3OSwyLjAyMzA5IGwgMC43NzEyMSwwLjQyODc2IHYgOC40Mzk3NiBjIC0wLjAzNjU5LDAuMzUwMDYgMC4xMjQ5MjMsMS41MjU1IC0xLjEyOTU0NSwxLjg2MDg3IGwgLTAuNjg0MDQ5LDAuMTgzOTQgdiAwLjY1OTg0IGggOC4yNzk5MyB2IC0wLjY1OTg0IGwgLTAuNjUyNTYxLC0wLjE3Mjk2IGMgLTEuMjg4MTk3LC0wLjMyODA5IC0xLjEyMzUxNCwtMS41MjA2NSAtMS4xNTg2NTMsLTEuODcyOTUgbCAtMC4wMDI0LC01Ljg0MjgyIDAuOTA1NTYyLDAuNTA4NDcgYyAwLDAgMi43MjY1MjIsMS4zMjY5NSAzLjc3NjE4MywzLjcyODk2IDEuMDU0NTA3LDIuNDAyIDAuMzY2OTg4LDUuODQ3NjcgLTMuODMzMDYzLDcuMzU4NjMgMCwwIC00Ljk5Nzc1NCwxLjU1MzMxIC05LjUyODE4MSwtMi42OTEzOSAwLDAgLTEuNTYzMDIxLC0xLjYzOTMgLTIuMzM0MjM3LC0zLjg0MDM0IC0wLjEyMTI1NiwtMC4zNDI3MyAtMC4yNjAzNjcsLTAuODk1OTEgLTAuMjYwMzY3LC0wLjg5NTkxIGggLTAuNjU0OTkgdiA4LjM2MTA2IGggMC41NTU3NDMgYyAwLDAgMC4zMzQwMzUsLTAuNDg2NjkgMC42MjIyNzIsLTAuNzIxNTcgMC4wNzY0NCwtMC4wNjQxIDAuMTMzMTU0LC0wLjEwODkgMC4yMDM2MjYsLTAuMTUxNDUgMC4zNjU2MDksLTAuMjIyODUgMC44OTEwNTUsLTAuNTEwOSAyLjE4NjUyMSwtMC4yMTU1MyB6IE0gMTAwLjEyNzkzLDk1LjA5NzY5OSB2IC0wLjM4NjIwNCBoIC0wLjYwMDUzOCBsIC0wLjMxNzEwOSwwLjQ4MTg0IGMgLTAuMjg4Mjc4LDAuMzY3ODk0IC0wLjU0ODQxOCwwLjQ5ODgxNSAtMS4xMDQxNjEsMC41NTgxNjQgLTAuNjQyODU2LDAuMDcyNzcgLTEuNDY4NTI1LC0wLjI3NzMwMSAtMS40Njg1MjUsLTAuMjc3MzAxIGwgLTEuMjE4MDAyLC0wLjQ4NjY4OSB2IDEuMjMwMDM4IGMgMC41Mjc4NjYsMC4yOTY1MTYgMC43NjM5ODIsMC41MzYzNCAxLjAyMTgzMSwwLjcyNTIzMyAwLjMxOTg1NiwwLjIzNzQ4NCAwLjgyMzI5MSwwLjcyODgzNCAxLjQxNDEyNCwxLjUyMzAyNSAwLjU5MDc5MiwwLjc5NTQyIDEuMDI0MjE5LDEuODA1MTc1IDEuMTY1ODg5LDIuMjM0OTQ1IDAuMTA0MzIzLDAuMzEyNTMgMC4yNDM0MzQsMC45NzM0MiAwLjMwOTc4MywxLjM1NjAxIGwgMC4wODIzNiwwLjUxMzMyIGggMC43MTQyOTggeiBNIDg5LjIzNzY5LDg2LjkwMDA4MiBjIDAsMS40OTAzNjUgMS4yMDk0OTQsMi43MDEwNCAyLjY5OTg1MSwyLjcwMTA0IDEuNDkyNzg1LDAgMi43MDM1MSwtMS4yMTA2NzUgMi43MDM1MSwtMi43MDEwNCAwLC0xLjQ5MTU4NyAtMS4yMTA3MjUsLTIuNzAxMDgyIC0yLjcwMzUxLC0yLjcwMTA4MiAtMS40OTAzNTcsMCAtMi42OTk4NTEsMS4yMDk0OTUgLTIuNjk5ODUxLDIuNzAxMDgyIgogICAgICAgaW5rc2NhcGU6Y29ubmVjdG9yLWN1cnZhdHVyZT0iMCIKICAgICAgIHN0eWxlPSJmaWxsOiMwMDU1OWY7c3Ryb2tlLXdpZHRoOjEuMjEwNjk2OTQiIC8+CiAgPC9nPgo8L3N2Zz4K","Akbank":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjUwIDI4IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIj4KPHBhdGggZD0iTTE1Ljc3NzUgMC4xOTk5NTFMMCAyNy40SDkuNzkzMDFMMTIuMDg2NCAyMy4zNTk1SDMwLjY2MjNMMzIuOTU1NyAyNy40SDQyLjk0MjVMMjcuMTYxOSAwLjE5OTk1MUgxNS43Nzc1Wk04MC43NDg3IDAuMTk5OTUxSDY5LjIwODZMNTkuMDY2MiA5Ljc5OTJINTQuNDQxM1YwLjE5OTk1MUg0NS41ODIxVjI3LjRINTQuNDQxM1YxNy41Njg4SDYwLjE5MDdMNzEuMTExMyAyNy40SDgzLjE5NzdMNjYuODc3MSAxMi44MjY0TDgwLjc0ODcgMC4xOTk5NTFaTTExNy40NzIgMTMuMTc5QzExOS4wMjUgMTIuMzI0NSAxMjAuNzM3IDEwLjcyOTkgMTIwLjczNyA3LjQ2NzY5QzEyMC43MzcgMi45OTg0MSAxMTcuNTEzIDAuMTk5OTUxIDExMi4xNDggMC4xOTk5NTFIODUuNjA4N1YyNy40SDExMy4wNDRDMTE4LjQ4NSAyNy40IDEyMi4zNyAyNC44MzY2IDEyMi4zNyAxOS44MjQxQzEyMi4zNyAxNS41MTA1IDExOS40OTUgMTMuNjQ1OSAxMTcuNDc1IDEzLjE3OU0xMzkuMDc1IDAuMTk5OTUxTDEyMy4yOTcgMjcuNEgxMzMuMDlMMTM1LjM4NCAyMy4zNTk1SDE1My45NkwxNTYuMjUzIDI3LjRIMTY2LjI0TDE1MC40NjIgMC4xOTk5NTFIMTM5LjA3OEgxMzkuMDc1Wk0xOTcuMTMxIDE5LjE2MzRMMTgxLjcwMyAwLjE5OTk1MUgxNjguODc5VjI3LjRIMTc3LjU4M1Y4LjQzNjUxTDE5My4wMTEgMjcuNEgyMDUuODM0VjAuMTk5OTUxSDE5Ny4xMzFWMTkuMTYzNFpNMjMyLjgwMiAxMi44Mjk1TDI0Ni42NzcgMC4xOTk5NTFIMjM1LjEzN0wyMjQuOTk1IDkuNzk5MkgyMjAuMzdWMC4xOTk5NTFIMjExLjUxMVYyNy40SDIyMC4zN1YxNy41Njg4SDIyNi4xMjJMMjM3LjA0MyAyNy40SDI0OS4xMjlMMjMyLjgwOSAxMi44MjY0TDIzMi44MDIgMTIuODI5NVpNOTQuMzA5IDYuNzI3NTdIMTA5LjM0NkMxMTAuOTc5IDYuNzI3NTcgMTEyLjEwNyA3LjMxMjA0IDExMi4xMDcgOC43NDc4QzExMi4xMDcgMTAuMTgzNiAxMTAuOTc5IDEwLjY5MTggMTA5LjM0NiAxMC42OTE4SDk0LjMwOVY2LjcyNzU3Wk0xNS43Nzc1IDE2LjkwODFMMjEuMzc0NCA3LjAzODg2TDI3LjAwOTQgMTYuOTA4MUgxNS43Nzc1Wk0xMzkuMDc4IDE2LjkwODFMMTQ0LjY3NSA3LjAzODg2TDE1MC4zMSAxNi45MDgxSDEzOS4wODFIMTM5LjA3OFpNMTEwLjQwMSAyMC44NzIzSDk0LjMxMjJWMTYuNTIwNkgxMTAuNDAxQzExMi4xNDggMTYuNTIwNiAxMTMuNDMxIDE3LjE0MzIgMTEzLjQzMSAxOC42OTY1QzExMy40MzEgMjAuMjQ5OCAxMTIuMTQ4IDIwLjg3MjMgMTEwLjQwMSAyMC44NzIzWiIgZmlsbD0iI0RDMDAwNSIvPgo8L3N2Zz4=","Yapı Kredi":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMTk0LjU2MyAzNCIgZGF0YS1uYW1lPSJHcm91cCAzODYzOSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICAgIDxkZWZzPgogICAgICAgIDxjbGlwUGF0aCBpZD0iZHMwenl2Y2V5YSI+CiAgICAgICAgICAgIDxwYXRoIGRhdGEtbmFtZT0iUmVjdGFuZ2xlIDE0NzQ1IiBzdHlsZT0iZmlsbDpub25lIiBkPSJNMCAwaDE5NC41NjN2MzRIMHoiLz4KICAgICAgICA8L2NsaXBQYXRoPgogICAgPC9kZWZzPgogICAgPGcgZGF0YS1uYW1lPSJHcm91cCAzODEwMiIgc3R5bGU9ImNsaXAtcGF0aDp1cmwoI2RzMHp5dmNleWEpIj4KICAgICAgICA8cGF0aCBkYXRhLW5hbWU9IlBhdGggNDc0MjYiIGQ9Ik02NS40NiAxMC45MjhDNjEuODYxLjYgNTEuNTcxLjAyOSA1MC41MTUgMGExOC45MTggMTguOTE4IDAgMCAwLTEzLjU1NyA1LjI5NSAyNC4xNTcgMjQuMTU3IDAgMCAwLTMuODQzIDQuNzczIDI0LjA4OSAyNC4wODkgMCAwIDAtMy44MzQtNC43NzNBMTguOTM2IDE4LjkzNiAwIDAgMCAxNS43MTUgMEMxNC42NjIuMDI5IDQuMzcxLjYuNzgyIDEwLjkyOGExNS42NzkgMTUuNjc5IDAgMCAwIC45MTkgMTJjMS45IDQuMDU5IDYuNDI2IDcuMzY5IDExLjIgNy4wMzRhOS44IDkuOCAwIDAgMCA4LjY1Ny01LjgzOCA4LjQ0MiA4LjQ0MiAwIDAgMC0xLjktOS4zIDMuMzg4IDMuMzg4IDAgMCAxLS41ODcgMi41NDUgMy43NjMgMy43NjMgMCAwIDEtNC42IDEuMjQgMy4wNTcgMy4wNTcgMCAwIDEtMi0zLjM1NiAzLjU3NCAzLjU3NCAwIDAgMSAyLjIxLTIuNzQ4YzIuMDkzLS45MDYgNC4wMi0uNDQ2IDUuOTA4IDEuMzUxIDMuMDggMy40NDggMy40NDIgOC42NzMgNC45MDkgMTIuNjM5IDEuMDM4IDMuMjY0IDIuNjgyIDYuMSA2LjI3OSA2LjkxNWE1Ljg4IDUuODggMCAwIDAgMS4zNDEuMTQ1IDUuNzg1IDUuNzg1IDAgMCAwIDEuMzM5LS4xNDVjMy42LS44MTIgNS4yNDMtMy42NTEgNi4yODEtNi45MTUgMS40NjYtMy45NjYgMS44MjgtOS4xOTEgNC45MTktMTIuNjM5IDEuODc4LTEuOCAzLjgwNS0yLjI1NyA1LjktMS4zNTFhMy41NzEgMy41NzEgMCAwIDEgMi4yMSAyLjc0OCAzLjA0NSAzLjA0NSAwIDAgMS0yLjAwNiAzLjM1NiAzLjc2OCAzLjc2OCAwIDAgMS00LjYtMS4yNCAzLjM4MiAzLjM4MiAwIDAgMS0uNTg3LTIuNTQ1IDguNDc2IDguNDc2IDAgMCAwLTEuOSA5LjMgOS44IDkuOCAwIDAgMCA4LjY1NiA1LjgzOGM0Ljc3NC4zMzUgOS4zLTIuOTc1IDExLjItNy4wMzRhMTUuNjg1IDE1LjY4NSAwIDAgMCAuOTMxLTEybS03LjI2OCAxMi4zMjFhNy4wMjcgNy4wMjcgMCAwIDEtNy40NTMgMS40MTkgNS4wNjQgNS4wNjQgMCAwIDEtMi43NjktMy4yYzEuOTg2IDEuOTc0IDUuNTY1IDIuOTgyIDguODUzLS40NzkgMCAwIDMuMDcyLTIuODQ4IDEuMzMtOC4yMTQtLjg3LTIuNjU1LTQuMTE4LTQuODYzLTYuODI4LTUuMTM3YTEwLjMyNyAxMC4zMjcgMCAwIDAtMTAuNDc0IDQuNDE2Yy0zLjExIDQuOC0zLjUgMTAuMTQtNS43NTIgMTUuNDc4YTIuMjIyIDIuMjIyIDAgMCAxLTMuOTY5IDBjLTIuMjQ5LTUuMzM4LTIuNjQxLTEwLjY4MS01Ljc1LTE1LjQ3OEExMC4zMjIgMTAuMzIyIDAgMCAwIDE0LjkgNy42MzdjLTIuNy4yNzQtNS45NTUgMi40ODItNi44MjggNS4xMzctMS43NCA1LjM2NiAxLjMzMSA4LjIxNCAxLjMzMSA4LjIxNCAzLjI4NyAzLjQ2MiA2Ljg2NiAyLjQ1MyA4Ljg2Mi40NzlhNS4xIDUuMSAwIDAgMS0yLjc3OSAzLjIgNy4wMjYgNy4wMjYgMCAwIDEtNy40NTItMS40MTlBMTAuMzQyIDEwLjM0MiAwIDAgMSA1LjYgMTIuMTY1YzEuNTUtNC41OTEgNi4xOTQtNi44OTUgOS44OTEtNy4xODUgNC4zNzItLjM4NSAxMC40MDcgMi4zIDEyLjgyMyA2Ljg3Mi41NTggMS4wNTcgMS43NDEgMy43ODUgMS43NDEgMy43ODVoNi4xMzJzMS4xNzQtMi43MjggMS43NC0zLjc4NUM0MC4zMzIgNy4yNzggNDYuMzY3IDQuNiA1MC43NCA0Ljk4YzMuNy4yOSA4LjM0MiAyLjU5NCA5Ljg4NSA3LjE4NWExMC4zMjIgMTAuMzIyIDAgMCAxLTIuNDMzIDExLjA4NCIgc3R5bGU9ImZpbGw6I2E4YTlhYyIvPgogICAgICAgIDxwYXRoIGRhdGEtbmFtZT0iUmVjdGFuZ2xlIDE0NzQyIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxODkuMDExIC43NjYpIiBzdHlsZT0iZmlsbDojMDA0NTg3IiBkPSJNMCAwaDUuNTV2NC40ODlIMHoiLz4KICAgICAgICA8cGF0aCBkYXRhLW5hbWU9IlBhdGggNDc0MjciIGQ9Ik0xMTYuNTYyIDE3LjE1djEyLjE2NWgtNi4yOFYxNy4xNWwtNS41MDYtMTUuOTMyaDYuNjYxbDEuOTg2IDcuODIgMi4wMjQtNy44Mmg2LjY2MXoiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0zNy4xODYgLS40MzIpIiBzdHlsZT0iZmlsbDojMDA0NTg3Ii8+CiAgICAgICAgPHBhdGggZGF0YS1uYW1lPSJQYXRoIDQ3NDI4IiBkPSJtMTM3LjU2NyAzMi43NjctLjI0NC0xLjA2NGMtLjk2OSAxLjA2NC0yLjAyNiAxLjU5NC00LjIgMS41OTQtMi4zMTcuMDUtMy45NjEtMi4wNzUtMy45MTMtNC42MzRsLjA1LTMuNjJjLjEtNS44OSA4LjEwNy00LjEgOC4xMDctOC41IDAtLjkyLS4wNDctMS42OS0xLjExNC0xLjY5LTEuMDA5IDAtMS4zLjc3LTEuMyAxLjY5djEuNzg2aC01LjY5MnYtMS43ODFjMC0zLjgxNSAzLjI3Ny01LjYgNi45OTMtNS42IDQuNzM1IDAgNi45MTUgMi42NTYgNi45MTUgNS41NTN2MTYuMjY2em0tLjI5NS0xMC43MTdjLTEuMzQ4Ljg2OC0yLjMxNyAxLjMtMi4zMTcgMy4wODV2Mi42MTFjMCAxLjI1MS4zNDIgMS43MzcgMS4xNjUgMS43MzdzMS4xNTItLjQ4NSAxLjE1Mi0xLjczN3oiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC00NS44NTggLTMuODg1KSIgc3R5bGU9ImZpbGw6IzAwNDU4NyIvPgogICAgICAgIDxwYXRoIGRhdGEtbmFtZT0iUGF0aCA0NzQyOSIgZD0iTTE2OS4wMTcgMjcuMDU0YzAgMy4zODQtLjU3OSA2LjIyMS00LjM0MiA2LjIyMWE0LjQgNC40IDAgMCAxLTQuMTA4LTEuOTMydjYuNTY3aC01LjU0NlYxMS40NTVoNS41NDZsLS4wMzkgMi4xNzFhNC4zNDYgNC4zNDYgMCAwIDEgNC40MzgtMi42MDljMy4wNDMgMCA0LjA1MSAyLjkgNC4wNTEgNS42NXYxMC4zODd6TTE2My4wOCAxNy4xYzAtLjk2Ny0uNTI4LTEuNS0xLjI1MS0xLjUtLjc3NCAwLTEuMy41NzgtMS4zIDEuNTkzdjEwLjA5M2MwIC45NjYuNTI2IDEuNSAxLjI0OSAxLjUuNzc1IDAgMS4zLS41MzEgMS4zLTEuNTQzeiIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTU1LjAxOCAtMy45MSkiIHN0eWxlPSJmaWxsOiMwMDQ1ODciLz4KICAgICAgICA8cGF0aCBkYXRhLW5hbWU9IlJlY3RhbmdsZSAxNDc0MyIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTE2LjY2OCA3LjU5MykiIHN0eWxlPSJmaWxsOiMwMDQ1ODciIGQ9Ik0wIDBoNS41NDV2MjEuMjlIMHoiLz4KICAgICAgICA8cGF0aCBkYXRhLW5hbWU9IlBhdGggNDc0MzAiIGQ9Ik0yMDQuNjMgMjkuMjU5IDIwMSAxOS40MTFsLS44NjIgMS41NDR2OC4zaC02LjI3OVYxLjE1OWg2LjI3OXY4LjczNmw0LTguNzM2aDYuMjI4bC01LjczNiAxMS44MjkgNi4yMyAxNi4yNzF6IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtNjguODAyIC0uNDExKSIgc3R5bGU9ImZpbGw6IzAwNDU4NyIvPgogICAgICAgIDxwYXRoIGRhdGEtbmFtZT0iUGF0aCA0NzQzMSIgZD0iTTIzMy4yNTEgMTcuMjY3Yy0xLjQtLjUzLTUuMTE0LS41NzYtNS4xMTQgMi44NDl2MTIuNjVoLTUuNTZWMTEuNDc3aDUuMTY3bC0uMDQ4IDIuMjY4YTUuODc3IDUuODc3IDAgMCAxIDUuNTA4LTIuOHY2LjMyM3oiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC03OC45OTQgLTMuODg0KSIgc3R5bGU9ImZpbGw6IzAwNDU4NyIvPgogICAgICAgIDxwYXRoIGRhdGEtbmFtZT0iUGF0aCA0NzQzMiIgZD0iTTI1NS42ODIgMjcuNDU0YzAgNC4yNDgtMi45NDYgNS45LTYuOTUyIDUuOS0zLjY2NiAwLTYuOTU0LTEuNzg4LTYuOTU0LTUuOTg4di05Ljk0OWMwLTQuMDUzIDIuNDY1LTYuMzI1IDYuOTU0LTYuMzI1IDMuNjcgMCA2Ljk1MiAxLjUgNi45NTIgNi4zNzV2NS42aC04LjE1OXY1LjExM2MwIC44NjYuMzgxIDEuMzUyIDEuMjA3IDEuMzUyczEuMjA3LS40ODYgMS4yMDctMS4zNTJ2LTMuMTM1aDUuNzQ1djIuNDA4em0tNS44NDEtMTEuMmMwLS44NjYtLjM4Ni0xLjM0Ni0xLjE1OC0xLjM0Ni0uODE4IDAtMS4yMDcuNDgtMS4yMDcgMS4zNDZ2Mi45aDIuNDEzeiIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTg1LjgwOCAtMy45MzcpIiBzdHlsZT0iZmlsbDojMDA0NTg3Ii8+CiAgICAgICAgPHBhdGggZGF0YS1uYW1lPSJQYXRoIDQ3NDMzIiBkPSJNMjc1LjYzNSAyOS4zMTR2LTIuMTczYy0uNTIzIDEuODgyLTIuMjYzIDIuNjA5LTQuMzQzIDIuNjA5LTMuNDMgMC00LjEtMi45LTQuMS01LjZWMTMuODE1YzAtMy4zOC44MTYtNi4zMjMgNC4yNDctNi4zMjNhNC45MjQgNC45MjQgMCAwIDEgNC4xOTQgMS45Mjl2LTguMmg1LjU1NnYyOC4xem0wLTE1LjgzNmMwLS45NjQtLjUyMy0xLjUtMS4zLTEuNDQ4LS43NzIgMC0xLjMwOC41MzEtMS4zMDggMS41bC4wNTIgMTAuMTM3YzAgLjk3LjUzMyAxLjUgMS4yNTYgMS41Ljc3MiAwIDEuMy0uNTggMS4zLTEuNTQ2eiIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTk0LjgyOSAtLjQzMikiIHN0eWxlPSJmaWxsOiMwMDQ1ODciLz4KICAgICAgICA8cGF0aCBkYXRhLW5hbWU9IlJlY3RhbmdsZSAxNDc0NCIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTg5LjAxMSA3LjYyMikiIHN0eWxlPSJmaWxsOiMwMDQ1ODciIGQ9Ik0wIDBoNS41NXYyMS4yOUgweiIvPgogICAgPC9nPgo8L3N2Zz4K","Garanti BBVA":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMzg5LjIzIDY4Ljg5IiB2ZXJzaW9uPSIxLjEiIGlkPSJDYXBhXzEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHg9IjBweCIgeT0iMHB4IgoJIHN0eWxlPSJlbmFibGUtYmFja2dyb3VuZDpuZXcgMCAwIDM4OS4yMyA2OC44OTsiIHhtbDpzcGFjZT0icHJlc2VydmUiPgo8c3R5bGUgdHlwZT0idGV4dC9jc3MiPgoJLnN0MHtmaWxsOiMwMDQ0ODE7fQoJLnN0MXtmaWxsOiMxMjEyMTI7fQo8L3N0eWxlPgo8Zz4KCTxnPgoJCTxwYXRoIGNsYXNzPSJzdDAiIGQ9Ik0zMDcuMzcsMzMuMDZsLTAuMzMtMC4xMWMyLjY5LTEuMzUsNC4zNy00LjI2LDQuMzctNy44NWMwLTYuMTEtNC43Ny0xMC4yNi0xMS41LTEwLjI2aC0xOS4zMwoJCQljLTAuNDEsMC0wLjc1LDAuMzMtMC43NSwwLjc1djM3Ljc2YzAsMC40MSwwLjMzLDAuNzUsMC43NSwwLjc1aDE4LjQ5YzkuMjUsMCwxNC4xMy0zLjk4LDE0LjEzLTExLjc4CgkJCUMzMTMuMiwzNy44OCwzMTAuOTUsMzQuNDYsMzA3LjM3LDMzLjA2eiBNMjg3LjA3LDIwLjUxaDExLjQ3YzQuMTMsMCw2LjM4LDEuMTgsNi4zOCw0LjUxYzAsMy44LTIuMTQsNS43LTYuMzgsNS43N2wtMTEuNDcsMAoJCQljLTAuNDEsMC0wLjc1LTAuMzMtMC43NS0wLjc1bDAtOC43OUMyODYuMzMsMjAuODQsMjg2LjY2LDIwLjUxLDI4Ny4wNywyMC41MXogTTI5OC42OSw0OC40bC0xMS42MywwYy0wLjQxLDAtMC43NS0wLjMzLTAuNzUtMC43NQoJCQlsMC0xMC40M2MwLTAuNDEsMC4zMy0wLjc1LDAuNzUtMC43NWgxMS43NGM1LjU0LDAuMDcsNy45MSwxLjYzLDcuOTEsNi4wMkMzMDYuNzEsNDYuMywzMDQuMjksNDguNCwyOTguNjksNDguNHoiLz4KCQk8cGF0aCBjbGFzcz0ic3QwIiBkPSJNMzQ4LjE2LDE1LjIzbC0xMi45LDI0LjU1Yy0wLjI4LDAuNTMtMS4wNCwwLjUzLTEuMzIsMGwtMTIuOTEtMjQuNTVjLTAuMTMtMC4yNS0wLjM4LTAuNC0wLjY2LTAuNGgtNi4yNAoJCQljLTAuNDIsMC0wLjY5LDAuNDUtMC40OSwwLjgzbDIwLjMyLDM4LjAzYzAuMjgsMC41MywxLjA0LDAuNTMsMS4zMiwwbDIwLjMyLTM4LjAzYzAuMi0wLjM3LTAuMDctMC44My0wLjQ5LTAuODNoLTYuMjgKCQkJQzM0OC41NCwxNC44MywzNDguMjksMTQuOTksMzQ4LjE2LDE1LjIzeiIvPgoJCTxwYXRoIGNsYXNzPSJzdDAiIGQ9Ik0yNjYuNzcsMzMuMDZsLTAuMzMtMC4xMWMyLjY5LTEuMzUsNC4zNy00LjI2LDQuMzctNy44NWMwLTYuMTEtNC43Ny0xMC4yNi0xMS41LTEwLjI2aC0xOS4zMwoJCQljLTAuNDEsMC0wLjc1LDAuMzMtMC43NSwwLjc1djM3Ljc2YzAsMC40MSwwLjMzLDAuNzUsMC43NSwwLjc1aDE4LjQ5YzkuMjUsMCwxNC4xMy0zLjk4LDE0LjEzLTExLjc4CgkJCUMyNzIuNiwzNy44OCwyNzAuMzYsMzQuNDYsMjY2Ljc3LDMzLjA2eiBNMjQ2LjQ4LDIwLjUxaDExLjQ3YzQuMTMsMCw2LjM4LDEuMTgsNi4zOCw0LjUxYzAsMy44LTIuMTQsNS43LTYuMzgsNS43N2wtMTEuNDcsMAoJCQljLTAuNDEsMC0wLjc1LTAuMzMtMC43NS0wLjc1bDAtOC43OUMyNDUuNzMsMjAuODQsMjQ2LjA2LDIwLjUxLDI0Ni40OCwyMC41MXogTTI1OC4xLDQ4LjRsLTExLjYzLDBjLTAuNDEsMC0wLjc1LTAuMzMtMC43NS0wLjc1CgkJCWwwLTEwLjQzYzAtMC40MSwwLjMzLTAuNzUsMC43NS0wLjc1aDExLjc0YzUuNTQsMC4wNyw3LjkxLDEuNjMsNy45MSw2LjAyQzI2Ni4xMiw0Ni4zLDI2My42OSw0OC40LDI1OC4xLDQ4LjR6Ii8+CgkJPHBhdGggY2xhc3M9InN0MCIgZD0iTTM1NC42NCw0OGwxMi45LTI0LjU1YzAuMjgtMC41MywxLjA0LTAuNTMsMS4zMiwwTDM4MS43Nyw0OGMwLjEzLDAuMjUsMC4zOCwwLjQsMC42NiwwLjRoNi4yNAoJCQljMC40MiwwLDAuNjktMC40NSwwLjQ5LTAuODNMMzY4Ljg0LDkuNTRjLTAuMjgtMC41My0xLjA0LTAuNTMtMS4zMiwwTDM0Ny4yLDQ3LjU3Yy0wLjIsMC4zNywwLjA3LDAuODMsMC40OSwwLjgzaDYuMjgKCQkJQzM1NC4yNiw0OC40LDM1NC41MSw0OC4yNCwzNTQuNjQsNDh6Ii8+Cgk8L2c+Cgk8Zz4KCQk8Zz4KCQkJPHBhdGggY2xhc3M9InN0MSIgZD0iTTIyMi41MiwxOC42M2MwLTEuMS0wLjM2LTEuOTktMS4xLTIuNjdjLTAuNzMtMC43OS0xLjYyLTEuMS0yLjY3LTEuMWMtMS4xLDAtMS45OSwwLjM3LTIuNjcsMS4xCgkJCQljLTAuNDksMC40NS0wLjgxLDEtMC45OCwxLjY0Yy0wLjA4LDAuMzItMC4xMiwwLjY2LTAuMTIsMS4wM2MwLDEuMDUsMC4zNywxLjk0LDEuMSwyLjY3YzAuNjgsMC43MywxLjU3LDEuMSwyLjY3LDEuMQoJCQkJYzEuMDUsMCwxLjk0LTAuMzEsMi42Ny0xLjFDMjIyLjE1LDIwLjU3LDIyMi41MiwxOS42OCwyMjIuNTIsMTguNjN6Ii8+CgkJCTxwYXRoIGNsYXNzPSJzdDEiIGQ9Ik0yMjIuODIsNTQuMTRjLTAuNDYtMC44OS0wLjU0LTMuNzQtMC41NC03LjMyVjMxLjI0YzAtMy4yNiwwLjMyLTYuMTktMi43OC02LjE5Yy0xLDAtMi45NCwwLjcxLTUuMjMsMS45MgoJCQkJYzEuMiwwLjc5LDEuNjUsMi4zOCwxLjY1LDUuODJ2MTQuMWMwLDQuMDYtMC4wMiw2LjMxLTAuNTQsNy4yNkgyMjIuODJ6Ii8+CgkJPC9nPgoJCTxwYXRoIGNsYXNzPSJzdDEiIGQ9Ik0yMDQuNzMsNTQuNzNjLTIuOTQsMC01LjAyLTAuOTEtNi4zNi0yLjY3Yy0wLjkxLTEuMjMtMS4zOS0zLjQ3LTEuMzktNi42N1YyOS41M2gtNC40M3YtMy40N2w0LjQzLTAuNTQKCQkJbDAuNDgtNi44OWw1Ljg3LTAuNDN2Ny4zN2g3LjI2djMuOTVoLTcuMjZ2Ni45NnYyLjAxdjAuODh2Ni4yMmMwLDMuMDQsMS4yOCw0LjU0LDMuNzQsNC41NGMxLjU1LDAsMy4xLTAuMzcsNC43NS0xLjIzbDAuNTMsMy43NAoJCQlDMjA5LjcsNTQuMDQsMjA3LjEzLDU0LjczLDIwNC43Myw1NC43M3oiLz4KCQk8cGF0aCBjbGFzcz0ic3QxIiBkPSJNMTA5LjY4LDQ4LjE2Yy0xLjYsMS4yOC0zLjUyLDIuMTQtNS42MSwyLjE0Yy0yLjg4LDAtNC43LTEuMjMtNC43LTQuMjdjMC00LjQ5LDQuMjItNy40OCwxMC4zMS01Ljg4VjQ4LjE2egoJCQkgTTExNi42Miw1NC4xNGMtMC40My0xLjYtMC41My00LjMzLTAuNTMtNi41N1YzNS4zNWMwLTcuOTYtMy41OC0xMC41Mi0xMS4yNy0xMC41MmMtMy4wNCwwLTUuNSwwLjY0LTguMjgsMS44N2wtMC43NSw0CgkJCWMyLjYyLTEuMzksNS43MS0xLjk4LDguNy0xLjk4YzUuNDUsMCw1LjE4LDQuMjcsNS4xOCw4LjM4Yy03LjQ4LTIuMjktMTYuOTgsMC41OS0xNi43Nyw5LjcyYzAuMTEsNS4xOCwzLjksNy45LDguNjUsOC4wMQoJCQljMy4yNiwwLjA1LDUuOTgtMS4yMyw4LjIyLTMuNTJsMC40OCwyLjgzSDExNi42MnoiLz4KCQk8cGF0aCBjbGFzcz0ic3QxIiBkPSJNMTgyLjMyLDU0LjE0YzAuMjMtMC41OCwwLjI0LTEuOTMsMC4yNi0zLjQ2YzAuMDItMS4xOCwwLjAyLTIuNjEsMC4wMi00LjI4VjM1LjE5CgkJCWMwLTMuODQtMS4xOC01LjYxLTQuMDEtNS42MWMtMi4xOSwwLTQuNzUsMS41NS02Ljc4LDMuMzd2MTQuMWMwLDEuNjEsMC4wMywzLjExLDAuMDksNC4zNGMwLjA2LDEuMjEsMC4xNSwyLjE4LDAuMjksMi43NmgtNwoJCQljMC4yNy0xLjE4LDAuMzItMy41MiwwLjMyLTYuODlWMzIuNjhjMC0zLjU4LTAuNTgtNS4wMi0xLjY1LTUuNzFjMi40OS0xLjI1LDQuMDEtMS44Nyw1LjE1LTEuODdjMi4wNywwLDIuNTQsMS44MiwyLjU5LDQuMTEKCQkJYzIuNDYtMi41MSw1LjkzLTQuNDMsOS4xOS00LjQzYzMuMiwwLDUuNTYsMS4xMiw3LDMuNDJjMC4zMiwwLjU0LDAuNTgsMS4yMiwwLjc2LDIuMDZjMC4yOCwxLjI1LDAuNDEsMi44MywwLjQxLDQuNzh2MTEuOTEKCQkJYzAsNC43MSwwLjIsNi42OCwwLjQzLDcuMjFIMTgyLjMyeiIvPgoJCTxwYXRoIGNsYXNzPSJzdDEiIGQ9Ik0xMzYuMjYsMjkuODVjLTAuNDgtMC4wNS0wLjk2LTAuMDUtMS42LTAuMDVjLTIuMDMsMC00LjA2LDEuMDctNi4wMywzLjMxdjE0LjM2YzAsNC4yMiwwLjE2LDYuMTksMC4zNyw2LjY4CgkJCUgxMjJjMC4xLTAuNDQsMC4xNy0wLjk4LDAuMjItMS42MWMwLjEtMS4zNiwwLjEtMy4xMSwwLjEtNS4wMVYzMi42OGMwLTMuMjYtMC41NC01LjA2LTEuNjYtNS43MWMyLTEuMDUsMy45MS0xLjg3LDUuMTQtMS44NwoJCQljMi4xMywwLDIuNTUsMS45OCwyLjU1LDQuMTdjMS45OC0yLjk5LDQuNDMtNC40OSw3LjI2LTQuNDljMC41MywwLDEuMDcsMC4wNSwxLjU1LDAuMTZMMTM2LjI2LDI5Ljg1eiIvPgoJCTxwYXRoIGNsYXNzPSJzdDEiIGQ9Ik0xNTkuOSw1NC4xNGMtMC40Ny0xLjA0LTAuNTMtNC4zMy0wLjUzLTYuNTdWMzUuMzVjMC03Ljk2LTMuNTUtMTAuNTItMTEuMjQtMTAuNTIKCQkJYy0zLjA0LDAtNS41MywwLjYxLTguMzEsMS44NGwtMC43NSw0LjA0YzAuOTgtMC41MiwyLjA0LTAuOTMsMy4xMy0xLjI0YzEuOC0wLjUxLDMuNzEtMC43NCw1LjU4LTAuNzRjNS40NSwwLDUuMTgsNC4yNyw1LjE4LDguMzgKCQkJYy03LjQ4LTIuMjktMTYuOTgsMC41OS0xNi43Nyw5LjcyYzAuMTEsNS4xOCwzLjksNy45LDguNjUsOC4wMWMzLjI2LDAuMDUsNi4wMS0xLjIzLDguMjYtMy41MmMwLDAsMC4xNCwxLjgxLDAuNDUsMi44MwoJCQlDMTU0Ljk3LDU0LjE0LDE1OS45LDU0LjE0LDE1OS45LDU0LjE0eiBNMTUyLjk2LDQ4LjE2Yy0xLjYsMS4yOC0zLjUyLDIuMTQtNS42MSwyLjE0Yy0yLjg4LDAtNC43LTEuMjMtNC43LTQuMjcKCQkJYzAtNC40OSw0LjIyLTcuNDgsMTAuMzEtNS44OFY0OC4xNnoiLz4KCQk8cGF0aCBjbGFzcz0ic3QxIiBkPSJNODYuNiwxOS4yN2MtMy4yLTEuMjgtNi41Ny0xLjkyLTkuOTktMS45MmMtNC4zOCwwLTcuODEsMS41NS0xMC42OSw0LjU0Yy0yLjg4LDMuMDUtNC4zMiw2Ljk0LTQuMzIsMTEuNjQKCQkJYzAsNS4xMywxLjI4LDkuMjQsMy45LDEyLjIzYzIuNTYsMi45OSw1Ljk0LDQuNTQsMTAuNTMsNC41NGMyLjQsMCw0LjM4LTAuMzIsNi4wMy0wLjk2VjM5LjI1YzAtMC42OS0wLjAxLTEuMzMtMC4wMy0xLjkyaC0zLjM0CgkJCWgtMi4wNWMtMC4wNy0xLjc5LTAuMzEtMy42Ni0wLjU5LTQuNzVsMTMuMTEsMC40NWMtMC40OCwxLjU1LTAuNTMsMy40NS0wLjUzLDYuN3Y1LjE4YzAsMy42MywwLjIxLDYuMDksMC41Myw3LjMyCgkJCWMtNC41NCwxLjg3LTkuMDgsMi44My0xMy42NywyLjgzYy02Ljc4LDAtMTIuMDItMS44Ny0xNS44MS01LjYxYy0zLjc0LTMuNzQtNS45MS04Ljc0LTUuOTEtMTUuMTVjMC02LjQ2LDIuMzMtMTEuNzYsNi41LTE1Ljg4CgkJCWM0LjExLTQuMDYsOS41Ni02LjA5LDE2LjM0LTYuMDljNS44MSwwLDcuOTEsMC43NCwxMS4wMSwxLjgxTDg2LjYsMTkuMjciLz4KCTwvZz4KCTxnPgoJCTxnPgoJCQk8ZGVmcz4KCQkJCTxwYXRoIGlkPSJTVkdJRF8xXyIgZD0iTTMzLjU5LDMxLjQ5YzAsMCw3Ljk3LTYuMDcsMTEuMzMtMTcuNTdjMCwwLDMuNzcsMi45MSwxLjAxLDkuMTFDNDUuOTMsMjMuMDMsNDAuOTcsMzMuMjIsMzMuNTksMzEuNDkKCQkJCQlMMzMuNTksMzEuNDl6IE0zOS4yMiwyMi4wMWMtMi45Myw0LjctNi45LDguMDUtNi45LDguMDVzLTAuOTktMTQuNTgsMi44OS0yMS4yN2MwLDAsMi44NS00LjY1LDYuMDUtMS44MQoJCQkJCWMwLDAsMS44NSwxLjM1LDIuMjEsNS4xOWMwLDAsMC4wNSwwLjI4LTAuMjEsMS4wNUM0Mi42NCwxNS4xMSw0MS4xLDE5LDM5LjIyLDIyLjAxTDM5LjIyLDIyLjAxeiBNMTQuNTQsNjcuODUKCQkJCQljMCwwLTIuNTMtMS45OS0zLjQ4LTUuNzNjMCwwLDEwLjQxLTYuNDQsMTgtMjMuOTdjMCwwLDIuNzQsMTAuNS0zLjU5LDI0LjA2QzI1LjQ4LDYyLjIxLDIxLDcyLjA1LDE0LjU0LDY3Ljg1TDE0LjU0LDY3Ljg1egoJCQkJCSBNMTAuNjUsNi4xNmMwLDAsMS43Ny02LjY3LDYuMjMtNi4xM2MwLDAsNi41OS0wLjA0LDkuODksOS43MWMwLDAsMy40Myw5LjEyLDEuOTksMTguMTVDMjguNzYsMjcuODksMjQuNDIsMTUuMDEsMTAuNjUsNi4xNgoJCQkJCUwxMC42NSw2LjE2eiBNMjcuMzksMzAuMjVjMCwwLTguMTIsNC4yNy0xOS4yNS0yLjY2YzAsMC0xMC4wOC02LjUxLTUuMDQtMTUuMTljMCwwLDIuNDUtMy4yOSw1LjYtNC4wNgoJCQkJCUM4LjcsOC4zNSwyMC45NSwxNC4zLDI3LjM5LDMwLjI1TDI3LjM5LDMwLjI1eiBNMTEuNzksMzkuMDRjMCwwLDIuMjEtMS4yNSw0LjktMi4yN2MxLjQ3LTAuNTUsMi45NC0wLjkxLDQuNTgtMS4yNAoJCQkJCWMyLjk1LTAuNiw2LjQ1LDAuMjYsNi40NSwwLjI2cy02LjEsMTUuNjctMTguNzMsMjMuOTdjLTQuODgtMi4wOC02LjQ1LTYuNzMtNi40NS02LjczQy0wLjIyLDQ1LjIzLDExLjc5LDM5LjA0LDExLjc5LDM5LjA0CgkJCQkJTDExLjc5LDM5LjA0eiBNMzguMzEsNDIuODdjMS4yNSwyLjMxLDIuMzQsNC43NywzLjE3LDcuMDRjMC45MiwyLjUsMS41NCw0LjcxLDEuNTQsNC43MXMtMC40MSwzLjkzLTMuMjUsNC4zOAoJCQkJCWMwLDAtNC42MSwxLjY3LTYuMzItNi43M2MwLDAtMS41NC05LjQ4LTAuNS0xNi4yMUMzMi45NiwzNi4wNiwzNS45MiwzOC40NiwzOC4zMSw0Mi44N0wzOC4zMSw0Mi44N3ogTTM3LjY2LDM4LjI0CgkJCQkJYy0xLjY4LTIuMTctMy4xMi0zLjQtMy4xMi0zLjRzNi4wNS0wLjA5LDEwLjc5LDYuMjhjMCwwLDQuMTYsNS4xNS0wLjcyLDExLjdjMCwwLTEuMTEtNC45LTMuNDctOS4xMgoJCQkJCUM0MC4wNiw0MS43NywzOC44MiwzOS43MywzNy42NiwzOC4yNEwzNy42NiwzOC4yNHoiLz4KCQkJPC9kZWZzPgoJCQk8Y2xpcFBhdGggaWQ9IlNWR0lEXzJfIj4KCQkJCTx1c2UgeGxpbms6aHJlZj0iI1NWR0lEXzFfIiAgc3R5bGU9Im92ZXJmbG93OnZpc2libGU7Ii8+CgkJCTwvY2xpcFBhdGg+CgkJCTxnIHN0eWxlPSJjbGlwLXBhdGg6dXJsKCNTVkdJRF8yXyk7Ij4KCQkJCQoJCQkJCTxpbWFnZSBzdHlsZT0ib3ZlcmZsb3c6dmlzaWJsZTsiIHdpZHRoPSI0ODAiIGhlaWdodD0iNzIwIiB4bGluazpocmVmPSJkYXRhOmltYWdlL2pwZWc7YmFzZTY0LC85ai80QUFRU2taSlJnQUJBZ0VDeFFMRkFBRC83QUFSUkhWamEza0FBUUFFQUFBQUhnQUEvKzRBSVVGa2IySmxBR1RBQUFBQUFRTUEKRUFNQ0F3WUFBQmxFQUFBcC93QUFTc1AvMndDRUFCQUxDd3NNQ3hBTURCQVhEdzBQRnhzVUVCQVVHeDhYRnhjWEZ4OGVGeG9hR2hvWApIaDRqSlNjbEl4NHZMek16THk5QVFFQkFRRUJBUUVCQVFFQkFRRUFCRVE4UEVSTVJGUklTRlJRUkZCRVVHaFFXRmhRYUpob2FIQm9hCkpqQWpIaDRlSGlNd0t5NG5KeWN1S3pVMU1EQTFOVUJBUDBCQVFFQkFRRUJBUUVCQVFQL0NBQkVJQXRrQjdBTUJJZ0FDRVFFREVRSC8KeEFEYUFBRUFBZ01CQVFBQUFBQUFBQUFBQUFBQUFRSURCUVlFQndFQkFBTUJBUUFBQUFBQUFBQUFBQUFBQUFFQ0F3UUZFQUFCQkFFRApBd01FQWdFRUF3RUFBQUFCQUFJREJBVVFFUVlnTUJJeEV4UkFVQ0V5SWlNellEUVZCM0FrRm9BUkFBSUJBUU1IQmd3RkF3SUdBd0VBCkFBRUNBeEVBSVFRZ01ERkJVV0VpRUVCeGdSSXlrYUd4d2RGQ1VtSnlFeU1GVU9HQ0ZDU1NNME95d25DaTBsTmpGWUJ6TkpNU0FBRUMKQXdZREJnUUZCUUFBQUFBQUFBRUFBaEVoTVJBZ1FWRnhFakJBWVlHUm9iRWlNdEZDY2dOUXdWSmlFMkJ3OFlLUy85b0FEQU1CQUFJUgpBeEVBQUFENkFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFWTFJ6SEx4ei9SS2ZOREg2ZDZ2ay9vVDlTY1YwCnpvOTRuVUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQVFVNExKb0k0Wm1KY2dSQ1NFekNJNlBzUGx2dG5xK2xQRjdiK2dDUUFBQUFBQUEKQUFBQUFBQUFBQUFBQUFIT2I3NWc1L1BNV2p6Z2draUVrUWtFa1I2UG9IemoxVHY5TGVmMGFlb0NRQUFBQUFBQUFBQUFBQUFBQUFBQQpCQnpIRisvd1I1a3lNUk1RbUpna2lFa1FraUJKdHU5K1dkamJ0Nk1hZWdBQUFBQUFBQUFBQUFBQUFBQUFBQTgvb0h5ZW4wL2lvODdUCkNPZEpFU1RFQ1loTVNnVEFsRU11S1Q2WG41SHJ0dlpDZFFBQUFCNDBlblI4eDRNK0RvS2FLSXc3VG9QbGV4dDBmUlhtOU4rNEVnQUEKQUFBQURBWjQ0N25XSDFSeVhWTkx4SmZtZVA4QXEydmpsK2JUN2ZGWGdTUldTWWdURUNZZ1NKWHJNL1J2blBVWDdlbEczb0FBQUNEQgo4KzJHbHk4dEV4WGxoTVRNSmlaMlAwTDVYMkZ1M3B4ZnZBQUFBQUFSaCtmcWIvalBOYU9LYlZzeHRzZGRaSDBmYWZKdXNkdldxMm5xCnhjUDNzUmw4cG5wK1lwNWlTdVVrb0V3V2pKV1l0TnFiUjZ2T2kvMGVkYnN1ejB3bVFBR3EybkVVeDA5Y3RNZkpvbUxWaE1TaUpKajEKZVdKdDlXblhiSFgyZ1NBQUFBODJiNWtwajExYk9HMHhhS1RhSlZ0TVdVQ0c0N241ZjYyLzA1cmRsYjBZNXpwRVYrVnUyNHZQeXF5Vgp4bVY2eXV0VFpNelhTSm1henUrcDRQdStycmtiYmdBZVRnZW41cm00c2RjbGFjdUt1U2w4YXhLMFJFeE13bUpuc3VrNC9zTlBXQ2RnCkFBQjRqbGVPdFZ3MnRXek8weGFLVGFKVnRNU3FKaUVsWXlkeHdsbXYxVnpmUjM5T2RIdkNmbDBkcnhtUGt6ZUw1cHRGcWFKVFc1TTEKbU80NG5wdDl0Mk92cUFST000M1gzcndlZFd0NG11UEhtcGZMREY2M3hpSmlVUktaNjdwL0Y3ZGZaSzJuUUFBQnhIYmZLV2V0dEV1TwpiUmFLVGFMS3phdGxKa1FtSnJFekV4Q1NJbnJPVGxmNm5QTGRScDYwODkwTUh6Vy9RYURrNEpsT2NwV3JhSm1hekc0MUhydmJ0QjZQCllBMXV5ME5LYzFGNjhISFdMUmF0SzNyYW1MSG14NllVVEY2UjcvQjExdCtscGswbW5xODMzbnl2cUs4WFhpL2VBQlQ0NTlpK09zYXoKRXVTMW90Rlp0V3lsclZzcklpSkppRWtSTXhNUWxNVmRieVZvMCtvVG9OL3Q3RWNmMk9PdGZuOCtyemNQSk1wcEpLSldoRTkzYnkrcgoxZXNKbHkzVThiaGw0WXRIRnpVaTliVnJXOWJWeDQ4MlBUTERGNmFZVytrOGoyMnZwT0c3UDVsTEhhcXZCOU85UEw5UmYxd25RREg4CmQreGZIV0ZiUkxsdGF0b3BhMWJLMm1MS0JFVE1URVRNVEVKS3hNeE1STjZaYTJ2Mm5HWlk2L29qeGUzcDlEeWNaMzJteHk1bVluaHcKU210aVVUMUd6MHU2OVRvRFMwY1AydkRjbU1STGt4clc5YlZwRm92U2xNbEwweFk4M3YxeTZ2WlE2UFk1dmp2ZDRzL0ppSmhsdXU5KwpiL1NMK2tGdW9DUGtuMXo1Nng1cVlzNUxXcmFLVGFMS1RhSlZFeENTc1RNVEVUTVRFU1RFV3lVeTAwdGFMWmIrcnR1QjJ1blIxMEo2Cit2bGRaM0hHOEhQaWxQTlVsRTdub09hNlgwdGczdjVlTjYzaytIR0syam15ckZvdFdsYjF2V3RMMXZUSDIzT2R2MDd6cE4xOCswdnIKWW1NL0tpSmlaOS8wajUvOUF2NlFXNmdHaDMxVWZHcmU3d3ZQdGF0b3BhMWJLV21KVlRFMWlaaVloS1loTVRFVE1XckY4dE1tZTlyVgp0bnRhMFRTL1NiemcreDYrbjE2cmF4dHB3MCsvdytUaEV5bzkvVWNwMWZvNmgxWDFmTTlIenZuWTFpMFlaMXJldHExcmV0cTByZmI2CjEzbXdWN3UvVDhONy9CbDVNUkpqRVRFejAzWWFmY2FldUU2Z0FjNzg5K3gvT0hOcFppMGNkclZzck14S3FZbXNUTVRFVE1URVRNVEYKVjYzck9TOWI1ZEZyUmJQV2JSTkx6N3ZGYXR1Nm5TN3IwK3J5OG4yM1A4OWRTbDV0UFIxdkk5ZDZOdzdMNlhRN3pTZVhqV0xWeHBXTApWdldzV3JhdHU0MXU0NzkzTzduZ3ByNXFaTWVmbFJFeGFJejRPcXR0MU5qWDJBQUFIbDlRK1QrZjZYODRqejYyclp6MkVRa2lKbUppCkptSmlzekUxaWNtUExXMlM5YlpkTnJWdm5wTm9tbHJURnFYdjJIRzdYZlRwTVdWNkczRzEzT244YkxMMTNKZGIyMkR0dm9OUnR0VjUKR1ZJdEdkSzF0RjYwMmZrN0hxdGtUcE96YlVhbTlPVHo4V0xOaXZ6VmlZdlRMOUowSFM2K29GdW9BQUFCcGQwUjhscjlJNENQT3dDTQpKbUppSkVWbVltc1RNVEVXeTRzMUwzdlcyWFJhMWI1NlRhSnBlMHhhbHB0RTB2MWZyNW5wZlYxeDhwMkdpeWVQcWVjNk1Ec3R6MnMyCm1yOGZLdGIxenJVNlhlTS90WS9VM3djVjZ2SHg4dEszcFRESGl6WXRjTWV4OGYwSGJUMTJOZlZBQUFBQUFlWDFFZlBOUjlaNXFPTGoKSnlZNjhjekV4Vkthd2tpTDVjV2JQVzk2WHkzdGF0NmFUYXRzNzJtTFV0Tm90U3pxT1k5Kzkra3daM3E2YVRkNE0rY0JyT2gxVzQwLwpqNXhXMjRpdHQxRDF0WEsrclI4Mk5hMnJ6NFVyYXVsS1lzdlM3VTlHOE9uMGdtd0FBQUFBQUFIbTVYczBaL0s2L1R1ZHJ4Y3BQcDgxCk9TU1lyZkxpelo3WHRXMlcxN1Z0bnBOb3RTODJpYVd0YUp6dk5xMnJQVStqUmIzMnRBMmtEVDZUZjE4Nm1MZFM3Yk5MYm51ZWxhMnIKeDRWcmF1bGEwemRSdkhqNlE2K3NMWEFBQUFBQUFBQUFBalY3VXJ4Mm4ra3hUbStZNXU4MTJlZkwyM1Bsd2VPMlNtVnB0UzJkcjJybgpwZWsrdjJXdnFzMis5dTl0WHRUdXVGd0VTZ2FacE9HbGEydHg1WWE3RDM3eHorMDZIMDlWL1A2RHAyQUFBQUFBQUFBQUFBQUFBQUFSCklvdUlrQUFBQUFBRVNJU0FBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQmdobllNcFlTQUFBQUFBQUFBQUFBQUFBQUFFRXRmcXEKVTZXbkcrWEhQc1BOek5zVytwcHJaTnRiVTJ6dHVNK2h0TTlMNitTNnZ0dmNkVWdEVTBqYmViSmxseHVIcitVODdITHNOSFZYdFBUdwpHeTZyOWE4bnI2TlFtUUFBQUFBQUFBQUFBQjRVZTd6OGxvNmNuVmFYd1pzZWE5Nlh3dmE5TFUwdGF0czcydFdhV3ZhbHFXdE1UVzIyCjNtRFA3V2hnejZTRW5NZFB5ZkhXT241SE56MDY3eVo4bnA2Y1BpNnZsUE81NjF0V3VWZDlvSzdSOUV0dzNZOWZWNkJmVUFBQUFBQUEKQUFZeko0K2Q1bXZKdmRGV2FjRXpFMXp0bXc1YWFaYlV2bDBYdFMrZDdUVzFMMnRXMUwydFMxTFcyZXM2dmUvcFBONm1tbTZIanVxNApxK2dkMW81RHIrTzRhVWlhOEdmdDZuaDl6MzI2RG4rZ2pydndOTmpydURqclcxTFoweTRzV3VYMEwyL05POTZlNzNDM1NBQUFBQUFBClkrTVo3M2kvSXA1OHpFeGhNeE1WbVltc1RseFpLMnpXcGZMcHZhbDg5TFdyT2Q3V3JhdHJUVzlMYlBvL1A2UFczYy91dVQ1NGpwT2IKM3ZQWGJEMWRLOGIyWEdjTklyTmVMSldhMnIxbXc0bnMvVDJ3OFI5QTBLdk1WdFRtNDZZc21MWG5yNmZORjZmUy9UOC83L2IxNUU3QQpBQUFBUEQ1dUFqbjlmZ2lYbnBpYTFtWW1JbVltSW1ZbUt6ZkhlczVyNDhtUFJlMUxVMXZhczUzdGFzMXRiYzZuc3Q5Y3BoNzl0UHFVCmVOak82MG0zdk8rSHI2MTR6cytMNHM2d2ppeWlKcmFzYnpSeHM3K1BONnZSNnVHOEhiY1J6Y0dQRmt4enh4RXhhc2RseHZvdHY5TlUKdnI2NEFBQURTWnZtN0MxYTJqejdURXFwaWF4TXhNUk0xbUltWW1JbTFackdiSml5WjlHUzFMWjYzdFMxTDJtdnRyZmNicUo5UHFjOQp1T1I1cUpyUG5aenR0UnR0cmRDUFcycnhYYmNSeDV4V1k0c1loRm9pSnJlbTA2MzU1MnZadDdlTTdUdzdYK2ZVdFRIeDBGb2lKaWJkCnp2ZUk3ZlQxZ25ZQUI1dlI4OFUxWG5yYVBQdGFsbWQ1clpWTUlpeUpyRXpFeEV6RXhFekNJeVpjT1hQWEphbHM5cjJwYW1sK3gxUFMKZFBTTmYwYTZmWFZueWVlWnJORTdqVGJ2YTIrSHFieHhQYmNWeVpZb1J4WXhFeGFJck5iMGphYXF1dGZvN3grenU5RGg5SjlCK2ZZKwpYRVREblFpWjkvMGo1aDlQdjZJVzZ3QU5KODAzZWtjVnJWdEdGclZzcmExWlVrUkV6RXhFekV4RW9tc1RNVEVUbHhYcmJOZkhmTG92CjYvSjJ0dC9aYzdPMnZHN1hRY2ZQYWF6eVVtYXpFenYrZjZUZSszSG83dUw3VGp1Ykx4d2ppd1FpMVlyTVhyRkxVdFRlZGI4MitpZGYKVmsrZi9RZWZ0UEZ4TVorVkVURXo2ZnAzem42TmYwUXQxZ1BMNnViUjg5aUpjRjdVdEZMV3JaUzFxMlZrUkV6Q0lzaVlpWmlZaVpoRgpadFdhczE4VzRwMGJUb29ucDlSNVBWeGxhK1dLejUvTGFhelcwelZFMjZ6a2UyNmRQUU83ZHlYVzh4aG5weU9IbWlFWHJFSXRXS1RTCitkT3M1TDI3VitoNDd6djYvd0F2dzlEejJYaklKcDBYYTZQZVg5WUoyQWNaMmZFS2NkTmJPSzFxV2lsN1VzcmVhMlVzaVVKaWF4TXgKTVJLSmlKbUppSm1Na1I2Zm9IbTkrbnJEWDIzMXZPeFBGdzJtczVyVFdhek0xbUp2M1hHOXAyYmgwN09mNkRVWjA1YUlqZzQwSXRXSQpWdFdNZHNlbU5ZbU5Ndm9ldzVMcmR2WjAvQS9WUG1OZVhCbndkYkhQMDl6VDF3QUhIOWhvbGZtY3hMaXRhbDFMV3JNVXZOYksybUpWClRDSXNpYXhNeE1SS0ppTGR6NU9sdjZJaS9aajRUMWFybjRNazB0aG5lYVdyYTAwbUxXbXFKM1hVYVBlZDNVR3VqeCt5c1I4K2krUHoKL1BRcmFGSnBmT01jeGZDQ0xSNnZwUHl2NkhwMzdMaCs0MEZ1amtmcE9xM0tBbm9BQVk4ZytPWXVyNVJ4VGFzczcyck1Vdk5iSzJ0VwpWSkVKbUppSlJNUlBVNHV4bnRTWDduTCszaUtjVTVNVnNmUHpXeFhwdmVhelM5cHJNV2xHVTdMM1Z0MytnRXlCeGV0NlhtT1BnUXJHCk1VbWw4WWd2UkNKT3A1YllUdjhBUllscjY0QUFBQUhrK1QvWStYWmNCTlpjZDdVdEZield5bHJWbFd3aUV4TVJQUjM3R2V4SmJ1YTMKTDgrcnpWcERQeTVtRVJrdmh2VzJXYVRUYklyTmJXMnVvNnErdStIWDNnQWViNS85SjRuTGwxVkZNdlBRaTJhSmlTQ1pqSmoyczMrZwpTYSswQUFBQUFpUndYSy9adUJjM00ycGFPYTgxc3BhMVpWdE1YVnIxM3E2SjJ4SlBZOHMvUG93cjVvWitYTXdpdGtURUpoQzk4Vm90CmxuSE5kTW5mOFgzdXZiSTI2d0FHdjJCSHkrdlQ4dmg0d2htSW1VVEVuWmN2OUl0MjVCZjBBQUFBQUFFU09PNDM3SHBuUDgybjJlT08KUzFxYmxYeDk3N1BVN2duZDVhZlA0d3Y0b1U4eVppWXJLSlJLSmhLSmlFd0xUV1lkWDAzazllL3RCT2dBQUVjZjJNUm44c2Qvb00vTwo1NXRhczlYazZEcDdiK2ZabC9SQklBQUFBQUFBRk9VNjRyeWZWeUFXYTN5OExITmw4OEk4K1ppWXJLSmhLSmlKUk1SS0pKUWlKMm1yCjdTZDkrTnZYQUFBQUFBQUFBQUFBQUFBQUFBQUFqazc4WEhKZWF5NFpFRXhNUktKaUptQ0pFSlJNUW1CNlBwUE1kWHA2WVc2Z0FBQUEKQUFBQUFBQUFBQUFBQUFBTlo4MCt1L05ZNU5iYWxuRlpFb0NJbVlRbVlSRXpCRW9tRTVzSFp0ZDdtTmZYQUFBQUFBQUFBQUFBQUFBQQpBQUFBQWFEZndyOGluYWFxUE10TVN6a1FUQkV6Q0V6Q0lrOUI3Ky84M3F2Nm9Uc0FBQUFBQUFBQUFBQUFBQUFBQUFBQUI0UG1uMXJRCnVmZ0pSSEJhYXlySWdtRVJNeG5JK2dSdExlaUU5SUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBR2o0VDZ2Z1lmS3A2M1RSeDZ4NjhyUFgKdWk2R05lVTdmMVRQYUU2Z0FBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQQpBQUFBQUFBQUFBQUFBQUFBQWYvYUFBZ0JBZ0FCQlFEN1J1dDF1dHg5Z0R2cVQxaDIzMkJqdnNEVHVPb3ZXNVFkM2lPc2xSdS9QUzUyCjUxYWU1dm9SdWorT2dsRXJ5MklPNDFrZHMwSDZFSGJRamRFYmFFb2xFcmRRTzNick03K1FLQjZHK25jQjJRTzZJM1Roc2lVU2lWdXEKN3Y1YXVkdTRGQW9hajA3b095QjNSQUllQzBrb2xicU4yejlKVHN3RkJBb0hSbzNKOUdudkE3RUVFUFlIQndJSkszVzZhZHdySjJZQwpnVUNnVUV3SngwSHAzQ215ZUpCQkU4ZmtEcHVvVHZHclpRS0JRUUtiK1VCc0NkeW0rbmNjVVZETDRsV1l2RTZWVHZFcmgvbUVFRUZDCjM4UE93MGIzQ25Jb3F2TDVCN1E1cjJsanQxU1A5YXRuKzBJSUtOcGNRQUE1MjUwYjZkc3B5S0tEaTEwYnc5dHlMZHU2by9vclIvdUMKQ0NnajhXeXYyQTBBM1BjY2lpaWlxc3ZpOGdFVFJtT1NoK2lzbis0SUt0RjVGemcwRnhjVzZOSDQ3amtVVVVVU3E4dnVSM292SmxBZgoxS3ovQUpnb1lqSTRBTkVzdm00SnFhTnoyQ09seUtLS0tLcVMrRWpnSENDUDI0MWEvd0E4TWJwSFJ4dFkyeFB1Z2dvd1NRTmgyU04wCldsRkZPUlJSUlJSVmVYM0l0SjRIeVdJb214dHNXTmtFRkhHWEpyUTBkd2dGRmdUb25KMGJ3bkFoRmJFb1Y1bkpsQWxSeE1qYnJac2sKSm9KVElKSEtPc0FnQVBvOWg5bkpBUUlQMGpwR05UclFDZGFrUnN6STJaa0xrNFZXZDhvMGtrYkdDR3ZiTkFZeXlhUnFqc2dvRUVkNAp2VDNPS0tLS0tLMlVFZnR4Z2dsWHovWFdzR01rTmMyV0l4dUNZOXpVeDRjTzJYSW5SeUtLS0tLcVJlY2puQnJhVXBlOVgvUUtyTnNuCnNEMmxwYVFtcHJ0K3p1aWVoeUtLS0syM1VFZnR4M3BObVVUdE1yL29FRkJMNXRuajhnRTFCTk80N2hUa1VVVlZpOG5FZ0NaNWtmVS8KRXl2SUlLSjVZNEVFU004WE4wQjJQY0tjaWlnMHVMR0JqYmNtemRsV0g5eXUrZ1FRVmQrNGUzeUExYjZkeHdSUlZlTFlPY0dpUnhlNQpWaC9jcm5vRUVFdytKQjNEaHNkRzkwb2hSUitUbFprM0syVlVmMnEyUDRCQkJCUkg4UEc0MGIzU3ZFa3RhR2lWL2cwcmJTb1A1S3lOCjR3RUFnZ0V3N0ZiYkZEMDdyRzdJa0FTT0xpUXRsc3FvL2lwaHZHQWdnRTBhTk80Y1B5QjNtdDBsZHVpRVF0bHNvQnRHaU54c2dFQWcKTkdGTzlHanV0Ym85eUlSQ0lXeUEzSUd3MGticzhCQWFqMTdvR2puYmFrSWhiS0p1NzlabTdvRG9IZEEwSjJSNkNFUW9XOUJHNEkyTwpyUjNpZXZaTkd3NkNBVVdrTFlvTlBlMzdEUnVmcm1EOGZXZ2JuNjREYjY0RDYzWkFmNlEvLzlvQUNBRURBQUVGQVB0RWxwalY4eHliCmRVYzhiL3E3RSs1NkliYm1vRU9IMDltVHhhZXF2WU1aQkJIMDA3L04vWFRuL1AwcEc0bXJ1WjJBU0RESUpJK2trQVMzVHY4QUltM2kKdUhjRUVkamZaUHNzYW1TTmVGTlZEazVwYWVrRGRVM2VMdW0zUDV1MXB6YkhyZklHQ1NWejBVSEZwaHRCMmtzTFpCTEc2TjJyVzdvTgpRL0JhN3licllmNFJ1YjBOSkJhZkp2VEk4TURpU1NpanBEWkxFMXdjSkkydmJOQzZJb0RkTmFnRnNxNS9qclpkdTl3VGh0MFZqdkQwCkU3S1IzazRvbzlFTTdvekhJMlJyMk5lMmFCMGJtdFFDQVd5Z096OVhIY2tKelVSdHJDendqNkpqczBvb285TVVybzNSeU5rYkl4cjIKdWpMSEFJRFJuNGRwSWRtRUloRUo0MHJzODVYdThXVlp5RHJQNkZGRkhxaGxkRzVqdzlza1llTmlEcUR1Rk4rcUlSQ2NFZldqSHN5NgovWmdLaWY1eDZXUFFvb285VFIrWVhsaEJCRXNlNkdyUDFVMmhSUkM5c3VlMW9hMnhKNXlLbWQ0OUp4dTBvbzliQWdvWCtKVWpQRTZSCi9xcGZWRkZGVlkvemFsOEk5S1EvcjBjTnc0YkVvOWJBZ2dvbjdnamNiYkZSK2lrL1lvb29OTG5OQWFMTXZ1U2FWMitNV3RpTkZIcWIKNnRDQ0NINExUdUh0MFpvLzlpaWlvV2JDekpzMTNxb0kvT1RvSTNFMFJZVDFNOVdvSUlKaDJLSTJMTkhlcFJVYlBJdmNHdGVTNHlEUwpwRjRNNlhORGhOQzZNOU1hQ0NDQ0NhZHc0SnZvbmVwUWFYRUFBU3Y4aVZJRlZnOXgzV1FDSnFoUkJIUkdnZ2dnZ21uWW9EWUozcnR1ClFBQksvZEZGTmlNam1NYXh2WmtoWklwS2J3bk5MU28wRUVFRU5BZnhvUnVRTms5NktLYkc1NVl3TUhjY3hyZytsRTVmRWthdmJlRUUKRUVBVUdsQWJkRG5JcndjVUlRZ0FCL281MHJBak9GN3Jpdk55RGlnNG9IZlVuWmZnaDdkbDV1Q0V3UUlJN3BjR2lTODBMMzVKRUVFRQpFTkFOaG8vMER0bCtDSHRMU1VIdWFZcG12N2t0dHJWSkk5NVVhQ0NDQ0NhTnltbjhwNktZN1l1YUhCd0lKVG5GcHJXUklPeEpLMk1TCnp2azZHZXJVRUVFRTBiQnhUZlZQUlJVYjl4T3pjRlNGTkpCZ21Fck9xYWNNVG5GeDZHK3JTZ2dnb3h1VVR1Vytxa1JSUWNXa0VFVHMKOEhQUDVVRXZ0djZaNXZFSHJZVUVFUHltallTTzBiNnFUUW9xQjZuajgyTzlkS3ovQUNpMWtmNE5jU1NldU1vSUtGdjRKQUJPNVRQMgpVdWhSUWNXa0VFVzR2Q1RTa2Y0YXpPOG5GRkhxWWZ5MHFKbm01U3YzT2tmN0tiMFJSUktxeWJ0dHgrY1dsSWZ3MGNkbWxGRkhyakJjCldNREd5djhBRWF4ZnNwdjFSS0tjVkJMNFRLVm5oSXE3ZkdMU1Q5Q2lpajFiRW10QjdiWE9EUTU1YzRIV0gwVW8vZ1NpVVNublNCL24KSGRaK1lZL04rcnh1MG9vbzlWV3Y0NlR6aDdnVUN0MXVvUi9CRWJoRXB4VGp1VlJlckxQS0t0RDRNNkpHN09LS0tQUldyYVc3R3dhZAprMG9GYjZBYkRTVWVMeVU1MnRkL2pMMVRNOGdVVVVkYTliZlN6WTlzSGNsTmNnVnVvUjVTYTIyL2h6dWlOdmsvcm1pUlJSMGdyYmFUCnppTU9KSjFEa0hLbzM4YXVhSENhTjBiOWFjVzd1eExCdW5BZ2hqbkdHdTFtazg0akRuRng2UVNvV2VFZlJMRTJScjZjclQ3TXFpcVAKY1d0RFIyWHNhOE1ZMWdVOWdNUkpKNnFzZm5MOUxZbmNDZXhUajhXZlMyMkk5Y0VSa2VCc1BwWHREbXZhV2s5SUJKZ2hFYlBwN0VQbQpDT2dBazE2NFlQcVphN1hwOEVqVjdiMHlySTVSUU1qL0FOSWYvOW9BQ0FFQkFBRUZBUDhBd2VYTmFKTXZpNG5mODNpRkhsc1pLNXJtCnVIM2R6bXNibHVZd3dtNWxNaGVkcld2M2Fwbzh6dVJMSDVySDVFZmRKcG9vSXM5eU9mSnZIVzF6bU94UExaNjZyMllMVVgzRWtBY24KenpyODQ3V015dHZHVFl2SzFzbkI5dzVkbURVckR1VWJ0aWhZeE9WZ3lkYjdkWW5qclFaQzdKZnVEdTQzSVQ0NjFSdXdYcTMyM211UgpNVllJZDdqMlhkanJUU0hEN1dUc003ZE43S0Q2RGltV004WDJ1KzJkOUt4V3NWWlI5QlZzeVZMRksxSGNyZDJTU09KbDNsOUNBeTh6CnlMaTNtT1dEcUhNS2M1amtaS3o2aklZdW5rWXN4eHE1alQ5QnhISSszTDNNbGs2Mk5neWVZdVpLVG94T2J0NHVTaGZyNUN2OUp1TjkKU0FSbXVKUldGTkJMWGs3b0Nna2ZCTlRzc3QxZTFkdVEwcTJSeUUrUnM5V0V5MG1MdHh5TWxqK2h0M2F0S0xKODVKTDh2bEpMR0g1bQoxeWpsamxacmxjTlR5a1dUeEZ2R1M5c0JCcUFYRXJuOGUxeVhLbTdiN0hEc21aSXUrU0dqTjh6cjFUYnZXNzBvUVFXS3pWN0Z2eE9lCnBaUm10bXRCYWh6bkc1OGM3c2dJQkFJQlk2eWFkMXBEaDJPUTVBMHFCSFp4ZHgxSElBaHc3dHUzWHBRWjdsVnJKdUNDQ0NDQ1k5OGIKOEp5N2ROYzE3ZEhOYTRaN2kvdHJickFRQ0FRQzJXMjZ3RnI1T043SElidnk4aVFpT3pnTFB5c1QzTDkrdGo2MmJ6dHJNV0FnZ2dnZwpocmhlUTJzWTZsZXJYNE5jL3dBYWJZRG11YTdvQVRRZ0VBdGx0cHhXejRXZXZKMmhVb25jb2hFSWpzY0ttOHFYYmxsamhqNUZucGN4CmJRUVFRUVE2Y2ZrYldPbncrYnE1U0xYUDhkWmVEMlBqZm9BbWhBSUJBYWJMWlkrZjQxMEhjZFhMTE96Q0VRaUVRaU92aE1tMW50ODQKemhjNElJSUlJSUlkVUU4dGVYQmNqaXlEZGMvZ0dYMlBqZkc5TkNBUUNBMEExMldNbitSUTZzNVkrUms5a1FpRVFuQkhxNFZWOGEvYQp5MlFaamNmTk5KUE1FRUVFRUVFT3Rybk1keC9rb3NkSElNQzI4endjMXdDQVFDQ0EwMld5MlhHSnZLcDB6eUNLRnpqSTdRaEVJaE9IClRzU2NSVStIalUxN1hkbm4rUUpjTkFnZ2dnaDJSK0Z4N2tmbDBjaHdRc0FCQUlJRFFCYmE4YWw4THZUbjV2YXhtMmhSUkNJVGdqMFkKS244ektLZVZzTU9KNUJOU3Z4U01sajYrUlcvbVprYUJCQkJCRHQ4ZDVGdjBjaHdudGtJRFFCYkxiWEZ5KzFrT25sTXUwV3lJMElSUgpDSVRoMGNOcGVFSzVaYytQaTF4RExscitxVWtSVGt1bkNDQ0NDQ0NIYkM0NXlEM05TQTRaekVHaktnRU9saml4OGJ2T1BvNUxKNTNpCmlFUm9VVVFuQkhTT04wc2xHcTJuVVhMcnZ2NUZSU3ZobHgxeHQ2bDB6LzRaZjh3UVFRUVFRUTdqZHdlUFp6NUxOSjRJN0VXUng4bVAKc2dJZE95eGtudVVPak1TZTVrdENpaWlpRVFuRFRpZEQ1RjlXN0RLdGFlVjg4Mm5DYlpkRDB6LzRaZjhBTUVFRUVFRU82MEpoYzEyRAp6QXZ3NlpLaEhmclNSU1F5NjdhOGZmNVkvVW5ZV1grNVowS0kwSVJSQ2NGc3NEUStEamx6Rzk3ZGJYaVV4aXpIVE4vaGwvekJCQkJCCkJEdUJOQ0FVRTB0ZVhGNUdMSVY5TTlqUGtSanE0MC8raldaM2hENjlCUlJSUkNjRngvSC9BRGNpbk9EVzVpOGIrUTF3RGkzTTlQcXMKdldOWEtJSUlJSUlkeG9UUWdnc2ZkbG9XSzlpS3pEcG5NYjhTY2RHeTQyN2FYWEpQOEtHM1FVUWlpaW5MajJQK0ZRWEtjaDhUSDlHQwpiNVpqcTUzUzluS0lJSUlJSWRZNldoTlFRUVdEeVpwVEFnaFdhOGRtQ3pXa3F6OUhIbmJYZGMyN3h4dWhSMEtLS0t3V1ArZGZSSUF6CjJRTi9JZEhGb3ZjelhWekhIZk54QVFRUVFRUTdZVFFnZ2dndGx4L0ptUm1tY3gveUlCMFlRK09RMTVBN2FocVVVVVVWc1NjTmp4UXAKTGsyUytIUjZlRTEvS2ZxZTFyMjV6R3V4bVRDQ0NDQ0hiQ2FFRUVFRUZHOThiOGRlWmRyYVplajhTeXR0TVNkc2hyeU0vd0RxbzZGRgpGRkZjY3gzeUxLZTlzYk14ZmRrTHZUeGFwOGJFOWZNY09iMUVJSUlJZHhxYWdnZ2dnZ3NYZWRTc3RjSE5XUXFOdVZpMXpITFpZNDdYCnRlUm4rdlFvb29vcXZYa3RUMUswZFN1dVU1THdpZUVlaWhVZGR1UnNiR3pySUJIS2NJY1pkQ0NDSGNZbW9JSUlJSWFZQy81czB6dEwKMjVkS2Y0dDY4alA4am9VVVVVVngvRy9HaFYrNUhTcTJKcExFemdqMGNOeDNheU9QZ3lOVElZK2ZIV3dnaDBEckNhRUVFRUVFRUVGRApLK0dXcFpaYXJxekF5eEJKRStLUlZmOEFkYThoUDk1UjBLS0t3ZU4rWE92UlovSmZOc2xPQ090U3JKYnMxSzBkU3Qycy9oSXN2Vm5yCnpWcGdoMndtb0lJSUlJSUlhWU83N0UrbWVxYk9WTWIydGVRZjdvbzZGRlU2Y3QyeFhyeFZvVnlMS2ZIaTIyUlRrN1hpV0s5cUx1Y2cKNC9GbFlwNjgxYVlkc0pxQ0NDQ0NDQ0NDRzRPTnRpM1ZWaUZzOE1rYm9wTWEzeXZhNS84QTNaUlIwWkcrVitNeDdLTUN5TitPaFdtbAprbWxLS2NuYVlQRk95VnhyV3NiM2MxZ3EyV2l2WSsxajUrMDFOUVFRUVFRUVFRUVdJdC9HdGFaeXQ0eTRkbmxlMXovKzZSUld4S3crCkwrS3hUVFJ3UlpHOUpmc0ZGRk9UbFhyeTJac1ZqWXNiVTc5L0hWTWpCbU9PM01ZN3N0VFVFRUVFRUVOQWhwaTdYeWFxdTF4WXJZS00KKzlyeUFmM29vckQ0cncwSkFHYXlodVNGRkZGT1RnU2VPNFFVWXZvWE5hNFpmaUVNNnNWcDZzdlcxTlFRUVFRUVFRUVEwdzluMkxXawpGWnNEOWVRRCthS3hHSzh0YzVsUzhsRkZGRk9YSGNGNGZTM2FGTy9Ia3VHMklsTERMQkowdFRVRUVFRUVFRUVFTkJ1RFJzQ3pXNmVRCk4vZ3NYaU45Y3psL2JDS0tLS0t3Zkg5ajlQYm8wN3JMM0MyRlhNWGtLSkdnVEUxQkJCQkJCQkJEVUxCMlBDWHB6clM2dGpjUUk5Y3YKbC9hUlJSUlJVTUUxaVhFNENLbWZxaUFSYzQzaWJhdDhOdHhxempNaFVMTmtFRUVFRUVFRUVFTklLMDlnMHNON0wra2dIWEtaZnhSUgpSUld4SnBjZHQyRlVwVnFVZjE5bkQ0eTBwdUpVbktYaXQ5aWt3ZVdpVHFkeU5FT0NEZ2c0Sm9KVWRXMDlSNGpJdlVYSDVTb01QUmhRCkFhT3hscjFvby9oRk5nbmtVV0d5VXFyOFpDcTBLbFFmWmlBVVk0eWhIR0VBQjN5QVY0dC84Y3kzS3NMMjNhYmsxelhEN1RKTkZFSk0KM2pJMC9rbE1KM0pYRmY4QTBkb3Ivd0NndUljZ3RwdklKVXpQd0ZSWlNqS2dRNGRkMmpEY2l0MVphc3JYT1lZc3RrWVZYNU1RcXVRcAoyeDlpMzJWck80eXFiSEs1Q3BzeGs1MGY1RUlJSUlJYUJSUnVsa2hpYkRGMDM4bExVdlY3RVZtSlhhVVYyRzFXbHF6RkZlaHA4Z3UxCmxSeWRPKzM2NjNmcDBtM09ZQldjbGZ1bHV3QVFRUVFRUVFRMEN3ZGJ5azZzczd5djFMazFPV3JhaXRSTEk0K085RE5GSkRLVVVVSE8KWS9HY21MU3g3SHQrcXY1akg0OFpEbHQyd255U1N2YW1vSUlJSUlJSUlJSUpyUzUxT3VLMWRUMldReWRGNTNsY0twWFphVTBFOFZpSgpaakdDNUU0RUVvb29yR1ptempYMHIxYTlCOVBmeWxISE15WExidHBGeGM3UnFhZ2dnZ2dnZ2dnaHBoS3Z1Mk5NaGI5eklOUGszUXF3CmQ1eWlzWGtYVXBtdWE1cTVCak5rVVVVVTVVc2haeDgrTHlsYkp3ZlNUencxNHNyekZ6bEpMTE5KME5UVUVFRU5BZ2dnZ2dDVFFyQ3IKV1dRc2l0VkpKVkovdVZOSGVraDNrS0tLd1dTOFhJZ09HWXh4b1dTaWluSjZwWGJGR3hpc3JCazYvd0JGbU9UVThjc2hsTHVTbDZnbQpvSUlJSUlJSUlJTEIxUGVzYVp5ejdrNndyL0tqbzc5WGZzVVVWdVFjUmtSZHJxL1RqdTFwNHBJSlNpbkoybVB2ejQrelF2UVg2M2ZuCm5ocnhacmxzMWxldllDYWdnZ2dnZ2dob3hybnVwVlcxYXl0V0cxcTdudWU1WUIyOWZSMzZ1L1k2RkZVcmo2Vm1LVmswYTVKamZjaUsKS2NuYTRETHV4dHRybXViM2NwbHFtTGd5dVp1WldYdE1UVUVFRUVFRUVGZ0tYdVNhWjYzNVNhY2VkcTc5WGZzZENpaXVPWkR4ZWlBNApaZWdjZmNLY2owY1J5cG5nN21kNUJYeE1WcTVZdXpqdHRLYVVFRUVOQWdxOEw3RTFlQmxlRldyRGEwRDVIU3YwNDhmN3RIZnEvd0RaCkZGSFJyM3h2eDF4dDJvczVqL25VaW5GSG94OXg5RzVGSXlhUHRjaTVERmlZcFo1YkVvUTdiU21vSUlJSUlJTGo5SDI0OU0vYzg1ZE4KMXg0Lyt4bzc5WC91aWlqb1Z4Ni84YTVweVRIL0FCTHJqMWNSdS9JeHZaeitjaHhGV2V4TlptQ0NIYkNhVUVFRUVOTVhTZGR0TmFHdApWNjAycFdjOXozTGRicmp2KzUwZCtzbitUZEZGRkZGYmxZaThMMUpaaWcyL1JlQ0QwOE5zKzNrdXhrTDBHUHFaTEkyTW5jQ0NDSGNhClUwb0lJSUpvTGppYUFvMWRNNWUrVFo2T09EKy9RK2szNG02Q2lpdU8zdmpYdE9VNC93Q0xmNmNGS1lzdjJPWFpzNUM2RUVFRU80MHAKcFFRUVFYSE1kN2o5TXhmRk9yMDhiSDg5YlEydEk2bEZGYmtIRlhSZW9yUDBQblk3cHg1SXY5ZktzdC94dU1CSlFRUVFRN2dUU2dnZwpzYlJmZnRSUnNpalQzdFl6STNYWGJYUnV1Tk4vcjF5QThieDFLS0tLSzRyZTlxMXB5Q2o4TEo5R05iNVpEcjVma3ZuWmNJSUlJSWQxCnBUU2dtTmM5Mkl4emNmVjA1RmtkaDFjY2J0UzF5N2ZISmFGRkZGRkVxS1o4RTFhZGxtdXVYVWZmbzlISG9mZXpQVms3WXBZOXozU1AKQ0NDQ0NDSGNhVTBvRmNheFhpTk1sZVpScXZrZksvWGZYQnM4Y2JybjIrT1NSUlJPaFJLY1U0cmg5NzNLeW5oWlBEYWdmV3NhOExyZQpkN3E1elo5bkREUUlJSUlJZHdKcFdCeEp5RTRBQVRuQnJjdGtUZnREcTMvRkJudDB0ZVROMnVyZEhRb29sT0tjVmc3dndzbHB6Q243Ck43WGlWUDQrTDZ2K3c1UDZob0VFRUVFTzdqS0UyUXMxYXNOU3ZweVRLYkJBOVVUUytWamZGdXZLV2ZqZEVvbEZGRW9sT0tLM1dEdWYKTnhpNVBUK1ZpdEtOUjkyNUZHeUtQcS83RC95RFFJSUlJSWR5dkJMWm14R0xpeGxYVE1aTnVPcXVlNTd0QWROOWNUSDd1UjZPU3hsMgpQM1IwSlJLSlJLY2RlR1hQR1ZQWUpHWGE1cTIxdzNHbHJldi9BTENpM3FvSUlJSUlJSWRwclhPZHg3Q054OE9sbXpGVmd2MzVjaGFCClExM1crbTY0MUY1M2VqTFErOWp0OXdpVVVTaVU0bzY0dTJhZVFCQkM1alU5bkk0MmhMa2JrRUVkZUhyNWxWTmpCQkJCQkJCQkJEdGMKYXdIc04wSkFISU16OCtjRkFvSG8zVzYzWEY0Zkd0MFBhSE5tak1VeE9oS0pSS0o2Y0JiK1hpbHpDcjcyTjQzaC93RGpxdllzUXRuZwp0MW4xTFEwQ0NDQ0NIWjQxeDd6T3ZKODVzZ1Uwb0ZBb0ZicmZVbjhZZUQyTWIwOGdnOWpLSWxFb2xPUFZ3cTMvQUNSYTF3N1hQTVdZCnJRMENDQ0NDQ0hYeHZqcHNFQUFhY2l6amFFUkpKVFNnVUN0MXZwdXQxWGlNMWhyUTF2VHl5dHZEdWlVU25GRTlXQXRmRnkzY3llUGgKeVZHM1ZtcDJRZ2dnZ2dnaDFjZDQ0NjBRQUJwbXN4Rmk2ODA4dGlYUUZBb0ZBb0ZicmZUamNIdlpMcXlOVVc2Ujhta2xFb25ycnNkSgpZQTJIYzVsZ0RkZ0NDQ0NDQ0NIVHgzalJuUUFBMHltVHI0eXRkdXozckhRQ2c1QW9GQXJkYnJpbGZ4cTlmSmFScTVBbEU5ampOWDVPClg3M0x1TkdzOUJCQkJCRFVBazhlNHZzZGNoa0srT3JaSEkyTWxaNmdVQ2dVQ2dWK1NzZFdGV2oxNXJIRElVWGh6WGRqaHRIMnF2ZWMKMXJtOG40bytrNElJSUlJSUtPT1NXVGovQUJobExvdjM2K1ByNVRLMk1uWjdBS0JRSzNXRXJmTHlmWjVUaGkwOWVOb1M1QzVCREhYaAo3NUFJNUZ3M3pKYTVqZ2dnZ3FGQzFrSjhMeCtyaW1hNURJVnNkWHl1V3M1U3gyOTBDdUgxZjYreVFIRE84WmtnZDAxcTA5dWJCNGFMCkZWL29zM3hxamxoazhOZnhVZ1FXRTQ1Y3lycUdPcVk2RFhKNVNyaksrU3lsckoyTzYwRnpzWFVGT2gyOGp4ekhYelo0YmtHRjNHYzQKMHQ0M20zR253dTA4NC9HVXNkSDlKTkRGUEhsdUR4dldFNFl5SXRhMXJkY3htNnVKaHY1Q3prTEhlNDVTK1hrL3RtZTVKQmpXMkxFOQpxYnY4Um8reFIrMUVob3ozTGdFWEZ4NzlLcyszYWhpWkRGOXE1eExkamdDSDBIRHNmK2Z0ZklhUHpzU0VFTzlUcXlYTE5TdEhVci9iCk9SWTQ0L0tJZDdpV0orUEI5dDVkaS9tNDhJSWR6ajJJT1N0dEFhUHRwQWNPUjRsMk15Q0NIYW9VWjc5bkgwWWNmViszNW5GUlpXbFkKZ2xyVGhEczFxMDFxYkNZYUhGVi91UEplUE55Y1QyUGpmMktkS3plbnd1RGd4VVAzUFBjYWd5amJsSzFSbUhWaWVOWHNpY2ZqS2VOaAorNjI2Vlc3RmU0TTBtZmpPY2dQL0FCR1dDaXdHWmxOVGhXUmxPTzR6aTZCLy9Ebi8yZ0FJQVFJQ0JqOEEvc1hEOEhrcXFmTFF6dlF1ClE1V0tCenVhODNESzVETG15TXhjSnpQTFFLZ2JqVDF0Y2VuQWh4b3FJVU81RUc0RG1MSVptOUZRNURvb2hiaFVYR25wWTBhM1lLSEoKYlRRMmJoUjNuYU9oTmpSKzI3dVd2SjdUVWVTTFRpaTA0V0g2ck5BTGdBVU11VURoVUlPR0szaXJhNldPK3F4M1pjaWFsUUZUeXUwMApkNXFCeFJiM2FKMzFXUDF0M0dnUkpVVGJIa3djUklvUEZXVjBST2JySDYyUXdGU29DUUNnUGFPWEFQdGZJL2tpRFFpQ0RjaWJIOW5rCnRvN1RrZzFxMk43VGNoeXJYWTBPb3RJYUpRRVN0cmUwNW9zWVo0bTNwbW9EalNrcFRYdEttTEpBbFNZZTJTajl4ME9qVnRZSUM1c1oKSHE3NEtRaXZhUnJKUmNZOU1GQWZqVXpCU0lQS1RLazJPcWxBTDNMM2xlNk9vVGk1b0FiaUxkenFSZ3NITmNvdDlwcDBVbkh0bW9PRQpPb1VSUGp5VmI3VzQxT3FJR0ZiR2pOeTJ1bXcrQ2daZ3FHQm9iSkxyeEpjSGNhTW4yNEl1TkFJcjdzZm05VmpOVFovRzZueW90S0lPCkZzNjhvRzQxT3FEQlYxZEZETnBzWjIyd1B1YlZiaFVjdHZORythSk9DTHU3Uk43YkdkdG9QZW9qRmREeWdBcVVHakJiQlYxZExHYTIKTTdibTA0VTVYZWFtaUxqUUl1T05qYkc2bTRDbzhuT2dzMkRDdG82QTJOK3E3REphY2pBS0FYVTB1T09RczBOMFdRNURxb2xSdU9PWgpzZHBmang0bXlBcGRIV2RoR2Q2SEhpYklDN0JBWlduclBsWVhoMG5jQnk1c201QlF1UjVZQy9UOFdqL2NuLy9hQUFnQkF3SUdQd0Q4CklnUFVlbEY3V3IxTjdsSXp5TmViTEdtV0p6dTdYK3B1ZUlRSU1RZVlnS3U4cjhETmhyMDZxSW1EeTVPQWtPQi9FNC9UOE9XZ29qMU4KOGVBQ0toQjJPT3Q0a21BQ2g5c1FINmlvN3lvZmNtUDFCUkV3ZUROUUhxMFVXbXpjejB1eXdLZ1JBaS90TkgrZDdZMCtsdmlibjhabwpmYnJ3SjF5VXpMS3lJTUN0cjVIUEN5Y2pnVkIzWWJ3SXdtZzRZaU53d3E2UXVnakF4UUl4RWIzWEJSTjNhNzFOOFFvdE1RVnRjRkF6CkJvYnhINlQ1M0lmcEhpYnpla3JzVkcvS2JjUXR6U2kxd2lDb0dZTkRkaG1MaE9aamVhM0lYZGVERnZhTTF1Yi9BSVJhNWJUY0I2MnUKMGgzM21qQVRQWW5PeUMyT01uVTF1RGhSYjJqTkJ6Y1YxRkNvR291QTJRek40dlB6U0dnUVlQbW1kQlkxMllucmFPSEVVTlFnUk1GYgpoVVZ1Q3dDNkdqNWlnMFVhSUluQVNHZ3NJeWRiSExpUVB0UGhaRVVOMGFYVDl3NkQ4MFlWZDZSYVRtNjBqTkVIRGliVGhSUUtnYkRyCmVEUmlnQlFJL3BiSVd0SFNQZmMzanQ0a1FvcU5oc056Y2F1OGxzRlhWMHREY0tuUzdBcjlwcHhOYklJMkcySm9FU1VTYW0zY2ZjL3kKdkVHWUt6Ym54WTJteUN5QVhRVStOc1Q3VzE2OU9CQXpDajl2L240S0I0eFVBb0JiUlRHM2FPMDVJTmJRY0wxQ2VZcW9zTzhlS2dRUQpldkdnTFlDbUpVQi9uaXdjQTdWZW1MUEVLUkR2QXFiWGVmbGNvcDNZQ3lRWHFNZWdVQkwrajV1N3BxVGU5WUJWVlZXL0lyMUR0Q2lECkhqUkpnT3Fnd2JqbWFMMUdXUWtPRUYwV3FoWkZwK0NoUjJYRWd6MUhQQlJjWThEU3cyQ3lCVUVRYWl5SU1DRnRkSjQ4ZURGeG5nTVYKT1RjaHc0V2kyQnFGdUZSWFMwRUdCQ2o4dzl3dndiTjNraVNZazhLT1ZrVUxCYUNNRkVZcm9aaTBIQXlkcGUydDl4OE9IQUtDaFlMQgpjTERxRVFLaVl1TjZlbnV1Unh3VVR3OXh4b29sUk9OZ3NGd09HQ0JGRE5SRkh6K05yaCs2NGNoTGg5Qld6YUtDdXRvc0d0MHNQeStSClJJcXoxRDg3WEg5MXBQRERSVW9OQ2xVMHVIU3p0dWc0SDBudHNjM0l5MHNhTTU5OXA0VUJPS2lmY2E5T2lKTkFpNDNDYkQzM211eGgKQTZoTmZuSW9Od3FkTGg0WDhqeDZ2bEdWbTFwOUxmRTNSMW5ZUm5lY3ovWWZtbmRQVjNLSjl6cTNTT0FQdVBIMGo4N1A0MkdaOXh5NgpYZ01oQzF3N2UrNjA5WUh0dnhGUmZEM2pSdnhzMnQ5NThGRTNXaktmZGNEeGhJM1d0elBBM043UmREdnVDZURmalpBVGNhQkVreEp2Ck9mOEE2aTRXbWhraTA5aHpGdy9jTkd5R3ZCaTJ1U2dSQlFhSWxSUHFkNVdRRTNIRExWRWt4SnZ0YjBucmRnN3NPSVVodkhUNEwyUC8KQU9Tb3Y5QThVR3RFQU9GQndVR2l6YTJidkpSTXliNHliNmoyY3NXTmxtZUR1TlgrWExCNDBQQUF3cWRGQWNzV25GRnB3dkFBUkpVUAptUHVQTWJtKzRlTjJBbVZ1ZDcvTG1vajB1VTJrNlRYdGQzS1kyanI4RktaelA5SWYvOW9BQ0FFQkFRWS9BUDhBZ2ZWaUFOcHQyWk1WCkVyYkM0dC8reUgrc1c3TWVLaVp0Z1lXcXBCRzYvd0RHQ3pFS292Sk9nV01QMjVSTTR1TXJkd2RHMnhPSm5ad2ZVclJmNlJrQTRlZDQKNmFnVFR3RzZ3WEdSaWRQYlhoYjBHMzBKUjh6WEcxekRxL0ZXbW1ZSkdncXpIUUJab0lDWThHRGN1Z3Z2YjBaZ01wS3NMd3dOQ0xMRApqNnpSYUJLTyt2VHRzczBEaVNOdEREOFNxYmdOTmpoTU9hWVdJMEpIK1JocjZNMzh5QnFvZS9FZTZ3c0pZRFJoMzR6M2xQNGlNRkExCko1eHhFYVZUODg2dUl3N2RsaHBHcGhzTmhMR2FPTHBJOWFuOFBrbmxORWpVc3g2TFM0cVEzeUc0YkYxRFBMaUlUb3VkZFRMc05reE0KQnFqQzhhd2RZUDRkSGdJenhUY1VsUFlHcnI1Z0VrUDhhVTBjZXlkVFdES2FnM2dqOE1xZEZwNXExUU4yRStGYnVZbkFUTldTSVZpSgowc216cS9ESmt3d0JuWkNFQk5CVTJNV0pSbzVCcERDL21NZUlpTkhqTlJ2M1dqeEVacXNncjBIV004WGtZSWd2TEUwRmltSFZzUXcxCmk1ZkNiZlNpampHK3JlaXdMTEV3MWpza2Vld1RGb2NPNTlidko0ZFZnOGJCMGE4TURVSG5QeThWR0c5bHhjeTlCc1pZNno0WDJ3TDEKK0ljeGJBU0hoazRvdmkxak9tYWMzbTVFSGVZN0JZbVp1ekVEd3dyM1IwN2NrZGdsNENlT0VtNzlPdzJYRVlkcXFkSTFxZGg1clRYawpFRVZCMGcyYkVmYjZSemFXaTBJM1JzczBVeUZKRk5HVmhRNTlKb3pSNHlHVTlGbzhRbWlSUWV2WG0zeEV4b2lEckoxQVdiRVRIVGNpCmFsWFlNc1BlWUhvSmszYmVrV1dTTTlwSEFaV0dzSG1SbHhVcXhJTmJHbmdzWS90c2QyajUwbm1YMDJHSmJGU2ZPRjRJTkFQMDZMTEQKOXpIWk9nVHFMdjFEVllTUk1IUnJ3eW1vT1IyWmw3TW83a283dzlJdDJKMXFoN2tvN3JEUHk0RnozZU9Qb09rWnN3Um4rUEFhQ21obgoxbk12OXZsTldpNG9xK3lkSTZ1WUVrMEEwazJiRC9icVR6aTR5LzQxUG5zWnNYSzByblJYUU9nYXNpc0RkcUk5NkZ1NmZSYWlINWM0CjcwTGFlcmJrTkRpRUVrYmFRYkdlQ3N1RU92MWsrTFBRNGdhRmFqZkNiallNTHdSVUhNc0VOSnB1Q1BkWFNlb1pxSEVqUXJBTnZVM0cKd1lHb040T2ViRVlseEhFbWttelFZY21EQjFwMlJjemozdlJsaVNOaXJxYXF3TkNEWmNOOXpORG9YRWF2MTJESVF5bThFWGc4cFZoVgpUY1FkQnMyTCszclZOTWtBMGpldWVqN1JxOFgwMi9UbVhWVFdPRDZhOVBySE40ZVFtckt2WWJwUzd5WjE4VmlXN0VhRHJKMUFiN0Y1CkNVZ1UvU2hHaFJ0TzA1b1J2V1hDNjR6cFhldGhQaG5Eb2RJMWc3Q01oc1hnVkN6NlhpRndmbzMyS3NDR0Z4QjBnNXlYREUzU0R0TDAKcnB6RTArdFZQWitJM0MxV05TYnlkNTA1dWVEL0FMY2dZZnJINVp4cFpXQ3hvQ3pNZFFGajJhcmhJaVJDbTMzajA1d1RZWjZIMWtQZApZYkNMY0I3RTZqamlPa2J4dEdRMkt3b0NZb0RpWFFKUHpzVWNGWFUwWlRwQnpjRTJwV0Fib054dFVhRGx3NFFIdkV5T055NlBIbk1UCkZ0UU40RFR6NXovMU9IYmhGR3hCQjE2a3p5elFzVWtRMVZoWVFZaWtlTEhnZmVNZzRqRGdMaWxIVTQySGZZbzRLdXBveW5TRG00WmEKMUpVQTlJdXk1aURWWTZScituVDR6bko4V1JmSXdSVHVXODV1YkZ2Nmk4QTJzZTZMUE5LZTFKSXhaaWRwejRaU1ZaVFVFWEVHeTRQSApNQk5vamxOd2ZjZCtRY1RoaFRGS0x3UDhnSG5zVllFTURRZzZRYzFKQ1RmRzl3M05mbFBJZENLU2VvV2FSdExrc2YxR3Vib05KdGg0CktVWUtDM3hOeEhrUFpJTkRRMDI1bUQ3Y2h1SDFaUVBBb1BNYWpUWmNGam00dEVVeDE3bXlEamNLdjFsdmtRZXVOdlRtbmkxU0o0MXkKcGFHaGtvZy9VYVp5R0lpcUtlMi93cmZ5UEt4b3FLV0o2Qlo1WkNXdzJJY3RLbXp0SHZMMFdXV05neU9BVllhQ0RtTVZMV3FoK3dudwpyZHpOY0RqV3YwUlNuL1MyUTJPd3E4QnZtakdyM2htWUgxZHJzbnJ5b0lSNnpGaitrZm5uSmNhd3ZrUFlUNFJlZkh5TkVwbytJSWpIClJwYnhjbi9yWm00V3FZQ2RSMXJsdVJwQ2tqd1dsWTZTN0UrSG1pNEhHTng2SXBENjN1bmZ5a0VWQnVJTnZuUWorTklidmNZNnVqTUsKNDBxUWZBYksvdEFIdzVLSi93QnRQOVIvTE5yR2dxemtLbzNtMFdHWFJHb0IzbldmRHlERHFhcGgxb2ZpYTg4aVN4bnN1aERLUnRGbwpjVXYrUmFrYkdGeEhoeXBQaGJ5V2srSnZMelNvdU5oZzhVMzExSEE1OWNEejhyUXlyMmtjVUlOakM5NkcrTi9hWE1RTjdvQjZzbWM3CkNGOEF6WnhMaXNlR0ZSOFo3dkpMaUhORmpVc2VxenpQMzVHTE4wazE1WjhHeDdoRWlEYzF6WlVud3Q1TFNmRTNsNXFHVWxXVTFWaHAKQnQ4cVlnWXFNY1E5b2UwT1V4TmM0dmpmMldzMFVvN0xvYU1NdFY5aGlNaXRwbjlwMlBqelZMUm93cExKOVNUcGJWMURrandTSGltUAphZjRWOUp5RVRWS2pLZkIyaDVNcVQ0VDVMU2ZFM2w1c2swTGRtUkRWVDVyQ1JicEZ1a1RZZVg5MUNQclJqaUE5WmZ5eTVrMk1ENFJrCk8yeFNmRmF1Mi9OSjJoV0dIamsyWGFCMW5rTEc0QVZKdExpSzFTdlpqK0JkR1JoQ05jZ0hodXlxV3hVQjlTUnZHYTgzV2VPOGFKRTkKcGJMUEVlMGppbzVmbnhENkVwL3BiWmxUSnRBT1JPMnhENU0ycGNVbW40MzNWN284SElZVU5KY1J3RGFGOVk1T0VHeVJUNE10TVVvNApjUWwveExkemo1VXAvanltL3dCMXR0cWk4SGtlR1FWVnhUb08yendTZDVUcDJqVWNsaDdTSHhaRTIrZzhKelM5c1ZoaDQ1Ti9zcjE4CmxUb0dtenVwckZId1JkQTBucnlZVHFRTXg2aGx2SWdyTGhqOHhlajF1Yy9zNW1ySWcrbXg5WmRuVnkvUGpIMVlocTlaZFl5VTNoaGsKVTlwMUhqeklBRlNiZ045bGpZZldmamxQdkhWMWNoaGpOSjhSVlYyaGZXT1ZpTVNkQ0tFSFN4cjVzc293cXJBZ2pjYlRZWWpncjJvagp0UnJ4emhaSXoyWFExVTd4WlpSYzR1a1hZM0tXUWZTbDRsM0hXTWlIcEk4V1JHdTEvSURtZjNjZytsQWVEM24vQUM1QzdtaXFLa25ZCkxQT2Y3ZmRpR3hCNmNxTm1GSG5Ka1BRYmhtUDNVSzF4R0dxYURTeWVzT2Noai9hZTZRYnR2VllNcHFDS2c4alJIdmFVT3hoWXF3b3kKbWhHOGNzQjk4WkVDN1dKOFdZVER4Q3J5R25RTlpzbUhpSENncFhhZFo1QmdJanh5Q3NwR3BOblhsUTRaTk1qQUU3QnJObGpRVVZBRgpVYmhkbUNEZURwRmpORXY4WEVFc214VzFyem45bkllSkw0eWRhN09ybEdLUWNNbHovRnQ1WWZqR1JBUGlQa3pIN3FVZldtSENENnFmCm55UGlKTkNpNGJXMUN6enltc2tocTNvNnNxVDdoSVAvQUJ4ZjdqbXBNTE9PRnhjZGF0cUlzK0ZuRkdROExhbVhVdzV3c3NabzZHb3MKa3lhR0Y0MkhXT1I0WDBNS2RkbWljVVpEUThrUHhqSWhYWXBQakdYOCtVZng0alg0bTJjbFRiNVVaL2p3a2hkak5yYktqdzBRcThqQQpEZHZ0SGhvaFJJMUNqZnRPYjdOeTRtTytHVGY3SjNHendUcVVsak5HVTg0K1E1K25MbzNOK2ZLdUtVWEhoZnpIa2hIdmpJaitEejVTCnd4NjczYlVxN2JMREVLSWdvUFR5ZnRJV3BOS09NajFVOUp0UVpSKzRUTDlTUzZFSFVtczllZCtaSFJNWWc0SDFNUFphelFUb1k1VU4KR1U4M0JGeEY0TmxjL3dCeGVGeHZISThUYUhGTE5HOXpJYUcwSTk2dmd5RStEejVLeHhqdE94b29HMjNaMHl0ZkkyMDdPZ2NqU3RlNQp1alRXeldhYVU5cVJ6VmpsQkNEOGlQaWxiZDdQWFlJZ29xaWdBMEFEUFZiNmVKVWZUbEhrYmFMR0RGSVVZYURxWWJRZWJoV1AwNWVGCnVuVWVWY1FvdWZoYnBHaXluMlFUa1IvQjU4aWd2SjBDM3o1aDlkeGNQWUIxZFBJMHNwN0tJS2tteGxhNUZ1aVRZdnBPVWtFSzlxUnoKUlJaWUV2YzN5UDdUY3dNT0pRTVBWYjFsTzBHeGtVR2JDMXVrVWFQaUdybTZrbjZpY0w5WEk4UjBrVlhwR2kwckVYb096MTF5SWo3cAo4b3lCaXNRdkhwalE2dmVQSVNUUURTYmZKaVA4ZEQvVzIzb3lxQzhuUUxmdVp4L0trR2crb3AxZE8zbVJWZ0NwdUlONE5tbisza1JTCm04eEh1SG8yV01PSVF4eUxwRENuZzVxRUo0SmVFOU9ybGxkZjhyZHFtekloTzVoNU9WY1ZpVnUweG9mOVI1V3dlSGJnRjByalg3bzgKK1d1UHhhOFp2aGpQcWoyanY1cjhyRlJMSXVvbnZMOExDOFdNbjI5L25KcCtVOUE0NkRvTmpGTWpSeUxwVmdRZkh6T291SXZCc2tucgpVbzNTTXFGdDVIaTVGeEdLVzdUSEVmSzNvNVd3dUdiNmh1a2tIcTdodnkxeG1PWGkweFFIVjd6NzkzT1BsNHFGWlYxZG9Yam9Pa1dMCi9iNXV5ZjhBdFMzanFjWCtLMzhtQmtVZXVPSlA2bHU1azBERzZTOWVrWlVkQlU5c0FBYVRVVXNKOFNLeWFWajFMdk8vbGJEWVkxbDAKUElQVjNEZmxDR0JESkkyaFI1VHNGaFBpS1M0blNQWmorSGZ2NTNRaW9Pa0d4WXhmSmtQcnhjSGk3dmlzV3dreXpMN0w4RGVjZVMzOApqRHVnSHJVcXY5UzFHZXBER1gzK3FPdlJaWnAzcTZtb1ZMZ0R2T3ZLRlJXbDQ1V3crRlBGb2VVYXR5NzhrS0FTeDBBWGs5QUZnK0ovCmp4Yk5NaDZ0WFhiNWVIUUlQV09sbU8xanIvQUNac01oWTZXVWRsdkN0RGFzRTBrSjJHanI0Ny9IYXNVc2NvMUExUS83clg0Y3Q4REsKM250OVREeXIwbzNvdHhBanBCSGx0cHRwRnJnVDBDdHVDR1J1aFQ2TGYydXdOcmtEMDJyTk1GM0lLbndtbHFsUG1OdGMxOFdpMUZBQQpHZ0RNbUNHS1JJOURTZGtqdGZEdXRzNUtKRTdkQ2srYTEwUFlHMXlGOFdtd09LbXI3a1lwL3dBemVpMzBJZ3AxdHBZL3FOLzRQZmE5ClFlb1d1UWVBV3VGTS9lSzIwRC9oejJKWlVSNlY3TEdocGJobmpQNmg2YlZVZ2phTC93QUtySzZvTnJFRHkyL3ZoenNRRnZJTGZUamsKZnFDK1UyNE1QL1Uvb1cxME1ZNnlmUmIrM0Y0Ry93Q3ExOGNaL3FIbnR4d0tlaGlQTmJqaWRlaWplaTFCS0ZPeDZyNWJWVWdnNkNNeAoySkJSaDNIR2xUWXd6Qy9VZFREYUxWUWxUdFVrZVMzRE9XSHN2eGp4MzJBeFVOM3R4bi9hM3B0OUNVTTJ0RGN3L1NiL0FNRHFiRlhtCkR1UFVqNHovQU10MXFZWERoUjdVcHFmNlY5TnVQRU1vOW1QZ0hpdjhkdTB4TE50WTFQaE9aV0pkTG1sbGlVVVZCUVpTcXZGRUZIYlQKcE9rYjdDV0Z1MHA4SU93OGhqa0ZDTDBjYVZObWhtRkdHZzZtRzBjb0l1STBFWEVXQ3pmeUl0alhPT2h0Zlhhc0Q4WTcwYlhPT3JuLwpBR3NWTXNZMUFuaVBRb3ZOaW1BaHIvNVpiaDFLTGZ5WjJkVDZnNFUvcFcxQmRuR3hEQzVPRmVrNmN1WGRRZUszekl6VUh2b2REQ3dsCmlOUWRJMWc3RHlkaHVHUmI0MzJIMFdhS1ZleTZHaEdRSFFsWFc5V1UwSU80aXdoKzQzalFNUUIvckhuRmc2TUdWaFZXQnFDT2QveUoKUjh6VkV2RTU2dlRZcGhGR0dqOXJ2U0hyMEN4a2tZdTUwc3hxVDFuUEJWdlpqUURlYkpFTklGL1NkUEpGR2RNcmRrYnNtYysrZkZkeQpmTVM5VGRJbXBoNmJMTkVlMGphUFFlVDVrUXBpSXh3KzhQWk5pQ0tFWEVIU0NNa0JmcVlZbmloUGxUWWJDZkR2MmxPa2FHVTdHR3JuCkhieFVnVW51b0wzYm9XeGp3WS9iUW03dGFaQ09uVjFXTE1TV041SnZKNWdaMkhCRm8rSThvZFR3d3NBdlViN0FqV0s1RXAydTNsNWEKUGZBNTR4c1B0Q3daVFZTS2dqV0R5SEhRTC84QWVvLzErbktFK0hhaDBPaDdyall3dDgySTlsMXVraVBlVStqZnpWcHAzRWNhNldZMApGbWgrMkwyUm9PSWNYL29VK2V4bGxjeVNOZXpNYWsrSG1JQXZKdUEzbXlSZXRwYys4ZFBJOG5yRVVYcE50OW9uMnFQRnlub3M1OTV2CkxrREJUSGhQOWxqcVBzK2prS2tWQnVJdHdEK1BMVXhuWWRhWlM0akR0MlhYU05URFliQ1dQaGtXNldNNlZQbzVtWW82VDRyL0FMYW4KaFUrK2ZOYjVtS2s3Vk82Z3VSZWdjek03RGdoMGIyNVJBcDRZdTk4UjVGSHNramxQUlp1aytYSXFEUWpRYlVjL1hqdWtHM1kzWHlQQgpKcnZWdGFzTkJGbmhsSFpralBaWWVmcnlseE1CdkZ6THFaZGFteVltQTFWdEkxcTJ0VHpCcHAzRWNhQ3JNeG9CWnNQOXZKaGcwR1hSCkkvUjdJOGRxbThubVlSUlZtTkFONXNrSTBnVlk3V09ua2VadlZGMjg2ckYyTldZMUozbmtrWFkvbEhLZWcyYnBQbHlWblM4QzUxOXAKVHBGbGxqUGFSd0NwM0hrL2ZSRDZrUXBLQjZ5YmVyTEFjL3hwU0JLTm14aDBXREthcVJVRWFDRG52bTRocXNmN2NRN3puZGJ0enQyWQpsL3R3cWVGZlNkL05UaTNIQ2wwZTl0WjZ1VmNLcDRVNG42ZFE1Wmw2RHlub05tNlQ1Y280R1U4TFZhRW5iclh6OGhVaW9OeEZtaUErCmkvSENkMnRlckxPQW1hc2tBckdUclRaMVozc2lrbUxjZlRpMmU4MndXYkVZbHpKSzJrblFCc0ExRG1xUXg5NXpUbzMyU0ZPNmdweVAKTTJoUmNOcDFXYVJ6Vm5OVDE4c3c5MGVYbFBRYk4wbnk1U3lJZXk2RU1wR29peVRyY3h1ZGRqRFNPUmdnK3RGeHhIZU5YWGJZZGh5bwpzVkhwamE4YlZQZUhnc2tzWnFqZ01wM0VWemZ5b3FQalpCd0pxUWUwM21GbW1uY3lTdWFzNTBrODJPTGtISEpkR0RxWGIxOG93cUhoCmp2ZjR0blZrUy9DUEx5bm9ObStJK1hMK1E1cEZpTHVoL1ZQWG81Zm5SaWtPSXF3MkIvV0hYcHkva01hdmhtN1A2V3ZYejVydFhOaVoKS2lHTGFmYU80V2VlZGk4c2hxekhteXgvNDE0cER1MmRkZ3FpZ0FvQnU1SG1Pa1hLTnJIUll1eHF6R3BPODVFdndEeThwNkxQOFRlWApMcUxpTHdiSktUOVJlQ1VlOFBUeVNRLzVBTzFHZGpEUllxd293TkNEcUl5bmdKdW1RMEc5ZUx5Wm1URjRnMFNNYU5iSFVvNmJQaTV6CmUzZFhVcTZsSE5ncWlyRTBBR3Ntd1EvM1g0cER2MmRYTDhwRFdLRzdwYldjbVk3RkhsNVRhUWJIYnluTWZKYzBpeFBEME9PNmZOeS8KUFFVaXhQRnVEanZaV0ZZYTVBcDZHdXpQN1NGdjR1R0pGMmgzMW5xNXYrK2xIQWwwSU9zNjI1U0ZQMXBlRkJzMm5Lbk80REltR3lSdgpMbUFRYUVYZzd4YUtmMXlPeklOanJjZVNSRkZaWStPUDRsMWRlVmh5TklrWHk1aHZsbW1JeEgwNHQxZTgzVUxWT25teXdMY2d2a2JZCnY1MldLTWRsRUZGQTJEa0x1YUtvcVNkZ3MwM3FEaGpHeGZ6eXAyMnNCNHNqRUQzejQ4eStEYzhFdzdTZkd2cEhMSWlpa2N2MUkraHQKSThPVGhsR2t5cjVjdzZJYXhZYjZhZFBySHc4MlZFQloyTkZVYVNUWUliNW40cFczN09ybEdCaU41dm1JMmFseTJiMm5QaXlKeHRJUApoQXpLVHhtanhzR1hxdEhpRTdzaWhoMTZ1UmNVb3ErSE5UOERhY25DcjdMZHYrbml5OFJpamQ4cENSMDZyTTdHck9TekhlYitiRDdoCmlGb3pENkNuVVBhNitWcG12YlJHdnRNZEZta2tQYWR6Vmp2T1hGNzFXOEp5SFB0S3A4MmFrd2JIaWhQYVFlNDNvUEk4TGlxU0tWSTMKRzB1SGZ2Uk1WOEdnNUV1SUk0WWtvRDd6ZmxsL0tCbzA4Z1hwQXZQTnZtU2cvdFlqVmo3YmV6NmJBQVVBdUE1Q3pHaWdWSk95eFpUOQpDT3F4RHl0MTVpRk5pRElqYjJrcDREK2VhaGxKcEd4N0Vud3RkeXBpbEZGbldqSDMxL0xJRXJDajRoaTUyOWtYTGw0T0wzbWJ4VTVxCnVIaXVHbDMxS3UyeVllRWRsRUZCdjNubC93RFh3TmViNTJHb2V6bUVRZXN3SGhObFhZQVBCa1llU210bEo2Ulh6WnVHVW1ycU93L3gKTGR5U01CVjRQcXIrblQ0dVdMQ3Bwa1lBbllOWnNrU0NpSW9WUnVBcGw0TTdtNW9rRUs5cVJ6UlJZUkx4U3RmSysxdlFPVXNMNTM0WQpsMzdlZ1dMdVN6c2FzeDBrbk1RS2J3RzdSNnNrT1A4QUc2bnczZWZOellKamM0K1luU0xqeU1qWGhnUWV1MDJIYi9FNVVkR3J4Y2ovCkFIR1VkN2docnM5WnZObU1KTFRRN0tUMGptWVZSVm1OQUJwSk52bnppdUxrRi91RDJSNStWNTVqMlVRVlBvczJJbHVyY2lleXV6TXYKSnFqVHh0azRoTmZZSkhTTDdWMjVxREVhbFlkcjRUY2JBaThHOEhrWEVBVVhFSmY4UzNIeFdqd3NmckhqYjJWR2syU0NJZG1PTUJWRwo0WmlZcjNvU0pPcFRmek5jZmkxK3NiNFl6NmdQckhmeWtrMEF2Sk52a1FuK0xFYnZmYjJ1alptcFppTDVIb0R1WEpLblFRUmFTSTZZCjJaZkFjM0JJVFYwSHkzNlV1OG5Jc3lpcndPRHZvM0Q1N2ZNbUg4cWNBdnRWZFNlbk15UVAzWkZLbnJGTFRZYVFFTkU1VTEwM0c3bUsKL2NNYXZDTDRJanI5NXZOa0g3ZGhXdjhBODdqVjdnOCtiZ1RXVjdSNld2eXBDQlJaUUpCNUQ1TTNpTUd4MDBrUWVKdVNqQUViRG00Lwp1VWEvVG1IWWxwcWNhRDE4d1hIWTFhUUMrS00rdWRwM1dvTGdPVTRlQnE0dVFmMEtmV1Btc1NUVW04azdjMUZDTkx1QjQ3QlJvVUFECnF5b2NVQmZHM1lib2I4ODNoNUNhS3pkaHVoN3M3TGc1aHd5QzQreTJwaGFUQ3pqc3lSTVZZZWZQTGpjYXRNTUw0NHpwazNuM2JBQVUKQXVBSExXNXNSSmRGSC91TzRXZWFaaThqbXJNYzJIUGRoVXQxbTRaYzJIUHJxYWJqcXNWWVVaU1F3MkVYSE5SeHAzbWRRT210Z0NhawphODcvQU93d3kxeE1BK29vRjd4anpqT3JqY2V0SWRNVUowdnZiZFlBQ2dGd0E1VFBLYXNibzQ5Yk5zczJKbmFydHExS05RR2NseEpGCjhyVUIzTG1ES29wRmlPTWJtSGVHYWhxS3JEV1J2MDZQSG4yKzU0Sks0ZHpXZU5mOFpQclUySE5VRjVPZ1dYRy9jVnYweFljLzZuOUcKUTJJbk5BTGxYV3piQlpzUk9keUlOQ0xzR2NvTkp1SFNiUXdEU3FpdlNiem1IaUg5MU9PSSs4UFRZcXdveWtnZzZRUnBHWmt4cmlqVApuc3A4QytrNThxd0JWaFFnM2dnMmJIZmIxTFlRM3lSQzh4ZEh1K1RNTEZFcGVSelJWVVZKTmx4ZU5Ba3hXbEUwckg2V3lHeEdJYnNxCk5BMXNkZ3NacFRSQmRISHFVWjJHTWlxcWUyL1F1YVAzTERyVlQvOEFvVWF2ZjlPWWp3MFE3eHE3YWxVYVNiSkJFS1J4cUZVYmh6Q2gKdkIwaXpZejdVdEdOOG1HR2c3NC9SWW80S3Nwb3lrVUlPOFpJZ3dxRjNPaytxbzJzZFZ1M2RMaW1ISE1SbzNMc0dRMkl4RFVVZDFkYgpIWUxHV1k5bEJkSEVOQ2owNTZiR01POGZscDBEVG1pckNvTnhCczJLd0M5dUEzdkNPOG53aldNcFlNT2hrbGJRbzhwMkMxQ1ErSmtvClpaUDlxN2h6TXlVK1Jpd09HZFJwM09OZHV4aW82SVRSSmx2UnVnK1k4b2tOWWNKcm1JdmJjZzE5TmhCaFVDTDZ4OVpqdFk2OGd6NGcKM202T01kNXpzRmpQaURjTG80eDNVR3daNEtMeVRRRGViUXdEU3FqdGZFYnpuRElWTU01MHlSM1ZQdkRRYkg5dkxITXVxdFVid1hqeAoycCsycnZEcC93QlZxRENrYnl5QWY2ckJzYk1zU2ExajQyOEpvQjQ3Zkx3c2ZacjNuTjd0OFRjMWFLWkZrallVWkdGUWVvMmFiN1UvCnkyMC90M1BEK2x0STY3TGlQdXRKSkJldUhVMVFmR2ZXOGxncWdLb3VBRndBeU8xSnh6dC9haEdrN3pzRmppTVMzYVk2QnFVYkZHZmoKcUt4eGZVZnEwZmhwZ2dwTGpENnZxeDcyOUZtbnhEbVNWNzJZOHdiRk1PUEVHbytBYVB3c2ttZ0Y1SnMyRSsxdFU2SHhPb2JrOU5pegpFbGlha204azh3aXd5Q3BrWURxMTJTSkJSVUFVZFg0WEFJNUN1RmtKV1ZCZDJtMGlwMmN5ays0U0M3dVJmN2orR1R4QVZrVWZNaitKCmIrWXg0YUlWYVEwNkJyTm84UEVLSkdvVWZoc3NZRklwRDh5TTdtMGpxUE1EajVscExNS1JnNlZUYjEvaDM3aUphejRiaUZOSlQxaG4KdzBnL2pRa0dVKzBkUzJDcUtBQ2dBMUFmaHhCRlFiaURaZ2cvalRWZUU2aHRYcXpxWWFBVlp0SjFLTlpOa3cwSTRWSEUydG0xay9pRApZZDZDUWNVVCt5OW53ODY5bVdNOWxodnphd1FLWGtjMEFGdXlLTmlIdmxrMis2TncvRXYzT0hBWEd4aTcvd0FpajFUNXJOSElwVjFOCkdVaWhCR1pXRERJWGtid0FiV09vV3VwSmlYSDFKZk11NzhVTTBKRU9NQXVmMVgzUDZiR0RGUm1PUWFLNkNOcW5XTXRaSEJ3K0dQOEEKa1lYc1BjWFhiNU9GVHMxN3ptOW1PMWorTEdIRlJMTEdkVERSdkIwaXhmN2ZQMmRrVTE0Nm5XL3hXTmNLWkFQV2pJZXZVRFh4V29jRgpQLzhBemIwV291RGtIeGpzRC9ucFlIRlNSNGRkWUgxSDhBb1BIWVAyUG56RC9KTHhVTzVkQS84QWc3Ly8yUT09IiB0cmFuc2Zvcm09Im1hdHJpeCgwLjEwMTYgMCAwIDAuMTAxNiAwIC0yLjEzNjYpIj4KCQkJCTwvaW1hZ2U+CgkJCTwvZz4KCQk8L2c+Cgk8L2c+CjwvZz4KPC9zdmc+Cg==","QNB":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMTU1MCA0NTIiIHZlcnNpb249IjEuMiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KCTxkZWZzPgoJCTxsaW5lYXJHcmFkaWVudCBpZD0iZzEiIHgyPSIxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgZ3JhZGllbnRUcmFuc2Zvcm09Im1hdHJpeCgxODAuOCwwLDAsMjgxLjcsOS4yLDIyNi4xKSI+CgkJCTxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzAwM2Q3NCIvPgoJCQk8c3RvcCBvZmZzZXQ9Ii4zNSIgc3RvcC1jb2xvcj0iIzAwM2Q3NCIvPgoJCQk8c3RvcCBvZmZzZXQ9Ii43MyIgc3RvcC1jb2xvcj0iIzAwNmNiYyIvPgoJCQk8c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwMDZjYmMiLz4KCQk8L2xpbmVhckdyYWRpZW50PgoJCTxsaW5lYXJHcmFkaWVudCBpZD0iZzIiIHgyPSIxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgZ3JhZGllbnRUcmFuc2Zvcm09Im1hdHJpeCgyODEuNSwwLDAsMTgwLjksODUuNyw5OS4xKSI+CgkJCTxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2I0MWQ1MiIvPgoJCQk8c3RvcCBvZmZzZXQ9Ii4zNSIgc3RvcC1jb2xvcj0iI2I0MWQ1MiIvPgoJCQk8c3RvcCBvZmZzZXQ9Ii42MSIgc3RvcC1jb2xvcj0iIzcxMDgzMCIvPgoJCQk8c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMyYzJlMzUiLz4KCQk8L2xpbmVhckdyYWRpZW50PgoJCTxsaW5lYXJHcmFkaWVudCBpZD0iZzMiIHgyPSIxIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgZ3JhZGllbnRUcmFuc2Zvcm09Im1hdHJpeCgxODAuOCwwLDAsMjgxLjcsMjYyLjgsMjI2LjEpIj4KCQkJPHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMDA2Y2JjIi8+CgkJCTxzdG9wIG9mZnNldD0iLjI3IiBzdG9wLWNvbG9yPSIjMDA2Y2JjIi8+CgkJCTxzdG9wIG9mZnNldD0iLjY1IiBzdG9wLWNvbG9yPSIjMDAzZDc0Ii8+CgkJCTxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAwM2Q3NCIvPgoJCTwvbGluZWFyR3JhZGllbnQ+CgkJPGxpbmVhckdyYWRpZW50IGlkPSJnNCIgeDI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0ibWF0cml4KDAsLTE4MC44LDI4MS40ODMsMCwyMjYuNCw0NDMuMykiPgoJCQk8c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwMDNkNzQiLz4KCQkJPHN0b3Agb2Zmc2V0PSIuMzUiIHN0b3AtY29sb3I9IiMwMDNkNzQiLz4KCQkJPHN0b3Agb2Zmc2V0PSIuNzMiIHN0b3AtY29sb3I9IiMwMDZjYmMiLz4KCQkJPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDA2Y2JjIi8+CgkJPC9saW5lYXJHcmFkaWVudD4KCTwvZGVmcz4KCTxzdHlsZT4KCQkuczAgeyBmaWxsOiAjODU4NzhiIH0gCgkJLnMxIHsgZmlsbDogdXJsKCNnMSkgfSAKCQkuczIgeyBmaWxsOiB1cmwoI2cyKSB9IAoJCS5zMyB7IGZpbGw6IHVybCgjZzMpIH0gCgkJLnM0IHsgZmlsbDogdXJsKCNnNCkgfSAKCQkuczUgeyBmaWxsOiAjMDExYTM2IH0gCgk8L3N0eWxlPgoJPGcgaWQ9IkNsaXAtUGF0aDogQ2xpcC1QYXRoOiBQYWdlIDEiPgoJCTxnIGlkPSJDbGlwLVBhdGg6IFBhZ2UgMSI+CgkJCTxnIGlkPSJQYWdlIDEiPgoJCQkJPHBhdGggaWQ9IlBhdGggMSIgY2xhc3M9InMwIiBkPSJtOTMuNCAxOTUuNGwtNjguOS02OC45IDIuNy01LjVjNy4yLTE0LjggMTctMjguNiAyNy40LTQxLjNsNi03LjMgMTI3LjEgMTI3LjFjNyA3LjEgMTEgMTYuNiAxMSAyNi42IDAgOS45LTQgMTkuNC0xMSAyNi40bC0xMjcuMSAxMjcuMi02LTcuM2MtMTAuNC0xMi43LTIwLjItMjYuNS0yNy40LTQxLjJsLTIuNy01LjYgNjguOS02OC45aC04OS42bC0xLjItNy4yYy0xLjMtNy43LTItMTUuNi0yLTIzLjQgMC03LjkgMC43LTE1LjggMi0yMy41bDEuMi03LjJ6bTE2My43LTEwMi41bDY4LjktNjguOSA1LjUgMi43YzE0LjggNy4yIDI4LjUgMTcgNDEuMSAyNy40bDcuNCA2LTEyNyAxMjcuMmMtNy4xIDctMTYuNiAxMC45LTI2LjYgMTAuOS05LjkgMC0xOS40LTMuOS0yNi41LTEwLjlsLTEyNy0xMjcuMiA3LjMtNmMxMi43LTEwLjQgMjYuNC0yMC4yIDQxLjItMjcuNGw1LjUtMi43IDY4LjkgNjguOXYtODkuNmw3LjItMS4yYzcuOC0xLjMgMTUuNi0yIDIzLjQtMiA3LjkgMCAxNS43IDAuNyAyMy41IDJsNy4yIDEuMnptMTAyLjMgMTYzLjhsNjguOSA2OC44LTIuNiA1LjVjLTcuMiAxNC45LTE3IDI4LjctMjcuNCA0MS4zbC02LjEgNy40LTEyNy0xMjcuMmMtNy4xLTctMTEtMTYuNS0xMS0yNi41IDAtMTAgMy45LTE5LjUgMTEtMjYuNWwxMjctMTI3LjIgNi4xIDcuNGMxMC40IDEyLjYgMjAuMiAyNi40IDI3LjQgNDEuMmwyLjYgNS41LTY4LjkgNjguOWg4OS42bDEuMyA3LjJjMS4zIDcuOCAxLjkgMTUuNiAxLjkgMjMuNSAwIDcuOS0wLjYgMTUuNy0xLjkgMjMuNGwtMS4zIDcuM3ptLTE2My42IDEwMi40bC02OC45IDY4LjktNS41LTIuN2MtMTQuOC03LjEtMjguNS0xNy00MS4yLTI3LjRsLTcuMy02IDEyNy0xMjcuMWM3LjEtNy4xIDE2LjYtMTEgMjYuNS0xMSAxMCAwIDE5LjUgMy45IDI2LjUgMTFsMTI3LjEgMTI3LjEtNy4zIDZjLTEyLjcgMTAuNC0yNi40IDIwLjMtNDEuMyAyNy40bC01LjUgMi43LTY4LjktNjguOXY4OS42bC03LjEgMS4yYy03LjggMS40LTE1LjYgMi0yMy41IDItNy44IDAtMTUuNy0wLjYtMjMuNC0ybC03LjItMS4yeiIvPgoJCQkJPHBhdGggaWQ9IlBhdGggMiIgY2xhc3M9InMxIiBkPSJtOS4yIDIyNi4xYzAtNy4zIDAuNi0xNC41IDEuOS0yMi4xaDEwMy4xbC03OS4yLTc5LjNjNi40LTEzLjIgMTUuNC0yNi4zIDI2LjItMzkuNWwxMjAuNCAxMjAuNGM1LjYgNS42IDguNCAxMy4xIDguNCAyMC41IDAgNy4zLTIuOCAxNC43LTguNCAyMC4zbC0xMjAuNCAxMjAuNWMtMTAuOC0xMy4yLTE5LjgtMjYuNC0yNi4yLTM5LjVsNzkuMi03OS4zaC0xMDMuMWMtMS4zLTcuNi0xLjktMTQuOS0xLjktMjJ6Ii8+CgkJCQk8cGF0aCBpZD0iUGF0aCAzIiBjbGFzcz0iczIiIGQ9Im0yMjYuNCA4LjdjNy4yIDAgMTQuNSAwLjYgMjIgMS45djEwMy4ybDc5LjMtNzkuNGMxMy4yIDYuNCAyNi4zIDE1LjUgMzkuNSAyNi40bC0xMjAuNCAxMjAuNGMtNS42IDUuNi0xMyA4LjQtMjAuNCA4LjQtNy40IDAtMTQuOC0yLjgtMjAuMy04LjRsLTEyMC40LTEyMC40YzEzLjEtMTAuOSAyNi4zLTIwIDM5LjUtMjYuNGw3OS4yIDc5LjR2LTEwMy4yYzcuNS0xLjMgMTQuOS0xLjkgMjItMS45eiIvPgoJCQkJPHBhdGggaWQ9IlBhdGggNCIgY2xhc3M9InMzIiBkPSJtNDQzLjYgMjI2LjFjMCA3LjEtMC42IDE0LjQtMS44IDIyaC0xMDMuMWw3OS4yIDc5LjNjLTYuNCAxMy4xLTE1LjUgMjYuMy0yNi4zIDM5LjVsLTEyMC40LTEyMC41Yy01LjUtNS42LTguNC0xMy04LjQtMjAuMyAwLTcuNCAyLjktMTQuOSA4LjQtMjAuNWwxMjAuNC0xMjAuNGMxMC44IDEzLjIgMTkuOSAyNi4zIDI2LjMgMzkuNWwtNzkuMiA3OS4zaDEwMy4xYzEuMiA3LjYgMS44IDE0LjggMS44IDIyLjF6Ii8+CgkJCQk8cGF0aCBpZD0iUGF0aCA1IiBjbGFzcz0iczQiIGQ9Im0yMjYuNCA0NDMuM2MtNy4xIDAuMS0xNC41LTAuNS0yMi0xLjh2LTEwMy4ybC03OS4yIDc5LjNjLTEzLjItNi40LTI2LjQtMTUuNC0zOS41LTI2LjNsMTIwLjQtMTIwLjRjNS41LTUuNyAxMi45LTguNCAyMC4zLTguNCA3LjQgMCAxNC44IDIuNyAyMC40IDguNGwxMjAuNCAxMjAuNGMtMTMuMiAxMC45LTI2LjMgMTkuOS0zOS41IDI2LjNsLTc5LjMtNzkuM3YxMDMuMmMtNy41IDEuMy0xNC44IDEuOS0yMiAxLjh6Ii8+CgkJCQk8cGF0aCBpZD0iUGF0aCA2IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsYXNzPSJzNSIgZD0ibTE1MTYgMjAwLjNjLTYuNyA4LjEtMTMuMSAxNC4yLTIxLjcgMTcuNy0xMSA0LjYtMi40IDQuOCA0LjYgNy4xIDg3LjIgMjguNCA1Ni45IDE2MS40LTUxLjYgMTYxLjRoLTE4Ny41di0zMjIuNGgxNzcuM2M3Ny41IDAgMTI2IDgwLjQgNzguOSAxMzYuMnptLTgxMC4zLTE0My45YzEwMC45IDAgMTY2LjkgNzYgMTY2LjkgMTY5LjYgMCA0NS44LTE2LjEgODcuMy00NC4xIDExNy44bDQyLjMgNDIuOWMwIDAtMTUuNiAxNC40LTM1LjggMTQuNC0yMC4yIDAtMzMuNC0xMy44LTMzLjQtMTMuOGwtMTIuNC0xMi41Yy0yMy44IDEzLjItNTIgMjAuOC04My41IDIwLjgtOTkuNiAwLTE2Ni43LTc2LTE2Ni43LTE2OS42IDAtOTMuNiA2NS44LTE2OS42IDE2Ni43LTE2OS42em01OS40IDIyMy4zbDI2LjIgMjYuNWMxNS0yMS4zIDIzLjUtNDkgMjMuNS04MC4yIDAtNzEuOC00My43LTEyNC4zLTEwOS4xLTEyNC4zLTY1LjQgMC0xMDkgNTIuNS0xMDkgMTI0LjMgMCA3MS4yIDQ0LjIgMTI0LjMgMTA5IDEyNC4zIDE3LjkgMCAzNC4xLTQuMSA0OC40LTExLjRsLTYwLjEtNjEuMmM0MC44LTMxLjEgNzEuMSAyIDcxLjEgMnptMTUyLjItMjE1LjRoMzMuM2MxNi41IDAgMzEgOS45IDM4LjEgMTdsMTY0LjcgMjE0Ljh2LTIzMS44aDUxLjl2MzIyLjJoLTMyLjZjLTE2LjQgMC0yMS40LTguNC0yOC40LTE1LjVsLTE3NC4zLTIyNC4ydjIzOS43aC01Mi43em0zOTcuMiAyNzQuNWgxMzMuNGMyNC44IDAgNDUuMS0yMC40IDQ1LjEtNDUuMnYtMy44YzAtMjMuOS0zMS45LTQxLjItNTYtNDEuMmgtNjcuMmMtMjIuMSAwLTM2LjItMTkuMi0zNi4yLTQ4LjFoOTguOWMyNC44IDAgNDUtMjAuMiA0NS00NS4xdi0zLjhjMC0yMi42LTE4LjUtNDEuMi00MS4zLTQxLjJoLTEyMS43eiIvPgoJCQk8L2c+CgkJPC9nPgoJPC9nPgo8L3N2Zz4=","Denizbank":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMTgzIDMyIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8ZyBjbGlwLXBhdGg9InVybCgjY2xpcDBfNDM3MF8xNjA3MCkiPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTQyLjAzMSAyMi4yMDlDNDIuNDIzNiAxMy45MTg3IDM3LjkyNSA4LjgwMzIyIDMyLjIwMjEgOC44MDMyMkMyNy4wOTgyIDguODAzMjIgMjIuOTYyNiAxMy40MTgyIDIyLjk2MjYgMjAuNzYyM0MyMi45NjI2IDI4LjEwNjUgMjcuNjA0MSAzMS45OTk4IDMyLjY2OTggMzEuOTk5OEMzNi4zMzg3IDMxLjk5OTggNDAuNjkwMiAyOS41MjY3IDQxLjY5NzcgMjQuMTg0N0gzNC4xMTc1QzMzLjk2MiAyNS4yMzIzIDMzLjM0NSAyNi4wMTAxIDMyLjUzNDQgMjYuMDEwMUMzMC45MDI2IDI2LjAxMDEgMzAuNzA3OSAyNC4wMTIyIDMwLjcwNzkgMjIuMjFINDIuMDMxVjIyLjIwOVpNMzAuNzA4OSAxNy42M0MzMC43MDg5IDE2LjA3ODYgMzEuMjY2NiAxNC43NTE2IDMyLjQ0MjMgMTQuNzUxNkMzMy42MTggMTQuNzUxNiAzNC4zNTAzIDE2LjEyNjIgMzQuMzUwMyAxNy42M0gzMC43MDg5WiIgZmlsbD0iIzAwNDg5OSIvPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTUyLjI4MzMgOS4zMDY5NEg0NC42NDI4VjMxLjQ4NTVINTIuNDcxN1YyMC42Nzk4QzUyLjQ3MTcgMTkuMzcyOSA1Mi40NzE3IDE3LjU0IDUzLjc2MDYgMTcuNTRDNTUuMDQ5NSAxNy41NCA1NS4wODM0IDE5LjM3MzkgNTUuMDgzNCAyMC42Nzk4VjMxLjQ4NTVINjIuOTAxNlYxNy44MjA1QzYyLjkwMTYgMTIuOTQ0MSA2MS4zMDc5IDguODAzMjIgNTcuMzI2OCA4LjgwMzIyQzU0LjgxMjUgOC44MDMyMiA1My42Njk2IDEwLjQzOTMgNTIuMTQyNSAxMi44NjA1SDUxLjk3NDNMNTIuMjgzMyA5LjMwNjk0WiIgZmlsbD0iIzAwNDg5OSIvPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTkyLjU0MTcgMTAuNTc0OVY5LjMwNzEzSDc1Ljk3MjlWMTYuMzE1OEg3OS43NjE0TDgxLjU0NTUgMTYuMDExMVYxNi4xNzRMNzUuMTk4MiAyOS45ODA4VjMxLjQ4NTZIOTIuMTYxOFYyNC40Mzc4SDg3LjcwODdMODYuMDg2NCAyNC42OTI4VjI0LjQzNzhMODcuNzUgMjAuMzQwM0w5Mi41NDE3IDEwLjU3NDlaIiBmaWxsPSIjMDA0ODk5Ii8+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMTQ4LjQyMiA5LjMwNjk0SDE0MC4xNjZWMzEuNDg1NUgxNDguNjA3VjIwLjY3OThDMTQ4LjYwNyAxOS4zNzI5IDE0OC42MDcgMTcuNTQgMTQ5LjkwOCAxNy41NEMxNTEuMjA4IDE3LjU0IDE1MS4yMyAxOS4zNzM5IDE1MS4yMyAyMC42Nzk4VjMxLjQ4NTVIMTU5LjAzOFYxNy44MjA1QzE1OS4wMzggMTIuOTQ0MSAxNTcuNDY2IDguODAzMjIgMTUzLjQ2NSA4LjgwMzIyQzE1MC45NTUgOC44MDMyMiAxNDkuODAyIDEwLjQzOTMgMTQ4LjI5NyAxMi44NjA1SDE0OC4xMTFMMTQ4LjQyMSA5LjMwNjk0SDE0OC40MjJaIiBmaWxsPSIjMDA0ODk5Ii8+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMTYxLjM1NCAzMS40ODU2SDE2OS4zMjVMMTY5LjMzNyAyMC4zNzA5TDE3My4wNjkgMzEuNDg1NkgxODIuNTEzTDE3Ni41OTYgMTkuMTYxM0wxODIuMzgyIDkuMzA3MDVIMTczLjIyNkwxNjkuNjUxIDE4LjY3OThMMTY5LjE0IDE3LjU0MDFWMC4yMDQxMDJIMTYxLjM1NFYzMS40ODU2WiIgZmlsbD0iIzAwNDg5OSIvPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTEwMy40MjUgMTIuMDc0NVY3LjYxMjk1SDEwMy45ODRDMTA1LjE5IDcuNjEyOTUgMTA2LjczMyA3LjQzMTk5IDEwNi43MzMgOS43MzQ3MUMxMDYuNzMzIDExLjkwOTQgMTA1LjM4MiAxMi4wNzQ1IDEwNC4xNjEgMTIuMDc0NUgxMDMuNDI1Wk05NS4wMTM3IDMxLjQ4NTdIMTA4LjAyOUMxMTIuMDMgMzEuNDg1NyAxMTYuMzc3IDI5LjI4MTQgMTE2LjM3NyAyMi44MTI0QzExNi4zNzcgMTguOTk5NiAxMTQuODQ4IDE2LjkyNTQgMTExLjg0OSAxNS4zMzI4QzExNS4xOCAxMy40MTk1IDExNS42NiAxMS43ODM1IDExNS42NiA5LjAxNzIzQzExNS42NiAyLjQ5MjE1IDEwOS40NzIgMCAxMDYuNDA5IDBIOTUuMDEzN1YzMS40ODU3Wk0xMDMuNDI1IDE4LjcwNjRIMTA0LjIzNUMxMDUuNTY3IDE4LjcwNjQgMTA3LjY4OSAxOC42Njk0IDEwNy42ODkgMjEuMzA3NkMxMDcuNjg5IDIzLjk0NTggMTA1LjcxNSAyMy45NjU5IDEwNC4zNDUgMjMuOTY1OUgxMDMuNDI1VjE4LjcwNjRaIiBmaWxsPSIjMDA0ODk5Ii8+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgY2xpcC1ydWxlPSJldmVub2RkIiBkPSJNMTI5LjQyMSAzMS40ODU1SDEzNy44MThWOS4zMDY5NEgxMjkuNDIxTDEyOS42NyAxMS45NDcySDEyOS40NzlDMTI4LjMzNyA5Ljc3MDQ1IDEyNi43MzggOC44MDMyMiAxMjQuNzk5IDguODAzMjJDMTE5LjcwMSA4LjgwMzIyIDExNy43OTIgMTQuOTEyNCAxMTcuNzkyIDIwLjUwMzFDMTE3Ljc5MiAyNi4wOTM3IDEyMC4yMTUgMzEuOTk5OCAxMjQuNTk2IDMxLjk5OThDMTI2LjggMzEuOTk5OCAxMjguMDYxIDMwLjY1NzkgMTI5LjQ3OCAyOC41NzExSDEyOS42NjlMMTI5LjQyIDMxLjQ4NDRMMTI5LjQyMSAzMS40ODU1Wk0xMjUuNTUxIDIwLjMwMUMxMjUuNTUxIDE4LjY2OTIgMTI2LjMzNyAxNS45ODQ0IDEyNy41NzQgMTUuOTg0NEMxMjguODEgMTUuOTg0NCAxMjkuNjcgMTguNTAzIDEyOS42NyAyMC4yMTk1QzEyOS42NyAyMS45MzU5IDEyOS4yNTcgMjQuOTEyNyAxMjcuNzg2IDI0LjkxMjdDMTI2LjMxNSAyNC45MTI3IDEyNS41NTEgMjIuMDU4NyAxMjUuNTUxIDIwLjMwMVoiIGZpbGw9IiMwMDQ4OTkiLz4KPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0wIDMxLjQ4NTdIMTAuNDk0NUMxNy4xODU4IDMxLjQ4NTcgMjEuOTczMiAyNS41NjE3IDIxLjk3MzIgMTYuMjA0OEMyMS45NzMyIDQuNjM2MTMgMTYuMTA3NCAwIDguNDM5NDMgMEgwVjMxLjQ4NTdaTTguMjk2NTcgNy42NjQ4SDguODA0NTJDMTEuODM1MyA3LjY2NDggMTMuNjc3NyAxMS43NDExIDEzLjY3NzcgMTYuMTY1NkMxMy42Nzc3IDIwLjMwMTIgMTEuNTU1OSAyMy43MTkzIDguODA0NTIgMjMuNzE5M0g4LjI5NjU3VjcuNjY0OFoiIGZpbGw9IiMwMDQ4OTkiLz4KPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik02Ni4xMTY1IDcuMjk4NDRINzMuMDg1VjAuNDgzMzk4SDY2LjExNjVWNy4yOTg0NFpNNjUuNjkyMSAzMS40ODU1SDczLjUxNTdWOS4zMDY5N0g2NS42OTIxVjMxLjQ4NTVaIiBmaWxsPSIjMDA0ODk5Ii8+CjwvZz4KPGRlZnM+CjxjbGlwUGF0aCBpZD0iY2xpcDBfNDM3MF8xNjA3MCI+CjxyZWN0IHdpZHRoPSIxODIuNTEzIiBoZWlnaHQ9IjMyIiBmaWxsPSJ3aGl0ZSIvPgo8L2NsaXBQYXRoPgo8L2RlZnM+Cjwvc3ZnPgo=","TEB":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIyMDcuNjIgMzc5LjU4IDE4MC4wMyA4Mi45NCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayI+CjxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZS13aWR0aD0iMi4xNiIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiIHN0cm9rZS1saW5lam9pbj0ibWl0ZXIiIHN0cm9rZT0icmdiKDEwMCUsIDEwMCUsIDEwMCUpIiBzdHJva2Utb3BhY2l0eT0iMSIgc3Ryb2tlLW1pdGVybGltaXQ9IjIuNjEzMSIgZD0iTSAyMDI2LjQ0NTMxMiA1MTU5LjM3NSBMIDM5MjYuMjg5MDYyIDUxNTkuMzc1IEwgMzkyNi4yODkwNjIgMzI1OS41MzEyNSBMIDIwMjYuNDQ1MzEyIDMyNTkuNTMxMjUgWiBNIDIwMjYuNDQ1MzEyIDUxNTkuMzc1ICIgdHJhbnNmb3JtPSJtYXRyaXgoMC4xLCAwLCAwLCAtMC4xLCAwLCA4NDIpIi8+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgZmlsbD0icmdiKDAlLCA2NS42NDQ4MzYlLCA0My43OTI3MjUlKSIgZmlsbC1vcGFjaXR5PSIxIiBkPSJNIDIwNy42MzI4MTIgMzc5LjU5Mzc1IEwgMjkwLjU0Njg3NSAzNzkuNTkzNzUgTCAyOTAuNTQ2ODc1IDQ2Mi41MTU2MjUgTCAyMDcuNjMyODEyIDQ2Mi41MTU2MjUgTCAyMDcuNjMyODEyIDM3OS41OTM3NSAiLz4KPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBmaWxsPSJyZ2IoMTMuNzI5ODU4JSwgMTIuMTU5NzI5JSwgMTIuNTQ4ODI4JSkiIGZpbGwtb3BhY2l0eT0iMSIgZD0iTSAzNTkuODgyODEyIDQwOC41MjM0MzggQyAzNjAuMTA5Mzc1IDQxMS4yMjI2NTYgMzYwLjI4NTE1NiA0MTcuOTgwNDY5IDM2MC4yODUxNTYgNDIwLjQ2MDkzOCBDIDM2MC4yODUxNTYgNDIyLjcxNDg0NCAzNjAuMjUzOTA2IDQzMC4zMzU5MzggMzU5LjgzOTg0NCA0MzMuNjE3MTg4IEwgMzU5LjgwODU5NCA0MzMuODkwNjI1IEwgMzczLjY2MDE1NiA0MzMuODkwNjI1IEMgMzgwLjQxNzk2OSA0MzMuODkwNjI1IDM4Ny42NDQ1MzEgNDMyLjA0Njg3NSAzODcuNjQ0NTMxIDQyNi44NjMyODEgQyAzODcuNjQ0NTMxIDQyMy42MDkzNzUgMzg0LjkwNjI1IDQyMS4yMDcwMzEgMzc5Ljc4NTE1NiA0MTkuODg2NzE5IEMgMzgzLjUzOTA2MiA0MTkuMDM5MDYyIDM4Ni4xMDU0NjkgNDE2Ljc4NTE1NiAzODYuMTA1NDY5IDQxNC4xOTkyMTkgQyAzODYuMTA1NDY5IDQwOS45NzI2NTYgMzgwLjQzNzUgNDA4LjM2NzE4OCAzNzUuMTQ4NDM4IDQwOC4yNjk1MzEgQyAzNzUuMTM2NzE5IDQwOC4yNjk1MzEgMzU5Ljg1OTM3NSA0MDguMjU3ODEyIDM1OS44NTkzNzUgNDA4LjI1NzgxMiBaIE0gMzcwLjU4NTkzOCA0MTEuMTI4OTA2IEMgMzc2LjM3NSA0MTEuMTM2NzE5IDM3OC41MTk1MzEgNDEyLjE2Nzk2OSAzNzguNTE5NTMxIDQxNC44Nzg5MDYgQyAzNzguNTE5NTMxIDQxNS41OTc2NTYgMzc4LjI2MTcxOSA0MTYuMjM4MjgxIDM3Ny43NDIxODggNDE2Ljc2NTYyNSBDIDM3Ni42MzY3MTkgNDE3LjkxNDA2MiAzNzQuNDM3NSA0MTguNTAzOTA2IDM3MS42ODc1IDQxOC4zNzg5MDYgTCAzNzEuNTYyNSA0MTguMzc4OTA2IEwgMzY5Ljk2ODc1IDQyMS45ODQzNzUgTCAzNzEuNTgyMDMxIDQyMS45ODQzNzUgQyAzNzQuNzY5NTMxIDQyMS44OTg0MzggMzc3LjUzOTA2MiA0MjIuNzUzOTA2IDM3OC45NDkyMTkgNDI0LjI1IEMgMzc5LjYwOTM3NSA0MjQuOTQ5MjE5IDM3OS45NDE0MDYgNDI1LjcyNjU2MiAzNzkuOTQxNDA2IDQyNi41ODIwMzEgQyAzNzkuOTQxNDA2IDQyOS40MjE4NzUgMzc3LjA0Njg3NSA0MzAuODc4OTA2IDM3MS4zNDc2NTYgNDMwLjg3ODkwNiBDIDM3MC4zODY3MTkgNDMwLjg3ODkwNiAzNjguODM5ODQ0IDQzMC44Nzg5MDYgMzY3Ljg1MTU2MiA0MzAuODIwMzEyIEMgMzY3LjY0NDUzMSA0MjcuMDY2NDA2IDM2Ny42MzY3MTkgNDIxLjk3NjU2MiAzNjcuNjM2NzE5IDQyMC40NjA5MzggQyAzNjcuNjM2NzE5IDQxOC42NzE4NzUgMzY3LjcxODc1IDQxNC42OTUzMTIgMzY3Ljg2MzI4MSA0MTEuMjgxMjUgQyAzNjguNSA0MTEuMTgzNTk0IDM2OS41ODk4NDQgNDExLjExNzE4OCAzNzAuNTg1OTM4IDQxMS4xMjg5MDYgIi8+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgZmlsbD0icmdiKDEzLjcyOTg1OCUsIDEyLjE1OTcyOSUsIDEyLjU0ODgyOCUpIiBmaWxsLW9wYWNpdHk9IjEiIGQ9Ik0gMzU3LjAxMTcxOSA0MzMuODcxMDk0IEwgMzU3LjAxMTcxOSA0MzAuMTc5Njg4IEMgMzUxLjQ2MDkzOCA0MzAuNDQ5MjE5IDM0NS44NTE1NjIgNDMwLjQ5MjE4OCAzNDAuMjQyMTg4IDQzMC41NTg1OTQgQyAzNDAuMTE3MTg4IDQyNy45MzM1OTQgMzQwLjA2MjUgNDI0LjcyNjU2MiAzNDAuMDUwNzgxIDQyMi41IEwgMzUxLjAyNzM0NCA0MjIuNzAzMTI1IEwgMzUxLjAyNzM0NCA0MTguODI0MjE5IEwgMzQwLjA1MDc4MSA0MTkuMDUwNzgxIEMgMzQwLjA3ODEyNSA0MTcuMDE5NTMxIDM0MC4xMDU0NjkgNDE0LjE1MjM0NCAzNDAuMjE0ODQ0IDQxMS43MDMxMjUgQyAzNDEuODMyMDMxIDQxMS42NzE4NzUgMzQyLjY0NDUzMSA0MTEuNjQ0NTMxIDM0My44MDA3ODEgNDExLjY0NDUzMSBDIDM0Ny45NDUzMTIgNDExLjY0NDUzMSAzNTIuMDkzNzUgNDExLjU2NjQwNiAzNTYuMjQyMTg4IDQxMS45NjQ4NDQgTCAzNTYuMjQyMTg4IDQwOC4yMzgyODEgTCAzMzkuMzA4NTk0IDQwOC4yMzgyODEgTCAzMzkuMzA4NTk0IDQwOC4yNSBMIDMzMi4yNjU2MjUgNDA4LjI1IEwgMzMyLjMwMDc4MSA0MDguNTAzOTA2IEMgMzMyLjUyMzQzOCA0MTEuMjE0ODQ0IDMzMi42OTkyMTkgNDE3Ljk2ODc1IDMzMi42OTkyMTkgNDIwLjQzNzUgQyAzMzIuNjk5MjE5IDQyMi43MDMxMjUgMzMyLjY2MDE1NiA0MzAuMzE2NDA2IDMzMi4yNTM5MDYgNDMzLjYwMTU2MiBMIDMzMi4yMjY1NjIgNDMzLjg3MTA5NCBMIDM1Ny4wMTE3MTkgNDMzLjg3MTA5NCAiLz4KPHBhdGggZmlsbC1ydWxlPSJldmVub2RkIiBmaWxsPSJyZ2IoMTMuNzI5ODU4JSwgMTIuMTU5NzI5JSwgMTIuNTQ4ODI4JSkiIGZpbGwtb3BhY2l0eT0iMSIgZD0iTSAzMTkuNDA2MjUgNDMzLjg1MTU2MiBMIDMxOS4zNzg5MDYgNDMzLjU3ODEyNSBDIDMxOC45Njg3NSA0MzAuMjg1MTU2IDMxOC45MzM1OTQgNDIyLjY4MzU5NCAzMTguOTMzNTk0IDQyMC40MTc5NjkgQyAzMTguOTMzNTk0IDQxOC42MjEwOTQgMzE5LjAyMzQzOCA0MTQuNTc4MTI1IDMxOS4xNjAxNTYgNDExLjQ1NzAzMSBDIDMyMy42MzY3MTkgNDExLjUzNTE1NiAzMjQuOTAyMzQ0IDQxMS42MDU0NjkgMzI4LjgyNDIxOSA0MTEuOTY0ODQ0IEwgMzI4LjgyNDIxOSA0MDguMjE4NzUgTCAzMDEuNjk1MzEyIDQwOC4yMTg3NSBMIDMwMS42OTUzMTIgNDExLjk2NDg0NCBDIDMwNS42MDkzNzUgNDExLjYwNTQ2OSAzMDYuODgyODEyIDQxMS41MzUxNTYgMzExLjM2MzI4MSA0MTEuNDU3MDMxIEMgMzExLjQ5MjE4OCA0MTQuNTc4MTI1IDMxMS41ODU5MzggNDE4LjYyMTA5NCAzMTEuNTg1OTM4IDQyMC40MTc5NjkgQyAzMTEuNTg1OTM4IDQyMi42ODM1OTQgMzExLjU1MDc4MSA0MzAuMjg1MTU2IDMxMS4xNDA2MjUgNDMzLjU3ODEyNSBMIDMxMS4xMTMyODEgNDMzLjg1MTU2MiBMIDMxOS40MDYyNSA0MzMuODUxNTYyICIvPgo8cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGZpbGw9InJnYigxMDAlLCAxMDAlLCAxMDAlKSIgZmlsbC1vcGFjaXR5PSIxIiBkPSJNIDI3Mi4zNDc2NTYgNDAxLjQxMDE1NiBDIDI2Ny4yMTA5MzggNDA0LjQyMTg3NSAyNjUuNjM2NzE5IDQwNC42NjAxNTYgMjYwLjA5Mzc1IDQwNy45OTIxODggQyAyNjMuMzE2NDA2IDQwNC40ODA0NjkgMjY0LjQ0MTQwNiA0MDIuOTk2MDk0IDI2Ni40NTcwMzEgNDAwLjA1MDc4MSBDIDI2MS4zMjAzMTIgNDAwLjMxNjQwNiAyNTMuODY3MTg4IDQwMC45NDE0MDYgMjQ4LjUyNzM0NCA0MDIuMTEzMjgxIEMgMjUzLjE3OTY4OCAzOTkuNjUyMzQ0IDI2Mi4zNzEwOTQgMzk2Ljg4MjgxMiAyNjcuMjE4NzUgMzk2LjIzNDM3NSBDIDI2Ni4wODk4NDQgMzk0LjY4NzUgMjU2Ljk5MjE4OCAzODkuNzUzOTA2IDI1NC43MjY1NjIgMzg4LjgxMjUgQyAyNjEuOTI1NzgxIDM4OS4zNzEwOTQgMjcwLjczNDM3NSAzOTIuMDQ2ODc1IDI3NC45OTYwOTQgMzk0LjY3NTc4MSBDIDI3Ni43MTA5MzggMzk0LjE1MjM0NCAyNzguNDMzNTk0IDM5NC4xMTMyODEgMjgxLjU0Mjk2OSAzOTMuODM1OTM4IEMgMjgwLjc1MzkwNiAzOTUuMjEwOTM4IDI4MC43MzQzNzUgMzk2IDI3Ny42NjQwNjIgMzk4LjAyMzQzOCBDIDI3OC41MTU2MjUgNDAwLjI5Njg3NSAyNzYuNDkyMTg4IDQxMi43OTI5NjkgMjc0LjgyMDMxMiA0MTYuMTIxMDk0IEMgMjc0Ljc0NjA5NCA0MTAuODgyODEyIDI3NC4yNzczNDQgNDA0LjI2OTUzMSAyNzIuMzQ3NjU2IDQwMS40MTAxNTYgIi8+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgZmlsbD0icmdiKDEwMCUsIDEwMCUsIDEwMCUpIiBmaWxsLW9wYWNpdHk9IjEiIGQ9Ik0gMjM0Ljg2MzI4MSA0NDYuMjQ2MDk0IEMgMjMxLjkxMDE1NiA0NDUuMTUyMzQ0IDIyOS43ODkwNjIgNDQzLjg3ODkwNiAyMjcuNDYwOTM4IDQ0MS42OTkyMTkgQyAyMjguMTU2MjUgNDM5Ljc4NTE1NiAyMjguOTUzMTI1IDQzOC4yNjE3MTkgMjMwLjI2MTcxOSA0MzYuMzUxNTYyIEMgMjI3Ljg1NTQ2OSA0MzYuNjk1MzEyIDIyNi4xMTcxODggNDM2Ljk1NzAzMSAyMjQuMDUwNzgxIDQzNy4zNjMyODEgQyAyMjIuMzU5Mzc1IDQzNC40MTQwNjIgMjIxLjYxMzI4MSA0MzEuNTk3NjU2IDIyMC43NTM5MDYgNDI3LjY2MDE1NiBDIDIyMC4yODkwNjIgNDMxLjgyNDIxOSAyMjAuMTI4OTA2IDQzNC44MDQ2ODggMjIwLjcyMjY1NiA0MzguMTMyODEyIEMgMjE4LjgzMjAzMSA0MzguNjQ0NTMxIDIxNy40ODgyODEgNDM5LjExMzI4MSAyMTUuOTMzNTk0IDQzOS44MDQ2ODggQyAyMTguMTA1NDY5IDQ0MS4xNDg0MzggMjE5Ljg2NzE4OCA0NDIuMTg3NSAyMjIuMzE2NDA2IDQ0My4zMDg1OTQgQyAyMjMuNjEzMjgxIDQ0Ni4xMTMyODEgMjI0Ljk3MjY1NiA0NDguMDIzNDM4IDIyNy4xNjAxNTYgNDUwLjE2NDA2MiBDIDIyNi42NDA2MjUgNDQ4LjMzNTkzOCAyMjYuNTE1NjI1IDQ0Ni44NjcxODggMjI2LjcwNzAzMSA0NDQuOTQxNDA2IEMgMjI5LjQ0MTQwNiA0NDUuNzQyMTg4IDIzMS43NjU2MjUgNDQ2LjE0NDUzMSAyMzQuODYzMjgxIDQ0Ni4yNDYwOTQgIi8+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgZmlsbD0icmdiKDEwMCUsIDEwMCUsIDEwMCUpIiBmaWxsLW9wYWNpdHk9IjEiIGQ9Ik0gMjQyLjUyNzM0NCA0MDQuNjc1NzgxIEMgMjQxLjU5NzY1NiA0MDUuODU5Mzc1IDI0MC41MjczNDQgNDA4LjA3NDIxOSAyNDAuMjU3ODEyIDQwOS4xMTMyODEgQyAyNDcuODI0MjE5IDQxMC4xNTIzNDQgMjUzLjkxNzk2OSA0MTQuMDM1MTU2IDI1My45MTc5NjkgNDE0LjAzNTE1NiBMIDI1My45MjU3ODEgNDE0LjAzNTE1NiBDIDI0Ny4yNjE3MTkgNDEyLjg2MzI4MSAyNDMuNzg1MTU2IDQxMy4wMDM5MDYgMjQxLjMxNjQwNiA0MTMuMjI2NTYyIEMgMjM4Ljg0NzY1NiA0MTMuNDY4NzUgMjM4LjM1MTU2MiA0MTMuNzU3ODEyIDIzOC4zNTE1NjIgNDEzLjc1NzgxMiBDIDIzNi41NjY0MDYgNDE3LjY0ODQzOCAyMzUuNDk2MDk0IDQyNC4zOTQ1MzEgMjM1LjQ5NjA5NCA0MjQuMzk4NDM4IEMgMjM0LjI4OTA2MiA0MjEuNDkyMTg4IDIzMi41NDY4NzUgNDE1LjY2NDA2MiAyMzIuNTQ2ODc1IDQxNS42NjQwNjIgQyAyMjkuMTk5MjE5IDQxNy40NjA5MzggMjIxLjUxMTcxOSA0MjQuNjkxNDA2IDIyMS41MTE3MTkgNDI0LjY5MTQwNiBMIDIyMS41MDc4MTIgNDI0LjY5MTQwNiBDIDIyNS43MzQzNzUgNDE2LjIyNjU2MiAyMzAuMDE5NTMxIDQxMi4zNDM3NSAyMzAuMDE5NTMxIDQxMi4zNDM3NSBMIDIzMC4wMjM0MzggNDEyLjM0Mzc1IEMgMjI4LjU1MDc4MSA0MTAuODY3MTg4IDIyNC42Nzk2ODggNDEwLjEzMjgxMiAyMjEuODU5Mzc1IDQxMCBDIDIyMy4zMjgxMjUgNDA5LjM5NDUzMSAyMjcuMTAxNTYyIDQwOC42OTE0MDYgMjI5Ljk4ODI4MSA0MDguNTYyNSBDIDIzMi44ODI4MTIgNDA4LjQ3MjY1NiAyMzQuNjM2NzE5IDQwOC42NTIzNDQgMjM0LjYzNjcxOSA0MDguNjUyMzQ0IEwgMjM0LjY0NDUzMSA0MDguNjUyMzQ0IEMgMjM3LjIzMDQ2OSA0MDYuNjA5Mzc1IDI0MS4xNDg0MzggNDA0Ljg4MjgxMiAyNDIuNTI3MzQ0IDQwNC42NzU3ODEgIi8+CjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgZmlsbD0icmdiKDEwMCUsIDEwMCUsIDEwMCUpIiBmaWxsLW9wYWNpdHk9IjEiIGQ9Ik0gMjUwLjU1NDY4OCA0NDEuMDAzOTA2IEMgMjQ5LjIwNzAzMSA0NDIuODA4NTk0IDI0OC4wNzAzMTIgNDQ0LjIzODI4MSAyNDYuNTc4MTI1IDQ0NS45MDIzNDQgQyAyNDQuMDI3MzQ0IDQ0Ni41OTc2NTYgMjQxLjk5NjA5NCA0NDYuODU5Mzc1IDIzOS41MDc4MTIgNDQ2Ljg3MTA5NCBDIDI0MS4wMzUxNTYgNDQ3LjY1NjI1IDI0Mi41MTk1MzEgNDQ4LjE0MDYyNSAyNDQuMTAxNTYyIDQ0OC40NTcwMzEgQyAyNDIuNTE5NTMxIDQ0OS45MDYyNSAyNDEuMTYwMTU2IDQ1MC45MzM1OTQgMjM5LjYxNzE4OCA0NTEuOTE0MDYyIEMgMjQyLjIwNzAzMSA0NTEuMzAwNzgxIDI0NS42MzY3MTkgNDUwLjE5MTQwNiAyNDguMTY0MDYyIDQ0OC43MDMxMjUgQyAyNDkuNDc2NTYyIDQ0OC43NDYwOTQgMjUwLjcxODc1IDQ0OC42NjQwNjIgMjUxLjYyNSA0NDguNDk2MDk0IEMgMjUxLjQxMDE1NiA0NDcuNzE0ODQ0IDI1MS4yNTM5MDYgNDQ3LjE0NDUzMSAyNTEuMDUwNzgxIDQ0Ni4xMzY3MTkgQyAyNTMuNDQ1MzEyIDQ0NC4yODUxNTYgMjU1LjE5MTQwNiA0NDIuNjEzMjgxIDI1Ny4xNTYyNSA0NDAuNjA1NDY5IEMgMjU1LjA1MDc4MSA0NDIuMDc4MTI1IDI1My4yMTQ4NDQgNDQzLjE4NzUgMjUwLjgwMDc4MSA0NDQuMzM1OTM4IEMgMjUwLjY4MzU5NCA0NDMuMjEwOTM4IDI1MC42MDkzNzUgNDQyLjI2NTYyNSAyNTAuNTU0Njg4IDQ0MS4wMDM5MDYgIi8+Cjwvc3ZnPgo=","ING":"data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIGlkPSJMYXllcl8xIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB4PSIwcHgiIHk9IjBweCIgdmlld0JveD0iLTc5OS42IDM2NiA3NjEuNCAxODkuNCIgc3R5bGU9ImVuYWJsZS1iYWNrZ3JvdW5kOm5ldyAtNzk5LjYgMzY2IDc2MS40IDE4OS40OyIgeG1sOnNwYWNlPSJwcmVzZXJ2ZSI+CiA8c3R5bGUgdHlwZT0idGV4dC9jc3MiPgogIC5zdDB7ZmlsbDojMDAwMDY2O30KCS5zdDF7ZmlsbDojRkY2MjAwO30KIDwvc3R5bGU+CiA8Zz4KICA8cGF0aCBjbGFzcz0ic3QwIiBkPSJNLTc5OS42LDU1MS42di01LjFjMTIuMiwwLDIxLjEtMS4zLDIxLjEtMTkuMnYtOTMuNGMwLTE4LjYtNy0xOC42LTIxLjEtMTguNnYtNS44aDcxLjd2NS44JiN4QTsmI3g5OyYjeDk7Yy0xNC43LDAtMjAuNSwwLTIwLjUsMTguNnY5My40YzAsMTcuOSw3LjcsMTkuMiwyMC41LDE5LjJ2NS4xSC03OTkuNnogTS01NTIsNDQ0LjF2MTA4LjhoLTguM2wtMTA5LjQtMTEyLjZjMC42LDMuMiwwLjYsNS44LDAuNiw5JiN4QTsmI3g5OyYjeDk7djY4LjVjMCwyMS4xLDAsMjguOCwxOS4yLDI4Ljh2NS4xaC01MS4ydi01LjFjMTkuMiwwLDE5LjItOS42LDE5LjItMjguOHYtNzguMWMwLTEyLjIsMC0yNC4zLTE5LjgtMjQuM3YtNS44aDQ4bDg5LjYsOTIuMSYjeEE7JiN4OTsmI3g5O2MtMC42LTIuNi0wLjYtMy44LTAuNi03Ljd2LTQ5LjljMC0yMC41LDAuNi0yOC44LTE4LjYtMjguOHYtNS44aDUxLjJ2NS44Qy01NTEuNCw0MTUuMy01NTIsNDIyLjktNTUyLDQ0NC4xTC01NTIsNDQ0LjF6JiN4QTsmI3g5OyYjeDk7IE0tMzc1LjQsNTAzLjZWNTQwYy0yMC41LDEwLjItMzkuNywxNS40LTU4LjksMTUuNGMtNTMuMSwwLTg1LjEtMzEuNC04NS4xLTcxYzAtNDIuOSwzNi41LTc4LjEsODMuMi03OC4xJiN4QTsmI3g5OyYjeDk7YzExLjUsMCwyMC41LDIuNiwyOS40LDUuMWM2LjQsMS45LDEwLjIsNC41LDE0LjcsNC41YzMuMiwwLDQuNS01LjgsNS4xLTkuNmg1LjFsNC41LDQ5LjNoLTYuNGMtMi42LTkuNi03LTE3LjktMTIuOC0yMyYjeEE7JiN4OTsmI3g5O2MtOS42LTEwLjItMjMtMTUuNC0zOC40LTE1LjRjLTMyLDAtNTAuNSwyNS42LTUwLjUsNjRjMCwzNy44LDIzLDYyLjcsNTMuMSw2Mi43YzksMCwxNy4zLTEuOSwyNy41LTYuNHYtMzcuMSYjeEE7JiN4OTsmI3g5O2MwLTEyLjItMS45LTE2LjYtMTkuMi0xNi42VjQ3OGg2NHY1LjhDLTM3Niw0ODMuNy0zNzUuNCw0ODguOS0zNzUuNCw1MDMuNkwtMzc1LjQsNTAzLjZ6Ij4KICA8L3BhdGg+CiAgPHBhdGggY2xhc3M9InN0MSIgZD0iTS0yNTEuOSw0MzQuNWMtMC42LTEuOS0zLjIsMC01LjgtMS4zYzAsMS4zLDAsMS45LDEuMywzLjJDLTI1NC41LDQzNS4xLTI1MS45LDQzNC41LTI1MS45LDQzNC41TC0yNTEuOSw0MzQuNSYjeEE7JiN4OTsmI3g5O3ogTS0yNDcuNCw0MDcuNmMwLTEuMy0xLjMtMS45LTIuNi0zLjJoLTEyLjJjMCwxLjksMS4zLDMuMiwyLjYsMy4yYzAsMS45LDEuOSwyLjYsMi42LDMuMmMxLjMsMC42LDEuOSwwLjYsMy4yLDAmI3hBOyYjeDk7JiN4OTtjMS45LDAuNiwxLjktMS4zLDIuNiwwYzAsMi42LDAsNC41LTAuNiw2LjRjMCwzLjgtMy4yLDMuMi01LjgsNS4xYzAsMS4zLTEuOSwzLjgsMCw1LjFjMS4zLTAuNiwyLjYtMS4zLDUuMS0yLjYmI3hBOyYjeDk7JiN4OTtjMC0xLjMsMS4zLTIuNiwzLjItMy44Qy0yNDkuMyw0MTYuNS0yNDcuNCw0MTIuMS0yNDcuNCw0MDcuNkwtMjQ3LjQsNDA3LjZ6IE0tMjI0LjQsNDM3di0yLjZoLTUuMWwtMC42LDAuNkwtMjI0LjQsNDM3eiYjeEE7JiN4OTsmI3g5OyBNLTI1NC41LDM5MC4zYy0wLjYtNS4xLTYuNC01LjgtOS03LjdoLTEuOWMtMy44LDEuMy01LjEsNS44LTUuMSw5YzEuMyw0LjUsMy44LDEuOSw1LjgsNC41Qy0yNjIuMSwzOTQuOC0yNTcsMzkxLTI1NC41LDM5MC4zJiN4QTsmI3g5OyYjeDk7TC0yNTQuNSwzOTAuM3ogTS0yNDMuNiwzOTUuNGMtMC42LTAuNi0zLjgsMC42LTUuOCwxLjNjLTEuOSwwLjYtMy4yLDEuOS0zLjIsMy44aDUuOEMtMjQ2LjgsMzk4LjYtMjQ0LjIsMzk2LjctMjQzLjYsMzk1LjQmI3hBOyYjeDk7JiN4OTtMLTI0My42LDM5NS40eiBNLTIxOCw0MDYuM2MwLDAsMC42LDAsMC0wLjZsLTEwLjktMS4zYy0xLjMsMS4zLTMuOCwxLjMtMy44LDMuMmgtMS4zYzEuMywzLjgsMS4zLDguMywxLjMsMTIuOCYjeEE7JiN4OTsmI3g5O2MxLjksMC42LDMuOCwxLjksMy44LDQuNWMyLjYsMS4zLDQuNSwxLjksNi40LDMuMmMwLjYtMC42LDEuMy0xLjksMS45LTMuMmMtMS45LTIuNi02LjQtMS4zLTYuNC01LjhsLTMuMi0xLjNjMC0yLjYsMC01LjgtMC42LTcuNyYjeEE7JiN4OTsmI3g5O2wwLjYtMC42YzAsMC42LDAuNiwxLjMsMS4zLDEuOWMyLjYsMCw0LjUsMC42LDYuNC0wLjZjMC42LTAuNiwwLjYtMy4yLDEuOS0zLjJDLTIxOS45LDQwNy42LTIxOC42LDQwNy42LTIxOCw0MDYuM0wtMjE4LDQwNi4zeiYjeEE7JiN4OTsmI3g5OyBNLTIyNi4zLDQwMC42YzAtMS45LDAtMS45LTAuNi0xLjljLTIuNiwwLTIuNi0zLjgtNC41LTMuMmMtMS4zLDAtMi42LTAuNi0zLjgsMGMwLDAuNiwwLDAuNiwxLjMsMC42YzIuNiwwLDEuMywzLjgsMy4yLDQuNSYjeEE7JiN4OTsmI3g5O0gtMjI2LjN6IE0tMjA5LDM5Ny40YzAuNi0yLjYsMC42LTctMS4zLTkuNmMtMC42LTEuOS0zLjItMy4yLTUuOC01LjFsLTMuOCwxLjljLTEuOSwxLjMtMi42LDMuMi0yLjYsNS44YzMuMiwxLjMsNyw1LjEsOC4zLDguMyYjeEE7JiN4OTsmI3g5O2gxLjNDLTIxMC45LDM5Ny40LTIxMC4zLDM5OC42LTIwOSwzOTcuNEwtMjA5LDM5Ny40eiBNLTMxNCw1MzguOGMtMC42LDAtMS45LTEuOS0zLjItMS45Yy0xLjksMy4yLDAsNS4xLDAsOSYjeEE7JiN4OTsmI3g5O2MwLDEuMy0wLjYsMy4yLTAuNiwzLjJjLTEuMywwLTMuMi0yLjYtMy4yLTQuNXYtOC4zbDMuOC01LjFDLTMxNCw1MzMtMzEyLjcsNTM2LjItMzE0LDUzOC44TC0zMTQsNTM4Ljh6IE0tMzAwLjUsNTMzJiN4QTsmI3g5OyYjeDk7YzAsMS45LTAuNiwzLjgtMS45LDUuOGMtMC42LTIuNi0xLjktNS4xLTQuNS01LjFjLTEuOSw0LjUtMi42LDUuOCwwLDEyLjJjLTEuOSwxLjMtMi42LDEuOS01LjEsMy4yYy0wLjYtMi42LTAuNi01LjgtMC42LTcuNyYjeEE7JiN4OTsmI3g5O2MwLTMuOCwwLjYtNy43LDEuMy0xMC4yYzEuOS0xLjksMi42LTQuNSw0LjUtNS4xaDUuMWMtMi42LDAtMi42LDEuOS0yLjYsMy4yQy0zMDMuMSw1MjkuOC0zMDAuNSw1MzAuNC0zMDAuNSw1MzNMLTMwMC41LDUzM3omI3hBOyYjeDk7JiN4OTsgTS0yODIuNiw1MzYuMmMwLDMuOC03LDkuNi03LDkuNmMwLTIuNiwxLjktNS44LDEuOS05YzAsMC0yLjYtMS45LTQuNS0xLjljLTEuMywxLjMtMS4zLDEuOS0xLjksMy44Yy0xLjMsMy4yLTQuNSw1LjgtNS4xLDkmI3hBOyYjeDk7JiN4OTtjLTAuNiwwLTAuNi0wLjYtMC42LTAuNmMwLTUuMSwwLjYtMTMuNCwzLjgtMTcuM2MyLjYtMy4yLDQuNS0zLjIsNy43LTMuMmgyLjZsLTEuOSwzLjJDLTI4NS44LDUzMS4xLTI4Mi42LDUzMy0yODIuNiw1MzYuMiYjeEE7JiN4OTsmI3g5O0wtMjgyLjYsNTM2LjJ6IE0tMjY5LjIsNTMxLjFsLTEuMyw1LjFsLTMuMi05LjZjLTMuOC0zLjItOS0zLjgtMTEuNS01LjhjLTEuOS0wLjYtMS45LDAuNi0yLjYsMGMwLTEuMywwLTIuNiwxLjMtNC41aDMuMmwzLjIsMS45JiN4QTsmI3g5OyYjeDk7YzEuMywxLjMsNS4xLDEuMyw1LjEsNC41YzAsMC42LTAuNiwwLjYsMC42LDMuMmw1LjEsMC42VjUzMS4xeiBNLTI2MS41LDUyMy40bC0zLjIsMy4yYy0xLjMtMC42LDAtMy4yLTEuOS01LjEmI3hBOyYjeDk7JiN4OTtjMC0wLjYsMS4zLTEuMywwLjYtMS45Yy0wLjYtMC42LTYuNC0zLjItNi40LTMuMmMtMS45LTEuMy00LjUtMy4yLTYuNC01LjFjLTEuOSwwLTMuOCwwLjYtNi40LDEuM3YtMS4zYzEuMy0xLjksMS4zLTQuNSw0LjUtNC41JiN4QTsmI3g5OyYjeDk7YzEuMywwLDMuMiwwLDQuNSwxLjNjMS45LDAsMy4yLDIuNiw0LjUsMy4yYzIuNiwxLjksNC41LDMuMiw1LjgsNC41YzAsMS4zLDAuNiwyLjYsMS4zLDMuMkMtMjYxLjUsNTE4LjktMjYyLjEsNTIxLjUtMjYxLjUsNTIzLjQmI3hBOyYjeDk7JiN4OTtMLTI2MS41LDUyMy40eiBNLTI1OC45LDUwOGMwLDEuMy0wLjYsNy43LTAuNiw3LjdjLTAuNi0zLjgtMy4yLTcuNy02LjQtNy43Yy0xLjMtMS4zLTMuMi0yLjYtMy4yLTQuNWMtMS4zLTEuMy0zLjIsMC01LjEtMS4zJiN4QTsmI3g5OyYjeDk7Yy0xLjksMC00LjUsMC02LjQsMS4zdi0xLjNsMy4yLTQuNWMzLjgsMC42LDguMywwLDksMi42YzIuNiwxLjksNS4xLDMuMiw1LjgsNC41djEuM0MtMjYyLjEsNTA2LjgtMjU5LjYsNTA3LjQtMjU4LjksNTA4JiN4QTsmI3g5OyYjeDk7TC0yNTguOSw1MDh6IE0tMjYxLjUsNDgxLjhsLTEuOSw3LjdjLTIuNiwxLjktNS44LDEuMy05LDEuM2MzLjgtMS4zLDctNS44LDktOUMtMjYyLjgsNDgxLjItMjYyLjEsNDgxLjgtMjYxLjUsNDgxLjhMLTI2MS41LDQ4MS44JiN4QTsmI3g5OyYjeDk7eiBNLTI2OC41LDQ3Ni4xYzAsMS45LTAuNiw0LjUtMy4yLDdjLTAuNiwwLjYtMS45LDEuMy0xLjksMS4zYzAtMy4yLDEuMy01LjgsMS4zLTcuN0MtMjcwLjUsNDc2LjEtMjY5LjIsNDc0LjgtMjY4LjUsNDc2LjEmI3hBOyYjeDk7JiN4OTtMLTI2OC41LDQ3Ni4xeiBNLTI3NC4zLDQ2OC40Yy0yLjYsMi42LTUuMSwzLjItNS44LDYuNGMwLTEuMy0wLjYtMy4yLTEuMy0zLjhjMC42LTIuNiwxLjktMy4yLDIuNi0zLjgmI3hBOyYjeDk7JiN4OTtDLTI3Ny41LDQ2Ny43LTI3Ni4yLDQ2Ny43LTI3NC4zLDQ2OC40TC0yNzQuMyw0NjguNHogTS0yMzcuMiw1MDYuOGMtMS45LDEuMy0zLjgsMS4zLTYuNCwxLjNsLTMuMi00LjVoNy43TC0yMzcuMiw1MDYuOHomI3hBOyYjeDk7JiN4OTsgTS0yNDcuNCw0ODMuN2MtMS45LDIuNi0zLjIsNS44LTYuNCw3Yy0xLjMsMC0zLjgsMC42LTcsMGMxLjMtMS4zLDMuMi0xLjksNS4xLTMuMmwzLjgtMy44SC0yNDcuNHogTS0yMDAuNyw1MzYuOGwtMS45LDEuOSYjeEE7JiN4OTsmI3g5O2MtMS4zLTEuOS0wLjYtNS44LTMuMi02LjRjLTIuNiwwLTQuNS0yLjYtNS4xLTMuMmwxLjktMC42YzAsMCwwLjYtMC42LDEuOSwwYzEuMywwLjYsMS45LDEuMywxLjksMi42YzEuMywxLjMsMi42LDAsMy44LDEuMyYjeEE7JiN4OTsmI3g5O0MtMjAwLjcsNTMzLjYtMjAwLjEsNTM2LjItMjAwLjcsNTM2LjhMLTIwMC43LDUzNi44eiBNLTIzOC41LDQ4Ny42Yy0wLjYsMy4yLTEuOSwzLjgtNC41LDcuN2MtMS4zLDAuNi00LjUsMS4zLTcuNywyLjYmI3hBOyYjeDk7JiN4OTtjMC42LTEuMywxLjktMS45LDMuMi0zLjJjMC42LTEuOSwzLjItMy44LDMuMi01LjhDLTI0MS43LDQ4Ny42LTI0MC40LDQ4Ny42LTIzOC41LDQ4Ny42TC0yMzguNSw0ODcuNnogTS0yNjIuOCw0NjkuNyYjeEE7JiN4OTsmI3g5O2MtMy4yLTEuMy02LjQtMy44LTcuNy02LjRjLTEuMy0xLjktMS45LTQuNS0xLjktNi40YzEuOSwwLDMuMiwxLjksMy44LDIuNnYwLjZDLTI2Niw0NjMuMy0yNjMuNCw0NjUuOC0yNjIuOCw0NjkuN0wtMjYyLjgsNDY5Ljd6JiN4QTsmI3g5OyYjeDk7IE0tMjIzLjcsNTA2LjFoLTAuNmMtMC42LDAtNC41LTEuMy01LjEtMi42Yy0wLjYtMS4zLTAuNi0zLjItMC42LTMuMmgzLjhMLTIyMy43LDUwNi4xeiBNLTE4My40LDUyOS44YzAsMS4zLTEuMywzLjgtMS45LDYuNCYjeEE7JiN4OTsmI3g5O2MtMC42LTMuMi0xLjktNy43LTUuOC03LjdjMC0xLjktMC42LTIuNi0yLjYtNC41bC00LjUtMC42YzAuNiwyLjYsMy44LDIuNiwxLjksNS4xYzEuOSwxLjMsMy4yLDEuMyw0LjUsMy44YzAuNiwxLjMsMCwzLjgsMC42LDQuNSYjeEE7JiN4OTsmI3g5O2wtMy4yLDEuOWMwLTIuNiwwLjYtNy43LTMuMi05Yy0yLjYsMS4zLTMuMi0zLjItNS44LTMuOGMtMC42LDAtMC42LTIuNi0yLjYtMS45Yy0yLjYsMS45LTUuMSwwLTcuNywxLjlsMi42LTQuNSYjeEE7JiN4OTsmI3g5O2MxLjktMS4zLDMuOC0wLjYsNS44LTEuM2w0LjUtMC42YzMuOCwwLDcsMS45LDExLjUsMy44YzEuOSwwLjYsMy4yLDIuNiwzLjIsNC41Qy0xODUuMyw1MjguNS0xODMuNCw1MjguNS0xODMuNCw1MjkuOCYjeEE7JiN4OTsmI3g5O0wtMTgzLjQsNTI5Ljh6IE0tMjU2LjQsNDYybC0xLjMsNi40Yy0xLjktMy4yLTMuMi01LjgtMy44LTkuNkwtMjU2LjQsNDYyeiBNLTI0Ni44LDQ3Ni43Yy0yLjYtMy4yLTUuMS01LjgtNS4xLTkmI3hBOyYjeDk7JiN4OTtjMS4zLDAsMi42LDAsNC41LDAuNkMtMjQ3LjQsNDcwLjktMjQ2LjgsNDczLjUtMjQ2LjgsNDc2LjdMLTI0Ni44LDQ3Ni43eiBNLTE4OC41LDUxOS42Yy0xLjktMS4zLTUuMS0xLjMtNS44LTMuOCYjeEE7JiN4OTsmI3g5O2MtMS45LTAuNi0zLjgtMC42LTUuOC0wLjZjLTIuNiwwLjYtNS4xLDAuNi03LDAuNmMtMC42LDAsMC0wLjYtMS4zLTEuM2MtMi42LDEuMy01LjgsMS4zLTksNC41bDIuNi02LjRjMS45LDAsMy44LTEuMyw0LjUtMS4zJiN4QTsmI3g5OyYjeDk7YzEuOSwwLDMuOCwwLDUuMSwwbDAsMGM1LjgsMCwxMi4yLDAsMTYuNiw0LjVWNTE5LjZ6IE0tMjE4LjYsNDkwLjhjLTEuMywwLjYtMy44LDEuOS01LjgsMS45Yy0zLjItMi42LTUuMS01LjgtOC4zLTkuNmw4LjMsMS4zJiN4QTsmI3g5OyYjeDk7Qy0yMjMuMSw0ODUuNy0yMTkuOSw0ODguOS0yMTguNiw0OTAuOEwtMjE4LjYsNDkwLjh6IE0tMjM1LjksNDY4LjRjMCwzLjItMC42LDguMy0zLjgsOS42bC0xLjMtNS4xJiN4QTsmI3g5OyYjeDk7Qy0yMzkuMSw0NzEuNi0yMzcuOCw0NzAuOS0yMzUuOSw0NjguNEwtMjM1LjksNDY4LjR6IE0tMTg5LjIsNTA5LjNjLTIuNiwwLTQuNSwwLTYuNC0yLjZjLTAuNiwwLTEuMy0xLjMtMS45LTAuNiYjeEE7JiN4OTsmI3g5O2MtMi42LDEuOS01LjEtMS4zLTguMy0wLjZjLTEuMywxLjMtMi42LDIuNi01LjEsMi42bDAsMGMwLTEuOSwwLjYtMy4yLDIuNi00LjVjMy4yLDEuMyw1LjgtNS44LDktMS45YzEuMywwLjYsMy4yLDAuNiwzLjgsMC42JiN4QTsmI3g5OyYjeDk7Qy0xOTEuNyw1MDMuNi0xOTEuMSw1MDYuOC0xODkuMiw1MDkuM0wtMTg5LjIsNTA5LjN6IE0tMTc3LjcsNTI4LjVoLTAuNmMtMC42LTEuOS0xLjMtMi42LTIuNi0yLjZjMS45LTUuOC0xLjMtMTAuMi0yLjYtMTQuN3YtMS45JiN4QTsmI3g5OyYjeDk7YzEuOSwyLjYsNS44LDUuMSw1LjEsNy43Qy0xNzcuNyw1MjEuNS0xNzcuNyw1MjYtMTc3LjcsNTI4LjVMLTE3Ny43LDUyOC41eiBNLTIyNC40LDQ3Ni43Yy0yLjYtMS45LTctMi42LTYuNC01LjgmI3hBOyYjeDk7JiN4OTtjMS4zLTIuNiwyLjYtMi42LDMuOC0zLjhDLTIyNi4zLDQ3MC45LTIyNi4zLDQ3My41LTIyNC40LDQ3Ni43TC0yMjQuNCw0NzYuN3ogTS0yNzYuOCw0MTAuOGwtMi42LDIuNmMwLjYsNS4xLTEuMyw5LTEuMywxMy40JiN4QTsmI3g5OyYjeDk7bC0yLjYtOC4zYzAuNi0xLjksMC42LTMuOCwyLjYtNi40TC0yNzYuOCw0MTAuOHogTS0yMDAuNyw0ODcuNmgtMS45Yy01LjgsMS45LTEwLjItMS4zLTE0LjctNC41YzIuNi0xLjMsNi40LTEuOSw5LTEuOWwxLjksMy4yJiN4QTsmI3g5OyYjeDk7Qy0yMDUuMiw0ODUtMjAyLjYsNDg2LjMtMjAwLjcsNDg3LjZMLTIwMC43LDQ4Ny42eiBNLTIyNi45LDQ0Ni42Yy0wLjYsMi42LTEuOSw3LjctNC41LDkuNmMwLTEuOS0xLjMtMy4yLTIuNi00LjV2MS4zJiN4QTsmI3g5OyYjeDk7YzAsMS4zLTEuMywzLjItMS4zLDUuMWMtMS4zLDAuNi0zLjIsMS4zLTUuMSwwLjZ2LTEuOWMtMC42LTAuNi0wLjYtMi42LTAuNi0zLjhsLTAuNi0wLjZjLTEuMywwLjYtMS4zLDEuOS0xLjMsMi42JiN4QTsmI3g5OyYjeDk7Yy0wLjYsMS4zLTEuMywxLjktMS4zLDMuOGMtMi42LDAtMy4yLTAuNi01LjEtMS45di00LjVjMC0wLjYsMC0wLjYsMC0wLjZsLTIuNiwyLjZjLTIuNi0xLjktMi42LTUuOC0yLjYtOC4zJiN4QTsmI3g5OyYjeDk7YzcuNy00LjUsMTcuOS0zLjIsMjQuMy0wLjZDLTIyOC45LDQ0Ni0yMjguMiw0NDYtMjI2LjksNDQ2LjZMLTIyNi45LDQ0Ni42eiBNLTIxMi45LDQ3NC4xYy0xLjksMC42LTUuMSwxLjktNi40LTAuNiYjeEE7JiN4OTsmI3g5O2MtMi42LTUuMS0xLjMtOSwwLTEyLjJjMS4zLDIuNiwxLjMsNS44LDEuOSw4LjNDLTIxNi43LDQ3MS42LTIxMy41LDQ3Mi45LTIxMi45LDQ3NC4xTC0yMTIuOSw0NzQuMXogTS0yNzcuNSw0MDMuMWwtMy44LDEuMyYjeEE7JiN4OTsmI3g5O2wwLjYtMi42YzAuNi0xLjMsMS4zLTMuMiwzLjItNC41VjQwMy4xeiBNLTE5Mi40LDQ4MS44Yy0xLjksMC01LjgsMC03LjctMS4zYy0zLjItMS45LTMuOC0yLjYtNS44LTMuOGMyLjYtMS45LDUuMS0xLjksNS44LTIuNiYjeEE7JiN4OTsmI3g5O0MtMTk4LjEsNDc2LjctMTk2LjIsNDc5LjktMTkyLjQsNDgxLjhMLTE5Mi40LDQ4MS44eiBNLTIwNi41LDQ2Ny43Yy0yLjYsMC42LTQuNS0xLjktNy0zLjJjLTEuMy0yLjYtMS4zLTUuOC0xLjktNy43JiN4QTsmI3g5OyYjeDk7YzEuOSwxLjksNi40LDEuOSw1LjEsNi40Qy0yMTAuMyw0NjQuNS0yMDguNCw0NjUuOC0yMDYuNSw0NjcuN0wtMjA2LjUsNDY3Ljd6IE0tMTY0LjksNTAzLjZjMCwzLjItMS45LDUuOC0yLjYsOSYjeEE7JiN4OTsmI3g5O2MwLTMuMi0wLjYtNS44LTIuNi03LjdjMC0xLjMsMS45LTEuMywwLjYtMi42YzAsMC0yLjYtMS45LTIuNi0zLjhzMS45LTMuMiwyLjYtNS4xYzAtMC42LDEuOSwxLjMsMS45LDQuNWMwLDAsMCwxLjktMC42LDIuNiYjeEE7JiN4OTsmI3g5O0MtMTY4LjEsNTAyLjMtMTY0LjksNTAyLjMtMTY0LjksNTAzLjZMLTE2NC45LDUwMy42eiBNLTE1Mi43LDUwOS4zYzAsMi42LTMuMiw1LjgtNC41LDcuN2MxLjMtMi42LDEuMy03LjcsMC03LjcmI3hBOyYjeDk7JiN4OTtjLTAuNi0wLjYtMy4yLDAtMy4yLTEuM2MwLTEuMywwLjYtMy4yLDAuNi00LjVjMC0xLjktMS4zLTMuMi0xLjMtMy44YzAtMy4yLDMuMi0zLjgsNC41LTUuOGMwLjYsMS45LDAuNiwzLjgsMC42LDYuNCYjeEE7JiN4OTsmI3g5O2MwLDEuMywxLjMsNC41LDAsN0MtMTU1LjksNTA4LjctMTUyLjcsNTA4LTE1Mi43LDUwOS4zTC0xNTIuNyw1MDkuM3ogTS0xOTQuMyw0NjJjLTMuMiwwLTYuNCwxLjMtOC4zLTEuOWMxLjMtMC42LDIuNi0xLjksMy4yLTMuMiYjeEE7JiN4OTsmI3g5O0wtMTk0LjMsNDYyeiBNLTE4MC4yLDQ3My41bC0yLjYsMC42Yy01LjgsMC04LjMtMS4zLTEwLjktMy4yYzIuNiwwLDUuMS0yLjYsNS4xLTIuNkMtMTg2LDQ3MC45LTE4Mi44LDQ3Mi45LTE4MC4yLDQ3My41JiN4QTsmI3g5OyYjeDk7TC0xODAuMiw0NzMuNXogTS0yMDAuNyw0NDEuNWMtNi40LTMuOC0xMi44LTYuNC0yMC41LTYuNGMwLDEuMywwLDIuNi0wLjYsMy4yYzYuNCwzLjIsMTEuNSw1LjgsMTYuNiwxMC4ydjQuNSYjeEE7JiN4OTsmI3g5O2MtNS4xLTUuMS0xMC4yLTEwLjItMTYuNi0xMS41Yy0wLjYsMC42LTIuNiwxLjktMy4yLDMuOGMtMy44LTIuNi03LjctNS4xLTExLjUtNS44Yy0xLjksMC0yLjYtNS4xLTIuNi01LjEmI3hBOyYjeDk7JiN4OTtjMi42LTEuMywzLjgtMi42LDUuMS01LjFoMS45YzEuMywwLDEuMy0xLjMsMS4zLTIuNmMwLTMuMi02LjQtMy4yLTkuNi0zLjJjLTMuOCwwLTYuNCwwLTguMywxLjNjLTAuNiwwLTAuNiwxLjktMC42LDIuNiYjeEE7JiN4OTsmI3g5O3MxLjksMS45LDEuOSwxLjljMC42LDAsMS45LTEuMywzLjItMS4zYy0wLjYsMy4yLDAsNC41LDMuMiw2LjRsLTAuNiw1LjFjLTUuOCwwLTEwLjIsMS45LTE0LjcsNC41Yy0xLjMtMS4zLTIuNi0yLjYtMy4yLTQuNSYjeEE7JiN4OTsmI3g5O2MtNi40LDEuOS0xNi42LDEwLjItMTYuNiwxMC4ydi0zLjJjNC41LTQuNSwxMC4yLTYuNCwxNC43LTl2LTMuMmMtMS45LTEuMy0zLjgsMC01LjgsMGMtNC41LDAuNi05LDIuNi0xMi4yLDUuMSYjeEE7JiN4OTsmI3g5O2MwLTEuOS0wLjYtMy44LTAuNi0zLjhjNS44LTMuMiwxMi44LTUuOCwxOS4yLTQuNXYtMS45Yy0wLjYtMS4zLTAuNi0yLjYtMS4zLTIuNmMtMy4yLTMuMi02LjQtNy43LTYuNC0xMC45bDEuOS0wLjYmI3hBOyYjeDk7JiN4OTtjLTAuNi0zLjItMS45LTEwLjksMC0xMy40Yy0yLjYtMS4zLTUuOC0zLjgtNi40LTYuNGMtMS4zLTEuOS0xLjktMy44LTIuNi02LjRjMS4zLTMuMiwyLjYtNC41LDMuOC03YzEuMywwLDIuNi0wLjYsMi42LTEuOSYjeEE7JiN4OTsmI3g5O2MyLjYtMC42LDQuNS0zLjIsNy0xLjNjMi42LDAsNC41LDAuNiw1LjgsMS4zYzAsMS4zLDAsMS45LDEuMywyLjZjMy4yLDAsMy4yLDMuMiw0LjUsNS44YzEuMywwLjYsMy4yLDAuNiwzLjgsMC42JiN4QTsmI3g5OyYjeDk7YzMuMiwwLjYsNS44LDAuNiw3LDEuOWMzLjgtMS45LDguMy0yLjYsMTIuOC0xLjljMC42LTEuOSwxLjMtMy44LDEuOS02LjRjMC42LDEuMywwLjYsMCwxLjMsMGMxLjktMS4zLDQuNS0zLjgsOC4zLTMuMiYjeEE7JiN4OTsmI3g5O2MxLjksMS45LDUuMSwwLjYsNywzLjJjMS45LDEuOSwyLjYsNS4xLDQuNSw3LjdjLTEuOSwzLjIsMCw3LTMuMiw4LjNsLTMuMiwzLjJjLTAuNiwwLTAuNiwxLjMtMi42LDEuM2MxLjksMy4yLDAuNiw4LjMtMC42LDEyLjImI3hBOyYjeDk7JiN4OTtjMC42LTAuNiwyLjYtMC42LDIuNi0xLjljMC42LDAsMCwxLjMsMCwxLjl2MS4zYzAsMi42LTEuOSw1LjEtMy44LDdjLTAuNiwzLjItMy4yLDctNyw3Ljd2MS4zYzcuNywwLDEzLjQsMS45LDIxLjEsNS4xVjQ0MS41eiYjeEE7JiN4OTsmI3g5OyBNLTE2MS43LDQ5MC44YzAsMC42LTEuMywxLjktMS45LDEuOWMwLDAtMi42LTIuNi0zLjItNS4xYy0wLjYtMS45LDEuMy01LjgsMS4zLTUuOGMwLjYsMCwxLjMsMS4zLDEuOSwxLjNjMC42LDAuNiwwLDEuOSwwLjYsMy4yJiN4QTsmI3g5OyYjeDk7Qy0xNjEuNyw0ODcuNi0xNjAuNCw0ODkuNS0xNjEuNyw0OTAuOEwtMTYxLjcsNDkwLjh6IE0tMTIwLjcsNTI2bC0wLjYsMC42Yy0yLjYtMC42LTMuOC0xLjMtNy0xLjNjMC0xLjktMS4zLTQuNS0yLjYtNC41JiN4QTsmI3g5OyYjeDk7Yy0zLjIsMC0yLjYsMS45LTUuMSwxLjlsNC41LTQuNWMwLjYtMS4zLDAuNi0xLjMsMS45LTEuM2MxLjMsMS4zLDEuOSwxLjksMy4yLDEuOWMwLDAuNiwwLDEuMy0wLjYsMi42YzEuOSwxLjMsMi42LDAsMy44LDEuMyYjeEE7JiN4OTsmI3g5O0MtMTIyLDUyMy40LTEyMC43LDUyMy40LTEyMC43LDUyNkwtMTIwLjcsNTI2eiBNLTE2OC4xLDQ3OS4zYzAsMS45LTEuMywxLjktMS45LDMuMmMwLDAtMS45LTIuNi0xLjktMy44YzAtMS45LDAtMi42LDAtNC41JiN4QTsmI3g5OyYjeDk7Qy0xNzAsNDc2LjEtMTY4LjEsNDc4LTE2OC4xLDQ3OS4zTC0xNjguMSw0NzkuM3ogTS0xNDguMiw0OTQuNmMwLDMuMi0wLjYsNi40LTAuNiwxMC4yYy0xLjMsMC0xLjMtMS4zLTEuMy0zLjImI3hBOyYjeDk7JiN4OTtjLTAuNi0zLjItMS45LTUuOC0yLjYtOWMtMS4zLTMuOC0zLjgtNy01LjgtMTEuNWMtMC42LTIuNi0zLjItMy4yLTUuMS00LjVjMi42LDAsNS4xLDAsNywxLjljMCwwLjYsMC42LDEuMywxLjksMi42JiN4QTsmI3g5OyYjeDk7YzMuOCwwLDIuNiw1LjEsNS44LDdjLTEuMywxLjMtMS45LDIuNi0zLjIsMy4yQy0xNTAuMiw0OTIuNy0xNDguOSw0OTIuNy0xNDguMiw0OTQuNkwtMTQ4LjIsNDk0LjZ6IE0tMTc0LjUsNDY1LjgmI3hBOyYjeDk7JiN4OTtjLTEuMywxLjMtNS44LDEuOS05LTAuNmw0LjUtMS45Qy0xNzcuNyw0NjQuNS0xNzUuOCw0NjUuMi0xNzQuNSw0NjUuOEwtMTc0LjUsNDY1Ljh6IE0tMTg2LDQ1NC4zYzAsMS45LTIuNiwwLTIuNiwwaC01LjEmI3hBOyYjeDk7JiN4OTtjMC0xLjMtMC42LTEuOS0wLjYtMi42YzEuOS0wLjYsMy4yLTEuOSw1LjEtMC42Qy0xODguNSw0NTIuNC0xODcuMyw0NTQuMy0xODYsNDU0LjNMLTE4Niw0NTQuM3ogTS0xNDEuMiw0OTQmI3hBOyYjeDk7JiN4OTtjMCwxLjktMS4zLDMuOC0wLjYsNS44Yy0wLjYtMy4yLTMuMi02LjQtMy44LTljMC0wLjYtMC42LTAuNiwwLjYtMS4zYzAsMCwyLjYsMCwyLjYsMC42Uy0xNDEuMiw0OTIuNy0xNDEuMiw0OTRMLTE0MS4yLDQ5NHomI3hBOyYjeDk7JiN4OTsgTS0xMTUuNiw1MTUuMWMwLDEuOS0wLjYsMi42LTEuMyw1LjFjLTMuMi0wLjYtMy4yLTQuNS0zLjgtNS4xYy0yLjYtMy4yLTUuOC0wLjYtOC4zLTAuNmMtMC42LTMuMiwwLjYtMy4yLDAuNi01LjEmI3hBOyYjeDk7JiN4OTtjMS4zLDAsMy4yLTEuMyw0LjUsMGMyLjYtMS4zLDMuOCwxLjksNi40LDEuOUMtMTE2LjksNTExLjktMTE2LjIsNTE0LjQtMTE1LjYsNTE1LjFMLTExNS42LDUxNS4xeiBNLTEwNS40LDUyOS4yJiN4QTsmI3g5OyYjeDk7Yy0xLjMsMS45LTEuMywxLjktMS4zLDMuMmMwLTIuNi0zLjItMy44LTUuMS04LjNsMS45LTMuMmMxLjMsMC42LDMuMiwyLjYsMy4yLDUuMWMwLDAsMCwwLjYsMCwxLjkmI3hBOyYjeDk7JiN4OTtDLTEwNi42LDUyOC41LTEwNS40LDUyOC41LTEwNS40LDUyOS4yTC0xMDUuNCw1MjkuMnogTS0xODkuMiw0NDIuOGMtMy4yLDAtNC41LTEuMy02LjQtNC41YzAtMS4zLTAuNi0zLjIsMC01LjgmI3hBOyYjeDk7JiN4OTtjMS4zLDEuOSwxLjMsMi42LDEuOSwzLjhjMi42LTEuMywyLjYsMS4zLDIuNiwxLjlDLTE5MC41LDQzOS42LTE4OS4yLDQ0MS41LTE4OS4yLDQ0Mi44TC0xODkuMiw0NDIuOHogTS0xNDUuNyw0ODAuNSYjeEE7JiN4OTsmI3g5O2MtNC41LTIuNi03LTctMTEuNS0xMi4yYzQuNSwwLDUuMSw0LjUsOC4zLDUuMWMxLjMsMC42LDEuOSwxLjMsMy4yLDMuMlY0ODAuNXogTS0xMTMuNyw1MDkuM2MtMy44LDAtMS45LTctOS42LTcmI3hBOyYjeDk7JiN4OTtjLTEuMywwLTEuOSwyLjYtMy44LDMuMmMwLTAuNiwwLTMuOCwwLTMuOGMwLTEuMywwLjYtMy4yLDIuNi0zLjhjMy44LDAsMy4yLDEuMyw1LjgsMi42YzEuOSwwLDIuNiwxLjMsNS4xLDEuM1Y1MDkuM3omI3hBOyYjeDk7JiN4OTsgTS0xMDEuNSw1MTUuN2MwLDMuMiwwLDQuNS0xLjksN2wtMy4yLTQuNWMxLjMtMS45LDEuMy0zLjgsMy4yLTYuNEwtMTAxLjUsNTE1LjdMLTEwMS41LDUxNS43eiBNLTIwMC4xLDQxOC41JiN4QTsmI3g5OyYjeDk7YzAsMC42LTAuNiw1LjEtMC42LDUuMWwtNC41LDEuM2wyLjYtMTEuNUMtMjAxLjMsNDE1LjMtMjAwLjEsNDE3LjItMjAwLjEsNDE4LjVMLTIwMC4xLDQxOC41eiBNLTExMS4xLDQ5Ny44JiN4QTsmI3g5OyYjeDk7Yy0xLjksMC01LjgtMC42LTUuOC0xLjljMC0yLjYtMC42LTMuMi0zLjItMy4yYy0xLjksMC0zLjIsMC42LTYuNCwxLjljMCwwLTEuMy0xLjktMS45LTMuOGMxLjMtMC42LDUuMS0xLjksNy0xLjljMy4yLDAsNywwLDcsMS45JiN4QTsmI3g5OyYjeDk7Uy0xMTEuMSw0OTIuNy0xMTEuMSw0OTcuOEwtMTExLjEsNDk3Ljh6IE0tMTA2LjYsNDg2LjljLTMuOCwwLTctMC42LTcuNy0yLjZjLTEuMy0wLjYsMC0zLjItMi42LTMuMmMtMS4zLDAtMi42LDEuOS0yLjYsMS45JiN4QTsmI3g5OyYjeDk7Yy0xLjMsMC42LTMuOC0xLjktMy44LDBjMCwyLjYtMS45LDMuMi00LjUsMy4yYy0xLjMsMC0xLjksMC0zLjIsMHYtNS4xYzYuNCwwLDYuNC0yLjYsOS0yLjZjMS45LDAsMy4yLDEuMyw1LjEsMS4zJiN4QTsmI3g5OyYjeDk7YzIuNiwwLDAuNi0xLjMsMy4yLTEuM2MyLjYsMCwzLjgsMi42LDUuMSwyLjZDLTEwOC42LDQ4My4xLTEwNi42LDQ4NS0xMDYuNiw0ODYuOUwtMTA2LjYsNDg2Ljl6IE0tMTA4LjYsNDc2LjEmI3hBOyYjeDk7JiN4OTtjLTMuOC0yLjYtMTAuMi00LjUtMTMuNC00LjVjLTEuOSwwLTcuNywyLjYtMTAuMiw1LjFsLTAuNi01LjFjMy4yLTAuNiwzLjItMy4yLDUuMS0zLjJjMS4zLDAsMy4yLDAsNC41LDBjMS45LDAsMi42LTEuMywzLjItMS4zJiN4QTsmI3g5OyYjeDk7YzIuNiwwLDEuMywyLjYsMy4yLDIuNmMxLjMsMCwyLjYtMS4zLDMuMi0xLjNDLTExMS4xLDQ2OC40LTEwOC42LDQ3Mi45LTEwOC42LDQ3Ni4xTC0xMDguNiw0NzYuMXogTS0xMjAuMSw0NjQuNSYjeEE7JiN4OTsmI3g5O2MtMy4yLDAtMy4yLTAuNi01LjEtMC42Yy0yLjYsMC01LjgsMS4zLTcsMy44Yy0xLjMtMS45LTAuNi0zLjIsMC00LjVjMS4zLTEuMywzLjgtMy44LDUuOC0zLjgmI3hBOyYjeDk7JiN4OTtDLTEyMy4zLDQ1OS40LTEyMC4xLDQ2Mi42LTEyMC4xLDQ2NC41TC0xMjAuMSw0NjQuNXogTS0xMTkuNCw0NTYuOWMtMy44LTAuNi01LjEtMi42LTguMy0yLjZjLTEuMywwLTUuOCwxLjktNi40LDIuNiYjeEE7JiN4OTsmI3g5O2MtMS4zLTEuOSwxLjMtNS44LDMuMi03YzEuOS0wLjYsMy4yLTAuNiwzLjgsMGMwLDMuMiwzLjgsMS45LDUuOCwyLjZDLTEyMC43LDQ1NC4zLTEyMC4xLDQ1NC45LTExOS40LDQ1Ni45TC0xMTkuNCw0NTYuOXomI3hBOyYjeDk7JiN4OTsgTS0xMDcuMywzOTguNmgtNS44Yy0wLjYtMS4zLTIuNiwwLTMuOCwwYy0wLjYsMC0xLjMsMC0zLjItMS4zYzMuMiwwLDQuNS0xLjksNy0yLjZDLTExMS4xLDM5Ni4xLTEwOC42LDM5Ni43LTEwNy4zLDM5OC42JiN4QTsmI3g5OyYjeDk7TC0xMDcuMywzOTguNnogTS05MS45LDQwOS41Yy0xLjMtMS45LTMuMi0zLjItNC41LTMuMmMtMS45LTEuOS0zLjgtNC41LTUuOC00LjVjMS4zLDAsMy44LTEuMyw1LjgtMS4zYzEuMywyLjYsMy4yLDMuOCwzLjgsNS44JiN4QTsmI3g5OyYjeDk7TC05MS45LDQwOS41eiBNLTIyNS43LDUzOC4xYy0wLjYsMCwwLjYsMS4zLTQuNS00LjVjLTEuMywwLTIuNiwzLjItMi42LDQuNWMwLDMuOCwxLjMsOS42LDIuNiwxMy40aDMuOCYjeEE7JiN4OTsmI3g5O0MtMjI2LjMsNTQ3LjEtMjI1LjcsNTQyLTIyNS43LDUzOC4xTC0yMjUuNyw1MzguMXogTS0yMTQuOCw1MzguOGMwLTIuNi0xLjMtMi42LTMuMi0yLjZjLTEuMywwLTMuOCwxLjMtMy44LDIuNiYjeEE7JiN4OTsmI3g5O2MwLDEuOS0wLjYsMTIuOC0wLjYsMTIuOGgzLjJDLTIxOCw1NDcuMS0yMTQuOCw1NDEuMy0yMTQuOCw1MzguOEwtMjE0LjgsNTM4Ljh6IE0tMTQ3LjYsNTMyLjRsLTUuMSwwLjZjMS45LDAuNiwxLjksMy4yLDEuOSwzLjgmI3hBOyYjeDk7JiN4OTtjMCwxLjktMS4zLDMuMi0xLjksNC41Yy0xLjMtMS4zLTEuMy0yLjYtMi42LTQuNWMtMC42LDAtMS4zLDIuNi0xLjMsMy44YzAsNC41LDEuOSw4LjMsMy44LDEwLjloNC41Yy0wLjYtMy44LTEuOS03LjctMS45LTEyLjImI3hBOyYjeDk7JiN4OTtDLTE1MC4yLDUzNi44LTE0OC4yLDUzMy42LTE0Ny42LDUzMi40TC0xNDcuNiw1MzIuNHogTS0zOC4yLDQ4Ni4zYzAtMjIuNC05LTQ0LjgtMjUuNi02MS40Yy03LTctMTQuNy0xMC4yLTIwLjUtMTcuMyYjeEE7JiN4OTsmI3g5O2MtMy4yLTMuMi01LjgtNi40LTcuNy0xMC4yYy0yLjYtMi42LTQuNS0zLjgtNy01LjhjMC42LDEuOSwwLjYsMy4yLDEuMyw0LjVoLTAuNmMtMi42LDAtNS4xLTEuMy03LTIuNmwxLjktMi42JiN4QTsmI3g5OyYjeDk7YzAtMC42LTEuOS0wLjYtMy4yLTAuNmMtNy43LTEuMy0xNS40LDMuMi0yMyw0LjV2MC42YzUuMSwxLjksNS44LDcuNyw4LjMsMTAuOWgzLjJjMS4zLDAsMi42LDEuMywzLjgsMS4zYzAtMS4zLTEuMy0zLjItMS4zLTMuMiYjeEE7JiN4OTsmI3g5O2MxLjMtMS4zLDEuOS0xLjMsMy4yLDBjMi42LDEuMyw1LjgtMS4zLDksMy4yYy0zLjIsMC02LjQsMC05LDEuM2MwLDAuNiwxLjMsMS45LDEuMywyLjZjLTIuNi0wLjYtNS44LDAtNy0xLjlsLTAuNiwwLjYmI3hBOyYjeDk7JiN4OTtjMy4yLDMuMiw3LjcsNi40LDEyLjIsNy43YzcsMS4zLDEyLjgtMS45LDE5LjItMC42YzIzLDExLjUsMzksMzcuOCwzOSw2NGMwLDM3LjgtMjEuMSw1Mi41LTM0LjYsNTIuNWMtMi42LDAtNi40LTEuMy03LjctMi42JiN4QTsmI3g5OyYjeDk7YzEuMy01LjEsMS45LTExLjUsMS45LTIwLjVjMC0yMS44LTguMy00NS40LTE5LjgtNTcuNmMtNS44LTUuOC0xMi4yLTEwLjItMTguNi0xMC4yYy0yLjYsMC01LjgsMC03LjcsMi42Yy0yLjYsMS45LTQuNSw2LjQtMy44LDkmI3hBOyYjeDk7JiN4OTtjLTMuOCwyLjYtMTAuOSw0LjUtMTYsNC41Yy01LjgsMC0xMi44LTEuOS0xOS4yLTd2LTcuN2MtMS4zLTAuNi02LjQtMy44LTMuOC02LjRjMS45LDAuNiwyLjYsMS45LDMuMiwxLjljLTAuNi0zLjItMC42LTctMy4yLTEwLjImI3hBOyYjeDk7JiN4OTtjLTAuNiwwLTIuNiwwLTMuOC0xLjNjLTEuOS0xLjMtMy4yLTMuMi0zLjItNS44YzEuMywyLjYsMy44LDEuMyw1LjgsMi42Yy0yLjYtNS44LTEuOS04LjMtNi40LTE3LjNjLTAuNi00LjUtNS44LTctOC4zLTEwLjImI3hBOyYjeDk7JiN4OTtjLTEuOS0xLjMtMi42LTIuNi00LjUtMi42Yy0xLjktMC42LTEuOS0zLjItMS45LTQuNWMwLjYsMCwxLjksMC42LDMuMiwxLjNjLTMuMi03LTUuMS0xNC43LTExLjUtMTguNmwtMS45LDAuNmgtNy43JiN4QTsmI3g5OyYjeDk7YzAuNi0wLjYsMi42LTEuMyw0LjUtMi42Yy0xLjktMS4zLTIuNi0xLjktNS44LTEuOWMtMS4zLDAuNi0zLjIsMS45LTUuMSwxLjloLTAuNmMwLTEuMy0wLjYtMy4yLDIuNi00LjVjLTMuMi0wLjYtNS44LTAuNi05LDAmI3hBOyYjeDk7JiN4OTtjLTAuNiwyLjYtMi42LDQuNS0yLjYsNi40Yy0xLjMsMC42LTEuOSwyLjYtMy4yLDMuOGMwLTMuMiwxLjMtNS44LDEuOS05Yy0xLjksMC42LTQuNSwxLjktNS44LDEuOWMtMy44LTEuOS05LTMuOC0xMC45LTMuOCYjeEE7JiN4OTsmI3g5O2MyLjYsMS45LDEuMyw1LjEsMS45LDcuN2wtMS45LTAuNmMtMC42LTEuOS0zLjItMy44LTMuOC02LjRjLTMuMiwwLTUuMSwxLjMtNy43LDIuNnYwLjZjMS4zLDAsMy44LDEuMyw0LjUsMy4yJiN4QTsmI3g5OyYjeDk7Yy0zLjIsMC01LjgtMS45LTkuNi0xLjljMCwwLDAsMC0wLjYsMGMtMS4zLDAtMi42LDEuOS0zLjIsMi42Yy0zLjgsMy4yLTYuNCw1LjgtNy43LDEwLjJjMC42LDAsMi42LDAsMi42LDAuNiYjeEE7JiN4OTsmI3g5O2MtMS45LDAuNi0yLjYsMy4yLTUuMSwzLjh2N2MtMS4zLDEuOS0zLjIsMy4yLTQuNSw2LjRjLTIuNiw4LjMtMy4yLDE3LjMtMy4yLDI3LjVjMCwxLjktMS4zLDIuNi0yLjYsMy4ydjcuN2MwLDAsMy4yLTIuNiw1LjEtMy44JiN4QTsmI3g5OyYjeDk7djYuNGMtMi42LDAtMy44LDIuNi0zLjgsNC41YzAsMS45LDAuNiwzLjgsMC42LDUuOGMwLDEuMywwLDEuMywwLjYsMS45YzAtMC42LDAuNi0xLjksMi42LTIuNmMwLDAsMC42LTAuNiwyLjYtMC42JiN4QTsmI3g5OyYjeDk7Yy0xLjMsMS4zLTEuOSwzLjItMi42LDUuMWwtMS45LDEuOWMwLDAtMC42LDAuNi0wLjYsMS4zYzIuNiwxMC45LDUuMSwxOS44LDkuNiwzMC4xYy00LjUsNi40LTksMTkuMi0xMi4yLDMxLjQmI3hBOyYjeDk7JiN4OTtjLTIuNi0yLjYtNS44LTIuNi05LTIuNnMtNS44LDEuMy03LjcsNC41Yy0zLjItMS45LTcuNy0xLjMtOS42LDAuNmMtMy44LDMuOC0zLjgsNS44LTMuOCw5Yy0xLjMsMC42LTMuMiwzLjItMy4yLDcmI3hBOyYjeDk7JiN4OTtjMCw0LjUsMC42LDcuNywzLjIsMTEuNWg3Ni4xYzAtMS4zLTEuMy0zLjItMi42LTQuNWMtMS4zLTMuMiwwLTcsMC0xMC4yYzEuMy0zLjIsMi42LTUuOCw1LjEtOC4zYzAtMS45LDAtMS45LDAtMS45bDMuOC0wLjYmI3hBOyYjeDk7JiN4OTtjMS45LDAsMy44LTEuOSw2LjQtMS45YzEuMywyLjYsMS4zLTEuMywzLjgtMi42YzUuOC0wLjYsMTAuOSwwLDE0LjEsNC41YzAsMC42LDAuNiwwLjYsMC42LDAuNmgtMi42Yy0zLjItMC42LTYuNC0yLjYtMTAuMi0wLjYmI3hBOyYjeDk7JiN4OTtjMCwwLjYtMC42LDAuNi0wLjYsMi42djIuNmMyLjYsMCwzLjgsMS45LDUuOCwyLjZjMS4zLTEuMywzLjgtMi42LDUuOC0yLjZjMi42LDAsNi40LDEuMyw2LjQsNS4xdjUuOGMxLjksMS45LDQuNSwyLjYsNywzLjgmI3hBOyYjeDk7JiN4OTtjLTEuMywxLjktMi42LDEuOS00LjUsMS45aC0zLjhjLTAuNi0wLjYtMS4zLTAuNi0xLjMtMS45Yy0xLjksMS45LTIuNiwzLjgtMy44LDUuOGg1OS41Yy0xLjMtMS45LTIuNi0zLjItMi42LTQuNSYjeEE7JiN4OTsmI3g5O2MtMS4zLTMuMi0xLjMtNy0xLjMtMTAuMmw1LjgtNy43YzMuMiwwLDUuOC0wLjYsMTAuOS0xLjNjMS4zLTEuMywwLTEuOSw1LjEtMS45YzMuMiwwLDUuOCwwLjYsNywwLjZjMC42LDEuMywwLjYsMS4zLDAsMi42JiN4QTsmI3g5OyYjeDk7Yy0xLjMsMC42LTMuMi0xLjMtNC41LTAuNmMtMS4zLDAuNiwwLDEuMywwLDIuNmMxLjMsMC42LTQuNS0xLjMtNC41LTEuM3MtMC42LDMuMi0xLjMsMy44YzAsMCwxLjksMi42LDMuMiwzLjImI3hBOyYjeDk7JiN4OTtjMC42LDEuOS0xLjksMy4yLTEuOSw1LjFjLTAuNi0wLjYtMy4yLTIuNi0zLjItMS45Yy0wLjYsMy44LDAsNy43LDAsMTEuNWg1LjFsMC42LTguM2MwLjYtNS4xLDctMTQuMSwxMC4yLTE0LjEmI3hBOyYjeDk7JiN4OTtjMS45LDAsMy44LDAuNiw1LjEsMS45YzAuNiwxLjksMy4yLDIuNiwzLjIsMy44cy0xLjMsMS4zLTMuOCwxLjNjLTAuNiwwLTAuNi0xLjMtMi42LTIuNmwtMi42LDMuMmMwLDAsMy4yLDMuMiwzLjIsNS4xJiN4QTsmI3g5OyYjeDk7YzAsMi42LTAuNiwzLjgtMS45LDUuMWwtMy4yLTUuOGMtMS4zLDAtMy44LDIuNi0zLjgsNC41YzAsMS45LTEuMywzLjItMS4zLDUuOGgzMS40YzMuOCwwLDctMC42LDEwLjItMi42aDYuNCYjeEE7JiN4OTsmI3g5O2MxMi4yLDAsMjIuNC0zLjgsMzEuNC0xMi44Qy00NS4yLDUyNC0zOC4yLDUwNC45LTM4LjIsNDg2LjNMLTM4LjIsNDg2LjN6IE0tMjM0LDU1MS42Yy0yLjYtNC41LTMuMi0xMS41LTMuMi0xMi44JiN4QTsmI3g5OyYjeDk7YzAtMi42LDAtNi40LDEuMy05bC01LjgsMS4zYy0xLjMsMS45LTEuOSwyLjYtMS45LDMuOGwyLjYtMS4zYzAuNiwwLDEuMywxLjMsMS45LDIuNmMtMC42LDIuNi0zLjgsMi42LTUuMSwzLjImI3hBOyYjeDk7JiN4OTtjLTEuMyw1LjEsMy4yLDguMywzLjgsMTIuMkgtMjM0eiI+CiAgPC9wYXRoPgogPC9nPgo8L3N2Zz4=","HSBC":"data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4KPCEtLSBHZW5lcmF0b3I6IEFkb2JlIElsbHVzdHJhdG9yIDE5LjIuMCwgU1ZHIEV4cG9ydCBQbHVnLUluIC4gU1ZHIFZlcnNpb246IDYuMDAgQnVpbGQgMCkgIC0tPgo8c3ZnIHZlcnNpb249IjEuMSIgaWQ9IkhTQkNfTUFTVEVSQlJBTkRfTE9HT19XV19SR0IiCgkgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayIgeD0iMHB4IiB5PSIwcHgiIHZpZXdCb3g9IjAgMCAzMTUuOSA4NSIKCSBzdHlsZT0iZW5hYmxlLWJhY2tncm91bmQ6bmV3IDAgMCAzMTUuOSA4NTsiIHhtbDpzcGFjZT0icHJlc2VydmUiPgo8c3R5bGUgdHlwZT0idGV4dC9jc3MiPgoJLnN0MHtmaWxsOiNGRkZGRkY7fQoJLnN0MXtmaWxsOiNEQjAwMTE7fQo8L3N0eWxlPgo8cmVjdCB4PSI0Mi42IiBjbGFzcz0ic3QwIiB3aWR0aD0iODUiIGhlaWdodD0iODUiLz4KPHRpdGxlPkhTQkNfTUFTVEVSQlJBTkRfTE9HT19XV19SR0I8L3RpdGxlPgo8cG9seWdvbiBjbGFzcz0ic3QxIiBwb2ludHM9IjE3MC4xLDQyLjYgMTI3LjYsMCAxMjcuNiw4NS4xICIvPgo8cG9seWdvbiBjbGFzcz0ic3QxIiBwb2ludHM9Ijg1LjEsNDIuNiAxMjcuNiwwIDQyLjYsMCAiLz4KPHBvbHlnb24gY2xhc3M9InN0MSIgcG9pbnRzPSIwLDQyLjYgNDIuNiw4NS4xIDQyLjYsMCAiLz4KPHBvbHlnb24gY2xhc3M9InN0MSIgcG9pbnRzPSI4NS4xLDQyLjYgNDIuNiw4NS4xIDEyNy42LDg1LjEgIi8+CjxwYXRoIGQ9Ik0yMDcuNCw0NS4xSDE5MnYxNS4yaC03LjdWMjQuN2g3Ljd2MTQuNmgxNS40VjI0LjdoNy43djM1LjZoLTcuN1Y0NS4xeiIvPgo8cGF0aCBkPSJNMjMzLjcsNjFjLTcuNywwLTE0LTMuMS0xNC4xLTExLjZoNy43YzAuMSwzLjgsMi4zLDYuMSw2LjUsNi4xYzMuMSwwLDYuNy0xLjYsNi43LTUuMWMwLTIuOC0yLjQtMy42LTYuNC00LjhsLTIuNi0wLjcKCWMtNS42LTEuNi0xMS4yLTMuOC0xMS4yLTEwLjJjMC03LjksNy40LTEwLjYsMTQuMS0xMC42YzYuOSwwLDEyLjksMi40LDEzLDEwLjNoLTcuN2MtMC4zLTMuMi0yLjItNS4xLTUuOC01LjEKCWMtMi45LDAtNS43LDEuNS01LjcsNC43YzAsMi42LDIuNCwzLjQsNy40LDVsMywwLjljNi4xLDEuOSwxMCw0LDEwLDEwQzI0OC41LDU3LjksMjQwLjcsNjEsMjMzLjcsNjF6Ii8+CjxwYXRoIGQ9Ik0yNTIuOSwyNC44aDEyLjRjMi4zLTAuMSw0LjcsMCw3LDAuNGM0LjMsMSw3LjYsMy44LDcuNiw4LjZjMCw0LjYtMi45LDYuOS03LjEsOGM0LjgsMC45LDguNCwzLjMsOC40LDguNgoJYzAsOC4xLTgsOS45LTE0LjIsOS45aC0xNEwyNTIuOSwyNC44eiBNMjY1LjMsMzkuNmMzLjQsMCw2LjktMC43LDYuOS00LjhjMC0zLjctMy4yLTQuNy02LjQtNC43aC01LjR2OS41SDI2NS4zeiBNMjY2LDU1CgljMy42LDAsNy4xLTAuOCw3LjEtNS4ycy0zLTUuMi02LjctNS4yaC02LjFWNTVIMjY2eiIvPgo8cGF0aCBkPSJNMzAxLjIsNjFjLTExLjUsMC0xNi42LTcuMy0xNi42LTE4LjJzNS43LTE4LjgsMTctMTguOGM3LjEsMCwxNCwzLjIsMTQuMiwxMS4yaC04Yy0wLjQtMy42LTIuOC01LjQtNi4yLTUuNAoJYy03LDAtOS4xLDcuNS05LjEsMTMuMmMwLDUuNywyLjEsMTIuMyw4LjgsMTIuM2MzLjUsMCw2LjEtMS45LDYuNi01LjVoOEMzMTUuMSw1OCwzMDguNiw2MSwzMDEuMiw2MXoiLz4KPC9zdmc+Cg==","Citibank":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMzAwLjAgODEuMjM0MjkxIgogICB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iCiAgIHhtbG5zOmNjPSJodHRwOi8vY3JlYXRpdmVjb21tb25zLm9yZy9ucyMiCiAgIHhtbG5zOnJkZj0iaHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyIKICAgeG1sbnM6c3ZnPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogICB2ZXJzaW9uPSIxLjEiCiAgCiAgCiAgIGlkPSJzdmc0OTY1Ij4KICA8ZGVmcwogICAgIGlkPSJkZWZzNDk2NyIgLz4KICAKICA8ZwogICAgIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0yOTcuOTg4NSwtNDcyLjcwMDM5KSIKICAgICBpZD0ibGF5ZXIxIj4KICAgIDxnCiAgICAgICB0cmFuc2Zvcm09Im1hdHJpeCgyLjQ2NjI4ODUsMCwwLC0yLjQ2NjI4ODUsLTc3Mi41MDY5LDcxOS4xODcyNykiCiAgICAgICBpZD0iZzQ5NDAiPgogICAgICA8cGF0aAogICAgICAgICBkPSJtIDQ0OS42MjEzLDczLjkwNTQgLTAuMDg2NywtMC4wODM5IGMgLTEuMzk3NSwtMS40MjM4IC0zLjAxNSwtMi4xNzg0IC00LjY4MTcsLTIuMTc4NCAtMy40NzksMCAtNi4wMDQ0LDIuNjA5OSAtNi4wMDQ0LDYuMjExIDAsMy41OTQ2IDIuNTI1NCw2LjIwODIgNi4wMDQ0LDYuMjA4MiAxLjY2NjcsMCAzLjI4NDIsLTAuNzU3NyA0LjY4MTcsLTIuMTg1MyBsIDAuMDg2NywtMC4wODY0IDIuMjM3NCwyLjcwNTQgLTAuMDU5OCwwLjA3MzQgYyAtMS44NjA3LDIuMTk4OCAtNC4wOTMzLDMuMjY5MiAtNi44MzgsMy4yNjkyIC0yLjc1NDIsMCAtNS4yNzE5LC0wLjkyNjkgLTcuMDg2NCwtMi41OTg1IC0xLjk3MTUsLTEuODEwMiAtMy4wMTI0LC00LjM2MzEgLTMuMDEyNCwtNy4zODYgMCwtMy4wMjE0IDEuMDQwOSwtNS41ODA2IDMuMDEyNCwtNy4zOTEzIDEuODE0NSwtMS42NzkzIDQuMzMyMiwtMi42MDExIDcuMDg2NCwtMi42MDExIDIuNzQ0NywwIDQuOTc3MywxLjA2OTggNi44MzgsMy4yNjk1IGwgMC4wNTk4LDAuMDY4MyAtMi4yMzc0LDIuNzA1OSB6IgogICAgICAgICBpZD0icGF0aDEyNzQiCiAgICAgICAgIHN0eWxlPSJmaWxsOiMwMDNiNzA7ZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIC8+CiAgICAgIDxwYXRoCiAgICAgICAgIGQ9Im0gNDU0LjExOTYsNjguMjI5OSAzLjk1MjYsMCAwLDE5LjI5NTIgLTMuOTUyNiwwIDAsLTE5LjI5NTIgeiIKICAgICAgICAgaWQ9InBhdGgxMjc2IgogICAgICAgICBzdHlsZT0iZmlsbDojMDAzYjcwO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpub256ZXJvO3N0cm9rZTpub25lIiAvPgogICAgICA8cGF0aAogICAgICAgICBkPSJtIDQ3My41NTQ4LDcyLjQyNTUgYyAtMS4wNTQ1LC0wLjY0MjEgLTIuMDM1OSwtMC45NjQ5IC0yLjkxNzIsLTAuOTY0OSAtMS4yNzcsMCAtMS44NTQxLDAuNjc0IC0xLjg1NDEsMi4xNzUzIGwgMCwxMC4yMzgxIDQuMDI1NSwwIDAsMy42MzM1IC00LjAyNTUsMCAwLDYuMDAzOCAtMy44NzQxLC0yLjA3MzMgMCwtMy45MzA1IC0zLjM0MjEsMCAwLC0zLjYzMzUgMy4zNDIxLDAgMCwtMTAuODkxMiBjIDAsLTIuOTY3MyAxLjc1NzcsLTQuOTk0NCA0LjM4MTUsLTUuMDQ3MSAxLjc4MTYsLTAuMDM0OSAyLjg1NTYsMC40OTU4IDMuNTA3OSwwLjg4MzggbCAwLjAzODIsMC4wMjg0IDAuOTUxNiwzLjcyMDQgLTAuMjMzOCwtMC4xNDI4IHoiCiAgICAgICAgIGlkPSJwYXRoMTI3OCIKICAgICAgICAgc3R5bGU9ImZpbGw6IzAwM2I3MDtmaWxsLW9wYWNpdHk6MTtmaWxsLXJ1bGU6bm9uemVybztzdHJva2U6bm9uZSIgLz4KICAgICAgPHBhdGgKICAgICAgICAgZD0ibSA0NzYuODI4NSw2OC4yMjk5IDMuOTU1MiwwIDAsMTkuMjk1MiAtMy45NTUyLDAgMCwtMTkuMjk1MiB6IgogICAgICAgICBpZD0icGF0aDEyODAiCiAgICAgICAgIHN0eWxlPSJmaWxsOiMwMDNiNzA7ZmlsbC1vcGFjaXR5OjE7ZmlsbC1ydWxlOm5vbnplcm87c3Ryb2tlOm5vbmUiIC8+CiAgICAgIDxwYXRoCiAgICAgICAgIGQ9Im0gNTQzLjgyMzcsOTQuODY2OCAwLC0xOC40MDU2IDEuMjMxMywxLjkxNjUgYyAtMTBlLTQsLTAuMDA4NSA1LjUzMTgsOC4wMDMzIDYuMjQwOCw5LjAyNDkgbCAyLjQ2NTgsMCBjIC0wLjUyNDksLTAuNzA1MiAtNC44NzUsLTYuNjkyIC00Ljg3NSwtNi42OTIgMCwwIDUuNjY2NSwtMTEuODA4IDUuOTkzOSwtMTIuNDgwNyBsIC0yLjQyMTQsMCBjIC0wLjEzMzIsMC4yNzU1IC01LjAwMTEsMTAuNTgwOSAtNS4wMDExLDEwLjU4MDkgbCAtMy42MzQzLC01LjA5MjIgMCwtNS40ODg3IC0yLjI1NTksMCAwLDI1LjM0ODYgYyAwLjE5NzMsMC4xMTMzIDEuNzI0OSwwLjk4OSAyLjI1NTksMS4yODgzIHogbSAtMTguNTMxNSwtOS43NSBjIDEuMTYzNiwxLjczOTYgMi45ODY4LDIuNjk4OCA1LjExOTksMi42OTg4IDQuMjUzNCwwIDYuNTA3NSwtMi43MTI3IDYuNTA3NSwtNy44NDYgbCAwLC0xMS43Mzk3IC0yLjI2MTUsMCAwLDExLjI1MzYgYyAwLDQuMzY3MyAtMS41MTY1LDYuMzk0NiAtNC44MDE2LDYuMzk0NiAtMy4xNDQyLDAgLTUuMDIxNiwtMi4zOTE1IC01LjAyMTYsLTYuMzk0NiBsIDAsLTExLjI1MzYgLTIuMjU1MiwwIDAsMTkuMTcyNyAyLjI1NTIsMCAwLC0yLjk3MzIgMC40NTczLDAuNjg3NCB6IG0gLTEzLjg2NTQsMi42OTg4IGMgNC4zNzY5LDAgNi41MDQ2LC0yLjAwMTUgNi41MDQ2LC02LjEyIGwgMCwtMTMuNDY1NyAtMi4yNTYxLDAgMCwyLjc5NzIgLTAuNDM5LC0wLjQ4NDEgYyAtMS42NjAzLC0xLjgzMTggLTMuNTY2LC0yLjcyNzUgLTUuODM1MiwtMi43Mjc1IC0xLjc3ODEsMCAtNS45MTUzLDAuNTg4NSAtNS45MTUzLDYuMDQ2NiAwLDQuNDYxNCAzLjY4MjgsNi4wNDQ5IDcuMTMyOCw2LjA0NDkgMS43MzIzLDAgMy40NDM1LC0wLjM5ODkgNC42ODU0LC0xLjA5NDggbCAwLjM3MTMsLTAuMjA1OCAwLDIuNzUyNSBjIDAsMy4wNTE3IC0xLjQ5MDQsNC41OTcyIC00LjQzNTYsNC41OTcyIC0xLjgxNjIsMCAtMy40NTU0LC0wLjQ1ODQgLTUuMTM2MSwtMS40MDU3IC0wLjE0ODMsMC4zNDA3IC0wLjY2OTYsMS40OTMzIC0wLjgxNDcsMS44MjIxIDEuNzU2NiwwLjkyNTggMy45MjU3LDEuNDQzMSA2LjEzNzksMS40NDMxIHogTSA1MDUuNjk4LDc0LjA1IGMgMCwtMi44NjYxIDEuNDg1LC00LjQ0NTYgNC4xODMsLTQuNDQ1NiAyLjI5NjQsMCA0LjMzNTksMS4wODQ5IDUuNzUxOCwzLjA1NzggbCAwLjA0MjUsMC4wNjc3IDAsNC4yMDM1IC0wLjEyNTMsMC4wNzI2IGMgLTEuNDQsMC44MjA5IC0yLjkxNDgsMS4xNTIgLTUuMDgyNSwxLjE1MiAtMi45ODQsMCAtNC43Njk1LC0xLjUzNTMgLTQuNzY5NSwtNC4xMDggeiBtIC0xNy40MTk4LDIwLjgxNjggMCwtMTAuMjU2MyAwLjQzNjgsMC40NzgyIGMgMS42NjE0LDEuODM1MSAzLjUwMDUsMi43MjY5IDUuNjE0OSwyLjcyNjkgNC4yMzEzLDAgNi42NiwtMy41MjY4IDYuNjYsLTkuNjc3NyAwLC02LjI3MDMgLTIuNzU4NCwtMTAuMzIyNCAtNy4wMjkxLC0xMC4zMjI0IC0yLjA4MDksMCAtMy43NDcxLDAuODA3MyAtNS4yNDM1LDIuNTM3OSBsIC0wLjQzOTEsMC41MTEgMCwtMi42MzQ1IC0yLjI1MTMsMCAwLDI1LjM0ODYgYyAwLjE5MTcsMC4xMTMzIDEuNzIyMSwwLjk4OSAyLjI1MTMsMS4yODgzIHogbSAwLjA1MzYsLTExLjkyNjggLTAuMDUzNiwtMC4wNzA4IDAsLTkuOTgwMyAwLjA0MDMsLTAuMDYxMiBjIDEuMjQ0NCwtMS45MjU4IDMuMjcxNywtMy4wNzczIDUuNDI5NCwtMy4wNzczIDMuMzMyMiwwIDUuMDIxMywyLjgwODYgNS4wMjEzLDguMzQ2NiAwLDQuOTQ3MyAtMS44NzE0LDcuNzgxMSAtNS4xMzQxLDcuNzgxMSAtMS45Nzc3LDAgLTMuNzYyMSwtMC45ODgxIC01LjMwMzMsLTIuOTM4MSIKICAgICAgICAgaWQ9InBhdGgxMjgyIgogICAgICAgICBzdHlsZT0iZmlsbDojMDAzYjcwO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpub256ZXJvO3N0cm9rZTpub25lIiAvPgogICAgICA8cGF0aAogICAgICAgICBkPSJtIDQ4My4xNTEyLDkwLjk0ODggYyAtMy42MTgyLDUuMTI1IC05LjYyNyw4LjE4MjcgLTE1Ljc0MDUsOC4xODI3IC02LjExMSwwIC0xMi4xMjEsLTMuMDU3NyAtMTUuNzMzMiwtOC4xODI3IGwgLTAuMTg1MywtMC4yNjM3IDQuNTU1OCwwIDAuMDUwNSwwLjA1NDcgYyAzLjEwMDgsMy4yMDA0IDcuMTQ4Niw0Ljg5MjkgMTEuMzEyMiw0Ljg5MjkgNC4xNjQxLDAgOC4yMTExLC0xLjY5MjUgMTEuMzE3OSwtNC44OTI5IGwgMC4wNTA0LC0wLjA1NDcgNC41NTQ0LDAgLTAuMTgyMiwwLjI2MzcgeiIKICAgICAgICAgaWQ9InBhdGgxMjg0IgogICAgICAgICBzdHlsZT0iZmlsbDojZDkyNjFjO2ZpbGwtb3BhY2l0eToxO2ZpbGwtcnVsZTpldmVub2RkO3N0cm9rZTpub25lIiAvPgogICAgPC9nPgogIDwvZz4KPC9zdmc+Cg==","Kuveyt Türk":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjI3IDQxIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8ZyBjbGlwLXBhdGg9InVybCgjY2xpcDBfNjUyNV83MzAyKSI+CjxwYXRoIGQ9Ik0xNzYuNjExIDExLjM2NTVMMTc5LjE0MiA4Ljg0MDVMMTc2LjYxMSA2LjMxODM2TDE3NC4wOTggOC44NDA1TDE3Ni42MTEgMTEuMzY1NVoiIGZpbGw9IiMxNkEwODUiLz4KPHBhdGggZD0iTTE4MC4wMSA4Ljg0MDVMMTgyLjUzIDYuMzE4MzZMMTg1LjA1NyA4Ljg0MDVMMTgyLjUzIDExLjM2NTVMMTgwLjAxIDguODQwNVoiIGZpbGw9IiMxNkEwODUiLz4KPHBhdGggZD0iTTE3MC41OTMgOC44NDAzM0gxNTQuMjRWMTMuMDI2MkgxNjAuMDA4VjMxLjA2NTNIMTY0LjgyMlYxMy4wMjYySDE3MC41OTNWOC44NDAzM1oiIGZpbGw9IiMxNkEwODUiLz4KPHBhdGggZD0iTTIwMy40OTggMjUuNzY4OUgyMDYuNTYxVjEzLjAyNjRIMTkxLjA3VjMxLjA2NTRIMTk1Ljg4MlYyNS43NzA0SDE5Ny44OTNMMjAxLjY5MiAzMS4wNjU0SDIwNy4yODJMMjAzLjQ5OCAyNS43NzA0VjI1Ljc2ODlaTTIwMS43NDggMjEuNTgzSDE5NS44ODJWMTcuMjEyM0gyMDEuNzQ4VjIxLjU4M1oiIGZpbGw9IiMxNkEwODUiLz4KPHBhdGggZD0iTTIxMC4yODkgMzEuMDY1NUgyMTUuMDkxVjIzLjk5NzdIMjE4Ljc1NEMyMjAuNzY5IDIzLjk5NzcgMjIxLjkyMiAyNC4wMjIxIDIyMS45MjIgMjYuMDYxM1YzMS4wNjU1SDIyNi43MzdWMjUuOTY5NkMyMjYuNzM3IDIyLjQwNyAyMjYuMjEyIDIwLjUzNjkgMjIyLjAxMyAxOS45ODgxTDIyNyAxMy4wMjc4SDIyMS4zODhMMjE2LjU0IDE5LjgwNzVIMjE1LjA5M1YxMy4wMjc4SDIxMC4yOVYzMS4wNjY5TDIxMC4yODkgMzEuMDY1NVoiIGZpbGw9IiMxNkEwODUiLz4KPHBhdGggZD0iTTE4Mi41MyAyNC43NDI5VjEzLjAyNjRIMTg3LjM0OVYyNS4wNTM4QzE4Ny4zNDkgMjkuODYzMSAxODUuMDgxIDMxLjIxMTYgMTc5Ljc5NyAzMS4yMTE2QzE3Mi41NzYgMzEuMjExNiAxNzEuODA3IDI5LjM4NTkgMTcxLjgwNyAyNS4wNTM4VjEzLjAyNjRIMTc2LjYxMlYyNC45NTY0QzE3Ni42MTIgMjcuMDA1NiAxNzcuNzcgMjcuMDI1NyAxNzkuNzk3IDI3LjAyNTdDMTgxLjgyNSAyNy4wMjU3IDE4Mi41MyAyNi44NTUyIDE4Mi41MyAyNC43NDI5WiIgZmlsbD0iIzE2QTA4NSIvPgo8cGF0aCBkPSJNMTI4LjYzNCAxOS45Mjc4QzEyNi42MTIgMTkuOTI3OCAxMjUuNDU5IDE5LjkxMzUgMTI1LjQ1OSAxNy44NjQzVjEzLjAyNjNIMTIwLjY0NlYxNy45NjZDMTIwLjY0NiAyMS42OTkxIDEyMS4yMTggMjMuNTczNSAxMjYuMDA3IDI0LjAxNjNWMzEuMDY0SDEzMC44MlYyNC4wMjA2QzEzNC41NTMgMjMuNjMwOCAxMzYuMTgzIDIyLjA0NDQgMTM2LjE4MyAxNy45NjQ2VjEzLjAyNDlIMTMxLjM3N1YxNy42NDM2QzEzMS4zNzcgMTkuNzYxNiAxMzAuNjgxIDE5LjkyNjQgMTI4LjYzNCAxOS45MjY0VjE5LjkyNzhaIiBmaWxsPSIjMTZBMDg1Ii8+CjxwYXRoIGQ9Ik0xMTcuNjIzIDE2Ljk2ODZIMTA5LjQyM1YyMC4wNDk3SDExNy4xMTVWMjMuOTk3N0gxMDkuNDIzVjI3LjEyMzFIMTE3Ljc4OFYzMS4wNjU0SDEwNC42MDlWMTMuMDI2NEgxMTcuNjIzVjE2Ljk2ODZaIiBmaWxsPSIjMTZBMDg1Ii8+CjxwYXRoIGQ9Ik03Ni44MDU4IDI3LjEyMzFINzAuODkzMVYxMy4wMjY0SDY2LjA3ODFWMzEuMDY1NEg4MS42MjA4VjEzLjAyNjRINzYuODA1OFYyNy4xMjMxWiIgZmlsbD0iIzE2QTA4NSIvPgo8cGF0aCBkPSJNMTUzLjAyNSAxNy4yMTIzSDE0OC40MVYzMS4wNjU0SDE0My42VjE3LjIxMjNIMTM4Ljk4MlYxMy4wMjY0SDE1My4wMjVWMTcuMjEyM1oiIGZpbGw9IiMxNkEwODUiLz4KPHBhdGggZD0iTTQ1Ljg5NzkgMzEuMjExNUg1MC43MDcyVjIyLjA0NThINTQuMzY1N0M1Ni4zODc3IDIyLjA0NTggNTcuNTQxMyAyMi4wNzQ1IDU3LjU0MTMgMjQuMTE5NFYzMS4yMTE1SDYyLjM1NDlWMjQuMDIyQzYyLjM1NDkgMjAuNDI5MyA2MS44MjE4IDE4LjU2NDkgNTcuNTMxMyAxOC4wMjQ3TDYyLjY2NTkgOC45ODUxMUg1Ny4wODcxTDUyLjA0NzEgMTcuODY0Mkg1MC43MDU4VjguOTg1MTFINDUuODk2NVYzMS4yMTAxTDQ1Ljg5NzkgMzEuMjExNVoiIGZpbGw9IiMxNkEwODUiLz4KPHBhdGggZD0iTTkwLjE0OTIgMTMuMDI2NFYyMC4zNjIxQzkwLjE0OTIgMjIuODg4NSA5MC43NjI2IDI0LjQ1MDUgOTIuNDEwNiAyNi4yMDg5TDkzLjExNDIgMjYuOTQ4M0w5My44NTA4IDI2LjIwODlDOTUuNDY4NyAyNC40NzYzIDk2LjA2NzcgMjIuODM1NSA5Ni4wNjc3IDIwLjM2MjFWMTMuMDI2NEgxMDAuODhWMjAuMzYyMUMxMDAuODggMjYuNjgwMyA5Ny42MzExIDI5LjExNTEgOTUuNzc2OCAzMS4wNjU0SDkwLjQ0MTZDODguNTk3MyAyOS4xMTM2IDg1LjM0NTcgMjYuNjc4OSA4NS4zNDU3IDIwLjM2MjFWMTMuMDI2NEg5MC4xNTA3SDkwLjE0OTJaIiBmaWxsPSIjMTZBMDg1Ii8+CjxwYXRoIGQ9Ik0xOS4xOTAzIDM3LjI3NzZMMTcuMjY1NyAzOC40NzcxTDE1Ljk5NDYgMzUuMzk0NkwxOS4xOTAzIDM3LjI3NjJWMzcuMjc3NlpNMTYuMTE5MyAyOC44MTk5TDE5LjIwNzUgMzAuNzMzTDE3LjM4MDQgMzEuOTY5N0wxNi4xMTkzIDI4LjgxOTlaTTE2LjAyMTkgMjIuMTc3N0wxOS4yNjA1IDI0LjEzMUwxNy4zNjE4IDI1LjUwNTJMMTYuMDIxOSAyMi4xNzc3Wk0yMS4xNTc5IDI3LjUyMDFMMjQuMzIzNCAyNS41NTI1TDIzLjA5NTMgMjguNzc4M0wyMS4xNTc5IDI3LjUyMDFaTTE2LjA3MiAzMi4xMTNMMjIuMDA3NyAzNS43MDk5TDIwLjIxMDYgMzYuODc2NEwxNy4xMzI1IDM1LjE0MzhMMTYuMDcyIDMyLjExM1pNMTguMzkzNSAzMi4zMjA4TDI0LjI2MzMgMjguNzcxMUwyMy4zMTc1IDMxLjYyNDNMMjAuMjYyMiAzMy42OTA3TDE4LjM5MzUgMzIuMzIwOFpNMTYuMDc0OSAyNS42MjU2TDIyLjA1NjQgMjkuMDU5MkwyMC4wODQ1IDMwLjQwNjJMMTcuMDk4MSAyOC41OTkyTDE2LjA3NDkgMjUuNjI1NlpNMTguMzA5IDI1LjgzMzRMMjQuMjY2MSAyMi4yNDY1TDIzLjE4OTkgMjUuMzE0N0wyMC4yODggMjcuMDY3M0wxOC4zMDc2IDI1LjgzMzRIMTguMzA5Wk0xOC4xMjQxIDIyLjM5OTlIMjIuMTAzN0wyMC4yMTIxIDIzLjg5MzFMMTguMTI1NiAyMi4zOTk5SDE4LjEyNDFaTTIxLjE1NzkgMzMuOTE3MkwyNC4zMjM0IDMxLjk1MzlMMjMuMDk1MyAzNS4xNzk3TDIxLjE1NzkgMzMuOTE4NlYzMy45MTcyWk0yMC4xMDYgMjAuMTQ1N0MyMC4xMDYgMjAuMTQ1NyAxNi45MDQ2IDEwLjkwMjYgMTYuMjk1NiA5LjA1MjU3QzE2LjA0MzQgOC4yOTU5MiAxNS45NDMxIDcuNjUxMDYgMTYuNDIwMyA3LjAyMDUyTDIwLjEwNDYgMi4xOTI2M0wyMy43ODE4IDcuMDIwNTJDMjQuMjY0NyA3LjY1MTA2IDI0LjE2MDEgOC4yOTU5MiAyMy45MTA3IDkuMDUyNTdDMjMuMzAxNyAxMC45MDQgMjAuMTA2IDIwLjE0NTcgMjAuMTA2IDIwLjE0NTdaTTM4LjIyMSAyMS4yMDMzTDIxLjIzMSAyMS4yMDYxTDI4Ljk3MjIgMTcuMjIzN0MzMy4yODcxIDE1LjAwMTEgMzQuNzE1OCAxNi44NTgzIDM2LjI5NSAxOC44MTU4TDM4LjIyMSAyMS4yMDE4VjIxLjIwMzNaTTIwLjg1NTUgMjAuMzUwNkwyNi4xOTUgMTAuNzgwOEMyNi44ODcxIDkuNTQyNjcgMjguNjU4NCA4LjkyMzU5IDMwLjIwNzUgOS44NTM2M0wzNi4yMDc2IDEzLjQ1NzdMMzMuMTk1NCAxMy40Njc3QzMxLjg3NTUgMTMuNDY3NyAzMC44MjIzIDEzLjk3MjIgMjkuODY1IDE0LjU4NTVMMjAuODU1NSAyMC4zNTA2Wk0xLjk4MjQyIDIxLjIwMzNMMy45MTI3MiAxOC44MTczQzUuNDg5MDYgMTYuODU5NyA2LjkxNjM2IDE1LjAwMjUgMTEuMjM0MSAxNy4yMjUyTDE4Ljk3MzkgMjEuMjA3NkwxLjk4Mzg1IDIxLjIwNDdMMS45ODI0MiAyMS4yMDMzWk0xOS4zNDY1IDIwLjM1MDZMMTAuMzM4NSAxNC41ODU1QzkuMzgyNjIgMTMuOTcyMiA4LjMyOTM0IDEzLjQ2NzcgNy4wMDIzNSAxMy40Njc3TDMuOTk1ODQgMTMuNDU3N0w5Ljk5NDUyIDkuODUzNjNDMTEuNTQ2NSA4LjkyMzU5IDEzLjMxOTIgOS41NDI2NyAxNC4wMDg1IDEwLjc4MDhMMTkuMzQ2NSAyMC4zNTA2Wk0xOC4wNDY4IDM5LjEyMzRMMjQuMjYzMyAzNS40NDc2TDIzLjA3NTMgMzkuMDIwMkMyMi4xMjIzIDM5LjE1OTIgMjEuMTUwNyAzOS4yMzUyIDIwLjE1NjIgMzkuMjM1MkMxOS40NDQgMzkuMjM1MiAxOC43NDE4IDM5LjE5NzkgMTguMDQ1MyAzOS4xMjJMMTguMDQ2OCAzOS4xMjM0WiIgZmlsbD0iIzE2QTA4NSIvPgo8cGF0aCBkPSJNMjAuMDk4MyAwQzguOTk5NDYgMCAwIDguOTk4MDMgMCAyMC4wOTgzQzAgMzEuMTk4NiA4Ljk5OTQ2IDQwLjE5NjYgMjAuMDk4MyA0MC4xOTY2QzMxLjE5NzIgNDAuMTk2NiA0MC4xOTgxIDMxLjE5ODYgNDAuMTk4MSAyMC4wOTgzQzQwLjE5ODEgOC45OTgwMyAzMS4yMDI5IDAgMjAuMDk4MyAwWk0yMC4wOTgzIDM5LjIzNzlDOS41MzExMiAzOS4yMzc5IDAuOTYxNTY3IDMwLjY2NyAwLjk2MTU2NyAyMC4wOTgzQzAuOTYxNTY3IDkuNTI5NjkgOS41MzExMiAwLjk1NDQwMiAyMC4wOTgzIDAuOTU0NDAyQzMwLjY2NTUgMC45NTQ0MDIgMzkuMjQ1MSA5LjUyOTY5IDM5LjI0NTEgMjAuMDk4M0MzOS4yNDUxIDMwLjY2NyAzMC42NzI3IDM5LjIzNzkgMjAuMDk4MyAzOS4yMzc5WiIgZmlsbD0iIzE2QTA4NSIvPgo8L2c+CjxkZWZzPgo8Y2xpcFBhdGggaWQ9ImNsaXAwXzY1MjVfNzMwMiI+CjxyZWN0IHdpZHRoPSIyMjciIGhlaWdodD0iNDAuMTk2NiIgZmlsbD0id2hpdGUiLz4KPC9jbGlwUGF0aD4KPC9kZWZzPgo8L3N2Zz4=","Albaraka Türk":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgODA1LjI4IDI0MS4wMSIgaWQ9ImVmZTI4YWZlLWIzZjctNDJkMi05NmUxLTBkMzNjN2NlMGQzOCIgZGF0YS1uYW1lPSJMYXllciAxIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxkZWZzPjxzdHlsZT4uYmUwZjM3MWMtMjlmZS00ZWQ1LWI5OGQtYzQ5MGQ4MzIwY2Zme2ZpbGw6IzY5NmE2ZDt9LmY3NzQyZDViLWNjOTUtNDk0Mi05ZDg0LTMwOTNiMzdmN2Q0YntmaWxsOiNlMzE4Mzc7fS5hZTQwZGMwZC04MDg4LTQ2MTItOTY1ZS0xZGE5MzRhODNkMzR7ZmlsbDojZjc4ZTFlO308L3N0eWxlPjwvZGVmcz48dGl0bGU+QWxiYXJha2FfTG9nb19WZWt0b3JlbCAyPC90aXRsZT48cGF0aCBjbGFzcz0iYmUwZjM3MWMtMjlmZS00ZWQ1LWI5OGQtYzQ5MGQ4MzIwY2ZmIiBkPSJNMzkyLjI5LDE4OC4wOFYxNzAuMjNhNDcuMTIsNDcuMTIsMCwwLDAtMTEuMjItMS44M2MtMjIuNDMsMC0zNi4wNSw5LjE4LTM2LjA1LDMzdjU5Ljc2aDIzLjM5di02MC40aDBjLjI4LTkuNzIsNi40OS0xNC40LDE0LjE2LTE0LjRhMzYuNjEsMzYuNjEsMCwwLDEsOS42OSwxLjc1IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMTkuNTkgLTIwLjEyKSIvPjxwYXRoIGNsYXNzPSJiZTBmMzcxYy0yOWZlLTRlZDUtYjk4ZC1jNDkwZDgzMjBjZmYiIGQ9Ik0yMDIuNjksMjA2LjcxSDE4N1YyNDEuNmgxNC43NWMxNS41MSwwLDIzLjIxLTYuODksMjMuMjEtMTguNCwwLTkuNzgtOC4wNi0xNi40OS0yMi4yNi0xNi40OW0tNC4zOS01Mi4zMkgxODd2MzNoMTMuOGExNi42MiwxNi42MiwwLDAsMCwxNi40Ni0xNi42N2MwLTkuNTktNi4xMi0xNi4zLTE4Ljk1LTE2LjNtNS41NiwxMDYuNzRIMTYzLjhWMTM1LjM3SDIwNGMyNC43MywwLDM2LjQxLDE1LjgzLDM2LjQxLDMxLjEzLDAsMTAuOTMtNS4zNSwyMC44Ni0xNS43LDI2di4xN2EzMC45MiwzMC45MiwwLDAsMSwyMy45MywzMC40OWMwLDE4LTEzLDM3LjkzLTQ0LjgyLDM3LjkzIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMTkuNTkgLTIwLjEyKSIvPjxwYXRoIGNsYXNzPSJiZTBmMzcxYy0yOWZlLTRlZDUtYjk4ZC1jNDkwZDgzMjBjZmYiIGQ9Ik0xNTEuOSwyNjFjLTEuNTguMDktMy4xNy4xMS00Ljc5LjExLTIyLjQxLDAtMzYtOS4xOC0zNi0zMi45M1YxMzUuMjloMjMuMzZ2OTMuNTNoMGMuMywxMC40Myw3LjgyLDE0LjcsMTcuMTksMTQuN2wuMiwwWiIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTE5LjU5IC0yMC4xMikiLz48cG9seWdvbiBjbGFzcz0iYmUwZjM3MWMtMjlmZS00ZWQ1LWI5OGQtYzQ5MGQ4MzIwY2ZmIiBwb2ludHM9IjQ1Ny43MyAxMTUuMzUgNDgxLjA5IDExNS4zNSA0ODEuMDkgMTg2LjE5IDUxNS43MiAxNDguNDEgNTQzLjU0IDE0OC40MSA1MTEuMTEgMTgzLjIzIDU0Ni4xNCAyNDEgNTE4LjcxIDI0MSA0OTQuODEgMjAwLjk1IDQ4MS4wOSAyMTUuNjYgNDgxLjA5IDI0MSA0NTcuNzMgMjQxIDQ1Ny43MyAxMTUuMzUiLz48cGF0aCBjbGFzcz0iYmUwZjM3MWMtMjlmZS00ZWQ1LWI5OGQtYzQ5MGQ4MzIwY2ZmIiBkPSJNNjE3LDIzNy4yNWMtMy4wNiwyLjY3LTguMjEsNS42NC0xNi4xNiw1LjY0LTkuNTksMC0xNC43Ni01LjE3LTE0Ljc2LTEyLjYsMC03LjY5LDYtMTEuNjYsMTgtMTIuMjgsMy45LS4yMiwxMi45MS0uMzksMTIuOTEtLjM5Wm0wLTM1LjU0LTE2LC41OWMtMjMuMTcuNzctMzcuOTMsMTAuOTItMzcuOTMsMjkuNjksMCwxNy44NSwxMy4wNiwyOS4xNCwyOS43LDI5LjE0YTM3LjM0LDM3LjM0LDAsMCwwLDI2LjI0LTEwbDMuODYsOC4wOGgxOS4zM2MtMS4zMy00LjItMS44My0xMC45My0xLjgzLTI0VjE5OS40MWMwLTIzLjc3LTEzLjYtMzMtMzYtMzNhMTA4LDEwOCwwLDAsMC0yMy4xMiwyLjV2MTcuNTRzNy4wOS0zLjQxLDE4LjE0LTIuNWM4LjcxLjY5LDE3LjM1LDUuMTEsMTcuNTksMTQuODNaIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMTkuNTkgLTIwLjEyKSIvPjxwYXRoIGNsYXNzPSJiZTBmMzcxYy0yOWZlLTRlZDUtYjk4ZC1jNDkwZDgzMjBjZmYiIGQ9Ik00NDAuMDYsMjM3LjI1Yy0zLjA2LDIuNjctOC4yMSw1LjY0LTE2LjE3LDUuNjQtOS41OCwwLTE0Ljc1LTUuMTItMTQuNzUtMTIuNiwwLTcuNjksNi0xMS42NiwxOC0xMi4yNiwzLjktLjIyLDEyLjkxLS40MSwxMi45MS0uNDFabTAtMzUuNTQtMTYsLjYxYy0yMy4xNy43NS0zNy45NCwxMC45LTM3Ljk0LDI5LjY5LDAsMTcuODMsMTMuMDUsMjkuMTIsMjkuNzIsMjkuMTJhMzcuNTYsMzcuNTYsMCwwLDAsMjYuMjUtMTBsMy44Miw4LjA4aDE5LjM3Yy0xLjM2LTQuMjItMS44NS0xMS0xLjg1LTI0VjE5OS40M2MwLTIzLjc3LTEzLjYyLTMzLTM2LTMzQTEwNi44MSwxMDYuODEsMCwwLDAsNDA0LjI4LDE2OXYxNy41MnM3LjA5LTMuNDEsMTguMTQtMi41YzguNjkuNzEsMTcuMzMsNS4xMSwxNy42MSwxNC44M1oiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0xOS41OSAtMjAuMTIpIi8+PHBhdGggY2xhc3M9ImJlMGYzNzFjLTI5ZmUtNGVkNS1iOThkLWM0OTBkODMyMGNmZiIgZD0iTTMwNy42MSwyMzcuMjljLTMuMDcsMi42NS04LjIxLDUuNi0xNi4xNiw1LjYtOS41OSwwLTE0Ljc2LTUuMTItMTQuNzYtMTIuNiwwLTcuNjcsNi0xMS42NCwxOC0xMi4yNiwzLjktLjIyLDEyLjkyLS4zOSwxMi45Mi0uMzlabTAtMzUuNTUtMTYsLjU4Yy0yMy4xOS43NS0zNy45NCwxMC45LTM3Ljk0LDI5LjY5LDAsMTcuODMsMTMuMDUsMjkuMTIsMjkuNzEsMjkuMTJhMzcuNTQsMzcuNTQsMCwwLDAsMjYuMjUtMTBsMy44Myw4LjA4aDE5LjM1Yy0xLjM2LTQuMjItMS44NC0xMS0xLjg0LTI0VjE5OS40NWMwLTIzLjc5LTEzLjYxLTMzLTM2LTMzYTEwOC4zOCwxMDguMzgsMCwwLDAtMjMuMTIsMi41VjE4Ni41czcuMTEtMy40LDE4LjE2LTIuNTJjOC42OS43MSwxNy4zMyw1LjExLDE3LjYsMTQuODNaIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMTkuNTkgLTIwLjEyKSIvPjxwYXRoIGNsYXNzPSJiZTBmMzcxYy0yOWZlLTRlZDUtYjk4ZC1jNDkwZDgzMjBjZmYiIGQ9Ik03My41MiwyMzcuMjljLTMuMDgsMi42NS04LjIzLDUuNi0xNi4xNyw1LjYtOS41OSwwLTE0Ljc3LTUuMTItMTQuNzctMTIuNiwwLTcuNjcsNi0xMS42NCwxOC0xMi4yNiwzLjg5LS4yMiwxMi45Mi0uMzksMTIuOTItLjM5Wm0wLTM1LjU1LTE2LC41OGMtMjMuMTguNzUtMzcuOTIsMTAuOS0zNy45MiwyOS42OSwwLDE3LjgzLDEzLjA1LDI5LjEyLDI5LjcsMjkuMTJhMzcuNTksMzcuNTksMCwwLDAsMjYuMjYtMTBsMy44Myw4LjA4SDk4LjczYy0xLjM1LTQuMjItMS44NS0xMS0xLjg1LTI0VjE5OS40NWMwLTIzLjc5LTEzLjYxLTMzLTM2LTMzQTEwOC4yOSwxMDguMjksMCwwLDAsMzcuNzMsMTY5VjE4Ni41czcuMDktMy40LDE4LjE1LTIuNTJjOC42OC43MSwxNy4zMyw1LjExLDE3LjYsMTQuODNaIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMTkuNTkgLTIwLjEyKSIvPjxwYXRoIGNsYXNzPSJmNzc0MmQ1Yi1jYzk1LTQ5NDItOWQ4NC0zMDkzYjM3ZjdkNGIiIGQ9Ik04MTUuMzEsMTcwLjE1bC0zMC45Mi01MC4wOHY4Mi40MmMuMDYsOC40OS02Ljc1LDE4LjM0LTE4LjIxLDE4LjM4LTkuNjEuMDctMTguNDMtNy42My0xOC41MS0xOSwwLTIuMzMsMS4yMS01LjY5LDEuODktNy43OGwyOS04My40NEw3NjUuNDUsODkuMzhsLTQ5LjIsODIuNTZoMGE1Ny43Nyw1Ny43NywwLDAsMC04LjY4LDMxLjQ4Yy4xNSwzMC42NiwyNi4zMyw1Ny44OCw1OC44MSw1Ny43czU4LjYzLTI3LjgxLDU4LjQ2LTU4LjMzYTU5LjE5LDU5LjE5LDAsMCwwLTkuNTUtMzIuNjQiIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0xOS41OSAtMjAuMTIpIi8+PHBhdGggY2xhc3M9ImFlNDBkYzBkLTgwODgtNDYxMi05NjVlLTFkYTkzNGE4M2QzNCIgZD0iTTY0MS4wOSwxMTEuMSw2NzIsMTYxLjE4Vjc4Ljc3Yy0uMDctOC41LDYuNzYtMTguMzMsMTguMjEtMTguMzksOS42MS0uMDUsMTguNDIsNy42MiwxOC40OSwxOSwwLDIuMzEtMS4xOSw1LjY4LTEuOSw3Ljc3bC0yOSw4My40MiwxMy4xMiwyMS4yNSw0OS4yNC04Mi41NSwwLDBhNTksNTksMCwwLDAsOC43NC0zMS42OEM3NDguNyw0Nyw3MjIuNDQsMjAsNjkwLDIwLjEyUzYzMS4zNSw0OCw2MzEuNSw3OC40NGE1OC43OSw1OC43OSwwLDAsMCw5LjU5LDMyLjY2IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMTkuNTkgLTIwLjEyKSIvPjwvc3ZnPg==","Ziraat Katılım":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjgzIDUzIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cGF0aCBkPSJNMTg3LjQ5NCAyOS44NzYyVjI5LjI5ODdDMTg3LjQ5NCAyMS45MjMgMTkxLjk1NiAxOC4xOTU4IDE5Ni44NjUgMTguMTk1OEMyMDAuMzgyIDE4LjE5NTggMjAyLjUzNCAyMC4wMzMyIDIwMy45NTIgMjEuOTc1NVYxOC42MTU4SDIwOS4xNDlWNDAuNTg1NEgyMDMuOTUyVjM3LjA2ODJDMjAyLjQ4MiAzOS4xOTQzIDIwMC4zNTYgNDEuMDA1NCAxOTYuODY1IDQxLjAwNTRDMTkxLjk4MyA0MS4wMDU0IDE4Ny40OTQgMzcuMzU2OSAxODcuNDk0IDI5LjkwMjRWMjkuODc2MlpNMjA0LjA1NyAyOS43OTc1VjI5LjM3NzVDMjA0LjA1NyAyNS4wNzI4IDIwMS40MDYgMjIuMzQzIDE5OC4yNTYgMjIuMzQzQzE5NS4xMDYgMjIuMzQzIDE5Mi42OTEgMjQuOTQxNiAxOTIuNjkxIDI5LjM3NzVWMjkuNzQ1QzE5Mi42OTEgMzQuMTI4NCAxOTUuMTU5IDM2LjgzMTkgMTk4LjI1NiAzNi44MzE5QzIwMS4zNTMgMzYuODMxOSAyMDQuMDU3IDM0LjEwMjEgMjA0LjA1NyAyOS43OTc1WiIgZmlsbD0iIzFEMUQxQiIvPgo8cGF0aCBkPSJNNDAuNzY1NiAzNS45NjU5TDU1LjMzMzIgMTYuOTA5OEg0MS4yMzgxVjExLjU1NTJINjMuNTIyNVYxNi4xNDg2TDQ4Ljk1NSAzNS4yMDQ3SDYzLjUyMjVWNDAuNTU5M0g0MC43OTE5VjM1Ljk2NTlINDAuNzY1NloiIGZpbGw9IiMxRDFEMUIiLz4KPHBhdGggZD0iTTY3LjU2ODQgMTguMzUzSDc0LjA1MTZWNDAuNTU4OUg2Ny41Njg0VjE4LjM1M1oiIGZpbGw9IiMxRDFEMUIiLz4KPHBhdGggZD0iTTc4LjUxMzcgMTguMzUzOEg4NC45OTY5VjIyLjI5MUM4Ni4yMzA1IDE5LjU4NzUgODguMTQ2NiAxNy44Mjg5IDkxLjYxMTQgMTcuOTg2M1YyNC4zNjQ2SDkxLjM0ODlDODcuMzMzIDI0LjM2NDYgODQuOTk2OSAyNi41Njk1IDg0Ljk5NjkgMzEuMjQxNlY0MC41NTk3SDc4LjUxMzdWMTguMzUzOFoiIGZpbGw9IiMxRDFEMUIiLz4KPHBhdGggZD0iTTkyLjM0NTcgMjkuNzk3OFYyOS4xNDE2QzkyLjM0NTcgMjEuNTU1OSA5Ni43ODE2IDE3Ljk2IDEwMS42NjQgMTcuOTZDMTA0Ljk0NSAxNy45NiAxMDYuODYxIDE5LjU2MTEgMTA4LjI3OCAyMS4yNDFWMTguMzc5OUgxMTQuNzYxVjQwLjU4NThIMTA4LjI3OFYzNy41MTQ4QzEwNi44NjEgMzkuMzc4NCAxMDQuODkyIDQxLjAwNTggMTAxLjY2NCA0MS4wMDU4Qzk2LjgzNDEgNDEuMDA1OCA5Mi4zNDU3IDM3LjQwOTggOTIuMzQ1NyAyOS44MjQxVjI5Ljc5NzhaTTEwOC4zNTcgMjkuNjY2NlYyOS4yNDY2QzEwOC4zNTcgMjUuNDQwNyAxMDYuMzEgMjMuMDc4MyAxMDMuNTU0IDIzLjA3ODNDMTAwLjc5OCAyMy4wNzgzIDk4LjgwMjcgMjUuNDQwNyA5OC44MDI3IDI5LjI0NjZWMjkuNjY2NkM5OC44MDI3IDMzLjQ3MjYgMTAwLjgyNCAzNS44MzQ5IDEwMy41NTQgMzUuODM0OUMxMDYuMjgzIDM1LjgzNDkgMTA4LjM1NyAzMy40NzI2IDEwOC4zNTcgMjkuNjY2NloiIGZpbGw9IiMxRDFEMUIiLz4KPHBhdGggZD0iTTExNy43NzcgMjkuNzk3OFYyOS4xNDE2QzExNy43NzcgMjEuNTU1OSAxMjIuMjEzIDE3Ljk2IDEyNy4wOTUgMTcuOTZDMTMwLjM3NiAxNy45NiAxMzIuMjkyIDE5LjU2MTEgMTMzLjcxIDIxLjI0MVYxOC4zNzk5SDE0MC4xOTNWNDAuNTg1OEgxMzMuNzFWMzcuNTE0OEMxMzIuMjkyIDM5LjM3ODQgMTMwLjMyNCA0MS4wMDU4IDEyNy4wOTUgNDEuMDA1OEMxMjIuMjY2IDQxLjAwNTggMTE3Ljc3NyAzNy40MDk4IDExNy43NzcgMjkuODI0MVYyOS43OTc4Wk0xMzMuNzg5IDI5LjY2NjZWMjkuMjQ2NkMxMzMuNzg5IDI1LjQ0MDcgMTMxLjc0MSAyMy4wNzgzIDEyOC45ODUgMjMuMDc4M0MxMjYuMjI5IDIzLjA3ODMgMTI0LjIzNCAyNS40NDA3IDEyNC4yMzQgMjkuMjQ2NlYyOS42NjY2QzEyNC4yMzQgMzMuNDcyNiAxMjYuMjU1IDM1LjgzNDkgMTI4Ljk4NSAzNS44MzQ5QzEzMS43MTUgMzUuODM0OSAxMzMuNzg5IDMzLjQ3MjYgMTMzLjc4OSAyOS42NjY2WiIgZmlsbD0iIzFEMUQxQiIvPgo8cGF0aCBkPSJNMTQ0Ljc4NiAzNS4wMjA4VjIzLjM0MDRIMTQyLjMxOFYxOC4zNzk1SDE0NC43ODZWMTIuNzFIMTUxLjI2OVYxOC4zNzk1SDE1Ni4wOTlWMjMuMzQwNEgxNTEuMjY5VjMzLjgxMzRDMTUxLjI2OSAzNS4wOTk2IDE1MS45NTEgMzUuNzI5NSAxNTMuMjkgMzUuNzI5NUMxNTQuMzQgMzUuNzI5NSAxNTUuMjA2IDM1LjQ2NzEgMTU2LjA3MiAzNS4wOTk2VjM5Ljc3MTdDMTU0Ljc4NiA0MC40Mjc5IDE1My4yMzcgNDAuOTI2NyAxNTEuMjY5IDQwLjkyNjdDMTQ3LjQ4OSA0MC45MjY3IDE0NC43ODYgMzkuNjQwNSAxNDQuNzg2IDM0Ljk5NDZWMzUuMDIwOFoiIGZpbGw9IiMxRDFEMUIiLz4KPHBhdGggZD0iTTc0LjQxNjUgMTIuNTUyNEM3NC40MTY1IDE3LjMwMzMgNjcuMjI0NiAxNy4zMDMzIDY3LjIyNDYgMTIuNTUyNEM2Ny4yMjQ2IDcuODAxNTMgNzQuNDE2NSA3LjgwMTUzIDc0LjQxNjUgMTIuNTUyNFoiIGZpbGw9IiMxRDFEMUIiLz4KPHBhdGggZD0iTTE2Ni40MTIgMTEuNTU0NkgxNzEuMjE1VjI1LjgwNzNMMTgyLjQ1IDExLjU1NDZIMTg4LjI1TDE3OC4xNDUgMjQuMDIyNEwxODguNzIzIDQwLjU1ODdIMTgzLjAwMUwxNzQuODM4IDI3LjgyODRMMTcxLjI0MiAzMi4xODU2VjQwLjU1ODdIMTY2LjQzOFYxMS41MjgzTDE2Ni40MTIgMTEuNTU0NloiIGZpbGw9IiMxRDFEMUIiLz4KPHBhdGggZD0iTTIxNC40MjMgMzUuMjU2OFYyMi42MDUySDIxMi4wMDhWMTguNTg5M0gyMTQuNDIzVjExLjU4MTFIMjE5LjEyMVYxOC41ODkzSDIyNC4wNTZWMjIuNjA1MkgyMTkuMTIxVjM0LjI4NTZDMjE5LjEyMSAzNS45OTE4IDIxOS45ODcgMzYuNzAwNSAyMjEuNDgzIDM2LjcwMDVDMjIyLjQwMiAzNi43MDA1IDIyMy4yMTYgMzYuNDkwNSAyMjQuMDAzIDM2LjA3MDVWMzkuOTI5QzIyMi45MjcgNDAuNTA2NCAyMjEuNjkzIDQwLjg3MzkgMjIwLjExOCA0MC44NzM5QzIxNi44OSA0MC44NzM5IDIxNC40NDkgMzkuNTA5IDIxNC40NDkgMzUuMjMwNkwyMTQuNDIzIDM1LjI1NjhaIiBmaWxsPSIjMUQxRDFCIi8+CjxwYXRoIGQ9Ik0yMjcuMzExIDE4LjU4OThIMjMyLjAwOVY0MC41NTk1SDIyNy4zMTFWMTguNTg5OFoiIGZpbGw9IiMxRDFEMUIiLz4KPHBhdGggZD0iTTIzNi4wMjUgMTEuNTU1MkgyNDAuNzI0VjQwLjU4NTZIMjM2LjAyNVYxMS41NTUyWiIgZmlsbD0iIzFEMUQxQiIvPgo8cGF0aCBkPSJNMjQ0Ljc0MiAxOC41ODk4SDI0OS40NDFWNDAuNTU5NUgyNDQuNzQyVjE4LjU4OThaIiBmaWxsPSIjMUQxRDFCIi8+CjxwYXRoIGQ9Ik0yNTMuNDUzIDE4LjU4OTVIMjU4LjE1MVYyMS43OTE4QzI1OS40MzcgMTkuODQ5NCAyNjEuMTQ0IDE4LjE5NTggMjY0LjAzMSAxOC4xOTU4QzI2Ni43MzQgMTguMTk1OCAyNjguNjc3IDE5LjU2MDcgMjY5LjcgMjEuNzEzQzI3MS4xOTYgMTkuNzE4MiAyNzMuMTkxIDE4LjE5NTggMjc2LjEzMSAxOC4xOTU4QzI4MC4yIDE4LjE5NTggMjgyLjg1MSAyMC44OTk0IDI4Mi44NTEgMjUuODYwMlY0MC41ODU0SDI3OC4xNTJWMjcuMjUxNEMyNzguMTUyIDI0LjEwMTYgMjc2Ljg0IDIyLjQ0OCAyNzQuNDI1IDIyLjQ0OEMyNzIuMTQxIDIyLjQ0OCAyNzAuNDg4IDI0LjE4MDQgMjcwLjQ4OCAyNy4zMDM5VjQwLjYxMTdIMjY1Ljc4OVYyNy4yMjUxQzI2NS43ODkgMjQuMTAxNiAyNjQuNDI1IDIyLjQ0OCAyNjIuMDg4IDIyLjQ0OEMyNTkuNzUyIDIyLjQ0OCAyNTguMDk5IDI0LjMxMTYgMjU4LjA5OSAyNy4zMzAxVjQwLjU4NTRIMjUzLjRWMTguNjE1OEwyNTMuNDUzIDE4LjU4OTVaIiBmaWxsPSIjMUQxRDFCIi8+CjxwYXRoIGQ9Ik0xMS4zOTQ5IDIzLjk5NjFDMTEuNzA5OSAyMy42NTQ5IDE2LjQwODIgMTguMDM3OCAxNC45OTA5IDEyLjUyNTdDMTQuNzU0NiAxMS4xNjA4IDE0LjA0NTkgOS44MjIxNSAxMi40NDQ4IDguMzUyMjZDMTIuMTgyMyA4LjA4OTc4IDIuMjYwNjIgMC41MzAzMyAyLjI2MDYyIDAuNTMwMzNDMS4xNTgyMSAtMC4zMDk2MDggMC4yOTIwMjkgLTAuMTI1ODczIDAuMjkyMDI5IDAuODk3ODAyVjguMzI2MDFDMC4yOTIwMjkgOS4zNDk2OCAxLjE1ODIxIDEwLjg3MjEgMi4yNjA2MiAxMS42ODU4TDcuNDU3NzEgMTUuNjQ5MkMxMi45NDM1IDE5Ljg0ODkgMTAuNzkxMiAyMy4yMzQ5IDEwLjU4MTIgMjMuNDk3NEMxMC40NzYyIDIzLjYyODYgOS42ODg3OCAyNC40MTYxIDguNTA3NjIgMjQuNzgzNkwwLjc2NDQ5MiAxOS4wODc3QzAuMzk3MDIxIDE4LjgyNTIgMC4xNjA3OSAxOS4wMzUyIDAuMjEzMjg2IDE5LjU2MDJWMjAuNzY3NkMwLjIzOTUzNCAyMS4yOTI2IDAuNTAyMDEzIDIxLjg3IDEuMTU4MjEgMjIuMzY4N0w1LjkwOTA4IDI1Ljg1OTdDNS42NDY2IDI2LjAxNzIgNC42NDkxOCAyNi42NDcyIDMuODYxNzQgMjcuNTkyMUMzLjU0Njc3IDI3Ljk1OTYgLTEuMTUxNiAzMy41NTA0IDAuMjY1NzgyIDM5LjA2MjVDMC41MDIwMTMgNDAuNDI3NCAxLjQyMDY5IDQyLjQ0ODUgMy4wNDgwNiA0My45NDQ3QzMuMzEwNTQgNDQuMjA3MSAzLjYyNTUxIDQ0LjQ2OTYgMy45NDA0OSA0NC43MzIxTDQuMjAyOTYgNDQuOTE1OEwxMy4wMjIzIDUwLjkyNjZDMTQuMDk4NCA1MS43NDAzIDE0Ljk5MDkgNTEuNTgyOCAxNC45OTA5IDUwLjU1OTJWNDMuMjg4NUMxNC45OTA5IDQyLjI2NDggMTQuMDk4NCA0MC43Njg2IDEzLjAyMjMgMzkuOTI4N0w3LjgyNTE3IDM1Ljk2NTJDMi4zMTMxMiAzMS43MTMxIDQuNTQ0MTkgMjguMzUzMyA0LjcwMTY4IDI4LjExNzFDNC44MDY2NyAyOC4wMTIxIDUuNzUxNTkgMjcuMDkzNCA3LjA2Mzk5IDI2LjcyNTlMMTQuMDQ1OSAzMS44NzA1QzE0LjQxMzQgMzIuMTMzIDE0LjY3NTkgMzEuOTIzIDE0LjU5NzEgMzEuMzk4MUwxNC40Mzk2IDMwLjAzMzJDMTQuMzg3MSAyOS41MDgyIDEzLjk0MDkgMjguNzk5NSAxMy4zNjM1IDI4LjM1MzNMOS41ODM3OCAyNS41NzFDMTAuMDAzNyAyNS4zMDg1IDEwLjc2NDkgMjQuNzU3MyAxMS4zOTQ5IDIzLjk2OTlWMjMuOTk2MVoiIGZpbGw9IiNFQjIyMjciLz4KPHBhdGggZD0iTTI5LjQ1MTMgMjQuMjg0NUMzMC40NDg3IDIzLjI4NzEgMzEuMTA0OSAyMi4xNTg0IDMxLjM2NzQgMjAuMDA2MUMzMS40MTk5IDE5LjYzODYgMzEuNzA4NiAxLjYwNjE2IDMxLjcwODYgMS42MDYxNkMzMS43MzQ4IDAuMjY3NTA3IDMxLjA3ODYgLTAuMzA5OTUyIDMwLjIzODcgMC4zMjAwMDJMMjQuNzc5MSA0LjY3NzE5QzIzLjkzOTIgNS4zMDcxNCAyMy4wMjA1IDcuMDEzMjYgMjIuOTk0MyA4LjM1MTkyTDIzLjA5OTMgMjAuMDMyM0MyMi45NDE4IDI1LjMwODIgMjAuODE1NyAyNy4yNzY4IDE5LjU1NTggMjcuNjQ0M0gxOS40MjQ2VjkuMTY1NjFDMTkuNDI0NiA4LjY5MzE0IDE5LjE2MjEgOC42MTQ0IDE4LjcxNTkgOS4wMDgxMkwxNy43MTg1IDkuNzY5MzFDMTcuMzI0NyAxMC4xNjMgMTcuMDA5OCAxMC4zMjA1IDE3LjAwOTggMTEuMDU1NVY1MS43NjYyQzE3LjAwOTggNTIuMjM4NyAxNy4yNzIyIDUyLjMxNzUgMTcuNzE4NSA1MS45MjM3TDE4LjcxNTkgNTEuMjE1QzE5LjEwOTYgNTAuODIxMyAxOS40MjQ2IDUwLjY2MzggMTkuNDI0NiA0OS45Mjg5VjI4Ljc0NjdIMTkuNTAzM0MyMC43NjMyIDI5LjE0MDQgMjIuNzA1NiAzMC4wNTkxIDIyLjg4OTMgMzUuMzM0OVYzNi45ODg2QzIyLjgzNjggNDEuNjM0NSAyMi43NTgxIDQ2LjMzMjkgMjIuNzU4MSA0Ni4zMzI5QzIyLjczMTggNDcuNjcxNSAyMy4zMDkzIDQ4LjI0OSAyNC4xNzU0IDQ3LjYxOUwyOS43NCA0My4zNjY5QzMwLjYwNjIgNDIuNzM2OSAzMS41NTExIDQxLjI0MDggMzEuNTc3MyAzOS45MDIxTDMxLjYyOTggMzcuNTkyM0MzMS42Mjk4IDM2Ljk2MjMgMzEuNjAzNiAzNi41Njg2IDMxLjU3NzMgMzYuNTE2MUMzMS4zMTQ5IDM0LjM2MzggMzAuNzM3NCAzMi45NzI2IDI5Ljc2NjIgMzEuOTc1MkMyOC4wNjAxIDI5LjkyNzggMjUuMjI1NCAyOC43NzI5IDIzLjAyMDUgMjguMjIxN0MyNS4yNzc5IDI3LjY3MDUgMjcuNzcxNCAyNi4zODQzIDI5LjQ3NzUgMjQuMzEwN0wyOS40NTEzIDI0LjI4NDVaIiBmaWxsPSIjRUIyMjI3Ii8+Cjwvc3ZnPgo=","Enpara":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMTI3IDQ1IiB2ZXJzaW9uPSIxLjEiIGlkPSJMYXllcl8xIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB4PSIwIiB5PSIwIiB4bWw6c3BhY2U9InByZXNlcnZlIj48c3R5bGU+LnN0M3tmaWxsOiNhYTU1YTF9LnN0N3tmaWxsOiNkM2I2ZDd9PC9zdHlsZT48c3ltYm9sIGlkPSJFTl9QQVJBX0xPR09fQ01ZS18yIiB2aWV3Qm94PSItMTkzLjQgLTU0LjUgMzg2LjMgMTI4LjYiPjxwYXRoIGlkPSJYTUxJRF82Nl8iIGQ9Ik0tMTkyLjQgOS44YzIuOSAxNS45IDExLjYgMjkuOCAyMy45IDM5LjQgOS41IDEyLjMgMjMuNCAyMSAzOS4zIDIzLjktMy43LjctNy42IDEtMTEuNSAxLTE0LjggMC0yOC40LTUtMzkuMy0xMy41LTguNC0xMC45LTEzLjUtMjQuNS0xMy41LTM5LjQuMS0zLjguNC03LjcgMS4xLTExLjR6IiBmaWxsPSIjZjk5ZDFjIi8+PHBhdGggaWQ9IlhNTElEXzY1XyIgZD0iTS0xMjkuMi01My41Yy0xNS45IDIuOS0yOS44IDExLjYtMzkuMyAyMy45LTEyLjMgOS41LTIxIDIzLjQtMjMuOSAzOS40LS43LTMuNy0xLTcuNi0xLTExLjUgMC0xNC44IDUtMjguNSAxMy41LTM5LjQgMTAuOS04LjQgMjQuNS0xMy41IDM5LjMtMTMuNSAzLjkuMSA3LjcuNSAxMS40IDEuMXoiIGZpbGw9IiMwMGFlZWYiLz48cGF0aCBpZD0iWE1MSURfNjRfIiBkPSJNLTE2OC41IDQ5LjJjLTEyLjMtOS41LTIxLTIzLjQtMjMuOS0zOS40IDIuOS0xNS45IDExLjYtMjkuOCAyMy45LTM5LjRDLTE3Ni45LTE4LjctMTgyLTUtMTgyIDkuOGMwIDE0LjggNS4xIDI4LjUgMTMuNSAzOS40eiIgZmlsbD0iI2M3ZWFmYiIvPjxwYXRoIGlkPSJYTUxJRF82M18iIGNsYXNzPSJzdDMiIGQ9Ik0tMTI5LjIgNzMuMWMxNS45LTIuOSAyOS44LTExLjYgMzkuMy0yMy45IDEyLjMtOS41IDIxLTIzLjQgMjMuOS0zOS40LjcgMy43IDEgNy42IDEgMTEuNSAwIDE0LjgtNSAyOC41LTEzLjUgMzkuNC0xMC45IDguNC0yNC41IDEzLjUtMzkuMyAxMy41LTMuOC0uMS03LjctLjQtMTEuNC0xLjF6Ii8+PHBhdGggaWQ9IlhNTElEXzYyXyIgZD0iTS0xNjguNSA0OS4yYzEwLjkgOC40IDI0LjUgMTMuNSAzOS4zIDEzLjUgMTQuOCAwIDI4LjUtNSAzOS4zLTEzLjUtOS41IDEyLjMtMjMuNCAyMS0zOS4zIDIzLjktMTUuOS0yLjktMjkuOC0xMS42LTM5LjMtMjMuOXoiIGZpbGw9IiNmZmNlN2IiLz48cGF0aCBpZD0iWE1MSURfNjFfIiBkPSJNLTY2IDkuOEMtNjguOC02LjEtNzcuNi0yMC04OS44LTI5LjVjLTkuNS0xMi4zLTIzLjQtMjEtMzkuMy0yMy45IDMuNy0uNyA3LjYtMSAxMS41LTEgMTQuOCAwIDI4LjUgNSAzOS4zIDEzLjVDLTY5LjktMzAtNjQuOC0xNi40LTY0LjgtMS41Yy0uMSAzLjgtLjUgNy42LTEuMiAxMS4zeiIgZmlsbD0iIzlhY2EzYyIvPjxwYXRoIGlkPSJYTUxJRF82MF8iIGQ9Ik0tMTY4LjUtMjkuNWM5LjUtMTIuMyAyMy40LTIxIDM5LjMtMjMuOSAxNS45IDIuOSAyOS44IDExLjYgMzkuMyAyMy45Qy0xMDAuNy0zOC0xMTQuNC00My0xMjkuMi00M2MtMTQuOCAwLTI4LjQgNS0zOS4zIDEzLjV6IiBmaWxsPSIjYzZkZTg5Ii8+PHBhdGggaWQ9IlhNTElEXzU5XyIgY2xhc3M9InN0NyIgZD0iTS04OS44LTI5LjVDLTc3LjYtMjAtNjguOC02LjEtNjYgOS44Yy0yLjkgMTUuOS0xMS42IDI5LjgtMjMuOSAzOS40IDguNC0xMC45IDEzLjUtMjQuNSAxMy41LTM5LjQgMC0xNC44LTUtMjguNS0xMy40LTM5LjN6Ii8+PHBhdGggaWQ9IlhNTElEXzU4XyIgZD0iTS0xNjguNSA0OS4yQy0xNzYuOSAzOC4zLTE4MiAyNC42LTE4MiA5LjhjMC0xNC44IDUtMjguNSAxMy41LTM5LjRDLTE1Ny42LTM4LTE0NC00My0xMjkuMi00M2MxNC44IDAgMjguNSA1IDM5LjMgMTMuNUMtODEuNC0xOC43LTc2LjQtNS03Ni40IDkuOGMwIDE0LjgtNSAyOC41LTEzLjUgMzkuNC0xMC45IDguNC0yNC41IDEzLjUtMzkuMyAxMy41LTE0LjgtLjEtMjguNC01LjEtMzkuMy0xMy41eiIgZmlsbD0iI2ZmZiIvPjxwYXRoIGlkPSJYTUxJRF81NF8iIGNsYXNzPSJzdDMiIGQ9Ik0tMTI1LjEgMzFoNi42YzEuNSAwIDItLjYgMi0yLjFsLjItMi4xYzIuNCAyIDYuOCA0LjggMTMuNyA0LjggNy45IDAgMTIuNC00LjggMTIuNC0xMS41Vi05LjZjMC0xLjUtLjYtMi4yLTIuMS0yLjJoLTYuOWMtMS41IDAtMi4yLjctMi4yIDIuMnYyNi44YzAgMy4xLS45IDQuNi00LjYgNC41LTQuMyAwLTguMi0yLjUtOS45LTMuOVYtOS43YzAtMS41LS41LTIuMi0yLTIuMmgtNy4xYy0xLjYgMC0yLjEuNy0yLjEgMi4ydjM4LjRjLS4xIDEuNy40IDIuMyAyIDIuM3ptLTkuOS0xMlY5LjFjMC0xLjQtLjUtMi0xLjktMmgtMjJWLjhjMC0zIDEuNi00LjcgNi43LTQuN3M2LjcgMS43IDYuNyA0Ljd2LjRjMCAxLjUuNiAyLjEgMi4xIDIuMWg2YzEuNSAwIDIuMS0uNyAyLjEtMi4xVi4zYzAtNy43LTQuNS0xMi43LTE3LjEtMTIuNy0xMi42IDAtMTcuNiA1LTE3LjYgMTIuN3YxOC44YzAgNy42IDUuMSAxMi42IDE3LjcgMTIuNiAxMi43LS4xIDE3LjMtNSAxNy4zLTEyLjd6bS0yMy45LS42di0zLjhoMTMuNHYzLjhjMCAzLTEuOSA0LjctNi43IDQuNy00LjkuMS02LjctMS43LTYuNy00Ljd6Ii8+PHBhdGggaWQ9IlhNTElEXzUxXyIgY2xhc3M9InN0MyIgZD0iTS00OS45IDMzLjVjMS4xIDAgMS40LS41IDEuNC0xLjVsLjEtMi4zYzIuMSAxLjcgNi4yIDQuNSAxMi42IDQuNSA3LjMgMCAxMC43LTQuMSAxMC43LTEwLjNWNS43YzAtNi4yLTMuMy0xMC4zLTEwLjctMTAuM0MtNDEuOS00LjYtNDYtMi00OC4yLS40Vi0xOGMwLTEtLjQtMS40LTEuNC0xLjRILTU0Yy0xLjEgMC0xLjQuNS0xLjQgMS40djUwYzAgMS4xLjQgMS41IDEuNCAxLjVoNC4xem0xNy42LTEwLjhjMCAyLjYtMS4zIDQuOS01LjYgNC45LTQuOSAwLTguNi0yLjctMTAuMy0zLjlWNS44YzEuNy0xLjIgNS40LTMuOSAxMC4zLTMuOSA0LjMgMCA1LjYgMi4zIDUuNiA0Ljl2MTUuOXoiLz48cGF0aCBpZD0iWE1MSURfNDhfIiBjbGFzcz0ic3QzIiBkPSJNLTIwIDI0YzAgNiAzLjkgMTAuMiAxNC4zIDEwLjJDNSAzNC4yIDguNiAzMCA4LjYgMjRWLTIuNEM4LjYtMy41IDguMi00IDcuMi00SDMuM2MtMS4xIDAtMS40LjUtMS40IDEuNkwxLjctLjJDLS41LTItNC41LTQuNi0xMC4yLTQuNmMtNyAwLTEwLjcgNC4yLTEwLjcgOS4ydjMuNmMwIDQuOSAzLjUgOS4yIDEwLjUgOS4ySDEuNXY1LjhjMCAzLjEtMS42IDUuMS03LjMgNS4xLTUuNyAwLTcuNS0xLjgtNy41LTQuOXYtLjZjMC0xLjEtLjQtMS41LTEuNC0xLjVoLTMuOWMtMSAwLTEuNC41LTEuNCAxLjVWMjR6TTEuNSA1LjN2Ni41SC04LjljLTMuOCAwLTUtMS43LTUtNC42VjUuN2MwLTIuOSAxLjctNC4yIDUuNS00LjIgNC42LS4xIDguMiAyLjQgOS45IDMuOHoiLz48cGF0aCBpZD0iWE1MSURfNDZfIiBjbGFzcz0ic3QzIiBkPSJNMzQuNyAzMi43di0zLjVjMC0xLjEtLjUtMS40LTEuNS0xLjUtNS43LS40LTEwLTMuMy0xMS43LTQuOFYtMi40YzAtMS4xLS40LTEuNS0xLjQtMS41aC00LjRjLTEuMSAwLTEuNC41LTEuNCAxLjV2MzQuNmMwIDEgLjQgMS40IDEuNCAxLjRoNGMxLjEgMCAxLjQtLjUgMS40LTEuNGwuMi0zLjNjMiAyIDYuMyA1LjMgMTEuOCA1LjMgMS4xIDAgMS42LS41IDEuNi0xLjV6Ii8+PHBhdGggaWQ9IlhNTElEXzQzXyIgY2xhc3M9InN0MyIgZD0iTTM2LjQgMjRjMCA2IDMuOSAxMC4yIDE0LjMgMTAuMkM2MS40IDM0LjIgNjUgMzAgNjUgMjRWLTIuNGMwLTEuMS0uNC0xLjYtMS40LTEuNmgtMy45Yy0xLjEgMC0xLjQuNS0xLjQgMS41bC0uMSAyLjJjLTIuMy0xLjctNi4zLTQuMy0xMi00LjMtNyAwLTEwLjcgNC4yLTEwLjcgOS4ydjMuNmMwIDQuOSAzLjUgOS4yIDEwLjUgOS4yaDExLjl2NS44YzAgMy4xLTEuNiA1LjEtNy4zIDUuMS01LjcgMC03LjUtMS44LTcuNS00Ljl2LS42YzAtMS4xLS40LTEuNS0xLjQtMS41aC0zLjljLTEgMC0xLjQuNS0xLjQgMS41VjI0ek01OCA1LjN2Ni41SDQ3LjZjLTMuOCAwLTUtMS43LTUtNC42VjUuN2MwLTIuOSAxLjctNC4yIDUuNC00LjIgNC42LS4xIDguMiAyLjQgMTAgMy44eiIvPjxwYXRoIGlkPSJYTUxJRF80MV8iIGNsYXNzPSJzdDciIGQ9Ik03NS40LTNjMC0uNy0uMy0uOS0uOS0uOWgtMi4yYy0uNyAwLS45LjItLjkuOXY1LjhjMCAuNi4yLjkuOS45aDIuMmMuNiAwIC45LS4zLjktLjlWLTN6Ii8+PHBhdGggaWQ9IlhNTElEXzM5XyIgY2xhc3M9InN0NyIgZD0iTTEwNy4xIDI0LjZ2LTEuNGMwLS43LS4yLS45LS45LS45aC0yYy0uNyAwLS45LjItLjkuOXYxLjJjMCAzLjctMiA2LjMtOS41IDYuMy03LjQgMC05LjQtMi42LTkuNC02LjNWNS4xYzAtMy44IDItNi4zIDkuNC02LjMgNy41IDAgOS41IDIuNSA5LjUgNi4zdjEuOGMwIC43LjIuOS45LjloMmMuNyAwIC45LS4yLjktLjlWNC44YzAtNS40LTMuMS05LjMtMTMuMy05LjMtMTAuMSAwLTEzLjIgMy45LTEzLjIgOS4zdjE5LjhjMCA1LjUgMy4xIDkuNCAxMy4zIDkuNCAxMC4xLS4xIDEzLjItMy45IDEzLjItOS40eiIvPjxwYXRoIGlkPSJYTUxJRF8zNl8iIGNsYXNzPSJzdDciIGQ9Ik0xMTAgMjQuNmMwIDUuNSAzLjYgOS40IDEzLjcgOS40czEzLjctMy44IDEzLjctOS40VjQuOGMwLTUuNC0zLjYtOS4zLTEzLjctOS4zUzExMC0uNiAxMTAgNC44djE5Ljh6bTIzLjUtLjNjMCAzLjctMi4zIDYuMy05LjcgNi4zLTcuNCAwLTkuOC0yLjYtOS44LTYuM1Y1YzAtMy44IDIuMy02LjMgOS44LTYuMyA3LjQgMCA5LjcgMi41IDkuNyA2LjN2MTkuM3oiLz48cGF0aCBpZD0iWE1MSURfMzRfIiBjbGFzcz0ic3Q3IiBkPSJNMTQ1LjcgMzMuM2MuNiAwIC45LS4zLjktLjlsLjEtMy4xYzIgMS43IDYuMyA0LjYgMTIuNyA0LjYgNS4yIDAgOC4zLTIgOS43LTUuMiAxLjggMS43IDYuMSA1LjIgMTMuMyA1LjIgNy4xIDAgMTAuNC0zLjggMTAuNC05LjFWLTMuMWMwLS42LS4zLS45LS45LS45aC0yLjFjLS43IDAtMSAuMy0xIC45VjI0YzAgMy43LTIuMSA2LjMtNy40IDYuMy02LjMgMC0xMC4zLTMuMy0xMS44LTQuNi4yLS41LjItMS4xLjItMS43Vi0zLjFjMC0uNi0uMi0uOS0uOC0uOWgtMi4yYy0uNiAwLS44LjMtLjguOVYyNGMwIDMuNy0yLjIgNi4zLTcuNCA2LjMtNi4xIDAtMTAuMS0zLjEtMTEuNi00LjVWLTMuMWMwLS42LS4zLS45LS45LS45SDE0NGMtLjcgMC0uOS4zLS45Ljl2MzUuNWMwIC42LjIuOS45LjloMS43eiIvPjwvc3ltYm9sPjx1c2UgeGxpbms6aHJlZj0iI0VOX1BBUkFfTE9HT19DTVlLXzIiIHdpZHRoPSIzODYuMyIgaGVpZ2h0PSIxMjguNiIgaWQ9IlhNTElEXzFfIiB4PSItMTkzLjQiIHk9Ii01NC41IiB0cmFuc2Zvcm09Im1hdHJpeCguMzI4OCAwIDAgLS4zMjg4IDYzLjU5NyAyNS43MjkpIiBvdmVyZmxvdz0idmlzaWJsZSIvPjwvc3ZnPg==","Şekerbank":"data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMTg5Ljc2NyAzNS4xNDIiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgICA8ZGVmcz4KICAgICAgICA8Y2xpcFBhdGggaWQ9ImNsaXAtcGF0aCI+CiAgICAgICAgICAgIDxwYXRoIGlkPSJQYXRoXzQiIGQ9Ik05LjUtNzIuMjM4YTUuNTc1IDUuNTc1IDAgMCAxIC42ODYgMi41MzZxMCAyLjk3OC00LjE4NyA0Ljg0NGwtMi4xMzMtMS44MjlhNC4xMDYgNC4xMDYgMCAwIDAgMi4wNjktMy4zNTcgNC42NzQgNC42NzQgMCAwIDAtLjYwNy0yLjE5M3pNMTcyLjItMTAwYTE3Ljk4NyAxNy45ODcgMCAwIDEgMi4yLjEzOHY4LjY1aDEzLjAyM2ExNy40MTIgMTcuNDEyIDAgMCAxIDEuOCA0LjM5NEgxNzB2LTguNjExYTEzLjIgMTMuMiAwIDAgMC0xMC44MDggMTAuODA4aDMwLjQzN2ExNy45IDE3LjkgMCAwIDEgLjEzOCAyLjJBMTcuNTY2IDE3LjU2NiAwIDAgMSAxNzIuMi02NC44NTggMTcuODYyIDE3Ljg2MiAwIDAgMSAxNzAtNjV2LTguNjVoLTEzLjAzM2ExNy43NjMgMTcuNzYzIDAgMCAxLTEuNzkxLTQuMzk0aDE5LjIxNXY4LjYxMWExMy4xODIgMTMuMTgyIDAgMCAwIDEwLjgtMTAuODA4aC0zMC40MzhhMTcuODYyIDE3Ljg2MiAwIDAgMS0uMTI4LTIuMTg3QTE3LjU2OCAxNy41NjggMCAwIDEgMTcyLjItMTAwek04Ljk4Mi05OC4yNDNhMjQuMzYzIDI0LjM2MyAwIDAgMSA0LjI2Ny40MjlsLS4yNDQgNC4wODJhMTQuODA4IDE0LjgwOCAwIDAgMC00LjIyOC0uNjQ5IDQuNTgyIDQuNTgyIDAgMCAwLTIuOTQyLjgyOCAyLjUzMyAyLjUzMyAwIDAgMC0xLjAxMyAyLjEwNmMwIDEuMTQ4Ljg2NyAyLjExNiAyLjU5MSAyLjkgMi45MzIgMS4zODcgNC41MjEgMi4xNTYgNC43NTQgMi4zMjVhNS44NTIgNS44NTIgMCAwIDEgMi41OTEgNS4wNSA3LjE4NyA3LjE4NyAwIDAgMS0yLjQ4NCA1LjY1OSAxMC4xODYgMTAuMTg2IDAgMCAxLTYuODU5IDIuMjE2IDE4Ljc0OCAxOC43NDggMCAwIDEtNC44MjItLjU2OWwuMjczLTQuMzMyYTE0Ljk2MiAxNC45NjIgMCAwIDAgNC45MzkuODU4YzIuNzI4IDAgNC4wOTItMS4wNjggNC4wOTItMy4xODQgMC0xLjIxOC0uODU3LTIuMjI2LTIuNTUzLTMuMDE0cS00LjQ4Ni0yLjAwNi00Ljc5My0yLjIxNkE2LjAzOCA2LjAzOCAwIDAgMSAwLTkwLjk3N2E2LjUzIDYuNTMgMCAwIDEgMi4zNzctNS4yNiAxMC4wMTkgMTAuMDE5IDAgMCAxIDYuNjA1LTIuMDA2em0xNS44NzUgNi42NzdhNy4wNzMgNy4wNzMgMCAwIDEgNS42OSAyLjI5MiA4LjIzOCA4LjIzOCAwIDAgMSAxLjc4NCA1LjUzNyAxNS4xIDE1LjEgMCAwIDEtLjE0IDIuMDQ2SDIxLjE3cS0uMDMgNC44NjggNC45IDQuODY4YTEyLjMxNyAxMi4zMTcgMCAwIDAgNS4xODItMS4wOTJsLjQzOCAzLjQ5MWExNy4zMTEgMTcuMzExIDAgMCAxLTYuMzY3IDEuMTMxcS04LjggMC04LjgwOS04Ljk2YTkuOSA5LjkgMCAwIDEgMi4yMjItNi43MDggNy41ODkgNy41ODkgMCAwIDEgNi4xMjEtMi42MDV6bTc5LjIgMHE0LjAyNyAwIDUuNzYyIDEuNjIzYTUuOTM5IDUuOTM5IDAgMCAxIDEuNDc1IDQuNDc1djcuMzA4YzAgMS41NTQuMDM5IDMuMDU5LjEwOCA0LjUxNGgtNC4yNjhhMTkuODMgMTkuODMgMCAwIDEgLjE3Ny0yLjk2bC0uMDM5LS4wMzlhNS4xNTIgNS4xNTIgMCAwIDEtMi4xNTMgMi40MzkgNi41NyA2LjU3IDAgMCAxLTMuNDYxLjkxNSA1LjI2MiA1LjI2MiAwIDAgMS0zLjcwNy0xLjIzOSA0LjQzNyA0LjQzNyAwIDAgMS0xLjMwOC0zLjM4MyA1LjM2MiA1LjM2MiAwIDAgMSAyLjgzMi00LjggMTQuMTg3IDE0LjE4NyAwIDAgMSA3LjMwNi0xLjYyM3YtLjk1NHEwLTIuNzg4LTMuNDMyLTIuNzgzYTEwLjE0NSAxMC4xNDUgMCAwIDAtNS4xODQgMS4zNzNsLS4zOTMtMy43NzdhMTguNDQ0IDE4LjQ0NCAwIDAgMSA2LjI4My0xLjA4OXptLTIwLjQyNi04LjA4M3Y3LjUyMmExOC4zMzEgMTguMzMxIDAgMCAxLS4yODggMy40MDloLjA0cTEuNDU4LTMuMSA1LjMzNi0zLjFhNS44IDUuOCAwIDAgMSA0Ljg1IDIuMTQ1IDkuNjU5IDkuNjU5IDAgMCAxIDEuNjY2IDYuMDQzIDEwLjIyMiAxMC4yMjIgMCAwIDEtMi40ODkgNy4yMDkgOS4yNzcgOS4yNzcgMCAwIDEtNy4wOTEgMi43NzIgMjQuOTMxIDI0LjkzMSAwIDAgMS02LjU4NS0uODQydi0yNS4xNTh6bS0yNS40IDguMDgzYTcuMDU5IDcuMDU5IDAgMCAxIDUuNjkgMi4yOTIgOC4xOTEgOC4xOTEgMCAwIDEgMS43OTQgNS41MzcgMTMuNjM5IDEzLjYzOSAwIDAgMS0uMTQ5IDIuMDQ2SDU0LjU1NXEtLjA0NSA0Ljg2OCA0Ljg5MyA0Ljg2OGExMi4zNjIgMTIuMzYyIDAgMCAwIDUuMTkyLTEuMDkybC40MjggMy40OTFhMTcuMzExIDE3LjMxMSAwIDAgMS02LjM2OCAxLjEzMnEtOC44IDAtOC44LTguOTZhOS45NDEgOS45NDEgMCAwIDEgMi4yMTItNi43MDggNy42IDcuNiAwIDAgMSA2LjEyLTIuNjA2em0tMTkuMjE4LTguMDgzdjE1LjY3OWw1LjE4Ny03LjM3OGg1LjU4bC02LjIyOCA4LjA4MyA2LjcgOS42MjJoLTUuNzNMMzkuMDEzLTgyLjR2OC43NThoLTQuNTc0di0yNi4wMDd6bTM4LjY1MSA4LjEwNkw3Ny40NS04Ny4xYTUuNCA1LjQgMCAwIDAtMS4wNzgtLjEwOHEtMy43MjkgMC0zLjcyOSA2LjQxNXY3LjE1MmgtNC40NjhWLTkxLjE2SDcyLjRhMjAuODc2IDIwLjg3NiAwIDAgMS0uMzIgMy41MjdoLjA3OHExLjYwMi00LjIyOSA1LjUwNi0zLjkxem00Ny4wNjgtLjAyM3E1LjI5NCAwIDUuMjk0IDUuNjA3djEyLjMxNmgtNC41NDZ2LTExLjIyNHEwLTIuOTIxLTIuMTgzLTIuOTIxYTMuNTI3IDMuNTI3IDAgMCAwLTIuOTMxIDEuNjkyIDYuNTU2IDYuNTU2IDAgMCAwLTEuMjE2IDMuOTg0djguNDY5aC00LjU4NnYtMTcuNTM5aDQuMzM2YTE3LjA3MSAxNy4wNzEgMCAwIDEtLjI0OSAzLjEwOGwuMDMuMDNhNi4zIDYuMyAwIDAgMSA2LjA1MS0zLjUyMnptMTMuMzgyLTguMDgzdjE1LjY3OWw1LjE5Mi03LjM3OGg1LjU4bC02LjIyOCA4LjA4MyA2LjcgOS42MjJoLTUuNzNsLTUuNTE1LTguNzU3djguNzU4aC00LjU3M3YtMjYuMDA3em0tMzEuMjgyIDE4LjI3NHEtNS45NjkgMC01Ljk3NCAyLjczM2MwIDEuMjI3LjcxNSAxLjgzNSAyLjEzNiAxLjgzNWEzLjUzMSAzLjUzMSAwIDAgMCAyLjc5MS0xLjMxNCA0LjIzNSA0LjIzNSAwIDAgMCAxLjA0OC0yLjg0ek04Ny41NTUtODcuN2EzLjI4OSAzLjI4OSAwIDAgMC0yLjg1NSAxLjY5MSA3LjE3NCA3LjE3NCAwIDAgMC0xLjA2MSAzLjk0M3Y0Ljk0NmE4LjI3IDguMjcgMCAwIDAgMi40NDguMzE1YzMuMDYgMCA0LjU4LTEuOTg2IDQuNTgtNS45NThxLS4wMDEtNC45NDItMy4xMTItNC45Mzd6bS0yOS41NDktLjM1MWEzLjIyMiAzLjIyMiAwIDAgMC0yLjQwOC45NiA0LjE2NSA0LjE2NSAwIDAgMC0xLjEyOCAyLjU1NGg2LjY3NmEzLjU0OCAzLjU0OCAwIDAgMC0uOC0yLjU1NCAyLjkzMiAyLjkzMiAwIDAgMC0yLjM0LS45NjF6bS0zMy4zODYgMGEzLjIxNCAzLjIxNCAwIDAgMC0yLjQuOTYgNC4xMTggNC4xMTggMCAwIDAtMS4xMzggMi41NTRoNi42NzhhMy41IDMuNSAwIDAgMC0uOC0yLjU1NCAyLjkxOCAyLjkxOCAwIDAgMC0yLjMzOS0uOTYxeiIgY2xhc3M9ImNscy0xIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwIDEwMCkiLz4KICAgICAgICA8L2NsaXBQYXRoPgogICAgICAgIDxjbGlwUGF0aCBpZD0iY2xpcC1wYXRoLTIiPgogICAgICAgICAgICA8cGF0aCBpZD0iUGF0aF8zIiBkPSJNLTQ1MC0yMDIuMTQ2SDU2LjA0NVYtNTYySC00NTB6IiBjbGFzcz0iY2xzLTEiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQ1MCA1NjIpIi8+CiAgICAgICAgPC9jbGlwUGF0aD4KICAgICAgICA8c3R5bGU+CiAgICAgICAgICAgIC5jbHMtMXtmaWxsOiMwMDdhM2R9CiAgICAgICAgPC9zdHlsZT4KICAgIDwvZGVmcz4KICAgIDxnIGlkPSJMb2dvIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwIDEwMCkiPgogICAgICAgIDxnIGlkPSJHcm91cF8yIiBjbGlwLXBhdGg9InVybCgjY2xpcC1wYXRoKSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMCAtMTAwKSI+CiAgICAgICAgICAgIDxnIGlkPSJHcm91cF8xIiBjbGlwLXBhdGg9InVybCgjY2xpcC1wYXRoLTIpIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMTU4LjEzOSAtMTYyLjM1NikiPgogICAgICAgICAgICAgICAgPHBhdGggaWQ9IlBhdGhfMiIgZD0iTS01LTY2LjM0NGgxOTMuMjgxVi0xMDVILTV6IiBjbGFzcz0iY2xzLTEiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDE2MS4zODIgMjY1LjU5OSkiLz4KICAgICAgICAgICAgPC9nPgogICAgICAgIDwvZz4KICAgIDwvZz4KPC9zdmc+Cg=="};      f.contentWindow.__tsSearch=qi;try{tsBankScan(f)}catch(_){}sty2.textContent=TEMA_CSS+
"#newb button,#jobAlerts button,#dueAlerts button{display:flex!important;align-items:center;justify-content:space-between;width:100%;min-height:36px;margin:5px 0!important;padding:7px 12px!important;border:0!important;border-radius:10px!important;background:#63d2ff!important;color:#09212d!important;box-shadow:none!important;font:800 14px/1.25 system-ui!important;gap:6px;cursor:pointer}\n#jobAlerts [data-watch=branch]{background:#ffc276!important;color:#39220a!important}\n#jobAlerts [data-watch=install]{background:#c6baff!important;color:#231849!important}\n#jobAlerts [data-watch=alt]{background:#b5ecd6!important;color:#0d3b2c!important}\n#dueAlerts [data-watch]{background:#ffe1a8!important;color:#412804!important}\n#dueAlerts>div{max-height:116px;overflow:auto;scrollbar-width:thin}\n#dueAlerts button[data-urgent]{background:#342e24!important;color:#ffda9d!important;margin:0 0 3px!important;text-align:left;min-height:35px}\n#dueAlerts button.hot{background:#43282c!important;color:#ffb0ac!important}\n#dueAlerts span{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}\n#dueAlerts b,#jobAlerts b,#newb b{font-size:12px;white-space:nowrap;font-variant-numeric:tabular-nums}\n#dueAlerts [data-urgent] b{font-size:15px}\n#list .card.isnew{outline:1px solid #50c4ef!important;outline-offset:-1px;box-shadow:none!important}\n#list .card.cmp .cmr .cmm{display:grid!important;grid-template-columns:minmax(0,1fr) 84px!important;width:100%;align-items:center}\n#list .cmp .cpl{min-width:0;overflow:hidden}\n#list .cmp .cpl>span{min-width:0;text-overflow:ellipsis;overflow:hidden}\n#list .cmp .cmm>span:last-child{justify-self:stretch;text-align:center;font:600 11px system-ui}\n#list .cmp .sla .slar{display:block!important;box-sizing:border-box;width:100%;padding:4px!important;background:#113a33!important;color:#a0ebca!important}\n#list .cmp .sla .slar b{font:800 13px/1.1 system-ui!important;font-variant-numeric:tabular-nums!important}\n#list .cmp .sla.soon .slar{background:#48341d!important;color:#ffda92!important}\n#list .cmp .sla.over .slar{background:#52252e!important;color:#ffb2b9!important}\n#list .cmp .sla.fut .slar{background:#1a3553!important;color:#a6d6ff!important}\n#list .card .gobtn.plus,#list .card .btn.call{background:#98e7c7!important;color:#102e26!important;border:1px solid #75d7b2!important;border-radius:11px!important;box-shadow:none!important;font-weight:800!important}\n#list .card .gobtn.plus{font-size:24px!important}\n#list .arow{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.22fr);gap:7px!important}\n#list .arow a:is(.gbtn,.go){display:flex!important;align-items:center;justify-content:center;box-sizing:border-box;gap:6px;min-height:44px;width:100%!important;max-width:none!important;min-width:0;font:750 14px system-ui!important;white-space:nowrap;padding:5px!important;background:#193655!important;color:#c7e8ff!important;border:1px solid #396699!important;border-radius:12px!important}\n#list .arow a.go{background:#403522!important;color:#ffdd8f!important;border-color:#85642a!important}\n#list .arow a img{height:21px!important;width:21px!important;margin:0!important;object-fit:contain}\n#list .map-address{font:550 13px/1.35 system-ui;color:var(--fg);overflow-wrap:anywhere;margin-top:6px}\n#list .card.cmp .job-details{background:transparent!important;border:0!important;padding:2px!important;min-height:28px!important;font-size:14px!important}\n@media(max-width:380px){#list .arow a:is(.gbtn,.go){font-size:12px!important}#list .card.cmp .cmr .cmm{grid-template-columns:minmax(0,1fr) 76px!important}}\n#list .card:not(.cmp){position:relative;background:#1c272f!important;border-color:#40555d!important;color:#f3f8fa!important;font-family:system-ui!important}\n#list .card:not(.cmp) .isyrow .isy{background:transparent!important;color:#f2f8fb!important;font:800 17px/1.32 system-ui!important;border:none!important;padding:2px 0!important;min-height:36px!important;overflow-wrap:anywhere}\n#list .isyrow .isy::after{display:none!important}\n#list .card:not(.cmp) .newtag{display:inline-flex!important;background:#64d4ff!important;color:#082839!important;border:0!important;font:800 13px/1.3 system-ui!important;padding:5px 10px!important;border-radius:8px!important;margin:3px 0!important}\n#list .card .tbar{gap:6px!important}\n#list .tbar :is(.bn,.tb,.sbp){font:750 13px/1.3 system-ui!important;padding:5px 9px!important;border-radius:8px!important}\n#list .tbar::before{display:none!important}\n#list .job-refs{display:flex;flex-wrap:wrap;gap:6px;margin:9px 0}\n#list .job-refs :is(.bno,.ref){display:flex!important;flex:1 1 auto;flex-direction:column;align-items:flex-start;justify-content:center;min-width:0;text-align:left;background:#101c24!important;border:1px solid #354c56!important;border-radius:10px!important;padding:7px 9px!important;color:#f1f8ff!important;font:750 15px/1.3 system-ui!important;font-variant-numeric:tabular-nums!important;letter-spacing:.25px;white-space:normal!important;overflow-wrap:anywhere}\n#list .job-refs small{color:#9be7d0!important;font:800 12px/1.3 system-ui!important;letter-spacing:.5px;margin-bottom:3px}\n#list .ref b{user-select:all}\n#list .card .dev{background:#122029!important;border-radius:10px!important;color:#e8f6ff!important}\n#list .dev :is(.dn,.dsn){font:700 14px/1.4 system-ui!important}\n#list .map-address{font-size:14px;color:#d7e5ed;margin:10px 0 7px}\n#list .card:not(.cmp) .ac{font:550 15px/1.45 system-ui!important;color:#f1f7fb!important;background:#15212a!important}\n#list .card .ts-beacon{position:absolute;inset:0;z-index:5;pointer-events:none;border-radius:inherit;box-shadow:inset 0 0 0 4px #ffd28a,inset 0 0 28px #ffb34355}\n@media(max-width:400px){#list .job-refs .bno{flex-basis:100%;flex-direction:row;justify-content:space-between;align-items:center}#list .job-refs .bno small{margin:0}}\nhtml:root body{background:#11161c!important;color:#eff5fa!important}\nhtml:root body::before,.foot{display:none!important}\n#cats.cats{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr)) 42px!important;gap:6px!important;margin:8px 0!important}\n#cats.cats button{display:flex!important;flex-direction:column!important;align-items:center;justify-content:center;gap:2px!important;min-height:62px!important;background:#202c36!important;color:#ccd6e2!important;border:0!important;border-radius:12px!important;padding:6px 2px!important;font:600 14px system-ui!important;box-shadow:none!important;outline:none!important;text-transform:none!important;letter-spacing:0!important}\n#cats.cats .tot{background:#2b3b52!important;color:#d7e3f7!important}\n#cats.cats button b{font:800 21px/1.1 system-ui!important;color:#9ce9c7!important;order:-1!important}\n#cats.cats .tot b{color:#c4d6ff!important}\n#cats.cats .p b{color:#96c5fb!important}\n#cats.cats .fltb{font-size:21px!important}\n#cats.cats [data-cat].on,#cats.cats .fltb.act,#cats.cats .fltb[aria-expanded=true]{outline:2px solid #9ce9c7!important;outline-offset:-2px!important}\n#flt>summary{display:none!important}\n#flt #chips{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0!important}\n#flt #chips .fh,#flt #chips .fg{grid-column:1/-1}\n#flt .fg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}\n#flt #chips button,#flt #ts-design,#flt #btnTxt{display:flex!important;align-items:center;justify-content:center;gap:7px;min-width:0;min-height:42px!important;padding:8px!important;margin:0!important;border-radius:10px!important;background:#202c36!important;border:1px solid #344652!important;color:#e5edf4!important;font:650 14px system-ui!important;white-space:normal!important;box-shadow:none!important;text-transform:none!important}\n#flt #chips button:disabled{opacity:.5!important;cursor:default}\n#flt #chips .fh{min-height:46px!important;width:100%}\n#flt #chips .fg button span{overflow-wrap:anywhere;text-align:left}\n#flt #chips strong{margin-left:auto;color:#9ce9c7;font-size:16px}\n#flt #chips img{width:38px;height:32px;box-sizing:border-box;flex:none;object-fit:contain;background:white;border-radius:6px;padding:3px}\n#flt #chips button:is([aria-pressed=true],.on){background:#29453f!important;border-color:#8cd9ba!important;color:#c1f6e1!important}\n#flt #ts-design{width:100%;margin-bottom:8px!important}\n#newb button,#jobAlerts button,#dueAlerts button[data-watch]{background:#203748!important;color:#afe2fb!important;min-height:37px!important;border-radius:11px!important}\n#jobAlerts button[data-watch=branch]{background:#3c3023!important;color:#ffcd92!important}\n#jobAlerts button[data-watch=install]{background:#302e46!important;color:#d8ccff!important}\n#jobAlerts button[data-watch=alt]{background:#1d3a32!important;color:#a6f0d2!important}\n#dueAlerts button[data-watch]{background:#333027!important;color:#f5d6a2!important}\n#dueAlerts button[data-urgent]{background:#202b34!important;color:#dbe4ee!important}\n#dueAlerts button.hot{background:#37282e!important;color:#ffc2bf!important}\n#newb button[aria-pressed=true],#jobAlerts button[aria-pressed=true],#dueAlerts button[aria-pressed=true]{box-shadow:inset 0 0 0 1px currentColor!important}\n#list .card.isnew{outline-color:#44687c!important}\n#list .card:not(.cmp) .newtag{background:#203e50!important;color:#ade4ff!important}\n#list .card:not(.cmp) .sla.sla{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;gap:9px!important;padding:10px!important;border-radius:13px!important;background:#16232d!important;border:1px solid #364d59!important;margin:9px 0!important;font-family:system-ui!important}\n#list .card:not(.cmp) .sla .slag{display:grid!important;gap:5px!important;min-width:0}\n#list .card:not(.cmp) .sla .slag .slr{display:grid!important;grid-template-columns:70px auto auto!important;align-items:center!important;gap:6px!important;text-align:left!important;justify-content:start!important}\n#list .card:not(.cmp) .sla .slr .lb{font:650 12px system-ui!important;color:#aeccdb!important;background:none!important;padding:0!important;text-align:left!important}\n#list .card:not(.cmp) .sla .slr b.dt,#list .card:not(.cmp) .sla .slr b.tm{font:650 14px/1.35 system-ui!important;color:#eef7ff!important;font-variant-numeric:tabular-nums!important}\n#list .card:not(.cmp) .sla .slr b.tm{font-weight:800!important;color:#ace9d2!important}\n#list .card:not(.cmp) .sla .slar{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;max-width:none!important;background:#213e39!important;color:#a4ebcc!important;padding:8px 12px!important;border-radius:10px!important}\n#list .card:not(.cmp) .sla.soon .slar{background:#473724!important;color:#ffd99b!important}\n#list .card:not(.cmp) .sla.over .slar{background:#482d34!important;color:#ffbac1!important}\n#list .card:not(.cmp) .sla.fut .slar{background:#233b55!important;color:#abd4ff!important}\n#list .card:not(.cmp) .sla .slar b{font:800 18px system-ui!important;white-space:nowrap!important;font-variant-numeric:tabular-nums!important;color:inherit!important}\n#list .card:not(.cmp) .sla .slar small{font:700 11px system-ui!important;color:inherit!important}\n@media(max-width:430px){#list .card:not(.cmp) .sla.sla{grid-template-columns:1fr!important}#list .card:not(.cmp) .sla .slag .slr{grid-template-columns:1fr auto auto!important}#list .card:not(.cmp) .sla .slar{flex-direction:row!important;justify-content:space-between!important;padding:5px 10px!important}}\n#list .card .dtr{display:flex!important;align-items:stretch!important;gap:7px!important}\n#list .card .dtr .dts{min-width:0;flex:1 1 auto!important;background:#24343e!important;color:#eef6fa!important;border:1px solid #415664!important}\n#list .card .dtr .dts .acl{color:#a5e9ce!important}\n#list .card .dtr .pcall{display:inline-flex!important;width:auto!important;height:auto!important;min-width:56px!important;min-height:46px!important;flex:0 0 auto!important;align-items:center;justify-content:center;gap:4px;padding:5px 10px!important;border-radius:11px!important;background:#9ce7c5!important;color:#102e26!important;font:750 14px system-ui!important}\n#list .card .dtr .pcall svg{width:19px!important;height:19px!important;stroke:currentColor!important}\n#list .card .dtr .pcall svg *{stroke:currentColor!important}\n#list .card .dtr button.pcall{flex-direction:column!important;font-size:12px!important}\n";
      sty2.textContent+="#dueAlerts button[data-urgent]{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;width:100%!important;padding:10px 12px!important;margin:0 0 6px!important;min-height:52px!important;background:#2d2418!important;color:#fff3e0!important;border:1px solid #7a5a2e!important;border-left:5px solid #ffae4d!important;border-radius:10px!important;text-align:left!important}#dueAlerts button[data-urgent] span{display:grid!important;gap:2px!important;min-width:0!important}#dueAlerts button[data-urgent] i{font:700 14px system-ui,sans-serif!important;font-style:normal!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#dueAlerts button[data-urgent] small{color:#c9b9a3!important;font-size:12px!important}#dueAlerts button[data-urgent]>b{font:800 21px ui-monospace,monospace!important;color:#ffc98a!important;flex:none!important}#dueAlerts button[data-urgent].hot{background:#3a1c1b!important;border-color:#8e3a34!important;border-left-color:#ff5a4c!important}#dueAlerts button[data-urgent].hot>b{color:#ff8a7e!important}#dueAlerts>div{max-height:none!important;overflow:visible!important}";
      sty2.textContent+="html body .btn.yc,html body a.go[href*=yandex]{background:#e2341d!important;border-color:#ff6a4d!important;color:#fff!important}html body .btn.yc:hover,html body a.go[href*=yandex]:hover{background:#f04a32!important}html body :is(.btn.yc,a.go[href*=yandex]) svg circle{fill:transparent!important}html body :is(.btn.yc,a.go[href*=yandex]) svg path{fill:#fff!important}html body :is(.btn.yc,a.go[href*=yandex]) svg{width:22px!important;height:22px!important}";
      sty2.textContent+="\n#list>.card,#list .card{margin-block:12px!important}\n#list .card.cmp,#list .card.cmp .sla .slar small{opacity:1}\n#list .card.cmp .cmr{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;column-gap:9px!important}\n#list .card.cmp .cmr>.cmm{grid-column:1!important;width:100%!important;min-width:0!important;display:flex!important;flex-wrap:wrap!important;gap:6px!important;padding-right:0!important}\n#list .card.cmp .cmr>.gw{position:static!important;grid-column:2!important;grid-row:1/3!important;align-self:center!important;display:flex!important;gap:6px!important}\n#list .card.cmp .tk-sla-line{display:inline-flex!important;align-items:center!important;gap:6px!important;flex-wrap:wrap!important}\n#list .card.cmp .tk-sla-line .sla{position:static!important;margin:0!important}\n#list .card .tk-open-date{color:#c1d1dd;font:700 11px system-ui;white-space:nowrap}\n#list .card :is(.bn,.tb){font:750 11px/1.2 system-ui!important;padding:3px 7px!important;border-radius:6px!important;min-height:0!important;max-width:100%!important}\n#list .card .arow{display:grid!important;grid-template-columns:minmax(0,3fr) minmax(0,5fr)!important;gap:7px!important;align-items:center!important}\n#list .card .arow :is(.gbtn,.go){box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;min-height:46px!important;padding:6px 3px!important;border:1px solid!important;border-radius:13px!important;font:750 14px system-ui!important;margin:0!important}\n#list .card .arow .gbtn{background:#173657!important;color:#c4deff!important;border-color:#3964ad!important}\n#list .card .arow .go{background:#433720!important;color:#ffdf79!important;border-color:#78632b!important;min-height:50px!important}\n#list .card .arow :is(svg,img){width:21px!important;height:23px!important;flex:none!important}";
      sty2.textContent+="#list>.card{margin:0 0 14px!important}#list .card:not(.cmp) .isyrow{position:relative!important;display:flex!important;flex-wrap:nowrap!important;align-items:flex-start!important;gap:8px!important;padding:0!important;min-height:44px!important}#list .card:not(.cmp) .isyrow>.isy{position:static!important;flex:1 1 auto!important;min-width:0!important;width:auto!important;margin:0!important}#list .card:not(.cmp) .isyrow>.plus{position:static!important;flex:0 0 44px!important;margin:0!important;transform:none!important}#list .card:not(.cmp) .isyrow>.lastbtn{order:1!important;position:static!important;flex:0 1 auto!important;transform:none!important}#list .card:not(.cmp) .sla .slag{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px!important;width:100%!important}#list .card:not(.cmp) .sla .slr{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;gap:3px 8px!important;align-items:center!important}#list .card:not(.cmp) .sla .slr .lb{grid-column:1/-1!important;width:auto!important}#list .card:not(.cmp) .sla .slr .dt,#list .card:not(.cmp) .sla .slr .tm{position:static!important;min-width:0!important;white-space:normal!important}";
      sty2.textContent+="#list .card .cpl{flex-wrap:wrap!important;min-width:0}#list .card .cmm .tk-sla-line{margin-left:auto;justify-content:end}#list .card .tk-sla-line .sla{flex:none!important}#list .card :is(.bn,.tb){font-size:13px!important;padding:5px 9px!important;border-radius:8px!important}#list .card .tb{background:#473831!important;color:#ffc29d!important;text-transform:none!important}#list .card .cmr .gw{margin:0!important}#list .card .arow a{white-space:nowrap}#list .card .arow{grid-template-columns:minmax(0,3fr) minmax(0,5fr)!important}#list .card .arow a.go{height:52px!important}@media(max-width:350px){#list .card .arow :is(.gbtn,.go){font-size:12px!important}}\n#list .card .isy.job-details,#list .card .isyrow>.isy{box-sizing:border-box!important;min-width:0!important;min-height:30px!important;padding:2px 0!important;background:none!important;border:0!important;color:#eff7ff!important;-webkit-text-fill-color:#eff7ff!important;text-align:left!important;justify-content:flex-start!important;white-space:normal!important;text-overflow:clip!important;overflow-wrap:anywhere!important;overflow:visible!important;line-height:1.32!important;letter-spacing:0!important}\n#list .card.cmp .cmr>.isy{grid-column:1!important;grid-row:1!important;width:100%!important;font:750 14px/1.3 system-ui!important}\n#list .card .cmr .cmm>.cpl{display:flex!important;align-items:center;gap:5px!important;flex-wrap:wrap!important;overflow:visible!important;max-width:100%!important}\n#list .card .cpl .tb,#list .card .tbar .tb{opacity:1!important;white-space:normal!important;line-height:1.25!important;text-overflow:clip!important;overflow-wrap:anywhere!important;color:#ffc29d!important;background:#473831!important}\n#list .card .cmm .tk-sla-line{max-width:100%;font-variant-numeric:tabular-nums;white-space:nowrap}\n#list .card .tk-open-date{font:650 12px/1.3 system-ui!important;color:#cfdee9!important;white-space:nowrap}\n#list .card .cmr .cmm .sla .slar b{font:800 14px/1.3 system-ui!important;color:inherit!important}\n#list .card:not(.cmp) .isyrow{display:flex!important;position:relative!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;min-width:0!important;padding:0!important}\n#list .card:not(.cmp) .isyrow>.isy{flex:1 1 0!important;font:780 17px/1.35 system-ui!important}\n#list .card:not(.cmp) .isyrow>.gobtn.plus{position:static!important;flex:0 0 40px!important;order:2!important;transform:none!important;margin:0!important}\n#list .card .dev{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:6px 10px!important;min-width:0!important;padding:9px 10px!important;height:auto!important}\n#list .card .dev .dn{flex:1 1 130px!important;min-width:0!important}\n#list .card .dev :is(.dn,.dsn,.dn i){display:block!important;white-space:normal!important;overflow:visible!important;overflow-wrap:anywhere!important;text-overflow:clip!important;height:auto!important;max-height:none!important;max-width:100%!important;box-sizing:border-box!important;color:#e8f3fb!important;font:680 14px/1.4 system-ui!important}\n#list .card .dev .dsn{background:#243a47!important;min-width:0!important;min-height:40px!important;padding:7px 10px!important;letter-spacing:.3px;text-align:left!important;user-select:text}\n#list .card .tk-sla-side{display:flex!important;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}\n#list .card .tk-sla-side .slar{margin-left:auto!important;font-variant-numeric:tabular-nums}\n#list .card .sla .slr :is(.dt,.tm){white-space:nowrap!important;min-width:0;font-variant-numeric:tabular-nums}\n#list .card .arow a:is(.go,.gbtn){text-decoration:none!important;visibility:visible!important;opacity:1!important;min-width:0!important;font:750 14px system-ui!important}\n#list .card .arow a.go{grid-column:2!important;background:#433720!important;color:#ffdf79!important}\n#list .card .arow a.gbtn{grid-column:1!important;background:#173657!important;color:#c4deff!important}\n@media(max-width:510px){#list .card:not(.cmp) .sla.sla.sla{grid-template-columns:1fr!important}#list .card:not(.cmp) .sla .slag .slr{grid-template-columns:minmax(65px,1fr) auto 48px!important;gap:5px!important}#list .card:not(.cmp) .sla .slar{flex-direction:row!important;gap:7px!important}}\n@media(max-width:360px){#list .card .arow a:is(.gbtn,.go){font-size:12px!important}#list .card .arow{grid-template-columns:minmax(0,4fr) minmax(0,6fr)!important}#list .card:not(.cmp) .sla .slr b.dt,#list .card:not(.cmp) .sla .slr b.tm{font-size:13px!important}}";
      sty2.textContent+="html body #list .card{background:#1f2629!important;border:1px solid #2f3a3f!important;border-radius:16px!important;padding:14px 14px 12px!important;box-shadow:0 2px 10px #0003!important}html body #list#list#list .card:not(.cmp) .isyrow>.isy{font:780 17px/1.35 system-ui!important;color:#f2f8fb!important;-webkit-text-fill-color:#f2f8fb!important}html body #list .card :is(.dev,.sla,.slag,.slr,.tk-sla-side){background:none!important;border:0!important;box-shadow:none!important}html body #list#list#list .card:not(.cmp) .dev{padding:6px 0!important;border-top:1px solid #2f3a3f!important;border-radius:0!important}html body #list .card .dev .dsn{background:#28343a!important;border-radius:8px!important}html body #list#list#list .card:not(.cmp) .sla{padding:6px 0!important;margin:4px 0!important}html body #list .card .lb{opacity:1!important;color:#a9bcc6!important;font:650 12px/1.3 system-ui!important}html body #list .card .sla .slar,html body #list .card .sla .slar b{font:800 18px/1.2 system-ui!important}html body #list .card .tk-open-date{color:#a9bcc6!important}html body #list .card .arow a.gbtn:not([href*=yandex]){background:#1d3140!important;color:#cfe6f5!important;border-color:#335468!important}html body #list .card .arow a.go:not([href*=yandex]){background:#1e3a33!important;color:#9ff0d2!important;border-color:#2f6b5b!important}html[data-ts-theme=light] body #list .card{background:#fff!important;border-color:#dbe5e1!important;box-shadow:0 1px 6px #0001!important}html[data-ts-theme=light] body #list .card,html[data-ts-theme=light] body #list .card :is(.isy,.dn,.dsn,.dn i,.dt,.tm,b){color:#17332b!important;-webkit-text-fill-color:#17332b!important}html[data-ts-theme=light] body #list .card :is(.lb,.tk-open-date){color:#4d6a61!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .dev{border-top-color:#e3ebe8!important}html[data-ts-theme=light] body #list .card .dev .dsn{background:#eef4f2!important}html[data-ts-theme=light] body #list .card .arow a.gbtn:not([href*=yandex]){background:#e6f0f8!important;color:#1d4a6e!important;border-color:#b9d2e6!important}html[data-ts-theme=light] body #list .card .arow a.go:not([href*=yandex]){background:#e3f6ef!important;color:#16634b!important;border-color:#a9dcc9!important}html[data-ts-theme=light] body #list .card :is(.tb,.cpl .tb){background:#fbeadf!important;color:#8a4120!important}html body #list .card .btn.yc,html body #list .card a.go[href*=yandex]{background:#e2341d!important;border-color:#ff6a4d!important;color:#fff!important;-webkit-text-fill-color:#fff!important}#btnTxt,.row:has(>#btnTxt:only-child){display:none!important}";
      sty2.textContent+="html[data-ts-theme=light] body #list#list#list .card:not(.cmp) *:not(a,button,.bn,.tb,.newtag,.plus,.gobtn,.gobtn *,a *,button *,.bn *,svg,svg *,img){background-color:transparent!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .dev .dsn{background:#eef4f2!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp){background:#fff!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) :is(.lb,.tk-open-date,small){color:#4d6a61!important;-webkit-text-fill-color:#4d6a61!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) :is(.isy,.dn,.dsn,.dt,.tm,b,span,summary,p){color:#17332b!important;-webkit-text-fill-color:#17332b!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .sla .slar b{color:#0f7a55!important;-webkit-text-fill-color:#0f7a55!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .isyrow>.isy{border:0!important;box-shadow:none!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) :is(.bn,.tb) *{color:inherit!important;-webkit-text-fill-color:inherit!important}";
      sty2.textContent+="html[data-ts-theme=light] body #list#list#list .card .bn{background:#e4ece9!important;color:#2a4a40!important;-webkit-text-fill-color:#2a4a40!important}html[data-ts-theme=light] body #list#list#list .card .bn[style*=background]{background:revert-layer;color:#fff!important;-webkit-text-fill-color:#fff!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .isyrow>.isy{outline:0!important;background:none!important}";
      sty2.textContent+="html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .dts{background:#eef4f2!important;border:1px solid #d3e2dc!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .dts :is(span,b){color:#17332b!important;-webkit-text-fill-color:#17332b!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .dts .acl{color:#0f7a55!important;-webkit-text-fill-color:#0f7a55!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .dtc{background:#f6faf8!important;color:#17332b!important}";
      sty2.textContent+="html body #list#list#list .card:not(.cmp) .job-refs{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important;margin:12px 0 8px!important;padding:0!important}html body #list#list#list .card:not(.cmp) .job-refs>*{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:3px!important;min-width:0!important;margin:0!important;padding:8px 10px!important;border-radius:12px!important;border:1px solid #33424a!important;background:#263238!important;text-align:left!important;box-shadow:none!important}html body #list#list#list .card:not(.cmp) .job-refs small{font:700 10.5px/1.1 system-ui!important;letter-spacing:.06em!important;opacity:1!important;color:#9fb4be!important;-webkit-text-fill-color:#9fb4be!important;text-transform:uppercase}html body #list#list#list .card:not(.cmp) .job-refs :is(b,.bno>:not(small)){font:750 14.5px/1.2 system-ui!important;font-variant-numeric:tabular-nums;color:#eef6fa!important;-webkit-text-fill-color:#eef6fa!important;overflow-wrap:anywhere}html body #list#list#list .card:not(.cmp) .dev{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;margin:0 0 8px!important;padding:8px 8px 8px 12px!important;border:1px solid #33424a!important;border-top:1px solid #33424a!important;border-radius:12px!important;background:#263238!important}html body #list#list#list .card:not(.cmp) .dev .dn{flex:1 1 auto!important;font:700 14px/1.3 system-ui!important}html body #list#list#list .card:not(.cmp) .dev .dsn{flex:none!important;min-height:34px!important;padding:6px 10px!important;border-radius:999px!important;border:0!important;background:#1d2a30!important;font:700 12.5px/1.2 ui-monospace,Consolas,monospace!important}html body #list#list#list .card:not(.cmp) .sla{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;align-items:center!important;gap:12px!important;margin:0 0 10px!important;padding:10px 12px!important;border-radius:14px!important;border:1px solid #2f5a4c!important;background:#1b302a!important}html body #list#list#list .card:not(.cmp) .sla .tk-sla-side{order:-1!important;display:block!important;padding:0!important}html body #list#list#list .card:not(.cmp) .sla .slar{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:2px!important;margin:0!important}html body #list#list#list .card:not(.cmp) .sla .slar small{font:700 10.5px system-ui!important;letter-spacing:.06em!important;color:#8fd9bd!important;-webkit-text-fill-color:#8fd9bd!important}html body #list#list#list .card:not(.cmp) .sla .slar b{font:800 24px/1.1 system-ui!important;font-variant-numeric:tabular-nums;color:#6fe3b6!important;-webkit-text-fill-color:#6fe3b6!important}html body #list#list#list .card:not(.cmp) .sla .slag{display:grid!important;gap:4px!important;justify-items:end!important}html body #list#list#list .card:not(.cmp) .sla .slr{display:flex!important;gap:8px!important;align-items:baseline!important;justify-content:flex-end!important}html body #list#list#list .card:not(.cmp) .sla .slr .lb{font:700 10.5px system-ui!important;letter-spacing:.05em!important;color:#9fb4be!important;-webkit-text-fill-color:#9fb4be!important}html body #list#list#list .card:not(.cmp) .sla .ts-sla-stamp{font:650 12.5px system-ui!important;font-variant-numeric:tabular-nums;color:#dbe8ee!important;-webkit-text-fill-color:#dbe8ee!important;white-space:nowrap}html body #list#list#list .card:not(.cmp) .map-section{background:none!important;border:0!important;padding:0!important;margin:0 0 10px!important}html body #list#list#list .card:not(.cmp) .map-address{display:flex!important;gap:6px!important;align-items:flex-start!important;padding:2px 2px 10px!important;font:600 14px/1.4 system-ui!important;color:#dbe8ee!important;-webkit-text-fill-color:#dbe8ee!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .job-refs>*,html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .dev{background:#f3f7f5!important;border-color:#dfe9e5!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .job-refs small,html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .sla .slr .lb{color:#5d7a70!important;-webkit-text-fill-color:#5d7a70!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .job-refs :is(b,.bno>:not(small)),html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .sla .ts-sla-stamp,html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .map-address{color:#17332b!important;-webkit-text-fill-color:#17332b!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .dev .dsn{background:#fff!important;border:1px solid #d3e2dc!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .sla{background:#e8f6ef!important;border-color:#bfe3d3!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .sla .slar small{color:#2f7d61!important;-webkit-text-fill-color:#2f7d61!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .sla .slar b{color:#0d6e4c!important;-webkit-text-fill-color:#0d6e4c!important}html body #list#list#list .lastbtn{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:1px!important;min-height:44px!important;padding:6px 14px!important;border-radius:12px!important;border:0!important;background:#0f7a55!important;box-shadow:0 2px 8px #0f7a5540!important;color:#fff!important;-webkit-text-fill-color:#fff!important}html body #list#list#list .lastbtn small{font:700 9.5px system-ui!important;letter-spacing:.08em!important;opacity:.85!important;color:inherit!important;-webkit-text-fill-color:inherit!important}html body #list#list#list .lastbtn b{font:800 14px system-ui!important;color:inherit!important;-webkit-text-fill-color:inherit!important}";
      sty2.textContent+="html body #list#list#list .card{position:relative!important}html body #list#list#list .card:not(.cmp) .isyrow{padding-right:58px!important;min-height:46px!important}html body #list#list#list .card.cmp .cmr{padding-right:58px!important}html body #list#list#list .card :is(.isyrow,.cmr>.gw)>.gobtn.plus{position:absolute!important;top:12px!important;right:12px!important;width:46px!important;height:46px!important;min-width:46px!important;min-height:46px!important;flex:none!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0!important;padding:0!important;transform:none!important;border-radius:14px!important;font:800 26px/1 system-ui!important}html body #list#list#list .card :is(.tbar,.cpl) :is(.bn,.tb,.newtag){font:750 11px/1.2 system-ui!important;padding:3px 7px!important;border-radius:6px!important;min-height:0!important;letter-spacing:0!important;text-transform:none!important}html body #list#list#list .card .newtag{display:inline-flex!important;align-items:center!important;background:#1d3a4a!important;color:#8fd8ff!important;-webkit-text-fill-color:#8fd8ff!important;border:0!important;margin:0!important;order:9}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .newtag.newtag,html[data-ts-theme=light] body #list#list#list .card .newtag{background:#dcf1fb!important;color:#0b5c80!important;-webkit-text-fill-color:#0b5c80!important}html body #list#list#list .card .tbar{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:5px!important}";
      sty2.textContent+="html body #list#list#list .card:not(.cmp) .isyrow,html body #list#list#list .card.cmp .cmr,html body #list#list#list .card .cmr>.gw{position:static!important}html body #list#list#list>.card,html body #list#list#list .card{margin:0 0 16px!important;border:1.5px solid #3a4a52!important}html[data-ts-theme=light] body #list#list#list>.card,html[data-ts-theme=light] body #list#list#list .card{border-color:#c9d8d2!important}";
      sty2.textContent+="html body #list#list#list .card .isy,html body #list#list#list .card .isy:focus{outline:0!important;border:0!important;box-shadow:none!important;background:none!important}html body #list#list#list .card .isy:focus-visible{outline:2px solid #4fbf95!important;outline-offset:2px!important;border-radius:6px!important}";
      sty2.textContent+="html body #list#list#list .card:not(.cmp) .sla.over{background:#3a1f1f!important;border-color:#7a3a3a!important}html body #list#list#list .card:not(.cmp) .sla.over .slar :is(small,b){color:#ff8a80!important;-webkit-text-fill-color:#ff8a80!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .sla.over{background:#fdecea!important;border-color:#f3c1bb!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .sla.over .slar :is(small,b){color:#b3261e!important;-webkit-text-fill-color:#b3261e!important}";
      sty2.textContent+="html body #list#list#list .card:not(.cmp) .isyrow{min-height:30px!important;align-items:flex-start!important;margin:0!important}html body #list#list#list .card:not(.cmp) .isyrow>.isy{font:750 14px/18.2px system-ui!important;min-height:30px!important}html body #list#list#list .card:not(.cmp) .tbar{margin:7px 0 0!important;padding:0!important}";
      sty2.textContent+="html body #list#list#list .card:not(.cmp) .map-section{display:block!important;margin:0 0 10px!important;padding:10px!important;border-radius:14px!important;border:1px solid #33424a!important;background:#263238!important}html body #list#list#list .card:not(.cmp) .map-address{display:flex!important;align-items:flex-start!important;gap:8px!important;margin:0 0 10px!important;padding:2px 2px 0!important;font:650 14px/1.45 system-ui!important;color:#eef6fa!important;-webkit-text-fill-color:#eef6fa!important}html body #list#list#list .card:not(.cmp) .map-address::before{content:'📍';flex:none;font-size:15px;line-height:1.35}html body #list#list#list .card:not(.cmp) .map-address>:is(svg,i,.ic){display:none!important}html body #list#list#list .card:not(.cmp) .map-section .arow{margin:0!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .map-section{background:#f3f7f5!important;border-color:#dfe9e5!important}html[data-ts-theme=light] body #list#list#list .card:not(.cmp) .map-address{color:#17332b!important;-webkit-text-fill-color:#17332b!important}";
      sty2.textContent+="html body #list#list#list .card .sla.soon.soon.soon{background:#3a2e17!important;border-color:#7a5a24!important}html body #list#list#list .card .sla.soon.soon.soon :is(.slar,.slar *,small,b){background-color:transparent!important;color:#ffc766!important;-webkit-text-fill-color:#ffc766!important}html body #list#list#list .card .sla.soon.soon.soon .slar{background:#4a3818!important}html[data-ts-theme=light] body #list#list#list .card .sla.soon.soon.soon{background:#fff3dc!important;border-color:#f1c27a!important}html[data-ts-theme=light] body #list#list#list .card .sla.soon.soon.soon .slar{background:#ffe3b0!important}html[data-ts-theme=light] body #list#list#list .card .sla.soon.soon.soon :is(.slar,.slar *,small,b){color:#8a4b00!important;-webkit-text-fill-color:#8a4b00!important}";
sty2.textContent+="html body #list#list#list .card :is(.btn.yc,a.go[href*=yandex]){background:#433720!important;border:1px solid #78632b!important;color:#ffdf79!important;-webkit-text-fill-color:#ffdf79!important}html body #list#list#list .card :is(.btn.yc,a.go[href*=yandex]) svg{width:22px!important;height:22px!important}html body #list#list#list .card :is(.btn.yc,a.go[href*=yandex]) svg circle{fill:#fc3f1d!important}html body #list#list#list .card :is(.btn.yc,a.go[href*=yandex]) svg path{fill:#fff!important}html[data-ts-theme=light] body #list#list#list .card :is(.btn.yc,a.go[href*=yandex]){background:#fff1c2!important;border-color:#e2c25e!important;color:#6a4a00!important;-webkit-text-fill-color:#6a4a00!important}html body #list#list#list .card.cmp .cmr>.gw:has(.lastbtn){grid-column:1/-1!important;grid-row:auto!important;display:block!important;margin:8px 0 0!important;padding:0!important}html body #list#list#list .card.cmp .cmr>.gw:has(.lastbtn)>.lastbtn{position:static!important;transform:none!important;width:100%!important;flex-direction:row!important;gap:8px!important;min-height:40px!important;padding:6px 14px!important}";
sty2.textContent+="html body #list#list#list .card.cmp .cmr>.cmm{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;gap:6px 8px!important;align-items:center!important}html body #list#list#list .card.cmp .cmm>.cpl{grid-column:1/-1!important;grid-row:1!important}html body #list#list#list .card.cmp .cmm>.tk-open-date{grid-column:1!important;grid-row:2!important;justify-self:start!important;text-align:left!important;font:650 12px/1.3 system-ui!important}html body #list#list#list .card.cmp .cmm>:is(.sla,.tk-nosla){grid-column:2!important;grid-row:2!important;justify-self:end!important;align-self:center!important;position:static!important;width:auto!important;margin:-4px -70px -4px 0!important;border-radius:999px!important}html body #list#list#list .card.cmp .cmm .sla .slar{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:6px!important;width:auto!important;min-width:0!important;padding:4px 11px!important;border-radius:999px!important;white-space:nowrap!important}html body #list#list#list .card.cmp .cmm .sla .slar b{font:800 13px/1.25 system-ui!important;order:2!important}html body #list#list#list .card.cmp .cmm .sla .slar small{display:block!important;order:1!important;margin:0!important;font:600 12px/1.25 system-ui!important;letter-spacing:0!important;opacity:.9!important;color:inherit!important;-webkit-text-fill-color:inherit!important}html body #list#list#list .card.cmp .tk-od1{color:#ffc766!important;-webkit-text-fill-color:#ffc766!important}html body #list#list#list .card.cmp .tk-od2{color:#ff8a80!important;-webkit-text-fill-color:#ff8a80!important}html[data-ts-theme=light] body #list#list#list .card.cmp .tk-od1{color:#8a4b00!important;-webkit-text-fill-color:#8a4b00!important}html[data-ts-theme=light] body #list#list#list .card.cmp .tk-od2{color:#b3261e!important;-webkit-text-fill-color:#b3261e!important}html body #list#list#list .card.cmp .cmr>.gw>.gobtn.plus.tk-devam{top:12px!important;right:9px!important;width:52px!important;height:50px!important;min-height:50px!important;flex-direction:column!important;gap:3px!important;background:#0f7a55!important;border:1.5px solid #8ff0c8!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:750 11.5px/1 system-ui!important}html body #list#list#list .card.cmp .cmr>.gw>.gobtn.plus.tk-devam svg{width:22px;height:22px;display:block}html body #list#list#list .card.cmp .cmr>.gw>.gobtn.plus.tk-devam span{color:#fff!important;-webkit-text-fill-color:#fff!important;font:inherit!important;background:none!important}html body #list#list#list .card.cmp .cmm .sla.tk-sabah .slar :is(b,small){color:#ffd866!important;-webkit-text-fill-color:#ffd866!important}html[data-ts-theme=light] body #list#list#list .card.cmp .cmm .sla.tk-sabah .slar :is(b,small){color:#8a4b00!important;-webkit-text-fill-color:#8a4b00!important}html body #list#list#list .card.cmp .cmm>.tk-nosla{color:#a9bcc6!important;-webkit-text-fill-color:#a9bcc6!important;font:650 12px/1.3 system-ui!important}html[data-ts-theme=light] body #list#list#list .card.cmp .cmm>.tk-nosla{color:#4d6a61!important;-webkit-text-fill-color:#4d6a61!important}@media(max-width:400px){html body #list#list#list .card.cmp .cmm .sla .slar{padding-inline:9px!important;gap:5px!important}}";
doc.head.appendChild(sty2);
try{tsIpButtons(doc);}catch(e){}
try{const z=doc.createElement('style');z.textContent='html,body{touch-action:manipulation}'+
  'html body #list#list#list#list .card:not(.cmp) .job-refs{grid-template-columns:1.15fr 1fr 1fr!important;gap:6px!important;margin:8px 12px 6px!important}'+
  'html body #list#list#list#list .card:not(.cmp) .job-refs>*{padding:5px 8px!important;gap:1px!important;border-radius:10px!important;overflow:hidden!important}'+
  'html body #list#list#list#list .card:not(.cmp) .job-refs :is(b,.bno>:not(small)),html body #list#list#list#list .card:not(.cmp) .job-refs .bno{font-size:13.5px!important;white-space:nowrap!important;overflow-wrap:normal!important;word-break:keep-all!important;text-overflow:ellipsis!important;overflow:hidden!important;max-width:100%!important}'+
  'html body #list#list#list#list .card:not(.cmp) .job-refs small{font-size:9.5px!important;white-space:nowrap!important}'+
  // Tüm bankaların terminal sayfası: Google/Yandex düğmeleriyle aynı dil (açık yüzey, ince çerçeve, 44px).
  'html body #list#list#list#list .bkrow{margin:8px 0!important}'+
  'html body #list#list#list#list .bkrow .gobtn[data-act=banks]{display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;width:100%!important;min-height:44px!important;padding:8px 14px!important;border-radius:12px!important;border:1px solid #3b4b52!important;background:#26333a!important;color:#e6f1ec!important;-webkit-text-fill-color:#e6f1ec!important;font:600 15px/1.2 system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;box-shadow:none!important;text-shadow:none!important}'+
  'html body #list#list#list#list .bkrow .gobtn[data-act=banks] .bkic{width:20px;height:20px;flex:none;color:#8fd8b8}'+
  'html body #list#list#list#list .bkrow .gobtn[data-act=banks] span{color:inherit!important;-webkit-text-fill-color:inherit!important;font:inherit!important}'+
  'html body #list#list#list#list .bkrow .gobtn[data-act=banks]:active{transform:scale(.98)}'+
  'html[data-ts-theme=light] body #list#list#list#list .bkrow .gobtn[data-act=banks]{background:#eef5f2!important;border-color:#c6dbd2!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important}'+
  'html[data-ts-theme=light] body #list#list#list#list .bkrow .gobtn[data-act=banks] .bkic{color:#2f7d61}';doc.head.appendChild(z);}catch(e){}
      {const tsSync=()=>{const t=document.documentElement.dataset.tsTheme||'light';doc.documentElement.dataset.tsTheme=t;};tsSync();new MutationObserver(tsSync).observe(document.documentElement,{attributes:true,attributeFilter:['data-ts-theme']});}
      ta.value = tsv;
      doc.getElementById('btnPaste').click();
      box.tkUpdate=function(next){
        const data=tsvOf(next);
        if(!f.contentWindow?.tkReplaceJobs?.(data))return false;
        box.__tsv=data;if(session)session.header=next.header;
        bYe.disabled=false;yeTxt('Yenile');return true;
      };
      function readyList(){
        if(rowsShown||!box.isConnected||panel!==box||signedOut())return;
        const manager=window.Sys?.WebForms?.PageRequestManager?.getInstance?.();
        if(!canShowJobs(doc,f,box,qi,manager)){
          requestAnimationFrame(readyList);
          return;
        }
        rowsShown=true;dismissEntry();releaseStage();
      }
      readyList();
      if (qi.value) { var q = doc.getElementById('q'); if (q) { q.value = qi.value; q.dispatchEvent(new Event('input', { bubbles: true })); } }
      if (SAVEDY > 0) { [150, 500].forEach(function (t) { setTimeout(function () { try { f.contentWindow.scrollTo(0, SAVEDY); } catch (e) {} }, t); }); }
      var t = setInterval(function () {
        if (!document.body.contains(box)) { clearInterval(t); return; }
        var c = f.contentDocument && f.contentDocument.getElementById('cmpT');
        if (c) paintSw(c.classList.contains('on'));
      }, 500);
    };
    window.__tdkOpen = function (no) {
      try { SAVEDY = f.contentWindow.scrollY || 0; } catch (e) {}
      if (session && !session.active) return;
      if (!session) { box.remove(); meta.remove(); boxMeta = null; }
      openCardJob(no);
    };
    window.__tdkBanks = function (no) {
      try { SAVEDY = f.contentWindow.scrollY || 0; } catch (e) {}
      if (session && !session.active) return;
      if (!session) { box.remove(); meta.remove(); boxMeta = null; }
      var hit = null, list = document.querySelectorAll('a,img,input,[onclick]');
      for (var i = 0; i < list.length && !hit; i++) {
        var el = list[i], s = (el.getAttribute('href') || '') + ' ' + (el.getAttribute('onclick') || '');
        if (s.indexOf(no) >= 0 && /popupisemridetayposbankalar/i.test(s)) hit = el;
      }
      if (hit) { hit.click(); return; }
      if (typeof window.ShowPopupByReturnValue === 'function') { window.ShowPopupByReturnValue(no, 'Y', 'popupisemridetayposbankalar.aspx'); return; }
      alert('Terminal butonu bulunamadı: ' + no);
    };
    f.srcdoc = APP.replace('<head>',()=>'<head><script>('+installPortalTheme.toString()+')();<\/script>');
    box.appendChild(bar);
    box.appendChild(sr);
    box.appendChild(f);
    if (session) session.mount(box, d); else document.body.appendChild(box);
    session?.eirsBar?.();
  }

  // Otomatik açılış: liste hazırsa ve elle kapatılmadıysa paneli sessizce aç
  window.__tdkOpenAuto = function () {
    if(session){if(session.active)session.checkList?.();return;}
    if (document.getElementById('tdk-box') || window.__tdkUserClosed) return;
    var d = extract();
    if (!d || !d.rows.length) return;
    open_();
  };

  if (session) {
    // Yerel seçimin değişmesi tek başına sunucunun yeni listeyi döndürdüğünü kanıtlamaz.
    const planKey='tdk_first_planning_refresh_v557';
    let assignmentFloor=0;
    try{const hint=JSON.parse(sessionStorage.getItem('ts-job-hint'));if(hint&&Date.now()-hint.at<30000)assignmentFloor=hint.count;}catch{}
    let waiting=null,stable=null,failed=false,lastError='',valid=false,started=Date.now(),tries=0;
    try{const prev=JSON.parse(sessionStorage.getItem(planKey)||'null');if(prev&&started-prev.last<30000)tries=Number(prev.attempts)||0;}catch{}
    // Ekrana verilen metinle aynı olmalı (Ortak POS sütunu dahil); yoksa liste her kontrolde yeniden çizilir ve titrer.
    const record=d=>{if(!d||!d.rows.length)return '';const op=d.ortak&&d.ortak.some(Boolean);return [d.head.join('\t')+(op?'\tOrtak POS':'')].concat(d.rows.map((r,i)=>r.join('\t')+(op?'\t'+(d.ortak[i]?'Evet':''):''))).join('\n');};
    const manager=()=>window.Sys?.WebForms?.PageRequestManager?.getInstance?.();
    const allLabel=v=>/^(tum kayitlar|tum isler)$/.test(nf(v));
    const retryWait=[2500,3000,3500,4000];
    let receivedAll=false, requestedPageSize=false, recovering=false, switched=false, way='';
    try{way=JSON.parse(sessionStorage.getItem(planKey)||'null')?.way||'';}catch{}
    function settle(){waiting?.off?.();waiting=null;}
    function watchLeave(w){
      // Sayfa değişmeye başladıysa yeniden basmak SAP sorgusunu iptal edip baştan başlatır.
      const leave=()=>{w.nav=true;};
      window.addEventListener('beforeunload',leave);w.off=()=>window.removeEventListener('beforeunload',leave);
    }
    function progress(){
      if(done){done=false;level=-1;}
      releaseStage();entryStep('İşler listeleniyor',72);
    }
    function totalFor(d){
      const grid=d?.table?.closest('.RadGrid')||d?.header?.closest('.RadGrid');
      for(const node of grid?.querySelectorAll('.rgInfoPart,.rgPager .rgInfoPart')||[]){
        const pager=nf(node.textContent);
        const m=pager.match(/(?:toplam|total(?: of)?|\bof)\s*[:(]?\s*([\d.]+)/)||pager.match(/([\d.]+)\s*(?:kayit|oge|items?)/);
        if(m)return Number(m[1].replace(/\./g,''));
      }
      // Sitenin "İş Emirleri(24)" başlığı tablonun dışında, aynı formdadır.
      const scope=grid?.closest('form')||grid?.parentElement||document;
      for(const el of scope.querySelectorAll('h1,h2,h3,h4,h5,legend,.panel-title,.portlet-title,span,b,strong,label')){
        if(el.closest('#tdk-box,#ts-entry,script,style')||el.childElementCount>2||!el.getClientRects().length)continue;
        const match=nf(el.textContent).match(/^(?:pos\s+)?(?:is emirleri|tum isler|tum kayitlar)(?:\s*[-·]\s*pos)?\s*[:(]\s*([\d.]+)\s*\)?$/);
        if(match)return Number(match[1].replace(/\./g,''));
      }
      return null;
    }
    function clearAttempts(){
      tries=0;switched=false;way='';try{sessionStorage.removeItem(planKey);}catch{}
    }
    function failure(message,canRetry=false){
      failed=true;settle();stable=null;valid=false;lastError=message;
      const retry=(automatic=false)=>{
        if(!session.active||signedOut())return;
        if(automatic)tries=retryWait.length-1;
        else {clearAttempts();assignmentFloor=0;}
        failed=false;started=Date.now();lastError='';receivedAll=false;requestedPageSize=false;progress();
        const choice=selectAllPlanning(null,false,true);
        if(choice)requestAll(choice,extract(),automatic);else location.assign(location.href.split('#')[0]);
      };
      // Geçici doğrulama hatasında uyarıyı göstermeden önce tek bir ek sorgu.
      try{
        const k='ts-list-autoretry',t=Number(sessionStorage.getItem(k));
        if(canRetry&&!session.userPlan&&Date.now()-t>60000){
          sessionStorage.setItem(k,String(Date.now()));recovering=true;
          session.timeout(()=>{
            recovering=false;
            if(!failed||signedOut())return;
            if(stageBlocked()||hasEntryForm()||session.userPlan||manager()?.get_isInAsyncPostBack?.()||posDialogs().length){
              failed=false;sync();return;
            }
            retry(true);
          },180);
          return;
        }
      }catch{}
      dismissEntry();
      stage(message,'Listeyi yeniden getir',()=>retry());
    }
    function requestAll(choice,d,recovery=false){
      if(!session.active||waiting||signedOut())return;
      if(tries>=retryWait.length){failure('Tüm kayıtlar doğrulanamadı. Eksik liste gösterilmedi.',true);return;}
      const select=choice.el,original=select.selectedIndex,refresh=session.planningRefresh(select);
      const before=record(d),oldGrid=d?.table||d?.header;
      stable=null;valid=false;tries++;
      waiting={before,table:oldGrid,first:oldGrid?.tBodies?.[0]?.rows[0],at:Date.now(),busy:false};
      const mine=waiting;watchLeave(mine);
      // Sitede Yenile = Veri Al: SAP'den yaklaşık 2 sn'de çeker ve filtreyi "Planlanmış"a geri alır. Yalnız kullanıcı
      // yenilerken bir kez basılır; filtre değişimi ise 0,4 sn sürer. Filtrenin kendi olayı yoksa sırayla denenir.
      const directChange=!!(select.onchange||select.getAttribute('onchange')),last=way;
      if(original===choice.index)way='refresh';
      else if(directChange)way=last==='change'&&(switched||tries>2)?'refresh':'change';
      else way=recovery||tries%2===1?'refresh':'change';
      if(!refresh||!nativeUsable(refresh))way='change';
      try{sessionStorage.setItem(planKey,JSON.stringify({last:waiting.at,attempts:tries,way}));}catch{}
      progress();introPhase(way==='refresh'?'veri':'sap',(way==='refresh'?'SAP’den veri alınıyor':'SAP yanıtı bekleniyor')+(tries>1?' · '+tries+'. deneme':''));
      select.selectedIndex=choice.index;
      try{
        if(way==='refresh')refresh.click();
        else select.dispatchEvent(new Event('change',{bubbles:true}));
        if(original===choice.index)mine.same=true;
        if(waiting===mine)session.timeout(sync,480);
        if(!prm&&waiting)session.timeout(sync,60);
      }catch{failure('Sorgu başlatılamadı.');}
    }
    // Doğrulanmış tablo, yazısı ve planlama seçimi aynı duruyorsa her hücre yeniden ölçülmez (kaydırırken takılma yapıyordu);
    // yine de her beşinci denetim tam yapılır.
    let settled=null,settledRuns=0;
    function sameList(){
      const s=settled;
      return !!s&&++settledRuns%5!==0&&panel?.isConnected&&panel.__tsv===s.data&&s.table.isConnected&&s.select.isConnected&&
        s.select.selectedIndex===s.index&&s.table.textContent===s.text;
    }
    function sync(){
      if(!session.active||signedOut())return;
      bindManager();
      if(hasEntryForm()){
        dismissEntry();releaseStage();
        if(!session.loginStarted){session.loginStarted=true;startEntryLogin(session.abort.signal);}
        return;
      }
      if(handlePosNotice(session)){if(posDialogs().some(n=>!acknowledgedNotices.has(n)))dismissEntry();if(!valid&&assignmentHint)assignmentFloor=assignmentHint;if(valid||posDialogs().some(n=>!acknowledgedNotices.has(n)))return;}
      if(stageBlocked()){dismissEntry();releaseStage();return;}
      if(failed){if(!recovering&&!document.getElementById('ts-entry'))failure(lastError);return;}
      const now=Date.now();
      const busy=manager()?.get_isInAsyncPostBack?.()||[...document.querySelectorAll('.RadAjaxLoadingPanel,[aria-busy=true]')].some(e=>!e.closest('#tdk-box,#ts-entry')&&nativeUsable(e));
      if(busy){if(waiting)waiting.busy=true;stable=null;if(now-(waiting?.at||started)>20000&&!valid)failure('SAP yanıtı gecikti. Liste doğrulanamadı.');return;}
      if(valid&&!waiting&&sameList())return;
      const d=extract(),choice=selectAllPlanning(null,false,true),selected=choice?.el.selectedOptions[0];
      if(d)session.header=d.header;
      if(!receivedAll && tries>0 && selected?.defaultSelected && allLabel(selected.textContent) && !waiting && performance.getEntriesByType('navigation')[0]?.type==='navigate')receivedAll=true;
      const data=record(d),empty=Array.from(document.querySelectorAll('.rgNoRecords')).some(nativeUsable);
      if(waiting){
        const changed=data!==waiting.before||!!d?.table&&(d.table!==waiting.table||d.table.tBodies[0]?.rows[0]!==waiting.first);
        if(!changed&&!waiting.answered&&!(waiting.busy&&totalFor(d)===d?.rows.length)){
          const age=now-waiting.at;
          if(waiting.nav){if(age<30000)return;}
          // Hiç istek çıkmadıysa bekleme, bir kez hemen diğer yolu dene.
          else if(!waiting.busy&&!waiting.page&&!waiting.same&&!switched&&age>=450)switched=true;
          else if(age<retryWait[Math.min(retryWait.length-1,Math.max(0,tries-1))])return;
          settle();
          if(choice&&tries<retryWait.length)return requestAll(choice,d);
          return failure('Tüm kayıtlar için yeni yanıt alınamadı.',true);
        }
        // Veri Al listeyi boşaltıp filtreyi geri alır; yanıt geldiyse 8 sn'yi doldurmadan filtreye geç.
        const reset=waiting.answered&&choice&&!allLabel(selected?.textContent);
        if(!data&&!empty&&!reset&&now-waiting.at<8000)return;
        receivedAll=!!choice && allLabel(selected?.textContent) && (changed||waiting.answered||waiting.busy);
        settle();
      }
      if(choice&&!allLabel(selected?.textContent)){
        if(!session.userPlan&&selected&&nf(selected.textContent)==='planlanmis'){
          requestAll(choice,d);return;
        }
        if(!session.userPlan){if(now-started>8000)failure('Planlama filtresi doğrulanamadı.');return;}
      }
      if(!choice&&!session.userPlan){
        if(!valid&&now-started>8000)failure('Tüm kayıtlar seçeneği bulunamadı.');
        return;
      }
      if(!data&&!empty){
        if(!valid && choice && now-started>retryWait[0])requestAll(choice,d);
        else if(!valid && now-started>35000)failure('İş listesi alınamadı.');
        return;
      }
      if(valid&&data&&panel?.isConnected&&panel.__tsv===data){
        settled=choice&&d.table?{data,table:d.table,text:d.table.textContent,select:choice.el,index:choice.el.selectedIndex}:null;
        return;
      }
      settled=null;
      const grid=d?.table?.closest('.RadGrid')||d?.header?.closest('.RadGrid');
      const paged=Array.from(grid?.querySelectorAll('.rgNumPart a:not(.rgCurrentPage),.rgPageNext:not(:disabled):not(.aspNetDisabled):not([aria-disabled=true])')||[]).some(nativeUsable);
      const total=totalFor(d)??(!paged && receivedAll && assignmentFloor>0?assignmentFloor:null);
      // Filtrenin etiketi ve değişmeden duran birkaç satır, tam liste kanıtı değildir.
      const rowCount=d?.rows.length||0;
      const serverSelected=selected?.defaultSelected && allLabel(selected.textContent) && !waiting && !tries;
      const confirmedUnpaged=(receivedAll || serverSelected) && !paged && rowCount>0;
      const missingTotal=!session.userPlan && total==null && !confirmedUnpaged && !(empty && rowCount===0);
      if(!session.userPlan && !valid && paged && total>rowCount && !requestedPageSize){
        // Yalnız bu POS tablosunun kendi sayfalayıcısındaki yerleşik sayfa boyutunu değiştir.
        const sizes=grid.querySelectorAll('.rgPager select:not(:disabled),.rgWrap select:not(:disabled)');
        if(sizes.length===1){
          const size=sizes[0];
          const options=[...size.options].filter(o=>!o.disabled && (/^(tümü|tumu|all)$/i.test(o.text.trim()) || /^\d+$/.test(o.text.trim())&&Number(o.text)>=total));
          const opt=options.find(o=>o.selected)||options[0];
          if(opt&&!opt.selected){
            requestedPageSize=true;stable=null;size.selectedIndex=opt.index;
            waiting={before:data,table:d?.table,first:d?.table?.tBodies[0]?.rows[0],at:now,busy:false,page:true};
            watchLeave(waiting);progress();introPhase('sap','Tüm sayfalar isteniyor');size.dispatchEvent(new Event('change',{bubbles:true}));return;
          }
        }
      }
      if(missingTotal||(total!=null&&total!==rowCount)||(total==null&&!valid&&assignmentFloor>rowCount)){
        if(!stable||stable.data!==data||stable.total!==total)stable={data,total,at:now};
        if(!valid)introPhase(intro?.phase==='veri'?'veri':'sap',total!=null?rowCount+'/'+total+' iş geldi, kalanı bekleniyor':rowCount+' iş geldi, toplam bekleniyor');
        if(now-stable.at>retryWait[Math.min(tries,retryWait.length-1)]){
          if(choice&&tries<retryWait.length)requestAll(choice,d);else failure('SAP kayıt sayısıyla gelen satır sayısı uyuşmuyor.',true);
        }
        return;
      }
      // Sayı tutuyorsa ve yanıt geldiyse ikinci bir bekleme gerekmez.
      const exact=!valid&&rowCount>0&&total===rowCount&&(receivedAll||serverSelected);
      if(!exact){
        if(!stable||stable.data!==data||stable.total!==total){
          stable={data,total,at:now};session.timeout(sync,140);return;
        }
        if(now-stable.at<100)return;
      }
      if(!valid)introPhase('check',rowCount+' iş geldi, kartlar hazırlanıyor');
      if(!valid){openingObserver.disconnect();clearAttempts();assignmentFloor=0;try{sessionStorage.removeItem('ts-job-hint');}catch{}}
      valid=true;session.firstPlanning=false;
      if(!data){
        dismissEntry();stage('Gösterilecek iş emri yok.','Yenile',()=>{valid=false;started=Date.now();if(choice)requestAll(choice,d);else sync();});return;
      }
      if(!window.__tdkUserClosed&&(!panel?.isConnected||panel.__tsv!==data)){
        const live=panel?.isConnected&&panel.tkUpdate;
        open_({replacement:d});
        if(live&&panel?.__tsv===data&&panel.tkUpdate===live)releaseStage();
      }
    }
    session.retryList=function(){
      if(waiting||manager()?.get_isInAsyncPostBack?.())return;
      const choice=selectAllPlanning(null,false,true);
      if(!choice)return failure('Planlama filtresi bulunamadı.');
      session.userPlan=false;failed=false;started=Date.now();clearAttempts();requestAll(choice,extract());
    };
    session.checkList=sync;
    // Bazı açılışlarda WebForms DOMContentLoaded sonrasında kuruluyor.
    let prm=null,queued=false;
    function checkSoon(){
      if(queued)return;
      queued=true;session.timeout(()=>{queued=false;sync();},0);
    }
    function end(_,args){
      if(!session.active||signedOut())return;
      if(waiting&&args?.get_error?.()){failure('SAP sorgusunda hata oluştu.');return;}
      if(waiting)waiting.answered=true;
      checkSoon();
    }
    function bindManager(){
      const current=manager();
      if(!current?.add_endRequest||current===prm)return;
      prm?.remove_endRequest?.(end);prm=current;prm.add_endRequest(end);
    }
    // WebForms olayı gelmezse yeni tabloyu 700 ms'lik taramayı beklemeden doğrula.
    const openingObserver=new MutationObserver(records=>{
      if(valid||failed||queued)return;
      if(records.some(r=>r.target.closest?.('.RadGrid,table')||Array.from(r.addedNodes).some(n=>
        n.nodeType===1&&(n.matches('table,.RadGrid,.rgNoRecords')||n.querySelector('table,.RadGrid,.rgNoRecords')))))checkSoon();
    });
    openingObserver.observe(document.body,{childList:true,subtree:true});
    window.addEventListener('load',checkSoon,{once:true,signal:session.abort.signal});
    session.abort.signal.addEventListener('abort',()=>{openingObserver.disconnect();prm?.remove_endRequest?.(end);},{once:true});
    document.addEventListener('change',e=>{if(e.isTrusted&&e.target===selectAllPlanning(null,false,true)?.el)session.userPlan=true;},{signal:session.abort.signal,capture:true});
    session.interval(sync,700);
    // Açılışta (ör. uyarı kapanınca) 700 ms'lik taramayı bekleme.
    session.interval(()=>{if(!valid&&!failed)sync();},200);
    scanWaybillNotice();
    sync();







































    return;
  }
  function addButton() {
    if (document.getElementById(BTN_ID)) return;
    var b = document.createElement('button');
    b.id = BTN_ID;
    b.type = 'button';
    b.title = 'TEKNOSER v5.59';
    b.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483647;display:inline-flex;align-items:center;gap:9px;border:0;border-radius:999px;padding:8px 14px 8px 18px;background:linear-gradient(#2c3036,#181b1f);font:800 14px system-ui,sans-serif;letter-spacing:.5px;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:box-shadow .2s';
    var l1 = document.createElement('span'); l1.textContent = 'TEKNOSER';
    var l2 = document.createElement('span'); l2.style.cssText = 'font-size:12px;font-weight:900;letter-spacing:1px';
    var dot = document.createElement('i'); dot.style.cssText = 'width:16px;height:16px;border-radius:50%;display:inline-block;transition:background .2s,box-shadow .2s';
    b.appendChild(l1); b.appendChild(l2); b.appendChild(dot);
    b.__paint = function () {
      var on = !!document.getElementById('tdk-box');
      if (b.__on === on) return; b.__on = on;
      l1.style.color='#eaf5f3';
      l2.textContent = on ? 'ON' : 'OFF';
      l2.style.color=on?'#9ce9c7':'#c6ced7';
      dot.style.cssText='display:inline-block;width:11px;height:11px;border-radius:50%;background:'+(on?'#90dfbc':'#94a3af');
      b.style.cssText+=';background:#1c2b30;border:1px solid '+(on?'#48665f':'#44515d')+';box-shadow:0 3px 12px #0003;min-height:42px;padding:0 16px;gap:8px;font:750 13px system-ui';
      b.setAttribute('aria-checked',String(on));
    };
    b.__paint();
    b.addEventListener('click', open_);
    document.body.appendChild(b);
  }
  setInterval(function () { var b = document.getElementById(BTN_ID); if (b && b.__paint) b.__paint(); }, 400);

  // Liste geç yüklenebilir veya yenilenebilir: sürekli yokla.
  setInterval(function () {
    if (!document.getElementById(BTN_ID) && extract()) addButton();
  }, 2000);
})();

/* Bölüm 2 */

(function () {
  'use strict';
  if (session) return;

  var MENU_TEXT = 'POS Üzerimdeki İşler';
  var DIRECT_URL = '/TEKNODESK/SAPCONTENT/Forms/SapIsEmriDownloadAndList.aspx?operationtype=POS';

  var ALL_TEXT = 'Tüm Kayıtlar';
  var OUR_IDS = ['tdk-kart-btn', 'tdk-aktar-btn', 'tdk-aktar-toast'];

  function fold(s) {
    return String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  }
  function ss(k, v) {
    try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {}
    return null;
  }

  /* 1) TeknoBot yuvarlağını gizle                                       */
  var st = document.createElement('style');
  st.textContent = '[id*="teknobot" i],[class*="teknobot" i],[id*="chatbot" i],[class*="chatbot" i]{display:none!important}[data-tdk="1"]>:not(iframe):not(.tdk-keep){display:none!important}';
  document.head.appendChild(st);

  function hideBot() {
    var w = window.innerWidth, h = window.innerHeight;
    [].forEach.call(document.body.children, function (el) {
      if (!el.getBoundingClientRect || OUR_IDS.indexOf(el.id) >= 0 || el.dataset.tdk) return;
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || (cs.position !== 'fixed' && cs.position !== 'absolute')) return;
      var r = el.getBoundingClientRect();
      if (r.width < 40 || r.width > 280 || r.height < 40 || r.height > 340) return;
      if (r.right < w - 340 || r.bottom < h - 380) return;
      var looksBot = el.querySelector('img,iframe,svg') || /bot|chat|asist/i.test(el.id + ' ' + el.className);
      if (looksBot) el.style.setProperty('display', 'none', 'important');
    });
  }

  /* 2) Eski menü yardımcıları + "Tüm Kayıtlar" seçimi                            */
  function findMenuItem(text) {
    var want = fold(text || MENU_TEXT), best = null;
    var els = document.querySelectorAll('a,li,span,div,td,p');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (fold(el.textContent) !== want) continue;
      // en içteki eşleşmeyi tercih et
      if (!best || best.contains(el)) best = el;
    }
    if (!best) return null;
    return best.closest('a,[onclick]') || best;
  }

  function planlamaSelect() {
    var sels = [].filter.call(document.querySelectorAll('select'), function (s) {
      return [].some.call(s.options, function (o) { return fold(o.text) === fold(ALL_TEXT); });
    });
    if (!sels.length) return null;
    for (var i = 0; i < sels.length; i++) {
      var scope = sels[i].closest('td,th,div,span') || sels[i].parentElement;
      var txt = fold((sels[i].previousSibling && sels[i].previousSibling.textContent || '') + ' ' + (scope ? scope.textContent : ''));
      if (txt.indexOf('planlama') >= 0) return sels[i];
    }
    return sels[0];
  }

  function isAll(sel) {
    var o = sel.options[sel.selectedIndex];
    return !!o && fold(o.text) === fold(ALL_TEXT);
  }

  function allowAttempt() {
    var now = Date.now(), d;
    try { d = JSON.parse(ss('tdkPl') || '{}'); } catch (e) { d = {}; }
    if (!d.t || now - d.t > 60000) d = { t: now, n: 0 };
    if (d.n >= 3) return false;
    d.n++;
    ss('tdkPl', JSON.stringify(d));
    return true;
  }

  function setAll(sel) {
    for (var i = 0; i < sel.options.length; i++) {
      if (fold(sel.options[i].text) === fold(ALL_TEXT)) {
        sel.selectedIndex = i;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
    }
  }

  /* 3) Kart görünümünü sayfanın içine yerleştir                         */
  var hidden = [], bgs = [];

  function findGrid() {
    var tabs = [].slice.call(document.querySelectorAll('table')), hdr = null, hrow = null;
    for (var a = 0; a < tabs.length && !hdr; a++) {
      if (tabs[a].closest('[data-tdk]')) continue;
      var rs = tabs[a].rows;
      for (var i = 0; i < Math.min(rs.length, 8); i++) {
        var cs = [].map.call(rs[i].cells, function (c) { return fold(c.textContent); });
        if (cs.length >= 5 && cs.indexOf('adres') >= 0) { hdr = tabs[a]; hrow = rs[i]; break; }
      }
    }
    if (!hdr) return null;
    var n = hrow.cells.length, data = null, best = 0;
    tabs.forEach(function (t) {
      var c = 0;
      for (var i = 0; i < t.rows.length; i++) if (t.rows[i] !== hrow && t.rows[i].cells.length === n) c++;
      if (c > best) { best = c; data = t; }
    });
    var anchor = hdr.closest('.ui-jqgrid,[id^="gbox_"]') || hdr;
    return { anchor: anchor, tables: [hdr, data].filter(Boolean) };
  }

  function embed(box) {
    var g = findGrid();
    if (!g) return;
    [].forEach.call(document.querySelectorAll('[data-tdk="1"]'), function (b) { if (b !== box) b.remove(); });
    box.dataset.tdk = '1';
    box.style.cssText = 'position:relative;z-index:1;width:100%;display:flex;flex-direction:column;background:#101215;border-radius:0;overflow:hidden;margin:0;height:600px';
    g.anchor.parentNode.insertBefore(box, g.anchor);
    hidden = [];
    [g.anchor].concat(g.tables).forEach(function (el) {
      if (el.contains(box) || hidden.some(function (h) { return h.el === el; })) return;
      hidden.push({ el: el, d: el.style.display });
      el.style.setProperty('display', 'none', 'important');
    });

    // Üst başlık (logo, yazılar): "İş Emirleri(" satırının üstündeki her şeyi gizle
    try {
      var fe = null, tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      while (tw.nextNode()) {
        var tn = tw.currentNode, pe = tn.parentElement;
        if (pe && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(pe.tagName) && /İş\s*Emirleri\s*\(/.test(tn.nodeValue) && !box.contains(tn) && pe.getClientRects().length) { fe = pe; break; }
      }
      if (fe) {
        for (var cur = fe; cur && cur !== document.body; cur = cur.parentElement) {
          for (var sib = cur.previousElementSibling; sib; sib = sib.previousElementSibling) {
            if (sib.contains(box) || sib.dataset.tdk || /^(SCRIPT|STYLE|LINK|META|NOSCRIPT)$/.test(sib.tagName) || OUR_IDS.indexOf(sib.id) >= 0 || sib.querySelector('#tdk-kart-btn')) continue;
            hidden.push({ el: sib, d: sib.style.display });
            sib.style.setProperty('display', 'none', 'important');
          }
        }
        // v5.21: "İş Emirleri(25)", yenile/excel/takvim ikonları, Planlama/Türü seçicileri = eski site başlığı: komple gizle (DOM'da kalır, script kullanır)
        var hd = fe;
        while (hd.parentElement && !hd.parentElement.contains(box)) hd = hd.parentElement;
        if (hd && hd !== document.body && !hd.contains(box) && !hidden.some(function (h) { return h.el === hd; })) {
          hidden.push({ el: hd, d: hd.style.display });
          hd.style.setProperty('display', 'none', 'important');
          window.__tdkHdr = hd;
        }
        window.scrollTo(0, 0);
      }
    } catch (e) {}
    // v5.21: panelin arkasındaki beyazlıkları kapat (html/body ve tüm atalar koyu)
    try {
      bgs = [];
      for (var an = box.parentElement; an; an = an.parentElement) {
        bgs.push({ el: an, c: an.style.getPropertyValue('background-color'), cp: an.style.getPropertyPriority('background-color'), i: an.style.getPropertyValue('background-image'), ip: an.style.getPropertyPriority('background-image') });
        an.style.setProperty('background-color', '#101215', 'important');
        an.style.setProperty('background-image', 'none', 'important');
      }
    } catch (e) {}

    function fit() {
      var top = box.getBoundingClientRect().top + window.scrollY;
      box.style.height = Math.max(380, window.innerHeight - top - 10) + 'px';
    }
    fit();
    setTimeout(fit, 300);
    setTimeout(fit, 1200);
    window.addEventListener('resize', fit);

    // "İşe gir" / "Terminal" butonları: kart görünümü kapanmadan sitenin kendi butonunu tıklat
    function press(no, re, fn, args) {
      var hit = null, list = document.querySelectorAll('a,img,input,[onclick]');
      for (var i = 0; i < list.length && !hit; i++) {
        var el = list[i];
        if (box.contains(el)) continue;
        var s = (el.getAttribute('href') || '') + ' ' + (el.getAttribute('onclick') || '');
        if (s.indexOf(no) >= 0 && re.test(s)) hit = el;
      }
      if (hit) { hit.click(); return; }
      if (typeof window[fn] === 'function') { window[fn].apply(window, args); return; }
      alert('Butonu bulunamadı: ' + no);
    }
    window.__tdkOpen = function (no) {
      openCardJob(no);
    };
    window.__tdkBanks = function (no) {
      press(no, /popupisemridetayposbankalar/i, 'ShowPopupByReturnValue', [no, 'Y', 'popupisemridetayposbankalar.aspx']);
    };
  }

  function restore() {
    if (document.querySelector('[data-tdk="1"]')) return;
    hidden.forEach(function (h) {
      h.el.style.removeProperty('display');
      if (h.d) h.el.style.display = h.d;
    });
    hidden = [];
    bgs.forEach(function (b) {
      if (b.c) b.el.style.setProperty('background-color', b.c, b.cp); else b.el.style.removeProperty('background-color');
      if (b.i) b.el.style.setProperty('background-image', b.i, b.ip); else b.el.style.removeProperty('background-image');
    });
    bgs = [];
  }

  new MutationObserver(function (list) {
    list.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType !== 1 || n.dataset.tdk) return;
        if (n.tagName === 'DIV' && /inset:\s*0/.test(n.getAttribute('style') || '') && n.querySelector(':scope > iframe')) embed(n);
      });
      if (m.removedNodes.length) restore();
    });
  }).observe(document.body, { childList: true, subtree: true });

  /* Ana döngü                                                           */
  /* Otomatik giriş (login.aspx) */
  /* Giriş sonrası: Çağrı Yönetimi > POS > POS Üzerimdeki İşler */
  var navN = 0, navLast = 0, navDirect = false;
  function recentlyEntered() {
    var t = +ss('tdkEntered') || 0;
    return t && Date.now() - t < 20000;
  }
  function goMenu() {
    if (recentlyEntered()) return;
    var now = Date.now();
    if (now - navLast < 1200) return;
    navLast = now; navN++;
    var m = findMenuItem(MENU_TEXT);
    if (m) { ss('tdkEntered', String(now)); ss('tdkFresh', ''); m.click(); return; }
    if (navN > 20) {
      if (!navDirect) { navDirect = true; ss('tdkEntered', String(now)); location.href = DIRECT_URL; }
      return;
    }
    var step = navN % 4, x = null;
    if (step === 1) x = findMenuItem('Çağrı Yönetimi');
    else if (step === 2) x = findMenuItem('POS');
    if (x) x.click();
  }

  var opened = false, entered = false;

  // Otomatik menü gezintisi sadece: (1) oturuma yeni girince, (2) ana ekranda, sayfa açıldıktan sonraki ilk 15 sn.
  // Başka sayfalarda (Cihaz & Stok, E-İrsaliye vb.) hiç müdahale etmez.
  var pageStart = Date.now();
  function autoNavAllowed() {
    if (signedOut() || homePage || fromLoginSubmission) return false;
    // 1) Yeni girişten sonra (en fazla 40 sn, menüye tıklanınca biter)
    var f = +ss('tdkFresh') || 0;
    if (f && Date.now() - f < 40000 && !/\/popup\//i.test(location.pathname)) return true;
    // 2) Sadece adresi gerçekten ana ekran olan sayfalar (iş emri detayı, formlar vb. asla)
    return /(\/$|\/(default|index|home|main|anasayfa|dashboard)[^\/]*$)/i.test(location.pathname) && Date.now() - pageStart < 15000;
  }


  setInterval(function () {
    hideBot();
    if (/login\.aspx/i.test(location.pathname)) { ss('tdkEntered', ''); ss('tdkFresh', String(Date.now())); return; }

    var sel = planlamaSelect();
    if (sel) {
      ss('tdkFresh', '');
      if (!isAll(sel)) {
        if (allowAttempt()) setAll(sel);
        return;
      }
      if (!window.__tdkUserClosed && window.__tdkOpenAuto) window.__tdkOpenAuto();
      return;
    }

    if (!autoNavAllowed()) return;
    goMenu();
  }, 1000);
})();

/* Bölüm 7 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (session) { try { sessionStorage.setItem('tdkLast', JSON.stringify({u:location.href,t:Date.now()})); } catch (e) {} return; }
  var K_LAST = 'tdkLast', K_RET = 'tdkReturn', K_OUT = 'tdkLogout';
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function js(k) { try { return JSON.parse(ss(k) || 'null'); } catch (e) { return null; } }
  function fold(s) { return String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('a,button,input,li,span') : null;
    if (!el) return;
    if (/^(cikis|cikis yap|oturumu kapat|logout|log out|sign out)$/.test(fold(el.textContent || el.value))) ss(K_OUT, String(Date.now()));
  }, true);
  var path = location.pathname;
  if (/login\.aspx/i.test(path)) {
    var out = +ss(K_OUT) || 0, last = js(K_LAST);
    if (out && Date.now() - out < 120000) { ss(K_LAST, ''); ss(K_RET, ''); return; }
    if (last && last.u && Date.now() - last.t < 8 * 3600000) ss(K_RET, JSON.stringify({ u: last.u, t: Date.now() }));
    return;
  }
  var ret = signedOut() || homePage || fromLoginSubmission ? null : js(K_RET);
  if (homePage || fromLoginSubmission) ss(K_RET, '');
  if (ret) {
    ss(K_RET, '');
    if (ret.u && Date.now() - ret.t < 180000 && ret.u !== location.href) {
      ss('tdkFresh', '');   // otomatik menü gezintisi bu sayfayı bozmasın
      try { console.log('[TDK] oturum sonrası eski sayfaya dönülüyor'); } catch (e) {}
      location.replace(ret.u);
      return;
    }
  }
  if (!/(\/$|\/(default|index|home|main|anasayfa|dashboard)[^\/]*$)/i.test(path) && !/error|hata/i.test(path)) ss(K_LAST, JSON.stringify({ u: location.href, t: Date.now() }));
})();

/* Bölüm 7 */
(function () {
  'use strict';
  if (window.top !== window) return;
  var KEY = 'tdk_eirs', day = new Date().toDateString(), seen = false;
  if (/StockReportEIrsaliye/i.test(location.pathname)) { try { sessionStorage.removeItem(KEY); } catch (e) {} return; }
  var URL = '/TEKNODESK/SAPCONTENT/Forms/StockReportEIrsaliye.aspx?opentype=new';
function tsDay(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
  let observed=0;
  function warnOn(){
    const dialogs=document.querySelectorAll('.tdk-uyari,.sweet-alert,.swal-modal,.swal2-popup,.modal-content,.ui-dialog,.jconfirm-box,.rwWindowContent,[role=alertdialog],dialog[open],[role=dialog]');
    for(const dialog of dialogs){
      if(!dialog.getClientRects().length||dialog.getAttribute('aria-hidden')==='true'||getComputedStyle(dialog).visibility==='hidden')continue;
      const text=dialog.textContent.toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/\s+/g,' ');
      if(!/irsaliye/.test(text)||!/oluşturmad/.test(text))continue;
      if(/teknoser\s+uyar/.test(text)&&text.includes(tsDay())&&/tarihine ait e\s*[-–]?\s*irsaliye.{0,16}oluşturmadiniz/.test(text)&&!observed){
        observed=Date.now();
        try{sessionStorage.setItem('ts-ei-notice',String(observed))}catch{}
      }
      return true;
    }
    return false;
  }
  function clr() { try { sessionStorage.removeItem(KEY); } catch (e) {} }
  function wire(b,done){
    const pending='ts-ei-attempt:'+tsDay();
    let start=0;
    function fresh(){return !!start&&Date.now()>=start&&Date.now()-start<120000&&pending==='ts-ei-attempt:'+tsDay()}
    function load(){
      try{start=Number(sessionStorage.getItem('ts-ei-notice'));if(localStorage.getItem(pending))start=0}catch{}
      if(fresh()){b.textContent='E-İrsaliye · Listele ve Gönder';setTimeout(()=>{if(b.isConnected)b.textContent='E-İrsaliye sayfasını aç'},Math.max(1,start+120000-Date.now()))}
    }
    load();
    b.addEventListener('click',function(e){
      if(!e.isTrusted||!document.documentElement.hasAttribute('data-ts-notices'))return;
      try{
        if(fresh()&&!localStorage.getItem(pending)&&!e.altKey&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey){
          const nonce=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
          localStorage.setItem('ts-ei-open',JSON.stringify({nonce,job:/isemridetaypos/i.test(location.pathname),time:Date.now(),day:tsDay()}));
          b.href=URL+'#ts-ei-'+nonce;
        }
        sessionStorage.removeItem('ts-ei-notice');
      }catch{}
      start=0;clr();setTimeout(done,250);
    });
    return load;
  }
  // Liste ekranında alttaki büyük düğme yerine aramanın altında tek satır. Gönderme ancak metin açılıp düğmeye basılınca.
  function bar(){
    const search=document.getElementById('tdk-search');
    if(!search||document.getElementById('ts-eirs')||!eirsMissing())return;
    let hidden='';try{hidden=localStorage.getItem('ts-eirs-hide');}catch{}
    if(hidden===tsDay())return;
    const box=document.createElement('details');box.id='ts-eirs';box.className='tdk-keep';
    box.innerHTML='<style>#ts-eirs{flex:none;background:#3a2e17;color:#ffe3a6;border-bottom:1px solid #7a5a24;font:600 13px/1.45 system-ui}'+
      '#ts-eirs summary{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:40px;box-sizing:border-box;padding:8px 12px;cursor:pointer;font-weight:750;list-style:none}#ts-eirs summary::-webkit-details-marker{display:none}'+
      '#ts-eirs summary b{flex:none;opacity:.85}#ts-eirs p{margin:0;padding:0 12px 10px;font-weight:500}#ts-eirs .ts-er{display:flex;gap:8px;padding:0 12px 12px}'+
      '#ts-eirs :is(a,button){display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:11px;font:750 14px system-ui;text-decoration:none;cursor:pointer}'+
      '#ts-eirs a{flex:1;background:#ffc766;color:#2f2003}#ts-eirs button{padding:0 14px;background:transparent;border:1px solid #8a6a31;color:inherit}'+
      'html[data-ts-theme=light] #ts-eirs{background:#fff4dc;color:#633f00;border-color:#ecd3a0}html[data-ts-theme=light] #ts-eirs button{border-color:#d9b872}</style>'+
      '<summary><span>Bugünün e-irsaliyesi oluşturulmadı</span><b>Aç</b></summary>'+
      '<p>Cihazlarınızı aldıktan sonra, yola çıkmadan önce E-İrsaliye Gönder ekranından irsaliyenizi oluşturunuz. Aksi takdirde cezai sorumluluğu tarafınıza aittir.</p>'+
      '<div class="ts-er"><a>E-İrsaliye sayfasını aç</a><button type="button">Bugün gizle</button></div>';
    const link=box.querySelector('a'),label=box.querySelector('b');
    link.href=URL;link.target='_blank';link.rel='noopener';
    const load=wire(link,()=>{eirsMissing('');box.remove();});
    box.querySelector('summary').addEventListener('click',e=>{
      // Uyarının okunduğu an, metnin açıldığı andır.
      if(e.isTrusted&&!box.open){try{sessionStorage.setItem('ts-ei-notice',String(Date.now()));}catch{}load();}
    });
    box.addEventListener('toggle',()=>{label.textContent=box.open?'Kapat':'Aç';});
    box.querySelector('button').onclick=()=>{try{localStorage.setItem('ts-eirs-hide',tsDay());}catch{}box.remove();};
    search.after(box);
  }
  if(session){session.eirsBar=bar;bar();}
  function show() {
    if (session && eirsMissing()) { bar(); return; }
    if (document.getElementById('tdk-eirs')) return;
    try { sessionStorage.setItem(KEY, day); } catch (e) {}
    var w = document.createElement('div');
    w.id = 'tdk-eirs'; owned(w);
    w.style.cssText = 'position:fixed;left:12px;right:12px;bottom:14px;z-index:2147483000;display:flex;gap:8px';
    var b = document.createElement('a');
    b.href = URL; b.target = '_blank'; b.rel = 'noopener';
    b.innerHTML = '📄 E-İRSALİYE OLUŞTUR <span style="font-size:12px;font-weight:600;opacity:.85">(yeni sekme)</span>';
    b.style.cssText = 'flex:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:54px;font:800 17px system-ui,sans-serif;color:#fff;text-decoration:none;border-radius:16px;background:linear-gradient(135deg,#ff922b,#e8590c);border:2px solid #fff;box-shadow:0 0 0 2px #7a2e00,0 6px 16px rgba(0,0,0,.35)';
    wire(b,()=>w.remove());
    var x = document.createElement('button');
    x.type = 'button'; x.textContent = '✕'; x.title = 'Gizle';
    x.style.cssText = 'width:54px;font:800 18px system-ui,sans-serif;color:#fff;background:#495057;border:2px solid #fff;border-radius:16px;box-shadow:0 0 0 2px #212529';
    x.addEventListener('click', function () { clr(); w.remove(); });
    w.appendChild(b); w.appendChild(x);
    document.body.appendChild(w);
    console.log('[TDK] e-irsaliye butonu eklendi');
  }
  document.addEventListener('click',function(e){
    if(e.isTrusted&&e.target.closest?.('button,input[type=button],input[type=submit],.confirm,.tdk-ux')&&warnOn())seen=true;
  },session?{capture:true,signal:session.abort.signal}:true);
  var n = 0, timer = setInterval(function () {
    if (!document.body) return;
    n++;
    if (n === 1) { var f = null; try { f = sessionStorage.getItem(KEY); } catch (e) {} if (f === day && !warnOn()) show(); }
    if (warnOn()) { if (!seen) console.log('[TDK] e-irsaliye uyarısı görüldü, OK kullanıcıda'); seen = true; }
    else if (seen) { seen = false; show(); }
    if (n > 400 && !seen) clearInterval(timer);
  }, 350);
})();

/* Bölüm 8 */
installBarcode(session,TDK_SCAN_ICON,owned);

/* Bölüm 13 */
(function () {
  'use strict';
  if (session) return;  // Liste paneli sayfayı kaplar; yerel başlık ve tabloya dokunma.

  if (window.top !== window) return;
  if (/\/popup\//i.test(location.pathname)) return;
  var X = ':not(#tdk-box):not(#tdk-box *):not([id^="tdk-"]):not([id^="tdk-"] *)';
  var css = [
    'html.tdk-pm,html.tdk-pm body{background:#262624!important}',
    'html.tdk-pm body :not(img):not(input):not(select):not(option):not(button):not(svg):not(svg *):not(script):not(style)' + X + '{background-color:#262624!important;color:#f0eee6!important;border-color:#46453f!important}',
    'html.tdk-pm body select' + X + ',html.tdk-pm body input:not([type=image]):not([type=checkbox]):not([type=radio]):not([type=hidden])' + X + '{background:#30302e!important;color:#f0eee6!important;border:1px solid #46453f!important;border-radius:8px!important}'
  ].join('\n');
  var SEL = 'img[src*="refresh" i],img[src*="yenile" i],img[src*="reload" i],input[type=image][src*="refresh" i],input[type=image][src*="yenile" i],[title*="Yenile" i],[alt*="Yenile" i],[id*="refresh" i],[id*="yenile" i]';
  function rf() {
    var els = document.querySelectorAll(SEL);
    [].forEach.call(els, function (e) {
      if (e.closest('#tdk-box') || e.closest('#tdk-topnav')) return;
      var hide = e;
      var par = e.parentElement, depth = 0;
      while (par && par !== document.body && depth < 3) {
        if (par.closest('#tdk-box') || par.closest('#tdk-topnav')) break;
        if (par.children.length <= 2 && par.getBoundingClientRect().width < 120) hide = par;
        par = par.parentElement;
        depth++;
      }
      if (session) { session.cover(hide); return; }
      hide.setAttribute('data-tdk-off-hidden', '1');
      hide.style.setProperty('display', 'none', 'important');
    });
  }
  function hideMainLogo() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      if (im.closest('#tdk-box') || im.closest('#tdk-topnav') || im.closest('#tdk-quick')) continue;
      var r = im.getBoundingClientRect();
      if (r.top < 150 && r.width > 80 && r.height > 20) {
        var isLogo = im.src.indexOf('teknoser') >= 0 || im.src.indexOf('logo') >= 0 || im.src.indexOf('TEKN') >= 0 ||
                     im.alt.indexOf('TEKN') >= 0 || im.alt.indexOf('tekn') >= 0 || im.alt.indexOf('SAP') >= 0;
        if (isLogo) {
          if (session) session.cover(im); else { im.setAttribute('data-tdk-off-hidden', '1');
          im.style.setProperty('display', 'none', 'important'); }
          var par = im.parentElement, depth = 0;
          while (par && par !== document.body && depth < 2) {
            if (!par.closest('#tdk-box') && !par.closest('#tdk-topnav') && !par.closest('#tdk-quick')) {
              if (session) { session.cover(par); } else { par.setAttribute('data-tdk-off-hidden', '1');
              par.style.setProperty('display', 'none', 'important');
              par.style.setProperty('height', '0', 'important');
              par.style.setProperty('min-height', '0', 'important');
              par.style.setProperty('padding', '0', 'important');
              par.style.setProperty('margin', '0', 'important');
              par.style.setProperty('overflow', 'hidden', 'important'); }
            }
            par = par.parentElement;
            depth++;
          }
        }
      }
    }
    var btns = document.querySelectorAll('button,a,div,span');
    for (var j = 0; j < btns.length; j++) {
      var b = btns[j];
      if (b.closest('#tdk-box') || b.closest('#tdk-topnav') || b.closest('#tdk-quick')) continue;
      var br = b.getBoundingClientRect();
      if (br.top < 120 && br.width > 25 && br.width < 80 && br.height > 25 && br.height < 80 && br.right > window.innerWidth - 130) {
        var bg = getComputedStyle(b).backgroundColor;
        var isRed = /rgb\(1[89]\d|rgb\(2[0-4]\d|rgb\(2[55]0,\s*(5[0-9]|6\d|7\d|8\d|9\d|1[01]\d|12[0-7])/.test(bg) || /rgb\(2[0-5]\d,\s*([5-9]\d|1[01]\d|12[0-7])/.test(bg);
        var hasHamburger = b.innerHTML.indexOf('M4 7h18') >= 0 || b.innerHTML.indexOf('M3 6h18') >= 0 || b.innerHTML.indexOf('M4 6h16') >= 0;
        if (isRed || hasHamburger) {
          if (session) { session.cover(b); continue; }
          b.setAttribute('data-tdk-off-hidden', '1');
          b.style.setProperty('display', 'none', 'important');
        }
      }
    }
  }
  function tick() {
    if (!document.getElementById('tdk-pm-css') && document.head) { var st = document.createElement('style'); st.id = 'tdk-pm-css'; st.textContent = css; document.head.appendChild(owned(st)); }
    var pm = !!document.getElementById('tdk-box');
    if (document.documentElement.classList.contains('tdk-pm') !== pm) document.documentElement.classList.toggle('tdk-pm', pm);
    if (pm) {
      rf();
      hideMainLogo();
    } else {
      if (!session) restoreHidden();
    }
  }
  function restoreHidden() {
    var hidden = document.querySelectorAll('[data-tdk-off-hidden]');
    for (var i = 0; i < hidden.length; i++) {
      var el = hidden[i];
      el.removeAttribute('data-tdk-off-hidden');
      el.style.removeProperty('display');
      el.style.removeProperty('height');
      el.style.removeProperty('min-height');
      el.style.removeProperty('padding');
      el.style.removeProperty('margin');
      el.style.removeProperty('overflow');
    }
  }
  setInterval(function () { try { if (document.body) tick(); } catch (e) {} }, 600);
})();

/* Bölüm 15 */
(function () {
  'use strict';
  if (session) return;
  if (window.top !== window) return;
  var CSS = [
    '.tdk-uyari.tdk-uyari{background:#30302e!important;color:#f0eee6!important;border:1px solid #46453f!important;border-top:5px solid #d97757!important;border-radius:22px!important;box-shadow:0 24px 70px rgba(0,0,0,.6)!important;padding:24px 20px 20px!important;overflow:hidden!important;font-size:16px!important;line-height:1.5!important;text-align:center!important}',
    '.tdk-uyari *{background-color:transparent!important;color:#f0eee6!important;border-color:#46453f!important;font-family:system-ui,sans-serif!important;text-shadow:none!important}',
    '.tdk-uyari .tdk-ut{display:block!important;font:900 22px/1.2 system-ui,sans-serif!important;color:#ff9f80!important;letter-spacing:.05em!important;margin:0 0 12px!important}',
    '.tdk-uyari .tdk-ut:before{content:"⚠️ "}',
    '.tdk-uyari hr{border:0!important;border-top:1px solid #46453f!important;margin:14px 0!important;background:none!important}',
    '.tdk-uyari button:not(.tdk-ux),.tdk-uyari input[type=button],.tdk-uyari input[type=submit]{background:linear-gradient(135deg,#e58a6a,#c96442)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;border-radius:999px!important;min-width:130px!important;height:50px!important;padding:0 26px!important;font:800 17px system-ui,sans-serif!important;box-shadow:0 3px 0 rgba(0,0,0,.35)!important;opacity:1!important;cursor:pointer!important;margin:8px 6px 0!important}',
    '.tdk-uyari .tdk-ux{position:absolute!important;top:10px!important;right:10px!important;width:40px!important;height:40px!important;min-width:0!important;padding:0!important;border-radius:50%!important;background:#3a3a37!important;border:1px solid #46453f!important;color:#f0eee6!important;font:800 18px system-ui,sans-serif!important;line-height:1!important;cursor:pointer!important;box-shadow:none!important}'
  ].join('\n');
  function put() {
    if (document.getElementById('tdk-uyari-css') || !document.head) return;
    var s = document.createElement('style'); s.id = 'tdk-uyari-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function closeIt(d) {
    var bs = [].filter.call(d.querySelectorAll('button,input[type=button],input[type=submit],a.confirm,a.cancel'), function (b) { return !b.classList.contains('tdk-ux') && b.getClientRects().length; });
    var pick = null;
    bs.forEach(function (b) { if (!pick && /^(ok|okey|tamam|kapat|anladım|anladim)$/i.test((b.value || b.textContent || '').trim())) pick = b; });
    if(!pick)return;
    if (pick) { pick.click(); return; }
    d.style.display = 'none';
    [].forEach.call(document.querySelectorAll('.sweet-overlay,.swal2-container,.modal-backdrop'), function (o) { o.style.display = 'none'; });
  }
  function find() {
    var els = document.querySelectorAll('h1,h2,h3,h4,h5,div,span,p,b,strong,td,font,label'), t = null, i;
    for (i = 0; i < els.length; i++) {
      var e = els[i]; if (e.children.length || e.closest('[id^="tdk-"]')) continue;
      var x = (e.textContent || '').trim();
      if (x.length < 40 && /^teknoser\s+uyar/i.test(x)) { t = e; break; }
    }
    if (!t) return;
    var d = null, n = t, big;
    while (n && n.parentElement && n.parentElement !== document.body) {
      n = n.parentElement;
      var cs = getComputedStyle(n), r = n.getBoundingClientRect();
      big = r.width >= innerWidth * 0.97 && r.height >= innerHeight * 0.9;
      if (big) break;
      if (cs.position === 'fixed' || cs.position === 'absolute' || /sweet-alert|swal|modal|dialog|rwWindow|RadWindow/i.test(n.className + ' ' + n.id)) { d = n; break; }
    }
    d = d || t.parentElement; if (!d || d === document.body) return;
    d.classList.add('tdk-uyari'); t.classList.add('tdk-ut');
    if (getComputedStyle(d).position === 'static') d.style.position = 'relative';
    if (!d.querySelector('.tdk-ux,.swal2-close,.close')&&Array.from(d.querySelectorAll('button,input[type=button],input[type=submit]')).some(el=>/^(ok|tamam|kapat)$/i.test((el.value||el.textContent).trim()))) {
      var x2 = document.createElement('button'); x2.type = 'button'; x2.className = 'tdk-ux'; x2.textContent = '✕'; x2.title = 'Kapat';
      x2.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); closeIt(d); });
      d.appendChild(x2);
    }
  }
  setInterval(function () {
    try {
      if (!document.body) return;
      if (!/TEKNOSER\s+UYAR/i.test(document.body.textContent || '')) return;
      put(); find();
    } catch (e) {}
  }, 500);
})();

/* Bölüm 16 */
/* Bölüm 17 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (!/stock|stok/i.test(location.pathname)) return;
  var st = document.createElement('style'); st.id = 'tdk-scroll-fix';
  st.textContent = 'html,body{overflow-y:auto!important;height:auto!important;min-height:100%!important;position:static!important}body.modal-open{overflow-y:auto!important;padding-right:0!important}body{padding-bottom:96px!important}';
  (document.head || document.documentElement).appendChild(st);
  try { console.log('[TDK] stok sayfası: kaydırma düzeltmesi uygulandı', location.pathname); } catch (e) {}
})();

/* Bölüm 18 */
(function () {
  'use strict';
  if (session) return;
  if (window.top !== window) return;
  var K = 'tdk_kapat', A = 'tdk_kapat_ack', SF = 'tdk_sf', pid = Math.random().toString(36).slice(2);
  function rd(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function fresh(o) { return o && Date.now() - o.t < 90000; }
  window.__tdkKapatStart = function () {
    wr(K, { t: Date.now(), pid: pid, path: location.pathname });
    var oo = window.open;
    window.open = function (u) {
      if (u) { try {
        var dest=new URL(u,location.href);
        if(dest.origin===location.origin && /\/popup(?:POS|Print)ServiceForm\.aspx$/i.test(dest.pathname))return oo.apply(window,arguments);
      }catch(e){} }
      if (u) { try { var abs = new URL(u, location.href).href; wr(A, { t: Date.now(), url: abs }); location.href = abs; return { closed: false, focus: function () {}, close: function () {}, document: {} }; } catch (e) {} }
      return oo.apply(window, arguments);
    };
    setTimeout(function () { window.open = oo; }, 60000);
  };
  function oldTab() {
    var o = rd(SF), k = rd(K);
    if (fresh(o) && k && k.pid === pid && o.url !== location.href) { try { localStorage.removeItem(SF); localStorage.removeItem(K); } catch (e) {} wr(A, { t: Date.now(), url: o.url }); location.href = o.url; }
  }
  window.addEventListener('storage', function (e) { if (e.key === SF) oldTab(); });
  setInterval(function () { try { oldTab(); } catch (e) {} }, 600);
  setTimeout(function () {
    try {
      if (/\/popup(?:POS|Print)ServiceForm\.aspx$/i.test(location.pathname)) return;
      var k = rd(K), o = rd(SF);
      if (!fresh(k) || k.pid === pid || location.pathname === k.path || fresh(o)) return;
      wr(SF, { t: Date.now(), url: location.href });
      var n = 0, iv = setInterval(function () {
        var a = rd(A); n++;
        if (a && fresh(a) && a.url === location.href) { clearInterval(iv); try { window.close(); } catch (e) {} }
        else if (n > 25) clearInterval(iv);
      }, 600);
    } catch (e) {}
  }, 400);
  if (!/\/popup\//i.test(location.pathname)) return;
  function fold(x) { return String(x || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').replace(/\s*:\s*$/, '').trim(); }
  var css = [
    '.Navigations{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;overflow:hidden!important;opacity:0!important}',
    'html,body{overflow-x:clip!important;max-width:100vw!important}',
    '.tdk-wrap.tdk-wrap input[type=text],.tdk-wrap.tdk-wrap input.riTextBox,.tdk-wrap.tdk-wrap input[type=tel]{height:54px!important;min-height:54px!important;font-size:21px!important;font-weight:600!important;padding:0 12px!important;box-sizing:border-box!important}',
    '.tdk-wrap.tdk-wrap .riSingle,.tdk-wrap.tdk-wrap .RadInput{height:54px!important}',
    '.tdk-wrap.tdk-wrap>[data-tdk-rv]{flex:1 1 100%!important;min-width:100%!important;width:100%!important}'
  ].join('\n');
  function fix() {
    if (!document.getElementById('tdk-v522-css') && document.head) { var st = document.createElement('style'); st.id = 'tdk-v522-css'; st.textContent = css; document.head.appendChild(st); }
    [].forEach.call(document.querySelectorAll('.tdk-wrap>.controls-panel'), function (r) {
      if (/^randevu veren/.test(fold((r.firstElementChild || {}).textContent))) r.setAttribute('data-tdk-rv', '1');
    });
    var w = window.innerWidth;
    [].forEach.call(document.querySelectorAll('body>*,.tdk-wrap,#tdk-quick,#tdk-top'), function (e) {
      if (e.id === 'tdk-hdr' || e.tagName === 'SCRIPT' || e.tagName === 'STYLE') return;
      if (e.getBoundingClientRect().right > w + 4 && getComputedStyle(e).position !== 'fixed') e.style.setProperty('max-width', '100%', 'important');
    });
    if (document.documentElement.scrollLeft) document.documentElement.scrollLeft = 0;
    if (document.body && document.body.scrollLeft) document.body.scrollLeft = 0;
  }
  setInterval(function () { try { if (document.body) fix(); } catch (e) {} }, 700);
})();



}

function startList(toggle, firstPlanning) {
  var timers = new Set(), nodes = new Set();
  var session = {active:true, firstPlanning:!!firstPlanning, nodes:nodes, abort:new AbortController()};
  function clear(id) { window.clearTimeout(id); timers.delete(id); }
  session.clear = clear;
  session.timeout = function (fn, ms) {
    var id = window.setTimeout(function () { timers.delete(id); if (session.active) fn(); }, ms);
    timers.add(id); return id;
  };
  session.interval = function (fn, ms) {
    var id = window.setInterval(function () { if (session.active) fn(); }, ms);
    timers.add(id); return id;
  };
  session.refreshHeader = function () {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      var node = walker.currentNode, el = node.parentElement;
      if (!el || el.closest('script,style,#tdk-box') || !/İş\s*Emirleri\s*\(/.test(node.nodeValue)) continue;
      while (session.header && el.parentElement && !el.parentElement.contains(session.header)) el = el.parentElement;
      return el === document.body || el.contains(session.header) ? null : el;
    }
    return null;
  };
  session.planningRefresh=function(plan){
    var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      var n=walker.currentNode,el=n.parentElement;
      if(!el||el.closest('script,style,#tdk-box')||!/İş\s*Emirleri\s*\(/.test(n.nodeValue))continue;
      while(el && !el.matches('body,html,form') && el!==session.header){
        var hits=Array.from(el.querySelectorAll('a,button,input[type="image"],input[type="button"],input[type="submit"],[onclick],img')).map(function(e){
          return e.closest('a,button,[onclick]')||e;
        }).filter(function(e){
          if(!nativeUsable(e))return false;
          var img=e.querySelector('img'), attrs=[e.id,e.name,e.title,e.getAttribute('aria-label'),e.textContent,e.alt,e.getAttribute('src'),img&&img.alt,img&&img.getAttribute('src')];
          if(e.tagName==='INPUT')attrs.push(e.getAttribute('value'));
          var label=authFold(attrs.filter(Boolean).join(' '));
          return /yenile|refresh|reload/.test(label)&&!/excel|export|takvim|calendar/.test(label);
        });
        hits=Array.from(new Set(hits));
        if(plan && plan.form)hits=hits.filter(function(btn){return btn.closest('form')===plan.form;});
        if(hits.length)return hits.length===1?hits[0]:null;
        el=el.parentElement;
      }
    }
    if(!plan || !plan.form)return null;
    var controls=plan.form.querySelectorAll('button,input[type="image"],input[type="button"],input[type="submit"],a[href],[role="button"]');
    var buttons=Array.from(controls).filter(function(btn){
      if(btn.closest('#tdk-box,[role="dialog"],.sweet-alert,.swal2-popup'))return false;
      var labels=[btn.title,btn.alt,btn.textContent,btn.getAttribute('aria-label'),btn.getAttribute('value')];
      return labels.some(function(label){return /^(?:is emirlerini )?(yenile|refresh)$/.test(authFold(label));}) ||
        /(?:^|_)(?:btn|img)?(?:yenile|refresh)$/i.test(btn.id);
    });
    return buttons.length===1?buttons[0]:null;
  };
  var css = document.createElement('style');
  css.textContent = '#tdk-box button{min-height:44px}#tdk-search input::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none;display:none}';
  document.head.appendChild(css); nodes.add(css);
  session.mount = function (box, data) {
    session.header = data.header;
    box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:#101215;overflow:hidden';
    document.body.appendChild(box);
  };
  var keys = ['__tdkJobUrl','__tdkOpenJob','__tdkOpenAuto','__tdkOpen','__tdkBanks','__tdkOpenBc','__tdkScanSvg','__tdkUserClosed'];
  var previous = keys.map(function(k){return Object.getOwnPropertyDescriptor(window,k);});
  startFeatures(session);
  return function stop() {
    session.active=false;releaseStage();
    timers.forEach(clear); session.abort.abort();
    nodes.forEach(function(n){ n.remove(); }); nodes.clear(); document.documentElement.classList.remove('tdk-pm');
    keys.forEach(function(k,i){ if(previous[i]) Object.defineProperty(window,k,previous[i]); else delete window[k]; });
  };
}
function serviceFormPath(path) {
  return /\/popup(?:Print|POS)ServiceForm\.aspx$/i.test(path);
}
function makeModeSwitch() {
  var toggle=document.createElement('button');
  toggle.type = 'button'; toggle.id = 'tdk-kart-btn'; toggle.setAttribute('role','switch');
  toggle.setAttribute('aria-label','TEKNOSER');
  toggle.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483647;display:inline-flex;align-items:center;gap:9px;border:0;border-radius:999px;padding:8px 14px 8px 18px;background:linear-gradient(#2c3036,#181b1f);font:800 14px system-ui,sans-serif;letter-spacing:.5px;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:box-shadow .2s';
    var l1 = document.createElement('span'); l1.textContent = 'TEKNOSER';
    var l2 = document.createElement('span'); l2.style.cssText = 'font-size:12px;font-weight:900;letter-spacing:1px';
    var dot = document.createElement('i'); dot.style.cssText = 'width:16px;height:16px;border-radius:50%;display:inline-block;transition:background .2s,box-shadow .2s';
  toggle.appendChild(l1); toggle.appendChild(l2); toggle.appendChild(dot);
  toggle.__paint = function (on) {
      if (toggle.__on === on) return; toggle.__on = on;
      l1.style.color='#eaf5f3';
      l2.textContent = on ? 'ON' : 'OFF';
      l2.style.color=on?'#9ce9c7':'#c6ced7';
      dot.style.cssText='display:inline-block;width:11px;height:11px;border-radius:50%;background:'+(on?'#90dfbc':'#94a3af');
      toggle.style.cssText+=';background:#1c2b30;border:1px solid '+(on?'#48665f':'#44515d')+';box-shadow:0 3px 12px #0003;min-height:42px;padding:0 16px;gap:8px;font:750 13px system-ui';
      toggle.setAttribute('aria-checked',String(on));
    };
  return toggle;
}
function authFold(t) {
  return String(t||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/\s+/g,' ').trim();
}
function nativeUsable(el) {
  if(!el||el.disabled||el.getAttribute('aria-disabled')==='true'||!el.getClientRects().length)return false;
  var cs=getComputedStyle(el);
  return cs.visibility!=='hidden'&&cs.visibility!=='collapse'&&cs.display!=='none';
}
function nativeLabel(el) {
  return authFold(el.textContent||el.getAttribute('aria-label')||el.getAttribute('value')||el.getAttribute('alt')||el.getAttribute('title'));
}
function noticeWarning(text) {
  return /hata|uyari|error|warning|dogrulanamad|basarisiz|guvenlik|sifre|parola|oturum|onay|emin misiniz|istiyor musunuz|kabul|sozlesme|dogrulama kodu/.test(authFold(text));
}
function posDialogs(){
  const nodes=Array.from(document.querySelectorAll('.tdk-uyari,.swal-modal,.modal.in,.ui-dialog,.jconfirm-box,dialog[open],[role="dialog"],[role="alertdialog"],[role="alert"],[aria-modal="true"],.swal2-popup,.sweet-alert,.rwWindowContent,.modal.show'))
    .filter(n=>nativeUsable(n)&&n.textContent.trim()&&!n.closest('#tk-progress,#tdk-box'));
  return nodes.filter(n=>!nodes.some(other=>other!==n&&other.contains(n)));
}
function startupNotice(text){
  const message=authFold(text).replace(/^teknoser\s+(?:uyari(?:si)?|bilgilendirme)[!.:\s\-–—]*/,'').trim();
  if(/^uzerinize atanmis is emri bulunamamistir[.,;:!\s]*(?:lutfen veri al yapiniz[.! ]*)?$/.test(message))return {};
  const count=message.match(/^(\d+)\s*adet uzerinize atanmis is emri mevcuttur[.,;:\s]*(?:\d+\s*adet planlanmis cagri bulunmaktadir[. !]*)?$/);
  if(count)return {count:Number(count[1])};
  // Yalnız bilinen metnin tamamı ve bugünün tarihi. Site metni değiştirirse pencere yine kullanıcıya kalır.
  const waybill=message.match(/^\[?(\d{4}-\d{2}-\d{2})\]? tarihine ait e\s*[-–]?\s*irsaliye olusturmadiniz[.! ]*(?:cihazlarinizi aldiktan sonra, yola cikmadan once e\s*[-–]?\s*irsaliye gonder ekranindan irsaliyenizi olusturunuz[.! ]*aksi tak[td]irde cezai sorumlulugu tarafiniza aittir[.! ]*)?$/);
  if(waybill&&waybill[1]===tsToday())return {eirs:waybill[1]};
  return null;
}
function tsToday(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
function eirsMissing(day){
  // Bugünün e-irsaliyesi eksik mi? day verilirse yazar, '' siler.
  try{
    if(day)localStorage.setItem('ts-eirs-missing',day);else if(day==='')localStorage.removeItem('ts-eirs-missing');
    return localStorage.getItem('ts-eirs-missing')===tsToday();
  }catch{return false;}
}
function scanWaybillNotice(){
  // Uyarı yalnız sayfa ilk açılırken gelir. Pencere çizilmeden listeye geçilse de hatırlatma kaybolmasın.
  if(!listPage||!modeOn())return;
  const plan=document.getElementById('ddlPlanlama'),first=plan&&Array.from(plan.options).find(o=>o.defaultSelected);
  const call=Array.from(document.scripts,n=>n.src?null:n.textContent.match(/sweetalert_warning\(\s*'([^']*irsaliye[^']*)'/i)).find(Boolean);
  if(call){const info=startupNotice(call[1]);if(info?.eirs)eirsMissing(info.eirs);}
  else if(first&&/^planlanmis$/.test(authFold(first.textContent)))eirsMissing('');
}
function rememberStartupNotice(info){
  if(info.eirs)eirsMissing(info.eirs);
  if(info.count===undefined)return;
  assignmentHint=info.count;
  try{sessionStorage.setItem('ts-job-hint',JSON.stringify({at:Date.now(),count:assignmentHint}));}catch{}
}
function acceptAssignment(modal){
  if(!modal||modal===document.body||Array.from(modal.querySelectorAll('input:not([type=hidden],[type=button],[type=submit]),select,textarea,[role=checkbox],.swal2-error,.sa-error-icon,.alert-danger')).some(nativeUsable))return false;
  const heading=modal.querySelector('[role="heading"],h1,h2,h3,h4,.swal2-title,.modal-title,.swal-title,.rwTitle');
  const title=authFold(heading?.textContent);
  const buttons=Array.from(modal.querySelectorAll('button,input[type="button"],input[type="submit"],a,[role="button"]'))
    .filter(el=>!el.matches('.tdk-ux,.tdk-info-toggle,.swal2-close,.btn-close,.close,[data-dismiss=modal].close')&&nativeUsable(el));
  if(buttons.length!==1||!/^(ok|tamam|kapat)$/.test(nativeLabel(buttons[0])))return false;
  const body=modal.cloneNode(true);
  body.querySelectorAll('button,input,a,[role=button],style,script,[hidden],.tdk-ux,.swal2-close,.close').forEach(n=>n.remove());
  body.querySelectorAll('br').forEach(br=>br.replaceWith(' '));
  const message=authFold(body.textContent).replace(/^teknoser\s+bilgilendirme[!.:]?\s*/,'').trim();
  const detail=/\/(?:popup)?isemridetaypos\.aspx$/i.test(location.pathname);
  const empty=detail&&!message&&!modal.querySelector('img,svg,iframe,object,canvas,video')&&(!title||/^teknoser bilgilendirme[!.:]?$/.test(title));
  const rendered=authFold(modal.innerText).replace(/(?:ok|tamam|kapat|anladim)\s*$/,'').trim();
  const info=!detail&&(startupNotice(rendered)||startupNotice(message));
  if(!empty&&!info)return false;
  if(acknowledgedNotices.has(modal))return true;
  if(empty){
    if(!emptyCandidates.has(modal)){
      emptyCandidates.add(modal);
      setTimeout(()=>{if(modal.isConnected&&nativeUsable(modal)&&modal.innerText.trim()&&document.documentElement.hasAttribute('data-ts-notices')){emptyReady.add(modal);acceptAssignment(modal);}},350);
    }
    if(!emptyReady.has(modal))return false;
  }
  if(info)rememberStartupNotice(info);
  acknowledgedNotices.add(modal);
  if(info){
    modal.setAttribute('data-ts-silent-info','');
    setTimeout(()=>{if(modal.isConnected&&modeOn())buttons[0].click();
      setTimeout(()=>{modal.removeAttribute('data-ts-silent-info');acknowledgedNotices.delete(modal);},800);
    },0);
  }else buttons[0].click();
  return true;
}










function handlePosNotice(session){
  if(!listPage)return false;
  const dialogs=posDialogs().filter(el=>!el.closest('#tdk-eirs,#ts-job-update,#tk-lookup')&&!el.matches('[role=alert]:not([aria-modal=true]):not(:has(button,input))'));
  if(dialogs.length===1&&modeOn())acceptAssignment(dialogs[0]);
  return !!dialogs.length;
}
// Bilgi uyarısını (ör. "iş emri bulunamamıştır") ekrana çizilmeden yakala; Veri Al'a dokunmaz.
if(listPage&&window.MutationObserver){
  new MutationObserver(function(list){
    if(!modeOn()||!list.some(function(m){return m.addedNodes.length||m.attributeName==='style';}))return;
    if(!document.querySelector('.swal-modal,.swal2-popup,.sweet-alert,.rwWindowContent,.modal.show,.modal.in,.ui-dialog,.jconfirm-box,dialog[open],[role="dialog"],[role="alertdialog"],[aria-modal="true"]'))return;
    try{handlePosNotice({});}catch(e){}
  }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
}
function startNativeListAssist(){
  var active=true,noticeState={ackPosNotice:false},timer=null;
  var planKey='tdk_native_plan_attempt_559';
  function planningSelect(){
    var named=[],fallback=[];
    Array.from(document.querySelectorAll('select')).forEach(function(sel){
      if(sel.disabled||sel.multiple||!nativeUsable(sel))return;
      var options=Array.from(sel.options||[]);
      var target=options.findIndex(function(o){return !o.disabled&&authFold(o.textContent)==='tum kayitlar';});
      if(target<0)return;
      var labels=Array.from(sel.labels||[]).map(function(l){return l.textContent;}).join(' ');
      var identity=authFold([sel.id,sel.name,labels,sel.getAttribute&&sel.getAttribute('aria-label')].join(' '));
      var pair={el:sel,index:target};
      if(/planlama|planlanma/.test(identity))named.push(pair);
      else if(options.some(function(o){return /^planlanmis$/.test(authFold(o.textContent));}))fallback.push(pair);
    });
    var candidates=named.length?named:fallback;
    return candidates.length===1?candidates[0]:null;
  }
  function allowAttempt(){
    var now=Date.now(),data={};
    try{data=JSON.parse(sessionStorage.getItem(planKey)||'{}')||{};}catch(e){}
    if(!data.t||now-data.t>60000)data={t:now,n:0};
    if(data.n>=3)return false;
    data.n++;
    try{sessionStorage.setItem(planKey,JSON.stringify(data));}catch(e){}
    return true;
  }
  function sync(){
    if(!active||document.querySelector('input[type="password"]'))return;
    if(handlePosNotice(noticeState))return;
    noticeState.ackPosNotice=false;
    var pair=planningSelect();
    if(!pair)return;
    var selected=pair.el.options[pair.el.selectedIndex];
    if(!selected)return;
    var current=authFold(selected.textContent);
    if(current==='tum kayitlar'){
      try{sessionStorage.removeItem(planKey);}catch(e){}
      return;
    }
    if(current!=='planlanmis'||!allowAttempt())return;
    pair.el.selectedIndex=pair.index;
    pair.el.dispatchEvent(new Event('change',{bubbles:true}));
  }
  timer=window.setInterval(sync,800);
  sync();
  return function(){active=false;if(timer!==null)window.clearInterval(timer);};
}
function maybeOpenAuthenticatedHome(signal) {
  if(!homePage||signedOut())return false;
  var started=Date.now(),timer=null,didOpen=false;
  var stepDone={menu:false,call:false,pos:false,login:false};
  signal.addEventListener('abort',function(){window.clearInterval(timer);},{once:true});
  var nav=window.performance&&window.performance.getEntriesByType('navigation')[0];
  var fresh=fromLoginSubmission||cameFromLogin();
  var defaultEntry=/^\/teknodesk\/default\.aspx$/i.test(location.pathname);
  var posPath='/TEKNODESK/SAPCONTENT/Forms/SapIsEmriDownloadAndList.aspx?operationtype=POS';
  var lastStep=Date.now();
  function dispatch(action){
    try{
      var key='tdk_authenticated_home_to_pos',last=Number(sessionStorage.getItem(key));
      if(last && Date.now()-last<20000 && !(nav && (nav.type==='reload'||nav.type==='back_forward'))){didOpen=true;return;}
      sessionStorage.setItem(key,String(Date.now()));
      sessionStorage.removeItem('tdk_first_planning_refresh_v557');
    }catch(e){didOpen=true;return;}
    didOpen=true;introPhase('list','Liste sayfası yükleniyor');action();
  }
  function entryBlocked(doc){
    if(doc.querySelector('input[type="password"]'))return true;
    return Array.from(doc.querySelectorAll('[role="alert"],[role="alertdialog"],[role="dialog"],[aria-modal="true"],.swal2-popup,.sweet-alert,.rwWindowContent,.modal.show,input[autocomplete="one-time-code"],[id*="captcha" i],iframe[src*="recaptcha" i],iframe[src*="turnstile" i]')).some(nativeUsable);
  }
  function choose(pool,test){
    var hits=pool.filter(test);
    var visible=hits.filter(nativeUsable);
    var seen=visible.filter(function(a){return !visible.some(function(b){return a!==b&&a.contains&&a.contains(b);});});
    return seen.length===1?seen[0]:null;
  }
  function allowedLink(el,test) {
    try {
      var href=el.getAttribute('href');
      if(!href)return false;
      var u=new URL(href,location.href);
      return u.origin===location.origin&&test(u);
    }catch(e){return false;}
  }
  function opensPos(el) {
    return allowedLink(el,function(u){return /\/SAPCONTENT\/Forms\/SapIsEmriDownloadAndList\.aspx$/i.test(u.pathname)&&/^pos$/i.test(u.searchParams.get('operationtype')||'');});
  }
  function check(){
    if(signedOut()||didOpen||signal.aborted||Date.now()-started>40000){if(timer!==null)window.clearInterval(timer);return;}
    if(waitForEntryTab()){started=Date.now();return;}
    if(entryBlocked(document)){
      if(preferredModeOn()){
        const alerts=posDialogs();
        if(alerts.length===1)acceptAssignment(alerts[0]);
      }
      return;
    }
    for(var frame of document.querySelectorAll('iframe,frame')){
      if(!nativeUsable(frame))continue;
      try{if(!frame.contentDocument || entryBlocked(frame.contentDocument))return;}catch(e){return;}
    }
    var pool=Array.from(document.querySelectorAll('a[href],button,[role="button"],[onclick],input[type="button"],input[type="image"]'));
    // Older menu trees delegate clicks from plain rows or their text spans.
    var navSelector='nav,[role="navigation"],[role="menu"],[role="menubar"],.RadMenu';
    var legacy=Array.from(document.querySelectorAll('li,span,td,p,div')).filter(function(el){
      var label=authFold(el.textContent);
      return (defaultEntry && (label==='pos uzerimdeki isler'||label==='cagri yonetimi pos')) ||
        (el.closest(navSelector) && /^(pos|cagri yonetimi|pos uzerimdeki isler)$/.test(label));
    });
    pool=Array.from(new Set(pool.concat(legacy.map(function(el){return el.closest('a,button,[onclick],[role="menuitem"]')||el;})))).filter(function(el){
      var link=el.closest('a[href]');if(!link)return true;
      var href=link.getAttribute('href');
      return /^javascript:/i.test(href)||allowedLink(link,function(){return true;});
    });
    function exact(label){return function(e){return nativeLabel(e)===label;};}
    var hasLogout=pool.some(function(e){return /^(oturumdan cikis yap|oturumu kapat|cikis|guvenli cikis|cikis yap)$/.test(nativeLabel(e))||allowedLink(e,function(u){return /\/logout\.aspx$/i.test(u.pathname);});});
    var hasTree=pool.some(exact('cagri yonetimi'))&&pool.some(function(e){return exact('pos uzerimdeki isler')(e)&&opensPos(e);});
    var signed=fresh||hasLogout||hasTree;
    if(!signed && modeOn()){
      var signIn=choose(pool,function(e){return /^giris(?: yap)?$/.test(nativeLabel(e))&&allowedLink(e,function(u){return /^\/teknodesk\/login\.aspx$/i.test(u.pathname);});});
      if(signIn){if(!stepDone.login){stepDone.login=true;signIn.click();}return;}
    }
    if((hasTree||hasLogout)&&startup)entryStep('Oturum açıldı',38);
    if(signed){try { sessionStorage.removeItem('tdk_auto_login_try548'); }catch(e){}}
    var direct=choose(pool,opensPos);
    if(direct){dispatch(function(){direct.click();});return;}
    // Menü kapalıyken bağlantı sayfada hazırsa menünün açılmasını bekleme.
    var closed=signed&&defaultEntry&&preferredModeOn()&&pool.find(function(e){return e.matches('a[href]')&&opensPos(e);});
    if(closed){dispatch(function(){location.assign(closed.href);});return;}
    var group=choose(pool,exact('cagri yonetimi pos'));
    if(group && !stepDone.call && group.getAttribute('aria-expanded')!=='true' &&
       !pool.some(function(el){return exact('pos uzerimdeki isler')(el)&&nativeUsable(el);})){
      stepDone.call=true;stepDone.pos=true;lastStep=Date.now();
      group.click();return;
    }
    if(!modeOn() && !defaultEntry && !group)return;
    var target=choose(pool,function(e){
      if(defaultEntry && opensPos(e))return true;
      if(!exact('pos uzerimdeki isler')(e))return false;
      if(defaultEntry && !e.getAttribute('href'))return true;
      return opensPos(e)||(stepDone.call&&stepDone.pos&&(!e.getAttribute('href')||e.getAttribute('href')==='#'||/^javascript:/i.test(e.getAttribute('href'))));
    });
    if(target){
      // An unbound plain label has no default action. Use the original POS URL
      // unless the page supplies a native or delegated menu control.
      var actionable=target.closest('button,a,[onclick],[role="menuitem"],li,nav,[role="navigation"],.RadMenu') || typeof target.onclick==='function';
      dispatch(function(){if(actionable || !defaultEntry)target.click();else location.assign(posPath);});return;
    }
    var pos=choose(pool,exact('pos')), call=choose(pool,function(e){
      return exact('cagri yonetimi')(e)&&(signed||e.closest(navSelector));
    });
    var menu=choose(pool,function(e){
      var names=[e.getAttribute('aria-label'),e.getAttribute('title'),e.textContent].map(authFold);
      var button=e.tagName==='BUTTON'||e.getAttribute('role')==='button'||e.tagName==='A';
      var controlled=document.getElementById(e.getAttribute('aria-controls')||'');
      if(!signed && !e.closest(navSelector) && !(controlled && (controlled.matches(navSelector)||controlled.querySelector(navSelector))) &&
          !pool.some(function(row){return row.closest(navSelector)&&exact('cagri yonetimi')(row);}))return false;
      return button&&(names.some(function(name){return /^(menu|menuyu ac|ana menu|navigation|toggle navigation|☰|≡)$/.test(name);})||
         (!!e.getAttribute('aria-controls')&&((e.matches&&e.matches('.navbar-toggle,.navbar-toggler,.hamburger'))||e.getAttribute('data-bs-toggle')==='collapse')));
    });
    var next=stepDone.call&&!stepDone.pos&&pos?[pos,'pos']:!stepDone.call&&call?[call,'call']:!stepDone.menu&&menu?[menu,'menu']:null;
    if(next){stepDone[next[1]]=true;lastStep=Date.now();next[0].click();return;}
    if(signed&&defaultEntry && document.readyState==='complete' && !stepDone.login && Date.now()-lastStep>=900){
      dispatch(function(){location.assign(posPath);});
    }
  }
  timer=window.setInterval(check,200);
  check();
  return didOpen;
}
/* Bölüm 9 */
function installBarcode(session,TDK_SCAN_ICON,owned) {
  'use strict';
  if (window.top !== window) return;
  var ISDET = /popupisemridetaypos/i.test(location.pathname);   // v5.21: barkod penceresi liste sayfasında da açılabilsin
  var W = '212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,114131,311141,411131,211412,211214,211232'.split(','), STOP = '2331112';
  function c128(txt) {
    var v = [104], m = '', sum = 104, i, j, p;
    for (i = 0; i < txt.length; i++) { var k = txt.charCodeAt(i) - 32; if (k < 0 || k > 95) continue; v.push(k); }
    sum = 104; for (i = 1; i < v.length; i++) sum += v[i] * i;
    v.push(sum % 103);
    for (i = 0; i < v.length; i++) { p = W[v[i]]; for (j = 0; j < 6; j++) m += (j % 2 ? '0' : '1').repeat(+p[j]); }
    for (j = 0; j < STOP.length; j++) m += (j % 2 ? '0' : '1').repeat(+STOP[j]);
    return m;
  }
  function svg(txt) {
    var m = c128(txt), q = 10, w = m.length + q * 2, r = '', x = 0;
    while (x < m.length) { if (m[x] === '1') { var s = x; while (m[x] === '1') x++; r += '<rect x="' + (s + q) + '" y="0" width="' + (x - s) + '" height="60"/>'; } else x++; }
    return '<svg viewBox="0 0 ' + w + ' 60" preserveAspectRatio="none" style="width:100%;height:64px;display:block" shape-rendering="crispEdges" fill="#000">' + r + '</svg>';
  }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var SCAN = TDK_SCAN_ICON;
  var BRD = '1px solid #46453f';
  var CHIP = 'display:flex;align-items:center;gap:6px;min-width:0;height:40px;padding:0 10px;background:#262624;border:' + BRD + ';border-radius:12px;box-sizing:border-box;font:700 13px system-ui,sans-serif;color:#f0eee6';
  var LBL = 'flex:none;font:800 10px system-ui,sans-serif;color:#d97757;letter-spacing:.06em';
  var WR = 'min-width:0;white-space:normal;word-break:break-word;line-height:1.25';
  var TXT = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0';
  function bcOf(ser) {
    var bc = ser.replace(/-/g, '*'), st = ser.replace(/^\s*V\d{3}[A-Za-z]*[\s\-*_]*/i, ''), dg = st.replace(/\D/g, '');
    if (dg.length === 9 && /^[\d\s\-*]+$/.test(st)) bc = dg.slice(0, 3) + '*' + dg.slice(3, 6) + '*' + dg.slice(6);
    return bc;
  }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function nowStr() { var d = new Date(); return p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); }
  function pinfo() {
    var bn = '', sp = new URLSearchParams(location.search);
    sp.forEach(function (v, k) { if (k.toLowerCase() === 'bildirimno') bn = v; });
    var i = null; try { i = (JSON.parse(localStorage.getItem('tdk_ids') || '{}'))[bn]; } catch (e) {}
    i = i || {}; return { isb: bn, uye: i.u || '', trm: i.t || '' };
  }
  function rollSvg(value){
    // Same Code 128 bars and quiet zones. Match the viewBox to the intended roll aspect ratio.
    const original=svg(value), modules=c128(value).length+20;
    const h=Math.round(modules*18/72);
    return original.replace(' 60" preserveAspectRatio="none"',' '+h+'" preserveAspectRatio="xMidYMid meet"')
      .replace(/height="60"/g,'height="'+h+'"').replace('height:64px','height:auto');
  }
  function printCss() {
    if (document.getElementById('tdk-print-css') || !document.head) return;
    var ps = document.createElement('style'); ps.id = 'tdk-print-css';
    ps.textContent=`
    #tdk-bcprint{display:none}
    @media print{
      @page{size:80mm 62mm;margin:0}
      html,body{display:block!important;position:static!important;transform:none!important;background:white!important;margin:0!important;padding:0!important;width:100%!important;min-width:0!important;height:auto!important;overflow:visible!important}
      html body>*:not(#tdk-bcprint){display:none!important}
      html body #tdk-bcprint{display:block!important;position:static!important;box-sizing:border-box;width:100%!important;max-width:72mm!important;margin:0 auto!important;padding:2mm 0 3mm!important;text-align:center;color:#000!important;background:white!important;font:700 8pt/1.2 Arial,sans-serif;overflow-wrap:anywhere;break-inside:avoid}
      #tdk-bcprint *{box-sizing:border-box;color:black!important;background:white!important;margin:0;padding:0}
      #tdk-bcprint .no{font:900 12pt Arial}
      #tdk-bcprint .dt{font:700 7pt Arial}
      #tdk-bcprint hr{border:none;border-top:.3mm solid black;margin:1mm 0}
      #tdk-bcprint .r{display:flex;align-items:center;text-align:left;gap:1mm}
      #tdk-bcprint .r span{flex:0 0 18mm;font-size:7pt}
      #tdk-bcprint .r b{font:700 9pt Arial}
      #tdk-bcprint .bcw{margin:2mm 0 1mm}
      #tdk-bcprint .bcw svg{display:block!important;width:100%!important;height:auto!important;max-width:none!important;fill:black!important}
      #tdk-bcprint .sn{font:900 12pt/1.2 monospace;letter-spacing:.2mm}
    }`;
    document.head.appendChild(owned(ps));
    window.addEventListener('afterprint', function () { var o = document.getElementById('tdk-bcprint'); if (o) o.remove(); ps.remove(); }, {once:true,...(session?{signal:session.abort.signal}:{})});
  }
  function woType() {
    var h = document.getElementById('tdk-hdr') || document.querySelector('[data-tdk-hdr="1"]'); if (!h) return '';
    var t = (h.getAttribute('data-raw') || h.textContent || '').replace(/\s+/g, ' ').trim(), p = t.split(/\s\/\s/);
    return (p[2] || '').trim();
  }
  function doPrint(model, ser, bc) {
    printCss();
    var old = document.getElementById('tdk-bcprint'); if (old) old.remove();
    var inf = pinfo(), pr = document.createElement('div'); pr.id = 'tdk-bcprint';
    function ln(l, v) { return v ? '<div class="r"><span>' + l + '</span><b>' + esc(v) + '</b></div>' : ''; }
    pr.innerHTML = '<div class="sp"></div><div class="no">' + esc(inf.isb || '') + '</div>' + (woType() ? '<div class="tp">' + esc(woType()) + '</div>' : '') +
      '<div class="dt">TEKNOSER · ' + nowStr() + '</div><hr>' +
      '<div class="col">' + ln('MODEL', model) + ln('ÜYE NO', inf.uye) + ln('TERMİNAL', inf.trm) + '</div>' +
      '<div class="bcw">' + rollSvg(bc) + '</div><div class="sn">' + esc(bc) + '</div><div class="sp2"></div>';
    document.body.appendChild(owned(pr));
    setTimeout(function () { try { window.print(); } catch (x) {} }, 80);
  }
  function openBc(o) {
    var old = document.getElementById('tdk-bcmodal'); if (old) old.remove();
    var m = document.createElement('div'); m.id = 'tdk-bcmodal';
    m.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483646;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;overflow:auto';
    var IN = 'width:100%;height:46px;padding:0 12px;border:2px solid #c9ccd1;border-radius:12px;font:800 17px ui-monospace,Consolas,monospace;color:#111;background:#f6f7f9;box-sizing:border-box;margin:0 0 8px';
    m.innerHTML = '<div style="width:100%;max-width:520px;background:#fff;border-radius:18px;padding:16px 16px 14px;box-sizing:border-box;box-shadow:0 10px 40px rgba(0,0,0,.5)">' +
      '<div style="font:900 12px system-ui,sans-serif;letter-spacing:.1em;color:#888;margin:0 0 8px">BARKOD OLUŞTURUCU · seri no elle de yazılabilir</div>' +
      '<input id="tdk-bcs" type="text" value="' + esc(o.ser || '') + '" placeholder="Seri no yaz..." autocomplete="off" autocapitalize="characters" spellcheck="false" style="' + IN + '">' +
      '<input id="tdk-bcm" type="text" value="' + esc(o.model || '') + '" placeholder="Model (fişe yazılır)" autocomplete="off" style="' + IN.replace('ui-monospace,Consolas,monospace', 'system-ui,sans-serif').replace('800 17px', '700 15px') + '">' +
      '<div id="tdk-bcv" style="min-height:110px"></div>' +
      '<div id="tdk-bct" style="text-align:center;font:800 20px ui-monospace,Consolas,monospace;color:#111;letter-spacing:.12em;margin:10px 0 14px;word-break:break-all"></div>' +
      '<div class="tdk-np" style="display:flex;gap:10px"><button type="button" id="tdk-bcp" style="flex:1.3 1 0;height:52px;border:0;border-radius:999px;background:linear-gradient(135deg,#8fe0b0,#3dbb78);color:#0f3d24;font:800 16px system-ui,sans-serif;cursor:pointer">🖨️ YAZDIR</button><button type="button" id="tdk-bcx" style="flex:1 1 0;height:52px;border:0;border-radius:999px;background:linear-gradient(135deg,#e58a6a,#c96442);color:#fff;font:800 16px system-ui,sans-serif;cursor:pointer">KAPAT</button></div></div>';
    document.body.appendChild(owned(m));
    var si = m.querySelector('#tdk-bcs'), mi = m.querySelector('#tdk-bcm'), cur = '';
    if(o.exact){
      si.readOnly=true;mi.readOnly=true;
      m.querySelector(':scope > div > div:first-child').textContent='SIM BARKODU · SERİ NO';
    }
    function draw() {
      cur = o.exact ? si.value.trim() : bcOf(si.value.trim());
      m.querySelector('#tdk-bcv').innerHTML = cur ? svg(cur).replace('height:64px', 'height:110px') : '';
      m.querySelector('#tdk-bct').textContent = cur;
    }
    const key='tk-recent-barcodes-v1';
    function historyRows(){
      try{return JSON.parse(localStorage.getItem(key)||'[]').filter(x=>x&&typeof x.ser==='string'&&Date.now()-x.at<7*86400000).slice(0,10);}catch(_){return [];}
    }
    function remember(){
      if(!cur||!si.value.trim())return;
      const item={ser:si.value.trim(),model:mi.value.trim(),exact:!!o.exact,at:Date.now()};
      try{localStorage.setItem(key,JSON.stringify([item,...historyRows().filter(x=>x.ser!==item.ser)].slice(0,10)));}catch(_){}
    }
    const inner=m.firstElementChild,skin=document.createElement('style');
    skin.textContent=`@media screen{
    #tdk-bcmodal>div{background:#19252e!important;border:1px solid #415969!important;max-height:94vh!important;overflow:auto;box-sizing:border-box}
    #tdk-bcmodal>div>div:first-child{font:750 15px system-ui!important;color:#c6ddf5!important;letter-spacing:0!important}
    #tdk-bcmodal input{background:#101a21!important;border:1px solid #446073!important;color:#f6faff!important;box-sizing:border-box!important}
    #tdk-bcmodal #tdk-bcv{min-height:0!important;background:#fff;border-radius:8px;overflow:hidden}
    #tdk-bcmodal #tdk-bct{color:#f4e1b7!important;font-size:17px!important}
    #tdk-bcmodal #tdk-bcp{background:#95cfbd!important;border-radius:10px!important}
    #tdk-bcmodal #tdk-bcx{background:#374a5a!important;border-radius:10px!important}
    #tdk-bcmodal details{margin-top:12px;color:#d6e6f4;font:650 13px system-ui}
    #tdk-bcmodal summary{cursor:pointer;padding:10px 0}
    #tdk-bcmodal details button{cursor:pointer;background:#263947;color:#f4f6f9;margin:3px 0;min-height:42px;width:100%;text-align:left;border:1px solid #425768;border-radius:8px;overflow-wrap:anywhere}
    }`;
    inner.append(skin);
    if(!o.exact)inner.firstElementChild.textContent='Barkod oluştur';
    const recent=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Son barkodlar · 7 gün';recent.append(summary);
    const save=document.createElement('button');save.type='button';save.textContent='Geçmişe kaydet';
    save.onclick=()=>{if(cur){remember();reload();}};recent.append(save);
    function reload(){
      while(save.nextSibling)save.nextSibling.remove();
      for(const entry of historyRows()){
        const b=document.createElement('button');b.type='button';
        b.textContent=entry.ser+'  ·  '+(entry.model||'Barkod');
        b.onclick=()=>{remember();openBc(entry);};recent.append(b);
      }
      const clear=document.createElement('button');clear.type='button';clear.textContent='Geçmişi temizle';
      clear.onclick=()=>{try{localStorage.removeItem(key);m.remove();}catch(_){}};recent.append(clear);
    }
    reload();inner.append(recent);
    si.addEventListener('change',remember);
    m.addEventListener('click',e=>{if(e.target===m||e.target.closest('#tdk-bcp,#tdk-bcx'))remember();},true);
    si.addEventListener('input', draw); draw();
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.id === 'tdk-bcx') { m.remove(); return; }
      if (e.target.closest && e.target.closest('#tdk-bcp')) { e.preventDefault(); if (cur) doPrint(mi.value.trim(), si.value.trim(), cur); }
    });
  }
  function build(raw) {
    var p = raw.split('/').map(function (x) { return x.trim(); }), model = p[0] || '', ser = p[1] || '', con = p[2] || '';
    var h = '';
    h += '<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px"><span style="' + CHIP + ';height:auto;min-height:40px;padding:6px 10px;flex:none"><b style="' + LBL + '">MODEL</b><span style="' + WR + '">' + esc(model) + '</span></span>' +
      (con ? '<span style="' + CHIP + ';height:auto;min-height:40px;padding:6px 10px;flex:none"><b style="' + LBL + '">BAĞLANTI</b><span style="' + WR + '">' + esc(con) + '</span></span>' : '') + '</div>';
    if (ser) {
      h += '<div style="display:flex;gap:8px"><div style="' + CHIP + ';flex:1 1 0;height:52px;border-radius:14px;padding:0 12px;gap:8px"><b style="' + LBL + '">SERİ NO</b><span style="font:800 16px ui-monospace,Consolas,monospace;' + TXT + '">' + esc(ser) + '</span></div>' +
        '<button type="button" id="tdk-cz-copy" title="Kopyala" style="flex:none;width:52px;height:52px;border-radius:999px;border:1px solid #d97757;background:#262624;color:#d97757;font-size:20px;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.28)">⧉</button></div>';
    }
    return { html: h, ser: ser, model: model, con: con };
  }
  function tick() {
    var inp = document.getElementById('inputCihaz'), dd = document.getElementById('ddlDurumDetay_pwDurumDetay');
    var row = dd && dd.closest('.controls-panel');
    if (!inp || !row || !inp.value.trim()) return;
    var raw = inp.value.trim(), card = document.getElementById('tdk-cihaz');
    var tgt = document.querySelector('.controls-panel.tdk-desc'); tgt = tgt && tgt.parentNode ? tgt : null;
    if (card && card.getAttribute('data-raw') === raw && (tgt ? card.nextElementSibling === tgt : card.previousElementSibling === row)) return;
    if (card) card.remove();
    var b = build(raw);
    card = document.createElement('div');
    card.id = 'tdk-cihaz'; card.setAttribute('data-raw', raw);
    card.style.cssText = 'clear:both;position:relative;display:block;box-sizing:border-box;margin:10px 4px;padding:12px;border-radius:16px;background:#30302e;border:' + BRD + ';color:#f0eee6';
    card.innerHTML = b.html;
    if (tgt) tgt.parentNode.insertBefore(card, tgt); else row.parentNode.insertBefore(card, row.nextSibling);
    var cp = card.querySelector('#tdk-cz-copy');
    if (cp) cp.addEventListener('click', function (e) { e.preventDefault(); try { navigator.clipboard.writeText(b.ser); cp.textContent = '✓'; setTimeout(function () { cp.textContent = '⧉'; }, 1200); } catch (x) {} });
    console.log('[TDK] cihaz kartı:', raw);
  }
  window.__tdkOpenBc = function (o) { if (session && !session.active) return; openBc(o || {}); };
  window.__tdkScanSvg = SCAN;
  if (ISDET) setInterval(function () { try { tick(); } catch (e) {} }, 800);
}
function ready() {
  if(/\/StockReportEIrsaliye\.aspx$/i.test(location.pathname))return;
  if(!listPage&&!loginPage&&!homePage&&/\/Forms\/(?:SAPStockReport|Stock|SAPIncident)/i.test(location.pathname))return;
  if (!listPage) { startFeatures(null); return; }
  var stop=null,nativeAssistStop=null,toggle=makeModeSwitch();toggle.title='TEKNOSER 5.59 · POS listesi';
  function setMode(on, persist, firstPlanning) {
    if(persist) { try { saveMode(on); } catch(e) {} }
    if(on)installPortalTheme();
      if(!on){dismissEntry();releaseStage();}else if(!stop&&!hasEntryForm()&&!signedOut())entryStep('İşler listeleniyor',40);
    if (!on && stop) { stop(); stop=null; }
    if(on && nativeAssistStop){nativeAssistStop();nativeAssistStop=null;}
    if(!on && !nativeAssistStop)nativeAssistStop=startNativeListAssist();
    toggle.__paint(on);
    toggle.setAttribute('aria-checked',String(on));
    if(on && !stop) stop=startList(toggle,firstPlanning);
  }
  toggle.addEventListener('click',function(){setMode(!stop,true,true);});
  window.addEventListener(modeEvent,function(){setMode(modeOn(),false,true);});
  window.addEventListener('pageshow',function(e){if(e.persisted)setMode(modeOn(),false,true);});
  document.body.appendChild(toggle); setMode(modeOn(),false,true);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();

/* Bölüm Harita: POS işleri haritada, en yakın ve sıradaki iş */
(function () {
  'use strict';
  if (window.top !== window || window.__tsMapInstalled) return;
  window.__tsMapInstalled = true;
  // Adres → koordinat: OpenStreetMap Nominatim (anahtarsız, saniyede en çok 1 istek). Yalnız adres ve ilçe gönderilir, işyeri adı gönderilmez.
  // @grant none olduğu için GM depolaması yok; sonuçlar bu sitenin localStorage'ında (ts_geo_v1) tutulur.
  var GEO_KEY = 'ts_geo_v1', MISS_TTL = 3 * 86400000, MAX_LOOKUPS = 30, KMH = 30;
  var fold = function (s) { return String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function readJSON(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  var geo = readJSON(GEO_KEY) || {};
  function saveGeo() {
    var keys = Object.keys(geo);
    if (keys.length > 400) keys.sort(function (a, b) { return geo[a].t - geo[b].t; }).slice(0, keys.length - 400).forEach(function (k) { delete geo[k]; });
    try { localStorage.setItem(GEO_KEY, JSON.stringify(geo)); } catch (e) {}
  }
  function jobs() {
    var all = readJSON('isemri_v1') || {};
    return Object.keys(all).map(function (k) { return all[k]; }).filter(function (o) { return o && o.st !== 'done' && o.no; });
  }
  function slaEnd(o) { return o.se ? (o.he ? o.se : o.se + 86399000) : 0; }
  // Koordinatı olan şubeler, Safari'deki mevcut şube kataloğundan. Son alan: Yandex kartı (Arnavutköy, 2026-12-23'te adresle karşılaştırıldı).
  const branchPoints=[
    ["Yapı Kredi", "Mimaroba", "Mustafa Kemalpaşa Blv. Aker Çarşı No:11/5-10 Büyükçekmece / İstanbul", "Büyükçekmece", 41.00653, 28.54047],
    ["Albaraka Türk", "Esenyurt", "İnönü Mah. Doğan Araslı Blv. No:108 Ab 34510", "Esenyurt", 41.02533, 28.68531],
    ["Garanti BBVA", "Esenyurt Yeni Meydan", "İnönü Mah. Doğan Araslı Cad. No:92/B-2 Esenyurt / İstanbul", "Esenyurt", 41.02396, 28.68624],
    ["Halkbank", "Esenyurt", "İnönü Mah. Doğan Araslı Bul. No:120C 34510 Esenyurt", "Esenyurt", 41.02614, 28.68495],
    ["Vakıf Katılım", "Esenyurt", "İnönü Mah. Doğan Araslı Blv. Opet Benzin İstasyonu No:86/1 Esenyurt/İstanbul", "Esenyurt", 41.02294, 28.68705],
    ["Vakıfbank", "Esenyurt", "İnönü Mah. Doğan Araslı Blv. No:92B Esenyurt/İstanbul", "Esenyurt", 41.02218, 28.68719],
    ["Yapı Kredi", "Esenyurt", "İnönü Mah. Doğan Araslı Blv. No:90C Esenyurt / İstanbul", "Esenyurt", 41.02374, 28.68625],
    ["Ziraat Katılım", "Esenyurt", "İnönü Mah. Doğan Araslı Blv. Kars Business Center No:88 A Esenyurt / İstanbul", "Esenyurt", 41.0234, 28.68643],
    ["Halkbank", "Siyavuşpaşa", "Soğanlı Mah. Mustafa Kemal Paşa Cad. No:61A 34180 Bahçelievler", "Bahçelievler", 41.00716, 28.853],
    ["TEB", "Fortis Soğanlı Şubesi", "", "", 41.01222, 28.85653],
    ["Denizbank", "Denizbank Soğanlı Şubesi", "", "", 41.00871, 28.85451],
    ["Ziraat Bankası", "Ziraat Bankası Osmaniye Şubesi", "Cemiyet Sokak", "", 40.99257, 28.88272],
    ["Ziraat Bankası", "Arnavutköy Şubesi", "Necip Fazıl Cd. No:16 Arnavutköy", "Arnavutköy", 41.18437, 28.74354, "ziraat_bankasi/238246178704"],
    ["Ziraat Bankası", "Hadımköy Şubesi", "Hadımköy, Ayasofya Cd. No:36A", "Arnavutköy", 41.15648, 28.61982, "ziraat_bankasi/202441245767"],
    ["Garanti BBVA", "Arnavutköy Şubesi", "Fatih Cd. No:39/A Arnavutköy", "Arnavutköy", 41.18628, 28.73889, "garanti_bbva/5744525634"],
    ["Ziraat Bankası", "İstanbul Havalimanı Şubesi", "Tayakadın, Terminal Cd. No:1", "Arnavutköy", 41.26172, 28.74305, "ziraat_bankasi/149804335992"],
    ["Halkbank", "Arnavutköy", "Necip Fazıl Cd. No:21/A", "Arnavutköy", 41.18436, 28.74364, "halkbank_arnavutkoy_subesi/77147333492"],
    ["İş Bankası", "Arnavutköy", "Eski Edirne Asfaltı Cd. No:1245A", "Arnavutköy", 41.18299, 28.74177, "turkiye_is_bankasi_arnavutkoy_istanbul_subesi/230886726461"],
    ["Vakıfbank", "Arnavutköy", "Fatih Cd. No:6A", "Arnavutköy", 41.18381, 28.74162, "vakifbank_arnavutkoy_subesi/34818447382"],
    ["Yapı Kredi", "Arnavutköy", "Fatih Cd. No:37", "Arnavutköy", 41.18608, 28.73904, "yapi_kredi/1372796657"],
    ["TEB", "Arnavutköy", "Fatih Cd. No:41/A", "Arnavutköy", 41.18651, 28.73859, "teb_arnavutkoy_subesi/229868243265"],
    ["Akbank", "Arnavutköy", "Eski Edirne Cd. No:1414", "Arnavutköy", 41.1842, 28.73899, "akbank_arnavutkoy_subesi/133863117999"],
    ["Denizbank", "Arnavutköy", "Eski Edirne Cd. No:1414 D:A", "Arnavutköy", 41.18428, 28.73906, "denizbank/1311872975"],
    ["QNB", "Arnavutköy", "Eski Edirne Cd. No:1350A", "Arnavutköy", 41.18212, 28.74354, "qnb/63869136775"],
    ["Albaraka Türk", "Arnavutköy", "Fatih Cad. Kadakal İş Merkezi", "Arnavutköy", 41.18487, 28.74065, "albaraka_turk_arnavutkoy_subesi/1283690125"],
    ["Vakıf Katılım", "Arnavutköy", "Eski Edirne Asfaltı Cd. No:1400B", "Arnavutköy", 41.18416, 28.74016, "vakif_katilim_bankasi_arnavutkoy_subesi/234223416924"],
    ["Türkiye Finans", "Arnavutköy", "Eski Edirne Cad. No:1171-1173/C", "Arnavutköy", 41.17887, 28.74651, "turkiye_finans_arnavutkoy_subesi/27445979631"],
    ["Emlak Katılım", "Arnavutköy", "Eski Edirne Cd. No:1352", "Arnavutköy", 41.18215, 28.7434, "emlak_katilim_arnavutkoy_subesi/64917372173"],
    ["İş Bankası", "Çarşı-Hadımköy Özcan Taşkınbaş Cd. 16A", "", "Arnavutköy", 41.15428, 28.62339, "turkiye_is_bankasi_carsi_hadimkoy/22383673939"],
    ["QNB", "İstanbul Havalimanı", "", "Arnavutköy", 41.26006, 28.74357, "qnb/147802763834"],
    ["Yapı Kredi", "THY İstanbul Havalimanı", "", "Arnavutköy", 41.2492, 28.737, "yapi_kredi/109619702214"],
    ["Kuveyt Türk", "Arnavutköy", "Fatih Cd. No:21/A", "Arnavutköy", 41.18521, 28.74035, "kuveyt_turk_arnavutkoy_subesi/1768802316"],
    ["Kuveyt Türk", "Hadımköy Yolu Ticari", "Akçaburgaz Mah. Hadımköy Yolu Cad. No:202", "Esenyurt", 41.07898, 28.62574, "kuveyt_tu_rk/1735817346"]
  ];
  const compact=s=>fold(s).replace(/[^a-z0-9]/g,'');
  // Yeri bulunamayan iş de haritada görünsün diye mahalle ve ilçe ortaları (OpenStreetMap). Yol tarifi verilmez.
  // Mahalle: ad + enlem (41,xxxx) + boylam (28,xxxx). İlçe: ad + enlem + boylam.
  const AREAS=Object.fromEntries(Object.entries({
    arnavutkoy:'adnanmenderes 2133 7039,anadolu 1852 7495,merkez 1825 7427,ataturk 1887 7585,baklali 2589 6526,balaban 3098 6138,bogazkoyistiklal 1817 7738,bolluca 1987 7666,boyalik 2635 6293,cilingir 1877 6781,deliklikaya 1115 6545,dursunkoy 2041 6362,durusu 3008 6775,fatih 2189 7028,hacimasli 1555 7123,hadimkoy 1586 6213,haracci 1764 7024,hastane 1538 6195,hicret 1977 7551,imrahor 2156 7463,islambey 1883 7418,karaburun 3459 6820,karlibayir 1818 7150,maresalfevzicakmak 2033 7211,mavigol 2042 7644,mehmetakifersoy 2082 7088,mustafakemalpasa 1868 7359,nenehatun 2018 7290,omerli 1161 6380,sazlibosna 1557 6737,tayakadin 2695 6896,tasoluk 1961 7168,terkos 3036 6761,yassioren 2349 5956,yavuzselim 2063 7307,yenikoy 3178 7231,yesilbayir 1302 6086,yunusemre 1852 7605',
    catalca:'akalan 2577 4196,ataturk 4122 1852,aydinlar 3751 2055,bahsayis 1113 5408,basak 3325 4449,belgrat 3784 3840,celepkoy 3654 4998,cakil 1248 4485,canakca 2459 4941,ciftlikkoy 3406 4073,dagyenice 2734 4826,elbasan 1392 4152,fatih 4137 1883,ferhatpasa 1417 4631,gokceali 2011 4435,gumuspinar 3144 2857,hallacli 3204 1000,hisarbeyli 3686 4740,ihsaniye 2545 3586,incegiz 1859 4035,izzettin 1767 5039,kabakca 2285 3696,kaleici 1445 4582,kalfa 2898 4372,karacakoy 4022 3817,karamandere 3761 3065,kestanelik 2352 4950,kizilcaali 2362 5594,muratbey 0957 4930,nakkas 1873 5561,oklali 2245 4758,ormanli 3927 4534,ovayenice 1009 4197,orcunlu 2236 5239,orencik 3296 4826,subasi 2268 4585,yalikoy 4771 2961,yaylacik 3571 2199,yazlik 2933 5184'
  }).map(([d,t])=>[d,Object.fromEntries(t.split(',').map(x=>{const [n,a,o]=x.split(' ');return [n,[+('41.'+a),+('28.'+o)]];}))]));
  const TOWNS=Object.fromEntries('arnavutkoy 41.1844 28.7405,catalca 41.1436 28.4611,adalar 40.8744 29.1294,atasehir 40.9847 29.1067,avcilar 40.9797 28.7214,bagcilar 41.0344 28.8564,bahcelievler 40.9977 28.8506,bakirkoy 40.9781 28.8744,basaksehir 41.0977 28.8061,bayrampasa 41.0353 28.9122,besiktas 41.0428 29.0075,beykoz 41.1239 29.1081,beylikduzu 41.0011 28.6419,beyoglu 41.0370 28.9769,buyukcekmece 41.0219 28.5850,cekmekoy 41.0328 29.1786,esenler 41.0379 28.8889,esenyurt 41.0342 28.6801,eyupsultan 41.0461 28.9256,eyup 41.0461 28.9256,fatih 41.0186 28.9397,gaziosmanpasa 41.0577 28.9154,gungoren 41.0225 28.8727,kadikoy 40.9909 29.0280,kagithane 41.0814 28.9733,kartal 40.8886 29.1856,kucukcekmece 41.0006 28.7800,maltepe 40.9246 29.1311,pendik 40.8769 29.2347,sancaktepe 40.9903 29.2281,sariyer 41.1669 29.0572,silivri 41.0742 28.2478,sultanbeyli 40.9678 29.2625,sultangazi 41.1064 28.8672,sile 41.1754 29.6133,sisli 41.0605 28.9872,tuzla 40.8164 29.3033,umraniye 41.0256 29.0998,uskudar 41.0267 29.0161,zeytinburnu 40.9896 28.9039,kapakli 41.3281 27.9797,cerkezkoy 41.2856 28.0003,corlu 41.1592 27.8000,gebze 40.8028 29.4307'.split(',').map(x=>{const [n,a,o]=x.split(' ');return [n,[+a,+o]];}));
  function rough(o) {
    const town=compact(o.place||o.ilce), words=fold(o.adr).replace(/[^a-z0-9]+/g,' ').trim().split(' ');
    const end=words.findIndex(w=>/^(?:mah|mh|mahalle|mahallesi|koyu)$/.test(w)), set=AREAS[town]||{};
    for (let n=Math.min(3,end);n>0;n--) {
      const k=words.slice(end-n,end).join(''), hit=set[k]?k:k.length>5&&Object.keys(set).find(x=>x.endsWith(k));
      if (hit) return {lat:set[hit][0],lon:set[hit][1],near:15,label:'mahalle ortası gösteriliyor'};
    }
    return TOWNS[town]?{lat:TOWNS[town][0],lon:TOWNS[town][1],near:13,label:'ilçe ortası gösteriliyor'}:null;
  }
  // 07, kendi öğrenilmiş adreslerini ve teyit edilen kartları eşzamanlı JSON olarak iletir.
  function mapHints() {
    let hints={};
    const read=e=>{try{hints=JSON.parse(e.detail)||{};}catch{}};
    document.addEventListener('ts-map-hints',read);
    try { document.dispatchEvent(new CustomEvent('ts-map-query')); }
    finally { document.removeEventListener('ts-map-hints',read); }
    return hints;
  }
  function applyPoint(o,p) {
    // Şubesi belirsiz banka işinde yeri yalnız Yandex listesindeki banka kartı belirler.
    if (!valid(p) || o.bank && (o.branch || !p.list) || p.a<40.7 || p.a>41.75 || p.o<27.4 || p.o>29.95) return false;
    o.fixed={lat:p.a,lon:p.o,lv:1,label:p.street?'Yaklaşık · '+(p.title||'aynı sokak'):p.list?'Yandex listesindeki yer':'Yandex · doğrulanan adres',route:!p.street};
    return true;
  }
  function prepareLocation(o,hint) {
    const note=fold(o.ac), raw=compact(o.ac), type=compact(o.tip);
    const branch=/\bsube(?:den|si|sinden|de|sinde|ye|sine|mizden)?\b|\bbankadan\b|\bbankasindan\b/.test(note);
    // Yazarkasa (ÖKC) işi bankadan alınmaz; açıklamadaki banka adı cihazda yüklü bankayı ya da ödemeyi gösterir.
    o.bank=!o.pr && !/okc/.test(compact([o.tip,o.mus,o.mc].join(' '))) && !/kurulum/.test(type) &&
      !/bankadan\s+randevulu|(?:sube\w*|bankadan)\s+(?:degil|alinmayacak)|isyerinden\s+alinacak/.test(note) &&
      (/bankadangerialim|subeden|bankasubesi/.test(type) || branch && (/gerialim/.test(type)||/sube\s*(?:no)?\s*[:.]?\s*\d+|sube.*(?:teslim|alin|cihaz)|(?:teslim|cihaz).*sube/.test(note)));
    const local=o.bank && arnavutBranch(o.mus,o.ilce,o.ac,o.tip,true);
    const suffix=note.match(/(?:fatih|eski edirne)[^;\d]{0,36}(?:39|1414)\s*\/?\s*([a-z])\b/)?.[1];
    if(local && (!suffix||suffix==='a')){
      o.bank=true; o.branch=local[0]+' · '+local[1]; o.adr=local[2]; o.ilce=local[3]; o.org=local[6];
      o.fixed={lat:local[4],lon:local[5],lv:1,label:'Şube konumu',route:true};
      return;
    }
    if (o.bank) {
      const aliases={gar:'garanti',ykb:'yapikredi',zrt:'ziraatbankasi',hlb:'halkbank',hbk:'halkbank',vak:'vakifbank',vkf:'vakifbank',vkb:'vakifbank',isb:'isbankasi',tib:'isbankasi',akb:'akbank',fns:'qnb',finans:'qnb',dnz:'denizbank',den:'denizbank',kvt:'kuveytturk',albt:'albarakaturk'};
      const key=compact(String(o.mus||'').trim().split(/\s+/)[0]);
      const brand=aliases[key]||compact(o.mus).replace(/^turkiyeisbankasi/,'isbankasi');
      const district=compact(o.ilce);
      const numbered=note.match(/sube\s*(?:no)?\s*[:.]?\s*\d+\s*[-–]\s*([^,;.\n(]+)/)?.[1];
      const named=note.match(/\b([a-z]+)\s+sube/)?.[1];
      const specific=numbered || (named&&!/^(merkez|ilgili|bu|banka|bankasi|cihaz|pos|alinacak|teslim)$/.test(named)?named:'');
      const hasRoad=/\b(?:cad|cd|sok|sk|caddesi|sokak|bulvari|blv)\b/.test(note);
      const explicit=note.match(/(?:cad|cd|sok|sk|caddesi|sokak|bulvari|blv)\.?\s*(?:no\s*[:.]?\s*)?(\d+[a-z]?(?:\/[a-z])?)/)?.[1];
      const matches=branchPoints.filter(([bank,name,address,place])=>{
        const b=compact(bank);
        if (brand.length<3 || !(b.startsWith(brand)||brand.startsWith(b))) return false;
        const title=compact(name).replace(/subesi$/,'').replace(/^carsi(hadimkoy).*$/,'$1');
        const same=!!district && compact(place)===district;
        const titleHit=raw.includes(title+'sube') || numbered && compact(numbered).startsWith(title);
        if (specific && !titleHit && !title.endsWith(compact(specific))) return false;
        if (hasRoad) {
          const street=compact(fold(address).split(/,|\b(?:mah|mahallesi)\.?/).pop()).split(/(?:caddesi|cad|cd|sokak|sok|sk|bulvari|blv)no/)[0];
          const door=/\bno\s*[:.]?\s*(\d+[a-z]?(?:\/[a-z])?)/.exec(fold(address));
          if (street.length<3 || !raw.includes(street) || !door || !explicit || compact(door[1])!==compact(explicit)) return false;
          return same || titleHit;
        }
        // Açıklamada adı tam geçen şube başka ilçede de olabilir ("Hadımköy Yolu Ticari Şubesi" Esenyurt'ta).
        return !!title && (same && (titleHit || !specific && title===district) || (!district || name.includes(' ')) && titleHit);
      });
      // Şube adı yazmıyorsa Arnavutköy'de merkez şube seçilir (kullanıcı kararı, 2026-12-23). Hadımköy/havalimanı geçiyorsa tahmin yok.
      const center=district==='arnavutkoy' && !/hadimkoy|havaliman|havaalan|\bthy\b/.test(note);
      if (!center && !specific && !hasRoad && matches.length && branchPoints.some(([b,n,,p])=>compact(b)===compact(matches[0][0]) && compact(p)===district && n!==matches[0][1])) matches.length=0;
      // Belirsiz şubede üye işyerine yönlendirme; ilçe ortası yalnız yaklaşık iğne içindir.
      o.place=o.ilce; o.adr='';o.ilce='';
      if (matches.length===1) {
        const [bank,name,address,district,lat,lon,org]=matches[0];
        if(org) o.org='https://yandex.com.tr/maps/org/'+org;
        o.branch=bank+' · '+name; o.adr=address; o.ilce=district;
        o.fixed={lat,lon,lv:1,label:'Şube konumu',route:true};
      } else applyPoint(o,hint?.point);
      return;
    }
    const na=hint?.learned || tsNoteAdr(o.adr,o.ac);
    if (na) { o.adr=na; o.altAdr=true; }
    o.canResolve=!!hint?.eligible;
    if (hint?.q) o.cleanQ=hint.q;
    if (applyPoint(o,hint?.point)) return;
    // İstanbul Havalimanı: OSM'deki terminal ve yolcu girişleri. Mağaza/kat konumu değildir.
    const a=compact(o.adr), place=compact(o.ilce);
    if (!/istanbulhavaliman|istanbulhavaalan/.test(a) && !(place==='arnavutkoy' && /tayakadin/.test(a) && /terminal(?:cad|cd)/.test(a))) return;
    const site=(lat,lon,label)=>({lat,lon,label,lv:1,route:true});
    if (/kargoterminal/.test(a)) o.fixed=site(41.25543,28.71270,'Kargo terminali · yaklaşık');
    else if (/dishatlargidis|dishatlargiden/.test(a)) o.fixed=site(41.25871,28.74278,'Dış hatlar · gidiş bölgesi (yaklaşık)');
    else if (/ichatlargidis|ichatlargiden/.test(a)) o.fixed=site(41.25929,28.74524,'İç hatlar · gidiş bölgesi (yaklaşık)');
    else if (/terminal(?:cad(?:desi)?|cd)no1/.test(a) && /no\s*[:.]?\s*1(?=\s|[.,;/]|$)/.test(fold(o.adr))) o.fixed=site(41.25738,28.74370,'Terminal adresi · bina içi belirsiz');
  }
  // 07, bankadan alınacak cihazda haritaya yazacağı şubeyi buradan sorar.
  document.addEventListener('ts-branch-query',e=>{
    let o;try{o=JSON.parse(e.detail)}catch{return}
    if(!o||typeof o!=='object')return;
    prepareLocation(o);
    document.dispatchEvent(new CustomEvent('ts-branch',{detail:JSON.stringify(o.bank?{branch:o.branch||'',adr:o.adr||'',ilce:o.ilce||'',org:o.org||''}:null)}));
  });
  // Mahalle, aynı adlı yolları ayırır. Tek başına harita noktası olamaz.
  function prepareStreet(o) {
    let a=String(o.adr||'').split(/\b(?:YETK[İI]L[İI]|TELEFON|TEL|GSM|CEP|İRTİBAT|IRTIBAT)\b/iu)[0].replace(/\s+/g,' ').trim();
    const i=o.isy?fold(a).indexOf(fold(o.isy)):-1;
    if (i>=0 && fold(a).length===a.length) a=a.slice(0,i)+' '+a.slice(i+o.isy.length);
    // Örn. "ÖRNEK MH.DENEMESK.NO:3", "123.SK.", "YENİ CAD.NO 5".
    a=a.replace(/([\p{L}\d])(?=(?:mahallesi|mah|mh|caddes[iİ]|cad|sokak|sok|sk|cd|blv)\b\.?)/giu,'$1 ')
      .replace(/(\d+)\.(?=(?:sk|sok|cad|cd)\b)/giu,'$1. ')
      .replace(/(?:^|\s)(?:mahalles[iİ]|mahalle|mah|mh)(?:\.|,|\s)+/giu,' Mahallesi ')
      .replace(/(?:^|\s)(?:caddes[iİ]|cadde|cad|cd)(?=[\s.:,]|$)/giu,' Caddesi')
      .replace(/(?:^|\s)soka[gğ][ıi](?=[\s.:,]|$)/giu,' Sokak')
      .replace(/(?:^|[\s,.])(?:numara|kap[ıi])\s*[:.]?\s*(?=\d)/giu,' No ')
      .replace(/\s+/g,' ').trim();
    // Tek başına kopmuş son harf ve ayraçlar (örn. DENEM E CD 44 0).
    a=a.replace(/([\p{L}]{3,})\s+([\p{L}])(?=\s+(?:Caddesi|Sokak|Sok|Sk|Bulvarı|Blv)\b)/giu,'$1$2');
    const text=tsPosYandexStreet(o.cleanQ,'') || tsPosYandexStreet(a,'');
    const m=/^(.+) (Sokak|Cadde|Bulvar)(?: (.+))?$/.exec(text);
    if (!m || /@|(?:\d[\s().-]*){7}/.test(text) || (o.isy && fold(text).includes(fold(o.isy)))) return;
    const road=m[1]+' '+({Sokak:'Sokak',Cadde:'Caddesi',Bulvar:'Bulvarı'})[m[2]];
    o.street=road+(m[3]?' No '+m[3]:'');
    const district=String(o.ilce||'').trim() || (/\barnavutkoy\b/.test(fold(o.adr))?'Arnavutköy':'');
    if (!o.ilce && district) o.ilce=district;
    if (/[^\p{L} .-]/u.test(district)) return;
    const region=[district,fold(district)==='arnavutkoy'?'İstanbul':'','Türkiye'].filter(Boolean).join(', ');
    if (!o.fixed?.route) {
      o.arnavut=fold(district)==='arnavutkoy';
      o.mapSearch=o.arnavut?o.street:o.street+', '+region;
    }
    if (!district || o.fixed || o.bank) return;
    const area=(a.match(/([^,;/]+?)\s+Mahallesi\s/iu)?.[1]||'').split(/\b(?:mevk[iİ]|mevki[iİ]|mevk[iİ]i|mevki[iİ]nde)\s+/iu).pop().trim();
    const legacy=String(o.adr).split(/\bNO\s*[:.]?\s*\d/i)[0].trim().replace(/[\s,.:-]+$/, '')
      .replace(/\bMAH\b\.?/gi,'Mahallesi').replace(/\bSOK\b\.?|\bSK\b\.?/gi,'Sokak').replace(/\bCAD\b\.?|\bCD\b\.?/gi,'Caddesi');
    const key='sokak:'+fold([road,area,district].join('|'));
    o.lookup={key,road,area,q:road+', '+region};
    // Eski önbellekten yalnız tam yol adıyla doğrulanmış olumlu sonuçları kullan.
    const old=geo[fold(legacy+', '+district+', Türkiye')];
    if (!geo[key] && valid(old) && (' '+fold(legacy)).endsWith(' '+fold(road))) geo[key]=old;
  }
  function valid(g) { return !!g && !g.m && Number.isFinite(g.a) && Number.isFinite(g.o) && Math.abs(g.a)<85 && Math.abs(g.o)<=180; }
  function streetHit(hits,o) {
    const district=v=>compact(v).replace(/ilcesi$/,'').replace(/^eyup$/,'eyupsultan');
    const home=district(o.ilce);
    const area=v=>{
      const key=compact(v).replace(/(?:mahallesi|mahalle|mah|mh)$/,'').replace(/(koy)mahkoy$/,'$1');
      return key.startsWith(home)?key.slice(home.length):key;
    };
    const street=v=>compact(v).replace(/(?:sokak|sokagi|sok)$/,'sk').replace(/(?:caddesi|cadde|cad)$/,'cd').replace(/(?:bulvar|bulvari)$/,'blv');
    const target=o.lookup, wanted=area(target.area), matches=[];
    for (const hit of hits) {
      const a=hit?.address;
      if (!a || !hit.lat || !hit.lon || !valid({a:+hit.lat,o:+hit.lon})) continue;
      const road=a.road || a.pedestrian || (hit.category==='highway'?hit.name:'');
      if (!road || street(road)!==street(target.road)) continue;
      const districts=[a.county,a.city_district,a.town,a.district].filter(Boolean);
      if (!districts.length) districts.push(a.city,...String(hit.display_name||'').split(','));
      if (!districts.some(v=>district(v)===home)) continue;
      const areas=[a.neighbourhood,a.quarter,a.suburb,a.village].filter(Boolean).map(area).filter(Boolean);
      const exact=wanted && areas.some(v=>v===wanted || v.length>=5 && wanted.endsWith(v));
      if (wanted && areas.length && !exact) continue;
      matches.push({hit,score:exact?2:1,area:areas[0]});
    }
    // Aynı yolun parçaları ayrı sonuçlar olabilir. Ayrı mahallelerdeki eşit adayları seçme.
    matches.sort((a,b)=>b.score-a.score);
    const best=matches[0];
    if (!best || matches.some(m=>m.score===best.score && m!==best &&
      ((!best.area || best.area!==m.area) || km({lat:+best.hit.lat,lon:+best.hit.lon},{lat:+m.hit.lat,lon:+m.hit.lon})>2))) return null;
    return best.hit;
  }
  function cached(o) {
    if (o.fixed || !o.lookup) return o.fixed || false;
    const g=geo[o.lookup.key];
    if (valid(g)) return {lat:g.a,lon:g.o,lv:1};
    return g?.m===2 && Date.now()-g.t<MISS_TTL ? false : null;
  }
  var me = null, meErr = '', root = null, aborter = null, view = null, watchId = null;
  function km(a, b) {
    var r = Math.PI / 180, d1 = (b.lat - a.lat) * r, d2 = (b.lon - a.lon) * r;
    var h = Math.sin(d1 / 2) * Math.sin(d1 / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(d2 / 2) * Math.sin(d2 / 2);
    return 12742 * Math.asin(Math.sqrt(h)) * 1.3;   // yol için kuş uçuşu × 1,3
  }
  function fmtKm(d) { return d < 10 ? d.toFixed(1).replace('.', ',') + ' km' : Math.round(d) + ' km'; }
  function fmtLeft(ms) {
    var neg = ms < 0; ms = Math.abs(ms);
    var h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000);
    return (neg ? '+' : '') + (h ? h + ' sa ' : '') + m + ' dk';
  }
  // Haritayı yalnız Yandex çizer. İğneler bizimdir: 07 Yandex çerçevesinde de çalışıyorsa orada, noktalarına bağlı durur (canlı harita).
  // Çalışmıyorsa, bilinen merkez ve yakınlığa göre sabit haritanın üstüne konur.
  // Konumum veya Rota seçilmeden cihazın noktası widget'a gitmez; mavi nokta yalnız bu sayfada çizilir.
  const WIDGET='https://yandex.com.tr/map-widget/v1/?', MAPS='https://yandex.com.tr/maps/?';
  const ROUTE_MAX=5, STAY=15*60000, BASE={lat:41.1844,lon:28.7405};
  const at=p=>p.lat.toFixed(6)+','+p.lon.toFixed(6);
  // Boş başlangıç, Yandex'te "bulunduğum yer" demektir.
  const goLink=stops=>MAPS+new URLSearchParams({rtext:['',...stops.map(s=>at(s.pos))].join('~'),rtt:'auto'});
  function setFrame(src) {
    // İşaret, 07'ye haritayı hafif çizdirmesini söyler (07 mapFrame).
    if (!src.includes('#')) src+='#ts-map';
    const pane=root.querySelector('.ya-frame'), again=view.again&&away();
    view.again=false;
    if (!again && pane.querySelector('iframe')?.src===src) return;
    const frame=document.createElement('iframe');
    frame.title='Yandex Haritalar'; frame.referrerPolicy='no-referrer';
    frame.allow="geolocation 'none'";
    view.xy=view.fit=view.over=null; view.on=false; view.sent=view.looks='';
    // 07 yanıt vermiyorsa ya da Yandex'in iğneleri bulunamıyorsa sabit haritaya dön; Yandex'in düz iğneleri bizimkilerin altında kalmasın.
    frame.onload=()=>{
      const check=(ms,ok,n)=>setTimeout(()=>{ if (live && root && frame.isConnected && /#ts-live$/.test(src) && document.visibilityState==='visible' && !ok()) setLive(false,n); },ms);
      check(2000,()=>frame.heard,1); check(15000,()=>view.on,2);
    };
    frame.src=src;
    pane.replaceChildren(frame);
  }
  let live=false, fails=0;
  function setLive(on,n) {
    if (live===on || fails>1) return;
    live=on; fails+=n||0;
    try { localStorage.setItem('ts_map_live',on?'1':''); } catch(e) {}
    showYandex();
  }
  // Harita elle oynatıldı mı?
  function away() {
    const f=view.fit, {clientWidth:w,clientHeight:h}=root.querySelector('.yandex');
    return !!f && (Math.abs(f.k-1)>.03 || Math.hypot(f.k*w/2+f.x-w/2,f.k*h/2+f.y-h/2)>24);
  }
  // 07'nin çerçeveden gönderdikleri: {} hazırım, xy noktaların yeri, ready iğneler çizildi, tap ve over dokunulan ve üstüne gelinen iş, esc.
  function onFrame(e) {
    const frame=root?.querySelector('.ya-frame iframe');
    if (!frame || e.source!==frame.contentWindow || e.origin!=='https://yandex.com.tr' || typeof e.data!=='string' || !e.data.startsWith('ts-map:')) return;
    const d=JSON.parse(e.data.slice(7));
    frame.heard=true; setLive(true);
    if (d.xy) follow(d.xy);
    else if (d.ready) { view.on=true; drawPins(); }
    else if (d.tap!=null) tapJob(view.jobs[Math.floor(d.tap)]);
    else if (d.over!==undefined) { view.over=d.over==null?null:view.jobs[Math.floor(d.over)]?.no||null; drawPins(); }
    else if (d.esc) close();
  }
  // İlk bildirim beklenen görünümü tutmalı; tutmazsa sıra değişmiştir, kendi hesabımız geçerli kalır.
  function follow(xy) {
    const pane=root.querySelector('.yandex'), own=view.pts?.map(p=>px(p,view.frame,pane.clientWidth,pane.clientHeight));
    if (!own || xy.length!==2*own.length || !view.xy && own.some((q,i)=>Math.hypot(q.x-xy[i][0],q.y-xy[i][1])>14)) return;
    const [a,b]=view.far, k=Math.hypot(xy[a][0]-xy[b][0],xy[a][1]-xy[b][1])/Math.hypot(own[a].x-own[b].x,own[a].y-own[b].y);
    view.xy=xy; view.fit={k,x:xy[a][0]-k*own[a].x,y:xy[a][1]-k*own[a].y};
    drawPins();
  }
  // Gömülü harita, ll noktasını tam ortaya koymaz: sağdaki ve alttaki 21 pikseli dışarıda bırakır (Yandex kart noktalarıyla ölçüldü, 2026-12-24).
  const SHIFT=10.5;
  function px(p,frame,w,h) { return {x:w/2-SHIFT+wx(p.lon,frame.z)-wx(frame.lon,frame.z), y:h/2-SHIFT+wy(p.lat,frame.z)-wy(frame.lat,frame.z)}; }
  const spot=o=>o.pos||o.rough;
  // Noktanın şu anki yeri: harita elle oynatıldıysa çerçeveden gelen yere göre.
  function here(p,w,h) {
    const i=view.xy?view.pts.findIndex(q=>q.lat===p.lat&&q.lon===p.lon):-1;
    if (i>=0) return {x:view.xy[i][0],y:view.xy[i][1]};
    const q=px(p,view.frame,w,h), f=view.fit;
    return f?{x:f.k*q.x+f.x,y:f.k*q.y+f.y}:q;
  }
  // Haritaya verilecek noktalar. Ölçek en uzak iki noktadan okunur; hepsi aynı yerdeyse iki yardımcı nokta eklenir.
  function anchors(points,w,h) {
    const pts=[...new Map(points.map(p=>[p.lon+','+p.lat,{lat:p.lat,lon:p.lon}])).values()], f=view.frame;
    const q=pts.map(p=>px(p,f,w,h));
    let far=[0,0], most=0;
    q.forEach((a,i)=>q.forEach((b,j)=>{ const d=Math.hypot(a.x-b.x,a.y-b.y); if (d>most) { most=d; far=[i,j]; } }));
    if (most<60) { const d=560/Math.pow(2,f.z); far=[pts.length,pts.length+1]; pts.push({lat:f.lat,lon:f.lon-d},{lat:f.lat,lon:f.lon+d}); }
    view.far=far;
    return pts;
  }
  // Hepsi okunaklı ölçekte sığıyorsa tüm işler. Sığmıyorsa merkezdekilerin en az %90'ını tutan en yakın görünüm; kalanlar haritanın kenarında durur.
  function core(points,w,h) {
    if (bounds(points,w,h,16).z>=12) return points;
    const most=z=>{
      let best=[];
      for (const a of points) for (const b of points) {
        const x=wx(a.lon,z), y=wy(b.lat,z);
        const hit=points.filter(p=>{const dx=wx(p.lon,z)-x, dy=wy(p.lat,z)-y;return dx>=0&&dy>=0&&dx<=w-90&&dy<=h-90;});
        if (hit.length>best.length) best=hit;
      }
      return best;
    };
    const base=most(12);
    if (base.length<points.length*.4) return points;
    for (let z=14;z>12;z--) { const c=most(z); if (c.length>=base.length*.9) return c; }
    return base;
  }
  // İğne, işin Yandex listesindeki simge ve renkle çizilir. 07 kapalıysa aynı kuralla (07 listFor) iş türü ve bankadan seçilir.
  const GLYPH={'mobile-phones':'<path fill-rule="evenodd" d="M9.2 5.4h1.6v1.7h5a1.2 1.2 0 0 1 1.2 1.2v9.9a1.4 1.4 0 0 1-1.4 1.4h-5a1.4 1.4 0 0 1-1.4-1.4zM10.7 8.7v3.4h4.8V8.7zM10.7 13.4v1.2h1.2v-1.2zM12.5 13.4v1.2h1.2v-1.2zM14.3 13.4v1.2h1.2v-1.2zM10.7 15.7v1.2h1.2v-1.2zM12.5 15.7v1.2h1.2v-1.2zM14.3 15.7v1.2h1.2v-1.2z"/>',
    'construction-tool':'<path d="M7.8 8.3c2.4-1.4 5-1.5 7.3-.8l3.1.9v2.5h-2.6l-1.1-.6v1h-3.3V9.7c-1.2-.4-2.2-.3-3.4.2z"/><path d="M11.5 12.1h2.7l.5 6.7h-3.7z"/>',
    'auto-parts':'<path d="M18.3 9.3l-2 2-1.5-.4-.4-1.5 2-2a3.4 3.4 0 0 0-4.3 4.3l-4.2 4.2a1.5 1.5 0 0 0 2.2 2.2l4.2-4.2a3.4 3.4 0 0 0 4-4.6z"/><path d="M7.7 8.4l1-1 2.2 1.3 1.2 1.5-1.5 1.5-1.6-1.2zM14.2 15.3l1.1-1.1 3 3a.9.9 0 0 1-1.2 1.2z"/>',
    grass:'<path d="M12.1 18.7c-.4-4.3 0-8 1.3-11.5 1.2 3.5 1.3 7.2.8 11.5zM10.9 18.7c-1.9-1.9-3-4.4-3.2-7.7 2.3 1.9 3.6 4.4 3.8 7.7zM15.1 18.7c.1-3.3 1.3-5.8 3.4-7.7-.1 3.3-1.1 5.8-2.9 7.7z"/>',
    banks:'<path d="M13 6.9l5.6 3.1v1.3H7.4V10zM8.5 12.2h1.8v3.5H8.5zM12.1 12.2h1.8v3.5h-1.8zM15.7 12.2h1.8v3.5h-1.8zM7.4 16.6h11.2v1.7H7.4z"/>',
    school:'<g fill="none" stroke="#fff" stroke-width="1.2"><circle cx="13" cy="11.8" r="4.5"/><path d="M8.5 11.8h9M13 7.3c-2.7 2.7-2.7 6.3 0 9 2.7-2.7 2.7-6.3 0-9M13 16.3v2.4M10.4 18.7h5.2"/></g>',
    country:'<path d="M8.3 7.2h1.5v11.6H8.3zM10.5 7.9h7.6l-1.6 2.7 1.6 2.7h-7.6z"/>',
    atm:'<path fill-rule="evenodd" d="M7 9h12v8H7zM13 10.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM8.3 12.1v1.8h1.1v-1.8zM16.6 12.1v1.8h1.1v-1.8z"/>',
    trash:'<path d="M8 8.1h3.1l.6-1.1h2.6l.6 1.1H18v1.5H8zM8.9 10.6h8.2l-.6 7.3c-.1.6-.5 1-1.1 1h-4.8c-.6 0-1-.4-1.1-1z"/>',
    mark:'<path d="M9.4 7.6h7.2v10.9L13 15.9l-3.6 2.6z"/>'};
  function listIcon(o) {
    const type=compact(o.tip), bank=fold(o.mus).trim();
    if (o.pr) return 'country:#9c8b7c';
    if (/okc/.test(compact([o.tip,o.mus,o.mc].join(' ')))) return 'atm:#676767';
    if (/ariza|degisim|kurulum/.test(type)) return /^(?:zrt|ziraat)\b(?!\s*kat)/.test(bank)?'grass:#f56151':/^(?:fns|qnb|finans(?:bank)?)\b/.test(bank)?'banks:#9b50e5':
      /^(?:ykb|yapi\s*kredi)\b/.test(bank)?'school:#3d8af5':/kurulum/.test(type)?'mobile-phones:#50ba3d':'auto-parts:#ff8b52';
    return /gerialim|hurda/.test(type)?'trash:#69bfaa':'auto-parts:#ff8b52';
  }
  // Simgenin çizimi Yandex'in kendi dosyasından bir kez okunup saklanır: listenin simgesi değişince iğne de aynı olur. Okunamazsa GLYPH'teki benzeri kalır.
  // Telefon bildirimi de aynı kuralı kullanır. Buradaki simge veya renk değişirse: swift simgeler/ciz.swift (yayinla.sh eksik resmi söyler).
  window.tsListIcon=listIcon;
  const ICONS='https://maps.yastatic.net/s3/front-maps-static/maps-front-maps/static/v57/icons/rubrics/', asked=new Set();
  const iconOf=o=>(/^[\w-]+:#[0-9a-f]{6}$/i.test(o.icon)?o.icon:listIcon(o)).split(':');
  let shapes={};
  try { shapes=JSON.parse(localStorage.getItem('ts_map_icons'))||{}; } catch(e) {}
  // Dosyadan yalnız çizgi verisi alınır; biçimi beklenen gibi değilse kullanılmaz.
  function paths(t) {
    t=t.replace(/<defs>[\s\S]*?<\/defs>/g,'');
    if (!/viewBox="0 0 24 2[45]"/.test(t) || /<(?!\/?(?:svg|g|path)\b)| transform=/.test(t)) return [];
    return [...t.matchAll(/<path\b[^>]*>/g)].map(m=>[/ d="([^"]+)"/.exec(m[0])?.[1],/fill-rule="evenodd"/.test(m[0])?1:0]);
  }
  function glyph(name) {
    const p=shapes[name];
    if (!p?.length || !p.every(q=>/^[\w\s.,+-]+$/.test(q[0]))) return GLYPH[name]||GLYPH.mark;
    return '<g transform="translate(5.8 5.8) scale(.6)">'+p.map(([d,even])=>'<path'+(even?' fill-rule="evenodd"':'')+' d="'+d+'"/>').join('')+'</g>';
  }
  async function loadShapes(list=view.jobs,done) {
    const need=[...new Set(list.map(o=>iconOf(o)[0]))].filter(n=>!shapes[n] && !asked.has(n));
    if (!need.length) return;
    await Promise.all(need.map(async n=>{
      asked.add(n);
      try {
        // Yandex Türkiye'de dört simgenin -tr çeşidini gösterir.
        const r=await fetch(ICONS+n+(/^(?:medicine|drugstores|emergency-point|currency-exchange)$/.test(n)?'-tr':'')+'-24.svg',{credentials:'omit',referrerPolicy:'no-referrer'});
        if (r.ok) shapes[n]=paths(await r.text());
      } catch(e) {}
    }));
    try { localStorage.setItem('ts_map_icons',JSON.stringify(shapes)); } catch(e) {}
    render(); done?.();
  }
  // Öncelikli iş: QNB ve Yapı Kredi kurulumu; iş listesindeki "QNB / YKB kurulum" uyarısıyla (installJob) aynı kural.
  const prior=o=>/kurulum/.test(compact(o.tip)) && /^(?:fns|qnb|finans|ykb|yapi(?:ve)?kredi)/.test(compact(o.mus));
  // ÖKC'de randevu 09:30–20:00 arasında girilir: gece ya da sabah biten SLA'da son an önceki 20:00'dir (bildirimlerdeki okcLimit ile aynı).
  function deadline(o) {
    const end=slaEnd(o), d=new Date(end), at=(h,m)=>new Date(end).setHours(h,m,0,0);
    if (!end || !/okc/.test(compact([o.tip,o.mus,o.mc].join(' ')))) return end;
    if (end>=at(20,0)) return at(20,0);
    if (end>at(9,30)) return end;
    d.setDate(d.getDate()-1); return d.setHours(20,0,0,0);
  }
  // Sayaç son 2 saatte çıkar; kalan süreyi, yoksa 0 verir.
  function countdown(o,now) { const left=deadline(o)-now; return left>0&&left<=7200000?left:0; }
  // İğnenin yanındaki etiket: ÖNCELİKLİ ve altında sayaç (son 30 dakikada kırmızı). Eni sabittir, dakika değişince iğneler oynamaz.
  function badge(o) {
    const left=countdown(o,Date.now()), m=Math.floor(left/60000), caps=[];
    if (prior(o)) caps.push(['ÖNCELİKLİ',64,'#ffcf40','#17332b']);
    if (left) caps.push([m<60?m+' dk':Math.floor(m/60)+':'+String(m%60).padStart(2,'0'),37,m<30?'#d32020':'#e06a00','#fff']);
    return caps.length?{caps,w:caps[0][1],h:caps.length*15.5-1.5}:null;
  }
  const badgeSVG=({b,side})=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+b.w+'" height="'+b.h+'" viewBox="0 0 '+b.w+' '+b.h+'" aria-hidden="true">'+b.caps.map(([t,w,bg,fg],i)=>{
    const x=side<0?b.w-w:0, y=i*15.5;
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="14" rx="5" fill="'+bg+'"/><text x="'+(x+w/2)+'" y="'+(y+10.4)+'" text-anchor="middle" fill="'+fg+'" style="font:800 9.5px system-ui">'+t+'</text>';
  }).join('')+'</svg>';
  // Etiketin haritadaki yeri; side: 1 iğnenin sağı, -1 solu.
  function badgeBox(p,side=p.side) {
    const gap=p.sel?18.75:12.5;
    return {x:p.x+(side<0?-gap-p.b.w:gap),y:p.y-(p.sel?4.25:0)-p.b.h/2,w:p.b.w,h:p.b.h};
  }
  const headBox=p=>p.sel?{x:p.x-20,y:p.y-24,w:40,h:46}:{x:p.x-13,y:p.y-13,w:26,h:30};
  const cross=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
  // Canlı haritada <img> olarak da kullanılır; biçimi bu yüzden kendi içindedir. cls: ic liste simgesi, map canlı harita, boş sabit harita.
  // Yeri kesin olmayan iş de liste simgesini taşır; kesik çizgi yaklaşık olduğunu gösterir (kullanıcı isteği, 2026-12-24).
  function pinSVG(o,cls,on,tagged) {
    const [icon,color]=iconOf(o);
    // Etiketinde sayacı olan iğneye ayrıca nokta konmaz.
    const level=tagged&&countdown(o,Date.now())?'':urgency(o,Date.now());
    return '<svg xmlns="http://www.w3.org/2000/svg" class="'+(cls||'')+'" viewBox="'+(cls==='map'?'-3 -3 32 38':'0 0 26 33')+'" aria-hidden="true">'+
      '<path class="body-p" d="M13 32.5 7 23.4a12 12 0 1 1 12 0z" fill="'+color+'" stroke-linejoin="round" '+(on?'stroke="#17332b" stroke-width="3"':prior(o)?'stroke="#ffc21f" stroke-width="2.6"':'stroke="#fff" stroke-width="1.6"')+
      (cls==='ic'||o.pos?.route?'':' stroke-dasharray="3.2 2.2" fill-opacity=".82"')+'/><g fill="#fff">'+glyph(icon)+'</g>'+
      (level?'<circle cx="22.5" cy="4" r="4.2" fill="'+(level==='over'?'#d32020':'#f08a00')+'" stroke="#fff" stroke-width="1.6"/>':'')+'</svg>';
  }
  // Her iş ayrı iğnedir. x,y yuvarlağın ortası; ucu 19,5 piksel aşağıdaki gerçek yeri (tx,ty) gösterir.
  // Üst üste binenler ayrılır, fix olan yerinde kalır. keep: görünümde ve haritanın düğmelerinin dışında tut.
  // Yandex sağ üstteki düğmeyi 400, sol alttakini yaklaşık 470 pikselden dar haritada kısaltır (ölçüldü, 2026-12-24).
  function spread(pins,w,h) {
    const W=25, H=28, top=x=>x<150||x>w-(w<400?95:200)?62:16, low=x=>h-(x<(w<457?56:185)?66:42), right=y=>w-(Math.abs(y-h/2)<70?56:16);
    const push=(a,b,k,o,d,j)=>{ const m=(o/2+.1)*(d<0||!d&&j%2?-1:1); a[k]-=a.fix?0:b.fix?2*m:m; b[k]+=b.fix?0:a.fix?2*m:m; };
    // Etiket sağda durur; solda daha az iğneyi örtüyorsa, sağda haritadan taşıyor ya da kenardaki iğnelerin yerine giriyorsa sola geçer.
    for (const p of pins) if (p.b && !p.side) {
      const cost=s=>{ const r=badgeBox(p,s); return pins.filter(q=>q!==p&&cross(r,headBox(q))).length+(r.x<4||r.x+r.w>right(p.y)+12?9:r.x<30||r.x+r.w>w-30?1:0); };
      p.side=cost(-1)<cost(1)?-1:1;
    }
    for (let n=0;n<90;n++) {
      let hit=false;
      for (let i=0;i<pins.length;i++) for (let j=i+1;j<pins.length;j++) {
        const a=pins[i], b=pins[j], big=a.sel||b.sel?1.32:1, dx=b.x-a.x, dy=b.y-a.y, ox=W*big-Math.abs(dx), oy=H*big-Math.abs(dy);
        if (a.fix&&b.fix) continue;
        if (ox>0 && oy>0) { hit=true; const k=ox/W<=oy/H?'x':'y'; push(a,b,k,k==='x'?ox:oy,k==='x'?dx:dy,j); }
        // Etiketler öteki iğneleri ve birbirini örtmez.
        for (const f of [()=>a.b&&[badgeBox(a),headBox(b)],()=>b.b&&[headBox(a),badgeBox(b)],()=>a.b&&b.b&&[badgeBox(a),badgeBox(b)]]) {
          const r=f(); if (!r || !cross(...r)) continue;
          const [p,q]=r, ex=q.x+q.w/2-p.x-p.w/2, ey=q.y+q.h/2-p.y-p.h/2, sx=(p.w+q.w)/2-Math.abs(ex), sy=(p.h+q.h)/2-Math.abs(ey);
          // Kısa yön kenara dayanıp çözülmüyorsa öteki yöne itilir.
          hit=true; sx<sy===n<45?push(a,b,'x',sx,ex,j):push(a,b,'y',sy,ey,j);
        }
      }
      for (const p of pins) if (p.keep) {
        p.x=Math.max(16,Math.min(right(p.y),p.x)); p.y=Math.max(top(p.x),Math.min(low(p.x),p.y));
        if (!p.b) continue;
        const r=badgeBox(p), end=p.side<0?r.x:r.x+r.w;
        p.x+=p.side<0?Math.max(0,4-end):Math.min(0,right(p.y)+12-end); p.y=Math.max(top(end),Math.min(low(end),p.y));
      }
      if (!hit && n) break;
    }
  }
  const off=(p,w,h)=>p.x<8||p.y<16||p.x>w-8||p.y>h-24;
  // Kaydırma iğnelerin birbirine göre yerini değiştirmez: yakınlık aynı kaldıkça yerleşim ilk görünüme göre yapılır.
  const laid=(p,w,h)=>Math.abs((view.fit?.k??1)-1)>.03?here(p,w,h):px(p,view.frame,w,h);
  function layout(w,h) {
    const free=Math.abs((view.fit?.k??1)-1)>.03||view.list.some(o=>o.no===view.sel&&spot(o));
    const pins=view.list.filter(spot).map(o=>{
      const p=laid(spot(o),w,h), sel=o.no===view.sel;
      return {o,sel,b:badge(o),fix:sel,keep:!free&&!off(p,w,h),tx:p.x,ty:p.y,x:p.x,y:p.y-(sel?25:19.5)};
    });
    spread(pins,w,h);
    // Buradan sonrası şu anki görünüme göre.
    for (const p of pins) { const q=here(spot(p.o),w,h); p.x+=q.x-p.tx; p.y+=q.y-p.ty; p.tx=q.x; p.ty=q.y; }
    return pins;
  }
  // İlk görünüme sığmayan iş kenarda durur, ucu gideceği yönü gösterir. Bir işe ya da konuma bakılırken ve elle yakınlaşınca gösterilmez.
  function edges(pins,w,h) {
    if (view.here || view.fit?.k>1.6 || pins.some(p=>p.sel)) return [];
    const cx=w/2, cy=h/2, out=p=>off({x:p.tx,y:p.ty},w,h);
    const list=pins.filter(p=>out(p)&&off(px(spot(p.o),view.frame,w,h),w,h)).map(p=>{
      const dx=p.tx-cx, dy=p.ty-cy, t=Math.min((cx-16)/Math.max(1,Math.abs(dx)),(cy-(dy<0?16:42))/Math.max(1,Math.abs(dy)));
      return {...p,edge:true,keep:true,side:0,turn:Math.round(Math.atan2(dy,dx)*180/Math.PI-90),x:cx+dx*t,y:cy+dy*t};
    });
    // Harita elle oynatılmadıysa içerideki iğnelerin de üstüne binmez.
    const all=[...(away()?[]:pins.filter(p=>!out(p)).map(p=>({...p,fix:true,keep:false}))),...list];
    spread(all,w,h);
    // Yer kalmadıysa kenardaki iğne etiketsiz durur; altın çerçevesi ve acil noktası yeter.
    for (const p of list) if (p.b && all.some(q=>q!==p&&(cross(badgeBox(p),headBox(q))||q.b&&cross(badgeBox(p),badgeBox(q))))) p.b=null;
    return list;
  }
  const moved=p=>!p.edge&&!p.sel&&Math.hypot(p.x-p.tx,p.y+19.5-p.ty)>5;
  // Yerinden kayan iğneyi gerçek yerine bağlayan çizgi ve nokta.
  const tether=p=>moved(p)?'<path d="M'+p.tx.toFixed(1)+' '+p.ty.toFixed(1)+'L'+p.x.toFixed(1)+' '+(p.y+14).toFixed(1)+'"/><circle cx="'+p.tx.toFixed(1)+'" cy="'+p.ty.toFixed(1)+'" r="2.6"/>':'';
  // İğneleri çerçeveye gönderir: resim ve bağlı olduğu noktaya göre yer. İş adı, numarası ve kendi konumun gitmez.
  // Her nokta haritaya iki kez verilir: ilk takım altta kalan çizgileri, ikincisi iğneleri taşır.
  function sendPins(pins,w,h) {
    const looks=[], list=[], n=view.pts.length, r=v=>+v.toFixed(1);
    for (const p of pins) {
      const at=spot(p.o), s=p.sel?1.5:1, svg=pinSVG(p.o,'map',view.picking&&view.picked.has(p.o.stop),!!p.b);
      let i=view.pts.findIndex(q=>q.lat===at.lat&&q.lon===at.lon), x=0, y=0;
      if (i<0) {
        // Harita açıldıktan sonra yeri bulunan iş en yakındaki noktaya bağlanır.
        const q=laid(at,w,h), all=view.pts.map(v=>laid(v,w,h)), d=all.map(v=>Math.hypot(v.x-q.x,v.y-q.y));
        i=d.indexOf(Math.min(...d)); x=q.x-all[i].x; y=q.y-all[i].y;
      }
      const ex=x+(p.sel?0:p.x-p.tx), ey=y+(p.sel?0:p.y+19.5-p.ty);
      const look=v=>{ if (!looks.includes(v)) looks.push(v); return looks.indexOf(v); }, z=p.sel?3:p.b?2:1, job=view.jobs.indexOf(p.o);
      // Etiketin kimliği iş sırası + 0,5'tir: ona dokunmak da işi seçer. Önce gelir ki iğnenin altında kalsın.
      if (p.b) { const b=badgeBox(p); list.push([job+.5,i+n,r(ex+b.x-p.x),r(ey+b.y-(p.sel?p.ty:p.y+19.5)),b.w,b.h,look(badgeSVG(p)),z]); }
      list.push([job,i+n,r(ex-16*s),r(ey-35.5*s),32*s,38*s,look(svg),z,...(moved(p)?[i,r(x),r(y),r(ex),r(ey-5.5)]:[])]);
    }
    const all=JSON.stringify(looks), msg=JSON.stringify(list);
    if (msg===view.sent && all===view.looks) return;
    root.querySelector('.ya-frame iframe').contentWindow.postMessage('ts-map:{'+(all===view.looks?'':'"looks":'+all+',')+'"pins":'+msg+'}','https://yandex.com.tr');
    view.sent=msg; view.looks=all;
  }
  function drawPins() {
    const pane=root.querySelector('.yandex'), w=pane.clientWidth, h=pane.clientHeight, layer=root.querySelector('.pins'), dot=root.querySelector('.me');
    dot.hidden=true;
    if (layer.hidden || !view.frame) return;
    const pins=layout(w,h), side=edges(pins,w,h), inside=pins.filter(p=>!side.some(q=>q.o===p.o)), m=me&&here(me,w,h);
    if (view.xy) sendPins(inside,w,h);
    layer.classList.toggle('live',view.on);
    update('.pins',pinHTML(inside,side,w,h));
    if (m && m.x>0 && m.y>0 && m.x<w && m.y<h) { dot.hidden=false; dot.style.left=Math.round(m.x)+'px'; dot.style.top=Math.round(m.y)+'px'; }
    // Harita elle oynatıldıysa başa dönme düğmesi çıkar.
    const one=!!view.here||pins.some(p=>p.sel);
    root.querySelector('.ya-back').hidden=!one&&!away();
    root.querySelector('.ya-wide').hidden=one||away()||!side.length&&!view.wide;
  }
  // Seçili ya da üstüne gelinen işin adı, öteki iğneleri örtmeyen yana yazılır.
  function tagHTML(p,pins,w,name) {
    const s=p.sel?1.5:1, tx=p.sel?p.tx:p.x, ty=p.sel?p.ty:p.y+19.5, W=Math.min(260,w*.72,name.length*7.8+20), side=tx+16*s+W/2, y=ty-19.5*s;
    const cost=([x,y])=>(x-W/2<4||x+W/2>w-4?9:0)+(y<50&&x-W/2<130?9:0)+9*pins.filter(q=>q.b&&cross(badgeBox(q),{x:x-W/2,y:y-12,w:W,h:24})).length+pins.filter(q=>q!==p&&Math.abs(q.x-x)<W/2+14&&Math.abs(q.y+3-y)<30).length;
    const at=[[side,y],[2*tx-side,y],[tx,ty-43*s],[tx,ty+17]].reduce((a,b)=>cost(b)<cost(a)?b:a);
    return '<span class="tag" style="left:'+at.map(v=>v.toFixed(1)).join('px;top:')+'px">'+esc(name)+'</span>';
  }
  // Canlı haritada içerideki iğneler çerçevededir; burada yalnız kenardakiler ve iş adı kalır.
  function pinHTML(inside,side,w,h) {
    let lines='', tags='';
    const name=o=>o.bank?'Banka · '+(o.branch||o.isy||o.no):o.isy||o.no;
    const tail=(p,y)=>{ const b=badgeBox(p); return '<span class="bdg" style="left:'+(b.x-p.x+13).toFixed(1)+'px;top:'+(b.y-y+13).toFixed(1)+'px">'+badgeSVG(p)+'</span>'; };
    for (const p of inside) if (p.sel || view.on&&p.o.no===view.over) tags+=tagHTML(p,inside,w,name(p.o));
    const html=[...(view.on?[]:inside.filter(p=>p.tx>-24&&p.ty>-4&&p.tx<w+24&&p.ty<h+50)),...side].map(p=>{
      const {o,sel,edge}=p, y=sel?p.ty-19.5:p.y;
      lines+=tether(p);
      const pick=view.picking&&o.stop?' data-pick="'+esc(o.stop)+'" aria-pressed="'+view.picked.has(o.stop)+'"':'';
      return '<button type="button" class="pin'+(sel?' sel':'')+(edge?' edge':'')+(pick&&view.picked.has(o.stop)?' on':'')+
        '" style="left:'+p.x.toFixed(1)+'px;top:'+y.toFixed(1)+'px'+(edge?';--turn:'+p.turn+'deg':'')+'" data-job="'+esc(o.no)+'"'+pick+' title="'+esc(name(o))+'" aria-label="'+esc(name(o)+', '+(o.tip||'iş')+(p.b?', '+(prior(o)?'öncelikli, ':'')+slaText(o,Date.now()):'')+(edge?', harita dışında':'')+(o.pos?.route?'':', yaklaşık yer'))+'">'+pinSVG(o,'',pick&&view.picked.has(o.stop),!!p.b)+(p.b?tail(p,y):'')+'</button>';
    }).join('');
    return (lines?'<svg class="lines" aria-hidden="true">'+lines+'</svg>':'')+html+tags;
  }
  // Yandex'te adres araması: 07 ile aynı arama alanı. İlçe merkezine işaret koyma.
  function searchFor(o) {
    const params=new URLSearchParams();
    if (o.pos) { params.set('ll',o.pos.lon+','+o.pos.lat); params.set('z',16); }
    else if (o.arnavut) { params.set('ll','28.718771,41.226423'); params.set('z',11); }
    params.set('text',o.mapSearch);
    return params;
  }
  function showYandex() {
    const o=view.list.find(j=>j.no===view.sel), pos=o&&spot(o);
    const search=!!o?.mapSearch && (view.searchAddress || !pos);
    const pane=root.querySelector('.yandex'), info=root.querySelector('.ya-info'), marks=view.list.filter(spot);
    const route=view.route, free=route||search||view.roam;
    pane.hidden=info.hidden=!marks.length && !search && !view.here && !route;
    if (pane.hidden) { root.querySelector('.ya-frame').replaceChildren(); view.frame=null; return; }
    pane.classList.toggle('route',!!route);
    const w=pane.clientWidth, h=pane.clientHeight;
    let caption, link, linkText='Yandex’te aç ↗', src;
    if (route) {
      src=WIDGET+new URLSearchParams({lang:'tr_TR',mode:'routes',rtext:route.points.map(at).join('~'),rtt:'auto'});
      caption='Rota · '+route.stops.length+' durak'+(route.mine?' · konumundan':'')+' · trafiğe göre';
      link=goLink(route.stops); linkText='Yandex’te başlat ↗';
    } else if (search) {
      const params=searchFor(o); link=MAPS+params;
      src=WIDGET+'lang=tr_TR&'+params;
      caption='Adres araması · Sonucu kontrol edin';
    } else {
      const all=marks.map(spot);
      const points=view.here?[view.here,...[...all].sort((a,b)=>km(view.here,a)-km(view.here,b)).slice(0,3)]:pos?[pos]:view.wide?all:core(all,w,h);
      // Aynı görünümde yeni konum gelince haritayı yeniden yükleme; noktalar sığıyorsa ya da harita elle oynatıldıysa yalnız iğneleri yenile.
      const key=[view.filter,root.querySelector('.find').value,view.here?'here':'',pos?view.sel+at(pos):'',view.wide?1:0].join('|');
      const fits=view.frame && view.frameKey===key && (!view.again&&away() || points.every(p=>{const q=px(p,view.frame,w,h);return q.x>12&&q.y>26&&q.x<w-12&&q.y<h-8;}));
      if (!fits) { view.frame=bounds(points,w,h,view.here?14:pos?pos.near||(pos.route?18:17):16); view.frameKey=key; view.pts=anchors(all,w,h); }
      const params=new URLSearchParams({lang:'tr_TR',ll:view.frame.lon.toFixed(6)+','+view.frame.lat.toFixed(6),z:view.frame.z});
      const pins=[...new Set((view.here?[view.here]:all).map(p=>p.lon+','+p.lat))].join('~');
      const org=pos && o.org?.match(/\/org\/[^/]+\/(\d+)$/);
      src=WIDGET+params;
      params.set('pt',pins);
      if (view.roam) src=WIDGET+params;
      else src+=(live?'&'+new URLSearchParams({pt:[...view.pts,...view.pts].map(p=>p.lon+','+p.lat).join('~')}):'')+'#ts-live';
      link=org?o.org:MAPS+params;
      const about=marks.filter(j=>!j.pos?.route).length;
      caption=view.roam?'Harita serbest':view.here?'Konumum ve en yakın işler':pos?(o.pos?o.branch||pos.label||'Sokak tahmini':where(o)):marks.length+' iş haritada'+(about?' · '+about+' yaklaşık':'');
    }
    setFrame(src);
    const layer=root.querySelector('.pins');
    layer.hidden=!!free;
    const back=root.querySelector('.ya-back'), wide=root.querySelector('.ya-wide');
    back.hidden=!free; wide.hidden=true;
    back.textContent=route?'× Rotayı kapat':view.roam||view.searchAddress?'↩ İğneler':'↩ Tüm işler';
    wide.textContent=view.wide?'Yakınlaştır':'Hepsini sığdır';
    root.querySelector('.ya-free').hidden=!!free||live;
    drawPins();
    root.querySelector('.ya-caption').textContent=caption;
    const a=root.querySelector('.ya-link'); a.href=link; a.textContent=linkText;
  }
  function css() {
    if (document.getElementById('ts-map-css')) return;
    const st = document.createElement('style'); st.id = 'ts-map-css';
    st.textContent = `
      #ts-map{--b:#141c20;--p:#202c31;--t:#edf6f1;--m:#acc0c4;--l:#38494f;--a:#93e9c6;--danger:#ff9d99;--soon:#ffcc80;
        position:fixed;inset:0;z-index:2147483646;display:flex;flex-direction:column;background:var(--b);color:var(--t);
        font:14px/1.35 system-ui,sans-serif;overscroll-behavior:contain;padding-top:env(safe-area-inset-top)}
      html[data-ts-theme=light] #ts-map{--b:#edf3f0;--p:#fff;--t:#17332b;--m:#48675e;--l:#cfdfd8;--a:#09664c;--danger:#ac2827;--soon:#8c5100}
      #ts-map *{box-sizing:border-box}
      #ts-map [hidden]{display:none!important}
      #ts-map :is(button,input,a){font:inherit;color:inherit;-webkit-text-fill-color:currentColor}
      #ts-map button,#ts-map .find{margin:0;cursor:pointer;min-height:44px;padding:0 10px;border:1px solid var(--l);border-radius:12px;background:var(--p);font:700 13px system-ui}
      #ts-map :focus-visible{outline:3px solid var(--a);outline-offset:-3px}
      #ts-map .h,#ts-map .tools{display:flex;align-items:center;gap:8px}
      #ts-map .h{padding:8px 12px;background:var(--p);border-bottom:1px solid var(--l)}
      #ts-map .h div{flex:1;min-width:0}
      #ts-map .h b{font-size:17px}
      #ts-map .h small,#ts-map .d,#ts-map .notice{color:var(--m);font-size:12px;display:block}
      #ts-map .h button{color:var(--a)}
      #ts-map .h .x{min-width:42px;font-size:20px}
      #ts-map .h button{flex:none}
      #ts-map .body{width:100%;max-width:1000px;margin:0 auto;flex:1;overflow:hidden auto;overscroll-behavior:contain;padding:10px 10px calc(16px + env(safe-area-inset-bottom))}
      #ts-map .find{flex:1;width:0;min-width:0;cursor:text;font-size:16px;font-weight:500}
      #ts-map .find::placeholder{color:var(--m);opacity:1;font-size:14px}
      #ts-map .loc{color:var(--a)}
      #ts-map .filters{display:grid;margin:8px 0 4px}
      #ts-map .filters{grid-template-columns:1fr 1fr 1fr 1.4fr;gap:4px}
      #ts-map .filters button{padding:0 2px;font-size:12px}
      #ts-map .filters button[aria-pressed=true]{background:#98e9c7;border-color:#98e9c7;color:#103428}
      #ts-map .notice{padding:3px 2px 8px}
      #ts-map .notice:empty{display:none}
      #ts-map .canvas{position:sticky;top:-10px;z-index:3;background:var(--b);padding:6px 0 2px}
      #ts-map .yandex{position:relative;height:clamp(240px,38vh,460px);overflow:hidden;border-radius:16px;border:1px solid var(--l);background:#e9efe9}
      #ts-map .yandex.route{height:clamp(320px,54vh,600px)}
      /* Yandex'in süre kutusu dar haritada kesiliyor; rota biraz küçük ölçekle çizilir. */
      #ts-map .yandex.route .ya-frame{width:145%;height:145%;transform:scale(.69);transform-origin:0 0}
      #ts-map .yandex.route .ya-tools{top:auto;bottom:66px}
      #ts-map .yandex::before{content:"Harita yükleniyor…";position:absolute;inset:auto 0 34px;text-align:center;color:#48675e;font-size:12px}
      #ts-map .ya-frame{position:relative}
      #ts-map .ya-frame,#ts-map .ya-frame iframe{display:block;border:0;width:100%;height:100%}
      /* Alt şerit açık kalır: Yandex'in kullanım koşulları bağlantıları çalışsın. */
      #ts-map .pins{position:absolute;inset:0 0 22px}
      #ts-map .pin{position:absolute;width:26px;height:33px;min-height:0;margin:-13px 0 0 -13px;padding:0;border:0;border-radius:0;background:none;overflow:visible;filter:drop-shadow(0 1px 2px #0007)}
      #ts-map .pin::before{content:"";position:absolute;inset:-6px -7px -3px}
      #ts-map .pin svg{position:relative;display:block;width:26px;height:33px;overflow:visible;transform-origin:13px 13px}
      #ts-map .pins.live{pointer-events:none}#ts-map .pins.live .pin{pointer-events:auto}
      #ts-map .pin.edge svg{transform:rotate(var(--turn))}
      #ts-map .pin.edge svg>:not(.body-p){transform:rotate(calc(-1*var(--turn)));transform-origin:13px 13px}
      #ts-map .pin.sel{z-index:3}
      #ts-map .pin.sel svg{transform:scale(1.5);transform-origin:13px 32.5px}
      #ts-map .pin .bdg{position:absolute;z-index:-1}
      #ts-map .pin .bdg svg{width:auto;height:auto}
      #ts-map .pin .bdg svg,#ts-map .pin .bdg svg>:not(.body-p){transform:none}
      #ts-map .lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;fill:#17332b;stroke:#17332b;stroke-width:1.4}
      #ts-map .tag{position:absolute;z-index:3;max-width:min(260px,72%);transform:translate(-50%,-50%);padding:3px 9px;border-radius:9px;background:#fff;color:#17332b;font:700 12px/18px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 1px 5px #0006;pointer-events:none;animation:ts-map-tag .1s .08s both}
      @keyframes ts-map-tag{from{opacity:0}}
      #ts-map .ic{width:16px;height:20px;margin-right:6px;vertical-align:-5px;overflow:visible}
      #ts-map .me{position:absolute;pointer-events:none;width:16px;height:16px;margin:-8px;border-radius:50%;background:#1a73e8;border:3px solid #fff;box-shadow:0 0 0 6px #1a73e833}
      #ts-map .ya-tools{position:absolute;left:8px;top:8px;display:flex;gap:6px;max-width:calc(100% - 110px);flex-wrap:wrap}
      #ts-map .ya-tools button{min-height:36px;background:#fff;color:#17332b;border-color:#cfdfd8;box-shadow:0 1px 5px #0004;font-size:12px}
      #ts-map .ya-info{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:var(--m);overflow-wrap:anywhere}
      #ts-map .ya-resolve{width:100%;margin-bottom:7px;background:#ffe29a;color:#342708}
      #ts-map .ya-resolve[data-busy]{background:var(--p);color:var(--a)}
      #ts-map .ya-link{flex:none;color:var(--a);padding:12px 0;font-weight:700;text-decoration:none}
      #ts-map .acts{display:flex;gap:6px;margin:4px 0 8px}
      #ts-map .acts .draw{flex:1;background:#98e9c7;border-color:#98e9c7;color:#103428}
      #ts-map .acts .choose[aria-pressed=true]{border-color:var(--a);color:var(--a)}
      #ts-map .sort{display:flex;align-items:center;gap:4px;font-size:12px;color:var(--m);margin-bottom:6px}
      #ts-map .sort button{flex:1;min-height:38px;font-size:12px;padding:0 4px;background:none}
      #ts-map .sort button[aria-pressed=true]{background:var(--p);border-color:var(--a);color:var(--a)}
      /* Sitenin .row kuralı kartları yana taşırıyor. */
      #ts-map .row{margin-left:0;margin-right:0}#ts-map .row::before,#ts-map .row::after{content:none}
      #ts-map .stop{border:1px solid var(--l);border-radius:14px;background:var(--p);margin-bottom:8px;padding:8px 8px 8px 10px}
      #ts-map .stop.sel{border-color:var(--a);box-shadow:0 0 0 1px var(--a)}
      #ts-map .stop.on{background:color-mix(in srgb,var(--a) 14%,var(--p))}
      #ts-map .head{display:flex;align-items:flex-start;gap:10px}
      #ts-map .num{flex:none;width:32px;height:32px;margin-top:2px;border-radius:50%;background:#0b6b50;color:#fff;text-align:center;font:800 14px/32px system-ui}
      #ts-map .num.over{background:#c62828}#ts-map .num.soon{background:#a85b00}#ts-map .num.bank{border-radius:9px}
      #ts-map .num.none{background:var(--l);color:var(--t)}
      #ts-map .head>[data-job],#ts-map .sub{flex:1;min-width:0;border:0;border-radius:8px;background:none;padding:0;text-align:left;min-height:44px}
      #ts-map .sub{display:block;width:100%;border-top:1px solid var(--l);border-radius:0;padding:6px 0;margin-top:6px}
      #ts-map .n{display:block;font-weight:750;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      #ts-map .street{display:block;color:var(--a);font-weight:650;overflow-wrap:anywhere;margin:2px 0}
      #ts-map .d{font-weight:500}
      #ts-map .next{color:var(--a);font-weight:800;font-size:11px}
      #ts-map .go{flex:none;display:grid;place-items:center;min-width:52px;min-height:44px;border-radius:12px;background:#98e9c7;color:#103428;font-weight:800;font-size:13px;text-decoration:none}
      #ts-map .tick{flex:none;width:44px;height:44px;display:grid;place-items:center;border:2px solid var(--l);border-radius:12px;font-weight:900;font-size:18px;color:var(--a)}
      #ts-map .stop.on .tick{border-color:var(--a)}
      #ts-map .more{border-top:1px solid var(--l);margin-top:8px;padding-top:8px;overflow-wrap:anywhere}
      #ts-map .more div{display:flex;gap:6px;margin-top:8px}
      #ts-map .more button{flex:1;color:var(--a)}
      #ts-map .part{font-weight:750;font-size:13px;color:var(--m);margin:14px 2px 8px}
      #ts-map .over-t{color:var(--danger)}#ts-map .soon-t{color:var(--soon)}
      #ts-map .credit{display:block;text-align:center;color:var(--m);font-size:11px;padding:10px}
      #ts-map .over-t{color:var(--danger)}#ts-map .soon-t{color:var(--soon)}
      #ts-map .empty{padding:14px 8px;text-align:center;color:var(--m)}
      @media(min-width:760px){#ts-map .workspace{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(300px,1fr);gap:14px;align-items:start}
        #ts-map .canvas{top:0;padding-top:0}#ts-map .yandex{height:clamp(260px,64vh,640px)}#ts-map .yandex.route{height:clamp(320px,64vh,640px)}}
      @media(max-height:560px) and (max-width:759px){#ts-map .canvas{position:static}}
    `;
    document.head.appendChild(st);
  }
  function urgency(o, now) { var e = slaEnd(o); if (!e) return ''; var left = e - now; return left < 0 ? 'over' : left < 7200000 || countdown(o, now) ? 'soon' : ''; }
  function slaText(o, now) { var e = slaEnd(o); if (!e) return 'SLA yok'; var left = e - now; return left < 0 ? 'SLA aşıldı ' + fmtLeft(left) : 'SLA ' + fmtLeft(left) + (deadline(o) < e && countdown(o, now) ? ' · randevu en geç 20:00' : ''); }
  // Aynı binadaki işler tek duraktır. Sokak tahminleri yalnız adres de aynıysa birleşir.
  function makeStops(list) {
    const stops=[];
    for (const o of list) {
      if (!o.pos) continue;
      const exact=s=>s.pos.route&&o.pos.route;
      const s=stops.find(s=>km(s.pos,o.pos)<(exact(s)?.03:.002) && (exact(s) || street(s.jobs[0])===street(o)));
      if (s) s.jobs.push(o); else stops.push({key:at(o.pos)+(o.pos.route?'':o.no),pos:o.pos,jobs:[o]});
    }
    return stops;
  }
  // Rota: sıradaki en yakın durak. Varışta SLA'ya 2 saatten az kalacak iş varsa önce o.
  function sortStops(stops, now) {
    for (const s of stops) {
      s.jobs.sort((a,b)=>(slaEnd(a)||Infinity)-(slaEnd(b)||Infinity));
      s.due=slaEnd(s.jobs[0])||Infinity;
      s.dist=me?km(me,s.pos):null; s.leg=s.dist;
    }
    if (view.sort==='sla') stops.sort((a,b)=>(a.due-b.due||0)||(a.dist??0)-(b.dist??0));
    else if (view.sort==='near') stops.sort((a,b)=>km(me||BASE,a.pos)-km(me||BASE,b.pos));
    else {
      const left=stops.splice(0); let from=me||BASE, t=now;
      while (left.length) {
        let best=null, tight=null;
        for (const s of left) {
          s.gap=km(from,s.pos);
          const slack=Math.min(...s.jobs.map(o=>slaEnd(o)).filter(e=>e>now))-t-s.gap/KMH*3600000;
          if (!best || s.gap<best.gap) best=s;
          if (slack>=0 && slack<7200000 && (!tight || slack<tight.slack)) { s.slack=slack; tight=s; }
        }
        const s=tight||best;
        left.splice(left.indexOf(s),1);
        s.leg=stops.length||me?s.gap:null; s.after=stops.length>0;
        t+=s.gap/KMH*3600000+STAY*s.jobs.length; from=s.pos;
        stops.push(s);
      }
    }
    stops.forEach((s,i)=>{ s.ix=i+1; s.jobs.forEach(o=>o.stop=s.key); });
    return stops;
  }
  const way=d=>'≈ '+fmtKm(d)+' · '+Math.max(1,Math.round(d*60/KMH))+' dk';
  function where(o) {
    if (o.bank && !o.pos) return join(['Şube teyidi gerekli',o.rough?.label]);
    if (o.pos) return o.pos.route&&!/yaklaşık|belirsiz/.test(o.pos.label||'')?'':o.pos.label?esc(o.pos.label):'Sokak tahmini';
    return join([!o.adr?'Adres yok':!o.street?'Sokak bilgisi yok':o.pos===null && view.lookup?'Sokak aranıyor':'Sokak bulunamadı',o.rough?.label]);
  }
  const sla=(o,now)=>'<span class="'+urgency(o,now)+'-t">'+slaText(o,now)+'</span>';
  const title=o=>esc(o.bank?'Bankadan geri alım · '+(o.branch||o.isy||o.no):o.isy||o.no);
  const street=o=>o.street||o.bank&&o.adr||o.adr||'';
  const join=bits=>bits.filter(Boolean).join(' · ');
  function more(o, now) {
    const openJob=typeof window.__tdkOpen==='function' && /^\d+$/.test(o.no)?'<button type="button" data-open>İş emrini aç ↗</button>':'';
    const check=o.mapSearch && spot(o)?'<button type="button" data-search>Adresi ara</button>':'';
    return '<div class="more">'+esc([o.adr,o.ilce].filter(Boolean).join(' · ')||'Adres yok')+
      '<span class="d">'+join([esc(o.no),esc(o.tip),o.bank?esc(o.branch||'Şube doğrulanmadı'):''])+'</span>'+(openJob||check?'<div>'+openJob+check+'</div>':'')+'</div>';
  }
  function stopHTML(s, now) {
    const o=s.jobs[0], many=s.jobs.length>1, sel=s.jobs.find(j=>j.no===view.sel), on=view.picked.has(s.key);
    const level=s.jobs.map(j=>urgency(j,now)).find(Boolean)||'';
    const leg=s.leg!=null?(s.after&&s.leg<.15?'önceki durağın yanında':s.after?'önceki duraktan '+way(s.leg).slice(2):way(s.leg)):'';
    const line='<span class="d">'+join([s.ix===1&&view.sort==='route'?'<span class="next">SIRADAKİ</span>':'',o.ilce&&fold(o.ilce)!=='arnavutkoy'?esc(o.ilce):'',leg,where(o)])+'</span>';
    const side=view.picking?'<span class="tick" aria-hidden="true">'+(on?'✓':'')+'</span>'
      :'<a class="go" href="'+esc(goLink([s]))+'" target="_blank" rel="noopener noreferrer" aria-label="'+s.ix+'. durağa yol tarifi">Git ➤</a>';
    const act=view.picking?'data-pick="'+esc(s.key)+'" aria-pressed="'+on+'"':'aria-expanded="'+!!sel+'"';
    const head='<div class="head"><span class="num '+level+(s.jobs.every(j=>j.bank)?' bank':'')+'">'+s.ix+'</span><button type="button" data-job="'+esc(o.no)+'" '+act+'>'+
      '<span class="n">'+(many?s.jobs.length+' iş · aynı yerde':pinSVG(o,'ic')+title(o))+'</span>'+(street(o)?'<span class="street">'+esc(street(o))+'</span>':'')+line+
      (many?'':'<span class="d">'+join([esc(o.tip),sla(o,now)])+'</span>')+'</button>'+side+'</div>';
    const subs=many?s.jobs.map(j=>'<button type="button" class="sub" data-job="'+esc(j.no)+'"'+(view.picking?' data-pick="'+esc(s.key)+'"':' aria-expanded="'+(j===sel)+'"')+'><span class="n">'+pinSVG(j,'ic')+title(j)+'</span><span class="d">'+join([esc(j.tip),sla(j,now)])+'</span></button>'+(j===sel?more(j,now):'')).join('')
      :sel?more(o,now):'';
    return '<div class="stop'+(sel?' sel':'')+(view.picking&&on?' on':'')+'" data-no="'+esc(o.no)+'">'+head+subs+'</div>';
  }
  // 07, konumu aranacak işleri .row[data-resolve] ve data-no ile bulur.
  function lostHTML(o, now) {
    const sel=o.no===view.sel;
    return '<div class="stop row'+(sel?' sel':'')+'" data-no="'+esc(o.no)+'"'+(o.canResolve?' data-resolve':'')+'><div class="head"><span class="num none">?</span><button type="button" data-job="'+esc(o.no)+'" aria-expanded="'+sel+'"><span class="n">'+pinSVG(o,'ic')+title(o)+'</span>'+
      (street(o)?'<span class="street">'+esc(street(o))+'</span>':'')+'<span class="d">'+join([esc(o.ilce),where(o)])+'</span><span class="d">'+join([esc(o.tip),sla(o,now)])+'</span></button>'+
      (o.mapSearch?'<a class="go" href="'+esc(MAPS+searchFor(o))+'" target="_blank" rel="noopener noreferrer" aria-label="Adresi Yandex’te ara">Ara ↗</a>':'')+'</div>'+(sel?more(o,now):'')+'</div>';
  }
  function update(part, html) {
    const el = root.querySelector(part);
    if (el._tsHTML === html) return;
    const active = document.activeElement;
    const focus = el.contains(active) ? [...el.querySelectorAll('button,a')].indexOf(active) : -1;
    const job = active?.closest('[data-no]')?.dataset.no || active?.dataset.job;
    el.innerHTML = html;
    el._tsHTML = html;
    if (focus >= 0) {
      const controls = [...el.querySelectorAll('button,a')];
      const target = job ? controls.find(b=>b.tagName===active.tagName && (b.closest('[data-no]')?.dataset.no||b.dataset.job)===job) : controls[focus];
      target?.focus({preventScroll:true});
    }
  }
  function render() {
    if (!root) return;
    const now = Date.now(), all = view.jobs;
    all.forEach(o=>{ o.pos = cached(o); o.rough = o.pos ? null : rough(o); o.stop = ''; });
    const terms = fold(root.querySelector('.find').value).split(' ');
    const matches = all.filter(o=>terms.every(t=>o.search.includes(t)));
    const sets = {all:matches, bank:matches.filter(o=>o.bank), urgent:matches.filter(o=>urgency(o,now)), missing:matches.filter(o=>!o.pos)};
    root.querySelectorAll('[data-filter]').forEach(b=>{
      b.setAttribute('aria-pressed', String(view.filter===b.dataset.filter));
      b.querySelector('span').textContent = sets[b.dataset.filter].length;
    });
    const list=view.list=sets[view.filter];
    const stops=view.stops=sortStops(makeStops(list),now);
    const lost=list.filter(o=>!o.pos).sort((a,b)=>(slaEnd(a)||Infinity)-(slaEnd(b)||Infinity));
    for (const k of [...view.picked]) if (!stops.some(s=>s.key===k)) view.picked.delete(k);
    if (!list.some(o=>o.no===view.sel)) view.sel=null;
    const resolve=root.querySelector('.ya-resolve');
    if (!resolve.dataset.busy) resolve.hidden=view.filter!=='missing'||!list.some(o=>o.canResolve);
    update('.rows', stops.map(s=>stopHTML(s,now)).join('')+
      (lost.length?(stops.length?'<div class="part">Yeri kesinleşmeyen '+lost.length+' iş</div>':'')+lost.map(o=>lostHTML(o,now)).join(''):'') ||
      '<div class="empty">'+(all.length?'Bu seçimde iş yok.':'Açık iş yok. İş listesini yenileyin.')+'</div>');
    root.querySelectorAll('[data-sort]').forEach(b=>b.setAttribute('aria-pressed',String(view.sort===b.dataset.sort)));
    root.querySelector('.sort').hidden=stops.length<2;
    root.querySelector('.acts').hidden=!stops.length || stops.length<2 && !me;
    const n=view.picked.size||Math.min(ROUTE_MAX,stops.length);
    root.querySelector('.draw').textContent=view.picking&&!view.picked.size?'Durakları işaretle':view.picked.size?'Seçili '+n+' durağı çiz':n<stops.length?'İlk '+n+' durağın rotası':'Rotayı çiz · '+n+' durak';
    root.querySelector('.draw').disabled=view.picking&&!view.picked.size;
    const pick=root.querySelector('.choose');
    pick.setAttribute('aria-pressed',String(view.picking)); pick.textContent=view.picking?'Bitti':'Durak seç';
    root.querySelector('.estimate').hidden=!stops.some(s=>s.leg!=null);
    root.querySelector('.loc').textContent=view.here?'Tüm işler':'◎ Konumum';
    const gps=me ? (me.accuracy?'Konum ±'+Math.ceil(me.accuracy)+' m':'Konum alındı') : meErr || 'Konum bekleniyor';
    root.querySelector('.status').textContent=gps+' · '+matches.filter(spot).length+'/'+matches.length+' iş haritada';
    const todo = all.filter(o=>o.pos===null).length;
    root.querySelector('.ya-wait').textContent=view.issue || (todo ? todo+(view.lookup?' sokak aranıyor…':' adres arama sınırı nedeniyle bekliyor.') :
      !stops.length && !view.sel && !view.here && list.some(o=>o.mapSearch)?'Yandex’te adres aramak için bir iş seçin.':'');
    showYandex();
  }
  function wx(lon, z) { return (lon + 180) / 360 * 256 * Math.pow(2, z); }
  // Yandex elipsoit Mercator kullanır (EPSG:3395); küresel formül uzak noktalarda %0,4 sapar.
  function wy(lat, z) { var s = Math.sin(lat * Math.PI / 180), e = .0818191908426; return (0.5 - (Math.atanh(s) - e * Math.atanh(e * s)) / (2 * Math.PI)) * 256 * Math.pow(2, z); }
  function bounds(points,w,h,maxZoom) {
    let west=180,east=-180,south=90,north=-90;
    for (const p of points) {
      west=Math.min(west,p.lon); east=Math.max(east,p.lon);
      south=Math.min(south,p.lat); north=Math.max(north,p.lat);
    }
    let z=maxZoom;
    while (z>4 && (wx(east,z)-wx(west,z)>Math.max(40,w-90) || wy(south,z)-wy(north,z)>h-90)) z--;
    // İğneler noktanın üstünde durur; birden çok işte görünümü 14 piksel aşağı al ki üsttekiler düğmelerin altına girmesin.
    const lat=(north+south)/2, lift=points.length>1?14*360/(256*Math.pow(2,z))*Math.cos(lat*Math.PI/180):0;
    return {lon:(west+east)/2,lat:lat+lift,z};
  }
  function reset() { view.route=null; view.roam=false; view.here=null; view.waitForMe=false; view.searchAddress=false; }
  // Harita üstte sabit kalır; kartı onun altına getir.
  function reveal(card) {
    const body=root.querySelector('.body'), canvas=root.querySelector('.canvas');
    if (!card) return;
    const sticky=getComputedStyle(canvas).position==='sticky', view=body.getBoundingClientRect();
    // Kaydırınca harita yukarı yapışır; ikinci tur yeni alt kenarına göre hizalar.
    for (let n=0, moved=false; n<2; n++) {
      const box=card.getBoundingClientRect(), map=canvas.getBoundingClientRect();
      const top=sticky && map.right>box.left?Math.max(view.top,map.bottom):view.top;
      if (!moved && box.top>=top && box.bottom<=view.bottom) return;
      body.scrollTop+=box.top-top-8; moved=true;
    }
  }
  function tapJob(o) {
    if (!o) return;
    if (!view.picking || !o.stop) { select(o.no); return; }
    if (!view.picked.delete(o.stop)) view.picked.add(o.stop);
    render();
  }
  function select(no) {
    reset();
    view.sel=view.sel===no?null:no;
    render();
    reveal(root.querySelector('.stop.sel'));
  }
  // Başlangıç noktası çizim anında sabitlenir; konum değiştikçe rota yeniden yüklenmez.
  function drawRoute() {
    const stops=view.picked.size?view.stops.filter(s=>view.picked.has(s.key)):view.stops.slice(0,ROUTE_MAX);
    const points=[...(me?[me]:[]),...stops.map(s=>s.pos)];
    if (points.length<2) { view.issue='Rota için konum izni gerekli.'; render(); return; }
    reset(); view.sel=null; view.picking=false;
    view.route={stops,points,mine:!!me};
    render();
    reveal(root.querySelector('.stop'));
  }
  function locate() {
    if (!navigator.geolocation) { meErr='Konum desteklenmiyor'; render(); return; }
    if (watchId != null) return;
    const active=view;
    meErr='';
    const failed=e=>{
      if (active!==view || !root) return;
      if (watchId!=null) navigator.geolocation.clearWatch(watchId);
      watchId=null; me=null; view.waitForMe=false; view.here=null;
      meErr=e.code===1?'Konum izni kapalı':'Konum alınamadı';
      render();
    };
    try {
      watchId=navigator.geolocation.watchPosition(p=>{
        if (active!==view || !root) return;
        me={lat:p.coords.latitude,lon:p.coords.longitude,accuracy:p.coords.accuracy};
        if (view.waitForMe) { view.here=me; view.waitForMe=false; }
        render();
      },failed,{enableHighAccuracy:true,timeout:15000,maximumAge:10000});
    } catch(e) { failed(e); }
  }
  async function lookupAll(signal) {
    const todo=view.jobs.filter(o=>cached(o)===null).sort((a,b)=>(slaEnd(a)||9e15)-(slaEnd(b)||9e15));
    let count=0;
    for (const o of todo) {
      if (signal.aborted || count>=MAX_LOOKUPS) return;
      if (cached(o)!==null) continue;
      count++;
      const {key,q}=o.lookup;
      try {
        const url='https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=20&countrycodes=tr&accept-language=tr&q='+encodeURIComponent(q);
        const res=await fetch(url,{signal,credentials:'omit',referrerPolicy:'strict-origin'});
        if (!res.ok) throw Error(res.status);
        const hits=await res.json();
        if (signal.aborted) return;
        if (!Array.isArray(hits)) throw Error('geocode');
        const hit=streetHit(hits,o);
        geo[key]=hit?{a:+hit.lat,o:+hit.lon,t:Date.now()}:{m:2,t:Date.now()};
        saveGeo(); render();
      } catch (e) {
        if (!signal.aborted) view.issue='Adres servisine ulaşılamadı. Kayıtlı sokaklar gösteriliyor.';
        return;
      }
      await new Promise(done=>setTimeout(done,1100));
    }
  }
  function onResize() { if (root) requestAnimationFrame(()=>{ if (root) showYandex(); }); }
  function close() {
    if (watchId != null) navigator.geolocation.clearWatch(watchId);
    if (me) document.dispatchEvent(new CustomEvent('ts-yakin',{detail:me}));
    watchId=null; me=null; meErr='';
    aborter?.abort(); aborter=null;
    clearInterval(view.timer);
    root.remove(); root=null;
    view.trigger?.focus({preventScroll:true}); view=null;
    document.removeEventListener('keydown',onKey);
    window.removeEventListener('resize',onResize); window.removeEventListener('message',onFrame);
  }
  function onKey(e) {
    if (e.key==='Escape') { e.preventDefault(); close(); return; }
    if (e.key!=='Tab') return;
    const nodes=[...root.querySelectorAll('input,button,a[href],iframe')].filter(b=>b.getClientRects().length);
    const first=nodes[0], last=nodes[nodes.length-1];
    if (!root.contains(document.activeElement)||document.activeElement===(e.shiftKey?first:last)) {
      e.preventDefault(); (e.shiftKey?last:first).focus();
    }
  }
  function prepare(o,hints) {
    o.no=String(o.no); o.icon=hints[o.no]?.icon||''; prepareLocation(o,hints[o.no]);
    prepareStreet(o);
  }
  // İş kartında adres açılınca Google ve Yandex düğmelerinin üstünde çıkan küçük harita: bu iş ortada ve büyük, yakındaki açık işler çevresinde.
  // Kendisi kaymaz (liste kaydırılırken parmak takılmasın); dokununca İş haritası aynı işte açılır.
  // Yandex'in üstteki ve sağdaki düğmeleri görünmesin diye çerçeve o yönlerde CUT kadar taşar. Yandex'in alttaki şeridi (FOOT) açık kalır.
  const MINI=220, CUT=50, FOOT=22;
  function mini(box,no) {
    box.querySelector('.ts-mini')?.remove();
    if (!box.classList.contains('ts-mapopen') || !preferredModeOn()) return;
    const hints=mapHints(), all=jobs(), o=all.find(j=>String(j.no)===no);
    all.forEach(j=>{ prepare(j,hints); j.pos=cached(j); j.rough=j.pos?null:rough(j); });
    const p=o&&spot(o);
    if (!p) return;
    const el=box.ownerDocument.createElement('div'); el.className='ts-mini';
    el.style.cssText='position:relative;overflow:hidden;height:'+MINI+'px;margin:8px 0 0;border-radius:12px;background:#e9efec';
    box.querySelector('.arow').before(el);
    const w=el.clientWidth, z=p.near||16, unit=360/(256*Math.pow(2,z));
    // İğnenin gövdesi, alttaki şeridin üstünde kalan alanın ortasına gelsin.
    const frame={z,lon:p.lon+(CUT/2-SHIFT)*unit,lat:p.lat+(CUT/2+SHIFT+14)*unit*Math.cos(p.lat*Math.PI/180)};
    // Yakın işler İş haritasındaki kuralla ayrılır, bu işin iğnesi yerinde kalır.
    const pins=all.filter(spot).map(j=>{
      const q=px(spot(j),frame,w+CUT,MINI+CUT), sel=j===o, y=q.y-CUT;
      return {o:j,sel,fix:sel,tx:q.x,ty:y,x:q.x,y:y-(sel?29.25:19.5)};
    }).filter(q=>q.tx>-12&&q.tx<w+12&&q.ty>0&&q.ty<MINI+12).sort((a,b)=>a.sel-b.sel);
    spread(pins,w,MINI);
    const draw=()=>'<svg aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;fill:#17332b;stroke:#17332b;stroke-width:1.4">'+pins.map(tether).join('')+'</svg>'+
      pins.map(q=>{ const s=q.sel?1.5:1; return '<span style="position:absolute;left:'+(q.x-16*s).toFixed(1)+'px;top:'+(q.y-16*s).toFixed(1)+'px;width:'+32*s+'px;height:'+38*s+'px;filter:drop-shadow(0 1px 2px #0007)">'+pinSVG(q.o,'map').replace('<svg ','<svg width="100%" height="100%" ')+'</span>'; }).join('');
    const src=WIDGET+new URLSearchParams({lang:'tr_TR',ll:frame.lon.toFixed(6)+','+frame.lat.toFixed(6),z})+'#ts-map';
    el.innerHTML='<iframe title="Yandex Haritalar" referrerpolicy="no-referrer" allow="geolocation \'none\'" tabindex="-1" src="'+esc(src)+'" style="position:absolute;left:0;top:-'+CUT+'px;width:calc(100% + '+CUT+'px);height:'+(MINI+CUT)+'px;border:0"></iframe>'+
      '<button type="button" aria-label="İş haritasında aç" title="İş haritasında aç" style="position:absolute;inset:0 0 '+FOOT+'px;width:100%;height:auto;min-height:0;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;overflow:hidden;cursor:pointer">'+draw()+'</button>'+
      (o.pos?.route?'':'<small style="position:absolute;left:8px;top:8px;padding:3px 8px;border-radius:8px;background:#fff;color:#17332b;font:700 11px/16px system-ui;pointer-events:none">'+esc(o.pos?o.pos.label||'Yaklaşık yer':'Yaklaşık · '+p.label.replace(' gösteriliyor',''))+'</small>');
    const button=el.querySelector('button');
    button.onclick=e=>{ e.stopPropagation(); open(); if (view?.jobs.some(j=>j.no===no) && view.sel!==no) select(no); };
    loadShapes(all,()=>{ button.innerHTML=draw(); });
  }
  window.tsMiniMap=mini;
  // Bulunulan yere en yakın açık iş, uzaklığı ne olursa olsun. Uzaklık haritadakiyle aynı hesaptır (yol için kuş uçuşu × 1,3).
  // Yeri kesin olmayan iş geride tutulur (sokağı bilinen 100 m, mahallesi bilinen 500 m); yalnız ilçesi bilinen iş sayılmaz.
  // Konum kaydedilmez, hiçbir yere gönderilmez. old: önceki sonuç; sonuç yoksa null.
  function nearest(p,old) {
    if (p.accuracy>3000) return old||null;
    const hints=mapHints(); let best=null;
    for (const o of jobs()) {
      prepare(o,hints);
      const q=cached(o)||rough(o);
      if (!q || q.near===13) continue;
      const m=km(p,q)*1000, mah=q.near===15, end=slaEnd(o)||Infinity;
      // Yakın iki işte sıra gidip gelmesin: önceki iş kayırılır. Aynı uzaklıkta süresi önce biten öndedir.
      const rank=m+(q.route?0:mah?500:100)-(old?.no===o.no?Math.max(50,m*.1,p.accuracy>150?p.accuracy:0):0);
      if (!best || rank<best.rank || rank===best.rank && end<best.end) best={no:o.no,m,mah,rank,end,tam:!!q.route};
    }
    if (!best) return null;
    const step=best.mah?500:best.m<1000?10:100;
    return {no:best.no,m:Math.max(step,Math.round(best.m/step)*step),tam:best.tam};
  }
  window.tsNearest=nearest;
  function open() {
    if (root || !preferredModeOn()) return;
    css();
    view={list:[],stops:[],picked:new Set(),sel:null,jobs:jobs(),filter:'all',lookup:true,trigger:document.activeElement,
      sort:['route','near','sla'].find(s=>s===localStorage.getItem('ts_map_sort'))||'route'};
    live=fails<2 && localStorage.getItem('ts_map_live')==='1';
    const hints=mapHints();
    view.jobs.forEach(o=>{
      prepare(o,hints);
      o.search=fold([o.no,o.isy,o.adr,o.street,o.ilce,o.branch,o.tip].join(' '));
    });
    root=document.createElement('div'); root.id='ts-map'; root.setAttribute('role','dialog');
    root.setAttribute('aria-modal','true'); root.setAttribute('aria-label','İş haritası');
    root.innerHTML=`
      <div class="h"><div><b>Yandex · İş haritası</b><small class="status"></small></div><button type="button" class="x" aria-label="Kapat">×</button></div>
      <div class="body">
        <div class="tools"><input type="search" class="find" autocomplete="off" aria-label="İş, adres veya ilçe ara" placeholder="İş, adres veya ilçe ara"><button type="button" class="loc">◎ Konumum</button></div>
        <div class="filters"><button type="button" data-filter="all">Tümü <span></span></button><button type="button" data-filter="urgent" title="SLA aşılmış veya 2 saatten az kalmış">Acil <span></span></button><button type="button" data-filter="bank">Banka <span></span></button><button type="button" data-filter="missing">Yeri belirsiz <span></span></button></div>
        <button type="button" class="ya-resolve" hidden>Yandex ile eşleştir</button>
        <div class="notice ya-status" role="status"></div>
        <div class="notice ya-wait" role="status"></div>
        <div class="workspace"><div class="canvas">
          <div class="yandex" hidden><div class="ya-frame"></div><span class="me" hidden></span><div class="pins"></div><div class="ya-tools"><button type="button" class="ya-back" hidden></button><button type="button" class="ya-wide" hidden></button><button type="button" class="ya-free" hidden>Haritayı oynat</button></div></div>
          <div class="ya-info" hidden><span class="ya-caption" role="status"></span><a class="ya-link" target="_blank" rel="noopener noreferrer"></a></div>
          <div class="acts" hidden><button type="button" class="draw"></button><button type="button" class="choose" aria-pressed="false">Durak seç</button></div>
        </div><div>
          <div class="sort" role="group" aria-label="Sıralama"><button type="button" data-sort="route">Gidiş sırası</button><button type="button" data-sort="near">En yakın</button><button type="button" data-sort="sla">SLA</button></div>
          <div class="rows"></div>
          <div class="notice estimate">Listedeki yol ve süre tahminidir (30 km/sa). Rotayı çizince Yandex trafiğe göre hesaplar.</div>
          <a class="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">Sokak verileri © OpenStreetMap katkıcıları</a>
        </div></div>
      </div>`;
    document.body.appendChild(root);
    root.querySelector('.x').onclick=close;
    root.querySelector('.x').focus({preventScroll:true});
    function filter() { reset(); view.sel=null; render(); }
    root.querySelector('.loc').onclick=()=>{
      if (view.here) { filter(); return; }
      reset(); view.sel=null; view.here=me; view.waitForMe=!me;
      locate(); render();
    };
    root.querySelector('.find').oninput=filter;
    root.querySelector('.draw').onclick=drawRoute;
    root.querySelector('.choose').onclick=()=>{ view.picking=!view.picking; view.route=null; if (view.picking) view.sel=null; render(); };
    root.querySelector('.ya-back').onclick=()=>{
      const keep=view.roam||view.searchAddress?view.sel:null;
      reset(); view.sel=keep; view.again=true; render();
    };
    root.querySelector('.ya-wide').onclick=()=>{ view.wide=!view.wide; render(); };
    // Yalnız canlı harita yokken: Yandex'in kendi haritası ve düz iğneleri.
    root.querySelector('.ya-free').onclick=()=>{ view.roam=true; render(); };
    root.addEventListener('click',e=>{
      const b=e.target.closest('button'); if (!b || !root) return;
      const d=b.dataset;
      if (d.filter) { view.filter=d.filter; view.wide=false; view.again=true; filter(); }
      else if (d.sort) { view.sort=d.sort; try { localStorage.setItem('ts_map_sort',d.sort); } catch(e) {} view.route=null; render(); }
      else if (d.pick) { if (!view.picked.delete(d.pick)) view.picked.add(d.pick); render(); }
      else if (d.job) select(d.job);
      else if (d.search!=null) { const on=!view.searchAddress; reset(); view.searchAddress=on; render(); }
      else if (d.open!=null && /^\d+$/.test(view.sel) && typeof window.__tdkOpen==='function') {
        const no=view.sel;
        close();
        window.__tdkOpen(no);
      }
    });
    document.addEventListener('keydown',onKey); window.addEventListener('resize',onResize); window.addEventListener('message',onFrame);
    render(); locate(); loadShapes();
    view.timer=setInterval(render,30000);
    aborter=new AbortController();
    const signal=aborter.signal;
    lookupAll(signal).finally(()=>{
      if (signal.aborted) return;
      view.lookup=false;
      render();
    });
  }
  document.addEventListener('ts-map-found',e=>{
    if (!root || typeof e.detail!=='string') return;
    // '*': 07 Yandex listelerini yeniden okudu.
    const hints=mapHints(), every=e.detail==='*';
    let changed=every;
    for (const o of view.jobs) if (every||o.no===e.detail) {
      o.icon=hints[o.no]?.icon||o.icon;
      if (applyPoint(o,hints[o.no]?.point)) changed=true;
    }
    if (changed) render();
    loadShapes();
  });
  document.addEventListener('ts-map-open', open);
})();
// En yakın iş listenin en üstünde durur (liste: nearNow). Yalnız telefonda ve liste ekrandayken, dakikada bir konuma bakılır.
(function tsNearJob(){
  if(window.top!==window||!/SapIsEmriDownloadAndList\.aspx/i.test(location.pathname)||!/Android|iPhone|Mobile/.test(navigator.userAgent)||!navigator.geolocation)return;
  const ASK='ts-yakin-soru',OK='ts-yakin-izin',SON='ts-yakin-son';let busy=false,seen=0;
  const get=(b,k)=>{try{return b.getItem(k);}catch{return null;}},set=(b,k,v)=>{try{v?b.setItem(k,v):b.removeItem(k);}catch{}};
  // Sayfa yenilenince sıra değişip geri gelmesin: son sonuç (iş no ve uzaklık, konum değil) sekmede 10 dakika saklanır.
  try{const s=JSON.parse(get(sessionStorage,SON));if(s&&Date.now()-s.t<600000){seen=s.t;window.tsYakin={no:s.no,m:s.m,tam:s.tam};}}catch{}
  const put=y=>{window.tsYakin=y;set(sessionStorage,SON,y&&JSON.stringify({no:y.no,m:y.m,tam:y.tam,t:seen}));};
  const found=c=>{seen=Date.now();put(window.tsNearest(c,window.tsYakin));};
  const ask=async o=>{const {coords:c}=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,no,o));set(sessionStorage,OK,'1');found({lat:c.latitude,lon:c.longitude,accuracy:c.accuracy});};
  document.addEventListener('ts-yakin',e=>found(e.detail));
  async function look(){
    if(busy||document.hidden||!preferredModeOn()||document.getElementById('ts-map'))return;
    busy=true;
    try{
      const state=await navigator.permissions?.query({name:'geolocation'}).then(s=>s.state,()=>''),day=new Date().toDateString();
      if(state==='denied')return put(null);
      // İzin kalıcı verilmediyse günde bir kez sorulur.
      if(state!=='granted'&&!get(sessionStorage,OK)){if(get(localStorage,ASK)===day)return;set(localStorage,ASK,day);}
      // İlk açılışta önce hazır ya da kaba konumla sıralanır, uydu konumu gelince düzeltilir.
      if(!seen)try{await ask({enableHighAccuracy:false,timeout:6000,maximumAge:600000});}catch(e){if(e&&e.code===1)throw e;}
      await ask({enableHighAccuracy:true,timeout:20000,maximumAge:20000});
    }catch(e){
      if(e&&e.code===1)set(sessionStorage,OK,'');
      if(Date.now()-seen>600000)put(null);
    }finally{busy=false;}
  }
  setTimeout(look,1500);setInterval(look,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)look();});
})();
// Aşağıdaki modüller ana kapsamın dışında: mod tercihi buradan okunur (önceden ReferenceError ile hiç çalışmıyorlardı).
function preferredModeOn(){try{return window.__tsPreferredModeOn?window.__tsPreferredModeOn():true;}catch(e){return true;}}
// Günlük kapatılan işler: üstte ortada geçiş (Kapattığım işler | Teknoser sorgulama), Bugün / Dün / Tarih,
// sayfa açılınca tarihler bugün, listelemede ölçülen süreye göre ilerleme göstergesi, satıra dokununca servis formu (yeni sekme).
(function tsClosedToday(){
  if(!/\/SAPIncidentTechinicanClose\.aspx$/i.test(location.pathname)||!preferredModeOn())return;
  const fold=s=>String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/ı/g,'i').replace(/[^a-z]/g,'');
  const SF=no=>'https://teknodesk.teknosergroup.com/TEKNODESK/SAPCONTENT/popup/pages/popupPrintServiceForm.aspx?bildirimno='+encodeURIComponent(no);
  const DUR='ts-gk-sure',PEND='ts-gk-bekle';
  const pad=n=>String(n).padStart(2,'0');
  const trDate=d=>pad(d.getDate())+'.'+pad(d.getMonth()+1)+'.'+d.getFullYear();
  function searchBtn(){
    return [...document.querySelectorAll('input[type=submit],input[type=button],input[type=image],button,a')].find(el=>el.getClientRects().length&&!el.closest('#ts-gk-bar')&&/^(ara|sorgula|listele|getir|filtrele|search)/.test(fold(el.value||el.textContent||el.title||el.alt)));
  }
  // Tarih alanları: Telerik RadDatePicker (varsa istemci API'si) ya da düz metin kutusu; sıra: başlangıç, bitiş.
  function dateFields(){
    const pick=[...document.querySelectorAll('.RadPicker')].filter(p=>!p.closest('#ts-gk-bar')&&p.getClientRects().length&&p.querySelector('.rcCalPopup,[id$="_dateInput"]'));
    if(pick.length>=2)return pick.slice(0,2).map(p=>({picker:p,input:p.querySelector('input[id$="_dateInput"]')||p.querySelector('input[type=text]')}));
    const box=[...document.querySelectorAll('input[type=text],input[type=date],input:not([type])')].filter(i=>!i.closest('#ts-gk-bar')&&i.getClientRects().length&&(/tarih|date/i.test(i.id+' '+i.name)||/^\d{2}\.\d{2}\.\d{4}/.test(i.value)));
    return box.slice(0,2).map(i=>({picker:null,input:i}));
  }
  function setDate(f,d){
    const id=f.picker&&(f.picker.id||'').replace(/_wrapper$/,'');
    try{const c=id&&window.$find&&window.$find(id);if(c&&c.set_selectedDate){c.set_selectedDate(d);return true;}}catch(e){}
    const i=f.input;if(!i)return false;
    const v=i.type==='date'?d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()):trDate(d);
    i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));i.dispatchEvent(new Event('blur',{bubbles:true}));
    const hidden=f.picker&&f.picker.querySelector('input[type=hidden][id$="_ClientState"]');void hidden;
    return true;
  }
  function setRange(d){const fs=dateFields();if(fs.length<2)return false;setDate(fs[0],d);setDate(fs[1],d);return true;}
  function sameDay(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();}
  // İlerleme göstergesi: son ölçülen listeleme sürelerinin ortalaması (yoksa 8 sn).
  function expected(){let a=[];try{a=JSON.parse(localStorage.getItem(DUR)||'[]');}catch(e){}return a.length?Math.round(a.reduce((s,x)=>s+x,0)/a.length):8000;}
  function record(ms){if(ms<300||ms>120000)return;let a=[];try{a=JSON.parse(localStorage.getItem(DUR)||'[]');}catch(e){}a.push(ms);a=a.slice(-6);try{localStorage.setItem(DUR,JSON.stringify(a));}catch(e){}}
  let timer=0;
  function loading(on){
    let o=document.getElementById('ts-gk-load');
    if(!on){clearInterval(timer);if(o)o.remove();return;}
    if(!o){
      o=document.createElement('div');o.id='ts-gk-load';o.setAttribute('role','status');
      o.innerHTML='<div class="t">Listeleniyor…</div><div class="b"><i></i></div><div class="s"></div>';
      document.body.append(o);
    }
    const exp=expected(),t0=Date.now(),bar=o.querySelector('i'),s=o.querySelector('.s');
    clearInterval(timer);
    const tick=()=>{const el=Date.now()-t0,p=el<exp?el/exp*90:90+Math.min(9,(el-exp)/exp*20);bar.style.width=p.toFixed(1)+'%';s.textContent=Math.ceil(el/1000)+' sn · genelde ~'+Math.round(exp/1000)+' sn';};
    tick();timer=setInterval(tick,200);
  }
  function list(){
    const b=searchBtn();if(!b)return;
    try{sessionStorage.setItem(PEND,String(Date.now()));}catch(e){}
    loading(true);
    b.click();
  }
  function quick(day){try{sessionStorage.setItem('ts-gk-day',String(day));}catch(e){}document.querySelectorAll('#ts-gk-bar .days button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.d===String(day))));const d=new Date();d.setDate(d.getDate()-day);if(setRange(d))setTimeout(list,150);else alert('Tarih alanları bulunamadı.');}
  function style(){
    if(document.getElementById('ts-gk-css'))return;
    const st=document.createElement('style');st.id='ts-gk-css';
    st.textContent=`
#ts-gk-bar{display:flex;flex-direction:column;align-items:center;gap:8px;margin:8px 8px 10px;padding:10px;border-radius:14px;background:#1d282e;border:1px solid #36484a;box-sizing:border-box}
#ts-gk-bar .seg{display:flex;width:100%;max-width:420px;padding:3px;border-radius:12px;background:#121a1e;gap:3px}
#ts-gk-bar .seg button{flex:1 1 0;min-height:44px;border:0;border-radius:10px;background:transparent;color:#cfe3dc;font:800 14px system-ui}
#ts-gk-bar .seg button[aria-pressed=true]{background:#25785a;color:#fff}
#ts-gk-bar .days{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%;max-width:420px}
#ts-gk-bar .days button{min-height:46px;border-radius:12px;border:1px solid #3b4b52;background:#26333a;color:#e6f1ec;font:800 15px system-ui}
#ts-gk-bar .days button:active{transform:scale(.98)}
#ts-gk-bar .days button[aria-pressed=true]{background:#25785a!important;border-color:#25785a!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
#ts-gk-bar .warn{width:100%;max-width:420px;box-sizing:border-box;padding:8px 10px;border-radius:10px;background:#3b1d22;border:1px solid #f87171;color:#fecaca;font:750 13.5px system-ui;text-align:center}
html[data-ts-theme=light] #ts-gk-bar .warn{background:#fff1f2;color:#7f1d1d}
html[data-ts-theme=light] #ts-gk-bar{background:#fff;border-color:#c6dbd2}
html[data-ts-theme=light] #ts-gk-bar .seg{background:#e6f0ec}
html[data-ts-theme=light] #ts-gk-bar .seg button{color:#17332b}
html[data-ts-theme=light] #ts-gk-bar .seg button[aria-pressed=true]{background:#2f7d61;color:#fff}
html[data-ts-theme=light] #ts-gk-bar .days button{background:#fff;border:1.5px solid #8fb8a6;color:#17332b;box-shadow:0 1px 2px #17332b14}
html[data-ts-theme=light] #ts-gk-bar{border-color:#a9c7b9!important;box-shadow:0 1px 3px #17332b12}
html[data-ts-theme=light] #ts-gk-bar .seg{background:#dcebe4!important;border:1px solid #a9c7b9}
html[data-ts-theme=light] #ts-gk-bar .seg button{color:#17332b!important;-webkit-text-fill-color:#17332b!important}
html[data-ts-theme=light] #ts-gk-bar .seg button[aria-pressed=true]{color:#fff!important;-webkit-text-fill-color:#fff!important}
html[data-ts-theme=light] body #tk-ops#tk-ops{background:#fff!important;background-image:none!important;border-bottom:1px solid #c6dbd2!important}
html[data-ts-theme=light] body #tk-ops#tk-ops :is(strong,output,div,span,h1,h2){color:#17332b!important;-webkit-text-fill-color:#17332b!important}
html[data-ts-theme=light] body [data-ts-gk-site=search]{background:#fff!important;color:#17332b!important}
html[data-ts-theme=light] body [data-ts-gk-site=search] :is(input,.riTextBox){background:#fff!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important;border:1px solid #8fb8a6!important}
#ts-gk-load{position:fixed;left:12px;right:12px;top:50%;transform:translateY(-50%);z-index:2147483400;padding:16px;border-radius:16px;background:#1d282e;color:#eaf5f1;border:1px solid #36484a;box-shadow:0 14px 40px rgba(0,0,0,.45);font:700 15px system-ui;text-align:center}
#ts-gk-load .b{height:10px;margin:12px 0 8px;border-radius:6px;background:#121a1e;overflow:hidden}
#ts-gk-load .b i{display:block;height:100%;width:0;border-radius:6px;background:linear-gradient(90deg,#2f8f6a,#7dd3a8);transition:width .2s linear}
#ts-gk-load .s{font:600 12.5px system-ui;color:#9fc3b8}
html[data-ts-theme=light] #ts-gk-load{background:#fff;color:#17332b;border-color:#c6dbd2}
html[data-ts-theme=light] #ts-gk-load .b{background:#e6f0ec}
html[data-ts-theme=light] #ts-gk-load .s{color:#4d6b60}
@media (prefers-reduced-motion:reduce){#ts-gk-load .b i{transition:none}}
html,body,form{height:auto!important;max-height:none!important;touch-action:auto!important}
/* Yalnız html kayar: body kaydırma kutusu olursa sitenin overscroll-behavior:none kuralı parmakla kaydırmayı kilitliyor. */
html{overflow-x:hidden!important;overflow-y:auto!important}html:not(#_) body,html:not(#_) body form{overflow:visible!important}
body{position:static!important;pointer-events:auto!important}
[data-ts-gk-site=""]{display:none!important}
html.ts-gk-mine [data-ts-gk-hide],html.ts-gk-mine [data-ts-gk-site],html.ts-gk-mine #ts-gk-list,html.ts-gk-mine #ts-gk-bar .days{display:none!important}
html.ts-gk-mine body :is([data-ts-gk-hide],[data-ts-gk-site]):not(#ts-gk-bar):not(#ts-gk-mine-host):not(#tk-ops):not(#tdk-topnav):not(#ts-ops-switch){display:none!important}
#ts-gk-list{display:flex;flex-direction:column;gap:10px;margin:10px 8px 90px}
#ts-gk-list .cnt{font:800 13px system-ui;color:#9fc3b8;margin:0 4px}
#ts-gk-list .card{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center;padding:12px;border-radius:14px;background:#1d282e;border:1px solid #36484a;color:#eaf5f1;-webkit-text-fill-color:currentColor;text-decoration:none}
#ts-gk-list .t{font:800 16px/1.25 system-ui;overflow-wrap:anywhere}
#ts-gk-list .m{grid-column:1;font:650 13px/1.35 system-ui;color:#9fc3b8;overflow-wrap:anywhere}
#ts-gk-list .d{grid-column:1;display:flex;flex-wrap:wrap;gap:4px 10px;font:600 12px/1.35 system-ui;color:#9fc3b8}
#ts-gk-list .go{grid-column:2;grid-row:1/span 3;display:flex;align-items:center;min-height:44px;padding:0 12px;border-radius:12px;background:#16a34a;color:#fff;-webkit-text-fill-color:#fff;font:800 14px system-ui;white-space:nowrap}
html body #ts-gk-list#ts-gk-list .go{background-color:#15803d!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
html[data-ts-theme=light] #ts-gk-list .card{background:#fff;border-color:#c6dbd2;color:#17332b}
html[data-ts-theme=light] #ts-gk-list .m,html[data-ts-theme=light] #ts-gk-list .d,html[data-ts-theme=light] #ts-gk-list .cnt{color:#4d6b60}
`;
    (document.head||document.documentElement).append(st);
  }
  // Sitenin "Kapanma Tarihi" bölümü: Benim listem sekmesinde gizlenir (Teknoser sekmesinde görünür).
  function markSearch(){
    const f=dateFields()[0];const i=f&&(f.picker||f.input);if(!i)return;
    const box=i.closest('fieldset,.portlet,.panel,.box,.card')||i.closest('table');if(box&&!box.closest('#ts-gk-bar,#ts-gk-list'))box.setAttribute('data-ts-gk-site','search');
    for(const e of document.querySelectorAll('span,label,td,div,h1,h2,h3,h4,legend')){if(e.childElementCount===0&&/^kapanmatarihi/.test(fold(e.textContent))&&!e.closest('#ts-gk-bar,#tk-ops'))e.setAttribute('data-ts-gk-site','search');}
  }
  function bar(){
    if(document.getElementById('ts-gk-bar'))return;
    style();
    const w=document.createElement('section');w.id='ts-gk-bar';w.setAttribute('aria-label','Günlük kapatılan işler');
    w.innerHTML='<div class="seg" role="group"><button type="button" data-v="site" aria-pressed="true">Teknoser</button><button type="button" data-v="mine" aria-pressed="false">Benim listem</button></div>'+
      '<div class="days"><button type="button" data-d="0">Bugün</button><button type="button" data-d="1">Dün</button><button type="button" data-d="tarih">Tarih</button></div>';
    w.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>tab(b.dataset.v));
    try{const pd=+sessionStorage.getItem(PEND)||0,dd=sessionStorage.getItem('ts-gk-day');w.querySelectorAll('.days button').forEach(b=>b.setAttribute('aria-pressed',String(!!pd&&Date.now()-pd<120000&&b.dataset.d===dd)));}catch(e){}
    w.querySelectorAll('.days button').forEach(b=>b.onclick=()=>{
      if(b.dataset.d==='tarih'){const f=dateFields()[0];const el=f&&(f.picker||f.input);if(el){el.scrollIntoView({block:'center'});const btn=f.picker&&f.picker.querySelector('.rcCalPopup');if(btn)btn.click();else f.input&&f.input.focus();}return;}
      quick(+b.dataset.d);
    });
    try{const st=window.tsClosedMineStats&&window.tsClosedMineStats();if(st){const mb=w.querySelector('[data-v=mine]');mb.textContent='Benim listem ('+st.today+')';if(st.unup){const n=document.createElement('div');n.setAttribute('role','alert');n.textContent='Bugün servis formu yüklenmeyen '+st.unup+' iş var';n.className='warn';w.append(n);}}}catch(e){}
    const head=document.getElementById('tk-ops')||document.getElementById('ts-plain-head');
    if(head&&head.parentNode)head.after(w);else if(document.body)document.body.prepend(w);else return;
    let pend=0,fromMenu=0;try{pend=+sessionStorage.getItem(PEND)||0;fromMenu=+sessionStorage.getItem('ts-gunluk-ara')||0;}catch(e){}
    markSearch();
    tab(!(fromMenu&&Date.now()-fromMenu<60000)&&pend&&Date.now()-pend<120000?'site':'mine',1);
  }
  // Sayfa açılınca: tarihler boşsa / bugünden farklıysa bugün yap (listeleme yalnız menüden gelince veya düğmeyle).
  let autoDone=false;
  function autoToday(){
    if(autoDone)return;const fs=dateFields();if(fs.length<2)return;autoDone=true;
    let pend=0;try{pend=+sessionStorage.getItem(PEND)||0;}catch(e){}
    if(pend)return; // listeleme sonrası dönüş: seçili tarihleri bozma
    const now=new Date();const v=fs.map(f=>(f.input&&f.input.value)||'');
    if(!v.every(x=>x.startsWith(trDate(now))))setRange(now);
  }
  function menuSearch(){
    let t=0;try{t=+sessionStorage.getItem('ts-gunluk-ara')||0;}catch{}
    if(!t||Date.now()-t>60000)return;
    try{sessionStorage.removeItem('ts-gunluk-ara');}catch{}
    const fs=dateFields();if(fs.length>=2)setRange(new Date());
  }
  function finishMeasure(){
    let t=0;try{t=+sessionStorage.getItem(PEND)||0;sessionStorage.removeItem(PEND);}catch(e){}
    if(t&&Date.now()-t<120000)record(Date.now()-t);
    loading(false);
  }
  // Sitenin tablosu gizlenir (DOM'da kalır), kayıtlar kendi kaydırılabilir kart listemizde gösterilir.
  let sig='';
  function rows(){
    const recs=[];const grids=new Set();
    document.querySelectorAll('table tr').forEach(tr=>{
      if(tr.closest('#ts-gk-bar,#ts-gk-list,#ts-closed-mine')||tr.querySelector('th'))return;
      const cells=[...(tr.cells||[])];
      const hit=cells.map(c=>(c.textContent||'').trim().match(/^0{2,4}\d{8,10}$/)).find(Boolean);if(!hit)return;
      const table=tr.closest('table');grids.add(table);
      const hr=[...table.querySelectorAll('tr')].find(r=>r.querySelector('th'));
      const heads=hr?[...hr.cells].map(c=>(c.textContent||'').trim()):[];
      const no=hit[0],f=[];
      cells.forEach((c,i)=>{const v=(c.textContent||'').replace(/\s+/g,' ').trim();if(v&&v!==no&&!c.querySelector('input,select'))f.push([heads[i]||'',v]);});
      recs.push({no,f});
    });
    const s=recs.map(r=>r.no).join(',');
    // Teknoser'de "Bugün" listelenen işler Benim listem'e de eklenir (normal akışta kapatılanlar kaybolmasın).
    try{const df=dateFields()[0],dm=df&&df.input&&String(df.input.value).match(/(\d{2})\.(\d{2})\.(\d{4})/),qd=dm?new Date(+dm[3],+dm[2]-1,+dm[1],12):null;if(recs.length&&qd&&window.tsRememberClosed){const mm=JSON.parse(localStorage.getItem('ts-closed-mine')||'{}')||{};recs.forEach(r=>{if(mm[r.no]||mm[r.no.replace(/^0+/,'')])return;const nm=(r.f.find(p=>/isyeri|musteri|unvan|firma/.test(fold(p[0])))||r.f.find(p=>/[a-zçğıöşü]{3}/i.test(p[1])&&!/^\d/.test(p[1]))||['',''])[1];window.tsRememberClosed(r.no,nm,'teknoser');});const m2=JSON.parse(localStorage.getItem('ts-closed-mine')||'{}')||{};recs.forEach(r=>{const x=m2[r.no];if(x&&x.src==='teknoser'&&new Date(x.t).toDateString()!==qd.toDateString()&&Date.now()-x.t<120000)x.t=qd.getTime();});localStorage.setItem('ts-closed-mine',JSON.stringify(m2));}}catch(e){}
    grids.forEach(t=>t.setAttribute('data-ts-gk-site',''));
    const sb=dateFields()[0];const st=sb&&sb.input&&sb.input.closest('table');if(st)st.setAttribute('data-ts-gk-site','search');
    let list=document.getElementById('ts-gk-list');
    if(!recs.length){if(list)list.remove();sig='';return;}
    if(list&&s===sig)return;sig=s;
    if(!list){list=document.createElement('section');list.id='ts-gk-list';list.setAttribute('aria-label','Kapatılan işler');}
    const barEl=document.getElementById('ts-gk-bar');
    const grid=[...grids][0];
    if(grid&&grid.parentNode&&list.previousElementSibling!==grid)grid.after(list);else if(!list.isConnected&&barEl)barEl.after(list);
    list.replaceChildren();
    const cnt=document.createElement('div');cnt.className='cnt';cnt.textContent=recs.length+' iş';list.append(cnt);
    const pick=(r,re)=>{const x=r.f.find(p=>re.test(fold(p[0])));return x?x[1]:'';};
    recs.forEach(r=>{
      const name=pick(r,/isyeri|musteri|unvan|firma/)||(r.f.find(p=>/[a-zçğıöşü]{3}/i.test(p[1])&&!/^\d/.test(p[1]))||['',''])[1];
      const a=document.createElement('a');a.className='card';a.href=SF(r.no);a.target='_blank';a.rel='noopener';
      const t=document.createElement('div');t.className='t';t.textContent=name||r.no;
      const m=document.createElement('div');m.className='m';
      m.textContent=[r.no,pick(r,/terminal/)?'Terminal '+pick(r,/terminal/):'',pick(r,/saat|tarih|zaman/)].filter(Boolean).join(' · ');
      const d=document.createElement('div');d.className='d';
      r.f.filter(p=>p[1]!==name&&!/terminal|saat|tarih|zaman/.test(fold(p[0]))).slice(0,4).forEach(p=>{const e=document.createElement('span');e.textContent=(p[0]?p[0]+': ':'')+p[1];d.append(e);});
      const b=document.createElement('span');b.className='go';b.textContent='🖨 Servis formu';
      a.append(t,m,d,b);list.append(a);
    });
  }
  function hideRest(on){
    document.querySelectorAll('[data-ts-gk-hide]').forEach(e=>e.removeAttribute('data-ts-gk-hide'));if(!on)return;
    const KEEP='#ts-gk-bar,#ts-gk-mine-host,header,nav,.navbar,#tdk-topnav,#ts-plain-head';
    const prune=el=>{for(const s of el.children){if(s.matches(KEEP+',script,style,link,noscript'))continue;const cs=getComputedStyle(s);if(cs.position==='fixed'||cs.position==='sticky'||cs.display==='none')continue;if(s.querySelector(KEEP))prune(s);else s.setAttribute('data-ts-gk-hide','');}};
    prune(document.body);
  }
  function tab(v,auto){
    // Teknoser sekmesi kendiliğinden listelemez: Bugün / Dün / Tarih ile yüklenir.
    markSearch();
    const mine=v==='mine';
    document.documentElement.classList.toggle('ts-gk-mine',mine);
    document.querySelectorAll('#ts-gk-bar .seg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)));
    let host=document.getElementById('ts-gk-mine-host');
    if(mine){
      if(!host){host=document.createElement('section');host.id='ts-gk-mine-host';document.getElementById('ts-gk-bar').after(host);}
      host.replaceChildren();const h=host;setTimeout(()=>{if(window.tsShowClosedMine&&h.isConnected)window.tsShowClosedMine(h);},0);
    }else if(host)host.remove();
    hideRest(mine);
    try{sessionStorage.setItem('ts-gk-tab',v);}catch(e){}
  }
  function run(){bar();autoToday();menuSearch();rows();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
  window.addEventListener('load',()=>{run();finishMeasure();},{once:true});
  // AJAX ile listelenirse ölçüm isteğin bitişinde.
  const hook=()=>{try{const m=window.Sys&&Sys.WebForms&&Sys.WebForms.PageRequestManager.getInstance();if(m&&!m.__tsGk){m.__tsGk=1;m.add_endRequest(()=>{finishMeasure();autoDone=true;rows();bar();});}}catch(e){}};
  window.addEventListener('load',hook,{once:true});hook();
  let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;rows();bar();if(document.documentElement.classList.contains('ts-gk-mine'))hideRest(true);});}).observe(document.documentElement,{childList:true,subtree:true});
})();
// Servis formu yüklenmeyen işler uyarı penceresi (popupposinfirmation): kart görünümü.
(function tsPosInfo(){
  if(!/popupposinfirmation\.aspx/i.test(location.pathname)||!preferredModeOn())return;
  const css=`html,body{background:#eef4f1!important;margin:0!important;color:#17302a!important;font-family:system-ui,sans-serif!important}
body>form,body>div,form>div{max-width:560px!important;margin:0 auto!important;padding:14px!important;box-sizing:border-box!important;border:0!important;box-shadow:none!important;background:transparent!important}
:is(h1,h2,h3,.title,[id*=lblBaslik i]){font:800 20px/1.3 system-ui!important;color:#17302a!important;text-align:left!important;margin:6px 0 10px!important;letter-spacing:.2px}
:is(span,div,p,font)[style*="red" i],font[color]{display:block!important;background:#fff4e0!important;color:#8a4b00!important;border:1px solid #f3c27a!important;border-radius:12px!important;padding:10px 12px!important;font:700 15px/1.4 system-ui!important;text-align:left!important;margin:0 0 12px!important}
table{width:100%!important;border-collapse:separate!important;border-spacing:0 8px!important;border:0!important;background:transparent!important}
table th,table tr:first-child>td:not(:has(img,input,a)){background:transparent!important;border:0!important;color:#5b6f68!important;font:800 12px system-ui!important;text-transform:uppercase;text-align:left!important;padding:2px 10px!important}
table td{background:#fff!important;border:1px solid #d5e3dd!important;border-width:1px 0!important;color:#17302a!important;font:800 16px system-ui!important;padding:12px 10px!important;text-align:left!important;white-space:nowrap!important;font-variant-numeric:tabular-nums}
table td:first-child{border-left-width:1px!important;border-radius:12px 0 0 12px!important;width:52px!important;text-align:center!important}
table td:last-child{border-right-width:1px!important;border-radius:0 12px 12px 0!important}
table td img,table td input[type=image]{width:30px!important;height:30px!important}
:is(input[type=button],input[type=submit],button,a.btn){display:block!important;width:100%!important;min-height:48px!important;margin:16px 0 0!important;border:0!important;border-radius:12px!important;background:#16a34a!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:800 16px system-ui!important;opacity:1!important;cursor:pointer}
#tk-mode-fallback,#tdk-kart-btn{display:none!important}
html,body{min-height:100%!important;height:auto!important;overflow-x:hidden!important}
body *{max-width:100%!important;box-sizing:border-box!important}
:is(h1,h2,h3,h4,.title,[id*=lblBaslik i],[id*=Baslik i]){font:800 18px/1.3 system-ui!important;text-align:center!important;margin:4px 0 8px!important;padding:0!important;color:#17302a!important;-webkit-text-fill-color:#17302a!important}
:is(span,div,p,font,h2,h3,h4)[style*="red" i],font[color]{text-align:center!important}
table td:last-child{text-align:center!important;width:64px!important}
table th:last-child,table tr:first-child>td:last-child:not(:has(img,input,a)){text-align:center!important;white-space:normal!important}
input[data-ts-tamam]{font-size:16px!important}
html body [data-ts-pi=title][data-ts-pi=title]{display:block!important;font:800 19px/1.3 system-ui!important;color:#17302a!important;-webkit-text-fill-color:#17302a!important;text-align:center!important;margin:4px 0 10px!important;padding:0!important;width:100%!important;letter-spacing:.2px!important}
html body [data-ts-pi=note][data-ts-pi=note]{display:block!important;background:#fff4e0!important;color:#8a4b00!important;-webkit-text-fill-color:#8a4b00!important;border:1px solid #f3c27a!important;border-radius:12px!important;padding:10px 12px!important;font:700 15px/1.4 system-ui!important;text-align:center!important;margin:0 0 12px!important;width:100%!important}
html body [data-ts-pi=note] *{color:inherit!important;-webkit-text-fill-color:inherit!important;font:inherit!important;display:inline!important;margin:0!important;padding:0!important;background:none!important;border:0!important}
body :is(div,form,table){min-height:0!important}`;
  // Kullanıcı isteği: bu pencerede yalnız "Servis Formu Yüklemesi Bekleyen Çağrılar" görünür.
  // Çağrı açıklaması, malzeme listesi, ÖKC bilgilendirmesi vb. görünmeden kendiliğinden Tamam'lanır.
  // Karar verilene kadar sayfa gizli (eski görünüm parlamasın); 2,5 sn içinde karar yoksa gösterilir.
  const hide=document.createElement('style');hide.id='ts-posinfo-wait';hide.textContent='html{visibility:hidden!important;background:'+((()=>{try{return (document.documentElement.dataset.tsTheme||localStorage.getItem('teknoser-theme'))==='dark'?'#14191f':'#eef4f1';}catch(_){return '#eef4f1';}})())+'!important}';(document.head||document.documentElement).append(hide);
  const reveal=()=>hide.remove();setTimeout(reveal,2500);
  const norm=x=>String(x||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]/g,'');
  const autoInfo=()=>{
    if(document.documentElement.dataset.tsAutoInfo)return true;
    const t=norm(document.body?document.body.textContent:'');
    if(!t)return false;
    if(/servisformuyukleme|bekleyencagri/.test(t)){reveal();return true;}
    if(!/teknoserbilgilendirme/.test(t)){reveal();return true;}
    const cands=[...document.querySelectorAll('input[type=button],input[type=submit],button,a')].filter(x=>x.getClientRects().length&&!x.closest('.tdk-info-toggle,#tk-mode-fallback,#tdk-kart-btn'));
    const b=cands.find(x=>/^(tamam|ok|kapat)$/.test(norm(x.value||x.textContent)))||cands.find(x=>x.matches('input[type=button],input[type=submit],button')&&!norm(x.value||x.textContent));
    if(!b)return false;
    document.documentElement.dataset.tsAutoInfo='1';
    // Site Tamam'da iş emrini açıp pencereyi kapatıyor; sayfa tam yüklenmeden basılırsa yalnız kapanabiliyor.
    const go=()=>setTimeout(()=>{try{b.click();}catch(e){reveal();}},500);
    if(document.readyState==='complete')go();else window.addEventListener('load',go,{once:true});
    setTimeout(reveal,4000);
    return true;
  };
  let attempts=0;
  const tryAuto=()=>{
    if(!preferredModeOn() || ++attempts>16)return reveal();
    if(!autoInfo())setTimeout(tryAuto,120);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tryAuto,{once:true});else tryAuto();
  const st=document.createElement('style');st.id='ts-posinfo';st.textContent=css;(document.head||document.documentElement).append(st);
  // Yazısı boş düğme (site yalnız arka plan resmi koyuyor) "Tamam" yazılı görünsün; ON/OFF düğmesi bu pencerede kaldırılır.
  const fix=()=>{document.querySelectorAll('input[type=button],input[type=submit],button').forEach(b=>{if(!String(b.value||b.textContent||'').trim()){if(b.tagName==='INPUT')b.value='Tamam';else b.textContent='Tamam';b.setAttribute('data-ts-tamam','');b.style.setProperty('background-image','none','important');}});document.querySelectorAll('#tk-mode-fallback').forEach(x=>x.remove());
    // Başlık ve kırmızı açıklama sitede h etiketi/stil özniteliği olmadan gelebilir: metinden bulunur (en içteki öğe).
    const leaf=re=>[...document.body.querySelectorAll('*')].filter(e=>!/^(SCRIPT|STYLE|TABLE|TBODY|TR|FORM|HTML|BODY)$/.test(e.tagName)&&re.test(e.textContent.replace(/\s+/g,' '))&&e.textContent.length<160).pop();
    const t=leaf(/TEKNOSER\s*B[İI]LG[İI]LEND[İI]RME/i);if(t&&!t.closest('table'))t.setAttribute('data-ts-pi','title');
    const n=leaf(/Servis Formu Y[üu]klemesi.*Listesi/i)||leaf(/Servis Formu Y[üu]klemesi/i);if(n&&!n.closest('table'))n.setAttribute('data-ts-pi','note');};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix,{once:true});else fix();
})();
// Kapattığım işler (localStorage 'ts-closed-mine'): 02'de betikle kapatılan işler + iş listesinden kaybolan işler.
// Kayıt: {t, src:'kapat'|'kayboldu', name, term, durum, printed}. Menü: "Kapattığım işler"; günlük kapatılan işler sayfasında da geçiş düğmesi.
(function tsClosedMine(){
  if(window.top!==window)return;
  var KEY='ts-closed-mine',SEEN='ts-open-seen',DAYS=7,MAX=300;
  var SF=function(no){return 'https://teknodesk.teknosergroup.com/TEKNODESK/SAPCONTENT/popup/pages/popupPrintServiceForm.aspx?bildirimno='+encodeURIComponent(no);};
  function read(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
  function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function prune(m){var now=Date.now();var ks=Object.keys(m).filter(function(k){return m[k]&&now-m[k].t<DAYS*86400000;}).sort(function(a,b){return m[b].t-m[a].t;}).slice(0,MAX);var o={};ks.forEach(function(k){o[k]=m[k];});return o;}
  window.tsRememberClosed=function(no,name,src,extra){
    no=String(no||'').trim();if(!/^\d{6,14}$/.test(no))return;
    var m=read(KEY)||{},old=m[no];
    if(old&&old.src==='kapat'&&src==='kayboldu')return;
    if(src&&src!=='kayboldu'){var nc=read('ts-not-closed')||{};if(nc[no]){delete nc[no];write('ts-not-closed',nc);}}
    var r={t:Date.now(),src:src||'kapat',name:String(name||(old&&old.name)||'').slice(0,80),term:(old&&old.term)||'',durum:(old&&old.durum)||'',printed:(old&&old.printed)||0,tip:(old&&old.tip)||'',bank:(old&&old.bank)||'',mc:(old&&old.mc)||''};
    if(old&&old.nf)r.nf=old.nf;
    if(extra)Object.keys(extra).forEach(function(k){if(extra[k])r[k]=String(extra[k]).slice(0,80);});
    m[no]=r;write(KEY,prune(m));
  };
  // Servis formu sayfasında yazdırma yapılınca "Yazdırıldı" işaretlenir.
  if(/popupPrint(POS)?ServiceForm\.aspx/i.test(location.pathname)){
    var pno=new URLSearchParams(location.search).get('bildirimno')||'';
    var mark=function(){var m=read(KEY)||{};var k=Object.keys(m).find(function(x){return x.replace(/^0+/,'')===String(pno).replace(/^0+/,'');});if(k){m[k].printed=Date.now();write(KEY,m);}};
    window.addEventListener('afterprint',mark);
    // Kapanış bilgisi servis formundan okunur (Durum Detay sonradan değişebildiği için oradan alınmaz).
    // Formda alanlar "Etiket :" span'i ve ardından gelen düz metin olarak durur.
    var tries=0,readForm=function(){
      var pairs={},docs=[document];try{[].forEach.call(document.querySelectorAll('iframe'),function(f){try{if(f.contentDocument)docs.push(f.contentDocument);}catch(e){}});}catch(e){}
      docs.forEach(function(d){[].forEach.call(d.querySelectorAll('#printerGenerator span,#divServisForm span'),function(s){var l=(s.textContent||'').trim(),n=s.nextSibling;if(/:\s*$/.test(l)&&n&&n.nodeType===3){var v=n.textContent.trim();if(v)pairs[l.replace(/\s*:\s*$/,'')]=v;}});});
      var ls=Object.keys(pairs);if(!ls.length){if(++tries<40)setTimeout(readForm,500);return;}
      var get=function(re,not){var k=ls.find(function(l){return re.test(l)&&!(not&&not.test(l));});return k?pairs[k]:'';};
      var m=read(KEY)||{};var k=Object.keys(m).find(function(x){return x.replace(/^0+/,'')===String(pno).replace(/^0+/,'');});if(!k)return;
      var r=m[k],term=get(/terminal/i,/model|marka|seri/i),name=get(/iş\s*yeri adı|işyeri|unvan/i),durum=get(/sonuç|sonuc|durum|kapanış|kapanis|yapılan işlem|işlem tipi|islem tipi/i,/tarih|saat/i);
      if(term)r.term=term.slice(0,40);if(name&&!r.name)r.name=name.slice(0,80);if(durum){r.durum=durum.slice(0,80);r.fromForm=1;}
      write(KEY,m);
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',readForm,{once:true});else readForm();
    try{var mq=window.matchMedia('print');mq.addListener&&mq.addListener(function(e){if(!e.matches)mark();});}catch(e){}
  }
  // Yükleme bilgisi 03 Servis Formu modülünün hatırladığı anahtardan okunur (bildirim no, sıfırlı/sıfırsız).
  function uploaded(no){try{return [no,no.replace(/^0+/,'')].some(function(n){return localStorage.getItem('tdk_service_form_added_559_'+n)==='1';});}catch(e){return false;}}
  // Kapanış türü: Durum Detay metninden. Olumsuz ifade varsa sorunlu; durum bilinmiyorsa (listeden kaybolan) belirsiz.
  function kind(r){var d=String(r.durum||'').toLocaleLowerCase('tr');if(!d)return '';return /iptal|yapılama|yapilama|ulaşılama|ulasilama|olumsuz|başarısız|basarisiz|red|ret\b|eksik|arıza|ariza|kabul etme|istemiyor|bulunama|kapalı|kapali|sorun/.test(d)?'sorunlu':'basarili';}
  // Form istemeyen sorunlu kapama (02 tsFormless): nf artıysa form gerekmez, eksik form sayılmaz.
  function formless(r){return !!r&&r.nf>0;}
  // Kapandığı kanıtlı mı? Betikle kapatılan iş kapanmış sayılır; listeden kaybolan iş ise yalnız servis formu yüklendiyse (çift teyit).
  // Yalnız listeden kaybolan iş (randevu girilmiş, başka teknisyene geçmiş olabilir) ayrı tutulur; kullanıcı "Kapattım" derse sayılır.
  // Randevu girilen işler ('ts-not-closed', 02 yazar) hiç gösterilmez.
  function notClosed(){var n=read('ts-not-closed')||{};return n;}
  // Kart alt bilgisi: banka (kendi renginde) ve iş tipi (Kurulum, Gerialım...). Eski kayıtta yoksa iş listesi önbelleğinden tamamlanır.
  var BKC={'İŞB':['İş Bankası','#0b5cad'],'ISB':['İş Bankası','#0b5cad'],'GAR':['Garanti BBVA','#00a65a'],'DEN':['DenizBank','#00a3e0'],'ZKB':['Ziraat Katılım','#c8102e'],'FNS':['QNB Finansbank','#7b2d8b'],'QNB':['QNB','#7b2d8b'],'ZRT':['Ziraat Bankası','#e30613'],'YKB':['Yapı Kredi','#2b3990'],'YK':['Yapı Kredi','#2b3990'],'AKB':['Akbank','#e31e24'],'VAK':['VakıfBank','#9c6b00'],'VKF':['VakıfBank','#9c6b00'],'HALK':['Halkbank','#d71920'],'HLK':['Halkbank','#d71920'],'TEB':['TEB','#006b63'],'ING':['ING','#ff6200'],'KVT':['Kuveyt Türk','#00843d'],'KUV':['Kuveyt Türk','#00843d'],'ALB':['Albaraka','#c8102e'],'ODE':['Odeabank','#7a1b3e'],'SEK':['Şekerbank','#00599c'],'FIB':['Fibabanka','#e00034'],'VKT':['Vakıf Katılım','#b08400'],'EMK':['Emlak Katılım','#5c2d91'],'TFK':['Türkiye Finans','#1f6f43']};
  function jobMeta(no,r){
    var tip=r.tip||'',bank=r.bank||'',mc=r.mc||'';
    if(!tip||!bank){var all=read('isemri_v1')||{};var o=Object.keys(all).map(function(k){return all[k];}).find(function(x){return x&&String(x.no).trim()===no;});if(o){tip=tip||String(o.tip||'');bank=bank||String(o.mus||'');mc=mc||String(o.mc||'');}}
    var keys=[bank,String(mc).split(/[_ -]/).pop()].map(function(v){return String(v||'').toLocaleUpperCase('tr').replace(/\s/g,'');}).filter(Boolean);
    var hit=null;keys.some(function(k){hit=BKC[k]||BKC[k.slice(0,4)]||BKC[k.slice(0,3)]||BKC[k.slice(0,2)];return !!hit;});
    return {tip:tip.trim(),bank:hit?hit[0]:bank.trim(),color:hit?hit[1]:''};
  }
  function metaRow(no,r,el){
    var mt=jobMeta(no,r);if(!mt.tip&&!mt.bank)return null;
    var row=el('div','display:flex;flex-wrap:wrap;gap:5px;margin-top:5px');
    if(mt.bank)row.append(el('span','padding:2px 8px;border-radius:7px;background:'+(mt.color||'#6b7d86')+';color:#fff;-webkit-text-fill-color:#fff;font:800 11.5px system-ui',mt.bank));
    if(mt.tip)row.append(el('span','padding:2px 8px;border-radius:7px;background:rgba(127,127,127,.16);border:1px solid rgba(127,127,127,.35);font:800 11.5px system-ui',mt.tip));
    return row;
  }
  function isReal(m,no,nc){var r=m[no];if(!r||(nc||notClosed())[no])return false;return r.src!=='kayboldu'||uploaded(no);}
  window.tsClosedMineStats=function(){var m=read(KEY)||{},t=new Date().toDateString(),o={today:0,unup:0},nc=notClosed();Object.keys(m).forEach(function(no){if(isReal(m,no,nc)&&new Date(m[no].t).toDateString()===t){o.today++;if(!uploaded(no)&&!formless(m[no]))o.unup++;}});return o;};
  // Listeden kaybolan işler (yalnız iş listesi sayfasında; liste temizlenirse veya yarım yüklenirse sayılmaz).
  if(/SapIsEmriDownloadAndList\.aspx/i.test(location.pathname)&&preferredModeOn()){
    var check=function(){
      var all=read('isemri_v1');if(!all||typeof all!=='object')return;
      var cur={},info={},xi={};Object.keys(all).forEach(function(id){var o=all[id];if(o&&o.no&&o.st!=='done'){var k=String(o.no).trim();cur[k]=String(o.isy||o.mus||'').trim();info[k]=String(o.trm||'').trim();xi[k]={tip:String(o.tip||'').trim(),bank:String(o.mus||'').trim(),mc:String(o.mc||'').trim()};}});
      var n=Object.keys(cur).length,prev=read(SEEN)||{},pn=Object.keys(prev).length,pt=read(SEEN+'-t')||{},px=read(SEEN+'-x')||{};
      if(!n)return; // liste boş/temizlendi: karşılaştırma yok
      var gone=Object.keys(prev).filter(function(no){return !(no in cur);});
      if(gone.length&&!(gone.length>5&&n<pn*0.5))gone.forEach(function(no){var x=px[no]||{};window.tsRememberClosed(no,prev[no],'kayboldu',{term:pt[no],tip:x.tip,bank:x.bank,mc:x.mc});});
      // Betikle "tamamlandı" işaretlenen işler de kapattıklarım sayılır.
      Object.keys(all).forEach(function(id){var o=all[id];if(o&&o.no&&o.st==='done'){var m=read(KEY)||{};if(!m[String(o.no).trim()])window.tsRememberClosed(o.no,o.isy||o.mus,'kayboldu',{term:o.trm,tip:o.tip,bank:o.mus,mc:o.mc});}});
      write(SEEN,cur);write(SEEN+'-t',info);write(SEEN+'-x',xi);
    };    setTimeout(check,5000);setInterval(check,30000);
    document.addEventListener('visibilitychange',function(){if(!document.hidden)check();});
  }
  // İş listesinde bugün kapatılan işler ve yüklenmeyen servis formu düğmesi: TEKNOSER ON/OFF düğmesinin hemen üstünde, iki modda da görünür.
  if(/SapIsEmriDownloadAndList\.aspx/i.test(location.pathname)){
    var chip=function(){
      var st=window.tsClosedMineStats&&window.tsClosedMineStats();if(!st||!document.body)return;
      var b=document.getElementById('ts-closed-chip');
      if(!b){b=document.createElement('button');b.id='ts-closed-chip';b.type='button';b.onclick=function(){window.tsShowClosedMine();};
        b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:66px;white-space:nowrap;z-index:2147483646;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid #36484a;background:#1d282e;color:#eaf5f1;font:800 14px system-ui;box-shadow:0 6px 18px rgba(0,0,0,.35)';
        document.body.append(b);}
      b.hidden=!st.unup;b.style.display=st.unup?'':'none';var t='⚠ '+st.unup+' servis formu yüklenmedi';if(b.textContent!==t)b.textContent=t;
      b.style.borderColor=st.unup?'#f87171':'#36484a';
    };
    setTimeout(chip,1500);setInterval(chip,30000);
    // TEKNOSER ON iken: ON/OFF düğmesi havada değil, iş listesinin en altında (liste bitince). Günlük uyarı düğmesi yüzen kalır.
    var tail=function(){
      var box=document.getElementById('tdk-box'),fr=box&&box.querySelector('iframe'),doc=null;
      try{doc=fr&&fr.contentDocument;}catch(e){}
      var list=doc&&doc.getElementById('list'),root=document.documentElement;
      if(!list){root.removeAttribute('data-ts-tail');return;}
      var t=doc.getElementById('ts-tail');
      if(!t){
        t=doc.createElement('div');t.id='ts-tail';
        t.style.cssText='display:flex;flex-direction:column;align-items:center;gap:10px;padding:18px 12px 26px;margin:6px 0 0;border-top:1px solid #36484a55';
        var s=doc.createElement('button');s.type='button';s.className='ts-tail-mode';s.setAttribute('role','switch');s.setAttribute('aria-checked','true');
        s.style.cssText='display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:1px solid #48665f;background:#1c2b30;color:#eaf5f3;-webkit-text-fill-color:#eaf5f3;font:750 13px system-ui;letter-spacing:.04em;cursor:pointer';
        s.innerHTML='<span>TEKNOSER</span><span style="font-weight:900;color:#9ce9c7;-webkit-text-fill-color:#9ce9c7">ON</span><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#90dfbc"></i>';
        s.onclick=function(){var b=document.getElementById('tdk-kart-btn')||document.getElementById('tk-mode-fallback');if(b)b.click();};
        t.append(s);
      }
      if(t.previousElementSibling!==list||t.parentNode!==list.parentNode)list.after(t);
      if(!root.hasAttribute('data-ts-tail'))root.setAttribute('data-ts-tail','');
      if(!document.getElementById('ts-tail-css')){var css=document.createElement('style');css.id='ts-tail-css';css.textContent='html[data-ts-tail]:has(#tdk-box) #tdk-kart-btn{display:none!important}html[data-ts-tail]:has(#tdk-box) #ts-closed-chip{bottom:14px!important}';document.head.append(css);}
    };
    setInterval(tail,1000);
  }
  // Liste penceresi
  window.tsShowClosedMine=function(host,sel){if(host)host.replaceChildren();
    document.getElementById('ts-closed-mine')?.remove();
    var m=prune(read(KEY)||{}),nc=notClosed(),all=Object.keys(m).filter(function(no){return !nc[no];}).sort(function(a,b){return m[b].t-m[a].t;});
    var ks=all.filter(function(no){return isReal(m,no,nc);}),gone=all.filter(function(no){return !isReal(m,no,nc);});
    var light=document.documentElement.getAttribute('data-ts-theme')==='light';
    var C=light?{bg:'#eaf2ee',card:'#fff',ink:'#17332b',mut:'#36574b',line:'#a9c7b9',tag:'#dcebe4'}:{bg:'#141c20',card:'#1d282e',ink:'#eaf5f1',mut:'#9fc3b8',line:'#36484a',tag:'#26333a'};
    var el=function(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e;};
    var w=el('div','position:fixed;inset:0;z-index:2147483500;background:'+C.bg+';color:'+C.ink+';overflow:auto;-webkit-overflow-scrolling:touch;font:600 15px/1.35 system-ui;padding:0 0 24px');
    w.id='ts-closed-mine';w.setAttribute('role','dialog');w.setAttribute('aria-label','Günlük kapatılan işler');
    var today=new Date().toDateString(),selD=sel||today,tk=ks.filter(function(no){return new Date(m[no].t).toDateString()===selD;});
    var ok=tk.filter(function(no){return kind(m[no])==='basarili';}).length,bad=tk.filter(function(no){return kind(m[no])==='sorunlu';}).length,unk=tk.length-ok-bad;
    var unup=tk.filter(function(no){return !uploaded(no)&&!formless(m[no]);});
    var head=el('div','position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:10px 12px;background:#2f7d61;color:#fff');
    var h=el('strong','flex:1;font:800 17px system-ui','Günlük kapatılan işler');
    var x=el('button','min-height:44px;padding:0 16px;border:0;border-radius:12px;background:#fff;color:#17332b;font:800 15px system-ui','Kapat');x.type='button';x.onclick=function(){w.remove();};
    head.append(h,x);w.append(head);
    // Gün seçimi: son 7 gün (bugün varsayılan), her günün iş sayısıyla.
    var days=el('div','display:flex;gap:6px;overflow-x:auto;padding:12px 12px 0;-webkit-overflow-scrolling:touch');days.setAttribute('role','tablist');
    for(var i=0;i<DAYS;i++){(function(i){var d=new Date();d.setDate(d.getDate()-i);var ds=d.toDateString(),c=ks.filter(function(no){return new Date(m[no].t).toDateString()===ds;}).length,on=ds===selD;
      var b=el('button','flex:none;min-height:44px;padding:4px 12px;border-radius:12px;border:1px solid '+(on?'#2f7d61':C.line)+';background:'+(on?'#2f7d61':C.card)+';color:'+(on?'#fff':C.ink)+';font:800 13px/1.2 system-ui;text-align:center',null);
      b.type='button';b.setAttribute('aria-pressed',String(on));b.append(el('div','',i===0?'Bugün':i===1?'Dün':d.toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',weekday:'short'})),el('div','font:700 11.5px system-ui;opacity:.8',c+' iş'));
      b.onclick=function(){window.tsShowClosedMine(host,ds);};days.append(b);})(i);}
    w.append(days);
    // Bugünün özeti
    var sum=el('div','display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:8px;margin:12px');
    [[selD===today?'Bugün kapatılan':'Kapatılan',tk.length,light?'#1e40af':C.ink,'#dbeafe','#3b82f6'],['Başarılı',ok,light?'#15803d':'#7ee2b8','#dcfce7','#16a34a'],['Sorunlu',bad,light?'#b91c1c':'#ff9e94','#fee2e2','#dc2626']].forEach(function(s){
      var c=el('div','padding:10px;border-radius:14px;background:'+(light?s[3]:C.card)+';border:'+(light?'2px solid '+s[4]:'1px solid '+C.line)+';text-align:center');
      c.append(el('div','font:900 26px/1.1 system-ui;color:'+s[2],String(s[1])),el('div','font:700 12px system-ui;color:'+C.mut,s[0]));sum.append(c);
    });
    w.append(sum);
    if(unk)w.append(el('p','margin:-4px 12px 8px;color:'+C.mut+';font:600 12.5px system-ui',unk+' işin kapanış türü henüz bilinmiyor: servis formu açılınca formdan okunur.'));
    if(unup.length){
      var warn=el('div','margin:4px 12px 10px;padding:10px 12px;border-radius:14px;background:'+(light?'#fff1f2':'#3b1d22')+';border:1px solid #f87171;color:'+(light?'#7f1d1d':'#fecaca')+';font:750 14px/1.35 system-ui');
      warn.setAttribute('role','alert');
      warn.textContent='Servis formu yüklenmeyen '+unup.length+' iş: '+unup.map(function(no){return m[no].name||no;}).join(', ');
      w.append(warn);
    }
    if(!tk.length)w.append(el('p','margin:16px 12px',ks.length?'Bu gün için kayıt yok.':'Henüz kayıt yok.'));
    var lastDay='';
    tk.forEach(function(no){
      var r=m[no],d=new Date(r.t),day=d.toDateString();
      if(day!==lastDay){lastDay=day;w.append(el('div','margin:14px 14px 4px;color:'+C.mut+';font:800 13px system-ui',day===today?'Bugün':d.toLocaleDateString('tr-TR',{day:'2-digit',month:'long',weekday:'long'})));}
      var card=el('div','display:flex;align-items:center;gap:10px;margin:8px 12px;padding:10px 12px;border-radius:14px;background:'+C.card+';border:1px solid '+C.line);
      var info=el('div','flex:1;min-width:0');
      info.append(el('div','font:800 16px/1.25 system-ui;overflow-wrap:anywhere',r.name||no));
      info.append(el('div','color:'+C.mut+';font:600 13px/1.4 system-ui;overflow-wrap:anywhere',[r.term?'Terminal '+r.term:'',d.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}),no].filter(Boolean).join(' · ')));
      var mr=metaRow(no,r,el);if(mr)info.append(mr);
      var tags=el('div','display:flex;flex-wrap:wrap;gap:5px;margin-top:6px');
      var tag=function(t,c){tags.append(el('span','padding:2px 8px;border-radius:999px;background:'+C.tag+';border:1px solid '+c+';color:'+c+';font:800 11.5px system-ui',t));};
      var k=kind(r);if(k)tag(k==='sorunlu'?'Sorunlu':'Başarılı',k==='sorunlu'?'#dc2626':'#16a34a');
      if(r.printed)tag('Yazdırıldı',light?'#1d4ed8':'#93c5fd');
      uploaded(no)?tag('Servis formu yüklendi','#16a34a'):formless(r)?tag('Servis formu gerekmez',C.mut):tag('Servis formu yüklenmedi',light?'#b45309':'#fbbf24');
      if(r.src==='kayboldu')tag('Listeden kayboldu',C.mut);if(r.src==='teknoser')tag('Teknoser kaydı',C.mut);
      if(r.durum)info.title=r.durum;
      info.append(tags);
      var a=el('a','flex:none;display:flex;align-items:center;min-height:44px;padding:0 14px;border-radius:12px;background:#16a34a;color:#fff;-webkit-text-fill-color:#fff;font:800 14px system-ui;text-decoration:none;white-space:nowrap','🖨 Yazdır');
      a.href=SF(no);a.target='_blank';a.rel='noopener';
      card.append(info,a);w.append(card);
    });
    // Listeden çıkan ama kapandığı belli olmayan işler: sayılmaz; kullanıcı onaylarsa kapatılanlara geçer.
    var gd=gone.filter(function(no){return new Date(m[no].t).toDateString()===selD;});
    if(gd.length){
      w.append(el('div','margin:18px 14px 4px;color:'+C.mut+';font:800 13px system-ui','Listeden çıkan işler · sayılmadı'));
      w.append(el('p','margin:0 14px 6px;color:'+C.mut+';font:600 12.5px/1.4 system-ui','Randevu girilmiş ya da başka teknisyene geçmiş olabilir. Sen kapattıysan "Kapattım" de; değilse "Gizle".'));
      // Hepsi için tek seferde: Kapattım / Gizle. Yanlış dokunmaya karşı ikinci dokunuşta uygulanır.
      if(gd.length>1){
        var bulk=el('div','display:flex;gap:8px;margin:6px 12px 4px');
        var both=function(label,bg,fg,bd,apply){var b=el('button','flex:1;min-height:42px;padding:0 10px;border:'+bd+';border-radius:10px;background:'+bg+';color:'+fg+';-webkit-text-fill-color:'+fg+';font:800 13px system-ui',label);b.type='button';
          var armed=false,tm;b.onclick=function(){if(!armed){armed=true;b.textContent='Emin misin? Tekrar dokun';tm=setTimeout(function(){armed=false;b.textContent=label;},3500);return;}clearTimeout(tm);apply();window.tsShowClosedMine(host,sel);};return b;};
        bulk.append(
          both('Hepsini kapattım ('+gd.length+')','#16a34a','#fff','0',function(){var mm=read(KEY)||{};gd.forEach(function(no){if(mm[no])mm[no].src='kapat';});write(KEY,mm);}),
          both('Hepsini gizle','transparent',C.ink,'1px solid '+C.line,function(){var n=notClosed();gd.forEach(function(no){n[no]={t:Date.now(),why:'gizle'};});write('ts-not-closed',n);})
        );
        w.append(bulk);
      }
      gd.forEach(function(no){var r=m[no];
        var card=el('div','display:flex;align-items:center;gap:8px;margin:6px 12px;padding:8px 10px;border-radius:12px;border:1px dashed '+C.line+';opacity:.9');
        var info=el('div','flex:1;min-width:0');info.append(el('div','font:750 14.5px/1.25 system-ui;overflow-wrap:anywhere',r.name||no),el('div','color:'+C.mut+';font:600 12px system-ui',[r.term?'Terminal '+r.term:'',no].filter(Boolean).join(' · ')));var mr2=metaRow(no,r,el);if(mr2)info.append(mr2);
        var yes=el('button','flex:none;min-height:40px;padding:0 10px;border:0;border-radius:10px;background:#16a34a;color:#fff;font:800 13px system-ui','Kapattım');yes.type='button';
        yes.onclick=function(){var mm=read(KEY)||{};if(mm[no]){mm[no].src='kapat';write(KEY,mm);}window.tsShowClosedMine(host,sel);};
        var no2=el('button','flex:none;min-height:40px;padding:0 10px;border:1px solid '+C.line+';border-radius:10px;background:transparent;color:'+C.ink+';font:800 13px system-ui','Gizle');no2.type='button';
        no2.onclick=function(){var n=notClosed();n[no]={t:Date.now(),why:'gizle'};write('ts-not-closed',n);window.tsShowClosedMine(host,sel);};
        card.append(info,yes,no2);w.append(card);});
    }
    if(host){w.id='ts-closed-mine-inline';w.style.position='static';w.style.inset='auto';w.style.overflow='visible';w.style.background='transparent';w.style.zIndex='auto';w.style.paddingBottom='90px';head.remove();host.append(w);}
    else document.body.append(w);
  };
})();
// SLA uyarısı: iş listesi açıkken SLA bitişine 60/30/5 dk kala bildirim + titreşim. Anahtar bitiş saatini içerir; SLA/randevu değişirse uyarılar yeni saate kayar.
(function tsSlaAlerts(){
  if(!/SapIsEmriDownloadAndList\.aspx/i.test(location.pathname)||!preferredModeOn())return;
  var KEY='ts-sla-fired',TH=[60,30,5];
  function read(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
  function ask(){try{if(window.Notification&&Notification.permission==='default')Notification.requestPermission();}catch(e){}}
  document.addEventListener('click',ask,{once:true,capture:true});
  // Bark: üye işyeri adı, iş türü ve SLA süresi gider (ad yoksa bildirim no). Anahtar yoksa hiçbir şey gönderilmez.
  window.tsPush=function(title,message,kind,icon){var t='';try{t=localStorage.getItem('ts-bark')||'';}catch(e){}if(!t)return;tsBark(t,title,message,kind,icon,true);};
  // Başlık telefonda tek satır: uzun ad kısalır ki "SLA 60 dk" görünsün; tam ad o zaman metne yazılır.
  function shortName(n){n=String(n||'').trim();if(n.length<=20)return n;var c=n.slice(0,19),i=c.lastIndexOf(' ');return c.slice(0,i>8?i:19).replace(/[\s.,&\/-]+$/,'')+'…';}
  function fullName(n){n=String(n||'').trim();return n.length>20?'🏪 '+n+'\n':'';}
  function typeText(tip){
    var t=String(tip||'').trim(),k=t.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
    return t?(/banka|sube/.test(k)?'🏦':/ariza/.test(k)?'🔧':/degisim/.test(k)?'🔄':/geri ?alim|sokum|iptal/.test(k)?'📤':/kurulum/.test(k)?'📥':'📋')+' '+t:'';
  }
  // Bildirim simgesi: işlerin hepsi aynı listedense o listenin simgesi, karışıksa boş (T harfi). red: SLA'nın kırmızı zemini.
  function jobIcon(l,red){try{var s=l.map(function(o){var x=window.tsListIcon(o);return red?x.split(':')[0]+'-d32020':x.replace(':#','-');});return s.every(function(x){return x===s[0];})?s[0]:'';}catch(e){return '';}}
  function toast(msg){
    var t=document.createElement('div');t.setAttribute('role','alert');t.textContent=msg;
    t.style.cssText='position:fixed;left:12px;right:12px;bottom:16px;z-index:2147483600;padding:14px 16px;border-radius:14px;background:#fff7ed;color:#7c2d12;border:2px solid #fb923c;font:750 15px/1.35 system-ui;box-shadow:0 8px 24px #0003';
    t.onclick=function(){t.remove();};document.body.append(t);setTimeout(function(){t.remove();},20000);
  }
  function appointmentLine(r){return r.when+' · '+r.name+(r.okc?' · '+r.okc:'');}
  // Cumartesi: yarın Pazar, çalışılmıyor. Pazar ve Pazartesi 10:30'a kadar dolan işlere bugün randevu girilmeli.
  function sundayNotice(l,last){
    if(!l.length)return;
    var why='🛑 Yarın Pazar, çalışmıyorsun',top=last?'⏰ ':'📅 ',one=l.length===1&&l[0];
    try{if(window.Notification&&Notification.permission==='granted')new Notification('Randevu gir · Yarın Pazar',{body:l.map(appointmentLine).join('\n'),tag:'ts-pazar',renotify:true});}catch(e){}
    if(one)window.tsPush(top+shortName(one.name)+' · Randevu gir',fullName(one.name)+'⏳ SLA '+one.when+(one.okc?'\n💳 '+one.okc:'')+'\n'+why,'uyari');
    else for(var i=0;i<l.length;i+=6)window.tsPush(top+l.length+' iş · Randevu gir',why+'\n'+l.slice(i,i+6).map(function(r){return '⏳ '+appointmentLine(r);}).join('\n'),'uyari');
    try{navigator.vibrate&&navigator.vibrate([250,120,250]);}catch(e){}
  }
  function appointmentNotice(rows,last){
    var title='Randevu Önerisi',line=appointmentLine;
    suggested=rows.sort(function(a,b){return a.lim-b.lim;});checked=true;
    // Menüdeki sayı öteki sayfalarda da buradan okunur.
    try{localStorage.setItem('ts-randevu-adet',rows.length+' '+Date.now());}catch(e){}
    var fresh=rows.filter(function(r){return r.fresh&&!r.sunday;}),off=rows.filter(function(r){return r.sunday&&(r.fresh||last);});
    sundayNotice(off,last);
    if(fresh.length){
      var body=fresh.map(line).join('\n');
      try{if(window.Notification&&Notification.permission==='granted')new Notification(title,{body:body,tag:'ts-appointment-'+fresh[0].id});}catch(e){}
      // Bark GET adresi uzamasın. Hiçbir işi özetten düşürme.
      var one=fresh.length===1&&fresh[0];
      if(one)window.tsPush('📅 '+shortName(one.name)+' · '+title,fullName(one.name)+'⏳ SLA '+one.when+(one.okc?'\n💳 '+one.okc:''),'uyari');
      else for(var i=0;i<fresh.length;i+=6)window.tsPush('📅 '+title+' · '+fresh.length+' iş',fresh.slice(i,i+6).map(function(r){return '⏳ '+line(r);}).join('\n'),'uyari');
    }
    appointmentStrip(fresh.length+off.length>0);
  }
  // Üstteki şerit. × ile kapatılınca ☰ menüdeki "Randevu önerisi" açılana kadar gizli kalır; telefona giden bildirim sürer.
  // Pazar uyarısı bunun dışında: önceden kapatılmış şerit Cumartesi yeniden çıkar, o gün kapatılırsa gizli kalır.
  var HIDE='ts-randevu-gizle',suggested=[],checked=false;
  function appointmentStrip(open){
    var box=document.getElementById('ts-appointment'),search=document.getElementById('tdk-search'),hidden=false,sunday=suggested.some(function(r){return r.sunday;});
    try{var h=localStorage.getItem(HIDE);hidden=!!h&&(!sunday||h===new Date().toDateString());}catch(e){}
    if(!search||!suggested.length||hidden){if(box)box.remove();return;}
    if(!box){
      box=document.createElement('div');box.id='ts-appointment';box.className='tdk-keep';
      box.style.cssText='position:relative;flex:none;background:#192b2b;color:#edf9f5;border-bottom:1px solid #395552;font:600 13px/1.45 system-ui';
      var det=document.createElement('details'),head=document.createElement('summary'),list=document.createElement('div'),shut=document.createElement('button');
      head.style.cssText='box-sizing:border-box;min-height:44px;color:#98f1ce;padding:13px 52px 10px 12px;cursor:pointer;font-weight:750';
      list.style.cssText='max-height:20vh;overflow:auto;white-space:pre-line;overflow-wrap:anywhere;padding:0 12px 9px;line-height:1.7';
      shut.type='button';shut.title='Kapat';shut.setAttribute('aria-label','Randevu Önerisi şeridini kapat');
      shut.style.cssText='position:absolute;top:0;right:0;display:grid;place-items:center;width:48px;height:44px;min-height:0;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:#98f1ce;cursor:pointer';
      shut.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      var tint=document.createElement('style');tint.textContent='html[data-ts-theme=light] #ts-appointment>button{color:#14503a!important}';
      shut.onclick=function(){try{localStorage.setItem(HIDE,new Date().toDateString());}catch(e){}box.remove();};
      det.append(head,list);box.append(det,shut,tint);search.after(box);
    }
    var d=box.firstElementChild,text=suggested.map(appointmentLine).join('\n');
    if(d.lastElementChild.textContent!==text){
      d.firstElementChild.textContent='Randevu Önerisi · '+suggested.length+' iş'+(sunday?' · Yarın Pazar':'');
      d.lastElementChild.textContent=text;
    }
    if(open)d.open=true;
  }
  // Menüden açılır: kapatılmış şeridi geri getirir ve listesini gösterir.
  window.tsRandevu=function(){
    try{localStorage.removeItem(HIDE);}catch(e){}
    if(!checked)check();
    if(suggested.length)appointmentStrip(true);else alert('Şu an randevu önerilecek iş yok.');
  };
  // Randevu önerisi gün boyu çalışır; sınır her zaman sıradaki 10:30'dur (gece yarısı ertesi güne atlamaz).
  // Pazar çalışılmaz: Cumartesi 10:30'dan sonra sınır Pazartesi 10:30'dur (kullanıcı isteği, 2026-12-26). 09 randevu_ekle ve 11 kopru.js aynı kuralı kullanır.
  function nextMorning(now){var d=new Date(now);if(d.setHours(10,30,0,0)<=now)d.setDate(d.getDate()+1);if(d.getDay()===0)d.setDate(d.getDate()+1);return d.getTime();}
  // Gerialımın SLA'sı önemli değildir, randevu önerilmez; Yapı Kredi gerialımı önemlidir. Bankadan randevulu olan arıza sayılır.
  function plainReturn(o){
    var f=function(s){return String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/\s+/g,' ').trim();};
    return /geri ?alim/.test(f(o.tip))&&!/bankadan randevulu/.test(f(o.ac))&&!/^(?:ykb|yap)/.test(f(o.mus));
  }
  // ÖKC işlerinde (tür, banka veya cihaz kodunda OKC) randevu yalnız 09:30–20:00 arasında girilebilir.
  function isOkc(o){return /okc/.test([o.tip,o.mus,o.mc,o.mk,o.md].join(' ').toLocaleLowerCase('tr').replace(/ö/g,'o'));}
  function clockAt(t,h,m){return new Date(t).setHours(h,m,0,0);}
  function okcOpen(t){return t>=clockAt(t,9,30)&&t<clockAt(t,20,0);}
  // SLA bitmeden randevu girilebilecek son an: gece/sabah biten işte önceki 20:00. Bu an Pazar'a düşerse Cumartesi 20:00.
  function okcLimit(end,now){
    var t=okcLast(end),d=new Date(t);if(d.getDay()!==0)return t;
    d.setDate(d.getDate()-1);d.setHours(20,0,0,0);return d.getTime()>now?d.getTime():t;
  }
  function okcLast(end){
    if(end>=clockAt(end,20,0))return clockAt(end,20,0);
    if(end>clockAt(end,9,30))return end;
    var d=new Date(end);d.setDate(d.getDate()-1);return d.setHours(20,0,0,0);
  }
  function okcText(end,now){
    if(okcOpen(now))return okcLimit(end,now)<end?'ÖKC: randevuyu en geç 20:00\'de gir':'ÖKC';
    return okcLimit(end,now)>now?'ÖKC: randevu girişi 09:30\'da açılır':'ÖKC: randevu girişi kapalı (09:30–20:00)';
  }
  // 20:00'de giriş kapanmadan 60/30/5 dk kala, SLA'sı ertesi girişten önce dolacak ÖKC işleri tek bildirimde.
  function okcClosing(rows,th,left){
    if(!rows.length)return;
    var title='TEKNOSER · ÖKC randevu '+th+' dk',head='Randevu girişi '+left+' dk sonra kapanıyor (20:00)';
    var lines=rows.map(function(r){return r.name+' · SLA '+r.when;});
    try{if(window.Notification&&Notification.permission==='granted')new Notification(title,{body:head+'\n'+lines.join('\n'),tag:'ts-okc-close',renotify:true});}catch(e){}
    var top=rows.length===1?'🚨 '+shortName(rows[0].name)+' · ÖKC randevu '+th+' dk':'🚨 '+rows.length+' ÖKC işi · Randevu '+th+' dk';
    for(var i=0;i<lines.length;i+=6)window.tsPush(top,'🔒 '+head+'\n'+lines.slice(i,i+6).map(function(l){return '💳 '+l;}).join('\n'),'sla',jobIcon(rows.map(function(r){return r.job;}),true));
    try{navigator.vibrate&&navigator.vibrate([400,150,400,150,400]);}catch(e){}
    toast(head+' · '+rows.length+' ÖKC işi: '+rows.map(function(r){return r.name;}).join(', '));
  }
  function check(){
    var closing=[],closeTh=0,closeLeft=0;
    var all=read('isemri_v1')||{},fired=read(KEY)||{},now=Date.now(),changed=false;
    var day=new Date(now),suggest=preferredModeOn(),rows=[],saturday=day.getDay()===6;
    var midnight=day.setHours(24,0,0,0),cutoff=nextMorning(now),booked=suggest?read('ts-not-closed')||{}:{};
    Object.keys(fired).forEach(function(k){if(now-fired[k]>2*86400000){delete fired[k];changed=true;}});
    Object.keys(all).forEach(function(id){
      var o=all[id];if(!o||o.st==='done'||!o.se)return;
      var end=Number(o.se)+(o.he?0:86399000),left=(end-now)/60000;if(!(left>0))return;
      var okc=isOkc(o),waiting=o.st==='open'&&!booked[o.no||id];
      // Önceden randevu girilmiş işin yeni SLA'sı Pazar'a denk gelebilir: bir günden eski kayıt Pazar uyarısını durdurmaz.
      var sunday=saturday&&end>=midnight,old=sunday&&o.st==='open'&&now-(Number((booked[o.no||id]||{}).t)||0)>20*3600000;
      if(suggest&&end<=cutoff&&(waiting||old)&&!plainReturn(o)){
        var no=String(o.no||id),key='appointment:'+no+':'+end,at=new Date(end);
        var when=(end<midnight?'Bugün ':sunday?['Pazar ','Pazartesi '][at.getDay()]:'Yarın ')+String(at.getHours()).padStart(2,'0')+':'+String(at.getMinutes()).padStart(2,'0');
        // Giriş kapalıyken bildirilen ÖKC işi, saat açılınca bir kez daha bildirilir.
        var mark=okc&&!okcOpen(now)?key+':kapali':key,fresh=!fired[key]&&!fired[mark],lim=okc?okcLimit(end,now):end;
        var row={id:no,end:end,lim:lim,when:when,name:String(o.isy||o.mus||'').trim().slice(0,60)||no.replace(/^0+/,''),okc:okc?okcText(end,now):'',fresh:fresh,sunday:sunday,job:o};
        rows.push(row);
        if(fresh){fired[mark]=now;changed=true;}
        if(okc&&okcOpen(now)&&lim<end){
          var cl=(lim-now)/60000,ct=TH.filter(function(m){return cl<=m;}).pop(),ck=no+':'+lim+':okc:'+ct;
          if(ct!=null&&!fired[ck]){fired[ck]=now;changed=true;closing.push(row);closeTh=ct;closeLeft=Math.ceil(cl);}
        }
      }
      var th=TH.filter(function(m){return left<=m;}).pop();if(th==null)return;
      var k=(o.no||id)+':'+end+':'+th;if(fired[k])return;
      fired[k]=now;changed=true;
      var name=String(o.isy||o.mus||'').trim(),msg='SLA '+Math.ceil(left)+' dk içinde bitiyor · '+String(o.no||'').replace(/^0+/,'')+(name?' · '+name:'');
      var shut=okc&&waiting&&!okcOpen(now)?' · '+okcText(end,now):'';msg+=shut;
      var who=name||String(o.no||'').replace(/^0+/,''),top=({60:'⏰ ',30:'⚠️ ',5:'🚨 '}[th]||'🚨 ')+shortName(who)+' · SLA '+th+' dk',kind=typeText(o.tip);
      try{if(window.Notification&&Notification.permission==='granted')new Notification(top,{body:msg,tag:'ts-sla-'+(o.no||id),renotify:true});}catch(e){}
      window.tsPush(top,fullName(who)+'⏳ '+Math.ceil(left)+' dk kaldı'+(kind?' · '+kind:'')+(shut?'\n💳 '+shut.replace(/^ · /,''):''),'sla',jobIcon([o],true));
      try{navigator.vibrate&&navigator.vibrate([400,150,400,150,400]);}catch(e){}
      toast(msg);
    });
    // Cumartesi 18:00'de hâlâ randevusu girilmemiş işler bir kez daha bildirilir.
    var lastKey='pazar:'+new Date(now).toDateString(),last=new Date(now).getHours()>=18&&!fired[lastKey]&&rows.some(function(r){return r.sunday;});
    if(last){fired[lastKey]=now;changed=true;}
    if(changed)try{localStorage.setItem(KEY,JSON.stringify(fired));}catch(e){}
    okcClosing(closing,closeTh,closeLeft);
    appointmentNotice(rows,last);
    newJobs(all);
  }
  // Yeni iş: listede ilk kez görülen açık iş için bildirim. İlk çalışmada mevcut işler yalnız kaydedilir; liste boşsa karşılaştırma yapılmaz.
  function newJobs(all){
    var NK='ts-known-jobs',known=read(NK),now=Date.now(),cur=[],add=[];
    Object.keys(all).forEach(function(id){var o=all[id];if(o&&o.no&&o.st!=='done')cur.push(o);});
    if(!cur.length)return;
    var first=!known||typeof known!=='object';if(first)known={};
    // İlk çalışmada (ör. Mac'te izleme yeni kuruldu) yalnız son 3 saatte başlayan açık işler yeni sayılır; eskiler sessizce kaydedilir.
    cur.forEach(function(o){var k=String(o.no).trim();if(!known[k]){known[k]=now;if(!first||(o.ss&&now-o.ss>=0&&now-o.ss<3*3600000))add.push(o);}});
    // Açık iş silinmez, yoksa 30 gün sonra yeniden yeni sayılırdı.
    var acikNo={};cur.forEach(function(o){acikNo[String(o.no).trim()]=1;});
    Object.keys(known).forEach(function(k){if(!acikNo[k]&&now-known[k]>30*86400000)delete known[k];});
    // 07 o anda yüklenmemiş veya başka bir aktarımda olsa da listeyi geri okuyabilsin.
    if(add.length){
      var feed=read('ts-new-feed-v1')||{};
      Object.keys(feed).forEach(function(k){if(now-feed[k]>30*86400000)delete feed[k];});
      add.forEach(function(o){feed[String(o.no).trim()]=now;});
      try{localStorage.setItem('ts-new-feed-v1',JSON.stringify(feed));}catch(e){}
    }
    try{localStorage.setItem(NK,JSON.stringify(known));}catch(e){}
    if(!add.length)return;
    // 07 Yandex gibi başka betikler için: yeni iş numaraları (JSON metin; Firefox içerik betiği de okuyabilir).
    try{document.dispatchEvent(new CustomEvent('ts-new-jobs',{detail:JSON.stringify(add.map(function(o){return String(o.no).trim();}))}));}catch(e){}
    var nm=function(o){return String(o.isy||o.mus||'').trim();};
    var title='TEKNOSER · '+(add.length>1?add.length+' yeni iş':'Yeni iş');
    var body=add.slice(0,4).map(function(o){return String(o.no).replace(/^0+/,'')+(nm(o)?' · '+nm(o):'')+(o.tip?' · '+o.tip:'');}).join('\n');
    try{if(window.Notification&&Notification.permission==='granted')new Notification(title,{body:body,tag:'ts-new-'+now,renotify:true});}catch(e){}
    var other=function(o){return !o.bank&&!/banka/i.test(String(o.tip||''))&&(tsNoteAdr(o.adr,o.ac)||tsNoteHint(o.adr,o.ilce,o.ac))?'⚠️ açıklamada farklı adres':'';};
    var called=function(o){return nm(o)||String(o.no).replace(/^0+/,'');};
    // Bankadan gerialım ayrı ve farklı sesle bildirilir: cihaz işyerinden değil şubeden alınır.
    // Tür yalnız "Gerialım" olup şube açıklamada yazıyorsa da bankadandır (kullanıcı isteği, 2026-12-25).
    var fromBank=function(o){var t=String(o.tip||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');return /bankadan\s*geri\s*alim/.test(t)||/geri\s*alim/.test(t)&&!!tsSube(o);};
    var branchName=function(o){
      var r=tsSube(o);
      return r&&r.branch?'📍 '+r.branch:'❔ şube belli değil, açıklamaya bak';
    };
    var bank=add.filter(fromBank);add=add.filter(function(o){return !fromBank(o);});
    if(bank.length===1)window.tsPush('🏦 Bankadan gerialım',called(bank[0])+'\n'+branchName(bank[0]),'banka',jobIcon(bank));
    else if(bank.length)window.tsPush('🏦 '+bank.length+' bankadan gerialım',bank.slice(0,8).map(function(o){return called(o)+' · '+branchName(o);}).join('\n')+(bank.length>8?'\n➕ '+(bank.length-8)+' iş daha':''),'banka',jobIcon(bank));
    if(!add.length){}
    else if(add.length===1)window.tsPush('📦 '+shortName(called(add[0]))+' · Yeni iş',(fullName(called(add[0]))+[typeText(add[0].tip),other(add[0])].filter(Boolean).join('\n')).trim(),'is',jobIcon(add));
    else window.tsPush('📦 '+add.length+' yeni iş',add.slice(0,8).map(function(o){var t=typeText(o.tip).split(' ');return (t[0]||'📋')+' '+[called(o),t.slice(1).join(' '),other(o)].filter(Boolean).join(' · ');}).join('\n')+(add.length>8?'\n➕ '+(add.length-8)+' iş daha':''),'is',jobIcon(add));
    try{navigator.vibrate&&navigator.vibrate([250,120,250]);}catch(e){}
    toast(title+' — '+body.replace(/\n/g,' | '));
  }
  setTimeout(check,4000);setInterval(check,30000);
  // Başka sayfada menüden seçildiyse liste açılınca gösterilir.
  try{if(sessionStorage.getItem('ts-randevu-ac')){sessionStorage.removeItem('ts-randevu-ac');localStorage.removeItem(HIDE);setTimeout(window.tsRandevu,4200);}}catch(e){}
  document.addEventListener('visibilitychange',function(){if(!document.hidden)check();});
})();

// Yanına al: açık işlerin istediği cihaz ve SIM, eldeki stokla karşılaştırılır.
// Kural (kullanıcı): arıza, değişim ve kurulumda bankanın aynı modelinden bir cihaz. SIM yalnız kurulumda (ve adı SIM değişimi olan işte); sabit cihaz SIM istemez.
// Adaptör yalnız kurulumda, bankadan bağımsız cihaz modeline göre.
// ÖKC'de cihaz, SIM ve adaptör hatırlatılmaz (kullanıcı kararı). Açıklamada SIM ya da malzeme geçiyorsa o cümle "Ayrıca bak" altında gösterilir.
// Tek istisna: Hugin ÖKC kurulumunda kod HUGGAR ise cihaz depodadır, iş emrindeki seri numarasıyla "Depodan al" altında çıkar.
// Stok kaynağı: 04 "Stok listele" ile 08 (Mac) 'ts-stok-ozet' yazar, 05 "Stoktan malzeme ekle" 'ts-stok-kayit'. En yenisi kullanılır.
(function tsTakeList(){
  if(window.top!==window||window.tsTake)return;
  const BANKS={GAR:'Garanti BBVA',YKB:'Yapı Kredi',YK:'YK (teyitsiz)',ZRT:'Ziraat Bankası',ZKTL:'Ziraat Katılım',HALK:'Halkbank',DNZ:'DenizBank',FNS:'QNB',ISB:'İş Bankası',TEB:'TEB',ALBT:'Albaraka Türk',KVT:'Kuveyt Türk',VAKTL:'Vakıf Katılım',VAK:'VakıfBank',INGB:'ING',ENP:'Enpara',SEK:'Şekerbank',TFKB:'Türkiye Finans',AKB:'Akbank',OKC:'ÖKC'};
  // İş listesindeki müşteri adı, cihaz kodunda banka yoksa kullanılır.
  const CLIENT=[[/^gar/,'GAR'],[/^(ykb|yapikredi)/,'YKB'],[/^(zkb|zktl|ziraatkat)/,'ZKTL'],[/^(zrt|ziraat)/,'ZRT'],[/^(halk|hlk|hlb)/,'HALK'],[/^(den|dnz)/,'DNZ'],[/^(fns|qnb|finansbank)/,'FNS'],[/^(isb|isbank|tib)/,'ISB'],[/^teb/,'TEB'],[/^alb/,'ALBT'],[/^(kvt|kuv)/,'KVT'],[/^(vkt|vaktl|vakifkat)/,'VAKTL'],[/^(vak|vkf)/,'VAK'],[/^ing(bank)?$/,'INGB'],[/^enp/,'ENP'],[/^sek/,'SEK'],[/^tf/,'TFKB'],[/^akb/,'AKB'],[/okc|ingeni|techpos/,'OKC']];
  // Cihaz tablosu: [ad, tür (m mobil, s sabit), ÖKC]. Kaynak bağlantıları "04 - Stok Merkezi/STOK-MODELLERI.md" içinde; yeni modeli iki yere de yaz.
  const DEVICES={MOVE3500:['Move/3500','m'],DESK3500:['Desk/3500','s'],DESK2600:['Desk/2600','s'],ICT250:['iCT250','s'],ICT220:['iCT220','s'],IWL250:['iWL250','m'],IWL220:['iWL220','m'],DX4000:['Axium DX4000','s'],DX8000:['Axium DX8000','m'],
    V240M:['V240m','m'],V400C:['V400c','s'],V660:['V660p','m'],T650:['T650p','m'],675:['VX 675','m'],520:['VX 520','s'],N910:['Hugin N910','m'],N86:['Nexgo N86','m'],S920:['PAX S920','m'],D230:['PAX D230','m'],A80:['PAX A80','s'],A910:['PAX A910','m'],A910S:['PAX A910S','m'],P3:['Sunmi P3','m'],
    IDE280:['Ingenico iDE280','s',1],T3004G:['Hugin T300 4G','m',1],A910SF:['PAX A910SF','m',1],MOVE5000F:['Move/5000F','m',1]};
  // Adaptör kodundaki kısaltma cihaz modelinin başıyla aynıdır (DESK26 → DESK2600); uymayanlar burada.
  const ADAPTER={M240M:'V240M',V660P:'V660',SUNMI:'P3'};
  const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}};
  const fold=s=>String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
  // Tabloda olmayan modelde yalnız serisi belli olanlar; bilinmiyorsa boş döner.
  const kind=m=>DEVICES[m]?.[1]||(/^(DESK|ICT)/.test(m)?'s':/^(MOVE|IWL)/.test(m)?'m':'');
  // ING_MOVE3500_FNS → {bank:'FNS',model:'MOVE3500'}; GSM_SIM_AND_GAR → {bank:'GAR',sim:true}. Pinpad, adaptör gibi parçalarda model boştur.
  function parse(code){
    const up=fold(code).toUpperCase();let t=up.split(/[^A-Z0-9]+/).filter(Boolean);
    const okc=t.includes('OKC'),last=t[t.length-1];
    let bank=okc?'OKC':BANKS[last]?last:'';
    if(/^GSM|^SIM/.test(up))return {bank,model:'',sim:true};
    if(t.includes('ADP')){const a=t.filter(x=>!/^(ADP|ORT|ING|VERF?|PAX|HUG|NEX)$/.test(x)).join('');return {bank,model:'',sim:false,adp:ADAPTER[a]||a};}
    if(t.includes('MB')||/PIN|MAGIC|TEST|TLF|YAZ|ADP|KABL|KILIF|KIT|RULO|SIM/.test(up))return {bank,model:'',sim:false};
    if(okc){t=t.filter(x=>x!=='OKC');if(t.length>1)t.pop();}else if(bank)t.pop();
    const m=t.filter(x=>!/^(ING|VER|PAX|HUG|NEX|SAMS|URV|SUN|SUNMI|CTLS|CLS|TE?MZS|TMSZ|CONT|GEM|GEMCLS|AND\d*|IP)$/.test(x)).join('')
      .replace(/^(?:ING|VER|PAX|HUG|NEX|SUNMI)(?=[A-Z0-9]{3})/,'').replace(/GEM$/,'').replace(/^DSK/,'DESK').replace(/^([VT]\d{3})P$/,'$1');
    return {bank,model:m,sim:false};
  }
  const name=m=>DEVICES[m]?.[0]||m;
  function wants(o){
    const t=fold(o.tip);
    if(o.mz||/malzeme/.test(t))return {mz:1};
    if(/ilave|hurda/.test(t))return null;
    if(/sim\s*kart/.test(t))return {sim:1};
    if(/kurulum/.test(t))return {dev:1,sim:1};
    // Bankadan randevulu geri alım, kartta da arıza sayılır.
    if(/geri\s*alim/.test(t)?/bankadan\s+randevulu/.test(fold(o.ac)):/ariza|degisim/.test(t))return {dev:1};
    return null;
  }
  const isOkc=o=>/okc/.test(fold([o.tip,o.mus,o.mc].join(' ')));
  // Açıklamada SIM veya malzeme geçen cümle; telefonlar ve firma etiketleri atılır.
  const ASK=/\b(?:sim|simkart\w*|sim ?kart\w*|sam ?kart\w*|malzeme\w*|rulo\w*|adaptor\w*|batarya\w*|pil|pili|kablo\w*|sarj\w*|eku)\b/;
  function asks(ac){
    const l=String(ac||'').replace(/TEL#?\s*:?[\s\d()+-]*/gi,';').split(/[;\n]|\*{2,}|\.(?=\s|[A-ZÇĞİÖŞÜ])/).map(x=>x.replace(/\d[\d\s-]{8,}\d/g,'').replace(/\s+/g,' ').trim()).filter(x=>ASK.test(fold(x)));
    const t=l.join(' · ');return t.length>160?t.slice(0,160)+'…':t;
  }
  // {t, k:{KOD:[sağlam,şüpheli,arızalı]}}
  function stock(){
    const a=read('ts-stok-ozet'),live=read('ts-stok-guncel'),rec=read('ts-stok-kayit');
    let b=null;
    if(Array.isArray(live)&&rec){
      b={t:0,k:{}};
      for(const s of live){const r=rec[s];if(!r||r.cikis||!r.ad)continue;b.t=Math.max(b.t,r.son||0);const c=b.k[r.ad]=b.k[r.ad]||[0,0,0];c[r.durum==='supheli'?1:r.durum==='arizali'?2:0]++;}
      // Yalnız SIM ya da yalnız cihaz süzülmüş liste eksik sayılır, kullanılmaz.
      const ks=Object.keys(b.k);if(!ks.some(k=>parse(k).sim)||!ks.some(k=>parse(k).model))b=null;
    }
    const ok=a&&a.t&&a.k&&typeof a.k==='object'?a:null;
    return ok&&b?(ok.t>=b.t?ok:b):ok||b;
  }
  function plan(all,st){
    const dev={},sim={},adp={},parts=[],unknown=[],depot=[];
    const end=o=>o.se?Number(o.se)+(o.he?0:86399000):0;
    const jobs=Object.values(all||{}).filter(o=>o&&o.no&&o.st!=='done').sort((a,b)=>(end(a)||9e15)-(end(b)||9e15));
    const own=new Map(),sims={},adps=[];
    for(const [code,n] of Object.entries(st?.k||{})){
      const p=parse(code);if(p.adp){adps.push([p.adp,n]);continue;}
      if(!p.bank)continue;
      if(p.sim){const x=sims[p.bank]=sims[p.bank]||[0,0];x[0]+=n[0];x[1]+=n[1];}
      else if(p.model){const k=p.bank+'|'+p.model,x=own.get(k)||{bank:p.bank,model:p.model,have:0,weak:0};x.have+=n[0];x.weak+=n[1];own.set(k,x);}
    }
    for(const o of jobs){
      let w=wants(o),note='',depo=false;
      if(isOkc(o)&&!w?.mz){
        depo=/kurulum/.test(fold(o.tip))&&/huggar/.test(fold(o.mc));
        note=/hurda|geri\s*alim/.test(fold(o.tip))?'':asks(o.ac)||(w?.sim&&!w.dev?'SIM isteniyor':'');
        w=note||depo?{}:null;
      }
      if(!w)continue;
      const j={no:String(o.no).trim(),name:String(o.isy||o.mus||o.no).trim(),tip:String(o.tip||'').trim(),end:end(o),sim:!!w.sim};
      if(w.mz){j.text=String(o.mt||'').trim();parts.push(j);continue;}
      if(note){j.text=note;j.note=true;parts.push(j);}
      if(depo)depot.push({bank:'OKC',bankName:BANKS.OKC,model:parse(o.mc).model,name:name(parse(o.mc).model),serial:String(o.sn||o.rs||'').trim(),need:1,miss:0,job:j,key:'DEPO|'+j.no});
      const p=parse(o.mc),bank=p.bank||(CLIENT.find(c=>c[0].test(fold(o.mus).replace(/[^a-z0-9]/g,'')))||[])[1]||'';
      if(w.dev){
        if(!p.model||!bank)unknown.push(j);
        else{const k=bank+'|'+p.model;(dev[k]=dev[k]||{bank,model:p.model,jobs:[]}).jobs.push(j);
          if(w.sim)(adp[p.model]=adp[p.model]||{bank:'ORT',model:p.model,adp:true,jobs:[]}).jobs.push(j);}
      }
      if(w.dev&&w.sim&&kind(p.model)==='s')j.sim=false;
      if(j.sim&&bank)(sim[bank]=sim[bank]||{bank,jobs:[]}).jobs.push(j);
    }
    const free=x=>x.have-(dev[x.bank+'|'+x.model]?.jobs.length||0);
    const same=(a,b)=>!!kind(a.model)&&kind(a.model)===kind(b.model);
    const devices=Object.values(dev).map(d=>{
      const x=own.get(d.bank+'|'+d.model)||{have:0,weak:0},need=d.jobs.length,miss=st?Math.max(0,need-x.have):0;
      // Aynı model yetmiyorsa bankanın elde fazla kalan diğer modelleri (önce aynı tipte olan).
      const alt=miss?[...own.values()].filter(y=>y.bank===d.bank&&y.model!==d.model&&free(y)>0)
        .sort((a,b)=>same(b,d)-same(a,d)||free(b)-free(a)).map(y=>({name:name(y.model),n:free(y),same:same(y,d),tip:{s:'sabit',m:'mobil'}[kind(y.model)]||''})):[];
      return {...d,bankName:BANKS[d.bank]||d.bank,name:name(d.model),need,have:x.have,weak:x.weak,miss,alt};
    });
    const cards=Object.values(sim).map(s=>{const x=sims[s.bank]||[0,0],need=s.jobs.length;return {...s,bankName:BANKS[s.bank]||s.bank,need,have:x[0],weak:x[1],miss:st?Math.max(0,need-x[0]):0};});
    // Seri numaralı stok kaydında (05) adaptör bulunmaz; o zaman eksik denmez.
    const adapters=Object.values(adp).map(d=>{const need=d.jobs.length,x=adps.filter(([k])=>d.model.startsWith(k)).sort((a,b)=>b[0].length-a[0].length)[0]?.[1]||[0,0],known=!!adps.length;
      return {...d,bankName:'',device:name(d.model),name:name(d.model)+' adaptörü',need,known,have:known?x[0]:need,weak:x[1],miss:st&&known?Math.max(0,need-x[0]):0,alt:[]};});
    const first=(a,b)=>(b.miss>0)-(a.miss>0)||(a.jobs[0].end||9e15)-(b.jobs[0].end||9e15);
    devices.sort(first);cards.sort(first);adapters.sort(first);
    const sum=(l,k)=>l.reduce((n,x)=>n+x[k],0);
    return {t:st?.t||0,jobs:jobs.length,devices,sims:cards,adapters,depot,parts,unknown,needDev:sum(devices,'need'),needSim:sum(cards,'need'),needAdp:sum(adapters,'need'),missDev:sum(devices,'miss'),missSim:sum(cards,'miss'),missAdp:sum(adapters,'miss'),miss:sum([...devices,...cards,...adapters],'miss')};
  }
  window.tsTake={parse,wants,stock,plan,kind,now:()=>plan(read('isemri_v1'),stock())};
  // Mac'te (09 okur): gün sonu özeti ve sabah uyarısı için eksik listesi. İşyeri adı içermez.
  if(/SapIsEmriDownloadAndList\.aspx/i.test(location.pathname)&&(/Macintosh/.test(navigator.userAgent)&&read('ts-mac-monitor')||localStorage.getItem('ts-panel-bag'))){
    setInterval(()=>{
      const p=window.tsTake.now();if(!p.jobs||!p.t)return;
      const e=[...p.depot.map(d=>({a:d.name+', depodan al',n:1,y:''})),...p.devices.filter(d=>d.miss).map(d=>({a:d.bankName+' '+d.name,n:d.miss,y:d.alt[0]?.same?d.alt[0].name:''})),...p.sims.filter(s=>s.miss).map(s=>({a:s.bankName+' SIM',n:s.miss,y:''})),...p.adapters.filter(d=>d.miss).map(d=>({a:d.name,n:d.miss,y:''}))];
      try{localStorage.setItem('ts-yanina',JSON.stringify({t:Date.now(),st:p.t,e}));}catch{}
    },60000);
  }
})();

// Yanına al ekranı: aynı hesabın üç görünümü (çanta listesi, iş sırası, banka kutuları). Menüden ve listedeki uyarı şeridinden açılır.
// Shadow DOM içinde durur, sitenin stilleri değiştirmez. Çantaya konanlar 'ts-canta' anahtarında, yalnız o gün için tutulur.
(function tsTakeScreen(){
  if(window.top!==window||!window.tsTake||window.__tsTakeScreen)return;window.__tsTakeScreen=1;
  const VIEWS=[['canta','Çanta listesi'],['sira','İş sırası'],['banka','Banka kutuları']],VKEY='ts-yanina-gorunum',BAG='ts-canta',HIDE='ts-yanina-gizle';
  const COLOR={GAR:'#08724b',YKB:'#074593',YK:'#4d6470',DNZ:'#0063a3',ZRT:'#b71933',ZKTL:'#8e1b2e',HALK:'#00658c',ISB:'#124886',FNS:'#703578',TEB:'#007354',ALBT:'#00736c',KVT:'#006558',VAKTL:'#806000',VAK:'#ffcb29',INGB:'#af4600',ENP:'#6a2aa8',SEK:'#2b752f',TFKB:'#1f6f43',AKB:'#bd1226',OKC:'#3d5560',DEPO:'#7a4b00'};
  const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const today=()=>new Date().toLocaleDateString('sv-SE'),sameDay=t=>new Date(t).toDateString()===new Date().toDateString();
  const hm=t=>new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}),dm=t=>new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
  const ICON={x:'<path d="M6 6l12 12M18 6 6 18"/>',stok:'<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 3v5h5M4 13a8 8 0 0 0 14.5 4.5L20 16M20 21v-5h-5"/>',ok:'<path d="m6 12.5 4 4L18 8"/>',gecis:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>'};
  const svg=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[n]+'</svg>';
  const tag=d=>d.adp?'':'<i class="bk'+(d.bank==='VAK'?' dk':'')+'" style="--b:'+(COLOR[d.bank]||'#4d6470')+'">'+esc(d.bankName)+'</i>';
  const total=(a,b,c)=>[a?a+' cihaz':'',b?b+' SIM':'',c?c+' adaptör':''].filter(Boolean).join(', ');
  // Aynı model yoksa bankanın aynı türdeki (mobil/sabit) cihazı önerilir; başka türdeki yazılmaz.
  const instead=d=>{const a=(d.alt||[])[0];return a&&a.same?'yerine '+a.name:'';};
  const CSS=`
:host{all:initial}
dialog{--bg:#171d20;--tile:#212b30;--line:#394e59;--ink:#eaf5f1;--mut:#a9bfb8;--mint:#98e4c5;--on:#11281f;--red:#ff9f97;--redbg:#35262a;--redline:#7d4a4c;--warn:#ffce8b;--okbg:#1f3f35;--nobg:#4a2b2e;--no:#ffb1aa;--dim:#04080a99;color-scheme:dark;
  box-sizing:border-box;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;color:var(--ink);overflow:hidden;font:14px/1.35 system-ui,-apple-system,sans-serif;-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent}
dialog.light{--bg:#edf3f0;--tile:#fff;--line:#c9dcd3;--ink:#17332b;--mut:#4b675d;--mint:#1f6b50;--on:#fff;--red:#b3261e;--redbg:#fdeceb;--redline:#e5aaa5;--warn:#8a5200;--okbg:#d8efe4;--nobg:#fbdedb;--no:#9b1f18;--dim:#14281e59;color-scheme:light}
dialog::backdrop{background:none}
*{box-sizing:border-box;margin:0}
.dim{position:absolute;inset:0;background:var(--dim)}
.page{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--bg);outline:0}
header{flex:none;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;border-bottom:1px solid var(--line)}
.top{display:flex;align-items:center;gap:8px;padding-left:4px}.top>div{flex:1;min-width:0}
h1{font:750 19px/1.2 system-ui}.top p{margin-top:2px;font-size:13px;color:var(--mut)}
button{font:650 13.5px/1.2 system-ui;color:inherit;cursor:pointer;-webkit-user-select:none;user-select:none}
button:focus-visible{outline:2px solid var(--mint);outline-offset:2px}
svg{display:block;flex:none;width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.x{display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:12px;background:none;color:var(--mut)}
.bar{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:8px}
.bar button{display:flex;align-items:center;gap:8px;min-height:46px;padding:5px 11px;border:1px solid var(--line);border-radius:12px;background:var(--tile);text-align:left}
.bar button:active{opacity:.75}.bar span{min-width:0}.bar small{display:block;font:600 12px/1.25 system-ui;color:var(--mut)}
.bar .old{border-color:var(--warn);color:var(--warn)}.bar .old small{color:inherit}.bar .none{background:var(--mint);border-color:var(--mint);color:var(--on)}.bar .none small{color:inherit}
.bar .sw{border-color:var(--mint)}.bar .sw svg{color:var(--mint)}
main{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px calc(20px + env(safe-area-inset-bottom))}
.note{padding:10px 12px;margin-bottom:8px;border-radius:12px;border:1px solid var(--line);background:var(--tile);color:var(--mut);font-size:13.5px}.note:empty{display:none}.note.w{color:var(--warn);border-color:var(--warn)}
h2{margin:14px 4px 7px;font:700 13px/1.2 system-ui;color:var(--mut)}h2:first-child,.note:empty+h2{margin-top:2px}h2.r{color:var(--red)}h2.w{color:var(--warn)}
strong{font:700 15px/1.25 system-ui;overflow-wrap:anywhere}
.bk{display:inline-block;padding:4px 7px;border-radius:6px;background:var(--b);color:#fff;font:700 11.5px/1 system-ui;white-space:nowrap}.bk.dk{color:#102744}
.a{display:flex;align-items:center;gap:11px;width:100%;min-height:46px;margin-bottom:5px;padding:6px 12px;border:1px solid var(--line);border-radius:12px;background:var(--tile);text-align:left}
.a>div{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}.a p{flex:1 0 100%;font:500 13px/1.35 system-ui;color:var(--mut)}
.a small{flex:none;font:600 12.5px system-ui;color:var(--mut)}
.ck{display:grid;place-items:center;flex:none;width:24px;height:24px;border:2px solid var(--mut);border-radius:8px}.ck svg{width:17px;height:17px;stroke-width:3;visibility:hidden}
.a[aria-checked=true] .ck{background:var(--mint);border-color:var(--mint);color:var(--on)}.a[aria-checked=true] svg{visibility:visible}.a[aria-checked=true] strong{color:var(--mut);text-decoration:line-through}
.a.no{background:var(--redbg);border-color:var(--redline)}.a.no>b{flex:none;width:24px;text-align:center;font:800 19px/1 system-ui;color:var(--red)}.a.no small{flex:0 1 auto;color:var(--warn);text-align:right}
.a.dp{border-color:var(--warn)}.a.dp small,.sn{font:700 13.5px system-ui;font-variant-numeric:tabular-nums;color:var(--ink)}em{font-style:normal;color:var(--warn)}.g .dp{background:none;border:1px solid var(--warn);color:var(--warn)}
.o{cursor:pointer}.o p{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.o.all p{display:block}
.b{display:grid;grid-template-columns:50px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 2px;border-bottom:1px solid var(--line)}.b:last-child{border:0}
.b time{text-align:right;font:700 14px/1.25 system-ui;font-variant-numeric:tabular-nums;color:var(--mut)}.b time.late{color:var(--red)}
.b strong{display:block}.b p{display:flex;flex-wrap:wrap;align-items:center;gap:4px 7px;margin-top:4px;font-size:13px;color:var(--mut)}
.g{display:flex;flex-direction:column;align-items:flex-end;gap:4px;max-width:130px}.g span{padding:6px 8px;border-radius:8px;font:700 12.5px/1.1 system-ui;text-align:center;background:var(--okbg);color:var(--mint)}.g .no{background:var(--nobg);color:var(--no)}.g .q{background:none;border:1px solid var(--line);color:var(--mut)}
.sum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:9px}.sum div{display:flex;flex-direction:column;gap:3px;padding:9px 10px;font-size:13px;border:1px solid var(--line);border-radius:13px;background:var(--tile);color:var(--mut);font-weight:600}.sum b{font:800 22px/1 system-ui;color:var(--ink)}.sum .r{background:var(--redbg);border-color:var(--redline);color:var(--no)}.sum .r b{color:var(--red)}
.c{columns:2;column-gap:7px}.c section{break-inside:avoid;margin-bottom:7px;padding-bottom:7px;border:1px solid var(--line);border-radius:13px;background:var(--tile);overflow:hidden}.c .miss{border-color:var(--redline)}
.c h3{margin-bottom:5px;padding:7px 11px;background:var(--b);color:#fff;font:700 13.5px/1.25 system-ui}.c h3.dk{color:#102744}
.c p{display:flex;gap:9px;padding:4px 11px;font-size:14.5px;font-weight:600}.c p b{flex:none;min-width:11px;color:var(--mint)}.c p.no{background:var(--nobg);color:var(--no)}.c p.no b{color:inherit}.c span{min-width:0;overflow-wrap:anywhere}.c small{display:block;margin-top:2px;font:600 12px/1.3 system-ui;color:var(--warn)}
@media(max-width:350px){.b{grid-template-columns:44px minmax(0,1fr) auto;gap:8px}.g{max-width:104px}.bar button{padding:5px 8px;gap:6px}}
@media(min-width:620px){.page{left:auto;right:12px;top:12px;bottom:12px;width:430px;border:1px solid var(--line);border-radius:20px;overflow:hidden}}
@media print{:host{display:none!important}}`;
  let host,dlg,page,body,now=null;
  const mode=()=>{let v='';try{v=localStorage.getItem(VKEY)||'';}catch{}return Math.max(0,VIEWS.findIndex(x=>x[0]===v));};
  const bag=()=>{const b=read(BAG);return b&&b.d===today()&&b.k?b.k:{};};
  // Çantaya konabilecekler: eldeki kadarı. Stok bilinmiyorsa gerekenin tamamı.
  const ready=p=>[...p.devices,...p.sims.map(s=>({...s,name:'SIM kart'})),...p.adapters].map(d=>({...d,key:d.bank+'|'+(d.model||'SIM'),take:p.t?Math.min(d.need,d.have):d.need})).filter(d=>d.take>0);
  const missing=p=>[...p.devices,...p.sims.map(s=>({...s,name:'SIM kart'})),...p.adapters].filter(d=>d.miss>0);
  const extra=p=>[...p.unknown.map(j=>[j,'Cihaz kodu yazmıyor, iş emrine bak']),...p.parts.map(j=>[j,j.text||'Malzeme işi, açıklamaya bak'])];
  const others=p=>{const e=extra(p);return e.length?'<h2>Ayrıca bak</h2>'+e.map(([j,t])=>'<div class="a o"><div><strong>'+esc(j.name)+'</strong><p>'+esc(j.tip+' · '+t)+'</p></div></div>').join(''):'';};
  // Seri numarasının son 3 hanesi kart ve detaydaki gibi renkli.
  const serial=d=>d.serial?esc(d.serial.slice(0,-3))+'<em>'+esc(d.serial.slice(-3))+'</em>':'seri yazmıyor';
  const depotLeft=p=>{const b=bag();return p.depot.filter(d=>!b[d.key]);};
  function drawBag(p){
    const b=bag(),list=ready(p),done=list.filter(d=>b[d.key]===d.take).length,miss=missing(p);
    return (p.depot.length?'<h2 class="w">Depodan al</h2>'+p.depot.map(d=>'<button type="button" class="a dp" role="checkbox" aria-checked="'+!!b[d.key]+'" data-k="'+esc(d.key)+'" data-n="1"><span class="ck">'+svg('ok')+'</span><div><strong>'+esc(d.name)+'</strong>'+tag(d)+'</div><small>'+serial(d)+'</small></button>').join(''):'')+
      (miss.length?'<h2 class="r">Eksik</h2>'+miss.map(d=>'<div class="a no"><b>'+d.miss+'</b><div><strong>'+esc(d.name)+'</strong>'+tag(d)+'</div>'+(instead(d)?'<small>'+esc(instead(d))+'</small>':'')+'</div>').join(''):'')+
      (list.length?'<h2>'+(done===list.length?'Çanta hazır':'Çantaya koy · '+done+' / '+list.length)+'</h2>'+list.map(d=>'<button type="button" class="a" role="checkbox" aria-checked="'+(b[d.key]===d.take)+'" data-k="'+esc(d.key)+'" data-n="'+d.take+'"><span class="ck">'+svg('ok')+'</span><div><strong>'+(d.take>1?d.take+' × ':'')+esc(d.name)+'</strong>'+tag(d)+'</div>'+(p.t&&d.known!==false?'<small>elde '+d.have+'</small>':'')+'</button>').join(''):'')+others(p);
  }
  function drawOrder(p){
    const rows=new Map(),at=j=>rows.get(j.no)||rows.set(j.no,{j,d:null,c:[]}).get(j.no),chip=(d,i)=>{const no=p.t&&i>=d.have;return '<span'+(no?' class="no"':'')+'>'+esc(d.adp?'Adaptör':d.model?d.name:'SIM')+(no?' yok':'')+'</span>';};
    p.devices.forEach(d=>d.jobs.forEach((j,i)=>{const r=at(j);r.d=d;r.c.push(chip(d,i));}));
    p.sims.forEach(s=>s.jobs.forEach((j,i)=>{const r=at(j);r.d=r.d||s;r.c.push(chip(s,i));}));
    p.adapters.forEach(d=>d.jobs.forEach((j,i)=>at(j).c.push(chip(d,i))));
    p.depot.forEach(d=>{const r=at(d.job);r.d=d;r.sn=serial(d);r.c.push('<span class="dp">'+esc(d.name)+' depodan</span>');});
    p.unknown.forEach(j=>at(j).c.unshift('<span class="q">kod yok</span>'));p.parts.forEach(j=>at(j).c.push('<span class="q">'+(j.note?'açıklamaya bak':'malzeme')+'</span>'));
    const time=t=>!t?'<time>–</time>':'<time'+(t<Date.now()?' class="late"':'')+'>'+(sameDay(t)?'':esc(dm(t))+'<br>')+hm(t)+'</time>';
    return [...rows.values()].sort((a,b)=>(a.j.end||9e15)-(b.j.end||9e15)).map(({j,d,c,sn})=>'<div class="b">'+time(j.end)+'<div><strong>'+esc(j.name)+'</strong><p>'+(d?tag(d):'')+esc(j.tip)+(sn?'<span class="sn">'+sn+'</span>':'')+(j.text?(sn?'':' · ')+esc(j.text):'')+'</p></div><div class="g">'+c.join('')+'</div></div>').join('');
  }
  function drawBanks(p){
    const m=new Map(),put=(d,name)=>(m.get(d.bank)||m.set(d.bank,{bank:d.bank,n:d.bankName,l:[]}).get(d.bank)).l.push({...d,name});
    p.devices.forEach(d=>put(d,d.name));p.sims.forEach(s=>put(s,'SIM kart'));p.adapters.forEach(d=>put({...d,bankName:'Adaptör'},d.device));p.depot.forEach(d=>put({...d,bank:'DEPO',bankName:'Depodan al'},d.name));
    const bad=b=>b.bank==='DEPO'?2:+b.l.some(d=>d.miss);
    return '<div class="sum"><div'+(p.miss?' class="r"':'')+'><b>'+(p.t?p.miss:'?')+'</b>eksik</div><div><b>'+p.needDev+'</b>cihaz</div><div><b>'+p.needSim+'</b>SIM</div><div><b>'+p.needAdp+'</b>adaptör</div></div><div class="c">'+
      [...m.values()].sort((a,b)=>bad(b)-bad(a)).map(b=>'<section'+(bad(b)===1?' class="miss"':'')+'><h3'+(b.bank==='VAK'?' class="dk"':'')+' style="--b:'+(COLOR[b.bank]||'#4d6470')+'">'+esc(b.n)+'</h3>'+b.l.map(d=>'<p'+(d.miss?' class="no"':'')+'><b>'+d.need+'</b><span>'+esc(d.name)+(d.bank==='DEPO'?'<small>'+serial(d)+'</small>':'')+(t=>t?'<small>'+esc(t)+'</small>':'')(d.miss?[d.have?d.miss+' eksik':'',instead(d)].filter(Boolean).join(', '):'')+'</span></p>').join('')+'</section>').join('')+'</div>'+others(p);
  }
  function draw(){
    const p=now=window.tsTake.now(),i=mode(),[stok,sw]=page.querySelectorAll('.bar button'),old=p.t&&Date.now()-p.t>12*3600000;
    page.querySelector('.top p').textContent=[total(p.needDev,p.needSim,p.needAdp),p.depot.length?p.depot.length+' depodan':''].filter(Boolean).join(', ')||(p.jobs?'Bu işlere malzeme gerekmiyor':'Açık iş yok');
    stok.className=p.t?old?'old':'':'none';stok.querySelector('span').innerHTML='Stok listele<small>'+(p.t?(sameDay(p.t)?'Bugün ':esc(dm(p.t))+' ')+hm(p.t):'Kayıtlı stok yok')+'</small>';
    sw.querySelector('span').innerHTML=esc(VIEWS[i][1])+'<small>Görünüm '+(i+1)+' / '+VIEWS.length+'</small>';sw.setAttribute('aria-label','Görünümü değiştir. Şu an '+VIEWS[i][1]);
    const top=body.scrollTop;
    body.innerHTML='<p class="note'+(p.jobs&&!p.t||old?' w':'')+'" role="status">'+(!p.jobs?'Açık iş bulunamadı. Önce iş emirlerini aç, liste gelince buraya dön.':!p.t?'Stok bilgisi yok, eksikler hesaplanamadı. Stok listele’ye dokun.':old?'Stok bilgisi eski. Doğru sonuç için stok listele.':'')+'</p>'+(p.jobs?[drawBag,drawOrder,drawBanks][i](p):'');
    body.scrollTop=top;
  }
  // 04'ün listesi yeni sekmede kendiliğinden sorgulanır; kayıt gelince bu ekran yenilenir.
  function listStock(){
    const ok=u=>{try{const x=new URL(u,location.href);return x.origin===location.origin&&/\/Forms\/StockReport(?!.*(?:Send|Receive|Detail|Detay|EIrsaliye))\w*\.aspx$/i.test(x.pathname)?x:null;}catch{return null;}};
    let saved='';try{saved=sessionStorage.getItem('tk-stock-url')||'';}catch{}
    const link=[...document.links].find(a=>/^\s*stok\s+listele\s*$/i.test(a.textContent)),u=link&&ok(link.href)||saved&&ok(saved);
    const say=t=>{const n=body.querySelector('.note');n.className='note w';n.textContent=t;body.scrollTop=0;};
    if(!u)return say('Stok adresi bulunamadı. İş emirlerini açıp tekrar dene.');
    u.hash='tk-sim-list';
    if(!window.open(u.href,'_blank'))say('Yeni sekme engellendi. Menüden Stok listele’yi aç.');
  }
  const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  function close(){if(dlg&&dlg.open)dlg.close();strip();}
  function open(){
    if(!host){
      host=document.createElement('ts-yanina');const root=host.attachShadow({mode:'open'});
      root.innerHTML='<style>'+CSS+'</style><dialog aria-labelledby="y"><div class="dim"></div><div class="page" tabindex="-1"><header><div class="top"><div><h1 id="y">Yanına al</h1><p></p></div><button type="button" class="x" aria-label="Kapat">'+svg('x')+'</button></div><div class="bar"><button type="button">'+svg('stok')+'<span></span></button><button type="button" class="sw">'+svg('gecis')+'<span></span></button></div></header><main></main></div></dialog>';
      dlg=root.querySelector('dialog');page=root.querySelector('.page');body=root.querySelector('main');
      root.querySelector('.dim').onclick=root.querySelector('.x').onclick=close;
      dlg.addEventListener('cancel',e=>{e.preventDefault();close();});
      const [stok,sw]=page.querySelectorAll('.bar button');
      stok.onclick=listStock;
      sw.onclick=()=>{try{localStorage.setItem(VKEY,VIEWS[(mode()+1)%VIEWS.length][0]);}catch{}draw();body.scrollTop=0;};
      body.onclick=e=>{
        e.target.closest('.o')?.classList.toggle('all');
        const b=e.target.closest('[data-k]');if(!b)return;
        const k=bag(),key=b.dataset.k;if(k[key]===+b.dataset.n)delete k[key];else k[key]=+b.dataset.n;
        write(BAG,{d:today(),k});draw();[...body.querySelectorAll('[data-k]')].find(x=>x.dataset.k===key)?.focus({preventScroll:true});
      };
      // Arkadaki sayfa kaymasın.
      const hold=e=>{if(!e.target.closest('main')||body.scrollHeight<=body.clientHeight)e.preventDefault();};
      dlg.addEventListener('touchmove',hold,{passive:false});dlg.addEventListener('wheel',hold,{passive:false});
    }
    if(!host.isConnected)document.documentElement.append(host);
    dlg.classList.toggle('light',(window.__tsTheme?window.__tsTheme.get():document.documentElement.dataset.tsTheme)==='light');
    draw();if(!dlg.open)dlg.showModal();body.scrollTop=0;page.focus({preventScroll:true});
    if(!calm()&&page.animate)page.animate({transform:['translateY(24px)','none'],opacity:[.3,1]},{duration:180,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
  // İş listesinde aramanın altında tek satır, yalnız eksik varken. Gizlenince aynı eksikler için o gün bir daha çıkmaz.
  // 10.30'dan sonra gösterilmez: ofisten çıkılmış olur. Liste ☰ menüde durur.
  function strip(){
    if(!/SapIsEmriDownloadAndList\.aspx/i.test(location.pathname))return;
    const search=document.getElementById('tdk-search');let box=document.getElementById('ts-yanina-serit');
    const d=new Date();
    if(!search||d.getHours()*60+d.getMinutes()>=630){box?.remove();return;}
    const p=window.tsTake.now();if(!p.jobs)return; // liste yenilenirken boş kalır
    const miss=missing(p),depo=depotLeft(p),sig=today()+' '+[...miss.map(d=>d.bank+(d.model||'SIM')+d.miss),...depo.map(d=>d.key)].join();
    let hidden='';try{hidden=localStorage.getItem(HIDE)||'';}catch{}
    if(!miss.length&&!depo.length||hidden===sig){box?.remove();return;}
    if(!box){
      box=document.createElement('div');box.id='ts-yanina-serit';box.className='tdk-keep';
      box.innerHTML='<style>#ts-yanina-serit{display:flex;flex:none;background:#3b2529;color:#ffd0cb;border-bottom:1px solid #7d4a4c}#ts-yanina-serit button{display:flex;align-items:center;gap:8px;min-height:44px;margin:0;border:0;border-radius:0;background:none;box-shadow:none;color:inherit;font:600 13px/1.35 system-ui;cursor:pointer;text-align:left}#ts-yanina-serit .ac{flex:1;min-width:0;padding:4px 0 4px 12px}#ts-yanina-serit .ac span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ts-yanina-serit .ac b{flex:none;font-weight:750}#ts-yanina-serit .gz{flex:none;justify-content:center;width:44px;padding:0}#ts-yanina-serit svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}html[data-ts-theme=light] #ts-yanina-serit{background:#fdeceb;color:#8f1d16;border-color:#e5aaa5}</style>'+
        '<button type="button" class="ac"><span></span><b>Aç</b></button><button type="button" class="gz" aria-label="Bugün gizle" title="Bugün gizle">'+svg('x')+'</button>';
      box.querySelector('.ac').onclick=open;
      box.querySelector('.gz').onclick=()=>{try{localStorage.setItem(HIDE,box.dataset.sig);}catch{}box.remove();};
    }
    if(box.dataset.sig!==sig){box.dataset.sig=sig;box.querySelector('.ac span').textContent=[miss.length?total(p.missDev,p.missSim,p.missAdp)+' eksik':'',depo.length?depo.length+(miss.length?' depodan':' cihaz depodan alınacak'):''].filter(Boolean).join(' · ');}
    if(!box.isConnected)search.after(box);
  }
  window.tsTake.open=open;
  document.addEventListener('ts-yanina-ac',open);
  window.addEventListener('tdk-mode-557',()=>{if(dlg&&dlg.open)dlg.close();});
  window.addEventListener('storage',e=>{if(e.key&&!/^(ts-stok-(ozet|guncel)|isemri_v1|ts-canta)$/.test(e.key))return;if(dlg&&dlg.open&&(window.tsTake.now().jobs||!now?.jobs))draw();strip();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(dlg&&dlg.open&&window.tsTake.now().jobs)draw();strip();}});
  setInterval(strip,5000);
})();

// Ortak menü (☰): bütün sayfalarda aynıdır, yalnız burada çizilir. Sayfalardaki ☰ düğmeleri 'ts-menu' olayını gönderir.
// Shadow DOM içinde durur; sitenin stilleri ve yazı ölçeği menüyü değiştirmez. Telefonda alttan açılır, geniş ekranda sağ üstte durur.
(function tsMenu(){
  if(window.top!==window||window.__tsMenu)return;window.__tsMenu=1;
  const FORMS='/TEKNODESK/SAPCONTENT/Forms/',here=location.pathname.split('/').pop().replace(/\.aspx$/i,'').toLowerCase();
  const jobPage=/^(?:popup)?isemridetaypos(?:bankalar)?$/.test(here);
  const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},raw=k=>{try{return localStorage.getItem(k)||''}catch{return ''}};
  const open=(page,q='?opentype=new')=>()=>location.assign(FORMS+page+'.aspx'+q);
  // Üst çubuktaki düğme sayfaya özgü bağlantıyı bilir; yoksa bu sekmede öğrenilen adres kullanılır.
  function bar(label,saved){
    const b=document.querySelector('#tdk-topnav [aria-label="'+label+'"]');if(b)return b.click();
    try{const u=new URL(sessionStorage.getItem(saved)||'',location.href);if(u.origin===location.origin&&/\/Forms\/StockReport(?!SendList)\w*\.aspx$/i.test(u.pathname))return location.assign(u.href);}catch{}
    alert('Bağlantı bulunamadı. Önce iş emirlerini açıp menüyü tekrar dene.');
  }
  function serial(go){
    const a=[...document.links].find(a=>/stok\s+seri\s+sorgula/i.test(a.textContent.trim().toLowerCase()));
    try{
      if(a&&a.origin===location.origin&&/\/forms\/\w+\.aspx$/i.test(a.pathname))localStorage.setItem('ts-serial-route',a.pathname+a.search);
      if(!go)return;
      if(a)return a.click();
      const path=raw('ts-serial-route');
      if(/^\/teknodesk\/sapcontent\/forms\/\w+\.aspx(\?|$)/i.test(path))return location.assign(path);
    }catch{}
    if(go)alert('Seri sorgulama bağlantısı bulunamadı. Önce iş emirlerini aç.');
  }
  function barcode(){
    const b=document.querySelector('#tdk-topnav [aria-label="Barkod"]');
    if(b)b.click();else if(window.__tdkOpenBc)window.__tdkOpenBc({});else alert('Barkod için 04 Stok Merkezi modülünü etkinleştir.');
  }
  function sim(){if(document.dispatchEvent(new CustomEvent('tk-open-sim',{cancelable:true})))alert('Hızlı SIM için 04 Stok Merkezi modülünü etkinleştir.');}
  function closedToday(){try{sessionStorage.setItem('ts-gunluk-ara',String(Date.now()));}catch{}location.assign(FORMS+'SAPIncidentTechinicanClose.aspx');}
  function signOut(){
    if(!confirm('Oturumu kapatmak istiyor musun?'))return;
    const links=[...document.querySelectorAll('a[href],a[onclick],button,input[type=button],input[type=submit],input[type=image]')]
      .filter(a=>!a.closest('#tdk-box,#tdk-topnav,[role=dialog]')&&!a.matches(':disabled,[aria-disabled=true]'));
    const native=links.find(a=>a.origin===location.origin&&/\/logout\.aspx$/i.test(a.pathname))||
      links.find(a=>/^(oturumdan çıkış yap|oturumu kapat|çıkış yap|güvenli çıkış|logout)$/i.test((a.textContent||a.value||a.alt||a.title||'').trim().toLocaleLowerCase('tr'))&&
        (a.tagName!=='A'||a.onclick||/^javascript:__doPostBack\(/i.test(a.getAttribute('href')||'')||
         (a.origin===location.origin&&!/^(?:#|$)/.test(a.getAttribute('href')||'')&&a.pathname!==location.pathname)));
    const stamp=String(Date.now());
    try{localStorage.removeItem('ts-sim-day-v1');localStorage.setItem('ts-signed-out',stamp);}catch{}
    try{
      sessionStorage.setItem('tdkLogout',stamp);
      ['tk-list-opened','tk-intro-start','tdk_auto_login_try548','tdk_manual_pos_once','tdkReturn','tdkLast','tdkFresh','tdk_authenticated_home_to_pos','tdk_first_planning_refresh_v557'].forEach(k=>sessionStorage.removeItem(k));
    }catch{}
    document.dispatchEvent(new Event('ts-logout-start'));
    if(native)native.click();else location.assign('/TEKNODESK/Logout.aspx');
  }
  // Son açılan iş. Sekmesi açıksa yeniden yüklenmez, yarım kalan form korunur.
  function lastJob(){
    const no=raw('tdk_last');if(!/^\d+$/.test(no)||jobPage)return null;
    const o=Object.values(read('isemri_v1')||{}).find(o=>o&&String(o.no)===no&&o.st!=='done');
    return o?{no,name:String(o.isy||o.mus||no).trim()}:null;
  }
  function openJob(no){
    const url='/TEKNODESK/SAPCONTENT/popup/pages/popupisemridetaypos.aspx?opentype=inform&BildirimNo='+encodeURIComponent(no);
    let w=null;try{w=window.open('','tdk_job_'+no,'width=1200,height=920,left=60,top=20,resizable=yes,scrollbars=yes');}catch{}
    if(!w)return alert('İş açılamadı. Tarayıcının açılır pencere iznini kontrol et.');
    let same=false;try{same=/isemridetaypos/i.test(w.location.pathname);}catch{}
    if(!same)w.location.href=url;
    w.focus();
  }
  function facts(){
    const now=Date.now(),day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
    const near=Object.values(read('isemri_v1')||{}).filter(o=>{if(!o||!o.no||!o.se||o.st==='done')return false;const left=(o.he?o.se:o.se+86399000)-now;return left>0&&left<=3600000;}).length;
    let closed=null;try{closed=window.tsClosedMineStats&&window.tsClosedMineStats();}catch{}
    return {count:+raw('ts-gunluk-adet')||0,near,closed:closed||{today:0,unup:0},eirs:raw('ts-eirs-missing')===day};
  }
  const P={
    is:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',
    son:'<path d="M5 12h14M13 6l6 6-6 6"/>',
    harita:'<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    barkod:'<path d="M3 8V4h4M17 4h4v4M3 16v4h4M17 20h4v-4M8 8v8M12 8v8M16 8v8"/>',
    sim:'<path d="M6 3h8l5 5v13H6z"/><rect x="9" y="11" width="7" height="7" rx="1"/>',
    stok:'<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9"/>',
    seri:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5M9 9v4M12 9v4"/>',
    cek:'<path d="M12 3v11M7.5 9.5 12 14l4.5-4.5M4 15v5h16v-5"/>',
    tur:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
    gelen:'<path d="M20 4 9 15M9 7v8h8M4 20h16"/>',
    giden:'<path d="M5 15 16 4M8 4h8v8M4 20h16"/>',
    transfer:'<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    irsaliye:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4"/>',
    pos:'<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M9 7h6v3H9zM9 14h.01M12 14h.01M15 14h.01M9 17.5h.01M12 17.5h.01M15 17.5h.01"/>',
    kapanan:'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16 9.8"/>',
    randevu:'<rect x="4" y="5" width="16" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M4 10.5h16M9 15.2l2.1 2.1 3.9-4"/>',
    canta:'<path d="M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2M9.5 14l1.8 1.8 3.4-3.4"/>',
    cikis:'<path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4"/>',
    kapat:'<path d="M6 6l12 12M18 6 6 18"/>'
  };
  const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+P[k]+'</svg>';
  // [simge, ad, işlev, sayfa adı]
  const TOOLS=[['harita','Harita',()=>document.dispatchEvent(new CustomEvent('ts-map-open'))],['barkod','Barkod',barcode],['sim','Hızlı SIM',sim]];
  const GROUPS=[
    ['Stok','a',[
      ['stok','Stok listele',()=>bar('Stok Listele','tk-stock-url'),'tk-stock-url'],
      ['seri','Stok seri sorgula',()=>serial(true),'ts-serial-route'],
      ['cek','Seriyi depona çek',open('StockDeponaCek'),/^stockdeponacek$/],
      ['tur','Stok türü değiştir',open('StockTurDegistir'),/^stockturdegistir$/]]],
    ['Transfer','b',[
      ['gelen','Gelen onay bekleyen',()=>bar('Gelen onay bekleyen transferler','tk-incoming-url'),'tk-incoming-url'],
      ['giden','Gönderilmiş onay bekleyen',open('StockReportSendList'),/^stockreportsendlist$/],
      ['transfer','Stok transfer et',open('StockAssign'),/^stockassign$/],
      ['irsaliye','E-İrsaliye',open('StockReportEIrsaliye'),/^stockreporteirsaliye$/]]],
    ['Sorgu ve kayıt','c',[
      ['pos','POS terminal sorgulama',open('SAPIncidentReportTerminalSearchPOS',''),/^sapincidentreportterminalsearchpos$/],
      ['kapanan','Günlük kapatılan işler',closedToday,/^sapincidenttechinicanclose$/]]]
  ];
  // Adresi sabit olmayan sayfalar, öğrenilen bağlantıyla karşılaştırılır.
  const isHere=m=>{
    if(typeof m!=='string')return m.test(here);
    let u=raw(m);try{u=u||sessionStorage.getItem(m)||'';}catch{}
    return !!u&&u.split('?')[0].split('/').pop().replace(/\.aspx$/i,'').toLowerCase()===here;
  };
  const CSS=`
:host{all:initial}
dialog{--bg:#182024;--tile:#222d32;--press:#2e3d43;--line:#33444c;--ink:#eaf5f1;--mut:#a9bfb8;--mint:#98e4c5;--on:#11281f;--a:#98e4c5;--b:#ffce8b;--c:#a1cafa;--warn:#ffce8b;--exit:#ff9f97;--dim:#04080a99;color-scheme:dark;
  box-sizing:border-box;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;color:var(--ink);overflow:hidden;font:14px/1.3 system-ui,-apple-system,sans-serif;-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent}
dialog.light{--bg:#edf3f0;--tile:#fff;--press:#dff1e8;--line:#c9dcd3;--ink:#17332b;--mut:#4b675d;--mint:#1f6b50;--on:#fff;--a:#1f6b50;--b:#8a5200;--c:#1f5f9e;--warn:#8a5200;--exit:#b3261e;--dim:#14281e59;color-scheme:light}
dialog::backdrop{background:none}
.dim{position:absolute;inset:0;background:var(--dim)}
.sheet{box-sizing:border-box;position:absolute;left:0;right:0;bottom:0;max-height:min(94%,760px);overflow-y:auto;overscroll-behavior:contain;background:var(--bg);border-top:1px solid var(--line);border-radius:22px 22px 0 0;padding:0 12px calc(12px + env(safe-area-inset-bottom));scrollbar-width:none;outline:0}
.sheet::-webkit-scrollbar{display:none}
.top{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;margin:0 -12px;padding:14px 8px 4px 16px;background:var(--bg);touch-action:none}
.top:before{content:"";position:absolute;top:7px;left:50%;width:38px;height:4px;margin-left:-19px;border-radius:9px;background:var(--line)}
h2{margin:0;font:750 18px/1.2 system-ui}
h3{margin:12px 4px 6px;font:650 12.5px/1.2 system-ui;color:var(--mut)}
button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-user-select:none;user-select:none}
button:focus-visible{outline:2px solid var(--mint);outline-offset:2px}
svg{display:block;flex:none;width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.x{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;color:var(--mut)}
.g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.t{display:flex;align-items:center;gap:10px;min-width:0;min-height:52px;padding:6px 10px;border-radius:13px;background:var(--tile);border:1px solid var(--line);font-weight:650}
.t:active,.tool:active,.set:active{background:var(--press)}
.t svg{color:var(--hue)}
.t span{min-width:0;overflow-wrap:break-word}
.t small{display:block;margin-top:1px;font:600 12px/1.25 system-ui;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.t small.warn{color:var(--warn)}
.t[aria-current]{border-color:var(--hue);box-shadow:inset 0 0 0 1px var(--hue)}
.jobs{margin-top:4px}
.jobs .t{min-height:60px}
.jobs .t:only-child,.jobs .t:first-child:nth-last-child(3){grid-column:1/-1}
.main{background:var(--mint);border-color:var(--mint);color:var(--on)}
.main svg,.main small,.main small.warn{color:inherit}
.main:active{background:var(--mint);opacity:.85}
.main[aria-current]{background:var(--tile);color:var(--ink);--hue:var(--mint)}
.main[aria-current] svg{color:var(--mint)}
.main[aria-current] small{color:var(--mut)}
.main[aria-current] small.warn{color:var(--warn)}
.row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:7px}
.tool{display:flex;align-items:center;justify-content:center;gap:7px;min-height:46px;padding:0 6px;border-radius:13px;border:1px solid var(--line);font-weight:650;white-space:nowrap}
.tool svg{color:var(--mint)}
.sets{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:7px;margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}
.set{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:54px;border-radius:13px;border:1px solid var(--line);color:var(--mut);font:650 12.5px/1.2 system-ui;text-align:center}
.set b{display:flex;align-items:center;gap:5px;font:600 12px/1.2 system-ui}
.set b:before{content:"";box-sizing:border-box;width:9px;height:9px;border-radius:50%;border:2px solid currentColor}
.set[aria-checked=true]{color:var(--ink);background:var(--tile);border-color:var(--mint)}
.set[aria-checked=true] b{color:var(--mint)}
.set[aria-checked=true] b:before{background:currentColor}
.exit{color:var(--exit)}
.exit svg{width:19px;height:19px}
.note{margin:8px 4px 0;font:600 12.5px/1.35 system-ui;color:var(--mut)}
.note:empty{display:none}
[hidden]{display:none!important}
@media(max-width:350px){.t{gap:7px;padding:6px 8px;font-size:13px}.tool{font-size:13px;gap:5px}}
@media(min-width:620px){.sheet{left:auto;right:12px;top:12px;bottom:auto;width:410px;max-height:calc(100% - 24px);border:1px solid var(--line);border-radius:20px;padding-bottom:12px}.top:before{display:none}.top{touch-action:auto;padding-top:8px}}
@media print{:host{display:none!important}}`;
  let host,dlg,sheet,view=null;
  const el=(tag,cls,html)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(html)n.innerHTML=html;if(tag==='button')n.type='button';return n;};
  function tile(icon,name,fn,opt){
    const b=el('button','t'+(opt.cls?' '+opt.cls:''),svg(icon)+'<span></span>'),s=b.lastChild;
    s.textContent=name;if(opt.hue)b.style.setProperty('--hue','var(--'+opt.hue+')');
    if(opt.sub){const m=el('small',opt.warn?'warn':'');m.textContent=opt.sub;s.append(m);}
    if(opt.here){b.setAttribute('aria-current','page');}
    b.onclick=()=>{close();fn();};
    return b;
  }
  const modeBtn=()=>document.getElementById('ts-ops-switch')||document.getElementById('tdk-kart-btn')||document.getElementById('tk-mode-fallback');
  function settings(){
    const box=el('div','sets'),note=el('p','note');note.setAttribute('role','status');
    const set=(name,get,fn)=>{
      const b=el('button','set'),state=el('b');b.append(name,state);b.setAttribute('role','switch');
      const paint=()=>{const on=get();b.setAttribute('aria-checked',String(on));state.textContent=on?'Açık':'Kapalı';};
      b.onclick=()=>{fn();paint();};paint();box.append(b);
    };
    const theme=window.__tsTheme;
    if(theme)set('Koyu mod',()=>theme.get()==='dark',()=>{theme.toggle();skin();note.textContent=jobPage?'İş emri ekranı her zaman açık renklidir. Seçimin diğer sayfalarda geçerli.':'';});
    const mode=modeBtn(),own=view;
    if(own||mode)set('TEKNOSER',()=>own?own.on():mode.getAttribute('aria-checked')!=='false',()=>{close();own?own.toggle():mode.click();});
    // iPhone bildirimi (Bark): anahtar yalnız bu cihazda saklanır, betikte yok.
    set('Bildirim',()=>!!raw('ts-bark'),()=>{
      if(raw('ts-bark')){if(confirm('iPhone bildirimi bu cihazda kapatılsın mı?'))try{localStorage.removeItem('ts-bark');}catch{}return;}
      const t=prompt('Bark adresini yapıştır (https://api.day.app/...):','');if(t==null)return;
      const v=tsBarkKey(t);
      if(v){try{localStorage.setItem('ts-bark',v);}catch{}tsBark(v,'✅ TEKNOSER · Deneme','iPhone bildirimi açıldı');}
      else if(t.trim())alert('Bark adresi tanınmadı. Yalnız anahtarı yaz: api.day.app/ sonrasındaki harf-rakam dizisi. Girilen: '+t.trim().slice(0,60));
    });
    if(window.tsEsitle)set('Cihaz eşitleme',()=>window.tsEsitle.on(),()=>{close();window.tsEsitle.open();});
    const out=el('button','set exit',svg('cikis')+'Çıkış');out.setAttribute('aria-label','Oturumu kapat');out.onclick=()=>{close();signOut();};
    box.append(out);
    return [box,note];
  }
  function skin(){dlg.classList.toggle('light',(window.__tsTheme?window.__tsTheme.get():document.documentElement.dataset.tsTheme)==='light');}
  function draw(){
    const f=facts(),last=lastJob(),list=here==='sapisemridownloadandlist';
    const top=el('div','top','<h2 id="b">Menü</h2>'),x=el('button','x',svg('kapat'));x.setAttribute('aria-label','Menüyü kapat');x.onclick=()=>close(true);top.append(x);drag(top);
    const jobs=el('div','g jobs');
    jobs.append(tile('is','İş emirleri',()=>{if(!list)location.assign(FORMS+'SapIsEmriDownloadAndList.aspx?operationtype=POS');},
      {cls:'main',here:list,warn:!!f.near,sub:f.near?f.near+' işin süresi bitiyor':f.count?f.count+' günlük iş':''}));
    if(last)jobs.append(tile('son','Son işe dön',()=>openJob(last.no),{hue:'a',sub:last.name}));
    if(window.tsTake?.open){const p=window.tsTake.now(),n=p.miss||p.depot.length;jobs.append(tile('canta','Yanına al',window.tsTake.open,{hue:'a',warn:!!n,sub:p.miss?p.miss+' eksik':n?n+' depodan al':p.needDev?p.needDev+' cihaz'+(p.needSim?', '+p.needSim+' SIM':''):''}));}
    if(!list||window.tsRandevu){
      const [n,t]=raw('ts-randevu-adet').split(' ').map(Number),known=Date.now()-t<3*3600000;
      jobs.append(tile('randevu','Randevu önerisi',()=>{
        if(list)return window.tsRandevu();
        try{sessionStorage.setItem('ts-randevu-ac','1');}catch{}
        location.assign(FORMS+'SapIsEmriDownloadAndList.aspx?operationtype=POS');
      },{hue:'a',warn:known&&n>0,sub:known?n?n+' iş':'Öneri yok':''}));
    }
    const tools=el('div','row');
    for(const [icon,name,fn] of TOOLS){const b=el('button','tool',svg(icon)+name);b.onclick=()=>{close();fn();};tools.append(b);}
    sheet.replaceChildren(top,jobs,tools);
    for(const [title,hue,items] of GROUPS){
      const h=el('h3');h.textContent=title;const g=el('div','g');
      for(const [icon,name,fn,match] of items){
        const o={hue,here:isHere(match)};
        if(icon==='irsaliye'&&f.eirs){o.sub='Bugün yapılmadı';o.warn=true;}
        if(icon==='kapanan'){if(f.closed.unup){o.sub=f.closed.unup+' form yüklenmedi';o.warn=true;}else if(f.closed.today)o.sub='Bugün '+f.closed.today+' iş';}
        g.append(tile(icon,name,fn,o));
      }
      sheet.append(h,g);
    }
    sheet.append(...settings());
  }
  // Başlıktan aşağı çekince kapanır (yalnız telefonda alttan açılan görünüm).
  function drag(handle){
    let y0=null,t0=0,dy=0;
    handle.onpointerdown=e=>{if(e.target.closest('button')||innerWidth>=620)return;y0=e.clientY;t0=e.timeStamp;dy=0;handle.setPointerCapture(e.pointerId);};
    handle.onpointermove=e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);sheet.style.transform='translateY('+dy+'px)';};
    handle.onpointerup=handle.onpointercancel=e=>{if(y0==null)return;y0=null;if(dy>90||dy>24&&dy/(e.timeStamp-t0)>.6)close(true);else sheet.style.transform='';};
  }
  const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  function close(soft){
    if(!dlg||!dlg.open||dlg.dataset.closing)return;
    const phone=innerWidth<620,from=sheet.style.transform||'none',run=[];
    // Süre zamanlayıcıyla ölçülür: arka plandaki sekmede çizim dursa da menü kapanır.
    const end=()=>{delete dlg.dataset.closing;if(dlg.open)dlg.close();run.forEach(a=>a.cancel());sheet.style.transform='';};
    if(!soft||calm()||!sheet.animate)return end();
    dlg.dataset.closing='1';
    run.push(dlg.firstChild.animate({opacity:[1,0]},{duration:140,fill:'forwards'}),
      sheet.animate(phone?{transform:[from,'translateY(100%)']}:{opacity:[1,0]},{duration:140,easing:'ease-in',fill:'forwards'}));
    setTimeout(end,140);
  }
  function show(detail){
    if(dlg&&dlg.open)return close(true);
    view=detail&&detail.view||null;
    if(!host){
      host=document.createElement('ts-menu');const root=host.attachShadow({mode:'open'});
      const st=document.createElement('style');st.textContent=CSS;
      dlg=el('dialog','','<div class="dim"></div><div class="sheet" tabindex="-1"></div>');dlg.setAttribute('aria-labelledby','b');
      sheet=dlg.lastChild;root.append(st,dlg);
      dlg.firstChild.onclick=()=>close(true);
      dlg.addEventListener('cancel',e=>{e.preventDefault();close(true);});
      // Arkadaki sayfa menü açıkken kaymasın.
      const hold=e=>{if(!e.target.closest('.sheet')||sheet.scrollHeight<=sheet.clientHeight)e.preventDefault();};
      dlg.addEventListener('touchmove',hold,{passive:false});dlg.addEventListener('wheel',hold,{passive:false});
    }
    if(!host.isConnected)document.documentElement.append(host);
    serial(false);skin();draw();dlg.showModal();sheet.scrollTop=0;sheet.focus({preventScroll:true});
    if(!calm()&&sheet.animate){
      dlg.firstChild.animate({opacity:[0,1]},{duration:160});
      sheet.animate(innerWidth<620?{transform:['translateY(60px)','none'],opacity:[.4,1]}:{transform:['translateY(-10px)','none'],opacity:[0,1]},{duration:200,easing:'cubic-bezier(.2,.8,.2,1)'});
    }
  }
  document.addEventListener('ts-menu',e=>{e.preventDefault();show(e.detail);});
  window.addEventListener('tdk-mode-557',()=>close());
  // Seri sorgulama adresini sitenin menüsü yüklendiğinde öğren; menüsü olmayan sayfalarda da çalışsın.
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>serial(false),{once:true});else serial(false);
})();
