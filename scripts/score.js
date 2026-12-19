// Every scene owns one cue. Keep at most one outgoing fade and no decoded collection.
const cues={cover:'Home',cold:'Picnic',unfold:'Picnic',trail:'Trail',hunt:'Hunt',make:'Puzzle',place:'Puzzle',blend:'Puzzle',rise:'Sunrise',sunny:'Sunrise',page:'Page',end:'Page',free:'Meadow'}
let musicOn=true,channel=null,desired='',switchId=0,musicBus=null,priorLevel=-1
try{musicOn=localStorage.getItem('whisker.score')!=='off'}catch{}
function musicLabel(){return '♫ Music '+(musicOn?'on':'off')}
function toggleScore(){
 musicOn=!musicOn
 try{localStorage.setItem('whisker.score',musicOn?'on':'off')}catch{}
 $('fieldMusic').textContent=musicLabel()
 syncScore()
}
// On desktop Macs give Atlas its own gesture-started player. It never
// shares the mobile player or its seek position with spoken recordings.
const macMapMusic=(()=>{
 const nav=window.navigator||{}
 const mac=!!window.Audio&&!phoneAudio.supported&&
  (/^Mac/.test(nav.platform||'')||/Macintosh/i.test(nav.userAgent||''))
 let url='',song=null,wanted=false,fallback=false,attempt=0,probe
 function cache(bytes){
  if(!mac||url)return
  try{url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))}catch{}
 }
 function stop(){
  ++attempt;clearTimeout(probe)
  if(song){
   song.onpause=song.onerror=song.onended=null
   song.pause()
  }
 }
 function play(){
  const id=++attempt
  function recover(){
   if(id!==attempt||!wanted||document.hidden)return
   fallback=true
   stop()
   syncScore()
  }
  try{
   if(!song){
    song=new Audio()
    song.src=url
    song.loop=true
    song.volume=.68
   }
   let before=song.currentTime
   const check=()=>{
    if(id!==attempt||!wanted||document.hidden)return
    if(song.paused||song.currentTime===before)return recover()
    before=song.currentTime
    probe=setTimeout(check,2500)
   }
   song.onerror=song.onended=recover
   song.onpause=()=>{if(song.paused)recover()}
   song.play()?.catch(recover)
   probe=setTimeout(check,2500)
  }catch{recover()}
 }
 function sync(cue){
  if(!mac||!url)return false
  const next=cue==='Atlas'
  if(wanted!==next){
   wanted=next;fallback=false
   if(next)play()
   else stop()
  }
  return wanted&&!fallback
 }
 function status(){
  return wanted&&!fallback&&song?'Atlas · '+song.currentTime.toFixed(1)+' s'+(song.paused?' · paused':''):''
 }
 return {available:mac,cache,sync,status}
})()
function syncScore(){
 if(!screenAudio.active())return
 soundscape.sync()
 let cue=enabled&&musicOn&&!document.hidden&&!paused&&!atlas.preparing()?cues[story.mode]||'':''
 phoneAudio.score(cue)
 if(phoneAudio.active()||macMapMusic.sync(cue))cue=''
 if(!ac||!ac.createGain)return
 if(!musicBus){musicBus=ac.createGain();musicBus.gain.value=0;musicBus.connect(screenAudio.output())}
 const phonics=/^[SUN](?:sound|lesson|name)$/.test(story.spoken||'')||
  (story.spoken==='story_snake'&&voiceTime()<1.66)
 const islandVoice=(story.mode==='ability'||story.mode==='magic')&&(voicePending||voiceSource)
 const level=!cue||islandVoice?0:(story.mode==='blend'||phonics&&story.talking>t)?.022:(line||story.talking>t)?.105:.33
 if(priorLevel!==level){
  musicBus.gain.setTargetAtTime(level,ac.currentTime,!level?.028:level<priorLevel?.075:.57)
  priorLevel=level
 }
 if(cue===desired)return
 desired=cue;const id=++switchId
 if(channel){
  const old=channel;channel=null
  old.g.gain.setTargetAtTime(0,ac.currentTime,cue?.16:.03)
  old.s.stop(ac.currentTime+(cue?.82:.16))
 }
 if(!cue)return
 screenAudio.get('music',cue).then(b=>{
  if(id!==switchId)return
  const s=ac.createBufferSource(),g=ac.createGain(),dur=cueInfo[cue][0]
  // Some decoders retain MP3 encoder padding. Honor the length of the WAV master.
  const pad=b.duration-dur>.025?Math.min(b.duration-dur,1105/32000):0
  s.buffer=b;s.loop=true;s.loopStart=pad;s.loopEnd=Math.min(b.duration,pad+dur)
  g.gain.value=0;g.gain.setTargetAtTime(1,ac.currentTime,.125)
  s.connect(g);g.connect(musicBus)
  s.onended=()=>{s.disconnect();g.disconnect()}
  s.start(0,pad);channel={s,g}
 }).catch(err=>{if(id===switchId)screenAudio.failed(err,()=>{if(id===switchId){desired='';syncScore()}})})
}
function voiceTime(){return voiceSource?.elapsed??((ac?.currentTime||0)-story.lineAt)}
function speechLevel(){
 if(!story.env||!story.env.length||story.talking<=t)return 0
 let f=Math.max(0,(voiceTime())*48),i=Math.floor(f)
 return mix(story.env[i]||0,story.env[i+1]||0,f-i)
}
Object.assign(cues,{atlas:'Atlas',ability:'Paws',magic:'Forest'})
