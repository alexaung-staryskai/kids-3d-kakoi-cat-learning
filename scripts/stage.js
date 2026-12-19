// The picnic and sound garden share the actual meadow, lighting and rigged cast.
function makePicnic(){
 const root=new T.Group();scene.add(root);root.position.set(0,.62,-22)
 const group=(parent=root,x=0,y=0,z=0)=>{let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
 const ball=new T.SphereGeometry(1,20,14),box=new T.BoxGeometry(2,2,2),mats=new Map()
 function mesh(o,g,c,x,y,z,w=1,h=1,d=1){
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.76}))
  const m=new T.Mesh(g,mats.get(c));o.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.receiveShadow=true;return m
 }
 const egg=(o,c,...a)=>mesh(o,ball,c,...a),cube=(o,c,...a)=>mesh(o,box,c,...a)
 const loop=(o,c,r,l,x,y,z)=>mesh(o,new T.TorusGeometry(r,l,9,40),c,x,y,z)
 function tube(o,c,r,pts){return mesh(o,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>vec(...q))),30,r,10,false),c,0,0,0)}
 const dark=0x422338,white=0xfff7dd,gold=0xffb21e,red=0xde3546,leaf=0x449853,navy=0x184c6c
 function facelet(o,r,z){
  for(let s of [-1,1]){
   egg(o,dark,s*r*.37,.06*r,z,.093*r,.14*r,.085*r)
   egg(o,white,s*r*.37-.022*r,.112*r,z+.077*r,.033*r,.038*r,.024*r)
   egg(o,0xff8c87,s*r*.55,-.14*r,z-.058*r,.144*r,.079*r,.049*r)
  }
  tube(o,dark,r*.026,[[-.18*r,-.14*r,z],[0,-.237*r,z+.02],[.18*r,-.14*r,z]])
 }
 const mat=group(root,0,.048,.78)
 cube(mat,red,0,0,0,2.63,.035,1.27)
 for(let i=-6;i<=6;i++)for(let j=-3;j<=3;j++)
  cube(mat,(i+j)%2?0xff9690:i%2?white:0xeb4b52,i*.392,.037,j*.338,.197,.007,.17)
 for(let i=-12;i<=12;i++)cube(mat,white,i*.209,.04,1.229,.065,.009,.017)
 for(let s of [-1,1])for(let j=-5;j<=5;j++)egg(mat,white,s*2.7,0,j*.21,.123,.018,.042)
 const basket=group(root,2.33,.23,1.12)
 for(let i=0;i<6;i++)egg(basket,i%2?0xdf8736:0xf4b954,0,.078*i,0,.43+i*.027,.104,.353+i*.021)
 tube(basket,0xbd692b,.057,[[-.52,.44,0],[-.32,.89,0],[0,1.01,0],[.32,.89,0],[.52,.44,0]])
 for(let i=-2;i<=2;i++)egg(basket,0xffda84,i*.163,.188,.344-.018*i*i,.025,.22,.053)
 for(let i=-1;i<=1;i++)egg(basket,i===0?0xffc412:red,i*.28,.534,.124,.177,.163,.15)
 const page=group()
 cube(page,navy,0,0,0,1.19,.593,.055)
 cube(page,0xffbf55,0,0,.058,1.147,.55,.02)
 cube(page,white,0,0,.08,1.11,.52,.015)
 for(let i=-1;i<=1;i++){
  loop(page,0xcf8e45,.243,.032,i*.674,0,.106)
  for(let j=0;j<10;j++)cube(page,0xef9765,i*.674+.32*sin(j*PI/5),.32*cos(j*PI/5),.11,.046,.012,.012).rotation.z=-j*PI/5
 }
 const berries=[]
 for(let i=0;i<3;i++){
  let v=group();berries.push(v)
  let geo=ball.clone(),a=geo.attributes.position
  for(let j=0;j<a.count;j++){let m=.91+.34*a.getY(j);a.setX(j,a.getX(j)*m);a.setZ(j,a.getZ(j)*m)}
  geo.computeVertexNormals();mesh(v,geo,red,0,0,0,.225,.272,.215)
  for(let j=0;j<5;j++)egg(v,leaf,.09*cos(j*1.257),.221,.09*sin(j*1.257),.143,.042,.071).rotation.y=-j*1.257
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)egg(v,0xffe393,j*(.101+.027*k),.117*k,.194+.026*k-.036*j*j,.013,.025,.016)
 }
 const flower=group(root,.18,.112,.47),petals=[]
 tube(flower,leaf,.051,[[0,0,0],[-.05,.38,0],[0,.75,0]])
 for(let s of [-1,1])egg(flower,0x84be37,s*.135,.3,.01,.094,.214,.055).rotation.z=-s*.97
 const bloom=group(flower,0,.76,0)
 for(let j=0;j<11;j++)petals.push(egg(bloom,white,0,0,0,.137,.31,.105))
 egg(bloom,gold,0,0,.122,.22,.22,.129)
 const sun=group(root,0,3.68,-2.35)
 for(let j=0;j<14;j++){let a=j*PI/7;egg(sun,j%2?0xffb324:0xffcf31,.907*sin(a),.907*cos(a),0,.092,j%2?.18:.25,.079).rotation.z=-a}
 egg(sun,0xffcc32,0,0,0,.704,.704,.426);facelet(sun,.7,.406)
 const clouds=[-1,1].map(s=>{
  let v=group(root,0,3.46,-1.85)
  for(let j=-2;j<=2;j++)egg(v,j%2?0xd6e6ff:0xedf4ff,j*.446,.43-.122*j*j,-.09*j*j,.6,.66-.045*j*j,.52)
  egg(v,0xe1edff,0,-.06,.06,1.37,.411,.49);return v
 })
 const thread=group(root,0,0,.78)
 for(let i=0;i<26;i++)egg(thread,0xffc42a,.317*sin(.437*i),.41+i*.124,-i*.099,.038,.058,.043)
 const grove=group(),items=[]
 for(let i=-1;i<=1;i++){
  let z=group(grove,i*2.14,.15,.6);items.push(z)
  egg(z,0x80c657,0,0,0,1.025,.234,.764)
  for(let j=0;j<13;j++){
   let a=j*2.4,L=(.161+.071*(1+cos(a)))*(cos(a)>.15?.69:1)
   egg(z,j%2?0x54ac49:0xb4d744,.78*sin(a),L+.101,.498*cos(a),.079,L,.067).rotation.z=-.76*sin(a)
  }
 }
 world.felt.cover(grove)
 world.felt.cover(flower)
 berries.forEach(world.felt.cover)
 const toys=world.toys.garden(items)
 // Ground each toy on the curved surface of its grass cushion.
 for(const [i,pad] of items.entries()){
  const W=i===1?.42:.756,H=i===1?.31:.588
  const shade=world.blob.clone()
  shade.geometry=new T.PlaneGeometry(W*2,H*2,20,14)
  shade.material=world.blob.material.clone();shade.material.opacity=.82
  const a=shade.geometry.attributes.position
  for(let j=0;j<a.count;j++){
   const x=a.getX(j),y=a.getY(j)
   a.setZ(j,.008+.234*Math.sqrt(Math.max(0,1-(x/1.025)**2-(y/.764)**2)))
  }
  shade.rotation.x=-Math.PI/2;shade.position.set(0,0,0);shade.scale.setScalar(1)
  shade.raycast=()=>{};pad.add(shade)
 }
 const owl=group(root,0,1.23,1.21)
 egg(owl,0x99542c,0,0,0,.51,.62,.445)
 for(let s of [-1,1]){
  egg(owl,0x99542c,s*.281,.401,0,.115,.278,.116).rotation.z=-s*.52
  egg(owl,white,s*.207,.08,.391,.217,.225,.144)
  egg(owl,dark,s*.207,.09,.53,.116,.026,.02)
 }
 egg(owl,gold,0,-.023,.536,.06,.111,.098)
 let tree=group(root,0,0,-2.55)
 mesh(tree,new T.CylinderGeometry(.135,.205,1.42,16),0x99542c,0,.68,0)
 for(let j of [-1,1,0])egg(tree,0x70bf51,j*.51,j?1.43:1.88,0,.651,.669,.683)
 world.felt.cover(tree)
 const leaves=feltForm('leaf'),leafMat=world.felt.finish(new T.MeshStandardMaterial({color:0xbee348,vertexColors:true}))
 for(const [x,y,a] of [[-.62,1.49,.93],[.57,1.47,-.74],[.07,1.97,-.95]]){
  let m=new T.Mesh(leaves,leafMat);m.position.set(x,y,.666);m.scale.set(.13,.237,.067);m.rotation.z=a;tree.add(m)
 }
 const shade=world.blob.clone();shade.material=world.blob.material.clone();root.add(shade)
 const lights=scene.children.filter(o=>o.isLight).map(l=>[l,l.color.clone(),l.intensity])
 function weather(a){
  world.sky.material.uniforms.warmth.value=a
  scene.fog.color.setHex(0xbacfea).lerp(new T.Color(0xfff5dd),a)
  for(let [l,c,k] of lights){
   l.color.setHex(l.isHemisphereLight?0xdde6ff:0xa0c3ff).lerp(c,a)
   l.intensity=k*mix(l===world.sun?.42:.87,1,a)
  }
 }
 return {root,mat,flower,bloom,petals,basket,page,berries,sun,clouds,thread,grove,items,...toys,tree,owl,shade,weather}
}
// Stars guide the walk. Letter buttons are collected only after reaching the grass.
function buildWaypoints(){
 const shape=new T.Shape()
 for(let i=0;i<10;i++){
  const a=i*PI/5,r=i%2?.244:.49
  if(i)shape.lineTo(r*sin(a),r*cos(a));else shape.moveTo(0,r)
 }
 shape.closePath()
 const geometry=new T.ExtrudeGeometry(shape,{depth:.11,bevelThickness:.034,bevelSize:.04,bevelSegments:3})
 geometry.center()
 // Share vertices by index for the software preview.
 if(!geometry.index)geometry.setIndex([...Array(geometry.attributes.position.count).keys()])
 const metal=new T.MeshStandardMaterial({color:0xffbe20,emissive:0x592900,metalness:.18,roughness:.39})
 for(const b of world.buttons){
  b.original=b.b.children.slice()
  b.star=new T.Mesh(geometry,metal);b.b.add(b.star);b.star.visible=false
 }
 set.stones=new T.Group();scene.add(set.stones)
 for(let j=-1;j<=1;j++){
  const x=4.29+.107*cos(j*3),z=15+j*.93
  let pebble=new T.Mesh(new T.SphereGeometry(1,16,8),new T.MeshStandardMaterial({color:0xffe4a5}))
  pebble.position.set(x,ground(x,z)-.042,-z);pebble.scale.set(.56,.093,.393);set.stones.add(pebble)
 }
 set.stones.visible=false
}
function trailStyle(playingStory){
 for(const b of world.buttons){b.star.visible=playingStory;b.original.forEach(o=>o.visible=!playingStory)}
 set.stones.visible=playingStory
 $('tokens').classList.toggle('stars',playingStory)
}
