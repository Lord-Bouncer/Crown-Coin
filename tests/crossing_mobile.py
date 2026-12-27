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
  t.evaluate("town().boards=20;transact(town(),'bridge');transact(town(),'send')")
  days(2)
  hit('manage');tap('Амбар');tap('Показать мост')
  def bridge():
   t.touchscreen.tap(*t.evaluate('[W/2+17*z,H/2+(281-Y)*z]'))
   assert 'Переправа' in t.locator('.mast').inner_text()
  bridge();tap('Гоблины');check('duty32');tap('Укрепить');tap('Подтвердить решение');tap('Показать переправу')
  t.evaluate('current.clock.elapsed=2.5*DAY;clockLabel(current.clock);draw()')
  shot('gates32'+str(w))
  days(3);bridge();check('route32');tap('Дань барону');tap('Отдать зерно');tap('Подтвердить решение');tap('Показать переправу')
  shot('flags32'+str(w))
  t.evaluate('current.clock.elapsed=5*DAY;clockLabel(current.clock);draw()')
  shot('light32'+str(w))
  assert t.locator('output').is_hidden()
  bridge();tap('Рынок Каменного Лога')
  assert t.get_by_text('Мост открыт').is_visible()
  assert t.evaluate('valid(current)&&town().trail.tribute.choice===1')
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
