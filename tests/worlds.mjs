// Run with node --test tests/worlds.mjs. These are CPU checks of the production
// data, picking and camera code. WebGL output needs the browser graphics test.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {aspect, build, cameraFor, framing, project} from '../js/atlas/model.js';
import {interpolate} from '../js/atlas/experience.js';
import {contextOptions, governor, initialLevel, levels, sizeFor} from '../js/atlas/quality.js';

const path = file => new URL('../' + file, import.meta.url);
const source = file => readFileSync(path(file), 'utf8');
// Read the same two classic scripts as district.html without installing globals.
const {districts, cityLocations} = runInNewContext(
  source('js/content.js') + '\n' + source('js/city-explorer.js') + '\n({districts, cityLocations})'
);
const names = ['engineering', 'innovation', 'industry', 'memories', 'milestones', 'projects', 'campus'];
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6,
  'expected ' + expected + ', got ' + actual);

// Independently count source triangles per destination before build() removes
// its temporary meshes. Index 0 is reserved for non-interactive scenery.
function collect(scene) {
  const counts = Array(scene.sites.length + 1).fill(0);
  const groups = scene.sites.map(site => site.group);
  scene.root.traverseVisible(node => {
    if (!node.isMesh) return;
    let parent = node, id = -1;
    while (parent && (id = groups.indexOf(parent)) < 0) parent = parent.parent;
    const g = node.geometry;
    counts[id + 1] += (g.index?.count ?? g.attributes.position.count) / 3;
  });
  return counts;
}

function checkBuffers(world, original) {
  const counts = original.map(() => 0);
  let instances = 0, bytes = 0;
  const all = [...world.batches, ...world.instanced];
  assert.ok(world.instanced.length > 0, 'repeated geometry should be instanced');
  for (const {data, elements, records, pickMesh} of all) {
    const stride = records ? 3 : 7;
    const owners = pickMesh.userData.owner;
    const triangles = elements.length / 3;
    assert.ok(data.length > 0 && data.length % stride === 0 && data.every(Number.isFinite));
    assert.ok(Number.isInteger(triangles) && triangles > 0);
    assert.ok(elements.every(i => i < data.length / stride), 'vertex index out of bounds');
    bytes += data.byteLength + elements.byteLength;
    if (records) {
      assert.equal(records.length, pickMesh.count * 20);
      assert.ok(records.every(Number.isFinite));
      instances += pickMesh.count;
      bytes += records.byteLength;
      // Same transform in the GPU records and Three's raycasting matrix array.
      const matrices = pickMesh.instanceMatrix.array;
      for (let i = 0; i < pickMesh.count; i++) {
        for (let j = 0; j < 16; j++) assert.equal(records[i*20+j], matrices[i*16+j]);
      }
    }
    const stream = records ?? data, size = records ? 20 : 7;
    for (let i = size - 1; i < stream.length; i += size) {
      assert.ok(Number.isInteger(stream[i]) && stream[i] >= 0 && stream[i] <= 7, 'unknown finish');
    }
    assert.equal(owners.length, records ? pickMesh.count : triangles);
    for (const id of owners) {
      assert.ok(id >= -1 && id < world.sites.length, 'invalid pick id');
      counts[id + 1] += records ? triangles : 1;
    }
  }
  assert.deepEqual(counts, original, 'packing changed triangle ownership');
  assert.ok(counts.every(n => n > 0));
  const triangles = original.reduce((a,b) => a+b);
  assert.deepEqual(world.stats, {triangles, instances, bytes, draws:all.length});
}

function checkMotion(world) {
  assert.ok(world.batches.length > 1);
  function sample(t) {
    world.update(t);
    return world.batches.map(({parent, pickMesh}) => {
      assert.ok(pickMesh.matrixWorld.equals(parent.matrixWorld));
      const m = parent.matrixWorld.elements;
      assert.ok(m.every(Number.isFinite));
      return m.slice();
    });
  }
  const start = sample(0), later = sample(2.25);
  assert.deepEqual(later[0], start[0], 'fixed scenery moved');
  for (let i = 1; i < start.length; i++) assert.notDeepEqual(later[i], start[i], 'frozen batch ' + i);
  assert.deepEqual(sample(0), start, 'motion depends on frame history');
}

function checkRoutes(world, ids) {
  assert.equal(world.sites.length, ids.length);
  const home = framing(world.view);
  for (const seconds of [0, 2.25]) {
    world.update(seconds);
    ids.forEach((id,i) => {
      const site = world.sites[i], focus = framing(world.view,site);
      for (const t of [0,.25,.5,.75,1]) {
        const pose = interpolate(home,focus,t);
        assert.ok(pose.width > 0 && pose.width <= home.width + 1e-6);
        const camera = cameraFor(pose);
        const [x,y] = project(camera,site.target);
        const label = id + ', time ' + seconds + ', progress ' + t;
        assert.ok(x > 0 && x < 100 && y > 0 && y < 100, 'clipped target ' + label);
        if (t === 1) { close(x,50); close(y,50); }
        assert.equal(world.pick(camera,x/50-1,1-y/50), i, label);
      }
    });
  }
}

for (const name of ['overview', ...names]) {
  test(name + ' geometry, instancing, motion and camera routes', async t => {
    const factory = (await import('../js/atlas/' + name + '.js'))[name];
    let original;
    const world = build(T => {
      const scene = factory(T);
      original = collect(scene);
      return scene;
    });
    checkBuffers(world, original);
    checkMotion(world);
    checkRoutes(world, name === 'overview' ? names : cityLocations[name].places.map(p => p.id));
    t.diagnostic(JSON.stringify(world.stats));
  });
}

test('occlusion, motion and empty sky are respected by picking', () => {
  const view = {target:[0,0,0], yaw:0, pitch:0, width:10, height:6};
  const w = build(T => {
    const root = new T.Group(), group = new T.Group(), blocker = new T.Group();
    const box = () => new T.Mesh(new T.BoxGeometry(), new T.MeshLambertMaterial());
    group.add(box());
    blocker.userData.moving = true;
    blocker.add(box());
    root.add(group, blocker);
    return {root, view, sites:[{group}], tick:t => blocker.position.set(t,0,2)};
  });
  const c = cameraFor(framing(view));
  w.update(0);
  assert.equal(w.pick(c,0,0), -1, 'covered destination');
  w.update(2);
  assert.equal(w.pick(c,0,0), 0, 'uncovered destination');
  assert.equal(w.pick(c,.99,.99), -1, 'empty sky');
});

test('camera takes the short arc across the yaw seam and eases at both ends', () => {
  const a = {target:[1,2,3], yaw:Math.PI-.1, pitch:.4, width:20};
  const b = {target:[3,6,9], yaw:-Math.PI+.1, pitch:.6, width:8};
  const mid = interpolate(a,b,.5);
  close(mid.yaw,Math.PI);
  close(mid.pitch,.5);
  close(mid.width,14);
  assert.deepEqual(mid.target,[2,4,6]);
  assert.ok(interpolate(a,b,.25).width > 17);
  assert.ok(interpolate(a,b,.75).width < 11);
});

test('quality respects overrides, missing hints, constrained devices and software caveats', () => {
  assert.equal(contextOptions.failIfMajorPerformanceCaveat,true);
  assert.equal(initialLevel('auto',false),'high');
  assert.equal(initialLevel('auto',true),'medium');
  assert.equal(initialLevel('auto',false,4,8),'medium');
  assert.equal(initialLevel('auto',false,2,8),'low');
  assert.equal(initialLevel('auto',false,8,2),'low');
  assert.equal(initialLevel('constructor',false,2,8),'low');
  for (const name of Object.keys(levels)) assert.equal(initialLevel(name,true,2,2),name);
});

test('resolution stays within the pixel and DPR budgets, allowing for row rounding', () => {
  assert.ok(sizeFor(390,3,'low',.46,true)[0] < sizeFor(390,3,'low',1,true)[0]);
  for (const [level,q] of Object.entries(levels)) {
    for (const compact of [false,true]) for (const scale of [1,.65,.46]) {
      for (const width of [0,320,768,1440,4096]) for (const ratio of [1,1.5,3]) {
        const [w,h] = sizeFor(width,ratio,level,scale,compact);
        const limit = Math.min(q.pixels,compact ? 780000 : Infinity) * scale;
        assert.ok(w >= 1 && h >= 1 && Number.isInteger(w) && Number.isInteger(h));
        assert.ok(w <= Math.max(1,width*Math.min(q.dpr,ratio)));
        assert.ok(Math.abs(h - w/aspect) <= .5 && w*h <= limit + w/2);
      }
    }
  }
});

test('governor filters idle frames and stalls, backs off, recovers and signals fallback', () => {
  const adapt = governor();
  let scale = 1;
  function advance(n, dt, busy = true) {
    for (let i = 0; i < n; i++) scale = adapt(dt,busy,scale);
    return scale;
  }
  assert.equal(advance(80,80,false),1);
  assert.equal(advance(80,800),1);
  assert.equal(advance(39,60),1);
  assert.equal(advance(1,60),.65);
  assert.equal(advance(40,60),.46);
  assert.equal(advance(40,60),.46);
  close(advance(80,16),.56);
  assert.equal(advance(400,16),1);
  assert.equal(advance(120,150,false),0);
});

test('archive stories, dates, local media and external links match the district routes', () => {
  assert.deepEqual(Object.keys(districts),names);
  assert.deepEqual(Object.keys(cityLocations),names);
  const media = new Set();
  let count = 0;
  for (const name of names) {
    const ids = new Set(cityLocations[name].places.map(p => p.id));
    const {stories} = districts[name];
    assert.equal(ids.size,cityLocations[name].places.length);
    assert.deepEqual(new Set(stories.map(s => s.landmark)),ids,name);
    for (const story of stories) {
      count++;
      assert.ok(story.title.trim() && story.description.trim() && story.status.trim());
      if (story.date) assert.match(story.date,/^\d{4}(?:-(0[1-9]|1[012])(?:-(0[1-9]|[12]\d|3[01]))?)?$/);
      else assert.match(story.academicYear,/^\d{4}\/\d{2}$/);
      if (story.url) assert.equal(new URL(story.url).protocol,'https:');
      const images = story.images ?? (story.image ? [{src:story.image,alt:story.imageAlt}] : []);
      for (const {src,alt} of images) {
        assert.match(src,/^assets\/photos\/[\w.-]+\.(?:gif|webp|png|jpe?g)$/i);
        assert.ok(alt.trim() && statSync(path(src)).size > 0,src);
        media.add(src);
      }
    }
  }
  assert.ok(count >= 52 && media.size >= 64, 'archive lost stories or media');
});

test('page scripts are local and static timeline links resolve to known destinations', () => {
  for (const file of ['index.html', 'district.html']) {
    const html = source(file);
    assert.doesNotMatch(html,/\s(?:src|href)\s*=\s*["']\s*javascript:|\son\w+\s*=/i);
    for (const [tag] of html.matchAll(/<script\b[^>]*>/gi)) {
      const src = tag.match(/\ssrc=["']([^"']+)["']/i)?.[1];
      assert.match(src,/^js\/[\w/-]+\.js$/);
      assert.ok(statSync(path(src)).isFile(),src);
    }
  }
  const linked = new Set();
  for (const [,key,hash] of source('index.html').matchAll(/href="district\.html\?district=([^"#]+)(?:#([^"]+))?"/g)) {
    assert.ok(names.includes(key),key);
    if (hash) assert.ok(cityLocations[key].places.some(p => p.id === hash),hash);
    else linked.add(key);
  }
  assert.deepEqual(linked,new Set(names));
});
