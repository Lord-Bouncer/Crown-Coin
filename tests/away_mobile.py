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
  def leave(n):
   hit('menu')
   t.evaluate(f"current.clock.speed=2;current.clock.at-={n}*20*DAY;persist()")
   t.reload();tap('Продолжить')
  hit('calendar');check('calendar35');tap('Вне игры');tap('Спокойный');check('options35')
  assert t.locator('.stepDone').count()==1
  tap('К календарю');tap('К деревне')
  t.evaluate("town().food=0;town().cash=0")
  leave(7)
  assert t.evaluate("!current.clock.speed&&town().days===0&&current.absence.stop==='food'&&valid(current)")
  hit('calendar');tap('Отчёт за время');check('halt35')
  tap('Открыть амбар');t.locator('.dismiss').tap()
  t.evaluate("town().food=500")
  leave(9)
  assert t.evaluate("!current.clock.speed&&town().days===6&&town().missed===0&&current.absence.stop==='pay'&&valid(current)")
  hit('calendar');tap('Отчёт за время');check('pay35')
  tap('К календарю');tap('Вне игры');tap('Пауза');t.locator('.dismiss').tap()
  leave(25)
  assert t.evaluate("town().days===6&&current.clock.speed===2&&current.clock.awayMode==='pause'&&valid(current)")
  hit('speed');hit('calendar');tap('Вне игры');tap('Обычный');t.locator('.dismiss').tap()
  leave(1)
  assert t.evaluate("town().days===7&&town().missed===1&&!current.absence.stop&&current.absence.missed===1&&valid(current)")
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
