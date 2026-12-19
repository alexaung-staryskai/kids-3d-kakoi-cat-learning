{
 const toys=[world.fly,set.snake,set.umbrella,set.bird,set.nest]
 for(let o of toys){
  const box=new T.Box3().setFromObject(o)
  assert(!box.isEmpty()&&Number.isFinite(box.getSize(vec()).length()))
  let count=0
  o.traverse(m=>{
   if(!m.isMesh)return
   const g=m.geometry
   assert(g.index&&g.attributes.color.count===g.attributes.position.count)
   for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite))
   assert(g.index.array.every(x=>x<g.attributes.position.count))
   if(m.material.customProgramCacheKey()==='plushToys')count++
  })
  assert(count>0)
  console.log('PASS',o.name,'felt meshes',count)
 }
 assert.equal(set.flippers.length,2)
 poseToyGarden(set,0,0,1);const folded=set.canopy.scale.x
 poseToyGarden(set,1,2,1);assert(set.canopy.scale.x>3*folded)
 const resting=set.bird.position.y
 poseToyGarden(set,1,3,.4);assert(set.bird.position.y-resting>.44)
 console.log('PASS canopy opens, bird hops and both wings are rigged')
}
