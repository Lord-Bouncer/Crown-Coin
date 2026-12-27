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
  t.evaluate("placeSite(town(),current.clock,1,14)")
  days(3)
  hit('manage');tap('Строительство');tap('Жильё');tap('Строить');tap('Семейный дом')
  def check(i):
   assert t.evaluate("""id=>{
    const b=blocks[id],top=parcelBox.getBoundingClientRect().top
    const x=W/2+(b.x-X)*z,y=H/2+(b.y-52-Y)*z
    return placing.id===id&&x>=56*z&&x<=W-56*z&&y>=56*z&&y+56*z<=top&&parcelBox.scrollHeight<=parcelBox.clientHeight
   }""",i),(w,i)
  check(15)
  prev=t.get_by_role('button',name='Предыдущий свободный участок')
  nxt=t.get_by_role('button',name='Следующий свободный участок')
  prev.tap();check(13)
  prev.tap();check(12);shot('wood'+str(w))
  assert 'Расчистка' in t.locator('#parcelBox').inner_text()
  nxt.tap();check(13);nxt.tap();check(15)
  t.evaluate("selectParcel(14)")
  assert t.locator('#parcelBox .primary').is_disabled()
  nxt.tap();check(15)
  t.evaluate("selectParcel(7,true)")
  nxt.tap();check(12)
  t.evaluate("town().boards=0;selectParcel(12,true)")
  assert 'Не хватает досок · 8' in t.locator('#parcelBox').inner_text()
  assert 'Доски за 48' in t.locator('#parcelBox .primary').inner_text()
  before=t.evaluate("JSON.stringify(town())")
  hit('parcelBox .primary')
  assert 'Купить и строить' in t.locator('#parcelBox .primary').inner_text()
  hit('parcelBox .row button:first-child')
  assert t.evaluate("JSON.stringify(town())")==before
  check(12)
  if w==320:
   t.set_viewport_size({'width':568,'height':320});t.wait_for_function('W===568');check(12)
  hit('parcelBox .row button:first-child')
  assert t.evaluate("!placing&&town().district.sites.length===1&&document.querySelector('.mast h2').textContent==='Социальное жильё'")
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
