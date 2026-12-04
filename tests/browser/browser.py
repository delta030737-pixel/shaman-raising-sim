import sys, asyncio, json
from playwright.async_api import async_playwright
import os
URL = os.environ.get('GAME_URL', 'http://localhost:8000/')
OUT = os.environ.get('SHOTS', 'tests/shots/')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 1366, 'height': 820})
        page = await ctx.new_page()
        errs = []
        page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await page.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await page.goto(URL)
        await page.wait_for_timeout(600)
        await page.screenshot(path=OUT + '01_title.png')
        await page.click('text=New journey')
        await page.wait_for_timeout(300)
        await page.screenshot(path=OUT + '02_newgame.png')
        await page.fill('#ngName', 'Kaew')
        await page.click('text=Begin day 1')
        await page.wait_for_timeout(900)
        await page.screenshot(path=OUT + '03_intro.png')
        # click through intro
        for i in range(12):
            btn = page.locator('#dialog [data-do="next"]')
            if await btn.count() == 0: break
            await page.locator('#dialog .dlg-text').click()
            await btn.first.click()
            await page.wait_for_timeout(450)
        await page.wait_for_timeout(800)
        await page.screenshot(path=OUT + '04_game.png')
        # set fast mode via settings to speed up
        await page.evaluate("SRS.game.sys.settings.fast = true")
        acts = ['exercise','read','town','help','sleep','exercise','read','town','help']
        for a in acts:
            # resolve dialogs
            for k in range(6):
                if await page.locator('#dialog.on').count():
                    ch = page.locator('#dialog [data-do^="choice"]')
                    if await ch.count(): await ch.first.click(); await page.wait_for_timeout(150)
                    nx = page.locator('#dialog [data-do="next"]')
                    if await nx.count(): await nx.first.click(); await page.wait_for_timeout(300)
                elif await page.locator('.s-report').count():
                    await page.click('[data-do="reportDone"]'); await page.wait_for_timeout(200)
                elif await page.locator('.s-help').count():
                    await page.locator('.help-pick').last.click(); await page.wait_for_timeout(200)
                else: break
            btn = page.locator(f'[data-do="act:{a}"]')
            if await btn.is_enabled():
                await btn.click(); await page.wait_for_timeout(500)
                if await page.locator('.s-help').count():
                    await page.locator('.help-pick').last.click(); await page.wait_for_timeout(400)
        await page.wait_for_timeout(500)
        await page.screenshot(path=OUT + '05_after_actions.png')
        state = await page.evaluate("JSON.stringify({day:SRS.game.run.day, period:SRS.game.run.period, energy:SRS.game.run.energy, stats:SRS.game.run.stats, q:SRS.game.run.queue.length})")
        print('STATE', state)
        for name in ['character','status','bag','shop','villagers','home','collection','save','settings']:
            if await page.locator('#dialog.on').count():
                nx = page.locator('#dialog [data-do="next"], #dialog [data-do^="choice"]')
                await nx.first.click(); await page.wait_for_timeout(300)
                nx = page.locator('#dialog [data-do="next"]')
                if await nx.count(): await nx.first.click(); await page.wait_for_timeout(300)
            await page.click(f'.nav [data-do="open:{name}"]')
            await page.wait_for_timeout(350)
            await page.screenshot(path=OUT + f'10_{name}.png')
            await page.keyboard.press('Escape')
            await page.wait_for_timeout(150)
        print('ERRORS', json.dumps(errs, indent=1))
        # mobile
        m = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        mp = await m.new_page()
        mp.on('pageerror', lambda e: errs.append('M-PAGEERROR ' + str(e)))
        await mp.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await mp.goto(URL); await mp.wait_for_timeout(500)
        await mp.screenshot(path=OUT + '20_m_title.png')
        await mp.click('text=New journey'); await mp.wait_for_timeout(200)
        await mp.click('text=Begin day 1'); await mp.wait_for_timeout(700)
        await mp.screenshot(path=OUT + '21_m_intro.png')
        await mp.evaluate("SRS.game.sys.settings.fast = true")
        for i in range(12):
            btn = mp.locator('#dialog [data-do="next"]')
            if await btn.count() == 0: break
            await btn.first.click(); await mp.wait_for_timeout(300)
        await mp.wait_for_timeout(500)
        await mp.screenshot(path=OUT + '22_m_game.png')
        await mp.screenshot(path=OUT + '23_m_full.png', full_page=True)
        await mp.click('.nav [data-do="open:villagers"]'); await mp.wait_for_timeout(300)
        await mp.screenshot(path=OUT + '24_m_villagers.png')
        print('ERRORS2', json.dumps(errs[-5:], indent=1))
        await b.close()
asyncio.run(main())
