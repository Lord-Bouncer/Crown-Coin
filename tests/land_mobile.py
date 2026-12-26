from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(360,780),(320,568),(412,915),(780,360)]:
  t=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2.75,ignore_https_errors=True)
  errors=[]
  t.set_default_timeout(30000);t.on('pageerror',lambda e: errors.append(e));t.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8213');t.wait_for_function('ready')
  def tap(s):t.locator('article button:visible').filter(has_text=s).last.tap()
  def hit(s):t.locator('#'+s).tap()
  def shot(s):t.screenshot(path='/tmp/'+s+'.png',scale='css')
  def days(n):t.evaluate(f'current.clock.at-={n}*DAY;tick(false,true)')
  tap('Новая игра');tap('Стать старостой')
  t.touchscreen.tap(*t.evaluate('[W/2+(plots[0][0]-X)*z,H/2+(plots[0][1]-14-Y)*z]'))
  hit('action')
  assert t.evaluate('owned===0')
  if w==320:t.evaluate("document.documentElement.style.setProperty('--font','20px')")
  t.on('pageerror',lambda e: print(e,flush=True))
  t.evaluate("town().boards=40;town().bridge=1;town().funds.fill(220)")
  days(7);hit('manage');tap('Земли');tap('Земли и владения');shot('lands'+str(w))
  tap('Разметить');tap('Мебельная');shot('furniture'+str(w))
  tap('Аренда');tap('Все владения');tap('Травная');tap('Продажа')
  assert t.evaluate('town().boards===22&&town().land.parcels[0].mode===1&&town().land.parcels[1].mode===2')
  t.reload();tap('Продолжить');days(7)
  hit('manage');tap('Земли');tap('Земли и владения');tap('Показать на карте');shot('shops'+str(w))
  t.touchscreen.tap(*t.evaluate('[W/2+(340-X)*z,H/2+(-245-Y)*z]'))
  shot('sales'+str(w))
  tap('Разрешить выкуп');assert t.evaluate('town().land.parcels[0].mode===2')
  tap('Бюджет семьи');shot('accounts'+str(w))
  assert t.evaluate('valid(current)&&document.querySelector("article").scrollWidth<=innerWidth')
  assert not errors,errors
  print(w,'OK',flush=True)
