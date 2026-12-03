import React, { useState } from 'react';
import { Disc } from 'lucide-react';

interface GamingArenaProps {
  onOpenBooking: () => void;
}

export const GamingArena: React.FC<GamingArenaProps> = ({ onOpenBooking }) => {
  const [ballStruck, setBallStruck] = useState(false);

  const handleStrikeSnooker = () => {
    setBallStruck(true);
    setTimeout(() => setBallStruck(false), 1600);
  };

  return (
    <section id="gaming" className="py-20 bg-[#15151E] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                SECTOR 03 — INDOOR ARENA
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              COMPETITION BEYOND <span className="text-[#E10600]">THE TRACK.</span>
            </h2>
          </div>

          <div className="mt-4 md:mt-0 font-telemetry text-xs text-neutral-400 uppercase tracking-widest">
            SNOOKER · FOOSBALL · BOARD GAMES & ARCADE
          </div>
        </div>

        {/* 3-Part F1 Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Main Showcase: Championship Snooker (8 cols) */}
          <div className="lg:col-span-8 bg-[#0B0B0F] f1-card-frame p-4 sm:p-8 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-telemetry">
                <span className="bg-[#E10600] text-white px-2.5 py-0.5 rounded-sm font-bold uppercase">
                  CHAMPIONSHIP SNOOKER
                </span>
                <span className="text-neutral-400">TOURNAMENT SLATE</span>
              </div>

              <button
                onClick={handleStrikeSnooker}
                className="px-3.5 py-1.5 bg-[#15151E] hover:bg-[#E10600] text-xs font-telemetry font-bold rounded border border-white/15 transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Disc className="w-3.5 h-3.5 text-[#E10600]" />
                <span>{ballStruck ? 'Break In Motion...' : 'Take Break Shot'}</span>
              </button>
            </div>

            <div className="relative my-5 sm:my-6 rounded-xl overflow-hidden border border-white/10">
              <img
                src="/src/assets/images/gaming_snooker_arena_1796279913054.jpg"
                alt="Championship snooker table at Kart 2 Café Bengaluru"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-[240px] sm:h-[380px] object-cover"
              />

              <div
                className={`absolute bottom-[20%] left-[18%] w-5 h-5 rounded-full bg-white shadow-lg border border-neutral-400 transition-all duration-700 ${
                  ballStruck ? 'translate-x-28 sm:translate-x-48 -translate-y-12 sm:-translate-y-20 scale-90' : 'translate-x-0 translate-y-0'
                }`}
              />
              <div
                className={`absolute top-[28%] right-[22%] flex gap-1 transition-all duration-700 ${
                  ballStruck ? 'scale-110 opacity-90' : 'scale-100'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-[#E10600] shadow" />
                <div className="w-4 h-4 rounded-full bg-[#E10600] shadow" />
                <div className="w-4 h-4 rounded-full bg-[#E10600] shadow" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
              <div>
                <span className="font-telemetry text-xs text-[#E10600] uppercase font-bold tracking-wider">
                  PRECISION MEETS PLAY.
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-black italic uppercase text-white mt-0.5">
                  Full-Size Championship Snooker
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-lg">
                  Challenge friends or sharpen your cue skills in a dedicated snooker lounge featuring tournament cloth and balanced cues.
                </p>
              </div>

              <button
                onClick={onOpenBooking}
                className="shrink-0 px-5 py-3 bg-[#E10600] hover:bg-[#B00000] text-white font-bold text-xs tracking-wider uppercase rounded transition-all cursor-pointer"
              >
                RESERVE LOUNGE
              </button>
            </div>
          </div>

          {/* Right Column: Foosball & Board Games (White Contrast Cards) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="flex-1 bg-white text-[#15151E] f1-card-frame p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-telemetry mb-2">
                  <span className="text-[#E10600] font-bold uppercase">FAST-PACED TABLE FOOTBALL</span>
                  <span className="text-neutral-500">MULTIPLAYER</span>
                </div>
                <h3 className="font-display text-3xl font-black italic uppercase text-[#15151E]">
                  FOOSBALL ARENA
                </h3>
                <span className="font-telemetry text-xs font-semibold text-neutral-500 uppercase block mt-1">
                  FAST HANDS. BIG WINS.
                </span>
                <p className="text-xs sm:text-sm text-neutral-600 mt-2 leading-relaxed">
                  Bring your crew together for rapid-fire table football matches between track heats.
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-neutral-200 flex items-center justify-between text-xs font-telemetry">
                <span className="text-neutral-500">2 to 4 Players</span>
                <span className="text-[#E10600] font-bold">READY TO PLAY</span>
              </div>
            </div>

            <div className="flex-1 bg-white text-[#15151E] f1-card-frame p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs font-telemetry mb-2">
                  <span className="text-[#E10600] font-bold uppercase">SOCIAL GAMES & ARCADE</span>
                  <span className="text-neutral-500">ALL AGES</span>
                </div>
                <h3 className="font-display text-3xl font-black italic uppercase text-[#15151E]">
                  BOARD GAMES & ARCADE
                </h3>
                <span className="font-telemetry text-xs font-semibold text-neutral-500 uppercase block mt-1">
                  PLAY BEYOND THE TRACK.
                </span>
                <p className="text-xs sm:text-sm text-neutral-600 mt-2 leading-relaxed">
                  Unwind between races with indoor tabletop strategy games, carrom, chess, and arcade entertainment.
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-neutral-200 flex items-center justify-between text-xs font-telemetry">
                <span className="text-neutral-500">Group Friendly</span>
                <span className="text-[#E10600] font-bold">LOUNGE ACCESS</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
