// The same continuous contour drives the cut in the plush, its lining and the
// embroidered lip. Work in bind space, before Three.js applies head motion.
function fitMuzzle(meshes,bones){
 const joint=name=>bones.findIndex(b=>b.name===name)
 const head=joint('Expression'),jaw=joint('Jaw'),gasp=joint('Gasp')
 const lips=new Set(['Lip.L','Lip.R','LipBend.L','LipBend.R'].map(joint))
 const parts=[]
 for(const mesh of meshes){
  const ink=mesh.name==='Ink'
  if(!ink&&mesh.name!=='Brushed plush'&&mesh.name!=='Velvet fibres')continue
  const {position:pos,skinIndex:ids,skinWeight:weights,color}=mesh.geometry.attributes
  const rows=[],edges=new Map(),tongues=[]
  // The original lining is a set of vertical columns separated by a tiny
  // bind-pose slit. Read each column's top and bottom from the model.
  let end=0
  if(ink){
   while(end<pos.count&&!lips.has(ids.getX(end)))end++
   while(end>0&&Math.abs(pos.getX(end-1))>.14)end--
   for(let i=0;i<end;i++){
    const key=Math.round(pos.getX(i)*1e5),y=pos.getY(i)
    const v=edges.get(key)||[Infinity,-Infinity]
    v[0]=Math.min(v[0],y);v[1]=Math.max(v[1],y);edges.set(key,v)
   }
  }
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),a=Math.abs(x)
   if(z<.35||a>.39||y<1.23||y>1.73)continue
   const lining=ink&&i<end
   let moving=false,thread=false,face=false
   for(let k=4*i;k<4*i+4;k++){
    const id=ids.array[k]
    if(id===jaw||id===gasp)moving=true
    if(lips.has(id))thread=true
    if(id===head)face=true
   }
   const bridge=ink&&!lining&&!thread&&a<.005&&y>1.573&&y<1.632&&z>.63
   if(ink&&!lining&&!thread&&!bridge)continue
   if(!ink&&!moving&&!face)continue
   if(ink||moving){
    ids.setXYZW(i,head,0,0,0);weights.setXYZW(i,1,0,0,0)
   }
   const q=bridge?0:Math.min(1,a/.119)
   const arch=.033*Math.sin(Math.PI*q)**.79+.002*q
   const rel=y-1.577+arch
   const fall=ink?1:(1-ease((a-.126)/.093))*(1-ease((Math.abs(rel)-.006)/(rel>0?.106:.207)))
   let lower=moving?1:0
   if(lining){
    const [lo,hi]=edges.get(Math.round(x*1e5))
    lower=hi===lo?0:(hi-y)/(hi-lo)
    // Keep a soft pink tongue inside the lower lip with a dark rim.
    const tongue=ease((lower-.51-.78*q*q)/.146)*ease((1-lower)/.197)
    const tint=.74+.26*lower
    color.setXYZ(i,.064*tint,.009*tint,.014*tint)
    if(tongue)tongues.push({i,tint,tongue})
   }
   if(!fall)continue
   // Ease the lower jaw into the chin so the opening never folds over.
   const belly=lower*(1-ease((a-.025)/.098))
   rows.push({i,x,y,z,q,arch,fall,lower,belly,bridge,
    oval:Math.pow(Math.max(0,1-q*q),.72),pad:Math.sin(Math.PI*q)})
  }
  if(rows.length)parts.push({pos,rows,color,tongues,end})
 }
 let opening=0,droop=0,round=0,last='',painted=false
 function deform(name,dt,level=0,shape=0){
  const joy=name==='Happy'||name==='Celebrate'
  const alarm=name==='Scared'
  const low=name==='Sad'?1:name==='Tired'?.65:name==='Sleepy'?.35:0
  const amount=clamp(level)
  const goal=joy?.109+.037*amount:alarm?.063+.038*amount:amount*(low?.078:.099)
  const narrow=alarm?.54:joy?0:low*.105+shape*.31+amount*.09
  const approach=(v,next,rate)=>{
   if(!last||!dt&&last!==name||Math.abs(v-next)<.00025)return next
   const result=mix(v,next,1-Math.exp(-rate*dt))
   return Math.abs(result-next)<.00025?next:result
  }
  const previous=[opening,droop,round]
  opening=approach(opening,goal,goal>opening?32:23)
  droop=approach(droop,low,17)
  round=approach(round,narrow,23)
  last=name
  if(painted&&previous[0]===opening&&previous[1]===droop&&previous[2]===round)return
  painted=true
  const spread=ease(opening/.071),strain=ease(opening/.045)
  for(const {pos,rows,tongues,color,end} of parts){
   if(tongues.length){
    const show=ease((opening-.024)/.037)
    for(const {i,tint,tongue} of tongues){
     const u=show*tongue
     color.setXYZ(i,mix(.064*tint,.86,u),mix(.009*tint,.18,u),mix(.014*tint,.19,u))
    }
    color.clearUpdateRanges?.();color.addUpdateRange?.(0,end*color.itemSize)
    color.needsUpdate=true
   }
   for(const v of rows){
    const {x,y,z,q,arch,fall,lower,belly,oval,pad}=v
    // Keep the nose junction stationary. The cheeks roll into a soft arch
    // for concern and relax back into the original two-lobed smile.
    let upper=mix(arch,.012*pad+.006*q,spread)
    upper=mix(upper,.042*q*q+.002*pad,droop)
    upper=mix(upper,.028*(1-Math.sqrt(1-q*q)),ease(round/.51))
    if(v.bridge){
     pos.setXYZ(v.i,x,y,z+.015*round*ease((1.633-y)/.051))
     continue
    }
    const dy=(arch-upper)*fall
    const drop=Math.max(0,opening*mix(oval,Math.sqrt(1-q*q),ease(round/.51))-strain*upper*(1-q*q))*lower*fall
    const shift=dy-drop
    const pinch=round*fall
    pos.setXYZ(v.i,x*(1-pinch),y+shift,z+.43*dy-.27*drop+.013*pinch-.038*opening*belly*fall)
   }
   pos.clearUpdateRanges?.()
   pos.addUpdateRange?.(3*rows[0].i,3*(rows[rows.length-1].i-rows[0].i+1))
   pos.needsUpdate=true
  }
 }
 return {deform,get opening(){return opening},get droop(){return droop},get round(){return round}}
}

// Sample only the current decoded recording. The energy envelope sets timing.
// Bright fricatives stay narrow, and darker vowels round the lip corners.
function speechShape(buffer,seconds,level,key){
 if(!level||seconds<0)return [0,0]
 if(key==='Ssound')return [.14*level,0]
 if(key==='Nsound')return [.22*level,.1*level]
 if(!buffer?.getChannelData)return [level,0]
 const pcm=buffer.getChannelData(0),rate=buffer.sampleRate
 const a=Math.max(1,Math.floor((seconds-.014)*rate)),b=Math.min(pcm.length,Math.ceil((seconds+.024)*rate))
 const gain=1-Math.exp(-2*Math.PI*880/rate)
 let low=0,energy=0,bass=0,edges=0
 for(let i=a;i<b;i++){
  const v=pcm[i],diff=v-pcm[i-1]
  low+=gain*(v-low);energy+=v*v;bass+=low*low;edges+=diff*diff
 }
 if(energy<1e-6)return [0,0]
 const hiss=ease((Math.sqrt(edges/energy)*rate/(2*Math.PI)-1900)/3000)
 const vowel=ease((bass/energy-.39)/.43)
 return [ease((level-.055)/.925)*(1-.83*hiss),level*vowel*(1-hiss)]
}
