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
  hit('hero');tap('Найти в деревне');check('list44')
  search=t.locator('input[type=search]')
  search.fill('ЭЙЛИН');check('old44')
  assert t.locator('.placeList .work').count()==1
  search.press('Enter')
  assert t.evaluate('X===houses[0].x&&screenBox.hidden')
  hit('requests');tap('Эйлин');tap('Подписать прошение');tap('Поставить печать')
  hit('hero');tap('Карта края');tap('Найти в деревне')
  search.fill('Роуэн')
  assert 'Фэрроу' in t.locator('.placeList').inner_text()
  days(2);check('family44')
  assert 'Дом Эйлин' in t.locator('.placeList').inner_text()
  tap('Роуэн')
  assert t.evaluate('X===plots[current.marta][0]&&screenBox.hidden')
  hit('hero');tap('Найти в деревне')
  search.fill('неизвестный дом');tap('Очистить поиск')
  search.fill('мост');tap('Мост')
  assert t.evaluate('X===0&&Y===292&&screenBox.hidden&&valid(current)')
  shot('bridge44'+str(w))
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
