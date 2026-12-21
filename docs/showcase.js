(() => {
  const root = document.querySelector('[data-showcase]');
  const dataEl = document.getElementById('showcase-data');
  if (!root || !dataEl) return;

  let editors;
  try {
    editors = JSON.parse(dataEl.textContent);
  } catch (_) {
    return;
  }

  const word = root.querySelector('[data-showcase-word]');
  const repo = root.querySelector('[data-showcase-repo]');
  const cta = root.querySelector('[data-showcase-cta]');
  const tabs = [...root.querySelectorAll('.showcase-tab')];
  const layers = [...root.querySelectorAll('.showcase-icon, .showcase-shot')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const INTERVAL = 2000;
  const LAST_HOLD = 5000;
  const SWAP_DELAY = 150;

  let index = 0;
  let timer = null;
  let paused = false;

  function show(next) {
    index = (next + editors.length) % editors.length;
    const editor = editors[index];
    root.dataset.editor = editor.key;

    tabs.forEach((tab) => {
      const on = tab.dataset.editor === editor.key;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-pressed', String(on));
    });

    layers.forEach((el) => {
      const on = el.dataset.editor === editor.key;
      el.classList.toggle('is-active', on);
      if (el.classList.contains('showcase-shot')) {
        if (on) {
          el.removeAttribute('tabindex');
          el.removeAttribute('aria-hidden');
        } else {
          el.setAttribute('tabindex', '-1');
          el.setAttribute('aria-hidden', 'true');
        }
      }
    });

    if (cta) cta.href = editor.url;
    if (repo) repo.textContent = editor.repo;

    if (!word) return;
    if (reduceMotion.matches) {
      word.textContent = editor.name;
      return;
    }
    word.classList.add('is-leaving');
    window.setTimeout(() => {
      word.textContent = editor.name;
      word.classList.remove('is-leaving');
      word.classList.add('is-entering');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => word.classList.remove('is-entering'));
      });
    }, SWAP_DELAY);
  }

  function start() {
    stop();
    if (paused || reduceMotion.matches) return;
    const delay = index === editors.length - 1 ? LAST_HOLD : INTERVAL;
    timer = window.setTimeout(() => {
      show(index + 1);
      start();
    }, delay);
  }

  function stop() {
    window.clearTimeout(timer);
    timer = null;
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      show(i);
      paused = true;
      stop();
    });
  });

  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', (event) => {
    if (!root.contains(event.relatedTarget)) start();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
  reduceMotion.addEventListener('change', start);

  root.dataset.editor = editors[0].key;
  start();
})();
