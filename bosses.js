// Boss timers, positions and reserved interceptors are part of the normal enemy snapshot.
const bossNames={loader:'港湾搬运者',eye:'守城中枢·天穹之眼'};
let guardian=null;
function installGuardian(){
 guardian=null;
 if(![3,7].includes(level)||(rogue&&!district.modern))return;
 const home=rogue?district.exit.floor:streetRoute.original-1,r=platforms[home];
 const eye=level===7;
 const cx=r.x+r.w*.5, floor=r.y;
 for(const side of [-1,1]){
   const width=Math.min(40,r.w*.22),x=cx+side*r.w*.33-width/2;
   platforms.push({x,base:x,w:width,y:floor-(eye?(side<0?24:43):20),type:'U',site:eye?'gantry':'container',crack:-1});
 }
 const hp=eye?280:190;
 guardian={boss:eye?'eye':'loader',kind:eye?'rotor':'press',home,x:cx,y:floor-(eye?48:14),
   hp,maxHp:hp,rank:3,mode:'sleep',timer:0,turn:0,aim:1,flash:0,phase:0,stun:0};
 enemies.push(guardian);
 if(eye)for(const lane of [.22,.78])enemies.push({escort:true,kind:'rotor',home,x:cx,y:floor-26,rank:1,maxHp:2,hp:0,lane,span:.16,phase:lane*3,rest:1,wind:0,lunge:0,aim:1,flash:0,stun:0});
}
function guardianPhase(e){
 const ratio=e.hp/e.maxHp;
 return e.boss==='eye'?(ratio<=.33?3:ratio<=.66?2:1):ratio<=.5?2:1;
}
function beamEnd(e){
 const angle=Math.PI*(.88-.76*e.sweep);
 const reach=Math.min(98,platforms[e.home].w*.40);
 return [e.x+Math.cos(angle)*reach,e.y+Math.sin(angle)*reach];
}
function beginPattern(e){
 const phase=guardianPhase(e);
 const moves=e.boss==='loader'?['slam','charge']:phase===1?['scan','rain','call']:phase===2?['rain','scan','call','scan']:['scan','rain','call','rain','scan'];
 e.sinceVent=(e.sinceVent??0)+1;
 e.move=moves[e.turn%moves.length];e.turn++;e.mode='warn';e.timer=e.boss==='eye'?1.48-.11*phase:1.28-.12*phase;
 e.aim=Math.sign(player.x-e.x)||1;e.sweep=0;e.gap=e.turn%5;
 tone(e.boss==='eye'?650:140,.16);
}
function firePattern(e,r){
 const phase=guardianPhase(e);
 e.mode='attack';e.duration=e.move==='scan'?1.85:e.move==='charge'?.92:.72;e.timer=e.duration;
 if(e.move==='slam'){
   for(const d of [-1,1])shots.push({kind:'wave',enemy:true,x:e.x,y:r.y-4,v:d*94,life:2});
   burst(e.x,r.y-2,'#ffc465');tone(72,.22);
 }else if(e.move==='rain'){
   for(let i=0;i<5;i++)if(i!==e.gap)shots.push({kind:'ion',enemy:true,x:r.x+r.w*(i+.5)/5,y:r.y-81,v:0,vy:58+phase*8,life:1.7});
   tone(450,.10);
 }else if(e.move==='call'){
   for(const drone of enemies.filter(d=>d.escort&&d.hp<=0).slice(0,phase===1?1:2))
     Object.assign(drone,{hp:2,stun:0,frozen:0,wind:0,lunge:0,rest:1,offset:0});
   tone(880,.13);
 }
}
function updateGuardian(e,dt){
 const r=platforms[e.home],cx=r.x+r.w*.5,eye=e.boss==='eye',phase=guardianPhase(e);
 e.flash=Math.max(0,e.flash-dt);
 if(e.mode==='sleep'){
   if((!rogue||district.lit===district.required)&&Math.abs(player.x-cx)<r.w*.73&&Math.abs(player.y-r.y)<72&&(!eye||player.y<=r.y+2))beginPattern(e);
   return;
 }
 e.timer-=dt;
 if(eye){
   const height=e.mode==='open'?13:53;
   e.y+=(r.y-height+Math.sin(elapsed*2)*1.8-e.y)*(1-Math.exp(-4.5*dt));
 }
 if(e.mode==='warn'){if(e.timer<=0)firePattern(e,r);return}
 if(e.mode==='attack'){
   e.sweep=Math.min(1,1-e.timer/e.duration);
   if(e.move==='charge'){
     e.x=Math.max(r.x+16,Math.min(r.x+r.w-16,e.x+dt*e.aim*(124+phase*14)));
     if(Math.abs(player.x-e.x)<21&&Math.abs(player.y-9-e.y)<15)enemyAttackContact();
   }else if(e.move==='scan'){
     const [x,y]=beamEnd(e),dx=x-e.x,dy=y-e.y;
     const t=Math.max(0,Math.min(1,((player.x-e.x)*dx+(player.y-9-e.y)*dy)/(dx*dx+dy*dy)));
     if(Math.hypot(player.x-e.x-t*dx,player.y-9-e.y-t*dy)<6)enemyAttackContact();
   }
   if(e.timer<=0){
     const vent=!eye||e.sinceVent>=3;
     if(vent)e.sinceVent=0;
     e.mode=vent?'open':'rest';e.timer=vent?(eye?3.05:2.4):.45;
     if(vent)tone(322,.22);
   }
 }else if(e.timer<=0)beginPattern(e);
}
function guardianDamage(e,damage){
 if(e.mode==='sleep')return 0;
 const rear=(player.x-e.x)*e.aim<0;
 return e.mode==='open'?damage+Number(e.boss==='eye'||rear):damage*.32;
}
function recordGuardian(e){
 for(const drone of enemies)if(drone.escort)drone.hp=0;
 (profile.bossWins??={})[e.boss]=true;
 if(e.boss==='eye')for(const id of ['dawnCrown','dawnEye'])if(!profile.owned.includes(id))profile.owned.push(id);
 tone(980,.24);marketNotice(e.boss==='eye'?'广播已恢复 · 前往信标':'搬运者停机 · 港口陈列与重力爪套已解锁');
 if(rogue)saveExpedition();else writeSlot();
}
function guardianHud(){
 const bar=$('guardianHud'), e=guardian;
 const visible=state==='play'&&e&&e.mode!=='sleep'&&e.hp>0;
 if(!visible){if(!bar.hidden)bar.hidden=true;return}
 bar.hidden=false;
 const labels={slam:'液压重砸 · 跳过冲击波',charge:'重型冲撞 · 越过履带',scan:'扫描光束 · 看准扫线翻滚',rain:'能量弹幕 · 寻找空隙',call:'截击机接入'};
 const text=bossNames[e.boss]+'　'+['Ⅰ','Ⅱ','Ⅲ'][guardianPhase(e)-1]+'　'+(e.mode==='open'?'核心散热 · 反击':labels[e.move]||'');
 if(bar.firstElementChild.textContent!==text)bar.firstElementChild.textContent=text;
 const meter=bar.lastElementChild;meter.max=e.maxHp;meter.value=e.hp;
}
function dawnFrame(){
 const end=$('dawnScene'),active=state==='play'&&guardian?.boss==='eye'&&guardian.hp<=0;
 end.hidden=!active;
 if(active){
   const t=guardian.dawn||0;end.style.setProperty('--dawn',Math.min(1,t/3.2));
   const line=t<1?'天线重新接通':t<2.25?'八座街区依次亮灯':'黎明频标与初晓接收器已送回阁楼';
   if(end.firstElementChild.textContent!==line)end.firstElementChild.textContent=line;
 }
}
