// Reader for the self-contained GLBs in this collection.
const T=THREE, vec=(...p)=>new T.Vector3(...p)
async function readCharacter(s){
 const raw=s,buf=raw.buffer,header=new Uint32Array(buf,0,5)
 const g=JSON.parse(new TextDecoder().decode(raw.subarray(20,20+header[3]))),offset=28+header[3]
 const access=i=>{let a=g.accessors[i],d={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],typ=({5121:Uint8Array,5123:Uint16Array,5126:Float32Array})[a.componentType]
 return new T.BufferAttribute(new typ(buf,offset+g.bufferViews[a.bufferView].byteOffset,a.count*d),d,!!a.normalized)}
 let textures=await Promise.all(g.images.map(async im=>{let view=g.bufferViews[im.bufferView],img=await createImageBitmap(new Blob([raw.subarray(offset+view.byteOffset,offset+view.byteOffset+view.byteLength)],{type:im.mimeType}));let t=new T.Texture(img);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.needsUpdate=true;return t}))
 let group=new T.Group(),bones=g.skins[0].joints.map(i=>{let b=new T.Bone();b.name=g.nodes[i].name;b.position.fromArray(g.nodes[i].translation);return b})
 bones.forEach((b,i)=>(g.nodes[i].children||[]).forEach(j=>b.add(bones[j])))
 group.add(bones[0]);group.updateMatrixWorld(true)
 let inv=access(g.skins[0].inverseBindMatrices).array,skel=new T.Skeleton(bones,bones.map((b,i)=>new T.Matrix4().fromArray(inv,i*16)))
 const meshes=g.meshes[0].primitives.map(p=>{
 let geo=new T.BufferGeometry()
 for(let [n,i] of Object.entries(p.attributes))geo.setAttribute(({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',COLOR_0:'color',JOINTS_0:'skinIndex',WEIGHTS_0:'skinWeight'})[n],access(i))
 geo.setIndex(access(p.indices))
 let mat=g.materials[p.material],m=mat.pbrMetallicRoughness
 let material=new T.MeshStandardMaterial({vertexColors:true,side:mat.doubleSided?T.DoubleSide:T.FrontSide,roughness:m.roughnessFactor,metalness:m.metallicFactor,map:textures[m.baseColorTexture?.index]||null})
 if(typeof presentation!=='undefined')presentation.plush(material,mat.name)
 let mesh=new T.SkinnedMesh(geo,material);mesh.name=mat.name;mesh.bind(skel,new T.Matrix4());mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;group.add(mesh);return mesh})
 let clips=g.animations.map(a=>new T.AnimationClip(a.name,-1,a.channels.map(c=>{
 let {node,path}=c.target,S=a.samplers[c.sampler],type=path=='rotation'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack
 return new type(g.nodes[node].name+'.'+({translation:'position',rotation:'quaternion',scale:'scale'})[path],access(S.input).array,access(S.output).array)
 })))
 let mixer=new T.AnimationMixer(group)
 const muzzle=fitMuzzle(meshes,bones)
 return {group,bones,skel,meshes,clips,mixer,textures,muzzle,tri:meshes.reduce((a,b)=>a+b.geometry.index.count/3,0)}
}
function lighting(scene){
 scene.add(new T.HemisphereLight(0xfff9f4,0xffe2d3,1.64))
 function light(color,i,x,y,z){let l=new T.DirectionalLight(color,i);l.position.set(x,y,z);scene.add(l);return l}
 let l=light(0xffedd3,2.02,3.5,7,5)
 l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.008;l.shadow.bias=-.00013;Object.assign(l.shadow.camera,{top:3.7,bottom:-1,left:-2,right:2,near:.1,far:15})
 light(0xd5e8ff,.87,-3,3,4);light(0xffe1ae,2.46,-2,4,-4)
 let c=document.createElement('canvas');c.width=c.height=256;let ctx=c.getContext('2d'),gr=ctx.createRadialGradient(128,128,2,128,128,127);gr.addColorStop(0,'#52282f99');gr.addColorStop(.55,'#66363238');gr.addColorStop(1,'#75443300');ctx.fillStyle=gr;ctx.fillRect(0,0,256,256)
 let plane=new T.Mesh(new T.PlaneGeometry(2.34,1.28),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
 plane.rotation.x=-Math.PI/2;scene.add(plane)
 let floor=new T.Mesh(new T.PlaneGeometry(16,16),new T.ShadowMaterial({opacity:.14}));floor.rotation.x=-Math.PI/2;floor.position.y=-.008;floor.receiveShadow=true;scene.add(floor)
}
