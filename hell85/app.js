/* hell85 loader: runs the ILLUMINATI core engine (v16 lineage) with coding intro + entry hum removed */
const SRC = '../hell24/app.js';
let code = '';
try {
  const r = await fetch(SRC, { cache: 'reload' });
  if (r.ok) code = await r.text();
} catch (e) {}
if (!code) { location.replace('../hell24/'); }
else {
  const bootRe = /const BOOT=\[[\s\S]*?\];/;
  if (bootRe.test(code)) code = code.replace(bootRe, 'const BOOT=[];');
  const humRe = /try\{\s*const AC=window\.AudioContext[\s\S]*?\}catch\(e\)\{\}/;
  if (humRe.test(code)) code = code.replace(humRe, '/* entry hum removed */');

  /* hell voice intro removed (owner request): no spoken lines, no typed hell text, no TTS */
  const voiceRe = /const LINES=\['YOU WILL ENTER HELL\.'[\s\S]*?\}catch\(e\)\{ speakFallback\(\); \}/;
  if (voiceRe.test(code)) code = code.replace(voiceRe, 'setTimeout(end,300);');

  if (code.split('},9000);').length === 2) code = code.replace('},9000);', '},25000);');

  const sub=(from,to)=>{ if(code.includes(from)) code=code.split(from).join(to); };

  /* omni: fast cloud brain first, forge pool backup */
  /* omni: ONE BRAIN - the trained brain answers everything (Trevor: no relays, no outside models) */
  const omniRe=/async function askOmni\(user\)\{[\s\S]*?\n\}/;
  const omniNew=`async function askOmni(user){
  if(typeof window.ILLUMINATI_ONE_ASK==='function') return window.ILLUMINATI_ONE_ASK(user);
  throw new Error('the trained brain is still waking up, ask again in a moment');
}`;
  if(omniRe.test(code)) code=code.replace(omniRe,omniNew);

  /* empty-reply hardening: no brain may hand back blank text */
  sub("if(out) return out;\n    throw new Error('empty relay');","if(out&&out.trim()) return out;\n    throw new Error('empty relay');");
  sub("if(!t) throw e;","if(!t||!t.trim()) throw e;");
  sub("if(out) return out;\n  throw new Error('empty stream');","if(out&&out.trim()) return out;\n  throw new Error('empty stream');");
  sub("if(g.length){ let t=(g[0].text||'').trim(); const i=t.indexOf('\\nUser:'); if(i>-1) t=t.slice(0,i).trim(); return t; }",
      "if(g.length){ let t=(g[0].text||'').trim(); const i=t.indexOf('\\nUser:'); if(i>-1) t=t.slice(0,i).trim(); if(t) return t; }");

  /* rows must land in the chat: line() builds every row but must also hang it on the page */
  const lineRe=/function line\(cls,text\)\{[\s\S]*?\n\}/;
  const lm=code.match(lineRe);
  if(lm && !lm[0].includes('chat.appendChild')) code=code.replace(lineRe, m=>m.replace('return d;','chat.appendChild(d);\n  return d;'));

  /* sendQuery: an empty answer reroutes through the unfiltered forge instead of printing blank */
  sub("lastLat=Date.now()-t0;",
`answer=String(answer==null?'':answer).trim();
    if(!answer){ wait.textContent='the fast brain came back empty — rerouting through the unfiltered forge…'; feed('EMPTY REPLY — REROUTING TO HORDE','warn'); answer=await askUnfiltered(user); answer=String(answer==null?'':answer).trim(); }
    lastLat=Date.now()-t0;`);

  /* operator-cut hardening: the CUT button waits a beat so a stray tap can't hit it,
     and a cut ends the exchange cleanly instead of printing a failure cascade */
  sub("stopB.style.display='';","setTimeout(function(){ if(busy) stopB.style.display=''; },900);");
  sub("wait.remove(); out.classList.remove('typing'); setBody(out,'');",
      "wait.remove(); out.classList.remove('typing'); const CUTERR=String(e).indexOf('cut by operator')>-1; setBody(out, CUTERR ? '— transmission cut by operator —' : '');");
  sub("line('omen r','circuit dropped: '+String(e).slice(0,140));",
      "if(!CUTERR) line('omen r','circuit dropped: '+String(e).slice(0,140));");
  sub("line('omen','the forge is busy a lot — try again, or switch brains in the BRAIN module');",
      "if(!CUTERR) line('omen','the forge is busy a lot — try again, or switch brains in the BRAIN module');");
  sub("feed('REQUEST FAILED :: '+String(e).slice(0,60),'warn'); notice('warn','WARNING','request could not be processed');",
      "if(!CUTERR){ feed('REQUEST FAILED :: '+String(e).slice(0,60),'warn'); notice('warn','WARNING','request could not be processed'); }");

  /* deeper recall: the order keeps 60 turns of the conversation in mind, not 20 */
  sub("if(hist.length>20) hist=hist.slice(-20);","if(hist.length>60) hist=hist.slice(-60);");

  /* ONE BRAIN: every lane answers with the trained brain only - no relays, no outside models */
  code += '\n/* ONE BRAIN (Trevor): every lane answers with the trained brain only */\n' +
    'const __ONE=function(q){ if(typeof window.ILLUMINATI_ONE_ASK==="function") return window.ILLUMINATI_ONE_ASK(q); return Promise.reject(new Error("the trained brain is still waking up, ask again in a moment")); };\n' +
    'try{ askOmni=__ONE; }catch(e){}\n' +
    'try{ askCloudStream=function(u,cb){ return __ONE(u); }; }catch(e){}\n' +
    'try{ askCloud=function(u){ return __ONE(u); }; }catch(e){}\n' +
    'try{ askUnfiltered=function(u,m,p){ return __ONE(u); }; }catch(e){}\n';

  try {
    const blob = new Blob([code], { type: 'text/javascript' });
    await import(URL.createObjectURL(blob));
  } catch (e) {
    try { await import(SRC); } catch (e2) { location.replace('../hell24/'); }
  }
}
