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
function syncScore(){
 if(!screenAudio.active())return
 soundscape.sync()
 let cue=enabled&&musicOn&&!document.hidden&&!paused&&!atlas.preparing()?cues[story.mode]||'':''
 phoneAudio.score(cue)
 if(phoneAudio.active())cue=''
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
