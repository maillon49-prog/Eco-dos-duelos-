// Each scene uses two still panels. The four loose illustrations and the
// printed card faces come from the player's collection.
export const scenes={
 19899073:['hero','Ame no Murakumo no Mitsurugi','#df9fff','Naquela manhã, o relógio andou pra trás. Hoje, quem decide o próximo segundo sou eu!','Ergue as oito cabeças, Ame no Murakumo!'],
 6983839:['hero','Dragão Tornado','#8de3ff','Tá ouvindo esse assobio? É o vento mudando de lado.','Varra o campo, Dragão Tornado!'],
 8264361:['hero','Dharc, o Encantador das Trevas, Sombrio','#ff957e','Até a sombra de uma carta guarda uma lembrança.','Dharc, traga essa lembrança de volta!'],
 65741786:['hero','I:P Mascarena','#71ffed','Tem uma brecha na fenda. Só preciso de alguém rápido o bastante.','É contigo, Mascarena!'],
 8252010:['kael','Sabre-X Gottoms','#ffcc73','Lembra da nossa primeira luta? Eu prometi que um dia ia te mostrar essa carta.','À frente da tropa, Gottoms!'],
 63288573:['selene','Força Celeste - Ás - Kagari','#ff8069','Já vi o fim deste duelo em três linhas do tempo. Quer saber o que elas têm em comum?','O céu em chamas. Kagari, decole!']
}
export const order=[19899073,8252010,63288573,6983839,8264361,65741786]
export function still(id,actor,speaker,second){
 const [,name,color,first,last]=scenes[id]
 const panel=document.createElement('div')
 panel.className='cutPanel '+(second?'together':'declare')
 panel.style.setProperty('--ink',color)
 panel.innerHTML='<div class="cutArt"><img></div><img class="cutActor" alt=""><div class="cutLine"><b></b><span></span></div>'
 const art=panel.querySelector('.cutArt img')
 const printed=id==8252010||id==63288573
 art.classList.toggle('printed',printed)
 art.src=(printed?'../pics/':'art/')+id+'.jpg'
 art.alt=name
 panel.querySelector('.cutActor').src='../cast/draw-'+actor+'.webp'
 panel.querySelector('b').textContent=speaker
 panel.querySelector('span').textContent=second?last:first
 return panel
}
export async function declaration(host,id,actor,speaker){
 const scene=document.createElement('div')
 scene.className='cutScene'
 const first=still(id,actor,speaker,false),last=still(id,actor,speaker,true)
 const skip=document.createElement('button')
 skip.textContent='Pular ›'
 scene.append(first,skip)
 host.append(scene)
 await new Promise(resolve=>{
  let timer,second=false
  function finish(){
   clearTimeout(timer)
   scene.remove()
   resolve()
  }
  function next(){
   if(second)return finish()
   clearTimeout(timer)
   second=true
   first.replaceWith(last)
   timer=setTimeout(finish,3000)
  }
  skip.onclick=e=>{e.stopPropagation();finish()}
  scene.onclick=next
  timer=setTimeout(next,Math.max(3200,scenes[id][3].length*55))
 })
}
