import {arts,illustrate,preloadArts} from './arts.js?v=16'
// Only public events and visible card faces enter these scenes.
export function cinema({piece,box,animate,burst,wait,src,name,reduced,info}){
 preloadArts()
 const $=s=>document.querySelector(s)
 const board=()=>box($('main section'))
 const cyan='#5ceaff',ruby='#ff638c',gold='#ffd679'
 const tone=p=>p?ruby:cyan
 const portrait=p=>p?($('#rival').textContent==='Kael'?'laugh':'angry'):'speak'
 const player=p=>$(p?'#rival':'#me').textContent
 function sweep(el,ms,dir=1){
  const slide=n=>reduced.matches?'none':'translateX('+n*dir+'%)'
  animate(el,[{opacity:0,transform:slide(-28)},{opacity:1,transform:slide(0),offset:.2},{opacity:1,transform:slide(0),offset:.8},{opacity:0,transform:slide(28)}],ms)
 }
 function strip(title,caption,side,ms,outcome=false){
  const b=board(),color=outcome?gold:tone(side)
  const band=piece('duelistBand'+(side?' rivalBand':''),b,color)
  band.style.width=b.w+'px'
  band.style.height=Math.min(b.h*.62,b.w*.42)+'px'
  const img=new Image()
  img.src='../cast/'+portrait(side)+'.webp'
  const text=document.createElement('div'),small=document.createElement('small')
  text.textContent=title
  small.textContent=caption
  text.prepend(small)
  band.append(img,text)
  sweep(band,ms,side?-1:1)
  if(!reduced.matches){
   animate(img,[{transform:'translateX('+(side?30:-30)+'%)'},{transform:'none',offset:.36},{transform:'scale(1.06)'}],ms)
   burst({x:b.x+(side?-.1:.1)*b.w,y:b.y},color,ms*.65)
  }
  return band
 }
 function ribbon(title,color,ms){
  const b=board()
  const tag=piece('phaseRibbon',b,color)
  tag.textContent=title
  tag.style.width=b.w+'px'
  sweep(tag,ms)
 }
 async function opening(){
  const b=board(),ms=1200
  const stage=piece('versus',b,gold)
  stage.style.width=b.w+'px'
  stage.style.height=b.h+'px'
  for(const p of [0,1]){
   const pane=document.createElement('div'),img=new Image(),label=document.createElement('strong')
   img.src='../cast/'+portrait(p)+'.webp'
   label.textContent=player(p)
   pane.append(img,label)
   stage.append(pane)
   sweep(pane,ms,p?-1:1)
  }
  const vs=document.createElement('b')
  vs.textContent='VS'
  stage.append(vs)
  sweep(vs,ms)
  burst(b,gold,640)
  await wait(ms)
 }
 async function draw(cards){
  const b=board(),ms=1450
  const n=cards.length,h=Math.min(b.h*.56,b.w/(.82*Math.min(4,n)))
  const spread=Math.min(h*.77,(b.w-h*.75)/Math.max(1,n-1))
  for(const [i,id] of cards.entries()){
   const dx=(i-(n-1)/2)
   const face=piece('purchase',{x:b.x+dx*spread,y:b.y-h*.1+Math.abs(dx)*h*.035},cyan,src(id)||'verso.webp')
   face.style.height=h+'px'
   face.style.rotate=dx*4+'deg'
   if(!reduced.matches)animate(face,[{opacity:0,transform:'perspective(600px) rotateY(90deg) scale(.6)'},{opacity:1,transform:'none',offset:.2},{opacity:1,transform:'none',offset:.86},{opacity:0,transform:'translateY(35%) scale(.5)'}],ms)
  }
  const tag=piece('motionLabel',{x:b.x,y:b.y+h*.57},cyan)
  tag.style.width=b.w+'px'
  tag.textContent=n===1?'Compra · '+name(cards[0]):'Compra · '+n+' cartas'
  sweep(tag,ms)
  await wait(ms)
 }
 function summon(id,p){
  const c=info(id),t=c?.type||0
  const kind=t&0x800000?'Xyz':t&0x4000000?'Link':t&0x2000?'Sincro':t&0x80?'Ritual':t&64?'Fusão':''
  const color=({Xyz:gold,Link:cyan,Sincro:'#75ffb2',Ritual:'#85a7ff',Fusão:'#db89ff'})[kind]||cyan
  return {kind,color,side:p,level:c?.level||0}
 }
 function monsterArt(id,point,size,color,ms,attack=false){
  if(!src(id)||reduced.matches)return
  const art=piece(arts[id]?'signature':'monsterArt',point,color)
  art.style.width=size+'px'
  if(arts[id])illustrate(art,id,ms,attack)
  else{
   const img=new Image()
   img.src=src(id)
   art.append(img)
  }
  animate(art,[{transform:'scale(.28)',opacity:0},{transform:'scale(1)',opacity:1,offset:.3},{transform:'scale(1.06)',opacity:1,offset:.82},{opacity:0,transform:'scale(1.12)'}],ms)
 }
 async function portal(f){
  const b=board(),ms=arts[f.id]?2800:1150
  if(!arts[f.id])b.x+=b.w*(f.side?-.135:.135)
  monsterArt(f.id,b,arts[f.id]?Math.min(b.h,b.w)*.98:Math.min(b.h*.87,b.w*.6),f.color,ms)
  const color=arts[f.id]?.[2]||f.color
  const gate=piece('gateway gate'+f.kind,b,color)
  gate.style.width=Math.min(b.w*.68,b.h*.95)+'px'
  const form={Link:6,Xyz:2,Ritual:3,Sincro:4,Fusão:2}[f.kind]
  for(let i=0;i<form;i++){
   const orbit=document.createElement('i')
   orbit.style.rotate=(360*i/form)+'deg'
   gate.append(orbit)
  }
  if(!reduced.matches){
   animate(gate,[{transform:'scale(.1) rotate(-130deg)',opacity:.2},{transform:'scale(1) rotate(0deg)',opacity:1,offset:.72},{transform:'scale(.2) rotate(40deg)',opacity:0}],ms)
   burst(b,color,ms-260)
  }
  if(!arts[f.id])strip(f.kind+' · '+f.level,player(f.side),f.side,ms).classList.add('summoner')
  await wait(ms)
  gate.remove()
 }
 function chain(center,height,f,ms){
  const b=board()
  const dir=f.side?-1:1
  const offset=Math.min(b.w*.36,height*.65)
  const pos={x:center.x-dir*offset,y:center.y-height*.18}
  const badge=piece('chainSeal',pos,f.color)
  badge.textContent=f.elo
  badge.style.width=Math.min(height*.27,b.w*.17)+'px'
  if(f.previous&&src(f.previous)){
   const prev=piece('previousLink',{x:pos.x,y:center.y+height*.13},f.color,src(f.previous))
   prev.style.height=Math.min(height*.28,b.w*.24)+'px'
   sweep(prev,ms,dir)
  }
  for(let i=0;i<6;i++){
   const link=piece('chainLoop',{x:pos.x+dir*(i+1)*offset/7,y:pos.y+height*.03*i},f.color)
   link.style.width=offset*.22+'px'
   link.style.rotate=(dir*16)+'deg'
   link.style.height=offset*(i%2?.05:.12)+'px'
   sweep(link,ms,dir)
  }
  sweep(badge,ms,dir)
 }
 async function life(f){
  const meter=$(f.p?'#theirLP':'#myLP'),end=f.end??Number(meter.textContent)
  const b=board(),color=f.delta>0?'#7effc4':ruby,ms=760
  const number=piece('pvNumber',b,color)
  number.textContent=(f.delta>0?'+':'−')+Math.abs(f.delta)+' PV'
  sweep(number,ms)
  if(!reduced.matches){
   const start=performance.now()
   let frame
   function roll(now){
    const t=Math.max(0,Math.min(1,(now-start)/580))
    const current=Math.round(end+(f.before-end)*(1-t)**2)
    meter.textContent=current
    meter.parentElement.style.setProperty('--life',Math.max(0,Math.min(current/80,100))+'%')
    if(t<1)frame=requestAnimationFrame(roll)
   }
   frame=requestAnimationFrame(roll)
   try{await wait(ms)}finally{cancelAnimationFrame(frame);roll(start+600)}
  }else{
   meter.textContent=end
   meter.parentElement.style.setProperty('--life',Math.min(end/80,100)+'%')
   await wait(ms)
  }
 }
 function lock(spot,color,ms){
  if(!spot)return
  const ring=piece('lockOn',spot,color)
  ring.style.width=Math.min(spot.w,spot.h)*1.18+'px'
  if(!reduced.matches)animate(ring,[{transform:'rotate(-80deg) scale(1.9)',opacity:0},{transform:'none',opacity:1,offset:.63},{opacity:0}],ms)
 }
 return {monsterArt,strip,ribbon,opening,draw,summon,portal,chain,life,lock}
}
