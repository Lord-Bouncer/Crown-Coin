from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(360,780),(320,568),(412,915),(780,360)]:
  t=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2.75,ignore_https_errors=True)
  errors=[]
  t.set_default_timeout(30000);t.on('pageerror',lambda e: (errors.append(e),print(e,flush=True)));t.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8215');t.wait_for_function('ready')
  def tap(s):t.locator('article button:visible').filter(has_text=s).last.tap()
  def hit(s):t.locator('#'+s).tap()
  def shot(s):t.screenshot(path='/tmp/'+s+'.png',scale='css')
  def days(n):t.evaluate(f'current.clock.at-={n}*DAY;tick(false,true)')
  tap('Новая игра');tap('Стать старостой')
  t.touchscreen.tap(*t.evaluate('[W/2+(plots[0][0]-X)*z,H/2+(plots[0][1]-14-Y)*z]'))
  hit('action')
  assert t.evaluate('owned===0')
  if w==320:t.evaluate("document.documentElement.style.setProperty('--font','20px')")
  t.on('pageerror',lambda e: print(e,flush=True))
  t.evaluate("current.clock.elapsed=DAY*0.43;changeSpeed(0);draw()")
  def check(s):
   bad=t.evaluate("""[...document.querySelectorAll('article,article *,header,header *,#dock,.mapDock')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+2&&e.tagName!=='DETAILS').map(e=>[e.className,e.innerText?.slice(0,20)])""")
   assert not bad,(w,s,bad)
   shot(s+str(w))
  t.evaluate("Promise.all(['village','economy','office'].map(n=>{const i=new Image();i.src=''+n+'.webp';return i.decode()}))")
  check('map12')
  hit('manage');check('office12')
  tap('К полям');tap('Отложить');t.locator('.dismiss').tap()
  hit('manage');tap('Позже');check('closed12')
  tap('Экономика');check('eco12')
  assert t.evaluate('nextWeek().cash===town().cash+nextWeek().income-nextWeek().cost')
  tap('Зарплаты');check('wages12');tap('Займы');check('loans12')
  t.locator('#dock button').first.tap()
  for k in ['Обзор','Жители','Земли','Цеха','Торговля','Амбар','Здоровье','Прошения']:
   tap(k);check(k);t.locator('.back').first.tap()
  t.locator('#dock button').last.tap();hit('hero');check('hero12')
  tap('Календарь');tap('×2')
  assert t.evaluate('current.clock.speed===2')
  hit('speed');hit('food');t.locator('.dismiss').tap();hit('funds');t.locator('.dismiss').tap()
  assert not errors,errors
  print(w,'OK',flush=True)
