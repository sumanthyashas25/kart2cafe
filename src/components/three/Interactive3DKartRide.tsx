import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Flag, Maximize2, Minimize2 } from 'lucide-react';
import { KartCategory } from '../../types';
import {
  AIDifficulty,
  buildAutoGraphicsConfig,
  CameraMode,
  detectDeviceProfile,
  GameMode,
  GameScreenState,
  GameSettings,
  KART_LIVERIES,
  KART_PROFILES,
  loadGameSettings,
  loadVirtualRecords,
  presetToGraphicsConfig,
  RaceResultSummary,
  saveGameSettings,
  saveVirtualRecord,
  TimeOfDay,
  TimingRow,
  VirtualRecordEntry
} from './gameState';
import { createTrackTextures, ProceduralTrackTextures } from './kartTextures';
import { animateKartAndDriver, buildHighDetailKart, DetailedKartRig } from './kartModels';
import { createGarageScene, GarageSceneBundle } from './garageScene';
import { createTrackEnvironment, TrackEnvironmentBundle } from './trackEnvironment';
import {
  AutonomousKartAgent,
  getAiConfigsForDifficulty,
  placeAgentOnTrack,
  spawnAutonomousAgents,
  updateAutonomousAgents
} from './kartAiAgent';
import {
  createInitialVehicleState,
  FIXED_PHYSICS_DT,
  GhostSample,
  PlayerVehicleState,
  resetVehicleToTrack,
  sampleGhostAtTime,
  stepVehiclePhysics
} from './vehiclePhysics';
import { createCameraController } from './cameraController';
import { KartAudioEngine } from './kartAudio';
import { GameMenuOverlay } from './ui/GameMenuOverlay';
import { LoadingScreen } from './ui/LoadingScreen';
import { RacingHud, MinimapDot } from './ui/RacingHud';
import { PauseModal } from './ui/PauseModal';
import { ResultsModal } from './ui/ResultsModal';
import { DevPerfPanel, PerfMetricsSnapshot } from './ui/DevPerfPanel';

interface Interactive3DKartRideProps {
  onOpenBooking: (kartId?: KartCategory) => void;
  onExitGame?: () => void;
}

interface ActiveTrackSession {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  env: TrackEnvironmentBundle;
  playerRig: DetailedKartRig;
  ghostRig: DetailedKartRig | null;
  rivals: AutonomousKartAgent[];
  vehicleState: PlayerVehicleState;
  particleGeo: THREE.BufferGeometry;
  particleMat: THREE.PointsMaterial;
  pPosAttr: THREE.BufferAttribute;
  pColAttr: THREE.BufferAttribute;
  pPosArr: Float32Array;
  pColArr: Float32Array;
  pVelX: Float32Array;
  pVelY: Float32Array;
  pVelZ: Float32Array;
  pLife: Float32Array;
  particleCursor: number;
  maxParticles: number;
  composer: EffectComposer | null;
  bloomPass: UnrealBloomPass | null;
  toMini: (wx: number, wz: number) => { x: number; y: number };
}

const CAMERA_CYCLE: CameraMode[] = ['chase', 'driver', 'tcam', 'heli', 'cinematic'];

const DEFAULT_MINIMAP_PATH = 'M 18 76 L 68 76 L 88 46 L 82 18 L 36 28 L 14 52 Z';

export const Interactive3DKartRide: React.FC<Interactive3DKartRideProps> = ({
  onOpenBooking,
  onExitGame
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Core Game & Menu State
  const [screenState, setScreenState] = useState<GameScreenState>('menu');
  const [selectedKart, setSelectedKart] = useState<KartCategory>('raptor');
  const [selectedLiveryId, setSelectedLiveryId] = useState<string>(KART_LIVERIES[0].id);
  const [selectedNumber, setSelectedNumber] = useState<string>('06');
  const [setupMode, setSetupMode] = useState<GameMode>('race');
  const [setupTimeOfDay, setSetupTimeOfDay] = useState<TimeOfDay>('daylight');
  const [setupDifficulty, setSetupDifficulty] = useState<AIDifficulty>('intermediate');
  const [setupTotalLaps, setSetupTotalLaps] = useState<number>(3);
  const [cameraMode, setCameraMode] = useState<CameraMode>('chase');
  const [settings, setSettings] = useState<GameSettings>(() => loadGameSettings());
  const [virtualRecords, setVirtualRecords] = useState<VirtualRecordEntry[]>(() => loadVirtualRecords());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(false);
  const [showDevPerf, setShowDevPerf] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('perf') === '1';
  });
  const [perfMetrics, setPerfMetrics] = useState<PerfMetricsSnapshot>({
    fps: 60,
    avgFrameMs: 16.6,
    physicsMs: 0.4,
    drawCalls: 0,
    triangles: 0,
    textures: 0,
    geometries: 0,
    resolutionW: 0,
    resolutionH: 0,
    dpr: 1,
    preset: 'auto',
    activeLoops: 0
  });

  // Loading & Session Outcome State
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [loadLabel, setLoadLabel] = useState<string>('Initializing simulator...');
  const [raceResult, setRaceResult] = useState<RaceResultSummary | null>(null);

  // Live HUD State (throttled ~12Hz)
  const [speedKmh, setSpeedKmh] = useState<number>(0);
  const [rpm, setRpm] = useState<number>(1850);
  const [rpmMax, setRpmMax] = useState<number>(6200);
  const [throttleHud, setThrottleHud] = useState<number>(0);
  const [brakeHud, setBrakeHud] = useState<number>(0);
  const [positionRank, setPositionRank] = useState<number>(1);
  const [totalRacersHud, setTotalRacersHud] = useState<number>(6);
  const [currentLap, setCurrentLap] = useState<number>(1);
  const [lapTimeMs, setLapTimeMs] = useState<number>(0);
  const [bestLapMs, setBestLapMs] = useState<number | null>(null);
  const [ghostDeltaSec, setGhostDeltaSec] = useState<number | null>(null);
  const [warningsCount, setWarningsCount] = useState<number>(0);
  const [penaltySec, setPenaltySec] = useState<number>(0);
  const [countdownLights, setCountdownLights] = useState<number>(0);
  const [countdownLabel, setCountdownLabel] = useState<string>('');
  const [eventBanner, setEventBanner] = useState<string>('');
  const [standings, setStandings] = useState<TimingRow[]>([]);
  const [minimapPath, setMinimapPath] = useState<string>(DEFAULT_MINIMAP_PATH);
  const [minimapDots, setMinimapDots] = useState<MinimapDot[]>([]);

  // Engine Refs (Zero React re-renders per frame)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const envMapRef = useRef<THREE.Texture | null>(null);
  const texturesRef = useRef<ProceduralTrackTextures | null>(null);
  const garageRef = useRef<GarageSceneBundle | null>(null);
  const trackSessionRef = useRef<ActiveTrackSession | null>(null);
  const audioRef = useRef<KartAudioEngine | null>(null);
  const camControllerRef = useRef(createCameraController());
  const isSoftwareGlRef = useRef<boolean>(false);
  const loadCancelTokenRef = useRef<number>(0);
  const [hasEnteredView, setHasEnteredView] = useState<boolean>(false);
  const isInViewRef = useRef<boolean>(false);
  const isFullscreenRef = useRef<boolean>(false);
  const wakeLoopRef = useRef<(() => void) | null>(null);

  // Sync Refs for Frame Loop
  const screenStateRef = useRef<GameScreenState>('menu');
  const setupModeRef = useRef<GameMode>('race');
  const setupTodRef = useRef<TimeOfDay>('daylight');
  const setupDifficultyRef = useRef<AIDifficulty>('intermediate');
  const setupLapsRef = useRef<number>(3);
  const selectedKartRef = useRef<KartCategory>('raptor');
  const selectedNumberRef = useRef<string>('06');
  const cameraModeRef = useRef<CameraMode>('chase');
  const settingsRef = useRef<GameSettings>(settings);
  const showDevPerfRef = useRef<boolean>(showDevPerf);

  // Input State Refs
  const pressedKeysRef = useRef<Set<string>>(new Set());
  const touchInputRef = useRef<{ up: boolean; down: boolean; left: boolean; right: boolean }>({
    up: false,
    down: false,
    left: false,
    right: false
  });

  // Race Progression Mutable Refs
  const raceTimingRef = useRef({
    gridStartMs: 0,
    countdownStartMs: 0,
    lastBeepLight: 0,
    raceStartMs: 0,
    lapStartMs: 0,
    activeLap: 1,
    completedLapsMs: [] as number[],
    bestSessionLapMs: null as number | null,
    maxCheckpoint: 0,
    warnings: 0,
    penaltySec: 0,
    offTrackCooldown: 0,
    padCooldown: 0,
    bannerTimer: 0,
    autopilotT: 0,
    currentGhostRecording: [] as GhostSample[],
    bestGhostSamples: [] as GhostSample[],
    lastGhostRecordMs: 0,
    bestGhostLapMs: null as number | null
  });

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  useEffect(() => {
    isFullscreenRef.current = isFullscreen;
    if (isFullscreen) {
      setHasEnteredView(true);
      wakeLoopRef.current?.();
    }
  }, [isFullscreen]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isInViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          setHasEnteredView(true);
          wakeLoopRef.current?.();
        }
      },
      { rootMargin: '0px', threshold: 0.02 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    screenStateRef.current = screenState;
    if (screenState !== 'menu') {
      setHasEnteredView(true);
    }
    if (garageRef.current) {
      garageRef.current.setMode(screenState === 'kart_select' ? 'showroom' : 'menu');
    }
    if (audioRef.current) {
      const shouldSilence = screenState !== 'racing' && screenState !== 'countdown' && screenState !== 'grid';
      audioRef.current.setPaused(shouldSilence);
    }
  }, [screenState]);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    showDevPerfRef.current = showDevPerf;
  }, [showDevPerf]);

  useEffect(() => {
    setupModeRef.current = setupMode;
  }, [setupMode]);

  useEffect(() => {
    setupTodRef.current = setupTimeOfDay;
    const active = trackSessionRef.current;
    if (active) {
      active.env.applyTimeOfDay(setupTimeOfDay, active.scene);
    }
  }, [setupTimeOfDay]);

  useEffect(() => {
    setupDifficultyRef.current = setupDifficulty;
  }, [setupDifficulty]);

  useEffect(() => {
    setupLapsRef.current = setupTotalLaps;
  }, [setupTotalLaps]);

  useEffect(() => {
    selectedKartRef.current = selectedKart;
  }, [selectedKart]);

  useEffect(() => {
    selectedNumberRef.current = selectedNumber;
  }, [selectedNumber]);

  const applyRendererAndTrackSettings = useCallback((next: GameSettings) => {
    const renderer = rendererRef.current;
    const container = mountRef.current;
    if (renderer && container) {
      const sw = isSoftwareGlRef.current;
      const dev = detectDeviceProfile();
      const baseDpr = sw ? 1 : Math.min(window.devicePixelRatio || 1, dev.maxDprCap);
      const effectiveDpr = baseDpr * next.graphics.resolutionScale;
      renderer.setPixelRatio(effectiveDpr);
      renderer.shadowMap.enabled = !sw && next.graphics.shadowQuality !== 'off';
      trackSessionRef.current?.composer?.setPixelRatio(effectiveDpr);
    }
    if (audioRef.current) {
      audioRef.current.applySettings(next.audio);
    }
    if (trackSessionRef.current) {
      trackSessionRef.current.env.applyGraphicsSettings(next.graphics, isSoftwareGlRef.current);
      if (trackSessionRef.current.bloomPass) {
        trackSessionRef.current.bloomPass.enabled =
          !isSoftwareGlRef.current && next.graphics.bloom;
      }
    }
  }, []);

  const handleUpdateSettings = useCallback(
    (next: GameSettings) => {
      setSettings(next);
      settingsRef.current = next;
      saveGameSettings(next);
      applyRendererAndTrackSettings(next);
    },
    [applyRendererAndTrackSettings]
  );

  // Sync Garage Showroom Kart when Kart / Livery / Number changes
  useEffect(() => {
    const garage = garageRef.current;
    if (!garage) return;
    const livery = KART_LIVERIES.find((l) => l.id === selectedLiveryId) || KART_LIVERIES[0];
    garage.swapKart(
      selectedKart,
      selectedNumber,
      livery.primaryHex,
      livery.accentHex,
      screenState === 'menu'
    );
  }, [selectedKart, selectedLiveryId, selectedNumber, screenState]);

  const disposeActiveTrackSession = useCallback(() => {
    const sess = trackSessionRef.current;
    if (!sess) return;
    trackSessionRef.current = null;
    sess.playerRig.disposeTextures();
    sess.ghostRig?.disposeTextures();
    sess.rivals.forEach((rv) => rv.rig.disposeTextures());
    sess.particleGeo.dispose();
    sess.particleMat.dispose();
    sess.composer?.dispose();
    sess.env.dispose();
  }, []);

  const launchTrackSession = useCallback(
    async (overrideMode?: GameMode) => {
      const renderer = rendererRef.current;
      const textures = texturesRef.current;
      const container = mountRef.current;
      if (!renderer || !textures || !container) return;

      audioRef.current?.init();
      audioRef.current?.playUiClick();

      const activeMode = overrideMode || setupModeRef.current;
      if (overrideMode) setSetupMode(overrideMode);
      setupModeRef.current = activeMode;

      const myToken = ++loadCancelTokenRef.current;
      disposeActiveTrackSession();

      setScreenState('loading');
      setRaceResult(null);
      setLoadProgress(6);
      setLoadLabel('Preparing Bengaluru track scene...');

      const yieldFrame = () => new Promise<void>((res) => setTimeout(res, 16));
      await yieldFrame();
      if (loadCancelTokenRef.current !== myToken) return;

      const w = container.clientWidth || 1280;
      const h = container.clientHeight || 680;
      const sw = isSoftwareGlRef.current;
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const curSettings = settingsRef.current;

      const trackScene = new THREE.Scene();
      if (envMapRef.current) trackScene.environment = envMapRef.current;
      const trackCamera = new THREE.PerspectiveCamera(curSettings.camera.fov, w / Math.max(1, h), 0.15, 580);

      setLoadProgress(16);
      setLoadLabel('Building circuit & sky dome...');
      await yieldFrame();
      if (loadCancelTokenRef.current !== myToken) return;

      const envBundle = createTrackEnvironment(trackScene, textures, sw, (pct, msg) => {
        if (loadCancelTokenRef.current === myToken) {
          setLoadProgress(pct);
          setLoadLabel(msg);
        }
      });

      envBundle.applyTimeOfDay(setupTodRef.current, trackScene);
      envBundle.applyGraphicsSettings(curSettings.graphics, sw);

      // Build Minimap SVG Path
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      envBundle.samples.forEach((s) => {
        if (s.point.x < minX) minX = s.point.x;
        if (s.point.x > maxX) maxX = s.point.x;
        if (s.point.z < minZ) minZ = s.point.z;
        if (s.point.z > maxZ) maxZ = s.point.z;
      });
      const span = Math.max(maxX - minX, maxZ - minZ) || 1;
      const toMini = (wx: number, wz: number) => ({
        x: 10 + ((wx - minX) / span) * 80,
        y: 10 + ((wz - minZ) / span) * 80
      });
      const pathD =
        envBundle.samples
          .filter((_, idx) => idx % 4 === 0)
          .map((s, idx) => {
            const p = toMini(s.point.x, s.point.z);
            return `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
          })
          .join(' ') + ' Z';
      setMinimapPath(pathD);

      await yieldFrame();
      if (loadCancelTokenRef.current !== myToken) {
        envBundle.dispose();
        return;
      }

      setLoadProgress(92);
      setLoadLabel('Assembling kart grid & telemetry...');

      const livery = KART_LIVERIES.find((l) => l.id === selectedLiveryId) || KART_LIVERIES[0];
      const simplifiedDriver = curSettings.graphics.preset === 'low' || sw;
      const playerRig = buildHighDetailKart({
        kartClass: selectedKartRef.current,
        kartNumber: selectedNumber,
        primaryHex: livery.primaryHex,
        accentHex: livery.accentHex,
        textures,
        maxAnisotropy: maxAniso,
        includeDriver: true,
        simplifiedDriver
      });
      trackScene.add(playerRig.kartGroup);

      // Optional Time Attack Ghost Rig
      let ghostRig: DetailedKartRig | null = null;
      if (activeMode === 'timeattack') {
        ghostRig = buildHighDetailKart({
          kartClass: selectedKartRef.current,
          kartNumber: selectedNumber,
          primaryHex: '#38bdf8',
          accentHex: '#ffffff',
          textures,
          maxAnisotropy: maxAniso,
          includeDriver: true,
          simplifiedDriver: true,
          isGhost: true
        });
        ghostRig.kartGroup.visible = false;
        trackScene.add(ghostRig.kartGroup);
      }

      // Spawn AI Opponents (only in Race, Free Drive traffic, or Autopilot; clean track in Time Attack)
      const aiConfigs =
        activeMode === 'timeattack'
          ? []
          : getAiConfigsForDifficulty(setupDifficultyRef.current, selectedKartRef.current);
      const rivals = spawnAutonomousAgents(aiConfigs, trackScene, textures, maxAniso, simplifiedDriver);

      const gridT = activeMode === 'race' ? 0.940 : 0.0;
      const gPt = envBundle.trackCurve.getPointAt(gridT);
      const gTan = envBundle.trackCurve.getTangentAt(gridT).normalize();
      const gRight = new THREE.Vector3().crossVectors(gTan, new THREE.Vector3(0, 1, 0)).normalize();
      const startYaw = Math.atan2(gTan.x, gTan.z);
      const spawnPos = gPt.clone();
      if (activeMode === 'race') {
        spawnPos.addScaledVector(gRight, 2.0);
      }

      const kartProfile = KART_PROFILES.find((k) => k.id === selectedKartRef.current) || KART_PROFILES[0];
      setRpmMax(kartProfile.physicsProfile.rpmMax);
      const vehicleState = createInitialVehicleState(spawnPos, startYaw, kartProfile, gridT);
      playerRig.kartGroup.position.copy(vehicleState.pos);
      playerRig.kartGroup.rotation.set(0, vehicleState.yaw, 0);

      const now = performance.now();
      rivals.forEach((rv, i) => {
        placeAgentOnTrack(
          rv,
          envBundle,
          activeMode === 'race' ? aiConfigs[i].gridT : aiConfigs[i].freeT,
          aiConfigs[i].lat,
          now
        );
      });
      setTotalRacersHud(rivals.length + 1);

      // Particle Pool
      const maxParticles = 120;
      const pPosArr = new Float32Array(maxParticles * 3);
      const pColArr = new Float32Array(maxParticles * 3);
      for (let i = 0; i < maxParticles; i++) pPosArr[i * 3 + 1] = -999;
      const particleGeo = new THREE.BufferGeometry();
      const pPosAttr = new THREE.BufferAttribute(pPosArr, 3);
      const pColAttr = new THREE.BufferAttribute(pColArr, 3);
      particleGeo.setAttribute('position', pPosAttr);
      particleGeo.setAttribute('color', pColAttr);
      const particleMat = new THREE.PointsMaterial({
        size: 0.78,
        map: textures.smokeParticleMap,
        vertexColors: true,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        sizeAttenuation: true
      });
      const particlePoints = new THREE.Points(particleGeo, particleMat);
      particlePoints.frustumCulled = false;
      trackScene.add(particlePoints);

      // Optional GPU Selective Post-Processing (Disabled on SoftwareGL & Low/Medium)
      let composer: EffectComposer | null = null;
      let bloomPass: UnrealBloomPass | null = null;
      if (!sw && curSettings.graphics.preset !== 'low') {
        composer = new EffectComposer(renderer);
        composer.setPixelRatio(renderer.getPixelRatio());
        composer.setSize(w, h);
        const renderPass = new RenderPass(trackScene, trackCamera);
        bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.24, 0.35, 0.92);
        bloomPass.enabled = curSettings.graphics.bloom;
        const outputPass = new OutputPass();
        composer.addPass(renderPass);
        composer.addPass(bloomPass);
        composer.addPass(outputPass);
      }

      if (!sw) {
        renderer.compile(trackScene, trackCamera);
      }

      camControllerRef.current.snapToTarget(
        trackCamera,
        vehicleState.pos,
        vehicleState.yaw,
        cameraModeRef.current,
        envBundle,
        curSettings.camera
      );

      trackSessionRef.current = {
        scene: trackScene,
        camera: trackCamera,
        env: envBundle,
        playerRig,
        ghostRig,
        rivals,
        vehicleState,
        particleGeo,
        particleMat,
        pPosAttr,
        pColAttr,
        pPosArr,
        pColArr,
        pVelX: new Float32Array(maxParticles),
        pVelY: new Float32Array(maxParticles),
        pVelZ: new Float32Array(maxParticles),
        pLife: new Float32Array(maxParticles),
        particleCursor: 0,
        maxParticles,
        composer,
        bloomPass,
        toMini
      };

      // Reset Race Timing State
      const rt = raceTimingRef.current;
      rt.gridStartMs = now;
      rt.countdownStartMs = now;
      rt.lastBeepLight = 0;
      rt.raceStartMs = now;
      rt.lapStartMs = now;
      rt.activeLap = 1;
      rt.completedLapsMs = [];
      rt.bestSessionLapMs = null;
      rt.maxCheckpoint = 0;
      rt.warnings = 0;
      rt.penaltySec = 0;
      rt.offTrackCooldown = 0;
      rt.padCooldown = 0;
      rt.bannerTimer = 0;
      rt.autopilotT = 0;
      rt.currentGhostRecording = [];
      rt.lastGhostRecordMs = 0;

      setCurrentLap(1);
      setWarningsCount(0);
      setPenaltySec(0);
      setBestLapMs(null);
      setGhostDeltaSec(null);
      setEventBanner('');
      setCountdownLights(0);
      setLoadProgress(100);

      if (activeMode === 'race') {
        setCountdownLabel('BENGALURU STARTING GRID');
        setScreenState('grid');
      } else {
        setScreenState('racing');
        if (activeMode === 'timeattack') {
          setEventBanner('TIME ATTACK — CLEAN LAP TIMING ACTIVE');
          rt.bannerTimer = 2.0;
        } else if (activeMode === 'freedrive') {
          setEventBanner('FREE DRIVE — OPEN CIRCUIT EXPLORATION');
          rt.bannerTimer = 2.0;
        }
        audioRef.current?.playCountdownBeep(true);
      }
    },
    [disposeActiveTrackSession, selectedLiveryId, selectedNumber]
  );

  // Main WebGL Lifecycle + Single Renderer Loop (deferred until near viewport so hero video stays buttery smooth)
  useEffect(() => {
    if (!hasEnteredView) return;
    const container = mountRef.current;
    if (!container) return;

    const audio = new KartAudioEngine();
    audio.applySettings(settingsRef.current.audio);
    audioRef.current = audio;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();
    isSoftwareGlRef.current = isSoftwareGl;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && settingsRef.current.graphics.antialiasing,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglError(true);
      return;
    }
    rendererRef.current = renderer;

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 680;
    const devProfile = detectDeviceProfile();
    const baseDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, devProfile.maxDprCap);
    renderer.setSize(width, height);
    renderer.setPixelRatio(baseDpr * settingsRef.current.graphics.resolutionScale);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.shadowMap.enabled = !isSoftwareGl && settingsRef.current.graphics.shadowQuality !== 'off';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    pmremGenerator.dispose();
    envMapRef.current = envTex;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createTrackTextures(maxAniso, settingsRef.current.graphics.textureQuality);
    texturesRef.current = textures;

    const garage = createGarageScene(
      renderer,
      envTex,
      textures,
      maxAniso,
      isSoftwareGl,
      width,
      height
    );
    garageRef.current = garage;

    let frameId = 0;
    let isLoopActive = true;
    let isTabHidden = document.hidden;
    const clock = new THREE.Clock();
    let physicsAccumulator = 0;
    let lastHudSyncMs = 0;
    let lastPerfSyncMs = 0;
    let lastRenderTimestamp = 0;
    let lastGarageOpaqueRenderMs = 0;
    let avgFrameMs = 16.6;
    let slowAccum = 0;
    let fastAccum = 0;
    let perfCooldownUntil = 0;

    const emitParticle = (
      sess: ActiveTrackSession,
      px: number,
      py: number,
      pz: number,
      vx: number,
      vy: number,
      vz: number,
      r: number,
      g: number,
      b: number,
      life: number
    ) => {
      const idx = sess.particleCursor;
      sess.particleCursor = (idx + 1) % sess.maxParticles;
      sess.pPosArr[idx * 3] = px;
      sess.pPosArr[idx * 3 + 1] = py;
      sess.pPosArr[idx * 3 + 2] = pz;
      sess.pVelX[idx] = vx;
      sess.pVelY[idx] = vy;
      sess.pVelZ[idx] = vz;
      sess.pColArr[idx * 3] = r;
      sess.pColArr[idx * 3 + 1] = g;
      sess.pColArr[idx * 3 + 2] = b;
      sess.pLife[idx] = life;
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (isTabHidden || (!isInViewRef.current && !isFullscreenRef.current && !document.fullscreenElement)) {
        isLoopActive = false;
        return;
      }

      const now = performance.now();
      const fpsCap = settingsRef.current.graphics.fpsLimit;
      if (!isSoftwareGl && fpsCap > 0) {
        const minDelta = 1000 / fpsCap;
        if (now - lastRenderTimestamp < minDelta * 0.92) {
          frameId = requestAnimationFrame(tick);
          return;
        }
      }
      lastRenderTimestamp = now;

      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const elapsed = clock.getElapsedTime();
      const curScreen = screenStateRef.current;

      const frameMs = rawDt * 1000;
      if (frameMs > 0.5 && frameMs < 120) {
        avgFrameMs = avgFrameMs * 0.9 + frameMs * 0.1;
      }

      // Closed-loop Adaptive Quality Watchdog (with hysteresis & resolution scaling)
      const curGraphics = settingsRef.current.graphics;
      if (
        !isSoftwareGl &&
        curScreen === 'racing' &&
        (curGraphics.autoQuality || curGraphics.preset === 'auto') &&
        now > perfCooldownUntil
      ) {
        if (avgFrameMs > 24) {
          slowAccum += rawDt;
          fastAccum = 0;
          if (slowAccum > 1.8) {
            slowAccum = 0;
            perfCooldownUntil = now + 4000;
            let nextGraphics = { ...curGraphics };
            let changed = false;

            if (nextGraphics.bloom) {
              nextGraphics.bloom = false;
              changed = true;
            } else if (nextGraphics.resolutionScale > 0.65) {
              nextGraphics.resolutionScale = Number(
                Math.max(0.65, nextGraphics.resolutionScale - 0.12).toFixed(2)
              );
              changed = true;
            } else if (nextGraphics.shadowQuality === 'high') {
              nextGraphics.shadowQuality = 'medium';
              changed = true;
            } else if (nextGraphics.shadowQuality === 'medium') {
              nextGraphics.shadowQuality = 'low';
              changed = true;
            } else if (nextGraphics.shadowQuality === 'low') {
              nextGraphics.shadowQuality = 'off';
              changed = true;
            }

            if (changed) {
              const nextSettings: GameSettings = {
                ...settingsRef.current,
                graphics: nextGraphics
              };
              settingsRef.current = nextSettings;
              setSettings(nextSettings);
              applyRendererAndTrackSettings(nextSettings);
            }
          }
        } else if (avgFrameMs < 13.5) {
          fastAccum += rawDt;
          slowAccum = 0;
          if (fastAccum > 4.5) {
            fastAccum = 0;
            perfCooldownUntil = now + 4500;
            const autoCap = buildAutoGraphicsConfig(curGraphics).resolutionScale;
            const targetMaxScale = curGraphics.preset === 'auto' ? autoCap : 1.0;
            if (curGraphics.resolutionScale < targetMaxScale - 0.01) {
              const nextSettings: GameSettings = {
                ...settingsRef.current,
                graphics: {
                  ...curGraphics,
                  resolutionScale: Number(
                    Math.min(targetMaxScale, curGraphics.resolutionScale + 0.08).toFixed(2)
                  )
                }
              };
              settingsRef.current = nextSettings;
              setSettings(nextSettings);
              applyRendererAndTrackSettings(nextSettings);
            }
          }
        } else {
          slowAccum = Math.max(0, slowAccum - rawDt * 0.5);
          fastAccum = Math.max(0, fastAccum - rawDt * 0.5);
        }
      }

      // A. Garage Menu / Showroom Rendering
      const activeTrack = trackSessionRef.current;
      const inGarage =
        !activeTrack ||
        curScreen === 'menu' ||
        curScreen === 'kart_select' ||
        curScreen === 'race_setup' ||
        curScreen === 'how_to_play' ||
        curScreen === 'settings' ||
        curScreen === 'leaderboard' ||
        curScreen === 'loading';

      if (inGarage) {
        const isOpaqueModalOpen = curScreen !== 'menu' && curScreen !== 'kart_select';
        if (isOpaqueModalOpen && !isSoftwareGl && now - lastGarageOpaqueRenderMs < 125) {
          frameId = requestAnimationFrame(tick);
          return;
        }
        lastGarageOpaqueRenderMs = now;
        garage.update(dt, elapsed);
        renderer.render(garage.scene, garage.camera);

        if (showDevPerfRef.current && now - lastPerfSyncMs > 250) {
          lastPerfSyncMs = now;
          setPerfMetrics({
            fps: Math.round(1000 / Math.max(1, avgFrameMs)),
            avgFrameMs,
            physicsMs: 0,
            drawCalls: renderer.info.render.calls,
            triangles: renderer.info.render.triangles,
            textures: renderer.info.memory.textures,
            geometries: renderer.info.memory.geometries,
            resolutionW: renderer.domElement.width,
            resolutionH: renderer.domElement.height,
            dpr: renderer.getPixelRatio(),
            preset: curGraphics.preset,
            activeLoops: isLoopActive ? 1 : 0
          });
        }

        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
        return;
      }

      // B. Active Bengaluru Track Session
      const sess = activeTrack;
      sess.env.skyMaterial.uniforms.uTime.value = elapsed;
      sess.env.shaderUniforms.uTime.value = elapsed;

      const rt = raceTimingRef.current;
      const kartProfile =
        KART_PROFILES.find((k) => k.id === selectedKartRef.current) || KART_PROFILES[0];

      // Pause / Results: Freeze physics, keep scene rendered cleanly behind modal
      if (curScreen === 'paused' || curScreen === 'results' || curScreen === 'finished') {
        if (sess.composer && sess.bloomPass?.enabled) {
          sess.composer.render();
        } else {
          renderer.render(sess.scene, sess.camera);
        }
        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
        return;
      }

      // Starting Grid Intro -> Countdown -> Racing State Machine
      if (curScreen === 'grid') {
        const gridAge = now - rt.gridStartMs;
        if (gridAge >= 1700) {
          rt.countdownStartMs = now;
          rt.lastBeepLight = 0;
          setCountdownLights(0);
          setCountdownLabel('HOLD BRAKE · LIGHTS SEQUENCE');
          setScreenState('countdown');
        }
      } else if (curScreen === 'countdown') {
        const cMs = now - rt.countdownStartMs;
        const lit = Math.min(5, Math.floor(cMs / 650) + 1);
        if (cMs < 3350) {
          if (lit !== rt.lastBeepLight) {
            rt.lastBeepLight = lit;
            setCountdownLights(lit);
            audio.playCountdownBeep(false);
            setCountdownLabel(lit === 5 ? 'READY FOR LIGHTS OUT...' : `LIGHTS ${lit} / 5`);
          }
          sess.env.gantryLightMats.forEach((m, idx) => {
            m.color.setHex(idx < lit ? 0xff1100 : 0x2a0808);
          });
        } else {
          setCountdownLights(0);
          setCountdownLabel('');
          rt.raceStartMs = now;
          rt.lapStartMs = now;
          sess.rivals.forEach((rv) => {
            rv.lapStartMs = now;
          });
          sess.env.gantryLightMats.forEach((m) => m.color.setHex(0x10b981));
          audio.playCountdownBeep(true);
          setEventBanner('LIGHTS OUT AND AWAY WE GO!');
          rt.bannerTimer = 2.0;
          setScreenState('racing');
        }
      } else {
        sess.env.gantryLightMats.forEach((m, idx) => {
          m.color.setHex(idx % 2 === 0 ? 0xe10600 : 0x450808);
        });
      }

      if (rt.bannerTimer > 0) {
        rt.bannerTimer -= dt;
        if (rt.bannerTimer <= 0) setEventBanner('');
      }
      if (rt.offTrackCooldown > 0) rt.offTrackCooldown -= dt;
      if (rt.padCooldown > 0) rt.padCooldown -= dt;

      // Read Keyboard + Gamepad + Touch Inputs
      const ctrl = settingsRef.current.controls;
      const keys = pressedKeysRef.current;
      const touch = touchInputRef.current;

      let throttleIn = keys.has(ctrl.accelerate) || keys.has('ArrowUp') || touch.up ? 1 : 0;
      let brakeIn = keys.has(ctrl.brake) || keys.has('ArrowDown') || touch.down ? 1 : 0;
      let steerIn =
        (keys.has(ctrl.steerLeft) || keys.has('ArrowLeft') || touch.left ? 1 : 0) -
        (keys.has(ctrl.steerRight) || keys.has('ArrowRight') || touch.right ? 1 : 0);
      let handbrakeIn = keys.has('Space');

      // Gamepad API Polling (Safe standard mapping)
      const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = gamepads[0];
      if (pad && pad.connected) {
        const axisSteer = Math.abs(pad.axes[0] || 0) > 0.14 ? -(pad.axes[0] || 0) : 0;
        if (Math.abs(axisSteer) > Math.abs(steerIn)) steerIn = THREE.MathUtils.clamp(axisSteer, -1, 1);
        const rtVal = pad.buttons[7]?.value || 0;
        const ltVal = pad.buttons[6]?.value || 0;
        if (rtVal > throttleIn) throttleIn = rtVal;
        if (ltVal > brakeIn) brakeIn = ltVal;
        if (pad.buttons[0]?.pressed) handbrakeIn = true;
      }

      const vs = sess.vehicleState;
      let closestT = 0;
      let signedLateral = 0;
      let slopePitch = 0;
      const physStartMs = performance.now();

      if (setupModeRef.current === 'autopilot' && curScreen === 'racing') {
        // Smooth Showcase Autopilot
        const prevT = rt.autopilotT;
        rt.autopilotT = (rt.autopilotT + dt * 0.052) % 1;
        if (rt.autopilotT < prevT) {
          rt.lapStartMs = now;
          rt.activeLap += 1;
          setCurrentLap(rt.activeLap);
        }
        const pt = sess.env.trackCurve.getPointAt(rt.autopilotT);
        const tan = sess.env.trackCurve.getTangentAt(rt.autopilotT).normalize();
        const nextTan = sess.env.trackCurve.getTangentAt((rt.autopilotT + 0.025) % 1).normalize();
        const yawNow = Math.atan2(tan.x, tan.z);
        const yawNext = Math.atan2(nextTan.x, nextTan.z);
        let yd = yawNext - yawNow;
        while (yd > Math.PI) yd -= Math.PI * 2;
        while (yd < -Math.PI) yd += Math.PI * 2;

        vs.pos.copy(pt);
        vs.yaw = yawNow;
        vs.steerAngle = THREE.MathUtils.damp(vs.steerAngle, THREE.MathUtils.clamp(yd * 1.5, -0.38, 0.38), 8, dt);
        vs.forwardSpeed = 23.5 - Math.abs(yd) * 10;
        vs.rpm = THREE.MathUtils.lerp(
          kartProfile.physicsProfile.rpmIdle,
          kartProfile.physicsProfile.rpmMax,
          vs.forwardSpeed / kartProfile.physicsProfile.maxSpeedMs
        );
        vs.throttle = 0.85;
        vs.brake = Math.abs(yd) > 0.2 ? 0.35 : 0;
        vs.surface = 'asphalt';
        slopePitch = -tan.y * 0.9;
        closestT = rt.autopilotT;
        signedLateral = 0;

        // If user presses manual drive input during autopilot, switch cleanly into Free Drive!
        if (throttleIn > 0 || Math.abs(steerIn) > 0) {
          setupModeRef.current = 'freedrive';
          setSetupMode('freedrive');
          vs.velX = Math.sin(vs.yaw) * vs.forwardSpeed;
          vs.velZ = Math.cos(vs.yaw) * vs.forwardSpeed;
          setEventBanner('MANUAL CONTROL ENGAGED');
          rt.bannerTimer = 1.6;
        }
      } else {
        // 120Hz Fixed-Timestep Physics Integration
        const canDrive = curScreen === 'racing';
        physicsAccumulator = Math.min(physicsAccumulator + dt, FIXED_PHYSICS_DT * 4);
        let lastQuery = { closestT: 0, signedLateral: 0, tangentY: 0 };

        while (physicsAccumulator >= FIXED_PHYSICS_DT) {
          lastQuery = stepVehiclePhysics(
            vs,
            {
              throttle: throttleIn,
              brake: brakeIn,
              steer: steerIn,
              handbrake: handbrakeIn
            },
            kartProfile,
            sess.env,
            sess.rivals,
            canDrive,
            settingsRef.current.arcadeAssist,
            FIXED_PHYSICS_DT,
            elapsed,
            (intensity) => audio.playCollision(intensity)
          );
          physicsAccumulator -= FIXED_PHYSICS_DT;
        }
        closestT = lastQuery.closestT;
        signedLateral = lastQuery.signedLateral;
        slopePitch = -lastQuery.tangentY * 0.9;

        // Optional Arcade Assist Boost Pad trigger (if Arcade Assist enabled)
        if (canDrive && settingsRef.current.arcadeAssist && rt.padCooldown <= 0) {
          for (const bp of sess.env.boostPads) {
            if (vs.pos.distanceTo(bp.position) < bp.radius) {
              vs.boostTimer = 1.4;
              rt.padCooldown = 2.2;
              setEventBanner('ASSIST PACE BOOST!');
              rt.bannerTimer = 1.2;
              break;
            }
          }
        }

        // Track Limits Rule
        if (
          canDrive &&
          Math.abs(signedLateral) > sess.env.roadHalfWidth + 1.85 &&
          rt.offTrackCooldown <= 0 &&
          Math.abs(vs.forwardSpeed) > 8
        ) {
          rt.offTrackCooldown = 3.2;
          rt.warnings += 1;
          setWarningsCount(rt.warnings);
          if (rt.warnings >= 3) {
            rt.penaltySec += 2;
            setPenaltySec(rt.penaltySec);
            rt.warnings = 0;
            setWarningsCount(0);
            setEventBanner('TRACK LIMITS: +2.0s PENALTY');
            rt.bannerTimer = 2.0;
          } else {
            setEventBanner(`TRACK LIMITS WARNING (${rt.warnings}/3)`);
            rt.bannerTimer = 1.6;
          }
        }

        // Time Attack Ghost Recording & Replay
        if (canDrive && setupModeRef.current === 'timeattack') {
          const curLapElapsed = now - rt.lapStartMs;
          if (curLapElapsed - rt.lastGhostRecordMs >= 55) {
            rt.lastGhostRecordMs = curLapElapsed;
            rt.currentGhostRecording.push({
              timeMs: curLapElapsed,
              x: vs.pos.x,
              y: vs.pos.y,
              z: vs.pos.z,
              yaw: vs.yaw,
              steer: vs.steerAngle
            });
          }
          if (sess.ghostRig && rt.bestGhostSamples.length > 2) {
            const gSample = sampleGhostAtTime(rt.bestGhostSamples, curLapElapsed);
            if (gSample) {
              sess.ghostRig.kartGroup.visible = true;
              sess.ghostRig.kartGroup.position.set(gSample.x, gSample.y, gSample.z);
              sess.ghostRig.kartGroup.rotation.set(0, gSample.yaw, 0);
            }
          }
        }

        // Ordered 3-Checkpoint Lap Validation
        if (canDrive) {
          if (closestT > 0.30 && closestT < 0.48 && rt.maxCheckpoint === 0) {
            rt.maxCheckpoint = 1;
          } else if (closestT > 0.65 && closestT < 0.82 && rt.maxCheckpoint === 1) {
            rt.maxCheckpoint = 2;
          } else if (closestT < 0.12 && rt.maxCheckpoint === 2) {
            rt.maxCheckpoint = 0;
            const completedMs = now - rt.lapStartMs;
            rt.lapStartMs = now;
            rt.completedLapsMs.push(completedMs);

            const isNewBest = rt.bestSessionLapMs === null || completedMs < rt.bestSessionLapMs;
            if (isNewBest) {
              rt.bestSessionLapMs = completedMs;
              setBestLapMs(completedMs);
              const updatedRecords = saveVirtualRecord({
                id: `${Date.now()}`,
                driverName: 'YOU',
                kartId: selectedKartRef.current,
                kartNumber: selectedNumberRef.current,
                lapTimeMs: completedMs,
                mode: setupModeRef.current,
                dateIso: new Date().toISOString()
              });
              setVirtualRecords(updatedRecords);

              if (setupModeRef.current === 'timeattack' && rt.currentGhostRecording.length > 5) {
                rt.bestGhostSamples = [...rt.currentGhostRecording];
                rt.bestGhostLapMs = completedMs;
              }
            }
            rt.currentGhostRecording = [];
            rt.lastGhostRecordMs = 0;

            if (setupModeRef.current === 'race') {
              if (rt.activeLap >= setupLapsRef.current) {
                // Race Finished -> Populate Standings & Show Results Modal!
                const playerScore = rt.activeLap + 1;
                const allRows: { score: number; row: TimingRow }[] = [
                  {
                    score: playerScore,
                    row: {
                      id: 'player',
                      name: 'YOU',
                      number: selectedNumberRef.current,
                      isPlayer: true,
                      position: 1,
                      lapCount: rt.activeLap,
                      bestLapMs: rt.bestSessionLapMs,
                      gapSeconds: 0
                    }
                  },
                  ...sess.rivals.map((rv) => ({
                    score: rv.lapCount + (rv.t > 0.85 && rv.lapCount === 0 ? rv.t - 1 : rv.t),
                    row: {
                      id: rv.id,
                      name: rv.name,
                      number: rv.number,
                      isPlayer: false,
                      position: 1,
                      lapCount: rv.lapCount,
                      bestLapMs: rv.bestLapMs,
                      gapSeconds: 0
                    }
                  }))
                ];
                allRows.sort((a, b) => b.score - a.score);
                const sortedStandings = allRows.map((entry, idx) => ({
                  ...entry.row,
                  position: idx + 1,
                  gapSeconds: idx === 0 ? 0 : Math.max(0.1, (allRows[0].score - entry.score) * 20)
                }));
                const playerRank = sortedStandings.find((r) => r.isPlayer)?.position || 1;
                const avgMs =
                  rt.completedLapsMs.length > 0
                    ? rt.completedLapsMs.reduce((a, b) => a + b, 0) / rt.completedLapsMs.length
                    : null;

                audio.playLapChime(true);
                setRaceResult({
                  mode: 'race',
                  position: playerRank,
                  totalRacers: sortedStandings.length,
                  totalTimeMs: now - rt.raceStartMs + rt.penaltySec * 1000,
                  bestLapMs: rt.bestSessionLapMs,
                  averageLapMs: avgMs,
                  completedLaps: rt.completedLapsMs.length,
                  penaltySec: rt.penaltySec,
                  isNewPersonalBest: isNewBest,
                  kartId: selectedKartRef.current,
                  standings: sortedStandings
                });
                setScreenState('results');
              } else {
                rt.activeLap += 1;
                setCurrentLap(rt.activeLap);
                audio.playLapChime(isNewBest);
                setEventBanner(
                  rt.activeLap === setupLapsRef.current
                    ? 'FINAL LAP!'
                    : isNewBest
                    ? 'FASTEST LAP!'
                    : `LAP ${rt.activeLap} / ${setupLapsRef.current}`
                );
                rt.bannerTimer = 2.0;
              }
            } else {
              rt.activeLap += 1;
              setCurrentLap(rt.activeLap);
              audio.playLapChime(isNewBest);
              setEventBanner(isNewBest ? 'NEW PERSONAL BEST!' : 'LAP COMPLETE');
              rt.bannerTimer = 2.0;
            }
          }
        }
      }

      // Update AI Rivals
      updateAutonomousAgents(
        sess.rivals,
        sess.env,
        vs.pos,
        closestT,
        signedLateral,
        Math.abs(vs.forwardSpeed),
        dt,
        elapsed,
        now,
        curScreen === 'racing'
      );
      const physicsMs = performance.now() - physStartMs;

      // Apply Player Kart Pose & Driver Articulation
      const roll = THREE.MathUtils.clamp(-vs.steerAngle * (vs.forwardSpeed / 28) * 0.05, -0.04, 0.04);
      sess.playerRig.kartGroup.position.copy(vs.pos);
      sess.playerRig.kartGroup.rotation.order = 'YXZ';
      sess.playerRig.kartGroup.rotation.set(slopePitch, vs.yaw, roll);
      sess.playerRig.rearBrakeLightMat.emissiveIntensity = vs.brake > 0.15 ? 4.4 : 1.2;
      sess.playerRig.exhaustFlameMesh.visible = false;

      animateKartAndDriver(
        sess.playerRig,
        vs.forwardSpeed,
        vs.steerAngle,
        vs.throttle,
        vs.brake,
        vs.lateralG,
        elapsed,
        dt
      );

      // Emit Surface Dust / Tire Scrub Particles
      const fwdX = Math.sin(vs.yaw);
      const fwdZ = Math.cos(vs.yaw);
      if ((vs.isSliding || vs.isOffTrack) && Math.abs(vs.forwardSpeed) > 6.5) {
        const isGravel = vs.surface === 'gravel';
        const isGrass = vs.surface === 'grass';
        const r = isGravel ? 0.62 : isGrass ? 0.34 : 0.85;
        const g = isGravel ? 0.54 : isGrass ? 0.42 : 0.85;
        const b = isGravel ? 0.42 : isGrass ? 0.24 : 0.88;
        emitParticle(
          sess,
          vs.pos.x - fwdX * 0.85 - fwdZ * 0.72,
          vs.pos.y + 0.16,
          vs.pos.z - fwdZ * 0.85 + fwdX * 0.72,
          (Math.random() - 0.5) * 1.4,
          0.7 + Math.random() * 0.6,
          (Math.random() - 0.5) * 1.4,
          r,
          g,
          b,
          0.45
        );
      }

      for (let i = 0; i < sess.maxParticles; i++) {
        if (sess.pLife[i] > 0) {
          sess.pLife[i] -= dt;
          sess.pPosArr[i * 3] += sess.pVelX[i] * dt;
          sess.pPosArr[i * 3 + 1] += sess.pVelY[i] * dt;
          sess.pPosArr[i * 3 + 2] += sess.pVelZ[i] * dt;
          sess.pVelY[i] -= 1.2 * dt;
          if (sess.pLife[i] <= 0) sess.pPosArr[i * 3 + 1] = -999;
        }
      }
      sess.pPosAttr.needsUpdate = true;
      sess.pColAttr.needsUpdate = true;

      // Update Audio & Shadow Frustum
      const rpmNorm =
        (vs.rpm - kartProfile.physicsProfile.rpmIdle) /
        Math.max(1, kartProfile.physicsProfile.rpmMax - kartProfile.physicsProfile.rpmIdle);
      audio.updateTelemetry(
        rpmNorm,
        Math.abs(vs.forwardSpeed) / kartProfile.physicsProfile.maxSpeedMs,
        vs.throttle,
        vs.driftIntensity,
        vs.surface
      );

      sess.env.updateShadowFocus(vs.pos.x, vs.pos.y, vs.pos.z);

      // Update Camera
      camControllerRef.current.updateCamera(
        sess.camera,
        vs.pos,
        vs.yaw,
        slopePitch,
        vs.steerAngle,
        vs.forwardSpeed,
        kartProfile.physicsProfile.maxSpeedMs,
        closestT,
        cameraModeRef.current,
        sess.env,
        settingsRef.current.camera,
        dt,
        elapsed
      );

      if (sess.composer && sess.bloomPass?.enabled) {
        sess.composer.render();
      } else {
        renderer.render(sess.scene, sess.camera);
      }

      if (showDevPerfRef.current && now - lastPerfSyncMs > 250) {
        lastPerfSyncMs = now;
        setPerfMetrics({
          fps: Math.round(1000 / Math.max(1, avgFrameMs)),
          avgFrameMs,
          physicsMs,
          drawCalls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          textures: renderer.info.memory.textures,
          geometries: renderer.info.memory.geometries,
          resolutionW: renderer.domElement.width,
          resolutionH: renderer.domElement.height,
          dpr: renderer.getPixelRatio(),
          preset: curGraphics.preset,
          activeLoops: isLoopActive ? 1 : 0
        });
      }

      // Throttled 12Hz HUD Sync
      if (now - lastHudSyncMs > 82) {
        lastHudSyncMs = now;
        setSpeedKmh(Math.round(Math.abs(vs.forwardSpeed) * 2.55));
        setRpm(vs.rpm);
        setThrottleHud(vs.throttle);
        setBrakeHud(vs.brake);
        setLapTimeMs(curScreen === 'racing' ? now - rt.lapStartMs : 0);

        if (setupModeRef.current === 'timeattack' && rt.bestGhostLapMs && rt.bestGhostSamples.length > 0) {
          const curElapsed = now - rt.lapStartMs;
          const gFrac = THREE.MathUtils.clamp(curElapsed / rt.bestGhostLapMs, 0, 1);
          const pProgress = rt.maxCheckpoint === 0 && closestT > 0.85 ? closestT - 1 : closestT;
          setGhostDeltaSec((gFrac - pProgress) * (rt.bestGhostLapMs / 1000));
        }

        // Standings & Rank
        if (setupModeRef.current === 'race') {
          const pScore =
            rt.activeLap - 1 + (rt.maxCheckpoint === 0 && closestT > 0.85 ? closestT - 1 : closestT);
          const rows: { score: number; row: TimingRow }[] = [
            {
              score: pScore,
              row: {
                id: 'player',
                name: 'YOU',
                number: selectedNumberRef.current,
                isPlayer: true,
                position: 1,
                lapCount: rt.activeLap,
                bestLapMs: rt.bestSessionLapMs,
                gapSeconds: 0
              }
            },
            ...sess.rivals.map((rv) => ({
              score: rv.lapCount + (rv.t > 0.85 && rv.lapCount === 0 ? rv.t - 1 : rv.t),
              row: {
                id: rv.id,
                name: rv.name,
                number: rv.number,
                isPlayer: false,
                position: 1,
                lapCount: rv.lapCount + 1,
                bestLapMs: rv.bestLapMs,
                gapSeconds: 0
              }
            }))
          ];
          rows.sort((a, b) => b.score - a.score);
          const formatted = rows.map((entry, idx) => ({
            ...entry.row,
            position: idx + 1,
            gapSeconds: idx === 0 ? 0 : Math.max(0.1, (rows[0].score - entry.score) * 20)
          }));
          setStandings(formatted);
          setPositionRank(formatted.find((r) => r.isPlayer)?.position || 1);
        }

        const dots: MinimapDot[] = [{ ...sess.toMini(vs.pos.x, vs.pos.z), isPlayer: true }];
        sess.rivals.forEach((rv) => {
          dots.push({ ...sess.toMini(rv.pos.x, rv.pos.z), isPlayer: false });
        });
        setMinimapDots(dots);
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    wakeLoopRef.current = () => {
      if (!isLoopActive) {
        isLoopActive = true;
        clock.getDelta();
        tick();
      }
    };

    tick();

    // Responsive ResizeObserver
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 680;
      renderer.setSize(w, h);
      garage.resize(w, h);
      if (trackSessionRef.current) {
        trackSessionRef.current.camera.aspect = w / Math.max(1, h);
        trackSessionRef.current.camera.updateProjectionMatrix();
        trackSessionRef.current.composer?.setSize(w, h);
      }
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);
    window.addEventListener('resize', handleResize);

    // Keyboard & Blur Listeners (Prevent stuck keys)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.code === 'KeyP') {
        e.preventDefault();
        setShowDevPerf((prev) => !prev);
        return;
      }

      const ctrl = settingsRef.current.controls;
      const cur = screenStateRef.current;

      if (cur === 'racing' || cur === 'countdown' || cur === 'grid') {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
        if (e.code === ctrl.camera) {
          setCameraMode((prev) => {
            const idx = CAMERA_CYCLE.indexOf(prev);
            return CAMERA_CYCLE[(idx + 1) % CAMERA_CYCLE.length];
          });
        }
        if (e.code === ctrl.reset && cur === 'racing' && trackSessionRef.current) {
          const kp =
            KART_PROFILES.find((k) => k.id === selectedKartRef.current) || KART_PROFILES[0];
          resetVehicleToTrack(trackSessionRef.current.vehicleState, trackSessionRef.current.env, kp);
        }
        if (e.code === ctrl.pause) {
          setScreenState('paused');
        }
      } else if (cur === 'paused' && e.code === ctrl.pause) {
        setScreenState('racing');
      }

      pressedKeysRef.current.add(e.code);
      if (e.code === ctrl.accelerate || e.code === 'ArrowUp') {
        audio.init();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeysRef.current.delete(e.code);
    };

    const onWindowBlur = () => {
      pressedKeysRef.current.clear();
      touchInputRef.current = { up: false, down: false, left: false, right: false };
    };

    const onVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (isTabHidden) {
        isLoopActive = false;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        audio.setPaused(true);
        pressedKeysRef.current.clear();
        touchInputRef.current = { up: false, down: false, left: false, right: false };
      } else {
        const cur = screenStateRef.current;
        const shouldSilence = cur !== 'racing' && cur !== 'countdown' && cur !== 'grid';
        audio.setPaused(shouldSilence);
        wakeLoopRef.current?.();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      wakeLoopRef.current = null;
      isLoopActive = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      disposeActiveTrackSession();
      garage.dispose();
      audio.dispose();
      textures.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [hasEnteredView, applyRendererAndTrackSettings, disposeActiveTrackSession]);

  const handleToggleFullscreen = async () => {
    const el = wrapperRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
          setIsFullscreen(true);
        } else {
          setIsFullscreen(true);
        }
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleExitToWebsite = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    setIsFullscreen(false);
    disposeActiveTrackSession();
    setScreenState('menu');
    onExitGame?.();
    const showroom = document.getElementById('showroom');
    if (showroom) {
      showroom.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleReturnMainMenu = () => {
    disposeActiveTrackSession();
    setScreenState('menu');
  };

  const handleCancelLoading = () => {
    loadCancelTokenRef.current += 1;
    disposeActiveTrackSession();
    setScreenState('menu');
  };

  const handleBookRealTrack = useCallback(
    async (kartId?: KartCategory) => {
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // ignore
        }
      }
      setIsFullscreen(false);
      onOpenBooking(kartId);
    },
    [onOpenBooking]
  );

  const inTrackPlay =
    screenState === 'grid' ||
    screenState === 'countdown' ||
    screenState === 'racing' ||
    screenState === 'paused' ||
    screenState === 'results' ||
    screenState === 'finished';

  const isActiveDriving =
    screenState === 'grid' ||
    screenState === 'countdown' ||
    screenState === 'racing';

  return (
    <section
      id="interactive-3d-ride"
      className="relative w-full bg-[#0B0B0F] text-white border-b border-white/10 overflow-hidden"
    >
      {/* Top Section Editorial Bar (Hidden in Fullscreen) */}
      {!isFullscreen && (
        <div className="bg-[#15151E] border-b border-white/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-4 h-[2px] bg-[#E10600]" />
                <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                  INTERACTIVE 3D CIRCUIT SIMULATOR
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-black italic uppercase tracking-tight text-white leading-none">
                KART 2 CAFÉ · <span className="text-[#E10600]">THE VIRTUAL GRAND PRIX.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-telemetry">
              <button
                onClick={handleToggleFullscreen}
                className="px-3.5 py-2 bg-white hover:bg-neutral-200 text-[#15151E] font-bold uppercase tracking-wider rounded transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{isFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleBookRealTrack(selectedKart)}
                className="px-3.5 py-2 bg-[#E10600] hover:bg-[#b80500] text-white font-bold uppercase tracking-wider rounded transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Book Real Track</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3D WebGL Viewport Container */}
      <div
        ref={wrapperRef}
        style={{ touchAction: isActiveDriving ? 'none' : 'auto' }}
        className={
          isFullscreen
            ? 'fixed inset-0 z-50 w-screen h-dvh bg-[#0B0B0F]'
            : 'relative w-full h-[max(350px,min(78dvh,620px))] sm:h-[690px] bg-[#0B0B0F]'
        }
      >
        {showDevPerf && (
          <DevPerfPanel metrics={perfMetrics} onClose={() => setShowDevPerf(false)} />
        )}
        {!webglError ? (
          <div ref={mountRef} className="w-full h-full" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#15151E]">
            <img
              src="/assets/aistudio/90157309-d4f2-4fcc-94db-fb1fda68ca8d_7f6dda27.webp"
              alt="Kart 2 Café Pro Go-Kart"
              className="max-w-md w-full rounded border border-white/15 mb-4 bg-white p-3"
            />
            <h3 className="font-display text-2xl font-bold uppercase">
              3D WebGL Context Unavailable
            </h3>
            <p className="text-xs text-neutral-400 mt-1 max-w-md">
              Enable hardware acceleration in your browser or book your real track session at Bannerghatta Road.
            </p>
          </div>
        )}

        {/* Menu / Showroom / Setup / Settings / Leaderboard Screens */}
        {!inTrackPlay && screenState !== 'loading' && (
          <GameMenuOverlay
            screenState={screenState}
            onNavigateScreen={(s) => {
              audioRef.current?.init();
              audioRef.current?.playUiClick();
              setScreenState(s);
            }}
            selectedKart={selectedKart}
            onSelectKart={(k) => {
              audioRef.current?.init();
              audioRef.current?.playUiClick();
              setSelectedKart(k);
            }}
            selectedLiveryId={selectedLiveryId}
            onSelectLivery={(l) => {
              audioRef.current?.init();
              setSelectedLiveryId(l);
            }}
            selectedNumber={selectedNumber}
            onSelectNumber={(n) => {
              audioRef.current?.init();
              setSelectedNumber(n);
            }}
            setupMode={setupMode}
            onChangeSetupMode={setSetupMode}
            setupTimeOfDay={setupTimeOfDay}
            onChangeTimeOfDay={setSetupTimeOfDay}
            setupDifficulty={setupDifficulty}
            onChangeDifficulty={setSetupDifficulty}
            setupTotalLaps={setupTotalLaps}
            onChangeTotalLaps={setSetupTotalLaps}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            virtualRecords={virtualRecords}
            onClearRecords={() => {
              try {
                localStorage.removeItem('k2c_vgp_virtual_records_v2');
              } catch {
                // ignore
              }
              setVirtualRecords([]);
            }}
            onLaunchSession={(mode) => {
              void launchTrackSession(mode);
            }}
            onOrbitShowroom={(dy, dz) => {
              garageRef.current?.adjustShowroomOrbit(dy, dz);
            }}
            onExitToWebsite={handleExitToWebsite}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            showDevPerf={showDevPerf}
            onToggleDevPerf={() => setShowDevPerf((prev) => !prev)}
          />
        )}

        {/* Real Progress Loading Screen */}
        {screenState === 'loading' && (
          <LoadingScreen
            progressPct={loadProgress}
            statusLabel={loadLabel}
            selectedKart={selectedKart}
            mode={setupMode}
            timeOfDay={setupTimeOfDay}
            difficulty={setupDifficulty}
            minimapPath={minimapPath}
            onCancel={handleCancelLoading}
          />
        )}

        {/* Clean F1 Broadcast Racing HUD */}
        {inTrackPlay && (
          <RacingHud
            screenState={screenState}
            mode={setupMode}
            showHud={settings.camera.showHud}
            onToggleHud={() =>
              handleUpdateSettings({
                ...settings,
                camera: { ...settings.camera, showHud: !settings.camera.showHud }
              })
            }
            cameraMode={cameraMode}
            onCycleCamera={() =>
              setCameraMode((prev) => {
                const idx = CAMERA_CYCLE.indexOf(prev);
                return CAMERA_CYCLE[(idx + 1) % CAMERA_CYCLE.length];
              })
            }
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            onPause={() => setScreenState('paused')}
            onResetKart={() => {
              const sess = trackSessionRef.current;
              if (!sess) return;
              const kp =
                KART_PROFILES.find((k) => k.id === selectedKartRef.current) || KART_PROFILES[0];
              resetVehicleToTrack(sess.vehicleState, sess.env, kp);
            }}
            onSkipGrid={() => {
              raceTimingRef.current.countdownStartMs = performance.now();
              raceTimingRef.current.lastBeepLight = 0;
              setCountdownLights(0);
              setCountdownLabel('HOLD BRAKE · LIGHTS SEQUENCE');
              setScreenState('countdown');
            }}
            speedKmh={speedKmh}
            rpm={rpm}
            rpmMax={rpmMax}
            throttle={throttleHud}
            brake={brakeHud}
            positionRank={positionRank}
            totalRacers={totalRacersHud}
            currentLap={currentLap}
            totalLaps={setupTotalLaps}
            lapTimeMs={lapTimeMs}
            bestLapMs={bestLapMs}
            ghostDeltaSec={ghostDeltaSec}
            warningsCount={warningsCount}
            penaltySec={penaltySec}
            countdownLights={countdownLights}
            countdownLabel={countdownLabel}
            eventBanner={eventBanner}
            standings={standings}
            minimapPath={minimapPath}
            minimapDots={minimapDots}
            isTouchDevice={isTouchDevice}
            onTouchInput={(field, active) => {
              touchInputRef.current[field] = active;
              if (active) audioRef.current?.init();
            }}
          />
        )}

        {/* Pause Menu */}
        {screenState === 'paused' && (
          <PauseModal
            cameraMode={cameraMode}
            onChangeCamera={setCameraMode}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResume={() => setScreenState('racing')}
            onRestart={() => {
              void launchTrackSession(setupMode);
            }}
            onMainMenu={handleReturnMainMenu}
            onExitToSite={handleExitToWebsite}
          />
        )}

        {/* Post-Race Results & Real Track Conversion Modal */}
        {screenState === 'results' && raceResult && (
          <ResultsModal
            result={raceResult}
            onRaceAgain={() => {
              void launchTrackSession(setupMode);
            }}
            onMainMenu={handleReturnMainMenu}
            onOpenBooking={() => {
              void handleBookRealTrack(raceResult.kartId);
            }}
          />
        )}
      </div>
    </section>
  );
};
