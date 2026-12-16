/* ============================================================
   CASE STUDY ENGINE
   Reads window.CASE_STUDY (from /content) and builds the page.
   Motion is handled by GSAP + ScrollTrigger (js/vendor).
   You should not need to edit this file to change content.

   Vocabulary used across content and engine:
   - beats:   a section holds still and changes in place as you scroll.
              data-in="k" appears from beat k, data-out="k" steps back from beat k,
              data-hl="k" is highlighted from beat k, data-on="k" is active only at beat k.
   - steps:   a held section with a list on the left; scrolling moves through
              the list and the visual on the right follows (both directions).
   - at:      in content, "at: 1" on an item means it waits for beat 1.
   ============================================================ */
(function () {
  'use strict';
  var C = window.CASE_STUDY;
  var root = document.getElementById('case');
  if (!C || !root) return;

  /* ---------- small helpers ---------- */
  var esc = function (s) { return s == null ? '' : String(s); };
  var isVideo = function (src) { return /\.(mp4|webm|mov)$/i.test(src || ''); };
  /* attribute for something that either waits for a beat or simply reveals */
  var at = function (k) { return k != null ? 'data-in="' + k + '"' : 'data-r'; };

  /* one media element: image, looping video, or placeholder */
  function media(m, cls) {
    cls = cls || '';
    if (!m || (!m.src && !m.placeholder)) return '';
    if (m.placeholder || !m.src) {
      return '<div class="ph ' + cls + '"><span>Image to replace</span><small>' + esc(m.placeholder) + '</small></div>';
    }
    if (isVideo(m.src)) {
      return '<video class="' + cls + '" src="' + m.src + '"' + (m.poster ? ' poster="' + m.poster + '" preload="auto"' : ' preload="none"') + ' muted loop playsinline aria-label="' + esc(m.alt) + '" data-autoplay></video>';
    }
    return '<img class="' + cls + '" src="' + m.src + '" alt="' + esc(m.alt) + '" loading="lazy" decoding="async">';
  }

  /* ---------- visual renderers: one per visual "type" ---------- */
  var V = {};

  V.image = function (v) {
    var inner = media(v, 'm');
    if (v.frame === 'browser') {
      inner = '<div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>' + esc(v.url) + '</span></div>' + inner + '</div>';
    }
    return '<figure class="fig fig-' + (v.frame || 'plain') + ' ' + (v.size || '') + '" data-r data-media>' + inner +
      (v.caption ? '<figcaption>' + v.caption + '</figcaption>' : '') + '</figure>';
  };

  V.collage = function (v) {
    var layer = function (it) {
      var m = media(it, 'm').replace('loading="lazy"', 'loading="eager"'); /* load with the page, so nothing jumps when it arrives */
      if (it.role.indexOf('browser') > -1) m = '<div class="browser"><div class="browser-bar"><i></i><i></i><i></i></div>' + m + '</div>';
      return '<div class="cl-' + it.role.split(' ').join(' cl-') + '" data-depth="' + (it.role.indexOf('desktop') > -1 ? 0 : it.role.indexOf('email') > -1 || it.role.indexOf('right') > -1 ? 2 : 1) + '">' + m + '</div>';
    };
    return '<figure class="collage-f" data-r data-media><div class="collage' + (v.caption ? ' has-cap' : '') + '">' + v.items.map(layer).join('') + '</div>' +
      (v.caption ? '<figcaption>' + v.caption + '</figcaption>' : '') + '</figure>';
  };

  /* email → web app → the app takes over and plays the flow, frame by frame */
  V.handoff = function (v) {
    var flow = (v.flow || []).map(function (src, k) { return '<img class="m fl" src="' + src + '" alt="' + (k ? '' : esc(v.flowAlt)) + '" loading="lazy" style="--k:' + k + '">'; }).join('');
    return '<div class="handoff" data-r data-media>' +
      '<figure class="ho-e" data-out="' + v.flowAt + '"><figcaption>' + v.email.label + '</figcaption><div class="phone">' + media(v.email, 'm') + '</div></figure>' +
      '<span class="arrow" ' + at(v.appAt) + '>→</span>' +
      '<figure class="ho-a" ' + at(v.appAt) + ' data-hl="' + v.flowAt + '"><figcaption>' + v.app.label + '</figcaption><div class="phone">' + media(v.app, 'm') +
      '<div class="flow" style="--n:' + v.flow.length + '">' + flow + '</div></div></figure></div>';
  };

  /* Dec 16: a website shown as a video was cropped to the frame, so the bottom of every frame
     was cut off, and the compression showed. The page is a picture now, inside a window the
     reader scrolls themselves, at a real screen's proportions.

     The hero is the exception. On the real site it is a sky with products flying out of it, so
     freezing it would lose the thing that makes it. The sky was captured on its own, and the
     flight below is the site's own, measured off it: perspective 1.172 times the width, boxes
     220px in a 1024px sky, about a quarter of a width travelled per second, a slow sideways
     drift, fading in far away and out again as they pass, and each one painted in front of
     whatever is further off. Everything is a fraction of the sky, so it holds at any size. */
  var FLY_SRC = ['silver-bag', 'sunglasses', 'camera', 'lipgloss', 'suitcase', 'phone-case', 'lamp', 'chair'];

  function siteWindow(m) {
    if (!m.scroll) return media(m, 'm');
    var fly = FLY_SRC.map(function (f) {
      return '<span><img src="media/lp/' + f + '.webp" alt="" loading="lazy" decoding="async"></span>';
    }).join('');
    return '<div class="site-win">' +
      '<div class="site-scroll m" tabindex="0" role="group" aria-label="' + esc(m.alt) + '. Scroll to see the whole page.">' +
        '<div class="site-sky">' +
          '<img class="site-plate" src="' + m.hero + '" alt="' + esc(m.alt) + '" loading="lazy" decoding="async">' +
          '<div class="site-fly" aria-hidden="true">' + fly + '</div>' +
        '</div>' +
        '<img class="site-rest" src="' + m.rest + '" alt="" loading="lazy" decoding="async">' +
      '</div>' +
      '<span class="site-hint" aria-hidden="true">Scroll <i>\u2193</i></span>' +
    '</div>';
  }

  /* the flight itself */
  var FAR = -0.90, NEAR = 0.95, SOLID_IN = -0.62, FADE_OUT = 0.45;

  function flyField(win) {
    var sky = win.querySelector('.site-sky');
    var els = [].slice.call(win.querySelectorAll('.site-fly span'));
    if (!sky || !els.length) return null;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var rnd = function (a, b) { return a + Math.random() * (b - a); };

    /* a fresh place to come from, and a wait before it sets off, so the sky is never
       the same twice and never evenly full the way a looping animation would be */
    var place = function (it, z) {
      it.x = rnd(0.50, 0.88); it.y = rnd(0.16, 0.76);
      it.dx = rnd(-0.005, 0.030); it.dy = rnd(-0.005, 0.030);
      it.vz = rnd(0.21, 0.31);
      it.z = z;
    };
    els.forEach(function (el, i) {
      el._f = {};
      place(el._f, -6 + (i / els.length) * (NEAR + 6));
    });

    var running = false, last = 0, w = 0, h = 0;
    var draw = function (dt) {
      var nw = sky.clientWidth, nh = sky.clientHeight;
      if (!nw) return;
      if (nw !== w) { w = nw; sky.style.perspective = (1.172 * w) + 'px'; }
      h = nh;
      els.forEach(function (el) {
        var f = el._f;
        f.z += f.vz * dt; f.x += f.dx * dt; f.y += f.dy * dt;
        /* a long wait out of sight before it comes round again: the real sky holds two to
           six at a time, never all of them at once */
        if (f.z > NEAR) place(f, rnd(-5.5, -1.3));
        var o = f.z < SOLID_IN ? (f.z - FAR) / (SOLID_IN - FAR)
              : f.z > FADE_OUT ? (NEAR - f.z) / (NEAR - FADE_OUT) : 1;
        el.style.opacity = o < 0 ? 0 : o > 1 ? 1 : o;
        el.style.zIndex = Math.round(1000 - f.z * 400);
        el.style.transform = 'translate3d(calc(-50% + ' + ((f.x - 0.5) * w).toFixed(1) + 'px), ' +
          'calc(-50% + ' + ((f.y - 0.5) * h).toFixed(1) + 'px), ' + (f.z * w).toFixed(1) + 'px)';
      });
    };
    var frame = function (t) {
      if (!running || !win.isConnected) { running = false; return; }
      var dt = last ? Math.min((t - last) / 1000, 0.1) : 0;
      last = t;
      draw(dt);
      requestAnimationFrame(frame);
    };
    draw(0);
    return {
      /* it only flies while someone can see it */
      set: function (on) {
        if (still) return;
        if (on && !running) { running = true; last = 0; requestAnimationFrame(frame); }
        else if (!on) running = false;
      }
    };
  }

  V.brand = function (v) {
    return '<div class="brandv"><figure class="fig fig-browser" data-r data-media><div class="browser' + (v.site.scroll ? ' screen' : '') + '"><div class="browser-bar"><i></i><i></i><i></i><span>' + esc(v.site.url) + '</span></div>' + siteWindow(v.site) + '</div></figure>' +
      '<div class="em-row" style="--n:' + v.emails.length + '">' + v.emails.map(function (e, k) {
        return '<figure class="em-c" ' + at(v.emailsAt) + ' style="--k:' + k + '"><div class="shot">' + media(e, 'm') + '</div>' + (v.captions === false ? '' : '<figcaption>' + e.label + '</figcaption>') + '</figure>';
      }).join('') + '</div></div>';
  };

  V.screens = function (v) {
    /* a note in Yael's handwriting, with a drawn arrow down to the phones */
    var hand = v.hand ? '<span class="hand-note" ' + at(v.hand.at) + (v.hand.delay != null ? ' data-delay="' + v.hand.delay + '"' : '') + '>' + v.hand.text +
      '<svg viewBox="0 0 60 48" aria-hidden="true"><path d="M8 4 C 30 6, 46 18, 50 40"/><path d="M42 33 L 50 41 L 55 31"/></svg></span>' : '';
    return (hand ? '<div class="hand-w">' + hand : '') + '<div class="screens ' + (v.size || '') + (v.journey ? ' journey' : '') + (v.jobs ? ' jobs' : '') + '" style="--n:' + v.items.length + '">' +
      (v.journey ? '<i class="path"></i>' : '') +
      v.items.map(function (it) {
        /* end: an empty, outlined phone. Nothing comes next */
        /* jobs: the empty screen states its job first, then the real screen takes over; hover brings the job back */
        var job = v.jobs ? '<div class="job"><small>' + (v.jobsLabel || '') + '</small><b>' + esc(it.title) + '</b><span>' + esc(it.note) + '</span></div>' : '';
        var ph = it.end ? '<div class="phone end"><b>?</b><span class="typing" aria-hidden="true"><i></i><i></i><i></i></span></div>' : '<div class="phone">' + media(it, 'm') + job + '</div>';
        return '<figure class="screen' + (it.end ? ' is-end' : '') + '" ' + (it.at != null ? 'data-in="' + it.at + '"' : v.journey ? 'data-j' : 'data-r data-media') + (it.delay != null ? ' data-delay="' + it.delay + '"' : '') + '>' +
          '<div class="phone-w">' + ph +
          (it.tag ? '<span class="test-tag" ' + at(it.tagAt) + '>' + it.tag + '</span>' : '') + '</div>' +
          '<figcaption><span class="lab">' + esc(it.label) + '</span>' +
          (it.title ? '<b' + (v.jobs ? ' class="jtbd"' : '') + '>' + it.title + '</b>' : '') +
          (it.note && !v.jobs ? '<span class="note">' + it.note + '</span>' : '') + '</figcaption></figure>';
      }).join('') + '</div>' + (hand ? '</div>' : '');
  };

  /* steps visual 1: email → web app, one pair per step */
  V.pairs = function (v) {
    return '<div class="pairs">' + v.steps.map(function (st, i) {
      var side = function (m) { return '<figure><figcaption>' + esc(m.label) + '</figcaption><div class="phone">' + media(m, 'm') + '</div></figure>'; };
      return '<div class="pair' + (i === 0 ? ' on' : '') + '" data-step="' + i + '">' + side(st.a) + '<span class="arrow">→</span>' + side(st.b) + '</div>';
    }).join('') + '</div>';
  };

  /* steps visual 2: one phone whose screen changes with each step */
  V.tabs = function (v) {
    return '<div class="tabset">' + v.steps.map(function (st, i) {
      return '<figure class="tabf' + (i === 0 ? ' on' : '') + '" data-step="' + i + '"><div class="phone">' + media(st, 'm') + '</div>' +
        '<figcaption>' + esc(st.kick) + '</figcaption></figure>';
    }).join('') + '</div>';
  };

  /* kinds of invitation as cards, then the building blocks they share as a table */
  V.invites = function (v) {
    var cards = '<div class="inv-cards"' + (v.swap ? ' data-out="' + v.tableAt + '"' : '') + ' style="--n:' + v.cards.length + '">' + v.cards.map(function (c) {
      return '<figure class="inv-c" data-r data-media><div class="phone' + (c.src ? '' : ' empty') + '">' + media(c, 'm') + '</div><figcaption>' + c.label + '</figcaption></figure>';
    }).join('') + '</div>';
    var table = '<div class="inv-t" ' + at(v.tableAt) + '><p class="inv-tt">' + v.tableTitle + '</p><table><thead><tr><th></th>' +
      v.cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
      v.rows.map(function (r) {
        /* optional status per row: { label: 'Sampling', status: 'Testing' | 'Future' } */
        var h = typeof r[0] === 'object' ? r[0].label + (r[0].status ? ' <span class="inv-st ' + r[0].status.toLowerCase() + '">' + r[0].status + '</span>' : '') : r[0];
        return '<tr' + (r[0].status === 'Future' ? ' class="future"' : '') + '><th>' + h + '</th>' + r.slice(1).map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
      }).join('') +
      '</tbody></table></div>';
    return '<div class="invites' + (v.swap ? ' swap-v' : '') + '">' + cards + table + '</div>';
  };

  /* the invitations as columns: each screen on top, its building blocks read straight down below it */
  V.invgrid = function (v) {
    var n = v.cols.length;
    var head = '<div class="ig-h"></div>' + v.cols.map(function (c, k) {
      return '<figure class="ig-c" data-r data-media data-delay="' + (0.3 + k * 0.12).toFixed(2) + '"><div class="phone' + (c.src ? '' : ' empty') + '">' +
        (c.src ? media(c, 'm') : '<span class="ig-none">' + (c.none || '') + '</span>') + '</div>' +
        '<figcaption><b>' + c.label + '</b>' + (c.status ? '<span class="inv-st ' + c.status.toLowerCase() + '">' + c.status + '</span>' : '') + '</figcaption></figure>';
    }).join('');
    var rows = v.rows.map(function (r, i) {
      return '<div class="ig-rl">' + r + '</div>' + v.cols.map(function (c) { return '<div class="ig-v' + (c.status === 'Future' ? ' future' : '') + '">' + c.vals[i] + '</div>'; }).join('');
    }).join('');
    return '<div class="invgrid" style="--n:' + n + '">' + head + '<p class="ig-t">' + (v.title || '') + '</p>' + rows + '</div>';
  };

  V.options = function (v) {
    /* a fork: one question splits into two paths; on the next step one path is ruled out, the other goes on */
    var fork = '<svg class="o2-fork" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">' +
      '<path class="o2-p no" data-out="1" d="M50 0 V14 C50 20 47 20 44 20 H31 C28 20 25 20 25 26 V40"/>' +
      '<path class="o2-p yes" data-hl="1" d="M50 0 V14 C50 20 53 20 56 20 H69 C72 20 75 20 75 26 V40"/></svg>';
    return '<div class="o2">' + fork + '<div class="o2-g">' + v.items.map(function (o) {
      return '<div class="o2-c' + (o.chosen ? ' yes' : ' no') + '" ' + (o.chosen ? 'data-hl="1"' : 'data-out="1"') + '>' +
        (o.badge ? '<span class="o2-badge">' + o.badge + '</span>' : '') +
        '<div class="o2-h"><span class="o2-k">' + esc(o.kick) + '</span><h3>' + o.title + '</h3><p>' + o.text + '</p></div>' +
        '<div class="o2-b"><div class="o2-stats">' + o.stats.map(function (st) {
          return '<div class="o2-s"><span>' + st.what + '</span>' + (st.desc ? '<em class="o2-d">' + st.desc + '</em>' : '') + '<b>' + st.big + (st.unit ? ' <small>' + st.unit + '</small>' : '') + '</b><p>' + st.why + '</p></div>';
        }).join('') + '</div>' + (o.img ? '<div class="phone o2-ph">' + media(o.img, 'm') + '</div>' : '') + '</div>' +
        '<div class="o2-v"><i aria-hidden="true">' + (o.chosen ? '✓' : '✕') + '</i>' + o.verdict + '</div></div>';
    }).join('') + '</div></div>';
  };

  V.funnel = function (v) {
    var n = v.rows.length, fa = v.focusAt || 1;
    var cols = v.rows.map(function (r, i) {
      var prev = v.rows[i - 1];
      /* the biggest drop: a coloured line from the top of the previous bar down to this one, drawn on its own beat */
      var drop = r.drop && prev ? '<svg class="fdrop" data-in="' + (v.dropAt != null ? v.dropAt : 1) + '" aria-hidden="true"><line pathLength="1"/><circle r="4"/><circle r="4"/></svg>' : '';
      return '<div class="fcol' + (i === 0 || i === n - 1 ? ' strong' : '') + (r.drop ? ' has-drop' : '') + '"' + (i > 1 && !r.focus ? ' data-out="' + fa + '"' : '') + '>' + drop +
        (r.gap ? '<div class="fgap"' + (r.drop ? ' data-in="' + (v.dropAt != null ? v.dropAt : 1) + '"' : '') + '><span>' + r.gap + '</span></div>' : '') +
        (r.chip ? '<span class="chip" data-in="' + fa + '">' + r.chip + '</span>' : '') +
        '<div class="fval">' + r.v + '%</div><div class="cb" style="height:' + Math.max(r.v, 1.2) + '%"></div>' +
        '<div class="flab">' + r.label + '</div></div>';
    }).join('');
    var b = v.bracket;
    return '<div class="chart funnel' + (v.thumb ? ' has-thumb' : '') + '"' + (v.growAt != null ? ' data-grow="' + v.growAt + '"' : ' data-chart') + ' style="--n:' + n + '">' +
      (b ? '<div class="bracket" data-out="' + fa + '" style="--from:' + b.from + ';--to:' + b.to + '"><span>' + b.text + '</span></div>' : '') +
      (v.thumb ? '<figure class="fthumb" style="--at:' + v.thumb.at + '"><img src="' + v.thumb.src + '" alt="' + esc(v.thumb.alt) + '"><figcaption>' + v.thumb.cap + '</figcaption></figure>' : '') +
      '<div class="cols">' + cols + '</div></div>';
  };

  V.ab = function (v) {
    var cols = v.rows.map(function (r) {
      return '<div class="abcol">' +
        '<div class="abbars">' + (r.lift ? '<span class="lift" style="bottom:calc(' + Math.max(r.a, r.b) + '% + 26px)">' + r.lift + '</span>' : '') + '<div class="abb a"><span>' + r.a + '%</span><div class="cb" style="height:' + r.a + '%"></div></div>' +
        '<div class="abb b"><span>' + r.b + '%</span><div class="cb" style="height:' + r.b + '%"></div></div></div>' +
        '<div class="flab">' + r.label + '</div></div>';
    }).join('');
    return '<div class="chart ab" data-chart><div class="legend"><span class="a">' + v.series[0] + '</span><span class="b">' + v.series[1] + '</span></div>' +
      '<div class="cols">' + cols + '</div><p class="src">' + v.source + '</p></div>';
  };

  V.daily = function (v) {
    var max = Math.max.apply(null, v.days.map(function (d) { return d[2]; }));
    var avg = function (ph) { var xs = v.days.filter(function (d) { return d[1] === ph; }); return xs.reduce(function (s, d) { return s + d[2]; }, 0) / xs.length; };
    var bars = v.days.map(function (d) {
      return '<div class="dbar ' + d[1] + '" style="height:' + (d[2] / max * 100) + '%" title="' + d[0] + ': ' + d[2] + ' new members"></div>';
    }).join('');
    var marks = (v.marks || []).map(function (m) {
      return '<div class="dmark ' + m.phase + '" style="bottom:' + (avg(m.phase) / max * 100) + '%"><span>' + m.text + (m.lift ? ' <em>' + m.lift + '</em>' : '') + '</span></div>';
    }).join('');
    var months = [], seen = {};
    v.days.forEach(function (d, i) { var m = d[0].slice(5, 7); if (!seen[m]) { seen[m] = 1; months.push([i, ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m]]); } });
    var ticks = months.map(function (m) { return '<span style="left:' + (m[0] / v.days.length * 100) + '%">' + m[1] + '</span>'; }).join('');
    var lg = v.legend;
    return '<div class="chart daily" data-chart><div class="dplot">' + marks + '<div class="dbars">' + bars + '</div></div>' +
      '<div class="dticks">' + ticks + '</div>' +
      '<div class="legend"><span class="pre">' + lg.pre + '</span><span class="test">' + lg.test + '</span><span class="post">' + lg.post + '</span></div>' +
      '<p class="src">' + v.source + '</p></div>';
  };

  V.compare = function (v) {
    return '<div class="compare">' + v.items.map(function (it) {
      var z = (it.zooms || []).map(function (r, k) {
        /* r = [left, top, width, height] of the detail in the image, then where it grows to, all in % */
        var bs = (10000 / r[2]).toFixed(1) + '% ' + (10000 / r[3]).toFixed(1) + '%';
        var bp = (r[0] / (100 - r[2]) * 100).toFixed(1) + '% ' + (r[1] / (100 - r[3]) * 100).toFixed(1) + '%';
        return '<i class="zoom" data-on="' + (k + (v.zoomFrom || 0)) + '" style="--l0:' + r[0] + '%;--t0:' + r[1] + '%;--w0:' + r[2] + '%;--h0:' + r[3] + '%;--l1:' + r[4] + '%;--t1:' + r[5] + '%;--w1:' + r[6] + '%;--h1:' + r[7] +
          '%;background-image:url(' + it.src + ');background-size:' + bs + ';background-position:' + bp + '"></i>';
      }).join('');
      return '<figure data-r data-media><figcaption>' + it.label + '</figcaption><div class="shot">' + media(it, 'm') + z + '</div></figure>';
    }).join('') + '</div>';
  };

  V.exchange = function (v) {
    var side = function (s) {
      return '<div class="ex-side" ' + at(s.at) + '><h3>' + s.title + '</h3><p class="q">' + s.q + '</p>' +
        '<div class="ex-k">Today</div><b>' + s.today + '</b><div ' + at(v.exploringAt) + '><div class="ex-k">Exploring</div>' +
        '<ul>' + s.exploring.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div>';
    };
    return '<div class="exchange"><p class="ex-q" ' + at(v.centerAt) + '>' + v.question + '</p><div class="ex-row">' + side(v.sides[0]) +
      '<div class="ex-c" ' + at(v.centerAt) + '><small>' + v.centerLabel + '</small><b>' + v.center + '</b></div>' + side(v.sides[1]) + '</div></div>';
  };

  V.stack = function (v) {
    return '<div class="stack" data-stack>' + v.items.map(function (it, i) {
      return '<div class="phone st-c" style="--k:' + i + '">' + media(it, 'm') + '</div>';
    }).join('') + '<div class="phone st-c st-end" style="--k:' + v.items.length + '" ' + at(v.endAt) + '><span>' + v.end + '</span>' +
      '<span class="typing" aria-hidden="true"><i></i><i></i><i></i></span></div></div>';
  };

  /* before → after, with "after" layered on top of "before" */
  V.beforeafter = function (v) {
    return '<div class="ba"><figure class="ba-b" data-r data-out="' + esc(v.afterAt) + '"><figcaption>' + v.before.label + '</figcaption>' + media(v.before, 'm') + '</figure>' +
      '<figure class="ba-a" ' + at(v.afterAt) + '><figcaption>' + v.after.label + '</figcaption><div class="shot">' + media(v.after, 'm') + '</div></figure></div>';
  };

  V.matrix = function (v) {
    var head = '<tr><th class="corner"><span>' + v.colsLabel + '</span><span>' + v.rowsLabel + '</span></th>' +
      v.cols.map(function (c) { return '<th>' + c.t + '<small>' + c.s + '</small></th>'; }).join('') + '</tr>';
    var body = v.rows.map(function (r) {
      return '<tr><th>' + r.t + '</th>' + r.cells.map(function (c) {
        if (!c) return '<td></td>';
        var est = c.charAt(0) === '!';
        return '<td><span class="cell' + (est ? ' est' : '') + '" ' + (est ? '' : at(v.hypothesesAt)) + '>' + (est ? c.slice(1) : c) + '</span></td>';
      }).join('') + '</tr>';
    }).join('');
    return '<div class="matrix" data-r>' +
      (v.assumptions ? '<div class="assume"><p>' + v.assumptionsTitle + '</p><div>' + v.assumptions.map(function (a) { return '<span>' + a + '</span>'; }).join('') + '</div></div>' : '') + '<table><thead>' + head + '</thead><tbody>' + body + '</tbody></table>' +
      '<div class="legend"><span class="est">' + v.legend[0] + '</span><span class="hyp" ' + at(v.hypothesesAt) + '>' + v.legend[1] + '</span></div>' +
      '<p class="src">' + v.note + '</p>' +
      '<div class="rules" ' + at(v.rulesAt) + '>' + v.rules.map(function (r) { return '<div><span class="lab">' + r.t + '</span><b>' + r.d + '</b></div>'; }).join('') + '</div></div>';
  };

  V.givegets = function (v) {
    return '<div class="gg"><div class="gg-row" data-r><div class="gg-b"><small>Members give</small><b>' + v.give + '</b></div><span class="arrow swap">⇄</span>' +
      '<div class="gg-b"><small>Members get</small><b>' + v.get + '</b></div></div>' +
      '<div ' + at(v.directionsAt) + '><p class="gg-t">' + v.directionsTitle + '</p><div class="gg-dirs">' + v.directions.map(function (d) {
        return '<div class="gg-d">' + (d.placeholder || d.src ? '<div class="gg-ph">' + media(d, 'm') + '</div>' : '') + '<small>' + d.k + '</small><b>' + d.t + '</b><p>' + d.d + '</p></div>';
      }).join('') + '</div><p class="src">' + v.note + '</p></div></div>';
  };

  /* frames that take turns, one per beat (stacked one under the other when nothing holds) */
  V.swap = function (v) {
    return '<div class="swap">' + v.items.map(function (it, k) {
      return '<figure class="sw" data-on="' + k + '"><div class="shot">' + media(it, 'm') + '</div>' + (it.caption ? '<figcaption>' + it.caption + '</figcaption>' : '') + '</figure>';
    }).join('') + '</div>';
  };

  V.trio = function (v) {
    return '<div class="triov">' + (v.items.length ? '' : '<!-- logo only -->') + '<div class="trio"' + (v.logo && v.items.length ? ' data-out="' + v.logoAt + '"' : '') + '>' + v.items.map(function (it) { return '<div data-r><b>' + it.t + '</b><p>' + it.d + '</p></div>'; }).join('') + '</div>' +
      (v.logo ? '<figure class="logo-b" ' + at(v.logoAt) + (v.play && v.play.at != null ? ' data-out="' + v.play.at + '"' : '') + '><figcaption>' + v.logo.label + '</figcaption><div class="shot">' + media(v.logo, 'm') + '</div></figure>' : '') +
      (v.play ? '<figure class="logo-play" ' + (v.play.at != null ? at(v.play.at) : 'data-r data-media') + '><div class="shot">' + media(v.play, 'm') + '</div><figcaption>' + v.play.label + '</figcaption></figure>' : '') + '</div>';
  };

  /* RETENTION v2: before (an email program) → now (a product of its own) */
  V.shift = function (v) {
    var b = v.before, a = v.now;
    return '<div class="shift">' +
      '<figure class="sh-b" data-r data-media' + (v.nowAt != null ? ' data-out="' + v.nowAt + '"' : '') + (v.beforeDelay != null ? ' data-delay="' + v.beforeDelay + '"' : '') + '><div class="sh-emails">' +
      b.items.map(function (e, k) { return '<div class="sh-e" style="--k:' + k + '">' + media(e, 'm') + '</div>'; }).join('') +
      '</div><figcaption><b>' + b.k + '</b>' + b.t + '</figcaption></figure>' +
      '<span class="arrow sh-ar" ' + (v.nowAt != null ? at(v.nowAt) : 'data-r data-delay="' + ((v.nowDelay || 1) - 0.3) + '"') + '><small>' + (v.link || '') + '</small>→</span>' +
      '<figure class="sh-a" ' + (v.nowAt != null ? at(v.nowAt) : 'data-r data-media data-delay="' + (v.nowDelay || 1) + '"') + '><div class="phone">' + media(a, 'm') + '</div><figcaption><b>' + a.k + '</b>' + a.t + '</figcaption></figure></div>';
  };

  /* two circles that come together; where they overlap is the opportunity */
  /* A tag flies down and lands on its matrix row or column, found by matching text. Give a tag
     { t: 'what it reads', to: 'the heading it lands on' } when the two are not the same wording. */
  var vnTag = function (x) { return typeof x === 'object' ? '<i data-to="' + esc(x.to) + '">' + x.t + '</i>' : '<i>' + x + '</i>'; };
  V.venn = function (v) {
    var R = 150, cy = 170, side = function (c, cx, cls) {
      return '<g class="' + cls + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '"/>' +
        '<text class="vn-t" x="' + (cls === 'vn-l' ? 155 : 445) + '" y="' + (cy - 48) + '">' + c.t + '</text>' +
        '<text class="vn-d" x="' + (cls === 'vn-l' ? 155 : 445) + '" y="' + (cy - 12) + '">' + c.d.map(function (l, k) { return '<tspan x="' + (cls === 'vn-l' ? 155 : 445) + '" dy="' + (k ? 26 : 0) + '">' + l + '</tspan>'; }).join('') + '</text></g>';
    };
    return '<div class="vnx"' + (v.axesAt != null ? ' data-hl="' + v.axesAt + '"' : '') + '><div class="venn"' + (v.joinAt != null ? ' data-hl="' + v.joinAt + '"' : '') + ' data-r><svg viewBox="0 0 600 340" role="img" aria-label="' + esc(v.alt) + '">' +
      '<defs><clipPath id="vn-clip"><circle cx="230" cy="' + cy + '" r="' + R + '"/></clipPath></defs>' +
      '<g class="vn-lens"><circle cx="370" cy="' + cy + '" r="' + R + '" clip-path="url(#vn-clip)"/>' +
      '<text class="vn-o" x="300" y="' + (cy - 4) + '">' + v.center[0] + '</text><text class="vn-o" x="300" y="' + (cy + 20) + '">' + v.center[1] + '</text></g>' +
      side(v.left, 230, 'vn-l') + side(v.right, 370, 'vn-r') + '</svg></div>' +
      (v.tags ? '<div class="vn-tags" data-r><em class="vn-ax vn-ax-c">Things brands would pay for&nbsp;→</em><em class="vn-ax vn-ax-r">Things shoppers would come back for&nbsp;↓</em><span class="vn-tl">' + v.tags.left.map(vnTag).join('') + '</span><span class="vn-tr">' + v.tags.right.map(vnTag).join('') + '</span></div>' : '') + '</div>';
  };

  /* the value exchange matrix: axes first, then the possible exchanges, then the one we test first */
  V.vx = function (v) {
    var k = 0;
    var head = '<tr class="vx-ax"><th></th><th colspan="' + v.cols.length + '">' + v.colsLabel + '</th></tr>' +
      '<tr><th class="corner">' + v.rowsLabel + '</th>' +
      v.cols.map(function (c) { return typeof c === 'object' ? '<th>' + c.t + (c.s ? '<small>' + c.s + '</small>' : '') + '</th>' : '<th>' + c + '</th>'; }).join('') + '</tr>';
    var body = v.rows.map(function (r) {
      return '<tr><th>' + r.t + (r.s ? '<small>' + r.s + '</small>' : '') + '</th>' + r.cells.map(function (c) {
        if (!c) return '<td></td>';
        var n = k++;
        if (c.charAt(0) === '!') return '<td><span class="vx-c est" ' + at(v.popAt) + ' data-out="' + v.hlAt + '" style="--k:' + n + '">' + c.slice(1) + '</span></td>';
        if (c.charAt(0) === '*') return '<td class="vx-pick" data-hl="' + v.hlAt + '"><span class="vx-c" ' + at(v.popAt) + ' style="--k:' + n + '"><i></i></span>' + (c.length > 1 ? '<b>' + c.slice(1) + '</b>' : '') + '</td>';
        return '<td><span class="vx-c" ' + at(v.popAt) + ' data-out="' + v.hlAt + '" style="--k:' + n + '"><i></i></span></td>';
      }).join('') + '</tr>';
    }).join('');
    return '<div class="vx" data-r><table><thead>' + head + '</thead><tbody>' + body + '</tbody></table>' +
      '<div class="vx-lg"><span class="est" ' + at(v.popAt) + '>' + v.legend[0] + '</span><span class="dot" ' + at(v.popAt) + '>' + v.legend[1] + '</span><span class="pick" ' + at(v.hlAt) + '>' + v.legend[2] + '</span></div>' +
      (v.note ? '<p class="src">' + v.note + '</p>' : '') + '</div>';
  };

  /* the first experiment: the highlighted cell, zoomed in, then the designed experience */
  V.experiment = function (v) {
    return '<div class="xp">' + (v.give ? '<div class="xp-cell" data-r>' + (v.tag ? '<span class="xp-tag">' + v.tag + '</span>' : '') + '<div class="xp-row">' +
      '<div><small>' + v.give.k + '</small><b>' + v.give.t + '</b></div><span class="xp-sw" aria-hidden="true">↔</span>' +
      '<div><small>' + v.get.k + '</small><b>' + v.get.t + '</b></div></div></div>' : '') +
      '<div class="screens xp-m" style="--n:' + v.moments.length + '">' + v.moments.map(function (m, k) {
        return '<figure class="screen" ' + at(m.at != null ? m.at : v.momentsAt) + ' style="--k:' + k + '"><div class="phone">' + media(m, 'm') + '</div>' +
          '<figcaption><b>' + m.t + '</b><span class="note">' + m.d + '</span></figcaption></figure>';
      }).join('') + '</div></div>';
  };

  /* open questions, side by side, clearly still being tested */
  V.questions = function (v) {
    return '<div class="qs">' + (v.badge ? '<span class="badge live" data-r>' + v.badge + '</span>' : '') +
      '<div class="qs-row">' + v.items.map(function (q) { return '<div class="q" data-r><span class="lab">' + q.k + '</span><p>' + q.q + '</p></div>'; }).join('') + '</div></div>';
  };

  /* three steps: where we are today */
  V.roadmap = function (v) {
    return '<ol class="road">' + v.steps.map(function (st, k) {
      return '<li class="rd ' + (st.state || '') + '" data-r><span class="rd-n">' + st.n + '</span><div><b>' + st.t + '</b><p>' + st.d + '</p></div>' +
        '<span class="rd-s">' + (st.state === 'now' ? '<i></i>' : st.state === 'done' ? '✓ ' : '') + st.status + '</span></li>' +
        (k < v.steps.length - 1 ? '<li class="rd-ar" aria-hidden="true">↓</li>' : '');
    }).join('') + '</ol>';
  };

  /* 100 dots, one per 1% of members; the hollow ones haven't had a sampling opportunity */
  var dotGrid = function (hollow) {
    var h = '';
    for (var k = 0; k < 100; k++) h += '<i' + (k >= 100 - hollow ? ' class="o"' : '') + ' style="--k:' + k + '"></i>';
    return '<div class="dg" aria-hidden="true">' + h + '</div>';
  };

  /* shoppers flow through Yotpo (Peek) and arrive at brands as customers */
  var flowSVG = function (f) {
    /* sleek version: hairlines that draw in once, a small Yotpo pill in the middle, brands as plain labels */
    var ys = [56, 162, 268], cy = 162, L = 250, R = 350;
    var left = ys.map(function (a, k) { return '<path pathLength="1" style="--d:' + (k * .08) + 's" d="M0,' + a + ' C120,' + a + ' 160,' + cy + ' ' + L + ',' + cy + '"/>'; }).join('');
    var right = ys.map(function (b, k) { return '<path pathLength="1" style="--d:' + (.9 + k * .08) + 's" d="M' + R + ',' + cy + ' C' + (R + 90) + ',' + cy + ' ' + (R + 120) + ',' + b + ' 490,' + b + '"/>'; }).join('');
    var brands = ys.map(function (b, k) { return '<g class="fx-b" style="--d:' + (1.5 + k * .08) + 's"><circle cx="498" cy="' + b + '" r="3.5"/><text x="512" y="' + (b + 5) + '">' + f.brand + '</text></g>'; }).join('');
    return '<svg class="flow-svg fx" viewBox="0 0 600 324" role="img" aria-label="' + esc(f.alt) + '">' +
      '<g class="fx-l">' + left + right + '</g>' +
      '<g class="fx-m"><rect x="' + L + '" y="' + (cy - 20) + '" width="' + (R - L) + '" height="40" rx="20"/><text class="fx-mt" x="300" y="' + (cy + 6) + '">' + f.mid + '</text>' +
      '<text class="fx-ms" x="300" y="' + (cy + 44) + '">' + f.midSub + '</text></g>' + brands +
      '<text class="fx-r" x="512" y="316">' + f.right + '</text></svg>';
  };

  /* the retention problem: the members who got sampling reach a dead end; most never got that far */
  V.lanes = function (v) {
    var L = v.lane, G = v.gap;
    return '<div class="lanes"><div class="ln"' + (G && G.growAt != null ? ' data-out="' + G.growAt + '"' : '') + '>' +
      (L.label ? '<p class="ln-l" data-r>' + L.label + '</p>' : '') + '<div class="ln-row" style="--n:' + (L.items.length + 1) + '"><i class="ln-path"></i>' +
      L.items.map(function (it, k) { return '<figure class="ln-s" data-r data-media style="--k:' + k + '"><div class="phone">' + media(it, 'm') + '</div><figcaption>' + it.label + '</figcaption></figure>'; }).join('') +
      '<figure class="ln-s ln-end" ' + at(L.endAt) + '><div class="ln-void"><b>' + L.end + '</b>' + (L.endSub ? '<span class="ln-sub">' + L.endSub + '</span>' : '') + '</div><figcaption>' + (L.endNote || '&nbsp;') + '</figcaption></figure></div></div>' +
      (G ? '<div class="ln-gap" ' + at(G.at) + (G.growAt != null ? ' data-hl="' + G.growAt + '"' : '') + '>' +
        '<div class="ln-who">' + dotGrid(G.hollow) + (G.who ? '<div class="ln-wl" data-in="' + G.growAt + '"><b>' + G.who.t + '</b><small>' + G.who.d + '</small></div>' : '') + '</div>' +
        '<div class="ln-gt"' + (G.growAt != null ? ' data-out="' + G.growAt + '"' : '') + '>' + (G.k ? '<span class="lab">' + G.k + '</span>' : '') + '<p><b>' + G.n + '</b> ' + G.t + '</p>' +
        '<div class="dg-lg"><span class="f">' + G.legend[0] + '</span><span class="o">' + G.legend[1] + '</span></div></div>' +
        (G.flow ? '<div class="ln-rel ln-flow" data-in="' + G.growAt + '">' + flowSVG(G.flow) + '</div>' : '') +
        (G.rel ? '<div class="ln-rel" data-in="' + G.growAt + '">' + G.rel.map(function (r) {
          return '<div class="rel-l"><span>' + r.link + '</span><i></i></div><div class="rel-n ' + (r.cls || '') + '"><b>' + r.t + '</b>' + (r.d ? '<small>' + r.d + '</small>' : '') + '</div>';
        }).join('') + '</div>' : '') + '</div>' : '') + '</div>';
  };

  /* Dec 5: the reach. One big number, 100 dots (one dot = 1% of members), and the few who did get sampling, small, ending in "Then what?" */
  V.reach = function (v) {
    var d = '';
    for (var k = 0; k < 100; k++) d += '<i' + (k < v.hollow ? ' class="o"' : '') + '></i>';
    return '<div class="rch">' +
      '<div class="rch-h" data-r><b>' + v.n + '</b><span>' + v.t + '</span></div>' +
      '<div class="rch-g" data-r aria-hidden="true">' + d + '</div>' +
      '<div class="rch-lg" data-r><span class="o">' + v.legend[0] + '</span><span>' + v.legend[1] + '</span></div>' +
      (!v.did ? '' : '<div class="rch-did" data-r><span class="rch-l">' + v.did.label + '</span>' +
        v.did.items.map(function (it) { return '<span class="rch-ph"><img src="' + it.src + '" alt="' + esc(it.alt) + '" loading="lazy" decoding="async"></span><i class="rch-ar" aria-hidden="true">→</i>'; }).join('') +
        '<b class="rch-end">' + v.did.end + '</b></div>') +
      '</div>';
  };

  /* shoppers ↔ Peek → brands */
  V.relation = function (v) {
    return '<div class="rel">' + v.nodes.map(function (n, k) {
      return (k ? '<div class="rel-l" ' + at(n.at) + '><span>' + v.links[k - 1] + '</span><i></i></div>' : '') +
        '<div class="rel-n ' + (n.cls || '') + '" ' + at(n.at) + '>' + (n.dots ? dotGrid(n.dots) : '') + '<b>' + n.t + '</b>' + (n.d ? '<small>' + n.d + '</small>' : '') + '</div>';
    }).join('') + '</div>';
  };

  /* one big number under a visual, with a bar for the share */
  var metricHTML = function (m) {
    if (!m) return '';
    return '<div class="metric" ' + at(m.at) + '><b>' + m.n + '</b><div><span>' + m.l + '</span>' +
      (m.bar != null ? '<i class="mbar"><i style="width:' + m.bar + '%"></i></i>' : '') + '</div></div>';
  };

  /* ---------- section renderers ---------- */
  function textBlock(s) {
    var w = s.waits || {};
    /* waits.body can be one beat for all paragraphs, or a list: one beat per paragraph */
    var when = function (key, i) { var x = w[key]; if (Array.isArray(x)) x = x[i]; return at(x); };
    var h = (s.kick ? '<div class="kick" data-r>' + s.kick + '</div>' : '') +
      '<h2 data-r>' + s.title + '</h2>' +
      /* a research question, with its key parts marked and labelled */
      (s.question ? '<div class="rq" data-r><span class="lab">' + s.question.k + '</span><p>' + s.question.q + '</p></div>' : '') +
      (s.body || []).map(function (p, i) { return '<p ' + when('body', i) + '>' + p + '</p>'; }).join('');
    if (s.bullets) h += '<ul class="bullets" ' + when('bullets') + '>' + s.bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul>';
    if (s.list) {
      h += '<div class="list' + (s.list.follow ? ' follow' : '') + (s.list.card ? ' card' : '') + '" ' + when('list') + '>' + (s.list.title ? '<p class="list-t">' + s.list.title + '</p>' : '') + '<ol>' +
        s.list.items.map(function (it, i) { return '<li' + (s.list.follow ? ' data-on="' + (i + (s.list.followFrom || 0)) + '"' : '') + '><span class="num">' + (i + 1) + '</span><div><b>' + it.title + '</b>' + (it.text ? '<p>' + it.text + '</p>' : '') + (it.bench ? '<p class="bench"><span>' + (it.benchLabel || 'Benchmark goal') + '</span>' + it.bench + '</p>' : '') + '</div></li>'; }).join('') + '</ol></div>';
    }
    if (s.link) h += '<a class="tlink" data-r href="' + s.link.href + '" target="_blank" rel="noopener">' + s.link.label + '</a>';
    return h;
  }
  var vis = function (v) { return v && V[v.type] ? V[v.type](v) : ''; };
  var statsHTML = function (list, cls) {
    return '<div class="stats ' + (cls || '') + '" data-r>' + list.map(function (x) { return '<div><b data-count>' + x.n + '</b><span>' + x.l + '</span></div>'; }).join('') + '</div>';
  };

  var S = {};

  S.cover = function (s) {
    /* a clean split: the words on the left, one calm visual on the right */
    var facts = s.facts.map(function (f) {
      return '<div class="cv2-f"><span class="cv2-fl">' + f.label + '</span><p>' + f.text + '</p>' +
        (f.stats ? '<div class="cv2-st">' + f.stats.map(function (x) { return '<div><b>' + x.n + '</b><span>' + x.l + '</span></div>'; }).join('') + '</div>' : '') + '</div>';
    }).join('');
    return '<div class="inner cv2"><div class="cv2-t">' +
      '<h1>' + s.title + '</h1><p class="cv2-lede">' + s.lede + '</p>' +
      '<div class="cv2-body">' + s.body.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>' +
      '<div class="cv2-facts">' + facts + '</div>' +
      '</div><div class="cv2-v">' + (s.visual.type === 'pk' ? '<span class="cpk" role="img" aria-label="' + s.visual.alt + '"><span class="cpk-desk"><span class="cpk-bar"><i></i><i></i><i></i></span><img src="media/home/desk-explore.webp" alt="" fetchpriority="high"></span><span class="cpk-ph c1"><video src="media/home/ph-looking.mp4" poster="media/home/ph-looking.jpg" muted loop playsinline autoplay preload="auto"></video></span><span class="cpk-ph c2"><img src="media/home/ph-found.webp" alt=""></span><span class="cpk-ph c3"><img src="media/home/ph-review.webp" alt=""></span></span>' : media(s.visual, 'm')) + '</div></div>';
  };
  S.split = function (s) { return '<div class="inner split"><div class="txt">' + textBlock(s) + (s.points ? '<div class="trio">' + s.points.map(function (it) { return '<div data-r><b>' + it.t + '</b><p>' + it.d + '</p></div>'; }).join('') + '</div>' : '') + '</div><div class="vis">' + vis(s.visual) + metricHTML(s.metric) + '</div></div>'; };
  /* "after": a second set of words that takes over the same spot on a later beat */
  var afterText = function (s) {
    if (!s.after) return textBlock(s);
    var a = s.after;
    return '<div class="txt-sw"><div class="txt-a" data-out="' + a.at + '">' + textBlock(s) + '</div>' +
      '<div class="txt-b" data-in="' + a.at + '">' + (a.kick ? '<div class="kick">' + a.kick + '</div>' : '') + '<h2>' + a.title + '</h2>' +
      (a.body || []).map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div></div>';
  };
  S.stacked = function (s) { return '<div class="inner"><div class="txt narrow">' + afterText(s) + '</div><div class="vis wide">' + vis(s.visual) + metricHTML(s.metric) + '</div></div>'; };
  S.chapter = function (s) {
    /* the sticker sits right beside the title's last word */
    var t = s.title;
    if (s.sticker) {
      var cut = t.lastIndexOf(' ') + 1;
      t = t.slice(0, cut) + '<span class="chap-last">' + t.slice(cut) +
        '<span class="sticker" data-pop><i></i><b>' + s.sticker.title + '</b><small>' + s.sticker.text + '</small></span></span>';
    }
    return '<div class="inner chap-in"><div class="kick" data-r>' + s.kick + '</div><h2 class="chap-t" data-r>' + t + '</h2>' +
      (s.badge ? '<span class="badge" data-r>' + s.badge + '</span>' : '') +
      (s.stats ? statsHTML(s.stats, 'big') : '') +
      (s.parts ? '<ol class="parts">' + s.parts.map(function (p) { return '<li data-r><span>' + p.k + '</span>' + p.t + '</li>'; }).join('') + '</ol>' : '') + '</div>';
  };
  /* the closing line: words fill in as you scroll */
  S.statement = function (s) {
    var words = function (t) { return t.split(/(<[^>]+>)/).map(function (part) { return part.charAt(0) === '<' ? part : part.split(' ').map(function (w) { return w ? '<span class="w">' + w + '</span>' : ''; }).join(' '); }).join(''); };
    return '<div class="inner' + (s.variant ? ' st-' + s.variant : '') + '">' + (s.kick ? '<div class="kick" data-r>' + s.kick + '</div>' : '') +
      '<div data-words>' + [s.title].concat(s.lines || []).map(function (t) { return '<p class="statement">' + words(t) + '</p>'; }).join('') + '</div>' +
      (s.body || []).map(function (p) { return '<p class="st-body" data-r>' + p + '</p>'; }).join('') + '</div>' +
      (s.footer ? '<a class="st-foot" href="' + s.footer.href + '"><span class="kick">' + s.footer.kick + '</span><b>' + s.footer.title + '</b><span class="st-foot-t">' + s.footer.text + '</span><span class="st-foot-l">' + s.footer.label + ' →</span></a>' : '') +
      (s.contact ? '<div class="st-contact"><span>Let’s talk</span><a href="tel:+972587870349">+972 58 787 0349</a><a href="mailto:yaelgabriel25@gmail.com">yaelgabriel25@gmail.com</a><a href="https://www.linkedin.com/in/yael-gabriel/" target="_blank" rel="noopener">LinkedIn</a><a href="media/Yael-Gabriel-CV.pdf" target="_blank" rel="noopener">CV</a></div>' : '');
  };
  S.next = function (s) {
    return '<div class="inner"><div class="kick" data-r>' + s.kick + '</div><h2 data-r>' + s.title + '</h2>' +
      (s.body || []).map(function (p) { return '<p data-r>' + p + '</p>'; }).join('') +
      '<a class="btn" data-r href="' + s.link.href + '">' + s.link.label + '</a></div>';
  };
  S.steps = function (s) {
    var items = s.visual.steps.map(function (st, i) {
      return '<li class="step' + (i === 0 ? ' on' : '') + '" data-step="' + i + '"><span class="lab">' + st.kick + '</span><b>' + st.title + '</b>' + (st.text ? '<p>' + st.text + '</p>' : '') + '</li>';
    }).join('');
    return '<div class="inner split"><div class="txt">' + (s.kick ? '<div class="kick" data-r>' + s.kick + '</div>' : '') +
      '<h2 data-r>' + s.title + '</h2>' + (s.body || []).map(function (p) { return '<p data-r>' + p + '</p>'; }).join('') +
      '<ol class="steps" data-r>' + items + '</ol></div>' +
      '<div class="vis">' + vis(s.visual) + '</div></div>';
  };

  /* jobs phones: after the first hover, the job card comes and goes quickly, without the intro delays */
  document.addEventListener('pointerover', function (e) {
    var sc = e.target.closest && e.target.closest('.screens.jobs');
    if (sc) sc.classList.add('settled');
  });
  /* ---------- build the page ---------- */
  document.title = C.title + ' · ' + C.homeLabel;
  var bar = document.getElementById('bar');
  /* same top bar as the homepage: name on the left, the same two links on the right */
  bar.innerHTML = '<a class="brand back" href="' + C.homeHref + '" aria-label="Back to the homepage">← Back</a>' +
    '<nav>' + C.nav.map(function (n) { return '<a href="' + n.href + '"' + (n.blank ? ' target="_blank" rel="noopener"' : '') + (n.cur ? ' class="cur" aria-current="page"' : '') + '>' + n.label + '</a>'; }).join('') + '</nav>' +
    '<i class="progress"></i>';

  root.innerHTML = C.sections.map(function (s) {
    var r = S[s.layout] || S.split;
    return '<section id="' + s.id + '" class="s s-' + s.layout + '" data-chapter="' + esc(s.chapter) + '"' + (s.beats ? ' data-beats="' + s.beats + '"' : '') + '>' + r(s) + '</section>';
  }).join('');
  var secs = [].slice.call(root.querySelectorAll('.s'));


  /* section dots on the right edge: one per section, a gap between chapters, hover shows the name */
  var dots = document.createElement('nav');
  dots.className = 'dots'; dots.setAttribute('aria-label', 'Sections');
  var prevCh = null, chN = 0, chMarks = {};
  C.sections.forEach(function (s, i) {
    /* each chapter starts with its number on the rail; it opens into the name while you're in it */
    if (s.chapter && s.chapter !== prevCh) {
      var m = document.createElement('button'), nm = (C.chapterNames && C.chapterNames[s.chapter]) || s.chapter;
      m.type = 'button'; m.className = 'dch';
      m.innerHTML = '<b>' + (++chN) + '</b><span>' + nm + '</span>';
      m.setAttribute('aria-label', 'Chapter ' + chN + ': ' + nm);
      m.addEventListener('click', function () { document.getElementById(s.id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
      dots.appendChild(m); chMarks[s.chapter] = m;
    }
    var b = document.createElement('button');
    /* the dot's name: "dot" in content if given, otherwise the small label or the title */
    var name = s.dot || (s.kick && s.layout !== 'chapter' ? s.kick : s.title);
    b.type = 'button';
    b.dataset.name = name;
    b.innerHTML = '<span>' + name + '</span>';
    b.setAttribute('aria-label', name);
    if (i && s.chapter !== prevCh && !s.chapter) b.className = 'newch';
    b.className = (b.className + ' sd' + (s.layout === 'chapter' ? ' chd' : '')).trim();
    prevCh = s.chapter;
    b.addEventListener('click', function () { document.getElementById(s.id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
    dots.appendChild(b);
  });
  document.body.appendChild(dots);
  /* the current section's dot always shows its name, so people know where they are */
  var sDots = [].slice.call(dots.querySelectorAll('.sd'));
  var setDot = function (i) {
    sDots.forEach(function (b, k) { b.classList.toggle('on', k === i); });
    var ch = C.sections[i] && C.sections[i].chapter;
    Object.keys(chMarks).forEach(function (c) {
      var m = chMarks[c], was = m.classList.contains('cur');
      m.classList.toggle('cur', c === ch);
      if (c === ch && !was) { m.classList.add('peek'); clearTimeout(m._t); m._t = setTimeout(function () { m.classList.remove('peek'); }, 2200); }
      if (c !== ch) m.classList.remove('peek');
    });
  };
  var holdDot = function () {};
  setDot(0);

  /* ---------- click any screen to see it large ---------- */
  var lb = document.createElement('div');
  lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Enlarged image');
  lb.innerHTML = '<div class="lb-in"></div><p class="lb-hint">Click anywhere or press Esc to close</p>';
  document.body.appendChild(lb);
  var lbIn = lb.querySelector('.lb-in');
  var closeLb = function () { lb.classList.remove('open'); setTimeout(function () { if (!lb.classList.contains('open')) lbIn.innerHTML = ''; }, 300); };
  root.addEventListener('click', function (e) {
    var m = e.target.closest('img, video');
    return; /* no enlarging: Yael found it confusing */
    var c = m.cloneNode(true);
    c.removeAttribute('class'); c.removeAttribute('loading');
    if (c.tagName === 'VIDEO') { c.muted = true; c.autoplay = true; c.loop = true; c.setAttribute('playsinline', ''); }
    lbIn.innerHTML = ''; lbIn.appendChild(c);
    if (c.play) { var p = c.play(); if (p && p.catch) p.catch(function () {}); }
    lb.classList.add('open');
  });
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });

  /* ---------- arrows hint (Dec 5): no full screen veil. On entry the hint bottom right is bigger and
     explains itself; after a few seconds, or on the first scroll or arrow, it collapses to the small keys ---------- */
  var veiled = false;
  (function () {
    if (!window.matchMedia('(min-width: 900px) and (pointer: fine)').matches) return;
    var k = document.createElement('div');
    k.className = 'keyhint mini intro'; k.setAttribute('role', 'group'); k.setAttribute('aria-label', 'Step through the story');
    k.innerHTML = '<span class="kh-keys"><kbd data-k="ArrowLeft" title="Previous step">←</kbd><kbd data-k="ArrowUp" title="Previous step">↑</kbd><kbd data-k="ArrowDown" title="Next step">↓</kbd><kbd data-k="ArrowRight" title="Next step">→</kbd></span><span class="kh-intro">Use your arrows to navigate, or scroll</span>';
    document.body.appendChild(k);
    k.querySelectorAll('kbd').forEach(function (b) {
      b.setAttribute('role', 'button'); b.tabIndex = 0;
      b.addEventListener('click', function () { document.dispatchEvent(new KeyboardEvent('keydown', { key: b.dataset.k, bubbles: true })); });
    });
    setTimeout(function () { k.classList.add('show'); }, 500);
    var collapse = function () {
      if (!k.classList.contains('intro')) return;
      k.classList.remove('intro');
      window.removeEventListener('keydown', onInput, true); window.removeEventListener('wheel', onInput, true);
    };
    var onInput = function (e) { if (e.type === 'keydown' && !/Arrow|Page| /.test(e.key)) return; setTimeout(collapse, 600); };
    window.addEventListener('keydown', onInput, true);
    window.addEventListener('wheel', onInput, { capture: true, passive: true });
    setTimeout(collapse, 5000);
    /* Dec 17: the keys step aside on the last slide, so they never sit on top of "Take a look →" */
    var foot = document.querySelector('.st-foot');
    if (foot && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { k.classList.toggle('off', es[0].isIntersecting); }).observe(foot);
    }
  })();

  /* jobs first, then the real screens: plays each time the phones come into view */
  var jio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var el = e.target;
      clearTimeout(el._jt);
      if (e.isIntersecting) el._jt = setTimeout(function () { el.classList.add('go'); }, 200);
      else el.classList.remove('go');
    });
  }, { threshold: 0.5 });
  root.querySelectorAll('.screens.jobs').forEach(function (el) { jio.observe(el); });

  /* videos only play while on screen (saves battery and bandwidth) */
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (veiled) return; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
    });
  }, { threshold: 0.2 });
  root.querySelectorAll('video[data-autoplay]').forEach(function (v) { v.muted = true; vio.observe(v); });

  /* the hero only flies while someone can see it */
  var hio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.target._fly) e.target._fly.set(e.isIntersecting && !veiled); });
  }, { threshold: 0.15 });
  root.querySelectorAll('.site-win').forEach(function (e) { e._fly = flyField(e); hio.observe(e); });

  /* the website window: the "Scroll" hint goes once the reader has taken the point */
  root.querySelectorAll('.site-scroll').forEach(function (sc) {
    var win = sc.closest('.site-win');
    if (!win) return;
    sc.addEventListener('scroll', function () {
      if (sc.scrollTop > 8) win.classList.add('scrolled');
    }, { passive: true });
  });

  /* beats: set a section's state */
  function setBeat(sec, b) {
    sec.dataset.beat = b;
    sec.querySelectorAll('[data-in]').forEach(function (e) { e.classList.toggle('is-in', b >= +e.dataset.in); });
    sec.querySelectorAll('[data-out]').forEach(function (e) { if (e.dataset.out !== '') e.classList.toggle('is-out', b >= +e.dataset.out); });
    sec.querySelectorAll('[data-hl]').forEach(function (e) { e.classList.toggle('is-hl', b >= +e.dataset.hl); });
    /* a chart that grows on its own click: the bars rise the moment its beat arrives */
    sec.querySelectorAll('[data-grow]').forEach(function (e) {
      var on = b >= +e.dataset.grow, was = e.classList.contains('is-grown');
      e.classList.toggle('is-grown', on);
      if (on && !was && window.gsap) window.gsap.fromTo(e.querySelectorAll('.cb'), { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 100%', duration: 1.1, ease: 'power3.out', stagger: 0.05, clearProps: 'transform' });
    });
    sec.querySelectorAll('[data-on]').forEach(function (e) { e.classList.toggle('is-on', b === +e.dataset.on); e.classList.toggle('is-seen', b >= +e.dataset.on); });
  }
  /* funnel drop line: from the top of the bar before the drop to the top right corner of the bar after it */
  function placeDrops() {
    root.querySelectorAll('.fdrop').forEach(function (svg) {
      var col = svg.parentNode, prevCol = col.previousElementSibling;
      var a = prevCol.querySelector('.cb'), b = col.querySelector('.cb');
      var w = col.offsetWidth, gap = col.offsetLeft - prevCol.offsetLeft - prevCol.offsetWidth;
      var x1 = -gap - prevCol.offsetWidth / 2, y1 = a.offsetTop, x2 = w, y2 = b.offsetTop;
      var gp = col.querySelector('.fgap'); if (gp) gp.style.top = a.offsetTop + 'px';
      var ln = svg.querySelector('line'), cs = svg.querySelectorAll('circle');
      ln.setAttribute('x1', x1); ln.setAttribute('y1', y1); ln.setAttribute('x2', x2); ln.setAttribute('y2', y2);
      cs[0].setAttribute('cx', x1); cs[0].setAttribute('cy', y1); cs[1].setAttribute('cx', x2); cs[1].setAttribute('cy', y2);
    });
  }
  placeDrops(); window.addEventListener('resize', placeDrops); window.addEventListener('load', placeDrops);
  /* venn → axes: the tags glide into the matrix's axes (a simple FLIP) */
  root.querySelectorAll('.vnx').forEach(function (box) {
    var tags = [].slice.call(box.querySelectorAll('.vn-tags i, .vn-ax')), last = box.classList.contains('is-hl'), rects = null;
    var snap = function () { return tags.map(function (t) { return t.getBoundingClientRect(); }); };
    rects = snap();
    new MutationObserver(function () {
      var now = box.classList.contains('is-hl');
      if (now === last) { rects = snap(); return; }
      last = now;
      var before = rects; rects = snap();
      if (!window.gsap || !before) return;
      tags.forEach(function (t, k) {
        var a = before[k], b = rects[k]; if (!a.width || !b.width) return;
        gsap.fromTo(t, { x: a.left - b.left, y: a.top - b.top }, { x: 0, y: 0, duration: 0.9, ease: 'power3.inOut', delay: k * 0.03, clearProps: 'transform' });
      });
    }).observe(box, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', function () { rects = snap(); });
  });
  var beatSecs = [].slice.call(root.querySelectorAll('[data-beats]'));
  beatSecs.forEach(function (sec) { setBeat(sec, +sec.dataset.beats - 1); }); /* default: the finished state */

  /* closing line default: fully filled */
  root.querySelectorAll('[data-words] .w').forEach(function (w) { w.classList.add('lit'); });

  /* the slide layout is set before the first paint, so nothing shifts when motion arrives */
  if (window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)').matches) document.documentElement.classList.add('slides');

  /* ---------- motion (GSAP) ----------
     Dec 5: set up after the first paint, so the page shows right away instead of freezing while
     every scroll trigger is measured */
  var startMotion = function () {
  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (!gsap || !ST) return; /* without GSAP the page still reads fine, just without motion */
  gsap.registerPlugin(ST); if (window.Observer) gsap.registerPlugin(window.Observer);

  /* top progress line, current chapter label, current nav link, current dot: always on */
  gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.3 } });
  secs.forEach(function (sec, i) {
    var show = function () { setDot(i); };
    ST.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onEnter: show, onEnterBack: show });
  });

  var mm = gsap.matchMedia();

  /* everything that moves only runs for people who haven't asked for less motion */
  mm.add('(prefers-reduced-motion: no-preference)', function () {

    /* reveal, matched to meaning: screens rise into place, titles lift a little, text simply appears */
    secs.forEach(function (sec) {
      var els = [].slice.call(sec.querySelectorAll('[data-r]'));
      if (!els.length) return;
      /* the cover arrives as one piece: a single soft fade, nothing staggered */
      if (sec.id === 'top') return; /* already on screen at first paint: no fade */
      var tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 80%', once: true } });
      els.forEach(function (e, k) {
        /* data-delay lets a visual set its own timing (e.g. phones arriving one after the other) */
        var t = e.dataset.delay != null ? +e.dataset.delay : k * 0.08;
        if (e.hasAttribute('data-media')) tl.from(e, { y: 64, scale: 0.97, autoAlpha: 0, duration: 1.2, ease: 'power3.out' }, t + 0.1);
        else if (/^H[123]$/.test(e.tagName)) tl.from(e, { y: 18, autoAlpha: 0, duration: 0.9, ease: 'power3.out' }, t);
        else tl.from(e, { autoAlpha: 0, duration: 0.9, ease: 'power1.out' }, t);
      });
    });

    /* charts: bars grow once when the chart comes into view, then badges land */
    root.querySelectorAll('[data-chart]').forEach(function (ch) {
      var isF = ch.classList.contains('funnel'), ST = { trigger: ch, start: 'top 75%', once: true };
      /* funnel: the reader gets a moment with the title, then the bars rise slowly, then the drop line draws */
      if (isF) {
        gsap.from(ch.querySelectorAll('.cb'), { scaleY: 0, transformOrigin: '50% 100%', duration: 1.4, delay: 0.7, ease: 'power2.out', stagger: 0.09, scrollTrigger: ST });
        gsap.from(ch.querySelectorAll('.fval'), { autoAlpha: 0, y: 6, duration: 0.6, delay: 1.1, stagger: 0.09, ease: 'power2.out', scrollTrigger: ST });
        gsap.from(ch.querySelectorAll('.fgap'), { autoAlpha: 0, duration: 0.9, delay: 2.2, ease: 'power2.out', scrollTrigger: ST });
      }
      if (!isF) gsap.from(ch.querySelectorAll('.cb, .dbar'), { scaleY: 0, transformOrigin: '50% 100%', duration: 1.1, ease: 'power3.out', stagger: 0.012,
        scrollTrigger: { trigger: ch, start: 'top 75%', once: true } });
      /* funnel: the green line draws itself and its end points land, after the bars have risen */
      var dl = ch.querySelector('.fdrop line');
      if (dl) {
        gsap.fromTo(dl, { strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 1.3, delay: 2.4, ease: 'power2.inOut', immediateRender: true, scrollTrigger: { trigger: ch, start: 'top 75%', once: true } });
        var cs = ch.querySelectorAll('.fdrop circle');
        gsap.fromTo(cs[0], { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 2.3, immediateRender: true, scrollTrigger: { trigger: ch, start: 'top 75%', once: true } });
        gsap.fromTo(cs[1], { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.4, delay: 3.6, ease: 'back.out(2)', immediateRender: true, scrollTrigger: { trigger: ch, start: 'top 75%', once: true } });
      }
      if (!isF) gsap.from(ch.querySelectorAll('.lift, .dmark, .fgap'), { autoAlpha: 0, y: 8, scale: 0.8, duration: 0.6, delay: 0.9, ease: 'back.out(2)',
        scrollTrigger: { trigger: ch, start: 'top 75%', once: true } });
    });

    /* "how it works" is a journey: a path draws while the phones arrive one by one */
    root.querySelectorAll('.journey').forEach(function (j) {
      var tl = gsap.timeline({ scrollTrigger: { trigger: j, start: 'top 75%', once: true } });
      tl.from(j.querySelector('.path'), { scaleX: 0, transformOrigin: '0 50%', duration: 1.8, ease: 'power2.inOut' }, 0)
        .from(j.querySelectorAll('[data-j]'), { y: 48, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.22 }, 0.05);
    });

    /* the sticker lands on top of the chapter title */
    root.querySelectorAll('[data-pop]').forEach(function (st) {
      gsap.fromTo(st, { scale: 0.5, rotation: -24, autoAlpha: 0 }, { scale: 1, rotation: -9, autoAlpha: 1, duration: 0.7, ease: 'back.out(1.8)', delay: 0.5,
        scrollTrigger: { trigger: st.closest('.s'), start: 'top 60%', once: true } });
    });

    /* "only from changing the design": a highlighter swipe, then a handwritten nudge to read it again */
    root.querySelectorAll('.reread').forEach(function (r) {
      var tl = gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 70%', once: true } });
      tl.fromTo(r.querySelector('mark'), { backgroundSize: '0% 38%' }, { backgroundSize: '100% 38%', duration: 1.1, ease: 'power2.inOut' }, 0.9)
        .from(r.querySelector('.reread-note'), { autoAlpha: 0, y: -6, rotation: -10, duration: 0.6, ease: 'back.out(2)' }, 1.9);
    });

    /* "no reason to come back": the journey stacks up */
    root.querySelectorAll('[data-stack]').forEach(function (st) {
      gsap.from(st.querySelectorAll('.st-c:not(.st-end)'), { x: -40, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.12,
        scrollTrigger: { trigger: st, start: 'top 75%', once: true } });
    });
  });

  /* desktop + motion: parallax, held beats, held steps, the closing line */
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {

    /* parallax, only where there are real layers: phones glide over the desktop; the opening image drifts */
    root.querySelectorAll('.collage').forEach(function (c) {
      c.querySelectorAll('[data-depth]').forEach(function (l) {
        var d = +l.dataset.depth;
        gsap.fromTo(l, { y: d * 24 }, { y: d * -24, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });
    root.querySelectorAll('[data-parallax]').forEach(function (p) {
      gsap.to(p, { y: 60, ease: 'none', scrollTrigger: { trigger: p.closest('.s'), start: 'top top', end: 'bottom top', scrub: true } });
    });

    /* beats: both directions. Scrolling back up steps back and undoes what appeared */
    beatSecs.forEach(function (sec) {
      var n = +sec.dataset.beats, cur = 0, i = secs.indexOf(sec);
      sec.classList.add('beats');
      setBeat(sec, 0);
      ST.create({ trigger: sec, start: 'top top', end: '+=' + ((n - 1) * 35 + 15) + '%', pin: true, anticipatePin: 1,
        onToggle: function (self) { holdDot(i, self.isActive ? cur : null, n); },
        onUpdate: function (self) {
          var b = Math.min(n - 1, Math.floor(self.progress * n * 0.999));
          if (b !== cur) { cur = b; setBeat(sec, b); if (self.isActive) holdDot(i, b, n); }
        } });
    });

    /* steps: the list moves both ways; the visual follows */
    root.querySelectorAll('.s-steps').forEach(function (sec) {
      var steps = sec.querySelectorAll('.step'), frames = sec.querySelectorAll('.vis [data-step]'), n = steps.length, cur = -1, i = secs.indexOf(sec);
      sec.classList.add('pinned');
      var active = false;
      var set = function (k) {
        if (k === cur) return; cur = k;
        steps.forEach(function (s, j) { s.classList.toggle('on', j === k); });
        frames.forEach(function (p, j) { p.classList.toggle('on', j === k); });
        if (active) holdDot(i, k, n);
      };
      var t = ST.create({ trigger: sec, start: 'top top', end: '+=' + (n * 40) + '%', pin: true, anticipatePin: 1,
        onToggle: function (self) { active = self.isActive; holdDot(i, active ? Math.max(cur, 0) : null, n); },
        onUpdate: function (self) { set(Math.min(n - 1, Math.floor(self.progress * n * 0.999))); } });
      steps.forEach(function (s, k) {
        s.addEventListener('click', function () { window.scrollTo({ top: t.start + (t.end - t.start) * (k + 0.5) / n, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
      });
      set(0);
    });

    /* the closing line: its words fill in as it arrives, and empty again going back up */
    root.querySelectorAll('[data-words]').forEach(function (p) {
      var ws = [].slice.call(p.querySelectorAll('.w'));
      ws.forEach(function (w) { w.classList.remove('lit'); });
      ST.create({ trigger: p.closest('.s'), start: 'top 70%', end: 'top 10%',
        onUpdate: function (self) {
          var k = Math.round(self.progress * ws.length);
          ws.forEach(function (w, j) { w.classList.toggle('lit', j < k); });
        } });
    });

    /* SLIDES: every section is one screen, and one scroll gesture moves exactly one stop:
       the next slide, or the next step inside a held slide. Going up does the reverse.
       Arrow keys, Page keys and Space do the same. The scrollbar and links still work. */
    document.documentElement.classList.add('slides');
    var stops = [];
    var collect = function () {
      var vh = window.innerHeight, max = ST.maxScroll(window), list = [0];
      secs.forEach(function (sec) {
        var pin = ST.getAll().filter(function (t) { return t.pin === sec; })[0];
        if (pin) {
          var n = +(sec.dataset.beats || sec.querySelectorAll('.step').length || 1);
          list.push(pin.start);
          for (var k = 1; k < n; k++) list.push(pin.start + (pin.end - pin.start) * (k + 0.15) / n);
        } else {
          var top = sec.getBoundingClientRect().top + window.scrollY - (sec.classList.contains('s-cover') ? 0 : 0);
          var h = sec.offsetHeight;
          list.push(top);
          /* a slide taller than the screen gets extra stops so nothing is skipped */
          for (var y = top + vh * 0.8; y < top + h - vh; y += vh * 0.8) list.push(y);
          if (h > vh + 40) list.push(top + h - vh);
        }
      });
      list.push(max);
      stops = list.map(function (y) { return Math.max(0, Math.min(max, Math.round(y))); })
        .sort(function (a, b) { return a - b; })
        .filter(function (y, k, a) { return !k || y - a[k - 1] > 40; });
    };
    ST.addEventListener('refresh', collect);

    /* opportunity → matrix: the Venn's badges fly down and land in the matrix (shoppers become its rows).
       Where each badge sits is remembered while the opportunity slide is on screen, so the flight can
       play when the matrix arrives however the reader got there: by arrow key or by plain scrolling.
       Dec 6: scrolling used not to play it at all, because only the arrow keys called it. */
    var tagSpots = null, flown = false, flewAt = 0;
    var snapTags = function () {
      var opp = document.getElementById('opportunity'); if (!opp) return;
      var r = opp.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < vh * 0.35 || r.top > vh * 0.65) return;
      var list = [];
      opp.querySelectorAll('.vn-tags i').forEach(function (t) {
        var b = t.getBoundingClientRect(); if (!b.width) return;
        list.push({ txt: t.textContent.trim(), aim: t.getAttribute('data-to') || t.textContent.trim(),
          shopper: !!t.closest('.vn-tl'), left: b.left, top: b.top, w: b.width });
      });
      if (list.length) tagSpots = list;
    };
    /* dy is how far the page still has to travel: on a keyed step the scroll is mid flight, on a
       free scroll it is already there, so dy is 0. */
    var flyTags = function (dy, dur) {
      var mx = document.getElementById('matrix'); if (!mx || !tagSpots) return;
      flewAt = Date.now();
      var rowsTh = [].slice.call(mx.querySelectorAll('tbody th')),
        colsTh = [].slice.call(mx.querySelectorAll('thead tr:not(.vx-ax) th')),
        ax = mx.querySelector('.vx-ax th[colspan]') || mx.querySelector('thead th');
      tagSpots.forEach(function (sp, k) {
        var dest = (sp.shopper ? rowsTh : colsTh).filter(function (th) { return th.textContent.trim().indexOf(sp.aim) === 0; })[0] || (sp.shopper ? null : ax);
        if (!dest) return;
        var land = sp.shopper || dest !== ax;
        var d = dest.getBoundingClientRect(), c = document.createElement('span');
        if (land && dest.firstChild) { var rg = document.createRange(); rg.selectNodeContents(dest.firstChild); var tr = rg.getBoundingClientRect(); if (tr.width) d = tr; }
        c.className = 'fly-tag'; c.textContent = sp.txt;
        c.style.left = sp.left + 'px'; c.style.top = sp.top + 'px';
        document.body.appendChild(c);
        if (land) dest.classList.add('fly-wait');
        var tl = gsap.timeline({ onComplete: function () { c.remove(); dest.classList.remove('fly-wait'); } });
        var fs = land ? parseFloat(getComputedStyle(dest).fontSize) : 13, padT = parseFloat(getComputedStyle(c).paddingTop) + 1, padL = parseFloat(getComputedStyle(c).paddingLeft) + 1;
        tl.to(c, { left: land ? d.left - padL : d.left + d.width / 2 - sp.w / 2, top: land ? d.top - dy - padT : d.top - dy + 6, fontSize: fs, duration: dur + 0.35, ease: 'power3.inOut', delay: k * 0.025 }, 0);
        if (land) tl.to(c, { borderColor: 'rgba(0,0,0,0)', backgroundColor: 'rgba(255,255,255,0)', duration: 0.3 }, dur);
        else tl.to(c, { autoAlpha: 0, scale: 0.6, duration: 0.35 }, dur - 0.05);
      });
    };
    /* a keyed step onto the matrix plays it while the page is still travelling */
    var armFly = function (y, target, dur) {
      var mx = document.getElementById('matrix'); if (!mx || flown) return;
      var mTop = mx.getBoundingClientRect().top + y;
      if (Math.abs(target - mTop) > 8) return;
      flown = true; flyTags(target - y, dur);
    };
    /* and a plain scroll plays it as the matrix settles; going back up arms it again */
    var onFlyScroll = function () {
      var mx = document.getElementById('matrix'); if (!mx) return;
      var r = mx.getBoundingClientRect(), vh = window.innerHeight;
      if (!flown && tagSpots && r.top < vh * 0.3 && r.bottom > vh * 0.5) { flown = true; flyTags(0, 0.55); }
      /* armed again only well after the flight, so a keyed step (which fires it while the matrix is
         still a screen below) does not re-arm and play it a second time */
      else if (flown && r.top > vh * 0.8 && Date.now() - flewAt > 1500) flown = false;
      snapTags();
    };
    var flyTick = false;
    window.addEventListener('scroll', function () {
      if (flyTick) return; flyTick = true;
      requestAnimationFrame(function () { flyTick = false; onFlyScroll(); });
    }, { passive: true });
    onFlyScroll();
    var moving = false, queued = 0;
    var go = function (dir) {
      if (moving || lb.classList.contains('open') || !stops.length) return;
      var y = window.scrollY, target = null;
      if (dir > 0) { for (var k = 0; k < stops.length; k++) if (stops[k] > y + 4) { target = stops[k]; break; } }
      else { for (var j = stops.length - 1; j >= 0; j--) if (stops[j] < y - 4) { target = stops[j]; break; } }
      if (target == null) return;
      moving = true;
      var o = { y: y }, dur = Math.min(0.8, 0.5 + Math.abs(target - y) / 5000);
      if (dir > 0) armFly(y, target, dur);
      gsap.to(o, { y: target, duration: dur, ease: 'power2.inOut', overwrite: true,
        onUpdate: function () { window.scrollTo(0, o.y); },
        onComplete: function () {
          moving = false;
          /* a new swipe that came in while moving runs right after, so fast readers are never stuck */
          if (queued) { var q = queued; queued = 0; go(q); }
        } });
    };
    /* Dec 5: scrolling is free again (mouse, trackpad, touch), so a fast reader is never held back.
       Only the arrow, Page and Space keys step one stop at a time. */
    var obs = null;
    var onKey = function (e) {
      if (e.target.closest && e.target.closest('input, textarea, .site-scroll')) return;
      var k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) { e.preventDefault(); if (moving) queued = 1; else go(1); }
      else if (k === 'ArrowUp' || k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && e.shiftKey)) { e.preventDefault(); if (moving) queued = -1; else go(-1); }
    };
    window.addEventListener('keydown', onKey);
    /* the steps list and dots jump straight to a stop */
    var snapper = { kill: function () { window.removeEventListener('keydown', onKey); } };

    return function () {
      document.documentElement.classList.remove('slides');
      ST.removeEventListener('refresh', collect);
      snapper.kill();
      root.querySelectorAll('.s-steps').forEach(function (s) { s.classList.remove('pinned'); });
      beatSecs.forEach(function (s) { s.classList.remove('beats'); setBeat(s, +s.dataset.beats - 1); });
      root.querySelectorAll('[data-words] .w').forEach(function (w) { w.classList.add('lit'); });
    };
  });

  /* pins add scroll space, so re-measure every trigger in page order;
     and again once images and videos have loaded and changed heights */
  ST.sort(); ST.refresh();
  if (document.readyState !== 'complete') window.addEventListener('load', function () { ST.sort(); ST.refresh(); });
  };
  /* Dec 6: GSAP is deferred so the page is built and drawn first; before, every script had to
     arrive before anything appeared, which on a slow connection looked like the page was stuck.
     So wait for it rather than giving up on the first try. Ten seconds, then let it be: without
     GSAP the page still reads fine, just without motion. */
  var waitForMotion = function (tries) {
    if (window.gsap && window.ScrollTrigger) { startMotion(); return; }
    if (tries > 300) return;
    setTimeout(function () { waitForMotion(tries + 1); }, 32);
  };
  requestAnimationFrame(function () { setTimeout(function () { waitForMotion(0); }, 0); });
})();
