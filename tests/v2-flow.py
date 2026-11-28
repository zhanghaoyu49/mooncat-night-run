"""Run from the game directory after packaging. Exercise account and expedition state in the browser."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--no-sandbox','--disable-webgl'])
    ctx = browser.new_context(viewport={'width':844,'height':390}, has_touch=True, is_mobile=True)
    ctx.route('https://game.test/**',lambda route: route.fulfill(path=root/'play.html',content_type='text/html'))
    page=ctx.new_page()
    page.goto('https://game.test')
    page.locator('[data-action=depart]').tap()
    page.locator('#draft button').first.tap()
    result=page.evaluate("""()=>{
      window.requestAnimationFrame=()=>{};mute=true;
      const check=(ok,message)=>{if(!ok)throw Error(message)};
      const stageTimes=[];
      function place(x,y){
        Object.assign(player,{x,y,vx:0,vy:0,ground:true,on:-1,jumps:0,skip:-1});
      }
      for(let station=0;station<8;station++){
        check(level===station,'progression');
        for(const t of treasures){place(t.x,t.y+9);fight(.001)}
        check(district.lit===district.required,'seals');
        const exit=platforms[district.exit.floor],gx=exit.x+exit.w*.67;
        place(gx,exit.y);step(.001);
        if([3,7].includes(station)){
          run.perks={}; // A base-claw timing pass independent of the draft RNG.
          check(state==='play'&&guardian.mode!=='sleep','locked exit');
          for(let i=0;i<280;i++){elapsed+=1/120;fight(1/120)}
          saveExpedition();
          const saved=[guardian.mode,guardian.timer,guardian.hp,shots.length,guardian.turn];
          run=JSON.parse(localStorage.getItem(slotPrefix+slotNumber)).expedition;
          profile.expedition=run;reset();restoreField();
          check(JSON.stringify(saved)===JSON.stringify([guardian.mode,guardian.timer,guardian.hp,shots.length,guardian.turn]),'boss resume');
          // Isolate the boss on its floor. Drive the real claw timers and hitboxes
          // from its rear during openings, away from hazards between openings.
          const start=elapsed;
          for(let i=0;guardian.hp>0&&i<120*360;i++){
            elapsed+=1/120;clock+=1/120;
            const open=guardian.mode==='open';
            dir=guardian.aim;place(open?guardian.x-dir*20:exit.x-80,open?exit.y:exit.y-85);
            if(open&&cool<=0)strike();
            fight(1/120);check(state==='play','unexpected death');
          }
          check(guardian.hp<=0&&profile.bossWins[guardian.boss],'victory');
          stageTimes.push([station+1,Math.round(elapsed-start)]);
          place(gx,exit.y);
          for(let n=0;n<450&&state==='play';n++)step(1/120);
        }
        check(state===(station===7?'won':'draft'),'gate '+station+' '+state);
        if(station<7)$('draft').firstElementChild.click();
      }
      check(profile.keepsakes.length===32&&profile.tokens>=32&&profile.firstClear,'collection or settlement');
      enterHome(false);profile.fish=200;profile.scrap=250;profile.tokens=100;profile.trainingPoints=30;
      for(let i=0;i<3;i++)homeClick({target:{closest:()=>({dataset:{action:'upgrade'}})}});
      for(const t of trainingTracks)for(let i=0;i<4;i++)learnTraining(t.key);
      for(const m of modules)moduleAction(m.id,true);
      equipGood('bellCollar');equipGood('nightPin');equipGood('fieldPack');equipGood('dockDisplay');
      homeClick({target:{closest:()=>({dataset:{exhibit:'31'}})}});
      const a=loadSlot(slotNumber);
      check(a.nest===3&&a.exhibit===31&&a.display==='dockDisplay'&&a.collar==='bellCollar','home persistence');
      check(trainingTracks.every(t=>a.training[t.key]===3)&&Object.keys(a.workshop).length===8,'growth');
      check(a.trainingPoints===12&&loadSlot(2).nest===0,'caps and independent slots');
      return stageTimes;
    }""")
    print('Eight-stage gate sequence, saved bosses, 32 exhibits, home upgrades, training caps, eight modules and slots passed.',result)
    browser.close()
