"""Replay the recorded keyboard route on the real 120 Hz game loop, including combat and hit-stop."""
import json
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
trace = json.loads((root/'tests/v21-inputs.json').read_text())
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--no-sandbox', '--disable-webgl'])
    page = browser.new_page()
    page.route('https://mooncat.test/**', lambda req: req.fulfill(path=root/'play.html', content_type='text/html'))
    page.goto('https://mooncat.test')
    page.evaluate('window.requestAnimationFrame=()=>{}')
    page.wait_for_timeout(150)
    page.evaluate("""() => {
      mute=true;
      const random=Math.random;
      Math.random=()=>27/4294967295;
      document.querySelector('[data-action=depart]').click();
      Math.random=random;
    }""")
    for stage, record in enumerate(trace):
        result = page.evaluate("""record => {
          document.querySelector('#draft button').click();
          run.perks={}; // Every stage must remain clearable with no mutation or module.
          clock=0;
          const codes=['clear','KeyA','KeyD','Space','KeyS','KeyJ','KeyK'];
          let next=0, at=record.events[0][0], hits=0, bossTime=0;
          for(let tick=0;tick<=record.ticks+12&&state==='play';tick++){
            while(next<record.events.length&&at===tick){
              const code=record.events[next++][1];
              if(code===0)clearControls();
              else window.dispatchEvent(new KeyboardEvent(code>0?'keydown':'keyup',{
                code:codes[Math.abs(code)],bubbles:true,cancelable:true
              }));
              if(next<record.events.length)at+=record.events[next][0];
            }
            const hp=run.hp;
            if(guardian?.hp>0&&guardian.mode!=='sleep')bossTime+=1/120;
            clock+=1/120;
            if(hitStop>0)hitStop-=1/120;
            else step(1/120);
            if(run.hp<hp)hits++;
          }
          return {state,seconds:Math.round(clock),hits,boss:Math.round(bossTime),
            kills:run.kills,fish:run.fish,tokens:run.tokens,scrap:run.scrap};
        }""", record)
        print(stage+1, result, flush=True)
        assert result['state']==('won' if stage==7 else 'draft')
        if stage in (3,7):
            low,high=(60,90) if stage==3 else (120,180)
            assert low<=result['boss']<=high
    assert page.evaluate("""profile.regionClears.length===8&&profile.firstPass[7].mode==='远征'&&
      profile.receipt.cleared&&profile.owned.includes('dawnCrown')&&profile.owned.includes('dawnEye')""")
    browser.close()
