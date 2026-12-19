// Shared felt diorama. Use the meadow's materials and the animated GLB skeletons.
function makeForest(){
 const stage=new T.Scene(),lens=new T.OrthographicCamera(-4,4,3,-3,.1,60)
 stage.background=new T.Color(0xbce9ef)
 stage.fog=new T.FogExp2(0xfff3cf,.022)
 const light=new T.HemisphereLight(0xfffcf0,0xffddcb,1.68)
 stage.add(light)
 for(let [color,power,x,y,z] of [[0xffe9c7,2.07,-5,8,6],[0xfff1be,2.04,4,5,-5],[0xbadfff,.57,4,4,2]]){
  let l=new T.DirectionalLight(color,power);l.position.set(x,y,z);stage.add(l)
 }
 function group(parent,x=0,y=0,z=0){let o=new T.Group();o.position.set(x,y,z);parent.add(o);return o}
 const globe=new T.SphereGeometry(1,18,14),cube=new T.BoxGeometry(2,2,2),log=new T.CylinderGeometry(.94,1,2,20)
 const knit=world.felt.material
 function bit(parent,c,x,y,z,w,h=w,d=w,geo=globe){
  let mesh=new T.Mesh(geo,typeof c==='number'?knit(c):c)
  parent.add(mesh);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);return mesh
 }
 const terrain=group(stage),path=0xffdc92
 bit(terrain,0x97d369,0,-.3,-2,30,.3,21,cube)
 bit(terrain,path,0,-.216,.4,4.3,.24,12)
 let seed=1212
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const fern=[0x398465,0x5db463,0x9bcc4d,0x8dd377,0x49aa81]
 const petals=[0xff7896,0xfffdde,0xffbe2c,0xbd86de]
 function bloom(q,x,y,z,r,c){
  for(let j=0;j<5;j++)bit(q,c,x+r*Math.sin(j*1.257),y+r*Math.cos(j*1.257),z,r*.84,r*.84,.7*r)
  bit(q,0xffae21,x,y,z+r*.55,r*.8)
 }
 for(let j=0;j<32;j++){
  let x=3.84*sin(j*13),z=-6.55-random()*2
  bit(terrain,fern[j%5],x,.29,z,.79,.49+random(),.77)
  bloom(terrain,x,.45+random()*.58,z+.7,.09,petals[j%4])
 }
 for(let j=0;j<42;j++){
  let s=j%2?1:-1,z=4.1-j*.235,x=s*(2.08-.016*z*z)
  bit(terrain,0xfff2be,x,.029,z,.046,.013,.121)
  if(j%3===0)bloom(terrain,x*1.32,.16,z,.107,petals[j%4])
 }
 for(let s of [-1,1]){
  for(let i=0;i<17;i++){
   let x=s*(i<11?2.8+random()*10:random()*11),z=i<11?-1-random()*6:-9-random()*4
   let h=2.3+random()*3,r=.85+random()*.96,c=fern[i%5]
   bit(terrain,0x985538,x,h*.47,z,.27,h*.51,.27,log)
   bit(terrain,c,x,.04,z,.62,.73,.63)
   for(let j=-1;j<=1;j++)bit(terrain,c,x+j*.65*r,h+(j===0?.55:0),z,r*.84,r*1.19,r)
   for(let j=0;j<4;j++)bit(terrain,i%2?0xf68839:0xffc343,x+(random()-.5)*r*1.65,h+random()*.66,z+r*.82,.14)
  }
  for(let i=0;i<74;i++){
   let x=s*(2.45+random()*9),z=-5.8+random()*8.2,h=.26+random()*.52
   bit(terrain,fern[i%5],x,.03,z,h,h*1.5,h)
   if(i%2===0)bloom(terrain,x,h*1.1,z+h,.082+random()*.058,petals[(i/2)%4])
   if(i%3===0){
    bit(terrain,0xfff8d2,x-.35,.15,z+h,.099,.16,.1,log)
    bit(terrain,0xe9494b,x-.35,.31,z+h,.23,.15,.23)
    bit(terrain,0xffeed9,x-.27,.37,z+h+.2,.039)
   }
  }
  for(let i=0;i<9;i++)bit(terrain,fern[i%5],s*(.5+i*1.2),0,-15,3,3+random()*2,4)
 }
 // Batch static trees, blossoms and leaves by geometry and material.
 for(let geo of [globe,log,cube]){
  let batches=new Map()
  for(let o of terrain.children.filter(o=>o.geometry===geo)){
   if(!batches.has(o.material))batches.set(o.material,[])
   o.updateMatrix();batches.get(o.material).push(o.matrix);terrain.remove(o)
  }
  for(let [mat,matrices] of batches){
   let o=new T.InstancedMesh(geo,mat,matrices.length)
   matrices.forEach((m,i)=>o.setMatrixAt(i,m));terrain.add(o)
  }
 }
 const gate=group(stage,0,0,-1.75),hinges=[]
 for(let s of [-1,1]){
  bit(gate,0xaa613a,s*1.24,1.25,0,.13,1.25,.13,log)
  bit(gate,0xffc842,s*1.24,2.51,0,.21)
  const leaf=group(gate,s*1.23,0,0);hinges.push(leaf)
  for(let j=0;j<4;j++){
   let h=.75+j*.061
   bit(leaf,0x31888d,-s*(.164+j*.3),h,0,.14,h,.08,cube)
   bit(leaf,0x51b4aa,-s*(.164+j*.3),2*h,0,.14,.14,.08)
  }
  for(let y of [.27,1.34])bit(leaf,0x176677,-s*.61,y,.08,.61,.08,.04,cube)
  bit(leaf,0xffbd35,-s*1.06,1.11,.17,.108)
 }
 let arch=new T.TorusGeometry(1.24,.107,12,48,Math.PI)
 bit(gate,0x975236,0,2.45,0,1,1,1,arch)
 for(let j=0;j<=10;j++){
  const x=1.25*Math.cos(j*.314),y=2.45+1.25*Math.sin(j*.314)
  bit(gate,fern[j%5],x,y,0,.25,.23,.23)
  if(j%2===0)bloom(gate,x,y,.19,.12,petals[j%4])
 }
 const book=group(stage)
 for(let s of [-1,1]){
  let page=group(book)
  page.rotation.z=s*.16
  bit(page,0xbf3856,s*.34,0,0,.35,.438,.05,cube)
  bit(page,0xfff6ce,s*.325,0,.065,.317,.395,.048,cube)
  for(let y of [.23,-.19,-.28])bit(page,0xda9564,s*.32,y,.116,.203,.013,.01)
  if(s===1)bloom(page,.315,.02,.124,.083,0xff7896)
  else bit(page,0xffbf25,-.32,.02,.13,.135)
 }
 // Each friend gets a small animated prop with a visible outcome.
 const playsets=Array.from({length:12},()=>group(stage,1.02,.1,.08))
 const sun=group(playsets[1],0,1.28)
 bit(sun,0xffb123,0,0,0,.5,.5,.29)
 for(let i=0;i<10;i++){
  const a=i*.6283
  bit(sun,0xf59425,.69*sin(a),.69*Math.cos(a),0,.061,.135,.07).rotation.z=-a
 }
 for(let s of [-1,1])bit(sun,0x4d2a31,.19*s,.045,.28,.049,.085,.029)
 for(let j=0;j<9;j++)bit(sun,0x4d2a31,.028*(j-4),-.17+.003*(j-4)**2,.276,.021)
 const face=group(playsets[2],0,1.35)
 bit(face,0xffb951,0,0,0,.59,.54,.25)
 for(let s of [-1,1]){
  bit(face,0x542737,.215*s,.08,.23,.059,.084,.032)
  bit(face,0xff8790,.317*s,-.074,.21,.101,.062,.027)
 }
 const tear=bit(face,0x55bde5,.23,-.12,.27,.072,.123,.048)
 const smile=Array.from({length:13},(_,j)=>bit(face,0x522941,(j-6)*.025,-.16,.245,.024))
 const cookies=[-1,1].map(s=>{
  let o=group(playsets[3],s*.15,1.2)
  bit(o,0xf4a452,0,0,0,.37,.37,.134)
  for(let j=0;j<6;j++)bit(o,0x602e2a,.188*Math.sin(j*2.4),.22*Math.cos(j*2.4),.119,.048)
  return o
 })
 const timber=group(playsets[5],0,.32,0)
 bit(timber,0x974223,0,0,0,.27,.82,.27,log).rotation.z=Math.PI/2
 for(let s of [-1,1])bit(timber,0xffc670,s*.805,0,0,.04,.23,.23)
 timber.rotation.y=.42
 const apples=[-1,0,1].map((s,i)=>{
  let a=group(playsets[5],s*.49,1.09+(1-Math.abs(s))*.35)
  bit(a,i===1?0xa4cc41:0xef3b40,0,0,0,.23,.23,.23)
  bit(a,0x518536,.064,.228,0,.112,.059,.078).rotation.z=.53
  return a
 })
 const {umbrella,canopy}=plushWorkshop(world.felt).umbrellaToy(playsets[6])
 umbrella.scale.setScalar(.86)
 const drops=Array.from({length:14},(_,i)=>bit(playsets[6],0x49b7db,.82*Math.sin(i*14),1,.22,.027,.09,.027))
 const plant=group(playsets[7],0,.38)
 bit(playsets[7],0xc96e3a,0,.22,0,.4,.26,.4,log)
 bit(playsets[7],0x6a3729,0,.49,0,.39,.045,.39)
 bit(plant,0x468c4a,0,.54,0,.06,.52,.06,log)
 for(let s of [-1,1])bit(plant,0x66b84d,s*.17,.51+s*.13,0,.25,.12,.103).rotation.z=s*.55
 const blossom=group(plant,0,1.23)
 bloom(blossom,0,0,0,.292,0xf45282)
 const tea=[-1,0,1].map((s,j)=>{
  let q=group(playsets[8],s*.524,1+(j===1?.52:0))
  bit(q,0xfffae2,0,0,0,.244,.226,.236)
  bit(q,0xffe7a4,0,-.178,0,.273,.048,.25)
  bit(q,0xf99091,0,.044,0,.244,.059,.24)
  return bit(q,0xa05d36,0,.18,0,.172,.033,.17)
 })
 const beads=[]
 for(let i=0;i<4;i++)beads.push(bit(playsets[9],i%2?0x458eff:0xff6596,(i-1.5)*.39,1.15+.115*(i-1.5)**2,0,.19))
 bit(playsets[10],0xb15632,0,.32,0,.65,.28,.39,cube)
 const lid=group(playsets[10],0,.6,-.38)
 bit(lid,0xed9836,0,.1,.38,.67,.13,.405,cube)
 bit(lid,0xffc31b,0,.015,.8,.117)
 const coins=[-1,0,1].map((s,j)=>bit(playsets[10],0xffb728,.42*s,1.15+(j===1?.28:0),0,.183,.183,.075))
 const paint=group(playsets[11],0,1.12)
 bit(paint,0xe39249,0,0,0,.81,.576,.12)
 for(let j=0;j<4;j++)bit(paint,[0xea4064,0x428ae8,0xeee9d1,0xffbe34][j],(j-1.5)*.337,.284-.074*(j-1.5)**2,.1,.123,.123,.053)
 const puddle=bit(paint,0xffbf19,0,-.115,.113,.35,.24,.07)
 const green=bit(paint,0x41af55,0,-.115,.13,.35,.24,.09)
 function showProp(i,done,won,elapsed){
  playsets.forEach((o,j)=>{o.visible=i===j})
  if(i===null)return
  let k=won?Math.min(1,elapsed*1.8):0
  sun.scale.setScalar(.36+.18*done.length+.1*k);sun.rotation.z=.13*sin(t*3)
  tear.visible=!won;tear.position.y=-.1-.25*(t%1)
  smile.forEach((m,j)=>m.position.y=-.195+(won?1:-1)*.002*(j-6)**2)
  cookies.forEach((o,j)=>{o.position.x=(j-.5)*(done.length?.78:.32);o.position.y=done.includes(j)?.66:1.44+j*.24})
  timber.position.y=.32+1.56*k;timber.rotation.z=.22*k
  apples.forEach((a,j)=>a.visible=!done.includes(j))
  canopy.scale.set(.32+.68*k,1,.32+.68*k)
  drops.forEach((d,j)=>{d.position.y=2.56-2.12*((t*1.23+j*.137)%1);d.visible=!won||d.position.y>1.96})
  plant.visible=done.length>0;plant.scale.setScalar(won?.69+.31*k:done.length*.27)
  blossom.visible=won
  tea.forEach((o,j)=>o.visible=done.includes(j))
  beads[3].visible=won;beads[3].scale.setScalar(.19*k)
  lid.rotation.x=-1.32*k;coins.forEach((o,j)=>o.position.y=1.21+.25*sin(3*t+j)+.42*k)
  puddle.visible=!won;green.visible=won;green.scale.x=.35*k
 }
 const objects=group(stage),prizes=[]
 for(let i=0;i<3;i++){
  let o=group(objects)
  let flower=group(o),fly=group(o)
  bloom(flower,0,0,0,.18,0xff5f91)
  for(let s of [-1,1])bit(fly,0xfff7da,s*.183,.135,0,.126,.225,.087).rotation.z=-s*.53
  bit(fly,0x483956,0,.07,.06,.13,.18,.12)
  bit(fly,new T.MeshBasicMaterial({color:0xffe44c}),0,-.15,.069,.172,.185,.14)
  for(let s of [-1,1])bit(fly,0xffffff,s*.057,.1,.17,.03)
  prizes.push({o,flower,fly})
 }
 const dust=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xfff5aa}),54)
 stage.add(dust);dust.frustumCulled=false
 const dummy=new T.Object3D()
 const shadows=[0,1].map(i=>bit(stage,new T.MeshBasicMaterial({color:0x8f5239,transparent:true,opacity:.23}),0,.035,0,.76,.018,.43))
 let lastGate=0
 function draw(dt,ctx){
  const {step,route,mask,guest,skill,won,recent,wrong,elapsed}=ctx
  showProp(skill,ctx.done,won,elapsed)
  let duo=skill===null&&step>=3,found=step===2,night=route===1&&found
  const aspect=innerWidth/innerHeight,half=Math.max(innerHeight<480?3.88:found||duo?3.32:3.07,(duo?3.03:found?2.48:2.11)/aspect)
  const focus=1.3-half*(innerHeight<480?.2:aspect<.83?.11:.171)
  Object.assign(lens,{left:-half*aspect,right:half*aspect,top:half,bottom:-half})
  lens.position.set(0,focus+3.4,11);lens.lookAt(0,focus,0);lens.updateProjectionMatrix()
  light.color.setHex(night?0x9487ff:0xfffcf0);stage.background.setHex(night?0x8177be:0xbce9ef)
  stage.fog.color.setHex(night?0x594baf:0xfff3cf)
  gate.visible=duo&&step<8;gate.scale.y=.8
  lastGate=step<5?0:Math.min(1,lastGate+dt*1.17)
  hinges.forEach((o,i)=>o.rotation.y=(i?-1:1)*1.54*(1-Math.cos(Math.PI*lastGate))*.5)
  let party=won||step>=10,happy=party||recent
  let x=duo?-1.59:step===0||skill!==null?-.93:0
  let hop=happy?.21*Math.abs(Math.sin(elapsed*6))*Math.max(0,1-elapsed*.42):0
  let pose=happy?'Happy':skill===2?'Sad':wrong?'Look':found?'TrailWalk':step===0?'Sad':step===1?'Invite':step===5?'Wave':'Idle'
  if(step===5)x+=.46*Math.min(1,elapsed)
  if(step>=6)x=-1.15
  storyPose(model,pose,dt,x,.043+hop,0,duo?.29:0,0)
  shadows[0].position.x=x;shadows[1].visible=duo
  if(guest){
   guest.group.visible=duo
   if(duo){
    const sx=step>=6?1.15:1.59
    storyPose(guest,party?'Happy':step===8||step===9?'Sad':step>=5?'Invite':'Idle',dt,sx,.043+hop,0,-.29,1)
    shadows[1].position.x=sx
   }
  }
  objects.visible=found
  for(let i=0;i<3;i++){
   const {o,fly,flower}=prizes[i]
   o.visible=!(mask&1<<i)
   flower.visible=!night;fly.visible=night
   o.position.set([-1.67,0,1.67][i],(i===1?3.13:1.63)+.108*Math.sin(2*t+i*3),.46)
   o.rotation.z=.13*Math.sin(2*t+i)
   if(found){
    let el=$('p5pick'+i)
    if(el){let v=o.position.clone();v.y=i===1?3.13:1.63;v.project(lens);el.style.left=(v.x+1)*50+'%';el.style.top=(1-v.y)*50+'%'}
   }
  }
  book.visible=step===0||step>=6||skill===0||skill===4
  book.position.set(step===0||skill!==null?1.05:step===6?.54:0,skill===0&&!won?.54:step===0||skill!==null?1.48:1.15+.07*sin(t*2),.96)
  book.rotation.set(-.17,.15*sin(t),.087*sin(2*t));book.scale.setScalar(step===0||skill!==null?1.13:.73)
  for(let i=0;i<dust.count;i++){
   let u=(t*.115+i*.618)%1,r=party||night?.061:.036
   dummy.position.set(5*Math.sin(i*37+t*.3),.22+4.17*u,Math.cos(i*7)*2-1.35)
   dummy.scale.setScalar(r*Math.sin(Math.PI*u));dummy.scale.y*=1.72
   dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix)
  }
  dust.instanceMatrix.needsUpdate=true
  renderer.render(stage,lens)
 }
 function tapApple(x,y){
  const ray=new T.Raycaster()
  ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},lens)
  return apples.findIndex(a=>a.visible&&ray.intersectObject(a,true).length)
 }
 return {stage,draw,gate,hinges,book,tapApple}
}
