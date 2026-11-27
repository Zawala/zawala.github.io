// Showcase scenes: the motion is CSS. This only rotates the study questions
// and runs each section's pause button.

function initStudy(fig) {
  const dataEl = fig.querySelector('.qa-data');
  const ask = fig.querySelector('.bubble.ask');
  if (!dataEl || !ask) return;
  const qa = JSON.parse(dataEl.textContent);
  const q = fig.querySelector('[data-qa="q"]');
  const a = fig.querySelector('[data-qa="a"]');
  const cites = fig.querySelector('[data-qa="cites"]');
  let i = 0;
  ask.addEventListener('animationiteration', () => {
    i = (i + 1) % qa.length;
    q.textContent = qa[i].q;
    a.textContent = qa[i].a;
    cites.replaceChildren(
      ...qa[i].cites.map((c) => {
        const span = document.createElement('span');
        span.textContent = c;
        return span;
      }),
    );
  });
}

function init() {
  document.querySelectorAll('.scene-study').forEach(initStudy);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = [...document.querySelectorAll('[data-pause]')];
  const sync = () => buttons.forEach((b) => { b.hidden = reduce.matches; });
  sync();
  reduce.addEventListener('change', sync);

  buttons.forEach((btn) => {
    const section = document.getElementById(btn.dataset.pause);
    if (!section) return;
    btn.addEventListener('click', () => {
      const paused = section.classList.toggle('is-paused');
      btn.textContent = paused ? 'Play animations' : 'Pause animations';
    });
  });
}

if (typeof document !== 'undefined') init();
