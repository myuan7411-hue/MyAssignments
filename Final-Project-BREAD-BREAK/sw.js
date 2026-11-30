/* BREAD BREAK! notifications. No page caching: deployments always load newest HTML. */
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>{
  let payload={};
  try{payload=event.data?.json()||{};}catch(_){payload={body:event.data?.text()||''};}
  const title=payload.title||'BREAD BREAK! 🥐';
  const url=typeof payload.data?.url==='string' ? payload.data.url : '/?wake=1';
  event.waitUntil(self.registration.showNotification(title,{
    body:payload.body||'띵동! 빵이 구워지기를 기다리고 있어요! 🥐',
    icon:'/bb-icon-192.png',badge:'/bb-icon-192.png',tag:payload.tag||'bb-wake-break',silent:false,
    data:{url},renotify:true
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const raw=event.notification.data?.url || '/?wake=1';
  const target=new URL(raw,self.location.origin);
  // Never allow a push payload to navigate to an untrusted external origin.
  if(target.origin!==self.location.origin)return;
  const isDemoInvite=target.searchParams.get('demo_invite')==='1';
  const isInvite=target.searchParams.get('invite')==='1';
  const isMessage=target.searchParams.get('message')==='1';
  event.waitUntil((async()=>{
    const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const tab of tabs){
      if(new URL(tab.url).origin===self.location.origin){
        await tab.focus();tab.postMessage({type:isDemoInvite?'bb-demo-invite-notification':isInvite?'bb-invite-notification':isMessage?'bb-chat-notification':'bb-wake-notification'});return;
      }
    }
    await self.clients.openWindow(target.href);
  })());
});
