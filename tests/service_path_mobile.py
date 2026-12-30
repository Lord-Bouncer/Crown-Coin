from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(360,780),(1366,768)]:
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
  # Mirror service-path.test.cjs using only taps and the passage of time.
  def steps():
   hit('manage');tap('Первые шаги')
  def deliver():
   steps();tap('Что дальше?');tap('Заказ короны');tap('Передать');tap('К деревне')
  for project in ['Расширить посевы','Запустить лесопилку']:
   steps();tap(project);tap('Утвердить');tap('К деревне')
  days(3)
  steps();tap('Восстановить мост');tap('Утвердить');tap('Амбар');tap('12 зерна');tap('К деревне')
  days(2)
  hit('requests');tap('Гоблины');tap('Укрепить мост');tap('Подтвердить решение')
  t.locator('.dismiss').tap();days(3)
  hit('requests');tap('Дань барону');tap('Заплатить монетой');tap('Подтвердить решение')
  t.locator('.dismiss').tap();days(4)
  deliver();days(2);deliver()
  steps();tap('Что дальше?');tap('Грамота поставщика');tap('Получить грамоту')
  assert t.evaluate('town().finance.charter===14')
  t.reload();tap('Продолжить');days(28);deliver()
  steps();tap('Что дальше?');tap('Рыцарь короны');check('service54')
  tap('К присяге');tap('Принести присягу');tap('К деревне')
  paid=t.evaluate('current.clock.paid')
  days(7)
  assert t.evaluate('current.clock.paid')==paid+12
  assert t.evaluate('current.clock.titled&&town().days===49&&!town().missed&&!town().unfed&&valid(current)')
  hit('hero');tap('Независимость');tap('Прошение жителей')
  assert t.get_by_text('Подписать прошение жителей',exact=True).is_disabled()
  tap('Другие условия');tap('Выкуп земли');check('service65')
  assert t.locator('.tile').filter(has_text='На воле').locator('.number').inner_text()=='17'
  assert t.locator('.tile').filter(has_text='На службе').locator('.number').inner_text()=='129'
  tap('Выкупить за');t.reload();tap('Продолжить')
  assert t.evaluate('current.clock.independent&&current.clock.wallet===19')
  days(7)
  assert t.evaluate('current.clock.wallet===17&&town().days===56&&!town().missed&&!town().unfed&&valid(current)')
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
