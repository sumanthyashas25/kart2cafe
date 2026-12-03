import React, { useEffect, useRef, useState } from 'react';
import { Flag, Play, Pause, Volume2, VolumeX, ChevronDown } from 'lucide-react';

interface HeroSectionProps {
  onOpenBooking: () => void;
  onExplore3D: () => void;
  preloaderActive?: boolean;
  audioUnlockedFromPreloader?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenBooking,
  onExplore3D,
  preloaderActive = false,
  audioUnlockedFromPreloader = false
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef<boolean>(false);
  const userExplicitMuteRef = useRef<boolean>(false);
  const needsAudioUnlockRef = useRef<boolean>(false);

  const [preferStaticHero, setPreferStaticHero] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
    return Boolean(reducedMotion) || Boolean(conn?.saveData);
  });
  const [isPlaying, setIsPlaying] = useState(!preferStaticHero);
  const [isMuted, setIsMuted] = useState(false); // Sound ON by default
  const [needsAudioUnlock, setNeedsAudioUnlock] = useState(false);

  useEffect(() => {
    needsAudioUnlockRef.current = needsAudioUnlock;
  }, [needsAudioUnlock]);

  useEffect(() => {
    if (preferStaticHero) return;
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    // Wait while loading screen is visible so video pre-buffers cleanly and starts at lights-out
    if (preloaderActive) {
      video.pause();
      return;
    }

    const BASE_VOLUME = 0.85;
    let fadeRafId = 0;
    let scrollTickPending = false;
    let currentTargetVol = BASE_VOLUME;
    let lastFadeTs = 0;

    const getHeroVisibility = () => {
      const rect = section.getBoundingClientRect();
      const h = rect.height || 1;
      const visiblePx = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
      return Math.min(1, Math.max(0, visiblePx / h));
    };

    const runFadeStep = (ts: number, pauseOnZero: boolean) => {
      const dt = lastFadeTs ? Math.min(0.05, (ts - lastFadeTs) / 1000) : 0.016;
      lastFadeTs = ts;

      const curVol = video.volume;
      const diff = currentTargetVol - curVol;

      if (Math.abs(diff) <= 0.015) {
        video.volume = Math.max(0, Math.min(1, currentTargetVol));
        if (currentTargetVol <= 0.01) {
          video.volume = 0;
          video.muted = true;
          setIsMuted(true);
          if (pauseOnZero && !video.paused) {
            video.pause();
          }
        }
        fadeRafId = 0;
        lastFadeTs = 0;
        return;
      }

      // Smooth ~260ms fade ramp
      const step = Math.sign(diff) * Math.min(Math.abs(diff), (BASE_VOLUME / 0.26) * dt);
      video.volume = Math.max(0, Math.min(1, curVol + step));
      fadeRafId = requestAnimationFrame((nextTs) => runFadeStep(nextTs, pauseOnZero));
    };

    const animateVolumeTo = (targetVol: number, pauseOnZero: boolean) => {
      currentTargetVol = Math.max(0, Math.min(1, targetVol));
      if (fadeRafId) {
        cancelAnimationFrame(fadeRafId);
        fadeRafId = 0;
      }
      lastFadeTs = 0;
      fadeRafId = requestAnimationFrame((ts) => runFadeStep(ts, pauseOnZero));
    };

    const startPlayback = async (initialVol = BASE_VOLUME) => {
      if (userPausedRef.current) return;
      const wantMuted = userExplicitMuteRef.current || needsAudioUnlockRef.current;
      video.muted = wantMuted;
      video.volume = wantMuted ? 0 : initialVol;

      try {
        await video.play();
        setIsPlaying(true);
        setIsMuted(wantMuted);
        if (!wantMuted) setNeedsAudioUnlock(false);
      } catch {
        // Browser autoplay policy blocked unmuted playback before first user gesture:
        // Start visual playback muted so hero is never frozen, and auto-unmute on first interaction.
        if (!userExplicitMuteRef.current) {
          video.muted = true;
          video.volume = 0;
          setIsMuted(true);
          needsAudioUnlockRef.current = true;
          setNeedsAudioUnlock(true);
          try {
            await video.play();
            setIsPlaying(true);
          } catch {
            setIsPlaying(false);
          }
        } else {
          setIsPlaying(false);
        }
      }
    };

    const evaluateHeroScrollAudio = () => {
      scrollTickPending = false;
      if (!videoRef.current || !sectionRef.current || document.hidden) return;

      const vis = getHeroVisibility();
      if (vis <= 0.15) {
        // Scrolled away from hero video page -> fade audio smoothly to 0, then mute & pause
        if (!video.paused || !video.muted || video.volume > 0.01) {
          animateVolumeTo(0, true);
        }
        return;
      }

      if (userPausedRef.current) return;

      const ratio = Math.min(1, Math.max(0, (vis - 0.15) / 0.72));
      const desiredVol = BASE_VOLUME * (ratio * ratio);

      if (video.paused) {
        void startPlayback(0.02).then(() => {
          if (!userExplicitMuteRef.current && !needsAudioUnlockRef.current) {
            animateVolumeTo(desiredVol, false);
          }
        });
      } else if (!userExplicitMuteRef.current && !needsAudioUnlockRef.current) {
        if (video.muted) {
          video.muted = false;
          setIsMuted(false);
        }
        animateVolumeTo(desiredVol, false);
      }
    };

    const onScroll = () => {
      if (!scrollTickPending) {
        scrollTickPending = true;
        requestAnimationFrame(evaluateHeroScrollAudio);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        animateVolumeTo(0, true);
      } else {
        evaluateHeroScrollAudio();
      }
    };

    // Initial check on mount / preloader completion
    const initVis = getHeroVisibility();
    if (initVis > 0.15) {
      const initRatio = Math.min(1, Math.max(0, (initVis - 0.15) / 0.72));
      void startPlayback(BASE_VOLUME * (initRatio * initRatio));
    } else {
      video.muted = true;
      setIsMuted(true);
      video.pause();
    }

    // Auto-unlock sound on the very first user click / keydown anywhere if browser blocked unmuted autoplay
    const unlockOnGesture = () => {
      const v = videoRef.current;
      if (!v || userExplicitMuteRef.current || userPausedRef.current) return;
      needsAudioUnlockRef.current = false;
      setNeedsAudioUnlock(false);
      const vis = getHeroVisibility();
      if (vis > 0.15) {
        const ratio = Math.min(1, Math.max(0, (vis - 0.15) / 0.72));
        v.muted = false;
        setIsMuted(false);
        if (v.paused) {
          v.volume = 0.02;
          void v.play().catch(() => {});
        }
        animateVolumeTo(BASE_VOLUME * (ratio * ratio), false);
      }
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };

    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    const observer = new IntersectionObserver(
      () => {
        evaluateHeroScrollAudio();
      },
      { threshold: [0, 0.1, 0.15, 0.25, 0.45, 0.65, 0.85, 1] }
    );

    observer.observe(section);
    return () => {
      if (fadeRafId) cancelAnimationFrame(fadeRafId);
      observer.disconnect();
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [preferStaticHero, preloaderActive, audioUnlockedFromPreloader]);

  const handleTogglePlay = () => {
    if (preferStaticHero) {
      userExplicitMuteRef.current = false;
      needsAudioUnlockRef.current = false;
      setPreferStaticHero(false);
      setIsMuted(false);
      setIsPlaying(true);
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      needsAudioUnlockRef.current = false;
      video.muted = userExplicitMuteRef.current;
      video.volume = userExplicitMuteRef.current ? 0 : 0.85;
      video.play().catch(() => {});
      setIsPlaying(true);
      setIsMuted(userExplicitMuteRef.current);
      setNeedsAudioUnlock(false);
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleSound = () => {
    if (preferStaticHero) {
      userExplicitMuteRef.current = false;
      needsAudioUnlockRef.current = false;
      setPreferStaticHero(false);
      setIsMuted(false);
      setIsPlaying(true);
      setNeedsAudioUnlock(false);
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    userExplicitMuteRef.current = nextMuted;
    needsAudioUnlockRef.current = false;
    video.muted = nextMuted;
    video.volume = nextMuted ? 0 : 0.85;
    setIsMuted(nextMuted);
    setNeedsAudioUnlock(false);
    if (!nextMuted && video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative w-full bg-[#0B0B0F] text-white overflow-hidden flex flex-col border-b border-white/10"
    >
      {/* Full-Format Uncropped Cinema Video Frame (1280×536 widescreen preserved on desktop & mobile) */}
      <div className="relative w-full bg-[#0B0B0F] overflow-hidden aspect-[1280/536] max-h-[calc(100dvh-185px)] flex items-center justify-center">
        {preferStaticHero ? (
          <img
            src="/assets/aistudio/hero_poster.jpg"
            alt="Kart 2 Café F1 Cinematic Track Action"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-contain block"
          />
        ) : (
          <video
            ref={videoRef}
            autoPlay={!preloaderActive}
            loop
            muted={isMuted}
            playsInline
            preload="auto"
            poster="/assets/aistudio/hero_poster.jpg"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            style={{ transform: 'translate3d(0, 0, 0)' }}
            className="w-full h-full object-contain block will-change-transform"
          >
            <source
              src="/assets/aistudio/F1-UNREAL-ENGINE-SnapYT.App__1__ed746a7f.mp4"
              type="video/mp4"
            />
          </video>
        )}

        {/* Subtle Top/Bottom Edge Gradient without cropping edges */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B0B0F]/25 via-transparent to-[#0B0B0F]/55" />

        {/* Minimal Top-Right Cinema Playback & Audio Controls */}
        <div className="absolute top-2.5 right-2.5 sm:top-4 sm:right-6 lg:right-10 z-20 flex items-center gap-1.5 sm:gap-2 font-telemetry text-[10px] sm:text-xs uppercase tracking-widest">
          <button
            onClick={handleTogglePlay}
            className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 bg-black/65 hover:bg-black/90 border border-white/20 rounded text-neutral-100 hover:text-white transition-colors cursor-pointer"
            aria-label={isPlaying && !preferStaticHero ? 'Pause hero video' : 'Play hero video'}
          >
            {isPlaying && !preferStaticHero ? (
              <Pause className="w-3.5 h-3.5 text-[#E10600]" />
            ) : (
              <Play className="w-3.5 h-3.5 text-[#E10600]" />
            )}
            <span className={preferStaticHero ? 'inline' : 'hidden sm:inline'}>
              {preferStaticHero ? 'PLAY VIDEO' : isPlaying ? 'PAUSE' : 'PLAY'}
            </span>
          </button>

          {!preferStaticHero && (
            <button
              onClick={handleToggleSound}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 border rounded transition-colors cursor-pointer ${
                needsAudioUnlock
                  ? 'bg-[#E10600] hover:bg-[#b80500] border-[#E10600] text-white'
                  : 'bg-black/65 hover:bg-black/90 border-white/20 text-neutral-100 hover:text-white'
              }`}
              aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-white" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#E10600]" />
              )}
              <span className={needsAudioUnlock ? 'inline' : 'hidden sm:inline'}>
                {needsAudioUnlock ? 'TAP FOR SOUND' : isMuted ? 'SOUND OFF' : 'SOUND ON'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Sleek Bottom F1 Broadcast Telemetry & Action Strip */}
      <div className="relative z-20 bg-[#15151E] border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-3.5 sm:py-4 flex flex-col md:flex-row items-center justify-between gap-3.5 sm:gap-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2.5 sm:gap-6 w-full md:w-auto font-telemetry text-xs">
            <div>
              <span className="text-neutral-400 uppercase block text-[10px]">Circuit Distance</span>
              <span className="text-sm sm:text-base font-bold text-white">Up to 500 Metres</span>
            </div>
            <div>
              <span className="text-neutral-400 uppercase block text-[10px]">Kart Power</span>
              <span className="text-sm sm:text-base font-bold text-[#E10600]">6 &amp; 7 BHP Fleet</span>
            </div>
            <div>
              <span className="text-neutral-400 uppercase block text-[10px]">Sprint Format</span>
              <span className="text-sm sm:text-base font-bold text-white">~5–6 Laps / Run</span>
            </div>
            <div>
              <span className="text-neutral-400 uppercase block text-[10px]">Open Daily</span>
              <span className="text-sm sm:text-base font-bold text-white">11:00 AM – 10:00 PM</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-between md:justify-end shrink-0 pt-1 md:pt-0 border-t border-white/10 md:border-t-0">
            <button
              onClick={onOpenBooking}
              className="px-4 sm:px-5 py-2.5 bg-[#E10600] hover:bg-[#B00000] text-white font-bold text-xs tracking-wider uppercase rounded transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5 fill-white" />
              <span>BOOK YOUR RACE</span>
            </button>

            <button
              onClick={onExplore3D}
              className="flex items-center gap-1.5 sm:gap-2 text-xs font-bold uppercase tracking-wider text-neutral-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <span>3D Interactive Ride</span>
              <ChevronDown className="w-4 h-4 text-[#E10600] animate-bounce" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
