import React, { useState } from 'react';
import { TableReservation } from '../../types';
import { saveReservation } from '../../lib/storage';
import { Utensils, Calendar, Clock, Users, CheckCircle2, X } from 'lucide-react';

interface TableReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TableReservationModal: React.FC<TableReservationModalProps> = ({
  isOpen,
  onClose
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [date, setDate] = useState('2026-12-05');
  const [timeSlot, setTimeSlot] = useState('06:00 PM');
  const [guestsCount, setGuestsCount] = useState<number>(4);
  const [tableArea, setTableArea] = useState<TableReservation['tableArea']>('Trackside View');
  const [specialRequests, setSpecialRequests] = useState('');
  const [confirmed, setConfirmed] = useState<TableReservation | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const refNum = `K2C-TBL-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRes: TableReservation = {
      id: `tbl-${Date.now()}`,
      referenceNumber: refNum,
      customerName,
      customerPhone,
      customerEmail,
      date,
      timeSlot,
      guestsCount,
      tableArea,
      specialRequests,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    saveReservation(newRes);
    setConfirmed(newRes);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/80 p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white text-[#15151E] f1-card-frame max-w-lg w-full p-5 sm:p-8 shadow-2xl relative my-4 sm:my-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-800 p-1 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {!confirmed ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Utensils className="w-4 h-4 text-[#E10600]" />
                <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                  THE PIT STOP CAFÉ DINING
                </span>
              </div>
              <h3 className="font-display text-3xl font-black uppercase italic text-[#15151E]">
                Reserve Your Table
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Operating daily from 11:00 AM – 10:00 PM (Asia/Kolkata timezone).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-50 text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                />
              </div>

              <div>
                <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                  Phone (+91)
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 9845000000"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-50 text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-2">
              <div>
                <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-50 text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                />
              </div>

              <div>
                <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                  Time Slot
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full p-2 text-xs bg-neutral-50 text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                >
                  <option>12:00 PM</option>
                  <option>01:30 PM</option>
                  <option>03:00 PM</option>
                  <option>05:00 PM</option>
                  <option>06:00 PM</option>
                  <option>07:30 PM</option>
                  <option>08:30 PM</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                  Guests
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(parseInt(e.target.value) || 1)}
                  className="w-full p-2 text-xs bg-neutral-50 text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                />
              </div>
            </div>

            {/* Table Area Choice */}
            <div>
              <label className="text-xs font-telemetry uppercase tracking-wider font-bold text-neutral-700 block mb-1.5">
                Table Location Preference
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['Trackside View', 'Lounge Arena', 'Family Pit Booth', 'Outdoor Terrace'] as const).map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setTableArea(area)}
                    className={`p-2 text-xs font-telemetry font-bold rounded-lg border text-left transition-colors cursor-pointer ${
                      tableArea === area
                        ? 'border-[#E10600] bg-red-50 text-[#E10600]'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-telemetry uppercase text-neutral-600 block mb-1">
                Special Requests or Dietary Notes (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Birthday cake arrangement, window view near finish line, Jain dietary options..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full p-2 text-xs bg-neutral-50 text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3.5 bg-[#E10600] hover:bg-[#B00000] text-white font-display text-lg font-bold italic uppercase rounded transition-all cursor-pointer"
              >
                CONFIRM TABLE RESERVATION
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center space-y-5">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div>
              <span className="font-telemetry text-xs font-bold text-[#E10600] uppercase tracking-widest">
                RESERVATION CONFIRMED
              </span>
              <h3 className="font-display text-3xl font-black uppercase italic text-[#15151E] mt-1">
                Table Reserved at The Pit Stop!
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Reservation Reference: <strong className="text-[#15151E] font-mono">{confirmed.referenceNumber}</strong>
              </p>
            </div>

            <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 text-left text-xs font-telemetry space-y-1.5">
              <div className="flex justify-between">
                <span className="text-neutral-500">Guest Name:</span>
                <span className="font-bold text-[#15151E]">{confirmed.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Party Size:</span>
                <span className="font-bold text-[#15151E]">{confirmed.guestsCount} Guests</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Date & Slot:</span>
                <span className="font-bold text-[#15151E]">{confirmed.date} at {confirmed.timeSlot}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Section:</span>
                <span className="font-bold text-[#E10600]">{confirmed.tableArea}</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-[#15151E] text-white font-display uppercase tracking-wider text-sm rounded cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
