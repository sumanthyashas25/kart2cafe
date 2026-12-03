import {
  RaceBooking,
  TableReservation,
  MenuItem,
  LeaderboardEntry,
  BusinessSettings,
  EventEnquiry
} from '../types';
import {
  INITIAL_BOOKINGS,
  INITIAL_RESERVATIONS,
  INITIAL_MENU,
  INITIAL_LEADERBOARD,
  INITIAL_SETTINGS
} from '../data/initialData';

const STORAGE_KEYS = {
  BOOKINGS: 'k2c_race_bookings_v1',
  RESERVATIONS: 'k2c_table_reservations_v1',
  MENU: 'k2c_digital_menu_v1',
  LEADERBOARD: 'k2c_leaderboard_v1',
  SETTINGS: 'k2c_business_settings_v1',
  EVENTS: 'k2c_event_enquiries_v1',
  PRELOADER_SEEN: 'k2c_starting_lights_seen_session'
};

export const getStoredBookings = (): RaceBooking[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    return raw ? JSON.parse(raw) : INITIAL_BOOKINGS;
  } catch {
    return INITIAL_BOOKINGS;
  }
};

export const saveBooking = (booking: RaceBooking): RaceBooking => {
  const current = getStoredBookings();
  const updated = [booking, ...current];
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save booking', e);
  }
  return booking;
};

export const updateBookingStatus = (id: string, status: RaceBooking['status']): RaceBooking[] => {
  const current = getStoredBookings();
  const updated = current.map(b => b.id === id ? { ...b, status } : b);
  try {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
  } catch (e) {
    console.error(e);
  }
  return updated;
};

export const getStoredReservations = (): TableReservation[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RESERVATIONS);
    return raw ? JSON.parse(raw) : INITIAL_RESERVATIONS;
  } catch {
    return INITIAL_RESERVATIONS;
  }
};

export const saveReservation = (res: TableReservation): TableReservation => {
  const current = getStoredReservations();
  const updated = [res, ...current];
  try {
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));
  } catch (e) {
    console.error(e);
  }
  return res;
};

export const updateReservationStatus = (id: string, status: TableReservation['status']): TableReservation[] => {
  const current = getStoredReservations();
  const updated = current.map(r => r.id === id ? { ...r, status } : r);
  try {
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));
  } catch (e) {
    console.error(e);
  }
  return updated;
};

export const getStoredMenu = (): MenuItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MENU);
    return raw ? JSON.parse(raw) : INITIAL_MENU;
  } catch {
    return INITIAL_MENU;
  }
};

export const saveMenu = (menu: MenuItem[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menu));
  } catch (e) {
    console.error(e);
  }
};

export const getStoredSettings = (): BusinessSettings => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw ? JSON.parse(raw) : INITIAL_SETTINGS;
  } catch {
    return INITIAL_SETTINGS;
  }
};

export const saveSettings = (settings: BusinessSettings): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error(e);
  }
};

export const getStoredLeaderboard = (): LeaderboardEntry[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LEADERBOARD);
    return raw ? JSON.parse(raw) : INITIAL_LEADERBOARD;
  } catch {
    return INITIAL_LEADERBOARD;
  }
};

export const saveLeaderboardEntry = (entry: LeaderboardEntry): LeaderboardEntry[] => {
  const current = getStoredLeaderboard();
  const updated = [...current, entry].sort((a, b) => a.lapTime.localeCompare(b.lapTime));
  const ranked = updated.map((item, idx) => ({ ...item, rank: idx + 1 }));
  try {
    localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(ranked));
  } catch (e) {
    console.error(e);
  }
  return ranked;
};

export const getStoredEventEnquiries = (): EventEnquiry[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EVENTS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveEventEnquiry = (enquiry: EventEnquiry): EventEnquiry => {
  const current = getStoredEventEnquiries();
  const updated = [enquiry, ...current];
  try {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(updated));
  } catch (e) {
    console.error(e);
  }
  return enquiry;
};

export const hasSeenStartingLights = (): boolean => {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.PRELOADER_SEEN) === 'true';
  } catch {
    return false;
  }
};

export const setSeenStartingLights = (): void => {
  try {
    sessionStorage.setItem(STORAGE_KEYS.PRELOADER_SEEN, 'true');
  } catch {
    // ignore
  }
};

/**
 * Web Audio API synthesized kart engine rev sound
 * Clean, self-contained, no external mp3 dependencies
 */
let audioCtx: AudioContext | null = null;

export const playKartEngineRev = (intensity: 'idle' | 'rev' | 'pass' = 'rev'): void => {
  try {
    if (typeof window === 'undefined') return;
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);

    if (intensity === 'rev') {
      osc1.frequency.setValueAtTime(90, now);
      osc1.frequency.exponentialRampToValueAtTime(320, now + 0.3);
      osc1.frequency.exponentialRampToValueAtTime(140, now + 0.9);

      osc2.frequency.setValueAtTime(45, now);
      osc2.frequency.exponentialRampToValueAtTime(160, now + 0.3);
      osc2.frequency.exponentialRampToValueAtTime(70, now + 0.9);

      gainNode.gain.setValueAtTime(0.01, now);
      gainNode.gain.linearRampToValueAtTime(0.18, now + 0.15);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.0);
      osc2.stop(now + 1.0);
    } else {
      // gentle short click / beep
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(440, now);
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.1);
      gainNode.gain.setValueAtTime(0.08, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc1.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc1.start(now);
      osc1.stop(now + 0.15);
    }
  } catch (err) {
    console.debug('Audio sound failed or restricted', err);
  }
};
