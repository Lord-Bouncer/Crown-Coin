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
  t.evaluate("Object.assign(town(),{food:950,trust:85,boards:50});transact(town(),'bridge');transact(town(),'send')")
  hit('hero');tap('Король Эдрик');tap('Рыцарь короны');check('locked53')
  assert t.get_by_text('К присяге',exact=True).is_disabled()
  tap('К деревне');days(3)
  assert t.evaluate('settleTrail(town(),0,1)')
  days(25)
  assert t.evaluate('settleTrail(town(),1,1)')
  t.evaluate("Object.assign(town().finance,{contract:2,orders:3,charter:28})")
  assert t.evaluate('valid(current)')
  hit('hero');tap('Король Эдрик');tap('Грамота поставщика');tap('Рыцарь короны');check('rank53')
  state='[current.clock.wallet,current.clock.crown.balance,town().cash]'
  wallet,balance,cash=t.evaluate(state)
  paid=t.evaluate('current.clock.paid')
  tap('К присяге');check('oath53');tap('Отложить')
  assert t.evaluate(state)==[wallet,balance,cash]
  tap('К присяге');tap('Принести присягу');check('knight53')
  assert t.evaluate(state)==[wallet+24,balance-24,cash]
  tap('К портрету');check('profile53')
  t.reload();tap('Продолжить');days(7)
  assert t.evaluate('valid(current)&&current.clock.titled&&!current.clock.independent')
  assert t.evaluate('current.clock.paid')==paid+12
  assert t.evaluate('town().lastPersonal')==2
  assert t.evaluate('current.clock.wallet')==wallet+34
  hit('hero');tap('Король Эдрик');tap('Рыцарь короны')
  assert 'Рыцарский титул получен' in t.locator('article').inner_text()
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
