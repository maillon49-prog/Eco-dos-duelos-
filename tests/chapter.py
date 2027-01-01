"""Test chapter navigation and the result event with an isolated browser save."""
import os, shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as api:
 b=api.chromium.launch(executable_path=shutil.which('chromium'))
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 p.set_default_timeout(12000)
 p.goto(os.getenv('GAME_URL','http://127.0.0.1:8393/'))
 def tap(label):p.locator('button:visible').filter(has_text=label).first.tap()
 def state():return p.evaluate('JSON.parse(localStorage.aion1)')
 def photo(n):
  p.wait_for_function('Array.from(document.images).every(i=>i.naturalWidth)')
  if os.getenv('SHOTS'):
   p.wait_for_timeout(390)
   p.screenshot(path='/tmp/ch21-'+str(n)+'.jpg')
 tap('Mapa de Aion')
 photo('map')
 p.evaluate("localStorage.aion1=JSON.stringify({step:12,name:'Molinon',seen:[7,8,9]})")
 p.reload()
 tap('Continuar')
 tap('Capítulo 2')
 for route in (22,25):
  if route==25:p.evaluate('go(21)')
  while state()['step']<39:
   i=state()['step']
   assert p.locator('.speaking:visible').count()==1,i
   if i in [14,17,19,31,32,36]:photo(i)
   if i==21:tap('Nara' if route==22 else 'Orion')
   elif i==24:tap('Correr')
   else:tap('Avançar')
   if state()['step']==31:
    p.reload()
    tap('Continuar')
    assert state()['route']==route
    assert ('moeda' if route==22 else 'espelho') in p.locator('article p').inner_text()
  p.set_viewport_size({'width':844,'height':390})
 tap('Enfrentar Selene')
 frame=p.frame_locator('#arenaFrame')
 frame.locator("#hand img").first.wait_for(timeout=40000)
 frame.locator('#menu').tap()
 frame.get_by_text('Voltar a Aion').tap()
 assert state()['step']==40
 # Inject a victory only in this isolated test, exercising the actual result handler.
 original=p.evaluate("async()=>await (await fetch('duelo/play.js?v=21')).text()")
 def win(route):
  source=original.replace('const win=messages.find(m=>m.type===M.WIN)','const win={player:0}')
  route.fulfill(content_type='text/javascript',body=source)
 p.route('**/play.js*',win)
 tap('Começar a final')
 frame.locator('.finished button').filter(has_text='Continuar história').first.tap(timeout=25000)
 assert state()['step']==41
 for i in range(41,48):tap('Avançar')
 assert state()['step']==48
 p.reload()
 tap('Continuar')
 photo('end')
 assert state()['step']==48
 assert not errors,errors
 print('Chapter routes, old save, exit, simulated final win and reload OK')
