(async()=>{
 assert.equal(story.mode,'atlas')
 for (const [index, name] of ['meadow','alphabet','candy','dinosaur','rainbow','starry','velvet'].entries()) {
   const path = 'resources/islands/' + name + '.webp'
   assert(islandArt(index).includes('src="' + path + '"'))
   const image = sharp(fs.readFileSync('../../' + path))
   const info = await image.metadata()
   assert(info.width === 548 && info.height === 420 && info.hasAlpha)
   await image.raw().toBuffer()
 }
 console.log('PASS all seven map destinations have transparent, decodable artwork')
 assert(!renderer&&!model&&!sunny&&!world)
 assert.equal(fileReads.filter(x=>/\.glb$|models\/(Kakoi|Sunny)\.js/.test(x)).length,0)
 assert(!validSave({mode:'hunt',level:1,found:9,route:-1,fit:1}))
 assert(!validSave({mode:'constructor',level:1,found:0,route:1,fit:1}))
 assert(validSave({mode:'hunt',level:1,found:2,route:-1,fit:1}))
 console.log('PASS no startup rigs, no initial GPU allocation and invalid saves rejected')
 const original=modelBytes
 let throws=false
 const read=readModel
 const fetcher=global.fetch,tag=document.head.appendChild
 global.fetch=async (path,opt)=>path.endsWith('Kakoi.glb')?{ok:false,status:503}:fetcher(path,opt)
 document.head.appendChild=n=>n.src.endsWith('/Kakoi.js')?n.onerror():tag(n)
 try{await atlas.act('play')}catch(err){assert.match(err.message,/Missing resources\/models\/Kakoi\.js/);throws=true;failure(err)}
 assert(throws);assert(!$('loadBack').hidden)
 $('loadBack').onclick();assert(!loading&&!paused);assert.equal(story.mode,'atlas')
 global.fetch=fetcher;document.head.appendChild=tag
 await atlas.act('play');advance(.3);assert.equal(story.mode,'free');assert(!sunny)
 assert.equal(idx,0);assert(model)
 console.log('PASS failed character load, return to map, retry and free play with only Kakoi')
 const base=quality.ratio()
 advance(6.2,19);assert(Math.abs(quality.ratio()/base-.70)<.001)
 const time=t;document.hidden=true;advance(1,30);assert.equal(time,t);document.hidden=false
 advance(17,60);assert(Math.abs(quality.ratio()/base-1)<.001)
 assert.equal(zoomGoal,.75)
 console.log('PASS adaptive resolution floor, recovery, hidden-tab pause, default zoom')
 atlas.map();await atlas.act('sunny');assert(sunny)
 story=fresh();enter('make');advance(.2);assert(scene.userData.quiz)
 freePlay();assert(!scene.userData.quiz)
 await home();story=fresh();enter('hunt');collect(0);collect(1)
 const before=JSON.parse(localStorage.getItem(storageKey))
 assert(validSave(before)&&before.found===2)
 atlas.map();await atlas.act('sunny');resumeBook();assert.equal(story.found,2)
 console.log('PASS scene switch, clearing quiz foreground, saved phonics progress')
})()
