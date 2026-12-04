import asyncio
from playwright.async_api import async_playwright
import os
URL = os.environ.get('GAME_URL', 'http://localhost:8000/'); OUT = os.environ.get('SHOTS', 'tests/shots/')
async def skip(page):
    for _ in range(15):
        nx = page.locator('#dialog [data-do="next"]')
        if await nx.count(): await nx.first.click(); await page.wait_for_timeout(250)
        else: break
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        page = await (await b.new_context(viewport={'width':1366,'height':820})).new_page()
        errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
        await page.goto(URL); await page.wait_for_timeout(400)
        await page.click('text=New journey'); await page.click('text=Begin day 1'); await page.wait_for_timeout(900)
        await page.screenshot(path=OUT+'50_intro_dialog.png')
        await page.evaluate("SRS.game.sys.settings.fast=true"); await skip(page); await page.evaluate("SRS.game.sys.settings.fast=false")
        await page.wait_for_timeout(1500)
        await page.screenshot(path=OUT+'51_hud.png')
        await page.click('[data-do="act:exercise"]'); await page.wait_for_timeout(900)
        await page.screenshot(path=OUT+'52_cut_exercise.png')
        await page.wait_for_timeout(1050)
        await page.screenshot(path=OUT+'53_fly.png')
        await page.wait_for_timeout(1600)
        await page.click('[data-do="act:read"]'); await page.wait_for_timeout(900)
        await page.screenshot(path=OUT+'54_cut_read.png')
        await page.wait_for_timeout(3000)
        await page.click('[data-do="act:town"]'); await page.wait_for_timeout(800)
        await page.screenshot(path=OUT+'55_cut_town.png')
        await page.wait_for_timeout(2500); await skip(page)
        # force exhausted + deny
        await page.evaluate("SRS.game.run.energy=4; SRS.ui.refresh()")
        await page.click('[data-do="act:help"]', force=True); await page.wait_for_timeout(250)
        await page.screenshot(path=OUT+'56_deny.png')
        # milestone event
        await page.evaluate("SRS.game.events.enqueue({type:'event',id:'tier_wit_2'}); SRS.ui.processQueue()")
        await page.wait_for_timeout(1300)
        await page.screenshot(path=OUT+'57_milestone.png')
        await skip(page)
        # day curtain
        await page.evaluate("""()=>{const r=SRS.game.run; r.energy=80; r.period=2; r.actionsLeft=1; SRS.ui.refresh();}""")
        await page.wait_for_timeout(300)
        await page.click('[data-do="act:sleep"]'); await page.wait_for_timeout(2300)
        await page.screenshot(path=OUT+'58_curtain.png')
        await page.wait_for_timeout(2500); await skip(page)
        # report
        await page.evaluate("""()=>{const g=SRS.game; while(g.run.queue.length){g.events.resolve(0);g.events.dismiss();} SRS.ui.dialogOpen=false; document.querySelector('#dialog').classList.remove('on'); const r=g.run; r.day=7; r.period=2; r.actionsLeft=1; r.stats={str:200,emp:150,wit:120,aff:90}; g.actions.perform('sleep'); SRS.ui.refresh(); SRS.ui.processQueue();}""")
        await page.wait_for_timeout(1700)
        await page.screenshot(path=OUT+'59_report.png')
        await page.set_viewport_size({'width':390,'height':844}); await page.wait_for_timeout(300)
        await page.click('[data-do="reportDone"]'); await page.wait_for_timeout(400); await skip(page)
        await page.evaluate("SRS.game.sys.settings.fast=true")
        await skip(page); await page.wait_for_timeout(1500)
        await page.screenshot(path=OUT+'60_m_game.png')
        print('ERR', errs)
        await b.close()
asyncio.run(main())
