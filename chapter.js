// [location, speaker (-1 = player), speech, optional choices, optional partner]
const chapter={
 13:['arena',0,'O primeiro sino. Era pra gente estar lá embaixo escolhendo quem começa. Por que você tá com essa cara?'],
 14:['arena',-1,'Meu pai mandou duas gravações. Na minha, eu tenho que impedir a Selene de vencer. Na dela, é o contrário.',null,0],
 15:['arena',0,'O Theo tem um aparelho que mistura gravações. Uma vez ele juntou meus roncos com a sirene da balsa. Ninguém percebeu a diferença.'],
 16:['workshop',3,'Encosta os dois discos aqui. Escuta o chiado entre as palavras. Tem uma terceira voz, bem baixinho.'],
 17:['workshop',9,'…se um de vocês vencer… a ponte escolhe uma cidade… e apaga a outra…'],
 18:['workshop',2,'Olha meus mapas contra a luz. Aqui fica a nossa Aion. Do outro lado do rio, essas mesmas ruas aparecem de ponta-cabeça.'],
 19:['workshop',3,'E olha o que caiu de dentro do seu relógio. Uma chave de prata. Reconhece?'],
 20:['workshop',-1,'É a da foto de amanhã. Se eu já estou com a chave, ainda dá tempo de mudar o que acontece depois.',null,3],
 21:['workshop',4,'Achei a garota que gravou a mensagem! Ela me deu duas pistas. Só dá tempo de seguir uma antes do segundo sino.',[['Procurar a capitã Nara',22],['Subir até Orion',25]]],
 22:['port',6,'Seu pai pagou a travessia com esta moeda. Quando ela cai de pé, aparece uma escada no meio da água.'],
 23:['port',-1,'Tem uma ranhura na borda… A chave encaixa aqui. Nara, segura o leme!',null,6],
 24:['port',6,'Olha os degraus! Tem alguém batendo por baixo deles. Três pancadas curtas, duas longas. Guarda esse ritmo.',[['Correr até a ponte',28]]],
 25:['stars',7,'Olhe pela lente. Na outra Aion, a Lua está sob os nossos pés. E tem uma menina no alto da torre acendendo uma lanterna.'],
 26:['stars',-1,'Três piscadas curtas, duas longas. Quando ergo a chave contra a lente, ela acena pra mim!',null,7],
 27:['stars',7,'Leve este espelho. Na ponte, devolva o sinal. Se ela responder, as duas cidades ainda dividem o mesmo instante.'],
 28:['bridge',5,'Segundo sino! A ponte está fechada. Até a comandante deixou a espada comigo antes de atravessar.'],
 29:['bridge',0,'Ivo, quando a gente treinava junto, qual era o sinal pra pedir cobertura?'],
 30:['bridge',5,'Três curtos e dois longos… Espera. É o que eu tô ouvindo desde ontem. Vai! Eu seguro a passagem.'],
 31:['bridge',-1,'',null,1],
 32:['bridge',9,'Selene! Se conseguir me ouvir, tira o disco de duelo do suporte. O placar está ligado à ponte!'],
 33:['bridge',1,'Íris? Eu esperei dez anos pra ouvir sua voz. Repete o que você me disse antes de atravessar. Por favor.'],
 34:['bridge',9,'Que eu ia devolver seu casaco. Ainda tá comigo. E ainda tem aquele botão azul que você costurou torto.'],
 35:['bridge',1,'É ela. Eu ia vencer a final pra trazer minha irmã de volta. Seu pai nunca me contou o que ia acontecer com esta Aion.'],
 36:['bridge',8,'Se vocês estão ouvindo isto, conseguiram juntar as gravações. A ponte apagava qualquer aviso direto. Tive de esconder a voz da Íris no chiado das duas gravações.'],
 37:['bridge',-1,'Você podia ter confiado em mim, pai. Eu quase fiz exatamente o que você mandou.',null,8],
 38:['bridge',1,'Vamos duelar longe da ponte. Assim ela não escolhe qual das cidades apagar. Quem ganhar leva a chave da torre.'],
 39:['arena',0,'Eu apito a final com o placar desligado. Mira leva a chave do prêmio até a torre. E, desta vez, vocês dois voltam.',[['Enfrentar Selene', 'duel'],['Pensar no plano', 40]]],
 40:['arena',1,'Pode treinar com o Kael se precisar. Quando estiver pronto, eu vou estar aqui.',[['Começar a final','duel'],['Treinar com Kael','practice']]],
 41:['arena',1,'Você venceu. Olha pro placar… zero a zero. Pela primeira vez, o futuro não sabe o que a gente fez.'],
 42:['bridge',4,'A chave do prêmio abriu a torre! A escada voltou. E sabe aquele bilhete que você ainda não tinha escrito? Tá na hora.'],
 43:['bridge',-1,'“Íris, segue as luzes. A sua irmã tá te esperando.” No pingo do i, desenho uma estrela.',null,4],
 44:['bridge',9,'Você esqueceu o acento no envelope de novo. Mas eu reconheci a estrelinha. E segui as luzes.'],
 45:['bridge',1,'Você cresceu… e continua roubando meus casacos. Vem cá, Íris.'],
 46:['bridge',0,'O terceiro sino tocou e ainda estamos todos aqui. Até o seu relógio voltou a andar. Oito e dezesseis!'],
 47:['bridge',8,'Filho, sou eu. Desta vez é ao vivo. O relógio daqui também andou um minuto. Agora eu preciso que você encontre a Zona Zero.'],
 48:['bridge',-1,'Pai? Espera! …A chave esquentou na minha mão. Onde antes havia um buraco, surgiu uma porta.',[['Rever o capítulo',13],['Explorar Aion','map'],['Voltar ao título','home']]]
}
function chapterView(i,n,note){
 const [place,id,words,choices,partner=-1]=chapter[i]
 const line=i===31?(s.route===22?'Giro a moeda na chave e bato na pedra. Três curtas, duas longas. A água responde com a voz de uma garota.':'Aponto o espelho pra torre invertida. Três flashes curtos, dois longos. Uma voz atravessa o vidro.'):words
 const who=id===-1?n:id===8?'Pai':id===9?(i<33?'Voz na fenda':'Íris'):residents[id][0]
 const actions=(choices||[['Avançar ▶',i+1]]).map(([label,k],j)=>btn(label,'chapterChoice('+JSON.stringify(k).replaceAll('"',"'")+')',j?'':'gold')).join('')
 const mode=id===-1?'hero':id===0&&i!==15&&i!==46?'serious':id===1&&i===33?'angry':'talk'
 view('places/'+place,topbar('Cap. 02 · '+(i===48?'Fim do capítulo':'O terceiro sino')+note)+'<article><b>'+who+'</b><p>'+line+'</p>'+actions+'</article>',actors(id===-1?partner:id,mode))
}
function chapterChoice(k){
 if(k==='home')return home()
 if(k==='map')return city(false)
 if(k==='duel'||k==='practice'){
  const frame=document.createElement('iframe')
  frame.id='arenaFrame'
  frame.title=k==='duel'?'Final de Aion':'Treino com Kael'
  frame.src=k==='duel'?'duelo/?rival=selene&final=1':'duelo/'
  frame.dataset.chapter=k
  document.body.append(frame)
  aionMusic.change('ruptura')
  frame.focus()
  return
 }
 if(k===22||k===25)s.route=k
 if(k===13){replay=true;delete s.route}
 go(k)
}
function finalResult(){
 const frame=document.querySelector('#arenaFrame')
 if(frame?.dataset.chapter!=='duel'||![39,40].includes(s.step))return
 go(41)
 aionMusic.change('ruptura')
 frame.dataset.chapter='won'
}
