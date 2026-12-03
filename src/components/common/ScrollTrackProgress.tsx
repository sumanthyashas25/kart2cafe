import React, { useState, useEffect, useRef } from 'react';

const SECTORS = [
  { id: 'hero', label: 'Grid', name: 'Starting Grid' },
  { id: 'interactive-3d-ride', label: '3D', name: '3D Interactive Kart Ride' },
  { id: 'about', label: 'K2C', name: 'Built for the Thrill' },
  { id: 'showroom', label: 'Fleet', name: 'Machine Showroom' },
  { id: 'track', label: '500M', name: 'Circuit Map' },
  { id: 'gaming', label: 'Arena', name: 'Gaming & Snooker' },
  { id: 'cafe', label: 'Pit', name: 'Pit Stop Café' },
  { id: 'events', label: 'Events', name: 'Grand Prix Events' },
  { id: 'contact', label: 'Finish', name: 'Finish Line' }
];

export const ScrollTrackProgress: React.FC = () => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSectorIndex, setActiveSectorIndex] = useState(0);
  const maxScrollRef = useRef(1);
  const rafPendingRef = useRef(false);

  useEffect(() => {
    const updateMetrics = () => {
      maxScrollRef.current = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    const syncScroll = () => {
      rafPendingRef.current = false;
      const progress = Math.min(Math.max(window.scrollY / maxScrollRef.current, 0), 1);
      setScrollProgress(progress);
      setActiveSectorIndex(
        Math.min(Math.floor(progress * SECTORS.length), SECTORS.length - 1)
      );
    };

    const handleScroll = () => {
      if (!rafPendingRef.current) {
        rafPendingRef.current = true;
        requestAnimationFrame(syncScroll);
      }
    };

    updateMetrics();
    syncScroll();

    const resizeObs = new ResizeObserver(() => {
      updateMetrics();
      handleScroll();
    });
    resizeObs.observe(document.documentElement);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateMetrics, { passive: true });
    return () => {
      resizeObs.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateMetrics);
    };
  }, []);

  const scrollToSector = (sectorId: string) => {
    const el = document.getElementById(sectorId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const currentSector = SECTORS[activeSectorIndex] || SECTORS[0];

  return (
    <aside
      aria-label="Circuit Progress Tracker"
      className="hidden 2xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-center bg-[#15151E]/95 p-3 rounded-xl border border-white/15 shadow-2xl select-none text-white"
    >
      <span className="font-telemetry text-[10px] font-bold tracking-wider text-[#E10600] uppercase mb-3">
        CIRCUIT LAP
      </span>

      <div className="relative w-7 h-60 bg-[#0B0B0F] rounded-full flex flex-col justify-between items-center py-2 border border-white/15">
        <div
          className="absolute top-0 left-0 right-0 bg-[#E10600] rounded-full transition-all duration-100"
          style={{ height: `${Math.max(scrollProgress * 100, 4)}%` }}
        />

        {SECTORS.map((sec, idx) => {
          const isPassed = idx <= activeSectorIndex;
          return (
            <button
              key={sec.id}
              onClick={() => scrollToSector(sec.id)}
              title={sec.name}
              className={`relative z-10 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[7px] font-telemetry font-bold transition-all cursor-pointer ${
                isPassed ? 'bg-white text-[#15151E]' : 'bg-neutral-700 text-neutral-300'
              }`}
            >
              {sec.label[0]}
            </button>
          );
        })}
      </div>

      <div className="mt-3 text-center w-20">
        <span className="text-xs font-bold text-white truncate block">
          {currentSector.label}
        </span>
        <span className="text-[10px] font-telemetry text-[#E10600] font-bold block">
          {Math.round(scrollProgress * 100)}%
        </span>
      </div>
    </aside>
  );
};
