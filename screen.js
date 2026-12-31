// Use the parent document while an arena is embedded in a full-screen story.
const screenMode=(()=>{
 let doc=document
 try{if(window.frameElement?.id==='arenaFrame')doc=parent.document}catch{}
 const root=doc.documentElement
 const active=()=>!!(doc.fullscreenElement||doc.webkitFullscreenElement)
 const available=!!(doc.fullscreenEnabled||doc.webkitFullscreenEnabled)
 function sync(){
  for(const el of document.querySelectorAll('[data-full]')){
   el.hidden=!available
   el.textContent=active()?'↙ Sair da tela cheia':'⛶ Tela cheia'
   el.setAttribute('aria-pressed',String(active()))
   el.onclick=async()=>{
    try{
     if(active())await (doc.exitFullscreen||doc.webkitExitFullscreen).call(doc)
     else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
    }catch{el.textContent='Tela cheia indisponível'}
    if(el.closest('dialog'))el.closest('dialog').close()
   }
  }
 }
 window.addEventListener('pageshow',()=>{
  for(const event of ['fullscreenchange','webkitfullscreenchange'])doc.addEventListener(event,sync)
  sync()
 })
 window.addEventListener('pagehide',()=>{for(const event of ['fullscreenchange','webkitfullscreenchange'])doc.removeEventListener(event,sync)})

 return {sync,active}
})()
