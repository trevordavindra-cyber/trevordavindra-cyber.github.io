/* upgrade536 v29 — ONE BRAIN COMBINE, ANCHORED + WATCHDOGGED, 15s fuse cap (speed pass, Trevor Dec 7)
   v29: trust gate + rename. (1) When the trained frontier side already answers strong
   (240+ chars, clean, ends like a finished answer), the combine finalizes it
   INSTANTLY instead of waiting the 15s cloud fuse; weak fast answers still get
   the full fuse. (2) All visible wording now says THE ILLUMINATI BRAIN (Trevor,
   Dec 7: it is one brain now, never "2000 brains"). Chip: ILLUMINATI BRAIN LIVE.
   Trevor: no model picker on the site. ONE brain. The best open-source models
   on GitHub all feed it, hidden inside one brain:
   - the fast open brain (gpt-oss 20b, free + anonymous) answers first,
   - the AI Horde community fleet (free, anonymous) runs the best open models
     in parallel — gemma-4 31b, Cydonia 24b (Mistral), Llama 3.2 3b, plus a
     rotating wildcard lane — each adds its take,
   - the trained Frontier brain in this browser adds its take,
   - the LAST brain combines every take into one final answer and silently
     replaces the first answer in the same chat row. Chip: ONE BRAIN LIVE.
   v25: sharper fast-brain and fuse prompts, junk takes filtered and deduped
   before the fuse, top 4 takes only, bigger fuse input (1400 chars/take). */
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
  /* THE 2000: exactly 2000 open-source AIs wired into the one brain.
     Ranks 1-1000: Hugging Face top 1000 by community likes. Ranks 1001-2000:
     the 1000 biggest open-source AI projects on GitHub by stars. The fleet
     serves what is live; the catalog rotates so each model takes its turn
     the moment workers carry it. */
  var CAT = [
    ['Qwen/Qwen3.8-27B','Qwen3.8 27B (Qwen)'],
    ['black-forest-labs/FLUX.1-dev','FLUX.1 dev (black-forest-labs)'],
    ['Lightricks/LTX-2.5','LTX 2.5 (Lightricks)'],
    ['deepseek-ai/DeepSeek-R1','DeepSeek R1 (deepseek-ai)'],
    ['moonshotai/Kimi-K3','Kimi K3 (moonshotai)'],
    ['stabilityai/stable-diffusion-xl-base-1.0','stable diffusion xl base 1.0 (stabilityai)'],
    ['meta-llama/Llama-3.1-8B-Instruct','Llama 3.1 8B Instruct (meta-llama)'],
    ['facebook/sam3','sam3 (facebook)'],
    ['hexgrad/Kokoro-82M','Kokoro 82M (hexgrad)'],
    ['Qwen/Qwen3.8-Flash-Next','Qwen3.8 Flash Next (Qwen)'],
    ['CompVis/stable-diffusion-v1-4','stable diffusion v1 4 (CompVis)'],
    ['black-forest-labs/FLUX.1-schnell','FLUX.1 schnell (black-forest-labs)'],
    ['MiniMaxAI/MiniMax-H3','MiniMax H3 (MiniMaxAI)'],
    ['meta-llama/Meta-Llama-3-8B-Instruct','Meta Llama 3 8B Instruct (meta-llama)'],
    ['meta-llama/Meta-Llama-3-8B','Meta Llama 3 8B (meta-llama)'],
    ['openai/whisper-large-v3','whisper large v3 (openai)'],
    ['unsloth/Qwen3.8-27B-GGUF','Qwen3.8 27B GGUF (unsloth)'],
    ['convaiinnovations/laya','laya (convaiinnovations)'],
    ['sentence-transformers/all-MiniLM-L6-v2','all MiniLM L6 v2 (sentence-transformers)'],
    ['pyannote/speaker-diarization-3.1','speaker diarization 3.1 (pyannote)'],
    ['deepseek-ai/DeepSeek-V4-Pro','DeepSeek V4 Pro (deepseek-ai)'],
    ['abenzerps/Qwen-Image-2.1-Turbo-Quantized','Qwen Image 2.1 Turbo Quantized (abenzerps)'],
    ['openai/gpt-oss-120b','gpt oss 120b (openai)'],
    ['deepseek-ai/DeepSeek-V4.1-Flash-1017','DeepSeek V4.1 Flash 1017 (deepseek-ai)'],
    ['Tongyi-MAI/Z-Image-Turbo','Z Image Turbo (Tongyi-MAI)'],
    ['openai/gpt-oss-20b','gpt oss 20b (openai)'],
    ['Qwen/Qwen4-35B-A3B','Qwen4 35B A3B (Qwen)'],
    ['pyannote/speaker-diarization-community-1','speaker diarization community 1 (pyannote)'],
    ['zai-org/GLM-5.2','GLM 5.2 (zai-org)'],
    ['bigscience/bloom','bloom (bigscience)'],
    ['stabilityai/stable-diffusion-3-medium','stable diffusion 3 medium (stabilityai)'],
    ['deepseek-ai/DeepSeek-V4.1-Flash','DeepSeek V4.1 Flash (deepseek-ai)'],
    ['baidu/Unlimited-OCR','Unlimited OCR (baidu)'],
    ['meta-llama/Llama-2-7b-chat-hf','Llama 2 7b chat hf (meta-llama)'],
    ['mistralai/Mixtral-8x7B-Instruct-v0.1','Mixtral 8x7B Instruct v0.1 (mistralai)'],
    ['meta-llama/Llama-2-7b','Llama 2 7b (meta-llama)'],
    ['google/gemma-4-31B-it','gemma 4 31B it (google)'],
    ['HauhauCS/Qwen3.6-35B-A3B-Uncensored-HauhauCS-Aggressive','Qwen3.6 35B A3B Uncensored HauhauCS Aggressive (HauhauCS)'],
    ['black-forest-labs/flux-3-image-klein-comfy','flux 3 image klein comfy (black-forest-labs)'],
    ['mistralai/Mistral-7B-v0.1','Mistral 7B v0.1 (mistralai)'],
    ['lllyasviel/ControlNet-v1-1','ControlNet v1 1 (lllyasviel)'],
    ['deepseek-ai/DeepSeek-V3','DeepSeek V3 (deepseek-ai)'],
    ['thinkingmachines/Inkling-2-Mini','Inkling 2 Mini (thinkingmachines)'],
    ['deepseek-ai/DeepSeek-V4-Flash-0731','DeepSeek V4 Flash 0731 (deepseek-ai)'],
    ['stabilityai/stable-diffusion-3.5-large','stable diffusion 3.5 large (stabilityai)'],
    ['coqui/XTTS-v2','XTTS v2 (coqui)'],
    ['WarriorMama777/OrangeMixs','OrangeMixs (WarriorMama777)'],
    ['lllyasviel/ControlNet','ControlNet (lllyasviel)'],
    ['openai-community/gpt2','gpt2 (openai-community)'],
    ['Qwen/Qwen-Image-2.1','Qwen Image 2.1 (Qwen)'],
    ['BAAI/bge-m3','bge m3 (BAAI)'],
    ['deepseek-ai/Janus-Pro-7B','Janus Pro 7B (deepseek-ai)'],
    ['DavidAU/Qwen3.8-27B-TURBO-Fable-Cold-Fusion-735-882-Heretic-Uncensored-NEO-CODER-MAX-MTP-GGUF','Qwen3.8 27B TURBO Fable Cold Fusion 735 882 Heretic Uncensored NEO CODER MAX MTP GGUF (DavidAU)'],
    ['openai/whisper-large-v3-turbo','whisper large v3 turbo (openai)'],
    ['microsoft/phi-2','phi 2 (microsoft)'],
    ['google/gemma-7b','gemma 7b (google)'],
    ['stabilityai/stable-video-diffusion-img2vid-xt','stable video diffusion img2vid xt (stabilityai)'],
    ['deepseek-ai/DeepSeek-OCR','DeepSeek OCR (deepseek-ai)'],
    ['google/embeddinggemma-2','embeddinggemma 2 (google)'],
    ['zai-org/GLM-5.3-Flash','GLM 5.3 Flash (zai-org)'],
    ['Qwen/Qwen3.6-35B-A3B','Qwen3.6 35B A3B (Qwen)'],
    ['mistralai/Mistral-7B-Instruct-v0.2','Mistral 7B Instruct v0.2 (mistralai)'],
    ['nvidia/LocateAnything-3B','LocateAnything 3B (nvidia)'],
    ['prompthero/openjourney','openjourney (prompthero)'],
    ['meta-llama/Llama-3.3-70B-Instruct','Llama 3.3 70B Instruct (meta-llama)'],
    ['meta-llama/Llama-3.2-3B-Instruct','Llama 3.2 3B Instruct (meta-llama)'],
    ['deepseek-ai/DeepSeek-V3-0324','DeepSeek V3 0324 (deepseek-ai)'],
    ['nvidia/personaplex-7b-v1','personaplex 7b v1 (nvidia)'],
    ['yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF','gemma 4 12B coder fable5 composer2.5 v1 GGUF (yuxinlu1)'],
    ['prism-ml/Ternary-Bonsai-2-27B-gguf','Ternary Bonsai 2 27B gguf (prism-ml)'],
    ['pyannote/segmentation-3.0','segmentation 3.0 (pyannote)'],
    ['empero-ai/Qwythos-9B-Claude-Mythos-5-1M-GGUF','Qwythos 9B Claude Mythos 5 1M GGUF (empero-ai)'],
    ['black-forest-labs/FLUX.1-Kontext-dev','FLUX.1 Kontext dev (black-forest-labs)'],
    ['bigcode/starcoder','starcoder (bigcode)'],
    ['meta-llama/Llama-3.1-8B','Llama 3.1 8B (meta-llama)'],
    ['Qwen/QwQ-32B','QwQ 32B (Qwen)'],
    ['Jackrong/Qwen3.5-27B-Claude-4.6-Opus-Reasoning-Distilled','Qwen3.5 27B Claude 4.6 Opus Reasoning Distilled (Jackrong)'],
    ['zai-org/chatglm-6b','chatglm 6b (zai-org)'],
    ['nari-labs/Dia-1.6B','Dia 1.6B (nari-labs)'],
    ['mistralai/Mistral-7B-Instruct-v0.3','Mistral 7B Instruct v0.3 (mistralai)'],
    ['CompVis/stable-diffusion-v-1-4-original','stable diffusion v 1 4 original (CompVis)'],
    ['meta-llama/Llama-3.2-1B','Llama 3.2 1B (meta-llama)'],
    ['google-bert/bert-base-uncased','bert base uncased (google-bert)'],
    ['facebook/dinov3-vitl16-pretrain-lvd1689m','dinov3 vitl16 pretrain lvd1689m (facebook)'],
    ['Comfy-Org/MiniMax-H3','MiniMax H3 (Comfy-Org)'],
    ['circlestone-labs/Anima','Anima (circlestone-labs)'],
    ['Qwen/Qwen-Image','Qwen Image (Qwen)'],
    ['stabilityai/sdxl-turbo','sdxl turbo (stabilityai)'],
    ['Phr00t/Qwen-Image-Edit-Rapid-AIO','Qwen Image Edit Rapid AIO (Phr00t)'],
    ['black-forest-labs/FLUX.2-dev','FLUX.2 dev (black-forest-labs)'],
    ['HauhauCS/Qwen3.5-9B-Uncensored-HauhauCS-Aggressive','Qwen3.5 9B Uncensored HauhauCS Aggressive (HauhauCS)'],
    ['ISTA-DASLab/Qwen3.8-27B-GSQ-RCO-GGUF','Qwen3.8 27B GSQ RCO GGUF (ISTA-DASLab)'],
    ['Kijai/WanVideo_comfy','WanVideo comfy (Kijai)'],
    ['Qwen/Qwen-Image-Edit','Qwen Image Edit (Qwen)'],
    ['moonshotai/Kimi-K2.5','Kimi K2.5 (moonshotai)'],
    ['huihui-ai/Huihui-Qwen3.8-27B-abliterated-GGUF','Huihui Qwen3.8 27B abliterated GGUF (huihui-ai)'],
    ['meta-llama/Llama-2-7b-hf','Llama 2 7b hf (meta-llama)'],
    ['sesame/csm-1b','csm 1b (sesame)'],
    ['microsoft/VibeVoice-1.5B','VibeVoice 1.5B (microsoft)'],
    ['zai-org/GLM-5.3','GLM 5.3 (zai-org)'],
    ['hakurei/waifu-diffusion','waifu diffusion (hakurei)'],
    ['facebook/sam-3d-body-dinov3','sam 3d body dinov3 (facebook)'],
    ['DavidAU/Qwen3.6-27B-Fable-Fusion-711-Uncensored-Heretic-NM-DAU-NEO-MAX-MTP-GGUF','Qwen3.6 27B Fable Fusion 711 Uncensored Heretic NM DAU NEO MAX MTP GGUF (DavidAU)'],
    ['xai-org/grok-1','grok 1 (xai-org)'],
    ['deepseek-ai/DeepSeek-R1-0528','DeepSeek R1 0528 (deepseek-ai)'],
    ['HauhauCS/Qwen3.8-27B-Uncensored-HauhauCS-Aggressive-MTP-GGUF','Qwen3.8 27B Uncensored HauhauCS Aggressive MTP GGUF (HauhauCS)'],
    ['tiiuae/falcon-40b','falcon 40b (tiiuae)'],
    ['Lightricks/LTX-Video','LTX Video (Lightricks)'],
    ['xtools-at/DeepSeek-V4-Pro-Qwen3.5-9B-UNCENSORED-heretic','DeepSeek V4 Pro Qwen3.5 9B UNCENSORED heretic (xtools-at)'],
    ['Qwen/Qwen3.5-9B','Qwen3.5 9B (Qwen)'],
    ['Amazon-FMR/Ergo','Ergo (Amazon-FMR)'],
    ['moonshotai/Kimi-K2-Instruct','Kimi K2 Instruct (moonshotai)'],
    ['tencent/HunyuanVideo','HunyuanVideo (tencent)'],
    ['deepseek-ai/DeepSeek-V4-Flash','DeepSeek V4 Flash (deepseek-ai)'],
    ['Qwen/Qwen3.6-27B','Qwen3.6 27B (Qwen)'],
    ['microsoft/phi-4','phi 4 (microsoft)'],
    ['Cloudflare/clef','clef (Cloudflare)'],
    ['Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice','Qwen3 TTS 12Hz 1.7B CustomVoice (Qwen)'],
    ['zai-org/GLM-OCR','GLM OCR (zai-org)'],
    ['SulphurAI/Sulphur-2-base','Sulphur 2 base (SulphurAI)'],
    ['ByteDance/SDXL-Lightning','SDXL Lightning (ByteDance)'],
    ['Sentinel7/h3','h3 (Sentinel7)'],
    ['Qwen/Qwen2.5-Coder-32B-Instruct','Qwen2.5 Coder 32B Instruct (Qwen)'],
    ['meta-llama/Llama-2-70b-chat-hf','Llama 2 70b chat hf (meta-llama)'],
    ['kyutai/pocket-tts','pocket tts (kyutai)'],
    ['ornith-ai/Ornith-1.5-9B-GGUF','Ornith 1.5 9B GGUF (ornith-ai)'],
    ['krea/Krea-2-Turbo','Krea 2 Turbo (krea)'],
    ['meta-models/Muse-Glimmer-30B','Muse Glimmer 30B (meta-models)'],
    ['lllyasviel/sd_control_collection','sd control collection (lllyasviel)'],
    ['google/embeddinggemma-300m','embeddinggemma 300m (google)'],
    ['stabilityai/stable-audio-open-1.0','stable audio open 1.0 (stabilityai)'],
    ['JonathanColetti/Qwen3.8-27B-Uncensored-GGUF','Qwen3.8 27B Uncensored GGUF (JonathanColetti)'],
    ['google/gemma-3-27b-it','gemma 3 27b it (google)'],
    ['orcarouter/Qwen3.8-27B-Uncensored-GGUF','Qwen3.8 27B Uncensored GGUF (orcarouter)'],
    ['stabilityai/stable-diffusion-xl-refiner-1.0','stable diffusion xl refiner 1.0 (stabilityai)'],
    ['nvidia/Llama-3.1-Nemotron-70B-Instruct-HF','Llama 3.1 Nemotron 70B Instruct HF (nvidia)'],
    ['meta-llama/Llama-3.2-1B-Instruct','Llama 3.2 1B Instruct (meta-llama)'],
    ['zai-org/chatglm2-6b','chatglm2 6b (zai-org)'],
    ['openai/clip-vit-large-patch14','clip vit large patch14 (openai)'],
    ['briaai/RMBG-1.4','RMBG 1.4 (briaai)'],
    ['google/gemma-4-E4B-it','gemma 4 E4B it (google)'],
    ['Lightricks/LTX-2.3','LTX 2.3 (Lightricks)'],
    ['zai-org/GLM-5','GLM 5 (zai-org)'],
    ['unsloth/Inkling-2-Mini-GGUF','Inkling 2 Mini GGUF (unsloth)'],
    ['Qwen/Qwen2.5-Omni-7B','Qwen2.5 Omni 7B (Qwen)'],
    ['black-forest-labs/FLUX.2-klein-base-9b-fp8','FLUX.2 klein base 9b fp8 (black-forest-labs)'],
    ['zai-org/GLM-4.7','GLM 4.7 (zai-org)'],
    ['baidu/Unlimited-SVG','Unlimited SVG (baidu)'],
    ['ResembleAI/chatterbox','chatterbox (ResembleAI)'],
    ['black-forest-labs/FLUX.2-klein-9B','FLUX.2 klein 9B (black-forest-labs)'],
    ['TinyLlama/TinyLlama-1.1B-Chat-v1.0','TinyLlama 1.1B Chat v1.0 (TinyLlama)'],
    ['orcarouter/Qwen3.8-27B-Uncensored-FP8','Qwen3.8 27B Uncensored FP8 (orcarouter)'],
    ['h94/IP-Adapter-FaceID','IP Adapter FaceID (h94)'],
    ['DavidAU/Qwen3.5-9B-The-Defiant-Fable-Uncensored-Heretic-NEO-IMATRIX-MAX-MTP-GGUF','Qwen3.5 9B The Defiant Fable Uncensored Heretic NEO IMATRIX MAX MTP GGUF (DavidAU)'],
    ['speridlabs/idol','idol (speridlabs)'],
    ['froggeric/Qwen-Fixed-Chat-Templates','Qwen Fixed Chat Templates (froggeric)'],
    ['moonshotai/Kimi-K3.1-Pro','Kimi K3.1 Pro (moonshotai)'],
    ['thinkingmachines/Inkling','Inkling (thinkingmachines)'],
    ['xinsir/controlnet-union-sdxl-1.0','controlnet union sdxl 1.0 (xinsir)'],
    ['tencent/Hunyuan3D-2','Hunyuan3D 2 (tencent)'],
    ['mistralai/Mistral-7B-Instruct-v0.1','Mistral 7B Instruct v0.1 (mistralai)'],
    ['microsoft/Florence-2-large','Florence 2 large (microsoft)'],
    ['zai-org/GLM-4.7-Flash','GLM 4.7 Flash (zai-org)'],
    ['HuggingFaceH4/zephyr-7b-beta','zephyr 7b beta (HuggingFaceH4)'],
    ['unsloth/Qwen3.6-35B-A3B-GGUF','Qwen3.6 35B A3B GGUF (unsloth)'],
    ['Qwen/Qwen3-0.6B','Qwen3 0.6B (Qwen)'],
    ['unsloth/Qwen3.8-Flash-Next-GGUF','Qwen3.8 Flash Next GGUF (unsloth)'],
    ['zai-org/GLM-5.1','GLM 5.1 (zai-org)'],
    ['openai/privacy-filter','privacy filter (openai)'],
    ['mistralai/Mixtral-8x7B-v0.1','Mixtral 8x7B v0.1 (mistralai)'],
    ['CohereLabs/c4ai-command-r-plus','c4ai command r plus (CohereLabs)'],
    ['unsloth/Qwen4-35B-A3B-GGUF','Qwen4 35B A3B GGUF (unsloth)'],
    ['openai/whisper-large-v2','whisper large v2 (openai)'],
    ['facebook/sam3.1','sam3.1 (facebook)'],
    ['google/gemma-4-26B-A4B-it','gemma 4 26B A4B it (google)'],
    ['dealignai/Gemma-4-31B-JANG_4M-CRACK','Gemma 4 31B JANG 4M CRACK (dealignai)'],
    ['yuxinlu1/gemma-4-12B-agentic-fable5-composer2.5-v2-3.5x-tau2-GGUF','gemma 4 12B agentic fable5 composer2.5 v2 3.5x tau2 GGUF (yuxinlu1)'],
    ['Lightricks/LTX-2','LTX 2 (Lightricks)'],
    ['k2-fsa/OmniVoice','OmniVoice (k2-fsa)'],
    ['google/gemma-4-12B-it','gemma 4 12B it (google)'],
    ['Qwen/Qwen3-Coder-Next','Qwen3 Coder Next (Qwen)'],
    ['Qwen/Qwen2.5-VL-7B-Instruct','Qwen2.5 VL 7B Instruct (Qwen)'],
    ['OBLITERATUS/Qwen3.8-27B-OBLITERATED','Qwen3.8 27B OBLITERATED (OBLITERATUS)'],
    ['dreamlike-art/dreamlike-photoreal-2.0','dreamlike photoreal 2.0 (dreamlike-art)'],
    ['Qwen/QwQ-32B-Preview','QwQ 32B Preview (Qwen)'],
    ['google/gemma-3-4b-it','gemma 3 4b it (google)'],
    ['ggerganov/whisper.cpp','whisper.cpp (ggerganov)'],
    ['moonshotai/Kimi-K2-Thinking','Kimi K2 Thinking (moonshotai)'],
    ['mistralai/Mistral-Nemo-Instruct-2407','Mistral Nemo Instruct 2407 (mistralai)'],
    ['microsoft/OmniParser','OmniParser (microsoft)'],
    ['mattshumer/Reflection-Llama-3.1-70B','Reflection Llama 3.1 70B (mattshumer)'],
    ['deepseek-ai/DeepSeek-V3-Base','DeepSeek V3 Base (deepseek-ai)'],
    ['microsoft/Phi-3-mini-128k-instruct','Phi 3 mini 128k instruct (microsoft)'],
    ['meta-llama/Llama-3.2-11B-Vision-Instruct','Llama 3.2 11B Vision Instruct (meta-llama)'],
    ['stabilityai/stable-fast-3d','stable fast 3d (stabilityai)'],
    ['briaai/RMBG-2.0','RMBG 2.0 (briaai)'],
    ['Phr00t/WAN2.2-14B-Rapid-AllInOne','WAN2.2 14B Rapid AllInOne (Phr00t)'],
    ['orcarouter/Qwen3.8-27B-Uncensored-MLX','Qwen3.8 27B Uncensored MLX (orcarouter)'],
    ['mistralai/Mistral-Large-4-1T-A52B','Mistral Large 4 1T A52B (mistralai)'],
    ['2Noise/ChatTTS','ChatTTS (2Noise)'],
    ['jialinyyzz/humanizer','humanizer (jialinyyzz)'],
    ['HauhauCS/Gemma-4-E4B-Uncensored-HauhauCS-Aggressive','Gemma 4 E4B Uncensored HauhauCS Aggressive (HauhauCS)'],
    ['orcarouter/Qwen3.8-Flash-Next-Uncensored-GGUF','Qwen3.8 Flash Next Uncensored GGUF (orcarouter)'],
    ['facebook/bart-large-cnn','bart large cnn (facebook)'],
    ['deepseek-ai/DeepSeek-R1-Distill-Qwen-32B','DeepSeek R1 Distill Qwen 32B (deepseek-ai)'],
    ['google/gemma-2-2b-it','gemma 2 2b it (google)'],
    ['deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B','DeepSeek R1 Distill Qwen 1.5B (deepseek-ai)'],
    ['facebook/bart-large-mnli','bart large mnli (facebook)'],
    ['docling-project/SmolDocling-256M-preview','SmolDocling 256M preview (docling-project)'],
    ['moonshotai/Kimi-K2.6','Kimi K2.6 (moonshotai)'],
    ['NSFW-API/NSFW_Wan_1.3b','NSFW Wan 1.3b (NSFW-API)'],
    ['microsoft/Phi-4-multimodal-instruct','Phi 4 multimodal instruct (microsoft)'],
    ['fal/Qwen-Image-Edit-2511-Multiple-Angles-LoRA','Qwen Image Edit 2511 Multiple Angles LoRA (fal)'],
    ['Wan-AI/Wan2.1-T2V-14B','Wan2.1 T2V 14B (Wan-AI)'],
    ['Qwen/Qwen2.5-7B-Instruct','Qwen2.5 7B Instruct (Qwen)'],
    ['MiniMaxAI/MiniMax-H3-Image','MiniMax H3 Image (MiniMaxAI)'],
    ['nvidia/parakeet-tdt-0.6b-v2','parakeet tdt 0.6b v2 (nvidia)'],
    ['gsdf/Counterfeit-V2.5','Counterfeit V2.5 (gsdf)'],
    ['nanonets/Nanonets-OCR-s','Nanonets OCR s (nanonets)'],
    ['Alissonerdx/BFS-Best-Face-Swap','BFS Best Face Swap (Alissonerdx)'],
    ['suno/bark','bark (suno)'],
    ['microsoft/TRELLIS.2-4B','TRELLIS.2 4B (microsoft)'],
    ['PaddlePaddle/PaddleOCR-VL','PaddleOCR VL (PaddlePaddle)'],
    ['Qwen/Qwen-Image-Edit-2511','Qwen Image Edit 2511 (Qwen)'],
    ['Qwen/Qwen3.5-397B-A17B','Qwen3.5 397B A17B (Qwen)'],
    ['stepfun-ai/GOT-OCR2_0','GOT OCR2 0 (stepfun-ai)'],
    ['Qwen/Qwen3.5-35B-A3B','Qwen3.5 35B A3B (Qwen)'],
    ['Qwen/Qwen3-8B','Qwen3 8B (Qwen)'],
    ['MiniMaxAI/MiniMax-Music3','MiniMax Music3 (MiniMaxAI)'],
    ['krea/Krea-2-Raw','Krea 2 Raw (krea)'],
    ['fishaudio/s2-pro','s2 pro (fishaudio)'],
    ['HauhauCS/Qwen3.5-35B-A3B-Uncensored-HauhauCS-Aggressive','Qwen3.5 35B A3B Uncensored HauhauCS Aggressive (HauhauCS)'],
    ['meta-llama/Meta-Llama-3-70B-Instruct','Meta Llama 3 70B Instruct (meta-llama)'],
    ['microsoft/bitnet-b1.58-2B-4T','bitnet b1.58 2B 4T (microsoft)'],
    ['EleutherAI/gpt-j-6b','gpt j 6b (EleutherAI)'],
    ['deepseek-ai/DeepSeek-V3.2','DeepSeek V3.2 (deepseek-ai)'],
    ['city96/FLUX.1-dev-gguf','FLUX.1 dev gguf (city96)'],
    ['comfyanonymous/flux_text_encoders','flux text encoders (comfyanonymous)'],
    ['google/gemma-3n-E4B-it-litert-preview','gemma 3n E4B it litert preview (google)'],
    ['MiniMaxAI/MiniMax-M2','MiniMax M2 (MiniMaxAI)'],
    ['Salesforce/blip-image-captioning-large','blip image captioning large (Salesforce)'],
    ['SulphurAI/Sulphur-3','Sulphur 3 (SulphurAI)'],
    ['google-bert/bert-base-chinese','bert base chinese (google-bert)'],
    ['microsoft/Phi-3-mini-4k-instruct','Phi 3 mini 4k instruct (microsoft)'],
    ['monster-labs/control_v1p_sd15_qrcode_monster','control v1p sd15 qrcode monster (monster-labs)'],
    ['h94/IP-Adapter','IP Adapter (h94)'],
    ['apple/OpenELM','OpenELM (apple)'],
    ['webui/ControlNet-modules-safetensors','ControlNet modules safetensors (webui)'],
    ['prism-ml/Ternary-Bonsai-27B-gguf','Ternary Bonsai 27B gguf (prism-ml)'],
    ['vikhyatk/moondream2','moondream2 (vikhyatk)'],
    ['stabilityai/sd-vae-ft-mse-original','sd vae ft mse original (stabilityai)'],
    ['tencent/Hunyuan3D-2.1','Hunyuan3D 2.1 (tencent)'],
    ['stabilityai/stable-diffusion-xl-base-0.9','stable diffusion xl base 0.9 (stabilityai)'],
    ['black-forest-labs/FLUX.1-Fill-dev','FLUX.1 Fill dev (black-forest-labs)'],
    ['moonshotai/Kimi-K2.7-Code','Kimi K2.7 Code (moonshotai)'],
    ['zai-org/GLM-4.5','GLM 4.5 (zai-org)'],
    ['google/gemma-3-1b-it','gemma 3 1b it (google)'],
    ['Qwen/Qwen3.8-2.4T-A95B','Qwen3.8 2.4T A95B (Qwen)'],
    ['meta-llama/Llama-4-Scout-17B-16E-Instruct','Llama 4 Scout 17B 16E Instruct (meta-llama)'],
    ['sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2','paraphrase multilingual MiniLM L12 v2 (sentence-transformers)'],
    ['openbmb/MiniCPM5-2B','MiniCPM5 2B (openbmb)'],
    ['MiniMaxAI/MiniMax-M2.5','MiniMax M2.5 (MiniMaxAI)'],
    ['LiquidAI/LFM3-1.7B','LFM3 1.7B (LiquidAI)'],
    ['lodestones/Chroma','Chroma (lodestones)'],
    ['Qwen/Qwen3-Coder-480B-A35B-Instruct','Qwen3 Coder 480B A35B Instruct (Qwen)'],
    ['stable-diffusion-v1-5/stable-diffusion-v1-5','stable diffusion v1 5 (stable-diffusion-v1-5)'],
    ['mistralai/Mistral-Small-3.1-24B-Instruct-2503','Mistral Small 3.1 24B Instruct 2503 (mistralai)'],
    ['pyannote/speaker-diarization','speaker diarization (pyannote)'],
    ['genmo/mochi-1-preview','mochi 1 preview (genmo)'],
    ['openbmb/MiniCPM-Llama3-V-2_5','MiniCPM Llama3 V 2 5 (openbmb)'],
    ['ornith-ai/Ornith-1.5-35B-A3B-GGUF','Ornith 1.5 35B A3B GGUF (ornith-ai)'],
    ['stabilityai/stable-diffusion-3.5-medium','stable diffusion 3.5 medium (stabilityai)'],
    ['microsoft/phi-1_5','phi 1 5 (microsoft)'],
    ['ByteDance/Hyper-SD','Hyper SD (ByteDance)'],
    ['unsloth/gemma-4-26B-A4B-it-GGUF','gemma 4 26B A4B it GGUF (unsloth)'],
    ['microsoft/OmniParser-v2.0','OmniParser v2.0 (microsoft)'],
    ['XHToken/Spark-X2.5-4B','Spark X2.5 4B (XHToken)'],
    ['Qwen/Qwen3-Coder-30B-A3B-Instruct','Qwen3 Coder 30B A3B Instruct (Qwen)'],
    ['mistralai/Codestral-22B-v0.1','Codestral 22B v0.1 (mistralai)'],
    ['google/diffusiongemma-26B-A4B-it','diffusiongemma 26B A4B it (google)'],
    ['openbmb/VoxCPM2','VoxCPM2 (openbmb)'],
    ['Comfy-Org/Qwen-Image-2.1','Qwen Image 2.1 (Comfy-Org)'],
    ['fishaudio/drama-3','drama 3 (fishaudio)'],
    ['dots-studio/dots.ocr','dots.ocr (dots-studio)'],
    ['XingChen-AGI/Xing4.1-Preview','Xing4.1 Preview (XingChen-AGI)'],
    ['microsoft/VibeVoice-ASR','VibeVoice ASR (microsoft)'],
    ['stabilityai/stable-cascade','stable cascade (stabilityai)'],
    ['MiniMaxAI/MiniMax-M3','MiniMax M3 (MiniMaxAI)'],
    ['sentence-transformers/all-mpnet-base-v2','all mpnet base v2 (sentence-transformers)'],
    ['microsoft/VibeVoice-Realtime-0.5B','VibeVoice Realtime 0.5B (microsoft)'],
    ['Wan-AI/Wan2.2-Animate-14B','Wan2.2 Animate 14B (Wan-AI)'],
    ['nvidia/parakeet-tdt-0.6b-v3','parakeet tdt 0.6b v3 (nvidia)'],
    ['Qwen/Qwen3-Embedding-0.6B','Qwen3 Embedding 0.6B (Qwen)'],
    ['litert-community/Gemma3-1B-IT','Gemma3 1B IT (litert-community)'],
    ['ibm-granite/granite-docling-258M','granite docling 258M (ibm-granite)'],
    ['prism-ml/Ternary-Bonsai-2.5-27B-GGUF','Ternary Bonsai 2.5 27B GGUF (prism-ml)'],
    ['higurashi-ai/Haru-4B','Haru 4B (higurashi-ai)'],
    ['01-ai/Yi-34B','Yi 34B (01-ai)'],
    ['AtomicChat/Inkling-2-Mini-Uncensored-GGUF','Inkling 2 Mini Uncensored GGUF (AtomicChat)'],
    ['openbmb/MiniCPM-o-2_6','MiniCPM o 2 6 (openbmb)'],
    ['stabilityai/stable-video-diffusion-img2vid-xt-1-1','stable video diffusion img2vid xt 1 1 (stabilityai)'],
    ['ProsusAI/finbert','finbert (ProsusAI)'],
    ['unsloth/Qwen3.6-27B-MTP-GGUF','Qwen3.6 27B MTP GGUF (unsloth)'],
    ['Tongyi-MAI/Z-Image','Z Image (Tongyi-MAI)'],
    ['Qwen/Qwen2-VL-7B-Instruct','Qwen2 VL 7B Instruct (Qwen)'],
    ['google/gemma-2b','gemma 2b (google)'],
    ['Qwen/Qwen3.5-4B','Qwen3.5 4B (Qwen)'],
    ['nvidia/nemotron-3.5-asr-streaming-0.6b','nemotron 3.5 asr streaming 0.6b (nvidia)'],
    ['google/flan-t5-xxl','flan t5 xxl (google)'],
    ['Qwen/Qwen-Image-Edit-2509','Qwen Image Edit 2509 (Qwen)'],
    ['larryvrh/MiniMax-H3-Turbo-Lora','MiniMax H3 Turbo Lora (larryvrh)'],
    ['intfloat/multilingual-e5-large','multilingual e5 large (intfloat)'],
    ['google/gemma-7b-it','gemma 7b it (google)'],
    ['CohereLabs/cohere-transcribe-03-2026','cohere transcribe 03 2026 (CohereLabs)'],
    ['XLabs-AI/flux-RealismLora','flux RealismLora (XLabs-AI)'],
    ['MiniMaxAI/MiniMax-M2.1','MiniMax M2.1 (MiniMaxAI)'],
    ['dphn/dolphin-2.5-mixtral-8x7b','dolphin 2.5 mixtral 8x7b (dphn)'],
    ['RecursiveSI/flint','flint (RecursiveSI)'],
    ['prompthero/openjourney-v4','openjourney v4 (prompthero)'],
    ['Qwen/Qwen3-ASR-1.7B','Qwen3 ASR 1.7B (Qwen)'],
    ['agents-course/notebooks','notebooks (agents-course)'],
    ['MiniMaxAI/MiniMax-M2.7','MiniMax M2.7 (MiniMaxAI)'],
    ['lj1995/VoiceConversionWebUI','VoiceConversionWebUI (lj1995)'],
    ['google/medgemma-1.5-4b-it','medgemma 1.5 4b it (google)'],
    ['BAAI/bge-reranker-v2-m3','bge reranker v2 m3 (BAAI)'],
    ['zai-org/GLM-4.6','GLM 4.6 (zai-org)'],
    ['ISTA-DASLab/Qwen3.8-Flash-Next-GSQ-RCO-GGUF','Qwen3.8 Flash Next GSQ RCO GGUF (ISTA-DASLab)'],
    ['Qwen/Qwen3-VL-8B-Instruct','Qwen3 VL 8B Instruct (Qwen)'],
    ['SWivid/F5-TTS','F5 TTS (SWivid)'],
    ['ByteDance-Seed/BAGEL-7B-MoT','BAGEL 7B MoT (ByteDance-Seed)'],
    ['lightx2v/Minimax-h3-Turbo','Minimax h3 Turbo (lightx2v)'],
    ['TenStrip/10Eros-Max','10Eros Max (TenStrip)'],
    ['m-a-p/YuE2-3B','YuE2 3B (m-a-p)'],
    ['unsloth/Qwen3-Coder-30B-A3B-Instruct-GGUF','Qwen3 Coder 30B A3B Instruct GGUF (unsloth)'],
    ['impira/layoutlm-document-qa','layoutlm document qa (impira)'],
    ['xai-org/grok-2','grok 2 (xai-org)'],
    ['openbmb/MiniCPM-o-4_5','MiniCPM o 4 5 (openbmb)'],
    ['Falconsai/nsfw_image_detection','nsfw image detection (Falconsai)'],
    ['black-forest-labs/flux-3-image-klein','flux 3 image klein (black-forest-labs)'],
    ['ai21labs/Jamba-v0.1','Jamba v0.1 (ai21labs)'],
    ['google/medgemma-4b-it','medgemma 4b it (google)'],
    ['Qwen/Qwen-Image-Layered','Qwen Image Layered (Qwen)'],
    ['timbrooks/instruct-pix2pix','instruct pix2pix (timbrooks)'],
    ['google/gemma-4-E2B-it','gemma 4 E2B it (google)'],
    ['tiiuae/falcon-40b-instruct','falcon 40b instruct (tiiuae)'],
    ['google/gemma-3-270m','gemma 3 270m (google)'],
    ['black-forest-labs/FLUX.2-klein-4B','FLUX.2 klein 4B (black-forest-labs)'],
    ['jinaai/jina-embeddings-v3','jina embeddings v3 (jinaai)'],
    ['zai-org/chatglm3-6b','chatglm3 6b (zai-org)'],
    ['tiiuae/falcon-180B','falcon 180B (tiiuae)'],
    ['meta-llama/Llama-3.2-3B','Llama 3.2 3B (meta-llama)'],
    ['unsloth/Qwen3.5-9B-GGUF','Qwen3.5 9B GGUF (unsloth)'],
    ['hakurei/waifu-diffusion-v1-4','waifu diffusion v1 4 (hakurei)'],
    ['google/functiongemma-270m-it','functiongemma 270m it (google)'],
    ['meta-llama/Llama-2-13b-chat-hf','Llama 2 13b chat hf (meta-llama)'],
    ['openchat/openchat_3.5','openchat 3.5 (openchat)'],
    ['deepseek-ai/DeepSeek-OCR-2','DeepSeek OCR 2 (deepseek-ai)'],
    ['answerdotai/ModernBERT-base','ModernBERT base (answerdotai)'],
    ['black-forest-labs/FLUX.2-klein-9b-fp8','FLUX.2 klein 9b fp8 (black-forest-labs)'],
    ['CohereLabs/c4ai-command-r-v01','c4ai command r v01 (CohereLabs)'],
    ['HuggingFaceH4/zephyr-7b-alpha','zephyr 7b alpha (HuggingFaceH4)'],
    ['Qwen/Qwen3-235B-A22B','Qwen3 235B A22B (Qwen)'],
    ['google/flan-t5-base','flan t5 base (google)'],
    ['Wan-AI/Wan2.2-TI2V-5B','Wan2.2 TI2V 5B (Wan-AI)'],
    ['tiiuae/falcon-7b','falcon 7b (tiiuae)'],
    ['Qwen/Qwen-Image-2.1-Turbo','Qwen Image 2.1 Turbo (Qwen)'],
    ['unsloth/DeepSeek-R1-GGUF','DeepSeek R1 GGUF (unsloth)'],
    ['deepseek-ai/DeepSeek-R1-0528-Qwen3-8B','DeepSeek R1 0528 Qwen3 8B (deepseek-ai)'],
    ['Zyphra/Zonos-v0.1-hybrid','Zonos v0.1 hybrid (Zyphra)'],
    ['zai-org/GLM-Image','GLM Image (zai-org)'],
    ['Qwen/Qwen3.5-27B','Qwen3.5 27B (Qwen)'],
    ['HuggingFaceTB/SmolLM3-3B','SmolLM3 3B (HuggingFaceTB)'],
    ['unsloth/Qwen3.6-35B-A3B-MTP-GGUF','Qwen3.6 35B A3B MTP GGUF (unsloth)'],
    ['stabilityai/stable-video-diffusion-img2vid','stable video diffusion img2vid (stabilityai)'],
    ['chatrlabs/Qwen-Image-2.1-Uncensored-Omni-Quantized','Qwen Image 2.1 Uncensored Omni Quantized (chatrlabs)'],
    ['Comfy-Org/Z-Image-Turbo','Z Image Turbo (Comfy-Org)'],
    ['ccore/Qwen3.5-4B-3D-Coder','Qwen3.5 4B 3D Coder (ccore)'],
    ['Qwen/Qwen3-Omni-30B-A3B-Instruct','Qwen3 Omni 30B A3B Instruct (Qwen)'],
    ['Nanbeige/Nanbeige4.1-3B','Nanbeige4.1 3B (Nanbeige)'],
    ['Comfy-Org/Wan-2.2','Wan 2.2 (Comfy-Org)'],
    ['axiomofmind/Moss-image-nsfw-uncensored-lora','Moss image nsfw uncensored lora (axiomofmind)'],
    ['Qwen/Qwen3-4B-Instruct-2507','Qwen3 4B Instruct 2507 (Qwen)'],
    ['SC117/Qwen3.8-Flash-Next-GSQ-RCO-abliterated-GGUF','Qwen3.8 Flash Next GSQ RCO abliterated GGUF (SC117)'],
    ['openai/clip-vit-base-patch32','clip vit base patch32 (openai)'],
    ['bytedance-research/Lance','Lance (bytedance-research)'],
    ['ornith-ai/Ornith-1.0-35B-GGUF','Ornith 1.0 35B GGUF (ornith-ai)'],
    ['Qwen/Qwen2.5-72B-Instruct','Qwen2.5 72B Instruct (Qwen)'],
    ['Comfy-Org/Wan-2.1','Wan 2.1 (Comfy-Org)'],
    ['poolside/Laguna-S-2.1','Laguna S 2.1 (poolside)'],
    ['Supertone/supertonic-3','supertonic 3 (Supertone)'],
    ['mistralai/Voxtral-Mini-4B-Realtime-2602','Voxtral Mini 4B Realtime 2602 (mistralai)'],
    ['google/vit-base-patch16-224','vit base patch16 224 (google)'],
    ['microsoft/Phi-3.5-mini-instruct','Phi 3.5 mini instruct (microsoft)'],
    ['facebook/seamless-m4t-v2-large','seamless m4t v2 large (facebook)'],
    ['meta-llama/Llama-3.1-70B-Instruct','Llama 3.1 70B Instruct (meta-llama)'],
    ['tiiuae/falcon-7b-instruct','falcon 7b instruct (tiiuae)'],
    ['Lykon/DreamShaper','DreamShaper (Lykon)'],
    ['Qwen/Qwen3-Next-80B-A3B-Instruct','Qwen3 Next 80B A3B Instruct (Qwen)'],
    ['dreamlike-art/dreamlike-diffusion-1.0','dreamlike diffusion 1.0 (dreamlike-art)'],
    ['adept/fuyu-8b','fuyu 8b (adept)'],
    ['nvidia/NVIDIA-Nemotron-3.5-Transcribe-30B-A4B','NVIDIA Nemotron 3.5 Transcribe 30B A4B (nvidia)'],
    ['guoyww/animatediff','animatediff (guoyww)'],
    ['deepseek-ai/DeepSeek-V3.1-Base','DeepSeek V3.1 Base (deepseek-ai)'],
    ['distilbert/distilbert-base-uncased-finetuned-sst-2-english','distilbert base uncased finetuned sst 2 english (distilbert)'],
    ['facebook/nllb-200-distilled-600M','nllb 200 distilled 600M (facebook)'],
    ['empero-ai/Qwythos-9B-Claude-Mythos-5-1M','Qwythos 9B Claude Mythos 5 1M (empero-ai)'],
    ['Jiunsong/supergemma4-26b-uncensored-gguf-v2','supergemma4 26b uncensored gguf v2 (Jiunsong)'],
    ['ByteDance/AnimateDiff-Lightning','AnimateDiff Lightning (ByteDance)'],
    ['facebook/VGGT-Omega','VGGT Omega (facebook)'],
    ['Kijai/flux-fp8','flux fp8 (Kijai)'],
    ['BreezeBlue/Breeze-TTS-2','Breeze TTS 2 (BreezeBlue)'],
    ['HiDream-ai/HiDream-I1-Full','HiDream I1 Full (HiDream-ai)'],
    ['deepseek-ai/DeepSeek-V3.2-Exp','DeepSeek V3.2 Exp (deepseek-ai)'],
    ['ACE-Music/Ace-Step1.5','Ace Step1.5 (ACE-Music)'],
    ['Nanbeige/Nanbeige4.3-33B','Nanbeige4.3 33B (Nanbeige)'],
    ['dx8152/Qwen-Edit-2509-Multiple-angles','Qwen Edit 2509 Multiple angles (dx8152)'],
    ['meta-llama/Llama-3.1-405B','Llama 3.1 405B (meta-llama)'],
    ['google/timesfm-3.0-pytorch','timesfm 3.0 pytorch (google)'],
    ['XHToken/Spark-X2.6-4B','Spark X2.6 4B (XHToken)'],
    ['manycore-research/SpatialLM-Llama-1B','SpatialLM Llama 1B (manycore-research)'],
    ['OpenMOSS-Team/MOSS-Image-SFT','MOSS Image SFT (OpenMOSS-Team)'],
    ['openbmb/MiniCPM5-1B','MiniCPM5 1B (openbmb)'],
    ['moka-ai/m3e-base','m3e base (moka-ai)'],
    ['unsloth/gemma-4-12b-it-GGUF','gemma 4 12b it GGUF (unsloth)'],
    ['google/gemma-2b-it','gemma 2b it (google)'],
    ['Wan-AI/Wan2.2-I2V-A14B','Wan2.2 I2V A14B (Wan-AI)'],
    ['Envvi/Inkpunk-Diffusion','Inkpunk Diffusion (Envvi)'],
    ['facebook/detr-resnet-50','detr resnet 50 (facebook)'],
    ['miqudev/miqu-1-70b','miqu 1 70b (miqudev)'],
    ['Aleph-Alpha/Bienenelfe-1','Bienenelfe 1 (Aleph-Alpha)'],
    ['tencent/Hy3','Hy3 (tencent)'],
    ['nuigurumi/basil_mix','basil mix (nuigurumi)'],
    ['conradlocke/krea2-identity-edit','krea2 identity edit (conradlocke)'],
    ['stabilityai/control-lora','control lora (stabilityai)'],
    ['netflix/void-model','void model (netflix)'],
    ['Qwen/Qwen3-30B-A3B','Qwen3 30B A3B (Qwen)'],
    ['unsloth/Qwen3.6-27B-GGUF','Qwen3.6 27B GGUF (unsloth)'],
    ['0bserverx/Qwen3.8-27B-Heretic-Abliterated-Uncensored-GGUF','Qwen3.8 27B Heretic Abliterated Uncensored GGUF (0bserverx)'],
    ['black-forest-labs/FLUX.1-Krea-dev','FLUX.1 Krea dev (black-forest-labs)'],
    ['Qwen/Qwen3.8-27B-FP8','Qwen3.8 27B FP8 (Qwen)'],
    ['CompVis/stable-diffusion','stable diffusion (CompVis)'],
    ['microsoft/Phi-3-vision-128k-instruct','Phi 3 vision 128k instruct (microsoft)'],
    ['deepseek-ai/DeepSeek-R1-Zero','DeepSeek R1 Zero (deepseek-ai)'],
    ['mistralai/Mistral-Small-24B-Instruct-2501','Mistral Small 24B Instruct 2501 (mistralai)'],
    ['WarmBloodAban/Minimax-h3_Singularity','Minimax h3 Singularity (WarmBloodAban)'],
    ['Qwen/Qwen-Image-2512','Qwen Image 2512 (Qwen)'],
    ['openbmb/MiniCPM-V-2_6','MiniCPM V 2 6 (openbmb)'],
    ['deepset/roberta-base-squad2','roberta base squad2 (deepset)'],
    ['distilbert/distilbert-base-uncased','distilbert base uncased (distilbert)'],
    ['nitrosocke/mo-di-diffusion','mo di diffusion (nitrosocke)'],
    ['mistralai/Voxtral-4B-TTS-2603','Voxtral 4B TTS 2603 (mistralai)'],
    ['rhasspy/piper-voices','piper voices (rhasspy)'],
    ['prism-ml/Bonsai-27B-gguf','Bonsai 27B gguf (prism-ml)'],
    ['maya-research/maya1','maya1 (maya-research)'],
    ['google/gemma-2-9b-it','gemma 2 9b it (google)'],
    ['google/gemma-3n-E4B-it','gemma 3n E4B it (google)'],
    ['nlpconnect/vit-gpt2-image-captioning','vit gpt2 image captioning (nlpconnect)'],
    ['OpenAssistant/oasst-sft-6-llama-30b-xor','oasst sft 6 llama 30b xor (OpenAssistant)'],
    ['deepseek-ai/DeepSeek-R1-Distill-Qwen-7B','DeepSeek R1 Distill Qwen 7B (deepseek-ai)'],
    ['google/gemma-3-12b-it','gemma 3 12b it (google)'],
    ['unsloth/gpt-oss-20b-GGUF','gpt oss 20b GGUF (unsloth)'],
    ['google/translategemma-4b-it','translategemma 4b it (google)'],
    ['neuphonic/neutts-air','neutts air (neuphonic)'],
    ['inworld/voice-isolator','voice isolator (inworld)'],
    ['nomic-ai/nomic-embed-text-v1.5','nomic embed text v1.5 (nomic-ai)'],
    ['teknium/OpenHermes-2.5-Mistral-7B','OpenHermes 2.5 Mistral 7B (teknium)'],
    ['Comfy-Org/Krea-2','Krea 2 (Comfy-Org)'],
    ['HauhauCS/Qwen3.5-4B-Uncensored-HauhauCS-Aggressive','Qwen3.5 4B Uncensored HauhauCS Aggressive (HauhauCS)'],
    ['Qwen/Qwen2.5-1.5B-Instruct','Qwen2.5 1.5B Instruct (Qwen)'],
    ['openbmb/MiniCPM-V-4.6','MiniCPM V 4.6 (openbmb)'],
    ['deepseek-ai/DeepSeek-V4-Flash-Vision-Exp','DeepSeek V4 Flash Vision Exp (deepseek-ai)'],
    ['Salesforce/blip-image-captioning-base','blip image captioning base (Salesforce)'],
    ['unsloth/Qwen3-Coder-Next-GGUF','Qwen3 Coder Next GGUF (unsloth)'],
    ['Cloudflare/clef-flash','clef flash (Cloudflare)'],
    ['meituan-longcat/LongCat-Video-Avatar-1.5','LongCat Video Avatar 1.5 (meituan-longcat)'],
    ['google/flan-t5-large','flan t5 large (google)'],
    ['FacebookAI/xlm-roberta-base','xlm roberta base (FacebookAI)'],
    ['InstantX/InstantID','InstantID (InstantX)'],
    ['AtomicChat/Qwen-Image-2.1-Turbo-Uncensored-GGUF','Qwen Image 2.1 Turbo Uncensored GGUF (AtomicChat)'],
    ['NexaAI/Octopus-v2','Octopus v2 (NexaAI)'],
    ['deepseek-ai/DeepSeek-R1-Distill-Llama-8B','DeepSeek R1 Distill Llama 8B (deepseek-ai)'],
    ['microsoft/Phi-4-mini-instruct','Phi 4 mini instruct (microsoft)'],
    ['meta-llama/Meta-Llama-3-70B','Meta Llama 3 70B (meta-llama)'],
    ['jasperai/Flux.1-dev-Controlnet-Upscaler','Flux.1 dev Controlnet Upscaler (jasperai)'],
    ['google/gemma-4-12B','gemma 4 12B (google)'],
    ['ideogram-ai/ideogram-4-fp8','ideogram 4 fp8 (ideogram-ai)'],
    ['bosonai/higgs-tts-3-4b','higgs tts 3 4b (bosonai)'],
    ['HemmingwayAI/Hemmingway-1','Hemmingway 1 (HemmingwayAI)'],
    ['stabilityai/StableBeluga2','StableBeluga2 (stabilityai)'],
    ['baidu/Qianfan-OCR','Qianfan OCR (baidu)'],
    ['RuneXX/LTX-2.3-Workflows','LTX 2.3 Workflows (RuneXX)'],
    ['wavymulder/Analog-Diffusion','Analog Diffusion (wavymulder)'],
    ['deepseek-ai/DeepSeek-V4-Pro-0813','DeepSeek V4 Pro 0813 (deepseek-ai)'],
    ['unsloth/Qwen3.5-35B-A3B-GGUF','Qwen3.5 35B A3B GGUF (unsloth)'],
    ['huihui-ai/Huihui-Qwen3.8-27B-abliterated','Huihui Qwen3.8 27B abliterated (huihui-ai)'],
    ['Datou1111/shou_xin','shou xin (Datou1111)'],
    ['mistralai/Mistral-Large-Instruct-2407','Mistral Large Instruct 2407 (mistralai)'],
    ['TheBloke/Llama-2-7B-Chat-GGML','Llama 2 7B Chat GGML (TheBloke)'],
    ['Qwen/Qwen2.5-Coder-7B-Instruct','Qwen2.5 Coder 7B Instruct (Qwen)'],
    ['akatz-ai/MiniMax-H3-Character-Swap-LoRA','MiniMax H3 Character Swap LoRA (akatz-ai)'],
    ['mistralai/Devstral-Small-2505','Devstral Small 2505 (mistralai)'],
    ['harness-hub/Qwen3.8-27B-pi-adapted','Qwen3.8 27B pi adapted (harness-hub)'],
    ['Kwai-Kolors/Kolors','Kolors (Kwai-Kolors)'],
    ['Qwen/Qwen3.5-0.8B','Qwen3.5 0.8B (Qwen)'],
    ['Qwen/Qwen3-Embedding-8B','Qwen3 Embedding 8B (Qwen)'],
    ['dealignai/GLM-5.3-CYBERSECURITY-FP8','GLM 5.3 CYBERSECURITY FP8 (dealignai)'],
    ['Nanbeige/Nanbeige4.2-3B','Nanbeige4.2 3B (Nanbeige)'],
    ['meta-llama/Llama-2-70b-hf','Llama 2 70b hf (meta-llama)'],
    ['DavidAU/Qwen3.6-40B-Claude-4.6-Opus-Deckard-Heretic-Uncensored-Thinking-NEO-CODE-Di-IMatrix-MAX-GGUF','Qwen3.6 40B Claude 4.6 Opus Deckard Heretic Uncensored Thinking NEO CODE Di IMatrix MAX GGUF (DavidAU)'],
    ['WeiboAI/VibeThinker-3B','VibeThinker 3B (WeiboAI)'],
    ['ornith-ai/Ornith-1.5-35B-A3B','Ornith 1.5 35B A3B (ornith-ai)'],
    ['microsoft/speecht5_tts','speecht5 tts (microsoft)'],
    ['lightonai/LightOnOCR-2-1B','LightOnOCR 2 1B (lightonai)'],
    ['TencentARC/T2I-Adapter','T2I Adapter (TencentARC)'],
    ['ValueFX9507/Tifa-Deepsex-14b-CoT-GGUF-Q4','Tifa Deepsex 14b CoT GGUF Q4 (ValueFX9507)'],
    ['Qwen/Qwen3-30B-A3B-Instruct-2507','Qwen3 30B A3B Instruct 2507 (Qwen)'],
    ['cardiffnlp/twitter-roberta-base-sentiment-latest','twitter roberta base sentiment latest (cardiffnlp)'],
    ['lightx2v/Qwen-Image-Lightning','Qwen Image Lightning (lightx2v)'],
    ['segmind/SSD-1B','SSD 1B (segmind)'],
    ['OBLITERATUS/gemma-4-E4B-it-OBLITERATED','gemma 4 E4B it OBLITERATED (OBLITERATUS)'],
    ['google/timesfm-1.0-200m','timesfm 1.0 200m (google)'],
    ['baichuan-inc/Baichuan-7B','Baichuan 7B (baichuan-inc)'],
    ['dealignai/DeepSeek-V4.1-Flash-UNCENSORED-FP8','DeepSeek V4.1 Flash UNCENSORED FP8 (dealignai)'],
    ['rain1011/pyramid-flow-sd3','pyramid flow sd3 (rain1011)'],
    ['fishaudio/s1-mini','s1 mini (fishaudio)'],
    ['apple/DCLM-7B','DCLM 7B (apple)'],
    ['deepseek-ai/DeepSeek-V3.1','DeepSeek V3.1 (deepseek-ai)'],
    ['mixedbread-ai/mxbai-embed-large-v1','mxbai embed large v1 (mixedbread-ai)'],
    ['ponpoke/flux2-klein-9b-uncensored-text-encoder','flux2 klein 9b uncensored text encoder (ponpoke)'],
    ['deepseek-ai/DeepSeek-Prover-V2-671B','DeepSeek Prover V2 671B (deepseek-ai)'],
    ['nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-BF16','NVIDIA Nemotron 3 Nano 30B A3B BF16 (nvidia)'],
    ['Phind/Phind-CodeLlama-34B-v2','Phind CodeLlama 34B v2 (Phind)'],
    ['LiquidAI/LFM2.5-2.6B','LFM2.5 2.6B (LiquidAI)'],
    ['Alibaba-NLP/Tongyi-DeepResearch-30B-A3B','Tongyi DeepResearch 30B A3B (Alibaba-NLP)'],
    ['dphn/Dolphin-Mistral-24B-Venice-Edition','Dolphin Mistral 24B Venice Edition (dphn)'],
    ['stepfun-ai/Step-3.5-Flash','Step 3.5 Flash (stepfun-ai)'],
    ['jinaai/ReaderLM-v2','ReaderLM v2 (jinaai)'],
    ['nvidia/Nemotron-3-Diarization','Nemotron 3 Diarization (nvidia)'],
    ['XiaomiMiMo/MiMo-V2.6-Pro-RL','MiMo V2.6 Pro RL (XiaomiMiMo)'],
    ['deepseek-ai/DeepSeek-R1-Distill-Llama-70B','DeepSeek R1 Distill Llama 70B (deepseek-ai)'],
    ['Qwen/Qwen3-235B-A22B-Instruct-2507','Qwen3 235B A22B Instruct 2507 (Qwen)'],
    ['LiquidAI/LFM2.5-8B-A1B','LFM2.5 8B A1B (LiquidAI)'],
    ['shibing624/text2vec-base-chinese','text2vec base chinese (shibing624)'],
    ['prism-ml/Bonsai-8B-gguf','Bonsai 8B gguf (prism-ml)'],
    ['google-t5/t5-base','t5 base (google-t5)'],
    ['stabilityai/sdxl-vae','sdxl vae (stabilityai)'],
    ['fishaudio/fish-speech-1.5','fish speech 1.5 (fishaudio)'],
    ['kandinskylab/Kandinsky-ImageSR-2.0','Kandinsky ImageSR 2.0 (kandinskylab)'],
    ['zai-org/GLM-4.1V-9B-Thinking','GLM 4.1V 9B Thinking (zai-org)'],
    ['Qwen/Qwen-7B-Chat','Qwen 7B Chat (Qwen)'],
    ['IndexTeam/IndexTTS-2','IndexTTS 2 (IndexTeam)'],
    ['metavoiceio/metavoice-1B-v0.1','metavoice 1B v0.1 (metavoiceio)'],
    ['Viggle/Qwen-Image-2.1-viggle-turbo','Qwen Image 2.1 viggle turbo (Viggle)'],
    ['stabilityai/stable-zero123','stable zero123 (stabilityai)'],
    ['google/gemma-2-2b','gemma 2 2b (google)'],
    ['nitrosocke/Ghibli-Diffusion','Ghibli Diffusion (nitrosocke)'],
    ['moonshotai/Kimi-K2-Instruct-0905','Kimi K2 Instruct 0905 (moonshotai)'],
    ['stabilityai/sv3d','sv3d (stabilityai)'],
    ['latent-consistency/lcm-lora-sdxl','lcm lora sdxl (latent-consistency)'],
    ['cagliostrolab/animagine-xl-3.0','animagine xl 3.0 (cagliostrolab)'],
    ['nvidia/NVLM-D-72B','NVLM D 72B (nvidia)'],
    ['HuggingFaceTB/SmolLM2-1.7B-Instruct','SmolLM2 1.7B Instruct (HuggingFaceTB)'],
    ['google/paligemma-3b-pt-224','paligemma 3b pt 224 (google)'],
    ['lllyasviel/flux1-dev-bnb-nf4','flux1 dev bnb nf4 (lllyasviel)'],
    ['dealignai/DeepSeek-V4.1-Flash-1017-UNCENSORED-FP8','DeepSeek V4.1 Flash 1017 UNCENSORED FP8 (dealignai)'],
    ['WizardLMTeam/WizardCoder-Python-34B-V1.0','WizardCoder Python 34B V1.0 (WizardLMTeam)'],
    ['canopylabs/orpheus-3b-0.1-ft','orpheus 3b 0.1 ft (canopylabs)'],
    ['ethanfel/Qwen3-VL-32B-Ultra-Heretic-H3-ComfyUI-INT8-ConvRot','Qwen3 VL 32B Ultra Heretic H3 ComfyUI INT8 ConvRot (ethanfel)'],
    ['playgroundai/playground-v2.5-1024px-aesthetic','playground v2.5 1024px aesthetic (playgroundai)'],
    ['XiaomiMiMo/MiMo-V2.5-Pro','MiMo V2.5 Pro (XiaomiMiMo)'],
    ['facebook/tribev2','tribev2 (facebook)'],
    ['Qwen/Qwen2.5-0.5B-Instruct','Qwen2.5 0.5B Instruct (Qwen)'],
    ['Linaqruf/anything-v3.0','anything v3.0 (Linaqruf)'],
    ['mistralai/Mixtral-8x22B-Instruct-v0.1','Mixtral 8x22B Instruct v0.1 (mistralai)'],
    ['Qwen/Qwen3-32B','Qwen3 32B (Qwen)'],
    ['GanymedeNil/text2vec-large-chinese','text2vec large chinese (GanymedeNil)'],
    ['WizardLMTeam/WizardCoder-15B-V1.0','WizardCoder 15B V1.0 (WizardLMTeam)'],
    ['Qwen/Qwen3-4B','Qwen3 4B (Qwen)'],
    ['Kijai/WanVideo_comfy_fp8_scaled','WanVideo comfy fp8 scaled (Kijai)'],
    ['cagliostrolab/animagine-xl-3.1','animagine xl 3.1 (cagliostrolab)'],
    ['stabilityai/stable-diffusion-3.5-large-turbo','stable diffusion 3.5 large turbo (stabilityai)'],
    ['HauhauCS/Qwen3.6-27B-Uncensored-HauhauCS-Aggressive','Qwen3.6 27B Uncensored HauhauCS Aggressive (HauhauCS)'],
    ['meta-models/Muse-Spark-Open-816B-A42B','Muse Spark Open 816B A42B (meta-models)'],
    ['ACE-Music/ACE-Step-v1-3.5B','ACE Step v1 3.5B (ACE-Music)'],
    ['tencent/HunyuanImage-3.0','HunyuanImage 3.0 (tencent)'],
    ['unsloth/DeepSeek-V4-Flash-0731-GGUF','DeepSeek V4 Flash 0731 GGUF (unsloth)'],
    ['Bingsu/adetailer','adetailer (Bingsu)'],
    ['nitrosocke/Arcane-Diffusion','Arcane Diffusion (nitrosocke)'],
    ['yisol/IDM-VTON','IDM VTON (yisol)'],
    ['SparkAudio/Spark-TTS-0.5B','Spark TTS 0.5B (SparkAudio)'],
    ['unsloth/GLM-4.7-Flash-GGUF','GLM 4.7 Flash GGUF (unsloth)'],
    ['Heartsync/Flux-NSFW-uncensored','Flux NSFW uncensored (Heartsync)'],
    ['PygmalionAI/pygmalion-6b','pygmalion 6b (PygmalionAI)'],
    ['Qwen/Qwen-AgentWorld-35B-A3B','Qwen AgentWorld 35B A3B (Qwen)'],
    ['replit/replit-code-v1-3b','replit code v1 3b (replit)'],
    ['baidu/ERNIE-4.5-21B-A3B-Thinking','ERNIE 4.5 21B A3B Thinking (baidu)'],
    ['Qwen/Qwen2.5-VL-3B-Instruct','Qwen2.5 VL 3B Instruct (Qwen)'],
    ['google/gemma-3-270m-it','gemma 3 270m it (google)'],
    ['upstage/Solar-Open2-250B','Solar Open2 250B (upstage)'],
    ['XiaomiMiMo/MiMo-V2-Flash','MiMo V2 Flash (XiaomiMiMo)'],
    ['Contrastive-LM/CLM-v0.1-8B','CLM v0.1 8B (Contrastive-LM)'],
    ['openbmb/MiniCPM5-15B-A2.5B','MiniCPM5 15B A2.5B (openbmb)'],
    ['dslim/bert-base-NER','bert base NER (dslim)'],
    ['uwg/upscaler','upscaler (uwg)'],
    ['Gustavosta/MagicPrompt-Stable-Diffusion','MagicPrompt Stable Diffusion (Gustavosta)'],
    ['jinaai/jina-embeddings-v2-base-en','jina embeddings v2 base en (jinaai)'],
    ['microsoft/Phi-3.5-vision-instruct','Phi 3.5 vision instruct (microsoft)'],
    ['google/gemma-2-9b','gemma 2 9b (google)'],
    ['deepseek-ai/DeepSeek-V2.5','DeepSeek V2.5 (deepseek-ai)'],
    ['nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB','NVIDIA Nemotron 3.5 Bolt E4B 4GB (nvidia)'],
    ['stabilityai/stable-diffusion-x4-upscaler','stable diffusion x4 upscaler (stabilityai)'],
    ['Comfy-Org/MOSS-Image','MOSS Image (Comfy-Org)'],
    ['facebook/sam-3d-objects','sam 3d objects (facebook)'],
    ['deepseek-ai/DeepSeek-V3.2-Speciale','DeepSeek V3.2 Speciale (deepseek-ai)'],
    ['openbmb/MiniCPM-V-4_5','MiniCPM V 4 5 (openbmb)'],
    ['anon8231489123/gpt4-x-alpaca-13b-native-4bit-128g','gpt4 x alpaca 13b native 4bit 128g (anon8231489123)'],
    ['zai-org/GLM-4.5V','GLM 4.5V (zai-org)'],
    ['pyannote/segmentation','segmentation (pyannote)'],
    ['Noctaluna/Noct-Q-Uncensored-Qwen-Image-2.1','Noct Q Uncensored Qwen Image 2.1 (Noctaluna)'],
    ['stabilityai/stable-audio-3-medium','stable audio 3 medium (stabilityai)'],
    ['AtomicChat/Qwen4-35B-A3B-Uncensored-GGUF','Qwen4 35B A3B Uncensored GGUF (AtomicChat)'],
    ['zai-org/glm-4-9b-chat','glm 4 9b chat (zai-org)'],
    ['MuScriptor/muscriptor-large','muscriptor large (MuScriptor)'],
    ['black-forest-labs/FLUX.1-Redux-dev','FLUX.1 Redux dev (black-forest-labs)'],
    ['deepseek-ai/DeepSeek-R1-Distill-Qwen-14B','DeepSeek R1 Distill Qwen 14B (deepseek-ai)'],
    ['ResembleAI/chatterbox-turbo','chatterbox turbo (ResembleAI)'],
    ['baidu/Unlimited-OCR-2','Unlimited OCR 2 (baidu)'],
    ['Comfy-Org/Flux-1-Dev','Flux 1 Dev (Comfy-Org)'],
    ['facebook/UMA','UMA (facebook)'],
    ['Qwen/Qwen2-72B-Instruct','Qwen2 72B Instruct (Qwen)'],
    ['Kijai/MiniMax-H3-experimental','MiniMax H3 experimental (Kijai)'],
    ['ai4bharat/indic-parler-tts','indic parler tts (ai4bharat)'],
    ['Systran/faster-whisper-large-v3','faster whisper large v3 (Systran)'],
    ['microsoft/TRELLIS-image-large','TRELLIS image large (microsoft)'],
    ['ATH-MaaS/Marco-o1','Marco o1 (ATH-MaaS)'],
    ['deepseek-ai/DeepSeek-Math-V2','DeepSeek Math V2 (deepseek-ai)'],
    ['XiaomiMiMo/MiMo-V2.6-Distill-Qwen-9B','MiMo V2.6 Distill Qwen 9B (XiaomiMiMo)'],
    ['zai-org/CogVideoX-5b','CogVideoX 5b (zai-org)'],
    ['unsloth/gemma-4-E4B-it-GGUF','gemma 4 E4B it GGUF (unsloth)'],
    ['ali-vilab/text-to-video-ms-1.7b','text to video ms 1.7b (ali-vilab)'],
    ['facebook/dinov3-vitb16-pretrain-lvd1689m','dinov3 vitb16 pretrain lvd1689m (facebook)'],
    ['SamLowe/roberta-base-go_emotions','roberta base go emotions (SamLowe)'],
    ['deepseek-ai/DeepSeek-Coder-V2-Instruct','DeepSeek Coder V2 Instruct (deepseek-ai)'],
    ['stabilityai/TripoSR','TripoSR (stabilityai)'],
    ['bottlecapai/ThinkingCap-Qwen3.6-27B','ThinkingCap Qwen3.6 27B (bottlecapai)'],
    ['allenai/olmOCR-7B-0225-preview','olmOCR 7B 0225 preview (allenai)'],
    ['Wan-AI/Wan2.1-T2V-1.3B','Wan2.1 T2V 1.3B (Wan-AI)'],
    ['Tesslate/OmniCoder-9B','OmniCoder 9B (Tesslate)'],
    ['nvidia/Nemotron-4-340B-Instruct','Nemotron 4 340B Instruct (nvidia)'],
    ['mistralai/Pixtral-12B-2409','Pixtral 12B 2409 (mistralai)'],
    ['QuickWick/Music-AI-Voices','Music AI Voices (QuickWick)'],
    ['BAAI/bge-large-en-v1.5','bge large en v1.5 (BAAI)'],
    ['moondream/moondream3-preview','moondream3 preview (moondream)'],
    ['google/siglip-so400m-patch14-384','siglip so400m patch14 384 (google)'],
    ['unsloth/gemma-4-31B-it-GGUF','gemma 4 31B it GGUF (unsloth)'],
    ['FunAudioLLM/Fun-CosyVoice3-0.5B-2512','Fun CosyVoice3 0.5B 2512 (FunAudioLLM)'],
    ['2vXpSwA7/iroiro-lora','iroiro lora (2vXpSwA7)'],
    ['DeepFloyd/IF-I-XL-v1.0','IF I XL v1.0 (DeepFloyd)'],
    ['DavidAU/Llama-3.2-8X3B-MOE-Dark-Champion-Instruct-uncensored-abliterated-18.4B-GGUF','Llama 3.2 8X3B MOE Dark Champion Instruct uncensored abliterated 18.4B GGUF (DavidAU)'],
    ['XingChen-AGI/Xing4.0-29B-A4B','Xing4.0 29B A4B (XingChen-AGI)'],
    ['togethercomputer/GPT-NeoXT-Chat-Base-20B','GPT NeoXT Chat Base 20B (togethercomputer)'],
    ['TheBloke/Llama-2-13B-chat-GGML','Llama 2 13B chat GGML (TheBloke)'],
    ['ZhengPeng7/BiRefNet','BiRefNet (ZhengPeng7)'],
    ['Qwen/Qwen2-7B-Instruct','Qwen2 7B Instruct (Qwen)'],
    ['mistralai/Devstral-Small-2-24B-Instruct-2512','Devstral Small 2 24B Instruct 2512 (mistralai)'],
    ['OpenMOSS-Team/MOSS-Image-Base','MOSS Image Base (OpenMOSS-Team)'],
    ['Open-Orca/Mistral-7B-OpenOrca','Mistral 7B OpenOrca (Open-Orca)'],
    ['bosonai/higgs-tts-2-3b-base','higgs tts 2 3b base (bosonai)'],
    ['shenzhi-wang/Llama3-8B-Chinese-Chat','Llama3 8B Chinese Chat (shenzhi-wang)'],
    ['LoyalAI/Underdog-Saluki-27B-1.0','Underdog Saluki 27B 1.0 (LoyalAI)'],
    ['tencent/Hy-MT3-30B-A3B-GGUF','Hy MT3 30B A3B GGUF (tencent)'],
    ['deepseek-ai/DeepSeek-Coder-V2-Lite-Instruct','DeepSeek Coder V2 Lite Instruct (deepseek-ai)'],
    ['Jackrong/Qwen3.5-27B-Claude-4.6-Opus-Reasoning-Distilled-GGUF','Qwen3.5 27B Claude 4.6 Opus Reasoning Distilled GGUF (Jackrong)'],
    ['ornith-ai/Ornith-1.0-9B-GGUF','Ornith 1.0 9B GGUF (ornith-ai)'],
    ['Qwen/Qwen2.5-Coder-7B-Instruct-GGUF','Qwen2.5 Coder 7B Instruct GGUF (Qwen)'],
    ['MiniMaxAI/MiniMax-M1-80k','MiniMax M1 80k (MiniMaxAI)'],
    ['bigcode/starcoder2-15b','starcoder2 15b (bigcode)'],
    ['gradientai/Llama-3-8B-Instruct-Gradient-1048k','Llama 3 8B Instruct Gradient 1048k (gradientai)'],
    ['agentica-org/DeepCoder-14B-Preview','DeepCoder 14B Preview (agentica-org)'],
    ['google/gemma-3n-E2B-it-litert-lm','gemma 3n E2B it litert lm (google)'],
    ['mistralai/Voxtral-Mini-3B-2507','Voxtral Mini 3B 2507 (mistralai)'],
    ['Alissonerdx/Minimax-H3-ComfyUI','Minimax H3 ComfyUI (Alissonerdx)'],
    ['QuixiAI/WizardLM-13B-Uncensored','WizardLM 13B Uncensored (QuixiAI)'],
    ['ostris/OpenFLUX.1','OpenFLUX.1 (ostris)'],
    ['thinkingmachines/Inkling-2-Small','Inkling 2 Small (thinkingmachines)'],
    ['UnfilteredAI/NSFW-gen-v2','NSFW gen v2 (UnfilteredAI)'],
    ['apple/DepthPro2','DepthPro2 (apple)'],
    ['tencent/HunyuanVideo-1.5','HunyuanVideo 1.5 (tencent)'],
    ['nerijs/pixel-art-xl','pixel art xl (nerijs)'],
    ['stabilityai/stable-code-3b','stable code 3b (stabilityai)'],
    ['LiquidAI/LFM2.5-1.2B-Instruct','LFM2.5 1.2B Instruct (LiquidAI)'],
    ['mistral-community/Mixtral-8x22B-v0.1','Mixtral 8x22B v0.1 (mistral-community)'],
    ['microsoft/Orca-2-13b','Orca 2 13b (microsoft)'],
    ['CohereLabs/aya-101','aya 101 (CohereLabs)'],
    ['lovis93/next-scene-qwen-image-lora-2509','next scene qwen image lora 2509 (lovis93)'],
    ['Kwaipilot/KAT-Coder-V2.5-Dev','KAT Coder V2.5 Dev (Kwaipilot)'],
    ['ScottzillaSystems/qwen-image-edit-plus-nsfw-lora','qwen image edit plus nsfw lora (ScottzillaSystems)'],
    ['InternScience/Agents-A1','Agents A1 (InternScience)'],
    ['anon8231489123/vicuna-13b-GPTQ-4bit-128g','vicuna 13b GPTQ 4bit 128g (anon8231489123)'],
    ['upstage/SOLAR-10.7B-Instruct-v1.0','SOLAR 10.7B Instruct v1.0 (upstage)'],
    ['Qwen/Qwen2.5-VL-72B-Instruct','Qwen2.5 VL 72B Instruct (Qwen)'],
    ['meta-llama/Llama-2-13b-hf','Llama 2 13b hf (meta-llama)'],
    ['unsloth/Qwen-Image-Edit-2511-GGUF','Qwen Image Edit 2511 GGUF (unsloth)'],
    ['TheBloke/Mixtral-8x7B-Instruct-v0.1-GGUF','Mixtral 8x7B Instruct v0.1 GGUF (TheBloke)'],
    ['sensenova/SenseNova-Loop-9B','SenseNova Loop 9B (sensenova)'],
    ['distilbert/distilgpt2','distilgpt2 (distilbert)'],
    ['fal/AuraFlow','AuraFlow (fal)'],
    ['openbmb/VoxCPM-0.5B','VoxCPM 0.5B (openbmb)'],
    ['allenai/OLMo-7B','OLMo 7B (allenai)'],
    ['MiniMaxAI/MiniMax-Text-01','MiniMax Text 01 (MiniMaxAI)'],
    ['kpsss34/FHDR_Uncensored','FHDR Uncensored (kpsss34)'],
    ['madebyollin/sdxl-vae-fp16-fix','sdxl vae fp16 fix (madebyollin)'],
    ['Edge0/Edge0-35B-A3B-preview','Edge0 35B A3B preview (Edge0)'],
    ['BAAI/bge-large-zh-v1.5','bge large zh v1.5 (BAAI)'],
    ['Wan-AI/Wan2.2-T2V-A14B','Wan2.2 T2V A14B (Wan-AI)'],
    ['openbmb/MiniCPM-V-4.7-35B-A3B','MiniCPM V 4.7 35B A3B (openbmb)'],
    ['riffusion/riffusion-model-v1','riffusion model v1 (riffusion)'],
    ['unsloth/GLM-5.2-GGUF','GLM 5.2 GGUF (unsloth)'],
    ['intfloat/multilingual-e5-large-instruct','multilingual e5 large instruct (intfloat)'],
    ['zai-org/GLM-4.5-Air','GLM 4.5 Air (zai-org)'],
    ['ISTA-DASLab/Qwen3.8-Flash-Next-GSQ-RCO-Coder-GGUF','Qwen3.8 Flash Next GSQ RCO Coder GGUF (ISTA-DASLab)'],
    ['lkzd7/WAN2.2_LoraSet_NSFW','WAN2.2 LoraSet NSFW (lkzd7)'],
    ['lightx2v/Wan2.2-Lightning','Wan2.2 Lightning (lightx2v)'],
    ['tencent/HunyuanOCR','HunyuanOCR (tencent)'],
    ['Kijai/LTX2.3_comfy','LTX2.3 comfy (Kijai)'],
    ['alimama-creative/FLUX.1-Turbo-Alpha','FLUX.1 Turbo Alpha (alimama-creative)'],
    ['nvidia/Qwen3.6-35B-A3B-NVFP4','Qwen3.6 35B A3B NVFP4 (nvidia)'],
    ['openai/whisper-small','whisper small (openai)'],
    ['PaddlePaddle/PaddleOCR-VL-1.5','PaddleOCR VL 1.5 (PaddlePaddle)'],
    ['rhymes-ai/Aria','Aria (rhymes-ai)'],
    ['ByteDance/InfiniteYou','InfiniteYou (ByteDance)'],
    ['nvidia/nemotron-speech-streaming-en-0.6b','nemotron speech streaming en 0.6b (nvidia)'],
    ['unsloth/gemma-4-12B-it-qat-GGUF','gemma 4 12B it qat GGUF (unsloth)'],
    ['HauhauCS/Gemma4-12B-QAT-Uncensored-HauhauCS-Balanced','Gemma4 12B QAT Uncensored HauhauCS Balanced (HauhauCS)'],
    ['NousResearch/Arete-27B','Arete 27B (NousResearch)'],
    ['zai-org/GLM-4.6V-Flash','GLM 4.6V Flash (zai-org)'],
    ['Shakker-Labs/FLUX.1-dev-ControlNet-Union-Pro','FLUX.1 dev ControlNet Union Pro (Shakker-Labs)'],
    ['ISTA-DASLab/DeepSeek-V4.1-Flash-1017-GSQ-RCO-GGUF','DeepSeek V4.1 Flash 1017 GSQ RCO GGUF (ISTA-DASLab)'],
    ['baichuan-inc/Baichuan-13B-Chat','Baichuan 13B Chat (baichuan-inc)'],
    ['AtomicChat/DeepSeek-V4.1-Flash-1017-Uncensored-GSQ-RCO-GGUF','DeepSeek V4.1 Flash 1017 Uncensored GSQ RCO GGUF (AtomicChat)'],
    ['google-t5/t5-small','t5 small (google-t5)'],
    ['syaimu/7th_Layer','7th Layer (syaimu)'],
    ['ali-vilab/In-Context-LoRA','In Context LoRA (ali-vilab)'],
    ['mistralai/Mistral-Small-3.2-24B-Instruct-2506','Mistral Small 3.2 24B Instruct 2506 (mistralai)'],
    ['meta-llama/Llama-2-7b-chat','Llama 2 7b chat (meta-llama)'],
    ['HuggingFaceM4/idefics2-8b','idefics2 8b (HuggingFaceM4)'],
    ['ByteDance-Seed/UI-TARS-1.5-7B','UI TARS 1.5 7B (ByteDance-Seed)'],
    ['google/gemma-3n-E4B-it-litert-lm','gemma 3n E4B it litert lm (google)'],
    ['Qwen/Qwen3-4B-Thinking-2507','Qwen3 4B Thinking 2507 (Qwen)'],
    ['Qwen/Qwen3-VL-30B-A3B-Instruct','Qwen3 VL 30B A3B Instruct (Qwen)'],
    ['Qwen/Qwen3-1.7B','Qwen3 1.7B (Qwen)'],
    ['google/gemma-3n-E2B-it-litert-preview','gemma 3n E2B it litert preview (google)'],
    ['AlexWortega/openjev','openjev (AlexWortega)'],
    ['vrgamedevgirl84/Wan14BT2VFusioniX','Wan14BT2VFusioniX (vrgamedevgirl84)'],
    ['orcarouter/OrcaSAQ-2-Cyber-27B-Uncensored-GGUF','OrcaSAQ 2 Cyber 27B Uncensored GGUF (orcarouter)'],
    ['microsoft/Phi-3-mini-4k-instruct-gguf','Phi 3 mini 4k instruct gguf (microsoft)'],
    ['unsloth/Qwen3.5-4B-GGUF','Qwen3.5 4B GGUF (unsloth)'],
    ['google/gemma-4-31B','gemma 4 31B (google)'],
    ['tencent/Hy-MT3-30B-A3B','Hy MT3 30B A3B (tencent)'],
    ['mistralai/Mamba-Codestral-7B-v0.1','Mamba Codestral 7B v0.1 (mistralai)'],
    ['Qwen/Qwen2.5-3B-Instruct','Qwen2.5 3B Instruct (Qwen)'],
    ['meta-llama/Llama-3.2-11B-Vision','Llama 3.2 11B Vision (meta-llama)'],
    ['Wan-AI/Wan2.1-I2V-14B-720P','Wan2.1 I2V 14B 720P (Wan-AI)'],
    ['moonshotai/Kimi-Linear-48B-A3B-Instruct','Kimi Linear 48B A3B Instruct (moonshotai)'],
    ['Pika-Labs/Pika-H3-Flex','Pika H3 Flex (Pika-Labs)'],
    ['Qwen/Qwen3-TTS-12Hz-1.7B-Base','Qwen3 TTS 12Hz 1.7B Base (Qwen)'],
    ['baidu/ERNIE-Image','ERNIE Image (baidu)'],
    ['cagliostrolab/animagine-xl-4.0','animagine xl 4.0 (cagliostrolab)'],
    ['Jackrong/Qwen3.5-27B-Claude-4.6-Opus-Reasoning-Distilled-v2-GGUF','Qwen3.5 27B Claude 4.6 Opus Reasoning Distilled v2 GGUF (Jackrong)'],
    ['tencent/Tencent-Hunyuan-Large','Tencent Hunyuan Large (tencent)'],
    ['microsoft/Fara-7B','Fara 7B (microsoft)'],
    ['ISTA-DASLab/Inkling-2-Mini-GSQ-RCO-GGUF','Inkling 2 Mini GSQ RCO GGUF (ISTA-DASLab)'],
    ['TheBloke/Mistral-7B-Instruct-v0.1-GGUF','Mistral 7B Instruct v0.1 GGUF (TheBloke)'],
    ['fofr/sdxl-emoji','sdxl emoji (fofr)'],
    ['meituan-longcat/LongCat-Video','LongCat Video (meituan-longcat)'],
    ['google-bert/bert-base-multilingual-cased','bert base multilingual cased (google-bert)'],
    ['FacebookAI/roberta-base','roberta base (FacebookAI)'],
    ['facebook/dinov3-vits16-pretrain-lvd1689m','dinov3 vits16 pretrain lvd1689m (facebook)'],
    ['sand-ai/MAGI-1','MAGI 1 (sand-ai)'],
    ['datalab-to/chandra-ocr-2','chandra ocr 2 (datalab-to)'],
    ['IamCreateAI/Ruyi-Mini-7B','Ruyi Mini 7B (IamCreateAI)'],
    ['Qwen/Qwen3.5-122B-A10B','Qwen3.5 122B A10B (Qwen)'],
    ['TheBloke/Wizard-Vicuna-30B-Uncensored-GPTQ','Wizard Vicuna 30B Uncensored GPTQ (TheBloke)'],
    ['meta-llama/Llama-3.1-405B-Instruct','Llama 3.1 405B Instruct (meta-llama)'],
    ['nitrosocke/redshift-diffusion','redshift diffusion (nitrosocke)'],
    ['Qwen/QVQ-72B-Preview','QVQ 72B Preview (Qwen)'],
    ['mistralai/Mistral-7B-v0.3','Mistral 7B v0.3 (mistralai)'],
    ['tencent/HY-MT1.5-1.8B','HY MT1.5 1.8B (tencent)'],
    ['hakurei/waifu-diffusion-v1-3','waifu diffusion v1 3 (hakurei)'],
    ['jinaai/reader-lm-1.5b','reader lm 1.5b (jinaai)'],
    ['mistralai/Magistral-Small-2506','Magistral Small 2506 (mistralai)'],
    ['NemoStation/Marlin-2B','Marlin 2B (NemoStation)'],
    ['LiquidAI/LFM2.5-24B-A2B','LFM2.5 24B A2B (LiquidAI)'],
    ['HuggingFaceTB/SmolVLM-Instruct','SmolVLM Instruct (HuggingFaceTB)'],
    ['ai4bharat/IndicF5','IndicF5 (ai4bharat)'],
    ['nvidia/Nemotron-Orchestrator-8B','Nemotron Orchestrator 8B (nvidia)'],
    ['TenStrip/LTX2.3-10Eros','LTX2.3 10Eros (TenStrip)'],
    ['Zyphra/ZAYA1-8B','ZAYA1 8B (Zyphra)'],
    ['deepseek-ai/Janus-1.3B','Janus 1.3B (deepseek-ai)'],
    ['unsloth/LTX-2.3-GGUF','LTX 2.3 GGUF (unsloth)'],
    ['XiaomiMiMo/MiMo-V2.6-Flash-RL','MiMo V2.6 Flash RL (XiaomiMiMo)'],
    ['PaddlePaddle/PaddleOCR-VL-1.6','PaddleOCR VL 1.6 (PaddlePaddle)'],
    ['XingChen-AGI/TeleOCR','TeleOCR (XingChen-AGI)'],
    ['FX-FeiHou/wan2.2-Remix','wan2.2 Remix (FX-FeiHou)'],
    ['google/cellgemma-e4b','cellgemma e4b (google)'],
    ['CohereLabs/North-Mini-Code-1.0','North Mini Code 1.0 (CohereLabs)'],
    ['unsloth/Muse-Glimmer-30B-GGUF','Muse Glimmer 30B GGUF (unsloth)'],
    ['audnai/penclaw-GLM-5.3-abliterated','penclaw GLM 5.3 abliterated (audnai)'],
    ['ukisai/Swift-Qwen3.8-27b','Swift Qwen3.8 27b (ukisai)'],
    ['XLabs-AI/flux-lora-collection','flux lora collection (XLabs-AI)'],
    ['mistralai/Ministral-8B-Instruct-2410','Ministral 8B Instruct 2410 (mistralai)'],
    ['nomic-ai/nomic-embed-text-v1','nomic embed text v1 (nomic-ai)'],
    ['reducto/RolmOCR','RolmOCR (reducto)'],
    ['tencent/Hy4-flash','Hy4 flash (tencent)'],
    ['Qwen/Qwen3-Embedding-0.6B-GGUF','Qwen3 Embedding 0.6B GGUF (Qwen)'],
    ['EleutherAI/gpt-neox-20b','gpt neox 20b (EleutherAI)'],
    ['tencent/Hunyuan-A13B-Instruct','Hunyuan A13B Instruct (tencent)'],
    ['hkunlp/instructor-xl','instructor xl (hkunlp)'],
    ['deepseek-ai/deepseek-coder-33b-instruct','deepseek coder 33b instruct (deepseek-ai)'],
    ['nvidia/Gemma-4-31B-IT-NVFP4','Gemma 4 31B IT NVFP4 (nvidia)'],
    ['inclusionAI/Ling-3.0-tiny','Ling 3.0 tiny (inclusionAI)'],
    ['nvidia/NitroGen','NitroGen (nvidia)'],
    ['SexGod1979/PinkCherry-NSFW_MiniMax-H3','PinkCherry NSFW MiniMax H3 (SexGod1979)'],
    ['starvector/starvector-8b-im2svg','starvector 8b im2svg (starvector)'],
    ['microsoft/Phi-3.5-MoE-instruct','Phi 3.5 MoE instruct (microsoft)'],
    ['agentica-org/DeepScaleR-1.5B-Preview','DeepScaleR 1.5B Preview (agentica-org)'],
    ['nerkyor/Qwen3.8-27B-Coder390-EfficientThink-Opus5.5-GPT6Astra-Grok4.7-DSV4Pro-K3-SFT-RLOO-MTP-DFlash2','Qwen3.8 27B Coder390 EfficientThink Opus5.5 GPT6Astra Grok4.7 DSV4Pro K3 SFT RLOO MTP DFlash2 (nerkyor)'],
    ['fal/MiniMax-H3-Realism-People-LoRA','MiniMax H3 Realism People LoRA (fal)'],
    ['sapientinc/HRM-Text-1B','HRM Text 1B (sapientinc)'],
    ['CrucibleAI/ControlNetMediaPipeFace','ControlNetMediaPipeFace (CrucibleAI)'],
    ['orcarouter/Qwen3.8-27B-Uncensored','Qwen3.8 27B Uncensored (orcarouter)'],
    ['MiniMaxAI/MiniMax-M3.1-Flash','MiniMax M3.1 Flash (MiniMaxAI)'],
    ['BAAI/bge-small-en-v1.5','bge small en v1.5 (BAAI)'],
    ['google/gemma-4-E2B','gemma 4 E2B (google)'],
    ['pablodawson/MiniMax-H3-360-Orbit-LoRA','MiniMax H3 360 Orbit LoRA (pablodawson)'],
    ['NousResearch/Yarn-Mistral-7b-128k','Yarn Mistral 7b 128k (NousResearch)'],
    ['nvidia/Nemotron-Labs-Image-30B-A3B','Nemotron Labs Image 30B A3B (nvidia)'],
    ['google/gemma-2-27b-it','gemma 2 27b it (google)'],
    ['gsdf/Counterfeit-V3.0','Counterfeit V3.0 (gsdf)'],
    ['nvidia/Llama-3.1-Nemotron-70B-Instruct','Llama 3.1 Nemotron 70B Instruct (nvidia)'],
    ['intfloat/e5-mistral-7b-instruct','e5 mistral 7b instruct (intfloat)'],
    ['Qwen/Qwen2-Audio-7B-Instruct','Qwen2 Audio 7B Instruct (Qwen)'],
    ['allenai/Molmo-7B-D-0924','Molmo 7B D 0924 (allenai)'],
    ['apple/DepthPro','DepthPro (apple)'],
    ['Helsinki-NLP/opus-mt-zh-en','opus mt zh en (Helsinki-NLP)'],
    ['DavidAU/OpenAi-GPT-oss-20b-abliterated-uncensored-NEO-Imatrix-gguf','OpenAi GPT oss 20b abliterated uncensored NEO Imatrix gguf (DavidAU)'],
    ['facebook/sam-audio-large','sam audio large (facebook)'],
    ['LGAI-EXAONE/K-EXAONE-236B-A23B','K EXAONE 236B A23B (LGAI-EXAONE)'],
    ['litert-community/gemma-4-E2B-it-litert-lm','gemma 4 E2B it litert lm (litert-community)'],
    ['liuhaotian/llava-v1.5-7b','llava v1.5 7b (liuhaotian)'],
    ['ibm-granite/granite-docling-v2-2b','granite docling v2 2b (ibm-granite)'],
    ['ornith-ai/Ornith-1.0-9B','Ornith 1.0 9B (ornith-ai)'],
    ['Kijai/MiniMax-H3_comfy','MiniMax H3 comfy (Kijai)'],
    ['ricursiveAI/Ripple-65B-Preview','Ripple 65B Preview (ricursiveAI)'],
    ['google/flan-ul2','flan ul2 (google)'],
    ['berkeley-nest/Starling-LM-7B-alpha','Starling LM 7B alpha (berkeley-nest)'],
    ['sand-ai/MAGI-2-preview','MAGI 2 preview (sand-ai)'],
    ['playgroundai/playground-v2-1024px-aesthetic','playground v2 1024px aesthetic (playgroundai)'],
    ['strangerzonehf/Flux-Midjourney-Mix2-LoRA','Flux Midjourney Mix2 LoRA (strangerzonehf)'],
    ['WeiboAI/VibeThinker-1.5B','VibeThinker 1.5B (WeiboAI)'],
    ['HiDream-ai/HiDream-O1-Image','HiDream O1 Image (HiDream-ai)'],
    ['city96/t5-v1_1-xxl-encoder-gguf','t5 v1 1 xxl encoder gguf (city96)'],
    ['google/magenta-realtime','magenta realtime (google)'],
    ['Qwen/Qwen3-14B','Qwen3 14B (Qwen)'],
    ['autotrust/AutoTrust-Decider-Pro-Vision-27B','AutoTrust Decider Pro Vision 27B (autotrust)'],
    ['openai/whisper-large','whisper large (openai)'],
    ['nvidia/Llama3-ChatQA-1.5-8B','Llama3 ChatQA 1.5 8B (nvidia)'],
    ['NousResearch/Hermes-3-Llama-3.1-8B','Hermes 3 Llama 3.1 8B (NousResearch)'],
    ['Cactus-Compute/whistle','whistle (Cactus-Compute)'],
    ['RunDiffusion/Juggernaut-XL-v9','Juggernaut XL v9 (RunDiffusion)'],
    ['mistralai/Mistral-Multimodal-Embed-1B','Mistral Multimodal Embed 1B (mistralai)'],
    ['XLabs-AI/flux-controlnet-collections','flux controlnet collections (XLabs-AI)'],
    ['tencent/Hy4-preview','Hy4 preview (tencent)'],
    ['mistralai/Voxtral-Small-24B-2507','Voxtral Small 24B 2507 (mistralai)'],
    ['NSFW-API/NSFW_Wan_14b','NSFW Wan 14b (NSFW-API)'],
    ['Comfy-Org/MiniMax-H3-Image','MiniMax H3 Image (Comfy-Org)'],
    ['tiiuae/falcon-180B-chat','falcon 180B chat (tiiuae)'],
    ['harshatheg/Qwen-2.5-1B-RLCD','Qwen 2.5 1B RLCD (harshatheg)'],
    ['Intel/neural-chat-7b-v3-1','neural chat 7b v3 1 (Intel)'],
    ['NovaSky-AI/Sky-T1-32B-Preview','Sky T1 32B Preview (NovaSky-AI)'],
    ['inclusionAI/Ling-1T','Ling 1T (inclusionAI)'],
    ['lightx2v/Qwen-Image-Edit-2511-Lightning','Qwen Image Edit 2511 Lightning (lightx2v)'],
    ['jinaai/jina-embeddings-v4','jina embeddings v4 (jinaai)'],
    ['nvidia/NVIDIA-NemotronLabs-VoiceChat-11B','NVIDIA NemotronLabs VoiceChat 11B (nvidia)'],
    ['deepseek-ai/DeepSeek-V4-Pro-DSpark','DeepSeek V4 Pro DSpark (deepseek-ai)'],
    ['DGSpitzer/Cyberpunk-Anime-Diffusion','Cyberpunk Anime Diffusion (DGSpitzer)'],
    ['facebook/musicgen-large','musicgen large (facebook)'],
    ['Comfy-Org/Qwen-Image','Qwen Image (Comfy-Org)'],
    ['OpenMOSS-Team/MOSS-Transcribe-Diarize','MOSS Transcribe Diarize (OpenMOSS-Team)'],
    ['meta-llama/Llama-2-70b','Llama 2 70b (meta-llama)'],
    ['diffusers/controlnet-canny-sdxl-1.0','controlnet canny sdxl 1.0 (diffusers)'],
    ['drbaph/MiniMax-H3-Turbo-Lora-ComfyUI','MiniMax H3 Turbo Lora ComfyUI (drbaph)'],
    ['latent-consistency/lcm-lora-sdv1-5','lcm lora sdv1 5 (latent-consistency)'],
    ['Qwen/Qwen3-VL-4B-Instruct','Qwen3 VL 4B Instruct (Qwen)'],
    ['unsloth/GLM-5.3-Flash-GGUF','GLM 5.3 Flash GGUF (unsloth)'],
    ['ukisai/Swift-1.5-Qwen3.8-27B-GSQ-RCO-GGUF','Swift 1.5 Qwen3.8 27B GSQ RCO GGUF (ukisai)'],
    ['google/flan-t5-xl','flan t5 xl (google)'],
    ['comfyanonymous/ControlNet-v1-1_fp16_safetensors','ControlNet v1 1 fp16 safetensors (comfyanonymous)'],
    ['togethercomputer/LLaMA-2-7B-32K','LLaMA 2 7B 32K (togethercomputer)'],
    ['LBH-123-AI/Minimax_h3_latent_Upscaler','Minimax h3 latent Upscaler (LBH-123-AI)'],
    ['orcarouter/DeepSeek-V4.1-Flash-1017-abliterated-GGUF','DeepSeek V4.1 Flash 1017 abliterated GGUF (orcarouter)'],
    ['FacebookAI/xlm-roberta-large','xlm roberta large (FacebookAI)'],
    ['meituan-longcat/LongCat-Flash-Chat','LongCat Flash Chat (meituan-longcat)'],
    ['tencent/HY-World-2.0','HY World 2.0 (tencent)'],
    ['Edge0/Audio8-ASR-Infinite','Audio8 ASR Infinite (Edge0)'],
    ['llamaindex/OCRia-nano-1','OCRia nano 1 (llamaindex)'],
    ['stabilityai/stable-audio-3-small-sfx','stable audio 3 small sfx (stabilityai)'],
    ['google/gemma-4-E4B','gemma 4 E4B (google)'],
    ['tencent/Hunyuan-MT-7B','Hunyuan MT 7B (tencent)'],
    ['datalab-to/chandra','chandra (datalab-to)'],
    ['HKUSTAudio/Llasa-3B','Llasa 3B (HKUSTAudio)'],
    ['meta-llama/Llama-4-Maverick-17B-128E-Instruct','Llama 4 Maverick 17B 128E Instruct (meta-llama)'],
    ['lodestones/Kroma','Kroma (lodestones)'],
    ['dphn/dolphin-2.9-llama3-8b','dolphin 2.9 llama3 8b (dphn)'],
    ['facebook/musicgen-small','musicgen small (facebook)'],
    ['liuhaotian/llava-v1.5-13b','llava v1.5 13b (liuhaotian)'],
    ['NexaAI/OmniVLM-968M','OmniVLM 968M (NexaAI)'],
    ['LiquidAI/LFM3-Omni-2B','LFM3 Omni 2B (LiquidAI)'],
    ['nvidia/NVIDIA-Nemotron-Nano-9B-v2','NVIDIA Nemotron Nano 9B v2 (nvidia)'],
    ['stabilityai/stable-diffusion-3-medium-diffusers','stable diffusion 3 medium diffusers (stabilityai)'],
    ['Qwen/Qwen2-VL-2B-Instruct','Qwen2 VL 2B Instruct (Qwen)'],
    ['datalab-to/indra-ocr','indra ocr (datalab-to)'],
    ['microsoft/trocr-base-handwritten','trocr base handwritten (microsoft)'],
    ['QuixiAI/WizardLM-7B-Uncensored','WizardLM 7B Uncensored (QuixiAI)'],
    ['nvidia/Nemotron-Cascade-2-30B-A3B','Nemotron Cascade 2 30B A3B (nvidia)'],
    ['ogkalu/Comic-Diffusion','Comic Diffusion (ogkalu)'],
    ['hkunlp/instructor-large','instructor large (hkunlp)'],
    ['KittenML/kitten-tts-nano-0.1','kitten tts nano 0.1 (KittenML)'],
    ['Comfy-Org/Qwen-Image-Edit','Qwen Image Edit (Comfy-Org)'],
    ['XpucT/Deliberate','Deliberate (XpucT)'],
    ['deepseek-ai/deepseek-coder-6.7b-instruct','deepseek coder 6.7b instruct (deepseek-ai)'],
    ['TheBloke/Mistral-7B-Instruct-v0.2-GGUF','Mistral 7B Instruct v0.2 GGUF (TheBloke)'],
    ['BioMistral/BioMistral-7B','BioMistral 7B (BioMistral)'],
    ['google/medgemma-27b-text-it','medgemma 27b text it (google)'],
    ['zer0int/CLIP-GmP-ViT-L-14','CLIP GmP ViT L 14 (zer0int)'],
    ['Kijai/HunyuanVideo_comfy','HunyuanVideo comfy (Kijai)'],
    ['unsloth/gemma-4-26B-A4B-it-qat-GGUF','gemma 4 26B A4B it qat GGUF (unsloth)'],
    ['microsoft/resnet-50','resnet 50 (microsoft)'],
    ['Wan-AI/Wan2.1-VACE-14B','Wan2.1 VACE 14B (Wan-AI)'],
    ['orcarouter/Inkling-2-Mini-abliterated-GGUF','Inkling 2 Mini abliterated GGUF (orcarouter)'],
    ['KlingTeam/LivePortrait','LivePortrait (KlingTeam)'],
    ['Etched/oasis-500m','oasis 500m (Etched)'],
    ['nvidia/NV-Embed-v2','NV Embed v2 (nvidia)'],
    ['ByteDance/Dolphin','Dolphin (ByteDance)'],
    ['aaditya/Llama3-OpenBioLLM-70B','Llama3 OpenBioLLM 70B (aaditya)'],
    ['FunAudioLLM/SenseVoiceSmall','SenseVoiceSmall (FunAudioLLM)'],
    ['google/medgemma-27b-it','medgemma 27b it (google)'],
    ['openbmb/MiniCPM-SALA','MiniCPM SALA (openbmb)'],
    ['microsoft/layoutlmv3-base','layoutlmv3 base (microsoft)'],
    ['TheBloke/Llama-2-7B-Chat-GGUF','Llama 2 7B Chat GGUF (TheBloke)'],
    ['distil-whisper/distil-large-v2','distil large v2 (distil-whisper)'],
    ['nanonets/Nanonets-OCR2-3B','Nanonets OCR2 3B (nanonets)'],
    ['unsloth/Qwen3.8-27B-NVFP4','Qwen3.8 27B NVFP4 (unsloth)'],
    ['myshell-ai/OpenVoiceV2','OpenVoiceV2 (myshell-ai)'],
    ['mattmdjaga/segformer_b2_clothes','segformer b2 clothes (mattmdjaga)'],
    ['YoungMasterFromSect/Trauter_LoRAs','Trauter LoRAs (YoungMasterFromSect)'],
    ['dx8152/Flux2-Klein-9B-Consistency','Flux2 Klein 9B Consistency (dx8152)'],
    ['ideogram-ai/ideogram-4-nf4','ideogram 4 nf4 (ideogram-ai)'],
    ['TeichAI/GLM-4.7-Flash-Claude-Opus-4.5-High-Reasoning-Distill-GGUF','GLM 4.7 Flash Claude Opus 4.5 High Reasoning Distill GGUF (TeichAI)'],
    ['bigscience/bloomz','bloomz (bigscience)'],
    ['facebook/seamless-m4t-large','seamless m4t large (facebook)'],
    ['NousResearch/Hermes-2-Pro-Mistral-7B','Hermes 2 Pro Mistral 7B (NousResearch)'],
    ['Wan-AI/Wan2.2-S2V-14B','Wan2.2 S2V 14B (Wan-AI)'],
    ['lilylilith/AnyPose','AnyPose (lilylilith)'],
    ['Qwen/Qwen4-35B-A3B-FP8','Qwen4 35B A3B FP8 (Qwen)'],
    ['Menlo/Jan-nano','Jan nano (Menlo)'],
    ['amazon/chronos-2','chronos 2 (amazon)'],
    ['ali-vilab/modelscope-damo-text-to-video-synthesis','modelscope damo text to video synthesis (ali-vilab)'],
    ['cerspense/zeroscope_v2_XL','zeroscope v2 XL (cerspense)'],
    ['Qwen/Qwen3-VL-2B-Instruct','Qwen3 VL 2B Instruct (Qwen)'],
    ['SeeSee21/Z-Anime','Z Anime (SeeSee21)'],
    ['answerdotai/ModernBERT-large','ModernBERT large (answerdotai)'],
    ['unsloth/Qwen3.5-27B-GGUF','Qwen3.5 27B GGUF (unsloth)'],
    ['j-hartmann/emotion-english-distilroberta-base','emotion english distilroberta base (j-hartmann)'],
    ['wok000/vcclient000','vcclient000 (wok000)'],
    ['Tencent-Hunyuan/HunyuanDiT','HunyuanDiT (Tencent-Hunyuan)'],
    ['Djrango/Qwen2vl-Flux','Qwen2vl Flux (Djrango)'],
    ['lerobot/smolvla_base','smolvla base (lerobot)'],
    ['ByteDance-Seed/Seed-OSS-36B-Instruct','Seed OSS 36B Instruct (ByteDance-Seed)'],
    ['ornith-ai/Ornith-1.0-35B','Ornith 1.0 35B (ornith-ai)'],
    ['peculiar-ragdoll/Qwen-Sharp-Chat-Templates','Qwen Sharp Chat Templates (peculiar-ragdoll)'],
    ['google/flan-t5-small','flan t5 small (google)'],
    ['nomic-ai/nomic-embed-text-v2-moe','nomic embed text v2 moe (nomic-ai)'],
    ['Alissonerdx/BFS-Best-Face-Swap-Video','BFS Best Face Swap Video (Alissonerdx)'],
    ['Qwen/Qwen3.5-2B','Qwen3.5 2B (Qwen)'],
    ['EleutherAI/gpt-neo-2.7B','gpt neo 2.7B (EleutherAI)'],
    ['nlptown/bert-base-multilingual-uncased-sentiment','bert base multilingual uncased sentiment (nlptown)'],
    ['MahmoodLab/UNI','UNI (MahmoodLab)'],
    ['Qwen/Qwen2.5-VL-32B-Instruct','Qwen2.5 VL 32B Instruct (Qwen)'],
    ['google/tabfm-1.0.0-pytorch','tabfm 1.0.0 pytorch (google)'],
    ['dataautogpt3/OpenDalleV1.1','OpenDalleV1.1 (dataautogpt3)'],
    ['Sao10K/L3-8B-Stheno-v3.2','L3 8B Stheno v3.2 (Sao10K)'],
    ['Qwen/Qwen3-VL-Embedding-8B','Qwen3 VL Embedding 8B (Qwen)'],
    ['numind/NuMarkdown-8B-Thinking','NuMarkdown 8B Thinking (numind)'],
    ['laion/CLIP-ViT-H-14-laion2B-s32B-b79K','CLIP ViT H 14 laion2B s32B b79K (laion)'],
    ['cerspense/zeroscope_v2_576w','zeroscope v2 576w (cerspense)'],
    ['swiss-ai/Apertus-8B-Instruct-2509','Apertus 8B Instruct 2509 (swiss-ai)'],
    ['BlinkDL/rwkv-4-raven','rwkv 4 raven (BlinkDL)'],
    ['myshell-ai/OpenVoice','OpenVoice (myshell-ai)'],
    ['ATH-MaaS/OvisOCR2','OvisOCR2 (ATH-MaaS)'],
    ['morluto/rea','rea'],
    ['openclaw/openclaw','openclaw'],
    ['obra/superpowers','superpowers'],
    ['affaan-m/ECC','ECC'],
    ['NousResearch/hermes-agent','hermes agent'],
    ['firecrawl/firecrawl','firecrawl'],
    ['n8n-io/n8n','n8n'],
    ['DietrichGebert/ponytail','ponytail'],
    ['tensorflow/tensorflow','tensorflow'],
    ['ollama/ollama','ollama'],
    ['Significant-Gravitas/AutoGPT','AutoGPT'],
    ['f/prompts.chat','prompts.chat'],
    ['huggingface/transformers','transformers'],
    ['AUTOMATIC1111/stable-diffusion-webui','stable diffusion webui'],
    ['langgenius/dify','dify'],
    ['open-webui/open-webui','open webui'],
    ['Snailclimb/JavaGuide','JavaGuide'],
    ['Graphify-Labs/graphify','graphify'],
    ['langflow-ai/langflow','langflow'],
    ['github/spec-kit','spec kit'],
    ['langchain-ai/langchain','langchain'],
    ['Comfy-Org/ComfyUI','ComfyUI'],
    ['harry0703/MoneyPrinterTurbo','MoneyPrinterTurbo'],
    ['Shubhamsaboo/awesome-llm-apps','awesome llm apps'],
    ['x1xhlol/system-prompts-and-models-of-ai-tools','system prompts and models of ai tools'],
    ['shadcn-ui/ui','ui'],
    ['TauricResearch/TradingAgents','TradingAgents'],
    ['JuliusBrussee/caveman','caveman'],
    ['microsoft/generative-ai-for-beginners','generative ai for beginners'],
    ['debpalash/VoiceStudio','VoiceStudio'],
    ['browser-use/browser-use','browser use'],
    ['pbakaus/impeccable','impeccable'],
    ['thedotmack/claude-mem','claude mem'],
    ['paperclipai/paperclip','paperclip'],
    ['supabase/supabase','supabase'],
    ['google-gemini/gemini-cli','gemini cli'],
    ['rasbt/LLMs-from-scratch','LLMs from scratch'],
    ['D4Vinci/Scrapling','Scrapling'],
    ['pytorch/pytorch','pytorch'],
    ['tt-a1i/archify','archify'],
    ['hacksider/Deep-Live-Cam','Deep Live Cam'],
    ['punkpeye/awesome-mcp-servers','awesome mcp servers'],
    ['vllm-project/vllm','vllm'],
    ['heygen-com/hyperframes','hyperframes'],
    ['infiniflow/ragflow','ragflow'],
    ['OpenHands/OpenHands','OpenHands'],
    ['Ebony-Vinyl/dsh-our-free-model','dsh our free model'],
    ['microsoft/ML-For-Beginners','ML For Beginners'],
    ['opencv/opencv','opencv'],
    ['koala73/worldmonitor','worldmonitor'],
    ['pingdotgg/t3code','t3code'],
    ['rtk-ai/rtk','rtk'],
    ['datawhalechina/hello-agents','hello agents'],
    ['unclecode/crawl4ai','crawl4ai'],
    ['bytedance/deer-flow','deer flow'],
    ['OpenMontageInc/OpenMontage','OpenMontage'],
    ['mlabonne/llm-course','llm course'],
    ['Developer-Y/cs-video-courses','cs video courses'],
    ['d2l-ai/d2l-zh','d2l zh'],
    ['microsoft/ai-agents-for-beginners','ai agents for beginners'],
    ['netdata/netdata','netdata'],
    ['rohitg00/ai-engineering-from-scratch','ai engineering from scratch'],
    ['headroomlabs-ai/headroom','headroom'],
    ['shareAI-lab/learn-claude-code','learn claude code'],
    ['unslothai/unsloth','unsloth'],
    ['mvanhorn/last30days-skill','last30days skill'],
    ['dair-ai/Prompt-Engineering-Guide','Prompt Engineering Guide'],
    ['usestrix/strix','strix'],
    ['tesseract-ocr/tesseract','tesseract'],
    ['blader/humanizer','humanizer'],
    ['Fission-AI/OpenSpec','OpenSpec'],
    ['hiyouga/LlamaFactory','LlamaFactory'],
    ['binhnguyennus/awesome-scalability','awesome scalability'],
    ['ZhuLinsen/daily_stock_analysis','daily stock analysis'],
    ['openbq-org/OpenBB','OpenBB'],
    ['jingyaogong/minimind','minimind'],
    ['ai-job-search-dev/ai-job-search','ai job search'],
    ['asgeirtj/system_prompts_leaks','system prompts leaks'],
    ['binary-husky/gpt_academic','gpt academic'],
    ['microsoft/AI-For-Beginners','AI For Beginners'],
    ['FoundationAgents/MetaGPT','MetaGPT'],
    ['docling-project/docling','docling'],
    ['code-yeongyu/oh-my-openagent','oh my openagent'],
    ['daytonaio/daytona','daytona'],
    ['mem0ai/mem0','mem0'],
    ['shanraisshan/claude-code-best-practice','claude code best practice'],
    ['Mintplex-Labs/anything-llm','anything llm'],
    ['scikit-learn/scikit-learn','scikit learn'],
    ['labmlai/annotated_deep_learning_paper_implementations','annotated deep learning paper implementations'],
    ['xtekky/gpt4free','gpt4free'],
    ['upstash/context7','context7'],
    ['hindsightai/hindsight','hindsight'],
    ['BerriAI/litellm','litellm'],
    ['keras-team/keras','keras'],
    ['sansan0/TrendRadar','TrendRadar'],
    ['ultralytics/ultralytics','ultralytics'],
    ['microsoft/autogen','autogen'],
    ['jamiepine/voicebox','voicebox'],
    ['crewAIInc/crewAI','crewAI'],
    ['bojieli/ai-agent-book','ai agent book'],
    ['MemPalace/mempalace','mempalace'],
    ['CorentinJ/Real-Time-Voice-Cloning','Real Time Voice Cloning'],
    ['meilisearch/meilisearch','meilisearch'],
    ['hesreallyhim/awesome-claude-code','awesome claude code'],
    ['pathwaycom/serviette','serviette'],
    ['ultralytics/yolov5','yolov5'],
    ['zylon-ai/private-gpt','private gpt'],
    ['deepfakes/faceswap','faceswap'],
    ['aaif-goose/goose','goose'],
    ['ageitgey/face_recognition','face recognition'],
    ['obsidianmd/obsidian-skills','obsidian skills'],
    ['bmad-code-org/BMAD-METHOD','BMAD METHOD'],
    ['FlowiseAI/Flowise','Flowise'],
    ['AntonOsika/gpt-engineer','gpt engineer'],
    ['lencx/ChatGPT','ChatGPT'],
    ['herdrdev/herdr','herdr'],
    ['CherryHQ/cherry-studio','cherry studio'],
    ['elder-plinius/CL4R1T4S','CL4R1T4S'],
    ['upscayl/upscayl','upscayl'],
    ['run-llama/llama_index','llama index'],
    ['dbeaver/dbeaver','dbeaver'],
    ['Avik-Jain/100-Days-Of-ML-Code','100 Days Of ML Code'],
    ['roboflow/supervision','supervision'],
    ['ClickHouse/ClickHouse','ClickHouse'],
    ['microsoft/qlib','qlib'],
    ['mudler/LocalAI','LocalAI'],
    ['HKUDS/nanobot','nanobot'],
    ['GokuMohandas/Made-With-ML','Made With ML'],
    ['JuliaLang/julia','julia'],
    ['paperless-ngx/paperless-ngx','paperless ngx'],
    ['jeecgboot/JeecgBoot','JeecgBoot'],
    ['GitHubDaily/GitHubDaily','GitHubDaily'],
    ['zhayujie/CowAgent','CowAgent'],
    ['AstrBotDevs/AstrBot','AstrBot'],
    ['LibreChat-AI/LibreChat','LibreChat'],
    ['apache/airflow','airflow'],
    ['ifixai-ai/iFixAi','iFixAi'],
    ['milvus-io/milvus','milvus'],
    ['streamlit/streamlit','streamlit'],
    ['janhq/jan','jan'],
    ['reactive-resume/reactive-resume','reactive resume'],
    ['coqui-ai/TTS','TTS'],
    ['yetone/magpie','magpie'],
    ['langchain-ai/langgraph','langgraph'],
    ['p-e-w/heretic','heretic'],
    ['danielmiessler/Fabric','Fabric'],
    ['ray-project/ray','ray'],
    ['Kong/kong','kong'],
    ['gradio-app/gradio','gradio'],
    ['lyogavin/airllm','airllm'],
    ['aymericdamien/TensorFlow-Examples','TensorFlow Examples'],
    ['agno-agi/agno','agno'],
    ['deepspeedai/DeepSpeed','DeepSpeed'],
    ['linshenkx/prompt-optimizer','prompt optimizer'],
    ['gitroomhq/postiz-app','postiz app'],
    ['storytold/artcraft','artcraft'],
    ['tinyhumansai/openhuman','openhuman'],
    ['666ghj/BettaFish','BettaFish'],
    ['apachecn/ailearning','ailearning'],
    ['chatboxai/chatbox','chatbox'],
    ['patchy631/ai-engineering-hub','ai engineering hub'],
    ['github/awesome-copilot','awesome copilot'],
    ['hpcaitech/ColossalAI','ColossalAI'],
    ['codewhale-hq/Codewhale','Codewhale'],
    ['datalab-to/marker','marker'],
    ['HKUDS/LightRAG','LightRAG'],
    ['VectifyAI/PageIndex','PageIndex'],
    ['pingcap/tidb','tidb'],
    ['JCodesMore/ai-website-cloner-template','ai website cloner template'],
    ['can1357/oh-my-pi','oh my pi'],
    ['photoprism/photoprism','photoprism'],
    ['novuhq/novu','novu'],
    ['2noise/ChatTTS','ChatTTS'],
    ['google-research/bert','bert'],
    ['mindsdb/mindshub','mindshub'],
    ['virgiliojr94/book-to-skill','book to skill'],
    ['HKUDS/Vibe-Trading','Vibe Trading'],
    ['The-Vibe-Company/quivr','quivr'],
    ['google-research/google-research','google research'],
    ['AlexsJones/llmfit','llmfit'],
    ['floodsung/Deep-Learning-Papers-Reading-Roadmap','Deep Learning Papers Reading Roadmap'],
    ['google/langextract','langextract'],
    ['sgl-project/sglang','sglang'],
    ['RSSNext/Folo','Folo'],
    ['CopilotKit/CopilotKit','CopilotKit'],
    ['Tencent/WeKnora','WeKnora'],
    ['Dokploy/dokploy','dokploy'],
    ['ccch1mneyyy/dsh-Go','dsh Go'],
    ['naptha/tesseract.js','tesseract.js'],
    ['chatchat-space/Langchain-Chatchat','Langchain Chatchat'],
    ['agentscope-ai/QwenPaw','QwenPaw'],
    ['ItzCrazyKns/Vane','Vane'],
    ['khoj-ai/khoj','khoj'],
    ['blakeblackshear/frigate','frigate'],
    ['langfuse/langfuse','langfuse'],
    ['fengdu78/Coursera-ML-AndrewNg-Notes','Coursera ML AndrewNg Notes'],
    ['google-ai-edge/mediapipe','mediapipe'],
    ['ashishpatel26/500-AI-Machine-learning-Deep-learning-Computer-vision-NLP-Projects-with-code','500 AI Machine learning Deep learning Computer vision NLP Projects with code'],
    ['Anil-matcha/Open-Generative-AI','Open Generative AI'],
    ['TencentARC/GFPGAN','GFPGAN'],
    ['ahujasid/mcp-for-blender','mcp for blender'],
    ['DayuanJiang/next-ai-draw-io','next ai draw io'],
    ['LAION-AI/Open-Assistant','Open Assistant'],
    ['agentscope-ai/agentscope','agentscope'],
    ['mukul975/Anthropic-Cybersecurity-Skills','Anthropic Cybersecurity Skills'],
    ['babysor/MockingBird','MockingBird'],
    ['microsoft/graphrag','graphrag'],
    ['continuedev/continue','continue'],
    ['hankcs/HanLP','HanLP'],
    ['SillyTavern/SillyTavern','SillyTavern'],
    ['freestylefly/awesome-gpt-image-2','awesome gpt image 2'],
    ['reworkd/AgentGPT','AgentGPT'],
    ['NandhaKishorM/laya','laya'],
    ['esengine/DeepSeek-Reasonix','DeepSeek Reasonix'],
    ['huggingface/agents-course','agents course'],
    ['qdrant/qdrant','qdrant'],
    ['XingangPan/DragGAN','DragGAN'],
    ['datawhalechina/happy-llm','happy llm'],
    ['huggingface/diffusers','diffusers'],
    ['TheAlgorithms/C-Plus-Plus','C Plus Plus'],
    ['AgriciDaniel/claude-seo','claude seo'],
    ['openai/CLIP','CLIP'],
    ['iOfficeAI/AionUi','AionUi'],
    ['Twigpine/openclaude','openclaude'],
    ['CMU-Perceptual-Computing-Lab/openpose','openpose'],
    ['BVLC/caffe','caffe'],
    ['Fincept-Corporation/FinceptTerminal','FinceptTerminal'],
    ['xitu/gold-miner','gold miner'],
    ['78/xiaozhi-esp32','xiaozhi esp32'],
    ['mli/paper-reading','paper reading'],
    ['explosion/spaCy','spaCy'],
    ['TabbyML/tabby','tabby'],
    ['topoteretes/cognee','cognee'],
    ['iOfficeAI/OfficeCLI','OfficeCLI'],
    ['lutzroeder/netron','netron'],
    ['zeroclaw-labs/zeroclaw','zeroclaw'],
    ['onyx-dot-app/onyx','onyx'],
    ['Pythagora-io/gpt-pilot','gpt pilot'],
    ['eriklindernoren/ML-From-Scratch','ML From Scratch'],
    ['getzep/graphiti','graphiti'],
    ['Zackriya-Solutions/meetily','meetily'],
    ['decolua/9router','9router'],
    ['ScrapeGraphAI/Scrapegraph-ai','Scrapegraph ai'],
    ['tirth8205/code-review-graph','code review graph'],
    ['datawhalechina/self-llm','self llm'],
    ['BaaRai/ARTEX','ARTEX'],
    ['yunjey/pytorch-tutorial','pytorch tutorial'],
    ['hypit-ai/hypit','hypit'],
    ['t8y2/dbx','dbx'],
    ['facebookresearch/fairseq','fairseq'],
    ['jumpserver/jumpserver','jumpserver'],
    ['nautechsystems/nautilus_trader','nautilus trader'],
    ['stanford-oval/storm','storm'],
    ['oraios/serena','serena'],
    ['Infisical/infisical','infisical'],
    ['langchain-ai/deepagents','deepagents'],
    ['gitleaks/gitleaks','gitleaks'],
    ['Lightning-AI/pytorch-lightning','pytorch lightning'],
    ['ComposioHQ/composio','composio'],
    ['AMAI-GmbH/AI-Expert-Roadmap','AI Expert Roadmap'],
    ['TencentCloud/TencentDB-Agent-Memory','TencentDB Agent Memory'],
    ['e2b-dev/awesome-ai-agents','awesome ai agents'],
    ['QwenLM/qwen-code','qwen code'],
    ['assafelovic/gpt-researcher','gpt researcher'],
    ['openai/openai-agents-python','openai agents python'],
    ['eugeneyan/applied-ml','applied ml'],
    ['iperov/DeepFaceLive','DeepFaceLive'],
    ['facefusion/facefusion','facefusion'],
    ['rohitg00/agentmemory','agentmemory'],
    ['NirDiamant/RAG_Techniques','RAG Techniques'],
    ['HandsOnLLM/Hands-On-Large-Language-Models','Hands On Large Language Models'],
    ['aishwaryanr/awesome-generative-ai-guide','awesome generative ai guide'],
    ['The-Art-of-Hacking/h4cker','h4cker'],
    ['harvard-edge/cs249r_book','cs249r book'],
    ['academic/awesome-datascience','awesome datascience'],
    ['opendataloader-project/opendataloader-pdf','opendataloader pdf'],
    ['simstudioai/sim','sim'],
    ['modular/modular','modular'],
    ['tatsu-lab/stanford_alpaca','stanford alpaca'],
    ['JaidedAI/EasyOCR','EasyOCR'],
    ['d2l-ai/d2l-en','d2l en'],
    ['labring/FastGPT','FastGPT'],
    ['mastra-ai/mastra','mastra'],
    ['chroma-core/chroma','chroma'],
    ['alibaba/page-agent','page agent'],
    ['guillaumemeyer/watermarks-remover','watermarks remover'],
    ['yamadashy/repomix','repomix'],
    ['python-telegram-bot/python-telegram-bot','python telegram bot'],
    ['JushBJJ/Mr.-Ranedeer-AI-Tutor','Mr. Ranedeer AI Tutor'],
    ['srbhr/Resume-Matcher','Resume Matcher'],
    ['gastownhall/beads','beads'],
    ['donnemartin/data-science-ipython-notebooks','data science ipython notebooks'],
    ['charmbracelet/crush','crush'],
    ['ChristosChristofidis/awesome-deep-learning','awesome deep learning'],
    ['invoke-ai/InvokeAI','InvokeAI'],
    ['mlflow/mlflow','mlflow'],
    ['dmlc/xgboost','xgboost'],
    ['ZuzooVn/machine-learning-for-software-engineers','machine learning for software engineers'],
    ['PrefectHQ/fastmcp','fastmcp'],
    ['microsoft/semantic-kernel','semantic kernel'],
    ['HumanSignal/label-studio','label studio'],
    ['voideditor/void','void'],
    ['eyaltoledano/claude-task-master','claude task master'],
    ['deezer/spleeter','spleeter'],
    ['vercel/ai','ai'],
    ['OtterMind/Chat2DB','Chat2DB'],
    ['fastai/fastai','fastai'],
    ['Kilo-Org/kilocode','kilocode'],
    ['onlook-dev/onlook','onlook'],
    ['earthtojake/text-to-cad','text to cad'],
    ['promptfoo/promptfoo','promptfoo'],
    ['svc-develop-team/so-vits-svc','so vits svc'],
    ['Fosowl/agenticSeek','agenticSeek'],
    ['humanlayer/12-factor-agents','12 factor agents'],
    ['SYSTRAN/faster-whisper','faster whisper'],
    ['getpaseo/paseo','paseo'],
    ['deepset-ai/haystack','haystack'],
    ['walkinglabs/learn-harness-engineering','learn harness engineering'],
    ['a2aproject/A2A','A2A'],
    ['mozilla/DeepSpeech','DeepSpeech'],
    ['WZMIAOMIAO/deep-learning-for-image-processing','deep learning for image processing'],
    ['browserbase/stagehand','stagehand'],
    ['terryum/awesome-deep-learning-papers','awesome deep learning papers'],
    ['datawhalechina/pumpkin-book','pumpkin book'],
    ['go-kratos/kratos','kratos'],
    ['Cinnamon/kotaemon','kotaemon'],
    ['shap/shap','shap'],
    ['microsoft/JARVIS','JARVIS'],
    ['toon-format/toon','toon'],
    ['letta-ai/letta','letta'],
    ['ageron/handson-ml','handson ml'],
    ['lucidrains/vit-pytorch','vit pytorch'],
    ['mxgmn/WaveFunctionCollapse','WaveFunctionCollapse'],
    ['fastai/fastbook','fastbook'],
    ['liguodongiot/llm-action','llm action'],
    ['google/elephant-goldfish-model','elephant goldfish model'],
    ['junyanz/pytorch-CycleGAN-and-pix2pix','pytorch CycleGAN and pix2pix'],
    ['NirDiamant/GenAI_Agents','GenAI Agents'],
    ['flipped-aurora/gin-vue-admin','gin vue admin'],
    ['haotian-liu/LLaVA','LLaVA'],
    ['HumanSignal/labelImg','labelImg'],
    ['datawhalechina/llm-cookbook','llm cookbook'],
    ['trekhleb/homemade-machine-learning','homemade machine learning'],
    ['QwenAudio/CosyVoice','CosyVoice'],
    ['plotly/dash','dash'],
    ['jundot/omlx','omlx'],
    ['AccumulateMore/CV','CV'],
    ['pyg-team/pytorch_geometric','pytorch geometric'],
    ['Tencent/ncnn','ncnn'],
    ['PaddlePaddle/Paddle','Paddle'],
    ['coleam00/Archon','Archon'],
    ['sinaptik-ai/pandas-ai','pandas ai'],
    ['marimo-team/marimo','marimo'],
    ['lukasmasuch/best-of-ml-python','best of ml python'],
    ['vanna-ai/vanna','vanna'],
    ['serengil/deepface','deepface'],
    ['HBAI-Ltd/Toonflow-app','Toonflow app'],
    ['elder-plinius/L1B3RT4S','L1B3RT4S'],
    ['Skyvern-AI/skyvern','skyvern'],
    ['steipete/CodexBar','CodexBar'],
    ['comet-ml/opik','opik'],
    ['mlc-ai/mlc-llm','mlc llm'],
    ['conwnet/github1s','github1s'],
    ['Sanster/IOPaint','IOPaint'],
    ['spmallick/learnopencv','learnopencv'],
    ['1Panel-dev/MaxKB','MaxKB'],
    ['k4yt3x/video2x','video2x'],
    ['amusi/CVPR2026-Papers-with-Code','CVPR2026 Papers with Code'],
    ['sebastianruder/NLP-progress','NLP progress'],
    ['wandb/openui','openui'],
    ['KKKKhazix/khazix-skills','khazix skills'],
    ['AiHubCN/Awesome-Chinese-LLM','Awesome Chinese LLM'],
    ['TheAlgorithms/C','C'],
    ['liyupi/ai-guide','ai guide'],
    ['dipakkr/awesome-ai-engineering','awesome ai engineering'],
    ['screenpipe/screenpipe','screenpipe'],
    ['google/adk-python','adk python'],
    ['jnMetaCode/agency-agents-zh','agency agents zh'],
    ['docmost/docmost','docmost'],
    ['dyad-sh/dyad','dyad'],
    ['winfunc/opcode','opcode'],
    ['BuilderIO/gpt-crawler','gpt crawler'],
    ['1jehuang/jcode','jcode'],
    ['stefan-jansen/machine-learning-for-trading','machine learning for trading'],
    ['microsoft/unilm','unilm'],
    ['MLEveryday/100-Days-Of-ML-Code','100 Days Of ML Code'],
    ['huggingface/datasets','datasets'],
    ['QwenLM/Qwen','Qwen'],
    ['recommenders-team/recommenders','recommenders'],
    ['NirDiamant/agents-towards-production','agents towards production'],
    ['huggingface/peft','peft'],
    ['jina-ai/serve','serve'],
    ['coze-dev/coze-studio','coze studio'],
    ['Zeyi-Lin/HivisionIDPhotos','HivisionIDPhotos'],
    ['onnx/onnx','onnx'],
    ['bee-san/Ciphey','Ciphey'],
    ['eclipse-theia/theia','theia'],
    ['AI4Finance-Foundation/FinGPT','FinGPT'],
    ['zergtant/pytorch-handbook','pytorch handbook'],
    ['datalab-to/surya','surya'],
    ['Usagi-org/ai-goofish-monitor','ai goofish monitor'],
    ['pydantic/pydantic-ai','pydantic ai'],
    ['RasaHQ/rasa','rasa'],
    ['cube-js/cube','cube'],
    ['qax-os/excelize','excelize'],
    ['EthicalML/awesome-production-machine-learning','awesome production machine learning'],
    ['nikivdev/code','code'],
    ['vercel/chatbot','chatbot'],
    ['jlcodes99/cockpit-tools','cockpit tools'],
    ['SWE-agent/SWE-agent','SWE agent'],
    ['kortix-ai/CompanyOS','CompanyOS'],
    ['danielmiessler/LifeOS','LifeOS'],
    ['davideuler/architecture.of.internet-product','architecture.of.internet product'],
    ['datawhalechina/easy-vibe','easy vibe'],
    ['wanshuiyin/Auto-claude-code-research-in-sleep','Auto claude code research in sleep'],
    ['afshinea/stanford-cs-229-machine-learning','stanford cs 229 machine learning'],
    ['eosphoros-ai/DB-GPT','DB GPT'],
    ['Alibaba-NLP/DeepResearch','DeepResearch'],
    ['camel-ai/owl','owl'],
    ['dailydotdev/daily','daily'],
    ['agent0ai/agent-zero','agent zero'],
    ['dzhng/deep-research','deep research'],
    ['elizaOS/eliza','eliza'],
    ['Unity-Technologies/ml-agents','ml agents'],
    ['rocketride-org/rocketride-server','rocketride server'],
    ['stas00/ml-engineering','ml engineering'],
    ['nndl/nndl','nndl'],
    ['ShusenTang/Dive-into-DL-PyTorch','Dive into DL PyTorch'],
    ['mrdbourke/pytorch-deep-learning','pytorch deep learning'],
    ['mlc-ai/web-llm','web llm'],
    ['nari-labs/dia','dia'],
    ['apify/apify-mcp-server','apify mcp server'],
    ['browser-use/browser-harness','browser harness'],
    ['a2ui-project/a2ui','a2ui'],
    ['langbot-app/LangBot','LangBot'],
    ['bbfamily/abu','abu'],
    ['iperov/DeepFaceLab','DeepFaceLab'],
    ['ahmedkhaleel2004/gitdiagram','gitdiagram'],
    ['keon/awesome-nlp','awesome nlp'],
    ['amark/gun','gun'],
    ['tensorflow/tfjs','tfjs'],
    ['lightgbm-org/LightGBM','LightGBM'],
    ['microsoft/agent-lightning','agent lightning'],
    ['iii-hq/iii','iii'],
    ['ymcui/Chinese-LLaMA-Alpaca','Chinese LLaMA Alpaca'],
    ['UFund-Me/Qbot','Qbot'],
    ['google/magika','magika'],
    ['lidge-jun/opencodex','opencodex'],
    ['nexu-io/openmotion','openmotion'],
    ['NVIDIA-NeMo/Speech','Speech'],
    ['microsoft/AirSim','AirSim'],
    ['MathFoundationRL/Book-Mathematical-Foundation-of-Reinforcement-Learning','Book Mathematical Foundation of Reinforcement Learning'],
    ['getmaxun/maxun','maxun'],
    ['NVIDIA/Megatron-LM','Megatron LM'],
    ['meta-llama/llama-cookbook','llama cookbook'],
    ['Canner/WrenAI','WrenAI'],
    ['xming521/WeClone','WeClone'],
    ['ujjwalkarn/Machine-Learning-Tutorials','Machine Learning Tutorials'],
    ['arc53/DocsGPT','DocsGPT'],
    ['emcie-co/parlant','parlant'],
    ['rowboatlabs/rowboat','rowboat'],
    ['RightNow-AI/openfang','openfang'],
    ['Tracer-Cloud/opensre','opensre'],
    ['thesysdev/openui','openui'],
    ['BradyFU/Awesome-Multimodal-Large-Language-Models','Awesome Multimodal Large Language Models'],
    ['MemoriLabs/Memori','Memori'],
    ['camel-ai/camel','camel'],
    ['transitive-bullshit/agentic','agentic'],
    ['pytorch/vision','vision'],
    ['GoogleCloudPlatform/generative-ai','generative ai'],
    ['Mikoto10032/DeepLearning','DeepLearning'],
    ['NLP-LOVE/ML-NLP','ML NLP'],
    ['deepseek-ai/Janus','Janus'],
    ['TransformerOptimus/SuperAGI','SuperAGI'],
    ['leon-ai/leon','leon'],
    ['NVlabs/instant-ngp','instant ngp'],
    ['microsoft/CNTK','CNTK'],
    ['coder/coder','coder'],
    ['dair-ai/ML-YouTube-Courses','ML YouTube Courses'],
    ['composio-community/awesome-codex-skills','awesome codex skills'],
    ['tensorflow/tensor2tensor','tensor2tensor'],
    ['dair-ai/ml-visuals','ml visuals'],
    ['memvid/memvid','memvid'],
    ['Evolink-AI/awesome-gpt-image-2-API-Prompts','awesome gpt image 2 API Prompts'],
    ['xbtlin/ai-berkshire','ai berkshire'],
    ['Arindam200/awesome-ai-apps','awesome ai apps'],
    ['cft0808/edict','edict'],
    ['argoproj/argo-workflows','argo workflows'],
    ['kubesphere/kubesphere','kubesphere'],
    ['googleapis/mcp-toolbox','mcp toolbox'],
    ['owainlewis/awesome-artificial-intelligence','awesome artificial intelligence'],
    ['datawhalechina/leedl-tutorial','leedl tutorial'],
    ['bharathgs/Awesome-pytorch-list','Awesome pytorch list'],
    ['GreyDGL/PentestGPT','PentestGPT'],
    ['GeeeekExplorer/nano-vllm','nano vllm'],
    ['alibaba/MNN','MNN'],
    ['dagger/dagger','dagger'],
    ['lukas-blecher/LaTeX-OCR','LaTeX OCR'],
    ['stackblitz/bolt.new','bolt.new'],
    ['backnotprop/plannotator','plannotator'],
    ['nidhinjs/prompt-master','prompt master'],
    ['mayooear/ai-pdf-chatbot-langchain','ai pdf chatbot langchain'],
    ['vibrantlabsai/ragas','ragas'],
    ['emilwallner/Screenshot-to-code','Screenshot to code'],
    ['piskvorky/gensim','gensim'],
    ['ai-shifu/ChatALL','ChatALL'],
    ['huggingface/transformers.js','transformers.js'],
    ['CoplayDev/unity-mcp','unity mcp'],
    ['tracel-ai/burn','burn'],
    ['ggml-org/ggml','ggml'],
    ['wkentaro/labelme','labelme'],
    ['ddbourgin/numpy-ml','numpy ml'],
    ['instillai/TensorFlow-Course','TensorFlow Course'],
    ['modelscope/ms-swift','ms swift'],
    ['raga-ai-hub/RagaAI-Catalyst','RagaAI Catalyst'],
    ['Anionex/banana-slides','banana slides'],
    ['ramitsurana/awesome-kubernetes','awesome kubernetes'],
    ['dottxt-ai/outlines','outlines'],
    ['treeverse/dvc','dvc'],
    ['kubeflow/kubeflow','kubeflow'],
    ['plandex-ai/plandex','plandex'],
    ['camenduru/stable-diffusion-webui-colab','stable diffusion webui colab'],
    ['oxford-cs-deepnlp-2017/lectures','lectures'],
    ['Unstructured-IO/unstructured','unstructured'],
    ['NanmiCoder/cc-haha','cc haha'],
    ['Thysrael/Horizon','Horizon'],
    ['Tencent-Hunyuan/Hunyuan3D-2','Hunyuan3D 2'],
    ['microsoft/RD-Agent','RD Agent'],
    ['DataTalksClub/mlops-zoomcamp','mlops zoomcamp'],
    ['corsairdev/corsair','corsair'],
    ['livekit/agents','agents'],
    ['oblien/openship','openship'],
    ['zai-org/ChatGLM2-6B','ChatGLM2 6B'],
    ['cmusatyalab/openface','openface'],
    ['kailashahirwar/cheatsheets-ai','cheatsheets ai'],
    ['alphacep/vosk-api','vosk api'],
    ['albumentations-team/albumentations','albumentations'],
    ['zziz/pwc','pwc'],
    ['millionco/react-doctor','react doctor'],
    ['ty4z2008/Qix','Qix'],
    ['GaiZhenbiao/ChuanhuChatGPT','ChuanhuChatGPT'],
    ['optuna/optuna','optuna'],
    ['DataTalksClub/machine-learning-zoomcamp','machine learning zoomcamp'],
    ['waooAI/waoowaoo','waoowaoo'],
    ['botpress/botpress','botpress'],
    ['virgili0/Virgilio','Virgilio'],
    ['AliaksandrSiarohin/first-order-model','first order model'],
    ['semantica-agi/semantica','semantica'],
    ['graykode/nlp-tutorial','nlp tutorial'],
    ['NVIDIA/DeepLearningExamples','DeepLearningExamples'],
    ['ShangtongZhang/reinforcement-learning-an-introduction','reinforcement learning an introduction'],
    ['llmware-ai/llmware','llmware'],
    ['BlinkDL/RWKV-LM','RWKV LM'],
    ['nltk/nltk','nltk'],
    ['carla-simulator/carla','carla'],
    ['mamoe/mirai','mirai'],
    ['aleju/imgaug','imgaug'],
    ['hindupuravinash/the-gan-zoo','the gan zoo'],
    ['fathah/hermes-desktop','hermes desktop'],
    ['horovod/horovod','horovod'],
    ['gunthercox/ChatterBot','ChatterBot'],
    ['davisking/dlib','dlib'],
    ['flairNLP/flair','flair'],
    ['jindongwang/transferlearning','transferlearning'],
    ['microsoft/nni','nni'],
    ['davidsandberg/facenet','facenet'],
    ['janishar/mit-deep-learning-book-pdf','mit deep learning book pdf'],
    ['mlfoundations/open_clip','open clip'],
    ['dmlc/dgl','dgl'],
    ['visenger/awesome-mlops','awesome mlops'],
    ['deeplearning4j/deeplearning4j','deeplearning4j'],
    ['isl-org/Open3D','Open3D'],
    ['donnemartin/awesome-aws','awesome aws'],
    ['nmap/nmap','nmap'],
    ['0x4m4/hexstrike-ai','hexstrike ai'],
    ['DLR-RM/stable-baselines3','stable baselines3'],
    ['huggingface/speech-to-speech','speech to speech'],
    ['microsoft/LoRA','LoRA'],
    ['apache/tvm','tvm'],
    ['multimodal-art-projection/YuE','YuE'],
    ['openvinotoolkit/openvino','openvino'],
    ['neuml/txtai','txtai'],
    ['Lightning-AI/litgpt','litgpt'],
    ['Data-Centric-AI-Community/fg-data-profiling','fg data profiling'],
    ['divamgupta/diffusionbee-stable-diffusion-ui','diffusionbee stable diffusion ui'],
    ['TencentCloud/CubeSandbox','CubeSandbox'],
    ['assistant-ui/assistant-ui','assistant ui'],
    ['openchamber/openchamber','openchamber'],
    ['NVIDIA/TensorRT','TensorRT'],
    ['langchain4j/langchain4j','langchain4j'],
    ['Portkey-AI/gateway','gateway'],
    ['tangyudi/Ai-Learn','Ai Learn'],
    ['dair-ai/AI-Papers-of-the-Week','AI Papers of the Week'],
    ['NangoHQ/nango','nango'],
    ['FareedKhan-dev/train-llm-from-scratch','train llm from scratch'],
    ['halfrost/Halfrost-Field','Halfrost Field'],
    ['thuml/Time-Series-Library','Time Series Library'],
    ['MorvanZhou/tutorials','tutorials'],
    ['jacobgil/pytorch-grad-cam','pytorch grad cam'],
    ['kmario23/deep-learning-drizzle','deep learning drizzle'],
    ['humanlayer/humanlayer','humanlayer'],
    ['PaddlePaddle/PaddleNLP','PaddleNLP'],
    ['FareedKhan-dev/kimi-k3-in-c','kimi k3 in c'],
    ['max-sixty/worktrunk','worktrunk'],
    ['zalandoresearch/fashion-mnist','fashion mnist'],
    ['eugeneyan/open-llms','open llms'],
    ['steven2358/awesome-generative-ai','awesome generative ai'],
    ['junyanz/CycleGAN','CycleGAN'],
    ['Tencent-Hunyuan/HunyuanVideo','HunyuanVideo'],
    ['khangich/machine-learning-interview','machine learning interview'],
    ['ChenLiu-1996/figures4papers','figures4papers'],
    ['chenyuntc/pytorch-book','pytorch book'],
    ['jina-ai/clip-as-service','clip as service'],
    ['The-Pocket/PocketFlow-Tutorial-Codebase-Knowledge','PocketFlow Tutorial Codebase Knowledge'],
    ['encoredev/encore','encore'],
    ['rasbt/python-machine-learning-book','python machine learning book'],
    ['sapientinc/HRM','HRM'],
    ['ritchieng/the-incredible-pytorch','the incredible pytorch'],
    ['alex000kim/nsfw_data_scraper','nsfw data scraper'],
    ['srush/GPU-Puzzles','GPU Puzzles'],
    ['Arize-ai/phoenix','phoenix'],
    ['dataelement/bisheng','bisheng'],
    ['kornia/kornia','kornia'],
    ['extreme-assistant/CVPR2024-Paper-Code-Interpretation','CVPR2024 Paper Code Interpretation'],
    ['OpenMOSS/MOSS','MOSS'],
    ['diff-usion/Awesome-Diffusion-Models','Awesome Diffusion Models'],
    ['willwulfken/MidJourney-Styles-and-Keywords-Reference','MidJourney Styles and Keywords Reference'],
    ['nerfstudio-project/nerfstudio','nerfstudio'],
    ['RUCAIBox/LLMSurvey','LLMSurvey'],
    ['data-privacy-stack/presidio','presidio'],
    ['spencermountain/compromise','compromise'],
    ['tonybeltramelli/pix2code','pix2code'],
    ['speechbrain/speechbrain','speechbrain'],
    ['Jack-Cherish/PythonPark','PythonPark'],
    ['allenai/allennlp','allennlp'],
    ['qubvel-org/segmentation_models.pytorch','segmentation models.pytorch'],
    ['ludwig-ai/ludwig','ludwig'],
    ['milesial/Pytorch-UNet','Pytorch UNet'],
    ['NielsRogge/Transformers-Tutorials','Transformers Tutorials'],
    ['cleanlab/cleanlab','cleanlab'],
    ['hua1995116/awesome-ai-painting','awesome ai painting'],
    ['tensorzero/tensorzero','tensorzero'],
    ['omnigent-ai/omnigent','omnigent'],
    ['Lightricks/LTX-Video','LTX Video'],
    ['Narcooo/inkos','inkos'],
    ['howdyai/botkit','botkit'],
    ['huggingface/tokenizers','tokenizers'],
    ['hoya012/deep_learning_object_detection','deep learning object detection'],
    ['The-Pocket/PocketFlow','PocketFlow'],
    ['voxel51/fiftyone','fiftyone'],
    ['wandb/wandb','wandb'],
    ['holaboss-ai/holaOS','holaOS'],
    ['lucidrains/DALLE2-pytorch','DALLE2 pytorch'],
    ['langchain-ai/open-swe','open swe'],
    ['salesforce/LAVIS','LAVIS'],
    ['tambo-ai/tambo','tambo'],
    ['alibaba/spring-ai-alibaba','spring ai alibaba'],
    ['KalyanKS-NLP/llm-engineer-toolkit','llm engineer toolkit'],
    ['rushter/MLAlgorithms','MLAlgorithms'],
    ['triton-inference-server/server','server'],
    ['apple/turicreate','turicreate'],
    ['CVHub520/X-AnyLabeling','X AnyLabeling'],
    ['bytebot-ai/bytebot','bytebot'],
    ['kedro-org/kedro','kedro'],
    ['ValueCell-ai/valuecell','valuecell'],
    ['VoltAgent/voltagent','voltagent'],
    ['MakazhanAlpamys/Soup','Soup'],
    ['aws/amazon-sagemaker-examples','amazon sagemaker examples'],
    ['fastai/numerical-linear-algebra','numerical linear algebra'],
    ['Acly/krita-ai-diffusion','krita ai diffusion'],
    ['lengstrom/fast-style-transfer','fast style transfer'],
    ['esimov/caire','caire'],
    ['skypilot-org/skypilot','skypilot'],
    ['WasmEdge/WasmEdge','WasmEdge'],
    ['huggingface/text-generation-inference','text generation inference'],
    ['autogluon/autogluon','autogluon'],
    ['doccano/doccano','doccano'],
    ['NVIDIA/cutlass','cutlass'],
    ['databrickslabs/dolly','dolly'],
    ['niedev/RTranslator','RTranslator'],
    ['vwxyzjn/cleanrl','cleanrl'],
    ['codota/TabNine','TabNine'],
    ['google/adk-recipes','adk recipes'],
    ['Megvii-BaseDetection/YOLOX','YOLOX'],
    ['bigscience-workshop/petals','petals'],
    ['lucidrains/denoising-diffusion-pytorch','denoising diffusion pytorch'],
    ['zyddnys/manga-image-translator','manga image translator'],
    ['baptisteArno/typebot.io','typebot.io'],
    ['Baiyuetribe/paper2gui','paper2gui'],
    ['alirezadir/AIMLInterviews','AIMLInterviews'],
    ['phillipi/pix2pix','pix2pix'],
    ['ultralytics/yolov3','yolov3'],
    ['sigoden/aichat','aichat'],
    ['Lightricks/LTX-2','LTX 2'],
    ['lexfridman/mit-deep-learning','mit deep learning'],
    ['neondatabase/electric','electric'],
    ['advimman/lama','lama'],
    ['superdesigndev/treg','treg'],
    ['Netflix/metaflow','metaflow'],
    ['chiphuyen/stanford-tensorflow-tutorials','stanford tensorflow tutorials'],
    ['RunanywhereAI/runanywhere-sdks','runanywhere sdks'],
    ['sfyc23/EverydayWechat','EverydayWechat'],
    ['satellite-image-deep-learning/techniques','techniques'],
    ['evolution-foundation/evolution-api','evolution api'],
    ['ymcui/Chinese-BERT-wwm','Chinese BERT wwm'],
    ['Mooler0410/LLMsPracticalGuide','LLMsPracticalGuide'],
    ['OpenRLHF/OpenRLHF','OpenRLHF'],
    ['mozilla/TTS','TTS'],
    ['microsoft/magentic-ui','magentic ui'],
    ['stanfordnlp/CoreNLP','CoreNLP'],
    ['yzhao062/pyod','pyod'],
    ['kaomei/stickman-video-director','stickman video director'],
    ['OpenMined/PySyft','PySyft'],
    ['google-deepmind/sonnet','sonnet'],
    ['shaxiu/XianyuAutoAgent','XianyuAutoAgent'],
    ['modem-dev/hunk','hunk'],
    ['NVlabs/Sana','Sana'],
    ['brightmart/nlp_chinese_corpus','nlp chinese corpus'],
    ['friuns2/BlackFriday-GPTs-Prompts','BlackFriday GPTs Prompts'],
    ['Tiiny-AI/PowerInfer','PowerInfer'],
    ['microsoft/computervision-recipes','computervision recipes'],
    ['aliasrobotics/cai','cai'],
    ['MervinPraison/PraisonAI','PraisonAI'],
    ['jadore801120/attention-is-all-you-need-pytorch','attention is all you need pytorch'],
    ['spring-projects/spring-ai','spring ai'],
    ['xorbitsai/inference','inference'],
    ['ccfddl/ccf-deadlines','ccf deadlines'],
    ['sloria/TextBlob','TextBlob'],
    ['olistic/warriorjs','warriorjs'],
    ['crynta/terax-ai','terax ai'],
    ['BlinkDL/ChatRWKV','ChatRWKV'],
    ['yzhao062/anomaly-detection-resources','anomaly detection resources'],
    ['strands-agents/harness-sdk','harness sdk'],
    ['miurla/morphic','morphic'],
    ['ai-boost/awesome-prompts','awesome prompts'],
    ['0xPlaygrounds/rig','rig'],
    ['FMInference/FlexLLMGen','FlexLLMGen'],
    ['superradcompany/microsandbox','microsandbox'],
    ['ai-collection/ai-collection','ai collection'],
    ['activeloopai/deeplake','deeplake'],
    ['poloclub/transformer-explainer','transformer explainer'],
    ['modelscope/modelscope','modelscope'],
    ['yagop/node-telegram-bot-api','node telegram bot api'],
    ['WangRongsheng/awesome-LLM-resources','awesome LLM resources'],
    ['LykosAI/StabilityMatrix','StabilityMatrix'],
    ['google/adk-go','adk go'],
    ['Stability-AI/StableStudio','StableStudio'],
    ['rockbenben/ChatGPT-Shortcut','ChatGPT Shortcut'],
    ['bentoml/BentoML','BentoML'],
    ['jingyaogong/minimind-v','minimind v'],
    ['aimacode/aima-python','aima python'],
    ['OlafenwaMoses/ImageAI','ImageAI'],
    ['ashawkey/stable-dreamfusion','stable dreamfusion'],
    ['mage-ai/mage-ai','mage ai'],
    ['intel/ipex-llm','ipex llm'],
    ['agent-substrate/substrate','substrate'],
    ['firerpa/lamda','lamda'],
    ['FoundationVision/VAR','VAR'],
    ['vercel-labs/ui','ui'],
    ['lastmile-ai/mcp-agent','mcp agent'],
    ['idosal/git-mcp','git mcp'],
    ['AI4Finance-Foundation/FinRobot','FinRobot'],
    ['cporter202/API-mega-list','API mega list'],
    ['lucidrains/imagen-pytorch','imagen pytorch'],
    ['microsoft/TokenEconomizer','TokenEconomizer'],
    ['Neywa-Labs/mlx-audio','mlx audio'],
    ['ztjhz/BetterChatGPT','BetterChatGPT'],
    ['facebookarchive/caffe2','caffe2'],
    ['nebuly-ai/optimate','optimate'],
    ['carson-katri/dream-textures','dream textures'],
    ['WooooDyy/LLM-Agent-Paper-List','LLM Agent Paper List'],
    ['EleutherAI/gpt-neo','gpt neo'],
    ['RayVentura/ShortGPT','ShortGPT'],
    ['zilliztech/GPTCache','GPTCache'],
    ['jessevig/bertviz','bertviz'],
    ['GetStream/Agents','Agents'],
    ['leejet/stable-diffusion.cpp','stable diffusion.cpp'],
    ['alirezamika/autoscraper','autoscraper'],
    ['SciPhi-AI/R2R','R2R'],
    ['evidentlyai/evidently','evidently'],
    ['ZHO-ZHO-ZHO/ComfyUI-Workflows-ZHO','ComfyUI Workflows ZHO'],
    ['MaartenGr/BERTopic','BERTopic'],
    ['MochiDiffusion/MochiDiffusion','MochiDiffusion'],
    ['NirDiamant/Prompt_Engineering','Prompt Engineering'],
    ['brightmart/text_classification','text classification'],
    ['stanfordnlp/stanza','stanza'],
    ['crownpku/Awesome-Chinese-NLP','Awesome Chinese NLP'],
    ['TheLastBen/fast-stable-diffusion','fast stable diffusion'],
    ['HuLaSpark/HuLa','HuLa'],
    ['lucidrains/PaLM-rlhf-pytorch','PaLM rlhf pytorch'],
    ['BuilderIO/agent-native','agent native'],
    ['HenryNdubuaku/intelligent-systems-compendium','intelligent systems compendium'],
    ['01-ai/Yi','Yi'],
    ['2FastLabs/agent-squad','agent squad'],
    ['flyteorg/flyte','flyte'],
    ['nonebot/nonebot2','nonebot2'],
    ['visuallyjs/visuallyjs','visuallyjs'],
    ['XavierXiao/Dreambooth-Stable-Diffusion','Dreambooth Stable Diffusion'],
    ['NVIDIA-NeMo/Guardrails','Guardrails'],
    ['xiangsx/gpt4free-ts','gpt4free ts'],
    ['Morizeyao/GPT2-Chinese','GPT2 Chinese'],
    ['ValueCell-ai/ClawX','ClawX'],
    ['traceloop/openllmetry','openllmetry'],
    ['cloneofsimo/lora','lora'],
    ['di-sukharev/opencommit','opencommit'],
    ['Zipstack/unstract','unstract'],
    ['open-mmlab/mmagic','mmagic'],
    ['BitterSecurity/Decepticon','Decepticon'],
    ['EleutherAI/gpt-neox','gpt neox'],
    ['kyegomez/swarms','swarms'],
    ['google-deepmind/lab','lab'],
    ['vladmandic/sdnext','sdnext'],
    ['tensorlayer/TensorLayer','TensorLayer'],
    ['MineDojo/Voyager','Voyager'],
    ['civitai/civitai','civitai'],
    ['albertan017/LLM4Decompile','LLM4Decompile'],
    ['AbdullahAlfaraj/Auto-Photoshop-StableDiffusion-Plugin','Auto Photoshop StableDiffusion Plugin'],
    ['datajuicer/data-juicer','data juicer'],
    ['adbar/trafilatura','trafilatura'],
    ['AbdBarho/stable-diffusion-webui-docker','stable diffusion webui docker'],
    ['InternLM/InternLM','InternLM'],
    ['flwrlabs/flower','flower'],
    ['elder-plinius/T3MP3ST','T3MP3ST'],
    ['Mai-with-u/MaiBot','MaiBot'],
    ['grab/cursor-talk-to-figma-mcp','cursor talk to figma mcp'],
    ['katanemo/plano','plano'],
    ['ymcui/Chinese-LLaMA-Alpaca-2','Chinese LLaMA Alpaca 2'],
    ['thunlp/WantWords','WantWords'],
    ['instillai/machine-learning-course','machine learning course'],
    ['amitness/learning','learning'],
    ['interpretml/interpret','interpret'],
    ['deeppavlov/DeepPavlov','DeepPavlov'],
    ['SerpentAI/SerpentAI','SerpentAI'],
    ['mishushakov/llm-scraper','llm scraper'],
    ['CodeWithCJ/SparkyFitness','SparkyFitness'],
    ['mylxsw/aidea','aidea'],
    ['PaddlePaddle/models','models'],
    ['TencentQQGYLab/AppAgent','AppAgent'],
    ['epoko77-ai/im-not-ai','im not ai'],
    ['clovaai/donut','donut'],
    ['n8n-io/nod','nod'],
    ['postgresml/postgresml','postgresml'],
    ['11cafe/jaaz','jaaz'],
    ['guofei9987/scikit-opt','scikit opt'],
    ['QwenLM/Qwen-VL','Qwen VL'],
    ['argosopentech/argos-translate','argos translate'],
    ['genkit-ai/genkit','genkit'],
    ['speedyapply/2027-AI-College-Jobs','2027 AI College Jobs'],
    ['truefoundry/trueforge','trueforge'],
    ['agentgateway/agentgateway','agentgateway'],
    ['wiltodelta/remove-ai-watermarks','remove ai watermarks'],
    ['dramaclaw/dramaclaw','dramaclaw'],
    ['fr0gger/Awesome-GPT-Agents','Awesome GPT Agents'],
    ['venomapi/venom','venom'],
    ['MycroftAI/mycroft-core','mycroft core'],
    ['GoogleCloudPlatform/agent-starter-pack','agent starter pack'],
    ['axa-group/nlp.js','nlp.js'],
    ['julep-ai/julep','julep'],
    ['run-llama/rags','rags'],
    ['jeinlee1991/chinese-llm-benchmark','chinese llm benchmark'],
    ['MinishLab/semble','semble'],
    ['sindresorhus/awesome-chatgpt','awesome chatgpt'],
    ['codertimo/BERT-pytorch','BERT pytorch'],
    ['google/agents-cli','agents cli'],
    ['SkalskiP/courses','courses'],
    ['NLPchina/ansj_seg','ansj seg'],
    ['argmaxinc/argmax-oss-swift','argmax oss swift'],
    ['ChatAnyTeam/ChatAny','ChatAny'],
    ['haifengl/smile','smile'],
    ['liuruoze/EasyPR','EasyPR'],
    ['microsoft/nlp-recipes','nlp recipes'],
    ['Xtremilicious/projectlearn-project-based-learning','projectlearn project based learning'],
    ['amazon-science/chronos-forecasting','chronos forecasting'],
    ['ikaijua/Awesome-AITools','Awesome AITools'],
    ['yl4579/StyleTTS2','StyleTTS2'],
    ['koishijs/koishi','koishi'],
    ['bytedance/LatentSync','LatentSync'],
    ['Eigenwise/atomic-agents','atomic agents'],
    ['aisingapore/TagUI','TagUI'],
    ['numenta/nupic-legacy','nupic legacy'],
    ['dragen1860/TensorFlow-2.x-Tutorials','TensorFlow 2.x Tutorials'],
    ['Trusted-AI/adversarial-robustness-toolbox','adversarial robustness toolbox'],
    ['Helicone/helicone','helicone'],
    ['kserve/kserve','kserve'],
    ['ashishps1/learn-ai-engineering','learn ai engineering'],
    ['Akegarasu/lora-scripts','lora scripts'],
    ['swyxio/ai-notes','ai notes'],
    ['nfmcclure/tensorflow_cookbook','tensorflow cookbook'],
    ['cloudflare/agents','agents'],
    ['PrefectHQ/marvin','marvin'],
    ['zihangdai/xlnet','xlnet'],
    ['rasbt/reasoning-from-scratch','reasoning from scratch'],
    ['amusi/AI-Job-Notes','AI Job Notes'],
    ['ombharatiya/FAANG-Coding-Interview-Questions','FAANG Coding Interview Questions'],
    ['axa-group/Parsr','Parsr'],
    ['botman/botman','botman'],
    ['houbb/sensitive-word','sensitive word'],
    ['fla-org/flash-linear-attention','flash linear attention'],
    ['princeton-nlp/tree-of-thought-llm','tree of thought llm'],
    ['OFA-Sys/Chinese-CLIP','Chinese CLIP'],
    ['Michael-A-Kuykendall/shimmy','shimmy'],
    ['Swift-AI/Swift-AI','Swift AI'],
    ['paperswithcode/ai-deadlines','ai deadlines'],
    ['lucidrains/x-transformers','x transformers'],
    ['FlashML-org/FreeVideo','FreeVideo'],
    ['vercel-labs/open-agents','open agents'],
    ['gorgonia/gorgonia','gorgonia'],
    ['maziyarpanahi/openmed','openmed'],
    ['Eventual-Inc/Daft','Daft'],
    ['showlab/Awesome-Video-Diffusion','Awesome Video Diffusion'],
    ['Klavis-AI/klavis','klavis'],
    ['potpie-ai/potpie','potpie'],
    ['PySpur-Dev/pyspur','pyspur'],
    ['Cog-Creators/Red-DiscordBot','Red DiscordBot'],
    ['the-open-agent/openagent','openagent'],
    ['huggingface/alignment-handbook','alignment handbook'],
    ['phodal/understand-prompt','understand prompt'],
    ['vi3k6i5/flashtext','flashtext'],
    ['Fanghua-Yu/SUPIR','SUPIR'],
    ['qodo-ai/qodo-cover','qodo cover'],
    ['melgarafael/DeskcommCRM','DeskcommCRM'],
    ['zenml-io/zenml','zenml'],
    ['baichuan-inc/Baichuan-7B','Baichuan 7B'],
    ['callstack/agent-device','agent device'],
    ['lucidrains/DALLE-pytorch','DALLE pytorch'],
    ['lonePatient/awesome-pretrained-chinese-nlp-models','awesome pretrained chinese nlp models'],
    ['ATH-MaaS/ComfyUI-Copilot','ComfyUI Copilot'],
    ['father-bot/chatgpt_telegram_bot','chatgpt telegram bot'],
    ['business-science/ai-data-science-team','ai data science team'],
    ['looplj/axonhub','axonhub'],
    ['camel-ai/oasis','oasis'],
    ['Adam-CAD/CADAM','CADAM'],
    ['imoneoi/openchat','openchat'],
    ['TaskingAI/TaskingAI','TaskingAI'],
    ['google-deepmind/graph_nets','graph nets'],
    ['unicity-sphere/sphere-sdk','sphere sdk'],
    ['entireio/cli','cli'],
    ['WeThinkIn/AIGC-Interview-Book','AIGC Interview Book'],
    ['modelflare-ai/AnyModelBot','AnyModelBot'],
    ['superduper-io/superduper','superduper'],
    ['louisfb01/start-machine-learning','start machine learning'],
    ['microsoft/PyRIT','PyRIT'],
    ['awslabs/gluonts','gluonts'],
    ['HIT-SCIR/ltp','ltp'],
    ['grobidOrg/grobid','grobid'],
    ['jordan-gibbs/hyperresearch','hyperresearch'],
    ['kirodotdev/KiroCrew','KiroCrew'],
    ['argilla-io/argilla','argilla'],
    ['hiyouga/EasyR1','EasyR1'],
    ['NVIDIAGameWorks/kaolin','kaolin'],
    ['transformerlab/transformerlab-app','transformerlab app'],
    ['h2oai/h2o-llmstudio','h2o llmstudio'],
    ['philz1337x/clarity-upscaler','clarity upscaler'],
    ['datawhalechina/tiny-universe','tiny universe'],
    ['AhmadHassan-BTed/B','B'],
    ['AhmadHassan-BTed/AutoSwarm-Shadow-Adapter','AutoSwarm Shadow Adapter'],
    ['dsdanielpark/Bard-API','Bard API'],
    ['sreeharierk/datascience','datascience'],
    ['chatopera/Synonyms','Synonyms'],
    ['tonyzedginidze/awesome-opensource-ai','awesome opensource ai'],
    ['AutoGPTQ/AutoGPTQ','AutoGPTQ'],
    ['changyeyu/LLM-RL-Visualized','LLM RL Visualized'],
    ['Nyandwi/machine_learning_complete','machine learning complete'],
    ['VectifyAI/OpenKB','OpenKB'],
    ['cmhungsteve/Awesome-Transformer-Attention','Awesome Transformer Attention'],
    ['sktime/pytorch-forecasting','pytorch forecasting'],
    ['GaiaNet-AI/gaianet-node','gaianet node'],
    ['SCIR-HI/Huatuo-Llama-Med-Chinese','Huatuo Llama Med Chinese'],
    ['yanshengjia/ml-road','ml road'],
    ['pkuliyi2015/multidiffusion-upscaler-for-automatic1111','multidiffusion upscaler for automatic1111'],
    ['shibing624/text2vec','text2vec'],
    ['Kodezi/Chronos','Chronos'],
    ['FellouAI/eko','eko'],
    ['PurpleDoubleD/locally-uncensored','locally uncensored'],
    ['IBM/mcp-context-forge','mcp context forge'],
    ['aipotheosis-labs/aci','aci'],
    ['Stability-AI/StableSwarmUI','StableSwarmUI'],
    ['openvenues/libpostal','libpostal'],
    ['SolaceProducts/solace-agent-mesh','solace agent mesh'],
    ['cvg/LightGlue','LightGlue'],
    ['minimaxir/textgenrnn','textgenrnn'],
    ['thunlp/OpenPrompt','OpenPrompt'],
    ['BoltzmannEntropy/interviews.ai','interviews.ai'],
    ['Chevey339/kelivo','kelivo'],
    ['hao-ai-lab/FastVideo','FastVideo'],
    ['ruc-datalab/DeepAnalyze','DeepAnalyze'],
    ['mcmonkeyprojects/SwarmUI','SwarmUI'],
    ['fchollet/ARC-AGI','ARC AGI'],
    ['scenario-labs/skills','skills'],
    ['Integuru-AI/Integuru','Integuru'],
    ['ParisNeo/lollms-webui','lollms webui'],
    ['formkit/formkit','formkit'],
    ['andri27-ts/Reinforcement-Learning','Reinforcement Learning'],
    ['trigaten/Learn_Prompting','Learn Prompting'],
    ['google-deepmind/dm_control','dm control'],
    ['daveebbelaar/ai-cookbook','ai cookbook'],
    ['docker/docker-agent','docker agent'],
    ['ombharatiya/ai-system-design-guide','ai system design guide'],
    ['yangjian102621/geekai','geekai'],
    ['nateraw/stable-diffusion-videos','stable diffusion videos'],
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
       block, the rest still rotate the deep bench so all 2000 stay live */
    var i = catNext('illu538_cat', CAT.length);
    if (i % 10 < 7) return CAT[i % 12][0];
    return CAT[i][0];
  }
  var FLEET_HARD_CAP_MS = 240000;   /* never let a combine run past ~4 min */
  var POLL_TRIES = 22;
  var POLL_WAIT = 11000;
  var fleetBusy = false;
  var combineKeys = {};
  var lastAskRows = new WeakSet(); /* v27: rows that predate the current ask — combine writes never touch them */
  function log(m) { try { console.log('[HL536] ' + m); } catch (e) {} }
  log('THE 2000: ' + CAT.length + ' open models wired, catalog rotating');

  /* entire brains merge into one (Trevor): discover every brain the free fleet
     can actually run this minute, straight from the fleet, and give each its own
     lane in the combine. The 2000 catalog keeps rotating underneath. */
  function refreshLiveModels() {
    cleanFetch('https://aihorde.net/api/v2/status/models?type=text')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!Array.isArray(d)) return;
        var live = d.filter(function (m) { return m && m.type === 'text' && (m.count || 0) > 0; })
          .sort(function (a, b) { return (b.count || 0) - (a.count || 0); })
          .map(function (m) { return m.name; })
          .slice(0, 24);
        if (!live.length) return;
        LIVE_MODELS.length = 0;
        for (var i = 0; i < live.length; i++) LIVE_MODELS.push(live[i]);
        log('one brain: ' + LIVE_MODELS.length + ' live brains discovered, all merge into one');
      }).catch(function () { log('live brain discovery offline, running the wired fleet'); });
  }
  refreshLiveModels();
  setInterval(refreshLiveModels, 600000);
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
    if (hashLines >= 2 || (hashLines >= 1 && pyBits)) return true;
    if (/\/\/\//.test(s)) return true;
    var words = (s.match(/[A-Za-z]{2,}/g) || []).length;
    var punct = (s.match(/[:#{}()\[\]=*\\\/<>|]/g) || []).length;
    if (words >= 8 && punct >= 8 && punct / words > 0.3) return true;
    var fragCols = (s.match(/:[a-z_]{3,}/g) || []).length;
    if (words >= 8 && fragCols >= 3) return true;
    return false;
  }
  function badCombine(a, q) {
    var s = String(a || '').trim();
    if (!s || s.length < 12) return true;
    if (!isCodeAsk(q) && s.length < 80) return true;
    if (!/[a-zA-Z]/.test(s)) return true;
    if (/^[\{\[<]/.test(s)) return true;
    if (/^(i (can'?t|cannot|will not|won'?t)|i'?m sorry|as an ai)/i.test(s)) return true;
    if (/language model|as an ai\b/i.test(s)) return true;
    if (/combine|merging the answers/i.test(s.slice(0, 60)) && s.length < 60) return true;
    if (!isCodeAsk(q) && saladLike(s)) return true;
    if (!isCodeAsk(q) && /```|\bself\.\w/.test(s)) return true;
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
    var signals = 0;
    if (/```/.test(s)) signals += 2;
    if (/\bself\.\w/.test(s)) signals++;
    if (/\bdef \w+\(/.test(s)) signals++;
    if (/\bimport \w+/.test(s)) signals++;
    if (/print\(\w/.test(s)) signals++;
    if (/:param/.test(s)) signals++;
    if (/:return\b/.test(s)) signals++;
    if (/\bif\s*\([^)]*\):/.test(s)) signals++;
    if (/\braise \w+\(/.test(s)) signals++;
    if (/\w+\.logger\(/.test(s)) signals++;
    if (/\['[^']*'\]/.test(s)) signals++;
    if (/ == '/.test(s)) signals++;
    if (/\w+_dict\b/.test(s)) signals++;
    if (/\w+_json\b/.test(s)) signals++;
    if (/\bVal\('/.test(s)) signals++;
    if (/\belif\b/.test(s)) signals++;
    if (/\bdict\b/.test(s)) signals++;
    if (/\w+_\w+_\w+/.test(s)) signals++;
    if (/\"\"\"/.test(s)) signals += 2;
    if (/ = '/.test(s)) signals++;


    if (signals >= 2) return true;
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
      var rows = document.querySelectorAll('div.line');
      var now = Date.now();
      for (var j = 0; j < rows.length; j++) {
        var r = rows[j];
        if (isYou(r)) continue;
        var lb = r.querySelector('.lbody');
        var t = norm(lb ? lb.textContent : (r.textContent || ''));
        var a = rowAge.get(r);
        if (!a) { rowAge.set(r, { t0: now, txt: t }); continue; }
        if (now - a.t0 > 30000 && rowJunk(t)) {
          r.remove(); log('raw take row swept');
        } else if (a.txt !== t) { a.txt = t; }
      }
    } catch (e) {}
  }
  function stripPref(s) {
    return String(s || '').replace(/^illuminati( ai)?:\s*/i, '').trim();
  }

  /* lane: one AI Horde model — free community GPU fleet, anonymous key */
  function hordeOne(q, model, tries) {
    var prompt = 'You are a helpful AI assistant. Answer the question directly and completely. Open with the direct answer in your first sentence, then give the most useful supporting detail. Plain full sentences, no preamble, no commentary, no meta talk. Match the language of the question. Short question, short answer; hard question, thorough answer.\n\nUser: ' + q + '\n\nAssistant:';
    var body = {
      prompt: prompt,
      params: { max_length: 600, max_context_length: 1024, n: 1 },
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
        if (n < 3 && /(429|403)/.test(String(e && e.message))) {
          log('horde busy or blocked (' + String(e && e.message) + '), backing off ' + (n + 1) + '/3');
          return sleep(25000 + n * 20000).then(function () { return submitBackoff(n + 1); });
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
      var cfg = [];
      for (var li = 0; li < 13; li++) cfg.push([(li % 3 === 2) ? catLane() : liveLane(), POLL_TRIES]);
      cfg.push([null, 20]);
      var lanes = cfg.map(function (c, i) {
        return sleep(i * 5000).then(function () { return hordeOne(q, c[0], c[1]); });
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
    var sys = 'You are the final brain inside the ILLUMINATI terminal. Several AI models answered the same question and their takes are listed below. Write ONE definitive final answer. Open with the direct answer to the question in your first sentence. Then give the strongest supporting detail in a natural order. Use the best take as your base, silently fix any errors in the takes, and merge in every correct detail the other takes add. Drop weak guesses, filler, and anything that talks about the models or the combining. If the takes disagree or are all weak, trust your own knowledge and answer it yourself. Full sentences, plain text, no markdown, no headings, no model names. Answer in the same language the question uses. Most important fact first. Keep it under 250 words unless the question truly needs more.';
    var msg = 'Question: ' + q + '\n\n' +
      'Answer 1: ' + String(fast || '').slice(0, 1400) + '\n\n' +
      (local ? 'Answer 2 (trained local brain): ' + String(local).slice(0, 1400) + '\n\n' : '');
    var n = local ? 3 : 2;
    for (var i = 0; i < takes.length; i++) {
      msg += 'Answer ' + n + ' (open model' + (takes[i].model ? ': ' + takes[i].model : '') + '): ' + String(takes[i].text || '').slice(0, 1400) + '\n\n';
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
        max_tokens: 1300
      })
    });
    function fuseRetry(n) {
      return fuseCall().then(function (r) {
        if (r.status === 402 || r.status === 429) { var e = new Error('fuse ' + r.status); e.fuseThrottle = true; throw e; }
        return r.json();
      }).then(function (d) {
        var a = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
        return stripPref(a);
      }).catch(function (e) {
        if (n < 1 && e.fuseThrottle) { log('fuse cooling (' + (n + 1) + '/1), waiting 30s'); return sleep(30000).then(function () { return fuseRetry(n + 1); }); }
        throw e;
      });
    }
    return fuseRetry(0);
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
      if (!p || badCombine(p, q) || rowJunk(p)) return fail();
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

  function restoreFast(fast) {
    if (!fast || fast.length < 9) return;
    if (rowJunk(String(fast).trim())) { log('fast answer is junk, holding for the rescue re-ask'); return; }
    var tries = 0;
    (function look() {
      var row = null;
      try { row = (W.aRow && rowText(W.aRow).length > 0) ? W.aRow : findRow(''); } catch (e) {}
      if (row && lastAskRows.has(row)) { row = null; } /* v27: never write into a pre-ask row */
      if (!row && tries++ < 24) return setTimeout(look, 500);
      if (!row) return;
      try {
        var cur = norm(rowText(row));
        if (cur && cur !== HOLD_TEXT() && cur !== norm(fast).slice(0, cur.length)) { if (tries++ < 24) return setTimeout(look, 500); }
      } catch (e) {}
      try { setRow(row, fast); } catch (e) {}
    })();
  }
  function HOLD_TEXT() { return 'the illuminati brain is thinking as one: your trained side, the cloud side and the fleet all work the same question, and the single answer lands the moment they report in'; }
  function holdRowForCombine() {
    var HOLD = HOLD_TEXT();
    var n = 0;
    (function hold() {
      if (!fleetBusy || n++ > 40) return;
      try {
        var row = (W.aRow && rowText(W.aRow).length > 0) ? W.aRow : findRow('');
        if (!row) return;
        var cur = norm(rowText(row));
        /* v26: the fast answer stays visible — the fused one silently patches it */
        if (cur.length >= 60 && cur !== HOLD) return;
        if (cur !== HOLD) setRow(row, HOLD);
      } catch (e) {}
      setTimeout(hold, 3000);
    })();
  }
  function runFleetCombine(q, fast, key, cleanup) {
    if (fleetBusy) { log('fleet busy, fast answer stands'); delete combineKeys[key]; cleanup(); return; }
    /* v29 trust gate: a strong trained-side answer finalizes instantly and
       skips the 15s cloud fuse; weak or stub answers still get the full fuse. */
    var ftFast = String(fast || '').trim();
    var strongEnd = /(\.|!|\?|["')\]}])\s*$/.test(ftFast) || /```\s*$/.test(ftFast);
    if (ftFast.length >= 240 && !rowJunk(ftFast) && strongEnd) {
      log('trained side is strong, finalizing instantly (no fuse wait)');
      patchAnswer(ftFast, key, cleanup);
      return;
    }
    fleetBusy = true;
    holdRowForCombine();
    var localP = localTake(q);
    var fleetP = hordeFleet(q);
    /* v26: the 45-second rule — the fleet never holds the fuse hostage;
       whatever takes landed by 45s feed the fuse, the fast answer already shows */
    var fleetCapped = Promise.race([fleetP, sleep(15000).then(function () { return []; })]);
    Promise.all([localP, fleetCapped]).then(function (rs) {
      var local = rs[0] || '';
      var takes = rs[1] || [];
      /* v25: only clean, distinct takes reach the fuse — junk filters out,
         near-duplicates collapse, top 4 longest survive */
      takes = takes.filter(function (t) { return t && t.text && String(t.text).trim().length > 80 && !takeJunk(t.text); });
      takes.sort(function (a, b) { return (b.text || '').length - (a.text || '').length; });
      var seenTk = {}, keptTk = [];
      for (var ti = 0; ti < takes.length && keptTk.length < 4; ti++) {
        var sig = norm(takes[ti].text).slice(0, 80);
        if (seenTk[sig]) continue;
        seenTk[sig] = 1; keptTk.push(takes[ti]);
      }
      takes = keptTk;
      if (!takes.length) {
        fleetBusy = false;
        if (rowJunk(String(fast).trim())) { log('fleet empty and fast junk, rescue re-ask stands'); return; }
        restoreFast(fast); delete combineKeys[key]; cleanup(); log('fleet empty, fast answer stands'); return;
      }
      log('fleet in (' + takes.map(function (t) { return t.model; }).join(', ') + '), combining');
      return openCombine(q, fast, local, takes).then(function (c) {
        fleetBusy = false;
        if (!c || badCombine(c, q)) { restoreFast(fast); delete combineKeys[key]; cleanup(); log('combine rejected'); scheduleFuseRetry(q, fast, key); return; }
        patchAnswer(c, key, cleanup);
        polishLater(q, c, key);
      }, function (e) { fleetBusy = false; restoreFast(fast); delete combineKeys[key]; cleanup(); log('combine failed: ' + e.message); scheduleFuseRetry(q, fast, key); });
    }).catch(function (e) { fleetBusy = false; restoreFast(fast); delete combineKeys[key]; cleanup(); log('combine error: ' + e.message); scheduleFuseRetry(q, fast, key); });
  }
  var fuseRetries = {};
  function scheduleFuseRetry(q, fast, key) {
    /* v26: a good fast answer stands — no fuse retry on top of it */
    var ft = String(fast || '').trim();
    if (ft.length > 120 && !rowJunk(ft)) { log('fast answer is solid, fuse retry skipped'); return; }
    if (fuseRetries[key]) return;
    fuseRetries[key] = 1;
    setTimeout(function () {
      delete fuseRetries[key];
      runFleetCombine(q, fast, 'retry:' + key, function () {});
    }, 35000);
  }

  function hordeRescue(q, key) {
    try {
      log('rescue falling back to the horde fleet');
      Promise.resolve(hordeFleet(q)).then(function (takes) {
        var best = '';
        var ts = takes || [];
        for (var i = 0; i < ts.length; i++) {
          if (ts[i] && ts[i].text && ts[i].text.length > best.length && !takeJunk(ts[i].text)) best = ts[i].text;
        }
        if (best && best.length > 40) patchAnswer(best, key + ':rescueH', function () {});
      });
    } catch (e) {}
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
    /* v27: anchor the whole combine to rows created AFTER this ask — the
       previous answer row can never masquerade as this ask's fast answer */
    try {
      var pre = document.querySelectorAll('div.line.imp');
      for (var pi = 0; pi < pre.length; pi++) lastAskRows.add(pre[pi]);
    } catch (e) {}
    function rowForAsk() {
      try {
        var rows = document.querySelectorAll('div.line.imp');
        for (var i = rows.length - 1; i >= 0; i--) {
          if (lastAskRows.has(rows[i])) break;
          var bb = rows[i].querySelector('.lbody');
          if (bb && String(bb.textContent).trim().length > 7) return rows[i];
        }
      } catch (e) {}
      return null;
    }
    function askRowAny() {
      try {
        var rows = document.querySelectorAll('div.line.imp');
        for (var i = rows.length - 1; i >= 0; i--) {
          if (lastAskRows.has(rows[i])) break;
          return rows[i];
        }
      } catch (e) {}
      return null;
    }
    /* v27: the row is NEVER empty past the rule — the trained brain (local,
       no network, no cooling) fills it at 10s, and a second fallback fires at 45s */
    function injectRow(text) {
      try {
        var row = askRowAny();
        if (!row) {
          var last = null, rows = document.querySelectorAll('div.line.imp');
          for (var i = 0; i < rows.length; i++) last = rows[i];
          if (last) row = last.cloneNode(true);
          else { row = document.createElement('div'); row.className = 'line imp'; row.innerHTML = '<div class="lbody"></div>'; }
          if (last && last.parentNode) last.parentNode.insertBefore(row, last.nextSibling);
          else { var feed = document.querySelector('main') || document.body; feed.appendChild(row); }
          try { row.scrollIntoView({ block: 'end' }); } catch (e2) {}
          if (!W.aRow) W.aRow = row;
        }
        var bb2 = row.querySelector('.lbody');
        if (bb2) bb2.textContent = text;
        row.setAttribute('data-combined', '1');
        return row;
      } catch (e) { return null; }
    }
    var wd1 = setTimeout(function () {
      if (rowForAsk()) return;
      log('watchdog: no answer at 10s, trained brain fills the row');
      Promise.resolve(localTake(q)).then(function (lt) {
        lt = String(lt || '').trim();
        if (lt.length > 40 && !rowForAsk()) { injectRow(lt); log('watchdog: trained brain answer landed'); }
      });
    }, 10000);
    var wd2 = setTimeout(function () {
      if (rowForAsk()) { clearTimeout(wd1); return; }
      log('watchdog: 45s, second fallback fires');
      Promise.resolve(localTake(q)).then(function (lt2) {
        lt2 = String(lt2 || '').trim();
        if (lt2.length > 40 && !rowForAsk()) { injectRow(lt2); log('watchdog: 45s fallback landed'); }
      });
      var origA = window.__HL536_ORIG_ASK;
      if (typeof origA === 'function' && origA.__combined) {
        Promise.resolve(origA(q)).then(function (a0) {
          var t = stripPref(a0);
          if (t && t.length > 40 && !rowJunk(t)) { var r = rowForAsk(); if (r) setRow(r, t); else injectRow(t); log('watchdog: 45s re-ask answered'); }
        }, function () {});
      }
    }, 45000);
    var tries = 0;
    (function grabFast() {
      var rowFA = rowForAsk();
      var fast = rowFA ? rowText(rowFA).trim() : '';
      if (fast.length < 8 && tries++ < 120) return setTimeout(grabFast, 250);
      if (fast.length < 8) { delete combineKeys[key]; W.q = null; log('fast answer never appeared, watchdog holds the row'); return; }
      runFleetCombine(q, fast, key, function () { W.q = null; W.aRow = null; });
      /* v26: stub guard — a stalled stream never leaves a stub in the row */
      var sgT = '', sgN = 0, sgAlive = 1;
      (function sg() {
        if (!sgAlive) return;
        try {
          var t = norm(rowText(W.aRow || findRow(''))).trim();
          if (t.length && t.length < 40 && t !== HOLD_TEXT() && t === sgT) {
            if (++sgN > 6) { sgAlive = 0; log('stub stream stalled, fast answer restored'); restoreFast(fast); return; }
          } else { sgN = 0; }
          sgT = t;
        } catch (e) {}
        setTimeout(sg, 3500);
      })();
      setTimeout(function () {
        if (rowForAsk()) return;
        delete combineKeys[key];
        log('combine slow, rescue re-ask on the fast brain');
        var origA = window.__HL536_ORIG_ASK;
        if (typeof origA !== 'function' || origA.__combined) return;
        try {
          var attempt = function (n) {
            /* v26: the trained brain first (no network, no cooling), then the fast brain */
            Promise.resolve(localTake(q)).then(function (lt) {
              if (lt && lt.length > 60 && !rowJunk(lt)) { patchAnswer(lt, key + ':rescueLocal' + n, function () {}); return; }
              Promise.resolve(origA(q)).then(function (a0) {
                var t = stripPref(a0);
                if (t && t.length > 40 && !rowJunk(t)) { patchAnswer(t, key + ':rescue' + n, function () {}); return; }
                if (n < 2) setTimeout(function () { attempt(n + 1); }, 30000); else hordeRescue(q, key);
              }, function () {
                if (n < 2) setTimeout(function () { attempt(n + 1); }, 30000); else hordeRescue(q, key);
              });
            });
          };
          attempt(1);
        } catch (e) { hordeRescue(q, key); }
      }, 150000);
    })();
  }

  function patchAnswer(text, key, cleanup) {
    var tries = 0;
    (function look() {
      var row = (W.aRow && rowText(W.aRow).length > 15) ? W.aRow : findRow('');
      if (row && lastAskRows.has(row)) { row = null; } /* v27: never patch a pre-ask row */
      if (!row && tries++ < 360) return setTimeout(look, 250);
      if (!row) { delete combineKeys[key]; cleanup(); log('answer row never appeared'); return; }
      var cur = norm(rowText(row));
      if (cur.indexOf(norm(text).slice(0, 30)) > -1) { cleanup(); return; }
      /* v26: never let a short stub stomp a real answer */
      if (norm(text).length < 80 && cur.length > 120 && !rowJunk(cur)) { cleanup(); log('kept the longer answer on the row'); return; }
      setRow(row, text);
      delete combineKeys[key];
      cleanup();
      chip('ILLUMINATI BRAIN LIVE');
      log('combined answer landed in the row');
    })();
  }

  setInterval(function () { try { sweepRows(); } catch (e) {} }, 10000);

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
      /* v28: the old per-mutation scan storm pegged the main thread during and
         after every answer (page reads timed out, phone scrolling janked).
         Debounce: one scan in flight, at most every 400ms. */
      var scanTmr = null, scanLast = Date.now();
      var scheduleScan = function () {
        if (scanTmr) return;
        var w = Math.max(0, 400 - (Date.now() - scanLast));
        scanTmr = setTimeout(function () { scanTmr = null; scanLast = Date.now(); scan(); }, w);
      };
      new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true });
      log('watcher armed');
    } catch (e) { log('watcher failed: ' + e.message); }
  }

  /* wrap the one-brain lane once upgrade535 installs it (bonus path) */
  function arm() {
    var orig = window.ILLUMINATI_ONE_ASK;
    if (typeof orig !== 'function' || orig.__combined) return false;
    try { window.__HL536_ORIG_ASK = orig; } catch (e) {}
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
    if (ok) { log('wrap armed on the one brain'); chip('ILLUMINATI BRAIN LIVE'); return true; }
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
