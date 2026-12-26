from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(360,780),(320,568),(412,915),(780,360)]:
  t=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2.75,ignore_https_errors=True)
  errors=[]
  t.set_default_timeout(30000);t.on('pageerror',lambda e: errors.append(e));t.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8209');t.wait_for_function('ready')
  def tap(s):t.locator('article button:visible').filter(has_text=s).last.tap()
  def hit(s):t.locator('#'+s).tap()
  def shot(s):t.screenshot(path='/tmp/'+s+'.png',scale='css')
  def days(n):t.evaluate(f'current.clock.at-={n}*DAY;tick(false,true)')
  tap('Новая игра');tap('Стать старостой')
  t.touchscreen.tap(*t.evaluate('[W/2+(plots[0][0]-X)*z,H/2+(plots[0][1]-14-Y)*z]'))
  hit('action')
  assert t.evaluate('owned===0')
  if w==320:t.evaluate("document.documentElement.style.setProperty('--font','20px')")
  t.evaluate("town().people[0].skill=1")
  days(7);hit('manage');tap('Обзор');tap('Семейные бюджеты');shot('budgets'+str(w))
  tap('Фэрроу');shot('book'+str(w))
  tap('На приём');t.evaluate('document.querySelector(".petition img").decode()');shot('case'+str(w))
  tap('Дать 24');tap('К деревне')
  assert t.evaluate('town().accounts[0].debt===27&&town().cash===446')
  t.reload();tap('Продолжить');days(7)
  assert t.evaluate('town().accounts[0].debt===24&&town().accounts[0].last.paid===3')
  hit('manage');tap('Обзор');tap('Семейные бюджеты');tap('Фэрроу')
  assert t.evaluate('document.querySelector("article").scrollWidth<=innerWidth')
  tap('Вложить в промысел');shot('invest'+str(w));tap('Вложить 36');assert t.evaluate('town().accounts[0].shares===1')
  assert not errors,errors
  print(w,'OK',flush=True)
