// Needle-felt surface shared by the two paths and the story set.
// Tile a small height field of crimped, overlapping strands, then store
// its slope and dye variation in one mipmapped texture. No UV seams.
function makeFeltTile(){
 const n=512,wrap=n-1,H=new Float32Array(n*n),texels=new Uint8Array(n*n*4)
 let seed=31743
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const idx=(x,y)=>(x&wrap)+((y&wrap)<<9)
 const smooth=x=>x*x*(3-2*x)
 for(const [res,gain] of [[8,.18],[16,.22],[32,.38],[64,.47],[128,.55],[256,.42]]){
  const m=res-1,V=Float32Array.from({length:res*res},()=>random()-.5)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=x*res/n,j=y*res/n,u=i|0,v=j|0,a=smooth(i-u),b=smooth(j-v),p=v*res,q=((v+1)&m)*res,w=(u+1)&m
   H[y*n+x]+=gain*((V[p+u]*(1-a)+V[p+w]*a)*(1-b)+(V[q+u]*(1-a)+V[q+w]*a)*b)
  }
 }
 for(let i=0;i<66500;i++){
  let x=random()*n,y=random()*n,a=6.283*random(),curl=.25*(random()-.5),len=4+(random()*14|0),power=(random()-.49)*1.08
  for(let j=0;j<len;j++){
   let u=x|0,v=y|0,s=x-u,t=y-v,d=power*(1-Math.abs((j+.5)*2/len-1)**2)
   H[idx(u,v)]+=d*(1-s)*(1-t);H[idx(u+1,v)]+=d*s*(1-t);H[idx(u,v+1)]+=d*(1-s)*t;H[idx(u+1,v+1)]+=d*s*t
   a+=curl+.17*(random()-.5);x+=Math.cos(a);y+=Math.sin(a)
   if(x<0)x+=n;if(y<0)y+=n
  }
 }
 let byte=v=>Math.min(255,Math.max(0,127.5+v))
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let i=idx(x,y),p=4*i
  texels[p]=byte(102*(H[idx(x-1,y)]-H[idx(x+1,y)]))
  texels[p+1]=byte(102*(H[idx(x,y-1)]-H[idx(x,y+1)]))
  texels[p+2]=byte(110*(H[i]-.018))
  texels[p+3]=byte(290*(random()-.5))
 }
 const tex=new T.DataTexture(texels,n,n,T.RGBAFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
function meadowFelt(){
 const tile=makeFeltTile(),cache=new Map()
 function finish(m,field=false){
  m.roughness=1
  m.customProgramCacheKey=()=>field?'meadowTuft':'meadowFelt'
  m.onBeforeCompile=s=>{
   s.uniforms.fibreTile={value:tile}
   s.vertexShader='varying vec3 pilePos;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 feltLocal=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    feltLocal=instanceMatrix*feltLocal;
   #endif
   pilePos=(modelMatrix*feltLocal).xyz;
   #ifndef USE_INSTANCING
    pilePos-=modelMatrix[3].xyz;
   #endif
   `)
   s.fragmentShader='uniform sampler2D fibreTile; varying vec3 pilePos;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);
    ${field?`
     float plant=smoothstep(.005,.165,diffuseColor.g-diffuseColor.r)*smoothstep(.0,.16,diffuseColor.g-diffuseColor.b);
     vec4 tuft=texture2D(fibreTile,pilePos.xz*.391)-.5;
     vec3 nap=vec3(tuft.x,0.,tuft.y);
     float fluff=tuft.b+.32*tuft.a;
     float coat=.54*plant;
    `:`
     vec3 q=pilePos*.373;
     vec3 w=N*N;w*=w;w/=max(.001,dot(w,vec3(1.)));
     vec4 X=texture2D(fibreTile,q.zy)-.5;
     vec4 Y=texture2D(fibreTile,q.xz+vec2(.3,.74))-.5;
     vec4 Z=texture2D(fibreTile,q.xy+vec2(.5,.14))-.5;
     vec3 nap=vec3(0.,X.y,X.x)*w.x+vec3(Y.x,0.,Y.y)*w.y+vec3(Z.x,Z.y,0.)*w.z;
     vec4 tuft=X*w.x+Y*w.y+Z*w.z;
     float fluff=tuft.b+.26*tuft.a;
     #ifdef USE_INSTANCING
      float coat=1.;
     #else
      float coat=.60;
     #endif
     diffuseColor.rgb*=mix(vec3(.48,.59,.56),vec3(1.03,1.02,.98),smoothstep(-.93,.52,N.y));
    `}
    vec3 strands=nap-N*dot(nap,N);
    float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
    normal=normalize(normal+mat3(viewMatrix)*strands*(coat*1.07));
    diffuseColor.rgb*=max(.46,1.+coat*fluff*1.04);
   `).replace('#include <opaque_fragment>',`
    outgoingLight+=coat*grazing*(.55+.85*tuft.a+.42*fluff)*(.12+.37*sqrt(max(diffuseColor.rgb,vec3(0.))));
    #include <opaque_fragment>
   `)
  }
  return m
 }
 function material(c){
  if(!cache.has(c))cache.set(c,finish(new T.MeshStandardMaterial({color:c})))
  return cache.get(c)
 }
 function cover(obj){obj.traverse(m=>{if(m.isMesh)m.material=material(m.material.color.getHex())});return obj}
 return {material,cover,finish,tile}
}
// Slightly uneven stuffing and a pressed centre on each little leaf.
function feltForm(kind){
 const leaf=kind==='leaf',geo=new T.SphereGeometry(1,leaf?16:kind==='distant'?11:20,leaf?10:kind==='distant'?8:14)
 const p=geo.attributes.position,C=[]
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(leaf){
   let u=Math.abs(x),crease=Math.exp(-92*x*x)*Math.max(0,z)
   p.setXYZ(i,x*(1-.47*y*y),y,z*(1-.39*crease)-.76*y*y-.32*x*x)
   let a=1-.63*crease-.13*u;C.push(a,a,a)
  }else{
   const f=1+.024*sin(4*x+2*z)*cos(4*y-x)+.011*sin(8*z+3*y)*cos(7*x-4*y)+.006*sin(13*x+10*y-4*z)
   p.setXYZ(i,x*f,y*f,z*f)
  }
 }
 if(leaf){geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.computeVertexNormals()}
 return geo
}

// Project the small leaf pads onto their own tuft so a soft contact
// shadow follows the curved surface, including on the back of a tree.
function padShadows(geo,items,material){
 for(let j=0;j<2;j++){
  const a=new Float32Array(4*items.length)
  for(let i=0;i<items.length;i++){
   let q=items[i][2]?.[j]
   if(q)q.clone().invert().toArray(a,4*i)
  }
  geo.setAttribute('padQ'+j,new T.InstancedBufferAttribute(a,4))
 }
 const prior=material.onBeforeCompile
 material.customProgramCacheKey=()=>'feltPad'
 material.onBeforeCompile=s=>{
  prior(s)
  s.vertexShader=`attribute vec4 padQ0,padQ1;
  varying vec3 pad0,pad1;
  vec3 intoPad(vec4 q,vec3 p){
   return dot(q,q)<.1 ? vec3(0.) : p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);
  }
  `+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  pad0=intoPad(padQ0,position);pad1=intoPad(padQ1,position);
  `)
  s.fragmentShader=`varying vec3 pad0,pad1;
  float softPrint(vec3 p){
   vec2 u=p.xy/vec2(.184,.344);
   return smoothstep(.74,.88,p.z)*(1.-smoothstep(.67,1.36,length(u)));
  }
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
  outgoingLight*=1.-.45*max(softPrint(pad0),softPrint(pad1));
  #include <opaque_fragment>
  `)
 }
 return material
}

// A thin back-facing layer breaks up the hard geometric contour.
// The depth buffer hides the interior. Mip filtering quiets distant edges.
function edgeDown(geo,items,tile){
 const mat=new T.ShaderMaterial({
  side:T.BackSide,uniforms:{fibreTile:{value:tile},...T.UniformsUtils.clone(T.UniformsLib.fog)},fog:true,
  vertexShader:`
  varying vec3 P,C;
  #include <fog_pars_vertex>
  void main(){
   vec4 pt=instanceMatrix*vec4(position,1.);
   vec3 n=normalize(mat3(instanceMatrix)*normal);
   vec4 mvPosition=modelViewMatrix*pt;
   float depth=-(modelViewMatrix*instanceMatrix[3]).z;
   if(depth>22.||depth<.25){gl_Position=vec4(2.,2.,2.,1.);return;}
   P=pt.xyz;
   C=instanceColor*(.57+.47*smoothstep(-.95,.76,n.y))+.055;
   float lift=.017*min(1.,length(instanceMatrix[0].xyz)*1.8)*(1.-smoothstep(8.,21.,depth));
   mvPosition.xyz+=mat3(modelViewMatrix)*n*lift;
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`,
  fragmentShader:`
  varying vec3 P,C;
  uniform sampler2D fibreTile;
  #include <fog_pars_fragment>
  void main(){
   vec4 f=texture2D(fibreTile,P.xy*.59+P.z*vec2(.32,-.45));
   if(f.b+.6*f.a<.83)discard;
   gl_FragColor=vec4(C*(.82+.4*f.b),1.);
   #include <colorspace_fragment>
   #include <fog_fragment>
  }`})
 const shell=new T.InstancedMesh(geo,mat,items.length)
 shell.name='Soft tuft edges'
 items.forEach(([m,c],i)=>{shell.setMatrixAt(i,m);shell.setColorAt(i,c)})
 shell.renderOrder=2
 return shell
}

// Compact only plants in the camera frustum into each draw. Keep the original
// matrices and leaf shadows together when switching to the distant geometry.
function plantVisibility(scene){
 const frustum=new T.Frustum(),pv=new T.Matrix4(),prev=new T.Matrix4(),jobs=[]
 let first=true,clear=false
 scene.onBeforeRender=(renderer,view,cam)=>{
  pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const quiz=!!scene.userData.quiz
  if(!first && quiz===clear && pv.equals(prev))return
  clear=quiz
  first=false;prev.copy(pv);frustum.setFromProjectionMatrix(pv)
  for(const job of jobs)job(cam)
 }
 function batch(m){
  const source=[m.instanceMatrix,m.instanceColor]
  const g=m.geometry.attributes
  if(g.padQ0)source.push(g.padQ0,g.padQ1)
  const attrs=source.map(attr=>({attr,orig:attr.array.slice(),n:attr.itemSize}))
  const slots=Int32Array.from({length:m.count},(_,i)=>i)
  m.frustumCulled=false
  let count=0,dirty=false
  return {
   push(id){
    const k=count++
    if(slots[k]===id)return
    dirty=true;slots[k]=id
    for(const {attr,orig,n} of attrs){
     let from=id*n,to=k*n
     for(let j=0;j<n;j++)attr.array[to+j]=orig[from+j]
    }
   },
   commit(){
    m.count=count;m.visible=count>0
    if(dirty)for(const {attr} of attrs)attr.needsUpdate=true
    count=0;dirty=false
   }
  }
 }
 return (m,items,shell)=>{
  let far
  if(shell){
   const low=feltForm('distant')
   for(const key of ['padQ0','padQ1'])low.setAttribute(key,m.geometry.getAttribute(key).clone())
   const l=new T.InstancedMesh(low,m.material,m.count)
   l.instanceMatrix=m.instanceMatrix.clone();l.instanceColor=m.instanceColor.clone();l.name='Distant tufts';scene.add(l)
   far=batch(l)
   shell.instanceMatrix=m.instanceMatrix;shell.instanceColor=m.instanceColor;shell.frustumCulled=false
  }
  const near=batch(m)
  const bounds=items.map(([matrix])=>new T.Sphere(new T.Vector3().setFromMatrixPosition(matrix),matrix.getMaxScaleOnAxis()*1.32))
  jobs.push(cam=>{
   const lens=cam.projectionMatrix.elements[5],e=cam.matrixWorldInverse.elements
   for(let i=0;i<bounds.length;i++){
    const sphere=bounds[i]
    // Keep the area between the quiz camera and the friends clear. Apply
    // the same cut to the trees, their leaves and the fence behind the cards.
    if(clear&&sphere.center.z>-23.5&&Math.abs(sphere.center.x)<11)continue
    if(!frustum.intersectsSphere(sphere))continue
    const p=sphere.center,d=-(e[2]*p.x+e[6]*p.y+e[10]*p.z+e[14])
    if(far && d>9 && sphere.radius*lens<.175*d)far.push(i)
    else near.push(i)
   }
   near.commit()
   if(shell){far.commit();shell.visible=m.visible;shell.count=m.count}
  })
 }
}
