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
  t.evaluate("town().boards=40;town().cash=1250;town().trust=70;current.clock.wallet=300;persist()")
  t.evaluate("placeSite(town(),current.clock,1,14)")
  days(3)
  if w==320:t.evaluate("document.documentElement.style.setProperty('--font','20px')")
  def check(s):
   shot(s+str(w))
   assert t.evaluate("Array.from(document.querySelectorAll('article,article button,.mast,.tile,.band')).every(e=>e.scrollWidth<=e.clientWidth+1)")
  hit('manage');tap('Строительство');tap('Жильё');tap('Линвейн');tap('условия');tap('Ипотека')
  t.get_by_role('button',name='5',exact=True).first.tap()
  t.get_by_role('button',name='5',exact=True).last.tap()
  assert 'Всего 79 мон.' in t.locator('article').inner_text()
  check('terms')
  tap('Подписать');tap('Семейный дом');check('contract')
  tap('Бюджет семьи');check('newledger')
  assert 'внесено 5 мон.' in t.locator('article').inner_text()
  days(4)
  def balanced():
   assert t.evaluate("""()=>{const [total,...entries]=[...document.querySelectorAll('.houseLedger b')].map(e=>Number(e.textContent));return total===entries.reduce((a,b)=>a+b,0)}""")
  balanced()
  assert 'Первый взнос' in t.locator('.houseLedger').inner_text()
  days(7);balanced();check('paid')
  assert 'Ипотека' in t.locator('.houseLedger').inner_text()
  t.locator('.back').tap()
  assert t.locator('.leaseCard').count()==1
  t.locator('.back').tap()
  assert 'Жилищный фонд' in t.locator('h2').inner_text()
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
