import os,shutil
from playwright.sync_api import sync_playwright
base=os.getenv('GAME_URL','http://127.0.0.1:8365/').rstrip('/')
with sync_playwright() as api:
 b=api.chromium.launch(executable_path=shutil.which('chromium'))
 p=b.new_page(viewport={'width':375,'height':740},has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 p.goto(base+'/duelo/galeria.html')
 for i in range(4):
  p.locator('nav button').nth(i).tap()
  for j in range(2):
   p.wait_for_selector("canvas[data-ready=true]")
   p.wait_for_timeout(310)
   assert p.locator('canvas').count()==1
   assert p.evaluate("Array.from(document.images).every(i=>i.naturalWidth===624)")
   assert p.evaluate("document.querySelector('canvas').getContext('2d').getImageData(300,300,1,1).data[3]===255")
   if os.getenv('SHOTS'):p.screenshot(path=f'/tmp/c15-{i}-{j}.jpg')
   p.locator("#pause").tap()
   snapshot=p.locator("canvas").evaluate("c=>c.toDataURL()")
   p.wait_for_timeout(120)
   assert p.locator("canvas").evaluate("c=>c.toDataURL()")==snapshot
   p.locator("#pause").tap()
   p.wait_for_timeout(160)
   assert p.locator("canvas").evaluate("c=>c.toDataURL()")!=snapshot
   p.locator('#mode').tap()
 p.goto(base+'/duelo/')
 p.locator('#menu').tap()
 p.get_by_text('Artes animadas').tap()
 p.frame_locator('iframe').locator('nav button').last.tap()
 p.get_by_text('Fechar ×').tap()
 p.wait_for_selector('iframe',state='detached')
 assert not errors,errors
 print('Galeria e oito cenas OK')
