// Capture old coordinates while the core has advanced but the board still shows the last state.
export function createMotion({M,src,name,slot,effects,attackFX,flash}){
 const $=s=>document.querySelector(s)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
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
 function collect(list,m,text){
  const show=(title,color,id=m.code)=>list.push({title,color,id})
  switch(m.type){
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
   break
  case M.SUMMONING:show('Invocação Normal',gold);break
  case M.SPSUMMONING:if(visible(m))show('Invocação-Especial',blue);break
  case M.FLIPSUMMONING:show('Invocação-Virar',gold);break
  case M.CHAINING:show('Ativação · Elo '+m.chain_size,blue);break
  case M.CHAIN_NEGATED:case M.CHAIN_DISABLED:
   show(m.type===M.CHAIN_NEGATED?'Ativação negada':'Efeito negado',red,effects[m.chain_size]?.code);break
  case M.CHAIN_SOLVING:show('Resolvendo · Elo '+m.chain_size,violet,effects[m.chain_size]?.code);break
  case M.CHAIN_SOLVED:if(text.includes('banidas do Extra'))list.push({text,ms:1500});break
  case M.ATTACK:list.push({attack:m});break
  case M.POS_CHANGE:list.push({flight:true,start:spot(m),from:{...m,position:m.prev_position},to:m,id:m.code});break
  case M.SHUFFLE_DECK:list.push({shuffle:{controller:m.player,location:1}});break
  case M.DAMAGE:case M.RECOVER:case M.PAY_LPCOST:list.push({text,ms:650});break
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
 async function reveal({title,id,color}){
  const board=box($('main section')),height=Math.min(board.h*.68,board.w*.74)
  const center={x:board.x,y:board.y-height*.09}
  const still=reduced.matches
  const duration=title.startsWith('Resolvendo')?1200:1600
  const enter=200/duration,leave=1-180/duration
  const shade=piece('shadeFX',center,color)
  shade.style.cssText+=';width:210vw;height:210vh;background:radial-gradient(closest-side,#040924b8,#02071288)'
  const dial=piece('sigillum',center,color)
  dial.style.width=height*1.6+'px'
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
  await wait(duration)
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
    if(f.flight){
     const batch=[f]
     while(frames[i+1]?.flight)batch.push(frames[++i])
     await fly(batch)
    }else if(f.title)await reveal(f)
    else if(f.attack){attackFX(f.attack);await wait(810)}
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
