/* ILLUMINATI UPGRADE 543 v1 :: SPEED PASS (Trevor, Dec 7 2026: "make the ai respond faster", "use the last one I gave you")
   1. The typewriter no longer crawls at 1 char per 12ms (83 chars/sec);
      it reveals 3 chars per tick (~250 chars/sec), so a full answer is on
      screen seconds after it lands instead of half a minute later.
   2. The fused one-brain answer no longer waits up to 45s for the slow
      horde lane: the fuse now runs at 15s (upgrade536 v28), so the
      combined answer patches ~3x sooner. The frontier brain (the one
      Trevor trained) still answers instantly as the fast fallback.
   No relays. */
(function(){
  var TAG='[HL543]';
  try{
    window.__HL543_CHUNK=3;
    if(window.fetch && !window.__HL543_FETCH_WRAPPED){
      window.__HL543_FETCH_WRAPPED=1;
      var _fetch=window.fetch.bind(window);
      window.fetch=function(u,o){
        try{
          if(typeof u==='string' && u.indexOf('hell24/app.js')>-1){
            return _fetch(u,o).then(function(r){
              return r.text().then(function(t){
                var n=0;
                t=t.replace(/text\.slice\(0,\+\+i\)/g,function(){
                  n++; return 'text.slice(0,i+=window.__HL543_CHUNK||3)';
                });
                console.log(TAG+' speed patches: '+n);
                var hd=new Headers();r.headers.forEach(function(v,k){if(k!=='content-length'&&k!=='content-encoding')hd.set(k,v);});return new Response(t,{status:r.status,statusText:r.statusText,headers:hd});
              });
            });
          }
        }catch(e){}
        return _fetch(u,o);
      };
    }
    console.log(TAG+' ready: fast typewriter + 15s fuse');
  }catch(e){console.log(TAG+' err '+e);}
})();
