import * as THREE from 'three';
import { KartGarageProfile } from './gameState';
import { AutonomousKartAgent } from './kartAiAgent';
import { SurfaceType, TrackEnvironmentBundle } from './trackEnvironment';

export interface PlayerVehicleInput {
  throttle: number; // 0..1
  brake: number; // 0..1
  steer: number; // -1 (right) .. +1 (left)
  handbrake: boolean;
}

export interface GhostSample {
  timeMs: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  steer: number;
}

export interface PlayerVehicleState {
  pos: THREE.Vector3;
  velX: number;
  velZ: number;
  yaw: number;
  steerAngle: number;
  forwardSpeed: number;
  lateralSpeed: number;
  rpm: number;
  throttle: number;
  brake: number;
  surface: SurfaceType;
  driftIntensity: number;
  lateralG: number;
  isOffTrack: boolean;
  isSliding: boolean;
  boostTimer: number;
  collisionSoundCooldown: number;
  lastHintT: number;
}

export const FIXED_PHYSICS_DT = 1 / 120;

export function createInitialVehicleState(
  startPos: THREE.Vector3,
  startYaw: number,
  profile: KartGarageProfile,
  startT = 0
): PlayerVehicleState {
  return {
    pos: startPos.clone(),
    velX: 0,
    velZ: 0,
    yaw: startYaw,
    steerAngle: 0,
    forwardSpeed: 0,
    lateralSpeed: 0,
    rpm: profile.physicsProfile.rpmIdle,
    throttle: 0,
    brake: 0,
    surface: 'asphalt',
    driftIntensity: 0,
    lateralG: 0,
    isOffTrack: false,
    isSliding: false,
    boostTimer: 0,
    collisionSoundCooldown: 0,
    lastHintT: startT
  };
}

export function resetVehicleToTrack(
  state: PlayerVehicleState,
  env: TrackEnvironmentBundle,
  profile: KartGarageProfile
): void {
  const closest = env.findClosestTrackSampleNear(state.pos.x, state.pos.z, state.lastHintT);
  state.lastHintT = closest.sample.t;
  state.pos.copy(closest.sample.point);
  state.yaw = Math.atan2(closest.sample.tangent.x, closest.sample.tangent.z);
  state.velX = 0;
  state.velZ = 0;
  state.steerAngle = 0;
  state.forwardSpeed = 0;
  state.lateralSpeed = 0;
  state.rpm = profile.physicsProfile.rpmIdle;
  state.driftIntensity = 0;
  state.lateralG = 0;
  state.surface = 'asphalt';
  state.isOffTrack = false;
  state.isSliding = false;
  state.boostTimer = 0;
}

export function stepVehiclePhysics(
  state: PlayerVehicleState,
  input: PlayerVehicleInput,
  profile: KartGarageProfile,
  env: TrackEnvironmentBundle,
  rivals: AutonomousKartAgent[],
  canDrive: boolean,
  arcadeAssist: boolean,
  dt: number,
  elapsed: number,
  onCollision: (intensity: number) => void
): { closestT: number; signedLateral: number; tangentY: number } {
  if (state.collisionSoundCooldown > 0) {
    state.collisionSoundCooldown = Math.max(0, state.collisionSoundCooldown - dt);
  }
  if (state.boostTimer > 0) {
    state.boostTimer = Math.max(0, state.boostTimer - dt);
  }

  const phys = profile.physicsProfile;
  const closestPre = env.findClosestTrackSampleNear(state.pos.x, state.pos.z, state.lastHintT);
  state.lastHintT = closestPre.sample.t;
  const surface = env.getSurfaceTypeAt(closestPre.signedLateral, closestPre.sample.t);
  state.surface = surface;
  state.isOffTrack = surface === 'grass' || surface === 'gravel';

  // Surface physical grip & drag multipliers
  let gripMul = 1.0;
  let dragMul = 1.0;
  let surfaceSpeedCap = phys.maxSpeedMs;

  if (surface === 'kerb') {
    gripMul = 0.88;
    dragMul = 1.15;
  } else if (surface === 'grass') {
    gripMul = 0.44;
    dragMul = 3.2;
    surfaceSpeedCap = phys.maxSpeedMs * 0.62;
  } else if (surface === 'gravel') {
    gripMul = 0.34;
    dragMul = 4.6;
    surfaceSpeedCap = phys.maxSpeedMs * 0.48;
  }

  const activeThrottle = canDrive ? THREE.MathUtils.clamp(input.throttle, 0, 1) : 0;
  const activeBrake = canDrive ? THREE.MathUtils.clamp(input.brake, 0, 1) : 0;
  state.throttle = activeThrottle;
  state.brake = activeBrake;

  // Kart orientation basis vectors
  const fwdX = Math.sin(state.yaw);
  const fwdZ = Math.cos(state.yaw);
  const rightX = Math.cos(state.yaw);
  const rightZ = -Math.sin(state.yaw);

  let vFwd = state.velX * fwdX + state.velZ * fwdZ;
  let vLat = state.velX * rightX + state.velZ * rightZ;

  // Steering input with realistic high-speed authority taper
  const speedAbs = Math.abs(vFwd);
  const maxSteerAngle = arcadeAssist ? 0.48 : 0.40;
  const speedFactor = THREE.MathUtils.clamp(speedAbs / phys.maxSpeedMs, 0, 1);
  const highSpeedSteerLimit = THREE.MathUtils.lerp(1.0, 0.56, speedFactor);
  const targetSteer = canDrive ? input.steer * maxSteerAngle * highSpeedSteerLimit : 0;
  state.steerAngle = THREE.MathUtils.damp(state.steerAngle, targetSteer, 13.5, dt);

  // Longitudinal propulsion & braking
  const boostFactor = arcadeAssist && state.boostTimer > 0 ? 1.18 : 1.0;
  const effectiveTopSpeed = surfaceSpeedCap * boostFactor;

  if (activeThrottle > 0.02) {
    // 4-stroke torque falloff as kart nears single-speed top rev ceiling
    const speedRatio = THREE.MathUtils.clamp(vFwd / effectiveTopSpeed, 0, 1.05);
    const torqueCurve = Math.max(0.12, 1.08 - speedRatio * 0.92);
    vFwd += phys.engineForce * activeThrottle * torqueCurve * boostFactor * dt;
  }

  if (activeBrake > 0.02) {
    if (vFwd > 0.45) {
      // Progressive hydraulic disc braking
      vFwd -= phys.brakeForce * activeBrake * gripMul * dt;
      if (vFwd < 0) vFwd = 0;
    } else if (canDrive) {
      // Gentle slow reverse nudge if stationary
      vFwd = Math.max(-5.5, vFwd - 6.5 * activeBrake * dt);
    }
  }

  // Rolling resistance + aerodynamic drag
  const aeroDrag = 0.014 * vFwd * Math.abs(vFwd);
  const rollingDrag = 0.42 * dragMul * Math.sign(vFwd);
  if (Math.abs(vFwd) > 0.05) {
    vFwd -= (aeroDrag + rollingDrag) * dt;
  } else if (activeThrottle <= 0.02 && activeBrake <= 0.02) {
    vFwd = 0;
  }

  // Cornering yaw rotation (Direct mechanical kart steering + slight slip angle)
  if (Math.abs(vFwd) > 0.28) {
    const dirSign = vFwd >= 0 ? 1 : -1;
    const lowSpeedRamp = THREE.MathUtils.clamp(Math.abs(vFwd) / 6.5, 0.25, 1.0);
    const slideBonus = input.handbrake && arcadeAssist ? 1.24 : 1.0;
    // Slight realistic understeer when braking hard while turning
    const trailBrakeSteer = activeBrake > 0.5 && Math.abs(state.steerAngle) > 0.15 ? 0.88 : 1.0;
    const yawRate =
      state.steerAngle *
      phys.steerResponse *
      lowSpeedRamp *
      gripMul *
      slideBonus *
      trailBrakeSteer *
      dirSign;
    state.yaw += yawRate * dt;
  }

  // Recompute forward/right after yaw step & apply lateral tire grip
  const newFwdX = Math.sin(state.yaw);
  const newFwdZ = Math.cos(state.yaw);
  const newRightX = Math.cos(state.yaw);
  const newRightZ = -Math.sin(state.yaw);

  // Convert previous velocity into new kart basis so lateral slip naturally arises in turns
  const worldVxTemp = vFwd * fwdX + vLat * rightX;
  const worldVzTemp = vFwd * fwdZ + vLat * rightZ;

  vFwd = worldVxTemp * newFwdX + worldVzTemp * newFwdZ;
  vLat = worldVxTemp * newRightX + worldVzTemp * newRightZ;

  // Lateral tire friction absorbs lateral sliding velocity
  const latGripBase = input.handbrake && arcadeAssist ? phys.lateralGrip * 0.48 : phys.lateralGrip;
  const lateralDecay = Math.exp(-latGripBase * gripMul * dt);
  const prevLat = vLat;
  vLat *= lateralDecay;

  const lateralDelta = Math.abs(prevLat - vLat) / Math.max(dt, 0.0001);
  state.lateralG = THREE.MathUtils.damp(state.lateralG, Math.sign(state.steerAngle) * (lateralDelta / 9.81), 10, dt);

  state.forwardSpeed = vFwd;
  state.lateralSpeed = vLat;
  state.driftIntensity = THREE.MathUtils.clamp(Math.abs(vLat) / 6.0, 0, 1);
  state.isSliding = state.driftIntensity > 0.28 && Math.abs(vFwd) > 9;

  // Reconstruct world XZ velocity & integrate position
  state.velX = vFwd * newFwdX + vLat * newRightX;
  state.velZ = vFwd * newFwdZ + vLat * newRightZ;

  state.pos.x += state.velX * dt;
  state.pos.z += state.velZ * dt;

  // Single-speed 4-stroke RPM calculation (continuous clutch engagement)
  const wheelRpmNorm = THREE.MathUtils.clamp(Math.abs(vFwd) / phys.maxSpeedMs, 0, 1.06);
  const clutchEngage = activeThrottle * 0.14;
  const targetRpm = THREE.MathUtils.lerp(
    phys.rpmIdle,
    phys.rpmMax,
    THREE.MathUtils.clamp(wheelRpmNorm * 0.92 + clutchEngage, 0, 1.02)
  );
  state.rpm = THREE.MathUtils.damp(state.rpm, targetRpm, 9, dt);

  // Track barrier collision clamping with bounce impulse
  const closestPost = env.findClosestTrackSampleNear(state.pos.x, state.pos.z, state.lastHintT);
  state.lastHintT = closestPost.sample.t;
  const barrierLimit = env.roadHalfWidth + 4.05;
  if (Math.abs(closestPost.signedLateral) > barrierLimit) {
    const sign = Math.sign(closestPost.signedLateral);
    state.pos.x = closestPost.sample.point.x + closestPost.sample.right.x * sign * barrierLimit;
    state.pos.z = closestPost.sample.point.z + closestPost.sample.right.z * sign * barrierLimit;

    // Reflect outward normal velocity component smoothly
    const nX = closestPost.sample.right.x * sign;
    const nZ = closestPost.sample.right.z * sign;
    const vOut = state.velX * nX + state.velZ * nZ;
    if (vOut > 0) {
      state.velX -= 1.32 * vOut * nX;
      state.velZ -= 1.32 * vOut * nZ;
      state.velX *= 0.72;
      state.velZ *= 0.72;
      if (vOut > 3.5 && state.collisionSoundCooldown <= 0) {
        state.collisionSoundCooldown = 0.25;
        onCollision(THREE.MathUtils.clamp(vOut / 14, 0.25, 0.95));
      }
    }
  }

  // Kart-to-Kart NPC Collisions (Momentum separation)
  if (canDrive) {
    const minSep = 2.02;
    for (let i = 0; i < rivals.length; i++) {
      const rv = rivals[i];
      const dx = state.pos.x - rv.pos.x;
      const dz = state.pos.z - rv.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.001 && dist < minSep) {
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = minSep - dist;
        state.pos.x += nx * overlap * 0.65;
        state.pos.z += nz * overlap * 0.65;
        rv.pos.x -= nx * overlap * 0.35;
        rv.pos.z -= nz * overlap * 0.35;

        const relVx = state.velX - Math.sin(rv.yaw) * rv.speed;
        const relVz = state.velZ - Math.cos(rv.yaw) * rv.speed;
        const impact = Math.abs(relVx * nx + relVz * nz);
        state.velX *= 0.88;
        state.velZ *= 0.88;
        rv.speed *= 0.92;

        if (impact > 2.2 && state.collisionSoundCooldown <= 0) {
          state.collisionSoundCooldown = 0.22;
          onCollision(THREE.MathUtils.clamp(impact / 12, 0.2, 0.85));
        }
      }
    }
  }

  // Ground vertical follow + realistic high-frequency kerb / gravel vibration
  const groundY = closestPost.sample.point.y;
  const kerbRipple =
    surface === 'kerb' && speedAbs > 4
      ? Math.sin(elapsed * 58) * 0.018
      : surface === 'gravel' && speedAbs > 3
      ? Math.sin(elapsed * 72) * 0.025
      : 0;
  state.pos.y = THREE.MathUtils.damp(state.pos.y, groundY + kerbRipple, 22, dt);

  return {
    closestT: closestPost.sample.t,
    signedLateral: closestPost.signedLateral,
    tangentY: closestPost.sample.tangent.y
  };
}

/**
 * Interpolates a recorded Ghost Lap sample array at a given elapsed lap millisecond.
 */
export function sampleGhostAtTime(
  samples: GhostSample[],
  lapMs: number
): GhostSample | null {
  if (samples.length < 2) return null;
  if (lapMs <= samples[0].timeMs) return samples[0];
  const last = samples[samples.length - 1];
  if (lapMs >= last.timeMs) return last;

  let lo = 0;
  let hi = samples.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].timeMs <= lapMs) lo = mid;
    else hi = mid;
  }

  const a = samples[lo];
  const b = samples[hi];
  const span = Math.max(1, b.timeMs - a.timeMs);
  const alpha = (lapMs - a.timeMs) / span;

  let yawDiff = b.yaw - a.yaw;
  while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
  while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;

  return {
    timeMs: lapMs,
    x: THREE.MathUtils.lerp(a.x, b.x, alpha),
    y: THREE.MathUtils.lerp(a.y, b.y, alpha),
    z: THREE.MathUtils.lerp(a.z, b.z, alpha),
    yaw: a.yaw + yawDiff * alpha,
    steer: THREE.MathUtils.lerp(a.steer, b.steer, alpha)
  };
}
