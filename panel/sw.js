/* recibe el aviso de pedido nuevo aunque el panel esté cerrado */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}e.waitUntil(self.registration.showNotification(d.t||'Pedido nuevo',{body:d.c||'',icon:'icono-192.png',lang:'es'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L.find(c=>c.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow('./')}))});
