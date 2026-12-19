// Frame pacing is measured locally during 3D play only. Keep CSS and camera
// projection at full resolution and vary only the WebGL drawing buffer.
const quality=(()=>{
 const debug=new URLSearchParams(location.search).has('qa')
 let scale=1,last=0,count=0,ms=0,low=0,high=0,sceneName='',startTime=0
 const ratio=()=>Math.min(1.65,devicePixelRatio,Math.sqrt(2300000/(innerWidth*innerHeight)))*scale
 function ready(){
  startTime=Math.round(performance.now())
  if(debug){$('qaStats').hidden=false;$('qaStats').textContent='Map ready · '+startTime+' ms'}
 }
 function sample(now){
  const mode=story.mode
  if(loading||paused||!renderer||mode==='atlas'||mode==='break'||mode==='stop'||mode!==sceneName){
   if(debug&&mode==='atlas'&&sceneName!==mode)$('qaStats').textContent='Map ready · '+startTime+' ms'
   sceneName=mode;last=now;count=ms=low=high=0;return
  }
  const delta=now-last;last=now
  if(delta<=0||delta>420)return
  count++;ms+=delta
  if(ms<1400)return
  const fps=1000*count/ms
  low=fps<26?low+1:0
  high=fps>48?high+1:0
  if(debug)$('qaStats').textContent=mode+' · '+Math.round(fps)+' fps · '+canvas.width+'×'+canvas.height+' · '+Math.round(scale*100)+'%'
  if((low>=2&&scale>.70)||(high>=5&&scale<1)){
   scale=low?Math.max(.70,scale-.15):Math.min(1,scale+.15)
   low=high=0;resize()
  }
  count=ms=0
 }
 return {ratio,ready,sample}
})()
