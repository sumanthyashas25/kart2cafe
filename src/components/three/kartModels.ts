import * as THREE from 'three';
import { KartCategory } from '../../types';
import {
  createKartDecalTexture,
  createSidepodDecalTexture,
  ProceduralTrackTextures
} from './kartTextures';

export interface DriverRig {
  root: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmGroup: THREE.Group;
  rightArmGroup: THREE.Group;
}

export interface DetailedKartRig {
  kartGroup: THREE.Group;
  chassisGroup: THREE.Group;
  engineGroup: THREE.Group;
  wheels: THREE.Group[];
  frontPivots: THREE.Group[];
  steeringWheel: THREE.Group;
  throttlePedal: THREE.Mesh;
  brakePedal: THREE.Mesh;
  rearBrakeLightMat: THREE.MeshStandardMaterial;
  exhaustFlameMesh: THREE.Mesh;
  driver: DriverRig | null;
  disposeTextures: () => void;
}

export interface KartBuildOptions {
  kartClass: KartCategory;
  kartNumber: string;
  primaryHex: string;
  accentHex: string;
  textures: ProceduralTrackTextures;
  maxAnisotropy: number;
  includeDriver?: boolean;
  simplifiedDriver?: boolean;
  lowDetail?: boolean;
  isGhost?: boolean;
}

interface SharedKartGeometrySet {
  floorGeo: THREE.BoxGeometry;
  railGeo: THREE.CylinderGeometry;
  crossGeo: THREE.CylinderGeometry;
  bumperGeo: THREE.ExtrudeGeometry;
  nassauGeo: THREE.ExtrudeGeometry;
  sidepodGeo: THREE.ExtrudeGeometry;
  tireFrontGeo: THREE.CylinderGeometry;
  tireRearGeo: THREE.CylinderGeometry;
  rimFrontGeo: THREE.CylinderGeometry;
  rimRearGeo: THREE.CylinderGeometry;
  sideDiskFrontGeo: THREE.CircleGeometry;
  sideDiskRearGeo: THREE.CircleGeometry;
}

const SHARED_KART_GEO_CACHE = new Map<string, SharedKartGeometrySet>();

function getSharedKartGeometries(
  kartClass: KartCategory,
  widthMul: number,
  lengthMul: number,
  lowDetail: boolean
): SharedKartGeometrySet {
  const key = `${kartClass}_${lowDetail ? 'lod1' : 'lod0'}`;
  const existing = SHARED_KART_GEO_CACHE.get(key);
  if (existing) return existing;

  const floorGeo = new THREE.BoxGeometry(1.12 * widthMul, 0.048, 2.20 * lengthMul);
  const railGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.98 * lengthMul, lowDetail ? 6 : 10);
  railGeo.rotateX(Math.PI / 2);
  const crossGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.92 * widthMul, lowDetail ? 6 : 10);
  crossGeo.rotateZ(Math.PI / 2);

  const bw = 0.98 * widthMul;
  const bf = 1.44 * lengthMul;
  const br = -1.26 * lengthMul;
  const bumperShape = new THREE.Shape();
  bumperShape.moveTo(-0.56 * widthMul, br);
  bumperShape.lineTo(0.56 * widthMul, br);
  bumperShape.quadraticCurveTo(bw, br, bw, -0.80 * lengthMul);
  bumperShape.lineTo(bw, 0.90 * lengthMul);
  bumperShape.quadraticCurveTo(bw, bf, 0.44 * widthMul, bf);
  bumperShape.lineTo(-0.44 * widthMul, bf);
  bumperShape.quadraticCurveTo(-bw, bf, -bw, 0.90 * lengthMul);
  bumperShape.lineTo(-bw, -0.80 * lengthMul);
  bumperShape.quadraticCurveTo(-bw, br, -0.56 * widthMul, br);

  const bumperHole = new THREE.Path();
  const ibw = 0.88 * widthMul;
  const ibf = 1.35 * lengthMul;
  const ibr = -1.16 * lengthMul;
  bumperHole.moveTo(-0.50 * widthMul, ibr);
  bumperHole.lineTo(0.50 * widthMul, ibr);
  bumperHole.quadraticCurveTo(ibw, ibr, ibw, -0.76 * lengthMul);
  bumperHole.lineTo(ibw, 0.86 * lengthMul);
  bumperHole.quadraticCurveTo(ibw, ibf, 0.39 * widthMul, ibf);
  bumperHole.lineTo(-0.39 * widthMul, ibf);
  bumperHole.quadraticCurveTo(-ibw, ibf, -ibw, 0.86 * lengthMul);
  bumperHole.lineTo(-ibw, -0.76 * lengthMul);
  bumperHole.quadraticCurveTo(-ibw, ibr, -0.50 * widthMul, ibr);
  bumperShape.holes.push(bumperHole);

  const bumperGeo = new THREE.ExtrudeGeometry(bumperShape, {
    depth: 0.25,
    bevelEnabled: !lowDetail,
    bevelThickness: 0.022,
    bevelSize: 0.016,
    bevelSegments: lowDetail ? 1 : 3,
    curveSegments: lowDetail ? 5 : 10
  });
  bumperGeo.rotateX(Math.PI / 2);

  const noseShape = new THREE.Shape();
  noseShape.moveTo(-0.27, 0);
  noseShape.lineTo(0.27, 0);
  noseShape.lineTo(0.18, 0.72);
  noseShape.lineTo(-0.18, 0.72);
  noseShape.closePath();
  const nassauGeo = new THREE.ExtrudeGeometry(noseShape, {
    depth: 0.075,
    bevelEnabled: !lowDetail,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: lowDetail ? 1 : 3
  });
  nassauGeo.rotateX(-Math.PI / 2 + 0.56);

  const sidepodShape = new THREE.Shape();
  sidepodShape.moveTo(0, 0);
  sidepodShape.lineTo(0.94 * lengthMul, 0);
  sidepodShape.lineTo(0.90 * lengthMul, 0.24);
  sidepodShape.lineTo(0.20 * lengthMul, 0.29);
  sidepodShape.lineTo(0, 0.16);
  sidepodShape.closePath();
  const sidepodGeo = new THREE.ExtrudeGeometry(sidepodShape, {
    depth: 0.20,
    bevelEnabled: !lowDetail,
    bevelThickness: 0.026,
    bevelSize: 0.020,
    bevelSegments: lowDetail ? 1 : 3
  });
  sidepodGeo.rotateY(Math.PI / 2);

  const segs = lowDetail ? 16 : 28;
  const tireFrontGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.21, segs);
  tireFrontGeo.rotateZ(Math.PI / 2);
  const tireRearGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.30, segs);
  tireRearGeo.rotateZ(Math.PI / 2);
  const rimFrontGeo = new THREE.CylinderGeometry(0.23 * 0.54, 0.23 * 0.54, 0.224, lowDetail ? 12 : 18);
  rimFrontGeo.rotateZ(Math.PI / 2);
  const rimRearGeo = new THREE.CylinderGeometry(0.25 * 0.54, 0.25 * 0.54, 0.314, lowDetail ? 12 : 18);
  rimRearGeo.rotateZ(Math.PI / 2);
  const sideDiskFrontGeo = new THREE.CircleGeometry(0.23 * 0.98, lowDetail ? 14 : 24);
  const sideDiskRearGeo = new THREE.CircleGeometry(0.25 * 0.98, lowDetail ? 14 : 24);

  const set: SharedKartGeometrySet = {
    floorGeo,
    railGeo,
    crossGeo,
    bumperGeo,
    nassauGeo,
    sidepodGeo,
    tireFrontGeo,
    tireRearGeo,
    rimFrontGeo,
    rimRearGeo,
    sideDiskFrontGeo,
    sideDiskRearGeo
  };
  Object.values(set).forEach((geo) => {
    geo.userData.shared = true;
  });
  SHARED_KART_GEO_CACHE.set(key, set);
  return set;
}

/**
 * Builds an articulated seated racing driver (or simplified LOD driver for low graphics).
 */
function buildDriverFigure(
  suitColorHex: string,
  helmetAccentHex: string,
  xOffset: number,
  scaleFactor: number,
  simplified: boolean,
  isChildPassenger = false,
  isGhost = false
): DriverRig {
  const root = new THREE.Group();
  root.position.set(xOffset, 0, 0);
  root.scale.setScalar(scaleFactor);

  const matOpts = isGhost
    ? { transparent: true, opacity: 0.34, depthWrite: false }
    : {};

  const suitMat = new THREE.MeshStandardMaterial({
    color: 0x16171e,
    roughness: 0.72,
    metalness: 0.04,
    ...matOpts
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(suitColorHex),
    roughness: 0.38,
    metalness: 0.14,
    clearcoat: isGhost ? 0 : 0.4,
    ...matOpts
  });
  const gloveShoeMat = new THREE.MeshStandardMaterial({
    color: 0x20222a,
    roughness: 0.85,
    ...matOpts
  });
  const helmetMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f4f6,
    roughness: 0.14,
    metalness: 0.14,
    clearcoat: isGhost ? 0 : 1.0,
    clearcoatRoughness: 0.05,
    ...matOpts
  });
  const helmetStripeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(helmetAccentHex),
    roughness: 0.18,
    metalness: 0.22,
    clearcoat: isGhost ? 0 : 0.9,
    ...matOpts
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1326,
    roughness: 0.05,
    metalness: 0.94,
    iridescence: isGhost ? 0 : 0.85,
    clearcoat: isGhost ? 0 : 1.0,
    ...matOpts
  });

  // Seated Legs & Racing Boots reaching forward onto pedals
  const thighGeo = new THREE.CylinderGeometry(0.088, 0.075, 0.42, simplified ? 7 : 10);
  thighGeo.rotateX(Math.PI / 2 - 0.14);
  const calfGeo = new THREE.CylinderGeometry(0.068, 0.052, 0.44, simplified ? 7 : 10);
  calfGeo.rotateX(Math.PI / 2 + 0.12);

  [-0.14, 0.14].forEach((lx) => {
    const thigh = new THREE.Mesh(thighGeo, suitMat);
    thigh.position.set(lx, 0.33, 0.08);
    const calf = new THREE.Mesh(calfGeo, suitMat);
    calf.position.set(lx * 1.04, 0.30, 0.48);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.22), accentMat);
    shoe.position.set(lx * 1.04, 0.26, 0.74);
    shoe.rotation.x = -0.35;
    root.add(thigh, calf, shoe);
  });

  // Articulated Torso Group (subtly leans in corners + braking/accel pitch)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.35, -0.14);
  root.add(torsoGroup);

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.45, 0.22),
    suitMat
  );
  torso.position.set(0, 0.22, -0.02);
  torso.rotation.x = -0.16;
  torso.castShadow = !simplified && !isGhost;
  torsoGroup.add(torso);

  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.40, 0.23), accentMat);
  chestStripe.position.set(0, 0.22, -0.02);
  chestStripe.rotation.x = -0.16;
  torsoGroup.add(chestStripe);

  // Neck brace collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.036, 8, 16), gloveShoeMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.46, -0.05);
  torsoGroup.add(collar);

  // Articulated Left & Right Arms reaching toward wheel grip (or passenger grab handle on Twin Kart)
  const makeArm = (side: -1 | 1) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.21, 0.40, -0.05);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.088, simplified ? 8 : 12, 10), accentMat);
    armGroup.add(shoulder);

    const reachZ = isChildPassenger ? 0.34 : 0.44;
    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.040, reachZ, simplified ? 7 : 10),
      accentMat
    );
    upperArm.rotation.x = 1.32;
    upperArm.rotation.z = side * 0.14;
    upperArm.position.set(-side * 0.03, -0.02, reachZ * 0.5);
    armGroup.add(upperArm);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.050, 8, 8), gloveShoeMat);
    glove.position.set(-side * 0.06, -0.04, reachZ);
    armGroup.add(glove);

    torsoGroup.add(armGroup);
    return armGroup;
  };

  const leftArmGroup = makeArm(-1);
  const rightArmGroup = makeArm(1);

  // Articulated Helmet Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.50, -0.06);
  torsoGroup.add(headGroup);

  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.182, simplified ? 12 : 24, simplified ? 10 : 20),
    helmetMat
  );
  shell.scale.set(0.92, 1.0, 1.12);
  shell.position.set(0, 0.16, 0);
  shell.castShadow = !isGhost;
  headGroup.add(shell);

  // Chin guard bevel
  const chin = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.09, 14, 1, false, -Math.PI * 0.4, Math.PI * 0.8), helmetMat);
  chin.position.set(0, 0.07, 0.05);
  headGroup.add(chin);

  // Iridium Visor
  const visor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.184, 0.184, 0.088, simplified ? 10 : 20, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
    visorMat
  );
  visor.position.set(0, 0.165, 0.022);
  headGroup.add(visor);

  if (!simplified) {
    const topStripe = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.23, 0.34), helmetStripeMat);
    topStripe.position.set(0, 0.21, -0.01);
    const aeroSpoiler = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.036, 0.10), helmetStripeMat);
    aeroSpoiler.position.set(0, 0.24, -0.17);
    aeroSpoiler.rotation.x = 0.28;
    headGroup.add(topStripe, aeroSpoiler);
  }

  return { root, torsoGroup, headGroup, leftArmGroup, rightArmGroup };
}

/**
 * Builds realistic multi-part procedural Go-Kart models for:
 *  - Raptor Kart (7 BHP Adult Solo)
 *  - Kid Kart (6 BHP Junior Solo, compact 0.84 scale chassis)
 *  - Twin Kart (7 BHP Dual Tandem Adult + Child)
 */
export function buildHighDetailKart(opts: KartBuildOptions): DetailedKartRig {
  const {
    kartClass,
    kartNumber,
    primaryHex,
    accentHex,
    textures,
    maxAnisotropy,
    includeDriver = true,
    simplifiedDriver = false,
    lowDetail = false,
    isGhost = false
  } = opts;

  const isKid = kartClass === 'kid';
  const isTwin = kartClass === 'twin';

  const kartGroup = new THREE.Group();
  const chassisGroup = new THREE.Group();
  kartGroup.add(chassisGroup);

  const widthMul = isTwin ? 1.36 : isKid ? 0.88 : 1.0;
  const lengthMul = isKid ? 0.86 : isTwin ? 1.06 : 1.0;
  const sharedGeo = getSharedKartGeometries(kartClass, widthMul, lengthMul, lowDetail);

  const subtitle = isKid ? 'KID KART · 6 BHP' : isTwin ? 'TWIN TANDEM · 7 BHP' : 'RAPTOR PRO · 7 BHP';
  const noseDecal = createKartDecalTexture(kartNumber, primaryHex, accentHex, maxAnisotropy);
  const sideDecal = createSidepodDecalTexture(primaryHex, accentHex, subtitle, maxAnisotropy);

  const ghostOpts = isGhost
    ? { transparent: true, opacity: 0.34, depthWrite: false }
    : {};

  const bodyPaintMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: noseDecal,
    roughness: 0.2,
    metalness: 0.14,
    clearcoat: isGhost ? 0 : 1.0,
    clearcoatRoughness: 0.06,
    ...ghostOpts
  });

  const sidepodMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: sideDecal,
    roughness: 0.22,
    metalness: 0.15,
    clearcoat: isGhost ? 0 : 1.0,
    clearcoatRoughness: 0.07,
    ...ghostOpts
  });

  const redPaintMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(primaryHex),
    roughness: 0.22,
    metalness: 0.24,
    clearcoat: isGhost ? 0 : 1.0,
    clearcoatRoughness: 0.08,
    ...ghostOpts
  });

  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.carbonMap,
    normalMap: textures.carbonNormalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.36,
    metalness: 0.2,
    clearcoat: isGhost ? 0 : 0.72,
    clearcoatRoughness: 0.18,
    ...ghostOpts
  });

  const bumperMat = new THREE.MeshStandardMaterial({
    color: 0x16171c,
    normalMap: textures.bumperNormalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.58,
    metalness: 0.1,
    ...ghostOpts
  });

  const chassisTubeMat = new THREE.MeshStandardMaterial({
    color: 0x242730,
    roughness: 0.28,
    metalness: 0.84,
    ...ghostOpts
  });

  const seatMat = new THREE.MeshPhysicalMaterial({
    color: 0x121318,
    roughness: 0.34,
    metalness: 0.06,
    clearcoat: isGhost ? 0 : 0.45,
    clearcoatRoughness: 0.22,
    ...ghostOpts
  });

  const padMat = new THREE.MeshStandardMaterial({
    color: 0x1e2026,
    normalMap: textures.bumperNormalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.84,
    metalness: 0.02,
    ...ghostOpts
  });

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6eaf2,
    roughness: 0.15,
    metalness: 0.94,
    anisotropy: 0.7,
    clearcoat: isGhost ? 0 : 0.35,
    ...ghostOpts
  });

  const goldAlloyMat = new THREE.MeshStandardMaterial({
    color: 0xd4a438,
    roughness: 0.24,
    metalness: 0.92,
    ...ghostOpts
  });

  const fuelTankMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0ede3,
    roughness: 0.36,
    metalness: 0.02,
    clearcoat: isGhost ? 0 : 0.3,
    ...ghostOpts
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x15161a,
    roughness: 0.86,
    metalness: 0.04,
    ...ghostOpts
  });

  const sidewallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.tireSidewallMap,
    roughness: 0.82,
    metalness: 0.04,
    ...ghostOpts
  });

  const rearBrakeLightMat = new THREE.MeshStandardMaterial({
    color: 0xff1e00,
    emissive: 0xe10600,
    emissiveIntensity: 1.5,
    roughness: 0.18,
    ...ghostOpts
  });

  // 1. Carbon Floor Pan + Tubular Chromoly Frame Rails + Crossmembers
  const floorTray = new THREE.Mesh(sharedGeo.floorGeo, carbonMat);
  floorTray.position.set(0, 0.15, 0.02 * lengthMul);
  floorTray.castShadow = !isGhost && !lowDetail;
  floorTray.receiveShadow = !isGhost;
  chassisGroup.add(floorTray);

  [-0.44 * widthMul, 0.44 * widthMul].forEach((rx) => {
    const rail = new THREE.Mesh(sharedGeo.railGeo, redPaintMat);
    rail.position.set(rx, 0.185, -0.02);
    chassisGroup.add(rail);
  });

  if (!lowDetail) {
    [-0.55 * lengthMul, 0.25 * lengthMul, 0.78 * lengthMul].forEach((cz) => {
      const cross = new THREE.Mesh(sharedGeo.crossGeo, redPaintMat);
      cross.position.set(0, 0.185, cz);
      chassisGroup.add(cross);
    });

    [-0.28 * widthMul, 0, 0.28 * widthMul].forEach((dx) => {
      const strake = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.08, 0.34), carbonMat);
      strake.position.set(dx, 0.13, -1.04 * lengthMul);
      chassisGroup.add(strake);
    });
  }

  // 2. Anodized Pedals & Linkage Rods
  const driverXOffset = isTwin ? -0.34 : 0;
  const pedalZ = 0.85 * lengthMul;
  const pedalGeo = new THREE.BoxGeometry(0.075, 0.17, 0.022);
  const throttlePedal = new THREE.Mesh(pedalGeo, chromeMat);
  throttlePedal.position.set(driverXOffset + 0.15, 0.28, pedalZ);
  throttlePedal.rotation.x = -0.35;

  const brakePedal = new THREE.Mesh(pedalGeo, redPaintMat);
  brakePedal.position.set(driverXOffset - 0.15, 0.28, pedalZ);
  brakePedal.rotation.x = -0.35;
  if (!lowDetail) {
    chassisGroup.add(throttlePedal, brakePedal);
    const tieRodGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.66 * widthMul, 8);
    tieRodGeo.rotateZ(Math.PI / 2);
    const tieRodL = new THREE.Mesh(tieRodGeo, chromeMat);
    tieRodL.position.set(-0.34 * widthMul, 0.235, 0.75 * lengthMul);
    const tieRodR = new THREE.Mesh(tieRodGeo, chromeMat);
    tieRodR.position.set(0.34 * widthMul, 0.235, 0.75 * lengthMul);
    chassisGroup.add(tieRodL, tieRodR);
  }

  // 3. 360-Degree Heavy-Duty HDPE Impact Bumper (shared geometry)
  const bf = 1.44 * lengthMul;
  const br = -1.26 * lengthMul;
  const bumperMesh = new THREE.Mesh(sharedGeo.bumperGeo, bumperMat);
  bumperMesh.position.set(0, 0.35, 0);
  bumperMesh.castShadow = !isGhost;
  bumperMesh.receiveShadow = !isGhost;
  chassisGroup.add(bumperMesh);

  if (!lowDetail) {
    const boltGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.032, 6);
    boltGeo.rotateX(Math.PI / 2);
    [-0.42 * widthMul, 0, 0.42 * widthMul].forEach((bx) => {
      const bFront = new THREE.Mesh(boltGeo, chromeMat);
      bFront.position.set(bx, 0.22, bf + 0.01);
      const bRear = new THREE.Mesh(boltGeo, chromeMat);
      bRear.position.set(bx, 0.22, br - 0.01);
      chassisGroup.add(bFront, bRear);
    });
  }

  // 4. Aerodynamic Front Fairing + Lower Splitter + Sloped Nassau Number Plate
  const frontFairing = new THREE.Mesh(
    new THREE.BoxGeometry(1.40 * widthMul, 0.125, 0.40 * lengthMul),
    sidepodMat
  );
  frontFairing.position.set(0, 0.32, 1.10 * lengthMul);
  frontFairing.rotation.x = 0.16;
  frontFairing.castShadow = !isGhost && !lowDetail;
  chassisGroup.add(frontFairing);

  if (!lowDetail) {
    const frontSplitter = new THREE.Mesh(new THREE.BoxGeometry(1.48 * widthMul, 0.038, 0.25), carbonMat);
    frontSplitter.position.set(0, 0.215, 1.22 * lengthMul);
    chassisGroup.add(frontSplitter);
  }

  const nassauPlate = new THREE.Mesh(sharedGeo.nassauGeo, bodyPaintMat);
  nassauPlate.position.set(driverXOffset, 0.44, 0.92 * lengthMul);
  nassauPlate.castShadow = !isGhost && !lowDetail;
  chassisGroup.add(nassauPlate);

  // 5. Dual Chrome Steering Columns + Motorsport Steering Wheel
  if (!lowDetail) {
    const strutGeo = new THREE.CylinderGeometry(0.017, 0.020, 0.62, 8);
    const strutL = new THREE.Mesh(strutGeo, chromeMat);
    strutL.position.set(driverXOffset - 0.12, 0.53, 0.54 * lengthMul);
    strutL.rotation.set(-0.46, 0, -0.18);
    const strutR = new THREE.Mesh(strutGeo, chromeMat);
    strutR.position.set(driverXOffset + 0.12, 0.53, 0.54 * lengthMul);
    strutR.rotation.set(-0.46, 0, 0.18);
    chassisGroup.add(strutL, strutR);
  }

  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(driverXOffset, 0.75, 0.35 * lengthMul);
  steeringWheel.rotation.x = -0.35;
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.025, 8, lowDetail ? 16 : 28), padMat);
  steeringWheel.add(wheelRim);
  if (!lowDetail) {
    const topStripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.052, 0.052), redPaintMat);
    topStripe.position.set(0, 0.155, 0);
    const wheelSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.042, 0.024), carbonMat);
    const wheelCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.032, 12), redPaintMat);
    wheelCenter.rotation.x = Math.PI / 2;
    steeringWheel.add(topStripe, wheelSpoke, wheelCenter);
  }
  chassisGroup.add(steeringWheel);

  if (isTwin) {
    const grabBar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 16, Math.PI), chromeMat);
    grabBar.position.set(0.36, 0.68, 0.38);
    grabBar.rotation.x = -0.45;
    chassisGroup.add(grabBar);
  }

  // 6. Sculpted Beveled Sidepods (shared geometry)
  const sidepodL = new THREE.Mesh(sharedGeo.sidepodGeo, sidepodMat);
  sidepodL.position.set(-0.88 * widthMul, 0.24, 0.46 * lengthMul);
  sidepodL.castShadow = !isGhost && !lowDetail;
  const sidepodR = new THREE.Mesh(sharedGeo.sidepodGeo, sidepodMat);
  sidepodR.position.set(0.68 * widthMul, 0.24, 0.46 * lengthMul);
  sidepodR.castShadow = !isGhost && !lowDetail;
  chassisGroup.add(sidepodL, sidepodR);

  // 7. Bucket Seats + Roll Hoop(s) + Harnesses
  const addSeatAssembly = (sx: number, isJunior: boolean) => {
    const sScale = isJunior ? 0.85 : 1.0;
    const seatPan = new THREE.Mesh(new THREE.BoxGeometry(0.44 * sScale, 0.075, 0.42), seatMat);
    seatPan.position.set(sx, 0.25, -0.08);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.44 * sScale, 0.54 * sScale, 0.085), seatMat);
    seatBack.position.set(sx, 0.52, -0.32);
    seatBack.rotation.x = -0.25;
    seatBack.castShadow = !isGhost;
    const bolsterL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.38 * sScale, 0.20), carbonMat);
    bolsterL.position.set(sx - 0.23 * sScale, 0.43, -0.18);
    const bolsterR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.38 * sScale, 0.20), carbonMat);
    bolsterR.position.set(sx + 0.23 * sScale, 0.43, -0.18);
    chassisGroup.add(seatPan, seatBack, bolsterL, bolsterR);

    const hoopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx - 0.26 * sScale, 0.32, -0.44),
      new THREE.Vector3(sx - 0.23 * sScale, 1.12 * sScale, -0.48),
      new THREE.Vector3(sx - 0.13 * sScale, 1.38 * sScale, -0.48),
      new THREE.Vector3(sx + 0.13 * sScale, 1.38 * sScale, -0.48),
      new THREE.Vector3(sx + 0.23 * sScale, 1.12 * sScale, -0.48),
      new THREE.Vector3(sx + 0.26 * sScale, 0.32, -0.44)
    ]);
    const hoopMesh = new THREE.Mesh(new THREE.TubeGeometry(hoopCurve, 28, 0.032, 12, false), chassisTubeMat);
    hoopMesh.castShadow = !isGhost;
    chassisGroup.add(hoopMesh);

    const headrestGeo = new THREE.BoxGeometry(0.13 * sScale, 0.28 * sScale, 0.07);
    const hrLeft = new THREE.Mesh(headrestGeo, padMat);
    hrLeft.position.set(sx - 0.085 * sScale, 0.96 * sScale, -0.44);
    const hrRight = new THREE.Mesh(headrestGeo, padMat);
    hrRight.position.set(sx + 0.085 * sScale, 0.96 * sScale, -0.44);
    chassisGroup.add(hrLeft, hrRight);

    const beltGeo = new THREE.BoxGeometry(0.05, 0.32 * sScale, 0.018);
    const beltL = new THREE.Mesh(beltGeo, redPaintMat);
    beltL.position.set(sx - 0.095 * sScale, 0.82 * sScale, -0.37);
    beltL.rotation.x = -0.18;
    const beltR = new THREE.Mesh(beltGeo, redPaintMat);
    beltR.position.set(sx + 0.095 * sScale, 0.82 * sScale, -0.37);
    beltR.rotation.x = -0.18;
    chassisGroup.add(beltL, beltR);
  };

  if (isTwin) {
    addSeatAssembly(-0.34, false);
    addSeatAssembly(0.36, true);
  } else {
    addSeatAssembly(0, isKid);
  }

  // 8. Rear 4-Stroke Engine Group (Vibrates realistically with engine RPM, independent of frame!)
  const engineGroup = new THREE.Group();
  chassisGroup.add(engineGroup);

  const engX = isTwin ? 0.05 : 0.22;
  const engZ = -0.78 * lengthMul;

  const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.22, 0.32), fuelTankMat);
  fuelTank.position.set(engX + 0.08, 0.58, engZ + 0.06);
  fuelTank.castShadow = !isGhost && !lowDetail;
  engineGroup.add(fuelTank);

  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.34), chassisTubeMat);
  engineBlock.position.set(engX, 0.37, engZ);
  engineBlock.castShadow = !isGhost && !lowDetail;
  engineGroup.add(engineBlock);

  if (!lowDetail) {
    const fuelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.032, 10), bumperMat);
    fuelCap.position.set(engX + 0.08, 0.705, engZ + 0.06);
    engineGroup.add(fuelCap);

    for (let f = 0; f < 4; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.015, 0.26), chromeMat);
      fin.position.set(engX, 0.43 + f * 0.042, engZ - 0.13);
      engineGroup.add(fin);
    }

    const airFilter = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.15, 10), redPaintMat);
    airFilter.rotation.z = Math.PI / 2;
    airFilter.position.set(engX - 0.19, 0.54, engZ - 0.04);
    engineGroup.add(airFilter);

    const exhaustCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(engX - 0.02, 0.52, engZ - 0.18),
      new THREE.Vector3(engX - 0.18, 0.50, engZ - 0.28),
      new THREE.Vector3(-0.22, 0.44, engZ - 0.24),
      new THREE.Vector3(-0.22, 0.43, -1.22 * lengthMul)
    ]);
    const exPipe = new THREE.Mesh(new THREE.TubeGeometry(exhaustCurve, 12, 0.034, 8, false), chromeMat);
    engineGroup.add(exPipe);
  }

  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.28, lowDetail ? 8 : 14), carbonMat);
  muffler.rotation.x = Math.PI / 2;
  muffler.position.set(-0.22, 0.43, -1.14 * lengthMul);
  engineGroup.add(muffler);

  const exhaustFlameMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.34, 8),
    new THREE.MeshBasicMaterial({ color: 0xff6200, transparent: true, opacity: 0.85 })
  );
  exhaustFlameMesh.rotation.x = -Math.PI / 2;
  exhaustFlameMesh.position.set(-0.22, 0.43, -1.40 * lengthMul);
  exhaustFlameMesh.visible = false;
  engineGroup.add(exhaustFlameMesh);

  // Rear Axle & Drive Components
  const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.60 * widthMul, lowDetail ? 8 : 12), chromeMat);
  rearAxle.rotation.z = Math.PI / 2;
  rearAxle.position.set(0, 0.25, -0.82 * lengthMul);
  chassisGroup.add(rearAxle);

  if (!lowDetail) {
    const driveSprocket = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.024, 16), goldAlloyMat);
    driveSprocket.rotation.z = Math.PI / 2;
    driveSprocket.position.set(0.18 * widthMul, 0.25, -0.82 * lengthMul);

    const chainGuard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.42), carbonMat);
    chainGuard.position.set(0.18 * widthMul, 0.31, -0.78 * lengthMul);

    const brakeDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.024, 16), chromeMat);
    brakeDisc.rotation.z = Math.PI / 2;
    brakeDisc.position.set(-0.24 * widthMul, 0.25, -0.82 * lengthMul);

    const brakeCaliper = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.11, 0.11), redPaintMat);
    brakeCaliper.position.set(-0.24 * widthMul, 0.345, -0.72 * lengthMul);
    chassisGroup.add(driveSprocket, chainGuard, brakeDisc, brakeCaliper);
  }

  // Rear F1 Rain/Brake LED Housing
  const rainLightHousing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.17, 0.06), bumperMat);
  rainLightHousing.position.set(0, 0.27, br - 0.02);
  const rearLight = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.125, 0.068), rearBrakeLightMat);
  rearLight.position.set(0, 0.27, br - 0.026);
  chassisGroup.add(rainLightHousing, rearLight);

  // 9. Seated Driver(s)
  let driver: DriverRig | null = null;
  if (includeDriver) {
    driver = buildDriverFigure(
      primaryHex,
      primaryHex,
      driverXOffset,
      isKid ? 0.86 : 1.0,
      simplifiedDriver || lowDetail,
      false,
      isGhost
    );
    chassisGroup.add(driver.root);

    if (isTwin) {
      const juniorPassenger = buildDriverFigure(
        accentHex === primaryHex ? '#2563eb' : accentHex,
        primaryHex,
        0.36,
        0.78,
        simplifiedDriver || lowDetail,
        true,
        isGhost
      );
      chassisGroup.add(juniorPassenger.root);
    }
  }

  // 10. 4 Wide Competition Slick Tires + Recessed Alloy Rims (Shared Geometries!)
  const wheels: THREE.Group[] = [];
  const frontPivots: THREE.Group[] = [];

  const wheelSpecs = [
    { x: -0.76 * widthMul, y: 0.23, z: 0.78 * lengthMul, width: 0.21, isFront: true },
    { x: 0.76 * widthMul, y: 0.23, z: 0.78 * lengthMul, width: 0.21, isFront: true },
    { x: -0.82 * widthMul, y: 0.25, z: -0.82 * lengthMul, width: 0.30, isFront: false },
    { x: 0.82 * widthMul, y: 0.25, z: -0.82 * lengthMul, width: 0.30, isFront: false }
  ];

  wheelSpecs.forEach(({ x, y, z, width, isFront }) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);

    const spinGroup = new THREE.Group();
    const tire = new THREE.Mesh(isFront ? sharedGeo.tireFrontGeo : sharedGeo.tireRearGeo, tireMat);
    tire.castShadow = !isGhost && !lowDetail;

    const sideOut = new THREE.Mesh(isFront ? sharedGeo.sideDiskFrontGeo : sharedGeo.sideDiskRearGeo, sidewallMat);
    sideOut.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2;
    sideOut.position.x = x < 0 ? -width * 0.502 : width * 0.502;

    const rim = new THREE.Mesh(isFront ? sharedGeo.rimFrontGeo : sharedGeo.rimRearGeo, chromeMat);
    spinGroup.add(tire, sideOut, rim);
    pivot.add(spinGroup);
    kartGroup.add(pivot);

    wheels.push(spinGroup);
    if (isFront) frontPivots.push(pivot);
  });

  // 11. Grounded Contact Shadow
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.42 * widthMul, 3.16 * lengthMul),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      depthWrite: false,
      opacity: isGhost ? 0.15 : 0.72
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, 0.018, 0.02);
  kartGroup.add(contactShadow);

  return {
    kartGroup,
    chassisGroup,
    engineGroup,
    wheels,
    frontPivots,
    steeringWheel,
    throttlePedal,
    brakePedal,
    rearBrakeLightMat,
    exhaustFlameMesh,
    driver,
    disposeTextures: () => {
      noseDecal.dispose();
      sideDecal.dispose();
    }
  };
}

/**
 * Animates mechanical & driver reactions cleanly without unrealistic chassis suspension bounce.
 */
export function animateKartAndDriver(
  rig: DetailedKartRig,
  speedMs: number,
  steerAngle: number,
  throttleInput: number,
  brakeInput: number,
  lateralG: number,
  elapsed: number,
  dt: number
): void {
  const spinDelta = speedMs * dt * 2.1;
  for (const w of rig.wheels) w.rotation.x += spinDelta;
  for (const fp of rig.frontPivots) fp.rotation.y = steerAngle;
  rig.steeringWheel.rotation.z = -steerAngle * 1.55;

  // Throttle & Brake pedal depression
  rig.throttlePedal.rotation.x = -0.35 - throttleInput * 0.22;
  rig.brakePedal.rotation.x = -0.35 - brakeInput * 0.22;

  // Subtle realistic 4-stroke engine block & rigid chassis micro-vibration
  const idleFactor = speedMs < 1.5 ? 1.0 : 0.45;
  const vibFreq = 42 + Math.abs(speedMs) * 2.4;
  rig.engineGroup.position.y = Math.sin(elapsed * vibFreq) * 0.0028 * idleFactor;
  rig.chassisGroup.position.y = Math.sin(elapsed * (vibFreq * 0.75)) * 0.0012;

  if (rig.driver) {
    // Articulated hands track steering wheel rotation cleanly
    rig.driver.leftArmGroup.rotation.x = steerAngle * 0.16;
    rig.driver.rightArmGroup.rotation.x = -steerAngle * 0.16;
    rig.driver.leftArmGroup.rotation.y = steerAngle * 0.12;
    rig.driver.rightArmGroup.rotation.y = steerAngle * 0.12;

    // Driver subtle cornering body lean & braking/acceleration longitudinal reaction
    const targetLean = THREE.MathUtils.clamp(-lateralG * 0.11, -0.14, 0.14);
    const targetPitch = THREE.MathUtils.clamp(brakeInput * 0.07 - throttleInput * 0.035, -0.05, 0.08);
    rig.driver.torsoGroup.rotation.z = THREE.MathUtils.damp(rig.driver.torsoGroup.rotation.z, targetLean, 7, dt);
    rig.driver.torsoGroup.rotation.x = THREE.MathUtils.damp(rig.driver.torsoGroup.rotation.x, targetPitch, 8, dt);

    // Driver head subtly looks toward corner apex
    const targetHeadYaw = THREE.MathUtils.clamp(steerAngle * 0.45, -0.26, 0.26);
    rig.driver.headGroup.rotation.y = THREE.MathUtils.damp(rig.driver.headGroup.rotation.y, targetHeadYaw, 7, dt);
  }
}
