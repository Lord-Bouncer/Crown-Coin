from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(360,780),(320,568),(412,915),(780,360),(568,320),(1366,768)]:
  t=b.new_page(viewport={'width':w,'height':h},is_mobile=w<1000,has_touch=True,device_scale_factor=1,ignore_https_errors=True)
  errors=[]
  t.set_default_timeout(30000);t.on('pageerror',lambda e: (errors.append(e),print(e,flush=True)));t.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8215');t.wait_for_function('ready')
  def tap(s):t.locator('article button:visible').filter(has_text=s).last.tap()
  def hit(s):t.locator('#'+s).tap()
  def shot(s):t.screenshot(path='/tmp/'+s+'.png',scale='css')
  def days(n):t.evaluate(f'current.clock.speed=1;current.clock.at-={n}*DAY;tick(false,true);changeSpeed(0)')
  tap('Новая игра');tap('Стать старостой')
  t.touchscreen.tap(*t.evaluate('[W/2+(plots[0][0]-X)*z,H/2+(plots[0][1]-14-Y)*z]'))
  hit('action')
  assert t.evaluate('owned===0')
  t.set_default_timeout(7000)
  hit('speed')
  if w==320:t.evaluate("document.documentElement.style.setProperty('--font','20px')")
  hit('menu');tap('Читы');tap('Создать копию')
  first=t.evaluate('JSON.stringify(games[1])')
  t.evaluate("""()=>{
    const v=town()
    v.boards=60;v.cash=800;current.clock.wallet=300;current.marta=2
    buyFirstPlot(v);placeSite(v,current.clock,7,14);foundSchool(v,-1)
    updateTown();persist()
  }""")
  tap('К деревне');hit('manage');tap('Строительство');tap('Сроки работ')
  assert t.locator('.work').count()==3
  shot('jobs'+str(w))
  assert t.evaluate("Array.from(document.querySelectorAll('article,article button,.mast,.tile,.band')).every(e=>e.scrollWidth<=e.clientWidth+1)")
  tap('Частная школа');assert t.evaluate("screenBox.hidden")
  t.evaluate("testPanel()");tap('Завершить')
  assert t.evaluate("activeWorks(town()).length===0&&town().days===0&&town().cash===740&&valid(current)")
  for i in [0,1]:
   assert t.evaluate("i=>startFounder(town(),current.clock,i)",i)
   t.evaluate("testPanel()");tap('Завершить')
  assert t.evaluate("town().founder.completed.join()==='0,0'&&current.clock.wallet===192&&valid(current)")
  assert t.evaluate('JSON.stringify(games[1])')==first
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
