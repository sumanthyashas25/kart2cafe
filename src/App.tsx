import React, { useState, useEffect, Suspense, lazy } from 'react';
import { RoutePath, KartCategory } from './types';
import { getStoredSettings } from './lib/storage';

// Components
import { StartingLightsPreloader } from './components/common/StartingLightsPreloader';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { ScrollTrackProgress } from './components/common/ScrollTrackProgress';
import { HeroSection } from './components/hero/HeroSection';
import { KartSimulatorLauncher } from './components/three/KartSimulatorLauncher';
import { AboutSection } from './components/about/AboutSection';
import { KartShowroom } from './components/showroom/KartShowroom';
import { TrackVisualization } from './components/track/TrackVisualization';
import { SafetySection } from './components/safety/SafetySection';
import { GamingArena } from './components/gaming/GamingArena';
import { CafeSection } from './components/cafe/CafeSection';
import { DigitalMenu } from './components/cafe/DigitalMenu';
import { EventsSection } from './components/events/EventsSection';
import { VlogsSection } from './components/community/VlogsSection';
import { PhotoGallery } from './components/gallery/PhotoGallery';
import { LeaderboardSection } from './components/leaderboard/LeaderboardSection';
import { ContactSection } from './components/contact/ContactSection';

const RaceBookingModal = lazy(() =>
  import('./components/booking/RaceBookingModal').then((m) => ({ default: m.RaceBookingModal }))
);
const TableReservationModal = lazy(() =>
  import('./components/booking/TableReservationModal').then((m) => ({
    default: m.TableReservationModal
  }))
);
const LegalModal = lazy(() =>
  import('./components/common/LegalModal').then((m) => ({ default: m.LegalModal }))
);
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

const ROUTE_TO_SECTION: Partial<Record<RoutePath, string>> = {
  '/': 'hero',
  '/about': 'about',
  '/karting': 'showroom',
  '/karting/raptor': 'showroom',
  '/karting/kid': 'showroom',
  '/karting/twin': 'showroom',
  '/track': 'track',
  '/race-game': 'interactive-3d-ride',
  '/gaming': 'gaming',
  '/gaming/snooker': 'gaming',
  '/cafe': 'cafe',
  '/menu': 'menu',
  '/events': 'events',
  '/gallery': 'gallery',
  '/leaderboard': 'leaderboard',
  '/contact': 'contact'
};

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<RoutePath>(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname as RoutePath;
      const validRoutes: RoutePath[] = [
        '/', '/about', '/karting', '/karting/raptor', '/karting/kid', '/karting/twin',
        '/track', '/gaming', '/gaming/snooker', '/cafe', '/menu', '/events',
        '/gallery', '/booking', '/reservations', '/contact', '/faq', '/privacy',
        '/terms', '/race-game', '/leaderboard', '/admin', '/admin/bookings',
        '/admin/reservations', '/admin/menu', '/admin/events', '/admin/settings'
      ];
      if (validRoutes.includes(p)) return p;
    }
    return '/';
  });

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [preselectedKart, setPreselectedKart] = useState<KartCategory>('raptor');
  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [legalModalType, setLegalModalType] = useState<'faq' | 'privacy' | 'terms' | null>(null);
  const [trackStatus, setTrackStatus] = useState<string>(() => getStoredSettings().trackStatus);
  const [showPreloader, setShowPreloader] = useState<boolean>(true);
  const [audioUnlockedFromPreloader, setAudioUnlockedFromPreloader] = useState<boolean>(false);

  const navigateTo = (route: RoutePath, shouldScrollTop = true) => {
    setCurrentRoute(route);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', route);
    }

    if (route === '/booking') {
      setBookingModalOpen(true);
      return;
    }
    if (route === '/reservations') {
      setTableModalOpen(true);
      return;
    }
    if (route === '/faq') {
      setLegalModalType('faq');
      return;
    }
    if (route === '/privacy') {
      setLegalModalType('privacy');
      return;
    }
    if (route === '/terms') {
      setLegalModalType('terms');
      return;
    }

    if (route.startsWith('/karting/')) {
      const cat = route.replace('/karting/', '') as KartCategory;
      if (['raptor', 'kid', 'twin'].includes(cat)) {
        setPreselectedKart(cat);
      }
    }

    if (route === '/race-game') {
      window.dispatchEvent(new CustomEvent('k2c-launch-3d-sim'));
    }

    const sectionId = ROUTE_TO_SECTION[route];
    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else if (shouldScrollTop) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 40);
    } else if (shouldScrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname as RoutePath;
      setCurrentRoute(p || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectKartForBooking = (kartId: KartCategory) => {
    setPreselectedKart(kartId);
    setBookingModalOpen(true);
  };

  const handleOpenBooking = (kartId?: KartCategory) => {
    if (kartId) {
      setPreselectedKart(kartId);
    }
    setBookingModalOpen(true);
  };

  if (currentRoute.startsWith('/admin')) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#0B0B0F] text-white flex items-center justify-center font-telemetry text-xs uppercase tracking-widest">Loading Race Control Admin...</div>}>
        <AdminDashboard
          onNavigateHome={() => navigateTo('/')}
          onRefreshTrackStatus={(status) => setTrackStatus(status)}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-white flex flex-col selection:bg-[#E10600] selection:text-white relative overflow-x-hidden">
      {showPreloader && (
        <StartingLightsPreloader
          onComplete={(interacted) => {
            if (interacted) setAudioUnlockedFromPreloader(true);
            setShowPreloader(false);
          }}
        />
      )}

      <ScrollTrackProgress />

      <Header
        currentRoute={currentRoute}
        onNavigate={navigateTo}
        onOpenBooking={() => setBookingModalOpen(true)}
        onOpenTableReservation={() => setTableModalOpen(true)}
        trackStatus={trackStatus}
      />

      <main className="flex-1">
        {/* 1. Full-Screen Cinematic F1 Video Hero */}
        <HeroSection
          onOpenBooking={() => setBookingModalOpen(true)}
          onExplore3D={() => {
            const el = document.getElementById('interactive-3d-ride');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          preloaderActive={showPreloader}
          audioUnlockedFromPreloader={audioUnlockedFromPreloader}
        />

        {/* 2. Directly Below Hero: Lightweight 3D Kart Preview + On-Demand Simulator */}
        <KartSimulatorLauncher
          onOpenBooking={handleOpenBooking}
          autoLaunch={currentRoute === '/race-game'}
        />

        {/* 3. About & Destination Overview */}
        <AboutSection
          onOpenBooking={() => setBookingModalOpen(true)}
        />

        {/* 4. Fleet Showroom */}
        <KartShowroom
          selectedCategory={preselectedKart}
          onSelectKartForBooking={handleSelectKartForBooking}
        />

        {/* 5. 500M Circuit Map & Telemetry */}
        <TrackVisualization
          onOpenBooking={() => setBookingModalOpen(true)}
        />

        {/* 6. Track Safety & Rules */}
        <SafetySection />

        {/* 7. Gaming Arena (Snooker, Foosball, Arcade) */}
        <GamingArena
          onOpenBooking={() => setBookingModalOpen(true)}
        />

        {/* 8. Pit Stop Café Dining */}
        <CafeSection
          onOpenMenu={() => {
            const el = document.getElementById('menu');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenTableReservation={() => setTableModalOpen(true)}
        />

        {/* 9. Digital Food & Beverage Menu */}
        <DigitalMenu
          onReserveTable={() => setTableModalOpen(true)}
        />

        {/* 10. Corporate & Group Celebrations */}
        <EventsSection />

        {/* 11. Community Creator Vlogs */}
        <VlogsSection />

        {/* 12. Photography Gallery */}
        <PhotoGallery />

        {/* 13. Transponder Verified Leaderboard */}
        <LeaderboardSection
          onOpenBooking={() => setBookingModalOpen(true)}
        />

        {/* 14. Contact, Directions & Finish Line */}
        <ContactSection
          onOpenBooking={() => setBookingModalOpen(true)}
        />
      </main>

      <Footer
        onNavigate={navigateTo}
        onOpenBooking={() => setBookingModalOpen(true)}
        onOpenTableReservation={() => setTableModalOpen(true)}
      />

      <Suspense fallback={null}>
        {bookingModalOpen && (
          <RaceBookingModal
            isOpen={bookingModalOpen}
            onClose={() => setBookingModalOpen(false)}
            preselectedKart={preselectedKart}
          />
        )}

        {tableModalOpen && (
          <TableReservationModal
            isOpen={tableModalOpen}
            onClose={() => setTableModalOpen(false)}
          />
        )}

        {legalModalType && (
          <LegalModal
            type={legalModalType}
            onClose={() => setLegalModalType(null)}
          />
        )}
      </Suspense>
    </div>
  );
}
