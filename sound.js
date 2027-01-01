(() => {
 const base = new URL('music/',document.currentScript.src)
 const embedded = window !== parent && document.querySelector('#hand')
 let player
 try { if(embedded) player = parent.aionMusic } catch {}
 if(!player){
  const audio = new Audio()
  audio.loop=true
  audio.preload='none'
  let track, enabled=true, unlocked=false
  try {enabled=localStorage.aionMusic!=='off'}catch{}
  audio.volume=.3
  function play(){
   if(!enabled||document.hidden) audio.pause()
   else if(unlocked && audio.paused) audio.play().catch(()=>{})
  }
  function unlock(){unlocked=true;play()}
  for(const event of ['click','keydown','pageshow','visibilitychange']){
   if(event==='pageshow')window.addEventListener(event,()=>{
    try{enabled=localStorage.aionMusic!=='off'}catch{}
    const button=document.querySelector('.song')
    if(button)button.textContent=player.label
    play()
   })
   else document.addEventListener(event,event==='visibilitychange'?play:unlock,true)
  }
  window.addEventListener('pagehide',()=>audio.pause())
  player={
   audio,unlock,
   change(name){
    if(track===name)return
    track=name
    audio.src=new URL(name+'.mp3',base)
    play()
   },
   toggle(){
    enabled=!enabled
    try{localStorage.aionMusic=enabled?'on':'off'}catch{}
    unlock()
   },
   get label(){return enabled?'Desligar música':'Ligar música'}
  }
  player.change(document.querySelector('#hand')?'ruptura':'aion')
 }else document.addEventListener('click',player.unlock,true)
 window.aionMusic=player
 window.songButton=()=>'<button class="song" onclick="aionMusic.toggle();this.outerHTML=songButton()">'+player.label+'</button>'
})()
