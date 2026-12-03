import * as THREE from 'three';
import { GraphicsSettings, TimeOfDay } from './gameState';
import { ProceduralTrackTextures } from './kartTextures';
import {
  applyFoliageWindShader,
  createRoadPbrMaterial,
  createTerrainPbrMaterial,
  CustomShaderUniforms
} from './pbrShaders';

export type SurfaceType = 'asphalt' | 'kerb' | 'grass' | 'gravel';

export interface TrackSample {
  t: number;
  point: THREE.Vector3;
  tangent: THREE.Vector3;
  right: THREE.Vector3;
  yaw: number;
  curvatureSharpness: number;
}

export interface BoostPadZone {
  t: number;
  position: THREE.Vector3;
  radius: number;
}

export interface TrackEnvironmentBundle {
  trackCurve: THREE.CatmullRomCurve3;
  roadHalfWidth: number;
  samples: TrackSample[];
  boostPads: BoostPadZone[];
  gantryLightMats: THREE.MeshBasicMaterial[];
  skyMaterial: THREE.ShaderMaterial;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  floodLampMat: THREE.MeshBasicMaterial;
  shaderUniforms: CustomShaderUniforms;
  applyTimeOfDay: (mode: TimeOfDay, scene: THREE.Scene) => void;
  applyGraphicsSettings: (graphics: GraphicsSettings, isSoftwareGl: boolean) => void;
  updateShadowFocus: (x: number, y: number, z: number) => void;
  terrainHeightAt: (x: number, z: number) => number;
  getSurfaceTypeAt: (signedLateral: number, tVal: number) => SurfaceType;
  getTrackSampleAt: (tVal: number) => TrackSample;
  findClosestTrackSample: (x: number, z: number) => {
    sample: TrackSample;
    dist: number;
    signedLateral: number;
  };
  findClosestTrackSampleNear: (x: number, z: number, hintT: number) => {
    sample: TrackSample;
    dist: number;
    signedLateral: number;
  };
  dispose: () => void;
}

function mergeSimpleGeometries(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  const nonIndexed = geos.map((g) => (g.index ? g.toNonIndexed() : g));

  for (const g of nonIndexed) {
    totalVerts += g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  let offset = 0;
  for (const g of nonIndexed) {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const vi = offset + i;
      positions[vi * 3] = pos.getX(i);
      positions[vi * 3 + 1] = pos.getY(i);
      positions[vi * 3 + 2] = pos.getZ(i);

      if (norm) {
        normals[vi * 3] = norm.getX(i);
        normals[vi * 3 + 1] = norm.getY(i);
        normals[vi * 3 + 2] = norm.getZ(i);
      }
      if (uv) {
        uvs[vi * 2] = uv.getX(i);
        uvs[vi * 2 + 1] = uv.getY(i);
      }
    }
    offset += pos.count;
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.computeBoundingSphere();
  nonIndexed.forEach((g) => g.dispose());
  return merged;
}

export function createTrackEnvironment(
  scene: THREE.Scene,
  textures: ProceduralTrackTextures,
  isSoftwareGl: boolean,
  onProgress?: (pct: number, label: string) => void
): TrackEnvironmentBundle {
  onProgress?.(22, 'Generating atmospheric sky & lighting rig...');

  const shaderUniforms: CustomShaderUniforms = {
    uTime: { value: 0.0 },
    uWetness: { value: 0.14 }
  };

  // 1. Natural Atmospheric Sky Dome (Balanced Bengaluru sky — never oversaturated)
  const skyUniforms = {
    uZenithColor: { value: new THREE.Color(0x2867b2) },
    uHorizonColor: { value: new THREE.Color(0xc8deee) },
    uGroundColor: { value: new THREE.Color(0x3a4830) },
    uSunDirection: { value: new THREE.Vector3(0.45, 0.72, -0.52).normalize() },
    uSunColor: { value: new THREE.Color(0xfff5e2) },
    uCloudTint: { value: new THREE.Color(0xf6f8fa) },
    uCloudShadow: { value: new THREE.Color(0xb6c4d2) },
    uStarVisibility: { value: 0.0 },
    uTime: { value: 0.0 }
  };

  const skyMaterial = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uGroundColor;
      uniform vec3 uSunDirection;
      uniform vec3 uSunColor;
      uniform vec3 uCloudTint;
      uniform vec3 uCloudShadow;
      uniform float uStarVisibility;
      uniform float uTime;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p *= 2.03;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;

        vec3 skyCol = mix(uHorizonColor, uZenithColor, pow(max(h, 0.001), 0.58));
        skyCol = mix(uGroundColor, skyCol, smoothstep(-0.08, 0.03, h));

        float sunDot = max(dot(dir, normalize(uSunDirection)), 0.0001);
        float sunHalo = pow(sunDot, 12.0) * 0.22 + pow(sunDot, 240.0) * 1.25;
        skyCol += uSunColor * sunHalo * smoothstep(-0.04, 0.14, h);

        if (h > 0.015) {
          vec2 cloudUv = dir.xz / (h + 0.22) * 1.12 + vec2(uTime * 0.004, uTime * 0.0018);
          float n = fbm(cloudUv);
          float nDetail = fbm(cloudUv * 2.4 + vec2(2.7, 1.3));
          float density = smoothstep(0.47, 0.79, n * 0.78 + nDetail * 0.22);
          float cloudMask = density * smoothstep(0.015, 0.22, h) * 0.84;
          vec3 litCloud = mix(uCloudShadow, uCloudTint, smoothstep(0.35, 0.75, nDetail) * 0.78 + pow(sunDot, 2.0) * 0.22);
          skyCol = mix(skyCol, litCloud, cloudMask);
        }

        if (uStarVisibility > 0.01 && h > 0.04) {
          vec2 starGrid = floor(dir.xz / (h + 0.25) * 95.0);
          float starVal = hash(starGrid);
          if (starVal > 0.992) {
            skyCol += vec3(0.95, 0.97, 1.0) * uStarVisibility * smoothstep(0.04, 0.25, h);
          }
        }

        gl_FragColor = vec4(skyCol, 1.0);
      }
    `
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 24), skyMaterial);
  scene.add(skyDome);

  // 2. Daylight Rig + Dynamic Shadow Frustum
  const hemiLight = new THREE.HemisphereLight(0xd9e8f5, 0x2b3320, 0.65);
  scene.add(hemiLight);

  const sunOffset = new THREE.Vector3(48, 84, -44);
  const sunLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
  sunLight.position.copy(sunOffset);
  sunLight.castShadow = !isSoftwareGl;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 220;
  sunLight.shadow.camera.left = -48;
  sunLight.shadow.camera.right = 48;
  sunLight.shadow.camera.top = 48;
  sunLight.shadow.camera.bottom = -48;
  sunLight.shadow.bias = -0.00035;
  sunLight.shadow.normalBias = 0.015;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const rimLight = new THREE.DirectionalLight(0xc7dcf2, 0.52);
  rimLight.position.set(-64, 30, 62);
  scene.add(rimLight);

  // 3. Bengaluru 500m-Scale Technical Go-Kart Circuit Spline
  const trackControlPts = [
    new THREE.Vector3(-18, 0.0, 68),
    new THREE.Vector3(42, -0.35, 68),
    new THREE.Vector3(74, 0.9, 56),
    new THREE.Vector3(98, 4.4, 28),
    new THREE.Vector3(90, 8.1, -18),
    new THREE.Vector3(54, 7.2, -52),
    new THREE.Vector3(18, 4.1, -34),
    new THREE.Vector3(-22, 2.1, -56),
    new THREE.Vector3(-76, 1.8, -48),
    new THREE.Vector3(-104, 0.8, 4),
    new THREE.Vector3(-72, 0.1, 62)
  ];

  const trackCurve = new THREE.CatmullRomCurve3(trackControlPts, true, 'catmullrom', 0.44);
  const trackSegments = 380;
  const roadHalfWidth = 6.8;
  const upVec = new THREE.Vector3(0, 1, 0);

  const samples: TrackSample[] = [];
  for (let i = 0; i < trackSegments; i++) {
    const t = i / trackSegments;
    const point = trackCurve.getPointAt(t);
    const tangent = trackCurve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, upVec).normalize();
    const yaw = Math.atan2(tangent.x, tangent.z);
    samples.push({ t, point, tangent, right, yaw, curvatureSharpness: 0 });
  }
  const wrapAngle = (a: number) => {
    let d = a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  };
  const nearStep = Math.round(0.025 * trackSegments);
  const farStep = Math.round(0.055 * trackSegments);
  for (let i = 0; i < trackSegments; i++) {
    const sNow = samples[i];
    const sNear = samples[(i + nearStep) % trackSegments];
    const sFar = samples[(i + farStep) % trackSegments];
    const turnNear = Math.abs(wrapAngle(sNear.yaw - sNow.yaw));
    const turnFar = Math.abs(wrapAngle(sFar.yaw - sNow.yaw));
    sNow.curvatureSharpness = Math.max(turnNear, turnFar * 0.85);
  }

  onProgress?.(38, 'Sculpting Bengaluru Bannerghatta valley terrain...');

  // 4. Smooth C1-Continuous Valley Terrain (With subtle laterite & granite ridges)
  const sampleNearestTrackInfo = (vx: number, vz: number) => {
    let minSq = Infinity;
    let nearestY = 0;
    for (let i = 0; i < samples.length; i += 2) {
      const p = samples[i].point;
      const dx = vx - p.x;
      const dz = vz - p.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minSq) {
        minSq = dSq;
        nearestY = p.y;
      }
    }
    return { dTrack: Math.sqrt(minSq), nearestY };
  };

  const terrainHeightAt = (vx: number, vz: number): number => {
    const { dTrack, nearestY } = sampleNearestTrackInfo(vx, vz);
    const trackBedY = nearestY - 0.14;

    const radialDist = Math.hypot(vx, vz);
    const outerRamp = Math.min(1, Math.max(0, (radialDist - 96) / 145));
    const smoothOuter = outerRamp * outerRamp * (3 - 2 * outerRamp);

    const rollingWaves =
      Math.sin(vx * 0.017) * Math.cos(vz * 0.019) * 7.5 +
      Math.sin(vx * 0.036 - vz * 0.028) * 3.2 +
      10.8;

    const neDist = Math.hypot(vx - 118, vz + 26);
    const neNorm = Math.max(0, 1 - neDist / 145);
    const neHill = neNorm * neNorm * (3 - 2 * neNorm) * 9.0;

    const hillBase = -0.16 + smoothOuter * rollingWaves + neHill;

    if (dTrack <= 15.0) {
      return trackBedY;
    }
    if (dTrack < 54.0) {
      const u = (dTrack - 15.0) / 39.0;
      const smooth = u * u * (3 - 2 * u);
      return trackBedY * (1 - smooth) + Math.max(trackBedY - 1.2, hillBase) * smooth;
    }
    return hillBase;
  };

  const terrainGeo = new THREE.PlaneGeometry(780, 780, 104, 104);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  const terrainColors = new Float32Array(posAttr.count * 3);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    const vy = terrainHeightAt(vx, vz);
    posAttr.setY(i, vy);

    const { dTrack } = sampleNearestTrackInfo(vx, vz);
    const radialDist = Math.hypot(vx, vz);
    const forestBlend = Math.min(1, Math.max(0, (radialDist - 78) / 85));
    const vergeBlend = Math.max(0, 1 - dTrack / 26);
    const noiseVar = (Math.sin(vx * 0.09) * Math.cos(vz * 0.09) + 1) * 0.5;

    tmpCol.setRGB(
      THREE.MathUtils.lerp(0.32, 0.21, forestBlend) + vergeBlend * 0.03 + noiseVar * 0.03,
      THREE.MathUtils.lerp(0.47, 0.30, forestBlend) + vergeBlend * 0.07 + noiseVar * 0.04,
      THREE.MathUtils.lerp(0.22, 0.14, forestBlend) + noiseVar * 0.02
    );
    terrainColors[i * 3] = tmpCol.r;
    terrainColors[i * 3 + 1] = tmpCol.g;
    terrainColors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(terrainColors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = createTerrainPbrMaterial(textures);
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // Ribbon Geometry Builder
  const buildRibbonGeometry = (
    offsetStart: number,
    offsetEnd: number,
    yBias: number,
    tStart = 0,
    tEnd = 1
  ) => {
    const isFull = tStart === 0 && tEnd === 1;
    const segCount = isFull ? trackSegments : Math.max(12, Math.round((tEnd - tStart) * trackSegments));
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= segCount; i++) {
      const frac = i / segCount;
      const rawT = isFull ? (i % trackSegments) / trackSegments : tStart + frac * (tEnd - tStart);
      const t = ((rawT % 1) + 1) % 1;
      const pt = trackCurve.getPointAt(t);
      const tan = trackCurve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tan, upVec).normalize();

      const pL = pt.clone().addScaledVector(right, offsetStart);
      const pR = pt.clone().addScaledVector(right, offsetEnd);

      positions.push(pL.x, pL.y + yBias, pL.z);
      positions.push(pR.x, pR.y + yBias, pR.z);

      const vCoord = isFull ? frac : frac * (tEnd - tStart);
      uvs.push(0, vCoord);
      uvs.push(1, vCoord);

      if (i < segCount) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2);
        indices.push(b + 1, b + 3, b + 2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  onProgress?.(54, 'Laying GLSL micro-aggregate asphalt & FIA kerbs...');

  // 5. Custom GLSL PBR Asphalt Road
  const roadMat = createRoadPbrMaterial(textures, shaderUniforms, isSoftwareGl);
  const roadMesh = new THREE.Mesh(buildRibbonGeometry(-roadHalfWidth, roadHalfWidth, 0.03), roadMat);
  roadMesh.receiveShadow = true;
  scene.add(roadMesh);

  // Pit Lane Apron
  const pitApron = new THREE.Mesh(
    buildRibbonGeometry(-roadHalfWidth - 6.8, -roadHalfWidth - 1.05, 0.025, 0.89, 0.99),
    roadMat
  );
  pitApron.receiveShadow = true;
  scene.add(pitApron);

  // Edge Boundaries
  const edgeLineMat = new THREE.MeshStandardMaterial({ color: 0xebedf0, roughness: 0.72 });
  const edgeL = new THREE.Mesh(buildRibbonGeometry(-roadHalfWidth + 0.06, -roadHalfWidth + 0.26, 0.042), edgeLineMat);
  const edgeR = new THREE.Mesh(buildRibbonGeometry(roadHalfWidth - 0.26, roadHalfWidth - 0.06, 0.042), edgeLineMat);
  edgeL.receiveShadow = true;
  edgeR.receiveShadow = true;
  scene.add(edgeL, edgeR);

  // FIA Red/White Kerbs
  const kerbMat = new THREE.MeshStandardMaterial({
    map: textures.kerbMap,
    normalMap: textures.kerbNormalMap,
    normalScale: new THREE.Vector2(1.5, 1.5),
    roughness: 0.58,
    metalness: 0.04
  });
  const kerbInner = new THREE.Mesh(buildRibbonGeometry(-roadHalfWidth - 1.05, -roadHalfWidth, 0.055), kerbMat);
  const kerbOuter = new THREE.Mesh(buildRibbonGeometry(roadHalfWidth, roadHalfWidth + 1.05, 0.055), kerbMat);
  kerbInner.receiveShadow = true;
  kerbOuter.receiveShadow = true;
  scene.add(kerbInner, kerbOuter);

  // Steel Drainage Grates embedded at corner apexes
  const grateGeo = new THREE.BoxGeometry(0.45, 0.03, 0.95);
  const grateMat = new THREE.MeshStandardMaterial({ color: 0x353942, metalness: 0.82, roughness: 0.35 });
  const grateTs = [0.06, 0.14, 0.24, 0.38, 0.52, 0.66, 0.78, 0.90];
  const grateInst = new THREE.InstancedMesh(grateGeo, grateMat, grateTs.length);
  const dummy = new THREE.Object3D();
  grateTs.forEach((gt, idx) => {
    const pt = trackCurve.getPointAt(gt);
    const tan = trackCurve.getTangentAt(gt).normalize();
    const right = new THREE.Vector3().crossVectors(tan, upVec).normalize();
    const p = pt.clone().addScaledVector(right, roadHalfWidth + 1.28);
    dummy.position.set(p.x, p.y + 0.04, p.z);
    dummy.rotation.set(0, Math.atan2(tan.x, tan.z), 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    grateInst.setMatrixAt(idx, dummy.matrix);
  });
  grateInst.instanceMatrix.needsUpdate = true;
  grateInst.computeBoundingSphere();
  scene.add(grateInst);

  // Painted Runoff Aprons
  const runoffMat = new THREE.MeshStandardMaterial({
    map: textures.runoffStripeMap,
    normalMap: textures.asphaltNormalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughness: 0.84,
    metalness: 0.03,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  const uphillRunoffOuter = new THREE.Mesh(
    buildRibbonGeometry(roadHalfWidth + 1.05, roadHalfWidth + 6.4, 0.025, 0.08, 0.34),
    runoffMat
  );
  const uphillRunoffInner = new THREE.Mesh(
    buildRibbonGeometry(-roadHalfWidth - 5.2, -roadHalfWidth - 1.05, 0.025, 0.14, 0.32),
    runoffMat
  );
  const fastSweepRunoff = new THREE.Mesh(
    buildRibbonGeometry(roadHalfWidth + 1.05, roadHalfWidth + 5.6, 0.025, 0.58, 0.74),
    runoffMat
  );
  uphillRunoffOuter.receiveShadow = true;
  uphillRunoffInner.receiveShadow = true;
  fastSweepRunoff.receiveShadow = true;
  scene.add(uphillRunoffOuter, uphillRunoffInner, fastSweepRunoff);

  // Gravel Runoff Traps
  const gravelMat = new THREE.MeshStandardMaterial({
    map: textures.gravelMap,
    normalMap: textures.gravelNormalMap,
    normalScale: new THREE.Vector2(1.6, 1.6),
    roughness: 0.96,
    metalness: 0.02
  });
  const gravelCorner1 = new THREE.Mesh(
    buildRibbonGeometry(roadHalfWidth + 1.05, roadHalfWidth + 5.2, 0.018, 0.35, 0.56),
    gravelMat
  );
  const gravelCorner2 = new THREE.Mesh(
    buildRibbonGeometry(roadHalfWidth + 1.05, roadHalfWidth + 5.2, 0.018, 0.75, 0.89),
    gravelMat
  );
  gravelCorner1.receiveShadow = true;
  gravelCorner2.receiveShadow = true;
  scene.add(gravelCorner1, gravelCorner2);

  // 6. Trackside Sponsor Barriers + Realistic Galvanized Chain-Link Catch-Fencing
  const sponsorBarrierMat = new THREE.MeshStandardMaterial({
    map: textures.sponsorWallMap,
    roughness: 0.45,
    metalness: 0.16,
    side: THREE.DoubleSide
  });

  const buildUprightWallStrip = (offset: number, yBottom: number, yTop: number) => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= trackSegments; i++) {
      const t = (i % trackSegments) / trackSegments;
      const pt = trackCurve.getPointAt(t);
      const tan = trackCurve.getTangentAt(t).normalize();
      const right = new THREE.Vector3().crossVectors(tan, upVec).normalize();
      const p = pt.clone().addScaledVector(right, offset);
      positions.push(p.x, p.y + yBottom, p.z);
      positions.push(p.x, p.y + yTop, p.z);
      const u = i / trackSegments;
      uvs.push(u, 0);
      uvs.push(u, 1);
      if (i < trackSegments) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2);
        indices.push(b + 1, b + 3, b + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  const outerBarrier = new THREE.Mesh(buildUprightWallStrip(roadHalfWidth + 6.6, -0.06, 1.02), sponsorBarrierMat);
  outerBarrier.castShadow = true;
  outerBarrier.receiveShadow = true;
  const innerBarrier = new THREE.Mesh(buildUprightWallStrip(-roadHalfWidth - 5.6, -0.06, 0.92), sponsorBarrierMat);
  innerBarrier.castShadow = true;
  innerBarrier.receiveShadow = true;
  scene.add(outerBarrier, innerBarrier);

  // Chain-link mesh catch-fencing above barriers + galvanized top/mid rails
  const catchFenceMat = new THREE.MeshStandardMaterial({
    map: textures.catchFenceAlphaMap,
    alphaTest: 0.25,
    roughness: 0.42,
    metalness: 0.78,
    side: THREE.DoubleSide
  });
  const catchFenceOuter = new THREE.Mesh(buildUprightWallStrip(roadHalfWidth + 6.75, 1.04, 2.85), catchFenceMat);
  const catchFenceInner = new THREE.Mesh(buildUprightWallStrip(-roadHalfWidth - 5.75, 0.94, 2.65), catchFenceMat);
  scene.add(catchFenceOuter, catchFenceInner);

  const cableMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.85, roughness: 0.25, side: THREE.DoubleSide });
  [1.04, 2.85].forEach((cableH) => {
    const cOut = new THREE.Mesh(buildUprightWallStrip(roadHalfWidth + 6.75, cableH, cableH + 0.05), cableMat);
    const cIn = new THREE.Mesh(buildUprightWallStrip(-roadHalfWidth - 5.75, cableH - 0.1, cableH - 0.05), cableMat);
    scene.add(cOut, cIn);
  });

  const fencePostGeo = new THREE.CylinderGeometry(0.055, 0.065, 3.0, 6);
  const fencePostMat = new THREE.MeshStandardMaterial({ color: 0x717885, metalness: 0.82, roughness: 0.3 });
  const postCount = 128;
  const fencePosts = new THREE.InstancedMesh(fencePostGeo, fencePostMat, postCount);
  for (let i = 0; i < postCount; i++) {
    const t = i / postCount;
    const pt = trackCurve.getPointAt(t);
    const tan = trackCurve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, upVec).normalize();
    const side = i % 2 === 0 ? roadHalfWidth + 6.75 : -roadHalfWidth - 5.75;
    const p = pt.clone().addScaledVector(right, side);
    dummy.position.set(p.x, p.y + 1.45, p.z);
    dummy.rotation.set(0, Math.atan2(tan.x, tan.z), 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    fencePosts.setMatrixAt(i, dummy.matrix);
  }
  fencePosts.instanceMatrix.needsUpdate = true;
  fencePosts.computeBoundingSphere();
  scene.add(fencePosts);

  // 7. Continuous Trackside Tire Safety Walls
  interface TireZone {
    tStart: number;
    tEnd: number;
    side: 1 | -1;
    lateralDist: number;
    painted: boolean;
  }
  const tireZones: TireZone[] = [
    { tStart: 0.09, tEnd: 0.30, side: 1, lateralDist: roadHalfWidth + 5.75, painted: true },
    { tStart: 0.35, tEnd: 0.56, side: 1, lateralDist: roadHalfWidth + 5.4, painted: true },
    { tStart: 0.59, tEnd: 0.72, side: 1, lateralDist: roadHalfWidth + 5.75, painted: true },
    { tStart: 0.74, tEnd: 0.91, side: 1, lateralDist: roadHalfWidth + 5.4, painted: true },
    { tStart: 0.11, tEnd: 0.33, side: -1, lateralDist: roadHalfWidth + 4.85, painted: true },
    { tStart: 0.38, tEnd: 0.55, side: -1, lateralDist: roadHalfWidth + 4.65, painted: false },
    { tStart: 0.61, tEnd: 0.85, side: -1, lateralDist: roadHalfWidth + 4.65, painted: true },
    { tStart: 0.92, tEnd: 0.99, side: 1, lateralDist: roadHalfWidth + 5.65, painted: false },
    { tStart: 0.005, tEnd: 0.08, side: 1, lateralDist: roadHalfWidth + 5.65, painted: false }
  ];

  const tirePositions: { x: number; y: number; z: number; colorHex: number }[] = [];
  tireZones.forEach(({ tStart, tEnd, side, lateralDist, painted }) => {
    const step = 0.0042;
    let idx = 0;
    for (let t = tStart; t <= tEnd; t += step) {
      const pt = trackCurve.getPointAt(t % 1);
      const tan = trackCurve.getTangentAt(t % 1).normalize();
      const right = new THREE.Vector3().crossVectors(tan, upVec).normalize();
      const p = pt.clone().addScaledVector(right, side * lateralDist);

      const blockFlip = Math.floor(idx / 3) % 2 === 0;
      const botColor = painted ? (blockFlip ? 0xb91c1c : 0xe5e7eb) : 0x1a1c22;
      const topColor = painted ? (blockFlip ? 0xe5e7eb : 0xb91c1c) : 0x22252d;

      tirePositions.push({ x: p.x, y: p.y + 0.22, z: p.z, colorHex: botColor });
      tirePositions.push({ x: p.x, y: p.y + 0.62, z: p.z, colorHex: topColor });

      if (painted && idx % 2 === 0) {
        const p2 = pt.clone().addScaledVector(right, side * (lateralDist - 0.72));
        tirePositions.push({ x: p2.x, y: p2.y + 0.22, z: p2.z, colorHex: 0x18191f });
      }
      idx++;
    }
  });

  const tireWallGeo = new THREE.TorusGeometry(0.42, 0.20, 10, 18);
  tireWallGeo.rotateX(Math.PI / 2);
  const tireWallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.76,
    metalness: 0.06
  });
  const tireWallInst = new THREE.InstancedMesh(tireWallGeo, tireWallMat, tirePositions.length);
  const stackCol = new THREE.Color();
  tirePositions.forEach((tp, idx) => {
    dummy.position.set(tp.x, tp.y, tp.z);
    dummy.rotation.set(0, idx * 0.45, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    tireWallInst.setMatrixAt(idx, dummy.matrix);
    stackCol.setHex(tp.colorHex);
    tireWallInst.setColorAt(idx, stackCol);
  });
  tireWallInst.instanceMatrix.needsUpdate = true;
  if (tireWallInst.instanceColor) tireWallInst.instanceColor.needsUpdate = true;
  tireWallInst.castShadow = false;
  tireWallInst.receiveShadow = true;
  tireWallInst.computeBoundingSphere();
  scene.add(tireWallInst);

  // 8. Braking Distance Markers & Digital Marshal Panels
  const addBrakingBoard = (tPos: number, map: THREE.CanvasTexture) => {
    const pt = trackCurve.getPointAt(tPos);
    const tan = trackCurve.getTangentAt(tPos).normalize();
    const right = new THREE.Vector3().crossVectors(tan, upVec).normalize();
    const pos = pt.clone().addScaledVector(right, roadHalfWidth + 2.2);

    const g = new THREE.Group();
    g.position.set(pos.x, pos.y, pos.z);
    g.rotation.y = Math.atan2(tan.x, tan.z);

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x333640, metalness: 0.7 })
    );
    post.position.y = 0.75;
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.72, 0.08),
      new THREE.MeshStandardMaterial({ map, roughness: 0.4 })
    );
    sign.position.y = 1.45;
    sign.castShadow = true;
    g.add(post, sign);
    scene.add(g);
  };
  addBrakingBoard(0.32, textures.brakingSign100Map);
  addBrakingBoard(0.345, textures.brakingSign50Map);
  addBrakingBoard(0.73, textures.brakingSign100Map);
  addBrakingBoard(0.755, textures.brakingSign50Map);

  const marshalLedMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 1.4,
    roughness: 0.25
  });
  [0.12, 0.37, 0.62, 0.81].forEach((mt) => {
    const pt = trackCurve.getPointAt(mt);
    const tan = trackCurve.getTangentAt(mt).normalize();
    const right = new THREE.Vector3().crossVectors(tan, upVec).normalize();
    const mPos = pt.clone().addScaledVector(right, -roadHalfWidth - 6.2);
    const post = new THREE.Group();
    post.position.set(mPos.x, mPos.y, mPos.z);
    post.lookAt(pt.x, mPos.y, pt.z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.2, 8), fencePostMat);
    pole.position.y = 1.6;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 0.14), new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.4 }));
    panel.position.y = 3.1;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.65), marshalLedMat);
    screen.position.set(0, 3.1, 0.075);
    post.add(pole, panel, screen);
    scene.add(post);
  });

  // 9. Start/Finish Line, Grid Slots & Gantry Bridges
  const startPt = trackCurve.getPointAt(0);
  const startTan = trackCurve.getTangentAt(0).normalize();
  const startAngle = Math.atan2(startTan.x, startTan.z);

  const finishStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(roadHalfWidth * 2, 2.5),
    new THREE.MeshStandardMaterial({ map: textures.chequeredMap, roughness: 0.45 })
  );
  finishStrip.rotation.x = -Math.PI / 2;
  finishStrip.rotation.z = -startAngle;
  finishStrip.position.set(startPt.x, startPt.y + 0.055, startPt.z);
  scene.add(finishStrip);

  const gridBoxMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
  for (let g = 0; g < 6; g++) {
    const slotT = (1 - 0.013 * (g + 1)) % 1;
    const sPt = trackCurve.getPointAt(slotT);
    const sTan = trackCurve.getTangentAt(slotT).normalize();
    const sRight = new THREE.Vector3().crossVectors(sTan, upVec).normalize();
    const latOffset = g % 2 === 0 ? -2.1 : 2.1;
    const pos = sPt.clone().addScaledVector(sRight, latOffset);

    const box = new THREE.Mesh(new THREE.RingGeometry(1.08, 1.22, 4), gridBoxMat);
    box.rotation.x = -Math.PI / 2;
    box.rotation.z = Math.PI / 4 - Math.atan2(sTan.x, sTan.z);
    box.position.set(pos.x, pos.y + 0.05, pos.z);
    scene.add(box);
  }

  const trussMat = new THREE.MeshPhysicalMaterial({ color: 0x1b1d26, metalness: 0.85, roughness: 0.28, clearcoat: 0.3 });

  const buildTrackBridge = (tVal: number, hasStartLights: boolean) => {
    const pt = trackCurve.getPointAt(tVal);
    const tan = trackCurve.getTangentAt(tVal).normalize();
    const ang = Math.atan2(tan.x, tan.z);

    const bridge = new THREE.Group();
    bridge.position.set(pt.x, pt.y, pt.z);
    bridge.rotation.y = ang;

    const pillarGeo = new THREE.BoxGeometry(0.75, 6.8, 0.75);
    const pL = new THREE.Mesh(pillarGeo, trussMat);
    pL.position.set(-roadHalfWidth - 1.8, 3.4, 0);
    pL.castShadow = true;
    const pR = new THREE.Mesh(pillarGeo, trussMat);
    pR.position.set(roadHalfWidth + 1.8, 3.4, 0);
    pR.castShadow = true;

    const beam = new THREE.Mesh(new THREE.BoxGeometry(roadHalfWidth * 2 + 4.8, 1.85, 0.9), trussMat);
    beam.position.set(0, 6.0, 0);
    beam.castShadow = true;

    const bannerFront = new THREE.Mesh(
      new THREE.PlaneGeometry(roadHalfWidth * 2 + 3.6, 1.55),
      new THREE.MeshBasicMaterial({ map: textures.bannerMap })
    );
    bannerFront.position.set(0, 6.0, 0.46);
    const bannerBack = bannerFront.clone();
    bannerBack.rotation.y = Math.PI;
    bannerBack.position.set(0, 6.0, -0.46);

    bridge.add(pL, pR, beam, bannerFront, bannerBack);

    const lights: THREE.MeshBasicMaterial[] = [];
    if (hasStartLights) {
      const podHousing = new THREE.Mesh(
        new THREE.BoxGeometry(7.6, 0.95, 0.58),
        new THREE.MeshStandardMaterial({ color: 0x0b0b0f, roughness: 0.35 })
      );
      podHousing.position.set(0, 4.6, 0);
      bridge.add(podHousing);

      for (let i = 0; i < 5; i++) {
        const lMat = new THREE.MeshBasicMaterial({ color: 0x2a0808 });
        lights.push(lMat);
        const bulbF = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 16), lMat);
        bulbF.position.set((i - 2) * 1.35, 4.6, 0.32);
        const bulbB = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 16), lMat);
        bulbB.position.set((i - 2) * 1.35, 4.6, -0.32);
        bridge.add(bulbF, bulbB);
      }
    }
    scene.add(bridge);
    return lights;
  };

  const gantryLightMats = buildTrackBridge(0.0, true);
  buildTrackBridge(0.60, false);

  // 10. Track Sector Markers
  const boostPadTs = [0.065, 0.67];
  const boostPads: BoostPadZone[] = [];
  const boostMat = new THREE.MeshStandardMaterial({
    map: textures.boostPadMap,
    emissive: new THREE.Color(0xe10600),
    emissiveMap: textures.boostPadMap,
    emissiveIntensity: 0.65,
    roughness: 0.34
  });

  boostPadTs.forEach((tVal) => {
    const pt = trackCurve.getPointAt(tVal);
    const tan = trackCurve.getTangentAt(tVal).normalize();
    const ang = Math.atan2(tan.x, tan.z);

    const pad = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 7.6), boostMat);
    pad.rotation.x = -Math.PI / 2;
    pad.rotation.z = -ang;
    pad.position.set(pt.x, pt.y + 0.055, pt.z);
    scene.add(pad);

    boostPads.push({ t: tVal, position: pt.clone(), radius: 4.0 });
  });

  onProgress?.(70, 'Constructing Pit Stop Café & 6-bay paddock...');

  // 11. Pit Stop Café + 6-Bay Pit Garage Complex + Outdoor Patio + Race Control Tower
  const pitPos = trackCurve.getPointAt(0.94);
  const pitTan = trackCurve.getTangentAt(0.94).normalize();
  const pitRight = new THREE.Vector3().crossVectors(pitTan, upVec).normalize();
  const pavilionPos = pitPos.clone().addScaledVector(pitRight, -roadHalfWidth - 15.0);

  const pavilion = new THREE.Group();
  pavilion.position.set(pavilionPos.x, pavilionPos.y, pavilionPos.z);
  pavilion.lookAt(pitPos.x, pavilionPos.y, pitPos.z);

  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(38, 0.6, 13.5),
    new THREE.MeshStandardMaterial({ color: 0x262933, roughness: 0.7 })
  );
  deck.position.y = 0.25;
  deck.receiveShadow = true;

  const pitPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(38, 4.2, 13.5),
    new THREE.MeshStandardMaterial({ color: 0x1e2027, roughness: 0.85 })
  );
  pitPlinth.position.y = -2.0;

  const hall = new THREE.Mesh(
    new THREE.BoxGeometry(35, 4.8, 8.2),
    new THREE.MeshStandardMaterial({ color: 0x181920, roughness: 0.45, metalness: 0.35 })
  );
  hall.position.set(0, 2.7, -1.8);
  hall.castShadow = true;

  // 4 Pit Garages + Illuminated Pit Stop Café Lounge Bays
  const cafeWindowMat = new THREE.MeshStandardMaterial({
    color: 0x232d3d,
    emissive: 0xffc878,
    emissiveIntensity: 0.25,
    roughness: 0.14,
    metalness: 0.65
  });

  for (let b = 0; b < 6; b++) {
    const bx = -13.5 + b * 5.4;
    const isCafeBay = b >= 4;
    const bay = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 3.2),
      isCafeBay
        ? cafeWindowMat
        : new THREE.MeshStandardMaterial({ color: b % 2 === 0 ? 0x2c303a : 0x1e2028, roughness: 0.55, metalness: 0.45 })
    );
    bay.position.set(bx, 2.0, 2.35);
    pavilion.add(bay);
  }

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(38, 0.55, 14.5),
    new THREE.MeshPhysicalMaterial({ color: 0xe10600, roughness: 0.28, metalness: 0.25, clearcoat: 0.6 })
  );
  roof.position.set(0, 5.4, 0.5);
  roof.castShadow = true;

  const fasciaSign = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 2.1),
    new THREE.MeshBasicMaterial({ map: textures.cafeSignMap })
  );
  fasciaSign.position.set(0, 5.55, 7.82);

  // Café Outdoor Patio Tables + Parasol Umbrellas
  const tableMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.45 });
  for (let u = -12; u <= 12; u += 6) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), trussMat);
    pole.position.set(u, 1.4, 4.6);
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: u % 12 === 0 ? 0xe10600 : 0xffffff, roughness: 0.65 })
    );
    canopy.position.set(u, 2.65, 4.6);
    canopy.castShadow = true;

    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.06, 12), tableMat);
    tableTop.position.set(u, 1.05, 4.6);
    pavilion.add(pole, canopy, tableTop);
  }
  pavilion.add(pitPlinth, deck, hall, roof, fasciaSign);
  scene.add(pavilion);

  // Race Control & Timing Observation Tower at Turn 1 Entry
  const towerTrackPt = trackCurve.getPointAt(0.045);
  const towerTan = trackCurve.getTangentAt(0.045).normalize();
  const towerRight = new THREE.Vector3().crossVectors(towerTan, upVec).normalize();
  const towerPos = towerTrackPt.clone().addScaledVector(towerRight, -roadHalfWidth - 15.5);
  towerPos.y = terrainHeightAt(towerPos.x, towerPos.z);

  const raceTower = new THREE.Group();
  raceTower.position.copy(towerPos);
  raceTower.lookAt(towerTrackPt.x, towerPos.y, towerTrackPt.z);

  const towerCore = new THREE.Mesh(new THREE.BoxGeometry(5.2, 13.5, 5.2), new THREE.MeshStandardMaterial({ color: 0x22252e, roughness: 0.5 }));
  towerCore.position.y = 5.5;
  towerCore.castShadow = true;
  const towerGlassDeck = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 2.8, 7.2),
    cafeWindowMat
  );
  towerGlassDeck.position.y = 11.4;
  const towerCap = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.55, 7.8), new THREE.MeshStandardMaterial({ color: 0xe10600, roughness: 0.35 }));
  towerCap.position.y = 13.1;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.5, 8), trussMat);
  mast.position.y = 15.5;
  raceTower.add(towerCore, towerGlassDeck, towerCap, mast);
  scene.add(raceTower);

  // 12. Tiered Grandstands Facing Track
  const spectatorSeats: { x: number; y: number; z: number; rotY: number }[] = [];

  const createGrandstand = (
    worldPos: THREE.Vector3,
    faceTarget: THREE.Vector3,
    length: number,
    tiers: number,
    covered: boolean
  ) => {
    const gs = new THREE.Group();
    gs.position.copy(worldPos);
    gs.lookAt(faceTarget.x, worldPos.y, faceTarget.z);

    gs.updateMatrixWorld();
    const worldForward = new THREE.Vector3(0, 0, 1).applyQuaternion(gs.quaternion);
    const faceYaw = Math.atan2(worldForward.x, worldForward.z);

    const baseDepth = tiers * 1.4 + 2.0;
    const basePlinth = new THREE.Mesh(
      new THREE.BoxGeometry(length + 0.6, 10.0, baseDepth),
      new THREE.MeshStandardMaterial({ color: 0x282b33, roughness: 0.88 })
    );
    basePlinth.position.set(0, -4.4, -baseDepth * 0.5 + 1.2);
    basePlinth.receiveShadow = true;
    gs.add(basePlinth);

    const frontWall = new THREE.Mesh(
      new THREE.BoxGeometry(length + 0.6, 1.4, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x1d2026, roughness: 0.72 })
    );
    frontWall.position.set(0, 0.7, 1.15);
    gs.add(frontWall);

    const glassRail = new THREE.Mesh(
      new THREE.BoxGeometry(length, 0.85, 0.06),
      new THREE.MeshPhysicalMaterial({ color: 0x9ec5e8, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.2 })
    );
    glassRail.position.set(0, 1.75, 1.15);
    gs.add(glassRail);

    const sponsorTrim = new THREE.Mesh(
      new THREE.PlaneGeometry(length - 0.6, 1.1),
      new THREE.MeshBasicMaterial({ map: textures.bannerMap })
    );
    sponsorTrim.position.set(0, 0.78, 1.4);
    gs.add(sponsorTrim);

    for (let tier = 0; tier < tiers; tier++) {
      const stepZ = -tier * 1.42;
      const stepY = 0.85 + tier * 0.74;
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(length, 0.74, 1.95),
        new THREE.MeshStandardMaterial({ color: tier % 2 === 0 ? 0x353944 : 0x2b2e38, roughness: 0.78 })
      );
      step.position.set(0, stepY, stepZ);
      step.castShadow = true;
      step.receiveShadow = true;
      gs.add(step);

      const seatStep = 1.05;
      for (let xOff = -length * 0.47; xOff <= length * 0.47; xOff += seatStep) {
        if (Math.random() > 0.15) {
          const localSeat = new THREE.Vector3(
            xOff + (Math.random() - 0.5) * 0.22,
            stepY + 0.60,
            stepZ + (Math.random() - 0.5) * 0.24
          );
          localSeat.applyQuaternion(gs.quaternion).add(worldPos);
          spectatorSeats.push({
            x: localSeat.x,
            y: localSeat.y,
            z: localSeat.z,
            rotY: faceYaw + (Math.random() - 0.5) * 0.3
          });
        }
      }
    }

    const topTierY = 0.85 + tiers * 0.74;
    const backWallZ = -(tiers - 1) * 1.42 - 1.05;
    const rearWall = new THREE.Mesh(
      new THREE.BoxGeometry(length + 0.6, topTierY + (covered ? 3.2 : 1.0), 0.35),
      new THREE.MeshStandardMaterial({ color: 0x1b1e25, roughness: 0.68 })
    );
    rearWall.position.set(0, (topTierY + (covered ? 3.2 : 1.0)) * 0.5 - 0.2, backWallZ);
    rearWall.castShadow = true;
    gs.add(rearWall);

    if (covered) {
      const roofH = topTierY + 3.4;
      const colGeo = new THREE.BoxGeometry(0.45, roofH, 0.45);
      for (let cx = -length * 0.46; cx <= length * 0.46; cx += length * 0.23) {
        const col = new THREE.Mesh(colGeo, trussMat);
        col.position.set(cx, roofH * 0.5, backWallZ + 0.2);
        col.castShadow = true;
        gs.add(col);
      }

      const canopyDepth = tiers * 1.45 + 3.6;
      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(length + 2.0, 0.38, canopyDepth),
        new THREE.MeshStandardMaterial({ color: 0x21242d, metalness: 0.62, roughness: 0.36 })
      );
      canopy.position.set(0, roofH + 0.1, -tiers * 0.62);
      canopy.rotation.x = 0.12;
      canopy.castShadow = true;
      gs.add(canopy);

      const roofFrontTrim = new THREE.Mesh(
        new THREE.BoxGeometry(length + 2.02, 0.42, 0.25),
        new THREE.MeshStandardMaterial({ color: 0xe10600, roughness: 0.38 })
      );
      roofFrontTrim.position.set(0, roofH - 0.42, -tiers * 0.62 + canopyDepth * 0.5);
      gs.add(roofFrontTrim);
    }

    scene.add(gs);
  };

  const lowerStandSample = trackCurve.getPointAt(0.085);
  const lowerStandTan = trackCurve.getTangentAt(0.085).normalize();
  const lowerStandRight = new THREE.Vector3().crossVectors(lowerStandTan, upVec).normalize();
  const lowerStandPos = lowerStandSample.clone().addScaledVector(lowerStandRight, -roadHalfWidth - 14.5);
  lowerStandPos.y = Math.max(lowerStandSample.y + 0.4, terrainHeightAt(lowerStandPos.x, lowerStandPos.z));
  createGrandstand(lowerStandPos, lowerStandSample, 44, 6, false);

  const crestStandSample = trackCurve.getPointAt(0.24);
  const crestStandTan = trackCurve.getTangentAt(0.24).normalize();
  const crestStandRight = new THREE.Vector3().crossVectors(crestStandTan, upVec).normalize();
  const crestStandPos = crestStandSample.clone().addScaledVector(crestStandRight, -roadHalfWidth - 17.5);
  crestStandPos.y = Math.max(crestStandSample.y + 1.1, terrainHeightAt(crestStandPos.x, crestStandPos.z));
  createGrandstand(crestStandPos, crestStandSample, 36, 7, true);

  const straightStandSample = trackCurve.getPointAt(0.015);
  const straightStandTan = trackCurve.getTangentAt(0.015).normalize();
  const straightStandRight = new THREE.Vector3().crossVectors(straightStandTan, upVec).normalize();
  const straightStandPos = straightStandSample.clone().addScaledVector(straightStandRight, roadHalfWidth + 16.0);
  straightStandPos.y = Math.max(straightStandSample.y + 0.3, terrainHeightAt(straightStandPos.x, straightStandPos.z));
  createGrandstand(straightStandPos, straightStandSample, 30, 5, true);

  const torsoGeo = new THREE.BoxGeometry(0.42, 0.52, 0.26);
  const headGeo = new THREE.SphereGeometry(0.145, 7, 6);
  headGeo.translate(0, 0.37, 0);
  const spectatorGeo = mergeSimpleGeometries([torsoGeo, headGeo]);
  torsoGeo.dispose();
  headGeo.dispose();

  const spectatorMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
  const crowdInst = new THREE.InstancedMesh(spectatorGeo, spectatorMat, spectatorSeats.length);
  const crowdPalette = [0x991b1b, 0xcbd5e1, 0x1e293b, 0x1e3a8a, 0x374151, 0xb45309, 0x4b5563, 0x7f1d1d];
  const crowdCol = new THREE.Color();
  spectatorSeats.forEach((seat, idx) => {
    const s = 0.86 + Math.random() * 0.22;
    dummy.position.set(seat.x, seat.y, seat.z);
    dummy.rotation.set(0, seat.rotY, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    crowdInst.setMatrixAt(idx, dummy.matrix);
    crowdCol.setHex(crowdPalette[Math.floor(Math.random() * crowdPalette.length)]);
    crowdInst.setColorAt(idx, crowdCol);
  });
  crowdInst.instanceMatrix.needsUpdate = true;
  if (crowdInst.instanceColor) crowdInst.instanceColor.needsUpdate = true;
  crowdInst.computeBoundingSphere();
  scene.add(crowdInst);

  // 13. Trackside Floodlight Towers + Genuine Night GP SpotLights
  const poleCount = 16;
  const poleInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.14, 0.22, 10.5, 8),
    trussMat,
    poleCount
  );
  const floodLampMat = new THREE.MeshBasicMaterial({ color: 0x8f9aa6 });
  const lampInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.5, 0.45, 0.55),
    floodLampMat,
    poleCount
  );

  const floodLights: THREE.PointLight[] = [];
  const floodLightIndices = new Set([0, 4, 8, 12]);

  for (let i = 0; i < poleCount; i++) {
    const t = i / poleCount;
    const pt = trackCurve.getPointAt(t);
    const tan = trackCurve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, upVec).normalize();
    const pos = pt.clone().addScaledVector(right, roadHalfWidth + 7.6);

    dummy.position.set(pos.x, pos.y + 5.25, pos.z);
    dummy.rotation.set(0, Math.atan2(tan.x, tan.z), 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(pos.x, pos.y + 10.6, pos.z);
    dummy.updateMatrix();
    lampInst.setMatrixAt(i, dummy.matrix);

    if (floodLightIndices.has(i)) {
      const pLight = new THREE.PointLight(0xfff0d4, 0, 68, 1.35);
      pLight.position.set(pos.x - right.x * 2.5, pos.y + 10.2, pos.z - right.z * 2.5);
      scene.add(pLight);
      floodLights.push(pLight);
    }
  }
  poleInst.instanceMatrix.needsUpdate = true;
  lampInst.instanceMatrix.needsUpdate = true;
  poleInst.computeBoundingSphere();
  lampInst.computeBoundingSphere();
  scene.add(poleInst, lampInst);

  onProgress?.(86, 'Planting natural Bengaluru canopy trees & trackside turf...');

  // 14. Instanced 3D Grass Blade Clusters
  const bladeA = new THREE.PlaneGeometry(0.92, 0.52);
  bladeA.translate(0, 0.24, 0);
  const bladeB = new THREE.PlaneGeometry(0.92, 0.52);
  bladeB.rotateY(Math.PI / 3);
  bladeB.translate(0, 0.24, 0);
  const bladeC = new THREE.PlaneGeometry(0.92, 0.52);
  bladeC.rotateY(-Math.PI / 3);
  bladeC.translate(0, 0.24, 0);
  const grassClusterGeo = mergeSimpleGeometries([bladeA, bladeB, bladeC]);
  bladeA.dispose();
  bladeB.dispose();
  bladeC.dispose();

  const grassClusterMat = new THREE.MeshStandardMaterial({
    map: textures.grassBladeMap,
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0.01
  });
  applyFoliageWindShader(grassClusterMat, shaderUniforms, 0.13, 0.04, 'grass');

  const grassTransforms: { x: number; y: number; z: number; s: number; rot: number }[] = [];
  for (let i = 0; i < 2450; i++) {
    const t = Math.random();
    const pt = trackCurve.getPointAt(t);
    const tan = trackCurve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, upVec).normalize();

    const isInner = Math.random() > 0.45;
    const minOff = isInner ? roadHalfWidth + 6.4 : roadHalfWidth + 7.5;
    const maxOff = isInner ? roadHalfWidth + 24.0 : roadHalfWidth + 26.0;
    const lat = (isInner ? -1 : 1) * (minOff + Math.random() * (maxOff - minOff));

    const gx = pt.x + right.x * lat;
    const gz = pt.z + right.z * lat;

    if (
      Math.hypot(gx - pavilionPos.x, gz - pavilionPos.z) < 23 ||
      Math.hypot(gx - lowerStandPos.x, gz - lowerStandPos.z) < 24 ||
      Math.hypot(gx - crestStandPos.x, gz - crestStandPos.z) < 22 ||
      Math.hypot(gx - straightStandPos.x, gz - straightStandPos.z) < 18 ||
      Math.hypot(gx - towerPos.x, gz - towerPos.z) < 9
    ) {
      continue;
    }

    const gy = terrainHeightAt(gx, gz);
    grassTransforms.push({
      x: gx,
      y: gy - 0.04,
      z: gz,
      s: 0.78 + Math.random() * 0.72,
      rot: Math.random() * Math.PI * 2
    });
  }

  const grassInst = new THREE.InstancedMesh(grassClusterGeo, grassClusterMat, grassTransforms.length);
  const grassHue = new THREE.Color();
  grassTransforms.forEach((gt, idx) => {
    dummy.position.set(gt.x, gt.y, gt.z);
    dummy.rotation.set(0, gt.rot, 0);
    dummy.scale.set(gt.s, gt.s * (0.85 + Math.random() * 0.35), gt.s);
    dummy.updateMatrix();
    grassInst.setMatrixAt(idx, dummy.matrix);
    grassHue.setHSL(0.25 + (Math.random() - 0.5) * 0.04, 0.38 + Math.random() * 0.14, 0.32 + Math.random() * 0.11);
    grassInst.setColorAt(idx, grassHue);
  });
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  grassInst.computeBoundingSphere();
  scene.add(grassInst);

  // 15. Natural Bengaluru Flora (Rain Trees / Gulmohar + Tropical Palms + Broadleaf Trees + Shrubs + Granite Rocks)
  const isClearOfTrackAndStands = (px: number, pz: number, minTrackClearance = roadHalfWidth + 13.5) => {
    for (let i = 0; i < samples.length; i += 3) {
      const sp = samples[i].point;
      if (Math.hypot(px - sp.x, pz - sp.z) < minTrackClearance) return false;
    }
    if (
      Math.hypot(px - pavilionPos.x, pz - pavilionPos.z) < 25 ||
      Math.hypot(px - lowerStandPos.x, pz - lowerStandPos.z) < 27 ||
      Math.hypot(px - crestStandPos.x, pz - crestStandPos.z) < 25 ||
      Math.hypot(px - straightStandPos.x, pz - straightStandPos.z) < 21 ||
      Math.hypot(px - towerPos.x, pz - towerPos.z) < 10
    ) {
      return false;
    }
    return true;
  };

  const rainTrees: { x: number; y: number; z: number; s: number }[] = [];
  const palmTrees: { x: number; y: number; z: number; s: number }[] = [];
  const broadleafTrees: { x: number; y: number; z: number; s: number }[] = [];
  const bushes: { x: number; y: number; z: number; s: number }[] = [];

  let attempts = 0;
  while (rainTrees.length + palmTrees.length + broadleafTrees.length < 480 && attempts < 3200) {
    attempts++;
    const angle = Math.random() * Math.PI * 2;
    const dist = 26 + Math.random() * 220;
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;
    if (!isClearOfTrackAndStands(tx, tz)) continue;

    const ty = terrainHeightAt(tx, tz);
    const roll = Math.random();
    if (roll < 0.44 && rainTrees.length < 220) {
      rainTrees.push({ x: tx, y: ty, z: tz, s: 0.9 + Math.random() * 0.85 });
    } else if (roll < 0.68 && palmTrees.length < 110) {
      palmTrees.push({ x: tx, y: ty, z: tz, s: 0.85 + Math.random() * 0.65 });
    } else if (broadleafTrees.length < 150) {
      broadleafTrees.push({ x: tx, y: ty, z: tz, s: 0.85 + Math.random() * 0.72 });
    }
  }

  let bushAttempts = 0;
  while (bushes.length < 240 && bushAttempts < 1400) {
    bushAttempts++;
    const t = Math.random();
    const pt = trackCurve.getPointAt(t);
    const tan = trackCurve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tan, upVec).normalize();
    const lat = (Math.random() > 0.5 ? 1 : -1) * (roadHalfWidth + 9.5 + Math.random() * 24);
    const bx = pt.x + right.x * lat;
    const bz = pt.z + right.z * lat;
    if (!isClearOfTrackAndStands(bx, bz, roadHalfWidth + 8.8)) continue;
    bushes.push({ x: bx, y: terrainHeightAt(bx, bz), z: bz, s: 0.65 + Math.random() * 0.85 });
  }

  const barkMat = new THREE.MeshStandardMaterial({
    map: textures.barkMap,
    roughness: 0.94,
    metalness: 0.01
  });
  const foliageMat = new THREE.MeshStandardMaterial({
    map: textures.foliageMap,
    roughness: 0.9,
    metalness: 0.01
  });
  applyFoliageWindShader(foliageMat, shaderUniforms, 0.045, 3.0, 'trees');

  // A. Bengaluru Rain / Gulmohar Spreading Canopy Trees (Forked trunk + wide umbrella canopy)
  const mainStem = new THREE.CylinderGeometry(0.24, 0.44, 3.6, 7);
  mainStem.translate(0, 1.8, 0);
  const branchL = new THREE.CylinderGeometry(0.14, 0.22, 2.6, 6);
  branchL.rotateZ(0.48);
  branchL.translate(-0.7, 3.7, 0.15);
  const branchR = new THREE.CylinderGeometry(0.14, 0.22, 2.5, 6);
  branchR.rotateZ(-0.46);
  branchR.translate(0.7, 3.6, -0.15);
  const rainTrunkGeo = mergeSimpleGeometries([mainStem, branchL, branchR]);
  mainStem.dispose();
  branchL.dispose();
  branchR.dispose();

  const can1 = new THREE.IcosahedronGeometry(2.8, 1);
  can1.scale(1.35, 0.52, 1.35);
  can1.translate(0, 5.2, 0);
  const can2 = new THREE.IcosahedronGeometry(2.1, 1);
  can2.scale(1.25, 0.50, 1.2);
  can2.translate(-1.5, 4.7, 0.7);
  const can3 = new THREE.IcosahedronGeometry(2.0, 1);
  can3.scale(1.25, 0.50, 1.2);
  can3.translate(1.5, 4.8, -0.6);
  const rainCrownGeo = mergeSimpleGeometries([can1, can2, can3]);
  can1.dispose();
  can2.dispose();
  can3.dispose();

  const rainTrunkInst = new THREE.InstancedMesh(rainTrunkGeo, barkMat, rainTrees.length);
  const rainCrownInst = new THREE.InstancedMesh(rainCrownGeo, foliageMat, rainTrees.length);
  const treeColor = new THREE.Color();

  rainTrees.forEach((rt, idx) => {
    const rot = Math.random() * Math.PI * 2;
    dummy.position.set(rt.x, rt.y, rt.z);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(rt.s, rt.s, rt.s);
    dummy.updateMatrix();
    rainTrunkInst.setMatrixAt(idx, dummy.matrix);
    rainCrownInst.setMatrixAt(idx, dummy.matrix);

    // Subtle mix of deep rain-tree canopy greens & occasional warm Gulmohar rust-crimson blossoms
    if (idx % 9 === 0) {
      treeColor.setHSL(0.03 + Math.random() * 0.03, 0.58, 0.34);
    } else {
      treeColor.setHSL(0.27 + (Math.random() - 0.5) * 0.04, 0.34 + Math.random() * 0.14, 0.21 + Math.random() * 0.09);
    }
    rainCrownInst.setColorAt(idx, treeColor);
  });
  rainTrunkInst.instanceMatrix.needsUpdate = true;
  rainCrownInst.instanceMatrix.needsUpdate = true;
  if (rainCrownInst.instanceColor) rainCrownInst.instanceColor.needsUpdate = true;
  rainTrunkInst.castShadow = false;
  rainCrownInst.castShadow = false;
  rainTrunkInst.computeBoundingSphere();
  rainCrownInst.computeBoundingSphere();
  scene.add(rainTrunkInst, rainCrownInst);

  // B. Tropical Palms (Curved slender trunk + feathered alpha-cutout palm fronds)
  const pSeg1 = new THREE.CylinderGeometry(0.18, 0.27, 2.8, 7);
  pSeg1.translate(0, 1.4, 0);
  const pSeg2 = new THREE.CylinderGeometry(0.14, 0.18, 2.8, 7);
  pSeg2.rotateZ(0.08);
  pSeg2.translate(-0.12, 4.0, 0);
  const pSeg3 = new THREE.CylinderGeometry(0.10, 0.14, 2.4, 7);
  pSeg3.rotateZ(0.14);
  pSeg3.translate(-0.34, 6.2, 0);
  const palmTrunkGeo = mergeSimpleGeometries([pSeg1, pSeg2, pSeg3]);
  pSeg1.dispose();
  pSeg2.dispose();
  pSeg3.dispose();

  const frondPlanes: THREE.BufferGeometry[] = [];
  for (let f = 0; f < 6; f++) {
    const fg = new THREE.PlaneGeometry(1.6, 3.2);
    fg.translate(0, 1.6, 0);
    fg.rotateX(Math.PI * 0.34);
    fg.rotateY((f / 6) * Math.PI * 2);
    fg.translate(-0.48, 7.2, 0);
    frondPlanes.push(fg);
  }
  const palmCrownGeo = mergeSimpleGeometries(frondPlanes);
  frondPlanes.forEach((f) => f.dispose());

  const palmMat = new THREE.MeshStandardMaterial({
    map: textures.palmFrondMap,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.78,
    metalness: 0.02
  });
  applyFoliageWindShader(palmMat, shaderUniforms, 0.09, 5.5, 'palms');

  const palmTrunkInst = new THREE.InstancedMesh(palmTrunkGeo, barkMat, palmTrees.length);
  const palmCrownInst = new THREE.InstancedMesh(palmCrownGeo, palmMat, palmTrees.length);
  palmTrees.forEach((pt, idx) => {
    const rot = Math.random() * Math.PI * 2;
    dummy.position.set(pt.x, pt.y, pt.z);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(pt.s, pt.s, pt.s);
    dummy.updateMatrix();
    palmTrunkInst.setMatrixAt(idx, dummy.matrix);
    palmCrownInst.setMatrixAt(idx, dummy.matrix);
  });
  palmTrunkInst.instanceMatrix.needsUpdate = true;
  palmCrownInst.instanceMatrix.needsUpdate = true;
  palmTrunkInst.castShadow = false;
  palmTrunkInst.computeBoundingSphere();
  palmCrownInst.computeBoundingSphere();
  scene.add(palmTrunkInst, palmCrownInst);

  // C. Broadleaf Neem / Evergreen Woodland Trees
  const oakTrunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 3.6, 8);
  oakTrunkGeo.translate(0, 1.8, 0);
  const lobe1 = new THREE.IcosahedronGeometry(2.3, 1);
  lobe1.translate(0, 4.6, 0);
  const lobe2 = new THREE.IcosahedronGeometry(1.75, 1);
  lobe2.translate(1.2, 4.1, 0.6);
  const lobe3 = new THREE.IcosahedronGeometry(1.65, 1);
  lobe3.translate(-1.1, 4.2, -0.7);
  const oakCrownGeo = mergeSimpleGeometries([lobe1, lobe2, lobe3]);
  lobe1.dispose();
  lobe2.dispose();
  lobe3.dispose();

  const oakTrunkInst = new THREE.InstancedMesh(oakTrunkGeo, barkMat, broadleafTrees.length);
  const oakCrownInst = new THREE.InstancedMesh(oakCrownGeo, foliageMat, broadleafTrees.length);

  broadleafTrees.forEach((ot, idx) => {
    const rot = Math.random() * Math.PI * 2;
    dummy.position.set(ot.x, ot.y, ot.z);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(ot.s, ot.s, ot.s);
    dummy.updateMatrix();
    oakTrunkInst.setMatrixAt(idx, dummy.matrix);
    oakCrownInst.setMatrixAt(idx, dummy.matrix);

    treeColor.setHSL(0.26 + (Math.random() - 0.5) * 0.05, 0.36 + Math.random() * 0.14, 0.22 + Math.random() * 0.1);
    oakCrownInst.setColorAt(idx, treeColor);
  });
  oakTrunkInst.instanceMatrix.needsUpdate = true;
  oakCrownInst.instanceMatrix.needsUpdate = true;
  if (oakCrownInst.instanceColor) oakCrownInst.instanceColor.needsUpdate = true;
  oakTrunkInst.castShadow = false;
  oakCrownInst.castShadow = false;
  oakTrunkInst.computeBoundingSphere();
  oakCrownInst.computeBoundingSphere();
  scene.add(oakTrunkInst, oakCrownInst);

  // D. Trackside Shrubs & Hedges
  const bushGeo = new THREE.IcosahedronGeometry(1.12, 1);
  const bushInst = new THREE.InstancedMesh(bushGeo, foliageMat, bushes.length);
  bushes.forEach((bs, idx) => {
    dummy.position.set(bs.x, bs.y + 0.45 * bs.s, bs.z);
    dummy.rotation.set(0, Math.random() * Math.PI, 0);
    dummy.scale.set(bs.s * 1.25, bs.s * 0.72, bs.s * 1.15);
    dummy.updateMatrix();
    bushInst.setMatrixAt(idx, dummy.matrix);
    treeColor.setHSL(0.26 + (Math.random() - 0.5) * 0.04, 0.38 + Math.random() * 0.12, 0.23 + Math.random() * 0.1);
    bushInst.setColorAt(idx, treeColor);
  });
  bushInst.instanceMatrix.needsUpdate = true;
  if (bushInst.instanceColor) bushInst.instanceColor.needsUpdate = true;
  bushInst.computeBoundingSphere();
  scene.add(bushInst);

  // E. Granite Outcrops on outer Bengaluru rocky ridges
  const rockInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.6, 0),
    new THREE.MeshStandardMaterial({ color: 0x5c5b56, roughness: 0.94, metalness: 0.05 }),
    36
  );
  for (let r = 0; r < 36; r++) {
    const ang = (r / 36) * Math.PI * 2 + Math.random() * 0.12;
    const rad = 118 + Math.random() * 68;
    const rx = Math.cos(ang) * rad;
    const rz = Math.sin(ang) * rad;
    const rs = 0.7 + Math.random() * 1.2;
    dummy.position.set(rx, terrainHeightAt(rx, rz) + 0.2, rz);
    dummy.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 2);
    dummy.scale.set(rs * 1.2, rs * 0.65, rs);
    dummy.updateMatrix();
    rockInst.setMatrixAt(r, dummy.matrix);
  }
  rockInst.instanceMatrix.needsUpdate = true;
  rockInst.computeBoundingSphere();
  scene.add(rockInst);

  // 16. Time-of-Day Preset Switcher (Genuine Lighting Transformation)
  const applyTimeOfDay = (mode: TimeOfDay, sc: THREE.Scene) => {
    if (mode === 'daylight') {
      skyUniforms.uZenithColor.value.set(0x2867b2);
      skyUniforms.uHorizonColor.value.set(0xc8deee);
      skyUniforms.uGroundColor.value.set(0x3a4830);
      skyUniforms.uSunDirection.value.set(0.45, 0.72, -0.52).normalize();
      skyUniforms.uSunColor.value.set(0xfff5e2);
      skyUniforms.uCloudTint.value.set(0xf6f8fa);
      skyUniforms.uCloudShadow.value.set(0xb6c4d2);
      skyUniforms.uStarVisibility.value = 0.0;
      sunOffset.set(48, 84, -44);
      sunLight.color.set(0xfff5e4);
      sunLight.intensity = 2.35;
      hemiLight.color.set(0xd9e8f5);
      hemiLight.groundColor.set(0x2b3320);
      hemiLight.intensity = 0.65;
      rimLight.color.set(0xc7dcf2);
      rimLight.intensity = 0.52;
      floodLampMat.color.set(0x8f9aa6);
      cafeWindowMat.emissiveIntensity = 0.2;
      floodLights.forEach((fl) => {
        fl.intensity = 0;
      });
      sc.fog = new THREE.FogExp2(0xc4dbed, 0.00145);
    } else if (mode === 'sunset') {
      skyUniforms.uZenithColor.value.set(0x1f3a60);
      skyUniforms.uHorizonColor.value.set(0xea935d);
      skyUniforms.uGroundColor.value.set(0x292328);
      skyUniforms.uSunDirection.value.set(0.65, 0.22, -0.72).normalize();
      skyUniforms.uSunColor.value.set(0xffd092);
      skyUniforms.uCloudTint.value.set(0xffc0a0);
      skyUniforms.uCloudShadow.value.set(0x916764);
      skyUniforms.uStarVisibility.value = 0.0;
      sunOffset.set(62, 40, -68);
      sunLight.color.set(0xffdcb0);
      sunLight.intensity = 2.35;
      hemiLight.color.set(0xd8e6f7);
      hemiLight.groundColor.set(0x2f3b27);
      hemiLight.intensity = 0.66;
      rimLight.color.set(0x9ec5ff);
      rimLight.intensity = 0.78;
      floodLampMat.color.set(0xffe0aa);
      cafeWindowMat.emissiveIntensity = 0.65;
      floodLights.forEach((fl) => {
        fl.intensity = 18;
      });
      sc.fog = new THREE.FogExp2(0xd68c65, 0.0019);
    } else {
      skyUniforms.uZenithColor.value.set(0x060914);
      skyUniforms.uHorizonColor.value.set(0x181d30);
      skyUniforms.uGroundColor.value.set(0x0b0c12);
      skyUniforms.uSunDirection.value.set(-0.5, 0.35, -0.7).normalize();
      skyUniforms.uSunColor.value.set(0xb8c8e8);
      skyUniforms.uCloudTint.value.set(0x23293d);
      skyUniforms.uCloudShadow.value.set(0x141826);
      skyUniforms.uStarVisibility.value = 1.0;
      sunOffset.set(-48, 62, -48);
      sunLight.color.set(0x9fb8e0);
      sunLight.intensity = 0.85;
      hemiLight.color.set(0x3b4e78);
      hemiLight.groundColor.set(0x12151e);
      hemiLight.intensity = 0.68;
      rimLight.color.set(0xe10600);
      rimLight.intensity = 0.95;
      floodLampMat.color.set(0xfff6dc);
      cafeWindowMat.emissiveIntensity = 1.35;
      floodLights.forEach((fl) => {
        fl.intensity = 135;
      });
      sc.fog = new THREE.FogExp2(0x111524, 0.0028);
    }
  };

  applyTimeOfDay('daylight', scene);

  // 17. Dynamic Graphics Scaling (Vegetation Density + Selective Shadows)
  let currentShadowRes = 2048;
  const applyGraphicsSettings = (graphics: GraphicsSettings, swGl: boolean) => {
    const densityMap: Record<GraphicsSettings['vegetationDensity'], number> = {
      low: 0.28,
      medium: 0.52,
      high: 0.80,
      ultra: 1.0
    };
    const ratio = densityMap[graphics.vegetationDensity];

    grassInst.count = Math.max(180, Math.floor(grassTransforms.length * ratio));
    rainTrunkInst.count = Math.max(40, Math.floor(rainTrees.length * ratio));
    rainCrownInst.count = rainTrunkInst.count;
    palmTrunkInst.count = Math.max(20, Math.floor(palmTrees.length * ratio));
    palmCrownInst.count = palmTrunkInst.count;
    oakTrunkInst.count = Math.max(25, Math.floor(broadleafTrees.length * ratio));
    oakCrownInst.count = oakTrunkInst.count;
    bushInst.count = Math.max(35, Math.floor(bushes.length * ratio));

    const enableShadow = !swGl && graphics.shadowQuality !== 'off';
    sunLight.castShadow = enableShadow;
    tireWallInst.castShadow = enableShadow && graphics.shadowQuality === 'high';
    outerBarrier.castShadow = enableShadow && graphics.shadowQuality !== 'low';
    innerBarrier.castShadow = enableShadow && graphics.shadowQuality !== 'low';

    const targetRes =
      graphics.shadowQuality === 'low' ? 512 : graphics.shadowQuality === 'medium' ? 1024 : 2048;
    if (enableShadow && targetRes !== currentShadowRes) {
      currentShadowRes = targetRes;
      sunLight.shadow.mapSize.set(targetRes, targetRes);
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
    }
  };

  const updateShadowFocus = (x: number, y: number, z: number) => {
    const sx = Math.round(x * 2) * 0.5;
    const sy = Math.round(y * 2) * 0.5;
    const sz = Math.round(z * 2) * 0.5;
    sunLight.target.position.set(sx, sy, sz);
    sunLight.position.set(sx + sunOffset.x, sy + sunOffset.y, sz + sunOffset.z);
  };

  const getSurfaceTypeAt = (signedLateral: number, tVal: number): SurfaceType => {
    const absLat = Math.abs(signedLateral);
    if (absLat <= roadHalfWidth) return 'asphalt';
    if (absLat <= roadHalfWidth + 1.1) return 'kerb';

    // Pit apron
    if (tVal >= 0.89 && tVal <= 0.99 && signedLateral < -roadHalfWidth - 1.05 && signedLateral >= -roadHalfWidth - 6.8) {
      return 'asphalt';
    }
    // Painted paved runoff aprons
    if (
      (tVal >= 0.08 && tVal <= 0.34 && signedLateral > roadHalfWidth + 1.05 && signedLateral <= roadHalfWidth + 6.4) ||
      (tVal >= 0.14 && tVal <= 0.32 && signedLateral < -roadHalfWidth - 1.05 && signedLateral >= -roadHalfWidth - 5.2) ||
      (tVal >= 0.58 && tVal <= 0.74 && signedLateral > roadHalfWidth + 1.05 && signedLateral <= roadHalfWidth + 5.6)
    ) {
      return 'asphalt';
    }
    // Gravel runoff traps
    if (
      ((tVal >= 0.35 && tVal <= 0.56) || (tVal >= 0.75 && tVal <= 0.89)) &&
      signedLateral > roadHalfWidth + 1.05 &&
      signedLateral <= roadHalfWidth + 5.3
    ) {
      return 'gravel';
    }

    return 'grass';
  };

  const getTrackSampleAt = (tVal: number): TrackSample => {
    const normT = ((tVal % 1) + 1) % 1;
    const idx = Math.floor(normT * trackSegments) % trackSegments;
    return samples[idx];
  };

  const formatSampleResult = (bestIdx: number, minSq: number, x: number, z: number) => {
    const sample = samples[bestIdx];
    const dist = Math.sqrt(minSq);
    const dx = x - sample.point.x;
    const dz = z - sample.point.z;
    const signedLateral = dx * sample.right.x + dz * sample.right.z;
    return { sample, dist, signedLateral };
  };

  const findClosestTrackSample = (x: number, z: number) => {
    let bestIdx = 0;
    let minSq = Infinity;
    for (let i = 0; i < samples.length; i++) {
      const p = samples[i].point;
      const dx = x - p.x;
      const dz = z - p.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minSq) {
        minSq = dSq;
        bestIdx = i;
      }
    }
    return formatSampleResult(bestIdx, minSq, x, z);
  };

  const findClosestTrackSampleNear = (x: number, z: number, hintT: number) => {
    const centerIdx = ((Math.round(hintT * trackSegments) % trackSegments) + trackSegments) % trackSegments;
    let bestIdx = centerIdx;
    let minSq = Infinity;
    for (let offset = -14; offset <= 14; offset++) {
      const idx = (centerIdx + offset + trackSegments) % trackSegments;
      const p = samples[idx].point;
      const dx = x - p.x;
      const dz = z - p.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minSq) {
        minSq = dSq;
        bestIdx = idx;
      }
    }
    // Fallback to full scan only if kart jumped >14m away from hinted track window
    if (minSq > 196) {
      return findClosestTrackSample(x, z);
    }
    return formatSampleResult(bestIdx, minSq, x, z);
  };

  const dispose = () => {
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
  };

  onProgress?.(94, 'Track geometry compiled & verified.');

  return {
    trackCurve,
    roadHalfWidth,
    samples,
    boostPads,
    gantryLightMats,
    skyMaterial,
    sunLight,
    hemiLight,
    rimLight,
    floodLampMat,
    shaderUniforms,
    applyTimeOfDay,
    applyGraphicsSettings,
    updateShadowFocus,
    terrainHeightAt,
    getSurfaceTypeAt,
    getTrackSampleAt,
    findClosestTrackSample,
    findClosestTrackSampleNear,
    dispose
  };
}
