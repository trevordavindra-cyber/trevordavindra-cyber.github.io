/* __HL528__ v19.225 frontier v4 brain: the upgraded model, 13,877,376 params int8-packed (13.9MB in 14 chunks), real weights from runs/v4/best.pt (step 1200, val loss 4.9984, trained on 96.8M free tokens incl. GitHub code). Greedy+sample generation. No relays, no horde, no outside AI of any kind. If the v4 chunks fail to load, this falls back to the v3 brain (5.3M) so the chat never goes dark. */
(function () {
  if (window.__HL528__) return; window.__HL528__ = true;
  var MAN4 = {"step": 1200, "val_loss": 4.998363351821899, "cfg": {"vocab_size": 8192, "d_model": 384, "n_layers": 6, "n_heads": 8, "ctx": 256, "batch_size": 8}, "t": [{"n": "tok.weight", "shape": [8192, 384], "off": 0, "s": 0.0015970076632311964}, {"n": "pos.weight", "shape": [256, 384], "off": 3145728, "s": 0.0006841435207156684}, {"n": "blocks.0.n1.weight", "shape": [384], "off": 3244032, "s": 0.007761110001661646}, {"n": "blocks.0.attn.qkv.weight", "shape": [1152, 384], "off": 3244416, "s": 0.0007504230643820575}, {"n": "blocks.0.attn.proj.weight", "shape": [384, 384], "off": 3686784, "s": 0.0006938408913574819}, {"n": "blocks.0.n2.weight", "shape": [384], "off": 3834240, "s": 0.007976508516026295}, {"n": "blocks.0.ffn.0.weight", "shape": [1536, 384], "off": 3834624, "s": 0.0008529025151973634}, {"n": "blocks.0.ffn.0.bias", "shape": [1536], "off": 4424448, "s": 8.586643806358022e-05}, {"n": "blocks.0.ffn.2.weight", "shape": [384, 1536], "off": 4425984, "s": 0.0008072362054051377}, {"n": "blocks.0.ffn.2.bias", "shape": [384], "off": 5015808, "s": 5.547106852681618e-05}, {"n": "blocks.1.n1.weight", "shape": [384], "off": 5016192, "s": 0.00776299153725932}, {"n": "blocks.1.attn.qkv.weight", "shape": [1152, 384], "off": 5016576, "s": 0.0007644661768214909}, {"n": "blocks.1.attn.proj.weight", "shape": [384, 384], "off": 5458944, "s": 0.0006975595523991923}, {"n": "blocks.1.n2.weight", "shape": [384], "off": 5606400, "s": 0.00796262391908901}, {"n": "blocks.1.ffn.0.weight", "shape": [1536, 384], "off": 5606784, "s": 0.0008118564453650647}, {"n": "blocks.1.ffn.0.bias", "shape": [1536], "off": 6196608, "s": 0.0001313971927550834}, {"n": "blocks.1.ffn.2.weight", "shape": [384, 1536], "off": 6198144, "s": 0.0008171861917953792}, {"n": "blocks.1.ffn.2.bias", "shape": [384], "off": 6787968, "s": 8.608986748250451e-05}, {"n": "blocks.2.n1.weight", "shape": [384], "off": 6788352, "s": 0.007829292552677666}, {"n": "blocks.2.attn.qkv.weight", "shape": [1152, 384], "off": 6788736, "s": 0.0008084869642895977}, {"n": "blocks.2.attn.proj.weight", "shape": [384, 384], "off": 7231104, "s": 0.0007400127259765085}, {"n": "blocks.2.n2.weight", "shape": [384], "off": 7378560, "s": 0.007884032144321231}, {"n": "blocks.2.ffn.0.weight", "shape": [1536, 384], "off": 7378944, "s": 0.0008220579915159331}, {"n": "blocks.2.ffn.0.bias", "shape": [1536], "off": 7968768, "s": 0.00017218676021718603}, {"n": "blocks.2.ffn.2.weight", "shape": [384, 1536], "off": 7970304, "s": 0.0007971586204889253}, {"n": "blocks.2.ffn.2.bias", "shape": [384], "off": 8560128, "s": 0.00010770221981476611}, {"n": "blocks.3.n1.weight", "shape": [384], "off": 8560512, "s": 0.007895892999303622}, {"n": "blocks.3.attn.qkv.weight", "shape": [1152, 384], "off": 8560896, "s": 0.0008344098808258537}, {"n": "blocks.3.attn.proj.weight", "shape": [384, 384], "off": 9003264, "s": 0.000731250901860515}, {"n": "blocks.3.n2.weight", "shape": [384], "off": 9150720, "s": 0.007915930485162209}, {"n": "blocks.3.ffn.0.weight", "shape": [1536, 384], "off": 9151104, "s": 0.0007927065172533351}, {"n": "blocks.3.ffn.0.bias", "shape": [1536], "off": 9740928, "s": 0.00020851259391138874}, {"n": "blocks.3.ffn.2.weight", "shape": [384, 1536], "off": 9742464, "s": 0.0007743255242588013}, {"n": "blocks.3.ffn.2.bias", "shape": [384], "off": 10332288, "s": 9.196366029461537e-05}, {"n": "blocks.4.n1.weight", "shape": [384], "off": 10332672, "s": 0.007970320896839533}, {"n": "blocks.4.attn.qkv.weight", "shape": [1152, 384], "off": 10333056, "s": 0.0007934636605067516}, {"n": "blocks.4.attn.proj.weight", "shape": [384, 384], "off": 10775424, "s": 0.0008070766925811768}, {"n": "blocks.4.n2.weight", "shape": [384], "off": 10922880, "s": 0.007875113036688856}, {"n": "blocks.4.ffn.0.weight", "shape": [1536, 384], "off": 10923264, "s": 0.0008085951443732255}, {"n": "blocks.4.ffn.0.bias", "shape": [1536], "off": 11513088, "s": 0.00023738542703662333}, {"n": "blocks.4.ffn.2.weight", "shape": [384, 1536], "off": 11514624, "s": 0.0008285995426140432}, {"n": "blocks.4.ffn.2.bias", "shape": [384], "off": 12104448, "s": 0.0001012178680558843}, {"n": "blocks.5.n1.weight", "shape": [384], "off": 12104832, "s": 0.007940157191959892}, {"n": "blocks.5.attn.qkv.weight", "shape": [1152, 384], "off": 12105216, "s": 0.0007837471647525397}, {"n": "blocks.5.attn.proj.weight", "shape": [384, 384], "off": 12547584, "s": 0.0007514348766935154}, {"n": "blocks.5.n2.weight", "shape": [384], "off": 12695040, "s": 0.007864065057649387}, {"n": "blocks.5.ffn.0.weight", "shape": [1536, 384], "off": 12695424, "s": 0.0008490523250084224}, {"n": "blocks.5.ffn.0.bias", "shape": [1536], "off": 13285248, "s": 0.0002359668834237602}, {"n": "blocks.5.ffn.2.weight", "shape": [384, 1536], "off": 13286784, "s": 0.00081045086693576}, {"n": "blocks.5.ffn.2.bias", "shape": [384], "off": 13876608, "s": 7.057561003786372e-05}, {"n": "norm.weight", "shape": [384], "off": 13876992, "s": 0.008678979761018528}], "chunks": ["../hell268/fr_b0.txt", "../hell268/fr_b1.txt", "../hell268/fr_b2.txt", "../hell268/fr_b3.txt", "../hell268/fr_b4.txt", "../hell268/fr_b5.txt", "../hell268/fr_b6.txt", "../hell268/fr_b7.txt", "../hell268/fr_b8.txt", "../hell268/fr_b9.txt", "../hell268/fr_b10.txt", "../hell268/fr_b11.txt", "../hell268/fr_b12.txt", "../hell268/fr_b13.txt"], "bytes": 13877376};
  var MAN3 = {"step":2900,"val_loss":3.8053,"cfg":{"vocab_size":8192,"d_model":256,"n_layers":4,"n_heads":8,"ctx":256,"batch_size":8},"t":[{"n":"tok.weight","shape":[8192,256],"off":0,"s":0.0023598663919553982},{"n":"pos.weight","shape":[256,256],"off":2097152,"s":0.0006563948012712434},{"n":"blocks.0.n1.weight","shape":[256],"off":2162688,"s":0.007583306999657098},{"n":"blocks.0.attn.qkv.weight","shape":[768,256],"off":2162944,"s":0.0008021255764435595},{"n":"blocks.0.attn.proj.weight","shape":[256,256],"off":2359552,"s":0.0006703608852671826},{"n":"blocks.0.n2.weight","shape":[256],"off":2425088,"s":0.007816225524962419},{"n":"blocks.0.ffn.0.weight","shape":[1024,256],"off":2425344,"s":0.0008283054500114261},{"n":"blocks.0.ffn.0.bias","shape":[1024],"off":2687488,"s":0.0001418416747662026},{"n":"blocks.0.ffn.2.weight","shape":[256,1024],"off":2688512,"s":0.000781871965081673},{"n":"blocks.0.ffn.2.bias","shape":[256],"off":2950656,"s":8.954635755283626e-05},{"n":"blocks.1.n1.weight","shape":[256],"off":2950912,"s":0.007737428184569351},{"n":"blocks.1.attn.qkv.weight","shape":[768,256],"off":2951168,"s":0.0008269613535385432},{"n":"blocks.1.attn.proj.weight","shape":[256,256],"off":3147776,"s":0.0007085586626698651},{"n":"blocks.1.n2.weight","shape":[256],"off":3213312,"s":0.007940863999794788},{"n":"blocks.1.ffn.0.weight","shape":[1024,256],"off":3213568,"s":0.0008306701586941095},{"n":"blocks.1.ffn.0.bias","shape":[1024],"off":3475712,"s":0.0001783974204711088},{"n":"blocks.1.ffn.2.weight","shape":[256,1024],"off":3476736,"s":0.0007950300424117741},{"n":"blocks.1.ffn.2.bias","shape":[256],"off":3738880,"s":0.00014029454997205358},{"n":"blocks.2.n1.weight","shape":[256],"off":3739136,"s":0.007926325159748709},{"n":"blocks.2.attn.qkv.weight","shape":[768,256],"off":3739392,"s":0.000796812021826196},{"n":"blocks.2.attn.proj.weight","shape":[256,256],"off":3936000,"s":0.0007476192994380561},{"n":"blocks.2.n2.weight","shape":[256],"off":4001536,"s":0.007875121484591267},{"n":"blocks.2.ffn.0.weight","shape":[1024,256],"off":4001792,"s":0.0008742195649409858},{"n":"blocks.2.ffn.0.bias","shape":[1024],"off":4263936,"s":0.00020946840953639173},{"n":"blocks.2.ffn.2.weight","shape":[256,1024],"off":4264960,"s":0.0007640860798790699},{"n":"blocks.2.ffn.2.bias","shape":[256],"off":4527104,"s":0.0001302310155601952},{"n":"blocks.3.n1.weight","shape":[256],"off":4527360,"s":0.00795511654981478},{"n":"blocks.3.attn.qkv.weight","shape":[768,256],"off":4527616,"s":0.0009669318912536141},{"n":"blocks.3.attn.proj.weight","shape":[256,256],"off":4724224,"s":0.0006871819496154785},{"n":"blocks.3.n2.weight","shape":[256],"off":4789760,"s":0.007821407843762495},{"n":"blocks.3.ffn.0.weight","shape":[1024,256],"off":4790016,"s":0.0008220764713024529},{"n":"blocks.3.ffn.0.bias","shape":[1024],"off":5052160,"s":0.0003052589109563452},{"n":"blocks.3.ffn.2.weight","shape":[256,1024],"off":5053184,"s":0.0007777737350914422},{"n":"blocks.3.ffn.2.bias","shape":[256],"off":5315328,"s":0.00013956827969532312},{"n":"norm.weight","shape":[256],"off":5315584,"s":0.009653951239398145}],"chunks":["../hell268/fr_a0.txt","../hell268/fr_a1.txt","../hell268/fr_a2.txt","../hell268/fr_a3.txt","../hell268/fr_a4.txt","../hell268/fr_a5.txt"],"bytes":5315840};
  var MAN = MAN4;
  var VER = 'v4';
  var CV = MAN.cfg.vocab_size, CD = MAN.cfg.d_model, CL = MAN.cfg.n_layers, NH = MAN.cfg.n_heads, CTX = MAN.cfg.ctx;
  var DH = CD / NH, HD = DH / 2;
  var EPS = 1.1920929e-7, SCALE = 1 / Math.sqrt(DH);
  var T = {}, TOK = null, V2I = {}, RANKS = {}, READY = false;
  window.ILLU_FRONTIER = { ready: false, params: '13.9M int8', src: 'runs/v4/best.pt', tps: 0, tokens: 0 };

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
    LOADP = Promise.all(MAN.chunks.map(function (u) { return fetch(u, { cache: 'force-cache' }).then(function (r) { return r.text(); }); }))
      .then(function (parts) {
        var bufs = parts.map(function (p) { return b64ToBytes(p); }), total = 0, bi; for (bi = 0; bi < bufs.length; bi++) total += bufs[bi].length; var u8 = new Uint8Array(total), uo = 0; for (bi = 0; bi < bufs.length; bi++) { u8.set(bufs[bi], uo); uo += bufs[bi].length; } var k, i, n, d, f, t;
        for (k = 0; k < MAN.t.length; k++) {
          t = MAN.t[k]; n = 1;
          for (d = 0; d < t.shape.length; d++) n *= t.shape[d];
          f = new Float32Array(n);
          for (i = 0; i < n; i++) f[i] = (u8[t.off + i] - 128) * t.s;
          T[t.n] = f;
        }
        return fetch('../hell268/frontier_tok.json', { cache: 'force-cache' }).then(function (r) { return r.text(); }).then(function (b64) { return JSON.parse(atob(b64)); });
      })
      .then(function (tk) {
        TOK = tk;
        for (var i2 = 0; i2 < TOK.vocab.length; i2++) V2I[TOK.vocab[i2]] = i2;
        for (var r = 0; r < TOK.merges.length; r++) RANKS[TOK.merges[r][0] + '\u0000' + TOK.merges[r][1]] = r;
        READY = true; window.ILLU_FRONTIER.ready = true;
        setChip('FRONTIER LIVE');
      })
      .catch(function (e) { if (MAN === MAN4) { MAN = MAN3; VER = 'v3'; LOADP = null; load(); } else { window.ILLU_FRONTIER.error = String(e); } });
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
  load();

  /* ---------- generation ---------- */
  function sampleFrom(logits, temperature, top_k) {
    var i, n = logits.length;
    if (!temperature || temperature <= 0) { var bi = 0, bv = logits[0]; for (i = 1; i < n; i++) if (logits[i] > bv) { bv = logits[i]; bi = i; } return bi; }
    var idx = [];
    for (i = 0; i < n; i++) idx.push(i);
    idx.sort(function (a, b) { return logits[b] - logits[a]; });
    var k = Math.min(top_k || 50, n), cut = logits[idx[k - 1]];
    var acc = [], sm = 0;
    for (i = 0; i < k; i++) { var e = Math.exp((logits[idx[i]] - cut) / temperature); acc.push(e); sm += e; }
    var r = Math.random() * sm, c2 = 0;
    for (i = 0; i < k; i++) { c2 += acc[i]; if (r <= c2) return idx[i]; }
    return idx[k - 1];
  }
  function genIds(prompt, maxNew, temperature, top_k, greedy) {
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
    }
    var dt = (Date.now() - t0) / 1000;
    if (dt > 0 && out.length) { window.ILLU_FRONTIER.tps = Math.round(out.length / dt * 10) / 10; window.ILLU_FRONTIER.tokens += out.length; }
    return { ids: out, text: decode(out) };
  }
  window.FRONTIER_TEST = function (prompt, n, greedy, cb) {
    load().then(function () {
      if (!READY) { cb({ error: (window.ILLU_FRONTIER.error || 'not ready') }); return; }
      var r = genIds(String(prompt), n || 16, 0.9, 50, greedy !== false);
      cb({ out: r.ids, text: r.text, tps: window.ILLU_FRONTIER.tps });
    });
  };
  function askText(q, opts) {
    var r = askRaw(String(q == null ? '' : q), opts);
    return 'FRONTIER (' + VER + ', our model, live in your browser): ' + r.text;
  }
  function askRaw(q, opts) {
    opts = opts || {};
    return genIds(q, opts.maxNew || 48, opts.temperature || 0.9, opts.top_k || 50, !!opts.greedy);
  }
  window.FRONTIER_ASK = function (q, opts) {
    if (!READY) return load().then(function () {
      if (!READY) return 'FRONTIER (our model): brain failed to load in this browser: ' + (window.ILLU_FRONTIER.error || 'unknown');
      return askText(q, opts);
    });
    return Promise.resolve(askText(q, opts));
  };
  /* the one brain, overriding every earlier hook including 524's status reply */
  function install() {
    var fn = function (q) { return window.FRONTIER_ASK(q); };
    try { Object.defineProperty(window, 'askOmni', { value: fn, writable: true, configurable: true }); }
    catch (e) { try { window.askOmni = fn; } catch (e2) {} }
  }
  install();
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
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', function () { setChip('FRONTIER LOADING'); swapBanner(); }); }
  else { setChip('FRONTIER LOADING'); swapBanner(); }
})();
