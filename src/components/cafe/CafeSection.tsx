import React from 'react';
import { Utensils, Coffee, Truck, CalendarCheck, ArrowRight } from 'lucide-react';

interface CafeSectionProps {
  onOpenMenu: () => void;
  onOpenTableReservation: () => void;
}

export const CafeSection: React.FC<CafeSectionProps> = ({
  onOpenMenu,
  onOpenTableReservation
}) => {
  return (
    <section id="cafe" className="py-20 bg-[#0B0B0F] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                PIT STOP CAFÉ & DINING
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              GOOD FOOD. <span className="text-[#E10600]">GREAT PIT STOPS.</span>
            </h2>
          </div>

          <div className="mt-4 md:mt-0 font-telemetry text-xs text-neutral-400 uppercase tracking-widest">
            REFUEL. RELAX. REPEAT. · 11:00 AM TO 10:00 PM
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Visual */}
          <div className="lg:col-span-6">
            <div className="bg-[#15151E] f1-card-frame overflow-hidden relative group shadow-2xl">
              <img
                src="/src/assets/images/pitstop_cafe_dining_1796279914481.jpg"
                alt="Pit Stop Café at Kart 2 Café Bengaluru"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-[280px] sm:h-[440px] object-cover group-hover:scale-103 transition-transform duration-500"
              />

              <div className="absolute top-4 left-4 bg-[#E10600] px-3 py-1.5 rounded-sm font-telemetry text-xs font-bold text-white flex items-center gap-2">
                <Utensils className="w-4 h-4" />
                <span>TRACKSIDE VIEW DINING</span>
              </div>

              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/70 to-transparent p-6 text-white">
                <span className="font-telemetry text-xs text-[#E10600] font-bold uppercase">
                  ARTISANAL FLAVOURS
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase italic mt-0.5">
                  Handcrafted Burgers, Sourdough Pizzas & Cold Brews
                </h3>
              </div>
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-6 space-y-6">
            <span className="font-display text-2xl font-bold uppercase italic text-[#E10600] block">
              REFUEL. RELAX. REPEAT.
            </span>

            <p className="text-base sm:text-lg text-white leading-relaxed font-semibold">
              Take a break from the adrenaline and enjoy gourmet comfort food, specialty beverages, and relaxed moments with your favourite people.
            </p>

            <p className="text-sm text-neutral-300 leading-relaxed">
              Our kitchen serves freshly grilled burgers, crisp starters, stone-baked pizzas, and energizing cold brew coffees overlooking the 500m circuit straight.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-[#15151E] f1-card-frame-dark">
                <div className="flex items-center gap-2 text-sm font-bold text-white uppercase">
                  <Utensils className="w-4 h-4 text-[#E10600]" />
                  <span>Trackside Dining</span>
                </div>
                <p className="text-xs text-neutral-400 mt-1">
                  Panoramic floor-to-ceiling views watching live kart action.
                </p>
              </div>

              <div className="p-4 bg-[#15151E] f1-card-frame-dark">
                <div className="flex items-center gap-2 text-sm font-bold text-white uppercase">
                  <Coffee className="w-4 h-4 text-[#E10600]" />
                  <span>Coffee & Shakes</span>
                </div>
                <p className="text-xs text-neutral-400 mt-1">
                  Nitro cold brew, artisan espresso, and Belgian chocolate thickshakes.
                </p>
              </div>

              <div className="p-4 bg-[#15151E] f1-card-frame-dark">
                <div className="flex items-center gap-2 text-sm font-bold text-white uppercase">
                  <CalendarCheck className="w-4 h-4 text-[#E10600]" />
                  <span>Group Catering</span>
                </div>
                <p className="text-xs text-neutral-400 mt-1">
                  Custom buffet spreads for corporate offsites and birthdays.
                </p>
              </div>

              <div className="p-4 bg-[#15151E] f1-card-frame-dark">
                <div className="flex items-center gap-2 text-sm font-bold text-white uppercase">
                  <Truck className="w-4 h-4 text-[#E10600]" />
                  <span>Food Delivery</span>
                </div>
                <p className="text-xs text-neutral-400 mt-1">
                  Fast delivery across Bannerghatta Road and Jigani Hobli.
                </p>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-4">
              <button
                onClick={onOpenMenu}
                className="px-6 py-3.5 bg-[#E10600] hover:bg-[#B00000] text-white font-bold text-sm tracking-wider uppercase rounded shadow transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>EXPLORE THE MENU</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onOpenTableReservation}
                className="px-6 py-3.5 bg-white hover:bg-neutral-200 text-[#15151E] font-bold text-sm tracking-wider uppercase rounded transition-colors flex items-center gap-2 cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4 text-[#E10600]" />
                <span>RESERVE A TABLE</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
