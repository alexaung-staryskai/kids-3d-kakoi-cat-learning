(async()=>{
 canvas.setPointerCapture=()=>{}
 const tap=()=>{
  let q=world.fly.position.clone().project(camera)
  assert(abs(q.x)<1&&abs(q.y)<1)
  let e={pointerId:4,clientX:(q.x+1)*innerWidth/2,clientY:(1-q.y)*innerHeight/2}
  canvas.onpointerdown(e);canvas.onpointerup(e)
 }
 for(let i=0;i<cast.length;i++){
  if(i)await choose(i)
  ;[innerWidth,innerHeight]=[[360,800],[1440,900],[844,390],[768,1024],[390,844]][i%5]
  resize();restart();guide();advance(5)
  assert.equal($('goal').textContent,'Find a butterfly')
  assert.equal(zoomGoal,.75);assert.equal($('zoomLevel').textContent,'0.75×');assert($('zoomOut').disabled)
  assert(abs(camera.zoom-.75)<.02)
  tap();advance(.8);assert(discovery.active);assert.equal(mode,'Celebrate')
  assert(model.map.Jaw.quaternion.x>.08);assert(line.fly)
  assert.equal($('goal').textContent,'One butterfly!')
  assert.equal(cast[idx].audio.length,4)
  let q=world.fly.position.clone().project(camera)
  assert(abs(q.x)<.83&&abs(q.y)<.85)
  const started=discovery.started
  tap();assert.equal(discovery.started,started)
  advance(2.91);assert(!discovery.active&&discovery.found);assert.equal(stage,1)
  assert(abs(camera.zoom-.75)<.02);assert(!$('choice').hidden)
  console.log(cast[i].key,'tap, happy face, voice cue, framing, zoom restore OK',innerWidth,innerHeight)
 }
 restart();assert(!discovery.found)
 const finger=(id,x)=>({pointerId:id,clientX:x,clientY:130})
 canvas.onpointerdown(finger(1,100));canvas.onpointerdown(finger(2,200))
 canvas.onpointermove(finger(2,350))
 assert.equal(zoomGoal,1.75);assert($('zoomIn').disabled)
 canvas.onpointerup(finger(2,350));canvas.onpointerup(finger(1,100))
 assert(!discovery.found&&!target&&!pinch&&!drag)
 canvas.onwheel({deltaY:77,preventDefault(){}})
 assert(zoomGoal<1.75)
 $('zoomLevel').onclick();assert.equal(zoomGoal,.75)
 $('zoomIn').onclick();assert.equal(zoomGoal,1)
 $('zoomLevel').onclick()
 guide();advance(5);$('quest').onclick();advance(2.5)
 assert(discovery.active);assert.equal(gesture,'Celebrate')
 restart();advance(.1);assert(!discovery.found&&!discovery.active&&!$('actor').disabled)
 console.log('Pinch, wheel, reset, zoom buttons, assisted search and restart OK')
})()
