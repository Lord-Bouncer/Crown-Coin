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
  t.touchscreen.tap(*t.evaluate('[W/2+(plots[2][0]-X)*z,H/2+(plots[2][1]-14-Y)*z]'))
  hit('action')
  assert t.evaluate('owned===2')
  t.set_default_timeout(7000)
  hit('speed')
  if w==320:t.evaluate("document.documentElement.style.setProperty('--font','20px')")
  def check(s):
   shot(s+str(w))
   assert t.evaluate("Array.from(document.querySelectorAll('article,article button,.mast,.tile,.band')).every(e=>e.scrollWidth<=e.clientWidth+1)")
  hit('requests');tap('Эйлин');check('request')
  t.locator('.applicant').tap();assert 'Швея' in t.locator('.mast').text_content();t.locator('.back').tap()
  tap('Изменить цену');t.get_by_role('button',name='7',exact=True).tap();check('priceHigh')
  assert t.get_by_text('Внести цену в прошение').is_disabled()
  t.get_by_role('button',name='3',exact=True).tap();check('priceLow')
  tap('Внести цену в прошение');tap('Отложить')
  t.reload();tap('Продолжить');hit('requests');tap('Эйлин')
  assert t.evaluate("landPrice()===3&&town().cash===500&&town().funds[0]===12")
  tap('Участок на карте')
  t.touchscreen.tap(*t.evaluate('[W/2+(plots[1][0]-X)*z,H/2+(plots[1][1]-14-Y)*z]'))
  hit('action');tap('Подписать прошение');tap('Поставить печать')
  assert t.evaluate("current.marta===1&&town().cash===503&&town().funds[0]===9&&valid(current)")
  t.evaluate('firstPlotView()');check('signed')
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
