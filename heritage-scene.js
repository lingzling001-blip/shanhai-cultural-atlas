import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildTowerMaterials } from './tower-materials.js';

const host = document.querySelector('#world');
const hero = document.querySelector('#home');
const lightingButton = hero.querySelector('#tower-lighting');
const lightingStatus = hero.querySelector('#home-scene-status');
const inspector = hero.querySelector('#tower-inspector');
const spreadControl = inspector.querySelector('#tower-spread');
const spreadValue = inspector.querySelector('#tower-spread-value');
const explodeButton = inspector.querySelector('#tower-explode');
const partNote = inspector.querySelector('#tower-part-note');
const partButtons = [...inspector.querySelectorAll('[data-tower-part]')];
const marker = host.querySelector('#tower-marker');
const resetButton = hero.querySelector('#replay');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.31;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
host.append(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x17231e, 0.035);
const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 100);
let renderNeeded = true;
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 8;
controls.maxDistance = 29;
controls.maxPolarAngle = Math.PI * 0.49;

function resetView() {
  camera.position.set(8.8, 7.0, 13.1);
  controls.target.set(0, 3.05, 0);
  controls.update();
}

function resize() {
  camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
  camera.updateProjectionMatrix();
  renderer.setSize(host.clientWidth, host.clientHeight, false);
  renderNeeded = true;
}
resetView();
resize();
new ResizeObserver(resize).observe(host);


const sky = new THREE.HemisphereLight(0xe6f1dc, 0x564232, 1.48);
scene.add(sky);
const sun = new THREE.DirectionalLight(0xffddb1, 3.35);
sun.position.set(-7, 12, 7);
sun.target.position.set(0, 3, 0);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -7, near: 0.5, far: 30 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.00015;
sun.shadow.normalBias = 0.045;
sun.shadow.radius = 2.1;
scene.add(sun, sun.target);

const rimLight = new THREE.DirectionalLight(0xb9d4ef, 0.78);
rimLight.position.set(5, 8, -6);
scene.add(rimLight);

const material = color => new THREE.MeshStandardMaterial({ color, roughness: 0.83 });
const {
  stone, stoneTop, timber, beam, roofSlate, roofUnderside, ridge, brass, eaveEdge, lanternGlass
} = buildTowerMaterials(renderer);
const postWood = timber.clone();
const postBeam = beam.clone();

function mesh(geometry, surface, x, y, z, parent = scene) {
  const object = new THREE.Mesh(geometry, surface);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

function slab(radius, depth, y, surface, parent) {
  return mesh(new THREE.CylinderGeometry(radius, radius, depth, 8), surface, 0, y, 0, parent);
}

function box(w, h, d, surface, x, y, z, parent) {
  return mesh(new THREE.BoxGeometry(w, h, d), surface, x, y, z, parent);
}

function drawRoof(y, radius, rise, parent) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const fasciaPositions = [];
  const sides = 8;
  const bays = 12;
  const profile = [[1, 0], [0.91, 0.035], [0.8, 0.10], [0.56, 0.36], [0.35, 0.71], [0.23, 1]];
  function point(side, u, ring) {
    const [scale, elevation] = profile[ring];
    const a = side * Math.PI / 4;
    const b = a + Math.PI / 4;
    const lift = 0.13 * Math.pow(Math.abs(u * 2 - 1), 3) * (1 - elevation);
    return new THREE.Vector3(
      radius * scale * THREE.MathUtils.lerp(Math.sin(a), Math.sin(b), u),
      y + rise * elevation + lift,
      radius * scale * THREE.MathUtils.lerp(Math.cos(a), Math.cos(b), u)
    );
  }
  const tileColumns = Math.max(4, Math.round(radius * 5.2));
  const tileRows = Math.max(5, Math.round(radius * 5.4));
  const rowWidth = bays + 1;
  for (let side = 0; side < sides; side++) {
    const offset = positions.length / 3;
    for (let ring = 0; ring < profile.length; ring++) {
      for (let bay = 0; bay <= bays; bay++) {
        const p = point(side, bay / bays, ring);
        positions.push(p.x, p.y, p.z);
        uvs.push(bay / bays * tileColumns, (1 - profile[ring][0]) / 0.77 * tileRows);
        if (ring + 1 < profile.length && bay < bays) {
          const i = offset + ring * rowWidth + bay;
          indices.push(i, i + 1, i + rowWidth, i + 1, i + rowWidth + 1, i + rowWidth);
        }
      }
    }
    const hip = new THREE.CatmullRomCurve3(profile.map((_, ring) => point(side, 0, ring)));
    mesh(new THREE.TubeGeometry(hip, 15, 0.047, 6, false), ridge, 0, 0, 0, parent);
    const eave = new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(u => point(side, u, 0)));
    mesh(new THREE.TubeGeometry(eave, 12, 0.022, 5, false), eaveEdge, 0, 0, 0, parent);
    for (let bay = 0; bay < bays; bay++) {
      const a = point(side, bay / bays, 0);
      const b = point(side, (bay + 1) / bays, 0);
      const lowerA = a.clone().add(new THREE.Vector3(0, -0.06, 0));
      const lowerB = b.clone().add(new THREE.Vector3(0, -0.06, 0));
      for (const p of [a, lowerA, b, b, lowerA, lowerB]) fasciaPositions.push(p.x, p.y, p.z);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  mesh(geometry, roofSlate, 0, 0, 0, parent);
  mesh(geometry, roofUnderside, 0, -0.054, 0, parent);

  const fascia = new THREE.BufferGeometry();
  fascia.setAttribute('position', new THREE.Float32BufferAttribute(fasciaPositions, 3));
  fascia.computeVertexNormals();
  mesh(fascia, eaveEdge, 0, 0, 0, parent);
}

slab(2.98, 0.09, 0.028, stoneTop);
slab(2.90, 0.20, 0.168, [stone, stoneTop, stoneTop]);
slab(2.93, 0.055, 0.275, stoneTop);
slab(2.55, 0.18, 0.376, [stone, stoneTop, stoneTop]);
slab(2.58, 0.052, 0.469, stoneTop);
slab(2.10, 0.15, 0.51, beam);
for (let i = 0; i < 8; i++) {
  const angle = i * Math.PI / 4;
  const x = 1.74 * Math.sin(angle);
  const z = 1.74 * Math.cos(angle);
  box(0.24, 1.62, 0.24, postWood, x, 1.36, z);
  box(0.36, 0.13, 0.36, stone, x, 0.58, z);
  box(0.31, 0.10, 0.31, postBeam, x, 0.70, z);
  box(0.35, 0.125, 0.35, postBeam, x, 2.12, z);
  box(0.49, 0.095, 0.49, postWood, x, 2.21, z);
  const nextX = 1.74 * Math.sin(angle + Math.PI / 4);
  const nextZ = 1.74 * Math.cos(angle + Math.PI / 4);
  const crossbeam = box(0.13, 0.14, Math.hypot(nextX - x, nextZ - z), postWood, (x + nextX) / 2, 2.00, (z + nextZ) / 2);
  crossbeam.rotation.y = Math.atan2(nextX - x, nextZ - z);
}
for (let i = 0; i < 4; i++) {
  const height = 0.112 + i * 0.114;
  const z = 3.25 - i * 0.29;
  box(1.25, height, 0.37, stone, 0, height / 2, z);
  box(1.30, 0.045, 0.40, stoneTop, 0, height, z);
}
const roofTiers = [];
for (let tier = 0; tier < 6; tier++) {
  const radius = 2.60 - tier * 0.35;
  const y = 2.23 + tier * 0.66;
  const layer = new THREE.Group();
  roofTiers.push(layer);
  scene.add(layer);
  slab(radius * 0.66, 0.21, y - 0.10, timber, layer);
  slab(radius * 0.87, 0.10, y - 0.02, beam, layer);
  if (tier > 0) slab(radius * 0.61, 0.54, y - 0.28, beam, layer);
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const bracket = box(radius * 0.08, 0.09, radius * 0.23, timber,
      Math.sin(angle) * radius * 0.73, y - 0.12, Math.cos(angle) * radius * 0.73, layer);
    bracket.rotation.y = angle;
  }
  drawRoof(y, radius, 0.57, layer);
}
mesh(new THREE.CylinderGeometry(0.055, 0.17, 0.46, 8), brass, 0, 6.25, 0, roofTiers.at(-1));
mesh(new THREE.SphereGeometry(0.08, 12, 10), brass, 0, 6.51, 0, roofTiers.at(-1));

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
const lantern = new THREE.SphereGeometry(0.115, 18, 12);
const lanternCap = new THREE.CylinderGeometry(0.065, 0.076, 0.035, 12);
const lanternRing = new THREE.TorusGeometry(0.109, 0.006, 4, 18);
for (const [x, y, z] of [[-0.88,1.81,1.48],[0.88,1.81,1.48],[1.65,1.81,-0.68],[-1.65,1.81,-0.68],[0.36,3.32,1.42]]) {
  const parent = y > 3 ? roofTiers[2] : scene;
  box(0.021, 0.19, 0.021, beam, x, y + 0.17, z, parent);
  const body = mesh(lantern, lanternGlass, x, y, z, parent);
  body.scale.y = 1.18;
  mesh(lanternCap, brass, x, y + 0.12, z, parent);
  mesh(lanternCap, brass, x, y - 0.12, z, parent);
  for (const offset of [-0.034, 0.034]) {
    mesh(lanternRing, brass, x, y + offset, z, parent).rotation.x = Math.PI / 2;
  }
  const glow = new THREE.Sprite(glowMaterial);
  glow.position.set(x, y, z);
  glow.scale.set(1.09, 1.09, 1);
  parent.add(glow);
  const lamp = new THREE.PointLight(0xffaa55, 0, 5.3, 2);
  lamp.position.set(x, y, z);
  parent.add(lamp);
  lanternLights.push(lamp);
}
scene.traverse(object => {
  if (object.isMesh) object.castShadow = object.receiveShadow = true;
});
const ground = mesh(new THREE.CylinderGeometry(19, 19, 0.36, 64), material(0x293d34), 0, -0.20, 0);
ground.receiveShadow = true;
const hills = new THREE.DodecahedronGeometry(1, 1);
const nearRock = material(0x344d3f);
const farRock = material(0x3e5550);
for (const [x, z, w, h, depth] of [[-9,-5,5.5,2.7,3],[7,-9,5.5,3.7,4],[-2,-12,7,4.1,3],[12,-7,4.3,2.8,2.8],[-4,-19,8,4.9,3]]) {
  const hill = mesh(hills, z < -10 ? farRock : nearRock, x, -0.5, z);
  hill.scale.set(w, h, depth);
}
const treeGeometry = new THREE.ConeGeometry(0.43, 1.26, 5);
const trees = new THREE.InstancedMesh(treeGeometry, material(0x2d493a), 34);
const tree = new THREE.Object3D();
for (let i = 0; i < trees.count; i++) {
  const side = i % 2 ? -1 : 1;
  const scale = 0.51 + (i * 7 % 11) / 20;
  tree.position.set(side * (3.4 + (i * 9 % 23) / 6), scale * 0.58, -1.4 - (i * 13 % 31) / 5);
  tree.scale.setScalar(scale);
  tree.rotation.y = i * 0.7;
  tree.updateMatrix();
  trees.setMatrixAt(i, tree.matrix);
}
scene.add(trees);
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

const daySky = new THREE.Color(0xe6f1dc);
const nightSky = new THREE.Color(0x879ac8);
const daytimeFog = new THREE.Color(0x17231e);
const eveningFog = new THREE.Color(0x1d283e);
let nightTarget = 0;
let nightBlend = 0;
let lightingStarted = 0;
let nightFlairActive = false;

function paintLighting() {
  renderNeeded = true;
  const blend = nightBlend;
  sky.color.copy(daySky).lerp(nightSky, blend);
  sky.intensity = THREE.MathUtils.lerp(1.48, 1.12, blend);
  sun.intensity = THREE.MathUtils.lerp(3.35, 0.66, blend);
  rimLight.intensity = THREE.MathUtils.lerp(0.78, 0.86, blend);
  scene.fog.color.copy(daytimeFog).lerp(eveningFog, blend);
  lanternGlass.emissiveIntensity = blend * 2.5;
  glowMaterial.opacity = blend * 0.58;
  starMaterial.opacity = blend * 0.7;
  for (const lamp of lanternLights) lamp.intensity = blend * 11;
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


const layoutGrid = new THREE.GridHelper(11, 22, 0xcba36b, 0x7d927c);
layoutGrid.position.y = 0.002;
layoutGrid.material.transparent = true;
layoutGrid.material.opacity = 0;
layoutGrid.material.depthWrite = false;
scene.add(layoutGrid);

const axis = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.45, 0), new THREE.Vector3(0, 10.68, 0)]),
  new THREE.LineDashedMaterial({ color: 0xffd791, dashSize: 0.14, gapSize: 0.11, transparent: true, opacity: 0, depthWrite: false })
);
axis.computeLineDistances();
scene.add(axis);

const overview = { position: [8.8, 7.0, 13.1], target: [0, 3.05, 0] };
const expandedOverview = { position: [8.4, 8.3, 14.8], target: [0, 4.27, 0] };
const partViews = {
  roof: {
    position: [5.8, 7.9, 8.9], target: [0, 4.18, 0],
    anchor: [0.8, 4.82, 1], label: '层叠屋檐',
    note: '瓦垄沿屋坡排开，檐角向外挑起。展开后可以对照每层轮廓。',
    materials: [ridge, eaveEdge]
  },
  columns: {
    position: [4.4, 2.8, 7], target: [0, 1.44, 0],
    anchor: [1.23, 1.3, 1.23], label: '底层柱列',
    note: '木柱和横梁围出底层公共空间，村民可在此聚集。',
    materials: [postWood, postBeam]
  },
  stone: {
    position: [4.9, 2.55, 6.9], target: [0, 0.61, 0],
    anchor: [1.7, 0.24, 1.47], label: '石砌台基',
    note: '看模型如何用石台抬高地面，以及入口台阶的位置。',
    materials: [stone, stoneTop]
  }
};
const defaultNote = partNote.textContent;
const partMaterials = new Set(Object.values(partViews).flatMap(view => view.materials));
const projected = new THREE.Vector3();
let selectedPart = null;
let spread = 0;
let spreadTarget = 0;
let cameraMove = null;

function transitionCamera(view) {
  const end = new THREE.Vector3(...view.position);
  const target = new THREE.Vector3(...view.target);
  if (reducedMotion.matches) {
    camera.position.copy(end);
    controls.target.copy(target);
    controls.update();
    renderNeeded = true;
    cameraMove = null;
    return;
  }
  cameraMove = {
    started: performance.now(), start: camera.position.clone(), end,
    startTarget: controls.target.clone(), endTarget: target
  };
}
controls.addEventListener('start', () => { cameraMove = null; });
controls.addEventListener('change', () => { renderNeeded = true; });

function updateInspector() {
  renderNeeded = true;
  const expanded = spreadTarget > 0;
  spreadControl.value = String(Math.round(spreadTarget * 100));
  spreadValue.value = `${spreadControl.value}%`;
  explodeButton.setAttribute('aria-pressed', String(expanded));
  explodeButton.textContent = expanded ? '合拢屋檐' : '展开屋檐';
  for (const button of partButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.towerPart === selectedPart));
  }
  for (const surface of partMaterials) {
    const highlighted = selectedPart && partViews[selectedPart].materials.includes(surface);
    surface.emissive.setHex(highlighted ? 0xb28243 : 0x000000);
    surface.emissiveIntensity = highlighted ? 0.45 : 0;
  }
  const note = selectedPart ? partViews[selectedPart].note :
    expanded ? '逐层拉开屋檐，观察檐口、屋脊与中轴的关系。' : defaultNote;
  if (partNote.textContent !== note) partNote.textContent = note;
}

function setSpread(value) {
  if (value > 0 && spreadTarget === 0) transitionCamera(expandedOverview);
  if (value === 0 && spreadTarget > 0) transitionCamera(overview);
  if (value > 0) selectedPart = null;
  spreadTarget = value;
  updateInspector();
}

function selectPart(part) {
  spreadTarget = 0;
  selectedPart = part;
  transitionCamera(partViews[part]);
  updateInspector();
}
spreadControl.addEventListener('input', () => setSpread(Number(spreadControl.value) / 100));
explodeButton.addEventListener('click', () => setSpread(spreadTarget > 0 ? 0 : 1));
for (const button of partButtons) {
  button.addEventListener('click', () => selectPart(button.dataset.towerPart));
}
resetButton.addEventListener('click', () => {
  selectedPart = null;
  spreadTarget = 0;
  updateInspector();
  transitionCamera(overview);
});
const modeButton = hero.querySelector('#tower-mode');
function showModel(show) {
  hero.dataset.scene = show ? 'model' : 'photo';
  modeButton.textContent = show ? '看实景照片' : '看 3D 构造';
  modeButton.setAttribute('aria-pressed', String(show));
  inspector.hidden = lightingButton.hidden = resetButton.hidden = !show;
  lightingStatus.hidden = !show;
  renderNeeded = true;
}
modeButton.hidden = false;
modeButton.addEventListener('click', () => showModel(hero.dataset.scene !== 'model'));
host.classList.add('scene-ready');

function updateStructure(time) {
  const next = reducedMotion.matches || Math.abs(spreadTarget - spread) < 0.001
    ? spreadTarget : THREE.MathUtils.lerp(spread, spreadTarget, 0.12);
  if (next !== spread) {
    spread = next;
    renderer.shadowMap.needsUpdate = true;
    renderNeeded = true;
    for (const [i, layer] of roofTiers.entries()) layer.position.y = (i + 1) * 0.68 * spread;
    layoutGrid.material.opacity = spread * 0.42;
    axis.material.opacity = spread * 0.78;
    camera.zoom = 1 - spread * 0.22;
    camera.updateProjectionMatrix();
  }
  if (cameraMove) {
    renderNeeded = true;
    const t = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, (time - cameraMove.started) / 550));
    const eased = t * t * (3 - 2 * t);
    camera.position.lerpVectors(cameraMove.start, cameraMove.end, eased);
    controls.target.lerpVectors(cameraMove.startTarget, cameraMove.endTarget, eased);
    if (t >= 1) cameraMove = null;
  }
}

function placeMarker() {
  const view = partViews[selectedPart];
  if (!view) {
    if (!marker.hidden) marker.hidden = true;
    return;
  }
  camera.updateMatrixWorld();
  projected.set(...view.anchor).project(camera);
  const x = (projected.x + 1) * 50;
  const y = (1 - projected.y) * 50;
  const hide = projected.z < -1 || projected.z > 1 || x < 5 || x > 81 || y < 5 || y > 90;
  marker.hidden = hide;
  if (hide) return;
  if (marker.textContent !== view.label) marker.textContent = view.label;
  marker.style.left = `${x}%`;
  marker.style.top = `${y}%`;
}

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
      renderNeeded = true;
      const envelope = Math.sin(seconds / 4 * Math.PI);
      const variation = envelope * Math.sin(seconds * 4.2);
      glowMaterial.opacity = nightBlend * (0.58 + 0.12 * variation);
      starMaterial.opacity = nightBlend * (0.7 + 0.20 * variation);
      nightFlairActive = true;
    } else if (nightFlairActive) {
      nightFlairActive = false;
      paintLighting();
    }
    updateStructure(time);
    controls.update();
    if (renderNeeded) {
      placeMarker();
      renderer.render(scene, camera);
      renderNeeded = false;
    }
  } : null);
});
observer.observe(host);

const guidedParts = { roof: 'roof', base: 'columns' };
for (const link of document.querySelectorAll('[data-tower-view]')) {
  link.hidden = false;
  link.addEventListener('click', () => {
    showModel(true);
    selectPart(guidedParts[link.dataset.towerView]);
  });
}
