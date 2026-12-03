import * as THREE from 'three';
import { CameraMode, CameraSettings } from './gameState';
import { TrackEnvironmentBundle } from './trackEnvironment';

// Reusable module-scope helpers (Zero GC)
const _desiredPos = new THREE.Vector3();
const _desiredLook = new THREE.Vector3();
const _cinCamWorld = new THREE.Vector3();

// Trackside TV Broadcast Cameras placed along iconic Bengaluru circuit sectors
const TRACKSIDE_CAMS: { tStart: number; tEnd: number; camT: number; lateral: number; height: number }[] = [
  { tStart: 0.0, tEnd: 0.16, camT: 0.075, lateral: -13.5, height: 5.4 },
  { tStart: 0.16, tEnd: 0.36, camT: 0.26, lateral: 14.0, height: 6.2 },
  { tStart: 0.36, tEnd: 0.56, camT: 0.46, lateral: -13.0, height: 4.8 },
  { tStart: 0.56, tEnd: 0.76, camT: 0.66, lateral: 14.2, height: 5.8 },
  { tStart: 0.76, tEnd: 1.0, camT: 0.92, lateral: -12.8, height: 5.0 }
];

export interface CameraRigController {
  snapToTarget: (
    camera: THREE.PerspectiveCamera,
    kartPos: THREE.Vector3,
    kartYaw: number,
    mode: CameraMode,
    env: TrackEnvironmentBundle,
    settings: CameraSettings
  ) => void;
  updateCamera: (
    camera: THREE.PerspectiveCamera,
    kartPos: THREE.Vector3,
    kartYaw: number,
    kartPitch: number,
    steerAngle: number,
    speedMs: number,
    maxSpeedMs: number,
    kartT: number,
    mode: CameraMode,
    env: TrackEnvironmentBundle,
    settings: CameraSettings,
    dt: number,
    elapsed: number
  ) => void;
}

export function createCameraController(): CameraRigController {
  let currentLook = new THREE.Vector3();
  let initialized = false;
  let lastCinematicIdx = -1;

  const computeTarget = (
    kartPos: THREE.Vector3,
    kartYaw: number,
    kartPitch: number,
    steerAngle: number,
    speedMs: number,
    maxSpeedMs: number,
    kartT: number,
    mode: CameraMode,
    env: TrackEnvironmentBundle,
    elapsed: number
  ) => {
    const fwdX = Math.sin(kartYaw);
    const fwdZ = Math.cos(kartYaw);
    const rightX = Math.cos(kartYaw);
    const rightZ = -Math.sin(kartYaw);
    const speedRatio = THREE.MathUtils.clamp(Math.abs(speedMs) / Math.max(1, maxSpeedMs), 0, 1.1);

    if (mode === 'driver') {
      // Driver Helmet POV: seated just behind helmet visor looking over Nassau plate & hands
      _desiredPos.set(
        kartPos.x - fwdX * 0.14 + rightX * (steerAngle * 0.05),
        kartPos.y + 1.05,
        kartPos.z - fwdZ * 0.14 + rightZ * (steerAngle * 0.05)
      );
      _desiredLook.set(
        kartPos.x + fwdX * 18.0 + rightX * (steerAngle * 2.2),
        kartPos.y + 0.88 - kartPitch * 6.0,
        kartPos.z + fwdZ * 18.0 + rightZ * (steerAngle * 2.2)
      );
    } else if (mode === 'tcam') {
      // Authentic F1 Roll-Hoop T-Cam overlooking driver helmet & front slicks
      _desiredPos.set(
        kartPos.x - fwdX * 0.52,
        kartPos.y + 1.54,
        kartPos.z - fwdZ * 0.52
      );
      _desiredLook.set(
        kartPos.x + fwdX * 14.0,
        kartPos.y + 0.72 - kartPitch * 5.0,
        kartPos.z + fwdZ * 14.0
      );
    } else if (mode === 'heli') {
      // Elevated Helicopter Broadcast Tracking Shot
      _desiredPos.set(
        kartPos.x + Math.cos(elapsed * 0.25) * 14.0,
        kartPos.y + 13.5,
        kartPos.z + Math.sin(elapsed * 0.25) * 14.0
      );
      _desiredLook.set(kartPos.x + fwdX * 3.0, kartPos.y + 0.4, kartPos.z + fwdZ * 3.0);
    } else if (mode === 'cinematic') {
      // Auto-switching Trackside Broadcast Cameras
      let camIdx = 0;
      for (let i = 0; i < TRACKSIDE_CAMS.length; i++) {
        if (kartT >= TRACKSIDE_CAMS[i].tStart && kartT <= TRACKSIDE_CAMS[i].tEnd) {
          camIdx = i;
          break;
        }
      }
      const cfg = TRACKSIDE_CAMS[camIdx];
      const camAnchor = env.getTrackSampleAt(cfg.camT);
      _cinCamWorld.set(
        camAnchor.point.x + camAnchor.right.x * cfg.lateral,
        camAnchor.point.y + cfg.height,
        camAnchor.point.z + camAnchor.right.z * cfg.lateral
      );
      _desiredPos.copy(_cinCamWorld);
      _desiredLook.set(kartPos.x, kartPos.y + 0.55, kartPos.z);

      if (camIdx !== lastCinematicIdx) {
        lastCinematicIdx = camIdx;
        initialized = false; // Crisp broadcast camera cut!
      }
    } else {
      // Dynamic Low Motorsport Chase Camera
      const distBack = 4.65 + speedRatio * 0.85;
      _desiredPos.set(
        kartPos.x - fwdX * distBack + rightX * (steerAngle * 0.55),
        kartPos.y + 1.66 + speedRatio * 0.14,
        kartPos.z - fwdZ * distBack + rightZ * (steerAngle * 0.55)
      );
      _desiredLook.set(
        kartPos.x + fwdX * 5.8,
        kartPos.y + 0.92 - kartPitch * 2.5,
        kartPos.z + fwdZ * 5.8
      );

      // Anti-clipping barrier & terrain guard (windowed near kartT)
      const camSample = env.findClosestTrackSampleNear(_desiredPos.x, _desiredPos.z, kartT);
      const maxCamLat = env.roadHalfWidth + 3.85;
      if (Math.abs(camSample.signedLateral) > maxCamLat) {
        const sgn = Math.sign(camSample.signedLateral);
        _desiredPos.x = camSample.sample.point.x + camSample.sample.right.x * sgn * maxCamLat;
        _desiredPos.z = camSample.sample.point.z + camSample.sample.right.z * sgn * maxCamLat;
      }
      const floorY = Math.max(camSample.sample.point.y, env.terrainHeightAt(_desiredPos.x, _desiredPos.z));
      if (_desiredPos.y < floorY + 0.72) {
        _desiredPos.y = floorY + 0.72;
      }
    }
  };

  const snapToTarget: CameraRigController['snapToTarget'] = (
    camera,
    kartPos,
    kartYaw,
    mode,
    env,
    settings
  ) => {
    initialized = false;
    computeTarget(kartPos, kartYaw, 0, 0, 0, 26, 0, mode, env, 0);
    camera.position.copy(_desiredPos);
    currentLook.copy(_desiredLook);
    camera.lookAt(currentLook);
    camera.fov = settings.fov;
    camera.updateProjectionMatrix();
    initialized = true;
  };

  const updateCamera: CameraRigController['updateCamera'] = (
    camera,
    kartPos,
    kartYaw,
    kartPitch,
    steerAngle,
    speedMs,
    maxSpeedMs,
    kartT,
    mode,
    env,
    settings,
    dt,
    elapsed
  ) => {
    computeTarget(
      kartPos,
      kartYaw,
      kartPitch,
      steerAngle,
      speedMs,
      maxSpeedMs,
      kartT,
      mode,
      env,
      elapsed
    );

    const sens = THREE.MathUtils.clamp(settings.sensitivity, 0.4, 2.0);
    if (!initialized || mode === 'driver' || mode === 'tcam') {
      // Rigid onboard / fresh cut
      camera.position.copy(_desiredPos);
      currentLook.copy(_desiredLook);
      initialized = true;
    } else if (mode === 'cinematic') {
      camera.position.copy(_desiredPos);
      currentLook.x = THREE.MathUtils.damp(currentLook.x, _desiredLook.x, 14, dt);
      currentLook.y = THREE.MathUtils.damp(currentLook.y, _desiredLook.y, 14, dt);
      currentLook.z = THREE.MathUtils.damp(currentLook.z, _desiredLook.z, 14, dt);
    } else {
      const posDamp = (mode === 'heli' ? 5.5 : 9.5) * sens;
      const lookDamp = 12.0 * sens;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, posDamp, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, posDamp, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, posDamp, dt);

      currentLook.x = THREE.MathUtils.damp(currentLook.x, _desiredLook.x, lookDamp, dt);
      currentLook.y = THREE.MathUtils.damp(currentLook.y, _desiredLook.y, lookDamp, dt);
      currentLook.z = THREE.MathUtils.damp(currentLook.z, _desiredLook.z, lookDamp, dt);
    }

    camera.lookAt(currentLook);

    const speedRatio = THREE.MathUtils.clamp(Math.abs(speedMs) / Math.max(1, maxSpeedMs), 0, 1.1);
    const baseFov = settings.fov;
    const targetFov =
      mode === 'driver'
        ? Math.min(84, baseFov + 8 + speedRatio * 4)
        : mode === 'tcam'
        ? Math.min(80, baseFov + 4 + speedRatio * 4)
        : mode === 'cinematic'
        ? Math.max(38, baseFov - 16)
        : baseFov + speedRatio * 7.5;

    if (Math.abs(camera.fov - targetFov) > 0.08) {
      camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, dt);
      camera.updateProjectionMatrix();
    }
  };

  return { snapToTarget, updateCamera };
}
