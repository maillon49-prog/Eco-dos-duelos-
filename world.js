function duel(i){
 const url='duelo/'+(i?'?rival=selene':'')
 if(!screenMode.active()){location.href=url;return}
 aionMusic.change('ruptura')
 const frame=document.createElement('iframe')
 frame.id='arenaFrame';frame.title='Arena de Aion';frame.src=url
 document.body.append(frame)
 frame.focus()
}
function leaveArena(){
 const frame=document.querySelector('#arenaFrame')
 const route=frame?.dataset.chapter
 frame?.remove()
 if(route)return go(route==='won'?41:40)
 home()
}
let position=.5, campaign=false
const residents=[
 ['Kael','Sabre-X',29,55,'#ee6622','#24895d','Você viu o relógio? Dá tempo de treinar antes do torneio. Prometo pegar leve… talvez.'],
 ['Selene','Força Celeste',72,35,'#dceafd','#416cd8','Não atravesse a ponte depois do terceiro sino. A cidade do outro lado ainda não existe.'],
 ['Lia','Cartógrafa',9,57,'#814bb3','#d65474','A arena fica a oeste. Para achar a torre, siga o rio para leste.'],
 ['Theo','Relojoeiro',42,30,'#643530','#d59740','Todos os relógios pararam às oito e quinze. Só o da sua casa anda para trás.'],
 ['Mira','Mensageira',58,60,'#22aaaf','#bf355e','Acabei de entregar um bilhete seu. O estranho é que você ainda não escreveu.'],
 ['Ivo','Guarda',90,60,'#323754','#458293','O acesso à Zona Zero foi fechado. Ordens da comandante Selene.'],
 ['Nara','Capitã da balsa',20,73,'','','Na travessia de hoje, um homem pagou com uma moeda de amanhã. Ele tinha os seus olhos.'],
 ['Orion','Astrônomo',87,26,'','','Apaguei as luzes da torre pra ver as estrelas. Adivinha o que apareceu no lugar da Lua?']]
function mini([name,job,x,y,hair,coat],i){
 return `<button class="mini" style="left:${x}%;top:${y}%" onclick="meet(${i})">
 <img alt="" draggable="false" src="mini${i}.webp" class="sprite" >${name}</button>`
}
function city(story=campaign){
 campaign=story
 const sites=['Arena','Casa','Torre Chronos']
 view('map',`<div class="pan"><div class="city"><div class="districts"><img src="places/west.webp" alt=""><img src="places/center.webp" alt=""><img src="places/east.webp" alt=""></div>${residents.map(mini).join('')}
 ${sites.map((name,j)=>`<button class="spot" style="left:${[19,50,80][j]}%;top:${[33,52,49][j]}%" onclick="visit(${j})">${story&&s.seen.includes(j+7)?'✓':'◆'} ${name}</button>`).join('')}</div></div>
 <header><strong>AION　◷ ${save?.step>=46?'08:16':'08:15'}</strong><nav>${btn('Locais','directory()')}${btn('Menu','home()')}</nav></header>
 <div class="guide">${story?s.seen.length+'/3 marcas · Arena, Casa e Torre Chronos':'Deslize para explorar Aion'}<div><i></i></div></div><div id="talk"></div>`)
 const pan=ui.querySelector('.pan'),indicator=ui.querySelector('.guide i')
 const update=()=>{position=(pan.scrollLeft+pan.clientWidth/2)/pan.scrollWidth;indicator.style.width=100*pan.clientWidth/pan.scrollWidth+'%';indicator.style.left=100*pan.scrollLeft/pan.scrollWidth+'%'}
 const center=()=>{pan.scrollLeft=position*pan.scrollWidth-pan.clientWidth/2;update()}
 center();pan.onscroll=update
 window.onresize=()=>{if(pan.isConnected)center()}
 let drag
 pan.onpointerdown=e=>{if(e.pointerType==='mouse')drag=[e.clientX,pan.scrollLeft]}
 pan.onpointermove=e=>{if(drag&&e.buttons&&Math.abs(e.clientX-drag[0])>5){pan.setPointerCapture(e.pointerId);pan.scrollLeft=drag[1]+drag[0]-e.clientX}}
 pan.onpointerup=pan.onpointercancel=()=>drag=null
}
function visit(j){
 if(campaign)return go(7+j)
 if(j!==1)return meet(j===0?0:1)
 panel(-1,'O bilhete continua sobre a mesa. Volte ao menu para jogar a história.')
}
function meet(i){panel(i,residents[i][1],btn('Conversar','speak('+i+')')+(i<2?btn('Duelar','duel('+i+')','gold'):'')+(i<2?btn('Presentear','gift('+i+')'):'')+(i===0?btn('Convidar','invite()'):''))}

let bonds={}
try{bonds=JSON.parse(localStorage.aionBonds||'{}')}catch{}
function remember(){try{localStorage.aionBonds=JSON.stringify(bonds)}catch{}}
function gift(i){
 if(bonds[i])return panel(i,'Ainda tenho o seu presente. Guarde o próximo para outro amigo!')
 bonds[i]=1;remember();panel(i,i?'Um cristal da fenda? A luz dele me lembra o céu de casa. Obrigada.':'Pão de mel! Até que enfim alguém pensou no café da manhã.')
}
function invite(){
 if(!bonds[0])return panel(0,'Antes de formar uma dupla, vamos resolver uma coisa… tem algo pra comer?')
 bonds.partner=true;remember();panel(0,'Fechado! Pode contar comigo como parceiro no torneio.')
}
function panel(i,msg,actions='',next){
 const talk=document.getElementById('talk')
 const mood=msg===residents[i]?.[1]?'quiet':i===0&&next?'serious':i===1&&msg.includes('presente')?'angry':'talk'
 const [file,place]=places.find(p=>p[2].includes(i))||['bedroom','Casa']
 talk.innerHTML=`<div class="shade local" style="background-image:url(${i<0?'':'places/'}${file}.webp)"><div class="location">${place}</div>${i<0?'':actors(i,mood)}<article><b>${residents[i]?.[0]||'Casa'} ${i>=0&&i<2?(bonds[i]?'♥♥':'♥♡'):''} ${!i&&bonds.partner?' · Parceiro':''}</b><p>${msg}</p>${actions}${next?btn(next===6?'Mapa de Aion':'Avançar','go('+next+')'):btn('Voltar','closeTalk()')}</article></div>`
}
function closeTalk(){document.getElementById('talk').innerHTML=''}
function encounter(i,line,next){city(true);panel(i,line,'',next)}

const places=[
 ['arena','Arena do Poente',[0,5]],
 ['workshop','Oficina dos Ponteiros',[3,2]],
 ['port','Cais das Flores',[6,4]],
 ['stars','Observatório Chronos',[7,1]]
]
const topics=[
 [['De onde veio sua espada?','Meu irmão a forjou. Se você olhar bem de perto, vai ver as marcas dos meus dentes. Eu tinha dois anos.'],['E se perdermos?','A gente treina e volta amanhã. Só me promete que, se amanhã não chegar, você vai me procurar.']],
 [['Por que a ponte?','Uma vez deixei minha irmã atravessar. Todo ano, no mesmo dia, ouço os passos dela voltando.'],['E se eu for com você?','Você confia muito fácil. Mas… se ouvir passos do outro lado, me chama antes de ir.']],
 [['Você desenhou esse mapa?','Desenhei sete. Ponha um em cima do outro e as ruas formam um relógio. Falta achar o ponteiro.'],['O que é esse ponto azul?','O cais. Marca onde a balsa atracou ontem. Hoje fica três quarteirões mais longe.']],
 [['Consegue consertar o meu?','Consigo. Mas alguém inverteu as engrenagens de propósito. Seu pai usava essa mesma chave de prata.'],['Por que oito e quinze?','Foi a hora em que a primeira fenda se abriu. Eu tinha seis anos. Meu avô saiu dela com cinco.']],
 [['Quem recebeu o bilhete?','Uma garota de uniforme azul. Leu, riu e disse que você ainda erra o nome dela.'],['Como era a letra?','Torta. E no lugar do pingo do i tinha uma pequena estrela. Quer experimentar escrever assim?']],
 [['Quem passou pela guarda?','Um relojoeiro com uma caixa vazia. Quando voltou, a caixa fazia barulho de mar.'],['Você conhece Selene?','Ela me deu este apito. Disse que, se um dia eu a visse sorrir, era pra soar o alarme.']],
 [['Onde ele desceu?','No meio da baía. Havia uma escada de pedra sobre a água. Ele subiu até o último degrau e sumiu.'],['Posso ver a moeda?','Toma. Vira de lado, na luz. Tá vendo? De um lado tem a torre. Do outro, só o buraco que ela deixou.']],
 [['Outra Aion?','De cabeça pra baixo! Aproximei a lente e vi a mim mesmo olhando de volta. Ele parecia bem mais velho.'],['Posso olhar?','Claro. Gira esse anel de cobre. Devagar… Viu a luz piscando na arena? É um pedido de socorro.']]
]
function directory(){
 document.getElementById('talk').innerHTML=`<div class="shade atlas"><div class="book"><div class="bookTitle">Locais de Aion ${btn('Voltar','closeTalk()')}</div><div class="destinations">${places.map(([file,title,ids])=>`<div style="background-image:linear-gradient(transparent,#021127f5),url(places/${file}.webp)"><b>${title}</b>${ids.map(i=>btn(residents[i][0],'meet('+i+')')).join('')}</div>`).join('')}</div></div></div>`
}
function speak(i,k){
 const choices=topics[i].map(([label],j)=>j===k?'':btn(label,'speak('+i+','+j+')')).join('')
 panel(i,k===undefined?residents[i][6]:topics[i][k][1],choices)
}
