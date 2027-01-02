{
const $=(s,r=document)=>r.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const kay={al(k,b){try{return JSON.parse(localStorage.getItem(k))??b}catch{return b}},yaz(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
// Web sürümünde (web/web.js) bağlantı, ayar ve istekler tpWeb üzerinden gider; Claude'daki sayfada bu yoktur.
const WEB=self.tpWeb||null;
// Android'deki Mozilla'da Git'e basılan iş ya da yer: "ev", "isy", konumuyla gelen işaret "bul" (web/web.js). Bilgi henüz gelmediyse false döner, birkaç saniye yeniden denenir.
if(WEB)WEB.git=(no,sonHak)=>{
  if(no==='bul'&&WEB.yer&&V.ozet){const y=WEB.yer;WEB.yer=null;delete EVS.bul;BLN={a:+y.a,o:+y.o,ad:String(y.ad||'Yer işareti').slice(0,40),adr:String(y.adr||'').slice(0,80)}}
  const s=x=>String(x).replace(/^0+/,''),j=V.ozet&&(yerler().find(j=>j.no===no)||isler().find(j=>s(j.no)===s(no))),son=G[G.length-1];
  if(!j)return sonHak&&V.ozet?bildir(/^\d/.test(no)?'Mozilla\'dan gelen iş listede yok':'Bu yerin konumu panelde yok'):false;
  if(['gonder','tur','hedef','rnd','kap'].includes(son[0])||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||''))return bildir('Mozilla\'dan Git: '+j.ad);
  if(son[0]==='nav'&&son[1]===j.no&&j.yt!=='bul')return true;
  if(navVar()&&(yer(j)||WEB.burada))git('nav',j.no);else{git('is',j.no,son[0]==='nav');bildir('Yeri bilinmiyor, iş kartı açıldı')}
  return true;
};
// İş bildirimine dokunuldu (web/web.js `dokunulan`): iş kartı açılır, birkaç iş birlikteyse liste. Yeni işin bilgisi bildirimden birkaç saniye sonra gelebilir; liste açılır, iş gelince kartı açılır.
let bekIs=null;
if(WEB)WEB.is=(no,sonHak)=>{
  const s=x=>String(x).replace(/^0+/,''),j=no&&V.ozet&&isler().find(j=>s(j.no)===s(no));
  if(no&&!j&&!sonHak)return false;
  if(['gonder','tur','hedef','rnd','kap'].includes(G[G.length-1][0])||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'')){bildir(j?'Bildirimdeki iş: '+j.ad:'Yeni bildirim var');return true}
  if(j)git('is',j.no);else{git('isler');if(no){bekIs={no:s(no),t:Date.now()};bildir('İş bilgisi bekleniyor')}}
  return true;
};
function gelenIs(){
  if(!bekIs)return;const j=isler().find(j=>String(j.no).replace(/^0+/,'')===bekIs.no),son=G[G.length-1];
  if(Date.now()-bekIs.t>12e4||son[0]!=='isler'){bekIs=null;return}
  if(j){bekIs=null;git('is',j.no)}
}
// Panelin kendiliğinden yenilenmeyeceği işlem ekranları; alt ekranındayken de (hedef depo, stoktan seçme) sayılır. Cihaz seçimi kayıtlıdır, yazılanlar sıfırlanır.
const YARIM={gonder:'Cihazlar kalır, hedef depoyu yeniden seçersin',tur:'Cihazlar kalır, yeni türü yeniden seçersin',rnd:'Girdiğin randevu silinir',kap:'Kapatma için seçtiklerin silinir'},yarim=()=>YARIM[G.findLast(g=>Object.hasOwn(YARIM,g[0]))?.[0]]||'';
const ekranBos=()=>$('#yn').hidden&&$('#yp').hidden&&$('#mn').hidden&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'');
if(WEB)WEB.bekler=()=>!ekranBos()?'':yarim()||(G[G.length-1][0]==='harita'&&$('#har')?.hidden!==false?'h':'');
if(WEB)WEB.bos=()=>ekranBos()&&!yarim()&&!['harita','nav'].includes(G[G.length-1][0]);
// Ana ekrandan açılan iPhone uygulamasında bağlantı Safari'de açılsın; uygulama içi pencerede TeknoDesk oturumu ve betikler yoktur.
const FORM=(self.navigator?.standalone===true?'x-safari-':'')+'https://teknodesk.teknosergroup.com/TEKNODESK/SAPCONTENT/Forms/',LISTE=FORM+'SapIsEmriDownloadAndList.aspx?operationtype=POS',KOPRU='https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/TEKNOSER-Kopru.user.js';

/* ---- 01'den aynen: simge kuralı, banka ve cihaz adları. test/panel.test.cjs ikisini karşılaştırır. ---- */
const fold=s=>String(s||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const compact=s=>fold(s).replace(/[^a-z0-9]/g,'');
function listIcon(o){
  const type=compact(o.tip),bank=fold(o.mus).trim();
  if(o.pr)return 'country:#9c8b7c';
  if(/okc/.test(compact([o.tip,o.mus,o.mc].join(' '))))return 'atm:#ffbb00';
  if(/ariza|degisim|kurulum|ortakpos.*ilave/.test(type))return /^(?:zrt|ziraat)\b(?!\s*kat)/.test(bank)?'grass:#f56151':/^(?:fns|qnb|finans(?:bank)?)\b/.test(bank)?'banks:#9b50e5':
    /^(?:ykb|yapi\s*kredi)\b/.test(bank)?'school:#3d8af5':/kurulum|ilave/.test(type)?'mobile-phones:#50ba3d':'auto-parts:#ff8b52';
  return /gerialim|hurda/.test(type)?'trash:#69bfaa':'auto-parts:#ff8b52';
}
const BANKS={GAR:'Garanti BBVA',YKB:'Yapı Kredi',YK:'Yurtiçi Kargo',ZRT:'Ziraat Bankası',ZKTL:'Ziraat Katılım',HALK:'Halkbank',DNZ:'DenizBank',FNS:'QNB',ISB:'İş Bankası',TEB:'TEB',ALBT:'Albaraka Türk',KVT:'Kuveyt Türk',VAKTL:'Vakıf Katılım',VAK:'VakıfBank',INGB:'ING',ENP:'Enpara',SEK:'Şekerbank',TFKB:'Türkiye Finans',AKB:'Akbank',OKC:'ÖKC'};
const COLOR={GAR:'#08724b',YKB:'#074593',YK:'#0072aa',DNZ:'#0063a3',ZRT:'#b71933',ZKTL:'#8e1b2e',HALK:'#00658c',ISB:'#124886',FNS:'#703578',TEB:'#007354',ALBT:'#00736c',KVT:'#006558',VAKTL:'#25477b',VAK:'#ffcb29',INGB:'#af4600',ENP:'#6a2aa8',SEK:'#2b752f',TFKB:'#1f6f43',AKB:'#bd1226',OKC:'#3d5560',DEPO:'#7a4b00'};
const DEVICES={MOVE3500:['Move/3500','m'],DESK3500:['Desk/3500','s'],DESK2600:['Desk/2600','s'],ICT250:['iCT250','s'],ICT220:['iCT220','s'],IWL250:['iWL250','m'],IWL220:['iWL220','m'],DX4000:['Axium DX4000','s'],DX8000:['Axium DX8000','m'],
  V240M:['V240m','m'],V400C:['V400c','s'],V660:['V660p','m'],T650:['T650p','m'],675:['VX 675','m'],520:['VX 520','s'],N910:['Hugin N910','m'],N86:['Nexgo N86','m'],S920:['PAX S920','m'],D230:['PAX D230','m'],A80:['PAX A80','s'],A910:['PAX A910','m'],A910S:['PAX A910S','m'],P3:['Sunmi P3','m'],
  IDE280:['Ingenico iDE280','s',1],T3004G:['Hugin T300 4G','m',1],A910SF:['PAX A910SF','m',1],MOVE5000F:['Move/5000F','m',1]};
const ADAPTER={M240M:'V240M',V660P:'V660',SUNMI:'P3'};
function parse(code){
  const up=fold(code).toUpperCase().replace(/VAK(?:IF)?[ _-]+KATILIM$/, 'VAKTL');let t=up.split(/[^A-Z0-9]+/).filter(Boolean);
  const okc=t.includes('OKC'),last=t[t.length-1];
  let bank=okc?'OKC':/^(VKT|VAKKATILIM|VAKIFKATILIM)$/.test(last)?'VAKTL':/^(VKF|VAKIFBANK)$/.test(last)?'VAK':BANKS[last]?last:'';
  if(/^GSM|^SIM/.test(up))return {bank,model:'',sim:true};
  if(t.includes('ADP')){const a=t.filter(x=>!/^(ADP|ORT|ING|VERF?|PAX|HUG|NEX)$/.test(x)).join('');return {bank,model:'',sim:false,adp:ADAPTER[a]||a};}
  if(t.includes('MB')||/PIN|MAGIC|TEST|TLF|YAZ|ADP|KABL|KILIF|KIT|RULO|SIM/.test(up))return {bank,model:'',sim:false};
  if(okc){t=t.filter(x=>x!=='OKC');if(t.length>1)t.pop();}else if(bank)t.pop();
  const m=t.filter(x=>!/^(ING|VER|PAX|HUG|NEX|SAMS|URV|SUN|SUNMI|CTLS|CLS|TE?MZS|TMSZ|CONT|GEM|GEMCLS|AND\d*|IP)$/.test(x)).join('')
    .replace(/^(?:ING|VER|PAX|HUG|NEX|SUNMI)(?=[A-Z0-9]{3})/,'').replace(/GEM$/,'').replace(/^DSK/,'DESK').replace(/^([VT]\d{3})P$/,'$1');
  return {bank,model:m,sim:false};
}
const CLIENT=[[/^gar/,'GAR'],[/^(ykb|yapikredi)/,'YKB'],[/^(zkb|zktl|ziraatkat)/,'ZKTL'],[/^(zrt|ziraat)/,'ZRT'],[/^(halk|hlk|hlb)/,'HALK'],[/^(den|dnz)/,'DNZ'],[/^(fns|qnb|finansbank)/,'FNS'],[/^(isb|isbank|tib)/,'ISB'],[/^teb/,'TEB'],[/^alb/,'ALBT'],[/^(kvt|kuv)/,'KVT'],[/^(vkt|vaktl|vak(?:if)?kat)/,'VAKTL'],[/^(vak|vkf)/,'VAK'],[/^ing(bank)?$/,'INGB'],[/^enp/,'ENP'],[/^sek/,'SEK'],[/^tf/,'TFKB'],[/^akb/,'AKB'],[/okc|ingeni|techpos/,'OKC']];
// Banka IP ve port tablosu: 01'deki IP düğmesinin tablosuyla birebir aynıdır (panel.test.cjs farkı yakalar).
const TS_BANK_IP=[
  ['garanti|^gar','Garanti BBVA',{r:'#08724b',m:'010.024.160.151:8351',s:'194.029.211.040:8501',x:[['Destek','444 0 339']]}],
  ['yapikredi|^ykb|^yapi','Yapı Kredi',{r:'#074593',m:'192.168.202.199:4153',s:'193.254.228.149:4153',x:[['APN','ORTAKPOS'],['Saha kodu','73'],['Destek','0850 222 04 48']]}],
  ['ziraat(?!kat)|^zrt','Ziraat Bankası',{r:'#b71933',m:'002.071.051.066:25252',s:'195.177.206.034:42007',x:[['APN','ORTAKPOS'],['APN','ZIRAAT'],['Firma kodu','11111'],['Destek','0850 202 35 00']]}],
  ['isbank|^is$|^isb','İş Bankası',{r:'#124886',m:'010.200.040.075:7000',s:'213.161.144.089:7000',get x(){const d=new Date();return [['Yılın günü',String((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5)],['APN','isbank'],['APN','isbankgprs'],['Saha kodu','77'],['Destek','0850 724 7 767']]}}],
  ['halk|^hlb|^hlk','Halkbank',{r:'#00658c',m:'192.168.048.247:25252',s:'193.108.213.169:12345',x:[['APN','HALKBANK'],['APN','ORTAKPOS'],['Firma kodu','88889'],['Destek','0212 365 75 85']]}],
  ['deniz|^dnz|^den','DenizBank',{r:'#0063a3',m:'010.000.002.192:25252',s:'093.094.192.082:33270',x:[['APN','DENIZBANK'],['APN','ORTAKPOS'],['Destek','0850 222 08 02']]}],
  ['^teb','TEB',{r:'#007354',t:[['Turkcell','172.019.002.011:25252'],['Vodafone','172.019.002.015:25252'],['T. Telekom','172.019.002.012:25252']],s:'213.148.068.025:26262',x:[['Turkcell APN','TCTEBPOS'],['Vodafone APN','VDFNTEBPOS'],['T. Telekom APN','TEB'],['Hugin mobil port','5003'],['Hugin Wi-Fi','176.235.246.074:6082'],['Firma kodu','3'],['Destek','0216 635 65 12']]}],
  ['akbank|^akb','Akbank',{r:'#bd1226',m:'010.129.000.024:26002',s:'217.169.192.099:26090',x:[['APN','ORTAKPOS'],['Saha kodu','04'],['Kısayol:','25-AY-GÜN-767'],['Destek','444 28 28']]}],
  ['qnb|finansbank|^fns','QNB',{r:'#703578',m:'010.081.060.154:25252',s:'062.108.064.138:23232',x:[['APN','ORTAKPOS'],['Destek','0850 222 19 00']]}],
  ['kuveyt|^kvt|^kuv','Kuveyt Türk',{r:'#006558',m:'192.168.255.240:25252',s:'091.208.199.083:12345',x:[['APN','kuveytturk'],['APN','ORTAKPOS'],['Banka kodu','9999'],['Destek','444 0 123']]}],
  ['enpara|^enp','Enpara',{r:'#6a2aa8',m:'010.144.058.098:25252',s:'062.108.090.118:23232',x:[['Turkcell APN','tcelenpos'],['Vodafone APN','vdfenpos'],['T. Telekom APN','ttenpos']]}],
  ['ziraatkat|zktl|^zkb','Ziraat Katılım',{r:'#8e1b2e',m:'172.017.001.200:7557',s:'185.188.039.026:7777'}],
  ['vak(?:if)?kat|vaktl|^vkt','Vakıf Katılım',{r:'#25477b',m:'185.152.021.249:2324',s:'185.188.039.026:7777'}],
  ['turkiyefinans|^tf','Türkiye Finans',{r:'#1f6f43',m:'192.168.001.003:7777',s:'077.072.184.061:8888',x:[['NII','997']]}],
  ['vakif(?!kat)|^vkf|^vak$','VakıfBank',{r:'#ffcb29',m:'172.031.040.020:25252',s:'195.142.246.030:23232',x:[['APN','VAKIFBANK'],['Turkcell APN','VAKIF'],['Destek','0216 724 34 34']]}],
  ['seker|^sek','Şekerbank',{r:'#2b752f',m:'010.001.003.016:16000',s:'195.155.177.100:16000',x:[['Eski sabit','091.235.105.100:16000'],['APN','sekerpos'],['NII','0003']]}],
  ['albaraka|^alb','Albaraka Türk',{r:'#00736c',t:[['Parametre','193.037.135.033:8888'],['Yetki','193.037.135.033:8860']],x:[['APN','ALBPOS'],['Destek','0850 444 5 666']]}],
  ['^ing(b|bank)?$','ING',{r:'#af4600',m:'010.110.105.206:9998',s:'085.158.100.253:9999',x:[['APN','INGPOS'],['NII','0444'],['Eski NII','997'],['Destek','0850 222 0 767']]}]
];
const TS_DEV_TYPE={DX4000:'s',DESK3500:'s',DESK2600:'s',DSK2600:'s',DSK3500:'s',DSK:'s',DESK:'s',ICT250:'s',ICT2:'s',V400C:'s',VX520:'s',VX820:'s',MOVE3500:'m',MOVE5000:'m',MOVE:'m',IWL:'m',V240M:'m',T650P:'m',V660P:'m',VX675:'m',VX680:'m',N910:'m',N86:'m',PAXD230:'m',D230:'m',PAXS920:'m',S920:'m',A910:'m',A920:'m',SUNMIP3:'m',T650:'m',V660:'m',A80:'s',VER_675:'m',VER_520:'s'};
/* ---- 01'den alınan bölüm bitti ---- */

const cihaz=m=>(DEVICES[m]||DEVICES[Object.keys(DEVICES).find(k=>m.length>2&&k.startsWith(m))])?.[0]||m;
const KISA={GAR:'Garanti',YKB:'YKB',ZRT:'Ziraat',DNZ:'Deniz',ISB:'İş Bank',ALBT:'Albaraka',KVT:'Kuveyt',VAKTL:'Vakıf Kat.',ZKTL:'Ziraat Kat.',TFKB:'T. Finans',SEK:'Şeker'},MARKA={ING:'Ingenico',HUG:'Hugin',PAX:'PAX',VER:'Verifone'};
function simAd(k,kisa){
  const p=parse(k),t=String(k).toUpperCase().split('_'),son=t[t.length-1];
  if(p.bank==='OKC')return 'ÖKC '+(MARKA[son]||son);
  return (kisa&&KISA[p.bank]||BANKS[p.bank]||son)+(t.includes('AND')?' Android':'');
}
const renk=k=>COLOR[parse(k).bank]||'#4d6470';

/* ---- çizim parçaları ---- */
const P={yeni:'<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9zM18.5 16v4M16.5 18h4"/>',ahize:'<path d="M7 3H4a2 2 0 0 0-2 2c1 9 8 16 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a16 16 0 0 1-7-7l2-2z"/>',yenile:'<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>',okut:'<path d="M3 8V5a1 1 0 0 1 1-1h3M17 4h3a1 1 0 0 1 1 1v3M21 16v3a1 1 0 0 1-1 1h-3M7 20H4a1 1 0 0 1-1-1v-3M7 8.500v7M10.500 8.500v7M13.500 8.500v7M17 8.500v7"/>',cikan:'<path d="M6 15 17 4M9 4h8v8M4 20h16"/>',mik:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',oku:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',kyt:'<path d="M7 4h10v16l-5-4-5 4z"/>',takvim:'<rect x="4" y="5.500" width="16" height="15" rx="3"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',ag:'<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3.200 2.400 3.200 14.600 0 17M12 3.500c-3.200 2.400-3.200 14.600 0 17"/>',zil:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',ayar:'<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',map:'<path d="M9 4 3 6.500v13L9 17l6 3 6-2.500v-13L15 7zM9 4v13M15 7v13"/>',bar:'<path d="M4 6v12M7.500 6v12M10 6v12M14 6v12M16.500 6v12M20 6v12"/>',home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',banka:'<path d="M4 9.500 12 5l8 4.500zM6 12.500v4.500M10 12.500v4.500M14 12.500v4.500M18 12.500v4.500M4 20h16"/>',bag:'<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>',go:'<path d="m9 6 6 6-6 6"/>',geri:'<path d="m15 6-6 6 6 6"/>',nav:'<path d="M20 4 4 11l7 2 2 7z"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',dis:'<path d="M14 5h5v5M19 5l-8 8M11 6H6v12h12v-5"/>',arti:'<path d="M12 5v14M5 12h14"/>',eksi:'<path d="M5 12h14"/>',menu:'<path d="M4 9h16M4 15h10"/>',ara:'<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',kopya:'<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>',igne:'<path d="M12 21s-7-6.500-7-11.500a7 7 0 0 1 14 0C19 14.500 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',simsek:'<path d="M13 3 5.500 13.500H11L10 21l8.500-10.500H13z"/>',tik:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',graf:'<path d="M5 20v-7M12 20V5M19 20v-10"/>',kutu:'<path d="M4 8 12 4l8 4v8.500L12 20l-8-3.500zM4 8l8 4 8-4M12 12v8"/>',eksik:'<path d="M12 4 3 19h18zM12 10v4M12 16.500h.01"/>',cevir:'<path d="M4 9h13l-3.500-3.500M20 15H7l3.500 3.500"/>',kamyon:'<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7.500" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>',ben:'<circle cx="12" cy="12" r="3.500"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>',sig:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'};
const I=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
// Simgenin iç rengi: ÖKC'nin sarı zemininde koyu (01 ICI ile aynı).
const ICI=ad=>ad==='atm'?'#2b2410':'#fff';
// İğne: ucu (13,32.5). Yeri kesin olmayan işin kenarı kesik çizgili.
function igne(j,kesin=true){
  if(j.ev){const[z,c]=j.yt==='im'?['#3a2a52','#dcc2ff']:['#0f3d31','#9be7c4'];return `<path d="M13 32.5 7 23.400a12 12 0 1 1 12 0z" fill="${z}" stroke="${c}" stroke-width="1.800"${kesin?'':' stroke-dasharray="3 2.4"'}/>${j.yt==='im'?`<path d="m13 5.400 2.100 4.500 4.900.6-3.600 3.400.9 4.900-4.300-2.400-4.300 2.400.9-4.900L6 10.500l4.900-.6z" fill="${c}"/>`:j.yt==='bul'?`<circle cx="13" cy="12" r="4.600" fill="${c}"/>`:j.yt==='isy'?`<path d="M10.300 9V7.400h5.400V9" fill="none" stroke="${c}" stroke-width="1.700"/><path d="M6.800 9h12.400v3.400H6.800zM6.800 13.500h4.900v1.200h2.600v-1.200h4.900v4.100H6.800z" fill="${c}"/>`:`<path d="M13 5.800 6.600 11.400h1.700v5.800h3.300v-3.600h2.800v3.600h3.300v-5.800h1.700z" fill="${c}"/>`}`}
  const[ad,c]=listIcon(j).split(':');
  return `<path class="${kesin?'':'ks'}" d="M13 32.500 7 23.400a12 12 0 1 1 12 0z" fill="${c}" stroke="#fff" stroke-width="1.600"/><g fill="${ICI(ad)}" transform="translate(5.800 5.800) scale(.6)">${(SIMGE[ad]||[]).map(([d,e])=>`<path${e?' fill-rule="evenodd"':''} d="${d}"/>`).join('')}</g>`;
}
// İş kartındaki daire: iğnenin simgesi. QNB ve Yapı Kredi'nin kurulum ve arızasında bankanın logosu, gerialımda herkesinki gibi gerialım simgesi (kullanıcı isteği, 2026-12-27). Logo çizimi 01'dekiyle aynıdır.
const KART_LOGO={banks:'<circle cx="13" cy="13" r="13" fill="#fff"/><g transform="translate(3.6 3.6) scale(.0415)"><path fill="#00569a" d="m9.2 226.1c0-7.3 0.6-14.5 1.9-22.1h103.1l-79.2-79.3c6.4-13.2 15.4-26.3 26.2-39.5l120.4 120.4c5.6 5.6 8.4 13.1 8.4 20.5 0 7.3-2.8 14.7-8.4 20.3l-120.4 120.5c-10.8-13.2-19.8-26.4-26.2-39.5l79.2-79.3h-103.1c-1.3-7.6-1.9-14.9-1.9-22z"/><path fill="#9c1a48" d="m226.4 8.7c7.2 0 14.5 0.6 22 1.9v103.2l79.3-79.4c13.2 6.4 26.3 15.5 39.5 26.4l-120.4 120.4c-5.6 5.6-13 8.4-20.4 8.4-7.4 0-14.8-2.8-20.3-8.4l-120.4-120.4c13.1-10.9 26.3-20 39.5-26.4l79.2 79.4v-103.2c7.5-1.3 14.9-1.9 22-1.9z"/><path fill="#00569a" d="m443.6 226.1c0 7.1-0.6 14.4-1.8 22h-103.1l79.2 79.3c-6.4 13.1-15.5 26.3-26.3 39.5l-120.4-120.5c-5.5-5.6-8.4-13-8.4-20.3 0-7.4 2.9-14.9 8.4-20.5l120.4-120.4c10.8 13.2 19.9 26.3 26.3 39.5l-79.2 79.3h103.1c1.2 7.6 1.8 14.8 1.8 22.1z"/><path fill="#006cbc" d="m226.4 443.3c-7.1 0.1-14.5-0.5-22-1.8v-103.2l-79.2 79.3c-13.2-6.4-26.4-15.4-39.5-26.3l120.4-120.4c5.5-5.7 12.9-8.4 20.3-8.4 7.4 0 14.8 2.7 20.4 8.4l120.4 120.4c-13.2 10.9-26.3 19.9-39.5 26.3l-79.3-79.3v103.2c-7.5 1.3-14.8 1.9-22 1.8z"/></g>',school:'<circle cx="13" cy="13" r="13" fill="#004587"/><path fill="#fff" transform="translate(3 7.900) scale(.302)" d="M65.46 10.928C61.861.6 51.571.029 50.515 0a18.918 18.918 0 0 0-13.557 5.295 24.157 24.157 0 0 0-3.843 4.773 24.089 24.089 0 0 0-3.834-4.773A18.936 18.936 0 0 0 15.715 0C14.662.029 4.371.6.782 10.928a15.679 15.679 0 0 0 .919 12c1.9 4.059 6.426 7.369 11.2 7.034a9.8 9.8 0 0 0 8.657-5.838 8.442 8.442 0 0 0-1.9-9.3 3.388 3.388 0 0 1-.587 2.545 3.763 3.763 0 0 1-4.6 1.24 3.057 3.057 0 0 1-2-3.356 3.574 3.574 0 0 1 2.21-2.748c2.093-.906 4.02-.446 5.908 1.351 3.08 3.448 3.442 8.673 4.909 12.639 1.038 3.264 2.682 6.1 6.279 6.915a5.88 5.88 0 0 0 1.341.145 5.785 5.785 0 0 0 1.339-.145c3.6-.812 5.243-3.651 6.281-6.915 1.466-3.966 1.828-9.191 4.919-12.639 1.878-1.8 3.805-2.257 5.9-1.351a3.571 3.571 0 0 1 2.21 2.748 3.045 3.045 0 0 1-2.006 3.356 3.768 3.768 0 0 1-4.6-1.24 3.382 3.382 0 0 1-.587-2.545 8.476 8.476 0 0 0-1.9 9.3 9.8 9.8 0 0 0 8.656 5.838c4.774.335 9.3-2.975 11.2-7.034a15.685 15.685 0 0 0 .931-12m-7.268 12.321a7.027 7.027 0 0 1-7.453 1.419 5.064 5.064 0 0 1-2.769-3.2c1.986 1.974 5.565 2.982 8.853-.479 0 0 3.072-2.848 1.33-8.214-.87-2.655-4.118-4.863-6.828-5.137a10.327 10.327 0 0 0-10.474 4.416c-3.11 4.8-3.5 10.14-5.752 15.478a2.222 2.222 0 0 1-3.969 0c-2.249-5.338-2.641-10.681-5.75-15.478A10.322 10.322 0 0 0 14.9 7.637c-2.7.274-5.955 2.482-6.828 5.137-1.74 5.366 1.331 8.214 1.331 8.214 3.287 3.462 6.866 2.453 8.862.479a5.1 5.1 0 0 1-2.779 3.2 7.026 7.026 0 0 1-7.452-1.419A10.342 10.342 0 0 1 5.6 12.165c1.55-4.591 6.194-6.895 9.891-7.185 4.372-.385 10.407 2.3 12.823 6.872.558 1.057 1.741 3.785 1.741 3.785h6.132s1.174-2.728 1.74-3.785C40.332 7.278 46.367 4.6 50.74 4.98c3.7.29 8.342 2.594 9.885 7.185a10.322 10.322 0 0 1-2.433 11.084"/>'};
// Ortak POS işareti 01'deki ORTAK_IM ile aynıdır (kullanıcı seçimi B, 2026-12-28).
const ORTAK_IM='<g class="k-ort"><circle cx="23.1" cy="22.4" r="7.9" style="fill:var(--ortc,#2b2d31)"/><circle cx="23.1" cy="22.4" r="7.2" style="fill:var(--r2t,#ded3ff)"/><g transform="translate(18.4 17.7) scale(.5875)" style="fill:none;stroke:var(--r2,#3b2a7a);stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round"><rect x="1.5" y="4.8" width="9" height="6.800" rx="1.5"/><path d="M5 2.600h8a1.500 1.500 0 0 1 1.500 1.500v5"/></g></g>';
const daire=j=>{const[ad,c]=listIcon(j).split(':');return `<svg class="kdi" viewBox="0 0 26 26" ${j.op?'role="img" aria-label="Ortak POS"><title>Ortak POS</title>':'aria-hidden="true">'}${KART_LOGO[ad]||`<circle cx="13" cy="13" r="13" fill="${c}"/><g fill="${ICI(ad)}" transform="translate(5.800 5.800) scale(.6)">${(SIMGE[ad]||[]).map(([d,e])=>`<path${e?' fill-rule="evenodd"':''} d="${d}"/>`).join('')}</g>`}${j.op?ORTAK_IM:''}</svg>`};
const pin=j=>`<svg class="pn" viewBox="-1 -1 28 35" aria-hidden="true">${igne(j,yer(j)?.k!==false)}</svg>`;
// Code 128: çift rakamlar C kümesiyle yazılır, çubuklar kalınlaşır ve ekrandan daha kolay okunur.
const W='212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,114131,311141,411131,211412,211214,211232'.split(','),SON='2331112';
function kod128(t){
  let v;
  if(/^\d{4,}$/.test(t)){v=[105];const e=t.length-t.length%2;for(let i=0;i<e;i+=2)v.push(+t.slice(i,i+2));if(t.length%2)v.push(100,t.charCodeAt(t.length-1)-32)}
  else v=[104,...[...t].map(c=>c.charCodeAt(0)-32)];
  v.push(v.reduce((a,x,i)=>a+x*(i||1),0)%103);
  let x=10,r='';for(const p of [...v.map(k=>W[k]),SON])[...p].forEach((d,i)=>{if(i%2===0)r+=`<rect x="${x}" width="${d}" height="60"/>`;x+=+d});
  return{r,n:x+10};
}
// Her çubuk tam piksele otursun diye genişlik ekran pikselinin katı seçilir.
function barkod(t,en){
  const b=kod128(t),dp=self.devicePixelRatio||1,m=Math.max(1/dp,Math.floor(en/b.n*dp)/dp);
  return `<svg viewBox="0 0 ${b.n} 60" width="${b.n*m}" preserveAspectRatio="none" shape-rendering="crispEdges" role="img" aria-label="${esc(t)} barkodu">${b.r}</svg>`;
}

/* ---- zaman ---- */
const DK=6e4,saat=t=>new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
const gunNo=t=>{const d=new Date(t);return Math.round(new Date(d.getFullYear(),d.getMonth(),d.getDate(),12)/864e5)};
const gun=t=>{const f=gunNo(t)-gunNo(Date.now());return f===0?'Bugün':f===1?'Yarın':f===-1?'Dün':new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short'})};
const once=t=>{const d=Math.max(0,Math.round((Date.now()-t)/DK));return d<2?'az önce':d<60?d+' dk önce':d<1440?Math.floor(d/60)+' sa önce':gun(t)};
const slaYazi=j=>!j.se?'SLA yok':(gun(j.se)==='Bugün'&&j.sa?'':gun(j.se)+' ')+(j.sa?saat(j.se):'gün sonu');
// Son 2 saat turuncu, son 30 dakika kırmızı (iş haritasıyla aynı).
function kalan(j){
  const d=j.se-Date.now(),dk=Math.ceil(d/DK);
  if(!j.se)return['','',''];
  if(d<=0)return['Doldu','','kr g'];
  if(!j.sa||dk>=1440)return[gun(j.se),'','g'];
  return dk<60?[dk,'dk',dk<=10?'kr':'']:[Math.floor(dk/60)+':'+String(dk%60).padStart(2,'0'),'sa',''];
}
const kalanH=j=>{const[a,b,c]=kalan(j);return`<span class="cd ${c}" data-kalan="${esc(j.no)}"><b>${esc(a)}</b> ${b}</span>`};
const kalanS=j=>{const[a,b,c]=kalan(j);return[a+(b?' '+b:''),c.includes('kr')?'re':j.sa&&{tur:'or',sar:'sri'}[acil(j)]||'']};

/* ---- veri ---- */
let V={},hal='bekle',G=['panel'],secim={},db=null;
const D=()=>V.ozet||{},isler=()=>D().isler||[],bul=no=>yerler().find(j=>j.no===no)||isler().find(j=>j.no===no);
// İş olmayan yerler (ev:1), listelere ve sayılara girmez. yt: ev ve isy (iş yeri) koda yazılmaz, yalnız şifreli notla gelir (ozet.ev, ozet.isy); im haritaya basılı tutunca konan işarettir, yalnız bu telefonda durur.
// m: kapının yeri kesin değil. Dizi yalnız içindekiler değişince yenilenir.
let ISR=(L=>Array.isArray(L)?L.filter(i=>i?.i&&+i.a&&+i.o):[])(kay.al('ts-isaret',[])),yrE,yrY,yrI,yrB,yrT,yrL=[],BLN=null,TSL=null; // BLN: haritada aranıp bulunan yer. TSL: basılı tutulan, daha kaydedilmemiş yer işareti. İkisi de yalnız bellekte durur
const yerYap=(yt,no,ad,e,adr='')=>({no,ev:1,yt,ad,tip:'',mus:'',adr,ilce:'',a:+e.a,o:+e.o,m:e.m?1:0,w:[]});
function yerler(){
  const{ev,isy}=D();if(ev!==yrE||isy!==yrY||ISR!==yrI||BLN!==yrB||TSL!==yrT){yrT=TSL;yrE=ev;yrY=isy;yrI=ISR;yrB=BLN;yrL=[['ev','Ev',ev],['isy','İş yerim',isy]].filter(e=>e[2]?.a&&e[2].o).map(([k,ad,e])=>yerYap(k,k,ad,e)).concat((TSL?[...ISR,TSL]:ISR).map(i=>yerYap('im',i.i,i.ad||i.s||'Yer işareti',i,i.s||''))).concat(BLN?[yerYap('bul','bul',BLN.ad,BLN,BLN.adr)]:[])}
  return yrL;
}
const yerBul=q=>{const n=nrm(q).trim();return n?yerler().filter(j=>j.yt==='bul'||j.no===TSL?.i?0:j.yt==='ev'?/^ev(e|i|im|ime|imiz|de)?$/.test(n):j.yt==='isy'?/^(is|ofis|is ?yer(i|im|ime|imiz))$/.test(n):n.length>1&&(nrm(j.ad+' '+j.adr).includes(n)||/^(yer )?isaret(i|im|ler|lerim)?$/.test(n))).slice(0,6):[]};
const say=k=>Number(D().say?.[k])||0;
// Örnek verinin saatleri her açılışta bugüne kaydırılır; gerçek veriye dokunulmaz.
function ornek(o){
  const f=Date.now()-o.t0;
  return{...o,isler:o.isler.map(j=>({...j,se:j.se&&j.se+f,rs:j.rs&&j.rs+f,ss:j.ss&&j.ss+f})),kapanan:o.kapanan.map(k=>({...k,t:k.t+f})),hafta:o.hafta.map((h,i)=>({...h,g:new Date(Date.now()-(6-i)*864e5).toLocaleDateString('sv-SE')}))};
}
const gizli=()=>{const g=kay.al('ts-sim-gizli',{}),s=Date.now()-7*864e5;return Object.fromEntries(Object.entries(g).filter(e=>e[1]>s))};
const simler=()=>{const g=gizli();return(V.stok?.sim||[]).map(x=>({k:String(x.k),s:(x.s||[]).filter(n=>!g[n])})).filter(x=>x.s.length).sort((a,b)=>b.s.length-a.s.length)};
function stok(){
  const r={cihaz:{},adp:{},diger:{}};
  for(const[k,n]of Object.entries(V.stok?.stok?.k||{})){
    const p=parse(k);if(p.sim)continue;
    const[g,ad]=p.adp?['adp',cihaz(p.adp)]:p.model?['cihaz',cihaz(p.model)]:['diger',k.replace(/_/g,' ')],x=r[g][ad]??={n:[0,0,0],b:{}};
    n.forEach((v,i)=>x.n[i]+=v);if(p.bank&&g==='cihaz'&&n[0])x.b[p.bank]=(x.b[p.bank]||0)+n[0];
  }
  return r;
}
const topla=(g,i=0)=>Object.values(g).reduce((a,x)=>a+x.n[i],0);
function uyarilar(){
  const L=isler(),now=Date.now(),w=x=>L.filter(j=>j.w?.includes(x)),e=D().eksik||[];
  return[['doldu','SLA doldu',L.filter(j=>j.se&&j.se<=now)],['az','Süresi az kalan',L.filter(j=>j.sa&&j.se>now&&j.se-now<=A.esik*DK)],['randevu','Randevu önerisi',w('randevu')],['banka','Bankadan alınacak',L.filter(j=>j.su)],['adres','Farklı adres',w('adres')],
    ['form','Servis formu eksik',Number(D().say?.form)||0],['oncelik','QNB, YKB Kurulum',L.filter(j=>j.w?.includes('qnb')||j.w?.includes('ykb'))],['malzeme','Eksik malzeme',e],['depo','Depoya verilecek cihaz',depo().length]].filter(x=>uyAc(x[0])).map(([k,t,l])=>({k,c:UY[k][0],t,l:Array.isArray(l)?l:[],n:Array.isArray(l)?l.length:l})).filter(u=>u.n);
}

/* ---- stok: seri numaralı cihazlar (09 panel.py envanter) ---- */
const DURUM=[['Sağlam','mi','m'],['Şüpheli','or','o'],['Arızalı','re','k']];
let envKaynak=null,envListe=[];
function env(){ // stok değişmedikçe yeniden ayrıştırılmaz
  const e=V.stok?.env;if(e===envKaynak)return envListe;envKaynak=e;
  const K=(e?.kod||[]).map(String).map(k=>{const p=parse(k);return{k,b:p.bank,tur:p.sim?'sim':p.model?'cihaz':'diger',ad:p.sim?'SIM '+simAd(k):p.adp?cihaz(p.adp)+' adaptör':p.model?cihaz(p.model):k.replace(/_/g,' ')}});
  return envListe=(e?.l||[]).map(x=>{const[s,k,d,al,once]=String(x).split('|');return K[+k]&&s?{s,...K[+k],d:DURUM[+d]?+d:0,al:(+al||0)*1000,once:(+once||0)*1000}:null}).filter(Boolean);
}
const cihazBul=s=>env().find(c=>c.s===s);
// Alınma günü: 05 stokDefter ile aynı hesap. [en yakın, en uzak] kaç gün önce.
function yas(r){
  if(!r?.al)return null;
  const once=t=>gunNo(Date.now())-gunNo(t),ayni=r.once&&gunNo(r.once)===gunNo(r.al),yakin=once(!ayni&&new Date(r.al).getHours()<9?r.al-864e5:r.al);
  return[yakin,r.once?Math.max(yakin,once(r.once)):Infinity];
}
function yasYazi(y){
  if(!y)return'Alındığı gün bilinmiyor';const[a,b]=y;
  if(b===Infinity)return a?'En az '+a+' gündür sende':'Alındığı gün bilinmiyor';
  if(a===b)return a===0?'Bugün alındı':a===1?'Dün alındı':a+' gün önce alındı';
  return a===0&&b===1?'Dün ya da bugün alındı':a+'-'+b+' gün önce alındı';
}
const yasGrup=y=>!y?'':y[0]>=2?'eski':y[0]===1||y[1]!==Infinity&&y[1]>0?'dun':'';
const depo=()=>env().filter(c=>c.d>0&&!gitti(c.s)),seriH=s=>`<span class="sr">${esc(s.slice(0,-3))}<b>${esc(s.slice(-3))}</b></span>`;
// Bankanın rozeti: önce müşteri adı, yoksa cihaz kodu (01 CLIENT ve COLOR)
const bankaKod=j=>{const m=compact(j.mus),b=CLIENT.find(c=>c[0].test(m))?.[1];return b||parse(j.mc).bank};
// Yurtiçi Kargo kendi renkleriyle: beyaz zeminde "Yurtiçi" mavi, "Kargo" turuncu.
const rozetB=(b,ad)=>b==='YK'?'<span class="rz yik">Yurtiçi&nbsp;<i>Kargo</i></span>':b||ad?`<span class="rz" style="background:${COLOR[b]||'#4d6470'};color:${b==='VAK'?'#2a2000':'#fff'}">${esc(ad||BANKS[b])}</span>`:'';
const rozetler=j=>{const b=bankaKod(j);return rozetB(b,b&&b!=='OKC'?BANKS[b]:j.mus)+`<span class="rz">${esc(j.tip)}</span>`+(j.op?'<span class="rz op">Ortak POS</span>':'')+(j.su?'<span class="rz ba">Bankadan alınacak</span>':'')+(j.ye?'<span class="rz y">Yeni iş</span>':'')+(j.w||[]).map(w=>({adres:['o','Farklı adres'],randevu:['m','Randevu önerisi'],qnb:['y','Öncelikli'],ykb:['y','Öncelikli']})[w]).filter(Boolean).map(([c,t])=>`<span class="rz ${c}">${t}</span>`).join('')};
// Kapalı kartın tek satır bilgisi: yalnız dikkat isteyen söz renklidir (kullanıcı seçimi 4, 2026-12-27).
// Banka kısaltması ve renkli iş türü 01'deki iş kartıyla aynıdır (kKod, kTip).
const KKOD=[[/^gar/,'GAR','#00854a'],[/^isb/,'İŞB','#0b5cad'],[/^(ziraatkat|zkb|zkt)/,'ZKB','#b3132a'],[/^(zrt|ziraat)/,'ZRT','#c4161c'],[/^(qnb|fns|finansb)/,'QNB','#7b2d8b'],[/^(ykb|yapikredi)/,'YKB','#2b4fae'],[/^(yk$|yurtici)/,'YURTİÇİ','#0072aa'],[/^(kvt|kuveyt)/,'KVT','#00704a'],[/^(dnz|denizb)/,'DNZ','#00739c'],[/^teb/,'TEB','#00784f'],[/^(hal|hlk|hlb)/,'HLK','#0067b1'],[/^(vkt|vaktl|vak(?:if)?kat)/,'VAKTL','#d12580'],[/^(vak|vkf)/,'VKF','#8a5f00'],[/^akb/,'AKB','#cf141a'],[/okc$|^okc/,'ÖKC','#5d686d']];
const kKod=j=>{const b=bankaKod(j),ad=b&&b!=='OKC'?BANKS[b]:j.mus,k=KKOD.find(x=>x[0].test(compact(j.mus))||x[0].test(compact(ad)));return ad?`<span class="kkd" style="background:${k?k[2]:'#5d686d'}" title="${esc(ad)}">${esc(k?k[1]:ad)}</span> `:''};
const kTip=(t,m)=>{if(/okc$/.test(compact(m)))t=String(t||'').replace(/^[öo]kc\s+/i,'');const f=fold(t);return t?`<span class="${/kurulum/.test(f)?'ktk':/geri|hurda/.test(f)?'ktg':'kta'}">${esc(t)}</span>`:''};
const bilgi=j=>{const E={adres:['m','Farklı adres'],randevu:['o','Randevu önerisi'],qnb:['r','Öncelikli'],ykb:['r','Öncelikli']},R=[j.su&&['Bankadan alınacak','o'],j.ye&&['Yeni iş','m'],...(j.w||[]).map(w=>E[w]&&[E[w][1],E[w][0]])];return [kKod(j)+kTip(j.tip,j.mus),...R.filter(x=>x&&x[0]).map(([y,c])=>c?`<b class="${c}">${esc(y)}</b>`:esc(y))].filter(Boolean).join(', ')};
// Arama: yazılan her parça geçmeli. Seri numarasının ortası veya sonu da bulunur.
const arar=q=>{const T=nrm(q).split(' ').filter(Boolean);return(...a)=>{const m=nrm(a.join(' '));return T.every(t=>m.includes(t))}};
// İşin geldiği gün, listedeki renkle: bugün beyaz, dünkü sarı, daha eskisi kırmızı (01 openedTag ile aynı).
const geldi=j=>{if(!j.ge)return'';const g=Math.max(0,gunNo(Date.now())-gunNo(j.ge));return `<span class="ge${g>1?' g2':g?' g1':''}">${new Date(j.ge).toLocaleDateString('tr-TR',{day:'numeric',month:'long'})}${g>1?', '+g+' gün önce':''}</span>`};
// Yeni gelen üstte, en eskisi en altta. Aynı anda gelenlerde süresi önce biten üsttedir.
const yeniUst=L=>[...L].sort((a,b)=>(b.ge||0)-(a.ge||0)||(a.se||9e15)-(b.se||9e15));
const isAra=q=>{const f=arar(q);return j=>f(j.ad,j.mus,BANKS[bankaKod(j)]||'',j.tip,j.adr,j.ilce,j.no,j.trm||'',j.uno||'',j.sn||'',j.ac||'',cihazAd(j),j.su?'bankadan '+j.su.ad:'',...(j.bk||[]).flat())};
const cihazAra=q=>{const f=arar(q);return c=>f(c.s,c.ad,c.k,BANKS[c.b]||'',DURUM[c.d][0])};
const cihazAd=j=>{const p=parse(j.mc);return p.model?cihaz(p.model):j.mc||''};

/* ---- oranlar: TeknoDesk ana sayfasındaki dört grafik ---- */
const ORAN=[['s','SLA','SLA içinde kapatma'],['b','Başarılı','Başarılı müdahale'],['r','Tekte','Randevusuz (tekte) müdahale'],['a','Anlık','Anlık kapama']];
const oran=()=>D().oran||null,yuzde=n=>'%'+(+n).toLocaleString('tr-TR',{maximumFractionDigits:1}),metre=n=>`<span class="mt"><i style="width:${Math.max(0,Math.min(100,+n||0))}%"></i></span>`;

/* ---- konum ---- */
/* ---- IP listesi (menüde ve iş emrinin içinde). m: mobil, s: sabit, t: operatöre göre, x: NII, firma kodu gibi ekler ---- */
let ipQ='';const ipF=s=>fold(s).replace(/[^a-z0-9]/g,''),ipBul=L=>{for(const v of L){const k=ipF(v),b=k&&TS_BANK_IP.find(b=>new RegExp(b[0]).test(k));if(b)return b}return null};
// Kurulacak banka müşteridir. Cihazın kodu çoğu kez ana bankaya aittir.
const ipBanka=j=>{const k=String(j.mc||'').split(/[_ -]/).pop();return ipBul([j.mus,BANKS[bankaKod(j)],ipF(k)==='ing'?'':k])};
const bkBanka=s=>ipBanka({mus:s[0],mc:''});
function bkSec(j){
  const b=ipBanka(j),L=Array.isArray(j.bk)?j.bk.filter(x=>Array.isArray(x)&&x.length===4&&x[0]):[],s=b&&L.find(x=>bkBanka(x)===b);
  const kod=String(j.mc||'').split(/[_ -]/).pop(),ana=ipF(kod)==='ing'?null:ipBul([kod]);
  const bekle=!s&&b&&j.op&&(L.length||ana&&ana!==b||/ilave/.test(ipF(j.tip)));
  return {b,s,L:s?[s,...L.filter(x=>x!==s)]:L,uno:s?s[2]:bekle?'':j.uno,trm:s?s[3]:bekle?'':j.trm,bekle};
}
const ipTip=j=>{const t=ipF((j.mc||'')+' '+cihazAd(j)).toUpperCase(),k=Object.keys(TS_DEV_TYPE).sort((a,b)=>b.length-a.length).find(k=>t.includes(k));return k?TS_DEV_TYPE[k]:''};
const bkKopya=(ad,v,etiket,cls='')=>`<button class="${cls}" data-kopya="${esc(v)}" aria-label="${esc(etiket)}"><small>${esc(ad)}${I('kopya')}</small><b>${esc(v)}</b></button>`;
// Satırın adı da kutudur: mobil turkuaz, sabit gül (kullanıcı isteği, 2027-01-01).
const ipHat=ad=>/sabit/i.test(ad)?'ipsb':/mobil|turkcell|vodafone|telekom/i.test(ad)?'ipmb':'';
const ipSatir=(ad,v,kart=false)=>{
  const m=String(v).match(/^([\d.-]+):(\d+)$/);
  if(kart){
    const ip=m?m[1]:v,adIp=m?ad+' IP':ad;
    return `<div class="n3">${bkKopya(adIp,ip,adIp+' kopyala: '+ip)}${m?bkKopya('Port',m[2],ad+' port kopyala: '+m[2],'port'):''}</div>`;
  }
  const dg=(x,ne,s='')=>`<button data-kopya="${esc(x)}"${s} aria-label="${esc(ad+' '+ne)} kopyala: ${esc(x)}">${ne==='port'?'<small>Port</small>':''}${esc(x)}</button>`;return `<div class="ipr${m?'':' ipx'}"><span class="${ipHat(ad)}${ad.length>6?' ipu':''}">${esc(ad)}</span>${m?dg(m[1],'IP')+dg(m[2],'port',' class="ipp"'):dg(v,'',' class="ipt"')}</div>`};
// Türüne göre renk: kısayol (ve her gün değişen yılın günü) turuncu, APN mavi, kodlar mor (kullanıcı seçimi A, 2027-01-01).
const ipTur=ad=>/^(Kısayol|Yılın günü)/.test(ad)?'kis':/APN/.test(ad)?'apn':/kodu|NII/.test(ad)?'kod':'';
const ipEk=([ad,v])=>{const t=ipTur(ad);return `<button class="${t}" data-kopya="${esc(v)}" aria-label="${esc(ad)} kopyala: ${esc(v)}">${t==='kis'?I(/^K/.test(ad)?'simsek':'takvim'):''}<small>${esc(ad)}</small><b>${esc(v)}</b></button>`};
// Aynı adlı ekler (iki APN) tek kutuda yan yana durur, ad bir kez yazılır; her biri ayrı kopyalanır.
const ipEkler=L=>{const g=[];for(const x of L){const o=g.find(o=>o[0][0]===x[0]);o?o.push(x):g.push([x])}return g.map(o=>o.length<2?ipEk(o[0]):`<div class="ipq ${ipTur(o[0][0])}"><small>${esc(o[0][0])}</small>${o.map(([ad,v])=>`<button data-kopya="${esc(v)}" aria-label="${esc(ad)} kopyala: ${esc(v)}"><b>${esc(v)}</b></button>`).join('')}</div>`).join('')};
const bkEk=([ad,v])=>ad==='Destek'?`<a class="destek" href="tel:${esc(v.replace(/ /g,''))}" aria-label="Desteği ara: ${esc(v)}">${I('ahize')}Desteği ara</a>`:bkKopya(ad,v,ad+' kopyala: '+v,ipTur(ad));
const ipSatirlar=(b,t='',kart=false)=>{const {m,s,t:c,x}=b[2],e=(x||[]).filter(([ad])=>t==='m'?!/sabit/i.test(ad):t==='s'?!/mobil|APN/i.test(ad):true),k=e.filter(([ad])=>ipTur(ad)==='kis'),d=e.filter(([ad])=>ad!=='Destek'&&ipTur(ad)!=='kis');return (t!=='s'||!s?(c||[['Mobil',m]]):[]).concat(t!=='m'&&s?[['Sabit',s]]:[]).map(([ad,v])=>ipSatir(ad,v,kart)).join('')+(kart?(e.length?`<div class="n3">${e.map(bkEk).join('')}</div>`:''):k.map(ipEk).join('')+(d.length?`<div class="ipe">${ipEkler(d)}</div>`:''))};
const ipRozet=b=>`<span class="rz" style="background:${b[2].r};color:${b[2].r==='#ffcb29'?'#2a2000':'#fff'}">${esc(b[1])}</span>`;
const ipRenk=b=>`background:${b[2].r};color:${b[2].r==='#ffcb29'?'#2a2000':'#fff'}`;
// Kart: üstte banka renginde şerit (ad ve destek numarası), altında bilgiler. ad: tabloda olmayan bankanın adı.
const ipKutu=(b,ic,{ad=b?.[1]||'',tip='',is=0}={})=>{const ds=b?.[2].x?.find(x=>x[0]==='Destek')?.[1];return `<section class="c ipa" data-ipk="${esc(b?.[1]||ad)}"><div class="ipb"${b?` style="${ipRenk(b)}"`:''}><div><b>${esc(b?.[1]||ad)}</b>${tip?`<small>${esc(tip)}</small>`:''}${is?'<i>İşin bankası</i>':''}</div>${ds?`<a href="tel:${esc(ds.replace(/ /g,''))}" aria-label="Desteği ara: ${esc(ds)}">${I('ahize')}${esc(ds)}</a>`:''}</div><div class="ipg">${ic}</div></section>`};
const ipKart=b=>ipKutu(b,ipSatirlar(b));
// Bankaya atlama çubuğu: kaydırınca üstte kalır, dokununca o bankanın kartına gider. L: [[ad, tablo satırı]].
const ipSerit=L=>L.length<4?'':`<div class="ips"><div class="cp" role="group" aria-label="Bankaya git">${L.map(([ad,b])=>`<button data-ipg="${esc(ad)}"${b?` style="${ipRenk(b)}"`:''} aria-label="${esc(ad)} kartına git">${esc(ad.replace(/^Ziraat Bankası$/,'Ziraat').replace(/ (BBVA|Türk)$/,''))}</button>`).join('')}</div></div>`;
const ipNum=(ad,uno,trm)=>{const n=(e,v,c)=>v&&/\d/.test(v)?`<button class="num" data-kopya="${esc(v)}" aria-label="${esc(ad+' '+e)} kopyala: ${esc(v)}"><small>${e}</small><b>${esc(v)}</b></button>`:'',k=n('Üye işyeri no',uno)+n('Terminal no',trm);return k?`<div class="ipn">${k}</div>`:''};
// Karttaki IP düğmesi: önce bu işin bankası (cihaz mobilse yalnız mobil IP), altında bütün bankalar.
const bkNum=(b,uno,trm)=>{
  const n=(ad,v)=>v&&/\d/.test(v)?bkKopya(ad,v,b+' '+ad+' numarasını kopyala'):'';
  return uno||trm?`<div class="n3">${n('Üye',uno)}${n('Terminal',trm)}</div>`:'';
};
function ipIs(j){
  const {b,s,L=[],uno,trm,bekle}=bkSec(j),t=ipTip(j),no=bekle?'<p class="l">Bu bankanın üye ve terminal bilgisi henüz gelmedi.</p>':ipNum(b?.[1]||'',uno,trm);
  return `<div class="ipj"><p class="w el">${esc(j.ad)}</p><p class="l el">${esc([cihazAd(j),j.tip].filter(Boolean).join(', '))}</p></div>`+ipSerit(b?[s,...L.filter(x=>x!==s)].filter(Boolean).map(x=>{const k=bkBanka(x);return [k?.[1]||x[0],k]}):[])+
  (b?ipKutu(b,no+ipSatirlar(b,t)+(t||!b[2].s?'':'<p class="l">Cihazın bağlantı tipi bilinmiyor.</p>'),{tip:s?.[1],is:1}):`<section class="c ipa"><div class="ipg">${no}<p class="l">Bu banka için IP bilgisi yok.</p></div></section>`);
}
// Ortak POS işindeki bütün bankalar. j.bk: [banka, tip, üye, terminal].
function ipDiger(j){
  const {s,L}=bkSec(j),d=L.filter(x=>x!==s);
  if(!j.op&&!d.length)return '';
  const link=`<button class="${d.length?'bkl':'btk'}" data-g="bankalar" data-a="${esc(j.no)}">Tüm bankalar${L.length?' ('+L.length+')':''}</button>`;
  if(!d.length)return link;
  return '<div class="obbas"><h2>Diğer bankalar</h2>'+link+'</div>'+d.map(x=>{
    const b=bkBanka(x);
    return ipKutu(b,ipNum(b?.[1]||x[0],x[2],x[3])+(b?ipSatirlar(b,ipTip(j)):''),{ad:x[0],tip:x[1]});
  }).join('');
}
function bkSatir(j,s,ilk){
  const [k,tip,uno,trm]=s,b=bkBanka(s),ad=b?.[1]||k;
  return `<section class="c ipk tbk${ilk?' hedef':''}"><div class="bkbas">${b?ipRozet(b):`<b>${esc(k)}</b>`}${tip?`<span class="l">${esc(tip)}</span>`:''}${ilk?`<span class="bkhedef">${I('tik')}İşin bankası</span>`:''}</div>${bkNum(ad,uno,trm)}${b?`<details${ilk?' open':''}><summary>${I('ag')}IP ve port</summary>${ipSatirlar(b,ipTip(j),true)}</details>`:''}</section>`;
}
const nrm=s=>String(s||'').toLocaleLowerCase('tr').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u').replace(/[âäà]/g,'a').replace(/î/g,'i').replace(/û/g,'u').replace(/[^a-z0-9]+/g,' ').trim();
const MR=MAH.map(m=>[m,[nrm(m[0]),...(m[4]||[]).map(nrm)].map(a=>[new RegExp('(^| )'+a+' (mah|mahallesi|mh)( |$)'),new RegExp('(^| )'+a+'( |$)'),a.length])]);
function mahalle(a){
  const n=nrm(a),ar=/(^| )arnavutkoy/.test(n);let en=null,p=0;
  for(const[m,R]of MR){if(m[3]&&!ar)continue;for(const[t,w,l]of R){const s=t.test(n)?1000+l:w.test(n)?l:0;if(s>p){p=s;en=m}}}
  return en;
}
// Kesin konum yoksa mahallenin ortası (kesik çizgili iğne); o da bilinmiyorsa haritada gösterilmez.
const BIRIM=26.8; // haritanın bir birimi kaç metre
const duz=(a,o)=>({x:3117.6467*o-88753.2279,y:-3124.3751*180/Math.PI*Math.log(Math.tan(Math.PI/4+a*Math.PI/360))+142442.287});
function yer(j){
  if(j.a&&j.o)return{...duz(j.a,j.o),k:!j.m,s:!!j.m}; // s: noktası var ama adresi şüpheli (Yandex notunda "adres şüpheli" ya da yalnız sokak)
  if(j.su)return null; // şubenin yeri bilinmiyorsa işyerinin mahallesi yanıltır
  const m=mahalle(j.adr+' '+j.ilce);return m&&{x:m[1],y:m[2],k:false};
}
// Yol tarifi her zaman noktaya gider. Yeri kesin olmayan işte eldeki yaklaşık nokta kullanılır; adres araması yalnız hiç nokta yoksa kalır.
function nokta(j){
  if(j.a&&j.o)return[+j.a,+j.o];
  const p=yer(j);return p&&ters(p.x,p.y);
}
const ters=(x,y)=>[(Math.atan(Math.exp((142442.287-y)/3124.3751*Math.PI/180))*360/Math.PI-90).toFixed(5),((x+88753.2279)/3117.6467).toFixed(5)];
// Web panelinin kendi navigasyonu (web/nav.js). Claude yapıtında konum olmadığından orada yoktur.
let naviE=null;const navi=()=>naviE??=navEkran({$,esc,I,kay,bas,bul:bulK,yer,yol,duz,igne,isler,yerler,isaretKoy,isaretKaydet,isaretSil,taslakBirak,taslak:()=>TSL?.i,saat,sonAn,git,cik,rotaBul,rotaHesap,H,KN,RT,listIcon,aciliyet,gun,kalan,slaYazi,say,uyAc,uyarilar,esik:()=>A.esik*DK,degis:no=>{G[G.length-1]=['nav',no];ciz()}});
const navVar=()=>!!WEB&&typeof navEkran==='function'&&!!navigator.geolocation,navDug=(j,s='')=>navVar()&&yer(j)?`<button class="btn p nvd" data-g="nav" data-a="${esc(j.no)}"${s}>${I('nav')}Git</button>`:'';
const yol=(j,nere=A.yol)=>{
  if(nere==='panel'){if(navVar()&&yer(j))return'#nav-'+j.no;nere='yandex'}
  const n=nokta(j),g=nere==='google',q=n?'':encodeURIComponent((j.su?[j.su.ad||j.mus+' şubesi',j.su.adr,j.su.ilce||j.ilce,'İstanbul']:[j.adr,j.ilce,'İstanbul']).filter(Boolean).join(' '));
  return n?g?`https://www.google.com/maps/dir/?api=1&destination=${n[0]}%2C${n[1]}&travelmode=driving`:`https://yandex.com.tr/maps/?rtext=~${n[0]}%2C${n[1]}&rtt=auto`:g?'https://www.google.com/maps/search/?api=1&query='+q:'https://yandex.com.tr/maps/?text='+q;
};
const rotaIs=()=>isler().filter(j=>nokta(j)).slice(0,5);
const rota=()=>{const N=rotaIs().map(j=>nokta(j).join('%2C'));return A.yol==='google'?`https://www.google.com/maps/dir/?api=1&destination=${N.at(-1)}${N.length>1?'&waypoints='+N.slice(0,-1).join('%7C'):''}&travelmode=driving`:`https://yandex.com.tr/maps/?rtext=~${N.join('~')}&rtt=auto`};
const yolS=(j,n=A.yol)=>n==='panel'&&j&&navVar()&&yer(j)?'p':n==='google'?'gg':'yn'; // düğmenin rengi: hangi haritayı açıyorsa onun
const yolYazi=j=>{const p=yer(j);return p?p.k||p.s?'Yol tarifi':'Yaklaşık yere yol tarifi':A.yol==='google'?"Adresi Google'da ara":"Adresi Yandex'te ara"};
$('#taban').innerHTML=`<path class="or0" d="${YOL.Y}"/><path class="su" d="${SU}"/><g class="yl"><path d="${YOL.P}"/><path class="yb" d="${YOL.B}"/><path class="ya" d="${YOL.A}"/><path class="yo" d="${YOL.O}"/></g>`;
function sinir(){
  const n=isler().map(yer).filter(Boolean);if(!n.length)return[640,820,360,260];
  const x=n.map(p=>p.x),y=n.map(p=>p.y),a=Math.min(...x),b=Math.max(...x),c=Math.min(...y),d=Math.max(...y);
  return[a,c,b-a,d-c];
}
const mahAd=m=>m[0].replace('Arnavutköy ','');
// Kutu içindeki harita. w, h: kutunun pikseli; pay: iğnelere bırakılan üst, sağ, alt, sol boşluk; boy: iğne ölçeği; sec: öne çıkan iş
function kutuHarita(w,h,[u,r,a,l],boy,sec='',odak=null){
  const[x,y,bw,bh]=odak?[odak.x,odak.y,0,0]:sinir(),yakin=(odak?.k||odak?.s<=.34)&&SK.v===2,s=odak?.s||(yakin?.085:odak?.42:Math.max(bw/(w-l-r),(bh+12)/(h-u-a),.9)),x0=x+bw/2-(l+(w-l-r)/2)*s,y0=y+bh/2-(u+(h-u-a)/2)*s;
  const P=isler().map(j=>[j,yer(j)]).filter(e=>e[1]&&(!odak||e[0].no===sec||e[1].x-19*s*boy>x0&&e[1].x+19*s*boy<x0+w*s&&e[1].y-41*s*boy>y0&&e[1].y+6*s<y0+h*s)).sort((a,b)=>(a[0].no===sec)-(b[0].no===sec)||a[1].y-b[1].y),dolu=P.map(([,p])=>[p.x-15*s*boy,p.y-36*s*boy,p.x+15*s*boy,p.y+2*s]);if((odak?.k||odak?.s<=.34)&&!SK.v&&!(Date.now()-SK.t0<8000))sokakAl();
  const yazi=yakin?sokakKutu(x0,y0,w,h,1/s,dolu.map(d=>[(d[0]-x0)/s-4,(d[1]-y0)/s-8,(d[2]-x0)/s+4,(d[3]-y0)/s+2])):[...MAH].sort((a,b)=>b[5]-a[5]).map(m=>{
    const t=mahAd(m),g=(t.length*3.4+5)*s,k=[m[1]-g,m[2]-11*s,m[1]+g,m[2]+5*s];
    if(k[0]<x0+4*s||k[2]>x0+(w-4)*s||k[1]<y0+Math.max(4,u-40)*s||k[3]>y0+(h-(a>30?a:4))*s||dolu.some(d=>k[0]<d[2]&&k[2]>d[0]&&k[1]<d[3]&&k[3]>d[1]))return'';
    dolu.push(k);return `<text x="${m[1]}" y="${m[2]}" font-size="${12*s}" stroke-width="${3*s}">${t}</text>`;
  }).join('');
  return `<svg class="hz0${yakin?' yk0':''}" viewBox="${x0} ${y0} ${w*s} ${h*s}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#taban"/>${yazi}${P.map(([j,p])=>{const b=s*boy*(j.no===sec?1.35:1);return `<g class="pn${j.no===sec?' sc':''}" transform="translate(${p.x-13*b} ${p.y-32.5*b}) scale(${b})">${igne(j,p.k)}</g>`}).join('')}${odak?.ben?`<circle class="be0" cx="${odak.x}" cy="${odak.y}" r="${17*s}"/><circle class="be1" cx="${odak.x}" cy="${odak.y}" r="${7.5*s}" stroke-width="${3*s}"/>`:''}</svg>`;
}

/* ---- ayarlar: önce telefondaki kopya, sonra yapıtın kaydı (ayar/panel). Kayıttan gelen her değer burada süzülür. ---- */
const BOL={is:'Sıradaki iş',sayi:'İş sayıları',oran:'Başarı oranın',depo:'Depoya verilecek cihazlar',harita:'Harita',hizli:'Harita düğmeleri ve işlem kısayolları',sim:'SIM barkodu',malzeme:'Stoktaki cihaz sayıları',uyari:'Uyarılar',sira:'Sonraki 3 iş',son:'Son kapanan 3 iş'},EK=['sira','son'];
const UY={doldu:['re','SLA doldu'],az:['or','Süresi az kalan'],yeni:['bl','Yeni iş'],banka:['or','Bankadan alınacak cihaz'],adres:['or','Farklı adres'],randevu:['mi','Randevu önerisi'],oncelik:['bl','QNB ve YKB kurulumu'],form:['re','Servis formu eksik'],malzeme:['or','Eksik malzeme'],depo:['or','Depoya verilecek cihaz'],mac:['or',"Mac'ten bilgi gelmiyor"]};
const RENK={mint:['#98e4c5','#112b24','Mint'],mavi:['#a1cafa','#0f2740','Mavi'],turkuaz:['#86dbe6','#0b2a30','Turkuaz'],mor:['#cbb7ff','#251747','Mor'],gri:['#dde6e9','#1b2226','Açık gri']};
const AYAR0={g:'cam',gs:2,c:'mint',yol:'yandex',esik:60,b:{},u:{}};
function ayarSuz(o){
  const r={...AYAR0,b:{},u:{}},nes=x=>x&&typeof x==='object'?x:{};o=nes(o);const ob=nes(o.b),ou=nes(o.u);
  // gs: kullanıcı Cam'i seçti (2026-12-26); daha eski kayıttaki görünüm bir kez Cam'e geçer.
  if(o.gs===2&&Object.hasOwn(GOR,o.g))r.g=o.g;if(Object.hasOwn(RENK,o.c))r.c=o.c;if(o.yol==='google'||o.yol==='panel')r.yol=o.yol;if([30,60,120].includes(o.esik))r.esik=o.esik;
  for(const k in BOL)if(Object.hasOwn(ob,k))r.b[k]=ob[k]?1:0;for(const k in UY)if(Object.hasOwn(ou,k))r.u[k]=ou[k]?1:0;
  return r;
}
let A=null;
const ac=k=>k in A.b?!!A.b[k]:GOR[A.g].b.includes(k),uyAc=k=>A.u[k]!==0;
function uygula(){
  document.querySelectorAll('style[data-gor]').forEach(s=>s.media=s.dataset.gor===A.g?'all':'not all');
  const s=document.documentElement.style;s.setProperty('--m',RENK[A.c][0]);s.setProperty('--md',RENK[A.c][1]);
}
// Kayıt gelmeden yazılmaz: gelen kaydın üstüne yalnız değişen ayar konur.
const kayit={ayar:{sunucu:{},bekleyen:{},yolda:null},okundu:{sunucu:{},bekleyen:{},yolda:null}};let kayitGeldi=false;
function gonder(ad){
  const k=kayit[ad];if(!db||!kayitGeldi||k.yolda||!Object.keys(k.bekleyen).length)return;
  k.yolda=k.bekleyen;k.bekleyen={};const v={...k.sunucu,...k.yolda};
  db.doc('ayar/'+(ad==='ayar'?'panel':ad)).set(v).then(()=>{k.sunucu=v;k.yolda=null;gonder(ad)},()=>{k.yolda=null;if(ad==='ayar')bildir('Ayar yalnız bu telefonda kaldı')});
}
function ayarla(p){A={...A,...p};kay.yaz('ts-panel-ayar',A);uygula();Object.assign(kayit.ayar.bekleyen,p,{g:A.g,gs:2});gonder('ayar')}
function ayarDinle(){
  return db.collection('ayar').onSnapshot(s=>{
    const n={};s.docs.forEach(d=>n[d.id]=d.data());
    kayit.ayar.sunucu={...n.panel};kayit.okundu.sunucu={...n.okundu};if(!s.metadata?.fromCache)kayitGeldi=true;
    if(n.okundu&&Array.isArray(n.okundu.k)&&!kayit.okundu.yolda&&!kayit.okundu.bekleyen.k)okundu=new Set(n.okundu.k.map(String));
    if(n.panel){const y=ayarSuz({...n.panel,...kayit.ayar.yolda,...kayit.ayar.bekleyen});if(JSON.stringify(y)!==JSON.stringify(A)){A=y;kay.yaz('ts-panel-ayar',A);uygula();if(V.ozet)ciz()}else zilYaz()}
    gonder('ayar');gonder('okundu');
  },()=>{});
}
/* Pazar çalışılmaz: Cumartesi günü Pazar ve Pazartesi 10:30'a kadar dolan işe randevu önerisi gelir (09 randevu_ekle, 11 kopru.js). */
const randevuYazi=j=>{const p=new Date().getDay()===6&&gunNo(j.se)>gunNo(Date.now());return j.rs?`Randevu ver, son an ${gun(j.rs)==='Bugün'?'':gun(j.rs)+' '}${saat(j.rs)}${p?' · Yarın Pazar':''}`:p?'Yarın Pazar, bugün randevu gir':'Randevu öneriliyor'};

/* ---- bildirim paneli: bir işin bütün uyarıları tek satırda. Okundu bilgisi "iş:uyarı" olarak tutulur. ---- */
let okundu=new Set(kay.al('ts-okundu',[])),blYeni=null;
function bildirimler(){
  const now=Date.now(),R=[],sira=Object.keys(UY),t=Number(V.nabiz?.t)||0,L=isler();
  const ekle=(k,ad,b,y,g,a)=>{if(uyAc(k))R.push({ks:[k+':'+ad],s:sira.indexOf(k),c:UY[k][0],b,y:[y],g,a})};
  for(const j of L){
    const dk=Math.ceil((j.se-now)/DK),w=j.w||[],N=[['doldu',j.se&&j.se<=now,'SLA doldu'],['az',j.sa&&j.se>now&&dk<=A.esik,`SLA'ya ${sure(dk)} kaldı`],['yeni',j.ye,'Yeni iş'],['banka',j.su,j.su?.ad?'Bankadan alınacak: '+j.su.ad:'Bankadan alınacak, şubesi belli değil'],['adres',w.includes('adres'),'Açıklamada başka adres yazıyor'],
      ['randevu',w.includes('randevu'),randevuYazi(j)],['oncelik',w.includes('qnb')||w.includes('ykb'),'Öncelikli kurulum']].filter(x=>x[1]&&uyAc(x[0]));
    if(N.length)R.push({ks:N.map(x=>j.no+':'+x[0]),s:sira.indexOf(N[0][0]),c:UY[N[0][0]][0],b:j.ad,y:N.map(x=>x[2]),g:'is',a:j.no,j});
  }
  const E0=D().eksik||[],f=Number(D().say?.form)||0;
  if(say('yeni')&&!L.some(j=>j.ye))ekle('yeni',say('yeni'),`${say('yeni')} yeni iş`,'Açık işlerde görebilirsin','isler');
  if(f)ekle('form',gunNo(now)+'-'+f,`${f} servis formu eksik`,"TeknoDesk'te günlük kapatılanlara bak",'uyarilar');
  if(E0.length)ekle('malzeme',E0.map(e=>e.n+e.a).join('|').slice(0,120),'Eksik malzeme',E0.map(e=>+e.n+' '+e.a).join(', '),'eksik');
  const DP=depo(),dn=DP.filter(c=>yasGrup(yas(c))==='dun').length;if(DP.length)ekle('depo',gunNo(now)+'-'+DP.length,`${DP.length} cihaz depoya verilecek`,dn?`${dn} tanesi dün alındı`:'Seri numaralarına bak','depo');
  if(t&&now-t>20*DK)ekle('mac',t,"Mac'ten bilgi gelmiyor",`Son bilgi ${once(t)}, Mac kapalı ya da uykuda olabilir`);
  return R.sort((a,b)=>a.s-b.s);
}
const sure=d=>d<60?d+' dk':Math.floor(d/60)+' sa'+(d%60?` ${d%60} dk`:'');
const okunmadi=b=>b.ks.some(k=>!okundu.has(k)),okunmayan=()=>V.ozet?bildirimler().filter(okunmadi).length:0;
const dugme=()=>{const n=okunmayan();return `<span class="dg" data-n="${n}"><button class="ib" data-zil aria-haspopup="dialog" aria-label="Bildirimler${n?`, ${n} okunmamış`:''}">${I('zil')}${n?`<i>${n}</i>`:''}</button><button class="ib" data-g="ayar" aria-label="Ayarlar">${I('ayar')}</button></span>`};
function zilYaz(){const e=$('.dg');if(e&&V.ozet&&e.dataset.n!==String(okunmayan()))e.outerHTML=dugme()}
function blCiz(){
  const L=bildirimler();
  $('.bi').innerHTML=L.map(b=>{const y=b.ks.some(k=>blYeni.has(k)),e=b.g?'button':'div';return `<${e} class="bt${y?' ye':''}"${b.g?` data-g="${b.g}"${b.a?` data-a="${esc(b.a)}"`:''}`:''}>${b.j?pin(b.j):`<span class="bs ${b.c}">${I('zil')}</span>`}<span class="f1"><span class="w el">${esc(b.b)}</span>${b.y.map((t,i)=>`<span class="by${i?'':' '+b.c}">${esc(t)}</span>`).join('')}</span>${y?'<b class="nk0"><span>Yeni</span></b>':''}</${e}>`}).join('')||'<p class="l" style="padding:14px 4px">Şu an bildirim yok.</p>';
  const k=L.flatMap(b=>b.ks);if(k.length!==okundu.size||k.some(x=>!okundu.has(x))){k.forEach(x=>{if(!okundu.has(x))blYeni.add(x)});okundu=new Set(k);kay.yaz('ts-okundu',k);kayit.okundu.bekleyen={k};gonder('okundu')}
}
function blAc(){
  blYeni=new Set(bildirimler().flatMap(b=>b.ks).filter(k=>!okundu.has(k)));
  $('#bl').hidden=false;ortu();blCiz();zilYaz();$('#bl [data-blk]').focus({preventScroll:true});
}
function blKapat(odak){if($('#bl').hidden)return false;$('#bl').hidden=true;soldur($('#bl'));ortu();blYeni=null;if(odak)$('[data-zil]')?.focus({preventScroll:true});return true}

/* ---- ön ekranın görünümleri. b: içindeki bölümler, s: görünümün kendisi olduğu için kapatılamayan bölüm. ---- */
const tarih=()=>new Date().toLocaleDateString('tr-TR',{weekday:enP()<380?'short':'long',day:'numeric',month:'long'}).replace(/^(.*) (\S+)$/,'$2, $1');
const menuD=()=>`<button class="ib" data-menu aria-haspopup="dialog" aria-label="Menüyü aç">${I('menu')}</button>`;
/* Gün özeti ve asistan menüden açılır. */
if(WEB&&typeof tsGun==='object')tsGun.kaynak(()=>tpWeb.sesKaynak());
const ozVar=()=>!!WEB&&typeof tsGun==='object',ozVeri=()=>({ozet:D(),stok:V.stok}),
  ozEk=()=>({yakin:()=>KN.p?isler().map(j=>[j,yer(j)]).filter(e=>e[1]&&!e[1].s).map(([j,p])=>[j,Math.hypot(p.x-KN.p.x,p.y-KN.p.y)*BIRIM]).sort((a,b)=>a[1]-b[1]):[]});
const ust=()=>`<header class="hd">${menuD()}<div><h1>${tarih()}</h1><small id="taze">${tazelik()}</small></div>${dugme()}</header>`;
// Kalan süreye göre renk (kullanıcı isteği, 2027-01-01): 10 dakikada kırmızı, 1 saatte turuncu, 2 saatte sarı, ötesi vurgu rengi. 01 kSla ile aynı.
const acil=j=>{const d=j?j.se-Date.now():9e9;return d<=6e5?'kir':d<=36e5?'tur':d<=72e5?'sar':'min'};
const sonraki=()=>isler().find(j=>j.se>Date.now());
const eksikN=()=>(D().eksik||[]).reduce((a,e)=>a+ +e.n,0),simN=()=>simler().reduce((a,x)=>a+x.s.length,0);
const enP=()=>Math.min(innerWidth,470);
const simCizgi=()=>{const x=simler()[0];if(!x)return'';const b=kod128(x.s[0]);return `<svg class="mb" viewBox="0 0 ${b.n} 60" preserveAspectRatio="none" aria-hidden="true">${b.r}</svg>`};
const simYok='Yanında SIM görünmüyor';
const simKutu=()=>{const S=simler();return `<div class="c sm"><button class="row sp" data-g="sim"><span><span class="w" style="font-size:16px">SIM barkodu</span><small>${S.length?'Bankaya dokun, ana telefona okut':simYok}</small></span>${simCizgi()}</button>${S.length?`<div class="bk">${bankalar(4)}</div>`:''}</div>`};
const bankalar=n=>simler().slice(0,n).map(x=>`<button data-g="sim" data-a="${esc(x.k)}"><span class="el"><i class="sw" style="background:${renk(x.k)}"></i>${esc(simAd(x.k,1))}</span><small>${x.s.length} kart</small></button>`).join('');
// Haritadaki konum bellekte kalır. İsteğe bağlı cihaz paylaşımı web.js üzerinden ayrı ölçüm yapar. 'ts-konum-izin': bir kez izin verdiysen ana sayfa kendisi sorar.
const KN={p:null,t:0,soru:0};
const konumAl=(ok,yok,taze=30000)=>{
  if(!navigator.geolocation)return yok?.();
  navigator.geolocation.getCurrentPosition(p=>{KN.p=H.ben=duz(p.coords.latitude,p.coords.longitude);KN.t=Date.now();kay.yaz('ts-konum-izin',1);ok?.()},()=>yok?.(),{enableHighAccuracy:true,timeout:12000,maximumAge:taze});
};
// Ana sayfadaki harita: sen ortadasın, en yakın üç iş sığacak kadar yakın. Konum yoksa sıradaki işin çevresi görünür.
function evOdak(w,h){
  const J=isler().map(yer).filter(Boolean),n=sonraki(),m=KN.p||n&&yer(n)||J[0];if(!m)return null;
  const gerek=J.map(p=>{const x=Math.abs(p.x-m.x)/(w/2-24),y=p.y<m.y?(m.y-p.y)/(h/2-46):(p.y-m.y)/(h/2-26);return Math.max(x,y)}).sort((a,b)=>a-b);
  const s=[...gerek.slice(0,3)].reverse().find(x=>x<=.45)??Math.min(gerek[0]||.3,1);
  return{x:m.x,y:m.y,s:Math.max(.13,s*1.04),ben:!!KN.p};
}
const cevre=()=>KN.p?isler().map(yer).filter(p=>p&&Math.hypot(p.x-KN.p.x,p.y-KN.p.y)*BIRIM<=2000).length:0;
function minik(w,h,pay,boy,c=''){
  const o=evOdak(w,h),b=c==='cm3',n=b&&cevre();evKonum();
  if(b&&o)o.s=Math.max(.23,Math.min(.33,o.s)); // Cam önizlemesinde sokaklar görünsün.
  return `<div class="c mp ${c}" data-evh="${[w,h,boy,c]}"><button class="tm" data-g="harita" data-yakin="${o?o.s:''}" aria-label="Büyük haritayı aç">${kutuHarita(w,h,o?[0,0,0,0]:pay,boy,'',o)}</button>${b&&KN.p?`<span class="cm4"><b>${n?n+' iş':'Yakında iş yok'}</b><span>${n?'2 km çevrende':'en yakınlar görünüyor'}</span></span>`:''}${b&&ac('hizli')?hizli():KN.p||!navigator.geolocation||!WEB||kay.al('ts-konum-izin',0)?'':`<button class="${b?'btn kn1':'ib kn2'}" data-evkonum aria-label="Konumumu göster">${I('ben')}${b?'Konumumu göster':''}</button>`}</div>`;
}
// Cam: şüpheli sayısı yalnız açılan stok listesindeki cihazları sayar.
const supheliN=()=>V.stok?.env?env().filter(c=>c.tur==='cihaz'&&c.d===1).length:null;
const hizli=()=>`<div class="cmh"><button class="ib" data-g="ara" aria-label="Ara">${I('ara')}</button>${WEB&&navigator.geolocation?`<button class="ib" data-evkonum="1" aria-label="Konumumu yenile">${I('ben')}</button>`:''}</div>`;
const camKisa=()=>`<div class="c cmk">${[['pos','pos','POS sorgu'],['ip','ag','IP listesi'],['seri','seri','Seri sorgu'],['gonder','transfer','Transfer']].map(([k,i,t])=>`<button data-g="${k}">${mS(i)}${t}</button>`).join('')}</div>`;
function slaOneri(u){
  if(!uyAc('randevu'))return '';
  const son=kay.al('ts-rd-son',{}),now=Date.now();
  const liste=(u.find(x=>x.k==='randevu')?.l||[]).filter(j=>j.sa&&j.se>now&&j.se-now<=60*DK&&!(son[j.no]&&rdT(son[j.no].g,son[j.no].s)>now)).sort((a,b)=>a.se-b.se);
  if(!liste.length)return '';
  return `<section class="c sla-rd" aria-label="SLA randevu önerileri">${liste.map(j=>`<div>
    <button class="det" data-g="is" data-a="${esc(j.no)}"><small class="or">Randevu önerisi · ${kalanH(j)}</small><span class="w el">${esc(j.ad)}</span><span class="l el">${esc([BANKS[bankaKod(j)]||j.mus,j.tip].filter(Boolean).join(' · '))}</span></button>
    <button class="btn p" data-g="rnd" data-a="${esc(j.no)}" aria-label="Randevu gir · ${esc(j.ad)}">Randevu gir</button></div>`).join('')}</section>`;
}
function camTakip(u){
  const sat=(d,i,t,n)=>`<button ${d}>${mS(i)}${t}<b>${n??'–'}</b>${I('go')}</button>`;
  return `<div class="c cmt">${uyAc('randevu')?sat('data-g="rndl"','randevu','Randevu önerileri',u.find(x=>x.k==='randevu')?.n||0):''}${sat('data-g="supadr"','igne','Şüpheli adresler',supheliAdresler().length)}${sat('data-supheli','bag','Şüpheli cihazlar',supheliN())}</div>`;
}
const evCiz=()=>{for(const e of document.querySelectorAll('[data-evh]')){const[w,h,b,c]=e.dataset.evh.split(',');e.outerHTML=minik(+w,+h,[29,30,10,30],+b,c)}};
function evKonum(){
  if(!WEB||!navigator.geolocation||KN.soru||Date.now()-KN.t<45000||document.hidden)return;
  const sor=()=>{KN.soru=1;const e=KN.p;konumAl(()=>{KN.soru=0;if(!e||Math.hypot(e.x-KN.p.x,e.y-KN.p.y)*BIRIM>25)evCiz()},()=>{KN.soru=0;KN.t=Date.now()-15000})};
  if(kay.al('ts-konum-izin',0))return sor();
  KN.soru=1;Promise.resolve(navigator.permissions?.query({name:'geolocation'})).then(r=>{KN.soru=0;if(r?.state==='granted')sor()},()=>{KN.soru=0});
}
const iki=(c,a,b)=>a||b?`<div class="${c}">${a||''}${b||''}</div>`:'';
const eksikYazi=()=>{const n=eksikN();return n?`<em class="or">${n} eksik</em>`:'<em class="mi">Eksik yok</em>'};
// Ön ekranda yalnız başarı oranı ve depoya verilecek sayısı durur; ayrıntı kendi sayfasında.
const oranKutu=()=>{const v=oran()?.v.b;return `<button class="c" data-g="ist"><span class="bs0"><span class="w">Başarı</span>${I('go')}</span>${v==null?'<span class="l">Mac okuyunca gelir</span>':`<b class="bu">${yuzde(v)}</b>${metre(v)}`}</button>`};
const depoKutu=()=>{const L=depo(),dn=L.filter(c=>yasGrup(yas(c))==='dun').length;return `<button class="c" data-g="depo"><span class="bs0"><span class="w">Depoya ver</span>${I('go')}</span>${V.stok?.env?`<span class="bv"><b class="bu ${L.length?'or':'mi'}">${L.length}</b><small>${L.length?dn?dn+' tanesi dün':'cihaz':'Verilecek yok'}</small></span>`:'<span class="l">Mac\'ten bekleniyor</span>'}</button>`};
const oranDepo=()=>iki('od',ac('oran')&&oranKutu(),ac('depo')&&depoKutu());
const bagKutu=()=>{const s=stok();return `<button class="c bag" data-g="stok"><span class="w">Stokta</span><span><b>${topla(s.cihaz)}</b> cihaz</span><span><b>${simN()}</b> SIM</span><span><b>${topla(s.adp)}</b> adaptör</span>${eksikYazi()}</button>`};
// Güncelleme ve geri dönüşte kartı sıra yerine iş numarasıyla açık tut. Yalnız bellekte.
const kapAcik=new Set();
function kapHatirla(ad){
  if(ad!=='kapanan'&&ad!=='panel')return;
  kapAcik.clear();
  for(const e of document.querySelectorAll('#gor .kap[open]'))kapAcik.add(e.dataset.kap);
}
// Kapanan iş, açık iş kartının parçalarıyla çizilsin diye iş biçimine çevrilir (kp: kapandı, kt: kapanış anı). SLA, uyarı ve randevu taşımaz.
// Kesin kapanış liste yenilenmeden gelebilir. Ek alanları yalnız aynı işten al, kapanış kaydında yazılı olanı ezme.
function kapIs(k){
  const no=sade(k.no),j=no&&isler().find(x=>sade(x.no)===no),r={adr:'',ilce:'',...j,...Object.fromEntries(Object.entries(k).filter(([,v])=>v!==''&&v!=null))};
  return{...r,ad:k.ad||j?.ad||k.no||'İşyeri adı yok',ktrm:k.trm||'',kp:1,kt:k.t>0&&Number.isFinite(+new Date(+k.t))?+k.t:0,se:0,rs:0,ss:0,sa:0,ge:0,ye:0,w:[]};
}
const kapananIs=no=>{const s=sade(no),k=s&&(D().kapanan||[]).find(k=>sade(k.no)===s);return k?kapIs(k):undefined},bulK=no=>bul(no)||kapananIs(no);
// Açık işteki SLA kutusunun yerinde kapanış saati ve sonucu durur.
const kapKutu=j=>`<div class="sk yok"><div class="row"><span><small>Kapandı</small><b>${j.kt?tarihSaat(j.kt):'Saati bilinmiyor'}</b></span>${j.durum?`<span class="tz">Sonuç<br><b>${esc(j.durum)}</b></span>`:''}</div></div>`;
// Kart açık iş kartı gibidir: numaralar, cihaz, adres, Git ve açıklama (kullanıcı isteği, 2027-01-02). Randevu, kapatma ve yer düzeltme burada yoktur.
function kapSatir(k){
  const j=kapIs(k);
  return `<details class="job kap" data-kap="${esc(k.no)}"${kapAcik.has(String(k.no))?' open':''}><summary>${pin(j)}<span class="f1"><span class="w el">${esc(j.ad)}</span><span class="l el">${esc([j.tip,Object.hasOwn(BANKS,j.mus)?BANKS[j.mus]:j.mus].filter(Boolean).join(', '))}</span></span><span class="sg">${j.kt?saat(j.kt):''}</span>${I('go')}</summary>
${govde(j)}</details>`;
}
// Ayarlardan eklenen bölümler; görünümün kendi yerleşiminde olmayanlar altına gelir
function ekler(){
  const v=k=>ac(k)&&!GOR[A.g].b.includes(k),n=GOR[A.g].b.includes('is')&&ac('is')&&sonraki(),L=v('sira')?isler().filter(j=>j.se>Date.now()&&j!==n).slice(0,3):[],K=v('son')?(D().kapanan||[]).slice(0,3):[];
  return (L.length?`<h2>Sonraki işler</h2>${L.map(j=>satir(j)).join('')}`:'')+(K.length?`<h2>Son kapananlar</h2>${K.map(kapSatir).join('')}`:'');
}
const GOR={
tek:{ad:'Tek ekran',b:['is','sayi','oran','depo','harita','malzeme','sim','uyari'],ciz(){
  const n=sonraki(),u=uyarilar().filter(x=>x.k!=='depo'),t=ac('malzeme')?2/3:1;
  return ust()+(ac('is')?n?`<div class="c nx"><button class="row" data-g="is" data-a="${esc(n.no)}">${pin(n)}<span class="f1"><span class="w el">${esc(n.ad)}</span><span class="el">${esc(n.tip)}, SLA ${esc(slaYazi(n))}</span></span>${kalanH(n)}</button><a class="go ${yolS(n)}" href="${esc(yol(n))}" aria-label="${esc(n.ad)} için yol tarifi">${I('nav')}</a></div>`:'<div class="c bos"><span class="w">Süresi yaklaşan iş yok</span></div>':'')+
  (ac('sayi')?`<div class="q q3">${st(say('toplam'),'Açık',say('yeni')?say('yeni')+' yeni':'iş','isler','bl')}${st(say('kapama'),'Kapanan','bugün','kapanan')}${st(say('proje'),'Proje',say('gunluk')+' günlük','isler')}</div>`:'')+oranDepo()+
  iki('mm',ac('harita')&&minik((enP()-36)*t,150,[28,26,14,26],.74),ac('malzeme')&&bagKutu())+
  (ac('sim')?simKutu():'')+
  (ac('uyari')?u.length?`<div class="q" style="grid-template-columns:repeat(${Math.min(3,u.length)},minmax(0,1fr))">${u.slice(0,3).map(x=>`<button class="c wa" data-g="uyarilar"><b class="${x.c}">${x.n}</b>${x.t}</button>`).join('')}</div>`:'<div class="c l">Uyarı yok</div>':'');
}},
cam:{ad:'Cam',b:['harita','hizli','sayi','oran','depo','malzeme','uyari'],ciz(){
  const n=sonraki(),u=uyarilar().filter(x=>x.k!=='depo'),v=oran()?.v.b,s=stok(),t=(a,b,g,c='')=>`<button data-g="${g}"><b class="${c}">${a}</b>${b}</button>`;
  hava(n);
  return ust()+
  (ac('harita')?minik(enP()-28,196,[29,30,10,30],.95,'cm3'):'')+
  (ac('sayi')||ac('oran')?`<div class="c cm5">${ac('sayi')?t(say('toplam'),'açık','isler')+t(say('yeni'),'yeni','isler','bl')+t(say('kapama'),'kapandı','kapanan','mi'):''}${ac('oran')?t(v==null?'-':yuzde(Math.round(v)),'başarı','ist'):''}</div>`:'')+
  (ac('uyari')?slaOneri(u):'')+(ac('hizli')?camKisa():'')+(ac('uyari')?camTakip(u):'')+
  (ac('depo')||ac('malzeme')||ac('uyari')?`<div class="cp">${ac('depo')&&depo().length?`<button data-g="depo"><b class="or">${depo().length}</b>depoya verilecek</button>`:''}${ac('malzeme')?`<button data-g="stok"><b>${topla(s.cihaz)}</b>cihaz stokta</button>${eksikN()?`<button data-g="eksik"><b class="or">${eksikN()}</b>eksik</button>`:''}`:''}${ac('uyari')?u.filter(x=>x.k!=='malzeme'&&x.k!=='randevu').map(x=>`<button data-g="uyarilar"><b class="${x.c}">${x.n}</b>${x.t}</button>`).join(''):''}</div>`:'');
}},
};
// Cam görünümünün parçaları
const hava=n=>document.documentElement.style.setProperty('--hv',`var(--${{kir:'r',tur:'o',sar:'sr',min:'m'}[acil(n)]})`);
/* ---- iş kartı ---- */
const aciliyet=j=>j.se?acil(j):'yok';
// Karttaki SLA: gün ve saat, son 3 saatte kalan süre (Mozilla listesiyle aynı).
// u1 sarı, u2 turuncu, u3 kırmızı: kartın sağ üstünden vuran ışık rengini buradan alır (kullanıcı seçimi A, 2027-01-01). Süresi dolan iş ışıksızdır.
const isikNo=j=>j.sa&&j.se>Date.now()?{sar:' u1',tur:' u2',kir:' u3'}[acil(j)]||'':'';
const slaKisa=j=>{const d=j.se-Date.now(),a=aciliyet(j);return `<span class="ks1 ${a}${isikNo(j)}" data-sk="${esc(j.no)}">${!j.se?'SLA yok':d<=0?'<b>SLA doldu</b>':j.sa&&d<=108e5?'Kalan '+kalanH(j):`${gun(j.se)}${j.sa?` <b>${saat(j.se)}</b>`:''}`}</span>`};
const tarihSaat=t=>new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short'})+' '+saat(t);
const sade=n=>String(n||'').replace(/^0+(?=\d)/,'');
// Uzun açıklamanın iki satırı görünür, dokununca tamamı açılır (kullanıcı isteği, 2026-12-27). Açıkken yazı seçilip kopyalanabilir.
function acikKutu(j){
  const t=String(j.ac||'').trim(),uz=t.length>70||t.includes('\n'),a=secim.akn===j.no;if(j.kp&&!t)return'';
  if(!uz)return`<div class="ak"><b>Açıklama</b>${esc(t)||`<span class="l">${j.ac===undefined&&!D().ornek?'Bu işin açıklaması gelmedi.':'Açıklama yazılmamış.'}</span>`}</div>`;
  return`<div class="ak uz${a?' a':''}"><button data-akn="${esc(j.no)}" aria-expanded="${a}"><b>Açıklama</b>${I('go')}</button><p>${esc(t)}</p></div>`;
}
// Adres kısa görünür, dokununca tam adres ile Google ve Yandex açılır. Git hep aynı satırdadır (kullanıcı isteği, 2026-12-27).
const sokakNe=a=>{const m=/^.*?\bM(?:AH(?:ALLES[İI])?|H)(?:\.|(?=[\s,]))[\s,]*(.+)$/i.exec(String(a||''));return m?m[1]:String(a||'')};
function adrKutu(j){
  if(j.kp&&!j.adr&&!j.a&&!j.su)return'<p class="l">Bu işin adresi Mac\'in kaydında yok.</p>';
  const p=yer(j),su=j.su,ac=secim.adr===j.no,tam=[j.adr,j.ilce].filter(Boolean).join(', '),sube=su?.ad?[su.ad,su.adr,!nrm(su.adr).includes(nrm(su.ilce))&&su.ilce].filter(Boolean).join(', '):'',yk=yerKart(j),hep=yk&&yerNe(j.no),alt=su?su.ad?su.adr:'Şubeyi açıklamadan bul':sokakNe(j.adr)||'Adres yazmıyor',nere=A.yol==='google'?'google':'yandex';
  return `<div class="kt0"><div class="adr"><button class="adk" data-adk="${esc(j.no)}" aria-expanded="${ac}">${I('igne')}<span class="f1"><b class="el">${esc(mahNe(j))}</b><small class="el">${esc(alt)}</small>${p&&!p.k?`<small class="or">${p.s?'Adresi şüpheli':'Yeri yaklaşık'}</small>`:''}</span>${I('go')}</button>${navDug(j)||`<a class="btn ${yolS(j,nere)}" href="${esc(yol(j,nere))}" aria-label="${yolYazi(j)}">${I('nav')}Git</a>`}</div>
<div class="adx${ac?' a':''}"${ac?'':' inert'}><div><p class="ad">${esc(su?sube||'Cihaz bankada, şubesi belli değil':tam)||'Adres yazmıyor'}</p>${su?`<p class="l" style="margin-top:3px">İşyerinin adresi: ${esc(tam)||'yazmıyor'}</p>`:''}${p&&!p.k&&p.s?'<p class="l" style="margin-top:3px">Varınca kapı numarasına bak.</p>':''}${hep?'':yk}<div class="i2"><a class="btn g" href="${esc(yol(j,'google'))}">${I('nav')}Google</a><a class="btn y" href="${esc(yol(j,'yandex'))}">${I('nav')}Yandex</a></div></div></div>${hep?yk:''}</div>`;
}
// SLA kutusu: iş kartında ve "Randevu gir" sayfasının üstünde aynıdır (kullanıcı seçimi A, 2027-01-01; Mozilla'da 02 rndSla).
function slaKutu(j){
  const ss=j.ss&&j.se>j.ss?Math.min(100,Math.max(0,(Date.now()-j.ss)/(j.se-j.ss)*100)):null;
  return `<div class="sk ${aciliyet(j)}"><div class="row"><span><small>${j.se?'Kalan':'SLA'}</small>${j.se?kalanH(j):'<b>Yok</b>'}</span><span class="tz">${j.ss?`Başlangıç <b>${tarihSaat(j.ss)}</b><br>`:j.ge?`Geldi <b>${geldi(j)}</b><br>`:''}${j.se?`Bitiş <b>${j.sa?tarihSaat(j.se):gun(j.se)+' gün sonu'}</b>`:''}</span></div>${ss!==null?`<span class="cb"><i style="width:${ss}%"></i></span>`:''}${j.rs?`<small style="margin-top:7px">Randevu girilebilecek son an: <b>${gun(j.rs)} ${saat(j.rs)}</b></small>`:''}</div>`;
}
function govde(j,tam){
  const bk=bkSec(j);
  const k=(t,v)=>v?`<button data-kopya="${esc(v)}" aria-label="${t} numarasını kopyala: ${esc(t==='İş emri'?sade(v):v)}"><small>${t}${I('kopya')}</small><b>${esc(t==='İş emri'?sade(v):v)}</b></button>`:'',ad=cihazAd(j),kod=j.mc&&j.mc!==ad?j.mc:'',cad=`<b>${esc(ad||'Cihaz')}</b>${kod?`<small>${esc(kod)}</small>`:''}`,p=yer(j);
  return `<div class="gv">${j.su&&!j.kp?`<p class="not"><b>Cihazı işyerinden değil bankadan alacaksın.</b> ${j.su.ad?'Yol tarifi şubeye gider.':'Hangi şube olduğu açıklamada yazıyor olabilir.'}</p>`:''}<div class="n3">${k('İş emri',j.no)}${k('Üye',bk.uno)}${k('Terminal',j.ktrm||bk.trm)}</div>${bk.bekle&&!j.kp?'<p class="l">'+esc(bk.b[1])+' üye ve terminal bilgisi bekleniyor.</p>':''}
${ad||j.sn||ipBanka(j)?`<div class="kt0">${tam||!j.sn?'':`<p class="dn0 el">${cad}</p>`}<div class="ds">${j.sn&&!tam?`<button class="sb f1" data-bk="${esc(j.sn)}" aria-label="Cihazın barkodunu aç, seri ${esc(j.sn)}">${I('bar')}${seriH(j.sn)}</button>`:`<p class="f1${tam?' el':' ns'}">${cad}</p>`}<button class="ipd" data-g="ip" data-a="${esc(j.no)}" aria-label="Bankaların IP listesi">${I('ag')}IP</button></div>${j.sn&&tam?`<button class="pp pk" data-bk="${esc(j.sn)}" aria-label="Barkodu büyüt, seri ${esc(j.sn)}">${barkod(j.sn,enP()-28)}${seriH(j.sn)}</button>`:''}</div>`:''}
${j.op?`<button class="btk" data-g="bankalar" data-a="${esc(j.no)}">${I('banka')}Tüm bankalar${j.bk?` (${j.bk.length})`:''}</button>`:''}
${j.kp?kapKutu(j):slaKutu(j)}
${adrKutu(j)}
${notKutu(j)}
${acikKutu(j)}</div>`;
}
// Kapalı iş kartı; İşler'de ve haritada seçilen işte aynıdır (kullanıcı isteği, 2027-01-01). dk: karta, hr: harita düğmesine basınca ne olacağı.
function kartUst(j,a,dk,hr){
  return `<button class="kn" ${dk}>${daire(j)}<span class="kx"><span class="w">${esc(j.ad)}</span><span class="kb">${bilgi(j)}</span>${a||!j.ac?'':`<span class="kb ka1 el">${esc(j.ac)}</span>`}${a||!j.ge?'':`<span class="kb kal" title="Geldiği gün">${geldi(j)}</span>`}</span>${slaKisa(j)}</button><span class="kdg">${yer(j)?`<button class="ka hk0" ${hr}>${I('map')}</button>`:''}<button class="ka" data-g="is" data-a="${esc(j.no)}" aria-label="${esc(j.ad)}, ayrıntılı görünüm">${I('arti')}</button></span>`;
}
function kart(j){
  const a=secim.acik===j.no;
  return `<article class="kr${a?' ac':''}">${kartUst(j,a,`data-ac="${esc(j.no)}" aria-expanded="${a}"`,`data-g="harita" data-a="${esc(j.no)}" aria-label="${esc(j.ad)}, haritada göster"`)}${a?`${j.ge?`<p class="l kge">Geldiği gün: ${geldi(j)}</p>`:''}${govde(j)}`:''}</article>`;
}
const aramaKutu=(q,yer)=>`<label class="as">${I('ara')}<input id="ara" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${yer}" aria-label="${yer}" value="${esc(q||'')}"><button class="ib" data-temiz aria-label="Aramayı temizle" ${q?'':'hidden'}>${I('x')}</button></label>`;
const bosSonuc=t=>`<div class="c"><span class="w">${t}</span><p class="l" style="margin-top:3px">Aramayı kısalt ya da süzgeci kaldır.</p></div>`;
const mahNe=j=>j.su?j.su.ad||'Şubesi belli değil':mahalle(j.adr+' '+j.ilce)?.[0]||j.ilce||'Yeri bilinmiyor';

/* ---- arama yazılırken yalnız bu bölümler yenilenir ---- */
const secStok={t:'',d:'',b:'',y:'',g:'ad',q:'',kod:'',ac:new Set()},secIs={k:'',u:'',q:''};let araQ='',secMod='';
const isUyarilari=(now=Date.now())=>[['doldu','k','SLA doldu',j=>j.se&&j.se<=now],['az','t','Süresi az kalan',j=>j.sa&&j.se>now&&j.se-now<=A.esik*DK],['yeni','b','Yeni iş',j=>j.ye],['oncelik','r','QNB, YKB Kurulum',j=>j.w?.includes('qnb')||j.w?.includes('ykb')],['banka','r','Bankadan alınacak',j=>j.su],['adres','m','Farklı adres',j=>j.w?.includes('adres')],['randevu','m','Randevu önerisi',j=>j.w?.includes('randevu')]];
// Haritadan açılan kart durum çubuğu ile alt menü arasında ortalanır, sığmazsa başından görünür (kullanıcı isteği, 2027-01-01; 01 kOrtala ile aynı).
function ortala(e){
  const r=e.getBoundingClientRect(),ust=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0,alt=$('#hdn').getBoundingClientRect().top||$('#nav').getBoundingClientRect().top||innerHeight;
  scrollBy(0,r.top-ust-Math.max(12,(alt-ust-r.height)/2));
}
function haritadanIs(no){
  const j=isler().find(x=>x.no===no);
  if(!j)return bildir('Bu iş artık açık değil');
  // Yalnız seçilen işi gizleyen süzgeçleri kaldır.
  if(secIs.k&&(secIs.k==='p')!==!!j.pr)secIs.k='';
  if(secIs.q&&!isAra(secIs.q)(j))secIs.q='';
  if(secIs.u&&!isUyarilari().find(u=>u[0]===secIs.u)?.[3](j))secIs.u='';
  secim.acik=no;
  git('isler',no);
  const k=$('#lst .kr.ac');if(k)ortala(k);
  gezYaz();
}
const LST={
ip(){
  const q=ipF(ipQ),L=TS_BANK_IP.filter(b=>!q||ipF(b[0]+' '+b[1]+' '+[b[2].m,b[2].s,b[2].t,b[2].x].flat(3).map(v=>String(v)+' '+String(v).replace(/\b0+(?=\d)/g,'')).join(' ')).includes(q));
  return L.length?`<div class="ipi">${q?'':ipSerit(L.map(b=>[b[1],b]))}${L.map(ipKart).join('')}</div>`:bosSonuc('Bu adla banka yok');
},
hedef(){
  const q=fold(hedefQ).split(/\s+/).filter(Boolean),L=depolar(),uy=ad=>q.every(w=>(fold(ad)+' '+hedefK(ad)).includes(w)),g=[...(uy('0778 Güneşli')?[hedefSatir('0778 Güneşli','0778')]:[])];
  if(!q.length){
    const son=kay.al('ts-hedef-son',[]).filter(a=>L.some(x=>x[0]===a)),yakin=L.filter(x=>!x[1]&&!son.includes(x[0])),uzak=L.filter(x=>x[1]);
    return `<section class="gr">${g.join('')}${son.map(a=>hedefSatir(a)).join('')}</section>${yakin.length?`<h2>Sitenin ilk gösterdikleri</h2><section class="gr">${yakin.slice(0,60).map(x=>hedefSatir(x[0])).join('')}</section>`:''}${uzak.length||yakin.length>60?`<p class="l">Bütün depolar ve teknisyenler arasında bulmak için adını yaz.</p>`:''}`;
  }
  const B=L.filter(x=>uy(x[0])),n=g.length+B.length;
  return n?`<section class="gr">${g.join('')}${B.slice(0,60).map(x=>hedefSatir(x[0])).join('')}</section>${B.length>60?`<p class="l">${B.length-60} kişi ya da depo daha var. Adın devamını yaz.</p>`:''}`:'<div class="c l">Bu adla depo ya da teknisyen yok. Listeyi aşağıdan yenileyebilirsin.</div>';
},
isler(){
  const U=isUyarilari();
  const Tm=isler(),k=secIs.k,L0=Tm.filter(j=>!k||(k==='p')===!!j.pr).filter(isAra(secIs.q)),UL=U.map(u=>[...u,L0.filter(u[3]).length]).filter(u=>u[4]);
  if(!UL.some(u=>u[0]===secIs.u))secIs.u='';
  const u=UL.find(x=>x[0]===secIs.u),L=yeniUst(u?L0.filter(u[3]):L0),kut=(v,n,t)=>`<button class="tk" data-ik="${v}" aria-pressed="${k===v}"><b>${n}</b>${t}</button>`,pr=Tm.filter(j=>j.pr).length;
  const h=L.map(kart).join('');
  return `<div class="q q3 is0">${kut('',Tm.length,'Toplam')}${kut('g',Tm.length-pr,'Günlük')}${kut('p',pr,'Proje')}</div>
${UL.length?`<div class="uyl">${UL.map(([v,c,t,,n])=>`<button class="uy ${c}" data-iu="${v}" aria-pressed="${secIs.u===v}"><b>${n}</b><span>${t}</span>${secIs.u===v?I('x'):''}</button>`).join('')}</div>`:''}
${h||(Tm.length?bosSonuc('Buna uyan açık iş yok'):'<div class="c">Açık iş yok.</div>')}`;
},
stok(){
  const S=secStok,E0=env(),ara=E0.filter(S.q&&S.kod?stokBarkodAra(S.kod):cihazAra(S.q)),T=ara.filter(c=>!S.t||c.tur===S.t);
  if(S.t==='aks')return turSec()+aksesuar();
  const Bk=[...new Set(T.map(c=>c.b).filter(Boolean))].map(b=>[b,T.filter(c=>c.b===b).length]).sort((a,b)=>b[1]-a[1]);if(S.b&&!Bk.some(x=>x[0]===S.b))S.b='';
  const F=T.filter(c=>!S.b||c.b===S.b),dn=F.filter(c=>c.d===1&&yasGrup(yas(c))==='dun').length,es=F.filter(c=>c.d>0&&yasGrup(yas(c))==='eski').length;if(S.y==='dun'&&!dn||S.y==='eski'&&!es)S.y='';
  const L=F.filter(c=>S.d===''||c.d===+S.d).filter(c=>!S.y||(S.y==='dun'?c.d===1:c.d>0)&&yasGrup(yas(c))===S.y);
  const kut=(v,n,t,c='')=>`<button class="tk ${c}" data-sd="${v}" aria-pressed="${S.d===v&&!S.y}"><b>${n}</b>${t}</button>`,dn0=(v,n,t,c)=>n?`<button class="${c}" data-sy="${v}" aria-pressed="${S.y===v}">${t} ${n}</button>`:'';
  const ge={ad:c=>c.ad,b:c=>BANKS[c.b]||'Bankası yazmıyor',gun:c=>yasYazi(yas(c))}[S.g],M=new Map();for(const c of L){const a=ge(c);M.has(a)?M.get(a).push(c):M.set(a,[c])}
  const G0=[...M].sort((a,b)=>S.g==='gun'?(yas(a[1][0])?.[0]??999)-(yas(b[1][0])?.[0]??999):SIRA[a[1][0].tur]-SIRA[b[1][0].tur]||b[1].length-a[1].length||a[0].localeCompare(b[0],'tr')),hep=!!(S.q||S.d||S.y||S.b||secMod)&&L.length<=60||G0.length===1;
  return turSec()+`<div class="q q4">${kut('',F.length,'Tümü')}${kut('0',F.filter(c=>!c.d).length,'Sağlam')}${kut('1',F.filter(c=>c.d===1).length,'Şüpheli','or')}${kut('2',F.filter(c=>c.d===2).length,'Arızalı','re')}</div>
${dn||es?`<div class="de">${dn0('dun',dn,'Dün şüpheli','')}${dn0('eski',es,'Eski tarihli','e')}</div>`:''}
${Bk.length>1?`<div class="cp">${[['','Tüm bankalar',T.length],...Bk.map(([b,n])=>[b,KISA[b]||BANKS[b],n])].map(([b,t,n])=>`<button data-sbk="${b}" aria-pressed="${S.b===b}">${b?`<i class="sw" style="background:${COLOR[b]||'#4d6470'}"></i>`:''}${esc(t)} ${n}</button>`).join('')}</div>`:''}
<div class="row"><div class="s3 f1">${[['ad','Model'],['b','Banka'],['gun','Gün']].map(([v,t])=>`<button data-sg="${v}" aria-pressed="${S.g===v}">${t}</button>`).join('')}</div><button class="scb" data-mod="${secMod?'':'sec'}" aria-pressed="${!!secMod}">${secMod?'Bitti':'Seç'}</button></div>${L.length!==T.length||S.q?`<p class="l">${L.length} kayıt</p>`:''}
${G0.map(([a,x])=>{const ac=hep!==S.ac.has(a),d=[0,1,2].map(i=>x.filter(c=>c.d===i).length);return `<section class="gr"><button class="gh" data-gr="${esc(a)}" aria-expanded="${ac}"><span class="f1"><span class="w el">${esc(a)}</span><span class="l el">${[d[0]&&`${d[0]} sağlam`,d[1]&&`<span class="or">${d[1]} şüpheli</span>`,d[2]&&`<span class="re">${d[2]} arızalı</span>`].filter(Boolean).join(', ')}${S.g==='ad'?ozetB(x):''}</span></span><b>${x.length}</b>${I('go')}</button>${ac?x.map(c=>cSatir(c)).join(''):''}</section>`}).join('')||bosSonuc('Buna uyan cihaz yok')}`;
},
ara(){
  if(!nrm(araQ))return '<div class="c l">İşyeri, adres, iş emri, terminal, seri numarası, model ya da banka yazabilirsin. Seri numarasının son haneleri de yeter.</div>';
  const J=isler().filter(isAra(araQ)),C=env().filter(cihazAra(araQ));
  return yerBul(araQ).map(evKart).join('')+(J.length?`<h2>Açık işler, ${J.length}</h2>${J.slice(0,20).map(j=>satir(j)).join('')}`:'')+(C.length?`<h2>Stok, ${C.length}</h2><section class="gr">${C.slice(0,40).map(c=>cSatir(c,1)).join('')}</section>${C.length>40?`<p class="l">İlk 40 kayıt gösteriliyor.</p>`:''}`:'')||bosSonuc('Bulunamadı');
}};
const SIRA={cihaz:0,diger:1,sim:2};
const ozetB=x=>{const n={};for(const c of x)if(c.b)n[c.b]=(n[c.b]||0)+1;const L=Object.entries(n).sort((a,b)=>b[1]-a[1]);return L.length?' · '+L.map(([b,k])=>esc(KISA[b]||BANKS[b])+' '+k).join(', '):''};
const turSec=()=>{const E0=env(),n=x=>E0.filter(c=>c.tur===x).length;return `<div class="cp">${[['','Hepsi',E0.length],['cihaz','Cihaz',n('cihaz')],['sim','SIM',n('sim')],['aks','Aksesuar',null]].map(([v,t,k])=>`<button data-st="${v}" aria-pressed="${secStok.t===v}">${t}${k===null?'':' '+k}</button>`).join('')}</div>`};
function cSatir(c,adli){
  const sec=secMod&&adli!==1,g=yasGrup(yas(c)),b=secStok.g==='b'&&adli!==1;
  return `<button class="cr" ${sec?`role="checkbox" aria-checked="${sepet.has(c.s)}" data-sec0`:'data-bk'}="${esc(c.s)}">${sec?`<span class="kc">${I('tik')}</span>`:''}<span class="f1">${seriH(c.s)}<small class="el">${adli===1||secStok.g!=='ad'?esc(c.ad):esc(c.k)}</small></span><span class="sg0">${b?'':rozetB(c.b,KISA[c.b]||BANKS[c.b])}<span class="${c.d?'d'+c.d:''}">${c.d?DURUM[c.d][0]+(g==='dun'?', dün':g==='eski'?', eski':''):yasKisa(yas(c))}</span></span></button>`;
}
const yasKisa=y=>!y||y[1]===Infinity?(y?.[0]?`en az ${y[0]} gün`:''):y[0]===y[1]?(y[0]===0?'bugün':y[0]===1?'dün':y[0]+' gün'):`${y[0]}-${y[1]} gün`;
// Seri numarası olmayan malzeme: kod toplamından seri numaralılar düşülür.
function aksesuar(){
  const E0=env(),A0={},Dg={},q=arar(secStok.q);
  for(const[k,n]of Object.entries(V.stok?.stok?.k||{})){
    const p=parse(k),v=n.map((x,i)=>Math.max(0,x-(E0.length?E0.filter(c=>c.k===k&&c.d===i).length:0)));if(!p.adp&&(p.sim||p.model)&&E0.length||!v.some(Boolean))continue;
    const[h,ad]=p.adp?[A0,cihaz(p.adp)+' adaptör']:[Dg,k.replace(/_/g,' ')];if(!q(ad,k))continue;const x=h[ad]??=[0,0,0];v.forEach((y,i)=>x[i]+=y);
  }
  const yaz=h=>Object.entries(h).sort((a,b)=>b[1][0]-a[1][0]).map(([ad,n])=>`<div class="job"><span class="f1 w">${esc(ad)}</span><span class="sg" style="font-weight:650">${n.map((x,i)=>x?`<span class="${i?DURUM[i][1]:''}">${x} ${DURUM[i][0].toLocaleLowerCase('tr')}</span>`:'').filter(Boolean).join('<br>')}</span></div>`).join('');
  return (Object.keys(A0).length?`<h2>Adaptörler</h2>${yaz(A0)}`:'')+(Object.keys(Dg).length?`<h2>Diğer malzeme</h2>${yaz(Dg)}`:'')||'<div class="c">Seri numarası olmayan malzeme görünmüyor.</div>';
}

/* ---- telefondan stok işlemi: seçilen cihazların hepsi tek formda gider (kullanıcı isteği, 2026-12-27). Telefon yalnız istek yazar; formu Mac'teki TEKNOSER uygulaması doldurur.
   islem/istek: telefonun yazdığı, islem/durum: Mac'in cevabı. Her istek bir kez çalışır, hiçbir adım kendiliğinden tekrarlanmaz. ---- */
let IS={},isBas=null,isSon='',yerSon='';const yerIz=()=>{const q=IS.istek,n=q?.is==='yer'&&yerNe(q.no);return n?q.id+n.d+(n.c?.a||''):''};const TURK=['saglam','supheli','arizali'],BEKLE=40e3,SORGU=['yer','stok','adres','seri','giden','gelen','pos','posal'];
const giden=()=>kay.al('ts-giden',{}),gitti=n=>giden()[n]>(Number(V.stok?.simt)||0);
// Geçerli işlem: telefonda kapatılmamış son istek ve varsa Mac'in ona verdiği cevap
function islemNe(){
  const q=IS.istek,d=IS.durum;if(!q?.id||SORGU.includes(q.is)||q.id===kay.al('ts-islem-bitti',''))return null;
  const c=d?.id===q.id?d:null;if(!c&&Date.now()-q.t>9e5)return null;
  // Mac'ten on bir dakikadır haber yoksa (en uzun bekleyiş on dakika) bağlantı kopmuştur.
  return{q,c,d:c?c.d!=='bitti'&&Date.now()-c.t>66e4?'kopuk':c.d:(q.onay==='vazgec'?'vazgec':Date.now()-q.t>BEKLE?'yok':'bekle')};
}
const islemYolda=()=>{const x=islemNe();return x&&!['bitti','vazgec','yok','kopuk'].includes(x.d)?x:null};
// Sonucu okunup kapatılmadan aynı ekranda yenisi başlamaz.
const islemDolu=k=>islemYolda()||islemNe()?.q.is===k;
// Mac telefondan işleme hazır mı: hazir, kapali (menüden kapatılmış), yok (uygulama çalışmıyor), uzak (Mac'ten haber yok), eski (sürüm bildirmiyor)
const macHal=()=>{const n=V.nabiz||{};return D().ornek?'hazir':Date.now()-(Number(n.tel?n.mt:n.t)||0)>20*DK?'uzak':n.m||'eski'};
const MACNE={kapali:"Mac'te TEKNOSER menüsündeki \"Telefondan İşlem\" kapalı. Onu aç.",yok:"Mac'te TEKNOSER uygulaması çalışmıyor. Onu aç.",uzak:"Mac kapalı ya da uykuda, haber gelmiyor."};
async function istekYaz(v){
  if(!db)return bildir('Örnek veride işlem yapılmaz');
  const eski=IS.istek;IS.istek=v;ciz();
  try{await db.doc('islem/istek').set(v)}catch(e){IS.istek=eski;isBas=null;ciz();return bildir('Gönderilemedi, internetini kontrol et')}
  if(v.is==='posal'||!v.onay&&v.cevap===undefined)setTimeout(()=>{if(IS.istek?.id===v.id&&IS.durum?.id!==v.id&&(islemEkran()||SORGU.includes(v.is)))v.is==='yer'?yerCiz():OKU.includes(v.is)?sorguCiz():v.is==='adres'?adresKart():v.is==='stok'?stokCiz():ciz()},BEKLE+500);
}
/* ---- "Doğru yerini bul": yeri kesin olmayan tek işi Mac'teki Yandex betiği (07) birkaç ayrı yazımla arar. Hiçbir şey gönderilmez, SAP'a dokunulmaz.
   Aynı kapı ya da aynı sokakta aynı adlı işyeri çıkarsa yer kendiliğinden düzelir; emin olunamazsa adayları kullanıcı seçer. ---- */
const sadeNo=n=>String(n||'').replace(/\D/g,'').replace(/^0+/,'');
/* ---- "Yandex'te kalsın" (kullanıcı isteği, 2027-01-01: "bazı işleri yapıyorum ama silmemem gerekiyor", "sadece haritada gözüksün"): haritada seçilen işin kartındaki yer imi.
   İşaretli iş kapanınca Mac (07 sweep) onu Yandex listesinden silmez. "yer" isteğiyle gider, SAP'a dokunmaz: sec 8 kalsın, 9 silinsin. Mac almadan seçim bitmiş sayılmaz; panel açıkken yeniden denenir.
   ts-kal: {iş no: {k: 1|0, t: basıldığı an, g: son gönderme, s: Mac'in aldığı an}}. Mozilla'da seçilenler özetle gelir (ozet.kal, 09 panel.py). ---- */
const kalL=()=>kay.al('ts-kal',{}),kalIs=q=>q?.is==='yer'&&/^[89]$/.test(q.sec);let kalZ=0;
function kalVar(no){const n=sadeNo(no),y=kalL()[n],L=V.ozet?.kal;return y&&(!y.s||!Array.isArray(L)||Date.now()-y.s<6e5)?!!y.k:Array.isArray(L)&&L.includes(n)}
const kalDug=j=>`<button class="ymi" data-kal="${esc(j.no)}" aria-pressed="${kalVar(j.no)}" aria-label="İş kapansa da Yandex'te kalsın">${I('kyt')}</button>`;
function kalYazi(j){const y=kalL()[sadeNo(j.no)],b=y&&!y.s,m=b?['yok','uzak','eski'].includes(macHal())?" · Mac'e henüz ulaşmadı":" · Mac'e iletiliyor":'';return`<p class="l kaln">${kalVar(j.no)?"İş kapansa da Yandex'te kalır"+m:b?'Kapanınca silinecek'+m:''}</p>`}
function kalCiz(){const e=$('#hk [data-kal]'),j=e&&bul(e.dataset.kal);if(!j)return;e.setAttribute('aria-pressed',kalVar(j.no));const p=$('#hk .kaln');if(p)p.outerHTML=kalYazi(j)}
function kalBas(no){
  const n=sadeNo(no);if(!bul(no)||n.length<3)return;if(!db||V.ozet?.ornek)return bildir('Örnek veride seçilmez');
  const L=kalL(),k=+!kalVar(n);for(const x in L)if(Date.now()-L[x].t>12096e5)delete L[x];
  L[n]={k,t:Date.now()};kay.yaz('ts-kal',L);kalYolla();kalCiz();
}
// Başka bir istek sürerken araya girmez, sonucu okunmamış işlemin üstüne yazmaz; sırası gelince gider.
async function kalYolla(){
  clearTimeout(kalZ);const L=kalL(),q=IS.istek,d=IS.durum;
  if(kalIs(q)&&d?.id===q.id&&d.d==='bitti'&&d.k==='tamam'){const y=L[q.no];if(y&&!y.s&&y.k===+(q.sec==='8')&&y.t<=q.t){y.s=Date.now();kay.yaz('ts-kal',L);kalCiz()}}
  const n=Object.keys(L).find(n=>!L[n].s);if(!n||!db||!V.ozet||V.ozet.ornek)return;
  kalZ=setTimeout(kalYolla,5000);
  const y=L[n],eski=q,yr=q?.is==='yer'&&yerNe(q.no)?.d;
  if(document.hidden||['yok','uzak','eski'].includes(macHal())||kalIs(q)&&!(d?.id===q.id&&d.d==='bitti')&&Date.now()-q.t<BEKLE||islemNe()||yr==='ara'||yr==='aday'||adresYolda()||sorguYolda()||y.g&&y.g>=y.t&&Date.now()-y.g<9e4)return;
  const v={v:1,id:'yer-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),t:Date.now(),is:'yer',no:n,sec:y.k?'8':'9'};
  y.g=Date.now();kay.yaz('ts-kal',L);IS.istek=v;try{await db.doc('islem/istek').set(v)}catch{if(IS.istek===v)IS.istek=eski}
}
function yerNe(no){
  const q=IS.istek,d=IS.durum;if(q?.is!=='yer'||kalIs(q)||sadeNo(q.no)!==sadeNo(no)||q.id===kay.al('ts-yer-kapat','')||!(Date.now()-q.t<18e5))return null;
  const c=d?.id===q.id?d:null;return{q,c,d:c?c.d==='bitti'?c.k:Date.now()-c.t>12e4?'mac':'ara':Date.now()-q.t>BEKLE?'mac':'ara'};
}
const yerAranan=()=>{const q=IS.istek;return q?.is==='yer'&&yerNe(q.no)?.d==='ara'?q.no:''};
const yerCiz=()=>{if(G[G.length-1][0]==='harita'&&$('#hk')){haritaKur(false);const j=H.no&&bul(H.no),p=j&&yer(j);if(j)haritaSec(H.no,!!p?.k&&H.sy!==p.x+'|'+p.y)}else ciz()};
// "Doğru adresi yaz" (kullanıcı isteği, 2026-12-28): bulunan seçenekler yanlışsa kullanıcı adresi kendisi yazar, Mac o adresi Yandex'te arar ve işin yeri o olur.
// Kutu işin adresiyle dolu gelir: yinelenen "cadde cadde", bölünmüş kelime, posta kodu ve ilçe atılmıştır.
// Açıklamadaki adresi bulan kural Mozilla'dakinin (01) aynısıdır, orada değişince burada da değişir (not-adres.test.cjs farkı yakalar).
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
      return tsAdrSon(out,1).a||out;
    }
    return '';
  }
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
      var bul=tsAdrSon(seg.replace(phone,' '));
      return {txt:txt,ilce:hit?N[D.indexOf(hit)]:'',adr:ha.indexOf(fd(bul.a).replace(/[^a-z0-9]/g,''))<0?bul.a:''};
    }
    return null;
  }
// Açıklamada yazan başka adres (kullanıcı isteği, 2027-01-01). a: okunacak hali, m: aranacak hali, kesin: "adres:" diye yazılmış. Adres okunamadıysa a boştur.
function notYer(j){
  if(!j?.w?.includes('adres')||j.su)return null;
  const k=tsNoteAdr(j.adr,j.ac),h=k?null:tsNoteHint(j.adr,j.ilce,j.ac),a=k||h?.adr||'';if(!a)return{a,m:'',i:h?.ilce||''};
  const i=tsAdrSon(a,1).i,m=adrDuz(a);return{a,i,kesin:!!k,m:i&&nrm(i)!==nrm(j.ilce)&&!nrm(m).endsWith(nrm(i))?m.slice(0,80)+', '+i:m};
}
const yerYazilir=j=>!j.su&&!!(db||V.ozet?.ornek);
function notKutu(j){
  const n=notYer(j);if(!n)return'';
  if(!n.a)return`<p class="not"><b>Açıklamada başka bir adres${n.i?` olabilir: ${esc(n.i)}.</b>`:' yazıyor.</b>'} Yola çıkmadan açıklamanın tamamını oku.</p>`;
  return`<section class="not nta"><b>Açıklamada başka bir adres ${n.kesin?'yazıyor':'olabilir'}</b><p>${esc(n.a)}</p>${yerYazilir(j)&&yzA.no!==j.no?`<button class="btn" data-yaz="${esc(j.no)}" data-yzn>${I('igne')}Bu adresi kullan</button>`:''}</section>`;
}
let yzA={no:'',m:''};
const adrDuz=a=>{const Y='cadde(?:s[iİ])?|cad|cd|sokak|soka[gğ][ıi]|sok|sk',t=sokakNe(a).replace(/\s+/g,' ').trim().replace(new RegExp('((?:^|[\\s.])(?:'+Y+')\\.?)(?:\\s+(?:'+Y+')\\.?)+(?=[\\s,:]|$)','giu'),'$1').replace(/(\p{L}{3,})\s+(T[Iİ]|S[Iİ]|L[Iİ]|R[Iİ]|N[Iİ]|D[Iİ]|LAR|LER)(?=[\s,.]|$)/gu,'$1$2');return adrHarf((t.match(/^.*?(?:^|[\s.,:])(?:no|numara|n)\s*[.:]*\s*\d{1,4}(?:\s*\/?\s*\p{L}(?!\s*[.:]+\s*\d))?(?![\p{L}\d])/iu)||[t])[0])};
const adrHarf=a=>String(a).replace(/[^\p{L}\d .,:/&'’()+-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,100);
// Açıklamada adres yazıyorsa kutu onunla dolu gelir, kayıtlı adres tek dokunuştur. × kutuyu boşaltır (kullanıcı isteği, 2027-01-01: "hepsini silmek zorunda kalıyorum").
const yzHazir=j=>{const n=notYer(j)?.m;return n?[['Açıklamadaki',n],['Kayıtlı',adrDuz(j.adr)]].filter(e=>e[1]):[]};
const adrForm=j=>{const H=yzHazir(j);return `<section class="c is0 yrk"><b class="w">Doğru adresi yaz</b><p class="l">Cadde ya da sokak ile kapı numarası yeter.</p>${H.length>1?`<div class="yzs" role="group" aria-label="Hazır adresler">${H.map(([y,m])=>`<button data-yzs="${esc(m)}" aria-pressed="${m===yzA.m}">${y}</button>`).join('')}</div>`:''}<div class="yzk"><textarea id="yadr" rows="2" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="100" aria-label="İşin doğru adresi">${esc(yzA.m)}</textarea><button class="ib" data-yzsil aria-label="Adresi sil" ${yzA.m?'':'hidden'}>${I('x')}</button></div><div class="i2"><button class="btn" data-yzkap>Vazgeç</button><button class="btn p" data-yzara="${esc(j.no)}">${I('ara')}Bul</button></div></section>`};
// Kutudaki yazı değişince × ile hazır adres düğmeleri ona uyar.
const yzBoy=e=>{if(e?.style){e.style.height='auto';e.style.height=e.scrollHeight+'px'}}; // uzun adres kesilmesin
function yzYaz(m,kutu){yzA.m=m;const e=$('#yadr');if(kutu&&e)e.value=m;yzBoy(e);const x=$('[data-yzsil]');if(x)x.hidden=!m;document.querySelectorAll('[data-yzs]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.yzs===m))}
// oku: uyarıdaki "Bu adresi kullan"; adres hazır olduğu için klavye açılmaz, Bul'a basmak yeter.
function adrAc(no,oku){const j=bul(no);if(!j)return;yzA={no:j.no,m:notYer(j)?.m||adrDuz(j.adr)};if(oku)secim.adr=j.no;yerCiz();const e=$('#yadr');if(!e)return;yzBoy(e);if(!oku){e.focus();e.setSelectionRange(e.value.length,e.value.length)}e.scrollIntoView({block:'center',behavior:oku&&!azHar()?'smooth':'auto'})}
function adrAra(no){const m=adrHarf($('#yadr')?.value??yzA.m);if(m.replace(/[^\p{L}]/gu,'').length<3)return bildir('Cadde ya da sokak adını yaz');if(yerAra(no,undefined,m)){yzA.no='';yerCiz()}}
function yerAra(no,sec,adres){
  const j=bul(no),n=sadeNo(no);if(!j||n.length<3)return;
  if(V.ozet?.ornek)return bildir('Örnek veride arama yapılmaz');
  if(islemYolda())return bildir('Önce açık stok işlemini bitir');
  if(adresYolda())return bildir('Önce haritadaki arama bitsin');
  if(yerAranan()||sorguYolda())return bildir(sadeNo(yerAranan())===n?'Zaten aranıyor':'Önce süren arama bitsin');
  istekYaz({v:1,id:'yer-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),t:Date.now(),is:'yer',no:n,...(sec===undefined?{}:{sec:String(sec)}),...(adres?{adres}:{})}).then(yerCiz);return true;
}
// Bulunan yer hemen kullanılır; Mac kendi kaydını gönderince bu kopyaya gerek kalmaz. Adres değişirse eski yer geçmez.
function yerIsle(){
  const c=IS.durum,q=IS.istek,B=kay.al('ts-yerler',{});
  if(q?.is==='yer'&&c?.id===q.id&&c.d==='bitti'&&c.k==='tamam'&&Array.isArray(c.yer)&&c.yer.every(Number.isFinite)){const j=isler().find(x=>sadeNo(x.no)===sadeNo(q.no));if(j&&B[j.no]?.t!==c.t){
    if(j.m&&!j.su&&G[G.length-1][0]==='supadr')bildir('Konum düzeltildi · '+j.ad);
    for(const k in B)if(Date.now()-B[k].t>2*864e5)delete B[k];B[j.no]={a:c.yer[0],o:c.yer[1],adr:j.adr,t:c.t,...(q.adres||q.sec!==undefined?{el:1}:{})};kay.yaz('ts-yerler',B)}}
  for(const j of isler()){const y=B[j.no];if(y&&!j.su&&y.adr===j.adr&&(y.el||j.m||!j.a)){j.a=y.a;j.o=y.o;delete j.m;delete j.s}}
}
// Yalnız haritada şüpheli işaretlenen işyerleri. Şube konumu ayrı yönetilir.
const supheliAdresler=()=>isler().filter(j=>!j.su&&j.m&&j.a&&j.o);
function yerKart(j,har){
  if(j.kp||j.su||!db&&!V.ozet?.ornek)return'';const n=yerNe(j.no),k=yer(j)?.k,dg=(y,s='')=>`<button class="btn yrd" data-yer="${esc(j.no)}"${s}>${I('ara')}${y}</button>`;
  const yz=(y,s='')=>`<button class="btn yrd${s}" data-yaz="${esc(j.no)}">${I('igne')}${y}</button>`;
  if(yzA.no===j.no)return adrForm(j);
  if(!n)return k?har?'':yz('Yeri yanlışsa düzelt'):`<div class="i2 yr2">${dg('Yerini bul')}${yz('Adresi yaz')}</div>`;
  const{c,d}=n,kap='<button class="btn" data-yerk>Kapat</button>',kutu=(s,b,i,a='')=>`<section class="c is0 yrk ${s}" role="status"><b class="w">${b}</b>${i}${a?`<div class="i2">${a}</div>`:''}</section>`;
  if(d==='ara')return kutu('','<i class="don" aria-hidden="true"></i>Doğru yeri aranıyor',`<p class="l">${esc(c?.a||"Mac'e soruluyor")}</p>`);
  if(d==='tamam')return kutu('iyi','Yeri bulundu',`<p style="margin-top:3px">${esc(c.m)}</p>`,kap+yz('Yanlışsa düzelt'));
  if(d==='aday')return kutu('uyar','Hangisi doğru?',`<p class="l">${n.q.adres?'Yazdığın adresin aynısı çıkmadı.':'Kesin eşleşen çıkmadı.'} Doğru olanı seç, işin yeri o olur.</p><div class="yrl">${(c.l||[]).slice(0,5).map((x,i)=>`<div><button data-yer="${esc(j.no)}" data-yers="${i}"><b>${esc(x.ad)}</b><span class="l">${esc(x.adr)}</span>${x.n?`<span class="or">${esc(x.n)}</span>`:''}</button>${x.yer?.every?.(Number.isFinite)?`<a href="https://yandex.com.tr/maps/?pt=${x.yer[1]}%2C${x.yer[0]}&z=18&l=map" aria-label="${esc(x.ad)}, Yandex'te gör">${I('map')}</a>`:''}</div>`).join('')}</div>${yz('Hiçbiri değil, adresi yazayım',' p')}`,kap+dg('Yine ara'));
  const m=d==='mac'?macHal()!=='kapali'&&MACNE[macHal()]||"Mac cevap vermedi. Mac'te TEKNOSER uygulaması açık olmalı.":c.m||'Yer bulunamadı.';
  return kutu(d==='yok'?'uyar':'kotu',d==='yok'?'Yandex\'te bulunamadı':'Aranamadı',`<p style="margin-top:3px">${esc(m)}</p>${d==='yok'?yz('Doğru adresi yaz',' p'):''}`,kap+dg('Yine ara'));
}
/* ---- "Şimdi oku": Mac'teki TeknoDesk stok listesini hemen okur, hiçbir şey göndermez. Stok 10 dakikadan eskiyse stok sayfaları açılınca kendisi ister. ---- */
const STOKG=['stok','sim','depo','gonder','tur'];
function stokNe(){
  const q=IS.istek,d=IS.durum;if(q?.is!=='stok'||!(Date.now()-q.t<18e5))return null;
  const c=d?.id===q.id?d:null;return{q,c,d:c?c.d==='bitti'?c.k:Date.now()-c.t>12e4?'mac':'oku':Date.now()-q.t>BEKLE?'mac':'oku'};
}
const stokAcik=()=>STOKG.includes(G[G.length-1][0]);
const stokCiz=()=>{const e=$('.stz');if(e)e.outerHTML=stokZaman()};
function stokIste(el){ // el: düğmeye basıldı
  if(V.ozet?.ornek||!db)return el&&bildir('Örnek veride okunmaz');
  if(stokNe()?.d==='oku')return el&&bildir('Zaten okunuyor');
  const y=IS.istek?.is==='yer'&&yerNe(IS.istek.no)?.d;
  if(islemNe()||y==='ara'||y==='aday'||adresYolda()||sorguYolda())return el&&bildir('Önce açık işlemi bitir');
  if(!el&&(Date.now()-(Number(V.stok?.simt)||0)<6e5||Date.now()-kay.al('ts-stok-ist',0)<3e5||['yok','uzak','eski'].includes(macHal())))return;
  kay.yaz('ts-stok-ist',Date.now());istekYaz({v:1,id:'stok-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),t:Date.now(),is:'stok'}).then(stokCiz);
}
// Mac okudu, liste bir dakikaya kadar gelir: gelene kadar sık bakılır.
let stokB='';function stokGeldi(){const n=stokNe();stokCiz();if(n?.d!=='tamam'||stokB===n.q.id||Date.now()-n.c.t>12e4)return;stokB=n.q.id;[25,50,80].forEach(s=>setTimeout(()=>{if((Number(V.stok?.simt)||0)<n.q.t-6e4)self.tpWeb?.tazele?.()},s*1000))}
const islemEkran=()=>['gonder','tur','panel','macsiz','hedef','rnd','kap'].includes(G[G.length-1][0]);
function islemBasla(k,ek){ // k: gonder, tur ya da dene (yalnız okur: formu ve stok listesini açar, cihazı arar, kapatır)
  const dene=k==='dene',SL=dene?[sepetL()[0]||env()[0]].filter(Boolean):secL(k).slice(0,MACN),c=SL[0],y=TURK[+yeniTur];if(!c&&k!=='depolar'||islemDolu(k)||k==='tur'&&yeniTur==='')return;
  if(V.ozet?.ornek)return bildir('Örnek veride işlem yapılmaz');
  const id=k+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);isBas=null;
  if(k==='depolar'){istekYaz({v:1,id,t:Date.now(),is:k});return scrollTo(0,0)}
  istekYaz({v:1,id,t:Date.now(),is:k,...(SL.length>1?{L:SL.map(c=>[c.s,c.k,TURK[c.d]])}:{sn:c.s,kod:c.k,tur:TURK[c.d]}),...(k==='tur'||ek==='tur'?{yeni:k==='tur'?y:TURK[c.d?0:2]}:{depo:k==='gonder'?hedef.k:GUNES.k})});scrollTo(0,0);
}
function islemCevap(x){ // evet: SAP'a gönder, vazgec: bırak, s1/s0: sitenin sorusuna cevap, kapat: sonucu kaldır
  const n=islemNe();if(!n)return;const{q,c}=n;
  if(x==='cik'&&q.is==='kapat'){kay.yaz('ts-islem-bitti',q.id);isBas=null;G=G.filter(e=>!(['is','rnd','kap'].includes(e[0])&&e[1]===q.isno));return yeniEkran(G[G.length-1][2],false,-1)}
  if(x==='cik'){kay.yaz('ts-islem-bitti',q.id);isBas=null;kay.yaz('ts-rd-son',{...Object.fromEntries(Object.entries(kay.al('ts-rd-son',{})).filter(e=>rdT(e[1].g)>Date.now()-3*864e5)),[q.isno]:{g:q.gun,s:q.saat}});return geri()}
  if(x==='kapat'){kay.yaz('ts-islem-bitti',q.id);isBas=null;if(n.d==='yok')return istekYaz({...q,onay:'vazgec'});return ciz()}
  if(basildi(n))return;const bas=()=>{isBas={id:q.id,no:c?.no||'',x}};
  if(x==='evet'){if(n.d!=='hazir'||!c.no)return;bas();return istekYaz({...q,onay:'evet',no:c.no})}
  if(x==='vazgec'){bas();return istekYaz({...q,onay:'vazgec',no:c?.no||''})}
  if(n.d==='soru'&&c.no){bas();istekYaz({...q,no:c.no,cevap:x==='s1'})}
}
// Bu adımda düğmeye basıldıysa Mac'in cevabı gelene kadar ikinci basış alınmaz.
const basildi=n=>isBas?.id===n.q.id&&isBas.no===(n.c?.no||'')?isBas.x:'';
function islemGeldi(){ // tamamlanan cihaz listeden düşer; stok yeniden okunana kadar depoda da görünmez
  const c=IS.durum,q=IS.istek;if(c?.d!=='bitti'||c.is==='dene'||q?.id===c.id&&q.is==='dene'||!(Date.now()-c.t<864e5))return;
  // Çok cihazda yalnız sitenin "başarılı" yazdıkları düşer.
  const o=giden(),N=(Array.isArray(c.r)?c.r.filter(x=>x[1]==='tamam').map(x=>x[0]):c.k==='tamam'?[c.sn||(q?.id===c.id?q.sn:'')]:[]).filter(s=>s&&!(o[s]>=c.t));if(!N.length)return;
  const g=Object.fromEntries(Object.entries(o).filter(e=>Date.now()-e[1]<2*864e5));for(const s of N){g[s]=c.t;sepet.delete(s)}kay.yaz('ts-giden',g);sepetYaz();
}
const SONUC={kismen:['uyar','Hepsi gitmedi'],tamam:['iyi','Tamamlandı'],hata:['kotu','Olmadı'],iptal:['','Vazgeçildi'],belirsiz:['uyar','Sonuç belli değil']};
function islemKart(k){
  const n=islemNe();if(!n)return'';if(/^(randevu|nedenler|kapat|sorunlar)$/.test(n.q.is))return rdKart(k,n);
  const{q,c,d}=n,t=q.is==='tur',dl=q.is==='depolar',dn=q.is==='dene'||dl,ad=dl?'Depo listesi':dn?'Bağlantı denemesi':t?'Stok türü değiştir':'Stok transfer et',cok=q.L?.length,cz=cok?null:cihazBul(q.sn),kisa=cok?cok+' cihaz':dl?'':esc(cz?.ad||q.kod)+', sonu '+esc(q.sn.slice(-3)),kim=dl?'':`<p class="ik">${cok?kisa:esc(cz?.ad||q.kod)+' '+seriH(q.sn)}</p>`;
  // Çok cihazda her satır: ad, seri, sağda tür ya da sonuç; altında nedeni
  const cl=(L,sag,alt)=>`<ul class="onl">${L.map(x=>`<li><span class="f1"><span class="on1"><span>${seriH(x[0])}</span><span class="el">${esc(cihazBul(x[0])?.ad||'')}</span></span>${alt?.(x)?`<small>${esc(alt(x))}</small>`:''}</span>${sag(x)}</li>`).join('')}</ul>`;
  if(k==='panel'){if(dn||d==='bitti'||d==='vazgec'||d==='yok'||d==='kopuk')return'';return `<button class="c is0" data-g="${q.is}"><span class="bs0"><span class="f1"><span class="w el">${d==='hazir'?'Onayını bekliyor':d==='soru'?'Site soru soruyor':ad}</span><span class="l el">${kisa}</span></span>${I('go')}</span></button>`}
  if(dl&&!['gonder','hedef'].includes(k))return'';if(k==='hedef'&&!dl)return'';
  if(k!==q.is&&!dn)return ['bitti','vazgec','yok','kopuk'].includes(d)?'':`<button class="c is0" data-g="${q.is}"><span class="bs0"><span class="f1 w">Önce açık işlemi bitir: ${ad}</span>${I('go')}</span></button>`;
  const bs=basildi(n),dg=(x,y,s='')=>`<button class="btn ${s}" data-isl="${x}" ${bs?'disabled':''}>${bs===x?'İletiliyor':y}</button>`,kutu=(s,b,i,a='')=>`<section class="c is0 ${s}" role="status"><b class="w">${b}</b>${kim}${i}${a?`<div class="i2" style="margin-top:12px">${a}</div>`:''}</section>`,nk='<i class="don" aria-hidden="true"></i>';
  if(d==='bekle')return kutu('',nk+"Mac'e soruluyor",`<p class="l">${dl?'Mac formu açıp depo ve teknisyen listesini okuyacak. Hiçbir şey seçilmez ve gönderilmez.':dn?'Mac formu ve stok listeni açıp kapatacak. Hiçbir şey gönderilmez.':'Mac formu hazırlayıp özeti buraya getirecek.'}</p>`,dg('vazgec','Vazgeç'));
  if(d==='yok')return kutu('uyar','Mac cevap vermedi',`<p style="margin-top:6px">${MACNE[macHal()]||`Mac açık görünüyor ama istek ona ulaşmadı. Mac'te TEKNOSER${WEB?'':' ve TEKNOSER Paneli'} uygulamasını kapatıp yeniden aç.`}</p><p class="l">Bir şey gönderilmedi.</p>`,dg('kapat','Kapat'));
  if(d==='kopuk'){const g=['gonderiliyor','soru','mac'].includes(c.d);return kutu('uyar',"Mac'ten haber kesildi",`<p class="l">${g?"SAP'a gidip gitmediği belli değil. Yeniden denemeden önce TeknoDesk'te kontrol et.":"Onay verilmediği için SAP'a gönderilmedi."}</p>`,dg('kapat','Kapat'))}
  if(d==='vazgec')return kutu('','Vazgeçildi','<p class="l">SAP\'a bir şey gönderilmedi.</p>',dg('kapat','Kapat'));
  if(d==='calisiyor')return kutu('',nk+esc(c.a||'Hazırlanıyor'),'<p class="l">'+(dn?'Hiçbir şey seçilmez ve gönderilmez.':"Mac formu dolduruyor. Sen onaylamadan SAP'a gönderilmez.")+'</p>',dg('vazgec','Vazgeç'));
  if(d==='hazir'){
    const o=c.ozet||{},st=(a,b)=>b?`<div><dt>${a}</dt><dd>${b}</dd></div>`:'',tr=x=>{const i=TURK.indexOf(x);return i<0?esc(x):`<span class="d${i}">${DURUM[i][0]}</span>`},hy=!t&&!hedefTut(q.depo||GUNES.k,o.hedef||''),bk=!t&&!hy&&q.depo!==GUNES.k;
    return `<section class="c is0 ${hy?'kotu':bk?'uyar':'iyi'}" role="status"><b class="w">${hy?'Form hazır ama hedef yanlış':'Form hazır, son onay senin'}</b><dl class="onz">${cok?st('Cihaz',esc(o.adet)+' adet'):st('Cihaz',esc(cz?.ad||o.kod))+st('Seri no',seriH(String(o.sn||'')))+st('Kod',esc(o.kod))+st('Adet',esc(o.adet))}${t?(cok?'':st('Şu anki tür',tr(o.tur)))+st('Yeni tür',tr(o.yeni)):(cok?'':st('Tür',tr(o.tur)))+st('Çıkan depo',esc(o.mevcut))+st('Hedef depo',`<span class="${bk||hy?'or':''}">${esc(o.hedef)}</span>`)}</dl>${o.yok?.length?`<p class="or" style="margin-top:10px"><b>${o.yok.length} cihaz eklenemedi, bunlar gitmeyecek:</b></p>${cl(o.yok,()=>'',x=>x[1])}<p style="margin-top:12px"><b>Gidecek olanlar</b></p>`:''}${cok?cl(o.L||[],x=>tr(x[2]||q.L.find(y=>y[0]===x[0])?.[2])):''}${hy?'<p class="re" style="margin-top:8px">Formdaki hedef, seçtiğin depo değil. Vazgeçip yeniden dene.</p>':bk?`<p class="or" style="margin-top:8px">${cok?'Bu cihazlar':'Bu cihaz'} Güneşli deposuna gitmiyor. Hedefi bir kez daha oku.</p>`:''}<div class="i2" style="margin-top:12px">${dg('vazgec','Vazgeç')}${hy?'':dg('evet',"SAP'a gönder",'p')}</div><p class="l" style="margin-top:8px">On dakika içinde onaylamazsan Mac formu kapatır.</p></section>`;
  }
  if(d==='gonderiliyor')return kutu('',nk+"SAP'a gönderildi, sonuç bekleniyor",'<p class="l">Sayfayı kapatsan da sonuç burada kalır. Yeniden gönderme.</p>');
  if(d==='soru')return kutu('uyar','Site soruyor',`<p style="margin-top:6px">${esc(c.m)}</p>`,dg('s0','Hayır')+dg('s1','Evet','p'));
  if(d==='mac')return kutu('uyar',"Mac'te cevap bekliyor",`<p style="margin-top:6px">${esc(c.m)}</p><p class="l">Site bir pencere açtı. Bunu Mac'in ekranında yanıtla.</p>`);
  const r=SONUC[c.k]||SONUC.belirsiz,RL=Array.isArray(c.r)&&c.k!=='tamam'?[...c.r].sort((a,b)=>(a[1]==='tamam')-(b[1]==='tamam')):[];
  if(dn)return kutu(r[0],c.k==='tamam'?dl?'Liste okundu':'Bağlantı çalışıyor':r[1],`<p style="margin-top:6px">${esc(c.m)}${dl&&c.k==='tamam'&&!(V.stok?.depolar?.t>=c.t-9e4)?' Bir iki dakika içinde burada görünür.':''}</p>`,dg('kapat','Tamam','p'));
  return kutu(r[0],r[1],`<p style="margin-top:6px">${esc(c.m)}</p>${RL.length?cl(RL,x=>`<span class="${x[1]==='tamam'?'gr0':x[1]==='hata'?'re':'or'}">${x[1]==='tamam'?'Gitti':x[1]==='hata'?'Olmadı':'Belli değil'}</span>`,x=>x[1]==='tamam'?'':x[2]):''}${(c.yazi||[]).map(y=>`<p class="l">Sitenin yazdığı: ${esc(y)}</p>`).join('')}${/belirsiz|kismen/.test(c.k)||c.k==='hata'&&c.b?`<p class="l">${c.k==='belirsiz'?'SAP\'a gidip gitmediği okunamadı. ':''}Yeniden denemeden önce TeknoDesk'te kontrol et.</p>`:c.k==='hata'?"<p class=\"l\">SAP'a gönderilmedi.</p>":''}`,dg('kapat','Tamam','p'));
}

/* ---- randevu gir: neden, gün ve saat tek sayfada (kullanıcı seçimi A, 2026-12-26). Nedenler sitenin kendi kutusundan okunur, elle yazılmaz;
   sırası TeknoDesk'teki pencereyle aynıdır (02 choicePicker). Mac formu doldurup durur, ikinci onayla bir kez girilir, sitenin yazdığı aynen gösterilir. ---- */
const RDK=['yetkilidahasonramudahaleistiyor','uyeisyeriacikdegil','sureklikapali','yetkiliolmadigindanislemyapilamadi','firmayaulasilamaditekrararanacak','adrestelefonhatalieksik','mukellefeulasmamis'];
const RDS=['10:00','11:00','12:00','13:00','14:00','16:00','18:00','20:00'];
let RD={no:'',neden:'',gun:'',saat:'',dig:false};
const isoGun=t=>new Date(t).toLocaleDateString('sv-SE'),rdT=(g,s='12:00')=>+new Date(g+'T'+s+':00');
const rdGun=g=>new Date(rdT(g)).toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'}),rdNeden=()=>kay.al('ts-rd-neden',null);
// Sitedeki varsayılan: üç gün sonra 20:00. Kullanıcı Pazar çalışmaz, Pazar'a denk gelirse Pazartesi.
function rdAc(no){if(RD.no===no)return;const g=new Date();g.setDate(g.getDate()+3);if(!g.getDay())g.setDate(g.getDate()+1);RD={no,neden:'',gun:isoGun(g),saat:'20:00',dig:false}}
function rdSira(L,K=RDK){const b=[];for(const k of K){const x=L.find(a=>hedefK(a).includes(k)&&!b.includes(a));if(x)b.push(x)}return b.length?[b,L.filter(a=>!b.includes(a))]:[L,[]]}
function rdGeldi(){ // Mac'in okuduğu nedenler bu telefonda saklanır
  const c=IS.durum,L=c?.nedenler;if(/^(kapat|sorunlar)$/.test(c?.is))return kpGeldi(c);if(!Array.isArray(L)||!L.length)return;
  const y=L.filter(x=>typeof x==='string'&&hedefK(x)).map(x=>x.slice(0,120));if(y.length&&JSON.stringify(rdNeden()?.L)!==JSON.stringify(y))kay.yaz('ts-rd-neden',{t:c.t,L:y});
  if(c.is==='nedenler'&&c.d==='bitti'&&c.k==='tamam')kay.yaz('ts-islem-bitti',c.id);
}
function rdBasla(no,oku){
  if(D().ornek)return bildir('Örnek veride işlem yapılmaz');if(islemYolda()||!oku&&!(RD.neden&&rdT(RD.gun,RD.saat)>Date.now()))return;
  const is=oku?'nedenler':'randevu',id=is+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);isBas=null;
  istekYaz({v:1,id,t:Date.now(),is,isno:no,...(oku?{}:{neden:hedefK(RD.neden),gun:RD.gun,saat:RD.saat})});scrollTo(0,0);
}
// Randevu ve kapatma aynı kartı kullanır, yalnız sözleri ayrıdır.
const RDS0={ek:'rnd',ne:'randevu',hata:'Randevu girilmedi',belirsiz:'Randevu belli değil',hazir:'Randevu onayını bekliyor',yolda:'Randevu hazırlanıyor',oku:'neden listesini',kopuk:'Randevunun girilip girilmediği belli değil.',onaysiz:'Onay verilmediği için randevu girilmedi.',sen:'Sen onaylamadan randevu girilmez.',son:'Randevu giriliyor',duzelt:'Tarihi, saati ya da nedeni değiştirip yeniden deneyebilirsin.',olabilir:'Randevu girilmiş de olabilir.'},
KPS0={ek:'kap',ne:'iş kapatma',hata:'İş kapanmadı',belirsiz:'Kapandı mı belli değil',hazir:'Kapatmak için onayını bekliyor',yolda:'Kapatma hazırlanıyor',oku:'sorun nedenlerini',kopuk:'İşin kapanıp kapanmadığı belli değil.',onaysiz:'Onay verilmediği için iş kapatılmadı.',sen:'Sen onaylamadan iş kapanmaz.',son:'İş kapatılıyor',duzelt:'Seçtiğini değiştirip yeniden deneyebilirsin.',olabilir:'İş kapanmış da olabilir.'};
function rdKart(k,n){
  const{q,c,d}=n,kp=/^(kapat|sorunlar)$/.test(q.is),W=kp?KPS0:RDS0,oku=q.is==='nedenler'||q.is==='sorunlar',j=bul(q.isno),kAd=kay.al('ts-kp-ad',{}),ad=j?.ad||(kAd.no===q.isno&&kAd.ad)||'İş '+sade(q.isno),bu=k===W.ek&&G[G.length-1][1]===q.isno,bitik=['bitti','vazgec','yok','kopuk'].includes(d),kotu=d==='bitti'&&['hata','belirsiz'].includes(c.k),zm=kp?oku?'':kpOzet(q,c?.ozet):q.gun?`${rdGun(q.gun)} ${q.saat}`:'';
  if(!bu){
    if(k==='panel'?oku||bitik&&!kotu:bitik)return'';
    const b=k!=='panel'?'Önce açık işlemi bitir: '+W.ne:kotu?c.k==='hata'?W.hata:W.belirsiz:d==='hazir'?W.hazir:d==='soru'?'Site soru soruyor':W.yolda;
    return `<button class="c is0${kotu?c.k==='hata'?' kotu':' uyar':''}" data-g="${W.ek}" data-a="${esc(q.isno)}"><span class="bs0"><span class="f1"><span class="w el">${b}</span><span class="l el">${esc(ad)}${zm?', '+esc(zm):''}</span></span>${I('go')}</span></button>`;
  }
  const bs=basildi(n),nk='<i class="don" aria-hidden="true"></i>',dg=(x,y,s='')=>`<button class="btn ${s}" data-isl="${x}" ${bs?'disabled':''}>${bs===x?'İletiliyor':y}</button>`;
  const kutu=(s,b,i,a='')=>`<section class="c is0 ${s}" role="status"><b class="w">${b}</b>${i}${a?`<div class="i2" style="margin-top:12px">${a}</div>`:''}</section>`,p=(x,s='l')=>`<p class="${s}" style="margin-top:4px">${x}</p>`,site=(c?.yazi||[]).filter(y=>y!==c.m).map(y=>p('Sitenin yazdığı: '+esc(y))).join(''),ek=c?.ek?p("Site ayrı bir pencere daha açtı, buradan görülemiyor. Gerekliyse TeknoDesk'ten bak.",'or'):'';
  if(d==='bekle')return kutu('',nk+"Mac'e soruluyor",p(oku?`Mac iş emrini açıp ${W.oku} okuyacak. Hiçbir şey gönderilmez.`:'Mac formu doldurup özeti buraya getirecek. Beklemene gerek yok, hazır olunca bildirim gelir.'),dg('vazgec','Vazgeç'));
  if(d==='yok')return kutu('uyar','Mac cevap vermedi',p(MACNE[macHal()]||`Mac açık görünüyor ama istek ona ulaşmadı. Mac'te TEKNOSER${WEB?'':' ve TEKNOSER Paneli'} uygulamasını kapatıp yeniden aç.`,'')+p('Bir şey gönderilmedi.'),dg('kapat','Kapat'));
  if(d==='kopuk')return kutu('uyar',"Mac'ten haber kesildi",p(['gonderiliyor','soru','mac'].includes(c.d)?W.kopuk+' Yeniden denemeden önce işe bak.':W.onaysiz),dg('kapat','Kapat'));
  if(d==='vazgec')return kutu('','Vazgeçildi',p(W.hata+'.'),dg('kapat','Kapat'));
  if(d==='calisiyor')return kutu('',nk+esc(c.a||'Hazırlanıyor'),p(oku?'Hiçbir şey gönderilmez.':W.sen+' Hazır olunca bildirim gelir.'),dg('vazgec','Vazgeç'));
  if(d==='hazir'){
    const o=c.ozet||{},st=(a,b)=>b?`<div><dt>${a}</dt><dd>${b}</dd></div>`:'',fark=kp?kpFark(q,o):o.gun===q.gun&&o.saat===q.saat&&o.isno===q.isno&&hedefK(o.neden||'')===q.neden?'':'Formdaki bilgi seçtiğinle aynı değil. Vazgeçip yeniden dene.';
    const sat=kp?kpSatir(o,st):`${st('Tarih',/^\d{4}-\d\d-\d\d$/.test(o.gun)?rdGun(o.gun):esc(o.gun))}${st('Saat',esc(o.saat))}${st('Neden',esc(o.neden))}${st('Müdahale saati',esc(o.mudahale))}`;
    return `<section class="c is0 ${fark?'kotu':o.yeni?.length||ek?'uyar':'iyi'}" role="status"><b class="w">${fark?'Form hazır ama bilgi farklı':'Form hazır, son onay senin'}</b><dl class="onz">${sat}</dl>${fark?p(fark,'re'):''}${site.replace(/class="l"/g,'class=""')}${ek}${kp&&!fark&&o.yeni?.length?p("Tanınmayan alanı Mac doldurmadı. Gerekliyse Vazgeç'e bas, işi Mozilla'dan kapat.",'or'):''}<div class="i2" style="margin-top:12px">${dg('vazgec','Vazgeç')}${fark?'':dg('evet',kp?'Evet, işi kapat':'Randevuyu gir','p')}</div></section>`;
  }
  if(d==='gonderiliyor')return kutu('',nk+W.son+', sitenin cevabı bekleniyor',p('Beklemene gerek yok, sonuç bildirimle gelir. Yeniden gönderme.'));
  if(d==='soru')return kutu('uyar','Site soruyor',p(esc(c.m),''),dg('s0','Hayır')+dg('s1','Evet','p'));
  if(d==='mac')return kutu('uyar',"Mac'te cevap bekliyor",p(esc(c.m),'')+p("Bunu Mac'in ekranında yanıtla."));
  if(c.k==='tamam')return kutu('iyi',oku?'Nedenler okundu':kp?'İş kapandı':'Randevu girildi',p(oku?esc(c.m):`<b>${esc(zm)}</b>`,'')+(oku?'':p('Sitenin yazdığı: '+esc(c.m))+ek)+(kp&&!oku?p(q.sonuc==='sorunlu'&&kpFormsuz(c.ozet?.neden)?'Bu nedende servis formu gerekmez.':'Servis formu daha basılmadı. İş telefonunda, kapatılan işlerden bas.',''):''),dg(oku?'kapat':'cik','Tamam','p'));
  if(c.k==='iptal')return kutu('',W.hata,p(esc(c.m)),dg('kapat','Kapat'));
  if(c.k==='hata')return kutu('kotu',oku?'Nedenler okunamadı':W.hata,p(c.b?`Sitenin yazdığı: <b>${esc(c.m)}</b>`:esc(c.m),'')+site+ek+p(oku?'':c.b?W.duzelt:'Siteye bir şey gönderilmedi.'),dg('kapat',oku||!c.b?'Tamam':'Değiştir, yeniden dene','p'));
  return kutu('uyar','Sonuç belli değil',p(esc(c.m),'')+site+ek+p(W.olabilir+' Yeniden denenmez, önce işe bak.'),dg('kapat','Kapat')+`<a class="btn p" href="${LISTE}">TeknoDesk'te aç</a>`);
}
function rdSayfa(no){
  const j=bul(no);if(!j)return bas('Randevu gir')+islemKart('rnd')+'<div class="c">Bu iş listeden çıkmış. Kapanmış ya da başka birine geçmiş olabilir.</div>';
  rdAc(no);const x=islemNe(),dolu=islemYolda()||x&&x.q.is==='randevu'&&x.q.isno===no,hm=macHal(),engel=MACNE[hm],N0=rdNeden(),[A1,B1]=N0?rdSira(N0.L):[[],[]],simdi=Date.now();
  const ust=bas('Randevu gir',esc(j.ad))+`<div class="rzs" style="margin:0 2px 2px;padding:0">${rozetler(j)}</div>`+islemKart('rnd')+(dolu?'':kpDug(no,'randevu'))+slaKutu(j);if(dolu)return ust;
  const ned=a=>`<button class="cr" data-rnn="${esc(a)}" aria-pressed="${RD.neden===a}"><span class="f1"><span class="w">${esc(a)}</span></span>${RD.neden===a?`<span class="mi">${I('tik')}</span>`:''}</button>`,dig=RD.dig||B1.includes(RD.neden);
  const G7=Array.from({length:7},(_,i)=>{const t=new Date();t.setDate(t.getDate()+i);return[isoGun(t),t,i]}),bas7=G7.some(g=>g[0]===RD.gun),gec=rdT(RD.gun,RD.saat)<=simdi,ozel=!RDS.includes(RD.saat);
  const gn=G7.map(([g,t,i])=>`<button data-rng="${g}" aria-pressed="${RD.gun===g}" ${t.getDay()?'':'disabled'}><small>${i?i===1?'Yarın':t.toLocaleDateString('tr-TR',{weekday:'short'}):'Bugün'}</small><b>${t.getDate()}</b><small>${t.toLocaleDateString('tr-TR',{month:'short'})}</small></button>`).join('')+`<label aria-pressed="${!bas7}"><small>${bas7?'Başka':new Date(rdT(RD.gun)).toLocaleDateString('tr-TR',{weekday:'short'})}</small><b>${bas7?'gün':new Date(rdT(RD.gun)).getDate()}</b>${bas7?'':`<small>${new Date(rdT(RD.gun)).toLocaleDateString('tr-TR',{month:'short'})}</small>`}<input type="date" id="rdg" min="${isoGun(simdi)}" value="${RD.gun}" aria-label="Başka gün seç"></label>`;
  const okc=bankaKod(j)==='OKC'&&(s=>s<570||s>=1200)(new Date().getHours()*60+new Date().getMinutes());
  return ust+`<h2>Neden</h2>${N0?`<section class="gr">${A1.map(ned).join('')}${dig?B1.map(ned).join(''):''}${B1.length&&!dig?`<button class="cr tl" data-rnd0>Diğer nedenler, ${B1.length}</button>`:''}</section>`:`<div class="c"><span class="w">Nedenler siteden okunacak</span><p class="l" style="margin-top:3px">Bir kez okunur, sonra burada sitedeki adlarıyla durur. Hiçbir şey gönderilmez.</p></div>`}
${N0?'':`<button class="btn${engel?'':' p'}" data-rnoku="${esc(no)}">${I('cevir')}Nedenleri siteden oku</button>`}
<h2>Gün</h2><div class="rg4 gn">${gn}</div><h2>Saat</h2><div class="rg4">${RDS.map(s=>`<button data-rnh="${s}" aria-pressed="${RD.saat===s}" ${rdT(RD.gun,s)<=simdi?'disabled':''}>${s}</button>`).join('')}</div>
<label class="btn rgb"${ozel?' style="background:var(--m);color:var(--md)"':''}>${ozel?'Saat '+RD.saat:'Başka saat'}<input type="time" id="rds" value="${RD.saat}" aria-label="Başka saat seç"></label>
${okc?'<p class="not"><b>ÖKC işinde randevu yalnız 09:30 ile 20:00 arasında girilir.</b></p>':''}
<button class="btn${engel?'':' p'}" style="min-height:54px;margin-top:4px" data-rnbas="${esc(no)}" ${RD.neden&&!gec?'':'disabled'}>${gec?'Bu saat geçti':RD.neden?`${rdGun(RD.gun)} ${RD.saat} için hazırla`:'Önce nedeni seç'}</button>
<p class="l">${engel?`<span class="or">${engel}</span> `:''}Mac formu doldurur, özeti sana getirir. Sen ikinci kez onaylamadan randevu girilmez.${N0?` <button class="lk" data-rnoku="${esc(no)}">Nedenleri yeniden oku</button>`:''}</p>`;
}

/* ---- işi kapat: sonuç, neden, stok hareketi ve arıza tipi tek sayfada (kullanıcı seçimi A, 2027-01-02). Mac formu doldurup durur, ikinci onayla bir kez kapatır
   (kullanıcı, 2027-01-02: "simdilik cift sonra teke cevircez"). Cihaz ve malzeme buradan henüz girilmez. Nedenler ve arıza tipleri 02 problemOrder ve faultOrder ile aynı sıradadır;
   siteden okununca sitedeki adlarıyla yazar. ---- */
const KPN=[['cihazmevcutdegil','Cihaz mevcut değil'],['sureklikapali','Üye işyeri sürekli kapalı'],['adrestelefonhatali','Adres ya da telefon hatalı'],['firmanintalebiyok','Firmanın talebi yok'],['sehirdisinda','Şehir dışında'],['yetkiliolmadigindan','Yetkili olmadığından yapılamadı'],['ulasilamadi','Ulaşılamadı']];
const KPA=['Cihaz açılmıyor değiştirildi','Haberleşme ayarları yapıldı','Pil arızalı değiştirildi','GPRS haberleşmiyor değiştirildi','Genel bakım','SIM bozuk SIM değiştirildi'],KPA0='haberlesmeayarlariyapildi';
let KPT={no:'',s:'',neden:'',ariza:'',hr:'',dig:false,arz:false};
const kpAc=(no,s)=>{if(KPT.no!==no)KPT={no,s:'',neden:'',ariza:'',hr:'',dig:false,arz:false};if(s)KPT.s=s};
// Servis formu istemeyen iki neden (02 TS_FORMSUZ ile aynı)
const kpFormsuz=ad=>/surekli.*kapali|adres.{0,4}tel.*(?:hatali|eksik)/.test(fold(ad))||/^(sureklikapali|adrestelefonhatali)$/.test(ad||'');
const kpDug=(no,s)=>`<div class="kpd${s?'':' bos'}" role="group" aria-label="İşin sonucu">${[['sorunlu','Sorunlu'],['randevu','Randevu'],['basarili','Başarılı']].map(([k,t])=>`<button class="${k[0]}" data-kpd="${k}" data-kpno="${esc(no)}" aria-pressed="${s===k}">${t}</button>`).join('')}</div>`;
// Üç düğme arasında geçiş geçmişe sayfa eklemez, geri tuşu işe döner.
function kpGec(no,s){
  const son=G[G.length-1],ek=s==='randevu'?'rnd':'kap';if(ek==='kap')kpAc(no,s);
  if(!['rnd','kap'].includes(son[0])||son[1]!==no)return git(ek,no);
  if(son[0]===ek)return ciz();son[0]=ek;son[2]=0;yeniEkran(0,true);
}
// [öndekiler, ötekiler], her biri [anahtar, ad]
function kpListe(k,K,H){const L=kay.al(k,null)?.L;if(!Array.isArray(L)||!L.length)return[H,[],false];return[...rdSira(L,K).map(x=>x.map(a=>[hedefK(a),a])),true]}
const kpNedenL=()=>kpListe('ts-sr-neden',KPN.map(x=>x[0]),KPN),kpArizaL=()=>kpListe('ts-ar-tip',KPA.map(hedefK),KPA.map(a=>[hedefK(a),a]));
function kpGeldi(c){ // Mac'in okuduğu listeler bu telefonda saklanır; kapanan iş, liste yenilenene kadar gösterilmez
  for(const[k,L]of[['ts-sr-neden',c.nedenler],['ts-ar-tip',c.arizalar]]){
    const y=Array.isArray(L)?L.filter(x=>typeof x==='string'&&hedefK(x)).map(x=>x.slice(0,120)):[];if(!y.length||JSON.stringify(kay.al(k,null)?.L)===JSON.stringify(y))continue;
    kay.yaz(k,{t:c.t,L:y});const a=k==='ts-sr-neden'?'neden':'ariza',H=y.map(hedefK),b=H.filter(x=>x.includes(KPT[a]));if(KPT[a]&&!H.includes(KPT[a]))KPT[a]=b.length===1?b[0]:'';
  }
  if(c.d!=='bitti'||c.k!=='tamam')return;if(c.is==='sorunlar')return kay.yaz('ts-islem-bitti',c.id);
  const K=kay.al('ts-kapandi',{}),n=sade(c.isno);if(!(K[n]>=c.t)){for(const x in K)if(Date.now()-K[x]>864e5)delete K[x];K[n]=c.t;kay.yaz('ts-kapandi',K)}kapAyikla();
}
function kapAyikla(){ // yalnız sitenin "başarılı" yazdığı iş düşer, altı saat sonra liste neyse o görünür
  const K=kay.al('ts-kapandi',{}),o=V.ozet;if(!o?.isler||o.ornek)return;const y=o.isler.filter(j=>!(Date.now()-K[sade(j.no)]<216e5)),f=o.isler.length-y.length;
  if(f){o.isler=y;if(o.say?.toplam>=f)o.say={...o.say,toplam:o.say.toplam-f}}
}
const kpOzet=(q,o)=>q.sonuc==='sorunlu'?'Sorunlu, '+(o?.neden||kpNedenL().flat().find(x=>x?.[0]===q.neden)?.[1]||'nedeni seçildi'):'Başarılı, stok hareketi yok';
// Mac'in formdan okuduğu bilgi seçilenden farklıysa nedeni; boşsa onay düğmesi çıkar.
function kpFark(q,o){
  if(sade(o.isno)!==sade(q.isno))return'Açılan iş emri bu iş değil. Vazgeçip yeniden dene.';
  if(o.durum!==q.sonuc||(q.sonuc==='sorunlu'?!o.neden||!hedefK(o.neden).includes(q.neden):o.hareket!=='yok'||q.ariza&&o.ariza!==undefined&&!hedefK(o.ariza).includes(q.ariza)))return'Formdaki bilgi seçtiğinle aynı değil. Vazgeçip yeniden dene.';
  return q.sonuc==='basarili'&&o.ariza===''?'Arıza tipi boş kaldı. Vazgeçip listeden seç, yeniden dene.':'';
}
const kpSatir=(o,st)=>st('Sonuç',o.durum==='sorunlu'?'Sorunlu':'Başarılı')+st('Neden',esc(o.neden||''))+(o.hareket?st('Stok hareketi','Yok'):'')+st('Arıza tipi',esc(o.ariza||''))+st('Banka',esc(Object.hasOwn(BANKS,o.banka)?BANKS[o.banka]:o.banka||''))+st('İşyerine ulaşıldı',esc(o.ulasildi||''))+st('Saat',esc(o.baslama&&o.bitis?o.baslama+' ile '+o.bitis+' arası':o.baslama||o.bitis||o.mudahale||''))+st('Not',esc(o.not||''))+st('Boş kalan',o.bos?.length?`<span class="or">${esc(o.bos.join(', '))}</span>`:'')+st('Tanınmayan alan',o.yeni?.length?`<span class="or">${esc(o.yeni.join(', '))}</span>`:'');
function kpBasla(no,oku){
  if(D().ornek)return bildir('Örnek veride işlem yapılmaz');const sr=KPT.s==='sorunlu';
  if(KPT.no!==no||islemYolda()||!oku&&(sr?!KPT.neden:KPT.s!=='basarili'||KPT.hr!=='yok'))return;
  const is=oku?'sorunlar':'kapat',id=is+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);isBas=null;kay.yaz('ts-kp-ad',{no,ad:bul(no)?.ad||''});
  istekYaz({v:1,id,t:Date.now(),is,isno:no,...(oku?{}:sr?{sonuc:'sorunlu',neden:KPT.neden}:{sonuc:'basarili',...(KPT.ariza?{ariza:KPT.ariza}:{})})});scrollTo(0,0);
}
function kapSayfa(no){
  const j=bul(no),x=islemNe(),kx=x&&/^(kapat|sorunlar)$/.test(x.q.is)&&x.q.isno===no,kart=islemKart('kap');
  if(!j)return bas('İşi kapat',kx?esc(kay.al('ts-kp-ad',{}).ad||''):'')+kart+(kx?'':'<div class="c">Bu iş listeden çıkmış. Kapanmış ya da başka birine geçmiş olabilir.</div>');
  kpAc(no);const ust=bas('İşi kapat',esc(j.ad))+`<div class="rzs" style="margin:0 2px 2px;padding:0">${rozetler(j)}</div>`+kart;if(islemYolda()||kx)return ust;
  const engel=MACNE[macHal()],sec=(v,k,ad,a,alt='')=>`<button class="cr" data-${v}="${esc(k)}" aria-pressed="${a}"><span class="f1"><span class="w">${esc(ad)}</span>${alt?`<small>${alt}</small>`:''}</span>${a?`<span class="mi">${I('tik')}</span>`:''}</button>`;
  const gnd=(t,a)=>`<button class="btn kpg${engel?'':' p'}" data-kpbas="${esc(no)}" ${a?'':'disabled'}>${t}</button><p class="l">${engel?`<span class="or">${engel}</span> `:''}Mac formu doldurur, özeti sana getirir. Sen ikinci kez onaylamadan iş kapanmaz.</p>`;
  let h=ust+kpDug(no,KPT.s);
  if(KPT.s==='sorunlu'){
    const[A,B,ok]=kpNedenL(),dig=KPT.dig||B.some(x=>x[0]===KPT.neden),ned=([k,a])=>sec('kpn',k,a,KPT.neden===k,kpFormsuz(a)||kpFormsuz(k)?'Servis formu gerekmez':'');
    return h+`<h2>Sorun nedeni</h2><section class="gr">${A.map(ned).join('')}${dig?B.map(ned).join(''):B.length?`<button class="cr tl" data-kpdig>Diğer nedenler, ${B.length}</button>`:''}${ok?'':`<button class="cr tl" data-kpoku="${esc(no)}">Aradığın yoksa listeyi siteden oku</button>`}</section>`+gnd(KPT.neden?'Gönder':'Önce nedeni seç',KPT.neden);
  }
  if(KPT.s!=='basarili')return h+'<div class="c"><span class="w">Önce sonucu seç</span></div>';
  h+=`<div class="kph" role="group" aria-label="Stok hareketi"><button data-kph="var" aria-pressed="${KPT.hr==='var'}"><b>Stok hareketi var</b><small>Cihaz ve malzeme gir</small></button><button class="y" data-kph="yok" aria-pressed="${KPT.hr==='yok'}"><b>Stok hareketi yok</b><small>Direkt işi kapat</small></button></div>`;
  if(KPT.hr==='var')return h+`<div class="c"><span class="w">Cihaz ve malzeme buradan henüz girilemiyor</span><p class="l" style="margin-top:3px">Bu işi şimdilik iş telefonunda Mozilla'dan kapat.</p>${WEB&&!WEB.burada?`<button class="btn moz" style="margin-top:10px" data-moz="${esc(no)}" aria-live="polite">${I('arti')}<span>Mozilla'da aç</span></button>`:''}</div>`;
  const[A,B]=kpArizaL(),L=[...A,...B],se=L.find(x=>x[0]===(KPT.ariza||KPA0))||L.find(x=>x[0].includes(KPA0))||['','Seçilmedi'];
  h+=KPT.arz?`<h2>Arıza tipi</h2><section class="gr">${(KPT.dig?L:A).map(([k,a])=>sec('kpa',k,a,se[0]===k)).join('')}${B.length&&!KPT.dig?`<button class="cr tl" data-kpdig>Diğer, ${B.length}</button>`:''}</section>`:`<section class="gr"><button class="cr" data-kparz><span class="f1"><small>Arıza tipi</small><span class="w">${esc(se[1])}</span></span><span class="hdg">Değiştir</span></button></section>`;
  return h+gnd(KPT.hr?'Gönder':'Önce stok hareketini seç',KPT.hr);
}
// Gidecek cihazlar: işareti kaldırılmayanlar. Tür değiştirmede zaten yeni türde olan atlanır. Mac bir formda en çok MACN cihaz hazırlar.
const haric=new Set(),MACN=40,secL=k=>sepetL().filter(c=>!haric.has(c.s)&&(k!=='tur'||yeniTur===''||c.d!==+yeniTur));

/* ---- hedef depo: liste sitenin formundan gelir (10 islem.js, kopru.js). Her açılışta 0778 Güneşli'dir, başkasını yalnız kullanıcı seçer.
   Anahtar, sitedeki adın yalın yazımıdır; Mac ve köprü bire bir tek eşleşme bulamazsa durur. ---- */
const GUNES={k:'0778',ad:'0778 Güneşli'};let hedef=GUNES,hedefQ='';
const hedefK=ad=>fold(ad).replace(/[^a-z0-9]/g,'').slice(0,80),gunesMi=ad=>/^0778(?!\d)/.test(ad),hedefTut=(k,ad)=>k===GUNES.k?gunesMi(String(ad).trim()):hedefK(ad)===k;
const depolar=()=>(V.stok?.depolar?.L||[]).filter(x=>/^\d*[a-z]/.test(hedefK(x[0]))&&!gunesMi(x[0]));
const hedefBol=ad=>{const m=/^\s*(\d{3,6})\s*[-–:]?\s*(.+)$/.exec(ad);return m?[m[1],m[2]]:['',ad]};
function hedefSec(k){
  const x=k===GUNES.k?null:depolar().find(y=>hedefK(y[0])===k);hedef=x?{k,ad:x[0]}:GUNES;
  if(x)kay.yaz('ts-hedef-son',[x[0],...kay.al('ts-hedef-son',[]).filter(a=>a!==x[0])].slice(0,4));geri();
}
const hedefSatir=(ad,k=hedefK(ad))=>{const[n,a]=hedefBol(ad);return `<button class="cr" data-hedef="${esc(k)}" aria-pressed="${k===hedef.k}"><span class="f1"><span class="w">${esc(a)}</span>${n?`<small>${n}</small>`:''}</span>${k===hedef.k?`<span class="mi">${I('tik')}</span>`:I('go')}</button>`};

/* ---- seçilen cihazlar: Cihaz gönder ve Stok türü değiştir ---- */
let tumL=false,sepet=new Set(kay.al('ts-sepet',[]).map(String)),yeniTur='',hazir=kay.al('ts-depo-hazir',{});
const sepetYaz=()=>kay.yaz('ts-sepet',[...sepet]),sepetL=()=>env().filter(c=>sepet.has(c.s));
const barkodlar=(L,t)=>L.length?`<button class="btn p" data-sira="${esc(L.map(c=>c.s).join('|'))}">${I('bar')}${t}</button><button class="btn" data-kopya="${esc(L.map(c=>c.s).join('\n'))}">${I('kopya')}Seri numaralarını kopyala</button>`:'';
const bekliyor=()=>V.stok?.env?'':`<div class="c"><span class="w">Seri numaralı liste daha gelmedi</span><p class="l" style="margin-top:3px">Mac'te TEKNOSER${WEB?' uygulamasını':" Paneli'ni"} kapatıp yeniden aç. Liste ${WEB?'stok okununca':'bir dakika içinde'} gelir.</p></div>`;
// Bir günden eski stokta liste artık doğru olmayabilir; açıkça söylenir.
const stokEski=()=>{const t=Number(V.stok?.simt);return t&&!V.stok.ornek&&Date.now()-t>864e5?`<p class="not"><b>Stok ${once(t)} okundu, liste eski olabilir.</b> TeknoDesk'te stok ekranını bir kez açınca yenilenir.</p>`:''};
function stokZaman(){
  if(V.stok?.ornek)return'Örnek veri';const n=stokNe(),t=Number(V.stok?.simt)||0,yol=n?.d==='tamam'&&t<n.q.t-6e4&&Date.now()-n.c.t<15e4;
  const y=n?.d==='oku'||yol?`<i class="don" aria-hidden="true"></i>${yol?'Okundu, liste geliyor':esc(n.c?.a||'Mac stoku okuyor')}`:n&&n.d!=='tamam'&&Date.now()-n.q.t<3e5?`<span class="or">${esc(n.d==='mac'?macHal()!=='kapali'&&MACNE[macHal()]||'Mac cevap vermedi.':n.c?.m||'Okunamadı.')}</span>`:t?`Stok ${once(t)} okundu`:'Stok henüz okunmadı';
  return `<span class="stz">${y}${n?.d==='oku'||yol?'':'<button class="lk" data-stoko>Şimdi oku</button>'}</span>`;
}
// Mac'siz yol: TeknoDesk bu telefonda açılır, istek adresin # bölümünde gider (sunucuya ulaşmaz). Formu kopru.js doldurur, SAP'a gönder'e kullanıcı basar.
// Betikler Android'de Firefox'tadır; panel başka tarayıcıdan açıldıysa bağlantı Firefox'a verilir, yoksa eldeki tarayıcıda açılır.
const ffde=u=>WEB&&/Android/.test(navigator.userAgent)&&!/Firefox/.test(navigator.userAgent)?'intent'+u.slice(u.indexOf(':'))+'#Intent;scheme=https;package=org.mozilla.firefox;S.browser_fallback_url='+encodeURIComponent(u)+';end':u;
const telL=k=>k==='tur'&&yeniTur===''?[]:secL(k).slice(0,60);
const telUrl=(k,L)=>ffde(FORM+(k==='tur'?'StockTurDegistir':'StockAssign')+'.aspx?opentype=new#ts-islem='+btoa(JSON.stringify({v:1,is:k,t:Date.now(),L:L.map(c=>[c.s,c.k,TURK[c.d]]),...(k==='tur'?{yeni:TURK[+yeniTur]}:{depo:hedef.k})})).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''));
function islem(k){
  const L=sepetL(),t=k==='tur',DL=depo(),ek=DL.filter(c=>!sepet.has(c.s)).length,yolda=islemDolu(k),cok=L.length>1,SL=secL(k),ML=SL.slice(0,MACN),is0=L.filter(c=>!haric.has(c.s)).length,hep=!L.some(c=>haric.has(c.s)),hm=macHal(),engel=MACNE[hm],TL=telL(k),tamam=ML.length&&(!t||yeniTur!=='');
  const satir=c=>`<div class="cr">${cok&&!yolda?`<button role="checkbox" aria-checked="${!haric.has(c.s)}" data-sg0="${esc(c.s)}" aria-label="${esc(c.ad+' '+c.s)}" class="rd0"><span class="kc">${I('tik')}</span></button>`:''}<button class="f1" style="min-height:44px" data-bk="${esc(c.s)}">${seriH(c.s)}<small class="el">${esc(c.ad)}, ${esc(KISA[c.b]||BANKS[c.b]||'')} <span class="d${c.d}">${DURUM[c.d][0]}</span></small></button><button class="ib" style="background:none" data-cikar="${esc(c.s)}" aria-label="${esc(c.s)} listeden çıkar">${I('x')}</button></div>`;
  const hepsi=cok&&!yolda?`<button class="cr hps" role="checkbox" aria-checked="${hep?'true':is0?'mixed':'false'}" data-sghep><span class="rd0"><span class="kc">${I(hep||!is0?'tik':'eksi')}</span></span><span class="f1 w">Hepsini seç</span><span class="l">${is0} / ${L.length}</span></button>`:'';
  // Uzun listede ilk dördü görünür ki düğmeler aşağıda kaybolmasın.
  const kisa=L.length>5&&!tumL,GL=kisa?L.slice(0,4):L;
  // İki yol: Mac hazırsa önce o, değilse bu telefon öne geçer.
  const macY=`<button class="btn${engel?'':' p'}" data-basla="${k}" ${tamam?'':'disabled'}>${I(t?'cevir':'kamyon')}${ML.length>1?ML.length+" cihazı Mac'te hazırla":ML.length?`Sonu ${esc(ML[0].s.slice(-3))} olanı Mac'te hazırla`:is0?'Hepsi zaten bu türde':'Önce cihaz işaretle'}</button><p class="l">${ML.length&&SL.length<is0?`${is0-SL.length} cihaz zaten ${DURUM[+yeniTur][0]}, atlanacak. `:''}${engel?`<span class="or">${engel}</span> `:''}Mac formu doldurur, özeti burada görürsün. SAP'a ancak sen onaylayınca${ML.length>1?', hepsi birlikte':''} gider.${SL.length>MACN?` Bir seferde en çok ${MACN} cihaz.`:''}</p>`;
  const telY=`<a class="btn${engel?' p':''}" data-tel="${k}" ${TL.length?`href="${telUrl(k,TL)}"`:'aria-disabled="true"'}>${I('dis')}${TL.length>1?TL.length+' cihazı bu':'Bu'} telefonda hazırla</a><p class="l">Mac gerekmez. TeknoDesk açılır, cihazlar forma eklenir, SAP'a gönder düğmesine sen basarsın. <button class="lk" data-g="macsiz">Form boş açılırsa</button></p>`;
  return bas(t?'Stok türü değiştir':'Stok transfer et',L.length?`${cok&&!hep?is0+' / ':''}${L.length} cihaz seçili`:'')+stokEski()+islemKart(k)+bekliyor()+`
${L.length?`<section class="gr">${hepsi}${GL.map(satir).join('')}${L.length>5?`<button class="cr tl" data-tuml aria-expanded="${!kisa}">${kisa?L.length-GL.length+' cihaz daha göster':'Listeyi kısalt'}</button>`:''}</section>`:'<div class="c l">Daha cihaz seçmedin.</div>'}
${okutVar()?`<div class="i2 ok2"><button class="btn" data-okut>${I('okut')}Barkod okut</button><button class="btn" data-ekle>${I('arti')}Stoktan seç</button></div>`:`<button class="btn" data-ekle>${I('arti')}Stoktan cihaz seç</button>`}${ek?`<button class="btn" data-depoekle>Depoya verilecek ${ek} cihazı ekle</button>`:''}
${t&&L.length?`<h2>Yeni tür ne olacak?</h2><div class="t3">${DURUM.map(([a],i)=>`<button class="d${i}" data-yt="${i}" aria-pressed="${yeniTur===String(i)}" ${L.every(c=>c.d===i)?'disabled':''}>${a}</button>`).join('')}</div>`:''}
${L.length&&!yolda?`${t?'':`<h2>Nereye gidecek?</h2><button class="c hdf" data-hedefac aria-label="Hedef depoyu değiştir"><span class="bs0"><span class="f1"><span class="w${hedef===GUNES?'':' or'}">${esc(hedefBol(hedef.ad)[1])}</span><span class="l">${esc(hedefBol(hedef.ad)[0]||'Hedef depo')}</span></span><span class="hdg">Değiştir</span>${I('go')}</span></button>`}${engel?telY+macY:macY+telY}`:''}
<h2>Elle yapmak istersen</h2>${barkodlar(L,'Barkodları sırayla göster').replace('btn p','btn')}<a class="btn" href="${FORM}${t?'StockTurDegistir':'StockAssign'}.aspx?opentype=new">${I('dis')}TeknoDesk'te ${t?'stok türü değiştir':'stok transferi'}</a>${yolda||D().ornek?'':`<button class="giz" data-basla="dene" data-tur="${k}">Mac bağlantısını dene</button>`}${L.length?'<button class="giz" data-bosalt>Listeyi boşalt</button>':''}`;
}

/* ---- barkod okuyucu (web panelinde kamera.js, 01'deki pencerenin aynısı): okutulan cihaz gönderilecekler listesine girer, göndermeyi yine kullanıcı onaylar (kullanıcı isteği, 2026-12-27). ---- */
const okutVar=()=>!!WEB&&typeof tsKameraAc==='function'&&!!navigator.mediaDevices?.getUserMedia;
const seriSade=t=>String(t).toUpperCase().replace(/[^0-9A-Z]/g,'').slice(-16),seriBul=no=>{const s=seriSade(no);return s.length>3?env().find(c=>seriSade(c.s)===s):null};
// Kamera penceresi numaranın stokta olup olmadığını bunlardan öğrenir.
self.tsSeriler=()=>env().map(c=>c.s);
self.tsStokNe=no=>{const c=seriBul(no);return c?{model:c.ad,banka:c.b?KISA[c.b]||BANKS[c.b]||'':'',renk:COLOR[c.b]||'#4d6470',durum:TURK[c.d]}:null};
async function okutSepet(){
  if(!env().length)return bildir('Stok listesi daha gelmedi, önce "Şimdi oku"ya bas');
  const bil=c=>({ad:c.ad,banka:c.b?KISA[c.b]||BANKS[c.b]||'':'',renk:COLOR[c.b]||'#4d6470',alt:DURUM[c.d][0]});
  await tsKameraAc('barkod',{ad:'Cihazları okut',say:()=>sepetL().length,
    seri(no){const c=seriBul(no);if(!c)return{hal:'yok',alt:'Stok listende yok'};if(sepet.has(c.s))return{hal:'var',...bil(c)};sepet.add(c.s);haric.delete(c.s);sepetYaz();return{hal:'yeni',...bil(c)}},
    geri(no){const c=seriBul(no);if(c){sepet.delete(c.s);sepetYaz()}}});
  ciz();
}
/* ---- iki sorgu: "Stok seri sorgula" (cihaz kimde) ve "Gönderilmiş onay bekleyen transferler". Mac'teki TeknoDesk sayfayı arka planda açıp yalnız Listele'ye basar (05 sorguOku); hiçbir şey göndermez.
   Son cevap bu telefonda durur. ---- */
let srQ='',srSon=kay.al('ts-seri-son',null),psQ='',psSon=null;const OKU=['seri','giden','gelen','pos','posal'],gdSon=k=>kay.al('ts-'+k+'-onay',null);
function sorguNe(is){
  const q=IS.istek,d=IS.durum;if(q?.is!==is||!(Date.now()-q.t<18e5))return null;const c=d?.id===q.id?d:null;
  return{q,c,d:c?c.d==='bitti'?c.k:Date.now()-c.t>2e5?'mac':'ara':Date.now()-q.t>BEKLE?'mac':'ara'};
}
const sorguYolda=()=>OKU.some(k=>sorguNe(k)?.d==='ara');
const sorguCiz=()=>{if(yp?.pos)ypCiz();const a=G[G.length-1][0];if(a==='pos'&&$('#psb')){$('#psb').innerHTML=psBankaD();$('#psgl').innerHTML=psGecmis()}if(a==='seri'||a==='cek'||a==='pos'){const e=$('#srs');if(e)e.innerHTML=a==='pos'?psSonuc():srSonuc(a==='cek')}else if(a==='giden'||a==='gelen')ciz()};
// Yalnız beklenen biçimdeki satır alınır.
const sorguL=l=>(Array.isArray(l)?l:[]).filter(x=>x&&typeof x==='object').map(x=>{const r={};for(const k of['s','k','a','d','t','b','n','u','renk','durum','al','sf'])if(typeof x[k]==='string'&&x[k])r[k]=x[k].slice(0,120);r.e=(Array.isArray(x.e)?x.e:[]).filter(e=>Array.isArray(e)&&e.length===2).slice(0,12).map(e=>e.map(String));return r});
let sorguIz='';
function sorguGeldi(){
  const q=IS.istek,c=IS.durum;if(!OKU.includes(q?.is))return;
  const iz=q.id+(c?.id===q.id?c.d+(c.k||'')+(c.a||''):'');if(iz===sorguIz)return;sorguIz=iz;
  if(q.is==='posal'){sorguCiz();return}
  if(q.is==='pos'&&c?.id===q.id&&c.d==='bitti'&&c.k==='banka')psListeGeldi(q,c);
  if(c?.id===q.id&&c.d==='bitti'&&(c.k==='tamam'||c.k==='yok')){
    const v={t:c.t,L:sorguL(c.l),n:Number(c.n)||0,m:String(c.m||'').slice(0,200)};
    if(q.is==='giden'||q.is==='gelen')kay.yaz('ts-'+q.is+'-onay',v);else if(q.is==='pos'){psSon={no:q.seri,bk:q.banka||'',...v};psYeni=[{a:v.t||Date.now(),b:q.banka||'',n:q.seri,w:v.L[0]?.a||''},...psYeni.filter(x=>psAyni(x)!==psAyni({b:q.banka,n:q.seri}))].slice(0,20)}else{srSon={no:q.seri,...v};kay.yaz('ts-seri-son',srSon)}
  }
  sorguCiz();
}
function sorguIste(is,ek,el){
  const hm=macHal(),engel=V.ozet?.ornek||!db?'Örnek veride sorgu yapılmaz':islemYolda()?'Önce açık stok işlemini bitir':sorguYolda()?'Önce süren sorgu bitsin':yerAranan()||adresYolda()||stokNe()?.d==='oku'?'Mac başka bir aramayı bitiriyor, birazdan yeniden dene':['uzak','yok'].includes(hm)?MACNE[hm]:'';
  // Kendiliğinden yenileme, okunmamış bir işlem sonucunun yerine geçmez.
  if(engel||!el&&islemNe())return el&&bildir(engel),false;
  istekYaz({v:1,id:is+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),t:Date.now(),is,...ek}).then(sorguCiz);return true;
}
const macSoz=n=>n.d==='mac'?["Mac cevap vermedi. Mac'te TEKNOSER uygulaması açık olmalı.",macHal()!=='kapali'&&MACNE[macHal()]].filter(Boolean).pop():n.c?.m||'Okunamadı.';
const kodAd=x=>{const p=x.k?parse(x.k):{};return{ad:p.sim?'SIM kart'+(/android/i.test(simAd(x.k))?', Android':''):p.adp?cihaz(p.adp)+' adaptör':p.model?cihaz(p.model):x.a||x.k||'',b:p.bank||''}};
const kodRz=b=>b?rozetB(b,KISA[b]||BANKS[b]||b):'',turYazi=u=>{const i=TURK.indexOf(u);return i<0?'':`<span class="d${i}">${DURUM[i][0]}</span>`};
const srYaz=no=>/^\d{24}$/.test(no)?no.slice(-16):no.replace(/^(\d{3})[-*]?(\d{3})[-*]?(\d{3})$/,'$1*$2*$3');
function srAra(no){ // stokta varsa hemen gösterilir; yoksa bütün depolarda Mac arar
  no=srYaz(String(no||'').trim());if(!/^[\w*./-]{4,40}$/.test(no))return bildir('Seri numarasını kontrol et');
  srQ=no;srSimTik(no);srSon={no};kay.yaz('ts-seri-son',srSon);const i=$('#srk');if(i){i.value=no;$('[data-srsil]').hidden=false}
  if(!seriBul(no))srSor(no);sorguCiz();
}
const srSor=no=>sorguIste('seri',{seri:no},true);
// Depona çekteki "Sim Kart" tiki (kullanıcı, 2027-01-02: "ios uygulamada sim tiki yok"). Mozilla'daki kuralla numaraya göre konur ya da kalkar (02 simTik); tanınmayan numarada ve
// kullanıcı o numarada tike kendisi dokunduysa karışılmaz. TeknoDesk'e kendiliğinden geçmez, tarifi değiştirir.
const SIM_NO=/^\d{12}$|^89\d{16,18}$/,CIHAZ_NO=/[a-z]|^\d{3}([*-]?)\d{3}\1\d{3}$|^(?:\d{10}|\d{16}|\d{24})$/i;
let srSim=SIM_NO.test(srSon?.no||''),srTik='';
function srSimTik(no){if(srTik===no)return;if(SIM_NO.test(no))srSim=true;else if(CIHAZ_NO.test(no))srSim=false;const e=$('#srsim');if(e)e.checked=srSim}
async function okutSeri(){const no=await tsKameraAc('barkod',{ad:'Seri numarasını okut',sure:700});if(no)srAra(no)}
function srSonuc(cek){
  if(!srSon?.no)return cek?'<p class="l">Önce numarayı okut ya da yaz. Cihazın şu an kimde olduğu burada görünür.</p>':'<p class="l">Stokundaki cihaz hemen görünür. Stokunda olmayanı Mac, TeknoDesk\'te bütün depolarda arar.</p>';
  const no=srSon.no,c=seriBul(no),n=sorguNe('seri'),bu=n?.q.seri===no?n:null,hm=macHal(),L=srSon.L,dg=(t,p='')=>`<button class="btn${p}" data-srsor="${esc(no)}">${I('ara')}${t}</button>`;
  const kart=(ust,ad,ic)=>`<div class="c srk"><span class="l">${ust}</span><b class="srb">${ad}</b>${ic}</div>`;
  const kendi=c?kart('Senin stokunda',esc(c.ad),`<span class="rzs" style="margin:0;padding:0">${kodRz(c.b)}</span><p>${seriH(c.s)} <span class="d${c.d}">${DURUM[c.d][0]}</span></p><p class="l">${yasYazi(yas(c))}</p>`):'';
  const satir=x=>{const m=kodAd(x);return kart(x.d?'Bulunduğu yer':'Bulundu',esc(x.d||m.ad),`<span class="rzs" style="margin:0;padding:0">${kodRz(m.b)}</span><p>${x.d?esc(m.ad)+' ':''}${turYazi(x.u)}</p>${x.s?`<p>${seriH(x.s)}</p>`:''}${[...(x.k?[['Malzeme kodu',x.k]]:[]),...(x.t?[['Tarih',x.t]]:[]),...(x.n?[['Adet',x.n]]:[]),...x.e].map(([a,v])=>`<p class="l">${esc(a)}: ${esc(v)}</p>`).join('')}`)};
  const site=bu?.d==='ara'?`<div class="c"><i class="don" aria-hidden="true"></i>${esc(bu.c?.a||"Mac'e soruldu")}</div>`:
    bu&&!['tamam','yok'].includes(bu.d)?`<div class="c"><span class="w or">Aranamadı</span><p class="l" style="margin-top:3px">${esc(macSoz(bu))}</p></div>${dg('Yeniden sor',' p')}`:
    L?(L.length?L.map(satir).join('')+(srSon.n>L.length?`<p class="l">${srSon.n} kayıttan ilk ${L.length} tanesi.</p>`:''):`<div class="c"><span class="w">TeknoDesk'te kayıt çıkmadı</span><p class="l" style="margin-top:3px">${esc(srSon.m||'Numarayı cihazın etiketiyle karşılaştır.')}</p></div>`)+`<p class="l">TeknoDesk'ten ${once(srSon.t)} okundu.</p>`+dg('Yeniden sor'):
    c?dg("TeknoDesk'te de sor"):`${['uzak','yok'].includes(hm)?`<p class="l"><span class="or">${MACNE[hm]}</span></p>`:''}${dg("TeknoDesk'te sor",' p')}`;
  // Depona çekme bir SAP işlemidir: burada yalnız numara hazırlanır, çekmeyi TeknoDesk'te kullanıcı yapar.
  // Kutuda başka bir şey yazıyorsa ya da kutu boşsa sonucun hangi numaraya ait olduğu yazar.
  const kim=srYaz(srQ.trim())===no?'':`<p class="l">Aranan numara: ${seriH(no)}</p>`,ne=srSim?['SIM','SIM’i']:['cihaz','cihazı'];
  return kim+kendi+site+(!cek?'':c?`<p class="l">Bu ${ne[0]} zaten stokunda, çekmene gerek yok.</p>`:`<button class="btn p" data-cekac="${esc(no)}">${I('dis')}Numarayı kopyala, TeknoDesk'te aç</button><p class="l">${srSim?'Açılan sayfada da önce "Sim Kart"ı işaretle, buradaki tik oraya geçmez. Sonra':'Açılan sayfada'} numarayı kutuya yapıştır, klavyede Git’e bas. Çıkan ${ne[1]} seç, "Stok Depona Çek"e sen bas.</p>`);
}
function seriSayfa(cek){return bas(cek?'Seriyi depona çek':'Stok seri sorgula','Cihaz kimin üstünde')+`<label class="as">${I('ara')}<input id="srk" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="Seri numarası" aria-label="Seri numarası" value="${esc(srQ)}"><button class="ib" data-srsil aria-label="Numarayı sil" ${srQ?'':'hidden'}>${I('x')}</button></label>${cek?`<label class="tik"><input type="checkbox" id="srsim" ${srSim?'checked':''}>Sim Kart</label>`:''}${okutVar()?`<button class="btn p" data-srok>${I('okut')}Barkod okut</button>`:''}<div id="srs">${srSonuc(cek)}</div>`}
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
const psUI=tsPosUI();
/* POS terminal sorgulama: terminal ya da seri numarasıyla TeknoDesk'in kendi sorgusu. Site bankasız aramaz (kullanıcı, 2026-12-28); bankalar panelde hazır durur, seçerken Mac'e sorulmaz (kullanıcı, 2026-12-28); ad, sitenin kutuda yazdığı addır.
   Seçilen banka bu telefonda durur, sonuç yalnız ekrandadır. */
// Üstte duran bankalar ve sırası 05'teki tabloyla aynıdır (pos.test.cjs farkı yakalar). PS_DIGER sitenin kutusundan alındı (28.12.2026); orada olmayan ad, site listeyi geri verince eklenir.
const TS_POS_BANKA=[['GAR','Garanti BBVA','#08724b'],['İŞB','İş Bankası','#124886'],['VAK','VakıfBank','#ffcb29'],['AKB','Akbank','#bd1226'],['YKB','Yapı Kredi','#074593'],['FNS','QNB','#703578'],['DEN','DenizBank','#0063a3'],['VAKKATILIM','Vakıf Katılım','#25477b'],['ZRT','Ziraat Bankası','#b71933'],['HALK','Halkbank','#00658c'],['TEB','TEB','#007354'],['ALBARAKA','Albaraka Türk','#00736c'],['HUGIN','HUGIN','#475569'],['ZKB','Ziraat Katılım','#8e1b2e'],['VERYURTICI','Veryurtiçi','#0f766e'],['INGENI-OKC','INGENICO-OKC','#4b5563'],['KUVEYT','Kuveyt Türk','#006558'],['TFKB','Türkiye Finans','#1f6f43'],['SEKERBANK','Şekerbank','#2b752f'],['INGBANK','ING','#af4600']];
const PS_DIGER='METRO GROS|INGENICO|OPET|TÜRKIYE HA|POAŞ|CITI|PROSIS|TSK|BURGAN|E-KENT|PTTBANK|MEDIMARKT|POLISAN|TRKCL|GTECH|PERKON-EGM|H&M|REAL|KKTCTLSM|SUPERONLIN|AÇIKKART|TEKSTIL|MULTINET|BANKPOZITI|ABANK|KKTCELL|AMEX|PROVUS|FIBA|ODEABANK|OLCSAN|WİRE CARD|FATURA VİZ|OTOVINN|VERVPLATFO|INFOTEKS|APPLE|MALIYE|TELEKOM|PETLINE|AMVG|IKTISATBAN|P&G-2NOKTA|DECATHLON|ID ODEME|BARKODES|ZUBIZU|HOPI|BKM|MAVIUCAK|EDENRED|UNMAŞ|GÖSAŞ|SHELLTURCA|ESKO|SHELLPETRO|BIOTEKNO|NKOLAY|TURKNET|ŞEKERHASAT|SURATKARGO|KOOPBANK|OTOMISYON|PANAROMA|LUKOIL|Z_AVEA_PAK|Z_AVEA_KON|Z_AVEA_FAT|Z_AVEA_MNP|Z_AVEA_TAL|Z_AVEA_TRA|İŞB-İMECEK|YKB-MARKET|YKB-WCARD|YKB-DKV|YKB-METRO|YKB-KONTUR|TFKBHIZNOK|SODEXO|NETSER|PAYPORT|ECHO|BANKSOFT|METROPOL|TJK|SEKERSERI|METRO OTS|METRO TICK|HALK-UNIVE|ANADOLUBAN|INTERPAY|PAYCELLVAS|VODAFONE|SETCARD|PAYCELLPF|ENPARA|PAVOEKENT|PAYNET|PAYE|AYMARKA|NKOLAYULAS';
let psL=kay.al('ts-pos-bankalar',null),psB=kay.al('ts-pos-banka',''),psBekle='';
const PSK={isb:'ISB',gar:'GAR',den:'DNZ',dnz:'DNZ',zkb:'ZKTL',fns:'FNS',qnb:'FNS',zrt:'ZRT',ykb:'YKB',akb:'AKB',vak:'VAK',vkf:'VAK',halk:'HALK',hlk:'HALK',teb:'TEB',ing:'INGB',kvt:'KVT',kuv:'KVT',alb:'ALBT',sek:'SEK',vkt:'VAKTL',vaktl:'VAKTL',tfk:'TFKB',tfkb:'TFKB',ingbank:'INGB',kuveyt:'KVT'};
const psDuz=t=>fold(t).replace(/[^a-z0-9]/g,''),psKod=t=>{const f=psDuz(t);return PSK[f]||Object.keys(BANKS).find(k=>psDuz(BANKS[k])===f)||(/^albaraka/.test(f)?'ALBT':/^vak(if)?katilim/.test(f)?'VAKTL':'')},psAd=t=>psUst(t)?.[1]||BANKS[psKod(t)]||t,psKisa=t=>psAd(t)!==t&&t.length<5; // sitenin kodu yalnız kısaysa yazılır, uzunu adı kırpıyordu
const psBoya=(t,c='')=>{const k=psKod(t);return`class="${c}${k==='VAK'?' ko':''}" style="--bk:${COLOR[k]||psUst(t)?.[2]||'#4d6470'}"`},psUst=t=>TS_POS_BANKA.find(b=>psDuz(b[0])===psDuz(t)),psSira=()=>[...new Set([...TS_POS_BANKA.map(b=>b[0]),...PS_DIGER.split('|'),...(psL?.L||[])])];
const psListe=el=>sorguIste('pos',{},el);
const psBankaD=()=>psUI.banka(psB?psAd(psB):'',psB,psUst(psB)?.[2]||COLOR[psKod(psB)]);
// Önce bilinen bankalar ve yazarkasa markaları, kalanı aramalı "Diğer"de.
let psbQ='';
function psBankaL(){
  const q=fold(psbQ).split(/\s+/).filter(Boolean),L=psSira(),T=yp?.hep?L.filter(t=>q.every(w=>(fold(t)+' '+fold(psAd(t))+({VAKTL:' vaktl vkt',FNS:' finansbank'}[psKod(t)]||'')).includes(w))):L.filter(t=>psUst(t)||t===psB);
  return T.length?`<div class="st2">${T.map(t=>`<button data-psb="${esc(t)}" ${psBoya(t)} aria-pressed="${t===psB}"><span class="el">${esc(psAd(t))}</span>${psKisa(t)?`<small>${esc(t)}</small>`:''}</button>`).join('')}</div>`:'<p class="l">Bu adla kayıt yok.</p>';
}
function psBankaAc(no=''){psBekle=no;psbQ='';ypAc({pos:1},'Banka seç')}
function psBankaCiz(){
  $('.yk').classList.toggle('tum',!!yp.hep);
  const n=sorguNe('pos'),ara=n?.d==='ara'&&!n.q.seri,kotu=n&&!n.q.seri&&!['ara','tamam','yok','banka'].includes(n.d);
  $('.yk').innerHTML=`<header><div class="f1"><h2>Hangi banka?</h2></div><button class="ib" data-ypk aria-label="Banka listesini kapat">${I('x')}</button></header>`+
    (yp.hep?`<label class="as">${I('ara')}<input id="psbq" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Banka ya da firma ara" aria-label="Banka ya da firma ara" value="${esc(psbQ)}"></label>`:'')+`<div id="psbl">${psBankaL()}</div>`+
    (!yp.hep?`<button class="btn" data-pshep>Diğer${I('go')}</button>`:ara?'<p class="l" role="status">Liste Mac\'ten yenileniyor.</p>':(kotu?`<p class="l"><span class="or">${esc(macSoz(n))}</span></p>`:'')+`<button class="btn" data-psliste>${I('cevir')}Aradığın yoksa listeyi yenile</button>`);
}
// Sitenin geri verdiği liste yalnız "Diğer"e yeni ad ekler. Site seçilen bankayı tanımadıysa seçim kalkar, pencere açılır; seçince aynı numara aranır.
function psListeGeldi(q,c){
  const L=(Array.isArray(c.bl)?c.bl:[]).filter(t=>typeof t==='string'&&/^[\p{L}0-9 .,:/&'’()+_*-]{1,60}$/u.test(t));if(!L.length)return;
  psL={t:c.t,L};kay.yaz('ts-pos-bankalar',psL);if(q.seri&&psB&&psB===q.banka){psB='';kay.yaz('ts-pos-banka','')}
  if(q.seri&&!yp&&G[G.length-1][0]==='pos')psBankaAc(q.seri);
}
function psSec(t){psB=t;kay.yaz('ts-pos-banka',t);const no=psBekle;psBekle='';ypKapat();sorguCiz();if(no)psAra(no);else $('[data-psbanka]')?.focus({preventScroll:true})}
// Son aramalar (kullanıcı, 2026-12-28): TeknoDesk'teki liste şifreli özetle gelir (09 panel.aramalar). Dokununca aynı banka ve numara yeniden aranır.
let psYeni=[];const psAyni=x=>psDuz(x.b)+'|'+psDuz(x.n||x.t||x.s);
function psGecL(){
  const m=new Map();for(const x of[...psYeni,...(Array.isArray(D().ara)?D().ara:[])].filter(x=>x&&(x.n||x.t||x.s))){const k=psAyni(x),o=m.get(k);m.set(k,!o?x:x.a>o.a?{...o,...x,w:x.w||o.w}:{...x,...o,w:o.w||x.w})}
  return[...m.values()].sort((a,b)=>b.a-a.a).slice(0,20);
}
const psZaman=t=>{const n=gunNo(Date.now())-gunNo(t),s=new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});return(n===0?'':n===1?'Dün ':gun(t)+' ')+s};
function psGecmis(){
  const L=psGecL();if(!L.length)return'';
  return`<h2>Son aramalar</h2><section class="gr">${L.map((x,i)=>{const b=psUst(x.b),no=x.n||x.t||x.s;return`<button class="cr psg" data-psgec="${i}" style="--bk:${b?b[2]:'#6b7d86'}"><span class="f1"><b>${!x.n&&!x.t?'Seri ':''}${esc(no)}</b>${x.w?`<span class="el">${esc(x.w)}</span>`:''}<small class="el">${esc(x.b?psAd(x.b):'Banka seçilmedi')}${x.t&&x.s?', seri '+esc(x.s):''}</small></span><span class="sg0">${x.d?`<em class="${{good:'mi',bad:'re',open:'bl'}[x.k]||'or'}">${esc(x.d)}</em>`:''}${esc(psZaman(x.a))}</span></button>`}).join('')}</section>`;
}
function psYine(x){psBekle='';if(x.b){psB=x.b;kay.yaz('ts-pos-banka',psB)}else psB='';sorguCiz();scrollTo({top:0});psAra(x.n||x.t||x.s)}
function psAra(no){
  no=srYaz(String(no||'').trim());if(!/^[\w*./-]{4,40}$/.test(no))return bildir('Numarayı kontrol et');
  psQ=no;const i=$('#psk');if(i){i.value=no;$('[data-pssil]').hidden=false}
  if(!psB)return psBankaAc(no);
  if(sorguIste('pos',{seri:no,banka:psB},true)){psSon=null;sorguCiz()}
}
function psSonuc(){
  const al=sorguNe('posal');
  if(al){
    if(al.d==='ara')return psUI.bekle(al.c?.a||'İş emri kontrol ediliyor');
    const bilgi=al.d==='mac'?'İşlemin sonucu doğrulanamadı. Tekrar almadan önce sorgula.':al.c?.m||'Yeniden sorgula.';
    return `<div class="pxblock" role="status"><b>İş emri ${esc(al.q.isno)}</b>${esc(bilgi)}<button data-pssor="${esc(al.q.seri)}" data-psbank="${esc(al.q.banka)}">Güncel kaydı sorgula</button></div>`;
  }
  const n=sorguNe('pos'),hm=macHal(),no=n?.q.seri||psSon?.no,L=psSon?.L;
  if(n?.d==='ara'&&n.q.seri)return psUI.bekle('Kayıtlar aranıyor');
  if(n?.d==='banka'&&n.q.seri)return`<div class="c"><span class="w or">Banka seçilmedi</span><p class="l">${esc(macSoz(n))}</p></div>`;
  if(n?.q.seri&&!['tamam','yok'].includes(n.d))return`<div class="c"><span class="w or">Aranamadı</span><p class="l">${esc(macSoz(n))}</p></div><button class="btn p" data-pssor="${esc(no)}">Yeniden sor</button>`;
  if(!L)return ['uzak','yok'].includes(hm)?`<p class="l">${esc(MACNE[hm])}</p>`:'';
  return psUI.sonuc(L,psAd(psSon.bk))+(psSon.n>L.length?`<p class="l">${psSon.n} kayıttan ilk ${L.length} tanesi.</p>`:'')+(!L.length&&psSon.m?`<p class="l">${esc(psSon.m)}</p>`:'');
}
function psIslem(is,i){
  const x=psSon?.L?.[i],no=x?.b;if(!/^\d{6,14}$/.test(no))return bildir('İş emri numarası bulunamadı');
  if(is==='take'){
    if(!/^[0-9a-f-]{36}$/.test(x.al)||!(Date.now()-psSon.t<300000))return bildir('Kaydı yeniden sorgula');
    if(macHal()==='kapali')return bildir(MACNE.kapali);
    if(!confirm([x.a,'İş emri '+no,'Teknisyen '+(x.d||'Bilgi yok'),'Bu iş emrini üstüne almak istiyor musun?'].join('\n')))return;
    if(sorguIste('posal',{isno:no,banka:psSon.bk,seri:psSon.no,onay:x.al,cevap:true},true)){x.al='';sorguCiz()}
    return;
  }
  const j=isler().find(j=>sadeNo(j.no)===sadeNo(no));
  if(j&&(is==='detail'||is==='banks'&&j.bk?.length))return git(is==='banks'?'bankalar':'is',j.no);
  const yol=psUI.yol(is,no);
  if(yol){const a=document.createElement('a');a.href=FORM.replace(/Forms\/$/i,'popup/pages/')+yol;a.target='_blank';a.rel='noopener';a.click()}
}
function posSayfa(){return bas('POS terminal sorgulama')+`<div class="posx"><style>${psUI.css}</style>${psUI.form(psBankaD(),psQ,okutVar())}<div id="srs">${psSonuc()}</div></div><div id="psgl">${psGecmis()}</div><a class="btn" href="${FORM}SAPIncidentReportTerminalSearchPOS.aspx">${I('dis')}TeknoDesk'te aç</a>`}
function supheliAdresSayfa(){
  const L=supheliAdresler().sort((a,b)=>(a.se||Infinity)-(b.se||Infinity));
  const baslik=bas('Şüpheli adresler',L.length?L.length+' iş':'');
  if(!L.length)return baslik+'<div class="c">Şüpheli adres yok.</div>';
  return baslik+`<p class="l">Haritadaki nokta kesin değil. Doğru yeri bul veya kapı numarasıyla adresi yaz. TeknoDesk kaydı değişmez.</p>`+L.map(j=>{
    const no=esc(j.no),ad=esc(j.ad||j.no),adres=[j.adr,j.ilce].filter(Boolean).join(', ');
    return `<article class="c sup-adr">
      <div class="row">
        <button class="adr-is" data-g="is" data-a="${no}"><span class="f1"><b class="w">${ad}</b><small class="l">${esc([BANKS[bankaKod(j)]||j.mus,j.tip].filter(Boolean).join(' · '))}</small></span>${kalanH(j)}</button>
        <button class="ib mi" data-g="harita" data-a="${no}" aria-label="${ad}, haritada göster">${I('map')}</button>
      </div>
      <p class="ad">${esc(adres||'Adres yazmıyor')}</p>${yerKart(j)}
    </article>`;
  }).join('');
}
function rndlSayfa(){const L=uyarilar().find(u=>u.k==='randevu')?.l||[];return bas('Randevu önerisi',L.length?L.length+' iş':'')+(L.length?L.map(j=>satir(j)).join('')+'<p class="l">İşi açınca "Randevu gir" düğmesi içindedir.</p>':'<div class="c">Şimdilik randevu girmen gereken iş yok.</div>')}
const gdSor=(k,el)=>sorguIste(k,{},el);
function onaySayfa(k){
  const gl=k==='gelen',S=gdSon(k),n=sorguNe(k),L=S?.L||[],ara=n?.d==='ara',kotu=n&&!['ara','tamam','yok'].includes(n.d),hm=macHal(),m=new Map();
  for(const x of L){const k=[x.d||(gl?'Gönderen yazmıyor':'Hedef depo yazmıyor'),x.t||'',x.b||''].join('\n');m.set(k,[...(m.get(k)||[]),x])}
  const satir=x=>{const a=kodAd(x);return`<div class="cr"><span class="f1">${x.s?seriH(x.s):`<span class="w">${esc(a.ad)}</span>`}<small class="el">${x.s?esc(a.ad)+' ':''}${turYazi(x.u)}${x.n?' '+esc(x.n.replace(/[.,]0+$/,''))+' adet':''}</small>${x.e.map(([k,v])=>`<small>${esc(k)}: ${esc(v)}</small>`).join('')}</span>${kodRz(a.b)}</div>`};
  return bas(gl?'Gelen transfer':'Gönderilmiş onay bekleyen transferler',S?`${S.n||L.length} kayıt, ${once(S.t)} okundu`:'')+
    (ara?`<div class="c"><i class="don" aria-hidden="true"></i>${esc(n.c?.a||"Mac'e soruldu")}</div>`:kotu?`<div class="c"><span class="w or">Yenilenemedi</span><p class="l" style="margin-top:3px">${esc(macSoz(n))}</p></div>`:!S&&['uzak','yok'].includes(hm)?`<div class="c or">${MACNE[hm]}</div>`:'')+
    (S&&!L.length?`<div class="c"><span class="w">Onay bekleyen transfer yok</span>${S.m?`<p class="l" style="margin-top:3px">${esc(S.m)}</p>`:''}</div>`:[...m].map(([k,X])=>{const[dp,t,b]=k.split('\n');return`<section class="gr"><div class="gh" style="min-height:58px"><span class="f1"><span class="w">${esc(dp)}</span>${t||b?`<span class="l" style="display:block">${esc([t,b&&'Belge '+b].filter(Boolean).join(', '))}</span>`:''}</span><b>${X.length}</b></div>${X.map(satir).join('')}</section>`}).join(''))+
    (S&&S.n>L.length?`<p class="l">${S.n} kayıttan ilk ${L.length} tanesi burada.</p>`:S?.m==='ilk'?'<p class="l">Sitedeki listenin ilk sayfası.</p>':'')+
    (ara?'':`<button class="btn${S?'':' p'}" data-gdsor="${k}">${I('cevir')}Şimdi oku</button>`)+`<a class="btn" href="${FORM}${gl?'StockReportComingList':'StockReportSendList'}.aspx?opentype=new">${I('dis')}TeknoDesk'te aç</a><p class="l">${gl?"Buradan yalnız bakılır. Kabul etmek için TeknoDesk'te aç.":'Karşı taraf kabul edince listeden düşer. Buradan yalnız bakılır, bir şey gönderilmez ve reddedilmez.'}</p>`;
}

/* ---- barkod penceresi: tek cihaz ya da sırayla bir liste ---- */
let yp=null;
function ypAc(v,ad){yp=v;$('#yp').hidden=false;$('.yk').setAttribute('aria-label',ad);ortu();ypCiz();$('.yk').scrollTop=0;$('.yk').focus({preventScroll:true})}
const barkodAc=(L,i=0)=>ypAc({L,i},'Cihaz barkodu');
// Bankaların yeri kart sayısına göre değişmez; sıra BANKS tablosundan gelir.
const simBoya=(k,c='')=>`class="${c}${parse(k).bank==='VAK'?' ko':''}" style="--bk:${renk(k)}"`,simSira=()=>{const B=Object.keys(BANKS),n=x=>{const i=B.indexOf(parse(x.k).bank);return i<0?99:i};return simler().sort((a,b)=>n(a)-n(b)||a.k.length-b.k.length||(a.k<b.k?-1:1))};
function ypCiz(){
  $('.yk').classList.remove('tum');
  if(yp.pos)return psBankaCiz();
  if(yp.sim){
    const S=simSira();if(!S.length)return ypKapat();
    $('.yk').innerHTML=`<header><div class="f1"><h2>Hangi bankanın SIM'i?</h2></div><button class="ib" data-ypk aria-label="Banka listesini kapat">${I('x')}</button></header><div class="st2">${S.map(s=>`<button data-sec="sim" data-a="${esc(s.k)}" ${simBoya(s.k)} aria-pressed="${s.k===secim.sim?.k}" aria-label="${esc(simAd(s.k))}, ${s.s.length} kart"><span>${esc(simAd(s.k,1))}</span><b>${s.s.length}</b></button>`).join('')}</div>`;return;
  }
  const s=yp.L[yp.i],c=cihazBul(s),J=isler().filter(j=>j.sn===s),n=yp.L.length,ad=c?.ad||(J[0]&&cihazAd(J[0]))||'Cihaz';
  $('.yk').innerHTML=`<header><div class="f1"><h2>${esc(ad)}</h2><div class="rzs">${c?rozetB(c.b)+`<span class="rz ${DURUM[c.d][2]}">${DURUM[c.d][0]}</span><span class="rz g">${esc(yasYazi(yas(c)))}</span>`:J[0]?rozetler(J[0]):''}</div></div><button class="ib" data-ypk aria-label="Barkodu kapat">${I('x')}</button></header>
<div class="pp${c?.tur==='sim'?' si':''}">${barkod(s,enP()-28)}<p>${seriH(s)}</p></div>${n>1?`<div class="ar"><button class="btn" data-ypi="-1" ${yp.i?'':'disabled'}>${I('geri')}Önceki</button><span>${yp.i+1} / ${n}</span><button class="btn" data-ypi="1" ${yp.i<n-1?'':'disabled'}>Sonraki${I('go')}</button></div>`:''}
${J.map(j=>`<button class="btn" data-g="is" data-a="${esc(j.no)}"><span class="el">${esc(j.ad)} işindeki cihaz</span>${I('go')}</button>`).join('')}<button class="btn" data-kopya="${esc(s)}">${I('kopya')}Seri numarasını kopyala</button>${c?`<p class="l el">${esc(c.k)}</p>`:'<p class="l">Bu cihaz müşteride, senin stokunda görünmüyor.</p>'}`;
}
function ypKapat(){if($('#yp').hidden)return false;$('#yp').hidden=true;soldur($('#yp'));yp=null;ortu();return true}
/* Yenilikler (kullanıcı isteği ve seçimi B, 2027-01-01: "güncelleme gelince bana bildirilse, ekranda çıksa"): yeni sürüm inince panel boştayken bir kez çıkar, Tamam'a basana kadar durur.
   Kullanıcının göreceği her değişiklikte başa bir satır eklenir: [tarih saat, kısa cümle]. Satır yoksa kart çıkmaz. Mozilla: 01 TS_YENILIK. */
const YENILIK=[
['2027-01-02 12:30','İş kapatırken bankaya özel bir ekran ya da uyarı çıkarsa Mac tahmin etmiyor, ne çıktığını sana yazıyor'],
['2027-01-02 12:25','Seriyi depona çek ekranında "Sim Kart" tiki var. SIM okutunca kendisi konuyor, TeknoDesk\'te ne yapacağın ona göre yazıyor'],
['2027-01-02 11:47','Kapanan işin kartı açık iş kartı gibi: adres, Git, Google, Yandex, cihaz ve açıklama var'],
['2027-01-02 11:10','İş sayfasında Sorunlu, Randevu ve Başarılı düğmeleri var. Sorunlu ve stok hareketi olmayan iş buradan kapanıyor'],
['2027-01-02 11:09','Seriyi depona çekerken cihazın listelenmesi için klavyede Git\'e basman gerektiği yazıyor'],
['2027-01-02 08:25','Haritadan bir işe girince altta "Haritaya dön" düğmesi çıkıyor, bıraktığın yere götürüyor'],
['2027-01-01 23:59',"Haritada bir işe dokununca yer imi çıkıyor. Ona basarsan iş kapansa da Yandex'te kalır"],
['2027-01-01 23:58','Açıklamadaki farklı adres uyarıda yazıyor, tek dokunuşla kutuya geliyor. Adres kutusunda hepsini silen × var'],
['2027-01-01 23:57','Yeni sürüm gelince haritada ve cihaz gönderirken Güncelle düğmesi çıkıyor, öteki ekranlar kendisi yenileniyor'],
['2027-01-01 23:55','Süresi azalan işin kartı renkleniyor: 2 saat sarı, 1 saat turuncu, 10 dakika kırmızı'],
['2027-01-01 23:54','Haritadan açılan iş ekranın ortasında geliyor'],
['2027-01-01 23:53',"Mozilla haritasında Ev, İş yerim ya da kayıtlı bir yerde Git'e basınca navigasyon burada açılıyor"],
];
let ynZ=0;
function yenilikAc(){
  clearTimeout(ynZ);const son=kay.al('ts-yenilik',''),L=YENILIK.filter(y=>y[0]>son).slice(0,5);
  if(!L.length||!WEB||WEB.burada||WEB.widget||!$('#yn').hidden)return;
  if(document.hidden||!V.ozet||$('#tpb')||!WEB.bos()){ynZ=setTimeout(yenilikAc,3000);return}
  const[,ay,g,st]=/^\d+-(\d+)-(\d+) (.+)$/.exec(L[0][0]);
  $('.ynk').innerHTML=`<header><span class="im">${I('yeni')}</span><div><h2 id="ynb">Yenilikler</h2><small>${+g} ${new Date(2027,ay-1,1).toLocaleDateString('tr-TR',{month:'long'})}, ${esc(st)}</small></div></header><ul>${L.map(y=>`<li>${esc(y[1])}</li>`).join('')}</ul><button class="btn p" data-yntamam>Tamam</button>`;
  $('#yn').hidden=false;ortu();$('.ynk [data-yntamam]').focus({preventScroll:true,focusVisible:false});
}
function ynKapat(gordu){if($('#yn').hidden)return false;if(gordu)kay.yaz('ts-yenilik',YENILIK[0][0]);else ynZ=setTimeout(yenilikAc,3000);$('#yn').hidden=true;soldur($('#yn'));ortu();return true}
function soldur(e){e.classList.add('sol');setTimeout(()=>e.classList.remove('sol'),220)}

/* ---- menü ---- */
// Mozilla'daki menüyle aynı düzen: soldan açılır, işler üstte, stok yeşil, transfer sarı, sorgular mavi (kullanıcı isteği, 2026-12-26).
// Raylı menü (kullanıcı seçimi B, 2026-12-27): solda bölümler, yanda seçilen bölümün satırları; hiçbir bölüm kaymaz. Bölümler, sıra, ad ve simgeler Mozilla'daki ☰ menüyle aynıdır (01 tsMenu;
// "her gün tıkladığım butonları gözüm aramasın"). Farklar: oradaki "Son işe dön"ün yerinde burada Ana sayfa durur, yalnız panelde olanlar bölümün sonundadır. menu.test.cjs farkı yakalar.
const MS={is:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',transfer:'<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',gelen:'<path d="M20 4 9 15M9 7v8h8M4 20h16"/>',ses:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',harita:'<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',pos:'<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M9 7h6v3H9zM9 14h.01M12 14h.01M15 14h.01M9 17.5h.01M12 17.5h.01M15 17.5h.01"/>',seri:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5M9 9v4M12 9v4"/>',kapanan:'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16 9.8"/>',ag:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5.5 5 11.5 0 17M12 3.5c-5 5.5-5 11.5 0 17"/>',stok:'<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9"/>',cek:'<path d="M12 3v11M7.5 9.5 12 14l4.5-4.5M4 15v5h16v-5"/>',tur:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>',giden:'<path d="M5 15 16 4M8 4h8v8M4 20h16"/>',barkod:'<path d="M3 8V4h4M17 4h4v4M3 16v4h4M17 20h4v-4M8 8v8M12 8v8M16 8v8"/>',canta:'<path d="M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2M9.5 14l1.8 1.8 3.4-3.4"/>',randevu:'<rect x="4" y="5" width="16" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M4 10.5h16M9 15.2l2.1 2.1 3.9-4"/>',irsaliye:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4"/>'};
const MENU=()=>{const n=(x,b)=>x?x+' '+b:'',k=Number(D().say?.form)||0,rn=(uyarilar().find(u=>u.k==='randevu')?.n)||0,pos=['pos','pos','POS terminal sorgulama'],g=Number(say('gunluk'))||0;return[
  ['is','Genel',[['isler','is','Açık işler',n(say('toplam'),'iş')+(g?', '+g+' günlük':'')],['gonder','transfer','Stok transfer et'],['gelen','gelen','Gelen transfer','Kabul bekleyenler'],pos,['panel','home','Ana sayfa'],['ozet','ses','Gün özeti','Asistan da burada'],['harita','harita','Harita']]],
  ['pos','Sorgula',[pos,['seri','seri','Stok seri sorgula'],['kapanan','kapanan','Kapatılan işler',k?n(k,'form yüklenmedi'):say('kapama')?'Bugün '+say('kapama')+' iş':'',k?'or':''],['ara','ara','Ara','İş, firma, seri']]],
  ['stok','Stok',[['stok','stok','Stok listele',n(env().length,'cihaz ve SIM')],['cek','cek','Seriyi depona çek'],['tur','tur','Stok türü değiştir'],['giden','giden','Gönderilmiş onay bekleyen'],['eksik','canta','Yanına al',n(eksikN(),'eksik'),'or'],['depo','kutu','Depoya verilecekler',n(depo().length,'adet'),'or']]],
  ['randevu','Takip',[['rndl','randevu','Randevu önerisi',n(rn,'iş'),'or'],['irs','irsaliye','E-İrsaliye'],['uyarilar','zil','Uyarılar',n(uyarilar().length,'uyarı')],['ist','graf','İstatistikler']]]]};
// Şeritte sabit duranlar: hangi bölümde olunursa olunsun tek dokunuş (kullanıcı isteği, 2026-12-27).
const SABIT=[['uret','barkod','Barkod'],['ip','ag','IP','IP listesi',' ip']],mS=s=>MS[s]?`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${MS[s]}</svg>`:I(s);
let mnI=0;
function mnCiz(){
  const ad=G[G.length-1][0],M=MENU();
  $('.mry').innerHTML=M.map(([s,b],i)=>`<button role="tab" data-mb="${i}" aria-selected="${i===mnI}">${mS(s)}${b}</button>`).join('')+SABIT.map(([k,s,t,l,c=''],i)=>`<button class="syb${i?'':' ilk'}${c}" data-m="${k}"${l?` aria-label="${l}"`:''}>${mS(s)}${t}</button>`).join('')+`<button class="alt" data-m="ayar">${I('ayar')}Ayarlar</button><a href="${LISTE}">${I('dis')}TeknoDesk</a>`;
  $('#mnb').textContent=M[mnI][1];
  $('.mg').innerHTML=M[mnI][2].filter(([k])=>k!=='ozet'||ozVar()).map(([k,s,t,n,c])=>`<button class="mi0" data-m="${k}" ${k===ad?'aria-current="page"':''}>${mS(s)}<span>${t}${n?`<small class="${c||''}">${n}</small>`:''}</span></button>`).join('');
  if(mnI===0&&WEB?.samsung)$('.mg').insertAdjacentHTML('beforeend',`<button class="mi0" data-samsung>${mS('harita')}<span>Samsung’u bul<small>Son konumu göster</small></span></button>`);
}
// Alttaki çubuk menü açıkken de görünür; menü onun üstünde biter (kullanıcı isteği, 2026-12-27). Çubuğun gizli olduğu ekranda (navigasyon) menü tam boydur.
function mnBoy(){const r=$('#nav').getBoundingClientRect(),v=r.height&&r.top<innerHeight&&getComputedStyle($('#nav')).visibility!=='hidden',c=v&&$('#nav').firstElementChild?.getBoundingClientRect();$('.mk').style.bottom=v?Math.round(innerHeight-Math.min(r.top,c?.top||r.top))+6+'px':''}
function mnAc(){mnI=0;mnBoy();$('.mk').style.animation='';$('#mn').hidden=false;ortu();mnCiz();$('.mk').focus({preventScroll:true})}
function mnKapat(odak){if($('#mn').hidden)return false;$('#mn').hidden=true;ortu();if(odak)$('[data-menu]')?.focus({preventScroll:true});return true}
// Açık pencerenin arkası dokunulmaz ve kaymaz olur.
function ortu(){const a=['#mn','#yp','#bl','#yn'].some(s=>!$(s).hidden);$('#app').inert=a;$('#nav').inert=a&&['#yp','#bl','#yn'].some(s=>!$(s).hidden);$('#nav').classList.toggle('ust',!$('#mn').hidden);document.documentElement.style.overflow=a?'hidden':''}

/* ---- ekranlar ---- */
let listeBekle=false;
const listeDugme=()=>WEB?.tazele?`<button class="ib" data-liste-yenile aria-label="Açık işleri yenile" aria-busy="${listeBekle}" ${listeBekle?'disabled':''}>${I('yenile')}</button>`:'';
async function listeYenile(){
  if(listeBekle||!WEB?.tazele)return;
  listeBekle=true;
  const durum=()=>{const b=$('[data-liste-yenile]');if(b){b.disabled=listeBekle;b.setAttribute('aria-busy',String(listeBekle));const s=$('#liste-zaman');if(s)s.innerHTML=listeBekle?'Yenileniyor…':tazelik()}};
  durum();
  let mesaj='Yenilenemedi. Tekrar dene.';
  try{
    const sonuc=await WEB.tazele();
    if(sonuc==='yeni')mesaj='Açık işler yenilendi';
    if(sonuc==='ayni')mesaj='Yeni veri yok';
    if(sonuc==='mesgul')mesaj='Liste zaten yenileniyor';
  }catch{}finally{listeBekle=false;durum()}
  if($('[data-liste-yenile]'))bildir(mesaj);
}
const bas=(t,a='',geri=1,eylem='')=>`<header class="hd">${menuD()}<div><h1>${esc(t)}</h1>${a?`<small>${a}</small>`:''}</div>${eylem}${geri?`<button class="ib" data-geri aria-label="Geri dön">${I('x')}</button>`:''}</header>`;
const satir=(j,sag)=>{const[a,c]=kalanS(j);return`<button class="job" data-g="is" data-a="${esc(j.no)}">${pin(j)}<span class="f1"><span class="w el">${esc(j.ad)}</span><span class="l el">${esc([j.tip,j.mus].filter(Boolean).join(', '))}</span>${etiket(j)}</span><span class="sg ${c}">${sag??`${esc(j.se?a:'')}<small>${j.se&&j.sa&&a!==slaYazi(j)?'SLA '+esc(slaYazi(j)):''}</small>`}</span></button>`};
const etiket=j=>(j.su?'<span class="tg or">Bankadan alınacak</span>':'')+(j.w||[]).map(w=>({adres:['or','Farklı adres'],randevu:['mi','Randevu önerisi'],qnb:['','Öncelikli'],ykb:['','Öncelikli']})[w]).filter(Boolean).map(([c,t])=>`<span class="tg ${c}">${t}</span>`).join('');
const st=(n,l,e,o,c='')=>`<button class="c stt" data-g="${o}"><b>${n}</b><span>${l}</span><em class="${c}">${e}</em></button>`;
const tazelik=()=>{const n=V.nabiz||{},t=Number(n.t)||0,d=Date.now()-t,k=n.tel?'Telefondan':"Mac'ten";return D().ornek?'Örnek veri':!t?'':d>2*36e5?`<span class="or">${n.tel?'Telefondan':'Mac'} ${once(t)} ${n.tel?'geldi':'sustu'}, bilgiler eski</span>`:d>20*DK?`<span class="or">${k} ${once(t)} geldi</span>`:`${k} ${once(t)} geldi`};
// Okutmada seri veya stok kodu tam eşleşir. Elle arama kısmi eşleşmeye devam eder.
const stokBarkodAra=kod=>c=>compact(c.s)===kod||compact(c.k)===kod;
function stokArama(){
  if(!okutVar())return aramaKutu(secStok.q,'Seri no, model, banka ya da kod');
  return `<div class="row stok-ara">${aramaKutu(secStok.q,'Stokta ara')}<button class="btn p" data-stokoku aria-label="Barkod okut">${I('okut')}Okut</button></div>`;
}
async function stokOkut(b){
  const ekran=G[G.length-1],alan=$('#ara');if(!alan||b.disabled)return;
  const once=alan.value;b.disabled=true;
  try{
    const t=(await tsKameraAc('barkod',{ad:'Stokta barkod ara',ham:true,sure:550}))?.trim();
    const e=$('#ara');
    if(!t||G[G.length-1]!==ekran||e?.value!==once)return;
    const kod=compact(t);
    if(!kod||t.length>128)return bildir('Barkod okunamadı. Tekrar dene veya seri numarasını yaz.');
    Object.assign(secStok,{t:'',d:'',b:'',y:'',ev:0});
    e.value=t;araYaz(t,kod);
  }catch{if(G[G.length-1]===ekran)bildir('Kamera açılamadı. Tekrar dene veya kodu yaz.')}
  finally{b.disabled=false}
}
async function barkodOkut(b){
  const e=$('#bck');if(!e||b.disabled)return;
  const once=e.value;b.disabled=true;
  try{
    const t=await tsKameraAc('barkod',{ad:'Barkod okut',ham:true,sure:550});
    if(!t||!e.isConnected||e.value!==once)return;
    if(t.length>40||/[^ -~]/.test(t)||!t.trim())return bildir('Bu kod gösterilemiyor. En fazla 40 standart karakter kullanılabilir.');
    e.value=t;barkodYaz(t);
  }catch{if(e.isConnected)bildir('Kamera açılamadı. Tekrar dene veya kodu yaz.')}
  finally{b.disabled=false}
}
function barkodYaz(t){
  const kutu=$('#bcson');
  $('[data-bcsil]').hidden=!t;
  const hata=t.length>40?'En fazla 40 karakter gir.':/[^ -~]/.test(t)?'İngilizce harf, rakam veya standart işaret kullan.':'';
  kutu.className=hata?'c':'pp';
  kutu.hidden=!t.trim();
  kutu.innerHTML=hata||(!t.trim()?'':barkod(t,Math.min(innerWidth,470)-28)+'<p>'+esc(t)+'</p>');
}
const E={
uret(){return bas('Barkod oluştur','Code 128')+`<div class="as">${I('bar')}<input id="bck" type="text" enterkeyhint="done" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Seri numarası veya kod" aria-label="Barkod metni"><button class="ib" data-bcsil aria-label="Kodu temizle" hidden>${I('x')}</button></div>
${okutVar()?`<button class="btn p" data-bcoku>${I('okut')}Barkod okut</button>`:''}
<div id="bcson" aria-live="polite" hidden></div>
<button class="btn" data-g="sim">${I('bar')}SIM barkodları${I('go')}</button>`},
panel(){
  if(!V.ozet&&hal==='bekle')return bas('Bilgiler alınıyor','',0)+`<div class="isk" aria-hidden="true">${[72,85,75,150,110].map((y,i)=>`<span style="height:${y}px"></span>`).join('')}</div>`;
  if(!V.ozet)return bas({bekle:'Bilgiler alınıyor',bos:'Mac henüz göndermedi',yok:'Bilgilere ulaşılamıyor'}[hal],'',0)+`<div class="c">${{bekle:'Birkaç saniye sürebilir.',bos:WEB?"Mac'te TEKNOSER uygulaması açık olmalı. Bilgiler gelince burada görünür.":"Bu sayfayı Mac'te Claude uygulamasında aç ve uygulama olarak yükle. Mac'in izin sorusuna izin verince işlerin buraya kendiliğinden gelir.",yok:WEB?'İnternetini kontrol et. Bağlantı gelince kendiliğinden yenilenir.':'İnternetini kontrol et. Sayfa Claude hesabın açıkken çalışır.'}[hal]}</div>`;
  return islemKart('panel')+GOR[A.g].ciz()+ekler();
},
ayar(){
  // Kısa durur (kullanıcı isteği, 2027-01-01): seçimler tek satırda, aç/kapa listeleri dokununca açılır.
  const g=GOR[A.g],satir=(ad,ic)=>`<div class="ays"><span>${ad}</span>${ic}</div>`,
    sec=(ad,k,L)=>satir(ad,`<div class="s3" role="group" aria-label="${ad}">${L.map(([v,t])=>`<button data-ay="${k}:${v}" aria-pressed="${String(A[k])===String(v)}">${t}</button>`).join('')}</div>`),
    bol=(b,ad,L,alt='')=>`<details class="ayb" data-ayb="${b}"${ayAcik.has(b)?' open':''}><summary><span class="f1">${ad}</span><small>${aySay(L.filter(x=>x[2]).length,L.length)}</small>${I('go')}</summary>${L.map(([k,t,a])=>`<button class="an" role="switch" aria-checked="${!!a}" data-ay="${b}:${k}"><span class="f1">${t}</span><i></i></button>`).join('')}${alt}</details>`;
  return bas('Ayarlar')+`<div class="ag">${sec('Görünüm','g',Object.entries(GOR).map(([k,x])=>[k,x.ad]))}
${satir('Renk',`<div class="rs" role="group" aria-label="Renk">${Object.entries(RENK).map(([k,x])=>`<button data-ay="c:${k}" aria-pressed="${k===A.c}" aria-label="${x[2]}"><i style="background:${x[0]}"></i></button>`).join('')}</div>`)}
${sec('SLA uyarısı','esik',[[30,'30 dk'],[60,'1 saat'],[120,'2 saat']])}
${sec('Yol tarifi','yol',[['yandex','Yandex'],['google','Google'],...navVar()?[['panel','Bu panel']]:[]])}</div>
<div class="ag">${bol('b','Ön ekranda görünsün',[...g.b,...EK.filter(k=>!g.b.includes(k))].map(k=>[k,BOL[k],ac(k)]))}
${bol('u','Uyarılar',Object.entries(UY).map(([k,x])=>[k,x[1],uyAc(k)]),'<p class="l">Kapattığın uyarı zilde ve ön ekranda görünmez. Telefonuna gelen bildirimler değişmez.</p>')}
${navVar()?bol('n','Navigasyonda',navi().ayarlar()):''}</div>
<h2>Mac</h2><button class="btn" data-g="macsiz">${I('dis')}Mac durumu ve Mac'siz kullanım</button>${WEB?WEB.ayar():`<p class="l" style="margin-top:8px">Ayarların Claude hesabındaki bu özel sayfada saklanır. Sayfayı başka cihazda açınca aynı gelir.</p>`}<button class="giz" data-ay="sifirla">Ayarları ilk haline getir</button>`;
},
asistan(){return bas('Asistan',tazelik())+(ozVar()?`<style>${tsGun.CSS}</style>`+tsGun.asistan(ozVeri(),ozEk()):'<div class="c">Asistan yalnız web panelinde çalışır.</div>')},
ozet(){return bas('Gün özeti',tazelik())+(ozVar()?`<style>${tsGun.CSS}</style>`+tsGun.html(ozVeri(),ozEk()):'<div class="c">Gün özeti yalnız web panelinde çalışır.</div>')},
isler(){return bas('Açık işler',`<span id="liste-zaman">${listeBekle?'Yenileniyor…':tazelik()}</span>`,1,listeDugme())+aramaKutu(secIs.q,'İşyeri, adres, terminal, açıklama')+`<div id="lst">${LST.isler()}</div><a class="btn" href="${LISTE}">${I('dis')}TeknoDesk'te aç</a>`},
is(no){
  const j=bul(no),k=!j&&kapananIs(no);if(k)return bas(k.ad,'İş kapandı')+`<div class="is">${govde(k,1)}</div>`;if(!j)return bas('İş listeden çıkmış')+'<div class="c">Kapanmış ya da başka birine geçmiş olabilir.</div>';
  const p=yer(j),rs=kay.al('ts-rd-son',{})[j.no];
  return bas(j.ad)+`<div class="row" style="margin:0 2px 2px"><div class="rzs f1" style="margin:0;padding:0">${rozetler(j)}</div>${WEB&&!WEB.burada?`<button class="btn moz" data-moz="${esc(j.no)}" aria-live="polite">${I('arti')}<span>Mozilla'da aç</span></button>`:''}</div><div class="is">${govde(j,1)}</div>${p?`<button class="c mp yh" data-g="harita" data-a="${esc(j.no)}" aria-label="Haritada göster">${kutuHarita(enP()-28,170,[50,20,20,20],.86,j.no,p)}</button>`:''}${rs?`<p class="not"><b>Randevu girildi:</b> ${rdGun(rs.g)} ${esc(rs.s)}</p>`:''}<h2>İşi kapat ya da randevu gir</h2>${kpDug(j.no,'')}<a class="btn" href="${LISTE}">${I('dis')}TeknoDesk'te aç</a>`;
},
sim(k){
  const S=simler(),x=S.find(s=>s.k===k)||S[0],g=Object.keys(gizli()).filter(n=>(V.stok?.sim||[]).some(s=>s.s?.includes(n))).length;
  const alt=(g>(secim.gizli?1:0)?`<button class="btn" data-simgeri>Gizlediğim ${g} SIM'i geri getir</button>`:'')+`<p class="l">${stokZaman()}</p><p class="l">Gizlemek stoktan düşmez, yalnız bu telefonda listeden kaldırır.</p>`;
  if(!x)return bas('SIM barkodu')+(secim.gizli?`<button class="btn" data-simal="${esc(secim.gizli)}">Son gizlediğini geri al</button>`:'')+'<div class="c">Yanında gösterilecek SIM yok.</div>'+alt;
  const i=Math.min(secim.sim?.k===x.k?secim.sim.i:0,x.s.length-1),n=String(x.s[i]);secim.sim={k:x.k,i};
  return bas('SIM barkodu')+`<button data-simsec aria-haspopup="dialog" ${simBoya(x.k,'sd')}><span class="w el">${esc(simAd(x.k))}</span><span>${x.s.length} kart</span>${I('go')}</button>
<div class="pp si">${barkod(n,Math.min(innerWidth,470)-28)}<p>${esc(n.slice(0,-3))}<b>${esc(n.slice(-3))}</b></p></div>
<div class="ar"><button class="btn" data-simi="-1" ${i?'':'disabled'}>${I('geri')}Önceki</button><span>${i+1} / ${x.s.length}</span><button class="btn" data-simi="1" ${i<x.s.length-1?'':'disabled'}>Sonraki${I('go')}</button></div>
${secim.gizli?`<button class="btn" data-simal="${esc(secim.gizli)}">Sonu ${esc(secim.gizli.slice(-3))} olan SIM gizlendi, geri al</button>`:''}${alt}<button class="giz" data-simkul="${esc(n)}">Bu SIM'i kullandım, listeden gizle</button>`;
},
nav(a){return navVar()?navi().sayfa(a):bas('Navigasyon')+'<div class="c"><span class="w">Navigasyon yalnız web panelinde çalışır</span></div>'},
harita(){
  const n=isler().filter(j=>yer(j)).length,b=isler().length-n;
  return `<svg id="hr" role="application" aria-label="İşlerin haritası, sürükle, yakınlaştır ve iki parmakla döndür"><g id="hb"><use href="#taban"/></g><g id="hs" class="hs"></g><g id="hy" class="hy"></g><g id="hm"></g><g id="hp"></g><circle id="hara" class="hara" r="13" style="display:none"/><circle id="hben" class="kon" r="8" style="display:none"/><g id="htel" style="display:none;pointer-events:none"><path d="M0 0L-7 -12H7Z" fill="#122824"/><rect x="-17" y="-46" width="34" height="36" rx="11" fill="#122824" stroke="#79f3c8" stroke-width="2"/><rect x="-7" y="-39" width="14" height="22" rx="3" stroke="#79f3c8" stroke-width="2" fill="none"/><circle cy="-21" r="1.5" fill="#79f3c8"/></g></svg><div class="hu"><label class="as">${I('ara')}<input id="harq" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${n} iş, sokak, mahalle ara" aria-label="Haritada iş, sokak ya da mahalle ara"><button class="ib" data-hart aria-label="Aramayı temizle" hidden>${I('x')}</button></label><button class="ib" data-hkapat aria-label="Kapat">${I('x')}</button></div><div class="hz"><button class="ib" data-hz="0" aria-label="Tüm işleri sığdır">${I('sig')}</button><button class="ib" data-konum aria-label="Konumum">${I('ben')}</button><button class="ib" id="hpus" data-hkuzey aria-label="Kuzeyi yukarı al" hidden>${PUS}</button></div>${WEB?`<button class="hkn" id="hkn" data-yan="" hidden>${I('map')}Kapı numaraları</button>`:''}<div id="har" class="har" hidden></div><p class="hk">${b?b+' işin yeri bilinmiyor. ':''}© OpenStreetMap, atlasbig.com.tr</p><div class="ha" id="hk"></div><div class="hks" id="hks"></div>`;
},
stok(){if(!V.stok?.env)return bas('Stoktaki cihazlar',stokZaman())+stokEski()+bekliyor()+aksesuar();return bas('Stoktaki cihazlar',stokZaman())+stokEski()+stokArama()+`<div id="lst">${LST.stok()}</div>`+(secMod?`<div style="height:70px"></div><div class="sbar"><div><b id="secn">${sepetL().length}</b><button class="btn" data-g="tur">Türü değişecek</button><button class="btn p" data-g="gonder">Gönderilecek</button></div></div>`:'')},
hedef(){
  const L=depolar(),hm=macHal(),yol=islemDolu('depolar');
  return bas('Hedef depo',L.length?`${L.length+1} depo ve teknisyen`:'')+islemKart('hedef')+(L.length?aramaKutu(hedefQ,'Ad, depo adı ya da depo kodu')+`<div id="lst">${LST.hedef()}</div>`:`<section class="gr">${hedefSatir('0778 Güneşli','0778')}</section><div class="c"><span class="w">Öteki depolar ve teknisyenler daha gelmedi</span><p class="l" style="margin-top:3px">Liste TeknoDesk'in stok transferi ekranından okunur. Mac'ten iste ya da o ekranı bir kez aç, liste bir iki dakika içinde burada görünür.</p></div>`)+
  (yol||D().ornek?'':`<button class="btn${L.length||MACNE[hm]?'':' p'}" data-basla="depolar">${I('cevir')}Listeyi Mac'ten ${L.length?'yenile':'iste'}</button><p class="l">${MACNE[hm]?`<span class="or">${MACNE[hm]}</span> `:''}${L.length?`Liste ${once(V.stok.depolar.t)} okundu. `:''}Mac formu açıp yalnız listeyi okur, bir şey seçmez ve göndermez.</p>`);
},
bankalar(no){const j=bulK(no),{s:hedef,L}=j?bkSec(j):{L:[]};return bas('Tüm bankalar')+(j?`<div class="c bkIs"><p class="w">${esc(j.ad)}</p><p class="l">${esc([cihazAd(j),j.tip].filter(Boolean).join(', '))}</p></div>`:'')+(L.length?L.map(s=>bkSatir(j,s,s===hedef)).join('')+`<p class="bkNot">${I('kopya')}Kopyalamak için numaraya dokun</p>`:`<div class="c"><span class="w">${j?'Banka listesi daha gelmedi':'Bu iş artık açık değil'}</span>${j?"<p class=\"l\" style=\"margin-top:3px\">Mac, TeknoDesk'teki bankalar sayfasını okuyunca kendiliğinden gelir.</p>":''}</div>`)},
ip(no){const j=no&&bulK(no),b=j&&ipBanka(j);return bas(b?b[1]+' IP':'Banka IP listesi','Dokununca kopyalanır')+(j?`<div class="ipi">${ipIs(j)}${ipDiger(j)}</div><h2>IP rehberi</h2>`:'')+aramaKutu(ipQ,'Banka adı ya da IP')+`<div id="lst">${LST.ip()}</div>`},
ara(){return bas('Ara')+aramaKutu(araQ,'İş, seri no, terminal, adres')+`<div id="lst">${LST.ara()}</div>`},
depo(){
  const L=depo(),n=L.filter(c=>hazir[c.s]).length,g=c=>yasGrup(yas(c)),B=[['Dün alınan',L.filter(c=>g(c)==='dun')],['Eski tarihli',L.filter(c=>g(c)==='eski')],['Bugün ya da günü belli olmayan',L.filter(c=>!g(c))]].filter(x=>x[1].length);
  return bas('Depoya verilecekler',stokZaman())+stokEski()+bekliyor()+(L.length?`<div class="c"><span class="row"><span class="f1 w">${n===L.length?'Hepsi hazır':`${n} / ${L.length} hazır`}</span><span class="l">Çantaya koyunca kutusuna dokun</span></span><span class="mt" style="height:8px;margin-top:9px"><i style="width:${n/L.length*100}%"></i></span></div>${B.map(([t,x])=>`<h2>${t}, ${x.length}</h2><section class="gr">${x.map(c=>`<div class="cr"><button role="checkbox" aria-checked="${!!hazir[c.s]}" data-hazir="${esc(c.s)}" aria-label="${esc(c.ad+' '+c.s)} hazır" style="min-width:44px;min-height:46px;display:grid;place-items:center;margin-left:-9px"><span class="kc">${I('tik')}</span></button><button class="f1" style="min-height:46px" data-bk="${esc(c.s)}"><b class="el">${esc(c.ad)}</b>${seriH(c.s)}</button><button class="sg0" style="min-height:46px;justify-content:center" data-bk="${esc(c.s)}" tabindex="-1">${rozetB(c.b,KISA[c.b]||BANKS[c.b])}<span class="d${c.d}">${DURUM[c.d][0]}, ${yasKisa(yas(c))||'gün belirsiz'}</span></button></div>`).join('')}</section>`).join('')}${barkodlar(L,'Barkodları sırayla göster')}<button class="btn" data-depoekle data-git="gonder">${I('kamyon')}Gönderme listesine al</button>`:V.stok?.env?'<div class="c"><span class="w">Şüpheli ya da arızalı cihaz yok</span><p class="l" style="margin-top:3px">Stokta seri numaralı şüpheli cihaz olunca burada görünür.</p></div>':'');
},
rnd(no){return rdSayfa(no)},kap(no){return kapSayfa(no)},
gonder(){return islem('gonder')},tur(){return islem('tur')},
seri(){return seriSayfa()},cek(){return seriSayfa(true)},pos(){return posSayfa()},giden(){return onaySayfa('giden')},gelen(){return onaySayfa('gelen')},rndl(){return rndlSayfa()},supadr:supheliAdresSayfa,
macsiz(){
  const h=macHal(),ok=h==='hazir';
  return bas('Mac ve bu telefon')+islemKart('macsiz')+`<div class="c"><span class="w">${ok?'Mac hazır':h==='eski'?'Mac açık':h==='uzak'?"Mac'ten haber yok":'Mac açık, işlem yapamıyor'}</span><p class="l" style="margin-top:3px">${MACNE[h]||(ok?'Telefondan cihaz gönderme, tür değiştirme, randevu girme ve iş kapatma çalışır.':"Hazır olup olmadığını bildirmiyor. Mac'te TEKNOSER uygulamasını kapatıp yeniden aç.")}</p>${islemYolda()||D().ornek||!env().length?'':'<button class="btn" style="margin-top:10px" data-basla="dene">Bağlantıyı dene</button><p class="l" style="margin-top:6px">Mac formu ve stok listeni açıp kapatır. Hiçbir şey seçilmez ve gönderilmez.</p>'}</div>
<h2>Mac kapalıyken çalışanlar</h2><div class="c"><ul class="ml"><li>Stok transfer et ve stok türü değiştir. "Bu telefonda hazırla" düğmesi TeknoDesk'i açar ve formu doldurur.</li><li>Barkodlar, harita, adresler ve son gelen bilgiler.</li>${WEB?'<li>İşler ve stok. Aşağıdaki bağlantıyı bir kez kurarsan, telefonda TeknoDesk açıkken panel de yenilenir.</li>':''}</ul></div>
<h2>Mac kapalıyken duranlar</h2><div class="c"><ul class="ml"><li>Randevu girme ve iş kapatma</li><li>iPhone bildirimleri ve ana ekran widget'ı</li><li>İstatistiklerdeki dört oran</li>${WEB?'':'<li>Buradaki bilgilerin yenilenmesi. Telefondan yenileme yalnız web panelinde var.</li>'}</ul></div>
<h2>Form boş açılıyorsa</h2><div class="c"><ul class="ml"><li><b>Android, Firefox:</b> TEKNOSER betikleri kuruluysa hazır gelir. Açılmadıysa Violentmonkey'de Günlük İşlemler'i güncelle.</li><li><b>iPhone, Safari:</b> Userscripts uygulamasına Köprü betiğini bir kez ekle.</li></ul><a class="btn" style="margin-top:10px" href="${KOPRU}" target="_blank" rel="noopener">${I('dis')}Köprü betiğini aç</a></div>${WEB?.telBagla?.(LISTE,ffde)||''}`;
},
eksik(){
  const e=D().eksik||[];
  return bas('Eksik malzeme')+(e.length?`<p class="l">Açık işlerine göre yanında olması gerekip stokunda görünmeyenler.</p>${e.map(x=>`<div class="job"><span class="f1"><span class="w">${esc(x.a)}</span>${x.y?`<span class="l el">Yerine ${esc(x.y)} var</span>`:''}</span><span class="sg or" style="font-size:20px">${+x.n}</span></div>`).join('')}`:'<div class="c w">Eksik yok</div>')+`<button class="btn" data-g="stok">${I('bag')}Stoktaki cihazlara bak</button>`;
},
ist(){
  const o=oran(),H=D().hafta||[],n=H.map(h=>+h.n||0),t=n.reduce((a,x)=>a+x,0),en=Math.max(1,...n),g=o?.g||[],bg=new Date().toLocaleDateString('sv-SE'),od=g.filter(x=>x.g<bg).at(-1),dg=D().dag,gk=x=>new Date(x+'T12:00').toLocaleDateString('tr-TR',{weekday:'short'}),i=n.indexOf(Math.max(...n));
  const fark=k=>{if(!od||od[k]==null||!(k in o.v))return'';const f=Math.round((o.v[k]-od[k])*10)/10;return `<small>${gun(od.g+'T12:00')==='Dün'?'dün':gun(od.g+'T12:00')} ${yuzde(od[k])}${f?`, ${f>0?'+':'−'}${Math.abs(f).toLocaleString('tr-TR')} puan`:', değişmedi'}</small>`};
  // Aynı bankanın farklı yazılışları (GAR, GARANTI) tek satırda, listelerdeki adıyla
  const bM=new Map;for(const x of dg?.banka||[]){const a=BANKS[bankaKod({mus:x.a})]||x.a;bM.set(a,(bM.get(a)||0)+x.n)}const bankaL=[...bM].map(([a,n])=>({a,n})).sort((x,y)=>y.n-x.n);
  const cz=(L,b)=>L?.length?`<h2>${b}</h2><div class="c yc">${L.slice(0,8).map(x=>`<span>${esc(x.a)}</span><i style="width:${Math.max(2,x.n/L[0].n*100)}%"></i><b>${+x.n}</b>`).join('')}</div>`:'';
  return bas('İstatistikler')+`<h2>Oranların</h2>${o?`<div class="c or4">${ORAN.map(([k,,u])=>`<div><span class="row"><span>${u}</span><b>${k in o.v?yuzde(o.v[k]):'-'}</b></span>${metre(o.v[k])}${fark(k)}</div>`).join('')}</div><p class="l">TeknoDesk ana sayfasındaki grafiklerden${o.t&&!D().ornek?`, ${once(o.t)} okundu`:''}.</p>`:'<div class="c l">Mac, TeknoDesk ana sayfasındaki dört grafiği iki saatte bir okur. İlk okumadan sonra burada görünür.</div>'}
<h2>Kapattığın işler, son 7 gün</h2><div class="c"><div class="kg" role="img" aria-label="${H.map(h=>esc(gun(h.g+'T12:00')+' '+h.n)).join(', ')}">${H.map((h,k)=>`<div class="${k===H.length-1?'bg':''}"><b>${n[k]}</b><i style="height:${Math.round(n[k]/en*76)}px"></i>${k===H.length-1?'Bugün':gk(h.g)}</div>`).join('')}</div></div>${t?`<p class="l">Toplam ${t} iş, günde ortalama ${(t/H.length).toLocaleString('tr-TR',{maximumFractionDigits:1})}. En çok ${n[i]} iş, ${i===H.length-1?'bugün':new Date(H[i].g+'T12:00').toLocaleDateString('tr-TR',{weekday:'long'})}.</p>`:''}
${cz(dg?.tur,'Türe göre, son 7 gün')}${dg?.bos?`<p class="l">${dg.bos} işin türü Mac'in kaydında yok, burada sayılmadı.</p>`:''}${cz(bankaL,'Bankaya göre, son 7 gün')}<button class="btn" data-g="kapanan">Bugün kapananlar</button>`;
},
kapanan(){
  const K=D().kapanan||[],n=say('kapama');
  return bas('Bugün kapananlar',n+' iş')+`${K.map(kapSatir).join('')||'<div class="c">Bugün kapanan iş görünmüyor.</div>'}${n>K.length&&K.length?`<p class="l">Site bugün ${n} iş sayıyor. ${n-K.length} tanesinin adı Mac'in kaydında yok.</p>`:''}<button class="btn" data-g="ist">${I('graf')}İstatistikler</button>`;
},
uyarilar(){
  const u=uyarilar();
  return bas('Uyarılar')+(u.map(x=>`<h2 class="${x.c}">${x.t[0].toLocaleUpperCase('tr')+x.t.slice(1)}, ${x.n}</h2>${x.k==='malzeme'?x.l.map(e=>`<button class="job" data-g="eksik"><span class="f1 w">${esc(e.a)}</span><span class="sg">${+e.n}</span></button>`).join(''):x.l.length?x.l.map(j=>satir(j)).join(''):x.k==='depo'?`<button class="job" data-g="depo"><span class="f1 w">Listeyi aç</span>${I('go')}</button>`:'<div class="c l">Hangi işler olduğunu TeknoDesk\'te günlük kapatılanlardan görebilirsin.</div>'}`).join('')||'<div class="c">Uyarı yok.</div>');
}};
const NAV=[['panel','home','Panel'],['isler','list','İşler'],['sim','bar','SIM'],['harita','map','Harita'],['stok','bag','Stok']];

/* ---- gezinme ---- */
let sonEkran='';
function ciz(){
  if(ck?.on){ck.ciz=true;return}
  const[ad,a]=G[G.length-1],g=$('#gor'),kim=ad+'|'+(a??''),y=kim===sonEkran?[...g.querySelectorAll('.cp')].map(e=>e.scrollLeft):[];
  if(ad==='harita'&&$('#hr')){haritaKur(false);return cubuk()}
  if(ozVar()){if(ad!=='ozet'&&ad!=='asistan')tsGun.sus();else{tsGun.bagla(document,(no,k)=>git(k==='git'&&navVar()&&yer(isler().find(j=>j.no===no))?'nav':'is',no));if(kim===sonEkran&&g.querySelector('.gz')?.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return cubuk()}}
  if(ad==='nav'&&$('#nc')&&naviE?.NV.no===a)return cubuk();naviE?.kapat();
  // Arama kutusuna yazılırken kutu yerinde kalır, yalnız sonuçlar değişir.
  if(kim===sonEkran&&V.ozet&&LST[ad]&&$('#lst')&&document.activeElement?.id==='ara'){lstCiz();return cubuk()}
  if(kim===sonEkran&&ad==='uret'&&$('#bck'))return cubuk();
  if(kim===sonEkran&&document.activeElement?.id==='yadr'&&yzA.no)return cubuk();
  if(kim===sonEkran)kapHatirla(ad);
  const odak=kim===sonEkran&&document.activeElement?.closest('.kap')?.dataset.kap;
  g.className=(ad==='harita'||ad==='nav'&&navVar()&&bulK(a)&&yer(bulK(a)))&&V.ozet?'tam':'';g.innerHTML=(V.ozet?E[ad]:E.panel)(a);sonEkran=kim;
  if(odak)[...g.querySelectorAll('.kap')].find(e=>e.dataset.kap===odak)?.querySelector('summary').focus({preventScroll:true});
  g.querySelectorAll('.cp').forEach((e,i)=>{if(y[i])e.scrollLeft=y[i]});
  if(ad==='nav'&&$('#nc'))navi().ac(a);
  if(ad==='harita'&&V.ozet){haritaKur(true,a);G[G.length-1][1]=undefined}
  if(!$('#bl').hidden)blCiz();if(!$('#mn').hidden)mnCiz();cubuk();
}
function lstCiz(){const ad=G[G.length-1][0],y=[...$('#lst').querySelectorAll('.cp')].map(e=>e.scrollLeft);$('#lst').innerHTML=LST[ad]();$('#lst').querySelectorAll('.cp').forEach((e,i)=>{e.scrollLeft=y[i]||0})}
function cubuk(){
  const sekmeler=A.g==='cam'?NAV.filter(([k])=>k!=='sim'):NAV;
  // Haritadan açılan listenin alt ekranları da İşler sekmesinde kalır.
  const kok=G.some(([ad,no])=>ad==='isler'&&no)?'isler':G[1]?.[0],son=G[G.length-1][0];
  const c=$('#nav div'),ad=sekmeler.some(n=>n[0]===son)?son:sekmeler.some(n=>n[0]===kok)?kok:'panel',s=sekmeler.findIndex(n=>n[0]===ad),y=say('yeni');
  if(c.childElementCount!==sekmeler.length+1)c.innerHTML=`<span class="nv" style="width:${100/sekmeler.length}%"></span>`+sekmeler.map(([k,i,t])=>`<button data-g="${k}">${I(i)}${t}</button>`).join('');
  c.style.setProperty('--s',s);c.querySelectorAll('button').forEach((b,i)=>{i===s?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  $('#hdn').hidden=haritaAlt()<0;
  const b=c.querySelector('[data-g="isler"]'),e=b.querySelector('i');if(!y)e?.remove();else if(e)e.textContent=y;else b.insertAdjacentHTML('beforeend',`<i>${y}</i>`);
}
function git(ad,a,bastan){
  ynKapat();blKapat();mnKapat();ypKapat();const son=G[G.length-1];if(son[0]===ad&&son[1]===a&&['ayar','ara','is'].includes(ad))return;son[2]=scrollY;if(son[0]==='harita')golge=[...$('#gor').childNodes].map(n=>n.cloneNode(true));
  kapHatirla(son[0]);
  // Harita ve navigasyon bulunulan sayfanın üstüne açılır, × oraya döner. Eski hedef geçmişte kalmaz.
  if(ad==='harita'||ad==='nav')G=[...G.filter(e=>e[0]!==ad),[ad,a]];
  else if(ad==='isler'&&a)G=[...G.filter(e=>e[0]!=='isler'||!e[1]),[ad,a]];
  else if(bastan||(a===undefined&&NAV.some(n=>n[0]===ad))){G=ad==='panel'?[['panel']]:[['panel'],[ad,a]];if(ad!=='stok')secMod=''}
  else G.push([ad,a]);
  secim.gizli='';if(ad==='sim'&&a)secim.sim={k:a,i:0};
  yeniEkran(0,false,G.length>2||!NAV.some(n=>n[0]===ad)?1:0);if(ad==='ara')$('#ara')?.focus();
  if((ad==='giden'||ad==='gelen')&&!(Date.now()-(gdSon(ad)?.t||0)<6e5))gdSor(ad);
}
// × yanlışlıkla basılmış olabilir: birkaç saniye "Geri dön" çıkar, aynı yer geri gelir (kullanıcı isteği, 2026-12-27).
// Harita yumuşakça çekilir, altından önceki sayfa çıkar; soldan çekerek dönmedeki arka sayfa kullanılır.
const azHar=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function cik(yazi){const es=G.map(e=>[...e]),no=H.no;kapa(()=>bildir(yazi,()=>{G=es;H.no=no;yeniEkran(G[G.length-1][2])}))}
function geri(sessiz){if(G.length>1)G.pop();if(G[G.length-1][0]!=='stok')secMod='';yeniEkran(G[G.length-1][2],sessiz,-1)}
function yeniEkran(y=0,sessiz,yon=0){$('.tst.d')?.classList.remove('a');const g=$('#gor');g.style.setProperty('--yon',yon*26+'px');g.toggleAttribute('data-sz',!!sessiz);g.innerHTML='';g.style.animation='none';if(!sessiz){void g.offsetWidth;g.style.animation=''}ciz();scrollTo(0,y);gezYaz();if(stokAcik())stokIste();try{history.replaceState(null,'',G.length>1?'#'+G[G.length-1][0]:'#panel')}catch{}if(WEB?.burada&&G[G.length-1][0]!=='nav')WEB.burada()}
// Haritadan Yandex'e geçip dönünce telefon sayfayı yeniden açabilir; yarım saat boyunca kaldığı yer hatırlanır.
const gezYaz=()=>{const son=G[G.length-1];kay.yaz('ts-gez',{t:Date.now(),G:[...G.slice(0,-1),[son[0],son[1],Math.round(scrollY)]],H:H.var?[H.k,H.x,H.y,H.no,H.r]:null,acik:secim.acik||''})};
let bekleyenY=0;
function gezOku(hash){
  const g=kay.al('ts-gez',null);if(!g||!(Date.now()-g.t<18e5)||!Array.isArray(g.G)||!g.G.length||g.G.length>30||!g.G.every(x=>Array.isArray(x)&&Object.hasOwn(E,x[0])))return false;
  const son=g.G[g.G.length-1];if(hash&&hash!==son[0])return false;
  G=g.G.map(([a,b,y])=>[a,b??undefined,+y||0]);secim.acik=String(g.acik||'');bekleyenY=son[2]||0;
  if(Array.isArray(g.H)&&g.H.slice(0,3).every(Number.isFinite)&&g.H[0]>0)Object.assign(H,{k:g.H[0],x:g.H[1],y:g.H[2],no:g.H[3]||null,r:+g.H[4]||0,var:true});return true;
}
G=[['panel']];
let tz;const bildir=(t,f)=>{const e=$('.tst');e.textContent=t;e.classList.toggle('d',!!f);if(f){e.insertAdjacentHTML('beforeend','<button>Geri dön</button>');e.lastChild.onclick=()=>{e.classList.remove('a');f()}}e.classList.add('a');clearTimeout(tz);tz=setTimeout(()=>e.classList.remove('a'),f?8000:2600)};
document.addEventListener('click',async e=>{
  if(e.target.id==='bl')return blKapat(true);if(e.target.id==='mn')return kapa(null,'kapat');if(e.target.id==='yp')return ypKapat();
  const nb=e.target.closest('a[href^="#nav-"]');if(nb){e.preventDefault();return git('nav',nb.getAttribute('href').slice(5))}
  const b=e.target.closest('button,a[data-tel]');if(!b||b.disabled)return;const d=b.dataset;
  if('listeYenile'in d)return listeYenile();
  if('zil'in d)return blAc();
  if('blk'in d)return blKapat(true);
  if(d.ay)return ayarBas(d.ay);
  if('hkuzey'in d)return haritaKuzey();
  if(d.kal)return kalBas(d.kal);
  if(d.hyak)return haritaSec(d.hyak,true);
  if(d.g==='harita'&&b.closest('#nav')){if(haritaGeri())return;haritaSifir()}
  if('yakin'in d)H.yakin=+d.yakin||0;
  if(d.nav)return navi().tik(d.nav);
  // Şüpheli düğmesinin süzgeci yalnız o açılış içindir: Stok'a sonradan basınca liste yine tam açılır.
  if('supheli'in d){Object.assign(secStok,{t:'cihaz',d:'1',b:'',y:'',q:'',ev:1});secStok.ac.clear();return git('stok')}
  if(d.g==='stok'&&secStok.ev){Object.assign(secStok,{t:'',d:'',ev:0});secStok.ac.clear()}
  if(d.isKart)return haritadanIs(d.isKart);
  if(d.g==='ayar'&&b.closest('#bl'))ayAcik.add('u');
  if(d.g)return git(d.g,d.a);
  if('menu'in d)return mnAc();
  if(d.mb){mnI=+d.mb;return mnCiz()}
  if('samsung'in d){if(b.closest('#mn'))git('harita');return samsungBul()}
  if('samsungkapat'in d){H.sira++;H.tel=null;$('#hk').innerHTML='';return haritaCiz()}
  if(d.m==='irs')return location.assign(FORM+'StockReportEIrsaliye.aspx?opentype=new');
  if(d.m)return d.m==='ayar'?git('ayar'):git(d.m,undefined,true);
  if('mx' in d)return kapa(null,'kapat');
  if('hdon'in d)return haritayaDon();
  if('geri'in d)return kapa();
  // Haritada × önce açık aramayı ve iş kartını kapatır, harita yerinde kalır. Açık bir şey yoksa haritadan çıkar.
  if('hkapat'in d)return haritaKapat()||cik('Harita kapandı');
  if('konum'in d)return konumum();
  if('evkonum'in d){bildir('Konumun soruluyor');return konumAl(()=>{evCiz();if(d.evkonum)bildir('Konumun güncellendi')},()=>bildir('Konum alınamadı. Telefonun Ayarlar bölümünden Konum Servisleri iznine bak.'))}







  if('stokoku'in d)return stokOkut(b);
  if('bcoku'in d)return barkodOkut(b);
  if('bcsil'in d){const e=$('#bck');e.value='';barkodYaz('');return e.focus()}
  if(d.bk)return barkodAc([d.bk]);
  if(d.sira)return barkodAc(d.sira.split('|'));
  if('yntamam'in d)return ynKapat(1);if('ypk'in d)return ypKapat();
  if(d.ypi){yp.i=Math.max(0,Math.min(yp.L.length-1,yp.i+ +d.ypi));return ypCiz()}
  if(d.akn){const k=b.parentNode,p=k.lastChild,h=p.offsetHeight,a=k.classList.toggle('a');secim.akn=a?d.akn:'';b.setAttribute('aria-expanded',a);if(!azHar())p.animate([{height:h+'px',overflow:'hidden'},{height:p.offsetHeight+'px',overflow:'hidden'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});return}
  if(d.adk){const k=b.closest('.kt0').querySelector('.adx'),a=k.classList.toggle('a');secim.adr=a?d.adk:'';k.inert=!a;return b.setAttribute('aria-expanded',a)}
  if(d.ac){secim.acik=secim.acik===d.ac?'':d.ac;lstCiz();$('.kr.ac .gv')?.classList.add('acil');const k=$(`[data-ac="${CSS.escape(d.ac)}"]`);if(k&&k.getBoundingClientRect().top<0)k.scrollIntoView({block:'start'});return}
  if(d.moz)return mozAc(b);
  if('yan'in d)return yanAc(d.yan);if('yank'in d)return $('#yan')?.remove();if('ysk'in d)return adresSakla();if(d.adr)return adresSec(BA?.L[+d.adr],1);
  if('evs'in d)return evSure(d.evs);if(d.isil)return isaretSil(d.isil);if(d.iskay){isaretKaydet(d.iskay);return haritaSec(d.iskay)}if('isvaz'in d)return haritaSec(null);if('kyt'in d)return kayitAc();if(d.har)return harSec(d.har);if('hart'in d){const i=$('#harq');i.value='';harAra('');return i.focus()}if('stoko'in d)return stokIste(1);
  if('temiz'in d){const i=$('#ara');i.value='';araYaz('');i.focus();return}
  if('ik'in d){secIs.k=d.ik;return lstCiz()}if(d.iu){secIs.u=secIs.u===d.iu?'':d.iu;return lstCiz()}
  if('st'in d){Object.assign(secStok,{t:d.st,b:'',d:'',y:''});secStok.ac.clear();return lstCiz()}
  if('sd'in d){secStok.d=d.sd;secStok.y='';secStok.ac.clear();return lstCiz()}
  if(d.sy){secStok.y=secStok.y===d.sy?'':d.sy;secStok.d='';secStok.ac.clear();return lstCiz()}
  if('sbk'in d){secStok.b=d.sbk;secStok.ac.clear();return lstCiz()}
  if(d.sg){secStok.g=d.sg;secStok.ac.clear();return lstCiz()}
  if('gr'in d){secStok.ac.has(d.gr)?secStok.ac.delete(d.gr):secStok.ac.add(d.gr);return lstCiz()}
  if('mod'in d){secMod=d.mod;secStok.ac.clear();sonEkran='';const y=scrollY;ciz();return scrollTo(0,y)}
  if(d.sec0){sepet.has(d.sec0)?sepet.delete(d.sec0):sepet.add(d.sec0);sepetYaz();b.setAttribute('aria-checked',sepet.has(d.sec0));$('#secn').textContent=sepetL().length;return}
  if(d.cikar){sepet.delete(d.cikar);sepetYaz();return ciz()}
  if(d.sg0){haric.delete(d.sg0)||haric.add(d.sg0);return ciz()}
  if('sghep'in d){const L=sepetL(),h=L.some(c=>haric.has(c.s));haric.clear();if(!h)L.forEach(c=>haric.add(c.s));return ciz()}
  if(d.rnn){RD.neden=RD.neden===d.rnn?'':d.rnn;return ciz()}
  if('rnd0'in d){RD.dig=true;return ciz()}
  if(d.kpd)return kpGec(d.kpno,d.kpd);
  if(d.kpn){KPT.neden=KPT.neden===d.kpn?'':d.kpn;return ciz()}
  if('kpdig'in d){KPT.dig=true;return ciz()}
  if(d.kph){KPT.hr=d.kph;return ciz()}
  if('kparz'in d){KPT.arz=true;return ciz()}
  if(d.kpa){KPT.ariza=d.kpa;KPT.arz=false;return ciz()}
  if(d.kpoku)return kpBasla(d.kpoku,true);
  if(d.kpbas)return kpBasla(d.kpbas);
  if(d.rng){RD.gun=d.rng;return ciz()}
  if(d.rnh){RD.saat=d.rnh;return ciz()}
  if(d.rnoku)return rdBasla(d.rnoku,true);
  if(d.rnbas)return rdBasla(d.rnbas);
  if(d.basla)return islemBasla(d.basla,d.tur);
  if(d.isl)return islemCevap(d.isl);
  if(d.yaz)return adrAc(d.yaz,'yzn'in d);
  if('yzsil'in d){yzYaz('',1);$('#yadr').focus();return}
  if(d.yzs)return yzYaz(d.yzs,1);
  if('yzkap'in d){yzA.no='';return yerCiz()}
  if(d.yzara)return adrAra(d.yzara);
  if(d.yer){yerAra(d.yer,d.yers);return}
  if('yerk'in d){kay.yaz('ts-yer-kapat',IS.istek?.id||'');return yerCiz()}
  if('tuml'in d){tumL=!tumL;return ciz()}
  // Bağlantı dokunulduğu anda yenilenir: köprü aynı isteği ikinci kez almaz, eski isteği de geri çevirir.
  if('tel'in d){const L=telL(d.tel);if(L.length)b.href=telUrl(d.tel,L);return}
  if(d.hedef)return hedefSec(d.hedef);
  if('hedefac'in d){hedefQ='';return git('hedef','')}
  if('bosalt'in d){sepet.clear();yeniTur='';hedef=GUNES;sepetYaz();return ciz()}
  if('ekle'in d){secMod='sec';git('stok','sec');return}
  if('okut'in d)return okutSepet();
  if('srok'in d)return okutSeri();
  if('srsil'in d){srQ='';const i=$('#srk');i.value='';b.hidden=true;i.focus();return sorguCiz()}
  if('srsor'in d)return srSor(d.srsor);
  if(d.gdsor)return gdSor(d.gdsor,true);
  if(d.cekac){navigator.clipboard?.writeText(d.cekac).catch(()=>{});return location.assign(FORM+'StockDeponaCek.aspx?opentype=new')}
  if('psara'in d){$('#psk').blur();return psAra(psQ)}
  if('psbanka'in d)return psBankaAc();
  if(d.psb)return psSec(d.psb);
  if(d.psgec){const x=psGecL()[+d.psgec];return x&&psYine(x)}
  if('pshep'in d){yp.hep=1;ypCiz();$('.yk').scrollTop=0;return}
  if('psliste'in d){if(psListe(true))ypCiz();return}
  if(d.psact)return psIslem(d.psact,+d.psrow);
  if('pssor'in d){if(d.psbank)psB=d.psbank;return psAra(d.pssor)}
  if('pssil'in d){psQ='';const i=$('#psk');i.value='';b.hidden=true;i.focus();return}
  if('psok'in d)return tsKameraAc('barkod',{ad:'POS seri numarasını okut',sure:700}).then(no=>{if(no)psAra(no)});
  if('depoekle'in d){depo().forEach(c=>sepet.add(c.s));sepetYaz();return d.git?git(d.git):ciz()}
  if(d.yt){yeniTur=yeniTur===d.yt?'':d.yt;return ciz()}
  if(d.hazir){const v={...hazir};v[d.hazir]?delete v[d.hazir]:v[d.hazir]=Date.now();const V0=new Set(depo().map(c=>c.s));hazir=Object.fromEntries(Object.entries(v).filter(x=>V0.has(x[0])));kay.yaz('ts-depo-hazir',hazir);return ciz()}
  if('simsec'in d)return ypAc({sim:1},'Banka seç');
  if(d.sec==='sim'){secim.sim={k:d.a,i:0};G[G.length-1][1]=d.a;ypKapat();ciz();if(!e.detail)$('[data-simsec]')?.focus({preventScroll:true});return}
  if(d.simi){secim.sim.i+=+d.simi;G[G.length-1][1]=secim.sim.k;return ciz()}
  if(d.simkul){kay.yaz('ts-sim-gizli',{...gizli(),[d.simkul]:Date.now()});secim.gizli=d.simkul;G[G.length-1][1]=secim.sim.k;ciz();return scrollTo(0,0)}
  if(d.simal){const g=gizli();delete g[d.simal];kay.yaz('ts-sim-gizli',g);const x=(V.stok?.sim||[]).find(x=>x.s?.includes(d.simal));secim.gizli='';if(x){G[G.length-1][1]=x.k;secim.sim={k:x.k,i:Math.max(0,simler().find(y=>y.k===x.k)?.s.indexOf(d.simal))}}ciz();return bildir('SIM geri geldi')}
  if('simgeri'in d){kay.yaz('ts-sim-gizli',{});secim.gizli='';ciz();return bildir('Gizlenen SIM\'ler geri geldi')}
  if(d.hz!==undefined)return +d.hz?yakinlas(+d.hz):haritaSigdir();
  if(d.ipg){const k=[...b.closest('.ipi').children].find(x=>x.dataset.ipk===d.ipg);if(!k)return;k.scrollIntoView({block:'start',behavior:azHar()?'auto':'smooth'});k.animate([{outline:'3px solid '+getComputedStyle(k).getPropertyValue('--m'),outlineOffset:'2px'},{outline:'3px solid transparent',outlineOffset:'2px'}],{duration:1600,easing:'ease-in'});return}
  if(d.kopya){try{await navigator.clipboard.writeText(d.kopya);if(b.closest('.ipa')){b.classList.add('ok');setTimeout(()=>b.classList.remove('ok'),900)}bildir(d.kopya.includes('\n')?d.kopya.split('\n').length+' seri numarası kopyalandı':'Kopyalandı')}catch{bildir('Kopyalanamadı, numarayı basılı tutup seç')}}
});
// Ayarlar'da açık bırakılan bölümler; yalnız bellekte.
const ayAcik=new Set(),aySay=(n,t)=>`${n}/${t} açık`;
document.addEventListener('toggle',e=>{const b=e.target.dataset?.ayb;if(b)ayAcik[e.target.open?'add':'delete'](b)},true);
function ayarBas(k){
  if(k==='sifirla'){ayarla(ayarSuz(null));ciz();scrollTo(0,0);return bildir('Ayarlar ilk haline döndü')}
  const[a,b]=k.split(':');
  const don=a=>{const e=$(`[data-ay="${k}"]`),B=e.closest('.ayb');e.setAttribute('aria-checked',!!a);B.querySelector('small').textContent=aySay(B.querySelectorAll('[aria-checked=true]').length,B.querySelectorAll('.an').length)};
  if(a==='n')return don(navi().ayar(b));
  if(a==='b')ayarla({b:{...A.b,[b]:ac(b)?0:1}});else if(a==='u')ayarla({u:{...A.u,[b]:uyAc(b)?0:1}});else ayarla({[a]:a==='esik'?+b:b});
  // Aç/kapa düğmesi yerinde döner; görünüm ve renkte ekran yeniden çizilir.
  if(a==='b'||a==='u')return don(a==='b'?ac(b):uyAc(b));
  ciz();$(`[data-ay="${k}"]`)?.focus({preventScroll:true});
}
addEventListener('keydown',e=>{if(e.key!=='Escape'||ynKapat(1)||blKapat(true)||mnKapat(true)||ypKapat())return;if(G.length>1)geri()});
function araYaz(q,kod=''){const ad=G[G.length-1][0];if(ad==='isler')secIs.q=q;else if(ad==='hedef')hedefQ=q;else if(ad==='ip')ipQ=q;else if(ad==='stok'){secStok.q=q;secStok.kod=kod;secStok.ac.clear()}else araQ=q;$('[data-temiz]').hidden=!q;lstCiz()}
document.addEventListener('change',e=>{const v=e.target.value;if(e.target.id==='rdg'&&/^\d{4}-\d\d-\d\d$/.test(v)){RD.gun=v;ciz()}else if(e.target.id==='rds'&&/^\d\d:\d\d/.test(v)){RD.saat=v.slice(0,5);ciz()}else if(e.target.id==='srsim'){srSim=e.target.checked;srTik=srYaz(srQ.trim())||srSon?.no||'';sorguCiz()}});
document.addEventListener('input',e=>{if(e.target.id==='bck')barkodYaz(e.target.value);else if(e.target.id==='ara')araYaz(e.target.value);else if(e.target.id==='harq')harAra(e.target.value);else if(e.target.id==='srk'){srQ=e.target.value;$('[data-srsil]').hidden=!srQ;sorguCiz()}else if(e.target.id==='psbq'){psbQ=e.target.value;$('#psbl').innerHTML=psBankaL()}else if(e.target.id==='yadr')yzYaz(e.target.value);else if(e.target.id==='psk'){psQ=e.target.value;$('[data-pssil]').hidden=!psQ}else if(e.target.dataset?.isad)isaretYaz(e.target.dataset.isad,{ad:e.target.value.trim().slice(0,40)})});
document.addEventListener('focusin',e=>{if(e.target.id==='harq'&&e.target.value)harAra(e.target.value)});
document.addEventListener('keydown',e=>{if(e.target.id==='bck'&&e.key==='Enter')e.target.blur();else if(e.target.id==='harq'&&e.key==='Enter')$('#har .cr')?.click();else if(e.target.dataset?.isad&&e.key==='Enter')e.target.blur()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ara')e.target.blur();if(e.key==='Enter'&&e.target.id==='yadr'){e.preventDefault();adrAra(yzA.no)}if(e.key==='Enter'&&/^(srk|psk)$/.test(e.target.id)){e.preventDefault();e.target.blur();e.target.id==='srk'?srAra(srQ):psAra(psQ)}});
// Menü sola kaydırınca, barkod penceresi başlığından aşağı çekince kapanır.
/* ---- soldan sağa çekme: içerideki sayfada geri döner, ana sayfada menüyü açar ----
   Harita parmakla kaydığı için orada yalnız sol kenardan (28 piksel) başlar. */
let ck=null,golge=null,haritaBirak=()=>{};
// Yana kayan şeritte çekme şeridindir.
const ckSerit=e=>{for(let x=e;x&&x.id!=='gor';x=x.parentElement)if(x.scrollWidth>x.clientWidth+1&&/auto|scroll/.test(getComputedStyle(x).overflowX))return true;return false};
function ckArka(){
  const[ad,a,y=0]=G[G.length-2],d=document.createElement('div');d.id='arka';d.inert=true;d.setAttribute('aria-hidden','true');d.innerHTML='<main><div class="gv"></div></main><i></i>';
  const m=d.firstChild,g=m.firstChild;
  if(ad==='harita'&&V.ozet){g.className='tam';if(golge)g.append(...golge.map(n=>n.cloneNode(true)))}else g.innerHTML=(V.ozet?E[ad]:E.panel)(a);
  document.body.append(d);m.style.top=-Math.max(0,Math.min(y,m.offsetHeight-innerHeight))+'px';return d;
}
function ckBasla(){
  ck.on=true;ck.z=setTimeout(()=>ckBitir(false),6000);
  if(ck.tur==='geri'){if(ck.h){[H.x,H.y]=ck.h;haritaBirak();haritaCiz()}ck.e=$('#app');ck.w=innerWidth;ck.arka=ckArka();ck.e.classList.add('ck');return}
  ck.e=$('.mk');ck.e.style.animation='none';if(ck.tur==='menu'){mnI=0;mnBoy();mnCiz();$('#mn').hidden=false;$('#nav').classList.add('ust')}ck.w=ck.e.offsetWidth;
}
// p: 0 başlangıç, 1 önceki sayfa ya da menü tam açık
function ckCiz(p,ms=0){
  const t=ms?`${ms}ms cubic-bezier(${ck.dug?'.32,.72,0,1':'.2,.7,.2,1'})`:'0s',yaz=(e,k,v)=>{e.style.transition=`${k==='backgroundColor'?'background-color':k} ${t}`;e.style[k]=v};
  if(ck.arka){yaz(ck.e,'transform',`translateX(${p*ck.w}px)`);yaz(ck.arka.firstChild,'transform',`translateX(${(p-1)*ck.w*.25}px)`);yaz(ck.arka.lastChild,'opacity',(1-p)*.45)}
  else{yaz(ck.e,'transform',`translateX(${(p-1)*ck.w}px)`);yaz($('#mn'),'backgroundColor',`rgba(11,13,16,${.65*p})`)}
}
function ckBitir(tamam){
  const c=ck,az=azHar(),ms=az?0:c?.dug?400:190;if(!c?.on||c.bit)return;
  c.bit=true;clearTimeout(c.z);const f=az&&c.dug&&(c.arka?c.e:$('#mn')).animate([{},{opacity:0}],{duration:260,easing:'ease-in',fill:'forwards'});
  if(!f)ckCiz(+(tamam!==(c.tur==='kapat')),ms);
  setTimeout(()=>{
    ck=null;if(f)f.cancel();if(c.dug)ortu();for(const e of[c.e,$('#mn')])e.style.transform=e.style.transition=e.style.backgroundColor='';
    if(c.arka){c.arka.remove();c.e.classList.remove('ck');if(tamam){geri(true);return c.son?.()}}
    else if(tamam!==(c.tur==='kapat')){ortu();$('.mk').focus({preventScroll:true})}else{$('#mn').hidden=true;c.e.style.animation='';ortu();if(c.dug)$('[data-menu]')?.focus({preventScroll:true})}
    if(c.ciz)ciz();
  },f?260:ms&&ms+15);
}
// × de parmakla geri çekmek gibi kapatır: sayfa sağa, menü sola kayar, altından önceki yer çıkar. Bir anda silinmez (kullanıcı isteği, 2026-12-27).
function kapa(son,tur='geri'){
  if(ck)return;if(tur==='geri'&&G.length<2){geri();return son?.()}
  document.activeElement?.blur?.();if(tur==='geri')naviE?.kapat();
  ck={tur,son,dug:true};ckBasla();$('#app').inert=$('#nav').inert=true;
  if(!azHar()){ckCiz(+(tur==='kapat'));void ck.e.offsetWidth}
  ckBitir(true);
}
{let x=0,y=0;
document.addEventListener('touchstart',e=>{
  const t=e.touches[0];x=t.clientX;y=t.clientY;if(ck?.bit)return;if(ck?.on)return ckBitir(false);ck=null;
  if(e.touches.length>1||e.target.closest?.('ts-kamera')||G[G.length-1][0]==='nav'&&$('#nc')||$('#app').hidden||!$('#yp').hidden||!$('#bl').hidden)return;
  const mn=!$('#mn').hidden,hr=e.target.closest?.('#hr');if(!mn&&(hr&&x>28||e.target===document.activeElement&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName)||ckSerit(e.target)))return;
  ck={x,y,a:0,v:0,n:e.timeStamp,t:e.timeStamp,tur:mn?'kapat':G.length>1?'geri':'menu',h:hr&&[H.x,H.y]};
},{passive:true});
document.addEventListener('touchmove',e=>{
  if(!ck||ck.bit)return;const t=e.touches[0],a=(t.clientX-ck.x)*(ck.tur==='kapat'?-1:1),b=Math.abs(t.clientY-ck.y);
  if(!ck.on){if(a<-8||b>8&&b>a*.8){ck=null;return}if(a<10)return;ckBasla()}
  if(e.cancelable)e.preventDefault();
  ck.v=(a-ck.a)/Math.max(1,e.timeStamp-ck.n);ck.a=a;ck.n=e.timeStamp;const p=Math.max(0,Math.min(1,(a-10)/ck.w));ckCiz(ck.tur==='kapat'?1-p:p);
},{passive:false});
document.addEventListener('touchcancel',()=>{if(ck?.on)ckBitir(false);else if(!ck?.bit)ck=null},{passive:true});
document.addEventListener('touchend',e=>{
  if(ck){if(ck.on)ckBitir(ck.a>ck.w*.35||ck.a>30&&(ck.v>.35&&e.timeStamp-ck.n<90||ck.a/(e.timeStamp-ck.t)>.4));else ck=null;return}
  const t=e.changedTouches[0],a=t.clientX-x,b=t.clientY-y;
  if(!$('#yp').hidden&&(b>90&&Math.abs(a)<70&&$('.yk').scrollTop<=0||a>80&&Math.abs(b)<50))ypKapat();else if(!$('#bl').hidden&&a>80&&Math.abs(b)<50)blKapat();
},{passive:true})}
addEventListener('pagehide',gezYaz);

/* ---- büyük harita: zemin ölçeklenir, iğne ve yazılar aynı boyda kalır ---- */
// Haritanın noktası (p) ekranda: (H.x, H.y) + k · döndürülmüş p. r: saat yönünde radyan, 0 kuzey yukarı.
const PUS='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500 15.800 12H8.200z" fill="#f56151" stroke="none"/><path d="M12 21.500 8.200 12h7.600z" fill="#c4d2cd" stroke="none"/></svg>';
const hEk=(x,y)=>{const c=Math.cos(H.r),s=Math.sin(H.r);return[H.x+(x*c-y*s)*H.k,H.y+(x*s+y*c)*H.k]},hOrta=(x,y,cx,cy)=>{H.x=H.y=0;const[a,b]=hEk(x,y);H.x=cx-a;H.y=cy-b};
const H={sira:0,tel:null,k:1,x:0,y:0,r:0,no:null,var:false,ben:null,ara:null};
/* Haritada arama: açık işler, mahalleler ve sokaklar. Bunlar telefonda aranır, dışarıya soru gitmez. En alttaki satır yazılanı Mac'teki Yandex aramasına sorar. */
const yolSade=s=>nrm(s).replace(/\b(?:soka\w*|sok|sk)\b/g,'sk').replace(/\b(?:cadd\w*|cad|cd)\b/g,'cd').replace(/\b(?:bulvar\w*|blv)\b/g,'blv');
// "düldül 3", "2371 sokak no:3/A": sondaki kapı numarası sokaktan ayrılır.
const kapiAyir=q=>{const m=/^(.*?[\p{L}\d].*?)[\s,.]+(?:(?:kapı|kapi|no|numara)\s*)*[:.]?\s*(\d{1,4}(?:\s*[\/-]?\s*[a-zçğıöşü])?)$/iu.exec(String(q).trim());return m&&{s:m[1],no:m[2].replace(/[\s-]/g,'').toLocaleUpperCase('tr')}};
function harSokak(q){ // aynı ad birkaç mahallede olabilir: 800 metreden uzak parçalar ayrı satırdır
  if(SK.v<2){sokakAl().then(()=>{const e=$('#harq');if(e&&SK.v===2)harAra(e.value)});return[]}
  if(!SK.dz){SK.dz=new Map();SK.na=SK.ad.map(yolSade);for(const k in SK.k)for(const x of SK.k[k].split(';')){const m=/^\d(\d+):(-?\d+)\D+?(-?\d+)/.exec(x.replace(/([^\s-])-/g,'$1 -'));if(m){const a=+m[1];SK.dz.has(a)?SK.dz.get(a).push([m[2]/20,m[3]/20]):SK.dz.set(a,[[m[2]/20,m[3]/20]])}}}
  const T=yolSade(q).replace(/^.*\bmah\w*\s+(?=\S)/,'').split(' ').filter(t=>!/^(arnavutkoy|istanbul)$/.test(t)),L=[];if(!T.length)return[];
  SK.na.forEach((n,i)=>{if(n&&SK.dz.has(i)&&T.every(t=>(' '+n).includes(' '+t)))L.push([n===T.join(' ')||n===T.join(' ')+' sk'?0:n.startsWith(T[0])?1:2,n.length,i])});
  const G1=new Set();return L.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,10).flatMap(([,,i])=>{
    const K=[];for(const p of SK.dz.get(i)){const k=K.find(k=>Math.hypot(k.x-p[0],k.y-p[1])<30);if(k){k.x+=(p[0]-k.x)/++k.n;k.y+=(p[1]-k.y)/k.n}else K.push({x:p[0],y:p[1],n:1})}
    return K.slice(0,4).map(k=>({ad:SK.ad[i],x:k.x,y:k.y,m:mahAd([...MAH].sort((a,b)=>Math.hypot(a[1]-k.x,a[2]-k.y)-Math.hypot(b[1]-k.x,b[2]-k.y))[0])}));
  }).filter(s=>!G1.has(s.ad+s.m)&&G1.add(s.ad+s.m)).slice(0,14);
}
function harAra(q){
  const k=$('#har'),n=nrm(q);if(!k)return;$('[data-hart]').hidden=!q;if(!n){H.ara=null;haritaCiz();k.hidden=true;k.innerHTML='';return}
  const J=isler().filter(isAra(q)).slice(0,8),M=MAH.filter(m=>(' '+nrm(mahAd(m))).includes(' '+n)).slice(0,4),S=n.length>2?harSokak(q):[],kp=n.length>2&&kapiAyir(q),KS=kp?harSokak(kp.s).slice(0,8):[],sat=(v,a,b,s='')=>`<button class="cr" data-har="${esc(v)}"><span class="f1"><span class="w el">${esc(a)}</span><small class="el">${esc(b)}</small></span>${s}</button>`;
  // Kapı numarası yazıldıysa önce o kapı; en altta her zaman Yandex'te arama durur: adres, işyeri, her yer.
  k.innerHTML=yerBul(q).concat(J).map(j=>j.ev?sat('i|'+j.no,j.ad,evYazi(j.no)||'Haritada göster',pin(j).replace('class="pn"','class="pn" width="24" height="30" style="flex:none"')):sat('i|'+j.no,j.ad,mahNe(j)+', '+j.tip,yer(j)?pin(j).replace('class="pn"','class="pn" width="24" height="30" style="flex:none"'):'<span class="l">Yeri bilinmiyor</span>')).join('')+KS.map(s=>sat(`a|${s.x.toFixed(2)}|${s.y.toFixed(2)}|${s.ad} No:${kp.no}`,`${s.ad} No:${kp.no}`,s.m)).join('')+M.map(m=>sat('m|'+m[1]+'|'+m[2],m[0],'Mahalle')).join('')+S.map(s=>sat(`s|${s.x.toFixed(2)}|${s.y.toFixed(2)}`,s.ad,s.m)).join('')+(n.length>2?sat('y|'+q.trim().replace(/\|/g,' ').slice(0,100),`“${q.trim().slice(0,60)}” ara`,"Yandex'te adres ya da işyeri",I('ara')):`<p class="l" style="padding:14px">En az üç harf yaz</p>`);
  k.hidden=false;k.scrollTop=0;
}
function harSec(v){
  const[t,a,b,c]=v.split('|');$('#harq').blur();$('#har').hidden=true;if(a!=='bul')adresBirak();
  if(t==='y')return adresBul(a);
  if(t==='a')return adresBul(c,{x:+a,y:+b});
  if(t==='i'){H.ara=null;return yer(bul(a)||{})?haritaSec(a,true):haritadanIs(a)}
  const r=$('#hr').getBoundingClientRect();H.ara=t==='s'?{x:+a,y:+b}:null;H.k=t==='s'?15:4.5;hOrta(+a,+b,r.width/2,r.height*.45);haritaSec(null);
}
/* ---- Nokta atışı adres (kullanıcı isteği, 2026-12-27: "düldül 3 yazınca bulmuyor"). Sıra: telefonda bilinen kapılar (kapi.json, OpenStreetMap; daha önce bulunanlar), sonra Mac'teki Yandex araması.
   Kapı bulunana kadar harita sokağı gösterir ve öyle yazar; bulunamazsa kesinmiş gibi gösterilmez. Hiçbir işe yazılmaz. ---- */
const KP={v:0,t:0,k:new Map(),L:[]};let BA=null; // BA: süren arama {ad,p,id,hal,m,L}
async function kapiAl(){
  if(KP.v||Date.now()-KP.t<8000)return;KP.v=1;
  try{const d=await(await fetch('kapi.json')).json(),A0=d.ad.split('|');KP.L=d.k.split(';').map(s=>{const[x,y,a,...n]=s.split(' ');return{x:x/20,y:y/20,s:A0[a],no:n.join(' ')}});for(const e of KP.L){const a=Math.floor(e.x/40)+','+Math.floor(e.y/40);KP.k.has(a)?KP.k.get(a).push(e):KP.k.set(a,[e])}KP.v=2}catch{KP.v=0;KP.t=Date.now()}
}
const adresler=()=>kay.al('ts-adres',[]),noSade=n=>String(n||'').replace(/[^\p{L}\d]/gu,'').toLocaleUpperCase('tr');
function kapilar(z,r,dolu){ // yakınlaşınca bilinen kapı numaraları; kaynağı açık harita olduğundan her binada yoktur
  if(z<34)return'';if(KP.v<2){if(!KP.v)kapiAl().then(()=>KP.v===2&&sokakAd());return''}
  let h='',n=0;const koy=(x,y,no)=>{const[X,Y]=hEk(x,y),w=no.length*4+3;if(n>90||X<w||Y<70||X>r.width-w||Y>r.height-100||dolu.some(d=>X-w<d[2]&&X+w>d[0]&&Y-7<d[3]&&Y+7>d[1]))return;n++;dolu.push([X-w,Y-7,X+w,Y+7]);h+=`<text class="kno" x="${X.toFixed(1)}" y="${Y.toFixed(1)}" dy=".35em">${esc(no)}</text>`};
  for(const e of adresler())if(e.no){const p=duz(e.a,e.o);koy(p.x,p.y,e.no)}
  const c=Math.cos(H.r),s=Math.sin(H.r),X=[],Y=[];for(const[x,y]of[[0,0],[r.width,0],[0,r.height],[r.width,r.height]]){X.push(((x-H.x)*c+(y-H.y)*s)/z);Y.push(((y-H.y)*c-(x-H.x)*s)/z)}
  for(let a=Math.floor(Math.min(...X)/40);a<=Math.max(...X)/40;a++)for(let b=Math.floor(Math.min(...Y)/40);b<=Math.max(...Y)/40;b++)for(const e of KP.k.get(a+','+b)||[])koy(e.x,e.y,e.no);
  return h;
}
// Telefonda bilinen aynı sokak ve aynı kapı; p: aranan sokağın yeri, 1,6 kilometreden uzaktaki aynı adlı sokak sayılmaz.
function adresBilinen(ad,p){
  const k=kapiAyir(ad);if(!k)return null;const s=yolSade(k.s),no=noSade(k.no),ya=e=>!p||Math.hypot(e.x-p.x,e.y-p.y)<60;
  const o=adresler().filter(e=>e.no&&noSade(e.no)===no&&yolSade(e.s)===s).map(e=>({...e,...duz(e.a,e.o)})).find(ya);if(o)return o;
  const e=KP.L.filter(e=>noSade(e.no)===no&&yolSade(e.s)===s&&ya(e));if(!e.length||e.some(x=>Math.hypot(x.x-e[0].x,x.y-e[0].y)>3))return null;
  const[a,b]=ters(e[0].x,e[0].y);return{ad,adr:'',a:+a,o:+b};
}
const adresYolda=()=>BA?.hal==='ara'&&IS.istek?.id===BA.id;
async function adresBul(ad,p=null){
  const B=BA={ad,p,hal:'ara',L:[]};H.no=null;H.ara=p;
  if(p){const r=$('#hr').getBoundingClientRect();H.k=Math.max(15,Math.min(H.k,40));hOrta(p.x,p.y,r.width/2,r.height*.42)}
  haritaCiz();adresKart();if(kapiAyir(ad))await kapiAl();if(BA!==B)return;
  const b=adresBilinen(ad,p);if(b)return adresSec(b);
  const hm=macHal(),engel=V.ozet?.ornek||!db?'Örnek veride arama yapılmaz.':islemYolda()?'Önce açık stok işlemini bitir.':yerAranan()||sorguYolda()||stokNe()?.d==='oku'?'Mac başka bir aramayı bitiriyor, birazdan yeniden dene.':['uzak','yok'].includes(hm)?MACNE[hm]:'';
  if(engel){B.hal='mac';B.m=engel;return adresKart()}
  B.id='adres-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
  // Yalnız Mac'in kabul ettiği işaretler gider.
  istekYaz({v:1,id:B.id,t:Date.now(),is:'adres',adres:ad.replace(/[^\p{L}\d .,:/&'’()+-]/gu,' ').replace(/\s+/g,' ').trim().slice(0,100)}).then(adresKart);
}
function adresGeldi(){
  const B=BA,c=IS.durum;if(!B||B.hal!=='ara'||!B.id||c?.id!==B.id)return;
  if(c.d!=='bitti'){B.a=c.a;return adresKart()}
  B.L=(Array.isArray(c.l)?c.l:[]).filter(x=>x&&Array.isArray(x.yer)&&x.yer.length===2&&x.yer.every(Number.isFinite)).map(x=>({ad:String(x.ad||''),adr:String(x.adr||''),n:String(x.n||''),k:x.k,a:x.yer[0],o:x.yer[1],...duz(x.yer[0],x.yer[1])}));
  const u=e=>Math.hypot(e.x-B.p.x,e.y-B.p.y);let E=B.L.filter(e=>e.k===2);if(B.p)E=E.filter(e=>u(e)<60).sort((a,b)=>u(a)-u(b));
  if(E.length&&(B.p||E.every(e=>Math.hypot(e.x-E[0].x,e.y-E[0].y)<6)))return adresSec(E[0],1);
  B.hal=B.L.length?'sec':'yok';B.m=c.m||'';adresKart();
}
function adresSec(e,sakla){ // sakla: Yandex'ten gelen sonuç bir daha sorulmadan bulunsun diye telefonda tutulur
  if(!e||!$('#hr'))return;const k=kapiAyir(e.ad.replace(/,/g,' ')),kay1={ad:e.ad,adr:e.adr||'',a:e.a,o:e.o,...(k&&/\bno\b/i.test(e.ad)?{s:k.s,no:k.no}:{})};
  if(sakla)kay.yaz('ts-adres',[kay1,...adresler().filter(x=>x.ad!==e.ad||x.adr!==kay1.adr)].slice(0,80));
  BA=null;delete EVS.bul;H.ara=null;BLN={ad:e.ad,adr:kay1.adr.replace(e.ad,'').replace(/^[\s,]+/,'').replace(/, İstanbul$/,''),a:e.a,o:e.o};H.k=Math.max(H.k,46);haritaKur(false);haritaSec('bul',true);
}
function adresBirak(){BA=null;if(BLN){BLN=null;haritaKur(false)}}
function adresSakla(){const b=BLN;if(!b)return;const p=duz(b.a,b.o),i=isaretKoy(p.x,p.y);if(!i)return;isaretYaz(i,{ad:b.ad.slice(0,40),s:b.adr||b.ad});isaretKaydet(i);BLN=null;haritaKur(false);haritaSec(i)}
function adresKart(){
  const B=BA,k=$('#hk');if(!B||!k)return;if(B.hal==='ara'&&B.id&&IS.durum?.id!==B.id&&Date.now()-IS.istek?.t>BEKLE){B.hal='mac';B.m=MACNE[macHal()]||'Mac cevap vermedi. TEKNOSER uygulaması açık olmalı.'}
  const gor=WEB?`<button class="btn" data-yan="${esc(B.ad)}">${I('map')}Burada göster</button>`:'',ac=`<a class="btn y" href="https://yandex.com.tr/maps/?text=${encodeURIComponent(B.ad)}">${I('dis')}Yandex'te aç</a>`;
  k.innerHTML=`<div class="c yrk" role="status">${B.hal==='ara'?'<i class="don" aria-hidden="true"></i>':''}<b class="w">${B.hal==='sec'?'Hangisi?':esc(B.ad)}</b><p class="l" style="margin:3px 0 0">${B.hal==='ara'?esc((B.a||'Aranıyor')+'.'):B.hal==='sec'?'Tam eşleşen çıkmadı ya da birkaç tane var.':B.hal==='yok'?esc(B.m||'Yandex bunu bulamadı.'):esc(B.m)}${B.p&&B.hal!=='sec'?' Harita şimdilik sokağı gösteriyor, kapısını değil.':''}</p>${B.hal==='sec'?`<div class="kyl">${B.L.map((e,i)=>`<button class="cr" data-adr="${i}"><span class="f1"><span class="w el">${esc(e.ad)}</span><small class="el">${esc(e.adr)}</small>${e.n?`<small class="el or">${esc(e.n)}</small>`:''}</span>${I('go')}</button>`).join('')}</div>`:''}<div class="i2" style="margin-top:10px">${gor}${ac}</div></div>`;
}
/* Kapı numaraları: Yandex'in kendi gömülü haritası, bakılan yerde açılır. Numaralar ve binalar Yandex'indir, kopyalanmaz; yalnız kullanıcı basınca yüklenir ve o an bakılan yer Yandex'e gider. */
function yanAc(q){
  const r=$('#hr').getBoundingClientRect(),j=H.no&&bul(H.no),p=j&&yer(j)?.k?yer(j):null,c=Math.cos(H.r),s=Math.sin(H.r),X=r.width/2-H.x,Y=r.height*.45-H.y,[a,o]=p?ters(p.x,p.y):ters((X*c+Y*s)/H.k,(Y*c-X*s)/H.k),z=20; // numaralar bu ölçekte görünür
  const u=new URLSearchParams({lang:'tr_TR',ll:o+','+a,z,theme:'dark',...(q?{mode:'search',text:q}:p?{pt:o+','+a+',pm2rdm'}:{})});
  $('#yan')?.remove();$('#gor').insertAdjacentHTML('beforeend',`<div class="yan" id="yan"><div class="yanb"><button class="btn" data-yank>${I('geri')}Haritaya dön</button></div><iframe title="Yandex Haritalar" referrerpolicy="no-referrer" allow="geolocation 'none'"></iframe></div>`);$('#yan iframe').src='https://yandex.com.tr/map-widget/v1/?'+u;
}
/* Alttaki Harita düğmesi haritayı sıfırdan açar: seçim, arama ve döndürme kalkar, kullanıcı ortada durur (kullanıcı isteği, 2026-12-27). */
/* + (kullanıcı isteği, 2026-12-27): Git'in tersi. İşi Android'deki Mozilla'da açar; yalnız iş numarası, şifreli gider. Telefonda ne olduğu düğmede yazar. */
async function mozAc(b){
  const y=b.querySelector('span'),no=b.dataset.moz;b.disabled=true;y.textContent='Gidiyor';const k=await WEB.mozAc(no);
  if(k==='bag'){b.disabled=false;y.textContent="Mozilla'da aç";bildir('Önce Android\'i bağla: Ayarlar, "Mozilla\'dan Git", karekod');return git('ayar')}
  y.textContent={acildi:'Açıldı',soruldu:'Telefonda soruyor',bekliyor:'Firefox\'u aç',gitmedi:'Gitmedi'}[k];if(k==='bekliyor')bildir('Android\'de Firefox açık değil. TeknoDesk\'i on dakika içinde açarsan iş gelir.');
  setTimeout(()=>{b.disabled=false;y.textContent="Mozilla'da aç"},4000);
}
const YAKIN=13; // harita konumunda sokak adları okunacak yakınlıkta açılır, telefonun eni yaklaşık 800 metre (kullanıcı isteği, 2026-12-27)
async function samsungBul(){
  const hr=$('#hr'),kart=$('#hk');if(!hr||!kart||!WEB?.samsung)return;
  const s=++H.sira;H.no=null;H.dok=0;H.yakin=0;H.tel=null;haritaCiz();
  const bilgi=(ad,alt)=>{kart.innerHTML=`<div class="c"><div class="row sp"><b>${ad}</b><button class="ib" data-samsungkapat aria-label="Kapat">${I('x')}</button></div><p class="l">${alt}</p><button class="btn" data-samsung>Yenile</button></div>`};
  bilgi('Samsung','Son konum aranıyor…');
  const e=kart.firstChild,{p,ok}=await WEB.samsung().catch(()=>({}));
  if(hr!==$('#hr')||s!==H.sira||e!==kart.firstChild)return;
  if(H.dok){kart.innerHTML='';return}
  if(!p)return bilgi('Konum bulunamadı',ok?'Samsung’da Menü → Ayarlar → Konum paylaş aç ve Firefox’a izin ver. TeknoDesk açıkken güncellenir.':'Bağlantıyı kontrol edip yeniden dene.');
  H.tel=duz(p.a,p.o);H.k=17;H.r=0;
  const r=hr.getBoundingClientRect();hOrta(H.tel.x,H.tel.y,r.width/2,r.height*.36);
  haritaCiz();
  bilgi('Samsung · Son konum',`${new Date(p.t).toLocaleString('tr-TR')} · ±${Math.ceil(p.r)} m${ok?'':' · Çevrimdışı'}<br>${p.a.toFixed(5)}, ${p.o.toFixed(5)}`);
}
// Haritada açık kartı ve aramayı kapatır, harita yerinde kalır. Kapatacak bir şey yoksa false.
function haritaKapat(){const i=$('#harq');if(!$('#hk').firstChild&&!H.ara&&!i.value)return false;i.value='';harAra('');adresBirak();haritaSec(null);return true}
// Alttaki Harita düğmesi, haritada iş seçiliyken ya da haritadan o işe girilmişken yalnız geri döner: harita bırakıldığı yerde, kart kapalı. İkinci basış konuma getirir (kullanıcı isteği, 2027-01-01).
function haritaGeri(){
  const i=G.findIndex(e=>e[0]==='harita');if(!H.no||i<0)return false;
  blKapat();mnKapat();ypKapat();if(i===G.length-1)return haritaKapat();
  G.length=i+1;H.no=null;yeniEkran(0,false,-1);return true;
}
// "Haritaya dön" (kullanıcı isteği, 2027-01-01: "geri butonu koy"): haritadan girilen işte durur, haritayı bırakıldığı yerde ve dokunulan iş seçili getirir. Altındaki haritanın yığındaki yeri, yoksa -1.
function haritaAlt(){const is=e=>e[0]==='isler'||e[0]==='is';let i=G.length-1;if(!is(G[i]))return -1;while(i>0&&is(G[i]))i--;return G[i][0]==='harita'?i:-1}
function haritayaDon(){const i=haritaAlt();if(i<0)return;blKapat();mnKapat();ypKapat();G.splice(i+1,G.length-i-2);kapa()}
function haritaSifir(){
  H.sira++;H.tel=null;
  Object.assign(H,{no:null,ara:null,r:0,var:false,dok:0});BLN=BA=TSL=null;H.yakin=KN.p?1/YAKIN:0;
  if(!WEB||!navigator.geolocation||!kay.al('ts-konum-izin',0)||KN.p&&Date.now()-KN.t<15000)return;
  konumAl(()=>{const e=$('#hr');if(!e||H.tel||H.dok||H.no||BA||BLN)return;const r=e.getBoundingClientRect();H.k=YAKIN;H.r=0;hOrta(KN.p.x,KN.p.y,r.width/2,r.height*.45);haritaCiz()});
}
function haritaKur(ilk,no){
  $('#hp').innerHTML=isler().concat(yerler()).map(j=>[j,yer(j)]).filter(e=>e[1]).sort((a,b)=>a[1].y-b[1].y).map(([j,p])=>`<g class="pn" data-no="${esc(j.no)}" data-x="${p.x}" data-y="${p.y}">${igne(j,p.k)}</g>`).join('');
  $('#hm').innerHTML=[...MAH].sort((a,b)=>b[5]-a[5]).map(m=>`<text class="ml" data-x="${m[1]}" data-y="${m[2]}">${mahAd(m)}</text>`).join('');
  kisaCiz();if(ilk)setTimeout(kisaSure,700,1);
  // Bir işe girip geri dönünce harita bıraktığın yerde ve yakınlıkta açılır.
  // Ekran yeniden kurulunca sokaklar da yeniden çizilir; yoksa aynı yerde boş kalırdı.
  SK.son='';SK.b=null;
  if(ilk){if(H.yakin&&KN.p&&!no){const r=$('#hr').getBoundingClientRect();H.no=null;H.k=Math.max(YAKIN,1/H.yakin);H.r=0;hOrta(KN.p.x,KN.p.y,r.width/2,r.height*.45);haritaCiz()}else if(!H.var||no)haritaSigdir();H.yakin=0;if(no)haritaSec(no,true);else haritaSec(H.no&&bul(H.no)?H.no:null);H.var=true;haritaDinle($('#hr'))}else haritaCiz();
}
function haritaCiz(){
  const don=H.r*180/Math.PI,ek=e=>hEk(+e.dataset.x,+e.dataset.y);$('#hb').setAttribute('transform',`translate(${H.x} ${H.y}) rotate(${don}) scale(${H.k})`);{const b=$('#hpus');b.hidden=!H.r;b.firstChild.style.transform=`rotate(${don}deg)`;const n=$('#hkn');if(n)n.hidden=H.k<14};$('#hr').style.cssText=`--yk:${Math.min(2,.6+H.k*.35).toFixed(2)};--yb:${Math.min(1,Math.max(.3,H.k*.5)).toFixed(2)}`;
  for(const g of $('#hp').children){const[x,y]=ek(g);g.setAttribute('transform',`translate(${x-15.6} ${y-39}) scale(1.2)`);g.classList.toggle('sc',g.dataset.no===H.no)}
  sokakCiz();
  const tel=$('#htel');tel.style.display=H.tel?'':'none';if(H.tel)tel.setAttribute('transform',`translate(${hEk(H.tel.x,H.tel.y)})`);
  const bn=$('#hben');bn.style.display=H.ben?'':'none';if(H.ben){const[x,y]=hEk(H.ben.x,H.ben.y);bn.setAttribute('cx',x);bn.setAttribute('cy',y)}
  const ar=$('#hara');ar.style.display=H.ara?'':'none';if(H.ara){const[x,y]=hEk(H.ara.x,H.ara.y);ar.setAttribute('cx',x);ar.setAttribute('cy',y)}
  // Mahalle adı iğnenin, arama kutusunun ve düğmelerin altında kalmaz.
  const g=$('#hr').getBoundingClientRect().width,dolu=[[0,0,g,64],[g-62,0,g,326]];
  for(const e of $('#hp').children){const[x,y]=ek(e);dolu.push([x-17,y-40,x+17,y+3])}
  for(const t of $('#hm').children){
    const[x,y]=ek(t),w=t.textContent.length*3.6+5,k=[x-w,y-13,x+w,y+5],ust=dolu.some(d=>k[0]<d[2]&&k[2]>d[0]&&k[1]<d[3]&&k[3]>d[1]);
    t.style.display=ust?'none':'';if(!ust){dolu.push(k);t.setAttribute('x',x);t.setAttribute('y',y)}
  }
}
/* Sokaklar: yakınlaşınca sokak.json bir kez alınır, yalnız görünen kareler çizilir. Adlar hareket durunca yerleşir. */
const SK={v:0,ad:[],k:{},kare:new Map(),son:'',t:0,b:null};
async function sokakAl(){
  if(SK.v)return;SK.v=1;
  try{const d=await(await fetch('sokak.json')).json();SK.ad=String(d.ad).split('|');SK.k=d.k;SK.v=2;if($('#hr'))haritaCiz();else if(G[G.length-1][0]==='panel')evCiz();else if(G[G.length-1][0]==='is'&&V.ozet)ciz()}catch{SK.v=0;SK.t0=Date.now()}
}
function kare(a){ // bir karenin parçaları: sınıf, ad ve 1/20 birimlik noktalar
  let r=SK.kare.get(a);if(r)return r;
  r=(SK.k[a]||'').split(';').filter(Boolean).map(x=>{
    const i=x.indexOf(':'),d=x.slice(i+1).replace(/[^\dl -]/g,''),n=d.match(/-?\d+/g).map(Number),p=[[n[0],n[1]]];for(let q=2;q+1<n.length;q+=2)p.push([p.at(-1)[0]+n[q],p.at(-1)[1]+n[q+1]]);
    let u=0;for(let q=1;q<p.length;q++)u+=Math.hypot(p[q][0]-p[q-1][0],p[q][1]-p[q-1][1]);return{c:+x[0],ad:SK.ad[+x.slice(1,i)||0]||'',d,p,u:u/20};
  });
  if(SK.kare.size>400)SK.kare.clear();SK.kare.set(a,r);return r;
}
function sokakCiz(){
  const g=$('#hs'),y=$('#hy'),z=H.k;if(z<3.4){if(SK.son){SK.son='';g.innerHTML=y.innerHTML='';$('#hb').classList.remove('ys')}return}
  if(SK.v<2){if(!SK.v&&!(Date.now()-SK.t0<8000))sokakAl();return}
  const r=$('#hr').getBoundingClientRect(),K=40,pay=21,co=Math.cos(H.r),si=Math.sin(H.r),ks=[[0,0],[r.width,0],[0,r.height],[r.width,r.height]].map(([x,y])=>[((x-H.x)*co+(y-H.y)*si)/z,((y-H.y)*co-(x-H.x)*si)/z]),X=ks.map(k=>k[0]),Y=ks.map(k=>k[1]),x0=Math.floor((Math.min(...X)-pay)/K),x1=Math.floor((Math.max(...X)+pay)/K),y0=Math.floor((Math.min(...Y)-pay)/K),y1=Math.floor((Math.max(...Y)+pay)/K),son=[x0,x1,y0,y1].join();
  if(son!==SK.son){
    SK.son=son;$('#hb').classList.add('ys');SK.L=[];const D=['','','',''];
    for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++)for(const e of kare(a+','+b)){SK.L.push(e);D[e.c]+='M'+e.d}
    // Önce koyu kenar, sonra dolgu: yollar birleşince kavşaklar temiz görünür.
    g.innerHTML=[3,2,1,0].map(c=>`<path class="s${c} kn0" d="${D[c]}"/>`).join('')+[3,2,1,0].map(c=>`<path class="s${c}" d="${D[c]}"/>`).join('');
  }
  g.setAttribute('transform',`translate(${H.x} ${H.y}) rotate(${H.r*180/Math.PI}) scale(${z/20})`);g.style.cssText=`--sg:${Math.min(40,Math.max(1.2,z*.3)).toFixed(1)}px`;
  // Yazılar kaydırırken haritayla gider; ölçek değişince ya da durunca yeniden yerleşir.
  if(SK.b){const o=z/SK.b[0];y.setAttribute('transform',`translate(${H.x} ${H.y}) rotate(${(H.r-SK.b[3])*180/Math.PI}) scale(${o}) translate(${-SK.b[1]} ${-SK.b[2]})`)}
  clearTimeout(SK.t);SK.t=setTimeout(sokakAd,90);
}
function sokakAd(){
  const g=$('#hy');if(!g)return;const z=H.k,r=$('#hr').getBoundingClientRect();g.removeAttribute('transform');SK.b=[z,H.x,H.y,H.r];if(z<4||!SK.L){g.innerHTML='';return}
  const dolu=[[0,0,r.width,64],[r.width-66,0,r.width,340]],Y=new Map(),kt=$('#hk :is(.c,.kr)')?.getBoundingClientRect();if(kt)dolu.push([kt.left-r.left,kt.top-r.top,kt.right-r.left,kt.bottom-r.top]);
  for(const e of $('#hp').children){const[x,y]=hEk(+e.dataset.x,+e.dataset.y);dolu.push([x-17,y-40,x+17,y+4])}
  g.innerHTML=adlar(SK.L,z,H.x,H.y,r.width,r.height-62,dolu,H.r)+kapilar(z,r,dolu);
}
// Sokak adları: çizginin üstüne, eğimiyle. Uzaktan yalnız ana yollar, yaklaştıkça hepsi. dolu: yazı konmayacak kutular
function adlar(L,z,X,Y0,W,Hh,dolu,don=0){
  const co=Math.cos(don)*z/20,si=Math.sin(don)*z/20;
  const f=z<12?11:z<22?12:13.5,Y=new Map();let h='',n=0;
  const cak=(x,y,w,b)=>dolu.some(d=>x-w<d[2]&&x+w>d[0]&&y-b<d[3]&&y+b>d[1]);
  for(const e of L.filter(e=>e.ad&&(z>=9||e.c<2||e.c<3&&z>=5.5||e.u*z>150)).sort((a,b)=>a.c-b.c||b.u-a.u)){
    if(n>70)break;const w=e.ad.length*f*.54;if(e.u*z<w*.95)continue;
    // Çizginin ortasına yazı boyunda bir pencere konur, eğimi o pencerenin iki ucundan alınır.
    const at=t=>{let s=0;for(let i=1;i<e.p.length;i++){const[a,b]=[e.p[i-1],e.p[i]],d=Math.hypot(b[0]-a[0],b[1]-a[1])/20;if(s+d>=t||i===e.p.length-1){const q=d?Math.min(1,Math.max(0,(t-s)/d)):0;const x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q;return[x*co-y*si+X,x*si+y*co+Y0]}s+=d}};
    const v=w/z/2;
    for(const oran of e.u*z>600?[.5,.35,.65,.2,.8,.08,.92]:[.5]){
      const o=Math.min(e.u-v,Math.max(v,e.u*oran)),A0=at(o-v),B=at(o+v),M=at(o),x=(A0[0]+B[0]+2*M[0])/4,y=(A0[1]+B[1]+2*M[1])/4;
      if(x<8||y<8||x>W-8||y>Hh-8||Math.hypot(B[0]-A0[0],B[1]-A0[1])<w*.86||(Y.get(e.ad)||[]).some(p=>Math.hypot(p[0]-x,p[1]-y)<260))continue;
      let a=Math.atan2(B[1]-A0[1],B[0]-A0[0])*180/Math.PI;if(a>90)a-=180;if(a<-90)a+=180;
      // Eğik yazının kapladığı yer, boyunca dizilen küçük kutularla denetlenir.
      const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),k=Math.max(1,Math.round(w/16)),N=[...Array(k+1)].map((_,i)=>{const t=(i/k-.5)*w;return[x+t*c,y+t*s]});
      if(N.some(p=>cak(p[0],p[1],f*.62,f*.62)))continue;
      for(const p of N)dolu.push([p[0]-f*.62,p[1]-f*.62,p[0]+f*.62,p[1]+f*.62]);Y.set(e.ad,[...(Y.get(e.ad)||[]),[x,y]]);n++;
      h+=`<text class="s${e.c}" font-size="${f}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})" dy=".35em">${esc(e.ad)}</text>`;
    }
  }
  return h;
}
// Bir işin küçük haritası: yakın plan sokaklar ve adları. Sokaklar daha gelmediyse geniş görünüm kalır.
function sokakKutu(x0,y0,w,h,z,dolu){
  const K=40,pay=21,D=['','','',''],L=[];
  for(let a=Math.floor((x0-pay)/K);a<=(x0+w/z+pay)/K;a++)for(let b=Math.floor((y0-pay)/K);b<=(y0+h/z+pay)/K;b++)for(const e of kare(a+','+b)){L.push(e);D[e.c]+='M'+e.d}
  return `<g transform="translate(${x0} ${y0}) scale(${1/z})"><g class="hs" transform="translate(${-x0*z} ${-y0*z}) scale(${z/20})" style="--sg:${Math.min(15,z*.3).toFixed(1)}px">${[3,2,1,0].map(c=>`<path class="s${c} kn0" d="${D[c]}"/>`).join('')+[3,2,1,0].map(c=>`<path class="s${c}" d="${D[c]}"/>`).join('')}</g><g class="hy">${adlar(L,z,-x0*z,-y0*z,w,h,dolu)}</g></g>`;
}
function haritaSigdir(){
  const r=$('#hr').getBoundingClientRect(),[x,y,w,h]=sinir(),k=Math.min((r.width-90)/Math.max(w,60),(r.height-330)/Math.max(h,60),2.6)*.84;
  H.k=k;H.r=0;hOrta(x+w/2,y+h/2,r.width/2,(r.height-70)/2+10);haritaCiz();
}
function yakinlas(f,cx,cy){
  const r=$('#hr').getBoundingClientRect(),k=Math.min(160,Math.max(.25,H.k*f));cx??=r.width/2;cy??=r.height/2;f=k/H.k;
  H.x=cx-(cx-H.x)*f;H.y=cy-(cy-H.y)*f;H.k=k;haritaCiz();
}
// Haritayı bir noktanın çevresinde döndürür
function haritaDon(a,cx,cy){const c=Math.cos(a),s=Math.sin(a),x=H.x-cx,y=H.y-cy;H.x=cx+x*c-y*s;H.y=cy+x*s+y*c;H.r=Math.atan2(Math.sin(H.r+a),Math.cos(H.r+a))}
// Kuzey yeniden yukarı gelir; ekranın ortası yerinde kalır.
function haritaKuzey(){
  const r=$('#hr').getBoundingClientRect(),ms=matchMedia('(prefers-reduced-motion:reduce)').matches?0:220,r0=H.r;let t0=0;H.kz=1;
  const adim=t=>{if(!H.kz||!$('#hr'))return;t0||=t;const p=ms?Math.min(1,(t-t0)/ms):1;haritaDon(r0*(1-p)*(1-p)-H.r,r.width/2,r.height/2);if(p===1){H.r=0;H.kz=0}haritaCiz();if(H.kz)requestAnimationFrame(adim)};requestAnimationFrame(adim);
}
// Ev, iş yeri ve işaret kartı: bulunduğun yerden süre, panelin kendi yol ağıyla hesaplanır. Konum telefonda kalır; trafik bilinmez, kartta da öyle yazar.
const EVS={},evs=no=>EVS[no]??={t:0,r:null,hal:''},evYazi=no=>{const e=evs(no);return e.r&&Date.now()-e.t<12e4?`${evDk(e.r.dk)}, ${(e.r.m/1000).toLocaleString('tr-TR',{maximumFractionDigits:1})} km`:''};
const evDk=d=>{d=Math.max(1,Math.round(d));return d<60?d+' dk':`${Math.floor(d/60)} sa ${d%60} dk`};
const evSatir=no=>{const y=evYazi(no),h=evs(no).hal;return y?`<b>${y}</b><span>Şimdi çıkarsan ${saat(Date.now()+evs(no).r.dk*6e4)}. Trafik hariç.</span>`:h==='ara'?'<span>Ne kadar uzakta olduğu hesaplanıyor</span>':h==='yok'?'<span>Konumun bulunamadı, süre yazılamıyor.</span>':h==='uzak'?'<span>Buradan oraya yol bulunamadı.</span>':navVar()?`<button class="btn" data-evs="${esc(no)}">${I('ben')}${no==='ev'?'Eve kaç dakika?':'Kaç dakika?'}</button>`:''};
function evSure(no){
  const s=evs(no);if(!navVar()||!bul(no)||s.hal==='ara'||evYazi(no))return;const yaz=h=>{s.hal=h;kisaCiz();for(const e of document.querySelectorAll('.evs'))if(e.dataset.yr===no)e.innerHTML=evSatir(no)};yaz('ara');
  const hesap=()=>navi().sure(KN.p,yer(bul(no))).then(r=>{s.r=r;s.t=Date.now();yaz(r?'':'uzak');setTimeout(kisaSure)}).catch(()=>yaz('yok'));KN.p&&Date.now()-KN.t<6e4?hesap():konumAl(hesap,()=>yaz('yok'));
}
/* Haritanın altındaki kısa yollar (Yandex'teki gibi; kullanıcı isteği, 2026-12-27): Kayıtlılar, Ev, İş yeri. Dokununca navigasyon açılır; süre yalnız konum izni verildiyse yazılır, trafiği bilmez.
   Kart açılınca CSS ile gizlenir. */
function kisaCiz(){
  const k=$('#hks');if(!k)return;const dug=no=>{const j=bul(no),r=evs(no),dk=r.r&&Date.now()-r.t<6e5?evDk(r.r.dk):'';return j?`<button ${navVar()?`data-g="nav" data-a="${no}"`:`data-har="i|${no}"`} aria-label="${j.ad}${navVar()?', yol tarifi':''}${dk?', '+dk+', trafik hariç':''}">${I(no==='ev'?'home':'bag')}<span>${dk?dk+'<small>trafiksiz</small>':j.ad}</span></button>`:''};
  const h=`<button data-kyt aria-label="Kayıtlılar">${I('kyt')}</button>`+dug('ev')+dug('isy');if(k._h!==h){k._h=h;k.innerHTML=h}
}
// Süreler sırayla hesaplanır, harita ekrandayken iki dakikada bir yenilenir; konum alınamadıysa harita yeniden açılana kadar sorulmaz.
function kisaSure(ilk){
  if(!$('#hks')||document.hidden||!navVar()||!kay.al('ts-konum-izin',0))return;
  for(const no of['ev','isy']){const s=evs(no);if(s.hal==='ara')return;if(ilk&&s.hal==='yok')s.hal='';if(bul(no)&&s.hal!=='yok'&&!evYazi(no))return evSure(no)}
}
function kayitAc(){
  taslakBirak();  H.no=null;haritaCiz();const L=yerler().filter(j=>j.yt!=='bul'),k=$('#hk');k.innerHTML=`<div class="c"><b class="w">Kayıtlılar</b>${L.some(j=>j.yt==='im')?'':'<p class="l" style="margin:3px 0 0">Haritada bir noktaya basılı tut ve kaydet, burada durur.</p>'}${L.length?`<div class="kyl">${L.slice(0,2).filter(j=>j.yt!=='im').concat(L.filter(j=>j.yt==='im').reverse()).map(j=>`<button class="cr" data-har="i|${esc(j.no)}">${pin(j).replace('class="pn"','class="pn" width="24" height="30" style="flex:none"')}<span class="f1"><span class="w el">${esc(j.ad)}</span>${j.adr&&j.adr!==j.ad?`<small class="el">${esc(j.adr)}</small>`:''}</span>${I('go')}</button>`).join('')}</div>`:''}</div>`;
  if(!azHar())k.animate([{opacity:0,transform:'translateY(40px)'},{}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'});
}
function evKart(j){
  const no=j.no,im=j.yt==='im',ts=no===TSL?.i;if(!evYazi(no)&&evs(no).hal!=='ara'){evs(no).hal='';if(kay.al('ts-konum-izin',0))setTimeout(()=>evSure(no))}
  return`<div class="c evk"><div class="row">${pin(j).replace('class="pn"','class="pn" width="30" height="38" style="flex:none"')}<div class="f1">${im?`<input class="isad${ts?' ist':''}" data-isad="${esc(no)}" value="${esc((ts?TSL:ISR.find(i=>i.i===no))?.ad||'')}" maxlength="40" enterkeyhint="done" autocomplete="off" placeholder="${ts?'Adını yaz, istersen boş bırak':esc(j.adr||'Yer işareti')+', ad ver'}" aria-label="İşaretin adı">${ts&&j.adr?`<small class="l" style="display:block">${esc(j.adr)}</small>`:''}`:`<span class="w">${esc(j.ad)}</span>${j.yt==='bul'&&j.adr?`<small class="l" style="display:block">${esc(j.adr)}</small>`:''}`}<div class="evs" data-yr="${esc(no)}" role="status">${evSatir(no)}</div></div>${ts?'':im?`<button class="btn issil" data-isil="${esc(no)}">Sil</button>`:j.yt==='bul'?`<button class="btn issil" style="color:var(--m)" data-ysk>Kaydet</button>`:''}</div>${yer(j).k?'':'<p class="l or" style="margin-top:8px">Sokağı doğru, kapının tam yeri daha belli değil.</p>'}${ts?`<div class="i2" style="margin-top:10px"><button class="btn" data-isvaz>Vazgeç</button><button class="btn p" data-iskay="${esc(no)}">Kaydet</button></div>`:''}${navDug(j).replace(ts?'btn p':'\n','btn')}<div class="i2" style="margin-top:8px"${ts?' hidden':''}><a class="btn g" href="${esc(yol(j,'google'))}">${I('nav')}Google</a><a class="btn y" href="${esc(yol(j,'yandex'))}">${I('nav')}Yandex</a></div></div>`;
}
/* Yer işareti: haritaya ya da navigasyona parmağını basılı tutunca önce taslak çıkar, ad yazılabilir, ancak Kaydet'e basınca eklenir (kullanıcı isteği, 2026-12-27). Yalnız bu telefonda durur, hiçbir yere gönderilmez. */
function isaretYaz(no,d){if(TSL?.i===no){TSL={...TSL,...d};return}ISR=ISR.map(i=>i.i===no?{...i,...d}:i);kay.yaz('ts-isaret',ISR)}
function yakinSokak(x,y){ // 40 metre içindeki en yakın adlı sokak
  let en='',u=30;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const e of kare((Math.floor(x/40)+a)+','+(Math.floor(y/40)+b)))if(e.ad)for(let q=1;q<e.p.length;q++){
    const[px,py]=e.p[q-1],dx=e.p[q][0]-px,dy=e.p[q][1]-py,t=Math.max(0,Math.min(1,((x*20-px)*dx+(y*20-py)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(px+dx*t-x*20,py+dy*t-y*20);if(d<u){u=d;en=e.ad}}
  return en;
}
function isaretKoy(x,y){
  if(ISR.length>=100){bildir('100 işaret var, önce birini sil');return null}
  const[a,o]=ters(x,y),i='im-'+Date.now().toString(36),s=SK.v===2?yakinSokak(x,y):'';
  TSL={i,a:+a,o:+o,ad:'',s};navigator.vibrate?.(15);
  if(SK.v<2)sokakAl().then(()=>{if(SK.v===2)isaretYaz(i,{s:yakinSokak(x,y)})});
  return i;
}
function isaretKaydet(no){if(TSL?.i!==no)return;ISR=[...ISR,TSL];TSL=null;kay.yaz('ts-isaret',ISR);bildir('Kayıtlılara eklendi')}
function taslakBirak(){if(!TSL)return;TSL=null;if($('#hr'))haritaKur(false)}
function isaretSil(no){
  const e=ISR.find(i=>i.i===no);if(!e)return;const ciz2=()=>{const g=G[G.length-1][0];if(g==='harita'&&$('#hr')){haritaKur(false);haritaSec(ISR.includes(e)?no:null)}else if(g!=='nav')ciz()};
  ISR=ISR.filter(i=>i!==e);kay.yaz('ts-isaret',ISR);ciz2();bildir('İşaret silindi',()=>{ISR=[...ISR,e];kay.yaz('ts-isaret',ISR);ciz2()});
}
function haritaSec(no,yaklas){
  if(no!==TSL?.i)taslakBirak();
  H.no=no;const j=no&&bul(no),p=j&&yer(j);H.sy=p?p.x+'|'+p.y:'';
  if(yaklas&&p){const r=$('#hr').getBoundingClientRect();H.k=Math.max(H.k,p.k?17:6);hOrta(p.x,p.y,r.width/2,r.height*.42)}
  haritaCiz();const kk=$('#hk'),eski=kk.firstChild;
  // Kart kapanırken aşağı süzülür, açılırken aşağıdan gelir.
  const az=azHar();if(eski&&!j){const e=kk.cloneNode(true);e.removeAttribute('id');e.inert=true;kk.after(e);e.animate([{},az?{opacity:0}:{opacity:0,transform:'translateY(60px)'}],{duration:260,easing:'ease-in',fill:'forwards'}).onfinish=()=>e.remove()}
  if(!eski&&j)kk.animate([az?{opacity:0}:{opacity:0,transform:'translateY(40px)'},{}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'});
  if(j?.ev){kk.innerHTML=evKart(j);return}
  if(j&&yzA.no===j.no&&document.activeElement?.id==='yadr'&&kk.contains(document.activeElement))return;
  kk.innerHTML=j?`<article class="kr">${kartUst(j,false,`data-is-kart="${esc(j.no)}"`,`data-hyak="${esc(j.no)}" aria-label="${esc(j.ad)}, haritada yakınlaş"`)}<div class="hkg">${p?.k?'':`<p class="l or">${p?.s?'Adresi şüpheli':'Yeri kesin değil'}</p>`}<div class="i2"><a class="btn ${yolS(j)}" href="${esc(yol(j))}">${I('nav')}${yolYazi(j)}</a>${A.yol==='panel'?'':navDug(j)}${kalDug(j)}</div>${kalYazi(j)}${yerKart(j,1)}</div></article>`:'';
}
// Claude uygulaması sayfaya konum vermezse Yandex veya Google, kullanıcının konumundan başlayan rotayla açılır.
function konumum(){
  const yok=ara=>{const n=rotaIs().length;H.no=null;haritaCiz();$('#hk').innerHTML=`<div class="c"><span class="w">${ara?'Konumun soruluyor':'Konumun burada görünmüyor'}</span><p class="l" style="margin:3px 0 10px">${ara?'İzin sorulursa kabul et.':WEB?'Konum izni verilmedi ya da konum bulunamadı. İzni telefonun Ayarlar bölümünden, Gizlilik, Konum Servisleri altından açabilirsin.':'Claude uygulaması sayfalara konum bilgisi vermiyor.'} ${n?`${A.yol==='google'?'Google':'Yandex'} haritası konumundan başlar, SLA'sı en yakın ${n} işini sırayla gezdirir.`:''}</p>${n?`<a class="btn ${yolS()}" href="${esc(rota())}">${I('nav')}Konumumdan ${n} işe rota aç</a>`:''}</div>`};
  if(!navigator.geolocation)return yok();
  yok(1);konumAl(()=>{if(!$('#hr'))return;$('#hk').innerHTML='';const r=$('#hr').getBoundingClientRect();H.k=Math.max(H.k,2);hOrta(H.ben.x,H.ben.y,r.width/2,r.height*.45);haritaCiz()},()=>{if($('#hr'))yok()});
}
function haritaDinle(s){
  // ar: iki parmağın son arası, açısı ve ortası. Yakınlaştırırken harita kendiliğinden dönmesin diye çevirme 8 dereceden sonra başlar.
  const p=new Map();let hareket=0,ar=null,cev=0,don=false,bs=0,kon=false;const bsBit=()=>{clearTimeout(bs);bs=0};haritaBirak=()=>{bsBit();p.clear()};
  const n=e=>{const r=s.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  s.onpointerdown=e=>{H.dok=1;p.set(e.pointerId,n(e));if(p.size===1)hareket=0;ar=null;cev=0;don=false;H.kz=0;try{s.setPointerCapture(e.pointerId)}catch{}
    bsBit();kon=false;if(p.size===1&&!(e.button>0))bs=setTimeout(()=>{ // basılı tutma: parmak kıpırdamadıysa, altında iğne yoksa işaret konur
      const y=[...p.values()][0];if(p.size!==1||hareket>6||!s.isConnected||yakinPin(y))return;const c=Math.cos(H.r),n=Math.sin(H.r),X=y[0]-H.x,Y=y[1]-H.y,no=isaretKoy((X*c+Y*n)/H.k,(Y*c-X*n)/H.k);kon=true;if(no){haritaKur(false);haritaSec(no);const t=$('#hk').getBoundingClientRect().top-s.getBoundingClientRect().top;if(t>90&&y[1]>t-50){H.y-=y[1]-t+70;haritaCiz()}}},550)}; // kart iğneyi örtmesin
  s.oncontextmenu=e=>e.preventDefault();
  // Parmakla rahat seçilsin: en yakın iğnenin gövdesine 30 piksele kadar.
  const yakinPin=y=>{let en=null,u=30;for(const g of $('#hp').children){const d=Math.hypot(...hEk(+g.dataset.x,+g.dataset.y).map((v,i)=>v-y[i]-(i?22:0)));if(d<u){u=d;en=g.dataset.no}}return en};
  s.onpointermove=e=>{
    if(!p.has(e.pointerId))return;const o=p.get(e.pointerId),y=n(e);p.set(e.pointerId,y);if(kon&&p.size===1)return;
    if(p.size===1){hareket+=Math.hypot(y[0]-o[0],y[1]-o[1]);if(hareket>6){H.x+=y[0]-o[0];H.y+=y[1]-o[1];haritaCiz()}}
    else if(p.size===2){
      hareket=99;const[a,b]=[...p.values()],q={d:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),a:Math.atan2(b[1]-a[1],b[0]-a[0]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};
      if(ar){const f=Math.atan2(Math.sin(q.a-ar.a),Math.cos(q.a-ar.a));cev+=f;H.x+=q.x-ar.x;H.y+=q.y-ar.y;if(don)haritaDon(f,q.x,q.y);else if(Math.abs(cev)>.14)don=true;yakinlas(q.d/ar.d,q.x,q.y)}
      ar=q;
    }
  };
  s.onpointerup=e=>{
    bsBit();const y=n(e),tek=p.size===1&&hareket<=6&&!kon;p.delete(e.pointerId);if(!p.size)kon=false;ar=null;if(don){don=false;if(Math.abs(H.r)<.1)haritaKuzey()}if(!tek)return;
    const en=yakinPin(y);
    // İğneye dokunmak yalnız kartı açar, harita yerinde ve aynı yakınlıkta kalır (kullanıcı isteği, 2027-01-01). Yakınlaşmak için karttaki harita düğmesi var.
    haritaSec(en);
  };
  s.onpointercancel=e=>{bsBit();p.delete(e.pointerId);if(!p.size)kon=false;ar=null;don=false};
  s.onwheel=e=>{e.preventDefault();const y=n(e);yakinlas(Math.exp(-e.deltaY/350),y[0],y[1])};
}
addEventListener('resize',()=>{const a=G[G.length-1][0];if(a==='harita'&&$('#hr'))haritaCiz();else if(a==='sim')ciz();else if(a==='uret'&&$('#bck'))barkodYaz($('#bck').value)});
// Klavye açıldığında adres ve Bul düğmesi alt menünün arkasında kalmasın.
(window.visualViewport||window).addEventListener('resize',()=>{
  if(document.activeElement?.id!=='yadr')return;
  requestAnimationFrame(()=>{
    const e=document.querySelector('.sup-adr #yadr:focus');if(!e)return;
    const v=window.visualViewport,ust=v?.offsetTop||0,alt=Math.min(ust+(v?.height||innerHeight),$('#nav').getBoundingClientRect().top||innerHeight);
    const y=e.getBoundingClientRect().top,son=e.closest('.yrk').getBoundingClientRect().bottom;
    if(son>alt||y<ust)scrollBy(0,y-ust-Math.max(8,(alt-ust-(son-y))/2));
  });
});

/* ---- navigasyondaki sonraki işlerin sırası (Günün rotası sayfası kaldırıldı, kullanıcı isteği 2026-12-27): sokak.json'daki yollardan kavşaklı bir ağ kurulur, duraklar arası yol ve süre onun üstünde aranır.
   Koordinat 1/20 harita birimi (1,34 metre). Tek yön ve trafik bilinmez; süreler bu yüzden "yaklaşık" yazılır. ---- */
const BR=.00134,HIZ=[78,47,33,22]; // yol sınıfına göre ortalama hız, km/sa
function agKur(L){ // L: [{c:sınıf, p:[[x,y],…]}]
  const X=[],Y=[],es=new Map(),kom=new Map(),S=[],E1=[],G=64,kut=(x,y)=>Math.floor(x/G)*8192+Math.floor(y/G);
  const dug=(x,y)=>{const a=x*131072+y;let n=es.get(a);if(n===undefined){n=X.length;X.push(x);Y.push(y);es.set(a,n)}return n};
  for(const e of L)for(let i=1;i<e.p.length;i++){
    const a=e.p[i-1],b=e.p[i];if(a[0]===b[0]&&a[1]===b[1])continue;const n=S.push({a,b,c:e.c,k:null})-1;
    for(let x=Math.floor((Math.min(a[0],b[0])-8)/G);x<=(Math.max(a[0],b[0])+8)/G;x++)for(let y=Math.floor((Math.min(a[1],b[1])-8)/G);y<=(Math.max(a[1],b[1])+8)/G;y++){const k=x*8192+y,v=kom.get(k);v?v.push(n):kom.set(k,[n])}
  }
  const kes=(s,t,x,y)=>(s.k??=[]).push([t,x,y]),yapis=[];
  // Çizginin ucu başka bir çizgiye değiyorsa orası kavşaktır.
  for(const e of L)for(const p of[e.p[0],e.p[e.p.length-1]])for(const n of kom.get(kut(p[0],p[1]))||[]){
    const s=S[n],dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],t=((p[0]-s.a[0])*dx+(p[1]-s.a[1])*dy)/(dx*dx+dy*dy),q=Math.max(0,Math.min(1,t));
    if(Math.hypot(s.a[0]+dx*q-p[0],s.a[1]+dy*q-p[1])>8)continue;
    if(t>0&&t<1)kes(s,t,p[0],p[1]);else yapis.push([p,q?s.b:s.a,s.c]);
  }
  // Otoyol dışındaki yollar kesiştikleri yerde bağlanır; otoyolun altından geçen sokak bağlanmaz.
  for(const[k,v]of kom)for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){
    const s=S[v[i]],u=S[v[j]];if(!s.c||!u.c)continue;
    const r0=s.b[0]-s.a[0],r1=s.b[1]-s.a[1],q0=u.b[0]-u.a[0],q1=u.b[1]-u.a[1],d=r0*q1-r1*q0;if(!d)continue;
    const w0=u.a[0]-s.a[0],w1=u.a[1]-s.a[1],t=(w0*q1-w1*q0)/d,z=(w0*r1-w1*r0)/d;if(t<0||t>1||z<0||z>1)continue;
    const x=Math.round(s.a[0]+r0*t),y=Math.round(s.a[1]+r1*t);if(kut(x,y)!==k)continue; // aynı kesişme iki karede sayılmaz
    if(t>0&&t<1)kes(s,t,x,y);if(z>0&&z<1)kes(u,z,x,y);
  }
  const bag=(a,b,c)=>{if(a!==b){const u=Math.hypot(X[a]-X[b],Y[a]-Y[b])*BR;E1.push([a,b,u,u/HIZ[c]*60])}};
  for(const s of S){let o=dug(...s.a);if(s.k)for(const[,x,y]of s.k.sort((a,b)=>a[0]-b[0])){const n=dug(x,y);bag(o,n,s.c);o=n}bag(o,dug(...s.b),s.c)}
  for(const[a,b,c]of yapis)bag(dug(...a),dug(...b),c);
  const n=X.length,bas=new Int32Array(n+1),uc=new Int32Array(E1.length*2),km=new Float32Array(uc.length),dk=new Float32Array(uc.length);
  for(const[a,b]of E1){bas[a+1]++;bas[b+1]++}for(let i=0;i<n;i++)bas[i+1]+=bas[i];
  const yer=bas.slice();for(const[a,b,u,s]of E1)for(const[p,q]of[[a,b],[b,a]]){const i=yer[p]++;uc[i]=q;km[i]=u;dk[i]=s}
  // Yalnız en büyük bağlı parça kullanılır; kopuk bir sokağa takılan durak rotayı bozmasın.
  const par=new Int32Array(n).fill(-1);let en=0,enB=0;
  for(let i=0,id=0;i<n;i++){if(par[i]>=0)continue;let b=0;const q=[i];par[i]=id;while(q.length){const a=q.pop();b++;for(let k=bas[a];k<bas[a+1];k++)if(par[uc[k]]<0){par[uc[k]]=id;q.push(uc[k])}}if(b>enB){enB=b;en=id}id++}
  return{X,Y,bas,uc,km,dk,ana:i=>par[i]===en,oran:enB/n};
}
// Noktaya en yakın kavşak; 1,2 km içinde yol yoksa -1
function agYakin(g,x,y){let en=-1,u=900;for(let i=0;i<g.X.length;i++){const d=Math.abs(g.X[i]-x);if(d<u){const h=Math.hypot(d,g.Y[i]-y);if(h<u&&g.ana(i)){u=h;en=i}}}return en}
// Bir kavşaktan ötekilere en kısa süre (Dijkstra). hedef: hepsine ulaşınca durur.
function agAra(g,b,hedef){
  const n=g.X.length,dk=new Float32Array(n).fill(1e9),km=new Float32Array(n),on=new Int32Array(n).fill(-1),bit=new Uint8Array(n),H=[b],K=[0],kalan=new Set(hedef);dk[b]=0;
  while(H.length&&kalan.size){
    const a=H[0],s=H.pop(),sk=K.pop();
    if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&K[c+1]<K[c])c++;if(K[c]>=sk)break;H[i]=H[c];K[i]=K[c];i=c}H[i]=s;K[i]=sk}
    if(bit[a])continue;bit[a]=1;kalan.delete(a);
    for(let e=g.bas[a];e<g.bas[a+1];e++){const c=g.uc[e],t=dk[a]+g.dk[e];if(t<dk[c]){dk[c]=t;km[c]=km[a]+g.km[e];on[c]=a;let i=H.push(c)-1;K.push(t);while(i){const u=(i-1)>>1;if(K[u]<=t)break;H[i]=H[u];K[i]=K[u];i=u}H[i]=c;K[i]=t}}
  }
  return{dk,km,on};
}
/* Sıralama: önce süresine yetişen iş sayısı, sonra gecikme, sonra yol. T(i,j): dakika, i=-1 başlangıç. son[i]: bitmesi gereken dakika (şimdi 0), dolmuşsa 0 ya da altı.
   En iyi sıra elle denenebilecek kadar az durakta tam, çoğunda yerel aramayla bulunur; test ikisini karşılaştırır. */
function rotaSira(n,T,son,is){
  const puan=s=>{let t=0,p=0,o=-1;for(const i of s){const y=T(o,i);t+=y+is;p+=y;if(son[i]<=0)p+=t*.25;else if(t>son[i])p+=90+(t-son[i])*.8;o=i}return p};
  const iyi=s=>{let p=puan(s);for(let d=1;d;){d=0;
    for(let i=0;i<n;i++)for(let u=1;u<=3&&i+u<=n;u++)for(let j=0;j<=n-u;j++)for(const ters of[0,1]){if(j===i&&!ters||ters&&u<2)continue;const r=s.slice(),x=r.splice(i,u);if(ters)x.reverse();r.splice(j,0,...x);const q=puan(r);if(q<p-1e-6){p=q;s=r;d=1}}
    for(let i=0;i<n-1;i++)for(let j=i+2;j<=n;j++){const r=[...s.slice(0,i),...s.slice(i,j).reverse(),...s.slice(j)],q=puan(r);if(q<p-1e-6){p=q;s=r;d=1}}
  }return[p,s]};
  const A0=[...Array(n).keys()],yakin=b=>{const r=[],k=new Set(A0);let o=-1;if(b>=0){r.push(b);k.delete(b);o=b}while(k.size){let e=-1;for(const i of k)if(e<0||T(o,i)<T(o,e))e=i;r.push(e);k.delete(e);o=e}return r};
  let en=[Infinity,A0];for(const s of[[...A0].sort((a,b)=>son[a]-son[b]),yakin(-1),...A0.slice(0,8).map(yakin)]){const r=iyi(s);if(r[0]<en[0])en=r}
  return en[1];
}
const RT={g:null,D:new Map(),is:0,ben:null};
// Kullanıcının daha önce seçtiği iş süresi ve kapsam; seçme ekranı yoktur.
const rotaAy=()=>{const r=kay.al('ts-rota',{})||{};return{dk:[10,20,30,45].includes(r.dk)?r.dk:20,k:r.k==='hep'?'hep':'acil'}};
const sonAn=j=>j.se?Math.min(j.se,j.rs||j.se):Infinity;
// Mesai 08:00-20:00: gece bakılınca rota sabah 09:00'da başlar.
const rotaBas=()=>{const n=Date.now(),d=new Date(n),h=d.getHours();if(h>=8&&h<20)return n;if(h>=20)d.setDate(d.getDate()+1);d.setHours(9,0,0,0);return+d};
const yerNo=p=>{if(!RT.g||!p)return-1;return p.n??=agYakin(RT.g,p.x*20,p.y*20)};
// İki yer arası [dakika, km, düğümler]; ağ hazır değilse kuş uçuşundan tahmin
function rotaAra(a,b){
  if(!a||!b)return[0,0];const kus=Math.hypot(a.x-b.x,a.y-b.y)*BR*20,x=yerNo(a),y=yerNo(b),d=x>=0&&y>=0&&RT.D.get(x);
  if(!d||!(y in d.dk))return[kus*1.4/28*60,kus*1.4,null];
  const u=(p,n)=>Math.hypot(p.x*20-RT.g.X[n],p.y*20-RT.g.Y[n])*BR,ek=u(a,x)+u(b,y);return[d.dk[y]+ek*3,d.km[y]+ek,d.on];
}
let rotaYer=new Map();
const rotaNokta=j=>{const p=yer(j);if(!p)return null;const k=p.x.toFixed(2)+','+p.y.toFixed(2);let r=rotaYer.get(k);if(!r)rotaYer.set(k,r={x:p.x,y:p.y});return r};
// Sıradaki işler: önce süresine yetişen iş sayısı, sonra yolun kısalığı
function rotaBul(){
  const a=rotaAy(),bas=rotaBas(),s=new Date(bas);s.setDate(s.getDate()+1);s.setHours(10,0,0,0);
  const L=isler().filter(j=>rotaNokta(j)&&(a.k==='hep'||j.se&&j.se<=+s)).sort((x,y)=>(x.se||9e15)-(y.se||9e15)).slice(0,12);if(!L.length)return[];
  const N=L.map(rotaNokta),B=N.map(p=>RT.ben?rotaAra(RT.ben,p)[0]:0),M=N.map((p,i)=>N.map((q,j)=>i===j?0:rotaAra(p,q)[0]));
  return rotaSira(L.length,(i,j)=>i<0?B[j]:M[i][j],L.map(j=>(sonAn(j)-bas)/DK),a.dk).map(i=>L[i]);
}
// Ağ ve en kısa yollar arka planda, ekranı kilitlemeden hesaplanır; bir kez bulunan yol saklanır.
async function rotaHesap(){
  if(RT.is)return;RT.is=1;const nefes=()=>new Promise(r=>setTimeout(r));
  try{
    if(SK.v<2){if(!SK.v)sokakAl();for(let i=0;i<200&&SK.v===1;i++)await new Promise(r=>setTimeout(r,60));if(SK.v<2)return}
    if(!RT.g){await nefes();const L=[];for(const a in SK.k)for(const x of SK.k[a].split(';')){const n=x.slice(x.indexOf(':')+1).match(/-?\d+/g);if(!n||n.length<4)continue;const p=[[+n[0],+n[1]]];for(let q=2;q+1<n.length;q+=2)p.push([p[p.length-1][0]+ +n[q],p[p.length-1][1]+ +n[q+1]]);L.push({c:+x[0]||0,p})}await nefes();RT.g=agKur(L);await nefes()}
    const P=[RT.ben,...isler().map(rotaNokta)].filter(Boolean),N=[...new Set(P.map(yerNo))].filter(n=>n>=0);
    for(const n of N){const e=RT.D.get(n);if(e&&N.every(m=>m in e.dk))continue;const r=agAra(RT.g,n,N),dk={},km={};for(const m of N)if(r.dk[m]<1e9){dk[m]=r.dk[m];km[m]=r.km[m]}else{dk[m]=60;km[m]=30}RT.D.set(n,{dk,km,on:r.on});await nefes()}
    if(RT.D.size>60)for(const n of RT.D.keys())if(!N.includes(n))RT.D.delete(n);
  }finally{RT.is=0}
}
/* ---- telefon: yapıttaki bilgileri canlı dinler ---- */
// Canlı bağlantı sessizce kopabiliyor: hata verince ve sayfa uzun aradan sonra açılınca yeniden kurulur.
function dinle(ad,f,hata){
  let b=null,z=0,sira=0,son=Date.now();
  const kop=e=>{hata?.(e);clearTimeout(z);z=setTimeout(bagla,15000)};
  function bagla(){
    clearTimeout(z);const n=++sira;try{b?.()}catch{}b=null;
    try{b=db.collection(ad).onSnapshot(s=>{if(n===sira){son=Date.now();f(s)}},e=>{if(n===sira)kop(e)})}catch(e){kop(e)}
  }
  const gor=()=>{if(!document.hidden&&Date.now()-son>12e4){son=Date.now();bagla()}};
  document.addEventListener('visibilitychange',gor);bagla();
  return()=>{sira++;clearTimeout(z);document.removeEventListener('visibilitychange',gor);try{b?.()}catch{}};
}
function telefon(){
  let koptu=0;
  const z=setTimeout(()=>{if(hal==='bekle'){hal='yok';ciz()}},10000);
  if(!db){clearTimeout(z);hal='yok';return ciz()}
  const birakA=ayarDinle(),birak=dinle('panel',s=>{
    if(!s.docs.length&&s.metadata?.fromCache)return;
    clearTimeout(z);const n={};s.docs.forEach(d=>n[d.id]=d.data());
    if(n.ozet?.ornek)n.ozet=ornek(n.ozet);
    V=n;kapAyikla();yerIsle();
    if(WEB?.bildirimNo&&V.ozet){
      const no=WEB.bildirimNo;WEB.bildirimNo='';
      const j=isler().find(x=>String(x.no).replace(/^0+/,'')===no.replace(/^0+/,''));
      if(G.length===1&&G[0][0]==='panel')G.push(['is',j?.no||no]);
    }
    koptu=0;hal=n.ozet?'var':'bos';ciz();if(!$('#yp').hidden)ypCiz();if(V.ozet){gelenIs();kalYolla();clearTimeout(ynZ);ynZ=setTimeout(yenilikAc,1500)}if(V.ozet&&bekleyenY){const y=bekleyenY;bekleyenY=0;scrollTo(0,y)}
  },()=>{clearTimeout(z);if(!V.ozet){hal='yok';ciz()}else if(!koptu){koptu=1;bildir('Bağlantı koptu, yeniden bağlanılıyor')}});
  const birakI=dinle('islem',s=>{
    const n={};s.docs.forEach(d=>n[d.id]=d.data());
    if(n.durum?.d!==IS.durum?.d)isBas=null;
    const yb=yerSon;IS=n;islemGeldi();yerIsle();kalYolla();isSon=islemNe()?.d;yerSon=yerIz();stokGeldi();rdGeldi();adresGeldi();sorguGeldi();if(V.ozet)yb!==yerSon?yerCiz():islemEkran()&&ciz();
  });
  // Kalan süre ve tazelik yazısı; ekran yeniden çizilmez, yalnız yazılar değişir.
  setInterval(()=>{
    if(document.hidden||!V.ozet)return;
    const t=$('#taze');if(t)t.innerHTML=tazelik();if($('#bl').hidden)zilYaz();
    if(islemNe()?.d!==isSon&&islemEkran()){isSon=islemNe()?.d;return ciz()}
    if(yerIz()!==yerSon){yerSon=yerIz();return yerCiz()}
    for(const k of document.querySelectorAll('#gor [data-kalan]')){const j=bul(k.dataset.kalan);if(j&&j.se>Date.now())k.outerHTML=kalanH(j);else if(j&&k.innerText.trim()!=='Doldu'){ciz();break}}
    for(const k of document.querySelectorAll('#gor [data-sk]')){const j=bul(k.dataset.sk),h=j&&slaKisa(j);if(h&&k.outerHTML!==h)k.outerHTML=h}
  },20000);
  // Web paneli açıkken bankanın yanından geçilirse bekleyen gerialım söylenir (nav.js)
  const gozle=()=>{if(V.ozet&&navVar())navi().gozle()};setTimeout(gozle,2500);setInterval(gozle,20000);setInterval(kisaSure,15000);document.addEventListener('visibilitychange',gozle);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)gezYaz();else if(!document.hidden&&V.ozet&&G[G.length-1][0]!=='harita')ciz()});
  return()=>{birak();birakA();birakI()};
}

/* ---- Mac: panel.json'u okur, değişen kısmı yapıta yazar. Telefonun tek cihazlık isteğini islem/istek.json'a koyar,
   TEKNOSER uygulamasının islem/durum.json'daki cevabını geri yazar. Gelen metin burada hiç HTML'e konmaz. ---- */
const KLS='~/Library/Application Support/TEKNOSER/',DOSYA=KLS+'panel.json';
function kopru(m){
  $('#app').hidden=$('#nav').hidden=true;$('#kopru').hidden=false;
  const dur=t=>{$('#kdur').textContent=t},son={};let acik=false,mesgul=false,soruyor=false,vazgecti=false,nabiz=0,halM='',zaman=0,n=0;
  async function tur(){
    if(!acik||mesgul)return;mesgul=true;
    try{
      const p=JSON.parse(await m.fs.readFile(DOSYA,'utf8'));
      if(p?.v!==1)throw Error('BICIM');
      const D={ozet:{v:1,say:p.say,isler:p.isler,kapanan:p.kapanan,hafta:p.hafta,eksik:p.eksik,oran:p.oran??null,dag:p.dag??null},stok:{v:1,sim:p.sim,simt:p.simt,stok:p.stok,env:p.env??null,depolar:p.depolar??null}};
      for(const k in D){const s=JSON.stringify(D[k]);if(s!==son[k]&&acik){await db.doc('panel/'+k).set(D[k]);son[k]=s}}
      // Mac'in işlem yapmaya hazır olup olmadığı da gider; telefonda nedeni yazar (10 islem.swift hal.json).
      const h=await m.fs.readFile(KLS+'islem/hal.json','utf8').then(JSON.parse).catch(()=>null),hm=!h?'eski':Date.now()-h.t>18e4?'yok':h.acik?'hazir':'kapali';
      if(acik&&(p.t-nabiz>=4*DK||hm!==halM)){await db.doc('panel/nabiz').set({t:p.t,m:hm});nabiz=p.t;halM=hm;zaman=Date.now()}
      if(acik)dur(Date.now()-p.t>20*DK?`TEKNOSER uygulaması ${once(p.t)} yazdı. Uygulama açık mı?`:`Gönderiliyor. Son gönderim ${saat(zaman||Date.now())}.`);
    }catch(e){
      if(!acik)return;
      const c=String(e?.message||e);
      // EPERM iki anlama gelir: izin verilmedi ya da Claude uygulaması daha hazır değil. İkincisinde beklenir.
      const izin=/^EPERM/.test(c)?await m.permissions.state('full-access').catch(()=>'unavailable'):'';
      if(izin==='denied'||izin==='prompt'||/^ENOTSUP/.test(c)){acik=false;dugme();setTimeout(basla)}
      else dur(izin?'Claude uygulaması hazırlanıyor, yeniden denenecek.':/^ENOENT/.test(c)?"Mac'teki özet dosyası yok. TEKNOSER uygulamasını aç, bir dakika bekle.":/BICIM|JSON/.test(c)?'Özet dosyası okunamadı, bir sonraki turda yeniden denenecek.':'Gönderilemedi, yeniden denenecek. ('+c.slice(0,60)+')');
    }finally{mesgul=false}
  }
  // Telefondan gelen istek: yalnız bilinen alanlar, yalnız taze olan ve yalnız gönderim açıkken dosyaya yazılır.
  let ist=null,sonIst='',sonDur='',mesgulI=false,durma=0,sorgu=0,bagS=0;
  const temizIs=q=>{
    if(!q||q.v!==1||!/^[a-z0-9-]{8,40}$/.test(q.id)||!['gonder','tur','dene','randevu','nedenler','kapat','sorunlar','depolar','yer','adres','stok','seri','giden','gelen','pos','posal'].includes(q.is)||!(Math.abs(Date.now()-q.t)<9e5))return null;
    const r={v:1,id:q.id,t:+q.t,is:q.is};for(const k of['sn','kod','tur','yeni','depo','isno','neden','sonuc','ariza','gun','saat','onay','no','sec','seri','banka'])if(typeof q[k]==='string'&&q[k])r[k]=q[k].slice(0,k==='depo'||k==='neden'||k==='ariza'?80:60);if(['adres','yer'].includes(q.is)&&typeof q.adres==='string'&&q.adres.trim())r.adres=q.adres.slice(0,100);if(['gonder','tur'].includes(q.is)&&Array.isArray(q.L)&&q.L.length>1&&q.L.length<=40&&q.L.every(x=>Array.isArray(x)&&x.length===3&&x.every(z=>typeof z==='string'&&z)))r.L=q.L.map(x=>x.map(z=>z.slice(0,60)));if(typeof q.cevap==='boolean')r.cevap=q.cevap;return r;
  };
  async function islemTur(){
    if(!acik||mesgulI||!ist)return;mesgulI=true;const q=ist;
    try{
      const s=JSON.stringify(q);
      if(s!==sonIst){await m.fs.writeFile(KLS+'islem/istek.tmp',s);await m.fs.rename(KLS+'islem/istek.tmp',KLS+'islem/istek.json');sonIst=s;durma=0}
      const d=JSON.parse(await m.fs.readFile(KLS+'islem/durum.json','utf8').catch(e=>{if(/^ENOENT/.test(String(e?.message||e)))return'null';throw e})),j=JSON.stringify(d);
      if(d?.id===q.id&&j!==sonDur&&acik){await db.doc('islem/durum').set(d);sonDur=j}
      if(d?.id===q.id&&d.d==='bitti'&&++durma>3)ist=null;
    }catch(e){
      if(/^ENOENT/.test(String(e?.message||e))){ist=null;await db.doc('islem/durum').set({v:1,id:q.id,t:Date.now(),d:'bitti',k:'hata',m:"Mac'teki TEKNOSER uygulaması eski sürümde. Kapatıp yeniden aç."}).catch(()=>{})}
    }finally{mesgulI=false}
  }
  const istGeldi=(istek,durum)=>{const q=temizIs(istek);if(q&&!(durum?.id===q.id&&durum.d==='bitti')&&JSON.stringify(q)!==JSON.stringify(ist)){if(q.id!==ist?.id)durma=0;ist=q;islemTur()}};
  dinle('islem',s=>{const n={};s.docs.forEach(d=>n[d.id]=d.data());istGeldi(n.istek,n.durum)});
  // Canlı bağlantı haber vermese de istek kaçmasın: açıkken altı saniyede bir kayda ayrıca bakılır.
  async function yokla(){
    if(!acik||sorgu)return;sorgu=1;
    try{const[i,d]=await Promise.all([db.doc('islem/istek').get(),db.doc('islem/durum').get()]);istGeldi(i.exists?i.data():null,d.exists?d.data():null);bagS=0}
    catch(e){if(++bagS===5)dur('Telefondan istek alınamıyor, yeniden denenecek. ('+String(e?.message||e).slice(0,60)+')')}
    finally{sorgu=0}
  }
  setInterval(yokla,6000);
  setInterval(islemTur,1500);
  // Kullanıcı durdurmadıkça düğme çıkmaz (kullanıcı isteği, 2026-12-25).
  const durdu=()=>!!kay.al('ts-dur',0);
  const dugme=()=>{const k=$('#kbas');k.hidden=acik||!(durdu()||vazgecti);k.textContent=durdu()?'Yeniden başlat':'İzin sorusunu aç';$('#kopru details').hidden=durdu();if(acik)$('#kizin').hidden=true};
  function ac(){
    acik=true;vazgecti=false;dugme();dur('Başlıyor');tur();
    // Menü çubuğundaki T sayesinde pencere kapatılınca da göndermeye devam eder.
    m.tray?.set({title:'T',toolTip:'Telefon paneline gönderiyor',menu:[{label:'Pencereyi göster',click:()=>m.window.show()}]}).catch(()=>{});
  }
  // Kendiliğinden başlar. İzin yoksa Mac'in kendi sorusunu açtırır; soru kapatılırsa her turda yeniden sormaz.
  async function basla(){
    if(acik||soruyor||vazgecti||durdu())return;soruyor=true;
    try{
      let s=await m.permissions.state('full-access').catch(()=>'unavailable');
      if(s==='prompt'){
        dur('Mac izin soruyor. İzin verince gönderim kendiliğinden başlar.');
        try{s=(await m.permissions.request(['full-access']))['full-access'];vazgecti=s==='prompt'}
        catch(e){if(/^ENOTSUP/.test(String(e?.message||e)))return dur('Bu pencereyi aç, Mac izin soracak.');vazgecti=true}
      }
      if(durdu())return;
      $('#kizin').hidden=s!=='denied';
      if(s==='granted')return ac();
      dur(s==='denied'?'İzin verilmemiş. İzin penceresini açıp tam erişime izin ver.':vazgecti?'İzin verilmeden gönderim başlayamaz.':'Claude uygulaması hazırlanıyor, yeniden denenecek.');
      if(s==='unavailable'&&n++<40)setTimeout(basla,3000);
    }finally{soruyor=false;dugme()}
  }
  const kapat=()=>{acik=false;kay.yaz('ts-dur',1);dugme();$('#kizin').hidden=true;dur('Durduruldu. Telefonda son gönderilen bilgiler duruyor.')};
  $('#kson').onclick=kapat;
  $('#kbas').onclick=()=>{kay.yaz('ts-dur',0);vazgecti=false;dugme();basla()};
  $('#ksil').onclick=async()=>{
    kapat();while(mesgul||mesgulI)await new Promise(r=>setTimeout(r,100));
    try{for(const k of['panel/ozet','panel/stok','panel/nabiz','ayar/okundu','islem/istek','islem/durum'])await db.doc(k).delete();ist=null;sonIst=sonDur='';for(const k in son)delete son[k];nabiz=0;dur('Durduruldu, gönderilen bilgiler yapıttan silindi.')}catch{dur('Silinemedi. İnterneti kontrol edip yeniden dene.')}
  };
  setInterval(()=>acik?tur():basla(),20000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)basla()});
  $('#kizin').onclick=async()=>{try{await m.permissions.manage();basla()}catch{dur('İzin penceresi açılamadı. Uygulamanın menüsünden İzinler bölümüne bak.')}};
  basla();
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#17191d';x.beginPath();x.roundRect(12,12,232,232,54);x.fill();x.fillStyle='#98e4c5';x.beginPath();x.roundRect(66,70,124,32,9);x.roundRect(112,70,32,124,9);x.fill();
  m.app?.dock?.setIcon(c.toDataURL('image/png')).catch(()=>{});
}
async function macKarti(m){
  const s=await m.install.state();if(s==='unavailable')return;
  const k=$('#mac');k.innerHTML=`<div class="c" style="margin-bottom:10px"><span class="w">${s==='installed'?"Bu Mac'te yüklü":"Bu Mac'i bağla"}</span><p class="l" style="margin:3px 0 10px">${s==='installed'?'Bilgileri yüklediğin uygulama kendiliğinden gönderir.':'Uygulama olarak yükle; Mac izin sorar, izin verince bilgiler kendiliğinden gönderilir.'}</p><button class="btn p">${s==='installed'?'Uygulamayı aç':'Uygulama olarak yükle'}</button></div>`;
  k.querySelector('button').onclick=async()=>{try{const r=await m.install[s==='installed'?'open':'request']();if(r==='installed')macKarti(m);else if(r!=='cancelled'&&r!=='opened')bildir('Yüklenemedi. Sayfanın menüsünden Uygulama olarak yükle seçeneğini dene.')}catch{bildir('Bu pencereden yüklenemedi')}};
}

A=ayarSuz(kay.al('ts-panel-ayar',null));uygula();$('[data-blk]').innerHTML=I('x');$('[data-mx]').innerHTML=I('x');
{const k={malzeme:'stok'}[location.hash.slice(1)]||location.hash.slice(1);if(!WEB?.widget&&!gezOku(k)&&k!=='panel'&&k!=='is'&&Object.hasOwn(E,k))G=[['panel'],[k]]}
ciz();
(async()=>{
  const al=k=>self.claude?.use?Promise.resolve(self.claude.use(k)).catch(()=>null):Promise.resolve(null);
  const veri=al('db'),mac=al('desktop');
  const uyg=async m=>{db=await veri;if(!m?.fs||!db)return false;kopru(m);return true};
  // Mac uygulamasında iş bilgisi hiç çizilmez. Yanıt gecikirse telefon beklemesin.
  if(await uyg(await Promise.race([mac,new Promise(r=>setTimeout(r,3000,null))])))return;
  const birak=telefon();
  const m=await mac;if(await uyg(m)){birak?.();V={};$('#gor').innerHTML='';return}
  if(m?.install)macKarti(m).catch(()=>{});
})();
}
