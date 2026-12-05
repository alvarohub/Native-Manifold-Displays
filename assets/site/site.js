// Small helpers shared by the project pages (landing, gallery, studios hub). No dependencies, no build step.
(function () {
  const REPO = 'https://github.com/alvarohub/Native-Manifold-Displays';
  const KEYWORDS = /^(?:let|const|var|function|return|if|else|for|of|in|new|try|catch|throw|class|import|export|from|async|await|true|false|null|undefined)$/;

  const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Tiny JS highlighter: comments, strings, numbers, keywords.
  function highlight(code) {
    const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;
    let out = '';
    let last = 0;
    let m;
    while ((m = re.exec(code))) {
      out += escapeHtml(code.slice(last, m.index));
      last = re.lastIndex;
      const [text, comment, string, number, word] = m;
      if (comment) out += `<span class="tok-c">${escapeHtml(text)}</span>`;
      else if (string) out += `<span class="tok-s">${escapeHtml(text)}</span>`;
      else if (number) out += `<span class="tok-n">${text}</span>`;
      else out += KEYWORDS.test(word) ? `<span class="tok-k">${word}</span>` : word;
    }
    return out + escapeHtml(code.slice(last));
  }

  // An iframe that loads when mostly visible and is released when scrolled away, so a page full of live
  // WebGL sketches never exceeds the browser's context limit. The page can be scrolled over a stage:
  // click it to interact, move the mouse away to scroll again.
  function lazyStage(stage, src, title) {
    const frame = document.createElement('iframe');
    frame.title = title;
    frame.setAttribute('allow', 'camera; fullscreen');
    const hint = document.createElement('div');
    hint.className = 'hint';
    hint.textContent = 'click to interact';
    stage.append(frame, hint);
    let timer = 0;

    const load = () => {
      if (frame.dataset.live) return;
      frame.dataset.live = '1';
      frame.src = src;
    };
    frame.addEventListener('load', () => {
      if (!frame.dataset.live) return;
      stage.classList.add('live');
      // Embedded, the card already shows the title and description: hide the sketch's own caption.
      const doc = frame.contentDocument;
      if (doc?.head && !doc.querySelector('.caption [id]')) {
        const style = doc.createElement('style');
        style.textContent = '.caption { display: none !important; }';
        doc.head.append(style);
      }
    });
    const unload = () => {
      clearTimeout(timer);
      if (!frame.dataset.live) return;
      delete frame.dataset.live;
      frame.src = 'about:blank';
      stage.classList.remove('live', 'active');
    };

    new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.intersectionRatio >= 0.3) {
            clearTimeout(timer);
            timer = setTimeout(load, 120);
          } else if (e.intersectionRatio === 0) unload();
        }
      },
      { threshold: [0, 0.3] },
    ).observe(stage);

    stage.addEventListener('click', () => stage.classList.add('active'));
    stage.addEventListener('mouseleave', () => stage.classList.remove('active'));
  }

  async function copyText(text, button) {
    try {
      await navigator.clipboard.writeText(text);
      const old = button.textContent;
      button.textContent = 'Copied ✓';
      setTimeout(() => (button.textContent = old), 1400);
    } catch {
      button.textContent = 'Select & copy';
    }
  }

  // Turn every <pre class="code" data-copy> into a block with a copy button and highlighting.
  function enhanceCode(root = document) {
    for (const pre of root.querySelectorAll('pre.code[data-highlight]')) {
      const text = pre.textContent;
      pre.innerHTML = highlight(text);
      const wrap = document.createElement('div');
      wrap.className = 'codewrap';
      pre.replaceWith(wrap);
      wrap.append(pre);
      const button = document.createElement('button');
      button.className = 'btn small';
      button.textContent = 'Copy';
      button.addEventListener('click', () => copyText(text, button));
      wrap.append(button);
    }
  }

  window.Site = { REPO, blob: (path) => `${REPO}/blob/main/${path}`, tree: (path) => `${REPO}/tree/main/${path}`, highlight, lazyStage, copyText, enhanceCode };
})();
