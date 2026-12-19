// Small additive poses and scene effects. Never modify the source animation clips.
const presentation=(()=>{
 const time={value:0},strength={value:1},reduced=()=>!soundscape.prefs.motion
 let lastMode='',retryTime=-10,joyTime=-10,actionTime=-10,first=true
 const wind='uniform float gardenTime,windAmount;\nvec3 bend(vec3 p){float a=sin(gardenTime*1.65+.83*p.x+.54*p.z)+.32*sin(gardenTime*2.64+p.z-.37*p.x);return vec3(a,.085*a,.28*a)*windAmount*(.024*smoothstep(.01,.26,p.y)+.079*smoothstep(.48,3.9,p.y));}\n'
 function breeze(mat,edge=false){
  if(edge){
   mat.uniforms.gardenTime=time;mat.uniforms.windAmount=strength
   mat.vertexShader=wind+mat.vertexShader.replace('vec4 mvPosition=modelViewMatrix*pt;', 'vec4 mvPosition=modelViewMatrix*(pt+vec4(bend(pt.xyz),0.));')
   return
  }
  if(mat.userData.breeze)return
  mat.userData.breeze=true
  const prior=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'-breeze'
  mat.onBeforeCompile=s=>{
   prior(s);s.uniforms.gardenTime=time;s.uniforms.windAmount=strength
   s.vertexShader=wind+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    #ifdef USE_INSTANCING
     vec4 rooted=instanceMatrix*vec4(transformed,1.);
     mvPosition.xyz+=mat3(modelViewMatrix)*bend(rooted.xyz);
     gl_Position=projectionMatrix*mvPosition;
    #endif
   `)
  }
 }
 function groundLight(mat,forest=false){
  const prev=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+'-canopy'
  mat.onBeforeCompile=s=>{
   prev(s)
   s.uniforms.breezeTime=time
   s.vertexShader='varying vec3 gardenPos;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec4 rootedGround=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     rootedGround=instanceMatrix*rootedGround;
    #endif
    gardenPos=(modelMatrix*rootedGround).xyz;
   `)
   s.fragmentShader='varying vec3 gardenPos;uniform float breezeTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 p6=gardenPos.xz;
    float canopy=sin(1.61*p6.x+.38*p6.y+.25*sin(.78*breezeTime))+cos(p6.y*2.7-.82*p6.x)+.7*sin(3.3*p6.x-2.1*p6.y+.41*sin(breezeTime));
    float shade6=smoothstep(-.62,1.63,canopy);
    float patch6=smoothstep(.48,1.22,sin(p6.x*7.7-p6.y*5.1)+.47*cos(p6.y*13.1+p6.x+.65*breezeTime));
    outgoingLight*=mix(vec3(1.0,.993,.975),vec3(.60,.717,.805),shade6*(1.-.72*patch6));
    #include <opaque_fragment>
   `)
  }
 }
 function plush(material,name){
  if(!['Brushed plush','Velvet fibres','Linen'].includes(name))return
  material.customProgramCacheKey=()=>'brushedSheen'
  material.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    float rim6=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
    outgoingLight+=rim6*(.059+.215*sqrt(max(vec3(0.),diffuseColor.rgb)))*vec3(1.,.88,.77);
    #include <opaque_fragment>
   `)
  }
 }
 function ring(){
  const c=document.createElement('canvas');c.width=c.height=96
  const ctx=c.getContext('2d'),r=ctx.createRadialGradient(48,48,0,48,48,48)
  for(let [u,a] of [[0,1],[.15,.73],[.42,.24],[.74,.057],[1,0]])r.addColorStop(u,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=r;ctx.fillRect(0,0,96,96);return new T.CanvasTexture(c)
 }
 let soft
 function glow(parent,color,x,y,z,r){
  const mesh=new T.Sprite(new T.SpriteMaterial({map:soft??=ring(),color,blending:T.AdditiveBlending,transparent:true,opacity:.47,depthWrite:false,fog:false}))
  mesh.position.set(x,y,z);mesh.scale.setScalar(r);parent.add(mesh);return mesh
 }
 function garden(parent,forest=false){
  const group=new T.Group();parent.add(group)
  const petal=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({roughness:1}),32)
  const temp=new T.Object3D()
  for(let j=0;j<32;j++)petal.setColorAt(j,new T.Color([0xffb4bc,0xfff0b9,0xfff8dc,0xff90a5][j%4]))
  petal.frustumCulled=false;group.add(petal)
  const positions=new Float32Array(66*3),geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(positions,3))
  const dots=new T.Points(geo,new T.PointsMaterial({color:0xffdf90,map:soft??=ring(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,size:.34,opacity:.62}))
  dots.frustumCulled=false;group.add(dots)
  return (x,z,dark=false)=>{
   const a=time.value;group.position.set(x,0,z)
   group.visible=!reduced();if(!group.visible)return
   petal.visible=!dark
   for(let i=0;i<32;i++){
    let u=(a*.115+i*.618)%1
    let w=Math.sin(39*i)*6+(u-.5)*3+.32*sin(a*1.6+i),depth=-9+((i*7)%29)*.36
    if(abs(w)<2.2&&depth>-.7)depth-=3
    temp.position.set(w,5.5*(1-u),depth);temp.rotation.set(a*1.3+i,.7*a+i,a*2.09+4*i)
    temp.scale.set(.044,.012,.073).multiplyScalar(Math.min(1,u*9,(1-u)*12))
    temp.updateMatrix();petal.setMatrixAt(i,temp.matrix)
   }
   petal.instanceMatrix.needsUpdate=true
   for(let i=0;i<66;i++){
    positions[i*3]=Math.sin(i*29)*5.7+.41*Math.cos(.79*a+i)
    positions[i*3+1]=.41+((i*17)%31)*.132+.21*sin(a*1.5+3*i)
    positions[i*3+2]=-7.5+((i*11)%26)*.28
   }
   geo.attributes.position.needsUpdate=true
   dots.material.size=forest?(dark?.46:.19):.32
   dots.material.opacity=dark?.77:.42
  }
 }
 // Restore the previous pose before the mixer samples the next frame.
 function clear(r){
  if(r?.extras){for(let [bone,pose] of r.extras)bone.quaternion.copy(pose);r.extras.clear()}
 }
 function react(r,name,who){
  if(reduced())return
  r.extras??=new Map()
  const turn=(key,x,y,z)=>{
   const b=r.map[key];if(!b)return
   if(!r.extras.has(b))r.extras.set(b,b.quaternion.clone())
   b.rotation.x+=x;b.rotation.y+=y;b.rotation.z+=z
  }
  const speaking=story.talking>t&&story.speaker===who
  const listening=story.talking>t&&story.speaker!==who
  const retry=Math.max(0,1-(t-retryTime)/1.27)
  const joy=Math.max(0,1-(t-joyTime)/1.65)
  const u=t+who*1.7,side=who?-1:1
  const nod=speaking?.052*sin(u*6.4)+.036*speechLevel():listening?.053*sin(4*u):.009*sin(2*u)
  turn('Head',nod,listening?side*.126:.017*sin(1.52*u),side*(.026*sin(u*1.68)+retry*.145+joy*.081*sin(7*u)))
  turn('Chest',.014*sin(u*2.3),0,.017*sin(2*u))
  for(let s of [-1,1]){
   const flick=.115*Math.pow(Math.max(0,sin(u*2.19+s)),16)
   turn(s<0?'Ear.R':'Ear.L',-flick,0,s*(.12*retry+flick-.066*joy))
  }
  for(let i=0;i<6;i++)turn('Tail'+i,0,.055*sin(2.4*u-i*.43),.021*sin(u*2+i*.65))
 }
 function tick(){
  strength.value=reduced()?0:1;time.value=reduced()?0:t
  if(lastMode===story.mode)return
  const was=lastMode;lastMode=story.mode
  if(['break','stop','atlas'].includes(lastMode))$('storyFX').replaceChildren?.()
  if(['break','stop'].includes(lastMode))return
  if(!first&&!['break','stop'].includes(was)&&['cover','cold','trail','hunt','page','magic','ability','free','atlas'].includes(lastMode))transition()
  first=false
 }
 function transition(){
  actionTime=t
  if(reduced())return
  const box=$('storyFX')
  if(!box.animate)return
  box.querySelector('.curtain6')?.remove()
  const sheet=document.createElement('div');sheet.className='curtain6';box.append(sheet)
  let anim=sheet.animate([{opacity:.77,transform:'translateX(0)'},{opacity:0,transform:'translateX(60%)'}],{duration:540,easing:'ease-out'})
  anim.onfinish=()=>sheet.remove()
 }
 function spray(x=.5,y=.46,kind='gold'){
  if(reduced()||!$('storyFX').animate)return
  const count=kind==='win'?25:kind==='hearts'?9:11
  const box=$('storyFX'),w=Math.min(innerWidth,innerHeight)
  if(box.children.length>58)return
  for(let i=0;i<count;i++){
   const a=i*2.4,d=w*(kind==='win'?.31:.139)*(.57+(i*17%11)/19),dx=d*cos(a)
   const s=document.createElement('i')
   s.className='spark6 '+(kind==='hearts'?'heart6':i%3===0?'star6':'')
   s.style.cssText='left:'+x*100+'%;top:'+y*100+'%;background:'+(['#fff9db','#ffc638','#ff7991','#75e9cf','#ffbf42'][i%5])
   if(kind==='hearts')s.style.background='#ff6882'
   box.append(s)
   const dy=kind==='hearts'?-d*1.5:d*sin(a)*.72
   const spin=kind==='hearts'?15:240
   let anim=s.animate([{opacity:0,transform:'scale(.25)'},{opacity:1,offset:.19},{transform:'translate('+dx+'px,'+(dy-w*.08)+'px) rotate('+spin+'deg) scale(1)',offset:.61},{opacity:0,transform:'translate('+dx*1.19+'px,'+(dy+(kind==='hearts'?-.16:.13)*w)+'px) rotate('+spin*2+'deg) scale(.25)'}],{duration:kind==='win'?1390:935,delay:(i%7)*29,fill:'both',easing:'ease-out'})
   anim.onfinish=()=>s.remove()
  }
 }
 function win(heart=false){
  joyTime=t
  if(heart){spray(.5,.34,'hearts');soundscape.emit('heart')}
  else {
   const side=innerWidth<innerHeight?.09:.21
   spray(side,.58,'win');spray(1-side,.58,'win');soundscape.emit('win')
  }
 }
 function retry(){retryTime=t;soundscape.emit('try')}
 function focus(el){
  const rect=el?.getBoundingClientRect?.()
  if(rect)spray((rect.left+rect.width*.5)/innerWidth,(rect.top+rect.height*.5)/innerHeight)
 }
 return {breeze,plush,groundLight,garden,glow,reduced,react,clear,tick,retry,win,spray,focus,transition,
  pull:()=>reduced()?1:1+.045*(1-ease((t-actionTime)/1.35))}
})()
