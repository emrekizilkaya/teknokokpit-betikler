// ==UserScript==
// @name         TEKNOSER - Yandex listelerine kaydet
// @namespace    teknodesk-aktar
// @version      5.59.202612211512
// @updateURL    https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/07-yandex.user.js
// @downloadURL  https://raw.githubusercontent.com/emrekizilkaya/teknokokpit-betikler/main/07-yandex.user.js
// @description  Açılan iş kartından Yandex listesine yer ve işyeri notu ekler.
// @match        https://teknodesk.teknosergroup.com/*
// @match        https://yandex.com.tr/maps/*
// @match        https://www.yandex.com.tr/maps/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_openInTab
// @inject-into  content
// @noframes
// @run-at       document-start
// ==/UserScript==

(() => {
  'use strict';
  const lists=['KURULUM','ARIZA','GERİALİM VE PROJE','YUKSEK ONCELİKLİ','ZRT ve FNS','Favoriler'];
  const norm=x=>String(x||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
  const key=x=>norm(x).replace(/ /g,'');
  const text=e=>(e?.textContent||'').trim();
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const ttl=5*60*1000;
  const addresses=['/maps/org/denizbank/1311872975','/maps/org/garanti_bbva/5744525634'];
  const style='font:600 14px system-ui;color:#adf6df;background:#1d3333;border:1px solid #507f74;border-radius:11px;padding:10px;box-sizing:border-box;';
  const contact=s=>/(?:\d[ .()-]*){10}|@|\b(?:gsm|tel|telefon|yetkili|cep)\d*\b/i.test(s);
  // --- Akıllı eşleştirme (Claude, 2026-12-21): adres temizleme ve puanlama; işyeri adı eşleşmesi ---
  const canon=s=>' '+norm(s).replace(/([a-z0-9]{3,}?)(sokagi|sokak|caddesi|cadde|cad)\b/g,'$1 $2')
    .replace(/\b(mahallesi|mahalle|mh)\b/g,'mah').replace(/\b(sokagi|sokak|sk)\b/g,'sok').replace(/\b(caddesi|cadde|cd)\b/g,'cad')
    .replace(/\b(bulvari|blv)\b/g,'bulv').replace(/\b(numara|kapi)\b/g,'no').replace(/\s+/g,' ').trim()+' ';
  function parts(s){
    const c=canon(s),mh=(c.match(/ ([a-z0-9]+) mah /)||[])[1]||'';
    let seg=c;const i=seg.lastIndexOf(' mah ');if(i>=0)seg=seg.slice(i+4);
    let st=seg.match(/((?:[a-z0-9]+ ){0,3}[a-z0-9]+) (sok|cad|bulv) /);
    if(!st){seg=c.replace(/ [a-z0-9]+ mah /g,' ');st=seg.match(/((?:[a-z0-9]+ ){0,3}[a-z0-9]+) (sok|cad|bulv) /);}
    const street=st?st[1].replace(/ /g,''):'';
    const rest=st?seg.slice(seg.indexOf(st[0])+st[0].length-1):seg;
    const d=(rest.match(/ no ?(\d+)/)||rest.match(/^ ?(\d+)/)||[])[1]||'';
    const raw=(rest.match(/ no ?([\d ]{1,6}\d)/)||rest.match(/^ ?([\d ]{1,6}\d)/)||[])[1]||'';
    return {mh,street,door:d,doorRaw:raw.replace(/ /g,'')};
  }
  // Puan: mahalle 1, sokak/cadde 2, kapı no tam 2 / yakın (156↔"1 56", 156↔56) 1. full: sokak + tam kapı + (mahalle tutuyor ya da bir tarafta yok).
  function addrScore(jobAdr,cand){
    const a=parts(jobAdr),b=parts(cand);let sc=0;
    const mhOk=!a.mh||!b.mh||a.mh===b.mh;if(a.mh&&a.mh===b.mh)sc+=1;
    const stOk=!!a.street&&!!b.street&&(a.street===b.street||(Math.min(a.street.length,b.street.length)>=5&&(a.street.includes(b.street)||b.street.includes(a.street))));
    if(stOk)sc+=2;
    let door=0;if(a.door&&b.door){if(a.door===b.door)door=2;else if(a.doorRaw===b.door||a.door.endsWith(b.door)||b.door.endsWith(a.door))door=1;}
    sc+=door;
    const why=[a.mh&&b.mh&&a.mh!==b.mh?'mahalle farklı':'',stOk?'':'cadde/sokak tutmadı',door===2?'':(b.door?'kapı no farklı':'kapı no yok')].filter(Boolean).join(', ');
    return {sc,full:stOk&&door===2&&mhOk,stOk,mhOk,noDoor:!b.door,why};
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
  // Bark (anahtar teknodesk'te localStorage 'ts-bark'; 01 ile aynı). GET + no-referrer.
  function bark(title,body,url){try{const k=localStorage.getItem('ts-bark');if(!k)return;const i=new Image();i.referrerPolicy='no-referrer';
    i.src='https://api.day.app/'+encodeURIComponent(k)+'/'+encodeURIComponent(title)+'/'+encodeURIComponent(body||' ')+'?group=TEKNOSER'+(url?'&url='+encodeURIComponent(url):'');}catch{}}
  function choose(card){
    const type=key(text(card.querySelector('.tbar .tb')));
    if(card.classList.contains('onc'))return lists[3];
    if(card.querySelector('.tbar .pj'))return lists[5];
    if(type.includes('ariza')||type.includes('degisim'))return lists[1];
    if(type.includes('gerialim'))return lists[2];
    return type.includes('kurulum')?lists[0]:'';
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
  function sendJob(data,done){
    const {q,org}=data;
    const id='tsY'+crypto.randomUUID(),until=Date.now()+ttl;
    const url='https://yandex.com.tr'+(org||'/maps/?text='+encodeURIComponent(q));
    GM_setValue(id,{until,...data});
    let tab=null;
    const clear=(message,extra)=>{clearInterval(timer);GM_deleteValue(id);
      if(data.automatic)setTimeout(()=>{try{tab?.close?.()}catch{}},4000);done(message,extra)};
    const timer=setInterval(()=>{
      const answer=GM_getValue(id);
      if(answer?.result)clear(answer.result,answer.extra);
      else if(!answer||Date.now()>until)clear('Süre doldu · Yandex’i kontrol et');
    },1000);
    try{tab=GM_openInTab(url+'#'+id,{active:!data.automatic,insert:true})}catch{clear('Yandex açılamadı · Tekrar dene')}
  }
  const autoKey='tsY-auto',seenKey='tsY-recent';
  // Açıklamada "adres:" yazmadan geçen başka ilçe ya da başka cadde/sokak (yarım yamalak yazılsa da) — uyarı içindir, haritayı değiştirmez.
  function tsNoteHint(adr,ilce,ac){
    var note=String(ac||'');if(!note)return null;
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
  function candidate(o){
    if(!o||o.st!=='open'||!o.isy||(!o.adr&&!o.ac))return;
    // Açıklamada kayıtlı adresten farklı "güncel adres" varsa o kullanılır (kartın üstündeki "Farklı adres").
    const type=key(o.tip),q=String(noteAdr(o.adr,o.ac)||o.adr||'').trim(),name=String(o.isy).trim();
    const a=norm(q),district=norm(o.ilce),note=norm(o.ac);
    // Yandex'e yalnız adres ve işyeri adı gider; iletişim bilgisi içerenler gönderilmez.
    if(!name||!q||q.length<8||name.length>120||q.length>250||contact(q+' '+name))return;
    if((district&&!district.includes('arnavutkoy'))||(!district&&!a.includes('arnavutkoy')))return;
    if(/banka|sube/.test(type)||/\b(?:sube\w*|bankadan|iptal)\b/.test(note))return;
    const list=type.includes('kurulum')&&/^(fns|zrt)\b/.test(norm(o.mus))?lists[3]:
      // Projeli işler yalnız sarı Favoriler'e; Değişim ARIZA'ya.
      o.pr?lists[5]:type.includes('ariza')||type.includes('degisim')?lists[1]:type.includes('gerialim')?lists[2]:type.includes('kurulum')?lists[0]:'';
    const hint=noteAdr(o.adr,o.ac)?null:tsNoteHint(o.adr,o.ilce,o.ac);
    if(list)return {q:q+(a.includes('arnavutkoy')?'':' Arnavutköy İstanbul'),name,list,automatic:true,smart:true,hint};
  }
  // Otomatik eklenmeyen işin nedeni (iPhone bildirimi için).
  function skipWhy(o){
    if(!o)return 'iş listede bulunamadı';
    if(o.st!=='open')return '';
    const type=key(o.tip),q=String(noteAdr(o.adr,o.ac)||o.adr||'').trim(),district=norm(o.ilce);
    if(!o.isy||!q||q.length<8)return 'adres eksik';
    if(contact(q+' '+o.isy))return 'adreste telefon/iletişim var';
    if((district&&!district.includes('arnavutkoy'))||(!district&&!norm(q).includes('arnavutkoy')))return 'Arnavutköy dışı'+(o.ilce?' ('+o.ilce+')':'');
    if(/banka|sube/.test(type)||/\b(?:sube\w*|bankadan|iptal)\b/.test(norm(o.ac)))return 'banka şubesi/iptal';
    return (o.tip||'bu iş türü')+' için liste yok';
  }
  function setupAuto(){
    const pending=new Set();
    let busy=false,status='';
    // Toplu gelen işlerin sonucu tek iPhone bildiriminde toplanır.
    let report=[];
    const enabled=()=>GM_getValue(autoKey,false)===true&&sessionStorage.getItem('tdk_tab_mode_557')!=='off';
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
      if(topic&&notify){bark('📦 TEKNOSER · Yeni iş (TEST)',job.name+' · '+job.q);push='Bildirim gönderildi';}
      status=push+' · Yandex bekleniyor';show();
      smartSend(job).then(result=>{status=push+' · '+result;show()});
    }
    function show(){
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
          if(on&&!confirm('Yeni işlerin adres ve işyeri adını Yandex listelerine otomatik gönder? Şube, iletişim bilgisi veya belirsiz adres içeren işler elle kontrol edilir.'))return;
          GM_setValue(autoKey,on);if(!on)pending.clear();
          status='';show();
        };
        list.before(b);
      }
      const title='Yandex otomatik · '+(enabled()?'Açık':'Kapalı')+(status?' · '+status:'');
      if(text(b)!==title)b.textContent=title;
    }
    async function drain(){
      if(busy)return;
      busy=true;report=[];
      try{
        while(pending.size&&enabled()&&frame()){
          const no=pending.values().next().value;pending.delete(no);
          const now=Date.now(),seen=GM_getValue(seenKey,{});
          for(const k in seen)if(now-seen[k]>30*86400000)delete seen[k];
          if(seen[no])continue;
          const orders=JSON.parse(localStorage.getItem('isemri_v1')||'{}');
          const ord=Object.values(orders).find(o=>String(o?.no).trim()===no),job=candidate(ord);
          if(!job){const why=skipWhy(ord);if(why)report.push({ok:false,line:'⛔ '+String(ord?.isy||no).trim()+' · '+why});status='Karttan kontrol et';show();continue}
          seen[no]=now;GM_setValue(seenKey,seen);
          // Açıklamada başka ilçe/cadde geçiyorsa tahmin etme: eklemeden Bark ile sor.
          if(job.hint){const t=job.hint.txt+(job.hint.ilce?' '+job.hint.ilce:'');report.push({ok:false,line:'⚠️ '+job.name+' · açıklamada farklı adres: '+t});status='Farklı adres olabilir · elle ekle';show();continue}
          status='Gönderiliyor';show();
          status=await smartSend(job);
          if(status.startsWith('✓'))report.push({ok:true,line:'✅ '+job.name+' → '+job.list+(/not eklenmedi|not doğrulanamadı|notu elle/.test(status)?' (not yok)':'')});
          if(!status.startsWith('✓')){
            if(!/şüpheli|Farklı adres/i.test(status))report.push({ok:false,line:'⛔ '+job.name+' · '+status});
            const saved=GM_getValue(seenKey,{});delete saved[no];GM_setValue(seenKey,saved);
          }
          show();
        }
      }catch{status='Karttan kontrol et';show()}finally{
        busy=false;pending.clear();
        if(report.length){
          const ok=report.filter(r=>r.ok).length,bad=report.length-ok;
          bark('🗺️ Yandex · '+(ok?ok+' iş eklendi':'eklenemedi')+(ok&&bad?' · '+bad+' elle':''),report.map(r=>r.line).join('\n'),'https://yandex.com.tr/maps/?bookmarks=true');
          report=[];
        }
      }
    }
    // 1) İşyeri adıyla ara, adres tutarsa işyerini kaydet. 2) Adresle ara, puanla, açık ara önde olanı kaydet.
    // 3) Emin değilse tahmin etme: sokağa pin koy, Bark ile "adres şüpheli" ve adayları bildir. Hiç sonuç yoksa Bark ile haber ver.
    const send=data=>new Promise(resolve=>sendJob(data,(message,extra)=>resolve({message,extra})));
    async function smartSend(job){
      if(!job.smart)return (await send(job)).message;
      const r1=await send({...job,mode:'org',addr:job.q,q:job.name+' Arnavutköy'});
      if(r1.message.startsWith('✓'))return r1.message+' · işyeri';
      if(!enabled())return 'Durduruldu';
      const r2=await send({...job,mode:'addr'});
      if(r2.message.startsWith('✓'))return r2.message;
      const x=r2.extra||{},link='https://yandex.com.tr/maps/?text='+encodeURIComponent(job.q);
      if(x.suspect&&x.streetQ&&enabled()){
        const r3=await send({...job,mode:'street',q:x.streetQ,name:job.name+' · adres şüpheli'});
        report.push({ok:false,line:'⚠️ '+job.name+' · adres şüpheli'+(x.why?' ('+x.why+')':'')+(r3.message.startsWith('✓')?' · sokağa pin kondu':'')});
        return r3.message.startsWith('✓')?'Sokağa pin kondu · adres şüpheli':'Adres şüpheli · Yandex’i kontrol et';
      }
      return r2.message;
    }
    document.addEventListener('ts-new-jobs',ev=>{
      if(!enabled()||!frame()||typeof ev.detail!=='string')return;
      try{
        const ids=JSON.parse(ev.detail);
        if(!Array.isArray(ids)||ids.length>15)return;
        const known=JSON.parse(localStorage.getItem('ts-known-jobs')||'{}');
        for(const no of ids)if(/^\d{1,30}$/.test(no)&&Math.abs(Date.now()-known[no])<60000)pending.add(String(no));
        drain();
      }catch{}
    });
    // Kapanan işleri izle: açıkken listesiyle kaydedilir; 30 dk boyunca açık listede görünmezse Yandex kaydı silinir.
    const watchKey='tsY-watch';
    async function sweep(){
      if(busy||!enabled()||!frame())return;
      let orders;try{orders=JSON.parse(localStorage.getItem('isemri_v1')||'{}')}catch{return}
      const open=Object.values(orders).filter(o=>o&&o.no&&o.st==='open');
      if(!open.length)return;
      const now=Date.now(),watch=GM_getValue(watchKey,{}),names=new Set(open.map(o=>key(o.isy)));
      for(const o of open){const c=candidate(o),no=String(o.no).trim();if(c)watch[no]={name:c.name,list:c.list,last:now,tries:watch[no]?.tries||0};else if(watch[no])watch[no].last=now;}
      const gone=[];
      for(const no in watch){
        const w=watch[no];
        if(w.last===now)continue;
        if(now-w.last>7*86400000||w.tries>=2){delete watch[no];continue}
        if(now-w.last>=30*60000&&!names.has(key(w.name)))gone.push([no,w]);
      }
      GM_setValue(watchKey,watch);
      if(!gone.length)return;
      busy=true;report=[];
      try{
        for(const [no,w] of gone){
          if(!enabled())break;
          status='Kapanan iş siliniyor';show();
          const r=await send({q:'',org:'/maps/107759/arnavutkoy/?bookmarks=true&mode=bookmarks',mode:'remove',name:w.name,list:w.list,automatic:true});
          const cur=GM_getValue(watchKey,{});
          if(r.message.startsWith('✓')){report.push({ok:true,line:'🗑️ '+w.name+' · '+r.message.replace(/^✓ /,'')});delete cur[no];}
          else if(r.message==='Kayıt bulunamadı')delete cur[no];
          else{if(cur[no])cur[no].tries=(cur[no].tries||0)+1;report.push({ok:false,line:'⛔ '+w.name+' silinemedi · '+r.message});}
          GM_setValue(watchKey,cur);
        }
      }finally{
        busy=false;status='';show();
        if(report.length){bark('🗑️ Yandex · kapanan işler',report.map(r=>r.line).join('\n'));report=[];}
      }
    }
    setTimeout(sweep,20000);setInterval(sweep,5*60000);
    return show;
  }
  function install(){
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

  // Yalnızca bu betiğin açtığı sekme, tek kullanımlık işlem anahtarıyla çalışır.
  const id=location.hash.slice(1);
  if(!/^tsY[0-9a-f-]{36}$/.test(id))return;
  const job=GM_getValue(id);
  if(!job||job.until<Date.now()||!lists.includes(job.list)||!job.name)return;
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
  let stopped=false,trusted=false;
  function finish(result,extra){
    if(stopped)return;
    stopped=true;GM_setValue(id,extra?{result,extra}:{result});setTimeout(()=>GM_deleteValue(id),60000);
    panel.replaceChildren(result);
    const close=document.createElement('button');close.textContent='Kapat';close.style.cssText=style+'margin-left:8px';
    close.onclick=()=>panel.remove();panel.append(close);
  }
  function check(){
    if(stopped||Date.now()>job.until||!GM_getValue(id)||(job.automatic&&!GM_getValue(autoKey,false)))throw Error('Aktarım durdu');
  }
  async function wait(fn,ms=10000){
    const end=Date.now()+ms;
    do{check();const el=fn();if(el)return el;await pause(250)}while(Date.now()<end);
    return null;
  }
  async function click(el){check();el.click();await pause(450)}
  const heading=()=>all('h1,[role="heading"][aria-level="1"],.card-title-view__title').find(e=>text(e));
  const street=s=>norm(s).replace(/\b(sokagi|sokak|sk)\b/g,'sok').replace(/\b(caddesi|cadde|cd)\b/g,'cad').replace(/\b(mahallesi|mh)\b/g,'mah');
  function matches(title,full){
    if(job.org)return location.pathname.split('/').includes(job.org.split('/').pop())&&
      key(title).includes(job.org.includes('denizbank')?'denizbank':'garanti');
    const t=street(title),q=street(job.q);
    const m=t.match(/^(.+? (?:sok|cad|bulvari|blv)) (?:no )?(\d+ ?[a-z]?)$/);
    if(!m||!norm(full).includes('arnavutkoy'))return false;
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
    if(rows.length!==1)return;
    const row=rows[0];
    if(!job.org&&!trusted&&/\bno ?\d/.test(norm(title))&&!matches(title,text(row)))return;
    return row;
  }
  // Kapanan iş: notu işyeri adı olan kaydı listeden siler. Önce işin listesi, bulunamazsa diğer listeler.
  async function removeRun(){
    const order=[job.list,...lists.filter(l=>l!==job.list)];
    const rowsWith=()=>all('.bookmark-snippet-view').filter(r=>!r.querySelector('textarea')&&key(text(r.querySelector('.bookmark-snippet-view__comment')))===key(job.name));
    for(const list of order){
      msg.textContent='Kapanan iş siliniyor · '+job.name+' · '+list;
      const open=await wait(()=>all('h1,h2,h3,[role="heading"]').some(h=>key(text(h))===key(list))||exact(list),8000);
      if(!open)continue;
      if(!all('h1,h2,h3,[role="heading"]').some(h=>key(text(h))===key(list))){
        await click(exact(list));
        if(!await wait(()=>all('h1,h2,h3,[role="heading"]').some(h=>key(text(h))===key(list)),8000))continue;
      }
      await pause(1500);
      const hits=rowsWith();
      if(hits.length===1){
        const row=hits[0],more=find('Daha fazla',row);
        if(!more)return finish('Silinemedi · menü yok');
        await click(more);
        const del=await wait(()=>all('[role="menuitem"]').find(e=>key(text(e))==='sil'),3000);
        if(!del)return finish('Silinemedi · Sil yok');
        await click(del);
        const confirm=await wait(()=>all('[role="dialog"] button,[class*="dialog"] button,[class*="modal"] button').find(b=>/^(sil|evet|tamam)$/.test(key(text(b)))),1500);
        if(confirm)await click(confirm);
        const gone=await wait(()=>!row.isConnected||!rowsWith().length,6000);
        return finish(gone?'✓ Silindi · '+list:'Silme doğrulanamadı · '+list);
      }
      if(hits.length>1)return finish('Aynı notla birden çok kayıt · elle sil');
      history.back();await pause(1200);
    }
    finish('Kayıt bulunamadı');
  }
  async function run(){
    document.body.append(panel);
    const stop=document.createElement('button');stop.textContent='Durdur';stop.style.cssText=style+'margin-top:6px';
    stop.onclick=()=>finish('Durduruldu · Kaydı kontrol et');panel.append(stop);
    if(job.mode==='remove')return removeRun();
    msg.textContent='Adres kontrol ediliyor · '+job.list;
    if(job.mode){
      // Akıllı mod: arama sonucunu (tek kart ya da liste) puanla, yalnız açık ara önde olanı aç.
      const orgCard=()=>location.pathname.includes('/maps/org/')&&heading();
      const snippets=()=>all('.search-snippet-view__body');
      const settled=await wait(()=>(job.mode==='org'?orgCard():heading())||snippets().length,12000);
      await pause(800);
      const target=job.mode==='org'?job.addr:job.q;
      const cands=[],cardOpen=()=>/\/maps\/(?:org|\d+\/[^/]+\/(?:house|geo|street))\//.test(location.pathname)&&heading();
      if(!cardOpen()&&snippets().length)for(const b of snippets()){
        const t=text(b.querySelector('[class*="__title"]')),ad=text(b.querySelector('[class*="__address"],[class*="__subtitle"]'));
        if(t)cands.push({el:b,title:t,addr:ad,biz:b.classList.contains('_type_business')});
      }else if(cardOpen()){
        const t=text(heading()),ad=text(document.querySelector('.business-contacts-view__address-link,[class*="toponym-card-title-view__description"],[class*="card-title-view__description"]'));
        cands.push({el:null,title:t,addr:ad,biz:location.pathname.includes('/maps/org/')});
      }
      if(job.mode==='street'){
        const want=parts(job.q).street,c=cands[0];
        if(!c||!want||!key(c.title+' '+c.addr).includes(want)||!norm(c.title+' '+c.addr).includes('arnavutkoy'))return finish('Sokak bulunamadı');
        if(c.el){c.el.querySelector('a.link-overlay,[role=button]')?.click();if(!await wait(()=>heading()&&text(heading())===c.title,8000))return finish('Sokak açılamadı');}
        trusted=true;
      }else{
        const scored=cands.map(c=>{
          const sc=addrScore(target,c.biz?c.addr:c.title+' '+c.addr);
          const inDistrict=norm(c.title+' '+c.addr).includes('arnavutkoy');
          const ok=inDistrict&&(job.mode==='org'?c.biz&&nameOk(job.name,c.title)&&sc.stOk&&sc.mhOk&&(sc.full||sc.noDoor):sc.full);
          return {...c,...sc,ok};
        }).sort((x,y)=>y.sc-x.sc);
        const good=scored.filter(c=>c.ok);
        const best=good.length===1||(good.length>1&&good[0].sc>good[1].sc)?good[0]:null;
        if(!best){
          if(job.mode==='org')return finish(cands.length?'İşyeri eşleşmedi':'İşyeri bulunamadı');
          const p=parts(job.q),mhName=(job.q.match(/([A-Za-zÇĞİÖŞÜçğıöşü]+)\s+(?:Mahallesi|Mah\.?|Mh\.?)/i)||[])[1]||'';
          const stName=(job.q.match(/((?:[A-Za-zÇĞİÖŞÜçğıöşü0-9]+\s+){0,3}[A-Za-zÇĞİÖŞÜçğıöşü0-9]+?)\s*(?:Sokağı|Sokak|Sok\.?|Sk\.?|Caddesi|Cadde|Cad\.?|Cd\.?)(?=[\s.,]|$)/i)||[])[0]||'';
          const streetQ=p.street&&stName?(stName+(mhName?', '+mhName+' Mahallesi':'')+', Arnavutköy, İstanbul'):'';
          return finish(cands.length?'Adres şüpheli':'Adres bulunamadı',{suspect:cands.length>0,streetQ,why:scored[0]?.why||'',cands:scored.slice(0,3).map(c=>c.title+(c.addr?' ('+c.addr+')':''))});
        }
        if(best.el){
          (best.el.querySelector('a.link-overlay')||best.el.querySelector('[role=button]')||best.el).click();
          if(!await wait(()=>heading()&&text(heading())===best.title,8000))return finish('Seçilen yer açılamadı');
        }
        trusted=true;
      }
    }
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
    const same=()=>text(heading())===title;
    if(!same())return finish('Adres değişti · Durduruldu');
    msg.textContent=job.list+' listesi kontrol ediliyor';
    const bookmark=()=>find('Kaydedilenler')||all('[class*="bookmark-control"],[class*="bookmark-button"]').find(e=>e.matches('button,[role=button]'));
    const b=await wait(bookmark);
    if(!b||!same())return finish('Kaydet düğmesi bulunamadı');
    const fresh=b.getAttribute('aria-pressed')==='false'||b.getAttribute('aria-checked')==='false';
    await click(b);
    if(!await wait(()=>checkbox(job.list),2500)&&fresh&&same()&&bookmark()?.getAttribute('aria-pressed')==='true')await click(bookmark());
    const target=await wait(()=>checkbox(job.list),6000);
    if(!target||!same()||checked(target)===null)return finish('Yandex girişi veya liste seçimi gerekiyor');
    if(!checked(target))await click(target);
    if(!await wait(()=>checked(checkbox(job.list))))return finish('Liste kaydı doğrulanamadı');
    // Yandex listeye eklemeyi sunucuya geç yazar; Favoriler hemen kaldırılırsa yer hiçbir listede kalmaz ve kayıt silinir.
    await pause(2200);
    if(fresh&&job.list!=='Favoriler'&&checked(checkbox('Favoriler'))){
      await click(checkbox('Favoriler'));
      if(!await wait(()=>checked(checkbox('Favoriler'))===false))return finish('Liste seçimini kontrol et');
      await pause(2200);
      if(checked(checkbox(job.list))===false){await click(checkbox(job.list));await pause(2200);}
    }
    if(!checked(checkbox(job.list))||bookmark()?.getAttribute('aria-pressed')==='false')return finish('Kayıt tutmadı · Yandex’i kontrol et');
    const savedMsg='✓ '+job.list+' listesine kaydedildi';
    msg.textContent='Liste kaydı seçildi · Not kontrol ediliyor';
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',keyCode:27,bubbles:true}));
    await pause(600);
    if(checkbox(job.list))h.click();
    const direct=await wait(()=>find(job.list),1500);
    if(direct)await click(direct);
    else{
      const profile=find('Kullanıcı profili');
      if(profile)await click(profile);
      const saved=await wait(()=>find('Kaydedilenler ve ulaşım')||exact('Kaydedilenler ve ulaşım'),3000);
      if(saved)await click(saved);
      const list=await wait(()=>exact(job.list),3500);
      if(list)await click(list);
    }
    if(!listing())msg.textContent='Yandex’te '+job.list+' listesini aç · Not için bekleniyor';
    const row=await wait(()=>rowFor(title),45000);
    if(!row)return finish(savedMsg+' · not eklenmedi');
    if(all('button,[role=button]').some(el=>key(label(el))==='yayindankaldir'))return finish(savedMsg+' · paylaşılan listeye not yazılmadı');
    const area=row.querySelector('textarea,[contenteditable="true"]');
    const value=()=>String(area.value||area.textContent||'').trim();
    if(value())return finish(value()===job.name?'✓ Zaten kayıtlı':'Kayıtlı not korundu');
    const edit=find('Yer ile ilgili yorum yaz',row)||exact('Yer ile ilgili yorum yaz',row);
    if(!edit)return finish(savedMsg+' · not eklenmedi');
    await click(edit);
    const input=row.querySelector('textarea');
    if(!input||!input.isConnected||!listing()||input.value.trim())return finish(savedMsg+' · not alanını kontrol et');
    input.focus();input.select();
    // execCommand gerçek yazma gibi işler; olmazsa değer doğrudan atanır.
    if(!document.execCommand('insertText',false,job.name)||input.value!==job.name){
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(input,job.name);
      input.dispatchEvent(new Event('input',{bubbles:true}));
    }
    await pause(500);
    if(!listing()||input.value!==job.name||!row.isConnected)return finish(savedMsg+' · notu elle kaydet');
    // İşyeri satırlarında Kaydet yapay tıklamayı yok sayıyor; Enter kaydediyor.
    for(const type of ['keydown','keypress','keyup'])input.dispatchEvent(new KeyboardEvent(type,{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true,cancelable:true}));
    await pause(1500);
    if(input.isConnected){const save=find('Kaydet',row);if(save)await click(save);}
    const verified=await wait(()=>{
      const r=rowFor(title);
      return r&&!find('Kaydet',r)&&all('button,[role=button],span,div',r).some(el=>text(el)===job.name&&!el.closest('textarea'));
    },5000);
    finish(verified?'✓ Liste ve not kaydedildi':savedMsg+' · not doğrulanamadı');
  }
  const start=()=>run().catch(()=>finish('Yandex aktarımını kontrol et'));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
