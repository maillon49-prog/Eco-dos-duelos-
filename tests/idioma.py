"""Valida os textos exibidos pelo jogo e confere as 105 cartas no álbum."""
import json, os, re, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base=os.getenv('GAME_URL','http://127.0.0.1:8000').rstrip('/')+'/'
root=Path(__file__).resolve().parents[1]
cards=json.loads((root/'duelo/rules.json').read_text())['cards']
labels=json.loads((root/'ydk/ids.js').read_text().split('=',1)[1])
english=re.compile(r'\b(you|your|this|that|the|if|their|can|draw|choose|set|select|monster|on|are|is|by|summon|activate|destroy|attack|opponent|effect|hand|from|field|graveyard|GY|banish|all|spell|trap|add|shuffle|during|when|and|send|affected|return|take|deck list|sky striker|x-saber)\b|<br>|&[a-z]+;',re.I)
for code,card in cards.items():
    assert card['desc'].strip()
    for text in [card['desc'],*card['opts']]:
        assert not english.search(text),(code,text)
print(len(cards),'descrições e',sum(bool(o) for c in cards.values() for o in c['opts']),'opções verificadas')
with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(locale='pt-BR',viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base+'cartas/')
    expect(page.locator('article')).to_have_count(105)
    actual=page.evaluate("""async()=>{
        const rows=[]
        for(const img of document.querySelectorAll('article img')){
            img.click()
            const dialog=document.querySelector('dialog')
            const p=dialog.querySelector('p')
            while(p.textContent==='Carregando efeito…')await new Promise(r=>setTimeout(r,5))
            rows.push([dialog.querySelector('strong').textContent,p.textContent])
            dialog.querySelector('button').click()
            dialog.remove()
        }
        return rows
    }""")
    assert len(actual)==105 and dict(actual)=={name:cards[code]['desc'] for code,name in labels.items()}
    for deck in ['Sabre-X','Força Celeste','Mitsurugi']:
        page.select_option('#group',deck)
        assert page.locator('article').count()>20
        assert not english.search(page.locator('body').inner_text())
    page.goto(base+'ydk/')
    page.get_by_text('Força Celeste',exact=True).click()
    expect(page.locator('#summary')).to_contain_text('Força Celeste')
    page.goto(base+'duelo/')
    expect(page.locator('#hand img')).to_have_count(5)
    expect(page.locator('#phases')).to_contain_text('ComApoP1BatP2Fim')
    name=page.locator('#title').inner_text()
    code=next(i for i,n in labels.items() if n==name)
    assert page.locator('#effect').text_content()==cards[code]['desc']
    page.locator('#zoom').tap()
    assert page.locator('#content p').text_content().endswith(cards[code]['desc'])
    assert not errors,errors
    print('Álbum, listas, efeitos e fases em português')
    browser.close()
