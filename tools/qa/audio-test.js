(async()=>{
const flush=()=>new Promise(r=>setImmediate(r))
const log=[]
const srcs=[]
const node=()=>({gain:{value:0,setTargetAtTime(x){this.value=x},setValueAtTime(){},exponentialRampToValueAtTime(){}},frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(o){return o},disconnect(){},start(){srcs.push(this)},stop(){this.stopped=true}})
ac={currentTime:0,createGain:node,createBufferSource:node,createOscillator:node,destination:{},decodeAudioData:async b=>({duration:2,raw:b}),resume:async()=>{},suspend:async()=>{}}
await home();syncScore();await flush()
for(let m of Object.keys(cues)){
 story.mode=m;syncScore();await flush()
 assert(channel&&channel.s.loop)
 assert.equal(desired,cues[m])
 assert(Buffer.from(channel.s.buffer.raw).equals(fs.readFileSync('../../resources/audio/music/'+desired+'.mp3')))
}
story.mode='cold'
for(const [text,id] of Object.entries(scriptMap)){
 await say(text,'unused',id==='story_opening'?1:0)
 assert.equal(story.spoken,id);assert(story.env.length>35)
 assert(Buffer.from(voiceSource.buffer.raw).equals(fs.readFileSync('../../resources/audio/story/'+id+'.mp3')))
 if(id==='story_snake'){
  assert.equal(musicBus.gain.value,.022)
  ac.currentTime+=1.75;syncScore()
 }
 assert.equal(musicBus.gain.value,.105)
 voiceSource.onended();syncScore();assert.equal(musicBus.gain.value,.33)
}
console.log('PASS 23 full story lines, music cues, ducking, recovery')
// Exercise actual story selections and compare the decoded bytes with the shipped clips.
const expectClip=async key=>{
 await flush()
 assert.equal(story.spoken,key)
 assert(voiceSource&&!voiceSource.stopped)
 assert(Buffer.from(voiceSource.buffer.raw).equals(fs.readFileSync('../../resources/audio/story/'+key+'.mp3')))
 assert(story.env.length>10)
}
story=fresh(2);enter('hunt');await expectClip('story_snake')
for(let i=0;i<3;i++){
 collect(i);await expectClip(['Slesson','Ulesson','Nlesson'][i])
 assert.equal(musicBus.gain.value,.022)
 doStory('hear'+i);await expectClip(['Slesson','Uname','Nlesson'][i])
}
doStory('fit')
for(let l of 'SUN'){solve(l);await expectClip(l+'sound')}
assert.equal(story.mode,'place');assert(!voiceSource.stopped)
solve('above');await expectClip('SUNblend')
const whole=voiceSource
for(let [age,lit] of [[.2,0],[1,1],[1.7,2],[2.5,3]]){
 ac.currentTime=story.blendClock+age;advance(.02,50);assert.equal(story.last,lit);assert.equal(voiceSource,whole)
}
doStory('pause');assert(whole.stopped);doStory('resume');await expectClip('SUNblend')
voiceSource.onended();ac.currentTime=story.blendClock+3.75;advance(.06,50)
assert.equal(story.mode,'rise')
console.log('PASS sustained hiss, teaching, replay, S/U/N selection, N transition, blend sync and resume')
story=fresh();doStory('start');await flush();assert.equal(story.spoken,'story_opening')
for(let i=0;i<36;i++){
 ac.currentTime=story.lineAt+i/48;advance(.02,50)
 assert(Math.abs(sunny.map.Jaw.rotation.x-sunny.map.Gasp.rotation.x)<.0001)
}
voiceSource.onended();advance(.1)
for(const r of [model,sunny])for(const b of ['Jaw','Gasp'])assert(Math.abs(r.map[b].rotation.x)<.001,'closed idle mouth')
doStory('mute');assert(!enabled&&!voiceSource&&!channel);doStory('mute');await flush();assert(channel)
doStory('pause');syncScore();assert(!channel)
doStory('resume');await flush();syncScore();await flush();assert.equal(desired,'Picnic')
toggleScore();assert.equal(desired,'');toggleScore();await flush();assert(channel)
console.log('PASS jaw and center, mute, pause, resume, music switch')
freePlay();syncScore();await flush()
for(let i=0;i<12;i++){
 if(i)await choose(i)
 for(let j=0;j<4;j++){
 await speak(j===1,j===2,j===3)
 assert(Buffer.from(source.buffer.raw).equals(fs.readFileSync('../../resources/audio/characters/'+cast[i].key+['','Win','Fly','Find'][j]+'.mp3')))
 assert(line.env.length>22)
 }
}
console.log('PASS 48 dialogue cues in free play')
})()
