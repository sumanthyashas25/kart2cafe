import React from 'react';
import { ShieldAlert, AlertTriangle, CloudRain, Ban, HeartHandshake, Eye } from 'lucide-react';

export const SafetySection: React.FC = () => {
  const publishedRules = [
    {
      title: 'Age & Height Restrictions',
      desc: 'Riders must meet height and age criteria (Raptor: 4.5+ ft / 13+ yrs; Kid Kart: 4.0–4.5 ft / 6–12 yrs; Twin Kart: Adult > 5 ft / Child 3–4 ft).',
      icon: Eye
    },
    {
      title: 'Apparel & Footwear',
      desc: 'Enclosed shoes are mandatory. Loose garments, dupattas, long scarves, or accessories that interfere with safe operation are prohibited.',
      icon: Ban
    },
    {
      title: 'Zero Substance Tolerance',
      desc: 'Riding under the influence of alcohol or illegal substances is strictly prohibited. Track marshals reserve the right to deny entry.',
      icon: ShieldAlert
    },
    {
      title: 'Wet Track Protocol',
      desc: 'Karting is not permitted on wet tracks. Sessions pause until asphalt is dry and cleared by pit marshals.',
      icon: CloudRain
    },
    {
      title: 'Inherent Risk Caution',
      desc: 'Motorsport involves inherent physical risks. Guests above 50 years or with medical conditions are advised to exercise caution.',
      icon: AlertTriangle
    },
    {
      title: 'Briefing & Protective Gear',
      desc: 'Mandatory safety orientation by pit marshals before every run. Sanitized helmets and safety headliners are provided.',
      icon: HeartHandshake
    }
  ];

  return (
    <section id="safety" className="py-20 bg-[#0B0B0F] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                RACE CONTROL REGULATIONS
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              RACE SMART. <span className="text-[#E10600]">RACE SAFE.</span>
            </h2>
          </div>

          <div className="mt-4 md:mt-0 font-telemetry text-xs text-neutral-400 uppercase tracking-widest">
            SAFETY BRIEFING · HELMET MANDATORY · CERTIFIED MARSHALS
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {publishedRules.map((rule, idx) => {
            const Icon = rule.icon;
            return (
              <div
                key={idx}
                className="p-6 bg-[#15151E] f1-card-frame-dark flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded bg-[#0B0B0F] border border-white/15 flex items-center justify-center text-[#E10600] mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-2xl font-bold uppercase italic text-white">
                    {rule.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-neutral-300 leading-relaxed">
                    {rule.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 p-6 bg-[#15151E] border border-[#E10600]/60 rounded-tr-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="font-display text-xl font-bold uppercase italic text-white block">
              Pit Marshal Flag Authority
            </span>
            <span className="text-xs text-neutral-300">
              Track marshals govern flag signals, grid starts, and driver conduct. Drivers must acknowledge track safety rules prior to booking.
            </span>
          </div>

          <span className="shrink-0 font-telemetry text-xs font-bold text-white uppercase bg-[#E10600] px-3 py-1.5 rounded-sm">
            Safety First Always
          </span>
        </div>
      </div>
    </section>
  );
};
