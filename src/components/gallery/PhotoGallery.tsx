import React, { useState } from 'react';
import { Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface PhotoItem {
  id: string;
  title: string;
  category: 'Go-karting' | 'Karts' | 'Café' | 'Snooker';
  url: string;
  caption: string;
}

export const PhotoGallery: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);

  const galleryItems: PhotoItem[] = [
    {
      id: 'p1',
      title: 'Apex Cornering Heat',
      category: 'Go-karting',
      url: '/src/assets/images/hero_gokart_action_1796279910853.jpg',
      caption: 'High-speed action entering Turn 1 on the 500m asphalt track.'
    },
    {
      id: 'p2',
      title: 'Raptor Pro Solo Showroom',
      category: 'Karts',
      url: '/src/assets/images/kart_raptor_solo_1796279913451.jpg',
      caption: '7 BHP Raptor Solo Kart with aerodynamic nose cone and competition slicks.'
    },
    {
      id: 'p3',
      title: 'Junior Kid Kart Ready for Grid',
      category: 'Karts',
      url: '/src/assets/images/kart_kid_junior_1796279912919.jpg',
      caption: 'Junior racers 6-12 years enjoying speed with high-visibility safety bumpers.'
    },
    {
      id: 'p4',
      title: 'Twin Tandem 2-Seater Machine',
      category: 'Karts',
      url: '/src/assets/images/kart_twin_tandem_1796279912341.jpg',
      caption: 'Adult and child co-pilot experience on the Bannerghatta track.'
    },
    {
      id: 'p5',
      title: 'Pit Stop Café Dining & Track View',
      category: 'Café',
      url: '/src/assets/images/pitstop_cafe_dining_1796279914481.jpg',
      caption: 'Dining room with floor-to-ceiling glass overlooking live track racing.'
    },
    {
      id: 'p6',
      title: 'Championship Snooker Table',
      category: 'Snooker',
      url: '/src/assets/images/gaming_snooker_arena_1796279913054.jpg',
      caption: 'Championship tournament slate table and relaxed social competition lounge.'
    }
  ];

  const categories = ['All', 'Go-karting', 'Karts', 'Café', 'Snooker'];
  const filteredItems = galleryItems.filter(
    (item) => activeFilter === 'All' || item.category === activeFilter
  );

  const handlePrev = () => {
    if (activeLightboxIndex === null) return;
    setActiveLightboxIndex((prev) =>
      prev === 0 ? filteredItems.length - 1 : (prev ?? 0) - 1
    );
  };

  const handleNext = () => {
    if (activeLightboxIndex === null) return;
    setActiveLightboxIndex((prev) =>
      prev === filteredItems.length - 1 ? 0 : (prev ?? 0) + 1
    );
  };

  return (
    <section id="gallery" className="py-20 bg-[#0B0B0F] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                FINAL LAP — PHOTOGRAPHY
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              CAPTURED AT <span className="text-[#E10600]">FULL THROTTLE.</span>
            </h2>
          </div>

          <div className="mt-6 md:mt-0 flex flex-wrap gap-1.5 p-1 bg-[#15151E] rounded-lg border border-white/10">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded transition-colors cursor-pointer ${
                  activeFilter === cat
                    ? 'bg-[#E10600] text-white'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((photo, index) => (
            <div
              key={photo.id}
              onClick={() => setActiveLightboxIndex(index)}
              className="group relative f1-card-frame-dark overflow-hidden bg-[#15151E] cursor-pointer aspect-4/3"
            >
              <img
                src={photo.url}
                alt={photo.title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/30 to-transparent opacity-80 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-5 text-white">
                <span className="text-[10px] font-telemetry uppercase text-[#E10600] font-bold block">
                  {photo.category}
                </span>
                <h4 className="font-display text-2xl font-bold uppercase text-white mt-0.5">
                  {photo.title}
                </h4>
                <p className="text-xs text-neutral-300 line-clamp-1 mt-0.5">
                  {photo.caption}
                </p>
              </div>

              <div className="absolute top-3 right-3 w-8 h-8 rounded bg-[#0B0B0F]/80 border border-white/15 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {activeLightboxIndex !== null && filteredItems[activeLightboxIndex] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <button
            onClick={() => setActiveLightboxIndex(null)}
            className="absolute top-5 right-5 text-white/80 hover:text-white p-2 rounded-lg bg-[#15151E] border border-white/20 z-20 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-[#E10600] p-3 rounded-full bg-[#15151E] border border-white/20 transition-colors z-20 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-[#E10600] p-3 rounded-full bg-[#15151E] border border-white/20 transition-colors z-20 cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="max-w-4xl w-full flex flex-col items-center">
            <img
              src={filteredItems[activeLightboxIndex].url}
              alt={filteredItems[activeLightboxIndex].title}
              className="max-h-[75vh] w-auto max-w-full object-contain rounded-xl shadow-2xl border-2 border-[#E10600]"
            />
            <div className="mt-4 text-center text-white">
              <span className="text-xs font-telemetry uppercase text-[#E10600] font-bold">
                {filteredItems[activeLightboxIndex].category} · Photo {activeLightboxIndex + 1} of {filteredItems.length}
              </span>
              <h3 className="font-display text-3xl font-black uppercase italic mt-1">
                {filteredItems[activeLightboxIndex].title}
              </h3>
              <p className="text-xs text-neutral-300 mt-1">
                {filteredItems[activeLightboxIndex].caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
