/* BREAD BREAK! notifications. No page caching: deployments always load the newest HTML. */
self.addEventListener('install', (event)=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (event)=>event.waitUntil(self.clients.claim()));
self.addEventListener('push',(event)=>{
  let payload={};
  try{payload=event.data?.json()||{};}catch(_){payload={body:event.data?.text()||''};}
  const title=payload.title||'BREAD BREAK! 🥐';
  event.waitUntil(self.registration.showNotification(title,{
    body:payload.body||'띵동! 빵이 구워지기를 기다리고 있어요! 🥐',
    icon:'/bb-icon-192.png', badge:'/bb-icon-192.png',tag:payload.tag||'bb-wake-break',silent:false,
    data:{url:'/?wake=1'},renotify:true
  }));
});
self.addEventListener('notificationclick',(event)=>{
  event.notification.close();
  const url=new URL('/',self.location.origin);url.searchParams.set('wake','1');
  event.waitUntil((async()=>{
    const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const tab of tabs){if(new URL(tab.url).origin===self.location.origin){await tab.focus();tab.postMessage({type:'bb-wake-notification'});return;}}
    await self.clients.openWindow(url.href);
  })());
});
