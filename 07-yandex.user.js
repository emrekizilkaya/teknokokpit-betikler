// ==UserScript==
// @name         TEKNOSER - Yandex listelerine kaydet
// @namespace    teknodesk-aktar
// @version      6.0.26
// @updateURL    https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/07-yandex.user.js
// @downloadURL  https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/07-yandex.user.js
// @description  Açılan iş kartından Yandex listesine yer ve işyeri notu ekler.
// @match        https://teknodesk.teknosergroup.com/*
// @match        https://yandex.com.tr/maps/*
// @match        https://www.yandex.com.tr/maps/*
// @match        https://yandex.com.tr/map-widget/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_openInTab
// @grant        GM_xmlhttpRequest
// @connect      web.push.apple.com
// @inject-into  content
// @run-at       document-start
// ==/UserScript==

(() => {
  'use strict';
  // Çerçevelerde yalnız 01'in açtığı Yandex haritası için çalışır: #ts-live iğneleri de bizim çizdiğimiz iş haritası, #ts-map ötekiler (rota, arama, karttaki küçük harita).
  if(/^\/map-widget\//.test(globalThis.location?.pathname)){if(/^#ts-(?:live|map)$/.test(location.hash))mapFrame(location.hash==='#ts-live');return}
  if(typeof window==='object'&&window.frameElement)return;
  // Yandex'in iğneleri (pt) görünmez; yerlerini 01'e bildirir, 01'in verdiği iğne resimlerini onlara bağlar. Harita kaydırılınca ve
  // yakınlaşınca iğneler yerinde kalır. 01'den HTML alınmaz, yalnız sayı ve <img> içinde duran SVG; iş adı ve numarası bu sayfaya girmez.
  function mapFrame(live){
    // Yandex telefonda haritayı WebGL ile çizer; motor, yazı tipi ve parçalar için 2 MB daha iner, zayıf hatta zemin 10 saniye boş kalır.
    // Sayfanın ayarında bu kapatılınca hazır resim karoları gelir (ölçüm: 10,7 yerine 4,1 sn, yeniden açılışta 3,6 yerine 0,5 sn). Ayar bulunamazsa harita eskisi gibi açılır.
    const light=()=>{
      const c=document.querySelector('script.config-view');
      if(!c||!c.nextSibling&&document.readyState==='loading')return document.readyState==='complete';
      c.textContent=c.textContent.replace('"isVectorEnabled":true','"isVectorEnabled":false');
      return true;
    };
    if(!light()){const wait=new MutationObserver(()=>{if(light())wait.disconnect()});wait.observe(document,{subtree:true,childList:true})}
    if(!live)return;
    const home='https://teknodesk.teknosergroup.com',tell=m=>window.parent.postMessage('ts-map:'+JSON.stringify(m),home);
    const css=document.createElement('style'),pins=new Map();
    css.textContent='html:not([data-ts-map]) .map-placemark,[data-ts-own]>.map-placemark{visibility:hidden}.ts-pin,.ts-line{position:absolute}'+
      '.ts-pin{box-sizing:content-box;max-width:none;padding:4px;margin:-4px;cursor:pointer;filter:drop-shadow(0 1px 2px #0007);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'+
      '.ts-line{height:1.4px;margin-top:-.7px;background:#17332b;transform-origin:0 50%}'+
      '.ts-line::before{content:"";position:absolute;left:-2.6px;top:-1.9px;width:5.2px;height:5.2px;border-radius:50%;background:inherit}';
    let looks=[],list=[],known=[],sent='',down=null,over=null;
    // Sonradan eklenen bir işaret sırayı bozmasın: iğneler çizildikten sonra aynı noktalar izlenir.
    const marks=()=>known.length&&known.every(e=>e.isConnected)?known:[...document.querySelectorAll('.map-placemark')].map(e=>e.parentElement);
    // Bir iğne: [kimlik, nokta, x, y, en, boy, resim, sıra, varsa çizgi: nokta, x1, y1, x2, y2]; yerler kendi noktasına göre.
    function draw(m){
      const keep=new Set();
      // Bundan sonra yalnız bizim noktaların mavi iğnesi gizlidir; Yandex'in tıklanan yere koyduğu işaret görünür.
      known=m;m.forEach(e=>{e.dataset.tsOwn=''});document.documentElement.dataset.tsMap='';
      for(const [k,i,x,y,w,h,look,z,j,x1,y1,x2,y2] of list){
        if(!m[i])continue;
        keep.add(k);
        if(!pins.has(k)){
          const img=new Image(),line=document.createElement('i');
          img.className='ts-pin';img.alt='';img.draggable=false;img.dataset.k=k;line.className='ts-line';pins.set(k,[img,line]);
        }
        const [img,line]=pins.get(k);
        if(img.src!==looks[look])img.src=looks[look];
        Object.assign(img.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
        if(img.parentElement!==m[i])m[i].append(img);
        if(z)m[i].style.zIndex=400+z;
        if(j==null){line.remove();continue}
        Object.assign(line.style,{left:x1+'px',top:y1+'px',width:Math.hypot(x2-x1,y2-y1)+'px',transform:'rotate('+Math.atan2(y2-y1,x2-x1)+'rad)'});
        if(line.parentElement!==m[j])m[j].append(line);
      }
      for(const [k,p] of pins)if(!keep.has(k)){p.forEach(e=>e.remove());pins.delete(k)}
    }
    function report(){
      if(!css.isConnected)(document.head||document.documentElement)?.append(css);
      const m=marks(),xy=m.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y]}),s=JSON.stringify(xy);
      if(s!==sent){sent=s;tell({xy})}
      if(list.some(p=>m[p[1]]&&pins.get(p[0])?.[0].parentElement!==m[p[1]]))draw(m);
    }
    addEventListener('message',e=>{
      if(e.origin!==home||typeof e.data!=='string'||!e.data.startsWith('ts-map:'))return;
      const d=JSON.parse(e.data.slice(7)),first=!list.length;
      if(d.looks)looks=d.looks.map(x=>'data:image/svg+xml,'+encodeURIComponent(x));
      list=d.pins;draw(marks());
      if(first)Promise.allSettled([...pins.values()].map(p=>p[0].decode())).then(()=>tell({ready:true}));
    });
    // Dokunuş, haritayı sürüklemekten ayrılır; iki parmakla yakınlaştırma sayılmaz.
    const pin=e=>e.target.className==='ts-pin'?e.target.dataset.k:null;
    addEventListener('pointerdown',e=>{down=e.isPrimary&&!e.button&&pin(e)?{k:pin(e),x:e.clientX,y:e.clientY}:null},true);
    addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<7)tell({tap:+down.k});down=null},true);
    addEventListener('pointercancel',()=>{down=null},true);
    const hover=k=>{if(k!==over){over=k;tell({over:k==null?null:+k})}};
    addEventListener('pointerover',e=>{if(e.pointerType==='mouse')hover(pin(e))},true);
    addEventListener('pointerout',e=>{if(!e.relatedTarget)hover(null)},true);
    addEventListener('contextmenu',e=>{if(pin(e))e.preventDefault()},true);
    addEventListener('keydown',e=>{if(e.key==='Escape')tell({esc:1})});
    new MutationObserver(report).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});
    tell({});report();
  }
  const lists=['KURULUM','ARIZA','GERİALİM','ÖKC','PROJE','ZİRAAT','QNB','YAPIKREDİ','Favoriler'],own=lists.slice(0,-1);
  // 24.12.2026'da adı değişen listeler; daha önce izlemeye alınmış işlerde eski ad durabilir.
  const RENAMED={'GERİALİM VE PROJE':'GERİALİM','YUKSEK ONCELİKLİ':'ÖKC','ZRT ve FNS':'ZİRAAT'};
  const norm=x=>String(x||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
  // Öğrenilen adresler: uyarı veren işlerde kullanıcının söylediği doğru adres.
  // isy: işyeri adı (tam eşleşme), adr: kayıtlı/açıklama adresinde geçen parça (isteğe bağlı), q: Yandex'te aranacak doğru adres.
  const LEARN=[
    {isy:'HASAN ÖZDEMİR İNŞAAT',q:'Hadımköy Mah., Cahit Sıtkı Tarancı Cad., No:86, Arnavutköy, İstanbul'},
    // Yandex'teki yeri de belli olanlar (kullanıcı isteği, 26.12.2026). org ve title: Yandex kartının yolu ve başlığı. street: bina belli, dükkân belli değil; iğne kesik çizgili kalır.
    {isy:'EMSALSİZ AYAKKABI',adr:'YEŞİLOVA',q:'Yeşilova Cad., No:34, İmrahor Mah., Arnavutköy, İstanbul',title:'Yeşilova Cad., No:34',org:'/maps/107759/arnavutkoy/house/yesilova_cad_no_34/ZkEYcQJjTkAFQFprfX5zcXRrbQ==',point:{a:41.220889,o:28.753752}},
    {isy:'SEGA PET AKVARYUM SA',adr:'DELİKLİKAYA',q:'Deliklikaya-Altınşehir Yolu, No:13Y, Deliklikaya Mah., Arnavutköy, İstanbul',title:'Segapet Akvaryum',org:'/maps/org/segapet_akvaryum/231768919427',point:{a:41.120192,o:28.657359}},
    {isy:'COLİNS İSTANBUL AVLU 34',q:'Eski Edirne Asfaltı Cad., No:1405, Arnavutköy Merkez Mah., Arnavutköy, İstanbul',title:"Colin's",org:'/maps/org/colin_s/99993621062',point:{a:41.183875,o:28.735563}},
    {isy:'BARIŞTEPE PETROL TİCARET LİMİT',adr:'BAYRAK CAD',q:'Bayrak Cad., No:2B, Haraççı Mah., Arnavutköy, İstanbul',title:'Shell & Turcas Petrol',org:'/maps/org/shell_turcas_petrol/184170714081',point:{a:41.179077,o:28.703153}},
    {isy:'CHRISTIAN DIOR İSTANBUL MAĞAZACI',adr:'HAVALİMANI',q:'Terminal Cad., No:1, Tayakadın Mah., Arnavutköy, İstanbul',title:'Dior',org:'/maps/org/dior/184269780020',point:{a:41.262261,o:28.742242}},
    {isy:'KAFKAS AYAKKABI SANAYİ TİCARET',adr:'FERSAH CAD',q:'Fersah Cad., No:108, Deliklikaya Mah., Arnavutköy, İstanbul',title:'Kafkas Ayakkabi',org:'/maps/org/kafkas_ayakkabi/156571908380',point:{a:41.12181,o:28.66038}},
    // Şok bu şubeyi Yandex'e koymamış: adresteki bina kullanılır (kullanıcı isteği, 26.12.2026: "şubeyi bulamazsan direkt adres numarayı yaz").
    {isy:'ŞOK MARKETLER TİCARET ANONİM ŞİRKET',adr:'ABDULLAH GÜL CAD',q:'Abdullah Gül Cad., No:130, İmrahor Mah., Arnavutköy, İstanbul',title:'Abdullah Gül Cad., No:130',org:'/maps/107759/arnavutkoy/house/abdullah_gul_cad_no_130/ZkEYcQJgT0cBQFprfX5wcn1mYg==',point:{a:41.213156,o:28.750626}},
    {isy:'İÇTUR YİYECEK VE İÇECEK HİZ.TU',adr:'HAVALİMANI',q:'Terminal Cad., No:1, Tayakadın Mah., Arnavutköy, İstanbul',point:{a:41.2615,o:28.7436,street:true}},
    // Mağaza Yandex'te yok, AVM'nin kartı kullanılır (kullanıcı doğrusunu gösterdi, 28.12.2026).
    {isy:'ÇGS ÇETİNKAYA GİYİM',adr:'METROWAY',q:'Kayaşehir Bulv., No:45, Kayabaşı Mah., Başakşehir, İstanbul',title:'V Metroway AVM',org:'/maps/org/v_metroway_avm/210812329944',point:{a:41.119333,o:28.765994}},
    // "ESKİ LONDRA ASFALTI … AVL S. MER. NO: 1405" Avlu 34'tür, mağazanın kendi kartı içindedir (28.12.2026).
    {isy:'ÖZÇELİK KARDEŞLER-BOSCH',adr:'NO: 1405',q:'Eski Edirne Asfaltı Cad., No:1405, Arnavutköy Merkez Mah., Arnavutköy, İstanbul',title:'Bosch Avlu34',org:'/maps/org/bosch_avlu34/134441771208',point:{a:41.183391,o:28.73495}},
    // Ad yazılmaz, adresin kendisi yeter: "ASFAL TI CADDE CADDE" (kullanıcı doğrusunu gösterdi, 28.12.2026).
    {adr:'ESKİ EDİRNE ASFAL TI CADDE CADDE No: 1348',q:'Eski Edirne Asfaltı Cad., No:1348A, Arnavutköy Merkez Mah., Arnavutköy, İstanbul',title:'Eski Edirne Asfaltı Cad., No:1348A',org:'/maps/103728/istanbul/house/eski_edirne_asfalti_cad_no_1348a/ZkEYcQNjTEMCQFprfX15c3xkYA==',point:{a:41.182074,o:28.743565}},
  ];
  // Derin aramanın bulduğu ya da kullanıcının telefonda seçtiği yerler bu cihazda LEARN gibi tutulur; aynı işyerinin sonraki işi doğrudan doğru yere düşer.
  const ogrenKey='tsY-ogren-v1',ogrenilen=()=>{try{const l=GM_getValue(ogrenKey,[]);return Array.isArray(l)?l:[]}catch{return []}};
  function learned(o){
    const isy=norm(o&&o.isy),raw=norm((o&&o.adr||'')+' '+(o&&o.ac||''));
    return ogrenilen().find(e=>norm(e.isy)===isy&&e.adr===norm(o&&o.adr))||
      LEARN.find(e=>(e.isy&&norm(e.isy)===isy)&&(!e.adr||raw.includes(norm(e.adr))))||
      LEARN.find(e=>!e.isy&&e.adr&&raw.includes(norm(e.adr)))||null;
  }
  // Kullanıcının Yandex'e elle kaydettiği, adı ve adresi işle tutmayan yerler: not ve İş haritası konumu bu karta göre bulunur. adr: işin adresinde geçen parça.
  const PLACED=[
    {isy:'SINIRLI SORUMLU BAHCESEHIR KARMA',adr:'RUMİ CADDESİ',org:'/maps/org/baykar_fen_lisesi/41152133630',point:{a:41.080516,o:28.663844}},
  ];
  const placed=o=>PLACED.find(e=>norm(e.isy)===norm(o&&o.isy)&&norm(o&&o.adr).includes(norm(e.adr)))||(e=>e?.point?e:null)(learned(o));
  // Kapanınca Yandex'ten silinmeyecek işler (kullanıcı isteği, 24.12.2026): Darı Sokak'taki Şok Market ÖKC (başka Şok işleri de var, ad ve sokak birlikte tutmalı), Ulus ve Kongu Petrol (yalnız ad).
  const KEEP=[{isy:/\bsok/,adr:/\bdari ?(?:sokak|sokagi|sok|sk|s)\b/},{isy:/\bulus\b/},{isy:/\bkongu/}];
  const kept=o=>KEEP.some(e=>e.isy.test(norm(o&&o.isy))&&(!e.adr||e.adr.test(norm((o&&o.adr||'')+' '+(o&&o.ac||'')))));
  const key=x=>norm(x).replace(/ /g,'');
  const text=e=>(e?.textContent||'').trim();
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const ttl=5*60*1000;
  const cardPath=/^\/maps\/(?:org|(?:\d+\/[^/]+\/)?(?:house|geo|street))\//;
  const addresses=['/maps/org/denizbank/1311872975','/maps/org/garanti_bbva/5744525634'];
  const style='font:600 14px system-ui;color:#adf6df;background:#1d3333;border:1px solid #507f74;border-radius:11px;padding:10px;box-sizing:border-box;';
  const contact=s=>/(?:\d[ .()-]*){10}|@|\b(?:gsm|tel|telefon|yetkili|cep)\d*\b/i.test(s);
  // --- Akıllı eşleştirme (Claude, 2026-12-21): adres temizleme ve puanlama; işyeri adı eşleşmesi ---
  const canon=s=>' '+norm(s).replace(/([a-z0-9]{3,}?)(sokagi|sokak|caddesi|cadde|cad)\b/g,'$1 $2')
    .replace(/\b(mahallesi|mahalle|mh)\b/g,'mah').replace(/\b(sokagi|sokak|sk)\b/g,'sok').replace(/\b(caddesi|cadde|cd)\b/g,'cad')
    .replace(/\b(bulvari|blv|bul)\b/g,'bulv').replace(/\b(numara|kapi)\b/g,'no').replace(/\s+/g,' ').trim()+' ';
  // Yandex bazı adreslerde ilçe yazmaz ("Eski Edirne Asfaltı Cad., No:1238, İstanbul"): başka ilçe/il adı geçmiyorsa Arnavutköy sayılır.
  const OTHER_D='kucukcekmece buyukcekmece gaziosmanpasa bahcelievler zeytinburnu sultanbeyli beylikduzu sancaktepe basaksehir bayrampasa eyupsultan eyup sultangazi kagithane atasehir umraniye besiktas bakirkoy cekmekoy esenyurt bagcilar gungoren avcilar esenler kadikoy sariyer silivri uskudar maltepe beyoglu catalca adalar beykoz kartal pendik tuzla fatih sisli sile tekirdag kapakli corlu cerkezkoy kocaeli gebze'.split(' ');
  const inArn=s=>{const t=' '+norm(s)+' ';return t.includes(' arnavutkoy ')||(t.includes(' istanbul ')&&!OTHER_D.some(d=>t.includes(' '+d+' ')));};
  // Başka ilçedeki işte ilçe adı kartta açıkça yazmalı; "Fatih Cad." ya da "Çatalca Yolu" ilçe sayılmaz.
  const inDist=(s,d)=>!d||d==='arnavutkoy'?inArn(s):new RegExp(' '+d+'[a-z0-9]* (?!(?:cad|caddesi|cd|sok|sokak|sokagi|sk|mah|mahallesi|mh|bulv|bulvari|blv|bul|yolu|asfalti|sultan mehmet)\\b)').test(' '+norm(s)+' ');
  // İşin ilçesi. Bütün ilçelerin işleri otomatik kaydedilir (kullanıcı isteği, 2026-12-28). İlçe yazılmamışsa adresin sonuna bakılır:
  // ortadaki "Fatih Cad." ilçe değildir. İkisinden de çıkmıyorsa tahmin yapılmaz.
  const HOME=[{dist:'arnavutkoy',place:'Arnavutköy'},{dist:'catalca',place:'Çatalca'}];
  const ilceAdi=s=>{const w=' '+norm(s)+' ',b=key(s),d=OTHER_D.find(d=>w.includes(' '+d+' ')||b===d);return d&&(d.startsWith('eyup')?'eyup':d)};
  const baslik=s=>s.toLocaleLowerCase('tr').replace(/(^|[^\p{L}])(\p{L})/gu,(x,a,b)=>a+b.toLocaleUpperCase('tr'));
  function homeOf(ilce,adr){
    const ham=String(ilce||'').replace(/^[\s\d\-.\/]+/,'').trim(),s=norm(ham);
    if(s&&!/^(?:istanbul|merkez|turkiye)$/.test(s))return HOME.find(h=>s.includes(h.dist))||{dist:ilceAdi(ham)||s,place:baslik(ham)};
    const a=norm(adr),h=HOME.find(h=>a.includes(h.dist)),son=String(adr||'').replace(/(?:[\s,.\/\-]+(?:[iİ]stanbul|t[üu]rk[iİ]ye|\d+))+[\s.]*$/iu,'').match(/\p{L}+$/u)?.[0]||'';
    return h||(ilceAdi(son)?{dist:ilceAdi(son),place:baslik(son)}:undefined);
  }
  // Başka ilçede ilçe adı aramanın başına yazılır; adres karşılaştırması ilçesiz yapılır.
  const withPlace=(q,job)=>(!job.dist||job.dist==='arnavutkoy'?'':job.place+' ')+q;
  // İşin listesi (kullanıcı kararı, 2026-12-24): önce projeli iş, sonra ÖKC (tür, banka veya cihaz kodunda); Ziraat, QNB ve
  // Yapı Kredi'nin kurulum, arıza ve değişimi banka listesine. Kalanı türüne göre; Malzeme ARIZA'ya. Ziraat Katılım ayrı bankadır.
  const BANK=[[/^(?:zrt|ziraat)\b(?! kat)/,'ZİRAAT'],[/^(?:fns|qnb|finans(?:bank)?)\b/,'QNB'],[/^(?:ykb|yapi ?kredi)\b/,'YAPIKREDİ']];
  function listFor(o){
    const type=key(o?.tip),bank=norm(o?.mus);
    if(o?.pr)return 'PROJE';
    if(/okc/.test(key([o?.tip,o?.mus,o?.mc].join(' '))))return 'ÖKC';
    // Ortak POS İlave kurulum sayılır (kullanıcı isteği, 2026-12-28).
    if(/ariza|degisim|kurulum|ortakpos.*ilave/.test(type))return BANK.find(([re])=>re.test(bank))?.[1]||(/kurulum|ilave/.test(type)?'KURULUM':'ARIZA');
    return /malzeme/.test(type)?'ARIZA':/gerialim|hurda/.test(type)?'GERİALİM':'';
  }
  // Yandex sorgusu: "<Cadde/Sokak> No:<kapı>" (mahalle adı Yandex'i başka ilçeye götürüyor: İstiklal Mah. → Beyoğlu). Kapıdan sonrası (daire, posta kodu, il, ilçe) atılır; ilçe yazılmaz (kullanıcı isteği).
  // Son yol adını tut. Aynı adreste önce cadde, sonra sokak yazılabiliyor.
  // SAP adresi 40 harfte böler ("ASFAL TI"): iki harflik kopuk parça önceki kelimeye eklenir, bunlar gerçek kelimedir, eklenmez.
  const IKI=new Set('ak ay az oz su as on ok at et el ev iz is un uc ag ac ip oy ve de da ki ar er uz'.split(' '));
  // Yol ve mahalle sözcüğü nereden bölünürse bölünsün birleşir: "CADD ESİ", "MAHALLE Sİ"; "HADIMKÖ Y MAHALLESİ"nde kopan son harf de (Erna-Maş, 28.12.2026).
  const BOLUK=new RegExp('(?<!\\p{L})(?:'+['cadd?es[iİ]','soka[gğ][ıi]','bulvar[ıi]','mahalles[iİ]','asfalt[ıi]'].flatMap(w=>{const h=w.replace('d?','').match(/\[[^\]]+\]|./g),l=w.includes('d?')?[h,[...h.slice(0,3),'d',...h.slice(3)]]:[h];return l.flatMap(h=>h.slice(1).map((_,i)=>h.slice(0,i+1).join('')+'\\s'+h.slice(i+1).join('')))}).join('|')+')(?!\\p{L})','giu');
  const birlestir=s=>String(s||'').replace(/\s+/g,' ').replace(BOLUK,x=>x.replace(' ','')).replace(/(\p{L}{4,}) (\p{L})(?= (?:mahalles[iİ]|mahalle|mah|mh)(?!\p{L}))/giu,'$1$2');
  // "PROFESÖR MEHMET BOZKURT" ile Yandex'in "Prof. Mehmet Bozkurt"u aynı yoldur.
  const unvan=s=>s.replace(/\bprofesor\b/g,'prof').replace(/\bdoktor\b/g,'dr');
  function roadParts(raw,back=0){
    const t=birlestir(raw).trim()
      .replace(/([\p{L}\d])(?=(?:sokak|soka[gğ][ıi]|sok|sk|caddes[iİ]|cadde|cad|cd|blv|bulv|bulvar[ıi]?)(?=[\s.,:]|$))/giu,'$1 ')
      // SAP'ın 40 harfte böldüğü yol sözcüğü: "BULV ARI" (Kayaşehir Bulvarı, 28.12.2026), "CADDE Sİ".
      .replace(/(?<!\p{L})(bulv\s+ar[ıi]|bul\s+var[ıi]|cad\s+des[iİ]|cadde\s+s[iİ]|soka\s+[gğ][ıi]|sok\s+a[gğ][ıi]|sok\s+ak)(?!\p{L})/giu,x=>x.replace(/\s+/,''))
      .replace(/(\d+)\.(?=(?:sk|sok|cad|cd)\b)/giu,'$1. ')
      // "No:NO :130/A": iki kez yazılan "No" kapı numarasını gizlemesin.
      .replace(/((?:^|[\s.,:])(?:no|numara))\s*[.:]*\s*(?:no|numara)(?=\s*[.:]*\s*\d)/giu,'$1');
    const ham=[...t.matchAll(/(?:^|\s)(soka[gğ][ıi]|sokak|sok|sk|caddes[iİ]|cadde|cad|cd|bulvar[ıi]?|bulv|bul|blv)(?=[\s.,:]|$)/giu)],roads=[];
    // "ASFALTI CADDE CADDE": yan yana yazılan yol sözcükleri tek yoldur, yoksa adı boş kalıp adres hiç aranmıyordu (28.12.2026).
    for(const x of ham){const y=roads.at(-1);if(y&&/^[\s.,]*$/.test(t.slice(y.son,x.index)))y.son=x.index+x[0].length;else roads.push({index:x.index,son:x.index+x[0].length,0:x[0],1:x[1]})}
    const m=roads.at(-1-back);
    if(!m)return back?undefined:yolsuz(t);
    const prev=roads.at(-2-back);
    const name=t.slice(prev?prev.son:0,m.index)
      .split(/(?:^|\s)(?:mahalles[iİ]|mahalle|mah|mh|köyü)(?:[.,\s]+)|[,;]/iu).pop()
      .replace(/^[\s.:]+|[\s.]+$/g,'').replace(/(\p{L}{3,})\s+(\p{L})$/u,'$1$2').replace(/(\p{L}{3,})\s+(\p{L}{2})(?=\s|$)/gu,(x,a,b)=>IKI.has(norm(b))?x:a+b).replace(/^[iİ]stanbul\s+(\p{L}+)\s+(?=\S)/iu,(x,i)=>/^(?:arnavutkoy|catalca)$/.test(norm(i))||ilceAdi(i)?'':x)
      // Mahalle yazılmamışsa AVM adı yol adına karışmasın: "METROWAY AVM KAYAŞEHİR BULVARI".
      .replace(/^.*(?<!\p{L})(?:avm|al[ıi]şver[iİ]ş merkez[iİ])\s+(?=\p{L}{3})(?!yolu)/iu,'');
    if(!name||name.split(' ').length>6||/[\/:@]/.test(name))return;
    const type=m[1], tail=back?'':t.slice(m.son);
    // Kapı no yolun hemen ardında ya da "NAR APT. NO:4A" gibi bina adından sonradır. 0532… telefonun başıdır.
    const door=(tail.match(/^[\s.,:]*(?:(?:d[ıi]ş\s*)?kap[ıi]\s*(?:no)?|numara|no|n)?\s*[:.]?\s*((?!0\d{2})\d{1,4}(?:\s*\/?\s*\p{L}(?![\p{L}\d:.]))?)(?![\p{L}\d])/iu)
      ||tail.match(/^[\s.,:]*[^\d,;:\/]{2,40}?\s(?:apt|apartman[ıi]?)[\s.,]+(?:(?:d[ıi]ş\s*)?kap[ıi]\s*(?:no)?|numara|no)\s*[:.]?\s*(\d{1,4}(?:\s*\/?\s*\p{L}(?![\p{L}\d:.]))?)(?![\p{L}\d])/iu))?.[1]?.replace(/\s/g,'')||'';
    const road=name+' '+type+(/^(?:sok|sk|cad|cd|blv|bulv|bul)$/i.test(type)?'.':'');
    return {road,name,street:key(unvan(norm(name))),type:canon(type).trim(),door:key(door),q:door?road+' No:'+door:''};
  }
  // Cadde ya da sokak sözcüğü hiç yazılmamış adres: "… MAH. ESKİ EDİRNE ASFALTI NO:1348" ya da "Eski Edirne Asfaltı 1348". Türü bilinmez (type boş).
  function yolsuz(t){
    const x=/^(.*?)[\s,]+(?:no|numara|n)\s*[.:]*\s*((?!0\d{2})\d{1,4}(?:\s*\/?\s*\p{L}(?![\p{L}\d:.]))?)(?![\p{L}\d])/iu.exec(t)||/^(.*?(?:asfalt[ıi]|yolu|meydan[ıi]))[\s,]+((?!0\d{2})\d{1,4}(?:\s*\/?\s*\p{L}(?![\p{L}\d:.]))?)(?![\p{L}\d])/iu.exec(t);
    if(!x)return;
    const mah=/(?:^|[\s.])(?:mahalles[iİ]|mahalle|mah|mh|köyü)[.,\s]+/iu,ad=x[1].split(mah).pop().split(/[,;]/).pop().replace(/^[\s.:]+|[\s.]+$/g,'').replace(/(\p{L}{3,})\s+(\p{L}{2})(?=\s|$)/gu,(y,a,b)=>IKI.has(norm(b))?y:a+b),n=norm(ad);
    if(!mah.test(x[1])&&!/(?:asfalti|yolu|meydani)$/.test(n)||n.replace(/ /g,'').length<5||ad.split(' ').length>5||/[\/:@]/.test(ad)||/\b(?:site|sitesi|sit|apt|apartmani|blok|plaza|avm|han|hani|merkezi|sanayi|osb|kat|daire|dukkan|kapi|parsel|ada)\b/.test(n))return;
    const door=x[2].replace(/\s/g,'');
    return {road:ad,name:ad,street:key(ad),type:'',door:key(door),q:ad+' No:'+door};
  }
  // Adreste yazan alışveriş merkezinin adı ("METROWAY AVM KAYABAŞI MAH. …" → "METROWAY"). Yol, mahalle ve kapı numarası ada karışmaz.
  const AVM_EK=new Set('avm alisveris merkezi alisverismerkezi yasam outlet center istanbul turkiye'.split(' '));
  function avmAdi(raw){
    const w=String(raw||'').replace(/(?<![\p{L}\d])(?:no|n|numara)\s*[.:]*\s*\d+(?:\s*[\/-]?\s*\p{L}(?![\p{L}\d]))?/giu,' | ').replace(/[,;:\/()|]|\s-\s/g,' | ').replace(/\./g,'. ').trim().split(/\s+/),n=w.map(norm);
    const dur=/^(?:mah|mahallesi|mahalle|mh|cad|caddesi|cadde|cd|sok|sokak|sokagi|sk|bulv|bulvari|blv|bul|yolu|asfalti|meydani|no|kat|blok|apt|sitesi|koyu|adres|adresi)$/;
    for(let i=0;i<w.length;i++){
      if(!(n[i]==='avm'||n[i]==='alisverismerkezi'||n[i]==='alisveris'&&n[i+1]==='merkezi'))continue;
      const ad=[];
      for(let k=i-1;k>=0&&ad.length<4&&n[k]&&!dur.test(n[k])&&!(/^\d/.test(n[k])&&(!n[k-1]||dur.test(n[k-1])));k--)ad.unshift(w[k]);
      while(ad.length>1&&(ilceAdi(ad[0])||norm(ad[0])==='arnavutkoy'))ad.shift();
      const s=ad.join(' ');
      if(key(s).replace(/\d/g,'').length>2&&!/^(?:bu|bir|ic|ici|yeni|eski)$/.test(norm(s))&&!contact(s))return s;
    }
    return '';
  }
  // Yandex'teki kart o AVM mi: "V Metroway AVM" evet, içindeki "Koton Metroway AVM" hayır.
  function avmAyni(ad,title){
    const oz=s=>norm(s).split(' ').filter(x=>!AVM_EK.has(x)&&!/^[a-z]$/.test(x)&&x!=='arnavutkoy'&&!ilceAdi(x)).join('')||key(s).replace('avm','');
    return oz(ad)===oz(title);
  }
  function cleanQ(raw){return roadParts(raw)?.q||''}
  function parts(s){
    const c=canon(birlestir(s)),mh=(c.match(/ ([a-z0-9]+) mah /)||[])[1]||'';
    const {street='',type='',door=''}=roadParts(s)||{};
    const raw=(c.match(/ no ?([\d ]{1,6}\d)/)||[])[1]||'';
    return {mh,street,type,door,doorRaw:raw.replace(/ /g,'')};
  }
  const ayniTur=(a,b)=>a.type===b.type||!a.type||!b.type;
  // Puan: mahalle 1, sokak/cadde 2, kapı no tam 2 / yakın (156↔"1 56", 156↔56) 1. full: sokak + tam kapı + (mahalle tutuyor ya da bir tarafta yok).
  function addrScore(jobAdr,cand){
    const a=parts(jobAdr),b=parts(cand);let sc=0;
    const mhOk=!a.mh||!b.mh||a.mh===b.mh;if(a.mh&&a.mh===b.mh)sc+=1;
    const stOk=!!a.street&&a.street===b.street&&ayniTur(a,b);
    if(stOk)sc+=2;
    let door=0;if(a.door&&b.door){if(a.door===b.door)door=2;else if(a.doorRaw===b.door||a.door.endsWith(b.door)||b.door.endsWith(a.door))door=1;}
    sc+=door;
    const why=[a.mh&&b.mh&&a.mh!==b.mh?'mahalle farklı':'',stOk?'':'cadde/sokak tutmadı',door===2?'':(b.door?'kapı no farklı':'kapı no yok')].filter(Boolean).join(', ');
    return {sc,full:stOk&&door===2&&mhOk,stOk,mhOk,noDoor:!b.door,why};
  }
  // Haritadaki yer için: 2 aynı kapı numarası (10B → No:10), 1 aynı yol, 0 ilgisiz. same: yol adı birebir. "Fatih" ile "Fatih Sultan Mehmet" yalnız numara da tutarsa yakın sayılır.
  const doorNo=d=>+(/^\d+/.exec(d)||[0])[0];
  function nearScore(jobAdr,cand){
    const a=parts(jobAdr),b=parts(cand),none={n:0,same:false,gap:1e4};
    if(!a.street||!b.street||!ayniTur(a,b)||a.mh&&b.mh&&a.mh!==b.mh)return none;
    const same=a.street===b.street,x=doorNo(a.door),y=doorNo(b.door),n=x&&x===y?2:1;
    if(!same&&(n<2||Math.min(a.street.length,b.street.length)<5||!a.street.startsWith(b.street)&&!b.street.startsWith(a.street)))return none;
    return {n,same,gap:x&&y?Math.abs(x-y):1e3};
  }
  const STOP=new Set(['ltd','sti','san','tic','ve','as','a','s','limited','sirketi','sirket','ins','insaat','gida','paz','pazarlama','ith','ihr','ithalat','ihracat','sanayi','ticaret','magaza','magazasi']);
  function nameOk(isy,title){
    // Şirket ekleri (ltd, şti, a.ş. …) yalnız ilk kelime değilse atılır; adın ilk kelimesi (marka) mutlaka tutmalı ("AS BOYA" ≠ "Filli Boya").
    const t=new Set(norm(title).split(' ')),w=norm(isy).split(' ').filter((x,i)=>x&&(i===0||(x.length>1&&!STOP.has(x))));
    if(!w.length||!t.has(w[0]))return false;
    const hit=w.filter(x=>t.has(x)).length;
    return hit>=Math.ceil(w.length/2);
  }
  // Açıklamadaki "güncel/yeni adres: ..." (01 tsNoteAdr ile aynı mantık, kısaltılmış).
  function noteAdr(adr,ac){
    const note=String(ac||'');if(!note)return '';
    const fd=s=>String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
    const f=fd(note),src=f.length===note.length?note:f,k=s=>fd(s).replace(/[^a-z0-9]/g,''),a=k(adr);
    const r=/adres(?:i)?\s*[:\-]\s*/g,stop=/[;\n|]|\btel\d*\s*[:\-]|telefon|\bgsm\b|cep\s*tel|irtibat|yetkili|en\s+guncel|versiyon|mudahale|(?:\+?90|0)?\s*\(?5\d{2}\)?[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}/;let x;
    while((x=r.exec(f))){
      const st=x.index+x[0].length,rest=f.slice(st),cut=rest.search(stop),len=Math.min(cut>=0?cut:rest.length,160);
      const out=src.slice(st,st+len).replace(/^[\s:,.\-\/]+|[\s,;:\-\/.]+$/g,''),fa=fd(out),c=k(out);
      if(out.length<12||!/\d/.test(fa)||!/\b(?:mahallesi|mahalle|mah|mh)\b|(?:sokak|sokagi|sok|sk|caddesi|cadde|cad|cd|bulvari|blv)\b/.test(fa)||/\?|belki|olabilir|teyit|iptal/.test(fa))continue;
      if(a&&(a.includes(c)||c.includes(a)))continue;
      return out;
    }
    return '';
  }
  // Açıklamanın içindeki adresin kendisi; kapı, daire ve ilçeden sonra yazılanlar adres değildir. a: adres, i: içinde yazan ilçe.
  // bas: adresin başı belli ("adres:" yazıyor). Değilse ilk yol adından geriye doğru okunur, kapı numarası yoksa adres sayılmaz.
  // 01, 07 ve 11'de aynısı durur (not-adres.test.cjs farkı yakalar).
  function tsAdrSon(t,bas){
    t=String(t||'').normalize('NFC').replace(/\s+/g,' ').trim();
    var fd=function(s){return s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');},f=fd(t);if(f.length!==t.length)t=f;
    var N='Küçükçekmece,Büyükçekmece,Gaziosmanpaşa,Bahçelievler,Zeytinburnu,Sultanbeyli,Beylikdüzü,Sancaktepe,Başakşehir,Bayrampaşa,Arnavutköy,Eyüpsultan,Sultangazi,Kağıthane,Ataşehir,Ümraniye,Beşiktaş,Bakırköy,Çekmeköy,Esenyurt,Bağcılar,Güngören,Avcılar,Esenler,Kadıköy,Sarıyer,Silivri,Üsküdar,Maltepe,Beyoğlu,Çatalca,Adalar,Beykoz,Kartal,Pendik,Tuzla,Fatih,Şişli,Eyüp,Şile'.split(','),D=N.map(fd);
    var Y='(?:caddesi|cadde|cad|cd|sokagi|sokak|sok|sk|bulvari|bulv|blv)(?![a-z])',M='(?:mahallesi|mahalle|mah|mh)(?![a-z])',IL='('+D.join('|')+')(?=[^a-z]|$|istanbul)(?! ?(?:'+Y+'|'+M+'|yolu|asfalti))';
    var ara=function(r,s){return new RegExp(r).exec(s)},ilk=ara('(?:^|[^a-z])(?:'+Y+'|'+M+')',f);
    if(!ilk)return {a:'',i:''};
    var s=ilk.index+(/[^a-z]/.test(ilk[0][0])?1:0),b=0,e,k,m,i='',x;
    // Kapı: "no:17" ya da yol sözcüğünün hemen ardındaki sayı ("Cad. 12"; "3. Sok." kapı değildir).
    var r=f.slice(s,s+120).split(';')[0],n1=ara('(?:[^a-z])(?:no|numara|n)\\s*[.:]*\\s*(?:no\\s*[.:]*\\s*)?\\d{1,4}(?!\\d)',r),n2=ara('(?:^|[^a-z])'+Y+'[\\s.,:]*\\d{1,4}(?!\\d)(?!\\s*[.]?\\s*'+Y+')',r);
    k=[n1,n2].filter(Boolean).map(function(q){return q.index+q[0].length}).sort(function(p,q){return p-q})[0];
    if(k){
      e=s+k;
      if(m=ara('^(?:\\s*[/\\-]\\s*(?:\\d{1,4}|[a-z])(?![a-z0-9]))*(?:[a-z](?![a-z0-9]|\\s*[.:]+\\s*\\d)|\\s[a-z](?=\\s*(?:[,/;)]|$)))?',f.slice(e)))e+=m[0].length;
      for(x=0;x<5&&(m=ara('^[\\s.,:/()\\-]*(?:(?:(?:(?:ic|dis)\\s*)?kapi|daire|kat|blok|dukkan|magaza|d|k)\\s*(?:no|numara)?\\s*[.:]*\\s*\\d{1,4}(?!\\d)(?:\\s*[/\\-]\\s*[a-z0-9]{1,3}(?![a-z0-9]))?|(?:zemin|bodrum|giris)\\s*kat(?![a-z])|[a-z]\\s*blok(?![a-z]))',f.slice(e)));x++)e+=m[0].length;
    }else{
      if(!bas)return {a:'',i:''};
      e=s;while((m=ara('^.{0,40}?(?:^|[^a-z])(?:'+Y+'|'+M+')',f.slice(e)))&&m[0].length)e+=m[0].length;
    }
    if(m=ara('^[\\s.,:/()\\-]*(?:\\d{5}[\\s.,/\\-]*)?(?:[a-z]+ (?:'+M+'|koyu(?![a-z]))[\\s.,/\\-]*)?(?:[a-z]+[\\s.,/\\-]+)?'+IL,f.slice(e))){e+=m[0].length;i=N[D.indexOf(m[1])]}
    if(!bas){
      // Adresin başı: mahalle ya da yol adından önceki en çok üç sözcük; cümlenin sözcükleri alınmaz.
      b=s;
      for(x=0;x<3&&(m=/\S+\s*$/.exec(f.slice(0,b)));x++){
        var h=m[0].trim();if(x&&/[;|*!?():,"]$|[a-z]{5,}\.$/.test(h))break;
        h=h.replace(/[,.]+$/,'');var c=h.search(/[^;|*!?():,"]*$/),n=/^.*[a-z]{3}\.(?=[a-z])/.exec(h.slice(c));if(n)c+=n[0].length;
        var y=h.slice(c).replace(/[^a-z0-9]/g,'');
        if(!y||/^\d{5,}$/.test(y)||/^(?:ile|ve|veya|icin|yeni|yeri|eski|guncel|dogru|acik|adres.*|isyeri.*|musteri.*|cihaz.*|pos|terminal.*|lutfen|olarak|sube.*|banka.*|yerine|yerinde|montaj.*|kurulum.*|burasi|bu|su|o|olan|tasin.*|gorus.*|bulun.*|git.*|gid.*|hanim|bey|sam|kart.*)$|(?:ildi|uldu|ecek|acak|mistir|iniz)$/.test(y))break;
        b=m.index+c;if(c)break;
      }
      if(b===s)return {a:'',i:''};
    }
    // İlçe sonda yazmıyorsa başta olabilir: "Eyüpsultan Merkez Mah. …". "Fatih Sultan Mehmet Cad." ilçe değildir.
    if(!i&&(m=ara('^'+IL+'(?! sultan mehmet)(?:\\s*[,/\\-]| (?:[a-z]+ ){1,3}'+M+')',f.slice(b,e))))i=N[D.indexOf(m[1])];
    return {a:t.slice(b,e).replace(/^[\s:,.\-\/]+|[\s,;:\-\/.(]+$/g,'').slice(0,140),i:i};
  }
  // Notta yazan adresin yalın hali ve ilçesi. Notun ilçesi işin kayıtlı ilçesinden önce gelir: Bakırköy'e kayıtlı işin "ADRES: … EYÜP" notu
  // Bakırköy'de aranıp oradaki aynı adlı caddeye düşmüştü (01.01.2027).
  const notAdr=o=>{const n=noteAdr(o?.adr,o?.ac);return n&&(tsAdrSon(n,1).a||n)};
  const notIlce=o=>{const n=noteAdr(o?.adr,o?.ac),i=n&&tsAdrSon(n,1).i;return i&&homeOf(i)?.dist!==homeOf(o.ilce)?.dist?i:o?.ilce};
  // Bark (anahtar teknodesk'te localStorage 'ts-bark'; 01 ile aynı). GET + no-referrer.
  function bark(title,body,url,kind){try{const k=localStorage.getItem('ts-bark');if(!k)return;
    const u='/'+encodeURIComponent(title)+'/'+encodeURIComponent(body||' ')+'?group=TEKNOSER&icon='+encodeURIComponent('https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/simge-'+(kind||'is')+'.png')+'&sound=alarm'+(url?'&url='+encodeURIComponent(url):'');
    // Mac'teki Firefox göndermez, sıraya yazar (01 tsBark ile aynı): TEKNOSER uygulaması zaten gönderiyor, kapalıysa 09 gönderir.
    const ua=navigator.userAgent||'';
    if(/Macintosh/.test(ua)&&/Firefox\//.test(ua)&&!(navigator.maxTouchPoints>1)&&localStorage.getItem('ts-mac-monitor')==='1'){
      let q=[];try{q=JSON.parse(localStorage.getItem('ts-bark-sira'))||[]}catch{}
      q.push({t:Date.now(),p:u});localStorage.setItem('ts-bark-sira',JSON.stringify(q.slice(-20)));return;
    }
    const i=new Image();i.referrerPolicy='no-referrer';i.src='https://api.day.app/'+encodeURIComponent(k)+u;}catch{}}
  function choose(card){
    const part=s=>text(card.querySelector('.tbar '+s)),no=card.querySelector('.bno')?.dataset?.c;
    let o;try{o=JSON.parse(localStorage.getItem('isemri_v1')||'{}')[no]}catch{}
    return listFor(o||{tip:part('.tb'),mus:part('.bn'),pr:part('.pj')});
  }
  function mount(section){
    const card=section.closest('.card'),doc=section.ownerDocument;
    if(!card||section.querySelector('[data-ts-save]'))return;
    // Mobilde (telefon/tablet) kaydet düğmesi gösterilmez; yer kaplıyor, Yandex Mac'ten ekleniyor.
    if(/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)||navigator.maxTouchPoints>1)return;
    const link=section.querySelector('a[href*="yandex.com.tr/maps/"]');
    if(!link)return;
    const org=addresses.find(x=>link.pathname.replace(/\/$/,'')===x);
    const branch=!!card.querySelector('.sbp')||key(text(card.querySelector('.tb'))).includes('bankadangerialim');
    const alt=card.querySelector('.dtc .sub a[href*="yandex.com.tr/maps/"]');
    const address=text(section.querySelector('.map-address'));
    const custom=!!alt&&!org;
    const btn=doc.createElement('button');btn.type='button';btn.dataset.tsSave='1';
    btn.style.cssText=style+'width:100%;min-height:42px;margin-top:6px';
    btn.textContent='Yandex listesine kaydet';section.append(btn);
    btn.onclick=e=>{
      e.stopPropagation();
      if(btn.disabled||!e.isTrusted)return;
      const box=doc.createElement('form');box.style.cssText=style+'display:grid;gap:7px;margin-top:6px';
      const field=(tag,title,value)=>{
        const label=doc.createElement('label'),el=doc.createElement(tag);
        label.textContent=title;el.style.cssText=style+'display:block;width:100%;margin-top:3px;font-size:16px';
        if(tag==='select')for(const s of ['',...lists]){
          const op=doc.createElement('option');op.value=s;op.textContent=s||'Liste seç';el.append(op);
        }
        el.value=value;el.required=true;label.append(el);box.append(label);return el;
      };
      const dest=field('select','Liste',choose(card));
      const query=field('input',custom?'Açıklamada da konum var, adresi kontrol et':branch?'Şube adresi':'Adres',
        branch&&!org?'':address+(/\b(arnavutkoy|istanbul)\b/.test(norm(address))?'':' Arnavutköy İstanbul'));
      if(org)query.readOnly=true;
      if(custom){
        const fromNote=new URL(alt.href).searchParams.get('text');
        if(fromNote){
          const use=doc.createElement('button');use.type='button';use.style.cssText=style;
          use.textContent='Açıklamadaki adresi kullan · '+fromNote;
          use.onclick=()=>{query.value=fromNote};box.append(use);
        }
      }
      const note=field('input','Liste notu',link.getAttribute('data-c')||'');
      const send=doc.createElement('button'),cancel=doc.createElement('button');
      send.type='submit';send.textContent='Yandex’e gönder';cancel.type='button';cancel.textContent='Vazgeç';
      send.style.cssText=cancel.style.cssText=style+'min-height:42px';box.append(send,cancel);
      box.onclick=ev=>ev.stopPropagation();btn.hidden=true;btn.after(box);
      cancel.onclick=()=>{box.remove();btn.hidden=false};
      box.onsubmit=ev=>{
        ev.stopPropagation();ev.preventDefault();
        if(!ev.isTrusted||!section.isConnected||!doc.defaultView?.frameElement?.isConnected)return;
        const q=query.value.trim(),name=note.value.trim();
        if(!q||!name||!lists.includes(dest.value))return;
        if(contact(q+' '+name)){
          send.textContent='İletişim bilgilerini çıkar';return;
        }
        cancel.onclick();btn.disabled=true;btn.textContent='Yandex bekleniyor…';
        sendJob({q,name,list:dest.value,org:org||''},message=>{btn.disabled=false;btn.textContent=message});
      };
    };
  }
  function sendJob(data,done,active=()=>true){
    const {q,org}=data,started=Date.now();
    const id='tsY'+crypto.randomUUID(),until=Date.now()+(data.lookup?35000:ttl);
    // Arama Arnavutköy haritasında açılır; ilçe yazmadan doğru binayı bulur.
    const url='https://yandex.com.tr'+(org||'/maps/107759/arnavutkoy/?ll=28.718771%2C41.226423&z=11&text='+encodeURIComponent(q));
    const openOrder=()=>data.kalsin||Object.values(JSON.parse(localStorage.getItem('isemri_v1')||'{}')).some(o=>String(o?.no).trim()===data.no&&o.st==='open');
    if(data.tx){
      const old=GM_getValue(data.tx,{});
      if(!openOrder()||navigator.onLine===false||!GM_getValue(autoKey,false)||sessionStorage.getItem('tdk_tab_mode_557')==='off')return done('Bağlantı veya açık iş bekleniyor');
      if(old.confirmed||old.review)return done(old.review||'✓ Zaten kayıtlı');
      GM_setValue(data.tx,{...old,active:id,until});
    }
    GM_setValue(id,{until,...data});
    let tab=null;
    const clear=(message,extra)=>{clearInterval(timer);
      if(data.tx && message.startsWith('✓') && mapPoint(extra?.point))try{
        const order=Object.values(JSON.parse(localStorage.getItem('isemri_v1')||'{}')).find(o=>String(o?.no)===data.no);
        const p=order&&plan(order);
        if(p?.eligible && norm(p.q)===norm(data.addr||data.q))remember(data.no,p.signature,extra.point);
      }catch{}
      if(data.tx){
        const tx=GM_getValue(data.tx,{});
        if(tx.active===id)GM_setValue(data.tx,{...tx,active:null,until:0});
      }
      GM_deleteValue(id);
      if(data.lookup){try{tab?.close?.()}catch{}}
      if(data.automatic)setTimeout(()=>{try{tab?.close?.()}catch{}},4000);done(message,extra)};
    const timer=setInterval(()=>{
      const answer=GM_getValue(id);
      if(data.lookup && (!active() || tab?.closed))clear('Arama durdu');
      else if(answer?.result)clear(answer.result,answer.extra);
      // Yandex betiği işi alınca geçici kayıttaki sorguyu kaldırır.
      else if(data.tx && answer?.q && Date.now()-started>=45000)clear('Yandex sekmesi yanıt vermedi');
      else if(!answer||Date.now()>until)clear('Süre doldu · Yandex’i kontrol et');
      else if(data.tx&&(navigator.onLine===false||!GM_getValue(autoKey,false)||sessionStorage.getItem('tdk_tab_mode_557')==='off'))clear('Bağlantı bekleniyor');
      else if(data.tx&&tab?.closed)clear('Yandex açılamadı · Tekrar dene');
      else if(data.tx){
        try{if(!openOrder())clear('Açık iş bekleniyor')}catch{clear('Liste bekleniyor')}
      }
    },1000);
    try{tab=GM_openInTab(url+'#'+id,{active:!data.lookup,insert:true})}catch{clear('Yandex açılamadı · Tekrar dene')}
  }
  const autoKey='tsY-auto',seenKey='tsY-recent';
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
  // Cihaz şubeden alınacaksa 01 hangi şube olduğunu söyler (iş haritasıyla aynı kural).
  // null: işyerine gidilecek; undefined: 01 yanıt vermedi; org boş: şube açıklamadan anlaşılmadı.
  function branchOf(o){
    if(!/banka|sube/.test(key(o.tip))&&!/\b(?:sube\w*|bankadan|bankasindan)\b/.test(norm(o.ac)))return null;
    let r;const read=e=>{try{r=JSON.parse(e.detail)}catch{}};
    document.addEventListener('ts-branch',read);
    try{document.dispatchEvent(new CustomEvent('ts-branch-query',{detail:JSON.stringify({mus:o.mus,isy:o.isy,ilce:o.ilce,adr:o.adr,ac:o.ac,tip:o.tip,mc:o.mc,pr:o.pr})}))}
    finally{document.removeEventListener('ts-branch',read)}
    return r;
  }
  function candidate(o){
    if(!o||o.st!=='open'||!o.isy||(!o.adr&&!o.ac))return;
    // Bankadan alınacak cihazda işyerinin değil şubenin yeri kaydedilir; not yine işyeri adıdır.
    // Açıklamada kayıtlı adresten farklı "güncel adres" varsa o kullanılır (kartın üstündeki "Farklı adres").
    const br=branchOf(o);
    if(br===undefined||br&&!br.org)return;
    const L=br?null:learned(o);
    const q=String(br?br.adr:L?L.q:notAdr(o)||o.adr||'').trim(),name=String(o.isy).trim();
    const note=norm(o.ac);
    // Yandex'e yalnız adres ve işyeri adı gider; iletişim bilgisi içerenler gönderilmez. Kapı numarasından sonrası zaten atılır.
    if(!name||!br&&(!q||q.length<8)||name.length>120||q.length>250||contact((!br&&cleanQ(q)||q)+' '+name))return;
    // Öğrenilen adres kullanıcı teyitli: ilçe kontrolü atlanır.
    const home=L?homeOf('',L.q)||HOME[0]:homeOf(br?br.ilce:notIlce(o),q);
    // Adı açıkça yazan şube başka ilçede de olsa eklenir.
    if(!home&&!br)return;
    // Açıklamada "sahada ok" yazan iş eklenmez; skipWhy ile Bark'ta bildirilir.
    if(/\bsahada\s*ok\b/.test(note))return;
    const list=listFor(o);
    if(list&&br){
      const org=new URL(br.org).pathname.replace(/\/$/,'');
      return {q:q||br.branch,name,list,automatic:true,smart:true,org,bank:br.branch.split(' · ')[0],branch:br.branch};
    }
    const hint=L||noteAdr(o.adr,o.ac)?null:tsNoteHint(o.adr,o.ilce,o.ac);
    const card=L?.org&&!L.point?.street?{org:L.org,title:L.title}:undefined;
    if(list)return {card,avm:L?'':avmAdi(q),area:(m=>/mahkoy$/.test(m)?'':m)(parts(q).mh),q:cleanQ(q)||(q+(norm(q).includes(home.dist)?'':' '+home.place+' İstanbul')),name,list,automatic:true,smart:true,hint,alt:(a=>a&&!contact(a)?a:'')(roadParts(q,1)?.road),...home};
  }
  // Otomatik eklenmeyen işin nedeni (iPhone bildirimi için).
  function skipWhy(o){
    if(!o)return 'iş listede bulunamadı';
    if(o.st!=='open')return '';
    const br=branchOf(o);
    if(br&&!br.org&&(!br.ilce||homeOf(br.ilce)))return 'hangi banka şubesi olduğu anlaşılmadı';
    const ilce=br?br.ilce:notIlce(o),q=String(br?br.adr||br.branch:notAdr(o)||o.adr||'').trim();
    if(!o.isy||!q||q.length<8)return 'adres eksik';
    if(contact((!br&&cleanQ(q)||q)+' '+o.isy))return 'adreste telefon/iletişim var';
    if(!homeOf(ilce,q))return 'ilçesi anlaşılmadı';
    if(/\bsahada\s*ok\b/.test(norm(o.ac)))return 'açıklamada sahada OK';
    return (o.tip||'bu iş türü')+' için liste yok';
  }
  function setupAuto(){
    let waiting=0;
    const desktop=!/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1);
    let busy=false,status='';
    // Toplu gelen işlerin sonucu tek iPhone bildiriminde toplanır.
    let report=[];
    const enabled=()=>desktop&&GM_getValue(autoKey,false)===true&&sessionStorage.getItem('tdk_tab_mode_557')!=='off';
    const frame=()=>document?.querySelector('#tdk-box iframe')?.contentDocument;
    // Test kaydı SAP'ye, gerçek iş listesine veya bildirim geçmişine yazılmaz.
    async function example(e){
      if(!e.isTrusted)return;
      e.preventDefault();
      if(!enabled()||busy)return;
      const adr=prompt('Örnek kurulum için adres gir. iPhone bildirimi gönderilecek ve Yandex Kurulum listesine deneme kaydı eklenecek.','')?.trim();
      if(!adr)return;
      const job=candidate({st:'open',tip:'Kurulum',ilce:'Arnavutköy',adr,isy:'Örnek iş · Kurulum testi'});
      if(!job){status='Test için açık adres ve No gerekli';show();return}
      const topic=localStorage.getItem('ts-bark');
      let push=topic?'Bildirim atlandı':'Bildirim ayarı yok';
      const notify=confirm('Bu örnek için bildirim de gönderilsin mi?');
      if(notify&&typeof Notification!=='undefined'&&Notification.permission==='granted'){
        try{
          new Notification('TEKNOSER · Yeni iş (TEST)',{body:job.name+' · '+job.q,tag:'ts-demo'});
          push='Masaüstü bildirimi gönderildi';
        }catch{}
      }
      if(topic&&notify){bark('📦 '+job.name+' · Yeni iş (TEST)','📍 '+job.q);push='Bildirim gönderildi';}
      status=push+' · Yandex bekleniyor';show();
      smartSend(job).then(result=>{status=push+' · '+result;show()});
    }
    function show(){
      if(!desktop)return;
      const doc=frame(),list=doc?.getElementById('list');
      if(!list)return;
      let b=doc.getElementById('tsY-auto');
      if(!b){
        b=doc.createElement('button');b.id='tsY-auto';b.type='button';
        b.style.cssText=style+'width:100%;margin:5px 0;min-height:42px;white-space:normal';
        b.title='Sağ tıkla örnek kurulum bildirimi ve Yandex kaydı dene';
        b.oncontextmenu=example;
        b.onclick=e=>{
          if(!e.isTrusted)return;
          const on=!enabled();
          if(on&&!confirm('Yeni işlerin adres ve işyeri adını Yandex listelerine otomatik gönder? Bankadan alınacaklar şubenin yeriyle eklenir. İletişim bilgisi veya belirsiz adres içeren işler elle kontrol edilir.'))return;
          if(on)localStorage.setItem(startKey,String(Date.now()));
          GM_setValue(autoKey,on);if(on)wake();
          status='';show();
        };
        list.before(b);
      }
      const title='Yandex otomatik · '+(enabled()?'Açık':'Kapalı')+(waiting?' · '+waiting+' bekliyor':'')+(status?' · '+status:'');
      if(text(b)!==title)b.textContent=title;
      // Üzerine gelince bekleyen işler: işyeri adı · iş emri no · neden.
      try{
        const tip=loadQueue().items.map(i=>{const o=findOrder(String(i.no));return '• '+String(o?.isy||'?').trim()+' · '+i.no+(i.reason?' · '+i.reason:'');}).join('\n');
        const full=tip?'Bekleyen işler:\n'+tip:'';if(b.title!==full)b.title=full;
      }catch{}
    }
    // 01 yalnız numara ve zamanı bırakır. Kalıcı sıra tek bir iş listesi sekmesinde işlenir.
    const queueKey='tsY-queue-v1',feedKey='ts-new-feed-v1',startKey='tsY-enabled-from';
    const online=()=>navigator.onLine!==false;
    const readOrders=()=>JSON.parse(localStorage.getItem('isemri_v1')||'{}');
    // "Yandex'te kalsın" seçilen iş kapanınca listeden düşer; kaydı yoksa geri konabilsin diye 01'in hatırladığı son hali ('ts-son-isler') kullanılır.
    const secili=()=>{
      const oku=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{return{}}},sade=n=>String(n||'').trim().replace(/^0+/,'');
      const acik=Object.values(readOrders()).map(o=>sade(o?.no)).filter(Boolean),son=oku('ts-son-isler'),kap=Object.keys(oku('ts-closed-mine'));
      if(!acik.length)return []; // liste yenileniyor
      return Object.entries(oku('ts-yer')).flatMap(([a,r])=>{
        const n=/^k(\d{3,20})$/.exec(a)?.[1],j=r?.k&&son[n];
        return j?.ad&&!acik.includes(n)?[{kalsin:1,no:kap.find(x=>sade(x)===n)?.trim()||n,st:'open',isy:j.ad,tip:j.tip,mus:j.mus,mc:j.mc,adr:j.adr,ilce:j.ilce,ac:j.ac,op:j.op}]:[];
      });
    };
    const findOrder=no=>[...Object.values(readOrders()),...secili()].find(o=>String(o?.no).trim()===no);
    // İş t anından sonra listeden düşüp dönmüş mü? O arada kaydını biz silmiş olabiliriz, "zaten eklendi" sayılmaz.
    const dondu=(no,t)=>{let c;try{c=JSON.parse(localStorage.getItem('ts-closed-mine')||'{}')?.[no]}catch{}return c?.src==='kayboldu'&&c.t>t};
    const loadQueue=()=>JSON.parse(localStorage.getItem(queueKey)||'null')||{items:[],through:0,ok:0,review:0,lines:[]};
    const save=q=>{
      localStorage.setItem(queueKey,JSON.stringify(q));
      waiting=q.items.length;
    };
    const pendingStatus=q=>q.items.length?(online()?(q.block||q.items.find(i=>i.reason)?.reason||'Tekrar denenecek'):'İnternet bekleniyor'):'';
    const events=new Set(); // 01'in önceki sürümünden gelen olaylar
    if(enabled()&&!localStorage.getItem(startKey))localStorage.setItem(startKey,String(Date.now()-60000));
    function collect(q){
      const feed=JSON.parse(localStorage.getItem(feedKey)||'{}');
      const from=Number(localStorage.getItem(startKey)||0);
      const known=new Set(q.items.map(i=>i.no)),seen=GM_getValue(seenKey,{});
      const add=no=>{
        if(!/^\d{1,30}$/.test(no)||known.has(no)||Date.now()-seen[no]<30*86400000)return;
        q.items.push({no,tx:'tsY-tx-'+crypto.randomUUID(),tries:0,due:0});
        known.add(no);
      };
      for(const [no,t] of Object.entries(feed).sort((a,b)=>a[1]-b[1])){
        if(t>=from&&t>q.through)add(no);
      }
      for(const no of events)add(no);
      // "İptal/şube" kelimesi yüzünden elenmiş, hâlâ açık işleri bir kez geri al.
      if(q.branches!==2){
        const all=readOrders();let wait=!Object.keys(all).length;
        for(const o of Object.values(all)){
          const no=String(o?.no||'').trim();
          if(o?.st!=='open'||!(feed[no]>=from)||!(/banka|sube/.test(key(o.tip))||/\b(?:sube\w*|bankadan|iptal)\b/.test(norm(o.ac))))continue;
          if(branchOf(o)===undefined)wait=true;else if(candidate(o))add(no);
        }
        if(!wait){q.branches=2;save(q)}
      }
      // Eski kuralla elenmiş (başka ilçe, Ortak POS İlave), hâlâ açık işler bir kez geri alınır.
      if(q.ilce!==1){
        const all=readOrders();let wait=!Object.keys(all).length;
        for(const o of Object.values(all)){
          const no=String(o?.no||'').trim();
          if(o?.st!=='open'||!(feed[no]>=from)||HOME.some(h=>norm(o.ilce).includes(h.dist))&&!/ortakpos.*ilave/.test(key(o.tip)))continue;
          if(branchOf(o)===undefined)wait=true;else if(candidate(o))add(no);
        }
        if(!wait){q.ilce=1;save(q)}
      }
      // AVM adıyla arama gelmeden şüpheli kaydedilmiş, hâlâ açık işler bir kez yeniden aranır.
      if(q.avm!==1){
        const all=Object.values(readOrders());
        for(const o of all){const no=String(o?.no||'').trim();if(o?.st==='open'&&feed[no]>=from&&candidate(o)?.avm)add(no)}
        if(all.length){q.avm=1;save(q)}
      }
      const last=Object.values(feed).reduce((max,t)=>Math.max(max,t),q.through);
      if(events.size||last!==q.through){
        q.through=last;save(q);events.clear();
      }
      waiting=q.items.length;
    }
    function complete(q,item,kind,line){
      q.done=Date.now();
      // Kendiliğinden yeniden denenen iş için aynı uyarı her seferinde gönderilmez, yalnız son denemede.
      if(kind==='review'&&item.again&&item.again<RETRY.length){kind='again';line='';}
      if(kind==='ok'){
        const seen=GM_getValue(seenKey,{}),now=Date.now();
        for(const k in seen)if(now-seen[k]>30*86400000)delete seen[k];
        seen[item.no]=now;GM_setValue(seenKey,seen);
        q.ok++;
      }else if(kind==='review')q.review++;
      if(line&&q.lines.length<6)q.lines.push(line.slice(0,120));
      q.items.splice(q.items.indexOf(item),1);
      if(kind!=='again')q.changed=true;save(q);GM_deleteValue(item.tx);
    }
    function notify(q){
      if(!online()||!q.changed)return;
      const lines=q.lines.filter(l=>!l.startsWith('✅'));
      if(q.review||lines.length)bark('⚠️ Yandex · kontrol et',(q.review?['⚠️ '+q.review+' iş kontrol bekliyor']:[]).concat(lines).join('\n'),'https://yandex.com.tr/maps/?bookmarks=true','uyari');
      q.ok=q.review=0;q.lines=[];q.changed=false;save(q);
    }
    function defer(q,item,result){
      if(!item.tries)q.changed=true;
      // Tek bir sorunlu iş diğerlerini süresiz bekletmesin.
      q.items.splice(q.items.indexOf(item),1);q.items.push(item);
      item.tries++;
      item.reason=result.slice(0,100);
      // Geçici aksaklık sessizce yeniden denenir. Beşinci denemede de kaydedilemeyen iş bir kez bildirilir.
      if(item.tries===5&&q.lines.length<6){q.changed=true;q.lines.push(('⏳ '+String(findOrder(item.no)?.isy||item.no).trim()+' hâlâ kaydedilemedi · '+item.reason).slice(0,120));}
      item.due=Date.now()+Math.min(300000,15000*2**Math.min(item.tries-1,5));
      // Yalnız ortak erişim sorunları tüm kuyruğu bekletir.
      if(!online()||/Yandex girişi gerekli|Yandex arama sınırı|Yandex doğrulama istiyor/i.test(result)){
        q.block=online()?item.reason:'İnternet bekleniyor';
        q.resume=Date.now()+(/arama sınırı|doğrulama/i.test(result)?300000:60000);
      }
      save(q);
    }
    async function drain(){
      let q=loadQueue();
      collect(q);
      if(!q.items.length){notify(q);return}
      if(!online()||!frame()){status=online()?'Liste bekleniyor':'İnternet bekleniyor';show();return}
      // Yeni işleri önce al. Beklemeye alınan iş, bu turda ikinci kez çalışmaz.
      const batch=[...q.items].sort((a,b)=>Number(!!a.tries)-Number(!!b.tries));
      for(const original of batch){
        if(!enabled()||!online()||!frame())break;
        const current=i=>i.tx===original.tx&&i.tries===original.tries;
        let item=q.items.find(current);
        if(!item)continue;
        const ord=findOrder(item.no),tx=GM_getValue(item.tx,{});
        const ekli=GM_getValue(seenKey,{})[item.no];
        if(tx.confirmed || Date.now()-ekli<30*86400000&&!dondu(item.no,ekli)){
          complete(q,item,'ok');continue;
        }
        // Yenileme sırasında liste geçici olarak boş olabilir. Kapandığı belli olmayanı gönderme.
        if(!ord){
          if(!item.missing){item.missing=Date.now();save(q);}
          else if(Date.now()-item.missing>1800000&&Object.values(readOrders()).some(o=>o?.st==='open'))
            complete(q,item,'review','⚠️ Açık listede bulunamadı · kontrol et');
          continue;
        }
        if(ord.st==='done'){complete(q,item,'closed');continue}
        if(ord.st!=='open')continue;
        if(item.missing){delete item.missing;save(q)}
        // Yenilemeden sonra aynı hedefi ikinci kez açma. Başlamamış sekmenin
        // süresini, kaydı devam eden bir sekmenin süresinden ayrı tut.
        if(tx.active){
          const answer=GM_getValue(tx.active);
          const silent=answer?.q && Date.now()>=tx.until-ttl+45000;
          if(!answer?.result && tx.until>Date.now() && !silent)continue;
          GM_deleteValue(tx.active);
          GM_setValue(item.tx,{...tx,active:null,until:0});
          if(!answer?.result){
            defer(q,item,silent?'Yandex sekmesi yanıt vermedi':'Yandex işlemi zaman aşımına uğradı');
            continue;
          }
        }
        if(item.due>Date.now())continue;
        const job=candidate(ord);
        if(!job&&branchOf(ord)===undefined){defer(q,item,'Şube bilgisi bekleniyor · 01 betiğini güncelle');continue}
        if(!job||job.hint){
          const why=job?.hint?'açıklamada farklı adres: '+job.hint.txt:skipWhy(ord);
          complete(q,item,'review','⚠️ '+String(ord.isy||'İş')+' · '+why);continue;
        }
        if(tx.review){complete(q,item,'review','⚠️ '+job.name+' · '+tx.review);continue}
        status='Gönderiliyor';show();
        const result=await smartSend({...job,tx:item.tx,no:item.no,...(ord.kalsin?{kalsin:1}:{})});
        // Başka sekme bu sırada işi bitirmiş veya yeni bir iş almış olabilir.
        // Eski kuyruğu geri yazma, yalnız aynı denemenin sonucunu işle.
        q=loadQueue();
        item=q.items.find(current);
        if(!item)continue;
        status=result;
        const after=GM_getValue(item.tx,{});
        if(!after.review&&(after.confirmed||result.startsWith('✓'))){
          const same=result.match(/kayıtlı not korundu · (.+?)(?: · işyeri)?$/)?.[1],open=noNote.test(result);
          if(open)GM_setValue(notesKey,{due:Date.now()+60000,tries:0});
          // Kaydedilen iş bildirilmez, yeni iş bildirimini 01 gönderir. Yalnız başka işin kaydıyla aynı yere düşen iş söylenir: haritada kendi adı görünmez.
          const duz=result.match(/ · AVM adıyla bulundu: (.+)$/)?.[1];
          complete(q,item,'ok',duz?'📍 '+job.name+' AVM adıyla bulundu, iş emrindeki adres farklı · '+duz:same?'📌 '+job.name+' ayrı kaydedilemedi · aynı yerde '+same+' var':'');
        }else if(after.review||/şüpheli|Adres bulunamadı|Sokak bulunamadı|Kayıtlı not korundu|Durduruldu ·|hedefi değişti/i.test(result)){
          complete(q,item,'review','⚠️ '+job.name+' · '+(after.review||result));
        }else{
          defer(q,item,result);
          break;
        }
        show();
      }
      status=pendingStatus(q);
      notify(q);
    }
    // Notsuz kayıtta hangi iş olduğu görünmez. Not yazılamayan her kayıttan sonra ve bu sürüme geçince bir kez listeler taranır.
    const notesKey='tsY-notes-v5',noNote=/not eklenmedi|not doğrulanamadı|notu elle|not alanını/;
    async function fixNotes(){
      const n=GM_getValue(notesKey,{due:1,tries:0});
      if(!n.due||n.due>Date.now()||!online()||!frame()||loadQueue().items.some(i=>i.due<=Date.now()))return;
      const jobs={};
      for(const o of Object.values(readOrders())){
        const c=candidate(o);
        if(c&&!c.hint)(jobs[c.list]=jobs[c.list]||[]).push({name:c.name,q:c.q,org:c.org||placed(o)?.org,dist:c.dist,raw:(x=>contact(x)?c.q:x)(learned(o)?.q||noteAdr(o.adr,o.ac)||o.adr)});
      }
      if(!Object.keys(jobs).length)return;
      const lines=[],later=[];let failed=false;
      for(const list in jobs){
        if(!enabled()||!online())return;
        status='Notlar kontrol ediliyor · '+list;show();
        const r=await send({q:'',org:'/maps/107759/arnavutkoy/?bookmarks=true&mode=bookmarks',mode:'notes',name:list,list,jobs:jobs[list],automatic:true});
        const x=r.extra||{};
        for(const line of x.noted||[])lines.push('📝 '+line);
        for(const title of x.unknown||[])later.push('❔ '+title+' · '+list+' · hangi iş olduğu bulunamadı');
        if(!r.message.startsWith('✓')){
          if(/herkese açık/.test(r.message))later.push('⛔ '+r.message);
          else{failed=true;later.push('⛔ '+list+' · '+r.message);}
          if(/girişi gerekli|arama sınırı|doğrulama istiyor/.test(r.message))break;
        }
      }
      status='';show();
      const tries=failed?(n.tries||0)+1:0;
      GM_setValue(notesKey,{due:failed?Date.now()+(tries<4?tries*600000:86400000):0,tries,last:lines.concat(later).slice(0,20)});
      // Yazılan not bildirilmez. Tekrar denenecek hata da her seferinde değil, son denemede bildirilir.
      const all=(!failed||tries===4?later:[]).map(l=>l.slice(0,120));
      if(all.length)bark('📝 Yandex notları',all.slice(0,8).join('\n')+(all.length>8?'\n+'+(all.length-8)+' satır':''),'https://yandex.com.tr/maps/?bookmarks=true','uyari');
    }
    const lock='tsY-auto-worker-v1',beatKey='tsY-worker-beat';let stuck=0;
    // Liste yenilenince Safari motoru eski sayfayı kilidiyle birlikte dondurabiliyor. Sayfadan çıkarken kilit bırakılır.
    function hold(running){
      const beat=()=>{try{localStorage.setItem(beatKey,String(Date.now()))}catch{}},timer=setInterval(beat,7000);beat();
      let leave;const gone=new Promise(r=>{leave=r;window.addEventListener('pagehide',leave,{once:true})});
      return Promise.race([running,gone]).finally(()=>{clearInterval(timer);window.removeEventListener?.('pagehide',leave)});
    }
    // Kilit başkasında ama üç dakikadır iş yapan yoksa devralınır.
    function abandoned(){
      stuck=stuck||Date.now();
      if(Date.now()-Math.max(stuck,Number(localStorage.getItem(beatKey))||0)<180000)return false;
      stuck=0;return true;
    }
    async function work(task,reconnect=false){
      if(busy||!enabled()||!/SapIsEmriDownloadAndList\.aspx$/i.test(location.pathname))return;
      busy=true;
      try{
        let running,taken=false;
        const own=owner=>{
          if(!owner){taken=true;return}
          stuck=0;
          if(!enabled())return;
          if(task===drain){
            const q=loadQueue();
            if(reconnect && (!q.block||q.block==='İnternet bekleniyor')){
              for(const item of q.items)item.due=0;
              delete q.resume; delete q.block; save(q);
            }
            if(q.resume){
              collect(q);
              // Önceki sürüm tek işin bekleme süresini de q.resume içine yazıyordu.
              if(q.resume>Date.now() && q.block){status=pendingStatus(q);return}
              delete q.resume; delete q.block; save(q);
            }
          }
          return hold(running=task());
        };
        await navigator.locks.request(lock,{ifAvailable:true},own);
        if(taken&&abandoned())await navigator.locks.request(lock,{steal:true},own);
        // Firefox içerik betiğinde kilit çağrısı erken dönse de ikinci tarama başlamasın.
        await running;
      }catch{status='Sıra kontrol edilemedi · tekrar denenecek'}
      finally{busy=false;show()}
    }
    function wake(){work(drain)}
    window.addEventListener('online',()=>work(drain,true));
    window.addEventListener('pageshow',wake);
    window.addEventListener('storage',e=>{if(e.key===feedKey||e.key==='isemri_v1')wake()});
    setInterval(wake,15000);
    setTimeout(wake,1500);
    // 1) İşyeri adıyla ara, adres tutarsa işyerini kaydet. 2) Adresle ara, puanla, açık ara önde olanı kaydet.
    // 3) Emin değilse tahmin etme: sokağa pin koy, Bark ile "adres şüpheli" ve adayları bildir. Hiç sonuç yoksa Bark ile haber ver.
    const send=data=>new Promise(resolve=>sendJob(data,(message,extra)=>resolve({message,extra})));
    // Doğru yer kaydedildikten sonra aynı işin "adres şüpheli" kaydı silinir. Aynı adla başka adreste açık iş varsa dokunulmaz.
    async function temizle(job,title){
      const bad=job.name+' · adres şüpheli',yer=c=>key(c.avm||c.q);
      const e=(GM_getValue(placesKey,{})?.items||[]).find(e=>key(e.list)===key(job.list)&&key(e.note)===key(bad)&&key(e.title)!==key(title));
      if(!e||!enabled()||!online()||Object.values(readOrders()).some(o=>{if(o?.st!=='open'||key(o.isy)!==key(job.name))return false;const c=candidate(o);return !c||yer(c)!==yer(job)}))return;
      await send({q:'',org:'/maps/107759/arnavutkoy/?bookmarks=true&mode=bookmarks',mode:'remove',name:bad,title:e.title,list:job.list,automatic:true});
    }
    async function smartSend(job){
      if(!job.smart)return (await send(job)).message;
      const tx=job.tx&&GM_getValue(job.tx,{});
      // Kayıt aşamasına gelmiş bir işte başka aday arama. Yalnız aynı yer ve listeyi kontrol et.
      if(tx?.path){
        if(tx.list!==job.list||!cardPath.test(tx.path))return 'Kayıt hedefi değişti · elle kontrol et';
        // Listeye girdiği doğrulanmış yeri yeniden kaydetmek ikinci bir kayıt açabiliyor; yalnız notu tamamla.
        if(tx.saved){
          GM_setValue(notesKey,{due:Date.now()+60000,tries:0});
          return tx.streetOnly?'Sokağa pin kondu · adres şüpheli':'✓ '+job.list+' listesine kaydedildi · not eklenmedi';
        }
        return (await send({...job,org:tx.path,mode:'resume',title:tx.title,streetOnly:tx.streetOnly,
          name:job.name+(tx.streetOnly?' · adres şüpheli':'')})).message;
      }
      // Şubenin Yandex kartı belli; arama yapmadan onu aç.
      if(job.org)return (await send(job)).message;
      // Öğrenilen işyerinin kartı belli. Yandex kartı değiştirmişse aşağıdaki aramaya geçilir.
      if(job.card){
        const r0=await send({...job,...job.card,mode:'resume'});
        if(!/^Kayıt hedefi değişti/.test(r0.message))return r0.message;
        if(!enabled()||!online())return 'Bağlantı bekleniyor';
      }
      const r1=await send({...job,mode:'org',addr:job.q,q:job.name+' '+(job.place||'Arnavutköy')});
      if(r1.message.startsWith('✓'))return r1.message+' · işyeri';
      if(!/^(Adres şüpheli|Adres bulunamadı|İşyeri eşleşmedi|İşyeri bulunamadı)$/.test(r1.message))return r1.message;
      if(!enabled()||!online())return 'Bağlantı bekleniyor';
      // Adreste AVM adı varsa onunla da aranır; adresi iş emrindekiyle karşılaştırılıp tutuyorsa o kart kaydedilir.
      const suren=()=>enabled()&&online(),durdu=/doğrulama istiyor|arama sınırı|girişi gerekli/;
      const koy=async(c,suphe)=>{
        const r=await send({...job,org:c.path,title:c.title,mode:'resume',...(suphe?{streetOnly:true,name:job.name+' · adres şüpheli'}:{})});
        if(!suphe&&r.message.startsWith('✓')){
          const o=findOrder(job.no);if(o)remember(o.no,plan(o)?.signature,{...c.point,title:c.title});
          await temizle(job,c.title);
        }
        return r.message;
      };
      // AVM kartında başka işin notu varsa bu iş orada kendi adıyla görünmez; adresteki bina kullanılır.
      const dolu=c=>(GM_getValue(placesKey,{})?.items||[]).some(e=>key(e.list)===key(job.list)&&key(e.title)===key(c.title)&&e.note&&![key(job.name),key(job.name+' adres şüpheli')].includes(key(e.note)));
      const avm=job.avm?await avmBul(job,q=>new Promise(ok=>sendJob({lookup:true,mode:'aday',q,name:job.name,dist:job.dist},(message,data)=>ok({message,...data}),suren))):null;
      if(durdu.test(avm?.sorun))return avm.sorun;
      if(!suren())return 'Bağlantı bekleniyor';
      if(avm?.k>1&&!dolu(avm)){
        const m=await koy(avm);
        if(!/^Kayıt hedefi değişti/.test(m))return m.startsWith('✓')&&avm.fark?m+' · AVM adıyla bulundu: '+avm.adr:m;
        if(!suren())return 'Bağlantı bekleniyor';
      }
      const r2=await send({...job,mode:'addr',addr:job.q,q:withPlace(job.q,job)});
      if(r2.message.startsWith('✓'))return r2.message;
      // Adres eksik ya da yanlış yazılmış olabilir: başka yazımlarla da aranır, yalnız kesin tek yer çıkarsa o kaydedilir.
      if(/^Adres (?:şüpheli|bulunamadı)/.test(r2.message)&&suren()){
        const o=findOrder(job.no),p=o&&plan(o);
        const {tek,sorun}=p&&!p.learned?await derinAra(o,{...p,avm:''},suren,()=>{},5):{};
        if(durdu.test(sorun))return sorun;
        if(!suren())return 'Bağlantı bekleniyor';
        if(tek&&cardPath.test(tek.path||'')&&!dolu(tek)){const m=await koy(tek);if(!/^Kayıt hedefi değişti/.test(m))return m}
        else if(tek&&!tek.biz){const r=await send({...job,mode:'addr',addr:job.q,q:tek.title+' '+tek.addr});if(r.message.startsWith('✓')){await temizle(job,tek.title);return r.message}}
        if(avm?.k===1&&!dolu(avm)&&suren()){const m=await koy(avm,true);if(m.startsWith('✓'))return 'AVM\'ye pin kondu · adres şüpheli'}
      }
      const x=r2.extra||{};
      if(x.suspect&&x.streetQ&&enabled()){
        const r3=await send({...job,mode:'street',addr:x.streetQ,q:withPlace(x.streetQ,job),name:job.name+' · adres şüpheli'});
        if(r3.message.startsWith('✓'))return 'Sokağa pin kondu · adres şüpheli';
        if(!job.alt||!/^Adres/.test(r3.message))return r3.message;
      }
      // Sokağı Yandex tanımıyorsa adreste ondan önce yazan caddeye, uyarı notuyla pin konur.
      if(job.alt&&enabled()&&online()&&/^Adres (?:şüpheli|bulunamadı)/.test(r2.message)){
        const r4=await send({...job,mode:'street',addr:job.alt,q:withPlace(job.alt,job),name:job.name+' · adres şüpheli'});
        return r4.message.startsWith('✓')?'Caddeye pin kondu · adres şüpheli':/^Adres/.test(r4.message)?r2.message:r4.message;
      }
      return r2.message;
    }
    document.addEventListener('ts-new-jobs',ev=>{
      if(!enabled()||typeof ev.detail!=='string')return;
      try{
        const ids=JSON.parse(ev.detail);
        if(!Array.isArray(ids))return;
        const known=JSON.parse(localStorage.getItem('ts-known-jobs')||'{}');
        const feed=JSON.parse(localStorage.getItem(feedKey)||'{}');
        for(const no of ids)if(!feed[no]&&/^\d{1,30}$/.test(no)&&Math.abs(Date.now()-known[no])<60000)events.add(String(no));
        wake();
      }catch{}
    });
    // Açık olduğu hâlde listede olmayan iş yeniden sıraya girer; isimsiz kayıt için not taraması başlar.
    // Bir kez listede görülen ya da eklenen iş tekrar eklenmez: kullanıcı silmiş veya taşımış olabilir. Listeden düşüp dönen iş ayrıdır (dondu).
    const fixKey='tsY-fix-v1',RETRY=[0,6*3600000,24*3600000];
    async function repair(){
      if(!online()||!frame())return;
      let q=loadQueue();const now=Date.now(),fix=GM_getValue(fixKey,{});
      if(q.items.length||now-(q.done||0)<600000||now<(fix.wait||0))return;
      const jobs=fix.jobs||{},blank=fix.blank||{},seen=GM_getValue(seenKey,{});
      const open=[];
      for(const o of [...Object.values(readOrders()),...secili()]){
        const no=String(o?.no||'').trim(),c=/^\d{1,30}$/.test(no)&&candidate(o);
        if(c&&!c.hint)open.push({no,c,name:key(c.name),sign:key(c.list+' '+(c.org||c.q))});
      }
      if(!open.length)return;
      const mark=()=>{
        const items=GM_getValue(placesKey,{})?.items||[],lost=[];
        if(!items.length)return {lost,items,empty:true};
        for(const j of open){
          if(jobs[j.no]?.ok&&!dondu(j.no,jobs[j.no].ok)||now-seen[j.no]<30*86400000&&!dondu(j.no,seen[j.no]))continue;
          const twin=x=>x.name===j.name&&x.c.list===j.c.list;
          const need=new Set(open.filter(twin).map(x=>x.sign)).size;
          const have=items.filter(e=>key(e.list)===key(j.c.list)&&[j.name,j.name+'adressupheli'].includes(key(e.note))).length;
          if(have>=need){jobs[j.no]={ok:now};continue}
          const r=jobs[j.no]?.sign===j.sign?jobs[j.no]:null;
          if(!r||r.n<RETRY.length&&now-r.t>=RETRY[r.n])lost.push({...j,n:(r?.n||0)+1});
        }
        return {lost,items};
      };
      let x=mark();
      // Eski kayda bakıp karar verme; önce Yandex'teki listeleri tazele.
      const age=GM_getValue(placesKey,{})?.t||0;
      if((x.lost.length||x.empty)&&(now-age>600000||age<(q.done||0))){
        const r=await send({lookup:true,mode:'lists',q:'',name:'Listeler',org:'/maps/107759/arnavutkoy/?bookmarks=true&mode=bookmarks'});
        if(!r.message.startsWith('✓')){GM_setValue(fixKey,{jobs,blank,wait:Date.now()+1800000});return}
        x=mark();
      }
      const alive=new Set(open.map(j=>j.no));
      for(const no in jobs)if(!alive.has(no)&&now-(jobs[no].ok||jobs[no].t)>30*86400000)delete jobs[no];
      q=loadQueue();
      for(const j of x.lost){
        if(q.items.some(i=>i.no===j.no))continue;
        q.items.push({no:j.no,tx:'tsY-tx-'+crypto.randomUUID(),tries:0,due:0,again:j.n});
        jobs[j.no]={sign:j.sign,n:j.n,t:now};
      }
      if(x.lost.length)save(q);
      const mine=own.map(key),named=x.items.filter(e=>!e.note&&mine.includes(key(e.list))).map(e=>key(e.list+' '+e.title+' '+e.addr));
      if(named.some(k=>!blank[k])){
        const n=GM_getValue(notesKey,{});
        if(!n.due)GM_setValue(notesKey,{...n,due:Date.now(),tries:0});
      }
      GM_setValue(fixKey,{jobs,blank:Object.fromEntries(named.map(k=>[k,1])),wait:0});
      if(x.lost.length)setTimeout(wake,1000);
    }
    // Kartı sonradan öğrenilen iş Yandex'te hâlâ "adres şüpheli" duruyorsa önce doğru yer kaydedilir; o doğrulanınca yalnız şüpheli kayıt silinir.
    // Zincir şubenin kaydı listede hiç yoksa (aynı adlı iş kapanınca silinmiş olabilir) o yer bir kez eklenir; kullanıcı sonra silerse geri konmaz.
    const upKey='tsY-duzelt-v1';
    async function correct(){
      if(!online()||!enabled()||!frame()||!GM_getValue(autoKey,false)||loadQueue().items.some(i=>i.due<=Date.now()))return;
      const items=GM_getValue(placesKey,{})?.items||[],tried=GM_getValue(upKey,{}),now=Date.now();
      for(const no in tried)if(now-tried[no].t>30*86400000)delete tried[no];
      for(const o of Object.values(readOrders())){
        const no=String(o?.no||'').trim(),c=candidate(o);
        if(!c?.card)continue;
        const bad=c.name+' · adres şüpheli',at=n=>items.some(e=>key(e.list)===key(c.list)&&key(e.note)===key(n)),t=tried[no],yok=ZINCIR.test(norm(c.name))&&!t?.ok&&items.length>0&&!items.some(e=>key(e.list)===key(c.list)&&key(e.title)===key(c.card.title));
        if(!at(bad)&&!yok||t&&(t.n>=3||now-t.t<(t.n===1?300000:1800000)))continue;
        tried[no]={n:(t?.n||0)+1,t:now};GM_setValue(upKey,tried);
        status='Yandex\'te yer düzeltiliyor';show();
        const log=r=>{const x=GM_getValue(upKey,{});if(x[no])x[no].r=r.message;GM_setValue(upKey,x);return r.message};
        let ok=at(c.name)&&!yok;
        if(!ok)ok=/^✓ (?:Liste ve not kaydedildi|Zaten kayıtlı)$/.test(log(await send({...c,...c.card,mode:'resume'})));
        if(ok){const x=GM_getValue(upKey,{});if(x[no])x[no].ok=1;GM_setValue(upKey,x)}
        if(ok&&at(bad)&&enabled()&&online())log(await send({q:'',org:'/maps/107759/arnavutkoy/?bookmarks=true&mode=bookmarks',mode:'remove',name:bad,list:c.list,automatic:true}));
        status='';show();
        return;
      }
    }
    // Kapanan işleri izle: açıkken listesiyle kaydedilir, açık listeden düşünce Yandex kaydı silinir (randevulu iş dışında). 02'de kapatılan iş hemen, 01'in kapandı
    // yazdığı (ts-closed-mine) iş 4 dakika, hakkında kayıt olmayan iş 30 dakika sonra: liste o sırada eksik gelmiş olabilir.
    const isGone=(w,c,now)=>{
      if(w.last===now)return false;
      if(c?.src==='kapat'&&c.t>w.last-3600000)return true;
      return now-w.last>=(c?.t>w.last-600000&&now-c.t>=240000?240000:1800000);
    };
    // Aynı adla açık ya da saklanan başka iş varken ada bakılarak silinmez. Kapanan işin yerindeki tek kayıt, öteki işlerin hepsinden uzaksa yalnız o silinir.
    function spot(no,w,open,watch,alive){
      const same=n=>key(n)===key(w.name),items=GM_getValue(placesKey,{})?.items||[],pts=GM_getValue(mapKey,{}),at=pts[no]?.point;
      const far=(p,q)=>Math.hypot((p.a-q.a)*111000,(p.o-q.o)*84000);
      const mine=items.filter(e=>e.p&&[key(w.name),key(w.name+' adres şüpheli')].includes(key(e.note))),hit=at?mine.filter(e=>far(e.p,at)<150):[];
      const e=hit[0];
      if(hit.length!==1||mine.some(x=>x!==e&&key(x.title)===key(e.title))||kept({isy:w.name,adr:e.title+' '+e.addr}))return;
      const others=[...open.filter(o=>same(o.isy)).map(o=>String(o.no).trim()),...Object.keys(watch).filter(n=>n!==no&&(watch[n].keep||alive.includes(n))&&same(watch[n].name))];
      // Yeri bilinmeyen açık iş varsa karar verilmez; yeri bilinmeyen saklanan iş yalnız sokak adıyla ayrılabilir.
      for(const n of others){const p=pts[n]?.point;if(p?far(p,e.p)<300:!watch[n]?.keep||e.org)return}
      return e;
    }
    const watchKey='tsY-watch',lateKey='tsY-late-v1';
    // Randevu girilen iş TeknoDesk listesinden düşse de bitmiş sayılmaz (kullanıcı, 2027-01-02: "randevu girdigim isleri haritadan siliyosun").
    // Kapandığı belli olana (kapanış kaydı ya da servis formu) kadar, en çok randevudan sonra 14 gün, kaydı durur.
    function randevulu(){
      const oku=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch{return{}}},sade=n=>String(n||'').trim().replace(/^0+/,''),kap={},out=new Set();
      for(const [no,c] of Object.entries(oku('ts-closed-mine')))if(c&&(c.src!=='kayboldu'||c.fromForm))kap[sade(no)]=c.t;
      const form=n=>[n,n.padStart(12,'0')].some(x=>localStorage.getItem('tdk_service_form_added_559_'+x)==='1');
      for(const [no,r] of Object.entries(oku('ts-not-closed'))){
        const n=sade(no);if(r?.why==='randevu'&&Date.now()-r.t<14*86400000&&!(kap[n]>=r.t)&&!form(n))out.add(n);
      }
      return out;
    }
    async function sweep(){
      if(!online()||!enabled()||!frame())return;
      const queued=new Set(loadQueue().items.map(item=>item.no));
      let orders,closed;try{orders=JSON.parse(localStorage.getItem('isemri_v1')||'{}');closed=JSON.parse(localStorage.getItem('ts-closed-mine')||'{}')||{}}catch{return}
      const open=Object.values(orders).filter(o=>o&&o.no&&o.st==='open');
      if(!open.length)return;
      const now=Date.now(),watch=GM_getValue(watchKey,{}),names=new Set(open.map(o=>key(o.isy))),busy=new Set();
      // Kullanıcının haritada seçtiği işler (kalsinYaz). Seçim kaldırılınca iş yeniden olağan kurala döner; kapanmışsa o zaman silinir.
      let secilen={};try{secilen=JSON.parse(localStorage.getItem('ts-yer')||'{}')||{}}catch{}
      const sade=n=>String(n||'').trim().replace(/^0+/,'');
      for(const [a,r] of Object.entries(secilen)){
        const n=/^k(\d{3,20})$/.exec(a)?.[1];if(!n||!r)continue;
        const o=Object.values(orders).find(o=>sade(o?.no)===n),no=o?String(o.no).trim():[...Object.keys(watch),...Object.keys(closed)].find(x=>sade(x)===n)||n,w=watch[no];
        if(r.k){
          const c=o&&candidate(o),name=c?.name||String(o?.isy||w?.name||closed[no]?.name||r.ad||'').trim();
          if(name)watch[no]={...w,...(c?{list:c.list,org:c.org}:{}),last:w?.last||now,name,keep:1,sec:1};
          // Seçim 14 gün eşitlenir; iş daha uzun açık kalırsa tazelenir.
          if(o?.st==='open'&&now-r.t>7*86400000)try{localStorage.setItem('ts-yer',JSON.stringify({...secilen,[a]:{...r,t:now}}))}catch{}
        }else if(w?.sec){const {keep,sec,...x}=w;watch[no]={...x,last:now,tries:0}}
      }
      // Silinmeyecek iş izlemede işaretli kalır; aynı adlı başka iş kapanınca da onun kaydına dokunulmaz.
      for(const o of Object.values(orders))if(o?.no&&kept(o))watch[String(o.no).trim()]={name:String(o.isy).trim(),keep:1};
      for(const w of Object.values(watch))if(kept({isy:w.name}))w.keep=1; // listeden çoktan düşmüş iş
      const safe=new Set(Object.values(watch).filter(w=>w.keep).map(w=>key(w.name)));
      for(const o of open){const c=candidate(o),no=String(o.no).trim();if(c?.org)busy.add(c.org);if(watch[no]?.keep)continue;if(c&&!queued.has(no))watch[no]={name:c.name,list:c.list,org:c.org,last:now,tries:watch[no]?.tries||0};else if(watch[no])watch[no].last=now;}
      // İzlemeden düşmüş ama kaydı listelerde duran kapanmış iş bir kez daha izlemeye alınır.
      const seen=GM_getValue(placesKey,{}),late=GM_getValue(lateKey,{});
      for(const no in late)if(now-late[no]>14*86400000)delete late[no];
      for(const no in closed){
        const c=closed[no],e=c?.name&&!watch[no]&&!late[no]&&seen?.t>c.t+3600000&&seen.items?.find(e=>key(e.list)!=='favorites'&&key(e.note)===key(c.name));
        if(!e||open.some(o=>String(o.no).trim()===no)||kept({isy:c.name,adr:e.title+' '+e.addr}))continue;
        late[no]=now;watch[no]={name:c.name,list:e.list,last:c.t,tries:0};
      }
      GM_setValue(lateKey,late);
      const rnd=randevulu();
      for(const no in watch){const w=watch[no];if(!w.keep&&rnd.has(sade(no))){w.last=now;w.tries=0;if(w.org)busy.add(w.org)}}
      // Listeden az önce düşen iş geri gelebilir: bekleme süresi dolana kadar aynı adlı eski iş onun kaydını sildirmez.
      const alive=Object.keys(watch).filter(n=>!watch[n].keep&&!isGone(watch[n],closed[n],now));
      for(const n of alive)names.add(key(watch[n].name));
      const gone=[];
      for(const no in watch){
        const w=watch[no];
        if(w.keep||w.last===now||queued.has(no))continue;
        if(now-w.last>7*86400000||w.tries>=2){delete watch[no];continue}
        if(!isGone(w,closed[no],now)||busy.has(w.org))continue;
        const twin=names.has(key(w.name)),e=twin||safe.has(key(w.name))?spot(no,w,open,watch,alive):null;
        if(!twin||e)gone.push([no,w,e]);
      }
      GM_setValue(watchKey,watch);
      if(!gone.length)return;
      report=[];const removed=new Set(),mark=e=>key(e.list+' '+e.title);
      try{
        for(const [no,w,e] of gone){
          if(!enabled())break;
          if(e&&removed.has(mark(e))){const cur=GM_getValue(watchKey,{});delete cur[no];GM_setValue(watchKey,cur);continue} // aynı yerdeki iki iş tek kayıttı
          if(!e&&safe.has(key(w.name))){const cur=GM_getValue(watchKey,{});delete cur[no];GM_setValue(watchKey,cur);report.push({ok:false,line:'⛔ '+w.name+' silinmedi · aynı adla saklanan kayıt var, elle sil'});continue}
          status='Kapanan iş siliniyor';show();
          const r=await send({q:'',org:'/maps/107759/arnavutkoy/?bookmarks=true&mode=bookmarks',mode:'remove',name:w.name,list:e?.list||RENAMED[w.list]||w.list,...(e?{title:e.title}:{}),automatic:true});
          if(e&&r.message.startsWith('✓'))removed.add(mark(e));
          const cur=GM_getValue(watchKey,{});
          if(r.message.startsWith('✓'))delete cur[no]; // başarılı silme bildirilmez
          else if(r.message==='Kayıt bulunamadı')delete cur[no];
          else{if(cur[no])cur[no].tries=(cur[no].tries||0)+1;report.push({ok:false,line:'⛔ '+w.name+' silinemedi · '+r.message});}
          GM_setValue(watchKey,cur);
        }
      }finally{
        status='';show();
        if(report.length){bark('⛔ Yandex · silinemeyen işler',report.map(r=>r.line).join('\n'),'https://yandex.com.tr/maps/?bookmarks=true','uyari');report=[];}
      }
    }
    // İş haritası: konumu bilinmeyen açık işleri sırayla Yandex'te arar. Her turda tek iş; yeni iş kaydı bekletilmez.
    const triedKey='tsY-map-tried-v4';
    let locateAfter=0,listsAfter=0;
    async function locate(){
      if(!online()||!frame()||Date.now()<locateAfter||document.querySelector('#ts-map .ya-resolve[data-busy]'))return;
      if(loadQueue().items.some(i=>i.due<=Date.now()))return;
      const now=Date.now(),saved=GM_getValue(mapKey,{}),tried=GM_getValue(triedKey,{});
      const open=Object.values(readOrders()).filter(o=>o?.st==='open'&&o.no),listed=listPoints(open),far=shared();
      const onList=o=>{const n=String(o.no).trim();return !!placed(o)||[listed[n],far[n]].some(x=>x&&!x.street)};
      // Harita açıkken yeri eksik iş varsa 10 dakikadan eski listeler tazelenir; telefondan eklenen yer de gelsin.
      if(now>=listsAfter&&document.querySelector('#ts-map')&&!(now-GM_getValue(placesKey,{})?.t<600000)&&open.some(o=>!onList(o))){
        listsAfter=now+600000;
        await send({lookup:true,mode:'lists',q:'',name:'Listeler',org:'/maps/107759/arnavutkoy/?bookmarks=true&mode=bookmarks'});
        return void document.dispatchEvent(new CustomEvent('ts-map-found',{detail:'*'}));
      }
      let no,p;
      for(const o of open){
        const x=plan(o),n=String(o.no).trim();
        if(!x?.eligible||onList(o))continue;
        if(saved[n]?.signature===x.signature&&now-saved[n].t<30*86400000)continue;
        if(tried[n]?.signature===x.signature&&now-tried[n].t<86400000)continue;
        no=n;p=x;break;
      }
      if(!p)return;
      const active=()=>enabled()&&online();
      const result=await findPoint(p,active);
      if(!active())return;
      if(mapPoint(result?.point)){
        const current=findOrder(no);
        if(current&&plan(current)?.signature===p.signature){
          remember(no,p.signature,{...result.point,street:!!result.streetOnly,title:result.title});
          document.dispatchEvent(new CustomEvent('ts-map-found',{detail:no}));
        }
      }else if(/sınırı|doğrulama/i.test(result?.message))locateAfter=Date.now()+3600000;
      else if(/bağlantı|Süre doldu|açılamadı|durdu|kontrol et/i.test(result?.message)){
        // Yanıt vermeyen tek iş sırayı tıkamasın: üçüncü denemede bir gün beklet.
        const n=tried[no]?.signature===p.signature?(tried[no].n||0)+1:1;
        tried[no]={signature:p.signature,t:n>=3?Date.now():0,n:n>=3?0:n};GM_setValue(triedKey,tried);
        locateAfter=Date.now()+120000;
      }else{
        for(const k in tried)if(tried[k].t&&Date.now()-tried[k].t>7*86400000)delete tried[k];
        tried[no]={signature:p.signature,t:Date.now()};GM_setValue(triedKey,tried);
      }
    }
    setInterval(()=>work(locate),10000);
    setTimeout(()=>work(sweep),20000);
    setInterval(()=>work(fixNotes),30000);
    // Seyrek işler, aynı saniyede başlayan sık işe (locate) denk gelirse atlanmasın: iş bitince üç saniye arayla yeniden dener.
    const soon=(task,n=0)=>busy&&n<12?void setTimeout(()=>soon(task,n+1),3000):work(task);
    setInterval(()=>soon(sweep),90000);
    setInterval(()=>soon(repair),120000);
    setInterval(()=>soon(correct),45000);
    // Telefondan istenen derin arama öteki işlerin önüne geçer.
    let araSon='';
    setInterval(()=>{const q=araBekler();if(!q||q.id===araSon||!enabled())return;araSon=q.id;localStorage.setItem(cevapKey,JSON.stringify({id:q.id,t:Date.now(),d:'calisiyor',a:busy?'Sırada, süren kayıt bitiyor':'Yandex açılıyor'}));araBasla(q.id)},1500);
    const araBasla=(id,n=0)=>{if(araBekler()?.id!==id)return;if(busy&&n<60)return void setTimeout(()=>araBasla(id,n+1),1000);work(derin)};
    return show;
  }
  // Harita için aynı adres kuralları. Sıraya, Favoriler'e ve bildirimlere dokunmaz.
  const mapKey='tsY-map-v1',placesKey='tsY-places-v1';
  // İstanbul ve komşu ilçeler. Bunun dışında kalan nokta yanlış sonuçtur.
  const mapPoint=p=>p && p.a>40.7 && p.a<41.75 && p.o>27.4 && p.o<29.95;
  function plan(o){
    const known=learned(o), updated=noteAdr(o.adr,o.ac), ilce=notIlce(o);
    // ham: kaydın imzası; notun yalın hali aranır ama eski kayıtlar geçerli kalsın.
    const ham=String(known?.q||updated||o.adr||'').trim(),full=String(!known&&notAdr(o)||ham).trim();
    const road=roadParts(full),q=road?.q||road?.road||'';
    // Adreste telefon varsa yalnız yol ve kapı numarası kullanılır; gerisi ne aranır ne saklanır.
    const raw=contact(ham)?q:ham;
    if (!raw) return;
    const name=String(o.isy||'').trim();
    const yer=known?homeOf('',known.q):ilce?homeOf(ilce):null,dist=yer?.dist||(known||!ilce?'arnavutkoy':norm(ilce));
    const eligible=!!q && !contact(q) && (known||dist==='arnavutkoy'&&!!yer||OTHER_D.includes(dist)||!ilce&&norm(raw).includes('arnavutkoy')) &&
      branchOf(o)===null;
    const mh=parts(full).mh, alt=roadParts(full,1)?.road||'';
    // Başka ilçede ilçe adı öne yazılır; kapı numarasından sonra bir şey gelmez.
    const place=dist==='arnavutkoy'?'':yer?.place||String(ilce||'').trim();
    return {q,dist,search:(place?place+' ':'')+q,alt:alt&&!contact(alt)?alt:'',far:place,place:place||'Arnavutköy',learned:known?.q,avm:known?'':avmAdi(full),eligible:!!eligible,streetOnly:!road?.door,area:/mahkoy$/.test(mh)?'':mh,
      name:!contact(name)&&name.length<=120?name:'',signature:norm(raw+' '+(ilce||''))};
  }
  // Yandex, girişi açık hesabın listelerini koordinatlarıyla bu tarayıcıda saklar (en çok 50 yer). Harita iğneleri önce buradan gelir:
  // sayfa kazınmaz, ek istek gitmez. Notsuz Favoriler kişisel yerdir, alınmaz.
  const rawLists=()=>{try{return localStorage.getItem('maps_bookmarks_root_folder')||''}catch{return ''}};
  function harvest(){
    let d;try{d=JSON.parse(rawLists()||'null')}catch{}
    const folders=d?.rootFolder?.children;
    if(!Array.isArray(folders)||!folders.length)return false;
    const items=[];
    for(const f of folders)for(const b of f.children||[]){
      const note=String(b?.comment||'').trim();
      if(!b?.uri||!note&&!own.some(l=>key(l)===key(f.title)))continue;
      const c=d.cachedCoordinates?.[b.uri]||/[?&]ll=([\d.]+)(?:,|%2C)([\d.]+)/i.exec(b.uri)?.slice(1)||[];
      const p={a:+c[1],o:+c[0]};
      if(mapPoint(p))items.push({list:String(f.title||''),title:String(b.title||''),addr:String(b.description||''),note,org:b.uri.includes('://org'),p});
    }
    // Listenin simgesi ve rengi ("trash:#69bfaa"): iş haritasındaki iğneler Yandex'tekiyle aynı görünür.
    const icons=Object.fromEntries(folders.filter(f=>/^[\w-]+:#[0-9a-f]{6}$/i.test(f.icon)).map(f=>[key(f.title),f.icon]));
    const old=GM_getValue(placesKey,null),same=old&&JSON.stringify([old.items,old.icons])===JSON.stringify([items,icons]);
    if(!same||!(Date.now()-old.t<60000))GM_setValue(placesKey,{t:Date.now(),items,icons});
    return true;
  }
  // Yer denetimi: iş, adresindeki mahallenin ortasından 8 km'den uzağa düşüyorsa o yer başka şubenindir ve kullanılmaz (Çatalca'daki Şok, 26.12.2026).
  // Öğrenilen yer ve banka şubesi denetlenmez; açıklamada güncel adres varsa onun mahallesine bakılır. Mahalle ortaları 01 AREAS ile aynıdır.
  const MAHALLE='adnanmenderes 2133 7039,anadolu 1852 7495,merkez 1825 7427,ataturk 1887 7585,baklali 2589 6526,balaban 3098 6138,bogazkoyistiklal 1817 7738,bolluca 1987 7666,boyalik 2635 6293,cilingir 1877 6781,deliklikaya 1115 6545,dursunkoy 2041 6362,durusu 3008 6775,fatih 2189 7028,hacimasli 1555 7123,hadimkoy 1586 6213,haracci 1764 7024,hastane 1538 6195,hicret 1977 7551,imrahor 2156 7463,islambey 1883 7418,karaburun 3459 6820,karlibayir 1818 7150,maresalfevzicakmak 2033 7211,mavigol 2042 7644,mehmetakifersoy 2082 7088,mustafakemalpasa 1868 7359,nenehatun 2018 7290,omerli 1161 6380,sazlibosna 1557 6737,tayakadin 2695 6896,tasoluk 1961 7168,terkos 3036 6761,yassioren 2349 5956,yavuzselim 2063 7307,yenikoy 3178 7231,yesilbayir 1302 6086,yunusemre 1852 7605';
  const ORTA=Object.fromEntries(MAHALLE.split(',').map(x=>{const [n,a,o]=x.split(' ');return [n,{a:+('41.'+a),o:+('28.'+o)}]}));
  function mahOrta(raw){
    const w=canon(raw).trim().split(' '),e=w.indexOf('mah');
    for(let n=Math.min(3,e);n>0;n--){const k=w.slice(e-n,e).join(''),h=ORTA[k]?k:k.length>5&&Object.keys(ORTA).find(x=>x.endsWith(k));if(h)return ORTA[h]}
  }
  function uzakta(o,p){
    if(!p||!o||placed(o)||learned(o)||branchOf(o)!==null)return false;
    // Notu başka ilçe gösteren işte, işin kayıtlı ilçesinde aranıp bulunmuş eski yer geçersizdir.
    const ilce=notIlce(o);
    if(ilce!==o.ilce){const r=GM_getValue(mapKey,{})[o.no];return !!r&&r.signature!==plan(o)?.signature&&mapPoint(r.point)&&araUzak(r.point,p)<50}
    if(norm(ilce)!=='arnavutkoy')return false;
    const m=mahOrta(notAdr(o)||o.adr);
    return m?araUzak(m,p)>8000:!(p.a>41.05&&p.a<41.42&&p.o>28.5&&p.o<28.92);
  }
  // Şubesi çok olan işyerleri: adı tutan ama adresi tutmayan kayıt başka şubenindir.
  const ZINCIR=/^(?:sok|bim|a ?101|migros|carrefour(?:sa)?|hakmar|file|tarim kredi|gratis|watsons|rossmann|lc waikiki|defacto|koton|dominos|burger king|mcdonalds|opet|shell|petrol ofisi)\b/;
  // Açık işlerin listelerimizdeki yeri. Not işyeri adını taşır; aynı adda birkaç yer varsa adresi tutan seçilir.
  function listPoints(orders){
    const items=GM_getValue(placesKey,{})?.items||[],out={},used=new Map(),eski=Object.entries(GM_getValue('tsY-watch',{}));
    if(!items.length)return out;
    const doubt=e=>key(e.note).endsWith('adressupheli');
    const place=e=>!e.addr||norm(e.addr).includes(norm(e.title))?e.addr:e.title+' '+e.addr;
    const rows=orders.map(o=>{
      const raw=String(learned(o)?.q||notAdr(o)||o.adr||''),br=branchOf(o),name=key(o.isy);
      // Bankadan alınacak cihazda yalnız o bankanın kartı işe yarar.
      const mine=name?items.filter(e=>[name,name+'adressupheli'].includes(key(e.note))&&(br===null||e.org&&key(e.title).includes(key(o.mus).slice(0,4)))):[];
      return {o,no:String(o.no).trim(),raw,adr:norm(raw+' '+(o.ilce||'')),dist:homeOf(notIlce(o))?.dist||'arnavutkoy',br,name,mine};
    });
    // 3 aynı kapı, 2 aynı yol, 1 adresi yazmayan işyeri kartı, 0 başka adres.
    const grade=(r,e)=>{const p=place(e);return !p?1:!inDist(p,r.dist)?0:(n=>n&&n+1)(nearScore(r.raw,p).n)};
    const take=(r,e,g)=>{out[r.no]={...e.p,list:e.list,street:doubt(e)&&g<3,title:e.org?'':e.title};used.set(e,r.adr)};
    for(const r of rows){
      const best=r.mine.map(e=>({e,g:grade(r,e)})).sort((x,y)=>y.g-x.g)[0];
      if(best?.g>1)take(r,best.e,best.g);
    }
    // Adresi tutmayan tek yer, o adla açık tek adres kaldıysa onundur (elle konan yer).
    for(const r of rows){
      // Zincirde ya da aynı adla kapanmış, saklanan başka iş varken bu tahmin yapılmaz; iş adresiyle aranır.
      if(out[r.no]||r.br===null&&(ZINCIR.test(norm(r.o.isy))||eski.some(([no,w])=>key(w?.name)===r.name&&!rows.some(x=>x.no===no))))continue;
      const left=r.mine.filter(e=>(!used.has(e)||used.get(e)===r.adr)&&!uzakta(r.o,e.p));
      const rivals=new Set(rows.filter(x=>x.name===r.name&&!out[x.no]).map(x=>x.adr));
      if(left.length&&rivals.size===1&&new Set(left.map(e=>e.p.a+','+e.p.o)).size===1)take(r,left[0],grade(r,left[0]));
    }
    // Aynı binada kayıtlı başka bir yer de konumu verir.
    for(const r of rows){
      if(out[r.no]||r.br!==null)continue;
      const e=items.find(e=>grade(r,e)===3&&nearScore(r.raw,place(e)).same);
      if(e)take(r,e,3);
    }
    return out;
  }
  // Cihazlar arası yer: Yandex listeleri yalnız Yandex'in açıldığı cihazda okunur. Açık işin yeri 'ts-yer' kaydıyla (05 şifreli eşitler) diğer cihazlara geçer.
  // {iş no: {t: okunduğu an, a, o: konum, s: 1 yalnız sokak, f: 1 listede yok, aramayla bulundu, i: listenin simgesi}}. Ad ve adres yazılmaz.
  const shareKey='ts-yer';
  function sharedRaw(){try{return JSON.parse(localStorage.getItem(shareKey)||'{}')||{}}catch{return {}}}
  function shared(){
    const O={},out={};try{for(const o of Object.values(JSON.parse(localStorage.getItem('isemri_v1')||'{}')))if(o?.no)O[String(o.no).trim()]=o}catch{}
    for(const [no,r] of Object.entries(sharedRaw()))if(r&&mapPoint(r)&&!uzakta(O[no],r))out[no]={a:+r.a,o:+r.o,street:!!r.s,list:r.f?'':'Yandex',title:'',icon:/^[\w-]+:#[0-9a-f]{6}$/i.test(r.i)?r.i:''};
    return out;
  }
  function shareSpots(orders){
    const src=GM_getValue(placesKey,null),listed=listPoints(orders),saved=GM_getValue(mapKey,{}),old=sharedRaw(),next={...old},now=Date.now(),week=7*86400000;
    let n=0;
    for(const o of orders){
      const no=String(o.no).trim(),was=old[no],own=placed(o)?.point,mine=own||listed[no],rec=saved[o.no];
      const hit=(!mine||mine.street)&&rec&&mapPoint(rec.point)&&now-rec.t<30*86400000&&plan(o)?.signature===rec.signature?rec.point:null;
      const p=mine&&!mine.street?mine:hit&&!hit.street?hit:mine||hit;
      if(!mapPoint(p))continue;
      const r={t:p===mine&&!own?src.t:now,a:+p.a.toFixed(6),o:+p.o.toFixed(6)},icon=p===mine&&src?.icons?.[key(p.list)];
      if(p.street)r.s=1;if(p!==mine)r.f=1;if(icon)r.i=icon;
      if(was&&mapPoint(was)&&uzakta(o,was))r.t=Math.max(r.t,(was.t||0)+1);
      else if(was&&mapPoint(was)){
        // Listeyi daha yeni okuyan cihazın yeri geçerlidir. Aramayla bulunan yer listedekini ezmez, yalnız sokak tahmininin yerine geçer.
        const same=['a','o','s','f','i'].every(k=>was[k]===r[k]);
        if(same?r.t-was.t<week:r.f?!was.s||!!r.s:r.t<=was.t&&!was.f)continue;
        r.t=Math.max(r.t,was.t+1);
      }
      next[no]=r;n++;
    }
    if(n)try{localStorage.setItem(shareKey,JSON.stringify(next))}catch{return false}
    return n>0;
  }
  function remember(no,signature,point){
    if(!no||!signature||!mapPoint(point))return;
    const saved=GM_getValue(mapKey,{}),t=Date.now();
    for(const k in saved)if(t-saved[k].t>30*86400000)delete saved[k];
    saved[no]={signature,t,point};GM_setValue(mapKey,saved);
  }
  // Önce adresle ara; kapı numarası bulunmazsa işyeri adını dene. Yalnız sokak bulunduysa onu tahmini konum olarak döndür.
  async function findPoint(p,active){
    const lookup=(mode,q,extra={})=>new Promise(resolve=>sendJob({lookup:true,mode,q,addr:p.q,area:p.area,dist:p.dist,streetOnly:p.streetOnly,name:p.name||p.q,...extra},
      (message,data)=>resolve({message,...data}),active));
    let result,road;
    const avm=p.avm&&await avmBul(p,q=>lookup('aday',q));
    if(!active())return {};
    if(avm?.k>1)return {message:'Konum bulundu',point:avm.point,title:avm.title,path:avm.path,streetOnly:false};
    for(const mode of (p.name&&!p.streetOnly?['addr','org']:['addr'])){
      result=await lookup(mode,mode==='org'?p.name+' '+p.place:p.search);
      if(!active())break;
      if(result.path && !result.point)
        result=await lookup('point',p.q,{org:result.path,title:result.title,streetOnly:result.streetOnly});
      if(result.point&&result.streetOnly){road=result;continue}
      if(result.point || !/^(İşyeri (eşleşmedi|bulunamadı)|Adres (şüpheli|bulunamadı)|Koordinat yok)$/.test(result.message))break;
    }
    // Sokağı Yandex tanımıyorsa adreste ondan önce yazan cadde yaklaşık konumu verir.
    if(!road&&!result?.point&&p.alt&&active()&&/^(İşyeri|Adres|Koordinat)/.test(result?.message)){
      const r=await lookup('addr',(p.far?p.far+' ':'')+p.alt,{addr:p.alt,streetOnly:true});
      if(r.point)road={...r,streetOnly:true};
    }
    return result?.point?result:road||result;
  }
  // Derin arama (telefondaki "Doğru yerini bul"): işyeri adı ve adres, birkaç ayrı yazımla aranır, bütün sonuçlar birlikte değerlendirilir.
  // Kesin sayılan: aynı kapı ya da aynı sokakta aynı adlı işyeri. Kalanı kullanıcının seçeceği adaydır; tahmin kesin diye yazılmaz.
  const EK=new Set('ltd sti san tic ve as a s limited sirketi sirket sanayi ticaret paz pazarlama ith ihr ithalat ihracat'.split(' '));
  function araSorgu(o,p){
    const full=String(p.learned||notAdr(o)||o.adr||''),road=roadParts(full),yer=p.place,ad=p.name;
    const mh=(full.match(/([\p{L}\d.]+(?:\s+[\p{L}\d.]+){0,2})\s+(?:Mahalles[iİ]|Mahalle|Mah|Mh)(?![\p{L}])/iu)||[])[1]||'',kisa=ad.split(/\s+/).filter((w,i)=>!i||!EK.has(norm(w))).slice(0,4).join(' ');
    // Yanlış yazılan adres için başka yazımlar: mahallesiz, "cadde/sokak" sözcüğü olmadan, 40. harfte bölünen kelime birleşik, bina adından sonraki numara.
    const bol=full[40]===' '&&/\p{L}/u.test(full[39])&&/\p{L}/u.test(full[41]||'')?roadParts(full.slice(0,40)+full.slice(41)):null,bina=road&&!road.door&&/(?:^|[\s.,:])no\s*[.:]*\s*(\d{1,4})(?!\d)/iu.exec(full)?.[1];
    return [...new Set([ad&&ad+' '+yer,road?.q&&(mh?mh+' Mah. ':'')+road.q+' '+yer,road?.door&&road.name+' '+road.door+' '+yer,bol?.q&&bol.street===road?.street&&bol.road!==road?.road&&bol.q+' '+yer,bina&&road.road+' No:'+bina+' '+yer,kisa&&road&&kisa+' '+road.road+' '+yer,kisa&&kisa!==ad&&kisa+' '+yer,kisa&&mh&&kisa+' '+mh+' '+yer,road?.road&&road.road+' '+yer,p.alt&&p.alt+' '+yer]
      .filter(q=>q&&!contact(q)).map(q=>q.replace(/\s+/g,' ').trim().slice(0,140)))].slice(0,8);
  }
  // Bir sonucun işe uyumu. k: 2 kesin, 1 aday, 0 ilgisiz; n: kullanıcıya gösterilecek fark.
  function araPuan(p,c){
    const adr=c.biz||norm(c.addr).includes(norm(c.title))?c.addr:c.title+' '+c.addr,hedef=p.q||'',s=addrScore(hedef&&p.area?p.area+' Mah. '+hedef:hedef,adr),y=nearScore(hedef,adr),ad=!!(c.biz&&p.name&&nameOk(p.name,c.title));
    const ic=inDist(c.title+' '+c.addr,p.dist),yakin=!c.addr&&p.dist==='arnavutkoy'&&c.point.a>41.1&&c.point.a<41.34&&c.point.o>28.55&&c.point.o<28.86,sokak=!!hedef&&y.n>0&&y.same,kapi=sokak&&y.n===2;
    if(!ic&&!yakin||!ad&&!sokak)return {k:0,p:0};
    const mah=!p.area||!parts(adr).mh||s.mhOk;
    // eksik: adreste yol hiç yazmıyor, aynı mahallede aynı adlı işyeri var.
    return {eksik:ad&&ic&&!hedef&&!!p.area&&parts(adr).mh===p.area&&!ZINCIR.test(norm(p.name)),k:ic&&mah&&(kapi||ad&&sokak&&s.noDoor)?2:1,p:(ad?6:0)+(sokak?3:0)+(kapi?4:0)+(mah?1:0)+(ic?1:0)-Math.min(y.gap||0,200)/100,
      n:[ad&&!sokak&&hedef?'adı aynı, sokağı farklı':'',!ad&&sokak&&!kapi?'aynı sokak, kapı numarası farklı ya da yok':'',ad&&sokak&&!kapi&&!s.noDoor?'adı ve sokağı aynı, kapı numarası farklı':'',mah?'':'mahallesi farklı',ic?'':'ilçesi yazmıyor'].filter(Boolean).join(', ')};
  }
  // AVM adıyla arama (kullanıcı isteği, 2026-12-28). Bulunan AVM'nin adresi iş emrindekiyle karşılaştırılır:
  // k 3 aynı kapı; 2 ad ve ilçeyle birlikte yolu ya da mahallesi de aynı, iş emrindeki adres eksik veya yanlış; 1 yalnız ilçesi aynı, kesin sayılmaz.
  // İşyerinin kendi kartı AVM'nin içindeyse o, yoksa AVM'nin kartı döner.
  async function avmBul(p,ara){
    if(!p.avm)return null;
    const hedef=(p.area?p.area+' Mah. ':'')+(p.q||''),h=parts(hedef);
    const kart=(r,f)=>(r.list||[]).filter(c=>c.biz&&mapPoint(c.point)&&cardPath.test(c.path||'')&&f(c));
    const not=c=>{
      if(!inDist(c.title+' '+c.addr,p.dist))return 0;
      const y=nearScore(hedef,c.addr),m=parts(c.addr).mh;
      if(y.same&&y.n===2)return 3;
      return y.same||h.mh&&m===h.mh||!h.mh&&!h.street?2:1;
    };
    const r=await ara(p.avm+' AVM '+p.place);
    const A=kart(r,c=>avmAyni(p.avm,c.title)).map(c=>({...c,k:not(c)})).filter(c=>c.k).sort((x,y)=>y.k-x.k),a=A[0];
    if(!a||A.some(c=>c.k===a.k&&araUzak(c.point,a.point)>250))return {k:0,sorun:r.message};
    // Yolu hiç yazmayan ya da aynı kapıyı veren adreste düzeltilecek bir şey yoktur.
    const fark=a.k===2&&!!h.street;
    if(a.k>1&&p.name){
      const b=kart(await ara(p.name+' '+p.avm+' AVM'),c=>nameOk(p.name,c.title)&&!avmAyni(p.avm,c.title)&&araUzak(c.point,a.point)<250)[0];
      if(b)return {...b,k:a.k,fark,adr:a.addr};
    }
    return {...a,fark,adr:a.addr};
  }
  const araUzak=(x,y)=>Math.hypot((x.a-y.a)*111000,(x.o-y.o)*84000);
  async function derinAra(o,p,active,adim,sinir=8){
    const Q=araSorgu(o,p).slice(0,sinir),L=[];let sorun='';
    if(p.avm){
      const a=await avmBul(p,q=>new Promise(ok=>sendJob({lookup:true,mode:'aday',q,name:p.name||q,dist:p.dist},(message,data)=>ok({message,...data}),active)));
      if(a?.k>1)return {tek:{...a,k:2,n:a.fark?'AVM adıyla bulundu, iş emrindeki adres farklı':''},L:[],sorun:''};
      if(a?.k)L.push({...a,p:5,n:'aynı adlı AVM, adresi farklı'});
    }
    for(const [i,q] of Q.entries()){
      if(!active())break;
      adim(i+1,Q.length);
      const r=await new Promise(ok=>sendJob({lookup:true,mode:'aday',q,name:p.name||q,dist:p.dist},(message,data)=>ok({message,...data}),active));
      if(/doğrulama istiyor|arama sınırı|açılamadı/.test(r.message)){sorun=r.message;break}
      if(/Süre doldu|bağlantı/.test(r.message)&&(sorun=r.message)&&i)break;
      for(const c of r.list||[]){
        if(!mapPoint(c.point))continue;
        const z=araPuan(p,c),e=z.k&&L.find(x=>araUzak(x.point,c.point)<15&&(x.biz===c.biz?key(x.title)===key(c.title):true));
        if(!z.k)continue;
        if(!e)L.push({...c,...z});else if(z.p>e.p)Object.assign(e,c,z);
      }
      const kesin=L.filter(c=>c.k===2);
      if(kesin.length&&(i||kesin.some(c=>c.biz)))break;
      if(i<Q.length-1)await pause(1100);
    }
    L.sort((x,y)=>y.k-x.k||y.p-x.p);
    const K=L.filter(c=>c.k===2),E=K.length?K:L.filter(c=>c.eksik),tek=E.length&&E.every(c=>araUzak(c.point,E[0].point)<150)?E[0]:null;
    return {tek,L:L.slice(0,5),sorun};
  }
  // Panelin haritasındaki arama (kullanıcı isteği, 2026-12-27): yazılan adres ya da işyeri aranır, hiçbir işe ve listeye yazılmaz.
  // k: 2 aynı sokakta aynı kapı (adres yoksa adı tutan ya da tek çıkan sonuç), 1 kullanıcının seçeceği aday.
  // p: "Doğru adresi yaz" ile bir iş için aranıyorsa o işin planı; ilçesi eklenir (yazılan adreste ilçe varsa o), başka ilçedeki aynı kapı kesin sayılmaz.
  async function adresAra(metin,active,adim,p){
    const s=String(metin||'').replace(/[^\p{L}\d\s.,:\/&'’()+-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,100),yol=roadParts(s),L=[];
    if(s.length<2||contact(s))return {L,sorun:'Aranacak adres yazmıyor.'};
    // Yazılan adresin kendi ilçesi işin ilçesinden önce gelir.
    const sonda=s.match(/\p{L}+(?=[\s.]*$)/u)?.[0]||'',ilce=p&&homeOf(tsAdrSon(s,1).i||(ilceAdi(sonda)||norm(sonda)==='arnavutkoy'?sonda:''));if(ilce)p={...p,...ilce};
    const yer=p?.place?' '+p.place:'',sonu=yer&&!(' '+norm(s)+' ').includes(' '+norm(p.place)+' ')?yer:'';
    const Q=[...new Set([yol?.q&&yol.q+yer,s+sonu,p&&yol?.door&&yol.name+' '+yol.door+yer].filter(Boolean))];let sorun='';
    for(const [i,q] of Q.entries()){
      if(!active())break;
      adim(i+1,Q.length);
      const r=await new Promise(ok=>sendJob({lookup:true,mode:'aday',q,name:q,dist:''},(message,data)=>ok({message,...data}),active)),R=(r.list||[]).filter(c=>mapPoint(c.point));
      if(!r.list&&/doğrulama istiyor|arama sınırı|açılamadı|Süre doldu|bağlantı/.test(r.message)){sorun=r.message;break}
      for(const c of R){
        const adr=c.biz||norm(c.addr).includes(norm(c.title))?c.addr:c.title+' '+c.addr,y=yol?.q?nearScore(s,adr):null,ic=!p||inDist(c.title+' '+c.addr,p.dist),tam=ic&&(y?y.n===2&&y.same:p?false:R.length===1||nameOk(s,c.title));
        const z={k:tam?2:1,p:(tam?4:0)+(ic?0:-3)+(y?y.n+(parts(adr).door===yol.door?2:0)-(c.biz?1:0):0),n:!ic?'ilçesi farklı ya da yazmıyor':y&&!tam?y.same?'aynı sokak, kapı numarası farklı ya da yok':'adresi tutmuyor':''};
        const e=L.find(x=>araUzak(x.point,c.point)<15&&key(x.title)===key(c.title));
        if(!e)L.push({...c,...z});else if(z.p>e.p)Object.assign(e,c,z);
      }
      if(L.some(c=>c.k===2))break;
      if(i<Q.length-1)await pause(1100);
    }
    return {L:L.sort((x,y)=>y.p-x.p).slice(0,6),sorun};
  }
  // Bulunan yeri işe yazar. Adresi belliyse aynı işyerinin sonraki işi için de öğrenilir ve Yandex'teki "adres şüpheli" kaydı düzelir (correct).
  function yerYaz(o,p,c){
    const point={a:+c.point.a,o:+c.point.o},adr=c.biz||norm(c.addr).includes(norm(c.title))?c.addr:c.title+', '+c.addr;
    if(p.name&&c.addr&&norm(o.adr)&&(p.dist==='arnavutkoy'||homeOf('',adr)))
      GM_setValue(ogrenKey,[{isy:p.name,adr:norm(o.adr),q:adr,point,t:Date.now(),...(cardPath.test(c.path)?{org:c.path,title:c.title}:{})},...ogrenilen().filter(e=>norm(e.isy)!==norm(p.name)||e.adr!==norm(o.adr))].slice(0,200));
    remember(o.no,plan(o)?.signature||p.signature,{...point,title:c.title});
  }
  const araKey='ts-yer-ara',cevapKey='ts-yer-cevap',adayKey='tsY-aday-v1';
  const oku=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
  // İstek Mac uygulamasından gelir: {id, t, no, sec?}, {id, t, no, adres} ya da {id, t, adres}. sec: önceki aramanın adaylarından kullanıcının seçtiği; no ile adres: o işin kullanıcının yazdığı doğru adresi. Cevap: {id, d: calisiyor|bitti, k: tamam|aday|yok|hata, m, l, yer}.
  const araBekler=()=>{const q=oku(araKey);return q?.id&&Math.abs(Date.now()-q.t)<240000&&!(oku(cevapKey)?.id===q.id&&oku(cevapKey).d==='bitti')?q:null};
  // "Yandex'te kalsın" (kullanıcı isteği, 2027-01-01: "bazı işleri yapıyorum ama silmemem gerekiyor"): haritada seçilen iş kapansa da Yandex'ten silinmez (sweep).
  // Seçim 'ts-yer' içinde {"k<iş no>": {t, k: 1 kalsın|0 silinsin, ad}} olarak durur, 05 onu cihazlar arasında eşitler. Konumu olmadığı için yer okuyanlar atlar. 01 haritası aynı kaydı yazar.
  function kalsinYaz(no,k,ad){const y=sharedRaw();y['k'+no]={t:Date.now(),k:k?1:0,ad:String(ad||y['k'+no]?.ad||'').trim()};localStorage.setItem(shareKey,JSON.stringify(y))}
  async function derin(){
    const q=araBekler();if(!q)return;
    const cevap=x=>{if(oku(araKey)?.id===q.id)localStorage.setItem(cevapKey,JSON.stringify({id:q.id,t:Date.now(),...x}))},bitti=(k,m,x)=>cevap({d:'bitti',k,m,...x});
    try{
      // iPhone panelindeki yer imi: sec 8 kalsın, 9 silinsin. Arama yapılmaz.
      if(/^[89]$/.test(q.sec)&&/^\d{3,20}$/.test(q.no)){
        const n=q.no.replace(/^0+/,'');kalsinYaz(n,q.sec==='8',Object.values(oku('isemri_v1')||{}).find(o=>String(o?.no||'').trim().replace(/^0+/,'')===n)?.isy);return bitti('tamam','');
      }
      if(q.adres!==undefined&&!q.no){
        const {L,sorun}=await adresAra(q.adres,()=>oku(araKey)?.id===q.id&&navigator.onLine!==false,(i,n)=>cevap({d:'calisiyor',a:"Yandex'te aranıyor"+(i>1?`, ${i}/${n}`:'')}));
        if(oku(araKey)?.id!==q.id)return;
        return L.length?bitti(L[0].k===2?'tamam':'aday','',{l:L.map(c=>({ad:c.title,adr:c.addr,n:c.n,k:c.k,yer:[+c.point.a.toFixed(6),+c.point.o.toFixed(6)]}))}):bitti(sorun?'hata':'yok',sorun||'Yandex bunu bulamadı.');
      }
      const bare=n=>String(n).trim().replace(/^0+/,'');let all,o;
      // Liste her yenilendiğinde iş kaydı önce silinir, sonra dolar. O an gelen istek 15 saniye kadar bekler, iş "kapanmış" sanılmaz.
      for(let i=0;;i++){
        all=Object.values(oku('isemri_v1')||{}).filter(o=>o?.no&&o.st==='open');o=all.find(x=>bare(x.no)===bare(q.no));
        if(o||all.length||oku(araKey)?.id!==q.id)break;
        if(i>13)return bitti('hata',"Mac'teki iş listesi şu an boş. Liste dolunca yeniden dene.");
        await pause(1100);
      }
      if(!o)return bitti('hata','Bu iş açık listede yok, kapanmış olabilir.');
      const p=plan(o);if(!p||branchOf(o)!==null)return bitti('hata',p?'Bu cihaz bankadan alınacak, yeri şubedir.':'İşte aranacak adres yazmıyor.');
      const kesin=c=>{yerYaz(o,p,c);shareSpots(all);bitti('tamam',[c.title,c.addr].filter(Boolean).join(', '),{yer:[+c.point.a.toFixed(6),+c.point.o.toFixed(6)]})};
      const adaylar=GM_getValue(adayKey,{});
      if(q.sec!==undefined){const c=adaylar[bare(q.no)]?.l?.[+q.sec];return c?kesin(c):bitti('hata','Sonuçlar eskimiş. Yeniden ara.')}
      const suren=()=>oku(araKey)?.id===q.id&&navigator.onLine!==false,adim=(i,n)=>cevap({d:'calisiyor',a:`Yandex'te aranıyor, ${i}/${n}`});
      const elle=async()=>{const {L,sorun}=await adresAra(q.adres,suren,adim,p),K=L.filter(c=>c.k===2);return {L:L.slice(0,5),sorun,tek:K.length&&K.every(c=>araUzak(c.point,K[0].point)<150)?K[0]:null}};
      const {tek,L,sorun}=q.adres?await elle():await derinAra(o,p,suren,adim);
      if(oku(araKey)?.id!==q.id)return;
      if(tek)return kesin(tek);
      for(const k in adaylar)if(Date.now()-adaylar[k].t>86400000)delete adaylar[k];
      if(L.length){adaylar[bare(q.no)]={t:Date.now(),l:L};GM_setValue(adayKey,adaylar);return bitti('aday','Kesin eşleşen çıkmadı. Doğru olanı seç.',{l:L.map(c=>({ad:c.title,adr:c.addr,n:c.n,yer:[+c.point.a.toFixed(6),+c.point.o.toFixed(6)]}))})}
      bitti(sorun?'hata':'yok',sorun||'Yandex bu işyerini ve adresi tanımıyor.');
    }catch{bitti('hata','Arama yarıda kaldı. Yeniden dene.')}
  }
  function installMap(){
    const orders=()=>Object.values(JSON.parse(localStorage.getItem('isemri_v1')||'{}')).filter(o=>o?.no&&o.st!=='done');
    const enabled=()=>sessionStorage.getItem('tdk_tab_mode_557')!=='off';
    document.addEventListener('ts-map-query',()=>{
      if(!enabled())return;
      const hints={},saved=GM_getValue(mapKey,{}),all=orders(),listed=listPoints(all),far=shared(),icons=GM_getValue(placesKey,{})?.icons||{};
      for(const o of all){
        const p=plan(o),rec=saved[o.no],no=String(o.no).trim(),mine=[listed[no],far[no]].find(x=>x&&!x.street)||listed[no]||far[no];
        const found=p&&rec?.signature===p.signature && Date.now()-rec.t<30*86400000?rec.point:null;
        // Listemizdeki yer önce gelir (bu cihazda okunmadıysa diğer cihazdan gelen); sokak tahmini, kesin konum varken kullanılmaz.
        const point=placed(o)?.point||[mine,found].find(x=>x&&!x.street)||mine||found;
        hints[o.no]={q:p?.q||'',learned:p?.learned,eligible:!!p?.eligible,point,icon:icons[key(mine?.list)]||mine?.icon||icons[key(listFor(o))]};
      }
      document.dispatchEvent(new CustomEvent('ts-map-hints',{detail:JSON.stringify(hints)}));
    });
    // Yer kaydı yalnız listeler ya da işler değişince yazılır; diğer cihazdan yeni yer gelince açık harita tazelenir.
    let seen='',spots=null;
    const share=()=>{
      if(!enabled())return;
      try{
        const mark=[GM_getValue(placesKey,null)?.t,Object.values(GM_getValue(mapKey,{})).reduce((a,r)=>a+r.t,0),localStorage.getItem('isemri_v1')].join('|');
        if(mark!==seen){shareSpots(orders().filter(o=>o.st==='open'));seen=mark}
        const now=localStorage.getItem(shareKey);
        if(spots!==null&&now!==spots&&document.querySelector('#ts-map'))document.dispatchEvent(new CustomEvent('ts-map-found',{detail:'*'}));
        spots=now||'';
      }catch{}
    };
    if(window.top===window){setTimeout(share,3000);setInterval(share,20000)}
    let running=false,cancel=false;
    document.addEventListener('click',async e=>{
      const b=e.target.closest?.('#ts-map .ya-resolve');
      if(!b||!e.isTrusted||!enabled())return;
      if(running){cancel=true;return}
      const root=b.closest('#ts-map'), status=root.querySelector('.ya-status');
      const ids=[...root.querySelectorAll('.row[data-resolve]')].map(r=>r.dataset.no);
      if(!ids.length)return;
      running=true;cancel=false;b.dataset.busy='1';b.textContent='Durdur';
      const active=()=>root.isConnected&&!cancel&&enabled()&&navigator.onLine!==false &&
        root.querySelector('[data-filter="missing"]')?.getAttribute('aria-pressed')==='true';
      let n=0,found=0,issue='';
      try {
        for(const no of ids){
          if(!active())break;
          if(![...root.querySelectorAll('.row[data-resolve]')].some(r=>r.dataset.no===no))continue;
          const order=orders().find(o=>String(o.no)===no), p=order&&plan(order);
          if(!p?.eligible)continue;
          status.textContent='Yandex aranıyor · '+(++n)+'/'+ids.length;
          const result=await findPoint(p,active);
          if(!active())break;
          if(mapPoint(result?.point)){
            const current=orders().find(o=>String(o.no)===no);
            if(current&&plan(current)?.signature===p.signature){
              remember(no,p.signature,{...result.point,street:!!result.streetOnly,title:result.title});found++;
              document.dispatchEvent(new CustomEvent('ts-map-found',{detail:no}));
            }
          }else if(/bağlantı|Süre doldu|açılamadı|durdu|kontrol et/i.test(result?.message)){
            issue=result.message;break;
          }
          if(n<ids.length)await pause(1100);
        }
      }catch{issue='Yandex bağlantısını kontrol edin'}
      finally{
        running=false;delete b.dataset.busy;b.textContent='Yandex ile eşleştir';
        status.textContent=(issue||(!active()?'Arama durdu':'Arama bitti'))+' · '+found+' konum bulundu';
        b.hidden=!active()&&!cancel || !root.querySelector('.row[data-resolve]');
      }
    });
  }
  // iPhone bildirimi (01 `tsGit`): Apple sayfadan gelen isteği kabul etmez. Yalnız Apple'ın bildirim adresine ve yalnız bu biçimde gönderilir.
  function installPush(){
    if(typeof GM_xmlhttpRequest!=='function')return;
    document.addEventListener('ts-itme',e=>{
      let q,govde;try{q=JSON.parse(e.detail);govde=Uint8Array.from(atob(q.g),c=>c.charCodeAt(0))}catch{return}
      if(!/^https:\/\/web\.push\.apple\.com\/[\w-]+$/.test(q.u)||!/^vapid t=[\w.-]+, k=[\w-]+$/.test(q.y)||govde.length>4096)return;
      const son=k=>document.dispatchEvent(new CustomEvent('ts-itme-son',{detail:JSON.stringify({n:String(q.n),k})}));son('aldim');
      GM_xmlhttpRequest({method:'POST',url:q.u,anonymous:true,timeout:12000,headers:{TTL:'600',Urgency:'high',Topic:'git','Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',Authorization:q.y},data:new Blob([govde]),onload:r=>son(r.status),onerror:()=>son(0),ontimeout:()=>son(0),onabort:()=>son(0)});
    });
  }

  function install(){
    installMap();installPush();
    const show=setupAuto();
    let current,observer;
    const scan=()=>{
      const doc=document.querySelector('#tdk-box iframe')?.contentDocument;
      if(current===doc)return;
      observer?.disconnect();current=doc;
      if(!doc)return;
      const update=()=>{show();doc.querySelectorAll('#list .map-section').forEach(mount)};
      observer=new MutationObserver(update);observer.observe(doc,{childList:true,subtree:true});update();
    };
    setInterval(scan,1200);scan();
  }
  if(location.hostname==='teknodesk.teknosergroup.com'){install();return}
  // Açılan her Yandex sayfasında yalnız tarayıcı kaydı okunur; sayfaya dokunulmaz.
  harvest();globalThis.setInterval?.(harvest,15000);globalThis.addEventListener?.('pagehide',harvest);

  // Yalnızca bu betiğin açtığı sekme, tek kullanımlık işlem anahtarıyla çalışır.
  const id=location.hash.slice(1);
  if(!/^tsY[0-9a-f-]{36}$/.test(id))return;
  const job=GM_getValue(id);
  if(!job||job.until<Date.now()||!job.name)return;
  if(job.lookup ? !['org','addr','point','lists','aday'].includes(job.mode) || job.tx || job.automatic : !lists.includes(job.list))return;
  GM_setValue(id,{until:job.until});
  history.replaceState(history.state,'',location.pathname+location.search);
  const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector)).filter(e=>e.getClientRects().length&&!panel.contains(e));
  const label=e=>e.getAttribute('aria-label')||e.title||text(e);
  const controls='button,[role="button"],[role="checkbox"],label,[aria-label],[title]';
  const find=(name,root=document)=>all(controls,root).find(e=>key(label(e))===key(name));
  const exact=(name,root=document)=>all('span,div,a,button,label,li',root).find(e=>!e.children.length&&key(text(e))===key(name));
  const panel=document.createElement('aside');
  panel.style.cssText=style+'position:fixed;right:12px;bottom:32px;z-index:2147483647;max-width:min(350px,90vw);box-shadow:0 5px 20px #0004';
  const msg=document.createElement('div');panel.append(msg);
  let stopped=false,trusted=false,matchedPoint=null;
  function transaction(patch){
    if(!job.tx)return;
    const tx=GM_getValue(job.tx,{});
    if(tx.active!==id)throw Error('Aktarım değişti');
    GM_setValue(job.tx,{...tx,...patch});
  }
  // Haritanın merkezini (ll) konum sayma. Yalnız açılan kartın işaretini oku.
  const initialPath=location.pathname;
  function cardPoint(){
    const path=location.pathname;
    if(!cardPath.test(path))return;
    // Adres kartında koordinat görünür yazar. og:image bazı kartlarda işaretsiz geliyor.
    const badge=text(document.querySelector('.toponym-card-title-view__coords-badge')).match(/^(\d{2}\.\d+),\s*(\d{2}\.\d+)$/);
    if(badge){const p={a:+badge[1],o:+badge[2]};return mapPoint(p)?p:undefined}
    const canonical=document.querySelector('link[rel="canonical"]')?.href||document.querySelector('meta[property="og:url"]')?.content;
    if(canonical ? new URL(canonical,location.href).pathname.replace(/\/$/,'')!==path.replace(/\/$/,'') : path!==initialPath)return;
    const image=document.querySelector('meta[property="og:image"]')?.content;
    if(!image)return;
    const pt=new URL(image,location.href).searchParams.get('pt');
    if(!pt||pt.includes('~'))return;
    const [o,a]=pt.split(',').map(Number);
    if(mapPoint({a,o}))return {a,o};
  }
  // Yandex kartı ve koordinatı ilk HTML'de gönderir. Arka plan sekmesinde sayfa adresi değişmeyebilir; aramada onu bekleme.
  const lonLat=v=>{const [o,a]=String(v||'').split(',').map(Number),p={a,o};return mapPoint(p)?p:undefined};
  function shownPoint(){
    const m=text(document.querySelector('.toponym-card-title-view__coords-badge')).match(/^(\d{2}\.\d+),\s*(\d{2}\.\d+)$/);
    return m?lonLat(m[2]+','+m[1]):lonLat(document.querySelector('.business-card-view[data-coordinates]')?.getAttribute('data-coordinates'));
  }
  const shownCard=()=>document.querySelector('.toponym-card-title-view__coords-badge,.business-card-view[data-coordinates]');
  function finish(result,extra){
    if(stopped)return;
    if(job.tx&&result.startsWith('✓')){
      try{transaction(job.mode==='street'||job.streetOnly?{review:'Adres şüpheli · sokağa pin kondu'}:{confirmed:true})}catch{}
    }
    if(matchedPoint&&job.tx&&result.startsWith('✓'))extra={...extra,point:matchedPoint};
    stopped=true;GM_setValue(id,extra?{result,extra}:{result});setTimeout(()=>GM_deleteValue(id),60000);
    if(!job.lookup)setTimeout(harvest,2500);
    panel.replaceChildren(result);
    const close=document.createElement('button');close.textContent='Kapat';close.style.cssText=style+'margin-left:8px';
    close.onclick=()=>panel.remove();panel.append(close);
  }
  function check(){
    if(job.tx&&(navigator.onLine===false||GM_getValue(job.tx,{})?.active!==id))throw Error('Bağlantı bekleniyor');
    if(stopped||Date.now()>job.until||!GM_getValue(id)||(job.automatic&&!GM_getValue(autoKey,false)))throw Error('Aktarım durdu');
  }
  async function wait(fn,ms=10000){
    const end=Date.now()+ms;
    do{check();const el=fn();if(el)return el;await pause(250)}while(Date.now()<end);
    return null;
  }
  async function click(el){check();el.click();await pause(450)}
  // Yandex kart açıldıktan sonra yolun sonuna "/" ekleyebiliyor; bu, başka yere geçmek sayılmaz.
  const at=(p=location.pathname)=>String(p||'').replace(/\/+$/,'');
  const heading=()=>all('h1,[role="heading"][aria-level="1"],.card-title-view__title').find(e=>text(e));
  const street=s=>unvan(norm(s)).replace(/\b(sokagi|sokak|sk)\b/g,'sok').replace(/\b(caddesi|cadde|cd)\b/g,'cad').replace(/\b(?:bulvari|bulv|bul|blv)\b/g,'bulvari').replace(/\b(mahallesi|mh)\b/g,'mah');
  function matches(title,full){
    if(job.org)return location.pathname.split('/').includes(job.org.split('/').pop())&&
      key(title).includes(job.bank?key(job.bank):job.org.includes('denizbank')?'denizbank':'garanti');
    const t=street(title),q=street(job.q);
    const m=t.match(/^(.+? (?:sok|cad|bulvari|blv)) (?:no )?(\d+ ?[a-z]?)$/);
    if(!m||!inDist(full,job.dist))return false;
    const n=q.match(/(?:\bno ?|(?:sok|cad|bulvari|blv) )(\d+)(?: ?([a-z])\b)?\b/);
    const mh=q.match(/(\w+) mah\b/);
    return !/\d\s*\/\s*\d/.test(job.q)&&!!n&&key(m[2])===n[1]+(n[2]||'')&&(' '+q+' ').includes(' '+m[1]+' ')&&(!mh||street(full).includes(mh[1]+' mah'));
  }
  function checkbox(name){
    return all('[role="checkbox"],input[type="checkbox"],label').find(e=>
      key(e.getAttribute('aria-label')||text(e.labels?.[0])||text(e))===key(name));
  }
  function checked(el){
    if(!el)return null;
    const c=el.querySelector('input[type=checkbox]')||el;
    if(typeof c.checked==='boolean')return c.checked;
    return ({true:true,false:false})[c.getAttribute('aria-checked')]??null;
  }
  const listing=()=>all('h1,h2,h3,[role="heading"]').some(h=>key(text(h))===key(job.list));
  function rowFor(title){
    if(!listing())return;
    const hits=all('button,[role="button"],[class*="bookmark-snippet"],[class*="bookmark-list-item"]').filter(el=>{
      if(!Array.from(el.querySelectorAll('a,span,div')).some(x=>norm(text(x))===norm(title)))return false;
      return el.querySelector('textarea,[contenteditable="true"]')&&find('Daha fazla',el);
    }).filter(el=>el.querySelectorAll('textarea,[contenteditable="true"]').length===1);
    const rows=hits.filter(el=>!hits.some(other=>other!==el&&el.contains(other)));
    // Aynı yer listeye iki kez eklenmiş olabilir; satırlar birebir aynıysa ilkini al.
    if(!rows.length||rows.some(r=>text(r)!==text(rows[0])))return;
    const row=rows[0];
    if(!job.org&&!trusted&&/\bno ?\d/.test(norm(title))&&!matches(title,text(row)))return;
    return row;
  }
  // Notu yazılmış satırda Yandex metin kutusunu kaldırır, yerine notu gösterir.
  const rows=()=>all('.bookmark-snippet-view');
  const field=r=>r.querySelector('textarea,[contenteditable="true"]');
  // Satırda gizli bir "Kaydet" de durur; yalnız görünen yazıyı oku.
  const noteOf=r=>{const c=field(r)?null:r.querySelector('.bookmark-snippet-view__comment');return String(c?.innerText??text(c)).trim()};
  const titled=(r,title)=>Array.from(r.querySelectorAll('a,span,div')).some(x=>norm(text(x))===norm(title));
  const rowTitle=r=>text(r.querySelector('[class*="__title"]'))||text(r.querySelector('a,span'));
  // Satırda ad ile adres art arda durur. Ad ayıklanmazsa "Mah." yazmayan adres iki kez okunup tanınmaz.
  const rowAddr=(r,title)=>{
    const lines=String(r.innerText||'').split('\n').map(x=>x.trim()).map(x=>title&&x.startsWith(title)&&norm(x.slice(title.length)).includes(norm(title))?x.slice(title.length).trim():x)
      .filter(x=>x&&norm(x)!==norm(title));
    return lines.find(x=>norm(x).includes(norm(title)))||lines.join(' ');
  };
  // Adresi tam tutmayan kayıtta notun sonuna "adres şüpheli" eklenir.
  const noteIs=(note,name)=>[key(name),key(name+' adres şüpheli')].includes(key(note));
  const countNote=(title,name)=>!listing()?0:rows().filter(r=>!field(r)&&titled(r,title)&&(noteOf(r)===name||all('button,[role=button],span,div',r).some(el=>text(el)===name))).length;
  const isPublic=()=>all('button,[role=button]').some(el=>key(label(el))==='yayindankaldir');
  const signedOut=()=>all(controls).some(e=>/^(?:girisyap|oturumac)/.test(key(label(e))));
  // Açılır menü geç kapanırsa aynı adlı kutuya yeniden basmak kaydı kaldırır.
  const safeListLink=el=>el&&!el.closest('label,[role="checkbox"],input,[aria-checked]')&&!el.querySelector('input[type=checkbox],[role="checkbox"]')?el:null;
  async function openList(){
    if(listing())return;
    const direct=await wait(()=>!checkbox(job.list)&&safeListLink(find(job.list)),1500);
    if(direct)return click(direct);
    if(listing())return;
    const profile=find('Kullanıcı profili');
    if(profile)await click(profile);
    const saved=await wait(()=>find('Kaydedilenler ve ulaşım')||exact('Kaydedilenler ve ulaşım'),3000);
    if(saved)await click(saved);
    const list=await wait(()=>!checkbox(job.list)&&safeListLink(exact(job.list)),3500);
    if(list)await click(list);
  }
  // Liste başlığının altındaki "10 yer" sayısı; bulunamazsa null.
  function listCount(list){
    let p=all('h1,h2,h3,[role="heading"]').find(h=>key(text(h))===key(list));
    for(let i=0;p&&i<5;i++,p=p.parentElement){
      const n=all('span,div,p',p).filter(e=>!e.closest('.bookmark-snippet-view')).map(e=>/^(\d+)\s*yer(?![a-zçğıöşü])/.exec(text(e))).find(Boolean);
      if(n)return +n[1];
    }
    return null;
  }
  // Yandex uzun listeyi kaydırdıkça yükler. Bütün yerler gelince boş, gelmezse nedenini döndürür.
  async function loadAll(list=job.list){
    const count=listCount(list),end=Date.now()+20000;let same=0;
    if(count===0)return '';
    await wait(()=>rows().length,6000);
    while(Date.now()<end&&(count?rows().length<count:same<3)){
      const n=rows().length,last=rows().at(-1);
      if(same)rows()[0]?.scrollIntoView?.();
      last?.scrollIntoView?.();
      for(let p=last?.parentElement;p;p=p.parentElement)if(p.scrollHeight>p.clientHeight+5){p.scrollTop=p.scrollHeight;p.dispatchEvent(new Event('scroll'));}
      same=await wait(()=>rows().length!==n,1200)?0:same+1;
    }
    return !count||rows().length>=count?'':'Liste tam yüklenmedi · '+list+' · '+rows().length+'/'+count;
  }
  // Boş not alanına yazar. Sonuç boşsa not gerçekten satırda görünüyor demektir.
  async function writeNote(row,title,name){
    const edit=find('Yer ile ilgili yorum yaz',row)||exact('Yer ile ilgili yorum yaz',row);
    if(!edit)return 'not eklenmedi';
    await click(edit);
    const input=row.querySelector('textarea'),before=countNote(title,name),written=()=>countNote(title,name)>before;
    if(!input||!input.isConnected||!listing()||input.value.trim())return 'not alanını kontrol et';
    input.focus();input.select();
    // execCommand gerçek yazma gibi işler; olmazsa değer doğrudan atanır.
    if(!document.execCommand('insertText',false,name)||input.value!==name){
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(input,name);
      input.dispatchEvent(new Event('input',{bubbles:true}));
    }
    await pause(500);
    if(!listing()||input.value!==name||!row.isConnected)return 'notu elle kaydet';
    // İşyeri satırlarında Kaydet yapay tıklamayı yok sayıyor; Enter kaydediyor.
    for(let i=0;i<2;i++){
      input.focus();
      for(const type of ['keydown','keypress','keyup'])input.dispatchEvent(new KeyboardEvent(type,{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true,cancelable:true}));
      if(await wait(written,1500))return '';
      if(input.isConnected){const save=find('Kaydet',row);if(save)await click(save);}
      if(await wait(written,3000))return '';
      if(!input.isConnected||input.value!==name)break;
    }
    return 'not doğrulanamadı';
  }
  // Listede notsuz kalan yerlere, adresi (ya da şube kartı) tutan açık işin işyeri adını yazar. Dolu nota dokunmaz.
  async function notesRun(){
    msg.textContent='Notsuz yerler kontrol ediliyor · '+job.list;
    if(!await wait(()=>listing()||find('Kullanıcı profili'),15000))return finish('Yandex bağlantısı bekleniyor');
    await pause(1500);
    await openList();
    if(!await wait(listing,6000))return finish(signedOut()?'Yandex girişi gerekli':'Liste açılamadı');
    if(isPublic())return finish(job.list+' listesi herkese açık · not yazılmadı');
    const short=await loadAll();
    // Yeri → notu: aynı yerin notsuz ikinci kaydına da aynı ad yazılır.
    const named=new Map(),open=rows().filter(r=>job.jobs.some(j=>noteIs(noteOf(r),j.name)));
    for(const r of open)named.set(norm(rowTitle(r)),noteOf(r));
    let left=job.jobs.filter(j=>!open.some(r=>noteIs(noteOf(r),j.name)));
    const noted=[],unknown=[],failed=[],seen=new Set();
    for(;;){
      const row=rows().find(r=>field(r)&&!String(field(r).value||field(r).textContent||'').trim()&&!seen.has(r));
      if(!row)break;
      seen.add(row);
      const title=rowTitle(row);
      const addr=rowAddr(row,title);
      const org=new URL(row.querySelector('a[href*="/maps/org/"]')?.getAttribute('href')||'/',location.href).pathname.split('/');
      const place=org.length>3||norm(addr).includes(norm(title))?addr:title+' '+addr;
      const street=[],hits=left.filter(j=>{
        if(j.org)return org.includes(j.org.split('/').pop());
        let sc=addrScore(j.q,place);
        // Yandex mahalleyi yol adına katabiliyor: "Tayakadın Mah. Yassıören Cad." → "Tayakadın-Yassıören Cad."
        const a=parts(j.raw);
        if(!sc.stOk&&a.mh&&a.street)sc=addrScore(String(j.raw).replace(/\s*(?:mahalles[iİ]|mahalle|mah|mh)\b\.?\s*/iu,'-'),place);
        if(!inDist(title+' '+addr,j.dist))return false;
        if(org.length<=3&&sc.stOk&&sc.mhOk&&sc.noDoor)street.push(j);
        return sc.full||org.length>3&&nameOk(j.name,title)&&sc.stOk&&sc.mhOk&&sc.noDoor;
      });
      const sure=hits[0],j=sure||(street.length===1?street[0]:null);
      const name=j?j.name+(sure?'':' · adres şüpheli'):named.get(norm(title));
      if(!title||!name){if(job.list!=='Favoriler')unknown.push(title||'Adsız yer');continue;}
      const problem=await writeNote(row,title,name);
      if(problem){failed.push(title);continue;}
      noted.push(title+' → '+name);
      if(j){named.set(norm(title),name);left=left.filter(x=>key(x.name)!==key(j.name));}
    }
    finish(failed.length?'Not yazılamadı · '+failed.join(', '):short||'✓ Notlar tamam',{noted,unknown});
  }
  // Kapanan iş: notu işyeri adı olan kaydı listeden siler. Önce işin listesi, bulunamazsa diğer listeler.
  async function removeRun(){
    const order=[job.list,...lists.filter(l=>l!==job.list)];
    // title: aynı adlı başka iş varken yalnız o yerin kaydı.
    const rowsWith=()=>rows().filter(r=>noteIs(noteOf(r),job.name)&&(!job.title||norm(rowTitle(r))===norm(job.title)));
    let short='';
    for(const list of order){
      msg.textContent='Kapanan iş siliniyor · '+job.name+' · '+list;
      const open=await wait(()=>all('h1,h2,h3,[role="heading"]').some(h=>key(text(h))===key(list))||exact(list),8000);
      if(!open)continue;
      if(!all('h1,h2,h3,[role="heading"]').some(h=>key(text(h))===key(list))){
        await click(exact(list));
        if(!await wait(()=>all('h1,h2,h3,[role="heading"]').some(h=>key(text(h))===key(list)),8000))continue;
      }
      await pause(1500);
      const missing=await loadAll(list),hits=rowsWith();
      if(missing)short=missing;
      // Aynı yer iki kez kayıtlıysa ikisi de silinir; farklı yerlerse karar kullanıcıda.
      if(hits.length>1&&hits.some(r=>norm(rowTitle(r))!==norm(rowTitle(hits[0]))))return finish('Aynı notla birden çok kayıt · elle sil');
      for(let left=hits.length;left>0;left--){
        const row=rowsWith()[0],more=row&&find('Daha fazla',row);
        if(!more)return finish('Silinemedi · menü yok');
        await click(more);
        const del=await wait(()=>all('[role="menuitem"]').find(e=>key(text(e))==='sil'),3000);
        if(!del)return finish('Silinemedi · Sil yok');
        await click(del);
        const confirm=await wait(()=>all('[role="dialog"] button,[class*="dialog"] button,[class*="modal"] button').find(b=>/^(sil|evet|tamam)$/.test(key(text(b)))),1500);
        if(confirm)await click(confirm);
        if(!await wait(()=>rowsWith().length<left,6000))return finish('Silme doğrulanamadı · '+list);
        if(left===1)return finish('✓ Silindi · '+list);
      }
      history.back();await pause(1200);
    }
    finish(short||'Kayıt bulunamadı');
  }
  async function run(){
    document.body.append(panel);
    const stop=document.createElement('button');stop.textContent='Durdur';stop.style.cssText=style+'margin-top:6px';
    stop.onclick=()=>finish('Durduruldu · Kaydı kontrol et');panel.append(stop);
    if(globalThis.performance?.getEntriesByType?.('navigation')?.[0]?.responseStatus===429)
      return finish('Yandex arama sınırı · Arama durdu');
    if(document.querySelector('form[action*="checkcaptcha"],.CheckboxCaptcha,.SmartCaptcha-Overlay'))
      return finish('Yandex doğrulama istiyor · Arama durdu');
    if(job.lookup && job.mode==='point'){
      if(!await wait(heading,12000)||at()!==at(job.org)||text(heading())!==job.title)return finish('Koordinat yok');
      const point=cardPoint();return finish(point?'Konum bulundu':'Koordinat yok',{point,streetOnly:job.streetOnly});
    }
    if(job.mode==='lists'){
      // Yandex listeleri hesaptan alınca kaydı yeniler; değişiklik yoksa kısa süre beklemek yeter.
      await wait(()=>find('Kullanıcı profili')||signedOut(),12000);
      if(signedOut())return finish('Yandex oturumu kapalı');
      const before=rawLists();await wait(()=>rawLists()!==before,6000);
      return finish(harvest()?'✓ Listeler okundu':'Liste kaydı yok');
    }
    if(job.mode==='remove')return removeRun();
    if(job.mode==='notes')return notesRun();
    msg.textContent=job.lookup?'İş haritası · Adres kontrol ediliyor':'Adres kontrol ediliyor · '+job.list;
    if(job.mode==='resume'){
      if(!await wait(heading,15000))return finish('Yandex bağlantısı bekleniyor');
      if(text(heading())!==job.title||at()!==at(job.org))
        return finish('Kayıt hedefi değişti · elle kontrol et');
      trusted=true;
    }else if(job.mode){
      // Akıllı mod: arama sonucunu (tek kart ya da liste) puanla, yalnız açık ara önde olanı aç.
      const cardOpen=()=>(cardPath.test(location.pathname)||job.lookup&&shownCard())&&heading();
      const empty=()=>/\b(?:sonuc bulunamadi|(?:hic)?bir sey bulunamadi|sonuc yok)\b/.test(norm(document.body.innerText));
      const snippets=()=>all('.search-snippet-view__body');
      const settled=await wait(()=>cardOpen()||snippets().length||empty(),12000);
      if(!settled){
        return finish('Yandex bağlantısı bekleniyor');
      }
      await pause(800);
      const target=job.addr||job.q;
      const cands=[];
      if(!cardOpen()&&snippets().length)for(const b of snippets()){
        const t=text(b.querySelector('[class*="__title"]')),ad=text(b.querySelector('[class*="__address"],[class*="__subtitle"]'));
        if(t)cands.push({el:b,title:t,addr:ad,biz:!!(b.closest('._type_business')||b.querySelector('a[href*="/maps/org/"]')),point:lonLat(b.getAttribute?.('data-coordinates'))});
      }else if(cardOpen()){
        const t=text(heading()),ad=text(document.querySelector('.business-contacts-view__address-link,[class*="toponym-card-title-view__description"],[class*="card-title-view__description"]'));
        cands.push({el:null,title:t,addr:ad,point:job.lookup?shownPoint():undefined,
          biz:location.pathname.includes('/maps/org/')||!!(job.lookup&&document.querySelector('.business-card-view[data-coordinates]'))});
      }
      if(!cands.length)return finish(!empty()?'Yandex bağlantısı bekleniyor':job.mode==='org'?'İşyeri bulunamadı':'Adres bulunamadı');
      // Derin arama: eleme yapılmaz, görünen sonuçlar koordinatlarıyla döner; seçimi teknodesk tarafı yapar.
      if(job.mode==='aday')return finish('Adaylar',{list:cands.slice(0,10).map(c=>({title:c.title,addr:c.addr,biz:!!c.biz,point:c.point||(c.el?undefined:cardPoint()),
        path:c.el?String(c.el.querySelector('a[href*="/maps/org/"]')?.getAttribute('href')||'').split('?')[0]:location.pathname})).filter(c=>mapPoint(c.point))});
      if(job.mode==='street'){
        const want=parts(target).street,c=cands[0];
        if(!c||!want||!key(c.title+' '+c.addr).includes(want)||!inDist(c.title+' '+c.addr,job.dist))return finish('Sokak bulunamadı');
        if(c.el){c.el.querySelector('a.link-overlay,[role=button]')?.click();if(!await wait(()=>heading()&&text(heading())===c.title,8000))return finish('Sokak açılamadı');}
        trusted=true;
      }else{
        const scored=cands.map(c=>{
          // Yandex alt satırda başlığı yineler; ikisini birleştirmek sokak adını bozar.
          const address=c.biz||norm(c.addr).includes(norm(c.title))?c.addr:c.title+' '+c.addr;
          const sc=addrScore(target,address);
          const inDistrict=inDist(c.title+' '+c.addr,job.dist);
          // Şubesi Yandex'te olmayan işte adresteki bina yazılır; harf tutmasa da kapı numarası yeter (130/A → 130). Aynı binadaki başka işyeri, başka mahalledeki aynı sokak seçilmez.
          const no=x=>doorNo(parts(x).door),mah=parts(address).mh,kapi=job.mode==='addr'&&!c.biz&&sc.stOk&&sc.mhOk&&(!job.area||!mah||job.area===mah)&&no(target)>0&&no(target)===no(address);
          const ok=inDistrict&&(job.mode==='org'?c.biz&&nameOk(job.name,c.title)&&sc.stOk&&sc.mhOk&&(sc.full||sc.noDoor):sc.full||kapi);
          if(!job.lookup)return {...c,...sc,ok,kapi,sc:sc.sc+(kapi?/^\d+$/.test(parts(address).door)?.5:.25:0)};
          // Haritada aynı kapı numarası yeter (10B → 10). Numara tutmuyorsa aynı yoldaki en yakın yer yaklaşık konumdur.
          const area=parts(address).mh,near=inDistrict&&(!job.area||!area||job.area===area)?nearScore(target,address):{n:0};
          const mine=job.mode!=='org'||c.biz&&nameOk(job.name,c.title);
          const streetOnly=!(near.n===2&&near.same&&!job.streetOnly);
          return {...c,...sc,streetOnly,ok:mine&&near.n>0&&(!streetOnly||job.mode==='addr'),rank:sc.full?1e6:near.same?(near.n===2?1e5:5e4)-Math.min(near.gap,1e4)+(sc.noDoor&&!c.biz?1:0):1e4};
        }).sort((x,y)=>job.lookup?(y.rank||0)-(x.rank||0):y.sc-x.sc);
        const good=scored.filter(c=>c.ok);
        const best=job.lookup?good[0]||null:good.length===1||(good.length>1&&(good[0].sc>good[1].sc||good[0].kapi&&good.every(c=>norm(c.addr)===norm(good[0].addr))))?good[0]:null;
        if(!best){
          if(job.mode==='org')return finish(cands.length?'İşyeri eşleşmedi':'İşyeri bulunamadı');
          const p=parts(target),mhName=(target.match(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+(?:Mahallesi|Mah\.?|Mh\.?)/i)||[])[1]||'';
          const stName=(target.match(/((?:[A-Za-zÇĞİÖŞÜçğıöşü0-9]+\s+){0,3}[A-Za-zÇĞİÖŞÜçğıöşü0-9]+?)\s*(?:Sokağı|Sokak|Sok\.?|Sk\.?|Caddesi|Cadde|Cad\.?|Cd\.?)(?=[\s.,]|$)/i)||[])[0]||'';
          const streetQ=cleanQ(target)||(p.street&&stName?((mhName?mhName+' Mah. ':'')+stName):'');
          return finish(cands.length?'Adres şüpheli':'Adres bulunamadı',{suspect:cands.length>0,streetQ,why:scored[0]?.why||'',cands:scored.slice(0,3).map(c=>c.title+(c.addr?' ('+c.addr+')':''))});
        }
        if(job.lookup&&best.point)return finish('Konum bulundu',{point:best.point,title:best.title,streetOnly:best.streetOnly});
        if(best.el){
          (best.el.querySelector('a.link-overlay')||best.el.querySelector('[role=button]')||best.el).click();
          if(!await wait(()=>heading()&&text(heading())===best.title,8000))return finish('Seçilen yer açılamadı');
        }
        if(job.tx && (best.full||best.kapi))try{matchedPoint=cardPoint()}catch{}
        if(job.lookup){
          const path=location.pathname;
          if(!best.streetOnly && /\/street\//.test(path))return finish('Koordinat yok');
          if(!cardPath.test(path))return finish('Koordinat yok');
          const point=cardPoint();
          return finish(point?'Konum bulundu':'Koordinat yok',{point,path,title:best.title,streetOnly:best.streetOnly});
        }
        trusted=true;
      }
    }
    if(job.lookup)return finish('Koordinat yok');
    const h=await wait(heading,15000);
    if(!h)return finish('Tek adres bulunamadı · Karttan tekrar dene');
    const title=text(h);
    const auto=trusted||await wait(()=>{
      let area=h.parentElement;
      for(let i=0;area&&area!==document.body&&i<6;i++,area=area.parentElement){
        const full=area.innerText||'';
        if(full.length>900)break;
        if(matches(title,full))return true;
      }
      return all('[class*="address"],[class*="subtitle"]').some(e=>{
        const line=text(e);
        return line.length<250&&norm(line).startsWith(norm(title)+' ')&&matches(title,line);
      });
    },3500);
    if(job.automatic&&((!auto&&!trusted)||!GM_getValue(autoKey,false)))return finish('Adres veya otomatik aktarım kontrolü gerekiyor');
    if(!auto&&!trusted){
      msg.textContent='Adresi karşılaştır · '+job.q+' → '+title+' · '+job.list;
      const ok=document.createElement('button');ok.textContent='Bu konumu kaydet';ok.style.cssText=style;panel.append(ok);
      let yes=false;ok.onclick=()=>{yes=true};
      if(!await wait(()=>yes,120000))return finish('Adres onaylanmadı');
      ok.remove();
    }
    const targetPath=at(),same=()=>at()===targetPath&&text(heading())===title;
    if(!same())return finish('Adres değişti · Durduruldu');
    msg.textContent=job.list+' listesi kontrol ediliyor';
    const bookmark=()=>all('button,[role=button]').find(e=>key(label(e))===key('Kaydedilenler'))||find('Kaydedilenler')||all('[class*="bookmark-control"],[class*="bookmark-button"]').find(e=>e.matches('button,[role=button]'));
    // İlk kart Firefox'ta düğmeye tıklanabilmesinden önce görünebilir.
    await wait(()=>document.readyState==='complete'&&find('Kullanıcı profili'),4000);
    await pause(900);
    const b=await wait(bookmark);
    if(!b||!same())return finish('Kaydet düğmesi bulunamadı');
    check();
    // İlk kaydetme tıklamasından ÖNCE hedefi sakla. Sonuç kaybolursa aynı kart yeniden açılır.
    transaction({path:location.pathname,title,list:job.list,streetOnly:job.mode==='street'||!!job.streetOnly});
    const pressed=el=>el?.getAttribute('aria-pressed')??el?.getAttribute('aria-checked');
    const fresh=pressed(b)==='false';
    await click(b);
    if(fresh&&!await wait(()=>checkbox(job.list)||pressed(bookmark())==='true',3500)
        &&same()&&pressed(bookmark())==='false'&&!checkbox('Favoriler'))await click(bookmark());
    if(fresh&&!await wait(()=>checkbox(job.list),2500)&&same()&&pressed(bookmark())==='true'&&!checkbox('Favoriler'))await click(bookmark());
    const target=await wait(()=>checkbox(job.list),6000);
    // Düğme metni "Giriş yap veya hesap oluştur"; tam eşleşme oturumun kapandığını kaçırıyordu.
    if(!target && signedOut())return finish('Yandex girişi gerekli');
    if(!target||!same()||checked(target)===null)return finish('Yandex listesi doğrulanamadı');
    if(job.mode==='resume'&&!checked(target))await wait(()=>checked(checkbox(job.list)),2200);
    const current=checkbox(job.list);
    if(!same()||checked(current)===null)return finish('Liste kontrolü tekrar denenecek');
    if(!checked(current))await click(current);
    if(!await wait(()=>checked(checkbox(job.list))))return finish('Liste kaydı doğrulanamadı');
    // Yandex listeye eklemeyi sunucuya geç yazar; Favoriler hemen kaldırılırsa yer hiçbir listede kalmaz ve kayıt silinir.
    await pause(2200);
    if(fresh&&job.list!=='Favoriler'&&checked(checkbox('Favoriler'))){
      await click(checkbox('Favoriler'));
      if(!await wait(()=>checked(checkbox('Favoriler'))===false))return finish('Liste seçimini kontrol et');
      await pause(2200);
      if(checked(checkbox(job.list))===false){await click(checkbox(job.list));await pause(2200);}
    }
    check();
    if(!checked(checkbox(job.list))||bookmark()?.getAttribute('aria-pressed')==='false')return finish('Kayıt tutmadı · Yandex’i kontrol et');
    transaction({saved:true});
    const savedMsg='✓ '+job.list+' listesine kaydedildi';
    msg.textContent='Liste kaydı seçildi · Not kontrol ediliyor';
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',keyCode:27,bubbles:true}));
    await pause(600);
    if(checkbox(job.list))h.click();
    await openList();
    if(listing())await loadAll();
    else msg.textContent='Yandex’te '+job.list+' listesini aç · Not için bekleniyor';
    const row=await wait(()=>rowFor(title)||(listing()&&rows().find(r=>titled(r,title)&&noteOf(r))),45000);
    if(!row)return finish(savedMsg+' · not eklenmedi');
    const value=noteOf(row)||String(field(row)?.value||field(row)?.textContent||'').trim();
    if(value)return finish(value===job.name?'✓ Zaten kayıtlı':savedMsg+' · kayıtlı not korundu · '+value.slice(0,40));
    if(isPublic())return finish(savedMsg+' · paylaşılan listeye not yazılmadı');
    let problem='';
    for(let r=row,i=0;r&&!problem&&i<4;i++){problem=await writeNote(r,title,job.name);r=rowFor(title);}
    finish(problem?savedMsg+' · '+problem:'✓ Liste ve not kaydedildi');
  }
  const start=()=>run().catch(()=>finish(navigator.onLine===false?'Bağlantı bekleniyor':'Yandex aktarımını kontrol et'));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
