import {aspect, build, cameraFor, framing, project} from './model.js';
import {renderer} from './renderer.js';
import {gestures} from './gestures.js';

import {levels, initialLevel, sizeFor, governor} from './quality.js';

const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
const tau = 2*Math.PI;
const lerp = (a,b,t) => a+(b-a)*t;

export function interpolate(from,to,t) {
  const u = t*t*(3-2*t);
  const turn = to.yaw-from.yaw;
  return {
    yaw: from.yaw + u * (turn - tau*Math.round(turn/tau)),
    pitch: lerp(from.pitch,to.pitch,u),
    width: lerp(from.width,to.width,u),
    target: to.target.map((v,i) => lerp(from.target[i],v,u))
  };
}

export function mount({stage,canvas,gl,pins,factory,district,selected,reset,fail,choice="auto"}) {
  const world = build(factory);
  const compact = matchMedia('(pointer:coarse)').matches || stage.clientWidth < 550;
  const device = globalThis.navigator;
  const pickLevel = mode => initialLevel(mode,compact,device?.hardwareConcurrency,device?.deviceMemory);
  let level = pickLevel(choice);
  let gpu = renderer(gl,world,levels[level].shadow);
  let adapt = governor();
  stage.dataset.quality = level;
  const home = framing(world.view);
  const lifetime = new AbortController(), {signal} = lifetime;
  const motion = document.getElementById('star-toggle');
  const paused = () => motion.getAttribute('aria-pressed') === 'true';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => paused() || reduced.matches;
  let pose = home, camera, transition, raf = 0, visible = true, dirty = true;
  let clock = 0, last = 0, quality = 1;
  let viewport, observer;
  // Give the capsule and workshop separate silhouettes on narrow screens.
  const markers = world.sites.map((site,i) => {
    const [x,,z] = site.target;
    const south = pins[i].classList.contains('south');
    if (stage.dataset.world==='engineering' && i===2) return [x-2.25,site.height-.57,z];
    if (stage.dataset.world==='engineering' && i===1) return [x,site.height+.55,z-1.7];
    if (stage.dataset.world==='engineering' && i===4) return [x+.53,site.height+.62,z];
    return [x,south ? 0 : site.height,z+(south ? 1.65 : 0)];
  });
  let stems = [];
  function schedule() {
    if (!signal.aborted && !raf && !document.hidden && visible) raf = requestAnimationFrame(frame);
  }
  function redraw() {
    dirty = true;
    schedule();
  }
  function resize() {
    stems = pins.map(pin => {
      const stem = getComputedStyle(pin,'::after');
      return Math.abs(parseFloat(pin.classList.contains('south') ? stem.bottom : stem.top)
        -pin.offsetHeight/2) || (district ? 24 : 44);
    });
    if (!stage.clientWidth) return;
    const [w,h] = sizeFor(stage.clientWidth, devicePixelRatio||1, level, quality, compact);
    if (w !== canvas.width || h !== canvas.height) {
      canvas.width = w;
      canvas.height = h;
    }
    redraw();
  }
  function configure(next) {
    adapt = governor();
    last = 0;
    quality = 1;
    if (level !== next) {
      gpu.dispose();
      gpu = renderer(gl,world,levels[next].shadow);
      level = next;
      stage.dataset.quality = level;
      stage.dispatchEvent(new Event('atlas-quality'));
    }
    resize();
  }
  function setQuality(mode) {
    choice = mode;
    try { configure(pickLevel(mode)); } catch { fail(); }
  }
  function focus(i) {
    const to = i < 0 ? home : framing(world.view,world.sites[i]);
    if (still()) { transition = null; pose = to; }
    else transition = {from:pose,to,start:performance.now()};
    redraw();
  }
  function controls(patch) {
    transition = null;
    pose = {...pose,...patch};
    redraw();
  }
  function orbit(dx,dy) {
    controls({yaw:pose.yaw-dx*.007, pitch:clamp(pose.pitch+dy*.005,.21,1.35)});
  }
  function pan(dx,dy) {
    const [x,y,z] = pose.target, unit = pose.width/stage.clientWidth;
    const c = Math.cos(pose.yaw), s = Math.sin(pose.yaw);
    const depth = dy / Math.max(.45,Math.sin(pose.pitch));
    controls({target:[clamp(x-(dx*c+depth*s)*unit,-12,12),y,clamp(z+(dx*s-depth*c)*unit,-8,8)]});
  }
  function zoom(factor) { controls({width:clamp(pose.width/factor,6,home.width*1.25)}); }
  function pick(x,y) {
    const i = world.pick(camera,x,y);
    if (i >= 0) pins[i].click();
  }
  function positionPins() {
    const used = [], w = stage.clientWidth, h = stage.clientHeight;
    pins.forEach((pin,i) => {
      const bottom = pin.classList.contains('south');
      const [u,v] = project(camera,markers[i]);
      const px = u*w/100, py = v*h/100+(bottom ? 1:-1)*stems[i];
      const gap = district ? 38 : innerWidth<=660 ? 44 : 112;
      const outside = px<gap*.5 || px>w-gap*.5 || py< -9 || py>h+9;
      const overlap = used.some(([a,b]) => Math.abs(px-a)<gap && Math.abs(py-b)<40);
      pin.hidden = outside || overlap;
      if (!pin.hidden) {
        used.push([px,py]);
        pin.style.setProperty('--px',px+'px');
        pin.style.setProperty('--py',py+'px');
      }
    });
  }
  function draw(now) {
    if (transition) {
      const t = still() ? 1 : clamp((now-transition.start)/790,0,1);
      pose = interpolate(transition.from,transition.to,t);
      if (t === 1) transition = null;
      dirty = true;
    }
    if (dirty) {
      camera = cameraFor(pose);
      positionPins();
      dirty = false;
    }
    gpu.draw(camera,clock);
  }
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden || signal.aborted) return;
    const dt = last ? now-last : 0;
    const active = dirty || transition;
    if (!active && still()) return;
    if (active || !last || dt >= levels[level].idleMs) {
      if (!still()) clock += Math.min(dt,100)*.001;
      last = now;
      try {
        draw(now);
        const scale = adapt(dt,active,quality);
        if (scale === 0) return fail();
        if (scale !== quality) {
          if (choice === 'auto' && scale < quality && level !== 'low') {
            configure(level === 'high' ? 'medium' : 'low');
          } else {
            quality = scale;
            resize();
          }
        }
      } catch { return fail(); }
    }
    if (transition || !still()) schedule();
  }
  function dispose() {
    lifetime.abort();
    cancelAnimationFrame(raf);
    observer?.disconnect();
    viewport?.disconnect();
    if (!gl.isContextLost()) gpu.dispose();
  }
  try {
    canvas.addEventListener('webglcontextlost',fail,{signal});
    const i = selected();
    if (i >= 0) pose = framing(world.view,world.sites[i]);
    else if (district && !still()) {
      pose = {...home,width:home.width*1.18,pitch:.83,yaw:home.yaw+.32};
      focus(-1);
    }
    resize();
    draw(performance.now());
    if (gl.isContextLost() || gl.getError()!==gl.NO_ERROR) throw Error('First draw failed');
    gestures(canvas,{orbit,pan,zoom,pick,reset,signal});
    observer = new ResizeObserver(resize);
    observer.observe(stage);
    viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      if (visible) redraw();
    });
    viewport.observe(stage);
    for (const type of ['visibilitychange','atlas-motion']) {
      document.addEventListener(type,()=>{last=0;redraw();},{signal});
    }
    return {focus,zoom,dispose,setQuality};
  } catch(error) {
    dispose();
    throw error;
  }
}
