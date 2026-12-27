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
  def show(hour,name):
   t.evaluate("h=>{current.clock.elapsed=h*DAY/24;tick()}",hour)
   shot(name+str(w))
  t.evaluate("town().bridge=1;town().district.paving=2;z=1.15;X=0;Y=0;draw()")
  show(12,'day')
  assert t.evaluate("lastLight===0")
  show(18.5,'evening')
  show(22,'night')
  assert t.evaluate("lastLight===24")
  t.evaluate("z=2;Y=230;draw()");shot('lamps'+str(w))
  t.evaluate("housingCatalog();startPlan(1)")
  assert t.evaluate("lastLight===0")
  hit('parcelBox .row button:first-child')
  t.locator('.dismiss').tap()
  hit('menu');tap('Настройки');tap('Освещение');tap('Назад');tap('Продолжить')
  assert t.evaluate("dayOnly&&lastLight===0")
  t.reload();t.wait_for_function('ready');tap('Продолжить')
  assert t.evaluate("dayOnly&&lastLight===0&&valid(current)"),t.evaluate('[dayOnly,lastLight,valid(current),ready]')
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
