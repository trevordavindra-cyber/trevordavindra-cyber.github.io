/* upgrade545 v2 — ILLUMINATI BRAIN v5. v2: when upgrade546 loaded first (window.__HL546_AHEAD__), this main-thread copy skips the eager brain load (the worker owns it) and loads lazily only as fallback. the 22.0M farm brain (best single worker of the 100-worker farm, graded on the Dec 7 held-out yardstick) as the primary trained brain, int8-packed in fr_c chunks, its own bpe_8k tokenizer (fr_tok5.txt). Mirrors 528's forward exactly (pos + RoPE + RMSNorm + GELU FFN, tied head). Overrides FRONTIER_ASK + askOmni only after it is READY; if it fails to load, 528's v4 brain keeps running untouched. */
(function () {
  if (window.__HL545__) return; window.__HL545__ = true;
  var WORKER_MODE = !!window.__HL546_AHEAD__; /* 546 loaded first: the background worker owns the brain, this copy stays a lazy fallback */
  var MAN5 = {"step":12000,"val_loss":4.1853,"cfg":{"vocab_size":8192,"d_model":448,"n_layers":6,"n_heads":8,"ctx":384},"t":[{"n":"tok.weight","shape":[8192,448],"off":0,"s":0.007618691038897657},{"n":"pos.weight","shape":[384,448],"off":3670016,"s":0.0010509885202242633},{"n":"blocks.0.n1.weight","shape":[448],"off":3842048,"s":0.0059407433186929055},{"n":"blocks.0.attn.qkv.weight","shape":[1344,448],"off":3842496,"s":0.0009600641572569299},{"n":"blocks.0.attn.proj.weight","shape":[448,448],"off":4444608,"s":0.0005985399282823397},{"n":"blocks.0.n2.weight","shape":[448],"off":4645312,"s":0.007120467546417957},{"n":"blocks.0.ffn.0.weight","shape":[1792,448],"off":4645760,"s":0.0009281060357732097},{"n":"blocks.0.ffn.0.bias","shape":[1792],"off":5448576,"s":0.0003720698218176684},{"n":"blocks.0.ffn.2.weight","shape":[448,1792],"off":5450368,"s":0.0009016452107842513},{"n":"blocks.0.ffn.2.bias","shape":[448],"off":6253184,"s":0.00041321662115299796},{"n":"blocks.1.n1.weight","shape":[448],"off":6253632,"s":0.006340072849604089},{"n":"blocks.1.attn.qkv.weight","shape":[1344,448],"off":6254080,"s":0.000972306399833499},{"n":"blocks.1.attn.proj.weight","shape":[448,448],"off":6856192,"s":0.0007453377791277067},{"n":"blocks.1.n2.weight","shape":[448],"off":7056896,"s":0.007673737570995421},{"n":"blocks.1.ffn.0.weight","shape":[1792,448],"off":7057344,"s":0.0010457301703025038},{"n":"blocks.1.ffn.0.bias","shape":[1792],"off":7860160,"s":0.00037813415442864725},{"n":"blocks.1.ffn.2.weight","shape":[448,1792],"off":7861952,"s":0.0008876597670119578},{"n":"blocks.1.ffn.2.bias","shape":[448],"off":8664768,"s":0.0003946965897646476},{"n":"blocks.2.n1.weight","shape":[448],"off":8665216,"s":0.006578326694608673},{"n":"blocks.2.attn.qkv.weight","shape":[1344,448],"off":8665664,"s":0.0008500664252934493},{"n":"blocks.2.attn.proj.weight","shape":[448,448],"off":9267776,"s":0.0007475514815548273},{"n":"blocks.2.n2.weight","shape":[448],"off":9468480,"s":0.007789529684021717},{"n":"blocks.2.ffn.0.weight","shape":[1792,448],"off":9468928,"s":0.0010802437235989909},{"n":"blocks.2.ffn.0.bias","shape":[1792],"off":10271744,"s":0.0003444691166633696},{"n":"blocks.2.ffn.2.weight","shape":[448,1792],"off":10273536,"s":0.0009370015596780251},{"n":"blocks.2.ffn.2.bias","shape":[448],"off":11076352,"s":0.0004235320673214169},{"n":"blocks.3.n1.weight","shape":[448],"off":11076800,"s":0.006939922261425829},{"n":"blocks.3.attn.qkv.weight","shape":[1344,448],"off":11077248,"s":0.0013059824705123901},{"n":"blocks.3.attn.proj.weight","shape":[448,448],"off":11679360,"s":0.0009529358289373203},{"n":"blocks.3.n2.weight","shape":[448],"off":11880064,"s":0.00817077366385873},{"n":"blocks.3.ffn.0.weight","shape":[1792,448],"off":11880512,"s":0.0012824243213248065},{"n":"blocks.3.ffn.0.bias","shape":[1792],"off":12683328,"s":0.00037314584405403437},{"n":"blocks.3.ffn.2.weight","shape":[448,1792],"off":12685120,"s":0.0012067592754138735},{"n":"blocks.3.ffn.2.bias","shape":[448],"off":13487936,"s":0.0002508961309598187},{"n":"blocks.4.n1.weight","shape":[448],"off":13488384,"s":0.007456258995326486},{"n":"blocks.4.attn.qkv.weight","shape":[1344,448],"off":13488832,"s":0.0014276522116398248},{"n":"blocks.4.attn.proj.weight","shape":[448,448],"off":14090944,"s":0.0011958117325474896},{"n":"blocks.4.n2.weight","shape":[448],"off":14291648,"s":0.007975197213841236},{"n":"blocks.4.ffn.0.weight","shape":[1792,448],"off":14292096,"s":0.001136438935760438},{"n":"blocks.4.ffn.0.bias","shape":[1792],"off":15094912,"s":0.00037842918568708767},{"n":"blocks.4.ffn.2.weight","shape":[448,1792],"off":15096704,"s":0.0014255778996024545},{"n":"blocks.4.ffn.2.bias","shape":[448],"off":15899520,"s":0.000388429624827828},{"n":"blocks.5.n1.weight","shape":[448],"off":15899968,"s":0.007312007776395542},{"n":"blocks.5.attn.qkv.weight","shape":[1344,448],"off":15900416,"s":0.0014351462050685732},{"n":"blocks.5.attn.proj.weight","shape":[448,448],"off":16502528,"s":0.0011526179595256415},{"n":"blocks.5.n2.weight","shape":[448],"off":16703232,"s":0.00772243315779318},{"n":"blocks.5.ffn.0.weight","shape":[1792,448],"off":16703680,"s":0.001069082636532821},{"n":"blocks.5.ffn.0.bias","shape":[1792],"off":17506496,"s":0.0005499204899382403},{"n":"blocks.5.ffn.2.weight","shape":[448,1792],"off":17508288,"s":0.0014366965124926229},{"n":"blocks.5.ffn.2.bias","shape":[448],"off":18311104,"s":0.0003839526765459166},{"n":"norm.weight","shape":[448],"off":18311552,"s":0.0155898567259781}],"chunks":["../hell268/fr_c0.txt","../hell268/fr_c1.txt","../hell268/fr_c2.txt","../hell268/fr_c3.txt","../hell268/fr_c4.txt","../hell268/fr_c5.txt","../hell268/fr_c6.txt","../hell268/fr_c7.txt","../hell268/fr_c8.txt","../hell268/fr_c9.txt","../hell268/fr_c10.txt","../hell268/fr_c11.txt","../hell268/fr_c12.txt","../hell268/fr_c13.txt","../hell268/fr_c14.txt","../hell268/fr_c15.txt","../hell268/fr_c16.txt","../hell268/fr_c17.txt","../hell268/fr_c18.txt"],"bytes":18312000};
  var MAN = MAN5;
  var VER = 'v5';
  var CV = MAN.cfg.vocab_size, CD = MAN.cfg.d_model, CL = MAN.cfg.n_layers, NH = MAN.cfg.n_heads, CTX = MAN.cfg.ctx;
  var DH = CD / NH, HD = DH / 2;
  var EPS = 1.1920929e-7, SCALE = 1 / Math.sqrt(DH);
  var T = {}, TOK = null, V2I = {}, RANKS = {}, READY = false;
  window.ILLU_FRONTIER = { ready: false, params: '22.0M int8', src: 'farm best single worker', tps: 0, tokens: 0 };

  /* rope tables, exactly like model.py: freqs = t * 10000^(-2i/head_dim) */
  var COS = new Float32Array(CTX * HD), SIN = new Float32Array(CTX * HD);
  (function () { for (var p = 0; p < CTX; p++) for (var i = 0; i < HD; i++) { var f = p * Math.pow(10000, -2 * i / DH); COS[p * HD + i] = Math.cos(f); SIN[p * HD + i] = Math.sin(f); } })();

  /* ---------- GPT-2 byte map, identical to the training tokenizer ---------- */
  var B2U = {}, U2B = {};
  (function () {
    var bs = [], cs = [], n = 0, b;
    for (b = 33; b < 127; b++) { bs.push(b); cs.push(b); }
    for (b = 161; b < 173; b++) { bs.push(b); cs.push(b); }
    for (b = 174; b < 256; b++) { bs.push(b); cs.push(b); }
    for (b = 0; b < 256; b++) if (b < 33 || (b > 126 && b < 161) || b === 173) { bs.push(b); cs.push(256 + n); n++; }
    for (var i = 0; i < 256; i++) { B2U[bs[i]] = String.fromCharCode(cs[i]); U2B[String.fromCharCode(cs[i])] = bs[i]; }
  })();

  /* ---------- tokenizer: same split + merge algorithm the reference used ---------- */
  var CONTR = ["'s", "'t", "'re", "'ve", "'m", "'ll", "'d"];
  function isLetter(c) { return /\p{L}/u.test(c); }
  function isDigit(c) { return /\p{N}/u.test(c); }
  function isSpace(c) { return /\s/u.test(c); }
  function splitWords(s) {
    var out = [], i = 0, L = s.length, m, k, j, pre, run;
    while (i < L) {
      m = null;
      for (k = 0; k < CONTR.length; k++) if (s.startsWith(CONTR[k], i)) { m = CONTR[k]; break; }
      if (m) { out.push(m); i += m.length; continue; }
      pre = '';
      if (s[i] === ' ' && i + 1 < L && !isSpace(s[i + 1])) { pre = ' '; i++; }
      j = i;
      if (i < L && isLetter(s[i])) { while (i < L && isLetter(s[i])) i++; out.push(pre + s.slice(j, i)); continue; }
      if (i < L && isDigit(s[i])) { while (i < L && isDigit(s[i])) i++; out.push(pre + s.slice(j, i)); continue; }
      if (i < L && !isSpace(s[i])) { while (i < L && !isSpace(s[i]) && !isLetter(s[i]) && !isDigit(s[i])) i++; out.push(pre + s.slice(j, i)); continue; }
      j = i;
      while (i < L && isSpace(s[i])) i++;
      run = s.slice(j, i);
      if (i >= L) out.push(run); else if (run.length > 1) out.push(run.slice(0, -1));
    }
    return out;
  }
  function bpeWord(w) {
    var t = [], i;
    for (i = 0; i < w.length; i++) t.push(w[i]);
    while (t.length > 1) {
      var best = -1, bi = -1, r;
      for (i = 0; i < t.length - 1; i++) { r = RANKS[t[i] + '\u0000' + t[i + 1]]; if (r !== undefined && (best < 0 || r < best)) { best = r; bi = i; } }
      if (bi < 0) break;
      t = t.slice(0, bi).concat([t[bi] + t[bi + 1]], t.slice(bi + 2));
    }
    return t;
  }
  var ENC = new TextEncoder(), DEC = new TextDecoder('utf-8');
  function encode(s) {
    var mapped = '', b = ENC.encode(s), i;
    for (i = 0; i < b.length; i++) mapped += B2U[b[i]];
    var words = splitWords(mapped), ids = [], k, q, parts;
    for (k = 0; k < words.length; k++) {
      parts = bpeWord(words[k]);
      for (q = 0; q < parts.length; q++) ids.push(V2I[parts[q]] !== undefined ? V2I[parts[q]] : 1);
    }
    return ids;
  }
  function decode(ids) {
    var s = '', i, bytes = [];
    for (i = 0; i < ids.length; i++) {
      var tk = TOK.vocab[ids[i]]; if (tk === undefined) continue;
      for (var j = 0; j < tk.length; j++) bytes.push(U2B[tk[j]] | 0);
    }
    return DEC.decode(new Uint8Array(bytes));
  }

  /* ---------- weight load: 6 base64 chunks -> int8 -> float32 ---------- */
  function b64ToBytes(s) { var bin = atob(s), n = bin.length, u = new Uint8Array(n), i; for (i = 0; i < n; i++) u[i] = bin.charCodeAt(i); return u; }
  var LOADP = null;
  function load() {
    if (LOADP) return LOADP;
    LOADP = Promise.all(MAN.chunks.map(function (u) { return fetch(u, { cache: 'force-cache' }).then(function (r) { if (!r.ok) throw new Error('chunk HTTP ' + r.status); return r.text(); }); }))
      .then(function (parts) {
        var bufs = parts.map(function (p) { return b64ToBytes(p); }), total = 0, bi; for (bi = 0; bi < bufs.length; bi++) total += bufs[bi].length; var u8 = new Uint8Array(total), uo = 0; for (bi = 0; bi < bufs.length; bi++) { u8.set(bufs[bi], uo); uo += bufs[bi].length; } var k, i, n, d, f, t;
        for (k = 0; k < MAN.t.length; k++) {
          t = MAN.t[k]; n = 1;
          for (d = 0; d < t.shape.length; d++) n *= t.shape[d];
          f = new Float32Array(n);
          for (i = 0; i < n; i++) f[i] = (u8[t.off + i] - 128) * t.s;
          T[t.n] = f;
        }
        return fetch('../hell268/fr_tok5.txt', { cache: 'force-cache' }).then(function (r) { return r.text(); }).then(function (b64) { return JSON.parse(atob(b64)); });
      })
      .then(function (tk) {
        TOK = tk;
        for (var i2 = 0; i2 < TOK.vocab.length; i2++) V2I[TOK.vocab[i2]] = i2;
        for (var r = 0; r < TOK.merges.length; r++) RANKS[TOK.merges[r][0] + '\u0000' + TOK.merges[r][1]] = r;
        READY = true; window.ILLU_FRONTIER.ready = true;
        arm(); install();
        setChip('ILLUMINATI BRAIN LIVE');
      })
      .catch(function (e) { window.ILLU_FRONTIER.error = String(e); LOADP = null; });
    return LOADP;
  }

  /* ---------- forward pass, mirrors model.py exactly ---------- */
  var kbuf, vbuf, qbuf, abuf, h1, h2, f1, fo, qkv, scores, probs;
  function rmsnormRow(x, xo, w, out) {
    var s = 0, i;
    for (i = 0; i < CD; i++) { var v = x[xo + i]; s += v * v; }
    var inv = 1 / Math.sqrt(s / CD + EPS);
    for (i = 0; i < CD; i++) out[i] = x[xo + i] * inv * w[i];
  }
  function forward(ids) {
    var Tn = ids.length, L, t, j, hh, u;
    if (!kbuf || kbuf.length < Tn * CD) { kbuf = new Float32Array(Tn * CD); vbuf = new Float32Array(Tn * CD); qbuf = new Float32Array(Tn * CD); abuf = new Float32Array(Tn * CD); }
    var x = new Float32Array(Tn * CD);
    var tokw = T['tok.weight'], posw = T['pos.weight'];
    for (t = 0; t < Tn; t++) { var id = ids[t] < 0 ? 1 : (ids[t] >= CV ? 1 : ids[t]); for (j = 0; j < CD; j++) x[t * CD + j] = tokw[id * CD + j] + posw[t * CD + j]; }
    h1 = h1 && h1.length >= CD ? h1 : new Float32Array(CD); h2 = h2 && h2.length >= CD ? h2 : new Float32Array(CD);
    f1 = f1 && f1.length >= 4 * CD ? f1 : new Float32Array(4 * CD); fo = fo && fo.length >= CD ? fo : new Float32Array(CD);
    qkv = qkv && qkv.length >= 3 * CD ? qkv : new Float32Array(3 * CD);
    scores = scores && scores.length >= Tn ? scores : new Float32Array(Tn); probs = probs && probs.length >= Tn ? probs : new Float32Array(Tn);
    for (L = 0; L < CL; L++) {
      var n1w = T['blocks.' + L + '.n1.weight'], Wqkv = T['blocks.' + L + '.attn.qkv.weight'], Wproj = T['blocks.' + L + '.attn.proj.weight'];
      var n2w = T['blocks.' + L + '.n2.weight'], W1 = T['blocks.' + L + '.ffn.0.weight'], b1 = T['blocks.' + L + '.ffn.0.bias'];
      var W2 = T['blocks.' + L + '.ffn.2.weight'], b2 = T['blocks.' + L + '.ffn.2.bias'];
      var c, s2, i1, i2, q1, q2;
      for (t = 0; t < Tn; t++) {
        rmsnormRow(x, t * CD, n1w, h1);
        for (j = 0; j < 3 * CD; j++) { var sum = 0, wo = j * CD; for (i1 = 0; i1 < CD; i1++) sum += Wqkv[wo + i1] * h1[i1]; qkv[j] = sum; }
        for (hh = 0; hh < NH; hh++) {
          var qb = hh * DH, ci = t * HD;
          for (i1 = 0; i1 < HD; i1++) {
            c = COS[ci + i1]; s2 = SIN[ci + i1];
            q1 = qkv[qb + i1]; q2 = qkv[qb + HD + i1];
            qbuf[t * CD + qb + i1] = q1 * c - q2 * s2;
            qbuf[t * CD + qb + HD + i1] = q2 * c + q1 * s2;
            q1 = qkv[CD + qb + i1]; q2 = qkv[CD + qb + HD + i1];
            kbuf[t * CD + qb + i1] = q1 * c - q2 * s2;
            kbuf[t * CD + qb + HD + i1] = q2 * c + q1 * s2;
            vbuf[t * CD + qb + i1] = qkv[2 * CD + qb + i1];
            vbuf[t * CD + qb + HD + i1] = qkv[2 * CD + qb + HD + i1];
          }
        }
      }
      for (t = 0; t < Tn; t++) {
        for (hh = 0; hh < NH; hh++) {
          var mx = -1e30, o1, qb2 = hh * DH;
          for (u = 0; u <= t; u++) {
            var sc = 0;
            for (i2 = 0; i2 < DH; i2++) sc += qbuf[t * CD + qb2 + i2] * kbuf[u * CD + qb2 + i2];
            sc *= SCALE; scores[u] = sc; if (sc > mx) mx = sc;
          }
          var ex = 0;
          for (u = 0; u <= t; u++) { var e2 = Math.exp(scores[u] - mx); probs[u] = e2; ex += e2; }
          var invp = 1 / ex;
          for (i2 = 0; i2 < DH; i2++) { var acc = 0; for (u = 0; u <= t; u++) acc += probs[u] * invp * vbuf[u * CD + qb2 + i2]; abuf[t * CD + qb2 + i2] = acc; }
        }
      }
      for (t = 0; t < Tn; t++) {
        var pj = t * CD, s3, sum2;
        for (j = 0; j < CD; j++) { s3 = 0; var wo4 = j * CD; for (i1 = 0; i1 < CD; i1++) s3 += Wproj[wo4 + i1] * abuf[pj + i1]; x[pj + j] += s3; }
        rmsnormRow(x, pj, n2w, h2);
        for (j = 0; j < 4 * CD; j++) { sum2 = 0; var wo2 = j * CD; for (i1 = 0; i1 < CD; i1++) sum2 += W1[wo2 + i1] * h2[i1]; f1[j] = sum2 + b1[j]; }
        for (j = 0; j < 4 * CD; j++) { var v2 = f1[j]; var a = Math.abs(v2) / 1.4142135623730951; var tt = 1 / (1 + 0.3275911 * a); var e = 1 - ((((1.061405429 * tt - 1.453152027) * tt + 1.421413741) * tt - 0.284496736) * tt + 0.254829592) * tt * Math.exp(-a * a); var er = v2 < 0 ? -e : e; f1[j] = 0.5 * v2 * (1 + er); }
        for (j = 0; j < CD; j++) { sum2 = b2[j]; var wo3 = j * (4 * CD); for (i1 = 0; i1 < 4 * CD; i1++) sum2 += W2[wo3 + i1] * f1[i1]; x[pj + j] += sum2; }
      }
    }
    var nw = T['norm.weight'], hl = new Float32Array(CD);
    rmsnormRow(x, (Tn - 1) * CD, nw, hl);
    var logits = new Float32Array(CV), vv, j3;
    for (vv = 0; vv < CV; vv++) { var s4 = 0, wo5 = vv * CD; for (j3 = 0; j3 < CD; j3++) s4 += tokw[wo5 + j3] * hl[j3]; logits[vv] = s4; }
    return logits;
  }
  if (!WORKER_MODE) load(); /* worker mode: no 18MB main-thread brain load at boot; lazy fallback only */

  /* ---------- generation ---------- */
  function sampleFrom(logits, temperature, top_k) {
    var i, n = logits.length;
    if (!temperature || temperature <= 0) { var bi = 0, bv = logits[0]; for (i = 1; i < n; i++) if (logits[i] > bv) { bv = logits[i]; bi = i; } return bi; }
    var idx = [];
    for (i = 0; i < n; i++) idx.push(i);
    idx.sort(function (a, b) { return logits[b] - logits[a]; });
    var k = Math.max(1, Math.min(top_k || 50, n)), cut = logits[idx[k - 1]];
    var acc = [], sm = 0;
    for (i = 0; i < k; i++) { var e = Math.exp((logits[idx[i]] - cut) / temperature); acc.push(e); sm += e; }
    var r = Math.random() * sm, c2 = 0;
    for (i = 0; i < k; i++) { c2 += acc[i]; if (r <= c2) return idx[i]; }
    return idx[k - 1];
  }
  function yieldTick() { return new Promise(function (r) { setTimeout(r, 0); }); }
  async function genIds(prompt, maxNew, temperature, top_k, greedy) {
    var ids = encode(prompt);
    if (!ids.length) ids = [2];
    var out = [];
    var t0 = Date.now();
    for (var s = 0; s < maxNew; s++) {
      var ctxIds = ids.concat(out);
      if (ctxIds.length > CTX) ctxIds = ctxIds.slice(-CTX);
      var logits = forward(ctxIds);
      var nid;
      if (greedy) { var bi = 0, bv = logits[0]; for (var i = 1; i < CV; i++) if (logits[i] > bv) { bv = logits[i]; bi = i; } nid = bi; }
      else nid = sampleFrom(logits, temperature, top_k);
      if (nid === 3) break;
      out.push(nid);
      await yieldTick();
    }
    var dt = (Date.now() - t0) / 1000;
    if (dt > 0 && out.length) { window.ILLU_FRONTIER.tps = Math.round(out.length / dt * 10) / 10; window.ILLU_FRONTIER.tokens += out.length; }
    return { ids: out, text: decode(out) };
  }
  window.FRONTIER_TEST = function (prompt, n, greedy, cb) {
    load().then(function () {
      if (!READY) { cb({ error: (window.ILLU_FRONTIER.error || 'not ready') }); return; }
      genIds(String(prompt), n || 16, 0.9, 50, greedy !== false).then(function (r) { cb({ out: r.ids, text: r.text, tps: window.ILLU_FRONTIER.tps }); });
    }).catch(function (e) { cb({ error: String((e && e.message) || e) }); });
  };
  async function askText(q, opts) {
    var r = await askRaw(String(q == null ? '' : q), opts);
    return 'ILLUMINATI BRAIN (' + VER + ' farm, our model, live in your browser): ' + r.text;
  }
  async function askRaw(q, opts) {
    opts = opts || {};
    return await genIds(q, opts.maxNew || 48, (opts.temperature === 0 ? 0 : (opts.temperature || 0.9)), opts.top_k || 50, !!opts.greedy);
  }
  function arm() {
    window.FRONTIER_ASK = function (q, opts) {
      if (!READY) return load().then(function () {
        if (!READY) return 'ILLUMINATI BRAIN (our model): brain failed to load in this browser: ' + (window.ILLU_FRONTIER.error || 'unknown');
        return askText(q, opts);
      });
      return Promise.resolve(askText(q, opts));
    };
  }
  /* the one brain, overriding every earlier hook including 524's status reply */
  function install() {
    var fn = function (q) { return window.FRONTIER_ASK(q); };
    try { Object.defineProperty(window, 'askOmni', { value: fn, writable: true, configurable: true }); }
    catch (e) { try { window.askOmni = fn; } catch (e2) {} }
  }
  function setChip(txt) {
    try {
      var els = document.querySelectorAll('div'), i;
      for (i = 0; i < els.length; i++) {
        if (els[i].childElementCount === 0 && els[i].textContent === 'FRONTIER ONLY') els[i].textContent = txt;
      }
      var d = document.getElementById('illu-fr-chip');
      if (!d) {
        d = document.createElement('div');
        d.id = 'illu-fr-chip'; d.textContent = txt;
        d.setAttribute('style', 'position:fixed;bottom:10px;left:10px;z-index:2147483647;background:#0a0a12;color:#39ff14;border:1px solid #39ff14;border-radius:6px;padding:3px 8px;font:700 10px monospace;letter-spacing:1px;opacity:.9;pointer-events:none');
        (document.body || document.documentElement).appendChild(d);
      } else d.textContent = txt;
    } catch (e) {}
  }
  function swapBanner() {
    try {
      var els = document.querySelectorAll('b,div,span');
      for (var i = 0; i < els.length; i++) {
        if (els[i].childElementCount === 0 && els[i].textContent.indexOf('THE ONLY BRAIN IS OURS') > -1) {
          els[i].textContent = 'FRONTIER LIVE - OUR TRAINED MODEL RUNS IN THIS BROWSER - NO OUTSIDE AI';
        }
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', function () { setChip('ILLUMINATI BRAIN LOADING'); swapBanner(); }); }
  else { setChip('ILLUMINATI BRAIN LOADING'); swapBanner(); }
})();
