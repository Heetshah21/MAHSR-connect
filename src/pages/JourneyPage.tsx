import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Train as TrainIcon,
  MapPin,
  Clock,
  Calendar,
  QrCode,
  Play,
  Sparkles,
  Gauge,
  Navigation,
  AlertTriangle,
  CheckCircle2,
  Map,
  Utensils,
  MessageCircle,
  Accessibility,
  ArrowLeftRight,
  Power,
  Radio,
  ChevronRight,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useJourneySimulation } from '../hooks/useJourneySimulation';
import { PageHeader } from '../components/layout/PageHeader';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../components/common/Toast';
import { trains } from '../data/trains';
import { stations } from '../data/stations';
import type { Booking } from '../types';
import { formatDate, formatTime } from '../utils/helpers';

type JourneyTab = 'upcoming' | 'completed';

function getDemoBooking(): Booking {
  const profileName = useAppStore.getState().userProfile.name;
  return {
    id: 'MHSR-DEMO-1',
    pnr: 'PNR90817263',
    trainId: trains[0]?.id ?? 'mahsr-101',
    trainNumber: trains[0]?.number ?? 'MAHSR 101',
    trainName: trains[0]?.name ?? 'Sabarmati Express Bullet',
    from: 'Mumbai (BKC)',
    to: 'Ahmedabad',
    date: '2026-12-05',
    departureTime: trains[0]?.departureTime ?? '06:00',
    arrivalTime: trains[0]?.arrivalTime ?? '07:58',
    travelClass: 'Business Class',
    coach: 'E1',
    seats: ['E1-12A'],
    passengers: [
      {
        id: 'pax-demo-1',
        name: profileName,
        age: 29,
        gender: 'Male',
        seat: 'E1-12A',
        idType: 'Aadhaar',
        idNumber: 'XXXX-XXXX-4821',
      },
    ],
    totalFare: 5200,
    status: 'confirmed',
    bookedAt: new Date().toISOString(),
  };
}

function resolveStationName(stationKey: string): string {
  const found = stations.find(
    (s) =>
      s.id === stationKey ||
      s.name.toLowerCase() === stationKey.toLowerCase() ||
      s.code.toLowerCase() === stationKey.toLowerCase()
  );
  return found ? found.name : stationKey;
}

function addMinutesToTime(timeStr: string, minutesToAdd: number): string {
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  const h = Number.parseInt(parts[0], 10);
  const m = Number.parseInt(parts[1], 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const total = (h * 60 + m + minutesToAdd) % (24 * 60);
  const newH = String(Math.floor(total / 60)).padStart(2, '0');
  const newM = String(total % 60).padStart(2, '0');
  return formatTime(`${newH}:${newM}`);
}

export default function JourneyPage() {
  useJourneySimulation();

  const navigate = useNavigate();
  const { showToast } = useToast();

  const bookings = useAppStore((state) => state.bookings);
  const activeBooking = useAppStore((state) => state.activeBooking);
  const journeyActive = useAppStore((state) => state.journeyActive);
  const journeyStatus = useAppStore((state) => state.journeyStatus);
  const startJourney = useAppStore((state) => state.startJourney);
  const stopJourney = useAppStore((state) => state.stopJourney);

  const [activeTab, setActiveTab] = useState<JourneyTab>('upcoming');
  const [selectedStopIdx, setSelectedStopIdx] = useState<number | null>(null);

  const upcomingBookings = bookings.filter((b) => b.status === 'confirmed');
  const completedBookings = bookings.filter((b) => b.status !== 'confirmed');
  const displayedBookings =
    activeTab === 'upcoming' ? upcomingBookings : completedBookings;

  const handleStartJourney = (booking: Booking) => {
    startJourney(booking);
    showToast('Live Journey Mode activated', 'success');
  };

  const handleDemoJourney = (booking?: Booking) => {
    const target = booking ?? activeBooking ?? bookings[0] ?? getDemoBooking();
    startJourney(target);
    showToast('Demo Live Journey started', 'info');
  };

  const handleStopJourney = () => {
    stopJourney();
    showToast('Exited Journey Mode', 'info');
  };

  if (journeyActive && journeyStatus) {
    const currentBooking = activeBooking ?? bookings[0] ?? getDemoBooking();
    const matchedTrain =
      trains.find(
        (t) =>
          t.id === currentBooking.trainId ||
          t.number === currentBooking.trainNumber ||
          t.number === journeyStatus.trainNumber
      ) ?? trains[0];

    const routeStops = matchedTrain?.stops ?? [];
    const totalStops = routeStops.length;
    const rawStopIndex = journeyStatus.currentStopIndex ?? 0;
    const clampedStopIndex =
      totalStops > 0 ? Math.min(rawStopIndex, totalStops - 1) : 0;

    const nextStopData =
      totalStops > 0 && clampedStopIndex + 1 < totalStops
        ? routeStops[clampedStopIndex + 1]
        : routeStops[clampedStopIndex];

    const speedKmh =
      journeyStatus.currentSpeedKmh ?? journeyStatus.currentSpeed ?? 306;
    const timeLeftMins = journeyStatus.timeLeftMinutes ?? 118;
    const distanceLeftKm =
      journeyStatus.distanceLeftKm ?? journeyStatus.distanceLeft ?? 467;
    const delayMins = journeyStatus.delayMinutes ?? 0;
    const isDelayed = delayMins > 0 || journeyStatus.status === 'delayed';
    const isArrived = journeyStatus.status === 'arrived';

    const remainingStopsCount = Math.max(1, totalStops - clampedStopIndex - 1);
    const nextStopEtaMins = isArrived
      ? 0
      : Math.max(2, Math.round(timeLeftMins / remainingStopsCount));

    const scheduledArrival =
      currentBooking.arrivalTime ?? matchedTrain?.arrivalTime ?? '07:58';
    const revisedEta = isDelayed
      ? addMinutesToTime(scheduledArrival, delayMins)
      : formatTime(scheduledArrival);

    const quickActions = [
      {
        label: 'Station Map',
        icon: Map,
        path: '/station-map',
        color: 'bg-blue-50 text-blue-600',
      },
      {
        label: 'Order Food',
        icon: Utensils,
        path: '/food',
        color: 'bg-amber-50 text-amber-600',
      },
      {
        label: 'Ask Saarthi',
        icon: MessageCircle,
        path: '/assistant',
        color: 'bg-indigo-50 text-indigo-600',
      },
      {
        label: 'Accessibility',
        icon: Accessibility,
        path: '/accessibility',
        color: 'bg-emerald-50 text-emerald-600',
      },
      {
        label: 'Seat Exchange',
        icon: ArrowLeftRight,
        path: '/seat-exchange',
        color: 'bg-purple-50 text-purple-600',
      },
    ];

    return (
      <div className="page-wrapper bg-gray-50">
        <PageHeader
          title="Live Journey"
          subtitle={`${journeyStatus.trainNumber ?? currentBooking.trainNumber ?? 'MAHSR 101'} • ${currentBooking.from ?? 'Mumbai (BKC)'} → ${currentBooking.to ?? 'Ahmedabad'}`}
          showBack={false}
          rightAction={
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-50 text-success-600 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse" />
              LIVE
            </span>
          }
        />

        <div className="p-4 space-y-4">
          {/* Simulated Prototype Banner */}
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-primary-50 border border-primary-100 text-primary-700 text-xs font-medium">
            <Radio className="w-4 h-4 shrink-0 animate-pulse text-primary-500" />
            <span>Simulated Live Journey Telemetry</span>
          </div>

          {/* Blue Gradient Active Journey Card */}
          <div className="rounded-2xl bg-gradient-to-br from-primary-700 via-primary-600 to-accent-500 text-white p-4 shadow-lg">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-primary-100 font-medium">
                  {journeyStatus.trainNumber ??
                    currentBooking.trainNumber ??
                    'MAHSR 101'}
                </p>
                <h2 className="text-lg font-bold leading-snug mt-0.5">
                  {journeyStatus.trainName ??
                    currentBooking.trainName ??
                    matchedTrain?.name ??
                    'Sabarmati Express Bullet'}
                </h2>
              </div>

              {isDelayed ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-100 text-xs font-semibold shrink-0">
                  <AlertTriangle className="w-3.5 h-3.5" />+{delayMins} min delayed
                </span>
              ) : isArrived ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 text-xs font-semibold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Arrived
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 text-xs font-semibold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  On Time
                </span>
              )}
            </div>

            {isDelayed && (
              <p className="text-xs text-amber-100 mt-1.5">
                Revised ETA at {currentBooking.to ?? 'Ahmedabad'}: {revisedEta}
              </p>
            )}

            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-primary-100 mb-1.5">
                <span>{currentBooking.from ?? 'Mumbai (BKC)'}</span>
                <span className="font-semibold text-white">
                  {journeyStatus.progressPercent}% Complete
                </span>
                <span>{currentBooking.to ?? 'Ahmedabad'}</span>
              </div>
              <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-700"
                  style={{ width: `${journeyStatus.progressPercent}%` }}
                />
              </div>
            </div>

            {/* Coach / Seat / Class */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/15 text-center">
              <div>
                <p className="text-[11px] text-primary-100">Coach</p>
                <p className="text-sm font-bold">{currentBooking.coach || 'E1'}</p>
              </div>
              <div>
                <p className="text-[11px] text-primary-100">Seat</p>
                <p className="text-sm font-bold truncate">
                  {currentBooking.seats?.join(', ') || 'E1-12A'}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-primary-100">Class</p>
                <p className="text-sm font-bold truncate">
                  {currentBooking.travelClass ||
                    currentBooking.selectedClass ||
                    'Executive'}
                </p>
              </div>
            </div>
          </div>

          {/* Live Stats Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="card p-3 text-center">
              <div className="w-8 h-8 rounded-xl bg-primary-50 text-primary-500 flex items-center justify-center mx-auto mb-1.5">
                <Gauge className="w-4 h-4" />
              </div>
              <p className="text-[11px] text-gray-500">Current Speed</p>
              <p className="text-sm font-bold text-gray-900 mt-0.5">
                {speedKmh} km/h
              </p>
            </div>
            <div className="card p-3 text-center">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center mx-auto mb-1.5">
                <Clock className="w-4 h-4" />
              </div>
              <p className="text-[11px] text-gray-500">Time Left</p>
              <p className="text-sm font-bold text-gray-900 mt-0.5">
                {timeLeftMins} min
              </p>
            </div>
            <div className="card p-3 text-center">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-1.5">
                <Navigation className="w-4 h-4" />
              </div>
              <p className="text-[11px] text-gray-500">Distance Left</p>
              <p className="text-sm font-bold text-gray-900 mt-0.5">
                {distanceLeftKm} km
              </p>
            </div>
          </div>

          {/* Smart Delay / Next Stop Card */}
          <div className="card">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary-600">
                Next Stop & Smart ETA
              </span>
              <span className="badge-primary">
                Platform {nextStopData?.platform ?? 2}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {journeyStatus.nextStation ||
                    resolveStationName(nextStopData?.station ?? 'Thane')}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {isArrived
                    ? 'Reached destination'
                    : `Arriving in ${nextStopEtaMins} min • Halt ${nextStopData?.stopDuration && nextStopData.stopDuration !== '-' ? nextStopData.stopDuration : '2m'}`}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-gray-400">Scheduled</p>
                <p className="text-sm font-semibold text-gray-800">
                  {formatTime(nextStopData?.arrivalTime ?? '06:14')}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Vertical Route Timeline */}
          <div className="card">
            <h3 className="text-sm font-bold text-gray-900 mb-3">
              Route Timeline
            </h3>
            <div className="space-y-0">
              {routeStops.map((stop, idx) => {
                const isCompleted = idx < clampedStopIndex || isArrived;
                const isCurrent = idx === clampedStopIndex && !isArrived;
                const isLast = idx === routeStops.length - 1;
                const isExpanded = selectedStopIdx === idx;
                const stationName = resolveStationName(stop.station);

                return (
                  <div key={`${stop.station}-${idx}`} className="relative flex gap-3">
                    {/* Vertical connector + node */}
                    <div className="flex flex-col items-center">
                      {isCompleted ? (
                        <div className="w-6 h-6 rounded-full bg-success-50 text-success-600 border border-success-500/40 flex items-center justify-center shrink-0 z-10">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                      ) : isCurrent ? (
                        <div className="w-7 h-7 rounded-full bg-primary-500 text-white flex items-center justify-center shrink-0 z-10 shadow-md ring-4 ring-primary-100 animate-pulse">
                          <TrainIcon className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center shrink-0 z-10">
                          <span className="w-2 h-2 rounded-full bg-gray-400" />
                        </div>
                      )}
                      {!isLast && (
                        <div
                          className={`w-0.5 flex-1 min-h-[24px] my-0.5 ${
                            isCompleted ? 'bg-success-500/50' : 'bg-gray-200'
                          }`}
                        />
                      )}
                    </div>

                    {/* Stop content */}
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedStopIdx(isExpanded ? null : idx)
                      }
                      className={`flex-1 text-left pb-4 transition-colors ${
                        isCurrent ? 'font-semibold' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm ${
                            isCurrent
                              ? 'text-primary-600 font-bold'
                              : isCompleted
                                ? 'text-gray-700 font-medium'
                                : 'text-gray-500'
                          }`}
                        >
                          {stationName}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatTime(stop.arrivalTime)}
                        </span>
                      </div>
                      {isExpanded && (
                        <div className="mt-1.5 px-2.5 py-1.5 rounded-lg bg-gray-50 border border-gray-100 text-xs text-gray-600 flex items-center justify-between">
                          <span>Platform {stop.platform}</span>
                          <span>
                            Halt:{' '}
                            {stop.stopDuration === '-'
                              ? 'Origin/Term'
                              : stop.stopDuration}
                          </span>
                        </div>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="text-sm font-bold text-gray-900 mb-3">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.path}
                    type="button"
                    onClick={() => navigate(action.path)}
                    className="flex items-center gap-2.5 p-3 rounded-xl border border-gray-100 bg-gray-50/60 hover:bg-gray-100 active:scale-[0.98] transition-all text-left"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${action.color}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-semibold text-gray-800 flex-1 truncate">
                      {action.label}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleStopJourney}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-danger-500/20 bg-danger-50 hover:bg-red-100/70 active:scale-[0.98] transition-all text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-danger-500/10 text-danger-600 flex items-center justify-center shrink-0">
                  <Power className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-danger-600 flex-1 truncate">
                  End Journey Mode
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper bg-gray-50">
      <PageHeader
        title="My Journey"
        subtitle="Manage your bookings & live trips"
        showBack={false}
      />

      <div className="p-4 space-y-4">
        {/* Tabs: Upcoming / Completed */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-gray-100 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('upcoming')}
            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'upcoming'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Upcoming ({upcomingBookings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('completed')}
            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'completed'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Completed ({completedBookings.length})
          </button>
        </div>

        {/* Bookings List */}
        {displayedBookings.length === 0 ? (
          <div className="space-y-3">
            <EmptyState
              icon={<TrainIcon className="w-7 h-7" />}
              title={
                activeTab === 'upcoming'
                  ? 'No upcoming journeys'
                  : 'No completed journeys'
              }
              description={
                activeTab === 'upcoming'
                  ? 'Book a high-speed bullet train or try our simulated live journey mode.'
                  : 'Your past MAHSR Connect journeys will appear here.'
              }
              actionLabel="Book a Train"
              onAction={() => navigate('/')}
            />
            {bookings.length === 0 && (
              <button
                type="button"
                onClick={() => handleDemoJourney()}
                className="w-full btn-secondary flex items-center justify-center gap-2 text-sm"
              >
                <Sparkles className="w-4 h-4 text-primary-500" />
                Demo Live Journey
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {displayedBookings.map((booking) => {
              const trainTitle =
                booking.trainName ??
                booking.train?.name ??
                'Shinkansen Bharat Express';
              const trainNum =
                booking.trainNumber ?? booking.train?.number ?? 'MAHSR 101';
              const fromStation = booking.from ?? 'Mumbai (BKC)';
              const toStation = booking.to ?? 'Ahmedabad';
              const depTime = formatTime(booking.departureTime ?? '07:00');
              const arrTime = formatTime(booking.arrivalTime ?? '09:07');

              return (
                <div key={booking.id} className="card space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-primary-600">
                        {trainNum}
                      </p>
                      <h3 className="text-base font-bold text-gray-900">
                        {trainTitle}
                      </h3>
                    </div>
                    <span
                      className={
                        booking.status === 'confirmed'
                          ? 'badge-success capitalize'
                          : booking.status === 'cancelled'
                            ? 'badge-danger capitalize'
                            : 'badge-primary capitalize'
                      }
                    >
                      {booking.status}
                    </span>
                  </div>

                  {/* Route */}
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                    <MapPin className="w-4 h-4 text-primary-500 shrink-0" />
                    <span className="truncate">{fromStation}</span>
                    <span className="text-gray-400">→</span>
                    <span className="truncate">{toStation}</span>
                  </div>

                  {/* Date, Time, Coach/Seat */}
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 bg-gray-50 rounded-xl p-2.5">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="truncate">{formatDate(booking.date)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="truncate">
                        {depTime} - {arrTime}
                      </span>
                    </div>
                    <div className="col-span-2 text-xs font-medium text-gray-700 pt-1 border-t border-gray-200/60">
                      Coach {booking.coach} • Seat{' '}
                      {booking.seats?.join(', ') || 'Assigned'} •{' '}
                      {booking.travelClass ??
                        booking.selectedClass ??
                        'Executive'}
                    </div>
                  </div>

                  {/* Card Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate(`/ticket/${booking.id}`)}
                      className="btn-secondary py-2.5 px-3 text-xs flex items-center justify-center gap-1.5"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      View QR Ticket
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartJourney(booking)}
                      className="btn-primary py-2.5 px-3 text-xs flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Enter Journey Mode
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDemoJourney(booking)}
                    className="w-full btn-ghost py-2 text-xs flex items-center justify-center gap-1.5 border border-primary-100"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Demo Live Journey
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
