"""Serve repository root first. Usage: CHROME=/path/to/chrome python tools/020/browser.py"""
import os
from playwright.sync_api import sync_playwright
base=os.getenv('BASE','http://127.0.0.1:8200/preview/master-002/')
flags='world019=1&society019=1&creatures019=1&creatureart019=1'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,ignore_https_errors=True)
    page.set_default_timeout(60000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
    page.add_init_script('document.addEventListener("lwe-frame",e=>{window.stats=e.detail;window.count=(window.count||0)+1})')
    def start(view,extra):
        page.goto(base+'hearth-256?view='+view+'&metrics=1&season=summer&start=dawn&'+extra if '127.0.0.1' not in base else base+'hearth-256.html?view='+view+'&metrics=1&season=summer&start=dawn&'+extra)
        page.wait_for_function('window.count>=3')
        print(view,page.title(),errors,flush=True)
    start('hoard',flags)
    assert page.evaluate('liveWorld020.inspect().visual.renderedModels')==1
    page.screenshot(path='/tmp/020-hoard.jpg')
    page.touchscreen.tap(188,387)
    page.wait_for_timeout(800)
    assert 'Встреч за всё время' in page.get_by_role('region',name='Осмотр').inner_text()
    page.get_by_role('button',name='Отойти').click()
    print('touch ok',flush=True)
    page.evaluate('liveWorld020.restore(liveWorld020.save())')
    for view in ['castle_highlands','watch','mage_spire','old_graveyard','dragon_peaks','vampire_manor','werewolf_hollow','magic_forest','forest-path','crossing','witch','world-home']:
        page.locator('#focus').select_option(view)
        page.evaluate('window.count=0')
        page.wait_for_function('window.count>=8 && liveWorld020.inspect().terrain.pendingChunks===0')
        info=page.evaluate('[stats.clearance,stats.calls,stats.geometries,liveWorld020.inspect().visual.renderedModels]')
        print(view,info,errors,flush=True)
        assert info[0]>.25
        page.screenshot(path='/tmp/020-'+view+'.jpg')
    assert page.evaluate('liveWorld020.inspect().residents')>0
    start('world-home','')
    assert page.evaluate('typeof liveWorld020')=='undefined'
    page.screenshot(path='/tmp/020-off.jpg')
    page.goto(base+'golden/creatureart019/demo.html')
    page.wait_for_function('document.querySelector("#kind").options.length===10')
    for kind in page.locator('#kind option').all_text_contents():
        page.locator('#kind').select_option(kind)
        page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
    print("viewer 10 kinds",errors,flush=True)
    page.evaluate("""async () => {
      const {CreatureAudio019D} = await import('./audio.js')
      window.audioTest = new CreatureAudio019D()
      document.addEventListener('click',()=>audioTest.unlock(),{once:true})
    }""")
    page.mouse.click(180,400)
    page.wait_for_function("window.audioTest.ctx?.state==='running'",timeout=5000)
    assert page.evaluate("""() => {
      const play = x=>audioTest.play('magic_chime',[x,0,0],[0,0,0])
      return [play(85),...Array.from({length:7},()=>play(2))]
    }""")==[False]+[True]*6+[False]
    page.wait_for_function('audioTest.activeVoices===0',timeout=8000)
    assert page.evaluate('() => {audioTest.dispose(); return audioTest.ctx===null}')
    print('WebAudio cap, range and teardown OK',flush=True)
    assert not errors,errors
    browser.close()
