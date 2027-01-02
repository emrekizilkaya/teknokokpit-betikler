// 01'deki kamera penceresinden üretildi (web/uret.cjs), elle değiştirme.
'use strict';
const TS_OKUYUCU={k:'https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.9/dist/',
  js:['iife/reader/index.js','456a27a109cfc6019695f19de634e8aac9e92b0b984757036de467a3c4f31057'],
  wasm:['reader/zxing_reader.wasm','98354cd653ca45dd875673c34ab4b0e995672f3eda758d6ab79a1ed8b77811f1']};
let tsOkuyucuSoz=null;
function tsOkuyucu(){
  const al=async([yol,iz])=>{
    const u=TS_OKUYUCU.k+yol;let kap=null,r=null;
    try{kap=await caches.open('ts-okuyucu');r=await kap.match(u);}catch(e){}
    const sakli=!!r;if(!r)r=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)throw Error('indirilemedi');
    const b=await r.arrayBuffer(),h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
    if(h!==iz){try{await kap?.delete(u);}catch(e){}throw Error('parmak izi tutmadı');}
    if(kap&&!sakli)try{await kap.put(u,new Response(b));}catch(e){}
    return b;
  };
  return tsOkuyucuSoz||(tsOkuyucuSoz=(async()=>{
    const [js,wasm]=await Promise.all([tsBetik(TS_OKUYUCU.js),al(TS_OKUYUCU.wasm)]);
    const Z=js;
    await Z.prepareZXingModule({overrides:{wasmBinary:wasm},fireImmediately:true});
    return Z;
  })().catch(e=>{tsOkuyucuSoz=null;throw e;}));
}
// Etikette birkaç kod yan yana durur; yalnız seri numarası alınır (kullanıcı isteği, 2026-12-27: "üsttekini okumasın, elimle kapatmak istemiyorum").
// Parça numarası (Ingenico PN, Verifone Product No / HW ID), IMEI ve adresli QR seri değildir. Biçimler kullanıcının stokundan çıkarıldı.
const TS_PN=/^[A-Z]{3}\d{8}[A-Z]$|^[A-Z]{3}\d{3}-\d\d[A-Z]\d{4}[A-Z]$|^(?:[MH]|LBL)\d{3}-/,
  TS_SERI=/^\d{3}([-*]?)\d{3}\1\d{3}$|^\d{24}$|^\d{16}$|^\d{12}$|^\d{5}[A-Z]{2}\d{8}$|^[A-Z]{2}\d{8}$|^\d[A-Z]\d{6}$|^[A-Z]\d{11}$|^\d{3}[A-Z]{3}\d{6}$/;
// SAP, Ingenico'nun 24 haneli barkodunun son 16 hanesini tutar; karşılaştırma onunla yapılır.
const tsSeriSade=t=>String(t).toUpperCase().replace(/[^0-9A-Z]/g,'').slice(-16);
const tsImei=t=>/^\d{15}$/.test(t)&&[...t].reduce((a,c,i)=>{const n=c*(i%2?2:1);return a+(n>9?n-9:n);},0)%10===0;
const tsStokSeri=()=>new Set((self.tsSeriler?.()||[]).map(tsSeriSade));
// 3: seri · 1: tanınmayan · 0: parça numarası, IMEI ya da başka bilgi
const tsKodTur=(t,stok)=>stok?.has(tsSeriSade(t))?3:/\s|:|\/\//.test(t)||t.length<4||t.length>40||TS_PN.test(t)||tsImei(t)?0:TS_SERI.test(t)?3:1;
// Klavyedeki okuyucunun kuralı: 713-108-114 ve 713108114 → 713*108*114 (SAP'taki yazılışı).
const tsSeriYaz=t=>t.replace(/^(\d{3})[-*]?(\d{3})[-*]?(\d{3})$/,'$1*$2*$3');
// Okunan kodlar → {t,tur,p}. Karekodun içinde alt alta yazan bilgilerden yalnız seri alınır.
function tsKodlar(L,stok,ham=false){
  // Oluşturucuda barkodun kendisini kopyala. Seri ayıklama ve OCR burada kullanılmaz.
  if(ham)return L.filter(r=>r.isValid&&r.text?.trim()).map(r=>({t:r.text,p:r.position,f:r.format,kez:r.kez||2,tur:3,ham:true}));
  return L.filter(r=>r.isValid).map(r=>{
    const S=r.text.split(/[\u0000-\u001f\u007f]+/).map(x=>x.trim()).filter(Boolean),t=S.length>1?S.find(x=>tsKodTur(x,stok)===3)||'':S[0]||'';
    return{t,p:r.position,f:r.format,kez:r.kez||2,tur:t?tsKodTur(t,stok):0};
  });
}
// Görünen kodlardan hangisi: önce seri biçimindekiler, onların içinde ortadaki çizginin üstündeki. Tek seri nerede durursa dursun alınır; iki ayrı seri varken hiçbiri ortada değilse kullanıcıya sorulur.
// Tanınmayan biçim ortada değilse kendiliğinden alınmaz, "bu mu?" diye sorulur.
function tsKodSec(K,orta){
  const u=Math.max(0,...K.map(k=>k.tur));if(!u)return{ne:K.length?'degil':'yok'};
  const y=k=>[k.p.topLeft.y,k.p.topRight.y,k.p.bottomLeft.y,k.p.bottomRight.y],ustte=k=>Math.min(...y(k))-4<=orta&&Math.max(...y(k))+4>=orta,uzak=k=>Math.abs(y(k).reduce((a,b)=>a+b)/4-orta);
  const A=K.filter(k=>k.tur===u).sort((a,b)=>uzak(a)-uzak(b)),T=[...new Map(A.map(k=>[k.ham?k.t:tsSeriSade(k.t),k])).values()],sec=A.find(ustte)||(T.length===1&&u===3?A[0]:null);
  return sec?{ne:'sec',sec}:{ne:T.length>1?'cok':'sor',L:T};
}
const TS_KOD_AYAR={formats:['Code128','Code39','Code93','ITF','Codabar','DataMatrix','QRCode'],tryHarder:true,tryRotate:false,tryInvert:false,maxNumberOfSymbols:8};
// Karanlık ya da soluk görüntüde siyahla beyazın arası açılır; yoksa okuyucu 24 tondan az farkı düz zemin sayar.
function tsKareAc(g){
  const b=g.data,n=b.length/4,H=new Uint32Array(256),ton=j=>(b[j]*77+b[j+1]*150+b[j+2]*29)>>8;
  for(let j=0;j<b.length;j+=4)H[ton(j)]++;
  let a=0,z=255,t=0;for(;a<255&&(t+=H[a])<n*.02;)a++;t=0;for(;z>0&&(t+=H[z])<n*.02;)z--;
  const k=255/Math.max(6,z-a);for(let j=0;j<b.length;j+=4)b[j]=b[j+1]=b[j+2]=(ton(j)-a)*k;
  return g;
}
// Dört satır tek satırda toplanır, yanlar hafifçe yumuşar: çubuklar boyunca çizgiler kalır, karanlığın kumlanması silinir (ölçüm: olağan okumada 0/16 olan karanlık barkodun hepsi okundu).
function tsKareSik(g){
  const w=g.width,h=g.height>>2,b=g.data,o=new ImageData(w,h),q=o.data,F=new Float32Array(w);
  for(let y=0,j=0;y<h;y++){
    F.fill(0);for(let k=0,u=y*16*w;k<4;k++)for(let x=0;x<w;x++,u+=4)F[x]+=b[u]*77+b[u+1]*150+b[u+2]*29;
    // Toplam 4 satır × 256; ayrıntı kaybolmasın diye koyu tonlar üç katına çıkar.
    for(let x=0;x<w;x++,j+=4){q[j]=q[j+1]=q[j+2]=(F[x?x-1:0]+2*F[x]+F[x<w-1?x+1:x])*3/4096;q[j+3]=255;}
  }
  return tsKareAc(o);
}
// Barkodu görüntünün her yerinde, her yönde bulup okuma (kullanıcı isteği, 2026-12-28: "çizgiye hizalamak zorunda bıraktırma, gördüyse algılasın"; siyah kasadaki V660p etiketi).
// Okuyucu görüntünün tamamında dar kenar payını ve flaşta incelen çizgiyi tanımıyor; burada barkodun yeri bulunur, düzeltilir, çizgileri şerit şerit temiz çizilip ona verilir.
// Ölçüm (uydurma 120 etiket: eğik, bulanık, karanlık, parlamalı, çizik): eskisi 24, bu 111; yanlış okuma yok.
// Barkodun yeri ve yönü: aynı yöne bakan sık çizgilerin toplandığı hücreler. Barkod nasıl durursa dursun bulunur (yan, eğik). Dönen: orta (x,y), taban yönü (ux,uy), çubuk yönü (vx,vy), en ve boy; görüntü pikseliyle.
function tsBarYer(G,w,h){
  const c=8,W=w/c|0,H=h/c|0,n=W*H;if(W<8||H<8||G.length<w*h)return[];
  const A=new Float32Array(n),B=new Float32Array(n),E=new Float32Array(n);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    let xx=0,yy=0,xy=0;const x0=i*c||1,x1=Math.min(w-1,(i+1)*c);
    for(let y=j*c||1;y<(j+1)*c&&y<h-1;y+=2)for(let x=x0,p=y*w+x0;x<x1;x++,p++){const a=G[p+1]-G[p-1],b=G[p+w]-G[p-w];xx+=a*a;yy+=b*b;xy+=a*b;}
    A[j*W+i]=(xx-yy)/128;B[j*W+i]=xy/64;
  }
  // Komşularla yumuşatılır: geniş açık aralar barkodu parçalara bölmesin.
  const yum=S=>{const T=new Float32Array(n);for(let j=0;j<H;j++)for(let i=0;i<W;i++){let t=0,k=0;for(let v=Math.max(0,j-1);v<=Math.min(H-1,j+1);v++)for(let u=Math.max(0,i-1);u<=Math.min(W-1,i+1);u++){const g=u===i&&v===j?2:1;t+=S[v*W+u]*g;k+=g;}T[j*W+i]=t/k;}return T;};
  const a=yum(A),b=yum(B);for(let i=0;i<n;i++)E[i]=Math.hypot(a[i],b[i]);
  const S=Float32Array.from(E).sort(),L=[],Es=[Math.max(12,S[n*.985|0]*.22),Math.max(12,S[n*.985|0]*.05)];
  for(const es of Es){
    const gor=new Uint8Array(n);
    for(let s=0;s<n;s++){
      if(gor[s]||E[s]<es)continue;
      const q=[s],K=[];gor[s]=1;
      while(q.length){const p=q.pop(),x=p%W,y=p/W|0;K.push(p);
        for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const u=x+dx,v=y+dy;if(u<0||v<0||u>=W||v>=H)continue;const k=v*W+u;if(!gor[k]&&E[k]>=es&&a[p]*a[k]+b[p]*b[k]>.8*E[p]*E[k]){gor[k]=1;q.push(k);}}}
      if(K.length<8)continue;
      let t=0,sa=0,sb=0,mx=0,my=0;for(const p of K){const e=Math.sqrt(E[p]);t+=e;sa+=a[p]/E[p]*e;sb+=b[p]/E[p]*e;mx+=(p%W)*e;my+=(p/W|0)*e;}
      mx/=t;my/=t;let ac=Math.atan2(sb,sa)/2,ux=Math.cos(ac),uy=Math.sin(ac);
      // Taban çizgisi hücrelerin uzandığı yöndür (perspektifte çubuklara tam dik olmaz).
      let suu=0,suv=0;for(const p of K){const x=p%W-mx,y=(p/W|0)-my,e=Math.sqrt(E[p]),u=x*ux+y*uy,v=y*ux-x*uy;suu+=e*u*u;suv+=e*u*v;}
      const vx=-uy,vy=ux,eg=Math.max(-.35,Math.min(.35,suv/(suu||1)));
      let tx=ux+vx*eg,ty=uy+vy*eg,m=Math.hypot(tx,ty);tx/=m;ty/=m;if(tx<-1e-6||Math.abs(tx)<1e-6&&ty<0){tx=-tx;ty=-ty;}
      let cvx=vx,cvy=vy;if(tx*cvy-ty*cvx<0){cvx=-cvx;cvy=-cvy;}
      const d=tx*cvy-ty*cvx,U=[],V=[];for(const p of K){const x=p%W-mx,y=(p/W|0)-my;U.push((x*cvy-y*cvx)/d);V.push((tx*y-ty*x)/d);}
      U.sort((x,y)=>x-y);V.sort((x,y)=>x-y);const n1=K.length-1,u0=U[0],u1=U[n1],v0=V[n1*.04|0],v1=V[Math.ceil(n1*.96)],en=u1-u0+1,bo=v1-v0+1;
      if(en<7||en<bo*.9)continue;
      const um=(u0+u1)/2,vm=(v0+v1)/2;
      L.push({x:(mx+tx*um+cvx*vm+.5)*c,y:(my+ty*um+cvy*vm+.5)*c,ux:tx,uy:ty,vx:cvx,vy:cvy,en:en*c,boy:bo*c,t:t*Math.min(1,K.length/(en*bo))});
    }
  }
  L.sort((p,q)=>q.t-p.t);
  // İki eşikte de çıkan aynı yer bir kez denenir.
  return L.filter((p,i)=>!L.slice(0,i).some(q=>Math.hypot(p.x-q.x,p.y-q.y)<Math.min(p.en,q.en)*.12&&Math.abs(p.en-q.en)<q.en*.15&&Math.abs(p.boy-q.boy)<q.boy*.6)).slice(0,5);
}
// Eğik duran çubuklar: satır başına kaç piksel kaydığı (en keskin toplam hangisindeyse).
function tsBarEgim(G,w,h){
  let en=-1,sec=0;const ad=Math.max(1,h/24|0),P=new Float32Array(w);
  const olc=s=>{P.fill(0);let n=0;for(let y=0;y<h;y+=ad,n++){const k=Math.round((y-h/2)*s);for(let x=Math.max(0,-k),u=Math.min(w,w-k),p=y*w+x+k;x<u;x++,p++)P[x]+=G[p];}
    let t=0;const m=Math.ceil(Math.abs(s)*h/2)+2;for(let x=m+2;x<w-m;x++){const d=P[x]-P[x-2];t+=d*d;}return t/(w-2*m);};
  for(let s=-.16;s<=.161;s+=.04){const t=olc(s);if(t>en){en=t;sec=s;}}
  for(const s of[sec-.02,sec-.01,sec+.01,sec+.02]){const t=olc(s);if(t>en){en=t;sec=s;}}
  return sec;
}
// Bir şerit → çubuk kenarları. Eşik yerine tepe ve çukurlar aranır: bulanık ince çizgi ortadaki tonu geçmese de çukur bırakır. Kenar, komşu tepe ile çukurun ortasından geçtiği yerdir.
function tsBarKenar(G,w,h,y0,y1,egim){
  const P=new Float32Array(w),N=new Float32Array(w);
  for(let y=y0;y<y1;y++){const k=Math.round((y-h/2)*egim);for(let x=Math.max(0,-k),u=Math.min(w,w-k),p=y*w+x+k;x<u;x++,p++){P[x]+=G[p];N[x]++;}}
  for(let x=0;x<w;x++)P[x]=N[x]?P[x]/N[x]:P[x-1]||0;
  // Tepe–çukur dizisi: yön ancak yakın çevredeki açık–koyu farkının bir bölümü kadar dönünce değişir (parlama ve gölge yalnız kendi yerini etkiler).
  const c=Math.max(4,w/40|0),C=Math.ceil(w/c),mn=new Float32Array(C).fill(255),mz=new Float32Array(C),U=[];
  for(let x=0;x<w;x++){const i=x/c|0;if(P[x]<mn[i])mn[i]=P[x];if(P[x]>mz[i])mz[i]=P[x];}
  const pay=new Float32Array(C);for(let i=0;i<C;i++){let a=255,z=0;for(let k=Math.max(0,i-1);k<=Math.min(C-1,i+1);k++){a=Math.min(a,mn[k]);z=Math.max(z,mz[k]);}pay[i]=Math.max(4,(z-a)*.14);}
  let yon=0,lo=0,hi=0;
  for(let x=1;x<w;x++){
    const g=pay[x/c|0];
    if(yon>=0&&P[x]>P[hi])hi=x;if(yon<=0&&P[x]<P[lo])lo=x;
    if(yon>=0&&P[hi]-P[x]>g){U.push(hi);yon=-1;lo=x;}
    else if(yon<=0&&P[x]-P[lo]>g){U.push(lo);yon=1;hi=x;}
  }
  U.push(yon>0?hi:lo);
  const K=[];
  for(let i=1;i<U.length;i++){const a=U[i-1],b=U[i],t=(P[a]+P[b])/2,koyu=P[b]<P[a];let x=a+1;while(x<b&&(P[x]<t)!==koyu)x++;const d=P[x]-P[x-1];K.push({x:x-1+(d?Math.min(1,Math.max(0,(t-P[x-1])/d)):.5),koyu});}
  return K;
}
function tsBarDizi(K,ters){
  if(K.length<20)return[];
  const U=[];for(let i=1;i<K.length;i++)U.push(K[i].x-K[i-1].x);
  const dar=Float32Array.from(U).sort()[U.length*.3|0],uz=Math.max(dar*6.5,3),L=[];let b=0;
  const kap=e=>{let i=b,s=e;while(i<s&&K[i].koyu===ters)i++;while(s>i&&K[s].koyu!==ters)s--;if(s-i>=19)L.push({k:K.slice(i,s+1).map(q=>q.x),dar});};
  for(let i=1;i<K.length;i++)if(U[i-1]>uz){kap(i-1);b=i;}
  kap(K.length-1);return L;
}
// Çubuk dizisi → okuyucunun sevdiği temiz görüntü: iki yanında geniş beyaz pay. Flaşta incelen ya da baskıda şişen çubuklar, açık aralarla eşitlenir.
function tsBarCiz(D){
  const ko=[],ac=[],K=D.k;for(let i=1;i<K.length;i++)(i%2?ko:ac).push(K[i]-K[i-1]);
  // En ince üçte birin ortancası bir birimdir; iki rengin birimi aynı olmalı.
  const or=L=>{L.sort((x,y)=>x-y);const n=Math.max(1,Math.ceil(L.length*.4));return L[n>>1];},a=or(ko),b=or(ac),bir=(a+b)/2,kay=(b-a)/4;
  const m=4/Math.max(.4,bir),pay=56,X=K.map((x,i)=>Math.round((x+(i%2?kay:-kay)-K[0])*m)+pay),w=Math.min(4000,X.at(-1)+pay),h=40,o=new ImageData(w,h),q=new Uint32Array(o.data.buffer);
  q.fill(0xffffffff);
  for(let i=0;i+1<X.length;i+=2)for(let x=X[i],u=Math.max(X[i]+1,X[i+1]);x<u&&x<w;x++)for(let y=0;y<h;y++)q[y*w+x]=0xff000000;
  return{g:o,bir};
}
const tsGri=g=>{const b=g.data,o=new Uint8Array(b.length/4);for(let i=0,j=0;i<o.length;i++,j+=4)o[i]=(b[j]*77+b[j+1]*150+b[j+2]*29)>>8;return o;};
const TS_SERIT_AYAR={formats:['Code128','Code39','Code93','ITF','Codabar'],tryHarder:false,tryRotate:false,tryInvert:false,tryDownscale:false,maxNumberOfSymbols:1,binarizer:'FixedThreshold',minLineCount:1};
// Çubukların başladığı ve bittiği satır: çubukta alt alta satırlar birbirinin aynısıdır, yazıda ve kasada değildir.
function tsBarSatir(G,w,h){
  const f=Math.max(2,h/22|0),n=h-f,C=new Float32Array(Math.max(0,n));let en=0;
  for(let y=0;y<n;y++){let ab=0,aa=1,bb=1;for(let x=1,p=y*w+1,q=(y+f)*w+1;x<w-1;x++,p++,q++){const a=G[p+1]-G[p-1],b=G[q+1]-G[q-1];ab+=a*b;aa+=a*a;bb+=b*b;}C[y]=ab/Math.sqrt(aa*bb)*Math.sqrt(Math.sqrt(aa*bb)/w);if(C[y]>en)en=C[y];}
  let iyi=[0,0,0],b=-1,bos=0,t=0;const ara=Math.max(2,h*.05|0);
  for(let y=0;y<=n;y++){const v=y<n&&C[y]>en*.45;if(v){if(b<0){b=y;t=0;}t+=C[y];bos=0;}else if(b>=0&&(++bos>ara||y===n)){if(t>iyi[2])iyi=[b,y-bos+1+f,t];b=-1;bos=0;}}
  return iyi[1]-iyi[0]>=Math.min(5,h)?[iyi[0],Math.min(h,iyi[1])]:[0,h];
}
// Barkodun kutusundan alınan görüntü (dik) okunur: birkaç şerit ayrı ayrı, iki renk yönünde. L: [{r, kez}] kez: aynı numarayı veren şerit sayısı; y0,y1: çubukların satırları.
async function tsSeritOku(Z,g){
  const G=tsGri(g),w=g.width,h=g.height,[y0,y1]=tsBarSatir(G,w,h),b=y1-y0,D0=G.subarray(y0*w,y1*w),eg=tsBarEgim(D0,w,b),n=Math.max(1,Math.min(8,b/5|0)),M=new Map();
  for(let i=0;i<n;i++){
    const K=tsBarKenar(D0,w,b,Math.floor(b*i/n),Math.max(Math.floor(b*i/n)+1,Math.floor(b*(i+1)/n)),eg);
    for(const ters of[false,true])for(const D of tsBarDizi(K,ters)){
      const c=tsBarCiz(D);for(const r of await Z.readBarcodes(c.g,TS_SERIT_AYAR)){if(!r.isValid)continue;const k=r.format+r.text,e=M.get(k);if(e)e.kez++;else M.set(k,{r,kez:1});}
    }
    // Aynı numara yeterince şeritten geldiyse kalanlara bakılmaz.
    if([...M.values()].some(e=>e.kez>=(/39|ITF|Codabar/i.test(e.r.format)?5:3)))break;
  }
  return{L:[...M.values()].sort((a,b)=>b.kez-a.kez),y0,y1};
}
// Barkodun altındaki ya da üstündeki yazıyı okuma: barkod zarar görmüşse (kullanıcı isteği, 2026-12-28). Bir şey indirmez, görüntü telefondan çıkmaz.
// TS_YAZI_AG: 50 yazı tipinin uydurma metinleriyle eğitilmiş küçük harf tanıyıcı (320 → 72 → 41, tek baytlık sayılar); rakamda doğruluğu %99,7.
const TS_YAZI_AG={h:72,W1:{m:0.0104936,b:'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'},b1:{m:0.0171751,b:'3fUWyucN9hMTKK32CRY5TOv3M9rr4Pc8NrjT/QYkMks48w1GLQYSDCzOEQd/8AgbAMDsynu5Ajv8+AMkrQYIBhUxDksdLx/y'},W2:{m:0.00841512,b:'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'},b2:{m:0.0117643,b:'TTRDPUpBGFU7RKTe5fXe6NW57bzPybEaut2d0vGzvcjxgYO+b5wLTKk='}};
const TS_HW=16,TS_HH=20;
function tsYaziSatir(G,w,h,ters){
  const I=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++){let t=0;for(let x=0;x<w;x++){t+=G[y*w+x];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+t;}}
  const r=26,D=new Float32Array(w*h);
  for(let y=0;y<h;y++){const a=Math.max(0,y-r),b=Math.min(h,y+r+1);for(let x=0;x<w;x++){const c=Math.max(0,x-r),d=Math.min(w,x+r+1),m=(I[b*(w+1)+d]-I[a*(w+1)+d]-I[b*(w+1)+c]+I[a*(w+1)+c])/((b-a)*(d-c));D[y*w+x]=ters?G[y*w+x]-m:m-G[y*w+x];}}
  const H=new Uint32Array(256);for(const v of D)H[Math.max(0,Math.min(255,v|0))]++;
  let u=255,t=0;for(;u>0&&(t+=H[u])<w*h*.015;)u--;
  const cik=[];
  for(const o of[.42,.65]){
    const es=Math.max(6,u*o),gor=new Uint8Array(w*h),P=[],yig=new Int32Array(w*h);
    for(let s=0;s<w*h;s++){
      if(gor[s]||D[s]<es)continue;let n=0,k=0,x0=w,x1=0,y0=h,y1=0;yig[n++]=s;gor[s]=1;
      while(k<n){const p=yig[k++],x=p%w,y=p/w|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const a=x+dx,b=y+dy;if(a<0||b<0||a>=w||b>=h)continue;const q=b*w+a;if(!gor[q]&&D[q]>=es){gor[q]=1;yig[n++]=q;}}}
      if(n>=12)P.push({x0,x1:x1+1,y0,y1:y1+1,n});
    }
    const B=P.filter(p=>{const b=p.y1-p.y0,e=p.x1-p.x0;return b>=13&&b<=110&&e<b*5&&e>=b*.08&&p.y0>0&&p.y1<h&&p.n>b*e*.12;}).sort((a,b)=>a.x0-b.x0),kul=new Set();
    for(const bas of B){
      if(kul.has(bas))continue;const L=[bas];kul.add(bas);
      for(;;){const s=L.at(-1),b=s.y1-s.y0,n=B.find(p=>!kul.has(p)&&p.x0>=s.x0&&p.x0-s.x1<b*1.5&&p.x0-s.x1>-b*.3&&Math.abs((p.y0+p.y1)-(s.y0+s.y1))<b*.36&&Math.min(b,p.y1-p.y0)/Math.max(b,p.y1-p.y0)>.74);if(!n)break;kul.add(n);L.push(n);}
      if(L.length<4)continue;
      const S=L.map(p=>p.y1-p.y0).sort((a,b)=>a-b),b=S[S.length>>1],E=L.map(p=>p.x1-p.x0).filter(e=>e<b*.95).sort((a,b)=>a-b),ce=Math.max(b*.42,E[E.length*.6|0]||b*.6);
      // Satırın alt ve üst çizgisi (hafif eğik olabilir): en küçük kareler.
      let sx=0,sy=0,sxx=0,sxy=0;const N=L.length;for(const p of L){const x=(p.x0+p.x1)/2,y=(p.y0+p.y1)/2;sx+=x;sy+=y;sxx+=x*x;sxy+=x*y;}
      const eg=N*sxx-sx*sx?(N*sxy-sx*sy)/(N*sxx-sx*sx):0,oy=x=>sy/N+eg*(x-sx/N),K=[];
      for(const p of L){const e=p.x1-p.x0,k=e>b*1.02&&e>ce*1.45?Math.max(2,Math.round(e/(ce*1.08))):1;for(let i=0;i<k;i++)K.push({x0:p.x0+e*i/k,x1:p.x0+e*(i+1)/k});}
      const x0=L[0].x0-b*2,x1=L.at(-1).x1+b*2;
      for(const p of P){if(L.includes(p)||p.x1<x0||p.x0>x1||p.y1-p.y0>b*.74||p.x1-p.x0>b*.9)continue;const m=(p.y0+p.y1)/2,x=(p.x0+p.x1)/2;if(Math.abs(m-oy(x))<b*.62&&p.n>b*b*.006&&!K.some(q=>x>q.x0&&x<q.x1))K.push({x0:p.x0,x1:p.x1});}
      K.sort((a,b)=>a.x0-b.x0);
      let hi=0,c=0;for(const p of L)for(let y=p.y0;y<p.y1;y+=2)for(let x=p.x0;x<p.x1;x+=2){const v=D[y*w+x];if(v>=es){hi+=v;c++;}}hi=hi/c*1.05;
      const ol=(b*1.04)/(TS_HH-2);
      for(const k of K){
        const mx=(k.x0+k.x1)/2,my=oy(mx),g=new Float32Array(TS_HW*TS_HH),a0=k.x0-b*.05,a1=k.x1+b*.05;
        for(let j=0;j<TS_HH;j++)for(let i=0;i<TS_HW;i++){let t=0;for(let v=0;v<3;v++)for(let q=0;q<3;q++){const x=mx+(i+(q+.5)/3-TS_HW/2)*ol,y=my+(j+(v+.5)/3-TS_HH/2)*ol;if(x<a0||x>a1||x<0||y<0||x>=w-1||y>=h-1)continue;const X=x|0,Y=y|0,p=x-X,s=y-Y,A=Y*w+X;t+=(D[A]*(1-p)+D[A+1]*p)*(1-s)+(D[A+w]*(1-p)+D[A+w+1]*p)*s;}
          g[j*TS_HW+i]=Math.max(-.3,Math.min(1.2,t/9/hi));}
        k.g=g;
      }
      cik.push({h:b,o,y:oy(sx/N),K});
    }
  }
  return cik;
}
const TS_HARF='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-*:/.';
function tsAgAc(o){const c=(k,n)=>{const s=atob(o[k].b),f=new Float32Array(s.length);for(let i=0;i<f.length;i++)f[i]=(s.charCodeAt(i)<<24>>24)*o[k].m;return f;};return{h:o.h,W1:c('W1'),b1:c('b1'),W2:c('W2'),b2:c('b2')};}
function tsHarfP(A,g){
  const n=A.h,h=new Float32Array(A.b1),C=TS_HARF.length,o=new Float32Array(A.b2);
  for(let i=0;i<320;i++){const v=g[i];if(v)for(let j=0,k=i*n;j<n;j++,k++)h[j]+=v*A.W1[k];}
  for(let i=0;i<n;i++)if(h[i]>0)for(let j=0,k=i*C;j<C;j++,k++)o[j]+=h[i]*A.W2[k];
  const m=Math.max(...o);let t=0;for(let i=0;i<C;i++)t+=o[i]=Math.exp(o[i]-m);for(let i=0;i<C;i++)o[i]/=t;
  // Birbirine benzeyenler rakam yerinde rakam sayılır.
  const d=o.slice(0,10),e=(a,b)=>{for(const c of b)d[a]+=o[TS_HARF.indexOf(c)];};e(0,'ODQ');e(1,'IL');e(5,'S');e(8,'B');e(2,'Z');e(6,'G');
  return{o,d};
}
// Seri numarası biçimleri (TS_SERI ile aynı): d rakam, l harf, - ayraç.
const TS_BICIM=['ddd-ddd-ddd','d'.repeat(24),'d'.repeat(16),'d'.repeat(12),'dddddlldddddddd','lldddddddd','dldddddd','l'+'d'.repeat(11),'dddllldddddd'];
// Satırdaki harfler → [{t,ort,en}] ort: güven ortalaması, en: en zayıf harf. bilinen: sade seri numaraları (stok ve açık işler).
function tsYaziCoz(A,s,bilinen){
  const K=s.K.map(k=>({...tsHarfP(A,k.g),x0:k.x0,x1:k.x1})),R=[],b=s.h,rak=k=>{let i=0;for(let j=1;j<41;j++)if(k.o[j]>k.o[i])i=j;return i<10;};
  const yaz=(L,k)=>{let i=0,m=-1;for(const c of L){const v=c<10?k.d[c]:k.o[c];if(v>m){m=v;i=c;}}return[i,m];},DD=[0,1,2,3,4,5,6,7,8,9],LL=Array.from({length:26},(_,i)=>i+10);
  for(const f of TS_BICIM)for(let i=0;i+f.length<=K.length;i++){
    const e=i+f.length-1,bas=i===0||K[i].x0-K[i-1].x1>b*.55||(f[0]==='l'?K[i-1].o[38]>.5:!rak(K[i-1])),son=e===K.length-1||K[e+1].x0-K[e].x1>b*.55||!rak(K[e+1]);
    if(!bas||!son)continue;
    let t='',top=0,en=1,sade=[];
    for(let j=0;j<f.length;j++){const k=K[i+j];let c,p;if(f[j]==='-'){c=36;p=k.o[36]+k.o[37]+k.o[40]*.5;}else[c,p]=yaz(f[j]==='d'?DD:LL,k);t+=TS_HARF[c];top+=Math.log(Math.max(1e-6,p));en=Math.min(en,p);if(f[j]!=='-')sade.push(k);}
    const ort=Math.exp(top/f.length);if(ort<.45)continue;
    const r={t,ort,en,y:s.y,x0:K[i].x0,x1:K[e].x1},du=t.replace(/-/g,'').slice(-16);
    if(bilinen?.has(du))r.stok=du;
    else if(bilinen){
      // Bir iki hanesi okunamayan numara, listede ona açık ara en çok benzeyen tek numaraysa önerilir.
      const q=sade.slice(-16);let a=-1e9,z=-1e9,ad='';for(const n of bilinen){if(n.length!==q.length)continue;let p=0;for(let j=0;j<n.length&&p>a-9;j++){const c=TS_HARF.indexOf(n[j]);p+=Math.log(Math.max(1e-4,c<0?0:c<10?q[j].d[c]:q[j].o[c]));}if(p>a){z=a;a=p;ad=n;}else if(p>z)z=p;}
      let fark=0;for(let j=0;j<ad.length;j++)if(ad[j]!==du[j])fark++;if(ad&&fark<=2&&a-z>5)r.yakin=ad;
    }
    R.push(r);
  }
  return R.sort((p,q)=>(q.stok?1:0)-(p.stok?1:0)||q.ort-p.ort);
}
let tsAgSoz=null;const tsAg=()=>tsAgSoz||(tsAgSoz=tsAgAc(TS_YAZI_AG));
// Bir kareden arama: `al` kareyi bir kez kopyalar ki bütün kesitler aynı andan olsun; yerler, oku ve yazi onun üstünde çalışır. Yerler karenin pikseliyledir.
function tsTarayici(){
  const tv=()=>{const c=document.createElement('canvas');return{c,x:c.getContext('2d',{willReadFrequently:true})};},K=tv(),S=tv(),M=tv();
  const kesit=(o,en,boy,W,H)=>{
    M.c.width=W;M.c.height=H;const a=o.ux*en/W,b=o.uy*en/W,c=o.vx*boy/H,d=o.vy*boy/H,e=o.x-(o.ux*en+o.vx*boy)/2,f=o.y-(o.uy*en+o.vy*boy)/2,t=a*d-b*c;
    M.x.setTransform(d/t,-b/t,-c/t,a/t,(c*f-d*e)/t,(b*e-a*f)/t);M.x.drawImage(K.c,0,0);return M.x.getImageData(0,0,W,H);
  };
  const T={oran:1,isik:128,
    al(kaynak,x,y,w,h,enCok){const k=T.oran=Math.min(1,enCok/Math.max(w,h));K.c.width=Math.round(w*k);K.c.height=Math.round(h*k);K.x.drawImage(kaynak,x,y,w,h,0,0,K.c.width,K.c.height);},
    yerler(){
      const w=K.c.width,h=K.c.height,k=Math.min(1,Math.sqrt(420000/(w*h)));S.c.width=Math.round(w*k);S.c.height=Math.round(h*k);S.x.imageSmoothingQuality='high';S.x.drawImage(K.c,0,0,S.c.width,S.c.height);
      const g=S.x.getImageData(0,0,S.c.width,S.c.height),G=tsGri(g);let t=0,n=0;for(let i=0;i<G.length;i+=97){t+=G[i];n++;}T.isik=n?t/n:128;
      return tsBarYer(G,g.width,g.height).map(b=>({...b,x:b.x/k,y:b.y/k,en:(b.en*1.06+28)/k,boy:Math.max(8,(b.boy-6)/k),a0:0,a1:1}));
    },
    // Çubukların kutunun içindeki payı q.a0–q.a1'e yazılır; yazı hemen dışındadır.
    async oku(Z,q){
      const W=Math.round(Math.min(1500,Math.max(700,q.en*1.4))),H=Math.max(6,Math.round(Math.min(150,q.boy*W/q.en))),r=await tsSeritOku(Z,kesit(q,q.en,q.boy,W,H));q.a0=r.y0/H;q.a1=r.y1/H;
      const n=(a,b)=>({x:q.x+q.ux*a*q.en+q.vx*b*q.boy,y:q.y+q.uy*a*q.en+q.vy*b*q.boy}),p={topLeft:n(-.47,q.a0-.5),topRight:n(.47,q.a0-.5),bottomRight:n(.47,q.a1-.5),bottomLeft:n(-.47,q.a1-.5)};
      return r.L.map(e=>({text:e.r.text,format:e.r.format,isValid:true,position:p,kez:e.kez}));
    },
    // yan: 1 alt, -1 üst, 0 kutunun kendisi (barkod hiç seçilmiyorsa); ters: yazı baş aşağı duruyor olabilir (telefon yan tutulmuş).
    yazi(q,yan,ters,bilinen){
      const by=q.boy*(q.a1-q.a0),ek=yan?Math.min(q.en*.3,Math.max(by*1.4,q.en*.13)):q.boy,o={...q},m=yan?q.boy*((yan>0?q.a1:q.a0)-.5)+yan*ek/2:0,W=800;o.x+=o.vx*m;o.y+=o.vy*m;
      if(ters){o.ux=-o.ux;o.uy=-o.uy;o.vx=-o.vx;o.vy=-o.vy;}
      const g=kesit(o,q.en,ek,W,Math.max(24,Math.round(ek*W/q.en))),G=tsGri(g),R=[];
      for(const t of[true,false])for(const s of tsYaziSatir(G,g.width,g.height,t))for(const r of tsYaziCoz(tsAg(),s,bilinen))if(tsKodTur(r.t,bilinen)===3)R.push(r);
      return R.sort((a,b)=>(b.stok?1:0)-(a.stok?1:0)||b.ort-a.ort)[0]||null;
    }};
  return T;
}
// Harici kamerayla çekilen fotoğraftan okuma: önce tamamı, çıkmazsa şerit şerit (uzaktan çekilmiş ya da çizik etiket ancak yakından okunuyor), en son aydınlatılmış hali.
const tsKodAyar=ham=>ham?{...TS_KOD_AYAR,formats:[...TS_KOD_AYAR.formats,'EAN13','EAN8','UPCA','UPCE']}:TS_KOD_AYAR;
async function tsFotoOku(Z,kaynak,W,H,stok,ham=false){
  const k=Math.min(1,2600/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k),c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(kaynak,0,0,w,h);
  const bak=async(g,ek)=>tsKodlar(await Z.readBarcodes(g,{...tsKodAyar(ham),...ek}),stok,ham).filter(r=>r.tur);
  const tek=L=>[...new Map(L.map(r=>[ham?r.t:tsSeriSade(r.t),r])).values()],iyi=L=>{const s=L.filter(r=>r.tur===3);return tek(s.length?s:L);},var3=L=>L.some(r=>r.tur===3);
  let L=await bak(x.getImageData(0,0,w,h),{tryRotate:true,tryInvert:true});if(var3(L))return iyi(L);
  const T=tsTarayici();T.al(kaynak,0,0,W,H,2600);const Y=T.yerler();for(const q of Y)L=L.concat(tsKodlar(await T.oku(Z,q),stok,ham).filter(r=>r.tur));if(var3(L))return iyi(L);
  const b=Math.round(h*.16);
  for(const en of [.5,.8])for(let y=0;y+b<=h;y+=Math.round(b*.5)){
    const e=Math.round(w*en);L=L.concat(await bak(x.getImageData(Math.round((w-e)/2),y,e,b),{tryInvert:y%2===1}));if(var3(L))return iyi(L);
  }
  // Fotoğrafın ortası kendi çözünürlüğünde: küçük barkod küçültülünce çizgileri birbirine karışır.
  if(k<1){const e=Math.min(W,2600),f=Math.min(H,1400);c.width=e;c.height=f;x.drawImage(kaynak,(W-e)/2,(H-f)/2,e,f,0,0,e,f);L=L.concat(await bak(x.getImageData(0,0,e,f),{tryRotate:true}));if(var3(L))return iyi(L);c.width=w;c.height=h;x.drawImage(kaynak,0,0,w,h);}
  L=L.concat(await bak(tsKareSik(x.getImageData(0,0,w,h)),{}));if(var3(L))return iyi(L);
  L=L.concat(await bak(tsKareAc(x.getImageData(0,0,w,h)),{tryRotate:true}));if(var3(L))return iyi(L);
  if(ham)return iyi(L);
  // Barkod okunmuyorsa yazısı: stoktaki bir numarayla aynıysa doğrudan, değilse sorularak (tur 1).
  const R=[];for(const q of Y.slice(0,3))for(const yan of[1,-1])for(const ters of Math.abs(q.ux)<.8?[false,true]:[false]){const r=T.yazi(q,yan,ters,stok);if(r&&(r.stok||r.en>.6))R.push({t:r.t,tur:r.stok?3:1});}
  return iyi(R.concat(L));
}
// Canlı flaş düğmesi yalnız ışığı açabilen tarayıcıda çıkar (Chrome, yeni Safari). Firefox'ta kamera flaşı hiç yok (kaynağında `torch` geçmiyor; 162 ve 164, 27.12.2026);
// orada "Harici Kamera" telefonun kendi kamerasını açar (kullanıcı isteği, 2026-12-27: "flaş butonu cidden çalışmıyo… Harici Kamera butonu gibi bişey yap").
function tsKameraIsik(iz,dugme,uyar=()=>{}){
  let destek;
  try{destek=iz.getCapabilities?.().torch;}catch(e){}
  const durum=()=>{try{return iz.getSettings?.().torch;}catch(e){}};
  const varMi=(Array.isArray(destek)?destek.includes(true):destek??(typeof durum()==='boolean'))&&typeof iz.applyConstraints==='function';
  const goster=ac=>{
    dugme.hidden=!varMi;dugme.disabled=false;
    dugme.setAttribute('aria-pressed',ac==null?'mixed':String(ac));
    dugme.setAttribute('aria-label',ac===false?'Flaşı aç':'Flaşı kapat');
    dugme.removeAttribute('data-on');
  };
  goster(varMi&&durum()===true);
  dugme.onclick=async()=>{
    if(!varMi||dugme.disabled||iz.readyState==='ended')return;
    const ac=dugme.getAttribute('aria-pressed')==='false';
    dugme.disabled=true;
    // Tarayıcı bir kısıtı hata vermeden atlayabilir. Kameranın yanıtını kontrol et.
    let kabul=false;
    for(const ayar of [{torch:{exact:ac}},{advanced:[{torch:ac}]}]){
      try{await iz.applyConstraints(ayar);kabul=true;}catch(e){continue;}
      if(iz.readyState==='ended')return;
      if(durum()!==ac)await new Promise(r=>setTimeout(r,240));
      if(iz.readyState==='ended')return;
      if(durum()===ac)return goster(ac);
    }
    if(iz.readyState==='ended')return;
    const son=durum()??(kabul?null:!ac);
    goster(son);
    if(son!==ac)uyar(son===null?'Kamera flaş durumunu bildirmedi.':ac?'Flaş açılamadı. Tekrar dene.':'Flaş kapanmadı. Okuyucuyu kapatabilirsin.');
  };
}
const TS_KAMERA_CSS=`:host{all:initial}
dialog{--m:#98e4c5;--md:#112b24;--t:#eaf5f1;--s:#c3d5d0;--k:#10181bcc;--c:#ffffff30;color-scheme:dark;box-sizing:border-box;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;outline:0;overflow:hidden;background:#000;color:var(--t);font:16px/1.35 system-ui,-apple-system,sans-serif;touch-action:none;overscroll-behavior:contain}
*{box-sizing:border-box}[hidden]{display:none!important}
video,canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.b :is(video,canvas){object-fit:cover}
button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}button:active{opacity:.7}button:focus-visible{outline:3px solid var(--m);outline-offset:2px}
svg{display:block;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
dialog.slip[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto;grid-template-columns:100%}
.slip :is(video,canvas){position:relative;grid-area:2/1;min-height:0;min-width:0}
.slip .u{position:relative;grid-row:1;padding:calc(4px + env(safe-area-inset-top,0px)) 8px 4px}
.slip .y{width:44px;height:44px}
.slip .a{position:relative;grid-row:3;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));gap:4px}
.slip .c{width:60px;height:60px}
.slip .d{min-height:48px;padding:0 6px}
.slip .n{padding:4px 8px}
.u{position:absolute;z-index:2;top:0;left:0;right:0;display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 12px}
.u b{flex:1;min-width:0;padding:11px 16px;border-radius:18px;background:var(--k);font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.y{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:50%;background:var(--k);border:1px solid var(--c)}.y[aria-pressed=true]{background:var(--m);color:var(--md)}
.h{--r:#ffffffb0;position:absolute;left:5%;right:5%;top:42%;height:min(44vh,360px);transform:translateY(-50%);border:3px solid var(--r);border-radius:26px;box-shadow:0 0 0 200vmax #0006}
.h[data-h=degil],.h[data-h=cok]{--r:#ffc56b}.h[data-h=oku],.h[data-h=tamam]{--r:var(--m)}.h[data-h=tamam]{border-width:7px}
.iz{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;stroke-width:3}.iz polygon{fill:#98e4c540;stroke:var(--m)}.iz [data-t="0"]{fill:#ffc56b2e;stroke:#ffc56b;stroke-dasharray:7 6}
.n[data-k=degil]{background:#4a3719;color:#ffd49a}.n[data-k=oku]{background:#1d4637;color:#b8efd5}
/* Okundu ekranı (kullanıcı seçimi B, 2026-12-27): barkodun çevresinde kart; üstü okunan barkodun kendisi, altı ne olduğu. */
.et{position:absolute;z-index:1;left:5%;right:5%;max-width:520px;margin:0 auto;border:4px solid var(--m);border-radius:30px;overflow:hidden;box-shadow:0 0 0 200vmax #0a0f11c4,0 0 44px #98e4c566}
.et .g{padding:18px;background:radial-gradient(90% 120% at 100% 0,#98e4c538,transparent 70%),#10191c}
.et .s1{display:flex;align-items:center;justify-content:space-between;gap:12px}.et strong{min-width:0;font:700 30px/1 system-ui;letter-spacing:.3px;font-variant-numeric:tabular-nums;white-space:nowrap}.et em{font-style:normal;font-weight:800;font-size:1.47em;color:#ffb454}
.et strong[data-u="1"]{font-size:21px;letter-spacing:0}.et strong[data-u="2"]{font-size:15px;letter-spacing:-.2px}
.et .t{flex:none;display:grid;place-items:center;width:50px;height:50px;border-radius:50%;background:var(--m);color:var(--md)}.et .t svg{width:31px;height:31px;stroke-width:3.2}
.et .s2{display:flex;flex-wrap:wrap;align-items:center;gap:8px 9px;margin-top:16px;font-weight:700;font-size:18px;white-space:nowrap}.et .s2 i{padding:5px 12px;border-radius:15px;color:#fff;font:700 14px/20px system-ui;max-width:100%;overflow:hidden;text-overflow:ellipsis}.et .s2 small{margin-left:auto;color:#b8efd5;font-weight:600;font-size:15px}.et .s2 small[data-d=yok]{margin-left:0;color:var(--s)}.et .s2 small[data-d=supheli]{color:#ffe08a}.et .s2 small[data-d=arizali]{color:#ffb3a8}
@media(prefers-reduced-motion:no-preference){.et{animation:et .2s ease-out}.et .t svg{animation:tk .28s .06s ease-out backwards}}@keyframes et{from{opacity:0;transform:scale(.96)}}@keyframes tk{from{transform:scale(.3)}}
.q .m{font-size:21px;font-variant-numeric:tabular-nums;letter-spacing:.3px;gap:0}.q .m b{margin-left:1px;padding:1px 5px;border-radius:8px;background:#112b24;color:#ffb454}.y[data-on],.d[data-on]{border:2px solid #ffc56b}.q{display:grid;gap:8px;width:100%}.d.g{width:100%}.sr .q{box-sizing:border-box;max-width:560px;padding:0 14px}.sr .a>button{width:calc(100% - 28px);max-width:532px}
@media(min-width:360px){.b .y[data-is=isik]{width:auto;min-width:112px;padding:0 14px;display:flex;align-items:center;justify-content:center;gap:5px;border-radius:18px;font-size:14px;font-weight:650}.b .y[data-is=isik]::after{content:attr(aria-label)}}
/* Peş peşe okutma: altta son okunanlar ve bitirme düğmesi durur, en yenisi büyüktür. */
.sr .h{top:31%;height:min(34vh,270px)}.sr .a{padding:0;gap:12px}
.tp{width:100%;max-width:560px;padding:14px 14px calc(16px + env(safe-area-inset-bottom,0px));border-radius:26px 26px 0 0;background:#10191c;box-shadow:0 -1px 0 var(--c)}
.tp .r{display:flex;align-items:center;gap:12px;min-height:46px;padding:0 0 0 4px;color:var(--s)}.tp .r+.r{border-top:1px solid #ffffff1c}
.tp .r>div{flex:1;min-width:0}.tp strong{display:block;font:700 17px/1.25 system-ui;font-variant-numeric:tabular-nums;color:var(--t);overflow-wrap:anywhere}.tp em{display:inline-block;font-style:normal;color:#ffb454}
.tp p{display:none;margin:5px 0 0;font:600 15px/1.35 system-ui}.tp p i{display:inline-block;margin-right:7px;padding:2px 9px;border-radius:10px;color:#fff;font:700 13px/18px system-ui}.tp p b{margin-right:7px;color:var(--t)}
.tp .r:first-child{min-height:74px;padding-bottom:10px}.tp .r:first-child strong{font-size:25px}.tp .r:first-child strong[data-u]{font-size:clamp(16px,4.8vw,20px)}.tp .r:first-child p{display:block}
.tp .r>span{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#1d4637;color:var(--m);font:800 19px/1 system-ui}.tp .r:first-child>span{width:44px;height:44px;background:var(--m);color:var(--md)}
.tp .r>span svg{width:60%;height:60%;stroke-width:3}.tp .r:not([data-h=yeni])>span{background:#5a4218!important;color:#ffd49a!important}
.tp .r button{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;color:var(--s)}.tp .r button svg{width:21px;height:21px}
.tp .d{width:100%;margin-top:10px;font-size:17px}
@media(prefers-reduced-motion:no-preference){.tp[data-yeni] .r:first-child>span{animation:tk .28s ease-out}}
.d svg{width:22px;height:22px;flex:none}
.a{position:absolute;z-index:2;left:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;gap:14px;padding:16px 16px calc(22px + env(safe-area-inset-bottom,0px))}
.n{max-width:100%;padding:11px 16px;border-radius:18px;background:var(--k);text-align:center;font-weight:600}.n[data-k=hata]{background:#54272b;color:#ffc9c3}
.s{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:14px;width:100%}.s>:first-child{justify-self:start}
.s .d{padding:0 8px;font-size:15px;width:100%}
.lensler{display:grid;gap:6px;width:min(100%,420px);max-height:65vh;overflow:auto;background:#10181b;border-radius:20px;padding:8px}
.lensler .d{min-height:46px;font-size:15px;overflow-wrap:anywhere}.lensler [aria-pressed=true]{color:var(--m);border-color:var(--m)}
.c{width:80px;height:80px;border-radius:50%;background:#fff;border:6px solid #000;box-shadow:0 0 0 4px #fff}
.d{display:flex;align-items:center;justify-content:center;gap:8px;min-height:56px;padding:0 20px;border-radius:20px;background:var(--k);border:1px solid var(--c);font-weight:700;text-align:center}.d.m{background:var(--m);color:var(--md);border-color:transparent}
.o{display:grid;grid-template-columns:1fr 1.4fr;gap:10px;width:100%}
@media(orientation:landscape){.h{top:46%;height:58%}}
@media print{:host{display:none!important}}`;
// Barkodun yakın kadrajı, Mozilla ve panelde aynıdır. Fotoğraf yakınlaştırılmaz, telefonun kendi kamerası kadar alan görür.
const TS_KADRAJ=1.3;
function tsArkaLensler(L){
  return L.filter(x=>x.kind==='videoinput'&&x.deviceId&&/back|rear|environment|arka/i.test(x.label)&&
    !/front|ön kamera|depth/i.test(x.label));
}
function tsAnaArka(L){
  const adaylar=tsArkaLensler(L).filter(x=>!/ultra|tele|dual|triple|çift|üçlü|macro|makro|0[.,][56]\s*[×x]/i.test(x.label));
  return adaylar.find(x=>/\b(main|primary|ana)\b|(?:^|[^\w.,])1(?:[.,]0)?\s*[x×](?!\w)/i.test(x.label))||
    adaylar.find(x=>/\bwide\b|geni[şs]/i.test(x.label))||
    adaylar.find(x=>/\b(camera2?|kamera)\s*[:#-]?\s*0\b(?![.,]\d)/i.test(x.label))||
    adaylar.find(x=>/^(back|rear) camera$|^arka kamera$/i.test(x.label));
}
async function tsKameraAkis(barkod,aktif,secim={},elle){
  const m=navigator.mediaDevices,iste=(id,[w,h]=[1920,1080])=>m.getUserMedia({audio:false,video:{...(!id?{facingMode:{ideal:'environment'}}:{deviceId:{exact:id}}),width:{ideal:w},height:{ideal:h},...(id&&h!==1080?{resizeMode:'none'}:{})}});
  if(barkod)return iste();
  // Android önceki kamerayı geç bırakır, hemen ardından açılan kamera "Starting videoinput failed" ile düşer. Yalnız bu geçici hata yeniden denenir.
  const ac=async(id,boy)=>{
    for(let n=1;;n++)try{return await iste(id,boy);}catch(e){
      if(n>3||!aktif()||!/Abort|NotReadable/.test(e.name))throw e;
      await new Promise(r=>setTimeout(r,n*300));
    }
  };
  const anahtar='ts-foto-lens',kimlik=s=>s.getVideoTracks()[0]?.getSettings?.().deviceId;
  // Yönü belirtilmeyen aygıtlar elle seçilebilir, otomatik seçim yalnız arka kameralar arasından yapılır.
  const listele=async()=>{try{secim.liste=(await m.enumerateDevices()).filter(x=>x.kind==='videoinput'&&x.deviceId&&!/front|ön kamera|depth|facing user/i.test(x.label));}catch{secim.liste=[];}};
  let s,id=elle;
  secim.uyari='';secim.hazir=false;
  if(elle===undefined){
    let kayit;
    try{kayit=localStorage.getItem(anahtar);}catch{}
    // Geçen açılışta bulunan lens ve boy doğrudan istenir, kamera bir kez açılır. Açılmazsa kayıt unutulur ve aşağıdaki yoldan yeniden bulunur.
    const on=tsFotoAcilis(kayit);
    if(on)try{
      s=await ac(on.id,on.b);
      if(kimlik(s)===on.id){secim.hazir=true;if(aktif())listele();return s;}
      s.getTracks().forEach(t=>t.stop());
    }catch(e){
      if(!aktif()||/NotAllowed|Security/.test(e.name))throw e;
    }
    if(on)tsFotoUnut();
    s=await ac();
    if(!aktif())return s;
    await listele();
    if(!aktif())return s;
    // Barkod okuyucunun açtığı akışı koru. Benzer etiketler lens değiştirmek için yeterli değil.
    const mevcut=kimlik(s),etiket=[s.getVideoTracks()[0]?.label,secim.liste.find(x=>x.deviceId===mevcut)?.label].join(' ');
    const ultra=/ultra|0[.,][56]\s*[×x]/i.test(etiket);
    id=secim.liste.find(x=>x.deviceId===kayit)?.deviceId;
    if(!id&&ultra)id=tsAnaArka(secim.liste.filter(x=>x.deviceId!==mevcut))?.deviceId;
    if(!id||mevcut===id){
      if(!id&&ultra)secim.uyari='Ana lens bulunamadı. Lens menüsünden telefon kamerasını aç.';
      return s;
    }
    s.getTracks().forEach(t=>t.stop());
  }else if(!elle){
    try{localStorage.removeItem(anahtar);}catch{}
    tsFotoUnut();
    return tsKameraAkis(false,aktif,secim);
  }
  try{
    s=await ac(id);
    const gercek=kimlik(s);
    if(gercek&&gercek!==id)secim.uyari='Seçilen lens açılmadı. Lens menüsünden telefon kamerasını aç.';
    else if(elle&&aktif())try{localStorage.setItem(anahtar,id);}catch{}
    return s;
  }catch(e){
    if(!aktif()||/NotAllowed|Security/.test(e.name))throw e;
    // Açılmayan lens unutulur, yoksa her fotoğrafta yeniden denenir.
    try{if(localStorage.getItem(anahtar)===id)localStorage.removeItem(anahtar);}catch{}
    secim.uyari='Seçilen lens açılamadı. Varsayılan kamera açık.';
    return ac();
  }
}
// Fotoğraf 4:3'tür: 16:9 görüntü sensörün kenarlarını keser. Boy açılışta istenmez, çünkü Firefox lensi istenen boya göre seçer ve geniş açıya geçebilir; açık kameranın boyu değiştirilir.
// Önizleme de bu boyda akar ve Firefox her kareyi tam boyda kopyalar: 5 megapikselde telefon yetişemiyor, görüntü takılıyordu (kullanıcı, 2027-01-02). Bu yüzden 1440 satırlık en küçük 4:3 boy seçilir.
// exact boy kamerada yoksa kamera kapatılmadan geri çevrilir; hiçbiri yoksa en yakın boy denenir, o da yoksa ilk görüntü kalır.
async function tsFotoBoy(iz,aktif){
  if(typeof iz?.applyConstraints!=='function')return;
  const iyi=()=>{const {width:w,height:h}=iz.getSettings?.()||{},k=Math.min(w,h);return k>=1440&&Math.abs(Math.max(w,h)/k-4/3)<.03;};
  for(const [w,h] of [[1920,1440],[2048,1536],[2560,1920],[2592,1944],[3264,2448],[4000,3000]]){
    if(iyi()||!aktif())return;
    try{await iz.applyConstraints({width:{exact:w},height:{exact:h},resizeMode:'none'});}catch{}
  }
  for(const [w,h] of [[2592,1944],[3264,2448],[4000,3000],[1920,1440],[1920,1080]]){
    if(iyi()||!aktif())return;
    try{await iz.applyConstraints({width:{ideal:w},height:{ideal:h}});}catch{}
  }
}
// Firefox her boy ya da lens değişikliğinde kamerayı kapatıp baştan açar. İlk açılışta bulunan lens ve boy bu telefonda saklanır, sonraki açılış tek seferde olur.
// {id, b:[en,boy], l: elle seçilen lens ya da '', t}. 30 gün, 4:3 bulunamadıysa bir gün geçerlidir.
const TS_FOTO_ACILIS='ts-foto-acilis';
function tsFotoAcilis(lens){
  try{const k=JSON.parse(localStorage.getItem(TS_FOTO_ACILIS)),[w,h]=k.b;return k.id&&w>0&&h>0&&k.l===(lens||'')&&Date.now()-k.t<(h>=1440?30:1)*864e5?k:null;}catch{return null;}
}
function tsFotoUnut(){try{localStorage.removeItem(TS_FOTO_ACILIS);}catch{}}
function tsFotoHatirla(iz,secim){
  const {deviceId:id,width:w,height:h}=iz.getSettings?.()||{};if(!id||!w||!h||secim.uyari)return;
  try{localStorage.setItem(TS_FOTO_ACILIS,JSON.stringify({id,b:[Math.max(w,h),Math.min(w,h)],l:localStorage.getItem('ts-foto-lens')||'',t:Date.now()}));}catch{}
}
function tsKareAl(v,c,z){
  const W=v.videoWidth,H=v.videoHeight,w=c.width=Math.round(W/z),h=c.height=Math.round(H/z);
  c.getContext('2d').drawImage(v,(W-w)/2,(H-h)/2,w,h,0,0,w,h);
}
function tsGorunen(W,H,vr,z){
  const s=Math.max(vr.width/W,vr.height/H)*z,gw=vr.width/s,gh=vr.height/s;
  return {s,gw,gh,gx:(W-gw)/2,gy:(H-gh)/2,ox:(vr.width-W*s)/2,oy:(vr.height-H*s)/2};
}
function tsKameraAc(tur,o){
  document.activeElement?.blur?.();
  return new Promise(cevap=>{
    const barkod=tur==='barkod',host=document.createElement('ts-kamera'),kok=host.attachShadow({mode:'open'});
    kok.innerHTML='<style>'+TS_KAMERA_CSS+'</style><dialog'+(barkod?' class="b'+(o.seri?' sr':'')+'"':'')+'><video playsinline muted autoplay></video><canvas hidden></canvas>'+(barkod?'<div class="h" hidden></div><svg class="iz" aria-hidden="true"></svg>':'')+
      '<div class="u"><b></b><button type="button" class="y" data-is="isik" aria-label="Flaş" aria-pressed="false" hidden><svg viewBox="0 0 24 24"><path d="M13 2 5 14h6l-1 8 9-13h-6z"/></svg></button><button type="button" class="y" data-is="kapat" aria-label="Kapat"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>'+
      '<div class="a"><div class="n" role="status">Kamera açılıyor…</div>'+(barkod?'<div class="q" hidden></div><button type="button" class="d g" data-is="harici" hidden><svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/></svg>Harici Kamera</button><input type="file" accept="image/*" capture="environment" hidden>'+(o.seri?'<div class="tp"><div class="rl"></div><button type="button" class="d" data-is="kapat">Kapat</button></div>':''):'<div class="s" hidden><button type="button" class="d" data-is="dosya">Dosya seç</button><button type="button" class="c" data-is="cek" aria-label="Fotoğraf çek"></button><button type="button" class="d" data-is="lens">Lens</button></div><div class="lensler" hidden></div><input class="telefon" type="file" accept="image/*" capture="environment" hidden><div class="o" hidden><button type="button" class="d" data-is="tekrar">Tekrar çek</button><button type="button" class="d m" data-is="kullan">Kullan</button></div>')+'</div></dialog>';
    const $=s=>kok.querySelector(s),d=$('dialog'),v=$('video'),tuval=$('canvas'),not=$('.n');$('.u b').textContent=o.ad||(barkod?'Barkod okut':'Fotoğraf çek');
    if(!barkod&&/slibi$/i.test(o.ad))d.classList.add('slip');
    const zoom=barkod?TS_KADRAJ:1;
    if(zoom>1)v.style.transform='scale('+zoom+')';
    let akis=null,iz=null,bitti=false,zaman=0,nesil=0,ses=null,disari=false;
    const ham=barkod&&!!o.ham,stok=ham?new Set():barkod?tsStokSeri():null,isik=$('[data-is=isik]'),harici=$('[data-is=harici]'),dosya=barkod?$('input'):null,dokunmatik=navigator.maxTouchPoints>0;
    const yaz=(t,k)=>{if(not.textContent!==t)not.textContent=t;not.hidden=!t;not.dataset.k=k||'';};
    const secim={liste:[]},telefon=$('.telefon'),lensler=$('.lensler');
    const sondur=()=>{nesil++;clearTimeout(zaman);akis?.getTracks().forEach(t=>t.stop());akis=null;};
    const kaldir=()=>{document.removeEventListener('visibilitychange',arka);removeEventListener('pagehide',cik);{const s=ses;ses=null;if(s)setTimeout(()=>s.close().catch(()=>{}),450);}if(d.open)d.close();host.remove();};
    const bitir=sonuc=>{if(bitti)return kaldir();bitti=true;sondur();v.srcObject=null;kaldir();cevap(sonuc??null);};
    const cik=()=>bitir(null),arka=()=>{
      if(document.hidden){if(!disari)cik();}
      // Harici kameradan fotoğrafsız dönülür de tarayıcı bunu bildirmezse canlı okuma kendisi sürer.
      else if(disari)setTimeout(()=>{if(disari&&!bitti&&!document.hidden)canli();},2500);
    };
    // iPhone kamera açılırken sesi durdurabilir; durmuşsa önce sürdürülür.
    const bip=ne=>{try{const s=ses;if(!s)return;if(s.state==='running')tsOkumaSesi(s,ne);else s.resume().then(()=>{if(s.state==='running')tsOkumaSesi(s,ne);}).catch(()=>{});}catch(e){}};
    // Peş peşe okutma: numara çağırana sorulur, kamera açık kalır. o.seri(no) → {hal:'yeni'|'var'|'yok',ad,banka,renk,alt}; o.geri(no) seçimi geri alır; o.say() seçili sayısı.
    let tepsi=[],sonT='',sonG=0,sus=0,soru=false;const red=new Set();
    const tepsiCiz=yeni=>{
      const k=$('.tp'),n=o.say(),y=(e,t,c)=>{const x=document.createElement(e);if(t)x.textContent=t;if(c)x.className=c;return x;};
      k.toggleAttribute('data-yeni',!!yeni);
      $('.rl').replaceChildren(...tepsi.slice(0,3).map(r=>{
        const d=y('div','','r'),i=y('span'),m=y('div'),st=y('strong',r.no.slice(0,-3)),p=y('p');d.dataset.h=r.hal;if(r.no.length>15)st.dataset.u=1;st.append(y('em',r.no.slice(-3)));
        i.innerHTML=r.hal==='yeni'?'<svg viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>':'!';
        if(r.ad)p.append(y('b',r.ad));if(r.banka){const b=y('i',r.banka);b.style.background=r.renk;p.append(b);}if(r.alt)p.append(r.alt);m.append(st,p);d.append(i,m);
        if(r.hal==='yeni'){const x=y('button');x.type='button';x.dataset.is='geri';x.dataset.no=r.no;x.setAttribute('aria-label',r.no+' seçimini geri al');x.innerHTML='<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>';d.append(x);}
        return d;
      }));
      const b=k.querySelector('.d');b.textContent=n?'Bitti · '+n+' seçili':'Kapat';b.classList.toggle('m',!!n);
    };
    const ardisik=t=>{
      let no=tsSeriYaz(t);if(/^\d{24}$/.test(no))no=no.slice(-16);
      const r=o.seri(no)||{hal:'yok'};sonT=t;sonG=performance.now();sus=sonG+1100;
      // Seçilmeyenin satırı yalnız en üstte bir kez durur; seçilenler sırasını korur.
      tepsi=[{...r,no},...tepsi.filter(x=>x.no!==no&&x.hal==='yeni')];tepsiCiz(true);
      const iyi=r.hal==='yeni';$('.h').dataset.h=iyi?'tamam':'degil';yaz(iyi?'Seçildi, sıradaki cihaz':r.hal==='var'?'Bunu zaten seçtin':r.alt||'Listede yok',iyi?'oku':'degil');
      try{navigator.vibrate?.(iyi?[70,40,70]:r.hal==='var'?60:260);}catch(e){}bip(r.hal);
      if(iz?.readyState!=='live')ac();
    };
    // Numara hemen verilir; sonuç bir an ekranda kalır, dokununca kapanır.
    const okundu=(t,kutu)=>{
      if(bitti)return;soru=false;$('.q').hidden=true;if(o.seri)return ardisik(t);bitti=true;
      // Kamera kapanınca görüntü kaybolmasın diye son kare tuvale alınır.
      const kare=!!(v.srcObject&&v.videoWidth);if(kare)try{tsKareAl(v,tuval,zoom);tuval.hidden=false;}catch(e){}
      try{v.pause();}catch(e){}sondur();
      const no=ham?t:tsSeriYaz(t);cevap(o.liste?tsSeriSade(no):no);
      try{navigator.vibrate?.([70,40,70]);}catch(e){}
      bip('yeni');
      $('.h').hidden=false;$('.iz').replaceChildren();
      // Barkodun olduğu yer açık kalır; altında yalnız stok kaydından bilinen yazar, bilinmeyen uydurulmaz.
      const hr=$('.h').getBoundingClientRect(),bos=innerHeight-300,n=stok.size?window.tsStokNe?.(no):null,w=document.createElement('div');w.className='et';w.setAttribute('role','status');
      w.innerHTML='<div class="p"></div><div class="g"><div class="s1"><strong></strong><span class="t"><svg viewBox="0 0 24 24" role="img" aria-label="Okundu"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg></span></div><div class="s2" hidden></div></div>';
      const em=document.createElement('em'),st=w.querySelector('strong'),s2=w.querySelector('.s2'),ek=(e,t)=>{const x=document.createElement(e);x.textContent=t;s2.append(x);return x;};
      em.textContent=no.slice(-3);st.append(no.slice(0,-3),em);st.dataset.u=no.length>18?2:no.length>12?1:0;
      if(n){if(n.model)ek('span',n.model);if(n.banka)ek('i',n.banka).style.background=n.renk;ek('small','Stokunda, '+({saglam:'sağlam',supheli:'şüpheli',arizali:'arızalı'}[n.durum]||'türü belli değil')).dataset.d=n.durum;}
      else if(stok.size)ek('small',stok.has(tsSeriSade(no))?'Stokunda var':'Stokunda yok').dataset.d=stok.has(tsSeriSade(no))?'':'yok';
      s2.hidden=!s2.childElementCount;
      // Kartın üstü okunan barkodun olduğu yerde açık kalır.
      if(kare){const h=Math.min(170,Math.max(84,kutu?kutu[1]-kutu[0]+34:150)),orta=kutu?(kutu[0]+kutu[1])/2:hr.top+h/2,ust=Math.max(72,Math.min(Math.max(72,bos-h),orta-h/2)),ac=orta<ust+h;w.style.top=ust+'px';w.querySelector('.p').style.height=(ac?h:0)+'px';}else w.style.top='34%';
      $('.h').hidden=true;$('.a').replaceChildren();d.append(w);d.addEventListener('click',kaldir);setTimeout(kaldir,o.sure||1700);
    };
    const hata=t=>{yaz(t,'hata');if(!barkod){$('.s').hidden=false;$('.c').hidden=true;}else{harici.hidden=!dokunmatik;$('.h').hidden=true;$('.iz').replaceChildren();}};
    kok.addEventListener('click',e=>{
      const is=e.target.closest('[data-is]')?.dataset.is;if(!is)return;e.preventDefault();
      if(is==='kapat')cik();
      // Telefonun kamerası iki uygulamada birden açılmaz; önce buradaki kapanır.
      else if(is==='harici'){disari=true;sondur();v.srcObject=null;$('.h').hidden=true;$('.iz').replaceChildren();$('.q').hidden=true;isik.hidden=true;yaz('Flaşı telefonun kamerasında aç, barkodu çek');dosya.value='';dosya.click();}
      else if(is==='sec'){$('.q').hidden=true;okundu(e.target.closest('button').dataset.no);}
      else if(is==='canli')canli();
      else if(is==='degil'){for(const y of $('.q').querySelectorAll('[data-no]'))red.add(tsSeriSade(y.dataset.no));soru=false;$('.q').hidden=true;}
      else if(is==='geri'){const no=e.target.closest('button').dataset.no;o.geri(no);tepsi=tepsi.filter(x=>x.no!==no);tepsiCiz();}
      else if(is==='lens'){
        const id=iz?.getSettings?.().deviceId;
        lensler.replaceChildren(dg('Telefon kamerası','telefon','d m'),dg('Otomatik','oto','d'));
        secim.liste.forEach((x,i)=>{
          const b=dg((i+1)+' · '+(x.label||'Kamera'),'degistir','d');
          b.dataset.sira=i;b.setAttribute('aria-pressed',String(x.deviceId===id));lensler.append(b);
        });
        lensler.append(dg('Geri','lensKapat','d'));$('.s').hidden=true;lensler.hidden=false;yaz('');
      }
      else if(is==='lensKapat'){lensler.hidden=true;$('.s').hidden=false;yaz(secim.uyari);}
      else if(is==='degistir'||is==='oto'||is==='telefon'){
        lensler.hidden=true;sondur();v.srcObject=null;iz=null;isik.hidden=true;
        if(is==='telefon'){disari=true;telefon.value='';telefon.click();}
        else ac(is==='oto'?'':secim.liste[e.target.closest('button').dataset.sira].deviceId);
      }
      else if(is==='dosya')bitir('dosya');
      else if(is==='cek'){
        if(!v.videoWidth)return;tsKareAl(v,tuval,zoom);
        tuval.hidden=false;v.hidden=true;$('.s').hidden=true;$('.o').hidden=false;yaz('Yazılar okunuyor mu?');
      }
      else if(is==='tekrar'){tuval.hidden=true;v.hidden=false;$('.o').hidden=true;$('.s').hidden=false;yaz('');}
      else if(is==='kullan')tuval.toBlob(b=>{if(!b){yaz('Fotoğraf kaydedilemedi, tekrar çek.','hata');return;}bitir(new File([b],o.dosya||'fotograf.jpg',{type:'image/jpeg',lastModified:Date.now()}));},'image/jpeg',.9);
    });
    d.addEventListener('cancel',e=>{e.preventDefault();cik();});
    document.addEventListener('visibilitychange',arka);addEventListener('pagehide',cik);
    document.documentElement.append(host);d.tabIndex=-1;d.showModal();d.focus();
    if(barkod)try{ses=new AudioContext();}catch(e){}
    if(o.seri)tepsiCiz();
    let okuyucu=barkod?tsOkuyucu():null;okuyucu?.catch(()=>{});
    const dg=(t,is,c)=>{const y=document.createElement('button');y.type='button';y.className=c;y.dataset.is=is;y.textContent=t;return y;};
    // Seçenekler: her numara bir düğme, son üç hanesi belirgin.
    const sorCiz=(L,son,is)=>{$('.q').replaceChildren(...L.slice(0,4).map(t=>{const no=ham?t:tsSeriYaz(t),y=dg(no.slice(0,-3),'sec','d m'),e=document.createElement('b');e.textContent=no.slice(-3);y.append(e);y.dataset.no=t;return y;}),dg(son,is,'d'));$('.q').hidden=false;};
    // Kamera açıkken soru: görüntü okunmayı sürdürür, barkod okunursa soru kendiliğinden kapanır.
    const sor=(L,t)=>{L=L.filter(x=>!red.has(tsSeriSade(x)));if(!L.length||soru||bitti)return;soru=true;$('.h').dataset.h='cok';yaz(t,'degil');sorCiz(L,L.length>1?'Hiçbiri':'Hayır','degil');};
    const canli=t=>{disari=false;if(!barkod){ac();return;}soru=false;$('.q').hidden=true;if(t)sus=performance.now()+4500;ac();if(t)yaz(t,'hata');};
    telefon?.addEventListener('cancel',()=>{if(disari&&!bitti)canli();});
    telefon?.addEventListener('change',()=>{
      const f=telefon.files[0];if(bitti)return;
      if(f)bitir(o.dosya&&f.type==='image/jpeg'?new File([f],o.dosya,{type:f.type}):f);
      else if(disari)canli();
    });
    dosya?.addEventListener('cancel',()=>{if(!bitti)canli();});
    dosya?.addEventListener('change',async()=>{
      const f=dosya.files[0];if(!f||bitti)return;disari=false;sondur();v.srcObject=null;$('.h').hidden=true;yaz('Fotoğraf okunuyor…');
      let L=null;
      try{const Z=await(okuyucu=okuyucu.catch(()=>tsOkuyucu())),b=await createImageBitmap(f);L=await tsFotoOku(Z,b,b.width,b.height,stok,ham);b.close?.();}catch(e){}
      if(bitti)return;
      const S=(L||[]).filter(r=>r.tur===3);
      // Listeyle okutmada bir fotoğraftaki bütün seriler sırayla sorulur; seçilen yine alttaki listede görünür.
      if(o.seri&&S.length){for(const r of S.slice(0,8))okundu(r.t);return;}
      if(S.length===1&&L.length===1)return okundu(S[0].t);
      if(!L?.length)return canli(L?'Fotoğrafta barkod bulunamadı. Yaklaşıp yeniden çek.':'Fotoğraf okunamadı. Yeniden dene.');
      yaz(L.length>1?'Birkaç numara çıktı, doğrusunu seç':'Bu numara mı?');
      sorCiz(L.map(r=>r.t),'Hiçbiri','canli');
    });
    const ac=elle=>{const benim=++nesil;yaz('Kamera açılıyor…');tsKameraAkis(barkod,()=>!bitti&&benim===nesil,secim,elle).then(async s=>{
      if(bitti||benim!==nesil){s.getTracks().forEach(t=>t.stop());return;}
      akis=s;iz=s.getVideoTracks()[0];iz.addEventListener('ended',()=>{if(!bitti&&benim===nesil)hata('Kamera kapandı. Pencereyi kapatıp yeniden aç.');});
      // Hatırlanan ayarla kare hiç gelmezse play() da bitmez; kayıt silinir, kamera eski yoldan açılır.
      if(secim.hazir&&v.requestVideoFrameCallback){
        let kare=false;v.requestVideoFrameCallback(()=>{kare=true;});
        setTimeout(()=>{if(kare||bitti||benim!==nesil||akis!==s||document.hidden)return;tsFotoUnut();sondur();ac(elle);},3000);
      }
      v.srcObject=s;try{await v.play();}catch(e){}
      if(bitti||benim!==nesil)return;
      if(!barkod){
        // Bazı çok lensli kameralarda tek aygıt 0,5× ile açılır.
        try{
          const z=iz.getCapabilities?.().zoom;
          if(z?.min<=1&&z.max>=1&&iz.getSettings?.().zoom<1)await iz.applyConstraints({zoom:1});
        }catch{}
        if(!secim.boysuz&&!secim.hazir)await tsFotoBoy(iz,()=>!bitti&&benim===nesil);
        if(bitti||benim!==nesil)return;
        // Boy değişince görüntü donduysa kamera ilk haliyle yeniden açılır.
        if(!secim.boysuz&&!secim.hazir&&v.requestVideoFrameCallback&&!await new Promise(r=>{v.requestVideoFrameCallback(()=>r(true));setTimeout(r,3000);})){
          if(bitti||benim!==nesil)return;
          secim.boysuz=true;sondur();ac(elle);return;
        }
        if(bitti||benim!==nesil)return;
        if(!secim.hazir)tsFotoHatirla(iz,secim);
      }
      tsKameraIsik(iz,isik,t=>{if(!bitti&&benim===nesil&&barkod){sus=performance.now()+4000;yaz(t,'hata');harici.hidden=!dokunmatik;}});
      if(harici)harici.hidden=!dokunmatik||!isik.hidden;
      // Sürekli netleme isteğe bağlıdır; desteklemeyen tarayıcı atlar.
      try{if(iz.getCapabilities?.().focusMode?.includes?.('continuous'))iz.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});}catch(e){}
      if(!barkod){yaz(secim.uyari);$('.c').hidden=false;$('.s').hidden=false;return;}
      $('.h').hidden=false;if(!(performance.now()<sus))yaz('Barkod okuyucu hazırlanıyor…');
      let Z;try{Z=await okuyucu;}catch(e){if(!bitti)hata('Barkod okuyucu indirilemedi. İnterneti kontrol et ya da klavyedeki okuyucuyla devam et.');return;}
      if(!bitti&&benim===nesil){if(performance.now()>=sus)yaz('Barkodu göster, kendisi bulur');tara(Z,benim);}
    }).catch(e=>{
      if(bitti||benim!==nesil)return;
      hata(/NotAllowed|Security/.test(e?.name)?'Kamera izni verilmedi. Adres çubuğundaki kilit simgesinden bu site için Kamera iznini aç.':/NotFound|Overconstrained/.test(e?.name)?'Kamera bulunamadı.':'Kamera açılamadı. Başka bir uygulama kullanıyor olabilir.');
    });};
    // Ekranda görünen her yere bakılır; hizalamak gerekmez. Bir numara en az iki ayrı karede ve yeterince şeritten aynı okunmadan kabul edilmez, çerçevenin dışındaysa dört karede.
    // Tanınmayan biçimde daha uzun beklenir ki yandaki asıl seri görünebilsin. Ürün barkodu (EAN/UPC) okunmaz. Barkod bir saniye içinde okunmazsa yazısına bakılır:
    // stoktaki bir numarayla aynıysa doğrudan girilir, değilse "bu mu?" diye sorulur.
    function tara(Z,benim){
      const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),cer=$('.h'),cizim=$('.iz'),T=tsTarayici(),kanit=new Map(),yazilar=new Map();
      let sira=0,ysira=0,gordu=performance.now(),bas=gordu;
      const hal=(h,t,k)=>{if(soru||performance.now()<sus)return;cer.dataset.h=h;yaz(t,k);};
      const say=(M,k,z,p)=>{let e=M.get(k);if(!e||z-e.son>1500)M.set(k,e={n:0,puan:0,ilk:z});e.n++;e.puan+=p;e.son=z;return e;};
      const tur=async()=>{
        if(bitti||benim!==nesil)return;const t0=performance.now();
        try{
          const vr=d.getBoundingClientRect(),hr=cer.getBoundingClientRect(),W=v.videoWidth,H=v.videoHeight;
          if(W&&H&&vr.width){
            // s: ekran pikseli / görüntü pikseli. Görünen bölüm görüntünün (gx,gy) köşesinden başlar; bütün yerler ona göredir.
            const {s,ox,oy,gx,gy,gw,gh}=tsGorunen(W,H,vr,zoom);
            const ek=q=>[vr.left+ox+(gx+q.x)*s,vr.top+oy+(gy+q.y)*s],orta=(hr.top+hr.height/2-vr.top-oy)/s-gy;
            T.al(v,gx,gy,gw,gh,1920);const Y=T.yerler();let K=[];
            for(const q of Y.slice(0,4)){K.push(...tsKodlar(await T.oku(Z,q),stok,ham));if(performance.now()-t0>160||K.some(r=>r.tur===3))break;}
            for(const r of K)r.p=Object.fromEntries(Object.entries(r.p).map(([a,q])=>[a,{x:q.x/T.oran,y:q.y/T.oran}]));
            if(!K.some(r=>r.tur===3)){
              // Karekodlar ve okuyucunun kendi yolu. Dönüşümlü: bütün genişlik, ortası kendi çözünürlüğünde (küçük kod), ters renkli, yan duran. Karanlıkta görüntü aydınlatılır.
              const tip=++sira%4,yakin=tip%2===1&&gw>1500,sw=yakin?1200:gw,sx=(W-sw)/2,sy=Math.max(gy,(hr.top-vr.top-oy)/s),sh=Math.min(gy+gh-sy,hr.height/s),k=Math.min(1,1400/sw,Math.sqrt(9e5/(sw*sh)));
              c.width=Math.round(sw*k);c.height=Math.round(sh*k);x.drawImage(v,sx,sy,sw,sh,0,0,c.width,c.height);
              let g=x.getImageData(0,0,c.width,c.height),dk=1;if(T.isik<80){if(tip<3){g=tsKareSik(g);dk=4;}else tsKareAc(g);}
              for(const r of tsKodlar(await Z.readBarcodes(g,{...tsKodAyar(ham),tryInvert:tip===2,tryRotate:tip===3}),stok,ham)){r.p=Object.fromEntries(['topLeft','topRight','bottomRight','bottomLeft'].map(a=>[a,{x:sx+r.p[a].x/k-gx,y:sy+r.p[a].y*dk/k-gy}]));K.push(r);}
            }
            const S=tsKodSec(K,orta),z=performance.now();
            if(bitti||benim!==nesil)return;
            cizim.innerHTML=K.map(r=>'<polygon data-t="'+(r.tur?1:0)+'" points="'+[r.p.topLeft,r.p.topRight,r.p.bottomRight,r.p.bottomLeft].map(q=>ek(q).map(Math.round).join(',')).join(' ')+'"/>').join('');
            if(S.ne!=='yok')gordu=z;
            const kutu=r=>{const y=Object.values(r.p).map(q=>ek(q)[1]);return[Math.min(...y),Math.max(...y)];},ayni=(t,sn=1500)=>o.seri&&tsSeriSade(t)===tsSeriSade(sonT)&&z-sonG<sn;
            const al=(t,k)=>{okundu(t,k);kanit.clear();yazilar.clear();gordu=performance.now();};
            // Az önce seçilen cihaz görüntüde durdukça yeniden sayılmaz; çekilip tekrar gösterilirse sorulur.
            if(S.ne==='sec'&&ayni(S.sec.t))sonG=z;
            else if(S.ne==='sec'){
              const r=S.sec,e=say(kanit,r.t,z,r.kez),b=kutu(r),dis=b[1]<hr.top||b[0]>hr.bottom,zayif=/39|ITF|Codabar/i.test(r.f);
              hal('oku','Okunuyor','oku');
              if(r.tur===3?e.n>=(dis?4:2)&&e.puan>=(stok.has(tsSeriSade(r.t))?4:zayif?6:4):e.n>=5&&z-e.ilk>700){al(r.t,b);if(!o.seri)return;}
            }else if(S.ne==='degil')hal('degil',K.some(r=>tsImei(r.t))?'Bu IMEI. Seri barkodunu göster':'Bu seri numarası değil. Seri barkodunu göster','degil');
            else if(S.ne==='cok'||S.ne==='sor'){
              const L=S.L.filter(r=>say(kanit,r.t,z,r.kez).n>=4);
              if(o.seri)hal('cok',S.ne==='cok'?'Birden çok cihaz var. Okutacağını ortaya getir':'Barkodu ortaya getir','degil');
              else if(L.length&&L.length===S.L.length)sor(L.map(r=>r.t),S.ne==='cok'?'Hangisi?':'Bu numara mı?');
            }else if(z-gordu>900){
              // Barkod görünmüyor ya da okunmuyor: sırayla altındaki ve üstündeki yazı, sonra çerçevenin içi.
              const n=ysira++,q=Y[(n>>1)%Math.max(1,Math.min(2,Y.length))],cerceve=!q||z-gordu>2500&&n%3===2;
              const r=ham?null:cerceve?T.yazi({x:(hr.left+hr.width/2-vr.left-ox)/s*T.oran-gx*T.oran,y:orta*T.oran,ux:1,uy:0,vx:0,vy:1,en:hr.width/s*T.oran,boy:hr.height/s*T.oran,a0:0,a1:1},0,false,stok):T.yazi(q,n%2?-1:1,Math.abs(q.ux)<.8&&(n>>2)%2===1,stok);
              const no=r&&(r.stok?r.ort>.6&&r.t:r.yakin?r.yakin:r.en>.7&&r.t);
              if(no&&ayni(no,9000)){sonG=z;gordu=z;}
              else if(no&&!red.has(tsSeriSade(no))){
                const e=say(yazilar,tsSeriSade(no),z,1);hal('oku','Yazısı okunuyor','oku');
                if(r.stok&&e.n>=2){al(no);if(!o.seri)return;}
                else if(e.n>=3)sor([no],'Barkod okunmuyor. Yazısı bu mu?');
              }
              const karanlik=T.isik<45,oner=!isik.hidden&&isik.getAttribute('aria-pressed')==='false';
              isik.toggleAttribute('data-on',karanlik&&oner);harici.toggleAttribute('data-on',karanlik&&!harici.hidden);
              if(!no)hal('ara',karanlik?(oner?'Burası karanlık, flaşı aç':harici.hidden?'Burası karanlık. Barkodu ışığa tut.':'Burası karanlık. Harici Kamera\'da flaşı aç'):z-Math.max(bas,gordu)>5000?'Okunmuyorsa biraz yaklaştır, parlamayı azalt':'Barkodu göster, kendisi bulur');
            }
          }
        }catch(e){}
        zaman=setTimeout(tur,Math.max(25,100-(performance.now()-t0)));
      };
      tur();
    }
    ac();
  });
}
// Okuma sesi (kullanıcı isteği, 2026-12-28: "çok değil, az"): okununca yükselen iki yumuşak nota, zaten seçiliyse tek nota, listede yoksa alçalan iki pes nota.
// Her nota yumuşak başlar ve sönerek biter, çıtlamaz.
function tsOkumaSesi(s,ne){
  const t0=s.currentTime+.01;
  for(const [hz,t,sure,g] of {yeni:[[1318.5,0,.12,.09],[1975.5,.07,.2,.1]],var:[[1318.5,0,.14,.08]]}[ne]||[[440,0,.14,.16],[330,.1,.22,.16]])for(const [k,a] of [[1,1],[2,.18]]){
    const q=s.createOscillator(),v=s.createGain(),b=t0+t;
    q.frequency.value=hz*k;v.gain.setValueAtTime(0,b);v.gain.linearRampToValueAtTime(g*a,b+.006);v.gain.exponentialRampToValueAtTime(.0001,b+sure);v.gain.linearRampToValueAtTime(0,b+sure+.01);
    q.connect(v).connect(s.destination);q.start(b);q.stop(b+sure+.02);
  }
}
function tsBetik([yol,iz]){
  return new Promise((ok,olmadi)=>{
    if(self.ZXingWASM)return ok(self.ZXingWASM);
    const b=document.createElement('script');b.src=TS_OKUYUCU.k+yol;b.crossOrigin='anonymous';b.referrerPolicy='no-referrer';b.integrity='sha256-'+btoa(String.fromCharCode(...iz.match(/../g).map(x=>parseInt(x,16))));
    b.onload=()=>ok(self.ZXingWASM);b.onerror=()=>{b.remove();olmadi(Error('indirilemedi'))};document.head.append(b);
  });
}
