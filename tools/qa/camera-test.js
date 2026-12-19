(async()=>{
 function check(){
   assert.equal(zoomGoal,.75);assert.equal($('zoomLevel').textContent,'0.75×')
   assert($('zoomOut').disabled);assert(abs(camera.zoom-.75)<.001)
   assert.equal(yaw,0);assert.equal(pitch,0)
 }
 check()
 for(let [w,h] of [[2048,1511],[1440,900],[844,390],[390,844],[360,800],[768,1024]]){
  innerWidth=w;innerHeight=h;resize();restart();advance(.7);check()
  let deg=-Math.asin(camera.getWorldDirection(new T.Vector3()).y)*180/Math.PI
  assert(deg>16&&deg<19)
  for(let pos of [vec3(p.x,p.y,-p.z),vec3(p.x,p.y+3,-p.z),world.fly.position.clone(),world.buttons[0].b.position.clone()]){
   const q=pos.project(camera)
   assert(abs(q.x)<.97&&abs(q.y)<.94&&q.z<1)
  }
  for(const reset of [$('zoomLevel').onclick,$('centre').onclick,restart]){
   $('zoomIn').onclick();pitch=.8;yaw=.25;advance(.8)
   assert(abs(camera.zoom-1)<.001)
   reset();advance(.9);check()
  }
  console.log('Default, reset, framing',w,h,'OK',deg.toFixed(2),'degrees')
 }
 $('zoomIn').onclick();advance(.6)
 findButterfly();advance(.9);assert(camera.zoom>1.1)
 advance(3);assert(abs(camera.zoom-1)<.001)
 console.log('Celebration restores custom zoom OK')
})()
