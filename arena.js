// Treinos fechados. Sem respostas do adversário ou efeitos opcionais.
const rulesUrl=new URL('duelo/rules.json?v=8',document.currentScript.src)
let albumTexts
const art=new Map(Object.entries(labels).map(([id,name])=>[name,new URL('pics/'+id+'.jpg',document.currentScript.src).href]))
const database=new Promise(resolve=>{
 try{
  const request=indexedDB.open('aion-images',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('cards')
  request.onerror=request.onblocked=()=>resolve(null)
  request.onsuccess=()=>resolve(request.result)
 }catch{resolve(null)}
})
const loaded=database.then(db=>new Promise(resolve=>{
 if(!db)return resolve()
 const cursor=db.transaction('cards').objectStore('cards').openCursor()
 cursor.onerror=()=>resolve()
 cursor.onsuccess=()=>{
  const row=cursor.result
  if(!row)return resolve()
  art.set(row.key,URL.createObjectURL(row.value))
  row.continue()
 }
})).catch(()=>{})
async function storePhoto(name,file){
 const url=URL.createObjectURL(file)
 const test=new Image()
 test.src=url
 try{await test.decode()}catch{URL.revokeObjectURL(url);return 'Imagem inválida. Escolha PNG, JPEG ou WebP.'}
 if(art.has(name))URL.revokeObjectURL(art.get(name))
 art.set(name,url)
 try{
  const db=await database
  await new Promise((ok,fail)=>{
   const tx=db.transaction('cards','readwrite')
   tx.oncomplete=ok;tx.onabort=fail
   tx.objectStore('cards').put(file,name)
  })
  return 'Imagem salva neste navegador.'
 }catch{return 'Sem armazenamento. Imagem disponível só nesta sessão.'}
}
function effect(kind,msg){
 const el=document.createElement('div')
 el.className='fx '+kind
 el.textContent=msg
 ui.querySelector('.table').append(el)
 setTimeout(()=>el.remove(),1550)
}

async function train(round=0,fromMap=false){
 await loaded
 const tough=round===1
 const enemy=tough?'Sabre-XX Faultroll':'Sabre-X Airbellum'
 let attack=tough?2400:1600, lp=tough?200:1400, mine=200
 let summoned=false,spell=true,cost=false,ended=false,lostManju=false
 let log='Kael — É sua Fase Principal 1. Zere meus pontos neste turno! Sem respostas ou efeitos opcionais.'
 function paint(){
  let actions=[]
  if(ended){
   if(!lp&&!tough)actions.push(btn('Próximo desafio ▶','train(1,'+fromMap+')','gold'))
   actions.push(btn('Repetir','train('+round+','+fromMap+')'))
  }else if(cost){
   actions.push(btn('Enviar Manju','discard(true)'),btn('Enviar Florescer de Cinzas','discard(false)'),btn('Cancelar','cancelCost()'))
  }else{
   if(!summoned)actions.push(btn('Invocar Manju','summon()'))
   if(spell)actions.push(btn(tough?'Ativar Gota Proibida':'Ativar Raigeki','cast()'))
   if(summoned)actions.push(btn(attack?'Atacar o monstro':'Ataque direto','battle()','gold'))
  }
  const hand=[!lostManju&&!summoned&&'Manju das Dez Mil Mãos',spell&&(tough?'Gota Proibida':'Raigeki'),tough&&(spell||lostManju&&mine>0)&&'Florescer de Cinzas & Primavera Feliz'].filter(Boolean)
  const cards=[
   ['Manju das Dez Mil Mãos','Manju','★ 4 · Fada','ATK 1400 / DEF 1000','Ao ser Invocado por Invocação-Normal ou Virar, pode buscar um Monstro ou Magia de Ritual. Efeito opcional fora deste treino.'],
   [enemy,tough?'Faultroll':'Airbellum',tough?'★ 6 · Guerreiro':'★ 3 · Besta', 'ATK '+attack+' / DEF '+(tough?1800:200),tough?'Pode reviver um Sabre-X de Nível 4 ou menor do Cemitério uma vez por turno.':'Se causar dano por ataque direto, faz o oponente descartar uma carta aleatória.'],
   [tough?'Gota Proibida':'Raigeki',tough?'Gota Proibida':'Raigeki',tough?'Magia rápida':'Magia normal','',tough?'Envie outra carta ao Cemitério para reduzir pela metade o ATK de um monstro adversário e negar seus efeitos até o fim do turno.':'Destrói todos os monstros que seu oponente controla.'],
   ['Florescer de Cinzas & Primavera Feliz','Florescer','★ 3 · Zumbi','ATK 0 / DEF 1800','Pode negar determinados efeitos que movem cartas do Deck. Aqui pode pagar o custo de Gota Proibida.']
  ]
  const tile=id=>`<button class="tile c${id}" aria-label="Examinar ${cards[id][0]}" onclick="inspectCard(${id})">${art.has(cards[id][0])?'<img src="'+art.get(cards[id][0])+'">':cards[id][1]}${id<2?'<em>'+(id?attack:1400)+'</em>':''}</button>`
  const row=id=>'<div class="row">'+Array.from({length:5},(_,j)=>'<div>'+(j===2&&id!=null?tile(id):'')+'</div>').join('')+'</div>'
  const phase=ended&&!lostManju||!mine?3:2
  view('map',`<div class="board">
  <aside></aside><div class="table">
  <div class="score"><img src="cast/avatar-hero.webp"><span><span class="playerName">${esc(save?.name||'Você')}</span> ${mine} PV</span><small>Treino ${round+1}/2</small><span>${lp} PV　Kael</span><img src="cast/avatar-kael.webp"></div>
  <div class="mat">${row()}${row(attack?1:null)}<div class="phase">${['Com','Apo','P1','Bat','P2','Fim'].map((x,j)=>j===phase?'<strong>'+x+'</strong>':x).join('　')}</div>${row(summoned?0:null)}${row()}</div>
  <div class="hand">${hand.map(n=>tile(cards.findIndex(c=>c[0]===n))).join('')}</div>
  <div class="console"><p aria-live="polite">${ended?(lp?'Tente novamente · ':'Vitória · '):''}${log}</p><div class="moves">${actions.join('')}${btn(fromMap?'Mapa':'Menu',fromMap?'city()':'home()')}</div></div>
  </div></div>`)
  window.inspectCard=id=>{
   const [name,short,type,stats,desc]=cards[id]
   ui.querySelector('aside').innerHTML=`<b>${name}</b><label class="official">${art.has(name)?'<img src="'+art.get(name)+'">':'＋ Adicionar foto'}<input hidden type=file accept="image/png,image/jpeg,image/webp"></label><strong>${type}</strong><div>${stats}</div><p>${desc}</p>`
   ui.querySelector('input').onchange=async e=>{
    const f=e.target.files[0];if(!f)return
    const board=ui.querySelector('.board')
    const status=await storePhoto(name,f)
    if(board.isConnected){paint();inspectCard(id);effect('saved',status)}
   }
  }
  inspectCard(summoned?0:attack?1:0)
 }
 Object.assign(window,{
  summon(){summoned=true;log='Manju entrou em posição de ataque. Confira o ATK antes de batalhar.';paint();effect('summon','Manju · ATK 1400')},
  cast(){if(tough){cost=true;log='Envie uma carta da mão ou do campo ao Cemitério para reduzir o ATK de Faultroll pela metade e negar seus efeitos.'}
   else{attack=0;spell=false;log='Raigeki destruiu Airbellum. O caminho está livre para um ataque direto.'}paint();if(!tough)effect('bolt','Raigeki · Airbellum destruído')},
  cancelCost(){cost=false;log='Escolha sua próxima jogada.';paint()},
  discard(manju){if(manju){lostManju=true;ended=true;summoned=false;cost=false;spell=false;attack=1200;log='Kael — Faultroll perdeu metade do ATK, mas você enviou seu único atacante ao Cemitério. Tente enviar outra carta.';paint();effect('drop','ATK 2400 → 1200');return}
   cost=false;spell=false;attack=1200;log='Faultroll ficou com 1200 de ATK. A diferença de ATK vira dano de batalha.';paint();effect('drop','Gota Proibida · ATK 2400 → 1200')},
  battle(){let damage=1400-attack;ended=true
   if(damage<0){mine=0;lostManju=true;summoned=false;log='Kael — Meu monstro era mais forte. Use sua Magia antes de atacar!'}
   else{lp=0;attack=0;log=tough?'200 de dano! Kael — Tá bom, você ganhou. Agora olha a hora… O relógio da arena voltou a andar!':'1400 de dano direto! Kael — Agora quero ver você vencer com meu Faultroll em campo.'}
   paint();effect('hit',(damage<0?'Você':'Kael')+' −'+Math.abs(damage)+' PV')}
 })
 paint()
}

// Leitura ampliada no álbum e na arena, sem alterar o estado do duelo.
document.addEventListener('click',event=>{
 const image=event.target.closest('article img[loading], .card img, img.thumb')
 if(!image)return
 const dialog=document.createElement('dialog')
 dialog.style.cssText='background:#08122a;color:white;border:1px solid #859ace;border-radius:10px;padding:8px;max-width:96vw;max-height:98dvh;text-align:center'
 const full=new Image()
 full.src=image.src
 full.alt=image.alt||image.closest('article')?.querySelector('b')?.textContent||'Carta'
 full.style.cssText='display:block;max-height:82dvh;max-width:88vw;width:auto;height:auto;object-fit:contain'
 const close=document.createElement('button')
 close.textContent='Fechar'
 close.style.marginTop='6px'
 const name=full.alt
 const code=Object.keys(labels).find(id=>labels[id]===name)
 const heading=document.createElement('strong')
 heading.textContent=name
 heading.style.cssText='display:block;color:#ffe291;margin:6px'
 const description=document.createElement('p')
 description.style.cssText='text-align:left;white-space:pre-line;line-height:1.45;margin:12px auto;max-width:min(83vw,32em)'
 if(code){
  description.textContent='Carregando efeito…'
  full.style.margin='auto'
  full.style.maxHeight='58dvh'
  albumTexts??=fetch(rulesUrl).then(async response=>{
   if(!response.ok)throw Error()
   const {cards}=await response.json()
   return Object.fromEntries(Object.entries(cards).map(([id,c])=>[id,c.desc]))
  })
  albumTexts.then(texts=>{description.textContent=texts[code]}).catch(()=>{
   albumTexts=null
   description.textContent='Não foi possível carregar o efeito. Confira sua conexão e tente novamente.'
  })
 }
 dialog.append(heading,full,description,close)
 document.body.append(dialog)
 close.onclick=full.onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 dialog.showModal()
})
