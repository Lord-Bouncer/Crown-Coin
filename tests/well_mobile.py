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
  def check(s):
   shot(s+str(w))
   assert t.evaluate("Array.from(document.querySelectorAll('article,article button,.mast,.work,summary')).every(e=>e.scrollWidth<=e.clientWidth+1)")
  t.evaluate("town().boards=10;current.clock.elapsed=DAY*.5;tick();draw()")
  hit('manage');tap('Строительство');tap('Колодец');check('quote37')
  tap('Начать работы');check('job37');tap('Сроки работ');tap('Колодец')
  shot('barrier37'+str(w))
  assert t.evaluate("town().cash===468&&town().boards===6&&crewWait(town())===2&&valid(current)")
  def visit():t.touchscreen.tap(*t.evaluate('[W/2+(0-X)*z,H/2+(92-Y)*z]'))
  days(2);shot('paved37'+str(w));visit();tap('Начать работы')
  t.reload();tap('Продолжить');days(3)
  hit('manage');tap('Земли');tap('Колодец');check('ready37');tap('Показать на карте')
  shot('final37'+str(w))
  assert t.evaluate("facilityLevel(town(),'well')===2&&!crewWait(town())&&town().cash===400&&town().boards===0&&valid(current)")
  visit();tap('Здоровье жителей')
  assert 'Здоровье' in t.locator('.mast').inner_text()
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
