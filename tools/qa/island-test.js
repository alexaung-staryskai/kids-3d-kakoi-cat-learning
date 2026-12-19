(async()=>{
 const flush=()=>new Promise(r=>setImmediate(r))
 const param=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(){},exponentialRampToValueAtTime(){}})
 const node=()=>({gain:param(),frequency:param(),connect(o){return o},disconnect(){},start(...a){this.args=a},stop(){this.stopped=true}})
 window.AudioContext=class{
  constructor(){Object.assign(this,{currentTime:15,state:'running',createGain:node,createBufferSource:node,createOscillator:node,destination:{}})}
  async decodeAudioData(raw){return {raw,duration:4}}
 }
 const mobile=phoneAudio.active()
 assert(!model&&!world)
 const load=global.fetch
 global.fetch=(url,options)=>url.endsWith('p5_a4book.mp3')?Promise.resolve({ok:false,status:503}):load(url,options)
 $('playSound').onclick();await flush()
 const atlasPlayer=macMapMusic.available?global.instance:null
 const expect=async (clip,replay=false)=>{
  await flush();syncScore();await flush()
  const id='p5_'+clip
  assert.equal(story.spoken,id)
  assert(voiceSource&&!voicePending)
  const bytes=fs.readFileSync('../../resources/audio/story/'+id+'.mp3')
  assert.equal(voiceTime(),0,'Speech inherited a music position: '+id)
  if(mobile||replay){
   assert(!instance.paused&&!instance.loop)
   assert.equal(instance.volume,1)
   assert(Buffer.from(await resolveObjectURL(instance.src).arrayBuffer()).equals(bytes))
   instance.currentTime=.45
  }else{
   assert.deepEqual(voiceSource.args,[0,0])
   assert(Buffer.from(voiceSource.buffer.raw).equals(bytes))
   assert.equal(musicBus.gain.value,0)
   ac.currentTime+=.45
  }
  advance(.08)
  assert(story.talking>t&&voiceTime()>.4)
 }
 const clips=['a0','a1','a2','a3','a4book','a5','a6','a7','a8tea','a9','a10gold','a11']
 for(const [world,skills] of [[1,[0,4]],[2,[8,10]],[3,[5]],[6,[3]],[5,[6,9]],[4,[2,11]],[0,[1,7]]]){
  for(const i of skills){
   await atlas.act('world'+world);await flush()
   if(mobile){assert(instance.loop);instance.currentTime=8.7}
   const n=global.instance?.history.length||0
   await atlas.act('skill'+i)
   await expect(clips[i])
   if(atlasPlayer)assert(atlasPlayer.paused)
   if(mobile)assert.equal(instance.history.length,n+1,'Map restarted before dialogue')
   const stale=voiceSource.onended
   await atlas.act('listen');stale()
   await expect(clips[i],true)
   instance.onended();syncScore();await flush()
   assert(!voiceSource)
   if(mobile){assert(instance.loop);instance.currentTime=6.1}
   await atlas.act('listen');await expect(clips[i],true)
   if(i===0)await atlas.act('try0')
   await atlas.act('map');syncScore();await flush()
   assert(!voiceSource)
   if(atlasPlayer)assert(!atlasPlayer.paused&&atlasPlayer.loop)
  }
 }
 await atlas.act('world1');await atlas.act('begin');await expect('lost')
 await atlas.act('listen');await expect('lost',true)
 await atlas.act('break');assert(!voiceSource)
 await atlas.act('resume');await expect('lost')
 await atlas.act('map')
 await atlas.act('sound');assert(!enabled)
 await atlas.act('skill5');await flush();assert(!voiceSource)
 await atlas.act('listen');await expect('a5',true)
 await atlas.act('map')
 await atlas.act('sunny');doStory('start');await flush()
 assert.equal(story.spoken,'story_opening')
 assert.equal(voiceTime(),0)
 assert(voiceSource)
 doStory('listen');await flush()
 assert.equal(story.spoken,'story_opening');assert.equal(voiceTime(),0)
 assert(voiceSource)
 stopNarration();phoneAudio.release()
 console.log('PASS 12 mini-games, forest story, replay during and after speech, music return, pause, resume and explicit listening')
})()
