// Start the output in the Play click, before waiting for files or decoding.
// Store promises so simultaneous requests for a cue share a single download.
const screenAudio=(()=>{
 const files=new Map(),decodes=new Map(),tasks=new Map()
 const limits={music:2,ambience:2,story:16,characters:5}
 let opened=false,boot=0,batch=0,finished=0,hide=0,resumeTimer=0,ready=false
 let retry=null,primed=false,contextIssue=false
 const active=()=>opened
 // Optional on-device output check. Measures the game's Web Audio mix only.
 const inspect=new URLSearchParams(location.search).has('soundcheck')
 let meter=null
 function output(){
  if(!inspect||!ac?.createAnalyser)return ac.destination
  if(!meter){
   meter=ac.createAnalyser();meter.fftSize=2048;meter.connect(ac.destination)
   const wave=new Float32Array(meter.fftSize),display=$('audioMonitor')
   display.hidden=false
   let lastVoice='',voicePeak=0
   setInterval(()=>{
    if(phoneAudio.active()||voiceSource?.elapsed!=null)return
    display.hidden=false
    const mapStatus=macMapMusic.status()
    if(mapStatus){display.textContent='Map player · '+mapStatus;return}
    meter.getFloatTimeDomainData(wave)
    let high=0
    for(let v of wave)high=Math.max(high,Math.abs(v))
    if(voiceSource&&story.spoken){
     if(lastVoice!==story.spoken){lastVoice=story.spoken;voicePeak=0}
     voicePeak=Math.max(high,voicePeak)
    }
    const db=x=>x>.0001?Math.round(20*Math.log10(x))+' dB':'silent'
    display.textContent=ac.state+' · '+(desired||'no music')+' · '+db(high)+(lastVoice?' · '+lastVoice+' peak '+db(voicePeak):'')
   },100)
  }
  return meter
 }
 function bootStep(message){
  const pct=Math.round(Math.min(5,++boot)*100/5)
  $('welcomeMeter').value=pct;$('welcomePercent').textContent=pct+'%'
  $('welcomeLabel').textContent=message
 }
 function trim(map,folder){
  const keys=[...map.keys()].filter(k=>k.startsWith(folder+'/'))
  while(keys.length>limits[folder])map.delete(keys.shift())
 }
 function cached(map,key,fn){
  const saved=map.get(key)
  if(saved){map.delete(key);map.set(key,saved);return saved}
  const job=fn().catch(e=>{if(map.get(key)===job)map.delete(key);throw e})
  map.set(key,job);trim(map,key.split('/')[0]);return job
 }
 async function download(key,progress){
  if(directFile){
   const data=await offlineBlock('sound/'+key.replace('/','-'))
   progress(.8);return unpack(data).buffer
  }
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),18000)
  try{
   const response=await fetch('resources/audio/'+key+'.mp3',{signal:ctl.signal})
   if(!response.ok)throw new Error(key+' ('+response.status+')')
   const bytes=Number(response.headers?.get('content-length'))
   if(!bytes||!response.body?.getReader)return await response.arrayBuffer()
   const stream=response.body.getReader(),chunks=[]
   let size=0
   for(;;){
    const {done,value}=await stream.read()
    if(done)break
    chunks.push(value);size+=value.byteLength;progress(Math.min(.8,.8*size/bytes))
   }
   const data=new Uint8Array(size)
   let offset=0
   for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.byteLength}
   return data.buffer
  }catch(err){
   // The complete game also ships an independent copy of each voice.
   if(!key.startsWith('story/p5_'))throw err
   const data=await offlineBlock('sound/'+key.replace('/','-'))
   progress(.8);return unpack(data).buffer
  }finally{clearTimeout(timer)}
 }
 function raw(key,progress=()=>{}){
  return cached(files,key,()=>download(key,progress))
 }
 async function mapSounds(){
  await Promise.all(['music/Atlas','ambience/Coast'].map(async key=>{
   try{const b=await raw(key);if(key==='music/Atlas'){phoneAudio.cache(b);macMapMusic.cache(b)}}catch(err){console.warn('Will retry on Play',err.message)}
   bootStep('Preparing the map sounds')
  }))
 }
 function update(){
  if(!opened)return
  const n=finished+tasks.size
  if(!n)return
  const pct=Math.round(100*(finished+[...tasks.values()].reduce((a,b)=>a+b,0))/n)
  $('clipMeter').value=pct;$('clipPercent').textContent=pct+'%'
  $('clipText').textContent=tasks.size?'Loading sound':'Sound ready'
  $('clipBox').hidden=false
 }
 function track(key,job){
  clearTimeout(hide)
  if(!tasks.size)finished=0
  const task=++batch
  tasks.set(task,0);update()
  return job(v=>{if(tasks.has(task)){tasks.set(task,v);update()}}).finally(()=>{
   if(tasks.delete(task)){
    finished++;update()
    if(!tasks.size)hide=setTimeout(()=>{$('clipBox').hidden=true},200)
   }
  })
 }
 function bytes(key){
  return track(key,progress=>raw(key,progress))
 }
 async function recording(folder,name,direct=false){
  if(!direct&&!phoneAudio.active())return get(folder,name)
  const key=folder+'/'+name,data=await bytes(key)
  const curve=speechCurves[name]||envelopes[name]
  const result={key,data,duration:curve?.length/48||2}
  // PCM data refines the mouth shape when decoding is available. Playback
  // never waits for a decoder or for the Web Audio clock.
  if(ac)get(folder,name).then(b=>{result.pcm=b}).catch(()=>{})
  return result
 }
 function speaker(buffer){
  if(buffer.data&&buffer.key){
   const src=phoneAudio.voice(buffer.key,buffer.data)
   Object.defineProperty(src,'buffer',{get:()=>buffer.pcm})
   return src
  }
  const src=ac.createBufferSource()
  src.buffer=buffer;src.connect(output());return src
 }
 function get(folder,name){
  const key=folder+'/'+name
  return cached(decodes,key,()=>track(key,async progress=>{
   const bytes=await raw(key,progress)
   progress(.86)
   try{
    // Some WebKit versions expose the callback form. Resolve only once.
    const buffer=await new Promise((ok,no)=>{
     const job=ac.decodeAudioData(bytes.slice(0),ok,no)
     if(job?.then)job.then(ok,no)
    })
    if(!buffer?.duration)throw new Error('Empty sound')
    return buffer
   }catch(err){files.delete(key);throw err}
  }))
 }
 function warm(folder,name){
  if(!enabled||!opened||(!ac&&!phoneAudio.active())||!name)return
  const key=folder+'/'+name
  if(!files.has(key))raw(key).catch(()=>{})
 }
 function notify(message,action,isContext=false){
  if(!opened||!enabled)return
  retry=action;contextIssue=isContext
  $('audioProblem').textContent=message
  $('retryAudio').textContent=isContext?'Tap to resume sound':'Retry sound'
  $('audioAlert').hidden=false
 }
 function dismiss(){retry=null;contextIssue=false;$('audioAlert').hidden=true}
 function failed(err,action){
  console.warn('Audio could not play',err?.message||err)
  notify('A sound couldn’t load.',action)
 }
 function check(){
  if(phoneAudio.active()||!opened||!enabled||document.hidden||paused||loading)return
  if(ac?.state==='running'){clearTimeout(resumeTimer);if(contextIssue)dismiss();return}
  if(!ac||ac.state==='suspended'||ac.state==='interrupted'||ac.state==='closed')
   notify('Sound is paused.',()=>syncScore(),true)
 }
 function unlock(){
  if(!opened||!enabled||document.hidden)return
  phoneAudio.unlock()
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context){if(!phoneAudio.active())notify('Audio is unavailable in this browser.',()=>syncScore(),true);return}
  try{
   if(!ac){
    ac=new Context()
    ac.onstatechange=()=>{
     if(ac.state==='running'){if(contextIssue)dismiss();clearTimeout(resumeTimer)}
     else if(!document.hidden){clearTimeout(resumeTimer);resumeTimer=setTimeout(check,700)}
    }
   }
   if(ac.state!=='running'){
    const result=ac.resume()
    result?.catch(check)
    clearTimeout(resumeTimer);resumeTimer=setTimeout(check,1200)
   }
   if(!primed&&ac.createBuffer){
    const prime=ac.createBufferSource()
    prime.buffer=ac.createBuffer(1,1,ac.sampleRate)
    prime.connect(ac.destination);prime.onended=()=>prime.disconnect();prime.start(0);primed=true
   }
  }catch(err){console.warn('Audio startup',err);if(!phoneAudio.active())notify('Sound is paused.',()=>syncScore(),true)}
 }
 function launch(withSound){
  if(opened||!ready)return
  opened=true
  enabled=withSound
  if(withSound){
   unlock()
   // An explicit sound start should be audible even after a previous silent play.
   if(!musicOn&&!soundscape.prefs.nature&&!soundscape.prefs.fx){story.mode='atlas';toggleScore()}
  }
  reflectSound()
  $('welcome').hidden=true;$('adventure').inert=false
  atlas.map()
  if(withSound){syncScore();soundscape.emit('pick',1)}
 }
 function init(){
  bootStep('Ready to play')
  ready=true
  $('adventure').inert=true
  $('welcomeActions').hidden=false
  $('playSound').onclick=()=>launch(true)
  $('playQuiet').onclick=()=>launch(false)
  $('retryAudio').onclick=()=>{const retryNow=retry;dismiss();unlock();retryNow?.()}
  $('dismissAudio').onclick=()=>{phoneAudio.skipBlocked();dismiss()}
  $('playSound').focus()
  // Touch release and keyboard activation are also valid recovery gestures.
  for(const type of ['click','touchend','keydown'])window.addEventListener(type,()=>{
   if(opened&&enabled&&ac&&ac.state!=='running'&&!paused)unlock()
  },{capture:true,passive:true})
  window.addEventListener('pageshow',()=>{if(opened&&enabled){unlock();if(macMapMusic.available)syncScore()}})
  window.addEventListener('pagehide',()=>macMapMusic.sync(''))
  window.addEventListener('pagehide',phoneAudio.release)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)phoneAudio.release();else unlock()})
 }
 function error(err){
  if(opened)return
  $('welcomeLabel').textContent='The game couldn’t load. Check that the whole folder was extracted.'
  $('reloadGame').hidden=false;$('reloadGame').onclick=()=>location.reload()
 }
 return {output,bytes,recording,speaker,notify,get,warm,mapSounds,bootStep,active,init,unlock,failed,dismiss,launch,error}
})()
