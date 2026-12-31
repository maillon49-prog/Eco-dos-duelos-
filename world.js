function duel(i){
 const url='duelo/'+(i?'?rival=selene':'')
 if(!screenMode.active()){location.href=url;return}
 const frame=document.createElement('iframe')
 frame.id='arenaFrame';frame.title='Arena de Aion';frame.src=url
 document.body.append(frame)
 frame.focus()
}
function leaveArena(){document.querySelector('#arenaFrame')?.remove();home()}
let position=.5, campaign=false
const residents=[
 ['Kael','Sabre-X',32,56,'#ee6622','#24895d','Você viu o relógio? Dá tempo de treinar antes do torneio. Prometo pegar leve… talvez.'],
 ['Selene','Força Celeste',69,35,'#dceafd','#416cd8','Não atravesse a ponte depois do terceiro sino. A cidade do outro lado ainda não existe.'],
 ['Lia','Cartógrafa',9,57,'#814bb3','#d65474','A arena fica a oeste. Para achar a torre, siga o rio para leste.'],
 ['Theo','Relojoeiro',44,29,'#643530','#d59740','Todos os relógios pararam às oito e quinze. Só o da sua casa anda para trás.'],
 ['Mira','Mensageira',58,60,'#22aaaf','#bf355e','Acabei de entregar um bilhete seu. O estranho é que você ainda não escreveu.'],
 ['Ivo','Guarda',90,60,'#323754','#458293','O acesso à Zona Zero foi fechado. Ordens da comandante Selene.']]
function mini([name,job,x,y,hair,coat],i){
 return `<button class="mini" style="left:${x}%;top:${y}%" onclick="meet(${i})">
 <img alt="" draggable="false" src="mini${i}.webp">${name}</button>`
}
function city(story=campaign){
 campaign=story
 const sites=['Arena','Casa','Torre Chronos']
 view('map',`<div class="pan"><div class="city">${residents.map(mini).join('')}
 ${sites.map((name,j)=>`<button class="spot" style="left:${[19,50,80][j]}%;top:${[33,52,49][j]}%" onclick="visit(${j})">${story&&s.seen.includes(j+7)?'✓':'◆'} ${name}</button>`).join('')}</div></div>
 <header><strong>AION　◷ 08:15</strong>${btn('Menu','home()')}</header>
 <div class="guide">${story?s.seen.length+'/3 marcas · Arena, Casa e Torre Chronos':'Deslize e toque em um duelista'}<div><i></i></div></div><div id="talk"></div>`)
 const pan=ui.querySelector('.pan'),indicator=ui.querySelector('.guide i')
 const update=()=>{position=(pan.scrollLeft+pan.clientWidth/2)/pan.scrollWidth;indicator.style.width=100*pan.clientWidth/pan.scrollWidth+'%';indicator.style.left=100*pan.scrollLeft/pan.scrollWidth+'%'}
 pan.scrollLeft=position*pan.scrollWidth-pan.clientWidth/2;update();pan.onscroll=update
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
function speak(i){panel(i,residents[i][6])}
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
 const mood=actions&&i<2?'quiet':i===0&&next?'serious':i===1&&msg.includes('presente')?'angry':'talk'
 talk.innerHTML=`<div class="shade">${i<0?'':actors(i,mood)}<article><b>${residents[i]?.[0]||'Casa'} ${i>=0&&i<2?(bonds[i]?'♥♥':'♥♡'):''} ${!i&&bonds.partner?' · Parceiro':''}</b><p>${msg}</p>${actions}${next?btn(next===6?'Mapa de Aion':'Avançar','go('+next+')'):btn('Voltar','closeTalk()')}</article></div>`
}
function closeTalk(){document.getElementById('talk').innerHTML=''}
function encounter(i,line,next){city(true);panel(i,line,'',next)}
