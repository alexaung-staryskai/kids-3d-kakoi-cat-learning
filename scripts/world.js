function makeMeadow(scene){
 let seed=181291
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)]
 const group=()=>new T.Group(),batches=new Map(),dummy=new T.Object3D()
 const ball=new T.SphereGeometry(1,12,9),small=new T.SphereGeometry(1,7,5),wood=new T.CylinderGeometry(.84,1,2,10),cone=new T.CylinderGeometry(.055,1,2,15),box=new T.BoxGeometry(2,2,2)
 const felt=meadowFelt(),puff=feltForm('crown'),petal=new T.SphereGeometry(1,8,6),twig=new T.CylinderGeometry(.79,1,2,12,4),leaf=feltForm('leaf')
 const branch=twig.attributes.position
 for(let i=0;i<branch.count;i++){
  let y=branch.getY(i),b=1+.24*Math.pow((1-y)*.5,5)
  branch.setXYZ(i,branch.getX(i)*b+.092*sin(y*3),y,branch.getZ(i)*b)
 }
 twig.computeVertexNormals()
 const leafMat=felt.finish(new T.MeshStandardMaterial({vertexColors:true}))
 const plantGeo=new Set([puff,petal,twig])
 const base=new T.MeshStandardMaterial({roughness:.91})
 // All meadow coordinates increase towards the far hills along -Z.
 function shape(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(!batches.has(geo))batches.set(geo,[])
  dummy.position.set(x,y,-z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix()
  batches.get(geo).push([dummy.matrix.clone(),new T.Color(c)])
 }
 const orb=(...p)=>shape(ball,...p),dot=(...p)=>shape(small,...p),stick=(...p)=>shape(wood,...p)
 function thing(parent,geo,c,x,y,z,scale,shine=0){
  let mesh=new T.Mesh(geo,typeof c==='object'?c:new T.MeshStandardMaterial({color:c,metalness:shine,roughness:shine?.32:.76}))
  parent.add(mesh);mesh.position.set(x,y,z);mesh.scale.set(...scale);return mesh
 }
 scene.fog=new T.FogExp2(0xfff5dd,.028)
 let sky=new T.Mesh(new T.SphereGeometry(94,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{warmth:{value:1}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float warmth;varying vec3 p;void main(){vec3 d=normalize(p);float h=smoothstep(-.08,.37,d.y);gl_FragColor=vec4(mix(vec3(1.,.91,.7),vec3(.19,.66,.99),pow(h,.59)),1.);
 gl_FragColor.rgb=mix(mix(vec3(.63,.74,.89),vec3(.17,.32,.58),h),gl_FragColor.rgb,warmth);
 #include <colorspace_fragment>
 }`}))
 scene.add(sky)
 scene.add(new T.HemisphereLight(0xfff8ed,0xf8d9c8,1.72))
 const light=(col,i,x,y,z)=>{let l=new T.DirectionalLight(col,i);l.position.set(x,y,z);scene.add(l);return l}
 const sun=light(0xffebcc,2.04,-8,12,6)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0005;sun.shadow.normalBias=.012
 Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:25});sun.shadow.camera.updateProjectionMatrix()
 scene.add(sun.target)
 light(0xfff5dd,1.66,4,6,-8);light(0xc1ebff,.56,6,3,3)
 let canvas=document.createElement('canvas');canvas.width=canvas.height=2048
 let ct=canvas.getContext('2d');ct.scale(2048/48,2048/48);ct.translate(24,37);ct.scale(1,-1)
 ct.fillStyle='#9ac957';ct.fillRect(-24,-13,48,52)
 function spot(x,z,w,d,c){
  ct.save();ct.translate(x,z);ct.scale(w,d)
  let g=ct.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00')
  ct.fillStyle=g;ct.fillRect(-1,-1,2,2);ct.restore()
 }
 for(let i=0;i<820;i++)spot(rand()*34-17,rand()*42-9,rand()*3+.4,rand()*3+.3,pick(['#498d4e6b','#eced7896','#71be549b']))
 function trail(s,style,width,offset=0,dash=[]){
  ct.beginPath();ct.setLineDash(dash)
  for(let z=-9;z<30;z+=.065)ct.lineTo(s*split(z)+offset,z)
  ct.strokeStyle=style;ct.lineWidth=width;ct.stroke();ct.setLineDash([])
 }
 for(let [c,w] of [['#90b347',4.29],['#c1d36b',4.04],['#e6b677',3.58],['#f6ce8a',3.43],['#fbd79b',2.73]])for(let s of [-1,1])trail(s,c,w)
 for(let s of [-1,1])trail(s,'#fff0ba',.062,1.487*s,[.23,.19])
 for(let i=0;i<17000;i++){
  let x=rand()*24-12,z=rand()*38-7,o=rand()*.048
  ct.fillStyle=pick(['#fffdce42','#9360381c','#fff7af39'])
  ct.beginPath();ct.ellipse(x,z,.019+o,.009+o*.57,rand()*4,0,PI*2);ct.fill()
 }
 // Brook on the right branch. Soft painted edges merge into the grass.
 for(let [c,w] of [['#96bb66',3.55],['#f5ebc1',3.39],['#7ddaca',3.17],['#3bc6d5',2.92]]){
  ct.beginPath()
  for(let x=.2;x<20;x+=.06)ct.lineTo(x,15+.58*sin(x*.72))
  ct.lineWidth=w;ct.strokeStyle=c;ct.stroke()
 }
 for(let i=0;i<122;i++){
  let x=.4+rand()*11,z=15+.58*sin(x*.72)+(rand()-.5)*2.81
  ct.fillStyle='#defff8a1';ct.fillRect(x,z,.04+rand()*.39,.029)
 }
 for(let i=0;i<33;i++){
  let x=rand()*9+.3,z=15+.58*sin(x*.72)+(i%2?1:-1)*1.55,r=.1+rand()*.29
  if(abs(x-4.35)>1.39)orb(pick([0xadc7be,0x7eada9,0xd7d2b9]),x,ground(x,z),z,r,r*.69,r*.78)
 }
 let grass=[0x74b441,0x82c649,0x519d49,0xabc942,0x419c60]
 const pad=(...p)=>shape(puff,...p),bud=(...p)=>shape(petal,...p),stem=(...p)=>shape(twig,...p)
 // Use the same random sequence as the original scene for every landmark.
 function sprig(x,y,z,r,yaw,tilt,roll,color){
  const q=new T.Quaternion().setFromEuler(new T.Euler(tilt,yaw,roll,'YXZ'))
  const n=new T.Vector3(0,0,1).applyQuaternion(q),e=new T.Euler().setFromQuaternion(q)
  const model=batches.get(puff).at(-1);(model[2]??=[]).push(q)
  shape(leaf,color,x+n.x*r*.977,y+n.y*r*.977,z-n.z*r*.977,r*.174,r*.33,r*.103,e.x,e.y,e.z)
 }
 function bush(x,z,r){
  let y=ground(x,z)
  spot(x+.23,z,1.42*r,1.1*r,'#4053259d')
  for(let k=0;k<6;k++){
   let a=k*2.4,h=r*(.42+.21*rand())
   const c=pick(grass),d=1+rand()*.39,X=x+sin(a)*r*.52,Y=y+.19*r,Z=z+cos(a)*r*.44
   pad(c,X,Y,Z,h,h*d,h)
   if(k===1 && r>.61 && cos(13*x+z)>.05){
    sprig(X,Y+.72*h*(d-1),Z,h*1.015,.45,-.74,-.84,0xc3dd57)
    sprig(X,Y+.72*h*(d-1),Z,h*.99,-.14,-.65,.64,0x99cf50)
   }
  }
 }
 function tree(x,z,r,color){
  let y=ground(x,z)
  spot(x+.75*r,z-.38*r,2.73*r,1.87*r,'#335e3494')
  stem(0x99512f,x,y+1.32*r,z,.317*r,1.33*r,.32*r,0,0,.064)
  for(let k of [-1,1])stem(0xac6437,x+.397*k*r,y+1.938*r,z,.155*r,.919*r,.151*r,0,0,-.58*k)
  let c=color||pick([0x63ac48,0x86ba3c,0x50ad63,0x7ac45c])
  for(let k=0;k<6;k++){
   let a=2.4*k,u=sin(a)*.91,v=cos(a)*.74,h=1.02+rand()*.29
   if(!k){u=0;v=0;h=1.5}
   const tint=new T.Color(c).multiplyScalar(.81+rand()*.36),X=x+u*r,Y=y+r*(k?2.94+rand()*.54:4.14),Z=z+r*v
   pad(tint,X,Y,Z,h*r,h*r,h*r)
   if(r>.8){
    const warm=color===0xf6a0a7
    let yaw=k?Math.atan2(u,-v):.045
    sprig(X,Y,Z,h*r,yaw+(k===1?-.34:.26),k?-.135:-.22,k%2?.83:-.72,warm?0xffc7a6:k%2?0xa5cf38:0x98d23f)
    if(k===1||k===4||!k)sprig(X,Y,Z,h*r,yaw+(k===1?.31:-.41),k?.265:-.52,k%2?-.88:.94,warm?0xffe5c3:0xc3df48)
   }
   if(!color&&k)pad(k%2?0xff5650:0xffb52f,x+(u*1.75)*r,y+(2.86+rand())*r,z+(v*2.26)*r,.185*r,.207*r,.18*r)
  }
  bush(x,z,r*.92)
 }
 for(let s of [-1,1]){
  for(let j=0;j<8;j++){
   let z=2+j*3.81+rand()*1.77
   tree(s*(wall(z)+2.26+rand()*2.17),z,.82+rand()*.75,j%4===3?0xf6a0a7:null)
  }
  for(let j=0;j<42;j++){let z=rand()*32-2;bush(s*(wall(z)+.68+rand()*2.1),z,.64+rand()*.78)}
  for(let j=0;j<8;j++){
   let z=1+3*j;let x=s*(wall(z)+.48)
   for(let k=0;k<=3;k++){
    let t=z+.79*k,u=s*(wall(t)+.48),h=ground(u,t)
    shape(box,0xbd7140,u,h+.48,t,.108,.52,.113,0,0,.064)
    shape(cone,0xffda93,u,h+1.067,t,.178,.103,.178)
    if(k<3){let e=s*(wall(t+.79)+.48)
     if(abs(e-u)<.55)for(let yy of [.31,.72])shape(box,0xebaa60,(u+e)/2,h+yy,t+.395,.06,.085,hypot(e-u,.8)/2,0,-Math.atan2(e-u,.79))}
   }
  }
 }
 for(let i=0;i<14;i++){let x=rand()*20-10;tree(x,29+rand()*3,.42+rand()*.37)}
 for(let i=0;i<650;i++){
  const x=rand()*21-10.5,z=rand()*30-3,away=abs(abs(x)-split(z))
  if(away<1.89||x>0&&abs(z-15-.58*sin(x*.72))<1.72)continue
  let h=ground(x,z),r=.085+rand()*.145,a=rand()*6
  for(let j=-1;j<=1;j++)bud(pick(grass),x+j*.077,h+.34*r,z+(j*.047),r*.236,r*.74,r*.19,.1,a,.45*j)
  if(i%3)continue
  const c=pick([0xfffaf0,0xff6892,0xfffef4,0xca91ff,0xffb638]),y=h+r*1.69
  stem(0x488948,x,h+r*.84,z,.022,r*.86,.021)
  for(let k=0;k<5;k++)bud(c,x+.69*r*sin(k*1.257),y+.59*r*cos(k*1.257),z+.36*r*cos(k*1.257),.46*r,.493*r,.35*r)
  bud(0xffae23,x,y+.022,z-.055,r*.461,r*.461,r*.36)
 }
 for(let i=0;i<60;i++){
  let z=1+rand()*26,x=(i%2?-1:1)*(2+split(z)+rand()*.97),r=rand()*.11+.068,y=ground(x,z)
  if(x>0&&z>12&&z<18)continue
  stem(0xffe8bd,x,y+.62*r,z,.49*r,.7*r,.49*r)
  pad(0xf0563e,x,y+1.51*r,z,r,.806*r,r)
  for(let k=0;k<4;k++)bud(0xfff4d2,x+.65*r*sin(1.57*k),y+2.05*r,z+.65*r*cos(1.57*k),.21*r,.137*r,.21*r)
 }
 // Painted wooden hurdles and signposts.
 let sy=ground(0,4.65)+.192
 stick(0xb96430,0,sy,4.65,.238,1.68,.243,0,0,PI/2)
 spot(0,4.58,2.49,.69,'#8857358c')
 for(let s of [-1,1]){
  stick(0xffd286,s*1.695,sy,4.65,.17,.022,.17,0,0,PI/2)
  for(let x of [1.21,1.31])stick(0xffd578,s*x,sy,4.65,.26,.035,.26,0,0,PI/2)
 }
 function sign(x,z,side,c){
  let y=ground(x,z)
  stick(0x97552c,x,y+.87,z,.104,.93,.101)
  orb(0xffd478,x,y+1.81,z,.141,.141,.14)
  shape(box,c,x,y+1.356,z,.803,.292,.11,0,0,side*.075)
  for(let s of [-1,1])shape(box,0xfff6d6,x+side*.304,y+1.376+s*.091,z-.13,.161,.056,.028,0,0,-s*side*.699)
  shape(box,0xfff6d6,x,y+1.37,z-.13,.367,.052,.028,0,0,side*.06)
  bush(x,z,.565)
 }
 sign(-1.52,11.7,-1,0xdc5271);sign(1.52,11.7,1,0x1b9fa5)
 for(let i=0;i<10;i++)bush((rand()-.5)*2.2,12+rand()*5,.85)
 // Horizon with a three-turret toy castle.
 for(let i=0;i<28;i++)orb(pick([0x77b695,0x85cbae,0x7fb9ba,0x78b785]),(rand()-.5)*83,-1,33+rand()*21,6+rand()*9,2.82+rand()*3.13,9)
 for(let j=-1;j<=1;j++){
  let x=j*2.85+7,h=j?5.3:7.2,z=j?36:37
  stick(0xffe1ae,x,h/2,z,1.55,h/2,1.55)
  stick(0xf99874,x,h-.23,z,1.74,.39,1.74)
  shape(cone,j?0xd94c75:0x6993dc,x,h+1.91,z,1.92,2.02,1.92)
  stick(0xf3ae29,x,h+4.1,z,.079,.806,.079)
  shape(box,0xf24569,x+.645,h+4.62,z,.64,.337,.04)
  for(let a of [-.621,0,.621])orb(0x58486d,x+1.39*sin(a),h-1.66,z-1.39*cos(a),.216,.58,.25)
 }
 for(let j=0;j<24;j++){
  let x=(rand()-.5)*94,y=9+rand()*10,z=18+rand()*32
  for(let i=-2;i<=2;i++)orb(0xfff9ee,x+i*1.79,y,z,2.85,1.21+rand()*(3-abs(i)),2.47)
 }
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let geo=new T.PlaneGeometry(48,48,150,180);geo.rotateX(-PI/2)
 let xyz=geo.attributes.position
 for(let i=0;i<xyz.count;i++)xyz.setY(i,ground(xyz.getX(i),13-xyz.getZ(i)))
 geo.computeVertexNormals()
 let field=thing(scene,geo,felt.finish(new T.MeshStandardMaterial({map:tex,roughness:1}),true),0,0,-13,[1,1,1]);field.receiveShadow=true
 presentation.groundLight(field.material)
 const drift=presentation.garden(scene)
 const cull=plantVisibility(scene)
 for(let [geometry,items] of batches){
  let shell
  let mesh=new T.InstancedMesh(geometry,geometry===leaf?leafMat:plantGeo.has(geometry)?felt.material(0xffffff):base,items.length)
  if(geometry===leaf||plantGeo.has(geometry))mesh.name=geometry===leaf?'Felt leaves':geometry===puff?'Stuffed foliage':geometry===twig?'Trunks and stems':'Petals and grass'
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  if(geometry===puff){
   mesh.material=padShadows(puff,items,felt.finish(new T.MeshStandardMaterial()))
   shell=edgeDown(puff,items,felt.tile);scene.add(shell)
  }
  if(mesh.name)presentation.breeze(mesh.material)
  if(shell)presentation.breeze(shell.material,true)
  scene.add(mesh)
  if(geometry===leaf||plantGeo.has(geometry))cull(mesh,items,shell)
 }
 const buttons=[[-1.68,4.65],[-4.35,15],[4.35,15],[0,22.4]].map(([x,z])=>{
  let b=group();b.position.set(x,1.18,-z);scene.add(b)
  let gold=new T.CylinderGeometry(.425,.425,.155,40)
  thing(b,gold,0xffb52d,0,0,0,[1,1,1],.29).rotation.x=PI/2
  for(let s of [-1,1]){
   thing(b,new T.TorusGeometry(.334,.042,8,36),0xffe276,0,0,.084*s,[1,1,1],.3)
   for(let u of [-1,1])for(let v of [-1,1])thing(b,ball,0x874423,u*.097,v*.097,s*.079,[.054,.054,.022])
  }
  let ring=thing(scene,new T.TorusGeometry(.56,.034,6,30),0xffe07a,x,ground(x,z)+.075,-z,[1,1,1])
  ring.rotation.x=PI/2
  return {x,z,b,ring}
 })
 const toys=plushWorkshop(felt),{fly,wings}=toys.butterfly(scene)
 let parts=[],spark=new T.OctahedronGeometry(1)
 function burst(x,y,z,win=false){
  for(let i=0;i<(win?44:13);i++){
   let a=rand()*PI*2,r=rand()*(win?3:1.83),m=thing(scene,spark,pick([0xffce27,0xffe16c,0xfffaf7,0xff6685]),x,y,-z,[.067,.119,.068])
   parts.push({m,x:sin(a)*r,y:1.5+rand()*3.39,z:cos(a)*r,life:1})
  }
 }
 let sh=document.createElement('canvas');sh.width=sh.height=128;let d=sh.getContext('2d'),g=d.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#733216aa');g.addColorStop(.56,'#70391e59');g.addColorStop(1,'#65391800');d.fillStyle=g;d.fillRect(0,0,128,128)
 let blob=thing(scene,new T.PlaneGeometry(2.44,1.45),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(sh),depthWrite:false}),0,.02,0,[1,1,1]);blob.rotation.x=-PI/2
 let ripple=[]
 function splash(x,z){
  soundscape.emit('water')
  let m=thing(scene,new T.RingGeometry(.91,1,32),new T.MeshBasicMaterial({color:0xf8ffff,transparent:true,depthWrite:false}),x,ground(x,z)+.053,-z,[1,1,1])
  m.rotation.x=-PI/2;ripple.push({m,t:0})
 }
 function update(p,t,dt,stage){
  drift(p.x,-p.z)
  sun.target.position.set(p.x,p.y+1,-p.z);sun.position.set(p.x-8,12+p.y,6-p.z)
  let floor=ground(p.x,p.z)+(atLog(p.x,p.z)?.438:0)
  blob.position.set(p.x,floor+.031,-p.z);blob.material.opacity=1-clamp((p.y-floor)*.55)
  buttons.forEach(({x,z,b,ring},i)=>{
   b.position.y=ground(x,z)+(i?1.07:1.41)+.123*sin(3*t+i)
   b.rotation.y=.6*sin(t*2+i);b.rotation.z=.18*sin(t*2.3)
   b.visible=ring.visible=(i===0?0:i===3?2:1)===stage
   ring.scale.setScalar(1+.098*sin(t*3))
  })
  // Give young players a large, gently moving target with a generous hit area.
  fly.position.set(-3.66+.44*sin(t*1.38),1.907+.208*sin(t*2.16),-12.58+.39*cos(t*1.38))
  fly.scale.setScalar(1.24)
  fly.rotation.z=.11*sin(t*2);fly.rotation.x=-.135
  if(p.flyAt!=null){
   const age=t-p.flyAt,u=ease(age/.65),leave=ease((age-2.62)/1.16)
   const side=camera.aspect<.98?-1.12:-1.32
   const perch=vec(p.x+side+.073*sin(t*3),p.y+2.13+.105*sin(4*t),-p.z+.1)
   const dest=p.flyFrom.clone().lerp(perch,u)
   dest.y+=.48*sin(PI*u)
   fly.position.lerp(dest,1-leave)
   fly.scale.setScalar(mix(1.24,camera.aspect<.98?.48:.765,u*(1-leave)))
  }
  wings.forEach((m,i)=>m.rotation.y=(i?1:-1)*(.24+.54*sin(13*t)))
  for(let o of parts){o.life-=dt*1.27;o.m.position.addScaledVector(o,dt);o.y-=dt*9;o.m.rotation.z+=dt*6;o.m.scale.set(.069,.125,.069).multiplyScalar(Math.max(o.life,0));if(o.life<0){scene.remove(o.m);o.m.material.dispose()}}
  parts=parts.filter(o=>o.life>=0)
  for(let o of ripple){o.t+=dt;o.m.scale.setScalar(.14+o.t*1.15);o.m.material.opacity=.82-o.t;if(o.t>.82){scene.remove(o.m);o.m.geometry.dispose();o.m.material.dispose()}}
  ripple=ripple.filter(o=>o.t<=.82)
 }
 return {felt,toys,burst,buttons,update,field,splash,fly,sky,sun,blob}
}
