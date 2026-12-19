(async()=>{
 const s=atlas.state
 async function press(k){
  assert($('adventure').innerHTML.includes('data-tour="'+k+'"'),k+' in '+story.mode+' at step '+s().step)
  await atlas.act(k);advance(.13)
 }
 assert.equal(story.mode,'atlas');assert(!s().unlocked)
 await press('world1');assert(!$('adventure').innerHTML.includes('data-tour="begin"'))
 await press('skill0');await press('try1');assert(s().wrong);await press('try0');assert(s().unlocked)
 await press('world1');await press('map')
 const answers=[[0],[1,2,0],[1],[1,0],[2],[2,1,0],[1],[2,0,1],[2,0,1],[2],[1],[0]]
 for(let i=0;i<12;i++){
  await press('friends');await press('skill'+i)
  assert.equal(idx,i)
  for(let j of answers[i])await press('try'+j)
  assert(s().won)
  await press('friends');await press('map')
 }
 assert.equal(s().pocket.skills.length,12)
 for(let l=0;l<3;l++)for(let r=0;r<2;r++){
  await press('world1');await press('level'+l);await press('begin')
  await press('next');await press('path'+r);await press('collect2')
  await press('break');await press('resume');await press('map')
  await press('world1');await press('continue')
  assert.equal(s().mask,4);assert.equal(s().route,r);assert.equal(s().level,l)
  await press('collect0');await press('collect1');await press('next')
  for(let i of [1,0,1]){
   await press('answer'+(1-i));if(l===1)await press('use')
   assert(s().wrong)
   await press('answer'+i);if(l===1)await press('use')
   advance(1);assert(!s().wrong)
   if(s().step===5){assert(Math.abs(s().forest.hinges[0].rotation.y)>1.5);await press('next')}
   await press('next')
  }
  assert.equal(s().step,11);assert.equal(s().pocket.page,1+r)
  await press('stickers');await press('readpage');assert.equal(s().route,r);await press('map')
 }
 await press('world0');await press('sunny');assert.equal(story.mode,'cover');doStory('start');advance(.5);assert.equal(story.mode,'cold')
 enter('page');doStory('stamp');doStory('close');doStory('map')
 await press('stickers');assert($('adventure').innerHTML.includes('14 of 14'))
 await press('map');await press('play');advance(.5);assert(inField());assert.equal(model.group.parent,scene)
 console.log('PASS 12 abilities, 14 rewards, 6 routes and levels, retry, pause, map, resume and original story')
})()
