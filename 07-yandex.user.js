// ==UserScript==
// @name         TEKNOSER - Yandex listelerine kaydet
// @namespace    teknodesk-aktar
// @version      5.59.202612210840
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
  const lists=['KURULUM','ARIZA','GERİALİM VE PROJE','YUKSEK ONCELİKLİ','ZRT ve FNS'];
  const norm=x=>String(x||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
  const key=x=>norm(x).replace(/ /g,'');
  const text=e=>(e?.textContent||'').trim();
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const ttl=5*60*1000;
  const addresses=['/maps/org/denizbank/1311872975','/maps/org/garanti_bbva/5744525634'];
  const style='font:600 14px system-ui;color:#adf6df;background:#1d3333;border:1px solid #507f74;border-radius:11px;padding:10px;box-sizing:border-box;';
  const contact=s=>/(?:\d[ .()-]*){10}|@|\b(?:gsm|tel|telefon|yetkili|cep)\d*\b/i.test(s);
  function choose(card){
    const type=key(text(card.querySelector('.tbar .tb')));
    if(card.classList.contains('onc'))return lists[3];
    if(type.includes('ariza'))return lists[1];
    if(type.includes('gerialim')||card.querySelector('.tbar .pj'))return lists[2];
    return type.includes('kurulum')?lists[0]:'';
  }
  function mount(section){
    const card=section.closest('.card'),doc=section.ownerDocument;
    if(!card||section.querySelector('[data-ts-save]'))return;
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
    const clear=message=>{clearInterval(timer);GM_deleteValue(id);done(message)};
    const timer=setInterval(()=>{
      const answer=GM_getValue(id);
      if(answer?.result)clear(answer.result);
      else if(!answer||Date.now()>until)clear('Süre doldu · Yandex’i kontrol et');
    },1000);
    try{GM_openInTab(url+'#'+id,{active:!data.automatic,insert:true})}catch{clear('Yandex açılamadı · Tekrar dene')}
  }
  const autoKey='tsY-auto',seenKey='tsY-recent';
  function candidate(o){
    if(!o||o.st!=='open'||!o.isy||!o.adr)return;
    const type=key(o.tip),q=String(o.adr).trim(),name=String(o.isy).trim();
    const a=norm(q),district=norm(o.ilce),note=norm(o.ac);
    if(!name||!q||name.length>120||q.length>250||contact(q+' '+name+' '+(o.ac||'')))return;
    if((district&&!district.includes('arnavutkoy'))||(!district&&!a.includes('arnavutkoy')))return;
    if(!/\b(?:sokak|sokagi|sok|sk|cadde|caddesi|cd|cad)\b/.test(a)||!/\bno ?\d+[a-z]?\b/.test(a)||/\d\s*\/\s*\d/.test(q))return;
    if(/banka|sube/.test(type)||/\b(?:banka\w*|sube\w*|adres\w*|mahallesi|mah|sokak|sok|sk|cadde\w*|cad|cd|konum|iptal)\b/.test(note))return;
    const list=type.includes('kurulum')&&/^(fns|zrt)\b/.test(norm(o.mus))?lists[3]:
      type.includes('ariza')?lists[1]:type.includes('gerialim')||o.pr?lists[2]:type.includes('kurulum')?lists[0]:'';
    if(list)return {q:q+(a.includes('arnavutkoy')?'':' Arnavutköy İstanbul'),name,list,automatic:true};
  }
  function setupAuto(){
    const pending=new Set();
    let busy=false,status='';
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
      const topic=localStorage.getItem('ts-ntfy');
      let push=topic?'Bildirim atlandı':'Bildirim ayarı yok';
      const notify=confirm('Bu örnek için bildirim de gönderilsin mi?');
      if(notify&&typeof Notification!=='undefined'&&Notification.permission==='granted'){
        try{
          new Notification('TEKNOSER · Yeni iş (TEST)',{body:job.name+' · '+job.q,tag:'ts-demo'});
          push='Masaüstü bildirimi gönderildi';
        }catch{}
      }
      if(topic&&notify){
        try{
          const res=await fetch('https://ntfy.sh/',{method:'POST',body:JSON.stringify({
            topic,title:'TEKNOSER · Yeni iş (TEST)',message:job.name+' · '+job.q,priority:4,tags:['package']
          })});
          push=res.ok?'Bildirim kabul edildi':'Bildirim reddedildi';
        }catch{push='Bildirim doğrulanamadı'}
      }
      status=push+' · Yandex bekleniyor';show();
      sendJob(job,result=>{status=push+' · '+result;show()});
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
      busy=true;
      try{
        while(pending.size&&enabled()&&frame()){
          const no=pending.values().next().value;pending.delete(no);
          const now=Date.now(),seen=GM_getValue(seenKey,{});
          for(const k in seen)if(now-seen[k]>30*86400000)delete seen[k];
          if(seen[no])continue;
          const orders=JSON.parse(localStorage.getItem('isemri_v1')||'{}');
          const job=candidate(Object.values(orders).find(o=>String(o?.no).trim()===no));
          if(!job){status='Karttan kontrol et';show();continue}
          seen[no]=now;GM_setValue(seenKey,seen);
          status='Gönderiliyor';show();
          status=await new Promise(resolve=>sendJob(job,resolve));
          if(!status.startsWith('✓')){
            const saved=GM_getValue(seenKey,{});delete saved[no];GM_setValue(seenKey,saved);
          }
          show();
        }
      }catch{status='Karttan kontrol et';show()}finally{busy=false;pending.clear()}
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
  let stopped=false;
  function finish(result){
    if(stopped)return;
    stopped=true;GM_setValue(id,{result});setTimeout(()=>GM_deleteValue(id),60000);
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
    if(!job.org&&/\bno ?\d/.test(norm(title))&&!matches(title,text(row)))return;
    return row;
  }
  async function run(){
    document.body.append(panel);
    const stop=document.createElement('button');stop.textContent='Durdur';stop.style.cssText=style+'margin-top:6px';
    stop.onclick=()=>finish('Durduruldu · Kaydı kontrol et');panel.append(stop);
    msg.textContent='Adres kontrol ediliyor · '+job.list;
    const h=await wait(heading,15000);
    if(!h)return finish('Tek adres bulunamadı · Karttan tekrar dene');
    const title=text(h);
    const auto=await wait(()=>{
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
    if(job.automatic&&(!auto||!GM_getValue(autoKey,false)))return finish('Adres veya otomatik aktarım kontrolü gerekiyor');
    if(!auto){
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
    if(fresh&&checked(checkbox('Favoriler'))){
      await click(checkbox('Favoriler'));
      if(!await wait(()=>checked(checkbox('Favoriler'))===false&&checked(checkbox(job.list))))return finish('Liste seçimini kontrol et');
    }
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
    if(!row)return finish('Not eklenmedi · Liste veya adres eşleşmedi');
    if(all('button,[role=button]').some(el=>key(label(el))==='yayindankaldir'))return finish('Paylaşılan listeye not yazılmadı');
    const area=row.querySelector('textarea,[contenteditable="true"]');
    const value=()=>String(area.value||area.textContent||'').trim();
    if(value())return finish(value()===job.name?'✓ Zaten kayıtlı':'Kayıtlı not korundu');
    const edit=find('Yer ile ilgili yorum yaz',row)||exact('Yer ile ilgili yorum yaz',row);
    if(!edit)return finish('Kayıtlı not korundu · Listeyi kontrol et');
    await click(edit);
    const input=row.querySelector('textarea');
    if(!input||!input.isConnected||!listing()||input.value.trim())return finish('Not alanını kontrol et');
    input.focus();
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(input,job.name);
    input.dispatchEvent(new Event('input',{bubbles:true}));
    const save=await wait(()=>find('Kaydet',row),3500);
    if(!save||!listing()||input.value!==job.name||!row.isConnected)return finish('Notu elle kaydet');
    await click(save);
    const verified=await wait(()=>{
      const r=rowFor(title);
      return r&&!find('Kaydet',r)&&all('button,[role=button],span,div',r).some(el=>text(el)===job.name&&!el.closest('textarea'));
    },5000);
    finish(verified?'✓ Liste ve not kaydedildi':'Not kaydı doğrulanamadı');
  }
  const start=()=>run().catch(()=>finish('Yandex aktarımını kontrol et'));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
