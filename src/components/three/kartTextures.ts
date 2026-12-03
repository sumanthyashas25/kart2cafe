import * as THREE from 'three';

export interface ProceduralTrackTextures {
  asphaltMap: THREE.CanvasTexture;
  asphaltNormalMap: THREE.CanvasTexture;
  asphaltRoughnessMap: THREE.CanvasTexture;
  kerbMap: THREE.CanvasTexture;
  kerbNormalMap: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  grassNormalMap: THREE.CanvasTexture;
  grassBladeMap: THREE.CanvasTexture;
  foliageMap: THREE.CanvasTexture;
  palmFrondMap: THREE.CanvasTexture;
  barkMap: THREE.CanvasTexture;
  gravelMap: THREE.CanvasTexture;
  gravelNormalMap: THREE.CanvasTexture;
  carbonMap: THREE.CanvasTexture;
  carbonNormalMap: THREE.CanvasTexture;
  bumperNormalMap: THREE.CanvasTexture;
  tireSidewallMap: THREE.CanvasTexture;
  chequeredMap: THREE.CanvasTexture;
  bannerMap: THREE.CanvasTexture;
  cafeSignMap: THREE.CanvasTexture;
  sponsorWallMap: THREE.CanvasTexture;
  catchFenceAlphaMap: THREE.CanvasTexture;
  pitConcreteMap: THREE.CanvasTexture;
  pitConcreteNormalMap: THREE.CanvasTexture;
  runoffStripeMap: THREE.CanvasTexture;
  brakingSign100Map: THREE.CanvasTexture;
  brakingSign50Map: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  boostPadMap: THREE.CanvasTexture;
  smokeParticleMap: THREE.CanvasTexture;
  dispose: () => void;
}

function buildNormalMapFromHeight(
  heightData: Float32Array,
  width: number,
  height: number,
  strength: number,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(width, height);
  const data = img.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % width) + width) % width;
    const wy = ((y % height) + height) % height;
    return heightData[wy * width + wx];
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const hL = sample(x - 1, y);
      const hR = sample(x + 1, y);
      const hD = sample(x, y - 1);
      const hU = sample(x, y + 1);

      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const dz = 1.0;
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;

      const idx = (y * width + x) * 4;
      data[idx] = Math.round(((dx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round(((dy / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createTrackTextures(
  rawMaxAnisotropy: number,
  quality: 'low' | 'medium' | 'high' = 'high'
): ProceduralTrackTextures {
  const resMul = quality === 'low' ? 0.5 : quality === 'medium' ? 0.75 : 1.0;
  const maxAnisotropy = Math.min(
    rawMaxAnisotropy,
    quality === 'low' ? 2 : quality === 'medium' ? 4 : 8
  );

  // 1. Stone Aggregate Motorsport Asphalt PBR Set (Fine grain + rubbered wheel paths + edge stripes)
  const aspSize = Math.round(512 * resMul);
  const aspCanvas = document.createElement('canvas');
  aspCanvas.width = aspSize;
  aspCanvas.height = aspSize;
  const aCtx = aspCanvas.getContext('2d')!;
  aCtx.fillStyle = '#33363c';
  aCtx.fillRect(0, 0, aspSize, aspSize);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = aspSize;
  roughCanvas.height = aspSize;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#cfcfcf';
  rCtx.fillRect(0, 0, aspSize, aspSize);

  const aspHeights = new Float32Array(aspSize * aspSize);
  for (let y = 0; y < aspSize; y++) {
    for (let x = 0; x < aspSize; x++) {
      const n1 = Math.sin(x * 0.28) * Math.cos(y * 0.25) * 0.2;
      aspHeights[y * aspSize + x] = (Math.random() - 0.5) * 0.92 + n1;
    }
  }

  const speckCount = Math.round(28000 * resMul);
  const aspImg = aCtx.getImageData(0, 0, aspSize, aspSize);
  const aspPx = aspImg.data;
  const dotW = Math.max(1, Math.round(1.6 * resMul));
  for (let i = 0; i < speckCount; i++) {
    const px = Math.floor(Math.random() * aspSize);
    const py = Math.floor(Math.random() * aspSize);
    const v = 34 + ((Math.random() * 44) | 0);
    for (let dy = 0; dy < dotW && py + dy < aspSize; dy++) {
      for (let dx = 0; dx < dotW && px + dx < aspSize; dx++) {
        const o = ((py + dy) * aspSize + (px + dx)) * 4;
        aspPx[o] = v;
        aspPx[o + 1] = v + 1;
        aspPx[o + 2] = v + 3;
        aspPx[o + 3] = 255;
      }
    }
  }
  aCtx.putImageData(aspImg, 0, 0);

  // Subtle rubber deposits along wheel tracks
  const drawGroove = (cx: number, w: number) => {
    const gA = aCtx.createLinearGradient(cx - w, 0, cx + w, 0);
    gA.addColorStop(0, 'rgba(12,12,15,0)');
    gA.addColorStop(0.5, 'rgba(14,14,17,0.34)');
    gA.addColorStop(1, 'rgba(12,12,15,0)');
    aCtx.fillStyle = gA;
    aCtx.fillRect(cx - w, 0, w * 2, aspSize);

    const gR = rCtx.createLinearGradient(cx - w, 0, cx + w, 0);
    gR.addColorStop(0, 'rgba(92,92,92,0)');
    gR.addColorStop(0.5, 'rgba(92,92,92,0.65)');
    gR.addColorStop(1, 'rgba(92,92,92,0)');
    rCtx.fillStyle = gR;
    rCtx.fillRect(cx - w, 0, w * 2, aspSize);
  };
  drawGroove(150 * resMul, 54 * resMul);
  drawGroove(362 * resMul, 54 * resMul);

  // Clean circuit white edge lines
  aCtx.fillStyle = 'rgba(246, 247, 250, 0.92)';
  aCtx.fillRect(9 * resMul, 0, 11 * resMul, aspSize);
  aCtx.fillRect(492 * resMul, 0, 11 * resMul, aspSize);

  const asphaltMap = new THREE.CanvasTexture(aspCanvas);
  asphaltMap.wrapS = THREE.RepeatWrapping;
  asphaltMap.wrapT = THREE.RepeatWrapping;
  asphaltMap.repeat.set(1, 44);
  asphaltMap.colorSpace = THREE.SRGBColorSpace;
  asphaltMap.generateMipmaps = true;
  asphaltMap.minFilter = THREE.LinearMipmapLinearFilter;
  asphaltMap.anisotropy = maxAnisotropy;

  const asphaltRoughnessMap = new THREE.CanvasTexture(roughCanvas);
  asphaltRoughnessMap.wrapS = THREE.RepeatWrapping;
  asphaltRoughnessMap.wrapT = THREE.RepeatWrapping;
  asphaltRoughnessMap.repeat.set(1, 44);
  asphaltRoughnessMap.generateMipmaps = true;
  asphaltRoughnessMap.minFilter = THREE.LinearMipmapLinearFilter;
  asphaltRoughnessMap.anisotropy = maxAnisotropy;

  const asphaltNormalMap = buildNormalMapFromHeight(aspHeights, aspSize, aspSize, 1.9, 2, 64, maxAnisotropy);

  // 2. Red & White FIA Kerbs + Weathered Rubber Scuffs
  const kerbCanvas = document.createElement('canvas');
  kerbCanvas.width = 128;
  kerbCanvas.height = 512;
  const kCtx = kerbCanvas.getContext('2d')!;
  const kerbHeights = new Float32Array(128 * 512);

  for (let y = 0; y < 512; y++) {
    const blockY = y % 64;
    const isEvenBlock = Math.floor(y / 64) % 2 === 0;
    const seamHeight = blockY < 4 || blockY > 60 ? 0.2 : 1.0;
    for (let x = 0; x < 128; x++) {
      const slope = x < 24 ? x / 24 : x > 104 ? (128 - x) / 24 : 1.0;
      kerbHeights[y * 128 + x] = seamHeight * slope;
    }
    if (y % 64 === 0) {
      kCtx.fillStyle = isEvenBlock ? '#c81912' : '#eef0f3';
      kCtx.fillRect(0, y, 128, 64);
      kCtx.fillStyle = 'rgba(0,0,0,0.22)';
      kCtx.fillRect(0, y, 128, 4);
    }
  }
  // Subtle rubber wear scuffs on kerb lip
  for (let i = 0; i < 1600; i++) {
    kCtx.fillStyle = 'rgba(18,18,22,0.16)';
    kCtx.fillRect(16 + Math.random() * 52, Math.random() * 512, 2, 8 + Math.random() * 16);
  }

  const kerbMap = new THREE.CanvasTexture(kerbCanvas);
  kerbMap.wrapS = THREE.RepeatWrapping;
  kerbMap.wrapT = THREE.RepeatWrapping;
  kerbMap.repeat.set(1, 60);
  kerbMap.colorSpace = THREE.SRGBColorSpace;
  kerbMap.generateMipmaps = true;
  kerbMap.minFilter = THREE.LinearMipmapLinearFilter;
  kerbMap.anisotropy = maxAnisotropy;

  const kerbNormalMap = buildNormalMapFromHeight(kerbHeights, 128, 512, 3.0, 1, 60, maxAnisotropy);

  // 3. Natural Bengaluru Meadow Turf (Subtle olive-sage-emerald greens, zero neon striping)
  const grassSize = Math.round(512 * resMul);
  const grassCanvas = document.createElement('canvas');
  grassCanvas.width = grassSize;
  grassCanvas.height = grassSize;
  const gCtx = grassCanvas.getContext('2d')!;
  gCtx.fillStyle = '#384c27';
  gCtx.fillRect(0, 0, grassSize, grassSize);

  const grassHeights = new Float32Array(grassSize * grassSize);
  for (let i = 0; i < grassHeights.length; i++) grassHeights[i] = Math.random();

  for (let p = 0; p < 140; p++) {
    const px = Math.random() * grassSize;
    const py = Math.random() * grassSize;
    const rad = (14 + Math.random() * 34) * resMul;
    const warmDry = Math.random() > 0.58;
    gCtx.fillStyle = warmDry ? 'rgba(92, 88, 46, 0.16)' : 'rgba(34, 54, 24, 0.20)';
    gCtx.beginPath();
    gCtx.arc(px, py, rad, 0, Math.PI * 2);
    gCtx.fill();
  }
  const bladeSpecks = Math.round(32000 * resMul);
  const grassImg = gCtx.getImageData(0, 0, grassSize, grassSize);
  const grassPx = grassImg.data;
  for (let i = 0; i < bladeSpecks; i++) {
    const px = Math.floor(Math.random() * grassSize);
    const py = Math.floor(Math.random() * grassSize);
    const g = 66 + ((Math.random() * 38) | 0);
    const r = 46 + ((Math.random() * 28) | 0);
    const b = 26 + ((Math.random() * 18) | 0);
    for (let dy = 0; dy < 3 && py + dy < grassSize; dy++) {
      for (let dx = 0; dx < 2 && px + dx < grassSize; dx++) {
        const o = ((py + dy) * grassSize + (px + dx)) * 4;
        grassPx[o] = r;
        grassPx[o + 1] = g;
        grassPx[o + 2] = b;
        grassPx[o + 3] = 255;
      }
    }
  }
  gCtx.putImageData(grassImg, 0, 0);
  const grassMap = new THREE.CanvasTexture(grassCanvas);
  grassMap.wrapS = THREE.RepeatWrapping;
  grassMap.wrapT = THREE.RepeatWrapping;
  grassMap.repeat.set(76, 76);
  grassMap.colorSpace = THREE.SRGBColorSpace;
  grassMap.generateMipmaps = true;
  grassMap.minFilter = THREE.LinearMipmapLinearFilter;
  grassMap.anisotropy = maxAnisotropy;
  const grassNormalMap = buildNormalMapFromHeight(grassHeights, grassSize, grassSize, 1.35, 76, 76, maxAnisotropy);

  // 4. Natural Grass Blade Tuft Alpha Texture
  const gbCanvas = document.createElement('canvas');
  gbCanvas.width = 128;
  gbCanvas.height = 128;
  const gbCtx = gbCanvas.getContext('2d')!;
  gbCtx.clearRect(0, 0, 128, 128);
  const blades = [
    { bx: 18, tx: 10, h: 94, w: 11, col: '#4a6b31' },
    { bx: 38, tx: 34, h: 116, w: 13, col: '#5a7f3a' },
    { bx: 62, tx: 66, h: 120, w: 14, col: '#698f45' },
    { bx: 88, tx: 96, h: 106, w: 12, col: '#517336' },
    { bx: 110, tx: 120, h: 90, w: 10, col: '#44632c' }
  ];
  blades.forEach((bl) => {
    const grad = gbCtx.createLinearGradient(0, 128, 0, 128 - bl.h);
    grad.addColorStop(0, '#2e451e');
    grad.addColorStop(0.58, bl.col);
    grad.addColorStop(1, '#84a358');
    gbCtx.fillStyle = grad;
    gbCtx.beginPath();
    gbCtx.moveTo(bl.bx - bl.w * 0.5, 128);
    gbCtx.lineTo(bl.tx, 128 - bl.h);
    gbCtx.lineTo(bl.bx + bl.w * 0.5, 128);
    gbCtx.closePath();
    gbCtx.fill();
  });
  const grassBladeMap = new THREE.CanvasTexture(gbCanvas);
  grassBladeMap.colorSpace = THREE.SRGBColorSpace;
  grassBladeMap.anisotropy = maxAnisotropy;

  // 5. Tropical / Subtropical Rain Tree & Gulmohar Leaf Cluster Texture (Muted realistic canopy leaves)
  const folCanvas = document.createElement('canvas');
  folCanvas.width = 256;
  folCanvas.height = 256;
  const fCtx = folCanvas.getContext('2d')!;
  fCtx.fillStyle = '#243a1c';
  fCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const lx = Math.random() * 256;
    const ly = Math.random() * 256;
    const r = 28 + Math.floor(Math.random() * 32);
    const g = 46 + Math.floor(Math.random() * 44);
    const b = 18 + Math.floor(Math.random() * 20);
    fCtx.fillStyle = `rgb(${r},${g},${b})`;
    fCtx.beginPath();
    fCtx.ellipse(lx, ly, 2 + Math.random() * 4, 1.5 + Math.random() * 2.5, Math.random() * Math.PI, 0, Math.PI * 2);
    fCtx.fill();
  }
  const foliageMap = new THREE.CanvasTexture(folCanvas);
  foliageMap.wrapS = THREE.RepeatWrapping;
  foliageMap.wrapT = THREE.RepeatWrapping;
  foliageMap.colorSpace = THREE.SRGBColorSpace;
  foliageMap.anisotropy = maxAnisotropy;

  // 5B. Feathered Tropical Palm Frond Alpha Cutout Texture
  const palmCanvas = document.createElement('canvas');
  palmCanvas.width = 256;
  palmCanvas.height = 256;
  const pCtx = palmCanvas.getContext('2d')!;
  pCtx.clearRect(0, 0, 256, 256);
  pCtx.strokeStyle = '#3b5724';
  pCtx.lineWidth = 6;
  pCtx.beginPath();
  pCtx.moveTo(128, 250);
  pCtx.quadraticCurveTo(128, 120, 128, 8);
  pCtx.stroke();
  for (let y = 24; y < 236; y += 9) {
    const span = Math.sin(((y - 16) / 225) * Math.PI) * 108;
    pCtx.fillStyle = y % 18 === 0 ? '#395c26' : '#4a7031';
    pCtx.beginPath();
    pCtx.moveTo(128, y);
    pCtx.quadraticCurveTo(128 - span * 0.55, y - 10, 128 - span, y + 6);
    pCtx.quadraticCurveTo(128 - span * 0.5, y - 2, 128, y + 4);
    pCtx.fill();

    pCtx.beginPath();
    pCtx.moveTo(128, y);
    pCtx.quadraticCurveTo(128 + span * 0.55, y - 10, 128 + span, y + 6);
    pCtx.quadraticCurveTo(128 + span * 0.5, y - 2, 128, y + 4);
    pCtx.fill();
  }
  const palmFrondMap = new THREE.CanvasTexture(palmCanvas);
  palmFrondMap.colorSpace = THREE.SRGBColorSpace;
  palmFrondMap.anisotropy = maxAnisotropy;

  // 6. Natural Tropical Tree Bark Texture
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 128;
  barkCanvas.height = 256;
  const bkCtx = barkCanvas.getContext('2d')!;
  bkCtx.fillStyle = '#4a3a2d';
  bkCtx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 680; i++) {
    const shade = 44 + Math.floor(Math.random() * 44);
    bkCtx.fillStyle = `rgb(${shade + 16},${shade + 4},${shade - 8})`;
    bkCtx.fillRect(Math.random() * 128, Math.random() * 256, 3, 18 + Math.random() * 24);
  }
  const barkMap = new THREE.CanvasTexture(barkCanvas);
  barkMap.wrapS = THREE.RepeatWrapping;
  barkMap.wrapT = THREE.RepeatWrapping;
  barkMap.colorSpace = THREE.SRGBColorSpace;

  // 7. Coarse Gravel Trap Albedo & Normal Map
  const gravSize = 256;
  const gravCanvas = document.createElement('canvas');
  gravCanvas.width = gravSize;
  gravCanvas.height = gravSize;
  const grCtx = gravCanvas.getContext('2d')!;
  grCtx.fillStyle = '#8b7a68';
  grCtx.fillRect(0, 0, gravSize, gravSize);
  const gravHeights = new Float32Array(gravSize * gravSize);
  for (let i = 0; i < gravHeights.length; i++) gravHeights[i] = Math.random();
  const gravImg = grCtx.getImageData(0, 0, gravSize, gravSize);
  const gravPx = gravImg.data;
  for (let i = 0; i < 9000; i++) {
    const px = (Math.random() * gravSize) | 0;
    const py = (Math.random() * gravSize) | 0;
    const v = 98 + ((Math.random() * 72) | 0);
    for (let dy = 0; dy < 2 && py + dy < gravSize; dy++) {
      for (let dx = 0; dx < 2 && px + dx < gravSize; dx++) {
        const o = ((py + dy) * gravSize + (px + dx)) * 4;
        gravPx[o] = v;
        gravPx[o + 1] = v - 10;
        gravPx[o + 2] = v - 22;
        gravPx[o + 3] = 255;
      }
    }
  }
  grCtx.putImageData(gravImg, 0, 0);
  const gravelMap = new THREE.CanvasTexture(gravCanvas);
  gravelMap.wrapS = THREE.RepeatWrapping;
  gravelMap.wrapT = THREE.RepeatWrapping;
  gravelMap.repeat.set(2, 52);
  gravelMap.colorSpace = THREE.SRGBColorSpace;
  gravelMap.anisotropy = maxAnisotropy;
  const gravelNormalMap = buildNormalMapFromHeight(gravHeights, gravSize, gravSize, 2.4, 2, 52, maxAnisotropy);

  // 8. Carbon Fiber Twill Weave
  const carbSize = 128;
  const carbCanvas = document.createElement('canvas');
  carbCanvas.width = carbSize;
  carbCanvas.height = carbSize;
  const cbCtx = carbCanvas.getContext('2d')!;
  const carbImg = cbCtx.createImageData(carbSize, carbSize);
  const carbPx = carbImg.data;
  const carbHeights = new Float32Array(carbSize * carbSize);
  const cell = 8;
  for (let y = 0; y < carbSize; y++) {
    const cy = (y / cell) | 0;
    for (let x = 0; x < carbSize; x++) {
      const cx = (x / cell) | 0;
      const weave = (cx + cy) % 4 < 2 ? 1 : 0;
      const shade = weave ? 34 : 18;
      const o = (y * carbSize + x) * 4;
      carbPx[o] = shade;
      carbPx[o + 1] = shade;
      carbPx[o + 2] = shade + 4;
      carbPx[o + 3] = 255;
      carbHeights[y * carbSize + x] = weave ? 0.85 : 0.2;
    }
  }
  cbCtx.putImageData(carbImg, 0, 0);
  const carbonMap = new THREE.CanvasTexture(carbCanvas);
  carbonMap.wrapS = THREE.RepeatWrapping;
  carbonMap.wrapT = THREE.RepeatWrapping;
  carbonMap.repeat.set(8, 8);
  carbonMap.colorSpace = THREE.SRGBColorSpace;
  carbonMap.anisotropy = maxAnisotropy;
  const carbonNormalMap = buildNormalMapFromHeight(carbHeights, carbSize, carbSize, 1.9, 8, 8, maxAnisotropy);

  // 9. Bumper HDPE Polymer Normal
  const bmpHeights = new Float32Array(128 * 128);
  for (let i = 0; i < bmpHeights.length; i++) bmpHeights[i] = Math.random() * 0.7;
  const bumperNormalMap = buildNormalMapFromHeight(bmpHeights, 128, 128, 1.2, 6, 2, maxAnisotropy);

  // 10. Tire Sidewall Texture
  const tireCanvas = document.createElement('canvas');
  tireCanvas.width = 512;
  tireCanvas.height = 512;
  const tCtx = tireCanvas.getContext('2d')!;
  tCtx.fillStyle = '#141519';
  tCtx.fillRect(0, 0, 512, 512);
  tCtx.strokeStyle = '#E10600';
  tCtx.lineWidth = 12;
  tCtx.beginPath();
  tCtx.arc(256, 256, 208, 0, Math.PI * 2);
  tCtx.stroke();
  tCtx.strokeStyle = 'rgba(255,255,255,0.42)';
  tCtx.lineWidth = 4;
  tCtx.setLineDash([40, 24]);
  tCtx.beginPath();
  tCtx.arc(256, 256, 178, 0, Math.PI * 2);
  tCtx.stroke();
  const tireSidewallMap = new THREE.CanvasTexture(tireCanvas);
  tireSidewallMap.colorSpace = THREE.SRGBColorSpace;
  tireSidewallMap.anisotropy = maxAnisotropy;

  // 11. Chequered Finish Line
  const chqCanvas = document.createElement('canvas');
  chqCanvas.width = 256;
  chqCanvas.height = 128;
  const cCtx = chqCanvas.getContext('2d')!;
  const sq = 32;
  for (let y = 0; y < 128; y += sq) {
    for (let x = 0; x < 256; x += sq) {
      cCtx.fillStyle = (x / sq + y / sq) % 2 === 0 ? '#FFFFFF' : '#111111';
      cCtx.fillRect(x, y, sq, sq);
    }
  }
  const chequeredMap = new THREE.CanvasTexture(chqCanvas);
  chequeredMap.colorSpace = THREE.SRGBColorSpace;
  chequeredMap.anisotropy = maxAnisotropy;

  // 12. Gantry Banner (Never mirrored!)
  const banCanvas = document.createElement('canvas');
  banCanvas.width = 1024;
  banCanvas.height = 192;
  const bnCtx = banCanvas.getContext('2d')!;
  bnCtx.fillStyle = '#0d0e14';
  bnCtx.fillRect(0, 0, 1024, 192);
  bnCtx.fillStyle = '#E10600';
  bnCtx.fillRect(0, 0, 1024, 18);
  bnCtx.fillRect(0, 174, 1024, 18);
  bnCtx.fillStyle = '#FFFFFF';
  bnCtx.font = 'italic 900 68px sans-serif';
  bnCtx.textAlign = 'center';
  bnCtx.textBaseline = 'middle';
  bnCtx.fillText('KART 2 CAFÉ  ·  THE VIRTUAL GRAND PRIX', 512, 98);
  const bannerMap = new THREE.CanvasTexture(banCanvas);
  bannerMap.colorSpace = THREE.SRGBColorSpace;
  bannerMap.anisotropy = maxAnisotropy;

  // 12B. Pit Stop Café Architectural Signage
  const cafeCanvas = document.createElement('canvas');
  cafeCanvas.width = 1024;
  cafeCanvas.height = 192;
  const cfCtx = cafeCanvas.getContext('2d')!;
  cfCtx.fillStyle = '#15151E';
  cfCtx.fillRect(0, 0, 1024, 192);
  cfCtx.fillStyle = '#E10600';
  cfCtx.fillRect(0, 0, 22, 192);
  cfCtx.fillRect(1002, 0, 22, 192);
  cfCtx.fillStyle = '#FFFFFF';
  cfCtx.font = 'italic 900 58px sans-serif';
  cfCtx.textAlign = 'center';
  cfCtx.textBaseline = 'middle';
  cfCtx.fillText('THE PIT STOP CAFÉ  ·  KART 2 CAFÉ', 512, 82);
  cfCtx.fillStyle = '#E10600';
  cfCtx.font = 'bold 26px sans-serif';
  cfCtx.fillText('RACE. REFUEL. REPEAT. · BENGALURU 500M CIRCUIT', 512, 140);
  const cafeSignMap = new THREE.CanvasTexture(cafeCanvas);
  cafeSignMap.colorSpace = THREE.SRGBColorSpace;
  cafeSignMap.anisotropy = maxAnisotropy;

  // 13. Crisp Trackside Sponsor Barrier Board
  const swCanvas = document.createElement('canvas');
  swCanvas.width = 512;
  swCanvas.height = 128;
  const swCtx = swCanvas.getContext('2d')!;
  swCtx.fillStyle = '#121318';
  swCtx.fillRect(0, 0, 512, 128);
  swCtx.fillStyle = '#E10600';
  swCtx.fillRect(0, 0, 512, 9);
  swCtx.fillRect(0, 119, 512, 9);
  swCtx.fillStyle = '#FFFFFF';
  swCtx.font = 'italic 900 42px sans-serif';
  swCtx.textAlign = 'center';
  swCtx.textBaseline = 'middle';
  swCtx.fillText('KART 2 CAFÉ', 256, 65);
  swCtx.fillStyle = '#E10600';
  swCtx.fillRect(14, 28, 12, 72);
  swCtx.fillRect(486, 28, 12, 72);
  const sponsorWallMap = new THREE.CanvasTexture(swCanvas);
  sponsorWallMap.wrapS = THREE.RepeatWrapping;
  sponsorWallMap.wrapT = THREE.RepeatWrapping;
  sponsorWallMap.repeat.set(64, 1);
  sponsorWallMap.colorSpace = THREE.SRGBColorSpace;
  sponsorWallMap.anisotropy = maxAnisotropy;

  // 13B. Realistic Galvanized Chain-Link Catch-Fence Mesh Texture
  const cfCanvas = document.createElement('canvas');
  cfCanvas.width = 128;
  cfCanvas.height = 128;
  const fncCtx = cfCanvas.getContext('2d')!;
  fncCtx.clearRect(0, 0, 128, 128);
  fncCtx.strokeStyle = '#c4c9d4';
  fncCtx.lineWidth = 3;
  for (let i = -128; i < 256; i += 16) {
    fncCtx.beginPath();
    fncCtx.moveTo(i, 0);
    fncCtx.lineTo(i + 128, 128);
    fncCtx.stroke();

    fncCtx.beginPath();
    fncCtx.moveTo(i, 128);
    fncCtx.lineTo(i + 128, 0);
    fncCtx.stroke();
  }
  const catchFenceAlphaMap = new THREE.CanvasTexture(cfCanvas);
  catchFenceAlphaMap.wrapS = THREE.RepeatWrapping;
  catchFenceAlphaMap.wrapT = THREE.RepeatWrapping;
  catchFenceAlphaMap.repeat.set(140, 2);
  catchFenceAlphaMap.colorSpace = THREE.SRGBColorSpace;
  catchFenceAlphaMap.anisotropy = maxAnisotropy;

  // 13C. Pit Garage Concrete Slab Floor Texture + Normal Map
  const concSize = Math.round(512 * resMul);
  const concCanvas = document.createElement('canvas');
  concCanvas.width = concSize;
  concCanvas.height = concSize;
  const cnCtx = concCanvas.getContext('2d')!;
  cnCtx.fillStyle = '#252830';
  cnCtx.fillRect(0, 0, concSize, concSize);
  const concHeights = new Float32Array(concSize * concSize);
  for (let i = 0; i < concHeights.length; i++) concHeights[i] = (Math.random() - 0.5) * 0.4;
  const concImg = cnCtx.getImageData(0, 0, concSize, concSize);
  const concPx = concImg.data;
  const concSpecks = Math.round(4500 * resMul);
  for (let i = 0; i < concSpecks; i++) {
    const px = (Math.random() * concSize) | 0;
    const py = (Math.random() * concSize) | 0;
    const shade = 28 + ((Math.random() * 24) | 0);
    for (let dy = 0; dy < 4 && py + dy < concSize; dy++) {
      for (let dx = 0; dx < 4 && px + dx < concSize; dx++) {
        const o = ((py + dy) * concSize + (px + dx)) * 4;
        concPx[o] = shade;
        concPx[o + 1] = shade + 2;
        concPx[o + 2] = shade + 5;
        concPx[o + 3] = 255;
      }
    }
  }
  cnCtx.putImageData(concImg, 0, 0);
  // Subtle concrete tile expansion seams
  cnCtx.strokeStyle = 'rgba(12,13,18,0.65)';
  cnCtx.lineWidth = 2;
  const step = concSize / 2;
  for (let g = 0; g <= concSize; g += step) {
    cnCtx.beginPath();
    cnCtx.moveTo(g, 0);
    cnCtx.lineTo(g, concSize);
    cnCtx.stroke();
    cnCtx.beginPath();
    cnCtx.moveTo(0, g);
    cnCtx.lineTo(concSize, g);
    cnCtx.stroke();
  }
  const pitConcreteMap = new THREE.CanvasTexture(concCanvas);
  pitConcreteMap.wrapS = THREE.RepeatWrapping;
  pitConcreteMap.wrapT = THREE.RepeatWrapping;
  pitConcreteMap.repeat.set(6, 6);
  pitConcreteMap.colorSpace = THREE.SRGBColorSpace;
  pitConcreteMap.anisotropy = maxAnisotropy;
  const pitConcreteNormalMap = buildNormalMapFromHeight(concHeights, concSize, concSize, 1.4, 6, 6, maxAnisotropy);

  // 14. Motorsport Painted Runoff Aprons
  const roCanvas = document.createElement('canvas');
  roCanvas.width = 256;
  roCanvas.height = 512;
  const roCtx = roCanvas.getContext('2d')!;
  roCtx.fillStyle = '#24272d';
  roCtx.fillRect(0, 0, 256, 512);
  roCtx.fillStyle = '#991610';
  roCtx.fillRect(0, 0, 74, 512);
  roCtx.fillStyle = '#24272d';
  roCtx.fillRect(74, 0, 32, 512);
  roCtx.fillStyle = '#991610';
  roCtx.fillRect(106, 0, 56, 512);
  roCtx.fillStyle = '#24272d';
  roCtx.fillRect(162, 0, 94, 512);
  const roImg = roCtx.getImageData(0, 0, 256, 512);
  const roPx = roImg.data;
  for (let i = 0; i < 8000; i++) {
    const px = (Math.random() * 256) | 0;
    const py = (Math.random() * 512) | 0;
    const dark = Math.random() > 0.45;
    for (let dy = 0; dy < 2 && py + dy < 512; dy++) {
      for (let dx = 0; dx < 2 && px + dx < 256; dx++) {
        const o = ((py + dy) * 256 + (px + dx)) * 4;
        if (dark) {
          roPx[o] = (roPx[o] * 0.8 + 2.4) | 0;
          roPx[o + 1] = (roPx[o + 1] * 0.8 + 2.4) | 0;
          roPx[o + 2] = (roPx[o + 2] * 0.8 + 3.0) | 0;
        } else {
          roPx[o] = Math.min(255, (roPx[o] * 0.93 + 14.7) | 0);
          roPx[o + 1] = Math.min(255, (roPx[o + 1] * 0.93 + 14.7) | 0);
          roPx[o + 2] = Math.min(255, (roPx[o + 2] * 0.93 + 14.7) | 0);
        }
      }
    }
  }
  roCtx.putImageData(roImg, 0, 0);
  const runoffStripeMap = new THREE.CanvasTexture(roCanvas);
  runoffStripeMap.wrapS = THREE.RepeatWrapping;
  runoffStripeMap.wrapT = THREE.RepeatWrapping;
  runoffStripeMap.repeat.set(1, 32);
  runoffStripeMap.colorSpace = THREE.SRGBColorSpace;
  runoffStripeMap.anisotropy = maxAnisotropy;

  // 15. Braking Marker Boards
  const makeBoard = (label: string) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const x = c.getContext('2d')!;
    x.fillStyle = '#FFFFFF';
    x.fillRect(0, 0, 256, 128);
    x.strokeStyle = '#E10600';
    x.lineWidth = 14;
    x.strokeRect(7, 7, 242, 114);
    x.fillStyle = '#111111';
    x.font = '900 72px sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(label, 128, 66);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAnisotropy;
    return t;
  };
  const brakingSign100Map = makeBoard('100');
  const brakingSign50Map = makeBoard('50');

  // 16. Contact Shadow
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 128;
  shCanvas.height = 128;
  const sCtx = shCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(64, 64, 10, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,0.9)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.45)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadowMap = new THREE.CanvasTexture(shCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;

  // 17. Track Sector Chevron Strip
  const bpCanvas = document.createElement('canvas');
  bpCanvas.width = 256;
  bpCanvas.height = 512;
  const bpCtx = bpCanvas.getContext('2d')!;
  bpCtx.fillStyle = '#14151c';
  bpCtx.fillRect(0, 0, 256, 512);
  bpCtx.strokeStyle = '#E10600';
  bpCtx.lineWidth = 22;
  for (let y = 70; y < 480; y += 130) {
    bpCtx.beginPath();
    bpCtx.moveTo(36, y + 60);
    bpCtx.lineTo(128, y);
    bpCtx.lineTo(220, y + 60);
    bpCtx.stroke();
  }
  const boostPadMap = new THREE.CanvasTexture(bpCanvas);
  boostPadMap.colorSpace = THREE.SRGBColorSpace;
  boostPadMap.anisotropy = maxAnisotropy;

  // 18. Particle Sprite
  const smCanvas = document.createElement('canvas');
  smCanvas.width = 64;
  smCanvas.height = 64;
  const smCtx = smCanvas.getContext('2d')!;
  const smGrad = smCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  smGrad.addColorStop(0, 'rgba(255,255,255,1)');
  smGrad.addColorStop(0.45, 'rgba(255,255,255,0.65)');
  smGrad.addColorStop(1, 'rgba(255,255,255,0)');
  smCtx.fillStyle = smGrad;
  smCtx.fillRect(0, 0, 64, 64);
  const smokeParticleMap = new THREE.CanvasTexture(smCanvas);
  smokeParticleMap.colorSpace = THREE.SRGBColorSpace;

  return {
    asphaltMap,
    asphaltNormalMap,
    asphaltRoughnessMap,
    kerbMap,
    kerbNormalMap,
    grassMap,
    grassNormalMap,
    grassBladeMap,
    foliageMap,
    palmFrondMap,
    barkMap,
    gravelMap,
    gravelNormalMap,
    carbonMap,
    carbonNormalMap,
    bumperNormalMap,
    tireSidewallMap,
    chequeredMap,
    bannerMap,
    cafeSignMap,
    sponsorWallMap,
    catchFenceAlphaMap,
    pitConcreteMap,
    pitConcreteNormalMap,
    runoffStripeMap,
    brakingSign100Map,
    brakingSign50Map,
    contactShadowMap,
    boostPadMap,
    smokeParticleMap,
    dispose: () => {
      asphaltMap.dispose();
      asphaltNormalMap.dispose();
      asphaltRoughnessMap.dispose();
      kerbMap.dispose();
      kerbNormalMap.dispose();
      grassMap.dispose();
      grassNormalMap.dispose();
      grassBladeMap.dispose();
      foliageMap.dispose();
      palmFrondMap.dispose();
      barkMap.dispose();
      gravelMap.dispose();
      gravelNormalMap.dispose();
      carbonMap.dispose();
      carbonNormalMap.dispose();
      bumperNormalMap.dispose();
      tireSidewallMap.dispose();
      chequeredMap.dispose();
      bannerMap.dispose();
      cafeSignMap.dispose();
      sponsorWallMap.dispose();
      catchFenceAlphaMap.dispose();
      pitConcreteMap.dispose();
      pitConcreteNormalMap.dispose();
      runoffStripeMap.dispose();
      brakingSign100Map.dispose();
      brakingSign50Map.dispose();
      contactShadowMap.dispose();
      boostPadMap.dispose();
      smokeParticleMap.dispose();
    }
  };
}

export function createKartDecalTexture(
  numberLabel: string,
  primaryHex: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F7F8FA';
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = primaryHex;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(225, 0);
  ctx.lineTo(65, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(512, 0);
  ctx.lineTo(305, 0);
  ctx.lineTo(445, 512);
  ctx.lineTo(512, 512);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(56, 420);
  ctx.lineTo(256, 330);
  ctx.lineTo(456, 420);
  ctx.lineTo(456, 474);
  ctx.lineTo(256, 388);
  ctx.lineTo(56, 474);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(256, 200, 128, 112, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = accentHex;
  ctx.stroke();

  ctx.fillStyle = '#111111';
  ctx.font = '900 156px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(numberLabel, 256, 206);

  ctx.fillStyle = primaryHex;
  ctx.font = 'italic 900 32px sans-serif';
  ctx.fillText('KART 2 CAFÉ', 256, 46);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSidepodDecalTexture(
  primaryHex: string,
  accentHex: string,
  subtitle: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F7F8FA';
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = primaryHex;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(300, 0);
  ctx.lineTo(148, 256);
  ctx.lineTo(0, 256);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(265, 0);
  ctx.lineTo(328, 0);
  ctx.lineTo(176, 256);
  ctx.lineTo(114, 256);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#14151a';
  ctx.fillRect(0, 212, 512, 44);

  ctx.fillStyle = '#111111';
  ctx.font = 'italic 900 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KART 2 CAFÉ', 342, 114);

  ctx.fillStyle = primaryHex;
  ctx.font = 'italic 800 22px sans-serif';
  ctx.fillText(subtitle, 342, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}
