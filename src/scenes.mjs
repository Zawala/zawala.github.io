// Build-time drawings for the R&D and "for fun" showcases. Each scene returns
// HTML: an inline SVG for the artwork plus HTML overlays (speech bubbles,
// message chips, pop-up cards) so text stays legible at phone width.
// Motion is CSS only; scenes.js just swaps text and runs the pause buttons.

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pct = (v, total) => `${((v / total) * 100).toFixed(2)}%`;
// Cards take turns: each is visible for its share of the loop, with a short fade.
const popFrames = (n) => {
  const share = 100 / n;
  return `<style>@keyframes pop-${n} { 0% { opacity: 0; } ${(share * 0.08).toFixed(2)}%, ${(share * 0.88).toFixed(2)}% { opacity: 1; } ${share.toFixed(2)}%, 100% { opacity: 0; } }</style>`;
};

// ---- The helper robot: an original design (visor face, antenna bulb, chest panel, two legs). ----
// Local box is 100 x 134, feet at y = 134. Shoulders sit at (26, 76) and (74, 76).
export function robot({
  body = '#e8e6d9',
  accent = '#923f26',
  head = 'square',
  face = 'eyes',
  arms = '',
  front = '',
  hat = '',
  blink = '0s',
  cls = '',
} = {}) {
  const headShape =
    head === 'dome'
      ? `<path class="s" d="M22 62 V46 a28 26 0 0 1 56 0 V62 Z" fill="${body}"/>`
      : `<rect class="s" x="22" y="22" width="56" height="40" rx="12" fill="${body}"/>`;
  const eyes =
    face === 'bar'
      ? `<rect class="eyes" x="35" y="40" width="30" height="6" rx="3"/>`
      : `<g class="eyes"><circle cx="41" cy="43" r="4"/><circle cx="59" cy="43" r="4"/></g>`;
  return `<g class="bot ${cls}" style="--blink:${blink}">
      <line class="s" x1="50" y1="10" x2="50" y2="22"/><circle class="s bulb" cx="50" cy="8" r="4.5" fill="${accent}"/>
      ${headShape}
      <rect class="visor" x="29" y="${head === 'dome' ? 36 : 32}" width="42" height="20" rx="9"/>
      ${eyes}
      ${hat}
      <rect class="s" x="45" y="62" width="10" height="6" fill="${body}"/>
      <rect class="s" x="34" y="111" width="10" height="15" fill="${body}"/><rect class="s" x="56" y="111" width="10" height="15" fill="${body}"/>
      <rect class="foot" x="29" y="124" width="20" height="9" rx="4"/><rect class="foot" x="51" y="124" width="20" height="9" rx="4"/>
      <rect class="s" x="26" y="68" width="48" height="44" rx="9" fill="${body}"/>
      <rect class="s" x="36" y="78" width="28" height="13" rx="3" fill="#f6f3e9"/>
      <circle cx="43" cy="84.5" r="2.6" fill="${accent}"/><line class="s thin" x1="49" y1="84.5" x2="58" y2="84.5"/>
      ${arms}
      ${front}
    </g>`;
}
// A straight arm hanging from a shoulder; rotates about its top centre.
const arm = (side, cls = '', extra = '') => {
  const x = side === 'left' ? 22.5 : 70.5;
  return `<g class="arm ${cls}"><rect class="s" x="${x}" y="74" width="7" height="30" rx="3.5" fill="currentColor"/><circle class="s" cx="${x + 3.5}" cy="106" r="5" fill="currentColor"/>${extra}</g>`;
};
const place = (x, y, s, inner, flip = false) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${inner}</g>`;

// ---- study-assist: the robot answers a student's questions from an open book ----
function studyScene(p) {
  const W = 480;
  const H = 300;
  const book = `
      <g class="book">
        <path class="s" d="M20 96 L50 102 L50 132 L20 126 Z" fill="#f6f3e9"/>
        <path class="s" d="M80 96 L50 102 L50 132 L80 126 Z" fill="#f6f3e9"/>
        <path class="s page" d="M50 102 L76 97 L76 125 L50 132 Z" fill="#ece6d2"/>
        <line class="s thin" x1="26" y1="106" x2="44" y2="109"/><line class="s thin" x1="26" y1="113" x2="44" y2="116"/>
        <line class="s thin" x1="56" y1="109" x2="72" y2="106"/><line class="s thin" x1="56" y1="116" x2="72" y2="113"/>
      </g>`;
  const arms = `
      <path class="s" d="M28 78 Q12 92 20 108" fill="none" stroke-width="7" stroke-linecap="round"/>
      <path class="s" d="M72 78 Q88 92 80 108" fill="none" stroke-width="7" stroke-linecap="round"/>`;
  const bot = robot({ body: '#d8e1b8', arms, front: book, blink: '1.1s', cls: 'reader' });
  const qa = p.qa[0];
  return `
    <div class="stage" style="aspect-ratio:${W}/${H}">
      <svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
        <line class="ground" x1="10" y1="284" x2="470" y2="284"/>
        <g class="person">
          <rect class="s" x="92" y="232" width="13" height="50" rx="5" fill="#242820"/>
          <rect class="s" x="112" y="232" width="13" height="50" rx="5" fill="#242820"/>
          <rect class="foot" x="86" y="278" width="22" height="8" rx="4"/><rect class="foot" x="110" y="278" width="22" height="8" rx="4"/>
          <path class="s" d="M84 238 V178 q0 -22 24 -22 h2 q24 0 24 22 V238 Z" fill="#923f26"/>
          <path class="s person-arm" d="M130 182 Q156 172 160 146" fill="none" stroke-width="9" stroke-linecap="round"/>
          <circle class="s" cx="161" cy="141" r="7" fill="#9a6b4f"/>
          <path class="s" d="M88 184 Q80 212 92 232" fill="none" stroke-width="9" stroke-linecap="round"/>
          <rect class="s" x="102" y="140" width="14" height="18" fill="#9a6b4f"/>
          <circle class="s" cx="109" cy="122" r="24" fill="#9a6b4f"/>
          <path class="s" d="M85 120 q2 -28 26 -27 q22 1 22 22 q-12 -8 -24 -6 q-14 2 -24 11 Z" fill="#242820"/>
          <circle cx="121" cy="125" r="2.4" fill="#242820"/>
          <path class="s thin" d="M120 136 q5 3 9 0" fill="none"/>
        </g>
        ${place(276, 111, 1.3, bot)}
      </svg>
      <p class="bubble ask" data-qa="q">${esc(qa.q)}</p>
      <p class="bubble think" aria-hidden="true"><span></span><span></span><span></span></p>
      <div class="bubble answer"><p data-qa="a">${esc(qa.a)}</p><p class="cites" data-qa="cites">${qa.cites.map((c) => `<span>${esc(c)}</span>`).join('')}</p></div>
    </div>
    <script type="application/json" class="qa-data">${JSON.stringify(p.qa).replace(/</g, '\\u003c')}</script>`;
}

// ---- whatsapp-agent: messages ride a belt; the robot tags each and throws it into a funnel ----
function conveyorScene(p) {
  const W = 720;
  const H = 380;
  const OY = 50; // headroom above the robot so a lifted message never leaves the frame
  const beltTop = 214;
  const funnelX = (i) => 398 + i * 74;
  const funnels = p.funnels.map((f, i) => {
    const x = funnelX(i);
    return `<g class="funnel${f.id === 'human' ? ' funnel-human' : ''}">
        <path class="s" d="M${x - 30} 176 L${x + 30} 176 L${x + 8} 222 L${x - 8} 222 Z"/>
        <rect class="s" x="${x - 8}" y="222" width="16" height="16"/>
        <rect class="s bin" x="${x - 24}" y="246" width="48" height="40" rx="4"/>
      </g>`;
  });
  const rollers = Array.from({ length: 7 }, (_, i) => `<circle class="s roller" cx="${30 + i * 36}" cy="${beltTop + 11}" r="7"/>`).join('');
  const throwArm = arm('right', 'thrower');
  const bot = robot({ body: '#e4b08b', accent: '#242820', arms: `${arm('left')}${throwArm}`, blink: '0.4s', cls: 'sorter' });

  // One keyframe set per message: belt -> robot -> overhead -> its funnel.
  const cycle = p.messages.length * 2.5;
  const at = (s) => `${((s / cycle) * 100).toFixed(2)}%`;
  const keyframes = p.messages
    .map((m, i) => {
      const fi = p.funnels.findIndex((f) => f.id === m.to);
      if (fi < 0) throw new Error(`whatsapp-agent message ${i + 1}: no funnel "${m.to}"`);
      const fx = pct(funnelX(fi), W);
      return `@keyframes msg-${i} {
  0% { left: 17%; top: ${pct(beltTop + OY, H)}; opacity: 0; transform: translate(-50%, -100%) scale(1); }
  ${at(0.25)} { opacity: 1; }
  ${at(1.6)} { left: 33%; top: ${pct(beltTop + OY, H)}; transform: translate(-50%, -100%) scale(1); }
  ${at(2.0)} { left: 42%; top: ${pct(150 + OY, H)}; transform: translate(-50%, -100%) scale(1); }
  ${at(2.5)} { left: 42%; top: ${pct(150 + OY, H)}; transform: translate(-50%, -100%) scale(1); opacity: 1; }
  ${at(3.05)} { left: ${fx}; top: ${pct(172 + OY, H)}; transform: translate(-50%, -100%) scale(0.55); opacity: 1; }
  ${at(3.35)}, 100% { left: ${fx}; top: ${pct(196 + OY, H)}; transform: translate(-50%, -100%) scale(0.15); opacity: 0; }
}`;
    })
    .join('\n');
  const tagFrames = `@keyframes tag-on {
  0%, ${at(1.75)} { opacity: 0; transform: translateY(4px); }
  ${at(1.95)}, ${at(3.1)} { opacity: 1; transform: none; }
  ${at(3.3)}, 100% { opacity: 0; }
}`;

  const chips = p.messages
    .map(
      (m, i) => `
      <p class="chip${m.to === 'human' ? ' to-human' : ''}" style="animation-name:msg-${i};animation-delay:${i * 2.5}s">${esc(m.text)}<span class="intent" style="animation-delay:${i * 2.5}s">${esc(m.tag)}</span></p>`,
    )
    .join('');
  const labels = p.funnels
    .map((f, i) => `<span class="funnel-label${f.id === 'human' ? ' human' : ''}" style="left:${pct(funnelX(i), W)}">${esc(f.label)}</span>`)
    .join('');

  return `
    <style>${keyframes}\n${tagFrames}\n#${p.id} { --cycle: ${cycle}s; }</style>
    <div class="stage" style="aspect-ratio:${W}/${H}">
      <svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><g transform="translate(0 ${OY})">
        <line class="ground" x1="6" y1="292" x2="714" y2="292"/>
        <line class="s" x1="40" y1="236" x2="34" y2="292"/><line class="s" x1="230" y1="236" x2="236" y2="292"/>
        <rect class="s belt" x="14" y="${beltTop}" width="250" height="22" rx="11"/>
        <line class="belt-dash" x1="26" y1="${beltTop + 3}" x2="252" y2="${beltTop + 3}"/>
        ${rollers}
        ${place(262, 158, 1, bot)}
        ${funnels.join('')}
      </g></svg>
      ${chips}
      ${labels}
    </div>`;
}

// ---- frappe-rancher: a grazing herd; each animal has a record card ----
function cow(c, i) {
  const palette = {
    holstein: { body: '#f6f3e9', spot: '#242820', head: '#f6f3e9' },
    jersey: { body: '#b9804f', spot: null, head: '#a26f43' },
    bull: { body: '#9fa39a', spot: null, head: '#8b8f86' },
    calf: { body: '#f6f3e9', spot: '#242820', head: '#f6f3e9' },
  }[c.kind];
  const spots = palette.spot
    ? `<path d="M-30 -64 q10 -6 18 2 q4 10 -6 14 q-12 2 -12 -16 Z" fill="${palette.spot}"/>
       <path d="M6 -66 q14 -4 18 6 q-2 12 -14 10 q-8 -6 -4 -16 Z" fill="${palette.spot}"/>
       <path d="M-12 -44 q8 -4 12 4 q-4 8 -12 -4 Z" fill="${palette.spot}"/>`
    : '';
  const hump = c.kind === 'bull' ? `<path class="s" d="M12 -68 q8 -18 22 -4" fill="${palette.body}"/>` : '';
  const horns = c.kind === 'bull' ? `<path class="s" d="M50 -84 q-6 -12 2 -16 M64 -84 q8 -10 2 -16" fill="none"/>` : '';
  const udder = c.kind === 'holstein' || c.kind === 'jersey' ? `<ellipse cx="-4" cy="-30" rx="9" ry="5" fill="#e6b9a6" class="s thin"/>` : '';
  const inner = `<g class="cow" style="--d:${(i * 1.7).toFixed(1)}s">
      <g class="tail"><path class="s" d="M-44 -64 q-14 10 -10 34" fill="none"/><ellipse cx="-54" cy="-28" rx="4" ry="6" fill="#242820"/></g>
      <rect class="s" x="-34" y="-34" width="9" height="34" rx="3" fill="${palette.body}"/><rect class="s" x="-20" y="-34" width="9" height="34" rx="3" fill="${palette.body}"/>
      <rect class="s" x="16" y="-34" width="9" height="34" rx="3" fill="${palette.body}"/><rect class="s" x="29" y="-34" width="9" height="34" rx="3" fill="${palette.body}"/>
      ${hump}
      <rect class="s" x="-46" y="-74" width="92" height="44" rx="20" fill="${palette.body}"/>
      ${spots}
      ${udder}
      <g class="head">
        ${horns}
        <ellipse class="s" cx="46" cy="-80" rx="8" ry="4" fill="${palette.head}" transform="rotate(-20 46 -80)"/>
        <rect class="s" x="40" y="-86" width="30" height="28" rx="10" fill="${palette.head}"/>
        <rect class="s" x="56" y="-70" width="20" height="14" rx="6" fill="#e6b9a6"/>
        <circle cx="54" cy="-76" r="2.4" fill="#242820"/>
      </g>
    </g>`;
  return place(c.x, c.y, c.s, inner, c.flip);
}

function herdScene(p) {
  const W = 720;
  const H = 300;
  const posts = Array.from({ length: 10 }, (_, i) => `<rect class="s" x="${20 + i * 76}" y="150" width="8" height="62" fill="#e8e6d9"/>`).join('');
  const tufts = [60, 170, 300, 450, 590, 690]
    .map((x, i) => `<path class="s thin" d="M${x} ${262 + (i % 2) * 18} l4 -10 l4 10 l4 -12 l4 12" fill="none"/>`)
    .join('');
  const cards = p.cattle
    .map((c, i) => {
      const topY = c.y - 96 * c.s;
      const xp = (c.x / W) * 100;
      const align = xp < 22 ? 'start' : xp > 78 ? 'end' : 'mid';
      const facts = c.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
      return `
      <button type="button" class="spot" style="left:${pct(c.x - 50 * c.s, W)};top:${pct(topY, H)};width:${pct(110 * c.s, W)};height:${pct(100 * c.s, H)}" aria-describedby="${p.id}-card-${i}"><span class="sr">${esc(c.name)}, ${esc(c.tag)}</span></button>
      <div class="pop pop-${align}" id="${p.id}-card-${i}" style="--x:${pct(c.x, W)};--y:${pct(topY, H)};--i:${i}">
        <p class="pop-head"><span>${esc(c.tag)}</span><span class="status">${esc(c.status)}</span></p>
        <p class="pop-title">${esc(c.name)} <span>${esc(c.breed)}</span></p>
        <dl>${facts}</dl>${c.alert ? `\n        <p class="alert">${esc(c.alert)}</p>` : ''}
      </div>`;
    })
    .join('');
  return `
    ${popFrames(p.cattle.length)}
    <div class="stage pops" style="aspect-ratio:${W}/${H};--count:${p.cattle.length};--pop:pop-${p.cattle.length}">
      <svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
        <rect x="0" y="206" width="${W}" height="${H - 206}" fill="#e3e3c9"/>
        <line class="s" x1="0" y1="166" x2="${W}" y2="166"/><line class="s" x1="0" y1="190" x2="${W}" y2="190"/>
        ${posts}
        <line class="ground" x1="0" y1="206" x2="${W}" y2="206"/>
        ${tufts}
        ${p.cattle.map(cow).join('')}
      </svg>${cards}
    </div>`;
}

// ---- culinary_school: four different robots at four kitchen stations ----
function kitchenScene(p) {
  const W = 720;
  const H = 380;
  const counter = 296;
  const xs = [96, 276, 456, 636];
  const hats = {
    toque: `<path class="s" d="M30 24 q-12 -16 4 -22 q6 -12 16 -6 q10 -8 18 4 q14 4 4 24 Z" fill="#f6f3e9"/>`,
    bandana: `<path class="s" d="M22 34 q28 -18 56 0 v6 h-56 Z" fill="#923f26"/><path class="s" d="M76 36 l12 6 l-10 4 Z" fill="#923f26"/>`,
    cap: `<path class="s" d="M24 30 q26 -22 52 0 Z" fill="#242820"/><rect class="s" x="66" y="27" width="22" height="5" rx="2" fill="#242820"/>`,
    goggles: `<rect class="s" x="24" y="28" width="52" height="6" rx="3" fill="#923f26"/>`,
  };
  const stations = {
    stir: {
      hat: hats.toque,
      body: '#f6f3e9',
      head: 'square',
      face: 'eyes',
      arms: `${arm('left')}<g class="arm stirrer"><rect class="s" x="70.5" y="74" width="7" height="30" rx="3.5" fill="currentColor"/><line class="s" x1="74" y1="104" x2="96" y2="128" stroke-width="3"/></g>`,
      prop: (x) => `
        <rect class="s" x="${x + 20}" y="${counter - 4}" width="76" height="8" rx="2" fill="#242820"/>
        <path class="s" d="M${x + 28} ${counter - 4} v-30 h60 v30 Z" fill="#575b50"/>
        <rect class="s" x="${x + 24}" y="${counter - 38}" width="68" height="6" rx="3" fill="#575b50"/>
        <g class="steam"><path d="M${x + 44} ${counter - 46} q-6 -10 0 -20 q6 -10 0 -20"/><path d="M${x + 60} ${counter - 46} q-6 -10 0 -20 q6 -10 0 -20"/><path d="M${x + 76} ${counter - 46} q-6 -10 0 -20 q6 -10 0 -20"/></g>`,
    },
    chop: {
      hat: hats.bandana,
      body: '#d8e1b8',
      head: 'dome',
      face: 'bar',
      arms: `${arm('left')}<g class="arm chopper"><rect class="s" x="70.5" y="74" width="7" height="30" rx="3.5" fill="currentColor"/><path class="s" d="M70 106 h24 l-4 10 h-20 Z" fill="#c9cdc4"/></g>`,
      prop: (x) => `
        <rect class="s" x="${x + 18}" y="${counter - 8}" width="74" height="8" rx="3" fill="#b9804f"/>
        <rect class="s" x="${x + 56}" y="${counter - 16}" width="34" height="8" rx="4" fill="#e07a3a"/>
        <g class="slices"><circle class="s thin" cx="${x + 30}" cy="${counter - 12}" r="4" fill="#e07a3a"/><circle class="s thin" cx="${x + 40}" cy="${counter - 12}" r="4" fill="#e07a3a"/><circle class="s thin" cx="${x + 49}" cy="${counter - 12}" r="4" fill="#e07a3a"/></g>`,
    },
    flip: {
      hat: hats.cap,
      body: '#e4b08b',
      head: 'square',
      face: 'bar',
      arms: `${arm('left')}<g class="arm flipper"><rect class="s" x="70.5" y="74" width="7" height="26" rx="3.5" fill="currentColor"/><line class="s" x1="74" y1="100" x2="88" y2="108" stroke-width="4"/><ellipse class="s" cx="104" cy="110" rx="18" ry="5" fill="#242820"/></g>`,
      prop: (x) => `
        <rect class="s" x="${x + 26}" y="${counter - 4}" width="70" height="8" rx="2" fill="#242820"/>
        <ellipse class="s pancake" cx="${x + 66}" cy="${counter - 50}" rx="13" ry="4" fill="#e9c27a"/>`,
    },
    pipe: {
      hat: hats.goggles,
      body: '#9fb3b3',
      head: 'dome',
      face: 'eyes',
      arms: `${arm('left')}<g class="arm piper"><rect class="s" x="70.5" y="74" width="7" height="26" rx="3.5" fill="currentColor"/><path class="s bag" d="M70 98 l26 -4 l-4 22 Z" fill="#f6f3e9"/></g>`,
      prop: (x) => `
        <rect class="s" x="${x + 40}" y="${counter - 6}" width="44" height="6" rx="2" fill="#c9cdc4"/>
        <rect class="s" x="${x + 44}" y="${counter - 34}" width="36" height="28" rx="4" fill="#e4b08b"/>
        <rect class="s" x="${x + 44}" y="${counter - 34}" width="36" height="7" rx="3" fill="#f6f3e9"/>
        <g class="icing"><circle cx="${x + 50}" cy="${counter - 36}" r="3.2"/><circle cx="${x + 58}" cy="${counter - 36}" r="3.2"/><circle cx="${x + 66}" cy="${counter - 36}" r="3.2"/><circle cx="${x + 74}" cy="${counter - 36}" r="3.2"/></g>`,
    },
  };
  const tiles = Array.from({ length: 10 }, (_, r) =>
    Array.from({ length: 16 }, (_, c) => `<rect x="${c * 46 + (r % 2) * 23 - 23}" y="${r * 28 + 18}" width="44" height="26" rx="2"/>`).join(''),
  ).join('');
  const art = p.stations
    .map((st, i) => {
      const d = stations[st.task];
      if (!d) throw new Error(`culinary-school station ${i + 1}: unknown task "${st.task}"`);
      const bot = robot({ body: d.body, head: d.head, face: d.face, hat: d.hat, arms: d.arms, blink: `${(i * 0.9).toFixed(1)}s`, cls: `cook cook-${st.task}` });
      return `${place(xs[i] - 50, counter - 128, 1, bot)}`;
    })
    .join('');
  const props = p.stations.map((st, i) => stations[st.task].prop(xs[i] - 30)).join('');
  const cards = p.stations
    .map((st, i) => {
      const xp = (xs[i] / W) * 100;
      const align = xp < 22 ? 'start' : xp > 78 ? 'end' : 'mid';
      const topY = counter - 132;
      return `
      <button type="button" class="spot" style="left:${pct(xs[i] - 50, W)};top:${pct(topY, H)};width:${pct(110, W)};height:${pct(150, H)}" aria-describedby="${p.id}-card-${i}"><span class="sr">${esc(st.title)}</span></button>
      <div class="pop ticket pop-${align}" id="${p.id}-card-${i}" style="--x:${pct(xs[i], W)};--y:${pct(topY, H)};--i:${i}">
        <p class="pop-head"><span>${esc(st.title)}</span></p>
        <p class="pop-text">${esc(st.text)}</p>
      </div>`;
    })
    .join('');
  return `
    ${popFrames(p.stations.length)}
    <div class="stage pops" style="aspect-ratio:${W}/${H};--count:${p.stations.length};--pop:pop-${p.stations.length}">
      <svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
        <g class="tiles">${tiles}</g>
        <rect class="s" x="0" y="${counter - 40}" width="${W}" height="6" fill="#c9cdc4"/>
        ${art}
        <rect class="s" x="-4" y="${counter}" width="${W + 8}" height="12" fill="#c9cdc4"/>
        <rect class="s" x="-4" y="${counter + 12}" width="${W + 8}" height="${H - counter}" fill="#575b50"/>
        ${[0, 1, 2, 3].map((i) => `<rect class="s thin" x="${i * 180 + 14}" y="${counter + 24}" width="152" height="${H - counter - 34}" rx="4" fill="#4c5046"/>`).join('')}
        ${props}
      </svg>${cards}
    </div>`;
}

const scenes = { study: studyScene, conveyor: conveyorScene, herd: herdScene, kitchen: kitchenScene };

export function scene(p) {
  const fn = scenes[p.scene];
  if (!fn) throw new Error(`project ${p.id}: unknown scene "${p.scene}"`);
  return fn(p);
}
