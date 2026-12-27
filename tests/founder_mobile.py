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
  lot=w%3 if w not in [412,780] else 1
  t.touchscreen.tap(*t.evaluate('i=>[W/2+(plots[i][0]-X)*z,H/2+(plots[i][1]-14-Y)*z]',lot))
  hit('action')
  assert t.evaluate('owned')==lot
  t.set_default_timeout(7000)
  hit('speed')
  t.evaluate("town().boards=40;town().cash=1250;town().trust=70;current.clock.wallet=300;persist()")
  if w==320:t.evaluate("document.documentElement.style.setProperty('--font','20px')")
  def check(s):
   shot(s+str(w))
   assert t.evaluate("Array.from(document.querySelectorAll('article,article button,.mast,.tile,.houseStage')).every(e=>e.scrollWidth<=e.clientWidth+1)")
  hit('hero');tap('Мои владения');tap('Дом основателя');check('founder')
  tap('Улучшить дом');check('preview');tap('Отмена')
  assert t.evaluate('current.clock.wallet===300')
  tap('Улучшить дом');tap('Оплатить из кошелька')
  assert t.evaluate('current.clock.wallet===272&&town().cash===1250&&town().boards===40&&valid(current)')
  days(2);tap('На карте');shot('upgraded'+str(w))
  t.touchscreen.tap(*t.evaluate('[W/2+(plots[owned][0]-X)*z,H/2+(plots[owned][1]-45-Y)*z]'))
  tap('Улучшить дом');check('mansion');tap('Оплатить из кошелька')
  t.reload();tap('Продолжить');days(4)
  assert t.evaluate('town().founder.completed.join()==="2,6"&&valid(current)')
  hit('hero');tap('Мои владения');tap('Дом основателя');tap('На карте');shot('finalHome'+str(w))
  hit('hero');tap('Мои владения');tap('Личная стройка');tap('Усадьба');hit('parcelBox .primary')
  days(5);hit('hero');tap('Мои владения');tap('Дом основателя');check('history')
  tap('Сделать резиденцией');tap('Усадьба');tap('Сделать резиденцией')
  assert t.evaluate("manorPrimary(town())&&valid(current)")
  tap('Дом основателя');tap('Облик дома');tap('Хижина');check('looks');tap('На карте')
  t.reload();tap('Продолжить')
  assert t.evaluate('town().founder.look===0&&town().founder.completed.length===2&&objects.find(o=>o.founder).facade===undefined&&valid(current)')
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
