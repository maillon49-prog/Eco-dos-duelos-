"""Play representative engine messages in an isolated browser with no live game hooks."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import shutil,os
root=Path(__file__).resolve().parents[1]
base=os.getenv('GAME_URL','http://127.0.0.1:8363/').rstrip('/')
with sync_playwright() as api:
 b=api.chromium.launch(executable_path=shutil.which('chromium'))
 p=b.new_page(viewport={'width':375,'height':740},has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text) if 'ignorada' in m.text else None)
 def setup(route):
  body=(root/'duelo/play.js').read_text().replace(' await motion.play([{opening:true}])\n advance()',"""
 window.testFX=async function(...messages){
  const frames=[]
  for(const m of messages){
   if(m.type==='OPEN'){frames.push({opening:true});continue}
   m.type=M[m.type]
   announce(m)
   motion.collect(frames,m,'Turno 1')
  }
  await motion.play(frames)
 }
 """)
  route.fulfill(content_type='text/javascript',body=body)
 p.route('**/play.js*',setup)
 p.goto(base+'/duelo/?rival=selene')
 p.wait_for_function('!!window.testFX')
 def show(label,selector,delay=310,**msg):
  p.evaluate('(m)=>{window.running=testFX(m)}',msg)
  p.wait_for_selector(selector,timeout=3000)
  if os.getenv('SHOTS'):
   p.wait_for_timeout(delay)
   p.screenshot(path='/tmp/c13-'+label+'.jpg')
  p.evaluate('running')
  assert p.locator('#duelMotion>*').count()==0
 show('opening','.versus',type='OPEN')
 show('turn','.duelistBand',type='NEW_TURN',player=1)
 p.evaluate('''()=>{window.running=testFX({type:'DRAW',player:1,drawn:[{code:95492061}]})}''')
 p.wait_for_selector('.flying',state='attached')
 assert p.locator('.purchase').count()==0
 assert p.locator('.flying').first.get_attribute('src')=='verso.webp'
 p.evaluate('running')
 show('draw','.purchase',type='DRAW',player=0,drawn=[{'code':95492061}])
 show('xyz','.cutScene',type='SPSUMMONING',controller=0,position=1,code=6983839)
 show('chain','.chainSeal',type='CHAINING',controller=0,chain_size=1,code=5318639)
 p.set_viewport_size({'width':844,'height':390})
 p.evaluate("()=>{window.running=testFX({type:'SPSUMMONING',controller:1,position:1,code:63288573})}")
 p.locator('.cutScene .declare').wait_for(timeout=4000)
 # Hold a touch across the first automatic deadline.
 p.wait_for_timeout(2840)
 touch=p.context.new_cdp_session(p)
 touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':410,'y':170}]})
 p.wait_for_timeout(1250)
 assert p.locator('.declare').count()==1
 touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 p.locator('.seal').wait_for(timeout=2000)
 p.touchscreen.tap(410,170)
 p.wait_for_timeout(4100)
 assert p.locator('.seal').count()==1
 p.get_by_text('Anterior',exact=True).tap()
 p.locator('.declare').wait_for(timeout=1000)
 for panel in ['declare','seal','call']:
  p.wait_for_timeout(350)
  p.locator('.cutScene .'+panel).tap()
 assert p.locator(".together b").inner_text()=="Selene"
 if os.getenv("SHOTS"):p.screenshot(path="/tmp/wide22.jpg")
 p.get_by_text('Pular cena',exact=True).tap()
 p.locator('.holdCard').tap()
 p.wait_for_timeout(2500)
 assert p.locator('.reveal').first.is_visible()
 if os.getenv('SHOTS'):p.screenshot(path='/tmp/paused22.jpg')
 p.locator('.holdCard').tap()
 p.evaluate('running')
 show('link','.gateLink',type='SPSUMMONING',controller=1,position=1,code=73898890)
 show('elo','.chainSeal',type='CHAINING',controller=1,chain_size=2,code=10045474)
 show('damage','.pvNumber',type='DAMAGE',player=0,amount=2000)
 p.evaluate("()=>{window.running=testFX({type:'CHAINING',controller:0,chain_size:1,code:6983839})}")
 assert p.locator('.actionPose.effect i').text_content(timeout=4000)=='Efeito · Elo 1'
 p.locator('.cutScene button').tap()
 p.evaluate('running')
 p.evaluate("""()=>{
  const slot=document.createElement('div')
  slot.dataset.slot='1-4-2'
  slot.dataset.publicId='63288573'
  document.body.prepend(slot)
  window.running=testFX({type:'ATTACK',card:{location:4,sequence:2,controller:1},target:null})
 }""")
 p.wait_for_selector('.actionPose.attack',timeout=4000)
 assert p.locator('.actionPose b').inner_text()=='Selene'
 if os.getenv("SHOTS"):p.screenshot(path='/tmp/attack20.jpg')
 p.locator('.cutScene button').tap()
 p.evaluate('running')
 p.locator('[data-public-id="63288573"]').first.evaluate("el=>el.remove()")
 assert p.locator('#myLP').inner_text()=='8000'
 show('attack','.duelistBand',type='ATTACK',card={'location':4,'sequence':2,'controller':1},target=None)
 show('win','.duelistBand',type='WIN',player=0)
 assert not errors,errors
 print('Abertura, turno, compra, Xyz, Link, corrente, dano, ataque e resultado OK')
