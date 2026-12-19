// A strawberry is kept independently of the current story checkpoint.
const stickerKey='whisker.stickers.sunny'
let hasBerry=false
let voicePending=false
let sunny,set,story={mode:'cover'},saved=null,voiceID=0,voiceSource=null
const storageKey='whisker.sunny.1',inField=()=>['free','trail'].includes(story.mode)
const chapters=['','The chilly picnic','Pick a path','Three little sounds','Make the sun','Sunny’s surprise','Our page']
const phaseNum={cold:1,unfold:1,trail:2,hunt:3,make:4,place:4,blend:4,rise:5,sunny:5,page:6}
const age=()=>t-story.since
function stopNarration(){
 voiceID++;voicePending=false
 story.env=null;story.spoken=''
 if(voiceSource){try{voiceSource.stop()}catch{}voiceSource=null}
 story.talking=0;story.lineAt=0
}
async function say(text,clip,who=0,replayDirect=false){
 stopNarration()
 if(!enabled)return
 unlock()
 const stamp=voiceID
 clip=scriptMap[text]||clip
 story.speaker=who
 const direct=replayDirect&&phoneAudio.replayAvailable()
 if(!ac&&!phoneAudio.active()&&!direct)return
 voicePending=true
 try{
  const folder=clip.endsWith('Win')?'characters':'story'
  let b=await screenAudio.recording(folder,clip,direct)
  if(voiceID!==stamp)return
  voiceSource=screenAudio.speaker(b);story.spoken=clip;story.env=speechCurves[clip]||envelopes[clip];story.lineAt=ac?.currentTime||0
  voiceSource.onended=()=>{if(voiceID===stamp){story.talking=0;story.env=null;voiceSource=null}}
  // Start every Web Audio source from sample zero, independent of music.
  voiceSource.start(0,0)
  if(clip==='SUNblend')story.blendClock=story.lineAt
  story.talking=t+b.duration;syncScore()
 }catch(err){
  if(voiceID===stamp)screenAudio.failed(err,()=>{if(stamp===voiceID)say(text,clip,who,!replayDirect&&clip.startsWith("p5_"))})
 }finally{if(voiceID===stamp)voicePending=false}
}
function chime(n=0){sound([523,659,784,1047][n%4],.28,.032,[530,668,798,1056][n%4])}
function checkpoint(){
 let m=story.mode
 if(!phaseNum[m])return
 let snap={mode:({blend:'blend',unfold:'unfold'})[m]||m,level:story.level,route:story.route,found:story.found,fit:story.fit,help:story.help,stamp:story.stamp,heard:story.heard,choice:story.choice}
 if(m==='trail'){snap.fork=stage>=1;snap.direction=route||selected;snap.flutter=discovery.found}
 saved=snap
 try{localStorage.setItem(storageKey,JSON.stringify(snap));story.local=true}catch{story.local=false}
}
async function loadSunny(){
 if(sunny)return
 showLoad(1)

 const raw=await modelBytes(cast[1].key)
 sunny=await readCharacter(raw);scene.add(sunny.group)
 sunny.map=Object.fromEntries(sunny.bones.map(x=>[x.name,x]))
 sunny.actions=Object.fromEntries(sunny.clips.map(c=>[c.name,sunny.mixer.clipAction(c)]))
 sunny.group.visible=false
 finishLoad()
}
function buildStory(){
 try{hasBerry=localStorage.getItem(stickerKey)==='1'}catch{}
 try{let s=JSON.parse(localStorage.getItem(storageKey));if(validSave(s))saved=s}catch{}
 $('story').onclick=e=>{let q=e.target.closest('[data-do]');if(q&&!q.disabled)doStory(q.dataset.do)}
 $('bookHome').onclick=()=>{checkpoint();home().catch(failure)}
 window.addEventListener('pagehide',checkpoint)
 $('fieldMusic').textContent=musicLabel()
 loading=false;$('loading').hidden=true;atlas.init()
}
function validSave(s){
 if(!s||!Object.hasOwn(phaseNum,s.mode)||![0,1,2].includes(s.level))return false
 if(![-1,0,1].includes(s.route)||![0,1,2,3].includes(s.found)||![0,1,2,3].includes(s.fit))return false
 if(s.mode==='trail'&&![0,-1,1].includes(s.direction))return false
 return true
}
function fresh(level=0){return {level,found:0,fit:0,route:0,help:false,stamp:false,heard:false,choice:'',mode:'cover'}}
async function home(){
 stopNarration();stopLine();stopPrompt()
 if(!model||idx!==0)await choose(0)
 if(!sunny)await loadSunny()
 story=fresh(saved?.level||0);enter('cover')
}
function releaseFace(){
 presentation.clear(model)
 for(let b of ['Jaw','Gasp'])model.map[b].quaternion.identity()
 model.q=null
}
function freePlay(){
 scene.userData.quiz=false
 releaseFace()
 stopNarration();story.mode='free';set.root.visible=false;if(sunny)sunny.group.visible=false;set.weather(1);trailStyle(false);model.group.scale.setScalar(1)
 $('playfield').hidden=false;$('story').hidden=true;$('actor').title='Choose a friend';$('bookHome').textContent='Storybook'
 world.blob.visible=world.fly.visible=true;restart()
}
function beginTrail(resume){
 scene.userData.quiz=false
 releaseFace()
 stopNarration();story.mode='trail';story.starting=true;story.since=t;story.tickStage=story.tickDir=story.tickle=undefined
 $('story').hidden=true;$('playfield').hidden=false;$('bookHome').textContent='Save & stop';$('actor').title='Hear Kakoi'
 set.root.visible=sunny.group.visible=false;set.weather(.26);trailStyle(true)
 world.blob.visible=world.fly.visible=true;model.group.scale.setScalar(1);restart();story.starting=false
 if(resume?.fork){
  p.z=8.29;p.y=ground(0,p.z);stage=1;discovery.found=!!resume.flutter
  refreshStatus();view(1);if(resume.direction)guide(resume.direction)
  else readTrail()
 }else{guide();readTrail();hint('Kakoi will jump the log. You can steer too!',3)}
 checkpoint()
}
function readTrail(){
 if(discovery.active)return
 stopLine()
 say(stage===1?'Follow the butterfly or splash in the brook?':stage===0?'Let’s jump over the log!':'Let’s look in the tall grass.','tap')
}
function brookTickle(){
 story.tickle=t;world.splash(p.x,p.z);sound(478,.22,.05,953)
}
function trailUI(){
 if(story.mode!=='trail')return
 if(!discovery.active){
  $('place').textContent='2 of 6  ·  Pick a path'
  if(stage===0)$('goal').textContent='Jump for the star'
  if(stage===1&&!selected)$('goal').textContent='Butterfly or brook?'
  if(stage===2)$('goal').textContent='To the tall grass'
 }
 if(story.tickStage!==stage||story.tickDir!==selected||story.flutter!==discovery.found){
  story.tickStage=stage;story.tickDir=selected;story.flutter=discovery.found;checkpoint()
 }
 if(t-story.tickle<.8){
  model.group.rotation.z=.069*sin(28*(t-story.tickle))
 }else model.group.rotation.z=0
}
function resumeBook(){
 if(!saved)return
 let s={...saved};story={...fresh(),...s}
 if(s.mode==='trail')beginTrail(s)
 else enter(s.mode)
}
function pauseBook(){
 if(story.mode==='stop'){resumeBook();return}
 if(!phaseNum[story.mode])return
 checkpoint();enter('stop')
}
function enter(m){
 resetControls();stopNarration();stopPrompt();stopLine();overlay('')
 story.mode=m;story.since=t;story.message='';story.cue='';story.last=-1;story.event=0;story.owl=0
 story.giggle=0;story.catch=0;story.note=0;story.song=false
 story.readAt=0;story.lit=false;story.blendClock=null
 $('playfield').hidden=true;$('story').hidden=false;$('story').dataset.scene=m
 set.root.visible=true;model.group.visible=true;model.group.rotation.set(0,0,0);model.group.scale.setScalar(1)
 world.fly.visible=false;world.buttons.forEach(o=>o.b.visible=o.ring.visible=false)
 if(m==='cover')screenAudio.warm('story','story_opening')
 if(m==='hunt')story.pop=-10
 if(m==='rise'){story.catch=0;story.song=false}
 if(m==='make'){story.fit=story.fit||0}
 if(m==='page'){soundscape.emit('page');atlas.recordSunny();story.readAt=t;story.event=0}
 checkpoint();paint();drawStory(0)
 if(m!=='cover'&&m!=='stop'&&m!=='end'&&m!=='blend')replay(false)
}
function replay(manual=true){
 if(manual){story.heard=true;checkpoint()}
 let m=story.mode
 if(m==='cover'||m==='cold')say('Oh no…! We came out for picnic! But… there is no sun.','hi',1)
 if(m==='unfold')say('Look! Three empty spaces. Will you help us find the sun?','tap')
 if(m==='hunt'){
  if(manual&&story.last>=0){story.last=-1;story.message='';paint()}
  let i=story.found
  say(['Ssss! Did you hear that? Find the little snake.','Up pops an umbrella. Tap it!','Where is the bird in its nest?','Let’s put our sounds together!'][i],['Ssound','u','clue','tap'][i])
 }
 if(m==='make'&&(story.level!==2||manual))say(story.level===0?'What will warm Sunny up? Can you find the sun?':story.level===1?'Sun. Which button makes the first sound?':'Tap the letters in order to make sun.',story.level===1?'ask':'sun')
 if(m==='place'&&manual)say('Put the sun above the tree.','warm')
 if(m==='rise')say('You brought the sun back! Now my picnic’s flying!','yay',1)
 if(m==='sunny')sing()
 if(m==='page'){soundscape.emit('page');atlas.recordSunny();story.readAt=t;story.event=0;story.lit=false;say(routeLine(),story.route<0?'butterfly':'yay');paint()}
}
function routeLine(){return story.route<0?'We followed a butterfly.':'We splashed in the brook.'}
function sing(){
 story.song=false
 say('Sun on my nose. Sun on my toes!','warm',1)
}
function hear(i,first=false){
 const hunt=story.mode==='hunt'
 let key='SUN'[i]+(hunt?'lesson':'sound')
 if(hunt&&i===1&&!first)key='Uname'
 if(hunt)story.nextClue=t+(key==='Ulesson'?2.10:1.56)
 say('',key);story.flash=i;story.flashAt=t
}
function collect(i){
 if(story.mode!=='hunt')return
 if(i<story.found){hear(i);return}
 if(i!==story.found){presentation.retry();story.message=['Can you find the snake?','Look for the umbrella.','Find the bird’s nest.'][story.found];paint();replay(false);return}
 presentation.focus($('props').querySelector('[data-do=pick'+i+']'))
 story.found++;story.pop=t;story.last=i;story.message=['S  ·  Snake','U  ·  Up!','N  ·  Nest'][i];story.cue=''
 hear(i,true);let v=set.items[i].getWorldPosition(vec());world.burst(v.x,v.y+1.2,-v.z)
 checkpoint();paint()
}
function solve(answer){
 let m=story.mode
 if(m!=='make'&&m!=='place')return
 let correct=m==='place'?'above':story.level===0?'sun':'SUN'[story.fit]
 if(answer!==correct){
  presentation.retry()
  if(answer==='moon'){story.owl=t;story.message='Hello, moon! Let’s find the warm sun.';say(story.message,'moon')}
  else {story.message=m==='place'?'Try higher, above the leaves.':'Listen again. Which sound comes next?';say(story.message,'try')}
  story.choice='retry';paint();checkpoint();return
 }
 story.message='';story.cue=''
 if(story.level===2&&m==='make'){
  const i=story.fit++
  if(story.fit===3)enter('place')
  else {checkpoint();paint()}
  // enter() clears old narration. Start N after switching screens.
  hear(i)
 }else{story.fit=0;enter('blend')}
}
function helpAction(){
 story.help=true;checkpoint()
 if(story.mode==='hunt'&&story.found<3){collect(story.found);return}
 if(story.mode==='make'||story.mode==='place'){
  story.cue=story.mode==='place'?'above':story.level===0?'sun':'SUN'[story.fit]
  story.message='Look for the star. Now you try!'
  story.demo=t;paint();say('Let’s do this together.','tap')
 }
}
function doStory(k){
 unlock()
 if(k==='map')return atlas.map()
 if(k==='music'){toggleScore();paint();return}
 if(k==='pause')return pauseBook()
 if(k==='home')return home()
 if(k==='free')return freePlay()
 if(k==='resume')return resumeBook()
 if(k==='listen')return replay()
 if(k==='hint')return helpAction()
 if(k==='mute'){ $('audio').onclick();if(!enabled)stopNarration();paint();return }
 if(k.startsWith('level')){story.level=Number(k.slice(-1));paint();chime(story.level);return}
 if(k==='start'||k==='again'){story=fresh(story.level);enter('cold');return}
 if(k==='blanket'){enter('unfold');soundscape.emit('page');return}
 if(k==='go')return beginTrail()
 if(k.startsWith('pick'))return collect(+k.slice(-1))
 if(k.startsWith('hear'))return hear(+k.slice(-1))
 if(k==='fit'&&story.found===3)return enter('make')
 if(k.startsWith('answer-'))return solve(k.slice(7))
 if(k==='catch'&&!story.catch){story.catch=Math.max(t,story.since+1.4);chime(2);world.burst(0,1.3,21);return}
 if(k==='tickle'){presentation.win(true);story.giggle=t;say('','tickle',1);world.burst(1.32,2.38,22);story.song=false;return}
 if(k==='page')return enter('page')
 if(k==='stamp'&&!story.stamp){
  presentation.win(true);soundscape.emit('stamp');hasBerry=true
  try{localStorage.setItem(stickerKey,'1')}catch{}
  story.stamp=true;checkpoint();story.readAt=0;story.lit=true;paint();say('','berry',1);world.burst(0,2,21,true);chime(3);return}
 if(k==='close'){checkpoint();enter('end');return}
 if(k==='read')return enter('page')
}
function storyKey(e){
 if(e.repeat||e.ctrlKey||e.metaKey)return
 if(e.code==='Escape'||e.code==='KeyP')pauseBook()
 if(e.code==='KeyH')replay()
}
function tapStage(e){
 let q=new T.Raycaster()
 q.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
 const hit=o=>o.visible&&q.intersectObject(o,true).length>0
 let m=story.mode
 if(m==='hunt'){let i=set.items.findIndex(hit);if(i!==-1)return collect(i)}
 if(m==='cold'&&hit(set.mat))return doStory('blanket')
 if(m==='unfold'&&hit(set.page))return beginTrail()
 if(m==='rise'&&hit(set.mat))return doStory('catch')
 if(m==='sunny'&&hit(sunny.group))return doStory('tickle')
 if(hit(model.group))return story.mode==='trail'?readTrail():replay()
 if(hit(sunny.group)&&m==='cover')return doStory('start')
}
function storyPose(r,name,dt,x,y,z,yaw,who){
 presentation.clear(r)
 let a=r.actions[name]
 if(r.storyAction!==a||r===model&&act!==a){
  r.mixer.stopAllAction()
  r.q=null
  r.map.Jaw.quaternion.identity();r.map.Gasp.quaternion.identity()
  a.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play()
  r.storyAction=a
  if(r===model){act=a;mode=name}
 }
 if(r.q){r.map.Jaw.quaternion.copy(r.q);r.map.Gasp.quaternion.copy(r.gq)}
 r.mixer.update(dt);r.q=r.map.Jaw.quaternion.clone();r.gq=r.map.Gasp.quaternion.clone()
 let level=0,round=0
 if(story.talking>t&&story.speaker===who){
  ;[level,round]=speechShape(voiceSource?.buffer,voiceTime(),speechLevel(),story.spoken)
  for(const b of ['Jaw','Gasp'])r.map[b].rotation.x=level*(name==='Sad'?.165:.238)
 }
 r.muzzle.deform(name,dt,level,round)
 presentation.react(r,name,who)
 r.group.position.set(x,y,z);r.group.rotation.set(0,yaw,0)
}
function sequence(){
 if(voicePending)return
 const a=age(),m=story.mode
 if(m==='hunt'&&story.last>=0&&t>story.nextClue&&story.talking<=t){
  story.last=-1;story.message='';paint();replay(false)
 }
 if(m==='blend'){
  // One continuous approved take. Use its audio clock, including on slow frames.
  if(!story.event){story.event=1;say('','SUNblend')}
  const elapsed=phoneAudio.active()?(voiceSource?.elapsed??a):story.blendClock!==null&&enabled&&ac&&ac.state!=='suspended'?ac.currentTime-story.blendClock:a
  const n=elapsed<.91?0:elapsed<1.53?1:elapsed<2.40?2:3
  if(n!==story.last){story.last=n;paint()}
  if(elapsed>3.60&&story.talking<=t){enter('rise');return true}
 }
 if(m==='rise'){
  if(a>1.16&&!story.event){story.event=1;world.burst(0,3.53,22,true);presentation.win()}
  if(!story.catch&&a>4.9)story.catch=t
  if(story.catch&&t-story.catch>.8&&a>3.25){enter('sunny');return true}
 }
 if(m==='page'&&story.readAt!==0){
  let since=t-story.readAt
  if(story.event===0&&since>1.67&&(story.talking<t||since>4.8)){story.event=1;story.readAt=t;say('We found the sun.','warm')}
  if(story.event===1&&since>.60&&t-story.readAt>.60&&!story.lit){story.lit=true;let el=$('sunword');if(el)el.classList.add('lit')}
  if(story.event===1&&t-story.readAt>1.72&&(story.talking<t||t-story.readAt>4.5)){
   story.event=2;say('Sunny saved you a strawberry.','berry');story.readAt=0
  }
 }
}
// Measure when the card or viewport changes. Keep faces above it on narrow screens.
let cardFrame=null
function measureCard(){
 const top=Math.max($('heading').getBoundingClientRect?.().bottom||0,$('tools').getBoundingClientRect?.().bottom||0,54)
 const rect=$('spread').firstElementChild?.getBoundingClientRect()
 const bottom=rect?.top||innerHeight*.53
 const room=Math.max(90,bottom-top-26)
 return {width:innerWidth,height:innerHeight,shift:(top+bottom)/innerHeight-1,
  half:Math.max(2.73/camera.aspect,1.55*innerHeight/room),cardWidth:rect?.width||innerWidth*.31}
}
function drawStory(dt){
 if(sequence())return
 const m=story.mode,a=age(),s=set,quiet=m==='stop',cover=m==='cover'||m==='end'||quiet
 const hunt=m==='hunt',puzzle=['make','place','blend'].includes(m),final=m==='page',cold=['cold','unfold'].includes(m)
 const party=m==='sunny'||m==='rise'||m==='end'||final
 const warm=party?(m==='rise'?ease((a-.39)/1.7):1):m==='cover'?.74:.16
 const k=ground(0,22)+.08
 s.weather(warm);s.root.position.y=k
 let dummy={x:0,y:k,z:22};world.update(dummy,t,dt,3);world.fly.visible=false
 const wide=camera.aspect>1.18,small=camera.aspect<.84
 const stacked=(puzzle||final)&&camera.aspect<=1.2
 if((puzzle||final)&&(!cardFrame||cardFrame.width!==innerWidth||cardFrame.height!==innerHeight))cardFrame=measureCard()
 scene.userData.quiz=puzzle&&!stacked
 const cardRatio=puzzle?cardFrame.cardWidth/innerHeight:0
 const half=stacked?cardFrame.half:puzzle?Math.max(3.46,4.65/Math.max(.45,camera.aspect-cardRatio)):Math.max(3.46,3.61/camera.aspect)
 let z=8.8,y=final?(small?-.84:.11):hunt?1.42:1.32
 if(stacked)y=1.38
 camera.position.set(0,k+3.52,z-22);camera.lookAt(0,k+y,-22);camera.zoom=8.99*Math.tan(camera.fov*PI/360)/half/(cover||cold?presentation.pull():1);camera.updateProjectionMatrix()
 if(stacked){
  camera.projectionMatrix.elements[9]=cardFrame.shift
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 }
 s.grove.visible=hunt;s.basket.visible=s.mat.visible=!hunt&&!puzzle&&!final
 s.page.visible=m==='unfold'
 s.mat.scale.set(m==='cold'?.47:m==='unfold'?mix(.47,1,ease(a/.76)):1,1,m==='cold'?.52:m==='unfold'?mix(.52,1,ease(a/.77)):1)
 s.mat.position.z=m==='cold'?1.18:.78
 s.page.position.set(0,final?.81:.25+.75*ease(a/.75)+.06*sin(4*t),1.1)
 s.page.rotation.set(-.17, .08*sin(t*3),.16*sin(6*a)*Math.exp(-a))
 s.page.scale.setScalar(final?.87:.77*ease(a/.52))
 s.flower.visible=!hunt&&!puzzle&&!final
 s.flower.position.x=cold?-.22:.05
 s.bloom.rotation.z=.16*sin(t*2.8)
 s.tree.rotation.z=presentation.reduced()?0:.035*sin(t*1.7)
 s.flower.rotation.z=presentation.reduced()?0:.052*sin(2*t)
 if(!s.halo6)s.halo6=presentation.glow(s.sun,0xffd060,0,0,-.22,5.4)
 s.halo6.material.opacity=.42+.21*warm
 s.petals.forEach((q,i)=>{
  let ang=i*PI*2/11,r=.115+.221*warm
  q.position.set(r*sin(ang),r*cos(ang)+.223*(1-warm),.175*(1-warm))
  q.rotation.set(.23+.93*(1-warm),0,-ang)
 })
 s.sun.visible=party&&!final
 s.sun.position.set(.12*sin(t*1.55),mix(2.74,3.49,warm)+.07*sin(2*t),-2.32)
 s.sun.rotation.z=.11*sin(1.73*t);s.sun.scale.setScalar(.12+.78*warm)
 s.clouds.forEach((c,i)=>{c.visible=!hunt&&!final&&!puzzle;c.position.x=(i?1:-1)*(.98+warm*2.92)+.105*sin(t+i);c.position.y=3.64+.08*cos(t+i)})
 s.thread.visible=m==='rise'&&a<1.55
 s.thread.children.forEach((q,i)=>q.visible=a>i*.042)
 s.tree.visible=story.level===2&&party&&!final
 s.berries.forEach((b,i)=>{
  b.visible=party&&!final
  let c=m==='rise'?ease((a-.3)/.6)*(story.catch?1-ease((t-story.catch)/.76):1):0
  let u=Math.max(0,a-.39)
  b.position.set((i-1)*.64+c*.33*cos(u*4+i),.36+c*(1.47+1.23*abs(sin(u*2.18+i*.71))),1.66-.25*(i%2)+c*.15)
  b.rotation.z=c*(u*4+i)+.22*(i-1)
 })
 let pop=t-story.pop
 if(hunt)poseToyGarden(s,t,story.found,pop)
 s.items.forEach((g,i)=>g.position.y=.145+(story.last===i?.186*abs(sin(pop*6)):0))
 s.owl.visible=!!story.owl&&t-story.owl<3.5&&puzzle
 s.owl.position.set(stacked?0:-1.94,stacked?1.68+.11*sin(t*6):1.18+.143*sin(t*6),.78)
 s.owl.scale.setScalar(stacked?.68:1)
 let chill=m==='cold',hop=m==='rise'?.93*Math.max(0,sin(clamp((a-.74)/1.18)*PI)):0
 let clap=party&&!final&&m!=='end',tick=story.giggle&&t-story.giggle<1.9
 let spread=stacked?1.30:final?1.13:puzzle?Math.max(2.6,half*cardRatio+1.12):m==='unfold'?1.64:1.38
 let x1=-spread,x2=spread,z1=-22
 model.group.visible=!hunt
 let pose=clap&&a<2.85?'Celebrate':clap||cover?'Happy':final?'Invite':puzzle||m==='unfold'?'Invite':'Idle'
 storyPose(model,pose,dt,x1,k+.096,z1,.18,0)
 storyPose(sunny,tick?'Happy':chill?'Sad':m==='rise'&&a>1?'Celebrate':party||cover?'Happy':'Idle',dt,x2+(chill?.029*sin(t*34):0),k+.097+hop,-22,-.16,1)
 if(tick)sunny.group.rotation.z=.107*sin(t*16)
 if(hunt)model.group.scale.setScalar(.69)
 else model.group.scale.setScalar(1)
 sunny.group.visible=!hunt
 if(story.demo&&t-story.demo<1.7)model.group.rotation.z=-.09*abs(sin(t*5))
 world.blob.visible=!hunt;world.blob.position.set(x1,k+.042,z1)
 s.shade.visible=sunny.group.visible;s.shade.position.set(x2,.041,0)
 s.shade.material.opacity=1-hop*.52
 camera.updateMatrixWorld(true);s.root.updateMatrixWorld(true)
}
const glyphs={
 play:'<path d="M7 4l13 8-13 8Z" fill="currentColor"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="5"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 9l6 6m0-6l-6 6"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.4" ry="3.2"/><ellipse cx="9" cy="6" rx="2.4" ry="3.4"/><ellipse cx="15" cy="6" rx="2.4" ry="3.4"/><ellipse cx="20" cy="10" rx="2.4" ry="3.2"/><path d="M4 18Q12 3 20 18Q21 23 15 21Q12 20 9 21Q3 23 4 18"/></g>',
 next:'<path d="M4 12h16m-7-7 7 7-7 7" stroke-width="3"/>',
 back:'<path d="M6 7A8 8 0 1 1 4 14M5 2v6h6"/>',
 ok:'<path d="M4 13l5 5L20 6" stroke-width="4"/>',
 star:'<path fill="#ffc443" stroke="#e28b26" d="M12 1l3.5 7 7.5 1.2-5.5 5.4 1.4 7.4L12 18.6 5 22l1.5-7.4L1 9.2 8.5 8z"/>'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+glyphs[k]+'</svg>'
const button=(k,s,style='',title='')=>'<button type="button" data-do="'+k+'" class="'+style+'"'+(title?' aria-label="'+title+'" title="'+title+'"':'')+'>'+s+'</button>'
const big=(k,s,i='next')=>button(k,s+icon(i),'primary')
const row=(...a)=>'<div class="row">'+a.join('')+'</div>'
const picture=k=>{
 let face='<g fill="#592b38"><ellipse cx="42" cy="48" rx="3.3" ry="5"/><ellipse cx="59" cy="48" rx="3.3" ry="5"/></g><path d="M45 57q5 6 11 0" stroke="#6d3540" stroke-width="2.6"/>'
 let art={
 sun:'<g stroke="#f9a21d" stroke-width="7">'+Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+' 50 50)" d="M50 6v9"/>').join('')+'</g><circle cx="50" cy="51" r="29" fill="#f8a926"/><circle cx="50" cy="48" r="28" fill="#ffda43"/><path d="M29 41q5-11 15-12" stroke="#fff495" stroke-width="5"/>'+face,
 moon:'<path fill="#7692d6" d="M60 10A41 41 0 1 0 90 62Q43 67 60 10Z"/><path fill="#aec8f3" d="M60 10Q43 67 90 62Q70 96 36 79Q6 63 22 31Q33 12 60 10Z"/><path d="M79 9l3 10 10 3-10 3-3 10-3-10-10-3 10-3z" fill="#ffd24e"/><path d="M26 51q5 6 10 0m5 0q5 6 10 0m-15 9q4 5 9 0" stroke="#493766" stroke-width="3"/>',
 berry:'<path fill="#b52849" d="M50 95C28 95-26 15 50 24C126 15 72 95 50 95Z"/><path fill="#f65156" d="M50 89C29 89-21 15 50 24C125 15 66 91 50 89Z"/><path fill="#57a444" d="M49 21Q24 5 18 16L37 28L22 39L46 34L54 46L60 32L82 38L68 25L86 14Q58 10 58 21L62 5L53 4Z"/><path stroke="#ffe993" stroke-width="4" d="M28 46v3m12 11v3m25-17v3M50 51v3m11 7v3M48 73v3"/>',
 tree:'<path d="M42 94l3-52h12l2 52" fill="#a55838"/><g fill="#419d74"><circle cx="31" cy="48" r="23"/><circle cx="69" cy="48" r="23"/><circle cx="50" cy="30" r="24"/></g><circle cx="40" cy="32" r="21" fill="#80bf52"/><circle cx="68" cy="43" r="18" fill="#6cb34d"/><path stroke="#f45851" stroke-width="9" d="M32 37h.1M62 51h.1M51 23h.1"/>'
 }
 return '<svg viewBox="0 0 100 100" aria-hidden="true" class="pic">'+art[k]+'</svg>'
}
function pocket(n,glow=false){
 if(glow)return '<div class="pocket blendLetters">'+[...'SUN'].map((l,i)=>'<span class="coin '+(i===story.last?'lit':'')+'">'+l+'</span>').join('')+'</div>'
 return '<div class="pocket">'+[...'SUN'].map((l,i)=>i<n?button('hear'+i,l,'coin '+(glow&&i===story.last?'lit':''),'Hear '+l):'<span class="socket"></span>').join('')+'</div>'
}
function paint(){
 cardFrame=null
 let m=story.mode,n=phaseNum[m],count=story.found,level=story.level
 let head='',body='',dock='',props=''
 const replayBtn=button('listen',icon('sound'),'round','Hear again'),help=button('hint',icon('paw')+'Show me','assist')
 const tools=button('mute',icon(enabled?'sound':'mute'),'round',enabled?'Mute':'Turn sound on')+(n?button('pause',icon('pause'),'round','Pause and save'):'')
 $('tools').innerHTML=tools+(['cover','end','stop'].includes(m)?button('map','‹ Map','mapJump','World map'):'')
 if(n){
  head='<div class="chapter"><b>'+n+' / 6</b> '+chapters[n]+'</div>'
 }
 const speech=s=>'<div class="speech">'+replayBtn+'<span>'+s+'</span></div>'
 const paper=(s,c='')=>'<div class="paperCard '+c+'">'+s+'</div>'
 const label=k=>['Pictures','Sounds','Reading'][k]
 if(m==='cover'){
  head='<div class="brand">'+icon('star')+' KAKOI CAT &amp; FRIENDS '+icon('star')+'</div><h1>Where Is <em>Sunny’s Sun?</em></h1>'
  if(hasBerry)head+='<div class="keepsake" role="img" aria-label="Sunny’s strawberry sticker">'+picture('berry')+'</div>'
  let opts=[0,1,2].map(i=>button('level'+i,(level===i?icon('ok'):'')+label(i),i===level?'picked':'')).join('')
  dock=row(button('music',musicLabel(),'scoreSwitch'))+'<div class="options">'+opts+'</div>'+row(saved?big('resume',saved.mode==='page'?'Our page':'Continue','book'):'',saved?button('start','New story'):big('start','Start story','play'),button('free',icon('paw')+'Free play','free'))
 }else if(m==='cold'){
  dock=speech('Oh no…! We came out for picnic! But… there is no sun.')+row(big('blanket','Unfold the blanket'))
 }else if(m==='unfold'){
  dock=speech('Look! Three empty spaces. Will you help us find the sun?')+row(big('go','Let’s go!','paw'))
 }else if(m==='hunt'){
  head+=pocket(count)
  const actions=['snake','umbrella','nest']
  let task=['Tap the little snake.','Pop up the umbrella!','Find the bird’s nest.','We found three sounds!'][count]
  dock=speech(story.message||task)+row(count===3?big('fit','Make the sun'):help)
  props=actions.map((name,i)=>'<button type="button" class="toyTap toy'+i+'" data-do="pick'+i+'" aria-label="'+(i<count?'Hear the ':'Find the ')+name+'"></button>').join('')
  if(story.last>=0)props+='<div class="flight" style="--col:'+(story.last-1)+'">'+('SUN'[story.last])+'</div>'
 }else if(m==='make'||m==='place'){
  const opt=(k,content,desc,style='')=>button('answer-'+k,content,style+(story.cue===k?' cue':''),desc)
  let txt,options
  if(m==='place'){
   txt='Put the sun above the tree.'
   options='<div class="place">'+opt('above',picture('sun'),'Above the tree')+picture('tree')+opt('below',picture('sun'),'Below the tree')+'</div>'
  }else if(level===0){
   txt='What will warm Sunny up?'
   options=row(opt('moon',picture('moon'),'Moon','skyChoice'),opt('sun',picture('sun'),'Sun','skyChoice'))
  }else if(level===1){
   txt='What sound starts “sun”?'
   options=picture('sun')+row(opt('S','S','S','coin'),opt('N','N','N','coin'))
  }else{
   txt='Make the word “sun”.'
   options=pocket(story.fit)+row(...['N','U','S'].map(l=>'SUN'.indexOf(l)<story.fit?'<span class="socket gone"></span>':opt(l,l,l,'coin')))
  }
  body=paper('<h2>'+txt+'</h2>'+options,'quiz')
  dock=(story.message?'<div class="tip">'+story.message+'</div>':'')+row(replayBtn,help)
 }else if(m==='blend'){
  body=paper('<h2>Listen to the sounds</h2>'+pocket(3,true)+'<strong class="result">'+(story.last===3?'SUN':'')+'</strong>')
 }else if(m==='rise'){
  dock=speech('You brought the sun back! Now my picnic’s flying!')+row(big('catch','Catch the berries!'))
 }else if(m==='sunny'){
  dock=speech('Sun on my nose, sun on my toes!')+row(button('tickle','Tickle Sunny'),big('page','Our page','book'))
 }else if(m==='page'){
  body=paper('<div class="leaf"><div class="illustration">'+picture('sun')+picture('tree')+'</div><h2>Sunny’s picnic</h2></div><div class="leaf"><p>'+routeLine()+'<br>We found the <b id="sunword" class="'+(story.lit?'lit':'')+'">SUN</b>.<br>Sunny saved you a strawberry.</p>'+button('stamp',picture('berry')+(story.stamp?'Stamped!':'Stamp here'),'stamp '+(story.stamp?'stamped':''),'Strawberry stamp')+'</div>','book')
  dock=row(button('listen',icon('back')+'Read again'),big('close','Close book','book'))
 }else if(m==='stop'){
  body=paper('<h2>Time for a break?</h2><p>'+(story.local?'Your place is saved on this device.':'Your place is kept while this tab stays open.')+'</p>'+row(big('resume','Resume','play'),button('home','Save & stop'),button('music',musicLabel())))
 }else if(m==='end'){
  head='<div class="brand">'+icon('star')+' THE END '+icon('star')+'</div><h1>Thank you, <em>friend!</em></h1>'
  dock='<div class="tip">We found S, U and N'+(story.help?' with Kakoi’s help':'')+'. Can you find a sunny patch at home?</div>'+row(button('home','Close'),button('read','Our page'),big('again','Play again','back'))
 }
 $('heading').innerHTML=head;$('spread').innerHTML=body;$('dock').innerHTML=dock;$('props').innerHTML=props
}
