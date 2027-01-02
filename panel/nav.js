// Panelin navigasyonu. Yol ağı ag.json'dan gelir (web/ag-uret.py; © OpenStreetMap katkıcıları, ODbL). Koordinat 1/20 harita birimi: 1,34 metre, y aşağı doğru.
// Tek yön, dönel kavşak ve dönüş yasağı bilinir; trafik ve yol çalışması bilinmez. Hız sınırı ve sabit kamera yalnız haritada yazılıysa bilinir (web/hiz-uret.cjs).
// Konum yalnız ekrandaki hesap için kullanılır: kaydedilmez, hiçbir yere gönderilmez. İlk bölüm (motor) sayfaya dokunmaz, test/nav.test.cjs onu dener.
/* motor başı */
const navHip=(x,y)=>Math.sqrt(x*x+y*y); // Math.hypot'tan çok daha hızlı
const NM=1.34,NHIZ=[82,45,34,23,14],NPI=Math.PI; // sınıfa göre ortalama hız, km/sa
// Ücretli otoyol: boş olduğu için daha hızlı sayılır. Yol seçilirken bir dakikası NUCP kadar sayılır, yani biraz uzun sürse de öne geçer (kullanıcı isteği, 2026-12-27: "ücretli yolları daha çok tercih et, para sorun değil"). Yazılan süre gerçek süredir.
const NUCH=100,NUCP=.75;
const aci=a=>{while(a>NPI)a-=2*NPI;while(a<=-NPI)a+=2*NPI;return a}; // artı: sağa
function navAg(d){
  const s=d.k,n=(s.match(/;/g)||[]).length+1,sinif=new Uint8Array(n),bay=new Uint8Array(n),isim=new Int32Array(n),off=new Int32Array(n+1),P=new Int32Array((s.match(/[ -]/g)||[]).length+n+2);
  // Metin tek geçişte okunur: sınıf, bayrak, ad sırası : sayılar
  let i=0,e=0,q=0;const L=s.length;
  for(;i<L;e++){
    sinif[e]=s.charCodeAt(i)-48;bay[e]=s.charCodeAt(i+1)-48;i+=2;let a=0,c;while((c=s.charCodeAt(i))!==58){a=a*10+c-48;i++}isim[e]=a;i++;off[e]=q;
    let v=0,neg=false,var_=false,bas=q;const bitir=()=>{if(!var_)return;v=neg?-v:v;P[q]=q-bas>1?P[q-2]+v:v;q++;v=0;neg=false;var_=false};
    for(;i<L;i++){c=s.charCodeAt(i);if(c===59){i++;break}if(c===32)bitir();else if(c===45){bitir();neg=true}else{v=v*10+c-48;var_=true}}bitir();
  }
  off[n]=q;
  const es=new Map(),X=[],Y=[],dug=(x,y)=>{const k=x*131072+y;let u=es.get(k);if(u===undefined){u=X.length;X.push(x);Y.push(y);es.set(k,u)}return u};
  const A=new Int32Array(n),B=new Int32Array(n),m=new Float32Array(n),dk=new Float32Array(n),uc=new Uint8Array(n),mal=new Float32Array(n),bs=new Float32Array(2*n),bt=new Float32Array(2*n);
  for(i=0,e=-1;i<(d.u||[]).length;i++){e+=d.u[i];uc[e]=1}
  for(e=0;e<n;e++){
    const a=off[e],b=off[e+1]-2;A[e]=dug(P[a],P[a+1]);B[e]=dug(P[b],P[b+1]);let u=0;for(i=a+2;i<=b;i+=2)u+=navHip(P[i]-P[i-2],P[i+1]-P[i-1]);
    m[e]=u*NM;const h=bay[e]&2?22:bay[e]&4?Math.min(42,NHIZ[sinif[e]]):uc[e]&&!sinif[e]?NUCH:NHIZ[sinif[e]]||20;dk[e]=m[e]*.06/h;mal[e]=dk[e]*(uc[e]?NUCP:1);
    // Uçtaki yön, ilk 11 metrenin ortalamasıdır; kavşaktaki küçük kırıklar yanıltmaz.
    let f=a+2;while(f<b&&navHip(P[f]-P[a],P[f+1]-P[a+1])<8)f+=2;let g=b-2;while(g>a&&navHip(P[g]-P[b],P[g+1]-P[b+1])<8)g-=2;
    const on=Math.atan2(P[f+1]-P[a+1],P[f]-P[a]),so=Math.atan2(P[b+1]-P[g+1],P[b]-P[g]);bs[2*e]=on;bt[2*e]=so;bs[2*e+1]=aci(so+NPI);bt[2*e+1]=aci(on+NPI);
  }
  const N=X.length,bas=new Int32Array(N+1),tek=x=>bay[x]&1;for(e=0;e<n;e++){bas[A[e]+1]++;if(!tek(e))bas[B[e]+1]++}for(i=0;i<N;i++)bas[i+1]+=bas[i];
  const yer=bas.slice(),cik=new Int32Array(bas[N]);for(e=0;e<n;e++){cik[yer[A[e]]++]=2*e;if(!tek(e))cik[yer[B[e]]++]=2*e+1}
  // Yakın yol araması için kareler (86 m)
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(i=0;i<q;i+=2){x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);y0=Math.min(y0,P[i+1]);y1=Math.max(y1,P[i+1])}
  const G=64,gw=Math.floor((x1-x0)/G)+1,gh=Math.floor((y1-y0)/G)+1,kb=new Int32Array(gw*gh+1),gez=f=>{for(let e=0;e<n;e++)for(let i=off[e]+2;i<off[e+1];i+=2){
    const a=Math.floor((Math.min(P[i],P[i-2])-x0)/G),b=Math.floor((Math.max(P[i],P[i-2])-x0)/G),c=Math.floor((Math.min(P[i+1],P[i-1])-y0)/G),h=Math.floor((Math.max(P[i+1],P[i-1])-y0)/G);for(let y=c;y<=h;y++)for(let x=a;x<=b;x++)f(y*gw+x,e,i)}};
  gez(k=>kb[k+1]++);for(i=0;i<gw*gh;i++)kb[i+1]+=kb[i];const ky=kb.slice(),ke=new Int32Array(kb[gw*gh]),ki=new Int32Array(ke.length);gez((k,e,i)=>{ke[ky[k]]=e;ki[ky[k]++]=i});
  const der=new Uint8Array(N);for(e=0;e<n;e++){der[A[e]]++;der[B[e]]++} // kavşakta görünen kol sayısı (girilemeyen tek yönler dahil)
  const yasak=new Set();for(i=0;i+1<(d.y||[]).length;i+=2)yasak.add(d.y[i]*131072+d.y[i+1]);
  // Hız sınırı (h: 10 km/sa cinsinden, 0 bilinmiyor) ve sabit kameralar (kam: x, y, sınır)
  const hs=new Uint8Array(n);for(i=0,e=-1;i+1<(d.h||[]).length;i+=2){e+=d.h[i];hs[e]=d.h[i+1]}
  return{h:hs,ucret:uc,mal,kam:d.c||[],ad:d.ad.split('|'),n,sinif,bay,isim,off,P,A,B,m,dk,bs,bt,X,Y,bas,cik,der,yasak,x0,y0,G,gw,gh,kb,ke,ki,tek,uc:q=>q&1?A[q>>1]:B[q>>1],basi:q=>q&1?B[q>>1]:A[q>>1]};
}
// Noktaya en yakın yol: {e: kenar, t: başından itibaren pay, d: uzaklık m, yon: çizim yönü}. yon verilirse gidilen yöne uymayan yol geri plana düşer.
function navYakin(g,x,y,yon=null,hedef=false){
  const cx=Math.floor((x-g.x0)/g.G),cy=Math.floor((y-g.y0)/g.G);let en=null,ep=900;
  for(let r=0;r<16&&(r-1)*g.G<ep;r++)for(let j=cy-r;j<=cy+r;j++)for(let i=cx-r;i<=cx+r;i++){
    if(Math.max(Math.abs(i-cx),Math.abs(j-cy))!==r||i<0||j<0||i>=g.gw||j>=g.gh)continue;
    for(let k=g.kb[j*g.gw+i];k<g.kb[j*g.gw+i+1];k++){
      const e=g.ke[k],q=g.ki[k],ax=g.P[q-2],ay=g.P[q-1],dx=g.P[q]-ax,dy=g.P[q+1]-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))),d=navHip(ax+dx*t-x,ay+dy*t-y);if(d>=ep)continue;
      let p=d;if(yon!==null){const f=Math.abs(aci(Math.atan2(dy,dx)-yon));p+=(g.tek(e)?f:Math.min(f,NPI-f))*14}
      if(hedef&&(g.sinif[e]===0||g.bay[e]&4))p+=40; // iş yeri otoyolun ya da bağlantı yolunun üstünde olmaz
      if(p<ep){ep=p;en={e,q,t,d,yon:Math.atan2(dy,dx)}}
    }
  }
  if(!en)return null;let u=0,on=0;for(let i=g.off[en.e]+2;i<g.off[en.e+1];i+=2){const s=navHip(g.P[i]-g.P[i-2],g.P[i+1]-g.P[i-1]);if(i<en.q)on+=s;else if(i===en.q)on+=s*en.t;u+=s}
  return{e:en.e,t:u?on/u:0,d:en.d*NM,yon:en.yon};
}
// Bir yoldan ötekine geçişin süresi, dakika. Yasaksa sonsuz.
function navDon(g,p,q){
  if(p>>1===q>>1){const a=g.basi(q);return g.bas[a+1]-g.bas[a]<2?.4:1.2}
  if(g.yasak.has((p>>1)*131072+(q>>1)))return Infinity;
  const d=aci(g.bs[q]-g.bt[p]),u=Math.abs(d);if((g.bay[p>>1]|g.bay[q>>1])&2)return .02;return u<.5?0:u>2.6?.5:d>0?.05:.11;
}
// En uygun yol: süresi en kısa olan, ücretli yola öncelikle (g.mal). b: başlangıç, h: hedef (navYakin sonuçları), yon: gidilen yön (varsa ters yöne başlatmaz). Yönlü kenarların listesini döner.
function navAra(g,b,h,yon=null){
  const n=2*g.n,D=new Float32Array(n).fill(1e9),on=new Int32Array(n).fill(-1),bit=new Uint8Array(n),H=[],K=[],hx=(g.X[g.A[h.e]]+g.X[g.B[h.e]])/2,hy=(g.Y[g.A[h.e]]+g.Y[g.B[h.e]])/2;
  const kus=q=>{const a=g.uc(q);return Math.max(0,navHip(g.X[a]-hx,g.Y[a]-hy)*NM-g.m[h.e])*.06/(NUCH/NUCP)};
  const koy=(q,c,o)=>{if(c>=D[q])return;D[q]=c;on[q]=o;const f=c+kus(q);let i=H.push(q)-1;K.push(f);while(i){const u=(i-1)>>1;if(K[u]<=f)break;H[i]=H[u];K[i]=K[u];i=u}H[i]=q;K[i]=f};
  const ters=q=>yon===null?0:Math.abs(aci((q&1?b.yon+NPI:b.yon)-yon))>1.9?1.5:0,T=[2*h.e,2*h.e+1].filter(q=>!(q&1)||!g.tek(h.e));let en=Infinity,son=-1,sonT=-1;
  for(const q of[2*b.e,2*b.e+1]){
    if(q&1&&g.tek(b.e))continue;const kal=q&1?b.t:1-b.t,c=ters(q);
    if(b.e===h.e&&(q&1?h.t<=b.t:h.t>=b.t)){const k=c+Math.abs(h.t-b.t)*g.mal[b.e];if(k<en){en=k;son=-1;sonT=q}}
    koy(q,c+kal*g.mal[b.e],-1);
  }
  while(H.length){
    const p=H[0],f=K[0],s=H.pop(),sk=K.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&K[c+1]<K[c])c++;if(K[c]>=sk)break;H[i]=H[c];K[i]=K[c];i=c}H[i]=s;K[i]=sk}
    if(f>=en)break;if(bit[p])continue;bit[p]=1;const a=g.uc(p);
    for(const q of T)if(g.basi(q)===a){const c=D[p]+navDon(g,p,q)+(q&1?1-h.t:h.t)*g.mal[h.e];if(c<en){en=c;son=p;sonT=q}}
    for(let i=g.bas[a];i<g.bas[a+1];i++){const q=g.cik[i],d=navDon(g,p,q);if(d<1e9)koy(q,D[p]+d+g.mal[q>>1],p)}
  }
  if(sonT<0)return null;const Q=[sonT];if(son>=0)for(let p=son;p>=0;p=on[p])Q.push(p);Q.reverse();
  return{Q,dk:en,dogru:son<0};
}
const navAd=(g,q)=>g.ad[g.isim[q>>1]]||'';
// Yolun çizgisi, uzunluğu ve dönüşleri. {P:[[x,y]], C: metre, S: dakika, E: yönlü kenar, M:[{m,tip,ad,cikis}], m, dk}
function navKur(g,b,h,r,hx,hy){
  const P=[],C=[],S=[],E=[];let m=0,s=0;const ek=(x,y,hiz,q)=>{const n=P.length;if(n){const u=navHip(x-P[n-1][0],y-P[n-1][1])*NM;if(u<.4)return;m+=u;s+=u*.06/hiz}P.push([x,y]);C.push(m);S.push(s);E.push(q)};
  const sinirM=[]; // her yönlü kenarın bittiği metre
  r.Q.forEach((q,i)=>{
    const e=q>>1,ilk=i===0,son=i===r.Q.length-1,hiz=g.m[e]*.06/g.dk[e],pay=k=>q&1?1-k:k,t0=ilk?pay(b.t):0,t1=son?pay(h.t):1,N=[];
    for(let k=g.off[e];k<g.off[e+1];k+=2)N.push([g.P[k],g.P[k+1]]);if(q&1)N.reverse();
    if(i&&P.length)s+=Math.min(1.2,navDon(g,r.Q[i-1],q));let u=0;const L=g.m[e]/NM,a=t0*L,z=t1*L;
    for(let k=0;k<N.length;k++){
      const o=N[k-1],n=N[k],d=k?navHip(n[0]-o[0],n[1]-o[1]):0,ara=v=>[o[0]+(n[0]-o[0])*(v-u)/d,o[1]+(n[1]-o[1])*(v-u)/d];
      if(k&&u<a&&u+d>=a)ek(...ara(a),hiz,q);if(k&&u<z&&u+d>z){ek(...ara(z),hiz,q);u+=d;break}u+=d;if(u>=a-1e-6&&u<=z+1e-6)ek(...n,hiz,q);
    }
    sinirM.push(m);
  });
  if(!P.length)ek(hx,hy,10,r.Q[0]);
  // Dönüşler
  const M=[],J=[],Q=r.Q,adBul=i=>{let u=0;for(let k=i;k<Q.length&&u<120;k++){const a=navAd(g,Q[k]);if(a)return a;u+=g.m[Q[k]>>1]}return''};
  for(let i=1;i<Q.length;i++){
    const p=Q[i-1],q=Q[i],dn=g.uc(p),at=sinirM[i-1],bp=g.bay[p>>1],bq=g.bay[q>>1];if(bp&2)continue;
    if(bq&2){
      let k=i,c=0;for(;k<Q.length&&g.bay[Q[k]>>1]&2;k++){const a=g.uc(Q[k]);for(let z=g.bas[a];z<g.bas[a+1];z++)if(!(g.bay[g.cik[z]>>1]&2)){c++;break}}
      if(k<Q.length)M.push({m:at,tip:'doner',cikis:Math.max(1,c),ad:adBul(k),aci:aci(g.bs[Q[k]]-g.bt[p])});i=k;continue;
    }
    if(p>>1===q>>1){M.push({m:at,tip:'u',ad:adBul(i),aci:NPI});continue}
    const d=aci(g.bs[q]-g.bt[p]),u=Math.abs(d),D=[];for(let z=g.bas[dn];z<g.bas[dn+1];z++){const x=g.cik[z];if(x>>1!==p>>1&&x!==q){const a=aci(g.bs[x]-g.bt[p]);if(Math.abs(a)<2.7)D.push({a,s:g.sinif[x>>1],f:g.bay[x>>1]})}}
    const ad0=navAd(g,p),ad1=navAd(g,q),ayni=ad0===ad1&&g.sinif[p>>1]===g.sinif[q>>1];let tip='';
    const kol=g.der[dn]>2;if(!ayni&&kol||D.some(x=>x.s<=g.sinif[q>>1]))J.push([at,i]);
    if(!D.length){if(kol&&!ayni&&u>=.6)tip=u<.8?'hafif':u>2.2?'keskin':'don';else if(u<2.3)continue;else tip='keskin'} // tek yönlü yola girerken başka seçenek olmasa da söylenir
    else if(bq&4&&!(bp&4)&&g.sinif[p>>1]<2&&u<1)tip='cik';
    else if(u<.35){
      // Neredeyse düz: yalnız yanında ondan ayırt edilemeyen, en az onun kadar büyük bir yol varsa söylenir.
      const y=D.filter(x=>Math.abs(x.a)<.5&&x.s<=g.sinif[q>>1]&&!(x.f&4&&!(bq&4)));if(!y.length)continue;tip='kal';y.sort((a,b)=>Math.abs(a.a)-Math.abs(b.a));M.push({m:at,tip,yan:d>y[0].a?1:-1,ad:adBul(i),aci:d});continue;
    }else if(u<.8){if(!D.some(x=>Math.abs(x.a)<u+.17&&(x.s<=g.sinif[q>>1]||!ayni)))continue;tip='hafif'}
    else{if(ayni&&!D.some(x=>x.s<=g.sinif[q>>1]||Math.abs(x.a)<u-.6))continue;tip=u>2.2?'keskin':'don'}
    M.push({m:at,tip,yan:d>0?1:-1,ad:adBul(i),aci:d});
  }
  // Kavisle girilen kavşak: köşe küçük parçalara bölündüğünden tek tek dönüş sayılmaz, 25 m öncesiyle sonrası karşılaştırılır.
  const Z={P,C,S,E,dk:s},K=J.filter(([a])=>!M.some(x=>x.tip!=='kal'&&Math.abs(x.m-a)<45)).map(([a,i])=>({m:a,i,t:aci(navNerede(Z,Math.min(m,a+25)).yon-navNerede(Z,Math.max(0,a-25)).yon)})).filter(k=>Math.abs(k.t)>.95&&k.m>8&&k.m<m-8).sort((a,b)=>Math.abs(b.t)-Math.abs(a.t));
  for(const k of K)if(!M.some(x=>Math.abs(x.m-k.m)<45&&x.tip!=='kal')){for(let i=M.length;i--;)if(M[i].tip==='kal'&&Math.abs(M[i].m-k.m)<45)M.splice(i,1);M.push({m:k.m,yan:k.t>0?1:-1,aci:k.t,tip:Math.abs(k.t)>2.4?'keskin':'don',ad:adBul(k.i)})}
  M.sort((a,b)=>a.m-b.m);
  // Bölünmüş yolda art arda gelen iki yarım dönüş tek dönüştür; iki tam dönüş geri dönmektir.
  for(let i=1;i<M.length;i++){const a=M[i-1],b=M[i];if(b.m-a.m<24&&a.yan&&a.yan===b.yan&&a.tip!=='kal'&&b.tip!=='kal'){const t=a.aci+b.aci,u=Math.abs(t);M.splice(i-1,2,{m:a.m,yan:a.yan,aci:t,ad:b.ad,tip:u>2.75&&Math.abs(aci(navNerede(Z,Math.min(m,b.m+45)).yon-navNerede(Z,Math.max(0,a.m-25)).yon))>2.6?'u':u>2.2?'keskin':u>.8?'don':'hafif'});i--}}
  const z=P[P.length-1],y=P[P.length-2]||z,c=(z[0]-y[0])*(hy-z[1])-(z[1]-y[1])*(hx-z[0]),uz=navHip(hx-z[0],hy-z[1])*NM;
  M.push({m,tip:'var',yan:uz>7&&uz<70?c>0?1:-1:0,ad:'',aci:0,uz});
  return{P,C,S,E,M,m,dk:s,uc:navUcretli({E,C,g},0),hx,hy,g};
}
// Bir seferde: konumdan hedefe rota. Bölgenin dışındaysa null
function navRota(g,x,y,hx,hy,yon=null){const b=navYakin(g,x,y,yon),h=navYakin(g,hx,hy,null,true);if(!b||!h)return null;const r=navAra(g,b,h,yon);if(!r)return null;return navSon(g,b,h,r,hx,hy,yon)}
function navSon(g,b,h,r,hx,hy,yon){const R=navKur(g,b,h,r,hx,hy),q=r.Q[0];R.K=navKam(g,R);
  // Rota gidilen yönün tersine başlıyorsa önce geri dönülür
  if(yon!==null&&Math.abs(aci((q&1?b.yon+NPI:b.yon)-yon))>1.9)R.M.unshift({m:Math.min(12,R.m/2),tip:'u',ad:navAd(g,q),aci:NPI});return R}
// Rotanın üstündeki sabit kameralar, sırayla: {m: rotadaki metre, v: sınır}. Karşı yöndeki yolun kamerası 12 metreden uzaktır.
function navKam(g,R){
  const K=[];for(let k=0;k<g.kam.length;k+=3){const x=g.kam[k],y=g.kam[k+1];let en=12/NM,m=-1;
    for(let i=1;i<R.P.length;i++){const o=R.P[i-1],n=R.P[i],dx=n[0]-o[0],dy=n[1]-o[1],t=Math.max(0,Math.min(1,((x-o[0])*dx+(y-o[1])*dy)/(dx*dx+dy*dy||1))),u=navHip(o[0]+dx*t-x,o[1]+dy*t-y);if(u<en){en=u;m=R.C[i-1]+(R.C[i]-R.C[i-1])*t}}
    if(m>=0&&!K.some(z=>Math.abs(z.m-m)<80))K.push({m,v:g.kam[k+2]})}
  return K.sort((a,b)=>a.m-b.m);
}
// En uygun yol ve ondan yeterince ayrılan en çok iki seçenek. Bulunan yollar pahalı sayılıp yeniden aranır; süreler gerçek hızla hesaplanır.
// Parça parça çalışır: uzun yolda hesap bir iki saniye sürer, ekran o arada donmasın
function navSecenek(...a){const i=navSecParca(...a);let r;do r=i.next();while(!r.done);return r.value}
function*navSecParca(g,x,y,hx,hy,yon=null){
  const b=navYakin(g,x,y,yon),h=navYakin(g,hx,hy,null,true);if(!b||!h)return[];const r0=navAra(g,b,h,yon);if(!r0)return[];yield;
  const mal=g.mal.slice(),g2={...g,mal},L=[],kume=[],uz=Q=>Q.reduce((a,q)=>a+g.m[q>>1],0);let r=r0;
  for(let t=0;r&&t<5&&L.length<3;t++){
    const S=new Set(r.Q.map(q=>q>>1)),ay=kume.every(K=>uz(r.Q.filter(q=>K.has(q>>1)))<.62*uz(r.Q));
    if(ay){const R=navSon(g,b,h,r,hx,hy,yon);if(!L.length||R.dk<=L[0].dk*1.45+1.5){L.push(R);kume.push(S)}}
    for(const e of S)mal[e]*=1.4;r=navAra(g2,b,h,yon);yield;
  }
  return L.slice(0,1).concat(L.slice(1).sort((a,b)=>a.dk-b.dk));
}
// Rotanın s metreden sonrasında 400 metreden uzun ücretli yol var mı
function navUcretli(R,s){let u=0;for(let k=1;k<R.E.length;k++)if(R.C[k]>s&&R.g.ucret?.[R.E[k]>>1])u+=R.C[k]-Math.max(s,R.C[k-1]);return u>400}
// Ücretli yol önceliğini açar ya da kapatır (Ayarlar)
function navMal(g,on){for(let e=0;e<g.n;e++)g.mal[e]=g.dk[e]*(on&&g.ucret[e]?NUCP:1)}
// Rotanın s'inci metresi: yer, yön, kalan dakika
function navNerede(R,s){
  let a=0,b=R.C.length-1;while(a<b){const o=(a+b)>>1;if(R.C[o]<s)a=o+1;else b=o}const i=Math.max(1,a),o=R.P[i-1]||R.P[0],n=R.P[i]||o,d=(R.C[i]||0)-(R.C[i-1]||0),t=d>0?Math.max(0,Math.min(1,(s-R.C[i-1])/d)):0;
  return{x:o[0]+(n[0]-o[0])*t,y:o[1]+(n[1]-o[1])*t,yon:Math.atan2(n[1]-o[1],n[0]-o[0]),dk:R.dk-((R.S[i-1]||0)+((R.S[i]||0)-(R.S[i-1]||0))*t),q:R.E[i]??R.E[0]};
}
// Ölçülen konumu rotaya oturtur. {s, d}: rotadaki metre ve uzaklık. Önce yakın gelecek, olmazsa rotanın tamamı aranır.
function navOtur(R,x,y,s0,ileri=300,yon=null){
  const bak=(a,z)=>{let en=null,ep=1e9;for(let i=1;i<R.P.length;i++){if(R.C[i]<a||R.C[i-1]>z)continue;const o=R.P[i-1],n=R.P[i],dx=n[0]-o[0],dy=n[1]-o[1],t=Math.max(0,Math.min(1,((x-o[0])*dx+(y-o[1])*dy)/(dx*dx+dy*dy||1))),d=navHip(o[0]+dx*t-x,o[1]+dy*t-y)*NM,s=R.C[i-1]+(R.C[i]-R.C[i-1])*t;
    let p=d+Math.max(0,s0-s)*.25+Math.max(0,s-s0-60)*.02;if(yon!==null)p+=Math.abs(aci(Math.atan2(dy,dx)-yon))*6;if(p<ep){ep=p;en={s,d}}}return en};
  const a=bak(s0-40,s0+ileri);if(a&&a.d<=30)return a;const b=bak(s0,Infinity);return b&&b.d<=22?b:a||b||{s:s0,d:1e9};
}
// Tabelada kısaltmalar açık yazılır
const navUzun=a=>a.replace(/\bCd\.?(?=$|[ ,])/g,'Caddesi').replace(/\bSk\.?(?=$|[ ,])/g,'Sokak').replace(/\bBlv\.?(?=$|[ ,])/g,'Bulvarı');
const navIs=M=>M.tip==='doner'?`dönel kavşakta ${M.cikis}. çıkıştan çık`:M.tip==='u'?'geri dön':M.tip==='kal'?(M.yan>0?'sağda kal':'solda kal'):M.tip==='cik'?(M.yan>0?'sağdaki çıkıştan çık':'soldaki çıkıştan çık'):M.tip==='var'?'hedefine varacaksın':(M.tip==='hafif'?'hafif ':M.tip==='keskin'?'keskin ':'')+(M.yan>0?'sağa':'sola')+' dön';
const navYuv=m=>m>=950?Math.round(m/100)*100:m>=300?Math.round(m/50)*50:m>=100?Math.round(m/10)*10:Math.max(10,Math.round(m/10)*10);
/* Söylenen bütün cümleler burada kurulur. Ses paketi (web/ses.bin) bunların hazır okunmuşudur ve web/ses-cumle.cjs bu işlevlerden listelenir:
   cümle değişince paket yeniden üretilir (web/ses-uret.py), test/ses.test.cjs eksik cümleyi yakalar. Her cümle tek noktayla biter, içinde nokta olmaz, sokak adı söylenmez (tabelada yazar). */
const navMe=m=>{if(m<950)return(m<75?50:m<475?Math.max(100,Math.round(m/50)*50):Math.round(m/100)*100)+' metre';const k=m<9750?Math.round(m/500)/2:m<19500?Math.round(m/1000):Math.min(60,Math.round(m/5000)*5);return Math.floor(k)+(k%1?' buçuk':'')+' kilometre'};
const navSira=['','birinci','ikinci','üçüncü','dördüncü','beşinci','altıncı','yedinci'];
const navDe=M=>navIs(M).replace(/(\d+)\. çıkıştan/,(x,n)=>navSira[Math.min(7,n)]+' çıkıştan');
function navSoz(M,kala,sonraki){
  if(kala>2250)return navDuz(kala);
  return(kala>=45?`${navMe(kala)} sonra ${navDe(M)}.`:`Şimdi ${navDe(M)}.`)+(sonraki&&sonraki.m-M.m<90&&sonraki.tip!=='var'?` Ardından ${navDe(sonraki)}.`:'');
}
const navDuz=m=>`${navMe(m)} düz devam et.`,navDkS=d=>{d=Math.max(1,Math.round(d));if(d<60)return d+' dakika';d=Math.round(d/5)*5;return Math.floor(d/60)+' saat'+(d%60?` ${d%60} dakika`:'')};
const NSOZ={hazir:d=>d>=182?'Rota hazır.':`Rota hazır, ${navDkS(d)}.`,yenilendi:'Rota yenilendi.',yaklasik:'Hedefin yeri yaklaşık, varınca adrese bak.',vardi:(yan,ev)=>'Hedefine vardın.'+(yan?` ${ev?'Ev':'İşyeri'} ${yan>0?'sağında':'solunda'}.`:''),
  kamera:(m,v)=>`${navMe(m)} sonra hız kamerası.${v>=20&&v<=130&&v%10===0?` Sınır ${v}.`:''}`,asti:v=>`Hız sınırını aştın, sınır ${v}.`,kaldi:d=>`Dikkat, bir işin süresine ${navDkS(d)} kaldı.`,doldu:'Bir işin süresi doldu.',yeni:'Yeni bir iş geldi.',yetismez:'Bu yolla hedefe zamanında varamıyorsun.',yakin:'Yakınında bir iş daha var.',banka:'Bankanın yanından geçiyorsun, gerialımı yapabilirsin.',bankalar:'Bankanın yanından geçiyorsun, gerialımları yapabilirsin.',tumu:'Ses açık.',uyari:'Yalnız uyarılar sesli.'};
// Uyarı zamanı hıza göre: uzak uyarı yaklaşık 18 saniye, yakın uyarı 5 saniye önce
// Hızlı yolda bir de yaklaşık 45 saniye önce haber verilir (çıkışa hazırlık)
const navEsik=v=>({cok:v>=17?Math.min(2000,v*45):0,uzak:Math.max(160,Math.min(700,v*18)),yakin:Math.max(32,Math.min(110,v*5))});
/* Takip: her ölçümde navAdim çağrılır. Dönüş: {olay:'yolda'|'sapti'|'vardi', soz:[…]}. T durumu kendisi günceller. */
const navTakip=(R)=>({R,s:0,v:0,i:0,de:{},disi:0,basla:true});
function navAdim(T,x,y,o={}){
  const R=T.R,dog=Math.min(60,o.dogruluk||10),v=o.hiz??T.v,k=navOtur(R,x,y,T.s,Math.max(300,v*12),v>2?o.yon??null:null),son=[];T.v=v;
  if(k.d>Math.max(26,dog*1.3)){T.disi++;T.d=k.d;const kal=R.m-T.s;if(kal<60&&navHip(x-R.hx,y-R.hy)*NM<Math.max(45,dog))return{olay:'vardi',soz:[]};return{olay:T.disi>=(k.d>70?2:3)?'sapti':'yolda',disi:true,soz:[]}}
  T.disi=0;T.d=k.d;T.s=k.s<T.s&&T.s-k.s<12?T.s:k.s;const kal=R.m-T.s;
  if(kal<(v<2?30:20)||navHip(x-R.hx,y-R.hy)*NM<22&&kal<80)return{olay:'vardi',soz:[]};
  while(T.i<R.M.length-1&&R.M[T.i].m<T.s-4)T.i++;const M=R.M[T.i],n=R.M[T.i+1],u=M.m-T.s,E=navEsik(v),de=T.de[T.i]||0;
  if(M.tip!=='var'||u<400){
    if(de<2&&u<=E.yakin){if(M.tip!=='var')son.push(navSoz(M,0,n));T.de[T.i]=2}
    else if(de<1&&u<=E.uzak&&u>E.yakin*1.4){son.push(navSoz(M,u,n));T.de[T.i]=1}
    else if(de<.5&&M.tip!=='var'&&u<=E.cok&&u>E.uzak*1.4){son.push(navSoz(M,u,n));T.de[T.i]=.5}
    else if(!T.uz&&u>900&&!T.basla&&(T.son??-1)!==T.i){son.push(navDuz(u))}
  }
  if((T.son??-1)!==T.i)T.son=T.i;T.basla=false;return{olay:'yolda',soz:son};
}
// Bankanın yanından geçerken: 350 metre içindeki en yakın şubede bekleyen gerialımlar. Şubenin yeri kesin olmalı; şubeler hafta içi 09.00–17.00 arası açık sayılır, aynı iş üç saatte bir söylenir (G: iş → son söylenme).
const navBankaAcik=t=>{const d=new Date(t),s=d.getHours();return d.getDay()%6>0&&s>=9&&s<17},navSubeIs=e=>!!e.j.su?.ad&&e.k===true;
function navSube(L,x,y,t,G){
  if(!navBankaAcik(t))return null;const uz=e=>navHip(e.x-x,e.y-y)*NM,B=L.filter(e=>navSubeIs(e)&&uz(e)<350&&!(t-G[e.no]<108e5)).sort((a,b)=>uz(a)-uz(b));if(!B.length)return null;
  const S=B.filter(e=>navHip(e.x-B[0].x,e.y-B[0].y)*NM<80);for(const k in G)if(t-G[k]>864e5)delete G[k];for(const e of S)G[e.no]=t;
  return{no:B[0].no,ad:B[0].j.su.ad,is:B[0].j.ad,n:S.length,m:uz(B[0]),s:S.length>1?NSOZ.bankalar:NSOZ.banka};
}
/* motor sonu */

// ---- Ekran ---- index.html kendi yardımcılarını Y ile verir (betiği kapalı bir bloktadır).
const navEkran=Y=>{
const{$,esc,I,kay,bas,bul,yer,yol,duz,igne,isler,yerler,isaretKoy,isaretKaydet,isaretSil,taslakBirak,taslak,saat,sonAn,git,cik,rotaBul,rotaHesap,H,KN,RT,aciliyet,gun,kalan,slaYazi,say,uyAc,uyarilar,esik,degis}=Y;
const NV={g:null,ag:0,no:null,mod:'',R:null,T:null,k:null,bek:0,uq:[]},navTer=()=>NV.ter??={ses:1,sz2:0,ad:1,uyari:1,hiz:1,ucret:1,banka:1,gun:1,...kay.al('ts-nav',{})},navYaz=o=>{const t={...navTer(),...o};kay.yaz('ts-nav',t);NV.ter=t};
const NAY={ses:'Sesli anlatım (bilgisayar sesi)',...(navigator.audioSession?{sz2:'Telefon sessizdeyken de konuş (konuşurken müzik durur)'}:{}),ad:'İşlerin adı ve SLA saati',uyari:'Yoldayken uyarılar',hiz:'Hız sınırı ve kamera uyarısı',ucret:'Ücretli yolları öne al',banka:'Bankanın yanından geçerken gerialım uyarısı',gun:'Günün sayıları'},NAC='<path d="M13 32.500 7 23.400a12 12 0 1 1 12 0z" fill="#d32020" stroke="#fff" stroke-width="1.600"/><circle cx="13" cy="12" r="4.500" fill="#fff"/>';
const navSes=typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined';
// Ses seçilmezse telefon kendi ayarındaki Türkçe sesi kullanır; tarayıcı daha doğal bir ses sunuyorsa o seçilir.
const navSesSec=()=>speechSynthesis.getVoices().find(v=>/^tr/i.test(v.lang)&&/premium|enhanced|geliştirilmiş|natural|neural|siri/i.test(v.name+' '+v.voiceURI));
// Ses üç kademelidir (Yandex'teki gibi): 1 tümü, 2 yalnız uyarılar, 0 kapalı. uy: bu söz bir uyarıdır.
const navSesAd={1:'Ses açık',2:'Yalnız uyarılar sesli',0:'Ses kapalı'};
function navKonus(s,kes,uy){
  const k=navTer().ses;if(!k||k===2&&!uy||!s?.trim())return;if(kes)navSus();if(navAC)navCal(s);else navOku(s);
}
// Telefonun kendi sesi yalnız ses kanalı olmayan tarayıcıda okur: iPhone'da çalan müziği durduruyor, paket inene kadar da iki ayrı ses duyuluyordu (kullanıcı, 2026-12-27).
function navOku(s){if(navSes)try{const u=new SpeechSynthesisUtterance(s);u.lang='tr-TR';u.rate=1;const v=navSesSec();if(v)u.voice=v;speechSynthesis.speak(u)}catch{}}
// Ses paketi: hazır okunmuş cümleler (Supertonic 3 ile üretildi). Bir kez iner, saklanır. İnene kadar söz en çok 4 saniye bekler, sonra söylenmez (tabelada yazıyor).
const navAC=self.AudioContext||self.webkitAudioContext,navSesVar=navSes||!!navAC;
const navSesAl=()=>NV.sp||!navAC||!navTer().ses?Promise.resolve():NV.spA||=navSesIndir();
async function navSesIndir(){
  try{const r=await fetch('ses.bin');if(!r.ok)throw 0;const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true);NV.sp={b,i:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o:4+n}}catch{}NV.spA=null;
}
// Çalan müzik hiç durmaz: boştayken 'ambient', konuşurken 'transient' (müzik sürer, telefon isterse kısar). Ses kanalı açılmadan önce ayarlanır.
const navSesTur=t=>{try{if(navigator.audioSession&&navigator.audioSession.type!==t)navigator.audioSession.type=t}catch{}},navSesDur=()=>NV.cx?.suspend?.().catch(()=>{}).then(()=>{if(!NV.sesI)navSesTur('ambient')});navSesTur('ambient');
function navSus(){NV.sesNo=(NV.sesNo||0)+1;NV.sesB=0;for(const k of NV.sesK||[])try{k.stop()}catch{}NV.sesK?.clear();if(navSes)speechSynthesis.cancel();navSesBit()}
// Ses kanalı yalnız konuşurken açık durur: açık kalırsa telefon çalan müziği yol boyunca kısar
function navSesBit(){clearTimeout(NV.sesU);NV.sesU=setTimeout(()=>{if(!NV.sesI&&!NV.sesK?.size&&NV.cx?.state==='running')navSesDur()},500)}
function navCal(s){
  const c=NV.cx,P=(s.match(/[^.]+\./g)||[]).map(x=>x.trim());if(!c||!P.length)return false;
  clearTimeout(NV.sesU);NV.sesI=(NV.sesI||0)+1;const no=NV.sesNo||0,K=NV.sesK||=new Set,dur=()=>no!==(NV.sesNo||0);
  NV.sesZ=(NV.sesZ||Promise.resolve()).then(async()=>{
    try{
      if(!NV.sp)await Promise.race([navSesAl(),new Promise(r=>setTimeout(r,4000))]);const S=NV.sp;if(dur()||!S||!P.every(p=>S.i[p]))return;navSesTur(navTer().sz2?'playback':'transient');const uyku=c.state!=='running';await Promise.race([c.resume(),new Promise((_,j)=>setTimeout(j,1500))]);if(uyku)NV.sesB=c.currentTime+.3; // arabanın Bluetooth'u uyanana kadar cümlenin başı yutulmasın
      for(const p of P){
        const[o,n]=S.i[p],d=await c.decodeAudioData(S.b.slice(S.o+o,S.o+o+n));if(dur())return;
        const k=c.createBufferSource(),t=Math.max(c.currentTime+.02,NV.sesB||0);k.buffer=d;k.connect(c.destination);k.onended=()=>{K.delete(k);navSesBit()};k.start(t);NV.sesB=t+d.duration+.08;K.add(k);
      }
    }catch{NV.takil=1}finally{NV.sesI--;navSesBit()}});
  return true;
}
// iPhone sesi ancak bir dokunuştan sonra açar: ses kanalı dokunuş sırasında bir kez açılır. Arama gibi bir şey kanalı kapattıysa sonraki dokunuş yeniden açar.
function navUyan(){
  if(!navTer().ses)return;if(navAC)try{if(!NV.cx||NV.takil){NV.takil=0;if(!NV.cx){navSesTur('ambient');NV.cx=new navAC}NV.cx.resume().catch(()=>{});navSesBit()}if(NV.g)navSesAl()}catch{}
  if(navAC||!navSes||NV.uyan)return;try{const u=new SpeechSynthesisUtterance(' ');u.lang='tr-TR';u.volume=0;u.onend=()=>{NV.uyan=1};speechSynthesis.speak(u)}catch{}}
document.addEventListener('pointerdown',()=>{if(NV.takil)navUyan()});
const navKilit=async()=>{try{if(NV.mod==='git'&&!document.hidden)NV.wl=await navigator.wakeLock?.request('screen')}catch{}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&NV.mod==='git'){navKilit();navDinle();navDon2()}});
// Yol ağı bir kez iner; aynı anda isteyen herkes aynı inişi bekler.
const navAgAl=()=>NV.g?Promise.resolve():NV.agS||=navAgIndir().finally(()=>{NV.agS=null});
// Navigasyon açılmadan iki nokta arası süre (ev kartı): panel birimi ×20 = yol ağı birimi
async function navSure(p,q){await navAgAl();if(!NV.g)throw 0;const R=navRota(NV.g,p.x*20,p.y*20,q.x*20,q.y*20);return R&&{dk:R.dk,m:R.m}}
async function navAgIndir(){
  if(NV.g||NV.ag===1)return;NV.ag=1;navAlt();
  try{const r=await fetch('ag.json');if(!r.ok)throw 0;const d=await r.json();await new Promise(r=>setTimeout(r));NV.g=navAg(d);if(!navTer().ucret)navMal(NV.g,0);NV.ag=2}catch{NV.ag=3}
  navHesap();
}
function navDinle(){
  if(NV.iz!=null)navigator.geolocation.clearWatch(NV.iz);
  NV.iz=navigator.geolocation.watchPosition(navOlcum,e=>{if(e.code===1){NV.izin=0;navAlt()}else NV.zayif=1},{enableHighAccuracy:true,maximumAge:1000,timeout:20000});
}
// Sayfa: iş numarasıyla açılır
function navSayfa(no){
  const j=bul(no),p=j&&yer(j);
  if(!p)return bas('Navigasyon')+`<div class="c"><span class="w">Bu işin haritada yeri yok</span><p class="l" style="margin:3px 0 10px">İş kapanmış ya da adresi haritada bulunamamış olabilir.</p>${j?`<a class="btn yn" href="${esc(yol(j,'yandex'))}">${I('nav')}Adresi Yandex'te ara</a>`:`<button class="btn p" data-g="isler">İşlere dön</button>`}</div>`;
  return`<div id="nk"><canvas id="nc" role="img" aria-label="Yol haritası"></canvas></div><canvas id="ni" aria-hidden="true"></canvas><div id="ne"></div><div id="nu"><div id="nu1"></div><div id="nw" role="status"></div></div><div class="nz"><button class="ib" data-nav="ses" data-s="${+navTer().ses}" aria-label="${navSesAd[+navTer().ses]}"${navSesVar?'':' hidden'}>${navSim('ses')}</button></div><button class="ib" id="no" data-nav="orta" hidden>${I('nav')}Ortala</button><button class="ib" id="npu" data-nav="kuzey" aria-pressed="${!!NV.kuz}" aria-label="Kuzey yukarı, haritayı düzelt">${navSim('pus')}</button><button class="ib" id="ncat" data-nav="rota" aria-pressed="false" aria-label="Rotanın tamamını uzaktan göster" hidden>${navSim('sec')}</button><div id="nh" hidden></div><div id="na" role="status" aria-live="off"></div>`;
}
const navSim=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${{ses:'<path d="M5 9.500v5h3.500L13 18.500v-13L8.500 9.500z"/><path class="s1" d="M16 9a4.200 4.200 0 0 1 0 6M18.500 6.500a7.700 7.700 0 0 1 0 11"/><path class="s2" d="M18.500 7v6M18.500 16.500v.1"/><path class="s0" d="m16.500 9.500 5 5m0-5-5 5"/>',sec:'<path d="M12 21v-6.500c0-3 1.500-4.500 3.500-6L19 5M14.500 4.500H19.500v5"/><path d="M11 13.500C10.500 11.500 9 10 7.500 8.500L5 6M4.500 10.500v-5h5" opacity=".5"/>',pus:'<path d="M12 2.500 15.800 12H8.200z" fill="#f56151" stroke="none"/><path d="M12 21.500 8.200 12h7.600z" fill="#c4d2cd" stroke="none"/>'}[k]}</svg>`;
// "Burada aç" ile gelen sekmede tarayıcı dokunulmadan ses vermez: orada Başla'yı kullanıcı basar, ses onunla açılır (oto).
function navAc(no){
  const j=bul(no),p=yer(j);navKapat();navUyan();
  Object.assign(NV,{no,ad:j.ad,kesin:p.k,hx:p.x*20,hy:p.y*20,son:sonAn(j),mod:'bak',R:null,T:null,k:null,izle:true,z:1,kx:p.x*20,ky:p.y*20,kr:0,izin:1,zayif:0,ds:0,on:0,bek:0,kay:0,et:null,kar:new Map(),gec:0,oto:self.tpWeb?.burada&&!navigator.userActivation?.hasBeenActive?0:1,kuz:0,pu:null,sc:null,gen:0,araN:(NV.araN||0)+1,ara:0,tek:0,gez:0,yolG:0,hzN:0,hzT:0,kamN:new Set(),sec:null,ac:0,uq:[],uy1:null,gecS:0,etk:null,hedef:null,ozL:null});
  if(!NV.bil||Date.now()-NV.bilT>18e5)Object.assign(NV,{bil:new Set(isler().map(j=>j.no)),as:null,yk:new Set()});NV.bilT=Date.now();
  document.body.classList.add('sur');navCiz0();
  if(NV.g)navHesap();else navAgAl();navAgAl().then(navSesAl);
  if(KN.p&&Date.now()-KN.t<6e4)NV.k={x:KN.p.x*20,y:KN.p.y*20,d:30,v:0,yon:null,t:Date.now()};
  navDinle();navUst();navAlt();navHesap();navDon2();
}
function navKapat(){
  if(NV.iz!=null){navigator.geolocation.clearWatch(NV.iz);NV.iz=null}if(!NV.mod)return;
  NV.mod='';cancelAnimationFrame(NV.raf);clearTimeout(NV.uy);NV.raf=NV.uy=0;NV.c=null;NV.ken=NV.etk=null;navZemSil();navSus();navSesDur();NV.wl?.release?.().catch(()=>{});NV.wl=null;document.body.classList.remove('sur');
}
// Yeni ölçüm
function navOlcum(p){
  const c=p.coords,q=duz(c.latitude,c.longitude),x=q.x*20,y=q.y*20,t=Date.now(),e=NV.k,d=c.accuracy||30;
  KN.p=H.ben=q;KN.t=t;kay.yaz('ts-konum-izin',1);if(!NV.mod)return;
  NV.zayif=d>65?1:0;if(d>150&&e&&t-e.t<12e3)return;
  // Hız ve yön telefondan gelmezse iki ölçüm arasından bulunur
  let v=Number.isFinite(c.speed)&&c.speed>=0?c.speed:null,yon=Number.isFinite(c.heading)&&c.heading!==null&&(v===null||v>1)?aci(c.heading*NPI/180-NPI/2):null;const b=NV.bz;
  if(b){const u=navHip(x-b.x,y-b.y)*NM,s=(t-b.t)/1000;if(v===null)v=s>.3&&s<8&&u>3?Math.min(45,u/s):s>=8||u<=3?0:e?.v||0;if(u>Math.max(8,d*.4)){if(yon===null)yon=Math.atan2(y-b.y,x-b.x);NV.bz={x,y,t}}else if(s>8)NV.bz={x,y,t}}else NV.bz={x,y,t};
  if(yon===null&&(v||0)>1.5)yon=e?.yon??null;
  NV.k={x,y,d,v:v||0,yon,t};if(NV.mod==='bak'){if(!NV.R||navHip(x-NV.R.P[0][0],y-NV.R.P[0][1])*NM>Math.max(60,d*1.5))navHesap();navDon2();return}
  if(NV.mod!=='git')return;
  const r=navAdim(NV.T,x,y,{hiz:NV.k.v,yon,dogruluk:d});NV.disi=!!r.disi;NV.to=t;
  if(r.olay==='vardi')return navVardi();
  if(r.olay==='sapti'&&t-NV.hesapT>5000)navHesap(true);else navSecBak(x,y);
  for(const s of r.soz)navKonus(s,true);navDenet();navUst();navAlt();navDon2();
}
function navHesap(yeniden){
  if(!NV.mod||!NV.g||!NV.k)return navAlt();if(NV.mod==='bak'&&NV.R&&NV.sc)return NV.ara?0:navSecAra();NV.hesapT=Date.now();const R=navRota(NV.g,NV.k.x,NV.k.y,NV.hx,NV.hy,NV.k.v>2?NV.k.yon:null);
  if(!R){if(!yeniden){NV.R=null;NV.uzak=1}return navAlt()}
  NV.uzak=0;NV.sc=null;if(yeniden)NV.yolG+=NV.ds;NV.R=R;NV.T=navTakip(R);NV.ds=0;NV.kamN=new Set();NV.disi=false;if(yeniden){NV.gec=(NV.gec||0)+1;navKonus(NSOZ.yenilendi+' '+navSoz(R.M[0],R.M[0].m,R.M[1]),true);navSecSonra(4e3)}else if(NV.mod==='bak'){if(NV.oto&&NV.k.d<=150){NV.oto=0;navSigdir();return navBasla()}navSecAra();navAlt();navSigdir()}if(NV.gen)navSigdir();navUst();navAlt();navDon2();
}
function navBasla(){
  if(!NV.R)return;NV.mod='git';NV.izle=true;NV.gen=NV.ara=NV.tek=0;NV.yolG=0;if(!NV.sc)navSecSonra(1500);navGel('#na');navGel('#nu1',-40);NV.kamN=new Set();NV.T=navTakip(NV.R);NV.ds=0;navKilit();navDinle();
  NV.hedef=null;const M=NV.R.M[0];navKonus(`${NSOZ.hazir(NV.R.dk)} ${M.tip==='var'?'':navSoz(M,M.m,NV.R.M[1])}`,true);
  if(!NV.kesin)navKonus(NSOZ.yaklasik);navUst();navAlt();navDon2();
}
// Kırmızı Çık: sürüş biter ama sayfa kapanmaz; rota ekranına dönülür, seçenekler ve sekmeler gelir. Oradaki × tümden kapatır (kullanıcı isteği, 2026-12-27).
function navCik(){
  navSus();NV.wl?.release?.().catch(()=>{});Object.assign(NV,{mod:'bak',oto:0,gen:0,sc:null,ara:0,tek:0,izle:false,hedef:null,kuz:0,sec:null,ac:0,uq:[],uy1:null,disi:false,wl:null});$('#npu')?.setAttribute('aria-pressed',false);
  // Çift dokunuş, Çık'ın yerine gelen düğmeye geçmesin
  for(const e of[$('#na'),$('#nav')])if(e){e.inert=true;setTimeout(()=>e.inert=false,450)}
  navGel('#na');navUst();navHesap();
}
// Alt kart ve tabela değişirken birden belirmez, süzülerek gelir
function navGel(s,y=40){if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$(s)?.animate?.([{opacity:0,transform:`translateY(${y}px)`},{}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'})}
function navVardi(){
  const M=NV.R.M[NV.R.M.length-1];NV.mod='vardi';NV.izle=false;NV.sc=null;NV.gen=0;NV.sec=null;NV.uq=[];NV.uy1=null;NV.hedef={z:1.25,r:NV.kr,x:(NV.k.x+NV.hx)/2,y:(NV.k.y+NV.hy)/2,oy:NV.h*.42};navKonus(NSOZ.vardi(NV.kesin&&bul(NV.no)?.yt!=='im'?M.yan:0,NV.no==='ev'),true);NV.wl?.release?.().catch(()=>{});NV.wl=null;
  NV.ozL=null;NV.sira=navSonra()[0]||null;
  navUst();navAlt();navDon2();
}
// Dönüş oku
function navOk(M,b=46){
  const s=M.yan<0&&M.tip!=='doner'?'transform="scale(-1 1) translate(-24 0)"':'';let d;
  if(M.tip==='doner')d=`<circle cx="12" cy="10.500" r="5.500"/><path d="M12 22v-6"/><text x="12" y="13.600">${M.cikis}</text>`;
  else if(M.tip==='u')d='<g transform="scale(-1 1) translate(-24 0)"><path d="M7 21V9.500a5 5 0 0 1 10 0V17M13 13.500l4 4 4-4"/></g>';
  else if(M.tip==='var')d='<path d="M6 22V3h12l-3 4.500 3 4.500H6"/>';
  else if(M.tip==='kal'||M.tip==='cik')d=`<g ${s}><path d="M9 22V3" opacity=".4"/><path d="M9 22v-6c0-3 1.500-4.500 4-7l3.500-3.500M11.500 5H17v5.500"/></g>`;
  else if(M.tip==='hafif')d=`<g ${s}><path d="M8 22v-8l8.500-8.500M10 5h7v7"/></g>`;
  else if(M.tip==='keskin')d=`<g ${s}><path d="M7 22V4l10.500 10.500M18 8v7h-7"/></g>`;
  else d=`<g ${s}><path d="M7 22v-9.500a4 4 0 0 1 4-4h9M15.500 4l4.500 4.500-4.500 4.500"/></g>`;
  return`<svg class="nok" width="${b}" height="${b}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
}
const navMs=m=>{const y=navYuv(m);return y>=1000?`${(y/1000).toLocaleString('tr-TR',{maximumFractionDigits:1})}<small>km</small>`:`${y}<small>m</small>`},navKm=m=>m<950?navYuv(m)+' m':(m/1000).toLocaleString('tr-TR',{maximumFractionDigits:m<1e4?1:0})+' km';
// Parmak basılıyken kart yeniden çizilmez; yoksa dokunulan düğme değişir ve dokunuş boşa gider.
const navKoy=(e,h)=>{if(e&&e._h!==h&&!(NV.tut&&Date.now()-NV.tut<1500)){e._h=h;e.innerHTML=h}};
const navX=()=>`<button class="nux nxk" data-nav="bitir" aria-label="Navigasyonu kapat">${I('x')}</button>`;
function navUst(){
  const k0=$('#nu'),u=$('#nu1');if(!u)return;navUyariCiz();
  if(NV.mod!=='git'){navKoy(u,'');k0.className='';return}k0.className='ac';
  if(NV.disi)return navKoy(u,`<div class="nt"><svg class="nok" width="42" height="42" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5"/></svg><span class="f1"><b class="nm1">Rotadan çıktın</b><span class="nad">Yeni yol hesaplanıyor</span></span></div>`);
  const T=NV.T,M=T.R.M[T.i],n=T.R.M[T.i+1],k=Math.max(0,M.m-NV.ds),ad=M.tip==='var'?NV.ad:M.ad||(M.tip==='kal'?navIs(M).replace(/^./,c=>c.toLocaleUpperCase('tr')):'');
  navKoy(u,`<div class="nt">${navOk(M)}<span class="f1"><b class="nm0">${k<15?'Şimdi':navMs(k)}</b>${ad?`<span class="nad">${esc(navUzun(ad))}</span>`:`<span class="nad">${esc(navIs(M).replace(/^./,c=>c.toLocaleUpperCase('tr')))}</span>`}</span></div>${n&&n.m-NV.ds<2000&&M.tip!=='var'?`<div class="nn" aria-label="Sonra ${esc(n.tip==='var'?'hedef':navIs(n))}, ${navKm(n.m-M.m)}"><span class="l">Sonra</span>${navOk(n,20)}${navKm(n.m-M.m)}</div>`:''}`);
}
// Haritadaki işler: veri ya da hedef değişmedikçe yeniden kurulmaz. Aynı noktadaki işler yan yana açılır (kay: piksel).
function navIsler(){
  const L=isler(),Yr=yerler();if(NV.isL===L&&NV.isY===Yr&&NV.isH===NV.no)return NV.isN;NV.isL=L;NV.isY=Yr;NV.isH=NV.no;const K=new Map();
  NV.isN=L.concat(Yr).map(j=>{const p=yer(j);return p&&{j,no:j.no,x:p.x*20,y:p.y*20,k:p.k,hedef:j.no===NV.no,on:!!j.w?.some(w=>w==='qnb'||w==='ykb')}}).filter(Boolean).sort((a,b)=>b.hedef-a.hedef);
  for(const e of NV.isN){const k=Math.round(e.x/9)+','+Math.round(e.y/9),n=K.get(k)||0;K.set(k,n+1);e.kay=(n&1?1:-1)*Math.ceil(n/2)*27}
  return NV.isN;
}
// Yaklaşık yol: kuş uçuşu × 1,3 (panelin öbür yerleriyle aynı)
const navUzak=e=>NV.k?navHip(e.x-NV.k.x,e.y-NV.k.y)*NM*1.3:null,navKis=(t,n)=>t.length>n?t.slice(0,n-1).trimEnd()+'…':t;
// Kısa SLA: son 2 saatte kalan süre, bugünse saat, sonrasında gün. r: renk sınıfı
function navSla(j){
  if(j?.ev)return{t:'',r:''};if(j?.kp)return{t:'Kapandı',r:''};
  if(!j?.se)return{t:'SLA yok',r:''};const d=j.se-Date.now(),a=aciliyet(j),r=a==='kir'?'re':j.sa&&{tur:'or',sar:'sri'}[a]||'',[x,b]=kalan(j);
  return d<=0?{t:'SLA doldu',r:'re'}:j.sa&&d<=72e5?{t:`${x} ${b}`,r}:{t:gun(j.se)==='Bugün'?j.sa?'SLA '+saat(j.se):'SLA bugün':`SLA ${gun(j.se)}`,r:''};
}
// Sıradaki en çok üç durak, panelin rota hesabından. 30 saniyede bir yenilenir.
function navSonra(){
  const L=isler();if(NV.ozL&&NV.ozK===L&&Date.now()-NV.ozT<3e4)return NV.ozL;let R=[];
  try{if(NV.k)RT.ben={x:NV.k.x/20,y:NV.k.y/20};if(!RT.g)rotaHesap();R=rotaBul().filter(j=>j.no!==NV.no).slice(0,3).map(j=>({no:j.no,ad:j.ad}))}catch{}
  NV.ozK=L;NV.ozT=Date.now();return NV.ozL=R;
}
const navPin=j=>`<svg class="npn" width="26" height="33" viewBox="-1 -1 28 35" aria-hidden="true">${igne(j,yer(j)?.k!==false)}</svg>`;
// Yolda uyarı: her biri bir kez gösterilir ve söylenir. Dönüşe az kala beklenir, sürücünün dikkati bölünmesin.
const navUyar=u=>{NV.uq.push(u)};
function navDenet(t=Date.now()){
  if(NV.mod!=='git'||t-(NV.deT||0)<3000)return;NV.deT=NV.bilT=t;const L=isler(),ac=navTer().uyari,E=new Map(navIsler().filter(e=>!e.j.ev).map(e=>[e.no,e])),uz=j=>{const e=E.get(j.no),m=e&&navUzak(e);return m?navKm(m):''},alt=(...a)=>a.filter(Boolean).join(' · ');
  for(const j of L)if(!NV.bil.has(j.no)){NV.bil.add(j.no);if(ac&&uyAc('yeni'))navUyar({r:'bl',b:'Yeni iş geldi',a:alt(j.ad,j.tip,uz(j)),no:j.no,s:NSOZ.yeni})}
  // Süre: 0 rahat, 1 Ayarlar'daki sınırın altında, 2 son yarım saat, 3 doldu
  const ilk=!NV.as,A=NV.as||=new Map(),G=[];
  for(const j of L){if(!j.se||!j.sa)continue;const k=j.se-t,a=k<=0?3:k<=18e5?2:k<=esik()?1:0,o=A.get(j.no)??(ilk?0:a);A.set(j.no,a);if(a>o&&!(ilk&&a===3))G.push([j,a])}
  G.sort((x,y)=>x[0].se-y[0].se);if(ac&&uyAc('az'))for(const[j,a]of ilk?G.slice(0,1):G){const x=navSla(j).t;navUyar({r:a>1?'re':'or',b:a===3?'SLA doldu':`SLA'ya ${x} kaldı`,a:alt(j.ad,j.no===NV.no?'gittiğin iş':uz(j)),no:j.no,s:a===3?NSOZ.doldu:NSOZ.kaldi(+(x.match(/(\d+):\d/)?.[1]||0)*60+ +x.match(/(\d+) /)[1])})}
  const kal=NV.R?NV.R.m-NV.ds:0;navHiz(t);
  if(ac&&uyAc('az')&&!NV.gecS&&NV.R&&NV.son>t&&NV.son<Infinity&&t+navNerede(NV.R,NV.ds).dk*6e4>NV.son+6e4){NV.gecS=1;navUyar({r:'re',b:'SLA saatine yetişmiyor',a:`Son an ${saat(NV.son)}`,no:NV.no,s:NSOZ.yetismez})}
  const bk=NV.k&&navBankaBak([...E.values()].filter(e=>!e.hedef),NV.k.x,NV.k.y,t);if(bk)navUyar(bk);
  if(ac&&NV.k?.v>2&&kal>600)for(const e of E.values())if(!e.hedef&&e.k===true&&!(navSubeIs(e)&&navTer().banka)&&!NV.yk.has(e.no)&&navUzak(e)<450){NV.yk.add(e.no);navUyar({r:'mi',b:'Yakınından geçiyorsun',a:alt(e.j.ad,navKm(navUzak(e)),navSla(e.j).t),no:e.no,s:NSOZ.yakin});break}
}
function navBankaBak(L,x,y,t){
  if(!navTer().banka)return null;const G=NV.bg||=kay.al('ts-banka-gec',{}),b=navSube(L,x,y,t,G);if(!b)return null;kay.yaz('ts-banka-gec',G);
  return{r:'or',b:'Bankanın yanından geçiyorsun',a:[b.n>1?b.n+' gerialım':b.is,b.ad,navKm(b.m)].filter(Boolean).join(' · '),no:b.no,s:b.s};
}
// Navigasyon kapalı, panel ekranda açıkken de bakılır: konum izni verilmişse, şubeler açıksa ve yeri bilinen bir şubede iş varsa. Konum yalnız bu telefonda kullanılır.
function navGozle(){
  const ge=!document.hidden&&!NV.mod&&navTer().banka&&kay.al('ts-konum-izin',0)&&navBankaAcik(Date.now())&&navIsler().some(navSubeIs),dur=()=>{navigator.geolocation.clearWatch(NV.bi);NV.bi=null};
  if(!ge){if(NV.bi!=null)dur();return}if(NV.bi!=null)return;
  navSesAl();document.addEventListener('pointerdown',navUyan,{once:true});
  NV.bi=navigator.geolocation.watchPosition(p=>{
    const c=p.coords;if(NV.mod||document.hidden||(c.accuracy||999)>150)return;const q=duz(c.latitude,c.longitude),u=navBankaBak(navIsler(),q.x*20,q.y*20,Date.now());if(u){navBant(u);navKonus(u.s,false,1)}
  },e=>{if(e.code===1&&NV.bi!=null)dur()},{enableHighAccuracy:true,maximumAge:15000,timeout:30000});
}
// Panelin üstünde yarım dakika duran bant; dokununca iş açılır
function navBant(u){
  $('#nbk')?.remove();const e=document.createElement('div'),j=bul(u.no),sil=()=>{clearTimeout(z);e.remove()},z=setTimeout(()=>e.remove(),3e4);e.id='nbk';e.setAttribute('role','status');
  e.innerHTML=`<div class="nuy ${u.r}"><button class="f1">${j?navPin(j):''}<span class="f1"><b>${esc(u.b)}</b><span class="el">${esc(u.a)}</span></span></button><button class="nux" aria-label="Uyarıyı kapat">${I('x')}</button></div>`;
  const[a,b]=e.querySelectorAll('button');a.onclick=()=>{sil();git('is',u.no)};b.onclick=sil;document.body.append(e);
}
// Hız sınırı ve sabit kamera: sınır yalnız haritada yazılı yolda bilinir. Kamera bir kez söylenir; sınır 10 km/sa aşılınca uyarılır, aynı sınır için dakikada bir.
const navSinir=()=>NV.mod==='git'&&!NV.disi&&NV.R&&navTer().hiz?NV.g.h[navNerede(NV.R,NV.ds).q>>1]*10:0;
function navHiz(t){
  if(!navTer().hiz||!NV.R||NV.disi)return;const v=NV.k?.v||0,l=navSinir(),K=NV.R.K.find(k=>k.m>NV.ds+20&&k.m-NV.ds<Math.max(250,v*16));
  if(K&&!NV.kamN.has(K.m)&&v>3){NV.kamN.add(K.m);const u=K.m-NV.ds,s=K.v||l;NV.uy1=null;NV.uq.unshift({acil:1,r:'or',b:`Hız kamerası, ${navKm(u)}`,a:s?`Sınır ${s} km/sa`:'Sınır haritada yazmıyor',s:NSOZ.kamera(u,s)})}
  if(l&&v*3.6>l+10){if(++NV.hzN>1&&(NV.hzL!==l||t-NV.hzT>6e4)){NV.hzL=l;NV.hzT=t;navKonus(NSOZ.asti(l),false,1)}}else NV.hzN=0;
}
function navUyariCiz(){
  const w=$('#nw');if(!w)return;const t=Date.now(),M=NV.mod==='git'&&NV.T?NV.R.M[NV.T.i]:null,bos=!M||M.m-NV.ds>180||(NV.k?.v||0)<1;
  if(NV.uy1&&(t-NV.uy1.t>9000||NV.mod!=='git'))NV.uy1=null;
  if(!NV.uy1&&NV.uq.length&&(bos||NV.uq[0].acil)&&NV.mod==='git'){NV.uy1={...NV.uq.shift(),t};navKonus(NV.uy1.s,false,1)}
  const u=NV.uy1,j=u&&bul(u.no);navKoy(w,u?`<div class="nuy ${u.r}"><${u.no?`button class="f1" data-nav="is:${esc(u.no)}"`:'div class="f1 nkm"'}>${j?navPin(j):u.acil?navKamS(30):''}<span class="f1"><b>${esc(u.b)}</b><span class="el">${esc(u.a)}</span></span></${u.no?'button':'div'}><button class="nux" data-nav="uyx" aria-label="Uyarıyı kapat">${I('x')}</button></div>`:'');
}
// Haritada, kenarda ya da listede dokunulan iş
function navSecKart(j){
  const e=navIsler().find(e=>e.no===j.no),m=e&&navUzak(e),s=navSla(j);
  return`<div class="c nsk"><div class="row">${navPin(j)}<span class="f1"><span class="w el">${esc(j.ad)}</span><span class="l el">${esc([j.tip,j.mus,m&&navKm(m)].filter(Boolean).join(', '))}</span></span><span class="nsl ${s.r}">${esc(s.t)}</span><button class="nux" data-nav="kapat" aria-label="Kapat">${I('x')}</button></div>${e?.k===true?'':'<p class="l or" style="margin-top:6px">Haritadaki yeri kesin değil.</p>'}<div class="i2" style="margin-top:10px">${j.no===NV.no?'':`<button class="btn p" data-nav="hedef">${I('nav')}Buraya git</button>`}${j.no===taslak()?`<button class="btn" data-nav="iskay">Kaydet</button>`:j.yt==='im'&&j.no!==NV.no?`<button class="btn" data-nav="isil">İşareti sil</button>`:j.ev?'':`<button class="btn" data-g="is" data-a="${esc(j.no)}">İşi aç</button>`}</div></div>`;
}
const navGun=()=>{if(!navTer().gun)return'';const t=Date.now(),ac=isler().filter(j=>j.sa&&j.se&&j.se-t<=esik()).length,y=say('yeni'),n=(v,a,c='')=>`<span class="${c}"><b>${v}</b> ${a}</span>`;
  return`<button class="ngn" data-nav="ozet" aria-expanded="${!!NV.ac}">${n(say('kapama'),'kapandı','mi')}${n(say('toplam')||isler().length,'açık')}${ac?n(ac,'acele','or'):''}${y?n(y,'yeni','bl'):''}${I('go')}</button>`};
const navSatir=x=>{const j=bul(x.no);if(!j)return'';const s=navSla(j),e=navIsler().find(e=>e.no===x.no),m=e&&navUzak(e);return`<button class="nst" data-nav="is:${esc(x.no)}">${navPin(j)}<span class="f1"><span class="w el">${esc(j.ad)}</span><span class="l">${m?navKm(m):''}</span></span><span class="nsl ${s.r}">${esc(s.t)}</span></button>`};
function navOzet(){
  const S=navSonra().slice(0,NV.h<640?2:3).map(navSatir).join(''),U=uyarilar().slice(0,4).map(u=>`<span class="${u.c}"><b>${u.n}</b> ${esc(u.t)}</span>`).join('');
  return`<div class="noz">${S?`<b class="nob">Sonraki işler</b>${S}`:''}${U?`<div class="nou">${U}</div>`:''}</div>`;
}
const navDk=d=>{const k=Math.max(1,Math.round(d));return k<60?`${k}<small>dk</small>`:`${Math.floor(k/60)}<small>sa</small>${k%60?` ${k%60}<small>dk</small>`:''}`},navKm2=m=>navKm(m).replace(/ (km|m)$/,'<small>$1</small>');
// Rota seçenekleri parça parça aranır, ekran donmaz. Rota ekranında yeniden arama bitince seçili yola en çok benzeyen seçili kalır.
// Yoldayken gidilen rota değişmez: öteki yollar haritada mor durur, çatala basınca süreleriyle çıkar (kullanıcı isteği, 2026-12-27: "Yandex'te gözüken rotalar gözükmüyor").
function navSecAra(){
  const n=NV.araN=(NV.araN||0)+1,K=NV.k;if(!K||!NV.g)return;const mod=NV.mod,i=navSecParca(NV.g,K.x,K.y,NV.hx,NV.hy,K.v>2?K.yon??null:null);NV.ara=1;NV.tek=0;
  const adim=()=>{
    if(NV.araN!==n||NV.mod!==mod)return;const r=i.next();if(!r.done)return void setTimeout(adim,30);
    const L=r.value;NV.ara=0;for(const r of L)r.s=0;
    // Yolun ne kadarı şu anki rotayla ortak
    const E=new Set(NV.R?.E),ortak=r=>{let u=0;for(let k=1;k<r.E.length;k++)if(E.has(r.E[k]))u+=r.C[k]-r.C[k-1];return u/Math.max(1,r.m)};
    if(mod==='git'){const D=L.filter(r=>ortak(r)<.72);NV.tek=+!D.length;NV.sc=D.length?{L:[NV.R,...D.slice(0,2)],i:0}:null;NV.R.or=null;if(NV.sc)navSecBak(NV.k.x,NV.k.y)}
    else{NV.tek=+(L.length<2);if(L.length&&NV.R){const o=L.map(ortak),b=o.indexOf(Math.max(...o)),m=o[b]>.7?b:0;NV.sc=NV.tek?null:{L,i:m};NV.R=L[m];NV.T=navTakip(L[m])}}
    navAlt();if(NV.sc&&(mod==='git'?NV.gen:!NV.gez))navSigdir();navDon2()};
  setTimeout(adim,mod==='git'?30:350);
}
const navSecSonra=ms=>{clearTimeout(NV.secZ);NV.secZ=setTimeout(()=>{if(NV.mod==='git'&&!NV.sc&&!NV.ara&&!NV.disi)navSecAra()},ms)};
// Yoldayken her ölçümde: ayrıldığı yer geçilen seçenek düşer, ötekilerin kalan süresi tazelenir.
function navSecBak(x,y){
  const S=NV.sc;if(!S||NV.mod!=='git'||NV.disi)return;
  const L=S.L.filter(r=>{if(r===NV.R)return true;const o=navOtur(r,x,y,r.s||0,400);if(o.d>45)return false;r.s=Math.max(r.s||0,o.s);r.kal=navNerede(r,r.s).dk;return true});
  if(L.length===S.L.length)return;NV.sc=L.length>1?{L,i:L.indexOf(NV.R)}:null;if(!NV.sc&&NV.gen)navSecAra();
}
const navUcKal=r=>NV.mod!=='git'?r.uc:r.uc&&navUcretli(r,r===NV.R?NV.ds:r.s||0),navKalDk=r=>NV.mod!=='git'?r.dk:r===NV.R?navNerede(r,NV.ds).dk:r.kal??r.dk,navKalM=r=>Math.max(0,r.m-(NV.mod!=='git'?0:r===NV.R?NV.ds:r.s||0));
const navSecCip=()=>{const L=NV.sc?.L||(NV.R&&(NV.ara||NV.tek)?[NV.R]:[]);return!L.length?'':`<div class="nro" role="group" aria-label="Rota seçenekleri">${L.map((r,n)=>`<button data-nav="rs:${n}" aria-pressed="${n===(NV.sc?.i||0)}"><b>${navDk(navKalDk(r))}</b><span>${navKm(navKalM(r))}</span>${navUcKal(r)?'<i>Ücretli</i>':''}</button>`).join('')}${NV.sc?'':`<p class="l">${NV.tek?'Başka uygun yol yok':'Başka yollar aranıyor'}</p>`}</div>`};
function navSecim(n){
  const S=NV.sc,r=S?.L[n];if(!r||n===S.i)return;const git=NV.mod==='git',s=git?r.s||0:0;NV.R.s=NV.ds;S.i=n;NV.yolG+=NV.ds-s;NV.R=r;NV.T=navTakip(r);NV.T.s=s;NV.ds=s;NV.kamN=new Set();NV.disi=false;
  if(git){const k=r.M.findIndex(m=>m.m>s+4),M=r.M[k];if(M)navKonus(NSOZ.yenilendi+' '+navSoz(M,M.m-s,r.M[k+1]),true);if(NV.k)navSecBak(NV.k.x,NV.k.y)}
  if(!git||NV.gen)navSigdir();
}
// Haritada, Yandex'teki gibi: seçili yolun süresi mavi, ötekilerin farkı koyu balonda; en çok ayrıldıkları yerde durur, dokununca o yol seçilir. ₺ ücretli yoldur.
function navBalon(c,ek){
  NV.bal=[];const S=NV.sc;if(!S||S.L.length<2||NV.mod==='git'&&NV.izle)return;c.font='700 14px system-ui,-apple-system,sans-serif';c.textAlign='center';c.textBaseline='middle';const ben=navKalDk(NV.R);
  S.L.forEach((r,n)=>{
    // Aday yerler, öbür rotalara uzaklığa göre sıralı; ekranda başka balona, araca ya da hedefe binmeyen ilki alınır
    r.or??=[...Array(17)].map((_,k)=>{const s=r.m*(k+2)/20,p=navNerede(r,s);let u=1e9;for(const z of S.L)if(z!==r)for(let i=0;i<z.P.length;i+=2)u=Math.min(u,navHip(z.P[i][0]-p.x,z.P[i][1]-p.y));return{x:p.x,y:p.y,u,s}}).sort((a,b)=>b.u-a.u);
    const sc=n===S.i,f=Math.round(navKalDk(r))-Math.round(ben),t=(sc?`${Math.max(1,Math.round(ben))} dk`:f?`${f>0?'+':'−'}${Math.abs(f)} dk`:'Aynı süre')+(navUcKal(r)?' ₺':''),w=c.measureText(t).width+22,dolu=[...NV.bal.map(b=>[b.x,b.y,b.w/2+w/2+4,32]),...[[NV.a?.x??NV.hx,NV.a?.y??NV.hy],[NV.hx,NV.hy]].map((p,k)=>{const q=ek(...p);return[q[0],q[1]-k*20,w/2+20,k?44:34]}),...(NV.ign||[]).map(p=>[p.px,p.py-17*p.b,w/2+15*p.b,16+18*p.b])];
    let x,py;for(const o of r.or){if(o.s<(sc&&NV.mod==='git'?NV.ds:r.s||0))continue;const q=ek(o.x,o.y);x=Math.max(w/2+8,Math.min(NV.w-w/2-8,q[0]));py=q[1];if(!dolu.some(d=>Math.abs(d[0]-x)<d[2]&&Math.abs(d[1]-py)<d[3]))break}
    if(x===undefined)return;c.beginPath();c.roundRect(x-w/2,py-15,w,30,10);c.fillStyle=sc?'#3d7fff':'#25292e';c.fill();if(!sc){c.lineWidth=1.5;c.strokeStyle='#b05ad6';c.stroke()}c.fillStyle=sc?'#fff':f>0?'#ff8576':'#a5e86a';c.fillText(t,x,py+.5);NV.bal.push({n,x,y:py,w})});
}
// Hız kamerası simgesi: kartta ve rotanın üstünde aynı
const navKamS=b=>`<svg width="${b}" height="${b}" viewBox="0 0 30 30" aria-hidden="true"><rect x="1" y="1" width="28" height="28" rx="9" fill="#fff"/><path d="M7 11h11.500v8H7zM18.500 13.500 23 11.500v7l-4.500-2z" fill="#e5322d"/><circle cx="12" cy="15" r="2" fill="#fff"/></svg>`;
function navKamC(c,x,y){let r=NV.kamI;if(!r){r=NV.kamI=new Image;r.onload=navDon2;r.src='data:image/svg+xml,'+encodeURIComponent(navKamS(60).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))}if(r.complete&&r.naturalWidth)c.drawImage(r,x-13,y-13,26,26)}
function navAlt(){
  navAlt0();const h=($('#na')?.offsetHeight||90)+'px',g=$('#gor');if(g&&NV.naH!==h){NV.naH=h;g.style.setProperty('--na',h)}
}
function navAlt0(){
  const a=$('#na');if(!a||!NV.mod)return;const j=bul(NV.no),y=j?yol(j,'yandex'):'',yb=(p='')=>y?`<a class="btn ${p}" href="${esc(y)}">${I('dis')}Yandex'te aç</a>`:'',kutu=(b,s,d)=>navKoy(a,`<div class="c"><div class="nxs"><span class="f1"><span class="w el">${b}</span><p class="l" style="margin:3px 0 11px">${s}</p></span>${navX()}</div>${d}</div>`),h=$('#nh');
  $('#no').hidden=NV.izle||NV.mod!=='git';const ct=$('#ncat');ct.hidden=NV.mod!=='git';ct.setAttribute('aria-pressed',!!NV.gen);document.body.classList.toggle('sur',NV.mod!=='bak'||!!NV.oto);if(h){h.hidden=NV.mod!=='git'||!(NV.k?.v>1.4||NV.zayif);if(!h.hidden){const l=navSinir(),v=Math.round(NV.k.v*3.6);h.className=l&&v>l?'as':'';navKoy(h,NV.zayif?'<span>GPS zayıf</span>':`<span><b>${v}</b>km/sa</span>${l?`<i class="nhl" aria-label="Hız sınırı ${l}">${l}</i>`:''}`)}}
  const sec=NV.sec&&bul(NV.sec);if(sec&&(NV.mod!=='git'||Date.now()-NV.secT<15e3))return navKoy(a,navSecKart(sec));NV.sec=null;if(taslak()&&taslak()!==NV.no){taslakBirak();navDon2()}if(NV.ac&&NV.mod==='git'&&Date.now()-NV.acT>2e4)NV.ac=0;
  if(NV.mod==='git'){const R=NV.R,dk=Math.max(0,navNerede(R,NV.ds).dk),var_=Date.now()+dk*6e4,s=j?var_>NV.son&&NV.son>Date.now()?{t:`SLA ${saat(NV.son)}, yetişmiyor`,r:'re'}:navSla(j):{t:'Listeden çıktı',r:''},yz=Math.min(100,Math.round((NV.yolG+NV.ds)/Math.max(1,NV.yolG+R.m)*100));
    // Yandex'in düzeni: km, varış, dakika, altında ilerleme çubuğu; sağda Google'daki gibi kırmızı Çık. Çatal sağda, pusulanın üstünde (kullanıcı isteği, 2026-12-27)
    return navKoy(a,`<div class="nyp"><div class="f1"><div class="nys"><b>${navKm2(Math.max(0,R.m-NV.ds))}</b><b aria-label="Varış ${saat(var_)}">${saat(var_)}</b><b>${navDk(dk)}</b></div><div class="nyc" aria-hidden="true"><i style="width:${yz}%"></i><svg width="16" height="14" viewBox="0 0 16 14" style="left:${yz}%"><path d="M2 1.500 14.500 7 2 12.500 4.500 7z" fill="#fedd60" stroke="#000" stroke-width="1.600" stroke-linejoin="round"/></svg></div></div><button class="nyk" data-nav="cik" aria-label="Çık, rota ekranına dön">Çık</button></div><div class="c nbk nis">${NV.gen?navSecCip():(NV.ac?navOzet():'')+`<div class="nbh">${j?navPin(j):''}<span class="w el f1">${esc(NV.ad)}</span><span class="nsl ${s.r}">${esc(s.t)}</span></div>${navGun()}`}</div>`)}
  if(NV.mod==='vardi'){const s=j&&navSla(j);return navKoy(a,`<div class="c nbk"><div class="nbh">${j?navPin(j):''}<span class="f1"><span class="w el">Hedefine vardın</span><span class="l el">${esc(NV.ad)}</span></span>${s?`<span class="nsl ${s.r}">${esc(s.t)}</span>`:''}${navX()}</div>${NV.kesin?'':'<p class="l or" style="margin:0 12px 8px">Haritadaki yeri yaklaşıktı, kapı numarasına bak.</p>'}<div style="padding:0 12px 10px">${j?.ev||self.tpWeb?.burada?`<button class="btn p" data-nav="bitir">${j?.ev?'Bitir':'TeknoDesk\'e dön'}</button>`:`<button class="btn p" data-g="is" data-a="${esc(NV.no)}">İşi aç</button>`}</div>${NV.sira?`<div class="noz" style="border-top:1px solid var(--ln);border-bottom:0"><b class="nob">Sıradaki iş</b>${navSatir(NV.sira)}</div>`:''}${navGun()}</div>`)}
  if(!navigator.geolocation||NV.izin===0)return kutu('Konumun görünmüyor',/Android/.test(navigator.userAgent)?'Adres çubuğundaki simgeye dokunup Konum\'a izin ver. Telefonun konumu da açık olsun.':'Konum iznini açman gerekiyor: telefonun Ayarlar bölümünde Gizlilik, Konum Servisleri.',yb('p'));
  if(NV.ag===3)return kutu('Yol haritası inemedi','İnternet bağlantını kontrol et.',`<button class="btn p" data-nav="tekrar">Yeniden dene</button>`);
  if(NV.uzak)return kutu('Yol bulunamadı','Bulunduğun yer ya da işyeri, inen yol haritasının dışında.',yb('p'));
  if(!NV.R)return kutu(NV.k?NV.ag===2?'Rota hesaplanıyor':'Yol haritası iniyor':'Konumun aranıyor',NV.k?'İlk açılışta birkaç saniye sürer.':'İzin sorulursa kabul et.',yb());
  const R=NV.R,var_=Date.now()+R.dk*6e4,gec=var_>NV.son;
  navKoy(a,`<div class="c"><div class="nxs">${j?navPin(j):''}<span class="w el f1">${esc(NV.ad)}</span>${navX()}</div><div class="nb0"><b>${Math.max(1,Math.round(R.dk))} dk</b><span>${navKm(R.m)}, ${saat(var_)} varış</span></div>${gec?`<p class="l or">SLA ${saat(NV.son)}, yetişmiyor.</p>`:''}${NV.kesin?'':'<p class="l or">Yeri kesin değil, varınca adrese bak.</p>'}${navSecCip()}<div class="i2" style="margin-top:11px"><button class="btn p" data-nav="basla">${I('nav')}Başla</button>${yb()}</div><p class="l nt0">Trafiği bilmez. Yol verisi: OpenStreetMap</p></div>`);
}
// ---- Çizim ----
// Renkler Yandex Haritalar'ın gece görünümünden (kullanıcı isteği, 2026-12-26)
const NRT='#82ea0e',NRK=['#56678f','#506088','#48567a','#3f4b6a','#374159'],NEN=[17,14,11.5,8.5,4.5];
// Hafif çizim (kullanıcı isteği, 2026-12-27: "Lite olsun, hafif olsun, hızlı olsun"): 0 tam, 1 hafif, 2 en hafif. Android hafif başlar; kareler yine gecikirse navYavas bir kademe düşürür ve bu telefonda hatırlanır.
const navHafif=()=>NV.haf??=Math.max(/Android/.test(navigator.userAgent)?1:0,Math.min(2,+kay.al('ts-nav-hafif',0)||0));
// ara: istenen karenin gelmesi kaç ms sürdü. Parmak ekrandayken tuval değişmez, kademe parmak kalkınca iner (navParmak).
function navYavas(ara){
  if(ara>400||navHafif()>1||NV.yc)return;NV.yvN=(NV.yvN||0)+1;if(ara>34)NV.yvY=(NV.yvY||0)+1;
  if(NV.yvN>=60){NV.yc=NV.yvY>30;NV.yvN=NV.yvY=0}
}
function navCiz0(){
  const c=$('#nc'),k=$('#nk');if(!c)return;const dp=Math.min([2,1.5,1.2][navHafif()],devicePixelRatio||1);NV.w=k.clientWidth;NV.h=k.clientHeight;NV.oy=NV.h<520?.71*NV.h:Math.min(.71*NV.h,NV.h-250);
  c.width=Math.round(NV.w*dp);c.height=Math.round(NV.h*dp);
  NV.c=c.getContext('2d',{alpha:false});NV.dp=dp;const i=$('#ni');i.width=Math.round(NV.w*dp);i.height=Math.round(NV.h*dp);NV.c2=i.getContext('2d');NV.engel=[];navZemSil();const gv=c.closest('#nk').parentElement;if(!gv._tut){gv._tut=1;gv.addEventListener('pointerdown',()=>{NV.tut=Date.now()},true);for(const o of['pointerup','pointercancel'])gv.addEventListener(o,()=>setTimeout(()=>{if(NV.tut){NV.tut=0;if(NV.mod)navUst(),navAlt()}},80),true)}navParmak(c);if(!NV.zem){const o=s=>{const p=new Path2D;p.addPath(new Path2D(s),new DOMMatrix([20,0,0,20,0,0]));return p};NV.zem=[[o(YOL.Y),'#204742'],[o(SU),'#1c3658']]}
}
const navKare=512;
function navKareler(g){ // hangi karede hangi yollar var
  if(g.kr)return g.kr;const K=g.kr=new Map();for(let e=0;e<g.n;e++){const S=new Set();for(let i=g.off[e];i<g.off[e+1];i+=2)S.add(Math.floor(g.P[i]/navKare)+','+Math.floor(g.P[i+1]/navKare));for(const a of S){let l=K.get(a);if(!l)K.set(a,l=[]);l.push(e)}}return K;
}
function navYol(g,a){
  let r=NV.kar.get(a);if(r)return r;const L=navKareler(g).get(a)||[];r=[0,1,2,3,4].map(()=>null);
  for(const e of L){const p=r[g.sinif[e]]??=new Path2D;p.moveTo(g.P[g.off[e]],g.P[g.off[e]+1]);for(let i=g.off[e]+2;i<g.off[e+1];i+=2)p.lineTo(g.P[i],g.P[i+1])}
  if(NV.kar.size>700)NV.kar.delete(NV.kar.keys().next().value);NV.kar.set(a,r);return r;
}
// Uzaktan bakışta kare sayısı çok artar; ana yollar bir kez hazırlanan büyük parçalardan gelir. Bir noktadan küçük kıvrımlar atlanır.
function navAna(g){
  if(g.ana)return g.ana;const M=new Map();
  for(let e=0;e<g.n;e++){
    const s=g.sinif[e];if(s>2)continue;let i=g.off[e],x=g.P[i],y=g.P[i+1];const son=g.off[e+1]-2,a=Math.floor(x/3e3)+','+Math.floor(y/3e3);let b=M.get(a);if(!b)M.set(a,b={r:[null,null,null,null,null],k:[x,y,x,y]});
    const p=b.r[s]??=new Path2D;p.moveTo(x,y);for(i+=2;i<=son;i+=2){const X=g.P[i],Y=g.P[i+1];if(i<son&&Math.abs(X-x)+Math.abs(Y-y)<7)continue;p.lineTo(x=X,y=Y);b.k=[Math.min(b.k[0],X),Math.min(b.k[1],Y),Math.max(b.k[2],X),Math.max(b.k[3],Y)]}
  }
  return g.ana=[...M.values()];
}
function navSigdir(){
  const R=NV.R;if(!R||!NV.w)return;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of[...(NV.gen&&NV.k?[[NV.k.x,NV.k.y],...R.P.filter((_,i)=>R.C[i]>=NV.ds)]:R.P),...(NV.sc?NV.sc.L.flatMap(r=>r===R?[]:r.P.filter((_,i)=>r.C[i]>=(r.s||0))):[]),[NV.hx,NV.hy]]){a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);d=Math.max(d,y)}
  // Telefon yatıkken kartlar soldadır, rota sağda kalan yere sığar
  const yat=NV.h<=480,sol=yat?Math.min(NV.w*.44,380)+12:0,sag=yat?70:NV.gen?56:0,alt=yat?20:($('#na')?.offsetHeight||200)+(NV.gen?88:document.body.classList.contains('sur')?26:112),ust=yat?24:NV.mod==='git'?($('#nu')?.offsetHeight||90)+62:66,z=Math.min(1.3,(NV.w-sol-sag-110)/Math.max(30,c-a),(NV.h-alt-ust)/Math.max(30,d-b));NV.hedef={z,r:0,x:(a+c)/2-(sol-sag)/2/z,y:(b+d)/2,oy:ust+(NV.h-alt-ust)/2};NV.izle=false;NV.gez=0;
}
/* ---- Hazır zemin (kullanıcı isteği, 2026-12-27: "sağa sola kaydırınca, rotaya bakınca kasıyor") ----
   Yollar, su ve yeşil alan her karede çizilmez: ekrandan geniş bir tuvale bir kez çizilir, parmak oynayınca o resim kaydırılır, döndürülür, büyütülür.
   Kenara yaklaşınca ya da ölçek değişince yenisi arkada, birkaç kareye bölünerek hazırlanır. Üç tuval vardır: üstteki, altında bir önceki (kenar boş kalmasın), hazırlanan. */
const navTuval=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function navZemSil(){for(const b of[NV.zu,NV.za,NV.zy])if(b)b.cv.width=b.cv.height=0;NV.zu=NV.za=NV.zy=NV.zi=null;NV.zm=Math.round(NV.w*.35)}
// Dünya noktası → tuvaldeki yeri
const navZemYer=(b,x,y)=>{const u=(x-b.x)*b.z,v=(y-b.y)*b.z,co=Math.cos(b.r),si=Math.sin(b.r);return[b.ox+u*co-v*si,b.oy+u*si+v*co]};
// Bakışın dört köşesi tuvalin kenarından en az ne kadar içeride; eksi ise tuval yetmiyor
function navZemPay(b,k){
  let e=1e9;const co=Math.cos(k.r),si=Math.sin(k.r);for(const[px,py]of[[0,0],[NV.w,0],[0,NV.h],[NV.w,NV.h]]){const u=(px-NV.w/2)/k.z,v=(py-k.oy)/k.z,[X,Y]=navZemYer(b,k.x+u*co+v*si,k.y-u*si+v*co);e=Math.min(e,X,Y,b.w-X,b.h-Y)}return e;
}
function navZemBasla(k,g){
  const dp=NV.dp,m=NV.zm,w=NV.w+2*m,h=NV.h+2*m,b=NV.zy||{cv:navTuval(Math.round(w*dp),Math.round(h*dp))};NV.zy=null;Object.assign(b,{x:k.x,y:k.y,z:k.z,r:k.r,ox:NV.w/2+m,oy:k.oy+m,w,h,g:!!g});
  const c=b.c??=b.cv.getContext('2d',{alpha:false}),z=b.z,co=Math.cos(b.r),si=Math.sin(b.r),I=[],ters=(px,py)=>{const u=(px-b.ox)/z,v=(py-b.oy)/z;return[b.x+u*co+v*si,b.y-u*si+v*co]};
  c.setTransform(dp,0,0,dp,0,0);c.fillStyle='#2a3245';c.fillRect(0,0,w,h);c.setTransform(dp*z*co,dp*z*si,-dp*z*si,dp*z*co,dp*(b.ox-(b.x*co-b.y*si)*z),dp*(b.oy-(b.x*si+b.y*co)*z));c.lineCap=c.lineJoin='round';
  for(const[p,r]of NV.zem)I.push([p,r,0]);
  if(g){
    const K=[ters(0,0),ters(w,0),ters(0,h),ters(w,h)],X=K.map(p=>p[0]),Y=K.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),D=[];
    if(z<.12){for(const p of navAna(g))if(p.k[0]<x1&&p.k[2]>x0&&p.k[1]<y1&&p.k[3]>y0)D.push(()=>p.r)}else for(let i=Math.floor(x0/navKare);i<=Math.floor(x1/navKare);i++)for(let j=Math.floor(y0/navKare);j<=Math.floor(y1/navKare);j++){const q=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]].map(p=>navZemYer(b,p[0]*navKare,p[1]*navKare));if(q.every(p=>p[0]<0)||q.every(p=>p[0]>w)||q.every(p=>p[1]<0)||q.every(p=>p[1]>h))continue;D.push(()=>navYol(g,i+','+j))}
    const o=Math.max(.3,Math.min(1.5,Math.pow(z,.75))),yok=s=>s>2&&z<.12||s>3&&z<.45||s===2&&z<.05,en=s=>Math.max(s<2?1.8:.8,NEN[s]*o);
    if(z>.3)for(let s=3;s>=0;s--)if(!yok(s))for(const d of D)I.push([d,'#1e2535',(en(s)+2.4)/z,s]);
    for(let s=4;s>=0;s--)if(!yok(s))for(const d of D)I.push([d,NRK[s],en(s)/z,s]);
  }
  NV.zi={b,I,i:0,pay:Math.max(10,Math.ceil(I.length/7))};
}
// Hazırlığın bir dilimi; hepsi: beklemeden bitirir (ilk açılış)
function navZemDilim(hepsi){
  const J=NV.zi,c=J.b.c,t=performance.now();let n=0;
  while(J.i<J.I.length&&(hepsi||n++<J.pay&&performance.now()-t<5)){const[p,r,k,s]=J.I[J.i++];if(!k){c.fillStyle=r;c.fill(p);continue}const y=p()[s];if(y){c.strokeStyle=r;c.lineWidth=k;c.stroke(y)}}
  if(J.i>=J.I.length){NV.zy=NV.za;NV.za=NV.zu;NV.zu=J.b;NV.zi=null;NV.zt=t}
}
// k: şu anki bakış, h: gidilen bakış (süzülürken), dur: harita duruyor, yeni resim tam bu ölçekte çizilsin
function navZemin(c,g,k,h,dur){
  if(!NV.zu||NV.zu.g!==!!g){NV.zi=null;navZemBasla(k,g);navZemDilim(1);NV.za=null}
  else{
    const b=NV.zu,q=Math.abs(Math.log(h.z/b.z)),d=Math.abs(aci(h.r-b.r)),net=q>.001||d>.001;
    if(!NV.zi&&(navZemPay(b,h)<NV.zm*.4&&(net||navHip(h.x-b.x,h.y-b.y)*h.z>NV.zm*.3)||q>(NV.elle?.3:.14)||net&&dur&&performance.now()-(NV.zt||0)>dur))navZemBasla(h,g);
    if(NV.zi)navZemDilim();
  }
  const dp=NV.dp,bas=b=>{
    const q=k.z/b.z,d=aci(k.r-b.r),u=(b.x-k.x)*k.z,v=(b.y-k.y)*k.z,co=Math.cos(k.r),si=Math.sin(k.r),X=NV.w/2+u*co-v*si,Y=k.oy+u*si+v*co;
    // Yalnız kaydırmada resim noktası noktasına konur, yollar bulanmaz
    if(Math.abs(q-1)<.0006&&Math.abs(d)<.0006){c.setTransform(1,0,0,1,Math.round((X-b.ox)*dp),Math.round((Y-b.oy)*dp));c.drawImage(b.cv,0,0)}
    else{const A=dp*q*Math.cos(d),B=dp*q*Math.sin(d);c.setTransform(A,B,-B,A,X*dp,Y*dp);c.drawImage(b.cv,-b.ox,-b.oy,b.w,b.h)}};
  if(navZemPay(NV.zu,k)<0){c.setTransform(dp,0,0,dp,0,0);c.fillStyle='#2a3245';c.fillRect(0,0,NV.w,NV.h);if(NV.za)bas(NV.za)}
  bas(NV.zu);
}
// Bir kez çizilip saklanan küçük resim: sokak adı ve iğne her karede yeniden çizilmez
function navPul(ad,w,h,ciz){
  const S=NV.pul??=new Map(),dp=NV.dp,k=ad+'|'+dp;let p=S.get(k);if(!p){const cv=navTuval(Math.ceil(w*dp),Math.ceil(h*dp)),c=cv.getContext('2d');c.scale(dp,dp);ciz(c);p={cv,w:cv.width/dp,h:cv.height/dp};if(S.size>420)S.delete(S.keys().next().value);S.set(k,p)}return p;
}
const navDon2=()=>{if(!NV.raf&&NV.mod){NV.rt=performance.now();NV.raf=requestAnimationFrame(navKareCiz)}};
function navKareCiz(ts){
  NV.raf=0;let c=NV.c;const g=NV.g;if(!c||!NV.mod||!$('#nc'))return;if(NV.et&&ts-NV.et<24&&NV.mod==='git'&&NV.izle&&!NV.yav){NV.raf=requestAnimationFrame(navKareCiz);return}
  if(NV.rt&&NV.elle)navYavas(performance.now()-NV.rt);NV.rt=0;const dt=Math.min(.25,NV.et?(ts-NV.et)/1000:.03);NV.et=ts;const R=NV.R,T=NV.T,K=NV.k,simdi=Date.now(),yum=(h)=>1-Math.exp(-dt*h);let oynar=false;
  // Araç: ölçümler arasında hızla ilerletilir, en çok 3 saniye
  let a=null;
  if(R&&NV.mod==='git'&&!NV.disi){const s=Math.min(R.m,T.s+(K?K.v*Math.min(3,(simdi-K.t)/1000):0));if(Math.abs(s-NV.ds)>150)NV.ds=s;else NV.ds+=Math.max(0,s-NV.ds)*yum(3.2);const p=navNerede(R,NV.ds),q=navNerede(R,Math.min(R.m,NV.ds+9));a={x:p.x,y:p.y,yon:navHip(q.x-p.x,q.y-p.y)>2?Math.atan2(q.y-p.y,q.x-p.x):p.yon}}
  else if(K)a={x:K.x,y:K.y,yon:K.yon??NV.a?.yon??0};
  if(a){const o=NV.a;if(o&&navHip(a.x-o.x,a.y-o.y)<400){const h=NV.mod==='git'&&!NV.disi?1:yum(4);a={x:o.x+(a.x-o.x)*h,y:o.y+(a.y-o.y)*h,yon:o.yon+aci(a.yon-o.yon)*yum(5)}}NV.a=a}
  // Kamera
  let H0;if(NV.izle&&a){const v=(K?.v||0)*3.6,M=T?.R.M[T.i],kal=M?M.m-NV.ds:1e9,z=kal<130?1.45:v>75?.72:v>45?.95:1.2,bs=($('#nu')?.offsetHeight||80)+16,bo=NV.h-(parseFloat(NV.naH)||160)-16,ile=Math.min(NV.w*.2,(bo-bs)*.22);H0=NV.kuz?{z,r:0,x:a.x+Math.cos(a.yon)*ile/z,y:a.y+Math.sin(a.yon)*ile/z,oy:(bs+bo)/2}:{z,r:aci(-NPI/2-a.yon),x:a.x,y:a.y,oy:NV.oy}}else H0=NV.hedef||{z:NV.z,r:NV.kr,x:NV.kx,y:NV.ky,oy:NV.koy||NV.h/2};
  if(!NV.kur){Object.assign(NV,{z:H0.z,kr:H0.r,kx:H0.x,ky:H0.y,koy:H0.oy,kur:1})}
  const ya=NV.izle&&NV.yav?(simdi-NV.yav)/1000:9;if(ya>=3)NV.yav=0;const h=yum(ya<3?.5+ya*1.5:NV.izle?4.5:7),hh=ya>=3&&NV.izle&&navHip(H0.x-NV.kx,H0.y-NV.ky)<60?yum(12):h;NV.z*=Math.exp(Math.log(H0.z/NV.z)*h*.7);NV.kr=aci(NV.kr+aci(H0.r-NV.kr)*h);NV.kx+=(H0.x-NV.kx)*hh;NV.ky+=(H0.y-NV.ky)*hh;NV.koy+=(H0.oy-NV.koy)*h;
  if(Math.abs(H0.z/NV.z-1)>.004||Math.abs(aci(H0.r-NV.kr))>.003||navHip(H0.x-NV.kx,H0.y-NV.ky)*NV.z>.4||Math.abs(H0.oy-NV.koy)>.5)oynar=true;
  const pu=Math.round(NV.kr*180/NPI);if(NV.pu!==pu){NV.pu=pu;const s=$('#npu svg');if(s)s.style.transform=`rotate(${pu}deg)`}
  // Tuval
  const z=NV.z,w=NV.w,yk=NV.h,ox=w/2,oy=NV.koy,co=Math.cos(NV.kr),si=Math.sin(NV.kr),dp=NV.dp,ek=(x,y)=>{const u=(x-NV.kx)*z,v=(y-NV.ky)*z;return[ox+u*co-v*si,oy+u*si+v*co]},ters=(px,py)=>{const u=(px-ox)/z,v=(py-oy)/z;return[NV.kx+u*co+v*si,NV.ky-u*si+v*co]};NV.ek=ek;
  const bak={x:NV.kx,y:NV.ky,z,r:NV.kr,oy},vx=NV.sonK?(NV.kx-NV.sonK[0])/dt:0,vy=NV.sonK?(NV.ky-NV.sonK[1])/dt:0,on=NV.elle?Math.min(.18,NV.zm*.45/z/(navHip(vx,vy)||1)):0;NV.sonK=[NV.kx,NV.ky];
  // Parmakla gezerken resim gidilen yöne doğru biraz önden hazırlanır
  navZemin(c,g,bak,oynar&&!NV.elle?H0:{...bak,x:NV.kx+vx*on,y:NV.ky+vy*on},NV.elle?0:NV.mod==='git'&&NV.izle?900:oynar?0:1);
  c.setTransform(dp*z*co,dp*z*si,-dp*z*si,dp*z*co,dp*(ox-(NV.kx*co-NV.ky*si)*z),dp*(oy-(NV.kx*si+NV.ky*co)*z));c.lineCap=c.lineJoin='round';
  const kose=[ters(0,0),ters(w,0),ters(0,yk),ters(w,yk)],X=kose.map(p=>p[0]),Y=kose.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);
  // Öbür seçenekler ana rotanın altında, Yandex'teki gibi mor
  if(NV.sc)NV.sc.L.forEach((r,n)=>{if(n===NV.sc.i)return;if(r.yp?.s!==(r.s||0)){const p=new Path2D;r.P.forEach((q,k)=>{if(r.C[k]>=(r.s||0))p.lineTo(...q)});r.yp={s:r.s||0,p}}for(const[renk,k]of[['#43235a',11],['#b05ad6',7.5]]){c.strokeStyle=renk;c.lineWidth=k/z;c.stroke(r.yp.p)}});
  if(R){
    const s=NV.mod==='git'?NV.ds:0;let i=1;while(i<R.P.length-1&&R.C[i]<=s)i++;const b=navNerede(R,s),en=Math.max(5,Math.min(15,13*Math.pow(z,.6)));
    if(R.kp?.i!==i){const p=new Path2D;for(let k=i;k<R.P.length;k++)p.lineTo(...R.P[k]);R.kp={i,p}}for(const[renk,k]of[['#24400a',en+4],[NV.mod==='vardi'?'#6f8a52':NRT,en]]){c.strokeStyle=renk;c.lineWidth=k/z;c.stroke(R.kp.p);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(...R.P[i]);c.stroke()}
    const L=R.P[R.P.length-1];c.setLineDash([6/z,7/z]);c.beginPath();c.moveTo(...L);c.lineTo(NV.hx,NV.hy);c.strokeStyle=NRT;c.lineWidth=3/z;c.stroke();c.setLineDash([]);
    // Sıradaki dönüş beyaz okla yolun üstünde
    const M=T&&NV.mod==='git'&&!NV.disi?R.M[T.i]:null;if(M&&M.tip!=='var'&&M.m-NV.ds<500){const u=M.tip==='doner'?46:24,Q=[];for(let k=-u;k<=u+4;k+=4)if(M.m+k>=NV.ds&&M.m+k<=R.m)Q.push(navNerede(R,M.m+k));if(Q.length>3){const f=Q[Q.length-1],r=Q[Q.length-3],t=Math.atan2(f.y-r.y,f.x-r.x),q=en*1.05/z;for(const[r,k]of[['#1a2b08',en*.55+5],['#fff',en*.55]]){c.beginPath();Q.forEach((p,n)=>n?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle=r;c.lineWidth=k/z;c.stroke();c.beginPath();c.moveTo(f.x+Math.cos(t)*q*1.2,f.y+Math.sin(t)*q*1.2);c.lineTo(f.x+Math.cos(t+2.2)*q,f.y+Math.sin(t+2.2)*q);c.lineTo(f.x+Math.cos(t-2.2)*q,f.y+Math.sin(t-2.2)*q);c.closePath();if(r!=='#fff'){c.lineWidth=5/z;c.stroke()}c.fillStyle=r;c.fill()}}}
  }
  c.setTransform(dp,0,0,dp,0,0);if(g&&z>.32)navAdlar(c,g,ek,x0,y0,x1,y1,z,ts);
  // İğneler, adlar ve araç üst katmandadır.
  c=NV.c2;c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,NV.w,NV.h);
  if(a&&NV.mod==='vardi'){const[px,py]=ek(a.x,a.y);c.beginPath();c.arc(px,py,8,0,7);c.fillStyle='#fedd60';c.fill();c.lineWidth=3;c.strokeStyle='#000';c.stroke()}
  if(R&&NV.mod!=='vardi'&&navTer().hiz)for(const k of R.K)if(k.m>NV.ds){const p=navNerede(R,k.m),[px,py]=ek(p.x,p.y);if(px>-20&&py>-20&&px<NV.w+20&&py<NV.h+20)navKamC(c,px,py)}
  navIgneler(c,ek,a,ts);navBalon(c,ek);
  if(a&&NV.mod!=='vardi'){const[px,py]=ek(a.x,a.y),yn=a.yon+NV.kr+NPI/2;c.save();c.translate(px,py);if(K&&K.d>25&&NV.mod!=='git'){c.beginPath();c.arc(0,0,Math.min(200,K.d/NM*z),0,7);c.fillStyle='#fedd6022';c.fill()}
    if(NV.mod==='bak'&&K?.yon==null){c.beginPath();c.arc(0,0,9,0,7);c.fillStyle='#4aa8ff';c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke()}
    else{c.rotate(yn);const s=NV.mod==='git'?1.25:.9;c.scale(s,s);c.beginPath();c.moveTo(0,-19);c.lineTo(15,15);c.lineTo(0,7.5);c.lineTo(-15,15);c.closePath();c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#000';c.stroke();c.fillStyle=NV.disi?'#c9ced6':'#fedd60';c.fill()}c.restore()}
  // Dururken pil harcanmaz: yalnız bir şey oynuyorsa yeni kare istenir.
  if(NV.mod==='git'&&(K?.v>.7||T&&T.s-NV.ds>.5)||oynar||NV.zi)navDon2();if(NV.mod==='git'&&ts-(NV.ut||0)>350){NV.ut=ts;navUst();navAlt()}if(!oynar||ts-(NV.kt||0)>300){NV.kt=ts;navKenar(a)}
  if(NV.mod==='git'&&!NV.uy)NV.uy=setTimeout(()=>{NV.uy=0;if(NV.k&&Date.now()-NV.k.t>9000&&!NV.zayif){NV.zayif=1;navAlt()}if(navDonsun(NV,Date.now()))navDevam(1);navDenet();navUyariCiz();navDon2()},1500);
}
// Sokak adları: yola paralel, ters durmaz, üst üste binmez
function navAdlar(c,g,ek,x0,y0,x1,y1,z,ts){
  if(!NV.adl||ts-NV.adt>450||NV.adz&&Math.abs(NV.adz/z-1)>.15){
    NV.adt=ts;NV.adz=z;const A=[],gor=new Set(),K=navKareler(g);c.font='600 12.5px system-ui,-apple-system,sans-serif';
    for(let i=Math.floor(x0/navKare);i<=Math.floor(x1/navKare);i++)for(let j=Math.floor(y0/navKare);j<=Math.floor(y1/navKare);j++)for(const e of K.get(i+','+j)||[]){
      if(!g.isim[e]||gor.has(e)||g.sinif[e]>2&&z<.6||g.sinif[e]===2&&z<.42)continue;gor.add(e);const ad=g.ad[g.isim[e]],bo=g.m[e]/NM*z;let en=(NV.olc??=new Map()).get(ad);if(en===undefined)NV.olc.set(ad,en=c.measureText(ad).width);if(bo<en*.8)continue;
      let u=0,h=bo/2/z;for(let k=g.off[e]+2;k<g.off[e+1];k+=2){const dx=g.P[k]-g.P[k-2],dy=g.P[k+1]-g.P[k-1],s=navHip(dx,dy);if(u+s>=h){if(s*z>en*.55)A.push({ad,en,s:g.sinif[e],x:g.P[k-2]+dx*(h-u)/s,y:g.P[k-1]+dy*(h-u)/s,y0:Math.atan2(dy,dx)});break}u+=s}}
    A.sort((a,b)=>a.s-b.s||a.x-b.x||a.y-b.y);const D=[],son=[],say=new Map();for(const a of A){const[px,py]=ek(a.x,a.y);if(px<-60||py<-20||px>NV.w+60||py>NV.h+20)continue;const t=a.y0+NV.kr,w=Math.abs(Math.cos(t))*a.en/2+9,h=Math.abs(Math.sin(t))*a.en/2+9;if((say.get(a.ad)||[]).some(q=>navHip(q[0]-px,q[1]-py)<230)||D.some(d=>Math.abs(d[0]-px)<d[2]+w&&Math.abs(d[1]-py)<d[3]+h))continue;D.push([px,py,w,h]);say.set(a.ad,[...say.get(a.ad)||[],[px,py]]);son.push(a);if(son.length>34)break}NV.adl=son;
  }
  for(const a of NV.adl){
    const[px,py]=ek(a.x,a.y);if(px<-90||py<-90||px>NV.w+90||py>NV.h+90)continue;let t=aci(a.y0+NV.kr);if(Math.abs(t)>NPI/2)t=aci(t+NPI);
    const p=navPul((a.s<2?1:0)+(a.s?'k':'b')+a.ad,(a.s?a.en:a.en*1.3)+14,22,c=>{c.font='600 12.5px system-ui,-apple-system,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=3.6;c.strokeStyle='#1b2131';c.lineJoin='round';const ad=a.s?a.ad:a.ad.toLocaleUpperCase('tr'),x=((a.s?a.en:a.en*1.3)+14)/2;c.strokeText(ad,x,11);c.fillStyle=a.s<2?'#eef1fb':'#bcc6de';c.fillText(ad,x,11)});
    c.save();c.translate(px,py);c.rotate(t);c.drawImage(p.cv,-p.w/2,-p.h/2,p.w,p.h);c.restore()}
}
// Açık işlerin iğneleri: listelerdeki simge ve renk, QNB ve YKB kurulumu altın çerçeveli, hedef büyük. Yanında adı ve SLA'sı yazar.
function navIgneler(c,ek,ar,ts){
  const S=NV.igs??=new Map(),P=[],ciz=(k,ic,px,py,b)=>{let r=S.get(k);if(!r){r=new Image;r.onload=navDon2;r.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="84" height="105" viewBox="-1 -1 28 35">${ic}</svg>`);S.set(k,r)}if(r.complete&&r.naturalWidth){const p=navPul('i'+k+b,28*b,35*b,c=>c.drawImage(r,0,0,28*b,35*b));c.drawImage(p.cv,px-14*b,py-33.5*b,p.w,p.h)}};
  for(const e of navIsler()){if(NV.sc&&NV.mod==='bak'&&!e.hedef)continue;const[x,py]=ek(e.x,e.y),px=x+e.kay,b=e.hedef?1.45:NV.z<.3?.76:1;if(px<-40||py<-10||px>NV.w+40||py>NV.h+60)continue;P.push({e,px,py,b,m:ar?navHip(e.x-ar.x,e.y-ar.y):0})}
  P.sort((a,b)=>a.e.hedef-b.e.hedef||a.py-b.py);NV.ign=P;
  for(const{e,px,py,b}of P)ciz((e.j.yt||Y.listIcon(e.j))+e.k+e.on,(i=>e.on?i.replace('stroke="#fff"','stroke="#ffc83d"'):i)(igne(e.j,e.k!==false).replace('class="ks"','stroke-dasharray="3 2.4"').replace('class=""','')),px,py,b);
  if(!P.some(p=>p.e.hedef)&&NV.hx&&!navIsler().some(e=>e.hedef)){const[px,py]=ek(NV.hx,NV.hy);ciz('hedef',NAC,px,py,1.45)}
  if(!navTer().ad)return;
  // Etiketin yeri yarım saniyede bir seçilir: başka iğneyi, etiketi ve aracı örtmez; yer yoksa yalnız iğne kalır.
  if(!NV.etk||ts-NV.etT>500){
    NV.etT=ts;NV.etk=new Map();const D=P.map(p=>[p.px-13*p.b,p.py-34*p.b,p.px+13*p.b,p.py,p.e.no]).concat(NV.engel||[]);if(ar&&NV.mod!=='vardi'){const[x,y]=ek(ar.x,ar.y);D.push([x-20,y-22,x+20,y+20])}
    for(const p of [...P].sort((a,b)=>b.e.hedef-a.e.hedef||a.m-b.m).slice(0,14)){
      const ad=navKis(p.e.j.ad,p.e.hedef?22:17),s=navSla(p.e.j);c.font='650 12.5px system-ui,-apple-system,sans-serif';let en=c.measureText(ad).width;c.font='700 11.5px system-ui,-apple-system,sans-serif';en=Math.max(en,c.measureText(s.t).width)+14;
      const y=p.py-21*p.b-17,yan=[[p.px+15*p.b,y],[p.px-15*p.b-en,y],[p.px-en/2,p.py+4],[p.px-en/2,p.py-34*p.b-37]].find(([x,y])=>x>3&&x+en<NV.w-3&&!D.some(d=>d[4]!==p.e.no&&x<d[2]&&x+en>d[0]&&y<d[3]&&y+34>d[1]));
      if(yan){D.push([yan[0],yan[1],yan[0]+en,yan[1]+34]);NV.etk.set(p.e.no,{ad,s,en,b:s.t?34:22,dx:yan[0]-p.px,dy:yan[1]-p.py})}
    }
  }
  c.textAlign='left';c.textBaseline='middle';
  for(const p of P){const t=NV.etk.get(p.e.no);if(!t||NV.sc&&NV.mod==='bak'||NV.gen&&!p.e.hedef)continue;const x=p.px+t.dx,y=p.py+t.dy;c.beginPath();c.roundRect?c.roundRect(x,y,t.en,t.b,9):c.rect(x,y,t.en,t.b);c.fillStyle='#12181bea';c.fill();if(p.e.on||t.s.r){c.lineWidth=1.5;c.strokeStyle=p.e.on?'#ffc83d':t.s.r==='re'?'#ff8a7a':'#ffb454';c.stroke()}
    c.font='650 12.5px system-ui,-apple-system,sans-serif';c.fillStyle='#eaf5f1';c.fillText(t.ad,x+7,y+11);c.font='700 11.5px system-ui,-apple-system,sans-serif';c.fillStyle=t.s.r==='re'?'#ff9d8f':t.s.r==='or'?'#ffc276':'#a9bfb9';c.fillText(t.s.t,x+7,y+25)}
}
// Ekrana sığmayan en yakın üç iş: hangi yönde olduğu, uzaklığı ve SLA'sı kenarda durur; dokununca kartı açılır.
function navKenar(ar){
  const k=$('#ne');if(!k)return;const K=NV.ken??=new Map(),son=new Set();
  if(ar&&NV.ek&&!NV.sc&&k.parentElement){
    const dar=NV.w<360,o=k.getBoundingClientRect(),kutu=s=>{const e=$(s);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.width&&r.height?[r.left-o.left-7,r.top-o.top-7,r.right-o.left+7,r.bottom-o.top+7]:null},ust=Math.max(8,...['#nu1>*','#nw>*'].map(s=>kutu(s)?.[3]||0),...[...k.parentElement.querySelectorAll('.nn')].map(e=>e.getBoundingClientRect().bottom-o.top+7)),alt=(kutu('#na')?.[1]||NV.h)-2;
    const D=['.nz','#npu','#ncat','#nh','#no'].map(kutu).filter(Boolean),sag=D.filter(d=>d[0]>NV.w/2),[ax,ay]=NV.ek(ar.x,ar.y),ad=navTer().ad,E=ad?dar?140:164:92,B=44,co=Math.cos(NV.kr),si=Math.sin(NV.kr);
    const L=navIsler().filter(e=>!e.hedef&&!e.j.ev).map(e=>({e,m:navHip(e.x-ar.x,e.y-ar.y),p:NV.ek(e.x,e.y)})).filter(q=>q.p[0]<4||q.p[0]>NV.w-4||q.p[1]<ust+16||q.p[1]>alt+12).sort((a,b)=>a.m-b.m).slice(0,dar||alt-ust<330?2:3);
    NV.engel=[...D,[0,-50,NV.w,ust],[0,alt+2,NV.w,NV.h+80]];
    // Aracın önündeki yol ve ilk dönüş boş kalır
    if(NV.izle)D.push([ax-48,ay-150,ax+48,ay+24]);
    // Kenar işareti yalnız yoldayken çıkar; kart açıkken ve yer darken çıkmaz.
    if(alt-ust>150&&NV.mod==='git'&&!NV.gen&&!NV.ac&&!NV.sec)for(const{e,m}of L){
      const u=(e.x-ar.x)/(m||1),v=(e.y-ar.y)/(m||1),dx=u*co-v*si,dy=u*si+v*co,bx=Math.min(NV.w-20,Math.max(20,ax)),by=Math.min(alt-20,Math.max(ust+20,ay)),t=Math.min(dx>0?(NV.w-10-bx)/dx:dx<0?(10-bx)/dx:1e9,dy>0?(alt-by)/dy:dy<0?(ust-by)/dy:1e9);
      let x=Math.min(NV.w-10-E,Math.max(10,bx+dx*t-E/2)),y=Math.min(alt-B,Math.max(ust,by+dy*t-B/2)),ok=false;
      for(let n=0;n<7&&!ok;n++){const c=D.find(d=>x<d[2]&&x+E>d[0]&&y<d[3]&&y+B>d[1]);if(!c){ok=true;break}if(sag.includes(c))x=c[0]-E;else y=y>ust+(alt-ust)/2?c[1]-B:c[3]}
      if(!ok||x<4||y<ust-1||y+B>alt+1)continue;const yr=[x-5,y-5,x+E+5,y+B+5];D.push(yr);NV.engel.push(yr);son.add(e.no);
      const s=navSla(e.j),h=`<svg class="nyn" width="13" height="13" viewBox="0 0 12 12" style="transform:rotate(${Math.round((Math.atan2(dy,dx)*180/NPI+90)/6)*6}deg)" aria-hidden="true"><path d="M6 .5 11 11 6 8.300 1 11z"/></svg>${navPin(e.j)}<span>${ad?`<b class="el">${esc(navKis(e.j.ad,22))}</b>`:''}<i class="${s.r}">${navKm(m*NM*1.3)}${ad&&s.r?' · '+esc(s.t):''}</i></span>`;
      let b=K.get(e.no);if(!b||!b.isConnected){b=document.createElement('button');b.className='nke';b.dataset.nav='is:'+e.no;b.innerHTML=b._h=h;k.append(b);K.set(e.no,b)}
      navKoy(b,h);b.setAttribute('aria-label',`${e.j.ad}, ${navKm(m*NM*1.3)}, ${s.t}`);b.style.cssText=`width:${E}px;transform:translate(${Math.round(x)}px,${Math.round(y)}px)`;
    }
  }
  for(const[n,b]of K)if(!son.has(n)){b.remove();K.delete(n)}
}
// Haritaya dokunma: en yakın iğnenin kartı açılır, boş yere dokununca kapanır
function navDokun(x,y){
  const r=$('#nk').getBoundingClientRect(),X=x-r.left,Y1=y-r.top;let en=null,eu=30;
  const bl=NV.sc&&(NV.bal||[]).find(b=>Math.abs(b.x-X)<b.w/2+8&&Math.abs(b.y-Y1)<24);if(bl)return navTik('rs:'+bl.n);
  for(const p of NV.ign||[]){const u=navHip(p.px-X,p.py-20*p.b-Y1);if(u<eu){eu=u;en=p.e}}
  if(!en&&NV.sc&&!NV.izle){let yk=18,n=-1;NV.sc.L.forEach((r,i)=>{if(i===NV.sc.i)return;let o=null;r.P.forEach((p,k)=>{if(r.C[k]<(r.s||0))return;const q=NV.ek(...p);if(o){const dx=q[0]-o[0],dy=q[1]-o[1],t=Math.max(0,Math.min(1,((X-o[0])*dx+(Y1-o[1])*dy)/(dx*dx+dy*dy||1))),u=navHip(o[0]+dx*t-X,o[1]+dy*t-Y1);if(u<yk){yk=u;n=i}}o=q})});if(n>=0)return navTik('rs:'+n)}
  if(en)navTik('is:'+en.no);else if(NV.sec||NV.ac){NV.tut=0;NV.sec=null;NV.ac=0;navAlt()}
}
// Parmakla gezme: haritayı kaydırınca takip durur, Ortala düğmesi çıkar
function navParmak(c){
  const p=new Map();let u=0,cev=0,don=false,bs=0,kon=false;const serbest=()=>{NV.gen=0;NV.gez=1;if(NV.izle||NV.hedef){NV.izle=false;NV.hedef=null;const oy=NV.koy;NV.koy=NV.h/2;const co=Math.cos(NV.kr),si=Math.sin(NV.kr),v=(NV.h/2-oy)/NV.z;NV.kx+=v*si;NV.ky+=v*co;navAlt()}};
  c.onpointerdown=e=>{NV.dokT=Date.now();p.set(e.pointerId,[e.clientX,e.clientY]);u=0;cev=0;don=false;try{c.setPointerCapture(e.pointerId)}catch{}
    // Basılı tutunca yer işareti: tek parmak, kıpırdamadan, altında iğne yokken
    clearTimeout(bs);kon=false;if(p.size===1&&!(e.button>0))bs=setTimeout(()=>{const q=[...p.values()][0];if(p.size!==1||NV.elle||u>=7||!c.isConnected||NV.mod==='vardi'||NV.no===taslak())return;const r=c.getBoundingClientRect(),X=q[0]-r.left,Y1=q[1]-r.top;if((NV.ign||[]).some(i=>navHip(i.px-X,i.py-20*i.b-Y1)<30))return;const X0=X-NV.w/2,Y0=Y1-NV.koy,co=Math.cos(NV.kr),si=Math.sin(NV.kr),no=isaretKoy((NV.kx+(X0*co+Y0*si)/NV.z)/20,(NV.ky+(Y0*co-X0*si)/NV.z)/20);kon=true;if(no){navTik('is:'+no);navDon2()}},550)};
  c.oncontextmenu=e=>e.preventDefault();
  c.onpointermove=e=>{const o=p.get(e.pointerId);if(!o||kon&&p.size===1)return;NV.dokT=Date.now();const dx=e.clientX-o[0],dy=e.clientY-o[1];if(!NV.elle&&p.size<2&&(u+=navHip(dx,dy))<7){p.set(e.pointerId,[e.clientX,e.clientY]);return}
    NV.elle=1;serbest();if(p.size>=2){
      // İki parmak: ortadaki nokta parmakların arasında kalır, harita onun çevresinde yakınlaşır ve döner. Çevirme 8 dereceden sonra başlar.
      const q=[...p.entries()].find(k=>k[0]!==e.pointerId)[1],k=c.getBoundingClientRect(),a=navHip(o[0]-q[0],o[1]-q[1]),b=navHip(e.clientX-q[0],e.clientY-q[1]),t=a>10&&b>10?aci(Math.atan2(e.clientY-q[1],e.clientX-q[0])-Math.atan2(o[1]-q[1],o[0]-q[0])):0,z=a>10?Math.max(.02,Math.min(3.5,NV.z*b/a)):NV.z;
      const X0=(o[0]+q[0])/2-k.left-NV.w/2,Y0=(o[1]+q[1])/2-k.top-NV.koy,X1=X0+dx/2,Y1=Y0+dy/2,c0=Math.cos(NV.kr),s0=Math.sin(NV.kr),wx=NV.kx+(X0*c0+Y0*s0)/NV.z,wy=NV.ky+(Y0*c0-X0*s0)/NV.z;
      cev+=t;if(don)NV.kr=aci(NV.kr+t);else if(Math.abs(cev)>.14)don=true;NV.z=z;const c1=Math.cos(NV.kr),s1=Math.sin(NV.kr);NV.kx=wx-(X1*c1+Y1*s1)/z;NV.ky=wy-(Y1*c1-X1*s1)/z;
      p.set(e.pointerId,[e.clientX,e.clientY]);return navDon2()}
    const co=Math.cos(NV.kr),si=Math.sin(NV.kr),X=dx/NV.z,Y=dy/NV.z;NV.kx-=X*co+Y*si;NV.ky-=-X*si+Y*co;p.set(e.pointerId,[e.clientX,e.clientY]);navDon2()};
  c.onpointerup=c.onpointercancel=e=>{clearTimeout(bs);const tek=e.type==='pointerup'&&p.size===1&&!NV.elle&&u<7&&!kon;p.delete(e.pointerId);if(!p.size)kon=false;if(don){don=false;if(Math.abs(NV.kr)<.1)NV.hedef={z:NV.z,r:0,x:NV.kx,y:NV.ky,oy:NV.koy};navDon2()}if(!p.size){NV.elle=0;if(NV.yc){NV.yc=0;kay.yaz('ts-nav-hafif',++NV.haf);navCiz0()}navDon2()}if(tek)navDokun(e.clientX,e.clientY)};
}
// Yandex'teki gibi: haritayı elle gezdirdikten sonra 10 saniye dokunulmayınca harita kendiliğinden araca döner.
// Araç dururken de döner (kullanıcı isteği, 2026-12-27); rotaya uzaktan bakarken yalnız ilerlerken, parmak ekrandayken hiç.
function navDonsun(n,t){const gecti=t-(n.dokT||0);return!n.izle&&!n.sec&&!n.elle&&(n.gen?(n.k?.v||0)>2.8&&gecti>2e4:gecti>1e4)}
// yavas: kendiliğinden dönüşte kamera yavaş başlar, süzülerek gelir
function navDevam(yavas){NV.gen=0;NV.hedef=null;NV.izle=true;NV.yav=yavas?Date.now():0;navAlt();navDon2()}
function navTik(k){
  NV.tut=0;NV.dokT=Date.now();
  if(k==='bitir')return cik('Navigasyon kapandı');
  navUyan();
  if(k.startsWith('is:')){NV.sec=k.slice(3);NV.secT=Date.now();NV.uy1=null}
  else if(k==='kapat')NV.sec=null;
  else if(k==='iskay'){isaretKaydet(NV.sec);navDon2()}
  else if(k==='isil'){const n=NV.sec;NV.sec=null;isaretSil(n);navDon2()}
  else if(k==='uyx')NV.uy1=null;
  else if(k==='ozet'){NV.ac=NV.ac?0:1;NV.acT=Date.now()}
  else if(k==='hedef')return NV.sec&&degis(NV.sec);
  else if(k==='basla')navBasla();
  else if(k==='ses'){const s={1:2,2:0,0:1}[+navTer().ses],b=$('[data-nav=ses]');navYaz({ses:s});b.dataset.s=s;b.setAttribute('aria-label',navSesAd[s]);s?navKonus(s===1?NSOZ.tumu:NSOZ.uyari,true,1):navSus()}
  // Çatal: uzaklaşır, rotanın kalanı ve öteki yollar süreleriyle görünür; ikinci basış ya da Ortala araca döner
  else if(k==='rota'){if(NV.gen)navDevam();else{NV.gen=1;NV.sec=null;NV.ac=0;if(!NV.sc&&!NV.ara)navSecAra();navAlt();navSigdir()}}
  else if(k==='cik')return navCik();
  else if(k.startsWith('rs:'))navSecim(+k.slice(3));
  // Pusula: harita ilk açılıştaki gibi düz durur, kuzey yukarıdadır. Yolda ikinci basış gidilen yönü yeniden yukarı alır.
  else if(k==='kuzey'){
    NV.kuz=NV.mod==='git'&&NV.kuz&&(NV.izle||Math.abs(NV.hedef?.r??NV.kr)<.02)?0:1;
    if(!NV.izle){if(NV.kuz)NV.hedef={...(NV.hedef||{z:NV.z,x:NV.kx,y:NV.ky,oy:NV.koy}),r:0};else{NV.hedef=null;NV.izle=true;NV.gen=0}}
    $('#npu')?.setAttribute('aria-pressed',!!NV.kuz)}
  else if(k==='orta')navDevam();
  else if(k==='tekrar'){NV.ag=0;navAgAl()}
  navUst();navAlt();navDon2();
}
addEventListener('resize',()=>{if(NV.mod&&$('#nc')){navCiz0();if(NV.mod==='bak')navSigdir();navDon2()}});
return{NV,gozle:navGozle,sure:navSure,sayfa:navSayfa,ac:navAc,kapat:navKapat,tik:navTik,ayarlar:()=>Object.entries(NAY).map(([k,t])=>[k,t,navTer()[k]?1:0]),ayar:k=>{navYaz({[k]:navTer()[k]?0:1});if(k==='ucret'&&NV.g)navMal(NV.g,navTer().ucret);if(NV.cx&&NV.mod)navSesTur();navGozle();return!!navTer()[k]}};
};
