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
  t.evaluate("Object.assign(town(),{food:950,boards:12,grain:130});transact(town(),'bridge');mineDispatch(town(),10)")
  days(2)
  hit('requests')
  search=t.get_by_label('Поиск по прошениям')
  search.fill('Посол');check('envoy60');tap('Дорин');check('offer60')
  tap('Оснащение шахты');check('lack60')
  assert t.get_by_text('Поставить печать',exact=True).is_disabled()
  tap('Другие условия');tap('Отложить')
  assert search.input_value()=='Посол'
  t.evaluate('town().finance.tools=4')
  tap('Дорин');tap('Оснащение шахты');check('terms60')
  tap('Поставить печать');check('signed60')
  assert t.evaluate('town().finance.tools===0&&town().mine.deal.left===3&&valid(current)')
  tap('К руднику');days(13);check('course60')
  tap('Отправить 30')
  assert t.evaluate('town().mine.deal.left===2&&town().mine.deal.bonus===6&&town().mine.load===16')
  t.reload();tap('Продолжить');days(2)
  hit('requests');search.fill('Рудник');tap('Дорин');check('bonus60')
  assert t.evaluate('town().ore===26&&town().mine.trips===2&&valid(current)')
  tap('К руднику');tap('Договор рудника');tap('К руднику')
  assert 'Медный рудник' in t.locator('.mast').inner_text()
  assert t.locator('.work .envoyFace').bounding_box()['width']==48
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
