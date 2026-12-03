import React from 'react';
import { ArrowRight } from 'lucide-react';

interface AboutSectionProps {
  onOpenBooking: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onOpenBooking }) => {
  return (
    <section id="about" className="py-20 bg-[#15151E] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* F1 Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                EST. 2022 — BENGALURU
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              BUILT FOR THE <span className="text-[#E10600]">THRILL.</span>
            </h2>
          </div>

          <div className="mt-4 md:mt-0 font-telemetry text-xs text-neutral-400 uppercase tracking-widest">
            MOTORSPORT · INDOOR GAMING · PIT STOP DINING
          </div>
        </div>

        {/* 2-Column F1 Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          {/* Left Narrative & Specs */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-lg sm:text-xl text-white leading-relaxed font-semibold">
                Kart 2 Café brings racing, gaming and dining together in one destination. Since 2022, we have created experiences for friends, families and motorsport enthusiasts.
              </p>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                Take on our 500-metre asphalt circuit with responsive 6 & 7 BHP karts, challenge your crew at championship snooker and arcade tables, and unwind at The Pit Stop Café with handcrafted burgers, pizzas, and cold brews.
              </p>
            </div>

            {/* F1 Corner-Framed Metrics Grid */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-5 bg-[#0B0B0F] f1-card-frame-dark">
                <span className="font-display text-3xl sm:text-4xl font-black italic text-[#E10600] block">
                  500M
                </span>
                <span className="font-bold text-sm text-white block mt-1">
                  Asphalt Racing Circuit
                </span>
                <span className="text-xs text-neutral-400 block mt-0.5">
                  High-grip corner apexes
                </span>
              </div>

              <div className="p-5 bg-[#0B0B0F] f1-card-frame-dark">
                <span className="font-display text-3xl sm:text-4xl font-black italic text-white block">
                  3 KARTS
                </span>
                <span className="font-bold text-sm text-white block mt-1">
                  Fleet Configurations
                </span>
                <span className="text-xs text-neutral-400 block mt-0.5">
                  Raptor, Kid & Twin Tandem
                </span>
              </div>

              <div className="p-5 bg-[#0B0B0F] f1-card-frame-dark">
                <span className="font-display text-3xl sm:text-4xl font-black italic text-white block">
                  ARENA
                </span>
                <span className="font-bold text-sm text-white block mt-1">
                  Indoor Gaming Lounge
                </span>
                <span className="text-xs text-neutral-400 block mt-0.5">
                  Snooker, Foosball & Board Games
                </span>
              </div>

              <div className="p-5 bg-[#0B0B0F] f1-card-frame-dark">
                <span className="font-display text-3xl sm:text-4xl font-black italic text-[#E10600] block">
                  7 DAYS
                </span>
                <span className="font-bold text-sm text-white block mt-1">
                  11:00 AM – 10:00 PM
                </span>
                <span className="text-xs text-neutral-400 block mt-0.5">
                  Bannerghatta Road, Bengaluru
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-5">
              <button
                onClick={onOpenBooking}
                className="px-7 py-3.5 bg-[#E10600] hover:bg-[#B00000] text-white font-bold text-sm tracking-wider uppercase rounded shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>BOOK YOUR VISIT</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#contact"
                className="text-xs font-telemetry uppercase tracking-wider text-neutral-300 hover:text-white underline font-semibold"
              >
                Directions to Bannerghatta Road →
              </a>
            </div>
          </div>

          {/* Right Media Frame with F1 Signature Red Top-Right Border */}
          <div className="lg:col-span-6 flex">
            <div className="w-full bg-[#0B0B0F] f1-card-frame overflow-hidden flex flex-col justify-between shadow-2xl">
              <div className="relative flex-1 min-h-[320px]">
                <img
                  src="/src/assets/images/pitstop_cafe_dining_1796279914481.jpg"
                  alt="Kart 2 Café Bengaluru trackside dining lounge"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-transparent to-transparent" />
                <div className="absolute top-4 left-4 bg-[#E10600] text-white font-bold text-xs uppercase px-3 py-1 rounded-sm">
                  THE PIT STOP LOUNGE
                </div>
              </div>

              <div className="p-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-black italic text-white uppercase">
                    Trackside Hospitality & Dining
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1">
                    Survey No. 222, Mantapa, Jigani Hobli, Bannerghatta Road, Bengaluru
                  </p>
                </div>
                <span className="font-telemetry text-xs font-bold text-white bg-[#E10600] px-3 py-1 rounded-sm shrink-0">
                  OPEN DAILY
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
