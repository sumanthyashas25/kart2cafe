import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Compass, Flag } from 'lucide-react';

interface TrackVisualizationProps {
  onOpenBooking: () => void;
}

export const TrackVisualization: React.FC<TrackVisualizationProps> = ({
  onOpenBooking
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [activeSector, setActiveSector] = useState<'s1' | 's2' | 's3'>('s1');

  const sectorDetails = {
    s1: {
      name: 'Sector 01 — Start/Finish & Turn 1 Apex',
      type: 'High-Speed Acceleration & Heavy Braking',
      lengthEst: '~180m',
      tip: 'Carry maximum momentum across the start/finish straight and brake firmly before the sharp right-hand apex.'
    },
    s2: {
      name: 'Sector 02 — Technical Infield Chicane',
      type: 'Rapid Weight Transfer & Agility',
      lengthEst: '~160m',
      tip: 'Clip the inner kerbs cleanly without sliding. Smooth steering inputs save tenths of a second per lap here.'
    },
    s3: {
      name: 'Sector 03 — The High-Speed Sweeper & Pit Lane Entry',
      type: 'Progressive Lateral G & Final Sprint',
      lengthEst: '~160m',
      tip: 'Open up the kart steering early upon exit to sling out onto the main straight toward the chequered flag.'
    }
  };

  return (
    <section id="track" className="py-20 bg-[#15151E] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                CIRCUIT TELEMETRY & MAP
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              EVERY CORNER <span className="text-[#E10600]">COUNTS.</span>
            </h2>
          </div>

          <div className="mt-4 md:mt-0 font-telemetry text-xs text-neutral-400 uppercase tracking-widest">
            UP TO 500 METRES · HIGH-GRIP RACING ASPHALT
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Circuit Map Container */}
          <div className="lg:col-span-8 bg-[#0B0B0F] f1-card-frame p-4 sm:p-6 flex flex-col justify-between min-h-[320px] sm:min-h-[480px]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-telemetry">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E10600]" />
                <span className="font-bold uppercase tracking-wider text-white">
                  500M TRACK OVERVIEW
                </span>
                <span className="text-neutral-500 hidden sm:inline">(Illustrative Circuit Visualization)</span>
              </div>

              <div className="flex items-center gap-1.5 bg-[#15151E] p-1 rounded border border-white/15">
                <button
                  onClick={() => setZoomLevel((p) => Math.min(p + 0.2, 1.6))}
                  className="p-1 hover:text-[#E10600] transition-colors cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoomLevel((p) => Math.max(p - 0.2, 0.8))}
                  className="p-1 hover:text-[#E10600] transition-colors cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoomLevel(1)}
                  className="p-1 hover:text-[#E10600] transition-colors cursor-pointer"
                  title="Reset View"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <span className="text-[11px] px-1 text-neutral-400">
                  {Math.round(zoomLevel * 100)}%
                </span>
              </div>
            </div>

            <div className="relative my-auto overflow-hidden flex items-center justify-center p-4">
              <div
                className="transition-transform duration-300 w-full max-w-[620px]"
                style={{ transform: `scale(${zoomLevel})` }}
              >
                <svg viewBox="0 0 800 480" className="w-full h-auto" fill="none">
                  <path
                    d="M 120 380 L 660 380 C 740 380 770 320 740 240 C 720 180 680 140 600 130 C 520 120 480 200 400 180 C 320 160 330 90 250 80 C 140 70 80 150 90 260 C 95 320 100 370 120 380 Z"
                    stroke="#23232E"
                    strokeWidth="36"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 120 380 L 660 380 C 740 380 770 320 740 240 C 720 180 680 140 600 130 C 520 120 480 200 400 180 C 320 160 330 90 250 80 C 140 70 80 150 90 260 C 95 320 100 370 120 380 Z"
                    stroke="#14141B"
                    strokeWidth="24"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 660 380 C 740 380 770 320 740 240"
                    stroke="#E10600"
                    strokeWidth="4"
                    strokeDasharray="10 10"
                  />
                  <path
                    d="M 480 200 C 400 180 320 160 330 90"
                    stroke="#E10600"
                    strokeWidth="4"
                    strokeDasharray="10 10"
                  />
                  <path
                    d="M 90 260 C 95 320 100 370 120 380"
                    stroke="#FFFFFF"
                    strokeWidth="4"
                    strokeDasharray="10 10"
                  />
                  <path
                    d="M 120 380 L 660 380 C 740 380 770 320 740 240 C 720 180 680 140 600 130 C 520 120 480 200 400 180 C 320 160 330 90 250 80 C 140 70 80 150 90 260 C 95 320 100 370 120 380 Z"
                    stroke="#E10600"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeDasharray="8 6"
                  />
                  <g transform="translate(240, 368)">
                    <rect x="0" y="0" width="8" height="24" fill="#FFFFFF" />
                    <rect x="8" y="0" width="8" height="24" fill="#111111" />
                    <rect x="0" y="0" width="8" height="12" fill="#111111" />
                    <rect x="8" y="12" width="8" height="12" fill="#FFFFFF" />
                    <text x="24" y="16" fill="#FFFFFF" fontSize="11" fontWeight="bold">
                      START / FINISH
                    </text>
                  </g>
                  <circle r="7" fill="#E10600" stroke="#FFFFFF" strokeWidth="2">
                    <animateMotion
                      dur="9s"
                      repeatCount="indefinite"
                      path="M 120 380 L 660 380 C 740 380 770 320 740 240 C 720 180 680 140 600 130 C 520 120 480 200 400 180 C 320 160 330 90 250 80 C 140 70 80 150 90 260 C 95 320 100 370 120 380 Z"
                    />
                  </circle>
                  <g onClick={() => setActiveSector('s1')} className="cursor-pointer">
                    <circle cx="700" cy="330" r="14" fill="#E10600" />
                    <text x="696" y="334" fill="#FFF" fontSize="12" fontWeight="bold">1</text>
                  </g>
                  <g onClick={() => setActiveSector('s2')} className="cursor-pointer">
                    <circle cx="430" cy="180" r="14" fill="#E10600" />
                    <text x="426" y="184" fill="#FFF" fontSize="12" fontWeight="bold">2</text>
                  </g>
                  <g onClick={() => setActiveSector('s3')} className="cursor-pointer">
                    <circle cx="150" cy="130" r="14" fill="#E10600" />
                    <text x="146" y="134" fill="#FFF" fontSize="12" fontWeight="bold">3</text>
                  </g>
                </svg>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 text-xs font-telemetry">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-neutral-400">SECTORS:</span>
                {(['s1', 's2', 's3'] as const).map((sec, idx) => (
                  <button
                    key={sec}
                    onClick={() => setActiveSector(sec)}
                    className={`px-3 py-1 rounded transition-colors cursor-pointer ${
                      activeSector === sec
                        ? 'bg-[#E10600] text-white font-bold'
                        : 'bg-[#15151E] text-neutral-300 hover:text-white border border-white/10'
                    }`}
                  >
                    Sector 0{idx + 1}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-neutral-400">
                <Compass className="w-3.5 h-3.5 text-[#E10600]" />
                <span>Clockwise Direction</span>
              </div>
            </div>
          </div>

          {/* Right Sector Card */}
          <div className="lg:col-span-4 bg-white text-[#15151E] f1-card-frame p-6 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-telemetry text-xs font-bold text-[#E10600] uppercase tracking-wider">
                  TELEMETRY BRIEFING
                </span>
                <span className="font-telemetry text-xs text-neutral-500">
                  {sectorDetails[activeSector].lengthEst}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-black italic uppercase text-[#15151E] mt-2">
                {sectorDetails[activeSector].name}
              </h3>

              <div className="mt-4 p-3.5 bg-neutral-100 rounded border border-neutral-200">
                <span className="text-xs font-telemetry uppercase text-neutral-500 block">
                  Sector Characteristics
                </span>
                <span className="font-bold text-sm text-[#15151E] block mt-0.5">
                  {sectorDetails[activeSector].type}
                </span>
              </div>

              <div className="mt-4">
                <span className="text-xs font-telemetry uppercase tracking-wider font-bold text-neutral-700 block mb-1">
                  Racing Line Guide:
                </span>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {sectorDetails[activeSector].tip}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-200 space-y-2.5 font-telemetry text-xs text-neutral-600">
                <div className="flex items-center justify-between">
                  <span>Track Length:</span>
                  <span className="font-bold text-[#15151E]">Up to 500 Metres</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Typical Run:</span>
                  <span className="font-bold text-[#15151E]">~5–6 Laps per Session</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Surface:</span>
                  <span className="font-bold text-[#15151E]">High-Friction Asphalt</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Timing Sensor:</span>
                  <span className="font-bold text-[#E10600]">Optical Transponder</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-neutral-200">
              <button
                onClick={onOpenBooking}
                className="w-full py-3.5 bg-[#E10600] hover:bg-[#B00000] text-white font-bold text-sm tracking-wider uppercase rounded shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Flag className="w-4 h-4 fill-white" />
                <span>BOOK RACE ON THIS TRACK</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
