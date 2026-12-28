from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(360,780),(320,568),(412,915),(780,360),(568,320),(1366,768)]:
  t=b.new_page(viewport={'width':w,'height':h},is_mobile=w<1000,has_touch=True,device_scale_factor=2.75 if w==412 else 1,ignore_https_errors=True)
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
  # Every incremental animation frame must match a fresh redraw at the same time.
  for east in [False,True]:
   for fraction in [.23,.65,1.35,1.78]:
    missed=t.evaluate("""([east,start])=>{
     const v=town(),c=current.clock
     v.bridge=1
     v.order=east?(start<1?2:1):0
     v.finance.caravan=east?null:{id:0,days:start<1?2:1}
     v.finance.departure=0
     c.elapsed=DAY*start;updateTown()
     const p=cartAt(v,c.elapsed)
     X=p.x;Y=p.y-12;z=2.15;draw()
     for(let i=0;i<6;i++){
      c.elapsed+=DAY*.003
      drawWalkers()
     }
     const snapshot=()=>new Uint32Array(brush.getImageData(0,0,layer.width,layer.height).data.buffer)
     const pixels=snapshot()
     drawWalkers(true)
     const clean=snapshot()
     let missed=0
     for(let i=0;i<pixels.length;i++)if(pixels[i]!==clean[i])missed++
     return missed
    }""",[east,fraction])
    assert not missed,(w,east,fraction,missed)
    if fraction==.65:shot(('east41' if east else 'west41')+str(w))
  assert not errors,errors
  print(w,'OK',flush=True)
  t.close()
