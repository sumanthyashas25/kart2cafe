import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, ExternalLink } from 'lucide-react';

interface ContactSectionProps {
  onOpenBooking: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ onOpenBooking }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Enquiry');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section id="contact" className="py-20 bg-[#0B0B0F] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                FINISH LINE HEADQUARTERS
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              YOUR NEXT LAP <span className="text-[#E10600]">STARTS HERE.</span>
            </h2>
          </div>

          <div className="mt-4 md:mt-0 font-telemetry text-xs text-neutral-400 uppercase tracking-widest">
            BENGALURU, KARNATAKA · OPEN 7 DAYS A WEEK
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div className="bg-[#15151E] f1-card-frame p-6 sm:p-8 space-y-6">
              <div>
                <span className="font-display text-3xl font-black italic uppercase text-white block">
                  KART 2 CAFÉ
                </span>
                <span className="text-xs font-telemetry text-[#E10600] font-bold uppercase">
                  Bengaluru Motorsport Destination
                </span>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded bg-[#0B0B0F] border border-white/15 text-[#E10600] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-telemetry uppercase text-neutral-400 block font-bold">
                    Circuit Address
                  </span>
                  <p className="text-sm text-neutral-200 leading-relaxed mt-0.5">
                    Survey No. 222, Mantapa, Jigani Hobli, Bannerghatta Road, Anekal Taluk, Bengaluru, Karnataka – 560083, India.
                  </p>
                  <a
                    href="https://maps.google.com/?q=Kart+2+Cafe+Bannerghatta+Road+Bangalore"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-telemetry text-[#E10600] font-bold hover:underline mt-1.5"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded bg-[#0B0B0F] border border-white/15 text-[#E10600] shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-telemetry uppercase text-neutral-400 block font-bold">
                    Direct Phone
                  </span>
                  <a
                    href="tel:+919739492255"
                    className="text-base font-bold text-white hover:text-[#E10600] transition-colors font-telemetry block mt-0.5"
                  >
                    +91 9739492255
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded bg-[#0B0B0F] border border-white/15 text-[#E10600] shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-telemetry uppercase text-neutral-400 block font-bold">
                    Email Inquiries
                  </span>
                  <a
                    href="mailto:support@kart2cafe.in"
                    className="text-sm font-semibold text-neutral-200 hover:text-[#E10600] transition-colors font-telemetry block mt-0.5"
                  >
                    support@kart2cafe.in
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded bg-[#0B0B0F] border border-white/15 text-[#E10600] shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-telemetry uppercase text-neutral-400 block font-bold">
                    Operating Schedule
                  </span>
                  <span className="text-sm font-bold text-white block mt-0.5">
                    Monday to Sunday: 11:00 AM – 10:00 PM
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#E10600] text-white p-6 rounded-tr-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
              <div>
                <span className="font-telemetry text-xs uppercase font-bold block text-white/80">
                  READY TO RACE?
                </span>
                <span className="font-display text-2xl sm:text-3xl font-black uppercase italic block mt-0.5">
                  Book Your Experience
                </span>
              </div>
              <button
                onClick={onOpenBooking}
                className="w-full sm:w-auto px-5 py-3 bg-[#0B0B0F] hover:bg-black text-white font-bold uppercase tracking-wider text-xs rounded shadow transition-all cursor-pointer shrink-0"
              >
                BOOK NOW
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white text-[#15151E] f1-card-frame p-6 sm:p-8 shadow-2xl flex flex-col justify-between">
            {!sent ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <span className="font-telemetry text-xs font-bold text-[#E10600] uppercase tracking-wider block">
                    FAST CONTACT FORM
                  </span>
                  <h3 className="font-display text-3xl font-black uppercase italic text-[#15151E] mt-0.5">
                    Send Us a Message
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1">
                    Questions about race slots, group catering, or venue directions? Send our pit crew a note.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rahul Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full p-2.5 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 9739492255"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full p-2.5 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="rahul@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full p-2.5 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                      Subject
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full p-2.5 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                    >
                      <option>General Enquiry</option>
                      <option>Karting Slot Availability</option>
                      <option>Corporate Outing Quotation</option>
                      <option>Birthday Party Booking</option>
                      <option>Café Dining & Catering</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                    Your Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Tell us about your requirements..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-2.5 text-xs bg-neutral-100 border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#E10600] hover:bg-[#B00000] text-white font-bold text-sm tracking-wider uppercase rounded shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>TRANSMIT MESSAGE TO PIT CREW</span>
                </button>
              </form>
            ) : (
              <div className="text-center py-12 space-y-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-display text-3xl font-black uppercase italic text-[#15151E]">
                  Message Dispatched!
                </h3>
                <p className="text-xs text-neutral-600 max-w-sm mx-auto">
                  Thank you, <strong>{name}</strong>. Our team will respond to <strong>{email}</strong> shortly.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="px-4 py-2 text-xs font-telemetry uppercase text-neutral-600 hover:text-[#15151E] underline cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
