import * as THREE from 'three';
import { KartCategory } from '../../types';
import { AIDifficulty } from './gameState';
import { animateKartAndDriver, buildHighDetailKart, DetailedKartRig } from './kartModels';
import { ProceduralTrackTextures } from './kartTextures';
import { TrackEnvironmentBundle } from './trackEnvironment';

export interface AutonomousKartAgent {
  id: string;
  rig: DetailedKartRig;
  name: string;
  number: string;
  kartClass: KartCategory;
  pos: THREE.Vector3;
  yaw: number;
  speed: number;
  basePace: number;
  preferredLane: number;
  currentLaneOffset: number;
  overtakeTimer: number;
  overtakeSide: number;
  steerAngle: number;
  isBraking: boolean;
  throttleInput: number;
  t: number;
  lapCount: number;
  prevT: number;
  lapStartMs: number;
  bestLapMs: number | null;
  maxCheckpoint: number;
}

export interface AgentConfig {
  id: string;
  num: string;
  kartClass: KartCategory;
  primary: string;
  accent: string;
  speed: number;
  lat: number;
  gridT: number;
  freeT: number;
  name: string;
}

const _up = new THREE.Vector3(0, 1, 0);
const _lookPt = new THREE.Vector3();
const _targetPos = new THREE.Vector3();

function wrapAngleDiff(a: number): number {
  let d = a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function wrapTDiff(targetT: number, selfT: number): number {
  let d = targetT - selfT;
  if (d > 0.5) d -= 1;
  if (d < -0.5) d += 1;
  return d;
}

export function getAiConfigsForDifficulty(
  difficulty: AIDifficulty,
  playerClass: KartCategory
): AgentConfig[] {
  const paceScale = difficulty === 'rookie' ? 0.80 : difficulty === 'intermediate' ? 0.94 : 1.04;
  const classBase = playerClass === 'kid' ? 20.5 : playerClass === 'twin' ? 23.2 : 25.4;

  return [
    { id: 'ai-1', num: '14', kartClass: playerClass, primary: '#181920', accent: '#E10600', speed: classBase * 1.03 * paceScale, lat: -2.0, gridT: 0.988, freeT: 0.08, name: 'VIKRAM' },
    { id: 'ai-2', num: '22', kartClass: playerClass, primary: '#2563eb', accent: '#111111', speed: classBase * 0.99 * paceScale, lat: 2.0, gridT: 0.978, freeT: 0.24, name: 'ROHAN' },
    { id: 'ai-3', num: '88', kartClass: playerClass, primary: '#d97706', accent: '#111111', speed: classBase * 0.95 * paceScale, lat: -1.8, gridT: 0.968, freeT: 0.44, name: 'ARJUN' },
    { id: 'ai-4', num: '07', kartClass: playerClass, primary: '#047857', accent: '#111111', speed: classBase * 0.92 * paceScale, lat: 1.7, gridT: 0.958, freeT: 0.64, name: 'KABIR' },
    { id: 'ai-5', num: '44', kartClass: playerClass, primary: '#b45309', accent: '#E10600', speed: classBase * 1.00 * paceScale, lat: -2.2, gridT: 0.948, freeT: 0.82, name: 'ZARA' }
  ];
}

export function spawnAutonomousAgents(
  configs: AgentConfig[],
  scene: THREE.Scene,
  textures: ProceduralTrackTextures,
  maxAnisotropy: number,
  simplifiedDriver: boolean
): AutonomousKartAgent[] {
  return configs.map((cfg) => {
    const rig = buildHighDetailKart({
      kartClass: cfg.kartClass,
      kartNumber: cfg.num,
      primaryHex: cfg.primary,
      accentHex: cfg.accent,
      textures,
      maxAnisotropy,
      includeDriver: true,
      simplifiedDriver,
      lowDetail: true
    });
    scene.add(rig.kartGroup);
    return {
      id: cfg.id,
      rig,
      name: cfg.name,
      number: cfg.num,
      kartClass: cfg.kartClass,
      pos: new THREE.Vector3(),
      yaw: 0,
      speed: 0,
      basePace: cfg.speed,
      preferredLane: cfg.lat,
      currentLaneOffset: cfg.lat,
      overtakeTimer: 0,
      overtakeSide: 1,
      steerAngle: 0,
      isBraking: false,
      throttleInput: 0,
      t: cfg.freeT,
      lapCount: 0,
      prevT: cfg.freeT,
      lapStartMs: 0,
      bestLapMs: null,
      maxCheckpoint: 0
    };
  });
}

export function placeAgentOnTrack(
  agent: AutonomousKartAgent,
  env: TrackEnvironmentBundle,
  tVal: number,
  laneOffset: number,
  nowMs = performance.now()
): void {
  const pt = env.trackCurve.getPointAt(tVal);
  const tan = env.trackCurve.getTangentAt(tVal).normalize();
  const right = new THREE.Vector3().crossVectors(tan, _up).normalize();

  agent.t = tVal;
  agent.prevT = tVal;
  agent.lapCount = 0;
  agent.maxCheckpoint = 0;
  agent.lapStartMs = nowMs;
  agent.bestLapMs = null;
  agent.speed = 0;
  agent.steerAngle = 0;
  agent.overtakeTimer = 0;
  agent.currentLaneOffset = laneOffset;
  agent.pos.copy(pt).addScaledVector(right, laneOffset);
  agent.yaw = Math.atan2(tan.x, tan.z);
  agent.isBraking = false;
  agent.throttleInput = 0;

  agent.rig.kartGroup.position.copy(agent.pos);
  agent.rig.kartGroup.rotation.order = 'YXZ';
  agent.rig.kartGroup.rotation.set(-tan.y * 0.9, agent.yaw, 0);
  agent.rig.kartGroup.visible = true;
}

export function updateAutonomousAgents(
  agents: AutonomousKartAgent[],
  env: TrackEnvironmentBundle,
  playerPos: THREE.Vector3,
  playerT: number,
  playerLateral: number,
  playerSpeed: number,
  dt: number,
  elapsed: number,
  nowMs: number,
  canMove: boolean
): void {
  if (!canMove) return;

  const maxTrackLat = env.roadHalfWidth - 1.15;

  for (let i = 0; i < agents.length; i++) {
    const self = agents[i];

    // 1. Fast windowed track localization & ordered checkpoint lap timing
    const closest = env.findClosestTrackSampleNear(self.pos.x, self.pos.z, self.t);
    self.prevT = self.t;
    self.t = closest.sample.t;

    if (self.t > 0.30 && self.t < 0.48 && self.maxCheckpoint === 0) {
      self.maxCheckpoint = 1;
    } else if (self.t > 0.65 && self.t < 0.82 && self.maxCheckpoint === 1) {
      self.maxCheckpoint = 2;
    } else if (self.t < 0.12 && self.maxCheckpoint === 2) {
      self.maxCheckpoint = 0;
      self.lapCount += 1;
      const lapDuration = nowMs - self.lapStartMs;
      self.lapStartMs = nowMs;
      if (lapDuration > 4000 && (self.bestLapMs === null || lapDuration < self.bestLapMs)) {
        self.bestLapMs = lapDuration;
      }
    }

    // 2. Precomputed Curvature Racing Line (Zero CatmullRom spline allocations per frame!)
    const sNow = closest.sample;
    const sNear = env.getTrackSampleAt(self.t + 0.025);
    const turnNear = wrapAngleDiff(sNear.yaw - sNow.yaw);
    const sharpIndex = sNow.curvatureSharpness;

    const apexSign = Math.sign(turnNear);
    const apexBias = Math.abs(turnNear) > 0.14 ? -apexSign * Math.min(3.3, Math.abs(turnNear) * 5.0) : 0;
    let targetLateral = THREE.MathUtils.clamp(self.preferredLane * 0.45 + apexBias, -maxTrackLat, maxTrackLat);

    if (Math.abs(closest.signedLateral) > env.roadHalfWidth + 0.25) {
      targetLateral = THREE.MathUtils.clamp(-Math.sign(closest.signedLateral) * 1.5, -maxTrackLat, maxTrackLat);
    }

    // 3. Overtaking & Safe Avoidance (Squared distance fast-reject)
    let overtakeBoost = 0;
    let separationForce = 0;

    const playerDt = wrapTDiff(playerT, self.t);
    const pDx = self.pos.x - playerPos.x;
    const pDz = self.pos.z - playerPos.z;
    const playerDistSq = pDx * pDx + pDz * pDz;
    if (playerDt > 0.002 && playerDt < 0.045 && Math.abs(playerLateral - closest.signedLateral) < 2.3) {
      if (self.speed >= playerSpeed - 1.2 || playerDistSq < 132.25) {
        if (self.overtakeTimer <= 0) {
          self.overtakeSide = playerLateral > 0 ? -1 : 1;
          self.overtakeTimer = 1.9;
        }
        overtakeBoost = 1.8;
      }
    } else if (Math.abs(playerDt) < 0.015 && playerDistSq < 17.64) {
      const playerDist = Math.sqrt(playerDistSq);
      const pushDir = closest.signedLateral >= playerLateral ? 1 : -1;
      separationForce += pushDir * (4.2 - playerDist) * 0.85;
    }

    for (let j = 0; j < agents.length; j++) {
      if (i === j) continue;
      const other = agents[j];
      const oDx = self.pos.x - other.pos.x;
      const oDz = self.pos.z - other.pos.z;
      const dOtherSq = oDx * oDx + oDz * oDz;
      if (dOtherSq > 625) continue; // Skip far AI opponents (>25m) completely

      const otherDt = wrapTDiff(other.t, self.t);
      if (otherDt > 0.002 && otherDt < 0.04 && Math.abs(other.currentLaneOffset - closest.signedLateral) < 2.1) {
        if (self.overtakeTimer <= 0) {
          self.overtakeSide = other.currentLaneOffset > 0 ? -1 : 1;
          self.overtakeTimer = 1.7;
        }
        overtakeBoost = Math.max(overtakeBoost, 1.5);
      } else if (dOtherSq < 12.96 && dOtherSq > 0.0001) {
        const dOther = Math.sqrt(dOtherSq);
        const otherClosest = env.findClosestTrackSampleNear(other.pos.x, other.pos.z, other.t);
        const pushDir = closest.signedLateral >= otherClosest.signedLateral ? 1 : -1;
        separationForce += pushDir * (3.6 - dOther) * 0.85;
      }
    }

    if (self.overtakeTimer > 0) {
      self.overtakeTimer -= dt;
      targetLateral = THREE.MathUtils.clamp(
        targetLateral + self.overtakeSide * 3.0,
        -maxTrackLat,
        maxTrackLat
      );
    }

    targetLateral = THREE.MathUtils.clamp(targetLateral + separationForce, -maxTrackLat, maxTrackLat);
    self.currentLaneOffset = THREE.MathUtils.damp(self.currentLaneOffset, targetLateral, 4.2, dt);

    // 4. Target Pace Computation
    const cornerThrottleFactor = THREE.MathUtils.clamp(1.0 - sharpIndex * 0.72, 0.58, 1.0);
    const organicPace = 1.0 + Math.sin(elapsed * 0.45 + i * 1.7) * 0.025;
    const offTrackPenalty = Math.abs(closest.signedLateral) > env.roadHalfWidth + 0.8 ? 0.65 : 1.0;
    const targetSpeed = (self.basePace * cornerThrottleFactor * organicPace + overtakeBoost) * offTrackPenalty;

    self.isBraking = self.speed > targetSpeed + 1.4;
    self.throttleInput = self.isBraking ? 0 : THREE.MathUtils.clamp((targetSpeed - self.speed) * 0.2 + 0.75, 0, 1);
    const accelRate = self.isBraking ? 18.0 : 12.0;
    self.speed = THREE.MathUtils.damp(self.speed, targetSpeed, accelRate * 0.34, dt);

    // 5. Seek Target Ahead using precomputed sample
    const lookSample = env.getTrackSampleAt(self.t + 0.024);
    _lookPt.copy(lookSample.point);
    _targetPos.set(
      _lookPt.x + lookSample.right.x * self.currentLaneOffset,
      _lookPt.y,
      _lookPt.z + lookSample.right.z * self.currentLaneOffset
    );

    const desiredYaw = Math.atan2(_targetPos.x - self.pos.x, _targetPos.z - self.pos.z);
    const yawErr = wrapAngleDiff(desiredYaw - self.yaw);
    const targetSteer = THREE.MathUtils.clamp(yawErr * 1.45, -0.45, 0.45);
    self.steerAngle = THREE.MathUtils.damp(self.steerAngle, targetSteer, 9.5, dt);

    self.yaw += self.steerAngle * Math.min(1.1, self.speed / 12) * 2.1 * dt;
    self.pos.x += Math.sin(self.yaw) * self.speed * dt;
    self.pos.z += Math.cos(self.yaw) * self.speed * dt;

    // 6. Track Boundary Clamp
    const postClosest = env.findClosestTrackSampleNear(self.pos.x, self.pos.z, self.t);
    self.t = postClosest.sample.t;
    const limit = env.roadHalfWidth + 2.2;
    if (Math.abs(postClosest.signedLateral) > limit) {
      const sgn = Math.sign(postClosest.signedLateral);
      self.pos.x = postClosest.sample.point.x + postClosest.sample.right.x * sgn * limit;
      self.pos.z = postClosest.sample.point.z + postClosest.sample.right.z * sgn * limit;
      self.speed *= 0.88;
    }
    self.pos.y = THREE.MathUtils.damp(self.pos.y, postClosest.sample.point.y, 18, dt);

    // 7. Apply Rig Pose + Mechanical + Driver Animations
    const pitch = -postClosest.sample.tangent.y * 0.9;
    const roll = THREE.MathUtils.clamp(-self.steerAngle * (self.speed / 28) * 0.05, -0.04, 0.04);

    self.rig.kartGroup.position.copy(self.pos);
    self.rig.kartGroup.rotation.order = 'YXZ';
    self.rig.kartGroup.rotation.set(pitch, self.yaw, roll);

    const lateralG = self.steerAngle * (self.speed / 14);
    animateKartAndDriver(
      self.rig,
      self.speed,
      self.steerAngle * 0.72,
      self.throttleInput,
      self.isBraking ? 1 : 0,
      lateralG,
      elapsed,
      dt
    );

    self.rig.rearBrakeLightMat.emissiveIntensity = self.isBraking ? 4.2 : 1.1;
    self.rig.exhaustFlameMesh.visible = false;
  }
}
