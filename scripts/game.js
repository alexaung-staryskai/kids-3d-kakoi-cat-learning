'use strict'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const names=['Kakoi','Sunny','Kawaii','Velvet Fang','Prof. Pages','Alex','Misty','Clover','Creampuff','Silverfur','Goldpaw','Inkwell']
const full=['Kakoi Cat','Sunny','Kawaii Cat','Lord Velvet Fang','Professor Pages','Alex','Misty','Clover','Countess Creampuff','Duchess Silverfur','Baron Goldpaw','Mister Inkwell']
let renderer,scene,camera,world,model,idx=0,p=newPlayer(),stage=0,route=0,selected=0,automatic=false,target=null,paused=true,loading=true,t=0,acc=0,prev=0
let orbit=0,angle=0,yaw=0,pitch=0,mode='',act,gesture='',remain=0,hintUntil=6,finishTime=0,invited=false,lastSplash=0,run=false,drag=null,stick=null,ax=0,az=0,keys={},clock=0
let ac,source,enabled=true,line=null,epoch=0
const vec3=(x,y,z)=>new T.Vector3(x,y,z),eye=vec3(0,0,0),aim=vec3(0,0,0)
const hint=(s,d=3)=>{$('hint').textContent=s;$('hint').hidden=false;hintUntil=t+d}
function unlock(){screenAudio.unlock()}
function reflectSound(){
 $('waves').setAttribute('d',enabled?'M16 8q4 4 0 8m3-11q7 7 0 14':'m16 9 6 6m-6 0 6-6')
 $('audio').setAttribute('aria-pressed',String(enabled))
 if(!enabled){screenAudio.dismiss();phoneAudio.release()}
}
function sound(hz,d=.146,v=.06,to=hz){
 if(!ac||!enabled||paused||!soundscape.prefs.fx)return
 let a=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime
 a.frequency.value=hz;a.frequency.exponentialRampToValueAtTime(to,now+d)
 g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(v,now+.014);g.gain.exponentialRampToValueAtTime(.0001,now+d)
 a.connect(g);g.connect(screenAudio.output());a.start();a.stop(now+d+.01)
}
function stopLine(){epoch++;if(source){source.stop();source=null}line=null}
async function speak(win=false,fly=false,find=false){
 stopPrompt()
 stopLine();let stamp=epoch
 let env=envelopes[cast[idx].key+(find?'Find':fly?'Fly':win?'Win':'')],duration=env.length/48
 let key=cast[idx].audio[find?3:fly?2:win?1:0],buffer
 try{if(enabled&&(ac||phoneAudio.active()))buffer=await screenAudio.recording('characters',key)}
 catch(err){if(stamp===epoch)screenAudio.failed(err,()=>{if(stamp===epoch)speak(win,fly,find)})}
 if(stamp!==epoch)return
 if(buffer){source=screenAudio.speaker(buffer);source.onended=()=>{if(stamp===epoch)line=null};source.start();duration=buffer.duration}
 line={fly,find,key,start:buffer?(ac?.currentTime||0):t,buffer:!!buffer,env,duration}
 if(!fly&&!find)hint(win?'Amazing, you did it!':"Hello friends! I’m "+full[idx]+"!",duration+.45)
}
function face(name,d){
 gesture=name;remain=d;target=null;automatic=false
}
function hello(){if(story.mode==='trail')stopNarration();if(loading||paused||discovery.active||!p.ground||finishTime)return;unlock();face('Wave',2.5);speak()}
function resetControls(){touches.clear();pinch=null;keys={};ax=az=0;stick=null;drag=null;$('nub').style.transform=''}
function overlay(panel){
 paused=!!panel||loading;resetControls();if(paused)stopPrompt()
 $('panel').hidden=!panel
 document.querySelector('main').inert=!!panel
 for(let k of ['help','select','finish'])$(k).hidden=k!==panel
 $('again').hidden=panel==='select';$('centre').hidden=panel!=='help';$('close').textContent=panel==='select'?'Back':panel==='finish'?'Explore':'Resume'
 // Pausing stops the current voices. Never suspend the shared device while
 // changing models, as the following resume may be outside a user gesture.
 if(paused)stopLine()
 if(ac&&screenAudio.active())syncScore()
 if(panel){stopNarration();if(story.mode==='trail')checkpoint()}
 if(panel)$('close').focus();else $('close').blur()
 prev=performance.now()
}
function refreshStatus(){
 ;[...$('tokens').children].forEach((el,k)=>el.classList.toggle('on',stage>k))
 let looking=stage===1&&!discovery.found&&selected!==1
 $('quest').classList.toggle('found',discovery.active)
 $('quest').classList.toggle('searching',looking)
 if($('butterflyMark').style)$('butterflyMark').style.display=looking||discovery.active?'block':'none'
 $('place').textContent=discovery.active?'You found it!':'Whisker Meadow'
 $('goal').textContent=discovery.active?'One butterfly!':looking?'Find a butterfly':['Jump for the button',selected?selected<0?'Follow the trail':'Splash in the brook':'Pick a path','Find the last button','All three buttons!'][stage]
 $('choice').hidden=!(stage===1&&!discovery.active&&!selected&&p.z>6.65&&p.z<12.6)
}
function restart(){
 if(story.mode==='trail'&&!story.starting){beginTrail();return}
 resetDiscovery();centreCamera();zoomNow=DEFAULT_ZOOM;clock=0
 p=newPlayer();target=null;automatic=false;gesture='';remain=finishTime=0;stage=route=selected=0;invited=false;orbit=yaw=pitch=angle=0
 stopLine();overlay('');setRun(false);refreshStatus();hint('Tap the trail or use the arrow keys',6);view(1)
}
function play(name,fade=.12){
 if(mode===name)return
 let next=model.actions[name];next.reset().play()
 if(act){act.fadeOut(fade);next.fadeIn(fade)}
 mode=name;act=next
}
function updateRig(dt){
 presentation.clear(model)
 const moving=p.speed>.13
 const starring=!!p.star?.since
 let name=starring?(presentation.reduced()?'Happy':'Celebrate'):!p.ground?'Bound':p.land>.14?'Land':moving?p.speed>2.85?'Run':'TrailWalk':gesture||'Idle'
 play(name,name==='Land'?.055:.122)
 if(name==='TrailWalk'||name==='Run')act.timeScale=clamp(p.speed/(name==='Run'?4.68:2.09),.65,1.44)
 else if(name==='Bound'){act.time=Math.min(.74,p.air*1.066);act.timeScale=0}
 else act.timeScale=1
 for(let [b,q] of model.offsets)b.quaternion.copy(q)
 model.offsets.clear()
 model.mixer.update(dt)
 const secondary=(b,x,y,z)=>{
  let bone=model.map[b];if(!bone)return
  model.offsets.set(bone,bone.quaternion.clone());bone.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(x,y,z)))
 }
 for(let s of [-1,1])secondary(s<0?'Ear.R':'Ear.L',p.spring*.3,0,-s*(.45*p.spring+.064*p.speed/5)+.048*p.turn)
 for(let i=0;i<6;i++)secondary('Tail'+i,p.spring*.23+.018*sin(7*t-i*.5),.075*p.turn,.035*sin(p.pace*4-i*.6)*p.speed/5)
 secondary('Mane',p.spring*.29,0,-.12*p.turn+.061*p.spring)
 let level=0,round=0
 if(story.mode==='trail'&&!line&&story.talking>t){
  ;[level,round]=speechShape(voiceSource?.buffer,voiceTime(),speechLevel(),story.spoken)
  for(const key of ['Jaw','Gasp']){
   let bone=model.map[key];model.offsets.set(bone,bone.quaternion.clone());bone.rotation.x=.238*level
  }
 }
 if(line){
  let u=(source?.elapsed??((line.buffer?ac.currentTime:t)-line.start))/line.duration
  if(u>=1)line=null
  else {
   let f=clamp(u)*(line.env.length-1),i=Math.floor(f),val=mix(line.env[i],line.env[i+1]||0,f-i)
   ;[level,round]=speechShape(source?.buffer,u*line.duration,val,line.key)
   for(let k of ['Jaw','Gasp']){
    let bone=model.map[k];model.offsets.set(bone,bone.quaternion.clone());bone.rotation.x=line.fly?.211+.131*val:.265*val
   }
  }
 }
 model.muzzle.deform(name,dt,level,round)
 let goal=starring?yaw*(1-starFocus()):moving?Math.atan2(p.vx,-p.vz):gesture||line?yaw:angle
 angle+=Math.atan2(sin(goal-angle),cos(goal-angle))*(1-Math.exp(-dt*12))
 model.group.rotation.y=angle;model.group.position.set(p.x,p.y,-p.z)
}
function showLoad(i){
 $('loadBack').hidden=true;$('progress').hidden=false
 $('loadTitle').textContent='Whisker Wonderland'
 $('adventure').inert=true

 loading=true;overlay('');$('loading').hidden=false;$('coverpic').src=cast[i].pic
 $('note').textContent='Getting '+names[i]+' ready';$('progress').value=24
}
function finishLoad(){
 $('progress').value=100
 loading=false;overlay('');$('loading').hidden=true;$('adventure').inert=false
}
async function choose(i){
 showLoad(i)
 await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
 if(!world)openWorld()
 stopLine()
 const raw=await modelBytes(cast[i].key)
 $('progress').value=68
 let next=await readCharacter(raw)
 if(model){
  model.mixer.stopAllAction();scene.remove(model.group);model.skel.dispose()
  model.meshes.forEach(m=>{m.geometry.dispose();m.material.dispose()})
  model.textures.forEach(r=>{r.image.close();r.dispose()})
 }
 idx=i;model=next;scene.add(model.group);model.map=Object.fromEntries(model.bones.map(b=>[b.name,b]));model.offsets=new Map()
 model.actions=Object.fromEntries(model.clips.map(c=>[c.name,model.mixer.clipAction(c)]))
 for(let k of ['Wave','Bound','Land','Celebrate','Invite']){let a=model.actions[k];a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true}
 mode='';act=null;angle=yaw;gesture='';remain=0;p.vx=p.vz=p.speed=0;automatic=false;target=null
 $('who').textContent=names[i];$('portrait').src=$('coverpic').src
 ;[...$('roster').children].forEach((b,j)=>b.classList.toggle('active',j===i))
 finishLoad()
 if(stage!==3)face('Wave',2.49)
}
function setRun(on){run=on;$('run').setAttribute('aria-pressed',String(run))}
function jump(){if(loading||paused||discovery.active)return;unlock();p.buffer=.16;gesture='';remain=0}
function guide(s=0){
 if(discovery.active)return
 if(stage===3){overlay('finish');return}
 gesture='';remain=0;target=null;automatic=true;yaw=pitch=0
 if(stage===1&&!s&&!selected&&p.z>=7.85&&!discovery.found)s=-1
 if(stage===1&&s){selected=s;refreshStatus()}
 if(stage===1&&selected===0&&p.z>10.5){selected=p.x<0?-1:1;refreshStatus()}
}
function nextTarget(){
 if(!automatic)return target
 if(stage===0&&p.z>11.15)return {x:(p.x<0?-1:1)*split(p.z-1.23),z:p.z-1.23}
 if(stage===0)return {x:-.21,z:4.65}
 if(stage===1&&!selected&&p.z>11.15)return {x:(p.x<0?-1:1)*split(p.z-1.23),z:p.z-1.23}
 if(stage===1&&!selected)return {x:0,z:8.33}
 if(stage===1||stage===2){
  if(p.z>9.48&&p.z<20.52&&p.x*(stage===1?selected:route)<0){
   const zz=p.z+(p.z<15?-1.31:1.31)
   return {x:Math.sign(p.x)*split(zz),z:zz}
  }
  let destination=stage===1?15:22.4,dir=stage===1?selected:route
  let z=p.z+clamp(destination-p.z,-1.47,1.47)
  return {x:dir*split(z),z}
 }
 return null
}
function getButton(i){
 let b=world.buttons[i]
 world.burst(b.x,p.y+1.1,b.z)
 stage++;soundscape.emit('pick',stage)
 if(stage===1){if(story.mode==='trail'&&!discovery.found){hint('Butterfly or brook?');readTrail()}else if(!discovery.found)inviteSearch();else hint('Follow the trail to the fork');if(automatic)target=null}
 if(stage===2){
  stopPrompt();p.touchTime=t;p.path=i===1?-1:1;route=p.path;selected=route;hint(route<0?'Follow the golden trail!':'Splish, splash! Follow the golden trail.')
  if(route>0){world.splash(p.x,p.z);if(story.mode==='trail')brookTickle()}
  else if(!discovery.found)findButterfly()
 }
 if(story.mode==='trail'){
  starMoment()
  refreshStatus()
  return
 }
 if(stage===3){
  p.vx=p.vz=p.speed=0;face('Celebrate',3);finishTime=t+3.09
  $('ending').textContent=names[idx]+' took the '+(route<0?'butterfly trail':'brook path')+' and found every button.'
  world.burst(p.x,p.y+1.83,p.z,true);presentation.win()
 }
 refreshStatus()
}
function tick(h){
 t+=h
 if(!inField()||rewardTick(h)||starTick(h))return
 let dx=(+!!(keys.KeyD||keys.ArrowRight))-(+!!(keys.KeyA||keys.ArrowLeft))+ax
 let dz=(+!!(keys.KeyW||keys.ArrowUp))-(+!!(keys.KeyS||keys.ArrowDown))+az
 let manual=hypot(dx,dz)>.075,running=run||keys.ShiftLeft||keys.ShiftRight
 if(manual){
  automatic=false;target=null;gesture='';remain=0
  ;[dx,dz]=[dx*cos(yaw)-dz*sin(yaw),dx*sin(yaw)+dz*cos(yaw)]
 }else{
  dx=dz=0
  let dest=nextTarget()
  if(dest){
   let x=dest.x-p.x,z=dest.z-p.z,d=hypot(x,z)
   if(d<.165){target=null;if(automatic&&stage===1&&!selected)automatic=false}
   else{
    running=d>2.42&&stage===0||run
    let v=Math.max(d,running?.54:.267);dx=x/v;dz=z/v
    if(p.ground&&abs(p.x)<2.12&&abs(p.z-4.65)<(running?1.45:.77)&&(p.z-4.65)*z<=0)p.buffer=.11
   }
  }
 }
 if(finishTime>0){dx=dz=0;p.buffer=0}
 if(automatic&&stage===1&&selected&&p.z>9.2&&p.z<9.62&&p.x*selected<-.07){
  dx=selected;dz=0
 }
 let impact=simulate(p,h,dx,dz,running)
 if(impact===1)soundscape.emit('hop')
 if(impact===-1){soundscape.emit('land');if(p.z>12&&p.z<17&&p.x>1)world.splash(p.x,p.z)}
 if(p.x>.4&&abs(p.z-15-.58*sin(p.x*.72))<1.47&&p.ground&&p.speed>.35&&t-lastSplash>.33){
  lastSplash=t;world.splash(p.x,p.z)
 }
 soundscape.stride()
 if(remain>0){remain-=h;if(remain<=0)gesture=''}
 if(stage===1&&p.z>10.68&&!selected&&abs(p.x)<1.4&&p.speed<.18&&t>hintUntil)hint('Choose the butterfly or the brook')
 if(stage===0){
  
  if(abs(p.x)<2.08&&abs(p.z-4.65)<.91&&p.y-ground(p.x,p.z)>.34)getButton(0)
  else if(abs(p.z-4.65)<1.47&&p.ground&&p.speed<.4)hint('Jump!',.8)
  else if(p.z>6.2&&t>hintUntil)hint(story.mode==='trail'?'Tap the goal to find the first star':'Tap the goal to find the first button')
 }else if(stage===1){
  if(p.z>6.65&&p.z<12.6&&!selected){
   if(!invited){invited=true;if(discovery.found||selected===1)hint('Which way shall we go?',3);refreshStatus()}
   if(p.z>7.75&&p.speed<.18&&!gesture&&!line&&!manual&&!target&&!automatic&&!p.asked){
    p.asked=true;face('Invite',2);yaw=pitch=0
   }
  }
  let show=!discovery.active&&!selected&&p.z>6.65&&p.z<12.6
  if($('choice').hidden===show)$('choice').hidden=!show
  if(!discovery.found&&p.z>10&&p.x<0&&hypot(p.x-world.fly.position.x,p.z+world.fly.position.z)<1.7){
   if(p.ground)findButterfly()
   else discovery.pending=true
   return
  }
  for(let i of [1,2])if(hypot(world.buttons[i].x-p.x,15-p.z)<1.14){getButton(i);break}
 }else if(stage===2&&hypot(p.x,22.4-p.z)<1.14)getButton(3)
 if(finishTime>0&&finishTime-t<2.48&&!p.cheer){p.cheer=true;speak(true)}
 if(finishTime>0&&t>=finishTime){finishTime=0;overlay('finish')}
}
function view(dt){
 const ratio=camera.aspect,narrow=ratio<.92,dist=narrow?8.9:7.34
 const focus=stage===1?ease((p.z-4.9)/2.3)*ease((13.8-p.z)/3.5):0
 const back=dist+focus*(narrow?2.86:1.01),h=ground(p.x,p.z)
 let cx=p.x*(1-.14*focus),cy=h+4.35+pitch+focus*1.02+clamp(p.y-h)*.39
 orbit=mix(orbit,yaw,1-Math.exp(-dt*9))
 let b=1-Math.exp(-dt*8.7)
 eye.lerp(vec3(cx+back*sin(orbit),cy,-p.z+back*cos(orbit)),b)
 aim.lerp(vec3(cx-2*sin(orbit),h+(narrow?.86:1.54)+clamp(p.y-h)*.24+focus*.39,-p.z-2*cos(orbit)),b)
 let joy=Math.max(closeUp(),starFocus())
 const lift=idx===8?.23:idx===5?.10:0
 const focusY=h+1.59+lift
 // Move the aim towards the character as the lens narrows.
 const tight=clamp((zoomGoal-1)/.75)
 const look=aim.clone().lerp(vec3(p.x,focusY+clamp(p.y-h)*.45,-p.z),Math.max(joy,tight))
 camera.position.copy(eye).lerp(vec3(p.x,h+2.43+lift,-p.z+7.34),joy)
 const lens=Math.tan(camera.fov*PI/360)
 const automaticZoom=Math.min(clamp(lens*3.72,1.28,2.85),lens*ratio*4.2)
 zoomNow=mix(zoomNow,zoomGoal,1-Math.exp(-dt*13))
 camera.zoom=mix(zoomNow,automaticZoom,joy)
 camera.updateProjectionMatrix()
 camera.lookAt(look)
}
function resize(){
 if(!renderer)return
 renderer.setPixelRatio(quality.ratio())
 renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight
 camera.fov=camera.aspect<.92?Math.min(79,Math.max(53,32/camera.aspect)):camera.aspect>1.85?48:43
 camera.updateProjectionMatrix()
}
function frame(now){
 if(document.hidden){prev=now;requestAnimationFrame(frame);return}
 quality.sample(now)
 presentation.tick()
 syncScore()
 let dt=clamp((now-prev)*.001,0,.099);prev=now
 if(!paused&&!loading){
  // A slow or blocked player must not consume the animation before it speaks.
  if(voiceSource&&story.spoken?.startsWith('p5_')){
   const at=voiceTime()
   story.talking=t+(at>0?.3:0)
  }
  if(voicePending)dt=0
  acc+=dt;while(acc>=step&&!paused){tick(step);acc-=step}
  if(atlas.active()){atlas.draw(dt);requestAnimationFrame(frame);return}
  if(!inField()){drawStory(dt);renderer.render(scene,camera);requestAnimationFrame(frame);return}
  if(t>hintUntil&&!$('hint').hidden)$('hint').hidden=true
  world.update(p,t,dt,stage);updateRig(dt);view(dt);trailUI();renderer.render(scene,camera)
 }
 requestAnimationFrame(frame)
}
function failure(err){
 console.error(err)
 if(!screenAudio.active()){screenAudio.error(err);return}
 loading=true;overlay('');$('loading').hidden=false;$('progress').hidden=true
 $('loadTitle').textContent='Let’s try again'
 $('note').textContent='This scene couldn’t open. Check the connection or the extracted game folder.'
 const back=$('loadBack')
 back.hidden=false
 back.onclick=()=>{finishLoad();atlas.map()}
 back.focus()
}
function initEvents(){
 try{enabled=localStorage.getItem('whisker.master')!=='off'}catch{}
 if(!enabled){
  $('waves').setAttribute('d','m16 9 6 6m-6 0 6-6')
  $('audio').setAttribute('aria-pressed','false')
 }
 cameraControls()
 window.addEventListener('resize',resize)
 window.addEventListener('pointerdown',()=>{if(screenAudio.active()&&!paused)unlock()},{passive:true})
 $('actor').onclick=()=>{if(story.mode==='trail')readTrail();else overlay('select')}
 $('pause').onclick=()=>overlay('help')
 $('again').onclick=restart;$('centre').onclick=()=>{centreCamera();view(1);overlay('')}
 $('close').onclick=()=>overlay('')
 $('fieldMusic').onclick=toggleScore
 $('audio').onclick=()=>{enabled=!enabled;unlock();if(!enabled){stopPrompt();stopNarration();stopLine()}syncScore()
 try{localStorage.setItem('whisker.master',enabled?'on':'off')}catch{}
 reflectSound();sound(660)}
 $('wave').onclick=()=>{if(!discovery.active&&p.ground&&!finishTime)face('Wave',2.5)}
 $('talk').onclick=hello
 $('quest').onclick=()=>guide()
 $('left').onclick=()=>guide(-1);$('right').onclick=()=>guide(1)
 $('run').onclick=()=>setRun(!run)
 $('jump').onpointerdown=e=>{e.preventDefault();jump()}
 $('jump').onclick=e=>{if(!e.detail)jump()}
 window.addEventListener('keydown',e=>{
  if(loading||!screenAudio.active())return
  if(atlas.active()){atlas.key(e);return}
  if(!inField()){storyKey(e);return}
  if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)overlay(paused?'':'help');return}
  if(paused)return
  unlock()
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey){
   if(e.key==='+'||e.key==='='){e.preventDefault();setZoom(zoomGoal+.25)}
   if(e.key==='-'){e.preventDefault();setZoom(zoomGoal-.25)}
   if(e.key==='0')centreCamera()
  }
  if(!e.repeat){if(e.code==='Space')jump();if(e.code==='KeyH')hello();if(e.code==='KeyF')guide();if(e.code==='KeyR')restart();if(e.code==='KeyC')centreCamera()}
  keys[e.code]=true
 })
 window.addEventListener('keyup',e=>delete keys[e.code])
 window.addEventListener('blur',resetControls)
 document.addEventListener('visibilitychange',()=>{syncScore();if(document.hidden&&!paused){checkpoint();if(atlas.active())atlas.pause();else if(inField())overlay('help');else if(!['cover','end','stop'].includes(story.mode))pauseBook()}})
 const disk=$('stick')
 disk.onpointerdown=e=>{stick=e.pointerId;disk.setPointerCapture(stick);disk.onpointermove(e)}
 disk.onpointermove=e=>{
  if(stick!==e.pointerId)return
  let r=disk.getBoundingClientRect(),sx=e.clientX-r.x-r.width/2,sy=e.clientY-r.y-r.height/2
  let len=Math.max(hypot(sx,sy),r.width*.326)
  ax=sx/len;az=-sy/len;$('nub').style.transform='translate('+ax*r.width*.26+'px,'+-az*r.height*.26+'px)'
 }
 disk.onlostpointercapture=()=>{ax=az=0;stick=null;$('nub').style.transform=''}
 canvas.onpointerdown=pointDown
 canvas.onpointermove=pointMove
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{liftPointer(e);if(drag&&drag.id===e.pointerId)drag=null}
 canvas.onpointerup=e=>{
  liftPointer(e)
  if(!drag||e.pointerId!==drag.id)return
  let d=drag;drag=null
  if(!inField()){if(!d.moved&&!paused)tapStage(e);return}
  if(d.moved||paused||finishTime||discovery.active)return
  if(hitButterfly(e))return
  if(t-clock<.285&&clock){centreCamera();target=null;clock=0;return}clock=t
  let ray=new T.Raycaster();ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
  if(ray.ray.intersectSphere(new T.Sphere(vec3(p.x,p.y+1.65,-p.z),.857),vec3())){if(story.mode==='trail')readTrail();else hello();return}
  for(let [i,b] of world.buttons.entries())if(b.b.visible&&ray.ray.intersectSphere(new T.Sphere(b.b.position,.86),vec3())){
   guide(i===1?-1:i===2?1:0);return
  }
  let point=ray.intersectObject(world.field,false)[0]?.point
  if(!point)return
  if(stage===1&&-point.z>10.22){guide(point.x<0?-1:1);return}
  let z=clamp(-point.z,-1.7,23.96)
  automatic=false;gesture='';remain=0;target={x:clamp(point.x,-wall(z),wall(z)),z}
 }
 cast.forEach((ch,i)=>{
  let b=document.createElement('button')
  b.innerHTML='<img alt="" src="'+ch.pic+'">'+names[i]
  b.onclick=()=>{if(i===idx)overlay('');else choose(i).catch(failure)}
  $('roster').append(b)
 })
}
function openWorld(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 scene=new T.Scene();camera=new T.PerspectiveCamera(43,1,.09,126);resize()
 world=makeMeadow(scene)
 set=makePicnic();set.root.visible=false;buildWaypoints()
}
async function start(){
 await prepareResources()
 initEvents();refreshStatus()
 screenAudio.bootStep('Opening the map')
 buildStory();screenAudio.init();quality.ready();requestAnimationFrame(frame)
}
start().catch(failure)
