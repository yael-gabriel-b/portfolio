/* ============================================================
   HOMEPAGE ENGINE
   Builds the homepage from window.HOME (content/home.js).
   You should not need to edit this file to change content.
   ============================================================ */
(function () {
  'use strict';
  var H = window.HOME, root = document.getElementById('home');
  if (!H || !root) return;

  /* scattered positions for the floating Slack messages: [left %, top %, rotation deg] */
  var spots = [[0, 0, -2.2], [14, 15, 1.6], [3, 30, -1.2], [16, 45, 2.4], [4, 60, -1.8], [18, 74, 1.4], [44, 34, -2.6]];

  var traitHTML = function (t, i) {
    var v = '';
    if (t.kind === 'prs') {
      v = '<div class="vis prs">' + t.images.map(function (im, k) {
        var s = spots[k % spots.length], live = !!im.live;
        return '<figure class="pr' + (live ? ' live' : '') + '" style="--x:' + s[0] + '%;--y:' + s[1] + '%;--r:' + s[2] + 'deg;--d:' + (-k * 0.9) + 's;--o:' + (k - (t.images.length - 1) / 2) + ';z-index:' + (k + 1) + '">' +
          '<img src="' + im.src + '" alt="' + im.alt + '"></figure>';
      }).join('') + '</div>';
    } else if (t.kind === 'video') {
      v = '<div class="vis vid" tabindex="0" aria-label="' + t.alt + '. ' + t.explain + '"><div class="frame">' +
        '<video src="' + t.src + '" muted loop playsinline autoplay preload="auto" aria-hidden="true"></video></div>' +
        '<span class="hint">' + t.hint + '</span><p class="explain">' + t.explain + '</p></div>';
    }
    return '<article class="trait t' + (i + 1) + '">' + v + '<div class="cap"><h2>' + t.title + '</h2><p>' + t.text + '</p></div></article>';
  };

  var caseHTML = function (t) {
    return '<a class="case" href="' + t.href + '" data-open>' +
      (t.video ? '<span class="case-img is-cover" aria-hidden="true"><video src="' + t.video + '" poster="' + t.video.replace('.mp4', '.jpg') + '" muted loop playsinline autoplay preload="auto"></video></span>' :
        t.img ? '<span class="case-img" aria-hidden="true"><img src="' + t.img.src + '" alt=""></span>' : '') +
      '<span class="case-t"><span class="case-top"><span class="k">' + t.kick + '</span></span>' +
      '<b>' + t.name + '</b><p>' + t.line + '</p>' +
      (t.meta ? '<span class="meta">' + t.meta.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</span>' : '') +
      '<span class="cta">' + t.cta + ' <i>→</i></span></span></a>';
  };
  var syncVids = function () {
    root.querySelectorAll('.is-vid video').forEach(function (v) {
      var go = function () { try { v.currentTime = +v.dataset.off; } catch (e) {} v.play && v.play().catch(function () {}); };
      if (v.readyState > 0) go(); else v.addEventListener('loadedmetadata', go, { once: true });
    });
  };
  var proof = H.traits.filter(function (t) { return t.kind !== 'case'; });
  var cs = H.traits.filter(function (t) { return t.kind === 'case'; })[0];

  var o = H.other;
  /* Dec 20: the same top bar as the case studies, except the homepage shows the name on the left instead of Back */
  var nav = '<header class="hbar"><a class="brand" href="index.html">Yael Gabriel</a><nav><a href="peek.html">Peek</a><a href="moderation.html"><span class="nl-x">Reviews </span>Moderation</a><a href="other.html">Other cool stuff</a><a href="media/Yael-Gabriel-CV.pdf" target="_blank" rel="noopener">CV</a></nav></header>';
  var originHTML = '<div class="origin" data-in><button type="button" class="globe" aria-label="Where I’m from"><canvas width="640" height="640"></canvas></button>' +
    '<span class="gl-hint">Where I’m from</span>' +
    '<ol class="gl-cap">' + H.origin.map(function (p) { return '<li><small>' + p.k + '</small>' + (p.flag ? '<span class="flag" aria-hidden="true">' + p.flag + '</span> ' : '') + p.place + '</li>'; }).join('') + '</ol></div>';
  /* layout C (default): a hero, then two columns: About on the left, the case study on the right. ?layout=b shows the earlier split */
  var useB = true; /* layout C (hero + two columns) was tried on Dec 4 and set aside */
  /* layout D (default since Dec 4): name and intro at the bottom left, the work fanning out above it. ?layout=b shows the split */
  var useD = !/[?&]layout=b\b/.test(location.search);
  /* cover exploration (Dec 4): ?cover=a is the clean fan, ?cover=b is the editorial canvas */
  var cover = (location.search.match(/[?&]cover=([abco])\b/) || [])[1] || (/[?&]layout=b\b/.test(location.search) ? '' : 'o');
  var t1c = proof[0], t2c = proof[1];
  var pills = nav; /* same plain header as Other cool stuff, so the pages feel connected */
  var fromLine = H.origin.map(function (p, k) { return (k ? p.k.toLowerCase() : p.k) + ' in ' + p.place; }).join(', ') + '.';
  var marble = '<span class="marble"><button type="button" class="globe" aria-label="Where I’m from: ' + fromLine + '"><canvas width="640" height="640"></canvas></button></span>';
  if (cover === 'o') {
    /* cover O (Dec 4): organized. Where I'm from on top, the name big, three things in a row; Peek big on the right */
    document.body.classList.add('cv', 'cv-c', 'cv-o', 'cv-h');
    var stk = t1c.images.filter(function (im) { return !im.live; });
    /* Dec 20: the globe lives in the top bar, centered, on the homepage only. Hover it and
       born, raised and based open underneath */
    var geo = '<div class="cvo-geo origin bar-geo"><button type="button" class="globe" aria-label="Where I’m from: ' + fromLine + '"><canvas width="640" height="640"></canvas></button>' +
      '<ol class="gl-cap">' + H.origin.map(function (p) { return '<li><small>' + p.k + '</small>' + (p.flag ? p.flag + ' ' : '') + p.place + '</li>'; }).join('') + '</ol></div>';
    root.innerHTML = nav.replace('</header>', geo + '</header>') +
      '<section class="cvo">' +
        '<div class="cvo-l">' +
          '<div class="cvo-me"><h1>' + H.hello + '</h1><p class="cvo-intro">' + H.about + '</p></div>' +
          '<div class="cvc-traits cvo-traits">' +
            '<figure class="cvc-tr tr-pr" tabindex="0"><span class="tv prs">' + stk.map(function (im) { return '<img src="' + im.src + '" alt="' + im.alt + '">'; }).join('') + '</span><figcaption><b>' + t1c.title + '</b><span>' + t1c.text + '</span></figcaption></figure>' +
            '<figure class="cvc-tr tr-sys" tabindex="0"><span class="tv"><span class="sysv"><video src="' + t2c.src + '#t=0.1" muted loop playsinline preload="auto" aria-label="' + t2c.alt + '"></video></span><span class="sys-pop">' + t2c.explain + '</span></span><figcaption><b>' + t2c.title + '</b><span>' + t2c.text + '</span></figcaption></figure>' +
            '<a class="cvc-tr tr-int" href="' + o.href + '"><span class="tv ints">' + [['media/other/nomads-s2.webp','Nomads in the City'],['media/other/spec-c1.webp','Speculative design'],['media/other/gv-h1.webp','Green Valley']].map(function (t) { return '<img src="' + t[0] + '" alt="' + t[1] + '">'; }).join('') + '</span><span class="cap"><b>I’m interdisciplinary</b><span>' + o.title + ' <svg class="ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg></span></span></a>' +
          '</div>' +
          /* Dec 20: a floating chip at the bottom of the first screen; click it to scroll to the two case studies */
          '<div class="sw-chip"><a class="sw-btn" href="#work">Selected works <svg class="ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg></a>' +
'</div>' +
        '</div>' +
        /* Dec 20: the case studies as two cards under the hero, side by side. The desktop picture
           runs edge to edge in the card, the button sits to the right of the words */
        '<div class="hc-cases" id="work">' + H.traits.filter(function (t) { return t.kind === 'case'; }).map(function (c) {
          return '<a class="hc-card" href="' + c.href + '" data-open>' +
            '<span class="hc-img"><span class="hc-frame"><span class="hc-bar" aria-hidden="true"><i></i><i></i><i></i></span><img src="' + c.desk.src + '" alt="' + c.desk.alt + '"></span></span>' +
            '<span class="hc-info"><span class="hc-t"><b>' + c.name + '</b><span>' + c.line + '</span></span>' +
            '<span class="hc-btn">Read case study <svg class="ic" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></span></span></a>';
        }).join('') + '</div>' +
      '</section>';
  } else   if (cover === 'a') {
    document.body.classList.add('cv', 'cv-a');
    root.innerHTML = pills +
      '<section class="cva">' +
        '<div class="cva-arc">' +
          '<span class="cva-src origin" data-cap="<b>Where I’m from</b> ' + fromLine + '">' + marble + '</span>' +
          '<a class="cva-c c1" href="' + cs.href + '" data-open data-cap="<b>' + cs.name + '</b> ' + cs.kick + ' <i>→</i>"><span class="card"><video src="' + cs.video + '" poster="' + cs.img.src + '" muted loop playsinline autoplay preload="auto" aria-hidden="true"></video></span></a>' +
          '<span class="cva-c c2" data-cap="<b>' + t1c.title + '</b> ' + t1c.text + '"><span class="card slack"><img src="' + t1c.images[t1c.images.length - 1].src + '" alt="' + t1c.images[t1c.images.length - 1].alt + '"><img src="' + t1c.images[0].src + '" alt=""><img src="' + t1c.images[2].src + '" alt=""></span></span>' +
          '<span class="cva-c c3" data-cap="<b>' + t2c.title + '</b> ' + t2c.text + '"><span class="card"><video src="' + t2c.src + '" muted loop playsinline autoplay preload="auto" aria-label="' + t2c.alt + '"></video></span></span>' +
          '<span class="cva-c ghost g1"><span class="card"></span></span><span class="cva-c ghost g2"><span class="card"></span></span><span class="cva-c ghost g3"><span class="card"></span></span>' +
          '<p class="cva-cap" aria-live="polite"></p>' +
        '</div>' +
        '<span class="orb black o1" aria-hidden="true"></span><span class="orb clear o2" aria-hidden="true"></span>' +
        '<div class="cva-foot"><h1 data-in>' + H.hello + '</h1><p class="about" data-in>' + H.about + '</p></div>' +
      '</section>';
    var capEl = root.querySelector('.cva-cap'), def = root.querySelector('.c1').dataset.cap;
    capEl.innerHTML = def;
    root.querySelectorAll('[data-cap]').forEach(function (el) {
      var on = function () { capEl.innerHTML = el.dataset.cap; };
      var off = function () { capEl.innerHTML = def; };
      el.addEventListener('mouseenter', on); el.addEventListener('mouseleave', off);
      el.addEventListener('focusin', on); el.addEventListener('focusout', off);
    });
  } else if (cover === 'c') {
    /* cover C (Dec 4): the roast applied. One grid, one star (Peek), one material object (the glass globe), traits as one row */
    document.body.classList.add('cv', 'cv-c');
    var stack = t1c.images.slice(1, -1).concat([t1c.images[t1c.images.length - 1], t1c.images[0]]);
    root.innerHTML = nav +
      '<section class="cvc">' +
        '<div class="cvc-me">' +
          '<h1 data-in>' + H.hello + '</h1>' +
          '<p class="cvc-intro" data-in>' + H.about + '</p>' +
        '</div>' +
        '<figure class="tr-geo cvc-float" tabindex="0" aria-label="Where I’m from: ' + fromLine + '"><span class="earth"><canvas></canvas></span><figcaption><b>Where I’m from</b><span class="flags">' + H.origin.map(function (p) { return '<em><small>' + p.k + '</small>' + p.flag + ' ' + p.place + '</em>'; }).join('') + '</span></figcaption></figure>' +
        '<a class="cvc-case" href="' + cs.href + '" data-open>' +
          '<span class="cvc-img"><img src="media/webapp-desktop-explore.webp" alt="The Peek web app on desktop: the Explore grid"><video class="ed-phone" src="media/tab-explore-v2.mp4" poster="media/tab-explore-v2.jpg" muted loop playsinline autoplay preload="auto" aria-hidden="true"></video></span>' +
          '<span class="cvc-info"><span class="cvc-k">' + cs.kick + '</span><b>' + cs.name + '</b><span class="cvc-line">' + cs.line + '</span>' +
          '<span class="cvc-btn">' + cs.cta + ' <i>→</i></span></span>' +
        '</a>' +
        '<div class="cvc-traits">' +
          '<a class="cvc-tr tr-int" href="' + o.href + '"><span class="tv ints">' + [['media/other/nomads-s2.webp','Nomads in the City'],['media/other/spec-c1.webp','Speculative design'],['media/other/gv-h1.webp','Green Valley']].map(function (t) { return '<img src="' + t[0] + '" alt="' + t[1] + '">'; }).join('') + '</span><span class="cap"><b>I’m interdisciplinary</b><span>' + o.title + ' ↗</span></span></a>' +
          '<figure class="cvc-tr tr-pr" tabindex="0"><span class="tv prs">' + stack.map(function (im) { return '<img src="' + im.src + '" alt="' + im.alt + '">'; }).join('') + '</span><figcaption><b>' + t1c.title + '</b><span>' + t1c.text + '</span></figcaption></figure>' +
          '<figure class="cvc-tr tr-sys" tabindex="0"><span class="tv"><span class="sysv"><video src="' + t2c.src + '" muted loop playsinline autoplay preload="auto" aria-label="' + t2c.alt + '"></video></span><span class="sys-pop">' + t2c.explain + '</span></span><figcaption><b>' + t2c.title + '</b><span>' + t2c.text + '</span></figcaption></figure>' +
        '</div>' +
      '</section>';
  } else if (cover === 'b') {
    document.body.classList.add('cv', 'cv-b');
    var h = '<i></i><i></i><i></i><i></i>';
    root.innerHTML = pills +
      '<section class="cvb">' +
        '<span class="num n1">01</span><span class="num n2">02</span>' +
        '<div class="cvb-type"><h1 data-in>' + H.hello + '</h1><p class="about cvb-intro" data-in>' + H.about + '</p></div>' +
        '<a class="cvb-link" href="' + cs.href + '" data-open>' +
          '<span class="sel cvb-case">' + h + '<span class="tag">' + cs.name + '</span>' +
            '<span class="card"><video src="' + cs.video + '" poster="' + cs.img.src + '" muted loop playsinline autoplay preload="auto" aria-hidden="true"></video></span></span>' +
          '<span class="cvb-t"><span class="cvb-k">' + cs.kick + '</span><b>' + cs.name + '</b><span class="cvb-line">' + cs.line + '</span>' +
            '<span class="cvb-btn">' + cs.cta + ' <i>→</i><svg class="cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 2l17 8.5-7.2 1.9L9.6 20z"/></svg></span></span>' +
        '</a>' +
        '<figure class="dash cvb-pr" tabindex="0"><span class="prs-stack">' + t1c.images.slice(1, -1).concat([t1c.images[t1c.images.length - 1], t1c.images[0]]).map(function (im) { return '<img src="' + im.src + '" alt="' + im.alt + '">'; }).join('') + '</span><figcaption><b>' + t1c.title + '</b><span> ' + t1c.text + '</span></figcaption></figure>' +
        '<figure class="sel cvb-sys" tabindex="0">' + h + '<span class="card"><video src="' + t2c.src + '" muted loop playsinline autoplay preload="auto" aria-label="' + t2c.alt + '"></video></span><span class="sys-explain">' + t2c.explain + '</span><figcaption><b>' + t2c.title + '</b><span> ' + t2c.text + '</span></figcaption></figure>' +
        '<figure class="cvb-geo origin">' + marble + '<figcaption><b>Where I’m from</b><span> ' + fromLine + '</span></figcaption></figure>' +
        '<span class="cross" aria-hidden="true"><i></i><i></i></span>' +
        '<span class="orb black o3" aria-hidden="true"></span><span class="orb black o4" aria-hidden="true"></span>' +
      '</section>';
  } else
  if (useD) {
    var t1 = proof[0], t2 = proof[1];
    root.innerHTML = nav +
      '<section class="stage fanp">' +
        '<div class="fan">' +
          '<a class="fan-i fan-case" href="' + cs.href + '" data-open style="--i:0">' +
            '<span class="fan-card"><video src="media/peek-cover-v8.mp4" poster="media/peek-cover-v8.jpg" muted loop playsinline autoplay preload="auto" aria-hidden="true"></video></span>' +
            '<span class="fan-cap"><b>' + cs.name + '</b> ' + cs.kick + ' <i>→</i></span></a>' +
          '<figure class="fan-i fan-pr" style="--i:1"><span class="fan-card"><img src="' + t1.images[t1.images.length - 1].src + '" alt="' + t1.images[t1.images.length - 1].alt + '"><img src="' + t1.images[0].src + '" alt=""><img src="' + t1.images[2].src + '" alt=""></span><figcaption class="fan-cap"><b>' + t1.title + '</b> ' + t1.text + '</figcaption></figure>' +
          '<figure class="fan-i fan-sys" style="--i:2"><span class="fan-card"><video src="' + t2.src + '" muted loop playsinline autoplay preload="auto" aria-label="' + t2.alt + '"></video></span><figcaption class="fan-cap"><b>' + t2.title + '</b> ' + t2.text + '</figcaption></figure>' +
          '<figure class="fan-i fan-geo origin" style="--i:3"><button type="button" class="globe" aria-label="Where I’m from"><canvas width="640" height="640"></canvas></button><figcaption class="fan-cap"><b>Where I’m from</b> ' + H.origin.map(function (p, k) { return (k ? p.k.toLowerCase() : p.k) + ' in ' + p.place; }).join(', ') + '.</figcaption></figure>' +
        '</div>' +
        '<div class="fan-intro"><p class="about" data-in>' + H.about + '</p><h1 data-in>' + H.hello + '</h1></div>' +
      '</section>';
  } else

  if (!useB) {
    var cvid = cs.video ? '<span class="case-img hb-media" aria-hidden="true"><video src="' + cs.video + '" poster="' + cs.poster + '" muted loop playsinline autoplay preload="auto"></video></span>' : '<span class="case-img hb-media" aria-hidden="true"><img src="' + cs.img.src + '" alt=""></span>';
    root.innerHTML = nav +
      '<section class="stage hb">' +
        '<div class="top hb-hero"><div class="hero"><h1 data-in>' + H.hello + '</h1><p class="about" data-in>' + H.about + '</p></div>' + originHTML + '</div>' +
        '<div class="hb-cols">' +
          '<div class="hb-col hb-about"><p class="hb-h" data-in>' + H.traitsLabel + '</p>' +
            '<div class="traits">' + proof.map(traitHTML).join('') + '</div></div>' +
          '<div class="hb-col hb-work"><p class="hb-h" data-in>The case study</p>' +
            '<a class="case hb-case" href="' + cs.href + '" data-open>' + cvid +
            '<span class="case-t"><span class="hb-ct"><b>' + cs.name + '</b><p>' + cs.line + '</p></span><span class="cta">' + cs.cta + ' <i>→</i></span></span></a></div>' +
        '</div>' +
      '</section>';
  } else
  root.innerHTML =
    '<header class="hbar"><a class="brand" href="index.html">Yael Gabriel</a><nav><a href="peek.html">Peek case study</a><a href="' + o.href + '" class="oth">' + o.title + '</a><a href="media/Yael-Gabriel-CV.pdf" target="_blank" rel="noopener">CV</a></nav></header>' +
    '<section class="stage split">' +
      '<div class="left">' +
      '<div class="top">' +
        '<div class="hero"><h1 data-in>' + H.hello + '</h1><p class="about" data-in>' + H.about + '</p></div>' +
      '</div>' +
      /* where I'm from sits with the things I bring: three items, one language */
      '<div class="proof"><p class="tlabel" data-in>' + H.traitsLabel + '</p>' +
      '<div class="traits three">' +
        '<article class="trait t0"><div class="vis origin"><button type="button" class="globe" aria-label="Where I’m from: ' + H.origin.map(function (p) { return p.k + ' ' + p.place; }).join(', ') + '"><canvas width="640" height="640"></canvas></button></div>' +
        '<div class="cap"><h2>Where I’m from</h2><p>' + H.origin.map(function (p) { return (p.k === H.origin[0].k ? p.k : p.k.toLowerCase()) + ' in ' + p.place; }).join(', ') + '.</p></div></article>' +
        proof.map(traitHTML).join('') + '</div></div>' +
      '</div>' +
      '<div class="right">' + (cs ? caseHTML(cs) : '') + '</div>' +
    '</section>';

  syncVids();
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = window.matchMedia('(min-width: 900px)').matches;

  /* Dec 6: the motion library and the globe library are now fetched after the page rather than
     before it, so the words and pictures are on screen while those are still arriving. The page
     used to stay blank until every script had landed. Each of the two blocks below waits for its
     own library and starts when it lands; if one never arrives, that part is simply still. */
  var builtAt = Date.now();
  var waitFor = function (have, run, tries) {
    if (have()) { run(true); return; }
    if (tries > 300) { run(false); return; } /* about ten seconds, then carry on without it */
    setTimeout(function () { waitFor(have, run, tries + 1); }, 32);
  };

  /* ---------- the globe: born, raised, based ---------- */
  waitFor(function () { return !!window.createGlobe; }, function (ready) {
    var btn = root.querySelector('.globe'), cv = btn && btn.querySelector('canvas');
    if (!cv || !ready) { if (btn) btn.closest('.origin').classList.add('no-globe'); return; }
    var earth = document.body.classList.contains('cv-c') && !document.body.classList.contains('cv-o');
    var dark = earth || document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var pts = H.origin.map(function (p) { return [p.lat, p.lng]; });
    var TARGET = 5.75, phi = TARGET, open = false;
    var setOpen = function (v) { open = v; btn.closest('.origin').classList.toggle('open', v); };
    try {
      window.createGlobe(cv, { devicePixelRatio: 2, width: 640, height: 640, phi: phi, theta: 0.3, dark: dark ? 1 : 0, diffuse: dark ? 1.2 : 2.2, scale: 1, mapSamples: earth ? 20000 : 14000, mapBrightness: earth ? 9 : dark ? 6 : 1.2,
        baseColor: earth ? [0.22, 0.22, 0.22] : dark ? [0.3, 0.3, 0.3] : [1, 1, 1], markerColor: dark ? [1, 1, 1] : [0.05, 0.05, 0.05], glowColor: earth ? [0.82, 0.82, 0.82] : dark ? [0.15, 0.15, 0.15] : [1.1, 1.1, 1.1],
        markers: pts.map(function (p, i) { return { location: p, size: i === pts.length - 1 ? 0.07 : 0.05 }; }),
        arcs: [{ from: pts[0], to: pts[1] }, { from: pts[1], to: pts[2] }], arcColor: dark ? [1, 1, 1] : [0.05, 0.05, 0.05], arcWidth: 0.6, arcHeight: 0.25, markerElevation: 0.01,
        onRender: function (s) {
          if (open && btn.closest('.cv-o')) { phi += 0.006; } else if (open) { var d = ((TARGET - phi) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; phi += d * 0.08; }
          else if (!reduce && btn.closest('.cv-o') == null) phi += 0.004;
          s.phi = phi;
        } });
    } catch (e) { btn.closest('.origin').classList.add('no-globe'); }
    btn.addEventListener('mouseenter', function () { setOpen(true); });
    btn.addEventListener('mouseleave', function () { setOpen(false); });
    btn.addEventListener('focus', function () { setOpen(true); });
    btn.addEventListener('blur', function () { setOpen(false); });
    btn.addEventListener('click', function () { setOpen(!open); });
  }, 0);

  waitFor(function () { return !!window.gsap; }, function () {
  var g = window.gsap;

  /* ---------- opening the case study: the card grows to fill the screen ---------- */
  root.querySelectorAll('[data-open]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!g || reduce || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      /* Dec 16: the card opens with a clip-path reveal (compositor-friendly) in 400ms, not by animating left/top/width/height for 600ms */
      var r = a.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, w = document.createElement('div');
      var go = function () { window.location.href = a.getAttribute('href'); };
      w.className = 'wipe';
      w.style.cssText = 'left:0;top:0;width:100%;height:100%;border-radius:0;box-shadow:none';
      document.body.appendChild(w);
      if (!w.animate) { go(); return; }
      w.animate([{ clipPath: 'inset(' + r.top + 'px ' + (W - r.right) + 'px ' + (H - r.bottom) + 'px ' + r.left + 'px round 22px)' },
                 { clipPath: 'inset(0px 0px 0px 0px round 0px)' }],
                { duration: 400, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', fill: 'forwards' }).onfinish = go;
    });
  });
  window.addEventListener('pageshow', function () { document.querySelectorAll('.wipe').forEach(function (w) { w.remove(); }); });

  /* The opening slides the page in from nothing. Worth it when the library is there straight away,
     but once the reader can already see the page, hiding it to slide it back in looks worse than
     no animation at all, so past a quarter of a second it is skipped. */
  if (!g || reduce || Date.now() - builtAt > 250) return;

  /* ---------- the opening ---------- */
  var tl = g.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.top [data-in], .tlabel', { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.1 })
    .from('.t1 .pr', { y: 40, autoAlpha: 0, duration: 0.7, stagger: 0.08, clearProps: 'transform,translate,rotate,scale' }, '-=0.4')
    .from('.t2 .frame', { y: 50, autoAlpha: 0, duration: 0.9 }, '-=0.6')
    .from('.cap', { autoAlpha: 0, duration: 0.6, stagger: 0.1 }, '-=0.5');
  /* Peek arrives first and biggest: it is the thing to open */
  g.from('.case', { y: 60, autoAlpha: 0, duration: 1.1, ease: 'power3.out', delay: 0.25, clearProps: 'transform' });
  }, 0);
})();

(function(){var f=document.querySelector('.cv-o .tr-sys');if(!f)return;var v=f.querySelector('video');if(!v)return;if(window.matchMedia('(hover: none)').matches){v.autoplay=true;var q=v.play();if(q&&q.catch)q.catch(function(){});return;}v.pause();
f.addEventListener('mouseenter',function(){var p=v.play();if(p&&p.catch)p.catch(function(){});});
f.addEventListener('mouseleave',function(){v.pause();});})();

/* Dec 5: click the billing video to see it full screen; close with ×, Esc or a click outside */
(function () {
  var v = document.querySelector('.cv-o .tr-sys video');
  if (!v) return;
  var o = document.createElement('div');
  o.className = 'vfull'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Billing video');
  o.innerHTML = '<button type="button" class="vf-x" aria-label="Close">×</button><video muted loop playsinline></video>';
  document.body.appendChild(o);
  var big = o.querySelector('video');
  big.src = v.currentSrc || v.src;
  var open = function () { o.classList.add('open'); big.currentTime = 0; var p = big.play(); if (p && p.catch) p.catch(function () {}); o.querySelector('.vf-x').focus(); };
  var close = function () { o.classList.remove('open'); big.pause(); };
  v.style.cursor = 'zoom-in';
  v.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); });
  o.addEventListener('click', function (e) { if (e.target !== big) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && o.classList.contains('open')) close(); });
})();


/* Dec 20: the Selected work chip scrolls smoothly to the two cards */
(function () {
  var b = document.querySelector('.sw-btn'), w = document.getElementById('work');
  if (!b || !w) return;
  b.addEventListener('click', function (e) {
    e.preventDefault();
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: w.getBoundingClientRect().top + window.scrollY - 64, behavior: reduce ? 'auto' : 'smooth' });
  });
})();

/* Dec 20: the two halves of the work screen get text areas of equal height, so their screenshots
   end on the same line whatever the length of each description */
(function () {
  var infos = [].slice.call(document.querySelectorAll('.hc-info'));
  if (infos.length < 2) return;
  var mq = window.matchMedia('(min-width: 861px)');
  var even = function () {
    infos.forEach(function (i) { i.style.minHeight = ''; });
    if (!mq.matches) return;
    var h = Math.max.apply(null, infos.map(function (i) { return i.offsetHeight; }));
    infos.forEach(function (i) { i.style.minHeight = h + 'px'; });
  };
  even();
  window.addEventListener('resize', even);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(even);
})();
