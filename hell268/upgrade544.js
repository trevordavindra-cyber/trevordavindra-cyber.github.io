/* ILLUMINATI UPGRADE 544 v1 :: THE ILLUMINATI BRAIN (Trevor, Dec 7 2026: it is one
   brain now, never "2000 brains"). Sweeps the rendered chat so every visible
   mention says THE ILLUMINATI BRAIN: the combine hold line and the status chip
   (ONE BRAIN LIVE -> ILLUMINATI BRAIN LIVE, also covered server-side by 536 v29;
   this catches stale cached copies). No relays. */
(function(){
  var TAG='[HL544]';
  var OLD_HOLD='the order thinks as one';
  var NEW_HOLD='the illuminati brain is thinking as one';
  function sweep(){
    try{
      var rows=document.querySelectorAll('#chatlog .line, div.line');
      for(var i=0;i<rows.length;i++){
        var b=rows[i].querySelector('.lbody')||rows[i];
        var t=b.textContent||'';
        if(t.indexOf(OLD_HOLD)>-1){
          b.textContent=t.split(OLD_HOLD).join(NEW_HOLD);
        }
      }
      var chip=document.getElementById('illu-fr-chip');
      if(chip && chip.textContent==='ONE BRAIN LIVE') chip.textContent='ILLUMINATI BRAIN LIVE';
    }catch(e){}
  }
  try{
    sweep();
    var lastSweep=0, pend=false;
    function maybeSweep(){
      if(pend) return;
      pend=true;
      setTimeout(function(){ pend=false; var now=Date.now(); if(now-lastSweep>=500){ lastSweep=now; sweep(); } }, Math.max(0,500-(Date.now()-lastSweep)));
    }
    new MutationObserver(maybeSweep).observe(document.body,{childList:true,subtree:true});
    console.log(TAG+' ready: the illuminati brain wording live');
  }catch(e){ console.log(TAG+' err '+e); }
})();
