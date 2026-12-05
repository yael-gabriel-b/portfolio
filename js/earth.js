/* ============================================================
   THE EARTH (cover C)
   A grayscale planet drawn from real map data: light land on a
   dark ocean, a shadow side and a glass highlight. It turns slowly;
   on hover it grows and turns to show the route Venezuela, Costa
   Rica, Tel Aviv.
   ============================================================ */
(function () {
  'use strict';
  var fig = document.querySelector('.tr-geo'), wrap = fig && fig.querySelector('.earth'), cv = wrap && wrap.querySelector('canvas');
  if (!cv || !window.d3 || !window.LAND110 || !window.HOME) return;
  var d3 = window.d3, ctx = cv.getContext('2d'), DPR = Math.min(window.devicePixelRatio || 1, 2);
  var pts = window.HOME.origin.map(function (p) { return [p.lng, p.lat]; });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var proj = d3.geoOrthographic().clipAngle(90).precision(0.4), path = d3.geoPath(proj, ctx), grat = d3.geoGraticule10();
  var rot = [20, -18], ROUTE = [16, -22], open = false, size = 0;

  var resize = function () {
    var s = wrap.clientWidth; if (!s) return;
    size = s; cv.width = cv.height = Math.round(s * DPR); cv.style.width = cv.style.height = s + 'px';
    proj.translate([s * DPR / 2, s * DPR / 2]).scale(s * DPR / 2 - 1);
  };
  var draw = function () {
    var s = size * DPR, r = s / 2; if (!s) return;
    ctx.clearRect(0, 0, s, s);
    proj.rotate(rot);
    /* outlines only: a white sphere, the land as thin gray lines, the route in black */
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); path(window.LAND110); ctx.strokeStyle = '#9a9a9a'; ctx.lineWidth = DPR * .8; ctx.stroke();
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = DPR * 1; ctx.stroke();
    ctx.beginPath(); path({ type: 'LineString', coordinates: pts });
    ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = DPR * 1.2; ctx.setLineDash([DPR * 3, DPR * 3]); ctx.stroke(); ctx.setLineDash([]);
    pts.forEach(function (p) {
      var c = proj(p), back = d3.geoDistance(p, [-rot[0], -rot[1]]) > Math.PI / 2; if (!c || back) return;
      ctx.beginPath(); ctx.arc(c[0], c[1], DPR * 2.6, 0, 7); ctx.fillStyle = '#0a0a0a'; ctx.fill();
    });
  };
  var tick = function () {
    if (open) { rot[0] += (ROUTE[0] - rot[0]) * .08; rot[1] += (ROUTE[1] - rot[1]) * .08; }
    else if (!reduce) rot[0] = (rot[0] + .15) % 360;
    if (wrap.clientWidth !== size) resize();
    draw(); requestAnimationFrame(tick);
  };
  var set = function (v) {
    open = v; fig.classList.toggle('open', v);
    if (v) { rot[0] = ((rot[0] - ROUTE[0] + 540) % 360) - 180 + ROUTE[0]; }
  };
  fig.addEventListener('mouseenter', function () { set(true); });
  fig.addEventListener('mouseleave', function () { set(false); });
  fig.addEventListener('focus', function () { set(true); });
  fig.addEventListener('blur', function () { set(false); });
  fig.addEventListener('click', function () { set(!open); });
  resize(); tick();
})();
