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
  t.evaluate("Object.assign(town(),{food:3000,boards:50,trust:90});transact(town(),'bridge');transact(town(),'send')")
  days(3)
  assert t.evaluate('settleTrail(town(),0,1)')
  days(53)
  assert t.evaluate('settleTrail(town(),1,1)')
  t.evaluate("Object.assign(town().finance,{contract:4,orders:5,charter:56});town().trust=92")
  assert t.evaluate('acceptKnighthood(town(),current.clock)&&valid(current)')
  hit('hero');tap('Независимость');check('freedom55')
  tap('Выкуп земли');check('buy55')
  wallet=t.evaluate('current.clock.wallet')
  def forecast(route):
   expected=t.evaluate(f'nextWeek(false,(copy,clock)=>declareFreedom(copy,clock,{route})).wallet')
   assert t.locator('article .tile').filter(has_text='На воле').locator('.number').inner_text()==str(expected)
   return expected
  buy=forecast(0)
  tap('Другие условия');tap('Прошение жителей');check('votes55')
  votes=forecast(1)
  assert votes-buy==100
  assert t.evaluate('current.clock.wallet')==wallet
  if w in [360,568,1366]:
   tap('Подписать прошение жителей')
  else:
   tap('Другие условия');tap('Выкуп земли');tap('Выкупить за');wallet-=100
  check('free55')
  assert t.evaluate('valid(current)&&current.clock.independent')
  assert t.evaluate('current.clock.wallet')==wallet
  paid=t.evaluate('current.clock.paid')
  tap('Торговый сбор');check('tariff55')
  expected=t.evaluate("nextWeek(false,copy=>adoptLaw(copy,1))")
  tap('Утвердить указ');tap('Вече')
  assert t.get_by_text('Утвердить указ',exact=True).is_disabled()
  t.reload();tap('Продолжить');days(7)
  assert t.evaluate('town().cash')==expected['cash']
  assert t.evaluate('current.clock.paid')==paid
  assert t.evaluate('current.clock.wallet')==(votes if w in [360,568,1366] else buy)
  hit('manage');check('office55');tap('Вольная земля');tap('Вече');tap('Утвердить указ')
  assert t.evaluate('town().freedom.law===2&&valid(current)')
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
