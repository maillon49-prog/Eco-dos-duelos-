"""Use the real core with a fixed field and an opponent on 150 LP."""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import os,shutil,json
root=Path(__file__).resolve().parents[1]
base=os.getenv('GAME_URL','http://127.0.0.1:8364/').rstrip('/')
data=json.loads((root/'duelo/rules.json').read_text())
for team in ['Mitsurugi','X-Saber']:
    data['decks'][team][0]=[81560239]*40
with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page(viewport={'width':375,'height':740},has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def setup(route):
        body=(root/'duelo/play.js').read_text().replace('team2:rules','team2:{...rules,startingLP:150}').replace(' lib.startDuel(h)',"""
 for(const [team,code,sequence] of [[0,95492061,2],[0,73898890,5]]){
  lib.duelNewCard(h,{code,team,controller:team,duelist:0,sequence,location:4,position:1})
 }
 lib.startDuel(h)""")
        route.fulfill(content_type='text/javascript',body=body)
    p.route('**/play.js*',setup)
    p.route('**/rules.json*',lambda r:r.fulfill(json=data))
    p.add_init_script("""const timer=window.setTimeout;window.setTimeout=(fn,ms)=>timer(fn,ms===760?ms:10)
    window.readings=[]
    new MutationObserver(()=>{const el=document.getElementById('theirLP');if(el)readings.push(Number(el.textContent))}).observe(document,{childList:true,subtree:true})""")
    p.goto(base+'/duelo/')
    p.wait_for_selector('#phases .advance')
    expect(p.locator('#shared .slot')).to_have_count(2)
    expect(p.locator('#shared [data-slot="0-4-5"] img')).to_have_count(1)
    expect(p.locator('#shared small')).to_contain_text('/L')
    def rect(selector):
        return p.locator(selector).bounding_box()
    for w,h in [(375,740),(844,390),(320,568)]:
        p.set_viewport_size({'width':w,'height':h})
        for i in [0,1]:
            ban=rect(f'[data-pile="{i}-32"]')
            grave=rect(f'[data-pile="{i}-16"]')
            assert abs(ban['x']-grave['x'])<2
            assert (ban['y']<grave['y'])==(i==0)
            ex=p.locator('#shared .slot').nth(i).bounding_box()
            col=rect(f'[data-slot="0-4-{1+2*i}"]')
            assert abs(ex['x']-col['x'])<1 and ex['y']+ex['height']<col['y']
            assert rect('#phases')['y']<ex['y']
        if os.getenv('SHOTS'):p.screenshot(path=f'/tmp/field{w}.jpg')
    p.get_by_role('button',name='Encerrar turno').tap()
    p.get_by_role('button',name='Batalha ▶').tap(timeout=6500)
    p.locator('[data-slot="0-4-2"].strike').tap()
    p.locator('#bubble .action').filter(has_text='Atacar').tap()
    expect(p.locator('.finished')).to_contain_text('Vitória')
    expect(p.locator('#theirLP')).to_have_text('0')
    values=p.evaluate("readings.slice(readings.indexOf(150))")
    assert values==sorted(values,reverse=True),values
    assert values and max(values)==150 and min(values)==0 and any(0<v<150 for v in values)
    assert not errors,errors
    print('OK: shared zones, banished piles, 150 LP minus 1400, no overflow')
