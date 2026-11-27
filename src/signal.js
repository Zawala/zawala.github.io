// Network animation: the motion is pure CSS. This script only refreshes the
// screen each time a reading arrives, and wires up the pause button.

const RSRP_MIN = -105;
const RSRP_MAX = -88;
const HISTORY = 12;

function sparkPoints(history) {
  const step = 120 / (HISTORY - 1);
  return history
    .map((rsrp, i) => {
      const t = (Math.min(Math.max(rsrp, RSRP_MIN), RSRP_MAX) - RSRP_MIN) / (RSRP_MAX - RSRP_MIN);
      return `${(i * step).toFixed(1)},${(30 - t * 28).toFixed(1)}`;
    })
    .join(' ');
}

function init() {
  const fig = document.getElementById('signal-figure');
  const dataEl = document.getElementById('signal-data');
  if (!fig || !dataEl) return;

  const { samples } = JSON.parse(dataEl.textContent);
  const reading = fig.querySelector('.reading');
  const screen = fig.querySelector('.screen');
  const field = (name) => fig.querySelector(`[data-r="${name}"]`);
  const spark = field('spark');
  const pause = document.getElementById('signal-pause');

  // Seed the sparkline with the earlier samples so it isn't empty at first.
  const history = [];
  for (let i = 0; i < HISTORY; i++) history.push(samples[i % samples.length].rsrp);
  let index = 0;

  function show(sample) {
    field('rsrp').textContent = sample.rsrp;
    field('sinr').textContent = sample.sinr;
    field('cqi').textContent = sample.cqi;
    history.push(sample.rsrp);
    history.splice(0, history.length - HISTORY);
    spark.setAttribute('points', sparkPoints(history));
    screen.classList.remove('fresh');
    void screen.offsetWidth; // restart the highlight
    screen.classList.add('fresh');
  }

  spark.setAttribute('points', sparkPoints(history));
  reading?.addEventListener('animationiteration', () => {
    index = (index + 1) % samples.length;
    show(samples[index]);
  });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const syncPauseVisibility = () => { pause.hidden = reduce.matches; };
  syncPauseVisibility();
  reduce.addEventListener('change', syncPauseVisibility);

  pause.addEventListener('click', () => {
    const paused = fig.classList.toggle('is-paused');
    pause.textContent = paused ? 'Play animation' : 'Pause animation';
  });
}

if (typeof document !== 'undefined') init();
