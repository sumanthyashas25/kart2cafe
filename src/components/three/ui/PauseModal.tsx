import React, { useState } from 'react';
import { Play, RotateCcw, Home, LogOut, Camera, Volume2, Sliders, Gamepad2 } from 'lucide-react';
import {
  CameraMode,
  formatKeyCodeLabel,
  GameSettings,
  GraphicsPreset,
  presetToGraphicsConfig
} from '../gameState';

interface PauseModalProps {
  cameraMode: CameraMode;
  onChangeCamera: (mode: CameraMode) => void;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
  onExitToSite: () => void;
}

const CAMERA_LABELS: { id: CameraMode; label: string }[] = [
  { id: 'chase', label: 'Chase' },
  { id: 'driver', label: 'Driver POV' },
  { id: 'tcam', label: 'T-Cam' },
  { id: 'heli', label: 'Heli' },
  { id: 'cinematic', label: 'Cinematic' }
];

export const PauseModal: React.FC<PauseModalProps> = ({
  cameraMode,
  onChangeCamera,
  settings,
  onUpdateSettings,
  onResume,
  onRestart,
  onMainMenu,
  onExitToSite
}) => {
  const [tab, setTab] = useState<'actions' | 'audio' | 'graphics' | 'controls'>('actions');

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-8 overflow-y-auto"
      style={{ backgroundColor: 'rgba(8, 9, 13, 0.90)' }}
    >
      <div className="w-full max-w-2xl bg-[#12131a] border border-white/15 rounded overflow-hidden shadow-2xl my-auto">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#171923] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-telemetry text-[10px] font-bold uppercase tracking-[0.22em] text-[#E10600] block">
              SESSION PAUSED
            </span>
            <h3 className="font-display text-2xl font-black italic uppercase text-white">
              RACE CONTROL
            </h3>
          </div>
          <div className="flex items-center gap-1.5 font-telemetry text-[11px]">
            {(
              [
                { id: 'actions', label: 'Menu', icon: Play },
                { id: 'audio', label: 'Audio', icon: Volume2 },
                { id: 'graphics', label: 'Graphics', icon: Sliders },
                { id: 'controls', label: 'Controls', icon: Gamepad2 }
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`px-2.5 py-1.5 rounded font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors ${
                  tab === id
                    ? 'bg-[#E10600] text-white'
                    : 'bg-[#0c0d12] text-neutral-300 hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
          {tab === 'actions' && (
            <>
              <div>
                <span className="font-telemetry text-[11px] uppercase tracking-wider text-neutral-400 flex items-center gap-1.5 mb-2">
                  <Camera className="w-3.5 h-3.5 text-[#E10600]" />
                  Camera Angle
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {CAMERA_LABELS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => onChangeCamera(c.id)}
                      className={`py-2 px-2 rounded text-xs font-telemetry font-bold uppercase border cursor-pointer transition-colors ${
                        cameraMode === c.id
                          ? 'bg-[#E10600] border-[#E10600] text-white'
                          : 'bg-[#0c0d12] border-white/15 text-neutral-300 hover:border-white/40'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  onClick={onResume}
                  className="py-3 px-4 bg-[#E10600] hover:bg-[#b80500] text-white font-telemetry text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Resume Race</span>
                </button>
                <button
                  onClick={onRestart}
                  className="py-3 px-4 bg-[#1c1f2b] hover:bg-[#262a3a] border border-white/15 text-white font-telemetry text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-[#E10600]" />
                  <span>Restart Session</span>
                </button>
                <button
                  onClick={onMainMenu}
                  className="py-3 px-4 bg-[#141620] hover:bg-[#1e2130] border border-white/15 text-neutral-200 font-telemetry text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>Main Menu</span>
                </button>
                <button
                  onClick={onExitToSite}
                  className="py-3 px-4 bg-transparent hover:bg-white/10 border border-white/15 text-neutral-300 font-telemetry text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Exit to Website</span>
                </button>
              </div>
            </>
          )}

          {tab === 'audio' && (
            <div className="space-y-4 font-telemetry text-xs">
              <div className="flex items-center justify-between">
                <span className="uppercase font-bold text-neutral-200">Mute All Audio</span>
                <button
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      audio: { ...settings.audio, muted: !settings.audio.muted }
                    })
                  }
                  className={`px-3 py-1.5 rounded uppercase font-bold cursor-pointer ${
                    settings.audio.muted ? 'bg-[#E10600] text-white' : 'bg-[#1c1f2b] text-neutral-200'
                  }`}
                >
                  {settings.audio.muted ? 'Muted' : 'Active'}
                </button>
              </div>
              {(
                [
                  { key: 'master', label: 'Master Volume' },
                  { key: 'engine', label: 'Engine 4-Stroke' },
                  { key: 'environment', label: 'Tires & Track Surface' },
                  { key: 'sfx', label: 'UI & Race Signals' },
                  { key: 'music', label: 'Ambient Score' }
                ] as const
              ).map(({ key, label }) => (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-neutral-300">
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

          {tab === 'graphics' && (
            <div className="space-y-4 font-telemetry text-xs">
              <div>
                <span className="uppercase text-neutral-400 block mb-2">Quality Preset</span>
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
                      className={`py-2 rounded uppercase font-bold border cursor-pointer ${
                        settings.graphics.preset === p
                          ? 'bg-[#E10600] border-[#E10600] text-white'
                          : 'bg-[#0c0d12] border-white/15 text-neutral-300'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      graphics: { ...settings.graphics, bloom: !settings.graphics.bloom }
                    })
                  }
                  className="p-3 bg-[#0c0d12] border border-white/15 rounded flex items-center justify-between cursor-pointer"
                >
                  <span className="uppercase text-neutral-300">Bloom</span>
                  <span className={settings.graphics.bloom ? 'text-[#E10600] font-bold' : 'text-neutral-500'}>
                    {settings.graphics.bloom ? 'ON' : 'OFF'}
                  </span>
                </button>
                <button
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      camera: { ...settings.camera, showHud: !settings.camera.showHud }
                    })
                  }
                  className="p-3 bg-[#0c0d12] border border-white/15 rounded flex items-center justify-between cursor-pointer"
                >
                  <span className="uppercase text-neutral-300">HUD Overlay</span>
                  <span className={settings.camera.showHud ? 'text-[#E10600] font-bold' : 'text-neutral-500'}>
                    {settings.camera.showHud ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {tab === 'controls' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-telemetry text-xs">
              {(
                [
                  ['Throttle', settings.controls.accelerate],
                  ['Brake / Reverse', settings.controls.brake],
                  ['Steer Left', settings.controls.steerLeft],
                  ['Steer Right', settings.controls.steerRight],
                  ['Switch Camera', settings.controls.camera],
                  ['Reset Kart', settings.controls.reset],
                  ['Pause / Menu', settings.controls.pause]
                ] as [string, string][]
              ).map(([label, code]) => (
                <div
                  key={label}
                  className="bg-[#0c0d12] border border-white/10 p-2.5 rounded flex items-center justify-between"
                >
                  <span className="text-neutral-300 uppercase">{label}</span>
                  <span className="px-2 py-0.5 bg-[#1b1e29] border border-white/15 text-white font-bold rounded">
                    {formatKeyCodeLabel(code)}
                  </span>
                </div>
              ))}
              <div className="col-span-2 text-[11px] text-neutral-400 pt-1">
                Arrow keys and connected gamepads (Left Stick + RT/LT) are active automatically. Customize bindings in Main Menu Settings.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
