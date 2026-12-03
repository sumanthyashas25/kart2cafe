import React, { useState } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  CameraMode,
  formatRaceTime,
  GameMode,
  GameScreenState,
  TimingRow
} from '../gameState';

export interface MinimapDot {
  x: number;
  y: number;
  isPlayer: boolean;
}

interface RacingHudProps {
  screenState: GameScreenState;
  mode: GameMode;
  showHud: boolean;
  onToggleHud: () => void;
  cameraMode: CameraMode;
  onCycleCamera: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onPause: () => void;
  onResetKart: () => void;
  onSkipGrid: () => void;
  // Telemetry
  speedKmh: number;
  rpm: number;
  rpmMax: number;
  throttle: number; // 0..1
  brake: number; // 0..1
  positionRank: number;
  totalRacers: number;
  currentLap: number;
  totalLaps: number;
  lapTimeMs: number;
  bestLapMs: number | null;
  ghostDeltaSec: number | null;
  warningsCount: number;
  penaltySec: number;
  countdownLights: number;
  countdownLabel: string;
  eventBanner: string;
  standings: TimingRow[];
  minimapPath: string;
  minimapDots: MinimapDot[];
  isTouchDevice: boolean;
  onTouchInput: (field: 'up' | 'down' | 'left' | 'right', active: boolean) => void;
}

const CAM_NAMES: Record<CameraMode, string> = {
  chase: 'CHASE',
  driver: 'DRIVER POV',
  tcam: 'T-CAM',
  heli: 'HELI',
  cinematic: 'CINEMATIC'
};

export const RacingHud: React.FC<RacingHudProps> = ({
  screenState,
  mode,
  showHud,
  onToggleHud,
  cameraMode,
  onCycleCamera,
  isFullscreen,
  onToggleFullscreen,
  onPause,
  onResetKart,
  onSkipGrid,
  speedKmh,
  rpm,
  rpmMax,
  throttle,
  brake,
  positionRank,
  totalRacers,
  currentLap,
  totalLaps,
  lapTimeMs,
  bestLapMs,
  ghostDeltaSec,
  warningsCount,
  penaltySec,
  countdownLights,
  countdownLabel,
  eventBanner,
  standings,
  minimapPath,
  minimapDots,
  isTouchDevice,
  onTouchInput
}) => {
  const [showTower, setShowTower] = useState(false);

  const rpmPct = Math.min(100, Math.round((rpm / Math.max(1, rpmMax)) * 100));

  return (
    <div className="absolute inset-0 z-10 pointer-events-none select-none">
      {/* Top-Right Always Accessible Utility Controls + Minimap */}
      <div className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 flex flex-col items-end gap-1.5 sm:gap-2 pointer-events-auto">
        <div
          className="flex items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded border border-white/15"
          style={{ backgroundColor: 'rgba(11, 12, 16, 0.90)' }}
        >
          <button
            onClick={onCycleCamera}
            title="Switch Camera (C)"
            className="px-2 sm:px-2.5 py-1.5 bg-[#181a24] hover:bg-[#232635] text-white text-[11px] font-telemetry font-bold uppercase rounded flex items-center gap-1.5 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 text-[#E10600]" />
            <span className="hidden sm:inline">{CAM_NAMES[cameraMode]}</span>
          </button>

          <button
            onClick={onResetKart}
            title="Reset Kart to Track (R)"
            className="p-1.5 bg-[#181a24] hover:bg-[#232635] text-neutral-200 rounded cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onToggleHud}
            title="Toggle HUD"
            className="p-1.5 bg-[#181a24] hover:bg-[#232635] text-neutral-200 rounded cursor-pointer"
          >
            {showHud ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onToggleFullscreen}
            title="Fullscreen"
            className="p-1.5 bg-[#181a24] hover:bg-[#232635] text-neutral-200 rounded cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onPause}
            title="Pause (ESC)"
            className="px-2 sm:px-2.5 py-1.5 bg-[#E10600] hover:bg-[#b80500] text-white text-[11px] font-telemetry font-bold uppercase rounded flex items-center gap-1 cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pause</span>
          </button>
        </div>

        {/* Circuit Minimap */}
        {showHud && (
          <div
            className="w-20 h-20 sm:w-32 sm:h-32 rounded border border-white/15 p-1.5 sm:p-2 pointer-events-none"
            style={{ backgroundColor: 'rgba(11, 12, 16, 0.88)' }}
          >
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <path
                d={minimapPath}
                fill="none"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {minimapDots.map((dot, idx) => (
                <circle
                  key={idx}
                  cx={dot.x}
                  cy={dot.y}
                  r={dot.isPlayer ? 4.3 : 2.8}
                  fill={dot.isPlayer ? '#E10600' : '#f8fafc'}
                  stroke="#0B0B0F"
                  strokeWidth="1"
                />
              ))}
            </svg>
          </div>
        )}
      </div>

      {/* Top-Left Timing Box & Expandable Live Tower */}
      {showHud && (
        <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 flex flex-col items-start gap-1.5 sm:gap-2">
          <div
            className="px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 rounded border border-white/15 flex items-center gap-2.5 sm:gap-4 font-telemetry"
            style={{ backgroundColor: 'rgba(11, 12, 16, 0.90)' }}
          >
            {mode === 'race' && (
              <>
                <div>
                  <span className="text-[9px] sm:text-[10px] text-neutral-400 uppercase block">POS</span>
                  <span className="text-base sm:text-2xl font-black text-white leading-none">
                    P{positionRank}
                    <span className="text-[10px] sm:text-xs text-neutral-400">/{totalRacers}</span>
                  </span>
                </div>
                <div className="h-5 sm:h-7 w-[1px] bg-white/15" />
              </>
            )}

            <div>
              <span className="text-[9px] sm:text-[10px] text-neutral-400 uppercase block">LAP</span>
              <span className="text-base sm:text-2xl font-bold text-white leading-none">
                {mode === 'race' ? `${currentLap}/${totalLaps}` : currentLap}
              </span>
            </div>

            <div className="h-5 sm:h-7 w-[1px] bg-white/15" />

            <div>
              <span className="text-[9px] sm:text-[10px] text-neutral-400 uppercase block">CURRENT</span>
              <span className="text-xs sm:text-lg font-bold text-white leading-none">
                {formatRaceTime(lapTimeMs)}
              </span>
            </div>

            <div className="h-7 w-[1px] bg-white/15 hidden sm:block" />

            <div className="hidden sm:block">
              <span className="text-[10px] text-neutral-400 uppercase block">BEST</span>
              <span className="text-base sm:text-lg font-bold text-emerald-400 leading-none">
                {formatRaceTime(bestLapMs)}
              </span>
            </div>

            {mode === 'timeattack' && ghostDeltaSec !== null && (
              <>
                <div className="h-5 sm:h-7 w-[1px] bg-white/15" />
                <div>
                  <span className="text-[9px] sm:text-[10px] text-neutral-400 uppercase block">GHOST</span>
                  <span
                    className={`text-xs sm:text-sm font-bold leading-none ${
                      ghostDeltaSec <= 0 ? 'text-emerald-400' : 'text-[#E10600]'
                    }`}
                  >
                    {ghostDeltaSec <= 0 ? '' : '+'}
                    {ghostDeltaSec.toFixed(2)}s
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Warnings / Penalty Flag + Optional Live Timing Tower Toggle */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pointer-events-auto font-telemetry">
            {(warningsCount > 0 || penaltySec > 0) && (
              <div className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-[#E10600] text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider rounded">
                TRACK LIMITS {warningsCount}/3 {penaltySec > 0 ? `· +${penaltySec}.0s` : ''}
              </div>
            )}

            {mode === 'race' && standings.length > 0 && (
              <button
                onClick={() => setShowTower((p) => !p)}
                className="px-2 py-1 sm:px-2.5 sm:py-1 bg-[#11131a] border border-white/15 text-[9px] sm:text-[10px] font-bold uppercase text-neutral-300 hover:text-white rounded cursor-pointer"
              >
                {showTower ? 'Hide Timing' : 'Timing Tower'}
              </button>
            )}
          </div>

          {mode === 'race' && showTower && standings.length > 0 && (
            <div
              className="w-48 sm:w-56 rounded border border-white/15 overflow-hidden font-telemetry text-[10px] sm:text-[11px]"
              style={{ backgroundColor: 'rgba(11, 12, 16, 0.90)' }}
            >
              {standings.map((row) => (
                <div
                  key={row.id}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 flex items-center justify-between border-b border-white/5 last:border-b-0 ${
                    row.isPlayer ? 'bg-[#E10600]/25 text-white font-bold' : 'text-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span className="w-4 text-neutral-400">{row.position}</span>
                    <span className="text-[10px] text-neutral-500">#{row.number}</span>
                    <span>{row.name}</span>
                  </div>
                  <span className="text-[10px] text-neutral-400">
                    {row.position === 1 ? 'LEADER' : `+${row.gapSeconds.toFixed(1)}s`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Top-Center F1 5-Light Countdown / Grid Intro / Race Flags */}
      {(screenState === 'grid' || screenState === 'countdown') && (
        <div className="absolute top-20 sm:top-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2.5 sm:gap-3 pointer-events-auto max-w-[92vw]">
          {screenState === 'countdown' && (
            <div
              className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 rounded border border-white/20 flex items-center gap-2.5 sm:gap-3.5"
              style={{ backgroundColor: 'rgba(11, 12, 16, 0.94)' }}
            >
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="w-5 h-5 sm:w-8 sm:h-8 rounded-full border-2 border-neutral-700"
                  style={{
                    backgroundColor: i <= countdownLights ? '#E10600' : '#260808',
                    boxShadow: i <= countdownLights ? '0 0 14px rgba(225,6,0,0.85)' : 'none'
                  }}
                />
              ))}
            </div>
          )}

          <div
            className="px-3.5 py-2 rounded border border-white/15 flex items-center gap-2.5 sm:gap-3 font-telemetry text-[11px] sm:text-xs font-bold uppercase tracking-widest text-white text-center"
            style={{ backgroundColor: 'rgba(11, 12, 16, 0.92)' }}
          >
            <span>{countdownLabel || 'BENGALURU STARTING GRID'}</span>
            {screenState === 'grid' && (
              <button
                onClick={onSkipGrid}
                className="px-2.5 py-1 bg-[#E10600] hover:bg-[#b80500] text-white text-[10px] rounded cursor-pointer shrink-0"
              >
                Skip Intro
              </button>
            )}
          </div>
        </div>
      )}

      {eventBanner && screenState === 'racing' && (
        <div className="absolute top-16 sm:top-20 left-1/2 -translate-x-1/2 max-w-[90vw] text-center">
          <div
            className="px-4 sm:px-5 py-1.5 sm:py-2 border-l-4 border-[#E10600] rounded-r font-telemetry text-[11px] sm:text-sm font-bold uppercase tracking-widest text-white"
            style={{ backgroundColor: 'rgba(11, 12, 16, 0.92)' }}
          >
            {eventBanner}
          </div>
        </div>
      )}

      {/* Bottom-Right Digital Speedometer, Continuous RPM & Pedal Bars (positioned above touch pedals when touch active) */}
      {showHud && screenState === 'racing' && (
        <div
          className={`absolute font-telemetry rounded border border-white/15 ${
            isTouchDevice
              ? 'bottom-[90px] right-3 sm:bottom-[104px] sm:right-4 px-3 py-2 sm:px-4 sm:py-2.5 w-40 sm:w-52'
              : 'bottom-3 right-3 sm:bottom-5 sm:right-5 px-4 py-3 w-48 sm:w-60'
          }`}
          style={{ backgroundColor: 'rgba(11, 12, 16, 0.90)' }}
        >
          <div className="flex items-baseline justify-between">
            <div>
              <span className={`${isTouchDevice ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'} font-black text-white leading-none`}>
                {speedKmh}
              </span>
              <span className="text-[10px] sm:text-xs font-bold text-[#E10600] ml-1">KM/H</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] sm:text-[10px] text-neutral-400 uppercase block">4-STROKE</span>
              <span className="text-[10px] sm:text-xs font-bold text-neutral-200">{Math.round(rpm)} RPM</span>
            </div>
          </div>

          {/* Continuous Single-Speed RPM Bar */}
          <div className="mt-2 h-1.5 sm:h-2 w-full bg-[#1a1c26] rounded-sm overflow-hidden">
            <div
              className="h-full transition-all duration-75"
              style={{
                width: `${rpmPct}%`,
                backgroundColor: rpmPct > 86 ? '#E10600' : rpmPct > 65 ? '#f59e0b' : '#ffffff'
              }}
            />
          </div>

          {/* Throttle & Brake Pedal Bars */}
          <div className="mt-2 grid grid-cols-2 gap-2 text-[9px] sm:text-[10px]">
            <div>
              <div className="flex justify-between text-neutral-400 mb-0.5">
                <span>THROTTLE</span>
                <span>{Math.round(throttle * 100)}%</span>
              </div>
              <div className="h-1.5 bg-[#1a1c26] rounded-sm overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${throttle * 100}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-neutral-400 mb-0.5">
                <span>BRAKE</span>
                <span>{Math.round(brake * 100)}%</span>
              </div>
              <div className="h-1.5 bg-[#1a1c26] rounded-sm overflow-hidden">
                <div className="h-full bg-[#E10600]" style={{ width: `${brake * 100}%` }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile / Touch Screen Controls (Visible across all touch viewports including landscape phones & tablets) */}
      {isTouchDevice && screenState === 'racing' && (
        <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex items-end justify-between gap-4 pointer-events-auto">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onPointerDown={() => onTouchInput('left', true)}
              onPointerUp={() => onTouchInput('left', false)}
              onPointerCancel={() => onTouchInput('left', false)}
              onPointerLeave={() => onTouchInput('left', false)}
              onContextMenu={(e) => e.preventDefault()}
              aria-label="Steer Left"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-[#141620]/90 border border-white/25 flex items-center justify-center active:bg-[#E10600] touch-none select-none cursor-pointer"
            >
              <ChevronLeft className="w-7 h-7" />
            </button>
            <button
              type="button"
              onPointerDown={() => onTouchInput('right', true)}
              onPointerUp={() => onTouchInput('right', false)}
              onPointerCancel={() => onTouchInput('right', false)}
              onPointerLeave={() => onTouchInput('right', false)}
              onContextMenu={(e) => e.preventDefault()}
              aria-label="Steer Right"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-[#141620]/90 border border-white/25 flex items-center justify-center active:bg-[#E10600] touch-none select-none cursor-pointer"
            >
              <ChevronRight className="w-7 h-7" />
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onPointerDown={() => onTouchInput('down', true)}
              onPointerUp={() => onTouchInput('down', false)}
              onPointerCancel={() => onTouchInput('down', false)}
              onPointerLeave={() => onTouchInput('down', false)}
              onContextMenu={(e) => e.preventDefault()}
              aria-label="Brake"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-[#2a1216]/90 border border-[#E10600]/65 font-telemetry text-xs font-bold uppercase active:bg-[#E10600] touch-none select-none cursor-pointer"
            >
              BRK
            </button>
            <button
              type="button"
              onPointerDown={() => onTouchInput('up', true)}
              onPointerUp={() => onTouchInput('up', false)}
              onPointerCancel={() => onTouchInput('up', false)}
              onPointerLeave={() => onTouchInput('up', false)}
              onContextMenu={(e) => e.preventDefault()}
              aria-label="Throttle"
              className="w-14 h-16 sm:w-16 sm:h-[72px] rounded-lg bg-[#0f291e]/90 border border-emerald-500/65 font-telemetry text-xs font-bold uppercase active:bg-emerald-600 touch-none select-none cursor-pointer"
            >
              GAS
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
