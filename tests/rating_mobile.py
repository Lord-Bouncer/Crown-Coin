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
  hit('requests');check('list61')
  assert t.locator('.caseProfile').count()==6
  search=t.get_by_label('Поиск по прошениям')
  search.fill('Фэрроу')
  rank=t.evaluate('town().people[0].rank')
  assert str(rank) in t.locator('.caseRank').inner_text()
  t.locator('.caseProfile').tap();check('person61')
  assert t.evaluate('current.marta===-1&&town().cash===500')
  t.locator('.mast .back').tap()
  assert search.input_value()=='Фэрроу'
  check('single61')
  tap('Эйлин');tap('Отложить')
  assert search.input_value()=='Фэрроу'
  search.fill('Сильвэн');t.locator('.caseProfile').tap()
  tap('Обращения')
  assert t.locator('.caseProfile').count()==0
  assert t.locator('.caseRank').count()==1
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
