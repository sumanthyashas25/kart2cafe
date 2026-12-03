import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { KartCategory, RaceBooking } from '../../types';
import { KARTS_DATA } from '../../data/initialData';
import { saveBooking } from '../../lib/storage';
import { Flag, Calendar, Clock, User, Phone, Mail, ShieldCheck, CheckCircle2, QrCode, Printer, X } from 'lucide-react';

interface RaceBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedKart?: KartCategory;
}

export const RaceBookingModal: React.FC<RaceBookingModalProps> = ({
  isOpen,
  onClose,
  preselectedKart = 'raptor'
}) => {
  const [step, setStep] = useState<number>(1);
  const [selectedKart, setSelectedKart] = useState<KartCategory>(preselectedKart);

  useEffect(() => {
    setSelectedKart(preselectedKart);
  }, [preselectedKart]);
  const [selectedPackage, setSelectedPackage] = useState<string>('Standard Sprint (6 Laps)');
  const [date, setDate] = useState<string>('2026-12-05');
  const [timeSlot, setTimeSlot] = useState<string>('04:30 PM');
  const [participantsCount, setParticipantsCount] = useState<number>(1);
  const [driverNames, setDriverNames] = useState<string[]>(['']);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [agreedToSafety, setAgreedToSafety] = useState<boolean>(false);
  const [safetyError, setSafetyError] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] = useState<RaceBooking | null>(null);

  if (!isOpen) return null;

  const currentKart = KARTS_DATA.find((k) => k.id === selectedKart) || KARTS_DATA[0];

  const packages = [
    { name: 'Standard Sprint (6 Laps)', desc: 'Official published format: ~5–6 fast laps on the 500m asphalt track' },
    { name: 'Double Sprint Heat (12 Laps)', desc: '2 heats with pit-stop debrief and telemetry review' },
    { name: 'Grand Prix Tournament (Group)', desc: 'Practice + Qualifying + Grid Sprint for groups & teams' }
  ];

  const availableSlots = [
    '11:30 AM', '12:30 PM', '02:00 PM', '03:30 PM',
    '04:30 PM', '05:30 PM', '06:30 PM', '07:30 PM', '08:30 PM'
  ];

  const handleDriversCountChange = (val: number) => {
    const count = Math.max(1, Math.min(val, 8));
    setParticipantsCount(count);
    const newDrivers = Array(count).fill('').map((_, i) => driverNames[i] || '');
    setDriverNames(newDrivers);
  };

  const handleDriverNameChange = (index: number, val: string) => {
    const updated = [...driverNames];
    updated[index] = val;
    setDriverNames(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToSafety) {
      setSafetyError('Please acknowledge and confirm compliance with track safety regulations.');
      return;
    }
    setSafetyError('');

    const randomRef = `K2C-RACE-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBooking: RaceBooking = {
      id: `booking-${Date.now()}`,
      referenceNumber: randomRef,
      kartCategory: selectedKart,
      packageName: selectedPackage,
      date,
      timeSlot,
      participantsCount,
      driverNames: driverNames.filter(Boolean),
      customerName,
      customerPhone,
      customerEmail,
      agreedToSafety: true,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    saveBooking(newBooking);
    setConfirmedBooking(newBooking);
    setStep(4);

    // Fire celebratory motorsport confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#E10600', '#FFFFFF', '#111111']
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-start sm:items-center justify-center bg-black/80 p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white text-[#15151E] f1-card-frame max-w-2xl w-full p-5 sm:p-8 shadow-2xl relative my-4 sm:my-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-800 p-1 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Top Bar */}
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2.5 h-2.5 bg-[#E10600] rounded-full inline-block" />
          <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
            KART 2 CAFÉ RACE ENTRY REGISTER
          </span>
        </div>

        {/* Step Progression Indicators */}
        {step < 4 && (
          <div className="flex items-center gap-2 mb-6">
            <span className={`text-xs font-telemetry font-bold ${step >= 1 ? 'text-[#E10600]' : 'text-neutral-400'}`}>
              01. Machine & Package
            </span>
            <span className="text-neutral-300">/</span>
            <span className={`text-xs font-telemetry font-bold ${step >= 2 ? 'text-[#E10600]' : 'text-neutral-400'}`}>
              02. Date & Time
            </span>
            <span className="text-neutral-300">/</span>
            <span className={`text-xs font-telemetry font-bold ${step >= 3 ? 'text-[#E10600]' : 'text-neutral-400'}`}>
              03. Drivers & Safety
            </span>
          </div>
        )}

        {/* Step 1: Kart Category & Package Selection */}
        {step === 1 && (
          <div className="space-y-6">
            <h3 className="font-display text-3xl font-black uppercase italic text-[#15151E]">
              Select Your Racing Machine
            </h3>

            {/* Kart cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {KARTS_DATA.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setSelectedKart(k.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedKart === k.id
                      ? 'border-[#E10600] bg-red-50/50 shadow-sm'
                      : 'border-neutral-200 hover:border-neutral-300 bg-white'
                  }`}
                >
                  <span className="text-[10px] font-telemetry text-[#E10600] uppercase font-bold block">
                    {k.engineOutput}
                  </span>
                  <span className="font-racing text-lg font-bold uppercase text-[#111111] block mt-0.5">
                    {k.name}
                  </span>
                  <span className="text-xs text-neutral-500 block mt-1">
                    {k.minHeight} · {k.ageGroup}
                  </span>
                </button>
              ))}
            </div>

            {/* Package Selection */}
            <div>
              <label className="font-racing text-xl font-bold uppercase text-[#111111] block mb-3">
                Choose Sprint Package
              </label>
              <div className="space-y-2">
                {packages.map((pkg) => (
                  <label
                    key={pkg.name}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                      selectedPackage === pkg.name
                        ? 'border-[#E10600] bg-red-50/30'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="package"
                      value={pkg.name}
                      checked={selectedPackage === pkg.name}
                      onChange={() => setSelectedPackage(pkg.name)}
                      className="mt-1 text-[#E10600] focus:ring-[#E10600]"
                    />
                    <div>
                      <span className="font-bold text-sm text-[#111111] block">
                        {pkg.name}
                      </span>
                      <span className="text-xs text-neutral-500 block mt-0.5">
                        {pkg.desc}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-3 bg-[#E10600] hover:bg-[#B00000] text-white font-racing text-lg font-bold italic uppercase rounded shadow transition-all cursor-pointer"
              >
                Proceed to Schedule →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Date & Slot Selection */}
        {step === 2 && (
          <div className="space-y-6">
            <h3 className="font-display text-3xl font-black uppercase italic text-[#15151E]">
              Select Race Date & Grid Slot
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-telemetry uppercase tracking-wider font-bold text-neutral-700 block mb-1.5">
                  Race Date (Asia/Kolkata)
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min="2026-12-03"
                  className="w-full p-2.5 text-sm bg-neutral-50 text-[#15151E] border border-neutral-300 rounded-lg focus:outline-none focus:border-[#E10600]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-telemetry uppercase tracking-wider font-bold text-neutral-700 block mb-1.5">
                  Number of Drivers (1 to 8)
                </label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  value={participantsCount}
                  onChange={(e) => handleDriversCountChange(parseInt(e.target.value) || 1)}
                  className="w-full p-2.5 text-sm bg-neutral-50 text-[#15151E] border border-neutral-300 rounded-lg focus:outline-none focus:border-[#E10600]"
                  required
                />
              </div>
            </div>

            {/* Time Slots Grid */}
            <div>
              <label className="text-xs font-telemetry uppercase tracking-wider font-bold text-neutral-700 block mb-2">
                Available Track Slots (Operating Hours 11:00 AM – 10:00 PM)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {availableSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={`py-2 text-xs font-telemetry font-bold rounded-lg border transition-colors cursor-pointer ${
                      timeSlot === slot
                        ? 'bg-[#E10600] text-white border-[#E10600]'
                        : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-telemetry uppercase text-neutral-500 hover:text-neutral-800"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-3 bg-[#E10600] hover:bg-[#B00000] text-white font-racing text-lg font-bold italic uppercase rounded shadow transition-all cursor-pointer"
              >
                Enter Driver Details →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Drivers, Contact & Safety Waiver */}
        {step === 3 && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <h3 className="font-display text-3xl font-black uppercase italic text-[#15151E]">
              Drivers & Safety Acknowledgment
            </h3>

            {/* Driver names */}
            <div>
              <label className="text-xs font-telemetry uppercase tracking-wider font-bold text-neutral-700 block mb-2">
                Driver Roster ({participantsCount} {participantsCount === 1 ? 'Driver' : 'Drivers'}):
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-1">
                {Array.from({ length: participantsCount }).map((_, idx) => (
                  <input
                    key={idx}
                    type="text"
                    placeholder={`Driver ${idx + 1} Full Name`}
                    value={driverNames[idx] || ''}
                    onChange={(e) => handleDriverNameChange(idx, e.target.value)}
                    required
                    className="p-2 text-xs bg-neutral-50 text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                  />
                ))}
              </div>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                  Primary Contact Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sumanth Charan"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-50 text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                />
              </div>

              <div>
                <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                  Phone Number (+91)
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 9845012345"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-50 text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                />
              </div>

              <div>
                <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                  Confirmation Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@domain.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-50 text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                />
              </div>
            </div>

            {/* Safety Confirmation Checkbox */}
            <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-neutral-700 select-none">
                <input
                  type="checkbox"
                  checked={agreedToSafety}
                  onChange={(e) => {
                    setAgreedToSafety(e.target.checked);
                    if (e.target.checked) setSafetyError('');
                  }}
                  className="mt-0.5 text-[#E10600] focus:ring-[#E10600] w-4 h-4 cursor-pointer"
                />
                <span>
                  I confirm all participants meet height/age rules ({currentKart.minHeight}), wear enclosed footwear, have no prohibited loose garments, are not under the influence, and agree to the track safety briefing.
                </span>
              </label>
              {safetyError && (
                <p className="mt-2 text-xs font-bold text-[#E10600]">{safetyError}</p>
              )}
            </div>

            <div className="pt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-xs font-telemetry uppercase text-neutral-500 hover:text-neutral-800 cursor-pointer"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="px-8 py-3.5 bg-[#E10600] hover:bg-[#B00000] text-white font-display text-lg font-black italic uppercase rounded transition-all cursor-pointer"
              >
                CONFIRM RACE RESERVATION
              </button>
            </div>
          </form>
        )}

        {/* Step 4: Personalized Racing Pit Pass / Ticket Confirmation */}
        {step === 4 && confirmedBooking && (
          <div className="space-y-6 text-center">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div>
              <span className="font-telemetry text-xs font-bold text-[#E10600] uppercase tracking-widest">
                RACE RESERVATION CONFIRMED
              </span>
              <h3 className="font-display text-3xl sm:text-4xl font-black uppercase italic text-[#15151E] mt-1">
                You're on the Grid!
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Your pit pass has been reserved. Please arrive 15 minutes before your slot for safety briefing and helmet fitting.
              </p>
            </div>

            {/* Pit Pass Ticket Card */}
            <div className="max-w-md mx-auto bg-neutral-900 text-white rounded-2xl overflow-hidden border-2 border-neutral-700 shadow-2xl text-left">
              {/* Ticket Top Ribbon */}
              <div className="bg-[#E10600] px-4 py-2 flex items-center justify-between text-xs font-racing font-bold uppercase italic tracking-wider">
                <span>KART 2 CAFÉ — OFFICIAL PIT PASS</span>
                <span>{confirmedBooking.referenceNumber}</span>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-telemetry text-neutral-400 uppercase block">Machine</span>
                    <span className="font-racing text-xl font-bold uppercase text-white block">
                      {currentKart.name}
                    </span>
                    <span className="text-xs text-neutral-300 font-telemetry">
                      {confirmedBooking.packageName}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-telemetry text-neutral-400 uppercase block">Grid Time</span>
                    <span className="font-telemetry font-bold text-lg text-[#E10600] block">
                      {confirmedBooking.timeSlot}
                    </span>
                    <span className="text-xs text-neutral-300 font-telemetry">
                      {confirmedBooking.date}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-neutral-800 grid grid-cols-2 gap-2 text-xs font-telemetry">
                  <div>
                    <span className="text-neutral-500 uppercase block text-[10px]">Lead Driver</span>
                    <span className="text-white font-semibold">{confirmedBooking.customerName}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 uppercase block text-[10px]">Drivers Count</span>
                    <span className="text-white font-semibold">{confirmedBooking.participantsCount} Driver(s)</span>
                  </div>
                </div>

                {/* Simulated Opaque QR Verification Token */}
                <div className="pt-3 border-t border-neutral-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white p-1 rounded flex items-center justify-center text-black">
                      <QrCode className="w-10 h-10" />
                    </div>
                    <div>
                      <span className="text-[10px] font-telemetry text-neutral-400 block uppercase">
                        Trackside Verification Token
                      </span>
                      <span className="font-mono text-xs text-neutral-200">
                        HASH:{confirmedBooking.referenceNumber}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => window.print()}
                    className="p-2 text-neutral-400 hover:text-white transition-colors"
                    title="Print Pit Pass"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="px-8 py-3 bg-[#111111] hover:bg-[#222222] text-white font-racing text-lg font-bold uppercase rounded shadow transition-all cursor-pointer"
            >
              Done & Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
