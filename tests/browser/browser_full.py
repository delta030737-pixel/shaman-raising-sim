import asyncio, json
from playwright.async_api import async_playwright
import os
URL = os.environ.get('GAME_URL', 'http://localhost:8000/')
OUT = os.environ.get('SHOTS', 'tests/shots/')
DRIVE = """
async (limit) => {
  const ui = SRS.ui, g = SRS.game; const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const acts = ['exercise','read','help','town']; let i = 0, steps = 0, shots = {};
  while (!document.querySelector('.s-ending') && steps < limit) {
    steps++;
    const q = (s) => document.querySelector(s);
    if (q('#dialog.on')) {
      const ch = q('#dialog [data-do^="choice"]'); if (ch) { ch.click(); await sleep(5); }
      const nx = q('#dialog [data-do="next"]'); if (nx) nx.click(); await sleep(5); continue;
    }
    if (q('.s-report')) { if (!window._rs) { window._rs = 1; return {pause:'report', day:g.run.day}; } q('[data-do="reportDone"]').click(); await sleep(5); continue; }
    if (q('.s-help')) { q('.help-pick').click(); await sleep(5); continue; }
    if (q('.s-ending')) break;
    if (g.run.queue.length || g.run.ended) { ui.processQueue(); await sleep(60); continue; }
    // accept/turn in quests via engine, buy deliveries
    g.quests.available().forEach(id => g.quests.accept(id));
    g.quests.active().forEach(id => { if (g.quests.ready(id)) g.quests.turnIn(id); SRS.QUESTS[id].steps.forEach(s => { if (s.type==='deliver' && !g.run.inv[s.item]) g.shop.buy(s.item); }); });
    let a = acts[i % 4]; const pv = g.actions.preview(a);
    if (!pv.can || g.run.energy < pv.cost + 4) a = 'sleep'; else i++;
    ui.doAction(a); await sleep(15);
    if (document.querySelector('.s-help')) { document.querySelector('.help-pick').click(); await sleep(10); }
  }
  return { ended: g.run.ended, day: g.run.day, ending: g.run.endingId, steps, sys: Object.keys(g.sys.endings), endingSheet: !!document.querySelector('.s-ending') };
}
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 1280, 'height': 800})
        page = await ctx.new_page()
        errs = []
        page.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        page.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
        await page.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await page.goto(URL); await page.wait_for_timeout(300)
        await page.click('text=New journey'); await page.click('text=Begin day 1'); await page.wait_for_timeout(300)
        await page.evaluate("SRS.game.sys.settings.fast = true")
        r = await page.evaluate(DRIVE, 4000)
        print('PAUSE', r)
        await page.wait_for_timeout(400)
        await page.screenshot(path=OUT + '30_report.png')
        r = await page.evaluate(DRIVE, 40000)
        print('RUN', r)
        await page.wait_for_timeout(1500)
        print('DBG', await page.evaluate("JSON.stringify({q:SRS.game.run.queue.map(x=>x.type+(x.id||'')), dlg:SRS.ui.dialogOpen, sheet:document.querySelector('#sheet').className, running:SRS.ui._running, busy:SRS.ui.scene.busy})"))
        # capture an event dialog with choices: force one
        await page.wait_for_timeout(500)
        await page.screenshot(path=OUT + '31_ending.png')
        # new game keeps collection
        await page.click('[data-do="endingNew"]'); await page.wait_for_timeout(200)
        await page.screenshot(path=OUT + '32_newgame_keepsake.png')
        await page.click('.ks:nth-child(2)'); await page.click('text=Begin day 1'); await page.wait_for_timeout(200)
        await page.click('[data-do="confirmYes"]') if await page.locator('#confirm.on').count() else None
        await page.wait_for_timeout(300)
        info = await page.evaluate("JSON.stringify({day:SRS.game.run.day, ks:SRS.game.run.keepsake, endings:Object.keys(SRS.game.sys.endings), coins:SRS.game.run.coins})")
        print('NEWRUN', info)
        # force an event with choices
        await page.evaluate("""() => { const g=SRS.game; while(g.run.queue.length){g.events.resolve(0);g.events.dismiss();} document.querySelector('#dialog').classList.remove('on'); SRS.ui.dialogOpen=false; g.run.day=30; g.events.enqueue({type:'event',id:'fest_fair'}); SRS.ui.processQueue(); }""")
        await page.wait_for_timeout(800)
        await page.screenshot(path=OUT + '33_event_choices.png')
        await page.click('#dialog [data-choice="2"]'); await page.wait_for_timeout(600)
        await page.screenshot(path=OUT + '34_event_result.png')
        await page.click('#dialog [data-do="next"]'); await page.wait_for_timeout(300)
        # save/export/import via UI
        await page.click('.nav [data-do="open:save"]'); await page.wait_for_timeout(200)
        await page.click('[data-do="saveSlot:1"]'); await page.wait_for_timeout(200)
        code = await page.evaluate("SRS.game.saves.exportCode(SRS.game.run, SRS.game.sys)")
        await page.fill('#importBox', code); await page.click('[data-do="importCode"]'); await page.wait_for_timeout(300)
        print('IMPORT_OK', await page.evaluate("SRS.game.run.day"))
        await page.click('.nav [data-do="open:save"]'); await page.wait_for_timeout(200)
        await page.screenshot(path=OUT + '35_save.png')
        await page.keyboard.press('Escape')
        # reload page -> continue
        await page.reload(); await page.wait_for_timeout(400)
        await page.screenshot(path=OUT + '36_title_continue.png')
        await page.click('[data-do="continueGame"]'); await page.wait_for_timeout(500)
        print('CONTINUE', await page.evaluate("SRS.game.run.day + ':' + SRS.game.run.keepsake"))
        # decorate some + shop items for screenshot
        await page.evaluate("""() => { const g=SRS.game; ['fx_candles','fx_ghosts','scroll_art','potted_plant','wind_chime','tea_set','fx_circle','mirror'].forEach(id=>g.decor.acquire(id,'test')); g.run.coins=999; g.shop.buy('khanom'); g.shop.buy('ghost_plush'); g.run.period=2; SRS.ui.scene.draw(); SRS.ui.refresh(); }""")
        await page.wait_for_timeout(400)
        await page.screenshot(path=OUT + '37_decorated_evening.png')
        await page.click('.nav [data-do="open:home"]'); await page.click('.slot >> nth=1'); await page.wait_for_timeout(200)
        await page.screenshot(path=OUT + '38_home.png'); await page.keyboard.press('Escape')
        await page.click('.nav [data-do="open:collection"]'); await page.wait_for_timeout(200)
        await page.screenshot(path=OUT + '39_collection.png'); await page.keyboard.press('Escape')
        await page.click('.nav [data-do="open:villagers"]'); await page.wait_for_timeout(200)
        await page.screenshot(path=OUT + '40_villagers.png'); await page.keyboard.press('Escape')
        # tablet / ipad sizes
        for (w,h,n) in [(768,1024,"41_ipad_portrait"),(1024,768,'42_tablet_land'),(1366,1024,'43_ipadpro')]:
            await page.set_viewport_size({'width':w,'height':h}); await page.wait_for_timeout(300)
            await page.screenshot(path=OUT + n + '.png')
        await page.set_viewport_size({'width':390,'height':844}); await page.wait_for_timeout(300)
        await page.click('.nav [data-do="open:character"]'); await page.wait_for_timeout(300)
        await page.screenshot(path=OUT + '44_m_character.png'); await page.keyboard.press('Escape')
        await page.click('.nav [data-do="open:shop"]'); await page.wait_for_timeout(300)
        await page.screenshot(path=OUT + '45_m_shop.png'); await page.keyboard.press('Escape')
        sw = await page.evaluate("document.documentElement.scrollWidth")
        print('MOBILE_SCROLLWIDTH', sw)
        await page.set_viewport_size({'width':360,'height':740}); await page.wait_for_timeout(300)
        print('360_SCROLLWIDTH', await page.evaluate("document.documentElement.scrollWidth"))
        await page.screenshot(path=OUT + '46_m360.png')
        print('ERRORS', json.dumps(errs))
        await b.close()
asyncio.run(main())
