// District selection and story rendering.
(() => {
  const byId = id => document.getElementById(id);
  const buttons = document.querySelectorAll('[data-choose]');
  const landmarks = document.querySelectorAll('.district-hit');
  const storyGrid = byId('story-grid');

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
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

  function renderStories(district) {
    byId('district-story-kicker').textContent = `DISTRICT ${district.no} / SELECTED STORIES`;
    byId('district-story-title').textContent = district.title;
    const fragment = document.createDocumentFragment();
    for (const story of district.stories) {
      const article = element('article', 'story-card');
      const imageUrl = safeUrl(story.image);
      if (imageUrl) {
        const image = document.createElement('img');
        image.src = imageUrl;
        image.alt = story.imageAlt || '';
        image.loading = 'lazy';
        article.append(image);
      }
      article.append(
        element('span', 'story-status', story.status),
        element('h3', '', story.title),
        element('p', '', story.description)
      );
      const linkUrl = safeUrl(story.url);
      if (linkUrl) {
        const link = element('a', '', 'Read more ↗');
        link.href = linkUrl;
        article.append(link);
      }
      fragment.append(article);
    }
    storyGrid.replaceChildren(fragment);
  }

  function choose(key, scroll = false) {
    const district = districts[key];
    if (!district) return;

    byId('choice-kicker').textContent = `NOW EXPLORING / ${district.no}`;
    byId('choice-title').textContent = district.title;
    byId('choice-summary').textContent = district.summary;
    byId('choice-badge').textContent = district.badge;

    buttons.forEach(button => {
      const selected = button.dataset.choose === key;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    landmarks.forEach(landmark => {
      const selected = landmark.dataset.district === key;
      landmark.classList.toggle('is-active', selected);
      landmark.setAttribute('aria-pressed', String(selected));
    });
    renderStories(district);

    if (scroll) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      byId('district-stories').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  }

  buttons.forEach(button => {
    button.addEventListener('click', () => choose(button.dataset.choose, button.classList.contains('district-card')));
  });
  landmarks.forEach(landmark => {
    landmark.addEventListener('click', () => choose(landmark.dataset.district));
    landmark.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        choose(landmark.dataset.district);
      }
    });
  });

  choose('engineering');
})();
