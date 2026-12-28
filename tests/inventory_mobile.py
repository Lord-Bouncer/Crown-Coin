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
  t.evaluate("town().mill=1;town().fields=1")
  hit('food')
  t.locator('.inventoryGrid').scroll_into_view_if_needed();check('stocks40')
  assert t.evaluate("[...document.querySelectorAll('.stockLabel')].every(e=>e.clientHeight<parseFloat(getComputedStyle(e).fontSize)*1.6 || e.textContent==='Медная руда')")
  before=t.evaluate('JSON.stringify(town())')
  for i,key in enumerate(['food','grain','logs','boards','ore','tools']):
   t.locator('.stockButton').nth(i).tap()
   check(key+'40')
   assert t.locator('.stockDay').count()==7
   assert t.evaluate("Array.from(document.querySelectorAll('.stockDay')).every(e=>e.scrollWidth<=e.clientWidth+1)")
   if key=='grain':
    tap('Купить 12');t.locator('.back').tap()
    assert t.locator('.stockWeek').is_visible()
   if key=='boards':
    tap('Местный рынок');assert 'доск' in t.locator('article').inner_text().lower()
    t.locator('.back').tap()
    tap('Прогноз по дням');t.locator('.back').tap()
   t.locator('.back').tap()
  assert before==t.evaluate('JSON.stringify(town())')
  expected=t.evaluate("nextWeek(true).days.map(d=>[d.food,d.grain,d.logs,d.boards,d.ore,d.tools])")
  for row in expected:
   days(1)
   assert row==t.evaluate("Object.keys(goods).map(k=>available(town(),k))")
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
