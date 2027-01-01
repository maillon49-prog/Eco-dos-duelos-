import {scenes,declaration,actionScene} from "./scenes.js?v=22"
import {cinema} from './cinema.js?v=22'
// Capture old coordinates while the core has advanced but the board still shows the last state.
export function createMotion({M,src,name,slot,effects,attackFX,flash,info}){
 const $=s=>document.querySelector(s)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const seen=new Set()
 const layer=document.createElement('div')
 layer.id='duelMotion'
 document.body.append(layer)
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const blue='#46eaff',gold='#ffcb54',red='#ff5368',violet='#bb75ff'
 function box(el){
  if(!el)return null
  const r=el.getBoundingClientRect()
  return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,el}
 }
 function spot(c){
  const {controller:p,location:l,sequence:i}=c
  if(l===2&&p)return box($('#otherHand'))
  if(l===2&&i<0)return box([...document.querySelectorAll('#hand .slot')].at(i))
  if(l&128)return box(slot({...c,location:l&127}))
  return box(slot(c)||$('[data-pile="'+p+'-'+l+'"] .stack')||(l===2?$('#hand'):null))
 }
 function visible(c){
  if(c.location===2)return !c.controller
  if(c.location===1||c.location&128)return false
  return c.location===16||Boolean(c.position&5)
 }
 const defense=c=>c.location===4&&Boolean(c.position&12)
 // Freeze the card and its label together, without sending a game command.
 function displayCard(ms){
  return new Promise(resolve=>{
   const button=document.createElement('button')
   button.className='holdCard'
   button.textContent='Ⅱ  Pausar'
   layer.append(button)
   let timer,paused=false
   const finish=()=>{button.remove();resolve()}
   button.onclick=()=>{
    if(paused)return finish()
    clearTimeout(timer)
    paused=true
    for(const animation of layer.getAnimations({subtree:true})){
     animation.pause()
     animation.currentTime=ms*.48
    }
    button.textContent='Continuar ▶'
   }
   timer=setTimeout(finish,ms)
  })
 }
 const fx=cinema({piece,box,animate,burst,wait,src,name,reduced,info,displayCard})
 let started=false,side=0
 const phases={1:'Fase de Compra',2:'Fase de Apoio',4:'Fase Principal 1',8:'Fase de Batalha',256:'Fase Principal 2',512:'Fase Final'}
 function collect(list,m,text){
  const show=(title,color,id=m.code)=>list.push({title,color,id})
  switch(m.type){
  case M.NEW_TURN:
   side=m.player
   list.push({band:side?'Turno do rival':'Seu turno',caption:text,side,ms:780})
   started=true
   break
  case M.NEW_PHASE:
   if(phases[m.phase])list.push({ribbon:phases[m.phase],color:side?red:blue,ms:410})
   break
  case M.WIN:
   list.push({band:['Vitória','Derrota','Empate'][m.player]||'Empate',caption:'Fim do duelo',side:m.player===1?1:0,ms:1550,outcome:true})
   break
  case M.BECOME_TARGET:list.push({targets:m.cards});break
  case M.ATTACK_DISABLED:list.push({ribbon:'Ataque negado',color:red,ms:850});break
  case M.MOVE:{
   const {from,to,card:id,reason}=m
   if(!from.location||!to.location)break
   const destroyed=Boolean(reason&1)
   const known=visible(from)||visible(to)
   if(destroyed&&known)show('Destruída',red,id)
   list.push({start:spot(from),from,to,id,flight:true,destroyed})
   break
  }
  case M.DRAW:

   m.drawn.forEach(({code},i)=>{
    const from={controller:m.player,location:1}
    list.push({flight:true,from,start:spot(from),to:{controller:m.player,location:2,sequence:i-m.drawn.length},id:code})
   })
   if(started&&!m.player&&m.drawn.length)list.push({purchase:m.drawn.map(c=>c.code)})
   break
  case M.SUMMONING:if(visible(m))show('Invocação Normal',gold);break
  case M.SPSUMMONING:if(visible(m)){
   const fxType=fx.summon(m.code,m.controller)
   const special=fxType.kind
   const title=special?'Invocação'+(special==='Ritual'?' por ':' ')+special:'Invocação-Especial'
   list.push({...fxType,title,id:m.code})
  }break
  case M.FLIPSUMMONING:show('Invocação-Virar',gold);break
  case M.CHAINING:{
   const t=info(m.code)?.type||0
   list.push({activation:true,title:'Ativação · Elo '+m.chain_size,color:t&4?'#ff76cc':t&2?'#46ffca':gold,id:m.code,side:m.controller,elo:m.chain_size,previous:effects[m.chain_size-1]?.code})
   break
  }
  case M.CHAIN_NEGATED:case M.CHAIN_DISABLED:
   show(m.type===M.CHAIN_NEGATED?'Ativação negada':'Efeito negado',red,effects[m.chain_size]?.code);break
  case M.CHAIN_SOLVING:
   list.push({title:'Resolvendo · Elo '+m.chain_size,color:violet,id:effects[m.chain_size]?.code,side:effects[m.chain_size]?.player,elo:m.chain_size,previous:effects[m.chain_size-1]?.code})
   break
  case M.CHAIN_SOLVED:if(text.includes('banidas do Extra'))list.push({text,ms:1500});break
  case M.ATTACK:list.push({attack:m,id:slot(m.card)?.dataset.publicId});break
  case M.POS_CHANGE:list.push({flight:true,start:spot(m),from:{...m,position:m.prev_position},to:m,id:m.code});break
  case M.SHUFFLE_DECK:list.push({shuffle:{controller:m.player,location:1}});break
  case M.DAMAGE:case M.RECOVER:case M.PAY_LPCOST:list.push({life:true,p:m.player,before:Number($(m.player?'#theirLP':'#myLP').textContent),delta:m.amount*(m.type===M.RECOVER?1:-1)});break
  }
 }
 function piece(kind,point,color,url){
  const node=document.createElement(url?'img':'div')
  node.className=kind
  if(url)node.src=url
  node.style.cssText='left:'+point.x+'px;top:'+point.y+'px;--aura:'+color
  layer.append(node)
  return node
 }
 function animate(el,frames,duration,delay=0){
  el.animate(frames,{duration,delay,fill:'both',easing:'ease-in-out'})
 }
 function burst(point,color,delay){
  if(reduced.matches)return
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8,d=28+(j%3)*12
   const shard=piece('shard',point,color)
   animate(shard,[{opacity:0},{opacity:1,offset:.15},{opacity:0,transform:'translate('+Math.cos(a)*d+'px,'+Math.sin(a)*d+'px) rotate('+j*70+'deg)'}],320,delay)
  }
 }
 async function reveal(f){
  const {title,id,color}=f
  const actor=f.side?$("#rival").textContent.toLowerCase():"hero"
  if(f.activation&&scenes[id])await actionScene(layer,id,"effect",$(f.side?"#rival":"#me").textContent,actor,f.elo)
  if(f.kind&&scenes[id]?.[0]===actor&&!seen.has(id)){
   seen.add(id)
   await declaration(layer,id,actor,$(f.side?"#rival":"#me").textContent)
  }else if(f.kind&&!reduced.matches){await fx.portal(f);layer.replaceChildren()}
  const board=box($('main section')),height=Math.min(board.h*.68,board.w*.74)
  const center={x:board.x,y:board.y-height*.09}
  const still=reduced.matches
  const duration=title.startsWith('Resolvendo')?1750:2250
  const enter=200/duration,leave=1-180/duration
  const shade=piece('shadeFX',center,color)
  shade.style.cssText+=';width:210vw;height:210vh;background:radial-gradient(closest-side,#040924b8,#02071288)'
  const dial=piece('sigillum',center,color)
  dial.style.width=height*1.6+'px'
  if(f.elo)fx.chain(center,height,f,duration)
  const card=piece('reveal',center,color,src(id)||'verso.webp')
  card.style.height=height+'px'
  const label=piece('motionLabel',{x:center.x,y:center.y+height*.62},color)
  label.style.width=board.w+'px'
  label.textContent=title
  const sub=document.createElement('small')
  sub.textContent=name(id)
  label.append(sub)
  const fade=[{opacity:0},{opacity:1,offset:enter},{opacity:1,offset:leave},{opacity:0}]
  for(const item of [shade,label])animate(item,fade,duration)
  animate(dial,still?fade:[{opacity:0,transform:'scale(.5)'},{opacity:1,offset:.28},{opacity:0,transform:'rotate(75deg) scale(1.2)'}],duration)
  animate(card,still?fade:[{opacity:0,transform:'perspective(500px) rotateY(-58deg) scale(.46)'},{opacity:1,transform:'scale(1)',offset:enter},{opacity:1,transform:'scale(1)',offset:leave},{opacity:0,transform:'scale(.86)',filter:'brightness(2)'}],duration)
  if(/negad[ao]/.test(title)){
   for(const angle of [45,-45]){
    const line=piece('negation',center,red)
    line.style.width=height*.78+'px'
    line.style.rotate=angle+'deg'
    if(!still)animate(line,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],200,380)
   }
  }
  if(title==='Destruída'&&!still){
   // Split the enlarged image into shards before it travels to its destination.
   card.animate([{opacity:1},{opacity:0}],{delay:duration-300,duration:70,fill:'forwards'})
   for(let j=0;j<12;j++){
    const angle=j*Math.PI/6
    const edge=a=>(50+80*Math.cos(a))+'% '+(50+80*Math.sin(a))+'%'
    const fragment=piece('reveal',center,red,card.src)
    fragment.style.height=height+'px'
    fragment.style.clipPath='polygon(50% 50%,'+edge(angle)+','+edge(angle+Math.PI/6)+')'
    animate(fragment,[{opacity:1,filter:'brightness(1.8)'},{opacity:0,transform:'translate('+Math.cos(angle)*65+'px,'+Math.sin(angle)*65+'px) rotate('+((j%3-1)*30)+'deg)'}],290,duration-290)
   }
  }
  burst(center,color,duration-320)
  await displayCard(duration)
 }
 async function fly(group){
  const hidden=new Set()
  let end=0
  try{
   group.forEach(({start:a,to,from,id,destroyed},i)=>{
    if(to.location===2&&!to.controller){
     spot(to)?.el.scrollIntoView({inline:'nearest',block:'nearest'})
    }
    const b=spot(to)
    if(!a||!b)return
    const delay=Math.min(i*65,300),color=destroyed?red:to.location===32?violet:blue
    const ms=group.length>1?350:430
    end=Math.max(end,delay+ms)
    if(b.el.matches('.slot')&&!reduced.matches){
     hidden.add(b.el)
     b.el.style.visibility='hidden'
    }
    if(reduced.matches){
     b.el.animate([{filter:'brightness(1.7)'},{filter:'none'}],{duration:180})
     return
    }
    const face=src(id)||'verso.webp'
    const first=visible(from)?face:'verso.webp',last=visible(to)?face:'verso.webp'
    const size=r=>Math.max(24,Math.min(r.h,r.w/.686,innerHeight*.2))
    const dx=b.x-a.x,dy=b.y-a.y
    const lift=Math.min(50,innerHeight*.09)
    const mid='translate('+dx*.5+'px,'+(dy*.5-lift)+'px) scale(1.3)'
    const initial='rotate('+(defense(from)?90:0)+'deg) scale('+size(a)/size(b)+')'
    const final='translate('+dx+'px,'+dy+'px) rotate('+(defense(to)?90:0)+'deg)'
    const card=url=>{
     const el=piece('flying',a,color,url)
     el.style.height=size(b)+'px'
     return el
    }
    if(first===last){
     animate(card(first),[{transform:initial},{transform:mid},{transform:final}],ms,delay)
    }else{
     animate(card(first),[{transform:initial,opacity:1},{transform:mid+' rotateY(90deg)',opacity:1,offset:.5},{opacity:0,offset:.501},{opacity:0}],ms,delay)
     animate(card(last),[{opacity:0},{opacity:0,offset:.499},{transform:mid+' rotateY(-90deg)',opacity:1,offset:.5},{transform:final,opacity:1}],ms,delay)
    }
    if(to.location===32||to.location===16||to.location===64)fx.lock(b,to.location===32?violet:gold,ms+delay)
    if(destroyed||to.location===4||to.location===8)burst(b,color,delay+ms-170)
   })
   if(end)await wait(reduced.matches?180:end+40)
  }finally{for(const el of hidden)el.style.visibility=''}
 }
 async function play(frames){
  const main=$('main')
  main.inert=true
  try{
   for(let i=0;i<frames.length;i++){
    const f=frames[i]
    if(f.opening)await fx.opening()
    else if(f.band){fx.strip(f.band,f.caption,f.side,f.ms,f.outcome);await wait(f.ms)}
    else if(f.ribbon){fx.ribbon(f.ribbon,f.color,f.ms);await wait(f.ms)}
    else if(f.targets){for(const t of f.targets)fx.lock(spot(t),gold,420);await wait(420)}
    else if(f.purchase)await fx.draw(f.purchase)
    else if(f.life)await fx.life(f)
    else if(f.flight){
     const batch=[f]
     while(frames[i+1]?.flight)batch.push(frames[++i])
     await fly(batch)
    }else if(f.title)await reveal(f)
    else if(f.attack){
     const p=f.attack.card.controller
     if(scenes[f.id])await actionScene(layer,f.id,"attack",$(p?"#rival":"#me").textContent,p?$("#rival").textContent.toLowerCase():"hero")
     fx.strip(f.attack.target?'Atacar!':'Ataque direto!',$(p?'#rival':'#me').textContent,p,610)
     await wait(610)
     const from=spot(f.attack.card)
     if(from&&!reduced.matches)animate(from.el,[{transform:'none'},{transform:'translateY('+(p?15:-15)+'%) scale(1.15)'},{transform:'none'}],450)
     if(f.id&&from&&!scenes[f.id]){
      const board=box($('main section'))
      fx.monsterArt(Number(f.id),{x:from.x,y:from.y+(p?1:-1)*board.h*.08},Math.min(board.h*.49,board.w*.49),p?red:blue,650)
     }
     attackFX(f.attack);await wait(810)
    }
    else if(f.shuffle){
     const pile=spot(f.shuffle)
     if(pile&&!reduced.matches){
      pile.el.animate([{transform:'none'},{transform:'translateX(35%) rotate(12deg)'},{transform:'none'}],{duration:160,iterations:2})
      await wait(320)
     }
    }else{flash(f.text,f.ms);await wait(f.ms)}
    layer.replaceChildren()
   }
  }catch(error){console.warn('Animação ignorada',error)}
  finally{layer.replaceChildren();main.inert=false}
 }
 return {collect,play}
}
