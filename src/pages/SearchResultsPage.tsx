import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  MapPin,
  Train as TrainIcon,
  Zap,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { searchTrains } from '../data/trains';
import { getStationById } from '../data/stations';
import { PageHeader } from '../components/layout/PageHeader';
import { EmptyState } from '../components/common/EmptyState';
import { formatCurrency, formatDate } from '../utils/helpers';
import type { Train, TrainClassType } from '../types';

type FilterTab = 'all' | 'fastest' | 'cheapest';

const CLASS_SHORT_LABELS: Record<TrainClassType, string> = {
  business: 'Business',
  firstClass: 'First Class',
  standard: 'Standard',
};

function parseDurationMinutes(duration: string): number {
  const hoursMatch = duration.match(/(\d+)\s*h/i);
  const minsMatch = duration.match(/(\d+)\s*m/i);
  const hours = hoursMatch ? Number.parseInt(hoursMatch[1], 10) : 0;
  const mins = minsMatch ? Number.parseInt(minsMatch[1], 10) : 0;
  return hours * 60 + mins;
}

function getLowestFare(train: Train): number {
  if (train.classes.length === 0) return 0;
  return Math.min(...train.classes.map((cls) => cls.fare));
}

function getStationDisplayName(stationIdOrName: string): string {
  const station = getStationById(stationIdOrName);
  return station ? station.name : stationIdOrName;
}

export default function SearchResultsPage() {
  const navigate = useNavigate();
  const { searchParams, setSelectedTrain, setSelectedClass } = useAppStore();
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [pickedClasses, setPickedClasses] = useState<Record<string, TrainClassType>>({});

  const rawTrains = useMemo(
    () => searchTrains(searchParams.from, searchParams.to, searchParams.date),
    [searchParams.from, searchParams.to, searchParams.date]
  );

  const filteredTrains = useMemo(() => {
    const list = [...rawTrains];
    if (activeFilter === 'fastest') {
      list.sort(
        (a, b) => parseDurationMinutes(a.duration) - parseDurationMinutes(b.duration)
      );
    } else if (activeFilter === 'cheapest') {
      list.sort((a, b) => getLowestFare(a) - getLowestFare(b));
    }
    return list;
  }, [rawTrains, activeFilter]);

  const handleSelectTrain = (train: Train, explicitClass?: TrainClassType) => {
    const chosenClass =
      explicitClass ??
      pickedClasses[train.id] ??
      train.classes.find((c) => c.type === 'standard')?.type ??
      train.classes[0]?.type ??
      'standard';

    setSelectedTrain(train);
    setSelectedClass(chosenClass);
    navigate('/booking');
  };

  const handlePickClassPill = (trainId: string, classType: TrainClassType) => {
    setPickedClasses((prev) => ({
      ...prev,
      [trainId]: classType,
    }));
  };

  const formattedDate = formatDate(searchParams.date);
  const passengerLabel = `${searchParams.passengers} ${
    searchParams.passengers === 1 ? 'Passenger' : 'Passengers'
  }`;

  return (
    <div className="page-wrapper bg-gray-50">
      <PageHeader
        title={`${searchParams.from} → ${searchParams.to}`}
        subtitle={`${formattedDate} • ${passengerLabel}`}
        showBack
        onBack={() => navigate(-1)}
        rightAction={
          <span className="badge-primary font-semibold">
            {filteredTrains.length} {filteredTrains.length === 1 ? 'Train' : 'Trains'}
          </span>
        }
      />

      {/* Filter Tabs */}
      <div className="sticky top-[61px] z-20 bg-white border-b border-gray-100 px-4 py-2.5">
        <div className="grid grid-cols-3 gap-2 bg-gray-100 p-1 rounded-xl">
          {(
            [
              { id: 'all', label: 'All', icon: TrainIcon },
              { id: 'fastest', label: 'Fastest', icon: Zap },
              { id: 'cheapest', label: 'Cheapest', icon: Sparkles },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results List */}
      <div className="px-4 py-4 space-y-3.5">
        {filteredTrains.length === 0 ? (
          <EmptyState
            icon={<TrainIcon className="w-7 h-7" />}
            title="No bullet trains found"
            description={`No direct MAHSR services matched ${searchParams.from} to ${searchParams.to} on ${formattedDate}.`}
            actionLabel="Modify Search"
            onAction={() => navigate('/')}
          />
        ) : (
          filteredTrains.map((train) => {
            const isDelayed =
              train.status.toLowerCase().includes('delayed') ||
              (train.delayMinutes !== undefined && train.delayMinutes > 0);
            const selectedPill =
              pickedClasses[train.id] ??
              train.classes.find((c) => c.type === 'standard')?.type ??
              train.classes[0]?.type ??
              'standard';

            return (
              <div
                key={train.id}
                className="card hover:border-primary-200 transition-all duration-200 space-y-3.5 animate-fade-in"
              >
                {/* Top Row: Number, Name & Status */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-primary-50 text-primary-700 tracking-wide">
                        {train.number}
                      </span>
                      <span className="text-[11px] text-gray-400 truncate">
                        {train.type}
                      </span>
                    </div>
                    <h2 className="text-sm font-bold text-gray-900 mt-1 truncate">
                      {train.name}
                    </h2>
                  </div>

                  <span
                    className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      isDelayed
                        ? 'bg-warning-50 text-warning-600'
                        : 'bg-success-50 text-success-600'
                    }`}
                  >
                    {isDelayed ? (
                      <AlertTriangle className="w-3 h-3" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3" />
                    )}
                    {train.status}
                  </span>
                </div>

                {/* Timing & Route Bar */}
                <div className="flex items-center justify-between bg-gray-50/80 rounded-xl px-3 py-2.5">
                  <div>
                    <p className="text-base font-extrabold text-gray-900 leading-none">
                      {train.departureTime}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1 truncate max-w-[100px]">
                      {getStationDisplayName(train.origin)}
                    </p>
                  </div>

                  <div className="flex-1 flex flex-col items-center px-3">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-gray-600">
                      <Clock className="w-3 h-3 text-primary-500" />
                      <span>{train.duration}</span>
                    </div>
                    <div className="w-full flex items-center gap-1 my-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-500 shrink-0" />
                      <div className="flex-1 h-[2px] bg-gradient-to-r from-primary-400 to-primary-600 rounded-full" />
                      <ArrowRight className="w-3 h-3 text-primary-600 shrink-0" />
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-gray-500">
                      <MapPin className="w-3 h-3 text-gray-400" />
                      <span>{train.stops.length} stops</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-extrabold text-gray-900 leading-none">
                      {train.arrivalTime}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1 truncate max-w-[100px]">
                      {getStationDisplayName(train.destination)}
                    </p>
                  </div>
                </div>

                {/* Class Pills with Fares */}
                <div className="grid grid-cols-3 gap-2">
                  {train.classes.map((cls) => {
                    const isPicked = selectedPill === cls.type;
                    const shortLabel = CLASS_SHORT_LABELS[cls.type] ?? cls.name;
                    return (
                      <button
                        key={cls.type}
                        type="button"
                        onClick={() => handlePickClassPill(train.id, cls.type)}
                        className={`text-left p-2 rounded-xl border transition-all ${
                          isPicked
                            ? 'border-primary-500 bg-primary-50/70 ring-1 ring-primary-500/30'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <p
                          className={`text-[11px] font-semibold truncate ${
                            isPicked ? 'text-primary-700' : 'text-gray-700'
                          }`}
                        >
                          {shortLabel}
                        </p>
                        <p className="text-xs font-extrabold text-gray-900 mt-0.5">
                          {formatCurrency(cls.fare)}
                        </p>
                        <p className="text-[10px] text-success-600 font-medium mt-0.5">
                          {cls.available} left
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Select Train Button */}
                <button
                  type="button"
                  onClick={() => handleSelectTrain(train, selectedPill)}
                  className="btn-primary w-full py-2.5 text-sm flex items-center justify-center gap-2"
                >
                  <span>Select Train</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
