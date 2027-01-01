"""Run against a local HTTP server. Deterministic hands are injected only in the test browser."""
import json
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base = os.environ.get('GAME_URL', 'http://127.0.0.1:8000/').rstrip('/') + '/'
root = Path(__file__).resolve().parents[1]
data = json.loads((root / 'duelo/rules.json').read_text())
ids = {i for deck in data['decks'].values() for zone in deck for i in zone}
assert len(ids) == 105
assert all((root / f'pics/{i}.jpg').read_bytes().startswith(b'\xff\xd8') for i in ids)

with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True)
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base)
    page.get_by_text('Duelar com Kael', exact=False).first.click()
    expect(page.locator('#hand img')).to_have_count(5)
    expect(page.locator('#myLP')).to_have_text('8000')
    def pick(label):
        page.locator('#tray .answer:visible').filter(has_text=label).first.tap()

    def zone(label):
        page.get_by_role('button', name=label, exact=True).tap()

    def review():
        page.locator('#tray button').filter(has_text='Ver mesa').tap()
        expect(page.locator('#tray')).to_be_hidden()
        page.locator('#resume').tap()
        expect(page.locator('#tray')).to_be_visible()

    page.add_init_script('Math.random=()=>0')
    page.route('**/rules.json*', lambda r: r.fulfill(json=data))
    data['decks']['Mitsurugi'][0][-5:] = [12580477, 40543231, 18176525, 14558127, 95492061]
    data['decks']['X-Saber'][0][-5:] = [90508760] * 4 + [84192580]
    page.goto(base + 'duelo/')
    expect(page.locator('#tray')).to_contain_text('Responder?',timeout=11000)
    review()
    expect(page.locator('#tray')).to_contain_text('Florescer')
    pick('Passar')
    expect(page.locator('#phases .advance')).to_be_visible()
    data['decks']['X-Saber'][0][-5:] = [90508760] * 4 + [14558127]
    page.goto(base + 'duelo/')
    page.locator('#hand .ready img[alt*=Manju]').tap()
    expect(page.locator('#bubble .action')).to_have_count(2)
    page.locator('#bubble .action').filter(has_text='Invocar').tap()
    zone('Monstro 3')
    review()
    pick('Sim')
    expect(page.locator('#notice')).to_contain_text('Resolução 1',timeout=13000)
    page.locator('#menu').click()
    history = page.locator('#content p').inner_text()
    assert 'Corrente 2 · Florescer' in history
    assert history.index('Resolução 1') < history.index('Resolução 2')
    expect(page.locator('#hand img')).to_have_count(4)

    data['decks']['Mitsurugi'][0][-5:] = [12580477, 40543231, 18176525, 19899073, 81560239]
    data['decks']['X-Saber'][0][-5:] = [90508760] * 5
    page.set_viewport_size({'width': 375, 'height': 740})
    page.goto(base + 'duelo/')
    def choose_card(label):
        page.locator('.candidate').filter(has_text=label).first.tap()
        review()
        expect(page.locator('.candidate.chosen')).to_have_count(1)
        page.locator('.trayFoot .gold').tap()

    page.locator('#hand .effect img[alt*="Ritual de Mitsurugi"]').tap()
    page.locator('#bubble .action').filter(has_text='Ativar').tap()
    zone('Magia/Armadilha 3')
    pick('do Deck')
    choose_card('Futsu')
    expect(page.locator('.trayFoot .gold')).to_be_disabled()
    choose_card('Ame no')
    zone('Monstro 3')
    pick('Ataque')
    pick('Sim')
    choose_card('Aramasa')
    expect(page.locator('#player img[alt*="Futsu"]')).to_have_count(1)
    expect(page.locator('#hand img[alt*="Aramasa"]')).to_have_count(2)
    page.locator('#hand .ready img[alt*=Aramasa]').first.tap()
    page.locator('#bubble .action').filter(has_text='Invocar').tap()
    zone('Monstro 2')
    pick('Não')
    page.locator('[data-pile="0-64"].ready').tap()
    page.locator('.candidate.ready').first.tap()
    expect(page.locator('#bubble .action').first).to_have_text('Invocação-Especial')
    page.locator('#bubble .cancel').tap()
    page.locator('.trayTitle button').tap()
    zone('Encerrar turno')
    expect(page.locator('#turn')).to_contain_text('T2')
    assert not errors, errors
    print('OK: album, hand, summon, chain, ritual, search, extra deck, turn')
    browser.close()
