(async()=>{
 let checks=0
 for(let r of [false,true])for(let x of [-1,0,1])for(let z of [-1,3.9,5.21,8,12.5,15,21,23.9]){
  restart();setRun(r);p.x=x*(wall(z)-.2);p.z=z;p.y=ground(p.x,p.z)
  guide();advance(14,20)
  if(stage!==1||$('choice').hidden)console.log("guide",r,x,z,p.x,p.z,stage)
  else checks++
 }
 for(let dir of [-1,1]){
  restart();guide();advance(5)
  guide(dir);advance(1);keys.KeyW=true;advance(.4);resetControls();guide(-dir);advance(17,20)
  console.log('change',stage,route,dir,p.z,p.x);assert(stage===3&&route===-dir)
 }
 assert.equal(checks,48);console.log(checks)
})()
