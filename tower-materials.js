import * as THREE from 'three';

function grain(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function drawTexture(size, anisotropy, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  paint(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = anisotropy;
  return texture;
}

function drawTimber(brush, size) {
  const random = grain(72);
  brush.fillStyle = '#dad3c8';
  brush.fillRect(0, 0, size, size);
  for (let i = 0; i < 140; i++) {
    const x = random() * size;
    const sway = (random() - 0.5) * 15;
    brush.strokeStyle = i % 3 ? '#514132' : '#fff8e0';
    brush.globalAlpha = 0.045 + random() * 0.12;
    brush.lineWidth = 0.4 + random() * 1.3;
    brush.beginPath();
    brush.moveTo(x, 0);
    brush.bezierCurveTo(x + sway, size * 0.28, x - sway, size * 0.72, x, size);
    brush.stroke();
  }
}

function drawStone(brush, size) {
  const random = grain(250);
  brush.fillStyle = '#767870';
  brush.fillRect(0, 0, size, size);
  const blockWidth = size / 4;
  const blockHeight = size / 3;
  for (let row = 0; row < 3; row++) {
    for (let col = -1; col < 4; col++) {
      const shade = 153 + Math.floor(random() * 38);
      const x = col * blockWidth + (row % 2 ? blockWidth / 2 : 0);
      const y = row * blockHeight;
      brush.fillStyle = `rgb(${shade + 4},${shade + 3},${shade})`;
      brush.fillRect(x + 1.8, y + 1.4, blockWidth - 3.6, blockHeight - 2.8);
      brush.fillStyle = '#dddcd144';
      brush.fillRect(x + 2, y + 1.6, blockWidth - 4, 1.7);
    }
  }
  for (let i = 0; i < 3500; i++) {
    brush.fillStyle = i % 2 ? '#292c232b' : '#fffce138';
    brush.fillRect(random() * size, random() * size, 0.6 + random() * 2.8, 0.5 + random() * 1.8);
  }
}

function drawTile(brush, size) {
  const random = grain(141);
  const strip = brush.createLinearGradient(0, 0, size, 0);
  strip.addColorStop(0, '#767875');
  strip.addColorStop(0.12, '#a0a09a');
  strip.addColorStop(0.35, '#c9cbc5');
  strip.addColorStop(0.65, '#a5a8a1');
  strip.addColorStop(1, '#767875');
  brush.fillStyle = strip;
  brush.fillRect(0, 0, size, size);
  brush.fillStyle = '#4a4c4a85';
  brush.fillRect(0, size - 9, size, 9);
  brush.fillStyle = '#eff0e969';
  brush.fillRect(0, 1, size, 4);
  for (let i = 0; i < 600; i++) {
    brush.fillStyle = i % 2 ? '#f3f7ee39' : '#3337332d';
    brush.fillRect(random() * size, random() * size, 1.1, 1 + random() * 1.2);
  }
}

export function buildTowerMaterials(renderer) {
  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const timberMap = drawTexture(256, anisotropy, drawTimber);
  const stoneMap = drawTexture(256, anisotropy, drawStone);
  const tileMap = drawTexture(128, anisotropy, drawTile);
  const material = (color, roughness = 0.83, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });

  return {
    stone: material(0x92978a, 0.91, { map: stoneMap }),
    stoneTop: material(0x797f72, 0.87),
    timber: material(0x9c5c33, 0.74, { map: timberMap }),
    beam: material(0x673b27, 0.80, { map: timberMap }),
    roofSlate: material(0x60786b, 0.81, { map: tileMap, bumpMap: tileMap, bumpScale: 0.028 }),
    roofUnderside: material(0x453d34, 0.93, { side: THREE.BackSide }),
    ridge: material(0x66716a, 0.74),
    brass: material(0xa27a4e, 0.46, { metalness: 0.28 }),
    eaveEdge: material(0x927e5a, 0.78),
    lanternGlass: material(0xa67546, 0.42, { emissive: 0xff9947, emissiveIntensity: 0 })
  };
}
