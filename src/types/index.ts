export type RoutePath =
  | '/'
  | '/about'
  | '/karting'
  | '/karting/raptor'
  | '/karting/kid'
  | '/karting/twin'
  | '/track'
  | '/gaming'
  | '/gaming/snooker'
  | '/cafe'
  | '/menu'
  | '/events'
  | '/gallery'
  | '/booking'
  | '/reservations'
  | '/contact'
  | '/faq'
  | '/privacy'
  | '/terms'
  | '/race-game'
  | '/leaderboard'
  | '/admin'
  | '/admin/bookings'
  | '/admin/reservations'
  | '/admin/menu'
  | '/admin/events'
  | '/admin/settings';

export type KartCategory = 'raptor' | 'kid' | 'twin';

export interface KartSpec {
  id: KartCategory;
  name: string;
  categoryTag: string;
  tagline: string;
  engineOutput: string; // e.g. "7 BHP", "6 BHP"
  capacity: string; // "Solo Kart", "Junior Solo", "Twin Tandem (Adult + Child)"
  minHeight: string; // "4.5 ft", "4.0 - 4.5 ft", etc.
  ageGroup: string; // "Ages 13+", "Ages 6 - 12", etc.
  description: string;
  image: string;
  specs: {
    power: string;
    chassis: string;
    brakes: string;
    tires: string;
    safetyHarness: string;
    maxWeight?: string;
  };
  eligibilityRules: string[];
}

export interface TrackSector {
  id: number;
  name: string;
  distance: string;
  type: 'straight' | 'hairpin' | 'chicane' | 'sweeper';
  speedRecommendation: string;
  description: string;
}

export interface RaceBooking {
  id: string;
  referenceNumber: string; // e.g. "K2C-RACE-7821"
  kartCategory: KartCategory;
  packageName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // "11:30 AM", etc.
  participantsCount: number;
  driverNames: string[];
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  notes?: string;
  agreedToSafety: boolean;
  status: 'Pending Approval' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface TableReservation {
  id: string;
  referenceNumber: string; // e.g. "K2C-TBL-4912"
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  date: string;
  timeSlot: string;
  guestsCount: number;
  tableArea: 'Trackside View' | 'Lounge Arena' | 'Family Pit Booth' | 'Outdoor Terrace';
  specialRequests?: string;
  status: 'Pending' | 'Confirmed' | 'Seated' | 'Cancelled';
  createdAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Starters' | 'Burgers' | 'Pizzas' | 'Mains' | 'Beverages' | 'Desserts';
  description: string;
  isVeg: boolean;
  priceInr?: number; // Configurable, or inquiry
  isAvailable: boolean;
  spicyLevel?: 0 | 1 | 2 | 3;
  popular?: boolean;
}

export interface EventEnquiry {
  id: string;
  eventType: 'Corporate Team Outing' | 'Birthday Celebration' | 'Engagement Party' | 'Family Gathering' | 'Friends Grand Prix';
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  preferredDate: string;
  guestsCount: number;
  kartingRequired: boolean;
  diningRequired: boolean;
  additionalRequirements: string;
  status: 'New' | 'Contacted' | 'Quoted' | 'Booked';
  createdAt: string;
}

export interface VlogItem {
  id: string;
  creatorName: string;
  title: string;
  thumbnail: string;
  videoUrl: string;
  highlight: string;
}

export interface LeaderboardEntry {
  id: string;
  driverName: string;
  lapTime: string; // e.g. "00:32.418"
  kartCategory: KartCategory;
  date: string;
  rank: number;
  isVerified: boolean;
}

export interface BusinessSettings {
  trackStatus: 'OPEN - DRY TRACK' | 'CLOSED - WET TRACK' | 'MAINTENANCE';
  trackStatusNote: string;
  operatingHours: string;
  phone: string;
  email: string;
  address: string;
  announcement?: string;
}
