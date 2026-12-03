import React from 'react';
import { X } from 'lucide-react';
import { AIDifficulty, GameMode, KART_PROFILES, TimeOfDay } from '../gameState';
import { KartCategory } from '../../../types';

interface LoadingScreenProps {
  progressPct: number;
  statusLabel: string;
  selectedKart: KartCategory;
  mode: GameMode;
  timeOfDay: TimeOfDay;
  difficulty: AIDifficulty;
  minimapPath: string;
  onCancel: () => void;
}

const RACING_TIPS = [
  'Single-speed 4-stroke karts carry momentum through corners — brake smoothly in a straight line before apex turn-in.',
  'Use the serrated red-and-white FIA kerbs cleanly, but keep two tires inside track limits to avoid time penalties.',
  'On the Bengaluru uphill sweep, stay smooth on steering inputs to prevent rear-axle lateral slip.',
  'Hold brake during the 5-light start sequence and launch the instant lights go out.'
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  progressPct,
  statusLabel,
  selectedKart,
  mode,
  timeOfDay,
  difficulty,
  minimapPath,
  onCancel
}) => {
  const kart = KART_PROFILES.find((k) => k.id === selectedKart) || KART_PROFILES[0];
  const tipIndex = Math.min(RACING_TIPS.length - 1, Math.floor(progressPct / 30));

  return (
    <div
      className="absolute inset-0 z-30 flex flex-col justify-between p-6 sm:p-10 text-white"
      style={{ backgroundColor: '#090a0e' }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/image_26688276.png"
            alt="Kart 2 Café Emblem"
            className="w-9 h-9 object-contain"
          />
          <div>
            <span className="font-telemetry text-[11px] uppercase tracking-[0.22em] text-[#E10600] block font-bold">
              BENGALURU 500M CIRCUIT · SESSION LOADING
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-black italic uppercase tracking-tight">
              THE VIRTUAL GRAND PRIX
            </h3>
          </div>
        </div>

        <button
          onClick={onCancel}
          className="px-3.5 py-2 bg-[#161822] hover:bg-[#232636] border border-white/15 text-xs font-telemetry font-bold uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <X className="w-4 h-4 text-[#E10600]" />
          <span>Cancel</span>
        </button>
      </div>

      {/* Center Split: Session Info + Circuit Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto py-6">
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-telemetry">
            <div className="bg-[#12141c] border border-white/10 p-3.5 rounded">
              <span className="text-[10px] text-neutral-400 uppercase block">MODE</span>
              <span className="text-sm font-bold uppercase text-white">
                {mode === 'race' ? 'Grand Prix' : mode === 'timeattack' ? 'Time Attack' : mode === 'freedrive' ? 'Free Drive' : 'Autopilot'}
              </span>
            </div>
            <div className="bg-[#12141c] border border-white/10 p-3.5 rounded">
              <span className="text-[10px] text-neutral-400 uppercase block">MACHINE</span>
              <span className="text-sm font-bold uppercase text-[#E10600]">{kart.name}</span>
            </div>
            <div className="bg-[#12141c] border border-white/10 p-3.5 rounded">
              <span className="text-[10px] text-neutral-400 uppercase block">CONDITIONS</span>
              <span className="text-sm font-bold uppercase text-white">
                {timeOfDay === 'daylight' ? 'Day Race' : timeOfDay === 'sunset' ? 'Sunset Race' : 'Night GP'}
              </span>
            </div>
            <div className="bg-[#12141c] border border-white/10 p-3.5 rounded">
              <span className="text-[10px] text-neutral-400 uppercase block">AI GRID</span>
              <span className="text-sm font-bold uppercase text-white">{difficulty}</span>
            </div>
          </div>

          <div className="bg-[#12141c] border-l-4 border-[#E10600] p-4 rounded-r">
            <span className="font-telemetry text-[10px] uppercase tracking-widest text-[#E10600] font-bold block mb-1">
              TRACK ENGINEER BRIEFING
            </span>
            <p className="text-sm text-neutral-200 leading-relaxed">{RACING_TIPS[tipIndex]}</p>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center justify-center bg-[#101219] border border-white/10 rounded p-6">
          <span className="font-telemetry text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-3">
            TRACK MAP · BANNERGHATTA ROAD
          </span>
          <svg viewBox="0 0 100 100" className="w-40 h-40">
            <path
              d={minimapPath || 'M 20 75 L 70 75 L 85 45 L 75 20 L 35 28 L 15 55 Z'}
              fill="none"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <path
              d={minimapPath || 'M 20 75 L 70 75 L 85 45 L 75 20 L 35 28 L 15 55 Z'}
              fill="none"
              stroke="#E10600"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Bottom Real Progress Bar */}
      <div className="space-y-2 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between font-telemetry text-xs">
          <span className="text-neutral-300 uppercase tracking-wider">{statusLabel}</span>
          <span className="text-white font-bold">{Math.round(progressPct)}%</span>
        </div>
        <div className="w-full h-2 bg-[#1a1c26] overflow-hidden rounded-sm">
          <div
            className="h-full bg-[#E10600] transition-all duration-150"
            style={{ width: `${Math.min(100, Math.max(4, progressPct))}%` }}
          />
        </div>
      </div>
    </div>
  );
};
