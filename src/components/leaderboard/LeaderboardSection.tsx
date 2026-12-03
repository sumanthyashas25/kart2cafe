import React, { useState } from 'react';
import { LeaderboardEntry, KartCategory } from '../../types';
import { getStoredLeaderboard } from '../../lib/storage';
import { Trophy, ShieldCheck, Flag } from 'lucide-react';

interface LeaderboardSectionProps {
  onOpenBooking: () => void;
}

export const LeaderboardSection: React.FC<LeaderboardSectionProps> = ({ onOpenBooking }) => {
  const [entries] = useState<LeaderboardEntry[]>(() => getStoredLeaderboard());
  const [categoryFilter, setCategoryFilter] = useState<KartCategory | 'all'>('all');

  const filteredEntries = entries.filter(
    (e) => (categoryFilter === 'all' || e.kartCategory === categoryFilter) && e.isVerified
  );

  return (
    <section id="leaderboard" className="py-20 bg-[#15151E] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                OPTICAL TIMING STANDINGS
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              CHASE THE <span className="text-[#E10600]">FASTEST LAP.</span>
            </h2>
          </div>

          <div className="mt-4 md:mt-0 w-full md:w-auto flex flex-wrap sm:inline-flex items-center p-1 bg-[#0B0B0F] rounded-lg border border-white/15 gap-1">
            {([
              { id: 'all', label: 'All Karts' },
              { id: 'raptor', label: 'Raptor (7 BHP)' },
              { id: 'kid', label: 'Kid Kart' },
              { id: 'twin', label: 'Twin Kart' }
            ] as const).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider rounded transition-colors cursor-pointer whitespace-nowrap ${
                  categoryFilter === tab.id
                    ? 'bg-[#E10600] text-white'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white text-[#15151E] f1-card-frame overflow-hidden shadow-2xl">
          <div className="p-4 bg-[#0B0B0F] text-white flex items-center justify-between text-xs font-telemetry border-b border-white/10">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#E10600]" />
              <span className="font-bold uppercase tracking-wider">
                Official Verified Transponder Records
              </span>
            </div>
            <span className="text-neutral-400">500M Asphalt Track · Bengaluru</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-telemetry text-sm">
              <thead className="bg-neutral-100 border-b border-neutral-200 text-xs uppercase tracking-wider text-neutral-600">
                <tr>
                  <th className="py-3.5 px-6 font-bold w-16">Pos</th>
                  <th className="py-3.5 px-6 font-bold">Driver</th>
                  <th className="py-3.5 px-6 font-bold">Machine</th>
                  <th className="py-3.5 px-6 font-bold">Lap Time</th>
                  <th className="py-3.5 px-6 font-bold">Date Logged</th>
                  <th className="py-3.5 px-6 font-bold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredEntries.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-4 px-6 font-bold text-base">
                      {idx === 0 ? (
                        <span className="w-7 h-7 rounded bg-[#E10600] text-white flex items-center justify-center font-black text-xs">
                          1
                        </span>
                      ) : (
                        <span className="w-7 h-7 rounded bg-[#15151E] text-white flex items-center justify-center font-bold text-xs">
                          {idx + 1}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 font-bold text-[#15151E]">
                      {row.driverName}
                    </td>
                    <td className="py-4 px-6 uppercase text-xs font-bold text-[#E10600]">
                      {row.kartCategory === 'raptor'
                        ? 'Raptor Solo (7 BHP)'
                        : row.kartCategory === 'kid'
                        ? 'Kid Junior (6 BHP)'
                        : 'Twin Tandem (7 BHP)'}
                    </td>
                    <td className="py-4 px-6 font-mono font-bold text-base text-[#15151E]">
                      {row.lapTime}
                    </td>
                    <td className="py-4 px-6 text-neutral-600 text-xs">
                      {row.date}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15151E] uppercase">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#E10600]" />
                        <span>Verified</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-neutral-100 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-telemetry">
            <span className="text-neutral-600">
              Times logged via optical trackside transponders.
            </span>
            <button
              onClick={onOpenBooking}
              className="px-4 py-2 bg-[#E10600] hover:bg-[#B00000] text-white font-bold uppercase tracking-wider text-xs rounded shadow cursor-pointer flex items-center gap-1.5"
            >
              <Flag className="w-3.5 h-3.5 fill-white" />
              <span>Set Your Lap Record</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
