"""Exercise real movement, spell destruction and the graveyard through OCGCore."""
import json, os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base=os.getenv('GAME_URL','http://127.0.0.1:8360/').rstrip('/')
data=json.loads((Path(__file__).resolve().parents[1]/'duelo/rules.json').read_text())
data['decks']['Mitsurugi'][0][-5:]=[5318639,10045474,95492061,12580477,12580477]
data['decks']['X-Saber'][0][-5:]=[90508760]*5
with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page(viewport={'width':375,'height':740},has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if 'Animação ignorada' in m.text else None)
    p.set_default_timeout(11000)
    p.add_init_script("""Math.random=()=>0;window.events=[]
    new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(n=>{
     if(n.className==='motionLabel'||n.className==='flying')events.push(n.textContent||n.className)
    }))).observe(document,{subtree:true,childList:true})""")
    p.route('**/rules.json*',lambda r:r.fulfill(json=data))
    p.goto(base+'/duelo/')
    def shot(label):
        if os.getenv('SHOTS'):p.screenshot(path='/tmp/fx-'+label+'.jpg')
    def play(name,action,zone):
        p.locator('#hand img[alt*="'+name+'"]').first.tap()
        p.locator('#bubble .action').filter(has_text=action).tap()
        p.get_by_role('button',name=zone,exact=True).tap()
    p.wait_for_selector('#phases .advance')
    shot('start')
    for pile in ['0-64','0-1','1-1','1-64']:
        assert 'verso.webp' in p.locator('[data-pile="'+pile+'"] .stack').evaluate('e=>e.style.backgroundImage')
    play('Impermanência','Baixar','Magia/Armadilha 2')
    play('Tufão','Ativar','Magia/Armadilha 3')
    target=p.locator('[data-slot="0-8-1"].fieldTarget')
    expect(target).to_be_visible()
    expect(p.locator('#tray')).to_be_hidden()
    target.tap()
    p.wait_for_selector('.motionLabel')
    p.wait_for_timeout(300)
    shot('activate')
    expect(p.locator('[data-pile="0-16"]')).to_have_text('Cem. 2',timeout=10000)
    p.wait_for_selector('#phases .advance')
    shot('end')
    print(p.evaluate('events'))
    assert p.evaluate("events.includes('flying')&&events.some(t=>t.includes('Ativação'))&&events.some(t=>t.includes('Destruída'))")
    p.locator('[data-pile="0-16"]').tap()
    expect(p.locator('.candidate')).to_have_count(2)
    assert not errors,errors
