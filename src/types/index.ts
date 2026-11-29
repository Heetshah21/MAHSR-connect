export interface StationCoordinates {
  x: number;
  y: number;
}

export interface Station {
  id: string;
  name: string;
  code: string;
  city: string;
  platforms: number;
  facilities: string[];
  coordinates: StationCoordinates;
}

export type TrainClassType = 'business' | 'firstClass' | 'standard';

export interface TrainClass {
  type: TrainClassType;
  name: string;
  fare: number;
  available: number;
  total: number;
}

export interface TrainStop {
  station: string;
  arrivalTime: string;
  departureTime: string;
  platform: number;
  stopDuration: string;
}

export interface Train {
  id: string;
  name: string;
  number: string;
  trainNumber?: string;
  type: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: TrainStop[];
  classes: TrainClass[];
  status: string;
  delayMinutes?: number;
}

export interface Passenger {
  id?: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other' | 'Male' | 'Female' | 'Other';
  idType:
    | 'aadhaar'
    | 'passport'
    | 'pan'
    | 'driving_license'
    | 'Aadhaar'
    | 'Passport'
    | 'PAN'
    | 'Driving License';
  idNumber: string;
  seat?: string;
  seatPreference?: 'window' | 'middle' | 'aisle' | 'none';
}

export interface Booking {
  id: string;
  pnr: string;
  train?: Train;
  trainId?: string;
  trainNumber?: string;
  trainName?: string;
  from?: string;
  to?: string;
  departureTime?: string;
  arrivalTime?: string;
  passengers: Passenger[];
  selectedClass?: TrainClassType;
  travelClass?: string;
  coach: string;
  seats: string[];
  totalFare: number;
  status: 'confirmed' | 'completed' | 'cancelled';
  bookedAt: string;
  qrData?: string;
  date: string;
}

export interface Seat {
  id: string;
  number: string;
  row: number;
  col: number;
  type: 'window' | 'middle' | 'aisle';
  status: 'available' | 'occupied' | 'selected' | 'special';
  coach: string;
}

export interface Coach {
  id: string;
  number: string;
  type: TrainClassType;
  totalSeats: number;
}

export interface JourneyStatus {
  trainId?: string;
  bookingId?: string;
  trainNumber?: string;
  trainName?: string;
  currentSpeed?: number;
  currentSpeedKmh?: number;
  currentLocation?: string;
  nextStation: string;
  eta?: string;
  distanceLeft?: number;
  distanceLeftKm?: number;
  distanceTotalKm?: number;
  timeLeft?: string;
  timeLeftMinutes?: number;
  delayMinutes: number;
  status: 'on-time' | 'delayed' | 'arrived';
  progressPercent: number;
  currentStopIndex: number;
  lastUpdated?: string;
}

export type NotificationType =
  | 'boarding'
  | 'platform'
  | 'delay'
  | 'journey'
  | 'seat'
  | 'accessibility'
  | 'luggage'
  | 'food';

export type NotificationCategory = 'journey' | 'service' | 'alerts';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl: string;
  category: NotificationCategory;
  isToday: boolean;
}

export interface LuggageItem {
  id: string;
  tagId?: string;
  bookingId?: string;
  pnr?: string;
  name?: string;
  category?: string;
  weightKg?: number;
  color?: string;
  description: string;
  ownerName?: string;
  contactMethod?: 'phone' | 'email' | 'app';
  contactInfo?: string;
  shareLimited?: boolean;
  qrCode?: string;
  registeredAt?: string;
  updatedAt?: string;
  status?: string;
  lastLocation?: string;
}

export type FoodCategory =
  | 'All'
  | 'Jain'
  | 'Veg'
  | 'Vegan'
  | 'Quick Bites'
  | 'Beverages';

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  price: number;
  description: string;
  rating: number;
  isVeg: boolean;
  isJain: boolean;
  isVegan: boolean;
  stationId: string;
  outletName: string;
  prepTime: string;
}

export interface FoodOutlet {
  id: string;
  name: string;
  type: string;
  stationId: string;
  rating: number;
  distance: string;
  walkTime: string;
  dietaryTags: string[];
  items: FoodItem[];
}

export interface SeatExchangeRequest {
  id: string;
  pnr?: string;
  requesterName?: string;
  currentSeat?: string;
  requestedSeat?: string;
  fromPassenger?: string;
  toPassenger?: string;
  fromSeat?: string;
  toSeat?: string;
  fromCoach?: string;
  toCoach?: string;
  status: 'pending' | 'accepted' | 'declined';
  trainId?: string;
  reason: string;
  isMine?: boolean;
  createdAt?: string;
}

export interface AssistanceRequest {
  id: string;
  type: string;
  station: string;
  dateTime: string;
  status: 'submitted' | 'accepted' | 'on-the-way' | 'completed';
  notes: string;
  assignedStaff: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot' | 'saarthi';
  text: string;
  timestamp: string;
  quickActions?: string[];
}

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  language?: string;
  memberId?: string;
  journeysCount?: number;
  points?: number;
  loyaltyPoints?: number;
  preferredClass?: string;
  tier?: string;
  emergencyContact?: string;
  accessibilityNeeds?: string[];
}
