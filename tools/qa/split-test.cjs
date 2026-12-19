const fs=require('fs'),assert=require('assert/strict'),vm=require('vm'),zlib=require('zlib')
global.assetDigest=data=>require('node:crypto').createHash('sha256').update(data).digest('hex')
global.resolveObjectURL=require('node:buffer').resolveObjectURL
const root='../../'
require(root+'scripts/vendor/three.js')
const fake=()=>({remove(){},style:{},classList:{toggle(){},add(){},remove(){}},dataset:{},querySelectorAll:()=>[],querySelector:()=>null,children:[],hidden:false,append(k){this.children.push(k)},setAttribute(){},focus(){},blur(){}})
const cache={}
global.window=global;global.document={getElementById:k=>cache[k]??=fake(),querySelector:k=>cache[k]??=fake(),createElement:k=>k==='canvas'?require('@napi-rs/canvas').createCanvas(32,32):fake(),addEventListener(){}}
document.getElementById('tokens').children=[fake(),fake(),fake()]
let draw
const storage=new Map()
Object.defineProperty(global,'localStorage',{value:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}})
Object.assign(global,{sharp:require('sharp'),assert,fs,zlib,innerWidth:1440,innerHeight:900,devicePixelRatio:1,addEventListener(){},requestAnimationFrame(f){if(f.name==='frame')draw=f;else queueMicrotask(()=>f(0))},createImageBitmap:async()=>({close(){}}),MockRenderer:class{shadowMap={};setSize(){} setPixelRatio(){} render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)}}})
global.location={protocol:process.env.MODE==='offline'?'file:':'https:'}
global.fileReads=[];global.fetch=async(path)=>{
 fileReads.push(path)
 assert(location.protocol==='https:')
 return new Response(fs.readFileSync(root+path))
}
document.head={appendChild(tag){
 assert(location.protocol==='file:'||tag.src.startsWith('resources/models/')||tag.src.startsWith('resources/offline/sound/story-p5_'))
 fileReads.push(tag.src);tag.remove=()=>{}
 vm.runInThisContext(fs.readFileSync(root+tag.src,'utf8'))
 tag.onload()
}}
const list=[...fs.readFileSync(root+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0])
assert.equal(list.length,21)
if(['island-test.js','phone-test.js','startup.js'].includes(process.argv[2])){
 const profiles={
  iphone:['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)','iPhone',5],
  ipad:['Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)','iPad',5],
  desktopIpad:['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15','MacIntel',5],
  mac:['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15','MacIntel',0],
  touchPC:['Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Win32',10]
 }
 const [userAgent,platform,maxTouchPoints]=profiles[process.argv[3]||(process.argv[2]==='phone-test.js'?'iphone':'mac')]
 Object.defineProperty(global,'navigator',{value:{userAgent,platform,maxTouchPoints,audioSession:{type:'auto'}}})
 global.Audio=class{
  constructor(){global.instance=this;this.paused=true;this.currentTime=0;this.history=[]}
  setAttribute(){}
  removeAttribute(){this.src=''}
  // Keep the previous start time until the new source explicitly resets it.
  load(){}
  
  play(){
   if(global.blocked){global.blocked=false;return Promise.reject(new Error('tap required'))}
   this.paused=false;this.history.push(this.src)
   this.duration=this.loop?32:4
   this.onloadedmetadata?.()
   return Promise.resolve()
  }
  pause(){this.paused=true}
 }
}
let code=list.slice(1).map(k=>fs.readFileSync(root+k,'utf8')).join('\n').replace('new T.WebGLRenderer','new MockRenderer').replace('start().catch(failure)','globalThis.ready=start()')
vm.runInThisContext(code)
global.invoke=code=>vm.runInThisContext(code)
;(async()=>{
await ready
assert.equal(document.getElementById('welcomeMeter').value,100)
assert.equal(fileReads.filter(x=>x.includes('/sound/')||x.endsWith('.mp3')).length,2)
if(!['startup.js','phone-test.js','island-test.js'].includes(process.argv[2]))invoke("screenAudio.launch(true)")
if(!["island-test.js","phone-test.js","qa7.js","startup.js","phase5-test.js","phase6-test.js"].includes(process.argv[2]))await invoke("atlas.act('sunny')") 
invoke(`globalThis.advance=function(duration,fps=30){for(let i=0;i<Math.round(duration*fps);i++)frame(prev+1000/fps)}`)
if(!['island-test.js','phone-test.js','qa7.js','startup.js','story-test.js','review.js','phase6-test.js','phase5-test.js','audio-test.js'].includes(process.argv[2]))invoke("freePlay()")
if(process.argv[2])return await invoke(fs.readFileSync(process.argv[2],'utf8'))
await invoke(`(async()=>{
 let report=[]
 for(let i=0;i<cast.length;i++){
  if(i)await choose(i)
  let k=cast[i].key
  assert.equal(assetDigest(await modelBytes(k)), JSON.parse(fs.readFileSync('model-hashes.json','utf8'))[k])
  assert.equal(model.bones.length,i===5?53:52);assert.equal(model.clips.length,20)
  for(let m of model.meshes){
   let a=m.geometry.attributes
   for(let attr of Object.values(a))assert(attr.array.every(Number.isFinite))
   for(let n=0;n<a.position.count;n++){
    let sum=0;for(let j=0;j<4;j++){sum+=a.skinWeight.array[4*n+j];assert(a.skinIndex.array[4*n+j]<model.bones.length)}
    assert(Math.abs(sum-1)<1e-5)
   }
  }
  for(let clip of model.clips){
   assert(clip.validate());model.mixer.stopAllAction();model.actions[clip.name].reset().play()
   model.mixer.update(clip.duration*.41);model.group.updateMatrixWorld(true);model.skel.update()
   assert(model.skel.boneMatrices.every(Number.isFinite))
  }
  model.mixer.stopAllAction();act=null;mode=''
  restart();advance(.1);hello();await Promise.resolve();advance(.38)
  assert(line);assert.equal(mode,'Wave')
  advance(5);assert(!line);assert.equal(mode,'Idle')
  for(let dir of [-1,1]){
   restart();let hz=i%2===0?30:60
   setRun(i%3===0);guide();advance(5,hz)
   console.log(k,'fork',stage,p.x,p.z,mode)
   assert.equal(stage,1);assert(!$('choice').hidden);assert(abs(p.z-8.33)<.25)
   for(let [w,h] of [[1440,900],[844,390],[390,844],[360,800],[768,1024]]){
    innerWidth=w;innerHeight=h;resize();view(1);camera.updateMatrixWorld(true)
    let pts=world.buttons.slice(1,3).map(q=>q.b.position.clone().project(camera))
    if(!i&&dir<0)console.log(w,h,pts.map(q=>[q.x,q.y]))
    assert(pts.every(q=>abs(q.x)<.98&&abs(q.y)<.95))
   }
   guide(dir);advance(17,hz);console.log(k,'finish',stage,p.x,p.z,mode)
   assert.equal(stage,3);assert.equal(route,dir);assert.equal(discovery.found,dir===-1);assert(paused);assert(!$('finish').hidden)
  }
  restart();keys.KeyW=true;advance(3)
  assert(p.z>4&&p.z<4.16);assert.equal(stage,0);jump();advance(1);assert(p.ground);assert.equal(stage,1)
  keys.ShiftLeft=true;advance(.55);assert.equal(mode,'Run')
  resetControls();advance(.65);assert(p.ground)
  report.push({name:k,joints:model.bones.length,clips:model.clips.map(c=>c.name),bothRoutes:true,manualJump:true,viewerMatches:true})
 }
 assert.equal(report.length,12)
})()`)
})().catch(e=>{console.error(e);process.exitCode=1})
