// Case studies open with CSS :target, so they work without JavaScript.
// This only moves focus and updates the tab title when a fragment changes.
const homeTitle = document.title;

function visit() {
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
