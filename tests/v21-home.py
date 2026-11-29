"""Run on the packaged build. Test preview cancellation, cabinet persistence and V2 migration."""
import subprocess
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
previous = subprocess.check_output(['git', 'show', '967e161:play.html'], cwd=root)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--no-sandbox', '--disable-webgl'])
    context = browser.new_context(viewport={'width':844, 'height':390}, has_touch=True, is_mobile=True)
    source = previous
    context.route('https://mooncat.test/**', lambda req: req.fulfill(body=source, content_type='text/html'))
    page = context.new_page()
    page.goto('https://mooncat.test')
    page.locator('[data-action=depart]').tap()
    page.locator('#draft button').first.tap()
    page.evaluate("""() => {
      mute=true;run.stage=level=7;reset();guardian.mode='open';guardian.timer=1.75;guardian.hp=185;
      run.fish=17;profile.exhibit=8;profile.keepsakes=[8,16];profile.bossWins.eye=true;
      profile.module='lining';profile.workshop.lining=1;saveExpedition();
    }""")
    source = (root/'play.html').read_bytes()
    page.reload()
    assert '旧远征' in page.locator('#homePanel').inner_text()
    page.locator('[data-action=depart]').tap()
    assert page.evaluate("!district.quality&&guardian.maxHp===370&&guardian.hp===185&&run.fish===17")
    page.locator('#toHome').tap()
    for item,slot in [('nightPin','head'),('bellCollar','collar'),('fieldPack','pack')]:
        page.locator('[data-page=skin]').first.tap()
        page.locator('[data-preview='+item+']').tap()
        assert page.evaluate("([type,id])=>appearance(type)===id&&profile[type]!==id", [slot,item])
        page.locator('[data-preview='+item+']').tap()
        assert page.evaluate("!previewGood")
    page.locator('[data-page=album]').tap()
    page.locator('[data-exhibit="16"]').tap()
    assert page.evaluate("profile.exhibits[2]===8&&profile.exhibits[4]===16")
    page.locator('[data-page=workshop]').tap()
    page.locator('[data-action=moduleStyle]').tap()
    page.locator('[data-page=room]').tap()
    page.locator('[data-page=nest]').tap()
    for preset in ('cinema','garden','wood','neon'):
        page.locator('[data-interior='+preset+']').tap()
        assert page.evaluate('p=>profile.interior===p',preset)
    page.reload()
    assert page.evaluate("""profile.exhibits[2]===8&&profile.exhibits[4]===16&&!profile.showModule&&
      profile.interior==='neon'&&profile.owned.includes('dawnEye')&&profile.owned.includes('dawnCrown')""")
    page.locator('[data-slot="2"]').tap()
    assert page.evaluate("profile.interior==='wood'&&profile.showModule&&profile.exhibits.every(id=>id===null)")
    print('V2 in-progress boss, old single exhibit, three preview slots, simultaneous exhibits, four presets, module visibility and slot isolation passed.')
    browser.close()
