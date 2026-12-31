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
    page.locator('#hand img').first.tap()
    if page.locator('nav .match').count():
        page.locator('nav .reset').click()

    def pick(label):
        page.locator('nav button:visible').filter(has_text=label).first.click()

    page.add_init_script('Math.random=()=>0')
    page.route('**/rules.json', lambda r: r.fulfill(json=data))
    data['decks']['Mitsurugi'][0][-5:] = [12580477, 40543231, 18176525, 14558127, 95492061]
    data['decks']['X-Saber'][0][-5:] = [90508760] * 4 + [14558127]
    page.goto(base + 'duelo/')
    pick('Invocar · Manju')
    pick('Monstro 3')
    pick('Sim')
    expect(page.locator('#notice')).to_contain_text('Resolução 1')
    page.locator('#menu').click()
    history = page.locator('#content p').inner_text()
    assert 'Corrente 2 · Florescer' in history
    assert history.index('Resolução 1') < history.index('Resolução 2')
    expect(page.locator('#hand img')).to_have_count(4)

    data['decks']['Mitsurugi'][0][-5:] = [12580477, 40543231, 18176525, 19899073, 81560239]
    data['decks']['X-Saber'][0][-5:] = [90508760] * 5
    page.set_viewport_size({'width': 375, 'height': 740})
    page.goto(base + 'duelo/')
    for action in ['Ativar · Ritual', 'Magia/Armadilha 3', 'do Deck', 'Futsu', 'Ame no',
                   'Confirmar', 'Monstro 3', 'Ataque', 'Sim', 'Aramasa']:
        pick(action)
    expect(page.locator('#player img[alt*="Futsu"]')).to_have_count(1)
    expect(page.locator('#hand img[alt*="Aramasa"]')).to_have_count(2)
    pick('Encerrar turno')
    expect(page.locator('#turn')).to_contain_text('T2')
    assert not errors, errors
    print('OK: album, hand, summon, chain, ritual, search, turn')
    browser.close()
