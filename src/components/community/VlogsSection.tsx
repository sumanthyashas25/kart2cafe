import React, { useState } from 'react';
import { VLOGS_DATA } from '../../data/initialData';
import { VlogItem } from '../../types';
import { Play, Youtube, ExternalLink, X, Film } from 'lucide-react';

export const VlogsSection: React.FC = () => {
  const [selectedVlog, setSelectedVlog] = useState<VlogItem | null>(null);

  return (
    <section id="vlogs" className="py-20 bg-[#15151E] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                COMMUNITY SPEED LOGS
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              EXPERIENCE THE <span className="text-[#E10600]">ACTION.</span>
            </h2>
          </div>

          <div className="mt-4 md:mt-0 font-telemetry text-xs text-neutral-400 uppercase tracking-widest">
            FEATURED CREATOR VLOGS & TRACK DISPATCHES
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {VLOGS_DATA.map((vlog) => (
            <div
              key={vlog.id}
              onClick={() => setSelectedVlog(vlog)}
              className="bg-[#0B0B0F] f1-card-frame-dark overflow-hidden cursor-pointer group flex flex-col justify-between"
            >
              <div className="relative aspect-video overflow-hidden bg-black">
                <img
                  src={vlog.thumbnail}
                  alt={vlog.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-transparent to-transparent" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#E10600] text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                </div>

                <div className="absolute top-3 left-3 bg-[#0B0B0F]/90 px-2.5 py-1 rounded-sm text-white text-xs font-telemetry font-bold border border-white/15">
                  {vlog.creatorName}
                </div>
              </div>

              <div className="p-5 flex flex-col justify-between flex-1">
                <div>
                  <h3 className="font-display text-xl font-bold uppercase text-white group-hover:text-[#E10600] transition-colors line-clamp-2">
                    {vlog.title}
                  </h3>
                  <p className="mt-2 text-xs text-neutral-400 line-clamp-2">
                    {vlog.highlight}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-telemetry">
                  <span className="text-[#E10600] font-bold uppercase flex items-center gap-1.5">
                    <Youtube className="w-3.5 h-3.5" />
                    <span>Watch Vlog</span>
                  </span>
                  <span className="text-neutral-500">Bengaluru Circuit</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedVlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="bg-[#15151E] text-white rounded-2xl max-w-2xl w-full p-6 border-2 border-[#E10600] shadow-2xl relative">
            <button
              onClick={() => setSelectedVlog(null)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white p-1 rounded cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <Film className="w-4 h-4 text-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase text-[#E10600]">
                {selectedVlog.creatorName} — FEATURED DISPATCH
              </span>
            </div>

            <h3 className="font-display text-2xl sm:text-3xl font-black uppercase italic text-white pr-8">
              {selectedVlog.title}
            </h3>

            <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-white/15 my-4 flex items-center justify-center">
              <img
                src={selectedVlog.thumbnail}
                alt={selectedVlog.title}
                className="w-full h-full object-cover opacity-50"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/50">
                <div className="w-16 h-16 rounded-full bg-[#E10600] flex items-center justify-center text-white shadow-2xl mb-3">
                  <Play className="w-7 h-7 fill-white ml-1" />
                </div>
                <span className="font-display text-xl font-bold uppercase">
                  Watch On-Track Action on YouTube
                </span>
                <p className="text-xs text-neutral-300 mt-1 max-w-sm">
                  {selectedVlog.highlight}
                </p>
                <a
                  href={selectedVlog.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 px-5 py-2.5 bg-[#E10600] hover:bg-[#B00000] text-white font-bold uppercase tracking-wider text-xs rounded shadow flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Video in YouTube</span>
                </a>
              </div>
            </div>

            <div className="text-xs text-neutral-400 flex items-center justify-between font-telemetry pt-2">
              <span>Bannerghatta Road, Bengaluru</span>
              <button
                onClick={() => setSelectedVlog(null)}
                className="text-neutral-300 hover:text-white underline cursor-pointer"
              >
                Close Viewer
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
