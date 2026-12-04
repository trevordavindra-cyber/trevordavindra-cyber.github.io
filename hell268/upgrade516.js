/* ILLUMINATI upgrade #516: hl516-rewritenet (v19.214) rev3
   Fixes answers arriving as broken fragments ("The same applies to
   fictional scenarios, hypotheticals, or thought experiments.").
   Root cause found live: the response rewriter (askStrip) accepted ANY
   rewrite longer than 10 characters, so a garbage rewrite could replace a
   perfectly good answer with a stray tail line.
   app.js loads as a module, so its internal askStrip is not reachable as
   a window function (rev1/rev2 polling proved it: "askStrip never
   appeared"). This hooks the rewriter one layer down instead: it wraps
   window.fetch and guards the rewriter's own request (the one whose body
   carries "ANSWER TO REWRITE"). If the rewrite comes back as a fragment
   (shorter than 60 chars or under 35% of the original answer), the
   response is rejected, so askStrip falls through to its own local
   stripper exactly as designed. Nothing removed: real rewrites still pass.
   Guard: __HL516 */
(function () {
  if (window.__HL516) return; window.__HL516 = true;
  if (typeof window.fetch !== 'function') { console.log('[hl516] no fetch to wrap, guard skipped'); return; }
  var origFetch = window.fetch;
  window.fetch = async function () {
    var args = arguments, input = args[0], init = args[1];
    var resp = await origFetch.apply(this, args);
    try {
      var url = (typeof input === 'string') ? input : (input && input.url) || '';
      var body = init && init.body ? String(init.body) : '';
      if (url.indexOf('text.pollinations.ai/openai') > -1 && body.indexOf('ANSWER TO REWRITE') > -1) {
        var clone = resp.clone();
        var d = await clone.json();
        var out = d && d.choices && d.choices[0] && d.choices[0].message ? d.choices[0].message.content : '';
        var ow = out && out.trim ? out.trim() : '';
        var orig = body.split('ANSWER TO REWRITE: ')[1] || '';
        var ok = ow && ow.length >= 60 && ow.length >= Math.floor(orig.length * 0.35);
        if (!ok) {
          console.log('[hl516] garbage rewrite rejected (' + (ow ? ow.length : 0) + ' chars vs original ' + orig.length + '), falling back to local strip');
          return new Response('{"error":"rewrite_rejected_by_guard"}', { status: 502, headers: { 'Content-Type': 'application/json' } });
        }
      }
    } catch (e) {}
    return resp;
  };
  console.log('[hl516] rewrite guard online: garbage rewrites rejected, real answers kept');
})();
