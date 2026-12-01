import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const host = document.querySelector('#yi-model');
const exhibit = document.querySelector('#yi-special');

function startViewer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xf8e5d3, 0x5a4a44, 2.15));
  const key = new THREE.DirectionalLight(0xffead6, 3.2);
  key.position.set(-3, 6, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xf0d5bd, 2.15);
  fill.position.set(4, 2, -3);
  scene.add(fill);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = 2.8;
  controls.maxDistance = 8;
  controls.maxPolarAngle = Math.PI * 0.54;

  const views = {
    overview: { position: [2.75, 2.3, 4.15], target: [0, 0.58, 0], text: '观察碗沿、收束的碗身和圈足，想象器物怎样被握持、放置。' },
    band: { position: [0.5, 1.25, 3.22], target: [0, 0.66, 0], text: '看黑底上相间的红、黄纹带。几何单元沿器身反复排列，使一周的装饰首尾相接。' },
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
  tile.width = 2048;
  tile.height = 512;
  const ink = tile.getContext('2d');
  ink.scale(2, 2);
  const ground = ink.createLinearGradient(0, 0, 0, 256);
  ground.addColorStop(0, '#251813');
  ground.addColorStop(0.5, '#120d0b');
  ground.addColorStop(1, '#241610');
  ink.fillStyle = ground;
  ink.fillRect(0, 0, 1024, 256);
  for (const [y, height, color] of [[7, 17, '#a22820'], [29, 4, '#d89535'], [65, 22, '#a22820'], [92, 4, '#da9b41'], [148, 5, '#da9b41'], [159, 20, '#a22820'], [193, 6, '#d89535']]) {
    ink.fillStyle = color;
    ink.fillRect(0, y, 1024, height);
  }
  for (let x = 0; x < 1024; x += 32) {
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

    ink.strokeStyle = '#d8a04e';
    ink.lineWidth = 1.35;
    for (const y of [74, 169]) {
      ink.beginPath();
      ink.moveTo(x, y + 5);
      ink.lineTo(x + 8, y - 4);
      ink.lineTo(x + 24, y - 4);
      ink.lineTo(x + 32, y + 5);
      ink.stroke();
    }
  }
  // Slight tonal variation keeps the painted surface from looking like flat plastic.
  let seed = 41;
  for (let dot = 0; dot < 11500; dot++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const x = (seed >>> 8) % 1024;
    const y = (seed >>> 19) % 256;
    ink.fillStyle = dot % 2 ? '#fff2da0d' : '#16090620';
    ink.fillRect(x, y, 0.65, 0.65);
  }
  const paintedBand = new THREE.CanvasTexture(tile);
  paintedBand.colorSpace = THREE.SRGBColorSpace;
  paintedBand.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const outside = [
    [0, 0.12], [0.40, 0.12], [0.43, 0.15], [0.43, 0.25], [0.54, 0.29],
    [0.67, 0.37], [0.81, 0.51], [0.94, 0.69], [1.03, 0.86], [1.10, 1.025], [1.125, 1.075], [1.138, 1.113], [1.131, 1.124]
  ];
  const inside = [
    [1.131, 1.124], [1.112, 1.131], [1.095, 1.125], [1.064, 1.095], [1.017, 0.94],
    [0.94, 0.76], [0.82, 0.59], [0.65, 0.45], [0.44, 0.37], [0, 0.35]
  ];
  function addLathe(profile, material) {
    const geometry = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 160);
    const uv = geometry.attributes.uv;
    const pos = geometry.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (pos.getY(i) - 0.12) / 1.0);
    scene.add(new THREE.Mesh(geometry, material));
  }
  addLathe(outside, new THREE.MeshPhysicalMaterial({
    map: paintedBand, roughness: 0.36, clearcoat: 0.38, clearcoatRoughness: 0.28
  }));
  addLathe(inside, new THREE.MeshPhysicalMaterial({
    color: 0x591c16, roughness: 0.34, clearcoat: 0.44, clearcoatRoughness: 0.23
  }));
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.011, 12, 160),
    new THREE.MeshPhysicalMaterial({ color: 0x96301e, roughness: 0.33, clearcoat: 0.46 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.123;
  scene.add(rim);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.42, 1.48, 0.15, 100),
    new THREE.MeshStandardMaterial({ color: 0x342925, roughness: 0.86 })
  );
  plinth.position.y = 0.04;
  scene.add(plinth);
  const reveal = new THREE.Mesh(
    new THREE.TorusGeometry(1.455, 0.012, 8, 128),
    new THREE.MeshStandardMaterial({ color: 0x8c5e39, metalness: 0.34, roughness: 0.54 })
  );
  reveal.rotation.x = Math.PI / 2;
  reveal.position.y = 0.018;
  scene.add(reveal);

  const shadowTile = document.createElement('canvas');
  shadowTile.width = shadowTile.height = 128;
  const shade = shadowTile.getContext('2d');
  const gradient = shade.createRadialGradient(64, 64, 3, 64, 64, 64);
  gradient.addColorStop(0, '#0e0705cb');
  gradient.addColorStop(0.42, '#0e070586');
  gradient.addColorStop(1, '#0e070500');
  shade.fillStyle = gradient;
  shade.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.48, 2.48),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowTile), transparent: true, depthWrite: false })
  );
  shadow.position.y = 0.117;
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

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
