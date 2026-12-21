(() => {
  // reveal on scroll
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  document.querySelectorAll('.rv, .grow, .late, .draw, .compare, .cover, .venn, .an-p, .feed, .dots').forEach((el) => io.observe(el));
  // at the very bottom of the page, the last things on it can never pass the trigger line: show them
  addEventListener('scroll', () => {
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
      document.querySelectorAll('.frame:last-of-type :is(.rv, .grow, .late, .draw)').forEach((el) => el.classList.add('is-in'));
    }
  }, { passive: true });

  // pause videos that are off screen
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vo = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target; if (e.isIntersecting && !reduce) { v.play && v.play().catch(() => {}); } else { v.pause(); }
  }), { threshold: 0.1 });
  document.querySelectorAll('video').forEach((v) => { if (reduce) v.removeAttribute('autoplay'); vo.observe(v); });

  // variant B: a line from each box to its note, drawn from where things really are
  const NS = 'http://www.w3.org/2000/svg';
  const draw = (cmp) => {
    const svg = cmp.querySelector('.leads');
    svg.textContent = '';
    if (getComputedStyle(svg).display === 'none') return;
    const c = cmp.getBoundingClientRect();
    const phoneB = cmp.querySelector('.fig-b .phone').getBoundingClientRect();
    const elbow = phoneB.right - c.left + 20;
    cmp.querySelectorAll('.fig-b .box').forEach((box, k) => {
      const n = box.dataset.n;
      const li = cmp.querySelector(`.notes li[data-n="${n}"] .num`);
      if (!li) return;
      const b = box.getBoundingClientRect(), t = li.getBoundingClientRect();
      const x1 = b.right - c.left, y1 = b.top + b.height / 2 - c.top;
      const x2 = t.left - c.left - 10, y2 = t.top + t.height / 2 - c.top;
      const g = document.createElementNS(NS, 'g'); g.dataset.n = n;
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', `M${x1},${y1} H${elbow} L${x2 - 16},${y2} H${x2}`);
      p.style.setProperty('--i', k);
      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', x1); dot.setAttribute('cy', y1); dot.setAttribute('r', 2.5);
      g.append(p, dot); svg.append(g);
    });
  };
  // annotations on a screen: dotted leader lines through the given points (in % of the phone)
  const drawAn = (an) => {
    const svg = an.querySelector('.an-svg');
    if (!svg) return; // a marked screen with boxes only, no lines
    svg.textContent = '';
    if (getComputedStyle(svg).display === 'none') return;
    const c = an.getBoundingClientRect(), ph = an.querySelector('.phone, .screen').getBoundingClientRect();
    an.querySelectorAll('.an-path').forEach((el) => {
      const pts = el.dataset.pts.split(' ').map((pair) => {
        const [x, y] = pair.split(',').map(Number);
        return `${(ph.left - c.left + ph.width * x / 100).toFixed(1)},${(ph.top - c.top + ph.height * y / 100).toFixed(1)}`;
      }).join(' ');
      const pl = document.createElementNS(NS, 'polyline');
      pl.setAttribute('points', pts); svg.append(pl);
    });
  };
  // before and after side by side: the hypothesis and the result start on the same line, under the taller screen
  const alignHr = (a) => {
    const ps = [...a.querySelectorAll(':scope > .an-p')], hs = ps.map((p) => p.querySelector(':scope > .hr'));
    if (ps.length < 2 || hs.some((h) => !h)) return;
    hs.forEach((h) => { h.style.marginTop = ''; });
    const r = ps.map((p) => p.getBoundingClientRect());
    if (r[1].top >= r[0].bottom - 1) return; // stacked on a phone
    const off = hs.map((h, i) => h.getBoundingClientRect().top - r[i].top), m = Math.max(...off);
    hs.forEach((h, i) => { if (m - off[i] > .5) h.style.marginTop = `calc(var(--s4) + ${(m - off[i]).toFixed(1)}px)`; });
  };
  const all = () => { document.querySelectorAll('.compare[data-link]').forEach(draw); document.querySelectorAll('.an').forEach(drawAn); document.querySelectorAll('.anat.two').forEach(alignHr); };
  addEventListener('resize', all);
  addEventListener('load', all);
  document.fonts && document.fonts.ready.then(all);
  all();
  document.querySelectorAll('.an img').forEach((img) => img.complete || img.addEventListener('load', all, { once: true }));

  // pointing at a change lights up its box on both screens, and its line
  document.querySelectorAll('.compare[data-link]').forEach((cmp) => {
    const on = (n) => {
      cmp.classList.toggle('dim', !!n);
      cmp.querySelectorAll('.boxes').forEach((b) => b.classList.toggle('dim', !!n));
      cmp.querySelectorAll('[data-n]').forEach((p) => p.classList.toggle('is-on', p.dataset.n === n));
    };
    cmp.querySelectorAll('.notes li').forEach((li) => {
      li.tabIndex = 0;
      li.addEventListener('pointerenter', () => on(li.dataset.n));
      li.addEventListener('pointerleave', () => on(null));
      li.addEventListener('focus', () => on(li.dataset.n));
      li.addEventListener('blur', () => on(null));
    });
  });
  // the billing film: click the small video and it opens full screen with its explanation
  const film = document.querySelector('dialog.film');
  if (film) {
    document.body.appendChild(film); // out of the faded, animated frame, so nothing shows through
    const v = film.querySelector('video');
    const close = () => film.close();
    document.querySelectorAll('[data-open-film]').forEach((b) => b.addEventListener('click', () => {
      film.showModal(); v.currentTime = 0; v.play().catch(() => {});
    }));
    film.querySelector('.film-x').addEventListener('click', close);
    film.addEventListener('click', (e) => { if (e.target === film) close(); });
    film.addEventListener('close', () => v.pause());
  }
  // the globe in the top bar (homepage): where I'm from. It turns slowly; hover, focus or tap opens
  // born, raised and based underneath and turns to the route.
  const geo = document.querySelector('.bar .geo');
  if (geo) {
    const btn = geo.querySelector('.globe'), cv = btn.querySelector('canvas');
    const reduceM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let open = false;
    const setOpen = (v) => { open = v; geo.classList.toggle('open', v); };
    const start = (tries = 0) => {
      if (!window.createGlobe) { if (tries < 300) setTimeout(() => start(tries + 1), 32); else geo.classList.add('no-globe'); return; }
      const pts = window.ORIGIN || [];
      const TARGET = 5.75; let phi = TARGET;
      try {
        window.createGlobe(cv, { devicePixelRatio: 2, width: 640, height: 640, phi, theta: 0.3, dark: 0, diffuse: 2.2, scale: 1, mapSamples: 14000, mapBrightness: 1.2,
          baseColor: [1, 1, 1], markerColor: [0.04, 0.04, 0.04], glowColor: [1.1, 1.1, 1.1],
          markers: pts.map((p, i) => ({ location: p, size: i === pts.length - 1 ? 0.07 : 0.05 })),
          arcs: pts.slice(1).map((p, i) => ({ from: pts[i], to: p })), arcColor: [0.04, 0.04, 0.04], arcWidth: 0.6, arcHeight: 0.25, markerElevation: 0.01,
          onRender: (st) => {
            if (open) { const d = ((TARGET - phi) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; phi += d * 0.08; }
            else if (!reduceM) phi += 0.004;
            st.phi = phi;
          } });
      } catch (e) { geo.classList.add('no-globe'); }
    };
    start();
    btn.addEventListener('mouseenter', () => setOpen(true));
    geo.addEventListener('mouseleave', () => setOpen(false));
    btn.addEventListener('focus', () => setOpen(true));
    btn.addEventListener('blur', () => setOpen(false));
    btn.addEventListener('click', () => setOpen(!open));
  }
})();
