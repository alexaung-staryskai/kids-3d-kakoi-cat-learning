(async()=>{
const flush=()=>new Promise(r=>setImmediate(r))
const calls=[]
let started=0,inside=false
const param=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(){},exponentialRampToValueAtTime(){}})
const node=()=>({gain:param(),Q:param(),frequency:param(),connect(o){return o},disconnect(){},start(){started++},stop(){this.stopped=true}})
const real=global.fetch
let block=null,failNext=false
global.fetch=async (url,options)=>{
 if(url.endsWith('story_opening.mp3')&&failNext){failNext=false;return {ok:false,status:503}}
 if(url.endsWith('story_unfold.mp3'))await new Promise(r=>{block=r})
 return real(url,options)
}
const original=document.head.appendChild
document.head.appendChild=tag=>{
 if(tag.src.endsWith('story-story_opening.js')&&failNext){failNext=false;tag.onerror();return}
 if(tag.src.endsWith('story-story_unfold.js')){block=()=>original(tag);return}
 original(tag)
}
class WebKitMock {
 constructor(){assert(inside);Object.assign(this,{currentTime:0,sampleRate:44100,createGain:node,createBufferSource:node,createOscillator:node,createBiquadFilter:node,createBuffer:()=>({getChannelData:()=>new Float32Array(44100)}),destination:{},state:'suspended'})}
 resume(){assert(inside);this.state='running';return Promise.resolve()}
 decodeAudioData(data,callback){calls.push(data);queueMicrotask(()=>callback({duration:1.1,raw:data}))}
}
window.webkitAudioContext=WebKitMock
assert(!phoneAudio.active());assert(!global.instance)
assert.equal(ac,undefined);assert.equal(calls.length,0)
inside=true;$('playSound').onclick()
const mapPlayer=global.instance
if(navigator.platform==='MacIntel'){
 assert(mapPlayer.loop&&!mapPlayer.paused)
 assert.equal(mapPlayer.history.length,1)
}
inside=false
await flush();assert.equal(ac.state,'running')
if(mapPlayer){
 assert(!channel);assert.equal(calls.length,1)
 const map=await resolveObjectURL(mapPlayer.src).arrayBuffer()
 assert(Buffer.from(map).equals(fs.readFileSync('../../resources/audio/music/Atlas.mp3')))
 const oldPause=mapPlayer.onpause
 mapPlayer.currentTime=12
 document.hidden=true;syncScore();assert(mapPlayer.paused)
 document.hidden=false;syncScore();oldPause();await flush()
 assert(!mapPlayer.paused&&!channel);assert.equal(mapPlayer.currentTime,12)
 await atlas.act('music');assert(mapPlayer.paused);assert(!channel)
 await atlas.act('music');assert(!mapPlayer.paused);assert(!channel)
 await atlas.act('sound');assert(mapPlayer.paused)
 await atlas.act('sound');assert(!mapPlayer.paused)
 mapPlayer.onerror();await flush();assert(channel&&mapPlayer.paused)
 await atlas.act('music');assert(!channel)
 global.blocked=true
 await atlas.act('music');await flush()
 assert(mapPlayer.paused&&channel)
 console.log('PASS Mac synchronous map MP3, tab return, mute, music, error and blocked play fallback')
}
assert.equal(desired,'Atlas');assert(channel);assert.equal(calls.length,2);assert(started>=3)
assert.equal($('clipMeter').value,100)
assert(!fileReads.some(s=>s.includes('story_opening')))
console.log('PASS gesture-only WebKit, map starts both clips')
await choose(0);await loadSunny();failNext=true;story=fresh();enter('cold');await flush()
assert(!$('audioAlert').hidden);assert(!voiceSource)
$('retryAudio').onclick();await flush();assert.equal(story.spoken,'story_opening');assert(voiceSource)
enter('unfold');advance(1);assert(voicePending);assert(!$('clipBox').hidden)
assert.equal(age(),0)
enter('cold');await flush()
assert.equal(story.spoken,'story_opening')
block();await flush();assert.equal(story.spoken,'story_opening')
assert(!voicePending);assert($('clipMeter').value===100)
console.log('PASS failed narration, retry, delayed load, progress and stale clip prevention')
})()
