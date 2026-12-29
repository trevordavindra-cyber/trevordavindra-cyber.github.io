'use strict';
(function(){
/* ============================================================
   VISUAL INTELLIGENCE AI — unified real-time visual speech + gaze
   Modules: CameraInput, FacialLandmarkDetector, VisualSpeechRecognition,
   EyeGazeEstimator, TemporalAnalyzer, ConfidenceEvaluator,
   SessionController, UserInterface.
   Lip reading: Auto-AVSR LRS3_V_WER19.1 encoder+CTC head, int8 ONNX
   (research/non-commercial terms), greedy CTC, runs fully on-device.
   Landmarks: MediaPipe Face Detection (crop keypoints, matches the
   model's training preprocessing) + Face Mesh with iris refinement.
   Nothing is uploaded. Uncertain results are always labeled.
   ============================================================ */
const HF='https://huggingface.co/eschmechel/auto-avsr-lrs3-vsr-int8-onnx/resolve/main/';
const MODEL_URL=HF+'lipread_ctc.int8.onnx';
const TOKENS_URL=HF+'tokens.json';
const MODEL_BYTES=203357712;
const FD_VER='0.4.1633559619', FM_VER='0.4.1633559619';
const FD_JS='https://cdn.jsdelivr.net/npm/@mediapipe/face_detection@'+FD_VER+'/face_detection.js';
const FM_JS='https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@'+FM_VER+'/face_mesh.js';
const REF=[[102.0739,94.2723],[156.3613,93.5782],[129.0037,135.9034],[129.3134,157.8230]];
const W_CROP=88,H_CROP=88,W_PATCH=96,H_PATCH=96,TARGET=256;
const N_TOKENS=5049;
const MAX_BUF=500, CHUNK=100, MIN_SEG=16, SIL_END=18;
const CONF_OK=0.5, FPS_TARGET=25;

const $=id=>document.getElementById(id);
const now=()=>performance.now();
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const fmtT=()=>new Date().toTimeString().slice(0,8);

const S={
  mode:'boot',running:false,paused:false,consented:false,
  tokens:null,session:null,modelReady:false,meshReady:false,
  stream:null,capT:0,frameNo:0,fpsEma:0,lastGazeLabel:null,
  kptBuf:[],buf:[],prevG:null,energyBase:6,speaking:false,silF:0,segStart:0,
  busy:false,
  gaze:{ema:[0,0],votes:[],centroids:null,lastConf:0,closed:0,noFace:true,yaw:0,pitch:0,irisL:null,irisR:null,_calSamples:null},
  cal:null,events:[],t0:null,
  selftest:new URLSearchParams(location.search).has('selftest')
};

/* ---------------- UI helpers ---------------- */
function chip(el,txt,cls){el.textContent=txt;el.className='chip'+(cls?' '+cls:'');}
function st(el,txt,cls){el.textContent=txt;el.className='state'+(cls?' '+cls:'');}
function tlAdd(kind,text){
  const t=fmtT();S.events.push({t,kind,text});
  const d=document.createElement('div');d.className='tl '+kind;
  const a=document.createElement('span');a.className='t';a.textContent=t;
  const b=document.createElement('span');b.textContent=text;
  d.appendChild(a);d.appendChild(b);
  const box=$('timeline');box.prepend(d);
  while(box.children.length>80)box.removeChild(box.lastChild);
}
function setSpeech(txt,conf){
  const confirmed=conf>=CONF_OK;
  const box=$('speechText');box.textContent='';
  const s=document.createElement('span');
  s.className=confirmed?'c':'u';
  s.textContent=txt?(txt+(confirmed?'':'  (UNCERTAIN)')):'— nothing readable —';
  box.appendChild(s);
  $('speechConf').textContent=Math.round(conf*100)+'%';
  $('speechBar').style.width=Math.round(conf*100)+'%';
}

/* ---------------- model storage ---------------- */
function idb(){return new Promise((res,rej)=>{
  const r=indexedDB.open('vsi-model',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('m');
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
function idbGet(k){return idb().then(db=>new Promise((res,rej)=>{
  const q=db.transaction('m').objectStore('m').get(k);
  q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error);}));}
function idbPut(k,v){return idb().then(db=>new Promise((res,rej)=>{
  const q=db.transaction('m','readwrite').objectStore('m').put(v,k);
  q.onsuccess=()=>res();q.onerror=()=>rej(q.error);}));}

async function loadTokens(){
  const r=await fetch(TOKENS_URL);
  if(!r.ok)throw new Error('tokens fetch HTTP '+r.status);
  const t=await r.json();
  if(!Array.isArray(t)||t.length!==N_TOKENS)throw new Error('unexpected tokens format');
  return t;
}
function loadScript(src){return new Promise((res,rej)=>{
  const s=document.createElement('script');s.src=src;s.onload=res;
  s.onerror=()=>rej(new Error('script load failed: '+src));document.head.appendChild(s);});}

async function getModel(){
  const c=await idbGet('onnx').catch(()=>null);
  if(c&&c.byteLength>1e8){$('loadMsg').textContent='model loaded from cache';return c;}
  const r=await fetch(MODEL_URL);
  if(!r.ok)throw new Error('model fetch HTTP '+r.status);
  const reader=r.body.getReader();const chunks=[];let got=0;
  for(;;){const step=await reader.read();if(step.done)break;
    chunks.push(step.value);got+=step.value.length;
    const p=Math.min(99,Math.round(got/MODEL_BYTES*100));
    $('loadBar').style.width=p+'%';
    $('loadMsg').textContent='downloading lip-reading model '+p+'% ('+Math.round(got/1048576)+' / 194 MB, one time, cached after)';
  }
  const total=chunks.reduce((a,c)=>a+c.length,0);
  const out=new Uint8Array(total);let off=0;
  for(const c of chunks){out.set(c,off);off+=c.length;}
  idbPut('onnx',out.buffer).catch(()=>{});
  return out.buffer;
}

async function loadModels(){
  st($('stSpeech'),'LOADING','warn');
  $('loadWrap').style.display='block';
  ort.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
  ort.env.wasm.numThreads=1;
  S.tokens=await loadTokens();
  const buf=await getModel();
  $('loadMsg').textContent='building inference engine...';
  S.session=await ort.InferenceSession.create(buf,{executionProviders:['wasm']});
  S.modelReady=true;
  $('speechModel').textContent='AUTO-AVSR LRS3 (int8, on-device)';
  $('loadWrap').style.display='none';
  st($('stSpeech'),'READY','on');
}

/* ---------------- mediapipe ---------------- */
let fd=null,fm=null;
function initMediaPipe(){
  fd=new FaceDetection({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/face_detection@'+FD_VER+'/'+f});
  fd.setOptions({model:'short',minDetectionConfidence:0.5});
  fd.onResults(onFD);
  fm=new FaceMesh({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@'+FM_VER+'/'+f});
  fm.setOptions({maxNumFaces:1,refineLandmarks:true,minDetectionConfidence:0.5,minTrackingConfidence:0.5});
  fm.onResults(onFM);
  S.meshReady=true;
  st($('stGaze'),'READY','on');
  if(S.running)$('bCal').disabled=false;
}

/* ---------------- geometry: similarity transform ---------------- */
function similarityTransform(src,dst){
  const n=src.length;let sx=0,sy=0,dx=0,dy=0;
  for(let i=0;i<n;i++){sx+=src[i][0];sy+=src[i][1];dx+=dst[i][0];dy+=dst[i][1];}
  sx/=n;sy/=n;dx/=n;dy/=n;
  let a=0,b=0,ss=0,sd=0;
  for(let i=0;i<n;i++){
    const x1=src[i][0]-sx,y1=src[i][1]-sy,x2=dst[i][0]-dx,y2=dst[i][1]-dy;
    a+=x1*x2+y1*y2;b+=x1*y2-y1*x2;ss+=x1*x1+y1*y1;sd+=x2*x2+y2*y2;
  }
  const s=Math.sqrt(sd/Math.max(ss,1e-9));
  const h=Math.hypot(a,b);if(h<1e-9)return[1,0,0,1,dx-sx,dy-sy];
  const c=a/h,sn=b/h;
  const m00=s*c,m01=-s*sn,m10=s*sn,m11=s*c;
  return[m00,m01,m10,m11,dx-(m00*sx+m01*sy),dy-(m10*sx+m11*sy)];
}
const warpC=document.createElement('canvas');warpC.width=TARGET;warpC.height=TARGET;
const wctx=warpC.getContext('2d');
const patchC=document.createElement('canvas');patchC.width=W_PATCH;patchC.height=H_PATCH;
const pctx=patchC.getContext('2d',{willReadFrequently:true});
const cropC=document.createElement('canvas');cropC.width=W_CROP;cropC.height=H_CROP;
const cctx=cropC.getContext('2d',{willReadFrequently:true});

function makeCrop(video,k){
  const M=similarityTransform(k,REF);
  wctx.setTransform(1,0,0,1,0,0);wctx.clearRect(0,0,TARGET,TARGET);
  wctx.setTransform(M[0],M[2],M[1],M[3],M[4],M[5]);
  wctx.drawImage(video,0,0);
  wctx.setTransform(1,0,0,1,0,0);
  const mx=clamp(M[0]*k[3][0]+M[1]*k[3][1]+M[4],W_PATCH/2,TARGET-W_PATCH/2);
  const my=clamp(M[2]*k[3][0]+M[3]*k[3][1]+M[5],H_PATCH/2,TARGET-H_PATCH/2);
  pctx.drawImage(warpC,mx-W_PATCH/2,my-H_PATCH/2,W_PATCH,H_PATCH,0,0,W_PATCH,H_PATCH);
  cctx.drawImage(patchC,4,4,W_CROP,H_CROP,0,0,W_CROP,H_CROP);
  const d=cctx.getImageData(0,0,W_CROP,H_CROP).data;
  const g=new Uint8Array(W_CROP*H_CROP);
  for(let i=0,j=0;i<g.length;i++,j+=4)g[i]=(d[j]*77+d[j+1]*150+d[j+2]*29)>>8;
  return g;
}

/* ---------------- face detection: crops + voice-activity ---------------- */
function onFD(res){
  if(!S.running||S.paused)return;
  const v=$('video');
  let k=null;
  if(res&&res.detections&&res.detections.length){
    let best=0,ba=-1;
    for(let i=0;i<res.detections.length;i++){
      const l=res.detections[i].locations?res.detections[i].locations[0]:null;
      const a=l?l.width*l.height:0;if(a>ba){ba=a;best=i;}
    }
    const lms=res.detections[best].landmarks;
    if(lms&&lms.length>=4){
      const w=v.videoWidth||640,h=v.videoHeight||480;
      k=[0,1,2,3].map(i=>[lms[i].x*w,lms[i].y*h]);
    }
  }
  S.frameNo++;
  let g;
  if(k){
    S.kptBuf.push({k});if(S.kptBuf.length>13)S.kptBuf.shift();
    const m=Math.min(6,S.kptBuf.length-1);
    const sm=[[0,0],[0,0],[0,0],[0,0]];
    for(let j=0;j<=m;j++)for(let p=0;p<4;p++){
      sm[p][0]+=S.kptBuf[S.kptBuf.length-1-j].k[p][0];
      sm[p][1]+=S.kptBuf[S.kptBuf.length-1-j].k[p][1];}
    for(let p=0;p<4;p++){sm[p][0]/=m+1;sm[p][1]/=m+1;}
    const cur=k;
    let cmx=0,cmy=0,smx=0,smy=0;
    for(let p=0;p<4;p++){cmx+=cur[p][0];cmy+=cur[p][1];smx+=sm[p][0];smy+=sm[p][1];}
    for(let p=0;p<4;p++){sm[p][0]+=(cmx-smx)/4;sm[p][1]+=(cmy-smy)/4;}
    g=makeCrop(v,sm);
  }else{
    S.kptBuf.push({k:null});
    g=S.buf.length?new Uint8Array(S.buf[S.buf.length-1].g):new Uint8Array(W_CROP*H_CROP);
  }
  let e=0;
  if(S.prevG){let s=0;for(let i=0;i<g.length;i+=2)s+=Math.abs(g[i]-S.prevG[i]);e=s/(g.length/2);}
  S.prevG=g;
  const valid=!!k;
  S.buf.push({g,t:now(),valid});
  if(S.buf.length>MAX_BUF){S.buf.shift();if(S.segStart>0)S.segStart--;}
  if(!S.speaking)S.energyBase=S.energyBase*0.98+e*0.02;
  const thr=Math.max(S.energyBase*3,4.5);
  if(valid&&e>thr){
    if(!S.speaking){S.speaking=true;S.segStart=Math.max(0,S.buf.length-1);S.silF=0;}
    else S.silF=0;
  }else if(S.speaking){S.silF++;}
  st($('stSpeech'),S.modelReady?(S.speaking?'LISTENING':'READY'):'LOADING',S.modelReady?(S.speaking?'warn':'on'):'warn');
  if(S.modelReady&&!S.busy&&S.speaking){
    const len=S.buf.length-S.segStart;
    if(S.silF>=SIL_END){
      if(len>=MIN_SEG)enqueueVSR();
      S.speaking=false;S.segStart=S.buf.length;
    }else if(len>=CHUNK){enqueueVSR();}
  }
  drawOverlay(k);
}

function drawOverlay(k){
  const c=$('overlay'),v=$('video');
  if(!v.videoWidth)return;
  if(c.width!==v.videoWidth){c.width=v.videoWidth;c.height=v.videoHeight;}
  const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);
  const G=S.gaze;
  if(G.irisL){x.fillStyle='#7ef3ff';x.beginPath();x.arc(G.irisL[0],G.irisL[1],4,0,7);x.fill();}
  if(G.irisR){x.fillStyle='#7ef3ff';x.beginPath();x.arc(G.irisR[0],G.irisR[1],4,0,7);x.fill();}
  if(!k)return;
  let minx=1e9,miny=1e9,maxx=-1e9,maxy=-1e9;
  for(const p of k){minx=Math.min(minx,p[0]);miny=Math.min(miny,p[1]);maxx=Math.max(maxx,p[0]);maxy=Math.max(maxy,p[1]);}
  x.strokeStyle='rgba(56,224,255,.9)';x.lineWidth=2;
  x.strokeRect(minx-14,miny-14,(maxx-minx)+28,(maxy-miny)+28);
}

/* ---------------- face mesh: gaze ---------------- */
function onFM(res){
  if(!S.running||S.paused)return;
  const v=$('video');
  const w=v.videoWidth||640,h=v.videoHeight||480;
  const G=S.gaze;
  const faces=res&&res.multiFaceLandmarks;
  if(!faces||!faces.length){G.noFace=true;return;}
  G.noFace=false;
  const L=faces[0];
  const P=i=>[L[i].x*w,L[i].y*h];
  const irisL=P(468),irisR=P(473);
  G.irisL=irisL;G.irisR=irisR;
  const e33=P(33),e133=P(133),e159=P(159),e145=P(145);
  const e362=P(362),e263=P(263),e386=P(386),e374=P(374);
  const ear=(Math.hypot(e159[0]-e145[0],e159[1]-e145[1])/Math.hypot(e33[0]-e133[0],e33[1]-e133[1])
            +Math.hypot(e386[0]-e374[0],e386[1]-e374[1])/Math.hypot(e362[0]-e263[0],e362[1]-e263[1]))/2;
  G.closed=ear<0.16?Math.min(G.closed+1,30):Math.max(G.closed-2,0);
  // iris offset from eye-corner midpoint, image-space consistent across both eyes
  const hOff=(a,b,ir)=>{const mid=(a[0]+b[0])/2,half=Math.abs(a[0]-b[0])/2||1e-6;return(ir[0]-mid)/half;};
  const vOff=(a,b,ir)=>{const mid=(a[1]+b[1])/2,half=Math.abs(a[1]-b[1])/2||1e-6;return(ir[1]-mid)/half;};
  const r=(hOff(e33,e133,irisL)+hOff(e362,e263,irisR))/2;      // >0 = toward image right = your LEFT
  const vv=(vOff(e159,e145,irisL)+vOff(e386,e374,irisR))/2;    // >0 = down
  G.ema[0]=G.ema[0]*0.6+r*0.4;G.ema[1]=G.ema[1]*0.6+vv*0.4;
  const nose=P(1),c1=P(234),c2=P(454);
  const cd=Math.hypot(c2[0]-c1[0],c2[1]-c1[1])||1e-6;
  G.yaw=Math.asin(clamp((nose[0]-(c1[0]+c2[0])/2)/(cd/2),-1,1))*57.3;
  const me=[(e33[0]+e263[0])/2,(e33[1]+e263[1])/2];
  const brow=P(10),chin=P(152);
  const fh=Math.hypot(chin[0]-brow[0],chin[1]-brow[1])||1e-6;
  G.pitch=Math.asin(clamp((nose[1]-me[1])/(fh/2),-1,1))*57.3;
  if(S.cal&&G._calSamples)G._calSamples.push([r,vv]);
  classifyGaze();
}

function classifyGaze(){
  const G=S.gaze;
  let r=clamp(G.ema[0],-1,1),vv=clamp(G.ema[1],-1,1);
  if(G.centroids){r-=G.centroids.C[0];vv-=G.centroids.C[1];}
  let label,conf;
  if(G.closed>=2){label='EYES CLOSED';conf=0;}
  else if(G.noFace){label='NO FACE';conf=0;}
  else if(G.centroids){
    const cand=[['LEFT',G.centroids.L],['RIGHT',G.centroids.R],['UP',G.centroids.U],['DOWN',G.centroids.D],['CENTER',[0,0]]];
    let best=null,bd=1e9,second=1e9;
    for(const c of cand){const d=Math.hypot(r-c[1][0],vv-c[1][1]);
      if(d<bd){second=bd;bd=d;best=c[0];}else if(d<second)second=d;}
    label=best;conf=clamp((second-bd)/0.5,0.1,1);
  }else{
    const hr=Math.abs(r),vr=Math.abs(vv);
    if(hr<0.055&&vr<0.075){label='CENTER';}
    else if(hr>=vr)label=r>0?'LEFT':'RIGHT';
    else label=vv>0?'DOWN':'UP';
    conf=0.35;
  }
  G.votes.push(label);if(G.votes.length>7)G.votes.shift();
  const counts={};for(const l of G.votes)counts[l]=(counts[l]||0)+1;
  let maj=label,mc=0;for(const k2 in counts)if(counts[k2]>mc){mc=counts[k2];maj=k2;}
  const agree=mc/G.votes.length;
  G.lastConf=clamp(conf*(0.5+0.5*agree),0,0.97);
  renderGaze(maj);
}
function renderGaze(label){
  const G=S.gaze;
  const glyphMap={LEFT:'←',RIGHT:'→',UP:'↑',DOWN:'↓',CENTER:'•','EYES CLOSED':'·','NO FACE':'·'};
  $('gGlyph').textContent=label==='—'?'·':(glyphMap[label]||'·');
  $('gGlyph').className='glyph'+(label==='CENTER'||label==='—'||label==='EYES CLOSED'||label==='NO FACE'?'':' live');
  const disp=label==='LEFT'?'LEFT (your left)':label==='RIGHT'?'RIGHT (your right)':label;
  $('gDir').textContent=disp;
  $('gConf').textContent=Math.round(G.lastConf*100)+'%';
  $('gBar').style.width=Math.round(G.lastConf*100)+'%';
  $('gHead').textContent='yaw '+G.yaw.toFixed(0)+'°  pitch '+G.pitch.toFixed(0)+'°'+(Math.abs(G.yaw)>20?'  (HEAD TURNED)':'');
  if(label!==S.lastGazeLabel&&S.running&&S.t0){
    S.lastGazeLabel=label;
    tlAdd('gaze','gaze → '+disp+' ('+Math.round(G.lastConf*100)+'%)');
  }
}

/* ---------------- visual speech recognition ---------------- */
async function enqueueVSR(){
  if(S.busy)return;S.busy=true;
  st($('stSpeech'),'PROCESSING','warn');
  try{
    const end=S.buf.length;
    let start=Math.max(0,S.segStart);
    const frames=[];
    for(let i=start;i<end;i++)frames.push(S.buf[i].g);
    if(frames.length<MIN_SEG){const base=frames.length?frames[0]:new Uint8Array(W_CROP*H_CROP);
      while(frames.length<MIN_SEG)frames.push(base);}
    const T=Math.min(frames.length,CHUNK);
    const data=new Float32Array(T*W_CROP*H_CROP);
    for(let t=0;t<T;t++){const g=frames[t],o=t*W_CROP*H_CROP;
      for(let i=0;i<g.length;i++)data[o+i]=(g[i]/255-0.421)/0.165;}
    const t0=now();
    const out=await S.session.run({video:new ort.Tensor('float32',data,[1,1,T,W_CROP,H_CROP])});
    const lp=out.log_probs.data;
    let conf=0;const ids=[];let prev=-1;
    for(let t=0;t<T;t++){
      let mi=0,mv=-1e9;const off=t*N_TOKENS;
      for(let i=1;i<N_TOKENS-1;i++){const v2=lp[off+i];if(v2>mv){mv=v2;mi=i;}}
      conf+=Math.exp(mv);
      if(mi!==prev&&mi!==0&&mi!==N_TOKENS-1)ids.push(mi);
      prev=mi;
    }
    conf/=T;
    let text='';for(const id of ids)text+=S.tokens[id];
    text=text.replace(/▁/g,' ').trim();
    const ms=Math.round(now()-t0);
    if(text){
      setSpeech(text,conf);
      tlAdd('speech',(conf>=CONF_OK?'':'LOW CONF ')+'"'+text+'" '+Math.round(conf*100)+'% ('+ms+'ms)');
    }else{setSpeech('',0.2);$('speechConf').textContent='—';}
  }catch(e){console.error(e);st($('stSpeech'),'ERROR','warn');}
  S.busy=false;
  if(S.buf.length>MAX_BUF-CHUNK){const drop=S.buf.length-(MAX_BUF-CHUNK);S.buf.splice(0,drop);if(S.segStart>0)S.segStart=Math.max(0,S.segStart-drop);}
}

/* ---------------- gaze calibration ---------------- */
const CAL_SEQ=[['CENTER',50,50],['LEFT',12,50],['RIGHT',88,50],['UP',50,14],['DOWN',50,86]];
function startCalibration(){
  if(!S.running)return;
  S.paused=true;S.cal={i:0,samples:[]};
  $('calib').style.display='flex';calStep();
}
function calStep(){
  const c=S.cal;
  if(c.i>=CAL_SEQ.length){
    const cs={};for(const s of c.samples)cs[s[0]]=[s[1],s[2]];
    const base=cs.CENTER;const G=S.gaze;
    G.centroids={C:base.slice(),
      L:[cs.LEFT[0]-base[0],cs.LEFT[1]-base[1]],
      R:[cs.RIGHT[0]-base[0],cs.RIGHT[1]-base[1]],
      U:[cs.UP[0]-base[0],cs.UP[1]-base[1]],
      D:[cs.DOWN[0]-base[0],cs.DOWN[1]-base[1]]};
    G.votes=[];G._calSamples=null;
    try{localStorage.setItem('vsi-cal',JSON.stringify(G.centroids));}catch(e){}
    $('calib').style.display='none';S.paused=false;
    tlAdd('sys','gaze calibrated (5 points)');
    return;
  }
  const n=CAL_SEQ[c.i];
  $('calMsg').textContent='CALIBRATION '+(c.i+1)+'/5 — look at the dot: '+n[0];
  const d=$('calDot');
  d.style.left='calc('+n[1]+'% - 23px)';d.style.top='calc('+n[2]+'% - 23px)';
  S.gaze._calSamples=[];
  setTimeout(()=>{
    const arr=S.gaze._calSamples||[];
    if(arr.length){
      let rx=0,ry=0;for(const s of arr){rx+=s[0];ry+=s[1];}
      c.samples.push([n[0],rx/arr.length,ry/arr.length]);
    }
    c.i++;calStep();
  },2000);
}

/* ---------------- session controller ---------------- */
async function startAll(){
  if(S.running)return;
  if(!S.consented){$('consent').style.display='flex';return;}
  st($('stCam'),'STARTING','warn');chip($('chipCam'),'CAMERA STARTING…');
  S.stream=await navigator.mediaDevices.getUserMedia({audio:false,
    video:{width:{ideal:640},height:{ideal:480},facingMode:'user',frameRate:{ideal:30}}});
  const v=$('video');v.srcObject=S.stream;
  await new Promise(r=>{v.onloadedmetadata=()=>{v.play();r();};});
  S.running=true;S.paused=false;S.t0=now();
  st($('stCam'),'LIVE','on');chip($('chipCam'),'CAMERA ON ●','live');
  $('bPause').disabled=false;$('bStop').disabled=false;$('bExport').disabled=false;
  st($('stSess'),'ACTIVE','on');
  tlAdd('sys','session started '+fmtT());
  loadScript(FD_JS).then(()=>loadScript(FM_JS)).then(initMediaPipe)
    .catch(e=>{console.error(e);st($('stGaze'),'LOAD FAILED','warn');});
  if(!S.modelReady)loadModels().catch(e=>{console.error(e);
    st($('stSpeech'),'LOAD FAILED','warn');
    $('loadMsg').textContent='model failed: '+(e.message||e)+' — check connection, tap START to retry';});
  loop();
}
function pauseAll(){S.paused=true;st($('stCam'),'PAUSED','warn');chip($('chipCam'),'PAUSED');$('bPause').textContent='RESUME';}
function resumeAll(){S.paused=false;st($('stCam'),'LIVE','on');chip($('chipCam'),'CAMERA ON ●','live');$('bPause').textContent='PAUSE';}
function stopAll(){
  S.running=false;S.paused=false;
  if(S.stream){for(const t of S.stream.getTracks())t.stop();S.stream=null;}
  $('video').srcObject=null;
  st($('stCam'),'OFFLINE');chip($('chipCam'),'CAMERA OFF');
  st($('stGaze'),'OFFLINE');st($('stSess'),'ENDED','warn');
  $('bPause').disabled=true;$('bStop').disabled=true;$('bCal').disabled=true;
  tlAdd('sys','session stopped '+fmtT()+' — video discarded');
}
function exportSummary(){
  const summary={
    project:'VISUAL INTELLIGENCE AI',exported:new Date().toISOString(),
    sessionStart:S.t0?new Date(S.t0).toISOString():null,
    modules:{
      visualSpeechRecognition:S.modelReady?'AUTO-AVSR LRS3_V_WER19.1 int8 ONNX, greedy CTC, on-device':'not loaded',
      eyeGazeEstimator:S.meshReady?'MediaPipe Face Mesh iris landmarks, '+(S.gaze.centroids?'calibrated':'uncalibrated'):'not loaded'
    },
    speechResults:S.events.filter(e=>e.kind==='speech').map(e=>({time:e.t,text:e.text})),
    gazeEvents:S.events.filter(e=>e.kind==='gaze').map(e=>({time:e.t,text:e.text})),
    disclaimers:[
      'Lip reading is research-grade: expect roughly 70% of words correct on clear frontal well-lit English; low-confidence results are marked UNCERTAIN and must not be treated as confirmed statements.',
      'Gaze is an eye-direction estimate only; it does not reveal thoughts, intentions, honesty or emotion.',
      'No video, frames or biometric data left the device; this summary contains text events only.'
    ]
  };
  const blob=new Blob([JSON.stringify(summary,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='visual_intelligence_summary.json';a.click();
}

/* ---------------- main loop ---------------- */
function loop(){
  if(!S.running)return;
  if(!S.paused&&document.visibilityState==='visible'&&$('video').readyState>=2){
    const t=now();
    if(t-S.capT>=1000/FPS_TARGET-2){
      if(S.capT){const iv=t-S.capT;S.fpsEma=S.fpsEma?S.fpsEma*0.9+(1000/iv)*0.1:1000/iv;
        $('chipFps').textContent=Math.round(S.fpsEma)+' FPS';}
      S.capT=t;
      if(fd)fd.send({image:$('video')}).catch(()=>{});
      if(fm&&S.frameNo%2===0)fm.send({image:$('video')}).catch(()=>{});
    }
  }
  requestAnimationFrame(loop);
}

/* ---------------- wire up ---------------- */
$('bStart').onclick=async()=>{
  if(!S.consented){$('consent').style.display='flex';return;}
  try{await startAll();}catch(e){console.error(e);
    chip($('chipCam'),'CAMERA BLOCKED');st($('stCam'),'BLOCKED','warn');
    tlAdd('sys','camera error: '+(e.message||e));}
};
$('bAgree').onclick=()=>{S.consented=true;$('consent').style.display='none';startAll().catch(e=>{console.error(e);tlAdd('sys','camera error: '+(e.message||e));});};
$('bDecline').onclick=()=>{$('consent').style.display='none';tlAdd('sys','camera not enabled — nothing runs without consent');};
$('bPause').onclick=()=>{S.paused?resumeAll():pauseAll();};
$('bStop').onclick=stopAll;
$('bCal').onclick=startCalibration;
$('bExport').onclick=exportSummary;
try{const c=JSON.parse(localStorage.getItem('vsi-cal')||'null');if(c)S.gaze.centroids=c;}catch(e){}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.running&&!S.paused)pauseAll();});

/* ---------------- selftest (no camera needed) ---------------- */
if(S.selftest){(async()=>{
  let p=document.getElementById('log');
  if(!p){p=document.createElement('pre');p.id='log';document.querySelector('main').appendChild(p);}
  const log=m=>{p.textContent+=m+'\n';};
  window.__ST={ok:false};
  try{
    log('1. tokens...');
    S.tokens=await loadTokens();
    log('   tokens OK: '+S.tokens.length+' pieces, sample: '+S.tokens[100]);
    log('2. mediapipe scripts...');
    await loadScript(FD_JS);await loadScript(FM_JS);
    initMediaPipe();
    log('   face_detection + face_mesh (refineLandmarks) OK');
    log('3. model download + session (203MB, one time)...');
    ort.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
    ort.env.wasm.numThreads=1;
    const buf=await getModel();
    log('   downloaded '+Math.round(buf.byteLength/1048576)+' MB');
    const t1=now();
    S.session=await ort.InferenceSession.create(buf,{executionProviders:['wasm']});
    log('   session created in '+Math.round((now()-t1)/1000)+'s: '+S.session.inputNames.join()+' -> '+S.session.outputNames.join());
    const data=new Float32Array(25*W_CROP*H_CROP);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*60+90)/255;
    const t2=now();
    const out=await S.session.run({video:new ort.Tensor('float32',data,[1,1,25,W_CROP,H_CROP])});
    const lp=out.log_probs.data;
    let mx=-1e9,mi=0;for(let i=0;i<N_TOKENS;i++){if(lp[i]>mx){mx=lp[i];mi=i;}}
    log('   inference OK '+Math.round(now()-t2)+'ms, log_probs dims ['+out.log_probs.dims.join(',')+'], frame0 argmax: "'+S.tokens[mi]+'" p='+Math.exp(mx).toFixed(4));
    window.__ST={ok:true,tokens:S.tokens.length,dims:out.log_probs.dims,argmax:S.tokens[mi],ms:Math.round(now()-t2)};
    log('SELFTEST PASS');
  }catch(e){log('SELFTEST FAIL: '+((e&&e.message)||e));window.__ST={ok:false,err:String((e&&e.message)||e)};}
})();}

})();
