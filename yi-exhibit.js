import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const host = document.querySelector('#yi-model');
const exhibit = document.querySelector('#yi-special');

function startViewer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffe4bf, 0x908472, 2.3));
  const key = new THREE.DirectionalLight(0xffd9a6, 3);
  key.position.set(-3, 6, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xe9e8ff, 1.6);
  fill.position.set(4, 2, -3);
  scene.add(fill);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = 2.8;
  controls.maxDistance = 8;
  controls.maxPolarAngle = Math.PI * 0.54;

  const views = {
    overview: { position: [3.1, 2.45, 5.1], target: [0, 0.58, 0], text: '观察碗沿、收束的碗身和圈足，想象器物怎样被握持、放置。' },
    band: { position: [0.5, 1.32, 3.45], target: [0, 0.66, 0], text: '看黑底上相间的红、黄纹带。几何单元沿器身反复排列，使一周的装饰首尾相接。' },
    inside: { position: [0.2, 4.38, 1.6], target: [0, 0.82, 0], text: '从上方看口沿和内壁，体会器形的深浅与外侧纹带所处的位置。' }
  };

  function setView(name) {
    const view = views[name];
    camera.position.set(...view.position);
    controls.target.set(...view.target);
    controls.update();
    for (const button of exhibit.querySelectorAll('[data-yi-view]')) {
      button.setAttribute('aria-pressed', String(button.dataset.yiView === name));
    }
    document.querySelector('#yi-view-note').textContent = view.text;
  }

  // Paint a repeatable geometric band for this educational model.
  const tile = document.createElement('canvas');
  tile.width = 1024;
  tile.height = 256;
  const ink = tile.getContext('2d');
  ink.fillStyle = '#17100d';
  ink.fillRect(0, 0, 1024, 256);
  for (const [y, height, color] of [[7, 17, '#a22820'], [29, 4, '#d89535'], [65, 22, '#a22820'], [92, 4, '#da9b41'], [148, 5, '#da9b41'], [159, 20, '#a22820'], [193, 6, '#d89535']]) {
    ink.fillStyle = color;
    ink.fillRect(0, y, 1024, height);
  }
  for (let x = 0; x < tile.width; x += 32) {
    ink.beginPath();
    ink.moveTo(x, 121);
    ink.lineTo(x + 16, 105);
    ink.lineTo(x + 32, 121);
    ink.lineTo(x + 16, 137);
    ink.closePath();
    ink.strokeStyle = '#d79637';
    ink.lineWidth = 3;
    ink.stroke();
    ink.fillStyle = '#ae2d23';
    ink.fillRect(x + 13, 118, 6, 6);
  }
  const paintedBand = new THREE.CanvasTexture(tile);
  paintedBand.colorSpace = THREE.SRGBColorSpace;
  paintedBand.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const outside = [
    [0, 0.12], [0.40, 0.12], [0.43, 0.15], [0.43, 0.25], [0.54, 0.29],
    [0.67, 0.37], [0.81, 0.51], [0.94, 0.69], [1.03, 0.86], [1.11, 1.06], [1.13, 1.12]
  ];
  const inside = [
    [1.13, 1.12], [1.095, 1.13], [1.064, 1.095], [1.017, 0.94],
    [0.94, 0.76], [0.82, 0.59], [0.65, 0.45], [0.44, 0.37], [0, 0.35]
  ];
  function addLathe(profile, material) {
    const geometry = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 112);
    const uv = geometry.attributes.uv;
    const pos = geometry.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (pos.getY(i) - 0.12) / 1.0);
    scene.add(new THREE.Mesh(geometry, material));
  }
  addLathe(outside, new THREE.MeshStandardMaterial({ map: paintedBand, roughness: 0.31 }));
  addLathe(inside, new THREE.MeshStandardMaterial({ color: 0x6e2218, roughness: 0.29 }));
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.56, 1.62, 0.18, 80),
    new THREE.MeshStandardMaterial({ color: 0x3c2a22, roughness: 0.82 })
  );
  plinth.position.y = 0.03;
  scene.add(plinth);

  function draw() {
    renderer.render(scene, camera);
  }

  function resize() {
    camera.aspect = host.clientWidth / Math.max(host.clientHeight, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    draw();
  }

  setView('overview');
  resize();
  new ResizeObserver(resize).observe(host);
  controls.addEventListener('change', draw);
  for (const button of exhibit.querySelectorAll('[data-yi-view]')) {
    button.addEventListener('click', () => setView(button.dataset.yiView));
  }
  exhibit.querySelector('.yi-view-controls').hidden = false;
  host.classList.add('yi-scene-ready');
}

const observer = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  try {
    startViewer();
  } catch (error) {
    console.warn('Yi lacquerware 3D viewer unavailable', error);
  }
}, { rootMargin: '280px' });
observer.observe(host);
