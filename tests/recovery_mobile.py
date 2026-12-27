"""Isolate unreadable slots without rewriting their source, even after play."""
import json
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8215'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width,height in [(320,568),(360,780),(780,360),(1366,768)]:
        page=browser.new_page(viewport={'width':width,'height':height},is_mobile=width<1000,
                              has_touch=True,ignore_https_errors=True)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(url)
        page.wait_for_function('ready')
        def tap(label):
            page.locator('article button:visible').filter(has_text=label).last.tap()
        def restore(raw):
            page.evaluate('(data)=>localStorage.setItem(storeKey,data)',raw)
            page.reload()
            page.wait_for_function('ready')
        def check(name):
            page.screenshot(path=f'/tmp/{name}{width}.png')
            assert page.evaluate("Array.from(document.querySelectorAll('article,article button,.slot,p')).every(e=>e.scrollWidth<=e.clientWidth+1)")
        tap('Новая игра')
        tap('Стать старостой')
        page.touchscreen.tap(*page.evaluate('[W/2+(plots[0][0]-X)*z,H/2+(plots[0][1]-14-Y)*z]'))
        page.locator('#action').tap()
        page.locator('#speed').tap()
        original=page.evaluate('current')
        page.locator('#menu').tap()
        invalid=dict(original,clock=dict(original['clock'],at=9000000000000000))
        data=json.dumps([None,invalid,original],ensure_ascii=False,indent=1)
        restore(data)
        assert page.evaluate('games.length===1&&unreadable===2&&storageBroken')
        check('recoverMenu')
        tap('Продолжить')
        page.locator('#menu').tap()
        tap('Сохранения')
        check('recover')
        assert not page.locator('output').is_visible()
        assert page.evaluate('localStorage.getItem(storeKey)')==data
        with page.expect_download() as downloaded:
            tap('Скачать исходный список')
        assert downloaded.value.path().read_bytes()==data.encode()
        with page.expect_download() as saved:
            tap('В файл')
        assert json.loads(saved.value.path().read_text())['home']==0
        restore('{"unfinished"')
        tap('Сохранения')
        assert page.locator('.slot').count()==0
        with page.expect_download() as broken:
            tap('Скачать исходный список')
        assert broken.value.path().read_text()=='{"unfinished"'
        restore('[]')
        tap('Сохранения')
        page.locator('input[type=file]').set_input_files(saved.value.path())
        tap('Открыть')
        assert page.evaluate('!storageBroken&&valid(current)&&owned===0&&town().cash===500')
        assert not errors,errors
        print(width,'OK',flush=True)
        page.close()
