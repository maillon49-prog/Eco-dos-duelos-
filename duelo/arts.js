// Square stage with independent, pivoted sprites. All motions repeat over one cycle.
export const arts={
 19899073:['Ame no Murakumo no Mitsurugi','Ritual','#dd99ff',murakumo],
 8264361:['Dharc, o Encantador das Trevas, Sombrio','Link','#fc9179',dharc],
 6983839:['Dragão Tornado','Xyz','#a2e8ff',tornado],
 65741786:['I:P Mascarena','Link','#86ffef',mascarena]
}
const cache=new Map(),tau=Math.PI*2,{sin,cos}=Math
function load(id){
 if(!cache.has(id)){
  const images=['bg',1,2,3,4].map(key=>{
   const img=new Image()
   img.src=new URL('art/layers/'+id+'-'+key+'.webp',import.meta.url)
   return img
  })
  cache.set(id,Promise.all(images.map(img=>img.decode())).then(()=>images,()=>null))
 }
 return cache.get(id)
}
export function preloadArts(){Object.keys(arts).forEach(load)}

function flare(c,x,y,r,color){
 c.save()
 c.globalCompositeOperation='lighter'
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#ffffffda')
 g.addColorStop(.2,color+'99')
 g.addColorStop(1,color+'00')
 c.fillStyle=g
 c.fillRect(x-r,y-r,2*r,2*r)
 c.restore()
}

export function illustrate(host,id,ms,attack=false,loop=false){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=900
 const [name,,color,draw]=arts[id]
 canvas.setAttribute('aria-label',name)
 canvas.setAttribute('role','img')
 const c=canvas.getContext('2d')
 if(!c)return
 host.append(canvas)
 let paused=false,elapsed=0,last,images,frame
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const start=performance.now()
 function paint(now){
  if(!canvas.isConnected||paused)return
  if(!loop&&now-start>ms)return
  if(!still)frame=requestAnimationFrame(paint)
  if(last!==undefined&&now-last<1000/48)return
  if(last!==undefined)elapsed+=now-last
  last=now
  const t=still?0:tau*((loop?elapsed:now-start)%ms)/ms
  const pulse=(phase,power)=>((1+cos(t-phase*tau))/2)**power
  const hit=still?0:pulse(.63,attack?12:4)
  const wind=still?0:pulse(.36,6)
  const force=attack?hit:hit*.32
  c.setTransform(1.5,0,0,1.5,0,0)
  c.save()
  c.translate(300,300)
  const z=1+.065*force-.025*wind
  c.scale(z,z)
  c.translate(-300,-300)
  c.drawImage(images[0],-33+10*sin(t),-33+8*cos(t),666,666)
  function sprite(i,x,y,w,angle=0,ax=.5,ay=.5,flip=false,opacity=1){
   const img=images[i],h=w*img.height/img.width
   c.save()
   c.translate(x,y)
   c.rotate(angle)
   if(flip)c.scale(-1,1)
   c.globalAlpha=opacity
   c.drawImage(img,-ax*w,-ay*h,w,h)
   c.restore()
  }
  draw(c,sprite,t,force,wind)
  if(attack&&hit>.01){
   c.globalAlpha=hit*.39
   flare(c,300,300,180+260*hit,color)
  }
  c.restore()
  canvas.dataset.ready='true'
 }
 load(id).then(result=>{
  if(!canvas.isConnected)return
  if(!result||still){
   const img=new Image()
   img.onload=()=>{c.drawImage(img,0,0,900,900);canvas.dataset.ready='static'}
   img.src=new URL('art/'+id+'.jpg',import.meta.url)
   return
  }
  images=result
  frame=requestAnimationFrame(paint)
 })
 return value=>{
  paused=value
  cancelAnimationFrame(frame)
  last=undefined
  if(!paused&&images)frame=requestAnimationFrame(paint)
 }
}

function tornado(c,s,t,f,w){
 const x=300+11*sin(t)+16*w-19*f,y=268+13*cos(t)-18*w+13*f
 const flap=.17*sin(t*2)-.28*w+.27*f
 s(3,x-53,y,280,-flap,.09,.89,true)
 s(3,x+48,y,300,flap,.09,.89)
 s(4,x-34,y+25,216,-.23+.22*cos(t),.12,.4,true)
 s(1,x,y-60,365,.04*sin(t),.5,.06)
 s(2,x+8,y+4,236+48*f,.15*sin(t-.6)+.28*w-.27*f,.78,.78)
 s(4,x+62,y-12,222+65*f,.26*sin(t+1)-.46*w+.32*f,.16,.4)
 c.save()
 c.translate(290,y+172)
 c.rotate(-.29)
 for(let i=0;i<9;i++){
  c.beginPath()
  const a=t*3+i*2
  c.ellipse(0,14*i-60,245+i*9,38+i*3,0,a,a+1.65)
  c.strokeStyle=i%2?'#efffff92':'#d2efff63'
  c.lineWidth=1+i%4
  c.stroke()
 }
 c.restore()
}
function mascarena(c,s,t,f,w){
 const x=295+22*sin(t)-16*w+32*f,y=300+10*cos(2*t)+5*f
 const tilt=.08*sin(t)+.15*w-.19*f
 s(4,500-60*cos(t),120+35*sin(t),195,t)
 s(4,75+50*cos(t),468-45*sin(t),205,-t)
 s(3,x,y,420,.22*sin(t+.5)-.34)
 const flap=.2*cos(2*t)+.4*w-.34*f
 s(2,x-60,y-25,212,-flap,.1,.7,true)
 s(2,x+60,y-25,225,flap,.1,.7)
 flare(c,x,y,247,'#39ffe8')
 s(1,x,y,332+9*f,tilt)
 for(let i=0;i<28;i++){
  const u=(i/28+t/tau)%1,a=i*2.4,r=160+u*285
  c.fillStyle='rgba(169,255,247,'+sin(Math.PI*u)*.85+')'
  c.fillRect(x+r*cos(a),y+r*sin(a),3+11*u,3+11*u)
 }
}
function dharc(c,s,t,f,w){
 const x=291+10*sin(t)-23*f,y=318+10*cos(t)-24*w
 s(4,300,302,565,t,.5,.5,false,.75)
 s(2,475+29*sin(t)-28*f,144+27*cos(2*t)+64*f,196+65*f,.22*sin(t))
 s(1,x,y,436+36*f,.055*sin(t)+.11*w-.08*f)
 const ox=x-122-40*f,oy=y+13+16*sin(t)-60*f
 flare(c,ox,oy,73+70*f,'#31baff')
 s(3,ox,oy,109+120*f,-2*t)
 s(4,305,300,605,-.31+.2*sin(t)+1.4*f,.5,.5,false,.88)
}
function murakumo(c,s,t,f,w){
 // Heads rise at staggered intervals from behind the foreground pair.
 s(1,213,448,283,-.18+.1*sin(t),.78,1)
 s(1,412,431,278,.19+.09*cos(t),.78,1,true)
 s(2,292,489-24*w,286+18*f,.06*sin(t+.6),.5,1)
 s(3,192,625,317+30*f,-.08+.11*cos(t)+.18*w,.76,1)
 s(4,433,642,258+25*f,.08+.11*sin(t)-.16*w,.62,1,true)
 s(2,305,700+34*w,250+16*f,.07*sin(t-.7),.5,1)
 for(let i=0;i<18;i++){
  const u=(t/tau+i/18)%1
  flare(c,300+276*cos(i*4+u),620-410*u,16*sin(u*Math.PI)+1,'#e68aff')
 }
}
