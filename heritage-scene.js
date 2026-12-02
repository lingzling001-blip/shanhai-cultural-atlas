import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const host = document.querySelector('#world');
const hero = document.querySelector('#home');
const lightingButton = hero.querySelector('#tower-lighting');
const lightingStatus = hero.querySelector('#home-scene-status');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;
host.append(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x17231e, 0.035);
const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 8;
controls.maxDistance = 29;
controls.maxPolarAngle = Math.PI * 0.49;

function resetView() {
  camera.position.set(9.1, 7.1, 13.7);
  controls.target.set(0, 3.05, 0);
  controls.update();
}

function resize() {
  camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
  camera.updateProjectionMatrix();
  renderer.setSize(host.clientWidth, host.clientHeight, false);
}
resetView();
resize();
new ResizeObserver(resize).observe(host);
document.querySelector('#replay').hidden = false;
document.querySelector('#replay').addEventListener('click', resetView);
host.classList.add('scene-ready');

const sky = new THREE.HemisphereLight(0xe3ecda, 0x36241a, 2.1);
scene.add(sky);
const sun = new THREE.DirectionalLight(0xffd9a2, 3.1);
sun.position.set(-5, 10, 7);
scene.add(sun);

const material = color => new THREE.MeshStandardMaterial({ color, roughness: 0.83 });
const stone = material(0x646a60);
const timber = material(0x663d29);
const beam = material(0x482c22);
const roofSlate = material(0x31423e);
const ridge = material(0x59706a);
const brass = material(0xb18549);
const lanternGlass = new THREE.MeshStandardMaterial({ color: 0xb17c48, emissive: 0xff9a42, emissiveIntensity: 0 });

function mesh(geometry, surface, x, y, z) {
  const object = new THREE.Mesh(geometry, surface);
  object.position.set(x, y, z);
  scene.add(object);
  return object;
}

function slab(radius, depth, y, surface) {
  return mesh(new THREE.CylinderGeometry(radius, radius, depth, 8), surface, 0, y, 0);
}

function box(w, h, d, surface, x, y, z) {
  return mesh(new THREE.BoxGeometry(w, h, d), surface, x, y, z);
}

function drawRoof(y, radius, rise) {
  // Eight roof faces follow the same section. The perimeter rises at each hip.
  const positions = [];
  const sides = 8;
  const bays = 8;
  const profile = [[1, 0], [0.8, 0.10], [0.56, 0.36], [0.35, 0.71], [0.23, 1]];
  function point(side, u, ring) {
    const [scale, elevation] = profile[ring];
    const a = side * Math.PI / 4;
    const b = a + Math.PI / 4;
    const lift = 0.10 * Math.pow(Math.abs(u * 2 - 1), 3) * (1 - elevation);
    return new THREE.Vector3(
      radius * scale * THREE.MathUtils.lerp(Math.sin(a), Math.sin(b), u),
      y + rise * elevation + lift,
      radius * scale * THREE.MathUtils.lerp(Math.cos(a), Math.cos(b), u)
    );
  }
  for (let side = 0; side < sides; side++) {
    for (let ring = 0; ring < profile.length - 1; ring++) {
      for (let bay = 0; bay < bays; bay++) {
        const a = point(side, bay / bays, ring);
        const b = point(side, (bay + 1) / bays, ring);
        const c = point(side, bay / bays, ring + 1);
        const d = point(side, (bay + 1) / bays, ring + 1);
        for (const p of [a, b, c, b, d, c]) positions.push(p.x, p.y, p.z);
      }
    }
    for (const u of [0, 0.25, 0.5, 0.75]) {
      const path = new THREE.CatmullRomCurve3(profile.map((_, ring) => point(side, u, ring)));
      mesh(new THREE.TubeGeometry(path, 12, u === 0 ? 0.045 : 0.019, 5, false), ridge, 0, 0, 0);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  mesh(geometry, roofSlate, 0, 0, 0);
}

slab(2.92, 0.24, 0.12, stone);
slab(2.55, 0.28, 0.30, stone);
slab(2.10, 0.15, 0.51, beam);
for (let i = 0; i < 8; i++) {
  const angle = i * Math.PI / 4;
  const x = 1.74 * Math.sin(angle);
  const z = 1.74 * Math.cos(angle);
  box(0.24, 1.62, 0.24, timber, x, 1.36, z);
  box(0.36, 0.13, 0.36, stone, x, 0.58, z);
  box(0.38, 0.17, 0.38, beam, x, 2.11, z);
}
for (let i = 0; i < 3; i++) box(1.25, 0.15 + i * 0.12, 0.46, stone, 0, 0.075 + i * 0.06, 2.79 - i * 0.35);
for (let tier = 0; tier < 6; tier++) {
  const radius = 2.60 - tier * 0.35;
  const y = 2.23 + tier * 0.66;
  slab(radius * 0.66, 0.21, y - 0.10, timber);
  slab(radius * 0.87, 0.10, y - 0.02, beam);
  if (tier > 0) slab(radius * 0.61, 0.54, y - 0.28, beam);
  drawRoof(y, radius, 0.57);
}
mesh(new THREE.CylinderGeometry(0.055, 0.17, 0.46, 8), brass, 0, 6.25, 0);
mesh(new THREE.SphereGeometry(0.08, 12, 10), brass, 0, 6.51, 0);

const lanternLights = [];
const glowCanvas = document.createElement('canvas');
glowCanvas.width = glowCanvas.height = 128;
const brush = glowCanvas.getContext('2d');
const falloff = brush.createRadialGradient(64, 64, 2, 64, 64, 63);
falloff.addColorStop(0, '#fff0d9');
falloff.addColorStop(.22, '#ffd18399');
falloff.addColorStop(.48, '#f6a45135');
falloff.addColorStop(1, '#e88c3600');
brush.fillStyle = falloff;
brush.fillRect(0, 0, 128, 128);
const glowTexture = new THREE.CanvasTexture(glowCanvas);
glowTexture.colorSpace = THREE.SRGBColorSpace;
const glowMaterial = new THREE.SpriteMaterial({
  map: glowTexture, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending
});
const lantern = new THREE.SphereGeometry(0.115, 14, 10);
for (const [x, y, z] of [[-0.88,1.81,1.48],[0.88,1.81,1.48],[1.65,1.81,-0.68],[-1.65,1.81,-0.68],[0.36,3.32,1.42]]) {
  box(0.021, 0.19, 0.021, beam, x, y + 0.17, z);
  const body = mesh(lantern, lanternGlass, x, y, z);
  body.scale.y = 1.18;
  const glow = new THREE.Sprite(glowMaterial);
  glow.position.set(x, y, z);
  glow.scale.set(1.09, 1.09, 1);
  scene.add(glow);
  const lamp = new THREE.PointLight(0xffaa55, 0, 5.3, 2);
  lamp.position.set(x, y, z);
  scene.add(lamp);
  lanternLights.push(lamp);
}
mesh(new THREE.CylinderGeometry(19, 19, 0.36, 64), material(0x283831), 0, -0.20, 0);
const rock = material(0x394d41);
for (const [x, z, w, h] of [[-8,-6,5,3],[8,-8,5,3.8],[-2,-12,7,4],[12,-6,4,2.5]]) {
  const hill = mesh(new THREE.DodecahedronGeometry(1, 1), rock, x, -0.5, z);
  hill.scale.set(w, h, 3);
}
const starsGeometry = new THREE.BufferGeometry();
const stars = [];
for (let i = 0; i < 140; i++) {
  stars.push(Math.sin(i * 213.77) * 27, 5 + ((i * 29) % 83) / 6, -12 - (i % 12));
}
starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(stars, 3));
const starMaterial = new THREE.PointsMaterial({
  color: 0xfcdeb0, size: 0.052, transparent: true, opacity: 0, depthWrite: false, fog: false
});
scene.add(new THREE.Points(starsGeometry, starMaterial));

const daySky = new THREE.Color(0xe3ecda);
const nightSky = new THREE.Color(0x879ac8);
const daytimeFog = new THREE.Color(0x17231e);
const eveningFog = new THREE.Color(0x1d283e);
let nightTarget = 0;
let nightBlend = 0;
let lightingStarted = 0;
let nightFlairActive = false;

function paintLighting() {
  const blend = nightBlend;
  sky.color.copy(daySky).lerp(nightSky, blend);
  sky.intensity = THREE.MathUtils.lerp(2.1, 1.48, blend);
  sun.intensity = THREE.MathUtils.lerp(3.1, 0.78, blend);
  scene.fog.color.copy(daytimeFog).lerp(eveningFog, blend);
  lanternGlass.emissiveIntensity = blend * 2.5;
  glowMaterial.opacity = blend * 0.58;
  starMaterial.opacity = blend * 0.7;
  for (const lamp of lanternLights) lamp.intensity = blend * 12;
}

function toggleLighting() {
  nightTarget = 1 - nightTarget;
  lightingStarted = performance.now();
  hero.dataset.lighting = nightTarget ? 'night' : 'day';
  lightingButton.setAttribute('aria-pressed', String(Boolean(nightTarget)));
  lightingButton.textContent = nightTarget ? '回到暮色' : '点亮鼓楼';
  lightingStatus.textContent = nightTarget ? '鼓楼已点亮。' : '已回到暮色。';
}
lightingButton.addEventListener('click', toggleLighting);
lightingButton.hidden = false;

const observer = new IntersectionObserver(([entry]) => {
  renderer.setAnimationLoop(entry.isIntersecting ? (time) => {
    const next = reducedMotion.matches || Math.abs(nightTarget - nightBlend) < 0.003
      ? nightTarget : THREE.MathUtils.lerp(nightBlend, nightTarget, 0.08);
    if (next !== nightBlend) {
      nightBlend = next;
      paintLighting();
    }
    const seconds = Math.max(0, (time - lightingStarted) / 1000);
    const sparkle = nightTarget && !reducedMotion.matches && seconds < 4;
    if (sparkle) {
      const envelope = Math.sin(seconds / 4 * Math.PI);
      const variation = envelope * Math.sin(seconds * 4.2);
      glowMaterial.opacity = nightBlend * (0.58 + 0.12 * variation);
      starMaterial.opacity = nightBlend * (0.7 + 0.20 * variation);
      nightFlairActive = true;
    } else if (nightFlairActive) {
      nightFlairActive = false;
      paintLighting();
    }
    controls.update();
    renderer.render(scene, camera);
  } : null);
});
observer.observe(host);

const guidedViews = {
  roof: { position: [6.9, 7.5, 7.8], target: [0, 4.25, 0] },
  base: { position: [4.6, 2.8, 7.7], target: [0, 1.25, 0] }
};
for (const link of document.querySelectorAll('[data-tower-view]')) {
  const view = guidedViews[link.dataset.towerView];
  link.hidden = false;
  link.addEventListener('click', () => {
    camera.position.set(...view.position);
    controls.target.set(...view.target);
    controls.update();
  });
}
