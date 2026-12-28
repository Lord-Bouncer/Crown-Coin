from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8215/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(360,780),(320,568),(412,915),(780,360),(568,320),(1366,768)]:
  context=b.new_context(viewport={'width':w,'height':h},is_mobile=w<1000,has_touch=True,ignore_https_errors=True)
  t=context.new_page()
  errors=[]
  t.on('pageerror',lambda e: errors.append(e))
  t.goto(url);t.wait_for_function('ready')
  def tap(s):t.locator('article button:visible').filter(has_text=s).last.tap()
  def hit(s):t.locator('#'+s).tap()
  def check(s):
   t.screenshot(path='/tmp/'+s+str(w)+'.png',scale='css')
   assert t.evaluate("Array.from(document.querySelectorAll('article,article button')).every(e=>e.scrollWidth<=e.clientWidth+1)")
  tap('Новая игра');tap('Стать старостой')
  t.touchscreen.tap(*t.evaluate('[W/2+(plots[0][0]-X)*z,H/2+(plots[0][1]-14-Y)*z]'))
  hit('action');hit('speed')
  hit('menu');tap('Настройки')
  if w==320:tap('Крупный')
  tap('Игра без сети');check('copy43')
  tap('Скачать игру')
  t.get_by_text('Удалить копию').wait_for(timeout=45000)
  check('loaded43')
  assert t.evaluate('!!navigator.serviceWorker.controller')
  context.set_offline(True)
  t.goto(url+'?offline=1')
  t.wait_for_function('ready')
  assert t.evaluate("Promise.all(copyArt.map(async f=>(await fetch(f)).ok)).then(a=>a.every(Boolean))")
  tap('Продолжить');assert t.evaluate("owned===0&&valid(current)")
  hit('food');tap('Доски');check('offline43')
  t.locator('.dismiss').tap();hit('menu');tap('Настройки');tap('Игра без сети')
  context.set_offline(False);tap('Удалить копию')
  t.get_by_text('Скачать игру').wait_for()
  assert t.evaluate("savedCopies().then(a=>a.length===0)")
  t.reload();tap('Продолжить');assert t.evaluate('owned===0&&valid(current)')
  assert not errors,errors
  print(w,'OK',flush=True)
  context.close()
