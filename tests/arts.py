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
  p.wait_for_function("document.querySelector('#stage img').naturalWidth===624")
  assert p.locator("#stage img").get_attribute("src")==p.locator("nav img").nth(i).get_attribute("src")
  assert not p.locator("canvas").count()
 p.goto(base+'/duelo/')
 p.locator('#menu').tap()
 p.get_by_text('Artes das cartas').tap()
 p.frame_locator('iframe').locator('nav button').last.tap()
 p.get_by_text('Fechar ×').tap()
 p.wait_for_selector('iframe',state='detached')
 assert not errors,errors
 print('Galeria com as quatro artes originais OK')
