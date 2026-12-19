// Phase 5 uses one additional save slot, independent of Sunny's R5 save.
const atlas=(()=>{
 const worlds=[
  ['Whisker Meadow',[1,7]],['Alphabet Forest',[0,4]],['Candy Kingdom',[8,10]],
  ['Dinosaur Valley',[5]],['Rainbow Islands',[2,11]],['Starry Kingdom',[6,9]],['Velvet Castle',[3]]
 ]
 // A sequence contains the indices of the required actions, in order.
 const quests=[
 ['Helping paw','A friend dropped a book. What can you say?',['📖 Can I help?','😝 Too bad!'],[0],'Offer to help pick it up.','You helped a friend!'],
 ['Sound finder','Spell SUN in order.',['N','S','U'],[1,2,0],'Start with S. Then U, then N.','S · U · N spells SUN!'],
 ['Feelings finder','A kitten is crying. How does she feel?',['😄 Happy','😢 Sad','😴 Sleepy'],[1],'Look for tears.','You noticed her tears. Let’s sit with her.'],
 ['Cookie sharing','Share two cookies. Give one to each friend.',['Kakoi','Sunny'],[0,1],'Try the friend without a cookie.','One each. Now we can share!'],
 ['Story reader','Finish the sentence. A cat says …',['🐶 Woof','🐸 Ribbit','🐱 Meow'],[2],'Which sound does a kitten make?','A cat says meow!'],
 ['Lion lift','Tap all three apples to lift the log.',['🍎','🍏','🍎'],[0,1,2],'Choose another apple.','Three apples! The log is out of our way.'],
 ['Weather watch','It’s raining! What keeps you dry?',['🧢 Cap','☂️ Umbrella','🧦 Socks'],[1],'What opens above your head?','Cosy and dry under the umbrella!'],
 ['Garden grower','Grow a flower in three steps.',['💧 Water','☀️ Sun','🌱 Seed'],[2,0,1],'Seed first, then water and sunlight.','A flower for our garden!'],
 ['Tea time','Serve both friends before yourself.',['Kawaii','Me','Misty'],[0,2,1],'Guests first. Then pour your own tea.','Tea for everyone!'],
 ['Pattern maker','Pink · Blue · Pink · … Which bead is next?',['🩷 Pink','💛 Gold','💙 Blue'],[2],'The colours take turns.','Pink, blue, pink, blue!'],
 ['Treasure counter','Two coins plus one more. How many?',['2','3','4'],[1],'Count them together. One, two, three.','Three coins open the chest!'],
 ['Paint mixer','What mixes with yellow to make green?',['🔵 Blue','🔴 Red','⚪ White'],[0],'Try the colour of the deep sea.','Yellow and blue make green!']
 ]
 const skillLines=['a0','a1','a2','a3','a4book','a5','a6','a7','a8tea','a9','a10gold','a11']
 const phrases={
  4:[['Move!','✋','rpush'],['Please','🙏','rplease'],1,'May I come in, ___?','Which word makes our request kind?'],
  7:[['Thank you','💛','rthanks'],['Mine!','✊','rmine'],0,'___ for saving my page!','How do we thank Velvet Fang?'],
  9:[['Go away!','👋','rno'],['Let’s read together','📖','rshare'],1,'He looks lonely. What can you say?','How can we include him?']
 }
 const levels=['Pictures','Sounds','Reading']
 const key='whisker.phase5.1'
 let pocket,forest,guest,busy=false,place=0,panel='',skill=null,done=[],wrong=false,won=false
 let step=-1,route=0,mask=0,level=0,heard=-1,since=0,hit=-30,local=true,chain=0
 let resumePanel=''
 const el=()=>$('adventure'),btn=(k,s,c='',label='')=>'<button type="button" data-tour="'+k+'" class="'+c+'"'+(label?' aria-label="'+label+'"':'')+'>'+s+'</button>'
 const pic=i=>'<img src="'+cast[i].pic+'" alt="" draggable="false">'
 const stars=()=>pocket.skills.length+Number(hasBerry)+Number(!!pocket.page)
 const unlocked=()=>pocket.sun||pocket.skills.includes(0)||!!pocket.page
 function restore(){
  let data={}
  try{data=JSON.parse(localStorage.getItem(key))||{}}catch{}
  let s=data.run
  pocket={sun:!!(data.sun||hasBerry||saved?.mode==='page'),skills:quests.map((_,i)=>i).filter(i=>Array.isArray(data.skills)&&data.skills.includes(i)),
   page:[1,2].includes(data.page)?data.page:0,run:s&&Number.isInteger(s.step)&&s.step>=0&&s.step<12&&[0,1].includes(s.route)&&[0,1,2].includes(s.level)&&Number.isInteger(s.mask)&&s.mask>=0&&s.mask<8?s:null}
  if(pocket.sun)save()
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(pocket));local=true}catch{local=false}
 }
 function recordSunny(){if(pocket){pocket.sun=true;save()}}
 function stop(){chain++;stopNarration();stopLine();stopPrompt()}
 function speakTour(clip,more='',replay=false){
  stop()
  const stamp=chain,who=id=>['gate','opened','offer','alone','joy'].includes(id)?1:0
  if(more)screenAudio.warm('story','p5_'+more)
  return say('','p5_'+clip,who(clip),replay).then(()=>{
   if(!more||!voiceSource||stamp!==chain)return
   const src=voiceSource,finished=src.onended
   src.onended=()=>{finished();if(stamp===chain)say('','p5_'+more,who(more))}
  })
 }
 const countBadge=()=>icon('star')+' Stickers '+stars()+'/14'
 const tools=()=>btn('sound',icon(enabled?'sound':'mute'),'p5round',enabled?'Mute':'Sound on')+btn('music','♫','p5round '+(!musicOn?'p5off':''),musicLabel())
 const top=(left,mid,right)=>'<div class="p5top"><div>'+left+'</div><div class="p5middle">'+mid+'</div><div>'+right+'</div></div>'
 const back=()=>btn('map','‹ Map','p5light','World map')
 function mode5(name){
  story.mode=name
  $('story').hidden=true;$('playfield').hidden=true
  el().hidden=false;el().dataset.view=name
 }
 function release(){
  if(forest&&model?.group.parent===forest.stage){
   scene.add(model.group);model.group.scale.setScalar(1);releaseFace();model.storyAction=null
  }
 }
 function leave(){
  stop();release();el().hidden=true;el().innerHTML='';story.mode='cover'
 }
 function map(view=''){
  checkpoint();stop();release();panel=view
  mode5('atlas');overlay('');drawMap()
 }
 function worldButton(w,i){
  let count=w[1].filter(j=>pocket.skills.includes(j)).length
  let sub=i===0?(saved?'Continue Sunny':'Sunny’s story'):i===1?(unlocked()?(pocket.run?'Continue Kakoi':'Kakoi’s story'):'Unlock story'):count===w[1].length?'✓ Complete':count+' / '+w[1].length+(w[1].length===1?' sticker':' stickers')
  return btn('world'+i,islandArt(i)+'<span class="p5face">'+pic(w[1][0])+'</span><span class="p5sign"><b>'+w[0]+'</b><small>'+sub+'</small></span>','p5island w'+i,w[0])
 }
 const friend=i=>btn('skill'+i,pic(i)+'<span><b>'+names[i]+'</b><small>'+quests[i][0]+'</small></span>'+(pocket.skills.includes(i)?icon('star'):''),'p5friend')
 function drawMap(){
  let body='',title=''
  if(panel==='settings'){
   title='Sound & motion'
   const rows=[['sound','Sound',enabled],['music','Music',musicOn],['nature','Nature sounds',soundscape.prefs.nature],['fx','Action sounds',soundscape.prefs.fx],['motion','Extra motion',soundscape.prefs.motion]]
   body='<p>Sound turns all audio on or off. Extra motion controls the breeze, celebrations and camera moves.</p><div class="choices6">'+rows.map(([key,name,on])=>'<button type="button" role="switch" aria-checked="'+on+'" data-tour="'+key+'"><span>'+name+'</span><b>'+(on?'On':'Off')+'</b></button>').join('')+'</div>'+btn('map','Done','p5go')
   const route=phoneAudio.options()
   if(route)body=body.replace('<div class="choices6">','<div class="check7">'+btn('testAudio',icon('sound')+'Test Kakoi’s voice')+btn('routeAudio',route)+'<small>Try the other player if sound is missing.</small></div><div class="choices6">')
  }else if(panel==='world'){
   const w=worlds[place]
   title=w[0];body='<div class="p5location">'+islandArt(place)+'</div>'
   if(place===0)body+='<h3>Where Is Sunny’s Sun?</h3>'+btn('sunny','Open Sunny’s story '+icon('book'),'p5go')
   if(place===1){
    body+='<h3>The Missing Magic Words</h3>'
    if(unlocked()){
     if(pocket.run)body+=btn('continue','Continue story '+icon('play'),'p5go')
     body+='<div class="p5modes">'+levels.map((v,i)=>btn('level'+i,(i===level?'✓ ':'')+v,i===level?'p5chosen':'')).join('')+'</div>'+btn('begin',pocket.run||pocket.page?'Start again':'Start story','p5go')
    }else body+='<p>Finish Sunny’s story or play <b>Helping paw</b> with Kakoi to unlock this story.</p>'
   }
   body+='<h4>Play with a friend</h4><div class="p5pair">'+w[1].map(friend).join('')+'</div>'
  }else if(panel==='friends'){
   title='Choose a friend'
   body='<p>Play a little game to earn each friend’s sticker.</p><div class="p5grid">'+quests.map((q,i)=>friend(i)).join('')+'</div>'
  }else if(panel==='stickers'){
   title='My sticker book'
   body='<p>'+stars()+' of 14 stickers · '+(local?'Saved on this device':'Saved in this tab')+'</p><div class="p5pair">'+btn('sunny',picture('berry')+(hasBerry?'Sunny’s strawberry':'Stamp Sunny’s page'),'p5friend '+(!hasBerry?'p5missing':''))+btn(pocket.page?'readpage':'world1',icon('book')+(pocket.page?'Our forest page':'Find the magic words'),'p5friend '+(!pocket.page?'p5missing':''))+'</div><div class="p5grid">'+quests.map((q,i)=>'<div class="'+(pocket.skills.includes(i)?'':'p5missing')+'">'+friend(i)+'</div>').join('')+'</div>'
  }
  let routeSvg='<svg class="p5line" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true"><path d="M125 124 C200 0 295 244 375 124 S545 235 625 124 S770 225 875 124 Q1035 316 750 375 C665 280 564 453 500 375 S296 479 250 375" stroke="#fff5be" stroke-width="8" stroke-dasharray="8 19"/></svg>'
  const sail='<div class="sail6" aria-hidden="true"><span><svg viewBox="0 0 98 10"><path fill="none" stroke="#ecffff" stroke-linecap="round" stroke-width="2" d="M4 3q10 6 17 0t17 0 17 0 17 0q8 4 19 0"/></svg><img src="resources/sailboat.webp" width="360" height="360" alt="" draggable="false"></span></div>'
  el().innerHTML='<div class="p5ocean">'+sail+top(btn('friends',icon('paw')+' Friends','p5light'),'<span>KAKOI CAT &amp; FRIENDS</span>',btn('stickers',countBadge(),'p5light'))+'<h1>Whisker Wonderland</h1><div class="p5archipelago">'+routeSvg+worlds.map(worldButton).join('')+'</div><div class="p5foot">'+tools()+btn('play','Free play '+icon('paw'),'p5go')+btn('settings','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h5m5 0h8M3 12h11m5 0h2M3 18h3m5 0h10"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/></svg>','p5round','Sound and motion')+'</div></div>'+
   (panel?'<div class="p5veil"><section role="dialog" aria-modal="true" aria-label="'+title+'" class="p5card '+(panel==='world'||panel==='settings'?'p5narrow':'')+'">'+btn('map','×','p5round p5x','Close')+'<h2>'+title+'</h2>'+body+'</section></div>':'')
  if(el().querySelector('.p5ocean'))el().querySelector('.p5ocean').inert=!!panel
 }
 async function getStage(i,withGuest){
  stop();busy=true
  try{
   release()
   if(!model||idx!==i)await choose(i)
   if(!forest)forest=makeForest()
   if(withGuest&&!guest){
    showLoad(3)
    const rig=await readCharacter(await modelBytes(cast[3].key))
    rig.map=Object.fromEntries(rig.bones.map(b=>[b.name,b]))
    rig.actions=Object.fromEntries(rig.clips.map(c=>[c.name,rig.mixer.clipAction(c)]))
    guest=rig;forest.stage.add(rig.group);finishLoad()
   }
   forest.stage.add(model.group);model.group.scale.setScalar(1);model.group.visible=true
   releaseFace();model.storyAction=null;model.offsets.clear()
   resetControls();overlay('')
  }finally{busy=false}
 }
 async function begin(resume=false,read=false){
  if(!unlocked())return
  if(!resume&&!read)screenAudio.warm('story','p5_lost')
  await getStage(0,true)
  let s=resume?pocket.run:null
  skill=null;won=false;hit=-30
  route=read?pocket.page-1:s?.route||0;mask=s?.mask||0;level=s?.level??level
  go(read?11:s?.step||0,read)
 }
 function go(next,read=false){
  step=next;since=t;wrong=false;heard=-1;hit=-30
  mode5('magic')
  const dusk=route===1&&step>=2&&step<8
  soundscape.forest(dusk)
  cues.magic=step>=10?'Together':dusk?'Lanterns':step>=3?'Words':'Forest'
  if(!read){
   pocket.run=step===11?null:{step,route,mask,level}
   if(step===11)pocket.page=1+route
   save()
  }
  renderStory();tell()
  if(step===2||step===3)presentation.transition()
  if(step===5)soundscape.emit('gate')
  if(step===7)soundscape.emit('page')
  if(step===8||step===10)presentation.win(true)
  if(step===11&&!read)presentation.win()
 }
 function tell(replay=false){
  const lines=['lost','paths',route?'flies':'flowers','gate','ask','please','offer','thanks','thankyou','share','together',route?'endflies':'endflowers']
  return speakTour(lines[step],({5:'opened',8:'alone',10:'joy'})[step],replay)
 }
 function frameUI(chapter,content,extra=''){
  el().innerHTML=top(back(),chapter,btn('listen',icon(enabled?'sound':'mute'),'p5round',enabled?'Hear again':'Turn sound on and hear again')+btn('break',icon('pause'),'p5round','Pause'))+extra+'<div class="p5dock" aria-live="polite">'+content+'</div>'
 }
 const card=(q,options)=>'<div class="p5question"><h3>'+q+'</h3><div class="p5answers">'+options+'</div></div>'
 const next=(s='Next')=>btn('next',s+icon('next'),'p5go')
 function renderStory(){
  const ch=[1,2,2,3,3,3,4,4,5,5,5,6][step]
  const title=['A missing page','Pick a trail','The magic gate','A gift','A new friend','Our story'][ch-1]
  const choice=phrases[step]
  let extra='',body=''
  if(choice){
   let question=wrong?'Try a kinder way. '+choice[4]:level===2?choice[3]:choice[4]
   let opts=choice.slice(0,2).map(([s,im],i)=>btn('answer'+i,(level===0?'<strong>'+im+'</strong>':level===1?icon('sound'):'')+s,(heard===i?'p5chosen ':'')+(wrong&&choice[2]===i?'p5guide':''))).join('')
   if(level===1)opts+=btn('use',heard<0?'Listen first':'Say it!',heard<0?'p5dim':'p5go')
   body=card(question,opts)
  }else if(step===2){
   for(let i=0;i<3;i++)if(!(mask&1<<i))extra+='<button data-tour="collect'+i+'" id="p5pick'+i+'" class="p5pick" aria-label="'+(route?'Firefly ':'Flower ')+(i+1)+'">'+icon('star')+'</button>'
   body=card('Tap the three '+(route?'golden fireflies':'pink flowers')+'!', [0,1,2].map(i=>'<span class="p5pip '+(mask&1<<i?'p5lit':'')+'">'+icon('star')+'</span>').join(''))
  }else if(step===11){
   body=card('We followed the '+(route?'fireflies':'flowers')+' and made a new friend.',btn('stickers',icon('book')+' My stickers','p5go')+btn('friends','More friends'))
   extra='<div class="p5ribbon">★ Magic words sticker earned</div>'
  }else{
   const lines=[
    ['A page flew out of our storybook!','Let’s find it'],
    ['Which way did it go?'],null,
    ['“I caught your page! The gate only opens for a kind request.”','Ask Velvet Fang'],null,
    ['“May I come in, please?”  “Oh! The gate opened!”','Go inside'],
    ['“Here you are! I kept your page safe.”','Take the page'],null,
    ['“Thank you!”  “I wish I had a story to read, too.”','Help Velvet Fang'],null,
    ['“Let’s read it together!”  “Oh, yes, please!”','Our page']
   ]
   body=card(lines[step][0],step===1?btn('path0','🌸 Flowers')+btn('path1','✨ Fireflies'):next(lines[step][1]))
  }
  frameUI(ch+' / 6 · '+title,body,extra)
 }
 function answer(i){
  const q=phrases[step]
  if(!q||i<0)return
  if(i===q[2]){chime(2);go(step+1)}
  else {presentation.retry();wrong=true;heard=-1;renderStory();speakTour('retry')}
 }
 async function ability(i){
  place=worlds.findIndex(w=>w[1].includes(i))
  screenAudio.warm('story','p5_'+skillLines[i])
  await getStage(i,false)
  skill=i;step=-1;route=mask=0;won=wrong=false;done=[];hit=-30;since=t
  mode5('ability');renderAbility();speakTour(skillLines[i])
 }
 function renderAbility(){
  const i=skill,[name,q,items,order,hint,success]=quests[i]
  let extra='',options='',question=won?success:wrong?hint:q
  if(won){
   options=(i===0?btn('world1','Kakoi’s story '+icon('book'),'p5go'):btn('stickers','Sticker book '+icon('star'),'p5go'))+btn('friends','More friends')
   extra='<div class="p5ribbon">★ '+names[i]+' sticker earned</div>'
  }else{
   options=items.map((v,j)=>{
    let past=done.includes(j)
    let label=i===3||i===8?(i===8&&j===1?'':pic(i===3?j:j?6:2))+v:v
    if(past)return '<span class="p5used">'+(i===3?'🍪':i===8?'☕':i===5?'★':'✓')+'</span>'
    return btn('try'+j,label,(wrong&&j===order[done.length]?'p5guide':'')+(i===1||i===5?' p5large':''),i===5?'Apple '+(j+1):'')
   }).join('')
   let progress=({1:done.map(j=>items[j]).join(' ')+' _',3:'🍪'.repeat(2-done.length),5:'🍎'.repeat(done.length)+'  '+done.length+' / 3',7:['🌰','🌱','🌿'][done.length],8:'☕'.repeat(3-done.length),9:'🩷 💙 🩷 ?',10:'🪙 🪙 + 🪙',11:'🟡 + ?'})[i]
   if(progress)extra='<div class="p5ribbon">'+progress+'</div>'
  }
  frameUI(full[i]+' · '+name,card(question,options),extra)
 }
 function successAudio(){
  if(skill===0)return speakTour('kind')
  if(skill===1)return say('','SUNblend')
  const id=cast[skill].key+'Win'
  speechCurves[id]=envelopes[id]
  say('',id)
 }
 function attempt(j){
  if(won)return
  const i=skill,order=quests[i][3]
  if(done.includes(j))return
  let correct=j===order[done.length]||[3,5].includes(i)||(i===8&&j!==1&&done.length<2)
  if(!correct){presentation.retry();wrong=true;renderAbility();speakTour(i===0?'retry':skillLines[i]);return}
  done.push(j);wrong=false;hit=since=t
  if(i!==1)soundscape.emit(i===8?'tea':i===7?'leaf':'pick',done.length)
  if(done.length===order.length){
   won=true
   presentation.win()
   if(!pocket.skills.includes(i))pocket.skills.push(i)
   save();stop()
   successAudio()
  }else if(i===1)say('',['Nsound','Ssound','Usound'][j])
  renderAbility()
 }
 function pause(){
  if(!['magic','ability'].includes(story.mode))return
  stop();resumePanel=story.mode;mode5('break')
  el().innerHTML='<div class="p5veil"><section class="p5card p5narrow"><h2>Time for a break?</h2><p>'+(resumePanel==='ability'?'Resume to keep playing.':local?'Your place is saved on this device.':'Your place is kept in this tab.')+'</p><div class="p5answers">'+tools()+btn('map','World map')+btn('resume','Resume','p5go')+'</div></section></div>'
 }
 async function act5(k){
  if(busy||loading)return
  unlock()
  const j=Number(k.slice(-1))
  if(k==='settings')return map('settings')
  if(k==='testAudio')return phoneAudio.test()
  phoneAudio.cancelTest()
  if(k==='routeAudio'){
   phoneAudio.toggle();drawMap()
   el().querySelector('[data-tour="routeAudio"]')?.focus()
   return
  }
  if(['nature','fx','motion'].includes(k)){
   soundscape.toggle(k);applyPrefs();drawMap()
   el().querySelector('[data-tour="'+k+'"]')?.focus()
   if(k==='fx')soundscape.emit('pick')
   return
  }
  if(k.startsWith('world')||k==='friends'||k==='stickers')soundscape.emit('tap')
  if(k==='map'||k==='friends'||k==='stickers')return map(k==='map'?'':k)
  if(k.startsWith('world')){place=j;return map('world')}
  if(k==='sunny'||k==='play'){
   busy=true
   try{
    stop();release()
    if(!model||idx!==0)await choose(0)
    if(k==='sunny'&&!sunny)await loadSunny()
    leave()
    if(k==='sunny')return await home()
    return freePlay()
   }finally{busy=false}
  }
  if(k==='music'||k==='sound'){
   if(k==='music')toggleScore();else $('audio').onclick()
   if(story.mode==='atlas'){
    drawMap()
    if(panel==='settings')el().querySelector('.choices6 [data-tour="'+k+'"]')?.focus()
   }
   else {mode5(resumePanel);pause()}
   return
  }
  if(k.startsWith('level')){level=j;drawMap();chime(j);return}
  if(k.startsWith('skill'))return ability(Number(k.slice(5)))
  if(k==='begin'||k==='continue'||k==='readpage')return begin(k==='continue',k==='readpage')
  if(k==='break')return pause()
  if(k==='resume'){mode5(resumePanel);if(skill===null){renderStory();tell()}else{renderAbility();if(!won)speakTour(skillLines[skill])}return}
  if(k==='listen'&&!enabled){
   $('audio').onclick()
   if(skill===null)renderStory();else renderAbility()
  }
  if(k==='listen')return skill===null?tell(true):won?successAudio():speakTour(skillLines[skill],'',true)
  if(k.startsWith('try'))return attempt(j)
  if(k==='next'&&[0,3,5,6,8,10].includes(step))return go(step+1)
  if(step===1&&k.startsWith('path')){route=j;mask=0;return go(2)}
  if(step===2&&k.startsWith('collect')){
   presentation.focus($('p5pick'+j));mask|=1<<j;soundscape.emit('pick',j+1);hit=t
   if(mask===7){go(3);hit=t;return}
   pocket.run.mask=mask;save();renderStory();return
  }
  if(k.startsWith('answer')&&phrases[step]){
   if(level!==1)return answer(j)
   heard=j;wrong=false;speakTour(phrases[step][j][2]);renderStory();return
  }
  if(k==='use')return heard<0?speakTour('listen'):answer(heard)
 }
 function draw(dt){
  if(['magic','ability'].includes(story.mode))
   forest.draw(dt,{step,route,mask,guest,skill,won,recent:t-hit<(skill===null?.94:.54),hitAge:t-hit,wrong,elapsed:t-since,done})
 }
 function applyPrefs(){
  document.body?.classList.toggle('quiet6',presentation.reduced())
 }
 function init(){
  restore();applyPrefs()
  el().onclick=e=>{
   let b=e.target.closest('[data-tour]')
   if(b)return act5(b.dataset.tour).catch(failure)
   if(story.mode==='ability'&&skill===5&&!won&&!busy){
    let i=forest.tapApple(e.clientX,e.clientY)
    if(i>=0)attempt(i)
   }
  }
  $('worldMap').onclick=()=>map()
  map()
 }
 function keypress(e){
  if(e.repeat||busy||loading)return
  if(e.code==='Escape')return story.mode==='atlas'?map():story.mode==='break'?act5('resume'):pause()
  if(e.code==='KeyH'&&['magic','ability'].includes(story.mode))act5('listen')
 }
 return {init,map,draw,preparing:()=>busy,recordSunny,act:act5,key:keypress,pause,active:()=>!el().hidden,
  state:()=>({step,skill,level,mask,route,won,wrong,done,unlocked:unlocked(),pocket,forest})}
})()
