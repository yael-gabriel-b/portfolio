/* ============================================================
   CV viewer: clicking any "CV" link opens the CV on top of the page
   (an image of the PDF), with its links still clickable and a close button.
   Works the same on every page. Loaded by every HTML file.
   ============================================================ */
(function () {
  'use strict';
  /* The ?v on the image is a cache buster. Browsers hold on to a file for as long as the URL stays
     the same, so after a new CV goes up people who had seen the old one kept seeing it. Bump the
     date whenever media/cv.webp is replaced and every browser fetches the new picture at once.
     Don't put a ?v on the PDF: the click handler below matches links by their .pdf ending. */
  var PDF = 'media/Yael-Gabriel-CV.pdf', IMG = 'media/cv.webp?v=2026-12-06';
  /* clickable areas on the CV image, in % of the page (measured from the PDF: 595 × 842 pt) */
  var W = 595, H = 842, pad = 3;
  /* Measured off the CV image: on all four lines the icon runs 356.9 to 367pt and the text starts
     at 375pt. The last two lines are printed with an underline, so their boxes reach a little lower
     to take it in. The CV carries these links itself now; these boxes just make them work on top
     of the picture of it. */
  var spots = [
    { href: 'tel:+972587870349', label: 'Call Yael', x1: 362, x2: 450, y1: 33, y2: 44 },
    { href: 'mailto:yaelgabriel25@gmail.com', label: 'Email Yael', x1: 362, x2: 478, y1: 52, y2: 63 },
    { href: 'https://www.linkedin.com/in/yael-gabriel/', label: 'Yael on LinkedIn', x1: 362, x2: 489, y1: 71, y2: 84, blank: true },
    { href: 'index.html', label: 'Yael Gabriel, portfolio home', x1: 362, x2: 408, y1: 90, y2: 101 }
  ];

  var css = document.createElement('style');
  css.textContent =
    '.cvv{position:fixed;inset:0;z-index:200;background:rgba(255,255,255,.72);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);overflow-y:auto;opacity:0;pointer-events:none;transition:opacity .35s ease}' +
    '.cvv.open{opacity:1;pointer-events:auto}' +
    '.cvv-bar{position:sticky;top:0;z-index:2;display:flex;justify-content:flex-end;gap:8px;padding:16px 20px}' +
    '.cvv-bar a,.cvv-bar button{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 18px;border-radius:999px;border:0;font:500 14px/1 inherit;font-family:inherit;cursor:pointer;text-decoration:none}' +
    '.cvv-dl{background:#0b0b0b;color:#fff}.cvv-dl:hover{background:#333}' +
    '.cvv-x{background:#fff;color:#0b0b0b;width:40px;padding:0!important;justify-content:center;font-size:22px!important;box-shadow:0 1px 4px rgba(0,0,0,.1)}.cvv-x:hover{background:#eee}' +
    '.cvv-page{position:relative;width:min(860px,92vw);margin:0 auto 48px;background:#fff;box-shadow:0 30px 80px -20px rgba(0,0,0,.25),0 1px 4px rgba(0,0,0,.06);transform:translateY(14px);transition:transform .5s cubic-bezier(.2,.7,.2,1)}' +
    '.cvv.open .cvv-page{transform:none}' +
    '.cvv-page img{display:block;width:100%;height:auto;aspect-ratio:595/842}' +
    '.cvv-page a.cvv-s{position:absolute;border-radius:4px;transition:background .2s}' +
    '.cvv-page a.cvv-s:hover{background:rgba(255,226,77,.45)}' +
    'html.cvv-lock{overflow:hidden}';
  document.head.appendChild(css);

  var v = document.createElement('div');
  v.className = 'cvv'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Yael Gabriel, CV');
  v.innerHTML = '<div class="cvv-bar"><button type="button" class="cvv-x" aria-label="Close">×</button></div>' +
    '<div class="cvv-page"><img data-src="' + IMG + '" alt="Yael Gabriel, CV" decoding="async">' +
    spots.map(function (s) {
      return '<a class="cvv-s" href="' + s.href + '"' + (s.blank ? ' target="_blank" rel="noopener"' : '') + ' aria-label="' + s.label + '" style="left:' + ((s.x1 - pad) / W * 100) + '%;top:' + ((s.y1 - pad) / H * 100) + '%;width:' + ((s.x2 - s.x1 + pad * 2) / W * 100) + '%;height:' + ((s.y2 - s.y1 + pad * 2) / H * 100) + '%"></a>';
    }).join('') + '</div>';
  var mount = function () { document.body.appendChild(v); };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  /* the CV image (343 KB) loads only when someone heads for a CV link, not with every page */
  var load = function () { var im = v.querySelector('img[data-src]'); if (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); } };
  document.addEventListener('pointerover', function (e) { if (e.target.closest && e.target.closest('a[href$="Yael-Gabriel-CV.pdf"]')) load(); }, { passive: true });
  document.addEventListener('focusin', function (e) { if (e.target.closest && e.target.closest('a[href$="Yael-Gabriel-CV.pdf"]')) load(); });
  var last = null;
  var open = function (from) {
    load();
    last = from; v.scrollTop = 0;
    v.classList.add('open'); document.documentElement.classList.add('cvv-lock');
    v.querySelector('.cvv-x').focus();
  };
  var close = function () {
    v.classList.remove('open'); document.documentElement.classList.remove('cvv-lock');
    if (last && last.focus) last.focus();
  };

  /* any link to the CV PDF opens the viewer (except the viewer's own Download button) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href$="Yael-Gabriel-CV.pdf"]');
    if (!a || a.classList.contains('cvv-dl')) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation(); open(a);
  }, true);
  v.addEventListener('click', function (e) { if (e.target === v || e.target.closest('.cvv-x')) close(); });
  /* while it is open, arrows and scroll belong to the CV, not to the page behind it */
  window.addEventListener('keydown', function (e) {
    if (!v.classList.contains('open')) return;
    if (e.key === 'Escape') { close(); return; }
    e.stopImmediatePropagation();
  }, true);
  window.addEventListener('wheel', function (e) { if (v.classList.contains('open')) e.stopImmediatePropagation(); }, { capture: true, passive: true });
})();

/* Dec 20: navigation. The name on the left of every top bar goes home. Above the page title, a small
   "← Peek"-style link takes you back to the page of this site you came from; it only appears when you
   came from another page here (never from home, which the name covers, and never from outside). */
(function () {
  var LABELS = {
    'peek.html': 'Peek', 'moderation.html': 'Reviews Moderation', 'other.html': 'Other cool stuff',
    'other-nomads.html': 'Nomads in the City', 'other-spec.html': 'Speculative Futures', 'other-gv.html': 'Gender Violence & Space',
    'other-soma.html': 'No more SOMA', 'other-voice.html': 'Voice Painter'
  };
  var page = function (u) { return (u.pathname.split('/').pop() || 'index.html'); };
  var ref = null;
  try { var r = new URL(document.referrer); if (r.origin === location.origin) ref = page(r); } catch (e) {}
  var here = page(location);
  var ARROW = '<svg class="ic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>';
  var st = document.createElement('style');
  st.textContent = '.ctx-back{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:400;line-height:1.4;color:var(--mute,#6e6e6e);text-decoration:none;transition:color .2s}' +
    '.ctx-back:hover{color:var(--ink,#0a0a0a)}.ctx-back .ic{flex:none;transition:transform .25s cubic-bezier(.2,.7,.2,1)}.ctx-back:hover .ic{transform:translateX(-3px)}' +
    '.cv2-t > .ctx-back{align-self:flex-start;margin:0 0 20px}';
  document.head.appendChild(st);
  var run = function () {
    if (!ref || ref === here || ref === 'index.html' || !LABELS[ref]) return;
    var a = document.createElement('a');
    a.className = 'ctx-back'; a.href = ref; a.innerHTML = ARROW + LABELS[ref];
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || history.length < 2) return;
      e.preventDefault(); history.back();
    });
    var old = document.querySelector('main > a.back, body > a.back');      /* Other sub-pages: their "← Other cool stuff" link */
    var title = document.querySelector('.cv2-t');                            /* case studies */
    if (old) { if (ref === 'other.html') return; a.className += ' back'; old.replaceWith(a); }
    else if (title) title.insertBefore(a, title.firstChild);
    else { var t = document.querySelector('.ed-title'); if (t) t.insertBefore(a, t.firstChild); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* Dec 20: on Reviews Moderation, a number never ends a line apart from the word after it
   ("6 minutes", "5 brands", "72 support tickets"): the space after a number becomes non-breaking. */
(function () {
  if (!/moderation\.html$/.test(location.pathname)) return;
  var run = function () {
    var root = document.getElementById('case'); if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (/\d[\d.,%+×→]*\s[A-Za-z]/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/(\d[\d.,%+×]*) (?=[A-Za-z])/g, '$1\u00a0');
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
