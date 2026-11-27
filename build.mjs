// Builds index.html (plus styles, scripts and images) at the repo root from data/*.json and src/*.
// Run: node build.mjs
import { readFile, writeFile, mkdir, copyFile, readdir, rm } from 'node:fs/promises';
import { createLedger, deliver, formatMoney, outcomeLabel } from './src/replay.js';
import { scene } from './src/scenes.mjs';

const root = new URL('./', import.meta.url);
// Output goes to the repository root so GitHub Pages serves index.html at the site URL.
const out = root;
const readJson = async (p) => JSON.parse(await readFile(new URL(p, root), 'utf8'));

const portfolio = await readJson('data/portfolio.json');
const replay = await readJson('data/payment-replay.json');
const { person, site } = portfolio;

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (minor) => formatMoney(minor, replay.currency, replay.fractionDigits);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ym = (v) => {
  if (!v) return 'Present';
  const [y, m] = v.split('-').map(Number);
  return `${months[m - 1]} ${y}`;
};
const time = (v) => (v ? `<time datetime="${esc(v)}">${ym(v)}</time>` : 'Present');

// ---- Validate the data before rendering anything ----
const projectsById = new Map(portfolio.projects.map((p) => [p.id, p]));
for (const id of portfolio.featuredProjectIds) {
  if (!projectsById.has(id)) throw new Error(`featuredProjectIds: no project "${id}"`);
}
const featured = portfolio.featuredProjectIds.map((id) => projectsById.get(id));
const more = portfolio.projects.filter((p) => !portfolio.featuredProjectIds.includes(p.id));
// Case pages follow the order a visitor sees them: featured first, then more work.
const ordered = [...featured, ...more];

// Run the fixture through the same ledger code the browser uses.
const eventsById = new Map(replay.events.map((e) => [e.id, e]));
const ledger = createLedger(replay.openingBalanceMinor);
const replayRows = replay.steps.map((step, i) => {
  const event = eventsById.get(step.eventId);
  if (!event) throw new Error(`replay step ${i + 1}: no event "${step.eventId}"`);
  const outcome = deliver(ledger, event);
  const row = { step, event, outcome, balance: ledger.balanceMinor, count: ledger.entries.length };
  if (
    outcome !== step.expectedOutcome ||
    row.balance !== step.expectedBalanceMinor ||
    row.count !== step.expectedEntryCount
  ) {
    throw new Error(`replay step ${i + 1} does not match the fixture: ${JSON.stringify(row)}`);
  }
  return row;
});

const linkedIn = person.links.find((l) => /linkedin\.com/.test(l.url));
if (!linkedIn) throw new Error('person.links needs a LinkedIn URL for the contact section');
const github = person.links.find((l) => l !== linkedIn);
const shortName = (url) => (/linkedin/.test(url) ? 'LinkedIn' : /github/.test(url) ? 'GitHub' : new URL(url).hostname);

// "某通信事業者 · Telecom operations" -> ["某通信事業者", "Telecom operations"]
const contextParts = (p) => p.context.split(' · ');
const kind = (p) => contextParts(p).at(-1);

// ---- Case study pages (shown with :target) ----
const casePage = (p, i) => {
  const next = ordered[(i + 1) % ordered.length];
  const replayLink =
    p.id === replay.projectId ? `<p><a class="case-link" href="#${esc(replay.id)}">Try the payment replay</a></p>` : '';
  return `
<article class="case" id="${esc(p.id)}" aria-labelledby="title-${esc(p.id)}">
  <div class="wrap case-inner">
    <a class="back" href="#work">All work</a>
    <header class="case-head">
      <p class="stamp">${esc(p.context)}</p>
      <h1 id="title-${esc(p.id)}" class="case-title" tabindex="-1">${esc(p.title)}</h1>
      <p class="case-summary">${esc(p.summary)}</p>
    </header>
    <div class="case-grid">
      <aside class="case-aside">
        <h2 class="mono">Tools used</h2>
        <p>${p.tools.map(esc).join(' · ')}</p>${p.links
          .map((l) => `
        <p><a class="case-link" href="${esc(l.url)}">${esc(l.label)}</a></p>`)
          .join('')}${replayLink ? `\n        ${replayLink}` : ''}
      </aside>
      <div class="case-body">
        <section><h2 class="label">The question</h2><p>${esc(p.question)}</p></section>
        <section><h2 class="label">What I did</h2><p>${esc(p.contribution)}</p></section>
        <section><h2 class="label">The decision</h2><p>${esc(p.decision)}</p></section>
        <section><h2 class="label">What changed</h2><p>${esc(p.result)}</p></section>${
          p.flow
            ? `
        <section><h2 class="label">Follow the reading</h2><ol class="flow">${p.flow
          .map((s) => `<li>${esc(s)}</li>`)
          .join('')}</ol></section>`
            : ''
        }
      </div>
    </div>
    <div class="case-end">
      <a class="back" href="#work">All projects</a>
      <a class="case-link" href="#${esc(next.id)}">Next: ${esc(next.title)}</a>
    </div>
  </div>
</article>`;
};

// ---- Home sections ----
const card = (p) => `
      <a class="card" href="#${esc(p.id)}">${
        p.image ? `<img src="${esc(p.image)}" alt="" width="840" height="365" loading="lazy">` : ''
      }<span class="mono">${esc(kind(p))}</span><h3 class="card-title">${esc(p.title)}</h3><p>${esc(p.summary)}</p><span class="card-more">Read the case study</span></a>`;

const mini = (p) => `
        <a class="mini" href="#${esc(p.id)}"><span class="mono">${esc(kind(p))}</span><strong>${esc(p.title)}</strong></a>`;

const hero = site.hero;
const heroImage = hero.image
  ? `
  <figure class="hero-art"><img src="${esc(hero.image.src)}" alt="${esc(hero.image.alt)}" width="1100" height="840" fetchpriority="high">${
    hero.image.caption ? `<figcaption>${hero.image.caption.map((c) => `<span>${esc(c)}</span>`).join('')}</figcaption>` : ''
  }</figure>`
  : '';

const replayStatic = `
      <table id="replay-static" class="fallback">
        <caption class="mono">Three deliveries through the ledger</caption>
        <thead><tr><th scope="col">Delivery</th><th scope="col">Entries</th><th scope="col">Balance</th></tr></thead>
        <tbody>${replayRows
          .map(
            (r) => `
          <tr><th scope="row">${esc(r.step.button)} <span class="num">${esc(r.event.id)}</span></th><td class="num" data-label="Entries">${r.count}</td><td class="num" data-label="Balance">${money(r.balance)}</td></tr>`,
          )
          .join('')}
        </tbody>
      </table>`;

const replayLab = `
      <div id="replay-lab" hidden>
        <div class="meta-row">
          <span class="total" data-out="balance">${money(replay.openingBalanceMinor)}</span>
          <span class="mono" data-out="count">0 entries</span>
        </div>
        <ul class="log" data-out="log" aria-label="Delivery log"></ul>
        <div class="term-foot">
          <button type="button" class="btn" data-next>${esc(replay.steps[0].button)}</button>
          <button type="button" class="reset" data-reset disabled>${esc(replay.resetButton)}</button>
        </div>
        <span class="sr" role="status" aria-live="polite" data-out="status"></span>
      </div>`;

// ---- Network animation: customer unit <-> eNodeB <-> EPC -> support screen ----
const signal = portfolio.signalDemo;
const signalSection = signal
  ? (() => {
      const first = signal.samples[0];
      const project = projectsById.get(signal.projectId);
      return `
<section class="wrap section signal" id="${esc(signal.id)}" aria-labelledby="signal-title">
  <div class="signal-head">
    <div>
      <p class="stamp">${esc(signal.stamp)}</p>
      <h2 id="signal-title">${esc(signal.title)}</h2>
    </div>
    <div class="signal-copy">
      <p>${esc(signal.caption)}</p>
      <div class="action-group">${project ? `<a class="under" href="#${esc(project.id)}">Read the case study</a>` : ''}
        <button type="button" class="under pause" id="signal-pause" hidden>Pause animation</button>
      </div>
    </div>
  </div>
  <figure class="signal-figure" id="signal-figure">
    <svg class="net" viewBox="0 0 720 345" role="img" aria-labelledby="net-title net-desc">
      <title id="net-title">A customer unit, an eNodeB and an EPC exchanging traffic</title>
      <desc id="net-desc">Radio signals pass back and forth between the customer unit on a house and the eNodeB on a tower. The eNodeB and the EPC exchange traffic over the backhaul. A reading travels from the eNodeB through the EPC to the support agent’s screen.</desc>
      <line class="ground" x1="10" y1="290" x2="710" y2="290"/>

      <g class="node">
        <path d="M40 205 L105 150 L170 205"/>
        <rect x="50" y="200" width="110" height="90"/>
        <rect x="94" y="240" width="22" height="50"/>
        <line x1="150" y1="188" x2="150" y2="128"/>
        <rect class="device" x="138" y="96" width="24" height="32" rx="3"/>
      </g>

      <line class="air" x1="168" y1="108" x2="334" y2="84"/>
      <g class="waves waves-cpe">
        <path d="M172 99 Q181 112 172 125"/><path d="M182 93 Q196 112 182 131"/><path d="M192 87 Q211 112 192 137"/>
      </g>
      <g class="waves waves-enb">
        <path d="M330 69 Q321 82 330 95"/><path d="M320 63 Q306 82 320 101"/><path d="M310 57 Q291 82 310 107"/>
      </g>
      <circle class="pkt air-up" r="4"/>
      <circle class="pkt air-down" r="4"/>

      <g class="node tower">
        <line x1="330" y1="290" x2="352" y2="90"/><line x1="390" y1="290" x2="368" y2="90"/>
        <polyline class="brace" points="334.4,250 381.2,210 343.2,170 372.4,130 352,90"/>
        <polyline class="brace" points="385.6,250 338.8,210 376.8,170 347.6,130 368,90"/>
        <line x1="360" y1="90" x2="360" y2="56"/>
        <rect class="device" x="337" y="62" width="10" height="40" rx="2"/>
        <rect class="device" x="373" y="62" width="10" height="40" rx="2"/>
        <rect class="device" x="396" y="228" width="22" height="26" rx="2"/>
      </g>

      <line class="wire" x1="418" y1="240" x2="520" y2="240"/>
      <circle class="pkt bh-right" r="4"/>
      <circle class="pkt bh-left" r="4"/>
      <text class="tag" x="469" y="228" text-anchor="middle">collector</text>

      <line class="wire wire-out" x1="640" y1="172" x2="720" y2="172"/>
      <line class="wire wire-down" x1="628" y1="290" x2="628" y2="345"/>
      <text class="tag tag-out" x="680" y="160" text-anchor="middle">logs</text>
      <circle class="reading" r="6"/>

      <g class="node epc">
        <rect x="520" y="150" width="120" height="140"/>
        <line x1="532" y1="184" x2="628" y2="184"/><line x1="532" y1="212" x2="628" y2="212"/>
        <line x1="532" y1="240" x2="628" y2="240"/><line x1="532" y1="266" x2="628" y2="266"/>
        <circle class="led" cx="537" cy="167" r="3.5"/><circle class="led led-2" cx="550" cy="167" r="3.5"/>
      </g>

      <text class="lbl" x="105" y="318" text-anchor="middle">Customer unit</text>
      <text class="lbl" x="360" y="318" text-anchor="middle">eNodeB</text>
      <text class="lbl" x="580" y="318" text-anchor="middle">EPC</text>
      <text class="sub" x="580" y="338" text-anchor="middle">LTE core</text>
    </svg>
    <div class="screen-wrap">
      <span class="screen-link" aria-hidden="true"></span>
      <div class="screen">
        <div class="screen-bar"><span>ERPNext · Customer</span><span>Sample</span></div>
        <p class="screen-name">${esc(signal.subscriber)}</p>
        <p class="screen-panel">Grafana · Radio readings</p>
        <dl class="readings">
          <div><dt>RSRP</dt><dd><span data-r="rsrp">${first.rsrp}</span> dBm</dd></div>
          <div><dt>SINR</dt><dd><span data-r="sinr">${first.sinr}</span> dB</dd></div>
          <div><dt>CQI</dt><dd><span data-r="cqi">${first.cqi}</span></dd></div>
        </dl>
        <svg class="spark" viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true"><polyline data-r="spark" points="0,16 120,16"/></svg>
      </div>
      <p class="screen-caption mono">Support desk</p>
    </div>
    <figcaption>${esc(signal.note)}</figcaption>
  </figure>
  <script type="application/json" id="signal-data">${JSON.stringify({ samples: signal.samples }).replace(/</g, '\\u003c')}</script>
</section>`;
    })()
  : '';

// ---- Showcases: R&D and projects for fun, each project with its own animated scene ----
const showcaseIds = new Set();
const showcase = (sc) => `
<section class="wrap section showcase" id="${esc(sc.id)}" aria-labelledby="${esc(sc.id)}-title">
  <div class="showcase-head">
    <div>
      <p class="stamp">${esc(sc.stamp)}</p>
      <h2 id="${esc(sc.id)}-title">${esc(sc.heading)}</h2>
    </div>
    <div class="showcase-intro">
      <p>${esc(sc.intro)}</p>
      <button type="button" class="under pause" data-pause="${esc(sc.id)}" hidden>Pause animations</button>
    </div>
  </div>${sc.projects
    .map((p, i) => {
      for (const id of [p.id]) {
        if (showcaseIds.has(id) || projectsById.has(id)) throw new Error(`duplicate id "${id}" in showcases`);
        showcaseIds.add(id);
      }
      return `
  <article class="show${i % 2 ? ' show-flip' : ''}" id="${esc(p.id)}" aria-labelledby="${esc(p.id)}-title">
    <div class="show-copy">
      <p class="mono kind">${esc(p.context)}</p>
      <h3 class="show-title" id="${esc(p.id)}-title">${esc(p.title)}</h3>
      <p class="show-summary">${esc(p.summary)}</p>
      <ul class="points">${p.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <p class="tools-line">${p.tools.map(esc).join(' · ')}</p>
      <a class="under" href="${esc(p.repo)}">View the code on GitHub</a>
    </div>
    <figure class="scene scene-${esc(p.scene)}">${scene(p)}
      <figcaption>${esc(p.note)}</figcaption>
    </figure>
  </article>`;
    })
    .join('')}
</section>`;
const showcasesHtml = (portfolio.showcases ?? []).map(showcase).join('\n');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f6f3e9">
<title>${esc(site.title)}</title>
<meta name="description" content="${esc(site.description)}">
<meta property="og:title" content="${esc(site.title)}">
<meta property="og:description" content="${esc(site.description)}">
<meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 31'%3E%3Cpath fill='%23923f26' d='M0 1l15 2v25L0 31zM17 3l15-2v30l-15-3z'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400..700&family=IBM+Plex+Mono:wght@400;600&family=Instrument+Serif:ital@0;1&display=swap">
<link rel="stylesheet" href="styles.css">
<script defer src="site.js"></script>
<script defer src="replay.js"></script>
<script defer src="signal.js"></script>
<script defer src="scenes.js"></script>
</head>
<body data-owner="${esc(person.name)}">
<a href="#content" class="skip">Skip to content</a>
<header class="top" id="home">
  <div class="wrap bar">
    <a class="brand" href="#home"><span class="mark" aria-hidden="true"></span>${esc(person.name)}</a>
    <nav class="nav" aria-label="Main">${site.navigation.map((n) => `<a href="${esc(n.href)}">${esc(n.label)}</a>`).join('')}</nav>
  </div>
</header>
<main id="content">
${ordered.map(casePage).join('\n')}
<div class="home">

<section class="wrap hero" aria-labelledby="home-title">
  <div>
    <p class="stamp">${esc(person.location)}</p>
    <h1 id="home-title">${esc(hero.heading)}</h1>
    <p class="intro">${esc(hero.intro)}</p>
    <div class="action-group">
      <a class="btn" href="${esc(hero.primaryAction.href)}">${esc(hero.primaryAction.label)}</a>
      <a class="under" href="${esc(hero.secondaryAction.href)}">${esc(hero.secondaryAction.label)}</a>
    </div>
  </div>${heroImage}
</section>

<section class="wrap section" id="work" aria-labelledby="work-title">
  <div class="section-head"><h2 id="work-title">Selected work</h2><span class="mono">${portfolio.projects.length} projects</span></div>
  <div class="featured">${featured.map(card).join('')}
  </div>${
    more.length
      ? `
  <div class="more-work" aria-labelledby="more-title">
    <h3 class="mono more-title" id="more-title">More work</h3>
    <div class="more-list">${more.map(mini).join('')}
    </div>
  </div>`
      : ''
  }
</section>

${signalSection}

<section class="lab" id="${esc(replay.id)}" aria-labelledby="lab-title">
  <div class="wrap lab-wrap">
    <div>
      <p class="stamp">${esc(projectsById.get(replay.projectId)?.context.split(' · ')[0] ?? 'Ledger')} lab</p>
      <h2 id="lab-title">${esc(replay.title)}</h2>
      <p class="lab-desc">${esc(replay.caption)}</p>
      <p class="lab-link"><a class="under" href="#${esc(replay.projectId)}">Read the case study</a></p>
    </div>
    <div class="terminal">
      <div class="meta-row term-top"><span class="mono">Sample ledger</span><span class="mono">${esc(replay.currency)}</span></div>${replayLab}${replayStatic}
    </div>
  </div>
  <script type="application/json" id="replay-data">${JSON.stringify(replay).replace(/</g, '\\u003c')}</script>
</section>

${showcasesHtml}

<section class="wrap origin about" id="about" aria-labelledby="about-title">
  <div><p class="stamp">About ${esc(person.name.split(' ')[0])}</p><h2 id="about-title">${esc(site.about.heading)}</h2></div>
  <div class="about-copy">
    ${site.about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('\n    ')}
    <h3 class="mono list-title">Recent roles</h3>
    <ul class="experience">${portfolio.experience
      .map(
        (r) => `
      <li><details><summary><span class="job">${esc(r.employer)} · ${esc(r.role)}</span><span class="mono dates">${time(r.from)} – ${time(r.to)}</span></summary><ul>${r.work
          .map((w) => `<li>${esc(w)}</li>`)
          .join('')}</ul></details></li>`,
      )
      .join('')}
    </ul>
    <h3 class="mono list-title">Education</h3>
    ${portfolio.education
      .map((e) => `<p class="education">${esc(e.award)} · ${esc(e.institution)}, ${esc(e.year)}</p>`)
      .join('\n    ')}
  </div>
</section>

<section class="wrap section contact about" id="contact" aria-labelledby="contact-title">
  <div><p class="stamp">Contact</p><h2 id="contact-title">${esc(site.contact.heading)}</h2></div>
  <div class="about-copy">
    <p class="about-lede">${esc(site.contact.text)}</p>
    <div class="action-group">
      <a class="btn" href="${esc(linkedIn.url)}">${esc(linkedIn.label)}</a>${
        github ? `\n      <a class="under" href="${esc(github.url)}">${esc(github.label)}</a>` : ''
      }
    </div>
  </div>
</section>

</div>
</main>
<footer>
  <div class="wrap foot-inner">
    <span class="signature">${esc(person.fullName)} · ${esc(person.location)}</span>
    <nav class="social" aria-label="Profiles">${person.links.map((l) => `<a href="${esc(l.url)}">${shortName(l.url)}</a>`).join('')}</nav>
  </div>
</footer>
</body>
</html>
`;

// Only generated paths are written or cleared here; sources and notes are never touched.
const banner = (src) => `/* Generated by build.mjs from ${src}. Edit the source and rebuild. */\n`;
// Redacted names are written in Japanese (某… = "a certain…"). Tag each Japanese run
// so it gets the redaction-bar style and screen readers switch to a Japanese voice.
// Only text between tags in <body> is touched, never attributes or scripts.
const JA = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+(?:[A-Za-z]+[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+)*/g;
const markJapanese = (doc) => {
  const [head, body] = doc.split('<body');
  const marked = body
    .split(/(<script[\s\S]*?<\/script>|<[^>]+>)/)
    .map((part, i) => (i % 2 ? part : part.replace(JA, (m) => `<span lang="ja" class="redacted">${m}</span>`)))
    .join('');
  if (JA.test(head)) throw new Error('Japanese text in <head> would not be tagged; keep redacted names out of titles and meta');
  return `${head}<body${marked}`;
};

await rm(new URL('images/', out), { recursive: true, force: true });
await mkdir(new URL('images/', out), { recursive: true });
await writeFile(new URL('index.html', out), markJapanese(html).replace('<head>', '<head>\n<!-- Generated by build.mjs from data/ and src/. Edit those and rebuild. -->'));
// Scripts ship as classic scripts, not modules, so the page also works when
// opened straight from disk (browsers block module scripts on file:// pages).
// src/replay.js stays a module because this build imports it.
await writeFile(new URL('styles.css', out), banner('src/styles.css') + (await readFile(new URL('src/styles.css', root), 'utf8')));
for (const f of ['replay.js', 'site.js', 'signal.js', 'scenes.js']) {
  const code = (await readFile(new URL(`src/${f}`, root), 'utf8')).replace(/^export /gm, '');
  await writeFile(new URL(f, out), `${banner(`src/${f}`)}(() => {\n${code}\n})();\n`);
}
for (const f of await readdir(new URL('src/images/', root))) {
  await copyFile(new URL(`src/images/${f}`, root), new URL(`images/${f}`, out));
}
console.log(`Built index.html: ${featured.length} featured, ${more.length} more, ${replayRows.length} replay steps verified.`);
