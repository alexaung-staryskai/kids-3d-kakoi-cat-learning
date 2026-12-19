// Keep the discovery separate from the three golden buttons.
const discovery={found:false,active:false,started:0,pending:false,spoken:false,auto:false,point:null}
const touches=new Map()
const DEFAULT_ZOOM=.75
let pinch=null,zoomGoal=DEFAULT_ZOOM,zoomNow=DEFAULT_ZOOM
function setZoom(value){
 zoomGoal=clamp(value,.75,1.75)
 $('zoomLevel').textContent=Number(zoomGoal.toFixed(2))+'×'
 $('zoomIn').disabled=zoomGoal>=1.75
 $('zoomOut').disabled=zoomGoal<=.75
}
function centreCamera(){
 yaw=pitch=0;setZoom(DEFAULT_ZOOM)
}
function cameraControls(){
 setZoom(DEFAULT_ZOOM)
 $('zoomIn').onclick=()=>setZoom(zoomGoal+.25)
 $('zoomOut').onclick=()=>setZoom(zoomGoal-.25)
 $('zoomLevel').onclick=centreCamera
 canvas.onwheel=e=>{
  if(loading||paused||!inField())return
  e.preventDefault()
  let d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  setZoom(zoomGoal*Math.exp(-clamp(d,-150,150)*(e.ctrlKey?.009:.00165)))
 }
}
function pinchDistance(){
 let [a,b]=touches.values()
 return Math.max(8,hypot(a.x-b.x,a.y-b.y))
}
function pointDown(e){
 if(paused||loading)return
 canvas.setPointerCapture(e.pointerId)
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(touches.size>1){
  drag=null;clock=0
  if(touches.size===2)pinch={dist:pinchDistance(),zoom:zoomGoal}
 }else drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,b:pitch}
}
function pointMove(e){
 if(!touches.has(e.pointerId))return
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pinch&&touches.size>=2){setZoom(pinch.zoom*pinchDistance()/pinch.dist);return}
 if(!drag||drag.id!==e.pointerId)return
 let x=e.clientX-drag.x,y=e.clientY-drag.y
 if(hypot(x,y)>8)drag.moved=true
 if(drag.moved&&inField()&&!discovery.active){yaw=clamp(drag.a-x*.005,-.79,.79);pitch=clamp(drag.b+y*.012,-.92,2.66)}
}
function liftPointer(e){
 touches.delete(e.pointerId)
 if(touches.size<2)pinch=null
}
function stopPrompt(){if(line?.find)stopLine()}
function inviteSearch(){
 if(discovery.found||discovery.active)return
 hint('Look for blue wings. Tap them!',3.5)
 if(enabled&&!line)speak(false,false,true)
}
function hitButterfly(e){
 if(stage>1||discovery.found||!world.fly.visible)return false
 const q=world.fly.position.clone().project(camera)
 if(q.z< -1||q.z>1||abs(q.x)>1.03||abs(q.y)>1.03)return false
 let r=Math.max(29,innerHeight*.834*camera.zoom/(Math.tan(camera.fov*PI/360)*2*camera.position.distanceTo(world.fly.position)))
 let dx=e.clientX-(q.x+1)*innerWidth/2,dy=e.clientY-(1-q.y)*innerHeight/2
 if(hypot(dx,dy)>r)return false
 clock=0
 if(p.ground)findButterfly()
 else discovery.pending=true
 return true
}
function findButterfly(){
 if(discovery.found||finishTime)return
 delete p.star
 stopPrompt();stopLine();stopNarration()
 Object.assign(discovery,{found:true,active:true,pending:false,started:t,spoken:false,point:target,auto:automatic})
 p.vx=p.vz=p.speed=p.buffer=p.land=0
 p.flyAt=t;p.flyFrom=world.fly.position.clone()
 yaw=pitch=0
 face('Celebrate',3)
 $('hint').hidden=true;hintUntil=t
 $('friends').hidden=$('actions').hidden=$('stick').hidden=true
 $('actor').disabled=true
 $('quest').disabled=true
 world.burst(p.x,p.y+1.52,p.z,true)
 soundscape.emit('wings');presentation.win(true)
 refreshStatus()
}
function resetDiscovery(){
 stopPrompt()
 delete p.flyAt;delete p.flyFrom
 Object.assign(discovery,{active:false,found:false,pending:false,spoken:false,auto:false,point:null})
 $('friends').hidden=$('actions').hidden=$('stick').hidden=false
 $('actor').disabled=$('quest').disabled=false
}
function rewardTick(h){
 if(discovery.pending&&p.ground)findButterfly()
 if(!discovery.active)return false
 let age=t-discovery.started
 remain=Math.max(0,3-age)
 simulate(p,h,0,0,false)
 if(age>.54&&!discovery.spoken){discovery.spoken=true;speak(false,true)}
 if(age>=3.04){
  discovery.active=false;gesture='';remain=0
  $('friends').hidden=$('actions').hidden=$('stick').hidden=false
  $('actor').disabled=$('quest').disabled=false
  automatic=discovery.auto;target=discovery.point
  refreshStatus()
  if(stage===1&&!selected)hint('Which way shall we go?',2.1)
  else if(stage===0)hint('Now jump over the log!',2)
  else hint('Follow the golden trail!',2.1)
 }
 return true
}
function closeUp(){
 if(!discovery.active)return 0
 const age=t-discovery.started
 return ease(age/.49)*ease((3.04-age)/.48)
}

// Trail stars borrow the butterfly's happy pose. Let the first jump land,
// then turn towards the player for a beat without losing their destination.
function starMoment(){
 if(discovery.active)return
 p.star={since:0,stage}
 if(p.ground)startStar()
}
function startStar(){
 p.star.since=t
 p.vx=p.vz=p.speed=p.land=0
 if(!presentation.reduced())presentation.win(true)
}
function starTick(h){
 if(!p.star||!p.ground)return false
 if(!p.star.since)startStar()
 const age=t-p.star.since
 if(age<1.03){simulate(p,h,0,0,false);return true}
 const last=p.star.stage===3
 delete p.star
 if(last){story.route=route;enter('hunt');return true}
 return false
}
function starFocus(){
 if(!p.star?.since||presentation.reduced())return 0
 const age=t-p.star.since
 return .67*ease(age/.29)*ease((1.03-age)/.28)
}
