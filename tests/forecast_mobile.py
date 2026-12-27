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
  t.evaluate("town().boards=40;town().cash=1250;town().trust=70;current.clock.wallet=300;persist()")
  if w==320:t.evaluate("document.documentElement.style.setProperty('--font','20px')")
  t.evaluate("placeSite(town(),current.clock,1,14);town().food=0;town().cash=0;current.clock.elapsed=DAY*358;persist()")
  hit('calendar');tap('Прогноз по дням')
  def check(s):
   shot(s+str(w))
   assert t.evaluate("Array.from(document.querySelectorAll('article,article button,.mast,.tile,.dayGroup,.dayInfo')).every(e=>e.scrollWidth<=e.clientWidth+1)")
  check('forecast')
  assert t.locator('.dayLine').count()==7
  assert t.evaluate("""()=>{
    const snapshot=JSON.stringify(current),p=nextWeek(true),v=JSON.parse(snapshot).town,c=JSON.parse(snapshot).clock
    if(p.days[1].date.year!==2||!p.days[2].builds.length||!p.days[0].unfed)return false
    for(const d of p.days){
     advance(c,c.at,false,1);nextDay(v,current.marta===-1,c.crown,c)
     if(d.cash!==v.cash||d.food!==v.food||d.start+d.income-d.cost!==d.cash||d.boards!==v.boards)return false
    }
    return JSON.stringify(current)===snapshot&&p.cash===nextWeek().cash
  }""")
  t.locator('.dayLine').nth(2).tap();check('events')
  assert 'готово' in t.locator('.dayInfo:visible').inner_text()
  days(1)
  assert t.locator('.dayLine').nth(1).get_attribute('aria-expanded')=='true'
  t.locator('.dayLine').first.tap()
  assert t.locator('.dayInfo:visible').count()==1
  t.locator('.back').tap();tap('К деревне');hit('funds');tap('Прогноз по дням')
  t.locator('.back').tap();assert t.locator('.economy').is_visible()
  t.evaluate("town().food=600;town().cash=600;borrow(town(),0,current.clock.crown);economy()")
  tap("Прогноз по дням");check("solvent")
  assert t.locator(".atRisk").count()==0
  assert "Семейный дом" in t.locator(".dayLine").nth(1).inner_text()
  assert not t.locator('.dayNote').first.inner_text().startswith('·')
  assert t.evaluate("(()=>{const p=nextWeek(true);return p.days.reduce((n,d)=>n+d.cost,0)===p.cost&&p.days.reduce((n,d)=>n+d.income,0)===p.income})()")
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
