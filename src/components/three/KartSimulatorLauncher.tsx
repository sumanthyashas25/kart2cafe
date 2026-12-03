import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Flag, Gamepad2, Gauge, Play, Sparkles, Timer, Trophy } from 'lucide-react';
import { KartCategory } from '../../types';

const LazyInteractive3DKartRide = lazy(() =>
  import('./Interactive3DKartRide').then((mod) => ({
    default: mod.Interactive3DKartRide
  }))
);

interface KartSimulatorLauncherProps {
  onOpenBooking: (kartId?: KartCategory) => void;
  autoLaunch?: boolean;
}

export const KartSimulatorLauncher: React.FC<KartSimulatorLauncherProps> = ({
  onOpenBooking,
  autoLaunch = false
}) => {
  const [isLaunched, setIsLaunched] = useState<boolean>(autoLaunch);

  useEffect(() => {
    if (autoLaunch) {
      setIsLaunched(true);
    }
  }, [autoLaunch]);

  useEffect(() => {
    const onLaunchEvent = () => {
      setIsLaunched(true);
      const el = document.getElementById('interactive-3d-ride');
      el?.scrollIntoView({ behavior: 'smooth' });
    };
    window.addEventListener('k2c-launch-3d-sim', onLaunchEvent);
    return () => window.removeEventListener('k2c-launch-3d-sim', onLaunchEvent);
  }, []);

  if (isLaunched) {
    return (
      <Suspense
        fallback={
          <section
            id="interactive-3d-ride"
            className="relative w-full bg-[#0B0B0F] text-white border-b border-white/10"
          >
            <div className="bg-[#15151E] border-b border-white/10 px-4 sm:px-6 lg:px-10 py-4">
              <div className="max-w-[1440px] mx-auto">
                <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                  INTERACTIVE 3D CIRCUIT SIMULATOR
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-black italic uppercase tracking-tight text-white leading-none mt-1">
                  KART 2 CAFÉ · <span className="text-[#E10600]">THE VIRTUAL GRAND PRIX.</span>
                </h2>
              </div>
            </div>
            <div className="w-full h-[590px] sm:h-[690px] flex flex-col items-center justify-center bg-[#0B0B0F] px-4 text-center">
              <div className="w-12 h-12 rounded-full border-4 border-white/15 border-t-[#E10600] animate-spin mb-4" />
              <p className="font-display text-xl sm:text-2xl font-black italic uppercase tracking-wide">
                LOADING 3D SIMULATOR ENGINE...
              </p>
              <p className="font-telemetry text-xs text-neutral-400 mt-1.5 uppercase tracking-widest">
                Downloading Three.js WebGL Pipeline &amp; Bengaluru Track Geometry
              </p>
            </div>
          </section>
        }
      >
        <LazyInteractive3DKartRide
          onOpenBooking={onOpenBooking}
          onExitGame={() => setIsLaunched(false)}
        />
      </Suspense>
    );
  }

  return (
    <section
      id="interactive-3d-ride"
      className="relative w-full bg-[#0B0B0F] text-white border-b border-white/10 overflow-hidden"
    >
      {/* Top Section Editorial Bar */}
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
              onClick={() => setIsLaunched(true)}
              className="px-4 py-2 bg-white hover:bg-neutral-200 text-[#15151E] font-bold uppercase tracking-wider rounded transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-[#E10600] text-[#E10600]" />
              <span>Start 3D Game</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenBooking()}
              className="px-3.5 py-2 bg-[#E10600] hover:bg-[#b80500] text-white font-bold uppercase tracking-wider rounded transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Book Real Track</span>
            </button>
          </div>
        </div>
      </div>

      {/* Zero-GPU Lightweight F1 Pit Bay Static Preview */}
      <div className="relative w-full min-h-[460px] py-10 sm:py-12 lg:py-0 lg:h-[640px] bg-[#0B0B0F] racing-grid-bg flex items-center">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 72% 48%, rgba(225,6,0,0.18) 0%, rgba(11,11,15,0.92) 60%)'
          }}
        />

        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Callout & Feature Specs */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#15151E] border border-white/15 font-telemetry text-[11px] uppercase tracking-widest text-neutral-300 rounded">
              <Sparkles className="w-3.5 h-3.5 text-[#E10600]" />
              <span>On-Demand WebGL Engine · Zero Background Load</span>
            </div>

            <h3 className="font-display text-3xl sm:text-5xl font-black italic uppercase tracking-tight leading-[0.95]">
              DRIVE THE 500M{' '}
              <span className="text-[#E10600]">BENGALURU CIRCUIT</span> IN 3D.
            </h3>

            <p className="text-sm sm:text-base text-neutral-300 max-w-xl leading-relaxed">
              Step into Pit Bay 01 and test our Raptor 7 BHP, Kid 6 BHP, and Twin Tandem karts.
              Race 5 autonomous AI drivers, chase your Time Attack ghost, or explore in Free Drive
              across Daylight, Sunset, and Floodlit Night GP modes.
            </p>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 font-telemetry text-[11px] sm:text-xs max-w-lg">
              <div className="bg-[#15151E] border border-white/10 p-2.5 sm:p-3 rounded">
                <Trophy className="w-4 h-4 text-[#E10600] mb-1" />
                <span className="block font-bold text-white uppercase">Grand Prix AI</span>
                <span className="text-[10px] sm:text-[11px] text-neutral-400">6-Kart Grid</span>
              </div>
              <div className="bg-[#15151E] border border-white/10 p-2.5 sm:p-3 rounded">
                <Timer className="w-4 h-4 text-[#E10600] mb-1" />
                <span className="block font-bold text-white uppercase">Ghost Attack</span>
                <span className="text-[10px] sm:text-[11px] text-neutral-400">Sector Delta</span>
              </div>
              <div className="bg-[#15151E] border border-white/10 p-2.5 sm:p-3 rounded">
                <Gauge className="w-4 h-4 text-[#E10600] mb-1" />
                <span className="block font-bold text-white uppercase">120Hz Physics</span>
                <span className="text-[10px] sm:text-[11px] text-neutral-400">Touch &amp; Keys</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => setIsLaunched(true)}
                className="w-full sm:w-auto justify-center px-6 sm:px-7 py-3.5 sm:py-4 bg-[#E10600] hover:bg-[#b80500] text-white font-display text-base sm:text-lg font-black italic uppercase tracking-wider rounded transition-colors flex items-center gap-2.5 cursor-pointer shadow-[0_10px_30px_rgba(225,6,0,0.35)]"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>START 3D RACING GAME</span>
              </button>

              <div className="flex items-center gap-2 text-xs font-telemetry text-neutral-400 px-1 sm:px-3">
                <Gamepad2 className="w-4 h-4 text-[#E10600]" />
                <span>Loads WebGL only when launched</span>
              </div>
            </div>
          </div>

          {/* Right Lightweight Static Showroom Kart Preview */}
          <div className="lg:col-span-6 hidden sm:flex flex-col items-center">
            <div className="relative w-full max-w-xl f1-card-frame bg-[#15151E] p-4 sm:p-6 shadow-2xl">
              <div className="flex items-center justify-between font-telemetry text-[11px] uppercase text-neutral-400 mb-3">
                <span className="text-white font-bold">PIT BAY 01 · RAPTOR PRO 7 BHP</span>
                <span className="text-[#E10600] font-bold">PREVIEW READY</span>
              </div>
              <div className="relative aspect-[16/10] w-full bg-white rounded overflow-hidden flex items-center justify-center p-4">
                <img
                  src="/assets/aistudio/90157309-d4f2-4fcc-94db-fb1fda68ca8d_7f6dda27.webp"
                  alt="Kart 2 Café Raptor Pro 7 BHP Preview"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="mt-3 flex items-center justify-between font-telemetry text-[11px] text-neutral-400">
                <span>5 CAMERAS · 4-STROKE AUDIO SYNTH · ADAPTIVE FPS</span>
                <span className="text-white font-bold">BANNERGHATTA 500M</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
