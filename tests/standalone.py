from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(360,780),(1366,768)]:
  context=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=w<1000,offline=True)
  t=context.new_page()
  # The fixture crosses the Playwright transport on every navigation.
  t.set_default_navigation_timeout(120000)
  errors=[]
  t.on('pageerror',lambda e: (errors.append(e),print(e,flush=True)))
  # Serve only the fixture from memory. All external networking stays disabled.
  url='https://standalone.invalid/game.html'
  t.route(url,lambda r:r.fulfill(path=Path(sys.argv[1]).resolve(),content_type='text/html'))
  t.on('request',lambda r: errors.append(r.url) if r.url.startswith('http') and r.url!=url else None)
  t.goto(url)
  assert not errors,errors
  t.wait_for_function('ready')
  def tap(s):t.locator('article button:visible').filter(has_text=s).last.tap()
  def hit(s):t.locator('#'+s).tap()
  t.screenshot(path='/tmp/standCover'+str(w)+'.png')
  tap('Настройки');tap('Игра без сети');tap('Назад');tap('Назад')
  tap('Новая игра');tap('Стать старостой')
  t.touchscreen.tap(*t.evaluate('[W/2+(plots[0][0]-X)*z,H/2+(plots[0][1]-14-Y)*z]'))
  hit('action');hit('speed')
  hit('manage');t.screenshot(path='/tmp/standOffice'+str(w)+'.png')
  t.locator('.dismiss').tap()
  hit('requests');tap('Эйлин')
  assert t.evaluate("Promise.all(Array.from(document.images,i=>i.decode())).then(()=>true)")
  t.screenshot(path='/tmp/standCourt'+str(w)+'.png')
  t.reload();tap('Продолжить');assert t.evaluate('owned===0&&valid(current)')
  hit('hero');tap('Найти в деревне');tap('Мост')
  assert t.evaluate('Y===292')
  assert not errors,errors
  print(w,'OK',flush=True)
  context.close()
