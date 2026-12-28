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
  def inspect(name):
   check(name)
   assert t.evaluate("""()=>{
    const r=document.querySelector('.regionMap').getBoundingClientRect()
    if(r.bottom>innerHeight||r.top<0)return false
    return [...document.querySelectorAll('.regionPlace')].every(b=>{
     const x=b.getBoundingClientRect()
     return x.left>=r.left&&x.right<=r.right&&x.top>=r.top&&x.bottom<=r.bottom&&x.height>=44
    })
   }""")
  hit('hero');tap('Карта края');inspect('closed36')
  tap('Домой')
  t.evaluate("town().boards=12;transact(town(),'bridge');mineDispatch(town(),10);town().finance.departure=.55;current.clock.elapsed=DAY*.8;updateTown()")
  hit('manage');tap('Торговля');tap('Карта края');inspect('open36')
  x=t.locator('.mapCart').bounding_box()['x']
  t.evaluate("current.clock.elapsed=DAY*.9;tick()")
  assert t.locator('.mapCart').bounding_box()['x']>x
  tap('Открыть груз');tap('Карта края')
  days(1)
  assert 'Возвращение' in t.locator('article').inner_text()
  inspect('return36')
  days(1)
  assert t.locator('.mapCart').is_hidden()
  t.get_by_role('button',name='Каменный Лог',exact=True).tap()
  assert t.get_by_text('Мост открыт').is_visible()
  t.locator('.back').tap();tap('Листвейл')
  assert t.get_by_text('Западный тракт',exact=False).is_visible()
  t.locator('.back').tap();tap('Замок')
  assert 'заказ короны' in t.locator('.mast').inner_text().lower()
  t.locator('.back').tap();assert t.locator('.regionMap').is_visible()
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
