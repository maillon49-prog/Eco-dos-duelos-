import os,shutil
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as api:
    b=api.chromium.launch(executable_path=shutil.which('chromium'))
    p=b.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.set_default_timeout(12000)
    p.goto(os.getenv('GAME_URL','http://127.0.0.1:8359/'))
    def tap(label):
        p.locator('button:visible').filter(has_text=label).first.tap()
    def shot(n):
        if os.getenv('SHOTS'):
            p.wait_for_timeout(500)
            p.screenshot(path='/tmp/vis-'+n+'.jpg')
    shot('title')
    tap('Mapa de Aion')
    p.wait_for_function("aionMusic.audio.currentTime>0 && aionMusic.audio.src.includes('aion.mp3')")
    shot('city')
    for i,name in enumerate(['Nara','Kael','Mira','Lia','Orion','Ivo','Selene','Theo']):
        if i==4:p.set_viewport_size({'width':844,'height':390})
        tap('Locais')
        if i in [0,4]:shot('atlas'+str(i))
        p.locator('.book button').filter(has_text=name).tap()
        tap('Conversar')
        if i in [0,4]:shot(name)
        for _ in range(2):
            before=p.locator('article p').inner_text()
            p.locator('article button').first.tap()
            expect(p.locator('article p')).not_to_have_text(before)
        tap('Voltar')
    tap('Menu')
    tap('Desligar música')
    p.reload()
    tap('Ligar música')
    tap('Duelar com Kael')
    p.locator('#menu').tap()
    p.wait_for_function("aionMusic.audio.currentTime>0 && aionMusic.audio.src.includes('ruptura.mp3')")
    tap('Desligar música')
    assert p.evaluate('aionMusic.audio.paused')
    assert not errors,errors
    print('Oito encontros, perguntas, músicas e preferência de som OK')
