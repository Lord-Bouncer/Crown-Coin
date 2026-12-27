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
  t.evaluate("town().boards=36")
  hit('manage');tap('Торговля');tap('Каменный Лог');tap('Авто ·')
  check('default33')
  def pick(i,n):
   t.locator('.ruleOptions').nth(i).locator('button').nth(n).tap()
  pick(0,2);pick(2,1);pick(3,2)
  assert t.evaluate("!town().finance.auto&&tradeRules(town()).foodDays===4")
  check('draft33')
  tap('Отмена')
  assert t.get_by_text('Мост закрыт',exact=False).is_visible()
  tap('Авто ·')
  assert t.locator('.ruleOptions').nth(0).locator('[aria-pressed=true]').inner_text()=='4 дн.'
  pick(0,2);pick(2,1);pick(3,2);tap('Включить')
  days(1)
  assert t.evaluate("town().finance.auto&&!town().finance.caravan&&autoPlan(town()).threshold===42&&valid(current)")
  t.reload();tap('Продолжить');hit('manage');tap('Торговля');tap('Авто ·')
  assert t.evaluate("tradeRules(town()).foodDays===6&&tradeRules(town()).floorPrice===30")
  pick(2,0);check('price33')
  pick(3,0);check('sale33');tap('Сохранить настройки')
  days(1)
  assert t.evaluate("town().finance.caravan.id===2&&town().boards===24&&valid(current)")
  tap('Авто ·');tap('Выключить')
  assert t.evaluate("!town().finance.auto&&town().finance.caravan.days===2")
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
