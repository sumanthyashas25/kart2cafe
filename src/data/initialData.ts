import {
  KartSpec,
  MenuItem,
  VlogItem,
  LeaderboardEntry,
  BusinessSettings,
  RaceBooking,
  TableReservation
} from '../types';

export const KARTS_DATA: KartSpec[] = [
  {
    id: 'raptor',
    name: 'RAPTOR KART',
    categoryTag: 'ADULT PRO SOLO',
    tagline: 'BUILT FOR THE CHALLENGE.',
    engineOutput: '7 BHP',
    capacity: 'Solo Kart',
    minHeight: '4.5 Feet',
    ageGroup: 'Ages 13 and above',
    description: 'Engineered for adrenaline seekers looking for responsive steering, rapid cornering, and instant acceleration across the 500m circuit.',
    image: '/src/assets/images/kart_raptor_solo_1796279913451.jpg',
    specs: {
      power: '7 BHP 4-Stroke Engine',
      chassis: 'Tubular Steel Motorsport Frame',
      brakes: 'Hydraulic Disc Braking System',
      tires: 'High-Grip Competition Slicks',
      safetyHarness: 'Molded Racing Seat with Side Impact Padding',
      maxWeight: 'Up to 110 kg'
    },
    eligibilityRules: [
      'Minimum rider height: 4.5 feet (137 cm)',
      'Recommended for drivers aged 13 years and older',
      'Enclosed footwear strictly required (no sandals or heels)',
      'Complimentary sanitized racing helmet and hair net provided'
    ]
  },
  {
    id: 'kid',
    name: 'KID KART',
    categoryTag: 'JUNIOR RACING',
    tagline: 'SMALL RACERS. BIG THRILLS.',
    engineOutput: '6 BHP',
    capacity: 'Junior Solo',
    minHeight: '4.0 – 4.5 Feet',
    ageGroup: 'Ages 6 to 12',
    description: 'Purpose-built for younger drivers to develop motorsport skills in a strictly controlled, high-safety environment with tailored pedal reach.',
    image: '/src/assets/images/kart_kid_junior_1796279912919.jpg',
    specs: {
      power: '6 BHP Tuned Safe Engine',
      chassis: 'Surround Impact-Absorbing Polyethylene Bumpers',
      brakes: 'Precision Cable-Actuated Disc System',
      tires: 'Optimized Grip Safety Slicks',
      safetyHarness: 'Ergonomic Bucket Seat with 3-Point Belt',
      maxWeight: 'Up to 55 kg'
    },
    eligibilityRules: [
      'Designed exclusively for heights between 4.0 and 4.5 feet',
      'Eligible age bracket: 6 to 12 years old',
      'Mandatory pre-race safety briefing with parent or guardian present',
      'Track marshals actively monitor all junior track sessions'
    ]
  },
  {
    id: 'twin',
    name: 'TWIN KART',
    categoryTag: 'DUAL TANDEM',
    tagline: 'DOUBLE THE EXPERIENCE.',
    engineOutput: '7 BHP',
    capacity: 'Adult + Child Tandem',
    minHeight: 'Adult: > 5 ft | Child: 3 – 4 ft',
    ageGroup: 'Adult (18+) & Child',
    description: 'Share the rush of the track together. An adult pilot controls throttle and braking while the young co-pilot enjoys the full apex thrills safely beside them.',
    image: '/src/assets/images/kart_twin_tandem_1796279912341.jpg',
    specs: {
      power: '7 BHP High-Torque Engine',
      chassis: 'Reinforced Dual-Seat Safety Cage',
      brakes: 'Heavy-Duty Hydraulic Braking System',
      tires: 'Wide Track Dual-Load Tires',
      safetyHarness: 'Dual 4-Point Harnesses with Quick Release',
      maxWeight: 'Combined up to 160 kg'
    },
    eligibilityRules: [
      'Accompanying adult driver must be above 18 years and taller than 5 feet',
      'Child passenger must be above 3 feet and under 4 feet tall',
      'Dual safety harnesses must remain securely buckled at all times',
      'Ideal for parent-child bonding and first-time young track enthusiasts'
    ]
  }
];

export const INITIAL_MENU: MenuItem[] = [
  {
    id: 'm1',
    name: 'Grand Prix Crispy Chicken Burger',
    category: 'Burgers',
    description: 'Crispy fried spiced chicken fillet, Monterey Jack cheese, spicy chipotle mayo, fresh lettuce on a toasted brioche bun with salted potato wedges.',
    isVeg: false,
    priceInr: 280,
    isAvailable: true,
    spicyLevel: 2,
    popular: true
  },
  {
    id: 'm2',
    name: 'Apex Paneer Tikka Burger',
    category: 'Burgers',
    description: 'Char-grilled cottage cheese steak marinated in Indian spices, mint chutney glaze, pickled onions, and crisp greens.',
    isVeg: true,
    priceInr: 240,
    isAvailable: true,
    spicyLevel: 1,
    popular: true
  },
  {
    id: 'm3',
    name: 'Pit Lane Peri-Peri Fries',
    category: 'Starters',
    description: 'Crispy golden potato fingers tossed in our house fiery peri-peri seasoning, served with garlic herb aioli.',
    isVeg: true,
    priceInr: 160,
    isAvailable: true,
    spicyLevel: 2,
    popular: true
  },
  {
    id: 'm4',
    name: 'Chequered Flag Chicken Wings (6 pcs)',
    category: 'Starters',
    description: 'Crispy glazed chicken wings tossed in smoked BBQ chilli sauce or classic buffalo glaze.',
    isVeg: false,
    priceInr: 290,
    isAvailable: true,
    spicyLevel: 2,
    popular: true
  },
  {
    id: 'm5',
    name: 'Margherita Suprema Pizza (10 inch)',
    category: 'Pizzas',
    description: 'Hand-stretched sourdough crust, San Marzano tomato reduction, fresh mozzarella bocconcini, extra virgin olive oil, and fresh basil.',
    isVeg: true,
    priceInr: 360,
    isAvailable: true,
    spicyLevel: 0,
    popular: true
  },
  {
    id: 'm6',
    name: 'Smoked Chicken & Jalapeño Pizza (10 inch)',
    category: 'Pizzas',
    description: 'Slow-smoked chicken chunks, fiery pickled jalapeños, red paprika, mozzarella and house marinara.',
    isVeg: false,
    priceInr: 420,
    isAvailable: true,
    spicyLevel: 2,
    popular: true
  },
  {
    id: 'm7',
    name: 'Loaded Nachos Grande',
    category: 'Starters',
    description: 'Corn tortilla chips smothered in warm cheese sauce, refried beans, tomato salsa, sour cream, and jalapeños.',
    isVeg: true,
    priceInr: 230,
    isAvailable: true,
    spicyLevel: 1
  },
  {
    id: 'm8',
    name: 'Cold Brew Nitro Coffee',
    category: 'Beverages',
    description: 'Steeped for 18 hours, infused with micro-bubbles for an ultra-smooth velvety finish. Clean caffeine fuel.',
    isVeg: true,
    priceInr: 180,
    isAvailable: true,
    popular: true
  },
  {
    id: 'm9',
    name: 'Belgian Chocolate Hazelnut Shake',
    category: 'Beverages',
    description: 'Rich dark Belgian cocoa, roasted hazelnut syrup, vanilla ice cream, topped with cocoa crisps.',
    isVeg: true,
    priceInr: 210,
    isAvailable: true,
    popular: true
  },
  {
    id: 'm10',
    name: 'Sizzling Chocolate Walnut Brownie',
    category: 'Desserts',
    description: 'Freshly baked fudgy walnut brownie served on a hot cast iron skillet with vanilla bean ice cream and hot chocolate fudge.',
    isVeg: true,
    priceInr: 220,
    isAvailable: true,
    popular: true
  }
];

export const VLOGS_DATA: VlogItem[] = [
  {
    id: 'vlog-1',
    creatorName: 'Engineer Diaries',
    title: 'Kart 2 Cafe Bangalore Review — Racing Track & Food Experience!',
    thumbnail: '/src/assets/images/hero_gokart_action_1796279910853.jpg',
    videoUrl: 'https://www.youtube.com/results?search_query=Kart+2+Cafe+Engineer+Diaries',
    highlight: 'Full circuit on-board camera laps, track layout walkthrough & café burger review.'
  },
  {
    id: 'vlog-2',
    creatorName: 'Dilee Gowda',
    title: 'Weekend Go-Karting on Bannerghatta Road at Kart 2 Cafe',
    thumbnail: '/src/assets/images/kart_twin_tandem_1796279912341.jpg',
    videoUrl: 'https://www.youtube.com/results?search_query=Kart+2+Cafe+Dilee+Gowda',
    highlight: 'Twin karting with family and friends racing tournament.'
  },
  {
    id: 'vlog-3',
    creatorName: 'PragnyaMohan',
    title: 'Karting, Snooker & Cafe Vibe — Best Hangout Spot in South Bangalore',
    thumbnail: '/src/assets/images/gaming_snooker_arena_1796279913054.jpg',
    videoUrl: 'https://www.youtube.com/results?search_query=Kart+2+Cafe+PragnyaMohan',
    highlight: 'Snooker lounge session, foosball challenge, and evening cafe views.'
  },
  {
    id: 'vlog-4',
    creatorName: 'Middle Class Biker',
    title: 'Budget Friendly Go-Karting Bangalore — Kart 2 Cafe Honest Review',
    thumbnail: '/src/assets/images/kart_raptor_solo_1796279913451.jpg',
    videoUrl: 'https://www.youtube.com/results?search_query=Kart+2+Cafe+Middle+Class+Biker',
    highlight: 'Lap timing breakdown, raptor kart responsiveness and track grip.'
  },
  {
    id: 'vlog-5',
    creatorName: 'Nimmis_WonderWorld',
    title: 'Family Day Out at Kart 2 Cafe Bangalore',
    thumbnail: '/src/assets/images/kart_kid_junior_1796279912919.jpg',
    videoUrl: 'https://www.youtube.com/results?search_query=Kart+2+Cafe+Nimmis_WonderWorld',
    highlight: 'Kid karting safety gear fitting and birthday celebration setup.'
  },
  {
    id: 'vlog-6',
    creatorName: 'Santosh Dongre',
    title: 'Best Night Karting Experience in Bangalore — Kart 2 Cafe',
    thumbnail: '/src/assets/images/pitstop_cafe_dining_1796279914481.jpg',
    videoUrl: 'https://www.youtube.com/results?search_query=Kart+2+Cafe+Santosh+Dongre',
    highlight: 'Floodlit evening racing, quick pit stops and hot food after the race.'
  }
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'lb-1', driverName: 'Aditya Varma', lapTime: '00:29.842', kartCategory: 'raptor', date: '2026-11-28', rank: 1, isVerified: true },
  { id: 'lb-2', driverName: 'Vikram Sundaram', lapTime: '00:30.125', kartCategory: 'raptor', date: '2026-11-29', rank: 2, isVerified: true },
  { id: 'lb-3', driverName: 'Rahul Hegde', lapTime: '00:30.550', kartCategory: 'raptor', date: '2026-11-30', rank: 3, isVerified: true },
  { id: 'lb-4', driverName: 'Aarav M. (Junior)', lapTime: '00:33.210', kartCategory: 'kid', date: '2026-11-25', rank: 1, isVerified: true },
  { id: 'lb-5', driverName: 'Rohan & Kabir Duo', lapTime: '00:34.908', kartCategory: 'twin', date: '2026-11-27', rank: 1, isVerified: true }
];

export const INITIAL_SETTINGS: BusinessSettings = {
  trackStatus: 'OPEN - DRY TRACK',
  trackStatusNote: 'Track surface is 100% dry and optimal for maximum traction. All karts active.',
  operatingHours: 'Monday to Sunday, 11:00 AM – 10:00 PM',
  phone: '+91 9739492255',
  email: 'support@kart2cafe.in',
  address: 'Survey No. 222, Mantapa, Jigani Hobli, Bannerghatta Road, Anekal Taluk, Bengaluru, Karnataka – 560083, India.',
  announcement: 'Welcome to Kart 2 Café — The Weekend Grand Prix! Pre-book your slot to guarantee track availability.'
};

export const INITIAL_BOOKINGS: RaceBooking[] = [
  {
    id: 'rb-1',
    referenceNumber: 'K2C-RACE-8921',
    kartCategory: 'raptor',
    packageName: 'Grand Prix Solo Sprint (6 Laps)',
    date: '2026-12-04',
    timeSlot: '04:30 PM',
    participantsCount: 2,
    driverNames: ['Sameer K.', 'Anirudh R.'],
    customerName: 'Sameer Kulkarni',
    customerPhone: '+91 9845012345',
    customerEmail: 'sameer.k@example.com',
    agreedToSafety: true,
    status: 'Confirmed',
    createdAt: '2026-12-02T10:15:00Z'
  },
  {
    id: 'rb-2',
    referenceNumber: 'K2C-RACE-7740',
    kartCategory: 'twin',
    packageName: 'Tandem Family Sprint (6 Laps)',
    date: '2026-12-05',
    timeSlot: '06:00 PM',
    participantsCount: 1,
    driverNames: ['Karthik N. & Reyansh N.'],
    customerName: 'Karthik Narayanan',
    customerPhone: '+91 9980123890',
    customerEmail: 'karthik.n@example.com',
    agreedToSafety: true,
    status: 'Confirmed',
    createdAt: '2026-12-02T14:30:00Z'
  }
];

export const INITIAL_RESERVATIONS: TableReservation[] = [
  {
    id: 'tr-1',
    referenceNumber: 'K2C-TBL-3041',
    customerName: 'Pooja Reddy',
    customerPhone: '+91 9886011223',
    customerEmail: 'pooja.r@example.com',
    date: '2026-12-04',
    timeSlot: '05:30 PM',
    guestsCount: 4,
    tableArea: 'Trackside View',
    specialRequests: 'Window table facing the main straight for post-karting dinner',
    status: 'Confirmed',
    createdAt: '2026-12-02T11:00:00Z'
  }
];
