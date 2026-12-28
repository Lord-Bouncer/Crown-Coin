from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
from functools import partial

# Exercise a project subdirectory and an interrupted upgrade without touching user data.
with TemporaryDirectory() as root, sync_playwright() as pw:
 Path(root,'Crown-Coin').symlink_to(Path(__file__).resolve().parents[1],target_is_directory=True)
 handler=partial(SimpleHTTPRequestHandler,directory=root)
 server=ThreadingHTTPServer(('127.0.0.1',0),handler)
 Thread(target=server.serve_forever,daemon=True).start()
 url=f'http://127.0.0.1:{server.server_port}/Crown-Coin/'
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 context=b.new_context()
 t=context.new_page()
 t.goto(url+'?v=045');t.wait_for_function('ready')
 assert 'сертификат' in t.evaluate("copyError(Error('An SSL certificate error occurred when fetching the script.'))")
 assert 'места' in t.evaluate("copyError(new DOMException('Full','QuotaExceededError'))")
 t.evaluate("offlineView()")
 t.route('**/healer.png',lambda r:r.abort())
 t.get_by_text('Скачать игру').click()
 t.wait_for_function("document.querySelector('[role=status]').textContent.includes('Проверь')")
 assert t.evaluate("savedCopies().then(names=>names.length===0)")
 t.unroute('**/healer.png')
 t.get_by_text('Скачать игру').click()
 t.get_by_text('Удалить копию').wait_for()
 assert t.evaluate("navigator.serviceWorker.controller.scriptURL.endsWith('/Crown-Coin/offline-worker.js')")
 t.evaluate("copyArt.push('missing-image.png')")
 assert t.evaluate("downloadGame().then(()=>false,()=>true)")
 context.set_offline(True)
 t.close()
 t=context.new_page()
 t.goto(url)
 t.wait_for_function('ready')
 assert t.evaluate("Promise.all(copyArt.map(async f=>(await fetch(f)).ok)).then(a=>a.every(Boolean))")
 assert t.evaluate("navigator.serviceWorker.getRegistration('/').then(r=>!r)")
 context.close();server.shutdown()
 print('Interrupted download, retry, failed refresh, offline reopen and scope OK')
