/* ILLUMINATI UPGRADE 542 v1 :: SMART SCROLL
   Fixes the scroll fight (Trevor, Dec 7 2026): while an answer typed out,
   the terminal yanked you back to the bottom every 12ms, so reading
   anything mid-answer was impossible and touch scrolling felt broken.
   Now auto-scroll only sticks when you are actually at the bottom:
   scroll up and it hands you the view, scroll back down and it sticks
   again. Your own fresh send still drags the view down. Also stops the
   page bounce / scroll chaining on mobile. No relays. */
(function(){
  var TAG='[HL542]';
  try{
    window.__HL542_SEND_AT=0;
    window.__HL542_PIN=function(){
      var c=document.getElementById('chat');
      if(!c) return true;
      var gap=c.scrollHeight-c.scrollTop-c.clientHeight;
      if(gap<96) return true;
      return (Date.now()-window.__HL542_SEND_AT)<1600;
    };
    if(window.fetch && !window.__HL542_FETCH_WRAPPED){
      window.__HL542_FETCH_WRAPPED=1;
      var _fetch=window.fetch.bind(window);
      window.fetch=function(u,o){
        try{
          if(typeof u==='string' && u.indexOf('hell24/app.js')>-1){
            return _fetch(u,o).then(function(r){
              return r.text().then(function(t){
                var n=0;
                t=t.replace(/if\(S\.ascroll\)\s*chat\.scrollTop=chat\.scrollHeight;/g,function(){
                  n++; return 'if(S.ascroll&&window.__HL542_PIN&&window.__HL542_PIN())chat.scrollTop=chat.scrollHeight;';
                });
                console.log(TAG+' pin patches: '+n);
                var hd=new Headers();r.headers.forEach(function(v,k){if(k!=='content-length'&&k!=='content-encoding')hd.set(k,v);});return new Response(t,{status:r.status,statusText:r.statusText,headers:hd});
              });
            });
          }
        }catch(e){}
        return _fetch(u,o);
      };
    }
    function watch(){
      var c=document.getElementById('chat');
      if(!c){setTimeout(watch,400);return;}
      if(c.__HL542_OBS)return;
      c.__HL542_OBS=new MutationObserver(function(ms){
        for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;
          for(var j=0;j<a.length;j++){var nd=a[j];
            if(nd.nodeType===1&&nd.classList&&nd.classList.contains('you')){window.__HL542_SEND_AT=Date.now();}
          }}
      });
      c.__HL542_OBS.observe(c,{childList:true});
      console.log(TAG+' watching chat');
    }
    watch();
    var st=document.createElement('style');st.id='hl542-scroll-css';
    st.textContent='#chat{overscroll-behavior:contain;scroll-behavior:auto}#feedlist{overscroll-behavior:contain}html,body{overscroll-behavior:none}';
    (document.head||document.documentElement).appendChild(st);
    console.log(TAG+' ready');
  }catch(e){console.log(TAG+' err '+e);}
})();
