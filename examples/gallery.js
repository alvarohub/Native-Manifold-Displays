// Gallery page: reads p5/manifest.json and builds one section per group, one live card per example.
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

  // One section per group, in manifest order, with a jump link for each.
  for (const group of manifest.groups) {
    const members = items.filter((ex) => ex.group === group.id);
    if (!members.length) continue;
    const link = document.createElement('a');
    link.className = 'chip';
    link.href = `#${group.id}`;
    link.textContent = group.title;
    filters.append(link);

    const section = document.createElement('section');
    section.className = 'group';
    section.id = group.id;
    section.innerHTML = '<h2></h2><p class="group-blurb"></p><div class="cards"></div>';
    section.querySelector('h2').textContent = group.title;
    section.querySelector('p').textContent = group.blurb;
    cards.append(section);
    for (const ex of members) section.querySelector('.cards').append(card(ex));
  }

  function card(ex) {
    const node = document.createElement('article');
    node.className = 'card';
    node.id = ex.slug;
    node.innerHTML = `
      <div class="stage"><div class="poster">loading…</div></div>
      <div class="body">
        <h3></h3>
        <p></p>
        <p class="concept"><b>Shows:</b> <span></span></p>
        <div class="meta"></div>
        <div class="actions">
          <a class="btn small" href="p5/${ex.slug}/">Open full page ↗</a>
          <button class="btn small" type="button">Source</button>
        </div>
      </div>`;
    node.querySelector('h3').textContent = ex.title;
    node.querySelector('p').textContent = ex.blurb;
    node.querySelector('.concept span').textContent = ex.concept;
    const meta = node.querySelector('.meta');
    const keys = ex.keys ?? [];
    for (const [key, action] of keys.some(([k]) => k === 'drag') ? keys : [['drag', 'orbit'], ...keys]) {
      const item = document.createElement('span');
      const kbd = document.createElement('kbd');
      kbd.textContent = key;
      item.append(kbd, ` ${action}`);
      meta.append(item);
    }
    node.querySelector('button').addEventListener('click', () => showSource(ex));
    Site.lazyStage(node.querySelector('.stage'), `p5/${ex.slug}/`, ex.title);
    nodes.set(ex.slug, node);
    return node;
  }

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
