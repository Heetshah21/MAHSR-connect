import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  Bell,
  Bot,
  Calendar,
  ChevronRight,
  Clock,
  Compass,
  Globe,
  Luggage,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Utensils,
  Accessibility,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../hooks/useTranslation';
import { formatDate, formatTime, getGreeting } from '../utils/helpers';
import { stations } from '../data/stations';
import { supportedLanguages } from '../i18n/translations';
import { Modal } from '../components/common/Modal';

type StationPickerTarget = 'from' | 'to' | null;

export default function HomePage() {
  const navigate = useNavigate();
  const { t, language } = useTranslation();

  const searchParams = useAppStore((state) => state.searchParams);
  const setSearchParams = useAppStore((state) => state.setSearchParams);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const notifications = useAppStore((state) => state.notifications);
  const bookings = useAppStore((state) => state.bookings);
  const setActiveBooking = useAppStore((state) => state.setActiveBooking);
  const startJourney = useAppStore((state) => state.startJourney);
  const userProfile = useAppStore((state) => state.userProfile);

  const firstName = userProfile.name.trim().split(/\s+/)[0] || 'Traveler';
  const userInitial = userProfile.name.trim().charAt(0).toUpperCase() || 'P';

  const [fromStation, setFromStation] = useState(searchParams.from || 'Mumbai (BKC)');
  const [toStation, setToStation] = useState(searchParams.to || 'Ahmedabad');
  const [travelDate, setTravelDate] = useState(searchParams.date || '2026-12-05');
  const [passengers, setPassengers] = useState(searchParams.passengers || 1);
  const [pickerTarget, setPickerTarget] = useState<StationPickerTarget>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const currentLang =
    supportedLanguages.find((item) => item.code === language) ?? supportedLanguages[0];

  const handleCycleLanguage = () => {
    const currentIndex = supportedLanguages.findIndex((item) => item.code === language);
    const nextIndex = (currentIndex + 1) % supportedLanguages.length;
    setLanguage(supportedLanguages[nextIndex].code);
  };

  const handleSwapStations = () => {
    setFromStation(toStation);
    setToStation(fromStation);
  };

  const handleSelectStation = (stationName: string) => {
    if (pickerTarget === 'from') {
      if (stationName === toStation) {
        setToStation(fromStation);
      }
      setFromStation(stationName);
    } else if (pickerTarget === 'to') {
      if (stationName === fromStation) {
        setFromStation(toStation);
      }
      setToStation(stationName);
    }
    setPickerTarget(null);
  };

  const handleSearchTrains = () => {
    setSearchParams({
      from: fromStation,
      to: toStation,
      date: travelDate,
      passengers,
    });
    navigate('/search');
  };

  const upcomingBooking =
    bookings.find((booking) => booking.status === 'confirmed') ?? bookings[0] ?? null;

  const quickAccessItems = [
    {
      label: 'Book Tickets',
      path: '/search',
      icon: Ticket,
      bg: 'bg-blue-50',
      color: 'text-blue-600',
    },
    {
      label: 'My Bookings',
      path: '/journey',
      icon: Compass,
      bg: 'bg-indigo-50',
      color: 'text-indigo-600',
    },
    {
      label: 'Station Map',
      path: '/station-map',
      icon: MapPin,
      bg: 'bg-emerald-50',
      color: 'text-emerald-600',
    },
    {
      label: 'Food & Dining',
      path: '/food',
      icon: Utensils,
      bg: 'bg-amber-50',
      color: 'text-amber-600',
    },
    {
      label: 'Smart Luggage',
      path: '/luggage',
      icon: Luggage,
      bg: 'bg-purple-50',
      color: 'text-purple-600',
    },
    {
      label: 'Accessibility',
      path: '/accessibility',
      icon: Accessibility,
      bg: 'bg-rose-50',
      color: 'text-rose-600',
    },
  ];

  const getStationCode = (name: string) =>
    stations.find((s) => s.name === name)?.code ?? name.slice(0, 3).toUpperCase();

  return (
    <div className="page-wrapper bg-slate-50">
      {/* Gradient Blue Header */}
      <header className="bg-gradient-to-br from-primary-700 via-primary-600 to-primary-500 text-white px-4 pt-5 pb-14 rounded-b-[2rem] shadow-lg">
        <div className="flex items-center justify-between gap-2 mb-5">
          {/* Wordmark / Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-inner">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5 text-white"
                aria-hidden="true"
              >
                <path
                  d="M3 15.5h13.5c2.8 0 4.5-1.6 4.5-3.5 0-1.6-1.3-3-3.6-4.1L12.5 5.5H5.5C4.1 5.5 3 6.6 3 8v7.5Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M7 10.5h7.5M3 18.5h18"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx="7.5" cy="15.5" r="1" fill="currentColor" />
                <circle cx="13.5" cy="15.5" r="1" fill="currentColor" />
              </svg>
            </div>
            <div>
              <span className="text-sm font-extrabold tracking-wider uppercase block leading-none">
                MAHSR CONNECT
              </span>
              <span className="text-[10px] text-blue-100/90 font-medium tracking-wide">
                {getGreeting()}
              </span>
            </div>
          </div>

          {/* Right Controls: Language Pill + Notification Bell */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCycleLanguage}
              aria-label="Switch language"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-medium transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{currentLang.nativeName}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/notifications')}
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-danger-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Greeting & Subtitle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/profile')}
            aria-label="Open profile"
            className="w-10 h-10 rounded-full bg-white text-primary-600 font-bold text-base flex items-center justify-center shadow-sm shrink-0 hover:scale-105 transition-transform"
          >
            {userInitial}
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Hello, {firstName} 👋</h1>
            <p className="text-xs text-blue-100 mt-0.5">{t('common', 'tagline')}</p>
          </div>
        </div>
      </header>

      <main className="px-4 -mt-9 space-y-4">
        {/* Hero Banner Card */}
        <section className="rounded-2xl bg-gradient-to-r from-slate-900 via-primary-900 to-indigo-900 text-white p-4 shadow-md border border-white/10">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/30 text-[11px] font-semibold">
              <Sparkles className="w-3 h-3" />
              Simulated Prototype Data
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-200">
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              {t('home', 'corridorSpeed')}
            </span>
          </div>
          <p className="text-sm font-semibold leading-snug text-white">
            Mumbai ⟺ Ahmedabad High-Speed Rail • Faster • Safer • Smarter
          </p>
        </section>

        {/* Journey Search Card */}
        <section className="card-elevated space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-900">{t('home', 'quickBook')}</h2>
            <span className="text-[11px] font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
              11 Stations
            </span>
          </div>

          {/* From & To Station Selectors with Swap */}
          <div className="relative space-y-2">
            <button
              type="button"
              onClick={() => setPickerTarget('from')}
              className="w-full text-left p-3 rounded-xl border border-gray-200 bg-gray-50/70 hover:bg-primary-50/40 hover:border-primary-300 transition-colors flex items-center justify-between"
            >
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wide block">
                  {t('home', 'from')}
                </span>
                <span className="text-sm font-bold text-gray-900 truncate block mt-0.5">
                  {fromStation}
                </span>
              </div>
              <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded-lg shrink-0">
                {getStationCode(fromStation)}
              </span>
            </button>

            <button
              type="button"
              onClick={handleSwapStations}
              aria-label="Swap stations"
              className="absolute right-12 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-gray-200 shadow-sm hover:bg-primary-50 hover:border-primary-300 text-primary-600 flex items-center justify-center transition-transform active:scale-95"
            >
              <ArrowLeftRight className="w-4 h-4 rotate-90" />
            </button>

            <button
              type="button"
              onClick={() => setPickerTarget('to')}
              className="w-full text-left p-3 rounded-xl border border-gray-200 bg-gray-50/70 hover:bg-primary-50/40 hover:border-primary-300 transition-colors flex items-center justify-between"
            >
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wide block">
                  {t('home', 'to')}
                </span>
                <span className="text-sm font-bold text-gray-900 truncate block mt-0.5">
                  {toStation}
                </span>
              </div>
              <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded-lg shrink-0">
                {getStationCode(toStation)}
              </span>
            </button>
          </div>

          {/* Date & Passengers */}
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block p-2.5 rounded-xl border border-gray-200 bg-gray-50/70">
              <span className="flex items-center gap-1 text-[11px] font-medium text-gray-500 mb-1">
                <Calendar className="w-3.5 h-3.5 text-primary-500" />
                {t('home', 'date')}
              </span>
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full bg-transparent text-xs font-bold text-gray-900 focus:outline-none"
              />
            </label>

            <div className="p-2.5 rounded-xl border border-gray-200 bg-gray-50/70 flex flex-col justify-between">
              <span className="flex items-center gap-1 text-[11px] font-medium text-gray-500 mb-1">
                <Users className="w-3.5 h-3.5 text-primary-500" />
                {t('home', 'passengers')}
              </span>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                  aria-label="Decrease passengers"
                  disabled={passengers <= 1}
                  className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-bold text-gray-900">{passengers}</span>
                <button
                  type="button"
                  onClick={() => setPassengers((p) => Math.min(6, p + 1))}
                  aria-label="Increase passengers"
                  disabled={passengers >= 6}
                  className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSearchTrains}
            className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
          >
            <span>Search Trains →</span>
          </button>
        </section>

        {/* Quick Access Grid (6 items) */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-sm font-bold text-gray-900">{t('home', 'quickActions')}</h2>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {quickAccessItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="card p-3 flex flex-col items-center justify-center text-center gap-2 hover:border-primary-200 hover:shadow-md transition-all active:scale-[0.98]"
                >
                  <div
                    className={`w-10 h-10 rounded-xl ${item.bg} ${item.color} flex items-center justify-center`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-gray-800 leading-tight">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Your Next Journey Card */}
        {upcomingBooking && (
          <section className="card space-y-3 border-primary-100 bg-gradient-to-br from-white to-primary-50/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse" />
                <h2 className="text-sm font-bold text-gray-900">Your Next Journey</h2>
              </div>
              <span className="badge-success uppercase">{upcomingBooking.status}</span>
            </div>

            <div className="flex items-center justify-between gap-2 bg-white rounded-xl p-3 border border-gray-100">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-primary-600">
                  {upcomingBooking.trainNumber} • {upcomingBooking.trainName}
                </p>
                <p className="text-sm font-bold text-gray-900 mt-0.5 truncate">
                  {upcomingBooking.from} → {upcomingBooking.to}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mt-1.5">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    {formatDate(upcomingBooking.date)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {formatTime(upcomingBooking.departureTime ?? '')}
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0 bg-primary-50 px-2.5 py-2 rounded-xl">
                <span className="text-[10px] font-medium text-primary-600 uppercase block">
                  Coach / Seat
                </span>
                <span className="text-xs font-extrabold text-primary-700">
                  {upcomingBooking.coach} • {upcomingBooking.seats.join(', ')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveBooking(upcomingBooking);
                  navigate('/journey');
                }}
                className="btn-secondary py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Ticket className="w-3.5 h-3.5 text-primary-600" />
                View Ticket
              </button>
              <button
                type="button"
                onClick={() => {
                  startJourney(upcomingBooking);
                  navigate('/journey');
                }}
                className="btn-primary py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5" />
                Journey Mode
              </button>
            </div>
          </section>
        )}

        {/* Smart Features Row */}
        <section className="space-y-2.5">
          <h2 className="text-sm font-bold text-gray-900">Smart Features</h2>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/assistant')}
              className="card text-left p-3.5 hover:border-primary-200 hover:shadow-md transition-all flex flex-col justify-between gap-2 bg-gradient-to-br from-indigo-50/80 to-white"
            >
              <div className="flex items-center justify-between w-full">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
                  <Bot className="w-5 h-5" />
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-900">{t('saarthi', 'title')}</h3>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                  24/7 multilingual AI rail concierge
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('/seat-exchange')}
              className="card text-left p-3.5 hover:border-primary-200 hover:shadow-md transition-all flex flex-col justify-between gap-2 bg-gradient-to-br from-emerald-50/80 to-white"
            >
              <div className="flex items-center justify-between w-full">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                  <Repeat2 className="w-5 h-5" />
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-900">{t('home', 'seatExchange')}</h3>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                  Swap seats safely with verified travelers
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Corridor Trust Footer Note */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 pt-1 pb-4">
          <ShieldCheck className="w-3.5 h-3.5 text-primary-500" />
          <span>MAHSR High-Speed Corridor • Digital Companion</span>
        </div>
      </main>

      {/* Station Picker Modal */}
      <Modal
        isOpen={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        title={pickerTarget === 'from' ? 'Select Origin Station' : 'Select Destination Station'}
        size="md"
      >
        <div className="space-y-2">
          {stations.map((station) => {
            const isSelected =
              (pickerTarget === 'from' && station.name === fromStation) ||
              (pickerTarget === 'to' && station.name === toStation);

            return (
              <button
                key={station.id}
                type="button"
                onClick={() => handleSelectStation(station.name)}
                className={`w-full text-left p-3 rounded-xl border transition-colors flex items-center justify-between ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50 text-primary-900'
                    : 'border-gray-100 bg-gray-50/70 hover:bg-gray-100 text-gray-900'
                }`}
              >
                <div>
                  <p className="text-sm font-bold">{station.name}</p>
                  <p className="text-xs text-gray-500">
                    {station.city} • {station.platforms} Platforms
                  </p>
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                    isSelected
                      ? 'bg-primary-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-700'
                  }`}
                >
                  {station.code}
                </span>
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}
