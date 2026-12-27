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
  t.evaluate("town().boards=15;transact(town(),'bridge');transact(town(),'send')")
  days(2)
  hit('requests');tap('Гоблины');check('watch31')
  tap('Укрепить мост');check('blocked31')
  assert not t.locator('article').get_by_text('Подтвердить решение').count()
  tap('Другие варианты');tap('Созвать ночной');tap('Подтвердить решение')
  check('done31')
  assert t.evaluate('trailStage(town())===1&&town().boards===3&&valid(current)')
  t.locator('.dismiss').tap()
  hit('menu')
  t.evaluate("current.clock.speed=1;current.clock.at-=4*DAY*20;persist()")
  t.reload();tap('Продолжить')
  assert t.evaluate("trailStage(town())===2&&!town().trail.tribute")
  hit('speed');hit('requests');tap('Дань барону');check('tribute31')
  tap('Отдать зерно');check('grain31');tap('Другие варианты')
  tap('Заплатить монетой')
  cash=t.evaluate('town().cash')
  tap('Подтвердить решение');check('seal31')
  assert t.evaluate('town().cash')==cash-30
  t.reload();tap('Продолжить');hit('requests');tap('Архив решений');tap('Дань барону')
  assert t.evaluate("trailStage(town())===3&&valid(current)") and t.evaluate('town().cash')==cash-30
  assert 'Пролог завершён' in t.locator('article').inner_text()
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
