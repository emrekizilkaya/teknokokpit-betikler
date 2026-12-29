// Gün özeti (kullanıcı isteği, 2026-12-27): güne başlamadan önce sayılar, eksikler, uyarılar ve önem sırası; yazılı ve sesli, soru da sorulur.
// Kaynak tektir: web paneli bu dosyayı kullanır, 01'e gun-uret.cjs yerleştirir. Hesap ve cevaplar telefonda yapılır, sesi Mac okur (09 ses.py), arada yalnız şifreli metin ve ses gider.
const tsGun=(()=>{
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),
    fold=s=>String(s||'').replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
  const GUNLER=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
  const BANKA=[['Garanti',/^gar|\bgaranti/],['Yapı Kredi',/^(ykb|yapi ?kredi)|\b(ykb|yapi kredi)/],['Ziraat Katılım',/^(zkb|zktl|ziraat ?kat)|ziraat katilim/],['Ziraat',/^(zrt|ziraat)|\bziraat/],['QNB',/^(fns|qnb|finansbank)|\b(qnb|finansbank)/],['Halkbank',/^(halk|hlk|hlb)|\bhalk ?bank/],['DenizBank',/^(den|dnz)|\bdeniz ?bank/],['İş Bankası',/^(isb|is ?bank|tib)|\bis bankasi/],['TEB',/^teb\b|\bteb\b/],['Vakıf Katılım',/^(vkt|vaktl|vak(?:if)? ?kat)|vakif katilim/],['VakıfBank',/^(vak|vkf)|\bvakif ?bank/],['Kuveyt Türk',/^(kvt|kuv)|\bkuveyt/],['Albaraka',/^alb|\balbaraka/],['Şekerbank',/^sek|\bseker ?bank/],['Akbank',/^akb|\bakbank/],['ING',/^ing(?:b| ?bank)?$|\bing bank/],['Enpara',/^enp|\benpara/],['Türkiye Finans',/^tf|turkiye finans/],['Yurtiçi Kargo',/^yk\b|\byurtici/]];
  const TUR=[['bankadan gerialım',/bankadan ?geri ?alim/],['gerialım',/geri ?alim/],['kurulum',/kurulum/],['arıza',/ariza/],['değişim',/degisim/],['malzeme',/malzeme/],['ilave',/ilave/]];
  const bul1=(L,s)=>L.find(e=>e[1].test(s))?.[0]||'';
  const okc=j=>/okc/.test(fold([j.tip,j.mus,j.mc].join(' '))),banka=j=>bul1(BANKA,fold(j.mus))||(okc(j)?'':String(j.mus||'').trim()),tur=j=>bul1(TUR,fold(j.tip))||fold(j.tip);
  // Ünvan ekleri okunmaz: "ATAKAN GIDA SAN. VE TİC. LTD. ŞTİ." → "Atakan Gıda"
  const ad=s=>{const L=String(s||'').replace(/[*_/]+/g,' ').split(/\s+/).filter(Boolean),i=L.findIndex((w,n)=>n>0&&/^(ltd|sti|san|sanayi|tic|ticaret|a\.?s|as|anonim|limited|sirketi|ve)\.?$/.test(fold(w).replace(/\.$/,'')));return(i>0?L.slice(0,i):L).slice(0,5).map(w=>/\d/.test(w)||w.length<2?w:w[0].toLocaleUpperCase('tr')+w.slice(1).toLocaleLowerCase('tr')).join(' ')||'Adsız iş'};
  const yer=j=>{if(j.su)return j.su.ad?ad(j.su.ad)+(/[sş]ube/i.test(j.su.ad)?'':' şubesi'):'şubesi belli değil';const m=/(?:^|[\s,])((?:[^\s,\d]+ ){0,2}[^\s,\d]+)\s+MAH/i.exec(String(j.adr||'').toLocaleUpperCase('tr'));return m?ad(m[1]):ad(j.ilce||'')==='Adsız iş'?'':ad(j.ilce)};
  const gunBas=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()},gunFark=(t,now)=>Math.round((gunBas(t)-gunBas(now))/864e5),ss=t=>new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
  function sure(j,now){
    if(!j.se)return'';if(j.se<=now)return'Süresi doldu';const f=gunFark(j.se,now),g=f===0?'Bugün':f===1?'Yarın':f<7?GUNLER[new Date(j.se).getDay()]:new Date(j.se).toLocaleDateString('tr-TR',{day:'numeric',month:'long'});return g+(j.sa?' '+ss(j.se):'');
  }
  // Açıklamada güne başlamadan bilinmesi gerekenler. ÖKC'de SIM ve SAM kart yalnız açıklamada yazarsa hatırlatılır.
  const OZEL=[['SIM kart',/\bsim\b|sim ?kart|\bsam\b|sam ?kart/],['Cihaz isteği',/(mobil|sabit|masaustu|android|gprs|ethernet|kablosuz|wifi|temassiz|yeni nesil|farkli|baska|ozel|model)\w* .{0,18}(cihaz|pos\b|model)|(cihaz|pos|model)\w* .{0,18}(talep|isti|istenmekte|isteniyor|degistirilmesi)/],['Malzeme',/\brulo|\bsarj|adapt[oe]r|\bkablo|batarya|\bpil\b|pin ?pad|aparat|malzeme/],['Saat',/saat ?\d|\b\d{1,2}[:.]\d{2}\b|\b(ogle|sabah|aksam|hafta ?ici|hafta ?sonu|mesai)/],['Önce ara',/aranarak|arayarak|arayip|aranip|gitmeden|once ara|ulasil/],['Özel istek',/lutfen|\brica\b|ozellikle|mutlaka|onemli|\bdikkat|\bacil|talep|isteniyor|istiyor|istemekte/]];
  const ozel=j=>{const t=fold(j.ac),mz=tur(j)==='malzeme';return t?OZEL.filter(e=>e[1].test(t)&&!(mz&&e[0]==='Malzeme')).map(e=>e[0]):[]};

  function kur(v,now=Date.now(),ek={}){
    const o=v?.ozet||{},T=o.isler||[],s=o.say||{},once=j=>j.w?.includes('qnb')||j.w?.includes('ykb')?0:1;
    const L=[...T].sort((a,b)=>(a.se||9e15)-(b.se||9e15)||once(a)-once(b)||(a.ge||9e15)-(b.ge||9e15)),w=k=>L.filter(j=>j.w?.includes(k)),pr=L.filter(j=>j.pr).length;
    const n=+s.toplam||L.length,st=Math.max(+v?.stok?.stok?.t||0,+v?.stok?.simt||0),T0=new Map;for(const j of L){const t=(okc(j)?'ÖKC ':'')+tur(j);if(t)T0.set(t,(T0.get(t)||0)+1)}
    return{now,L,n,proje:+s.toplam?+s.proje||0:pr,gunluk:+s.toplam?+s.gunluk||0:n-pr,tur:[...T0].sort((a,b)=>b[1]-a[1]),doldu:L.filter(j=>j.se&&j.se<=now),bugun:L.filter(j=>j.se>now&&gunFark(j.se,now)===0),randevu:w('randevu'),oncelik:L.filter(j=>!once(j)),
      eksik:(ek.eksik||o.eksik||[]).map(e=>({...e,a:String(e.a||'').replace(/ BBVA\b/g,''),y:String(e.y||'').replace(/ BBVA\b/g,''),L:(e.i||[]).map(no=>L.find(j=>+j.no===+no)).filter(Boolean)})),sube:L.filter(j=>j.su),adres:w('adres'),ozel:L.map(j=>({j,k:ozel(j)})).filter(e=>e.k.length),form:+s.form||0,kapama:+s.kapama||0,yeni:L.filter(j=>j.ye).length,stok:v?.stok,eski:!st?'yok':now-st>864e5?'eski':'',st};
  }
  const adlar=(L,en=6)=>L.slice(0,en).map(j=>ad(j.ad)).join(', ')+(L.length>en?' ve '+(L.length-en)+' iş daha':''),say=(n,s)=>n+' '+s;
  const eksikNe=e=>String(e.a).replace(/, depodan al$/,'').replace(/\//g,' '),depodan=e=>/, depodan al$/.test(e.a);
  // Söylenen kısa sıra: ad, banka, tür, yer, süre
  const isSoz=(j,now)=>[ad(j.ad),[okc(j)?'yazarkasa':banka(j),tur(j)].filter(Boolean).join(' '),yer(j),!j.se?'':j.se<=now?'süresi doldu':'süresi '+sure(j,now).toLocaleLowerCase('tr')+(j.sa?'':' bitiyor')].filter(Boolean).join(', ')+(j.w?.includes('randevu')?'. Randevu girmeni öneriyorum':'')+'.';
  const SIRA=(B=>[...B,'Onuncu',...B.map(x=>'On '+x.toLocaleLowerCase('tr')),'Yirminci',...B.map(x=>'Yirmi '+x.toLocaleLowerCase('tr')),'Otuzuncu'])(['Birinci','İkinci','Üçüncü','Dördüncü','Beşinci','Altıncı','Yedinci','Sekizinci','Dokuzuncu']),HAZIR=['İlk nereye gideyim?','Ne almalıyım?','Bugün biten işler','Özel not var mı?'];
  function soz(g){
    const s=new Date(g.now).getHours(),R=[],k=(a,t)=>R.push({k:a,t});
    if(!g.L.length)return[{k:'bas',t:'Üstünde açık iş görünmüyor.'}];
    k('bas',(s<11?'Günaydın':s<18?'İyi günler':'İyi akşamlar')+`. Üstünde ${g.n} iş var. ${g.gunluk} günlük, ${g.proje} projeli.`);
    k('bas',g.tur.slice(0,5).map(([t,n])=>say(n,t.replace('ÖKC','yazarkasa'))).join(', ')+'.');
    if(g.doldu.length||g.bugun.length)k('sira',[g.doldu.length&&say(g.doldu.length,'işin süresi dolmuş'),g.bugun.length&&say(g.bugun.length,'işin süresi bugün bitiyor')].filter(Boolean).join(', ')+'.');
    if(g.eksik.length){
      for(const e of g.eksik.slice(0,8))k('al',depodan(e)?`${eksikNe(e)} cihazını depodan al${e.L.length?', '+adlar(e.L,2)+' için':''}.`:`Yanında yeterli ${eksikNe(e)} yok, ${e.n} tane al${e.L.length?'. '+adlar(e.L,3)+' için gerekiyor':''}.${e.y?` Yerine ${String(e.y).replace(/\//g,' ')} de olur.`:''}`);
    }else k('al',g.eski==='yok'?'Stok listesi gelmedi, eksik cihazı söyleyemiyorum.':g.eski?'Stok listesi bir günden eski, eksik cihazı söylemeden önce listeyi yenile.':'Cihaz, SIM ve adaptör eksiğin yok.');
    if(g.randevu.length)k('rnd',`${g.randevu.length} işe randevu girmeni öneriyorum: ${adlar(g.randevu)}.`);
    if(g.sube.length)k('sube',`${g.sube.length} cihazı bankadan alacaksın: ${adlar(g.sube)}.`);
    for(const j of g.adres.slice(0,5))k('adr',`${ad(j.ad)} işinin açıklamasında başka bir adres yazıyor.`);
    if(g.ozel.length){k('ozel',`${g.ozel.length} işin açıklamasında özel bir not var.`);for(const e of g.ozel.slice(0,8))k('ozel:'+e.j.no,`${ad(e.j.ad)}, ${e.k[0]}: ${notSoz(e.j.ac)}`)}
    if(g.form)k('form',`${g.form} servis formu eksik görünüyor.`);
    k('sira','Şimdi önem sırasına göre işlerin.');
    g.L.forEach((j,i)=>k('is:'+j.no,`${SIRA[i]||'Sonra'}. ${isSoz(j,g.now)}`));
    k('son','Özet bitti. Kolay gelsin.');return R;
  }
  const notSoz=t=>{const s=String(t||'').replace(/\s+/g,' ').trim();return(s===s.toLocaleUpperCase('tr')?s.toLocaleLowerCase('tr'):s).slice(0,220)};

  /* Soru: kelimelere bakar, bilmediğini uydurmaz. */
  const GENEL=new Set('market gida ticaret banka bankasi garanti ziraat deniz finans kurulum ariza degisim gerialim malzeme cihaz projeli gunluk randevu adres nerede nereye hangi hangisi isler isleri isler bugun yarin eksik eksigim siradaki sonraki kac tane acil sure suresi sube subesi ozel aciklama restoran cafe kafe eczane otel insaat tekstil oto otomotiv kuafor bakkal bufe firin sanayi limited sirketi mahalle sokak cadde merkez arnavutkoy var yok neler nedir icin alacagim almaliyim yanima yakin stok adaptor'.split(' '));
  function cevap(g,soru,ek={}){
    const q=fold(soru).replace(/[?!.,;:'’"]/g,' ').replace(/\s+/g,' ').trim(),v=r=>r.test(q),L=g.L,ver=(y,l=[],s)=>({y,l:l.map(j=>j.no),s:s||y}),liste=(l,bas,bos)=>l.length?ver(bas.replace('#',l.length)+' '+adlar(l,8)+'.',l):ver(bos);
    if(!q)return ver('Bir şey sor, örneğin: ilk nereye gitmeliyim?');
    if(!L.length)return ver('Üstünde açık iş görünmüyor.');
    if(v(/\b(ozet|anlat|bastan oku|hepsini oku)/))return{...ver('Özeti okuyorum.'),oku:1};
    // İşyeri adı geçiyorsa o iş anlatılır
    const K=q.split(' ').filter(k=>k.length>3&&!GENEL.has(k)),puan=j=>{const A=fold(j.ad).split(/[^a-z0-9]+/);return K.filter(k=>A.some(a=>a.length>3&&!GENEL.has(a)&&(a.startsWith(k)||k.startsWith(a)))).length},en=Math.max(0,...L.map(puan)),ayni=en?L.filter(j=>puan(j)===en):[];
    if(ayni.length===1){const j=ayni[0],e=ozel(j);return ver([isSoz(j,g.now),v(/adres|nerede/)&&j.adr?'Adresi: '+j.adr+'.':'',j.su?'Cihazı bankadan alacaksın.':'',j.w?.includes('adres')?'Açıklamasında başka bir adres yazıyor.':'',v(/aciklama|not\b|ne yaz/)||e.length?j.ac?'Açıklaması: '+notSoz(j.ac):'Açıklaması yok.':''].filter(Boolean).join(' '),[j])}
    if(ayni.length>1)return liste(ayni,'Bu ada uyan # iş var:','');
    const bn=BANKA.find(b=>b[1].test(q)||new RegExp('\\b'+fold(b[0]).split(' ')[0]+(b[0].includes(' ')?' '+fold(b[0]).split(' ')[1].slice(0,4):'')).test(q))?.[0],tr=bul1(TUR,q),yz=v(/\bokc|yazar ?kasa/);
    // Stok
    if(v(/eksik|yanima|almam|almali|alacag|lazim|gerek|unut/)&&!v(/sube|bankadan|randevu/)){
      if(g.eksik.length)return ver('Alman gereken: '+g.eksik.map(e=>depodan(e)?eksikNe(e)+' (depodan)':e.n+' '+eksikNe(e)).join(', ')+'.',g.eksik.flatMap(e=>e.L).filter((j,i,a)=>a.indexOf(j)===i));
      return ver(g.eski==='yok'?'Stok listesi gelmedi, eksiğini bilmiyorum.':g.eski?'Stok listesi bir günden eski, eksiğini bilmiyorum. Önce stoku yenile.':'Cihaz, SIM ve adaptör eksiğin yok.');
    }
    if(v(/\bsim/)&&v(/kac|var|stok|elimde/)){const S=(g.stok?.sim||[]).map(x=>[String(x.k).replace(/GSM|SIM|AND|_/g,' ').trim(),x.s.length]).filter(x=>!bn||bul1(BANKA,fold(x[0]))===bn);const t=S.reduce((a,x)=>a+x[1],0);return ver(g.eski==='yok'?'Stok listesi gelmedi, SIM sayısını bilmiyorum.':bn?`Elinde ${t} ${bn} SIM var.`:`Elinde ${t} SIM var.`)}
    if(v(/\bstok|elimde/)&&ek.stok)return ver(ek.stok);
    if(v(/en yakin|yakinim|yakinda|yakin is/)){const y=ek.yakin?.()||[];return y.length?ver('En yakının '+y.slice(0,3).map(([j,m])=>`${ad(j.ad)}, ${m<1000?Math.round(m/50)*50+' metre':(m/1000).toFixed(1).replace('.',',')+' kilometre'}`).join('. Sonra ')+'. Uzaklıklar kuş uçuşudur.',y.slice(0,3).map(x=>x[0])):ver('Konumunu bilmiyorum. Haritayı bir kez açıp konuma izin ver.')}
    if(v(/randevu/))return liste(g.randevu,'# işe randevu girmeni öneriyorum:','Şu an randevu önerdiğim iş yok.');
    if(v(/\bsube|bankadan/))return liste(g.sube,'# cihazı bankadan alacaksın:','Bankadan alınacak cihaz yok.');
    if(v(/baska adres|farkli adres|adres/))return liste(g.adres,'# işin açıklamasında başka adres var:','Açıklamasında başka adres yazan iş yok.');
    if(v(/\bnot|ozel|aciklama|dikkat|uyari|istek|talep/))return g.ozel.length?ver(g.ozel.slice(0,6).map(e=>`${ad(e.j.ad)}: ${notSoz(e.j.ac)}`).join('\n'),g.ozel.slice(0,6).map(e=>e.j)):ver('Açıklamalarda özel bir not görmedim.');
    if(v(/kapat|kapan|bitirdi/))return ver(g.kapama?`Bugün ${g.kapama} iş kapattın.`:'Bugün kapanan iş görünmüyor.');
    if(v(/servis form|\bform/))return ver(g.form?`${g.form} servis formu eksik görünüyor.`:'Eksik servis formu görünmüyor.');
    // Banka, tür ve yer birlikte süzülür: "Garanti arıza kaç tane"
    const yl=K.filter(k=>L.some(j=>fold(yer(j)+' '+(j.ilce||'')).split(' ').some(a=>a.length>3&&k.startsWith(a)))),pj=v(/projel?i?\b/),gn=v(/\bgunluk/),zm=v(/\bbugun/)?0:v(/\byarin/)?1:null;
    if(bn||tr||yz||yl.length||pj||gn||(zm!==null&&!v(/ilk|once|sirada/))){
      const f=L.filter(j=>(!bn||banka(j)===bn)&&(!tr||tur(j)===tr||tr==='gerialım'&&/gerialım/.test(tur(j)))&&(!yz||okc(j))&&(!pj||j.pr)&&(!gn||!j.pr)&&(zm===null||j.se&&(gunFark(j.se,g.now)===zm||!zm&&j.se<=g.now))&&(!yl.length||yl.some(k=>fold(yer(j)+' '+(j.ilce||'')).split(' ').some(a=>a.length>3&&k.startsWith(a)))));
      const ne=[yl.length&&ad(yl[0])+' tarafında',zm===0?'süresi bugün biten':zm===1?'süresi yarın biten':'',pj&&'projeli',gn&&'günlük',bn,yz&&'yazarkasa',tr].filter(Boolean).join(' ');return liste(f,ne[0].toLocaleUpperCase('tr')+ne.slice(1)+' # iş var:',ne[0].toLocaleUpperCase('tr')+ne.slice(1)+' iş yok.');
    }
    if(v(/dolan|doldu|dolmus|gecik|gecen/))return liste(g.doldu,'# işin süresi dolmuş:','Süresi dolan iş yok.');
    if(v(/acil|\bsla|sure|biten|yetis/)){const l=[...g.doldu,...g.bugun];return liste(l,'Süresi dolan ya da bugün biten # iş var:','Bugün süresi biten iş yok.')}
    if(v(/ilk|once|sirada|nereye|sonra|onemli|basla/)){const l=L.slice(0,3);return ver('Önce '+l.map(j=>isSoz(j,g.now)).join(' Sonra '),l)}
    if(v(/yeni/))return liste(L.filter(j=>j.ye),'# yeni iş var:','Bugün yeni iş gelmemiş.');
    if(v(/kac|toplam|\bis(ler|im)?\b|sayi/))return ver(`${g.n} açık işin var. ${g.gunluk} günlük, ${g.proje} projeli. ${g.tur.map(([t,n])=>n+' '+t).join(', ')}.`,[], `${g.n} açık işin var. ${g.gunluk} günlük, ${g.proje} projeli.`);
    return ver('Bunu bilmiyorum. İşlerin, eksiklerin, randevular, süreler, bankalar, mahalleler ya da bir işyerinin adıyla sorabilirsin.');
  }

  /* Ses: Mac'in önceden okuduğu doğal ses (09 ses.py, navigasyondaki "Kadın 1"). Kayıtlar gizli notta şifreli durur, telefonda çözülür; adı cümleden türer.
     Kaydı olmayan cümle Mac'ten istenir. O da gelmezse telefonun kendi sesi okur. Yalnız burada müzik durur (kullanıcı isteği, 2026-12-27). */
  const W=typeof self!=='undefined'?self:{},AC=W.AudioContext||W.webkitAudioContext,TS=typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined',SES=TS||!!AC,S={q:'',c:null,oku:0,k:'',n:0,mik:0,kilit:null,bek:0},D={f:null,gs:null,H:new Map};let K=null,H={},G=null;
  const MIK=!!(AC&&W.navigator?.mediaDevices?.getUserMedia),sesAcik=()=>{try{return localStorage.getItem('ts-gun-ses')!=='0'}catch{return true}},dur=ms=>new Promise(r=>setTimeout(r,ms));
  const parca=t=>(String(t).replace(/\s*\n\s*/g,'. ').match(/.+?(?:[.?!]+(?=\s|$)|$)/g)||[]).map(x=>x.trim().slice(0,300)).filter(x=>/[\p{L}\d]/u.test(x));
  // Mac'in önceden okuyacağı cümleler: şimdiki özet, yarın sabahki özet, hazır soruların ve tek tek işlerin cevabı
  function sesler(v,now=Date.now()){
    const R=[],sabah=new Date(now);sabah.setHours(8,0,0,0);if(sabah<=now)sabah.setDate(sabah.getDate()+1);
    for(const z of[now,+sabah]){const g=kur(v,z);for(const e of soz(g))R.push(e.t);if(z===now){for(const h of[9,14,20])R.push(soz({...g,now:new Date(now).setHours(h,0,0,0)})[0].t);for(const q of[...HAZIR,...g.L.map(j=>ad(j.ad))])R.push(cevap(g,q).s)}}
    return[...new Set(R.flatMap(parca))];
  }
  const NOT='https://gist.githubusercontent.com/emrekizilkaya/',CEP='ts-gun-ses';
  const kaynakAl=()=>D.gs??=(async()=>{try{const o=await D.f?.();if(!o)return null;const r=await fetch(NOT+o.p+'/raw/gs.txt?n='+Math.floor(Date.now()/6e4));if(!r.ok)return null;const d=await o.ac('gs',(await r.text()).trim());return/^[0-9a-f]{32}$/.test(d?.g)?{...o,...d}:null}catch{return null}})().then(x=>{if(!x)setTimeout(()=>{D.gs=null},2e4);return x});
  const adi=async(z,t)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(z+'|'+t)))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,24);
  // Bir cümlenin kaydı ya da null. Şifreli hâli telefonda saklanır, aynı cümle bir daha inmez.
  function kayit(t,taze){
    const e=D.H.get(t);if(e&&!taze)return e;
    const p=(async()=>{try{
      const o=await kaynakAl();if(!o)return null;const n=await adi(o.z,t),u=NOT+o.g+'/raw/'+n+'.txt',c=await W.caches?.open(CEP).catch(()=>null);
      let r=await c?.match(u);if(!r){r=await fetch(u+(taze?'?n='+Date.now():''));if(!r.ok)return null;c?.put(u,r.clone()).catch(()=>{})}
      const d=await o.ac('ses',(await r.text()).trim());return Uint8Array.from(atob(d.b),x=>x.charCodeAt(0));
    }catch{return null}})();D.H.set(t,p);return p;
  }
  // Eksik kayıtlar Mac'ten bir kez istenir, gelene kadar kısa aralıklarla bakılır. bekle: en çok kaç ms
  const istenen=new Map;
  function iste(L){
    L=L.filter(t=>!(Date.now()-istenen.get(t)<6e4));if(!L.length)return;for(const t of L)istenen.set(t,Date.now());
    kaynakAl().then(o=>{for(let i=0;i<Math.min(L.length,60);i+=12)o?.iste?.(L.slice(i,i+12))?.catch?.(()=>{})});
  }
  async function bekleKayit(t,ms,no){
    let b=await Promise.race([kayit(t),dur(6000)]);if(b||!await kaynakAl())return b||null;iste([t]);
    for(const son=Date.now()+ms;Date.now()<son&&no===S.n;){await dur(1200);b=await kayit(t,1);if(b)return b}return null;
  }
  // Sayfa açılınca kayıtlar indirilir; "dinle"ye basınca beklenmez. Artık söylenmeyen kayıtlar silinir.
  async function hazirla(){
    const g=G;if(!g||!D.f||!AC||!await kaynakAl())return;const L=[...new Set(soz(g).flatMap(e=>parca(e.t)))],Q=[...L],yok=[];
    await Promise.all([1,2,3,4,5].map(async()=>{for(let t;t=Q.shift();)if(!await kayit(t))yok.push(t)}));if(yok.length&&g===G)iste(yok);
    try{const c=await W.caches?.open(CEP),k=await c?.keys();for(const x of(k||[]).slice(0,-250))await c.delete(x)}catch{}
  }
  const turkce=()=>{const L=speechSynthesis.getVoices().filter(v=>/^tr/i.test(v.lang));return L.find(v=>/premium|enhanced|geliştirilmiş|natural|neural|siri/i.test(v.name+' '+v.voiceURI))||L.find(v=>v.localService)||L[0]};
  const telefon=(t,no)=>!TS?Promise.resolve():new Promise(bit=>{
    const u=S.u=new SpeechSynthesisUtterance(t);u.lang='tr-TR';u.rate=1;const v=turkce();if(v)u.voice=v;u.onend=u.onerror=bit;
    // Bazı telefonlarda "bitti" olayı gelmez
    const bak=()=>{if(no!==S.n||!speechSynthesis.speaking)return bit();setTimeout(bak,1500)};setTimeout(bak,t.length*95+3500);speechSynthesis.speak(u);
  });
  const sesTuru=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch{}};
  const cal=async(c,b,no)=>{const d=await c.decodeAudioData(b.slice().buffer);if(no!==S.n)return;await new Promise(bit=>{const k=S.cal=c.createBufferSource();k.buffer=d;k.connect(c.destination);k.onended=bit;S.bit=bit;k.start(c.currentTime+.05)})};
  // Ses kanalı dokunuş sırasında açılmalı, bu yüzden ilk satırlar beklemeden çalışır
  async function oku(L,gez){
    if(!SES||!L.length)return;sus();const no=++S.n;S.oku=1;if(gez)uyanik(1);const P=L.flatMap(e=>parca(e.t).map((t,i,a)=>({k:e.k,t,ara:i===a.length-1?260:90})));
    let c=null;if(AC&&D.f)try{sesTuru('playback');c=S.cx=new AC;c.resume().catch(()=>{})}catch{c=null}
    const bek=x=>{if(S.bek!==x&&no===S.n){S.bek=x;isaret()}};S.k=gez?P[0].k:'';isaret(gez);let robot=!c;
    for(let i=0;i<P.length&&no===S.n;i++){
      const{k,t,ara}=P[i];S.k=gez?k:'';isaret(gez);let b=null;
      if(!robot){const y=setTimeout(bek,350,1);b=await bekleKayit(t,i?9000:14000,no);clearTimeout(y);bek(0);if(no!==S.n)return;for(const e of P.slice(i+1,i+4))kayit(e.t)}
      if(b)try{await cal(c,b,no)}catch{b=null}
      if(!b&&no===S.n){robot=true;await telefon(t,no)}
      if(no===S.n)await dur(ara);
    }
    if(no===S.n)sus();
  }
  function sus(){
    S.n++;const o=S.oku;S.oku=S.bek=0;S.k='';A.mik?.(null);if(A.du)durum('');A.not='';if(S.cx){try{S.cal?.stop()}catch{}S.bit?.();S.cx.close?.().catch?.(()=>{}).then?.(()=>{if(!S.cx)sesTuru('ambient')});S.cx=S.cal=null}
    if(TS&&o)speechSynthesis.cancel();uyanik(0);isaret();
  }
  async function uyanik(a){try{if(a)S.kilit??=await navigator.wakeLock?.request('screen');else{const k=S.kilit;S.kilit=null;await k?.release()}}catch{}}
  const kok=()=>K?.querySelector('.gz');
  function isaret(gez){
    const r=kok();if(!r)return;const b=r.querySelector('[data-gz=oku]');if(b){b.innerHTML=dugme();b.setAttribute('aria-pressed',!!S.oku)}
    r.querySelectorAll('.gz-ok').forEach(e=>e.classList.remove('gz-ok'));if(!S.oku||!S.k)return;
    const e=r.querySelector(`[data-gs="${S.k}"]`)||r.querySelector(`[data-gs="${S.k.split(':')[0]}"]`);if(!e)return;e.classList.add('gz-ok');
    if(gez){const q=e.getBoundingClientRect();if(q.top<90||q.bottom>innerHeight-130)e.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  }
  /* Asistan (kullanıcı isteği, 2026-12-27: "sesli konuşabileyim"): soru şifreli olarak Mac'e gider, orada Claude cevaplar (09 asistan.py). Konuşma telefonda kaydedilir, Mac'in içinde yazıya çevrilir.
     Hazır sorular telefonda cevaplanır. Mac cevap vermezse yazılı soruya telefon kendi bildiğiyle cevap verir. Asistan işlem yapmaz; yalnız iş sayfasını ya da yol tarifini açabilir. */
  const A={L:[],du:'',id:'',es:[],K:null,ses:null,mik:null,n:0},sohbetAcik=()=>{try{return localStorage.getItem('ts-gun-sohbet')!=='0'}catch{return true}};
  const HATA={izin:'Mac\'in ekranında konuşma tanıma izni bekliyor. Bir kez izin ver, sonra yeniden sor. O zamana kadar yazabilirsin.',dikte:'Mac\'te Sistem Ayarları, Klavye bölümünden Dikte\'yi aç. O zamana kadar yazabilirsin.',dil:'Mac Türkçe konuşmayı tanıyamıyor. Yazarak sor.',tani:'Konuşman yazıya çevrilemedi. Bir daha dene ya da yaz.',duymadim:'Duyamadım, bir daha dene.',cok:'Bugünkü soru sınırı doldu.',yok:'Mac\'te Claude bulunamadı.',hata:'Şu an cevap veremedim. Bir daha dene.',ulasmadi:'Mac\'e ulaşamadım. Mac açık mı?',bag:'Bu telefon panele bağlı değil. iPhone panelinde Ayarlar\'daki karekodu bu telefona bir kez okut.',mik:'Mikrofon açılmadı. Telefonun izin sorusunu onayla ya da yaz.'};
  const yaz64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
  const kanalAc=()=>{ // Ses kanalı dokunuş sırasında açılır ve konuşma bitene kadar açık kalır
    if(!S.cx&&AC)try{sesTuru('playback');S.cx=new AC;S.cx.resume().catch(()=>{})}catch{S.cx=null}
  };
  // Cevap kanalı: iki sunucu da dinlenir, aynı parça bir kez alınır
  function dinleC(o){
    if(A.es.length&&A.es.every(e=>e.readyState!==2))return;for(const e of A.es)e.close();
    A.es=o.S.map(s=>{const e=new EventSource(s+'/'+o.konu+'c/sse?since=10s');e.onmessage=async m=>{try{
      const d=JSON.parse(m.data);let x=d.message;if(d.attachment){if(!String(d.attachment.url).startsWith(s+'/file/'))return;x=await(await fetch(d.attachment.url)).text()}
      const c=await o.ac('asistan-c',x);if(c?.id===A.id)A.K?.(c)}catch{}};return e});
  }
  const kapatC=()=>{for(const e of A.es)e.close();A.es=[]};
  async function yolla(o,q){
    const m=await o.kilitle('asistan-q',q),u=m.length>3900?'?filename=a.txt':'';
    await Promise.any(o.S.map(async s=>{const r=await fetch(s+'/'+o.konu+'q'+u,{method:'PUT',body:m,signal:AbortSignal.timeout(20000)});if(!r.ok)throw 0}));
  }
  // soru: {t: yazı} ya da {b: ses}. Dönüş: cevap satırı ya da null (yeni soru geldi)
  async function asistan(q,no){
    const e={s:q.t||'',y:'',l:[]},once=A.L.slice(-4);A.L.push(e);A.L=A.L.slice(-12);durum('Düşünüyor');
    const o=D.f?await Promise.race([D.f().catch(()=>null),dur(4000)]):null;if(no!==S.n)return null;let hata='';
    if(!o?.konu)hata='bag';else{
      const id=A.id=Date.now().toString(36)+Math.random().toString(36).slice(2,8),SL=[],sesli=sesAcik()&&!!S.cx;let bit,son=0,adet=null,aldi=0;const biter=new Promise(r=>bit=r),slot=i=>SL[i]||=(()=>{let c;const p=new Promise(r=>c=r);return{p,c}})();
      A.K=c=>{son=Date.now();if(no!==S.n)return;if(c.d)aldi=1;if(c.e){hata=HATA[c.e]?c.e:'hata';return bit()}if(c.m){e.s=c.m;cizL()}
        if('j'in c){(e.p||=[])[c.j]=c.s;if(!e.y){e.on=e.p.filter(Boolean).join(' ');cizL()}}
        if('i'in c)slot(c.i).c(c.b||'');if('y'in c){e.y=c.y;e.l=(c.l||[]).map(n=>G.L.find(j=>+j.no===+n)?.no).filter(Boolean);e.a=c.a;adet=c.n;cizL();if(!c.n)bit()}};
      dinleC(o);
      const yk=H.yakin?H.yakin().slice(0,40).map(([j,m])=>[String(j.no).replace(/^0+/,''),Math.round(m)]):[],g=once.filter(x=>!x.h).flatMap(x=>[{k:'s',t:x.s},{k:'a',t:x.y}]).filter(x=>x.t);
      try{await yolla(o,{id,t:Date.now(),...(q.b?{b:q.b}:{s:q.t}),g,u:yk,sesli});son=Date.now()}catch{hata='ulasmadi'}
      if(!hata){
        const okur=sesli?(async()=>{for(let i=0;adet===null||i<adet;i++){const b=await Promise.race([slot(i).p,biter.then(()=>null)]);if(b===null||no!==S.n)return;if(b){if(adet===null||i<adet)durum('Konuşuyor');await cal(S.cx,Uint8Array.from(atob(b),x=>x.charCodeAt(0)),no).catch(()=>{});await dur(120)}}})().then(()=>{if(adet!==null)bit()}):null;
        const bak=setInterval(()=>{const b=Date.now()-son;if(no!==S.n)bit();else if(!aldi&&!e.on&&!e.y&&b>10000||b>45000){if(!e.y)hata='ulasmadi';bit()}},500);
        await biter;clearInterval(bak);
      }
    }
    if(no!==S.n)return null;
    if(!e.y&&e.on&&!hata)e.y=e.on;
    if(hata){
      const c=q.t&&/ulasmadi|hata|cok|yok|bag/.test(hata)?cevap(G,q.t,H):null;
      if(c&&!/^Bunu bilmiyorum/.test(c.y)){e.y=c.y;e.l=c.l;e.not='Mac cevap vermedi, telefonun bildiği bu.'}else{e.y=HATA[hata];e.h=1}
      if(!e.s)e.s='Sesli soru';
    }
    cizL();return e;
  }
  // Mikrofon: konuşma başlayınca kaydeder, 1,2 saniye susunca biter. Dönüş: 16 kHz mu-law (base64), '' hiç konuşulmadı, null durduruldu
  async function mikrofon(no){
    sesTuru('play-and-record');const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    if(no!==S.n||!S.cx){st.getTracks().forEach(t=>t.stop());return null}
    const c=S.cx;c.resume().catch(()=>{});let k;try{k=c.createMediaStreamSource(st)}catch(e){st.getTracks().forEach(t=>t.stop());throw e}const pr=c.createScriptProcessor(4096,1,1),P=[];let zemin=.006,basla=-1,sessiz=0,sure=0,konustu=0;
    const r=await new Promise(bit=>{
      A.mik=bit;const saat=setTimeout(()=>bit('son'),30000),ses0=setTimeout(()=>{if(!sure)bit('olu')},3000);A.mikS=()=>{clearTimeout(saat);clearTimeout(ses0)};
      pr.onaudioprocess=e=>{
        const d=new Float32Array(e.inputBuffer.getChannelData(0)),dt=d.length/c.sampleRate;let t=0;for(const x of d)t+=x*x;const g=Math.sqrt(t/d.length);P.push(d);sure+=dt;
        const esik=Math.max(.011,zemin*2.8);if(g>esik){konustu+=dt;sessiz=0;if(basla<0&&konustu>.15)basla=Math.max(0,P.length-6)}else{sessiz+=dt;if(basla<0){konustu=0;zemin=zemin*.9+g*.1}}
        kok()?.querySelector('.gz-kn')?.style.setProperty('--sv',Math.min(1,g*9).toFixed(2));
        if(basla<0){if(P.length>12)P.shift();if(sure>7)bit('bos')}else if(sessiz>1.2)bit('son');
      };k.connect(pr);pr.connect(c.destination);
    });
    A.mikS();A.mik=null;pr.onaudioprocess=null;k.disconnect();pr.disconnect();st.getTracks().forEach(t=>t.stop());sesTuru('playback');
    if(r===null||no!==S.n)return null;if(r==='olu')throw 0;if(r==='bos'||basla<0&&konustu<.15)return'';
    return yaz64(mulaw(P.slice(Math.max(0,basla)),c.sampleRate));
  }
  // 16 bin örneğe indirir (aradaki örneklerin ortalaması) ve 8 bite sıkıştırır
  function mulaw(P,hz){
    const n=P.reduce((a,b)=>a+b.length,0),x=new Float32Array(n);let o=0;for(const p of P){x.set(p,o);o+=p.length}
    const k=hz/16000,R=new Uint8Array(Math.floor(n/k));let tepe=.05;for(const v of x)tepe=Math.max(tepe,Math.abs(v));const kaz=Math.min(8,.8/tepe);
    for(let i=0;i<R.length;i++){const a=Math.floor(i*k),b=Math.max(a+1,Math.floor((i+1)*k));let t=0;for(let j=a;j<b;j++)t+=x[j]||0;
      let v=Math.max(-32635,Math.min(32635,Math.round(t/(b-a)*kaz*32767)));const s=v<0?128:0;v=Math.abs(v)+132;let e=7;for(let m=16384;e>0&&!(v&m);e--)m>>=1;R[i]=~(s|e<<4|v>>(e+3)&15)&255}
    return R;
  }
  const eylem=(e,no)=>{const j=e.a&&G.L.find(j=>+j.no===+e.a.no);if(j&&no===S.n){sus();S.ac(j.no,e.a.k);return true}};
  async function sor(t){
    t=String(t||'').trim().slice(0,300);if(!t)return;S.q='';const i=kok()?.querySelector('.gz-i input');if(i)i.value='';
    const hz=HAZIR.includes(t)||!D.f||/\b(ozet|bastan oku|hepsini oku)/.test(fold(t))?cevap(G,t,H):null;
    if(hz){A.L.push({s:t,y:hz.y,l:hz.l});cizL();if(hz.oku)return oku(soz(G),1);sus();if(sesAcik())oku([{k:'',t:hz.s}]);return}
    sus();const no=++S.n;S.oku=1;if(sesAcik())kanalAc();const e=await asistan({t},no);if(!e)return;if(eylem(e,no))return;if(no===S.n)sus();
  }
  // Sesli konuşma: dinle, sor, cevabı oku, yine dinle. Susulunca ya da düğmeye basılınca biter.
  async function konus(){
    if(A.du==='Dinliyorum'&&A.mik)return A.mik('son');if(S.oku)return sus();
    sus();const no=++S.n;S.oku=1;kanalAc();uyanik(1);let ilk=1;
    while(no===S.n){
      durum('Dinliyorum');let b;try{b=await mikrofon(no)}catch{if(no===S.n){sus();durum('',HATA.mik)}return}
      if(b===null||no!==S.n)return;if(!b){sus();if(ilk)durum('',HATA.duymadim);return}ilk=0;
      const e=await asistan({b},no);if(!e||eylem(e,no))return;if(e.h||!sohbetAcik()||!sesAcik())break;
    }
    if(no===S.n)sus();
  }
  function durum(d,not){A.du=d;A.not=not||'';const b=kok()?.querySelector('.gz-kn');if(b){b.innerHTML=knDug();b.dataset.du=d;b.style.removeProperty('--sv')}cizL()}

  const P={oku:'<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>',dur:'<rect x="7" y="6.500" width="10" height="11" rx="2" fill="currentColor"/>',mik:'<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',ses:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'},I=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
  const dugme=()=>A.du?I('oku')+'<span>Özeti dinle</span>':S.bek?I('dur')+'<span>Ses hazırlanıyor</span>':S.oku?I('dur')+'<span>Durdur</span>':I('oku')+'<span>Özeti dinle</span>';
  const isDug=(j,alt,sag='')=>`<button type="button" class="gz-j" data-gz="is:${esc(j.no)}"><span><b>${esc(ad(j.ad))}</b><small>${alt}</small></span>${sag}</button>`;
  const knDug=()=>I(A.du&&A.du!=='Dinliyorum'?'dur':'mik')+`<span>${A.du||'Konuş'}</span>`;
  const satirH=e=>`${e.s?`<p class="gz-so">${esc(e.s)}</p>`:''}${e.y||e.on?`<p class="${e.h?'gz-l':'gz-ce'}">${esc(e.y||e.on).replace(/\n/g,'<br>')}</p>${e.not?`<p class="gz-l">${esc(e.not)}</p>`:''}${(e.l||[]).map(no=>G.L.find(j=>j.no===no)).filter(Boolean).slice(0,8).map(j=>isDug(j,esc(ozetAlt(j)),`<em>${esc(sure(j,G.now))}</em>`)).join('')}`:''}`;
  const logH=()=>A.L.slice(-6).map(satirH).join('')+(A.not?`<p class="gz-l">${esc(A.not)}</p>`:'');
  function cizL(){const y=kok()?.querySelector('.gz-y');if(!y)return;y.innerHTML=logH();y.hidden=!y.innerHTML;const s=[...y.querySelectorAll('.gz-so')].at(-1);if(s&&A.du!=='Dinliyorum'){const q=s.getBoundingClientRect();if(q.top<70||q.top>innerHeight-220)s.scrollIntoView({block:'center'})}}
  const ozetAlt=j=>[okc(j)?'ÖKC':banka(j),tur(j),yer(j)].filter(Boolean).join(', ');
  const uyariN=g=>g.eksik.reduce((a,e)=>a+(+e.n||1),0)+g.randevu.length+g.sube.length+g.adres.length+g.ozel.length+(g.form?1:0);
  const anah=(k,ad,ic,a)=>`<button type="button" class="gz-t" data-gz="${k}" role="switch" aria-checked="${a}">${I(ic)}<span>${ad}</span><i></i></button>`;
  const asistanH=ek=>`<section class="gz-k gz-s" data-gs="asistan"><h3>Asistan</h3><div class="gz-y" aria-live="polite"${A.L.length?'':' hidden'}>${logH()}</div>${MIK&&D.f?`<button type="button" class="gz-kn" data-gz="mik" data-du="${A.du}">${knDug()}</button>`:''}
<div class="gz-i"><input type="text" maxlength="300" enterkeyhint="send" autocomplete="off" placeholder="Ya da yaz" aria-label="Asistana soru" value="${esc(S.q)}"><button type="button" class="gz-g" data-gz="sor">Sor</button></div>
<div class="gz-c">${[...HAZIR,...(ek.yakin?['En yakın iş hangisi?']:[])].map(s=>`<button type="button" data-gz="s:${esc(s)}">${esc(s)}</button>`).join('')}</div>${SES?anah('ses','Cevabı sesli söyle','ses',sesAcik()):''}${MIK&&D.f?anah('sohbet','Cevaptan sonra yine dinle','mik',sohbetAcik()):''}</section>`;
  // Yalnız asistan (menüdeki Asistan sayfası)
  function asistanSayfa(v,ek={}){H=ek;G=kur(v,Date.now(),ek);return`<div class="gz">${asistanH(ek).replace('<h3>Asistan</h3>','')}<p class="gz-l">Sorduğun şey ve iş listen şifreli olarak Mac'ine gider, cevabı oradaki Claude hesabın verir. Mac açık olmalı. Asistan iş kapatmaz, randevu girmez.</p></div>`}
  function html(v,ek={}){
    H=ek;const g=G=kur(v,Date.now(),ek);if(!g.L.length)return'<div class="gz"><div class="gz-k"><p>Üstünde açık iş görünmüyor. Liste gelince özet burada çıkar.</p></div></div>';
    const bol=(k,c,t,ic)=>`<section class="gz-k gz-c${c}" data-gs="${k}"><h3>${t}</h3>${ic}</section>`,r=[];
    if(g.eksik.length)r.push(bol('al','o','Yanına al',g.eksik.map(e=>`<div class="gz-a"><b>${+e.n||1}</b><span><strong>${esc(String(e.a).replace(/, depodan al$/,''))}</strong>${[depodan(e)?'Depodan al':'Yanında yok',e.L.length?adlar(e.L,3)+' için':'',e.y?'yerine '+e.y+' olur':''].filter(Boolean).map(esc).join(', ')}</span></div>`).join('')));
    else r.push(`<section class="gz-k gz-c${g.eski?'o':'m'}" data-gs="al"><h3>${g.eski==='yok'?'Stok listesi gelmedi':g.eski?'Stok listesi bir günden eski':'Cihaz, SIM ve adaptör tamam'}</h3>${g.eski?'<p class="gz-l">Eksik cihaz ve SIM\'i söyleyebilmem için stoku yenile.</p>':''}</section>`);
    if(g.randevu.length)r.push(bol('rnd','m','Randevu gir',g.randevu.map(j=>isDug(j,esc(ozetAlt(j)),`<em>${esc(j.rs?'En geç '+(gunFark(j.rs,g.now)?sure({se:j.rs,sa:1},g.now).toLocaleLowerCase('tr'):ss(j.rs)):sure(j,g.now))}</em>`)).join('')));
    if(g.sube.length)r.push(bol('sube','o','Cihazı bankadan al',g.sube.map(j=>isDug(j,esc(ozetAlt(j)))).join('')));
    if(g.adres.length)r.push(bol('adr','o','Açıklamada başka adres var',g.adres.map(j=>isDug(j,esc(notSoz(j.ac)))).join('')));
    if(g.ozel.length)r.push(bol('ozel','b','Açıklamadaki özel notlar',g.ozel.map(e=>`<div data-gs="ozel:${esc(e.j.no)}">${isDug(e.j,`<i>${esc(e.k.join(', '))}</i>${esc(notSoz(e.j.ac))}`)}</div>`).join('')));
    if(g.form)r.push(`<section class="gz-k gz-cr" data-gs="form"><h3>${g.form} servis formu eksik</h3></section>`);
    return`<div class="gz"><section class="gz-b" data-gs="bas"><div class="gz-n"><p><b>${g.n}</b>iş</p><p><b>${g.gunluk}</b>günlük</p><p><b>${g.proje}</b>projeli</p></div><p class="gz-l">${esc(g.tur.map(([t,n])=>n+' '+t).join(', '))}</p>${SES?`<button type="button" class="gz-d" data-gz="oku" aria-pressed="${!!S.oku}">${dugme()}</button>`:'<p class="gz-l">Bu tarayıcıda sesli okuma yok.</p>'}</section>
${asistanH(ek)}
<h2 class="gz-h">Çıkmadan önce</h2>${r.join('')}<h2 class="gz-h" data-gs="sira">Önem sırası</h2><section class="gz-k gz-o">${g.L.map((j,i)=>`<div data-gs="is:${esc(j.no)}"><u class="${j.se&&j.se<=g.now?'r':j.se&&gunFark(j.se,g.now)===0?'o':''}">${i+1}</u>${isDug(j,esc(ozetAlt(j)),`<em class="${j.se&&j.se<=g.now?'r':j.se&&gunFark(j.se,g.now)===0?'o':''}">${esc(sure(j,g.now)||'Süresiz')}</em>`)}</div>`).join('')}</section></div>`;
  }
  const CSS=`.gz{display:grid;gap:10px;min-width:0}.gz *{box-sizing:border-box}.gz p{margin:0}.gz button{cursor:pointer;text-align:left;-webkit-user-select:none;user-select:none}.gz svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.900;stroke-linecap:round;stroke-linejoin:round}
.gz-b,.gz-k{background:var(--k);border-radius:20px;padding:13px 14px;min-width:0;transition:box-shadow .2s}.gz-n{display:flex;gap:20px;align-items:baseline}.gz-n p{display:flex;align-items:baseline;gap:6px;font-size:15px;color:var(--s)}.gz-n b{font-size:25px;line-height:1;color:var(--t);font-variant-numeric:tabular-nums}.gz-n p:first-child{color:var(--t);font-size:19px;font-weight:650}.gz-n p:first-child b{font-size:46px;letter-spacing:-1px;color:var(--m)}
.gz-l{color:var(--s);font-size:13.500px;line-height:1.4}.gz-b .gz-l{margin-top:7px}.gz .gz-d{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:56px;margin-top:12px;border-radius:17px;background:var(--m);color:var(--md);font-size:18px;font-weight:720}.gz .gz-d[aria-pressed=true]{background:var(--k2);color:var(--t);box-shadow:inset 0 0 0 2px var(--m)}
.gz-i{display:flex;gap:7px}.gz-i input{flex:1;min-width:0;height:48px;padding:0 13px;border:1px solid var(--ln,var(--c));border-radius:14px;outline:0;background:var(--k2);color:var(--t);font:500 16px/1.2 inherit;font-size:16px;font-family:inherit}.gz-i input:focus{border-color:var(--m)}.gz-i input::placeholder{color:var(--s);opacity:1}.gz .gz-g{display:grid;place-items:center;min-width:48px;height:48px;border-radius:14px;background:var(--k2);color:var(--t);font-size:15px;font-weight:700;text-align:center;padding:0 12px}
.gz-c{display:flex;gap:7px;overflow-x:auto;margin:10px -14px 0;padding:0 14px;scrollbar-width:none}.gz-c::-webkit-scrollbar{display:none}.gz-c button{flex:none;min-height:40px;padding:0 13px;border-radius:20px;background:var(--k2);color:var(--t);font-size:14px;font-weight:600;white-space:nowrap}
.gz-y{display:grid;gap:7px;margin:9px 0 12px;font-size:16px;line-height:1.42;overflow-wrap:anywhere}.gz .gz-so{justify-self:end;max-width:86%;margin-top:5px;padding:8px 13px;border-radius:17px 17px 5px 17px;background:var(--k2)}.gz .gz-kn{--sv:0;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:62px;margin:10px 0;border-radius:19px;background:var(--m);color:var(--md);font-size:19px;font-weight:720}.gz-kn svg{width:25px;height:25px}.gz .gz-kn[data-du=Dinliyorum]{background:var(--r);color:#26100c;box-shadow:0 0 0 calc(2px + var(--sv)*12px) color-mix(in srgb,var(--r) 32%,transparent);transition:box-shadow .09s linear}.gz .gz-kn[data-du=Düşünüyor],.gz .gz-kn[data-du=Konuşuyor]{background:var(--k2);color:var(--t);box-shadow:inset 0 0 0 2px var(--m)}.gz .gz-t{display:flex;align-items:center;gap:9px;width:100%;min-height:44px;margin:6px 0 -7px;background:none;color:var(--s);font-size:14px}.gz-t span{flex:1}.gz-t i{width:44px;height:26px;border-radius:13px;background:var(--k2);box-shadow:inset 0 0 0 1px var(--ln,var(--c));position:relative}.gz-t i:after{content:'';position:absolute;left:4px;top:4px;width:18px;height:18px;border-radius:50%;background:var(--s);transition:transform .16s}.gz-t[aria-checked=true] i{background:var(--m)}.gz-t[aria-checked=true] i:after{transform:translateX(18px);background:var(--md)}
.gz-h{margin:10px 2px -1px;font-size:17px;font-weight:700;color:var(--t)}.gz h3{margin:0;font-size:15.500px;font-weight:700;line-height:1.3;color:var(--gr,var(--t))}.gz-co{--gr:var(--o)}.gz-cm{--gr:var(--m)}.gz-cr{--gr:var(--r)}.gz-cb{--gr:var(--b)}
.gz-a{display:flex;gap:12px;align-items:baseline;margin-top:9px;font-size:13.500px;line-height:1.4;color:var(--s)}.gz-a>b{min-width:24px;font-size:23px;line-height:1;color:var(--o);text-align:center;font-variant-numeric:tabular-nums}.gz-a strong{display:block;font-size:16px;font-weight:680;color:var(--t)}.gz-a span{min-width:0;overflow-wrap:anywhere}
.gz .gz-j{display:flex;align-items:center;gap:10px;width:100%;min-height:50px;padding:6px 0;background:none;color:var(--t);font-size:15.500px}.gz-j>span{flex:1;min-width:0}.gz-j b{display:block;font-weight:660;line-height:1.25;overflow-wrap:anywhere}.gz-j small{display:block;margin-top:2px;font-size:13.500px;line-height:1.38;color:var(--s);overflow-wrap:anywhere}.gz-j small i{display:block;font-style:normal;font-weight:650;color:var(--b)}.gz-j em{flex:none;max-width:104px;font-style:normal;font-size:13.500px;font-weight:650;text-align:right;color:var(--s)}.gz em.r{color:var(--r)}.gz em.o{color:var(--o)}
.gz-k .gz-j+.gz-j,.gz-k div[data-gs]+div[data-gs]{border-top:1px solid var(--ln,var(--c))}.gz-k>h3+*{margin-top:4px}.gz-k.gz-o{padding:4px 14px}.gz-k div[data-gs]{display:flex;align-items:center;gap:11px;border-radius:12px;transition:box-shadow .2s,background .2s}.gz u{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--k2);color:var(--t);font-size:14px;font-weight:720;text-decoration:none;font-variant-numeric:tabular-nums}.gz u.r{background:var(--r);color:#26100c}.gz u.o{background:var(--o);color:#2b1c00}
.gz section.gz-ok{box-shadow:inset 0 0 0 2px var(--m)}.gz-k div.gz-ok{background:color-mix(in srgb,var(--m) 17%,transparent);box-shadow:0 0 0 6px color-mix(in srgb,var(--m) 17%,transparent)}@media(prefers-reduced-motion:reduce){.gz *{transition:none!important}}`;
  // kok: olayların dinleneceği yer (panelde belge, Mozilla'da pencere). Bir yere bir kez bağlanır.
  const bagli=new WeakSet;
  function bagla(r,ac){
    K=r;S.ac=ac;clearTimeout(D.z);D.z=setTimeout(hazirla,300);if(bagli.has(r))return;bagli.add(r);
    r.addEventListener('click',e=>{const b=e.target.closest?.('[data-gz]');if(!b)return;const k=b.dataset.gz;
      if(k==='oku')S.oku?sus():oku(soz(G),1);else if(k==='sor')sor(kok().querySelector('input').value);else if(k==='mik')konus();else if(k.startsWith('s:'))sor(k.slice(2));else if(k==='ses'||k==='sohbet'){const a=!(k==='ses'?sesAcik():sohbetAcik());try{localStorage.setItem('ts-gun-'+k,a?'1':'0')}catch{}b.setAttribute('aria-checked',a);if(k==='ses'&&!a&&S.oku&&!S.k)sus()}else if(k.startsWith('is:')){sus();S.ac(k.slice(3))}});
    r.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest?.('.gz-i')&&e.target.tagName==='INPUT'){e.preventDefault();e.target.blur();sor(e.target.value)}});
    r.addEventListener('input',e=>{if(e.target.closest?.('.gz-i'))S.q=e.target.value});
  }
  if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S.oku)sus();kapatC()}});
  return{asistan:asistanSayfa,konus,mulaw,kaynak:f=>{D.f=f;D.gs=null},sesler,parca,kur,soz,cevap,html,uyariN,CSS,bagla,sus,oku:()=>{if(G)oku(soz(G),1)},_ad:ad,_ozel:ozel,_sure:sure,_yer:yer};
})();
