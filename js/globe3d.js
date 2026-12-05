/* ============================================================
   THE GLOBE: a matte white sphere with raised continents, like a plaster model.
   Still at rest, facing the Americas. Spins only while hovered, then eases home.
   ============================================================ */
import * as THREE from './vendor/three.module.min.js';

const mount = (el) => {
  const size = () => Math.max(40, el.clientWidth);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(size(), size());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 10);
  camera.position.set(0, 0, 4.1);

  /* soft studio light: bright from the top left, gentle fill, so the raised edges catch light */
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9aa0, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-3, 2.2, 2.2); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.5); rim.position.set(2.5, -1, -1); scene.add(rim);

  const height = new THREE.TextureLoader().load(new URL('../media/home/land-height.png', import.meta.url).href, () => draw());
  const geo = new THREE.SphereGeometry(1, 320, 160);
  const mat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.85, metalness: 0,
    displacementMap: height, displacementScale: 0.035, bumpMap: height, bumpScale: 4 });
  const globe = new THREE.Mesh(geo, mat);
  /* home: the Americas (Venezuela and Costa Rica) facing us, tilted a little like the reference */
  const HOME = -0.26;
  globe.rotation.set(0.32, HOME, 0);
  scene.add(globe);

  let hover = false, raf = 0, last = 0;
  const draw = () => renderer.render(scene, camera);
  const tick = (t) => {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    if (hover) globe.rotation.y += dt * 0.9;
    else {
      /* ease back to the Americas the short way round */
      const full = Math.PI * 2;
      let d = ((HOME - globe.rotation.y) % full + full * 1.5) % full - Math.PI;
      globe.rotation.y += d * Math.min(1, dt * 4);
      if (Math.abs(d) < 0.001) { globe.rotation.y = HOME; draw(); raf = 0; last = 0; return; }
    }
    draw();
    raf = requestAnimationFrame(tick);
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const host = el.closest('.origin') || el;
  host.addEventListener('mouseenter', () => { hover = true; go(); });
  host.addEventListener('mouseleave', () => { hover = false; go(); });
  new ResizeObserver(() => { renderer.setSize(size(), size()); draw(); }).observe(el);
  draw();
};

const start = () => document.querySelectorAll('.globe3d').forEach(mount);
if (document.querySelector('.globe3d')) start();
else new MutationObserver((m, o) => { if (document.querySelector('.globe3d')) { o.disconnect(); start(); } }).observe(document.body, { childList: true, subtree: true });
