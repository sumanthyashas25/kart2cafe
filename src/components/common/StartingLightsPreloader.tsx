import React, { useState, useEffect, useRef } from 'react';
import { FastForward, Volume2 } from 'lucide-react';
import { setSeenStartingLights } from '../../lib/storage';

interface StartingLightsPreloaderProps {
  onComplete: (userInteracted?: boolean) => void;
  forceShow?: boolean;
}

export const StartingLightsPreloader: React.FC<StartingLightsPreloaderProps> = ({
  onComplete
}) => {
  const [activeLights, setActiveLights] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>('INITIALIZING CIRCUIT TELEMETRY...');
  const [lightsOut, setLightsOut] = useState<boolean>(false);
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const [isDone, setIsDone] = useState<boolean>(false);
  const interactedRef = useRef<boolean>(false);
  const completedRef = useRef<boolean>(false);

  const finishPreloader = (interacted: boolean) => {
    if (completedRef.current) return;
    completedRef.current = true;
    setIsDone(true);
    setSeenStartingLights();
    onComplete(interacted);
  };

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    timers.push(
      setTimeout(() => {
        setActiveLights(1);
        setProgress(20);
        setStatusText('PRELOADING F1 CINEMA STREAM...');
      }, 220)
    );
    timers.push(
      setTimeout(() => {
        setActiveLights(2);
        setProgress(40);
        setStatusText('CALIBRATING 500M BENGALURU TRACK...');
      }, 500)
    );
    timers.push(
      setTimeout(() => {
        setActiveLights(3);
        setProgress(60);
        setStatusText('CHECKING RAPTOR 7 BHP FLEET...');
      }, 780)
    );
    timers.push(
      setTimeout(() => {
        setActiveLights(4);
        setProgress(80);
        setStatusText('ARMING RACE AUDIO & TIMING...');
      }, 1060)
    );
    timers.push(
      setTimeout(() => {
        setActiveLights(5);
        setProgress(100);
        setStatusText('HOLD FOR LIGHTS OUT...');
      }, 1340)
    );

    timers.push(
      setTimeout(() => {
        setLightsOut(true);
        setActiveLights(0);
      }, 1680)
    );

    timers.push(
      setTimeout(() => {
        setIsExiting(true);
      }, 2050)
    );

    timers.push(
      setTimeout(() => {
        finishPreloader(interactedRef.current);
      }, 2350)
    );

    return () => {
      timers.forEach(clearTimeout);
    };
  }, []);

  const handleUserUnlock = () => {
    interactedRef.current = true;
    setIsExiting(true);
    setTimeout(() => finishPreloader(true), 120);
  };

  if (isDone) return null;

  return (
    <div
      onClick={() => {
        interactedRef.current = true;
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0B0F] text-white select-none overflow-hidden transition-opacity duration-300 ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Top F1 red accent strip */}
      <div className="absolute top-0 inset-x-0 h-1 bg-[#E10600]" />

      {/* Subtle background circuit grid */}
      <div className="absolute inset-0 opacity-20 racing-grid-bg pointer-events-none" />

      {/* Skip / Enter with Sound button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleUserUnlock();
        }}
        className="absolute top-3.5 right-3.5 sm:top-6 sm:right-6 z-20 flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-telemetry font-bold tracking-wider text-white bg-[#15151E] hover:bg-[#E10600] uppercase border border-white/20 hover:border-[#E10600] rounded transition-colors cursor-pointer"
      >
        <Volume2 className="w-3.5 h-3.5 text-[#E10600]" />
        <span>Skip &amp; Enable Sound</span>
        <FastForward className="w-3.5 h-3.5" />
      </button>

      {/* Center Starting Gantry */}
      <div className="relative z-10 flex flex-col items-center max-w-lg w-full px-4">
        <div className="flex items-center gap-3 mb-7">
          <img
            src="/assets/aistudio/image_26688276.png"
            alt="KART 2 CAFÉ Logo"
            className="w-10 h-10 rounded-full object-cover border border-white/20"
          />
          <div>
            <span className="font-telemetry tracking-[0.22em] text-[10px] uppercase text-[#E10600] font-bold block">
              OFFICIAL BENGALURU CIRCUIT
            </span>
            <span className="font-display tracking-wider text-lg uppercase text-white font-black italic">
              KART 2 CAFÉ — LOADING GRID
            </span>
          </div>
        </div>

        {/* 5-Light Formula 1 Starting Gantry Box */}
        <div className="w-full bg-[#15151E] border-2 border-[#2D2D3A] p-4 rounded-xl shadow-2xl flex justify-between items-center gap-2 sm:gap-4">
          {[1, 2, 3, 4, 5].map((lightNum) => {
            const isLit = !lightsOut && activeLights >= lightNum;
            return (
              <div
                key={lightNum}
                className="flex-1 flex flex-col items-center gap-2 bg-[#0A0A0E] p-2 sm:p-3 rounded-lg border border-white/10"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-800" />
                <div
                  className={`w-10 h-10 sm:w-14 sm:h-14 rounded-full transition-transform duration-150 flex items-center justify-center ${
                    isLit
                      ? 'bg-[#E10600] shadow-[0_0_24px_#E10600] ring-4 ring-red-600/50 scale-105'
                      : 'bg-neutral-900 border border-neutral-800'
                  }`}
                >
                  {isLit && <div className="w-4 h-4 rounded-full bg-white/80" />}
                </div>
                <span className="font-telemetry text-[10px] text-neutral-500 font-bold">
                  0{lightNum}
                </span>
              </div>
            );
          })}
        </div>

        {/* Telemetry Status & Progress Bar */}
        <div className="mt-7 text-center min-h-[82px] w-full flex flex-col items-center">
          {lightsOut ? (
            <div className="flex flex-col items-center transition-transform duration-200 scale-105">
              <div className="text-2xl sm:text-3xl font-black tracking-wider text-white font-display italic uppercase">
                LIGHTS OUT AND AWAY WE GO!
              </div>
              <span className="font-telemetry text-xs text-[#E10600] tracking-[0.22em] uppercase mt-1 font-bold">
                ENTERING CIRCUIT
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center w-full">
              <span className="font-display text-xl sm:text-2xl font-black tracking-wider text-white uppercase italic">
                {activeLights === 0
                  ? 'PREPARING STARTING GRID...'
                  : activeLights < 5
                  ? `GRID CHECK 0${activeLights} / 05`
                  : '5 LIGHTS ON — STAND BY'}
              </span>
              <div className="w-64 h-1.5 bg-neutral-800 rounded-full mt-3.5 overflow-hidden">
                <div
                  className="h-full bg-[#E10600] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between w-64 font-telemetry text-[11px] text-neutral-400 mt-2">
                <span>{statusText}</span>
                <span className="text-white font-bold">{progress}%</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pure CSS GPU-composited speed streak wipe */}
      {lightsOut && (
        <div className="absolute inset-y-0 w-full bg-gradient-to-r from-transparent via-[#E10600]/80 to-white pointer-events-none k2c-speed-wipe" />
      )}
    </div>
  );
};
