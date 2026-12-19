// Keep a single, gesture-started media element for iPhone and iPad. Spoken lines take
// priority over the soundtrack. Both work even if Web Audio stops advancing.
const phoneAudio=(()=>{
 const query=new URLSearchParams(location.search)
 const {userAgent='',platform='',maxTouchPoints=0}=window.navigator||{}
 // iPadOS can advertise the desktop Safari identity. Require multitouch
 // with the Mac identity so ordinary Macs and touch PCs keep Web Audio.
 const ipad=/iPad/i.test(userAgent)||platform==='iPad'||
  (maxTouchPoints>1&&(platform==='MacIntel'||/Macintosh/i.test(userAgent)))||
  (query.has('soundcheck')&&query.has('ipad'))
 const supported=!!window.Audio&&(ipad||/iPhone|iPod/i.test(userAgent)||
  (query.has('soundcheck')&&query.has('phone')))
 let native=supported,player=null,session=null,previousType
 let current='',url='',part=null,lastSong='',position=0,request=0
 let mapBytes=null,probe=0,blocked=false,testing=false
 const active=()=>native
 function unlock(forReplay=false){
  if(!supported&&!forReplay)return
  if(supported&&!session){
   try{
    const api=window.navigator?.audioSession
    if(api){previousType=api.type;api.type='playback';session=api}
   }catch{} // Optional on older devices.
  }
  if(!player){
   player=new Audio()
   player.setAttribute('playsinline','')
   if(query.has('soundcheck'))setInterval(()=>{
    if(!native&&!part)return
    const m=$('audioMonitor')
    m.hidden=false
    m.textContent='Media · '+(current||'quiet')+' · '+player.currentTime.toFixed(1)+' s'+(player.paused?' · paused':'')
   },200)
  }
 }
 function stop(){
  if(blocked)screenAudio.dismiss()
  ++request;clearTimeout(probe)
  if(player){
   if(current.startsWith('music/')&&player.currentTime>0){
    lastSong=current;position=player.currentTime
   }
   player.onloadedmetadata=player.onended=player.onpause=player.onerror=null
   player.pause()
   if(url){player.removeAttribute('src');player.load();URL.revokeObjectURL(url);url=''}
  }
  current='';part=null;blocked=false;testing=false
 }
 function release(){
  if(!player)return
  stop()
  if(session){
   try{if(session.type==='playback')session.type=previousType}catch{}
   session=null
  }
 }
 function play(id){
  if(id!==request||!current||!enabled||document.hidden)return
  blocked=false;clearTimeout(probe)
  const retry=()=>{
   if(id!==request||blocked||!enabled||document.hidden)return
   blocked=true;clearTimeout(probe)
   screenAudio.notify('Tap to hear the game.',()=>play(id))
  }
  player.onpause=()=>{if(player.paused&&!player.ended)retry()}
  player.onerror=retry
  try{
   const before=player.currentTime
   player.play()?.catch(retry)
   probe=setTimeout(()=>{if(!player.ended&&player.currentTime===before)retry()},2400)
  }catch{retry()}
 }
 function load(key,bytes,line=null,test=false){
  stop()
  const id=request
  current=key;part=line;testing=test
  url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
  player.loop=!line&&!test
  // A seek before metadata is ready can carry over to the next blob.
  // Clear pending seeks on every source, including Hear again.
  const resumeAt=player.loop&&lastSong===key?position:0
  player.src=url
  try{player.currentTime=0}catch{}
  if(resumeAt>0){
   player.onloadedmetadata=()=>{
    if(id!==request||current!==key||!player.loop)return
    player.onloadedmetadata=null
    if(resumeAt<player.duration)try{player.currentTime=resumeAt}catch{}
   }
  }
  // Some phones ignore element volume. Pause the score for dialogue.
  try{player.volume=player.loop?.32:1}catch{}
  player.onended=()=>{
   if(id!==request)return
   const done=part
   stop();done?.onended?.()
  }
  play(id)
 }
 function score(cue){
  if(!player)return
  if(!enabled||document.hidden||paused){if(current)stop();return}
  if(!native||part||testing||voicePending||atlas.preparing())return
  const key=cue?'music/'+cue:''
  if(key===current)return
  stop()
  if(!key)return
  if(cue==='Atlas'&&mapBytes){load(key,mapBytes);mapBytes=null;return}
  current=key
  const id=request
  screenAudio.bytes(key).then(bytes=>{
   if(request===id)load(key,bytes)
  }).catch(err=>{
   if(request===id)screenAudio.failed(err,()=>{if(request===id){stop();syncScore()}})
  })
 }
 function voice(key,bytes){
  const item={
   get elapsed(){return part===item?player.currentTime:0},
   stop(){if(part===item)stop()},
   start(){load(key,bytes,item)}
  }
  return item
 }
 // Desktop replay can bypass a failed decoder or stalled Web Audio mix.
 function replayAvailable(){
  if(supported||!window.Audio)return false
  try{unlock(true);return !!player}catch{return false}
 }
 function options(){
  if(!supported||!enabled)return ''
  return native?'Use Web Audio':ipad?'Use iPad audio':'Use iPhone audio'
 }
 function toggle(){
  stop();screenAudio.dismiss();native=!native
  $('audioMonitor').hidden=true
  syncScore()
 }
 function test(){
  if(!supported||!enabled)return
  screenAudio.dismiss()
  stop();testing=true
  const id=request
  screenAudio.bytes('characters/Kakoi').then(bytes=>{
   if(id===request)load('characters/Kakoi',bytes,null,true)
  }).catch(err=>{if(id===request){stop();screenAudio.failed(err,test)}})
 }
 function cancelTest(){if(testing)stop()}
 // Dismissing a blocked line must never leave the phonics sequence waiting.
 function skipBlocked(){
  if(!blocked)return
  const done=part
  if(done||testing){
   stop()
   done?.onended?.()
  }
 }
 return {supported,active,replayAvailable,unlock,release,score,voice,options,toggle,test,cancelTest,skipBlocked,
  cache(bytes){if(supported)mapBytes=bytes}}
})()
