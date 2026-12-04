const CACHE='hell418-dw-v1';
const ASSETS=['./','./index.html','../hell334/index.html','../hell300/index.html','../hell281/index.html','../hell151/index.html','../hell24/app.js'];
for(let n=244;n<=333;n++)ASSETS.push('../hell268/upgrade'+n+'.js');
for(const n of [510,511,512,513,514,515,516,517,518,519,520,521])ASSETS.push('../hell268/upgrade'+n+'.js');
self.addEventListener('install',function(e){
 e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
 e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}));
});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET')return;
 var u=e.request.url;
 if(/pollinations\.ai|translate\.google\.com|api\.duckduckgo\.com|wikipedia\.org|r\.jina\.ai|api\.allorigins\.win|aihorde\.net|www\.bing\.com/.test(u))return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(hit){return hit||fetch(e.request)}));
});
