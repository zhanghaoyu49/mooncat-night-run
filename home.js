let homeTab='room', lastSaveAt=0;
const homeCategories={room:'阁楼',training:'训练',workshop:'工坊',buff:'增益',skin:'装扮',bed:'猫窝',display:'摆件',album:'图鉴'};
function homeMessage(message){$('homeStatus').textContent=storageWarning||message||''}
function encodeObjects(objects){
  return objects.map(o=>({...o,hits:o.hits?Array.from(o.hits,e=>enemies.indexOf(e)):undefined}));
}
function decodeObjects(objects){
  return objects.map(o=>({...o,hits:o.hits?new Set(o.hits.map(i=>enemies[i]).filter(Boolean)):undefined}));
}
function saveExpedition(){
  if(!rogue||!['play','paused','draft','attune','intro'].includes(state)||!player)return true;
  run.snapshot={layout:run.regionVersion===2?4:3,market:market?{sign:{...market.sign,hits:[...(market.sign.hits||[])]},fuseBroken:market.fuse.broken}:null,stage:level,phase:state==='draft'?'draft':'field',player:{...player,bounced:[...(player.bounced||[])],noticeTime:0,jumpBuffer:0,attackBuffer:0},
    checkpoint,elapsed,dir,cam,camY,invul,lit:district.lit,
    items:items.map(i=>i.taken),loot:treasures.map(i=>i.taken),
    combat:{shots:encodeObjects(shots),effects:encodeObjects(effects),swingAccent,swung:Array.from(swingHits,e=>enemies.indexOf(e)),rolling,rollDir,rollWait,swipe,chain,chainTime,cool,bladeCool,swingDir,lastClawX,lastClawY},
    floors:platforms.map(r=>[r.x,r.crack]),foes:enemies.map(e=>({...e}))};
  profile.expedition=run;lastSaveAt=performance.now();return writeSlot();
}
function restoreField(){
  const s=run.snapshot;
  const legacy=s&&s.layout===undefined;
  const expectedFloors=legacy?streetRoute.original:(s?.layout===2&&market?market.walls[0]:platforms.length);
  if(!s||s.stage!==level||!s.player||!Number.isFinite(s.player.x)||!Number.isFinite(s.player.y)||
    s.foes?.length!==(legacy?legacyFoes:enemies.length)||s.floors?.length!==expectedFloors||
    s.items?.length!==items.length||s.loot?.length!==treasures.length)return;
  Object.assign(player,s.player);checkpoint=s.checkpoint;elapsed=s.elapsed;dir=s.dir;
  cam=s.cam;camY=s.camY;invul=s.invul;district.lit=s.lit;
  s.floors.forEach(([x,crack],i)=>{platforms[i].x=x;platforms[i].crack=crack});
  if(legacy&&player.ground&&platforms[player.on])player.y=platforms[player.on].y;
  if(market&&s.market){
    const sign=s.market.sign;
    if(sign&&['hung','fall','down'].includes(sign.state))Object.assign(market.sign,{state:sign.state,vy:sign.vy,y:sign.y,hits:sign.hits||[]});
    market.fuse.broken=!!s.market.fuseBroken;
  }
  if(player.hiddenBox&&(!market||Math.abs(player.x-market.box.x)>11||Math.abs(player.y-market.box.ground)>2))player.hiddenBox=false;
  recoverStreetPosition(player,true);
  items.forEach((item,i)=>item.taken=s.items[i]);
  treasures.forEach((t,i)=>{t.taken=s.loot[i];if(t.type==='seal')t.room.collected=t.taken});
  s.foes.forEach((saved,i)=>restoreRobot(enemies[i],saved));
  if(s.combat){
    ({rolling,rollDir,rollWait,swipe,chain,chainTime,cool,bladeCool}=s.combat);
    $('roll').setAttribute('aria-disabled',String(rollWait>0));
    swingDir=s.combat.swingDir??dir;lastClawX=s.combat.lastClawX??player.x;lastClawY=s.combat.lastClawY??player.y;
    if(legacy){swipe=0;cool=0}
    shots=decodeObjects(s.combat.shots);effects=decodeObjects(s.combat.effects);
    for(const i of s.combat.swung)if(enemies[i])swingHits.add(enemies[i]);
    swingAccent=swipe>0?(s.combat.swingAccent??Number(swingHits.size>0)):0;
  }
  hud();
}
function settleRun(cleared=false){
  const trip=profile.expedition;
  if(!trip)return null;
  const result={cleared,fish:trip.fish,tokens:trip.tokens||0,stage:trip.stage+1,kills:trip.kills,scrap:trip.scrap||0};
  profile.scrap+=result.scrap;
  for(const [id,n] of Object.entries(trip.log||{}))profile.machineLog[id]=(profile.machineLog[id]||0)+n;
  profile.fish+=result.fish;profile.tokens+=result.tokens;profile.trips++;
  result.xp=result.kills+2*(trip.stage+Number(cleared||trip.snapshot?.phase==='draft'))+2*result.tokens;
  const previousTier=Math.floor(profile.trainingXP/8);
  profile.trainingXP+=result.xp;
  result.points=Math.floor(profile.trainingXP/8)-previousTier;
  profile.trainingPoints+=result.points;
  if(cleared)profile.firstClear=true;
  profile.expedition=null;profile.receipt=result;
  return writeSlot()?result:null;
}
function enterHome(save=true){
  if(save&&!saveExpedition())return;
  clearControls();if($('map').open)$('map').close();
  state='home';previewGood=null;$('overlay').hidden=true;$('home').hidden=false;
  arena.dataset.home='true';homeTab='room';rogue=true;
  album=profile.album;records=profile.records;renderHome();
}
function depart(){
  previewGood=null;rogue=true;run=profile.expedition||freshRun();profile.expedition=run;
  if(!writeSlot())return;
  level=run.stage;arena.dataset.home='false';$('home').hidden=true;
  reset();restoreField();
  if(run.snapshot?.phase==='draft')offerPerks();
  else if(!run.attuned)setRogueIntro();
  else{state='intro';play()}
}
function switchSlot(number){
  if(number===slotNumber)return;
  previewGood=null;slotNumber=number;profile=loadSlot(number);album=profile.album;records=profile.records;
  try{localStorage.setItem('mooncat-active-home',JSON.stringify(number))}catch{}
  homeTab='room';renderHome();
}
function equipGood(id){
  const item=goods.find(g=>g.id===id);
  if(!item)return;
  const owned=profile.owned.includes(id);
  if(!owned){
    if(cannotAfford(item))return;
    profile.scrap-=item.scrap||0;profile.fish-=item.fish||0;profile.tokens-=item.tokens||0;profile.owned.push(id);
  }
  previewGood=null;if(item.type!=='buff')profile[item.type]=id;
  if(!writeSlot())return;
  renderHome();homeMessage(item.type==='buff'?'已兑换，下次新远征生效。':'已换上「'+item.name+'」。');
}
function cannotAfford(item){
  return (item.gate&&!profile.bossWins[item.gate])||profile.fish<(item.fish||0)||profile.tokens<(item.tokens||0)||profile.scrap<(item.scrap||0);
}
const modules=[
  {id:'gravity',gate:'loader',name:'重力爪套',effect:r=>'高空扑击伤害 +'+r},
  {id:'capacitor',name:'蓄能爪簧',effect:r=>'爪击冷却缩短 '+(3*r)+'%'},
  {id:'lining',name:'缓冲衬片',effect:r=>'受伤保护延长 '+(r*.12).toFixed(2)+' 秒'},
  {id:'antenna',name:'探物天线',effect:r=>'拾取距离 +'+(3*r)},
  {id:'canteen',name:'补给夹袋',effect:r=>'出发时增加 '+(r*3)+' 份口粮'},
  {id:'breaker',name:'断路爪套',color:'#e8ae84',effect:r=>'受击硬直延长 '+(18*r)+'%'},
  {id:'medic',name:'应急修复泵',color:'#a2d8b3',effect:r=>'每击毁 '+(10-2*r)+' 台机器回复 1 颗心'},
  {id:'salvage',name:'磁吸拾件器',color:'#9fc9de',effect:r=>'每击毁 3 台额外回收 '+r+' 个零件'}
];
function moduleAction(id,build){
  const m=modules.find(m=>m.id===id);if(!m||(m.gate&&!profile.bossWins[m.gate]))return;
  const rank=profile.workshop[id]||0;
  if(build){
    const cost=4+rank*4;if(rank>=3||profile.scrap<cost)return;
    profile.scrap-=cost;profile.workshop[id]=rank+1;
  }else if(!rank)return;
  profile.module=id;
  if(writeSlot()){renderHome();homeMessage('已装配「'+m.name+'」，下一轮新远征生效。')}
}
function workshopPanel(){
  return '<h2>零件工坊</h2><button data-action="moduleStyle" aria-pressed="'+profile.showModule+'">模组外观 · '+(profile.showModule?'显示':'隐藏')+'</button><p>击毁机器可回收 1 至 3 个零件，结算后带回。每次远征可带一件模组。</p>'+
    modules.map(m=>{
      const rank=profile.workshop[m.id]||0,cost=(rank+1)*4,active=profile.module===m.id;
      return '<article class="moduleRow"><strong>'+m.name+'　'+rank+'/3</strong><small>'+
        (m.gate&&!profile.bossWins[m.gate]?'击败港湾搬运者解锁。　':'')+(rank?'当前 · '+m.effect(rank)+'　':'')+(rank<3?'下一级 · '+m.effect(rank+1):'')+'</small><div>'+
        (rank<3?'<button data-craft="'+m.id+'" '+((profile.scrap<cost||(m.gate&&!profile.bossWins[m.gate]))?'disabled':'')+'>'+(rank?'改造':'制作')+' · '+cost+' 零件</button>':'')+
        (rank?'<button data-equip="'+m.id+'" '+(active?'disabled':'')+'>'+(active?'已装配':'装配')+'</button>':'')+'</div></article>';
    }).join('');
}
const trainingTracks=[
  {key:'balance',label:'窄沿平衡',desc:'每级增加 0.012 秒离沿补跳宽限。',color:'#b2c0a8'},
  {key:'nose',label:'气味追踪',desc:'每级增加 2 单位拾取距离。',color:'#d8b67e'},
  {key:'rhythm',label:'节拍练习',desc:'每级缩短 2% 爪击冷却。',color:'#b8a6ce'},
  {key:'reach',label:'磨爪练习',desc:'每级增加 5% 爪击距离，三段连击都生效。',color:'#eab584'},
  {key:'roll',label:'绕桩折返',desc:'每级缩短翻滚冷却 0.06 秒。',color:'#93cfc0'},
  {key:'supply',label:'巷口觅食',desc:'每级多带 2 份口粮。检查点回血优先消耗口粮。',color:'#b8c98b'}
];
function learnTraining(key){
  if(!trainingTracks.some(track=>track.key===key))return;
  const rank=profile.training[key]||0;
  if(rank>=3||profile.trainingPoints<1)return;
  profile.training[key]=rank+1;profile.trainingPoints--;
  if(writeSlot()){renderHome();homeMessage('训练完成。下一轮新远征生效。')}
}
function renderHome(){
  const trip=profile.expedition,receipt=profile.receipt;
  $('homeBalance').textContent='鱼干 '+profile.fish+'　/　徽片 '+profile.tokens+'　/　零件 '+profile.scrap;
  $('slots').innerHTML=[1,2,3].map(n=>'<button data-slot="'+n+'" aria-pressed="'+(n===slotNumber)+'">存档 0'+n+'</button>').join('');
  $('homeTabs').innerHTML=Object.entries(homeCategories).map(([id,label])=>'<button data-page="'+id+'" aria-pressed="'+(id===homeTab)+'">'+label+'</button>').join('');
  const content=$('homePanel');
  if(homeTab==='room'){
    content.innerHTML='<h1>'+nestNames[profile.nest]+'</h1><p class="homeLead" id="homeObservation">'+(trip?'第 '+(trip.stage+1)+' 站 · '+stages[trip.stage].name+'，远征已暂存。':'窗外是夜市。窗内，有一盏为你留的灯。')+'</p>'+
      (receipt?'<p class="receipt">上次带回　'+receipt.fish+' 鱼干 · '+receipt.tokens+' 徽片 · '+(receipt.scrap||0)+' 零件'+(receipt.xp?' · '+receipt.xp+' 训练经验':'')+(receipt.points?' · +'+receipt.points+' 训练点':'')+'</p>':'')+
      '<div class="homeActions"><button class="depart" data-action="depart">'+(trip?'继续远征':'出发远征')+'　→</button>'+
      '<button data-page="nest">装修与扩建</button>'+
      (trip&&trip.edition!==21?'<small>旧远征沿用原路线。新开远征可体验全部新版街区。</small>':'')+
      (trip?'<button data-action="retreat">结算本轮</button>':'')+'</div>';
  }else if(homeTab==='nest'){
    const cost=nestCosts[profile.nest];
    content.innerHTML='<h2>'+nestNames[profile.nest]+'</h2><p>'+nestNames.join(' → ')+'</p>'+
      (cost?'<button data-action="upgrade" '+(cannotAfford(cost)?'disabled':'')+'>扩建为'+nestNames[profile.nest+1]+' · '+cost.fish+' 鱼干 / '+cost.scrap+' 零件 / '+(cost.tokens||0)+' 徽片</button>':'已完成全部扩建')+'<h2>室内风格</h2><div class="homeActions">'+Object.entries(interiors).map(([id,preset])=>'<button data-interior="'+id+'" aria-pressed="'+(profile.interior===id)+'">'+preset.name+'</button>').join('')+'</div>';
  }else if(homeTab==='share'){
    content.replaceChildren($('wechatPanel').content.cloneNode(true));
    const wechat=/MicroMessenger/i.test(navigator.userAgent);
    $('wechatTip').textContent=wechat&&isWeChatEntry()?'点微信右上角「…」，选择「发送给朋友」。':isDesktop()?'用微信扫一扫，或复制链接发给好友。':'复制试玩链接，粘贴到微信聊天。好友点开即可选招式或继续远征。';
    content.querySelector('[data-share=system]').hidden=wechat||typeof navigator.share!=='function';
  }else if(homeTab==='workshop'){
    content.innerHTML=workshopPanel();
  }else if(homeTab==='training'){
    const xp=profile.trainingXP%8;
    content.innerHTML='<h2>阁楼训练 <small>'+profile.trainingPoints+' 训练点</small></h2>'+
      '<p>结算时，每击退一敌得 1 经验，每通过一站或带回一枚徽片得 2 经验。每 8 经验获得 1 训练点。</p>'+
      '<div class="trainMeter"><progress max="8" value="'+xp+'"></progress><small>'+xp+' / 8</small></div>'+
      '<div class="wares">'+trainingTracks.map(t=>{
        const rank=profile.training[t.key]||0;
        return '<button class="ware" data-train="'+t.key+'" '+(rank>=3||profile.trainingPoints<1?'disabled':'')+'><i style="--chip:'+t.color+'"></i><span><b>'+t.label+'　'+rank+' / 3</b><small>'+t.desc+'</small></span><em>'+(rank>=3?'已精通':'1 训练点')+'</em></button>'
      }).join('')+'</div>';
  }else if(homeTab==='album'){
    content.innerHTML='<h2>街区珍藏 <small>'+profile.keepsakes.length+' / 32</small></h2>'+
      keepsakes.map((set,i)=>'<article class="moduleRow"><strong>'+stages[i].name+'　'+set.filter((_,j)=>profile.keepsakes.includes(i*4+j)).length+'/4　'+(profile.firstPass[i]?'首通 · '+profile.firstPass[i].mode+' '+profile.firstPass[i].seconds+' 秒':profile.regionClears.includes(i)?'已通关':'待通关')+'</strong><div>'+set.map((name,j)=>{
        const id=i*4+j,found=profile.keepsakes.includes(id);
        return '<button data-exhibit="'+id+'" '+(!found?'disabled':'')+'>'+name+(profile.exhibits[i]===id?' · 展出':found?' · 陈列':' · 未发现')+'</button>'
      }).join('')+'</div></article>').join('')+'<h2>街区勋章</h2>'+medals().map(([name,earned])=>'<p>'+(earned?'◆ ':'◇ ')+name+'</p>').join('');
    content.insertAdjacentHTML('beforeend','<h2>机器回收记录</h2>'+Object.entries(chassis).map(([id,m])=>
      '<article class="moduleRow"><strong>'+m.name+' · 已拆解 '+(profile.machineLog[id]||0)+' 台</strong><small>'+m.detail+
      '　Ⅰ / Ⅱ / Ⅲ 级耐久 '+[1,2,3].map(rank=>robotHull(id,rank)).join(' / ')+'</small></article>').join(''));
  }else{
    const titles={buff:'远征增益',skin:'远征装扮',bed:'布置猫窝',display:'窝边陈列'};
    content.innerHTML='<h2>'+titles[homeTab]+'</h2><div class="wares">'+goods.filter(g=>g.type===homeTab||(homeTab==='skin'&&['head','collar','pack'].includes(g.type))).map(item=>{
      const owned=profile.owned.includes(item.id),active=owned&&(item.type==='buff'||profile[item.type]===item.id);
      const price=[item.fish&&item.fish+' 鱼干',item.tokens&&item.tokens+' 徽片',item.scrap&&item.scrap+' 零件'].filter(Boolean).join(' + ');
      const poor=cannotAfford(item);
      const preview=item.type!=='buff'&&!active;
      return '<div class="goodsRow"><button class="ware" data-item="'+item.id+'" '+(active||(!owned&&poor)?'disabled':'')+'><i style="--chip:'+(item.color||'#eeb679')+'"></i><span><b>'+item.name+'</b><small>'+(item.desc||'固定外观插槽。')+'</small></span><em>'+(active?(item.type==='buff'?'已解锁':'使用中'):owned?'换上':item.gate&&!profile.bossWins[item.gate]?(item.gate==='eye'?'广播站首胜':'码头首胜'):price||'领取')+'</em></button>'+(preview?'<button class="preview" data-preview="'+item.id+'" aria-label="预览'+item.name+'" aria-pressed="'+(previewGood?.id===item.id)+'">'+(previewGood?.id===item.id?'还原':homeTab==='skin'?'试穿':'试摆')+'</button>':'')+'</div>'
    }).join('')+'</div>';
  }
  homeMessage(homeTab==='training'?'各存档独立训练，升级在下一轮新远征生效。':homeTab==='buff'?'增益在下一次新远征开始时生效。':'');
}
function isWeChatEntry(){
  // A preview URL wraps the game URL in its query. WeChat may append tracking parameters.
  return /[?&]wechat=1(?:&|$)/.test(location.search);
}
async function shareGame(action){
  const field=$('wechatUrl'),url=field.value;
  if(action==='system'){
    try{await navigator.share({title:'月下猫行 · 横屏远征',url});return}
    catch(error){if(error.name==='AbortError')return}
  }
  try{
    await navigator.clipboard.writeText(url);
  }catch{
    field.focus();field.select();field.setSelectionRange(0,url.length);
    try{if(document.execCommand('copy')){homeMessage('已复制，打开微信聊天粘贴即可。');return}}catch{}
    homeMessage('已选中链接，长按选择「复制」后发到微信。');return;
  }
  homeMessage('已复制，打开微信聊天粘贴即可。');
}
function homeClick(event){
  const button=event.target.closest('button');if(!button)return;
  if(button.dataset.exhibit!==undefined){
    const id=Number(button.dataset.exhibit);if(!profile.keepsakes.includes(id))return;
    const region=Math.floor(id/4);profile.exhibits[region]=profile.exhibits[region]===id?null:id;profile.exhibit=profile.exhibits[region];if(writeSlot())renderHome();return;
  }
  if(button.dataset.interior&&Object.hasOwn(interiors,button.dataset.interior)){profile.interior=button.dataset.interior;if(writeSlot())renderHome();return}
  if(button.dataset.action==='moduleStyle'){profile.showModule=!profile.showModule;if(writeSlot())renderHome();return}
  if(button.dataset.action==='upgrade'){
    const cost=nestCosts[profile.nest];if(!cost||cannotAfford(cost))return;
    profile.fish-=cost.fish;profile.scrap-=cost.scrap;profile.tokens-=cost.tokens||0;profile.nest++;
    if(writeSlot()){homeTab='room';renderHome()}return;
  }
  if(button.dataset.share){shareGame(button.dataset.share);return}
  if(button.dataset.slot)switchSlot(+button.dataset.slot);
  if(button.dataset.preview){const item=goods.find(g=>g.id===button.dataset.preview&&(g.type===homeTab||homeTab==='skin'&&['head','collar','pack'].includes(g.type)));if(item){previewGood=previewGood?.id===item.id?null:item;renderHome();if(previewGood)homeMessage('正在预览「'+item.name+'」。')}}
  if(button.dataset.page){previewGood=null;homeTab=button.dataset.page;renderHome()}
  if(button.dataset.craft)moduleAction(button.dataset.craft,true);
  if(button.dataset.equip)moduleAction(button.dataset.equip,false);
  if(button.dataset.train)learnTraining(button.dataset.train);
  if(button.dataset.item)equipGood(button.dataset.item);
  if(button.dataset.action==='depart')depart();
  if(button.dataset.action==='retreat'){
    $('homePanel').innerHTML='<h2>现在结束这轮远征？</h2><p>带回 '+profile.expedition.fish+' 条鱼干和 '+(profile.expedition.tokens||0)+' 枚徽片和 '+(profile.expedition.scrap||0)+' 个零件。本轮路线与招式随结算结束。</p><div class="homeActions"><button class="depart" data-action="settle">带回战利品</button><button data-page="room">继续保留</button></div>';
  }
  if(button.dataset.action==='settle'){settleRun();renderHome()}
}

const catHabits={watch:'小猫竖起耳朵，望向窗外。',walk:'小猫离开原地，在阁楼里踱步。',sniff:'小猫低下头，沿着地板嗅闻。',scratch:'小猫把前爪搭上抓柱，交替磨爪。',stretch:'小猫伸出前爪，舒展背脊。',drink:'小猫正在碗边舔水。',groom:'小猫舔着前爪，慢慢梳洗。',hunt:'小猫压低身子，盯住了玩具球。',pounce:'小猫纵身扑向玩具球。',knead:'小猫在窝里交替踩着软垫。',sleep:'小猫收起尾巴，在窝里打盹。',eat:'小猫正在吃碗里的食物。',zoom:'小猫刚刚跑过阁楼，停下来张望。',sit:'小猫坐下来，安静地看了一会儿。',dig:'小猫在砂盆里刨了个小坑。',bury:'小猫用前爪把砂拨了回去。',perch:'小猫跳上矮凳，朝窗外张望。',rub:'小猫侧过头，蹭了蹭抓柱。'};
function observeResident(p){
  if(profile.expedition||homeTab!=='room')return;
  const label=$('homeObservation');
  if(label&&label.dataset.habit!==p.habit){label.dataset.habit=p.habit;label.textContent=catHabits[p.habit]}
}
