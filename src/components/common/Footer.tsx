import React from 'react';
import { RoutePath } from '../../types';
import { ArrowUp, MapPin, Phone, Mail, Flag } from 'lucide-react';

interface FooterProps {
  onNavigate: (route: RoutePath) => void;
  onOpenBooking: () => void;
  onOpenTableReservation: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenBooking,
  onOpenTableReservation
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (path: RoutePath, id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      onNavigate(path);
    }
  };

  const trackHighlights = [
    '500M CIRCUIT',
    'RAPTOR 7 BHP',
    'KID KART 6 BHP',
    'TWIN TANDEM',
    'CHAMPIONSHIP SNOOKER',
    'FOOSBALL LOUNGE',
    'THE PIT STOP CAFÉ',
    'CORPORATE GRAND PRIX'
  ];

  return (
    <footer className="bg-[#15151E] text-white border-t border-white/10">
      {/* Top Action Showcase Bar (matching F1 footer app/social bar) */}
      <div className="bg-[#23232F] border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-300 leading-tight">
              THE WEEKEND GRAND PRIX<br />
              <span className="text-white">BANNERGHATTA ROAD</span>
            </span>

            <button
              onClick={onOpenBooking}
              className="px-4 py-2 bg-[#E10600] hover:bg-[#B00000] text-white text-xs font-bold uppercase tracking-wider rounded cursor-pointer transition-colors flex items-center gap-2"
            >
              <Flag className="w-3.5 h-3.5 fill-white" />
              <span>Book Your Race</span>
            </button>

            <button
              onClick={onOpenTableReservation}
              className="px-4 py-2 bg-[#15151E] hover:bg-black border border-white/20 text-white text-xs font-bold uppercase tracking-wider rounded cursor-pointer transition-colors"
            >
              Reserve Pit Stop Table
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs font-telemetry text-neutral-300">
            <span className="px-3 py-1.5 bg-[#15151E] border border-white/15 rounded">
              OPEN DAILY: 11:00 AM – 10:00 PM
            </span>
            <a
              href="tel:+919739492255"
              className="px-3 py-1.5 bg-[#15151E] border border-white/15 rounded hover:border-[#E10600] transition-colors"
            >
              +91 9739492255
            </a>
          </div>
        </div>
      </div>

      {/* Main Dark F1 Footer Body */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
        {/* Highlight Strip Header (matching "F1 Our partners >" style) */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <img
            src="/assets/aistudio/image_26688276.png"
            alt="Kart 2 Café Emblem"
            className="w-7 h-7 rounded-full object-cover border border-white/20"
          />
          <span className="text-sm font-bold tracking-wide text-white">
            Kart 2 Café Experiences <span className="text-[#E10600]">›</span>
          </span>
        </div>

        {/* Clean Horizontal Ruled Highlights Grid */}
        <div className="border-t border-b border-white/10 py-7 mb-12">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-xs sm:text-sm font-bold tracking-widest uppercase text-neutral-300">
            {trackHighlights.map((item) => (
              <span key={item} className="hover:text-white transition-colors">
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Multi-Column Links Directory (exact visual structure of F1 reference footer) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 pb-12 border-b border-white/10 text-sm">
          {/* Column 1 */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-white mb-3">Latest</h4>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li><button onClick={() => scrollToSection('/', 'hero')} className="hover:text-white hover:underline cursor-pointer">Race Control</button></li>
              <li><button onClick={() => scrollToSection('/about', 'about')} className="hover:text-white hover:underline cursor-pointer">About K2C</button></li>
              <li><button onClick={() => scrollToSection('/gallery', 'vlogs')} className="hover:text-white hover:underline cursor-pointer">Creator Vlogs</button></li>
              <li><button onClick={() => scrollToSection('/gallery', 'gallery')} className="hover:text-white hover:underline cursor-pointer">Track Gallery</button></li>
              <li><button onClick={() => scrollToSection('/track', 'track')} className="hover:text-white hover:underline cursor-pointer">Circuit Layout</button></li>
            </ul>
          </div>

          {/* Column 2 */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-white mb-3">Karting Fleet</h4>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li><button onClick={() => scrollToSection('/karting/raptor', 'showroom')} className="hover:text-white hover:underline cursor-pointer">Raptor Solo (7 BHP)</button></li>
              <li><button onClick={() => scrollToSection('/karting/kid', 'showroom')} className="hover:text-white hover:underline cursor-pointer">Kid Kart (6 BHP)</button></li>
              <li><button onClick={() => scrollToSection('/karting/twin', 'showroom')} className="hover:text-white hover:underline cursor-pointer">Twin Tandem (7 BHP)</button></li>
              <li><button onClick={() => scrollToSection('/leaderboard', 'leaderboard')} className="hover:text-white hover:underline cursor-pointer">Lap Standings</button></li>
            </ul>
          </div>

          {/* Column 3 */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-white mb-3">Gaming & 3D</h4>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li><button onClick={() => scrollToSection('/race-game', 'interactive-3d-ride')} className="hover:text-white hover:underline cursor-pointer">3D Interactive Ride</button></li>
              <li><button onClick={() => scrollToSection('/gaming/snooker', 'gaming')} className="hover:text-white hover:underline cursor-pointer">Snooker Lounge</button></li>
              <li><button onClick={() => scrollToSection('/gaming', 'gaming')} className="hover:text-white hover:underline cursor-pointer">Foosball Arena</button></li>
              <li><button onClick={() => scrollToSection('/gaming', 'gaming')} className="hover:text-white hover:underline cursor-pointer">Board Games & Arcade</button></li>
            </ul>
          </div>

          {/* Column 4 */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-white mb-3">Pit Stop Café</h4>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li><button onClick={() => scrollToSection('/cafe', 'cafe')} className="hover:text-white hover:underline cursor-pointer">Trackside Dining</button></li>
              <li><button onClick={() => scrollToSection('/menu', 'menu')} className="hover:text-white hover:underline cursor-pointer">Digital Menu</button></li>
              <li><button onClick={onOpenTableReservation} className="hover:text-white hover:underline cursor-pointer">Reserve a Table</button></li>
              <li><button onClick={() => scrollToSection('/events', 'events')} className="hover:text-white hover:underline cursor-pointer">Group Catering</button></li>
            </ul>
          </div>

          {/* Column 5 */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-white mb-3">Celebrations</h4>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li><button onClick={() => scrollToSection('/events', 'events')} className="hover:text-white hover:underline cursor-pointer">Corporate Grand Prix</button></li>
              <li><button onClick={() => scrollToSection('/events', 'events')} className="hover:text-white hover:underline cursor-pointer">Birthday Parties</button></li>
              <li><button onClick={() => scrollToSection('/events', 'events')} className="hover:text-white hover:underline cursor-pointer">Engagements</button></li>
              <li><button onClick={onOpenBooking} className="hover:text-white hover:underline cursor-pointer">Group Bookings</button></li>
            </ul>
          </div>

          {/* Column 6 */}
          <div className="space-y-2.5">
            <h4 className="font-bold text-white mb-3">Rules & Governance</h4>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li><button onClick={() => scrollToSection('/karting', 'safety')} className="hover:text-white hover:underline cursor-pointer">Safety Protocol</button></li>
              <li><button onClick={() => onNavigate('/faq')} className="hover:text-white hover:underline cursor-pointer">Track FAQ</button></li>
              <li><button onClick={() => onNavigate('/privacy')} className="hover:text-white hover:underline cursor-pointer">Privacy Policy</button></li>
              <li><button onClick={() => onNavigate('/terms')} className="hover:text-white hover:underline cursor-pointer">Terms & Indemnity</button></li>
              <li><button onClick={() => onNavigate('/admin')} className="text-[#E10600] hover:underline cursor-pointer font-semibold">Staff Pit Wall</button></li>
            </ul>
          </div>
        </div>

        {/* Bottom Address & Brand Bar */}
        <div className="pt-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 text-xs text-neutral-400">
          <div className="flex items-center gap-4">
            <img
              src="/assets/aistudio/image_26688276.png"
              alt="KART 2 CAFÉ Official Logo"
              className="w-11 h-11 rounded-full object-cover border border-white/20 shrink-0"
            />
            <div>
              <p className="text-white font-bold tracking-wide">
                KART 2 CAFÉ · RACE. REFUEL. REPEAT.
              </p>
              <p className="flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#E10600] shrink-0" />
                <span>Survey No. 222, Mantapa, Jigani Hobli, Bannerghatta Road, Anekal Taluk, Bengaluru – 560083</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a href="mailto:support@kart2cafe.in" className="flex items-center gap-1.5 hover:text-white transition-colors">
              <Mail className="w-3.5 h-3.5 text-[#E10600]" />
              <span>support@kart2cafe.in</span>
            </a>
            <span className="text-neutral-600">|</span>
            <span>© {new Date().getFullYear()} KART 2 CAFÉ. Est. 2022.</span>
            <button
              onClick={scrollToTop}
              className="px-3 py-1.5 bg-[#23232F] hover:bg-[#E10600] text-white rounded flex items-center gap-1 transition-colors cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Top</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
