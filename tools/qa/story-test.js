(async()=>{
 const check=m=>assert.equal(story.mode,m)
 const projection=(point)=>{
  let q=point.project(camera);assert(abs(q.x)<.98&&abs(q.y)<.98)
  return {clientX:(q.x+1)*innerWidth/2,clientY:(1-q.y)*innerHeight/2}
 }
 const press=k=>{
  let has=['heading','dock','spread','tools'].some(n=>$(n).innerHTML.includes('data-do="'+k+'"'))
  assert(has,'Missing '+k+' in '+story.mode)
  $('story').onclick({target:{closest:()=>({dataset:{do:k}})}})
 }
 check('cover')
 let tests=0
 for(let level of [0,1,2])for(let dir of [-1,1]){
  let [w,h]=[[1440,900],[390,844],[768,1024],[844,390],[360,800],[2048,1511]][tests++]
  innerWidth=w;innerHeight=h;resize();advance(.3)
  press('level'+level);press('start');check('cold');advance(.7)
  if(tests===1)tapStage(projection(set.mat.getWorldPosition(vec())))
  else press('blanket')
  check('unfold');advance(1.25);assert(set.page.visible);press('go');check('trail')
  advance(5);assert.equal(stage,1);assert(!$('choice').hidden)
  if(tests===1){checkpoint();saved=JSON.parse(localStorage.getItem(storageKey));await home();press('resume');check('trail');assert.equal(stage,1)}
  $(dir<0?'left':'right').onclick();advance(16,20);check('hunt')
  assert.equal(story.route,dir);assert.equal(discovery.found,dir<0)
  if(tests===1){collect(2);assert.equal(story.found,0)}
  for(let i=0;i<3;i++){
   let pos=set.items[i].getWorldPosition(vec());pos.y+=i===2?1.35:1.56
   if(tests===2&&i===2)press('hint')
   else tapStage(projection(pos))
   assert.equal(story.found,i+1);advance(1.6);press('hear'+i)
   if(i===1){press('pause');check('stop');press('resume');check('hunt');assert.equal(story.found,2)}
  }
  press('fit');check('make')
  if(level===0){press('answer-moon');advance(.25);assert(set.owl.visible);check('make');press('answer-sun')}
  if(level===1){press('answer-N');check('make');press('hint');assert(story.help);press('answer-S')}
  if(level===2){
   press('answer-U');assert.equal(story.fit,0)
   press('answer-S');press('pause');press('home');press('resume');assert.equal(story.fit,1)
   press('answer-U');press('answer-N');check('place')
   press('answer-below');check('place');press('answer-above')
  }
  check('blend');advance(3.9);check('rise')
  if(dir<0)press('catch')
  advance(6);check('sunny');assert(set.sun.visible);assert.equal(world.sky.material.uniforms.warmth.value,1)
  press('tickle');advance(.4);press('page');check('page')
  assert($('spread').innerHTML.includes(dir<0?'butterfly':'brook'));advance(5)
  assert(story.lit);assert.equal(JSON.parse(localStorage.getItem(storageKey)).mode,'page');assert.equal(saved.mode,'page');assert(!saved.stamp)
  if(dir<0){press('stamp');assert(saved.stamp)}
  press('close');check('end');advance(4);check('end');press('read');check('page');assert.equal(story.stamp,dir<0)
  press('close');press('home');check('cover')
  console.log('PASS',level,dir<0?'butterfly':'brook',w,h,'all six scenes, save, replay, stop')
 }
 press('free');check('free');await choose(5);await home();check('cover');assert.equal(idx,0)
 console.log('PASS free play, Alex, back to story')
 localStorage.setItem=()=>{throw new Error('no storage')}
 press('start');press('pause');assert.equal(story.local,false);press('resume');check('cold')
 console.log('PASS in-tab fallback without storage')
})()
