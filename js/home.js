// The same links and buttons serve both render modes. Load scene code only
// after WebGL starts successfully, and only when the map enters the viewport.
(() => {
  const stage = document.querySelector('.atlas-stage');
  if (!stage) return;
  const district = stage.dataset.world === 'engineering';
  const pins = [...stage.querySelector('.atlas-pins').children];
  const poster = stage.querySelector('.poster');
  const toolbar = document.querySelector('.atlas-toolbar');
  const original = poster.src, description = poster.alt;
  const selected = () => Number(stage.dataset.selected ?? -1);
  const hint = document.createElement('span');
  hint.className = 'atlas-hint';
  hint.id = 'map-caption';
  toolbar.append(hint);
  const actions = document.createElement('div');
  actions.className = 'atlas-actions';
  toolbar.append(actions);
  // Invisible footprints extend the poster's existing keyboard controls to the buildings.
  const shapes = district ? [
    'M38 20 43 10 53 11 58 22 58 51 38 51Z',
    'M60 44 69 29 81 29 88 47 87 64 62 65Z',
    'M12 53 27 43 32 56 28 72 14 71Z',
    'M35 52 54 52 61 72 57 78 34 78Z',
    'M19 39 26 27 36 29 37 48 31 51 27 42 19 47Z'
  ] : [
    'M34 15 40 8 45 19 47 44 32 44Z',
    'M55 35 60 24 67 27 73 36 74 47 56 47Z',
    'M8 37 22 34 26 48 23 54 9 51Z',
    'M36 63 47 53 55 57 58 73 46 81 37 73Z',
    'M77 34 84 28 91 35 89 52 81 53 76 45Z',
    'M16 63 22 53 28 58 31 69 18 75Z',
    'M65 56 72 50 80 53 79 73 69 75Z'
  ];
  const svgNS = 'http://www.w3.org/2000/svg';
  const footprints = document.createElementNS(svgNS,'svg');
  footprints.setAttribute('class','hit-areas');
  footprints.setAttribute('viewBox','0 0 100 100');
  footprints.setAttribute('preserveAspectRatio','none');
  footprints.setAttribute('aria-hidden','true');
  shapes.forEach((d,i) => {
    const shape = document.createElementNS(svgNS,'path');
    shape.setAttribute('d',d);
    shape.addEventListener('click',()=>pins[i].click());
    shape.addEventListener('pointerenter',()=>pins[i].classList.add('highlight'));
    shape.addEventListener('pointerleave',()=>pins[i].classList.remove('highlight'));
    footprints.append(shape);
  });
  poster.after(footprints);
  let controller, canvas, loading = false, attempted = false;
  let preferMap = false;
  try { preferMap = sessionStorage.getItem('atlas-map') === 'flat'; } catch {}
  function control(label, path, click) {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label', label);
    if (path) {
      const ns = 'http://www.w3.org/2000/svg';
      const icon = document.createElementNS(ns,'svg');
      icon.setAttribute('viewBox','0 0 24 24');
      icon.setAttribute('aria-hidden','true');
      const line = document.createElementNS(ns,'path');
      line.setAttribute('d',path);
      icon.append(line);
      button.append(icon);
    } else button.textContent = label;
    button.addEventListener('click',click);
    actions.append(button);
    return button;
  }
  function sync() {
    const i = selected();
    stage.classList.toggle('focused', i >= 0);
    if (controller) return controller.focus(i);
    if (i >= 0) {
      poster.src = 'assets/atlas/focus-' + i + '.webp';
      poster.alt = pins[i].title + ', architectural detail';
    } else {
      poster.src = original;
      poster.alt = description;
    }
  }
  poster.addEventListener('error', () => {
    if (poster.src !== original) {
      poster.src = original;
      poster.alt = description;
      stage.classList.remove('focused');
    }
  });
  function switchMode(flat) {
    preferMap = flat;
    try { sessionStorage.setItem('atlas-map',flat ? 'flat':'3d'); } catch {}
    if (flat) lite(true);
    else start();
  }
  function lite(canTry) {
    controller?.dispose();
    controller = null;
    canvas?.remove();
    canvas = null;
    stage.dataset.renderer = 'map';
    delete stage.dataset.quality;
    hint.textContent = district ? 'Illustrated view' : 'Select a district on the map';
    actions.replaceChildren();
    if (canTry) control('View in 3D', null, () => switchMode(false));
    for (const pin of pins) {
      pin.hidden = false;
      pin.style.removeProperty('--px');
      pin.style.removeProperty('--py');
    }
    sync();
  }
  function labelAuto() {
    const menu = actions.querySelector('select');
    if (menu) menu.options[0].text = 'Auto · ' + stage.dataset.quality;
  }
  stage.addEventListener('atlas-quality',labelAuto);
  stage.addEventListener('atlas-focus',sync);
  lite(preferMap);
  async function start() {
    if (controller || loading) return;
    loading = attempted = true;
    actions.replaceChildren();
    try {
      canvas = document.createElement('canvas');
      const {contextOptions,levels} = await import('./atlas/quality.js');
      const gl = canvas.getContext('webgl2',contextOptions);
      if (!gl) return lite(false);
      canvas.setAttribute('role','group');
      canvas.setAttribute('aria-label', district ? '3D Engineering Quarter' : '3D University City');
      canvas.setAttribute('aria-describedby','atlas-instructions');
      const [engine, scene] = await Promise.all([
        import('./atlas/experience.js'),
        district ? import('./atlas/engineering.js') : import('./atlas/overview.js')
      ]);
      stage.insertBefore(canvas,stage.querySelector('.atlas-pins'));
      const reset = () => district ? document.getElementById('district-reset').click() : controller.focus(-1);
      const fail = () => lite(true);
      let choice = 'auto';
      try {
        const saved = sessionStorage.getItem('atlas-quality');
        if (Object.hasOwn(levels,saved)) choice = saved;
      } catch {}
      controller = engine.mount({
        choice,
        stage, canvas, gl, pins, factory:district ? scene.engineering : scene.overview,
        district, selected, reset, fail
      });
      stage.dataset.renderer = 'webgl2';
      pins.forEach(pin=>pin.classList.remove('highlight'));
      hint.textContent = matchMedia('(pointer:coarse)').matches
        ? 'Drag to orbit · Two fingers to pan or pinch'
        : 'Drag to orbit · Shift-drag to pan · Focus and scroll to zoom';
      control('Zoom out','M5 12h14',()=>controller.zoom(1/1.2));
      control('Zoom in','M5 12h14M12 5v14',()=>controller.zoom(1.2));
      if (!district) control('Reset view','M4 4v6h6 M4 10a8 8 0 1 1 1.5 7',reset);
      const quality = document.createElement('select');
      quality.className = 'atlas-quality';
      quality.setAttribute('aria-label','Graphics quality');
      for (const name of ['auto',...Object.keys(levels)]) {
        quality.add(new Option(name[0].toUpperCase()+name.slice(1),name));
      }
      quality.value = choice;
      quality.addEventListener('change', () => {
        try { sessionStorage.setItem('atlas-quality',quality.value); } catch {}
        controller.setQuality(quality.value);
        labelAuto();
      });
      actions.append(quality);
      labelAuto();
      control('Use flat map',null,()=>switchMode(true));
    } catch (error) {
      console.warn('Using illustrated map.',error.message);
      lite(true);
    } finally { loading = false; }
  }
  const help = document.createElement('span');
  help.id = 'atlas-instructions';
  help.className = 'atlas-sr';
  help.setAttribute('aria-hidden','true');
  help.textContent = 'Drag or use arrow keys to orbit. Add Shift to pan, or move two fingers. Pinch, use plus and minus or scroll while focused to zoom. Home resets. Escape releases focus. Locations are also available as links or buttons.';
  stage.after(help);
  help.hidden = true;

  if (location.protocol === 'file:' || navigator.connection?.saveData) lite(location.protocol !== 'file:');
  else if (!preferMap && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!attempted && entries.some(entry=>entry.isIntersecting)) {
        observer.disconnect();
        start();
      }
    });
    observer.observe(stage);
  } else if (!preferMap) start();
})();
