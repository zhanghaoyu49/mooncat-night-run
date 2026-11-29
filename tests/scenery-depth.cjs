// Exercise the same builders used to populate the GPU and software scene batches.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(__dirname + '/../scenery.js', 'utf8');
const builds = vm.runInNewContext(source + ';buildScenery', {
  stages: Array.from({length:8}, () => ({trim:'#adbcbd'}))
});
const signatures = {foreground:new Set(), installation:new Set(), rearBay:new Set()};
for (let stage = 0; stage < 8; stage++) {
  let instances;
  const api = Object.fromEntries(['box','ball','part','beam','sign'].map(name => [name, (...args) => {
    if (name === 'part') args.shift();
    assert.ok(args.every(v => typeof v !== 'number' || Number.isFinite(v)), name);
    instances.push({name,x:args[0],y:args[1],z:args[2],args});
  }]));
  const scenery = builds(api);
  for (const [name, draw, minDepth, maxDepth] of [
    ['foreground', () => scenery.foreground(stage,80,180), 15, 95],
    ['installation', () => scenery.installation(stage,{x:5,y:180,w:150}), -100, -20],
    ['rearBay', () => scenery.rearBay(1,stage,310), -300, -170],
    ['horizon', () => scenery.horizon(1,stage,350,100), -430, -300]
  ]) {
    instances=[];
    draw();
    assert.ok(instances.length >= 4, name);
    assert.ok(instances.every(v => v.z >= minDepth && v.z <= maxDepth), name + ' depth for ' + stage);
    signatures[name]?.add(JSON.stringify(instances));
  }
}
for (const set of Object.values(signatures)) assert.equal(set.size,8);
const entry=fs.readFileSync(__dirname+'/../index.html','utf8'), cache=fs.readFileSync(__dirname+'/../worker.js','utf8');
for (const source of [entry,cache]) assert.doesNotMatch(source,/region-views\.webp|shopfronts\.webp/);
console.log('Eight distinct near, working and rear sets, distant geometry and panorama-free entries passed.');
