import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const exhibit = document.querySelector('#loom-exhibit');
const stage = exhibit.querySelector('.loom-stage');
const toggle = exhibit.querySelector('#loom-toggle');
const step = exhibit.querySelector('#loom-step');
const note = exhibit.querySelector('#loom-note');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

function mountLoom() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  stage.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 30);
  camera.position.set(5.3, 4.3, 6.5);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.03, 0);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.maxPolarAngle = Math.PI / 2.05;
  controls.update();

  scene.add(new THREE.HemisphereLight(0xffebd3, 0x485849, 2.25));
  const key = new THREE.DirectionalLight(0xffdcac, 2.7);
  key.position.set(-3, 6, 5);
  scene.add(key);

  const wood = new THREE.MeshStandardMaterial({ color: 0x754d35, roughness: 0.69 });
  const beam = new THREE.MeshStandardMaterial({ color: 0x5b3e2b, roughness: 0.78 });
  const cloth = new THREE.MeshStandardMaterial({ color: 0x3d6060, roughness: 0.92 });
  const shuttleWood = new THREE.MeshStandardMaterial({ color: 0xa36233, roughness: 0.59 });
  const threadColors = [0xe2c798, 0xc99864];
  const frameWidth = 3.72;
  const frameDepth = 2.58;

  function box(width, height, depth, material, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }

  for (const x of [-1.72, 1.72]) {
    box(0.28, 0.15, frameDepth, beam, x, 0.10, 0);
    box(0.15, 0.15, frameDepth, wood, x, 1.02, 0);
    for (const z of [-1.09, 1.09]) box(0.17, 1.36, 0.19, wood, x, 0.76, z);
    box(0.13, 0.97, 0.14, wood, x, 1.84, 0);
  }
  box(frameWidth, 0.17, 0.17, wood, 0, 2.28, 0);
  box(frameWidth, 0.18, 0.19, wood, 0, 1.09, -1.09);
  box(frameWidth, 0.20, 0.20, wood, 0, 1.09, 1.09);
  box(2.78, 0.055, 0.39, cloth, 0, 1.193, 0.85);
  for (const [z, color] of [[0.68, 0xc58a51], [0.71, 0x863b34], [0.77, 0xc58a51], [0.92, 0x863b34], [0.98, 0xc58a51]]) {
    box(2.78, 0.006, 0.019, new THREE.MeshStandardMaterial({ color }), 0, 1.223, z);
  }

  const heddles = [0, 1].map(index => {
    const z = index === 0 ? -0.27 : -0.55;
    const bar = box(2.99, 0.065, 0.085, beam, 0, 1.69, z);
    const threads = new THREE.BufferGeometry();
    threads.setAttribute('position', new THREE.BufferAttribute(new Float32Array(15 * 10 * 3), 3));
    const lines = new THREE.LineSegments(threads, new THREE.LineBasicMaterial({ color: threadColors[index] }));
    lines.frustumCulled = false;
    scene.add(lines);
    return { bar, threads, z };
  });
  const shuttle = box(0.43, 0.09, 0.15, shuttleWood, -1.56, 1.22, 0.28);
  const weft = box(1, 0.024, 0.024, new THREE.MeshStandardMaterial({ color: 0xc44b39 }), 0, 1.22, 0.29);
  const phases = ['分经 · 两组经线分开，形成梭子通过的开口。', '引纬 · 梭子穿过开口，把一根纬线带到另一侧。', '换层 · 两组经线交换位置，下一根纬线将反向穿过。'];
  const duration = 6;
  let elapsed = 0;
  let previous = null;
  let playing = false;
  let visible = false;
  let animation = 0;

  function draw() {
    renderer.render(scene, camera);
  }

  function pose() {
    const cycle = Math.floor(elapsed / duration);
    const fraction = (elapsed % duration) / duration;
    const direction = cycle % 2 ? -1 : 1;
    const travel = THREE.MathUtils.smoothstep(fraction, 0.27, 0.72);
    const swap = THREE.MathUtils.smoothstep(fraction, 0.77, 1);
    const lift = direction * (1 - swap * 2) * 0.30;
    shuttle.position.x = direction * THREE.MathUtils.lerp(-1.55, 1.55, travel);
    weft.visible = travel > 0.02;
    weft.scale.x = 3.1 * travel;
    weft.position.x = direction * (-1.55 + weft.scale.x / 2);
    for (const [index, { bar, threads, z }] of heddles.entries()) {
      const middle = 1.21 + (index === 0 ? lift : -lift);
      bar.position.y = 1.64 + (middle - 1.21);
      const buffer = threads.attributes.position;
      let offset = 0;
      for (let thread = 0; thread < 15; thread++) {
        const x = -1.34 + (thread * 2 + index) * 2.68 / 29;
        for (const [y, depth] of [
          [1.20, -1.07], [middle, z],
          [middle, z], [middle, 0.26],
          [middle, 0.26], [1.22, 0.67],
          [middle, z], [bar.position.y, z],
          [bar.position.y, z], [2.20, 0]
        ]) buffer.setXYZ(offset++, x, y, depth);
      }
      buffer.needsUpdate = true;
    }
    const label = phases[fraction < 0.27 ? 0 : fraction < 0.77 ? 1 : 2];
    if (note.textContent !== label) note.textContent = label;
    draw();
  }

  function frame(time) {
    animation = 0;
    if (!visible || !playing || document.hidden) return;
    if (previous !== null) elapsed += Math.min((time - previous) / 1000, 0.06);
    previous = time;
    pose();
    animation = requestAnimationFrame(frame);
  }

  function updateAnimation() {
    if (!visible || !playing || document.hidden) {
      cancelAnimationFrame(animation);
      animation = 0;
      previous = null;
    } else if (!animation) {
      animation = requestAnimationFrame(frame);
    }
  }

  function setPlaying(value) {
    playing = value;
    toggle.textContent = playing ? '暂停织机' : '播放织机';
    updateAnimation();
  }

  toggle.addEventListener('click', () => setPlaying(!playing));
  step.addEventListener('click', () => {
    setPlaying(false);
    const cycle = Math.floor(elapsed / duration);
    const fraction = (elapsed % duration) / duration;
    const next = fraction < 0.27 ? 0.48 : fraction < 0.77 ? 0.89 : 1.12;
    elapsed = (cycle + next) * duration;
    pose();
  });
  document.addEventListener('visibilitychange', updateAnimation);
  motionPreference.addEventListener('change', event => {
    if (event.matches) setPlaying(false);
  });
  controls.addEventListener('change', draw);

  function resize() {
    camera.aspect = stage.clientWidth / Math.max(1, stage.clientHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    draw();
  }
  resize();
  pose();
  new ResizeObserver(resize).observe(stage);
  stage.classList.add('loom-ready');
  exhibit.querySelector('.loom-controls').hidden = false;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  }).observe(stage);
  setPlaying(!motionPreference.matches);
}

const loader = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  loader.disconnect();
  try {
    mountLoom();
  } catch (error) {
    console.warn('The loom model could not be displayed.', error);
  }
}, { rootMargin: '180px' });
loader.observe(stage);
