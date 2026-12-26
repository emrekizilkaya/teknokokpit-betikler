// ==UserScript==
// @name         TEKNOSER Köprü
// @namespace    teknodesk-aktar
// @version      5.59.202612260918
// @updateURL    https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/TEKNOSER-Kopru.user.js
// @downloadURL  https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/TEKNOSER-Kopru.user.js
// @description  Panelden seçilen cihazları TeknoDesk stok formuna ekler. Mac gerekmez, SAP'a gönder'e sen basarsın.
// @match        https://teknodesk.teknosergroup.com/*
// @grant        none
// @noframes
// @run-at       document-start
// ==/UserScript==
// Üretilen dosya: kaynak kopru.js. Android'de gerekmez, aynı bölüm 05 Günlük İşlemler'in içindedir.
'use strict';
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

function durum(){if(kutu)serit('')}
})();
