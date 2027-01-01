"""Browser-only setup for Tornado Dragon with two hidden opposing cards."""
import os,shutil
from playwright.sync_api import sync_playwright,expect
base=os.getenv('GAME_URL','http://127.0.0.1:8362/').rstrip('/')
with sync_playwright() as api:
    b=api.chromium.launch(executable_path=shutil.which('chromium'))
    p=b.new_page(viewport={'width':375,'height':740},has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(6000)
    def setup(route):
        res=route.fetch()
        body=res.text().replace(' lib.startDuel(h)',"""
 for(const [team,code,location,sequence,position] of [[1,97077563,8,1,10],[1,97077563,8,3,10],[0,10045474,8,1,10],[0,95492061,4,1,1],[0,18176525,4,3,1]]){
  lib.duelNewCard(h,{code,team,controller:team,duelist:0,sequence,location,position})
 }
 window.testChoose=m=>{moves.replaceChildren();render();choose(m)}
 window.testTypes=M
 lib.startDuel(h)""")
        route.fulfill(response=res,body=body)
    p.route('**/play.js*',setup)
    p.add_init_script('Math.random=()=>0;const timer=window.setTimeout;window.setTimeout=(fn,ms)=>timer(fn,5)')
    p.goto(base+'/duelo/')
    p.locator('[data-pile="0-64"].ready').tap()
    p.locator('.candidate.ready').filter(has_text='Dragão Tornado').tap()
    p.locator('#bubble .action').first.tap()
    p.locator('[data-slot="0-4-1"].fieldTarget').tap()
    p.locator('[data-slot="0-4-3"].fieldTarget').tap()
    if p.locator('#fieldPick button:has-text("Concluir")').count():p.locator('#fieldPick button:has-text("Concluir")').tap()
    p.get_by_role('button',name='Monstro 3',exact=True).tap()
    p.locator('#tray .answer').filter(has_text='Ataque').tap()
    p.locator("#tray .answer").filter(has_text="Ativar").tap()
    p.locator('.candidate').first.tap()
    p.locator('.trayFoot .gold').tap()

    expect(p.locator('#tray')).to_be_hidden()
    expect(p.locator('.fieldTarget')).to_have_count(3)
    expect(p.locator('#enemy .fieldTarget.back')).to_have_count(2)
    assert 'Chamado dos Assombrados' not in p.content()
    assert '97077563.jpg' not in p.content()
    p.locator('[data-slot="1-8-3"].fieldTarget').tap()
    expect(p.locator('[data-pile="1-16"]')).to_have_text('Cem. 1')
    expect(p.locator('[data-slot="1-8-3"]')).to_be_disabled()
    expect(p.locator('[data-slot="1-8-1"]')).to_have_attribute('title','Carta oculta')
    expect(p.locator('[data-slot="0-8-1"]')).to_have_attribute('title','Impermanência Infinita')
    # Mixed selection must use the same privacy rules, even with a raw passcode.
    p.wait_for_selector('main:not([inert])')
    p.evaluate('''()=>testChoose({type:testTypes.SELECT_CARD,player:0,min:1,max:1,selects:[
      {code:97077563,controller:1,location:8,sequence:1},
      {code:10045474,controller:0,location:2,sequence:1}
    ]})''')
    hidden=p.locator('.candidate').first
    expect(hidden).to_have_attribute('title','Carta oculta')
    expect(hidden.locator('img')).to_have_attribute('src','verso.webp')
    hidden.tap()
    expect(p.locator('#title')).not_to_contain_text('Chamado dos Assombrados')
    assert not errors,errors
    print('Dragão Tornado, alvos diretos, destruição e sigilo na lista mista OK')
