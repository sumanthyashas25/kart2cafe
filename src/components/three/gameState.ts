import { KARTS_DATA } from '../../data/initialData';
import { KartCategory } from '../../types';

export type GameScreenState =
  | 'menu'
  | 'kart_select'
  | 'race_setup'
  | 'loading'
  | 'grid'
  | 'countdown'
  | 'racing'
  | 'paused'
  | 'finished'
  | 'results'
  | 'settings'
  | 'how_to_play'
  | 'leaderboard';

export type GameMode = 'race' | 'timeattack' | 'freedrive' | 'autopilot';
export type AIDifficulty = 'rookie' | 'intermediate' | 'pro';
export type CameraMode = 'chase' | 'driver' | 'tcam' | 'heli' | 'cinematic';
export type TimeOfDay = 'daylight' | 'sunset' | 'night';
export type GraphicsPreset = 'auto' | 'low' | 'medium' | 'high' | 'ultra';

export interface GraphicsSettings {
  preset: GraphicsPreset;
  resolutionScale: number; // 0.65 .. 1.0
  shadowQuality: 'off' | 'low' | 'medium' | 'high';
  textureQuality: 'low' | 'medium' | 'high';
  antialiasing: boolean;
  vegetationDensity: 'low' | 'medium' | 'high' | 'ultra';
  ambientOcclusion: boolean;
  bloom: boolean;
  motionBlur: boolean;
  fpsLimit: 0 | 30 | 60;
  autoQuality: boolean;
}

export interface DevicePerfProfile {
  isMobile: boolean;
  isLowEndDevice: boolean;
  maxDprCap: number;
}

export function detectDeviceProfile(): DevicePerfProfile {
  if (typeof window === 'undefined') {
    return { isMobile: false, isLowEndDevice: false, maxDprCap: 1.5 };
  }
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isNarrow = window.innerWidth < 768;
  const isMobile = isNarrow || (hasTouch && window.innerWidth < 1024);
  const cores = navigator.hardwareConcurrency || 4;
  const deviceMem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 8;
  const isLowEndDevice = isMobile || cores <= 4 || deviceMem <= 4;
  return {
    isMobile,
    isLowEndDevice,
    maxDprCap: isMobile ? 1.0 : isLowEndDevice ? 1.25 : 1.5
  };
}

export interface AudioSettings {
  master: number; // 0..1
  engine: number;
  environment: number;
  sfx: number;
  music: number;
  muted: boolean;
}

export interface CameraSettings {
  fov: number; // 54..82
  sensitivity: number; // 0.4..1.8
  showHud: boolean;
}

export interface ControlBindings {
  accelerate: string;
  brake: string;
  steerLeft: string;
  steerRight: string;
  camera: string;
  pause: string;
  reset: string;
}

export interface GameSettings {
  graphics: GraphicsSettings;
  audio: AudioSettings;
  camera: CameraSettings;
  controls: ControlBindings;
  arcadeAssist: boolean; // Optional separate arcade drift/boost assist
}

export interface LiveryOption {
  id: string;
  name: string;
  primaryHex: string;
  accentHex: string;
}

export interface KartGarageProfile {
  id: KartCategory;
  name: string;
  categoryTag: string;
  tagline: string;
  description: string;
  // Verified real-world business specs from initialData
  verifiedSpecs: {
    engineOutput: string;
    capacity: string;
    minHeight: string;
    ageGroup: string;
    power: string;
    chassis: string;
    brakes: string;
    tires: string;
    safetyHarness: string;
    maxWeight: string;
  };
  // Virtual simulation handling parameters (explicitly separated from real-world figures)
  virtualRatings: {
    topPace: number; // 1..100 scale for virtual sim balance
    cornerGrip: number;
    brakingResponse: number;
    stability: number;
  };
  physicsProfile: {
    maxSpeedMs: number;
    engineForce: number;
    brakeForce: number;
    steerResponse: number;
    lateralGrip: number;
    massKg: number;
    rpmIdle: number;
    rpmMax: number;
  };
}

export interface VirtualRecordEntry {
  id: string;
  driverName: string;
  kartId: KartCategory;
  kartNumber: string;
  lapTimeMs: number;
  mode: GameMode;
  dateIso: string;
}

export interface TimingRow {
  id: string;
  name: string;
  number: string;
  isPlayer: boolean;
  position: number;
  lapCount: number;
  bestLapMs: number | null;
  gapSeconds: number;
}

export interface RaceResultSummary {
  mode: GameMode;
  position: number;
  totalRacers: number;
  totalTimeMs: number;
  bestLapMs: number | null;
  averageLapMs: number | null;
  completedLaps: number;
  penaltySec: number;
  isNewPersonalBest: boolean;
  kartId: KartCategory;
  standings: TimingRow[];
}

export interface AssetManifestItem {
  name: string;
  source: string;
  license: string;
  sizeEstimate: string;
  usage: string;
}

export const ASSET_MANIFEST: AssetManifestItem[] = [
  {
    name: 'KART 2 CAFÉ Brand Emblem',
    source: '/assets/aistudio/image_26688276.png (Business Provided)',
    license: 'Proprietary — Kart 2 Café',
    sizeEstimate: '18 KB',
    usage: 'Original brand crest on menus & UI'
  },
  {
    name: 'Procedural PBR Go-Kart Fleet (Raptor / Kid / Twin)',
    source: 'Procedural Parametric Three.js Geometry (kartModels.ts)',
    license: 'Original In-Code Asset (MIT / Project)',
    sizeEstimate: 'Runtime ~24 KB JS',
    usage: 'Chassis, engine, chain drive, tires, driver & helmet LODs'
  },
  {
    name: 'Procedural Asphalt, Kerb, Turf, Concrete & Fence PBR Maps',
    source: 'HTML5 Canvas Procedural PBR Generator (kartTextures.ts)',
    license: 'Original In-Code Asset (MIT / Project)',
    sizeEstimate: 'Runtime Canvas Buffers',
    usage: 'Albedo, Normal, Roughness & Alpha maps without external 404 URLs'
  },
  {
    name: 'Custom GLSL Road, Terrain, Concrete & Wind Shaders',
    source: 'GLSL ES onBeforeCompile Shaders (pbrShaders.ts)',
    license: 'Original In-Code Asset (MIT / Project)',
    sizeEstimate: 'Runtime ~8 KB GLSL',
    usage: 'Micro-aggregate tarmac reflections, Bengaluru laterite turf, wind sway'
  },
  {
    name: 'Procedural Web Audio 4-Stroke Combustion Synthesizer',
    source: 'Web Audio API DSP Engine (kartAudio.ts)',
    license: 'Original In-Code Asset (MIT / Project)',
    sizeEstimate: 'Runtime ~14 KB DSP',
    usage: 'RPM engine synthesis, tire scrub, curbs, gravel, collisions, countdown'
  }
];

export const KART_LIVERIES: LiveryOption[] = [
  { id: 'k2c-red', name: 'K2C Works Red', primaryHex: '#E10600', accentHex: '#141418' },
  { id: 'carbon-stealth', name: 'Carbon Stealth', primaryHex: '#1f232c', accentHex: '#E10600' },
  { id: 'pearl-gp', name: 'White Track Edition', primaryHex: '#e5e7eb', accentHex: '#E10600' },
  { id: 'bengaluru-emerald', name: 'Emerald Apex', primaryHex: '#047857', accentHex: '#111827' }
];

export const KART_NUMBERS = ['06', '14', '22', '07', '44', '88'];

const getVerified = (id: KartCategory) =>
  KARTS_DATA.find((k) => k.id === id) || KARTS_DATA[0];

export const KART_PROFILES: KartGarageProfile[] = [
  {
    id: 'raptor',
    name: getVerified('raptor').name,
    categoryTag: getVerified('raptor').categoryTag,
    tagline: getVerified('raptor').tagline,
    description: getVerified('raptor').description,
    verifiedSpecs: {
      engineOutput: getVerified('raptor').engineOutput,
      capacity: getVerified('raptor').capacity,
      minHeight: getVerified('raptor').minHeight,
      ageGroup: getVerified('raptor').ageGroup,
      power: getVerified('raptor').specs.power,
      chassis: getVerified('raptor').specs.chassis,
      brakes: getVerified('raptor').specs.brakes,
      tires: getVerified('raptor').specs.tires,
      safetyHarness: getVerified('raptor').specs.safetyHarness,
      maxWeight: getVerified('raptor').specs.maxWeight || 'Up to 110 kg'
    },
    virtualRatings: {
      topPace: 88,
      cornerGrip: 86,
      brakingResponse: 90,
      stability: 84
    },
    physicsProfile: {
      maxSpeedMs: 26.8, // Single-speed rental kart virtual pacing
      engineForce: 15.8,
      brakeForce: 23.5,
      steerResponse: 2.25,
      lateralGrip: 9.8,
      massKg: 145,
      rpmIdle: 1850,
      rpmMax: 6200
    }
  },
  {
    id: 'kid',
    name: getVerified('kid').name,
    categoryTag: getVerified('kid').categoryTag,
    tagline: getVerified('kid').tagline,
    description: getVerified('kid').description,
    verifiedSpecs: {
      engineOutput: getVerified('kid').engineOutput,
      capacity: getVerified('kid').capacity,
      minHeight: getVerified('kid').minHeight,
      ageGroup: getVerified('kid').ageGroup,
      power: getVerified('kid').specs.power,
      chassis: getVerified('kid').specs.chassis,
      brakes: getVerified('kid').specs.brakes,
      tires: getVerified('kid').specs.tires,
      safetyHarness: getVerified('kid').specs.safetyHarness,
      maxWeight: getVerified('kid').specs.maxWeight || 'Up to 55 kg'
    },
    virtualRatings: {
      topPace: 72,
      cornerGrip: 90,
      brakingResponse: 86,
      stability: 95
    },
    physicsProfile: {
      maxSpeedMs: 21.8,
      engineForce: 13.4,
      brakeForce: 22.0,
      steerResponse: 2.45,
      lateralGrip: 10.6,
      massKg: 112,
      rpmIdle: 1750,
      rpmMax: 5600
    }
  },
  {
    id: 'twin',
    name: getVerified('twin').name,
    categoryTag: getVerified('twin').categoryTag,
    tagline: getVerified('twin').tagline,
    description: getVerified('twin').description,
    verifiedSpecs: {
      engineOutput: getVerified('twin').engineOutput,
      capacity: getVerified('twin').capacity,
      minHeight: getVerified('twin').minHeight,
      ageGroup: getVerified('twin').ageGroup,
      power: getVerified('twin').specs.power,
      chassis: getVerified('twin').specs.chassis,
      brakes: getVerified('twin').specs.brakes,
      tires: getVerified('twin').specs.tires,
      safetyHarness: getVerified('twin').specs.safetyHarness,
      maxWeight: getVerified('twin').specs.maxWeight || 'Combined up to 160 kg'
    },
    virtualRatings: {
      topPace: 80,
      cornerGrip: 82,
      brakingResponse: 82,
      stability: 92
    },
    physicsProfile: {
      maxSpeedMs: 24.4,
      engineForce: 14.6,
      brakeForce: 21.0,
      steerResponse: 1.98,
      lateralGrip: 9.1,
      massKg: 190,
      rpmIdle: 1800,
      rpmMax: 5900
    }
  }
];

export function buildAutoGraphicsConfig(prev?: Partial<GraphicsSettings>): GraphicsSettings {
  const dev = detectDeviceProfile();
  if (dev.isMobile) {
    return {
      preset: 'auto',
      resolutionScale: 0.85,
      shadowQuality: 'low',
      textureQuality: 'medium',
      antialiasing: true,
      vegetationDensity: 'medium',
      ambientOcclusion: false,
      bloom: false,
      motionBlur: false,
      fpsLimit: prev?.fpsLimit ?? 0,
      autoQuality: true
    };
  }
  if (dev.isLowEndDevice) {
    return {
      preset: 'auto',
      resolutionScale: 0.95,
      shadowQuality: 'medium',
      textureQuality: 'medium',
      antialiasing: true,
      vegetationDensity: 'medium',
      ambientOcclusion: false,
      bloom: false,
      motionBlur: false,
      fpsLimit: prev?.fpsLimit ?? 0,
      autoQuality: true
    };
  }
  return {
    preset: 'auto',
    resolutionScale: 1.0,
    shadowQuality: 'medium',
    textureQuality: 'high',
    antialiasing: true,
    vegetationDensity: 'high',
    ambientOcclusion: true,
    bloom: false, // Selective postprocessing disabled by default during gameplay for 60 FPS lock
    motionBlur: false,
    fpsLimit: prev?.fpsLimit ?? 0,
    autoQuality: true
  };
}

export const DEFAULT_SETTINGS: GameSettings = {
  graphics: buildAutoGraphicsConfig(),
  audio: {
    master: 0.72,
    engine: 0.82,
    environment: 0.65,
    sfx: 0.78,
    music: 0.35,
    muted: false
  },
  camera: {
    fov: 62,
    sensitivity: 1.0,
    showHud: true
  },
  controls: {
    accelerate: 'KeyW',
    brake: 'KeyS',
    steerLeft: 'KeyA',
    steerRight: 'KeyD',
    camera: 'KeyC',
    pause: 'Escape',
    reset: 'KeyR'
  },
  arcadeAssist: false
};

export function presetToGraphicsConfig(preset: GraphicsPreset, prev: GraphicsSettings): GraphicsSettings {
  if (preset === 'auto') {
    return buildAutoGraphicsConfig(prev);
  }
  if (preset === 'low') {
    return {
      ...prev,
      preset,
      resolutionScale: 0.75,
      shadowQuality: 'off',
      textureQuality: 'low',
      antialiasing: false,
      vegetationDensity: 'low',
      ambientOcclusion: false,
      bloom: false,
      motionBlur: false,
      autoQuality: false
    };
  }
  if (preset === 'medium') {
    return {
      ...prev,
      preset,
      resolutionScale: 0.9,
      shadowQuality: 'medium',
      textureQuality: 'medium',
      antialiasing: true,
      vegetationDensity: 'medium',
      ambientOcclusion: false,
      bloom: false,
      motionBlur: false
    };
  }
  if (preset === 'high') {
    return {
      ...prev,
      preset,
      resolutionScale: 1.0,
      shadowQuality: 'high',
      textureQuality: 'high',
      antialiasing: true,
      vegetationDensity: 'high',
      ambientOcclusion: true,
      bloom: true,
      motionBlur: false
    };
  }
  return {
    ...prev,
    preset: 'ultra',
    resolutionScale: 1.0,
    shadowQuality: 'high',
    textureQuality: 'high',
    antialiasing: true,
    vegetationDensity: 'ultra',
    ambientOcclusion: true,
    bloom: true,
    motionBlur: true
  };
}

const SETTINGS_STORAGE_KEY = 'k2c_vgp_settings_v2';
const RECORDS_STORAGE_KEY = 'k2c_vgp_virtual_records_v2';

export function loadGameSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      graphics: { ...DEFAULT_SETTINGS.graphics, ...(parsed.graphics || {}) },
      audio: { ...DEFAULT_SETTINGS.audio, ...(parsed.audio || {}) },
      camera: { ...DEFAULT_SETTINGS.camera, ...(parsed.camera || {}) },
      controls: { ...DEFAULT_SETTINGS.controls, ...(parsed.controls || {}) },
      arcadeAssist: typeof parsed.arcadeAssist === 'boolean' ? parsed.arcadeAssist : false
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveGameSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadVirtualRecords(): VirtualRecordEntry[] {
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveVirtualRecord(entry: VirtualRecordEntry): VirtualRecordEntry[] {
  const existing = loadVirtualRecords();
  const next = [...existing, entry]
    .sort((a, b) => a.lapTimeMs - b.lapTimeMs)
    .slice(0, 15);
  try {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function formatRaceTime(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms <= 0) {
    return '--:--.--';
  }
  const mins = Math.floor(ms / 60000).toString().padStart(2, '0');
  const secs = Math.floor((ms % 60000) / 1000).toString().padStart(2, '0');
  const hundredths = Math.floor((ms % 1000) / 10).toString().padStart(2, '0');
  return `${mins}:${secs}.${hundredths}`;
}

export function formatKeyCodeLabel(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code === 'ArrowUp') return '↑';
  if (code === 'ArrowDown') return '↓';
  if (code === 'ArrowLeft') return '←';
  if (code === 'ArrowRight') return '→';
  if (code === 'Space') return 'SPACE';
  if (code === 'Escape') return 'ESC';
  return code;
}
