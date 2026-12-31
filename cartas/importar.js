const picker=document.querySelector('#pack')
picker.onchange=async()=>{
 const file=picker.files[0]
 if(!file)return
 picker.disabled=true
 const note=document.querySelector('#status')
 try{
  await loaded
  if(file.size>150*1024**2)throw Error('ZIP acima de 150 MB.')
  const chosen=new Map()
  let total=0
  const entries=fflate.unzipSync(new Uint8Array(await file.arrayBuffer()),{filter(entry){
   const match=entry.name.split('/').pop().match(/^(\d{1,10})\.(jpe?g|png|webp)$/i)
   const name=match&&labels[Number(match[1])]
   if(!name||chosen.has(name)||!entry.originalSize||entry.originalSize>8*1024**2)return false
   total+=entry.originalSize
   if(total>180*1024**2)throw Error('Divida as imagens em arquivos menores.')
   chosen.set(name,entry.name)
   return true
  }})
  let saved=0,failed=0
  for(const [name,path] of chosen){
   const ext=path.split('.').pop().toLowerCase()
   const blob=new Blob([entries[path]],{type:'image/'+(ext==='jpg'?'jpeg':ext)})
   const result=await storePhoto(name,blob)
   if(result.startsWith('Imagem salva'))saved++
   else failed++
   delete entries[path]
   note.textContent='Processando '+(saved+failed)+' de '+chosen.size
  }
  if(saved)group.value="Todas"
  render()
  note.textContent=chosen.size?saved+' fotos salvas. '+failed+' não salvas. '+Object.values(labels).filter(n=>!art.has(n)).length+' cartas ainda sem foto.':'Não encontrei imagens com códigos dos três decks.'
 }catch(e){note.textContent='Não consegui ler o ZIP. '+(/^(ZIP acima|Divida as imagens)/.test(e.message)?e.message:'Confira se o arquivo está completo e tente novamente.')}
 finally{picker.value='';picker.disabled=false}
}
