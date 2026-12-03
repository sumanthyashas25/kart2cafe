import React, { useState } from 'react';
import { KARTS_DATA } from '../../data/initialData';
import { KartCategory } from '../../types';
import { Flag, CheckCircle2, RotateCw, Volume2, Info } from 'lucide-react';
import { playKartEngineRev } from '../../lib/storage';

interface KartShowroomProps {
  onSelectKartForBooking: (kartId: KartCategory) => void;
  selectedCategory?: KartCategory;
}

export const KartShowroom: React.FC<KartShowroomProps> = ({
  onSelectKartForBooking,
  selectedCategory = 'raptor'
}) => {
  const [activeKartId, setActiveKartId] = useState<KartCategory>(selectedCategory);
  const [activeAngleIndex, setActiveAngleIndex] = useState<number>(0);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);

  const angles = ['Studio 3/4', 'Chassis & Engine', 'Cockpit & Safety'];
  const kart = KARTS_DATA.find((k) => k.id === activeKartId) || KARTS_DATA[0];

  const handleKartSwitch = (id: KartCategory) => {
    setActiveKartId(id);
    setActiveAngleIndex(0);
    setActiveHotspot(null);
  };

  return (
    <section id="showroom" className="py-20 bg-[#0B0B0F] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                SECTOR 02 — FLEET SHOWROOM
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              CHOOSE YOUR <span className="text-[#E10600]">MACHINE.</span>
            </h2>
          </div>

          {/* F1 Fleet Switcher */}
          <div className="mt-6 md:mt-0 w-full md:w-auto grid grid-cols-3 sm:inline-flex items-center p-1 bg-[#15151E] rounded-lg border border-white/15 gap-1 sm:gap-0">
            {KARTS_DATA.map((k) => {
              const isSelected = k.id === activeKartId;
              return (
                <button
                  key={k.id}
                  onClick={() => handleKartSwitch(k.id)}
                  className={`px-2 sm:px-4 py-2 text-[11px] sm:text-sm font-bold uppercase tracking-wider rounded transition-all cursor-pointer text-center truncate ${
                    isSelected
                      ? 'bg-[#E10600] text-white'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  {k.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Showroom Interactive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Visual Paddock */}
          <div className="lg:col-span-8 flex flex-col justify-between bg-[#15151E] f1-card-frame overflow-hidden relative min-h-[360px] sm:min-h-[480px] p-4 sm:p-6">
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-telemetry text-[11px] sm:text-xs">
                <span className="bg-[#E10600] text-white px-2.5 py-0.5 font-bold uppercase tracking-wider rounded-sm">
                  {kart.categoryTag}
                </span>
                <span className="text-neutral-300">ENGINE: {kart.engineOutput}</span>
                <span className="text-neutral-600 hidden sm:inline">·</span>
                <span className="text-neutral-300">{kart.capacity}</span>
              </div>

              <button
                onClick={() => playKartEngineRev('rev')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0B0B0F] hover:bg-black text-neutral-200 hover:text-white rounded text-xs font-telemetry border border-white/15 transition-colors cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#E10600]" />
                <span>REV ENGINE</span>
              </button>
            </div>

            {/* Kart Display with Hotspots */}
            <div className="relative my-auto py-4 flex items-center justify-center">
              <img
                src={kart.image}
                alt={`${kart.name} - Kart 2 Café Bengaluru`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="max-h-[240px] sm:max-h-[360px] w-full object-contain transition-all duration-300 rounded-lg"
                style={{
                  transform:
                    activeAngleIndex === 1
                      ? 'scale(1.04) rotate(1deg)'
                      : activeAngleIndex === 2
                      ? 'scale(1.02) rotate(-1deg)'
                      : 'scale(1)'
                }}
              />

              <button
                onClick={() => setActiveHotspot(activeHotspot === 'engine' ? null : 'engine')}
                className="absolute top-1/3 right-1/4 w-7 h-7 rounded-full bg-[#E10600] text-white text-xs font-bold flex items-center justify-center shadow-lg border-2 border-white hover:scale-110 transition-transform cursor-pointer"
                title="Engine Hotspot"
              >
                1
              </button>
              <button
                onClick={() => setActiveHotspot(activeHotspot === 'brakes' ? null : 'brakes')}
                className="absolute bottom-1/4 left-1/3 w-7 h-7 rounded-full bg-[#E10600] text-white text-xs font-bold flex items-center justify-center shadow-lg border-2 border-white hover:scale-110 transition-transform cursor-pointer"
                title="Braking Hotspot"
              >
                2
              </button>
              <button
                onClick={() => setActiveHotspot(activeHotspot === 'safety' ? null : 'safety')}
                className="absolute top-1/4 left-1/2 w-7 h-7 rounded-full bg-[#E10600] text-white text-xs font-bold flex items-center justify-center shadow-lg border-2 border-white hover:scale-110 transition-transform cursor-pointer"
                title="Safety Harness Hotspot"
              >
                3
              </button>

              {activeHotspot && (
                <div className="absolute bottom-4 left-4 right-4 bg-[#0B0B0F]/95 p-4 rounded-xl border border-[#E10600]">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-telemetry text-xs text-[#E10600] uppercase font-bold block">
                        TECHNICAL INSPECTION
                      </span>
                      <h4 className="font-display text-xl font-bold text-white uppercase">
                        {activeHotspot === 'engine' && `Powertrain: ${kart.specs.power}`}
                        {activeHotspot === 'brakes' && `Stopping System: ${kart.specs.brakes}`}
                        {activeHotspot === 'safety' && `Driver Protection: ${kart.specs.safetyHarness}`}
                      </h4>
                      <p className="text-xs text-neutral-300 mt-1">
                        {activeHotspot === 'engine' && 'Tuned torque response built for rapid corner-exit acceleration on the 500m asphalt layout.'}
                        {activeHotspot === 'brakes' && 'Responsive braking force ensuring consistent deceleration into Sector 01.'}
                        {activeHotspot === 'safety' && 'Full driver protection conforming to commercial karting standards.'}
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveHotspot(null)}
                      className="text-xs text-neutral-400 hover:text-white uppercase font-telemetry cursor-pointer"
                    >
                      Close ✕
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 text-xs font-telemetry text-neutral-400">
              <div className="flex flex-wrap items-center gap-2">
                <RotateCw className="w-4 h-4 text-[#E10600]" />
                <span>VIEW:</span>
                <div className="flex flex-wrap items-center gap-1">
                  {angles.map((ang, idx) => (
                    <button
                      key={ang}
                      onClick={() => setActiveAngleIndex(idx)}
                      className={`px-2 sm:px-2.5 py-1 rounded transition-colors cursor-pointer ${
                        activeAngleIndex === idx
                          ? 'bg-white text-[#15151E] font-bold'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {ang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-[#E10600]" />
                <span>Click points 1, 2, 3 to inspect hardware</span>
              </div>
            </div>
          </div>

          {/* Right Specifications Card (Crisp White Card Accent in F1 Grid) */}
          <div className="lg:col-span-4 flex flex-col justify-between bg-white text-[#15151E] f1-card-frame p-6 shadow-2xl">
            <div>
              <span className="font-telemetry text-xs font-bold text-[#E10600] uppercase tracking-wider block">
                {kart.tagline}
              </span>
              <h3 className="font-display text-3xl sm:text-4xl font-black italic uppercase text-[#15151E] mt-1">
                {kart.name}
              </h3>
              <p className="text-sm text-neutral-600 mt-2">
                {kart.description}
              </p>

              <div className="mt-6 space-y-3 border-t border-b border-neutral-200 py-4 font-telemetry text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500 uppercase text-xs">Engine Output</span>
                  <span className="font-bold text-[#15151E]">{kart.engineOutput}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500 uppercase text-xs">Capacity</span>
                  <span className="font-bold text-[#15151E]">{kart.capacity}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500 uppercase text-xs">Height Requirement</span>
                  <span className="font-bold text-[#E10600]">{kart.minHeight}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500 uppercase text-xs">Eligibility Age</span>
                  <span className="font-bold text-[#15151E]">{kart.ageGroup}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500 uppercase text-xs">Chassis</span>
                  <span className="font-semibold text-neutral-800">{kart.specs.chassis}</span>
                </div>
              </div>

              <div className="mt-4">
                <span className="text-xs font-telemetry uppercase tracking-wider font-bold text-neutral-700 block mb-2">
                  Safety & Rider Requirements:
                </span>
                <ul className="space-y-1.5 text-xs text-neutral-600">
                  {kart.eligibilityRules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#E10600] shrink-0 mt-0.5" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-neutral-200">
              <button
                onClick={() => onSelectKartForBooking(kart.id)}
                className="w-full py-4 bg-[#E10600] hover:bg-[#B00000] text-white font-bold text-sm tracking-wider uppercase rounded shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Flag className="w-4 h-4 fill-white" />
                <span>
                  {kart.id === 'raptor' && 'BOOK RAPTOR KART'}
                  {kart.id === 'kid' && 'EXPLORE JUNIOR KARTING'}
                  {kart.id === 'twin' && 'BOOK TWIN KART'}
                </span>
              </button>
              <span className="block text-center font-telemetry text-[11px] text-neutral-500 mt-2">
                Typical session: ~5–6 laps per run · Briefing & gear included
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
