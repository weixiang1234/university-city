import {build, cameraFor, framing, project, aspect} from '../js/atlas/model.js';
import {interpolate} from '../js/atlas/experience.js';
import {renderer} from '../js/atlas/renderer.js';
import {overview} from '../js/atlas/overview.js';
import {engineering} from '../js/atlas/engineering.js';

const scenes = [
  {label: 'City', factory: overview, sites: 7},
  {label: 'Engineering Quarter', factory: engineering, sites: 5}
];
const preview = document.querySelector('#preview');
const canvas = preview.querySelector('canvas');
const statusLine = document.querySelector('#status');
const rerun = document.querySelector('#rerun');
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
const ms = n => n.toFixed(1) + ' ms';
let failures = 0, skips = 0;

function check(condition, reason) {
  if (!condition) throw Error(reason);
}

function report(state, label, detail) {
  if (state === 'FAIL') failures++;
  if (state === 'SKIP') skips++;
  const row = document.createElement('li');
  const heading = document.createElement('strong');
  row.className = state.toLowerCase();
  heading.textContent = state + ' · ' + label;
  row.append(heading, document.createElement('br'), detail);
  document.querySelector('#results').append(row);
}

function poses(world, site) {
  const from = framing(world.view), to = framing(world.view, site);
  return t => cameraFor(interpolate(from, to, t));
}

function checkModel(world, count) {
  check(world.sites.length === count && world.sites.every(Boolean), 'Missing destinations');
  const {batches} = world;
  check(batches.length > 1, 'No moving geometry');
  const transforms = seconds => {
    world.update(seconds);
    return batches.map(({parent, pickMesh}) => {
      const matrix = parent.matrixWorld.elements;
      check(matrix.every(Number.isFinite) && pickMesh.matrixWorld.equals(parent.matrixWorld),
        'Invalid or stale picking transform');
      return matrix.slice();
    });
  };
  const start = transforms(0), advanced = transforms(2.25), restored = transforms(0);
  start.forEach((m, i) => {
    const moved = m.some((x, j) => x !== advanced[i][j]);
    check(moved === (i > 0), 'Unexpected animation state for batch ' + i);
    check(m.every((x, j) => x === restored[i][j]), 'Animation did not reset for batch ' + i);
  });

  let hits = 0;
  for (const seconds of [0, 2.25]) {
    world.update(seconds);
    world.sites.forEach((site, i) => {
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
  const triangles = batches.reduce((n, b) => n + b.elements.length / 3, 0);
  return triangles.toLocaleString() + ' triangles · ' + (batches.length - 1) + ' moving batches · ' +
    hits + ' picks across ' + count + ' sites';
}

function checkGL(gl, label) {
  check(!gl.isContextLost(), 'Context lost during ' + label);
  const error = gl.getError();
  check(error === gl.NO_ERROR, label + ' returned GL error 0x' + error.toString(16));
}

function checkImage(gl) {
  const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
  const rgba = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
  checkGL(gl, 'Pixel read');
  let opaque = 0, clear = 0;
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] === 255) opaque++;
    if (rgba[i] === 0) clear++;
  }
  check(opaque > w * h * .01 && clear > w * h * .01, 'Expected both visible geometry and transparent sky');
}

async function benchmark(gl, world, shadowSize) {
  const home = cameraFor(framing(world.view));
  const routes = world.sites.slice(0, 2).map(site => poses(world, site));
  const start = performance.now();
  const gpu = renderer(gl, world, shadowSize);
  try {
    gpu.draw(home, 0);
    checkGL(gl, 'Initial draw');
    checkImage(gl);
    const ready = performance.now() - start;
    for (let i = 0; i < 6; i++) {
      await frame();
      gpu.draw(home, i / 60);
    }
    checkGL(gl, 'Warm-up');

    const intervals = [];
    const leg = 790;
    let first = await frame(), last = first;
    for (;;) {
      const now = await frame();
      const elapsed = now - first;
      const progress = Math.min(elapsed / leg, routes.length * 2);
      const route = Math.min(routes.length - 1, Math.floor(progress / 2));
      const phase = 1 - Math.abs(progress % 2 - 1);
      gpu.draw(routes[route](phase), elapsed / 1000);
      if (now > last) intervals.push(now - last);
      last = now;
      if (elapsed >= routes.length * 2 * leg) break;
    }
    checkGL(gl, 'Camera sweep');
    checkImage(gl);
    check(intervals.length, 'No frame intervals recorded');
    intervals.sort((a, b) => a - b);
    const percentile = p => intervals[Math.ceil(p * intervals.length) - 1];
    const rate = intervals.length * 1000 / (last - first);
    return 'Setup and first read ' + ms(ready) + ' · ' + intervals.length + ' intervals · ' +
      rate.toFixed(1) + ' callbacks/s · median ' + ms(percentile(.5)) + ' · p95 ' + ms(percentile(.95));
  } finally {
    gpu.dispose();
    checkGL(gl, 'Disposal');
  }
}

async function run() {
  rerun.addEventListener('click', () => location.reload());
  // Mirror home.js context policy and experience.js initial sizing.
  preview.hidden = false;
  const compact = matchMedia('(pointer: coarse)').matches || preview.clientWidth < 550;
  const cap = compact ? 480000 : 1300000;
  const shadowSize = compact ? 1024 : 1536;
  canvas.width = Math.round(Math.min(preview.clientWidth * Math.min(devicePixelRatio || 1, 2), Math.sqrt(cap * aspect)));
  canvas.height = Math.round(canvas.width / aspect);
  const gl = canvas.getContext('webgl2', {
    alpha: true, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true
  });
  preview.hidden = !gl;
  document.querySelector('#settings').textContent = gl
    ? gl.drawingBufferWidth + ' × ' + gl.drawingBufferHeight + ' · shadow map ' + shadowSize + '² · ' +
      gl.getParameter(gl.SAMPLES) + ' MSAA samples'
    : 'WebGL2 unavailable with the site’s settings. CPU tests will still run.';

  for (const {label, factory, sites} of scenes) {
    statusLine.textContent = 'Checking ' + label + '…';
    let world;
    try {
      const begin = performance.now();
      world = build(factory);
      const built = performance.now() - begin;
      const detail = checkModel(world, sites);
      report('PASS', label + ' model', 'Build ' + ms(built) + ' · ' + detail);
    } catch (error) {
      report('FAIL', label + ' model', error.message);
      report('SKIP', label + ' WebGL2', 'Model checks failed');
      continue;
    }
    if (!gl) {
      report('SKIP', label + ' WebGL2', 'No context. No rendering or timing result.');
      continue;
    }
    try {
      const detail = await benchmark(gl, world, shadowSize);
      report('PASS', label + ' WebGL2', detail);
    } catch (error) {
      report('FAIL', label + ' WebGL2', error.message);
    }
  }
}

let interrupted = false;
document.addEventListener('visibilitychange', () => { if (document.hidden) interrupted = true; });
run().catch(error => report('FAIL', 'Test setup', error.message)).finally(() => {
  if (interrupted) report('SKIP', 'Timing', 'Tab left the foreground. Repeat this run before using the timings.');
  const result = failures ? 'FAIL' : skips ? 'SKIP' : 'PASS';
  statusLine.className = result.toLowerCase();
  statusLine.textContent = result + ' · ' + failures + ' failed · ' + skips + ' skipped';
  document.title = statusLine.textContent;
  document.body.dataset.done = 'true';
  rerun.disabled = false;
});
