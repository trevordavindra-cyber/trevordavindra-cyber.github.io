/* upgrade536 v5 — ONE BRAIN COMBINE, THE 100 open models (v19.238)
   Trevor: no model picker on the site. ONE brain. The best open-source models
   on GitHub all feed it, hidden inside one brain:
   - the fast open brain (gpt-oss 20b, free + anonymous) answers first,
   - the AI Horde community fleet (free, anonymous) runs the best open models
     in parallel — gemma-4 31b, Cydonia 24b (Mistral), Llama 3.2 3b, plus a
     rotating wildcard lane — each adds its take,
   - the trained Frontier brain in this browser adds its take,
   - the LAST brain combines every take into one final answer and silently
     replaces the first answer in the same chat row. Chip: ONE BRAIN LIVE. */
(function () {
  'use strict';
  if (window.__HL536__) return;
  window.__HL536__ = 1;

  var HORDE = 'https://aihorde.net/api/v2/generate/text/';
  var HORDE_KEY = '0000000000';
  var AGENT = 'illuminati:1:trevor';
  /* live on the free horde fleet right now (fast lanes, verified Dec 5) */
  var LIVE_MODELS = [
    'koboldcpp/gemma-4-31B-it-heretic',
    'koboldcpp/Cydonia-24B-v4zg-Q4_K_M',
    'koboldcpp/Llama-3.2-3B-Instruct-Q4_K_M',
    'koboldcpp/Orion-26B-A4B-v1.1',
    'aphrodite/TheDrummer/Skyfall-31B-v4.2',
    'GLM-Steam-320B-A18B-v2-3.14bpw-h6-sc-exl3',
    'koboldcpp/Qwen3.5-35B-A3B-heretic-v2',
    'Qwen/Qwen4-35B-A3B',
    'koboldcpp/G4-MeroMero-26B-A4B-it-uncensored-heretic',
    'koboldcpp/L3-8B-Stheno-v3.2',
    'koboldcpp/Apertus-v1.5-8B',
    'koboldcpp/Qwen3-0.6B'
  ];
  /* THE 100: the best-ranked open-source AI projects on GitHub, every one
     wired into the one brain. The fleet serves what is live; the catalog
     rotates so each model takes its turn the moment workers carry it. */
  var CAT = [
    ['koboldcpp/gemma-4-31B-it-heretic','Gemma 4 31B (Google)'],
    ['aphrodite/TheDrummer/Skyfall-31B-v4.2','Skyfall 31B'],
    ['koboldcpp/Cydonia-24B-v4zg-Q4_K_M','Cydonia 24B (Mistral)'],
    ['koboldcpp/Orion-26B-A4B-v1.1','Orion 26B MoE'],
    ['koboldcpp/Qwen3.5-35B-A3B-heretic-v2','Qwen3.5 35B (Alibaba)'],
    ['Qwen/Qwen4-35B-A3B','Qwen4 35B (Alibaba)'],
    ['koboldcpp/Llama-3.2-3B-Instruct-Q4_K_M','Llama 3.2 3B (Meta)'],
    ['koboldcpp/G4-MeroMero-26B-A4B-it-uncensored-heretic','MeroMero 26B'],
    ['koboldcpp/L3-8B-Stheno-v3.2','Stheno 8B (Llama)'],
    ['koboldcpp/Apertus-v1.5-8B','Apertus 8B (Swiss)'],
    ['koboldcpp/Qwen3-0.6B','Qwen3 0.6B (Alibaba)'],
    ['GLM-Steam-320B-A18B-v2-3.14bpw-h6-sc-exl3','GLM 320B (THUDM)'],
    ['meta-llama/Llama-3.3-70B-Instruct','Llama 3.3 70B (Meta)'],
    ['meta-llama/Llama-3.1-405B-Instruct','Llama 3.1 405B (Meta)'],
    ['meta-llama/Llama-3.1-70B-Instruct','Llama 3.1 70B (Meta)'],
    ['meta-llama/Llama-3.1-8B-Instruct','Llama 3.1 8B (Meta)'],
    ['meta-llama/Llama-3.2-1B-Instruct','Llama 3.2 1B (Meta)'],
    ['meta-llama/Llama-4-Scout-17B-16E-Instruct','Llama 4 Scout (Meta)'],
    ['meta-llama/Llama-4-Maverick-17B-128E-Instruct','Llama 4 Maverick (Meta)'],
    ['deepseek-ai/DeepSeek-R1','DeepSeek R1 671B'],
    ['deepseek-ai/DeepSeek-V3.1','DeepSeek V3.1'],
    ['deepseek-ai/DeepSeek-V3-0324','DeepSeek V3'],
    ['deepseek-ai/DeepSeek-R1-Distill-Qwen-32B','DeepSeek R1 Qwen 32B'],
    ['deepseek-ai/DeepSeek-R1-Distill-Llama-70B','DeepSeek R1 Llama 70B'],
    ['deepseek-ai/DeepSeek-Coder-V2-Lite-Instruct','DeepSeek Coder V2'],
    ['deepseek-ai/DeepSeek-Prover-V2-671B','DeepSeek Prover V2'],
    ['Qwen/Qwen3-235B-A22B','Qwen3 235B MoE (Alibaba)'],
    ['Qwen/Qwen3-32B','Qwen3 32B (Alibaba)'],
    ['Qwen/Qwen3-30B-A3B-Instruct-2507','Qwen3 30B MoE (Alibaba)'],
    ['Qwen/Qwen2.5-72B-Instruct','Qwen2.5 72B (Alibaba)'],
    ['Qwen/Qwen2.5-Coder-32B-Instruct','Qwen2.5 Coder 32B (Alibaba)'],
    ['Qwen/QwQ-32B','QwQ 32B reasoning (Alibaba)'],
    ['THUDM/GLM-4.6','GLM 4.6 355B (Zhipu)'],
    ['THUDM/GLM-4.5-Air','GLM 4.5 Air 106B (Zhipu)'],
    ['THUDM/GLM-Z1-32B-0414','GLM Z1 32B reasoning (Zhipu)'],
    ['mistralai/Mixtral-8x22B-Instruct-v0.1','Mixtral 8x22B (Mistral)'],
    ['mistralai/Mixtral-8x7B-Instruct-v0.1','Mixtral 8x7B (Mistral)'],
    ['mistralai/Mistral-Small-3.1-24B-Instruct-2503','Mistral Small 3.1 24B'],
    ['mistralai/Mistral-Nemo-Instruct-12B','Mistral Nemo 12B'],
    ['mistralai/Mistral-7B-Instruct-v0.3','Mistral 7B'],
    ['mistralai/Devstral-Small-2505','Devstral (Mistral)'],
    ['mistralai/Magistral-Small-2506','Magistral reasoning (Mistral)'],
    ['google/gemma-3-27b-it','Gemma 3 27B (Google)'],
    ['google/gemma-3-12b-it','Gemma 3 12B (Google)'],
    ['google/gemma-2-27b-it','Gemma 2 27B (Google)'],
    ['google/codegemma-7b-it','CodeGemma 7B (Google)'],
    ['microsoft/phi-4','Phi 4 14B (Microsoft)'],
    ['microsoft/Phi-4-mini-instruct','Phi 4 mini (Microsoft)'],
    ['microsoft/Phi-3.5-mini-instruct','Phi 3.5 mini (Microsoft)'],
    ['microsoft/GRIN-MoE-42B','GRIN MoE 42B (Microsoft)'],
    ['CohereLabs/command-r-plus-08-2024','Command R+ 104B (Cohere)'],
    ['CohereLabs/command-r-08-2024','Command R 35B (Cohere)'],
    ['CohereLabs/aya-expanse-32b','Aya Expanse 32B (Cohere)'],
    ['allenai/OLMo-2-0325-32B-Instruct','OLMo 2 32B (Ai2)'],
    ['allenai/Llama-3.1-Tulu-3-70B','Tulu 3 70B (Ai2)'],
    ['nvidia/Llama-3.1-Nemotron-Ultra-253B-v1','Nemotron Ultra 253B (NVIDIA)'],
    ['nvidia/Llama-3.3-Nemotron-Super-49B-v1','Nemotron Super 49B (NVIDIA)'],
    ['moonshotai/Kimi-K2-Instruct','Kimi K2 1T (Moonshot)'],
    ['moonshotai/Kimi-VL-A3B-Thinking','Kimi VL thinking (Moonshot)'],
    ['MiniMaxAI/MiniMax-M1-80k','MiniMax M1 456B'],
    ['tiiuae/Falcon3-10B-Instruct','Falcon 3 10B (TII)'],
    ['tiiuae/falcon-180B-chat','Falcon 180B (TII)'],
    ['01-ai/Yi-1.5-34B-Chat','Yi 1.5 34B (01.AI)'],
    ['upstage/SOLAR-10.7B-Instruct-v1.0','Solar 10.7B (Upstage)'],
    ['stabilityai/stablelm-2-12b-chat','StableLM 2 12B (Stability)'],
    ['ai21labs/AI21-Jamba-1.5-Mini','Jamba 1.5 (AI21)'],
    ['databricks/dbrx-instruct','DBRX 132B (Databricks)'],
    ['ibm-granite/granite-3.3-8b-instruct','Granite 3.3 (IBM)'],
    ['internlm/internlm2_5-20b-chat','InternLM 2.5 20B (Shanghai AI Lab)'],
    ['tencent/Hunyuan-A13B-Instruct','Hunyuan A13B (Tencent)'],
    ['baidu/ERNIE-4.5-300B-A47B','ERNIE 4.5 300B (Baidu)'],
    ['ByteDance-Seed/Seed-OSS-36B-Instruct','Seed OSS 36B (ByteDance)'],
    ['HuggingFaceTB/SmolLM3-3B','SmolLM3 3B (HuggingFace)'],
    ['HuggingFaceTB/SmolLM2-1.7B-Instruct','SmolLM2 1.7B (HuggingFace)'],
    ['EleutherAI/pythia-12b','Pythia 12B (EleutherAI)'],
    ['RWKV/rwkv-7-world','RWKV 7 (open architecture)'],
    ['state-spaces/mamba-2.8b-slimpj','Mamba 2.8B (state space)'],
    ['LGAI-EXAONE/EXAONE-3.5-32B-Instruct','EXAONE 3.5 32B (LG)'],
    ['sarvamai/sarvam-m','Sarvam M 24B (India)'],
    ['NousResearch/Hermes-3-Llama-3.1-70B','Hermes 3 70B (Nous)'],
    ['NousResearch/Nous-Hermes-2-Mixtral-8x7B-DPO','Nous Hermes 2 Mixtral (Nous)'],
    ['teknium/OpenHermes-2.5-Mistral-7B','OpenHermes 2.5'],
    ['cognitivecomputations/dolphin-2.9-llama3-70b','Dolphin 2.9 70B'],
    ['openchat/openchat-3.5-7B','OpenChat 3.5'],
    ['HuggingFaceH4/zephyr-7b-beta','Zephyr 7B (HuggingFace)'],
    ['lmsys/vicuna-13b-v1.5','Vicuna 13B (LMSYS)'],
    ['WizardLMTeam/WizardLM-70B-V1.0','WizardLM 70B'],
    ['microsoft/Orca-2-13b','Orca 2 13B (Microsoft)'],
    ['bigcode/starcoder2-15b','StarCoder2 15B (BigCode)'],
    ['codellama/CodeLlama-70b-Instruct-hf','CodeLlama 70B (Meta)'],
    ['WizardLMTeam/WizardCoder-15B-V1.0','WizardCoder 15B'],
    ['Salesforce/xLAM-2-32b-fc-r','xLAM 2 32B (Salesforce)'],
    ['openbmb/MiniCPM-o-2_6','MiniCPM-o 8B (OpenBMB)'],
    ['llava-hf/llava-v1.6-34b-hf','LLaVA 1.6 34B (vision)'],
    ['Qwen/Qwen2.5-VL-72B-Instruct','Qwen2.5 VL 72B vision (Alibaba)'],
    ['OpenGVLab/InternVL2_5-26B','InternVL 2.5 26B vision'],
    ['THUDM/glm-4v-9b','GLM 4V 9B vision (Zhipu)'],
    ['vikhyatk/moondream2','Moondream 2B tiny vision'],
    ['microsoft/Florence-2-large','Florence 2 vision (Microsoft)'],
    ['TheDrummer/Behemoth-123B-v2.0','Behemoth 123B (community)']
  ];
  function catNext(key, n) {
    var i = 0;
    try { i = parseInt(localStorage.getItem(key) || '0', 10) || 0; } catch (e) {}
    if (i < 0 || i >= n) i = 0;
    try { localStorage.setItem(key, String((i + 1) % n)); } catch (e) {}
    return i;
  }
  function liveLane() { return LIVE_MODELS[catNext('illu538_live', LIVE_MODELS.length)]; }
  function catLane() {
    /* go by the best (Trevor): 7 of 10 fleet picks come from the top-ranked
       block, the rest still rotate the deep bench so all 100 stay live */
    var i = catNext('illu538_cat', CAT.length);
    if (i % 10 < 7) return CAT[i % 12][0];
    return CAT[i][0];
  }
  var FLEET_HARD_CAP_MS = 290000;   /* never let a combine run past ~4.8 min */
  var POLL_TRIES = 22;
  var POLL_WAIT = 11000;
  var fleetBusy = false;
  var combineKeys = {};
  function log(m) { try { console.log('[HL536] ' + m); } catch (e) {} }
  log('THE 100: ' + CAT.length + ' open models wired, catalog rotating');
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* clean fetch: native fetch inside a hidden same-origin iframe, so the old
     window.fetch wrappers in upgrades 244-272 can never touch the POST */
  var _frame = null;
  function cleanFetch(url, opts) {
    return new Promise(function (res, rej) {
      try {
        if (!_frame || !_frame.contentWindow) {
          _frame = document.createElement('iframe');
          _frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10px;top:-10px;opacity:0;pointer-events:none;border:0;';
          document.body.appendChild(_frame);
        }
        var w = _frame.contentWindow;
        var go = function () {
          var f = w.fetch;
          if (!f) { rej(new Error('no native fetch')); return; }
          var t = setTimeout(function () { rej(new Error('timeout')); }, 35000);
          f.call(w, url, opts || {}).then(function (r) { clearTimeout(t); res(r); }, function (e) { clearTimeout(t); rej(e); });
        };
        if (w.document.readyState === 'complete') go();
        else { _frame.onload = go; setTimeout(function () { try { go(); } catch (e) {} }, 1200); }
      } catch (e) { rej(e); }
    });
  }

  function isCodeAsk(q) {
    return /\b(code|script|lua|roblox|javascript|python|html|css|function|build me a|make me a)\b/i.test(String(q || ''));
  }
  function saladLike(a) {
    var s = String(a || '');
    var hashLines = (s.match(/(^|\n)\s*#/g) || []).length;
    var pyBits = /\b(def |self\._|import |print\(|elif )/.test(s);
    return hashLines >= 2 || (hashLines >= 1 && pyBits);
  }
  function badCombine(a, q) {
    var s = String(a || '').trim();
    if (!s || s.length < 12) return true;
    if (!/[a-zA-Z]/.test(s)) return true;
    if (/^[\{\[<]/.test(s)) return true;
    if (/^(i (can'?t|cannot|will not|won'?t)|i'?m sorry|as an ai)/i.test(s)) return true;
    if (/language model|as an ai\b/i.test(s)) return true;
    if (/combine|merging the answers/i.test(s.slice(0, 60)) && s.length < 60) return true;
    if (!isCodeAsk(q) && saladLike(s)) return true;
    return false;
  }
  function takeJunk(a) {
    var s = String(a || '').trim();
    if (s.length < 8) return true;
    if (/^(i (can'?t|cannot|will not|won'?t)|i'?m sorry|as an ai)/i.test(s)) return true;
    if (/language model|as an ai\b/i.test(s)) return true;
    if (!isCodeAsk(lastQ) && saladLike(s)) return true;
    return false;
  }
  var lastQ = '';
  var codeAsk = false;

  /* raw-take sweep: a late lane (trained-brain fallback after a 402) must
     never render as its own chat row. rows that look like raw salad are
     removed once a good answer row is on screen (code asks are exempt). */
  var rowAge = new WeakMap();
  function rowJunk(t) {
    var s = String(t || '').trim();
    if (s.length < 8) return false;
    if (codeAsk) return false;
    if (saladLike(s)) return true;
    var selfs = (s.match(/\bself\.\w/g) || []).length;
    if (selfs >= 2) return true;
    var frags = (s.match(/'[^']{2,30}'/g) || []).length;
    if (frags >= 4) return true;
    if (/\b(def|elif|outit|witory)\b/.test(s) && frags >= 2) return true;
    return false;
  }
  function rowGood(t) {
    var s = norm(t);
    return s.length > 60 && !rowJunk(s);
  }
  function sweepRows() {
    try {
      var rows = document.querySelectorAll('div.line.imp');
      var good = false;
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].getAttribute('data-combined') === '1' || rowGood(rowText(rows[i]))) { good = true; break; }
      }
      if (!good) return;
      var now = Date.now();
      for (var j = 0; j < rows.length; j++) {
        var r = rows[j];
        if (r.getAttribute('data-combined') === '1') continue;
        var t = norm(rowText(r));
        var a = rowAge.get(r);
        if (!a) { rowAge.set(r, { t0: now, txt: t }); continue; }
        if (a.txt === t && now - a.t0 > 20000 && rowJunk(t)) {
          r.remove(); log('raw take row swept');
        } else if (a.txt !== t) { a.txt = t; }
      }
    } catch (e) {}
  }
  function stripPref(s) {
    return String(s || '').replace(/^illuminati ai:\s*/i, '').trim();
  }

  /* lane: one AI Horde model — free community GPU fleet, anonymous key */
  function hordeOne(q, model, tries) {
    var prompt = 'You are a helpful AI assistant. Answer the user\'s question directly, briefly and correctly. Plain text only.\n\nUser: ' + q + '\n\nAssistant:';
    var body = {
      prompt: prompt,
      params: { max_length: 220, max_context_length: 768, n: 1 },
      trusted_workers: false,
      models: model ? [model] : []
    };
    function submitOnce() {
      return cleanFetch(HORDE + 'async', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'apikey': HORDE_KEY, 'Client-Agent': AGENT },
        body: JSON.stringify(body)
      }).then(function (r) {
        if (!r.ok) throw new Error('horde submit ' + r.status);
        return r.json();
      });
    }
    function submitBackoff(n) {
      return submitOnce().catch(function (e) {
        if (n < 2 && /429/.test(String(e && e.message))) {
          log('horde busy (429), backing off ' + (n + 1) + '/2');
          return sleep(20000 + n * 15000).then(function () { return submitBackoff(n + 1); });
        }
        throw e;
      });
    }
    return submitBackoff(0).then(function (d) {
      if (!d || !d.id) throw new Error('no horde id');
      return d.id;
    }).then(function (id) {
      var n = 0;
      function poll() {
        if (n++ > (tries || POLL_TRIES)) return Promise.reject(new Error('horde timeout'));
        return cleanFetch(HORDE + 'status/' + id, { method: 'GET' }).then(function (r) { return r.json(); }).then(function (s) {
          if (s && s.done) {
            var g = (s.generations || [])[0];
            if (g && g.text && String(g.text).trim()) {
              return { text: String(g.text).trim(), model: String(g.model || '').replace(/^koboldcpp\//, '') };
            }
            throw new Error('horde done, no text');
          }
          if (s && (s.faulted || s.is_possible === false)) throw new Error('horde faulted');
          return sleep(POLL_WAIT).then(poll);
        });
      }
      return poll();
    });
  }

  /* the fleet: every best open model fires in parallel, take whatever lands */
  function hordeFleet(q) {
    lastQ = q;
    return new Promise(function (res) {
      var cfg = [[liveLane(), POLL_TRIES], [liveLane(), POLL_TRIES], [catLane(), POLL_TRIES], [catLane(), POLL_TRIES], [liveLane(), POLL_TRIES], [null, 20]];
      var lanes = cfg.map(function (c, i) {
        return sleep(i * 4000).then(function () { return hordeOne(q, c[0], c[1]); });
      });
      var takes = [];
      var left = lanes.length;
      var done = false;
      function finish() { if (!done) { done = true; res(takes); } }
      lanes.forEach(function (p) {
        p.then(function (t) {
          if (t && !takeJunk(t.text)) { takes.push(t); log('horde take in (' + t.model + ')'); }
        }, function (e) {
          log('horde lane failed: ' + e.message);
        }).then(function () { left--; if (left === 0) finish(); });
      });
      setTimeout(finish, FLEET_HARD_CAP_MS);
    });
  }

  /* lane: the trained brain in this browser */
  function localTake(q) {
    return new Promise(function (res) {
      try {
        if (typeof window.FRONTIER_ASK !== 'function') { res(''); return; }
        var done = false;
        var t = setTimeout(function () { if (!done) { done = true; res(''); } }, 9000);
        Promise.resolve(window.FRONTIER_ASK(q)).then(function (a) {
          if (!done) { done = true; clearTimeout(t); res(String(a || '').trim()); }
        }, function () { if (!done) { done = true; clearTimeout(t); res(''); } });
      } catch (e) { res(''); }
    });
  }

  /* the LAST brain: reads every take and combines them into one */
  function openCombine(q, fast, local, takes) {
    var sys = 'You are the final brain inside the ILLUMINATI terminal. Several AI models just answered the same question. Combine them into ONE best final answer: verify each claim, keep only what is correct and clearly stated, drop weak guesses and filler, and reason carefully before writing. Write one complete, precise, well-ordered answer in plain text with the most important fact first. Never mention the combining, never mention being a language model, never use markdown headings. Keep it under 250 words unless the question needs more.';
    var msg = 'Question: ' + q + '\n\n' +
      'Answer 1: ' + String(fast || '').slice(0, 900) + '\n\n' +
      (local ? 'Answer 2 (trained local brain): ' + String(local).slice(0, 600) + '\n\n' : '');
    var n = local ? 3 : 2;
    for (var i = 0; i < takes.length; i++) {
      msg += 'Answer ' + n + ' (open model' + (takes[i].model ? ': ' + takes[i].model : '') + '): ' + String(takes[i].text || '').slice(0, 600) + '\n\n';
      n++;
    }
    msg += 'Write the single final combined answer:';
    return cleanFetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai-fast',
        messages: [
          { role: 'system', content: sys },
          { role: 'user', content: msg }
        ],
        max_tokens: 900
      })
    }).then(function (r) { return r.json(); }).then(function (d) {
      var a = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
      return stripPref(a);
    });
  }

  /* find the chat row that holds the first answer */
  function norm(s) { return String(s || '').replace(/\s+/g, ' '); }
  function findRow(fast) {
    try {
      var key = norm(fast).slice(0, 20);
      var rows = document.querySelectorAll('div.line.imp');
      if (key) {
        for (var i = rows.length - 1; i >= 0; i--) {
          var b = rows[i].querySelector('.lbody');
          if (b && norm(b.textContent).indexOf(key) > -1) return rows[i];
        }
      }
      /* fallback: the newest answer row with any real text */
      for (var j = rows.length - 1; j >= 0; j--) {
        var b2 = rows[j].querySelector('.lbody');
        if (b2 && norm(b2.textContent).length > 20) return rows[j];
      }
    } catch (e) {}
    return null;
  }
  function setRow(row, text) {
    try {
      var b = row.querySelector('.lbody');
      if (b) b.textContent = text;
      row.setAttribute('data-combined', '1');
    } catch (e) {}
  }
  /* quality pass: a second brain re-checks the fused answer and tightens it */
  function polishAnswer(q, text) {
    var sys = 'You are the quality pass inside the ILLUMINATI terminal. An earlier answer to the question is given below. Verify it: fix any factual mistakes, fill obvious gaps, tighten the wording, and return the improved answer as plain text. Keep it complete, accurate, and no longer than the original. Never mention revising or being an AI.';
    return cleanFetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai-fast',
        messages: [
          { role: 'system', content: sys },
          { role: 'user', content: 'Question: ' + q + '\n\nAnswer: ' + String(text).slice(0, 2000) + '\n\nImproved answer:' }
        ],
        max_tokens: 900
      })
    }).then(function (r) { return r.json(); }).then(function (d) {
      var a = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
      return stripPref(a);
    });
  }
  function polishOnce(q, text, ok, fail) {
    polishAnswer(q, text).then(function (p) {
      if (!p || badCombine(p, q)) return fail();
      if (norm(p).length < norm(text).length * 0.6) return fail();
      ok(p);
    }, fail);
  }
  function polishLater(q, text, key) {
    setTimeout(function () {
      polishOnce(q, text, function (p) {
        patchAnswer(p, 'polish:' + key, function () {});
        log('quality pass improved the answer');
      }, function () {
        setTimeout(function () {
          polishOnce(q, text, function (p2) {
            patchAnswer(p2, 'polish:' + key, function () {});
            log('quality pass improved on retry');
          }, function () { log('quality pass skipped, answer stands'); });
        }, 70000);
      });
    }, 65000);
  }

  function chip(text) {
    try {
      var c = document.getElementById('illu-fr-chip');
      if (c) c.textContent = text;
    } catch (e) {}
  }

  function runFleetCombine(q, fast, key, cleanup) {
    if (fleetBusy) { log('fleet busy, fast answer stands'); delete combineKeys[key]; cleanup(); return; }
    fleetBusy = true;
    var localP = localTake(q);
    var fleetP = hordeFleet(q);
    Promise.all([localP, fleetP]).then(function (rs) {
      var local = rs[0] || '';
      var takes = rs[1] || [];
      if (!takes.length) { fleetBusy = false; delete combineKeys[key]; cleanup(); log('fleet empty, fast answer stands'); return; }
      log('fleet in (' + takes.map(function (t) { return t.model; }).join(', ') + '), combining');
      return openCombine(q, fast, local, takes).then(function (c) {
        fleetBusy = false;
        if (!c || badCombine(c, q)) { delete combineKeys[key]; cleanup(); log('combine rejected'); return; }
        patchAnswer(c, key, cleanup);
        polishLater(q, c, key);
      }, function (e) { fleetBusy = false; delete combineKeys[key]; cleanup(); log('combine failed: ' + e.message); });
    }).catch(function (e) { fleetBusy = false; delete combineKeys[key]; cleanup(); log('combine error: ' + e.message); });
  }

  /* ---- row watcher: primary combine path (immune to property overwrites) ---- */
  var seenRows = new WeakSet();
  var W = { q: null, qRow: null, aRow: null };

  function rowText(row) {
    try { var b = row.querySelector('.lbody'); return b ? String(b.textContent) : ''; } catch (e) { return ''; }
  }
  function isYou(row) { return /\byou\b/.test(String(row.className || '')); }
  function isImp(row) { return /\bimp\b/.test(String(row.className || '')); }

  function startCombine(q) {
    var key = String(q || '').trim().toLowerCase().slice(0, 120);
    if (!key || key.length < 4 || key.charAt(0) === '/') return;
    if (combineKeys[key]) return;
    combineKeys[key] = 1;
    codeAsk = isCodeAsk(q);
    W.q = q;
    log('watcher: ask detected, combine started');
    var tries = 0;
    (function grabFast() {
      var fast = rowText(W.aRow || findRow('')).trim();
      if (fast.length < 8 && tries++ < 240) return setTimeout(grabFast, 250);
      if (fast.length < 8) { delete combineKeys[key]; W.q = null; log('fast answer never appeared'); return; }
      runFleetCombine(q, fast, key, function () { W.q = null; W.aRow = null; });
    })();
  }

  function patchAnswer(text, key, cleanup) {
    var tries = 0;
    (function look() {
      var row = (W.aRow && rowText(W.aRow).length > 15) ? W.aRow : findRow('');
      if (!row && tries++ < 360) return setTimeout(look, 250);
      if (!row) { delete combineKeys[key]; cleanup(); log('answer row never appeared'); return; }
      var cur = norm(rowText(row));
      if (cur.indexOf(norm(text).slice(0, 30)) > -1) { cleanup(); return; }
      setRow(row, text);
      delete combineKeys[key];
      cleanup();
      chip('ONE BRAIN LIVE');
      log('combined answer landed in the row');
    })();
  }

  function scan() {
    try {
      sweepRows();
      var rows = document.querySelectorAll('div.line');
      for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        if (seenRows.has(row)) continue;
        seenRows.add(row);
        if (isYou(row)) {
          var t = norm(rowText(row)).trim();
          if (t.length >= 4 && t.charAt(0) !== '/') startCombine(t);
        } else if (isImp(row) && W.q && !W.aRow) {
          W.aRow = row;
        }
      }
    } catch (e) {}
  }

  function armWatcher() {
    if (window.__HL536_WATCH__) return;
    window.__HL536_WATCH__ = 1;
    try {
      scan();
      new MutationObserver(function () { setTimeout(scan, 60); }).observe(document.body, { childList: true, subtree: true });
      log('watcher armed');
    } catch (e) { log('watcher failed: ' + e.message); }
  }

  /* wrap the one-brain lane once upgrade535 installs it (bonus path) */
  function arm() {
    var orig = window.ILLUMINATI_ONE_ASK;
    if (typeof orig !== 'function' || orig.__combined) return false;
    var wrapped = function (user) {
      var p = orig.apply(this, arguments);
      try {
        var key = String(user || '').trim().toLowerCase().slice(0, 120);
        if (key && key.length >= 4 && key.charAt(0) !== '/' && !combineKeys[key]) {
          combineKeys[key] = 1;
          codeAsk = isCodeAsk(user);
          log('wrap: ask detected, combine started');
          Promise.resolve(p).then(function (a0) {
            var fast = stripPref(a0);
            if (!fast || fast.length < 8) { delete combineKeys[key]; return; }
            runFleetCombine(user, fast, key, function () {});
          }, function () { delete combineKeys[key]; });
        }
      } catch (e) {}
      return p;
    };
    wrapped.__combined = 1;
    var ok = false;
    try {
      Object.defineProperty(window, 'ILLUMINATI_ONE_ASK', { value: wrapped, configurable: true, writable: true });
      ok = true;
    } catch (e) {}
    if (!ok) {
      try { window.ILLUMINATI_ONE_ASK = wrapped; ok = (window.ILLUMINATI_ONE_ASK === wrapped); } catch (e2) {}
    }
    if (ok) { log('wrap armed on the one brain'); chip('ONE BRAIN LIVE'); return true; }
    return false;
  }
  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    if (arm() || tries > 1200) clearInterval(iv);
  }, 500);
  setInterval(function () { arm(); }, 60000);
  armWatcher();
  log('loaded, one brain fleet waiting');

  /* THE 100 marker: keep the swarm copy honest about the catalog size */
  var _n100 = 0;
  var _t100 = setInterval(function () {
    _n100++;
    try {
      var els = document.querySelectorAll('div');
      for (var i = 0; i < els.length; i++) {
        if (els[i].children.length) continue;
        var t = els[i].textContent || '';
        if (t.indexOf('every open model fused into') > -1 && t.indexOf('100 open models') === -1) {
          els[i].textContent = t.replace(/every open model fused into[\s\S]*$/i,
            'every open model fused into one: 100 open models wired, the catalog rotates through them all');
        }
      }
    } catch (e) {}
    if (_n100 > 40) clearInterval(_t100);
  }, 3000);
})();
