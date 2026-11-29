"""Exercise feedback through the real attack buttons and keyboard in a controlled market encounter."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--no-sandbox', '--disable-webgl'])
    for touch in (False, True):
        context = browser.new_context(viewport={'width': 844, 'height': 390}, has_touch=touch,
                                      is_mobile=touch, reduced_motion='reduce' if touch else 'no-preference')
        context.route('https://game.test/**', lambda req: req.fulfill(path=root/'play.html', content_type='text/html'))
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.goto('https://game.test')
        tap = lambda selector: page.locator(selector).tap() if touch else page.locator(selector).click()
        tap('[data-action=depart]')
        tap('#draft button:first-child')
        page.evaluate('window.requestAnimationFrame=()=>{}')
        page.wait_for_timeout(150)
        page.evaluate("""() => {
          window.prepare = (count, sequence=0, counter=false) => {
            resetCombat();shots=[];treasures=[];run.perks={};run.training={};mute=true;
            const room=district.rooms.find(r=>r.landmark),base=platforms[room.floor],x=base.x+base.w*.46;
            clearControls();Object.assign(player,{x,y:base.y,ground:true,on:room.floor,vx:0,vy:0,counter:counter?1:0});
            dir=1;chain=sequence;chainTime=1;cool=swipe=0;
            enemies=Array.from({length:count},(_,i)=>({kind:'rover',hp:12,maxHp:12,rank:1,home:room.floor,
              x:x+15+i,y:base.y-5,rest:3,aim:-1,phase:0,lane:.5,span:0,stun:0,wind:0,lunge:0}));
          };
          window.ticks = n => {for(let i=0;i<n;i++){clock+=1/120;if(hitStop>0)hitStop-=1/120;else fight(1/120)}};
        }""")
        attack = lambda: tap('#attack') if touch else page.keyboard.press('KeyJ')
        for seq, counter, kind in [(0,False,'claw'),(1,False,'rake'),(2,False,'finisher'),(0,True,'counter')]:
            page.evaluate('([seq,c])=>prepare(7,seq,c)', [seq,counter])
            attack()
            assert page.evaluate("""kind=>effects.filter(f=>f.contact===kind).length===5 &&
                enemies.every(e=>e.hp<12&&e.stun>0)&&impactTrauma===impactCues[kind].trauma""",kind)
            before=page.evaluate('enemies.map(e=>e.hp)')
            page.evaluate('meleeContact()')
            assert page.evaluate('enemies.map(e=>e.hp)')==before
        page.evaluate('prepare(1,2)')
        attack()
        assert page.evaluate('hitStop>0 && chain===3')
        attack()
        assert page.evaluate('player.attackBuffer>=cool')
        page.evaluate('ticks(52)')
        assert page.evaluate('chain===1&&player.attackBuffer===0&&hitStop<=0')
        page.evaluate('prepare(0)')
        attack()
        assert page.evaluate('swingAccent===0&&impactTrauma===0&&hitStop===0')
        page.evaluate('prepare(1)')
        tap('#roll') if touch else page.keyboard.press('Shift')
        attack()
        assert page.evaluate("rolling>0&&swingAccent===impactCues.claw.priority")
        page.evaluate('prepare(1);enemies[0].wind=.2;enemies[0].aim=1')
        attack()
        assert page.evaluate("effects.some(f=>f.contact==='weak')")
        page.evaluate("prepare(1);enemies[0].boss='loader';enemies[0].mode='sleep'")
        attack()
        assert page.evaluate("enemies[0].hp===12&&hitStop===0&&impactTrauma===0")
        for dive in (False,True):
            assert page.evaluate("""dive=>{
              prepare(1);const e=enemies[0],top=e.y-chassis[e.kind].h;
              Object.assign(player,{x:e.x,y:top+1,ground:false,vy:110,dive:Number(dive),bounced:[],counterSwing:false,fromStomp:false});
              const landed=robotLanding(player,top-2,-1),f=effects.find(f=>f.contact);
              return landed&&f.contact===(dive?'dive':'stomp')&&f.y===top&&player.vy<0;
            }""",dive)
        assert page.evaluate("""()=>{
            prepare(0);playContact('finisher');const t=performance.now();last=t;
            frame(t+30);playContact('counter');frame(t+500);
            return impactTrauma===0&&hitStop<=0;
        }""")
        tap('#pause')
        assert page.locator('#feelSettings').is_visible()
        assert page.evaluate('feedbackPrefs.softFlash')==touch
        tap('#shakeLevel');tap('#softFlash')
        saved=page.evaluate('({...feedbackPrefs})')
        page.reload()
        assert page.evaluate('({...feedbackPrefs})')==saved
        assert not errors,errors
        print(('touch' if touch else 'keyboard'), 'contact tiers, crowd cap, buffered combo, miss, rolling attack, weak spot, dormant boss and preferences passed.')
        context.close()
    browser.close()
