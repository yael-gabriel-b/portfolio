/* ============================================================
   CV viewer: clicking any "CV" link opens the CV on top of the page
   (an image of the PDF), with its links still clickable and a close button.
   Works the same on every page. Loaded by every HTML file.
   ============================================================ */
(function () {
  'use strict';
  var PDF = 'media/Yael-Gabriel-CV.pdf', IMG = 'media/cv.webp';
  /* clickable areas on the CV image, in % of the page (measured from the PDF: 595 × 842 pt) */
  var W = 595, H = 842, pad = 3;
  var spots = [
    { href: 'tel:+972587870349', label: 'Call Yael', x1: 362, x2: 450, y1: 32, y2: 42 },
    { href: 'mailto:yaelgabriel25@gmail.com', label: 'Email Yael', x1: 362, x2: 479, y1: 51, y2: 61 },
    { href: 'https://www.linkedin.com/in/yael-gabriel/', label: 'Yael on LinkedIn', x1: 362, x2: 489, y1: 70, y2: 80, blank: true }
  ];
  /* The printed CV's fourth contact line says only "Portfolio", with no address beside it,
     while the three lines above it each show their value. So the viewer draws the portfolio
     address over that word, as a real link, and the block reads the same way all the way down.
     Measured from the CV image: text starts at 363.74pt, sits on a baseline at 100.14pt, ~10.1pt type. */
  var SITE = 'index.html', SITE_TEXT = 'yael-gabriel-b.github.io/portfolio';

  var css = document.createElement('style');
  css.textContent =
    '.cvv{position:fixed;inset:0;z-index:200;background:rgba(255,255,255,.72);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);overflow-y:auto;opacity:0;pointer-events:none;transition:opacity .35s ease}' +
    '.cvv.open{opacity:1;pointer-events:auto}' +
    '.cvv-bar{position:sticky;top:0;z-index:2;display:flex;justify-content:flex-end;gap:8px;padding:16px 20px}' +
    '.cvv-bar a,.cvv-bar button{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 18px;border-radius:999px;border:0;font:500 14px/1 inherit;font-family:inherit;cursor:pointer;text-decoration:none}' +
    '.cvv-dl{background:#0b0b0b;color:#fff}.cvv-dl:hover{background:#333}' +
    '.cvv-x{background:#fff;color:#0b0b0b;width:40px;padding:0!important;justify-content:center;font-size:22px!important;box-shadow:0 1px 4px rgba(0,0,0,.1)}.cvv-x:hover{background:#eee}' +
    '.cvv-page{container-type:inline-size;position:relative;width:min(860px,92vw);margin:0 auto 48px;background:#fff;box-shadow:0 30px 80px -20px rgba(0,0,0,.25),0 1px 4px rgba(0,0,0,.06);transform:translateY(14px);transition:transform .5s cubic-bezier(.2,.7,.2,1)}' +
    '.cvv.open .cvv-page{transform:none}' +
    '.cvv-page img{display:block;width:100%;height:auto;aspect-ratio:595/842}' +
    '.cvv-page a.cvv-s{position:absolute;border-radius:4px;transition:background .2s}' +
    '.cvv-page a.cvv-s:hover{background:rgba(255,226,77,.45)}' +
    /* Measured off the CV image itself. On all four contact lines the icon ends at 366.7pt and the
       text starts at 375.2pt; the lines sit 18.98pt apart, the fourth on a baseline at 99pt. Setting
       the other two lines' own strings in Helvetica Neue Light reproduces their ink to the pixel at
       9.8pt, so that is the size and weight here. 1pt = (100/595)cqw across, (100/842)% down.
       The padding only makes the white patch tall enough to hide the printed word underneath;
       it does not move the baseline. */
    '.cvv-url{position:absolute;left:62.941%;top:10.660%;display:block;white-space:nowrap;' +
    'background:#fff;color:#141414;text-decoration:none;font-family:var(--ft,inherit);' +
    'font-weight:300;font-size:14px;font-size:1.6471cqw;line-height:1;padding:1px 0 1px;padding:.1681cqw 0 .0504cqw}' +
    '.cvv-url:hover,.cvv-url:focus-visible{text-decoration:underline;text-underline-offset:.18em}' +
    'html.cvv-lock{overflow:hidden}';
  document.head.appendChild(css);

  var v = document.createElement('div');
  v.className = 'cvv'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Yael Gabriel, CV');
  v.innerHTML = '<div class="cvv-bar"><button type="button" class="cvv-x" aria-label="Close">×</button></div>' +
    '<div class="cvv-page"><img data-src="' + IMG + '" alt="Yael Gabriel, CV" decoding="async">' +
    spots.map(function (s) {
      return '<a class="cvv-s" href="' + s.href + '"' + (s.blank ? ' target="_blank" rel="noopener"' : '') + ' aria-label="' + s.label + '" style="left:' + ((s.x1 - pad) / W * 100) + '%;top:' + ((s.y1 - pad) / H * 100) + '%;width:' + ((s.x2 - s.x1 + pad * 2) / W * 100) + '%;height:' + ((s.y2 - s.y1 + pad * 2) / H * 100) + '%"></a>';
    }).join('') + '<a class="cvv-url" href="' + SITE + '" aria-label="Yael Gabriel, portfolio home">' + SITE_TEXT + '</a>' + '</div>';
  var mount = function () { document.body.appendChild(v); };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  /* the CV image (365 KB) loads only when someone heads for a CV link, not with every page */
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
