(async()=>{
const click=async k=>{await atlas.act(k);advance(.09);await new Promise(r=>setImmediate(r))}
assert.equal(story.mode,'atlas')
const files=['Coast','Grove','Brook','Night']
assert(!fileReads.some(x=>x.includes('Night')));
const param=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(){},exponentialRampToValueAtTime(){}})
const nodes=[],decoded=[]
const node=()=>({gain:param(),Q:param(),frequency:param(),connect(o){return o},disconnect(){},start(){nodes.push(this)},stop(){this.stopped=true}})
ac={currentTime:0,sampleRate:32000,createGain:node,createBufferSource:node,createOscillator:node,createBiquadFilter:node,createBuffer:()=>({getChannelData:()=>new Float32Array(32000)}),destination:{},decodeAudioData:async b=>{decoded.push(b);return {duration:24,raw:b}},resume:async()=>{},suspend:async()=>{}}
await click('settings')
for(let k of ['nature','motion','fx']){
 await click(k);assert(!soundscape.prefs[k]);assert(!JSON.parse(localStorage.getItem('whisker.presentation'))[k]);await click(k)
}
await click('sound');assert(!enabled);assert.equal(localStorage.getItem('whisker.master'),'off')
await click('sound');assert(enabled)
await click('map')
await click('skill0');assert.equal(desired,'Paws')
await click('try0');await click('world1');await click('begin')
assert.equal(desired,'Forest')
await click('next');await click('path1')
assert.equal(desired,'Lanterns')
let forest=atlas.state().forest
advance(2)
assert(forest.stage.children.find(o=>o.isPointLight).intensity>10)
for(let i=0;i<3;i++)await click('collect'+i)
await click('next');await click('answer1');await click('next');await click('next');await click('answer0')
advance(2);assert(forest.stage.children.find(o=>o.isPointLight).intensity<1)
await click('next');await click('answer1')
assert.equal(desired,'Together')
await click('next');await click('map');await click('play')
p.z=15;p.x=4;advance(.5);await new Promise(r=>setImmediate(r))
for(let k of files)assert(decoded.some(x=>Buffer.from(x).equals(fs.readFileSync('../../resources/audio/ambience/'+k+'.mp3'))),k)
for(let k of ['step','water','land','hop','tea','gate','page','stamp','pick','win','heart','wings','leaf','tap','try'])soundscape.emit(k)
assert(nodes.length>20)
await home();advance(2);let rig=model
for(let b of rig.bones)assert(Math.abs(b.quaternion.length()-1)<.002)
console.log('PASS Phase 6 saved settings, 4 decoded ambient loops, 3 cue changes, twilight, FX and skeletal transforms')
})()
