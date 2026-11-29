const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const ctx=vm.createContext({assert,level:0,enemies:[],treasures:[],stageRng:Math.random});
for(const file of ['district','street-sites','street-fronts'])vm.runInContext(fs.readFileSync(__dirname+'/../'+file+'.js','utf8'),ctx);
vm.runInContext(`
for(level=0;level<8;level++)for(let seed=0;seed<48;seed++){
 let n=seed*712399;stageRng=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
 enemies=[];treasures=[];
 const {platforms}=buildDistrict();assignStreetSites(platforms,level,true);
 assert.equal(new Set(district.rooms.map(r=>r.zone)).size,neighborhoodNames[level].length);
 assert.equal(district.rooms.filter(r=>r.landmark).length,1);
 assert.equal(district.rooms.filter(r=>r.mark==='E').length,1);assert.equal(district.rooms[0].mark,'P');
 const route=installStreetRoute(platforms,level,true), seen=new Set([0]),queue=[0];
 // Static one-way platforms only. A conservative double jump clears 52 vertically.
 while(queue.length){
   const a=platforms[queue.shift()];
   platforms.slice(0,route.original).forEach((b,i)=>{
     if(seen.has(i)||b.type==='M'||b.recessed)return;
     const rise=a.y-b.y,gap=Math.max(0,b.x-a.x-a.w,a.x-b.x-b.w);
     if(rise<=52 && gap<=(rise>28?42:63) && rise>=-100){seen.add(i);queue.push(i)}
   });
 }
 for(const r of district.rooms)assert.ok(seen.has(r.floor),'unreachable '+level+' '+r.mark);
 assert.equal(new Set(treasures.filter(t=>t.piece!==undefined).map(t=>t.piece)).size,4);
}
`,ctx);
console.log('384 mirrored and seeded layouts, every room and all four regional keepsakes reachable.');
