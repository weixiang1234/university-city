// District selection, chronological archive and story rendering.
(() => {
  const arrowPaths = {
    '×': 'M6 6l12 12M18 6L6 18',
    '↗': 'M9 5l7 7-7 7',
    '→': 'M9 5l7 7-7 7',
    '←': 'M15 5l-7 7 7 7',
    '↑': 'M5 15l7-7 7 7',
    '↓': 'M5 9l7 7 7-7'
  };

  const byId = id => document.getElementById(id);
  const groups = byId('district-groups');

  const viewer = document.createElement('dialog');
  viewer.className = 'photo-viewer';
  viewer.setAttribute('aria-labelledby', 'photo-viewer-title');
  const viewerHeader = element('div', 'photo-viewer-header');
  const viewerTitle = element('h2', '', 'Photo');
  viewerTitle.id = 'photo-viewer-title';
  const viewerClose = element('button', 'photo-viewer-close', 'Close ×');
  viewerClose.type = 'button';
  const viewerImage = document.createElement('img');
  viewerImage.alt = '';
  const viewerViewport = element('div', 'photo-viewport');
  viewerViewport.append(viewerImage);
  const viewerZoom = element('button', 'photo-viewer-close media-zoom', 'Enlarge');
  const play = element('button', 'photo-viewer-close demo-play', 'Play demo');
  viewerZoom.type = play.type = 'button';
  const viewerCaption = element('p', 'photo-viewer-caption');
  viewerCaption.setAttribute('aria-live', 'polite');
  const viewerControls = element('div', 'photo-viewer-controls');
  const viewerPrev = element('button', 'photo-viewer-close', '← Previous');
  const viewerNext = element('button', 'photo-viewer-close', 'Next →');
  viewerPrev.type = viewerNext.type = 'button';
  const viewerCount = element('span', 'photo-viewer-count');
  const viewerOriginal = element('a', 'photo-viewer-original', 'Open original ↗');
  viewerOriginal.target = '_blank';
  viewerOriginal.rel = 'noopener noreferrer';
  viewerHeader.append(viewerTitle, viewerClose);
  viewerControls.append(viewerPrev, viewerCount, viewerNext, viewerZoom, play, viewerOriginal);
  viewer.append(viewerHeader, viewerViewport, viewerCaption, viewerControls);
  document.body.append(viewer);

  const storyDialog = document.createElement('dialog');
  storyDialog.className = 'story-dialog';
  storyDialog.setAttribute('aria-labelledby', 'story-dialog-title');
  const storyHeader = element('div', 'story-dialog-header');
  const storyHeading = element('h2', 'mini', 'UNIVERSITY ATLAS / STORY');
  storyHeading.id = 'story-dialog-title';
  const storyClose = element('button', 'photo-viewer-close', 'Close ×');
  storyClose.type = 'button';
  const storyBody = element('div', 'story-dialog-body');
  const storyNav = element('div', 'story-nav');
  const storyPrev = element('button', '', '← Previous');
  const storyNext = element('button', '', 'Next →');
  const storyPosition = element('span', 'story-position');
  storyPrev.type = storyNext.type = 'button';
  storyNav.append(storyPrev,storyPosition,storyNext);
  storyHeader.append(storyHeading, storyClose);
  storyDialog.append(storyHeader, storyBody, storyNav);
  document.body.append(storyDialog);
  let storyTrigger = null, reading = [], position = 0;
  function read(index) {
    position = (index + reading.length) % reading.length;
    const {story,date} = reading[position];
    const card = renderStoryCard(story);
    const title = card.querySelector('h3');
    title.id = 'current-story';
    const meta = element('div', 'story-dateline', date.label + ' · ' +
      map.places.find(p => p.id === story.landmark).title);
    card.prepend(meta, title);
    storyHeading.textContent = district.title;
    storyDialog.setAttribute('aria-labelledby','story-dialog-title current-story');
    storyPosition.textContent = (position+1) + ' / ' + reading.length;
    storyNav.hidden = reading.length < 2;
    storyBody.replaceChildren(card);
    storyDialog.scrollTop = 0;
    storyClose.focus({preventScroll:true});
  }
  storyPrev.addEventListener('click', () => read(position-1));
  storyNext.addEventListener('click', () => read(position+1));
  storyDialog.addEventListener('keydown', event => {
    if (viewer.open || reading.length < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      read(position + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  storyClose.addEventListener('click', () => storyDialog.close());
  storyDialog.addEventListener('click', event => {
    if (event.target !== storyDialog) return;
    const bounds = storyDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) storyDialog.close();
  });
  storyDialog.addEventListener('close', () => {
    storyBody.replaceChildren();
    reading = [];
    if (storyTrigger?.isConnected) storyTrigger.focus();
    storyTrigger = null;
  });

  let photoTrigger = null;
  let currentPhotos = [];
  let currentIndex = 0;

  function setZoom(zoomed) {
    viewerViewport.classList.toggle('enlarged',zoomed);
    viewerZoom.textContent = zoomed ? 'Fit image' : 'Enlarge';
    viewerViewport.tabIndex = zoomed ? 0 : -1;
    viewerViewport.scrollTop = viewerViewport.scrollLeft = 0;
    if (zoomed) viewerViewport.focus({preventScroll:true});
  }
  viewerViewport.setAttribute('role','region');
  viewerViewport.setAttribute('aria-label','Image detail');
  viewerZoom.addEventListener('click', () => setZoom(!viewerViewport.classList.contains('enlarged')));
  viewerImage.addEventListener('click', () => viewerZoom.click());

  function playback(playing) {
    const photo = currentPhotos[currentIndex];
    viewerImage.src = playing ? photo.src : photo.still;
    play.textContent = playing ? 'Stop demo' : 'Play demo';
    play.setAttribute('aria-pressed',String(playing));
  }
  play.addEventListener('click', () => playback(play.getAttribute('aria-pressed') !== 'true'));
  document.addEventListener('atlas-motion', () => {
    if (viewer.open && !play.hidden && document.documentElement.classList.contains('paused')) playback(false);
  });

  function showPhoto(index) {
    if (!currentPhotos.length) return;
    currentIndex = (index + currentPhotos.length) % currentPhotos.length;
    const photo = currentPhotos[currentIndex];
    setZoom(false);
    play.hidden = !photo.still;
    if (photo.still) playback(false);
    else viewerImage.src = photo.src;
    viewerImage.alt = photo.alt;
    viewerCaption.textContent = photo.caption || photo.alt;
    viewerCount.textContent = `${currentIndex + 1} / ${currentPhotos.length}`;
    viewerOriginal.href = photo.src;
    viewerPrev.hidden = viewerNext.hidden = viewerCount.hidden = currentPhotos.length < 2;
  }

  viewerPrev.addEventListener('click', () => showPhoto(currentIndex - 1));
  viewerNext.addEventListener('click', () => showPhoto(currentIndex + 1));
  viewerClose.addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', event => {
    if (currentPhotos.length < 2 || viewerViewport.classList.contains('enlarged') ||
        event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(currentIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    viewerImage.removeAttribute('src');
    viewerImage.alt = '';
    viewerOriginal.removeAttribute('href');
    currentPhotos = [];
    if (photoTrigger?.isConnected) photoTrigger.focus();
    photoTrigger = null;
  });

  // Render navigation symbols as vectors, never as platform emoji glyphs.
  function setIconText(node, text, external = false) {
    node.replaceChildren();
    for (const part of String(text).split(/([↗→←↑↓×])(?:[\uFE0E\uFE0F])?/u)) {
      if (!part) continue;
      if (!Object.hasOwn(arrowPaths, part)) {
        node.append(document.createTextNode(part));
        continue;
      }
      const ns = 'http://www.w3.org/2000/svg';
      const icon = document.createElementNS(ns, 'svg');
      const attrs = { class: 'atlas-arrow', viewBox: '0 0 24 24', width: '16', height: '16',
        fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8',
        'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'aria-hidden': 'true', focusable: 'false' };
      for (const [key, value] of Object.entries(attrs)) icon.setAttribute(key, value);
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', external && part === '↗' ? 'M6 18L18 6M8 6h10v10' : arrowPaths[part]);
      icon.append(path);
      node.append(icon);
    }
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) {
      if (tag === 'a' || tag === 'button' || className === 'photo-hint') {
        setIconText(node, text, className === 'story-external-link' || className === 'photo-viewer-original');
      } else node.textContent = text;
    }
    return node;
  }

  function safeUrl(value) {
    if (!value) return null;
    try {
      const url = new URL(value, document.baseURI);
      return ['http:', 'https:', 'file:'].includes(url.protocol) ? url.href : null;
    } catch {
      return null;
    }
  }

  function storyDate(story) {
    const date = /^(\d{4})(?:-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?)?$/.exec(story.date || '');
    if (date) {
      const [, year, month, day] = date;
      const label = month ? new Intl.DateTimeFormat('en-GB', {
        month: 'short', year: 'numeric', ...(day ? { day: 'numeric' } : {}), timeZone: 'UTC'
      }).format(new Date(`${year}-${month}-${day || '01'}T00:00:00Z`)) : year;
      const hint = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(story.sortHint || '');
      if (!month && hint && hint[1] === year) return { key: `${story.sortHint}-99`, label: `${year} · Approx. order` };
      return { key: `${year}-${month || '99'}-${day || '99'}`, label };
    }
    const ay = /^(\d{4})\/(\d{2})$/.exec(story.academicYear || '');
    if (ay) return { key: `${ay[1]}-08-00`, label: `AY${story.academicYear}` };
    return { key: '9999-99-99', label: 'Date to confirm' };
  }

  function renderStoryCard(story, compact = false) {
    const article = element('article', 'story-card');
    const candidates = Array.isArray(story.images) && story.images.length
      ? story.images
      : [{ src: story.image, alt: story.imageAlt }];
    const photos = candidates.filter(photo => photo && safeUrl(photo.src)).map(photo => ({
      src: safeUrl(photo.src),
      still: /\.gif$/i.test(photo.src) ? photo.src.replace('assets/photos/','assets/atlas/').replace(/\.gif$/i,'.webp') : null,
      alt: photo.alt || story.title,
      caption: photo.caption || photo.alt || story.title
    }));
    if (photos.length) {
      const gallery = element('div', !compact && photos.length > 1 ? 'story-photo-gallery' : 'story-photo-single');
      for (const [index, photo] of (compact ? photos.slice(0, 1) : photos).entries()) {
        const image = document.createElement('img');
        image.src = photo.still || photo.src;
        image.alt = photo.alt;
        image.loading = 'lazy';
        image.decoding = 'async';
        const photoLink = element('a', 'story-photo');
        photoLink.href = photo.src;
        photoLink.target = '_blank';
        photoLink.rel = 'noopener noreferrer';
        photoLink.setAttribute('aria-label', `View ${story.title}: ${photo.caption}`);
        if (/certificate|award letter|transcript/i.test(photo.alt)) photoLink.classList.add('document-image');
        const hint = photo.still ? 'View demo ↗' : photos.length > 1 ? (compact ? `${photos.length} photos ↗` : `${index + 1} / ${photos.length} ↗`) : 'View photo ↗';
        photoLink.append(image, element('span', 'photo-hint', hint));
        if (typeof viewer.showModal === 'function') {
          photoLink.setAttribute('aria-haspopup', 'dialog');
          photoLink.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            photoTrigger = photoLink;
            viewerTitle.textContent = story.title;
            currentPhotos = photos;
            showPhoto(index);
            viewer.showModal();
            viewerClose.focus();
          });
        }
        gallery.append(photoLink);
      }
      article.append(gallery);
    }
    article.append(
      element('span', 'story-status', story.status),
      element('h3', '', story.title),
      element('p', '', compact && story.description.length > 180 ? story.description.slice(0, 177).replace(/\s+\S*$/, '') + '…' : story.description)
    );
    const linkUrl = compact ? null : safeUrl(story.url);
    if (linkUrl) {
      const link = element('a', 'story-external-link', story.linkLabel || 'Read more ↗');
      link.href = linkUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      article.append(link);
    }
    return article;
  }

  function openStory(story, trigger) {
    if (typeof storyDialog.showModal !== 'function') return;
    if (storyDialog.open) return;
    storyTrigger = trigger;
    reading = orderedStories.filter(item => !selected || item.story.landmark === selected.id);
    storyDialog.showModal();
    read(reading.findIndex(item => item.story === story));
  }

  const route = new URL(document.baseURI);
  const key = route.searchParams.get('district');
  // Campus events moved to Campus Commons in V1.7. Retain legacy bookmarks.
  if (key === 'memories' && route.hash === '#events-square') {
    window.location.replace(new URL('district.html?district=campus', route).href);
    return;
  }
  if (!Object.hasOwn(districts, key) || !Object.hasOwn(cityLocations, key)) {
    byId('district-title').textContent = 'Choose a district';
    byId('district-summary').textContent = 'This location is not in the city directory.';
    byId('district-explore').hidden = true;
    byId('district-collections').hidden = true;
  }
  const themes = {engineering:'#a3d9d0', innovation:'#d7b687', industry:'#b4c4df', memories:'#a5c5a5', milestones:'#dfc08c', projects:'#c4c2ee', campus:'#cad6ae'};
  const other = byId('other-districts');
  for (const [id, item] of Object.entries(districts)) {
    if (id === key) continue;
    const link = element('a', 'other-district', `${item.no} / ${item.title} ↗`);
    link.href = `district.html?district=${id}`;
    other.append(link);
  }
  if (!Object.hasOwn(districts, key) || !Object.hasOwn(cityLocations, key)) return;
  const district = districts[key];
  const map = cityLocations[key];
  document.body.style.setProperty('--district-accent', themes[key]);
  document.title = `${district.title} — University City`;
  byId('district-current').textContent = district.title;
  byId('district-kicker').textContent = `DISTRICT ${district.no} / UNIVERSITY ATLAS`;
  byId('district-title').textContent = district.title;
  byId('district-summary').textContent = district.summary;
  const stats = byId('district-stats');
  for (const [value, label] of [[map.places.length, 'Locations'], [district.stories.length, 'Stories']]) {
    const stat = element('div', 'district-stat');
    stat.append(element('strong', '', String(value).padStart(2, '0')), element('span', '', label));
    stats.append(stat);
  }
  // Fallback coordinates are percentages of the full district print. Each
  // outline follows a building and has a keyboard-equivalent numbered button.
  const prints = {
    engineering: {
      name: 'Inside the quarter',
      alt: 'An orbital research tower, robot arena, sensing lab, maritime basin and electronics workshop linked by a shuttle loop.',
      locations: [
        [46.8,10.61,'M38 20 43 10 53 11 58 22 58 51 38 51Z'],
        [73.17,30,'M60 44 69 29 81 29 88 47 87 64 62 65Z'],
        [16.4,49,'M12 53 27 43 32 56 28 72 14 71Z'],
        [49.96,83,'M35 52 54 52 61 72 57 78 34 78Z','south'],
        [29,28,'M19 39 26 27 36 29 37 48 31 51 27 42 19 47Z']
      ]
    },
    innovation: {
      name: 'Across the canal',
      alt: 'An arched bridge joins the grass roofs of the Singtel hub to the petal-shaped TTSH collaboration centre.',
      locations: [
        [28,19,'M12 43 21 28 34 17 44 52 47 63 31 71 13 65Z'],
        [72,21,'M56 37 63 23 81 21 86 42 84 65 68 70 58 60Z']
      ]
    },
    industry: {
      name: 'Along the quay',
      alt: 'A cargo ship passes the loading crane, sawtooth roofs and terraced research centre.',
      locations: [
        [33,20,'M9 30 28 19 51 22 49 56 32 62 10 56Z'],
        [70,19,'M57 30 65 18 79 20 87 35 83 59 70 65 56 55Z']
      ]
    },
    memories: {
      name: 'Beside the lake',
      alt: 'A lantern boat drifts between a flowering garden and a lakeside pavilion with gold-edged eaves.',
      locations: [
        [71,20,'M56 32 71 19 86 32 83 61 71 70 58 57Z'],
        [28,15,'M6 29 19 14 33 16 43 32 39 55 27 67 12 58Z']
      ]
    },
    milestones: {
      name: 'Around the fountain',
      alt: 'A brass celestial monument between a fan-shaped forum and a series of graduation arches.',
      locations: [
        [50,15,'M40 23 50 15 60 22 62 53 49 58 38 52Z'],
        [23,24,'M8 33 16 22 31 25 38 42 33 64 17 69 9 55Z'],
        [76,30,'M68 37 77 29 86 34 89 54 81 69 67 62Z']
      ]
    },
    projects: {
      name: 'On the workbench',
      alt: 'String lights connect a timber game studio to a systems workshop with an illuminated network above its roof and a rover track below.',
      locations: [
        [32,15,'M10 41 30 15 44 41 44 59 29 66 12 58Z'],
        [69,16,'M53 42 64 16 73 16 84 44 83 65 70 77 52 73Z']
      ]
    },
    campus: {
      name: 'Around the green',
      alt: 'Planted, rounded towers overlook the courtyard between an open performance stage and a community sports hall.',
      locations: [
        [50,12,'M37 23 48 11 61 20 61 50 50 58 38 52Z'],
        [77,34,'M65 46 75 34 86 36 92 51 89 68 71 73 63 60Z'],
        [23,30,'M9 39 31 29 38 50 34 69 13 72 9 59Z']
      ]
    }
  };
  const print = prints[key];
  const pins = byId('district-pins');
  const list = byId('district-locations');
  const stage = byId('district-map');
  document.body.classList.add('atlas-district');
  stage.classList.add('atlas-stage');
  stage.dataset.world = key;
  const poster = element('img', 'poster');
  poster.src = 'assets/atlas/' + key + '.webp';
  poster.alt = print.alt;
  stage.prepend(poster);
  pins.classList.add('atlas-pins');
  stage.after(element('div', 'atlas-toolbar'));
  const panel = document.querySelector('.district-location-panel');
  const preview = element('div','landmark-preview');
  list.after(preview);
  function previewStory(place,entries) {
    preview.replaceChildren();
    if (!place || !entries.length) return;
    const {story,date} = entries[0];
    const button = element('button','preview-story');
    button.type = 'button';
    const label = element('span','preview-label',entries.length > 1 ? 'First of '+entries.length+' stories' : date.label);
    const title = element('span','preview-title',story.title);
    const action = element('span','preview-action');
    setIconText(action,'Read story ↗');
    button.append(label,title,action);
    button.addEventListener('click',()=>openStory(story,button));
    preview.append(button);
  }
  panel.querySelector('h2').textContent = print.name;
  panel.querySelector('p').textContent = 'Choose a landmark to look closer, or go straight to its stories.';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let selected = null;
  const filters = byId('archive-filters');
  const archiveCount = byId('archive-count');
  const orderedStories = district.stories.map(story => ({ story, date: storyDate(story) }))
    .sort((a, b) => a.date.key.localeCompare(b.date.key));

  function renderArchive(place) {
    const entries = orderedStories.filter(item => !place || item.story.landmark === place.id);
    previewStory(place,entries);
    const section = element('section', 'archive-collection');
    section.id = place ? place.id : 'district-archive-grid';
    const grid = element('div', 'location-story-grid chronological-grid');
    for (const { story, date } of entries) {
      const card = renderStoryCard(story, true);
      card.dataset.dateKey = date.key;
      const location = map.places.find(item => item.id === story.landmark);
      const meta = element('div', 'archive-card-meta');
      meta.append(element('span', 'archive-card-date', date.label));
      if (location) meta.append(element('span', 'archive-card-location', location.title));
      card.prepend(meta);
      const open = element('button', 'open-story-card', 'Open story ↗');
      open.type = 'button';
      open.setAttribute('aria-label', 'Open story · ' + story.title);
      open.addEventListener('click', () => openStory(story, open));
      card.append(open);
      grid.append(card);
    }
    if (!entries.length) grid.append(element('p', 'archive-empty', 'No stories have been added to this location yet.'));
    section.append(grid);
    groups.replaceChildren(section);
    archiveCount.textContent = `${entries.length} ${entries.length === 1 ? 'story' : 'stories'} · Earliest to latest`;
    for (const button of filters.children) button.setAttribute('aria-pressed', String(button.dataset.place === (place?.id || '')));
  }

  function focusPlace(place, syncUrl = true) {
    selected = place;
    byId('map-view-label').textContent = place ? 'LANDMARK VIEW' : 'DISTRICT VIEW';
    byId('district-map-hint').textContent = place ? place.title : 'Choose a numbered landmark.';
    const open = byId('district-open');
    open.href = place ? `#${place.id}` : '#district-collections';
    const matches = district.stories.filter(s => s.landmark === place?.id);
    setIconText(open, !place ? 'Explore all locations ↓' : matches.length === 1
      ? 'Open story ↗' : 'Browse ' + matches.length + ' stories ↓');
    stage.dataset.selected = String(map.places.indexOf(place));
    stage.dispatchEvent(new Event('atlas-focus'));
    for (const el of [...pins.children, ...list.querySelectorAll('button')]) {
      el.setAttribute('aria-pressed', String(el.dataset.place === place?.id));
    }
    renderArchive(place);
    // Keep shareable landmark links without jumping away from the map.
    if (syncUrl && ['http:', 'https:', 'file:'].includes(window.location.protocol)) {
      const url = new URL(window.location.href);
      url.hash = place ? place.id : '';
      try { history.replaceState(null, '', url); } catch { /* The archive remains usable if history is restricted. */ }
    }
  }

  function scrollToArchive() {
    byId('district-collections').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
  }

  function addFilter(place) {
    const button = element('button', 'archive-filter', place ? place.title : 'All locations');
    button.type = 'button';
    button.dataset.place = place?.id || '';
    button.addEventListener('click', () => focusPlace(place));
    filters.append(button);
  }
  addFilter(null);
  map.places.forEach((place, index) => {
    addFilter(place);
    const number = String(index + 1).padStart(2, '0');
    const pin = element('button', 'district-map-pin', number);
    pin.type = 'button'; pin.dataset.place = place.id;
    pin.setAttribute('aria-label', `Focus ${place.title}`);
    pin.addEventListener('click', () => {
      if (selected?.id === place.id) scrollToArchive();
      else {
        const keyboard = document.activeElement === pin;
        focusPlace(place);
        if (keyboard) byId('district-open').focus({preventScroll:true});
      }
    });
    const [x,y,outline,side='north'] = print.locations[index];
    pin.style.left = x + '%';
    pin.style.top = y + '%';
    pin.dataset.outline = outline;
    pin.classList.add(side);
    pin.title = place.title;
    pins.append(pin);
    const row = element('div', 'district-location-row');
    const choice = element('button', 'district-location-focus');
    choice.type = 'button'; choice.dataset.place = place.id;
    choice.append(element('span', 'location-index', number), element('span', 'location-name', place.title));
    choice.addEventListener('click', () => {
      focusPlace(place);
      if (stage.getBoundingClientRect().top < 0) {
        stage.parentElement.scrollIntoView({behavior:reduce.matches ? 'auto':'smooth', block:'center'});
      }
    });
    const jump = element('a', 'district-location-jump', 'View ↗');
    jump.href = `#${place.id}`;
    jump.setAttribute('aria-label', `Browse ${place.title}`);
    jump.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); focusPlace(place); scrollToArchive();
    });
    row.append(choice, jump); list.append(row);
  });
  byId('district-open').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (selected && typeof storyDialog.showModal === 'function') {
      const matches = district.stories.filter(s => s.landmark === selected.id);
      if (matches.length === 1) return openStory(matches[0], event.currentTarget);
    }
    scrollToArchive();
  });
  byId('district-reset').addEventListener('click', () => focusPlace(null));
  // Direct links from the journey select their landmark before the archive is rendered.
  const place = map.places.find(p => p.id === route.hash.slice(1));
  focusPlace(place || null, false);
  if (place) requestAnimationFrame(() => byId('district-collections').scrollIntoView({behavior:'instant'}));
  window.addEventListener('hashchange', () => {
    const anchor = window.location.hash.slice(1);
    const target = map.places.find(p => p.id === anchor);
    if (target) { focusPlace(target, false); scrollToArchive(); }
    else if (!anchor) focusPlace(null, false);
  });
})();
