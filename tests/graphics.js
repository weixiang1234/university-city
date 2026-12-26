import {build, cameraFor, framing, project} from '../js/atlas/model.js';
import {interpolate} from '../js/atlas/experience.js';
import {renderer} from '../js/atlas/renderer.js';
import {levels, initialLevel, sizeFor, contextOptions} from '../js/atlas/quality.js';

const scenes = [
  ['overview', 'City', 7],
  ['engineering', 'Engineering Quarter', 5],
  ['innovation', 'Innovation Avenue', 2],
  ['industry', 'Industry Dock', 2],
  ['memories', 'Memory Gardens', 2],
  ['milestones', 'Milestone Plaza', 3],
  ['projects', 'Maker District', 2],
  ['campus', 'Campus Commons', 3]
];
const $ = id => document.getElementById(id);
const preview = $('preview'), canvas = preview.querySelector('canvas');
const statusLine = $('status'), rerun = $('rerun');
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
const ms = n => n.toFixed(1) + ' ms';
const legMs = 790;
let active = null, report;

function check(condition, reason) {
  if (!condition) throw Error(reason);
}

function row(state, label, detail, metrics = {}) {
  report.results.push({state, label, detail, ...metrics});
  const item = document.createElement('li');
  const heading = document.createElement('strong');
  item.className = state.toLowerCase();
  heading.textContent = state + ' · ' + label;
  item.append(heading, document.createElement('br'), detail);
  $('results').append(item);
}

function poses(world, site) {
  const from = framing(world.view), to = framing(world.view, site);
  return t => cameraFor(interpolate(from, to, t));
}

function checkModel(world, count) {
  const {batches, instanced, stats, sites} = world;
  check(sites.length === count && Array.from(sites).every(Boolean), 'Missing destinations');
  check(batches.length > 1, 'No moving geometry');
  let triangles = 0, instances = 0, bytes = 0;
  for (const {data, elements, records} of [...batches, ...instanced]) {
    const copies = records ? records.length / 20 : 1;
    const vertices = data.length / (records ? 3 : 7);
    check(Number.isInteger(copies) && Number.isInteger(vertices) && elements.length % 3 === 0 &&
      elements.every(index => index < vertices), 'Invalid index or attribute count');
    check(data.every(Number.isFinite) && (!records || records.every(Number.isFinite)), 'Non-finite vertex data');
    triangles += elements.length / 3 * copies;
    bytes += data.byteLength + elements.byteLength + (records?.byteLength || 0);
    if (records) instances += copies;
  }
  check(stats.triangles > 0 && stats.triangles === triangles && stats.instances === instances &&
    stats.bytes === bytes && stats.draws === batches.length + instanced.length, 'Geometry counts disagree');
  function transforms(seconds) {
    world.update(seconds);
    return batches.map(({parent, pickMesh}) => {
      const matrix = parent.matrixWorld.elements;
      check(matrix.every(Number.isFinite) && pickMesh.matrixWorld.equals(parent.matrixWorld),
        'Invalid or stale picking transform');
      return matrix.slice();
    });
  }
  const start = transforms(0), advanced = transforms(2.25), restored = transforms(0);
  start.forEach((m, i) => {
    const moved = m.some((x, j) => x !== advanced[i][j]);
    check(moved === (i > 0), 'Unexpected animation state for batch ' + i);
    check(m.every((x, j) => x === restored[i][j]), 'Animation did not reset for batch ' + i);
  });
  let hits = 0;
  for (const seconds of [0, 2.25]) {
    world.update(seconds);
    sites.forEach((site, i) => {
      const cameraAt = poses(world, site);
      for (const progress of [0, .5, 1]) {
        const camera = cameraAt(progress);
        const [x, y] = project(camera, site.target);
        check(x > 0 && y > 0 && x < 100 && y < 100, 'Target outside camera for site ' + (i + 1));
        const hit = world.pick(camera, x / 50 - 1, 1 - y / 50);
        check(hit === i, 'Wrong pick at site ' + (i + 1) + ', progress ' + progress + ', time ' + seconds);
        hits++;
      }
    });
  }
  world.update(0);
  return {...stats, movingBatches: batches.length - 1, hits, destinations: count};
}

function checkGL(gl, label) {
  check(!gl.isContextLost(), 'Context lost during ' + label);
  const error = gl.getError();
  check(error === gl.NO_ERROR, label + ' returned GL error 0x' + error.toString(16));
}

function readImage(gl) {
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  const rgba = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
  const readAt = performance.now();
  checkGL(gl, 'Pixel read');
  let opaque = 0, clear = 0;
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] === 255) opaque++;
    if (rgba[i] === 0) clear++;
  }
  check(opaque > w * h * .01 && clear > w * h * .01, 'Expected both visible geometry and transparent sky');
  return readAt;
}

function summarize(intervals) {
  check(intervals.length, 'No frame intervals recorded');
  const sorted = intervals.slice().sort((a,b) => a-b);
  const quantile = p => sorted[Math.ceil(p * sorted.length) - 1];
  const elapsedMs = intervals.reduce((sum, dt) => sum + dt, 0);
  return {samples: intervals.length, elapsedMs, fps: intervals.length * 1000 / elapsedMs,
    p50Ms: quantile(.5), p95Ms: quantile(.95), p99Ms: quantile(.99), maxMs: sorted.at(-1),
    over50Ms: intervals.filter(dt => dt > 50).length};
}

// Keep pixel reads, GL error queries and DOM updates outside the timed sweep.
async function benchmark(gl, world, result) {
  const home = cameraFor(framing(world.view));
  const sites = report.mode === 'stress' ? world.sites.concat(world.sites) : world.sites.slice(0, 2);
  const routes = sites.map(site => poses(world, site));
  result.roundTrips = routes.length;
  result.disposal = 'Not initialized';
  const start = performance.now();
  const gpu = renderer(gl, world, report.settings.shadowSize);
  try {
    result.reflection = gpu.reflection;
    gpu.draw(home, 0);
    checkGL(gl, 'Initial draw');
    result.setupMs = readImage(gl) - start;
    for (let i = 0; i < 6; i++) {
      await frame();
      if (active.interruption) return;
      gpu.draw(home, i / 60);
    }
    checkGL(gl, 'Warm-up');
    const intervals = [];
    const first = await frame();
    if (active.interruption) return;
    gpu.draw(routes[0](0), 0);
    let last = first;
    for (;;) {
      const now = await frame();
      if (active.interruption) return;
      const elapsed = now - first;
      const progress = Math.min(elapsed / legMs, routes.length * 2);
      const route = Math.min(routes.length - 1, Math.floor(progress / 2));
      const phase = 1 - Math.abs(progress % 2 - 1);
      gpu.draw(routes[route](phase), elapsed / 1000);
      if (now > last) intervals.push(now - last);
      last = now;
      if (elapsed >= routes.length * 2 * legMs || gl.isContextLost()) break;
    }
    checkGL(gl, 'Camera sweep');
    readImage(gl);
    result.timing = summarize(intervals);
    result.intervalsMs = intervals;
  } finally {
    result.disposal = 'Failed';
    gpu.dispose();
    checkGL(gl, 'Disposal');
    result.disposal = 'Passed';
  }
}

function timingText(result) {
  const t = result.timing;
  return 'Setup and first read ' + ms(result.setupMs) + ' · ' + t.samples + ' intervals · ' +
    t.fps.toFixed(1) + ' FPS · p50 ' + ms(t.p50Ms) + ' · p95 ' + ms(t.p95Ms) +
    ' · p99 ' + ms(t.p99Ms) + ' · max ' + ms(t.maxMs) + ' · ' + t.over50Ms +
    ' over 50 ms · reflections ' + (result.reflection ? 'on' : 'off') + ' · disposal passed';
}

// Check only after an explicit checkbox selection and button press.
function rendererClass(gl) {
  try {
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    if (!info) return 'Renderer check unavailable';
    const name = gl.getParameter(info.UNMASKED_RENDERER_WEBGL);
    return /swiftshader|llvmpipe|softpipe|software|lavapipe|swrast|microsoft basic render|\bwarp\b/i.test(name)
      ? 'Software renderer detected' : 'No known software signature. Acceleration unverified';
  } catch {
    return 'Renderer check unavailable';
  }
}

async function runScene(gl, scene, pass) {
  const [key, name, count] = scene;
  const label = report.passes === 1 ? name : name + ' · pass ' + pass;
  const entry = {key, pass};
  statusLine.textContent = 'Checking ' + label + '…';
  let world;
  try {
    const beforeImport = performance.now();
    const module = await import('../js/atlas/' + key + '.js');
    const start = performance.now();
    entry.moduleMs = start - beforeImport;
    world = build(module[key]);
    const buildMs = performance.now() - start;
    const stats = checkModel(world, count);
    row('PASS', label + ' model', 'Build ' + ms(buildMs) + ' · ' + stats.triangles.toLocaleString() +
      ' triangles · ' + stats.instances + ' instances · ' + stats.draws + ' draws per color pass · ' +
      (stats.bytes / 1048576).toFixed(2) + ' MiB of mesh buffers · ' + stats.movingBatches +
      ' moving batches · ' + stats.hits + ' picks across ' + count + ' sites', {...entry, buildMs, stats});
  } catch (error) {
    row('FAIL', label + ' model', error.message, entry);
    row('SKIP', label + ' WebGL2', 'Model checks failed', entry);
    return;
  }
  if (!gl || gl.isContextLost() || active.interruption) {
    row('SKIP', label + ' WebGL2', active.interruption || 'No usable context. No rendering or timing result.', entry);
    return;
  }
  const result = {...entry};
  try {
    await benchmark(gl, world, result);
    if (active.interruption) row('SKIP', label + ' WebGL2', active.interruption, result);
    else row('PASS', label + ' WebGL2', timingText(result), result);
  } catch (error) {
    row('FAIL', label + ' WebGL2', error.message, result);
  }
}

async function run(manual = false) {
  if (active) return;
  delete document.body.dataset.done;
  statusLine.className = '';
  rerun.disabled = $('download').disabled = $('options').disabled = true;
  $('stop').disabled = false;
  $('results').replaceChildren();
  preview.hidden = false;
  active = {interruption: null};
  const scene = $('scene').value, mode = $('mode').value;
  report = {started: new Date().toISOString(), scene, mode, legMs, passes: mode === 'standard' ? 1 : 3,
    contextLosses: 0, results: []};
  try {
    const compact = matchMedia('(pointer:coarse)').matches || preview.clientWidth < 550;
    const quality = $('quality').value;
    const level = initialLevel(quality, compact, navigator.hardwareConcurrency, navigator.deviceMemory);
    const shadowSize = levels[level].shadow;
    [canvas.width,canvas.height] = sizeFor(preview.clientWidth, devicePixelRatio || 1, level, 1, compact);
    let gl;
    const beforeContext = performance.now();
    try { gl = canvas.getContext('webgl2', contextOptions); }
    catch { gl = null; }
    const contextMs = performance.now()-beforeContext;
    preview.hidden = !gl;
    const classification = !gl ? 'No context' : manual && $('identify').checked
      ? rendererClass(gl) : 'Renderer identification off';
    report.settings = {quality, level, compact, shadowSize, contextMs, webgl2: Boolean(gl), classification,
      width: gl?.drawingBufferWidth, height: gl?.drawingBufferHeight, samples: gl?.getParameter(gl.SAMPLES)};
    $('settings').textContent = gl
      ? 'Context ' + ms(contextMs) + ' · ' + level + ' · ' + report.settings.width + ' × ' + report.settings.height + ' · shadow map ' +
        shadowSize + '² · ' + report.settings.samples + ' MSAA samples · ' + classification
      : 'WebGL2 unavailable with the site’s settings. CPU geometry and picking checks will still run.';
    if (gl && document.hidden) active.interruption = 'The tab was hidden. Repeat with the page visible.';
    for (let pass = 1; pass <= report.passes; pass++) {
      for (const s of scenes) {
        if (scene !== 'all' && s[0] !== scene) continue;
        if (active.interruption) break;
        await runScene(gl, s, pass);
      }
      if (active.interruption) break;
    }
    if (active.interruption) row('SKIP', 'Timing', active.interruption);
    if (report.contextLosses) row('FAIL', 'WebGL2 context', 'The browser lost the context during this run.');
  } catch (error) {
    row('FAIL', 'Test setup', error.message);
  } finally {
    const failures = report.results.filter(r => r.state === 'FAIL').length;
    const skips = report.results.filter(r => r.state === 'SKIP').length;
    const result = failures ? 'FAIL' : skips ? 'SKIP' : 'PASS';
    report.summary = {result, failures, skips, interrupted: active.interruption};
    statusLine.className = result.toLowerCase();
    statusLine.textContent = result + ' · ' + failures + ' failed · ' + skips + ' skipped';
    document.title = statusLine.textContent;
    document.body.dataset.done = 'true';
    rerun.disabled = $('download').disabled = $('options').disabled = false;
    $('stop').disabled = true;
    active = null;
  }
}

function interrupt(message) {
  if (active && !active.interruption) active.interruption = message;
}
for (const [key,name] of scenes) $('scene').add(new Option(name,key));
for (const key of Object.keys(levels)) $('quality').add(new Option(key,key));
canvas.addEventListener('webglcontextlost', () => {
  if (active) report.contextLosses++;
  interrupt('Context lost. Reload the test before comparing timing.');
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) interrupt('The tab left the foreground. Repeat before using timings.');
});
window.addEventListener('resize', () => interrupt('Viewport changed. Repeat at a fixed size.'));
$('stop').addEventListener('click', () => interrupt('Stopped by the visitor.'));
rerun.addEventListener('click', () => run(true));
$('download').addEventListener('click', () => {
  const file = new Blob([JSON.stringify(report, null, 2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = 'university-city-graphics-' + report.started.replace(/[:.]/g,'-') + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
});
run();
