/* ============================================================
   PHONES: groups of related screens become swipe rows (Dec 5)
   One card in view, the next one peeking in, no scrollbar,
   dots underneath that follow the swipe and can be tapped.
   ============================================================ */
(function () {
  'use strict';
  var mq = window.matchMedia('(max-width: 600px)');
  var SEL = '.screens.journey, .pairs, .em-row, .invgrid';
  var made = false;
  var build = function () {
    if (made || !mq.matches) return;
    made = true;
    document.querySelectorAll(SEL).forEach(function (row) {
      row.classList.add('hs');
      var items = [].filter.call(row.children, function (k) { return k.matches('figure, .pair'); });
      if (row.classList.contains('invgrid')) items = [].slice.call(row.querySelectorAll('.ig-c'));
      if (items.length < 2) return;
      var dots = document.createElement('div');
      dots.className = 'hs-dots'; dots.setAttribute('aria-hidden', 'true');
      dots.innerHTML = items.map(function () { return '<i></i>'; }).join(''); /* Dec 20: no "Swipe" word, the dots and the cut-off next screen say it */
      row.insertAdjacentElement('afterend', dots);
      var ds = [].slice.call(dots.querySelectorAll('i'));
      var set = function () {
        var x = row.scrollLeft + 24, best = 0;
        items.forEach(function (it, k) { if (it.offsetLeft - row.firstElementChild.offsetLeft <= x) best = k; });
        if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 4) best = items.length - 1;
        ds.forEach(function (d, k) { d.classList.toggle('on', k === best); });
        if (row.scrollLeft > 8) dots.classList.add('used');
      };
      ds.forEach(function (d, k) { d.addEventListener('click', function () { row.scrollTo({ left: items[k].offsetLeft - items[0].offsetLeft, behavior: 'smooth' }); }); });
      row.addEventListener('scroll', function () { window.requestAnimationFrame(set); }, { passive: true });
      set();
    });
  };
  var go = function () { if (document.querySelector(SEL)) build(); else setTimeout(go, 200); };
  go();
  if (mq.addEventListener) mq.addEventListener('change', function () { if (mq.matches) build(); });
})();
