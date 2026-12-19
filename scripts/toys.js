// Plush trail friends. Build closed, padded shapes in each joint's local space.
// Bake the decorative thread into the same geometry to keep draw calls low.
function plushWorkshop(felt){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),pi=Math.PI,tau=pi*2,{sin,cos}=Math
 const fabric=felt.finish(new T.MeshStandardMaterial({vertexColors:true,roughness:1}))
 const old=fabric.onBeforeCompile
 fabric.customProgramCacheKey=()=>'plushToys'
 fabric.onBeforeCompile=s=>{
  old(s)
  s.vertexShader='varying vec3 yarnN;\n'+s.vertexShader.replace('pilePos-=modelMatrix[3].xyz;','pilePos=position;yarnN=normal;')
  s.fragmentShader='varying vec3 yarnN;\n'+s.fragmentShader
  s.fragmentShader=s.fragmentShader.replace('pilePos*.373','pilePos*.66').replace('float coat=.60','float coat=.91').replace('vec3 w=N*N;', 'vec3 w=normalize(yarnN);w*=w;')
 }
 const bead=new T.MeshStandardMaterial({vertexColors:true,roughness:.21,metalness:.08})
 const clothCache=new Map()
 const group=(p,name,x=0,y=0,z=0)=>{
  const m=new T.Group();m.name=name;m.position.set(x,y,z);p.add(m);return m
 }
 const ovoid=(n=24,k=16)=>{
  const tag=n+':'+k
  if(!clothCache.has(tag))clothCache.set(tag,new T.SphereGeometry(1,n,k))
  return clothCache.get(tag)
 }
 function sew(parent,name){
  const sets=[[],[]]
  function add(g,c,x=0,y=0,z=0,w=1,h=1,d=1,r=0,gloss=0){
   const q=r?.isQuaternion?r:new T.Quaternion().setFromAxisAngle(V(0,0,1),r)
   sets[gloss].push([g,new T.Color(c),new T.Matrix4().compose(V(x,y,z),q,V(w,h,d))])
  }
  const oval=(c,x,y,z,w,h,d,r=0,gloss=0)=>add(ovoid(...(Math.max(w,h,d)<.09?[12,9]:[28,20])),c,x,y,z,w,h,d,r,gloss)
  const cord=(c,r,pts,n=22,round=true,closed=false)=>{
   let path=new T.CatmullRomCurve3(pts.map(v=>v.isVector3?v:V(...v)),closed)
   add(new T.TubeGeometry(path,n,r,10,closed),c)
   if(round&&!closed)for(let a of [0,1])oval(c,...path.getPoint(a).toArray(),r,r,r)
  }
  function stitch(c,fn,count,r=.009,fill=.58){
   for(let i=0;i<count;i++){
    const u=(i+.5)/count,step=.5*fill/count,a=fn(u-step),b=fn(u+step),mid=fn(u)
    const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
    add(ovoid(7,5),c,mid.x,mid.y,mid.z,r,a.distanceTo(b)*.5+r*.36,r,q)
   }
  }
  function eye(x,y,z,r){
   oval(0x34212a,x,y,z-.012,r*1.1,r*1.19,r*.73,0,1)
   oval(0x1c1220,x,y+.002,z,r,r*1.07,r*.76,0,1)
   oval(0xfffbee,x-r*.28,y+r*.34,z+r*.675,r*.253,r*.255,r*.135,0,1)
   oval(0xfadeb4,x+.34*r,y-.28*r,z+.69*r,r*.095,r*.097,r*.07,0,1)
  }
  function finish(){
   for(const [type,parts] of sets.entries()){
    if(!parts.length)continue
    const verts=[],normals=[],cols=[],inds=[],v=V(),n=V(),normalMat=new T.Matrix3()
    for(const [g,c,m] of parts){
     let p=g.attributes.position,norm=g.attributes.normal,offset=verts.length/3
     normalMat.getNormalMatrix(m)
     for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(m);n.fromBufferAttribute(norm,i).applyNormalMatrix(normalMat)
      verts.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z)
      const ao=g.attributes.tint?.getX(i)??1
      cols.push(c.r*ao,c.g*ao,c.b*ao)
     }
     if(g.index)for(const i of g.index.array)inds.push(offset+i)
     else for(let j=0;j<p.count;j++)inds.push(offset+j)
    }
    let geo=new T.BufferGeometry()
    for(let [k,a] of Object.entries({position:verts,normal:normals,color:cols}))geo.setAttribute(k,new T.Float32BufferAttribute(a,3))
    geo.setIndex(inds);geo.computeBoundingSphere()
    const m=new T.Mesh(geo,type?bead:fabric)
    m.name=name+(type?' · eyes':' · felt');parent.add(m);m.receiveShadow=true
   }
  }
  return {add,oval,cord,eye,stitch,finish}
 }
 function surface(U,W,fn,reverse=false){
  let p=[],index=[],tints=[]
  for(let j=0;j<=W;j++)for(let i=0;i<=U;i++){
   let {x,y,z,tint=1}=fn(i/U,j/W);p.push(x,y,z);tints.push(tint)
   if(i<U&&j<W){
    let a=j*(U+1)+i,b=a+1,c=a+U+1,d=c+1
    if(reverse)index.push(a,c,b,b,c,d);else index.push(a,b,c,b,d,c)
   }
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('tint',new T.Float32BufferAttribute(tints,1))
  g.setIndex(index);g.computeVertexNormals()
  return g
 }
 // Two curved sides joined at the welt. Points run counterclockwise in XY.
 function cushion(kit,c,points,x,y,z,depth,thread,count,r=.008){
  const spline=new T.CatmullRomCurve3(points.map(([a,b])=>V(a,b,0)),true)
  function at(u,d,side=1){
   const v=spline.getPointAt(u)
   return V(x+(v.x-x)*d,y+(v.y-y)*d,z+side*depth*Math.sqrt(Math.max(0,1-d**3.2)))
  }
  for(let side of [-1,1]){
   const g=surface(56,10,(u,v)=>{
    const d=sin(v*pi*.5),p=at(u,d,side)
    p.tint=1-.32*d**9;return p
   },side===1)
   let a=g.attributes.normal
   for(let i=0;i<=56;i++)a.setXYZ(i,0,0,side)
   kit.add(g,c)
  }
  if(thread)kit.stitch(thread,u=>at(u,.857),count,r)
 }
 function butterfly(parent){
  const fly=group(parent,'Butterfly'),wings=[],k=sew(fly,'Butterfly')
  const cocoa=0x99502b
  k.oval(0x763b25,0,-.081,.04,.086,.292,.091)
  k.oval(cocoa,0,-.081,.065,.078,.27,.094)
  k.oval(0xb26638,0,.155,.092,.142,.143,.131)
  for(let s of [-1,1]){
   k.cord(0x733d2c,.015,[[s*.043,.233,.066],[s*.079,.346,.067],[s*.151,.414,.053],[s*.185,.409,.067]])
   k.oval(0x874827,s*.185,.403,.07,.037,.038,.034)
   k.eye(s*.059,.178,.207,.022)
   const wing=group(fly,s===1?'Right wing':'Left wing',s*.023,0,0)
   wings.push(wing);wing.scale.x=s
   const w=sew(wing,'Wing')
   cushion(w,0x1462c3,[[.025,.015],[.19,-.05],[.39,-.036],[.546,.067],[.61,.226],[.58,.39],[.455,.466],[.308,.443],[.173,.355],[.073,.204]],.304,.21,-.014,.082,0x94dfff,19,.0082)
   cushion(w,0x1170ce,[[.043,.01],[.082,-.238],[.18,-.397],[.324,-.428],[.46,-.36],[.505,-.202],[.421,-.05],[.232,.018]],.277,-.191,-.02,.077,0x9ceafd,16,.008)
   cushion(w,0x46c8f1,[[.064,.041],[.186,.013],[.375,.025],[.454,.086],[.436,.17],[.501,.242],[.46,.336],[.351,.34],[.213,.264]],.293,.157,.056,.059,0xffed96,14,.0065)
   cushion(w,0x46cff2,[[.072,-.029],[.128,-.218],[.217,-.332],[.336,-.33],[.39,-.239],[.331,-.119],[.216,-.047]],.231,-.171,.052,.048,0xf6f2b0,12,.006)
   w.oval(0xffc52c,.311,-.271,.101,.049,.048,.022)
   w.oval(0xffdd61,.427,.266,.113,.026,.026,.014)
   w.stitch(0xfff195,u=>V(.114+.31*u,.067+.109*u,.112-.031*(2*u-1)**2),5,.0068)
   w.finish()
  }
  k.cord(0x321926,.009,[[-.036,.134,.216],[0,.114,.219],[.036,.134,.216]],10)
  k.finish();return {fly,wings}
 }
 function snakeToy(parent){
  const snake=group(parent,'Snake'),b=sew(snake,'Coiled body')
  const body=u=>{
   let a=4.55*pi*u+.62,r=.525-.248*u
   return V(r*cos(a),.318+.407*u-.066*sin(a),-r*sin(a))
  }
  b.oval(0x5aab3c,0,.298,.009,.588,.176,.527)
  let line=Array.from({length:59},(_,j)=>body(j/58))
  line.push(V(.188,.875,0),V(.11,1.042,.01),V(-.085,1.28,0),V(0,1.53,0))
  b.cord(0x69bf49,.186,line,128)
  b.cord(0xffe199,.076,[[.175,.826,.134],[.117,1.006,.137],[-.075,1.28,.112],[-.013,1.44,.111]],20)
  for(let j=0;j<17;j++){
   let u=j/18,a=4.55*pi*u+.62,p=body(u)
   b.oval(j%2?0xa3dc4c:0x429a59,p.x+.142*cos(a),p.y+.052,p.z-.142*sin(a),.078,.062,.059)
  }
  b.finish()
  const head=group(snake,'Snake head',0,1.58,0),k=sew(head,'Snake')
  k.oval(0x89d94f,0,0,0,.641,.532,.518)
  k.oval(0xffefb4,0,-.186,.213,.578,.337,.361)
  const muzzle=(x,y)=>.213+.361*Math.sqrt(Math.max(0,1-(x/.578)**2-((y+.186)/.337)**2))
  for(let s of [-1,1]){
   k.eye(s*.264,.036,.471,.071)
   k.oval(0xff927f,s*.379,-.076,.462,.082,.04,.037,-s*.11)
   k.oval(0x7e913c,s*.044,-.06,.549,.013,.019,.014,-s*.24)
   k.stitch(0xc69554,u=>{let x=s*(.246+.248*u),y=-.367+.162*u;return V(x,y,muzzle(x,y))},5,.009)
  }
  k.cord(0x582836,.016,Array.from({length:11},(_,i)=>{
   let x=.027*(i-5),y=-.212+.058*((i-5)/5)**2
   return V(x,y,muzzle(x,y)+.005)
  }),20)
  k.stitch(0xd8f595,u=>{let a=pi*(.093+.814*u);return V(.586*cos(a),.485*sin(a),.21)},20,.011)
  for(let j=-1;j<=1;j++)k.oval(0xfde17c,.121*j,.355-.032*j*j,.378+.012*j*j,.04,.061,.037,-j*.47)
  k.finish();return {snake,head}
 }
 function chick(parent){
  const bird=group(parent,'Bluebird',0,1.23,.015),k=sew(bird,'Bluebird')
  // One continuous pear-shaped stuffed body, with an ivory front bib.
  let body=ovoid(40,30).clone(),p=body.attributes.position
  for(let i=0;i<p.count;i++){
   let y=p.getY(i),r=1-.038*y+.095*y*y
   p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r)
  }
  body.computeVertexNormals()
  k.add(body,0x399ce8,0,-.022,0,.579,.685,.506)
  k.oval(0xfff2d5,0,-.258,.249,.423,.424,.314)
  k.stitch(0xe3bc79,u=>{let a=pi*(.056+.888*u);return V(.318*cos(a),-.258+.315*sin(a),.46)},18,.009)
  for(let s of [-1,1]){
   k.eye(s*.217,.195,.455,.075)
   k.oval(0xff9b83,s*.345,.085,.403,.072,.035,.02,s*.09)
   k.oval(0xffae20,s*.187,-.615,.251,.114,.079,.117)
   for(let j=-1;j<=1;j++)k.oval(0xffc13e,s*.193+.051*j,-.626,.341,.041,.055,.089)
   k.oval(0x2681cf,s*.098,.64,-.012,.083,.158,.081,-s*.644)
  }
  k.oval(0xe9881d,0,.034,.536,.126,.065,.106)
  k.oval(0xffc62d,0,.091,.546,.145,.083,.126)
  k.stitch(0xb8e8ff,u=>{let a=pi*(.14+.72*u);return V(.518*cos(a),.592*sin(a)-.022,.258)},17,.01)
  for(let s of [-1,0,1])k.oval(0x2c82d6,s*.132,-.26,-.475,.132,.111,.379,s*.3)
  k.finish()
  const flippers=[]
  for(let s of [-1,1]){
   let arm=group(bird,s>0?'Right flipper':'Left flipper',s*.462,.015,.195)
   arm.scale.x=s;flippers.push(arm)
   const w=sew(arm,'Blue wing')
   cushion(w,0x166dc4,[[-.077,.062],[-.075,-.154],[.091,-.359],[.273,-.411],[.3,-.277],[.217,-.047],[.075,.094]],.097,-.156,0,.156)
   cushion(w,0x54acf4,[[-.057,.019],[-.024,-.142],[.124,-.306],[.239,-.351],[.246,-.263],[.182,-.09],[.054,.061]],.102,-.15,.085,.104,0xb4e1ff,15,.009)
   w.finish()
  }
  return {bird,flippers}
 }
 function basketNest(parent){
  const nest=group(parent,'Nest'),k=sew(nest,'Braided nest')
  k.oval(0x91502e,0,.423,0,.654,.251,.577)
  k.oval(0x633421,0,.573,0,.636,.157,.546)
  // Alternating cord layers wrap around the bowl. Interwoven twin strands
  // make a thick plait at the rim without hard twig ends.
  for(const [j,tint] of [0xc5783e,0xd99453,0xb66b39].entries()){
   let loop=[]
   for(let i=0;i<60;i++){
    let a=tau*i/60,r=.534+j*.077+.022*sin(5*a+j*1.87)
    loop.push(V(r*cos(a),.305+.131*j+.032*sin(6*a+j*2.3),r*.87*sin(a)))
   }
   k.cord(tint,.099,loop,96,false,true)
  }
  for(let j=0;j<2;j++){
   const loc=u=>{
    let a=tau*u,b=a*11+j*pi,r=.733+.049*cos(b)
    return V(r*cos(a),.678+.052*sin(b)-.069*sin(a),r*.86*sin(a))
   }
   k.cord(j===0?0xefaa5e:0xc87c45,.074,Array.from({length:110},(_,i)=>loc(i/110)),164,false,true)
   k.stitch(0xffda90,u=>{let p=loc(u);return p.add(V(.064*cos(tau*u),.033,.064*sin(tau*u)))},54,.008)
  }
  for(let s of [-1,1]){
   for(let j=0;j<2;j++)k.oval(j?0x85c552:0x559d48,s*(.446+.117*j),.456+.035*j,.521-.084*j,.071,.146,.042,-s*(j?1.12:.175))
  }
  for(let j=0;j<5;j++)k.oval(0xfff4d0,-.437+.078*sin(tau*j/5),.42+.078*cos(tau*j/5),.571,.041,.049,.038,-tau*j/5)
  k.oval(0xffb52a,-.437,.42,.612,.056,.056,.035)
  k.finish();return nest
 }
 function umbrellaToy(parent){
  const umbrella=group(parent,'Umbrella'),shaft=sew(umbrella,'Curled handle')
  shaft.cord(0xb66134,.071,[[.276,.653,0],[.27,.488,0],[.143,.383,0],[-.018,.43,0],[-.071,.613,0],[-.071,1.64,0]],40)
  shaft.cord(0xe8994c,.076,[[.276,.653,0],[.27,.488,0],[.143,.383,0],[-.018,.43,0],[-.071,.606,0]],24)
  shaft.oval(0xffcb50,-.071,.74,0,.085,.045,.085)
  shaft.finish()
  const canopy=group(umbrella,'Canopy',-.052,1.473,0),k=sew(canopy,'Padded umbrella')
  for(let j=0;j<10;j++){
   const c=[0xf4496e,0xffbb29,0xff6d5b,0xffc145,0xf4496e,0xffad30,0xf4496e,0xffc145,0xff6d5b,0xffbb29][j]
   const panel=(u,v,side=1)=>{
    const a=(j+u-.5)*tau/10,b=v*pi*.5,lobe=sin(pi*u)**2,pad=sin(b)*lobe
    const r=(.925+.075*pad)*sin(b)-.062*(1-side)*sin(b)*sin(pi*v)
    const p=V(sin(a)*r,.067+.605*cos(b)+.068*pad-.216*lobe*v**5-.045*(1-side)*(1-v),cos(a)*r)
    p.tint=.75+.25*Math.sqrt(lobe)
    return p
   }
   k.add(surface(12,16,panel,true),c)
   k.add(surface(12,12,(u,v)=>panel(u,v,-1)),0xf89c4b)
   const edge=fn=>u=>{const p=fn(u);p.y+=.005;return p.multiplyScalar(1.004)}
   k.stitch(0xffefaf,edge(u=>panel(.081,.184+.737*u)),11,.009)
   k.stitch(0xfff4cf,edge(u=>panel(.08+.84*u,.966)),7,.009)
  }
  k.oval(0xc45135,0,.676,0,.129,.062,.129)
  k.oval(0xffc73d,0,.741,0,.111,.117,.111)
  k.finish();return {umbrella,canopy}
 }
 function garden(items){
  const a=snakeToy(items[0]),u=umbrellaToy(items[1]),nest=basketNest(items[2]),b=chick(items[2])
  return {...a,...u,...b,nest}
 }
 return {butterfly,garden,umbrellaToy}
}
function poseToyGarden(s,t,found,pop){
 const opened=found>=2?1:found===1?.42:0
 const bounce=found===2&&pop<.62?1+.12*sin(Math.PI*pop/.62)**2:1
 const width=(.292+.708*opened)*bounce
 s.canopy.scale.set(width,(.84+.16*opened)*bounce,width)
 s.umbrella.position.y=-.072
 s.umbrella.rotation.z=.039*sin(2.8*t)
 const hop=found===3?.51*abs(sin(pop*4)):0
 s.bird.position.y=1.32+.036*sin(t*4)+hop
 s.bird.rotation.z=.056*sin(2.34*t+.8)
 for(let j=0;j<2;j++)s.flippers[j].rotation.z=(j?1:-1)*(.065+.064*sin(4*t)+hop*(1.25+.46*sin(pop*15)))
 s.snake.rotation.y=.19*sin(t*2)
 s.head.rotation.z=.112*sin(2.7*t+.7)
}
