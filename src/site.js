// Case studies open with CSS :target, so they work without JavaScript.
const homeTitle = document.title;
const menu = document.querySelector('.menu-toggle');
const nav = document.getElementById('main-nav');
const compact = matchMedia('(max-width: 780px)');

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}

function syncMenu() {
  menu.hidden = !compact.matches;
  closeMenu();
}

syncMenu();
compact.addEventListener('change', syncMenu);
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
});
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

function visit() {
  closeMenu();
  const id = decodeURIComponent(location.hash.slice(1));
  const dest = id && document.getElementById(id);
  if (!dest) {
    document.title = homeTitle;
    return;
  }
  const isCase = dest.matches('.case');
  const focusTarget = isCase ? dest.querySelector('h1') : dest;
  if (!focusTarget.hasAttribute('tabindex')) focusTarget.tabIndex = -1;
  focusTarget.focus({ preventScroll: true });
  if (isCase || id === 'home') window.scrollTo(0, 0);
  document.title = isCase ? `${focusTarget.textContent} | ${document.body.dataset.owner}` : homeTitle;
}

window.addEventListener('hashchange', visit);
if (location.hash) visit();
