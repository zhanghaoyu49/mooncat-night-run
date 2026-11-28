const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({assert,console,platforms:[{x:0,y:100,w:190}],enemies:[],shots:[],elapsed:0,rogue:false,streetRoute:{original:1},player:{x:86,y:100},level:3,tone(){},burst(){},enemyAttackContact(){}});
vm.runInContext(fs.readFileSync(__dirname+'/../bosses.js','utf8'),ctx);
vm.runInContext(`
for(level of [3,7]){
 platforms.length=1;enemies=[];installGuardian();const e=guardian,seen=new Set(),phases=new Set();let next=0,hit=0;
 // Repeat the three baseline strikes during each reachable weak-point window.
 for(let i=0;i<120*420&&e.hp>0;i++){
   elapsed+=1/120;updateGuardian(e,1/120);seen.add(e.move);phases.add(guardianPhase(e));
   if(e.mode==='open'&&Math.abs(player.y-9-e.y)<25&&elapsed>=next){
     player.x=e.x-e.aim*15;e.hp-=guardianDamage(e,++hit%3?1:2);next=elapsed+.28;
   }
 }
 assert.ok(e.hp<=0);assert.equal(phases.size,level===3?2:3);
 for(const attack of level===3?['slam','charge']:['scan','rain','call'])assert.ok(seen.has(attack));
 assert.ok(enemies.filter(d=>d.escort).length<=2);
 console.log(e.boss,'basic melee simulated seconds',elapsed.toFixed(1));elapsed=0;
}
`,ctx);
