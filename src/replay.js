// Payment replay lab. The ledger functions are pure so build.mjs can check the
// fixture with the same code the browser runs.

export function createLedger(openingBalanceMinor = 0) {
  return { balanceMinor: openingBalanceMinor, seen: new Set(), entries: [] };
}

export function deliver(ledger, event) {
  if (ledger.seen.has(event.id)) return 'already-recorded';
  ledger.seen.add(event.id);
  ledger.entries.push({ id: event.id, label: event.label, amountMinor: event.amountMinor });
  ledger.balanceMinor += event.amountMinor;
  return 'recorded';
}

export function formatMoney(minor, currency, fractionDigits) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(minor / 10 ** fractionDigits);
}

export const outcomeLabel = {
  recorded: 'Recorded',
  'already-recorded': 'Already recorded',
};

function init() {
  const root = document.getElementById('replay-lab');
  const dataEl = document.getElementById('replay-data');
  if (!root || !dataEl) return;

  const fixture = JSON.parse(dataEl.textContent);
  const money = (minor) => formatMoney(minor, fixture.currency, fixture.fractionDigits);
  const eventsById = new Map(fixture.events.map((e) => [e.id, e]));
  const out = (name) => root.querySelector(`[data-out="${name}"]`);

  const nextButton = root.querySelector('[data-next]');
  const resetButton = root.querySelector('[data-reset]');
  const total = out('balance');
  const count = out('count');
  const log = out('log');
  const status = out('status');

  let ledger;
  let cursor;

  function line(text, className) {
    const li = document.createElement('li');
    li.textContent = text;
    if (className) li.className = className;
    return li;
  }

  function render() {
    const done = cursor >= fixture.steps.length;
    const n = ledger.entries.length;
    total.textContent = money(ledger.balanceMinor);
    count.textContent = `${n} ${n === 1 ? 'entry' : 'entries'}`;
    nextButton.disabled = done;
    nextButton.textContent = done ? 'Replay complete' : fixture.steps[cursor].button;
    resetButton.disabled = cursor === 0;
  }

  function start() {
    ledger = createLedger(fixture.openingBalanceMinor);
    cursor = 0;
    log.replaceChildren(line('Waiting for the first delivery.', 'quiet'));
    render();
  }

  nextButton.addEventListener('click', () => {
    if (cursor >= fixture.steps.length) return;
    const step = fixture.steps[cursor];
    const event = eventsById.get(step.eventId);
    if (!event) {
      status.textContent = `No event with ID ${step.eventId} in the fixture.`;
      return;
    }
    const outcome = deliver(ledger, event);
    if (
      outcome !== step.expectedOutcome ||
      ledger.balanceMinor !== step.expectedBalanceMinor ||
      ledger.entries.length !== step.expectedEntryCount
    ) {
      console.error('Replay result differs from the fixture', { step, outcome, ledger });
    }
    if (cursor === 0) log.replaceChildren();
    log.append(line(`${event.id} · ${outcomeLabel[outcome]} · ${money(ledger.balanceMinor)}`, `log-${outcome}`));
    status.textContent = step.feedback;
    cursor += 1;
    render();
    if (nextButton.disabled) resetButton.focus({ preventScroll: true });
  });

  resetButton.addEventListener('click', () => {
    start();
    status.textContent = `Ledger reset to ${money(ledger.balanceMinor)}.`;
    nextButton.focus({ preventScroll: true });
  });

  start();
  root.hidden = false;
  document.getElementById('replay-static').hidden = true;
}

if (typeof document !== 'undefined') init();
