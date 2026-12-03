import React, { useState } from 'react';
import { EventEnquiry } from '../../types';
import { saveEventEnquiry } from '../../lib/storage';
import { Trophy, Users, Cake, Heart, Briefcase, CheckCircle2, Send } from 'lucide-react';

export const EventsSection: React.FC = () => {
  const [eventType, setEventType] = useState<EventEnquiry['eventType']>('Corporate Team Outing');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState('2026-12-10');
  const [guestsCount, setGuestsCount] = useState<number>(20);
  const [kartingRequired, setKartingRequired] = useState<boolean>(true);
  const [diningRequired, setDiningRequired] = useState<boolean>(true);
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const eventTypesList = [
    { type: 'Corporate Team Outing' as const, icon: Briefcase, desc: 'Team building with private track heats, timing leaderboards, and buffet catering.' },
    { type: 'Birthday Celebration' as const, icon: Cake, desc: 'Race parties for kids, teens, and adults with podium celebrations and dining.' },
    { type: 'Engagement Party' as const, icon: Heart, desc: 'Unique celebrations combining snooker lounge hospitality, dining, and friendly racing.' },
    { type: 'Family Gathering' as const, icon: Users, desc: 'All-ages entertainment with Kid & Twin karts, board games, and trackside food.' },
    { type: 'Friends Grand Prix' as const, icon: Trophy, desc: 'Private tournament heats, qualifying laps, and finish line bragging rights.' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newEnquiry: EventEnquiry = {
      id: `event-${Date.now()}`,
      eventType,
      customerName,
      customerPhone,
      customerEmail,
      preferredDate,
      guestsCount,
      kartingRequired,
      diningRequired,
      additionalRequirements,
      status: 'New',
      createdAt: new Date().toISOString()
    };

    saveEventEnquiry(newEnquiry);
    setSubmitted(true);
  };

  return (
    <section id="events" className="py-20 bg-[#0B0B0F] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                SECTOR 04 — GROUP CELEBRATIONS
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              MAKE IT A <span className="text-[#E10600]">GRAND PRIX.</span>
            </h2>
          </div>

          <div className="mt-4 md:mt-0 font-telemetry text-xs text-neutral-400 uppercase tracking-widest">
            CORPORATE · BIRTHDAYS · ENGAGEMENTS · PRIVATE HEATS
          </div>
        </div>

        <p className="text-base sm:text-lg text-neutral-300 max-w-3xl mb-10 leading-relaxed">
          Bring your people together for an experience that combines racing, games, food and celebration.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-4">
            {eventTypesList.map((item) => {
              const Icon = item.icon;
              const isSelected = eventType === item.type;
              return (
                <div
                  key={item.type}
                  onClick={() => setEventType(item.type)}
                  className={`p-5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#15151E] f1-card-frame'
                      : 'bg-[#15151E] f1-card-frame-dark'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`p-2.5 rounded ${
                        isSelected
                          ? 'bg-[#E10600] text-white'
                          : 'bg-[#0B0B0F] text-neutral-300 border border-white/15'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-display text-2xl font-bold uppercase text-white">
                        {item.type}
                      </h4>
                      <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Form Card (White Contrast Card) */}
          <div className="lg:col-span-6 bg-white text-[#15151E] f1-card-frame p-6 sm:p-8 shadow-2xl">
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <span className="font-telemetry text-xs font-bold text-[#E10600] uppercase tracking-wider block">
                    CUSTOM EVENT ENQUIRY
                  </span>
                  <h3 className="font-display text-3xl font-black uppercase italic text-[#15151E] mt-0.5">
                    Plan Your Group Experience
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                      Event Type
                    </label>
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as EventEnquiry['eventType'])}
                      className="w-full p-2.5 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                    >
                      {eventTypesList.map((e) => (
                        <option key={e.type} value={e.type}>
                          {e.type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                      Expected Guest Count
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="300"
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(parseInt(e.target.value) || 5)}
                      className="w-full p-2 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      min="2026-12-04"
                      className="w-full p-2 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                      Contact Name
                    </label>
                    <input
                      type="text"
                      placeholder="Your Full Name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full p-2 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                      Phone Number (+91)
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 9739492255"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full p-2 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="corporate@company.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full p-2 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6 py-1">
                  <label className="flex items-center gap-2 text-xs font-telemetry text-neutral-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={kartingRequired}
                      onChange={(e) => setKartingRequired(e.target.checked)}
                      className="rounded text-[#E10600] focus:ring-[#E10600]"
                    />
                    <span className="font-semibold">Track & Karting Heats</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-telemetry text-neutral-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={diningRequired}
                      onChange={(e) => setDiningRequired(e.target.checked)}
                      className="rounded text-[#E10600] focus:ring-[#E10600]"
                    />
                    <span className="font-semibold">Pit Stop Food Catering</span>
                  </label>
                </div>

                <div>
                  <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                    Special Requests or Schedule Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Trophy podium setup, dietary preferences, multi-heat tournament..."
                    value={additionalRequirements}
                    onChange={(e) => setAdditionalRequirements(e.target.value)}
                    className="w-full p-2 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#E10600] hover:bg-[#B00000] text-white font-bold text-sm tracking-wider uppercase rounded shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>PLAN YOUR EVENT</span>
                </button>
              </form>
            ) : (
              <div className="text-center py-8 space-y-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-display text-3xl font-black uppercase italic text-[#15151E]">
                  Event Enquiry Received!
                </h3>
                <p className="text-xs text-neutral-600 max-w-sm mx-auto">
                  Thank you, <strong>{customerName}</strong>. Our events coordinator will contact you at <strong>{customerPhone}</strong> within 24 hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 text-xs font-telemetry uppercase text-neutral-600 hover:text-[#15151E] underline cursor-pointer"
                >
                  Submit Another Enquiry
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
