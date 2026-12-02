import * as THREE from 'three';

const exhibit = document.querySelector('#water-journey');
const stage = exhibit.querySelector('.water-stage');
const release = exhibit.querySelector('#water-release');
const reset = exhibit.querySelector('#water-reset');
const note = exhibit.querySelector('#water-note');
const stops = [...exhibit.querySelectorAll('[data-water-stop]')];
const captions = [
  '山林：森林涵养水源，山坡上部为下方村寨与梯田提供来水。',
  '村寨与水渠：沟渠把水引向村寨附近和不同田块，分水和维护需要社区协作。',
  '梯田：水进入层叠的田块。地形、田埂与沟渠共同影响水在田间的流向。'
];

function mount() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  stage.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.set(6.9, 6.3, 9.0);
  camera.lookAt(0, 1.05, 0);
  scene.add(new THREE.HemisphereLight(0xf2fff0, 0x42604d, 2.3));
  const sunlight = new THREE.DirectionalLight(0xffedc8, 2.5);
  sunlight.position.set(-5, 7, 3);
  scene.add(sunlight);

  const matte = color => new THREE.MeshStandardMaterial({ color, roughness: 0.78 });
  const earth = matte(0x524630);
  const land = matte(0x637c42);
  const forest = matte(0x2e583b);
  const bark = matte(0x79533b);
  const stone = matte(0x81705c);
  const roof = matte(0x594337);
  const plinth = matte(0x26382c);

  function add(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }

  add(new THREE.CylinderGeometry(4.25, 4.38, 0.24, 8), plinth, 0, -0.14, 0);
  const levels = [
    { left: -2.1, right: 1.9, z: -2.44, y: 2.47 },
    { left: -2.55, right: 2.25, z: -1.69, y: 2.08 },
    { left: -2.58, right: 2.53, z: -0.92, y: 1.71 },
    { left: -2.78, right: 2.43, z: -0.14, y: 1.34 },
    { left: -2.86, right: 2.71, z: 0.63, y: 0.98 },
    { left: -2.64, right: 2.83, z: 1.40, y: 0.62 },
    { left: -2.45, right: 2.67, z: 2.17, y: 0.27 }
  ];

  function shelf(left, right, z, depth, height, material) {
    const shape = new THREE.Shape();
    shape.moveTo(left + 0.23, -z + depth / 2);
    shape.lineTo(right - 0.25, -z + depth / 2);
    shape.quadraticCurveTo(right + 0.17, -z, right - 0.26, -z - depth / 2);
    shape.lineTo(left + 0.24, -z - depth / 2);
    shape.quadraticCurveTo(left - 0.26, -z, left + 0.23, -z + depth / 2);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 16 });
    geometry.rotateX(-Math.PI / 2);
    return add(geometry, material, 0, 0, 0);
  }

  const paddies = [];
  for (const [index, { left, right, z, y }] of levels.entries()) {
    shelf(left, right, z, 0.80, y - 0.06, earth);
    shelf(left, right, z, 0.81, 0.07, land).position.y = y - 0.064;
    if (index > 1) {
      const surface = new THREE.MeshStandardMaterial({
        color: 0x547e68, roughness: 0.47, metalness: 0.12, emissive: 0x055044, emissiveIntensity: 0
      });
      const paddy = shelf(left + 0.16, right - 0.16, z, 0.59, 0.012, surface);
      paddy.position.y = y + 0.009;
      paddies.push(paddy);
    }
  }

  const canopy = new THREE.IcosahedronGeometry(1, 0);
  const trunk = new THREE.CylinderGeometry(0.035, 0.055, 0.26, 6);
  for (let i = 0; i < 16; i++) {
    const x = -1.75 + (i % 8) * 0.52;
    const z = -2.64 + Math.floor(i / 8) * 0.28;
    const size = 0.21 + ((i * 7) % 9) * 0.018;
    add(trunk, bark, x, 2.58, z);
    const tree = add(canopy, forest, x, 2.72 + size * 0.26, z);
    tree.scale.set(size, size * 1.2, size);
  }
  for (const [x, z] of [[-1.6,-1.7],[-0.85,-1.61],[0.15,-1.73],[0.84,-1.65]]) {
    add(new THREE.BoxGeometry(0.45, 0.28, 0.36), stone, x, 2.22, z);
    add(new THREE.ConeGeometry(0.37, 0.25, 4), roof, x, 2.46, z).rotation.y = Math.PI / 4;
  }

  const points = [
    [1.45, 2.52, -2.43], [1.71, 2.52, -2.09], [1.71, 2.15, -2.05],
    [1.50, 2.13, -1.45], [1.50, 1.77, -1.29], [0.94, 1.77, -0.65],
    [0.81, 1.40, -0.49], [-0.82, 1.40, 0.16], [-0.90, 1.04, 0.30],
    [1.36, 1.04, 0.94], [1.36, 0.68, 1.08], [-0.76, 0.68, 1.69],
    [-0.76, 0.33, 1.82], [0.60, 0.33, 2.48]
  ].map(point => new THREE.Vector3(...point));
  const route = new THREE.CurvePath();
  for (let i = 1; i < points.length; i++) route.add(new THREE.LineCurve3(points[i - 1], points[i]));
  const channel = new THREE.TubeGeometry(route, 180, 0.033, 5, false);
  add(channel, new THREE.MeshBasicMaterial({ color: 0x416c5b }), 0, 0, 0);
  const trace = add(channel.clone(), new THREE.MeshBasicMaterial({ color: 0x91eee0 }), 0, 0.005, 0);
  const drop = add(new THREE.SphereGeometry(0.087, 16, 12), new THREE.MeshBasicMaterial({ color: 0xd1fff3 }), 0, 0, 0);
  const distances = route.getCurveLengths();
  const total = route.getLength();
  const forestEnd = distances[1] / total;
  const villageEnd = distances[3] / total;
  const stopsAt = [forestEnd / 2, (forestEnd + villageEnd) / 2, 1];
  const wetColor = new THREE.Color(0x72c8b4);
  let current = -1;
  let animation = 0;

  function draw() {
    renderer.render(scene, camera);
  }

  function setProgress(value) {
    drop.visible = value > 0;
    if (drop.visible) drop.position.copy(route.getPoint(value));
    trace.geometry.setDrawRange(0, Math.floor(180 * value) * 30);
    for (const [index, paddy] of paddies.entries()) {
      const amount = THREE.MathUtils.smoothstep(value, 0.30 + index * 0.125, 0.42 + index * 0.125);
      paddy.material.emissiveIntensity = amount * 1.4;
      paddy.material.color.set(0x547e68).lerp(wetColor, amount);
    }
    const stop = value === 0 ? -1 : value < forestEnd ? 0 : value < villageEnd ? 1 : 2;
    if (current !== stop) {
      current = stop;
      note.textContent = captions[stop] ?? '从上方的山林放出一滴水，或者选一站开始观察。';
      for (const [index, button] of stops.entries()) button.setAttribute('aria-pressed', String(index === stop));
    }
    draw();
  }

  function skipTo(value) {
    cancelAnimationFrame(animation);
    setProgress(value);
  }

  const testButton = exhibit.querySelector('#water-test');
  const testResult = exhibit.querySelector('#water-test-result');
  const obstruction = add(new THREE.BoxGeometry(0.31, 0.16, 0.19),
    new THREE.MeshStandardMaterial({ color: 0xb65c37, emissive: 0x652a12 }), 0, 0, 0);
  const blockedAt = (forestEnd + villageEnd) / 2;
  obstruction.position.copy(route.getPoint(blockedAt));
  obstruction.visible = false;

  function playTo(destination, onComplete = () => {}) {
    skipTo(0);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      skipTo(destination);
      onComplete();
      return;
    }
    const started = performance.now();
    function flow(time) {
      const value = Math.min(destination, (time - started) / 5800);
      setProgress(value);
      if (value < destination) animation = requestAnimationFrame(flow);
      else onComplete();
    }
    animation = requestAnimationFrame(flow);
  }
  function clearTest() {
    obstruction.visible = false;
    testButton.textContent = '开始排查';
    testResult.textContent = '';
  }
  testButton.addEventListener('click', () => {
    if (!obstruction.visible) {
      obstruction.visible = true;
      testButton.textContent = '清理水渠并复测';
      testResult.textContent = '跟着亮起的水路，观察水停在什么地方。';
      playTo(blockedAt, () => {
        testResult.textContent = '找到断点了：水停在村寨旁的水渠，下游梯田仍然是暗的。';
      });
    } else {
      clearTest();
      testResult.textContent = '水渠已恢复，观察下游田面是否亮起。';
      playTo(1, () => {
        testResult.textContent = '下游田面亮了。山林提供水，沟渠把水送到田里，疏通和日常维护都需要人一起做。';
      });
    }
  });
  testButton.hidden = false;
  release.addEventListener('click', () => { clearTest(); playTo(1); });
  reset.addEventListener('click', () => { clearTest(); skipTo(0); });
  for (const [index, button] of stops.entries()) {
    button.addEventListener('click', () => { clearTest(); skipTo(stopsAt[index]); });
  }

  function resize() {
    camera.aspect = stage.clientWidth / Math.max(1, stage.clientHeight);
    camera.zoom = Math.min(1.18, camera.aspect * 0.94);
    camera.updateProjectionMatrix();
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    draw();
  }
  resize();
  setProgress(0);
  new ResizeObserver(resize).observe(stage);
  stage.classList.add('water-ready');
  exhibit.querySelector('.water-actions').hidden = false;
}

const loader = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  loader.disconnect();
  try { mount(); }
  catch (error) { console.warn('Terrace model unavailable.', error); }
}, { rootMargin: '200px' });
loader.observe(stage);
