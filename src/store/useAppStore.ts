import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Booking,
  JourneyStatus,
  Notification,
  LuggageItem,
  AssistanceRequest,
  SeatExchangeRequest,
  ChatMessage,
  Train,
  Passenger,
  UserProfile,
} from '../types';
import { sampleNotifications } from '../data/notifications';
import { trains } from '../data/trains';

interface SearchParams {
  from: string;
  to: string;
  date: string;
  passengers: number;
}

interface AppState {
  language: string;
  bookings: Booking[];
  activeBooking: Booking | null;
  journeyActive: boolean;
  journeyStatus: JourneyStatus | null;
  notifications: Notification[];
  luggageItems: LuggageItem[];
  assistanceRequests: AssistanceRequest[];
  seatExchangeRequests: SeatExchangeRequest[];
  chatMessages: ChatMessage[];
  searchParams: SearchParams;
  selectedTrain: Train | null;
  selectedClass: string;
  selectedSeats: string[];
  passengerDetails: Passenger[];
  userProfile: UserProfile;
  fontSize: 'normal' | 'large' | 'xlarge';
  highContrast: boolean;

  setLanguage: (lang: string) => void;
  addBooking: (booking: Booking) => void;
  setActiveBooking: (booking: Booking | null) => void;
  startJourney: (booking: Booking) => void;
  updateJourneyStatus: (status: Partial<JourneyStatus>) => void;
  stopJourney: () => void;
  addNotification: (n: Notification) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addLuggageItem: (item: LuggageItem) => void;
  removeLuggageItem: (id: string) => void;
  addAssistanceRequest: (req: AssistanceRequest) => void;
  updateAssistanceStatus: (id: string, status: AssistanceRequest['status']) => void;
  addSeatExchangeRequest: (req: SeatExchangeRequest) => void;
  updateSeatExchangeStatus: (id: string, status: SeatExchangeRequest['status']) => void;
  addChatMessage: (msg: ChatMessage) => void;
  setSearchParams: (params: Partial<SearchParams>) => void;
  setSelectedTrain: (train: Train | null) => void;
  setSelectedClass: (cls: string) => void;
  setSelectedSeats: (seats: string[]) => void;
  setPassengerDetails: (details: Passenger[]) => void;
  setUserProfile: (profile: Partial<UserProfile>) => void;
  setFontSize: (size: 'normal' | 'large' | 'xlarge') => void;
  setHighContrast: (hc: boolean) => void;
  clearSearch: () => void;
}

const seedTrain = trains.find((t) => t.trainNumber === 'MAHSR 101') ?? trains[0];

const initialBooking: Booking = {
  id: 'MHSR847291',
  pnr: 'PNR48291034',
  trainId: seedTrain?.id ?? 'mahsr-101',
  trainNumber: seedTrain?.trainNumber ?? 'MAHSR 101',
  trainName: seedTrain?.name ?? 'Shinkansen Bharat Express',
  from: 'Mumbai (BKC)',
  to: 'Ahmedabad',
  date: '2026-12-05',
  departureTime: seedTrain?.departureTime ?? '07:00',
  arrivalTime: seedTrain?.arrivalTime ?? '09:07',
  travelClass: 'Executive',
  coach: 'E1',
  seats: ['E1-12A'],
  passengers: [
    {
      id: 'pax-seed-1',
      name: 'Aarav Sharma',
      age: 29,
      gender: 'Male',
      seat: 'E1-12A',
      idType: 'Aadhaar',
      idNumber: 'XXXX-XXXX-4821',
    },
  ],
  totalFare: 4500,
  status: 'confirmed',
  bookedAt: '2026-11-28T10:30:00.000Z',
};

const initialLuggageItems: LuggageItem[] = [
  {
    id: 'lug-seed-1',
    tagId: 'BAG-MUM-7741',
    bookingId: initialBooking.id,
    pnr: initialBooking.pnr,
    description: 'Navy Hard-Shell Cabin Trolley',
    weightKg: 14,
    status: 'checked-in',
    lastLocation: 'Mumbai (BKC) Baggage Carousel 2',
    updatedAt: '2026-11-29T09:15:00.000Z',
  },
];

const initialSeatExchangeRequests: SeatExchangeRequest[] = [
  {
    id: 'sex-seed-1',
    pnr: initialBooking.pnr,
    requesterName: 'Priya Patel',
    currentSeat: 'E1-14C',
    requestedSeat: 'E1-12A',
    reason: 'Traveling with elderly parent in seat E1-12B',
    status: 'pending',
    createdAt: '2026-11-29T08:00:00.000Z',
  },
  {
    id: 'sex-seed-2',
    pnr: initialBooking.pnr,
    requesterName: 'Rohan Desai',
    currentSeat: 'C2-04A',
    requestedSeat: 'C2-08F',
    reason: 'Prefer window seat on the east side',
    status: 'accepted',
    createdAt: '2026-11-28T16:45:00.000Z',
  },
];

const initialChatMessages: ChatMessage[] = [
  {
    id: 'chat-welcome-1',
    sender: 'saarthi',
    text: 'Namaste! I am Saarthi, your MAHSR Connect AI travel assistant. Ask me about train schedules, Mumbai (BKC) to Ahmedabad routes, baggage rules, or station accessibility.',
    timestamp: '2026-11-29T09:00:00.000Z',
  },
];

const defaultSearchParams: SearchParams = {
  from: 'Mumbai (BKC)',
  to: 'Ahmedabad',
  date: '2026-12-05',
  passengers: 1,
};

const initialUserProfile: UserProfile = {
  name: 'Aarav Sharma',
  email: 'aarav.sharma@example.com',
  phone: '+91 98765 43210',
  preferredClass: 'Executive',
  loyaltyPoints: 2450,
  tier: 'Gold',
  emergencyContact: '+91 98765 01234',
  accessibilityNeeds: [],
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: 'en',
      bookings: [initialBooking],
      activeBooking: initialBooking,
      journeyActive: false,
      journeyStatus: null,
      notifications: sampleNotifications,
      luggageItems: initialLuggageItems,
      assistanceRequests: [],
      seatExchangeRequests: initialSeatExchangeRequests,
      chatMessages: initialChatMessages,
      searchParams: defaultSearchParams,
      selectedTrain: null,
      selectedClass: 'Executive',
      selectedSeats: [],
      passengerDetails: [],
      userProfile: initialUserProfile,
      fontSize: 'normal',
      highContrast: false,

      setLanguage: (lang) => set({ language: lang }),

      addBooking: (booking) =>
        set((state) => ({
          bookings: [booking, ...state.bookings],
          activeBooking: booking,
        })),

      setActiveBooking: (booking) => set({ activeBooking: booking }),

      startJourney: (booking) =>
        set({
          activeBooking: booking,
          journeyActive: true,
          journeyStatus: {
            bookingId: booking.id,
            trainNumber: booking.trainNumber,
            trainName: booking.trainName,
            currentSpeedKmh: 306,
            progressPercent: 8,
            distanceTotalKm: 508,
            distanceLeftKm: 467,
            timeLeftMinutes: 118,
            currentStopIndex: 0,
            nextStation: 'Thane',
            delayMinutes: 0,
            status: 'on-time',
            lastUpdated: new Date().toISOString(),
          },
        }),

      updateJourneyStatus: (status) =>
        set((state) => ({
          journeyStatus: state.journeyStatus
            ? {
                ...state.journeyStatus,
                ...status,
                lastUpdated: new Date().toISOString(),
              }
            : null,
        })),

      stopJourney: () =>
        set({
          journeyActive: false,
          journeyStatus: null,
        }),

      addNotification: (n) =>
        set((state) => ({
          notifications: [n, ...state.notifications],
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      addLuggageItem: (item) =>
        set((state) => ({
          luggageItems: [item, ...state.luggageItems],
        })),

      removeLuggageItem: (id) =>
        set((state) => ({
          luggageItems: state.luggageItems.filter((item) => item.id !== id),
        })),

      addAssistanceRequest: (req) =>
        set((state) => ({
          assistanceRequests: [req, ...state.assistanceRequests],
        })),

      updateAssistanceStatus: (id, status) =>
        set((state) => ({
          assistanceRequests: state.assistanceRequests.map((req) =>
            req.id === id ? { ...req, status } : req
          ),
        })),

      addSeatExchangeRequest: (req) =>
        set((state) => ({
          seatExchangeRequests: [req, ...state.seatExchangeRequests],
        })),

      updateSeatExchangeStatus: (id, status) =>
        set((state) => ({
          seatExchangeRequests: state.seatExchangeRequests.map((req) =>
            req.id === id ? { ...req, status } : req
          ),
        })),

      addChatMessage: (msg) =>
        set((state) => ({
          chatMessages: [...state.chatMessages, msg],
        })),

      setSearchParams: (params) =>
        set((state) => ({
          searchParams: { ...state.searchParams, ...params },
        })),

      setSelectedTrain: (train) => set({ selectedTrain: train }),

      setSelectedClass: (cls) => set({ selectedClass: cls }),

      setSelectedSeats: (seats) => set({ selectedSeats: seats }),

      setPassengerDetails: (details) => set({ passengerDetails: details }),

      setUserProfile: (profile) =>
        set((state) => ({
          userProfile: { ...state.userProfile, ...profile },
        })),

      setFontSize: (size) => set({ fontSize: size }),

      setHighContrast: (hc) => set({ highContrast: hc }),

      clearSearch: () =>
        set({
          searchParams: defaultSearchParams,
          selectedTrain: null,
          selectedClass: 'Executive',
          selectedSeats: [],
          passengerDetails: [],
        }),
    }),
    {
      name: 'mahsr-connect-storage',
    }
  )
);
