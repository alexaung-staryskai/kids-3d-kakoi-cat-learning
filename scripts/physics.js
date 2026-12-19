const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)),mix=(x,y,u)=>x+(y-x)*u,ease=u=>(u=clamp(u),u*u*(3-2*u)),PI=Math.PI,{sin,cos,hypot,abs}=Math
const split=z=>4.35*sin(PI*clamp((z-8)/14))**1.43
const ground=(x,z)=>.046*sin(z*.86+x*.58)+.032*cos(x*1.84+z*.21)+.55*ease((z-16)/6)+.61*ease((abs(x)-6)/4)
const wall=z=>3.4+split(z)+.32*sin(z*.78)
const atLog=(x,z)=>abs(x)<1.97&&abs(z-4.65)<.51
const step=1/120
function newPlayer(){return {x:0,z:0,y:ground(0,0),vx:0,vz:0,vy:0,ground:true,air:0,land:0,buffer:0,coyote:.09,speed:0,spring:0,sv:0,turn:0,tv:0,pace:0}}
function simulate(p,h,dx,dz,running){
 let mag=hypot(dx,dz),speed=(running?4.95:2.18)/Math.max(mag,1)
 let a=Math.min(1,h*(p.ground?(mag?13:21):5))
 p.vx=mix(p.vx,speed*dx,a);p.vz=mix(p.vz,speed*dz,a)
 let impact=0
 p.coyote=p.ground?.091:p.coyote-h;p.buffer-=h;p.land=Math.max(0,p.land-h)
 if(p.buffer>0&&p.coyote>0){
  p.ground=false;p.buffer=0;p.coyote=0;p.air=0;p.land=0;p.vy=6.32;p.sv-=2.3;impact=1
 }
 p.air+=h
 let x=p.x+p.vx*h,z=clamp(p.z+p.vz*h,-1.72,24)
 x=clamp(x,-wall(z),wall(z))
 // Keep a route around the planted sign island. Slide along its edge.
 let verge=u=>Math.min(2.53,Math.max(0,split(u)-1.21))
 if(abs(x)<verge(z)){
  if(verge(p.z)<.005&&abs(x)<.07){z=p.z;p.vz=0}
  else{
   let side=Math.sign(p.x)||Math.sign(x)||1
   if(abs(x)<.075&&verge(p.z)<.08){z=p.z;p.vz=0}
   x=side*verge(z)
  }
 }
 let g=ground(x,z),floor=g+(atLog(x,z)?.438:0)
 if(floor-p.y>.121&&!atLog(p.x,p.z)){
  if(abs(p.z-4.65)>=.51){z=p.z;p.vz=0}else{x=p.x;p.vx=0}
  floor=ground(x,z)
 }
 p.x=x;p.z=z;p.speed=hypot(p.vx,p.vz)
 if(!p.ground||p.y>floor+.06){p.ground=false;p.vy-=18*h;p.y+=p.vy*h}
 else p.y=floor
 if(!p.ground&&p.y<=floor&&p.vy<=0){
  p.land=.375;p.ground=true;p.y=floor;p.sv+=Math.min(4,-.62*p.vy);p.vy=0;impact=-1
 }
 p.sv+=(-115*p.spring-11*p.sv)*h;p.spring+=p.sv*h
 p.tv+=(-56*p.turn-9*p.tv+7*p.vx)*h;p.turn+=p.tv*h
 p.pace+=h*p.speed/(running?1.37:.92)
 return impact
}
