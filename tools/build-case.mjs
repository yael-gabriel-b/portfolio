// Builds a case study page from its content file, word for word. One system for every case study:
// the same frames, type, images, annotations, motion and footer. Run from the repo root:
//   node tools/build-case.mjs content/peek.js peek.html && node tools/check-content.mjs content/peek.js peek.html
//   node tools/build-case.mjs content/moderation.js moderation.html && node tools/check-content.mjs content/moderation.js moderation.html
// Styles: css/study.css · behaviour: js/study.js
// Only layout and interaction are decided here; every string comes from the content file.
import fs from 'node:fs';
import vm from 'node:vm';

const [, , SRC, OUT] = process.argv;
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(SRC, 'utf8'), ctx);
// The homepage uses the same system: its content file is turned into the same kind of sections.
const HOME = ctx.window.HOME;
const C = HOME ? {
  title: 'Senior Product Designer', homeHref: '#top', homeLabel: 'Yael Gabriel', home: true,
  nav: [ { label: 'Peek', href: 'peek.html' }, { label: '<span class="nl-x">Reviews </span>Moderation', href: 'moderation.html' }, { label: HOME.other.title, href: HOME.other.href }, { label: 'CV', href: 'media/Yael-Gabriel-CV.pdf', blank: true } ],
  // the original order: the hello and about, three things about me, then the selected work
  sections: [
    { id: 'top', layout: 'home-hero' },
    { id: 'work', layout: 'home-work' },
    { id: 'stands', layout: 'statement', kick: '', bare: true, footer: [], contact: true }
  ]
} : ctx.window.CASE_STUDY;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// UI only: the content's inline pill becomes the system pill.
const ui = (h) => String(h ?? '').replace(/<i class="k-pill">/g, '<i class="pill ink k-pill">');
const isVid = (src) => /\.mp4$/.test(src);
// the real size of a webp, read from its header, so paired screens can share one height and nothing jumps on load
const dims = (src) => {
  try {
    const b = fs.readFileSync(src);
    if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (kind === 'VP8L') return [1 + (((b[22] & 0x3f) << 8) | b[21]), 1 + (((b[24] & 0xf) << 10) | (b[23] << 2) | ((b[22] & 0xc0) >> 6))];
  } catch (e) { /* not on disk */ }
  return null;
};
const ar = (src) => { const d = dims(src); return d ? +(d[0] / d[1]).toFixed(3) : 1.6; };
const media = (src, alt, extra = '') => isVid(src)
  ? `<video src="${src}" muted loop playsinline autoplay preload="metadata" aria-label="${esc(alt)}"${extra}></video>`
  : `<img src="${src}" alt="${esc(alt)}"${(() => { const d = dims(src); return d ? ` width="${d[0]}" height="${d[1]}"` : ''; })()} loading="lazy" decoding="async"${extra}>`;
const phone = (src, alt, inner = '', ar = '') => `<div class="phone"><div class="shot"${ar ? ` style="--ar:${ar}"` : ''}>${media(src, alt)}${inner}</div></div>`;
const screen = (src, alt) => `<div class="screen">${media(src, alt)}</div>`;
const paras = (b) => (b || []).map((p) => `<p>${ui(p)}</p>`).join('');

let frames = [];
const frame = ({ tl = '', tr = '', br = '', cls = '', body, id = '' }) => frames.push({ tl, tr, br, cls, body, id });

C.sections = C.sections || [];
const chapterShort = (ch) => (ch && C.chapterNames && C.chapterNames[ch]) || C.title;
const chapters = C.sections.filter((s) => s.layout === 'chapter').map((s) => s.title);
// Peek is a phone app, Moderation a desktop page: the same frame language, the right device
const DESK = /Moderation/.test(C.title);
// a case study without chapter dividers names its stage in the top-right corner, using its own kicks
const STAGE = DESK ? { top: '', anatomy: 'Research', persona: 'Research', sources: 'Research', findings: 'Research', problem: 'Research',
  heard: 'The redesign', clutter: 'The redesign', views: 'The redesign', pending: 'The redesign', media: 'The redesign', photos: 'The redesign',
  method: 'Usability testing', tested: 'Usability testing', faster: 'Impact', result: 'Impact', built: 'Design to code', stands: 'Reviews Moderation' } : {};

// ---------- the phone crop math, for boxes on 560 x 1503 invite screens ----------
const VIS = (560 * 19.5 / 9) / 1503; // share of the screen a 9:19.5 phone shows
const fit = ([x, y, w, h]) => [x, +(y / VIS).toFixed(1), w, +(h / VIS).toFixed(1)];

// ---------- visuals ----------
const V = {};

V.pk = (v) => `<div class="devices">
  <div class="screen">${media('media/home/desk-explore.webp', '')}</div>
  <div class="phone"><div class="shot"><video src="media/home/ph-looking.mp4" poster="media/home/ph-looking.jpg" muted loop playsinline autoplay preload="metadata" aria-hidden="true"></video></div></div>
  <div class="phone"><div class="shot">${media('media/home/ph-found.webp', '')}</div></div>
  <div class="phone"><div class="shot">${media('media/home/ph-review.webp', '')}</div></div>
  <span class="sr">${esc(v.alt)}</span>
</div>`;

V.collage = (v) => {
  const [d, a, b] = v.items;
  return `<div class="collage rv">${screen(d.src, d.alt)}${phone(a.src, a.alt)}${phone(b.src, b.alt)}</div>`;
};

V.screens = (v) => {
  if (v.jobs) {
    return `<div class="row-phones${v.journey ? ' journey' : ''}" style="--n:${v.items.length}">${v.journey ? '<span class="path" aria-hidden="true"></span>' : ''}${v.items.map((it, i) => `<figure class="rv" style="--i:${i}"><span class="lab">${it.label}</span>${phone(it.src, it.alt)}<p class="h3" style="margin-top:var(--s2)">${it.title}</p><p class="d">${it.note}</p></figure>`).join('')}</div><p class="sr">${v.jobsLabel}</p>`;
  }
  return `<div class="row-phones${v.journey ? ' journey' : ''}" style="--n:${v.items.length}">${v.journey ? '<span class="path" aria-hidden="true"></span>' : ''}${v.items.map((it, i) => `<figure class="rv" style="--i:${i}"><span class="lab">${it.label}</span>${phone(it.src, it.alt)}${it.note ? `<p class="note">${it.note}</p>` : ''}</figure>`).join('')}</div>`;
};

V.pairs = (v) => `<div class="pairs">${v.steps.map((s, i) => `<div class="rv" style="--i:${i}"><span class="lab">${s.kick}</span><p class="h3">${s.title}</p><div class="two">${[s.a, s.b].map((m) => `<figure><span class="lab">${m.label}</span>${phone(m.src, m.alt)}</figure>`).join('')}</div></div>`).join('')}</div>`;

V.image = (v) => DESK ? `<figure class="wide rv">${screen(v.src, v.alt)}${v.caption ? `<figcaption class="cap">${v.caption}</figcaption>` : ''}</figure>` : `<figure class="one rv">${phone(v.src, v.alt)}${v.caption ? `<figcaption class="cap">${v.caption}</figcaption>` : ''}</figure>`;

// two options as a table: one row each, the chosen row in ink; the screen beside it
V.options = (v) => {
  const cols = Math.max(...v.items.map((o) => o.stats.length));
  const row = (o) => `<tr class="${o.chosen ? 'chosen' : 'out'}"><th scope="row"><span class="h3">${o.title}</span>${o.badge ? `<span class="pill ink">${o.badge}</span>` : ''}</th><td class="verd">${o.verdict}</td>${Array.from({ length: cols }, (_, r) => { const st = o.stats[r]; return `<td>${st ? `<div class="stat"><b>${st.big}</b><span class="what">${st.what}</span><span>${st.why}</span></div>` : ''}</td>`; }).join('')}</tr>`;
  const img = v.items.find((o) => o.img)?.img;
  return `<div class="opts rv"><table class="opt-t"><tbody>${v.items.map(row).join('')}</tbody></table>${img ? `<figure class="opt-img rv" style="--i:1">${phone(img.src, img.alt)}</figure>` : ''}</div>`;
};

V.funnel = (v) => {
  const n = v.rows.length;
  const cols = v.rows.map((r, i) => `<div class="col${i === 0 || i === n - 1 ? ' ink' : ''}" style="--i:${i};--v:${r.v}%">${r.chip ? `<span class="pill good late">${r.chip}</span>` : ''}<span class="v">${r.v}%</span><span class="b" style="--v:${r.v}%"></span></div>`).join('');
  const gapRow = v.rows.findIndex((r) => r.gap);
  const gap = gapRow >= 0 ? `<p class="gap-l late" style="--l:calc((100% + 10px) / ${n} * ${gapRow});--b:${v.rows[gapRow].v}%">${v.rows[gapRow].gap}</p>` : '';
  const b = v.bracket;
  const bracket = b ? `<div class="bracket late" style="--l:calc((100% + 10px) / ${n} * ${b.from});--r:calc((100% + 10px) / ${n} * ${n - 1 - b.to});--b:${v.rows[b.from].v}%"><span>${b.text}</span></div>` : '';
  const labels = v.rows.map((r, i) => `<span>${r.label}${v.thumb && v.thumb.at === i ? `<span class="thumb"><img src="${v.thumb.src}" alt="${esc(v.thumb.alt)}" loading="lazy">${v.thumb.cap}</span>` : ''}</span>`).join('');
  return `<figure><div class="cols grow" style="--n:${n}">${cols}${gap}${bracket}</div><div class="col-labels" style="--n:${n}">${labels}</div></figure>`;
};

V.compare = (v, s) => {
  if (!v.items[0].zooms) {
    return `<div class="ba">${v.items.map((it, i) => `<figure class="rv" style="--i:${i}"><span class="lab">${it.label}</span>${phone(it.src, it.alt)}</figure>`).join('')}</div>`;
  }
  const list = s.list.items;
  const boxes = (it) => it.zooms.map((z, k) => {
    const [x, y, w, h] = fit(z);
    return `<span class="box" data-n="${k + 1}" style="--x:${x}%;--y:${y}%;--w:${w}%;--h:${h}%;--i:${k}"><span class="num">${k + 1}</span></span>`;
  }).join('');
  const fig = (it, b) => `<figure${b ? ' class="fig-b"' : ''}><span class="lab">${it.label}</span><div class="phone"><div class="shot boxes draw">${media(it.src, it.alt)}${boxes(it)}</div></div></figure>`;
  const notes = list.map((it, k) => `<li data-n="${k + 1}" style="--i:${k}"><span class="num">${k + 1}</span><div><p class="h3">${it.title}</p><p class="d">${it.text}</p></div></li>`).join('');
  return `<div class="compare" data-link>${fig(v.items[0])}${fig(v.items[1], true)}<ol class="notes">${notes}</ol><svg class="leads" aria-hidden="true"></svg></div>`;
};

V.ab = (v) => {
  const n = v.rows.length;
  const g = v.rows.map((r, i) => `<div class="grp" style="--top:${r.b}%">${r.lift ? `<span class="pill good late">${r.lift}</span>` : ''}<div class="col" style="--i:${i * 2}"><span class="v">${r.a}%</span><span class="b" style="--v:${r.a}%"></span></div><div class="col ink" style="--i:${i * 2 + 1}"><span class="v">${r.b}%</span><span class="b" style="--v:${r.b}%"></span></div></div>`).join('');
  return `<figure><div class="legend"><span><i></i>${v.series[0]}</span><span><i class="ink"></i>${v.series[1]}</span></div><div class="cols grow" style="--n:${n};margin-top:48px">${g}</div><div class="col-labels" style="--n:${n}">${v.rows.map((r) => `<span>${r.label}</span>`).join('')}</div><figcaption class="src">${v.source}</figcaption></figure>`;
};

V.daily = (v) => {
  const days = v.days, max = 900, n = days.length;
  const avg = (ph) => { const a = days.filter((d) => d[1] === ph).map((d) => d[2]); return a.reduce((x, y) => x + y, 0) / a.length; };
  const first = (ph) => days.findIndex((d) => d[1] === ph);
  const t0 = first('test'), p0 = first('post');
  const bars = days.map(([d, ph, val], i) => `<i class="${ph}" style="--v:${(val / max * 100).toFixed(2)}%;--i:${Math.round(i / 3)}" title="${d}: ${val}"></i>`).join('');
  const mean = (from, to, val) => `<div class="mean late" style="--l:${(from / n * 100).toFixed(2)}%;--r:${(100 - to / n * 100).toFixed(2)}%;--b:${(val / max * 100).toFixed(2)}%"></div>`;
  const pre = v.marks.find((m) => m.phase === 'pre'), post = v.marks.find((m) => m.phase === 'post');
  return `<figure><div class="legend"><span><i></i>${v.legend.pre}</span><span><i class="mid"></i>${v.legend.test}</span><span><i class="ink"></i>${v.legend.post}</span></div>
  <div class="daily grow" role="img" aria-label="${esc(v.source)}">${bars}${mean(0, t0, avg('pre'))}${mean(p0, n, avg('post'))}<p class="readout pre late">${pre.text}</p><p class="readout post late">${post.text} <span class="pill good">${post.lift}</span></p></div>
  <div class="axis"><span>Jul 14</span><span>Aug 9</span><span>Sep 30</span></div><figcaption class="src">${v.source}</figcaption></figure>`;
};

V.reach = (v) => `<div class="reach rv"><div class="ring" style="--had:${100 - v.hollow}" role="img" aria-label="${esc(v.n + ' ' + v.t)}"></div><div><div class="hero-n"><b>${v.n}</b><span>${v.t}</span></div><div class="legend" style="margin:var(--s4) 0 0"><span><i></i>${v.legend[0]}</span><span><i class="ink"></i>${v.legend[1]}</span></div></div></div>`;

V.shift = (v) => `<div class="shift">
  <div class="rv"><span class="lab"><b style="color:var(--ink)">${v.before.k}</b> ${v.before.t}</span><div class="emails">${v.before.items.map((m) => phone(m.src, m.alt)).join('')}</div></div>
  <p class="arrow rv" style="--i:1">${v.link} →</p>
  <div class="rv" style="--i:2"><span class="lab"><b style="color:var(--ink)">${v.now.k}</b> ${v.now.t}</span>${phone(v.now.src, v.now.alt)}</div>
</div>`;

V.invgrid = (v) => {
  const n = v.cols.length;
  const pill = (st) => `<span class="pill ${st === 'Testing' ? 'line' : 'mute'}">${st}</span>`;
  return `<div class="inv-wrap rv"><table class="inv-t" style="--n:${n}"><thead><tr><td></td>${v.cols.map((c) => `<th scope="col">${phone(c.src, c.alt)}<span class="inv-h"><b>${c.label}</b>${pill(c.status)}</span></th>`).join('')}</tr></thead>
  <tbody>${v.rows.map((r, ri) => `<tr><th scope="row">${r}</th>${v.cols.map((c) => `<td>${c.vals[ri]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
};

// annotations: dotted leader lines drawn by page.js from points given in % of the screen
V.anatomy = (v) => `<div class="anat">${v.panels.map((p) => {
  const it = p.items[0];
  const side = it.lx < 0 ? 'r' : 'l';
  const pts = (o, end) => [[o.x, o.y], ...(o.via || []), ...(end ? [end] : [])].map(([x, y]) => `${x},${y}`).join(' ');
  const paths = [`<i class="an-path" data-pts="${pts(it, [it.lx, it.ly])}"></i>`, ...(it.also || []).map((o) => `<i class="an-path" data-pts="${pts(o)}"></i>`)].join('');
  const dots = [it, ...(it.also || [])].map((o) => `<span class="an-dot" style="--x:${o.x}%;--y:${o.y}%"></span>`).join('');
  return `<figure class="an-p rv"><span class="lab">${p.label}</span><div class="an"><div class="phone"><div class="shot">${p.poster ? `<video src="${p.src}" poster="${p.poster}" muted loop playsinline autoplay preload="metadata" aria-label="${esc(p.alt)}"></video>` : media(p.src, p.alt)}</div></div>${dots}${paths}<svg class="an-svg" aria-hidden="true"></svg>
  <div class="an-note ${side}" style="--lx:${it.lx}%;--ly:${it.ly}%"><span class="pill ${it.tag === 'After' ? 'ink' : 'line'}">${it.tag}</span><p class="h3">${it.t}</p><p class="d">${it.d}</p></div></div></figure>`;
}).join('')}</div>`;

V.venn = (v) => `<figure class="venn-fig"><div class="venn rv" role="img" aria-label="${esc(v.alt)}">
  <div class="c l"><p class="h3">${v.left.t}</p><p class="d">${v.left.d.join(' ')}</p></div>
  <div class="c r"><p class="h3">${v.right.t}</p><p class="d">${v.right.d.join(' ')}</p></div>
  <p class="mid">${v.center.join(' ')}</p></div>
  <div class="venn-tags"><div>${v.tags.left.map((t) => `<span class="pill mute">${t}</span>`).join('')}</div><div>${v.tags.right.map((t) => `<span class="pill mute">${typeof t === 'string' ? t : t.t}</span>`).join('')}</div></div></figure>`;

V.vx = (v) => {
  const cell = (c) => c === '' ? '' : c === 'o' ? '<span class="o" aria-label="Possible value exchange"></span>' : c === '*' ? '<span class="x" aria-label="The experiment we’ll look at"></span>' : `<span class="pill ink">${c.slice(1)}</span>`;
  return `<figure class="rv"><table class="vx"><thead><tr class="ax"><td></td><th colspan="${v.cols.length}" class="ax-c">${v.colsLabel}</th></tr><tr><th class="corner-c">${v.rowsLabel}</th>${v.cols.map((c) => `<th>${c.t}<small>${c.s}</small></th>`).join('')}</tr></thead>
  <tbody>${v.rows.map((r) => `<tr><th>${r.t}</th>${r.cells.map((c) => `<td>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
  <div class="legend" style="margin:var(--s4) 0 0"><span><i class="dot"></i>${v.legend[0]}</span><span><i class="ring"></i>${v.legend[1]}</span><span><i class="goodd"></i>${v.legend[2]}</span></div>
</figure>`;
};

V.experiment = (v) => `<div class="row-phones" style="--n:3">${v.moments.map((m, i) => `<figure class="rv" style="--i:${i}">${phone(m.src, m.alt)}<p class="h3" style="margin-top:var(--s2)">${m.t}</p><p class="d">${m.d}</p></figure>`).join('')}</div>`;

V.roadmap = (v) => `<ol class="road">${v.steps.map((s, i) => `<li class="${s.state} rv" style="--i:${i}"><span class="n">${s.n}</span><div><p class="h3">${s.t}</p><p class="d">${s.d}</p></div><span class="pill ${s.state === 'now' ? 'good' : s.state === 'done' ? 'ink' : 'mute'}">${s.status}</span></li>`).join('')}</ol>`;

V.trio = (v) => `<div class="trio"><figure class="rv"><span class="lab">${v.logo.label}</span><div class="logo"><img src="${v.logo.src}" alt="${esc(v.logo.alt)}" loading="lazy"></div></figure>
  <figure class="rv" style="--i:1"><span class="lab">${v.play.label}</span><div class="screen">${media(v.play.src, v.play.alt)}</div></figure></div>`;

V.brand = (v) => `<div class="brand-v"><figure class="rv"><span class="lab">${v.site.url}</span><div class="screen site" tabindex="0" aria-label="${esc(v.site.alt)}"><img src="${v.site.hero}" alt="${esc(v.site.alt)}" loading="lazy"><img src="${v.site.rest}" alt="" loading="lazy"></div></figure>
  <div class="emails4">${v.emails.map((e, i) => `<figure class="rv" style="--i:${i + 1}"><span class="lab">${e.label}</span>${phone(e.src, e.alt)}</figure>`).join('')}</div></div>`;

const nav = C.nav.map((n) => `<a${n.cur ? ' aria-current="page"' : ''}${/Other|CV/.test(n.label) && !n.cur ? ' class="hide-s"' : ''} href="${n.href}"${n.blank ? ' target="_blank" rel="noopener"' : ''}>${n.label.replace(/<span class="nl-x">(.*?)<\/span>/, '$1')}</a>`).join('');


// ---------- desktop screens: the same annotation language as Peek's phones ----------
// one screenshot, its boxes, dots, dotted leaders and notes, landing in the order the story tells them
const under = (s, k) => {
  if (!s || !s.list || !s.list.card) return '';
  const it = s.list.items[0];
  return k === 0 ? `<div class="hr"><p class="list-t">${s.list.title}</p><p class="hyp-t">${it.title}</p></div>`
    : k === 1 ? `<div class="hr"><p class="list-t">Result</p><p>${it.bench || it.text}</p></div>` : '';
};
const annot = (f, cls = '', foot = '') => {
  const items = f.items || [];
  const boxes = items.filter((it) => it.box).map((it) => { const [x, y, w, h] = it.box; return `<span class="box ${it.tone || 'flat'}" style="--x:${x}%;--y:${y}%;--w:${w}%;--h:${h}%;--i:${it.at || 0}"></span>`; }).join('');
  const pts = (o, end) => [[o.x, o.y], ...(o.via || []), ...(end ? [end] : [])].map(([x, y]) => `${x},${y}`).join(' ');
  const dots = items.flatMap((it) => [it, ...(it.also || [])]).map((o) => `<span class="an-dot" style="--x:${o.x}%;--y:${o.y}%"></span>`).join('');
  const paths = items.flatMap((it) => [`<i class="an-path" data-pts="${pts(it, [it.lx, it.ly])}"></i>`, ...(it.also || []).map((o) => `<i class="an-path" data-pts="${pts(o)}"></i>`)]).join('');
  const strong = (t) => /^(Main job|After|First)$/.test(t);
  const notes = items.map((it) => `<div class="an-note ${it.side === 'r' ? 'r' : 'l'}" style="--lx:${it.lx}%;--ly:${it.ly}%;--i:${it.at || 0}">${it.tag ? `<span class="pill ${strong(it.tag) ? 'ink' : 'line'}">${it.tag}</span>` : ''}<p class="h3">${it.t}</p>${it.d ? `<p class="d">${it.d}</p>` : ''}</div>`).join('');
  return `<figure class="an-p desk rv ${cls}" style="--ar:${ar(f.src)}">${f.label ? `<span class="lab">${f.label}</span>` : ''}<div class="an"><div class="screen">${media(f.src, f.alt)}</div>${boxes}${dots}${paths}<svg class="an-svg" aria-hidden="true"></svg>${notes}</div>${foot}</figure>`;
};
const V_anatomy_phone = V.anatomy;
V.anatomy = (v, s) => {
  if (!DESK) return V_anatomy_phone(v, s);
  const wide = v.panels && v.panels.reduce((t, p) => t + ar(p.src), 0) > 4;
  return v.panels ? `<div class="anat desk two${wide ? ' even' : ''}">${v.panels.map((p, k) => annot(p, '', under(s, k))).join('')}</div>` : `<div class="anat desk">${annot(v, 'solo')}</div>`;
};

V.needs = (v) => `<table class="tbl needs rv"><colgroup><col><col class="arw"><col></colgroup><thead><tr><th scope="col">${v.heads[0]}</th><td aria-hidden="true"></td><th scope="col">${v.heads[1]}</th></tr></thead>
  <tbody>${v.rows.map((r, i) => `<tr style="--i:${i}"><td>${r.a}</td><td class="to" aria-hidden="true"><svg viewBox="0 0 24 12" width="24" height="12"><path d="M0 6h22M17 1l5 5-5 5"/></svg></td><td class="ink">${r.b}</td></tr>`).join('')}</tbody></table>`;

V.findings = (v) => `<ol class="road find">${v.items.map((it, i) => `<li class="${it.pain ? 'now' : 'future'} rv" style="--i:${i}"><span class="n">${String(i + 1).padStart(2, '0')}</span><div><p class="h3">${it.t}</p></div>${it.tag ? `<span class="pill line">${it.tag}</span>` : ''}</li>`).join('')}</ol>`;

const marked = (c) => `<div class="an"><div class="screen">${media(c.src, c.alt)}</div>${(c.marks || []).map(([x, y, w, h], k) => `<span class="box flat" style="--x:${x}%;--y:${y}%;--w:${w}%;--h:${h}%;--i:${k}"></span>`).join('')}</div>`;
V.states = (v, s) => {
  if (v.rows) {
    const n = v.cols.length;
    return `<div class="inv-wrap rv"><table class="inv-t st" style="--n:${n}"><thead><tr><td></td>${v.cols.map((c) => `<th scope="col"><div class="draw">${marked(c)}</div><span class="inv-h"><b>${c.label}</b></span></th>`).join('')}</tr></thead>
    <tbody>${v.rows.map((r, ri) => `<tr><th scope="row">${r}</th>${v.cols.map((c) => `<td>${c.vals[ri]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  return `<div class="sts" style="grid-template-columns:${v.cols.map((c) => `minmax(0, ${ar(c.src)}fr)`).join(' ')}">${v.cols.map((c, i) => `<figure class="rv draw" style="--i:${i}"><span class="lab">${c.tag}</span>${marked(c)}<figcaption><p class="h3">${c.label}</p><p class="d">${c.d}</p></figcaption>${under(s, i)}</figure>`).join('')}</div>`;
};

V.levels = (v) => `${v.title ? `<p class="list-t lv-t rv">${v.title}</p>` : ''}<ol class="levels">${v.items.map((it, i) => `<li class="rv" style="--i:${i}"><span class="num">${i + 1}</span><p class="h3">${it.t}</p><p class="d">${it.q}</p></li>`).join('')}</ol>`;

V.dots = (v) => {
  const cell = (str) => `<td class="dset">${[...str].map((c, k) => `<i class="${c === 'Y' ? 'y' : 'n'}" style="--k:${k}" title="${v.who[k]}: ${c === 'Y' ? 'yes' : 'no'}"></i>`).join('')}</td>`;
  return `<figure class="dots"><table class="tbl dt"><thead><tr><td></td>${v.levels.map((l) => `<th scope="col">${l}</th>`).join('')}<th scope="col" class="nt">${v.notesTitle}</th></tr></thead>
  <tbody>${v.rows.map((r, i) => `<tr style="--r:${i}"><th scope="row">${r.f}</th>${r.s.map(cell).join('')}<td class="nt">${r.note ? `<span class="pill line">${r.note[0]}</span><span class="d">${r.note[1]}</span>` : ''}</td></tr>`).join('')}</tbody></table>
  <figcaption class="src">${v.caption}</figcaption></figure>`;
};

V.impact = (v) => {
  const h = v.hero;
  const hero = `<div class="imp-h rv"><div class="stat was"><b>${h.was}</b></div><span class="arr" aria-hidden="true">→</span><div class="stat"><b>${h.now}</b></div><span class="pill good">${h.delta}</span><p class="imp-u">${h.unit}</p></div>`;
  let rows = '';
  if (v.rows[0].bars) {
    rows = `<div class="hbars grow">${v.rows.map((r, i) => `<div class="hb"><span class="hl">${r.label}</span>${r.bars.map((b) => `<span class="track"><span class="hbar ${b.tone}" style="--v:${b.v}%;--i:${i}"></span><span class="hv" style="--v:${b.v}%">${b.t}</span></span>`).join('')}</div>`).join('')}
      <div class="hscale">${v.scale.map((t) => `<span>${t}</span>`).join('')}</div></div>`;
  } else {
    rows = `${v.lead ? `<p class="list-t">${v.lead}</p>` : ''}<table class="tbl pairs-t rv" style="--i:1"><tbody>${v.rows.map((r) => `<tr><th scope="row">${r.label}</th><td class="pr"><span class="was">${r.pair[0]}</span> → <b>${r.pair[1]}</b></td><td class="dl"><span class="pill good">${r.delta}</span></td></tr>`).join('')}</tbody></table>`;
  }
  return `<figure class="imp">${hero}<div class="imp-b">${rows}</div>${v.source ? `<figcaption class="src">${v.source}</figcaption>` : ''}</figure>`;
};

const SPOTS = [[0, 0, -2.2], [14, 13, 1.6], [3, 26, -1.2], [16, 39, 2.4], [4, 52, -1.8], [18, 65, 1.4], [40, 72, -2.6]];
V.prs = (v) => `<div class="feed pile" role="img" aria-label="${esc(v.items.map((it) => it.alt).join('; '))}">${v.items.map((it, i) => { const p = SPOTS[i % SPOTS.length]; return `<div class="msg${it.live ? ' live' : ''}" style="--i:${i};--x:${p[0]}%;--y:${p[1]}%;--r:${p[2]}deg;z-index:${i + 1}"><img src="${it.src}" alt="" loading="lazy" decoding="async"></div>`; }).join('')}</div>`;

// ---------- sections ----------
let chapterNo = 0;
for (const s of C.sections) {
  const tr = s.chapter ? chapterShort(s.chapter) : (STAGE[s.id] && STAGE[s.id] !== s.kick ? STAGE[s.id] : (STAGE[s.id] === '' ? '' : C.title));
  // a pain point names itself right above its title; the corner then just says which part of the story this is
  const pp = /^(Pain point \d+)\s*·\s*(.+)$/.exec(s.kick || s.dot || '');
  const kickTl = pp ? 'Pain points' : s.kick;
  const title = (tag = 'h2') => `${pp ? `<p class="eyebrow rv"><span>${pp[1]}</span><span>${pp[2]}</span></p>` : ''}<${tag} class="title rv">${ui(s.title)}</${tag}>`;
  const copy = s.body ? `<div class="copy rv" style="--i:1">${paras(s.body)}</div>` : '';
  const vis = s.visual && V[s.visual.type] ? V[s.visual.type](s.visual, s) : '';
  const src = '';

  if (s.layout === 'home-hero') {
    const [hola, name] = HOME.hello.split('<br>');
    const [prs, sys] = HOME.traits.filter((t) => t.kind !== 'case');
    const ints = [['media/other/nomads-s2.webp', 'Nomads in the City'], ['media/other/spec-c1.webp', 'Speculative design'], ['media/other/gv-h1.webp', 'Green Valley']];
    const tile = (cls, vis, t, d, href) => `<${href ? `a href="${href}"` : 'figure tabindex="0"'} class="tile ${cls} rv" style="--i:${d}"><span class="tv">${vis}</span><span class="tc"><b>${t.title}</b><span>${t.text}</span></span></${href ? 'a' : 'figure'}>`;
    frame({ id: s.id, cls: 'hm hero', body: `<div class="inner">
      <h1 class="hello"><span class="hola rv">${hola.replace(/<[^>]+>/g, '')}</span><span class="name rv" style="--i:1">${name}</span></h1>
      <div class="band"><p class="lede rv" style="--i:2">${HOME.about}</p>
      <div class="things" aria-label="${HOME.traitsLabel}">
      <div class="tiles">
        ${tile('t-prs', prs.images.filter((im) => !im.live).map((im) => media(im.src, im.alt)).join(''), prs, 3)}
        ${tile('t-sys', `<video src="${sys.src}" muted loop playsinline autoplay preload="metadata" aria-label="${esc(sys.alt)}"></video><button type="button" class="tv-open" data-open-film aria-label="Watch full screen: ${esc(sys.alt)}"></button>`, { title: sys.title, text: `${sys.text} <details class="explain"><summary>${sys.hint}</summary><p>${sys.explain}</p></details>` }, 4)}
        ${tile('t-int', ints.map(([src, alt]) => media(src, alt)).join(''), { title: 'I’m interdisciplinary', text: HOME.other.title }, 5, HOME.other.href)}
      </div></div></div></div>
      <dialog class="film" aria-label="${esc(sys.alt)}"><figure><video src="${sys.src}" muted loop playsinline preload="none"></video>
        <figcaption><b>${sys.title}</b><span>${sys.text}</span><span>${sys.explain}</span></figcaption></figure>
        <button type="button" class="film-x" aria-label="Close">Close</button></dialog>` });
    continue;
  }

  if (s.layout === 'home-work') {
    const work = HOME.traits.filter((t) => t.kind === 'case');
    frame({ id: s.id, cls: 'hm work', body: `<div class="inner"><p class="list-t rv">Selected work</p><div class="cards">${work.map((t, i) => `<a class="wcard rv" style="--i:${i + 1}" href="${t.href}">
        <span class="wimg">${media(t.desk.src, t.desk.alt)}</span>
        <span class="wtxt"><span class="lab">${t.kick}</span><b>${t.name}</b><span class="d">${t.line}</span><span class="go">${t.cta}</span></span></a>`).join('')}</div></div>` });
    continue;
  }

  if (s.layout === 'cover') {
    const facts = s.facts.map((f, i) => `<div class="rv" style="--i:${i + 2}"><p class="fl">${f.label}</p>${f.text ? `<p class="d">${f.text}</p>` : ''}${f.stats ? `<div class="stats${f.stats.some((st) => String(st.n).length > 6) ? ' wide' : ''}">${f.stats.map((st) => `<div class="stat"><b>${st.n}</b><span>${st.l}</span></div>`).join('')}</div>` : ''}</div>`).join('');
    const coverVis = s.visual && s.visual.frame === 'desk' ? `<div class="devices desk" style="--ar:${ar(s.visual.src)}">${screen(s.visual.src, s.visual.alt)}</div>` : vis;
    frame({ id: s.id, tl: '', cls: `cover${s.title.length > 8 ? ' long' : ''}`, body: `<div class="inner">
      <div class="stage"><h1 class="display">${s.title}</h1>${coverVis}</div>
      <div class="band"><div class="b-l"><p class="lede rv">${s.lede}</p><div class="copy rv" style="--i:1">${paras(s.body)}</div></div><div class="b-r"><div class="roles">${s.facts.map((f, i) => `<div class="rv" style="--i:${i + 2}"><p class="fl">${f.label}</p>${f.text ? `<p class="d">${f.text}</p>` : ''}${f.stats && !f.text ? `<div class="stats col">${f.stats.map((st) => `<div class="stat"><b>${st.n}</b><span>${st.l}</span></div>`).join('')}</div>` : ''}</div>`).join('')}</div>${s.facts.some((f) => f.stats && f.text) ? `<div class="stats rv" style="--i:4">${s.facts.filter((f) => f.text).flatMap((f) => f.stats || []).map((st) => `<div class="stat"><b>${st.n}</b><span>${st.l}</span></div>`).join('')}</div>` : ''}</div></div></div>` });
    continue;
  }

  if (s.layout === 'chapter') {
    chapterNo++;
    frame({ id: s.id, tl: `Chapter 0${chapterNo}`, tr: chapters.map((c, i) => `<span${i + 1 === chapterNo ? ' class="cur" aria-current="step"' : ''}>0${i + 1} ${c}</span>`).join(''), cls: 'chapter', body: `<div class="inner">
      <h2 class="display rv">${s.title}</h2>
      ${s.stats ? `<div class="stats rv" style="--i:1">${s.stats.map((st) => `<div class="stat"><b>${st.n}</b><span>${st.l}</span></div>`).join('')}</div>` : ''}
      ${s.sticker ? `<p class="sticker rv" style="--i:1"><span class="pill ink">${s.sticker.title}</span>${s.sticker.text}</p>` : ''}</div>` });
    continue;
  }

  if (s.layout === 'statement') {
    const nx = s.footer[0];
    frame({ id: s.id, tl: s.kick || 'Next', tr, cls: `stands${s.bare ? ' bare' : ''}`, body: `<div class="inner">${s.title ? title() : ''}
      ${nx ? `<a class="next rv" style="--i:1" href="${nx.href}"><span class="lab">${nx.kick}</span><span class="next-t">${nx.title}</span><span class="go">${nx.label}</span></a>` : ''}
      <div class="foot rv" style="--i:2">${s.contact ? `<p class="contact"><span>Let’s talk</span><a href="tel:+972587870349">+972 58 787 0349</a><a href="mailto:yaelgabriel25@gmail.com">yaelgabriel25@gmail.com</a><a href="https://www.linkedin.com/in/yael-gabriel/" target="_blank" rel="noopener">LinkedIn</a></p>` : ''}</div></div>` });
    continue;
  }

  // text block shared by split and stacked
  let extra = '';
  const hypUnder = DESK && s.list?.card && (s.visual?.panels || (s.visual?.type === 'states' && !s.visual.rows));
  if (s.list && s.visual?.type !== 'compare' && !hypUnder) {
    extra = s.list.card
      ? `<div class="panel hyp rv" style="--i:2"><p class="list-t">${s.list.title}</p>${s.list.items.map((it) => `<p class="h3">${it.title}</p>${it.bench || it.text ? `<p class="d">${it.bench || it.text}</p>` : ''}`).join('')}</div>`
      : `<div class="list rv" style="--i:2">${s.list.title ? `<p class="list-t">${s.list.title}</p>` : ''}<ul>${s.list.items.map((it) => `<li><p class="h3">${it.title}</p><p class="d">${it.text}</p></li>`).join('')}</ul></div>`;
  }
  if (s.points) extra += `<ul class="list points rv" style="--i:2">${s.points.map((p) => `<li><p class="h3">${p.t}</p><p class="d">${p.d}</p></li>`).join('')}</ul>`;
  if (s.bullets) extra += `<ul class="bul rv" style="--i:1">${s.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`;
  if (s.task) extra += `<p class="panel task rv" style="--i:2">${s.task}</p>`;
  if (s.link) extra += `<div class="actions rv" style="--i:3"><a class="btn" href="${s.link.href}" target="_blank" rel="noopener">${s.link.label}</a></div>`;
  let copyHtml = copy;
  if (s.visual?.type === 'experiment' || /class="xf"/.test((s.body || []).join(''))) {
    copyHtml = `<div class="copy rv" style="--i:1">${(s.body || []).map((p) => /class="xf"/.test(p) ? `<div class="xf panel">${p.replace(/<span class="xf"><span>/, '<span>').replace(/<\/span><\/span>$/, '</span>')}</div>` : `<p>${ui(p)}</p>`).join('')}</div>`;
  }

  if (s.visual?.type === 'compare' && !s.visual.items[0].zooms) {
    // before/after pairs: the shared skeleton, words left, screens right
    frame({ id: s.id, tl: kickTl, tr, br: src, body: `<div class="inner split pair"><div class="txt">${title()}${copyHtml}${extra}</div><div class="vis">${vis}</div></div>` });
  } else if (s.layout === 'split' && s.visual?.type !== 'compare') {
    frame({ id: s.id, tl: kickTl, tr, br: src, body: `<div class="inner split"><div class="txt">${title()}${copyHtml}${extra}</div><div class="vis">${vis}</div></div>` });
  } else {
    // stacked, steps, and the A/B compare: text on top, the visual full width below
    frame({ id: s.id, tl: kickTl, tr, br: src, cls: 'stacked', body: `<div class="inner"><div class="head">${title()}${copyHtml}${extra}</div>${vis}</div>` });
  }
}

const total = frames.length;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${C.home ? `${C.homeLabel} · ${C.title}` : `${C.title} · ${C.homeLabel}`}</title>
<!-- When deploying: paste your Adobe Fonts kit link here for Neue Haas Grotesk -->
<link rel="stylesheet" href="css/study.css">
<script src="js/cv.js" defer></script>
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="bar"><a class="brand" href="${C.homeHref}">${C.homeLabel}</a>${C.home ? (() => {
  const from = HOME.origin.map((o, k) => `${k ? o.k.toLowerCase() : o.k} in ${o.place}`).join(', ') + '.';
  return `<div class="geo"><button type="button" class="globe" aria-label="Where I’m from: ${from}"><canvas width="640" height="640"></canvas></button><ol class="gl-cap">${HOME.origin.map((o) => `<li><small>${o.k}</small>${o.flag ? o.flag + ' ' : ''}${o.place}</li>`).join('')}</ol></div>`;
})() : ''}<nav aria-label="Main">${nav}</nav></header>
<main id="main">
${frames.map((f, i) => `<section class="frame ${f.cls}"${f.id ? ` id="${f.id}"` : ''}>
  <p class="corner tl">${f.tl || ''}</p>
  <p class="corner tr">${f.tr || ''}</p>
  <p class="corner br">${f.br || ''}</p>
  ${f.body}
</section>`).join('\n')}
</main>
${C.home ? '<script src="js/vendor/cobe.min.js" defer></script>\n<script>window.ORIGIN = ' + JSON.stringify(HOME.origin.map((o) => [o.lat, o.lng])) + ';</script>\n' : ''}<script src="js/study.js"></script>
</body>
</html>`;
fs.writeFileSync(OUT, html);
console.log('frames', total);
