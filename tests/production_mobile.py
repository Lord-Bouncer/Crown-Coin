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
  t.evaluate("Object.assign(town(),{food:54,ore:20,grain:16});toggleShop(town(),0);toggleShop(town(),1)")
  hit('manage');tap('Цеха');check('shops50')
  tap('План выпуска · Пекарня')
  def choose(i,n):t.locator('.ruleOptions').nth(i).get_by_role('button',name=str(n),exact=True).tap()
  choose(0,9);choose(1,12);check('bread50')
  assert t.evaluate('!town().finance.ovenPlan')
  tap('Сохранить план');tap('План выпуска · Кузница')
  choose(0,2);choose(1,6);check('smith50')
  tap('Отмена')
  assert t.evaluate('!town().finance.forgePlan')
  tap('План выпуска · Кузница');choose(0,2);choose(1,6);tap('Сохранить план')
  expected=t.evaluate("nextWeek()")
  t.reload();tap('Продолжить');days(7)
  assert t.evaluate("town().finance.tools===2&&town().ore===16&&town().grain===12&&valid(current)")
  for key in ['food','grain','ore','logs','cash']:
   assert t.evaluate('town().'+key)==expected[key],key
  hit('manage');tap('Цеха');check('limit50')
  assert 'Резерв зерна' in t.locator('article').inner_text() and 'Цель достигнута' in t.locator('article').inner_text()
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
