// Run with node --test tests/gestures.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gestures} from '../js/atlas/gestures.js';

class Canvas extends EventTarget {
  ownerDocument = {activeElement:null};
  style = {touchAction:'auto'};
  clientHeight = 100;
  tabIndex = -1;
  captured = new Set();
  getAttribute() { return this.tabIndex < 0 ? null : String(this.tabIndex); }
  setAttribute(_,v) { this.tabIndex = Number(v); }
  removeAttribute() { this.tabIndex = -1; }
  focus() { this.ownerDocument.activeElement = this; }
  blur() { this.ownerDocument.activeElement = null; this.dispatchEvent(new Event('blur')); }
  setPointerCapture(id) { this.captured.add(id); }
  hasPointerCapture(id) { return this.captured.has(id); }
  releasePointerCapture(id) { this.captured.delete(id); }
  getBoundingClientRect() { return {left:10,top:20,width:200,height:100}; }
}
function mount() {
  const canvas = new Canvas(), calls = [], controller = new AbortController();
  const actions = {signal:controller.signal};
  for (const name of ['pick','zoom','orbit','pan','reset']) actions[name] = (...values) => calls.push([name,...values]);
  gestures(canvas,actions);
  function send(type,data={}) {
    const event = Object.assign(new Event(type,{cancelable:true}), {
      button:0, pointerId:1, clientX:110, clientY:70, deltaMode:0
    },data);
    canvas.dispatchEvent(event);
    if (['pointerup','pointercancel','lostpointercapture'].includes(type)) canvas.releasePointerCapture(event.pointerId);
    return event.defaultPrevented;
  }
  return {canvas,calls,send,controller};
}
test('tap uses canvas-relative coordinates with inverted y and ignores jitter', () => {
  const {calls,send}=mount();
  send('pointerdown',{clientX:59,clientY:46});
  send('pointermove',{clientX:61,clientY:46});
  send('pointerup',{clientX:60,clientY:45});
  assert.deepEqual(calls,[['pick',-.5,.5]]);
});
test('out-of-bounds tap, release-only displacement and a return drag do not pick', () => {
  const {calls,send}=mount();
  send('pointerdown',{clientX:210});
  send('pointerup',{clientX:211});
  send('pointerdown');
  send('pointerup',{clientX:175});
  send('pointerdown');
  send('pointermove',{clientX:150,clientY:75});
  send('pointermove');
  send('pointerup');
  assert.deepEqual(calls,[['orbit',40,5],['orbit',-40,-5]]);
});
test('right and Shift drags pan and right clicks never select', () => {
  const {calls,send}=mount();
  for (const mode of [{button:2},{shiftKey:true}]) {
    send('pointerdown',mode);
    send('pointermove',{clientX:103,clientY:75});
    send('pointerup',mode);
    send('pointerdown',mode);
    send('pointerup',mode);
  }
  assert.equal(send('contextmenu',{button:2}),true);
  assert.deepEqual(calls,[['pan',-7,5],['pan',-7,5]]);
});
test('pinch uses distance ratios and centroid motion with no lift jump or pick', () => {
  const {calls,send}=mount();
  const touch = (type,id,x) => send(type,{pointerType:'touch',pointerId:id,clientX:x});
  touch('pointerdown',1,60);
  touch('pointerdown',2,160);
  touch('pointermove',2,180);
  touch('pointermove',1,40);
  touch('pointerup',2,180);
  touch('pointermove',1,42);
  touch('pointerup',1,42);
  assert.deepEqual(calls,[['pan',10,0],['zoom',1.2],['pan',-10,0],['zoom',140/120]]);
});
test('coincident pointers, cancelled gestures and capture loss cannot trigger selection', () => {
  const {calls,send}=mount();
  send('pointerdown');
  send('pointerdown',{pointerId:2});
  send('pointermove',{pointerId:2,clientX:140});
  send('pointercancel',{pointerId:2});
  send('pointerup');
  send('pointerdown');
  send('lostpointercapture');
  send('pointerup');
  assert.deepEqual(calls,[['pan',15,0]]);
});
test('wheel needs focus, respects browser zoom and yields after Escape', () => {
  const {canvas,calls,send}=mount();
  assert.equal(send('wheel',{deltaY:10}),false);
  canvas.focus();
  assert.equal(send('wheel',{deltaY:10,ctrlKey:true}),false);
  assert.equal(send('wheel',{deltaY:-3,deltaMode:1}),true);
  assert.equal(send('wheel',{deltaY:50,deltaMode:2}),true);
  assert.equal(send('keydown',{key:'Escape'}),true);
  assert.equal(send('wheel',{deltaY:10}),false);
  assert.deepEqual(calls,[['zoom',Math.exp(.096)],['zoom',Math.exp(-.35)]]);
});
test('keyboard leaves Tab, page navigation and browser shortcuts untouched', () => {
  const {canvas,calls,send}=mount();
  assert.equal(canvas.tabIndex,0);
  canvas.focus();
  for(const key of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','+','-']) {
    assert.equal(send('keydown',{key}),true);
  }
  send('keydown',{key:'ArrowLeft',shiftKey:true});
  assert.equal(send('keydown',{key:'+',metaKey:true}),false);
  for(const key of ['Tab','PageDown',' '])assert.equal(send('keydown',{key}),false);
  assert.deepEqual(calls,[['orbit',0,-32],['orbit',0,32],['orbit',-32,0],['orbit',32,0],
    ['reset'],['zoom',1.16],['zoom',1/1.16],['pan',-32,0]]);
});
test('abort releases active captures, restores attributes and detaches handlers', () => {
  const {canvas,calls,send,controller}=mount();
  assert.equal(canvas.style.touchAction,'none');
  send('pointerdown');
  assert.equal(canvas.hasPointerCapture(1),true);
  controller.abort();
  assert.equal(canvas.hasPointerCapture(1),false);
  assert.equal(canvas.style.touchAction,'auto');
  assert.equal(canvas.tabIndex,-1);
  send('pointerup');
  send('keydown',{key:'Home'});
  assert.equal(send('wheel',{deltaY:10}),false);
  assert.deepEqual(calls,[]);
});
