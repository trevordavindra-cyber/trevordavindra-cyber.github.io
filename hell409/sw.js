const CACHE='hell409-dw-v444';
const ASSETS=['./','./index.html','../hell409/upgrade511.js','../hell409/upgrade512.js'];
self.addEventListener('install',function(e){
 e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
 e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET')return;
 var u=e.request.url;
 if(/pollinations\.ai|translate\.google\.com|api\.duckduckgo\.com|wikipedia\.org|r\.jina\.ai|api\.allorigins\.win|api\.mymemory\.translated\.net|aihorde\.net|www\.bing\.com/.test(u))return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(hit){return hit||fetch(e.request)}));
});