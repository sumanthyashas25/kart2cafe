import React, { useState } from 'react';
import {
  RaceBooking,
  TableReservation,
  MenuItem,
  LeaderboardEntry,
  BusinessSettings,
  EventEnquiry,
  RoutePath,
  KartCategory
} from '../../types';
import {
  getStoredBookings,
  updateBookingStatus,
  getStoredReservations,
  updateReservationStatus,
  getStoredMenu,
  saveMenu,
  getStoredSettings,
  saveSettings,
  getStoredLeaderboard,
  saveLeaderboardEntry,
  getStoredEventEnquiries
} from '../../lib/storage';
import {
  LayoutDashboard,
  Calendar,
  Utensils,
  Trophy,
  AlertTriangle,
  Download,
  CheckCircle2,
  XCircle,
  CloudRain,
  Sun,
  Shield,
  ArrowLeft,
  Users
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigateHome: () => void;
  onRefreshTrackStatus: (status: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onNavigateHome,
  onRefreshTrackStatus
}) => {
  const [activeTab, setActiveTab] = useState<'bookings' | 'reservations' | 'track' | 'menu' | 'events' | 'leaderboard'>('bookings');
  const [bookings, setBookings] = useState<RaceBooking[]>(() => getStoredBookings());
  const [reservations, setReservations] = useState<TableReservation[]>(() => getStoredReservations());
  const [menu, setMenu] = useState<MenuItem[]>(() => getStoredMenu());
  const [settings, setSettings] = useState<BusinessSettings>(() => getStoredSettings());
  const [events, setEvents] = useState<EventEnquiry[]>(() => getStoredEventEnquiries());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => getStoredLeaderboard());

  // New lap record form state
  const [newDriver, setNewDriver] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newCategory, setNewCategory] = useState<'raptor' | 'kid' | 'twin'>('raptor');

  const handleUpdateBooking = (id: string, status: RaceBooking['status']) => {
    const updated = updateBookingStatus(id, status);
    setBookings(updated);
  };

  const handleUpdateReservation = (id: string, status: TableReservation['status']) => {
    const updated = updateReservationStatus(id, status);
    setReservations(updated);
  };

  const handleToggleTrackStatus = (newStatus: BusinessSettings['trackStatus']) => {
    const updated = {
      ...settings,
      trackStatus: newStatus,
      trackStatusNote: newStatus === 'CLOSED - WET TRACK'
        ? 'Track surface damp/wet due to rainfall. Sessions temporarily suspended for driver safety.'
        : 'Track surface is 100% dry and optimal for competition traction.'
    };
    saveSettings(updated);
    setSettings(updated);
    onRefreshTrackStatus(newStatus);
  };

  const handleToggleMenuAvailability = (id: string) => {
    const updated = menu.map((m) => (m.id === id ? { ...m, isAvailable: !m.isAvailable } : m));
    saveMenu(updated);
    setMenu(updated);
  };

  const handleAddLapTime = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDriver || !newTime) return;
    const entry: LeaderboardEntry = {
      id: `lap-${Date.now()}`,
      driverName: newDriver,
      lapTime: newTime,
      kartCategory: newCategory,
      date: new Date().toISOString().split('T')[0],
      rank: 0,
      isVerified: true
    };
    const updated = saveLeaderboardEntry(entry);
    setLeaderboard(updated);
    setNewDriver('');
    setNewTime('');
  };

  const exportBookingsCSV = () => {
    const headers = ['Reference', 'Lead Customer', 'Phone', 'Date', 'Time Slot', 'Machine', 'Drivers Count', 'Status'];
    const rows = bookings.map(b => [
      b.referenceNumber,
      `"${b.customerName}"`,
      b.customerPhone,
      b.date,
      b.timeSlot,
      b.kartCategory.toUpperCase(),
      b.participantsCount,
      b.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `kart2cafe_race_bookings_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-white">
      {/* Admin Top Header */}
      <header className="bg-[#15151E] text-white px-6 py-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-4">
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-1.5 text-xs font-telemetry uppercase text-neutral-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#E10600]" />
            <span>Return to Site</span>
          </button>
          <span className="text-neutral-700">|</span>
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/image_26688276.png"
              alt="KART 2 CAFÉ Logo"
              className="w-8 h-8 rounded-full object-cover border border-white/20"
            />
            <span className="font-display text-xl font-black uppercase italic tracking-wider text-white">
              STAFF PIT WALL <span className="text-[#E10600]">CONSOLE</span>
            </span>
          </div>
        </div>

        {/* Live track indicator & switch */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-[#0B0B0F] px-3 py-1.5 rounded border border-white/15 text-xs font-telemetry">
            <span className={`w-2 h-2 rounded-full ${settings.trackStatus.includes('OPEN') ? 'bg-emerald-500' : 'bg-[#E10600]'}`} />
            <span className="font-bold text-white uppercase tracking-wider">{settings.trackStatus}</span>
          </div>

          <button
            onClick={exportBookingsCSV}
            className="px-4 py-2 bg-[#E10600] hover:bg-[#B00000] text-white font-display uppercase tracking-wider text-xs font-bold rounded transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 bg-[#15151E] p-2 rounded border border-white/10">
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-4 py-2 font-display uppercase tracking-wider text-sm font-bold rounded transition-colors cursor-pointer ${
              activeTab === 'bookings' ? 'bg-[#E10600] text-white' : 'text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Race Grid Bookings ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('reservations')}
            className={`px-4 py-2 font-display uppercase tracking-wider text-sm font-bold rounded transition-colors cursor-pointer ${
              activeTab === 'reservations' ? 'bg-[#E10600] text-white' : 'text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Café Table Reservations ({reservations.length})
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`px-4 py-2 font-display uppercase tracking-wider text-sm font-bold rounded transition-colors cursor-pointer ${
              activeTab === 'track' ? 'bg-[#E10600] text-white' : 'text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Track Status & Weather Safety
          </button>
          <button
            onClick={() => setActiveTab('menu')}
            className={`px-4 py-2 font-display uppercase tracking-wider text-sm font-bold rounded transition-colors cursor-pointer ${
              activeTab === 'menu' ? 'bg-[#E10600] text-white' : 'text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Digital Menu Stock ({menu.length})
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`px-4 py-2 font-display uppercase tracking-wider text-sm font-bold rounded transition-colors cursor-pointer ${
              activeTab === 'events' ? 'bg-[#E10600] text-white' : 'text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Group & Event Enquiries ({events.length})
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`px-4 py-2 font-display uppercase tracking-wider text-sm font-bold rounded transition-colors cursor-pointer ${
              activeTab === 'leaderboard' ? 'bg-[#E10600] text-white' : 'text-neutral-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Transponder Leaderboard
          </button>
        </div>

        {/* Tab 1: Race Grid Bookings */}
        {activeTab === 'bookings' && (
          <div className="bg-white text-[#15151E] f1-card-frame shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h3 className="font-display text-2xl font-black uppercase italic text-[#15151E]">
                  Confirmed Race Grid Slots
                </h3>
                <span className="text-xs text-neutral-500 font-telemetry">
                  Manage driver arrival, status updates and pit lane check-ins.
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-telemetry text-xs">
                <thead className="bg-[#F8F9FA] border-b border-neutral-200 text-neutral-500 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4 font-bold">Ref No.</th>
                    <th className="py-3 px-4 font-bold">Lead Driver</th>
                    <th className="py-3 px-4 font-bold">Contact</th>
                    <th className="py-3 px-4 font-bold">Machine</th>
                    <th className="py-3 px-4 font-bold">Schedule</th>
                    <th className="py-3 px-4 font-bold">Drivers</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                    <th className="py-3 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-neutral-50/60">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#E10600]">
                        {b.referenceNumber}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#111111]">
                        {b.customerName}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-600">
                        {b.customerPhone}
                      </td>
                      <td className="py-3.5 px-4 uppercase font-bold">
                        {b.kartCategory}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-[#111111] block">{b.timeSlot}</span>
                        <span className="text-neutral-500 block">{b.date}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        {b.participantsCount} Driver(s)
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          b.status === 'Confirmed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : b.status === 'Completed'
                            ? 'bg-neutral-100 text-neutral-700'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleUpdateBooking(b.id, 'Confirmed')}
                            className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                            title="Confirm Entry"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleUpdateBooking(b.id, 'Completed')}
                            className="px-2 py-0.5 text-[10px] bg-neutral-100 hover:bg-neutral-200 rounded font-semibold"
                          >
                            Completed
                          </button>
                          <button
                            onClick={() => handleUpdateBooking(b.id, 'Cancelled')}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title="Cancel Entry"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Café Table Reservations */}
        {activeTab === 'reservations' && (
          <div className="bg-white text-[#15151E] f1-card-frame shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-neutral-200">
              <h3 className="font-display text-2xl font-black uppercase italic text-[#15151E]">
                Pit Stop Café Dining Reservations
              </h3>
              <span className="text-xs text-neutral-500 font-telemetry">
                Operating Hours: 11:00 AM – 10:00 PM (Asia/Kolkata).
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-telemetry text-xs">
                <thead className="bg-[#F8F9FA] border-b border-neutral-200 text-neutral-500 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4 font-bold">Ref No.</th>
                    <th className="py-3 px-4 font-bold">Guest Name</th>
                    <th className="py-3 px-4 font-bold">Phone</th>
                    <th className="py-3 px-4 font-bold">Date & Time</th>
                    <th className="py-3 px-4 font-bold">Party Size</th>
                    <th className="py-3 px-4 font-bold">Table Area</th>
                    <th className="py-3 px-4 font-bold">Status</th>
                    <th className="py-3 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {reservations.map((r) => (
                    <tr key={r.id} className="hover:bg-neutral-50/60">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#E10600]">
                        {r.referenceNumber}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#111111]">
                        {r.customerName}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-600">
                        {r.customerPhone}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-[#111111]">{r.timeSlot}</span>
                        <span className="text-neutral-500 block">{r.date}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        {r.guestsCount} Guests
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#111111]">
                        {r.tableArea}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          r.status === 'Confirmed' || r.status === 'Seated'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-neutral-100 text-neutral-700'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleUpdateReservation(r.id, 'Seated')}
                            className="px-2 py-0.5 text-[10px] bg-emerald-100 text-emerald-800 hover:bg-emerald-200 rounded font-semibold"
                          >
                            Seated
                          </button>
                          <button
                            onClick={() => handleUpdateReservation(r.id, 'Cancelled')}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Track Status & Weather Control */}
        {activeTab === 'track' && (
          <div className="bg-white text-[#15151E] f1-card-frame shadow-2xl p-6 space-y-6">
            <div>
              <h3 className="font-display text-2xl font-black uppercase italic text-[#15151E]">
                Track Safety & Surface Control
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Official safety policy prohibits karting on wet asphalt. Toggle track status below to update public alerts immediately across the application.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                onClick={() => handleToggleTrackStatus('OPEN - DRY TRACK')}
                className={`p-5 rounded-xl border text-left transition-all cursor-pointer ${
                  settings.trackStatus === 'OPEN - DRY TRACK'
                    ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/30'
                    : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <Sun className="w-6 h-6 text-emerald-600 mb-2" />
                <span className="font-display text-xl font-bold uppercase text-emerald-950 block">
                  OPEN — DRY TRACK
                </span>
                <span className="text-xs text-neutral-600 block mt-1">
                  Optimal grip, warm asphalt, all junior & pro sessions active.
                </span>
              </button>

              <button
                onClick={() => handleToggleTrackStatus('CLOSED - WET TRACK')}
                className={`p-5 rounded-xl border text-left transition-all cursor-pointer ${
                  settings.trackStatus === 'CLOSED - WET TRACK'
                    ? 'border-red-500 bg-red-50/60 ring-2 ring-red-500/30'
                    : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <CloudRain className="w-6 h-6 text-red-600 mb-2" />
                <span className="font-display text-xl font-bold uppercase text-red-950 block">
                  CLOSED — WET TRACK
                </span>
                <span className="text-xs text-neutral-600 block mt-1">
                  Rain delay protocol active. Track sessions paused; café & snooker remain open.
                </span>
              </button>

              <button
                onClick={() => handleToggleTrackStatus('MAINTENANCE')}
                className={`p-5 rounded-xl border text-left transition-all cursor-pointer ${
                  settings.trackStatus === 'MAINTENANCE'
                    ? 'border-amber-500 bg-amber-50/60 ring-2 ring-amber-500/30'
                    : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <AlertTriangle className="w-6 h-6 text-amber-600 mb-2" />
                <span className="font-display text-xl font-bold uppercase text-amber-950 block">
                  CIRCUIT MAINTENANCE
                </span>
                <span className="text-xs text-neutral-600 block mt-1">
                  Scheduled barrier inspection or timing sensor calibration.
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 4: Digital Menu Management */}
        {activeTab === 'menu' && (
          <div className="bg-white text-[#15151E] f1-card-frame shadow-2xl p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-neutral-200">
              <div>
                <h3 className="font-display text-2xl font-black uppercase italic text-[#15151E]">
                  Pit Stop Food & Drink Availability
                </h3>
                <span className="text-xs text-neutral-500">
                  Toggle items in-stock / out-of-stock instantly for visitors.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {menu.map((dish) => (
                <div
                  key={dish.id}
                  className="p-4 rounded-xl border border-neutral-200 flex items-center justify-between bg-neutral-50"
                >
                  <div>
                    <span className="text-[10px] font-telemetry uppercase text-neutral-500 block">
                      {dish.category} · ₹{dish.priceInr}
                    </span>
                    <span className="font-display text-base font-bold text-[#15151E] block mt-0.5">
                      {dish.name}
                    </span>
                  </div>

                  <button
                    onClick={() => handleToggleMenuAvailability(dish.id)}
                    className={`px-3 py-1 text-xs font-telemetry font-bold rounded uppercase cursor-pointer ${
                      dish.isAvailable
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {dish.isAvailable ? 'In Stock' : 'Out of Stock'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Event Enquiries */}
        {activeTab === 'events' && (
          <div className="bg-white text-[#15151E] f1-card-frame shadow-2xl p-6">
            <h3 className="font-display text-2xl font-black uppercase italic text-[#15151E] mb-4">
              Custom Group & Celebration Inquiries
            </h3>
            {events.length === 0 ? (
              <p className="text-xs text-neutral-500">No new event inquiries received yet.</p>
            ) : (
              <div className="space-y-3">
                {events.map((ev) => (
                  <div key={ev.id} className="p-4 rounded-xl border border-neutral-200 bg-[#F8F9FA] text-xs font-telemetry space-y-1">
                    <div className="flex justify-between font-bold text-sm text-[#15151E]">
                      <span>{ev.eventType} — {ev.guestsCount} Guests</span>
                      <span className="text-[#E10600]">{ev.preferredDate}</span>
                    </div>
                    <div className="text-neutral-600">
                      Contact: <strong>{ev.customerName}</strong> ({ev.customerPhone} / {ev.customerEmail})
                    </div>
                    {ev.additionalRequirements && (
                      <p className="text-neutral-500 italic">Notes: {ev.additionalRequirements}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Transponder Leaderboard Entry */}
        {activeTab === 'leaderboard' && (
          <div className="bg-white text-[#15151E] f1-card-frame shadow-2xl p-6 space-y-6">
            <div>
              <h3 className="font-display text-2xl font-black uppercase italic text-[#15151E]">
                Record Official Optical Transponder Lap
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Only verified lap records supplied by the business track marshals timing sensor may be logged.
              </p>
            </div>

            <form onSubmit={handleAddLapTime} className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-neutral-50 p-4 rounded-xl border border-neutral-200">
              <div>
                <label className="text-[10px] font-telemetry uppercase text-neutral-500 block mb-1">
                  Driver Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sumanth Charan"
                  value={newDriver}
                  onChange={(e) => setNewDriver(e.target.value)}
                  className="w-full p-2 text-xs bg-white text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                />
              </div>

              <div>
                <label className="text-[10px] font-telemetry uppercase text-neutral-500 block mb-1">
                  Lap Time (mm:ss.ms)
                </label>
                <input
                  type="text"
                  required
                  placeholder="00:30.450"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full p-2 text-xs bg-white text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                />
              </div>

              <div>
                <label className="text-[10px] font-telemetry uppercase text-neutral-500 block mb-1">
                  Kart Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as KartCategory)}
                  className="w-full p-2 text-xs bg-white text-[#15151E] border border-neutral-300 rounded focus:outline-none focus:border-[#E10600]"
                >
                  <option value="raptor">Raptor Solo (7 BHP)</option>
                  <option value="kid">Kid Junior (6 BHP)</option>
                  <option value="twin">Twin Tandem (7 BHP)</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 bg-[#E10600] hover:bg-[#B00000] text-white font-display uppercase tracking-wider text-sm font-bold rounded transition-colors cursor-pointer"
                >
                  + Add Verified Time
                </button>
              </div>
            </form>

            <div className="space-y-2 pt-2">
              <span className="text-xs font-telemetry uppercase font-bold text-neutral-700 block">
                Current Transponder Records ({leaderboard.length}):
              </span>
              {leaderboard.map((lb) => (
                <div key={lb.id} className="p-3 bg-neutral-50 rounded-lg flex items-center justify-between text-xs font-telemetry">
                  <div>
                    <span className="font-bold text-[#111111]">{lb.driverName}</span>
                    <span className="text-neutral-500 ml-2">({lb.kartCategory.toUpperCase()})</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono font-bold text-[#E10600]">{lb.lapTime}</span>
                    <span className="text-neutral-400">{lb.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
