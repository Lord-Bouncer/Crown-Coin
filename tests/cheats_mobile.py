from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(360,780),(320,568),(412,915),(780,360)]:
  t=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2.75,ignore_https_errors=True)
  errors=[]
  t.set_default_timeout(30000);t.on('pageerror',lambda e: errors.append(e));t.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8203');t.wait_for_function('ready')
  def tap(s):t.locator('article button:visible').filter(has_text=s).last.tap()
  def hit(s):t.locator('#'+s).tap()
  def shot(s):t.screenshot(path='/tmp/'+s+'.png',scale='css')
  def days(n):t.evaluate(f'current.clock.at-={n}*DAY;tick(false,true)')
  tap('Новая игра');tap('Стать старостой')
  t.touchscreen.tap(*t.evaluate('[W/2+(plots[0][0]-X)*z,H/2+(plots[0][1]-14-Y)*z]'))
  hit('action')
  assert t.evaluate('owned===0')
  if w==320:t.evaluate("document.documentElement.style.setProperty('--font','20px')")
  hit('speed');hit('menu');tap('Читы');tap('Создать копию')
  shot('cheat'+str(w))
  assert t.evaluate('games.length===2&&current.testCopy===true&&current.clock.speed===0')
  before=t.evaluate('JSON.stringify(games[1])')
  for s in ['Казна','Кошелёк','Рационы','Зерно','Доски','Брёвна','Руда','Инструменты','Семьям','Лекарства','Доверие','+7','Вылечить']:
   tap(s)
  assert t.evaluate('town().days===7&&town().boards===100&&town().health.patients.length===0&&town().finance.tools===20&&town().cash>1400&&current.clock.wallet>=125&&town().health.medicine===12&&valid(current)')
  assert t.evaluate('permit(town(),1,town().homes[1],true)')
  t.evaluate('testPanel()')
  tap('Завершить')
  assert t.evaluate('town().homes[1]===2&&town().days===7')
  tap('Нужда в Мерроу');assert t.evaluate('town().funds[4]===4&&petitions().some(p=>p.pending&&p.title.includes("Мерроу · Помощь"))')
  tap('+30');t.get_by_text('+1',exact=True).tap();tap('К деревне')
  assert t.evaluate('JSON.stringify(games[1])')==before
  t.reload();tap('Читы')
  assert t.evaluate('games.length===2&&town().days===38&&current.clock.speed===0&&daysDone(current.clock)===38')
  tap('Сохранения');t.locator('.slot button.primary').last.tap()
  assert t.evaluate('!current.testCopy&&town().cash===500&&town().days===0')
  assert not errors,errors
  print(w,'OK',flush=True)
