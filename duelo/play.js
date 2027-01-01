import createCore,{OcgDuelMode,OcgMessageType as M,OcgResponseType as R} from './vendor/index.js'
import {createMotion} from './motion.js?v=20'
const $=s=>document.querySelector(s)
const sky=new URLSearchParams(location.search).get('rival')==='selene'
const rival=sky?'Selene':'Kael', names=['Você',rival]
$('#rival').textContent=rival
$('#portrait').src='../cast/avatar-'+rival.toLowerCase()+'.webp'
$('#portrait').alt=rival
function leave(){
 if(window.frameElement?.id==='arenaFrame')parent.leaveArena()
 else location.href='../'
}
try{$('#me').textContent=JSON.parse(localStorage.aion1).name}catch{}
const rules={startingLP:8000,startingDrawCount:5,drawCountPerTurn:1}
const query=(controller,location)=>lib.duelQueryLocation(h,{controller,location,flags:0x303})
const token={27204312:'Ficha de Ser Primitivo',52340445:'Ficha de Força Celeste - Ás'}
const imageId=id=>({18144506:18144507,19230407:19230408}[id]||id)
const name=id=>labels[imageId(id)]||token[id]||'Carta oculta'
const src=id=>art.get(name(id))
const log=[],used=new Set(),chains=[],effects=[]
const POT=49238328
let resolving=0
let cards,lib,h,actor=0,turn=0,phase=0,focus,waiting,attempts=0,hint='',steps=0
// Command handles stay off the board. The current prompt and the cards share them.
const moves=document.createElement('div')
function button(container,text,fn,cls=''){
 const el=document.createElement('button')
 el.textContent=text; el.className=cls; el.onclick=fn
 container.append(el)
 return el
}
function inspect(id){
 const c=cards[id]
 if(!c)return
 focus=id
 $('#title').textContent=name(id)
 $('#stats').textContent=c.type&1?((c.type&0x4000000?'Link ':c.type&0x800000?'Classe ':'★ ')+c.level+'   ATK '+c.attack+(c.type&0x4000000?'':'   DEF '+c.defense)):c.type&2?'Magia':'Armadilha'
 $('#effect').textContent=c.desc
 $('#info').scrollTop=0
 $('#photo').hidden=!src(id)
 if(src(id))$('#photo').src=src(id)
}
function popup(){
 const box=$('#content')
 box.replaceChildren()
 $('dialog').showModal()
 return box
}
$('#zoom').onclick=()=>{
 if(!src(focus))return
 const pic=new Image()
 pic.src=src(focus);pic.onclick=()=>$('dialog').close()
 const text=document.createElement('p')
 text.textContent=name(focus)+'\n'+cards[focus].desc
 pic.style.maxHeight='54dvh'
 popup().append(pic,text)
}
$('#menu').onclick=()=>{
 const box=popup()
 const full=button(box,'Tela cheia',()=>{})
 full.dataset.full=''
 screenMode.sync()
 const song=button(box,aionMusic.label,()=>{aionMusic.toggle();song.textContent=aionMusic.label})
 button(box,'Artes das cartas',()=>{
  const gallery=document.createElement('iframe')
  gallery.title='Artes das cartas'
  gallery.src='galeria.html?v=20'
  gallery.style.cssText='width:min(82vw,550px);height:70dvh;border:0'
  box.replaceChildren(gallery)
  $('dialog').addEventListener('close',()=>gallery.remove(),{once:true})
 })
 button(box,'Novo duelo',()=>location.reload())
 button(box,'Enfrentar '+(sky?'Kael':'Selene'),()=>location.search=sky?'?rival=kael':'?rival=selene')
 button(box,'Voltar a Aion',leave)
 const p=document.createElement('p')
 p.textContent=['Histórico do duelo',...log.slice().reverse()].join('\n')
 box.append(p)
}
// The same passcode can be in multiple zones or copies. Commands belong to a slot.
const address=c=>[c.controller,c.location,c.sequence].join('-')
const slot=c=>document.querySelector('[data-slot="'+address(c)+'"]')
const commands=()=>[...moves.children].filter(b=>b.card)
const actions=c=>commands().filter(b=>address(b.card)===address(c))
let tray=document.createElement('div'),saved=null
const bubble=document.createElement('div'),resume=$('#resume')
tray.id='tray';bubble.id='bubble'
$('main').append(tray)
document.body.append(bubble)
function clearPanels(){
 bubble.replaceChildren()
 tray.replaceChildren()
 tray.className=''
}
function resetPanels(){
 $('#fieldPick')?.remove()
 clearPanels()
 saved=null
 resume.hidden=true
}
function viewTable(){
 bubble.replaceChildren()
 if(!tray.children.length||tray.classList.contains('finished'))return
 if(saved){clearPanels();resume.hidden=false;return}
 saved={panel:tray,scroll:tray.querySelector('.strip')?.scrollLeft||0,code:focus}
 tray=document.createElement('div')
 tray.id='tray'
 saved.panel.replaceWith(tray)
 resume.hidden=false
}
resume.onclick=()=>{
 if(!saved)return
 bubble.replaceChildren()
 tray.replaceWith(saved.panel)
 tray=saved.panel
 const row=tray.querySelector('.strip')
 if(row)row.scrollLeft=saved.scroll
 if(saved.code)inspect(saved.code)
 saved=null
 resume.hidden=true
}
function decision(title,buttons,final=false){
 clearPanels()
 tray.className=final?'decision finished':'decision'
 const heading=document.createElement('strong')
 heading.textContent=title
 tray.append(heading)
 for(const b of buttons){
  const action=button(tray,b.textContent,()=>b.click(),'answer')
  const img=b.querySelector('img')
  if(img)action.prepend(img.cloneNode())
 }
 if(!final)button(tray,'Ver mesa',viewTable,'peek')
}
function enablePhases(){
 const codes={'Batalha ▶':'Bat','Principal 2':'P2','Encerrar turno':'Fim'}
 const phases=[...document.querySelectorAll('#phases b')]
 for(const b of moves.children){
  const phase=phases.find(el=>el.textContent===codes[b.textContent])
  if(!phase)continue
  const go=document.createElement('button')
  go.textContent=phase.textContent
  go.className='advance'
  go.title=b.textContent
  go.setAttribute('aria-label',b.textContent)
  go.onclick=()=>b.click()
  phase.replaceWith(go)
 }
 const hidden=commands().filter(b=>!slot(b.card)&&!$('[data-pile="'+b.card.controller+'-'+b.card.location+'"]:enabled'))
 if(hidden.length)decision('Ações disponíveis', [...moves.children])
}
function chooseZones(places,count,type){
 const picked=new Map()
 const notice=$('#notice')
 function update(){
  notice.textContent=count===1?'Toque em uma zona iluminada':'Escolha as zonas · '+picked.size+' / '+count
  $('#turn').textContent=count===1?'Escolha a zona':'Zonas '+picked.size+'/'+count
 }
 update()
 for(const place of places){
  const {player,location,sequence}=place
  const extra=location===4&&sequence>=5
  const el=slot({controller:player,location,sequence})||
   (extra&&slot({controller:1-player,location,sequence:11-sequence}))
  if(!el)continue
  el.disabled=false
  el.classList.add('targetZone')
  el.setAttribute('aria-label',(player?'Rival · ':'')+(extra?'Extra ':location===4?'Monstro ':sequence===5?'Campo ':'Magia/Armadilha ')+(sequence+1))
  el.onclick=()=>{
   if(picked.has(el))picked.delete(el)
   else picked.set(el,place)
   el.classList.toggle('picked',picked.has(el))
   update()
   if(picked.size===count)respond({type,places:[...picked.values()]})
  }
 }
}
document.addEventListener('pointerdown',e=>{
 if(!bubble.contains(e.target))bubble.replaceChildren()
})
window.addEventListener('resize',()=>bubble.replaceChildren())
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('dialog').open){
  if(bubble.children.length)bubble.replaceChildren()
  else if(tray.children.length)viewTable()
  else if(saved)resume.click()
 }
})
function markAvailable(){
 for(const b of commands()){
  const c=b.card
  const el=slot(c)||$('[data-pile="'+c.controller+'-'+c.location+'"]')
  if(!el)continue
  el.classList.add('ready')
  if(/^Atacar/.test(b.textContent))el.classList.add('strike')
  else if(/^Ativar/.test(b.textContent)||waiting.type===M.SELECT_EFFECTYN)el.classList.add('effect')
 }
}
function menuFor(el,c){
 bubble.replaceChildren()
 if(c.code)inspect(c.code)
 const list=actions(c)
 if(!list.length)return
 if(tray.children.length&&!el.closest('#tray'))viewTable()
 const title=document.createElement('strong')
 title.textContent=name(c.code)
 bubble.append(title)
 for(const b of list){
  const text=b.textContent.replace(' · '+name(c.code),'').replace(/^Especial/,'Invocação-Especial')
  button(bubble,text,()=>b.click(),'action')
 }
 if(src(c.code))button(bubble,'Ver detalhes',()=>{bubble.replaceChildren();$('#zoom').click()})
 button(bubble,'Fechar',()=>bubble.replaceChildren(),'cancel')
 const r=el.getBoundingClientRect()
 const x=r.left+r.width/2-bubble.offsetWidth/2
 const y=r.top-bubble.offsetHeight-6
 bubble.style.left=Math.max(5,Math.min(x,innerWidth-bubble.offsetWidth-5))+'px'
 bubble.style.top=Math.max(5,y>4?y:Math.min(r.bottom+5,innerHeight-bubble.offsetHeight-5))+'px'
}
function strip(title,entries,select){
 clearPanels()
 const top=document.createElement('div'),row=document.createElement('div'),foot=document.createElement('div')
 top.className='trayTitle';row.className='strip';foot.className='trayFoot'
 const heading=document.createElement('strong')
 heading.textContent=title+'  ·  '+entries.length
 top.append(heading)
 button(top,'Ver mesa',viewTable)
 tray.append(top,row,foot)
 for(const entry of entries){
  const {c,caption,enabled}=entry
  const el=button(row,'',()=>{if(c.code)inspect(c.code);select(entry,el)},'candidate')
  el.title=name(c.code)
  if(enabled)el.classList.add('ready')
  const img=new Image()
  if(src(c.code))img.src=src(c.code)
  else {img.src='verso.webp';img.className='veiled'}
  img.alt=name(c.code)
  const text=document.createElement('span'),stats=document.createElement('small'),zone=document.createElement('small')
  text.textContent=name(c.code)
  zone.textContent=caption
  const v=cards[c.code]
  stats.textContent=!v?'?':v.type&1?(v.type&0x4000000?'L':v.type&0x800000?'◆':'★')+v.level+'  '+v.attack+(v.type&0x4000000?'':' / '+v.defense):v.type&2?'Magia':'Armadilha'
  el.append(zone,img,text,stats)
  entry.el=el
 }
 return foot
}
// Core responses use indices. Never send the identity of a private target to UI controls.
function targetForDisplay(c){
 if(c.controller!==1)return c
 const l=c.location
 if(l===2||l===1)return {...c,code:0}
 if([4,8,32,64].includes(l)){
  const current=query(1,l)[c.sequence]
  if(!current||!(current.position&5)||(c.position&10))return {...c,code:0}
 }
 return c
}
function onField(title,items,controls,multi){
 if(!items.length||items.some(b=>![4,8].includes(b.card.location)))return false
 const zones=items.map(b=>slot(b.card))
 if(zones.some(el=>!el||el.disabled)||new Set(zones).size!==items.length)return false
 const bar=document.createElement('div')
 bar.id='fieldPick'
 const label=document.createElement('strong')
 label.textContent=title==='Destruir'?'Toque na carta para destruir':title
 bar.append(label)
 $('header').append(bar)
 const buttons=controls.map(b=>button(bar,b.textContent,()=>b.click()))
 function sync(){
  controls.forEach((b,i)=>{
   buttons[i].disabled=b.disabled
   buttons[i].textContent=b.textContent
  })
  items.forEach((b,i)=>{
   const chosen=b.classList.contains('match')||b.textContent.startsWith('Remover ')
   zones[i].classList.toggle('marked',chosen)
   zones[i].setAttribute('aria-pressed',String(chosen))
  })
 }
 zones.forEach((el,i)=>{
  const b=items[i]
  el.classList.add('fieldTarget')
  el.setAttribute('aria-label',b.textContent)
  el.onclick=()=>{
   if(!bar.isConnected)return
   b.click()
   if(multi)sync()
  }
 })
 sync()
 return true
}
function selection(title,items,multi){
 const controls=[...moves.children].filter(b=>!b.card)
 if(onField(title,items,controls,multi))return
 const entries=items.map(b=>{
  const c=b.card
  const zone=c.location&128?'Matéria Xyz':({1:'Deck',2:'Mão',4:'Monstro',8:'Magia',16:'Cemitério',32:'Banida',64:'Extra'})[c.location]||'Carta'
  const index=[2,4,8].includes(c.location)?' '+(c.sequence+1):''
  return {b,c,caption:(c.controller?'Rival · ':'')+zone+index+(b.textContent.startsWith('Remover ')?' −':'')}
 })
 function open(){
  let selected
  const foot=strip(title,entries,({b},el)=>{
   if(multi){
    b.click()
    sync()
   }else{
    selected=b
    for(const item of entries)item.el.classList.toggle('chosen',item.el===el)
    ok.disabled=false
    ok.textContent=b.textContent.startsWith('Remover ')?'Remover':'Confirmar'
   }
  })
  const confirm=multi?controls[0]:null
  const sync=()=>{
   for(const item of entries)item.el.classList.toggle('chosen',item.b.classList.contains('match'))
   ok.disabled=confirm.disabled;ok.textContent=confirm.textContent
  }
  for(const b of controls)if(b!==confirm)button(foot,b.textContent,()=>b.click())
  const ok=button(foot,'Confirmar',()=>{(confirm||selected)?.click()},'gold')
  ok.disabled=true
  if(multi)sync()
 }
 open()
}
function tile(row,c,p,location,sequence){
 // OCGCore also uses position masks 5 and 10 for spells. Only monsters rotate.
 const down=Boolean(c?.position&10)
 const id=p&&down?0:c?.code
 const el=button(row,'',()=>menuFor(el,{code:id,controller:p,location,sequence}),'slot')
 el.dataset.slot=address({controller:p,location,sequence})
 if(!c){el.disabled=true;return el}
 el.title=name(id)
 if(location===4&&!down&&id)el.dataset.publicId=id
 if(down||!id)el.classList.add('back')
 else if(src(id)){
  const img=new Image()
  img.alt=name(id);img.src=src(id);el.append(img)
 }else el.textContent='Ficha'
 if(location===4&&(c.position===4||c.position===8))el.classList.add('def')
 return el
}
function pile(row,p,loc,label,count){
 const el=button(row,label+' '+count,()=>{
  if(tray.classList.contains('finished'))return
  if(tray.children.length)viewTable()
  resume.hidden=true
  const entries=[]
  query(p,loc).forEach((item,sequence)=>{
   if(!item||p&&(item.position&10))return
   const c={code:item.code,controller:p,location:loc,sequence}
   const enabled=actions(c).length>0
   entries.push({c,enabled,caption:enabled?'Disponível':label})
  })
  entries.reverse().sort((a,b)=>Number(b.enabled)-Number(a.enabled))
  const foot=strip(({64:'Deck Adicional',16:'Cemitério',32:'Banidas'})[loc],entries,({c},card)=>{
   for(const e of entries)e.el.classList.toggle('chosen',card===e.el)
   menuFor(card,c)
  })
  foot.textContent=entries.some(e=>e.enabled)?'Toque em uma carta iluminada para jogar':'Toque em uma carta para ler o efeito'
 },'pile')
 el.dataset.pile=p+'-'+loc
 const face=count&&(loc===16||loc===32)?query(p,loc).at(-1):null
 const visible=face&&!(face.position&10)
 const pic=visible?src(face.code):null
 const stack=document.createElement('i')
 stack.className='stack'
 if(count){
  stack.style.backgroundImage=pic?'url("'+pic+'")':'url(verso.webp)'
  stack.classList.add(count>1?'many':'single')
 }
 const badge=document.createElement('span')
 badge.textContent=el.textContent
 el.replaceChildren(stack,badge)
 el.title=({1:'Deck',64:'Deck Adicional',16:'Cemitério',32:'Banidas'})[loc]+' · '+count+(visible?' · '+name(face.code):'')
 el.disabled=!count||loc===1||p&&loc===64
}
function monster(row,c,p,i){
 const el=tile(row,c,p,4,i)
 if(c&&!(c.position&10)){
  const stat=document.createElement('small')
  stat.textContent=c.attack+'/'+(cards[c.code]?.type&0x4000000?'L':c.defense)
  el.append(stat)
 }
 return el
}
function render(frames=[]){
 resetPanels()
 const f=lib.duelQueryField(h)
 $('#turn').textContent=turn?'T'+turn+' · '+names[actor]:'Duelo'
 for(const p of [0,1]){
  const side=$(p?'#enemy':'#player'),q=f.players[p]
  // The wire format is uint32, but damage can leave a negative signed balance.
  const life=Math.max(0,q.lp|0)
  const value=$(p?'#theirLP':'#myLP')
  const changes=frames.filter(f=>f.life&&f.p===p)
  if(changes.length){
   let previous=Number(value.textContent)
   for(const event of changes){
    event.before=previous
    event.end=event===changes.at(-1)?life:Math.max(0,previous+event.delta)
    previous=event.end
   }
  }else{
   value.textContent=life
   value.parentElement.style.setProperty('--life',Math.min(100,life/80)+'%')
  }
  const meter=value.parentElement
  meter.classList.toggle('current',p===actor)
  side.replaceChildren()
  const monsters=query(p,4),spells=query(p,8)
  for(const magic of [false,true]){
   const row=document.createElement('div')
   row.className='row';side.append(row)
   const extra=document.createElement('div')
   row.append(extra)
   if(magic)pile(extra,p,64,'Extra',q.extra_size)
   else{
    const field=tile(extra,spells[5],p,8,5)
    field.classList.add('fieldSpell')
    if(!spells[5])field.setAttribute('aria-label','Zona de Campo')
    const banned=document.createElement('div')
    banned.className='outpile'
    side.append(banned)
    pile(banned,p,32,'Ban.',query(p,32).length)
   }
   for(let i=0;i<5;i++){
    if(magic)tile(row,spells[i],p,8,i)
    else monster(row,monsters[i],p,i)
   }
   const end=document.createElement('div')
   row.append(end)
   if(magic){
    pile(end,p,1,'Deck',q.deck_size)
    if(p){
     const hand=document.createElement('span')
     hand.id='otherHand'
     hand.textContent='Mão '+q.hand_size
     end.append(hand)
    }
   }else pile(end,p,16,'Cem.',query(p,16).length)
  }
 }
 const bar=$('#phases')
 bar.replaceChildren()
 const mine=query(0,4),theirs=query(1,4)
 // Each physical zone is 5 for one duelist and 6 for the other.
 const shared=$('#shared')
 shared.replaceChildren()
 for(const i of [5,6]){
  const other=theirs[11-i]
  const el=monster(shared,mine[i]||other,other?1:0,other?11-i:i)
  if(!mine[i]&&!other)el.setAttribute('aria-label','Zona de Monstro Extra '+(i===5?'esquerda':'direita'))
 }
 for(const [n,text] of ['Com','Apo','P1','Bat','P2','Fim'].entries()){
  const item=document.createElement('b')
  item.title=['Fase de Compra','Fase de Apoio','Fase Principal 1','Fase de Batalha','Fase Principal 2','Fase Final'][n]
  item.setAttribute('aria-label',item.title)
  item.textContent=text
  if([1,2,4,248,256,512][n]&phase)item.className='active'
  bar.append(item)
 }
 const hand=$('#hand')
 hand.replaceChildren()
 for(const [i,c] of query(0,2).entries()){
  if(!focus)inspect(c.code)
  tile(hand,{code:c.code},0,2,i)
 }
}
// FX
// Draw from the actual monster slot to the selected target, or to LP on direct attacks.
function attackFX(m){
 const from=slot(m.card),to=m.target?slot(m.target):$(m.card.controller?'#myLP':'#theirLP')
 if(!from||!to)return flash(log.at(-1))
 const center=el=>{
  const r=el.getBoundingClientRect()
  return [r.left+r.width/2,r.top+r.height/2]
 }
 const [x,y]=center(from),[tx,ty]=center(to)
 const distance=Math.hypot(tx-x,ty-y),angle=Math.atan2(ty-y,tx-x)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const tint=m.card.controller?'#ff4168':'#31dfff'
 const layer=document.createElement('div')
 layer.id='attackFX'
 layer.style.setProperty('--beam',tint)
 document.body.append(layer)
 const piece=(kind,px,py)=>{
  const el=document.createElement('i')
  el.className=kind
  el.style.left=px+'px';el.style.top=py+'px'
  layer.append(el)
  return el
 }
 const ring=(px,py,delay)=>{
  const el=piece('ring',px,py)
  el.animate([{opacity:1,transform:'scale(.1)'},{opacity:0,transform:'scale(1.3)'}],{duration:360,delay,fill:'forwards',easing:'ease-out'})
 }
 if(!reduced){
  ring(x,y,0)
  const ray=piece('ray',x,y)
  ray.style.width=distance+'px'
  ray.style.rotate=angle+'rad'
  ray.animate([{transform:'scaleX(0)',opacity:0},{transform:'scaleX(1)',opacity:1,offset:.6},{transform:'scaleX(1) scaleY(.15)',opacity:0}],{delay:90,duration:540,fill:'both',easing:'ease-in-out'})
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,d=38+i%4*11
   const spark=piece('spark',tx,ty)
   spark.style.rotate=a+'rad'
   spark.animate([{transform:'translateX(0)',opacity:1},{transform:'translateX('+d+'px) scaleX(.1)',opacity:0}],{delay:360,duration:310+i%3*48,easing:'ease-out',fill:'forwards'})
  }
  ring(tx,ty,365)
 }
 to.animate([{filter:'brightness(1)'},{filter:'brightness(3) drop-shadow(0 0 9px '+tint+')'},{filter:'brightness(1)'}],{duration:330,delay:reduced?0:380})
 setTimeout(()=>layer.remove(),820)
}
function flash(str,duration=780){
 const banner=$('#banner')
 banner.textContent=str
 banner.animate([{opacity:0,transform:'scale(.88)'},{opacity:1,offset:.16},{opacity:1,offset:.84},{opacity:0}],{duration})
}
function note(str){log.push(str);$('#notice').textContent=str}
function finish(str){
 resetPanels();note(str);moves.replaceChildren()
 if(window.frameElement?.dataset.chapter==='won')button(moves,'Continuar história',leave)
 else button(moves,'Jogar de novo',()=>location.reload())
 button(moves,'Voltar',leave)
 decision(str,[...moves.children],true)
}
class DuelError extends Error {}
function fail(e){
 console.error(e)
 const reason=e instanceof DuelError?e.message:'Não foi possível processar a partida. Confira a conexão e tente novamente.'
 finish('Duelo interrompido · '+reason)
}
function describe(d){
 if(!d)return ''
 return cards[Number(d>>20n)]?.opts[Number(d&0xfffffn)]||''
}
function announce(m){
 switch(m.type){
 case M.NEW_TURN:actor=m.player;turn++;used.clear();steps=0;note('Turno '+turn+' · '+names[actor]);break
 case M.NEW_PHASE:phase=m.phase;break
 case M.HINT:if(m.player===0&&m.hint_type===3)hint=({500:'Oferecer como Tributo',501:'Descartar',502:'Destruir',503:'Banir',504:'Enviar ao Cemitério',505:'Devolver à mão',506:'Adicionar à mão',507:'Devolver ao Deck',508:'Invocar',509:'Invocação-Especial',510:'Baixar',511:'Matéria de Fusão',512:'Matéria Sincro',513:'Matéria Xyz',531:'Tributo',533:'Matéria Link',549:'Alvo do ataque',551:'Escolher alvo'}[Number(m.hint)]||'');break
 case M.SUMMONING:case M.SPSUMMONING:case M.FLIPSUMMONING:
  if(m.controller===1&&(m.position&10)){note('Invocação · Carta oculta');break}
  inspect(m.code);note('Invocação · '+name(m.code));break
 case M.CHAINING:
  chains[m.chain_size]=name(m.code);inspect(m.code)
  effects[m.chain_size]={code:m.code,player:m.controller,banished:0,drawn:0,negated:false}
  note('Corrente '+m.chain_size+' · '+name(m.code));break
 case M.MOVE:{
  const effect=effects.at(-1)
  if(effect?.code===POT&&m.from.location===64&&m.to.location===32&&
     m.to.position&10&&m.reason&128&&m.from.controller===effect.player)effect.banished++
  break
 }
 case M.CHAIN_SOLVING:
  resolving=m.chain_size
  note('Resolvendo elo '+resolving+' · '+chains[resolving]);break
 case M.DRAW:{
  const effect=effects[resolving]
  if(effect?.player===m.player)effect.drawn+=m.drawn.length
  if(turn)note(names[m.player]+' comprou '+m.drawn.length+(m.drawn.length===1?' carta':' cartas')+
    (m.player?'':' · '+m.drawn.map(c=>name(c.code)).join(', ')))
  break
 }
 case M.CHAIN_DISABLED:case M.CHAIN_NEGATED:
  if(effects[m.chain_size])effects[m.chain_size].negated=true
  note((m.type===M.CHAIN_DISABLED?'Efeito negado':'Ativação negada')+' · '+chains[m.chain_size]);break
 case M.CHAIN_SOLVED:{
  const effect=effects[m.chain_size]
  let result='Resolução '+m.chain_size+' · '+chains[m.chain_size]
  if(effect?.negated)result+=' · Efeito negado'
  if(effect?.code===POT)result+=' · '+effect.banished+' banidas do Extra · '+effect.drawn+(effect.drawn===1?' compra':' compras')
  note(result)
  resolving=0
  break
 }
 case M.CHAIN_END:effects.length=0;resolving=0;break
 case M.ATTACK:note(names[actor]+(m.target?' atacou':' · Ataque direto'));break
 case M.PAY_LPCOST:note(names[m.player]+' pagou '+m.amount+' PV');break
 case M.DAMAGE:note(names[m.player]+' −'+m.amount+' PV');break
 case M.RECOVER:note(names[m.player]+' +'+m.amount+' PV');break
 }
}
function choose(m){
 const ai=m.player===1,type=R[M[m.type]],options=[]
 const add=(text,data,c,score=0)=>options.push({text,data:{type,...data},c,score})
 const pass=(action,text,score=0)=>add(text,{action,index:null},null,score)
 const fresh=c=>!used.has(c.code)&&steps<32
 let prompt=hint||'Escolha uma carta'
 hint=''
 const location=c=>({1:'Deck',2:'Mão',4:'Campo',8:'M/T',16:'Cemitério',32:'Banida',64:'Extra'}[c.location]||'')+' '+(c.sequence+1)
 if(!ai&&[M.SELECT_CARD,M.SELECT_TRIBUTE,M.SELECT_SUM,M.SELECT_UNSELECT_CARD].includes(m.type)){
  m={...m}
  for(const key of ['selects','select_cards','unselect_cards']){
   if(m[key])m[key]=m[key].map(targetForDisplay)
  }
 }
 const label=c=>name(c.code)+' · '+(c.controller?'Rival · ':'')+(c.location===1?'Deck':location(c))
 const effect=c=>name(c.code)+((m.activates||m.selects||m.chains||[]).some(a=>a!==c&&a.code===c.code&&a.description!==c.description)&&describe(c.description)?' · '+describe(c.description):'')
 switch(m.type){
 case M.SELECT_IDLECMD:
  prompt='Toque na carta para jogar'
  ;[m.summons,m.special_summons,m.pos_changes,m.monster_sets,m.spell_sets,m.activates].forEach((list,action)=>{
   list.forEach((c,index)=>{
    const score=[60+(cards[c.code]?.attack||0)/100, fresh(c)?85:-2,0,12,25,fresh(c)?95:-2][action]
    add(['Invocar','Especial','Posição','Baixar','Baixar','Ativar'][action]+' · '+effect(c),{action,index},c,score)
   })
  })
  if(m.to_bp)pass(6,'Batalha ▶',10)
  if(m.to_ep)pass(7,'Encerrar turno',5)
  break
 case M.SELECT_BATTLECMD:{
  prompt='Fase de Batalha'
  m.chains.forEach((c,index)=>add('Ativar · '+effect(c),{action:0,index},c,fresh(c)?40:-1))
  const targets=query(1-m.player,4).filter(Boolean)
  m.attacks.forEach((c,index)=>{
   const atk=query(m.player,4)[c.sequence]?.attack
   const safe=!targets.length||targets.some(t=>t.position&10||atk>(t.position&12?t.defense:t.attack))
   add('Atacar · '+name(c.code),{action:1,index},c,safe?30:0)
  })
  if(m.to_m2)pass(2,'Principal 2',10)
  if(m.to_ep)pass(3,'Encerrar turno',5)
  break
 }
 case M.SELECT_CHAIN:
  if(!m.selects.length)return {type,index:null}
  prompt=m.forced?'Ativação obrigatória':'Responder?'
  m.selects.forEach((c,index)=>add('Ativar · '+effect(c),{index},c,fresh(c)?20:-1))
  if(!m.forced)add('Passar',{index:null})
  break
 case M.SELECT_EFFECTYN:case M.SELECT_YESNO:
  prompt=describe(m.description)||(m.code?'Ativar '+name(m.code)+'?':'Aplicar o efeito?')
  if(m.code&&!ai)inspect(m.code)
  add('Sim',{yes:true},m,steps<36?1:-1);add('Não',{yes:false})
  break
 case M.SELECT_OPTION:case M.ANNOUNCE_NUMBER:
  const potChoice=m.type===M.SELECT_OPTION&&m.options.some(d=>Number(d>>20n)===POT)
  prompt=potChoice?'Pote da Extravagância · Banir aleatoriamente do Deck Adicional, com a face para baixo':'Escolha uma opção'
  m.options.forEach((d,index)=>{
   let label=m.type===M.ANNOUNCE_NUMBER?String(d):describe(d)||'Opção '+(index+1)
   if(potChoice)label+=Number(d&0xfffffn)===0?' → comprar 1':' → comprar 2'
   add(label,m.type===M.SELECT_OPTION?{index}:{value:index})
  })
  break
 case M.SELECT_POSITION:
  if(!ai)inspect(m.code)
  prompt='Posição de '+name(m.code)
  for(const [position,text] of [[1,'Ataque'],[4,'Defesa'],[8,'Defesa fechada'],[2,'Ataque fechado']])
   if(m.positions&position)add(text,{position},m)
  if(options.length===1)return options[0].data
  break
 case M.SELECT_PLACE:case M.SELECT_DISFIELD:{
  const places=[]
  for(const side of [0,16])for(const base of [0,8])for(const sequence of [2,1,3,0,4,5,6,7]){
   if(m.field_mask&(1<<(side+base+sequence)))continue
   const place={player:side?1-m.player:m.player,location:base?8:4,sequence}
   places.push(place)
  }
  if(ai)return {type,places:places.slice(0,m.count||1)}
  chooseZones(places,m.count||1,type)
  return
 }
 case M.SELECT_UNSELECT_CARD:
  m.select_cards.concat(m.unselect_cards).forEach((c,index)=>add((index<m.select_cards.length?'Selecionar ':'Remover ')+label(c),{index},c,index<m.select_cards.length?1:-5))
  if(m.can_finish||m.can_cancel)add(m.can_finish?'Concluir':'Cancelar',{index:null},null,m.can_finish?2:-1)
  break
 case M.SELECT_CARD:case M.SELECT_TRIBUTE:case M.SELECT_SUM:{
  const sum=m.type===M.SELECT_SUM,tribute=m.type===M.SELECT_TRIBUTE
  const valid=idx=>{
   const picked=idx.map(i=>m.selects[i])
   if(tribute)return idx.length<=m.max&&picked.reduce((v,c)=>v+c.release_param,0)>=m.min
   if(!sum)return idx.length>=m.min&&idx.length<=m.max
   const group=m.selects_must.concat(picked)
   let totals=[0]
   for(const c of group){
    const values=[c.amount&65535,c.amount>>>16].filter(Boolean)
    totals=[...new Set(totals.flatMap(a=>values.map(b=>a+b)))]
   }
   return m.select_max?totals.some(t=>t>=m.amount):idx.length>=m.min&&idx.length<=m.max&&totals.includes(m.amount)
  }
  if(ai){
   const order=m.selects.map((c,i)=>i).sort((a,b)=>{
    const score=i=>{const c=m.selects[i];return (c.controller===0?-1:1)*(cards[c.code]?.attack||0)}
    return score(b)-score(a)
   })
   function search(idx,start){
    if(valid(idx))return idx
    if(idx.length>=(m.max||order.length))return
    for(let i=start;i<order.length;i++){
     const result=search([...idx,order[i]],i+1)
     if(result)return result
    }
   }
   return {type,indicies:search([],0)||order.slice(0,m.min)}
  }
  if(m.max===1&&m.min===1&&!sum){
   m.selects.forEach((c,i)=>add(label(c),{indicies:[i]},c))
   if(m.can_cancel)add('Cancelar',{indicies:null})
   break
  }
  const picked=new Set()
  const confirm=button(moves,'Confirmar',()=>respond({type,indicies:[...picked]}))
  const update=()=>{
   confirm.disabled=!valid([...picked])
   confirm.textContent='Confirmar ('+picked.size+')'
  }
  update()
  if(m.can_cancel)button(moves,'Cancelar',()=>respond({type,indicies:null}))
  m.selects.forEach((c,i)=>{
   const el=button(moves,label(c)+(sum&&c.code?' · ★ '+(c.amount&65535):''),()=>{
    if(c.code)inspect(c.code)
    if(picked.has(i))picked.delete(i)
    else if(!m.max||picked.size<m.max)picked.add(i)
    el.classList.toggle('match',picked.has(i));update()
   })
   el.card=c
  })
  $('#notice').textContent=prompt+(sum?' · Soma '+m.amount:' · '+m.min+' a '+m.max)
  markAvailable()
  selection($('#notice').textContent,commands(),true)
  return
 }
 case M.SORT_CHAIN:case M.SORT_CARD:return {type:R.SORT_CARD,order:null}
 case M.SELECT_COUNTER:{
  let count=m.count
  return {type,counters:m.cards.map(c=>{const n=Math.min(c.count,count);count-=n;return n})}
 }
 default:throw new DuelError('O jogo ainda não aceita essa ação (código '+m.type+')')
 }
 if(!options.length)throw new DuelError('Nenhuma jogada disponível para esta ação (código '+m.type+')')
 if(ai){
  const best=options.sort((a,b)=>b.score-a.score)[attempts%options.length]
  if(best.c&&[M.SELECT_IDLECMD,M.SELECT_CHAIN,M.SELECT_BATTLECMD].includes(m.type)&&best.score>=20)used.add(best.c.code)
  return best.data
 }
 $('#notice').textContent=(attempts?'Escolha inválida, tente outra · ':'')+prompt+'  |  '+log.at(-1)
 if([M.SELECT_IDLECMD,M.SELECT_BATTLECMD,M.SELECT_CHAIN].includes(m.type)){
  options.sort((a,b)=>Number(!!a.c)-Number(!!b.c))
 }
 for(const {text,data,c} of options){
  const el=button(moves,text,()=>{
   if(c?.code)inspect(c.code)
   respond(data)
  },c?'choice':'next')
  if(c?.location)el.card=c
  if(c?.code){
   el.dataset.code=c.code
   if(src(c.code)){
    const pic=new Image();pic.src=src(c.code);pic.alt=''
    pic.onclick=e=>{e.stopPropagation();inspect(c.code)}
    el.prepend(pic)
   }
  }
 }
 markAvailable()
 if([M.SELECT_CARD,M.SELECT_TRIBUTE,M.SELECT_UNSELECT_CARD].includes(m.type)&&commands().length){
  selection(prompt,commands(),false)
 }
 else if(m.type===M.SELECT_IDLECMD||m.type===M.SELECT_BATTLECMD)enablePhases()
 else decision((attempts?'Tente outra opção · ':'')+prompt+(m.type===M.SELECT_CHAIN?' — '+log.at(-1):''),[...moves.children])
}
function respond(data){
 resetPanels()
 try{moves.replaceChildren();lib.duelSetResponse(h,data);advance()}catch(e){fail(e)}
}
const motion=createMotion({M,src,name,slot,effects,attackFX,flash,info:id=>cards[id]})
async function advance(){
 try{
 for(let i=0;i<1000;i++){
  const status=lib.duelProcess(h),messages=lib.duelGetMessage(h)
  const retry=messages.some(m=>m.type===M.RETRY)
  const frames=[]
  for(const m of messages){
   announce(m)
   motion.collect(frames,m,log.at(-1))
  }
  if(frames.length){
   render(frames)
   await motion.play(frames)
  }
  const win=messages.find(m=>m.type===M.WIN)
  if(win){
   if(win.player===0&&sky&&window.frameElement?.dataset.chapter==='duel')parent.finalResult()
   render();finish(win.player===0?'Vitória!':win.player===1?rival+' venceu.':'Empate.')
   lib.destroyDuel(h);return
  }
  if(status===0)return finish('Fim do duelo')
  if(status!==1&&!retry)continue
  if(retry){
   console.warn('retry',waiting)
   if(++attempts>12)throw new DuelError('Resposta recusada pelo motor')
  }else{waiting=messages.at(-1);attempts=0}
  render()
  const reply=choose(waiting)
  if(!reply)return
  if(waiting.player===1&&++steps>180)throw new DuelError('Limite de ações de '+rival)
  if(waiting.player===1&&[M.SELECT_IDLECMD,M.SELECT_BATTLECMD].includes(waiting.type)){
   setTimeout(()=>respond(reply),420);return
  }
  lib.duelSetResponse(h,reply)
 }
 throw new DuelError('Limite de processamento')
 }catch(e){fail(e)}
}
try{
 await loaded
 const data=await (await fetch('./rules.json?v=8')).json()
 cards=data.cards
 for(const c of Object.values(cards))c.race=BigInt(c.race)
 lib=await createCore({sync:true})
 h=lib.createDuel({flags:OcgDuelMode.MODE_MR5,seed:Array.from(crypto.getRandomValues(new BigUint64Array(4))),team1:rules,team2:rules,
 cardReader:code=>cards[code]||null,scriptReader:file=>data.scripts[file]??null,errorHandler:console.warn})
 if(!h)throw new DuelError('Falha ao criar duelo')
 for(const file of ['constant.lua','utility.lua'])lib.loadScript(h,file,data.scripts[file])
 for(const [team,deck] of ['Mitsurugi',sky?'Sky-Striker':'X-Saber'].entries()){
  for(const [extra,list] of data.decks[deck].entries()){
   while(list.length){
    const [code]=list.splice(Math.floor(Math.random()*list.length),1)
    lib.duelNewCard(h,{code,team,controller:team,duelist:0,sequence:0,location:extra?64:1,position:8})
   }
  }
 }
 lib.startDuel(h)
 render()
 await motion.play([{opening:true}])
 advance()
}catch(e){fail(e)}
