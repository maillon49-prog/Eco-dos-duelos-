import createCore,{OcgDuelMode,OcgMessageType as M,OcgResponseType as R} from './vendor/index.js'
const $=s=>document.querySelector(s)
const sky=new URLSearchParams(location.search).get('rival')==='selene'
const rival=sky?'Selene':'Kael', names=['Você',rival]
$('#rival').textContent=rival
$('#portrait').src='../portrait'+Number(sky)+'.webp'
try{$('#me').textContent=JSON.parse(localStorage.aion1).name}catch{}
const rules={startingLP:8000,startingDrawCount:5,drawCountPerTurn:1}
const query=(controller,location)=>lib.duelQueryLocation(h,{controller,location,flags:0x303})
const token={27204312:'Ficha Primitiva',52340445:'Ficha Força Celeste'}
const imageId=id=>({18144506:18144507,19230407:19230408}[id]||id)
const name=id=>labels[imageId(id)]||token[id]||'Carta oculta'
const src=id=>art.get(name(id))
const log=[],used=new Set(),chains=[]
let cards,lib,h,actor=0,turn=0,phase=0,focus,waiting,attempts=0,hint='',steps=0
const moves=$('nav')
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
 $('#stats').textContent=c.type&1?((c.type&0x4000000?'LINK ':c.type&0x800000?'Classe ':'★ ')+c.level+'   ATK '+c.attack+(c.type&0x4000000?'':'   DEF '+c.defense)):c.type&2?'Magia':'Armadilha'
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
 popup().append(pic)
}
$('#menu').onclick=()=>{
 const box=popup()
 button(box,'Novo duelo',()=>location.reload())
 button(box,'Enfrentar '+(sky?'Kael':'Selene'),()=>location.search=sky?'?rival=kael':'?rival=selene')
 button(box,'Voltar a Aion',()=>location.href='../')
 const p=document.createElement('p')
 p.textContent=['Histórico do duelo',...log.slice().reverse()].join('\n')
 box.append(p)
}
function selectCard(id){
 inspect(id)
 if(![M.SELECT_IDLECMD,M.SELECT_BATTLECMD,M.SELECT_CHAIN].includes(waiting?.type))return
 const buttons=[...moves.children]
 const active=buttons.some(b=>b.dataset.code==id&&b.classList.contains('match'))
 const matches=buttons.filter(b=>id&&b.dataset.code==id)
 for(const b of buttons){
  const match=matches.includes(b)
  b.classList.toggle('match',match&&!active)
  b.hidden=!active&&matches.length>0&&!match&&!b.classList.contains('reset')
 }
 const reset=moves.querySelector('.reset')
 if(reset)reset.hidden=active||!matches.length
 moves.scrollLeft=moves.scrollTop=0
}
function tile(row,c,hidden=false){
 const id=hidden?0:c?.code
 const el=button(row,'',()=>{if(id)selectCard(id)},'slot')
 if(!c){el.disabled=true;return}
 el.title=name(id)
 if(!id)el.classList.add('back')
 else if(src(id)){
  const img=new Image()
  img.alt=name(id);img.src=src(id);el.append(img)
 }else el.textContent='Ficha'
 if(c.position&12)el.classList.add('def')
 return el
}
function pile(row,p,loc,label,count){
 const el=button(row,label+' '+count,()=>{
  const box=popup()
  for(const c of query(p,loc).reverse()){
   if(!c||p&&(c.position&10))continue
   button(box,name(c.code),()=>{inspect(c.code);$('dialog').close()})
  }
 },'pile')
 el.disabled=!count||loc===1||p&&loc===64
}
function render(){
 const f=lib.duelQueryField(h)
 $('#turn').textContent='T'+turn+' · '+names[actor]
 $('#myLP').textContent=f.players[0].lp
 $('#theirLP').textContent=f.players[1].lp
 for(const p of [0,1]){
  const side=$(p?'#enemy':'#player'),q=f.players[p]
  side.replaceChildren()
  const monsters=query(p,4),spells=query(p,8)
  for(const magic of [false,true]){
   const row=document.createElement('div')
   row.className='row';side.append(row)
   const extra=document.createElement('div')
   row.append(extra)
   if(magic)pile(extra,p,64,'Extra',q.extra_size)
   else{
    tile(extra,spells[5],p&&spells[5]?.position&10)
    pile(extra,p,32,'Ban.',query(p,32).length)
   }
   for(let i=0;i<5;i++){
    const c=(magic?spells:monsters)[i],hidden=p&&c?.position&10
    const el=tile(row,c,hidden)
    if(c&&!magic&&!hidden){
     const stat=document.createElement('small')
     stat.textContent=c.attack+'/'+(cards[c.code]?.type&0x4000000?'L':c.defense)
     el.append(stat)
    }
   }
   const end=document.createElement('div')
   row.append(end)
   if(magic){
    pile(end,p,1,'Deck',q.deck_size)
    if(p)end.append('Mão '+q.hand_size)
   }else pile(end,p,16,'Cem.',query(p,16).length)
  }
 }
 const bar=$('#phases')
 bar.replaceChildren()
 const mine=query(0,4),theirs=query(1,4)
 for(const [n,text] of ['DP','SP','MP1','BP','MP2','EP'].entries()){
  if(n===1||n===5){
   const i=n===1?5:6
   tile(bar,mine[i]||theirs[11-i])
  }
  const item=document.createElement('b')
  item.textContent=text
  if([1,2,4,248,256,512][n]&phase)item.className='active'
  bar.append(item)
 }
 const hand=$('#hand')
 hand.replaceChildren()
 for(const c of query(0,2)){
  if(!focus)inspect(c.code)
  tile(hand,{code:c.code})
 }
}
function flash(str){
 const banner=$('#banner')
 banner.textContent=str
 banner.animate([{opacity:0,transform:'scale(.88)'},{opacity:1,offset:.16},{opacity:1,offset:.84},{opacity:0}],{duration:780})
}
function note(str){log.push(str);$('#notice').textContent=str}
function finish(str){
 note(str);moves.replaceChildren()
 button(moves,'Jogar de novo',()=>location.reload())
 button(moves,'Voltar',()=>location.href='../')
}
function fail(e){console.error(e);finish('Duelo interrompido · '+e.message)}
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
  inspect(m.code);note('Invocação · '+name(m.code));break
 case M.CHAINING:
  chains[m.chain_size]=name(m.code);inspect(m.code)
  note('Corrente '+m.chain_size+' · '+name(m.code));break
 case M.CHAIN_SOLVING:note('Resolvendo elo '+m.chain_size+' · '+chains[m.chain_size]);break
 case M.CHAIN_SOLVED:note('Resolução '+m.chain_size+' · '+chains[m.chain_size]);break
 case M.CHAIN_NEGATED:note('Elo '+m.chain_size+' negado');break
 case M.ATTACK:note(names[actor]+(m.target?' atacou':' · Ataque direto'));break
 case M.DAMAGE:note(names[m.player]+' −'+m.amount+' LP');break
 case M.RECOVER:note(names[m.player]+' +'+m.amount+' LP');break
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
  prompt='Escolha uma opção'
  m.options.forEach((d,index)=>add(m.type===M.ANNOUNCE_NUMBER?String(d):describe(d)||'Opção '+(index+1),m.type===M.SELECT_OPTION?{index}:{value:index}))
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
   add((side?'Rival · ':'')+(base?'Magia/Armadilha ':sequence>=5?'Extra ':'Monstro ')+(sequence+1),{places:[place]})
  }
  if(ai||places.length===1||m.count!==1)return {type,places:places.slice(0,m.count||1)}
  prompt='Escolha a zona'
  break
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
   const el=button(moves,label(c)+(sum?' · ★ '+(c.amount&65535):''),()=>{
    inspect(c.code)
    if(picked.has(i))picked.delete(i)
    else if(!m.max||picked.size<m.max)picked.add(i)
    el.classList.toggle('match',picked.has(i));update()
   })
  })
  $('#notice').textContent=prompt+(sum?' · Soma '+m.amount:' · '+m.min+' a '+m.max)
  return
 }
 case M.SORT_CHAIN:case M.SORT_CARD:return {type:R.SORT_CARD,order:null}
 case M.SELECT_COUNTER:{
  let count=m.count
  return {type,counters:m.cards.map(c=>{const n=Math.min(c.count,count);count-=n;return n})}
 }
 default:throw Error('Solicitação '+M[m.type]+' ('+m.type+')')
 }
 if(!options.length)throw Error('Sem opções para '+M[m.type])
 if(ai){
  const best=options.sort((a,b)=>b.score-a.score)[attempts%options.length]
  if(best.c&&[M.SELECT_IDLECMD,M.SELECT_CHAIN,M.SELECT_BATTLECMD].includes(m.type)&&best.score>=20)used.add(best.c.code)
  return best.data
 }
 $('#notice').textContent=(attempts?'Escolha inválida, tente outra · ':'')+prompt+'  |  '+log.at(-1)
 if([M.SELECT_IDLECMD,M.SELECT_BATTLECMD,M.SELECT_CHAIN].includes(m.type)){
  options.sort((a,b)=>Number(!!a.c)-Number(!!b.c))
  button(moves,'‹ Todas',()=>selectCard(null),'reset').hidden=true
 }
 moves.scrollLeft=moves.scrollTop=0
 for(const {text,data,c} of options){
  const el=button(moves,text,()=>{
   if(c?.code)inspect(c.code)
   respond(data)
  },c?'choice':'next')
  if(c?.code){
   el.dataset.code=c.code
   if(src(c.code)){
    const pic=new Image();pic.src=src(c.code);pic.alt=''
    pic.onclick=e=>{e.stopPropagation();inspect(c.code)}
    el.prepend(pic)
   }
  }
 }
}
function respond(data){
 try{moves.replaceChildren();lib.duelSetResponse(h,data);advance()}catch(e){fail(e)}
}
function advance(){
 for(let i=0;i<1000;i++){
  const status=lib.duelProcess(h),messages=lib.duelGetMessage(h)
  const retry=messages.some(m=>m.type===M.RETRY)
  for(const m of messages){
   announce(m)
   if(m.type===M.WIN){
    render();finish(m.player===0?'Vitória!':m.player===1?rival+' venceu.':'Empate.')
    lib.destroyDuel(h);return
   }
  }
  if(status===0)return finish('Fim do duelo')
  if(status!==1&&!retry){
   if(messages.some(m=>[M.CHAINING,M.CHAIN_SOLVING,M.SUMMONING,M.SPSUMMONING,M.ATTACK,M.DAMAGE].includes(m.type))){
    render()
    flash(log.at(-1))
    setTimeout(()=>{try{advance()}catch(e){fail(e)}},800)
    return
   }
   continue
  }
  if(retry){
   console.warn('retry',waiting)
   if(++attempts>12)throw Error('Resposta recusada pelo motor')
  }else{waiting=messages.at(-1);attempts=0}
  render()
  const reply=choose(waiting)
  if(!reply){moves.scrollLeft=moves.scrollTop=0;return}
  if(waiting.player===1&&++steps>180)throw Error('Limite de ações de '+rival)
  if(waiting.player===1&&[M.SELECT_IDLECMD,M.SELECT_BATTLECMD].includes(waiting.type)){
   setTimeout(()=>respond(reply),420);return
  }
  lib.duelSetResponse(h,reply)
 }
 throw Error('Limite de processamento')
}
try{
 await loaded
 const data=await (await fetch('./rules.json')).json()
 cards=data.cards
 for(const c of Object.values(cards))c.race=BigInt(c.race)
 lib=await createCore({sync:true})
 h=lib.createDuel({flags:OcgDuelMode.MODE_MR5,seed:Array.from(crypto.getRandomValues(new BigUint64Array(4))),team1:rules,team2:rules,
 cardReader:code=>cards[code]||null,scriptReader:file=>data.scripts[file]??null,errorHandler:console.warn})
 if(!h)throw Error('Falha ao criar duelo')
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
 advance()
}catch(e){fail(e)}
