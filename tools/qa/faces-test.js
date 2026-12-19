(async()=>{
const end=()=>new Promise(r=>setImmediate(r))
for(let i=0;i<12;i++){
 if(i)await choose(i)
 const r=model,ink=r.meshes.find(m=>m.name==='Ink').geometry.attributes.position
 r.muzzle.deform('Idle',1)
 const before=ink.array.slice()
 for(const name of ['Sad','Scared','Tired','Sleepy','Idle','Celebrate','Happy']){
  r.muzzle.deform(name,1)
  assert.equal(r.muzzle.opening>0,['Happy','Celebrate','Scared'].includes(name))
  assert.equal(r.muzzle.droop>0,['Sad','Tired','Sleepy'].includes(name))
  for(let v=0;v<=10;v++)r.muzzle.deform(name,.033,v/10,.65)
  assert(r.muzzle.opening>.06)
  assert(ink.array.every(Number.isFinite))
 }
 r.muzzle.deform('Idle',1);r.muzzle.deform('Idle',1)
 assert.deepEqual(ink.array,before)
}
console.log('PASS all 12 rigs, 7 expressions plus speech, original smile restored')
await home()
for(let route of [-1,1]){
 story=fresh()
 beginTrail()
 let seen=new Set()
 for(let n=0;n<750&&story.mode==='trail';n++){
  advance(1/30)
  if(stage===1&&!automatic&&!selected&&!p.star)guide(route)
  if(p.star?.since&&t-p.star.since>.31){
   assert.equal(mode,'Celebrate')
   assert(model.muzzle.opening>.1);seen.add(stage)
  }
 }
 assert.deepEqual([...seen],[1,2,3])
 assert.equal(story.mode,'hunt')
 console.log('PASS three happy star reactions before hunt, route',route)
}
for(let name of ['skill0','try0','world1','begin','next','path1']){await atlas.act(name);advance(.13);await end()}
for(let j=0;j<3;j++){
 await atlas.act('collect'+j);advance(.24)
 assert.equal(model.storyAction,model.actions.Celebrate)
 assert(model.muzzle.opening>.1)
 advance(1.12);assert.notEqual(model.storyAction,model.actions.Celebrate)
}
console.log('PASS all 3 forest star taps including final transition')
})()
