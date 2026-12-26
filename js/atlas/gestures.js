// Tap to select. Drag or use arrows to orbit. Shift-drag, right-drag,
// Shift-arrows and two fingers pan. Pinch, +/- and the focused wheel zoom.
// Home resets the camera. Escape releases focus for page scrolling.
export function gestures(canvas, {orbit, pan, zoom, pick, reset, signal}) {
  if (signal.aborted) return;
  const pointers = new Map();
  const oldTouch = canvas.style.touchAction;
  const oldTab = canvas.getAttribute('tabindex');
  if (canvas.tabIndex < 0) canvas.tabIndex = 0;
  canvas.style.touchAction = 'none';
  const on = (type, fn, options) => canvas.addEventListener(type, fn, {signal, ...options});

  function clear() {
    for (const id of pointers.keys()) {
      if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    }
    pointers.clear();
  }
  signal.addEventListener('abort', () => {
    clear();
    canvas.style.touchAction = oldTouch;
    if (oldTab === null) canvas.removeAttribute('tabindex');
    else canvas.setAttribute('tabindex', oldTab);
  }, {once:true});
  on('blur', clear);

  on('pointerdown', e => {
    if (e.button !== 0 && e.button !== 2) return;
    canvas.focus({preventScroll:true});
    try { canvas.setPointerCapture(e.pointerId); }
    catch { return; } // The pointer may already be inactive.
    const x = e.clientX, y = e.clientY;
    const panning = e.button === 2 || e.shiftKey;
    pointers.set(e.pointerId, {
      x, y, panning, tap:!panning, dragging:false,
      threshold:e.pointerType === 'touch' ? 8 : 5
    });
    if (pointers.size > 1) {
      for (const p of pointers.values()) p.tap = false;
    }
  });
  on('contextmenu', e => {
    if (e.button === 2) e.preventDefault();
  });

  on('pointermove', e => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const x = e.clientX, y = e.clientY;
    const dx = x-p.x, dy = y-p.y;
    if (!dx && !dy) return;
    if (pointers.size === 1) {
      // Keep the original point until movement exceeds the tap tolerance.
      if (!p.dragging && Math.hypot(dx,dy) < p.threshold) return;
      p.dragging = true;
      p.tap = false;
      (p.panning || e.shiftKey ? pan : orbit)(dx,dy);
    } else if (pointers.size === 2) {
      const [a,b] = pointers.values();
      const other = a === p ? b : a;
      // Only one pointer changes per event. Its half-step moves the centroid.
      const before = Math.hypot(p.x-other.x,p.y-other.y);
      const after = Math.hypot(x-other.x,y-other.y);
      pan(dx/2,dy/2);
      if (Math.min(before,after) >= 12 && before !== after) zoom(after/before);
    }
    p.x = x;
    p.y = y;
  });

  function finish(e) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    pointers.delete(e.pointerId);
    for (const remaining of pointers.values()) remaining.dragging = false;
    if (e.type !== 'pointerup' || !p.tap || e.button !== 0) return;
    if (Math.hypot(e.clientX-p.x,e.clientY-p.y) >= p.threshold) return;
    const {left, top, width, height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const x = 2*(e.clientX-left)/width-1, y = 1-2*(e.clientY-top)/height;
    if (Math.abs(x) <= 1 && Math.abs(y) <= 1) pick(x,y);
  }
  on('pointerup', finish);
  on('pointercancel', finish);
  on('lostpointercapture', finish);

  on('wheel', e => {
    if (canvas.ownerDocument.activeElement !== canvas || !e.deltaY ||
        e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1;
    e.preventDefault();
    zoom(Math.exp(Math.max(-.35,Math.min(.35,-e.deltaY*unit*.002))));
  }, {passive:false});

  const steps = new Map([
    ['ArrowLeft',[-32,0]], ['ArrowRight',[32,0]],
    ['ArrowUp',[0,-32]], ['ArrowDown',[0,32]]
  ]);
  on('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (steps.has(e.key)) (e.shiftKey ? pan : orbit)(...steps.get(e.key));
    else if (e.key === '+' || e.key === '=') zoom(1.16);
    else if (e.key === '-') zoom(1/1.16);
    else if (e.key === 'Home') reset();
    else if (e.key === 'Escape') canvas.blur();
    else return;
    e.preventDefault();
  });
}
