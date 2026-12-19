// Music, dialogue, environmental loops and short tactile sounds are independent.
const soundscape=(()=>{
 const raw={},cache={},prefs={nature:true,fx:true,motion:!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches}
 try{const s=JSON.parse(localStorage.getItem('whisker.presentation'));for(const k in prefs)if(typeof s?.[k]==='boolean')prefs[k]=s[k]}catch{}
 let bus,bed,desired='',stamp=0,lastVolume='',stepAt=0,water=0,profile='Grove',noise
 const samples=new Set()
 function toggle(k){
  if(!Object.hasOwn(prefs,k))return
  prefs[k]=!prefs[k]
  try{localStorage.setItem('whisker.presentation',JSON.stringify(prefs))}catch{}
  sync()
 }
 function ambient(){
  if(story.mode==='atlas')return 'Coast'
  if(story.mode==='magic')return profile
  if(inField()&&p.x>.25&&Math.abs(p.z-15)<3.65)return 'Brook'
  return 'Grove'
 }
 function create(){
  if(!ac?.createBuffer||bus)return
  bus=ac.createGain();bed=ac.createGain()
  for(let node of [bus,bed]){node.gain.value=0;node.connect(ac.destination)}
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
  let data=noise.getChannelData(0)
  for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
 }
 let current=null
 async function change(name){
  const id=++stamp;desired=name
  if(current){
   const prev=current;current=null
   prev.g.gain.setTargetAtTime(0,ac.currentTime,.16);prev.src.stop(ac.currentTime+.84)
  }
  if(!name||!raw[name])return
  try{
   if(!cache[name])cache[name]=ac.decodeAudioData(raw[name].slice(0))
   const buffer=await cache[name]
   if(id!==stamp)return
   const src=ac.createBufferSource(),g=ac.createGain()
   src.buffer=buffer;src.loop=true;src.loopEnd=Math.min(buffer.duration,24)
   g.gain.value=0;src.connect(g);g.connect(bed)
   src.onended=()=>{src.disconnect();g.disconnect()}
   src.start();g.gain.setTargetAtTime(1,ac.currentTime,.42);current={src,g}
   // Don't retain every decoded stereo track on mobile.
   for(const k of Object.keys(cache))if(k!==name)delete cache[k]
  }catch{if(id===stamp)console.warn('Ambient sound unavailable',name)}
 }
 function active(){return enabled&&!document.hidden&&!paused&&!loading&&!['break','stop'].includes(story.mode)}
 function sync(){
  create();if(!bus)return
  const audible=active(),playing=story.talking>t||!!line
  const quiet=story.mode==='blend'||story.mode==='hunt'&&playing
  const nature=audible&&prefs.nature&&!quiet?(playing?.095:.36):0
  const sounds=audible&&prefs.fx&&!quiet?(playing?.35:.82):0
  const value=nature+':'+sounds
  if(value!==lastVolume){
   bus.gain.setTargetAtTime(sounds,ac.currentTime,sounds>.4?.12:.016)
   bed.gain.setTargetAtTime(nature,ac.currentTime,nature>.2?.37:.025)
   lastVolume=value
  }
  if(!audible||!prefs.fx){
   for(const s of samples){try{s.stop()}catch{}}
   samples.clear()
  }
  let name=prefs.nature&&enabled?ambient():''
  if(name!==desired)change(name)
 }
 function emit(key,n=0){
  if(!active()||!prefs.fx||!ac?.createBuffer)return
  sync()
  if(story.mode==='blend'||samples.size>28)return
  function voice(start,len,hz,end,v,texture='sine'){
   let time=ac.currentTime+start,g=ac.createGain(),src,filter
   if(texture==='noise'){
    src=ac.createBufferSource();src.buffer=noise
    filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.83
    filter.frequency.setValueAtTime(hz,time);filter.frequency.exponentialRampToValueAtTime(end,time+len)
    src.connect(filter);filter.connect(g)
   }else{
    src=ac.createOscillator();src.type=texture;src.frequency.setValueAtTime(hz,time)
    src.frequency.exponentialRampToValueAtTime(end,time+len);src.connect(g)
   }
   g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(v,time+Math.min(.019,len*.18))
   g.gain.exponentialRampToValueAtTime(.0001,time+len)
   g.connect(bus);samples.add(src)
   src.onended=()=>{samples.delete(src);src.disconnect();filter?.disconnect();g.disconnect()}
   src.start(time);src.stop(time+len+.015)
  }
  const pluck=(start,freq,v=.054,len=.43)=>{
   voice(start,len,freq,freq*.999,v)
   voice(start,len*.59,freq*2.01,freq*2,v*.21)
  }
  const soft=(start,d,from,to,v)=>voice(start,d,from,to,v,'noise')
  switch(key){
   case 'step':soft(0,.125,780,240,.139);voice(0,.082,156+14*n,76,.03);break
   case 'land':soft(0,.24,970,170,.18);voice(0,.21,192,79,.066);break
   case 'hop':voice(0,.235,281,736,.046);soft(0,.17,350,1700,.068);break
   case 'water':
    if(ac.currentTime<water)return
    water=ac.currentTime+.24;soft(0,.4,2600,410,.1)
    for(let j=0;j<4;j++)voice(.039*j,.092,388+137*j,711+174*j,.025)
    break
   case 'page':soft(0,.39,550,2900,.108);soft(.089,.34,2400,510,.074);break
   case 'gate':voice(0,.31,285,125,.073,'triangle');soft(0,.63,890,245,.14)
    ;[392,494,587,784].forEach((v,i)=>pluck(.12+i*.115,v,.062,.75));break
   case 'stamp':voice(0,.157,185,65,.093);soft(0,.21,1400,370,.16);pluck(.106,784);break
   case 'win':for(let [i,k] of [523,659,784,1047,1319,1568].entries())pluck(i*.087,k,.062-i*.005,.9);break
   case 'heart':pluck(0,659);pluck(.1,987);break
   case 'try':pluck(0,392,.039);pluck(.15,440,.035);break
   case 'wings':for(let i=0;i<4;i++)soft(i*.08,.12,2100,580,.044);break
   case 'pick':pluck(0,[523,659,784,1047][n%4]);break
   case 'tap':voice(0,.112,477,265,.028);break
   case 'leaf':soft(0,.4,1800,460,.084);pluck(.08,523,.04);break
   case 'tea':soft(0,.41,2470,1004,.067);pluck(.22,934,.035);break
  }
 }
 function stride(){
  if(p.ground&&p.speed>.64&&t>=stepAt&&!discovery.active){
   stepAt=t+Math.max(.2,.51/(1+p.speed*.284))
   if(!(p.x>.4&&Math.abs(p.z-15)<1.58))emit('step',Math.round(t*4)%2)
  }
 }
 return {raw,prefs,toggle,sync,emit,stride,forest:night=>profile=night?'Night':'Grove'}
})()
