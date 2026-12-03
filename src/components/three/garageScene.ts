import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { KartCategory } from '../../types';
import { buildHighDetailKart, DetailedKartRig } from './kartModels';
import { ProceduralTrackTextures } from './kartTextures';
import { createGarageFloorMaterial } from './pbrShaders';

export interface GarageSceneBundle {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  swapKart: (
    kartClass: KartCategory,
    kartNumber: string,
    primaryHex: string,
    accentHex: string,
    includeDriver?: boolean
  ) => void;
  setMode: (mode: 'menu' | 'showroom') => void;
  adjustShowroomOrbit: (deltaYaw: number, deltaZoom?: number) => void;
  update: (dt: number, elapsed: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

/**
 * Full-screen Cinematic Pit Garage / Showroom Environment:
 *  - Polished concrete bay floor with custom GLSL roughness & subtle specular reflections
 *  - Overhead suspended industrial LED light fixtures (+ RectAreaLight panels on GPU)
 *  - Red & charcoal rolling pit tool chests, compressed air hose reel, stacked slick tires
 *  - Back wall KART 2 CAFÉ crisp illuminated signage
 *  - Right-offset kart composition for Main Menu (occupying ~55% right frame) & 360° orbit in Showroom
 */
export function createGarageScene(
  renderer: THREE.WebGLRenderer,
  envMap: THREE.Texture | null,
  textures: ProceduralTrackTextures,
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  initialWidth: number,
  initialHeight: number
): GarageSceneBundle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0c10);
  scene.fog = new THREE.FogExp2(0x0b0c10, 0.042);
  if (envMap) scene.environment = envMap;

  const camera = new THREE.PerspectiveCamera(40, initialWidth / initialHeight, 0.15, 80);

  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const softboxMain = new THREE.RectAreaLight(0xf8fafc, 6.5, 5.2, 1.4);
    softboxMain.position.set(0.8, 3.65, 0.4);
    softboxMain.lookAt(0.2, 0.4, 0.0);
    scene.add(softboxMain);

    const softboxRim = new THREE.RectAreaLight(0xffe8e6, 3.5, 4.0, 0.9);
    softboxRim.position.set(-2.2, 2.6, -2.8);
    softboxRim.lookAt(0.2, 0.5, 0.0);
    scene.add(softboxRim);
  }

  // Three-point key, cool fill & red pit rim lighting
  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x161820, 0.72);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff5ea, 2.2);
  keyLight.position.set(3.5, 5.6, 3.2);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -4.2;
  keyLight.shadow.camera.right = 4.2;
  keyLight.shadow.camera.top = 4.2;
  keyLight.shadow.camera.bottom = -4.2;
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe10600, 1.25);
  rimLight.position.set(-4.2, 2.4, -3.6);
  scene.add(rimLight);

  // 1. Concrete Pit Bay Floor + Red Pit Box Marker Lines
  const floorMat = createGarageFloorMaterial(textures);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const redLineMat = new THREE.MeshBasicMaterial({ color: 0xe10600 });
  const pitBoxL = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 4.2), redLineMat);
  pitBoxL.rotation.x = -Math.PI / 2;
  pitBoxL.position.set(-1.75, 0.004, 0.0);
  const pitBoxR = pitBoxL.clone();
  pitBoxR.position.set(1.75, 0.004, 0.0);
  const pitBoxFront = new THREE.Mesh(new THREE.PlaneGeometry(3.58, 0.08), redLineMat);
  pitBoxFront.rotation.x = -Math.PI / 2;
  pitBoxFront.position.set(0, 0.004, 2.1);
  scene.add(pitBoxL, pitBoxR, pitBoxFront);

  // 2. Industrial Pit Bay Back Wall, Columns, Tool Chests & Overhead Light Trusses
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x15171e, roughness: 0.82, metalness: 0.18 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(20, 6.2, 0.3), wallMat);
  backWall.position.set(0, 3.1, -4.6);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x262a34, roughness: 0.4, metalness: 0.78 });
  [-5.2, -1.8, 1.8, 5.2].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.2, 0.42), steelMat);
    col.position.set(px, 3.1, -4.35);
    scene.add(col);
  });

  // Back wall KART 2 CAFÉ backlit pit sign
  const signFrame = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.15, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x111218, roughness: 0.35 })
  );
  signFrame.position.set(0.3, 2.65, -4.38);
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.3, 0.96),
    new THREE.MeshBasicMaterial({ map: textures.bannerMap })
  );
  signFace.position.set(0.3, 2.65, -4.29);
  scene.add(signFrame, signFace);

  // Overhead Suspended LED Light Trusses
  const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  [-1.2, 1.1].forEach((lz) => {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 0.28), steelMat);
    housing.position.set(0.2, 3.72, lz);
    const tube = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.18), ledStripMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0.2, 3.65, lz);
    scene.add(housing, tube);
  });

  // Red Motorsport Tool Chest Cabinet (Back-right background prop)
  const chestGroup = new THREE.Group();
  chestGroup.position.set(2.9, 0, -3.55);
  chestGroup.rotation.y = -0.22;
  const chestBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 1.02, 0.62),
    new THREE.MeshPhysicalMaterial({ color: 0xc8140e, roughness: 0.3, metalness: 0.35, clearcoat: 0.7 })
  );
  chestBody.position.y = 0.56;
  chestBody.castShadow = !isSoftwareGl;
  const chestTop = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.05, 0.65), steelMat);
  chestTop.position.y = 1.09;
  const handleInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.25, 0.03, 0.04), steelMat, 4);
  const gDummy = new THREE.Object3D();
  for (let d = 0; d < 4; d++) {
    gDummy.position.set(0, 0.25 + d * 0.21, 0.32);
    gDummy.updateMatrix();
    handleInst.setMatrixAt(d, gDummy.matrix);
  }
  handleInst.instanceMatrix.needsUpdate = true;
  handleInst.computeBoundingSphere();
  chestGroup.add(handleInst, chestBody, chestTop);
  scene.add(chestGroup);

  // Spare Racing Slick Tire Stacks batched via InstancedMesh
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x15161b, roughness: 0.85, metalness: 0.04 });
  const tireRimMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.25, metalness: 0.9 });
  const tireGeo = new THREE.TorusGeometry(0.24, 0.105, 10, 20);
  tireGeo.rotateX(Math.PI / 2);

  const stackSpecs = [
    { x: -2.85, z: -3.15, count: 4 },
    { x: -3.45, z: -2.65, count: 3 },
    { x: 3.85, z: -2.85, count: 3 }
  ];
  const totalStackTires = stackSpecs.reduce((acc, s) => acc + s.count, 0);
  const stackTireInst = new THREE.InstancedMesh(tireGeo, tireMat, totalStackTires);
  let stackIdx = 0;
  stackSpecs.forEach((stack) => {
    for (let i = 0; i < stack.count; i++) {
      gDummy.position.set(stack.x, 0.11 + i * 0.21, stack.z);
      gDummy.rotation.set(0, 0, 0);
      gDummy.scale.set(1, 1, 1);
      gDummy.updateMatrix();
      stackTireInst.setMatrixAt(stackIdx++, gDummy.matrix);
    }
  });
  stackTireInst.instanceMatrix.needsUpdate = true;
  stackTireInst.castShadow = !isSoftwareGl;
  stackTireInst.computeBoundingSphere();
  scene.add(stackTireInst);

  // Portable Pit Air Compressor / Torque Wrench Trolley
  const airTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.72, 16),
    new THREE.MeshPhysicalMaterial({ color: 0x1f242e, roughness: 0.3, metalness: 0.5 })
  );
  airTank.rotation.z = Math.PI / 2;
  airTank.position.set(2.05, 0.24, -3.4);
  const wheelSmall = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12), tireRimMat);
  wheelSmall.rotation.x = Math.PI / 2;
  wheelSmall.position.set(2.35, 0.11, -3.22);
  scene.add(airTank, wheelSmall);

  // Subtle Floating Pit Dust Motes
  const moteCount = 90;
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 9;
    motePos[i * 3 + 1] = 0.4 + Math.random() * 3.0;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.032,
    transparent: true,
    opacity: 0.28,
    depthWrite: false
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // Showcase Kart Holder
  const showcasePivot = new THREE.Group();
  scene.add(showcasePivot);
  let activeRig: DetailedKartRig | null = null;

  const swapKart = (
    kartClass: KartCategory,
    kartNumber: string,
    primaryHex: string,
    accentHex: string,
    includeDriver = false
  ) => {
    if (activeRig) {
      showcasePivot.remove(activeRig.kartGroup);
      activeRig.disposeTextures();
    }
    activeRig = buildHighDetailKart({
      kartClass,
      kartNumber,
      primaryHex,
      accentHex,
      textures,
      maxAnisotropy,
      includeDriver,
      simplifiedDriver: false
    });
    activeRig.kartGroup.rotation.y = -0.35;
    showcasePivot.add(activeRig.kartGroup);
  };

  swapKart('raptor', '06', '#E10600', '#141418', false);

  let currentViewMode: 'menu' | 'showroom' = 'menu';
  let orbitYaw = 0.52;
  let targetOrbitYaw = 0.52;
  let orbitZoom = 3.65;
  let targetOrbitZoom = 3.65;

  const setMode = (mode: 'menu' | 'showroom') => {
    currentViewMode = mode;
    if (mode === 'showroom') {
      targetOrbitYaw = 0.62;
      targetOrbitZoom = 3.45;
    } else {
      targetOrbitYaw = 0.48;
      targetOrbitZoom = 3.65;
    }
  };

  const adjustShowroomOrbit = (deltaYaw: number, deltaZoom = 0) => {
    targetOrbitYaw += deltaYaw;
    if (deltaZoom !== 0) {
      targetOrbitZoom = THREE.MathUtils.clamp(targetOrbitZoom + deltaZoom, 2.6, 5.2);
    }
  };

  const update = (dt: number, elapsed: number) => {
    // Gentle dust float
    motes.rotation.y = elapsed * 0.02;

    if (currentViewMode === 'menu') {
      // Slow cinematic camera drift with kart offset toward the RIGHT ~55% of viewport
      const camYaw = 0.48 + Math.sin(elapsed * 0.22) * 0.16;
      const dist = 3.65;
      const targetCamX = Math.sin(camYaw) * dist - 0.85;
      const targetCamZ = Math.cos(camYaw) * dist + 0.15;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 4.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.32 + Math.sin(elapsed * 0.35) * 0.04, 4.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 4.5, dt);
      // Look left of kart center so kart cleanly occupies the right side of the frame
      camera.lookAt(-0.78, 0.48, 0.10);
    } else {
      // Interactive 360° Showroom Camera
      orbitYaw = THREE.MathUtils.damp(orbitYaw, targetOrbitYaw, 7.5, dt);
      orbitZoom = THREE.MathUtils.damp(orbitZoom, targetOrbitZoom, 7.5, dt);
      const targetCamX = Math.sin(orbitYaw) * orbitZoom + 0.35;
      const targetCamZ = Math.cos(orbitYaw) * orbitZoom;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 8, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.24, 8, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 8, dt);
      camera.lookAt(0.28, 0.44, 0.05);
    }

    if (activeRig) {
      activeRig.frontPivots.forEach((fp) => {
        fp.rotation.y = Math.sin(elapsed * 0.6) * 0.08;
      });
    }
  };

  const resize = (width: number, height: number) => {
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
  };

  const dispose = () => {
    if (activeRig) activeRig.disposeTextures();
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        if (m.geometry && !m.geometry.userData?.shared) {
          m.geometry.dispose();
        }
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else if (m.material) {
          m.material.dispose();
        }
      }
    });
    moteGeo.dispose();
    moteMat.dispose();
    void renderer;
  };

  return {
    scene,
    camera,
    swapKart,
    setMode,
    adjustShowroomOrbit,
    update,
    resize,
    dispose
  };
}
