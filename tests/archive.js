'use strict';

// Source indices in expected reading order. Update deliberately when adding stories.
const order = {
  engineering: [6, 8, 4, 5, 9, 7, 2, 0, 3, 1],
  innovation: [0, 1],
  industry: [0, 1, 2],
  memories: [9, 0, 1, 2, 14, 3, 13, 5, 4, 6, 10, 7, 15, 12, 11, 8],
  milestones: [1, 6, 3, 0, 4, 5, 2],
  projects: [0, 1],
  campus: [6, 0, 5, 7, 8, 1, 4, 9, 10, 2, 3, 11]
};
const journey = [
  'leadership-plaza', 'leadership-plaza', 'recognition-monument', 'electronics-workshop',
  'travel-pavilion', 'facilitation-hall', 'facilitation-hall', 'campus-services', 'campus-services',
  'leadership-plaza', 'leadership-plaza', 'recognition-monument', 'electronics-workshop',
  'travel-pavilion', 'community-centre', 'campus-services', 'micron-centre', 'embedded-lab',
  'electronics-workshop', 'singtel-hub', 'recognition-monument', 'research-teaching',
  'travel-pavilion', 'facilitation-hall', 'facilitation-hall', 'community-centre',
  'g1-tower', 'robotics-arena', 'robotx-lab', 'ttsh-hub', 'research-teaching',
  'game-studio', 'ai-workshop', 'graduation-landmark'
];
const statusLine = document.querySelector('#status');
const files = new Set();
const keys = Object.keys(order);
const absolute = path => new URL('../' + path, location.href).href;
const route = key => 'district.html?district=' + key;
const start = performance.now();
let frame, checks = 0, failures = 0, stories = 0, filters = 0, bookmarks = 0, galleries = 0, links = 0;

function check(ok, message) {
  if (!ok) throw Error(message);
}

function required(root, selector) {
  const node = root.querySelector(selector);
  check(node, 'Missing element ' + selector);
  return node;
}

// Wait on real events. The deadline only catches a hung page, image or dialog.
async function timed(promise, action) {
  let timer;
  try {
    return await Promise.race([promise, new Promise((_, reject) => {
      timer = setTimeout(() => reject(Error('Timed out waiting for ' + action)), 20000);
    })]);
  } finally {
    clearTimeout(timer);
  }
}

async function test(name, run) {
  const row = document.createElement('li');
  const mark = document.createElement('strong');
  const began = performance.now();
  document.querySelector('#results').append(row);
  row.textContent = 'Checking ' + name + '…';
  let note;
  try {
    note = await run();
    row.className = 'pass';
    mark.textContent = 'PASS';
  } catch (error) {
    failures++;
    row.className = 'fail';
    mark.textContent = 'FAIL';
    note = error.message;
    console.error(name, error);
  } finally {
    frame?.remove();
  }
  checks++;
  row.replaceChildren(mark, ' · ', name, ' · ', note, ' · ', Math.round(performance.now() - began) + ' ms');
}

async function page(path, redirect = '') {
  frame?.remove();
  frame = document.createElement('iframe');
  frame.title = 'University City test page';
  frame.tabIndex = -1;
  frame.setAttribute('aria-hidden', 'true');
  const loaded = new Promise((resolve, reject) => {
    frame.addEventListener('load', () => {
      const doc = frame.contentDocument;
      if (!doc) return reject(Error('The frame is not on the same HTTP origin.'));
      if (doc.URL === 'about:blank') return;
      if (redirect && doc.URL === absolute(path)) return;
      resolve(doc);
    });
  });
  frame.src = absolute(path);
  document.body.append(frame);
  const doc = await timed(loaded, redirect || path);
  check(doc.URL === absolute(redirect || path), 'Unexpected destination ' + doc.URL);
  return doc;
}

async function home() {
  const doc = await page('index.html');
  const toggle = required(doc, '#star-toggle');
  check(doc.querySelectorAll('h1').length===1, 'Heading structure');
  check(!doc.querySelector('a[target="_blank"]:not([rel~="noopener"])'), 'External link opener');
  const pressed = () => toggle.getAttribute('aria-pressed');
  const initial = pressed();
  check(['true', 'false'].includes(initial), 'Missing initial star toggle state');
  toggle.click();
  const flipped = pressed();
  toggle.click();
  check(flipped === String(initial === 'false') && pressed() === initial, 'Star toggle did not change and restore its state');

  const targets = [...doc.querySelectorAll('a[data-district]')];
  check(targets.length === keys.length, 'Expected seven district links, found ' + targets.length);
  for (const key of keys) {
    const target = targets.find(a => a.dataset.district === key);
    check(target?.href === absolute(route(key)), 'Incorrect district link for ' + key);
  }
  for (const protocol of ['mailto:', 'tel:']) {
    const link = required(doc, '#contact a[href^="' + protocol + '"]');
    const value = required(link, '.contact-value').textContent.trim();
    check(value && link.getAttribute('href') === protocol + value, 'Contact mismatch for ' + protocol);
  }
  const years = [...doc.querySelectorAll('#stories .chapter-date strong')].map(n => n.textContent.trim());
  check(years.join(',') === '2023 / 24,2024 / 25,2025 / 26,2026 / 27,2027', 'Journey chapters or graduation year changed');
  const activities = doc.querySelectorAll('#stories details');
  check(activities.length === 3 && doc.querySelectorAll('#stories details li').length === 14, 'Journey activities missing');
  for (const details of activities) {
    const summary = required(details, 'summary');
    const old = details.open;
    summary.click();
    check(details.open !== old, 'Campus activities did not toggle');
    summary.click();
  }
  const anchors = [...doc.querySelectorAll('#stories a[href*="district.html?district="]')];
  check(anchors.length === journey.length, 'Expected 34 journey links, found ' + anchors.length);
  journey.forEach((id, i) => {
    const key = keys.find(k => cityLocations[k].places.some(p => p.id === id));
    check(key && anchors[i].href === absolute(route(key) + '#' + id), 'Journey link ' + (i + 1) + ' should reach ' + id);
  });
  return '7 districts, 34 journey links, 14 extra activities, both contact links and star toggle';
}

async function closeDialog(dialog) {
  const done = new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
  required(dialog, '.photo-viewer-close').click();
  await timed(done, 'close ' + dialog.className);
}

async function decode(img, photo) {
  const path = photo.src;
  check(img.src === absolute(path), 'Unexpected media source for ' + path);
  // Offscreen thumbnails otherwise wait for the test runner to scroll.
  img.loading = 'eager';
  try {
    await timed(img.decode(), path);
  } catch (error) {
    throw Error(path + ' · ' + error.message);
  }
  check(img.complete && img.naturalWidth && img.naturalHeight, 'Unreadable media ' + path);
  check(img.alt.trim() && img.alt === photo.alt, 'Missing or incorrect alt text for ' + path);
  files.add(path);
}

async function readStory(doc, card, item) {
  const story = required(doc, '.story-dialog');
  const viewer = required(doc, '.photo-viewer');
  const media = item.images || (item.image ? [{ src: item.image, alt: item.imageAlt }] : []);
  required(card, '.open-story-card').click();
  check(story.open && required(story, 'p').textContent === item.description, 'Missing full story text');
  if (item.url) {
    check(required(story, '.story-external-link').href === item.url, 'Unexpected project link');
    links++;
  }
  const images = [...story.querySelectorAll('img')];
  check(media.length === images.length, 'Gallery size changed');
  const demo = media[0]?.src.endsWith('.gif');
  if (demo) {
    await timed(images[0].decode(),'demo still');
    check(images[0].src.endsWith('.webp') && images[0].naturalWidth, 'Demo was not deferred');
  } else await Promise.all(images.map((img, i) => decode(img, media[i])));
  if (media.length) {
    required(story, '.story-photo').click();
    check(viewer.open, 'Photo viewer did not open');
    const viewed = async i => {
      await decode(required(viewer, 'img'), media[i]);
      check(required(viewer, '.photo-viewer-original').href === absolute(media[i].src), 'Original image link changed');
      check(required(viewer, '.photo-viewer-caption').textContent === (media[i].caption || media[i].alt), 'Incorrect caption');
    };
    const play = required(viewer,'.demo-play');
    if (demo) {
      check(!play.hidden && play.getAttribute('aria-pressed')==='false','Unrequested demo playback');
      play.click();
      check(play.getAttribute('aria-pressed')==='true','Could not start demo');
    }
    await viewed(0);
    if (demo) {
      play.click();
      check(required(viewer,'img').src.endsWith('.webp') && play.getAttribute('aria-pressed')==='false','Could not stop demo');
    }
    const zoom = required(viewer,'.media-zoom'), detail = required(viewer,'.photo-viewport');
    zoom.click();
    check(detail.classList.contains('enlarged') && doc.activeElement===detail,'Enlargement lost focus');
    zoom.click();
    check(!detail.classList.contains('enlarged'),'Fit image failed');
    if (media.length > 1) {
      const [prev, next] = viewer.querySelectorAll('.photo-viewer-controls button');
      check(prev && next && !prev.hidden && !next.hidden, 'Photo controls missing');
      for (let i = 1; i < media.length; i++) {
        next.click();
        await viewed(i);
      }
      prev.click();
      await viewed(media.length - 2);
      viewer.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true }));
      await viewed(media.length - 1);
      next.click();
      await viewed(0);
      galleries++;
    }
    await closeDialog(viewer);
    check(story.open, 'Closing the photograph also closed the story');
  }
  const nav = required(story,'.story-nav');
  // Two birthday stories have the same title. Navigate by card identity.
  const sequence = [...doc.querySelectorAll('#district-groups .story-card')];
  if (sequence.length > 1) {
    check(!nav.hidden && required(story,'#current-story').textContent===item.title,'Story context missing');
    required(nav,'button:last-child').click();
    const title = () => required(story,'#current-story').textContent;
    const nextCard = sequence[(sequence.indexOf(card)+1)%sequence.length];
    check(title()===required(nextCard,'h3').textContent &&
      required(story,'.story-status').textContent===required(nextCard,'.story-status').textContent, 'Next story order');
    story.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown',{key:'ArrowLeft',cancelable:true}));
    check(title()===item.title && required(story,'.story-status').textContent===item.status, 'Previous story order');
  }
  await closeDialog(story);
  check(doc.activeElement===required(card,'.open-story-card'),'Lost card focus');
  stories++;
}

function archive(doc, expected) {
  const cards = [...doc.querySelectorAll('#district-groups .story-card')];
  check(cards.length === expected.length, 'Expected ' + expected.length + ' stories, found ' + cards.length);
  let previous = '';
  cards.forEach((card, i) => {
    const item = expected[i];
    const key = card.dataset.dateKey;
    check(required(card, 'h3').textContent === item.title && required(card, '.story-status').textContent === item.status,
      'Wrong story at position ' + (i + 1) + ', expected ' + item.title);
    const date = item.academicYear ? item.academicYear.slice(0, 4) + '-08-00' : item.sortHint || item.date;
    check(key && key >= previous && key.startsWith(date) && required(card, '.archive-card-date').textContent.trim(),
      'Chronology mismatch for ' + item.title);
    previous = key;
  });
  return cards;
}

function selected(doc, expected, id) {
  check(doc.location.hash === '#' + id, 'Incorrect hash for ' + id);
  for (const selector of ['.archive-filter', '.district-map-pin', '.district-location-focus']) {
    const button = required(doc, selector + '[data-place="' + id + '"]');
    check(button.getAttribute('aria-pressed') === 'true', selector + ' out of sync for ' + id);
  }
  const matches = expected.filter(s => s.landmark === id);
  check(matches.length, 'No stories at ' + id);
  archive(doc, matches);
}

async function mapChecks(doc, key, expected, places) {
  const stage = required(doc, '[data-world="' + key + '"]');
  const pins = [...stage.querySelectorAll('.district-map-pin')];
  const shapes = [...stage.querySelectorAll('.hit-areas path')];
  check(shapes.length === places.length, 'Missing footprints in '+key);
  for (const [i, {id}] of places.entries()) {
    const flat = stage.dataset.renderer === 'map';
    if (flat) shapes[i].dispatchEvent(new doc.defaultView.MouseEvent('click', {bubbles:true}));
    else pins[i].click();
    selected(doc,expected,id);
    const matches = expected.filter(s => s.landmark === id);
    const cta = required(doc,'#district-open');
    const first = required(doc,'.preview-story');
    check(required(first,'.preview-title').textContent===matches[0].title,'Wrong preview at '+id);
    first.click();
    const reader = required(doc,'.story-dialog');
    check(reader.open && required(reader,'h3').textContent===matches[0].title,'Preview mismatch');
    check(required(reader,'.story-nav').hidden===(matches.length===1),'Preview did not respect active filter');
    await closeDialog(reader);
    if (flat) {
      const poster = required(stage,'.poster');
      await timed(poster.decode(), 'focus poster ' + id);
      check(poster.naturalWidth && poster.src.endsWith((key==='engineering' ? 'focus':key)+'-'+i+'.webp'), 'Missing architectural detail');
    }
    if (matches.length === 1) {
      cta.click();
      const dialog = required(doc,'.story-dialog');
      check(dialog.open && required(dialog,'h3').textContent === matches[0].title,'Wrong story from '+id);
      await closeDialog(dialog);
      check(doc.activeElement === cta, 'Story did not restore focus');
    } else check(matches.length > 1 && cta.textContent.includes(matches.length+' stories'), 'Missing collection at '+id);
    required(doc,'#district-reset').click();
    check(!stage.classList.contains('focused') && !doc.location.hash, 'Reset failed after '+id);
  }
}

async function district(key) {
  const doc = await page(route(key));
  const data = districts[key], places = cityLocations[key].places;
  const expected = order[key].map(i => data.stories[i]);
  check(required(doc, '#district-title').textContent === data.title, 'Wrong district heading');
  check(!doc.querySelector('img:not([alt]),a[target="_blank"]:not([rel~="noopener"])'),'Unlabelled photo or unsafe link');
  for (const control of doc.querySelectorAll('button,a[href]')) {
    check(control.textContent.trim() || control.getAttribute('aria-label'), 'Control without a name');
  }
  check(data.stories.length === expected.length && expected.every(Boolean), 'Source story count changed');
  check(doc.querySelectorAll('.district-map-pin').length === places.length, 'Incorrect number of map pins');
  await mapChecks(doc,key,expected,places);
  const before = files.size;
  for (const [i, card] of archive(doc, expected).entries()) {
    try {
      await readStory(doc, card, expected[i]);
    } catch (error) {
      throw Error(expected[i].title + ' · ' + error.message);
    }
  }
  for (const { id } of places) {
    required(doc, '.archive-filter[data-place="' + id + '"]').click();
    selected(doc, expected, id);
    filters++;
  }
  required(doc, '#district-reset').click();
  check(!doc.location.hash, 'Reset left the landmark hash in place');
  archive(doc, expected);

  // Exercise the initial deep-link handler and every subsequent hash change.
  const deep = await page(route(key) + '#' + places[0].id);
  for (const [i, { id }] of places.entries()) {
    if (i) {
      const changed = new Promise(resolve => deep.defaultView.addEventListener('hashchange', resolve, { once: true }));
      deep.location.hash = id;
      await timed(changed, 'hash change to ' + id);
    }
    selected(deep, expected, id);
    bookmarks++;
  }
  return places.length + ' filters and bookmarks, ' + expected.length + ' stories, ' + (files.size - before) + ' media';
}

async function run() {
  check(/^https?:$/.test(location.protocol), 'Open the local HTTP link above instead of a file URL.');
  check(typeof districts !== 'undefined' && typeof cityLocations !== 'undefined', 'Missing content.js or city-explorer.js');
  await test('Home', home);
  for (const key of keys) await test(districts[key]?.title || key, () => district(key));
  await test('Legacy bookmark', async () => {
    const doc = await page('district.html?district=memories#events-square', route('campus'));
    check(required(doc, '#district-title').textContent === 'Campus Commons', 'Wrong legacy destination');
    return 'events-square redirects to Campus Commons';
  });
  await test('Unknown district', async () => {
    const doc = await page(route('missing'));
    check(required(doc, '#district-explore').hidden && required(doc, '#district-collections').hidden &&
      doc.querySelectorAll('.other-district').length === 7, 'Expected a hidden map and archive with seven alternatives');
    return '7 alternative destinations';
  });
  await test('Coverage', async () => {
    const summary = filters + '/19 filters, ' + bookmarks + '/19 bookmarks, ' + stories + '/52 stories, ' +
      files.size + '/64 media files, ' + galleries + '/7 multi-image galleries, ' + links + '/3 project links';
    check(filters === 19 && bookmarks === 19 && stories === 52 && files.size === 64 && galleries === 7 && links === 3, summary);
    return summary;
  });
  statusLine.className = failures ? 'fail' : 'pass';
  statusLine.textContent = (failures ? 'FAIL' : 'PASS') + ' · ' + (checks - failures) + '/' + checks +
    ' groups · ' + Math.round(performance.now() - start) + ' ms';
}

run().catch(error => {
  statusLine.className = 'fail';
  statusLine.textContent = 'FAIL · ' + error.message;
}).finally(() => {
  document.title = statusLine.textContent;
  document.body.dataset.done = 'true';
});
