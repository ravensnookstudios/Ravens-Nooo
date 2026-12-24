const CACHE_NAME = "ravens-nook-pwa-v15";
const APP_SHELL = ["./","./index.html","./calendar.html","./books.html","./reading-nook.html","./familiars.html","./writing.html","./characters.html","./mind.html","./household.html","./witch.html","./college.html","./settings.html","./styles.css","./calendar.css","./books.css","./reading-nook.css","./familiars.css","./writing.css","./characters.css","./mind.css","./household.css","./witch.css","./college.css","./settings.css","./app.js","./calendar.js","./books.js","./reading-nook.js","./familiars.js","./writing.js","./characters.js","./mind.js","./household.js","./witch.js","./college.js","./settings.js","./theme-loader.js","./theme-icons.js","./theme-icons.css","./layout-manager.js","./layout-manager.css","./nook-hub.js","./home-personal.js","./nook-hub.css","./cloud.js","./manifest.webmanifest","./offline.html","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(APP_SHELL)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 if(r.mode==="navigate"){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE_NAME).then(c=>c.put(r,cp));return res;}).catch(async()=>await caches.match(r)||await caches.match("./offline.html")));return;}
 e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE_NAME).then(c=>c.put(r,cp));}return res;})));
});
