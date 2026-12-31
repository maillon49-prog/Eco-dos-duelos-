"""Exercise real OCGCore scripts with controlled opening hands in a test browser."""
import json
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base = os.getenv("GAME_URL", "http://127.0.0.1:8000/").rstrip("/")
data = json.loads((Path(__file__).resolve().parents[1] / 'duelo/rules.json').read_text())
pot, ash, upstart, saji, imperm = 49238328, 14558127, 70368879, 18176525, 10045474
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 375, 'height': 740}, has_touch=True, is_mobile=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(6000)
    page.add_init_script('Math.random=()=>0;const timer=window.setTimeout;window.setTimeout=(fn,ms)=>timer(fn,1)')
    page.route('**/rules.json*',lambda r:r.fulfill(json=data))
    data['decks']['Mitsurugi'][0][-5:] = [upstart, saji, imperm, pot, pot]

    def hand(label):
        page.locator('#hand img[alt*="'+label+'"]').first.tap()

    def play(label, action, zone):
        hand(label)
        page.locator('#bubble .action').filter(has_text=action).tap()
        page.get_by_role('button', name=zone, exact=True).tap()

    for n, enemy, draws in [(3,90508760,1), (6,90508760,2), (6,ash,0)]:
        data['decks']['X-Saber'][0][-5:] = [enemy]*5
        page.goto(base+'/duelo/')
        play('Extravagância', 'Ativar', 'Magia/Armadilha 3')
        expect(page.locator('#player [data-slot="0-8-2"] img')).to_have_count(1)
        expect(page.locator('#player .def')).to_have_count(0)
        page.locator('#tray .answer').filter(has_text='Banir '+str(n)).tap()
        expect(page.locator('#notice')).to_contain_text(f'{n} banidas do Extra · {draws} compra')
        expect(page.locator('#player [data-pile="0-64"]')).to_have_text('Extra '+str(14-n))
        expect(page.locator('#player [data-pile="0-32"]')).to_have_text('Ban. '+str(n))
        expect(page.locator('#player [data-pile="0-1"]')).to_have_text('Deck '+str(35-draws))
        expect(page.locator('#hand img')).to_have_count(4+draws)
        hand('Extravagância')
        expect(page.locator('#bubble')).not_to_contain_text('Ativar')
        hand('Goblin Inexperiente')
        if draws:
            expect(page.locator('#bubble')).not_to_contain_text('Ativar')
        else:
            expect(page.locator('#notice')).to_contain_text('Efeito negado')
            expect(page.locator('#bubble')).to_contain_text('Ativar')
        print(n,draws,'OK')

    play('Extravagância','Baixar','Magia/Armadilha 2')
    play('Impermanência','Baixar','Magia/Armadilha 3')
    play('Saji','Baixar','Monstro 3')
    expect(page.locator('#player .back:not(.def)')).to_have_count(2)
    expect(page.locator('#player .back.def')).to_have_count(1)
    expect(page.locator('#player .back small')).to_have_count(0)
    assert page.evaluate("getComputedStyle(document.querySelector('.back'), '::before').backgroundImage.includes('verso.webp')")
    page.locator('[data-slot="0-8-2"]').tap()
    expect(page.locator('#title')).to_contain_text('Impermanência')
    assert not errors,errors
    print('OK: spells, traps, defense, private inspection')
    browser.close()
