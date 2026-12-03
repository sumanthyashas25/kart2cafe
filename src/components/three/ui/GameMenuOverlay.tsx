import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Car,
  ChevronRight,
  Compass,
  Flag,
  Gamepad2,
  LogOut,
  Maximize2,
  Minimize2,
  Moon,
  Play,
  Sliders,
  Sun,
  Sunset,
  Timer,
  Trash2,
  Trophy,
  Volume2
} from 'lucide-react';
import { KartCategory } from '../../../types';
import {
  AIDifficulty,
  ASSET_MANIFEST,
  ControlBindings,
  DEFAULT_SETTINGS,
  formatKeyCodeLabel,
  formatRaceTime,
  GameMode,
  GameScreenState,
  GameSettings,
  GraphicsPreset,
  KART_LIVERIES,
  KART_NUMBERS,
  KART_PROFILES,
  presetToGraphicsConfig,
  TimeOfDay,
  VirtualRecordEntry
} from '../gameState';

interface GameMenuOverlayProps {
  screenState: GameScreenState;
  onNavigateScreen: (screen: GameScreenState) => void;
  selectedKart: KartCategory;
  onSelectKart: (kart: KartCategory) => void;
  selectedLiveryId: string;
  onSelectLivery: (liveryId: string) => void;
  selectedNumber: string;
  onSelectNumber: (num: string) => void;
  setupMode: GameMode;
  onChangeSetupMode: (mode: GameMode) => void;
  setupTimeOfDay: TimeOfDay;
  onChangeTimeOfDay: (tod: TimeOfDay) => void;
  setupDifficulty: AIDifficulty;
  onChangeDifficulty: (diff: AIDifficulty) => void;
  setupTotalLaps: number;
  onChangeTotalLaps: (laps: number) => void;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  virtualRecords: VirtualRecordEntry[];
  onClearRecords: () => void;
  onLaunchSession: (overrideMode?: GameMode) => void;
  onOrbitShowroom: (deltaYaw: number, deltaZoom?: number) => void;
  onExitToWebsite: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  showDevPerf?: boolean;
  onToggleDevPerf?: () => void;
}

export const GameMenuOverlay: React.FC<GameMenuOverlayProps> = ({
  screenState,
  onNavigateScreen,
  selectedKart,
  onSelectKart,
  selectedLiveryId,
  onSelectLivery,
  selectedNumber,
  onSelectNumber,
  setupMode,
  onChangeSetupMode,
  setupTimeOfDay,
  onChangeTimeOfDay,
  setupDifficulty,
  onChangeDifficulty,
  setupTotalLaps,
  onChangeTotalLaps,
  settings,
  onUpdateSettings,
  virtualRecords,
  onClearRecords,
  onLaunchSession,
  onOrbitShowroom,
  onExitToWebsite,
  isFullscreen,
  onToggleFullscreen,
  showDevPerf = false,
  onToggleDevPerf
}) => {
  const [settingsTab, setSettingsTab] = useState<'graphics' | 'audio' | 'camera' | 'controls'>('graphics');
  const [rebindingAction, setRebindingAction] = useState<keyof ControlBindings | null>(null);
  const [showManifest, setShowManifest] = useState(false);

  const activeKart = KART_PROFILES.find((k) => k.id === selectedKart) || KART_PROFILES[0];
  const activeLivery = KART_LIVERIES.find((l) => l.id === selectedLiveryId) || KART_LIVERIES[0];

  const handleCaptureKey = (action: keyof ControlBindings) => {
    setRebindingAction(action);
    const handler = (ev: KeyboardEvent) => {
      ev.preventDefault();
      ev.stopPropagation();
      onUpdateSettings({
        ...settings,
        controls: { ...settings.controls, [action]: ev.code }
      });
      setRebindingAction(null);
      window.removeEventListener('keydown', handler, true);
    };
    window.addEventListener('keydown', handler, true);
  };

  // 1. MAIN MENU OVERLAY (Left navigation rail over live 3D garage bay with kart framed on right 55%)
  if (screenState === 'menu') {
    return (
      <div className="absolute inset-0 z-20 flex flex-col justify-between gap-3 p-3.5 sm:p-8 pointer-events-auto overflow-y-auto">
        {/* Top Row: Brand Crest + Fullscreen */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <img
              src="/assets/aistudio/image_26688276.png"
              alt="Kart 2 Café Emblem"
              className="w-8 h-8 sm:w-10 sm:h-10 object-contain shrink-0"
            />
            <div>
              <span className="font-telemetry text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] text-[#E10600] block">
                BENGALURU 500M CIRCUIT
              </span>
              <h2 className="font-display text-lg sm:text-2xl font-black italic uppercase tracking-tight text-white">
                KART 2 CAFÉ · <span className="text-[#E10600]">VIRTUAL GP</span>
              </h2>
            </div>
          </div>

          <button
            onClick={onToggleFullscreen}
            className="px-2.5 py-1.5 sm:px-3 sm:py-2 bg-[#141620] hover:bg-[#1f2230] border border-white/15 text-[11px] sm:text-xs font-telemetry font-bold uppercase tracking-wider text-white rounded flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>
        </div>

        {/* Left Motorsport Menu Column (Leaves Right 55-60% open for 3D Garage Kart!) */}
        <div className="w-full max-w-[330px] my-auto space-y-1.5">
          {[
            {
              label: 'Start Race',
              sub: `${setupTotalLaps}-Lap Grand Prix vs AI`,
              icon: Trophy,
              accent: true,
              action: () => {
                onChangeSetupMode('race');
                onNavigateScreen('race_setup');
              }
            },
            {
              label: 'Time Attack',
              sub: 'Ghost Lap & Clean Track Pace',
              icon: Timer,
              action: () => {
                onChangeSetupMode('timeattack');
                onLaunchSession('timeattack');
              }
            },
            {
              label: 'Free Drive',
              sub: 'Open Track Exploration',
              icon: Compass,
              action: () => {
                onChangeSetupMode('freedrive');
                onLaunchSession('freedrive');
              }
            },
            {
              label: 'Select Kart',
              sub: `${activeKart.name} · #${selectedNumber}`,
              icon: Car,
              action: () => onNavigateScreen('kart_select')
            },
            {
              label: 'How To Play',
              sub: 'Controls, Rules & Surfaces',
              icon: BookOpen,
              action: () => onNavigateScreen('how_to_play')
            },
            {
              label: 'Settings',
              sub: 'Graphics, Audio, Camera & Keys',
              icon: Sliders,
              action: () => onNavigateScreen('settings')
            },
            {
              label: 'Leaderboard',
              sub: 'Virtual Simulator Times',
              icon: Flag,
              action: () => onNavigateScreen('leaderboard')
            },
            {
              label: 'Exit To Website',
              sub: 'Return to Kart 2 Café',
              icon: LogOut,
              action: onExitToWebsite
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={item.action}
                className={`w-full px-4 py-2.5 rounded border text-left flex items-center justify-between transition-all cursor-pointer group ${
                  item.accent
                    ? 'bg-[#E10600] hover:bg-[#c50500] border-[#E10600] text-white'
                    : 'bg-[#0e1017]/92 hover:bg-[#191c28] border-white/15 hover:border-white/35 text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      item.accent ? 'text-white' : 'text-[#E10600]'
                    }`}
                  />
                  <div>
                    <span className="font-display text-sm font-black italic uppercase tracking-wide block leading-tight">
                      {item.label}
                    </span>
                    <span
                      className={`font-telemetry text-[10px] uppercase block ${
                        item.accent ? 'text-white/85' : 'text-neutral-400'
                      }`}
                    >
                      {item.sub}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 opacity-70 group-hover:translate-x-0.5 transition-transform" />
              </button>
            );
          })}
        </div>

        {/* Bottom Active Garage Spec Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 shrink-0">
          <div
            className="px-3 py-2 sm:px-4 rounded border border-white/15 font-telemetry text-xs flex items-center gap-3 sm:gap-4"
            style={{ backgroundColor: 'rgba(11, 12, 16, 0.90)' }}
          >
            <div>
              <span className="text-[9px] sm:text-[10px] text-neutral-400 uppercase block">PIT BAY 01</span>
              <span className="font-bold text-white uppercase">{activeKart.name}</span>
            </div>
            <div className="h-6 w-[1px] bg-white/15" />
            <div>
              <span className="text-[9px] sm:text-[10px] text-neutral-400 uppercase block">ENGINE</span>
              <span className="font-bold text-[#E10600]">{activeKart.verifiedSpecs.engineOutput}</span>
            </div>
            <div className="h-6 w-[1px] bg-white/15 hidden sm:block" />
            <div className="hidden sm:block">
              <span className="text-[10px] text-neutral-400 uppercase block">LIVERY</span>
              <span className="font-bold text-neutral-200">{activeLivery.name}</span>
            </div>
          </div>

          <button
            onClick={() => onLaunchSession('autopilot')}
            className="px-3 py-2 sm:px-3.5 bg-[#141620] hover:bg-[#1e2130] border border-white/15 text-[10px] sm:text-[11px] font-telemetry font-bold uppercase tracking-wider text-neutral-300 rounded flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-[#E10600]" />
            <span>Autopilot Preview</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. KART SHOWROOM & 360° INSPECTION
  if (screenState === 'kart_select') {
    let dragging = false;
    let lastX = 0;

    return (
      <div className="absolute inset-0 z-20 flex flex-col justify-between gap-3 p-3.5 sm:p-7 pointer-events-auto overflow-y-auto">
        {/* Interactive Drag Zone behind UI panels */}
        <div
          className="fixed sm:absolute inset-0 pointer-events-auto cursor-grab active:cursor-grabbing touch-none"
          onPointerDown={(e) => {
            dragging = true;
            lastX = e.clientX;
          }}
          onPointerMove={(e) => {
            if (!dragging) return;
            const dx = e.clientX - lastX;
            lastX = e.clientX;
            onOrbitShowroom(-dx * 0.01);
          }}
          onPointerUp={() => {
            dragging = false;
          }}
          onPointerCancel={() => {
            dragging = false;
          }}
          onPointerLeave={() => {
            dragging = false;
          }}
          onWheel={(e) => {
            onOrbitShowroom(0, e.deltaY * 0.002);
          }}
        />

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between gap-2 pointer-events-auto shrink-0">
          <button
            onClick={() => onNavigateScreen('menu')}
            className="px-3 py-1.5 sm:px-3.5 sm:py-2 bg-[#11131a] hover:bg-[#1b1e29] border border-white/15 text-xs font-telemetry font-bold uppercase rounded flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#E10600]" />
            <span>Back to Pit Menu</span>
          </button>

          <div
            className="px-3 py-1.5 rounded border border-white/15 font-telemetry text-[10px] sm:text-[11px] text-neutral-300 uppercase"
            style={{ backgroundColor: 'rgba(11, 12, 16, 0.90)' }}
          >
            <span className="sm:hidden">Drag to spin 360°</span>
            <span className="hidden sm:inline">Drag anywhere to inspect 360° · Scroll to zoom</span>
          </div>
        </div>

        {/* Left Spec Card & Bottom Selector */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end mt-auto">
          <div
            className="lg:col-span-5 p-4 sm:p-5 rounded border border-white/15 pointer-events-auto space-y-3.5"
            style={{ backgroundColor: 'rgba(11, 12, 16, 0.92)' }}
          >
            <div>
              <span className="font-telemetry text-[10px] font-bold uppercase tracking-[0.2em] text-[#E10600]">
                {activeKart.categoryTag}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-black italic uppercase text-white">
                {activeKart.name}
              </h3>
              <p className="text-xs text-neutral-300 mt-1">{activeKart.description}</p>
            </div>

            {/* Verified Track Specs */}
            <div className="border-t border-white/10 pt-3">
              <span className="font-telemetry text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-2">
                VERIFIED REAL-WORLD KART SPECS
              </span>
              <div className="grid grid-cols-2 gap-2 font-telemetry text-[11px]">
                <div className="bg-[#161822] p-2 rounded">
                  <span className="text-neutral-400 block text-[9px]">OUTPUT</span>
                  <span className="text-white font-bold">{activeKart.verifiedSpecs.engineOutput}</span>
                </div>
                <div className="bg-[#161822] p-2 rounded">
                  <span className="text-neutral-400 block text-[9px]">CAPACITY</span>
                  <span className="text-white font-bold">{activeKart.verifiedSpecs.capacity}</span>
                </div>
                <div className="bg-[#161822] p-2 rounded">
                  <span className="text-neutral-400 block text-[9px]">MIN HEIGHT</span>
                  <span className="text-white font-bold">{activeKart.verifiedSpecs.minHeight}</span>
                </div>
                <div className="bg-[#161822] p-2 rounded">
                  <span className="text-neutral-400 block text-[9px]">BRAKES</span>
                  <span className="text-white font-bold">{activeKart.verifiedSpecs.brakes}</span>
                </div>
              </div>
            </div>

            {/* Virtual Simulator Handling Balance */}
            <div className="border-t border-white/10 pt-3">
              <span className="font-telemetry text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-2">
                VIRTUAL SIMULATOR HANDLING RATINGS
              </span>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 font-telemetry text-[10px]">
                {(
                  [
                    ['Top Pace', activeKart.virtualRatings.topPace],
                    ['Corner Grip', activeKart.virtualRatings.cornerGrip],
                    ['Braking', activeKart.virtualRatings.brakingResponse],
                    ['Stability', activeKart.virtualRatings.stability]
                  ] as [string, number][]
                ).map(([lbl, val]) => (
                  <div key={lbl}>
                    <div className="flex justify-between text-neutral-300 mb-0.5">
                      <span>{lbl}</span>
                      <span>{val}</span>
                    </div>
                    <div className="h-1.5 bg-[#1b1e29] rounded-sm overflow-hidden">
                      <div className="h-full bg-[#E10600]" style={{ width: `${val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right/Bottom Class, Livery & Number Picker */}
          <div
            className="lg:col-span-7 p-4 sm:p-5 rounded border border-white/15 pointer-events-auto space-y-4"
            style={{ backgroundColor: 'rgba(11, 12, 16, 0.92)' }}
          >
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {KART_PROFILES.map((kp) => (
                <button
                  key={kp.id}
                  onClick={() => onSelectKart(kp.id)}
                  className={`p-2 sm:p-3 rounded border text-left cursor-pointer transition-colors ${
                    selectedKart === kp.id
                      ? 'bg-[#E10600] border-[#E10600] text-white'
                      : 'bg-[#161822] border-white/15 text-neutral-200 hover:border-white/40'
                  }`}
                >
                  <span className="font-display text-xs sm:text-sm font-black italic uppercase block leading-tight">{kp.name}</span>
                  <span className="font-telemetry text-[9px] sm:text-[10px] opacity-85">{kp.verifiedSpecs.engineOutput}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 font-telemetry text-xs">
              <div>
                <span className="text-[10px] text-neutral-400 uppercase block mb-1.5">LIVERY</span>
                <div className="flex items-center gap-2">
                  {KART_LIVERIES.map((liv) => (
                    <button
                      key={liv.id}
                      onClick={() => onSelectLivery(liv.id)}
                      title={liv.name}
                      className={`w-8 h-8 rounded border-2 cursor-pointer ${
                        selectedLiveryId === liv.id ? 'border-white scale-105' : 'border-white/20'
                      }`}
                      style={{ backgroundColor: liv.primaryHex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] text-neutral-400 uppercase block mb-1.5">RACE NUMBER</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {KART_NUMBERS.map((num) => (
                    <button
                      key={num}
                      onClick={() => onSelectNumber(num)}
                      className={`px-2.5 py-1.5 rounded border font-bold cursor-pointer ${
                        selectedNumber === num
                          ? 'bg-white text-[#0B0B0F] border-white'
                          : 'bg-[#161822] text-neutral-300 border-white/15'
                      }`}
                    >
                      #{num}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onNavigateScreen('race_setup')}
                className="w-full sm:w-auto px-5 py-3 bg-[#E10600] hover:bg-[#b80500] text-white font-bold uppercase tracking-wider rounded cursor-pointer sm:ml-auto"
              >
                Confirm &amp; Setup Race
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. MODAL SCREENS (race_setup, how_to_play, settings, leaderboard)
  return (
    <div
      className="absolute inset-0 z-20 flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto"
      style={{ backgroundColor: 'rgba(8, 9, 13, 0.90)' }}
    >
      <div className="w-full max-w-4xl bg-[#11131a] border border-white/15 rounded overflow-hidden shadow-2xl my-auto">
        {/* Top Navigation Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 bg-[#171923] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => onNavigateScreen('menu')}
              className="px-2.5 py-1.5 sm:px-3 bg-[#0c0d12] hover:bg-[#1f2230] border border-white/15 text-xs font-telemetry font-bold uppercase rounded flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#E10600]" />
              <span>Menu</span>
            </button>
            <h3 className="font-display text-lg sm:text-2xl font-black italic uppercase text-white leading-tight">
              {screenState === 'race_setup'
                ? 'RACE SETUP'
                : screenState === 'how_to_play'
                ? 'HOW TO PLAY & TRACK RULES'
                : screenState === 'settings'
                ? 'SIMULATOR SETTINGS'
                : 'VIRTUAL CIRCUIT LEADERBOARD'}
            </h3>
          </div>
        </div>

        {/* Screen Body */}
        <div className="p-4 sm:p-6 max-h-[76dvh] overflow-y-auto space-y-5 sm:space-y-6">
          {screenState === 'race_setup' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 font-telemetry text-xs">
                {/* Mode */}
                <div className="space-y-2">
                  <span className="text-neutral-400 uppercase font-bold block">SESSION MODE</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'race', label: 'Grand Prix vs AI' },
                        { id: 'timeattack', label: 'Time Attack + Ghost' },
                        { id: 'freedrive', label: 'Free Drive' },
                        { id: 'autopilot', label: 'Autopilot Broadcast' }
                      ] as { id: GameMode; label: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        onClick={() => onChangeSetupMode(m.id)}
                        className={`p-2.5 sm:p-3 rounded border text-left font-bold uppercase cursor-pointer ${
                          setupMode === m.id
                            ? 'bg-[#E10600] border-[#E10600] text-white'
                            : 'bg-[#161822] border-white/15 text-neutral-300'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time of Day */}
                <div className="space-y-2">
                  <span className="text-neutral-400 uppercase font-bold block">TIME & LIGHTING</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'daylight', label: 'Day Race', icon: Sun },
                        { id: 'sunset', label: 'Sunset', icon: Sunset },
                        { id: 'night', label: 'Night GP', icon: Moon }
                      ] as const
                    ).map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        onClick={() => onChangeTimeOfDay(id)}
                        className={`p-2.5 sm:p-3 rounded border font-bold uppercase flex flex-col items-center gap-1 cursor-pointer ${
                          setupTimeOfDay === id
                            ? 'bg-white text-[#0B0B0F] border-white'
                            : 'bg-[#161822] border-white/15 text-neutral-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* AI Difficulty */}
                <div className="space-y-2">
                  <span className="text-neutral-400 uppercase font-bold block">AI OPPONENT PACE</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['rookie', 'intermediate', 'pro'] as AIDifficulty[]).map((d) => (
                      <button
                        key={d}
                        onClick={() => onChangeDifficulty(d)}
                        className={`py-2.5 rounded border font-bold uppercase cursor-pointer ${
                          setupDifficulty === d
                            ? 'bg-[#E10600] border-[#E10600] text-white'
                            : 'bg-[#161822] border-white/15 text-neutral-300'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Race Laps & Handling Assist */}
                <div className="space-y-2">
                  <span className="text-neutral-400 uppercase font-bold block">RACE DISTANCE & HANDLING</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {[3, 5, 10].map((laps) => (
                      <button
                        key={laps}
                        onClick={() => onChangeTotalLaps(laps)}
                        className={`flex-1 min-w-[70px] py-2.5 rounded border font-bold uppercase cursor-pointer ${
                          setupTotalLaps === laps
                            ? 'bg-white text-[#0B0B0F] border-white'
                            : 'bg-[#161822] border-white/15 text-neutral-300'
                        }`}
                      >
                        {laps} Laps
                      </button>
                    ))}
                    <button
                      onClick={() =>
                        onUpdateSettings({ ...settings, arcadeAssist: !settings.arcadeAssist })
                      }
                      className={`px-3 py-2.5 rounded border font-bold uppercase cursor-pointer ${
                        settings.arcadeAssist
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                          : 'bg-[#161822] border-white/15 text-neutral-300'
                      }`}
                    >
                      {settings.arcadeAssist ? 'Assist: ON' : 'Sim Physics'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4 border-t border-white/10">
                <button
                  onClick={() => onNavigateScreen('kart_select')}
                  className="px-3.5 py-2.5 bg-[#161822] hover:bg-[#1f2230] border border-white/15 font-telemetry text-xs font-bold uppercase rounded text-neutral-200 cursor-pointer"
                >
                  Change Kart ({activeKart.name})
                </button>
                <button
                  onClick={() => onLaunchSession(setupMode)}
                  className="px-5 py-3 bg-[#E10600] hover:bg-[#b80500] font-telemetry text-xs font-bold uppercase tracking-wider rounded text-white flex items-center gap-2 cursor-pointer ml-auto"
                >
                  <Play className="w-4 h-4" />
                  <span>Go To Starting Grid</span>
                </button>
              </div>
            </>
          )}

          {screenState === 'how_to_play' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-telemetry text-xs text-neutral-300">
              <div className="bg-[#161822] border border-white/10 p-4 rounded space-y-2.5">
                <h4 className="font-display text-lg font-black italic uppercase text-white">
                  CONTROLS & INPUTS
                </h4>
                <p>Accelerate: <strong className="text-white">{formatKeyCodeLabel(settings.controls.accelerate)}</strong> or Up Arrow</p>
                <p>Brake / Slow Reverse: <strong className="text-white">{formatKeyCodeLabel(settings.controls.brake)}</strong> or Down Arrow</p>
                <p>Steer: <strong className="text-white">{formatKeyCodeLabel(settings.controls.steerLeft)} / {formatKeyCodeLabel(settings.controls.steerRight)}</strong> or Left / Right Arrows</p>
                <p>Cycle 5 Cameras: <strong className="text-white">{formatKeyCodeLabel(settings.controls.camera)}</strong> (Chase, Driver POV, T-Cam, Heli, Cinematic)</p>
                <p>Reset to Track: <strong className="text-white">{formatKeyCodeLabel(settings.controls.reset)}</strong> · Pause: <strong className="text-white">{formatKeyCodeLabel(settings.controls.pause)}</strong></p>
                <p className="text-neutral-400">Controllers (Gamepad API) and mobile touch pedals are supported automatically.</p>
              </div>

              <div className="bg-[#161822] border border-white/10 p-4 rounded space-y-2.5">
                <h4 className="font-display text-lg font-black italic uppercase text-white">
                  CIRCUIT PHYSICS & RULES
                </h4>
                <p><strong className="text-[#E10600]">5-Light Start:</strong> Hold brake on the grid until all 5 red gantry lights go out.</p>
                <p><strong className="text-white">Single-Speed 4-Stroke Physics:</strong> No artificial shifts — maintain corner exit RPM through smooth apex lines.</p>
                <p><strong className="text-white">Surfaces:</strong> Asphalt offers peak grip, FIA kerbs trigger vibration, while grass and gravel traps slow your kart.</p>
                <p><strong className="text-white">Track Limits:</strong> Leaving the circuit repeatedly triggers 3 warnings followed by a +2.0s time penalty.</p>
              </div>
            </div>
          )}

          {screenState === 'settings' && (
            <div className="space-y-5 font-telemetry text-xs">
              <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
                {(
                  [
                    { id: 'graphics', label: 'Graphics', icon: Sliders },
                    { id: 'audio', label: 'Audio', icon: Volume2 },
                    { id: 'camera', label: 'Camera & HUD', icon: Compass },
                    { id: 'controls', label: 'Key Bindings', icon: Gamepad2 }
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setSettingsTab(id)}
                    className={`px-3.5 py-2 rounded font-bold uppercase flex items-center gap-1.5 cursor-pointer ${
                      settingsTab === id
                        ? 'bg-[#E10600] text-white'
                        : 'bg-[#161822] text-neutral-300 hover:bg-[#1e2130]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {settingsTab === 'graphics' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {(['auto', 'low', 'medium', 'high', 'ultra'] as GraphicsPreset[]).map((p) => (
                      <button
                        key={p}
                        onClick={() =>
                          onUpdateSettings({
                            ...settings,
                            graphics: presetToGraphicsConfig(p, settings.graphics)
                          })
                        }
                        className={`py-2.5 rounded border font-bold uppercase cursor-pointer ${
                          settings.graphics.preset === p
                            ? 'bg-[#E10600] border-[#E10600] text-white'
                            : 'bg-[#161822] border-white/15 text-neutral-300'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-[#161822] p-3.5 rounded space-y-1.5">
                      <div className="flex justify-between">
                        <span>Resolution Scale</span>
                        <span>{Math.round(settings.graphics.resolutionScale * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={65}
                        max={100}
                        step={5}
                        value={Math.round(settings.graphics.resolutionScale * 100)}
                        onChange={(e) =>
                          onUpdateSettings({
                            ...settings,
                            graphics: {
                              ...settings.graphics,
                              resolutionScale: Number(e.target.value) / 100
                            }
                          })
                        }
                        className="w-full accent-[#E10600]"
                      />
                    </div>

                    <div className="bg-[#161822] p-3.5 rounded flex items-center justify-between">
                      <span>Vegetation Density</span>
                      <select
                        value={settings.graphics.vegetationDensity}
                        onChange={(e) =>
                          onUpdateSettings({
                            ...settings,
                            graphics: {
                              ...settings.graphics,
                              vegetationDensity: e.target.value as GameSettings['graphics']['vegetationDensity']
                            }
                          })
                        }
                        className="bg-[#0c0d12] border border-white/20 px-2.5 py-1 rounded text-white uppercase"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="ultra">Ultra</option>
                      </select>
                    </div>

                    <button
                      onClick={() =>
                        onUpdateSettings({
                          ...settings,
                          graphics: {
                            ...settings.graphics,
                            bloom: !settings.graphics.bloom
                          }
                        })
                      }
                      className="bg-[#161822] p-3.5 rounded flex items-center justify-between cursor-pointer"
                    >
                      <span>Selective Bloom</span>
                      <span className={settings.graphics.bloom ? 'text-[#E10600] font-bold' : 'text-neutral-500'}>
                        {settings.graphics.bloom ? 'ENABLED' : 'DISABLED'}
                      </span>
                    </button>

                    <div className="bg-[#161822] p-3.5 rounded flex items-center justify-between">
                      <span>Frame Rate Limit</span>
                      <select
                        value={settings.graphics.fpsLimit}
                        onChange={(e) =>
                          onUpdateSettings({
                            ...settings,
                            graphics: {
                              ...settings.graphics,
                              fpsLimit: Number(e.target.value) as 0 | 30 | 60
                            }
                          })
                        }
                        className="bg-[#0c0d12] border border-white/20 px-2.5 py-1 rounded text-white"
                      >
                        <option value={0}>Uncapped</option>
                        <option value={60}>60 FPS</option>
                        <option value={30}>30 FPS</option>
                      </select>
                    </div>

                    {onToggleDevPerf && (
                      <button
                        onClick={onToggleDevPerf}
                        className="bg-[#161822] p-3.5 rounded flex items-center justify-between cursor-pointer sm:col-span-2"
                      >
                        <span>Developer Performance Monitor (Shift+P)</span>
                        <span className={showDevPerf ? 'text-[#E10600] font-bold' : 'text-neutral-500'}>
                          {showDevPerf ? 'VISIBLE' : 'HIDDEN'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {settingsTab === 'audio' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(
                    [
                      { key: 'master', label: 'Master Volume' },
                      { key: 'engine', label: '4-Stroke Engine' },
                      { key: 'environment', label: 'Tires & Track Surface' },
                      { key: 'sfx', label: 'UI & Race Beeps' },
                      { key: 'music', label: 'Ambient Score' }
                    ] as const
                  ).map(({ key, label }) => (
                    <div key={key} className="bg-[#161822] p-3.5 rounded space-y-1.5">
                      <div className="flex justify-between">
                        <span>{label}</span>
                        <span>{Math.round(settings.audio[key] * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(settings.audio[key] * 100)}
                        onChange={(e) =>
                          onUpdateSettings({
                            ...settings,
                            audio: { ...settings.audio, [key]: Number(e.target.value) / 100 }
                          })
                        }
                        className="w-full accent-[#E10600]"
                      />
                    </div>
                  ))}
                </div>
              )}

              {settingsTab === 'camera' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-[#161822] p-3.5 rounded space-y-1.5">
                    <div className="flex justify-between">
                      <span>Field of View (FOV)</span>
                      <span>{settings.camera.fov}°</span>
                    </div>
                    <input
                      type="range"
                      min={54}
                      max={82}
                      value={settings.camera.fov}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          camera: { ...settings.camera, fov: Number(e.target.value) }
                        })
                      }
                      className="w-full accent-[#E10600]"
                    />
                  </div>
                  <div className="bg-[#161822] p-3.5 rounded space-y-1.5">
                    <div className="flex justify-between">
                      <span>Camera Responsiveness</span>
                      <span>{settings.camera.sensitivity.toFixed(1)}x</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={16}
                      value={Math.round(settings.camera.sensitivity * 10)}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          camera: { ...settings.camera, sensitivity: Number(e.target.value) / 10 }
                        })
                      }
                      className="w-full accent-[#E10600]"
                    />
                  </div>
                </div>
              )}

              {settingsTab === 'controls' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      ['accelerate', 'Accelerate'],
                      ['brake', 'Brake / Reverse'],
                      ['steerLeft', 'Steer Left'],
                      ['steerRight', 'Steer Right'],
                      ['camera', 'Switch Camera'],
                      ['reset', 'Reset Kart'],
                      ['pause', 'Pause Menu']
                    ] as [keyof ControlBindings, string][]
                  ).map(([key, label]) => (
                    <div
                      key={key}
                      className="bg-[#161822] p-3 rounded flex items-center justify-between"
                    >
                      <span>{label}</span>
                      <button
                        onClick={() => handleCaptureKey(key)}
                        className={`px-3 py-1 rounded border font-bold cursor-pointer ${
                          rebindingAction === key
                            ? 'bg-[#E10600] border-[#E10600] text-white'
                            : 'bg-[#0c0d12] border-white/20 text-white'
                        }`}
                      >
                        {rebindingAction === key
                          ? 'PRESS KEY...'
                          : formatKeyCodeLabel(settings.controls[key])}
                      </button>
                    </div>
                  ))}
                  <div className="sm:col-span-2 pt-2">
                    <button
                      onClick={() => onUpdateSettings(DEFAULT_SETTINGS)}
                      className="px-4 py-2 bg-[#1b1e29] hover:bg-[#262a3a] border border-white/15 rounded uppercase font-bold cursor-pointer"
                    >
                      Reset All Settings to Default
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {screenState === 'leaderboard' && (
            <div className="space-y-4 font-telemetry text-xs">
              <div className="bg-[#161822] border-l-4 border-[#E10600] p-3 rounded-r flex flex-wrap items-center justify-between gap-3">
                <p className="text-neutral-300">
                  Local browser records for the <strong className="text-white">Virtual Simulator Circuit</strong>. Real-world track transponder records remain separate on the main website leaderboard.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowManifest((p) => !p)}
                    className="px-3 py-1.5 bg-[#0c0d12] border border-white/15 rounded uppercase font-bold cursor-pointer"
                  >
                    {showManifest ? 'Hide Asset Manifest' : 'View Asset Manifest'}
                  </button>
                  {virtualRecords.length > 0 && (
                    <button
                      onClick={onClearRecords}
                      className="px-3 py-1.5 bg-[#2a1216] border border-[#E10600]/40 text-red-300 rounded uppercase font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>

              {!showManifest ? (
                virtualRecords.length === 0 ? (
                  <div className="p-8 text-center bg-[#0c0d12] border border-white/10 rounded text-neutral-400">
                    No virtual lap records saved yet. Complete a lap in Time Attack or Grand Prix to record your personal best.
                  </div>
                ) : (
                  <div className="border border-white/10 rounded overflow-hidden">
                    <div className="bg-[#181a24] px-4 py-2 grid grid-cols-12 font-bold text-neutral-400 uppercase text-[10px]">
                      <span className="col-span-1">#</span>
                      <span className="col-span-3">DRIVER</span>
                      <span className="col-span-3">KART</span>
                      <span className="col-span-2">MODE</span>
                      <span className="col-span-3 text-right">LAP TIME</span>
                    </div>
                    <div className="divide-y divide-white/10">
                      {virtualRecords.map((rec, idx) => (
                        <div
                          key={rec.id}
                          className="px-4 py-2.5 grid grid-cols-12 items-center bg-[#0d0e14]"
                        >
                          <span className="col-span-1 text-neutral-400">{idx + 1}</span>
                          <span className="col-span-3 font-bold text-white">{rec.driverName} #{rec.kartNumber}</span>
                          <span className="col-span-3 uppercase text-neutral-300">{rec.kartId}</span>
                          <span className="col-span-2 uppercase text-neutral-400">{rec.mode}</span>
                          <span className="col-span-3 text-right font-bold text-emerald-400">
                            {formatRaceTime(rec.lapTimeMs)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              ) : (
                <div className="border border-white/10 rounded overflow-hidden">
                  <div className="bg-[#181a24] px-4 py-2 font-bold text-[10px] uppercase text-neutral-400">
                    SIMULATOR ASSET & PROCEDURAL PIPELINE MANIFEST
                  </div>
                  <div className="divide-y divide-white/10">
                    {ASSET_MANIFEST.map((item) => (
                      <div key={item.name} className="p-3 bg-[#0d0e14] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-white block">{item.name}</span>
                          <span className="text-[11px] text-neutral-400">{item.source}</span>
                        </div>
                        <div className="text-left sm:text-right text-[11px]">
                          <span className="text-[#E10600] block font-bold">{item.license}</span>
                          <span className="text-neutral-400">{item.sizeEstimate}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
