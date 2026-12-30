from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(568,320),(780,360),(480,320),(844,390),(320,568),(360,780),(412,915),(1366,768)]:
  t=browser.new_page(viewport={'width':w,'height':h},is_mobile=w<1000,has_touch=True,device_scale_factor=1,ignore_https_errors=True)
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
  t.evaluate("Object.assign(town(),{trust:100,cash:99999,food:99999});current.clock.elapsed=89.5*DAY;clockLabel(current.clock);updateTown();draw()")
  shot('bar64'+str(w))
  bounds=t.evaluate("""()=>{
   const controls=[...document.querySelectorAll('.hud header button,#requests,#outlook,.mapDock button')]
   return controls.map(b=>{
    const r=b.getBoundingClientRect()
    const badge=b.querySelector('strong')?.getBoundingClientRect()
    if(badge)return [b.id,r.left,Math.max(badge.right,r.right),Math.min(badge.top,r.top),r.bottom,Math.max(0,badge.right-innerWidth)]
    return [b.id,r.left,r.right,r.top,r.bottom,b.scrollWidth-b.clientWidth]
   })
  }""")
  for i,(name,x,r,y,b,over) in enumerate(bounds):
   assert x>=0 and r<=w+1 and y>=0 and b<=h+1 and over<=2,(w,name,x,r,y,b,over)
   for other,l,right,top,bottom,_ in bounds[i+1:]:
    assert min(right,r)<=max(l,x)+1 or min(bottom,b)<=max(y,top)+1,(w,name,other)
  hit('outlook');t.locator('.back').tap()
  hit('requests');t.locator('.dismiss').tap()
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
