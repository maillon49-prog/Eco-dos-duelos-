// Only the atmosphere and duelists are new. The reveal uses the player's original art.
export const scenes={
 19899073:['hero','Ame no Murakumo no Mitsurugi','#e3a5ff','Ritual · Nível 8',
  'O relógio de Aion parou de novo… Mas ainda ouço uma batida.',
  'É o coração da serpente, lá do outro lado da fenda.',
  'Desperte, Ame no Murakumo no Mitsurugi!',
  'Um só rugido pode derrubar todos os seus monstros!'],
 6983839:['hero','Dragão Tornado','#8de3ff','Xyz · Classe 4',
  'Sentiu o vento mudar? Olha bem pra onde ele sopra.',
  'Dois ventos se cruzam. No centro deles, o olho da tempestade!',
  'Desça dos céus, Dragão Tornado!',
  'Basta soltar uma matéria pra destruir uma Magia ou Armadilha!'],
 8264361:['hero','Dharc, o Encantador das Trevas, Sombrio','#d6aaff','Link 2',
  'A luz da arena não alcança o seu Cemitério.',
  'Mas tem alguém que conhece o caminho pelas sombras.',
  'Abra a passagem, Dharc, o Encantador das Trevas!',
  'Até um monstro de TREVAS do seu Cemitério pode lutar ao meu lado.'],
 65741786:['hero','I:P Mascarena','#71ffed','Link 2',
  'Você tá esperando o meu turno acabar, né?',
  'Pois é na sua Fase Principal que eu posso abrir outro caminho.',
  'Pisa fundo, I:P Mascarena!',
  'Com ela, posso fazer uma Invocação-Link no seu turno!'],
 8252010:['kael','Sabre-X Gottoms','#ffcc73','Sincro · Nível 7',
  'Lembra do nosso treino? Você sempre sabia quando eu ia atacar.',
  'Dessa vez, escuta bem. Sete estrelas… e um só passo!',
  'À frente da tropa, Sabre-X Gottoms!',
  'Se ele causar dano de batalha, até uma carta da sua mão pode cair!'],
 63288573:['selene','Força Celeste - Ás - Kagari','#ff9975','Link 1',
  'Você contou quantas Magias eu já usei?',
  'Cada uma que ficou no meu Cemitério alimenta estas chamas.',
  'Força Celeste, autorização concedida. Decole, Kagari!',
  'Cem pontos de ataque por Magia. Agora, refaça as contas.']
}
export const order=[19899073,8252010,63288573,6983839,8264361,65741786]
export const frames=4
export function still(id,actor,speaker,step){
 const [,name,color,kind,...lines]=scenes[id]
 const panel=document.createElement('div')
 panel.className='cutPanel '+['declare','seal','call','together'][step-1]
 panel.style.setProperty('--ink',color)
 const add=(cls,src,alt='')=>{
  const img=new Image()
  img.className=cls
  img.alt=alt
  img.src=src
  panel.append(img)
  return img
 }
 if(step===1||step===3)add('shot','stills/'+actor+(step===1?'-gaze':'-call')+'.webp')
 if(step===2||step===4){
  add('shot','stills/'+id+'.webp')
  if(step===4){
   const box=document.createElement('div')
   box.className='cutArt'
   const printed=actor!=='hero'
   box.append(add(printed?'printed':'',(printed?'../pics/':'art/')+id+'.jpg',name))
   panel.append(box)
  }
  add('cutActor','../cast/draw-'+actor+'.webp')
 }
 const caption=document.createElement('div')
 caption.className='cutLine'
 caption.innerHTML='<b></b><span></span><i></i>'
 caption.querySelector('b').textContent=speaker
 caption.querySelector('span').textContent=lines[step-1]
 caption.querySelector('i').textContent=step+' / '+frames
 panel.append(caption)
 if(step===4){
  const badge=document.createElement('div')
  badge.className='cutTitle'
  badge.innerHTML='<em></em><strong></strong>'
  badge.querySelector('em').textContent=kind
  badge.querySelector('strong').textContent=name
  panel.append(badge)
 }
 return panel
}
// Cancel the automatic deadline on contact, before the browser dispatches
// click on release. A gesture belongs to the frame where it began.
export async function declaration(host,id,actor,speaker){
 const scene=document.createElement('div')
 scene.className='cutScene'
 const panels=Array.from({length:frames},(_,i)=>still(id,actor,speaker,i+1))
 const controls=document.createElement('div')
 controls.className='sceneControls'
 controls.innerHTML='<button>Pular cena</button><button>Anterior</button><button>Avançar</button><button>Auto ✓</button>'
 const [skip,prev,next,auto]=controls.children
 scene.append(panels[0],controls)
 host.append(scene)
 await new Promise(resolve=>{
  let timer,index=0,automatic=true,changed=-Infinity,contact,done=false
  function finish(){
   done=true
   clearTimeout(timer)
   scene.remove()
   resolve()
  }
  function schedule(){
   clearTimeout(timer)
   if(!automatic||done||contact)return
   const letters=panels[index].querySelector('span').textContent.length
   timer=setTimeout(()=>move(1,true),Math.max(3200,letters*62+550))
  }
  function sync(){
   prev.disabled=index===0
   next.textContent=index===frames-1?'Concluir':'Avançar'
   auto.textContent=automatic?'Auto ✓':'Auto'
   auto.setAttribute('aria-pressed',String(automatic))
   schedule()
  }
  function move(delta,timed=false){
   if(done)return
   if(!timed)automatic=false
   const target=index+delta
   if(target>=frames)return finish()
   if(target>=0){
    panels[index].replaceWith(panels[target])
    index=target
    changed=performance.now()
   }
   sync()
  }
  scene.onpointerdown=e=>{
   if(!e.isPrimary||e.target.disabled)return
   clearTimeout(timer)
   contact={index,tooSoon:performance.now()-changed<260}
  }
  scene.onpointercancel=()=>{contact=null;schedule()}
  scene.onpointerup=()=>{
   // A scroll or a release outside the button need not produce a click.
   const pending=contact
   setTimeout(()=>{if(contact===pending){contact=null;schedule()}},500)
  }
  scene.onclick=e=>{
   const start=contact
   contact=null
   if(e.target===skip)return finish()
   if(e.target===auto){automatic=!automatic;sync();return}
   if(e.detail&&start&&(start.index!==index||start.tooSoon)){schedule();return}
   move(e.target===prev?-1:1)
  }
  sync()
 })
}
// A declaration is public. Neither the target nor the outcome is inferred here.
const calls={
 19899073:['O selo se abriu! Murakumo, desperte seu poder!','Todas as cabeças, um só alvo! Ataque, Murakumo!'],
 6983839:['Solte uma matéria e concentre o vendaval!','Dragão Tornado, avance pelo olho da tempestade!'],
 8264361:['Dharc, abra o caminho entre as sombras!','Dharc, dispare a chama espectral!'],
 65741786:['Mascarena, conecte os circuitos!','Pista livre, Mascarena! Acelere!'],
 8252010:['Gottoms, dê o sinal aos Sabres!','Gottoms, espada em punho! Avançar!'],
 63288573:['Kagari, recupere a magia das cinzas!','Kagari, mergulhe em chamas!']
}
export function actionPanel(id,mode,speaker,actor,link){
 const [,name,color]=scenes[id]
 const panel=document.createElement('div')
 panel.className='cutPanel actionPose '+mode
 panel.style.setProperty('--ink',color)
 panel.innerHTML='<img class="shot"><div class="cutLine"><img class="glance" alt=""><b></b><span></span><i></i></div>'
 const image=panel.querySelector('.shot')
 image.src='stills/'+id+'-'+mode+'.webp'
 image.alt=name
 panel.querySelector('.glance').src='stills/'+actor+'-gaze.webp'
 panel.querySelector('b').textContent=speaker
 panel.querySelector('span').textContent=calls[id][mode==='attack'?1:0]
 panel.querySelector('i').textContent=mode==='attack'?'Ataque':link?'Efeito · Elo '+link:'Efeito'
 return panel
}
export async function actionScene(host,id,mode,speaker,actor,link){
 const panel=actionPanel(id,mode,speaker,actor,link)
 const image=panel.querySelector('.shot')
 // A missing illustration must never block the core.
 const loaded=await Promise.race([image.decode().then(()=>true,()=>false),new Promise(resolve=>setTimeout(()=>resolve(false),1200))])
 if(!loaded)return
 const scene=document.createElement('div')
 scene.className='cutScene'
 const skip=document.createElement('button')
 skip.textContent='Pular ›'
 scene.append(panel,skip)
 host.append(scene)
 await new Promise(resolve=>{
  const timer=setTimeout(resolve,3000)
  skip.onclick=()=>{clearTimeout(timer);resolve()}
 })
 scene.remove()
}
