const T=THREE,{sin,cos}=Math


const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,2,-2,.1,100)
const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
scene.add(new T.HemisphereLight(0xfff9ee,0xffdfcc,1.88))
for(const [c,p,x,y,z] of [[0xfff1db,2.08,-4,6,4],[0xffefbd,2.13,3,4,-5],[0xdcecff,.68,4,1,4]]){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
}
camera.position.set(0,1.48,12);camera.lookAt(0,0,0)
const kit=plushWorkshop(meadowFelt()),mounts=Array.from({length:4},()=>new T.Group()),{fly,wings}=kit.butterfly(mounts[0]),s=kit.garden(mounts.slice(1))
const base=document.createElement('canvas');base.width=base.height=128
const brush=base.getContext('2d'),shade=brush.createRadialGradient(64,64,0,64,64,64)
shade.addColorStop(0,'#682b1675');shade.addColorStop(.65,'#ae532720');shade.addColorStop(1,'#b0683100');brush.fillStyle=shade;brush.fillRect(0,0,128,128)
const shadows=mounts.map(()=>new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(base),transparent:true,depthWrite:false})))
scene.add(...mounts,...shadows)
const nav=document.querySelector('nav'),action=document.getElementById('action')
let current=0,angle=0,start=0,grab=null,rot=0,t=0,open=true,motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,then=0
const choose=i=>{current=i;angle=rot=0;[...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));layout()}
for(const [i,name] of ['All toys','Butterfly','Snake','Umbrella','Bird & nest'].entries()){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(i);nav.appendChild(b)
}
function layout(){
 const width=canvas.parentNode.clientWidth,height=canvas.parentNode.clientHeight,ar=width/height,grid=!current&&ar<1.64
 renderer.setSize(width,height)
 let h=Math.max(!current?(grid?5.55:2.94):2.92,(!current?(grid?4.88:9.18):2.81)/ar)
 camera.left=-ar*h/2;camera.right=ar*h/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix()
 mounts.forEach((o,i)=>{
  o.visible=shadows[i].visible=!current||current===i+1
  let x=current?0:grid?((i%2)-.5)*2.26:[-3.26,-1.02,1.1,3.33][i]
  let y=current?0:grid?(i<2?1.33:-1.33):0
  o.position.set(x,y-(i?[0,1.054,1.156,1.133][i]:0),0)
  o.scale.setScalar(i?1:current?1.87:1.54)
  let a=shadows[i];a.rotation.x=-Math.PI/2;a.scale.set(i===2?1.22:1.97,1.29,1);a.position.set(x,y-[.91,.93,.932,.951][i],0)
 })
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);grab=e.clientX;start=angle}
canvas.onpointermove=e=>{if(grab!==null)angle=start+(e.clientX-grab)*.012}
canvas.onlostpointercapture=()=>grab=null
document.getElementById('turn').onclick=()=>angle+=Math.PI/3
document.getElementById('reset').onclick=()=>angle=0
const label=()=>{action.textContent=motion?'Pause motion':'Play motion'}
action.onclick=()=>{motion=!motion;label()}
label();choose(0);new ResizeObserver(layout).observe(canvas.parentNode)
function draw(ms){
 if(motion)t+=Math.min(.05,(ms-then)/1000);then=ms
 rot+=(angle-rot)*.29;mounts.forEach(o=>o.rotation.y=rot)
 poseToyGarden(s,t,2,5)
 s.bird.position.y+=.113*Math.max(0,sin(t*2.3))**5
 s.snake.rotation.y*=.42
 fly.position.y=.052*sin(t*3)
 wings.forEach((w,i)=>w.rotation.y=(i?1:-1)*(.19+.37*sin(t*5)))
 renderer.render(scene,camera);requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
