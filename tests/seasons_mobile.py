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
  before=t.evaluate("JSON.stringify(town())")
  def show(day,hour,name,x=-190,y=170,z=1.6):
   t.evaluate("""([day,hour,a,b,zoom])=>{
    X=a;Y=b;z=zoom
    current.clock.elapsed=(day+hour/24)*DAY
    clockLabel(current.clock);draw()
   }""",[day,hour,x,y,z])
   assert t.evaluate('paintedSeason')==(day//90)%4
   shot(name+str(w))
  show(89,12,'spring49')
  spring=t.evaluate('floor.toDataURL()')
  show(90,12,'summer49')
  show(180,12,'fall49')
  show(270,12,'winter49')
  show(270,12,'village49',0,-44,1.14)
  show(359,23,'night49',0,-44,1.14)
  show(360,12,'newyear49')
  assert t.evaluate('floor.toDataURL()')==spring
  assert t.evaluate('JSON.stringify(town())')==before
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
