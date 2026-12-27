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
  def comparison(name):
   before=t.evaluate('JSON.stringify({...current,clock:{...current.clock,at:0}})')
   tap('Сравнить прогнозы')
   check(name)
   assert t.locator('.scenario').first.is_visible()
   t.locator('summary').tap()
   assert t.locator('details .scenario tr').count()==8
   assert t.evaluate("Array.from(document.querySelectorAll('.scenario td,.scenario th')).every(e=>e.scrollWidth<=e.clientWidth+1)")
   assert t.evaluate('JSON.stringify({...current,clock:{...current.clock,at:0}})')==before
  t.evaluate("town().food=0;town().cash=45;town().boards=20")
  hit('manage');tap('Торговля');tap('Пища');check('trade30')
  comparison('risky30')
  assert t.evaluate("nextWeek(true,v=>dispatch(v,0,22)).initial.cash===23")
  tap('Вернуться к условиям');tap('На рынок');tap('Заказ короны')
  comparison('crown30')
  assert t.evaluate("nextWeek(true,v=>fulfill(v,0)).initial.boards===2")
  t.locator('.dismiss').tap()
  hit('funds');tap('Займы');tap('Корона');comparison('loan30')
  assert t.evaluate("current.clock.crown.balance===2400&&!town().finance.loan")
  tap('Вернуться к условиям')
  t.evaluate("window.projected=nextWeek(true,(v,t)=>borrow(v,0,t.crown))")
  tap('Подписать')
  assert t.evaluate("town().cash===projected.initial.cash&&current.clock.crown.balance===2280")
  tap('долг');comparison('pay30')
  t.locator('.dismiss').tap()
  days(7)
  assert t.evaluate("town().cash===projected.cash&&town().food===projected.food&&town().finance.loan.left===projected.loan&&town().trust===projected.trust&&valid(current)")
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
