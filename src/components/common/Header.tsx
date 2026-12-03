import React, { useState } from 'react';
import { RoutePath } from '../../types';
import { Menu, X, ChevronRight, Phone, User } from 'lucide-react';

interface HeaderProps {
  currentRoute: RoutePath;
  onNavigate: (route: RoutePath) => void;
  onOpenBooking: () => void;
  onOpenTableReservation: () => void;
  trackStatus: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  onOpenBooking,
  onOpenTableReservation,
  trackStatus
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryNavItems: { label: string; path: RoutePath; sectionId?: string }[] = [
    { label: 'Schedule', path: '/track', sectionId: 'track' },
    { label: 'Karts', path: '/karting/raptor', sectionId: 'showroom' },
    { label: '3D Ride', path: '/race-game', sectionId: 'interactive-3d-ride' },
    { label: 'Gaming', path: '/gaming', sectionId: 'gaming' },
    { label: 'Pit Stop Café', path: '/cafe', sectionId: 'cafe' },
    { label: 'Standings', path: '/leaderboard', sectionId: 'leaderboard' },
  ];

  const utilityNavItems: { label: string; path: RoutePath; sectionId?: string }[] = [
    { label: 'MENU', path: '/menu', sectionId: 'menu' },
    { label: 'EVENTS', path: '/events', sectionId: 'events' },
    { label: 'GALLERY', path: '/gallery', sectionId: 'gallery' },
    { label: 'CONTACT', path: '/contact', sectionId: 'contact' },
  ];

  const handleLinkClick = (path: RoutePath, sectionId?: string) => {
    setMobileMenuOpen(false);
    if (currentRoute === '/' && sectionId) {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full select-none shadow-2xl">
      {/* Wet Track Safety Banner (only when wet) */}
      {trackStatus.includes('WET') && (
        <div className="bg-[#E10600] text-white text-xs font-bold py-1.5 px-4 text-center tracking-wider uppercase font-telemetry">
          RACE CONTROL NOTICE: Track surface wet. Karting paused until asphalt dries. Café & Snooker open.
        </div>
      )}

      {/* Tier 1: White F1 Utility Strip (exact match to reference top bar) */}
      <div className="bg-white text-[#15151E] border-b border-neutral-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-11 flex items-center justify-between gap-4">
          {/* Left Venue Indicator */}
          <div className="flex items-center gap-3 text-[11px] font-bold tracking-wider uppercase text-[#15151E]">
            <button
              onClick={() => onNavigate('/')}
              className="flex items-center gap-2 hover:text-[#E10600] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="font-black tracking-tight text-sm">K2C®</span>
              <span className="hidden sm:inline text-neutral-400 font-normal">|</span>
              <span className="hidden sm:inline text-neutral-600 font-semibold">BENGALURU CIRCUIT · 11AM–10PM</span>
            </button>
          </div>

          {/* Right Utility Links + Reserve / Book Buttons */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            <div className="hidden md:flex items-center gap-5 text-[11px] font-bold tracking-wider uppercase text-[#15151E]">
              {utilityNavItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => handleLinkClick(item.path, item.sectionId)}
                  className="hover:text-[#E10600] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => onNavigate('/admin')}
                className="text-neutral-500 hover:text-[#15151E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                PIT WALL
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={onOpenTableReservation}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#15151E] hover:bg-black text-white text-[11px] font-bold uppercase tracking-wider rounded cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <User className="w-3 h-3" />
                <span>RESERVE TABLE</span>
              </button>
              <button
                onClick={onOpenBooking}
                className="px-3.5 py-1.5 bg-[#E10600] hover:bg-[#B00000] text-white text-[11px] font-bold uppercase tracking-wider rounded cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                BOOK RACE
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tier 2: Pure Black F1 Main Navigation Bar with Diagonal Stripes */}
      <div className="bg-[#000000] text-white f1-diagonal-stripes border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Official KART 2 CAFÉ Logo + Clean Brand Wordmark */}
          <button
            onClick={() => {
              onNavigate('/');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer group focus:outline-none"
          >
            <img
              src="/assets/aistudio/image_26688276.png"
              alt="KART 2 CAFÉ Official Logo"
              className="w-10 h-10 rounded-full object-cover border border-white/25 group-hover:border-[#E10600] transition-colors shrink-0"
            />
            <span className="text-lg sm:text-xl font-black italic tracking-wider text-white uppercase whitespace-nowrap">
              KART <span className="text-[#E10600]">2</span> CAFÉ
            </span>
          </button>

          {/* Zone 2: Crisp White F1 Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold tracking-wide text-white">
            {primaryNavItems.map((item) => {
              const isActive = currentRoute === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => handleLinkClick(item.path, item.sectionId)}
                  className={`relative py-5 transition-colors cursor-pointer whitespace-nowrap shrink-0 hover:text-white ${
                    isActive ? 'text-white' : 'text-neutral-200'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-[3px] transition-all duration-200 ${
                      isActive ? 'bg-[#E10600] opacity-100' : 'bg-white opacity-0 hover:opacity-100'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Quick Status / Mobile Trigger */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={onOpenBooking}
              className="hidden sm:inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white hover:text-[#E10600] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="w-2 h-2 rounded-full bg-[#E10600]" />
              <span>500M CIRCUIT · LIVE</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-white hover:text-[#E10600] transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Full Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#15151E] text-white border-b border-white/15 px-4 pt-4 pb-6 shadow-2xl max-h-[calc(100dvh-108px)] overflow-y-auto">
          <div className="flex flex-col divide-y divide-white/10 font-bold text-base tracking-wide">
            <button
              onClick={() => handleLinkClick('/', 'hero')}
              className="text-left py-3 px-2 hover:text-[#E10600] flex items-center justify-between"
            >
              <span>Home — Starting Grid</span>
              <ChevronRight className="w-4 h-4 text-neutral-400" />
            </button>
            {[...primaryNavItems, ...utilityNavItems].map((item) => (
              <button
                key={item.path}
                onClick={() => handleLinkClick(item.path, item.sectionId)}
                className="text-left py-3 px-2 hover:text-[#E10600] flex items-center justify-between"
              >
                <span>{item.label}</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </button>
            ))}
            <button
              onClick={() => { setMobileMenuOpen(false); onNavigate('/admin'); }}
              className="text-left py-3 px-2 text-neutral-400 hover:text-white flex items-center justify-between text-sm"
            >
              <span>Staff Pit Wall (Admin)</span>
              <ChevronRight className="w-4 h-4 text-neutral-600" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              onClick={() => { setMobileMenuOpen(false); onOpenTableReservation(); }}
              className="py-3 bg-[#1F1F2B] border border-white/20 text-white text-xs font-bold uppercase tracking-wider rounded"
            >
              Reserve Table
            </button>
            <button
              onClick={() => { setMobileMenuOpen(false); onOpenBooking(); }}
              className="py-3 bg-[#E10600] text-white text-xs font-bold uppercase tracking-wider rounded"
            >
              Book Race
            </button>
          </div>

          <a
            href="tel:+919739492255"
            className="mt-4 flex items-center justify-center gap-2 text-xs font-telemetry text-neutral-400 hover:text-white"
          >
            <Phone className="w-3.5 h-3.5 text-[#E10600]" />
            <span>+91 9739492255 · 11:00 AM – 10:00 PM Daily</span>
          </a>
        </div>
      )}
    </header>
  );
};
