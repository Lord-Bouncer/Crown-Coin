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
  hit('outlook')
  assert t.locator('.priorities').count()==0
  t.locator('.back').tap()
  t.evaluate("Object.assign(town(),{food:0,cash:0});town().health.patients=[{id:6,left:5,type:0,care:false}]")
  hit('outlook');check('issues63')
  assert t.locator('.priorities .work').count()==3
  for text in ['Без лечения','Нехватка еды','Риск невыплаты']:
   t.locator('.priorities button').filter(has_text=text).tap()
   t.locator('.mast .back').tap()
   assert t.locator('.priorities .work').count()==3
  t.locator('.back').tap()
  days(1)
  hit('outlook');check('today63')
  assert 'Сегодня не хватило еды' in t.locator('.priorities').inner_text()
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
