// ==UserScript==
// @name         TeknoKokpit - Günlük İşlemler
// @namespace    teknodesk-aktar
// @version      6.0.25
// @updateURL    https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/05-gunluk-islemler.user.js
// @downloadURL  https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/05-gunluk-islemler.user.js
// @description  Günlük İşlemler için mobil görünüm.
// @match        https://teknodesk.teknosergroup.com/*
// @grant        none
// @noframes
// @run-at       document-start
// ==/UserScript==

// Yazı boyutu (yazdırmada ve yazdırma sayfalarında devre dışı, fiş biçimi korunur): TEKNOSER açıkken sayfadaki tüm yazılar %85 boyutunda, zaten küçük olanlar (12 px ve altı) %90 (kullanıcı isteği, 2026-12-27; ortak blok; birden çok betik yüklense de bir kez çalışır, OFF'ta geri alınır).
(function tsFontScale(){
  if(window.__tsFs||/print/i.test(location.pathname))return;window.__tsFs=1;
  const F=0.85,MK='tdk_tab_mode_557',done=new Map(),sheets=new WeakMap(),docs=new WeakSet();
  let active=false,queued=false,printing=false;
  const on=()=>{try{let s=sessionStorage.getItem(MK);const o=window.opener;if(s==null&&o&&!o.closed&&o.location.origin===location.origin)s=o.sessionStorage.getItem(MK);return s!=='off'}catch(e){return true}};
  const scale=v=>{v=String(v||'').trim();let m=/^(-?\d*\.?\d+)(px|rem|pt|vw|vh|vmin|vmax)$/i.exec(v);if(m)return +(/px/i.test(m[2])?m[1]<=12?m[1]*.9:Math.max(10.8,m[1]*F):m[1]*F).toFixed(3)+m[2];if(/^(calc|clamp|min|max)\(/i.test(v)&&!/\d(em|%)|var\(/i.test(v))return 'calc('+v+' * '+F+')';return ''};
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
(function(){
'use strict';
if(window.__tsGunlukRun||document.documentElement?.hasAttribute('data-ts-gunluk'))return;window.__tsGunlukRun=1;document.documentElement?.setAttribute('data-ts-gunluk','');
(function crumb(){
  const hide=()=>{if(!document.documentElement.classList.contains('tk-ops'))return;for(const e of document.querySelectorAll('ol,ul,div,nav,span,td')){if(e.dataset.tsCrumb||e.childElementCount>6||e.closest('#ts-board,#tk-ops'))continue;const t=String(e.textContent||'').replace(/\s+/g,' ').trim();if(t.length<60&&/EKRANI\s*[>›»\/]?\s*Detay$/i.test(t)){const box=e.closest('.page-bar,.breadcrumb,ol,ul,nav')||e;box.dataset.tsCrumb='1';box.style.setProperty('display','none','important');}}};
  let q=0;const run=()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;hide();});};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
  new MutationObserver(run).observe(document.documentElement,{childList:true,subtree:true});
})();
function authFold(t) {
  return String(t||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/\s+/g,' ').trim();
}
function setupDispatch(){
  var identity='', plate='';
  // Telefonda (açık kopya) değerler boştur: bir kez elle girilen TC ve plaka bu tarayıcıda hatırlanır.
  try{if(!identity||!plate){var kis=JSON.parse(localStorage.getItem('ts-kisisel')||'{}');identity=identity||kis.tc||'';plate=plate||kis.plaka||'';}}catch(e){}
  document.addEventListener('change',function(e){
    var f=e.isTrusted&&e.target&&e.target.dataset&&e.target.dataset.dispatchField;if(!f)return;
    var v=String(e.target.value||'').replace(/\s+/g,'').toLocaleUpperCase('tr');
    if(f==='identity'?!/^\d{11}$/.test(v):!/^\d{2}[A-ZÇĞİÖŞÜ]{1,3}\d{2,4}$/.test(v))return;
    try{var k=JSON.parse(localStorage.getItem('ts-kisisel')||'{}');k[f==='identity'?'tc':'plaka']=v;localStorage.setItem('ts-kisisel',JSON.stringify(k));}catch(e2){}
  },true);
  var guard='tdk_dispatch_pending_559', stopped=false;
  try{
    sessionStorage.removeItem('tdk_eirs');
    stopped=Date.now()-Number(sessionStorage.getItem(guard))<60000;
    sessionStorage.removeItem(guard);
  }catch(error){stopped=true;}
  var nav=performance.getEntriesByType('navigation')[0];
  if((nav && nav.type!=='navigate') || document.referrer.split('?')[0]===location.origin+location.pathname)stopped=true;
function tsDay(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
  const daily='ts-ei-attempt:'+tsDay(),runKey='ts-ei-flow',ticket='ts-ei-open';
  let flow=null,watch,deadline,settle;
  const label=el=>key(el.value||el.textContent);
  const visible=el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'&&el.getAttribute('aria-hidden')!=='true';
  function status(text){
    let note=document.getElementById('ts-ei-result');
    if(!note){
      note=document.createElement('div');note.id='ts-ei-result';note.setAttribute('role','status');
      note.style.cssText='padding:12px;background:#243936;color:#ebfff7;font:650 14px/1.45 system-ui;border-left:4px solid #8ce1bc;border-radius:12px;margin:8px auto;max-width:540px';
      (document.getElementById('tk-ops')||document.body).after(note);
      if(note.parentElement===document.documentElement)document.body.prepend(note);
    }
    note.textContent=text;
    return note;
  }
  function reset(){
    clearTimeout(deadline);clearTimeout(settle);watch?.disconnect();flow=null;
    try{sessionStorage.removeItem(runKey)}catch{}
  }
  function pause(text){
    if(!flow)return;
    reset();stopped=true;status(text+' Otomatik tekrar yapılmayacak.');
  }
  function transition(step){
    flow.step=step;
    sessionStorage.setItem(runKey,JSON.stringify(flow));
    clearTimeout(deadline);
    deadline=setTimeout(()=>pause('Sonuç doğrulanamadı. Tarihçeyi kontrol et.'),30000);
  }
  function approved(){
    return flow&&flow.day===tsDay()&&Date.now()-flow.time<90000&&Date.now()>=flow.time&&
      document.documentElement.classList.contains('tk-ops')&&
      !document.querySelector('input[type=password]')&&!document.getElementById('tk-ops')?.hidden;
  }
  function cleanGrid(){
    for(const table of document.querySelectorAll('form table')){
      if(!visible(table)||table.querySelector('table'))continue;
      const header=table.tHead?.rows[0]||table.closest('.RadGrid')?.querySelector('.rgHeaderDiv tr')||table.rows[0];
      if(!header)continue;
      const keys=Array.from(header.cells,c=>key(c.textContent));
      const code=keys.indexOf('malzemekodu'),qty=keys.findIndex(x=>/^(adet|miktar)$/.test(x));
      if(code<0||qty<0||!keys.includes('depokodu'))continue;
      const rows=Array.from(table.rows).filter(row=>row!==header&&visible(row)&&!row.matches('.rgPager,.rgFooter,.rgGroupHeader,.rgFilterRow'));
      if(rows.length&&rows.every(row=>row.cells.length===keys.length&&row.cells[code].textContent.trim()&&Number(row.cells[qty].textContent.trim().replace(',','.'))>0))return table;
    }
  }
  const notices='.sweet-alert,.swal2-popup,.swal-modal,.modal-content,.tdk-uyari,.ui-dialog,[role=alertdialog],[role=alert],.alert,.validation-summary-errors,.field-validation-error,.alert-success,.success,[id*="lblMesaj" i],[id*="lblHata" i],[id*="lblSonuc" i],.rwWindowContent';
  function evaluate(locked=false){
    if(!flow)return;
    try{
      if(!approved())return pause('Görünüm veya oturum değişti.');
      const texts=Array.from(document.querySelectorAll(notices)).filter(visible).map(n=>authFold(n.textContent)).filter(Boolean);
      if(texts.some(t=>/hata|basarisiz|olusturulamad|gonderilemed|tekrar|zaten|mevcut|iptal|reddedil|eksik|gecersiz|sorun/.test(t)))return pause('Uyarı var. İşlem sonucunu kontrol et.');
      if(flow.step==='sent'){
        const success=texts.length>0&&texts.every(t=>/(?:^|[^a-z])e[- ]?irsaliye(?:niz|si)?\s+(?:basariyla|basarili(?: bir sekilde)?)\s+(?:gonderil|olusturul)(?:d[iu]|mistir|mustur)(?:[.!\s\[]|$)/.test(t));
        if(!success||texts.some(t=>/emin misiniz|onayliyor|devam etmek|\?/.test(t)))return;
        const back=flow.job;
        localStorage.setItem(daily,'confirmed');reset();
        const no=(texts.join(' ').match(/tki\d{6,}/)||[''])[0].toUpperCase();
        for(const n of document.querySelectorAll(notices))for(const b of n.querySelectorAll('a,button,input[type=button],input[type=submit],span')){if(/^\[?\s*kapat\s*\]?$/i.test((b.value||b.textContent||'').trim())){try{b.click()}catch{}}}
        const pop=document.createElement('div');pop.id='tk-ei-ok';pop.setAttribute('role','status');
        pop.style.cssText='position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;background:rgba(10,14,18,.55);backdrop-filter:blur(3px)';
        pop.innerHTML='<div style="min-width:260px;max-width:88vw;padding:26px 28px 22px;border-radius:18px;background:#1b2229;border:1px solid #2f5d4c;box-shadow:0 18px 50px rgba(0,0,0,.45);text-align:center;font:600 15px system-ui,sans-serif;color:#e9f5ef"><div style="width:58px;height:58px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;background:#173b2f;color:#7ee2b8;font:800 30px system-ui">✓</div><div style="font:800 18px system-ui;color:#a0e3c5">E-İrsaliye başarıyla gönderildi</div><div class="no" style="margin-top:6px;color:#b9c7c0;font-size:13px"></div></div>';
        pop.querySelector('.no').textContent=no;pop.onclick=()=>pop.remove();
        document.body.append(pop);setTimeout(()=>pop.remove(),4000);
        const note=status('E-İrsaliye gönderildi. Önceki sekmeye dönebilirsin. ');
        const close=document.createElement('button');close.type='button';close.textContent=back?'İş emrine dön':'İşlere dön';
        close.onclick=()=>window.close();note.append(close);
        window.close();return;
      }
      if(flow.step!=='listing'||document.visibilityState==='hidden'||document.readyState!=='complete')return;
      if(texts.length||window.Sys?.WebForms?.PageRequestManager?.getInstance()?.get_isInAsyncPostBack?.()||Array.from(document.querySelectorAll('[aria-busy=true],.RadAjaxLoadingPanel')).some(visible))return;
      const grid=cleanGrid();if(!grid)return;
      const inputs=Array.from(document.querySelectorAll('form input')).filter(visible);
      if(!inputs.some(f=>identify(f)==='identity'&&f.value.trim()===identity)||!inputs.some(f=>identify(f)==='plate'&&f.value.trim()===plate))return;
      const buttons=Array.from(grid.closest('form').querySelectorAll('button,input[type=submit],input[type=button],a')).filter(n=>visible(n)&&label(n)==='eirsaliyegonder'&&!n.matches(':disabled,[aria-disabled=true],.aspNetDisabled,.disabled'));
      if(buttons.length!==1)return;
      if(!locked&&navigator.locks){navigator.locks.request('ts-ei-send',()=>evaluate(true)).catch(()=>pause('Gönderim kilidi alınamadı.'));return;}
      if(localStorage.getItem(daily))return pause('Bugün bu tarayıcıda gönderim denendi.');
      localStorage.setItem(daily,'pending');
      transition('sent');status('Gönderim sonucu bekleniyor…');
      buttons[0].click();
    }catch{pause('İşlem doğrulanamadı.')}
  }
  function queue(){clearTimeout(settle);settle=setTimeout(()=>evaluate(false),350)}
  function arm(){
    try{
      const fresh=location.hash.match(/^#ts-ei-([0-9a-f]{32})$/);
      if(fresh){
        const permit=JSON.parse(localStorage.getItem(ticket)||'null');
        history.replaceState(history.state,'',location.pathname+location.search);
        if(!permit||nav?.type==='reload'||permit.nonce!==fresh[1]||permit.day!==tsDay()||Date.now()-permit.time>30000||localStorage.getItem(daily))return;
        localStorage.removeItem(ticket);
        flow=permit;stopped=false;transition('new');
      }else{
        const saved=JSON.parse(sessionStorage.getItem(runKey)||'null');
        sessionStorage.removeItem(runKey);
        if(!saved||!['listing','sent'].includes(saved.step)||nav?.type!=='navigate'||document.referrer.split('?')[0]!==location.origin+location.pathname||saved.day!==tsDay()||Date.now()-saved.time>90000)return;
        flow=saved;stopped=true;transition(saved.step);
      }
      watch=new MutationObserver(queue);
      watch.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['disabled','aria-disabled','aria-busy','class','hidden','style']});
      document.addEventListener('visibilitychange',queue);
      window.addEventListener('load',queue,{once:true});
      document.addEventListener('click',e=>{if(e.isTrusted&&flow&&e.target.closest('form [data-dispatch-action],#tdk-topnav,#ts-ops-switch,form [data-tk-action]'))pause('Elle işlem seçildi.')},true);
      document.addEventListener('input',e=>{if(e.isTrusted&&flow)pause('Alanlar değiştirildi.')},true);
      queue();
    }catch{reset();stopped=true}
  }
  arm();
  function key(text){return authFold(text).replace(/[^a-z0-9]/g,'');}
  function identify(el){
    var labels=Array.from(el.labels||[],function(label){return label.textContent;});
    var text=[el.id,el.name,el.placeholder,el.getAttribute('aria-label'),...labels].join(' ');
    var previous=el.previousSibling;
    while(previous && !previous.textContent.trim())previous=previous.previousSibling;
    if(previous && previous.textContent.length<45)text+=' '+previous.textContent;
    var label=key(text);
    if(/plaka|plate/.test(label))return 'plate';
    if(/tckimlik|tckn|kimlikno|tcno|txttc$/.test(label))return 'identity';
  }
  function fill(el,value){
    if(el.value.trim()||el.disabled||el.readOnly)return;
    el.value=value;
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
  }
  var style=document.createElement('style');
  style.textContent=`
  @media screen{
    html.tdk-dispatch,html.tdk-dispatch body{background:#252724!important;color:#eff5ed!important}
    html body [data-dispatch-card]{
      width:min(100%,540px)!important;max-width:100%!important;min-width:0!important;height:auto!important;
      margin:14px auto!important;background:#30332e!important;border:1px solid #50554d!important;
      border-radius:16px!important;box-sizing:border-box!important;padding:16px!important;color:#f0f3ed!important;
      font:600 14px/1.5 system-ui!important;float:none!important
    }
    [data-dispatch-card] :is(div,td,th,span,label,b,strong,table,tbody,tr){
      background-color:transparent!important;color:#ecf1e8!important;max-width:100%!important;box-sizing:border-box!important
    }
    [data-dispatch-card] table{width:100%!important}
    [data-dispatch-card] br+br,[data-dispatch-card] :is([data-dispatch-field],[data-dispatch-action],.RadComboBox)+br{display:none}
    [data-dispatch-card] :is([data-dispatch-field],select){
      display:block!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;
      background:#232520!important;color:#f6f7ef!important;border:1px solid #60675e!important;
      border-radius:10px!important;padding:0 12px!important;font:600 16px system-ui!important;min-height:46px!important;margin:4px 0 10px!important
    }
    [data-dispatch-card] .RadComboBox{display:block!important;width:100%!important;max-width:100%!important;margin:4px 0 10px!important}
    [data-dispatch-card] .RadComboBox :is(table,tr,td,.rcbInputCell,.rcbArrowCell){
      background:#242923!important;border:0!important;height:44px!important;vertical-align:middle!important
    }
    [data-dispatch-card] .RadComboBox .rcbInput{border:0!important;box-shadow:none!important;padding:0 10px!important;font:600 14px system-ui!important;color:#eef7ef!important;background:transparent!important;width:100%!important;box-sizing:border-box!important}
    [data-dispatch-card] .rcbArrowCell{width:30px!important}
    [data-dispatch-card] .rcbArrowCell a:after{content:"⌄";color:#c2dfcd;display:block;text-indent:0;text-align:center}
    [data-dispatch-card] [data-dispatch-action]{
      position:static!important;display:block!important;box-sizing:border-box!important;width:100%!important;height:46px!important;
      margin:8px 0!important;border:1px solid #627569!important;background:#38473e!important;color:#eef8ed!important;
      border-radius:10px!important;font:700 15px/46px system-ui!important;text-align:center!important;cursor:pointer
    }
    [data-dispatch-card] [data-dispatch-action="stoklistele"]{background:#96d6b1!important;color:#163323!important}
    [data-dispatch-card] [data-dispatch-action]:disabled{opacity:.6}
    html[data-ts-theme=light] [data-dispatch-card] [data-dispatch-action=eirsaliyegonder]{background:#98e4c5!important;color:#112d25!important;border-color:#98e4c5!important}
    [data-dispatch-card] h2.tdk-dispatch-title{font:750 19px system-ui!important;color:#a8e3c2!important;margin:0 0 16px!important}
  }`;
  style.id='tk-dispatch-skin';document.head.appendChild(style);
  function sync(){
    var fields=Array.from(document.querySelectorAll('input:not([type]),input[type=text],input[type=tel],input[type=number]')).filter(function(el){
      return el.getClientRects().length && !el.closest('.RadComboBox');
    });
    var ids=fields.filter(function(el){return identify(el)==='identity';});
    var plates=fields.filter(function(el){return identify(el)==='plate';});
    if(ids.length!==1 || plates.length!==1)return;
    var first=ids[0], second=plates[0], panel=first.parentElement;
    var actions, stock;
    while(panel && !panel.matches('body,html')){
      actions=Array.from(panel.querySelectorAll('input[type=submit],input[type=button],button,a')).filter(function(el){
        return el.getClientRects().length && /^(stoklistele|eirsaliyegonder|eirsaliyetarihcesi)$/.test(key(el.value||el.textContent));
      });
      stock=actions.filter(function(el){return key(el.value||el.textContent)==='stoklistele';});
      if(panel.contains(second)&&stock.length===1)break;
      panel=panel.parentElement;
    }
    if(!panel || !stock || stock.length!==1 || !panel.contains(second))return;
    var card=panel.closest('div,fieldset,table,section')||panel;
    if(!card.matches('form,body,html')){
      document.documentElement.classList.add('tdk-dispatch');
      card.setAttribute('data-dispatch-card','');
      if(!card.querySelector('.tdk-dispatch-title') && card.tagName!=='TABLE'){
        var title=document.createElement('h2');
        title.className='tdk-dispatch-title';
        title.textContent='E-İrsaliye oluştur';
        card.prepend(title);
      }
      actions.forEach(function(el){el.dataset.dispatchAction=key(el.value||el.textContent);});
      first.dataset.dispatchField='identity';
      second.dataset.dispatchField='plate';
    }
    if(stopped)return;
    if((first.value.trim() && first.value.trim()!==identity) || (second.value.trim() && second.value.trim()!==plate))return;
    fill(first,identity);
    if(!second.isConnected)return;
    fill(second,plate);
    var button=stock[0];
    if(first.value!==identity || second.value!==plate || !button.isConnected || button.disabled || button.getAttribute('aria-disabled')==='true')return;
    if(window.Sys?.WebForms?.PageRequestManager?.getInstance()?.get_isInAsyncPostBack?.())return;
    stopped=true;
    try{sessionStorage.setItem(guard,String(Date.now()));}catch(error){return;}
    if(flow){
      if(!approved()||cleanGrid()||flow.step!=='new')return pause('Önceden yüklenmiş liste veya oturum doğrulanamadı.');
      transition('listing');status('Stok listeleniyor…');queue();
    }
    button.click();
  }
  document.addEventListener('input',function(e){if(e.isTrusted)stopped=true;},true);
  document.addEventListener('click',function(e){if(e.isTrusted && e.target.closest('[data-dispatch-action]'))stopped=true;},true);
  if(window.Sys?.Application?.add_load)window.Sys.Application.add_load(sync);
  if(document.readyState==='complete')sync();
  else window.addEventListener('load',sync,{once:true});
}
const norm=s=>authFold(s).replace(/[^a-z0-9]/g,'');
const pages={
 sapincidentreportterminalsearchpos:'POS terminal sorgulama',
 stockreportcominglist:'Gelen transferler', stockassign:'Stok transferi',stockreportsendlist:'Gönderilen transferler',
 stockturdegistir:'Stok türü değiştir',stockdeponacek:'Seriyi depona çek',
 stockreporteirsaliye:'E-İrsaliye',sapstockreportlist:'Stoktan malzeme ekle'
};
const file=location.pathname.split('/').pop().replace(/\.aspx$/i,'').toLowerCase();
// Kendi mobil düzeni olmayan eski sayfalar. Bunlarda yalnız renk ve yerleşim uygulanır (tsPlain); alanlara ve düğmelere dokunulmaz.
const plainPages={
 poscustomeripportinfo:'IP / port bilgileri',stockreportcompany:'Firma bazında stok',projebazlistokdegistir:'Proje bazlı stok değiştirme',
 okcsatisreport:'Satış kaydı raporu',documentconfirmreport:'Onay bekleyen dökümanlar',egitimfiledownloadmobile:'Dökümanlar',
 userinfoupdate:'Bilgilerim',sapselectsearchparameters:'Liste sıralama',sapincidenttechinicanclose:'Günlük kapatılan işler',
 serilisayimgiris:'Serili sayım girişi',serisizsayimgiris:'Serisiz sayım girişi',simsayimgiris:'SIM sayım girişi',
 teknisyenintamamladigisayimlar:'Sayım raporu',sayimdepomuguncelle:'Sayım başlat',sayimbitir:'Sayım bitir',
 sayimduzenle:'Sayım düzenle',sayimtutanakekle:'Sayım tutanağı ekle'
};
const tsModeOn=()=>{try{return window.__tsPreferredModeOn?window.__tsPreferredModeOn():sessionStorage.getItem('tdk_tab_mode_557')!=='off';}catch{return true;}};
// Stok defteri. Sitenin stok listelerinde alınma tarihi yok; cihazın stokta ilk göründüğü an bu tarayıcıda tutulur.
// ts-stok-kayit: seri → {ad,durum,ilk,son,cikis?,al,once}. al: bu kez ilk görüldüğü okuma, once: onu göstermeyen önceki okuma (0: defterin ilk okuması).
// ts-stok-okuma: {m|r:{t,s:[seri]}} son tam okumalar (m: Stoktan malzeme ekle, r: Stok listele). ts-stok-guncel: iki okumadan hangisi yeniyse onun seri listesi (01 "Yanına al" ve telefon paneli kullanır).
const stokDefter=window.tsStokDefter=(()=>{
  const K='ts-stok-kayit',G='ts-stok-guncel',O='ts-stok-okuma',DAY=864e5;
  const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d;}catch{return d;}};
  const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
  const start=t=>new Date(t).setHours(0,0,0,0),ago=t=>Math.round((start(Date.now())-start(t))/DAY);
  function load(){
    const rec=get(K,{}),old=Object.values(rec).filter(r=>!r.al);
    if(old.length){
      // Eski kayıtlarda önceki okuma yazmıyor; diğer cihazların görülme anlarından bulunur.
      const times=[...new Set(Object.values(rec).flatMap(r=>[r.ilk,r.son,r.cikis]))].filter(Boolean);
      for(const r of old){r.al=r.ilk;r.once=Math.max(0,...times.filter(t=>t<r.ilk));}
    }
    return rec;
  }
  // list: [{s,ad,durum}]. tam: süzülmemiş ve tek sayfa liste; yalnız o zaman listede olmayan cihaz çıkmış sayılır.
  function write(src,list,tam){
    if(!list.length)return;
    const t=Date.now(),rec=load(),all=get(O,{}),now=new Set(list.map(x=>x.s));
    let prev=all[src];
    if(!prev){const s=src==='m'?get(G,[]):[];prev={s,t:Math.max(0,...s.map(x=>rec[x]?.son||0))};}
    const had=new Set(prev.s);
    for(const {s,ad,durum} of list){
      let r=rec[s];
      // Müşteriye gidip geri gelen cihaz yeniden alınmış sayılır. Üç gün içinde aynı durumla dönen (reddedilen transfer) sayılmaz.
      const back=r?.cikis&&(t-r.cikis>3*DAY||r.durum!==durum),turn=r&&durum==='supheli'&&r.durum!=='supheli';
      if(!r)r=rec[s]={ilk:t};
      if(!r.al||back||turn){r.once=Math.max(prev.t,back?r.cikis:0,turn?r.son||0:0);r.al=t;}
      else if(!had.has(s)&&prev.t>r.once&&prev.t<=r.al)r.once=prev.t;
      Object.assign(r,{ad,durum,son:t});delete r.cikis;delete r.tarih;
    }
    // Listenin yarısından azı tutuyorsa başka bir deponun veya süzülmüş bir sorgunun listesidir.
    if(tam&&(prev.s.filter(s=>now.has(s)).length>=prev.s.length/2||t-prev.t>14*DAY)){
      for(const s of prev.s)if(!now.has(s)&&rec[s]&&!rec[s].cikis)rec[s].cikis=t;
      all[src]={t,s:[...now]};put(O,all);put(G,[...now]);
    }
    put(K,rec);
  }
  // [en yakın, en uzak] kaç gün önce alınmış olabileceği. Uzak uç Infinity: defter başlarken zaten stoktaydı.
  function age(r){
    if(!r)return null;
    const same=r.once&&start(r.once)===start(r.al);
    // Gece veya iş başlamadan önce ilk kez görülen cihaz önceki gün alınmıştır.
    const near=ago(!same&&new Date(r.al).getHours()<9?r.al-DAY:r.al);
    return[near,r.once?Math.max(near,ago(r.once)):Infinity];
  }
  function label([a,b]){
    if(b===Infinity)return a?'En az '+a+' gündür sende':'Alındığı gün bilinmiyor';
    if(a===b)return a===0?'Bugün alındı':a===1?'Dün alındı':a+' gün önce alındı';
    return a===0&&b===1?'Dün ya da bugün alındı':a+'-'+b+' gün önce alındı';
  }
  // Belirsiz aralık dünü kapsıyorsa "dün" sayılır; uyarının kaçmasındansa fazladan görünmesi yeğdir.
  const group=([a,b])=>a>=2?'eski':a===1||b!==Infinity&&b>0?'dun':'';
  return{write,load,age,label,group,last:src=>get(O,{})[src]?.t||0};
})();
// Mac'te iş listesi açıkken "Stok listele" 5 dakikada bir görünmez çerçevede okunur (yalnız sorgu, 07-22; iş listesi de 5 dakikada bir yenilenir). Sonuç deftere ve ts-stok-ozet'e yazılır.
// Herhangi bir cihazda iş kapanınca veya cihaz gönderilince beklemeden okunur, en sık dakikada bir (kullanıcı isteği, 2026-12-28).
// Telefon panelindeki "Şimdi oku": 10 islem.swift ts-stok-iste yazıp haber verir, cevap ts-stok-cevap'tan okunur.
(function stokOku(){
  if(!/^sapisemridownloadandlist$/.test(file)||!/Macintosh/.test(navigator.userAgent)||navigator.maxTouchPoints>1)return;
  const TRY='ts-stok-dene',ISTE='ts-stok-iste',CEVAP='ts-stok-cevap',PATH=/\/Forms\/StockReport(?!.*(?:Send|Receive|Incoming|Coming|Transfer|Detail|Detay|EIrsaliye|Company))\w*\.aspx$/i,MIN=6e4;
  let busy=false,touched=0;
  for(const n of ['pointerdown','keydown','wheel'])addEventListener(n,()=>{touched=Date.now();},{capture:true,passive:true});
  const head=c=>norm(c.textContent).replace(/sirala$/,'');
  const asked=()=>{try{const q=JSON.parse(localStorage.getItem(ISTE));return q&&q.id&&Math.abs(Date.now()-q.t)<3*MIN?q:null;}catch{return null;}};
  const reply=o=>{const q=asked();if(q)try{localStorage.setItem(CEVAP,JSON.stringify({id:q.id,...o}));if(o.d==='bitti')localStorage.removeItem(ISTE);}catch{}};
  const WHY={'bağlantı':'Sitede "Stok listele" bağlantısı bulunamadı.',oturum:"TeknoDesk oturumu kapanmış. Mac'te giriş yap.",'zaman aşımı':'Site stok listesini vermedi. Biraz sonra yeniden dene.'};
  // Stoku değiştirmiş olabilecek son işler: kapanan iş sayısı ile son gönderim. Son okumadakinden farklıysa stok eskimiştir.
  const imza=()=>{try{const g=JSON.parse(localStorage.getItem('ts-giden')||'[]')[0],k=Object.values(JSON.parse(localStorage.getItem('ts-closed-mine')||'{}'));return Math.max(0,...k.filter(r=>r.src!=='kayboldu').map(r=>+r.t||0))+'.'+(g?.t||0);}catch{return'';}};
  function run(hand){
    const h=new Date().getHours(),now=Date.now();hand=hand===true&&!!asked();
    if(hand){
      if(busy)return reply({d:'calisiyor',a:'Stok listesi okunuyor'});
      if(!tsModeOn())return reply({d:'bitti',k:'hata',m:"Mac'te TEKNOSER görünümü kapalı. Onu aç."});
      if(now-stokDefter.last('r')<MIN)return reply({d:'bitti',k:'tamam',m:'Stok az önce okundu.'});
    }
    let last={};try{last=JSON.parse(localStorage.getItem(TRY))||{};}catch{}
    if(!hand&&(busy||h<7||h>=22||now-touched<15000||!tsModeOn()||now-Math.max(stokDefter.last('r'),last.e?0:last.t||0)<(last.i!=null&&last.i!==imza()?1:5)*MIN||last.e&&now-(last.t||0)<(last.e==='bağlantı'?10:20)*MIN))return;
    const link=[...document.links].find(a=>norm(a.textContent)==='stoklistele'&&a.origin===location.origin&&PATH.test(a.pathname));
    const im=imza(),note=e=>{try{localStorage.setItem(TRY,JSON.stringify({t:Date.now(),e,i:im}));}catch{}};
    if(!link){note('bağlantı');return reply({d:'bitti',k:'hata',m:WHY['bağlantı']});}
    busy=true;note('');reply({d:'calisiyor',a:'Stok listesi okunuyor'});
    const fr=document.createElement('iframe');
    fr.setAttribute('sandbox','allow-same-origin allow-scripts allow-forms');fr.setAttribute('aria-hidden','true');fr.tabIndex=-1;
    fr.style.cssText='position:fixed;left:-3000px;top:0;width:1200px;height:900px;border:0;opacity:0;pointer-events:none';
    const stop=(e,n)=>{if(!busy)return;busy=false;clearTimeout(end);fr.remove();note(e||'');reply(e?{d:'bitti',k:'hata',m:WHY[e]||'Stok listesi okunamadı.'}:{d:'bitti',k:'tamam',m:n+' cihaz okundu.'});};
    const end=setTimeout(()=>stop('zaman aşımı'),90000);
    function parse(){
      if(!busy)return;
      const NEED=['malzemekodu','serino','saglam','supheli','arizali'];
      const tr=[...fr.contentDocument.querySelectorAll('table tr')].find(r=>{const c=[...r.cells].map(head);return NEED.every(k=>c.includes(k));});
      if(!tr)return stop('tablo');
      const cols=[...tr.cells].map(head),box=tr.closest('.RadGrid')||tr.closest('table'),k={},list=[];
      // Depo veya teknisyen sütunu varsa şube sorgusudur; sayfalı tabloda liste eksik kalır.
      if(cols.some(c=>/^(depo|depoadi|depokodu|teknisyen)$/.test(c)))return stop('kapsam');
      if(box.querySelectorAll('.rgNumPart a').length>1)return stop('sayfalı');
      for(const r of box.querySelectorAll('tr')){
        if(r===tr||r.cells.length!==cols.length||r.matches('.rgFilterRow,.rgFooter,.rgPager,.rgGroupHeader'))continue;
        const at=c=>r.cells[cols.indexOf(c)].textContent.trim(),ad=at('malzemekodu'),s=at('serino');
        const n=NEED.slice(2).map(c=>Number(at(c).replace(/\./g,'').replace(',','.')));
        if(!/^[\w-]{3,40}$/.test(ad)||!n.every(Number.isFinite))continue;
        const sum=k[ad]=k[ad]||[0,0,0];n.forEach((x,i)=>{sum[i]+=x;});
        if(s)list.push({s,ad,durum:NEED[2+n.findIndex(x=>x>0)]||''});
      }
      if(!list.length)return stop('boş');
      try{localStorage.setItem('ts-stok-ozet',JSON.stringify({t:Date.now(),k,e:''}));}catch{}
      stokDefter.write('r',list,true);stop('',list.length);
    }
    let step=0;
    fr.addEventListener('load',()=>{
      try{
        const w=fr.contentWindow,d=fr.contentDocument;
        if(!d||w.location.href==='about:blank')return;
        if(!PATH.test(w.location.pathname))return stop('oturum');
        if(step===2)return void setTimeout(parse,500);
        if(step)return;
        step=1;
        setTimeout(()=>{
          try{
            if(d.querySelector('form input[type=checkbox]:checked:not(.RadGrid *)'))return stop('kapsam');
            const b=[...d.querySelectorAll('input[type=submit],input[type=button],input[type=image],button,a')].filter(e=>e.getClientRects().length&&norm(e.value||e.textContent||e.title||e.alt)==='listele');
            if(b.length!==1)return stop('listele düğmesi '+b.length);
            const pm=w.Sys?.WebForms?.PageRequestManager?.getInstance();
            if(pm)pm.add_endRequest(new w.Function('f','return function(s,a){f(s,a)}')((_,a)=>{if(a?.get_error?.())stop('sorgu');else setTimeout(parse,500);}));
            step=2;b[0].click();
          }catch{stop('hazırlık');}
        },1200);
      }catch{stop('çerçeve');}
    });
    fr.src=link.href;document.body.append(fr);
  }
  document.addEventListener('ts-stok-iste',()=>run(true));
  setTimeout(run,20000);setInterval(run,20000);
})();
// Telefon panelinden istenen sorgular (kullanıcı isteği, 2026-12-27): "Stok seri sorgula" (cihaz kimde), "Gönderilmiş onay bekleyen transferler", "Gelen transfer" ve "POS terminal sorgulama".
// Mac'te iş listesi açıkken sitenin kendi sayfası görünmez çerçevede açılır; numara yazılır, "Tüm depolar" işaretlenir, Listele'ye (POS'ta Ara'ya) bir kez basılır.
// Sorgu yalnız okur. Ayrı posal isteğinde seçilmiş tek iş devralınabilir. Kabul/Red yok, kendiliğinden tekrar yok. 10 islem.swift ts-sorgu-iste yazıp haber verir, cevap ts-sorgu-cevap'tan okunur.
// Sayfanın tablosu sütun adlarından tanınır: {bos:true} (kayıt yok), null (tanınmadı) ya da {L:[{s,k,a,d,t,b,n,u,e}],cok}. s seri, k kod, a ad, d depo, t tarih, b belge, n adet, u tür, e öteki sütunlar.
function tsSorguTablo(d,tur){
  const ad=c=>norm(c.textContent).replace(/sirala$/,''),duz=c=>c.textContent.replace(/\s+/g,' ').trim();
  const BIL=/^(seri(no|numarasi)|malzeme(kodu|adi|aciklamasi|no)?|belgeno|transferno|transfernumarasi|adet|miktar|(gonderen|gonderilen|hedef|kaynak|mevcut|bulundugu|teknisyen)?depo(kodu|adi)?|teknisyen(adi)?|[a-z]*tarihi?|saglam|supheli|arizali|durum|islemsonucu)$/;
  let bas=null,en=1;
  for(const r of d.querySelectorAll('table tr')){
    if(r.closest('.RadComboBox,.RadCalendar,.rgPager,.navbar')||r.querySelector('table'))continue;
    const n=[...r.cells].filter(c=>BIL.test(ad(c))).length;if(n>en){en=n;bas=r;}
  }
  const yok=[...d.querySelectorAll('.rgNoRecords,td[colspan]')].some(n=>/kayitbulunamadi|kayityok|kriterinizeuygun|norecords/.test(norm(n.textContent)));
  if(!bas)return yok?{bos:true}:null;
  const kap=bas.closest('.RadGrid')||bas.closest('table'),K=[...bas.cells].map(c=>[ad(c),duz(c)]),L=[];
  const ALICI=tur==='gelen'?/^(gonderen|kaynak)/:/^(gonderilen|hedef|alici|alan)/,DEPO=/depo|teknisyen/;
  for(const r of kap.querySelectorAll('tr')){
    if(r===bas||r.matches('.rgFilterRow,.rgFooter,.rgPager,.rgGroupHeader,.rgCommandRow,.rgNoRecords')||r.closest('thead')&&r!==bas)continue;
    let kay=0;if(r.cells.length!==K.length){const i=[...r.cells].findIndex(c=>c.querySelector('input[type=checkbox]')),j=K.findIndex(k=>/^(sec|secim|seciminiz|toplusil)$/.test(k[0]));if(i<0||r.cells.length<3)continue;kay=(j<0?K.findIndex(k=>BIL.test(k[0]))-1:j)-i;if(Math.abs(kay)>2)continue;}
    const x={s:'',k:'',a:'',d:'',t:'',b:'',n:'',u:'',e:[]};let depo2='';
    [...r.cells].forEach((c,i)=>{
      const [k,y]=K[i+kay]||['',''],v=duz(c);if(!v||c.querySelector('input:not([type=hidden]),select,textarea,button'))return;
      const st=/^(saglam|supheli|arizali)$/.exec(k)?.[1];
      if(st){if(parseFloat(v.replace(/\./g,'').replace(',','.'))>0||/^(x|evet|✓)$/i.test(v))x.u=st;}
      else if(/^seri(no|numara)/.test(k)&&!x.s)x.s=v;
      else if(/^(malzemekodu|malzeme|malzemeno|parcakodu)$/.test(k)&&!x.k)x.k=v;
      else if(/^(malzemeadi|malzemeaciklamasi|malzemetanimi|cihazadi|model)$/.test(k)&&!x.a)x.a=v;
      else if(/tarih/.test(k)&&!x.t)x.t=v;
      else if(DEPO.test(k)){
        // Gönderilende alıcı, gelende gönderen, sorgulamada bulunduğu depo öne çıkar; kod ile ad birleşir.
        if(tur!=='seri'&&!ALICI.test(k))depo2=depo2.includes(v)?depo2:(depo2+' '+v).trim();
        else if(!x.d.includes(v))x.d=/^\d/.test(v)?(v+' '+x.d).trim():(x.d+' '+v).trim();
      }
      else if(/^(belgeno|transferno|transfernumarasi|belgenumarasi)$/.test(k)&&!x.b)x.b=v;
      else if(/^(adet|miktar|stok|stokadedi)$/.test(k)){if(!/^0*1(?:[.,]0+)?$/.test(v))x.n=v;}
      else if(/^(stokturu|tur|durum|stokdurumu)$/.test(k)&&/saglam|supheli|arizali/.test(norm(v)))x.u=/saglam|supheli|arizali/.exec(norm(v))[0];
      else if(y&&x.e.length<4)x.e.push([y.slice(0,30),v.slice(0,60)]);
    });
    if(!x.d&&depo2)x.d=depo2;
    if(x.s||x.k||x.a||x.d)L.push(Object.fromEntries(Object.entries(x).filter(([,v])=>v.length)));
  }
  return L.length?{L,cok:kap.querySelectorAll('.rgPager .rgNumPart a').length>1}:yok||kap.querySelector('.rgNoRecords')?{bos:true}:null;
}
// POS terminal sorgulamanın sonuç tablosu: {L:[{a işyeri, b iş emri, d kimin üstünde, t tarih, e öteki sütunlar}]}. Telefon numarası telefona gönderilmez.
// Düğme yalnız kendi satırında aranır. İsimsiz, engelli veya birden çok aday varsa devir yapılmaz.
function tsPosAlDugme(row,K){
  const L=[];
  [...row.cells].slice(0,K.length).forEach((c,i)=>{
    const bas=K[i][0];
    for(const b of c.querySelectorAll('a,input[type=submit],input[type=button],input[type=image],button,img[onclick]')){
      if(b.closest('.ts-term-btn')||b.matches(':disabled,[aria-disabled=true],.aspNetDisabled')||b.closest('[hidden],[inert],[aria-disabled=true]')||b.parentElement?.closest('a,button'))continue;
      const ad=norm([bas,b.title,b.alt,b.value,b.textContent,b.getAttribute('aria-label'),b.querySelector('img')?.title,b.querySelector('img')?.alt,b.id,b.getAttribute('onclick')].join(' '));
      if(!/ustumecek|uzerime(al|cek)|uzerine(al|cek)|ustune(al|cek)|ustumeal|kendimeata|assigntome|takeownership/.test(ad))continue;
      if((!b.hasAttribute('data-ts-term-hidden')||!c.hasAttribute('data-ts-act'))&&(!b.getClientRects().length||b.ownerDocument.defaultView.getComputedStyle(b).visibility==='hidden'))continue;
      L.push(b);
    }
  });
  return L.length===1?L[0]:null;
}
function tsPosTablo(d,bag,yerel=false){
  const ad=c=>norm(c.textContent).replace(/sirala$/,''),duz=c=>c.textContent.replace(/\s+/g,' ').trim(),BIL=/^(isemri(numarasi|no)?|bildirimno|(uye)?isyeri(adi|no)|terminal(no|numarasi)|durum|bildirimtarihi|teknisyen(adi)?|istipi|seri(no|numarasi))$/;
  let bas=null,en=2;for(const r of d.querySelectorAll('table tr')){if(r.closest('.RadComboBox,.RadCalendar,.rgPager,.navbar')||r.querySelector('table'))continue;const n=[...r.cells].filter(c=>BIL.test(ad(c))).length;if(n>en){en=n;bas=r;}}
  const yok=[...d.querySelectorAll('.rgNoRecords,td[colspan]')].some(n=>/kayitbulunamadi|kayityok|kriterinizeuygun|norecords/.test(norm(n.textContent)));
  if(!bas)return yok?{bos:true}:null;
  // Terminal, seri ve iş emri sütunları dışında telefona benzeyen her sayı silinir.
  const kap=bas.closest('.RadGrid')||bas.closest('table'),K=[...bas.cells].map(c=>[ad(c),duz(c)]),L=[],tel=v=>yerel?v:v.replace(/(?<!\d)(?:\+?90|0)?[\s(.-]*[2-5]\d{2}[\s).-]*\d{3}[\s.-]*\d{2}[\s.-]*\d{2}(?!\d)/g,'').replace(/\s+/g,' ').trim();
  for(const r of kap.querySelectorAll('tr')){
    if(r===bas||r.cells.length!==K.length&&!(yerel&&r.hasAttribute('data-ts-term-row')&&r.cells.length>K.length)||r.matches('.rgFilterRow,.rgFooter,.rgPager,.rgGroupHeader,.rgCommandRow,.rgNoRecords'))continue;
    const x={a:'',b:'',d:'',t:'',e:[]};
    const gorev=[];
    [...r.cells].slice(0,K.length).forEach((c,i)=>{
      const [k,y]=K[i],v=duz(c);if(!v||!k||c.hasAttribute('data-ts-act')||!yerel&&/tel(efon)?|gsm|cep/.test(k))return;
      if(/teknisyen|sorumlu|atanan|issahibi|gorevli|personel|calisan|muhendis|kullanici|kapatan/.test(k)&&!/depo|kod|no$|numara|aciklama|not|tarih|saat|tel|gsm|hata|uzerineal|ustune|olustur|acan|kaydeden|giren|degistir/.test(k)){
        if(/\p{L}{2}/u.test(tel(v)))gorev.push([/^teknisyen(?:ad.*|ismi)?$/.test(k)?0:/atanan|sorumlu/.test(k)?1:2,tel(v).slice(0,80)]);
        return;
      }
      if(k==='durum'){const [renk,durum]=tsPosDurum(v);x.renk=renk;x.durum=renk==='open'?'Açık':tel(durum).slice(0,80);}
      if(/^(uye)?isyeriadi$/.test(k)&&!x.a)x.a=tel(v).slice(0,120);else if(/^isemri(numarasi|no)?$/.test(k)&&!x.b)x.b=v.slice(0,40);else if(k==='bildirimtarihi'&&!x.t)x.t=v.slice(0,40);
      else if(yerel||x.e.length<10){const w=/^(terminal|uyeisyerino|seri|isemri|bildirimno|musteri\w*no)/.test(k)?v:tel(v);if(w)x.e.push([y.slice(0,30),w.slice(0,140)]);}
    });
    x.d=gorev.sort((a,b)=>a[0]-b[0])[0]?.[1]||'';
    if(!x.b)x.b=x.e.find(([h])=>norm(h)==='bildirimno')?.[1]||'';
    const al=/^\d{6,14}$/.test(x.b)&&x.renk!=='good'&&x.renk!=='bad'&&tsPosAlDugme(r,K);
    if(al)x.al='1';
    if(x.renk&&x.renk!=='open')x.sf='1';
    if(x.a||x.b||x.e.length>1){
      const kayit=Object.fromEntries(Object.entries(x).filter(([,v])=>v.length));
      L.push(kayit);bag?.set(kayit,{row:r,al});
    }
  }
  return L.length?{L,cok:kap.querySelectorAll('.rgPager .rgNumPart a').length>1}:yok?{bos:true}:null;
}
// BŞRL = başarılı (yeşil), SRNL = sorunlu (kırmızı), açık çağrı = güncel açık (mavi), diğerleri amber.
function tsPosDurum(txt){
  const f=norm(txt),tone=/^srnl|iptal|ulasilamadi|olumsuz|basarisiz|sorun|hata|yapilamadi|bulunamadi|eksik|\bret\b|\bred\b|reddedil/.test(f)?'bad':/^bsrl|basarili|tamam|kapandi|kapatildi|kuruldu|yapildi|onay|cozuldu/.test(f)?'good':/^acik|acik(cagri)?$|guncel/.test(f)?'open':'wait';
  return[tone,tone==='good'?'Başarılı':tone==='bad'&&/^srnl|sorunlu/.test(f)?'Sorunlu':tone==='open'?'Güncel açık':txt];
}
// Panelden yapılan POS araması da "Son aramalar"a yazılır (kullanıcı, 2026-12-28): işyeri adı ve durum en yeni bildirimden alınır, sonuç çıkmadıysa eskisi kalır.
function tsPosGecmis(gecmis,x,L,simdi){
  const an=t=>{const m=/(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/.exec(t||'');return m?new Date(+m[3],m[2]-1,+m[1],+m[4]||0,+m[5]||0).getTime():0;};
  const eski=(Array.isArray(gecmis)?gecmis:[]).filter(y=>y&&(y.t||y.s)),id=esitBirlestir.TERM.id,ayni=eski.find(y=>id(y)===id(x))||{};
  const son=(L||[]).reduce((a,b)=>!a||an(b.t)>an(a.t)?b:a,null),st=son?.e?.find(([k])=>norm(k)==='durum')?.[1],[k,d]=st?tsPosDurum(st):[],yeni=son&&(son.a||st)?{w:son.a||'',d:d||'',k:k||''}:{w:ayni.w,d:ayni.d,k:ayni.k};
  return[{b:x.b||'',t:x.t||'',s:x.s||'',a:simdi,...yeni},...eski.filter(y=>y!==ayni)].slice(0,esitBirlestir.TERM.max);
}
// POS sorgusunun kutusu: numara cihaz serisi gibiyse seri kutusu, değilse terminal kutusu. Tek ve kesin bulunamazsa null.
function tsPosAlan(form,no){
  if(!form)return null;
  const gor=e=>e.getClientRects().length,I=[...form.querySelectorAll('input[type=text],input:not([type]),textarea')].filter(i=>gor(i)&&!i.disabled&&!i.readOnly&&!i.closest('.RadGrid,table.rgMasterTable,.RadComboBox'));
  const yazi=i=>{let t=[...(i.labels||[])].map(l=>l.textContent).join(' ');for(let e=i;!t.trim()&&e&&e!==form;e=e.parentElement){for(let p=e.previousSibling;p&&!t.trim();p=p.previousSibling){if(p.nodeType===1&&(p.matches('input,select,textarea')||p.querySelector('input:not([type=hidden]),select,textarea')))return norm(t);t=p.textContent||'';}}return norm(t);};
  const seri=/\*/.test(no)||no.length>10,B=I.map(i=>{const k=norm(i.id+' '+i.name);return[i,/terminal|seri/.test(k)?k:yazi(i)];}),sec=B.filter(([,t])=>seri?/seri/.test(t):/terminal/.test(t)&&!/seri/.test(t)).map(x=>x[0]);
  const ara=[...form.querySelectorAll('input[type=submit],input[type=button],button')].filter(b=>gor(b)&&norm(b.value||b.textContent)==='ara');
  return sec.length===1&&ara.length===1?{kutu:sec[0],ara:ara[0]}:null;
}
// POS terminal sorgulamanın banka kutusu; Mozilla'daki sayfa ve Mac'in okuduğu görünmez sayfa aynı kodu kullanır (w: sayfanın kendi penceresi).
function tsBankaKutu(form,w){
  // Banka kutusu: kimliğinde ya da hemen yanındaki etikette "banka" geçen select / RadComboBox (sonuç tablosu dışında).
  const cands=[...form.querySelectorAll('select,.RadComboBox')].filter(e=>!e.closest('.RadGrid,table.rgMasterTable,.ts-bp,[data-ts-term-grid]')&&(e.tagName!=='SELECT'||!e.closest('.RadComboBox')));
  const lab=e=>{const p=e.parentElement;return norm(e.id+' '+(p?[...p.childNodes].filter(n=>n!==e&&!(n.nodeType===1&&n.classList.contains('ts-bp'))).map(n=>n.textContent).join(' '):'')+' '+(p?.previousElementSibling?.textContent||''));};
  const ctl=cands.find(e=>/bank/.test(lab(e)));
  if(!ctl)return null;
  const field=ctl.parentElement;
  const sel=ctl.tagName==='SELECT'?ctl:null;
  if(sel)return{field,el:sel,items:()=>[...sel.options].filter(o=>o.text.trim()&&!o.hidden).map((o,i)=>({text:o.text.trim(),pick:()=>{sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));}})),current:()=>sel.selectedOptions[0]?.text.trim()||''};
  const rc=ctl;
  const api=()=>{try{return w.$find&&w.$find(rc.id);}catch(e){return null;}};
  const input=rc.querySelector('input.rcbInput,input[type=text]');
  return{field,el:rc,items:()=>{const c=api();if(c&&c.get_items){const it=c.get_items(),n=it.get_count(),out=[];for(let i=0;i<n;i++){const x=it.getItem(i);const t=(x.get_text()||'').trim();if(t)out.push({text:t,pick:()=>{x.select();}});}return out;}
      return [...form.ownerDocument.querySelectorAll('#'+CSS.escape(rc.id)+'_DropDown .rcbList li')].map(li=>({text:li.textContent.trim(),pick:()=>{li.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));li.click();}})).filter(x=>x.text);},
    current:()=>{const c=api();return((c&&c.get_text&&c.get_text())||input?.value||'').trim();},input};
}
(function sorguOku(){
  if(!/^sapisemridownloadandlist$/.test(file)||!/Macintosh/.test(navigator.userAgent)||navigator.maxTouchPoints>1)return;
  const ISTE='ts-sorgu-iste',CEVAP='ts-sorgu-cevap',GIDEN=/\/stockreportsendlist\.aspx$/i,FORM=/^\/teknodesk\/sapcontent\/forms\/\w+\.aspx$/i;let suren=null;
  const adres=tur=>{
    const L=[...document.links].filter(a=>a.origin===location.origin&&FORM.test(a.pathname));
    if(tur==='pos')return new URL('SAPIncidentReportTerminalSearchPOS.aspx',location.href).href;
    if(tur==='gelen')return L.find(a=>/^gelenonaybekleyentransfer/.test(norm(a.textContent))&&!GIDEN.test(a.pathname))?.href||new URL('StockReportComingList.aspx?opentype=new',location.href).href;
    if(tur==='giden')return L.find(a=>GIDEN.test(a.pathname))?.href||new URL('StockReportSendList.aspx?opentype=new',location.href).href;
    const a=L.find(a=>/^stokserisorgula/.test(norm(a.textContent)));if(a)return a.href;
    try{const u=new URL(localStorage.getItem('ts-serial-route')||'',location.origin);return u.origin===location.origin&&FORM.test(u.pathname)?u.href:'';}catch{return '';}
  };
  function calis(){
    let q;try{q=JSON.parse(localStorage.getItem(ISTE));localStorage.removeItem(ISTE);}catch{}
    if(!q?.id||!(Math.abs(Date.now()-q.t)<18e4)||!['seri','giden','gelen','pos','posal'].includes(q.is))return;
    const devir=q.is==='posal',bag=new Map();
    if(devir)q.is='pos';
    const yaz=o=>{try{localStorage.setItem(CEVAP,JSON.stringify({id:q.id,...o}));}catch{}},noLu=q.is==='seri'||q.is==='pos'&&!!q.seri,no=noLu?tsSeriSap(q.seri||''):'';
    if(devir&&(!no||!q.banka||!/^\d{6,14}$/.test(q.isno)||q.cevap!==true||typeof q.kisi!=='string'))return yaz({d:'bitti',k:'hata',m:'İş bilgileri eksik.'});
    if(noLu&&!/^[\w*./-]{4,40}$/.test(no))return yaz({d:'bitti',k:'hata',m:'Numara okunamadı.'});
    // Yeni istek geldiyse öncekinin sonucuna bakan kalmamıştır.
    suren?.();const href=adres(q.is),yol=href&&new URL(href).pathname.toLowerCase();
    if(!href)return yaz({d:'bitti',k:'hata',m:'Sitede "Stok seri sorgula" bağlantısı bulunamadı.'});
    yaz({d:'calisiyor',a:'TeknoDesk sayfası açılıyor'});
    const fr=document.createElement('iframe');fr.setAttribute('sandbox','allow-same-origin allow-scripts allow-forms');fr.setAttribute('aria-hidden','true');fr.tabIndex=-1;
    fr.style.cssText='position:fixed;left:-3000px;top:0;width:1200px;height:900px;border:0;opacity:0;pointer-events:none';
    let adim='',tum=false,sec=false,gidiyor=false,sure=0,bak=0,kutu='';
    const kapa=()=>{clearTimeout(sure);clearTimeout(bak);adim='bitti';fr.remove();if(suren===kapa)suren=null;},son=o=>{if(adim==='bitti')return;kapa();yaz({d:'bitti',...o});},hata=m=>son({k:'hata',m});
    suren=kapa;sure=setTimeout(()=>hata('Site cevap vermedi. Biraz sonra yeniden dene.'),9e4);
    const mesgul=()=>{try{return !!fr.contentWindow.Sys.WebForms.PageRequestManager.getInstance().get_isInAsyncPostBack();}catch{return false;}};
    const uyari=d=>[...new Set([...d.querySelectorAll('.validator,[id*=Validator],[role=alert],.alert,.has-error,.error,.sweet-alert p')].filter(n=>n.getClientRects().length&&fr.contentWindow.getComputedStyle(n).visibility!=='hidden').map(n=>n.textContent.replace(/\s+/g,' ').trim()).filter(t=>t&&t.length<200))].slice(0,2).join(' ');
    let mesaj='';
    function oku(){
      if(adim!=='liste'&&adim!=='devir')return;
      const d=fr.contentDocument,r=q.is==='pos'?tsPosTablo(d,bag):tsSorguTablo(d,q.is),u=uyari(d);
      if(devir){
        const L=(r?.L||[]).filter(x=>x.b===q.isno),x=L[0],b=bag.get(x)?.al,w=fr.contentWindow;
        if(adim==='devir'){
          const metin=norm(mesaj||u);
          if(/basariyla(uzer|atan|alin)|islem(basariyla|basarili)|uzerinize(alin|atan)|uzerinizegec/.test(metin)&&!/basarisiz|hata|olmadi/.test(metin))return son({k:'alindi',m:'İş emri üstüne alındı.'});
          return son({k:'kontrol',m:'İşlem gönderildi. Güncel teknisyeni yeniden sorgulayarak kontrol et.'});
        }
        if(L.length!==1||!b||!b.isConnected||(x.d||'')!==q.kisi||norm(tsBankaKutu(d.querySelector('form'),w)?.current())!==norm(q.banka))return hata('İş veya teknisyen değişti ya da düğme kullanılamıyor. Yeniden sorgula.');
        adim='devir';yaz({d:'calisiyor',a:'İş emri üstüne alınıyor'});
        // Kullanıcı yalnız bu satırdaki devir için onay verdi. Farklı bir soru kabul edilmez.
        w.confirm=t=>{const f=norm(t);return /uzerinize|ustunuze|uzerime|ustume/.test(f)&&!/sil|iptal|kapat|reddet|transfer/.test(f)&&[...String(t).matchAll(/\d{6,}/g)].every(m=>m[0]===q.isno);};
        w.alert=t=>{mesaj=String(t);};
        b.click();
        clearTimeout(bak);bak=setTimeout(()=>{if(adim==='devir'&&!gidiyor&&!mesgul())oku();},3200);return;
      }
      if(q.is==='pos'&&(r?.L||r?.bos)&&kutu)try{localStorage.setItem('ts-term-gecmis',JSON.stringify(tsPosGecmis(JSON.parse(localStorage.getItem('ts-term-gecmis')||'[]'),{b:tsBankaKutu(d.querySelector('form'),fr.contentWindow)?.current()||q.banka||'',[kutu]:no},r.L,Date.now())));}catch{}
      if(r?.L){
        // Cevap telefona tek şifreli iletiyle gider; sığmayan satır sayısıyla söylenir.
        const L=r.L.slice(0,q.is==='seri'?8:q.is==='pos'?12:80);while(JSON.stringify(L).length>6200)L.pop();
        return son({k:'tamam',l:L,n:r.L.length,m:r.cok?'ilk':''});
      }
      if(r?.bos)return son({k:'yok',l:[],n:0,m:u});
      hata(u?'Site: '+u:'Site listeyi göstermedi.');
    }
    function hazirla(){
      if(!['sayfa','tum','banka'].includes(adim))return;const w=fr.contentWindow,d=fr.contentDocument;
      if(q.is==='seri'){
        const a=tsSeriAlan(d.querySelector('form'));if(!a)return hata('Seri sorgulama sayfası tanınmadı.');
        if(a.tum&&!a.tum.checked){
          if(tum)return hata('"Tüm depolar" işaretlenemedi.');
          tum=true;adim='tum';a.tum.click();
          // Kutu sayfayı yenilerse sonraki adım yenilenince, yenilemezse burada başlar.
          return void(bak=setTimeout(()=>{if(adim==='tum'&&!gidiyor&&!mesgul()&&fr.contentDocument===d)hazirla();},1500));
        }
        adim='liste';yaz({d:'calisiyor',a:'Bütün depolarda aranıyor'});tsSeriDoldur(a.seri,no,w);return a.listele.click();
      }
      if(q.is==='pos'){
        // Site bankasız aramaz. Seçilecek ad sitenin kendi listesinden gelir; seçilmemişse ya da listede yoksa telefona liste döner, arama yapılmaz.
        const form=d.querySelector('form'),b=form&&tsBankaKutu(form,w),B=(b?.items()||[]).filter(x=>!/^(lutfen|bir|banka)*sec(in|iniz)?$/.test(norm(x.text)));
        const liste=m=>{const T=[...new Set(B.map(x=>x.text.replace(/\s+/g,' ')))],n=T.length;while(JSON.stringify(T).length>6000)T.pop();son({k:'banka',bl:T,n,m});};
        if(devir&&!b)return hata('Banka doğrulanamadı.');
        if(!q.seri)return B.length?liste(''):hata('Banka listesi okunamadı.');
        if(b){
          const X=B.filter(x=>norm(x.text)===norm(q.banka||''));
          if(!B.length)return hata('Banka listesi okunamadı.');
          if(!q.banka||!X.length)return liste(q.banka?'Seçtiğin banka sitenin listesinde yok.':'Önce bankayı seç.');
          if(norm(b.current())!==norm(X[0].text)){
            if(sec)return hata('Banka seçilemedi.');
            sec=true;adim='banka';yaz({d:'calisiyor',a:'Banka seçiliyor'});X[0].pick();
            // Seçim sayfayı yenilerse sonraki adım yenilenince, yenilemezse burada başlar.
            return void(bak=setTimeout(()=>{if(adim==='banka'&&!gidiyor&&!mesgul()&&fr.contentDocument===d)hazirla();},1500));
          }
        }
        const a=tsPosAlan(form,no);if(!a)return hata('POS sorgulama sayfası tanınmadı.');
        kutu=/seri/.test(norm(a.kutu.id+' '+a.kutu.name))?'s':'t';adim='liste';yaz({d:'calisiyor',a:'Kayıtlar aranıyor'});tsSeriDoldur(a.kutu,no,w);return a.ara.click();
      }
      // Gelen liste sayfa açılınca dolu gelebilir; o zaman hiçbir düğmeye basılmaz.
      if(q.is==='gelen'&&tsSorguTablo(d,q.is)?.L){adim='liste';return oku();}
      const b=[...d.querySelectorAll('input[type=submit],input[type=button],input[type=image],button,a')].filter(e=>e.getClientRects().length&&/^(stok)?listele$/.test(norm(e.value||e.textContent||e.title||e.alt)));
      if(!b.length&&q.is==='gelen'){adim='liste';return oku();}
      if(b.length!==1)return hata('Listele düğmesi bulunamadı.');
      adim='liste';yaz({d:'calisiyor',a:'Liste isteniyor'});b[0].click();
    }
    const ilerle=()=>{clearTimeout(bak);bak=setTimeout(()=>{try{if(mesgul())return ilerle();adim==='liste'||adim==='devir'?oku():hazirla();}catch{hata('Sayfa okunamadı.');}},adim==='sayfa'?1200:500);};
    fr.addEventListener('load',()=>{
      try{
        const w=fr.contentWindow;if(!fr.contentDocument||w.location.href==='about:blank')return;
        gidiyor=false;w.addEventListener('beforeunload',()=>{gidiyor=true;});
        if(w.location.pathname.toLowerCase()!==yol)return hata("TeknoDesk oturumu kapanmış. Mac'te giriş yap.");
        const pm=w.Sys?.WebForms?.PageRequestManager?.getInstance();
        if(pm)pm.add_endRequest(new w.Function('f','return function(s,a){f(s,a)}')((_,a)=>{if(a?.get_error?.())hata('Site sorguyu tamamlayamadı.');else ilerle();}));
        if(!adim)adim='sayfa';ilerle();
      }catch{hata('Sayfa açılamadı.');}
    });
    fr.src=href;document.body.append(fr);
  }
  document.addEventListener(ISTE,calis);
})();
// Mac'te iş listesi açıkken TeknoDesk ana sayfasındaki dört grafik (Başarılı Müdahale, Randevusuz, Anlık Kapama, SLA) 2 saatte bir okunur. Yalnız sayfa istenir, form gönderilmez.
// ts-oran: {t,v:{b,r,a,s},g:{gün:[b,r,a,s]}}. Telefon paneli gösterir (09 panel.py).
(function oranOku(){
  if(!/^sapisemridownloadandlist$/.test(file)||!/Macintosh/.test(navigator.userAgent)||navigator.maxTouchPoints>1)return;
  const K='ts-oran',HOUR=36e5,read=()=>{try{return JSON.parse(localStorage.getItem(K))||{};}catch{return{};}};
  let busy=false,tried=0;
  function parse(html){
    const v={};
    for(const m of html.matchAll(/\$create\(Telerik\.Web\.UI\.RadHtmlChart,\s*(\{.*?\}),\s*null,\s*null/gs)){
      try{
        const d=JSON.parse(m[1]),title=/text:\s*'([^']*)'/.exec(d._chartTitle)?.[1]||'',src=typeof d._dataSource==='string'?JSON.parse(d._dataSource):d._dataSource;
        const k=/^sla/i.test(title)?'s':/randevusuz/i.test(title)?'r':/kapama/i.test(title)?'a':/^ba\S*\s+m/i.test(title)?'b':'',n=(src.find(x=>x.IsExploded)||src[0]).MarketShare;
        if(k&&typeof n==='number'&&n>=0&&n<=100)v[k]=n;
      }catch{}
    }
    return v;
  }
  async function run(){
    const now=Date.now(),h=new Date(now).getHours(),old=read();
    if(busy||!tsModeOn()||now-tried<HOUR/2||now-(old.t||0)<2*HOUR||old.t&&(h<7||h>=23))return;
    busy=true;tried=now;
    try{
      const r=await fetch('/TEKNODESK/default.aspx',{credentials:'same-origin',cache:'no-store'});
      if(r.ok&&/\/default\.aspx$/i.test(new URL(r.url).pathname)){
        const v=parse(await r.text());
        if(Object.keys(v).length){
          const d=new Date(now),day=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
          const g={...old.g,[day]:['b','r','a','s'].map(k=>v[k]??null)};
          for(const x of Object.keys(g).sort().slice(0,-60))delete g[x];
          localStorage.setItem(K,JSON.stringify({t:now,v,g}));
        }
      }
    }catch{}
    busy=false;
  }
  setTimeout(run,30000);setInterval(run,5*60000);
})();
// Cihaz eşitleme. Aşağıdaki kayıtlar kullanıcının GitHub hesabındaki tek gizli notta (gist) şifreli durur; her cihaz okur, birleştirir, fark varsa yazar.
// Gidenler: son aramalar, son barkodlar, stok defteri ve özeti, kapanan işler, form yüklendi işaretleri, çanta işaretleri, POS banka listesi,
// açık işlerin numarası ve haritadaki yeri (07 yazar; ad ve adres yok, kullanıcı onayı 24.12.2026).
// Gitmeyenler: TC ve plaka (ts-kisisel), Bark anahtarı, giriş bilgileri, iş listesi (her cihaz siteden okur), görünüm tercihleri.
// Anahtar yalnız cihazda durur (ts-esitle); şifre ondan türetilir. ts-esitle-durum: not kimliği ve son deneme, ts-esitle-iz: silme ve değişme izi.
const esitBirlestir=(()=>{
  const DAY=864e5,list=x=>Array.isArray(x)?x:[],map=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  const str=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(n=>[n,v[n]])):v);
  // İki kayıttan büyük olanı; eşitlikte sonuç her cihazda aynı çıksın diye metne bakılır.
  const top=(a,b,rank)=>{if(!a||!b)return a||b||null;const d=rank(a)-rank(b);return d>0||!d&&str(a)>=str(b)?a:b;};
  const each=(a,b,join)=>{const o={...map(a)};for(const [k,v] of Object.entries(map(b)))o[k]=o[k]?join(o[k],v):v;for(const k in o)if(!o[k])delete o[k];return o;};
  const only=(o,keep)=>Object.fromEntries(Object.entries(o).filter(([k,v])=>keep(v,k)));
  const time=r=>+r.t||0;
  // Liste: c = "geçmişi temizle" zamanı; ondan eski satırlar hiçbir cihazda geri gelmez.
  function rows(a,b,{id,at,max,age,join},now){
    a=map(a);b=map(b);const c=Math.max(+a.c||0,+b.c||0),m=new Map();
    for(const x of [...list(a.l),...list(b.l)]){
      if(!x||!(at(x)>c)||age&&now-at(x)>=age)continue;
      const k=id(x),o=m.get(k);let n=x;
      if(o){n=top(o,x,at);if(join)n=join(n,n===o?x:o);}
      m.set(k,n);
    }
    return{c,l:[...m.values()].sort((x,y)=>at(y)-at(x)||(str(x)<str(y)?-1:1)).slice(0,max)};
  }
  const TERM={id:x=>[x.b,x.t,x.s].map(v=>String(v||'').toLocaleLowerCase('tr').replace(/\s+/g,' ').trim()).join('|'),at:x=>+x.a||0,max:20,join:(n,o)=>n.w||n.d?n:{...n,w:o.w,d:o.d,k:o.k}};
  const BAR={id:x=>String(x.ser),at:x=>+x.at||0,max:10,age:7*DAY};
  // Stok defteri: en son gören cihaz durumu belirler. Aynı kalışta alınma anı en erken görülme, "once" ondan önceki en yakın okumadır.
  function device(a,b){
    const n=top(a,b,r=>Math.max(+r.son||0,+r.cikis||0)),o=n===a?b:a,r={...n,ilk:Math.min(+a.ilk||Infinity,+b.ilk||Infinity)};
    if(!isFinite(r.ilk))delete r.ilk;
    if(o.cikis&&o.cikis<=n.al)r.once=Math.max(+n.once||0,o.cikis);
    else if(o.durum===n.durum&&o.al&&n.al){r.al=Math.min(n.al,o.al);r.once=Math.max(0,...[n.once,o.once].filter(t=>t<=r.al));}
    return r;
  }
  const sure=r=>r.src!=='kayboldu';
  function closed(a,b){
    const n=top(a,b,r=>(sure(r)?1e14:0)+time(r)),o=n===a?b:a,r={...n};
    for(const k of ['name','term','tip','bank','mc'])if(!r[k]&&o[k])r[k]=o[k];
    if(o.durum&&(!r.durum||o.fromForm&&!r.fromForm)){r.durum=o.durum;if(o.fromForm)r.fromForm=o.fromForm;}
    const p=Math.max(+a.printed||0,+b.printed||0);if(p)r.printed=p;
    // Servis formu gerekir mi (02): işaret + gerekmez, − gerekir; büyüklüğü karar anıdır, son karar geçerli.
    const nf=top(+a.nf||0,+b.nf||0,Math.abs);if(nf)r.nf=nf;else delete r.nf;
    return r;
  }
  function merge(a,b,now=Date.now()){
    a=map(a);b=map(b);
    let kap=each(a.kap,b.kap,closed),acik=only(each(a.acik,b.acik,(x,y)=>top(x,y,time)),r=>now-time(r)<=14*DAY);
    // Bir iş hem kapandı hem kapanmadı olamaz: son işlem geçerli. Sitenin kapananlar listesi kesindir; "listeden kayboldu" ise tek başına kanıt değildir.
    for(const no in acik)if(kap[no]&&sure(kap[no])){if(kap[no].src==='teknoser'||time(kap[no])>=time(acik[no]))delete acik[no];else delete kap[no];}
    kap=Object.fromEntries(Object.entries(kap).filter(([,r])=>now-time(r)<7*DAY).sort(([x,p],[y,q])=>time(q)-time(p)||(x<y?-1:1)).slice(0,300));
    const bare=n=>String(n).replace(/^0+/,''),nos=new Set(Object.keys(kap).map(bare)),bitti=new Set(Object.keys(kap).filter(n=>sure(kap[n])).map(bare));
    const ca=a.canta,cb=b.canta;
    return{v:1,term:rows(a.term,b.term,TERM,now),bar:rows(a.bar,b.bar,BAR,now),
      ozet:top(a.ozet,b.ozet,time),kayit:each(a.kayit,b.kayit,device),okuma:each(a.okuma,b.okuma,(x,y)=>top(x,y,time)),
      kap,acik,form:only(each(a.form,b.form,()=>1),(v,k)=>nos.has(bare(k))),
      banka:only(each(a.banka,b.banka,(x,y)=>top(x,y,r=>(r.b?.length?1e15:0)+(r.v?1e14:0)+time(r))),r=>now-time(r)<=14*DAY),
      // İş yeri: listeyi en son okuyan cihazınki geçerli; kapanan işin yeri tutulmaz. "Listeden kayboldu" kapanma sayılmaz: iş geri gelmiş olabilir, yeri silinirse haritada bir doğru bir yaklaşık görünür.
      yer:only(each(a.yer,b.yer,(x,y)=>top(x,y,time)),(r,no)=>now-time(r)<=14*DAY&&!bitti.has(bare(no))),
      canta:ca&&cb&&ca.d!==cb.d?(ca.d>cb.d?ca:cb):top(ca,cb,time)};
  }
  return{merge,str,TERM,BAR,list,map};
})();
(function tsEsitle(){
  if(window.top!==window||window.tsEsitle||/print/i.test(location.pathname)||!window.crypto?.subtle)return;
  const {merge,str,TERM,BAR,list,map}=esitBirlestir,API='https://api.github.com',FILE='teknoser.txt',NOTE='TEKNOSER cihaz eşitleme (şifreli)';
  const KEY='ts-esitle',ST='ts-esitle-durum',MARK='ts-esitle-iz',FORM='tdk_service_form_added_559_',SIL='ts-term-sil';
  const K={term:'ts-term-gecmis',bar:'tk-recent-barcodes-v1',ozet:'ts-stok-ozet',kayit:'ts-stok-kayit',okuma:'ts-stok-okuma',kap:'ts-closed-mine',acik:'ts-not-closed',banka:'ts-bank-idx',yer:'ts-yer',canta:'ts-canta'};
  const raw=k=>{try{return localStorage.getItem(k);}catch{return null;}},read=k=>{try{return JSON.parse(raw(k)||'null');}catch{return null;}};
  // Aynı anahtar yeniden girilse de önceki oturumdan kalan işler geçersizdir.
  let session=0;
  const put=(k,v)=>{if(k===KEY)session++;try{v==null?localStorage.removeItem(k):localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));}catch{}};
  const token=()=>raw(KEY)||'',state=()=>map(read(ST)),note=o=>put(ST,{...state(),...o});
  const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}return(a>>>0).toString(36)+(b>>>0).toString(36)+s.length;};
  // Yerel kayıtlar. Barkodlarda önceki satırların hepsi gitmişse geçmiş elle temizlenmiştir; bu bilgi diğer cihazlara da gider.
  // Son aramalar yalnız "Geçmişi temizle" ile silinir (SIL anı); kayıt başka nedenle kaybolduysa nottan geri gelir (kullanıcı isteği, 2026-12-28).
  function local(){
    const mark=map(read(MARK)),was=str(mark),now=Date.now(),out={};
    for(const [n,o] of [['term',TERM],['bar',BAR]]){
      const l=list(read(K[n])).filter(x=>x&&o.at(x)),m=map(mark[n]),ids=new Set(l.map(o.id)),old=list(m.s).filter(x=>!o.age||now-x[1]<o.age);
      let c=Math.max(+m.c||0,n==='term'&&+raw(SIL)||0);if(n!=='term'&&old.length&&!old.some(x=>ids.has(x[0])))c=l.length?Math.min(...l.map(o.at))-1:now;
      out[n]={c,l};mark[n]={c,s:l.map(x=>[o.id(x),o.at(x)])};
    }
    const bag=raw(K.canta),bm=map(mark.canta);
    if(bag){const v=map(read(K.canta));if(bm.h!==bag)mark.canta={h:bag,t:bm.h==null?1:now};out.canta=v.d?{d:v.d,k:map(v.k),t:mark.canta.t}:null;}
    if(str(mark)!==was)put(MARK,mark);
    for(const n of ['ozet','okuma','kap','acik','banka','yer'])out[n]=read(K[n]);
    out.kayit=stokDefter.load();out.form={};
    try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(FORM)&&raw(k)==='1')out.form[k.slice(FORM.length)]=1;}}catch{}
    return merge(out,{});
  }
  // Kayıt başka cihazdan değişince sayfadaki bölümler başka sekmeden değişmiş gibi kendini yeniler (01 yanına al, 04 stok, son aramalar).
  const duyur=once=>{for(const k in once)if(raw(k)!==once[k])try{window.dispatchEvent(new StorageEvent('storage',{key:k,oldValue:once[k],newValue:raw(k)}));}catch{}};
  const hal=()=>Object.fromEntries([...Object.values(K),'ts-stok-guncel'].map(k=>[k,raw(k)]));
  function store(m,l){
    const once=hal();yazKayit(m,l);duyur(once);
  }
  function yazKayit(m,l){
    const mark=map(read(MARK)),diff=n=>str(m[n])!==str(l[n]);
    for(const [n,o] of [['term',TERM],['bar',BAR]])if(diff(n)){put(K[n],m[n].l.length?m[n].l:null);mark[n]={c:m[n].c,s:m[n].l.map(x=>[o.id(x),o.at(x)])};}
    if(m.canta&&diff('canta')){const h=JSON.stringify({d:m.canta.d,k:m.canta.k});put(K.canta,h);mark.canta={h,t:m.canta.t};}
    put(MARK,mark);
    for(const n of ['ozet','kayit','kap','acik','banka','yer'])if(m[n]&&diff(n))put(K[n],m[n]);
    if(diff('okuma')){put(K.okuma,m.okuma);const son=o=>[o.m,o.r].filter(Boolean).sort((x,y)=>y.t-x.t)[0],y=son(m.okuma);if(y&&str(y)!==str(son(l.okuma)))put('ts-stok-guncel',list(y.s));}
    for(const n in m.form)if(!l.form[n])put(FORM+n,'1');
  }
  const bytes=s=>new TextEncoder().encode(s),b64=u=>{let s='';u=new Uint8Array(u);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s);},unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const pipe=(u,t)=>new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer();
  let made=null;
  async function secret(t){
    if(made?.t===t)return made;
    const h=await crypto.subtle.importKey('raw',bytes(t),'HKDF',false,['deriveKey','deriveBits']),p=info=>({name:'HKDF',hash:'SHA-256',salt:bytes('teknoser-esitle'),info:bytes(info)});
    return made={t,key:await crypto.subtle.deriveKey(p('aes'),h,{name:'AES-GCM',length:256},false,['encrypt','decrypt']),id:b64(await crypto.subtle.deriveBits(p('id'),h,64))};
  }
  async function seal(m,s){
    const n=crypto.getRandomValues(new Uint8Array(12)),z=window.CompressionStream?1:0;let u=bytes(str(m));if(z)u=await pipe(u,new CompressionStream('gzip'));
    return JSON.stringify({v:1,k:s.id,z,n:b64(n),d:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv:n},s.key,u))});
  }
  const fail=(code,wait)=>Object.assign(new Error(code),{code,wait});
  async function unseal(text,s){
    let j;try{j=JSON.parse(text);}catch{throw fail('bozuk');}
    if(j.v>1)throw fail('surum');if(j.k!==s.id)throw fail('yabanci');
    try{let u=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(j.n)},s.key,unb64(j.d));if(j.z)u=await pipe(u,new DecompressionStream('gzip'));return JSON.parse(new TextDecoder().decode(u));}catch{throw fail('bozuk');}
  }
  async function call(t,path,o={}){
    const c=new AbortController(),end=setTimeout(()=>c.abort(),20000);let r;
    try{r=await fetch(API+path,{method:o.method||'GET',headers:{Authorization:'Bearer '+t,Accept:'application/vnd.github+json',...(o.etag?{'If-None-Match':o.etag}:{})},body:o.body?JSON.stringify(o.body):undefined,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal});}
    catch{throw fail('ag',6e4);}finally{clearTimeout(end);}
    if(r.ok||r.status===304)return r;
    if(r.status===401)throw fail('anahtar',36e5);
    if(r.status===404)throw fail('yok');
    if(r.status===403||r.status===429){const w=+r.headers.get('retry-after')||0,x=r.headers.get('x-ratelimit-remaining')==='0'?+r.headers.get('x-ratelimit-reset')*1000-Date.now():0;throw fail(r.status===403&&!w&&!x?'izin':'yogun',Math.min(36e5,Math.max(w*1000,x,3e5)));}
    throw fail('sunucu',r.status===409?5000:6e4);
  }
  // Not hesapta aranır, yoksa bir kez oluşturulur. İki cihaz aynı anda oluşturursa ikisi de en eskisini kullanır.
  async function find(request,retry){
    const look=async()=>{
      const r=await request('/gists?per_page=100'),sc=r.headers.get('x-oauth-scopes');
      if(sc!=null){const a=sc.split(',').map(x=>x.trim()).filter(Boolean);if(!a.includes('gist'))throw fail('izin',36e5);if(a.length>1)throw fail('fazla',36e5);}
      return(await r.json()).filter(g=>g.description===NOTE&&g.files?.[FILE]).sort((x,y)=>x.created_at<y.created_at?-1:x.created_at>y.created_at?1:x.id<y.id?-1:1)[0]?.id;
    };
    const id=await look();if(id)return id;
    // Önceki POST işlenip yanıtı kaybolduysa not ilk listede henüz görünmeyebilir.
    if(retry){
      await new Promise(ok=>setTimeout(ok,1000));
      const late=await look();if(late)return late;
    }
    const n=await(await request('/gists',{method:'POST',body:{description:NOTE,public:false,files:{[FILE]:{content:'-'}}}})).json();
    // Yeni not listeye geç düşebilir; bulunamazsa oluşturulan kullanılır.
    for(let i=0;i<3;i++){const x=await look();if(x)return x;await new Promise(ok=>setTimeout(ok,1500));}
    return n.id;
  }
  async function run(t,fresh,valid){
    const request=(path,o)=>{if(!valid())throw fail('iptal');return call(t,path,o);};
    const s=await secret(t);if(!valid())return;let d=state();
    if(!d.g){const g=await find(request,d.ag);if(!valid())return;note({g,e:'',h:''});}
    d=state();
    const r=await request('/gists/'+d.g,{etag:!fresh&&hash(str(local()))===d.h?d.e:''});
    if(!valid())return;
    if(r.status===304)return note({ok:Date.now(),err:'',wait:0,ag:0});
    const f=(await r.json()).files?.[FILE];let text=f?.content||'';
    if(!valid())return;
    if(f?.truncated){try{text=await(await fetch(f.raw_url,{cache:'no-store',credentials:'omit'})).text();}catch{throw fail('ag',6e4);}}
    const far=fresh||!text||text==='-'?null:await unseal(text,s);
    if(!valid())return;
    // Okuma, birleştirme ve yazma arada beklemeden yapılır; bu sırada başka bir kayıt araya giremez.
    const near=local(),all=merge(far,near);store(all,near);
    const send=!far||str(all)!==str(far);
    if(send)await request('/gists/'+d.g,{method:'PATCH',body:{files:{[FILE]:{content:await seal(all,s)}}}});
    if(valid())note({h:hash(str(all)),e:send?'':r.headers.get('etag')||'',ok:Date.now(),err:'',wait:0,ag:0});
  }
  let busy=null,seen='';
  function sync(hand,fresh){
    const t=token();if(!t)return Promise.resolve();
    const id=session,valid=()=>session===id&&token()===t;
    if(busy)return hand?busy.then(()=>valid()?sync(hand,fresh):undefined):busy;
    const go=async()=>{
      if(!valid())return;
      note({at:Date.now()});
      try{await run(t,fresh,valid);}
      // Sayfa değişirken istek yarıda kesilir; tek kopma hata gösterilmeden hemen yeniden denenir.
      catch(e){const net=e.code==='ag'?(state().ag||0)+1:0,soft=net===1&&!hand;if(valid())note({ag:net,err:soft?state().err||'':e.code||'bozuk',wait:Date.now()+(soft?1000:e.wait||6e4),...(e.code==='yok'?{g:'',e:'',h:''}:{})});}
      if(valid())seen='';
    };
    const lock=navigator.locks?.request?navigator.locks.request('ts-esitle',hand?{}:{ifAvailable:true},l=>l||hand?go():undefined):go();
    busy=Promise.resolve(lock).finally(()=>{busy=null;if(valid())view?.();});
    view?.();return busy;
  }
  // Kayıtlar yalnız ham metin değiştiyse yeniden işlenir; boşta iş yapmaz.
  function dirty(){
    const now=Object.values(K).map(raw).join('\u0001')+localStorage.length+state().h;
    if(now===seen)return false;
    if(hash(str(local()))!==state().h)return true;
    seen=now;return false;
  }
  // Sayfa açıldığından ya da yeniden göründüğünden beri hiç bakılmadıysa 10 sn, sonra dakikada bir bakılır; yerel değişiklik 8 sn içinde gider.
  let shown=Date.now();
  function tick(){
    if(!token()||busy||navigator.onLine===false||!tsModeOn())return;
    const d=state(),now=Date.now(),gap=now-(d.at||0);
    if(now<(d.wait||0))return;
    if(gap<8000||gap<(document.hidden?Infinity:(d.at||0)<shown?1e4:6e4)&&!dirty())return;
    sync();
  }
  setInterval(tick,5000);setTimeout(tick,1500);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){shown=Date.now();tick();}});
  const SAY={ag:'GitHub’a ulaşılamadı. Kendiliğinden yeniden denenecek.',anahtar:'Anahtar geçersiz ya da süresi dolmuş. Yeni anahtarı yapıştır.',izin:'Anahtarın gist izni yok. Yalnız gist kutusunu seçip yeni anahtar oluştur.',fazla:'Bu anahtar gereğinden fazla yetkili. Güvenlik için yalnız gist kutusu seçili bir anahtar oluştur.',
    yogun:'GitHub kısa süreliğine sınır koydu. Kendiliğinden yeniden denenecek.',yok:'Eşitleme notu bulunamadı. Yeniden oluşturulacak.',sunucu:'GitHub yanıt vermedi. Kendiliğinden yeniden denenecek.',surum:'Diğer cihazdaki betik daha yeni. Bu cihazda 05 Günlük İşlemler’i güncelle.',
    yabanci:'Hesaptaki kayıt başka bir anahtarla yazılmış. Bütün cihazlara aynı anahtarı yapıştır.',bozuk:'Hesaptaki kayıt okunamadı.'};
  let view=null,host=null;
  function open(){
    host?.remove();host=document.createElement('ts-esitle');const root=host.attachShadow({mode:'open'});
    root.innerHTML=`<style>
:host{--bg:#19252e;--ink:#eaf5f1;--mut:#a9c4bb;--line:#3b525d;--fld:#101a21;--btn:#263947;--go:#a0e8c8;--gi:#0f3226;--bad:#ffb4a8}
:host(.light){--bg:#fff;--ink:#17332b;--mut:#4d6b60;--line:#c6dbd2;--fld:#f4f9f6;--btn:#eef5f2;--go:#25785a;--gi:#fff;--bad:#b42318}
dialog{box-sizing:border-box;width:min(440px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;margin:auto;padding:16px;border:1px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);font:500 13px/1.45 system-ui}
dialog::backdrop{background:rgba(5,10,13,.62)}h2{margin:0 0 6px;font:750 15.5px/1.3 system-ui}p{margin:0 0 12px}small{display:block;color:var(--mut);font-size:11.5px;line-height:1.45;margin:10px 0 0}
input{box-sizing:border-box;width:100%;min-height:46px;padding:0 12px;border:1px solid var(--line);border-radius:11px;background:var(--fld);color:var(--ink);font:500 14px system-ui;-webkit-text-security:disc}
label{display:block;margin:12px 0 5px;font-weight:650}button,a.b{box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:100%;min-height:46px;margin:8px 0 0;padding:6px 12px;border:1px solid var(--line);border-radius:11px;background:var(--btn);color:var(--ink);font:650 13px system-ui;text-decoration:none;cursor:pointer}
button.go{background:var(--go);border-color:var(--go);color:var(--gi)}button:disabled{opacity:.6}[role=status]{font-weight:650}[role=status].bad{color:var(--bad)}dialog:focus{outline:0}button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid var(--go);outline-offset:2px}</style><dialog aria-labelledby="b" tabindex="-1"></dialog>`;
    host.classList.toggle('light',(window.__tsTheme?window.__tsTheme.get():document.documentElement.dataset.tsTheme)==='light');
    const dlg=root.querySelector('dialog'),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;if(tag==='button')n.type='button';return n;};
    const btn=(text,fn,cls)=>{const b=el('button',text,cls);b.onclick=()=>fn(b);return b;};
    const owner=host,close=()=>{if(host!==owner)return;view=null;owner.remove();host=null;};
    const when=t=>{const d=new Date(t),n=new Date();return(d.toDateString()===n.toDateString()?'bugün ':d.toLocaleDateString('tr-TR')+' ')+d.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});};
    const ask=()=>{
      const l=el('label','GitHub anahtarı'),i=el('input');l.htmlFor=i.id='a';i.autocomplete='off';i.spellcheck=false;i.setAttribute('autocapitalize','off');i.placeholder='ghp_…';
      const bad=el('p');bad.setAttribute('role','status');bad.className='bad';bad.style.margin='8px 0 0';
      const go=btn('Kaydet ve eşitle',async b=>{
        const t=i.value.trim();if(!/^ghp_\w{20,}$/.test(t)){bad.textContent='Bu bir GitHub anahtarına benzemiyor. ghp_ ile başlayan metnin tamamını yapıştır.';return;}
        b.disabled=true;b.textContent='Eşitleniyor…';put(KEY,t);put(ST,null);await sync(true);
      },'go');
      i.onkeydown=e=>{if(e.key==='Enter')go.click();};
      return[l,i,bad,go];
    };
    view=()=>{
      const on=!!token(),d=state(),out=[el('h2','Cihaz eşitleme')];out[0].id='b';
      if(!on){
        out.push(el('p','Son aramalar, barkodlar, stok bilgisi ve kapanan işler bütün cihazlarında aynı olur.'));
        const a=el('a','GitHub’da anahtar oluştur','b');a.href='https://github.com/settings/tokens/new?scopes=gist&description=TEKNOSER';a.target='_blank';a.rel='noopener noreferrer';
        out.push(a,...ask(),el('small','Kayıtlar GitHub’daki gizli nota şifrelenerek gider. TC, plaka ve giriş bilgileri gönderilmez. Bütün cihazlara aynı anahtarı yapıştır.'));
      }else{
        const s=el('p',busy?'Eşitleniyor…':d.err?SAY[d.err]||SAY.sunucu:d.ok?'Açık. Son eşitleme '+when(d.ok):'Eşitleniyor…',!busy&&d.err?'bad':'');s.setAttribute('role','status');out.push(s);
        if((busy||d.err)&&d.ok)out.push(el('small','Son başarılı eşitleme '+when(d.ok)));
        if(!busy&&/^(anahtar|izin|fazla|yabanci)$/.test(d.err))out.push(...ask());
        if(!busy&&/^(yabanci|bozuk)$/.test(d.err))out.push(btn('Hesaptaki kaydı bu cihazdakiyle değiştir',b=>{if(confirm('GitHub’daki eşitleme kaydının yerine bu cihazdaki kayıtlar yazılsın mı? Diğer cihazların kendi kayıtları silinmez.')){b.disabled=true;sync(true,true);}}));
        const now=btn('Şimdi eşitle',()=>sync(true),d.err?'':'go');now.disabled=!!busy;out.push(now);
        out.push(btn('Anahtarı kopyala',async b=>{try{await navigator.clipboard.writeText(token());b.textContent='Kopyalandı, diğer cihaza yapıştır';}catch{b.textContent='Kopyalanamadı';}}));
        out.push(btn('Bu cihazda eşitlemeyi bırak',()=>{if(confirm('Bu cihazda eşitleme bırakılsın mı? Kayıtlar silinmez.')){put(KEY,null);put(ST,null);view();}}));
      }
      out.push(btn('Kapat',()=>dlg.close()));dlg.replaceChildren(...out);
    };
    dlg.addEventListener('close',close);dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();}};
    document.documentElement.append(host);view();dlg.showModal();dlg.focus({preventScroll:true});
  }
  window.tsEsitle={on:()=>!!token(),open,sync:()=>sync(true)};
  // Mac merkezi (kullanıcı isteği, 2026-12-28: "macimi server gibi kullanabilirsin ve anlık olmalı"). Mac (09 merkez.py) bütün kayıtları kalıcı saklar ve her değişikliği sıra numarasıyla dağıtır.
  // Panele bağlı tarayıcı (ts-panel-bag) yalnız değişen kaydı şifreli yollar, öteki cihazların değişikliğini canlı dinler. Mac uygulamasının kayıtlarını Mac dosyadan okur, yenilerini 'ts-merkez' olayıyla verir (10 islem.swift).
  // ts-merkez: {c: bu cihaz, e: Mac'teki dosyanın kimliği, n: alınan son sıra, t: son cevap, k: Mac'in bildiği kayıtların izleri}. Mac kapalıyken GitHub eşitlemesi eskisi gibi sürer.
  const merkez=(()=>{
    const MK='ts-merkez',SURUM=2,EK={giden:'ts-giden',seri:'ts-seri-son'},HARITA=['kayit','okuma','kap','acik','banka','yer','form'],DAY=864e5;
    // Kapanan işin adresi ve ayrıntıları (01 'ts-son-isler'; kullanıcı, 2027-01-02: "eşitle tüm cihazlarda"). Yalnız kesin kapanan işinki gider, açık iş listesi gitmez. Alanlar 01 SONA ile aynıdır.
    const DET='ts-son-isler',DETA=['ad','mus','tip','mc','trm','sn','uno','adr','ilce','ac','a','o','m','op','su','bk'],yalin=n=>String(n).replace(/^0+/,'');
    const detSade=v=>Object.fromEntries(DETA.filter(k=>v[k]&&(!/^[aom]$/.test(k)||Number.isFinite(v[k]))).map(k=>[k,v[k]]));
    const detSec=(a,b)=>{const p=r=>(r.adr?1e15:0)+(+r.t||0),d=p(a)-p(b);return d>0||!d&&str(a)>=str(b)?a:b;};
    const TUM=[...Object.values(K),...Object.values(EK),SIL,DET],bag=()=>/^"?[\w-]{64}"?$/.test(raw('ts-panel-bag')||'');
    const ozIz=o=>hash(Object.entries(map(o?.k)).map(([a,v])=>a+':'+v).sort().join('|')),seriIz=o=>hash(list(o?.s).map(String).sort().join('|'));
    // Yalnız okuma anı değişen kayıt değişmiş sayılmaz; o bilgi tek küçük kayıtla (an/) gider. 09 merkez.py ile aynı.
    const AT={kayit:'son',okuma:'t',ozet:'t',yer:'t',banka:'t',det:'t'},sade=(n,v)=>AT[n]?str({...v,[AT[n]]:undefined}):str(v);
    const iz=(y,v)=>hash(y+sade(y.slice(0,y.indexOf('/')),v)).padEnd(6,'0').slice(0,6);
    const karar=g=>list(g.L).filter(x=>x?.d==='ok'||x?.d==='bad').length;
    function duz(l){
      const m=new Map();
      for(const [n,o] of [['term',TERM],['bar',BAR]]){if(l[n].c)m.set(n+'/',{c:l[n].c});for(const x of l[n].l)m.set(n+'/'+o.id(x),x);}
      for(const n of HARITA)for(const [k,v] of Object.entries(map(l[n])))m.set(n+'/'+k,v);
      if(l.ozet?.t)m.set('ozet/',l.ozet);if(l.canta)m.set('canta/',l.canta);
      for(const x of list(read(EK.giden)))if(x?.t)m.set('giden/'+x.t,x);for(const x of list(read(EK.seri)))if(x?.s&&x.t)m.set('seri/'+x.s,x);
      const det=map(read(DET)),kes=new Set(Object.entries(map(l.kap)).filter(([,r])=>r.src!=='kayboldu').map(([n])=>yalin(n)));
      for(const k in det)if(kes.has(k)&&det[k]){const v=detSade(det[k]);if(v.adr||v.a)m.set('det/'+k,{...v,t:+det[k].z||0});}
      const an={};if(l.ozet?.t)an.o={t:l.ozet.t,h:ozIz(l.ozet)};for(const s of ['m','r'])if(l.okuma[s])an[s]={t:l.okuma[s].t,h:seriIz(l.okuma[s])};
      if(an.o||an.m||an.r)m.set('an/',an);return m;
    }
    // Yeni kayıt türü gelince SURUM artar: eski sürüm o türü almadan sırayı ilerletmiştir, kayıtlar bir kez baştan istenir (09 merkez.py SURUM ile aynı).
    const durum=()=>{const d=map(read(MK));return d.v===SURUM?d:{...d,n:0};},bilinen=k=>new Set(String(k||'').match(/.{6}/g)||[]);
    function cihaz(){const d=durum();if(d.c)return d.c;const c=[...crypto.getRandomValues(new Uint8Array(6))].map(x=>x.toString(36).padStart(2,'0')).join('').slice(0,12);put(MK,{...d,c});return c;}
    // Mac'ten gelen kayıtlar: eşitlemedeki kurallarla birleşir, hiçbir yerel kayıt ezilmez.
    function al(m,gid){
      const o={term:{c:0,l:[]},bar:{c:0,l:[]}},ek={giden:[],seri:[]},gelen=[],det={};let an={};for(const n of HARITA)o[n]={};
      for(const [y,v] of Object.entries(map(m.d))){
        const i=y.indexOf('/'),n=y.slice(0,i),k=y.slice(i+1);
        if(n==='form'){o.form[k]=1;gelen.push(iz(y,1));continue;}
        if(!v||typeof v!=='object')continue;gelen.push(iz(y,v));
        if(n==='det'){if(/^[1-9]\d{0,19}$/.test(k))det[k]=v;continue;}
        if(n==='term'||n==='bar'){if(k)o[n].l.push(v);else o[n].c=+v.c||0;}else if(n==='ozet'||n==='canta')o[n]=v;else if(n==='an')an=v;else if(ek[n])ek[n].push(v);else if(o[n])o[n][k]=v;
      }
      const near=local(),once={...hal(),...Object.fromEntries([...Object.values(EK),DET].map(k=>[k,raw(k)]))};
      // Liste aynıyken yalnız okuma anı ilerler; stok "eski" görünmez.
      if(!o.ozet&&near.ozet&&an.o?.h===ozIz(near.ozet)&&an.o.t>near.ozet.t)o.ozet={...near.ozet,t:an.o.t};
      for(const s of ['m','r']){
        const x=o.okuma[s]||near.okuma[s],t=an[s]?.t;if(!x||!(t>=x.t)||an[s].h!==seriIz(x))continue;
        o.okuma[s]={...x,t};for(const q of x.s){const r=o.kayit[q]||near.kayit[q];if(r&&!r.cikis&&!(r.son>=t))o.kayit[q]={...r,son:t};}
      }
      yazKayit(merge(o,near),near);
      for(const n in EK)if(ek[n].length){
        const ad=x=>String(n==='giden'?x.t:x.s),M=new Map(list(read(EK[n])).filter(Boolean).map(x=>[ad(x),x]));
        for(const x of ek[n]){const a=M.get(ad(x)),f=a?n==='giden'?karar(x)-karar(a):x.t-a.t:1;if(f>0||!f&&str(x)>str(a))M.set(ad(x),x);}
        put(EK[n],[...M.values()].filter(x=>Date.now()-x.t<(n==='giden'?120:7)*DAY).sort((a,b)=>b.t-a.t).slice(0,n==='giden'?400:10));
      }
      const S=map(read(DET));let yeniDet=false;
      for(const [k,v] of Object.entries(det)){
        const g={...detSade(v),t:+v.t||0},e=S[k]&&{...detSade(S[k]),t:+S[k].z||0};if(e&&detSec(e,g)===e)continue;
        const {t,...x}=g;S[k]={...x,z:t};yeniDet=true;
      }
      if(yeniDet)put(DET,S);
      const st=durum(),bil=bilinen(st.e===m.e?st.k:'');for(const h of gid)bil.add(h);for(const h of gelen)bil.add(h);
      const k=[...new Set([...duz(local())].map(([y,v])=>iz(y,v)))].filter(h=>bil.has(h)).join('');
      put(MK,{v:SURUM,c:st.c,e:m.e,n:Math.max(st.e===m.e?+st.n||0:0,m.n),t:Date.now(),k});duyur(once);
    }
    let takim=null,dinleyen=[],bekle=null,iste=false,ilk=true,ham='',kirli=false,hata=0,sonra=0;const parca=new Map(),gitti=[];
    const gecerli=m=>m&&typeof m.e==='string'&&m.e&&m.n>=0&&m.n0>=0,yeter=(m,st)=>m.e===st.e?m.n0<=(+st.n||0):m.n0===0;
    function geldi(m){
      if(!gecerli(m)||m.c&&m.c!==cihaz())return;
      const st=durum(),bana=!!bekle&&!!m.c&&m.i===bekle.t;hata=0;sonra=0;
      if(!yeter(m,st)){iste=true;if(bana)bekle=null;return;}
      if(!bana&&m.e===st.e&&m.n<=(+st.n||0))return;
      const gid=bana?bekle.gid:[];if(bana)bekle=null;ham='';al(m,gid);
    }
    async function parcaGeldi(s){
      const p=JSON.parse(s);if(!/^[a-z0-9]{6,16}$/.test(p.i)||!(p.n>=1&&p.n<=60&&p.k>=0&&p.k<p.n)||typeof p.p!=='string'||parca.get(p.i)===0)return;
      const x=parca.get(p.i)||{};parca.set(p.i,x);x[p.k]=p.p;if(Object.keys(x).length<p.n)return;
      parca.set(p.i,0);if(parca.size>80)parca.delete(parca.keys().next().value);
      const m=await takim.ac('merkez-d',Array.from({length:p.n},(_,i)=>x[i]).join('')).catch(()=>null);if(m)geldi(m);
    }
    function kapat(){for(const e of dinleyen)e.close();dinleyen=[];}
    async function baglan(){
      if(dinleyen.length&&!dinleyen.every(e=>e.readyState===2))return;
      kapat();dinleyen=[{close(){},readyState:0}];takim=await Promise.resolve(window.tsGunSes()).catch(()=>null);
      if(!takim||document.hidden){dinleyen=[];return;}
      dinleyen=takim.S.map(s=>{const e=new EventSource(s+'/'+takim.konu+'n/sse?since=60s');e.onmessage=o=>{try{parcaGeldi(JSON.parse(o.data).message).catch(()=>{});}catch{}};return e;});
    }
    const yeni=()=>{const st=durum(),bil=bilinen(st.k);return[...duz(local())].map(([y,v])=>[y,v,iz(y,v)]).filter(x=>!bil.has(x[2]));};
    async function yolla(){
      const L=yeni(),st=durum(),t=Date.now();bekle={t,z:t,gid:L.map(x=>x[2])};iste=false;ilk=false;kirli=false;
      try{
        const m=await takim.kilitle('merkez',{t,c:cihaz(),e:st.e||'',n:+st.n||0,d:Object.fromEntries(L)}),i=Math.random().toString(36).slice(2,10).padEnd(8,'0'),n=Math.ceil(m.length/3900);
        await Promise.any(takim.S.map(async s=>{for(let k=0;k<n;k++){const r=await fetch(s+'/'+takim.konu+'m',{method:'POST',body:JSON.stringify({i,k,n,p:m.slice(k*3900,(k+1)*3900)}),signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(r.status);}}));
      }catch{}
    }
    // İki saniyede bir bakılır; kayıtların ham metni değişmediyse iş yapmaz. Mac cevap vermezse ara açılır, değişiklik sonraki denemede gider.
    function vur(){
      if(document.hidden||!tsModeOn()||!bag()||!window.tsGunSes||navigator.onLine===false)return kapat();
      baglan();if(!takim)return;const now=Date.now(),t=+durum().t||0;
      if(bekle){if(now-bekle.z<15000)return;bekle=null;ham='';sonra=now+Math.min(3e5,2e4*2**hata++);}
      if(now<sonra)return;
      const h=TUM.map(raw).join('\u0001')+localStorage.length;if(h!==ham){ham=h;kirli=yeni().length>0;}
      // Beklenmedik bir gidip gelme telefonu yormasın: on dakikada 40 mesajdan sonra dakikada bire iner.
      while(gitti.length&&now-gitti[0]>6e5)gitti.shift();if(gitti.length>=40&&now-gitti.at(-1)<6e4)return;
      if(kirli||iste||now-t>(ilk?6e4:12e5)){gitti.push(now);yolla();}
    }
    document.addEventListener('ts-merkez',e=>{try{const m=JSON.parse(e.detail);if(gecerli(m)&&yeter(m,durum()))al(m,[]);}catch{}});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)kapat();else{ilk=true;vur();}});
    setInterval(vur,2000);setTimeout(vur,800);
    return{duz:()=>duz(local()),al,geldi,durum};
  })();
  window.tsEsitle.merkez=merkez;
})();
/* tsEsitle sonu */
/* tsKopru başı: kaynak 11/kopru.js, burada elle değiştirme */
(function tsKopru(){
  if(window.top!==window||window.tsKopru||/print/i.test(location.pathname))return;window.tsKopru=1;
  const KEY='ts-kopru',IZ='ts-kopru-iz',SEK='ts-kopru-sekme',BAG='ts-panel-bag',FORMS='/TEKNODESK/SAPCONTENT/Forms/',TURS=['saglam','supheli','arizali'];
  const al=(k,s=localStorage)=>{try{return JSON.parse(s.getItem(k))}catch{return null}},yaz=(k,v,s=localStorage)=>{try{v==null?s.removeItem(k):s.setItem(k,JSON.stringify(v))}catch{}};
  const coz64=s=>Uint8Array.from(atob(String(s).replace(/\s/g,'').replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const sayfa=(location.pathname.split('/').pop()||'').toLowerCase().replace('.aspx','');

  /* ---- adresle gelen istek; # bölümü sunucuya gitmez, okununca adresten silinir ---- */
  function istekOku(m){
    let o;try{o=JSON.parse(new TextDecoder().decode(coz64(m)))}catch{return null}
    if(!o||o.v!==1||!['gonder','tur'].includes(o.is)||!(Math.abs(Date.now()-o.t)<432e5)||!Array.isArray(o.L)||!o.L.length||o.L.length>60)return null;
    const L=o.L.filter(x=>Array.isArray(x)&&/^[\w./-]{3,40}$/.test(x[0])&&/^[\w./-]{2,60}$/.test(x[1])&&TURS.includes(x[2])).map(x=>x.slice(0,3));
    if(L.length!==o.L.length||new Set(L.map(x=>x[0])).size!==L.length)return null;
    if(o.is==='tur'?!TURS.includes(o.yeni)||L.some(x=>x[2]===o.yeni):!/^(?:0778|(?=\d*[a-z])[a-z0-9]{4,80})$/.test(o.depo||''))return null;
    return{v:1,id:String(o.t)+'-'+L.length+'-'+L[0][0],t:Date.now(),is:o.is,L,...(o.is==='tur'?{yeni:o.yeni}:{depo:o.depo}),yok:{},h:0};
  }
  function adresOku(){
    const b=location.hash.slice(1).split('&'),bul=k=>b.find(x=>x.startsWith(k+'='))?.slice(k.length+1),i=bul('ts-islem'),p=bul('ts-panel');if(!i&&!p)return;
    try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
    const o=i&&istekOku(i);if(o&&al('ts-kopru-son')!==o.id&&al(KEY)?.id!==o.id){yaz(KEY,o);yaz(SEK,o.id,sessionStorage)}
    if(p&&/^[\w-]{64}$/.test(p)){yaz(BAG,p);yaz('ts-panel-durum',{yeni:1})}
  }
  adresOku();
  const is=()=>{const j=al(KEY);if(!j)return null;if(!(Date.now()-j.t<36e5)){yaz(KEY,null);return null}return j};
  const koy=(j,o)=>{Object.assign(j,o);yaz(KEY,j);return j},bitir=j=>{yaz('ts-kopru-son',j.id);yaz(KEY,null);yaz(SEK,null,sessionStorage)};

  /* ---- sayfayı okuma: 10/islem.js'teki kurallar ---- */
  function oku(i){
    const norm=s=>String(s??'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]/g,'');
    const yazi=e=>(e?.querySelector?.('.ts-bank-tag,.ts-age')?(e=e.cloneNode(true),e.querySelectorAll('.ts-bank-tag,.ts-age').forEach(x=>x.remove()),e.textContent):e?.textContent||'').replace(/\s+/g,' ').trim();
    const say=v=>{const n=parseFloat(String(v??'').trim().replace(/\./g,'').replace(',','.'));return Number.isFinite(n)?n:NaN};
    const gor=e=>!e.closest('#ts-pick,#ts-send,.modal,.RadWindow');
    const TUR={saglam:'Sağlam',supheli:'Şüpheli',arizali:'Arızalı'};
    const dosya=(location.pathname.split('/').pop()||'').toLowerCase().replace('.aspx',''),tur=i.is==='tur'||i.is==='dene'&&!!i.yeni,ana=tur?'stockturdegistir':'stockassign';
    const form=document.querySelector('form'),PENCERE=['liste','liste2','sec','sec2'],dene=i.is==='dene';
    const DUGME='input[type=submit],input[type=button],input[type=image],button,a,.rtbWrap';
    const IZGARA='.RadGrid,.rgMasterTable,.rcbSlide,.RadComboBoxDropDown,.navbar,.page-sidebar,nav,header';
    const metin=b=>norm(b.value||yazi(b)||b.title||b.alt||b.getAttribute('aria-label'));
    const kapali=b=>!!b.closest(':disabled,.rtbDisabled,.rtbItemDisabled,[aria-disabled=true]');
    // Sitede düğmeler Telerik araç çubuğunda da durabilir (.rtbWrap); tablonun komut satırındaki düğmeye yalnız dışarıda yoksa bakılır.
    function dugme(re){
      const L=[...form.querySelectorAll(DUGME)].filter(b=>gor(b)&&re.test(metin(b))&&!b.closest('.rcbSlide,.RadComboBoxDropDown,.navbar,.page-sidebar,nav,header')),ic=L.filter(b=>!L.some(x=>x!==b&&b.contains(x)));
      const dis=ic.filter(b=>!b.closest('.RadGrid,.rgMasterTable')),k=dis.length?dis:ic.filter(b=>b.closest('.rgCommandRow,.RadToolBar'));
      return k.length===1?k[0]:null;
    }
    const KOL=[['sn',/^seri(no|numarasi)/],['ad',/^(malzeme(adi|aciklamasi)|cihazadi|model)/],['kod',/^malzeme(kodu)?(sirala)?$|^malzemekodu/],['yeni',/^yeni(stok)?turu?/],['stokadet',/^stok(adet|adedi|miktar)/],['tur',/^(stok)?turu?(sirala)?$/],
      ['saglam',/^saglam/],['supheli',/^supheli/],['arizali',/^arizali/],['adet',/^(adet|miktar)/],['sonuc',/^islemsonucu/]];
    const kolon=t=>KOL.find(k=>k[1].test(norm(t)))?.[0]||'';
    // Seri numarası sütunu olan tek tabloyu okur. {L:[{tr,h}], bos, t}
    function tablo(){
      const T=[];
      for(const t of form.querySelectorAll('table')){
        if(t.closest('.RadComboBox,.RadPicker,.rgPager,.RadCalendar')||!t.matches('.rgMasterTable')&&t.querySelector('.rgMasterTable,.RadGrid'))continue;
        const g=t.closest('.RadGrid'),bas=[...(t.tHead?.rows||[]),...(g?.querySelectorAll('.rgHeaderDiv tr')||[]),...[...t.rows].slice(0,4)].filter(r=>r.closest('table')===t||r.closest('.rgHeaderDiv'));
        const puan=r=>[...r.cells].filter(c=>kolon(yazi(c))).length,b=bas.sort((x,y)=>puan(y)-puan(x))[0];
        if(!b||!g&&puan(b)<2||t.closest('.rgHeaderDiv'))continue;
        const ad=[...b.cells].map(c=>kolon(yazi(c))),L=[];
        for(const tr of [...t.tBodies].flatMap(x=>[...x.rows])){
          if(tr===b||tr.closest('thead')||tr.matches('.rgNoRecords,.rgCommandRow,.rgFilterRow,.rgGroupHeader,.rgPager,.rgFooter')||tr.cells.length<3)continue;
          // Başlıkla hücre sayısı tutmuyorsa seçim kutusunun yerine göre hizalanır (05'teki kural).
          let kay=0;
          if(tr.cells.length!==ad.length){
            const p=[...tr.cells].findIndex(c=>c.querySelector('input[type=checkbox]'));let s=[...b.cells].findIndex(c=>/^(toplusil|sec|seciminiz|secim)$/.test(norm(yazi(c))));
            if(s<0)s=ad.findIndex(k=>k==='sn'||k==='kod')-1;if(p<0||s<0||Math.abs(s-p)>2)continue;kay=s-p;
          }
          const h={};[...tr.cells].forEach((c,j)=>{const k=ad[j+kay];if(k&&!h[k])h[k]=c});if(h.sn||h.kod)L.push({tr,h});
        }
        if(ad.includes('sn')||L.length||g)T.push({t,g,L,sn:ad.includes('sn'),bos:!!(g||t).querySelector('.rgNoRecords')||!!g&&!L.length&&/norecordstodisplay|bulunamadi|kayityok/.test(norm(yazi(g)))});
      }
      return T.find(x=>x.sn&&x.L.length)||T.find(x=>x.sn)||T.find(x=>x.L.length)||T[0]||{L:[],bos:false,t:null};
    }
    const seri=r=>yazi(r.h.sn),kodu=r=>yazi(r.h.kod);
    const bekleyen=s=>/^$|beklemede|bekliyor/.test(norm(s));
    const DIS='.RadGrid,.RadToolBar,.rcbSlide,.RadComboBoxDropDown';
    // Kutudan önce yazan etiket (05'teki kural); arada başka kutu varsa etiket ona aittir.
    function depoEt(el){const w=document.createTreeWalker(form,NodeFilter.SHOW_TEXT);w.currentNode=el;
        for(let x;x=w.previousNode();){if(x.parentElement.closest('.RadComboBox,select,'+DIS))return'';if(norm(x.data).length>3&&!x.parentElement.closest('script,style'))return norm(x.data)}return''}
    function depolar(){
      const L=[...form.querySelectorAll('.RadComboBox,select')].filter(e=>!e.closest(DIS)&&!e.parentElement.closest('.RadComboBox')).map(k=>({k,et:depoEt(k)}));
      const bir=re=>{const x=L.filter(y=>re.test(y.et));return x.length===1?x[0].k:null};
      return{mevcut:bir(/^mevcutdepo/),hedef:bir(/^hedefdepo/)};
    }
    const depoYazi=k=>(!k?'':k.tagName==='SELECT'?k.selectedOptions[0]?.text:k.querySelector('.rcbInput')?.value)?.trim()||'';
    // i.depo: '0778' ya da telefonda sitenin listesinden seçilen deponun tam adı (norm). Tam ad bire bir tutmalıdır.
    const depoMu=s=>/^\d+$/.test(i.depo)?new RegExp('^'+i.depo+'(?!\\d)').test(String(s).trim()):norm(s).slice(0,80)===i.depo;
    const depoAd=s=>String(s??'').replace(/\s+/g,' ').trim().slice(0,80);
    // Kutunun listesi: depolar ve teknisyenler, sitenin yazdığı adla
    const depoListe=k=>{let L=[];if(k?.tagName==='SELECT')L=[...k.options].map(o=>({ad:o.text,sec:()=>degistir(k,o.value)}));
      else{const l=window.$find?.(k?.id)?.get_items?.();for(let j=0;j<(l?.get_count()||0);j++){const o=l.getItem(j);L.push({ad:o.get_text(),sec:()=>o.select()})}}
      return L.map(x=>({...x,ad:depoAd(x.ad)})).filter(x=>!/^(seciniz.*)?$/.test(norm(x.ad)))};
    const tumKutu=()=>{const L=[...form.querySelectorAll('input[type=checkbox]')].filter(e=>!e.closest('.RadGrid,table.rgMasterTable')&&/^tumdepolar/.test(norm(yazi(e.labels?.[0])||yazi(e.parentElement))));return L.length===1?L[0]:null};
    const depoKod=s=>/^\s*(\d{3,6})(?!\d)/.exec(s)?.[1]||'';
    const girdi=c=>c&&[...c.querySelectorAll('input')].find(x=>!/^(hidden|checkbox|radio|button|submit|image)$/.test(x.type)&&!x.disabled&&!x.readOnly);
    const adetOku=r=>{const g=girdi(r.h.adet);return r.h.adet?say(g?g.value:yazi(r.h.adet)):NaN};
    const turOku=r=>{const c=r.h.tur,k=c?.querySelector('select,.rcbInput'),t=norm(k?(k.tagName==='SELECT'?k.selectedOptions[0]?.text:k.value):yazi(c));
      if(TUR[t])return t;const v=['saglam','supheli','arizali'].filter(x=>r.h[x]&&say(yazi(r.h[x]))>0);return v.length===1?v[0]:''};
    const yeniKutu=r=>{const s=r.h.yeni?.querySelectorAll('select');return s?.length===1?s[0]:null};
    function degistir(k,v){k.value=v;for(const t of ['input','change'])k.dispatchEvent(new Event(t,{bubbles:true}))}
    
    const GONDER=/^sapa?gonder$/,EKLE=/^stoktanmalzemeekle$/;
    return{norm,yazi,TUR,tur,ana,form,dugme,kapali,tablo,seri,kodu,bekleyen,depolar,depoYazi,depoMu,depoAd,depoListe,tumKutu,girdi,adetOku,turOku,yeniKutu,degistir,GONDER,EKLE};
  }
  const mesgul=()=>document.readyState!=='complete'||!!window.Sys?.WebForms?.PageRequestManager?.getInstance?.()?.get_isInAsyncPostBack?.();

  /* ---- alttaki şerit ---- */
  let kutu=null,son='';
  function serit(b,m,D=[],tip=''){ // D: [[yazı, iş, ana mı]]
    const k=JSON.stringify([b,m,D.map(x=>x[0]),tip]);if(k===son&&kutu?.isConnected)return;son=k;
    if(!b){kutu?.remove();kutu=null;return}
    if(!kutu?.isConnected){kutu=document.createElement('ts-kopru');kutu.attachShadow({mode:'open'});document.documentElement.append(kutu)}
    const r=kutu.shadowRoot,el=(t,y,c)=>{const e=document.createElement(t);if(y)e.textContent=y;if(c)e.className=c;return e};
    const st=el('style');st.textContent=`section{position:fixed;z-index:2147483000;left:10px;right:10px;bottom:calc(74px + env(safe-area-inset-bottom,0px));max-width:460px;margin:auto;box-sizing:border-box;padding:13px 14px;border-radius:15px;background:#19252e;color:#eaf5f1;border:1.5px solid #4a626c;box-shadow:0 10px 30px rgba(0,0,0,.45);font:500 15px/1.4 system-ui}section.iyi{border-color:#98e4c5}section.uyar{border-color:#f2b45c}b{display:block;font-weight:700;font-size:16px}p{margin:3px 0 0;color:#c4d6d0;white-space:pre-line;overflow-wrap:anywhere}div{display:flex;gap:8px;margin-top:11px}button{flex:1;min-height:46px;padding:6px 12px;border-radius:11px;border:1px solid #3b525d;background:#263947;color:#eaf5f1;font:650 15px system-ui;cursor:pointer}button.p{flex:2;background:#a0e8c8;border-color:#a0e8c8;color:#0f3226}button:focus-visible{outline:2px solid #a0e8c8;outline-offset:2px}@media print{section{display:none}}`;
    const s=el('section','',tip);s.setAttribute('role','status');s.append(el('b',b));if(m)s.append(el('p',m));
    if(D.length){const d=el('div');for(const[y,f,p]of D){const x=el('button',y,p?'p':'');x.type='button';x.onclick=f;d.append(x)}s.append(d)}
    r.replaceChildren(st,s);
  }
  const uc=s=>'sonu '+s.slice(-3),adet=n=>n+' cihaz';

  // Site stok penceresini AJAX cevabından sonra açar; iPhone ve Firefox geç açılan pencereyi engeller. Pencere dokunma anında boş açılır, sitenin vereceği adrese o gider.
  let onPen=null,geriAl=null;
  function pencereAc(){
    if(!window.Sys?.WebForms)return;const asil=window.open;let w=null;try{w=asil.call(window,'about:blank','_blank')}catch{}if(!w)return;
    try{w.document.write('<meta name="viewport" content="width=device-width"><body style="margin:0;background:#17191d;color:#c4d6d0;font:17px system-ui;padding:40px 22px">Stok penceresi açılıyor</body>')}catch{}
    const sus=setTimeout(()=>{geriAl?.();try{if(w.location.href==='about:blank')w.close()}catch{}},2e4);
    geriAl=()=>{clearTimeout(sus);if(window.open===yeni)window.open=asil;geriAl=null};onPen=w;
    function yeni(u,...x){if(!u||!/sapstockreportlist/i.test(u)||w.closed)return asil.call(window,u,...x);geriAl?.();w.location.href=new URL(u,location.href).href;return w}
    window.open=yeni;
  }

  /* ---- form: hedef depo, stok penceresi, adet ve yeni tür. Her turda en çok bir şey yapar. ---- */
  let bas0=0,gel=0,hz=0;const bes=()=>document.getElementById('ts-send')||document.getElementById('ts-pick');
  function formda(j){
    const h=oku({...j,sn:'',tur:''}),T=h.tablo(),vz=['Vazgeç',()=>{bitir(j);serit('')}];
    const R=new Map(T.L.map(r=>[h.seri(r),r])),ist=j.L.filter(x=>!j.yok[x[0]]),var_=ist.filter(x=>R.has(x[0])),eksik=ist.filter(x=>!R.has(x[0])),yokL=Object.entries(j.yok).map(([s,n])=>uc(s)+': '+n),yokY=yokL.length?'\nEklenmedi: '+yokL.slice(0,4).join(', ')+'.':'';
    // Site sonucu yazdıysa iş bitmiştir.
    const S=var_.map(x=>R.get(x[0])).filter(r=>r.h.sonuc&&!h.bekleyen(h.yazi(r.h.sonuc))).map(r=>h.yazi(r.h.sonuc));
    if(S.length){
      if(bes()){bitir(j);return serit('')}
      const kotu=S.filter(m=>/hata|basarisiz|yapilamadi|bulunamadi|gecersiz|error/.test(h.norm(m)));bitir(j);
      return serit(kotu.length?'Site hata yazdı':'Gönderildi',kotu.length?[...new Set(kotu)].slice(0,2).join('\n').slice(0,240):`${adet(S.length)} için site sonuç yazdı. Sonucu listede gör.`,[['Tamam',()=>serit(''),1]],kotu.length?'uyar':'iyi');
    }
    const yab=T.L.filter(r=>h.seri(r)&&!j.L.some(x=>x[0]===h.seri(r)));
    if(j.is==='gonder'){
      const k=h.depolar().hedef;if(!k)return serit('Hedef depo kutusu tanınmadı','Formu elle doldur.',[vz],'uyar');
      if(!h.depoMu(h.depoYazi(k))){
        const gun=j.depo==='0778'?'0778 Güneşli':'';
        if(Date.now()-gel<3500)return serit('Hedef depo seçiliyor',gun);
        if(j.h>=2)return serit('Hedef depoyu sen seç','Site seçimi kabul etmedi. Hedef Depo kutusundan sen seç.',[vz],'uyar');
        const o=h.depoListe(k).filter(x=>h.depoMu(x.ad)),t=h.tumKutu();
        if(o.length===1){koy(j,{h:j.h+1});gel=Date.now();o[0].sec()}
        // İlk liste kısadır; seçtiğin depo onda yoksa sitenin "Tüm Depolar" kutusu bir kez işaretlenir.
        else if(!o.length&&t&&!t.checked&&!j.td){koy(j,{td:Date.now()});gel=Date.now();t.click()}
        else if(Date.now()-Math.max(gel,j.td||0)>9e3)return serit('Hedef depoyu sen seç','Seçtiğin depo sitenin listesinde bulunamadı.',[vz],'uyar');
        return serit('Hedef depo seçiliyor',gun);
      }
    }
    if(!ist.length)return serit('Cihaz forma eklenemedi',yokL.slice(0,5).join('\n')+'\nPaneldeki stok eski olabilir.',[['Kapat',()=>{bitir(j);serit('')},1]],'uyar');
    if(eksik.length){
      // Stok penceresi çalıştıkça iz bırakır (ts-kopru-iz). İz hiç gelmediyse tarayıcı pencereyi engellemiştir.
      const iz=al(IZ),acildi=j.p&&iz?.p===j.p;if(j.p&&Date.now()-(acildi?iz.t:j.p)<(acildi?5e3:9e3))return serit('Cihazlar ekleniyor','Açılan stok penceresini kapatma.',[vz]);
      if(j.p&&!acildi&&!j.not){geriAl?.();try{onPen?.close()}catch{}onPen=null}
      if(j.p&&!acildi&&!j.not)koy(j,{p:0,not:'Stok penceresi açılmadı. Tarayıcı "açılır pencere" sorarsa izin ver, sonra yeniden dene.'});
      const b=h.dugme(h.EKLE);if(!b)return serit('"Stoktan Malzeme Ekle" bulunamadı','Formu elle doldur.',[vz],'uyar');
      return serit(var_.length?`${adet(eksik.length)} daha eklenecek`:`${adet(eksik.length)} eklenecek`,(j.not||`${eksik.slice(0,6).map(x=>uc(x[0])).join(', ')}${eksik.length>6?' ve ötekiler':''}. Stok penceresi açılıp kapanacak.`)+yokY,
        [vz,[var_.length?'Kalanları ekle':'Forma ekle',()=>{if(mesgul()||h.kapali(b))return;koy(j,{p:Date.now(),not:'',ek:var_.map(x=>x[0])});pencereAc();b.click();serit('Cihazlar ekleniyor','Açılan stok penceresini kapatma.',[vz])},1]]);
    }
    const adetG=[],sorun=[];
    for(const x of var_){
      const r=R.get(x[0]),t=h.turOku(r);
      if(r.h.kod&&h.kodu(r)!==x[1])sorun.push(uc(x[0])+': sitede malzeme kodu farklı');
      else if(t&&t!==x[2])sorun.push(uc(x[0])+': sitede '+h.TUR[t]+' görünüyor');
      if(j.is==='tur'){
        const k=h.yeniKutu(r);if(!k)return serit('Yeni Tür kutusu tanınmadı','Yeni türü elle seç.',[vz],'uyar');
        if(h.norm(k.selectedOptions[0]?.text)!==j.yeni){
          const o=[...k.options].filter(y=>h.norm(y.text)===j.yeni),n=(j.y||={})[x[0]]||0;if(o.length!==1||n>=2)return serit('Yeni türü sen seç',`${uc(x[0])}: ${h.TUR[j.yeni]} seçilemedi.`,[vz],'uyar');
          j.y[x[0]]=n+1;koy(j,{});h.degistir(k,o[0].value);return serit('Yeni tür seçiliyor',h.TUR[j.yeni]);
        }
      }
      if(h.adetOku(r)!==1)adetG.push([x,r]);
    }
    if(adetG.length&&!sorun.length){
      // 05 yeni malzemeyi kendisi 1 yapar; dört saniyede yapmadıysa burada yazılır.
      const[x,r]=adetG[0],g=h.girdi(r.h.adet),n=(j.d||={})[x[0]]||0;
      if(!bas0||Date.now()-bas0>4000){if(!g||n>=2)return serit('Adedi sen yaz',`${uc(x[0])}: adet 1 yapılamadı.`,[vz],'uyar');j.d[x[0]]=n+1;bas0=Date.now()-2500;koy(j,{});const c=document.getElementById(g.id)===g&&(window.$find?.(g.id)||window.$find?.(g.id.replace(/_text$/,'')));c?.set_value?c.set_value(1):h.degistir(g,'1')}
      return serit('Adet yazılıyor','Her cihaz 1 adet');
    }
    const kp=['Tamam',()=>{bitir(j);serit('')}];
    if(sorun.length)return serit('Göndermeden önce bak',sorun.slice(0,4).join('\n')+yokY,[kp],'uyar');
    // 05 üstte "Henüz gönderilmedi" yazar; söylenecek başka şey yoksa bu şerit kartları örtmeden çekilir.
    if(bes()&&!yab.length&&!yokL.length){hz||=Date.now();if(Date.now()-hz>4500){bitir(j);return serit('')}}
    serit('Form hazır, gönderilmedi',`${adet(var_.length)}, ${j.is==='tur'?'yeni tür '+h.TUR[j.yeni]:'hedef '+h.depoAd(h.depoYazi(h.depolar().hedef))}. Kontrol et, sonra SAP'a gönder'e sen bas.${yab.length?`\nFormda senin seçmediğin ${yab.length} malzeme daha var.`:''}${yokY}`,[kp],yab.length||yokL.length?'uyar':'iyi');
  }

  /* ---- stok penceresi: yalnız kullanıcı az önce "Forma ekle"ye bastıysa çalışır ---- */
  const PEN='ts-kopru-pencere';let ilk=Date.now(),tamam=false;
  function pencerede(j){
    yaz(IZ,{p:j.p,t:Date.now()});if(tamam)return;
    const h=oku({...j,sn:'',tur:''}),T=h.tablo(),d=al(PEN,sessionStorage)||{},n=d.p===j.p?d:{p:j.p,l:0,sf:0,ilk:''},say=o=>yaz(PEN,Object.assign(n,o),sessionStorage);
    const geri=m=>{tamam=true;koy(j,{p:0,not:m});if(m)serit('Eklenemedi',m,[['Pencereyi kapat',()=>window.close(),1]],'uyar');else window.close()};
    const ist=j.L.filter(x=>!j.yok[x[0]]&&!(j.ek||[]).includes(x[0])),B=ist.map(x=>[x,T.L.filter(r=>h.seri(r)===x[0])]).filter(x=>x[1].length),ks=r=>[...r.tr.querySelectorAll('input[type=checkbox]')];
    const s=T.g?.querySelector('.rgPageNext'),p=[...(T.g?.querySelectorAll('.rgNumPart a')||[])],sonraki=s&&p.length&&!p[p.length-1].matches('.rgCurrentPage')&&!h.kapali(s)&&n.sf<40?s:null;
    if(!B.length){
      serit('Cihazlar aranıyor','Stok listesi yükleniyor.');
      if(!T.L.length&&!T.bos){
        if(n.l||Date.now()-ilk<2500)return Date.now()-ilk>45e3?geri('Stok listesi gelmedi.'):0;
        const b=h.dugme(/^(stok)?listele$/);if(!b)return geri('Listele düğmesi bulunamadı.');if(h.kapali(b))return;say({l:1});b.click();return;
      }
      const a=T.L[0]?h.seri(T.L[0])+'|'+h.kodu(T.L[0]):'';if(n.ilk&&a===n.ilk)return;
      if(sonraki){say({sf:n.sf+1,ilk:a});sonraki.click();return}
      const yok={...j.yok};for(const x of ist)yok[x[0]]='stok listende yok';koy(j,{yok});return geri('');
    }
    // Türü, kodu ya da seçim kutusu tutmayan cihaz atlanır ve nedeni forma yazılır; ötekiler eklenir.
    const uyg=[],yok={...j.yok};
    for(const[x,L]of B){
      const r=L[0],t=h.turOku(r),k=ks(r);
      if(L.length>1||k.length!==1||k[0].disabled)yok[x[0]]='seçim kutusu tanınmadı';
      else if(r.h.kod&&h.kodu(r)!==x[1])yok[x[0]]='sitede malzeme kodu farklı';
      else if(t&&t!==x[2])yok[x[0]]=`sitede ${h.TUR[t]}, panelde ${h.TUR[x[2]]}`;
      else uyg.push(k[0]);
    }
    if(!sonraki)for(const x of ist)if(!B.some(y=>y[0]===x))yok[x[0]]='stok listende yok';
    if(!uyg.length){koy(j,{yok});return geri('')}
    if(T.L.some(r=>ks(r).some(c=>c.checked&&!uyg.includes(c))))return geri('Listede başka malzeme de seçili. Pencereyi kapatıp yeniden dene.');
    const bos=uyg.find(c=>!c.checked);serit('Cihazlar seçiliyor',`${uyg.filter(c=>c.checked).length} / ${uyg.length}`);
    if(bos){say({s:(n.s||0)+1});if(n.s>uyg.length*3)return geri('Site seçimi geri alıyor.');bos.click();return}
    const b=h.dugme(/^nakilisleminedevamet$/);if(!b)return geri('"Nakil işlemine devam et" bulunamadı.');if(h.kapali(b))return;
    tamam=true;yaz(PEN,null,sessionStorage);koy(j,{yok});serit('Forma ekleniyor','');b.click();
  }

  // Hedef depo listesi: stok transferi ekranı açıkken sitenin kutusundan okunur, panelde arayıp seçmek için saklanır. Kutuya dokunulmaz.
  let dk=0;
  function depoSakla(){
    if(sayfa!=='stockassign'||Date.now()-dk<4e3||mesgul()||!document.querySelector('form'))return;dk=Date.now();
    const h=oku({is:'gonder',depo:'0778'}),k=h.depolar().hedef,L=k?h.depoListe(k).map(x=>x.ad).slice(0,3000):[];if(!L.length)return;
    const a=h.tumKutu()?.checked?'h':'y',d=al('ts-depolar')||{},e=d[a];if(e?.L?.join('|')===L.join('|')&&Date.now()-e.t<432e5)return;
    yaz('ts-depolar',{...d,[a]:{t:Date.now(),L}});
  }
  function tur(){
    depoSakla();
    const j=is();if(!j)return kutu&&son.includes('Tamam')?0:durum();
    if(document.getElementById('txtPassword'))return serit('TeknoDesk\'e gir',`Giriş yapınca ${adet(j.L.length)} forma eklenecek.`);
    if(mesgul())return;
    if(sayfa==='sapstockreportlist'&&window.opener)return Date.now()-(j.p||0)<9e4||tamam?pencerede(j):serit('');
    if(al(SEK,sessionStorage)!==j.id)return;
    const ana=j.is==='tur'?'StockTurDegistir':'StockAssign';
    if(sayfa===ana.toLowerCase())return document.querySelector('form')&&formda(j);
    const git=()=>{location.href=FORMS+ana+'.aspx?opentype=new'};
    // Giriş sayfası araya girdiyse forma bir kez kendiliğinden dönülür.
    if(!j.git){koy(j,{git:1});return git()}
    serit(j.is==='tur'?'Tür değiştirme yarım kaldı':'Cihaz gönderme yarım kaldı','',[['Vazgeç',()=>{bitir(j);serit('')}],['Forma dön',git,1]]);
  }
  addEventListener('hashchange',()=>{adresOku();gel=Date.now();bas0=hz=0});
  gel=Date.now();setInterval(()=>{if(!document.hidden)try{tur()}catch{}},600);

/* panel başı */
  /* ---- Mac'siz yenileme: 09/panel.py'nin yazdığı özetin aynısı, bu tarayıcıdaki kayıtlardan. test/kopru.test.cjs ikisini karşılaştırır. ---- */
  /* veri başı */
  function veriKur(oku_,simdi){
    const GUN=864e5,nes=k=>{const v=oku_(k);return v&&typeof v==='object'&&!Array.isArray(v)?v:{}},dizi=k=>{const v=oku_(k);return Array.isArray(v)?v:[]};
    const sayi=v=>typeof v==='number'&&v>0?Math.trunc(v):0,metin=(v,n)=>String(v||'').replace(/\s+/g,' ').trim().slice(0,n),gun=t=>new Date(t).toLocaleDateString('sv-SE');
    const fold=s=>String(s||'').replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
    const HRF='A-Za-z0-9_ÇĞİÖŞÜçğıöşüâîû',KISI=new RegExp('(^|[^'+HRF+'])(?:yetk[iıİI]l[iıİI]|telefon|tel|gsm|cep|[iıİI]rt[iıİI]bat)(?!['+HRF+'])[^]*','i'),TEL=/(^|\D)(?:(?:\+?90|0)[\s()./-]*)?\(?[2-5]\d{2}\)?(?:[\s()./-]*\d){7}(?!\d)/g;
    const telsiz=s=>{let a;do{a=s;s=s.replace(TEL,'$1 ')}while(s!==a);return s};
    const adres=a=>metin(telsiz(String(a||'').replace(KISI,'$1')),140).replace(/[ ,;:\-/(]+$/,''),aciklama=a=>metin(telsiz(String(a||'')),900);
    const d=nes('ts-widget'),hepsi=nes('isemri_v1');if(d.v!==1||!sayi(d.t)||!Object.keys(hepsi).length)return null;
    const an=new Date(simdi),gunSaat=(g,s,dk)=>new Date(an.getFullYear(),an.getMonth(),an.getDate()+g,s,dk).getTime();
    // Randevu Önerisi (09 randevu_ekle): SLA'sı sıradaki 10:30'dan önce dolan açık iş. Pazar çalışılmaz, Cumartesi sınır Pazartesi 10:30'dur; gerialım yalnız Yapı Kredi'de sayılır.
    const pazar=t=>new Date(t).getDay()===0;let sg=simdi>=gunSaat(0,10,30)?1:0;if(pazar(gunSaat(sg,10,30)))sg++;
    const ozet=new Map((Array.isArray(d.isler)?d.isler:[]).filter(j=>j&&typeof j==='object').map(j=>[String(j.no),{...j,w:Array.isArray(j.w)?[...j.w]:[]}])),sinir=gunSaat(sg,10,30);
    const okcSon=t=>{const x=new Date(t),y=(g,s,dk)=>new Date(x.getFullYear(),x.getMonth(),x.getDate()+g,s,dk).getTime();const s=t>=y(0,20,0)?y(0,20,0):t>y(0,9,30)?t:y(-1,20,0);if(!pazar(s))return s;const c=new Date(s),e=new Date(c.getFullYear(),c.getMonth(),c.getDate()-1,20).getTime();return e>simdi?e:s};
    const acikO=Object.values(hepsi).filter(o=>o&&typeof o==='object'&&o.st==='open');
    for(const o of acikO){
      if(!o.se)continue;const son=o.se+(o.he?0:86399000);if(!(simdi<son&&son<=sinir))continue;if(/geri ?alim/.test(fold(o.tip))&&!/bankadan randevulu/.test(fold(o.ac))&&!/^(ykb|yap)/.test(fold(o.mus)))continue;
      const j=ozet.get(String(o.no))||{w:[]};j.w.push('randevu');if(fold([o.tip,o.mus,o.mc,o.mk,o.md].map(x=>x||'').join(' ')).includes('okc'))j.rs=okcSon(son);ozet.set(String(o.no),j);
    }
    const yer={};for(const[no,v]of Object.entries(nes('ts-yer')))if(v&&typeof v.a==='number'&&typeof v.o==='number'&&v.a>40.7&&v.a<41.75&&v.o>27.4&&v.o<29.95)yer[no.replace(/^0+/,'')]=[v.a,v.o,v.s?1:0];
    const kal=Object.entries(nes('ts-yer')).filter(([no,v])=>/^k[0-9]{3,20}$/.test(no)&&v&&typeof v==='object'&&v.k).map(([no])=>no.slice(1)).sort().slice(0,200);
    const bilinen=nes('ts-known-jobs'),bz=Object.values(bilinen).map(sayi).filter(Boolean),ilkG=bz.length?Math.min(...bz):0,ilk=no=>{const t=sayi(bilinen[no]);return t&&(t!==ilkG||gun(ilkG)!==gun(simdi))?t:0},sube=nes('ts-sube'),yuv=x=>Math.round(x*1e6)/1e6;
    const bnk={};for(const[no,v]of Object.entries(nes('ts-bank-idx')))if(v&&typeof v==='object'){const k=no.trim().replace(/^0+/,''),e=bnk[k],on=z=>(z.b?.length?1e15:0)+sayi(z.t);if(!e||on(v)>on(e))bnk[k]=v}
    const isler=acikO.map(o=>{
      const x=ozet.get(String(o.no))||{},w=[...new Set(x.w||[])].filter(k=>['adres','qnb','ykb','randevu'].includes(k)),no=String(o.no).trim(),tip=fold(o.tip);
      let geri=tip.replace(/ /g,'').includes('gerialim');if(geri&&/bankadan\s+randevulu/.test(fold(o.ac))){geri=false;o={...o,tip:'Arıza'}}
      const ykb=/^(ykb|yap)/.test(fold(o.mus)),se=sayi(o.se);
      const r={no:metin(o.no,20),ad:metin(o.isy||o.mus||o.no,60),mus:metin(o.mus,30),tip:metin(o.tip,40),mc:metin(o.mc,40),pr:o.pr?1:0,adr:adres(o.adr),ilce:metin(o.ilce,30),se:se&&(!geri||ykb)?se+(o.he?0:86399000):0,sa:o.he?1:0,rs:sayi(x.rs),w};
      for(const[k,v]of Object.entries({ac:aciklama(o.ac),sn:metin(o.sn,40),trm:metin(o.trm,20),uno:metin(o.uno,20),ss:o.hs?sayi(o.ss):0}))if(v)r[k]=v;
      if([sayi(o.ss),ilk(no)].some(t=>t&&gun(t)===gun(simdi)))r.ye=1;
      const ge=sayi(o.opened)||sayi(o.ss)||ilk(no);if(ge)r.ge=ge;if(o.op||/ortak\s*pos/.test(tip))r.op=1;
      const s=sube[no];if(s&&typeof s==='object'){r.su={ad:metin(s.ad,60),adr:adres(s.adr),ilce:metin(s.ilce,30)};r.w=w.filter(k=>k!=='adres')}
      const p=yer[r.no.replace(/^0+/,'')];if(p)Object.assign(r,{a:yuv(p[0]),o:yuv(p[1]),m:p[2]});
      const bk=bnk[no.replace(/^0+/,'')]?.b,bl=(Array.isArray(bk)?bk:[]).filter(s=>Array.isArray(s)&&s.length===4&&s[0]).slice(0,15).map(s=>s.map(x=>metin(x,20)));if(bl.length)r.bk=bl;return r;
    }).sort((a,b)=>(a.se||9e15)-(b.se||9e15)||(a.ad<b.ad?-1:a.ad>b.ad?1:0));
    // Kapananlar, son yedi gün ve dağılım
    const bugun=gun(simdi),G=Array.from({length:7},(_,i)=>gun(gunSaat(i-6,12,0))),say={},kapanan=[],tur={},banka={};let n=0,bos=0;
    // Listeden bir an düşüp geri gelen iş ('kayboldu') açıksa kapanmış sayılmaz (09 panel.py kapanmis ile aynı).
    const yalin=x=>String(x).trim().replace(/^0+/,''),acikNo=new Set(acikO.map(o=>yalin(o.no)));
    for(const[no,c]of Object.entries(nes('ts-closed-mine'))){
      if(c?.src==='kayboldu'&&acikNo.has(yalin(no)))continue;
      const t=c&&typeof c==='object'?sayi(c.t):0;if(!t)continue;const g=gun(t);say[g]=(say[g]||0)+1;
      if(g===bugun){
        const r={no:metin(no,20),ad:metin(c.name,80),mus:metin(c.bank,30),tip:metin(c.tip,40),t};
        for(const[k,v]of Object.entries({trm:metin(c.term,20),mc:metin(c.mc,40),durum:aciklama(c.durum).slice(0,80)}))if(v)r[k]=v;
        kapanan.push(r);
      }
      if(gun(t)>=gun(simdi-6*GUN)){n++;const a=metin(c.tip,40),b=metin(c.bank,30);if(a)tur[a]=(tur[a]||0)+1;else bos++;if(b)banka[b]=(banka[b]||0)+1}
    }
    say[bugun]=Math.max(say[bugun]||0,sayi(d.kapama));
    const sirala=x=>Object.entries(x).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1)).slice(0,12).map(([a,s])=>({a,n:s}));
    // Stok: SIM'ler, seri listesi ve adetler
    const kayit=nes('ts-stok-kayit'),guncel=[...new Set(dizi('ts-stok-guncel').map(String))],DR=['saglam','supheli','arizali'],kod=[],l=[],S={};let simt=0;
    for(const s of guncel){
      const r=kayit[s];if(!r||typeof r!=='object'||r.cikis)continue;simt=Math.max(simt,sayi(r.son));
      if(r.durum==='saglam'&&String(r.ad).toUpperCase().includes('SIM'))(S[metin(r.ad,40)]||=[]).push(metin(s,30));
      if(!DR.includes(r.durum)||!r.ad)continue;const a=metin(r.ad,40);let k=kod.indexOf(a);if(k<0)k=kod.push(a)-1;
      l.push([metin(s,40).replace(/\|/g,''),k,DR.indexOf(r.durum),Math.floor(sayi(r.al||r.ilk)/1000),Math.floor(sayi(r.once)/1000)].join('|'));
    }
    const so=nes('ts-stok-ozet'),sk={};for(const[c,v]of Object.entries(so.k&&typeof so.k==='object'?so.k:{}))if(Array.isArray(v)&&v.length>=3)sk[metin(c,40)]=v.slice(0,3).map(sayi);
    const depoL=()=>{const o=nes('ts-depolar'),L=[],var_=new Set(),d=['y','h'].map(a=>o[a]&&typeof o[a]==='object'?o[a]:{});d.forEach((v,i)=>{for(const x of Array.isArray(v.L)?v.L:[]){const ad=metin(x,80);if(ad&&!var_.has(ad)&&L.length<3000){var_.add(ad);L.push([ad,i])}}});return L.length?{t:Math.max(...d.map(v=>sayi(v.t))),L}:null};
    const silAn=sayi(+oku_('ts-term-sil')),ara=dizi('ts-term-gecmis').filter(x=>x&&typeof x==='object'&&sayi(x.a)>silAn&&(x.t||x.s)).map(x=>{const r={a:sayi(x.a),b:metin(x.b,30)};for(const[k,v]of[['t',metin(x.t,40)],['s',metin(x.s,40)],['w',metin(telsiz(String(x.w||'')),60)],['d',metin(x.d,40)],['k',['good','bad','open'].includes(x.k)?x.k:'']])if(v)r[k]=v;return r}).sort((a,b)=>b.a-a.a).slice(0,20);
    const dizin=x=>Array.isArray(x)?x:[],y=nes('ts-yanina'),eksik=simdi-sayi(y.st)>GUN||simdi-sayi(y.t)>108e5?[]:(Array.isArray(y.e)?y.e:[]).filter(e=>e&&typeof e==='object'&&sayi(e.n)).map(e=>({a:metin(e.a,60),n:sayi(e.n),y:metin(e.y,60),i:dizin(e.i).slice(0,12).map(x=>metin(x,20))})).slice(0,30);
    return{t:sayi(d.t),ozet:{v:1,say:{toplam:sayi(d.toplam),gunluk:sayi(d.gunluk),proje:sayi(d.proje),kapama:sayi(d.kapama),yeni:isler.filter(j=>j.ye).length,form:Number.isInteger(d.form)?d.form:null},isler:isler.slice(0,80),kapanan:kapanan.sort((a,b)=>b.t-a.t).slice(0,80),hafta:G.map(g=>({g,n:say[g]||0})),eksik,oran:null,dag:{n,bos,tur:sirala(tur),banka:sirala(banka)},ara,kal},
      stok:{v:1,sim:Object.entries(S).map(([k,s])=>({k,s:s.sort()})).sort((a,b)=>b.s.length-a.s.length||(a.k<b.k?-1:1)),simt,stok:{t:sayi(so.t),k:sk},env:{kod,l:l.slice(0,1500)},depolar:depoL()}};
  }
  /* veri sonu */
  // Burada aç (01 tsBurada): panel hiç bağlanmadıysa 'ts-widget' yoktur, iş listesi yine de okunur.
  window.tsPanelVeri=()=>veriKur(k=>{const v=al(k);return k==='ts-widget'&&v?.v!==1?{v:1,t:Date.now(),isler:[]}:v},Date.now());
  const API='https://api.github.com/gists/',PD='ts-panel-durum',jeton=()=>{try{return localStorage.getItem('ts-esitle')||''}catch{return''}};
  const akis=(b,s)=>new Response(new Blob([b]).stream().pipeThrough(s)),ek=ad=>new TextEncoder().encode('teknoser-panel:'+ad),b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
  async function gonder(){
    const bag=al(BAG),t=jeton(),d=al(PD)||{};if(!bag||!t||document.hidden||navigator.onLine===false||Date.now()<(d.bekle||0))return;
    const v=veriKur(al,Date.now());if(!v)return;
    const oz={o:await ozut(v.ozet),s:await ozut(v.stok)};if(oz.o===d.o&&oz.s===d.s&&v.t-(d.t||0)<24e4)return;
    const b=coz64(bag),not=[...b.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join(''),key=await crypto.subtle.importKey('raw',b.slice(16),'AES-GCM',false,['encrypt','decrypt']),H={Authorization:'Bearer '+t,Accept:'application/vnd.github+json'},sur=(o)=>yaz(PD,{...(al(PD)||{}),...o});
    const cagir=async o=>{const r=await fetch(API+not,{headers:H,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25e3),...o});if(!r.ok)throw Error('GitHub '+r.status);return r.json()};
    try{
      // Mac çalışıyorsa araya girilmez: son nabzı on dakikadan yeniyse beş dakika sonra yeniden bakılır.
      const n=(await cagir()).files?.['nabiz.txt']?.content||'';let mac=0;
      if(n.length>40){const u=coz64(n);mac=(await akis(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12),additionalData:ek('nabiz')},key,u.slice(12)),new DecompressionStream('gzip')).json()).t||0}
      if(Date.now()-mac<6e5)return sur({bekle:Date.now()+3e5,err:''});
      const kilit=async(ad,o)=>{const z=new Uint8Array(await akis(JSON.stringify(o),new CompressionStream('gzip')).arrayBuffer()),iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:ek(ad)},key,z)),h=new Uint8Array(12+c.length);h.set(iv);h.set(c,12);return{content:b64(h)}},files={'nabiz2.txt':await kilit('nabiz2',{t:v.t})};
      if(oz.o!==d.o)files['ozet2.txt']=await kilit('ozet2',v.ozet);if(oz.s!==d.s)files['stok2.txt']=await kilit('stok2',v.stok);
      await cagir({method:'PATCH',body:JSON.stringify({files})});sur({...oz,t:v.t,ok:Date.now(),err:'',bekle:Date.now()+6e4});
    }catch(e){sur({err:String(e?.message||e).slice(0,40),bekle:Date.now()+3e5})}
  }
  const ozut=async o=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(o))))).slice(0,22);
  function durum(){
    const d=al(PD);if(!d?.yeni)return kutu?serit(''):0;const ok=()=>{const x=al(PD)||{};delete x.yeni;yaz(PD,x);serit('')};
    if(document.getElementById('txtPassword'))return;
    if(!jeton())return serit('Önce Cihaz eşitleme gerekli','Panel, eşitlemenin GitHub anahtarını kullanır. Onu bir kez açınca bu bağlantı kendiliğinden çalışır.',[['Kapat',ok],...(window.tsEsitle?[['Cihaz eşitlemeyi aç',()=>{ok();window.tsEsitle.open()},1]]:[])],'uyar');
    serit('Panel bu telefona bağlandı','Mac kapalıyken TeknoDesk\'in iş listesi bu telefonda açıldıkça panel de yenilenir.',[['Tamam',ok,1]],'iyi');
  }
  if(window.crypto?.subtle&&window.CompressionStream){let sur_=false;const f=async()=>{if(sur_)return;sur_=true;try{await gonder()}catch{}finally{sur_=false}};setTimeout(f,12e3);setInterval(f,3e4)}
  /* panel sonu */
})();
/* tsKopru sonu */
function mountNav(toggle,isStock){
  if(document.getElementById('tdk-topnav'))return;
  if(!document.querySelector('meta[name=viewport]')){
    const meta=document.createElement('meta');meta.name='viewport';meta.content='width=device-width, initial-scale=1';document.head.append(meta);
  }
  const base='/TEKNODESK/SAPCONTENT/Forms/';
  const bar=document.createElement('nav'),style=document.createElement('style');
  bar.id='tdk-topnav';bar.setAttribute('aria-label','TEKNOSER');
  function button(parent,title,fn){
    const b=document.createElement('button');b.type='button';b.title=title;b.setAttribute('aria-label',title);
    b.textContent=title;b.onclick=fn;parent.append(b);return b;
  }
  const brand=document.createElement('a');brand.href=base+'SapIsEmriDownloadAndList.aspx?operationtype=POS';
  brand.setAttribute('aria-label','TEKNOSER · İş emirleri');bar.append(brand);
  function route(stock){
    const matches=a=>!a.closest('#tdk-topnav')&&(stock?norm(a.textContent)==='stoklistele':/^gelenonaybekleyentransfer/.test(norm(a.textContent)));
    const link=Array.from(document.links).find(matches);
    const urls=[link?.href];
    try{urls.push(sessionStorage.getItem(stock?'tk-stock-url':'tk-incoming-url'));}catch(_){}
    for(const raw of urls)if(raw){
      try{
        const u=new URL(raw,location.href);
        if(u.origin!==location.origin||!/^\/TEKNODESK\/SAPCONTENT\/Forms\/StockReport(?!.*(?:Detail|Detay|SendList|EIrsaliye))\w*\.aspx$/i.test(u.pathname))continue;
        if(stock&&/Receive|Incoming|Transfer/i.test(u.pathname))continue;
        if(!stock&&/^stockreport(new)?\.aspx$/i.test(u.pathname.split('/').pop()))continue;
        if(u.pathname.toLowerCase()===location.pathname.toLowerCase()){
          if(stock&&document.getElementById('tdk-stock')?.hidden)toggle();
          return;
        }
        location.assign(u.href);return;
      }catch(_){}
    }
    if(link){link.click();return;}
    alert('Bağlantı bulunamadı. TEKNOSER logosundan iş emirlerini açıp menüyü tekrar dene.');
  }
  const bBc=button(bar,'Barkod',()=>window.__tdkOpenBc?window.__tdkOpenBc({}):alert('04 Stok Merkezi modülünü etkinleştir.'));
  // Çubukta görünmez; ☰ menüdeki "Stok listele" bu düğmeyi kullanır.
  const bSt=button(bar,'Stok Listele',()=>route(true));bSt.style.setProperty('display','none','important');
  // Transfer ekranındayken sayfa yeniden açılmaz, eklenen malzemeler kalır.
  const bTr=button(bar,'Stok transfer et',()=>{if(file==='stockassign')scrollTo(0,0);else location.assign(base+'StockAssign.aspx?opentype=new');}),incoming=button(bar,'Gelen onay bekleyen transferler',()=>route(false));
  // Menü 01'de tek yerde durur (tsMenu). 'view' menüdeki TEKNOSER anahtarını bu sayfanın kendi görünüm geçişine bağlar.
  const view={toggle,on:()=>isStock?!document.getElementById('tdk-stock').hidden:/(^| )(tk-ops|ts-plain)( |$)/.test(document.documentElement.className)};
  const bMn=button(bar,'Menü',()=>{if(document.dispatchEvent(new CustomEvent('ts-menu',{cancelable:true,detail:{view}})))alert('Menü için 01 İş Emri Listesi modülünü güncelle.');});
  bMn.setAttribute('aria-haspopup','dialog');
  bMn.innerHTML='<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
  brand.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>İşler';
  bBc.dataset.ad='Barkod';bTr.dataset.ad='Transfer';incoming.dataset.ad='Gelen';bMn.dataset.ad='Menü';if(file==='stockassign')bTr.setAttribute('aria-current','page');
  bBc.innerHTML='<svg width="26" height="24" viewBox="0 0 26 24" stroke="currentColor" fill="none" stroke-width="2"><path d="M2 8V3h5m12 0h5v5M2 16v5h5m12 0h5v-5M6 7v10m4-10v10m6-10v10m4-10v10"/><path stroke="#93eac2" d="M13 7v10"/></svg>';
  bTr.id='ts-transfer-open';bTr.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#d3bbff" stroke-width="1.8" stroke-linejoin="round"><path d="M2 6h12v10H2zM14 10h4l4 3.5V16h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/></svg>';
  incoming.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffce8b" stroke-width="2" stroke-linejoin="round"><path d="M12 2v12m-5-5 5 5 5-5M3 12v8h18v-8"/></svg>';
  style.textContent=`
  @media screen{
    html.tk-shelf body{padding-top:0!important;padding-bottom:88px!important;margin:0!important}
    html.tk-shelf #tdk-stock{top:0!important}
  }
  @media print{#tdk-topnav,#tk-ops{display:none!important}}`;
  document.head.append(style);document.documentElement.classList.add('tk-shelf');
  document.body.prepend(bar);
}
// Yeni görünüm kurulurken eski sayfa başlıklarını bir kareliğine bile gösterme.
let serialPath='';try{serialPath=localStorage.getItem('ts-serial-route')?.split('?')[0]||''}catch{}
const serialRoute=serialPath.toLowerCase()===location.pathname.toLowerCase()||/^(?:sap)?sto(?:ck|k)(?:report)?seri(?:al)?(?:no)?(?:sorgu(?:lama)?|search|query|list)?$/.test(file);
if(document.readyState==='loading'&&(plainPages[file]||(pages[file]||serialRoute)&&/\/SAPCONTENT\/(?:Forms|popup)\//i.test(location.pathname))){
  try{if(plainPages[file]?tsModeOn():sessionStorage.getItem('ts-native-view:'+file)!=='1'&&sessionStorage.getItem('tdk_tab_mode_557')!=='off'){
    let holdBg='#0f1619';try{const th=document.documentElement.dataset.tsTheme||localStorage.getItem('teknoser-theme');if(th!=='dark')holdBg='#e9f1ed';}catch{}
    // Açık temada bekleme zemini açık olmalı; aksi halde sayfa geçişinde bir an siyah görünür.
    const hold=document.createElement('style');hold.textContent='html{background:'+holdBg+'!important}body{visibility:hidden!important}';document.documentElement.append(hold);
    document.addEventListener('DOMContentLoaded',()=>hold.remove(),{once:true});setTimeout(()=>hold.remove(),2100);
  }}catch{}
}
// Site bazı kutulara satır içi "!important" zemin yazıyor; stil dosyası bunu ezemediği için boş kapsayıcı kutulardan kaldırılır.
function tsStripInline(){
  const strip=()=>document.querySelectorAll('form :is(div,section,td,fieldset)[style*=important]').forEach(el=>{if(!el.closest('.navbar,.modal,[role=dialog],[data-ts-lp]'))for(const k of ['background','background-color'])if(el.style.getPropertyPriority(k))el.style.removeProperty(k);});
  strip();try{window.Sys?.Application?.add_load?.(strip);}catch{}
}
// Eski sayfa kabuğu: üst bar, başlık ve ortak renkler. ON/OFF düğmesi 01'deki genel düğmedir, burada ikinci bir anahtar kurulmaz.
function tsPlainStyle(){
  if(document.getElementById('ts-plain-css'))return;
  const st=document.createElement('style');st.id='ts-plain-css';
  const skip=':where(:not(#tk-ops,#tk-ops *,[data-tk-record],[data-tk-record] *,.RadCalendar,.RadCalendar *,.rcbSelected,.rcbHovered,.rlbSelected,.rlbSelected *))';
  st.textContent=`@media screen{
html.ts-plain{--p-bg:var(--c-bg,#171d20);--p-card:var(--c-k,#212b30);--p-tx:var(--c-t,#edf6f1);--p-bd:var(--c-c,#394e59);--p-in:var(--c-in,#131e25);--p-mut:var(--c-s,#b9d2c7);--p-ln:#a1cafa;--p-hd:var(--c-t,#a8eed2);color-scheme:dark}
html.ts-plain[data-ts-theme=light]{--p-ln:#1f5f9e;color-scheme:light}
html.ts-plain{background:var(--p-bg)!important}html.ts-plain:not(#_a) body{background:none!important}
html.ts-plain,html.ts-plain body{color:var(--p-tx)!important;margin:0!important;font:14px/1.4 system-ui!important;overflow-x:hidden!important}
/* body kaydırma kutusu olursa sitenin overscroll-behavior:none kuralı parmakla kaydırmayı kilitliyor; yalnız html kayar. */
html.ts-plain body{overflow:visible!important}
html.ts-plain #wrapper>nav.navbar-static-top,html.ts-plain .navbar-static-side,html.ts-plain .banner:not(:has(input,button,select,textarea)){display:none!important}
#ts-plain-head{padding:14px 78px 10px 14px;font:800 24px/1.2 system-ui;letter-spacing:-.2px;color:var(--p-hd)}
html.ts-plain.tk-ops #tk-ops{background:transparent!important;border-bottom:0!important;padding:14px 14px 10px!important}
html.ts-plain.tk-ops #tk-ops strong{font:800 24px/1.2 system-ui!important;color:var(--p-hd)!important}
html.ts-plain.tk-ops body form [data-tk-box]:not(fieldset){background:transparent!important;border:0!important;padding:0!important}
html.ts-plain form :is(#wrapper,#page-wrapper,.content-main,.content,.inner,#page,.section,.section_content,.sct,.sct_left,.sct_right,.RadAjaxPanel,.row-s,.column,.column2,.inputs,.forms_,.controls-items-panel,.nbPanel){float:none!important;width:auto!important;max-width:100%!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;box-sizing:border-box!important;border:0!important}
html.ts-plain form #page-wrapper{padding:0 12px 96px!important;background:none!important}
html.ts-plain form :is(div,section,fieldset,legend,table,tbody,thead,tr,td,th,p,ul,ol,li,h1,h2,h3,h4,h5,h6,center,label,span,b,strong,i,em,font,dl,dt,dd)${skip}{background-color:transparent!important;background-image:none!important;color:var(--p-tx)!important;-webkit-text-fill-color:currentColor!important;border-color:var(--p-bd)!important;text-shadow:none!important;box-shadow:none!important}
html.ts-plain form :is(label,legend,.lbl)${skip}{color:var(--p-mut)!important;font:650 13px/1.35 system-ui!important}
html.ts-plain form a:not([data-tk-record] *){color:var(--p-ln)!important}
html.ts-plain form fieldset{width:auto!important;max-width:100%!important;min-width:0!important;margin:0 0 10px!important;padding:12px!important;box-sizing:border-box!important;background-color:var(--p-card)!important;border:1px solid var(--p-bd)!important;border-radius:14px!important}
html.ts-plain form #pnlSearch:has(input,select,textarea):not(:has(fieldset)){margin:0 0 10px!important;padding:12px!important;background-color:var(--p-card)!important;border:1px solid var(--p-bd)!important;border-radius:14px!important;box-sizing:border-box!important;height:auto!important}
html.ts-plain form .controls-panel{float:none!important;width:auto!important;height:auto!important;margin:0 0 8px!important;padding:0!important}
html.ts-plain form :is(fieldset,.RadGrid,.table-responsive,table[id^=grd]){border-radius:18px!important}
html.ts-plain form fieldset fieldset{padding:0!important;border:0!important;margin:0!important}
html.ts-plain form :is(input:not([type=hidden],[type=submit],[type=button],[type=image],[type=checkbox],[type=radio],[type=file],[type=reset],.rcbInput),select,textarea):not([data-tk-record] *,.rgPager *,.RadCalendar *,.k-dialog *){width:100%!important;max-width:100%!important;min-height:44px!important;margin:4px 0 10px!important;padding:8px 10px!important;box-sizing:border-box!important;border:1px solid var(--p-bd)!important;border-radius:10px!important;background:var(--p-in)!important;color:var(--p-tx)!important;-webkit-text-fill-color:var(--p-tx)!important;font:600 16px/1.3 system-ui!important}
html.ts-plain form :is(input,textarea):is(:disabled,[readonly]):not([type=submit],[type=button],.rcbInput){opacity:1!important;background:var(--p-card)!important;border-style:dashed!important}
html.ts-plain form input[type=file]{max-width:100%!important;min-height:44px!important;padding:8px 0!important;color:var(--p-tx)!important;font:600 14px system-ui!important}
html.ts-plain form :is(input[type=checkbox],input[type=radio]):not([data-tk-record] *){width:22px!important;height:22px!important;min-height:0!important;margin:4px 8px 4px 0!important;accent-color:#98e4c5;vertical-align:middle!important}
html.ts-plain form :is(input[type=submit],input[type=button],input[type=reset],button,.btn):not(.rgPager *,.rcbArrowCell *,.RadCalendar *,[data-tk-record] *,.close,.riButton){height:auto!important;min-height:44px!important;padding:9px 14px!important;border:0!important;border-radius:10px!important;background:var(--c-ma)!important;color:var(--c-mat)!important;-webkit-text-fill-color:currentColor!important;font:700 14px/1.25 system-ui!important;text-shadow:none!important;box-shadow:none!important;white-space:normal!important;cursor:pointer}
html.ts-plain form :is(input[type=submit],input[type=button]):is([value*=kaydet i],[value*=onayla i],[value*="gönder" i],[value*=bitir i],[value*="başlat" i],[value*="değiştir" i],[value*="güncelle" i],[value*=tamamla i],[value^=ekle i]){background:var(--c-m)!important;color:var(--c-md)!important;-webkit-text-fill-color:currentColor!important}
html.ts-plain form :is(input[type=submit],input[type=button]):is([value^=sil i],[value*=" sil" i],[value*="reddet" i],[value*="iptal" i],[value*="İptal"]){background:var(--c-ki)!important;color:var(--c-kit)!important;-webkit-text-fill-color:currentColor!important}
html.ts-plain form :is(input,button):disabled{opacity:.6!important;cursor:default}
html.ts-plain form :is(.RadComboBox,.RadInput,.RadPicker,.RadListBox):not([data-tk-record] *,.rgPager *){width:100%!important;max-width:100%!important;box-sizing:border-box!important}
html.ts-plain form .RadComboBox:not([data-tk-record] *,.rgPager *){margin:4px 0 10px!important;background:var(--p-in)!important;border:1px solid var(--p-bd)!important;border-radius:10px!important;overflow:hidden}
html.ts-plain form .RadComboBox .rcbTable{width:100%!important}
html.ts-plain form .RadComboBox :is(.rcbInputCell,.rcbArrowCell){background-color:var(--p-in)!important;border:0!important;height:42px!important}
html.ts-plain form .RadComboBox .rcbArrowCell{width:40px!important;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='9' fill='none' stroke='%2398c9b4' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1.5 1.5 7 7l5.5-5.5'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:center!important}
html.ts-plain form .RadComboBox .rcbArrowCell a{display:block!important;width:40px!important;height:42px!important;background:none!important}
html.ts-plain form .RadComboBox .rcbInput{height:40px!important;padding:0 10px!important;background:transparent!important;color:var(--p-tx)!important;-webkit-text-fill-color:var(--p-tx)!important;font:600 15px system-ui!important}
html.ts-plain :is(.RadComboBoxDropDown,.rcbScroll,.rcbList,.rcbHeader,.rcbFooter){background:var(--p-card)!important;color:var(--p-tx)!important;border-color:var(--p-bd)!important}
html.ts-plain .RadComboBoxDropDown li{padding:11px 12px!important;font:600 15px/1.35 system-ui!important;border-bottom:1px solid var(--p-bd)!important}
html.ts-plain :is(.rcbHovered,.rcbSelected,.rlbSelected,.rlbSelected *){background:var(--c-m)!important;color:var(--c-md)!important;-webkit-text-fill-color:currentColor!important}
html.ts-plain form .RadPicker{overflow:hidden!important}
html.ts-plain form .RadPicker input[class*=rdfd_]{width:1px!important;height:1px!important;min-height:0!important;margin:0 0 -1px -1px!important;padding:0!important;border:0!important}
html.ts-plain form .RadPicker :is(.rcTable,.rcInputCell){width:100%!important;padding:0!important;box-sizing:border-box!important}
html.ts-plain form .RadPicker td:not(.rcInputCell){width:44px!important;text-align:center!important;vertical-align:middle!important}
html.ts-plain form .RadPicker .rcTable{table-layout:fixed!important}
html.ts-plain form .RadListBox .rlbGroup{position:static!important;height:auto!important;max-height:min(46vh,360px)!important;overflow:auto!important;background:var(--p-in)!important;border:1px solid var(--p-bd)!important;border-radius:12px!important}
html.ts-plain form .RadListBox{height:auto!important}
html.ts-plain form .rlbItem{display:flex!important;align-items:center!important;gap:10px!important;min-height:44px!important;padding:4px 10px!important;border-bottom:1px solid var(--p-bd)!important;box-sizing:border-box!important}
html.ts-plain form .rlbImage{background:#fff!important;border-radius:6px!important;padding:3px!important;width:72px!important;height:28px!important;object-fit:contain!important;margin:0!important}
html.ts-plain form .rlbText{font:650 14px system-ui!important;padding:0!important}
html.ts-plain form :is(.RadGrid,.table-responsive):not(:has([data-tk-record])){width:100%!important;max-width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch;background:var(--p-card)!important;border:1px solid var(--p-bd)!important;border-radius:14px!important;box-sizing:border-box!important}
html.ts-plain form :is(.rgMasterTable,.table):not(:has([data-tk-record])) :is(td,th){padding:10px 8px!important;border:0!important;border-bottom:1px solid var(--p-bd)!important;font:500 13px/1.35 system-ui!important;white-space:normal!important;height:auto!important}
html.ts-plain form :is(.rgMasterTable,.table):not(:has([data-tk-record])) :is(th,.rgHeader){background-color:var(--p-in)!important;color:var(--p-mut)!important;font-weight:700!important}
html.ts-plain form :is(.rgHeader a,th a){color:var(--p-mut)!important}
html.ts-plain form :is(div,td,th,span,label,p,a,li,h1,h2,h3,h4){font-family:system-ui!important}
html.ts-plain form table[id^=grd]{width:100%!important;background-color:var(--p-card)!important;border-radius:14px!important;overflow:hidden}
html.ts-plain form table[id^=grd] :is(td,th){padding:11px 10px!important;border-bottom:1px solid var(--p-bd)!important;font-size:14px!important;text-align:left!important;vertical-align:top!important}
html.ts-plain form table[id^=grd] th{color:var(--p-mut)!important;font-weight:700!important;font-size:12px!important}
html.ts-plain form .rgNoRecords div{padding:14px!important}
html.ts-plain form :is(.RadGrid,.rgDataDiv):not(:has([data-tk-record])){height:auto!important;min-height:0!important;max-height:none!important}
html.ts-plain form .RadGrid:not(:has(tr)){display:none!important}
html.ts-plain form .RadToolBar :is(.rtbOuter,.rtbMiddle){border:0!important;padding:0!important}
html.ts-plain form .RadToolBar .rtbInner{padding:0!important}
html.ts-plain form .RadToolBar .rtbUL{display:flex!important;flex-wrap:wrap!important;gap:8px!important;height:auto!important;padding:0 0 10px!important}
html.ts-plain form .RadToolBar .rtbItem{float:none!important;width:auto!important;height:auto!important}
html.ts-plain form .RadToolBar .rtbWrap{display:flex!important;width:auto!important;white-space:nowrap!important;align-items:center!important;min-height:44px!important;height:auto!important;padding:0 12px!important;box-sizing:border-box!important;border:1px solid var(--p-bd)!important;border-radius:10px!important;background:var(--p-card)!important;color:var(--p-tx)!important;font:700 13px system-ui!important}
html.ts-plain form .RadToolBar :is(.rtbOut,.rtbMid,.rtbIn,.rtbText){background:none!important;padding:0!important;height:auto!important;line-height:1.3!important;font:700 13px system-ui!important}
html.ts-plain form .RadToolBar .rtbIcon{position:static!important;margin:0 6px 0 0!important;vertical-align:middle!important}
html.ts-plain :is(.modal-content,.rwTable,.rwContent){background:var(--p-card)!important;color:var(--p-tx)!important}
html.ts-plain :is(.has-error,.error,.validator,[id*=Validator]):not(:empty){color:#ff9e94!important}
html.ts-plain[data-ts-theme=light] :is(.has-error,.error,.validator,[id*=Validator]):not(:empty){color:#b3261e!important}
}
@media print{#ts-plain-head{display:none!important}}`;
  document.head.append(st);document.documentElement.classList.add('ts-plain');
  tsStripInline();
}
function tsPlain(){
  const title=plainPages[file];
  if(!title||!tsModeOn()||document.getElementById('ts-plain-head'))return !!title;
  tsPlainStyle();
  const head=document.createElement('section');head.id='ts-plain-head';head.textContent=title;
  document.body.prepend(head);
  mountNav(()=>{
    const sw=document.getElementById('tk-mode-fallback');if(sw)return sw.click();
    try{sessionStorage.setItem('tdk_tab_mode_557','off');}catch{}location.replace(location.href);
  },false);
  return true;
}
// Stok seri sorgulama (kullanıcı isteği, 2026-12-27: "barkod okuyucu ekle, sayfayı da yenile, şaşırt beni"). Ortada cihazın arkasındaki gibi bir etiket durur:
// numara yazılınca ya da okutulunca gerçek barkodu (Code 128) çizilir, altında cihazın hangi depoda olduğu yazar. Sitenin kendi kutuları yerinde ama görünmez;
// "Bul" onları doldurup sitenin Listele düğmesine bir kez basar, yinelemez. Yalnız sorgudur, stokta bir şey değiştirmez.
const TS_K128='212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,114131,311141,411131,211412,211214,211232'.split(',');
function tsBarkodCiz(t){
  const v=[104];for(const c of String(t)){const k=c.charCodeAt(0)-32;if(k>=0&&k<96)v.push(k);}
  v.push(v.reduce((a,x,i)=>a+x*(i||1),0)%103);
  let x=0,d='';[...v.map(n=>TS_K128[n]),'2331112'].join('').split('').forEach((n,i,h)=>{n=+n;const s=i>=h.length-7?(i-h.length+7)%2:i%2;if(!s)d+='M'+x+' 0h'+n+'v1h-'+n+'z';x+=n;});
  return '<svg viewBox="0 0 '+x+' 1" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true"><path d="'+d+'"/></svg>';
}
// SAP'taki yazılışı: 713108114 ve 713-108-114 → 713*108*114; Ingenico'nun 24 haneli barkodunun son 16 hanesi.
const tsSeriSap=t=>{t=String(t).trim();return /^\d{24}$/.test(t)?t.slice(-16):t.replace(/^(\d{3})[-*]?(\d{3})[-*]?(\d{3})$/,'$1*$2*$3');};
const TS_SS_CSS=`@media screen{
html.tk-ops.ts-ss:not([data-ts-ss-tablo]) form{position:absolute!important;top:0!important;left:0!important;width:100%!important;height:1px!important;min-height:0!important;overflow:hidden!important;visibility:hidden!important;padding:0!important}
html.tk-ops.ts-ss form :is(.modal,.RadWindow,[role=dialog]){visibility:visible}
html.ts-ss #tk-ops output{display:none!important}html:not(.tk-ops) #ts-ss{display:none}
#ts-ss{box-sizing:border-box;max-width:520px;margin:0 auto;padding:10px 14px 104px;color:var(--c-t,#eaf5f1);font:16px/1.4 system-ui;text-align:left}
#ts-ss *{box-sizing:border-box;letter-spacing:normal;text-shadow:none}#ts-ss [hidden]{display:none!important}#ts-ss :is(p,h2,h3,dl,dd,dt){margin:0;padding:0;border:0;background:none;color:inherit}
#ts-ss button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}#ts-ss button:active{opacity:.7}#ts-ss button:focus-visible{outline:3px solid var(--c-m);outline-offset:2px}
#ts-ss svg{display:block}#ts-ss .ic{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#ts-ss em{font-style:normal;color:#e08600}#ts-ss :is(.so,.gc) em{color:#ffb454}html[data-ts-theme=light] #ts-ss :is(.so,.gc) em{color:#b35c00}
#ts-ss .et{position:relative;padding:18px 18px 12px;border-radius:16px;background:#fbfcf9;color:#14201c;box-shadow:0 12px 30px #0005;cursor:text}html[data-ts-theme=light] #ts-ss .et{box-shadow:0 0 0 1px var(--c-c),0 10px 24px #17332b1f}
#ts-ss .cz{position:relative;height:92px}#ts-ss .cz svg{width:100%;height:100%;fill:#14201c}#ts-ss .et[data-bos] .cz svg{fill:#dfe6e1}
#ts-ss .cz::after{content:"";display:none;position:absolute;left:-8px;right:-8px;top:0;height:3px;border-radius:2px;background:#ff2d20;box-shadow:0 0 14px 4px #ff2d2070}#ts-ss .et[data-is] .cz::after{display:block}
#ts-ss .sn{display:flex;align-items:center;gap:9px;margin-top:9px;min-height:46px}#ts-ss .sn>b{flex:none;font:700 15px/1.2 system-ui;color:#5b6962;padding-top:5px}
#ts-ss .al{position:relative;flex:1;min-width:0;display:grid}
#ts-ss .al :is(pre,textarea){all:unset;grid-area:1/1;box-sizing:border-box;width:100%;min-height:1.2em;font:700 27px/1.2 system-ui;font-variant-numeric:tabular-nums;font-kerning:none;letter-spacing:.2px;white-space:pre-wrap;overflow-wrap:anywhere;overflow:hidden;text-align:left;text-transform:none}
#ts-ss .al textarea{color:transparent;-webkit-text-fill-color:transparent;caret-color:#14201c;-webkit-user-select:text;user-select:text}#ts-ss .al textarea::placeholder{color:#75837c;-webkit-text-fill-color:#75837c;font-weight:600;font-size:21px;opacity:1}#ts-ss .al pre{pointer-events:none;color:#14201c}
#ts-ss .al[data-u="1"] :is(pre,textarea){font-size:21px}#ts-ss .al[data-u="2"] :is(pre,textarea){font-size:16px}
#ts-ss .et:focus-within{outline:3px solid var(--c-m);outline-offset:3px}
#ts-ss .x{flex:none;display:grid;place-items:center;width:44px;height:44px;margin-right:-10px;border-radius:50%;color:#5b6962}
#ts-ss .ki{display:flex;flex-wrap:wrap;align-items:center;gap:6px 9px;padding:9px 0 5px;border-top:1.5px dashed #cfd8d2;font-weight:700}#ts-ss .ki small{font-size:15px;font-weight:600;color:#4f5e57}
#ts-ss .bk{font:700 14px/20px system-ui;padding:3px 11px;border-radius:13px;color:#fff;background:var(--b,#4b565b)}
#ts-ss .du{display:flex;gap:10px;margin-top:14px}#ts-ss .du button{display:flex;align-items:center;justify-content:center;gap:11px;flex:1;min-height:60px;border-radius:20px;font:750 18px/1.2 system-ui;background:var(--c-m);color:var(--c-md)}
#ts-ss .du[data-dolu] .ok{flex:none;width:66px;background:var(--c-k);color:var(--c-m);border:1px solid var(--c-c)}#ts-ss .du[data-dolu] .ok span{display:none}#ts-ss .du button:disabled{background:var(--c-k);color:var(--c-s);border:1px solid var(--c-c);cursor:default}
#ts-ss .ay{margin-top:12px;border:1px solid var(--c-c);border-radius:20px;background:var(--c-k);overflow:hidden}#ts-ss .ay>*+*{border-top:1px solid var(--c-c)}
#ts-ss .sw{display:flex;align-items:center;gap:12px;width:100%;min-height:54px;padding:8px 16px;font:600 16px/1.3 system-ui}#ts-ss .sw>span{flex:1;min-width:0}
#ts-ss .sw i{flex:none;position:relative;width:50px;height:30px;border-radius:15px;background:var(--c-c);transition:background .16s}#ts-ss .sw i::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0005;transition:transform .16s}#ts-ss .sw[aria-checked=true] i{background:var(--c-m)}#ts-ss .sw[aria-checked=true] i::after{transform:translateX(20px)}
#ts-ss .sw[aria-expanded] .ic{width:22px;height:22px;color:var(--c-s);transition:transform .16s}#ts-ss .sw[aria-expanded=true] .ic{transform:rotate(180deg)}
#ts-ss .kd{padding:0 16px 14px;border-top:0!important}#ts-ss .kd input{all:unset;box-sizing:border-box;width:100%;min-height:50px;padding:0 14px;border:1px solid var(--c-c);border-radius:14px;background:var(--c-in);color:var(--c-t);-webkit-text-fill-color:currentColor;font:600 17px system-ui;text-align:left}#ts-ss .kd input::placeholder{color:var(--c-s);opacity:1}#ts-ss .kd input:focus{border-color:var(--c-m)}
#ts-ss .so{margin-top:16px}#ts-ss .so>.kt{padding:18px;border:1px solid var(--c-c);border-radius:22px;background:var(--c-k)}#ts-ss .so>.kt+.kt{margin-top:10px}
#ts-ss .so>.bir{border:2px solid var(--c-m);background:color-mix(in srgb,var(--c-m) 13%,transparent)}html[data-ts-theme=light] #ts-ss .so>.bir{background:#f6fcf9}
#ts-ss{display:flex;flex-direction:column}#ts-ss[data-ust] .ay{order:1}#ts-ss[data-ust] .gc{order:2}
#ts-ss .ne{font-size:15px;font-weight:600;color:var(--c-s)}#ts-ss h2{margin-top:3px;font:800 27px/1.18 system-ui;letter-spacing:-.3px;overflow-wrap:anywhere}
#ts-ss .ch{display:flex;flex-wrap:wrap;align-items:center;gap:7px 9px;margin-top:12px;font-weight:700}
#ts-ss .dr{font:700 14px/20px system-ui;padding:3px 11px;border-radius:13px;background:var(--c-k2);color:var(--c-t)}#ts-ss .dr[data-d=saglam]{background:var(--c-ye);color:var(--c-yet)}#ts-ss .dr[data-d=supheli]{background:var(--c-tu);color:var(--c-tut)}#ts-ss .dr[data-d=arizali]{background:var(--c-ki);color:var(--c-kit)}
#ts-ss dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 14px;margin-top:14px;padding-top:13px;border-top:1px solid var(--c-c);font-size:15px}#ts-ss dt{font:500 15px/1.4 system-ui;color:var(--c-s)}#ts-ss dd{font:600 15px/1.4 system-ui;text-align:right;overflow-wrap:anywhere}
#ts-ss h3{display:flex;align-items:baseline;gap:10px;margin:18px 4px 7px;font:750 18px/1.25 system-ui}#ts-ss h3 b{margin-left:auto;font:750 18px/1 system-ui;font-variant-numeric:tabular-nums;color:var(--c-m)}#ts-ss h3 button{margin-left:auto;padding:8px 4px;font:600 15px/1 system-ui;color:var(--c-s)}
#ts-ss .li{border:1px solid var(--c-c);border-radius:20px;background:var(--c-k);overflow:hidden}#ts-ss .li>*{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:3px 12px;width:100%;min-height:58px;padding:9px 16px}#ts-ss .li>*+*{border-top:1px solid var(--c-c)}
#ts-ss .li strong{font:700 18px/1.25 system-ui;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}#ts-ss .li p{grid-column:1;font-size:15px;color:var(--c-s);overflow-wrap:anywhere}#ts-ss .li strong[data-u]{font-size:16px}#ts-ss .li .sg{grid-column:2;grid-row:1/3;display:flex;flex-direction:column;align-items:flex-end;gap:5px;text-align:right;font-size:15px;font-weight:600;max-width:150px}#ts-ss .li .sg>span{white-space:nowrap}#ts-ss .li .sg small{display:block;font-size:14px;font-weight:500;color:var(--c-s)}
#ts-ss .bt{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;margin-top:14px;padding:0 14px;border-radius:18px;background:var(--c-m);color:var(--c-md);font:750 16px/1.25 system-ui;text-align:center}#ts-ss .bt[data-s]{background:none;border:1px solid var(--c-c);color:var(--c-s);font-weight:650}
}
@media print{#ts-ss{display:none}}
@media screen and (prefers-reduced-motion:no-preference){#ts-ss .et[data-is] .cz::after{animation:ts-ss-l 1.1s ease-in-out infinite alternate}#ts-ss .et[data-yeni] .cz svg{animation:ts-ss-c .34s ease-out}#ts-ss .so[data-yeni]>.kt{animation:ts-ss-k .24s ease-out}}
@keyframes ts-ss-l{to{transform:translateY(89px)}}@keyframes ts-ss-c{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}@keyframes ts-ss-k{from{opacity:0;transform:translateY(-10px)}}`;
// Seri sorgulama sayfasının kendi alanları yazılarından bulunur. Seri kutusu ya da Listele bulunamazsa null döner.
function tsSeriAlan(form){
  if(!form)return null;
  const a={};let bek='';
  const w=form.ownerDocument.createTreeWalker(form,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
  while(w.nextNode()){
    const n=w.currentNode;
    if(n.nodeType===3){const t=norm(n.data);if(/^(malzemekodu|malzeme|malzemeno)$/.test(t))bek='kod';else if(/^(serino|serinumarasi|serinolar)$/.test(t))bek='seri';continue;}
    if(n.closest('.RadGrid,[data-tk-grid],.navbar,.modal,.RadComboBox,script,style'))continue;
    if(n.matches('input[type=checkbox]')){
      let y=n.labels?.[0]?.textContent||'';for(let k=n.nextSibling;!y.trim()&&k;k=k.nextSibling)y=k.textContent;y=norm(y||n.parentElement?.textContent);
      if(y.startsWith('tumdepolar'))a.tum=n;else if(y.startsWith('sadeceserino'))a.sadece=n;
    }else if(n.matches('textarea,input[type=text],input[type=search],input[type=tel],input:not([type])')){
      if(!n.id.endsWith('_ClientState')){const b=bek||(/seri/i.test(n.id+n.name)?'seri':/malzeme|matnr/i.test(n.id+n.name)?'kod':'');if(b&&!a[b])a[b]=n;}bek='';
    }else if(!a.listele&&n.matches('input[type=submit],input[type=button],button,a,.rtbWrap')&&norm(n.value||n.textContent||n.title)==='listele')a.listele=n;
  }
  return a.seri&&a.listele?a:null;
}
const tsSeriDoldur=(k,v,w)=>{if(!k)return;if(k.matches('input'))v=v.split('\n')[0];if(k.value===v)return;const r=w.$find?.(k.id);if(r?.set_value)r.set_value(v);else k.value=v;for(const n of ['input','change'])k.dispatchEvent(new w.Event(n,{bubbles:true}));};
function tsSeriSor(header,yenile){
  const GEC='ts-seri-son',DUR='ts-seri-sorgu',root=document.documentElement,form=document.querySelector('form');
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),oku=(d,k,b)=>{try{return JSON.parse(d.getItem(k))||b;}catch{return b;}},yazK=(d,k,v)=>{try{d.setItem(k,JSON.stringify(v));}catch{}};
  const son3=s=>{s=String(s);return s.length>3?esc(s.slice(0,-3))+'<em>'+esc(s.slice(-3))+'</em>':esc(s);};
  // Seri kutusu ya da Listele bulunamazsa sayfa olduğu gibi kalır.
  const alan=()=>tsSeriAlan(form);
  const ilk=alan();if(!ilk)return null;
  const doldur=(k,v)=>tsSeriDoldur(k,v,window);
  // Sorgu sayfayı baştan açabilir; yazılan ve aranan bilgi o açılışa taşınır. Sayfaya yeniden girilince boş başlar.
  let ayni=false;try{ayni=new URL(document.referrer).pathname===location.pathname||performance.getEntriesByType('navigation')[0]?.type==='reload';}catch{}
  const st=ayni?oku(sessionStorage,DUR,{}):{};
  st.no??=ilk.seri.value.trim();st.kod??=ilk.kod?.value.trim()||'';
  const sakla=()=>yazK(sessionStorage,DUR,st);
  let bekle=false,sure=0,gidiyor=false,eski=null,cizili=null,hata='',onceki='';
  addEventListener('beforeunload',()=>{gidiyor=true;});
  const IC={ok:'<svg class="ic" viewBox="0 0 24 24"><path d="M3 8V5a1 1 0 0 1 1-1h3M17 4h3a1 1 0 0 1 1 1v3M21 16v3a1 1 0 0 1-1 1h-3M7 20H4a1 1 0 0 1-1-1v-3M7 8.500v7M10.500 8.500v7M13.500 8.500v7M17 8.500v7"/></svg>',x:'<svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',v:'<svg class="ic" viewBox="0 0 24 24"><path d="m5 9 7 7 7-7"/></svg>'};
  const css=document.createElement('style');css.textContent=TS_SS_CSS;document.head.append(css);
  const el=document.createElement('section');el.id='ts-ss';
  el.innerHTML='<div class="et"><div class="cz"></div><div class="sn"><b>S/N</b><div class="al"><pre aria-hidden="true"></pre><textarea id="ts-ss-no" rows="1" aria-label="Seri numarası" placeholder="Numarayı yaz" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="search"></textarea></div><button type="button" class="x" aria-label="Numarayı sil">'+IC.x+'</button></div><div class="ki" hidden></div></div>'+
    '<div class="du"><button type="button" class="ok" aria-label="Barkod okut">'+IC.ok+'<span>Barkod okut</span></button><button type="button" class="bu">Bul</button></div>'+
    '<div class="ay"><button type="button" class="sw" role="switch" data-k="tum"><span>Tüm depolarda ara</span><i></i></button><button type="button" class="sw" data-k="ac" aria-expanded="false"><span>Malzeme koduyla ara</span>'+IC.v+'</button><div class="kd" hidden><input id="ts-ss-kod" type="text" aria-label="Malzeme kodu" placeholder="Malzeme kodu" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="search"></div><button type="button" class="sw" role="switch" data-k="sadece" hidden><span>Sadece seri no ile listele</span><i></i></button></div>'+
    '<div class="so" aria-live="polite"></div><div class="gc"></div>';
  const $=s=>el.querySelector(s),kutu=$('textarea'),kod=$('.kd input'),et=$('.et'),so=$('.so'),gc=$('.gc');
  let acik=!!st.kod;
  kutu.value=st.no;kod.value=st.kod;
  // Etiket: barkod, numara ve elindeki stokta varsa ne olduğu.
  function etiket(yeni){
    const v=kutu.value,sonuncu=v.split('\n').map(x=>x.trim()).filter(Boolean).pop()||'',b=tsSeriSap(sonuncu);
    $('.al pre').innerHTML=v?v.split('\n').map(son3).join('\n')+(v.endsWith('\n')?' ':''):'';
    const u=sonuncu.length>17?'2':sonuncu.length>12?'1':'';if(u)$('.al').dataset.u=u;else delete $('.al').dataset.u;
    if(onceki!==(b||'-')){onceki=b||'-';$('.cz').innerHTML=tsBarkodCiz(b||'TEKNOSER');et.toggleAttribute('data-bos',!b);et.removeAttribute('data-yeni');if(yeni){void et.offsetWidth;et.setAttribute('data-yeni','');}}
    const n=b&&window.tsStokNe?.(b),ki=$('.ki');ki.hidden=!n;
    if(n)ki.innerHTML='<span>'+esc(n.model)+'</span>'+(n.banka?'<span class="bk" style="--b:'+esc(n.renk)+'">'+esc(n.banka)+'</span>':'')+'<small>Stokunda'+({saglam:', sağlam',supheli:', şüpheli',arizali:', arızalı'}[n.durum]||'')+'</small>';
    $('.x').hidden=!v;
  }
  function dugme(){
    const a=alan(),dolu=!!(kutu.value.trim()||acik&&kod.value.trim()),kam=!!window.tsKamera?.barkod;
    et.toggleAttribute('data-is',bekle);
    $('.du').toggleAttribute('data-dolu',dolu);$('.ok').hidden=!kam;$('.bu').hidden=kam&&!dolu;$('.bu').disabled=bekle||!dolu;$('.ok').disabled=bekle;put($('.bu'),bekle?'Aranıyor…':'Bul');
    for(const k of ['tum','sadece']){const s=el.querySelector('[data-k='+k+']');s.hidden=!a?.[k]||k==='sadece'&&!acik;s.setAttribute('aria-checked',String(!!a?.[k]?.checked));}
    const ac=el.querySelector('[data-k=ac]');ac.hidden=!a?.kod;ac.setAttribute('aria-expanded',String(acik));$('.kd').hidden=!acik||!a?.kod;
    $('.ay').hidden=!a||!(a.tum||a.kod||a.sadece);
  }
  const put=(e,t)=>{if(e.textContent!==t)e.textContent=t;};
  // Sonuç tablosu: 05'in ortak işleyicisi satırları ve sütun adlarını işaretler (data-tk-record, data-tk-col).
  const govde=()=>form.querySelector('tr[data-tk-record]')?.parentNode||form.querySelector('.rgNoRecords,[data-tk-empty]');
  function satirlar(){
    return [...form.querySelectorAll('tr[data-tk-record]')].map(tr=>{
      const r={seri:'',kod:'',ad:'',depo:[],durum:'',adet:'',ek:[],dg:[]};
      for(const c of tr.cells){
        const ad=c.dataset.tkCol||'',k=norm(ad),v=c.textContent.replace(/\s+/g,' ').trim(),d=[...c.querySelectorAll('a,button,input:is([type=button],[type=submit],[type=image])')];
        if(d.length){for(const n of d)r.dg.push({n,ad:(n.value||n.textContent||n.title||n.alt||ad||'Aç').trim()||'Aç'});if(!v||d.some(n=>n.textContent.trim()===v))continue;}
        if(!v)continue;
        const s=/^(saglam|supheli|arizali)/.exec(k)?.[1];
        if(s){if(parseFloat(v.replace(/\./g,'').replace(',','.'))>0||/^(x|evet|✓)$/i.test(v)){r.durum=s;if(!/^0*1(?:[.,]0+)?$/.test(v)&&/^\d/.test(v))r.adet=v;}continue;}
        if(/^seri(no|numara)/.test(k)&&!r.seri)r.seri=v;
        else if(/^(malzemekodu|malzeme|malzemeno|parcakodu)$/.test(k)&&!r.kod)r.kod=v;
        else if(/^(malzemeadi|malzemeaciklamasi|malzemetanimi|cihazadi|model)$/.test(k)&&!r.ad)r.ad=v;
        else if(/^(depo|teknisyendepo|bulundugudepo)|^(teknisyen|depoyeri)$/.test(k)&&!/tarih/.test(k)){if(!r.depo.some(x=>x.includes(v)))r.depo=[...r.depo.filter(x=>!v.includes(x)),v];}
        else if(/^(adet|miktar|stok|stokadedi)$/.test(k)){if(!/^0*1(?:[.,]0+)?$/.test(v))r.adet=v;}
        else if(/^(stokturu|tur|durum|stokdurumu)$/.test(k)&&/saglam|supheli|arizali/.test(norm(v)))r.durum=/saglam|supheli|arizali/.exec(norm(v))[0];
        else r.ek.push([ad,v]);
      }
      const t=window.tsTanit?.(r.kod)||{};r.model=t.model||r.ad||r.kod;r.banka=t.banka||'';r.renk=t.renk||'';r.depo=r.depo.sort((a,b)=>/^\d/.test(b)-/^\d/.test(a)).join(' ');
      return r;
    }).filter(r=>r.seri||r.kod||r.ad||r.depo);
  }
  const TUR={saglam:'Sağlam',supheli:'Şüpheli',arizali:'Arızalı'};
  const cip=r=>(r.durum?'<span class="dr" data-d="'+r.durum+'">'+TUR[r.durum]+'</span>':'')+(r.banka?'<span class="bk" style="--b:'+esc(r.renk)+'">'+esc(r.banka)+'</span>':'');
  function tekKart(r){
    const ek=[...(r.kod&&r.kod!==r.model?[['Malzeme kodu',r.kod]]:[]),...(r.ad&&r.ad!==r.model?[['Malzeme adı',r.ad]]:[]),...(r.adet?[['Adet',r.adet]]:[]),...r.ek];
    return '<div class="kt bir">'+(r.depo?'<p class="ne">Bulunduğu yer</p><h2>'+esc(r.depo)+'</h2>':'<p class="ne">Bulundu</p><h2>'+esc(r.model||r.seri)+'</h2>')+'<div class="ch">'+(r.depo?'<span>'+esc(r.model)+'</span>':'')+cip(r)+'</div>'+
      (ek.length||r.seri&&r.seri!==st.ara?.no?'<dl>'+(r.seri&&r.seri!==st.ara?.no?'<dt>Seri no</dt><dd>'+son3(r.seri)+'</dd>':'')+ek.map(([a,v])=>'<dt>'+esc(a)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>':'')+
      r.dg.map((d,i)=>'<button type="button" class="bt" data-s data-dg="'+i+'">'+esc(d.ad)+'</button>').join('')+'</div>';
  }
  let liste=[];
  function cokKart(L){
    const m=new Map();for(const r of L.slice(0,200)){const k=r.depo||'Depo yazmıyor';m.set(k,[...(m.get(k)||[]),r]);}
    return [...m].sort((a,b)=>b[1].length-a[1].length).map(([d,R])=>'<h3>'+esc(d)+' <b>'+R.length+'</b></h3><div class="li">'+R.map(r=>'<div><strong'+(r.seri.length>12?' data-u':'')+'>'+(r.seri?son3(r.seri):esc(r.model))+'</strong><p>'+esc(r.seri?r.model:r.kod===r.model?'':r.kod)+(r.adet?(r.seri||r.kod!==r.model?' · ':'')+esc(r.adet)+' adet':'')+'</p><span class="sg">'+cip(r)+'</span></div>').join('')+'</div>').join('');
  }
  const tablo=on=>{root.toggleAttribute('data-ts-ss-tablo',on);};
  function mesaj(){
    return [...new Set([...form.querySelectorAll('.validator,[id*=Validator],[role=alert],.alert,.has-error,.error')].filter(n=>n.style.display!=='none'&&n.style.visibility!=='hidden'&&!n.closest('.modal,tr')).map(n=>n.textContent.replace(/\s+/g,' ').trim()).filter(t=>t&&t.length<240))].slice(0,2).join(' ');
  }
  function sonuc(){
    const a=st.ara;let h='',tab=false;liste=[];
    if(bekle)h='';
    else if(a&&a.no===kutuNo()&&a.kod===(acik?kod.value.trim():'')||!a&&govde()){
      liste=satirlar();const m=mesaj(),sayfa=form.querySelectorAll('.rgPager .rgNumPart a').length>1;
      if(liste.length)h=(liste.length===1?tekKart(liste[0]):cokKart(liste))+(liste.length>200||sayfa?'<button type="button" class="bt" data-s data-b="tablo">'+(sayfa?'Bu ilk sayfa, kalanı':'Kalanı')+' sitenin tablosunda</button>':'');
      else if(hata)h='<div class="kt"><p class="ne">'+esc(hata)+'</p></div>';
      else if(!form.querySelector('.rgNoRecords,[data-tk-empty]')&&[...form.querySelectorAll('table')].some(t=>t.rows.length>1&&t.rows[1].cells.length>2&&t.rows[1].textContent.trim()&&!t.querySelector('textarea,input,table')&&!t.closest('.RadComboBox,.RadCalendar'))){h='<div class="kt"><p class="ne">Bu tabloyu karta çeviremedim, sitenin kendi tablosu aşağıda.</p></div>';tab=true;}
      else if(a){const al=alan(),t=al?.tum&&!al.tum.checked;h='<div class="kt"><h2>Kayıt çıkmadı</h2><p class="ne" style="margin-top:6px">'+esc(m||(t?'Yalnız kendi depo listende arandı.':a.no?'Numarayı cihazın etiketiyle karşılaştır.':'Malzeme kodunu kontrol et.'))+'</p>'+(t?'<button type="button" class="bt" data-b="tum">Tüm depolarda ara</button>':'')+'</div>';}
      if(a&&!a.yazildi&&a.no&&!a.no.includes('\n')&&!hata&&!tab){a.yazildi=1;const r=liste.find(x=>x.seri===a.no)||liste[0];gecYaz({s:a.no,m:r?.model||'',d:r?.depo||'',v:!!r,t:Date.now()});sakla();}
    }
    if(tab!==root.hasAttribute('data-ts-ss-tablo')&&(tab||!elle))tablo(tab);
    // Tek sonuç etiketin hemen altındadır; uzun listede seçenekler üstte kalır.
    el.toggleAttribute('data-ust',!!h&&liste.length<2);
    if(cizili!==h){const yeni=h&&cizili!==null;cizili=h;so.innerHTML=h;so.toggleAttribute('data-yeni',!!yeni);}
  }
  let elle=false;
  const kutuNo=()=>kutu.value.split('\n').map(tsSeriSap).filter(Boolean).join('\n');
  // Son bakılanlar bu telefonda durur: en çok 10 numara, 7 gün.
  const gecOku=()=>oku(localStorage,GEC,[]).filter(x=>x&&x.s&&Date.now()-x.t<6048e5).slice(0,10),gecYaz=k=>{yazK(localStorage,GEC,[k,...gecOku().filter(x=>x.s!==k.s)].slice(0,10));};
  const once=t=>{const d=Math.round((Date.now()-t)/6e4);return d<1?'az önce':d<60?d+' dk önce':d<1440&&new Date(t).getDate()===new Date().getDate()?new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}):new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'long'});};
  let gecH=null;
  function gecmis(){
    const L=gecOku().filter(x=>x.s!==st.ara?.no||x.s!==kutuNo()).slice(0,cizili?3:6);
    const h=L.length&&!bekle?'<h3>Son baktıkların <button type="button" data-b="unut">Temizle</button></h3><div class="li">'+L.map(x=>'<button type="button" data-son="'+esc(x.s)+'"><strong'+(x.s.length>12?' data-u':'')+'>'+son3(x.s)+'</strong><p>'+esc(x.m)+'</p><span class="sg">'+esc(x.v?x.d||'Bulundu':'Kayıt çıkmadı')+'<small>'+once(x.t)+'</small></span></button>').join('')+'</div>':'';
    if(gecH!==h){gecH=h;gc.innerHTML=h;}
  }
  function ciz(){if(!el.isConnected)return;etiket();dugme();sonuc();gecmis();}
  function bitti(h=''){clearTimeout(sure);bekle=false;hata=h;eski=null;ciz();if(!h)devam();}
  function ara(){
    const a=alan();if(!a||bekle)return;
    const no=kutuNo(),kd=acik?kod.value.trim():'';if(!no&&!kd){kutu.focus();return;}
    if(kutu.value!==no)kutu.value=no;
    doldur(a.seri,no);doldur(a.kod,kd);
    Object.assign(st,{no,kod:kd,ara:{no,kod:kd},sonra:0});sakla();
    kutu.blur();kod.blur();tablo(false);elle=false;hata='';eski=govde();bekle=true;ciz();
    sure=setTimeout(()=>bitti('Site yanıt vermedi. Yeniden arayabilirsin.'),45000);
    a.listele.click();
  }
  // "Tüm depolar" kutusu sayfayı yenileyebilir. Yenilerse arama yeni sayfada, yenilemezse hemen, tek kez başlar.
  function tumAra(){
    const a=alan();if(!a?.tum||bekle)return;
    st.sonra=Date.now();sakla();a.tum.click();bekle=true;ciz();
    setTimeout(()=>{if(gidiyor||mesgul())return;bekle=false;devam();},400);
  }
  const mesgul=()=>{try{return !!window.Sys.WebForms.PageRequestManager.getInstance().get_isInAsyncPostBack();}catch{return false;}};
  function devam(){if(!st.sonra)return;const t=st.sonra;st.sonra=0;sakla();if(Date.now()-t<30000&&alan()?.tum?.checked)ara();else ciz();}
  kutu.addEventListener('input',()=>{st.no=kutu.value;hata='';sakla();ciz();});kod.addEventListener('input',()=>{st.kod=kod.value;hata='';sakla();ciz();});
  for(const k of [kutu,kod])k.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();ara();}
    // Klavyedeki okuyucu F8'i numaradan önce de yollayabilir; numara yerleşince bir kez aranır.
    else if(e.key==='F8'||e.keyCode===119){e.preventDefault();const t0=Date.now();let s='';const bak=()=>{const v=kutu.value.trim();if(v&&v===s)return ara();s=v;if(Date.now()-t0<2500)setTimeout(bak,120);};bak();}
  });
  et.addEventListener('click',e=>{if(!e.target.closest('button,textarea'))kutu.focus();});
  el.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.matches('.bu'))ara();
    else if(b.matches('.x')){kutu.value=st.no='';hata='';sakla();ciz();kutu.focus();}
    else if(b.matches('.ok')){const no=await window.tsKamera.barkod({ad:'Seri numarasını okut'});if(!no)return;kutu.value=st.no=tsSeriSap(no);sakla();etiket(true);ara();}
    else if(b.dataset.k==='ac'){acik=!acik;ciz();if(acik)kod.focus();}
    else if(b.dataset.k){const c=alan()?.[b.dataset.k];if(c&&!bekle){sakla();c.click();ciz();}}
    else if(b.dataset.son){kutu.value=st.no=b.dataset.son;acik=false;sakla();etiket(true);scrollTo(0,0);ara();}
    else if(b.dataset.b==='unut'){yazK(localStorage,GEC,[]);ciz();}
    else if(b.dataset.b==='tum')tumAra();
    else if(b.dataset.b==='tablo'){elle=true;tablo(true);b.remove();form.scrollIntoView();}
    else if(b.dataset.dg)liste[0]?.dg[+b.dataset.dg]?.n.click();
  });
  header.after(el);root.classList.add('ts-ss');
  setTimeout(()=>{ciz();if(!bekle)devam();},0);
  return {ciz(){if(bekle&&!st.sonra&&!mesgul()&&govde()&&govde()!==eski)bitti();else ciz();},basla(){bekle=true;ciz();},bitti(h){bitti(h?'Yanıt alınamadı. Yeniden arayabilirsin.':'');}};
}
function boot(){
  if(document.getElementById('tk-ops'))return;
  const links=Array.from(document.links);
  const stock=links.find(a=>norm(a.textContent)==='stoklistele');
  if(stock&&stock.origin===location.origin&&/\/Forms\/StockReport\w*\.aspx$/i.test(stock.pathname)){
    try{sessionStorage.setItem('tk-stock-url',stock.pathname+stock.search);}catch(_){}
  }
  const incoming=links.find(a=>norm(a.textContent).startsWith('gelenonaybekleyentransfer'));
  const fetchJob=links.find(a=>norm(a.textContent)==='posisemrigetirme');
  if(incoming&&incoming.origin===location.origin&&/\/Forms\/StockReport(?!SendList)\w+\.aspx$/i.test(incoming.pathname)){
    try{sessionStorage.setItem('tk-incoming-url',incoming.href);}catch(_){}
  }
  const serialForm=!!document.querySelector('form textarea')&&norm(document.querySelector("form")?.innerText).includes('sadeceserinoilelistele');
  if(tsPlain())return;
  if(!/\/SAPCONTENT\/(Forms|popup)\//i.test(location.pathname))return;
  const text=norm(document.body.innerText.slice(0,2400));
  const active=a=>a&&a.origin===location.origin&&a.pathname.toLowerCase()===location.pathname.toLowerCase()&&!a.getAttribute('href').startsWith('#');
  let title=pages[file];

if(!title&&(serialForm||serialRoute))title='Stok seri sorgulama';
  if(active(incoming)||text.includes('teknisyenegonderilenstoklistesi'))title='Gelen transferler';
  if(!title&&/^stockreport/.test(file)&&text.includes('teknisyeningonderdigistoklistesi'))title='Gönderilen transferler';
  const transfer=title==='Gelen transferler'||title==='Gönderilen transferler';
  const outgoing=file==='stockassign'||(file==='sapstockreportlist'&&[...new URLSearchParams(location.search)].some(([k,v])=>/^(pagetype|callbackfunc)$/i.test(k)&&/^(stoktransfer|stokturdegistir)$/i.test(v)));
  const scoped=!!title;
  if(!title&&(active(fetchJob)||(/incident|isemri/i.test(file)&&text.includes('cagrino')&&!/downloadandlist/.test(file)&&document.querySelector('input[value="ARA" i]'))))title=file==='sapincidentprintreport'?'Servis formu yazdır':'POS iş emri getirme';
  if(!title){
    const mount=()=>mountNav(()=>document.dispatchEvent(new Event('tk-stock-view')),true);
    if(document.getElementById('tdk-stock'))mount();
    else if(/^stockreport/.test(file))document.addEventListener('tk-stock-ready',mount,{once:true});
    return;
  }
  if(!scoped&&sessionStorage.getItem('tdk_tab_mode_557')==='off')return;
  if(!scoped)tsPlainStyle();
  if(file==='stockreporteirsaliye')setupDispatch();
  const root=document.documentElement;
  const header=document.createElement('section');
  header.id='tk-ops';
  header.innerHTML='<div><strong></strong></div>';
  header.querySelector('strong').textContent=title;
  const status=document.createElement('output');status.setAttribute('aria-live','polite');
  header.append(status);
  const material=file==='sapstockreportlist';
  const arrival=file==='stockreportcominglist'||title==='Gelen transferler';
  const sent=transfer&&!arrival,desk=material||transfer,dispatch=file==='stockreporteirsaliye',assign=['stockassign','stockturdegistir'].includes(file),cards=scoped&&!dispatch&&file!=="sapincidentreportterminalsearchpos"&&file!=="sapincidenttechinicanclose";
  if(cards)root.classList.add('ts-cards');
  let board,footer,autoStarted=false,listed=false,expanded=sent,details=false,stockState='',lastList;
if(sent)try{const key='ts-listed:'+file;listed=Date.now()-Number(sessionStorage.getItem(key))<15000&&performance.getEntriesByType('navigation')[0]?.type!=='reload';sessionStorage.removeItem(key);}catch{}
  const textOf=n=>norm(n.value||n.textContent||n.title||n.alt);
  const put=(e,t)=>{if(e.textContent!==t)e.textContent=t;};
  function setupBoard(){
    document.querySelectorAll('#ts-board').forEach(n=>n.remove());
    board=document.createElement('section');board.id='ts-board';
    board.innerHTML='<div class="ts-line"><button type="button" id="ts-filter">Sorgu filtreleri</button><button type="button" id="ts-list">Listele</button></div><div id="ts-flags"></div><div class="ts-line" id="ts-search"></div><div id="ts-states"></div><div class="ts-line"><strong aria-live="polite"></strong><button type="button" id="ts-more">Ayrıntılar</button></div><div id="ts-message"></div>';
board.querySelector('#ts-message').setAttribute('role','status');
if(sent)root.classList.add('ts-sent');
    header.append(board);
    footer=document.createElement('button');footer.type='button';footer.id='ts-next';document.body.append(footer);
    footer.textContent=material?'Nakle devam et':sent?'Red Et':'Kabul et';if(sent)footer.dataset.reject='';
    const q=id=>board.querySelector('#ts-'+id);
    if(arrival){
      root.classList.add('ts-incoming');
      acceptAll=document.createElement('button');acceptAll.type='button';acceptAll.id='ts-accept-all';
      acceptAll.onclick=()=>selectTransfers(true);
      q('message').before(acceptAll);
    }
    q('filter').onclick=()=>{expanded=!expanded;refreshBoard();};
    q('more').onclick=()=>{details=!details;refreshBoard();};
    if(material){
      transferFilter=document.createElement('input');transferFilter.type='search';
      transferFilter.placeholder='Seri, cihaz adı veya kod ara';transferFilter.setAttribute('aria-label',transferFilter.placeholder);
      transferFilter.oninput=refreshBoard;q('search').append(transferFilter);window.tsKamera?.kutu?.(transferFilter,{liste:true});
      for(const name of ['Tümü','Sağlam','Şüpheli','Arızalı']){
        const b=document.createElement('button');b.type='button';b.dataset.state=name==='Tümü'?'':norm(name);
        b.onclick=()=>{stockState=stockState===b.dataset.state?'':b.dataset.state;refreshBoard();};
        b.dataset.name=name;q('states').append(b);
      }
      // Kısayollar. Dün aldığın ve Eski tarihli: şüpheli cihazlar, alınma günü stok defterinden (stokDefter) gelir, sitede tarih yok. Kullanmadığın: bosSec.
      const uyari=document.createElement('div');uyari.id='ts-uyari';
      for(const [k,ad] of [['dun','Dün aldığın'],['eski','Eski tarihli'],['bos','Kullanmadığın']]){
        const b=document.createElement('button');b.type='button';b.id='ts-'+k;b.dataset.state=k;b.dataset.name=ad;
        b.onclick=()=>{stockState=stockState===k?'':k;cins='';refreshBoard();};uyari.append(b);
      }
      const note=document.createElement('p');note.id='ts-defter';note.hidden=true;
      const okut=document.createElement('button');okut.type='button';okut.id='ts-okut';
      okut.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8V5a1 1 0 0 1 1-1h3M17 4h3a1 1 0 0 1 1 1v3M21 16v3a1 1 0 0 1-1 1h-3M7 20H4a1 1 0 0 1-1-1v-3M7 8.500v7M10.500 8.500v7M13.500 8.500v7M17 8.500v7"/></svg><span>Cihazları okut</span>';
      okut.onclick=okutAc;okut.hidden=!window.tsKamera?.barkod;
      const secNot=document.createElement('p');secNot.id='ts-secnot';secNot.setAttribute('role','status');secNot.onclick=()=>{bulunmayan=[];refreshBoard();};
      board.prepend(okut,secNot,uyari,q('search'));
      const say=q('more').parentElement,arac=q('filter').parentElement,dugme=(id,ad,f)=>{const b=document.createElement('button');b.type='button';b.id=id;b.textContent=ad;b.onclick=f;return b;};
      say.id='ts-say';say.append(dugme('ts-hepsi','',hepsiniSec),dugme('ts-arac','⋯',()=>{araclar=!araclar;refreshBoard();}));say.querySelector('#ts-arac').setAttribute('aria-label','Sorgu filtreleri, yenileme ve ayrıntılar');
      arac.id='ts-araclar';arac.append(q('more'));say.after(arac);q('states').after(note);
      // Klavyedeki okuyucu ya da elle yazılan numara: Enter ve F8 listedeki cihazı seçer, kutu sıradaki için boşalır.
      transferFilter.addEventListener('keydown',e=>{
        if(e.key!=='Enter'&&e.key!=='F8')return;e.preventDefault();e.stopImmediatePropagation();
        const no=transferFilter.value.trim(),r=satirOf(sadeNo(no));if(!r)return;
        secIste(sadeNo(no),no);transferFilter.value='';transferFilter.__tsBk?.__yer?.();refreshBoard();
      });
      // Kısa kartın her yeri seçer. Sitenin satıra dokununca öteki seçimleri kaldıran davranışı çalışmaz.
      form.addEventListener('click',e=>{
        if(!e.isTrusted||!root.classList.contains('tk-ops')||details)return;
        const r=e.target.closest('tr[data-ts-card]'),c=kutuOf(r);if(!c||e.target!==c&&e.target.closest('a,button,input,select,textarea'))return;
        // İşaretin kenarına gelen dokunuş da kutuya sayılır; siteye geçerse satırı seçip öbürlerini kaldırıyordu.
        e.stopPropagation();const kutu=e.target===c,isaret=kutu||!!e.target.closest('[data-ts-role=check]');
        if(kutu&&dokun(r,true,e))return;
        if(kutu)e.preventDefault();else if(!c.disabled&&!pending&&!istek.size&&dokun(r,isaret))c.click();
      },true);
      form.addEventListener('change',e=>{const r=e.target.closest?.('tr[data-ts-card]');if(r&&e.isTrusted&&e.target===kutuOf(r)&&details)(e.target.checked?tut.add(r.dataset.tsSn):tut.delete(r.dataset.tsSn));},true);
      footer.addEventListener('click',()=>{
        // Transfer sayfası kaç malzeme beklediğini bilsin (ekleBak).
        if(!footer.disabled)try{const x=JSON.parse(localStorage.getItem('ts-ekle-son'))||{};localStorage.setItem('ts-ekle-son',JSON.stringify({once:+x.once||0,n:secili().size,t:Date.now()}));}catch{}
        tut.clear();cikan.clear();
      },true);
      root.classList.add('ts-malzeme');
q('states').before(q('flags'));q('flags').setAttribute('aria-label','Malzeme türü');okutBekle();secSur();
    }else{
      q('search').append(transferFilter);if(!sent)q('search').append(selectAll);header.querySelector('.tk-transfer').remove();
      transferFilter.oninput=()=>{selectionError='';refreshBoard();};window.tsKamera?.kutu?.(transferFilter,{liste:true});
    }
    root.classList.add('ts-desk');
  }
  // Liste bir kez tümüyle gelir; tür (Serili, Serisiz, SIM) ve stok türü düğmeleri onu Listele'ye basmadan, telefonda süzer (kullanıcı isteği, 2026-12-27).
  // Her sırada tek seçim vardır, iki sıra birlikte çalışır: Serili + Arızalı → seri numaralı arızalılar. Basılı düğmeye yeniden basınca kalkar.
  // Seri numarası olmayan adetli malzemeler (adaptör vb.) seçim yokken gizlidir; yalnız "Serisiz"de ya da listede başka bir şey yoksa çıkar.
  const FLAGS=['Serili','Serisiz','SIM Kart','Sağlam','Şüpheli','Arızalı','Partili'],CINS=[['serili','Serili'],['serisiz','Serisiz'],['sim','SIM kart']];
  let cins='',siteKutu=[];
  const siteSecili=t=>siteKutu.some(b=>norm(b.ad)===t&&b.n.checked);
  const cinsOf=row=>row.hasAttribute('data-ts-noserial')?'serisiz':row.hasAttribute('data-ts-sim')?'sim':'serili';
  // Günlük gönderme (kullanıcı isteği, 2026-12-27: "her gün dün aldığım veya kullanmadığım cihazları barkodla okutup gönderiyorum, daha kolay olsun").
  // Kamera bir kez açılır, okunan her cihaz listeden seçilir; kısayoldaki cihazlar "Hepsini seç" ile seçilir. Liste gelmeden okutulan bekler, sayfa yenilense de unutulmaz.
  // Satırın kendi kutusuna, kullanıcı dokunmuş gibi, bir kez basılır (site geri alırsa en çok iki). "Nakle devam et"e ve "SAP'a gönder"e yalnız kullanıcı basar.
  const SECK='ts-malzeme-sec',ACIK='ts-okut-acik',ISTE='ts-okut-ac',sadeNo=t=>String(t).toUpperCase().replace(/[^0-9A-Z]/g,'').slice(-16);
  const satirlar=()=>[...form?.querySelectorAll('tr[data-ts-card]')||[]],satirOf=s=>s?satirlar().find(r=>r.dataset.tsSn===s):null,kutuOf=r=>r?.querySelector('[data-ts-role=check] input[type=checkbox]');
  let istek=new Map(),bulunmayan=[],araclar=false,secT=0,kamera=false,gidis=0,hepsiSor=0;
  // Site sayfayı yeniliyorsa cevap gelene kadar yeni seçim gitmez. Dinleyici yalnız seçim sürerken durur.
  const gidiyor=()=>{gidis=Date.now();};
  if(material)try{const k=JSON.parse(sessionStorage.getItem(SECK));if(k&&Date.now()-k.t<6e5){istek=new Map(k.L);stockState=k.g||'';}}catch{}
  const istekYaz=()=>{try{if(istek.size)sessionStorage.setItem(SECK,JSON.stringify({t:Date.now(),L:[...istek],g:stockState}));else sessionStorage.removeItem(SECK);}catch{}};
  function secIste(s,no,ac=true){istek.set(s,{no,ac,n:0});istekYaz();clearTimeout(secT);secT=setTimeout(secSur,0);}
  function secSur(){
    // Kamera açıkken yalnız sıraya girer; site her basışta sayfayı yenilese de okutma bölünmez.
    clearTimeout(secT);if(kamera||!istek.size||!root.classList.contains('tk-ops'))return;
    if(Date.now()-gidis<6e4){secT=setTimeout(secSur,1000);return;}
    addEventListener('beforeunload',gidiyor);
    const L=pending?[]:satirlar();
    if(L.length){
      const R=new Map(L.map(r=>[r.dataset.tsSn,r]));
      for(const [s,x] of [...istek]){
        const c=kutuOf(R.get(s));
        if(c&&c.checked===x.ac){istek.delete(s);continue;}
        if(!c||c.disabled||x.n>=2){istek.delete(s);if(x.ac)bulunmayan.push(x.no);continue;}
        x.n++;istekYaz();c.click();
        // Kutu her basışta sunucuya gidiyorsa sıradakine cevap gelince geçilir.
        if(pending||/__doPostBack|submit/i.test((c.getAttribute('onclick')||'')+(c.parentElement.getAttribute('onclick')||'')))break;
      }
      istekYaz();
    }
    refreshBoard();
    if(istek.size)secT=setTimeout(secSur,pending||!L.length?500:200);else removeEventListener('beforeunload',gidiyor);
  }
  // Okutulanlar yanlış dokunuşla gitmesin (kullanıcı isteği, 2026-12-27): "Seçili" listesinde ✓ önce "Çıkar?" diye sorar, ikinci dokunuş yalnız o cihazı çıkarır.
  // Çıkan kart yerinde kalır, "Geri al" ile döner. Listeyi yenilemek ya da sitenin kendisi seçimi kaldırırsa seçilenler geri konur (tut); çıkarılana dokunulmaz.
  const tut=new Set(),cikan=new Set();let sorS='',sorT=0;
  const sorSil=()=>{clearTimeout(sorT);sorS='';satirlar().forEach(r=>r.removeAttribute('data-ts-sor'));};
  // Bu dokunuş kutuyu değiştirsin mi? isaret: ✓ yuvarlağına basıldı, kartın gövdesine değil.
  function dokun(r,isaret,e){
    // Tıklama anında tarayıcı kutuyu çevirmiş olur; önceki hâli tersidir.
    const s=r.dataset.tsSn,secik=e?!kutuOf(r).checked:kutuOf(r).checked;
    if(!s)return true;
    if(!secik){cikan.delete(s);tut.add(s);return true;}
    if(stockState==='secili'){
      if(!isaret){sorSil();return false;}
      if(sorS!==s){sorSil();sorS=s;r.setAttribute('data-ts-sor','');sorT=setTimeout(sorSil,4000);return false;}
      sorSil();cikan.add(s);
    }
    tut.delete(s);return true;
  }
  function koru(rows){
    if(stockState!=='secili'&&cikan.size)cikan.clear();
    if(pending||kamera||istek.size||leaving)return;
    for(const r of rows){
      const s=r.dataset.tsSn,c=kutuOf(r);if(!s||!c)continue;
      if(c.checked)tut.add(s);
      else if(tut.has(s)){tut.delete(s);istek.set(s,{no:r.querySelector('[data-ts-role=serial]').textContent.trim(),ac:true,n:0});}
    }
    if(istek.size){istekYaz();clearTimeout(secT);secT=setTimeout(secSur,0);}
  }
  const secili=()=>{const S=new Set(satirlar().filter(r=>kutuOf(r)?.checked).map(r=>r.dataset.tsSn||r));for(const [s,x] of istek)if(x.ac)S.add(s);else S.delete(s);return S;};
  function bilgi(s,no){
    const r=satirOf(s),TR={saglam:'Sağlam',supheli:'Şüpheli',arizali:'Arızalı'};
    if(!r){const n=window.tsStokNe?.(no);return n?{ad:n.model,banka:n.banka,renk:n.renk,alt:TR[n.durum]||''}:{alt:'Liste gelince bakılacak'};}
    const kod=(r.querySelector('[data-ts-role=code]')?.textContent||'').trim(),t=window.tsTanit?.(kod)||{};
    return {ad:t.model||kod,banka:t.banka,renk:t.renk,alt:[['saglam','supheli','arizali'].filter(k=>(r.dataset.states||'').split(' ').includes(k)).map(k=>TR[k])[0],r.querySelector('.ts-age')?.textContent].filter(Boolean).join(', ')};
  }
  const okunan=no=>{
    const s=sadeNo(no);if(secili().has(s))return {hal:'var',...bilgi(s,no)};
    if(satirlar().length&&!satirOf(s))return {hal:'yok',alt:'Bu listede yok'};
    secIste(s,no);return {hal:'yeni',...bilgi(s,no)};
  };
  async function okutAc(){
    if(!window.tsKamera?.barkod)return;bulunmayan=[];
    const ani=v=>{try{if(v)sessionStorage.setItem(ACIK,Date.now());else sessionStorage.removeItem(ACIK);}catch{}};
    // Liste gelirken sayfa yenilenirse kamera kapanır; işaret durduğu için yeni sayfada kendisi açılır.
    ani(1);kamera=true;await window.tsKamera.barkod({ad:'Cihazları okut',seri:okunan,geri:no=>{const s=sadeNo(no);istek.delete(s);istekYaz();},say:()=>secili().size});
    kamera=false;if(leaving)return;ani(0);if(secili().size){stockState='secili';cins='';transferFilter.value='';transferFilter.__tsBk?.__yer?.();}istekYaz();secSur();refreshBoard();
  }
  // Transfer sayfasındaki "Cihazları okut" bu pencereyi kamerayla açar.
  function okutBekle(){
    let ac=false;try{ac=Date.now()-Number(localStorage.getItem(ISTE))<6e4||Date.now()-Number(sessionStorage.getItem(ACIK))<12e4;localStorage.removeItem(ISTE);}catch{}
    if(!ac)return;let n=0;const dene=()=>{if(window.tsKamera?.barkod)okutAc();else if(n++<20)setTimeout(dene,250);};dene();
  }
  function hepsiniSec(){
    const L=satirlar().filter(r=>r.dataset.tsSn&&!r.hasAttribute('data-tk-filtered')&&kutuOf(r)&&!kutuOf(r).disabled),ac=!L.every(r=>kutuOf(r).checked);
    if(pending||istek.size)return;
    // Birden çok seçim tek dokunuşla kalkmaz.
    if(!ac&&L.length>1&&!hepsiSor){hepsiSor=setTimeout(()=>{hepsiSor=0;refreshBoard();},4000);refreshBoard();return;}
    clearTimeout(hepsiSor);hepsiSor=0;if(!ac)for(const r of L){tut.delete(r.dataset.tsSn);if(stockState==='secili')cikan.add(r.dataset.tsSn);}
    for(const r of L)if(kutuOf(r).checked!==ac)istek.set(r.dataset.tsSn,{no:r.querySelector('[data-ts-role=serial]').textContent.trim(),ac,n:0});
    istekYaz();secSur();
  }
  // Kullanmadığın: elindeki sağlam cihazlar (SIM ve parça değil), bugün alınmamış. Açık işler için gereken kadarı (01 tsTake: banka + model) ayrılır, en yeni olanlar kalır.
  function bosSec(list){
    const T=window.tsTake;if(!T?.parse)return new Set();
    let need=[];try{need=T.now().devices||[];}catch{}
    const g=new Map();
    for(const x of list){
      if(x.durum!=='saglam')continue;const p=T.parse(x.ad);if(p.sim||p.adp||!p.model)continue;
      const k=p.bank+'|'+p.model;if(!g.has(k))g.set(k,[]);g.get(k).push(x);
    }
    const S=new Set();
    for(const [k,L] of g){
      const n=need.find(d=>d.bank+'|'+d.model===k)?.need||0;
      L.sort((a,b)=>(book[b.s]?.al||0)-(book[a.s]?.al||0));
      for(const x of L.slice(n)){const a=stokDefter.age(book[x.s]);if(a&&a[0]===0&&a[1]!==Infinity)continue;S.add(x.s);}
    }
    return S;
  }
  function refreshBoard(){
    if(!board||!form||!root.classList.contains('tk-ops'))return;
    root.classList.toggle('ts-expanded',expanded);root.classList.toggle('ts-details',details);
    const rows=[...form.querySelectorAll('tr[data-ts-card]')];
if(sent&&rows.length&&!listed){listed=true;expanded=false;root.classList.remove('ts-expanded');}
    const term=norm(transferFilter.value);
    let shown=0,selected=0,hidden=0,plain=0;
    const noSerial=!material||rows.every(r=>r.hasAttribute('data-ts-noserial')),cinsN={serili:0,serisiz:0,sim:0};
    const counts={'':0,saglam:0,supheli:0,arizali:0,dun:0,eski:0,bos:0,belirsiz:0,secili:0};
    if(material)koru(rows);
    if(stockState==='secili'&&!rows.some(r=>kutuOf(r)?.checked)&&!istek.size&&!cikan.size)stockState='';
    for(const row of rows){
      const match=!term||norm(row.textContent+(row.dataset.group||'')).includes(term);
      const states=(row.dataset.states||'').split(' ');const cik=material&&!kutuOf(row)?.checked&&cikan.has(row.dataset.tsSn);if(cik||material&&kutuOf(row)?.checked)states.push('secili');if(material)row.toggleAttribute('data-ts-cikan',cik);
      const c=material?cinsOf(row):'',off=material&&(cins?c!==cins:!noSerial&&c==='serisiz'&&stockState!=='secili');if(off&&!cins)plain++;
      if(material&&match&&(!stockState||states.includes(stockState)))cinsN[c]++;
      if(match&&!off){counts['']++;for(const key of states)if(key)counts[key]++;}
      const visible=match&&!off&&(!stockState||states.includes(stockState));
      row.toggleAttribute('data-tk-filtered',!visible);
      if(visible)shown++;
      if(row.querySelector('input[type=checkbox]:checked')){selected++;if(!visible)hidden++;}
    }
    for(const g of form.querySelectorAll('tr.rgGroupHeader')){let next=g.nextElementSibling,has=false;while(next&&!next.matches('.rgGroupHeader')){if(next.matches('[data-ts-card]:not([data-tk-filtered])')){has=true;break;}next=next.nextElementSibling;}g.toggleAttribute('data-ts-empty-group',!!(term||stockState)&&!has);}
if(sent){board.querySelector('#ts-search').hidden=!rows.length;footer.hidden=!rows.length||!footer.source;board.querySelector('strong').hidden=!rows.length;}
    for(const b of board.querySelectorAll('[data-state]')){
      put(b,counts[b.dataset.state]+'\n'+b.dataset.name);
      b.setAttribute('aria-pressed',String(stockState===b.dataset.state));
    }
    const q=id=>board.querySelector('#ts-'+id);
    if(material){
      for(const b of q('flags').children){b.setAttribute('aria-pressed',String(cins===b.dataset.cins));put(b.lastChild,String(cinsN[b.dataset.cins]));b.disabled=!rows.length;}
      const bilinmez=counts.belirsiz&&['dun','eski','supheli'].includes(stockState),isVar=!!localStorage.getItem('isemri_v1');
      q('defter').hidden=!bilinmez&&stockState!=='bos';root.classList.toggle('ts-bos-ac',stockState==='bos');
      put(q('defter'),bilinmez?counts.belirsiz+' şüpheli cihazın alındığı gün bilinmiyor. Kayıt bu cihazda bugün başladı, yarından itibaren ayrılır.':isVar?'Bugün almadığın sağlam cihazlar. Açık işlerine lazım olanlar burada yok.':'Bugün almadığın sağlam cihazlar. İş listesi bu telefonda olmadığı için işine lazım olanlar ayrılamadı.');
      board.querySelector('#ts-okut').hidden=!window.tsKamera?.barkod;
      const L=rows.filter(r=>r.dataset.tsSn&&!r.hasAttribute('data-tk-filtered')&&kutuOf(r)&&!kutuOf(r).disabled),hepsi=board.querySelector('#ts-hepsi');
      hepsi.hidden=!L.length||L.length>60||!(stockState||term||cins);hepsi.disabled=pending||!!istek.size;hepsi.toggleAttribute('data-ts-sor',!!hepsiSor);put(hepsi,hepsiSor?'Hepsi kalksın?':L.every(r=>kutuOf(r).checked)?'Seçimi kaldır':L.length>1?'Hepsini seç':'Seç');
      araclar||=!rows.length&&!pending;const ar=board.querySelector('#ts-araclar');ar.hidden=!araclar&&!expanded;board.querySelector('#ts-arac').setAttribute('aria-expanded',String(!ar.hidden));
      const bek=istek.size,yn=board.querySelector('#ts-secnot');yn.dataset.k=bek?'':bulunmayan.length?'yok':'';
      put(yn,bek?(rows.length?'Seçiliyor…':bek+' cihaz okundu, liste gelince seçilecek'):bulunmayan.length?'Seçilemedi, listede yok: '+bulunmayan.slice(0,5).join(', ')+(bulunmayan.length>5?' ve '+(bulunmayan.length-5)+' tane daha':''):'');yn.hidden=!yn.textContent;
    }
    q('filter').setAttribute('aria-expanded',String(expanded));
    put(q('filter'),sent?(expanded?'Depoyu gizle':'Depo seç'):expanded?'Filtreleri kapat':'Sorgu filtreleri');
    put(q('more'),details?'Sade görünüm':'Ayrıntılar');q('more').hidden=!rows.length;
    if(material){const st=board.querySelector('strong');put(st,(stockState==='secili'?'':shown+' kayıt, ')+selected+' seçili'+(hidden?' ('+hidden+' gizli)':'')+(plain&&!stockState?', '+plain+' serisiz gizli':'')+(rows.length&&siteKutu.some(b=>b.n.checked)?', sitede yalnız '+siteKutu.filter(b=>b.n.checked).map(b=>b.ad).join(', ')+' istendi':''));}
    else put(board.querySelector('strong'),shown+(material?' kayıt':' transfer')+' · '+selected+' seçili'+(hidden?' ('+hidden+' gizli)':'')+(plain?' · '+plain+' serisiz gizli':'')+(material&&rows.length&&siteKutu.some(b=>b.n.checked)?' · sitede yalnız '+siteKutu.filter(b=>b.n.checked).map(b=>b.ad).join(', ')+' istendi':''));
    if(material)put(q('list'),rows.length?'Listeyi yenile':'Listele');
    // Site boş listeyi bazen tablo yerine düz metinle veriyor ("No records to display.").
    for(const g of form.querySelectorAll('.RadGrid'))g.toggleAttribute('data-ts-nil',!g.querySelector('tr')&&/^(no records to display|kayit bulunamadi)$/i.test(g.textContent.trim().replace(/\.$/,'').toLocaleLowerCase('en').replace(/ı/g,'i')));
    const empty=form.querySelector('.rgNoRecords,[data-tk-empty],[data-ts-nil]');
    put(q('message'),pending?'':shown?'':rows.length?(material&&!term?'Bu seçimde malzeme yok.':'Aramayla eşleşen kayıt yok.'):sent&&!listed?'Depoyu seçip Listele’ye basın.':empty?(material?'Bu filtrelerle malzeme bulunamadı.':sent?'Onay bekleyen gönderilmiş transfer yok.':'Onay bekleyen gelen transfer yok.'):listed?'Liste istendi. Sonuç görünmüyorsa filtreleri kontrol et.':'Listele ile kayıtları getir.');
    footer.disabled=pending||!selected||!footer.source?.isConnected||footer.source.matches(':disabled,.rtbDisabled,[aria-disabled=true]')||!!footer.source.closest('.rtbItemDisabled');
    if(material){footer.disabled||=!!istek.size;put(footer,'Nakle devam et'+(selected?' · '+selected+' malzeme':''));}
    q('list').disabled=pending||!lastList||lastList.matches(':disabled,[aria-disabled=true]');
    if(arrival){
      const boxes=choices(),locked=pending||bulk||sending;
      const pick=boxes.filter(canPick);
      selectAll.disabled=locked||!pick.length;
      put(selectAll,bulk?'Seçiliyor…':pick.length&&pick.every(c=>c.checked)?'Seçimi kaldır':'Hepsini seç');
      acceptAll.hidden=!!term||!rows.length;
      acceptAll.disabled=locked||!footer.source?.isConnected||boxes.length!==rows.length||boxes.some(c=>!c.checked&&!canPick(c));
      put(acceptAll,bulk?'Seçiliyor · '+selected+' / '+rows.length:'Tümünü kabul et · '+rows.length);
      put(footer,'Seçilenleri kabul et'+(selected?' · '+selected:''));
      footer.hidden=!selected;
      footer.disabled||=locked;
      q('list').disabled||=locked;
      transferFilter.disabled=bulk;
      if(selectionError)put(q('message'),selectionError);
    }
if(sent){q('list').hidden=expanded&&!!lastList;q('filter').hidden=!form.querySelector('[data-ts-filter]')||(expanded&&!rows.length);}
  }
  // Banka ve gün etiketleri tek grupta durur: banka başta, gün onun sağında (kullanıcı isteği, 2026-12-28). Sığmazsa birlikte alt satıra iner.
  function tagBox(cell){
    let b=cell.querySelector('.ts-tags');
    if(!b){b=document.createElement('span');b.className='ts-tags';cell.append(b);}
    return b;
  }
  // Seri numarasının son 3 hanesi her listede turuncu (01 ve 02'deki gibi).
  function tail3(cell){
    if(cell.querySelector('.ts-son3'))return;
    const w=document.createTreeWalker(cell,NodeFilter.SHOW_TEXT);let t=null;
    while(w.nextNode())if(w.currentNode.data.trim())t=w.currentNode;
    const v=t?t.data.trimEnd():'';if(v.trim().length<=3)return;
    const end=t.splitText(v.length-3),s=document.createElement('span');
    s.className='ts-son3';end.before(s);s.append(end);
  }
  function decorateRows(){
    const stokta=[];
    let group='',parent=null;for(const row of form.querySelectorAll('tr.rgGroupHeader,tr[data-tk-record]')){if(parent!==row.parentNode){parent=row.parentNode;group='';}if(row.matches('.rgGroupHeader')){group=row.textContent;continue;}row.dataset.group=group;
      // Sitede ayrıca "Model" sütunu var ("2G", IMEI): asıl ad yazıyorsa o ad sayılmaz, yoksa iki yazı aynı yere çizilip üst üste biner.
      const states=new Set(),adli=[...row.cells].some(c=>/^(malzemeadi|malzemeaciklamasi|cihazadi)$/.test(norm(c.dataset.tkCol))&&c.textContent.trim());
      for(const cell of row.cells){
        const k=norm(cell.dataset.tkCol),v=cell.textContent.trim();
        let role='extra';
        if(cell.querySelector('input[type=checkbox]')&&cell.querySelectorAll('input[type=checkbox]').length===1&&!cell.querySelector('a,button,select,textarea,input:not([type=checkbox],[type=hidden])')){role='check';cell.dataset.pick=assign?'Silmek için seç':'Seç';const cb=cell.querySelector('input[type=checkbox]');if(!cb.hasAttribute('aria-label'))cb.setAttribute('aria-label',cell.dataset.pick);}
        else if(cell.querySelector('input:not([type=hidden]),button,a,select,textarea'))role='control';
        else if(!v)role='blank';
        else if(/^(malzemeadi|malzemeaciklamasi|cihazadi)$/.test(k)||k==='model'&&!adli)role='name';
        else if(/^(serino|serinumarasi)$/.test(k))role='serial';
        else if(/^(saglam|supheli|arizali)$/.test(k)&&parseFloat(v.replace(',','.'))>0){role=k;states.add(k);}
        else if(/^(saglam|supheli|arizali)$/.test(k)&&/^0*(?:[.,]0*)?$/.test(v))role='blank';
        else if(/^(malzemekodu|malzeme)$/.test(k))role='code';
        else if(arrival&&/^(adet|miktar)$/.test(k))role='qty';
        else if(arrival&&(/^(gonderilendepo|gonderendepo|tarih|depoadi)$/.test(k)||k==='belgeno'&&group.includes(v)))role='extra';
        else if(/^(gonderilendepo|adet|miktar|gonderendepo|belgeno|tarih|islemsonucu|depoadi)$/.test(k))role='info';
        cell.dataset.tsRole=role;if(role==='serial')tail3(cell);
        if(k==='islemsonucu'){const t=norm(v),r=!t?'':/hata|basarisiz|yapilamadi|bulunamadi|gecersiz|error/.test(t)?'bad':/basari|tamamlandi|kaydedildi|-->/.test(t)?'ok':'wait';if(cell.dataset.tsResult!==r){if(r)cell.dataset.tsResult=r;else delete cell.dataset.tsResult;}}
      }
      if(material){
        const ser=row.querySelector('[data-ts-role=serial]'),sv=ser?.textContent.trim()||'',sn=sadeNo(sv);
        if(row.dataset.tsSn!==sn)row.dataset.tsSn=sn;
        row.toggleAttribute('data-ts-noserial',!sv);row.toggleAttribute('data-ts-sim',!!sv&&/^(gsm(okc)?sim|sim(kart|card|hat|$))|simkart/.test(norm(row.querySelector('[data-ts-role=code]')?.textContent)+' '+norm(row.querySelector('[data-ts-role=name]')?.textContent)));
        if(sv)stokta.push({row,states,s:sv,ad:(row.querySelector('[data-ts-role=code]')?.textContent||'').trim().slice(0,60),durum:['saglam','supheli','arizali'].find(x=>states.has(x))||''});
      }
      if(material||assign){
        // Banka rozeti: model / malzeme adındaki banka kodundan (ör. ING_IWL220_GAR).
        const nameCell=row.querySelector('[data-ts-role=name]')||row.querySelector('[data-ts-role=code]');
        if(nameCell&&!nameCell.querySelector('.ts-bank-tag')){
          const src=[...row.querySelectorAll('[data-ts-role=name],[data-ts-role=code]')].map(c=>c.textContent).join(' ');
          const toks=src.toLocaleUpperCase('tr').replace(/VAK(?:[Iİ]F)?[ _-]*KAT[Iİ]L[Iİ]M/g,'VAKTL').split(/[^A-ZÇĞİÖŞÜ0-9]+/).filter(Boolean);
          const BKC={'İŞB':['İş Bankası','#0b5cad'],'ISB':['İş Bankası','#0b5cad'],'GAR':['Garanti BBVA','#00a65a'],'DEN':['DenizBank','#00a3e0'],'ZKB':['Ziraat Katılım','#c8102e'],'FNS':['QNB Finansbank','#7b2d8b'],'QNB':['QNB','#7b2d8b'],'ZRT':['Ziraat Bankası','#e30613'],'YKB':['Yapı Kredi','#2b3990'],'AKB':['Akbank','#e31e24'],'VAK':['VakıfBank','#9c6b00'],'VKF':['VakıfBank','#9c6b00'],'HALK':['Halkbank','#d71920'],'HLK':['Halkbank','#d71920'],'TEB':['TEB','#006b63'],'KVT':['Kuveyt Türk','#00843d'],'ALB':['Albaraka','#c8102e'],'ODE':['Odeabank','#7a1b3e'],'SEK':['Şekerbank','#00599c'],'FIB':['Fibabanka','#e00034'],'VKT':['Vakıf Katılım','#25477b'],'VAKTL':['Vakıf Katılım','#25477b'],'EMK':['Emlak Katılım','#5c2d91'],'TFK':['Türkiye Finans','#1f6f43']};
          const hit=toks.slice().reverse().find(t=>BKC[t]);
          if(hit){const t=document.createElement('span');t.className='ts-bank-tag';t.textContent=BKC[hit][0];t.style.setProperty('--bk',BKC[hit][1]);tagBox(nameCell).prepend(t);}
        }
      }
      row.dataset.states=[...states].join(' ');row.dataset.tsCard='';
    }
    if(stokta.length)stampAges(stokta);
    if(assign)assignRows();
  }
  let book=null,bookBody=null,bos=null,bosBody=null;
  function stampAges(list){
    // Her yeni tablo deftere bir kez yazılır. O sırada kutular sorgudaki halindedir, süzülmüş liste tam sayılmaz.
    const body=list[0].row.parentNode;
    if(bookBody!==body&&!pending){
      bookBody=body;
      const on=siteSecili;
      const all=(...n)=>n.every(on)||!n.some(on);
      const tam=all('saglam','supheli','arizali')&&all('serili','simkart')&&!on('partili')&&(on('serili')||!on('serisiz'))&&form.querySelectorAll('.rgNumPart a').length<2;
      stokDefter.write('m',list.map(({s,ad,durum})=>({s,ad,durum})),tam);book=null;
    }
    book||=stokDefter.load();
    if(bosBody!==body&&window.tsTake){bosBody=body;bos=bosSec(list);}
    for(const x of list){
      if(x.durum==='saglam'){if(!bos?.has(x.s))continue;x.states.add('bos');x.row.dataset.states=[...x.states].join(' ');}
      const age=stokDefter.age(book[x.s]);if(!age)continue;
      if(x.states.has('supheli')){x.states.add(stokDefter.group(age)||(age[1]===Infinity?'belirsiz':'bugun'));x.row.dataset.states=[...x.states].join(' ');}
      const nc=x.row.querySelector('[data-ts-role=name]')||x.row.querySelector('[data-ts-role=code]');if(!nc)continue;
      let ag=nc.querySelector('.ts-age');if(!ag){ag=document.createElement('span');ag.className='ts-age'+(x.durum==='saglam'?' ts-age-s':'');tagBox(nc).append(ag);}
      put(ag,stokDefter.label(age));
      const old=String(Math.min(2,age[0]));if(ag.dataset.old!==old)ag.dataset.old=old;
    }
  }
  // Stok transferi kartı: tek isim, renkli stok türü, 1 ile başlayan ve − / + ile 0'dan stoğa kadar değişen adet.
  const TUR={saglam:'Sağlam',arizali:'Arızalı',supheli:'Şüpheli'},QTY=file==='stockturdegistir'?'ts-adet-tur':'ts-adet';
  const num=v=>{const n=parseFloat(String(v??'').trim().replace(/\./g,'').replace(',','.'));return Number.isFinite(n)?n:NaN;};
  const colOf=(row,re)=>[...row.cells].find(c=>re.test(norm(c.dataset.tkCol)));
  const waiting=row=>/^$|beklemede|bekliyor/.test(norm(colOf(row,/^islemsonucu$/)?.textContent));
  let qtyMap={},qtyT=0,qtyJob=null,leaving=false;
  try{qtyMap=JSON.parse(sessionStorage.getItem(QTY))||{};}catch{}
  addEventListener('pagehide',()=>{leaving=true;});
  addEventListener('pageshow',()=>{leaving=false;});
  const saveQty=()=>{try{sessionStorage.setItem(QTY,JSON.stringify(qtyMap));}catch{}};
  function qtyOf(row){
    const cell=colOf(row,/^(adet|miktar)$/);
    const input=cell&&[...cell.querySelectorAll('input')].find(i=>!/^(hidden|checkbox|radio|button|submit|image)$/.test(i.type)&&!i.disabled&&!i.readOnly);
    if(!input)return null;
    const max=num(colOf(row,/^stok(adet|adedi|miktari?)$/)?.textContent);
    return{cell,input,max:max>=0?max:Infinity,key:row.dataset.tsQty};
  }
  function setQty(q,v){
    const c=window.$find?.(q.input.id)||window.$find?.(q.input.id.replace(/_text$/,''));
    if(c?.set_value)c.set_value(v);
    else{q.input.value=v;for(const n of ['input','change'])q.input.dispatchEvent(new Event(n,{bubbles:true}));}
  }
  function flushQty(){
    clearTimeout(qtyT);const job=qtyJob;qtyJob=null;
    if(job&&job.q.input.isConnected)setQty(job.q,job.v);
    setTimeout(schedule,250);
  }
  function stepQty(row,d){
    const q=qtyOf(row);if(!q||pending||leaving)return;
    if(qtyJob&&qtyJob.q.input!==q.input)flushQty();
    const v=Math.max(0,Math.min(q.max,(num(q.input.value)||0)+d));
    q.input.value=v;qtyMap[q.key]={v,n:0};saveQty();
    // Art arda dokunuş tek değişiklik olarak siteye gider; o ana kadar gönderme düğmesi bekler.
    clearTimeout(qtyT);qtyJob={q,v};qtyT=setTimeout(flushQty,450);
    const sap=document.getElementById('ts-send');if(sap)sap.disabled=true;
    limitQty(row,q);
  }
  function limitQty(row,q){
    const v=num(q.input.value)||0,[less,more]=q.cell.querySelectorAll('[data-ts-adim]');
    if(less)less.disabled=pending||v<=0;if(more)more.disabled=pending||v>=q.max;
  }
  // Yeni Tür kutusu yerinde kalır; şu anki tür dışındaki seçenekleri düğme olur. Seçimi yalnız kullanıcı yapar.
  // Seçili düğmeye yeniden dokununca eski türe döner. Site tabloyu yenileyip seçimi silerse en çok üç kez geri konur.
  const turMap={},turOf=o=>TUR[norm(o?.text)]?norm(o.text):'';
  function newTur(row){
    const cell=colOf(row,/^yeni(stok)?turu?$/),sel=cell?.querySelector('select');
    if(!sel||cell.querySelectorAll('select').length>1)return null;
    const now=row.dataset.tsTur||'',opts=[...sel.options].filter(o=>o.text.trim()&&!/^(seciniz.*|sec)$/.test(norm(o.text))&&turOf(o)!==now);
    if(!now||!opts.length||opts.length>4)return null;
    return{cell,sel,opts,back:[...sel.options].find(o=>!opts.includes(o)&&turOf(o)!==now)||[...sel.options].find(o=>turOf(o)===now)};
  }
  function setTur(t,o){if(!o||t.sel.selectedOptions[0]===o)return;o.selected=true;for(const n of ['input','change'])t.sel.dispatchEvent(new Event(n,{bubbles:true}));}
  function pickTur(row,text){
    const t=newTur(row);if(!t||pending||leaving||t.sel.disabled)return;
    const o=t.opts.find(x=>x.text.trim()===text),same=t.sel.selectedOptions[0]===o,go=same?t.back:o;if(!go)return;
    if(same)delete turMap[row.dataset.tsQty];else turMap[row.dataset.tsQty]={v:text,n:0};
    // Bekleyen adet değişikliği önce gider; seçim tablo yenilenince konur.
    if(qtyJob){if(same)setTur(t,go);flushQty();return;}
    setTur(t,go);paintTur(row);
  }
  function paintTur(row){
    const t=newTur(row),old=row.querySelector('.ts-turler');
    row.toggleAttribute('data-ts-donus',!!t);
    if(!t){if(old){old.parentElement.removeAttribute('data-ts-yeni');old.remove();}return;}
    t.cell.dataset.tsYeni='';
    const sig=t.opts.map(o=>o.text.trim()).join('|');let box=old;
    if(!box||box.dataset.sig!==sig){
      old?.remove();box=document.createElement('div');box.className='ts-turler';box.dataset.sig=sig;box.setAttribute('role','group');box.setAttribute('aria-label','Yeni tür');
      for(const o of t.opts){
        const b=document.createElement('button'),text=o.text.trim();b.type='button';b.textContent=text;b.dataset.yeni=turOf(o)||'diger';
        b.onclick=e=>{e.preventDefault();e.stopPropagation();pickTur(row,text);};box.append(b);
      }
      t.cell.append(box);
    }
    t.opts.forEach((o,i)=>{const b=box.children[i],on=String(t.sel.selectedOptions[0]===o);if(b.getAttribute('aria-pressed')!==on)b.setAttribute('aria-pressed',on);b.disabled=pending||t.sel.disabled||o.disabled;});
  }
  function assignRows(){
    const rows=[...form.querySelectorAll('tr[data-ts-card]')],seen={};
    for(const g of form.querySelectorAll('tr.rgGroupHeader')){const m=/(saglam|arizali|supheli)/.exec(norm(g.textContent));if(m)g.dataset.tsTur=m[1];}
    for(const row of rows){
      const code=row.querySelector('[data-ts-role=code]'),name=row.querySelector('[data-ts-role=name]');
      if(code)code.toggleAttribute('data-ts-cift',!!name?.textContent.trim());
      const tc=colOf(row,/^(stok)?turu?$/),f=tc?.querySelector('select,.rcbInput,input[type=text]');
      const tur=tc?norm(f?(f.tagName==='SELECT'?f.selectedOptions[0]?.text:f.value):tc.textContent):'';
      if(TUR[tur]){
        row.dataset.tsTur=tur;tc.dataset.tsTurAd=TUR[tur];
        // Kullanıcının değiştirebildiği bir seçim kutusuysa yerinde kalır, yalnız renklenir.
        tc.toggleAttribute('data-ts-sabit',!f||f.disabled||f.readOnly&&!tc.querySelector('.RadComboBox:not(.RadComboBox_Disabled,:has(.rcbDisabled))'));
      }
      const sil=colOf(row,/^sil$/),stokta=colOf(row,/^stok(adet|adedi|miktari?)$/),adet=colOf(row,/^(adet|miktar)$/);
      if(sil){
        // Sitenin düğmesi hücreyi görünmeden kaplar; dokunuş yine ona gider.
        const c=sil.querySelector('a,button,input:not([type=hidden]),img');sil.dataset.tsSil=c?'var':'';
        if(c&&!c.getAttribute('aria-label'))c.setAttribute('aria-label','Sil');
      }
      if(stokta)stokta.dataset.tsStokta='';
      if(adet){adet.dataset.tsAdet='';adet.toggleAttribute('data-ts-tek',!(num(stokta?.textContent)>(row.querySelector('[data-ts-role=serial]')?.textContent.trim()?1:0))||!qtyOf(row));}
      const base=[code?.textContent.trim(),row.querySelector('[data-ts-role=serial]')?.textContent.trim(),tur].join('|');
      seen[base]=(seen[base]||0)+1;row.dataset.tsQty=base+'|'+seen[base];
      if(file==='stockturdegistir')paintTur(row);
      const q=qtyOf(row);if(!q)continue;
      if(!q.cell.querySelector('[data-ts-adim]')){
        const edge=[...q.cell.children].find(c=>c.contains(q.input));
        const make=(d,t)=>{const b=document.createElement('button');b.type='button';b.dataset.tsAdim=d;b.setAttribute('aria-label',t);b.onclick=e=>{e.preventDefault();e.stopPropagation();stepQty(row,d);};return b;};
        edge.before(make(-1,'Adedi azalt'));edge.after(make(1,'Adedi artır'));
        q.input.inputMode='numeric';
        q.input.addEventListener('input',e=>{if(e.isTrusted){qtyMap[row.dataset.tsQty]={v:num(q.input.value)||0,n:0};saveQty();limitQty(row,qtyOf(row)||q);}});
      }
      limitQty(row,q);
    }
    if(pending||leaving||qtyJob||transferBusy())return;
    const keys=new Set(rows.map(r=>r.dataset.tsQty));let changed=false;
    for(const k of Object.keys(qtyMap))if(!keys.has(k)){delete qtyMap[k];changed=true;}
    for(const k of Object.keys(turMap))if(!keys.has(k))delete turMap[k];
    for(const row of rows){
      const m=turMap[row.dataset.tsQty],t=m&&newTur(row),o=t?.opts.find(x=>x.text.trim()===m.v);
      if(!o||o.selected||m.n>=3||t.sel.disabled||!waiting(row)||document.activeElement===t.sel)continue;
      m.n++;setTur(t,o);paintTur(row);setTimeout(schedule,300);if(changed)saveQty();return;
    }
    // Yeni eklenen malzeme 0 gelir: 1 yapılır. Kullanıcının 0 yaptığı korunur. Site geri alırsa en çok üç kez denenir, her seferinde tek satır.
    for(const row of rows){
      const q=qtyOf(row);if(!q||!waiting(row)||q.max<1||document.activeElement===q.input)continue;
      const m=qtyMap[q.key]||(qtyMap[q.key]={v:num(q.input.value)||1,n:0});
      if(Date.now()-(m.t||0)>60000)m.n=0;
      if(num(q.input.value)>0||!m.v||m.n>=3)continue;
      m.n++;m.t=Date.now();changed=false;saveQty();setQty(q,Math.min(m.v,q.max));limitQty(row,q);setTimeout(schedule,300);break;
    }
    if(changed)saveQty();
  }
  function paintBoard(){
    if(!desk||!form||!root.classList.contains('tk-ops'))return;
    if(!board)setupBoard();
    form.querySelectorAll('[data-ts-filter]').forEach(n=>n.removeAttribute('data-ts-filter'));
    const actions=[...form.querySelectorAll('input[type=submit],input[type=button],input[type=image],button,.rtbWrap,a')].filter(n=>!n.closest('.navbar,.page-sidebar,.modal,[role=dialog],[data-tk-record]'));
    lastList=actions.find(n=>/^(listele|stoklistele)$/.test(textOf(n))&&(!n.matches('a[href]')||n.matches('[onclick],.rtbWrap')||/^(#|javascript:)/i.test(n.getAttribute('href'))));
    footer.source=actions.find(n=>material?/^nakilisleminedevamet$/.test(textOf(n)):sent?/^(redd?et|transferiredd?et)$/.test(textOf(n)):/^kabulet$/.test(textOf(n)));
    for(const n of [sent?null:lastList,footer.source])if(n)(n.closest('.rtbItem')||n).dataset.tsProxy='';
if(sent&&lastList){lastList.dataset.tsSentList='';lastList.dataset.tkAction='query';}
    footer.onclick=()=>{refreshBoard();if(!footer.disabled){if(arrival)acceptTransfers();else footer.source.click();}};
    const listing=board.querySelector('#ts-list');
listing.onclick=()=>{if(!pending&&lastList?.isConnected&&!listing.disabled)lastList.click();};
    const fields=[...form.querySelectorAll('select,.RadComboBox,input[type=text],input:not([type]),input[type=checkbox]')].filter(n=>!n.closest('.RadGrid,.rgMasterTable,[data-tk-grid],.navbar,.page-sidebar,.rcbSlide,.modal,[role=dialog],[hidden]')&&!n.parentElement.closest('.RadComboBox'));
    const flags=board.querySelector('#ts-flags');
    const boxes=fields.filter(n=>n.type==='checkbox');
    if(material){
      // Sitenin sorgu kutuları "Sorgu filtreleri" açılınca kendi yerindedir; boş kaldıkça site bütün stoku verir.
      siteKutu=boxes.map((n,i)=>({n,ad:n.labels?.[0]?.textContent.trim()||n.getAttribute('aria-label')||(boxes.length===7?FLAGS[i]:'Seçenek '+(i+1))}));
      if(!flags.children.length)for(const [k,ad] of CINS){
        const b=document.createElement('button');b.type='button';b.dataset.cins=k;b.append(ad+' ',document.createElement('b'));
        b.onclick=()=>{cins=cins===k?'':k;refreshBoard();};flags.append(b);
      }
    }else if(flags.children.length!==boxes.length||boxes.some((n,i)=>flags.children[i].source!==n)){
      flags.replaceChildren();
      boxes.forEach((n,i)=>{
        const b=document.createElement('button');b.type='button';b.source=n;
        b.textContent=n.labels?.[0]?.textContent.trim()||n.getAttribute('aria-label')||(boxes.length===7?FLAGS[i]:'Seçenek '+(i+1));
        b.onclick=()=>{n.click();paintBoard();};flags.append(b);
      });
    }
    if(!material)for(const b of flags.children){b.setAttribute('aria-pressed',String(b.source.checked));b.disabled=b.source.disabled;}
    board.querySelector('#ts-filter').hidden=!fields.length;
    for(const field of fields){
      let box=field;
      while(box.parentElement&&box.parentElement!==form&&!box.parentElement.querySelector('table:has(.rgRow),.RadGrid,.rgMasterTable,[data-tk-grid],.rgNoRecords,[role=alert],.validator,textarea,iframe,[data-tk-action=commit],.RadToolBar,button:not([data-ts-proxy]),input[type=submit]:not([data-ts-proxy]),a:not([data-ts-proxy],.rcbArrow)'))box=box.parentElement;
      box.dataset.tsFilter='';
      for(const label of field.labels||[])label.dataset.tsFilter='';
    }
    for(const el of form.querySelectorAll('td,span,div,nav')){
      if(el.childElementCount>5||el.closest('.RadGrid,[data-tk-grid],.RadComboBox')||el.querySelector('input,select,button,iframe,[role=alert]'))continue;
      if(/^(teknoseras[a-z0-9]+|teknisyenegonderilenstoklistesi(listeler)?|stokdurumulisteler)$/.test(norm(el.textContent)))el.dataset.tsCrumb='';
    }
    decorateRows();refreshBoard();
  }
  function autoList(){
    if(sent||!desk||autoStarted||!board||!root.classList.contains('tk-ops')||!lastList||pending)return;
    if(form.querySelector('[data-tk-record],.rgRow,.rgAltRow')||listed){autoStarted=true;return;}
    const key='ts-listed:'+file;
    try{
      const prev=Number(sessionStorage.getItem(key));sessionStorage.removeItem(key);
      if(Date.now()-prev<15000&&performance.getEntriesByType('navigation')[0]?.type!=='reload'){autoStarted=true;listed=true;refreshBoard();return;}
    }catch(_){}
    if(board.querySelector('#ts-list').disabled)return;
    autoStarted=true;
    board.querySelector('#ts-list').click();
  }

  let switcher;
  const toggle=()=>{
    const on=root.classList.toggle('tk-ops');
    if(!scoped)root.classList.toggle('ts-plain',on);
    if(!on&&bulk)selectionError='Toplu seçim durduruldu.';
    if(scoped){
      root.classList.toggle('tk-shelf',on);try{sessionStorage.setItem('ts-native-view:'+file,on?'0':'1');}catch(_){}
      switcher.textContent='TEKNOSER  '+(on?'ON':'OFF');
      switcher.setAttribute('aria-checked',String(on));
    }
    header.hidden=!on;
    const dispatch=document.getElementById('tk-dispatch-skin');
    if(dispatch)dispatch.disabled=!on;
    const caption=document.querySelector('.tdk-dispatch-title');if(caption)caption.hidden=!on;
    if(on){paint();if(desk)setTimeout(autoList,250);}
  };
  document.body.prepend(header);document.dispatchEvent(new Event('tk-local-toggle'));root.classList.add('tk-ops');
  mountNav(toggle,false);
  root.classList.add('ts-stock-ui');
  if(outgoing)root.classList.add('ts-outgoing');else document.dispatchEvent(new Event('tk-ops-ready'));
  if(outgoing||file==='stockturdegistir')root.classList.add('tk-assign');
  if(file==='stockturdegistir'||/stokturdegistir/i.test(location.search))root.classList.add('ts-turdeg');
  if(scoped){
    root.classList.add('ts-ops-page');
    document.getElementById('tk-mode-fallback')?.remove();
    switcher=document.createElement('button');switcher.type='button';switcher.id='ts-ops-switch';
    switcher.setAttribute('role','switch');switcher.setAttribute('aria-label','TEKNOSER görünümü');
    switcher.setAttribute('aria-checked','true');switcher.textContent='TEKNOSER  ON';
    switcher.onclick=toggle;document.body.append(switcher);
  }
  const style=document.createElement('style');
  style.textContent=`@media screen{
    #tk-ops[hidden]{display:none!important}
    #tk-ops{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;align-items:center;background:#202329;color:#e5effa;padding:10px 12px;box-sizing:border-box;font:700 14px system-ui;border-bottom:1px solid #446073}
    #tk-ops strong{display:block;font:750 17px system-ui}
    #tk-ops small{font:700 11px system-ui;color:#9dd7ca}
    #tk-ops button{border:1px solid #476476;border-radius:9px;background:#243d4b;color:#e3f1ff;min-height:42px;padding:7px 10px;font:650 12px system-ui}
    #tk-ops output:not(:empty){flex:1 0 100%;font:600 13px system-ui;color:#ffd49b;padding:6px 0}
    #tk-ops output:empty{display:none}
    html.tk-ops,html.tk-ops body{background:#17191d!important;color:#e2ebf6!important;margin:0!important;font:14px system-ui!important}
    .tk-ops body form :is(.page-content,.content-wrapper,.container-fluid,.page-container,.main-content,.panel-body,.panel,.row,.breadcrumb,.RadGrid,.rgDataDiv,.rgHeaderDiv,[data-tk-box]){
      background:#23262b!important;color:#e2eefb!important;border-color:#394c60!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important}
    .tk-ops form :is(.breadcrumb,.page-sidebar,.sidebar,.navbar,.nav,.navbar-header,.navbar-default,.sidebar-menu,.nav-list){background:#292d33!important;color:#c6d6ea!important;border-color:#41546a!important}
    .tk-ops form :is(.breadcrumb,.sidebar,.navbar,.nav,.page-sidebar) a{color:#b6d8f7!important;background:#292d33!important;border-color:#405166!important}
    .tk-ops form [data-tk-box]{height:auto!important;padding:10px!important;margin:6px auto!important;border:1px solid #394d62!important;border-radius:13px!important;width:100%!important}
    .tk-ops form [data-tk-box] :is(td,div,label,b,span):not(.RadComboBox *,.RadGrid *,.RadToolBar *,[role=alert],.validator){background-color:transparent!important;color:#d6e5f7!important;white-space:normal;overflow-wrap:anywhere}
    .tk-ops form :is(label,legend){color:#c5d8ed!important;font:650 13px/1.5 system-ui!important}
    .tk-ops form :is(select,input[type=text],input[type=number],input[type=tel],textarea):not(.rcbInput,.riTextBox,.rgPager *){
      background:#191c20!important;border:1px solid #476077!important;color:#f0f6ff!important;width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box!important;border-radius:8px!important;min-height:42px!important;padding:7px!important;font:650 14px system-ui!important}
    .tk-ops form :is(.RadComboBox,.RadPicker,.rcbTable,.RadInput){max-width:100%!important;min-width:0!important}
    .tk-ops form .RadComboBox{width:100%!important}
    .tk-ops form .RadComboBox :is(td,.rcbInput){background:#172538!important;color:#f4f8ff!important;border-color:#4d657a!important;min-height:36px!important;font:650 13px system-ui!important}
    .tk-ops form :is(input[type=checkbox],input[type=radio]){width:23px!important;height:23px!important;vertical-align:middle;accent-color:#63b2ef;margin:5px}
    .tk-ops form [data-tk-action]{display:inline-flex;align-items:center;justify-content:center;min-height:42px!important;max-width:100%!important;height:auto!important;white-space:normal!important;padding:7px 12px!important;background:#94bdff!important;color:#10283e!important;border-radius:9px!important;border:0!important;margin:4px 3px!important;box-sizing:border-box!important;font:750 13px system-ui!important;cursor:pointer}
    .tk-ops form [data-dispatch-card] [data-tk-action]{width:100%!important;display:flex!important;line-height:1.3!important;margin:8px 0!important;min-height:46px!important}
    .tk-ops form [data-tk-action] span{background:none!important;color:inherit!important;height:auto!important}
    .tk-ops form [data-tk-action=commit]{background:#9adbc2!important;color:#112e25!important}
    .tk-ops form [data-tk-action=remove]{background:#593639!important;color:#ffd1cd!important}
    .tk-ops form [data-tk-action]:is(:disabled,[aria-disabled=true],.rtbDisabled),.tk-ops form .rtbDisabled [data-tk-action]{opacity:.5!important;cursor:default}
    .tk-ops form :is(.RadToolBar,.rtbOuter,.rtbMiddle,.rtbInner,.rtbUL){background:#243142!important;height:auto!important;max-width:100%!important;white-space:normal!important}
    .tk-ops form .rtbUL{display:flex!important;flex-wrap:wrap!important}
    .tk-ops form :is(.rgMasterTable,[data-tk-grid]){background:#1e2937!important;color:#e7eff9!important;border-collapse:collapse!important;width:100%!important}
    .tk-ops form :is(.rgMasterTable,[data-tk-grid]) :is(th,td):not(.RadComboBox *){background:#292d33!important;color:#e4edfa!important;padding:8px!important;border-color:#435269!important;white-space:normal!important;overflow-wrap:anywhere}
    .tk-ops form :is(.rgMasterTable,[data-tk-grid]) th,.tk-ops form :is(.rgMasterTable,[data-tk-grid]) a{color:#acd4ff!important}
    .tk-ops form tr:has(input[type=checkbox]:checked)>td[data-tk-col]{background:#254453!important}
    .tk-ops form :is(.rgDataDiv,.rgHeaderDiv){overflow-x:auto!important}
    .tk-ops form .rgNoRecords td{color:#ffc986!important}
    #tk-ops .tk-transfer{display:flex;flex:1 0 100%;gap:7px}
    #tk-ops .tk-transfer input{background:#15181c;border-radius:9px;border:1px solid #515863;min-width:0;flex:1;color:#f1f2f3;padding:9px}
    html:not(.tk-ops) #tk-ops :is(.tk-transfer,output),html.tk-ops body form table[data-tk-grid] tr[data-tk-filtered],html.tk-ops body .rgMasterTable tr[data-tk-filtered]{display:none!important}
    #tk-ops .tk-transfer button{background:#3768c2;color:white}
    .tk-ops form td[data-tk-status=error]{color:#ff9691!important}
    .tk-ops form td[data-tk-status=ok]{color:#81e3b0!important}
    .tk-ops form td[data-tk-status=pending]{color:#ffc178!important}
    .tk-ops.tk-assign form :is(.rgMasterTable,[data-tk-grid]) :is(th,.rgHeader),.tk-ops.tk-assign form td[data-tk-col]::before{
      white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important}
    .tk-ops.tk-assign form :is(.RadGrid,.rgDataDiv,.rgHeaderDiv){width:100%!important;overflow-x:auto!important}
    .tk-ops.tk-assign form :is(.RadToolBar,.rtbOuter,.rtbMiddle,.rtbInner,.rtbUL,.rtbItem,.rtbWrap){box-sizing:border-box!important;height:auto!important;max-width:100%!important}
    .tk-ops.tk-assign form .rtbUL{gap:6px;padding:6px!important}
    .tk-ops.tk-assign form [data-tk-box] :is(td,label){word-break:normal!important;overflow-wrap:normal!important}
    @media(min-width:1001px){
      .tk-ops.tk-assign form :is(.rgMasterTable,[data-tk-grid]){min-width:950px!important;table-layout:auto!important}
      .tk-ops.tk-assign form :is(.rgMasterTable,[data-tk-grid]) td[data-tk-col]{vertical-align:middle!important;word-break:normal!important;overflow-wrap:normal!important}
      .tk-ops.tk-assign form td:is([data-tk-col="Seri No"],[data-tk-col="Malzeme"]){min-width:140px!important}
    }
    @media(max-width:1000px){
      .tk-ops.tk-assign form :is(.page-sidebar,.sidebar,.navbar){display:none!important}
      .tk-ops.tk-assign form :is(.page-container,.page-content,.RadGrid,.rgDataDiv,.rgHeaderDiv,[data-tk-box]){margin-inline:0!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important}
      .tk-ops.tk-assign form table[data-tk-box]>tbody>tr>td{flex-basis:100%!important;max-width:100%;box-sizing:border-box}
      .tk-ops.tk-assign form :is(.rgMasterTable,[data-tk-grid]){table-layout:auto!important;min-width:0!important}
      .tk-ops.tk-assign form :is(.rgMasterTable,[data-tk-grid]) tr[data-tk-record]{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;background:#414955}
      .tk-ops.tk-assign form tr[data-tk-record]>td[data-tk-col]{display:block;max-width:100%!important;overflow-wrap:anywhere!important}
      .tk-ops.tk-assign form tr[data-tk-record]>td:is([data-tk-wide],[colspan]){grid-column:1/-1}
      .tk-ops.tk-assign form tr[data-tk-record]>td[data-tk-col]::before{font-size:12px}
      .tk-ops.tk-assign form tr[data-tk-record]>td[data-tk-col=""]:empty{display:none!important}
      .tk-ops.tk-assign form [data-tk-empty]{display:block!important;width:100%!important;box-sizing:border-box}
      .tk-ops.tk-assign form .rgHeaderDiv:has([data-tk-static-heading]):not(:has(button,a,input,select,[onclick])){display:none!important}
      .tk-ops.tk-assign form .rgDataDiv{height:auto!important;max-height:none!important}
      .tk-ops.tk-assign form .rtbUL>.rtbItem{flex:1 1 125px!important;min-width:0!important}
      .tk-ops.tk-assign form .rtbItem [data-tk-action]{width:100%!important}

      .tk-ops form :is(.page-content,.content-wrapper,.main-content){margin-left:0!important;padding:6px!important}
      .tk-ops form [data-tk-box] :is(.RadComboBox,.RadPicker){width:100%!important}
      .tk-ops form table[data-tk-box]>tbody>tr{display:flex!important;flex-wrap:wrap;height:auto!important;align-items:center;gap:5px}
      .tk-ops form table[data-tk-box]>tbody>tr>td{flex:1 1 115px;min-width:0!important;width:auto!important}
      .tk-ops form table[data-tk-grid],.tk-ops form table[data-tk-grid]>tbody{display:block!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important}
      .tk-ops form table[data-tk-grid]>colgroup{display:none!important}
      .tk-ops form [data-tk-grid] tr:has(>td[data-tk-col]){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));width:100%!important;height:auto!important;border:1px solid #464d57!important;border-radius:12px!important;overflow:hidden;margin:7px 0;box-sizing:border-box}
      .tk-ops form table[data-tk-grid] tr>td[data-tk-col]{width:auto!important;min-width:0!important;height:auto!important;box-sizing:border-box!important;font:650 13px system-ui!important}
      .tk-ops form td[data-tk-col]:before{display:block;content:attr(data-tk-col);font:650 11px system-ui;color:#a6c9ec;margin-bottom:4px}
      .tk-ops form td[data-tk-col="İşlem Sonucu"],.tk-ops form td[data-tk-col*="Açıklama"]{grid-column:1/-1}
      .tk-ops form [data-tk-static-heading]{display:none!important}
    }
  }`;
  if(scoped)style.textContent+=`
  @media screen{
    #ts-ops-switch{position:fixed!important;bottom:calc(10px + env(safe-area-inset-bottom))!important;left:50%;transform:translateX(-50%);z-index:2147483001;display:flex;align-items:center;gap:9px;border-radius:25px;background:#1d282b;color:#f2fbfa;border:1px solid #49645d;box-shadow:0 4px 14px #0004;padding:0 16px;min-height:42px;font:800 12px system-ui;white-space:pre;cursor:pointer}
    #ts-ops-switch:after{content:"";background:#98a6aa;border-radius:50%;width:11px;height:11px}
    #ts-ops-switch[aria-checked=true]:after{background:#80eab8}
    html.ts-ops-page:not(.tk-ops) :is(#tdk-topnav,#tk-ops){display:none!important}
    html.tk-ops.ts-ops-page body{padding:0 0 calc(80px + env(safe-area-inset-bottom))!important}
    html.tk-ops.ts-ops-page body :is(.navbar,.navbar-header,.navbar-toggle,.page-header.navbar,.page-logo,.page-sidebar,.page-sidebar-wrapper,.sidebar,.sidebar-toggler,.menu-toggler,.breadcrumb,.page-bar,.navbar-brand,.page-header-fixed-placeholder,.page-header-menu,.page-header-top,.top-menu,.navbar-collapse,.page-footer,.nav-list,.sidebar-menu,header:has(.logo),.navbar-brand,.header:has(.menu-toggler),.page-header:has(.page-logo),.topbar:has(.navbar-toggle),.logo:has(img),img[src*="teknodesk" i],img[alt*="teknodesk" i]){display:none!important}

html.tk-ops.ts-ops-page body :is(.page-header.navbar,.page-logo,.navbar-brand,.page-sidebar,.breadcrumb,.navbar-toggle,.page-bar,.header:has(img[src*="logo" i]),.sidebar-toggler,.page-footer,.navbar-fixed-top){display:none!important}
html.tk-ops.ts-ops-page form :is([data-ts-shell],.page-content,.page-container,.portlet-body,.panel-body){background:#17191d!important;background-image:none!important;margin:0 auto!important;box-shadow:none!important}
html.tk-ops.tdk-dispatch form [data-dispatch-card]{display:block!important;margin:10px auto!important;padding:14px!important;max-width:600px!important;background:#232b33!important;border:1px solid #43515b!important}
html.tk-ops.tdk-dispatch form [data-dispatch-card] [data-tk-box]{padding:4px!important;border:0!important;background:transparent!important}
html.tk-ops.tdk-dispatch form [data-dispatch-field]{width:100%!important;max-width:100%!important}
html.tk-ops.tdk-dispatch form [data-tk-action]{width:100%!important;min-height:46px!important;border-radius:12px!important}
html.tk-ops.tdk-dispatch form .tdk-dispatch-title{display:none!important}

    html.tk-ops.ts-ops-page :is(form,#tk-ops){width:100%!important;max-width:1100px!important;margin:0 auto!important;padding:10px!important;box-sizing:border-box!important;min-width:0!important;background:#17191d!important}
    html.tk-ops.ts-ops-page #tk-ops strong{color:#a9edce!important;font:800 19px system-ui}
    html.tk-ops.ts-ops-page #tk-ops .tk-transfer{min-width:0;flex-wrap:wrap}
    html.tk-ops.ts-ops-page #tk-ops .tk-transfer input{min-height:44px;font-size:16px;flex:1 1 160px;width:100%;box-sizing:border-box}
    html.tk-ops.ts-ops-page #tk-ops .tk-transfer button{min-height:44px;flex:1 0 96px}
    html.ts-turdeg.tk-ops,html.ts-turdeg.tk-ops body{height:auto!important;min-height:100%!important;overflow-x:hidden!important;overflow-y:auto!important;position:static!important;touch-action:auto!important;overscroll-behavior:auto!important}
    html.ts-turdeg.tk-ops body form:not(#_t):not(#_u),html.ts-turdeg.tk-ops form :is(.page-container,.page-content,.RadGrid,.rgDataDiv,.rgMasterTable,[data-tk-grid],[data-tk-grid]>tbody){height:auto!important;max-height:none!important;overflow:visible!important;touch-action:auto!important}
    html.ts-turdeg.tk-ops body form:not(#_t):not(#_u){position:static!important;padding-bottom:calc(150px + env(safe-area-inset-bottom))!important}
    html.tk-ops.ts-cards form:not(#_t):not(#_u) tr[data-ts-card] td[data-ts-result]{grid-column:1/-1!important;order:5!important;display:block!important;margin-top:4px!important;padding:8px 10px!important;border-radius:9px!important;font:700 14px/1.4 system-ui!important;overflow-wrap:anywhere!important;white-space:normal!important}
    html.tk-ops.ts-cards form:not(#_t):not(#_u) tr[data-ts-card] td[data-ts-result=ok]{background:#173d2f!important;color:#8ff0c4!important;border:1px solid #2f8f68!important}
    html.tk-ops.ts-cards form:not(#_t):not(#_u) tr[data-ts-card] td[data-ts-result=bad]{background:#4a1f24!important;color:#ffc2c7!important;border:1px solid #b5464f!important}
    html.tk-ops.ts-cards form:not(#_t):not(#_u) tr[data-ts-card] td[data-ts-result=wait]{background:#3f3520!important;color:#ffe2a3!important;border:1px solid #a7832f!important}
    html.tk-ops.ts-cards form:not(#_t):not(#_u) tr[data-ts-card] td[data-ts-result] *{color:inherit!important}
    html.ts-turdeg.tk-ops form:not(#_t) tr td[data-tk-col]:has(select){grid-column:1/-1!important;display:block!important;width:auto!important}
    html.ts-turdeg.tk-ops form:not(#_t):not(#_u) tr td[data-tk-col] select,html.ts-turdeg.tk-ops form:not(#_t):not(#_u) tr td[data-tk-col] select option{display:block!important;visibility:visible!important;opacity:1!important;position:static!important;width:100%!important;max-width:100%!important;min-height:46px!important;height:46px!important;margin:4px 0 0!important;padding:0 12px!important;box-sizing:border-box!important;font:700 16px system-ui!important;background:#e7faf3!important;color:#10261f!important;-webkit-text-fill-color:#10261f!important;border:2px solid #5fd3ac!important;border-radius:10px!important;appearance:none!important;-webkit-appearance:none!important;pointer-events:auto!important}
    html.ts-turdeg.tk-ops form:not(#_t):not(#_u) tr td[data-tk-col] select{background-image:linear-gradient(45deg,transparent 50%,#10261f 50%),linear-gradient(135deg,#10261f 50%,transparent 50%)!important;background-position:calc(100% - 17px) 55%,calc(100% - 12px) 55%!important;background-size:5px 5px!important;background-repeat:no-repeat!important}
    html.ts-turdeg.tk-ops form:not(#_t):not(#_u) tr td[data-tk-col] select:focus{outline:3px solid #9be6c6!important;outline-offset:1px}
    html.tk-ops.ts-ops-page form :is(.page-container,.page-content-wrapper,.page-content,.container,.container-fluid,.main-content,.content-wrapper,.row,.panel,.portlet,.portlet-body,.panel-body,[data-ts-shell]):not([data-tk-box],[data-tk-grid]){
      margin:0!important;padding:0!important;float:none!important;min-width:0!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;background:#17191d!important;color:#e3ecf6!important;border:0!important;min-height:0!important;height:auto!important}
    html.tk-ops.ts-ops-page form [data-tk-box]{background:#232b33!important;max-width:100%!important;box-sizing:border-box!important}
    html.tk-ops.ts-ops-page form :is(.RadGrid,.rgDataDiv,.rgHeaderDiv){max-width:100%!important;width:100%!important;box-sizing:border-box!important;background:#20272e!important;min-width:0!important}
    html.tk-ops.ts-ops-page form :is(.rgNoRecords,.rgNoRecords td,[data-tk-empty],.rgGroupHeader td){background:#242e36!important;color:#c4dfed!important;white-space:normal!important;font:600 14px/1.5 system-ui!important;padding:9px!important;box-sizing:border-box}
    html.tk-ops.ts-ops-page form [data-tk-action]{margin:4px 0!important;max-width:100%!important;box-sizing:border-box!important}
    @media(max-width:1000px){
      html.tk-ops.ts-ops-page form :is(.RadGrid,.rgDataDiv,.rgMasterTable,[data-tk-grid]){height:auto!important;max-height:none!important;overflow:visible!important;min-width:0!important}
      html.tk-ops.ts-ops-page form .rgHeaderDiv:has([data-tk-static-heading]):not(:has(input,button,a,select)){display:none!important}
      html.tk-ops.ts-ops-page form :is(table[data-tk-box],table[data-tk-box]>tbody,table[data-ts-shell]:not([hidden],[style*='display:none' i],[style*='display: none' i]),table[data-ts-shell]>tbody,table[data-ts-shell]>tbody>tr:not([hidden],[style*='display:none' i],[style*='display: none' i]),table[data-ts-shell]>tbody>tr>td:not([hidden],[style*='display:none' i],[style*='display: none' i])):not([data-tk-record],[data-tk-col],[data-tk-filtered],[data-tk-static-heading],[data-tk-grid]){display:block!important;min-width:0!important;width:100%!important;max-width:100%!important;box-sizing:border-box}
      html.tk-ops.ts-ops-page form [data-tk-grid] tr[data-tk-record]:not([data-tk-filtered]){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:1px!important;background:#424953!important}
      html.tk-ops.ts-ops-page form [data-tk-grid] tr[data-tk-filtered]{display:none!important}
      html.tk-ops.ts-ops-page form [data-tk-grid] tr[data-tk-record]>td[data-tk-col]{display:block!important;width:auto!important;max-width:100%!important;word-break:normal!important;overflow-wrap:break-word!important;white-space:normal!important;min-width:0!important;padding:10px!important}
      html.tk-ops.ts-ops-page form [data-tk-grid] td[data-tk-col]::before{white-space:normal!important;word-break:normal!important;overflow-wrap:normal!important;font:700 12px/1.4 system-ui!important;color:#acd5f5!important}
      html.tk-ops.ts-ops-page form td[data-tk-wide]{grid-column:1/-1!important}
      html.tk-ops.ts-ops-page form td[data-tk-col] :is(select,input:not([type=checkbox])){max-width:100%!important;min-width:0!important}
      html.tk-ops.ts-ops-page form :is(.rtbUL,.rtbItem,.rtbWrap,.rtbText){white-space:normal!important;float:none!important;width:auto!important;min-height:0!important;line-height:1.4!important}
      html.tk-ops.ts-ops-page form .rtbUL{display:grid!important;grid-template-columns:minmax(0,1fr);gap:4px;padding:5px!important}
      html.tk-ops.ts-ops-page form .rtbItem [data-tk-action]{width:100%!important}
      html.tk-ops.ts-ops-page form [data-tk-grid] :is(.rgGroupHeader,.rgGroupHeader>td,.rgNoRecords,.rgNoRecords>td){display:block!important;width:100%!important;max-width:100%!important;box-sizing:border-box}
      html.tk-ops.ts-ops-page form [data-tk-grid] tr[data-tk-static-heading]{display:none!important}
    }
    html.tk-ops.ts-outgoing,html.tk-ops.ts-outgoing body,html.tk-ops.ts-outgoing form{
      height:auto!important;max-height:none!important;min-width:0!important;overflow:visible!important;touch-action:auto!important}
    html.tk-ops.ts-outgoing form :is([data-ts-shell],[data-tk-box]):not(.RadComboBox,.RadPicker){
      position:static!important;float:none!important;height:auto!important;max-height:none!important;overflow:visible!important;max-width:100%!important;box-sizing:border-box!important;background:#202c31!important;color:#ecf8f5!important;border-color:#354e4b!important}
    html.tk-ops.ts-outgoing form :is([data-tk-box],[data-ts-shell])> :is(label,span,b,td):not(.rtbText,.rcbArrowCell){background:transparent!important;color:#c6e7db!important}
    html.tk-ops.ts-outgoing form [data-tk-action]{white-space:normal!important;min-height:44px!important;line-height:1.3!important;align-items:center!important;justify-content:center!important}
    html.tk-ops.ts-outgoing form [data-tk-action=query]{color:#0f302a!important;background:#9fe4c9!important}
    html.tk-ops.ts-outgoing form input[type=checkbox]{accent-color:#7de0b9;vertical-align:middle;margin:7px!important}
    html.tk-ops.ts-outgoing form input[type=checkbox]+label{display:inline-block;line-height:38px!important;padding-right:6px}
    @media(max-width:1000px){
      html.tk-ops.ts-outgoing form :is(.rgDataDiv,.RadGrid,.rgHeaderDiv,[data-tk-grid],[data-tk-grid]>tbody){width:100%!important;min-width:0!important;overflow:visible!important;max-height:none!important;height:auto!important;touch-action:auto!important}
      html.tk-ops.ts-outgoing form :is(table[data-tk-box],table[data-ts-shell])>tbody>tr:not([hidden],[style*="display:none" i],[style*="display: none" i])>td:not([hidden],[style*="display:none" i],[style*="display: none" i]){
        position:static!important;width:100%!important;display:block!important;height:auto!important;min-width:0!important;padding:3px 5px!important;white-space:normal!important;overflow-wrap:break-word!important;box-sizing:border-box!important;background:#202c31!important;color:#caf2e2!important}
      html.tk-ops.ts-outgoing form :is([data-tk-action],input[type=text]:not(.rcbInput),input:not([type]),select){width:100%!important;min-width:0!important;box-sizing:border-box!important;max-width:100%!important;margin:4px 0!important}
      html.tk-ops.ts-outgoing form :is(.RadToolBar,.rtbOuter,.rtbMiddle,.rtbInner,.rtbUL,.rtbItem){float:none!important;width:100%!important;max-width:100%!important;height:auto!important;overflow:visible!important;box-sizing:border-box!important}
      html.tk-ops.ts-outgoing form [data-tk-grid] tr[data-tk-record]{margin:9px 0!important;border:1px solid #395650!important;border-radius:12px!important;overflow:hidden}
      html.tk-ops.ts-outgoing form [data-tk-grid] tr[data-tk-record]>td[data-tk-col]{white-space:normal!important;overflow-wrap:anywhere!important;padding:9px!important}
      html.tk-ops.ts-outgoing form [data-tk-grid] tr[data-tk-record]>td[data-tk-col]::before{content:attr(data-tk-col);display:block;color:#9fe4c9!important;margin-bottom:4px}
    }
  }
  #ts-board,#ts-next{display:none!important}
  @media screen{
    /* Transfer listeleri: yalnız sayfa kayar. Sitenin kutuları ve kendi dokunma kaydırıcısı parmağı tutmasın. */
    html.tk-ops:is(.ts-incoming,.ts-sent){height:auto!important;max-height:none!important;overflow-x:hidden!important;overflow-y:auto!important;position:static!important;touch-action:auto!important}
    html.tk-ops:is(.ts-incoming,.ts-sent) body,html.tk-ops:is(.ts-incoming,.ts-sent) body form,html.tk-ops:is(.ts-incoming,.ts-sent) form :is([data-ts-shell],.RadGrid,.rgDataDiv,.rgMasterTable,[data-tk-grid],[data-tk-grid]>tbody):not(#tk-ops){
      height:auto!important;max-height:none!important;overflow:visible!important;position:static!important;touch-action:auto!important}
    html.tk-ops:is(.ts-incoming,.ts-sent) form [data-tk-grid] :is(tr,td,input[type=checkbox]){touch-action:pan-y pinch-zoom!important}
    html.tk-ops.ts-incoming #ts-board #ts-accept-all{background:#9be6c6!important;color:#112c24!important;border-color:#9be6c6!important;min-height:46px!important}
    html.tk-ops.ts-incoming #ts-board #ts-accept-all:disabled{opacity:.55}
    html.tk-ops.ts-desk #ts-board{display:grid!important;flex:1 1 100%;min-width:0;gap:10px;margin-top:6px;color:#bcd6d0;font:600 14px system-ui}
    #ts-board .ts-line,#ts-flags,#ts-states{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
    #ts-board :is(strong,input,button){min-width:0;box-sizing:border-box}
    #ts-board button,#ts-board input,html.tk-ops.ts-desk #ts-next{background:#233137!important;color:#e5f6f3!important;border:1px solid #40585c!important;border-radius:10px!important;min-height:43px!important;padding:8px 12px!important;font:700 14px system-ui!important;cursor:pointer}
    #ts-board input{background:#101619!important;font:16px system-ui!important;flex:1 1 135px;cursor:text}
    #ts-board #ts-list,#ts-board button[aria-pressed=true],html.tk-ops.ts-desk #ts-next{background:#9be6c6!important;color:#112c24!important;border-color:#9be6c6!important}
    #ts-board #ts-list{flex:1}
    #ts-board #ts-flags button{font-size:13px!important;min-height:36px!important;padding:5px 9px!important}
    html.tk-ops #ts-board strong{flex:1;color:#b9d6d0!important;font:650 14px system-ui!important}
    #ts-board #ts-states button{flex:1 1 65px;min-height:48px!important;padding:5px!important;font-size:13px!important}
    #ts-board #ts-more{min-height:34px!important;font-size:13px!important}
html.tk-ops.ts-desk.ts-sent:not(.ts-expanded) form [data-ts-sent-list]:not(#ts-board),html.tk-ops.ts-desk #ts-board .ts-line:not(:has(>:not([hidden]))),html.tk-ops.ts-desk #ts-board #ts-message:empty{display:none!important}
html.tk-ops.ts-desk.ts-sent.ts-expanded form [data-ts-sent-list]:not(#ts-board){width:100%!important;background:#9be6c6!important;color:#112c24!important;min-height:46px!important}
html.tk-ops.ts-desk #ts-board #ts-filter:has(+[hidden]){flex:1}
html.tk-ops.ts-desk #ts-board #ts-flags{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:6px}
html.tk-ops.ts-desk #ts-board #ts-flags button{min-height:42px!important;padding:6px 4px!important}
html.tk-ops.ts-desk #ts-board #ts-flags button[aria-pressed=true]{background:#274a40!important;color:#b5f5db!important;border-color:#70c9a5!important}
html.tk-ops.ts-desk #ts-board #ts-flags button[aria-pressed=true]::before{content:'✓ '}
html.tk-ops.ts-desk.ts-malzeme #ts-board #ts-flags{display:flex;flex-wrap:nowrap;gap:3px;overflow-x:auto;scrollbar-width:none}
html.tk-ops.ts-desk.ts-malzeme #ts-board #ts-flags::-webkit-scrollbar{display:none}
html.tk-ops.ts-desk.ts-malzeme #ts-board #ts-flags button{flex:1 0 auto;min-height:34px!important;padding:3px 4px!important;border-radius:8px!important;font:700 11.5px/1 system-ui!important;white-space:nowrap}
html.tk-ops.ts-desk.ts-malzeme #ts-board #ts-flags button[aria-pressed=true]{box-shadow:inset 0 -3px 0 #70c9a5!important}
html.tk-ops.ts-desk.ts-malzeme #ts-board #ts-flags button[aria-pressed=true]::before{content:none}
html.tk-ops.ts-desk #ts-board #ts-states{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
html.tk-ops.ts-desk #ts-board #ts-uyari{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
html.tk-ops.ts-desk #ts-board #ts-dun#ts-dun{margin:0!important;min-height:42px!important;padding:5px 6px!important;border-radius:11px!important;border:2px solid #f59e0b!important;background:#78350f!important;color:#fff7e6!important;-webkit-text-fill-color:#fff7e6!important;font:850 13.5px/1.2 system-ui!important;letter-spacing:.01em;white-space:nowrap!important}
html.tk-ops.ts-desk #ts-board #ts-dun#ts-dun[aria-pressed=true]{background:#f59e0b!important;color:#1c1204!important;-webkit-text-fill-color:#1c1204!important}
html.tk-ops.ts-desk #ts-board #ts-eski#ts-eski{margin:0!important;min-height:42px!important;padding:5px 6px!important;border-radius:11px!important;border:2px solid #ef4444!important;background:#7f1d1d!important;color:#fff1f1!important;-webkit-text-fill-color:#fff1f1!important;font:850 13.5px/1.2 system-ui!important;letter-spacing:.01em;white-space:nowrap!important}
html.tk-ops.ts-desk #ts-board #ts-eski#ts-eski[aria-pressed=true]{background:#ef4444!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
html.tk-ops .ts-age.ts-age{display:inline-block;margin:4px 0 0 6px;padding:2px 8px;border-radius:7px;background:#334155!important;color:#e2e8f0!important;-webkit-text-fill-color:#e2e8f0!important;font:800 11px/1.4 system-ui!important;white-space:nowrap}
html.tk-ops .ts-age.ts-age[data-old="1"]{background:#b45309!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
html.tk-ops .ts-age.ts-age[data-old="2"]{background:#dc2626!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
html.tk-ops.ts-malzeme form:not(#_t):not(#_u) tr[data-ts-card]>td[data-ts-role=name][data-tk-col]{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:4px 6px!important}
html.tk-ops .ts-tags.ts-tags{display:inline-flex!important;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:4px 6px;margin-left:6px;vertical-align:1px}
html.tk-ops td[data-ts-role=name]>.ts-tags.ts-tags{margin-left:auto}
html.tk-ops .ts-tags.ts-tags>.ts-age.ts-age,html.tk-ops .ts-tags.ts-tags>.ts-bank-tag.ts-bank-tag{margin:0}
html.tk-ops .ts-son3.ts-son3.ts-son3{color:#ff8a5c!important;-webkit-text-fill-color:#ff8a5c!important;background:#ff7a4524!important;border-radius:4px;padding:0 2px}
html[data-ts-theme=light].tk-ops .ts-son3.ts-son3.ts-son3{color:#b93a0a!important;-webkit-text-fill-color:#b93a0a!important}
html.tk-ops.ts-desk #ts-board #ts-defter{margin:0;color:#c3d5cf!important;font:600 13px/1.45 system-ui!important}
html[data-ts-theme=light].tk-ops.ts-desk #ts-board #ts-defter{color:#43604f!important}
html.tk-ops .ts-bank-tag.ts-bank-tag{display:inline-block;margin:4px 0 0 6px;padding:2px 8px;border-radius:7px;background:var(--bk)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:800 11px/1.4 system-ui!important;vertical-align:1px;white-space:nowrap}
html.tk-ops.ts-desk #ts-board #ts-states button{white-space:pre-line!important;line-height:1.45!important;font-variant-numeric:tabular-nums!important}
html.tk-ops.ts-desk #ts-board #ts-states button[aria-pressed=false][data-state=supheli]{color:#ffcf89!important}
html.tk-ops.ts-desk #ts-board #ts-states button[aria-pressed=false][data-state=arizali]{color:#ffaaa7!important}
    #ts-message:not(:empty){text-align:center;border:1px dashed #45605c;border-radius:14px;background:#20292e;padding:22px 8px}
    html.tk-ops.ts-desk #ts-board :is([hidden],div:empty),html.tk-ops.ts-desk #tk-ops output:empty{display:none!important}
    html.tk-ops.ts-desk #ts-next{display:block!important;position:fixed;z-index:2147483000;bottom:calc(10px + env(safe-area-inset-bottom));right:max(10px,50% - 540px);width:min(390px,100% - 152px);padding:6px!important;box-shadow:0 3px 15px #0006}
    html.tk-ops.ts-desk #ts-ops-switch{left:max(8px,50% - 540px);transform:none;padding:0 9px}
    html.tk-ops.ts-desk #ts-next:disabled,#ts-board button:disabled{background:#30443f!important;color:#adc1bb!important;border-color:#41564f!important;cursor:default}
    html.tk-ops.ts-desk.ts-ops-page form{padding-bottom:calc(90px + env(safe-area-inset-bottom))!important}
    html.tk-ops.ts-desk:not(.ts-expanded) form [data-ts-filter]:not(#ts-board),
    html.tk-ops.ts-desk form :is([data-ts-proxy],[data-ts-crumb],.rgNoRecords,[data-tk-empty],tr[data-tk-filtered],.rgHeaderDiv:not(:has(input,button,select)),tr[data-tk-static-heading],.rgCommandRow:has([data-ts-proxy]):not(:has(input:not([data-ts-proxy]),button:not([data-ts-proxy]),a:not([data-ts-proxy])))):not(#ts-board),
    html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=blank]:not(:has(img,svg,[onclick])):not(#ts-board),
    html.tk-ops.ts-desk:not(.ts-details) form tr[data-ts-card] td[data-ts-role=extra]:not(#ts-board){display:none!important}
    html.tk-ops.ts-cards.ts-ops-page form :is(.RadGrid,.rgDataDiv,table[data-tk-grid],table[data-tk-grid]>tbody){display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;overflow:visible!important;height:auto!important;background:transparent!important;border:0!important}
    html.tk-ops.ts-cards form table[data-tk-grid]>colgroup{display:none!important}
    html.tk-ops.ts-cards.ts-ops-page form [data-tk-grid] tr[data-ts-card]:not([data-tk-filtered]){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:5px 8px!important;padding:12px!important;margin:0 0 10px!important;width:100%!important;box-sizing:border-box!important;border:1px solid #3c5054!important;border-left:4px solid #68968b!important;border-radius:14px!important;background:#212b30!important;height:auto!important;position:relative}
    html.tk-ops.ts-cards.ts-ops-page form [data-tk-grid] tr[data-ts-card]:has(input:checked):not([data-tk-filtered]){background:#193832!important;border-color:#89ebc2!important}
    html.tk-ops.ts-cards.ts-ops-page form [data-tk-grid] tr[data-ts-card]>td[data-tk-col][data-ts-role]{display:block!important;grid-column:auto!important;order:4;background:transparent!important;border:0!important;color:#eaf5f1!important;width:auto!important;min-width:0!important;min-height:0!important;height:auto!important;padding:3px!important;white-space:normal!important;overflow-wrap:anywhere!important;font:600 14px/1.35 system-ui!important;text-align:left!important}
    html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role]:not(#ts-board)::before{content:attr(data-tk-col);display:block!important;color:#a6c8c1!important;font:600 12px/1.4 system-ui!important;margin:0!important}
    html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=name]:not(#ts-board){grid-column:1/-1!important;order:0;font-size:17px!important;color:#a4f3d4!important;padding-right:0!important}
    html.tk-ops.ts-cards form tr[data-ts-card] td:is([data-ts-role=name],[data-ts-role=check]):not(#ts-board)::before{display:none!important}
    html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=serial]:not(#ts-board){order:1;grid-column:1/-1!important;font-size:16px!important;letter-spacing:.3px;padding-right:0!important}


    html.tk-ops.ts-cards form tr[data-ts-card] td:is([data-ts-role=saglam],[data-ts-role=supheli],[data-ts-role=arizali]):not(#ts-board){order:2;background:#28473e!important;border-radius:7px!important;padding:6px 9px!important}
    html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=supheli]:not(#ts-board){background:#50432d!important}
    html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=arizali]:not(#ts-board){background:#553337!important}
    html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=extra]{order:6}
    html.tk-ops.ts-cards form .rgGroupHeader td{border:0!important;border-radius:8px;color:#b3dcca!important}

    html.tk-ops.ts-cards form tr[data-ts-card]:is([hidden],[style*="display:none" i],[style*="display: none" i]):not(#ts-board){display:none!important}
    html.tk-ops.ts-cards form :is(.rgHeaderDiv,.rgCommandRow,.rtbUL,.RadToolBar,.rgMasterTable,.rgGroupHeader){background:#1d282e!important;border-color:#36484a!important}
    html.tk-ops.ts-stock-ui :is(.RadComboBoxDropDown,.rcbScroll,.rcbList,.rcbItem,.rcbHeader,.rcbFooter,.rcbEmptyMessage){background:#1b282e!important;color:#e1f4ee!important;border-color:#415b5c!important;font:600 15px/1.4 system-ui!important;color-scheme:dark}
    html.tk-ops.ts-stock-ui :is(.RadComboBoxDropDown,.rcbSlide) :is(.rcbList li,.rcbItem,.rcbHovered,.rcbSelected){padding:11px 12px!important;white-space:normal!important;border-bottom:1px solid #364748!important;cursor:pointer}
    html.tk-ops.ts-stock-ui :is(.RadComboBoxDropDown,.rcbSlide) :is(li:hover,.rcbHovered,.rcbSelected){background:#9ce8c9!important;color:#142e28!important}
    html.tk-ops.ts-stock-ui form :is(select,option){color-scheme:dark;background:#18292a!important;color:#dcf5ee!important}
  }
  #ts-pick,#ts-send,[data-ts-find]{display:none!important}
  @media screen{
    html.tk-ops.ts-assign.ts-ops-page form{padding-bottom:calc(88px + env(safe-area-inset-bottom))!important}
    html.tk-ops.ts-assign.ts-ops-page form :is([data-ts-original],[data-ts-crumb],[data-ts-bar],[data-tk-static-heading]):not(#ts-pick),
    html.tk-ops.ts-assign #tk-ops output:empty,html.tk-ops.ts-assign form option[data-ts-miss]{display:none!important}
    html.tk-ops.ts-assign form #ts-eklenen{grid-column:1/-1;display:flex;align-items:center;gap:10px;margin:0;padding:10px 12px;border-radius:14px;background:var(--c-tu,#4a3719);color:var(--c-tut,#ffd49a);font:600 14px/1.35 system-ui}html.tk-ops.ts-assign form #ts-eklenen span{flex:1;min-width:0;color:inherit!important}html.tk-ops.ts-assign form #ts-eklenen button[hidden]{display:none!important}
    html.tk-ops.ts-assign form #ts-pick{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 8px;margin:14px 0 8px;align-items:center}
    html.tk-ops.ts-assign #ts-pick strong{font:750 16px system-ui;color:#b7eedb;grid-column:1/-1}
    html.tk-ops.ts-assign #ts-pick div{grid-column:1/-1}
    html.tk-ops.ts-assign #ts-pick button,html.tk-ops.ts-assign #ts-send{border:1px solid #42665d!important;border-radius:11px!important;background:#213634!important;color:#a2ebcf!important;font:750 14px system-ui!important;min-height:46px!important;cursor:pointer}
    html.tk-ops.ts-assign #ts-pick>button:nth-child(2),html.tk-ops.ts-assign #ts-send{background:#98e6c6!important;color:#102e26!important}
    html.tk-ops.ts-assign #ts-pick div button{color:#ffaaa4!important;background:transparent!important;border-color:#684746!important;min-height:36px!important;font-size:13px!important;margin-right:8px!important;padding:0 12px!important}
    html.tk-ops.ts-assign #ts-send:not([hidden]){display:block!important;position:fixed;bottom:calc(10px + env(safe-area-inset-bottom));right:max(10px,50% - 540px);width:min( calc(100% - 158px),380px);z-index:2147483000;box-shadow:0 4px 18px #0006}
    html.tk-ops.ts-assign #ts-ops-switch{left:max(10px,50% - 540px);transform:none;padding:0 10px}
    html.tk-ops.ts-assign #ts-send:disabled,html.tk-ops.ts-assign #ts-pick button:disabled{background:#32413f!important;color:#b2c3bf!important;cursor:default}
    html.tk-ops.ts-assign form [data-ts-find]{display:block!important;width:100%!important;box-sizing:border-box;min-height:42px;border:1px solid #497569;background:#152321;color:#effff9;padding:8px;border-radius:9px;font:16px system-ui}
    html.tk-ops.ts-assign form :is(.RadComboBox td,.RadComboBox .rcbInput,select){background:#142522!important;color:#dcfff0!important}
    html.tk-ops.ts-assign form [data-tk-grid] td[data-tk-empty]{text-align:center;background:#20302f!important;border:1px dashed #466b60!important;border-radius:12px;padding:24px 10px!important;color:#bfdbd1!important}
    @media(max-width:1000px){
      html.tk-ops.ts-assign.ts-ops-page form table[data-tk-grid],html.tk-ops.ts-assign form table[data-tk-grid]>tbody{display:block!important;width:100%!important;border:0!important;background:transparent!important}
      html.tk-ops.ts-assign form table[data-tk-grid]>colgroup{display:none!important}
      html.tk-ops.ts-assign.ts-ops-page form [data-tk-grid] tr[data-tk-record]>td[data-tk-col]{background:#20302f!important;font:600 15px/1.4 system-ui!important;color:#effff9!important;border:none!important}
      html.tk-ops.ts-assign form [data-tk-grid] tr[data-tk-record]>td[data-tk-col]:first-child{box-shadow:inset 3px 0 #98e6c6}
    }
  }
@media screen{
html.tk-ops.ts-ops-page #tk-ops{position:relative!important;top:auto!important;max-width:920px;margin:0 auto!important;background:#171c21!important;padding:12px!important;border-bottom:1px solid #344950!important}
html.tk-ops.ts-ops-page #tk-ops>div>strong{color:#a8eed2!important;font:780 19px system-ui!important}
html.tk-ops.ts-ops-page form{max-width:920px!important;margin-inline:auto!important;box-sizing:border-box!important;padding-inline:10px!important}
html.tk-ops.ts-ops-page body :is(.page-breadcrumb,.breadcrumb,.page-bar,.page-header-top,.page-title,.navbar-header,[data-ts-crumb]):not(:has(input:not([type=hidden]),[role=alert],select,textarea,button:not(.navbar-toggle))):not(#tk-ops),
html.tk-ops.ts-ops-page form :is([data-ts-void],[data-tk-static-heading],tr[data-tk-filtered],[data-ts-empty-group]):not(#tk-ops),
html.tk-ops.ts-ops-page:not(.ts-expanded) form [data-ts-remnant]:not(#tk-ops),html.tk-ops.ts-ops-page #ts-board [hidden],html.tk-ops.ts-ops-page #ts-next[hidden],#ts-dispatch-count[hidden],html:not(.tk-ops) #ts-dispatch-count{display:none!important}
html.tk-ops.ts-ops-page form :is([data-ts-shell],fieldset,.controls-items-panel,.controls-panel,.RadInput):not(#tk-ops){box-sizing:border-box!important;max-width:100%!important;min-width:0!important;background:#191f25!important;border-color:#32454b!important;color:#dfebf1!important;height:auto!important}
html.tk-ops.ts-ops-page form [data-tk-box]:not(#tk-ops){width:100%!important;border:1px solid #354950!important;padding:9px!important;border-radius:13px!important;background:#202b32!important;margin:5px 0!important}
html.tk-ops.ts-ops-page form :is(input[type=text],input:not([type]),input[type=tel],textarea,select,.RadInput input.riTextBox,.rcbInput):not(#tk-ops):not([type=hidden]){
color:#f0f6fc!important;background:#131e25!important;border:1px solid #43565e!important;min-width:0!important;width:100%!important;max-width:100%!important;min-height:43px!important;box-sizing:border-box!important;border-radius:10px!important;padding:8px 10px!important;font:600 15px/1.35 system-ui!important}
html.tk-ops.ts-ops-page form :is(.RadInput,.RadComboBox,.rcbTable):not(#tk-ops){width:100%!important;max-width:100%!important}
html.tk-ops.ts-ops-page form :is(.RadInput,.RadComboBox) td:not(#tk-ops){background:#18252c!important;color:#edf6f5!important}
html.tk-ops.ts-ops-page form :is(textarea):not(#tk-ops){min-height:85px!important}
html.tk-ops.ts-ops-page form [data-tk-action]:not(#tk-ops){min-height:44px!important;box-sizing:border-box!important;white-space:normal!important;border-radius:11px!important;margin:5px 0!important}
html.tk-ops.ts-ops-page form [data-tk-action=query]:not(#tk-ops){background:#a1cafa!important;color:#102a45!important}
html.tk-ops.ts-ops-page form [data-tk-action=commit]:not(#tk-ops){background:#98e4c5!important;color:#112d25!important}
html.tk-ops.ts-ops-page form :is([data-dispatch-action],[data-tk-action=query]):not(#tk-ops):not(.rtbWrap){width:100%!important}
html.tk-ops.ts-ops-page :is(.rcbSlide,.RadComboBoxDropDown,.rcbScroll,.rcbList,.rcbList li):not(#tk-ops){background:#1d2a33!important;color:#ebf4fb!important;border-color:#3a5058!important;height:auto!important;min-height:0!important;max-width:100vw!important}
html.tk-ops.ts-ops-page :is(.RadComboBoxDropDown,.rcbScroll):not(#tk-ops){max-height:min(40vh,310px)!important;overflow-y:auto!important;border-radius:10px!important}
html.tk-ops.ts-ops-page .rcbList li:is(.rcbSelected,.rcbHovered,:hover):not(#tk-ops){background:#94e2c0!important;color:#152f29!important}
html.tk-ops.ts-ops-page :is(.RadGrid,.rgDataDiv,.rgHeaderDiv):not(#tk-ops){height:auto!important;min-height:0!important;max-height:none!important;max-width:100%!important;overflow-x:auto!important;background:transparent!important;border:0!important}
html.tk-ops.ts-ops-page form table:not([data-tk-grid]).rgMasterTable{table-layout:auto!important;min-width:max-content!important}
html.tk-ops.ts-ops-page form table:not([data-tk-grid]).rgMasterTable :is(td,th){white-space:nowrap!important;overflow-wrap:normal!important;word-break:normal!important}
html.tk-ops.ts-cards form [data-tk-grid]>tbody>tr.rgGroupHeader:not(#tk-ops){display:flex!important;align-items:center!important;gap:6px!important;margin:4px 0 8px!important;background:#263a43!important;border-radius:10px!important;min-height:0!important;height:auto!important}
html.tk-ops.ts-cards form [data-tk-grid]>tbody>tr.rgGroupHeader>td:not(#tk-ops){display:block!important;height:auto!important;min-height:0!important;width:auto!important;max-width:100%!important;background:transparent!important;color:#c2e7fa!important;padding:7px!important;border:0!important;font:700 14px/1.4 system-ui!important}
html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=code]:not(#tk-ops){order:2;grid-column:1!important;overflow-wrap:anywhere!important}
html.tk-ops.ts-cards form tr[data-ts-card] td:is([data-ts-role=saglam],[data-ts-role=supheli],[data-ts-role=arizali]):not(#tk-ops){justify-self:end;align-self:center;font-size:13px!important;grid-column:2!important;display:inline-flex!important;gap:5px;align-items:center;white-space:nowrap!important;padding:5px 9px!important}
html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:not(#tk-ops){grid-column:1/-1!important;order:10;position:relative!important;display:grid!important;align-items:center;cursor:pointer;min-height:46px!important;background:#293f4c!important;border:1px solid #527181!important;border-radius:11px!important;margin-top:4px!important}
html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:not(#tk-ops)::after{content:attr(data-pick);display:block;text-align:center;font:750 15px system-ui;color:#e4f3ff;pointer-events:none}
html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:has(input:checked):not(#tk-ops){background:#9ee6c6!important;border-color:#9ee6c6!important}
html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:has(input:checked):not(#tk-ops)::after{content:"✓ Seçildi · Seçimi kaldır";color:#112f25}
html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:focus-within{outline:2px solid #a8cfff;outline-offset:2px}
html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:has(input:disabled){opacity:.5}
html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:not(#tk-ops) input[type=checkbox]{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;opacity:0!important;cursor:pointer!important;margin:0!important;max-width:none!important;z-index:1}
html.tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check] span{position:static!important}
html[data-ts-theme=light].tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:not(#tk-ops){background:#fff!important;border:2px solid #2f8f6b!important}
html[data-ts-theme=light].tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:not(#tk-ops)::after{color:#1f6f53!important;font-weight:800}
html[data-ts-theme=light].tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:has(input:checked):not(#tk-ops){background:#16a34a!important;border-color:#15803d!important}
html[data-ts-theme=light].tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:has(input:checked):not(#tk-ops)::after{content:"✓ Seçildi · Kaldırmak için dokun";color:#fff!important}
html[data-ts-theme=light].tk-ops.ts-cards.ts-ops-page form [data-tk-grid] tr[data-ts-card]:has(input:checked):not([data-tk-filtered]):not(#tk-ops){background:#e7f8ef!important;border:2px solid #16a34a!important;box-shadow:0 0 0 3px rgba(22,163,74,.18)!important}
html[data-ts-theme=light].tk-ops.ts-cards.ts-ops-page form [data-tk-grid] tr[data-ts-card]:has(input:checked):not(#tk-ops) td:not([data-ts-role=check]){background:transparent!important;color:#17302a!important}
html[data-ts-theme=light].tk-ops.ts-cards form [data-tk-grid]>tbody>tr.rgGroupHeader:not(#tk-ops){background:#e3efea!important}
html[data-ts-theme=light].tk-ops.ts-cards form [data-tk-grid]>tbody>tr.rgGroupHeader>td:not(#tk-ops){color:#1f4f40!important}
html[data-ts-theme=light].tk-ops.ts-cards.ts-ops-page form :is(.RadGrid,.rgDataDiv,.rgMasterTable,.rgHeaderDiv,.rgCommandRow,[data-tk-box],table[data-tk-grid],table[data-tk-grid]>tbody):not(#tk-ops){background:transparent!important;border-color:#c6dbd2!important}
html[data-ts-theme=light].tk-ops.ts-cards.ts-ops-page form [data-tk-grid] tr[data-ts-card]:not(#tk-ops){background:#fff!important;border-color:#c6dbd2!important}
html[data-ts-theme=light].tk-ops.ts-cards.ts-ops-page form [data-tk-grid] tr[data-ts-card]>td[data-ts-role]:not([data-ts-role=check]):not(#tk-ops){color:#17302a!important;-webkit-text-fill-color:#17302a!important}
html[data-ts-theme=light].tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role]:not(#tk-ops)::before{color:#4d6b60!important;-webkit-text-fill-color:#4d6b60!important}
html[data-ts-theme=light].tk-ops.ts-cards.ts-ops-page form [data-tk-grid] tr[data-ts-card]>td[data-ts-role=name]:not(#tk-ops){color:#1f6f53!important;-webkit-text-fill-color:#1f6f53!important}
html[data-ts-theme=light].tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=saglam]:not(#tk-ops){background:#e3f4ec!important}
html[data-ts-theme=light].tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=supheli]:not(#tk-ops){background:#fbefd9!important}
html[data-ts-theme=light].tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=arizali]:not(#tk-ops){background:#fbe2e2!important}
html:not([data-ts-theme=light]).tk-ops.ts-cards form tr[data-ts-card] td[data-ts-role=check]:has(input:checked):not(#tk-ops)::after{content:"✓ Seçildi · Kaldırmak için dokun"}
html.tk-ops.ts-ops-page #ts-next[data-reject]{background:#ffb2ab!important;color:#3d171b!important}
html.tk-ops.ts-ops-page #ts-next:disabled{opacity:.55!important}
html.tk-ops.ts-ops-page #ts-board #ts-search>input:only-child{grid-column:1/-1!important;width:100%!important}
html.tk-ops.ts-ops-page #ts-dispatch-count{border:1px solid #43625c;border-radius:14px;padding:18px 10px;text-align:center;font:750 19px system-ui;color:#a6e8cc;background:#1c332f;margin:12px 0}
html.tk-ops.ts-ops-page form [data-dispatch-card] h2.tdk-dispatch-title{display:none!important}
html.tk-ops.ts-ops-page form [data-ts-summary-grid]:not(#tk-ops){position:absolute!important;inset:auto!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;pointer-events:none!important}
html.tk-ops.ts-ops-page [data-ts-summary-row]:not(#tk-ops){position:absolute!important;clip-path:inset(50%)!important;height:1px!important;overflow:hidden!important;width:1px!important;pointer-events:none!important}
html.tk-ops.ts-ops-page [data-ts-bank]{border-left:4px solid var(--bank)!important}
html.tk-ops.ts-ops-page .rcbList li[data-ts-bank]{border-inline-start:5px solid var(--bank)!important}
html.tk-ops.ts-ops-page form :is(button,input,textarea,select):focus-visible{outline:2px solid #93d8bd!important;outline-offset:2px}
}
  /* Stok transferi: durum şeridi, stok türü, adet */
  [data-ts-adim],.ts-turler,#ts-durum{display:none!important}
  @media screen{
html.tk-ops #tk-ops #ts-durum:not([hidden]){--d:#fbbf24;--y:#1c1204;display:flex!important;flex:1 0 100%;align-items:center;gap:12px;box-sizing:border-box;margin:6px 0 2px;padding:14px;border-radius:14px;background:var(--d)!important;color:var(--y)!important}
html.tk-ops #tk-ops #ts-durum[data-d=ok]{--d:#15803d;--y:#fff}
html.tk-ops #tk-ops #ts-durum[data-d=bad]{--d:#c81e1e;--y:#fff}
html.tk-ops #tk-ops #ts-durum[data-d=busy]{--d:#1d4ed8;--y:#fff}
html.tk-ops #tk-ops #ts-durum[data-d=other]{--d:#c2410c;--y:#fff}
#ts-durum :is(p,b,span){margin:0!important;display:block!important;color:var(--y)!important;-webkit-text-fill-color:var(--y)!important;background:transparent!important}
#ts-durum p{flex:1 1 auto;min-width:0}
#ts-durum b{font:900 20px/1.2 system-ui!important;letter-spacing:.01em}
#ts-durum span{margin-top:3px!important;font:650 14px/1.4 system-ui!important;overflow-wrap:anywhere}
#ts-durum i{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--y)!important;color:var(--d)!important;-webkit-text-fill-color:var(--d)!important;font:900 24px/1 system-ui!important}
#ts-durum i::before{content:"!"}#ts-durum[data-d=ok] i::before{content:"✓"}#ts-durum[data-d=bad] i::before{content:"✕"}#ts-durum[data-d=busy] i::before{content:"…"}#ts-durum[data-d=other] i::before{content:"?"}
html.tk-ops.ts-cards.ts-ops-page form:not(#_t):not(#_u):not(#_v):not(#_w) [data-tk-grid] tr[data-ts-card]>td[data-ts-cift]{display:none!important}
html.tk-ops.ts-ops-page form [data-ts-tur=saglam]{--tur:#fff;--turyazi:#17302a}
html.tk-ops.ts-ops-page form [data-ts-tur=arizali]{--tur:#c81e1e;--turyazi:#fff}
html.tk-ops.ts-ops-page form [data-ts-tur=supheli]{--tur:#fbbf24;--turyazi:#1c1204}
html.tk-ops.ts-cards.ts-ops-page form:not(#_t):not(#_u):not(#_v):not(#_w) [data-tk-grid] tr[data-ts-card][data-ts-tur]:not(#tk-ops){border-left:7px solid var(--tur)!important}
html[data-ts-theme=light].tk-ops.ts-cards.ts-ops-page form:not(#_t):not(#_u):not(#_v):not(#_w) [data-tk-grid] tr[data-ts-card][data-ts-tur=saglam]:not(#tk-ops){border-left-color:#c6dbd2!important}
html.tk-ops.ts-cards.ts-ops-page form:not(#_t):not(#_u):not(#_v) [data-tk-grid]>tbody>tr.rgGroupHeader[data-ts-tur]:not(#tk-ops){background:var(--tur)!important;border:1px solid #00000026!important}
html.tk-ops.ts-cards.ts-ops-page form:not(#_t):not(#_u):not(#_v) [data-tk-grid]>tbody>tr.rgGroupHeader[data-ts-tur]>td:not(#tk-ops),html.tk-ops.ts-cards.ts-ops-page form:not(#_t):not(#_u):not(#_v) [data-tk-grid]>tbody>tr.rgGroupHeader[data-ts-tur]>td:not(#tk-ops) :is(p,span,div){color:var(--turyazi)!important;-webkit-text-fill-color:var(--turyazi)!important;font-weight:800!important}
html.tk-ops.ts-cards.ts-ops-page form:not(#_t):not(#_u):not(#_v):not(#_w) [data-tk-grid] tr[data-ts-card]>td[data-ts-tur-ad][data-ts-sabit]{font-size:0!important}
html.tk-ops.ts-cards.ts-ops-page form:not(#_t):not(#_u):not(#_v):not(#_w) [data-tk-grid] tr[data-ts-card]>td[data-ts-tur-ad][data-ts-sabit]>*{display:none!important}
html.tk-ops.ts-cards.ts-ops-page form:not(#_t):not(#_u):not(#_v):not(#_w) [data-tk-grid] tr[data-ts-card]>td[data-ts-tur-ad][data-ts-sabit]::after{content:attr(data-ts-tur-ad);display:inline-block;margin-top:5px;padding:7px 16px;border-radius:999px;border:1px solid #00000033;background:var(--tur);color:var(--turyazi);-webkit-text-fill-color:var(--turyazi);font:850 16px/1.2 system-ui}
html.tk-ops.ts-cards.ts-ops-page form:not(#_t):not(#_u):not(#_v):not(#_w) [data-tk-grid] tr[data-ts-card]>td[data-ts-tur-ad]:not([data-ts-sabit]) :is(select,.RadComboBox,.rcbInput){background:var(--tur)!important;color:var(--turyazi)!important;-webkit-text-fill-color:var(--turyazi)!important;font-weight:800!important}
[data-ts-adim="-1"]::before{content:"−"}[data-ts-adim="1"]::before{content:"+"}
  }
  @media print{#ts-ops-switch{display:none!important}}`;
  if(assign)style.textContent+=`@media screen{
html.tk-ops.ts-cards.ts-assign form:not(#_t):not(#_u):not(#_v) [data-tk-grid]>tbody>tr.rgGroupHeader:not(#tk-ops){margin:3px 0 6px!important;border-radius:8px!important}
html.tk-ops.ts-cards.ts-assign form:not(#_t):not(#_u):not(#_v) [data-tk-grid]>tbody>tr.rgGroupHeader>td:not(#tk-ops){padding:3px 8px!important;font-size:13px!important;line-height:1.35!important}
html.tk-ops.ts-cards.ts-assign form:not(#_t):not(#_u):not(#_v) tr.rgGroupHeader :is(.rgCollapse,.rgExpand):not(#tk-ops){min-height:20px!important;height:20px!important;min-width:20px!important;padding:0!important;margin:0!important}
html.tk-ops.ts-cards.ts-assign form:not(#_t):not(#_u):not(#_v) tr.rgGroupHeader p:not(#tk-ops){margin:0!important;padding:0!important}
  }`;
  if(assign){
    const f='html.tk-ops.ts-assign.ts-ops-page form:not(#_t):not(#_u):not(#_v):not(#_w):not(#_x)',k=f.replace('.ts-assign','.ts-assign.ts-cards')+' [data-tk-grid] tr[data-ts-card]',light='html[data-ts-theme=light]';
    style.textContent+=`@media screen{
${f} [data-ts-depo=kap]{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:3px 8px!important;width:100%!important;box-sizing:border-box!important;margin:0 0 10px!important;padding:0!important;border:0!important;background:transparent!important}
${f} [data-ts-depo=ic]{display:contents!important}
${f} [data-ts-depo=bos]{display:none!important}
${f} [data-ts-depo=satir]{display:table!important;flex:1 1 100%!important}
${f} :is([data-ts-depo=kap],[data-ts-depo=ic])>*{order:6}
${f} [data-ts-depo=ic]>[data-ts-find]{flex:1 1 100%!important}
${f} :is([data-ts-depo=me],[data-ts-depo=mk],[data-ts-depo=he],[data-ts-depo=hk]){box-sizing:border-box!important;min-width:0!important;max-width:none!important;width:auto!important;margin:0!important;float:none!important}
${f} [data-ts-depo=me]{order:1;flex:0 0 calc(33% - 4px)!important}
${f} [data-ts-depo=he]{order:2;flex:0 0 calc(67% - 5px)!important}
${f} [data-ts-depo=mk]{order:3;flex:0 0 calc(33% - 4px)!important}
${f} [data-ts-depo=hk]{order:4;flex:0 0 calc(67% - 5px)!important}
${f} :is([data-ts-depo=me],[data-ts-depo=he]){display:block!important;padding:0 2px!important;border:0!important;background:transparent!important;color:#a6c8c1!important;font:650 12px/1.4 system-ui!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
${f} select[data-ts-depo=mk],${f} [data-ts-depo=mk] .rcbInput{font:600 13px system-ui!important;color:#b9cfc7!important;-webkit-text-fill-color:#b9cfc7!important;text-overflow:ellipsis!important;padding-left:8px!important;padding-right:2px!important}
${f} [data-ts-depo=mk] .rcbArrowCell,${f} [data-ts-depo=mk] .rcbArrowCell a{width:20px!important;min-width:0!important;background-position:center!important}
${light}${f.slice(4)} :is([data-ts-depo=me],[data-ts-depo=he]){color:#4d6b60!important}
${light}${f.slice(4)} select[data-ts-depo=mk],${light}${f.slice(4)} [data-ts-depo=mk] .rcbInput{color:#4d6b60!important;-webkit-text-fill-color:#4d6b60!important}
${k}:not([data-tk-filtered]){display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:6px 8px!important;padding:9px 10px!important;margin:0 0 8px!important;border-radius:12px!important}
${k}>td[data-ts-role]{padding:0!important;flex:1 1 40%!important}
${k}:not([data-tk-filtered])::before{content:"";display:block!important;order:2;flex:0 0 100%;height:0;margin:-6px 0 0}
${k}>td:is([data-ts-role=name],[data-ts-role=code]){order:0!important;flex:1 1 55%!important;font-size:16px!important;line-height:1.25!important}
${k}>td[data-ts-role=name]{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:3px 6px!important}
${k}>td:is([data-ts-role=code],[data-ts-tur-ad],[data-ts-adet],[data-ts-sil])::before{display:none!important}
${k}>td[data-ts-tur-ad]{order:1!important;flex:0 0 auto!important}
${k}>td[data-ts-tur-ad][data-ts-sabit]::after{margin:0;padding:3px 11px;font:850 13px/1.35 system-ui}
${k}>td[data-ts-role=serial]{order:2!important;flex:1 1 100%!important;font-size:15px!important}
${k}>td[data-ts-role=serial]::before{content:"Seri ";display:inline!important}
${k}>td[data-ts-adet]{order:3!important;flex:0 0 auto!important;display:grid!important;grid-template-columns:36px 54px 36px!important;gap:5px!important;align-items:center!important}
${k}>td[data-ts-adet][data-ts-tek]{grid-template-columns:54px!important}
${k}>td[data-ts-adet][data-ts-tek]>button[data-ts-adim]{display:none!important}
${k}>td[data-ts-adet]>:not([data-ts-adim],input){min-width:0!important;width:100%!important;background:transparent!important}
${k}>td[data-ts-adet] input{box-sizing:border-box!important;min-width:0!important;width:100%!important;height:38px!important;min-height:38px!important;padding:0 2px!important;border:0!important;border-radius:10px!important;background:#98e6c6!important;color:#0d2a21!important;-webkit-text-fill-color:#0d2a21!important;opacity:1!important;text-align:center!important;font:900 22px/1 system-ui!important}
${k}>td[data-ts-adet]>button[data-ts-adim]{position:relative;display:grid!important;place-items:center;width:36px!important;min-width:36px!important;height:36px!important;min-height:36px!important;margin:0!important;padding:0!important;border:1px solid #58747d!important;border-radius:10px!important;background:#2b3a41!important;color:#e5f6f3!important;-webkit-text-fill-color:#e5f6f3!important;font:800 21px/1 system-ui!important;cursor:pointer;touch-action:manipulation}
${k}>td[data-ts-adet]>button[data-ts-adim]::after{content:"";position:absolute;inset:-5px -2px -5px -5px}
${k}>td[data-ts-adet]>button[data-ts-adim]:disabled{opacity:.45;cursor:default}
${k}>td[data-ts-stokta]{order:4!important;flex:1 1 38px!important;font:800 13px/1.3 system-ui!important}
${k}>td[data-ts-stokta]::before{content:"stok ";display:inline!important;font:650 12px/1.3 system-ui!important}
${k}>td[data-ts-sil]{order:6!important;flex:0 0 auto!important;height:36px!important;font-size:0!important}
${k}>td[data-ts-sil=""]{display:none!important}
${k}>td[data-ts-sil=var]{position:relative!important;display:flex!important;align-items:center!important;box-sizing:border-box!important;padding:0 10px!important;border:1px solid #7a4a4a!important;border-radius:10px!important;background:#3a2527!important}
${k}>td[data-ts-sil=var]::after{content:"Sil"!important;display:block!important;padding-left:22px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ffaaa4' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3'/%3E%3C/svg%3E") left center/17px 17px no-repeat;color:#ffaaa4;-webkit-text-fill-color:#ffaaa4;font:750 13.5px/20px system-ui;pointer-events:none}
${k}>td[data-ts-sil=var] *{font-size:0!important}
${k}>td[data-ts-sil=var] :is(a,button,input:not([type=hidden]),img){position:absolute!important;inset:-5px -3px!important;box-sizing:border-box!important;display:block!important;width:calc(100% + 6px)!important;height:calc(100% + 10px)!important;min-width:0!important;min-height:0!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;opacity:0!important;cursor:pointer}
${k}>td[data-ts-sil=var]:has(:active){background:#552d30!important}
${k}>td[data-ts-sil=var]:has(:focus-visible){outline:3px solid #a9c7ff!important;outline-offset:2px}
${k}>td[data-ts-role=check]{box-shadow:none!important;order:7!important;flex:0 0 auto!important;min-height:36px!important;height:36px!important;margin:0!important;padding:0 12px!important;border-radius:10px!important;border-width:1px!important}
${k}>td[data-ts-role=check]::after{content:"Seç"!important;font:750 13.5px/1 system-ui!important}
${k}>td[data-ts-role=check]:has(input:checked)::after{content:"✓ Seçili"!important}
${k}>td[data-ts-role=check] input[type=checkbox]{inset:-5px!important;width:calc(100% + 10px)!important;height:calc(100% + 10px)!important}
${k}>td[data-ts-result]{order:8!important;flex:1 1 100%!important;margin:0!important;padding:4px 9px!important;border-radius:8px!important;font:700 13px/1.4 system-ui!important}
${k}>td[data-ts-result]::before{content:"Sonuç: "!important;display:inline!important}
${k}[data-ts-donus]>td:is([data-ts-role=name],[data-ts-role=code]){flex:1 1 100%!important}
${k}[data-ts-donus]>td[data-ts-role=serial]{order:1!important}
${k}[data-ts-donus]>td[data-ts-tur-ad]{order:2!important}
${k}[data-ts-donus]>td[data-ts-tur-ad][data-ts-sabit]::after{padding:10px 13px;border-radius:10px;font:850 14px/1.3 system-ui}
${k}[data-ts-donus]>td[data-ts-yeni]{order:3!important;flex:1 1 150px!important;display:flex!important;align-items:center!important;gap:8px!important;width:auto!important}
${k}[data-ts-donus]>td[data-ts-yeni]::before{content:"→"!important;display:block!important;margin:0!important;color:#98e6c6!important;font:800 18px/1 system-ui!important}
${k}[data-ts-donus]>td[data-ts-yeni]>:not(.ts-turler){display:none!important}
${k}[data-ts-donus]::before{order:4!important}
${k}[data-ts-donus]>td[data-ts-adet]{order:5!important}
${k}[data-ts-donus]>td[data-ts-stokta]{order:6!important}
${k}[data-ts-donus]>td[data-ts-sil]{order:7!important}
${k}[data-ts-donus]>td[data-ts-role=check]{order:8!important}
${k}[data-ts-donus]>td[data-ts-result]{order:9!important}
${k} .ts-turler{display:flex!important;flex:1 1 auto;flex-wrap:wrap;gap:8px;min-width:0}
${k} .ts-turler button{--r:#c3d3d8;--z:#c3d3d8;--k:#17302a;flex:1 1 76px;box-sizing:border-box;min-width:0;min-height:44px;margin:0;padding:0 5px;white-space:nowrap;border:1.5px solid var(--r)!important;border-radius:10px!important;background:transparent!important;color:var(--r)!important;-webkit-text-fill-color:var(--r)!important;font:800 14px/1.2 system-ui!important;cursor:pointer;touch-action:manipulation}
${k} .ts-turler button[data-yeni=saglam]{--r:#fff;--z:#fff}
${k} .ts-turler button[data-yeni=arizali]{--r:#ff9c98;--z:#c81e1e;--k:#fff}
${k} .ts-turler button[data-yeni=supheli]{--r:#fbbf24;--z:#fbbf24;--k:#1c1204}
${k} .ts-turler button[aria-pressed=true]{border-color:var(--z)!important;background:var(--z)!important;color:var(--k)!important;-webkit-text-fill-color:var(--k)!important;box-shadow:0 0 0 2px #171d20,0 0 0 5px #98e6c6}
${k} .ts-turler button[aria-pressed=true]::before{content:"✓ "}
${k} .ts-turler button:disabled{opacity:.55;cursor:default}
${k} .ts-turler button:focus-visible{outline:3px solid #a9c7ff!important;outline-offset:3px}
@media(max-width:350px){${k}:not([data-tk-filtered]){gap:6px!important}
${k}>td[data-ts-adet]:not([data-ts-tek]){grid-template-columns:32px 44px 32px!important;gap:4px!important}
${k}>td[data-ts-adet]>button[data-ts-adim]{width:32px!important;min-width:32px!important}
${k}>td[data-ts-stokta]{flex-basis:32px!important}
${k}>td[data-ts-sil=var]::after{content:""!important;width:17px;height:20px;padding:0}
${k}>td[data-ts-role=check]:has(input:checked)::after{content:"✓"!important}
${k} .ts-turler{gap:6px}${k} .ts-turler button{flex-basis:70px;font-size:13px!important}}
${light}${k.slice(4)}[data-ts-donus]>td[data-ts-yeni]::before{color:#1f6f53!important}
${light}${k.slice(4)} .ts-turler button{--r:#46606a;--z:#46606a;--k:#fff}
${light}${k.slice(4)} .ts-turler button[data-yeni=saglam]{--r:#17302a;--z:#fff;--k:#17302a}
${light}${k.slice(4)} .ts-turler button[data-yeni=arizali]{--r:#b3261e;--z:#c81e1e;--k:#fff}
${light}${k.slice(4)} .ts-turler button[data-yeni=supheli]{--r:#7a5300;--z:#fbbf24;--k:#1c1204}
${light}${k.slice(4)} .ts-turler button[aria-pressed=true]{box-shadow:0 0 0 2px #fff,0 0 0 5px #1f6f53}
${light}${k.slice(4)}>td[data-ts-adet] input{background:#1f6f53!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
${light}${k.slice(4)}>td[data-ts-adet]>button[data-ts-adim]{background:#fff!important;border-color:#8fb3a4!important;color:#17302a!important;-webkit-text-fill-color:#17302a!important}
${light}${k.slice(4)}>td[data-ts-sil=var]{border-color:#dca9a5!important;background:#fdecea!important}
${light}${k.slice(4)}>td[data-ts-sil=var]:has(:active){background:#f7d3cf!important}
${light}${k.slice(4)}>td[data-ts-sil=var]::after{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23b3261e' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3'/%3E%3C/svg%3E");color:#b3261e;-webkit-text-fill-color:#b3261e}
  }`;
  }
  if(arrival){
    const card='html.tk-ops.ts-cards.ts-incoming:not(.ts-details) form [data-tk-grid] tr[data-ts-card]:not(#tk-ops)';
    style.textContent+=`@media screen{
      html.tk-ops.ts-incoming #tk-ops{padding:7px 10px!important;gap:4px}
      html.tk-ops.ts-incoming #ts-board{margin-top:0;gap:5px}
      html.tk-ops.ts-incoming #ts-board :is(button,input){min-height:38px!important;padding:5px 9px!important}
      html.tk-ops.ts-incoming.ts-cards form [data-tk-grid]>tbody>tr.rgGroupHeader:not(#tk-ops){margin:2px 0 3px!important}
      html.tk-ops.ts-incoming.ts-cards form [data-tk-grid]>tbody>tr.rgGroupHeader>td:not(#tk-ops){padding:3px 6px!important;font-size:13px!important}
      ${card}{grid-template-columns:minmax(0,1fr) auto 55px!important;gap:2px 6px!important;padding:6px 7px!important;margin:0 0 5px!important;border-radius:10px!important}
      ${card}>td[data-ts-role]{grid-column:1/3!important;padding:0!important;font-size:14px!important;line-height:1.3!important}
      ${card}>td[data-ts-role=name]{font-size:15px!important;font-weight:750!important}
      ${card}:has([data-ts-role=name]):has([data-ts-role=serial])>td[data-ts-role=code]{display:none!important}
      ${card}:has([data-ts-role=name])>td[data-ts-role=code]{grid-column:1!important;order:1;align-self:center}
      ${card}>td[data-ts-role=code]::before{content:"Kod ";display:inline!important}
      ${card}>td[data-ts-role=serial]{grid-column:1!important;align-self:center;font-variant-numeric:tabular-nums;letter-spacing:0}
      ${card}>td[data-ts-role=serial]::before{display:none!important}
      ${card}>td[data-ts-role=qty]{grid-column:2!important;order:2;align-self:center;text-align:right!important}
      ${card}>td[data-ts-role=qty]::before{content:"Adet ";display:inline!important}
      ${card}>td[data-ts-role=check]{grid-column:3!important;grid-row:1/3!important;min-height:44px!important;margin:0!important;border-radius:9px!important}
      ${card}>td[data-ts-role=check]:has(input:checked)::after{content:"✓ Seçili";font-size:13px}
    }`;
  }
  // Ortak son düzen: tek zemin rengi, iç içe kutu yok, sorgu düğmesi her sayfada aynı açık mavi.
  const ops='html.tk-ops.ts-ops-page:not(#_a):not(#_b):not(#_c)',cam=ops+':not(#_d):not(#_e):not(#_f):not(#_g)';
  style.textContent+=`@media screen{
html.tk-ops.ts-ops-page{--o-card:var(--c-k,#212b30);--o-bd:var(--c-c,#394e59);--o-hd:var(--c-t,#a8eed2)}
${ops}{background:var(--c-bg,#171d20)!important}${ops} body{background:none!important}
${ops} :is(form,#tk-ops){background:transparent!important}
${ops} #tk-ops strong{color:var(--o-hd)!important}
${ops} form :is([data-ts-shell],fieldset,.controls-items-panel,.controls-panel,.RadInput,#wrapper,#page-wrapper,.content-main,.RadAjaxPanel,.nbPanel,#pnlSearch):not([data-tk-box],.RadGrid *,[data-tk-record] *,[data-dispatch-card],[data-dispatch-card] *,[data-ts-term-form],[data-ts-term-row] *){background:transparent!important;box-shadow:none!important}
${ops} form [data-tk-box]:not([data-tk-box] *,[data-dispatch-card] *){background:var(--o-card)!important;border:1px solid var(--o-bd)!important}
${ops} form [data-tk-box] [data-tk-box]:not([data-dispatch-card] *){background:transparent!important;border:0!important;padding:0!important}
${ops} form [data-ts-nil]{display:none!important}
${ops} #ts-pick strong{color:var(--o-hd)!important}
html[data-ts-theme=light].tk-ops.ts-ops-page:not(#_a):not(#_b):not(#_c) :is(#ts-pick strong,#ts-dispatch-count,#ts-board strong){color:#25785a!important;-webkit-text-fill-color:#25785a!important}
html[data-ts-theme=light].tk-ops.ts-ops-page:not(#_a):not(#_b):not(#_c) form :is(.rcbInput,.riTextBox,input[type=text],select,textarea):not([data-tk-record] *){color:#17332b!important;-webkit-text-fill-color:#17332b!important}
html[data-ts-theme=light].tk-ops.ts-ops-page:not(#_a):not(#_b):not(#_c) :is(#ts-send,#ts-next):disabled{background:#d3e2da!important;color:#43604f!important;-webkit-text-fill-color:#43604f!important;border-color:#b9d0c5!important;opacity:1!important}
${ops} form tr[data-tk-empty]>td{background:var(--o-card)!important;border:0!important;padding:14px!important;text-align:center!important;font:600 13px/1.4 system-ui!important}
${ops} form :is(.controls-panel,.controls-items-panel)[data-tk-box],${ops} form [data-ts-term-form] [data-tk-box]{background:transparent!important;border:0!important;padding:0!important}
${ops} form :is(.controls-panel,.controls-items-panel,label):not(.RadGrid *,[data-dispatch-card] *){font:650 13px/1.4 system-ui!important}
${ops} form .RadComboBox:not(.RadGrid *,[data-dispatch-card] *,[data-ts-term-form] *){background:#131e25!important;border:1px solid var(--o-bd)!important;border-radius:10px!important;overflow:hidden!important;margin:4px 0!important}
html[data-ts-theme=light].tk-ops.ts-ops-page:not(#_a):not(#_b):not(#_c) form .RadComboBox:not(.RadGrid *,[data-dispatch-card] *,[data-ts-term-form] *){background:#fff!important}
${ops} form .RadComboBox:not(.RadGrid *,[data-dispatch-card] *,[data-ts-term-form] *) :is(td,.rcbInput){background-color:transparent!important;border:0!important}
${ops} form .RadComboBox:not(.RadGrid *,[data-dispatch-card] *,[data-ts-term-form] *) .rcbArrowCell{width:40px!important;background:transparent url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='9' fill='none' stroke='%236fae95' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1.5 1.5 7 7l5.5-5.5'/%3E%3C/svg%3E") no-repeat center!important}
${ops} form .RadComboBox:not(.RadGrid *,[data-dispatch-card] *,[data-ts-term-form] *) .rcbArrowCell a{display:block!important;width:40px!important;height:42px!important;background:none!important}
${ops} form :is(input[type=checkbox],input[type=checkbox]+label):not(.RadGrid *,[data-tk-record] *,[data-dispatch-card] *){vertical-align:middle!important}
${ops} form :is([data-tk-action=commit],[data-ts-term-go]):not(.rtbWrap,.RadGrid *,[data-tk-grid] *,[data-dispatch-card] *){width:100%!important}
${ops}.ts-term form .RadComboBox{max-width:calc(100vw - 60px)!important}
${ops} form :is([data-tk-action=query],[data-ts-term-go]),${ops} #ts-list{background:var(--c-ma)!important;color:var(--c-mat)!important;-webkit-text-fill-color:currentColor!important;border-color:transparent!important}
/* Cam görünüm (01'deki ortak renkler): uygulamadaki kart, düğme ve başlık biçimi. */
${cam} #tk-ops{padding:14px 14px 6px!important;border:0!important}
${cam} #tk-ops>div>strong{font:800 24px/1.2 system-ui!important;letter-spacing:-.2px;color:var(--c-t)!important;padding-right:66px}
${cam} #ts-board :is(button,input){background:var(--c-k)!important;color:var(--c-t)!important;-webkit-text-fill-color:currentColor!important;border:1px solid var(--c-c)!important;border-radius:14px!important}
${cam} #ts-board strong{color:var(--c-s)!important;-webkit-text-fill-color:currentColor!important}
${cam} #ts-board #ts-list{background:var(--c-ma)!important;color:var(--c-mat)!important;border-color:transparent!important}
${cam} #ts-board :is(#ts-states button[aria-pressed=true],#ts-accept-all),${cam} :is(#ts-next,#ts-send):not([data-reject]){background:var(--c-m)!important;color:var(--c-md)!important;-webkit-text-fill-color:currentColor!important;border-color:transparent!important}
${cam} #ts-board #ts-states button[aria-pressed=false][data-state=supheli]{color:var(--c-tut)!important}${cam} #ts-board #ts-states button[aria-pressed=false][data-state=arizali]{color:var(--c-kit)!important}
${cam} #ts-board #ts-flags button{border-radius:11px!important;color:var(--c-s)!important}${cam} #ts-board #ts-flags button[aria-pressed=true]{background:var(--c-ye)!important;color:var(--c-yet)!important;border-color:transparent!important;box-shadow:none!important}
${cam} #ts-board #ts-dun[aria-pressed=false]{background:var(--c-tu)!important;color:var(--c-tut)!important;border:1px solid #f59e0b99!important}${cam} #ts-board #ts-eski[aria-pressed=false]{background:var(--c-ki)!important;color:var(--c-kit)!important;border:1px solid #ef444499!important}
${cam} #ts-board #ts-defter{color:var(--c-s)!important}${cam} #ts-message:not(:empty),${cam} #ts-dispatch-count{background:var(--c-k)!important;border:1px dashed var(--c-c)!important;border-radius:18px!important;color:var(--c-s)!important}
${cam} form [data-tk-box]:not([data-tk-box] *,[data-dispatch-card] *,.controls-panel,.controls-items-panel){border-radius:18px!important;padding:12px!important}
${cam}.ts-cards form [data-tk-grid] tr[data-ts-card]:not([data-tk-filtered]){background:var(--c-k)!important;border-top-color:var(--c-c)!important;border-right-color:var(--c-c)!important;border-bottom-color:var(--c-c)!important;border-radius:18px!important;box-shadow:none!important}
${cam}.ts-cards form [data-tk-grid] tr[data-ts-card]:has(input:checked):not([data-tk-filtered]){background:color-mix(in srgb,var(--c-m) 17%,transparent)!important;border-color:var(--c-m)!important}
${cam}.ts-cards form [data-tk-grid] tr[data-ts-card]>td[data-ts-role=name]{color:var(--c-t)!important;-webkit-text-fill-color:currentColor!important}
${cam}.ts-cards form tr[data-ts-card] td[data-ts-role]:not([data-ts-yeni])::before{color:var(--c-s)!important;-webkit-text-fill-color:currentColor!important}
${cam}.ts-cards form tr[data-ts-card] td:is([data-ts-role=saglam],[data-ts-role=supheli],[data-ts-role=arizali]){border-radius:9px!important;background:var(--c-ye)!important;color:var(--c-yet)!important;-webkit-text-fill-color:currentColor!important}
${cam}.ts-cards form tr[data-ts-card] td[data-ts-role=supheli]{background:var(--c-tu)!important;color:var(--c-tut)!important}${cam}.ts-cards form tr[data-ts-card] td[data-ts-role=arizali]{background:var(--c-ki)!important;color:var(--c-kit)!important}
${cam}.ts-cards form tr[data-ts-card] td:is([data-ts-role=saglam],[data-ts-role=supheli],[data-ts-role=arizali])::before{color:inherit!important}
${cam}.ts-cards form tr[data-ts-card] td[data-ts-role=check]{background:var(--c-k2)!important;border:1px solid var(--c-c)!important;border-radius:12px!important}${cam}.ts-cards form tr[data-ts-card] td[data-ts-role=check]::after{color:var(--c-t)!important}
${cam}.ts-cards form tr[data-ts-card] td[data-ts-role=check]:has(input:checked){background:var(--c-m)!important;border-color:transparent!important}${cam}.ts-cards form tr[data-ts-card] td[data-ts-role=check]:has(input:checked)::after{color:var(--c-md)!important}
${cam}.ts-cards form [data-tk-grid]>tbody>tr.rgGroupHeader:not([data-ts-tur]){background:transparent!important}${cam}.ts-cards form [data-tk-grid]>tbody>tr.rgGroupHeader:not([data-ts-tur])>td{color:var(--c-s)!important;-webkit-text-fill-color:currentColor!important}
${cam}.ts-cards form :is(.rgHeaderDiv,.rgCommandRow,.rtbUL,.RadToolBar,.rtbOuter,.rtbMiddle,.rtbInner,.rgMasterTable){background:transparent!important;border-color:transparent!important}
${cam} form :is(input[type=text],input:not([type]),input[type=tel],textarea,select,.RadInput input.riTextBox):not([data-tk-record] *,.rgPager *){background-color:var(--c-in)!important;border-color:var(--c-c)!important;color:var(--c-t)!important;-webkit-text-fill-color:currentColor!important;border-radius:13px!important}
${cam} form [data-tk-action=query]:not(.rtbWrap),${cam} form [data-ts-term-go]{background:var(--c-ma)!important;color:var(--c-mat)!important;-webkit-text-fill-color:currentColor!important;border-radius:14px!important}
${cam} form [data-tk-action=commit]:not(.rtbWrap){background:var(--c-m)!important;color:var(--c-md)!important;-webkit-text-fill-color:currentColor!important;border-radius:14px!important}
${cam} :is(.rcbSlide,.RadComboBoxDropDown,.rcbScroll,.rcbList,.rcbList li:not(.rcbSelected,.rcbHovered)){background:var(--c-ac)!important;color:var(--c-t)!important;border-color:var(--c-c)!important}
${cam} form [data-tk-grid] td[data-tk-col]::before{color:var(--c-s)!important;-webkit-text-fill-color:currentColor!important}
${cam}:not(.ts-cards) form [data-tk-grid] tr[data-tk-record]:not([data-tk-filtered]){background:var(--c-k)!important;border:1px solid var(--c-c)!important;border-radius:18px!important;margin:9px 0!important}
${cam}:not(.ts-cards,.ts-term) form :is(.RadGrid,.rgMasterTable,[data-tk-grid]) td[data-tk-col]:not([data-tk-status]){background:none!important;color:var(--c-t)!important;-webkit-text-fill-color:currentColor!important;border:0!important}
${cam}:not(.ts-cards) form [data-tk-grid]{background:none!important}
${cam} #ts-next:disabled{visibility:hidden}
/* Tür ve stok türü iki eş sıradır: üstten biri, alttan biri seçilir. */
${cam}.ts-malzeme #ts-board #ts-flags{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:7px!important;overflow:visible!important}
${cam}.ts-malzeme #ts-board #ts-flags button{min-height:46px!important;padding:4px 6px!important;border-radius:14px!important;font:700 15px/1.2 system-ui!important;color:var(--c-t)!important}${cam}.ts-malzeme #ts-board #ts-flags button b{margin-left:3px;font-weight:600;color:var(--c-s)}
${cam}.ts-malzeme #ts-board #ts-flags button[aria-pressed=true]{background:var(--c-m)!important;color:var(--c-md)!important}${cam}.ts-malzeme #ts-board #ts-flags button[aria-pressed=true] b{color:inherit}
html[data-ts-theme=light]${cam.slice(4)}.ts-cards form tr[data-ts-card] td[data-ts-role=check]:not(:has(input:checked)){background:#d5efe3!important;border-color:#8cc7ae!important}html[data-ts-theme=light]${cam.slice(4)}.ts-cards form tr[data-ts-card] td[data-ts-role=check]:not(:has(input:checked))::after{color:#14503a!important}
/* Günlük gönderme: okut, kısayol, arama; kartlar tek dokunuşluk kısa satır. "Ayrıntılar" eski uzun kartı açar. */
${cam}.ts-malzeme #ts-board #ts-okut:not([hidden]){display:flex!important;align-items:center;justify-content:center;gap:11px;min-height:60px!important;border-radius:20px!important;background:var(--c-m)!important;color:var(--c-md)!important;border-color:transparent!important;font:750 18px/1.2 system-ui!important}
${cam}.ts-malzeme #ts-board #ts-uyari{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:7px!important}
${cam}.ts-malzeme #ts-board #ts-uyari button{min-height:64px!important;padding:6px 4px!important;border-radius:16px!important;white-space:pre-line!important;font:650 13.5px/1.35 system-ui!important}${cam}.ts-malzeme #ts-board #ts-uyari button::first-line{font-size:22px;font-weight:800}
${cam}.ts-malzeme #ts-board #ts-uyari button[aria-pressed=true]{background:var(--c-m)!important;color:var(--c-md)!important;border-color:transparent!important}
${cam}.ts-malzeme #ts-board :is(#ts-secnot,#ts-defter){margin:0!important;color:var(--c-s)!important;font:600 14px/1.45 system-ui!important}${cam}.ts-malzeme #ts-board #ts-secnot[data-k=yok]{padding:11px 14px!important;border-radius:14px;background:var(--c-tu)!important;color:var(--c-tut)!important}
${cam}.ts-malzeme #ts-board #ts-say{display:flex!important;flex-wrap:nowrap!important}${cam}.ts-malzeme #ts-board #ts-say strong{flex:1;min-width:0}
${cam}.ts-malzeme #ts-board #ts-hepsi{flex:none;min-height:44px!important;padding:6px 15px!important;background:var(--c-ye)!important;color:var(--c-yet)!important;border-color:transparent!important;font:700 15px/1.2 system-ui!important}
${cam}.ts-malzeme #ts-board #ts-arac{flex:none;width:44px;min-height:44px!important;padding:0!important;font:800 20px/1 system-ui!important}
${cam}.ts-malzeme #ts-board #ts-araclar:not([hidden]){display:grid!important;grid-template-columns:repeat(auto-fit,minmax(92px,1fr))!important}${cam}.ts-malzeme #ts-board #ts-araclar button{min-height:44px!important;padding:5px 6px!important;font:650 13.5px/1.2 system-ui!important}
${cam}.ts-malzeme #ts-board [hidden]{display:none!important}
${cam}.ts-malzeme:not(.ts-bos-ac) .ts-age-s.ts-age-s.ts-age-s{display:none!important}
${cam}.ts-malzeme:not(.ts-details) form [data-tk-grid] tr[data-ts-card]:not([data-tk-filtered]){grid-template-columns:minmax(0,1fr) auto 46px!important;grid-auto-rows:auto!important;gap:4px 9px!important;align-items:center!important;align-content:center!important;padding:9px 10px 9px 14px!important;margin:0 0 7px!important;min-height:0!important;cursor:pointer}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card] td[data-ts-role=serial]{grid-column:1!important;grid-row:1!important;font-size:clamp(15px,4.4vw,17px)!important;font-weight:700!important;line-height:1.3!important;white-space:nowrap!important}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card] td:is([data-ts-role=saglam],[data-ts-role=supheli],[data-ts-role=arizali]){grid-column:2!important;grid-row:1!important;font-size:12.500px!important;padding:3px 8px!important}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card]:not([data-ts-noserial]) td:is([data-ts-role=saglam],[data-ts-role=supheli],[data-ts-role=arizali]){font-size:0!important;gap:0!important}${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card]:not([data-ts-noserial]) td:is([data-ts-role=saglam],[data-ts-role=supheli],[data-ts-role=arizali])::before{font-size:12.500px!important}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card] td[data-ts-role=name]{grid-column:1/3!important;grid-row:2!important;font-size:13.500px!important;line-height:1.3!important;font-weight:600!important;gap:4px 6px!important}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card] td[data-ts-role=name]>.ts-tags.ts-tags{margin-left:0!important}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card] td:is([data-ts-role=serial],[data-ts-role=name],[data-ts-role=code])::before{display:none!important}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card]:not([data-ts-noserial]) td[data-ts-role=code]{display:none!important}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card][data-ts-noserial] td[data-ts-role=code]{grid-column:1!important;grid-row:1!important;font-size:14px!important}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card] td[data-ts-role=check]{grid-column:3!important;grid-row:1/3!important;align-self:center!important;justify-self:end!important;place-items:center!important;width:44px!important;min-width:0!important;height:44px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:50%!important;border-width:2px!important}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card] td[data-ts-role=check]::after{content:""!important}
html[data-ts-theme]${cam.slice(4)}.ts-malzeme:not(.ts-details) form tr[data-ts-card] td[data-ts-role=check]:has(input:checked)::after{content:"✓"!important;font:800 22px/1 system-ui!important;color:var(--c-md)!important}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card]:is([data-ts-sor],[data-ts-cikan]) td[data-ts-role=check]{width:auto!important;padding:0 8px!important;border-radius:22px!important;grid-column:2/4!important;z-index:1}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card][data-ts-sor] td[data-ts-role=check]:has(input){background:var(--c-ki)!important;border-color:var(--c-kit)!important}
html[data-ts-theme]${cam.slice(4)}.ts-malzeme:not(.ts-details) form tr[data-ts-card][data-ts-sor] td[data-ts-role=check]:has(input)::after{content:"Çıkar?"!important;font:750 14px/1 system-ui!important;color:var(--c-kit)!important}
html[data-ts-theme]${cam.slice(4)}.ts-malzeme:not(.ts-details) form tr[data-ts-card][data-ts-cikan] td[data-ts-role=check]::after{content:"Geri al"!important;font:750 14px/1 system-ui!important}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card][data-ts-cikan] td:is([data-ts-role=serial],[data-ts-role=name]){opacity:.5}
${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card]:is([data-ts-sor],[data-ts-cikan]) td:is([data-ts-role=saglam],[data-ts-role=supheli],[data-ts-role=arizali]){visibility:hidden}
@media(max-width:350px){${cam}.ts-malzeme:not(.ts-details) form tr[data-ts-card]:is([data-ts-sor],[data-ts-cikan]) td[data-ts-role=check]{padding:0 2px!important}html[data-ts-theme]${cam.slice(4)}.ts-malzeme:not(.ts-details) form tr[data-ts-card]:is([data-ts-sor],[data-ts-cikan]) td[data-ts-role=check]:is(td,#_a)::after{font-size:12.500px!important;letter-spacing:-.2px}}
${cam}.ts-malzeme #ts-board #ts-hepsi[data-ts-sor],${cam} #ts-pick div button[data-ts-sor]{background:var(--c-ki)!important;color:var(--c-kit)!important;border-color:var(--c-kit)!important}
${cam} #ts-giden{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:46px;margin:8px 0;padding:0 14px;border:1px solid var(--c-c);border-radius:14px;background:var(--c-k);color:var(--c-t);font:650 15px/1.2 system-ui;cursor:pointer;-webkit-tap-highlight-color:transparent}${cam} #ts-giden b{color:var(--c-m);font-weight:750}${cam} #ts-giden:active{opacity:.7}${cam} #ts-giden:focus-visible{outline:2px solid var(--c-m)}
/* Kapalı görünümde site kendi açık renkleriyle durur; koyu tema kutuları siyah, yazıları görünmez yapıyordu (kullanıcının fotoğrafı, 2026-12-27). */
html.ts-ops-page:not(.tk-ops):not(#_a){color-scheme:light!important;background:#fff!important;--ts-page:#fff;--ts-panel:#fff;--ts-text:#333;--ts-border:#ccc;--c-m:#1f6b50}
${cam} #ts-pick strong{color:var(--c-t)!important;font-size:17px!important}
${cam} #ts-pick button{border-radius:14px!important;background:var(--c-k)!important;color:var(--c-m)!important;border-color:var(--c-c)!important}${cam} #ts-pick>:is(button:first-child,button[hidden]+button){background:var(--c-m)!important;color:var(--c-md)!important;border-color:transparent!important}
${cam} #ts-pick div button{color:var(--c-kit)!important;background:none!important;border:1px solid var(--c-c)!important;border-radius:11px!important}
${cam}.ts-cards form tr.rgGroupHeader p{margin:0!important}
${cam} :is(#ts-next,#ts-send):not([hidden]){position:fixed!important;inset:auto 12px calc(69px + env(safe-area-inset-bottom,0px))!important;width:auto!important;max-width:466px!important;margin:0 auto!important;min-height:52px!important;border-radius:18px!important;font:780 16px/1.2 system-ui!important;box-shadow:0 8px 22px #0006!important}
${cam}.ts-assign #ts-send:not([hidden]){bottom:calc(65px + var(--ts-cubuk-pay,env(safe-area-inset-bottom,0px)))!important;max-width:440px!important}
${cam} :is(#ts-next,#ts-send):disabled{background:var(--c-ac)!important;color:var(--c-s)!important;border:1px solid var(--c-c)!important;opacity:1!important}
html[data-ts-yaz].tk-ops :is(#ts-next,#ts-send){visibility:hidden}
${cam}:is(.ts-desk,.ts-assign).ts-ops-page form{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))!important}
}`;
  document.head.append(style);if(scoped)tsStripInline();
  const form=document.querySelector('form');

  let selectAll,acceptAll,transferFilter,bulk=false,sending=false,selectionError='';
  const canPick=c=>!c.matches(':disabled,[readonly],[aria-disabled=true]');
  function choices(){
    // Yalnız kartın seçim kutusu. ASP.NET'in seçim için kullandığı __doPostBack korunur.
    return [...form.querySelectorAll('tr[data-ts-card]:not([data-tk-filtered])')].map(row=>
      [...row.querySelectorAll('td[data-ts-role=check] input[type=checkbox]')].find(c=>{
        const col=norm(c.closest('td').dataset.tkCol);
        return /^(sec|secim|seciminiz)$/.test(col)||!/sil|kabul|reddet|onayla/.test(norm(c.id+' '+c.name+' '+col));
      })).filter(Boolean);
  }
  function transferBusy(){
    return pending||window.Sys?.WebForms?.PageRequestManager?.getInstance?.()?.get_isInAsyncPostBack?.()||
      [...form.querySelectorAll('.RadAjaxLoadingPanel,[aria-busy=true]')].some(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
  }
  function acceptTransfers(){
    if(sending||transferBusy()||footer.disabled||!root.classList.contains('tk-ops'))return;
    sending=true;refreshBoard();
    // Sitenin onayı ve sonuçları korunur. Kabul hiçbir zaman otomatik tekrarlanmaz.
    try{footer.source.click();}finally{setTimeout(()=>{sending=false;refreshBoard();},1000);}
  }
  const stepKey='ts-incoming-step:'+file;
  async function selectTransfers(accept,step){
    if(bulk||sending||transferBusy()||!root.classList.contains('tk-ops'))return;
    paint();
    if(accept?acceptAll.hidden||acceptAll.disabled:selectAll.disabled)return;
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    const signature=boxes=>JSON.stringify(boxes.map(c=>{
      const row=c.closest('tr');
      return [row.dataset.group,...[...row.cells].filter(td=>td.dataset.tsRole!=='check'&&norm(td.dataset.tkCol)!=='islemsonucu').map(td=>td.textContent.trim())];
    }));
    let boxes=choices();
    const original=signature(boxes),check=step?step.check:accept||!boxes.filter(canPick).every(c=>c.checked);
    const missing=()=>boxes.filter(c=>c.checked!==check&&(accept||canPick(c)));
    const fail='Seçim tamamlanamadı. Kabul gönderilmedi. Listeyi kontrol et.';
    selectionError='';bulk=true;refreshBoard();
    try{
      // Tam sayfa POST olursa yalnız aynı sekme ve aynı liste için seçim adımını sürdür.
      // Satır bilgileri saklanmaz. Kabul isteği için devam kaydı oluşturulmaz.
      let listId='';
      if(form.method==='post'&&!transferFilter.value&&crypto.subtle){
        const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(location.href+original));
        listId=btoa(String.fromCharCode(...new Uint8Array(hash)));
      }
      if(step&&(!listId||listId!==step.listId||boxes[step.index]?.checked!==check||missing().length>=step.left)){
        selectionError=fail;return;
      }
      // Bir kutu aynı belgenin tamamını seçebilir. Her yanıttan sonra yeni tabloyu oku.
      for(let rest=missing();rest.length;rest=missing()){
        const box=rest[0],index=boxes.indexOf(box);
        if(selectionError||!canPick(box)||!box.isConnected){selectionError=fail;break;}
        let post=false;
        const submitted=e=>{post=!!box.name&&e.formData.get('__EVENTTARGET')===box.name;};
        const leaving=()=>{
          if(!post||!listId||selectionError||form.action!==location.href)return;
          sessionStorage.setItem(stepKey,JSON.stringify({listId,index,left:rest.length,check,accept,time:Date.now()}));
        };
        form.addEventListener('formdata',submitted);
        window.addEventListener('pagehide',leaving);
        try{
          box.click();
          await sleep(150);
          for(let t=0;t<200&&(post&&box.isConnected||transferBusy())&&!selectionError;t++)await sleep(80);
        }finally{
          form.removeEventListener('formdata',submitted);
          window.removeEventListener('pagehide',leaving);
        }
        if(selectionError||post&&box.isConnected||transferBusy()||!root.classList.contains('tk-ops')){selectionError||=fail;break;}
        paint();boxes=choices();
        if(signature(boxes)!==original||boxes[index].checked!==check||missing().length>=rest.length){
          selectionError=fail;break;
        }
      }
    }catch{selectionError=fail;}finally{bulk=false;refreshBoard();}
    if(accept&&!selectionError){
      if(acceptAll.hidden||acceptAll.disabled||footer.disabled||!boxes.every(c=>c.checked)){
        selectionError=fail;refreshBoard();return;
      }
      acceptTransfers();
    }
  }
  if(transfer){
    const tools=document.createElement('div');tools.className='tk-transfer';
    tools.innerHTML='<input type="search" placeholder="Seri, malzeme veya depo ara" aria-label="Transferlerde ara">'+(sent?'':'<button type="button">Hepsini seç</button>');
    header.append(tools);transferFilter=tools.firstChild;selectAll=sent?null:tools.lastChild;
    if(selectAll)selectAll.onclick=()=>selectTransfers(false);
    // RadGrid'in kendi dokunma kaydırıcısı kartlarda sayfanın kaymasını engellemesin.
    if(form)form.addEventListener('touchmove',e=>{
      if(root.classList.contains('tk-ops')&&e.target.closest('[data-tk-grid]'))e.stopPropagation();
    },{capture:true,passive:true});
    if(arrival&&form){
      form.addEventListener('click',e=>{
        if(!root.classList.contains('tk-ops'))return;
        if(bulk&&e.isTrusted&&e.target.closest('[data-tk-grid],[data-tk-action]')){e.preventDefault();e.stopImmediatePropagation();return;}
        if(!bulk)selectionError='';
      },true);
    }
  }
  const NOT_DEPOT='.RadGrid,.RadToolBar,[data-tk-grid],#ts-pick,.rcbSlide,.RadComboBoxDropDown';
  // Mevcut ve Hedef Depo kutuları, önlerindeki yazıdan bulunur.
  function depots(form){
    const label=el=>{
      const w=document.createTreeWalker(form,NodeFilter.SHOW_TEXT);w.currentNode=el;
      for(let n;n=w.previousNode();){
        if(n.parentElement.closest('.RadComboBox,select,'+NOT_DEPOT))return null;
        if(norm(n.data).length>3&&!n.parentElement.closest('script,style'))return n;
      }
      return null;
    };
    const all=[...form.querySelectorAll('.RadComboBox,select')].filter(e=>!e.closest(NOT_DEPOT)&&!e.parentElement.closest('.RadComboBox')).map(box=>({box,et:label(box)})).filter(x=>x.et);
    return{from:all.find(x=>/^mevcutdepo/.test(norm(x.et.data))),to:all.find(x=>/^hedefdepo/.test(norm(x.et.data)))};
  }
  // Mevcut Depo solda küçük, Hedef Depo sağda geniş. Sitenin kutuları aynı kalır, yalnız ortak kapları tek satır olur.
  // Yan yana gelmezlerse işaretler geri alınır ve eski alt alta görünüm kalır.
  let depotOff=false;
  function unpairDepots(form){
    for(const k of form.querySelectorAll('[data-ts-depo=kap]'))if(k.dataset.tsKap!==undefined)k.replaceWith(...k.childNodes);
    form.querySelectorAll('[data-ts-depo]').forEach(n=>{delete n.dataset.tsDepo;});
  }
  function pairDepots(form){
    if(!assign||depotOff)return;
    const old=form.querySelector('[data-ts-depo=kap]');
    if(old){
      if(old.querySelector('[data-ts-depo=mk]')&&old.querySelector('[data-ts-depo=hk]'))return;
      unpairDepots(form);
    }
    const {from,to}=depots(form);if(!from||!to)return;
    const four=[from.et,from.box,to.et,to.box];
    let kap=from.box.parentElement;while(kap!==form&&!four.every(n=>kap.contains(n)))kap=kap.parentElement;
    const top=n=>{while(n.parentNode!==kap)n=n.parentNode;return n;};
    const kids=[...kap.childNodes],at=four.map(n=>kids.indexOf(top(n))),range=kids.slice(Math.min(...at),Math.max(...at)+1);
    if(range.some(n=>n.contains(document.activeElement)))return;
    if(range.some(n=>n.nodeType===1&&(n.matches('.RadGrid,.RadToolBar,[data-tk-grid],iframe')||n.querySelector('.RadGrid,.RadToolBar,[data-tk-grid],iframe')))){depotOff=true;return;}
    if(!/^(TABLE|THEAD|TBODY|TR)$/.test(kap.tagName)){
      const w=document.createElement('div');w.dataset.tsKap='';w.style.display='contents';range[0].before(w);w.append(...range);kap=w;
    }
    const tag=(t,box)=>{
      const p=t.parentElement;if(p!==kap&&!p.childElementCount&&!p.contains(box))return p;
      const e=document.createElement('span');t.before(e);e.append(t);return e;
    };
    const keep=new Map([[tag(from.et,from.box),'me'],[from.box,'mk'],[tag(to.et,to.box),'he'],[to.box,'hk']]);
    const walk=n=>{for(let x of [...n.childNodes]){
      if(x.nodeType===3&&x.data.trim()){const e=document.createElement('span');x.before(e);e.append(x);x=e;}
      if(x.nodeType!==1)continue;
      if(keep.has(x))x.dataset.tsDepo=keep.get(x);
      else if([...keep.keys()].some(k=>x.contains(k))){x.dataset.tsDepo='ic';walk(x);}
      else if(/^[\s:*]*$/.test(x.textContent)&&!x.matches('input:not([type=hidden]),button,img')&&!x.querySelector('input:not([type=hidden]),select,button,img,a'))x.dataset.tsDepo='bos';
      else x.dataset.tsDepo=x.tagName==='TR'&&x.cells[0]&&getComputedStyle(x.cells[0]).display==='table-cell'?'satir':'ek';
    }};
    kap.dataset.tsDepo='kap';walk(kap);
    const a=from.box.getBoundingClientRect(),b=to.box.getBoundingClientRect();
    if(b.width&&(Math.abs(a.top-b.top)>12||a.right>b.left+1||b.right>innerWidth+1||b.width<a.width)){depotOff=true;unpairDepots(form);}
  }
  // Stok transferinde hedef depo boşsa 0778 Güneşli seçilir. Dolu seçime dokunulmaz; "Tüm Depolar" işaretliyken veya kaynak zaten Güneşli ise seçilmez.
  let depotWait=0;
  function defaultDepot(form){
    if(file!=='stockassign'||pending)return;
    const HOME=/^0778(?!\d)|gunesli\W*oper/,plain=NOT_DEPOT,{from:f,to:t}=depots(form),box=t?.box,from=f?.box;
    const text=e=>(e.tagName==='SELECT'?e.selectedOptions[0]?.text:e.querySelector('.rcbInput')?.value)||'';
    if(!box||!/^(seciniz.*)?$/.test(norm(text(box)))||(from&&HOME.test(authFold(text(from)).trim()))||box.contains(document.activeElement))return;
    if([...form.querySelectorAll('input[type=checkbox]:checked')].some(c=>!c.closest(plain)&&/tumdepolar/.test(norm(c.id+' '+(c.labels?.[0]||c.parentElement).textContent))))return;
    let pick=null;
    if(box.tagName==='SELECT'){
      const o=[...box.options].find(o=>HOME.test(authFold(o.text).trim()));
      if(o)pick=()=>{box.value=o.value;box.dispatchEvent(new Event('change',{bubbles:true}));};
    }else{
      const c=window.$find?.(box.id),items=c?.get_items?.();
      if(!items){if(depotWait++<20)setTimeout(()=>{if(form.isConnected)defaultDepot(form);},250);return;}
      for(let i=0;i<items.get_count()&&!pick;i++){const x=items.getItem(i);if(HOME.test(authFold(x.get_text()).trim()))pick=()=>x.select();}
    }
    if(!pick)return;
    // Site seçimi geri alırsa sonsuz denemeye girmesin: dakikada en çok iki kez.
    let g={t:0,n:0};try{g=JSON.parse(sessionStorage.getItem('ts-hedef-depo'))||g;}catch{}
    if(Date.now()-g.t>60000)g={t:Date.now(),n:0};
    if(++g.n>2)return;
    try{sessionStorage.setItem('ts-hedef-depo',JSON.stringify(g));}catch{return;}
    pick();
  }
  function paintAssign(form){
    if(!assign||!root.classList.contains('tk-ops'))return;
    root.classList.add('ts-assign');
    defaultDepot(form);pairDepots(form);
    const grid=form.querySelector('table[data-tk-grid]:has([data-tk-record],[data-tk-empty])')||form.querySelector('table.rgMasterTable,table[data-tk-grid]');
    const anchor=grid?.closest('.RadGrid')||grid||form.querySelector('.RadGrid');
    const controls=[...form.querySelectorAll('[data-tk-action]')];
    const action=re=>controls.find(b=>re.test(norm(b.value||b.textContent||b.title)));
    const add=action(/^stoktanmalzemeekle$/),send=action(/^sapa?gonder$/);
    const remove=action(/^secil.*sil$/),clear=action(/^listeyitemizle$/);
    const disabled=b=>!b||pending||!!b.closest(':disabled,.rtbDisabled,.rtbItemDisabled,[aria-disabled=true],[hidden]');
    for(const el of form.querySelectorAll('td,div,span,section,nav')){
      if(el.childElementCount>6||el.closest('.RadGrid,.RadComboBox,.RadToolBar,#ts-pick')||el.querySelector('button,input,select,iframe'))continue;
      if(/^(stoktransferekranidetay|teknoseras[a-z0-9]+)$/.test(norm(el.textContent)))el.dataset.tsCrumb='';
    }
    if(!anchor||!add){
      document.getElementById('ts-pick')?.remove();
      // Telerik pencere dönüşünde önce araçları, sonra tabloyu yenileyebilir.
      const sap=document.getElementById('ts-send');
      if(sap){sap.disabled=true;sap.onclick=null;}
      form.querySelectorAll('[data-ts-original],[data-ts-bar]').forEach(n=>{delete n.dataset.tsOriginal;delete n.dataset.tsBar;});
      return;
    }
    let pick=document.getElementById('ts-pick');
    if(!pick){
      pick=document.createElement('section');pick.id='ts-pick';
      pick.innerHTML='<button type="button">Cihazları okut</button><button type="button">＋ Malzeme ekle</button><strong>Malzemeler</strong><div><button type="button">Seçilileri sil</button><button type="button">Listeyi temizle</button></div>';
      anchor.before(pick);
    }
    if(pick.nextElementSibling!==anchor)anchor.before(pick);
    const [scan,plus,del,reset]=pick.querySelectorAll('button');
    // Stok listesi kamerayla açılır; okutulanlar orada seçilir (okutBekle).
    const empty=!!anchor.querySelector('[data-tk-empty],.rgNoRecords')&&!anchor.querySelector('[data-tk-record]');
    function bind(btn,source){
      btn.hidden=!source;
      btn.disabled=disabled(source);
      btn.onclick=()=>{if(!btn.disabled&&source?.isConnected&&!disabled(source)){if(source===add)ekleGit();source.click();}};
      if(source)(source.closest('.rtbItem')||source).dataset.tsOriginal='';
    }
    const ekleGit=()=>{try{localStorage.setItem(EKLE,JSON.stringify({once:listede(),n:0,t:Date.now()}));}catch{}ekleNot('');};
    bind(plus,add);bind(del,remove);bind(reset,clear);
    // Toplu silme tek dokunuşla olmaz: ilk dokunuş kaç malzemenin gideceğini sorar.
    for(const [b,ad,say] of [[del,'Seçilileri sil',()=>form.querySelectorAll('td[data-ts-role=check] input[type=checkbox]:checked').length],[reset,'Listeyi temizle',()=>form.querySelectorAll('tr[data-tk-record]').length]]){
      const git=b.onclick,birak=()=>{clearTimeout(b.tsT);b.tsT=0;b.removeAttribute('data-ts-sor');put(b,ad);};
      b.onclick=()=>{const n=say();if(b.disabled)return;if(n<2||b.tsT){birak();git();return;}b.setAttribute('data-ts-sor','');put(b,n+' malzeme silinsin mi?');b.tsT=setTimeout(birak,4000);};
    }
    if(file==='stockassign'&&window.tsPencere){
      let g=document.getElementById('ts-giden');
      if(!g){g=document.createElement('button');g.type='button';g.id='ts-giden';g.innerHTML='<span>Gönderdiklerim</span><b></b>';g.onclick=()=>tsGidenAc();}
      if(g.parentElement!==header)header.append(g);
      const n=gidenDefter.ozet(gidenDefter.suz(gidenDefter.oku(),'bugun')).ok;put(g.lastChild,n?'Bugün '+n:'Rapor ve yazdır');
    }
    bind(scan,add);scan.hidden||=!window.tsKamera?.barkod;scan.onclick=()=>{if(scan.disabled||!add.isConnected||disabled(add))return;try{localStorage.setItem('ts-okut-ac',Date.now());}catch{}ekleGit();add.click();};
    del.parentElement.hidden=empty||(!remove&&!clear);
    let sap=document.getElementById('ts-send');
    if(!sap){
      sap=document.createElement('button');sap.id='ts-send';sap.type='button';
      sap.textContent="SAP’a gönder";document.body.append(sap);
    }
    if(send)bind(sap,send);
    else{sap.disabled=true;sap.onclick=null;}
    sap.disabled ||= empty||!!qtyJob;
    for(const bar of form.querySelectorAll('.RadToolBar')){
      const items=bar.querySelectorAll('.rtbItem');
      bar.toggleAttribute('data-ts-bar',!!items.length&&[...items].every(n=>n.hasAttribute('data-ts-original')||n.matches('.rtbSeparator')));
    }
    const target=[...form.querySelectorAll('select')].find(n=>!n.closest('.RadGrid,[data-tk-grid],.RadComboBox')&&
      /hedefdepo/.test(norm(n.id+' '+n.labels?.[0]?.textContent+' '+n.parentElement.textContent.slice(0,45))));
    if(target&&target.options.length>6&&!target.previousElementSibling?.matches('[data-ts-find]')){
      const input=document.createElement('input');input.type='search';input.dataset.tsFind='';
      input.placeholder='Hedef depo ara';input.setAttribute('aria-label',input.placeholder);
      const filter=()=>{for(const o of target.options)if(o.value&&!o.disabled)o.toggleAttribute("data-ts-miss",!!input.value&&!norm(o.text).includes(norm(input.value)));};
      input.oninput=filter;
      input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();target.focus();}};
      target.addEventListener('change',()=>{input.value='';filter();});
      target.before(input);
    }
  }
  let seri=null;
  function paint(){
    const form=document.querySelector('form');if(!form)return;
    if(scoped){
      for(const el of form.querySelectorAll('input[type="submit"],input[type="button"],input[type=text],input[type=checkbox],input:not([type]),button,select,.RadComboBox,.RadGrid,.RadToolBar,.rgNoRecords,table.rgMasterTable')){
        if(el.closest('.navbar,.page-sidebar,.modal,[role=dialog]'))continue;
        for(let p=el.parentElement;p&&p!==form;p=p.parentElement){
          if(p.matches('.RadGrid,.RadToolBar,.RadComboBox,.RadPicker,.rtbItem,.rcbTable,.rgMasterTable,[data-tk-grid]'))continue;
          if(!p.closest('.RadComboBox,.RadToolBar,.RadGrid,.rgMasterTable,[data-tk-grid]')&&p.matches('div,section,main,fieldset,table,td'))p.dataset.tsShell='';
        }
      }
    }
    for(const b of form.querySelectorAll('input[type=submit],input[type=button],button,.rtbWrap,a[onclick],a[href^="javascript:"]')){
      if(b.closest('#ts-pick'))continue;
      const label=norm(b.value||b.textContent||b.title);
      if(!/^(ara|listele|stoklistele|stoktanmalzemeekle|sapa?gonder|kabul(?:et)?|redd?et|secilerisil|secililerisil|secilenlerisil|listeyitemizle|nakilisleminedevamet|stokdeponacek|seriyideponacek|eirsaliyegonder|eirsaliyetarihcesi|onayla|getir|sorgula)$/.test(label))continue;
      b.dataset.tkAction=/sil|temizle|redd?et/.test(label)?'remove':/gonder|kabul|onayla|deponacek/.test(label)?'commit':'query';
    }
    for(const f of form.querySelectorAll('input[type=text],select,.RadComboBox,input[type=tel]')){
      if(f.closest('.RadGrid,.rgMasterTable,[data-tk-grid],.RadToolBar'))continue;
      let p=f.closest('fieldset,.controls-panel,table:not(.rcbTable):not(.rcTable),div:not(.RadComboBox):not(.RadPicker)');
      while(p&&p!==form&&p!==document.body&&(!p.textContent.trim()||p.closest('.RadComboBox,.RadPicker')))p=p.parentElement;
      if(p&&p!==form&&p!==document.body&&!p.querySelector('.RadGrid,.navbar,nav')&&p.textContent.length<4500)p.dataset.tkBox='';
    }
    for(const table of form.querySelectorAll('table')){
      if(table.closest('.RadComboBox,.RadPicker,.rgPager,.RadCalendar'))continue;
      const grid=table.closest('.RadGrid');
      const score=r=>[...r.cells].filter(c=>/^(depokodu|terminalno|bildirimno|isemri|isemrinumarasi|isemrino|bankalar|bankakodu|toplusil|sec|seciminiz|serino|serinumarasi|malzeme(kodu|adi|aciklamasi)?|belgeno|adet|gonderendepo|saglam|tarih)$/.test(norm(c.textContent))).length;
      const candidates=scoped?[...Array.from(table.tHead?.rows||[]),...Array.from(grid?.querySelectorAll('.rgHeaderDiv tr')||[]),...Array.from(table.rows).slice(0,4)].filter(r=>r.closest('table')===table||r.closest('.rgHeaderDiv')).sort((x,y)=>score(y)-score(x)):[];
      const header=scoped?candidates.find(r=>score(r)>=2||score(r)>=1&&r.querySelector('th,.rgHeader')):table.tHead?.rows[0]||grid?.querySelector('.rgHeaderDiv thead tr')||table.rows[0];
      if(scoped&&header&&!table.matches('.rgMasterTable')&&table.querySelector('.rgMasterTable,.RadGrid'))continue;
      if(!header||header.cells.length<3||!scoped&&!Array.from(header.cells).some(c=>/^(serino|serinumarasi|malzeme|malzemekodu|bildirimno|terminalno|depo(kodu)?|transferno|belgeno|cagrino|tarih|islemsonucu|teknisyen|malzemeadi|depoadi|gonderendepo|transfernumarasi)$/.test(norm(c.textContent))))continue;
      const labels=Array.from(header.cells,c=>c.textContent.trim());
      if(scoped&&header&&!header.querySelector('input,select,button'))header.dataset.tkStaticHeading='';
      if(scoped&&!header.querySelector('button,input,select,a,[onclick]'))header.dataset.tkStaticHeading='';
      let tagged=false;
      if((file==='stockassign'||scoped)&&labels.some(t=>/^(serino|serinumarasi|transferno|malzeme|belgeno)/.test(norm(t)))){
        for(const row of table.querySelectorAll('tbody>tr')){
          if(row.cells.length===1&&!row.matches('.rgGroupHeader,.rgPager,.rgFooter,.rgCommandRow')&&(row.matches('.rgNoRecords')||row.cells[0].colSpan>1)&&!row.querySelector('input,button,a,select')){
            row.dataset.tkEmpty='';row.cells[0].dataset.tkEmpty='';tagged=true;
          }
        }
      }
      for(const body of table.tBodies)for(const row of body.rows){
        let cols=labels;
        if(scoped&&row!==header&&row.cells.length!==labels.length&&row.cells.length>=3&&row.querySelector('input[type=checkbox]')){
          const pos=[...row.cells].findIndex(c=>c.querySelector('input[type=checkbox]'));
          let start=labels.findIndex(l=>/^(toplusil|sec|seciminiz|secim)$/.test(norm(l)));
          if(start<0)start=labels.findIndex(l=>/^(serino|malzemekodu|belgeno)$/.test(norm(l)))-1;
          if(start>=0&&Math.abs(start-pos)<=2)cols=Array.from(row.cells,(_,i)=>labels[i+start-pos]||'');
        }
        if(row===header||scoped&&row.closest("thead")||row.cells.length!==cols.length||row.matches('.rgNoRecords,.rgCommandRow,.rgFilterRow,.rgGroupHeader,.rgPager,.rgFooter'))continue;
        row.dataset.tkRecord='';
        Array.from(row.cells).forEach((cell,i)=>{cell.dataset.tkCol=cols[i];
        cell.toggleAttribute('data-tk-wide',/^(serino|malzeme|islemsonucu|yenitur)/.test(norm(cols[i]))||cols[i].length>16);
        if(/durum|sonuc/.test(norm(cols[i]))){
          const state=norm(cell.textContent);
          cell.dataset.tkStatus=/hata|redde|basarisiz/.test(state)?'error':/basarili|onaylandi|tamamlandi/.test(state)?'ok':'pending';
        }});tagged=true;
      }
      if(tagged){
        table.dataset.tkGrid='';table.removeAttribute('data-tk-box');
        if(!header.querySelector('button,input,select,a,[onclick]'))header.dataset.tkStaticHeading='';
      }
    }
    paintAssign(form);report();if(cards&&!desk)decorateRows();paintBoard();tidyOps(form);
    if(title==='Stok seri sorgulama'){
      seri||=tsSeriSor(header);
      if(seri)seri.ciz();
      // Alanlar bulunamadıysa sitenin kutuları durur, barkod düğmesi yine gelir.
      else for(const k of form.querySelectorAll('textarea'))if(/seri/i.test(k.id+k.name))window.tsKamera?.kutu?.(k,{hep:true});
    }
  }
  let pending=false;
  // Malzeme ekleme ayrı sekmede olur. Site o sırada arkada kalan bu listeyi yenilemeyi kaçırabiliyor, eklenenler görünmüyordu (kullanıcı, 2026-12-28).
  // Dönünce liste hâlâ boşsa tablo bir kez yeniden okutulur (yalnız okur, SAP'a gitmez). Yine gelmezse "Listeyi yenile" çıkar.
  const EKLE='ts-ekle-son',listede=()=>form.querySelectorAll('tr[data-tk-record]').length;let ekleT=0,ekleHal='';
  const ekleOku=()=>{try{const x=JSON.parse(localStorage.getItem(EKLE));return x&&x.n>0&&Date.now()-x.t<9e5?x:null;}catch{return null;}};
  function ekleNot(hal,n){
    ekleHal=hal;const pick=document.getElementById('ts-pick');let e=document.getElementById('ts-eklenen');
    if(!hal||!pick){e?.remove();return;}
    if(!e){
      e=document.createElement('p');e.id='ts-eklenen';e.setAttribute('role','status');e.innerHTML='<span></span><button type="button">Listeyi yenile</button>';
      e.lastChild.onclick=()=>{if(!pending&&yenile())ekleNot('oku',n);};pick.append(e);
    }
    const y=hal==='oku'?'Eklediklerin listeye geliyor…':n+' malzeme seçtin, listede görünmüyor.';
    if(e.firstChild.textContent!==y)e.firstChild.textContent=y;e.lastChild.hidden=hal==='oku';
  }
  function yenile(){
    const t=window.$find?.(form.querySelector('.RadGrid')?.id||'')?.get_masterTableView?.();
    if(!t?.rebind)return false;
    try{t.rebind();}catch{return false;}
    clearTimeout(ekleT);ekleT=setTimeout(ekleBak,9000);return true;
  }
  function ekleBak(){
    clearTimeout(ekleT);
    if(file!=='stockassign'||!form||document.hidden||!root.classList.contains('tk-ops'))return;
    const x=ekleOku();if(!x){if(ekleHal)ekleNot('');return;}
    ekleT=setTimeout(()=>{
      if(document.hidden||pending)return;
      if(listede()>x.once){try{localStorage.removeItem(EKLE);}catch{}ekleNot('');return;}
      if(!x.d&&!listede()){
        x.d=1;try{localStorage.setItem(EKLE,JSON.stringify(x));}catch{}
        if(yenile()){ekleNot('oku',x.n);return;}
      }
      ekleNot('yok',x.n);
    },x.d?500:1300);
  }
  if(file==='stockassign'){
    document.addEventListener('visibilitychange',ekleBak);addEventListener('focus',ekleBak);addEventListener('pageshow',ekleBak);
    const geriDon=()=>{
      if(document.hidden||!root.classList.contains('tk-ops'))return;
      if(!document.activeElement?.matches('input,textarea,[contenteditable=true]'))root.removeAttribute('data-ts-yaz');
      schedule();
    };
    document.addEventListener('visibilitychange',geriDon);
    addEventListener('focus',geriDon);addEventListener('pageshow',geriDon);
    addEventListener('storage',e=>{if(e.key===EKLE&&e.newValue)ekleBak();});
  }
  function tidyOps(form){
    if(!root.classList.contains('tk-ops'))return;
    form.querySelectorAll('[data-ts-remnant],[data-ts-void]').forEach(n=>{delete n.dataset.tsRemnant;delete n.dataset.tsVoid;});
    for(const el of form.querySelectorAll('span,label,div,fieldset,nav,td,section,h1,h2,ul,p,table')){
      if(el.closest('.RadGrid,.RadComboBox,.RadToolBar,[data-tk-grid],#ts-pick,.modal,[role=alert],.validator,.RadComboBoxDropDown')||el.childElementCount>12)continue;
      if(el.querySelector('input:not([type=hidden]),button,select,textarea,iframe,.RadGrid,[role=alert],.validator'))continue;
      const t=norm(el.textContent);
      const crumb=/^(teknoseras[a-z0-9]+|stokdurumueirsaliyegonder|eirsaliyegonder|stokdurumu|stokturudegistirmeekrani|stoktransferekrani|stokdisitransfer|stokserisorgulama|stokturudegistirmeekranidetay|stoktransferekranidetay|teknisyen(egonderilen|ingonderdigi)stoklistesi(listeler)?)$/.test(t);
      if(crumb&&!el.matches('button,input,a')&&!el.querySelector('[data-tk-action],button,input:not([type=hidden])'))el.dataset.tsCrumb='';
      if(desk&&/^(teknisyendepo|malgrubu|uretici|malzemekodu|malzemeaciklamasi|parcakodu|serinumarasi)+$/.test(t))el.dataset.tsRemnant='';
      if(!t&&el.matches('[bgcolor],.page-title,.page-bar,.breadcrumb')&&!el.querySelector('a,img,svg'))el.dataset.tsVoid='';
    }
    if(desk)for(const el of form.querySelectorAll('[data-ts-filter]')){
      let parent=el.parentElement;
      while(parent&&parent!==form&&!parent.querySelector('.RadGrid,[data-tk-grid],.rgMasterTable,.rgNoRecords,[role=alert],.validator,iframe,button:not([data-ts-proxy],.ts-bk-dis),textarea,a[href]:not([data-ts-proxy],.rcbArrow)')){
        parent.dataset.tsRemnant='';parent=parent.parentElement;
      }
    }
    for(const el of document.querySelectorAll('.rcbList li,form td[data-tk-col^="Banka"],form option')){
      const t=norm(el.textContent),color=/^gar/.test(t)?'#24b679':/^akb|^z(i|r)/.test(t)?'#eb5861':/^ykb|^yapi/.test(t)?'#459ae1':/^qnb|^fns/.test(t)?'#b98fdc':/^den/.test(t)?'#26afe1':/^isb|^isbank/.test(t)?'#6daff2':'';
      if(color){el.dataset.tsBank='';el.style.setProperty('--bank',color);}
    }
    if(dispatch)dispatchCount(form);
  }
  function dispatchCount(form){
    const models=["DX4000","DESK3500","ICT250","MOVE3500","MOVE5000F","V240M","V400C","T650P","V660P","N910","N86","PAXD230","PAXS920","PAXA910S","PAXA910","PAXA920P","SUNMIP3"];
    let devices=0,sims=0,found=false,partial=false;
const tables=new Set();
for(const el of form.querySelectorAll('[data-ts-summary-grid],[data-ts-summary-row]')){delete el.dataset.tsSummaryGrid;delete el.dataset.tsSummaryRow;}
    for(const row of form.querySelectorAll('tr[data-tk-record]')){
      const data=Object.fromEntries([...row.cells].map(c=>[norm(c.dataset.tkCol),c.textContent.trim()]));
if(!data.malzemekodu||!('depokodu' in data)||!('adet' in data||'miktar' in data)||row.closest('.modal,[role=dialog],.RadWindow,[hidden]')||row.querySelector('a,button,input:not([type=hidden]),select,textarea'))continue;
const table=row.closest('table');tables.add(table);row.dataset.tsSummaryRow='';
      const raw=(data.adet||data.miktar||'').replace(/\s/g,'');
      const qty=/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,0+)?$/.test(raw)?Number(raw.split(',')[0].replace(/\./g,'')):NaN;
      if(!Number.isSafeInteger(qty)){partial=true;continue;}
      found=true;
      const code=norm(data.malzemekodu).toUpperCase(),desc=norm(data.malzemeaciklamasi||data.malzemeadi).toUpperCase();
      if(/^GSM(?:OKC)?SIM|^SIM(?:KART|CARD|HAT|$)/.test(code)||/^(?:GSM)?SIM(?:KARTI?|CARD)$/.test(desc))sims+=qty;
      else if(!/ADP|ADAPTOR|PINPAD|KABL|KIT|TESTKART|KILIF|RULO|MAGICBOX/.test(code+desc)&&!code.startsWith('INGMB')&&(models.some(m=>(code+desc).includes(m))||/POS|YAZARKASA|CEPTELEFONU|MASAUSTU|MOBILYAZICI/.test(desc)))devices+=qty;

    }
for(const table of tables){
// SAP görünür satır kontrolü yapar. Sadece salt okunur sonuç tablosunu görsel olarak daralt.
if(!table.querySelector('tr[data-tk-record]:not([data-ts-summary-row]),a,button,input:not([type=hidden]),select,textarea,.rgPager,[role=alert],.rgNoRecords'))table.dataset.tsSummaryGrid='';
}
    let count=document.getElementById('ts-dispatch-count');
    if(!count){count=document.createElement('div');count.id='ts-dispatch-count';count.setAttribute('role','status');form.append(count);}
const paged=[...tables].some(t=>(t.closest('.RadGrid')||t).querySelector('.rgPager a:not(.rgCurrentPage)'));
    put(count,(found||partial?(paged?'Bu sayfa · ':'')+devices.toLocaleString('tr-TR')+' cihaz · '+sims.toLocaleString('tr-TR')+' SIM':form.querySelector('.rgNoRecords,[data-tk-empty]')?'Stok kaydı yok.':'Stok özeti için stokları listeleyin.')+(partial?' · Eksik adetler toplama alınmadı.':''));
  }
  // Stok transferi ve stok türü değiştirmede en üstteki durum şeridi: gönderildi mi, gönderilmedi mi. Yazı sitenin "İşlem Sonucu" sütunundan gelir.
  const SENT='ts-gonderildi';
  let sentAt=0,sentBusy=false,sentLost=false,sentLast=false,sentRows=-1;
  // Gönderme sayfayı tümden yenilerse bilgi bir kez yeni sayfaya taşınır. Ekran sonradan açılırsa taşınmaz.
  try{
    sentLast=Date.now()-Number(sessionStorage.getItem(SENT))<120000&&document.referrer===location.href&&performance.getEntriesByType('navigation')[0]?.type==='navigate';
    sessionStorage.removeItem(SENT);
  }catch{}
  const markSent=on=>{sentAt=on?Date.now():0;sentLost=sentLast=false;sentRows=-1;try{if(on)sessionStorage.setItem(SENT,sentAt);else sessionStorage.removeItem(SENT);}catch{}};
  const sonucTur=text=>{const t=norm(text);return !t||/beklemede|bekliyor/.test(t)?'wait':/hata|basarisiz|yapilamadi|bulunamadi|gecersiz|error/.test(t)?'bad':/basari|tamamlandi|kaydedildi/.test(t)||text.includes('-->')?'ok':'other';};
  // Gönderim kaydı (kullanıcı isteği, 2026-12-27): "SAP'a gönder"e basılınca liste hatırlanır, site sonucunu yazınca deftere girer. Hiçbir düğmeye basmaz.
  const BEKLE='ts-giden-bekle';let giden=null;
  if(file==='stockassign')try{const g=JSON.parse(sessionStorage.getItem(BEKLE));sessionStorage.removeItem(BEKLE);if(sentLast&&g?.L)giden=g;}catch{}
  function gidenSatir(){
    const seen={};
    return [...document.querySelectorAll('form tr[data-tk-record]')].map(row=>{
      // Karta eklenen banka ve gün etiketleri sitenin yazısı değildir.
      const y=re=>{const c=colOf(row,re)?.cloneNode(true);c?.querySelectorAll('.ts-tags').forEach(n=>n.remove());return c?.textContent.trim()||'';},s=y(/^(serino|serinumarasi)$/),k=y(/^(malzemekodu|malzeme)$/),ad=y(/^(malzemeadi|malzemeaciklamasi|cihazadi|model)$/),b=(s||k||ad).slice(0,60),n=seen[b]=(seen[b]||0)+1;
      const t=window.tsTanit?.(k)||{},adet=colOf(row,/^(adet|miktar)$/),x=y(/^islemsonucu$/);
      return {i:b+(n>1?'|'+n:''),s:s.slice(0,40),k:k.slice(0,60),a:(t.model||ad||k).slice(0,60),b:t.banka||'',r:t.banka?t.renk:'',n:num(qtyOf(row)?.input.value??adet?.textContent)||1,u:TUR[row.dataset.tsTur]||'',d:sonucTur(x),x:x.slice(0,160)};
    });
  }
  function gidenHazir(){
    const L=gidenSatir().filter(x=>x.d!=='ok'),{from,to}=depots(form),yazi=x=>{const e=x?.box;return ((e?.tagName==='SELECT'?e.selectedOptions[0]?.text:e?.querySelector('.rcbInput')?.value)||'').replace(/\s+/g,' ').trim().slice(0,80);};
    giden=L.length?{t:Date.now(),m:yazi(from),h:yazi(to),L}:null;
    try{if(giden)sessionStorage.setItem(BEKLE,JSON.stringify(giden));else sessionStorage.removeItem(BEKLE);}catch{}
  }
  function gidenIsle(){
    if(!giden||pending||!sentLast&&!sentLost)return;
    const R=new Map(gidenSatir().map(x=>[x.i,x]));
    // Site hepsine hâlâ "beklemede" diyorsa gönderilmiş sayılmaz, deftere yazılmaz; sonuç sonradan gelirse o zaman girer.
    if(!sentLost&&giden.L.every(x=>R.get(x.i)?.d==='wait'))return;
    gidenDefter.yaz({...giden,L:giden.L.map(x=>{const y=R.get(x.i),d=y?.d==='ok'||y?.d==='bad'?y.d:'?';return {...x,d,x:sentLost?'Yanıt alınamadı':y?y.x:'Sonuç yazılmadan listeden çıktı'};})});
    if(!sentLost&&giden.L.every(x=>/^(ok|bad)$/.test(R.get(x.i)?.d))){giden=null;try{sessionStorage.removeItem(BEKLE);}catch{}}
  }
  function sendState(){
    if(file==='stockassign')gidenIsle();
    let bar=document.getElementById('ts-durum');
    if(!bar){bar=document.createElement('div');bar.id='ts-durum';bar.setAttribute('role','status');bar.innerHTML='<i aria-hidden="true"></i><p><b></b><span></span></p>';header.append(bar);}
    const rows=[...document.querySelectorAll('form tr[data-tk-record]')],n={ok:0,bad:0,wait:0,other:0},msgs=[];
    for(const row of rows){
      const cell=colOf(row,/^islemsonucu$/);if(!cell)continue;
      const text=cell.textContent.trim(),k=sonucTur(text);
      n[k]++;if(k==='bad'||k==='other')msgs.push(text);
    }
    const all=n.ok+n.bad+n.wait+n.other,donus=file==='stockturdegistir',again=donus?'Tekrar göndermeden önce Stok Listele’den malzemenin türüne bak.':'Tekrar göndermeden önce Gönderilen transferler’e bak.';
    const site=[...new Set(msgs)].slice(0,2).join(' · ').slice(0,220);
    const count=[n.ok&&n.ok+' başarılı',n.bad&&n.bad+' hatalı',n.other&&n.other+' belirsiz',n.wait&&n.wait+' bekliyor'].filter(Boolean).join(' · ');
    let d='',title='',sub='';
    if(sentLast&&!pending){if(sentRows<0)sentRows=all;else if(all>sentRows)sentLast=false;}
    if(pending&&sentBusy){d='busy';title='GÖNDERİLİYOR…';sub='Yanıt bekleniyor, ekranı kapatma.';}
    else if(sentLost){d='bad';title='SONUÇ BELLİ DEĞİL';sub='Yanıt alınamadı. '+again;}
    else if(!all){if(sentLast){d='other';title='LİSTE BOŞALDI';sub='Gönderme isteği yapıldı. Sonucu '+(donus?'Stok Listele':'Gönderilen transferler')+'’den kontrol et.';}}
    else if(n.ok===all){d='ok';title='GÖNDERİLDİ';sub=all+' malzemenin işlemi başarılı.';}
    else if(n.ok){d='other';title='BİR KISMI GÖNDERİLDİ';sub=count+(site?'. '+site:'');}
    else if(n.bad){d='bad';title='GÖNDERİLEMEDİ';sub=(all>1?count+'. ':'')+site;}
    else if(n.other){d='other';title='SONUCU KONTROL ET';sub=site;}
    else if(sentLast){d='other';title='SONUÇ GELMEDİ';sub='Gönderme isteği yapıldı, site hâlâ “İşlem Beklemede” diyor. '+again;}
    else{
      // Yeni türü seçilmemiş malzeme, sitenin kutusundaki türle gider; göndermeden önce söylenir.
      const bos=donus?rows.filter(row=>{const t=newTur(row);return t&&!t.opts.some(o=>o.selected);}).length:0;
      d='wait';title='HENÜZ GÖNDERİLMEDİ';sub=all+' malzeme bekliyor. '+(bos?(all===1?'Yeni':bos+' malzemenin yeni')+' türü seçilmedi.':'Göndermek için SAP’a gönder’e bas.');
    }
    bar.hidden=!d;if(bar.dataset.d!==d)bar.dataset.d=d;
    put(bar.querySelector('b'),title);put(bar.querySelector('span'),sub);
  }
  function report(){
    if(assign){
      sendState();const n=document.querySelectorAll('form td[data-ts-role=check] input[type=checkbox]:checked').length;
      put(status,n?n+' satır seçildi':'');return;
    }
    const selected=document.querySelectorAll('form td[data-tk-col] input[type=checkbox]:checked').length;
    const results=Array.from(document.querySelectorAll('form td[data-tk-col]')).filter(td=>norm(td.dataset.tkCol)==='islemsonucu').map(td=>td.textContent.trim()).filter(Boolean);
    const messages=[...new Set(results)].slice(0,3).join(' · ');
    const empty=Array.from(document.querySelectorAll('form .rgNoRecords,form td[colspan]')).some(el=>/no records to display|kriterinize gore cihaz bulunamadi/.test(authFold(el.textContent)));
    const text=pending?'İşlem sürüyor…':[(selected?selected+' satır seçildi':''),messages,empty?'Sorguda kayıt bulunamadı.':''].filter(Boolean).join(' · ');
    if(desk&&!pending&&!messages){if(status.textContent)status.textContent='';return;}if(status.textContent!==text)status.textContent=text;
  }
  document.addEventListener('change',e=>{if(e.isTrusted&&e.target.matches?.('tr select'))delete turMap[e.target.closest('tr').dataset.tsQty];if(assign)schedule();report();refreshBoard();if(desk)schedule();});
  document.addEventListener('click',event=>{
    if(!root.classList.contains('tk-ops'))return;
    const b=event.target.closest?.('[data-tk-action=commit]');
    // Ekleme, silme gibi yeni bir işlem önceki gönderimin bilgisini kapatır; sitenin onay penceresindeki dokunuş kapatmaz.
    if(assign&&!b&&event.isTrusted&&event.target.closest?.('#ts-pick button,[data-tk-action],td[data-ts-role=control] :is(a,input[type=image],img)')){markSent(false);giden=null;}
    if(!b)return;
    if(pending){event.preventDefault();event.stopImmediatePropagation();return;}
    if(/^sapa?gonder$/.test(norm(b.value||b.textContent||b.title))){
      if(assign){markSent(true);if(file==='stockassign')gidenHazir();}
      else status.textContent='Sonucu tablodan kontrol et.';
    }
  },true);
  let queued=false,connected=false;
  function schedule(){
    if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;paint();});
  }
  function connect(){
    const manager=window.Sys?.WebForms?.PageRequestManager?.getInstance?.();if(!manager||connected)return;
    connected=true;
    manager.add_beginRequest(()=>{pending=true;seri?.basla();sentBusy=!!sentAt;report();refreshBoard();if(form)paintAssign(form);});
    manager.add_endRequest((_,args)=>{
      const sent=sentBusy;pending=false;sentBusy=false;sentAt=0;
      if(sent){if(args.get_error?.())sentLost=true;else sentLast=true;try{sessionStorage.removeItem(SENT);}catch{}}
      if(form)paintAssign(form);refreshBoard();if(ekleOku())ekleBak();
      if(seri){if(!args.get_error?.())paint();seri.bitti(args.get_error?.());}
      if(args.get_error?.()){if(assign){report();return;}if(bulk)selectionError='Seçim doğrulanamadı. Kabul gönderilmedi.';status.textContent='Yanıt alınamadı. Tekrar göndermeden önce işlem sonucunu kontrol et.';return;}
      schedule();
    });
  }
  connect();paint();
  if(scoped){try{const saved=sessionStorage.getItem('ts-native-view:'+file);if(saved==='1'||(file==='sapincidenttechinicanclose'&&saved!=='0')||(outgoing&&!saved&&sessionStorage.getItem('tdk_tab_mode_557')==='off'))toggle();}catch(_){}}
  if(outgoing)document.dispatchEvent(new Event('tk-ops-ready'));
  if(arrival)try{
    const step=JSON.parse(sessionStorage.getItem(stepKey));
    sessionStorage.removeItem(stepKey);
    if(step&&performance.getEntriesByType('navigation')[0]?.type==='navigate'&&document.referrer===location.href){
      const resume=()=>{
        const age=Date.now()-step.time;
        if(age>=0&&age<20000)selectTransfers(step.accept,step);
      };
      if(document.readyState==='complete')resume();else window.addEventListener('load',resume,{once:true});
    }
  }catch{}
  if(desk){
    const start=()=>setTimeout(()=>{paint();autoList();if(!autoStarted)setTimeout(autoList,950);},300);
    if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
document.addEventListener('click',e=>{if(!lastList?.contains(e.target)||!root.classList.contains('tk-ops'))return;listed=true;try{sessionStorage.setItem('ts-listed:'+file,String(Date.now()));}catch{}if(sent)expanded=false;schedule();},true);
  }
  window.addEventListener('load',()=>{connect();schedule();},{once:true});
  if(form)new MutationObserver(records=>{if(records.some(r=>r.addedNodes.length||r.removedNodes.length||r.type==='attributes'&&r.target.closest('.RadToolBar,[data-tk-action]')))schedule();}).observe(form,{subtree:true,childList:true,...(assign?{attributeFilter:['class','disabled','aria-disabled']}: {})});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();

// Sitenin Telerik soru penceresi ("Silmek istediğinize emin misiniz ?") telefonda bozuk çiziliyor, düğmesine basılamıyordu (kullanıcı, 2026-12-28).
// Soru her şeyin üstünde kendi penceremizde sorulur; cevap sitenin düğmesine bir kez basar. Site penceresini kapatmazsa kendi penceresi geri görünür, ikinci kez basılmaz.
(function tsOnay(){
  const root=document.documentElement,yz=e=>String(e?.textContent||'').replace(/\s+/g,' ').trim(),kac=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
  let acik=null,satir=null,satirT=0;
  const gor=w=>w.isConnected&&w.getClientRects().length>0&&getComputedStyle(w).visibility!=='hidden';
  document.addEventListener('click',e=>{const r=e.target.closest?.('td[data-ts-sil]')?.closest('tr');if(r){satir=r;satirT=Date.now();}},true);
  function bak(){
    if(acik&&!gor(acik.w))acik.kapat();
    for(const w of document.querySelectorAll('.RadWindow[data-ts-onay]'))if(w!==acik?.w&&!gor(w))delete w.dataset.tsOnay;
    if(acik||!root.classList.contains('tk-ops'))return;
    for(const b of document.querySelectorAll('.RadWindow:not([data-ts-onay]) .rwPopupButton')){const w=b.closest('.RadWindow');if(gor(w)){ac(w);if(acik)return;}}
  }
  function ac(w){
    const B=[...w.querySelectorAll('.rwPopupButton')],metin=yz(w.querySelector('.rwDialogText'))||yz(w.querySelector('.rwWindowContent'));
    if(!metin||B.length>2||w.querySelector('input:not([type=hidden]),textarea,select,iframe'))return;
    const sil=B.length===2&&/^silmek istedi|silinsin mi/.test(metin.toLocaleLowerCase('tr')),r=sil&&satir?.isConnected&&Date.now()-satirT<8000?satir:null;
    const al=re=>yz([...(r?.cells||[])].find(c=>re.test(String(c.dataset.tkCol||'').toLocaleLowerCase('tr').replace(/\s/g,'')))),sn=al(/^serino/),ad=al(/^malzemead/);
    const host=document.createElement('ts-onay'),kok=host.attachShadow({mode:'open'});
    kok.innerHTML='<style>'+(window.tsYazi||String)(`:host{all:initial}*{box-sizing:border-box}
dialog{width:min(370px,calc(100vw - 28px));margin:auto;padding:22px 16px 16px;border:1px solid var(--c-c,#ffffff24);border-radius:24px;outline:0;background:var(--c-ac,#1b292f);color:var(--c-t,#eaf5f1);font:500 16px/1.45 system-ui;-webkit-tap-highlight-color:transparent}
dialog::backdrop{background:#070b0db8}h2{margin:0 6px;font:750 20px/1.3 system-ui;overflow-wrap:anywhere}p{margin:7px 6px 0;color:var(--c-s,#b3c8c3);overflow-wrap:anywhere}p b{color:var(--c-t,#eaf5f1);font-weight:700}p i{font-style:normal;color:var(--o,#ff9a62)}:host([data-l]) p i{color:#b34a00}:host([data-l]) .h{background:#e4efe9}
div{display:grid;grid-template-columns:repeat(${B.length},minmax(0,1fr));gap:10px;margin-top:20px}
button{all:unset;box-sizing:border-box;min-height:54px;padding:0 10px;border-radius:16px;display:grid;place-items:center;text-align:center;font:740 17px/1.2 system-ui;cursor:pointer;touch-action:manipulation;background:var(--c-k2,#ffffff1c);color:inherit}button:active{opacity:.7}button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.e{background:var(--c-m,#98e4c5);color:var(--c-md,#112b24)}.e.s{background:var(--c-ki,#54272b);color:var(--c-kit,#ffc9c3)}`)+'</style><dialog aria-labelledby="b"><h2 id="b">'+(sil?'Bu malzeme silinsin mi?':kac(metin))+'</h2>'+(ad||sn?'<p>'+(sn?'<b>'+kac(sn.slice(0,-3))+'<i>'+kac(sn.slice(-3))+'</i></b>'+(ad?'<br>':''):'')+kac(ad)+'</p>':'')+'<div>'+(B[1]?'<button type="button" class="h">Vazgeç</button>':'')+'<button type="button" class="e'+(sil?' s':'')+'">'+(sil?'Sil':'Tamam')+'</button></div></dialog>';
    if(root.dataset.tsTheme==='light')host.dataset.l='';
    const d=kok.querySelector('dialog'),kapat=()=>{acik=null;host.remove();};
    const ver=b=>{
      if(acik?.w!==w)return;kapat();b.click();
      setTimeout(()=>{if(gor(w))w.dataset.tsOnay='site';},900);
    };
    w.dataset.tsOnay='ac';acik={w,kapat};
    kok.querySelector('.e').onclick=()=>ver(B[0]);const h=kok.querySelector('.h');if(h)h.onclick=()=>ver(B[1]);
    d.oncancel=e=>{e.preventDefault();ver(B[1]||B[0]);};
    root.append(host);d.showModal();(h||kok.querySelector('.e')).focus({preventScroll:true});
  }
  const st=document.createElement('style');st.id='ts-onay-stil';
  st.textContent='html.tk-ops .RadWindow[data-ts-onay=ac]{opacity:0!important;pointer-events:none!important}html.tk-ops .RadWindow[data-ts-onay=site]{position:fixed!important;left:16px!important;right:16px!important;top:30%!important;width:auto!important;height:auto!important;z-index:2147483640!important}html.tk-ops .RadWindow .rwPopupButton :is(.rwOuterSpan,.rwInnerSpan){background:none!important;color:inherit!important}';
  root.append(st);
  new MutationObserver(L=>{if(acik||L.some(m=>m.type==='attributes'?m.target.classList?.contains('RadWindow'):[...m.addedNodes].some(n=>n.nodeType===1&&(n.classList.contains('RadWindow')||n.querySelector('.rwPopupButton')))))bak();}).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class']});
  bak();
})();

// Gönderdiklerim: depoya gönderilenlerin defteri, penceresi ve 80 mm fişi (kullanıcı isteği, 2026-12-27). Yalnız bu cihazda durur, eşitlenmez.
// Kayıt: {t, m: mevcut depo, h: hedef depo, L: [{i,s,k,a,b,r,n,u,d,x}]}. d: ok (site başarılı yazdı), bad (hata yazdı), ? (sonuç belli değil).
const gidenDefter=(()=>{
  const KEY='ts-giden',GUN=864e5,EN=120;
  const gunu=t=>new Date(t).setHours(0,0,0,0);
  const oku=()=>{try{const L=JSON.parse(localStorage.getItem(KEY));return Array.isArray(L)?L.filter(g=>g&&g.t&&Array.isArray(g.L)):[];}catch{return [];}};
  function yaz(g){
    const eski=oku(),o=eski.find(x=>x.t===g.t);if(o&&JSON.stringify(o)===JSON.stringify(g))return;
    let L=[g,...eski.filter(x=>x.t!==g.t&&Date.now()-x.t<EN*GUN)].sort((a,b)=>b.t-a.t);
    while(L.length)try{localStorage.setItem(KEY,JSON.stringify(L));return;}catch{if(L.length<2)return;L=L.slice(0,Math.ceil(L.length/2));}
  }
  const suz=(L,ne,simdi=Date.now())=>{const b=gunu(simdi),d=gunu(b-GUN/2),h=gunu(b-6*GUN+GUN/2);return L.filter(g=>ne==='bugun'?g.t>=b:ne==='dun'?g.t>=d&&g.t<b:ne==='hafta'?g.t>=h:true);};
  const ozet=L=>{const o={ok:0,bad:0,'?':0};for(const g of L)for(const x of g.L)o[x.d]+=x.d==='ok'&&!x.s?x.n:1;return o;};
  return{oku,yaz,suz,ozet,gunu};
})();
const GIDEN_BASKI=`*{box-sizing:border-box;margin:0;padding:0;color:#000;background:#fff}
.k{width:72mm;margin:0 auto;padding:3mm 0 0;font:600 9pt/1.3 Arial,sans-serif}
h1{font:900 13pt/1.2 Arial}.d{margin-top:1mm}hr{border:0;border-top:.3mm solid #000;margin:2mm 0}
h2{margin-top:2mm;font:800 9.5pt/1.3 Arial}h2+p{margin-bottom:1mm}
.r{display:flex;gap:2mm;padding:1.1mm 0;border-top:.2mm dotted #000;break-inside:avoid}.r i{flex:0 0 6mm;font-style:normal}.r div{flex:1;min-width:0;overflow-wrap:anywhere}.r b{display:block;font:800 11pt/1.2 Arial}.r em{flex:none;font:800 9pt/1.3 Arial}
.t{font:900 12pt/1.3 Arial}.son{height:26mm;border-bottom:.3mm dashed #000}`;
function gidenBaski(L,ad){
  const E=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),o=gidenDefter.ozet(L),tarih=t=>new Date(t).toLocaleString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
  const satir=(x,i)=>'<div class="r"><i>'+i+'</i><div><b>'+E(x.s||x.a||x.k)+'</b>'+E([x.s?x.a:'',x.b,x.u,x.d!=='ok'?x.x:''].filter(Boolean).join(', '))+'</div>'+(x.s?'':'<em>'+E(x.n)+' adet</em>')+'</div>';
  const bolum=d=>{let n=0;return L.map(g=>{const Q=g.L.filter(x=>x.d===d);return Q.length?'<h2>'+E(tarih(g.t))+'</h2><p>'+E([g.m,g.h].filter(Boolean).join(' > '))+'</p>'+Q.map(x=>satir(x,++n)).join(''):'';}).join('');};
  return '<div class="k"><h1>Depoya gönderilenler</h1><p class="d">'+E(ad)+'</p><p>Yazdırma: '+E(tarih(Date.now()))+'</p><hr><p class="t">Toplam '+o.ok+' malzeme</p>'+(o.ok?bolum('ok'):'')+
    (o['?']?'<hr><p class="t">Sonucu belli değil: '+o['?']+'</p>'+bolum('?'):'')+(o.bad?'<hr><p class="t">Gönderilemedi: '+o.bad+'</p>'+bolum('bad'):'')+'<div class="son"></div></div>';
}
function gidenYazdir(L,ad){
  const html=gidenBaski(L,ad);document.querySelectorAll('ts-giden-baski,#ts-giden-stil').forEach(n=>n.remove());
  // Fiş ayrı kökte durur: sayfanın yazı ölçeği ve renkleri ona ulaşmaz. Kâğıdın boyu içeriğe göredir, çok uzunsa bölünür.
  const host=document.createElement('ts-giden-baski'),kok=host.attachShadow({mode:'open'}),st=document.createElement('style');st.id='ts-giden-stil';
  kok.innerHTML='<style>:host{all:initial}'+GIDEN_BASKI+'</style>'+html;host.style.cssText='position:absolute;left:-200mm;top:0;width:80mm';document.body.append(host);
  const mm=Math.ceil(kok.querySelector('.k').getBoundingClientRect().height/96*25.4)+3;host.style.cssText='';
  st.textContent='ts-giden-baski{display:none!important}@media print{@page{size:80mm '+Math.min(290,Math.max(80,mm))+'mm;margin:0}html,body{display:block!important;position:static!important;transform:none!important;background:#fff!important;margin:0!important;padding:0!important;width:100%!important;min-width:0!important;height:auto!important;min-height:0!important;overflow:visible!important}html body>*:not(ts-giden-baski){display:none!important}html body>ts-giden-baski{display:block!important;width:100%!important}}';
  document.head.append(st);
  addEventListener('afterprint',()=>{host.remove();st.remove();},{once:true});
  setTimeout(()=>{try{print();}catch{}},80);
}
function tsGidenAc(){
  if(!window.tsPencere)return;
  const G=[['bugun','Bugün'],['dun','Dün'],['hafta','7 gün'],['hepsi','Tümü']],D=gidenDefter,hep=D.oku();
  let ne=G.find(([k])=>D.suz(hep,k).length)?.[0]||'bugun';
  const y=(e,t,c)=>{const n=document.createElement(e);if(t)n.textContent=t;if(c)n.className=c;return n;};
  const gun=t=>{const b=D.gunu(Date.now()),g=D.gunu(t);return g===b?'Bugün':g===D.gunu(b-432e5)?'Dün':new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'});};
  const kok=window.tsPencere('Gönderdiklerim','','<div class="g" role="group" aria-label="Tarih"></div><div class="l"></div><button type="button" class="d y"></button>',e=>{
    const b=e.target.closest('[data-g]');if(b){ne=b.dataset.g;ciz();}
    else if(e.target.closest('.y'))gidenYazdir(D.suz(hep,ne),ne==='bugun'||ne==='dun'?new Date(D.gunu(Date.now())-(ne==='dun'?432e5:0)).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long'}):ne==='hafta'?'Son 7 gün':'Kayıtların tümü');
  },`.g{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.g button{min-height:58px;border-radius:15px;background:var(--k);border:1px solid var(--c);text-align:center;font:650 13.5px/1.3 system-ui}.g b{display:block;font:800 20px/1.2 system-ui}.g [aria-pressed=true]{background:var(--m);color:var(--md);border-color:transparent}
.c p{margin:2px 0 8px}.r{display:flex;align-items:center;gap:9px;min-height:46px;padding:6px 0;border-top:1px solid var(--c)}.r>div{flex:1;min-width:0}.r strong{display:block;font:700 16px/1.3 system-ui;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.r em{font-style:normal;color:var(--o)}.r small{display:block}.r i{flex:none;max-width:40%;padding:3px 9px;border-radius:10px;color:#fff;font:700 12.5px/18px system-ui;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.r[data-d=bad] small u{color:var(--r);text-decoration:none}.r[data-d="?"] small u{color:var(--o);text-decoration:none}.y{position:sticky;bottom:calc(12px + env(safe-area-inset-bottom,0px));min-height:54px;margin-top:4px;font-size:17px;box-shadow:0 8px 22px #0006}.y[hidden]{display:none}`);
  const q=s=>kok.querySelector(s);
  function ciz(){
    q('.g').replaceChildren(...G.map(([k,ad])=>{const b=y('button');b.type='button';b.dataset.g=k;b.setAttribute('aria-pressed',String(k===ne));b.append(y('b',String(D.ozet(D.suz(hep,k)).ok)),ad);return b;}));
    const L=D.suz(hep,ne),o=D.ozet(L);
    q('.l').replaceChildren(...L.map(g=>{
      const c=y('div','','c'),n=D.ozet([g]);
      c.append(y('b',gun(g.t)+' '+new Date(g.t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})),y('p',[g.h||'Hedef depo okunamadı',[n.ok&&n.ok+' gönderildi',n['?']&&n['?']+' belli değil',n.bad&&n.bad+' gönderilemedi'].filter(Boolean).join(', ')].join('\n')));c.lastChild.style.whiteSpace='pre-line';
      for(const x of g.L){
        const r=y('div','','r'),d=y('div'),st=y('strong'),alt=y('small',[x.s?x.a:x.n+' adet',x.u].filter(Boolean).join(', '));r.dataset.d=x.d;
        if(x.s)st.append(x.s.slice(0,-3),y('em',x.s.slice(-3)));else st.textContent=x.a||x.k;
        if(x.d!=='ok')alt.append(document.createElement('br'),y('u',(x.d==='bad'?'Gönderilemedi: ':'Sonucu belli değil: ')+(x.x||'Gönderilen transferler’den bak')));
        d.append(st,alt);r.append(d);if(x.b){const i=y('i',x.b);i.style.background=x.r||'#4b565b';r.append(i);}c.append(r);
      }
      return c;
    }));
    if(!L.length)q('.l').append(y('p',hep.length?'Bu tarihte gönderim yok.':'Henüz kayıt yok. Stok transferinde SAP’a gönderdiğin cihazlar bundan sonra burada durur.','bos'));
    q('.y').hidden=!L.length;q('.y').textContent='Yazdır, '+(o.ok+o.bad+o['?'])+' satır';
  }
  ciz();
}

// POS terminal sorgusu. 05 ile 11'de aynı kartlar ve işlem sırası (pos.test.cjs).
function tsPosUI(){
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const simge=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
    ara:'<circle cx="10" cy="10" r="6.7"/><path d="M15 15l6 6"/>',banka:'<path d="M3 9V7l9-5 9 5v2H3zm3 3v5m6-5v5m6-5v5M3 21h18"/>',
    kod:'<path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M7 8v8m3-8v8m4-8v8m3-8v8"/>',asagi:'<path d="m6 9 6 6 6-6"/>',x:'<path d="M6 6l12 12M6 18 18 6"/>',
    kisi:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 7 0 0114 0v2m1-11 2 2 4-5"/>',
    is:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6m-6 4h6m-6 4h3"/>',
    saat:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',geri:'<path d="m14 5-7 7 7 7"/>'
  })[k]+'</svg>';
  const css=`
.posx{--c:#ffffff1d;--k:#ffffff0d;--t:#eff7f5;--s:#afc4c1;--m:#98e4c5;--mt:#0b3027;--f:#101c21;--bl:#a4d2ff;--r:#ffafa4;color:var(--t);font:500 14px/1.35 system-ui,sans-serif;width:100%;max-width:600px;min-width:0;margin:0 auto;text-align:left;letter-spacing:0}
.posx.pday{--c:#153f3024;--k:#08674b09;--t:#142f29;--s:#49675f;--m:#176e52;--mt:#fff;--f:#fff;--bl:#125c98;--r:#ab3225}
.posx,.posx *{box-sizing:border-box;min-width:0}.posx [hidden]{display:none!important}.posx svg{width:19px;height:19px;flex:none;display:inline-block;vertical-align:middle}
.posx :is(button,a,input){appearance:none;margin:0;border:0;font:inherit;letter-spacing:inherit;text-transform:none;text-decoration:none;color:inherit;box-shadow:none;-webkit-text-fill-color:currentColor}
.posx :is(button,a),.posx .pxfield{display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;border:1px solid var(--c);border-radius:13px;padding:7px 9px;background:var(--k);font-weight:700;cursor:pointer;line-height:1.2}
.posx :is(button,a):active{opacity:.75}.posx :is(button,a):focus-visible,.posx .pxfield:focus-within{outline:2px solid var(--m);outline-offset:1px}
.posx .pxmint{color:var(--mt);background:var(--m);border-color:transparent}.posx .pxbox,.posx .pxrow,.posx .pxblock{display:grid;gap:9px}
.posx .pxbox,.posx .pxblock{background:color-mix(in srgb,var(--f) 70%,var(--k));border:1px solid var(--c);border-radius:21px;padding:13px}
.posx .pxbox{background:var(--k)}.posx .pxrow{grid-template-columns:1fr 1fr}.posx .pxfield{background:var(--f);color:var(--s);padding:0 3px 0 13px;cursor:text}
.posx .pxfield input{background:transparent;color:var(--t);width:100%;font-size:16px;min-height:46px;outline:none;padding:0 2px;font-variant-numeric:tabular-nums}
.posx input::placeholder{font-weight:480;color:var(--s)}.posx .pxfield button{border:0;background:none;padding:0;width:40px;flex:none}
.posx #psb button{width:100%;justify-content:flex-start;min-height:48px;padding:8px 13px;font-size:16px}.posx #psb button span{margin-right:auto;overflow-wrap:anywhere}.posx .pxbank{display:grid;place-items:center;color:white;min-width:32px;padding:4px 6px;font:800 12px/1.3 system-ui;border-radius:7px}
.posx .pxline{display:flex;align-items:center;gap:8px;justify-content:space-between}.posx .pxcap{font-size:13px;font-weight:620;color:var(--s);display:flex;align-items:center;gap:5px;overflow-wrap:anywhere}
.posx .pxcount{margin:16px 3px 9px;font-size:15px;font-weight:740}.posx .pxblock{gap:8px;margin-bottom:10px;background:var(--k);overflow-wrap:anywhere}
.posx .pxblock b{font-size:17px;line-height:1.25;letter-spacing:-.2px}.posx .pxtag{color:var(--m);background:color-mix(in srgb,currentColor 13%,transparent);border-radius:20px;padding:5px 10px;font-size:12px;font-weight:750}
.posx .pxtag.open{color:var(--bl)}.posx .pxtag.bad{color:var(--r)}.posx .pxtag.wait{color:var(--s)}
.posx .pxdata{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--c);padding:9px 0 3px;gap:8px;font-size:14px;font-weight:690}
.posx .pxdata small{display:block;color:var(--s);font-weight:550;font-size:12px;margin-bottom:2px}.posx .pxdata span:last-child{border-left:1px solid var(--c);padding-left:12px}
.posx summary{color:var(--s);cursor:pointer;font-size:13px;font-weight:650;padding:5px 0;list-style:none}.posx summary::-webkit-details-marker{display:none}.posx summary svg{float:right;width:16px}.posx details[open] summary svg{transform:rotate(180deg)}
.posx .pxdetail{border-top:1px solid var(--c);display:grid;grid-template-columns:minmax(70px,35%) 1fr;gap:6px;padding:7px 0;font-size:13px}.posx .pxdetail span:first-child{color:var(--s)}
.posx .pxaction{display:grid;gap:8px}.posx .pxact{display:flex;gap:8px}.posx .pxact>*{flex:1 1 0}
.posx .pxwait{font-weight:630;display:grid;gap:10px;padding:16px 3px;color:var(--m)}.posx .pxwait:after{content:"";background:linear-gradient(90deg,var(--c) 20%,var(--m),var(--c) 80%) 100% 0/230% 100%;height:4px;border-radius:9px;animation:pxrun 1.1s ease-in-out infinite alternate}@keyframes pxrun{to{background-position:0 0}}@media(prefers-reduced-motion:reduce){.posx .pxwait:after{animation:none}}
@media(max-width:350px){.posx .pxbox,.posx .pxblock{padding:10px}.posx .pxrow,.posx .pxact{gap:6px}.posx :is(button,a){padding:6px;font-size:13px;gap:5px}}
`;
  const banka=(ad,kod,renk)=>`<button type="button" data-psbanka aria-haspopup="dialog">${simge('banka')}<span>${esc(ad||'Banka seç')}</span>${kod&&/^#[a-f0-9]{3,8}$/i.test(renk)?`<strong class="pxbank" style="background:${renk};color:${renk==='#ffcb29'?'#2b2100':'#fff'}">${esc(kod)}</strong>`:''}${simge('asagi')}</button>`;
  const form=(b,no,kamera)=>`<div class="pxbox"><div id="psb">${b}</div><div class="pxfield">${simge('ara')}<input id="psk" type="text" enterkeyhint="search" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="Terminal veya seri no" aria-label="Terminal veya seri numarası" value="${esc(no)}"><button type="button" data-pssil aria-label="Numarayı sil" ${no?'':'hidden'}>${simge('x')}</button></div><div class="${kamera?'pxrow':'pxaction'}"><button type="button" class="pxmint" data-psara>${simge('ara')}Sorgula</button>${kamera?`<button type="button" data-psok>${simge('kod')}Barkod okut</button>`:''}</div></div>`;
  const bekle=t=>`<div class="pxwait" role="status">${esc(t||'Kayıtlar aranıyor')}</div>`;
  const sonuc=(L,bank)=>{
    if(!L.length)return '<p role="status">Kayıt bulunamadı.</p>';
    return '<div class="pxcount pxline">'+L.length+' sonuç<span class="pxcap">'+esc(bank)+'</span></div>'+L.map((x,i)=>{
      const E=x.e||[],alan=re=>E.find(([k])=>re.test(k))?.[1],term=alan(/terminal/i),tip=alan(/^(iş|İş|is|İŞ)\s*tip/i),no=/^\d{6,14}$/.test(x.b)?x.b:'';
      const tus=(k,ad,ikon,ana='')=>`<button type="button" class="${ana}" data-psact="${k}" data-psrow="${i}">${simge(ikon)}${ad}</button>`;
      const dugme=no?`<div class="pxaction">${x.al?tus('take','İş emrini üstüme çek','kisi','pxmint'):''}<div class="pxact">${tus('detail','İş detayı','is')}${tus('banks','Bankalar','banka')}</div>${x.sf?tus('print','Servis formu yazdır','is'):''}</div>`:'';
      const bilgi=E.map(([k,v])=>`<div class="pxdetail"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('');
      return `<article class="pxblock"><div class="pxline"><span class="pxcap">${x.b?'İş emri '+esc(x.b):'İş kaydı'}</span>${x.durum?`<span class="pxtag ${esc(x.renk)}">${esc(x.durum)}</span>`:''}</div><b>${esc(x.a||'İşyeri adı yok')}</b>${tip||x.t?`<div class="pxcap">${simge('saat')}${esc([tip,x.t?.replace(/(\d{2}:\d{2}):\d{2}$/,'$1')].filter(Boolean).join(' · '))}</div>`:''}<div class="pxdata"><span><small>Terminal</small>${esc(term||'—')}</span><span><small>${x.renk==='good'?'Kapatan':'Teknisyen'}</small>${esc(x.d||'Bilgi yok')}</span></div>${dugme}${bilgi?`<details><summary>Tüm bilgiler${simge('asagi')}</summary>${bilgi}</details>`:''}</article>`;
    }).join('');
  };
  const yol=(is,no)=>{
    if(!/^\d{6,14}$/.test(no))return '';
    return {detail:'popupisemridetaypos.aspx?opentype=inform&BildirimNo='+no,banks:'popupisemridetayposbankalar.aspx?opentype=new&bildirimno='+no.padStart(12,'0')+'&banktip=Y&callbackfunc=Y',print:'popupPrintServiceForm.aspx?bildirimno='+no}[is]||'';
  };
  return {css,simge,banka,form,sonuc,bekle,yol};
}
// POS ortak görünüm sonu
// POS terminal sorgulama: kompakt form üstte, sonuçlar kaydırılabilir okunur kartlar, sayfa serbest kayar, açık/koyu tema.
(function tsTerminalSearch(){
  if(file!=='sapincidentreportterminalsearchpos')return;
  const root=document.documentElement;
  const css=`
@media screen{
html.ts-term.tk-ops,html.ts-term.tk-ops body{height:auto!important;min-height:100%!important;overflow-x:hidden!important;overflow-y:auto!important;position:static!important;touch-action:auto!important;overscroll-behavior:auto!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u){height:auto!important;max-height:none!important;overflow:visible!important;position:static!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) :is(.RadGrid,.rgDataDiv,.rgMasterTable,.rgMasterTable>tbody,.rgHeaderDiv,.RadAjaxPanel,[id$=Panel]){height:auto!important;max-height:none!important;overflow:visible!important;width:100%!important;max-width:100%!important;min-width:0!important;position:static!important}
/* Form: tek sütun, kompakt alanlar, ARA tam genişlik */
html.ts-term.tk-ops body form:not(#_t):not(#_u) [data-ts-term-form]{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;margin:8px 0!important;padding:10px!important;border-radius:14px!important;box-sizing:border-box!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) [data-ts-term-field]{display:flex!important;flex-direction:column!important;gap:3px!important;min-width:0!important;margin:0!important;padding:0!important;height:auto!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) [data-ts-term-field=wide]{grid-column:1/-1!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) [data-ts-term-form] :is(input[type=text],input:not([type]),select,.RadComboBox,.riTextBox){width:100%!important;max-width:100%!important;min-width:0!important;height:44px!important;min-height:44px!important;box-sizing:border-box!important;margin:0!important;font:600 16px/1.2 system-ui!important;border-radius:10px!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) [data-ts-term-form] :is(input[type=submit],input[type=button],button)[data-ts-term-go]{grid-column:1/-1!important;width:100%!important;height:46px!important;border-radius:12px!important;font:800 16px system-ui!important;background:#2f8f6a!important;color:#fff!important;border:0!important}
/* Sonuçlar: başlık satırı gizli, her kayıt bir kart */
html.ts-term.tk-ops body form:not(#_t):not(#_u) table[data-ts-term-grid]{display:block!important;border:0!important;background:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) table[data-ts-term-grid] :is(thead,.rgHeader,tr.rgCommandRow):not(.rgPager){display:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) table[data-ts-term-grid]>tbody{display:flex!important;flex-direction:column!important;gap:10px!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) table[data-ts-term-grid] tr[data-ts-term-row]{display:grid!important;grid-template-columns:1fr 1fr!important;gap:6px 10px!important;padding:12px!important;border-radius:14px!important;border:1px solid var(--tt-line)!important;background:var(--tt-card)!important;height:auto!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td{display:block!important;width:auto!important;min-width:0!important;height:auto!important;padding:0!important;border:0!important;background:none!important;color:var(--tt-ink)!important;-webkit-text-fill-color:var(--tt-ink)!important;font:600 14px/1.3 system-ui!important;white-space:normal!important;overflow-wrap:anywhere!important;text-align:left!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-label]::before{content:attr(data-ts-label);display:block;font:700 11px/1.3 system-ui;letter-spacing:.03em;text-transform:uppercase;color:var(--tt-muted);-webkit-text-fill-color:var(--tt-muted);margin-bottom:2px}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-empty]{display:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-wide]{grid-column:1/-1!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act]{grid-column:auto!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act]::before{display:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act] :is(a,input,button){display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;min-height:44px!important;box-sizing:border-box!important;border-radius:11px!important;padding:6px 10px!important;font:700 14px/1.2 system-ui!important;text-decoration:none!important;background:var(--tt-btn)!important;color:var(--tt-btn-ink)!important;-webkit-text-fill-color:var(--tt-btn-ink)!important;border:1px solid var(--tt-line)!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act=take] :is(a,input,button){background:#25785a!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:#25785a!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-key]{order:-2!important;grid-column:1/-1!important;font-size:18px!important;font-weight:800!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act]{order:5!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act=take]{order:6!important;grid-column:1/-1!important}
html.ts-term.tk-ops{--tt-card:var(--c-k,#1d282e);--tt-line:var(--c-c,#36484a);--tt-ink:var(--c-t,#eaf5f1);--tt-muted:var(--c-s,#9fc3b8);--tt-btn:var(--c-k2,#26333a);--tt-btn-ink:var(--c-t,#e6f1ec)}
html.ts-term.tk-ops body form:not(#_t):not(#_u) [data-ts-term-form]{background:#1d282e!important;border:1px solid #36484a!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u),html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) :is(div,table,tbody,tr,td,th):not([data-ts-term-row]):not([data-ts-term-row] *):not([data-ts-term-form]){background:transparent!important;background-image:none!important;border-color:#c6dbd2!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) table:not([data-ts-term-grid]):has(input[data-ts-term-go]){background:#fff!important;border:1px solid #c6dbd2!important;border-radius:14px!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) :is(span,label,div,td):not([data-ts-term-row] *){color:#17332b!important;-webkit-text-fill-color:#17332b!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) :is(input[type=text],input:not([type]),select,.riTextBox,.rcbInput):not([data-ts-term-row] *){background:#fff!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important;border:1px solid #b9d3c8!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) input[data-ts-term-go]{background:#2f8f6a!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]{margin:0!important;cursor:pointer}
/* Küçük kart: genel bilgiler; dokununca detaylar */
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]:not(.ts-open)>td[data-ts-more]{display:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]::after{content:'▾  Detayları göster';grid-column:1/-1;order:4;display:flex;align-items:center;justify-content:center;min-height:38px;border:1px dashed var(--tt-line);border-radius:10px;font:800 13.5px system-ui;color:#7de2b8;-webkit-text-fill-color:#7de2b8;background:#ffffff08}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row].ts-open::after{content:'▴  Detayları gizle'}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]{position:relative!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act=dup]{display:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-key]{padding-right:44px!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]::before{content:'▾';position:absolute;top:64px;right:10px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#2f8f6a33;border:1px solid #2f8f6a;color:#7de2b8;-webkit-text-fill-color:#7de2b8;font:900 16px system-ui;transition:transform .15s}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row].ts-open::before{transform:rotate(180deg)}
 (prefers-reduced-motion:reduce){html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]::before{transition:none}}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]::after,html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]::before{color:#17694c;-webkit-text-fill-color:#17694c}
/* Resim düğmeler gizlenir, yerine yazılı düğme */
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act] [data-ts-term-hidden][data-ts-term-hidden]{display:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act] .ts-term-btn{display:flex!important;align-items:center!important;justify-content:center!important;width:100%!important;min-height:46px!important;box-sizing:border-box!important;border-radius:12px!important;padding:6px 10px!important;font:750 14px/1.2 system-ui!important;text-decoration:none!important;background:var(--tt-btn)!important;color:var(--tt-btn-ink)!important;-webkit-text-fill-color:var(--tt-btn-ink)!important;border:1px solid var(--tt-line)!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act=take] .ts-term-btn{background:#25785a!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:#25785a!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act=sf]{grid-column:1/-1!important;order:7!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act=sf] .ts-term-btn{background:#15803d!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:#15803d!important}
/* İşin kimin üstünde olduğu kartın başlık bandında; + iş emrini doğrudan açar */
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who]{order:-3!important;grid-column:1/-1!important;display:flex!important;align-items:center!important;gap:10px!important;height:54px!important;margin:-12px -12px 2px!important;padding:0 6px 0 12px!important;box-sizing:border-box!important;border-radius:13px 13px 0 0!important;background:#26343a!important;border-bottom:2px solid #7de2b8!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who=bos]{border-bottom-color:#7f9690!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who] *{color:#fff!important;-webkit-text-fill-color:#fff!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who] svg{flex:none;width:22px;height:22px}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who=var]>svg,html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who=var]>svg *{color:#7de2b8!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who] small{color:#a9cbbf!important;-webkit-text-fill-color:#a9cbbf!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who]>span{flex:1 1 auto;min-width:0;display:block}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who] small{display:block;font:600 11px/1.2 system-ui!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who] b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font:800 15px/1.15 system-ui!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who] b.uzun{font-size:13px!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who]>button{flex:none!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:3px!important;width:auto!important;min-width:78px!important;height:44px!important;min-height:44px!important;margin:0!important;padding:0 13px 0 9px!important;border:0!important;border-radius:12px!important;background:#a0e8c8!important;font:800 15px/1 system-ui!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who]>button:is(*,:hover,:focus),html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who]>button *{color:#0f3226!important;-webkit-text-fill-color:#0f3226!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who]{background:#e3f2ea!important;border-bottom-color:#2f8f6a!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who=bos]{border-bottom-color:#8fa89d!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who] :is(b,small),html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who]>svg,html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who]>svg *{color:#17332b!important;-webkit-text-fill-color:#17332b!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who]>button{background:#25785a!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who]>button,html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-who]>button *{color:#fff!important;-webkit-text-fill-color:#fff!important}
/* Kart özeti: sitenin sütunları gizli, aynı bilgiler kısa satırlarda */
html:not(.tk-ops) :is(td[data-ts-oz],td[data-ts-who]){display:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row][data-ts-ozet]>td[data-ts-label]{display:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row][data-ts-ozet]::before{display:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row][data-ts-ozet]::after{min-height:34px;font-size:13px}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz]{--oz-i:#7de2b8;order:-2!important;grid-column:1/-1!important;font:600 14px/1.35 system-ui!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz]{--oz-i:#1f7a58}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-h{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-h b{min-width:0;font:800 17px/1.25 system-ui;overflow-wrap:anywhere}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-h em{flex:none;max-width:52%;box-sizing:border-box;font:800 12.5px/1.25 system-ui;padding:4px 10px;border-radius:12px;background:#b45309;color:#fff;-webkit-text-fill-color:#fff}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-h em[data-k=good]{background:#15803d}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-h em[data-k=bad]{background:#dc2626}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-h em[data-k=open]{background:#2563eb}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] :is(.oz-s,.oz-c,i){font-style:normal;font-weight:600;font-size:12.5px;color:var(--tt-muted);-webkit-text-fill-color:var(--tt-muted)}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-s{margin-top:2px}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-o{display:grid;grid-template-columns:18px minmax(0,1fr);gap:8px;padding:5px 0 0}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-o svg{width:18px;height:18px;color:var(--oz-i)}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-o div>span{display:block}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-t{display:flex!important;flex-wrap:wrap;gap:8px;margin-top:4px}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-t a{display:inline-flex;align-items:center;min-height:40px;box-sizing:border-box;padding:0 12px;border:1px solid var(--oz-i);border-radius:11px;font:750 14px system-ui;text-decoration:none;color:var(--oz-i);-webkit-text-fill-color:var(--oz-i)}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-oz] .oz-c{margin-top:8px;padding-top:7px;border-top:1px solid var(--tt-line);line-height:1.5}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]:not(.ts-open)>td[data-ts-oz] .oz-d{display:none}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-act] img{max-width:28px!important;max-height:28px!important}
/* Banka seçimi: renkli düğmeler */
html.ts-term.tk-ops body form:not(#_t):not(#_u) [data-ts-bp-hidden][data-ts-bp-hidden]{position:absolute!important;width:1px!important;height:1px!important;min-height:0!important;overflow:hidden!important;clip-path:inset(50%)!important;opacity:0!important;pointer-events:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp{display:flex;flex-direction:column;gap:8px;width:100%}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-row{display:flex;gap:8px}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp :is(button,input){box-sizing:border-box!important;margin:0!important;font-family:system-ui!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-cur{flex:1 1 auto;min-width:0;min-height:48px!important;height:auto!important;padding:6px 14px!important;text-align:left!important;border-radius:12px!important;border:1px solid var(--tt-line)!important;border-left:6px solid var(--bk)!important;background:var(--tt-card)!important;color:var(--tt-ink)!important;-webkit-text-fill-color:var(--tt-ink)!important;font:800 16px/1.2 system-ui!important;white-space:normal!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-find{flex:none;width:52px;min-height:48px!important;height:auto!important;border-radius:12px!important;border:1px solid #2f8f6a!important;background:#2f8f6a26!important;color:#7de2b8!important;font:700 20px system-ui!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-q{width:100%!important;height:46px!important;padding:0 12px!important;border-radius:12px!important;border:2px solid #2f8f6a!important;font:600 16px system-ui!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-q[hidden],html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp [hidden]{display:none!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-panel>*{flex:none}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-panel{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto;overscroll-behavior:contain;padding:8px;border-radius:12px;border:1px solid var(--tt-line);background:var(--tt-card)}
html.ts-term.tk-ops body form:not(#_t):not(#_u) :is(.ts-bp-known,.ts-bp-other){display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-chip{display:flex!important;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;min-height:50px!important;height:auto!important;padding:6px 9px!important;border-radius:10px!important;border:1px solid var(--tt-line)!important;border-left:5px solid var(--bk,#6b7d86)!important;background:var(--tt-btn)!important;background:color-mix(in srgb,var(--bk,#6b7d86) 18%,var(--tt-card))!important;color:var(--tt-ink)!important;-webkit-text-fill-color:var(--tt-ink)!important;text-align:left!important;white-space:normal!important;overflow-wrap:anywhere}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-chip b{font:900 14px/1.15 system-ui}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-chip.uzun b{font-size:11.5px;letter-spacing:-.02em}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-chip small{font:600 10.5px/1.2 system-ui;opacity:.8}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-chip small:empty{display:none}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-more{min-height:42px!important;border-radius:10px!important;border:1px dashed var(--tt-line)!important;background:transparent!important;color:var(--tt-muted)!important;-webkit-text-fill-color:var(--tt-muted)!important;font:800 14px system-ui!important}
/* Ana sayfadaki gibi ✕ temizle düğmesi */
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-clr-host{position:relative!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) input.ts-clr-in{padding-right:46px!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-clr{display:flex!important;align-items:center;justify-content:center;width:34px!important;min-width:34px!important;height:34px!important;min-height:34px!important;padding:0!important;margin:0!important;border:0!important;border-radius:50%!important;background:#3a4753!important;color:#eff5fa!important;-webkit-text-fill-color:#eff5fa!important;font:700 14px/1 system-ui!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-in-x{position:absolute!important;right:6px;bottom:7px;z-index:2}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-bp-x{flex:none;align-self:center}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-clr[hidden]{display:none!important}
/* Son aramalar */
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th{display:block!important;margin:8px 0!important;padding:0!important;border:1px solid var(--tt-line)!important;border-radius:14px!important;background:var(--tt-card)!important;overflow:hidden!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th button{box-sizing:border-box!important;margin:0!important;border:0!important;border-radius:0!important;background:transparent!important;color:var(--tt-ink)!important;-webkit-text-fill-color:var(--tt-ink)!important;font-family:system-ui!important;white-space:normal!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th button.ts-th-h{display:flex!important;align-items:center;justify-content:space-between;width:100%!important;min-height:46px!important;padding:0 14px!important;font:800 14px system-ui!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th button.ts-th-r{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px;width:100%!important;min-height:52px!important;padding:6px 14px 6px 11px!important;text-align:left!important;border-top:1px solid var(--tt-line)!important;border-left:5px solid var(--bk,#6b7d86)!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th-r b{display:block;font:800 15px/1.25 system-ui;overflow-wrap:anywhere}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th-r small{display:block;font:600 12px/1.3 system-ui;color:var(--tt-muted)!important;-webkit-text-fill-color:var(--tt-muted)!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th-r i{display:block;font:650 13.5px/1.3 system-ui;overflow-wrap:anywhere}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th-s{display:flex;flex-direction:column;align-items:flex-end;gap:4px;text-align:right;max-width:44vw}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th-s em{font:800 12px/1.2 system-ui;padding:4px 9px;border-radius:99px;background:#b45309;color:#fff!important;-webkit-text-fill-color:#fff!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th-s em[data-k=good]{background:#15803d}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th-s em[data-k=bad]{background:#dc2626}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th-s em[data-k=open]{background:#2563eb}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th button:is(.ts-th-x,.ts-th-d){width:100%!important;min-height:44px!important;border-top:1px solid var(--tt-line)!important;color:var(--tt-muted)!important;-webkit-text-fill-color:var(--tt-muted)!important;font:700 13px system-ui!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th button.ts-th-d{color:var(--tt-ink)!important;-webkit-text-fill-color:var(--tt-ink)!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th-m{padding:10px 14px;border-top:1px solid var(--tt-line);font:700 13px/1.4 system-ui;color:#ffb27a!important;-webkit-text-fill-color:#ffb27a!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th-m{color:#8c3b13!important;-webkit-text-fill-color:#8c3b13!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) .ts-th [hidden]{display:none!important}
/* Kartların arkasında kalan sitenin beyaz kabı görünmesin */
html.ts-term.tk-ops body [data-ts-term-shell]:not(#_t):not(#_u):not(#_v){background:transparent!important;overflow:visible!important}
/* Durum rozeti ve kırmızı tarih */
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-tone]{font-size:0!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-tone]::before{font-size:11px!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-tone]>*,html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-tone]{line-height:1.3!important}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-tone]::after{content:attr(data-ts-tone-text);display:inline-block;padding:4px 12px;border-radius:10px;font:800 13.5px/1.3 system-ui;letter-spacing:.02em;background:#b45309;color:#fff;-webkit-text-fill-color:#fff}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-tone=bad]::after{background:#dc2626}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-tone=good]::after{background:#16a34a}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-tone=open]::after{background:#2563eb}
html.ts-term.tk-ops body form:not(#_t):not(#_u) tr[data-ts-term-row]>td[data-ts-date]{color:#ef4444!important;-webkit-text-fill-color:#ef4444!important;font-weight:800!important}
html[data-ts-theme=light].ts-term.tk-ops body #tk-ops#tk-ops{background:#eef5f2!important;border-color:#c6dbd2!important}
html[data-ts-theme=light].ts-term.tk-ops body #tk-ops#tk-ops :is(strong,output,div){color:#17332b!important;-webkit-text-fill-color:#17332b!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) [data-ts-term-form]{background:#ffffff!important;border-color:#c6dbd2!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) [data-ts-term-form] :is(span,label){color:#17332b!important;-webkit-text-fill-color:#17332b!important}
html[data-ts-theme=light].ts-term.tk-ops body form:not(#_t):not(#_u) [data-ts-term-form] :is(input[type=text],input:not([type]),select,.riTextBox,.rcbInput){background:#fff!important;color:#17332b!important;-webkit-text-fill-color:#17332b!important;border:1px solid #c6dbd2!important}
}`;
  const fold=s=>norm(s);
  // Banka seçimi: renkli düğmeler. Bilinen bankalar üstte, kalanı "Diğer"de.
  // Klavye yalnız 🔍 ile açılır. Seçim sitenin kendi kutusuna (RadComboBox veya select) aktarılır.
  const BK={'İŞB':['İş Bankası','#0b5cad'],'ISB':['İş Bankası','#0b5cad'],'GAR':['Garanti BBVA','#00a65a'],'DEN':['DenizBank','#00a3e0'],'ZKB':['Ziraat Katılım','#c8102e'],'FNS':['QNB Finansbank','#7b2d8b'],'QNB':['QNB','#7b2d8b'],'ZRT':['Ziraat Bankası','#e30613'],'YKB':['Yapı Kredi','#2b3990'],'AKB':['Akbank','#e31e24'],'VAK':['VakıfBank','#9c6b00'],'VKF':['VakıfBank','#9c6b00'],'HALK':['Halkbank','#d71920'],'HLK':['Halkbank','#d71920'],'TEB':['TEB','#006b63'],'ING':['ING','#ff6200'],'KVT':['Kuveyt Türk','#00843d'],'KUV':['Kuveyt Türk','#00843d'],'HSBC':['HSBC','#db0011'],'ALB':['Albaraka','#c8102e'],'ODE':['Odeabank','#7a1b3e'],'SEK':['Şekerbank','#00599c'],'FIB':['Fibabanka','#e00034'],'VKT':['Vakıf Katılım','#25477b'],'VAKTL':['Vakıf Katılım','#25477b'],'EMK':['Emlak Katılım','#5c2d91'],'TFK':['Türkiye Finans','#1f6f43']};
  // Üstte duran bankalar, bu sırayla. Ad, sitenin kutuda yazdığı addır (site 10 harfte kesiyor: INGENI-OKC). 11'deki tabloyla aynıdır (pos.test.cjs farkı yakalar).
  const TS_POS_BANKA=[['GAR','Garanti BBVA','#08724b'],['İŞB','İş Bankası','#124886'],['VAK','VakıfBank','#ffcb29'],['AKB','Akbank','#bd1226'],['YKB','Yapı Kredi','#074593'],['FNS','QNB','#703578'],['DEN','DenizBank','#0063a3'],['VAKKATILIM','Vakıf Katılım','#25477b'],['ZRT','Ziraat Bankası','#b71933'],['HALK','Halkbank','#00658c'],['TEB','TEB','#007354'],['ALBARAKA','Albaraka Türk','#00736c'],['HUGIN','HUGIN','#475569'],['ZKB','Ziraat Katılım','#8e1b2e'],['VERYURTICI','Veryurtiçi','#0f766e'],['INGENI-OKC','INGENICO-OKC','#4b5563'],['KUVEYT','Kuveyt Türk','#006558'],['TFKB','Türkiye Finans','#1f6f43'],['SEKERBANK','Şekerbank','#2b752f'],['INGBANK','ING','#af4600']];
  const bankaYeri=t=>{const k=norm(t),f=/^(vaktl|vkt|vak(?:if)?kat)/.test(k)?'vakkatilim':k,i=TS_POS_BANKA.findIndex(b=>norm(b[0])===f);return i<0?99:i;};
  const bankInfo=t=>{const u=TS_POS_BANKA[bankaYeri(t)];if(u)return[u[1],u[2]];const k=String(t||'').trim().toLocaleUpperCase('tr').replace(/\s+/g,'');if(BK[k])return BK[k];const f=norm(t);if(/^ingenicookc$/.test(f))return['INGENICO-OKC','#4b5563'];if(/^hugin/.test(f))return['HUGIN','#475569'];if(/^ingenico.*okc/.test(f))return['INGENICO-OKC','#4b5563'];if(/^veryurtici/.test(f))return['Veryurtiçi','#0f766e'];if(/^albaraka/.test(f))return['Albaraka Türk','#c8102e'];if(/^vak(?:if)?katilim/.test(f))return['Vakıf Katılım','#25477b'];return null;};
  const bankSource=form=>tsBankaKutu(form,window);
  // Yazı kutularına ana sayfadaki gibi ✕: dokununca yazılanı hemen siler.
  function clearButtons(form){
    for(const inp of form.querySelectorAll('input[type=text],input[type=search],input:not([type])')){
      if(inp.closest('.RadGrid,table.rgMasterTable,[data-ts-term-row],.ts-bp,.RadComboBox,[data-ts-bp-hidden]')||inp.readOnly||inp.disabled||inp.offsetParent===null)continue;
      // Barkod tuşu olan kutuda silme tuşunu o koyar.
      if(inp.nextElementSibling?.classList.contains('ts-clr')||inp.__tsBk||window.tsKamera&&inp===inputs(form).s)continue;
      const x=document.createElement('button');x.type='button';x.className='ts-clr ts-in-x';x.setAttribute('aria-label','Yazılanı sil');x.textContent='✕';
      const sync=()=>{x.hidden=!inp.value;};
      x.onclick=e=>{e.preventDefault();inp.value='';inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));sync();inp.focus();};
      inp.addEventListener('input',sync);inp.after(x);inp.parentElement.classList.add('ts-clr-host');inp.classList.add('ts-clr-in');sync();
    }
  }
  // Seri kutusunda barkod düğmesi hep durur, doluyken yanında silme tuşu çıkar. Okunan numara kutuya yazılır; sitenin F8 yolu varsa klavyedeki okuyucu gibi sorgu bir kez başlar (02 tsOkut).
  function barkodDugmesi(form){
    const inp=inputs(form).s;if(!inp||!window.tsKamera?.kutu)return;
    if(inp.__tsBk?.isConnected)inp.__tsBk.__yer();else window.tsKamera.kutu(inp,{hep:true,verildi:k=>{if(window.tsOkut?.ver?.(k))okutuldu(k);}});
  }
  function bankPicker(form){
    const src=bankSource(form);if(!src)return;
    let w=src.el.nextElementSibling?.classList.contains('ts-bp')?src.el.nextElementSibling:null;
    if(!w){
      w=document.createElement('div');w.className='ts-bp';
      w.innerHTML='<div class="ts-bp-row"><button type="button" class="ts-bp-cur"></button><button type="button" class="ts-bp-find" aria-label="Banka ara">🔍</button><button type="button" class="ts-clr ts-bp-x" aria-label="Aramayı temizle" hidden>✕</button></div><input type="search" class="ts-bp-q" placeholder="Banka ara…" hidden><div class="ts-bp-panel" hidden><div class="ts-bp-known"></div><button type="button" class="ts-bp-more">Diğer ▾</button><div class="ts-bp-other" hidden></div></div>';
      src.el.after(w);src.el.setAttribute('data-ts-bp-hidden','');
      const panel=w.querySelector('.ts-bp-panel'),q=w.querySelector('.ts-bp-q'),other=w.querySelector('.ts-bp-other');
      const fill=()=>{
        const items=src.items(),known=w.querySelector('.ts-bp-known'),f=norm(q.value);
        known.replaceChildren();other.replaceChildren();
        // Eşit olan yerinde kalır: tabloda olmayanlar sitenin sırasındadır.
        [...items].sort((a,b)=>bankaYeri(a.text)-bankaYeri(b.text)).forEach(it=>{
          if(/^secin/.test(norm(it.text)))return;
          if(f&&!norm(it.text).includes(f))return;
          const inf=bankInfo(it.text),b=document.createElement('button');b.type='button';
          b.className='ts-bp-chip'+(it.text.length>8?' uzun':'');b.innerHTML='<b></b><small></small>';b.firstChild.textContent=it.text;b.lastChild.textContent=inf&&inf[0]!==it.text?inf[0]:'';
          if(inf)b.style.setProperty('--bk',inf[1]);
          b.onclick=e=>{e.preventDefault();it.pick();panel.hidden=true;q.hidden=true;q.value='';setTimeout(paint,150);};
          (inf||f?known:other).append(b);
        });
        w.querySelector('.ts-bp-more').hidden=!!f||!other.children.length;
      };
      const paint=()=>{const t=src.current(),inf=bankInfo(t),c=w.querySelector('.ts-bp-cur'),yazi=(t&&!/^secin/.test(norm(t))?t+(inf&&inf[0]!==t?' · '+inf[0]:''):'Banka seçin')+'  ▾';if(c.textContent!==yazi)c.textContent=yazi;c.style.setProperty('--bk',inf?inf[1]:'#2f8f6a');};
      w.querySelector('.ts-bp-cur').onclick=e=>{e.preventDefault();panel.hidden=!panel.hidden;if(!panel.hidden){other.hidden=true;fill();}};
      w.querySelector('.ts-bp-more').onclick=e=>{e.preventDefault();other.hidden=!other.hidden;w.querySelector('.ts-bp-more').textContent=other.hidden?'Diğer ▾':'Diğer ▴';};
      w.querySelector('.ts-bp-find').onclick=e=>{e.preventDefault();q.hidden=!q.hidden;panel.hidden=q.hidden;if(!q.hidden){q.value='';fill();q.focus();}};
      const bx=w.querySelector('.ts-bp-x');
      const syncX=()=>{bx.hidden=q.hidden||!q.value;};
      bx.onclick=e=>{e.preventDefault();q.value='';fill();syncX();q.focus();};
      q.addEventListener('input',()=>{fill();syncX();});
      w.querySelector('.ts-bp-find').addEventListener('click',syncX);
      w.paint=paint;
    }
    w.paint();
  }
  // Son aramalar: terminal, banka ve tarih bu tarayıcıda saklanır, cihaz eşitleme açıksa diğer cihazlara da gider. Dokununca aynı sorgu yeniden yapılır.
  const PAST='ts-term-gecmis',AGAIN='ts-term-tekrar';
  let pastOpen=null,pastNote='';
  const busy=()=>!!window.Sys?.WebForms?.PageRequestManager?.getInstance?.()?.get_isInAsyncPostBack?.();
  const past=()=>{try{const a=JSON.parse(localStorage.getItem(PAST)||'[]');return Array.isArray(a)?a.filter(x=>x&&(x.t||x.s)):[];}catch(e){return [];}};
  function inputs(form){
    const out={};
    for(const inp of form.querySelectorAll('input[type=text],input:not([type])')){
      if(inp.closest('.RadGrid,table.rgMasterTable,[data-ts-term-row],.ts-bp,.ts-th,.RadComboBox,[data-ts-bp-hidden]')||!inp.getClientRects().length)continue;
      let k=fold(inp.id+' '+inp.name);
      if(!/terminal|seri/.test(k)){
        // Kimlikten anlaşılmıyorsa kutudan önceki son yazıya bak.
        const w=document.createTreeWalker(form,NodeFilter.SHOW_TEXT);
        for(let n=w.nextNode();n;n=w.nextNode()){if(!(n.compareDocumentPosition(inp)&4))break;if(n.data.trim()&&!n.parentElement.closest('.ts-bp,.ts-th,.ts-clr'))k=fold(n.data);}
      }
      const key=/seri/.test(k)?'s':/terminal/.test(k)?'t':'';
      if(key&&!out[key])out[key]=inp;
    }
    return out;
  }
  // Aramanın sonucu gelince son işin işyeri adı ve durumu geçmiş satırına yazılır. Ekranda duran eski sonuç yeni aramaya yazılmaz.
  const WAITS='ts-term-sonuc';let oldRows=new WeakSet();
  function learn(form){
    let at=0;try{at=+sessionStorage.getItem(WAITS)||0;}catch(e){}
    if(!at||busy())return;
    const rows=[...form.querySelectorAll('tr[data-ts-term-row]')];if(!rows.length||rows.some(r=>oldRows.has(r)))return;
    const cell=(r,re)=>[...r.cells].find(c=>re.test(fold(c.getAttribute('data-ts-label'))));
    const time=r=>{const m=/(\d{1,2})\.(\d{1,2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(cell(r,/^bildirimtarihi/)?.textContent||'');return m?new Date(+m[3],m[2]-1,+m[1],+m[4]||0,+m[5]||0,+m[6]||0).getTime():0;};
    const last=rows.reduce((a,b)=>time(b)>time(a)||(time(b)===time(a)&&(b.dataset.tsNo||'')>(a.dataset.tsNo||''))?b:a),st=cell(last,/^durum$/);
    const w=(cell(last,/^(uyeisyeriadi|isyeriadi)$/)?.textContent||'').replace(/\s+/g,' ').trim(),d=st?.dataset.tsToneText||'',k=st?.dataset.tsTone||'';
    try{sessionStorage.removeItem(WAITS);if(w||d)localStorage.setItem(PAST,JSON.stringify(past().map(x=>x.a===at?{...x,w,d,k}:x)));}catch(e){}
  }
  // Mac yedeği (kullanıcı isteği, 2026-12-28: "hiç kaybolmasın, Mac'e gönder"). Panel bu tarayıcıya bağlıysa aramalar şifreli olarak Mac'e gider, Mac eksik olanları geri verir (09 arama.py).
  // Mac kapalıysa mesaj aktarmada 12 saat bekler, cevap sonraki açılışta gelir. 'ts-term-yedek': son gönderilen, 'ts-term-sil': geçmişin elle temizlendiği an.
  const YEDEK='ts-term-yedek',SIL='ts-term-sil',silAn=()=>{try{return +localStorage.getItem(SIL)||0;}catch(e){return 0;}},bagli=()=>{try{return !!localStorage.getItem('ts-panel-bag');}catch(e){return false;}};
  // Mac'e şifreli sorar; cevap gelmezse null döner.
  async function macSor(o){
    const m=await window.tsGunSes?.();if(!m)return null;
    const t=Date.now(),kapat=[];
    try{
      let p=await m.kilitle('arama',{t,...o});
      // Aktarmanın tek mesaj sınırı 4096 bayttır.
      if(p.length>4000)p=await m.kilitle('arama',{t,...o,l:o.l.slice(0,8)});
      const cevap=new Promise(ok=>{for(const s of m.S){const e=new EventSource(s+'/'+m.konu+'z/sse?since=30s');kapat.push(()=>e.close());e.onmessage=o=>{try{m.ac('arama-yedek',JSON.parse(o.data).message).then(v=>{if(v?.t===t)ok({...v,l:Array.isArray(v.l)?v.l.filter(x=>x&&(x.t||x.s)):[]});},()=>{});}catch(x){}};}});
      await Promise.any(m.S.map(async s=>{const r=await fetch(s+'/'+m.konu+'y',{method:'POST',body:p,signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(r.status);}));
      return await Promise.race([cevap,new Promise(ok=>setTimeout(ok,12000,null))]);
    }catch(e){return null;}finally{for(const f of kapat)f();}
  }
  const yedekIz=()=>{try{return JSON.parse(localStorage.getItem(YEDEK)||'null')||{};}catch(e){return{};}};
  let yedekte=false;
  async function yedekle(){
    if(yedekte||document.hidden||navigator.onLine===false||!bagli()||!window.tsGunSes||!tsModeOn())return;
    const iz=()=>[silAn(),...past().map(x=>x.a+(x.w||x.d?'+':''))].join(),yaz=o=>{try{localStorage.setItem(YEDEK,JSON.stringify({z:iz(),t:Date.now(),...o}));}catch(e){}};
    const d=yedekIz();
    if(d.z===iz()&&Math.abs(Date.now()-d.t)<(d.ok?6e5:6e4))return;
    yedekte=true;yaz({ok:0,n:d.n});
    try{
      const v=await macSor({c:silAn(),l:past()});if(!v)return;
      // Beklerken yeni arama yapılmış olabilir; kayıt yeniden okunup birleştirilir.
      const once=past(),son=esitBirlestir.merge({term:{c:silAn(),l:once}},{term:{c:+v.c||0,l:v.l}}).term;
      if(son.c>silAn())localStorage.setItem(SIL,String(son.c));
      if(esitBirlestir.str(son.l)!==esitBirlestir.str(once))localStorage.setItem(PAST,JSON.stringify(son.l));
      yaz({ok:1,n:+v.n||0});const form=document.querySelector('form');if(form)history(form);
    }catch(e){}finally{yedekte=false;}
  }
  // "Daha eski aramalar" (kullanıcı isteği, 2026-12-28): 20'den eskiler Mac'ten yirmişer gelir. Yalnız ekranda durur, bu tarayıcıya kaydedilmez.
  // eskiBas: getirilenlerin eklendiği listenin en eski araması; liste kayarsa getirilenler kapanır, arada satır eksik kalmaz.
  let eski=[],eskiBas=0,eskiHal='';
  async function dahaEski(form){
    const son=past().at(-1);if(eskiHal==='bekle'||!son)return;
    if(!eski.length)eskiBas=son.a;eskiHal='bekle';history(form);
    const v=await macSor({c:silAn(),l:[],e:(eski.at(-1)||son).a});
    eskiHal=v?'':'hata';
    if(v&&past().at(-1)?.a===eskiBas){eski=eski.concat(v.l);if(!v.l.length)eskiHal='bitti';}
    const f=document.querySelector('form');if(f)history(f);
  }
  addEventListener('storage',e=>{const f=e.key===PAST&&document.querySelector('form');if(f)history(f);});
  setTimeout(yedekle,1000);setInterval(yedekle,2e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden)yedekle();});
  function remember(form){
    try{sessionStorage.removeItem(WAITS);}catch(e){}
    oldRows=new WeakSet(form.querySelectorAll('tr[data-ts-term-row]'));
    const f=inputs(form),t=(f.t?.value||'').trim(),s=(f.s?.value||'').trim();if(!t&&!s)return;
    let b='';try{b=bankSource(form)?.current()||'';}catch(e){}
    if(/^secin/.test(norm(b)))b='';
    const same=x=>norm(x.t)===norm(t)&&norm(x.s)===norm(s)&&norm(x.b)===norm(b);
    const a=Date.now(),was=past().find(same)||{};
    try{localStorage.setItem(PAST,JSON.stringify([{b,t,s,a,w:was.w,d:was.d,k:was.k},...past().filter(x=>!same(x))].slice(0,20)));sessionStorage.setItem(WAITS,String(a));}catch(e){}
    pastNote='';
  }
  document.addEventListener('click',e=>{const go=e.target.closest?.('[data-ts-term-go]');if(go&&go.form&&root.classList.contains('tk-ops'))remember(go.form);},true);
  // Barkod okuyucu (F8) ve Enter, ARA'ya basmadan da sorgu başlatabilir. F8 numaradan önce gelebildiği için kutu dolup durulunca kaydedilir.
  function okutuldu(inp){
    const bak=(n,once)=>{const k=inp.isConnected?inp:document.getElementById(inp.id),v=k?.value.trim();if(v&&v===once)return remember(k.form);if(n<60)setTimeout(bak,30,n+1,v);};
    bak(0,inp.value.trim());
  }
  document.addEventListener('keydown',e=>{
    if(e.key!=='F8'&&e.key!=='Enter'||!e.target?.form||!root.classList.contains('tk-ops'))return;
    const f=inputs(e.target.form);if(e.target===f.t||e.target===f.s)okutuldu(e.target);
  },true);
  function again(x){
    try{sessionStorage.setItem(AGAIN,JSON.stringify({b:x.b,t:x.t,s:x.s,at:Date.now()}));}catch(e){}
    pastNote='';repeat();
  }
  // Banka seçimi sayfayı yenileyebilir; kalan adım yenilemeden sonra sürer. Banka tutmadan sorgu yapılmaz.
  let repeatT=0;
  function repeat(){
    clearTimeout(repeatT);
    let x=null;try{x=JSON.parse(sessionStorage.getItem(AGAIN)||'null');}catch(e){}
    if(!x)return;
    const stop=note=>{try{sessionStorage.removeItem(AGAIN);}catch(e){}pastNote=note||'';};
    if(Date.now()-x.at>60000){stop();return;}
    const form=document.querySelector('form'),go=form?.querySelector('[data-ts-term-go]');
    if(Date.now()-x.at>12000){stop(x.b+' bankası seçilemedi. Bankayı elle seçip ARA’ya basın.');if(form)history(form);return;}
    if(!go||busy()){repeatT=setTimeout(repeat,250);return;}
    if(x.b){
      const src=bankSource(form);
      if(!src||norm(src.current())!==norm(x.b)){
        const it=src?.items().find(i=>norm(i.text)===norm(x.b));
        if(it&&!x.p){x.p=1;try{sessionStorage.setItem(AGAIN,JSON.stringify(x));}catch(e){}it.pick();}
        repeatT=setTimeout(repeat,250);return;
      }
    }
    const f=inputs(form);
    if(x.t&&!f.t||x.s&&!f.s){repeatT=setTimeout(repeat,250);return;}
    for(const k of ['t','s'])if(f[k]&&f[k].value!==x[k]){
      const w=window.$find?.(f[k].id);
      if(w?.set_value)w.set_value(x[k]);else f[k].value=x[k];
      for(const n of ['input','change'])f[k].dispatchEvent(new Event(n,{bubbles:true}));
    }
    stop();if(busy()){try{sessionStorage.setItem(AGAIN,JSON.stringify(x));}catch(e){}repeatT=setTimeout(repeat,250);return;}
    go.click();
  }
  function when(a){
    const d=new Date(a),p=n=>String(n).padStart(2,'0'),g=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),n=Math.round((g(new Date())-g(d))/864e5);
    return [n===0?'Bugün':n===1?'Dün':p(d.getDate())+'.'+p(d.getMonth()+1)+'.'+d.getFullYear(),p(d.getHours())+':'+p(d.getMinutes())];
  }
  function history(form){
    const go=form.querySelector('[data-ts-term-go]');if(!go)return;
    const yakin=past();if(eski.length&&yakin.at(-1)?.a!==eskiBas)eski=[],eskiHal='';
    const list=yakin.concat(eski),kalan=bagli()&&eskiHal!=='bitti'?(yedekIz().n||0)-list.length:0;let w=form.querySelector('.ts-th');
    if(!list.length){w?.remove();return;}
    if(!w){
      // Arama kutularının tamamını saran en küçük kabın hemen altına.
      const f=Object.values(inputs(form));let box=go.parentElement;
      while(box&&box!==form&&!f.every(i=>box.contains(i)))box=box.parentElement;
      if(!box||box===form){box=go;while(box.parentElement!==form)box=box.parentElement;}
      box=/^(TBODY|TR|TD)$/.test(box.tagName)?box.closest('table'):box;
      w=document.createElement('div');w.className='ts-th';w.setAttribute('data-ts-own','');
      const h=document.createElement('button');h.type='button';h.className='ts-th-h';
      h.onclick=()=>{pastOpen=h.getAttribute('aria-expanded')!=='true';w.dataset.k='';history(form);};
      w.append(h);box.after(w);
    }
    // Sonuç varken kapalı durur, kartların önünü kapatmaz.
    const open=pastOpen??!form.querySelector('[data-ts-term-row]'),key=JSON.stringify([open,pastNote,list,kalan,eskiHal,new Date().getDate()]);
    if(w.dataset.k===key)return;
    w.dataset.k=key;
    const h=w.firstChild;h.replaceChildren('Son aramalar ('+list.length+')',Object.assign(document.createElement('span'),{textContent:open?'▴':'▾'}));
    h.setAttribute('aria-expanded',String(open));
    const rows=[];
    if(pastNote){const m=document.createElement('div');m.className='ts-th-m';m.setAttribute('role','status');m.textContent=pastNote;rows.push(m);}
    if(open){
      for(const x of list){
        const b=document.createElement('button'),l=document.createElement('span'),n=document.createElement('b'),k=document.createElement('small'),d=document.createElement('small'),inf=bankInfo(x.b),[day,hour]=when(x.a);
        b.type='button';b.className='ts-th-r';if(inf)b.style.setProperty('--bk',inf[1]);
        n.textContent=x.t||'Seri '+x.s;k.textContent=(x.b||'Banka seçilmedi')+(inf&&norm(inf[0])!==norm(x.b)?' · '+inf[0]:'')+(x.t&&x.s?' · Seri '+x.s:'');
        d.textContent=day+' '+hour;l.append(n);
        if(x.w){const i=document.createElement('i');i.textContent=x.w;l.append(i);}
        l.append(k);
        const side=document.createElement('span');side.className='ts-th-s';
        if(x.d){const e=document.createElement('em');e.dataset.k=x.k||'wait';e.textContent=x.d;side.append(e);}
        side.append(d);b.append(l,side);b.onclick=()=>again(x);rows.push(b);
      }
      if(kalan>0){
        const e=document.createElement('button');e.type='button';e.className='ts-th-d';e.disabled=eskiHal==='bekle';
        e.textContent=eskiHal==='bekle'?'Mac’ten getiriliyor…':eskiHal==='hata'?'Mac cevap vermedi, yeniden dene':'Daha eski aramalar ('+kalan+')';
        e.onclick=()=>dahaEski(form);rows.push(e);
      }
      const c=document.createElement('button');c.type='button';c.className='ts-th-x';c.textContent='Geçmişi temizle';
      c.onclick=()=>{if(confirm((window.tsEsitle?.on()||bagli()?'Son aramalar bütün cihazlarında silinsin mi?':'Son aramalar silinsin mi?')+(bagli()?' Mac’teki yedekte kalır.':''))){try{localStorage.setItem(SIL,String(Date.now()));localStorage.removeItem(PAST);}catch(e){}pastNote='';eski=[];eskiHal='';history(form);yedekle();}};rows.push(c);
    }
    w.replaceChildren(h,...rows);
  }
  // İşin üstünde olduğu kişi: sitenin sonuç tablosundaki teknisyen sütunu. Kod, açıklama ve telefon sütunları sayılmaz.
  const WHO=[/^teknisyen(?:ad.*|ismi)?$/,/teknisyen|kapatan|sorumlu|atanan|issahibi|gorevli|personel|calisan|muhendis|kullanici/];
  function whoOf(heads,row){
    const all=heads.map((h,i)=>[fold(h),i]).filter(([k,i])=>WHO[1].test(k)&&!/depo|kod|no$|numara|aciklama|not|tarih|saat|tel|gsm|hata|uzerineal|ustune|olustur|acan|kaydeden|giren|degistir/.test(k)&&row.cells[i]&&!row.cells[i].hasAttribute('data-ts-act'));
    if(!all.length)return null;
    all.sort((a,b)=>WHO[0].test(b[0])-WHO[0].test(a[0]));
    const vals=all.map(([,i])=>row.cells[i].textContent.replace(/\s+/g,' ').trim()).filter(v=>v&&!/^[-–—.0]+$/.test(v));
    return vals.find(v=>/\p{L}{2}/u.test(v))||vals[0]||'';
  }
  function openJob(no){
    // İş listesindeki + ile aynı sayfa ve aynı sekme adı; sekme açıksa yarım kalan form korunur.
    const url='/TEKNODESK/SAPCONTENT/popup/pages/popupisemridetaypos.aspx?opentype=inform&BildirimNo='+encodeURIComponent(no);
    let w=null;try{w=window.open('','tdk_job_'+no,'width=1200,height=920,left=60,top=20,resizable=yes,scrollbars=yes');}catch(e){}
    if(!w){alert('İş açılamadı. Tarayıcının açılır pencere iznini kontrol et.');return;}
    let here=false;try{here=/isemridetaypos/i.test(w.location.pathname);}catch(e){}
    if(!here)w.location.href=url;
    try{w.focus();}catch(e){}
  }
  const USER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-5.5 8-5.5s6.5 1.5 8 5.5"/></svg>';
  const PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  function whoBand(row,heads,tone){
    let td=row.querySelector(':scope>td[data-ts-who]');
    if(!td){
      td=document.createElement('td');td.setAttribute('data-ts-who','');
      td.innerHTML=USER+'<span><small></small><b></b></span><button type="button" aria-label="İş emrini aç" title="İş emrini aç">'+PLUS+'Aç</button>';
      td.querySelector('button').onclick=e=>{e.preventDefault();e.stopPropagation();openJob(row.dataset.tsNo);};
      row.append(td);
    }
    const who=whoOf(heads,row),label=who?(tone==='good'?'Kapatan':tone==='open'||!tone?'Kimin üstünde':'Teknisyen'):'';
    const text=who===null?'Teknisyen bilgisi gelmedi':who||'Kimsenin üstünde değil';
    const small=td.querySelector('small'),b=td.querySelector('b');
    if(td.getAttribute('data-ts-who')!==(who?'var':'bos'))td.setAttribute('data-ts-who',who?'var':'bos');
    if(small.textContent!==label)small.textContent=label;
    if(b.textContent!==text)b.textContent=text;
    b.classList.toggle('uzun',text.length>24);
    td.querySelector('button').hidden=!row.dataset.tsNo;
  }
  // Kart özeti. Tanınmayan dolu sütunlar en alttaki satırda adıyla kalır; hiçbir bilgi atılmaz.
  const OZ={tarih:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',yer:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    kisi:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',not:'<path d="M4 5h16v11H9l-5 4z"/>',durum:'<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>'};
  function summary(row,heads,tone){
    const who=row.querySelector(':scope>td[data-ts-who] b')?.textContent||'';
    const cells=[...row.cells].map((td,i)=>({h:heads[i]||'',k:fold(heads[i]||''),v:td.textContent.replace(/\s+/g,' ').trim(),td})).filter(c=>c.h&&c.v&&!/^[-–—]+$/.test(c.v)&&c.td.hasAttribute('data-ts-label'));
    let td=row.querySelector(':scope>td[data-ts-oz]');
    const sig=JSON.stringify([tone,who,cells.map(c=>[c.k,c.v])]);
    if(td?.dataset.k===sig)return;
    const take=re=>{const c=cells.find(c=>!c.u&&re.test(c.k));if(c)c.u=1;return c?.v||'';},all=re=>cells.filter(c=>!c.u&&re.test(c.k)).map(c=>(c.u=1,c));
    const no=take(/^isemri(numarasi|no)/),name=take(/^(uyeisyeriadi|isyeriadi)$/);
    if(!no&&!name){td?.remove();row.removeAttribute('data-ts-ozet');return;}
    const st=cells.find(c=>c.k==='durum');if(st)st.u=1;
    const show=st?.td.dataset.tsToneText||'',det=take(/^durumdetay/),same=det&&norm(det).includes(norm(show));
    const type=take(/^isemri(adi|tipi|turu)$/),bank=take(/^musteriadi$/),term=take(/^terminal(no|numarasi)$/);
    const time=v=>v.replace(/^(\d{1,2}\.\d{1,2}\.\d{4} \d{1,2}:\d{2}):\d{2}$/,'$1'),opened=time(take(/^bildirimtarihi/)),closed=time(take(/^kapa(ma|nma|nis|tma)tarihi/));
    const adr=take(/^adres/),place=[take(/^ilce$/),take(/^il$/)].filter(Boolean).join(' / '),person=take(/^yetkili(adi|kisi)?$/),note=take(/^teknisyen(notu|aciklama(si)?)$/);
    for(const c of cells)if(!c.u&&/^teknisyen/.test(c.k)&&norm(c.v)===norm(who))c.u=1;
    // Telefonlar düğme olur. Seri, terminal ve üye numarası telefon sayılmaz.
    const tels=[],pull=v=>v.replace(/(^|[^\d])(?:(?:\+?90|0)?[ -]?\(?(5\d{2})\)?|(?:\+?90|0)[ -]?\(?([2-4]\d{2})\)?)[ -]?(\d{3})[ -]?(\d{2})[ -]?(\d{2})(?!\d)/g,(m,p,a,b,c,d,e,at,src)=>{
      if(/(seri|terminal|uye|imei|sicil|vergi|tckn|\bsn|\btc)[^\d]{0,12}$/.test(authFold(src.slice(Math.max(0,at-16),at+p.length))))return m;
      const t='0'+(a||b)+c+d+e;if(!tels.includes(t))tels.push(t);return p+' ';});
    const texts=[];
    for(const c of all(/^(yetkili|irtibat)?(tel|telefon|gsm|cep)/)){const x=pull(c.v).replace(/[\s,;/-]+/g,' ').trim();if(x)texts.push([c.h,x]);}
    for(const c of all(/aciklama/)){
      const n=tels.length;let x=pull(c.v);
      if(adr)x=x.replace(adr,' ');
      if(tels.length>n)x=x.replace(/(^|\s)(gsm|tel|telefon|cep)( ?no)?\s*[:.]?(?=\s|$)/gi,' ');
      x=x.replace(/\s+/g,' ').replace(/^[\s,;:/-]+|[\s,;:/-]+$/g,'');
      if(/[\p{L}\d]/u.test(x))texts.push([c.h,x]);
    }
    const el=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids.filter(k=>k!==''&&k!=null));return e;};
    const line=(icon,...kids)=>{const o=el('div','oz-o');o.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+OZ[icon]+'</svg>';o.append(el('div','',...kids));return o;};
    const pair=(v,t)=>v?el('span','',v+' ',el('i','',t)):'';
    const head=el('div','oz-h',el('b','',name||no));
    if(show){const e=el('em','',same?det[0]+det.slice(1).toLocaleLowerCase('tr'):show);e.dataset.k=tone||'wait';head.append(e);}
    const top=[head,el('div','oz-s',[name?no:'',type,bank,term?'Terminal '+term:''].filter(Boolean).join(' · '))],more=[];
    if(det&&!same)top.push(line('durum',det));
    if(opened||closed)top.push(line('tarih',pair(opened,'açıldı'),pair(closed,'kapandı')));
    if(adr||place)more.push(line('yer',adr?el('span','',adr):'',place?el('i','',place):''));
    if(person||tels.length)more.push(line('kisi',person?el('span','',person):'',tels.length?el('span','oz-t',...tels.map(t=>{const a=el('a','',t.replace(/^(\d{4})(\d{3})(\d{2})(\d{2})$/,'$1 $2 $3 $4'));a.href='tel:'+t;a.onclick=e=>e.stopPropagation();return a;})):''));
    if(note)more.push(line('not',el('i','','Teknisyen notu: '),note));
    for(const [h,x] of texts)more.push(line('not',el('i','',h+': '),x));
    const SHORT={uyeisyerino:'Üye işyeri',musteriisemrino:'Müşteri no',subekodu:'Şube',oncelik:'Öncelik'};
    const codes=cells.filter(c=>!c.u).map(c=>(SHORT[c.k]||c.h)+' '+c.v);
    if(codes.length)more.push(el('div','oz-c',codes.join(' · ')));
    if(!td){td=document.createElement('td');td.setAttribute('data-ts-oz','');row.append(td);}
    td.dataset.k=sig;td.replaceChildren(...top,el('div','oz-d',...more));row.setAttribute('data-ts-ozet','');
  }
  // Özgün form ve sonuç düğmeleri TeknoDesk'te kalır. Sorgu ve geçmiş aynı formu kullanır.
  const ui=tsPosUI(),pano=document.createElement('section'),ic=pano.attachShadow({mode:'open'}),bul=s=>ic.querySelector(s);
  pano.id='ts-pos-kartlar';
  const stil=document.createElement('style');
  stil.textContent=`#ts-pos-kartlar{display:none}
  @media screen{
    html.ts-term.tk-ops body #ts-pos-kartlar{display:block!important;box-sizing:border-box;padding:0 12px;margin:0 auto 10px}
    html.ts-term.tk-ops body form:not(#_t):not(#_u) [data-ps-eski][data-ps-eski],html.ts-term.tk-ops body [data-ps-bekle]{
      position:absolute!important;inset:auto auto auto -3000px!important;clip-path:inset(100%)!important;pointer-events:none!important}
    html.ts-term.tk-ops body [data-ps-bekle]{display:none!important}
  }`;
  (document.head||root).append(stil);
  let sonuc=[],bag=new Map(),gosterilen='',aranan='',sonBanka='',sonForm,sonucBanka='',yuk=false,gecikme;
  const bankaAd=t=>bankInfo(t)?.[0]||t;
  // Banka penceresi iPhone panelindekiyle aynıdır (11 psBankaCiz): bilinenler üstte, kalanı aramalı "Diğer"de.
  let tum=false;
  const bankaKapat=()=>{const p=bul('dialog');if(!p.open||p.inert)return;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return p.close();p.inert=true;p.animate([{},{transform:'translateY(45%)',opacity:0}],{duration:180,easing:'ease-in'}).finished.catch(()=>{}).then(()=>{p.inert=false;p.close();});};
  function bankaDoldur(){
    const sec=bankSource(document.querySelector('form'));if(!sec)return;
    const f=norm(bul('dialog input').value),simdi=norm(sec.current()),liste=bul('.pxbankalar');liste.replaceChildren();
    bul('dialog').classList.toggle('tum',tum);bul('.pxara').hidden=!tum;bul('[data-pxdiger]').hidden=tum;
    const L=sec.items().filter(x=>!/^((lutfen|bir|banka)*sec(in|iniz)?)?$/.test(norm(x.text))).sort((a,b)=>bankaYeri(a.text)-bankaYeri(b.text));
    for(const it of L){
      const t=it.text,ad=bankaAd(t),renk=bankInfo(t)?.[1]||'#4d6470';
      if(tum?f&&!norm(t+ad+(t==='FNS'?'finansbank':'')).includes(f):bankaYeri(t)===99&&norm(t)!==simdi)continue;
      const b=document.createElement('button'),y=document.createElement('span');b.type='button';y.textContent=ad;b.append(y);
      if(ad!==t&&t.length<5){const k=document.createElement('small');k.textContent=t;b.append(k);}
      b.style.background=renk;b.style.color=renk==='#ffcb29'?'#2b2100':'#fff';b.setAttribute('aria-pressed',String(norm(t)===simdi));
      b.onclick=()=>{bul('dialog').close();aranan=bul('#psk').value;sessionStorage.setItem('ts-pos-girdi',aranan);it.pick();later();};
      liste.append(b);
    }
    if(!liste.firstChild)liste.innerHTML='<p>Bu adla kayıt yok.</p>';
  }
  function bankaAc(){
    if(!bankSource(document.querySelector('form')))return;
    const p=bul('dialog');tum=false;bul('dialog input').value='';bankaDoldur();p.showModal();p.scrollTop=0;
  }
  function bekle(t){
    if(!pano.isConnected)return;
    yuk=!!t;bul('#pxdurum').innerHTML=t?ui.bekle(t):'';
    bul('#pxson').inert=yuk;bul('.pxbox').inert=yuk;clearTimeout(gecikme);
    if(yuk)gecikme=setTimeout(()=>{bekle('');bul('#pxdurum').textContent='Yanıt gecikti. Yeniden işlem yapmadan önce sonucu kontrol et.';},45000);
  }
  function yaz(t){aranan=t;bul('#psk').value=t;bul('[data-pssil]').hidden=!t;}
  function ara(){
    if(yuk||busy())return;
    const no=tsSeriSap(bul('#psk').value),b=bankSource(document.querySelector('form'))?.current();
    if(!/^[\w*./-]{4,40}$/.test(no)){bul('#pxdurum').textContent='Numarayı kontrol et.';return;}
    if(!b||/^(lutfen|bir|banka)*sec(in|iniz)?$/.test(norm(b))){bankaAc();return;}
    yaz(no);sonucBanka=b;
    const seri=/\*/.test(no)||no.length>10;
    again({b,t:seri?'':no,s:seri?no:''});
  }
  async function tik(e){
    const btn=e.target.closest('button');if(!btn||yuk||busy())return;
    e.preventDefault();
    const d=btn.dataset;
    if('psbanka'in d)return bankaAc();
    if('pxkapat'in d)return bankaKapat();
    if('pxdiger'in d){tum=true;bankaDoldur();bul('dialog').scrollTop=0;return;}
    if('pssil'in d){yaz('');return bul('#psk').focus();}
    if('psara'in d)return ara();
    if('psok'in d){const n=await window.tsKamera?.barkod({ad:'POS seri numarasını okut',sure:700});if(n){yaz(n);ara()}return;}
    const x=sonuc[+d.psrow],r=bag.get(x);if(!r?.row?.isConnected)return;
    if(d.psact==='take'){
      if(!x.al||!r.al?.isConnected||r.al.matches(':disabled,[aria-disabled=true]'))return;
      if(!confirm([x.a,'İş emri '+x.b,'Teknisyen '+(x.d||'Bilgi yok'),'Bu iş emrini üstüne almak istiyor musun?'].join('\n')))return;
      const kontrol=new Map(),ayni=tsPosTablo(document,kontrol,true)?.L?.filter(y=>y.b===x.b);
      if(ayni?.length!==1||kontrol.get(ayni[0])?.al!==r.al||ayni[0].d!==x.d){bul('#pxdurum').textContent='Kayıt değişti. Yeniden sorgula.';return;}
      btn.disabled=true;r.al.click();return;
    }
    const o=r.row.querySelector('td[data-ts-act="'+d.psact+'"] [data-ts-term-hidden]');
    if(o)return o.click();
    if(d.psact==='detail')return openJob(x.b);
    const yol=ui.yol(d.psact,x.b);if(yol)window.open('/TEKNODESK/SAPCONTENT/popup/pages/'+yol,'_blank','noopener');
  }
  function panoCiz(form){
    const src=bankSource(form),f=inputs(form),go=form.querySelector('[data-ts-term-go]');
    if(!src||!go||!f.t||!f.s)return;
    const t=src.current(),b=/^(lutfen|bir|banka)*sec(in|iniz)?$/.test(norm(t))?'':t;
    const yerlestir=()=>document.querySelector('#tk-ops')?.after(pano);
    if(!pano.isConnected){
      yerlestir();if(!pano.isConnected)form.before(pano);
      aranan=sessionStorage.getItem('ts-pos-girdi')||f.t.value||f.s.value||'';sessionStorage.removeItem('ts-pos-girdi');
      ic.innerHTML='<style>'+ui.css+`dialog{color:var(--t);background:#1b2226;border:0;border-radius:26px 26px 0 0;inset:auto 0 0;margin:0 auto;padding:12px 14px calc(16px + env(safe-area-inset-bottom,0px));width:100%;max-width:470px;max-height:calc(100dvh - 40px);overflow-y:auto;overscroll-behavior:contain}.pday dialog{background:var(--f)}dialog[open]{display:flex;flex-direction:column;gap:9px;animation:pxyuk .2s cubic-bezier(.2,.8,.2,1)}dialog.tum{height:calc(100dvh - 40px)}dialog>*{flex:none}dialog::backdrop{background:#0b0d10b8}@keyframes pxyuk{from{transform:translateY(50%);opacity:.4}}@media(prefers-reduced-motion:reduce){dialog[open]{animation:none}}dialog header{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}dialog h2{margin:0;font-size:20px;line-height:1.2;color:inherit}.posx dialog header button{width:44px;height:44px;border:0;border-radius:50%;padding:0;flex:none}.pxbankalar{display:grid;grid-template-columns:1fr 1fr;gap:7px}.pxbankalar p{margin:0;grid-column:1/-1;color:var(--s)}.posx .pxbankalar button{justify-content:space-between;text-align:left;min-height:50px;border:0;padding:0 13px;font-size:15.5px;line-height:1.15}.posx .pxbankalar button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pxbankalar small{flex:none;font-size:12px;font-weight:700}.posx .pxbankalar [aria-pressed=true]{box-shadow:inset 0 0 0 3px var(--m)}.posx [data-pxdiger]{min-height:48px;border:0;background:var(--k2,#ffffff14);font-size:15px}.posx.pday [data-pxdiger],.posx.pday dialog header button{background:#08674b14}.posx [data-pxdiger] svg{transform:rotate(-90deg)}#pxdurum:not(:empty){margin-top:8px}</style><div class="posx">`+ui.form('',aranan,!!window.tsKamera?.barkod)+'<div id="pxdurum" role="status"></div><div id="pxson"></div><dialog aria-label="Banka seç"><header><h2>Hangi banka?</h2><button type="button" data-pxkapat aria-label="Banka listesini kapat">'+ui.simge('x')+'</button></header><label class="pxfield pxara" hidden>'+ui.simge('ara')+'<input type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Banka ya da firma ara" placeholder="Banka ya da firma ara"></label><div class="pxbankalar"></div><button type="button" data-pxdiger>Diğer'+ui.simge('asagi')+'</button></dialog></div>';
      ic.addEventListener('click',tik);
      bul('dialog input').oninput=bankaDoldur;
      bul('dialog').onclick=e=>{if(e.target===e.currentTarget&&e.clientY<e.target.getBoundingClientRect().top)bankaKapat();};
      bul('dialog').oncancel=e=>{e.preventDefault();bankaKapat();};
      bul('#psk').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur();ara()}};
      bul('#psk').oninput=e=>{aranan=e.target.value;bul('[data-pssil]').hidden=!aranan};
    }
    bul('.posx').classList.toggle('pday',root.dataset.tsTheme==='light');
    if(sonForm!==f.t){sonForm=f.t;const v=f.t.value||f.s.value;if(v)yaz(v);}
    if(sonBanka!==b||!bul('#psb').firstChild){sonBanka=b;bul('#psb').innerHTML=ui.banka(bankaAd(b),b,bankInfo(b)?.[1]);}
    const gizle=el=>{if(el&&!el.hasAttribute('data-ps-eski'))el.setAttribute('data-ps-eski','');};
    for(const el of [f.t,f.s,src.el,go]){
      const kap=el.closest('tr,.controls-panel,.form-group,[data-ts-term-field]')||el;
      if(!kap.querySelector('.RadGrid,.rgMasterTable,.validator,.alert'))gizle(kap);
      else gizle(el);
    }
    if(src.el.nextElementSibling?.matches('.ts-bp'))gizle(src.el.nextElementSibling);
    const ICERIK='.RadGrid,.rgMasterTable,.validator,.alert,.ts-th',kap=(k,bos,ad)=>{if(!bos){if(k.getAttribute('data-ps-eski')===ad)k.removeAttribute('data-ps-eski');}else if(!k.hasAttribute('data-ps-eski'))k.setAttribute('data-ps-eski',ad);};
    const kutular=new Set([go,src.el,f.t].map(x=>x.closest('[data-ts-term-form]')));kutular.delete(null);for(const k of kutular)kap(k,!k.querySelector(ICERIK),'kutu');
    // İçi boşalan kap da gizlenir, yoksa kartın altında boş çubuk kalır. Sonradan içine sonuç ya da uyarı gelen kap geri açılır.
    const GIR='input:not([type=hidden]),select,button,img',bosKap=k=>!k.querySelector(ICERIK)&&[...k.children].every(c=>c.hasAttribute('data-ps-eski')||/^(SCRIPT|STYLE)$/.test(c.tagName)||!c.textContent.trim()&&!c.matches(GIR)&&!c.querySelector(GIR));
    for(const el of [src.el,f.t,f.s,go]){
      let dolu=false;
      for(let k=el.parentElement;k&&k!==form;k=k.parentElement){
        if(k.closest('[data-ps-eski=""],[data-ps-eski=kutu]'))continue;
        dolu||=!bosKap(k);kap(k,!dolu,'kap');
      }
    }
    const yeni=new Map(),tablo=tsPosTablo(document,yeni,true);
    if(tablo?.L){
      for(const {row} of yeni.values())gizle(row);
      if(!sonucBanka)sonucBanka=b;
    }
    const ham=tablo?.L||[],html=tablo?.L||tablo?.bos&&aranan?ui.sonuc(ham,bankaAd(sonucBanka||b)):'';
    bag=yeni;sonuc=ham;
    if(html!==gosterilen){gosterilen=html;bul('#pxson').innerHTML=html;}
    if(!busy()&&yuk&&(!oldRows||!ham.length||!oldRows.has(yeni.get(ham[0])?.row)))bekle('');
  }
  // Sadece eski yükleme yazısını değiştir. Onaylar, açıklamalar ve hata mesajları siteye aittir.
  const yerliYuk=()=>{
    if(!root.classList.contains('tk-ops')||!pano.isConnected)return;
    for(const n of document.querySelectorAll('[data-ps-bekle]'))if(norm(n.textContent)!=='islemyapiliyor'||n.querySelector('a,button,input,select,textarea'))n.removeAttribute('data-ps-bekle');
    for(const n of document.querySelectorAll('.RadAjaxLoadingPanel,.blockMsg,.raDiv,[id*=Loading],[id*=Progress],div,span,p,td')){
      if(n.childElementCount>2||n.textContent.length>100||n.closest('.rgMasterTable,#tk-ops,.ts-th,button,form dialog,.sweet-alert,.swal2-popup,[role=alertdialog]')||norm(n.textContent)!=='islemyapiliyor'||n.querySelector('button,a,textarea,input,select,form'))continue;
      if(!n.hasAttribute('data-ps-bekle'))n.setAttribute('data-ps-bekle','');
    }
  };
  function bagla(){
    const pm=window.Sys?.WebForms?.PageRequestManager?.getInstance?.();if(!pm||pm.__tsPosBag)return;
    pm.__tsPosBag=true;
    pm.add_beginRequest(()=>{if(root.classList.contains('tk-ops'))bekle('Kayıtlar güncelleniyor')});
    pm.add_endRequest(()=>{bekle('');later()});
  }
  document.addEventListener('click',e=>{
    if(!root.classList.contains('tk-ops')||!e.target.closest?.('[data-ts-term-go]'))return;
    const form=document.querySelector('form'),f=inputs(form);
    if(!pano.isConnected)return;
    yaz(f.t?.value||f.s?.value||'');sonucBanka=bankSource(form)?.current()||'';
    bekle('Kayıtlar aranıyor');
    setTimeout(()=>{if(!busy()&&yuk){bekle('');later()}},1400);
  },true);
  function mark(){
    if(!root.classList.contains('tk-ops'))return;
    markPage();
    const form=document.querySelector('form');
    if(form)try{learn(form);history(form);if(!repeatT)repeat();}catch(e){}
    if(form){bagla();panoCiz(form);yerliYuk();}
  }
  function markPage(){
    root.classList.add('ts-term');
    if(!document.getElementById('ts-term-css')){const st=document.createElement('style');st.id='ts-term-css';st.textContent=css;(document.head||root).append(st);}
    const form=document.querySelector('form');if(!form)return;
    // ARA düğmesi ve form kabı
    const go=[...form.querySelectorAll('input[type=submit],input[type=button],button')].find(b=>fold(b.value||b.textContent)==='ara');
    if(go){
      go.setAttribute('data-ts-term-go','');
      const fields=[...form.querySelectorAll('input[type=text],input:not([type]),select,.RadComboBox')].filter(i=>!i.closest('.RadGrid,table.rgMasterTable')&&(i.classList.contains('RadComboBox')||!i.parentElement.closest('.RadComboBox'))).filter(i=>i.getClientRects().length);
      // En yakın ortak kap
      let box=go.parentElement;
      while(box&&box!==form&&!fields.every(f=>box.contains(f)))box=box.parentElement;
      if(box&&box!==form&&!box.closest('.RadGrid')&&!/^(TABLE|TBODY|TR)$/.test(box.tagName)){
        box.setAttribute('data-ts-term-form','');
        fields.forEach(f=>{let cell=f;while(cell.parentElement&&cell.parentElement!==box)cell=cell.parentElement;if(cell!==go&&!cell.contains(go)){cell.setAttribute('data-ts-term-field',/bank/i.test(cell.textContent+f.id)?'wide':'');}});
      }
    }
    try{bankPicker(form);}catch(e){}
    try{clearButtons(form);}catch(e){}
    try{barkodDugmesi(form);}catch(e){}
    // Sitenin beyaz kabı veya iç kaydırma çubuğu kartların yanında beyaz şerit bırakmasın.
    for(const from of [go,form.querySelector('table.rgMasterTable')])for(let e=from?.parentElement;e&&e!==document.body;e=e.parentElement){
      if(e.hasAttribute('data-ts-term-shell'))continue;
      const cs=getComputedStyle(e),c=(cs.backgroundColor.match(/[\d.]+/g)||[]).map(Number);
      const white=root.dataset.tsTheme!=='light'&&(c[3]??1)>.5&&Math.min(c[0],c[1],c[2])>225,track=/auto|scroll/.test(cs.overflowY)&&e.offsetWidth-e.clientWidth>8;
      if(white||track)e.setAttribute('data-ts-term-shell','');
    }
    // Sonuç tablosu
    const grid=form.querySelector('.RadGrid table.rgMasterTable')||[...form.querySelectorAll('table')].find(t=>/isemri|terminal/.test(fold(t.tHead?.textContent||t.rows[0]?.textContent))&&t.rows.length>1);
    if(!grid)return;
    grid.setAttribute('data-ts-term-grid','');
    const headRow=grid.tHead?.rows[grid.tHead.rows.length-1]||grid.querySelector('tr.rgHeader')||grid.rows[0];
    const heads=[...(headRow?.cells||[])].map(c=>c.textContent.replace(/\s+/g,' ').trim());
    [...grid.tBodies].flatMap(b=>[...b.rows]).forEach(row=>{
      if(row===headRow||row.classList.contains('rgPager')||row.classList.contains('rgNoRecords')||row.cells.length<3)return;
      row.setAttribute('data-ts-term-row','');
      let state='';
      [...row.cells].forEach((td,i)=>{
        const h=heads[i]||'',k=fold(h),txt=td.textContent.replace(/\s+/g,' ').trim();
        if(td.hasAttribute('data-ts-sf')||td.hasAttribute('data-ts-who')||td.hasAttribute('data-ts-oz'))return;
        const act=td.querySelector('a,input[type=submit],input[type=button],input[type=image],button,img[onclick]');
        if(act&&(/detay|bankalar|uzerineal/.test(k)||txt.length<30&&!/^\d+$/.test(txt))){
          // Resim düğmeler (adam, +, POS) anlamlı yazılı düğmeye çevrilir; tıklama özgün öğeye iletilir.
          const meta=fold([k,txt,act.value,act.alt,act.title,act.id,act.getAttribute('src'),act.getAttribute('onclick'),act.getAttribute('href'),act.querySelector?.('img')?.getAttribute('src')].join(' '));
          // Önce sütun başlığı (Detay / Bankalar / Üzerine Al); başlık yoksa düğmenin kendi bilgileri.
          // ("pos" kelimesi detay sayfası adında da geçtiği için banka saymaz.)
          const kind=/uzerine|ustume|ustun/.test(k)?'take':/banka/.test(k)?'banks':/detay/.test(k)?'detail':
            /uzerine|ustume|ustun|assign|take|user|person|adam|kullanici|personel/.test(meta)?'take':/bankalar|banka/.test(meta)?'banks':/detay|detail|plus|add|ekle|isemri/.test(meta)?'detail':'1';
          td.setAttribute('data-ts-act',kind);
          const label={take:'İş emrini üstüme çek',banks:'Bankalar',detail:'İş emri detayı'}[kind]||(txt||act.value||act.alt||act.title||'Aç');
          let b=td.querySelector(':scope>.ts-term-btn');
          if(!b){b=document.createElement('button');b.type='button';b.className='ts-term-btn';b.onclick=e=>{e.preventDefault();e.stopPropagation();act.click();};td.append(b);}
          if(b.textContent!==label)b.textContent=label;
          act.setAttribute('data-ts-term-hidden','');
          td.removeAttribute('data-ts-label');return;
        }
        td.removeAttribute('data-ts-act');
        if(h)td.setAttribute('data-ts-label',h);
        td.toggleAttribute('data-ts-empty',!txt||txt===' ');
        const key=/^isemri(numarasi|no)/.test(k);
        td.toggleAttribute('data-ts-key',key);
        // Küçük kartta yalnız genel bilgiler; diğerleri dokununca açılır.
        td.toggleAttribute('data-ts-more',!key&&!/^(uyeisyeriadi|isyeriadi|durum|bildirimtarihi|terminalno|terminalnumarasi)$/.test(k));
        td.toggleAttribute('data-ts-wide',txt.length>22||/musteri|adres|aciklama|unvan/.test(k));
        if(k==='durum'&&txt){const f=fold(txt);
          const [tone,show]=tsPosDurum(txt);
          state=tone;
          td.dataset.tsTone=tone;td.dataset.tsToneText=show;}
        else{td.removeAttribute('data-ts-tone');td.removeAttribute('data-ts-tone-text');}
        td.toggleAttribute('data-ts-date',/tarih/.test(k));
        if(key){const no=(txt.match(/\d{6,14}/)||[''])[0];if(no)row.dataset.tsNo=no;}
      });
      whoBand(row,heads,state);
      try{summary(row,heads,state);}catch(e){row.removeAttribute('data-ts-ozet');}
      // Servis formu yazdır: iş emri numarasıyla yazdırma sayfası yeni sekmede. Açık işin formu olmaz.
      const sf=row.querySelector(':scope>td[data-ts-sf]');
      if(state==='open')sf?.remove();
      else if(row.dataset.tsNo&&!sf){
        const td=document.createElement('td');td.setAttribute('data-ts-sf','');td.setAttribute('data-ts-act','sf');
        const a=document.createElement('a');a.className='ts-term-btn';a.target='_blank';a.rel='noopener';a.textContent='🖨 Servis formu yazdır';
        a.href='https://teknodesk.teknosergroup.com/TEKNODESK/SAPCONTENT/popup/pages/popupPrintServiceForm.aspx?bildirimno='+encodeURIComponent(row.dataset.tsNo);
        a.onclick=e=>e.stopPropagation();td.append(a);row.append(td);
      }
      // Aynı türden iki düğme olmasın: ikinci 'Bankalar' detay ise detay yapılır, değilse gizlenir.
      const acts=[...row.querySelectorAll(':scope>td[data-ts-act]:not([data-ts-act=sf])')],seen={};
      acts.forEach(td=>{const k=td.getAttribute('data-ts-act');if(!seen[k]){seen[k]=td;return;}
        // Sitede Detay sütunu Bankalar'dan önce gelir: ilk olanı detay say.
        const first=seen[k],fb=first.querySelector(':scope>.ts-term-btn');
        if(!acts.some(x=>x.getAttribute('data-ts-act')==='detail')&&k==='banks'){first.setAttribute('data-ts-act','detail');if(fb)fb.textContent='İş emri detayı';seen[k]=td;}
        else td.setAttribute('data-ts-act','dup');});
      if(!row.dataset.tsTap){row.dataset.tsTap='1';row.addEventListener('click',e=>{if(e.target.closest('a,button,input,select,textarea,label'))return;row.classList.toggle('ts-open');});}
    });
  }
  let q=0;const later=()=>{if(!q)q=setTimeout(()=>{q=0;try{mark();}catch(e){}},120);};
  const start=()=>{mark();new MutationObserver(later).observe(document.body,{childList:true,subtree:true,characterData:true});new MutationObserver(later).observe(root,{attributes:true,attributeFilter:['class','data-ts-theme']});if(window.Sys?.Application?.add_load)window.Sys.Application.add_load(later);};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

})();
