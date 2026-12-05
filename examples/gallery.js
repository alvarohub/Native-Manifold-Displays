// Gallery page: reads p5/manifest.json and builds one live card per example.
(async function () {
  const cards = document.getElementById('cards');
  const filters = document.getElementById('filters');
  const notice = document.getElementById('notice');
  const dialog = document.getElementById('src');
  const srcCode = document.getElementById('src-code');
  let currentSource = '';

  let manifest;
  try {
    const response = await fetch('p5/manifest.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    manifest = await response.json();
  } catch (error) {
    notice.className = 'notice';
    notice.textContent = `Could not load the gallery: ${error.message}. Serve the project over HTTP with npm run serve.`;
    return;
  }

  const items = manifest.examples;
  const nodes = new Map();

  for (const ex of items) {
    const card = document.createElement('article');
    card.className = 'card';
    card.id = ex.slug;
    card.innerHTML = `
      <div class="stage"><div class="poster">loading…</div></div>
      <div class="body">
        <h3></h3>
        <p></p>
        <div class="tags"></div>
        <div class="meta"></div>
        <div class="actions">
          <a class="btn small" href="p5/${ex.slug}/">Open full page ↗</a>
          <button class="btn small" type="button">Source</button>
        </div>
      </div>`;
    card.querySelector('h3').textContent = ex.title;
    card.querySelector('p').textContent = ex.blurb;
    card.querySelector('.meta').textContent = ex.interaction ?? '';
    for (const tag of ex.tags ?? []) {
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = tag;
      card.querySelector('.tags').append(span);
    }
    card.querySelector('button').addEventListener('click', () => showSource(ex));
    cards.append(card);
    Site.lazyStage(card.querySelector('.stage'), `p5/${ex.slug}/`, ex.title);
    nodes.set(ex.slug, card);
  }

  // Tag filters
  const tags = ['all', ...new Set(items.flatMap((ex) => ex.tags ?? []))];
  let active = 'all';
  const chips = tags.map((tag) => {
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.type = 'button';
    chip.textContent = tag;
    chip.setAttribute('aria-pressed', String(tag === active));
    chip.addEventListener('click', () => {
      active = tag;
      for (const c of chips) c.setAttribute('aria-pressed', String(c === chip));
      for (const ex of items) nodes.get(ex.slug).hidden = tag !== 'all' && !(ex.tags ?? []).includes(tag);
    });
    filters.append(chip);
    return chip;
  });

  async function showSource(ex) {
    document.getElementById('src-title').textContent = `${ex.title}: p5/${ex.slug}/sketch.js`;
    document.getElementById('src-open').href = Site.blob(`examples/p5/${ex.slug}/sketch.js`);
    srcCode.textContent = 'loading…';
    currentSource = '';
    const copy = document.getElementById('src-copy');
    copy.disabled = true;
    dialog.dataset.slug = ex.slug;
    dialog.showModal();
    try {
      const response = await fetch(`p5/${ex.slug}/sketch.js`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const source = await response.text();
      if (dialog.dataset.slug !== ex.slug) return;
      currentSource = source;
      srcCode.innerHTML = Site.highlight(currentSource);
      srcCode.scrollTop = 0;
      copy.disabled = false;
    } catch (error) {
      if (dialog.dataset.slug === ex.slug) srcCode.textContent = `Could not load the source: ${error.message}`;
    }
  }
  document.getElementById('src-close').addEventListener('click', () => dialog.close());
  document.getElementById('src-copy').addEventListener('click', (e) => Site.copyText(currentSource, e.target));
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  // Deep link: gallery/#svg-on-klein scrolls to a card.
  if (location.hash) nodes.get(location.hash.slice(1))?.scrollIntoView();
})();
