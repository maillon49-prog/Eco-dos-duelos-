import createCore,{OcgDuelMode,OcgMessageType as M,OcgResponseType as R} from './vendor/index.js'
const $=s=>document.querySelector(s),log=$('#log'),moves=$('.moves')
const stats={
 95492061:['Manju',1400,1000],40543231:['Aramasa',1200,900],82782870:['Kusanagi',1600,400],18176525:['Saji',1000,1700],
 45462306:['Bruno',1200,1100],90508760:['Airbellum',1600,200],5998840:['Boggart',1900,1000],78422252:['Fulelmo',1300,1000],77330185:['Garsem',1400,400],
 12580477:['Raigeki',0,0]
}
const spell=12580477
const raigeki=`
c12580477.initial_effect=function(c)
 local effect=Effect.CreateEffect(c)
 effect:SetType(16)
 effect:SetCode(1002)
 effect:SetTarget(function(e,tp) return Duel.GetFieldGroupCount(tp,0,4)>0 end)
 effect:SetOperation(function(e,tp) Duel.Destroy(Duel.GetFieldGroup(tp,0,4),64) end)
 c:RegisterEffect(effect)
end`
const rules={startingLP:4000,startingDrawCount:3,drawCountPerTurn:1}
let lib,h,turn=0,actor=0,phase=0,last=''
const short=c=>stats[c.code]?.[0]||'?'
const atk=c=>stats[c.code][1]
const send=answer=>lib.duelSetResponse(h,answer)
const query=(controller,location)=>lib.duelQueryLocation(h,{controller,location,flags:1})
function render(){
 const f=lib.duelQueryField(h)
 const side=p=>{
  const field=query(p,4),who=f.players[p]
  const head='<header class="'+(p?'':'me')+'"><b>'+(p?'Kael':'Você')+' · '+who.lp+' LP</b><span>Deck '+who.deck_size+' · Mão '+who.hand_size+'</span></header>'
  const cells=Array.from({length:5},(_,i)=>{
   const card=field[i]
   if(!card)return '<div class=card></div>'
   const image=art.get(labels[card.code])
   const def=who.monsters[i].position&12
   return '<div class=card title="'+labels[card.code]+'">'+(image?'<img alt="'+short(card)+'" src="'+image+'">':short(card))+'<small>'+(def?'DEF '+stats[card.code][2]:'ATK '+atk(card))+'</small></div>'
  }).join('')
  const row='<div class="line '+(p?'':'you')+'">'+cells+'</div>'
  return p?head+row:row+head
 }
 $('#field').innerHTML=side(1)+side(0)
 $('#hand').innerHTML='<p>Mão · '+(query(0,2).map(c=>{
  const photo=art.get(labels[c.code])
  return photo?'<img class="thumb" src="'+photo+'" alt="'+short(c)+'">':short(c)
 }).join(' • ')||'vazia')+'</p>'
 log.textContent='Turno '+turn+' · '+(actor?'Kael':'Você')+' · '+({4:'Principal 1',8:'Batalha',16:'Batalha',32:'Batalha',64:'Batalha',128:'Batalha',256:'Principal 2',512:'Fim'}[phase]||'Preparação')+(last?' · '+last:'')
}
function button(name,action){
 const el=document.createElement('button')
 el.textContent=name
 el.onclick=()=>{moves.replaceChildren();action()}
 moves.append(el)
}
function finish(text){
 log.textContent=text
 moves.replaceChildren()
 button('Jogar de novo',()=>location.reload())
}
function fail(e){console.error(e);finish('O duelo parou. '+e.message)}
function request(m){
 const ai=m.player===1
 const answer=(name,data)=>button(name,()=>{try{send(data);advance()}catch(e){fail(e)}})
 const idle=(action,index=null)=>({type:R.SELECT_IDLECMD,action,index})
 const battle=(action,index=null)=>({type:R.SELECT_BATTLECMD,action,index})
 if(m.type===M.SELECT_PLACE){
  for(const loc of [4,8])for(const sequence of [2,1,3,0,4]){
   if(!(m.field_mask&(1<<(sequence+(loc===8?8:0)))))return send({type:R.SELECT_PLACE,places:[{player:m.player,location:loc,sequence}]})
  }
 }
 if(m.type===M.SELECT_POSITION)return send({type:R.SELECT_POSITION,position:m.positions&-m.positions})
 if(m.type===M.SELECT_CHAIN)return send({type:R.SELECT_CHAIN,index:null})
 if(m.type===M.SELECT_YESNO)return send({type:R.SELECT_YESNO,yes:true})
 if(m.type===M.SELECT_IDLECMD){
  if(ai){
   if(m.activates.length)return send(idle(5,0))
   if(m.summons.length){
    const best=m.summons.reduce((a,b)=>atk(a)>atk(b)?a:b)
    return send(idle(0,m.summons.indexOf(best)))
   }
   return send(idle(m.to_bp?6:7))
  }
  const seen=new Set()
  m.summons.forEach((c,i)=>{
   if(seen.has(c.code))return
   seen.add(c.code)
   answer('Invocar '+short(c)+' · '+atk(c),idle(0,i))
  })
  m.pos_changes.forEach((c,i)=>answer('Mudar posição · '+short(c),idle(2,i)))
  m.activates.forEach((c,i)=>answer('Ativar '+short(c),idle(5,i)))
  if(m.to_bp)answer('Batalha',idle(6))
  if(m.to_ep)answer('Finalizar turno',idle(7))
 }else if(m.type===M.SELECT_BATTLECMD){
  if(ai){
   const targets=query(0,4).map((c,i)=>c?stats[c.code][lib.duelQueryField(h).players[0].monsters[i].position&12?2:1]:Infinity)
   const choice=m.attacks.findIndex(c=>targets.every(x=>x===Infinity)||atk(c)>=Math.min(...targets))
   if(choice>=0)return send(battle(1,choice))
   return send(battle(m.to_ep?3:2))
  }
  m.attacks.forEach((c,i)=>answer('Atacar · '+short(c)+' '+(c.sequence+1),battle(1,i)))
  if(m.to_m2)answer('Principal 2',battle(2))
  if(m.to_ep)answer('Finalizar turno',battle(3))
 }else if(m.type===M.SELECT_CARD){
  const select=indicies=>({type:R.SELECT_CARD,indicies})
  if(ai){
   const values=m.selects.map((c,i)=>[i,stats[c.code]?.[c.position&12?2:1]||0])
   return send(select(values.sort((a,b)=>a[1]-b[1]).slice(0,m.min).map(v=>v[0])))
  }
  const chosen=new Set()
  log.textContent=m.selects[0]?.location===2?'Descarte '+m.min+' carta(s) para encerrar o turno.':'Escolha o alvo.'
  m.selects.forEach((c,i)=>{
   const el=document.createElement('button')
   el.textContent=short(c)+' · '+(c.sequence+1)
   el.onclick=()=>{
    if(chosen.has(i))chosen.delete(i);else chosen.add(i)
    el.classList.toggle('active')
    if(chosen.size===m.min){moves.replaceChildren();try{send(select([...chosen]));advance()}catch(e){fail(e)}}
   }
   moves.append(el)
  })
  if(m.can_cancel)answer('Cancelar',select(null))
 }else throw Error('Comando sem suporte: '+M[m.type])
 if(!moves.children.length)throw Error('Sem ações disponíveis.')
 return true
}
function advance(){
 moves.replaceChildren()
 for(let i=0;i<500;i++){
  const status=lib.duelProcess(h),messages=lib.duelGetMessage(h)
  for(const m of messages){
   if(m.type===M.RETRY)throw Error('Comando recusado pelo motor.')
   if(m.type===M.NEW_TURN){actor=m.player;turn++}
   if(m.type===M.NEW_PHASE)phase=m.phase
   if(m.type===M.SUMMONING)last=(actor?'Kael invocou ':'Você invocou ')+short(m)
   if(m.type===M.CHAIN_SOLVED)last='Raigeki resolvido'
   if(m.type===M.DAMAGE)last=(m.player?'Kael':'Você')+' perdeu '+m.amount+' LP'
   if(m.type===M.WIN){render();finish(m.player===0?'Vitória!':m.player===1?'Kael venceu.':'Empate.');lib.destroyDuel(h);return}
  }
  if(status===0)return finish('Fim do duelo.')
  if(status===1){
   const msg=messages.at(-1)
   render()
   if(request(msg))return
   if(msg.player===1){setTimeout(()=>{try{advance()}catch(e){fail(e)}},330);return}
  }
 }
 throw Error('Limite de processamento.')
}
try{
 await loaded
 lib=await createCore({sync:true})
 h=lib.createDuel({flags:OcgDuelMode.MODE_MR5,seed:Array.from(crypto.getRandomValues(new BigUint64Array(4))),team1:rules,team2:rules,
 cardReader:code=>({code,type:code===spell?2:17,level:code===spell?0:[90508760,78422252,45462306].includes(code)?3:4,attack:stats[code][1],defense:stats[code][2],race:code===spell?0n:1n,attribute:code===spell?0:1,setcodes:[]}),
 scriptReader:name=>name==='c12580477.lua'?raigeki:null,errorHandler:console.warn})
 if(!h)throw Error('Falha ao criar duelo.')
 for(let team of [0,1]){
  const pool=team?[90508760,45462306,78422252,77330185]:[95492061,40543231,82782870,18176525]
  const deck=[...pool,...pool,...pool,team?5998840:spell]
  while(deck.length){
   const [code]=deck.splice(Math.floor(Math.random()*deck.length),1)
   lib.duelNewCard(h,{code,team,controller:team,duelist:0,sequence:0,location:1,position:8})
  }
 }
 lib.startDuel(h)
 advance()
}catch(e){fail(e)}
