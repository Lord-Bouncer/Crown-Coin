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
  def start():
   hit('manage');tap('Строительство');tap('Жильё');tap('Строить');tap('Семейный дом')
  def parcel(label):t.locator('#parcelBox button').filter(has_text=label).last.tap()
  def inspect(name):
   shot(name+str(w))
   assert t.evaluate("""parcelBox.scrollHeight<=parcelBox.clientHeight+1&&
    [...parcelBox.querySelectorAll('button')].every(b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1)&&
    (blocks[placing.id].y-Y)*z+H/2<=parcelBox.getBoundingClientRect().top""")
  start()
  inspect('short29')
  parcel('Доски');inspect('quote29');parcel('Назад');parcel('Отмена')
  assert t.evaluate('town().boards===0&&town().cash===500&&!placing')
  t.locator('.dismiss').tap()
  t.evaluate("town().boards=5;town().cash=97")
  start();t.evaluate('selectParcel(12,true)')
  parcel('Доски');inspect('low29')
  assert t.locator('#parcelBox .primary').is_disabled()
  parcel('Назад');t.evaluate('town().cash=100');parcel('Доски');inspect('forest29')
  parcel('Купить и строить')
  assert t.evaluate("!placing&&town().cash===2&&town().boards===0&&town().logs===22&&district(town()).sites[0].id===12&&valid(current)")
  t.reload();tap('Продолжить')
  assert t.evaluate("town().cash===2&&town().boards===0&&district(town()).sites.length===1")
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
