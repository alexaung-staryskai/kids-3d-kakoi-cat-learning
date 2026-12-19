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
inside=true;$('playSound').onclick();inside=false
await flush();assert.equal(ac.state,'running');assert.equal(desired,'Atlas');assert(channel);assert.equal(calls.length,2);assert(started>=3)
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
