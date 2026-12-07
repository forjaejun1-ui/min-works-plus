importScripts('/min-works/push-sw.js?v=save103');
/* MIN WORKS+ 오프라인 저장(서비스워커)
   - 화면 코드는 본판(/min-works/)에 있으므로 여기 적힌 ?v= 값은 본판 index.html·reader.html과 같아야 합니다.
     (본판 저장소의 tools/check-versions.mjs 가 두 저장소를 함께 검사합니다)
   - ?v= 가 붙은 파일·아이콘은 저장본을 먼저 쓰고, 화면 주소는 4초 안에 인터넷 답이 없으면 저장본으로 엽니다.
   - 설치 때 일부 파일 받기가 실패해도 설치 자체는 성공합니다. */
const CACHE='min-works-plus-standalone-v118';
const ASSETS=['/min-works-plus/','/min-works/fonts.css?v=polish118','/min-works/assets/fonts/Pretendard-KR-subset.woff2','/min-works/ui-polish.css?v=polish118','/min-works/employee-account.js?v=login105','/min-works/employee-account.css?v=polish118','/min-works/push-notifications.js?v=save103','/min-works/push-notifications.css?v=polish118','/min-works/reader.css?v=polish118','/min-works/plus-auth.css?v=polish118','/min-works/plus-opening.js?v=polish118','/min-works/plus-auth.js?v=mobile115','/min-works/reader.js?v=plus117','/min-works/device-session.js?v=63','/min-works/plus-icon-design-192.png','/min-works/plus-icon-design-512.png'];
const NAV_TIMEOUT=4000;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await Promise.allSettled(ASSETS.map(asset=>cache.add(new Request(asset,{cache:'reload'}))));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('min-works-plus-standalone-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
const putIfOk=async(request,response)=>{if(response&&response.ok){const cache=await caches.open(CACHE);await cache.put(request,response.clone())}return response};
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin)return;
  const isPage=request.mode==='navigate';
  const versioned=url.searchParams.has('v')||/\.(png|svg|woff2)$/.test(url.pathname);
  if(!isPage&&versioned){
    event.respondWith((async()=>(await caches.match(request))||putIfOk(request,await fetch(request)))());
    return;
  }
  event.respondWith((async()=>{
    const network=fetch(request,isPage?{cache:'no-cache'}:undefined).then(response=>putIfOk(request,response));
    network.catch(()=>{});
    try{const first=isPage?await Promise.race([network,new Promise(resolve=>setTimeout(resolve,NAV_TIMEOUT,null))]):await network;if(first)return first}catch{}
    const cached=await caches.match(request,{ignoreSearch:isPage});if(cached)return cached;
    if(isPage){const page=await caches.match('/min-works-plus/');if(page)return page}
    return network;
  })());
});
