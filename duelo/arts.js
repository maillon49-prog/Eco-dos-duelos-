// Coordinates refer to the square illustrations, in a 420-unit design space.
export const arts={
 19899073:['Ame no Murakumo no Mitsurugi','Ritual','#dd99ff',murakumo],
 8264361:['Dharc, o Encantador das Trevas, Sombrio','Link','#fc9179',dharc],
 6983839:['Dragão Tornado','Xyz','#a2e8ff',tornado],
 65741786:['I:P Mascarena','Link','#86ffef',mascarena]
}
const cache=new Map(),tau=Math.PI*2
function load(id){
 if(!cache.has(id)){
  const img=new Image()
  img.src=new URL('art/'+id+'.jpg',import.meta.url)
  cache.set(id,img)
 }
 return cache.get(id)
}
export function preloadArts(){Object.keys(arts).forEach(load)}
function glow(c,x,y,r,color){
 const gradient=c.createRadialGradient(x,y,0,x,y,r)
 gradient.addColorStop(0,'#ffffff')
 gradient.addColorStop(.24,color)
 gradient.addColorStop(1,color+'00')
 c.fillStyle=gradient;c.fillRect(x-r,y-r,r*2,r*2)
}
function arc(c,x,y,rx,ry,tilt,a,len,color,width=2){
 c.beginPath();c.ellipse(x,y,rx,ry,tilt,a,a+len)
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function bolt(c,x,y,tx,ty,t){
 c.beginPath();c.moveTo(x,y)
 for(let i=1;i<=14;i++){
  const a=i/14,j=14*Math.sin(a*Math.PI)
  c.lineTo(x+(tx-x)*a+j*Math.sin(i*37+t),y+(ty-y)*a+j*Math.cos(i*21+t))
 }
 c.lineWidth=4;c.strokeStyle='#bd6aff';c.stroke()
 c.lineWidth=1.5;c.strokeStyle='white';c.stroke()
}
// Separate silhouettes shift around their own pivots, leaving the source file intact.
function layer(c,img,path,x,y,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y)
 c.clip(new Path2D(path));c.drawImage(img,0,0,420,420);c.restore()
}
function strike(c,id,u){
 const power=Math.sin(Math.PI*Math.max(0,Math.min(1,(u-.34)/.54)))
 if(power<.01)return
 c.save()
 c.globalAlpha=power
 c.globalCompositeOperation='screen'
 if(id==19899073){
  for(const [x,y] of [[112,227],[322,252],[64,72]])bolt(c,x,y,213,340,u*48)
  glow(c,213,340,128*power,'#d061ff')
 }else if(id==8264361){
  const x=90+295*power,y=234+92*power
  for(let i=0;i<5;i++)arc(c,x,y,30+i*7,11+i*3,1.86,u*9+i,4,'#56e4ff')
  glow(c,x,y,66,'#6ce9ff')
 }else if(id==6983839){
  for(let i=0;i<7;i++)arc(c,93+150*power,130+125*power,40+i*19,13+i*9,-.63,i*1.6-u*12,3.5,'#e7faff',3)
 }else{
  c.lineWidth=4
  for(let j=0;j<4;j++){
   c.strokeStyle=j%2?'#ff89ea':'#53ffff'
   c.beginPath();c.moveTo(135,298);c.lineTo(198+42*j,249);c.lineTo(198+42*j,194);c.lineTo(450,38+j*50);c.stroke()
  }
 }
 c.restore()
}
function murakumo(c,t,img,hit){
 const sway=Math.sin(6*t)*.023
 layer(c,img,'M4 91 Q7 48 78 60 L119 105 L118 164 L100 198 L77 173 L73 129 L48 101 L7 120Z',103,176,sway)
 layer(c,img,'M228 252 L271 247 L333 203 L360 200 L351 243 L327 288 L280 326 L261 312Z',336,228,-sway)
 c.globalCompositeOperation='screen'
 for(let i=0;i<3;i++)arc(c,247,124,65+i*8,65+i*8,0,t*5+i*2,2.1,'#ffcaff',2)
 for(const [x,y] of [[64,72],[112,227],[322,252],[34,198],[391,49],[250,103]])glow(c,x,y,8+hit*11,'#ff257c')
 if(hit>.25)for(const [x,y] of [[112,227],[322,252],[64,72]])bolt(c,248,103,x,y,Math.floor(t*24))
 for(let i=0;i<17;i++)glow(c,(i*193)%420,420-((t*142+i*47)%420),3+i%5,'#d484ff')
}
function dharc(c,t,img,hit){
 layer(c,img,'M301 52 L326 13 L353 33 L398 26 L418 98 L402 89 L380 146 L345 165 L307 141Z',366,44,.035*Math.sin(t*5))
 c.globalCompositeOperation='screen'
 const x=90,y=234
 glow(c,x,y,31+hit*49,'#4bdfff')
 for(let i=0;i<5;i++){
  const a=t*5+i*tau/5,r=28+i*6+hit*20
  arc(c,x,y,r,r*.68,-.5,a,1.8,'#98edff',1.8)
  glow(c,x+r*Math.cos(a),y+r*Math.sin(a),6,'#41dfff')
 }
 for(let i=0;i<32;i++){
  const v=(t*.6+i*.117)%1
  glow(c,363-273*v+Math.sin(14*v+i)*22,110+124*v-89*Math.sin(v*Math.PI),3+i%4,'#ff563e')
 }
 glow(c,361,110,6+hit*9,'#ff3121')
}
function tornado(c,t,img,hit){
 c.globalCompositeOperation='screen'
 for(let i=0;i<21;i++){
  const v=(t*.45+i/21)%1,r=56+v*153
  const x=164+Math.sin(6*v+t)*45,y=420-395*v,a=t*9+i*4.8
  arc(c,x,y,r,r*.22,-.42,a,1.3+hit,'#bcf3ff99',1+i%3)
  glow(c,x+r*Math.cos(a)*.91+r*.09*Math.sin(a),y-r*.41*Math.cos(a)+r*.2*Math.sin(a),4+i%6,'#92cfff')
 }
 for(const x of [70,101])glow(c,x,105,6+hit*11,'#ff8731')
 c.globalCompositeOperation='source-over'
 for(let i=0;i<14;i++){
  const a=t*6+i*2.4,r=105+42*Math.sin(i)
  c.save();c.translate(202+r*Math.sin(a),420-(t*190+i*109)%420-31*Math.sin(a))
  c.rotate(a*2);c.fillStyle='#17223da8';c.fillRect(-3,-4,5+i%7,6);c.restore()
 }
}
function mascarena(c,t,img,hit){
 layer(c,img,'M115 222 Q112 182 160 179 L193 197 L179 231 L149 218 L120 258Z',174,210,.04*Math.sin(7*t))
 c.globalCompositeOperation='screen'
 for(let i=0;i<55;i++){
  const x=(i*129.7+t*212)%500-40,y=(i*71+420-t*88)%420
  if(x>129&&x<290&&y<310)continue
  const d=4+i%11
  c.fillStyle=i%2?'#59ffedac':'#cf80ffbb';c.fillRect(x,y,d,d)
  c.fillRect(x-35,y+d/2,34,1.5)
 }
 for(const [x,y] of [[130,300],[144,327],[214,38],[179,54]])glow(c,x,y,12+hit*14,'#ff61fb')
 for(let i=0;i<3;i++)arc(c,212,214,190-i*8,108,-.33,-t*6+i*2,1.1,'#76fff8',2)
}
export function illustrate(host,id,ms,attack=false,loop=false){
 const data=arts[id]
 if(!data)return
 const img=load(id),canvas=document.createElement('canvas')
 canvas.width=canvas.height=624
 canvas.setAttribute('aria-label',data[0])
 canvas.setAttribute('role','img')
 const c=canvas.getContext('2d')
 if(!c)return
 host.append(canvas)
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const start=performance.now()
 let prev=-50
 function paint(now){
  if(!canvas.isConnected)return
  const elapsed=now-start
  if(!loop&&elapsed>ms)return
  if(elapsed-prev>30&&img.naturalWidth){
   prev=elapsed
   const u=(elapsed%ms)/ms,t=u*(attack?1.6:2.6)
   const hit=still?0:Math.exp(-Math.pow((u-.61)*6,2))
   c.setTransform(624/420,0,0,624/420,0,0)
   c.save()
   c.translate(210,210)
   const z=still?1:1.01+.048*Math.sin(Math.PI*u)**2+(attack ? .13 : .025)*hit
   c.scale(z,z);c.translate(-210,-210)
   c.drawImage(img,0,0,420,420)
   if(!still)data[3](c,t,img,hit)
   if(!still&&attack)strike(c,id,u)
   c.restore()
   if(still)return
  }
  if(!img.complete||img.naturalWidth)requestAnimationFrame(paint)
 }
 requestAnimationFrame(paint)
}
