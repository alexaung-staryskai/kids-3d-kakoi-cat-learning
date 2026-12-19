{
 const byName=n=>scene.getObjectByName(n)
 const puffs=byName('Stuffed foliage'),fluff=byName('Soft tuft edges'),leaves=byName('Felt leaves')
 assert(puffs.count>500&&leaves.count>100)
 assert.equal(puffs.count,fluff.count)
 const tex=world.felt.tile
 assert(tex.generateMipmaps&&tex.wrapS===T.RepeatWrapping&&tex.wrapT===T.RepeatWrapping)
 assert.equal(tex.image.width,512)
 assert.deepEqual(tex.image.data,makeFeltTile().image.data)
 const quats=puffs.geometry.attributes
 assert([quats.padQ0,quats.padQ1].every(a=>a.count===puffs.count))
 let count=0
 for(const a of [quats.padQ0,quats.padQ1])for(let j=0;j<a.count;j++)if(Math.hypot(a.getX(j),a.getY(j),a.getZ(j),a.getW(j))>.99)count++
 assert.equal(count,leaves.count)
 for(let m of [puffs,leaves,byName('Trunks and stems'),byName('Petals and grass'),world.field]){
  let s={...T.ShaderLib.standard,uniforms:{}}
  m.material.onBeforeCompile(s)
  assert(s.uniforms.fibreTile.value===tex)
  assert(s.fragmentShader.includes('vec3 strands'))
  if(m===puffs)assert(s.fragmentShader.includes('softPrint(pad1)'))
 }
 console.log('PASS deterministic fibre texture, soft terrain, instanced plants,',leaves.count,'leaf pads with contact shading,',puffs.count,'rounded forms')
}
{
 const m=scene.getObjectByName('Stuffed foliage'),far=scene.getObjectByName('Distant tufts'),shell=scene.getObjectByName('Soft tuft edges')
 const initial=m.count
 const check=()=>{
  camera.updateMatrixWorld(true);scene.onBeforeRender(renderer,scene,camera)
  assert(m.count+far.count<=initial&&m.count+far.count>0);assert.equal(shell.count,m.count)
  assert.equal(shell.instanceMatrix,m.instanceMatrix)
  return m.count+' near and '+far.count+' far'
 }
 const start=camera.position.clone(),rot=camera.quaternion.clone()
 console.log('PASS culling, start',check())
 const first=m.instanceMatrix.array.slice(0,m.count*16)
 camera.position.set(4,3,-15);camera.lookAt(0,1,-21);console.log('PASS culling, brook',check())
 camera.position.copy(start);camera.quaternion.copy(rot);check()
 assert.deepEqual(first,m.instanceMatrix.array.slice(0,m.count*16))
 console.log('PASS original plants restored on return')
}
