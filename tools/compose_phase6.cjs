// Deterministic stereo instruments. Render tails into the beginning of the next loop.
const fs=require('fs'),run=require('child_process').execFileSync,rate=32000,pi=Math.PI
const cfg=JSON.parse(fs.readFileSync('resources/data/music.json'))
let left,right,n,beat,rng=139
function rand(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
function start(bars,pulse){beat=pulse;n=Math.round(bars*beat*rate);left=new Float32Array(n);right=new Float32Array(n)}
function put(i,a,p){i%=n;left[i]+=a*(1-p);right[i]+=a*(1+p)}
function play(at,midi,length,level,type,pan){
 const f=2*pi*440*2**((midi-69)/12),len=beat*length,stamp=Math.round(at*beat*rate),soft=type==='bow',bell=type==='bell'
 let start=rand()*pi
 for(let i=0;i<len*rate;i++){
  const t=i/rate,u=t/len,x=f*t+(soft?.18*Math.sin(29*t+start):0)
  let env=Math.min(1,t/(soft?.23:.007))*(1-u*u)*Math.exp(-u*(soft?1.12:bell?3.9:5))
  let sample=soft?.6*Math.sin(x)+.36*Math.sin(1.003*x)+.1*Math.sin(2*x):Math.sin(x+.31*Math.sin(2*x)*Math.exp(-16*t))+.12*Math.sin(2.001*x)
  if(bell)sample+=.27*Math.sin(2.72*x)*Math.exp(-6*t)+.06*Math.sin(5.18*x)*Math.exp(-10*t)
  put(stamp+i,level*env*sample,pan)
 }
}
function save(key,title,folder='music'){
 let audio=new Float32Array(n*2)
 for(let i=0;i<n;i++){
  let k=(i+n-Math.floor(rate*.203))%n,j=(i+n-Math.floor(rate*.371))%n
  audio[i*2]=left[i]+right[k]*.094+left[j]*.061
  audio[i*2+1]=right[i]+left[k]*.085+right[j]*.058
 }
 run('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','pipe:0','-b:a',folder==='music'?'128k':'96k','-metadata','artist=Kakoi Cat & Friends','-metadata','title='+title,'resources/audio/'+folder+'/'+key+'.mp3'],{input:Buffer.from(audio.buffer)})
 if(folder==='music')cfg[key]=[n/rate,title]
 console.log(key,n/rate)
}
const bars=[
 [45,52,60,64,69],[41,53,57,60,65],[48,55,60,64,67],[43,50,59,62,67],
 [45,52,57,60,64],[41,48,57,60,65],[38,50,57,62,65],[43,50,55,59,62],
 [48,55,60,64,67],[40,52,59,64,67],[41,53,57,60,65],[43,50,59,62,67],
 [45,52,60,64,69],[41,53,57,60,65],[43,50,55,59,62],[48,55,60,64,67]]
for(let [k,title,pulse,melody] of [
 ['Lanterns','A Lantern for Every Firefly',.72,[76,81,79,74,72,69,74,71,72,76,77,79,81,77,74,72]],
 ['Paws','Pass the Painted Button',.48,[81,77,76,74,72,77,81,79,76,79,81,83,84,81,79,76]],
 ['Together','Room for Two',.65,[72,69,67,71,72,77,74,67,76,79,77,74,72,69,71,72]]
]){
 start(48,pulse)
 const dark=k==='Lanterns',bounce=k==='Paws'
 bars.forEach(([a,b,c,d,e],i)=>{
  const x=i*3,m=melody[i],next=melody[(i+1)%16]
  play(x,a,3.75,.083,'pluck',-.04)
  play(x+.01,c,4,.045,'bow',-.21);play(x+.045,d,3.8,.038,'bow',.22)
  play(x+1,b,1.8,.051,'pluck',.16)
  play(x+2,e,2.3,.039,'pluck',-.23)
  play(x,m,dark?3.65:2.6,.072,dark?'bell':'pluck',.05)
  if(i%4!==3){
   play(x+1.5,next,2,.045,'pluck',-.14)
   if(!dark||i%2)play(x+2,m,2,.05,'bell',.18)
  }else play(x+1.5,e+12,2.1,.043,'bell',-.12)
  if(bounce){
   play(x+.5,c+12,1.25,.036,'pluck',-.33)
   play(x+2.5,d+12,1.25,.039,'pluck',.31)
  }
  if(dark&&i%2)play(x+2.25,d+24,3.85,.024,'bell',-.23)
  if(k==='Together')play(x+1,e+7,2.83,.027,'bow',.24)
 })
 save(k,title)
}
fs.writeFileSync('resources/data/music.json',JSON.stringify(cfg))
fs.mkdirSync('resources/audio/ambience',{recursive:true})
for(const [key,title] of [['Grove','Orchard breeze'],['Brook','Running water'],['Night','Twilight insects'],['Coast','Little waves']]){
 start(24,1)
 let low=0,mid=0,hiss=0,bottom=0
 for(let i=0;i<n;i++){
  let t=i/rate,cycle=2*pi*i/n,noise=rand()*2-1
  low+=.027*(noise-low);mid+=.117*(noise-mid);hiss+=.4*(noise-hiss);bottom+=.004*(noise-bottom)
  const swell=.71+.19*Math.sin(cycle*4)+.09*Math.sin(cycle*7)
  let v=.18*(low-bottom)+.026*(mid-low)
  if(key==='Coast')v=(.24*low+.07*mid+.022*hiss)*(.68+.32*Math.sin(cycle*4))
  if(key==='Brook')v=.22*mid+.093*(hiss-mid)
  if(key==='Night')v*=.56
  put(i,v*swell,.26*Math.sin(cycle*3))
 }
 function chirp(at,from,to,len,vol,pan){
  for(let j=0;j<len*rate;j++){
   let t=j/rate,u=t/len
   put(Math.floor(at*rate)+j,vol*Math.sin(pi*u)**2*Math.sin(2*pi*t*(from+.5*(to-from)*u)),pan)
  }
 }
 if(key==='Grove')for(let a of [2.75,11.9,19.58]){
  const pan=rand()-.5,base=1290+rand()*550
  chirp(a,base,base+710,.17,.043,pan);chirp(a+.21,base+620,base-210,.245,.047,pan)
  chirp(a+.66,base+390,base+720,.098,.031,pan)
 }
 if(key==='Brook')for(let i=0;i<258;i++){
  const hz=410+rand()*1710
  chirp(rand()*24,hz,hz*1.17,.019+rand()*.075,.012+rand()*.031,rand()-.5)
 }
 if(key==='Night')for(let i=0;i<20;i++){
  let a=rand()*24,pan=rand()-.5,f=2390+rand()*570
  for(let j=0;j<5;j++)chirp(a+j*.078,f,f+115,.058,.012,pan)
 }
 for(let i=0;i<2200;i++)for(let b of [left,right]){b[i]*=i/2200;b[n-1-i]*=i/2200}
 save(key,title,'ambience')
}
