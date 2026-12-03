import React, { useRef, useEffect, useState, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Flag, Play, RotateCcw, Trophy, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Gauge } from 'lucide-react';

interface KartRacingGameProps {
  onOpenBooking: () => void;
}

export const KartRacingGame: React.FC<KartRacingGameProps> = ({ onOpenBooking }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [lapTime, setLapTime] = useState<number>(0);
  const [bestLap, setBestLap] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem('k2c_minigame_best_lap');
      return saved ? parseFloat(saved) : null;
    } catch {
      return null;
    }
  });
  const [lapCompleted, setLapCompleted] = useState<boolean>(false);
  const [speedDisplay, setSpeedDisplay] = useState<number>(0);

  // Game state refs
  const stateRef = useRef({
    x: 400,
    y: 390,
    angle: 0,
    speed: 0,
    maxSpeed: 5.5,
    accel: 0.15,
    friction: 0.96,
    turnSpeed: 0.055,
    keys: { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false },
    checkpointPassed: false,
    startTime: 0,
    running: false
  });

  // Track loop centerline definition
  // Oval / kidney circuit
  const drawTrack = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, 800, 480);

    // Green outfield grass
    ctx.fillStyle = '#141414';
    ctx.fillRect(0, 0, 800, 480);

    // Track outer asphalt border
    ctx.beginPath();
    ctx.ellipse(400, 240, 360, 190, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#222222';
    ctx.fill();

    // Infield chicane cutout
    ctx.beginPath();
    ctx.ellipse(400, 240, 220, 100, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#111111';
    ctx.fill();

    // Apex Kerbs (Red & White dashes)
    ctx.beginPath();
    ctx.ellipse(400, 240, 355, 185, 0, 0, Math.PI * 2);
    ctx.setLineDash([16, 16]);
    ctx.strokeStyle = '#E10600';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(400, 240, 225, 105, 0, 0, Math.PI * 2);
    ctx.setLineDash([16, 16]);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Reset dash for track centerline
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.ellipse(400, 240, 290, 145, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    // Start / Finish Line
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(395, 335, 10, 95);
    ctx.fillStyle = '#111111';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(395 + (i % 2 === 0 ? 0 : 5), 335 + i * 19, 5, 10);
    }

    // Mid-circuit Checkpoint (at top)
    ctx.strokeStyle = 'rgba(225, 6, 0, 0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(395, 50);
    ctx.lineTo(395, 145);
    ctx.stroke();
  };

  const drawKart = (ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Kart Chassis
    ctx.fillStyle = '#E10600';
    ctx.fillRect(-18, -9, 36, 18);

    // Nose cone
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(18, -9);
    ctx.lineTo(25, 0);
    ctx.lineTo(18, 9);
    ctx.closePath();
    ctx.fill();

    // Front Bumper
    ctx.fillStyle = '#111111';
    ctx.fillRect(23, -11, 4, 22);

    // 4 Wheels
    ctx.fillStyle = '#1A1A1A';
    // Front wheels
    ctx.fillRect(10, -14, 10, 5);
    ctx.fillRect(10, 9, 10, 5);
    // Rear wheels
    ctx.fillRect(-16, -14, 12, 5);
    ctx.fillRect(-16, 9, 12, 5);

    // Driver Helmet
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E10600';
    ctx.fillRect(1, -3, 3, 6);

    ctx.restore();
  };

  const startGame = useCallback(() => {
    stateRef.current.x = 400;
    stateRef.current.y = 390;
    stateRef.current.angle = 0;
    stateRef.current.speed = 0;
    stateRef.current.checkpointPassed = false;
    stateRef.current.startTime = Date.now();
    stateRef.current.running = true;
    setLapCompleted(false);
    setIsPlaying(true);
  }, []);

  const resetGame = useCallback(() => {
    stateRef.current.running = false;
    setIsPlaying(false);
    setLapTime(0);
    setSpeedDisplay(0);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') stateRef.current.keys.ArrowUp = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') stateRef.current.keys.ArrowDown = true;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') stateRef.current.keys.ArrowLeft = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') stateRef.current.keys.ArrowRight = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') stateRef.current.keys.ArrowUp = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') stateRef.current.keys.ArrowDown = false;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') stateRef.current.keys.ArrowLeft = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') stateRef.current.keys.ArrowRight = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const loop = () => {
      const state = stateRef.current;

      if (state.running) {
        // Handle input
        if (state.keys.ArrowUp) {
          state.speed += state.accel;
          if (state.speed > state.maxSpeed) state.speed = state.maxSpeed;
        } else if (state.keys.ArrowDown) {
          state.speed -= state.accel * 1.5;
          if (state.speed < -2) state.speed = -2;
        } else {
          state.speed *= state.friction;
        }

        // Steering
        if (Math.abs(state.speed) > 0.1) {
          const dir = state.speed > 0 ? 1 : -1;
          if (state.keys.ArrowLeft) state.angle -= state.turnSpeed * dir;
          if (state.keys.ArrowRight) state.angle += state.turnSpeed * dir;
        }

        // Move
        state.x += Math.cos(state.angle) * state.speed;
        state.y += Math.sin(state.angle) * state.speed;

        // Simple Boundary collision / off-track slowing
        const dx = state.x - 400;
        const dy = state.y - 240;
        const dist = Math.sqrt((dx * dx) / (340 * 340) + (dy * dy) / (175 * 175));
        const innerDist = Math.sqrt((dx * dx) / (230 * 230) + (dy * dy) / (110 * 110));

        // Off-track grass slows down
        if (dist > 1 || innerDist < 1) {
          state.speed *= 0.85;
        }

        // Checkpoint detection (top section: x around 400, y < 145)
        if (state.x < 420 && state.x > 380 && state.y < 150) {
          state.checkpointPassed = true;
        }

        // Finish line detection (bottom section: x crosses 400 from left to right, y > 330)
        if (state.checkpointPassed && state.x > 400 && state.x < 420 && state.y > 335 && state.y < 430) {
          const finalLap = (Date.now() - state.startTime) / 1000;
          setLapTime(finalLap);
          setLapCompleted(true);
          state.running = false;

          setBestLap((prev) => {
            if (prev === null || finalLap < prev) {
              try {
                localStorage.setItem('k2c_minigame_best_lap', finalLap.toFixed(2));
              } catch {}
              return finalLap;
            }
            return prev;
          });

          try {
            confetti({
              particleCount: 60,
              spread: 60,
              origin: { y: 0.5 },
              colors: ['#E10600', '#FFFFFF', '#111111']
            });
          } catch {}
        }

        // Update timer
        setLapTime((Date.now() - state.startTime) / 1000);
        setSpeedDisplay(Math.round(Math.abs(state.speed) * 12));
      }

      // Draw
      drawTrack(ctx);
      drawKart(ctx, state.x, state.y, state.angle);

      animId = requestAnimationFrame(loop);
    };

    loop();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <section id="race-game" className="py-20 bg-neutral-900 text-white border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                INTERACTIVE SIMULATOR (OPTIONAL CHALLENGE)
              </span>
              <span className="w-6 h-[2px] bg-[#E10600]" />
            </div>
            <h2 className="text-4xl sm:text-6xl font-black italic tracking-tight uppercase font-racing text-white">
              THINK YOU'RE <span className="text-[#E10600]">FAST?</span>
            </h2>
          </div>

          <div className="mt-4 md:mt-0 font-telemetry text-xs text-neutral-400">
            KEYBOARD: ARROWS OR WASD · MOBILE ON-SCREEN CONTROLS
          </div>
        </div>

        {/* Game Canvas Container */}
        <div className="bg-[#111111] rounded-2xl border-2 border-neutral-800 p-4 sm:p-6 shadow-2xl relative overflow-hidden">
          {/* Top HUD Strip */}
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-800 font-telemetry text-xs">
            <div className="flex items-center gap-6">
              <div>
                <span className="text-neutral-500 uppercase block text-[10px]">Lap Timer</span>
                <span className="font-racing text-2xl font-black italic text-[#E10600]">
                  {lapTime.toFixed(2)}s
                </span>
              </div>

              <div>
                <span className="text-neutral-500 uppercase block text-[10px]">Virtual Speed</span>
                <span className="font-racing text-2xl font-bold text-white">
                  {speedDisplay} KM/H
                </span>
              </div>

              {bestLap !== null && (
                <div className="hidden sm:block">
                  <span className="text-neutral-500 uppercase block text-[10px]">Personal Best</span>
                  <span className="font-racing text-xl font-bold text-emerald-400">
                    {bestLap.toFixed(2)}s
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!isPlaying ? (
                <button
                  onClick={startGame}
                  className="px-5 py-2 bg-[#E10600] hover:bg-[#B00000] text-white font-racing font-bold uppercase tracking-wider text-sm rounded shadow transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>START MINI-RACE</span>
                </button>
              ) : (
                <button
                  onClick={startGame}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-racing font-bold uppercase text-xs rounded transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>RESTART LAP</span>
                </button>
              )}
            </div>
          </div>

          {/* Canvas Viewport */}
          <div className="relative aspect-16/9 w-full max-w-[800px] mx-auto rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              width={800}
              height={480}
              className="w-full h-full object-contain"
            />

            {/* Pre-start overlay */}
            {!isPlaying && !lapCompleted && (
              <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center">
                <Flag className="w-12 h-12 text-[#E10600] mb-2" />
                <h3 className="font-racing text-3xl sm:text-4xl font-black uppercase italic text-white">
                  Ready to Race the Mini Track?
                </h3>
                <p className="text-xs text-neutral-400 max-w-sm mt-1 mb-5">
                  Steer the red kart around the circuit. Pass the top red line and cross the chequered finish to set your lap time!
                </p>
                <button
                  onClick={startGame}
                  className="px-8 py-3.5 bg-[#E10600] hover:bg-[#B00000] text-white font-racing text-xl font-black italic uppercase rounded shadow-lg transition-transform active:scale-95 cursor-pointer"
                >
                  HIT THE GRID
                </button>
              </div>
            )}

            {/* Lap Completed Banner */}
            {lapCompleted && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-in zoom-in-95 duration-200">
                <Trophy className="w-12 h-12 text-yellow-400 mb-2" />
                <h3 className="font-racing text-3xl sm:text-4xl font-black uppercase italic text-white">
                  CHEQUERED FLAG!
                </h3>
                <p className="text-base font-telemetry text-neutral-300 mt-1">
                  Virtual Lap Time: <strong className="text-[#E10600] text-2xl font-racing italic">{lapTime.toFixed(2)}s</strong>
                </p>
                <span className="text-[11px] font-telemetry text-neutral-500 block mt-1">
                  (Virtual game result — not a real 500m circuit record)
                </span>

                <div className="mt-6 flex flex-wrap gap-3 justify-center">
                  <button
                    onClick={startGame}
                    className="px-5 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white font-racing uppercase tracking-wider text-sm rounded cursor-pointer"
                  >
                    Beat Your Time
                  </button>

                  <button
                    onClick={onOpenBooking}
                    className="px-6 py-2.5 bg-[#E10600] hover:bg-[#B00000] text-white font-racing uppercase tracking-wider text-sm font-bold rounded shadow cursor-pointer flex items-center gap-2"
                  >
                    <Flag className="w-4 h-4 fill-white" />
                    <span>BOOK REAL KART RACE</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* On-Screen Mobile Touch Controls */}
          <div className="mt-4 flex sm:hidden items-center justify-between gap-4 pt-3 border-t border-neutral-800 select-none">
            {/* Steering Left / Right */}
            <div className="flex gap-2">
              <button
                onTouchStart={() => { stateRef.current.keys.ArrowLeft = true; }}
                onTouchEnd={() => { stateRef.current.keys.ArrowLeft = false; }}
                className="w-14 h-14 bg-neutral-800 active:bg-[#E10600] rounded-xl flex items-center justify-center text-white"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <button
                onTouchStart={() => { stateRef.current.keys.ArrowRight = true; }}
                onTouchEnd={() => { stateRef.current.keys.ArrowRight = false; }}
                className="w-14 h-14 bg-neutral-800 active:bg-[#E10600] rounded-xl flex items-center justify-center text-white"
              >
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>

            {/* Throttle & Brake */}
            <div className="flex gap-2">
              <button
                onTouchStart={() => { stateRef.current.keys.ArrowDown = true; }}
                onTouchEnd={() => { stateRef.current.keys.ArrowDown = false; }}
                className="w-14 h-14 bg-neutral-800 active:bg-neutral-700 rounded-xl flex items-center justify-center text-neutral-300 font-bold text-xs"
              >
                BRAKE
              </button>
              <button
                onTouchStart={() => { stateRef.current.keys.ArrowUp = true; }}
                onTouchEnd={() => { stateRef.current.keys.ArrowUp = false; }}
                className="w-16 h-14 bg-[#E10600] active:bg-[#B00000] rounded-xl flex items-center justify-center text-white font-racing font-bold text-sm uppercase"
              >
                GAS
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
