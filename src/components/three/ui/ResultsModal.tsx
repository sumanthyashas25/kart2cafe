import React from 'react';
import { Flag, Home, RotateCcw, Trophy } from 'lucide-react';
import { formatRaceTime, KART_PROFILES, RaceResultSummary } from '../gameState';

interface ResultsModalProps {
  result: RaceResultSummary;
  onRaceAgain: () => void;
  onMainMenu: () => void;
  onOpenBooking: () => void;
}

export const ResultsModal: React.FC<ResultsModalProps> = ({
  result,
  onRaceAgain,
  onMainMenu,
  onOpenBooking
}) => {
  const kartName = KART_PROFILES.find((k) => k.id === result.kartId)?.name || 'Raptor Kart';

  return (
    <div
      className="absolute inset-0 z-30 flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto"
      style={{ backgroundColor: 'rgba(8, 9, 13, 0.92)' }}
    >
      <div className="w-full max-w-3xl bg-[#11131a] border border-white/15 rounded overflow-hidden shadow-2xl my-auto">
        {/* Top Banner */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 bg-[#171923] border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-[#E10600] rounded flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-telemetry text-[10px] font-bold uppercase tracking-[0.22em] text-[#E10600] block">
                CHEQUERED FLAG · VIRTUAL CLASSIFICATION
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-black italic uppercase text-white">
                {result.mode === 'race'
                  ? `FINISHED P${result.position} OF ${result.totalRacers}`
                  : 'SESSION COMPLETE'}
              </h3>
            </div>
          </div>

          <div className="text-left sm:text-right font-telemetry">
            <span className="text-[10px] uppercase text-neutral-400 block">CHASSIS</span>
            <span className="text-sm font-bold uppercase text-white">{kartName}</span>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-telemetry">
            <div className="bg-[#0b0c11] border border-white/10 p-3.5 rounded">
              <span className="text-[10px] text-neutral-400 uppercase block">TOTAL TIME</span>
              <span className="text-lg font-bold text-white">{formatRaceTime(result.totalTimeMs)}</span>
            </div>
            <div className="bg-[#0b0c11] border border-white/10 p-3.5 rounded">
              <span className="text-[10px] text-neutral-400 uppercase block">BEST LAP</span>
              <span className="text-lg font-bold text-emerald-400">
                {formatRaceTime(result.bestLapMs)}
              </span>
            </div>
            <div className="bg-[#0b0c11] border border-white/10 p-3.5 rounded">
              <span className="text-[10px] text-neutral-400 uppercase block">AVERAGE LAP</span>
              <span className="text-lg font-bold text-white">
                {formatRaceTime(result.averageLapMs)}
              </span>
            </div>
            <div className="bg-[#0b0c11] border border-white/10 p-3.5 rounded">
              <span className="text-[10px] text-neutral-400 uppercase block">PENALTIES</span>
              <span className="text-lg font-bold text-amber-400">
                {result.penaltySec > 0 ? `+${result.penaltySec}.0s` : 'CLEAN'}
              </span>
            </div>
          </div>

          {/* Classification Table */}
          {result.standings.length > 0 && (
            <div className="border border-white/10 rounded overflow-hidden">
              <div className="bg-[#181a24] px-4 py-2 font-telemetry text-[10px] font-bold uppercase tracking-wider text-neutral-400 grid grid-cols-12">
                <span className="col-span-2">POS</span>
                <span className="col-span-5">DRIVER</span>
                <span className="col-span-2 text-right">LAPS</span>
                <span className="col-span-3 text-right">BEST LAP</span>
              </div>
              <div className="divide-y divide-white/10 font-telemetry text-xs">
                {result.standings.map((row) => (
                  <div
                    key={row.id}
                    className={`px-4 py-2.5 grid grid-cols-12 items-center ${
                      row.isPlayer ? 'bg-[#E10600]/20 text-white font-bold' : 'bg-[#0d0e14] text-neutral-300'
                    }`}
                  >
                    <span className="col-span-2">P{row.position}</span>
                    <span className="col-span-5 flex items-center gap-2">
                      <span className="px-1.5 py-0.5 bg-white/10 text-[10px] rounded">#{row.number}</span>
                      <span>{row.name}</span>
                    </span>
                    <span className="col-span-2 text-right">{row.lapCount}</span>
                    <span className="col-span-3 text-right">{formatRaceTime(row.bestLapMs)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Brand Conversion CTA */}
          <div className="bg-[#161822] border-l-4 border-[#E10600] p-4 rounded-r flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-display text-base sm:text-lg font-black italic uppercase text-white">
                YOU&apos;VE RACED THE VIRTUAL TRACK. NOW EXPERIENCE THE REAL ONE.
              </p>
              <p className="font-telemetry text-xs text-neutral-400 mt-0.5">
                Bannerghatta Road, Bengaluru · Open Mon–Sun 11:00 AM – 10:00 PM
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenBooking}
              className="px-5 py-3 bg-[#E10600] hover:bg-[#b80500] text-white font-telemetry text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center gap-2 cursor-pointer shrink-0 transition-colors"
            >
              <Flag className="w-4 h-4" />
              <span>Book Real Track</span>
            </button>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onMainMenu}
              className="px-4 py-2.5 bg-[#191b25] hover:bg-[#232635] border border-white/15 text-neutral-200 font-telemetry text-xs font-bold uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Main Menu</span>
            </button>
            <button
              type="button"
              onClick={onRaceAgain}
              className="px-5 py-2.5 bg-white hover:bg-neutral-200 text-[#0B0B0F] font-telemetry text-xs font-bold uppercase tracking-wider rounded flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Race Again</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
