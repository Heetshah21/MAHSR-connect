import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ShieldCheck,
  Download,
  RefreshCw,
  Play,
  Train as TrainIcon,
  Calendar,
  Clock,
  User,
  Ticket,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { PageHeader } from '../components/layout/PageHeader';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../components/common/Toast';
import { formatDate, formatTime, generateQRData } from '../utils/helpers';

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const bookings = useAppStore((state) => state.bookings);
  const activeBooking = useAppStore((state) => state.activeBooking);
  const startJourney = useAppStore((state) => state.startJourney);

  const [qrTimestamp, setQrTimestamp] = useState<number>(() => Date.now());

  const booking =
    bookings.find((b) => b.id === id || b.pnr === id) ??
    activeBooking ??
    bookings[0] ??
    null;

  if (!booking) {
    return (
      <div className="page-wrapper bg-gray-50">
        <PageHeader title="E-Ticket" />
        <div className="p-4">
          <EmptyState
            icon={<Ticket className="w-7 h-7" />}
            title="Ticket not found"
            description="We could not locate this ticket in your bookings."
            actionLabel="Go to My Journey"
            onAction={() => navigate('/journey')}
          />
        </div>
      </div>
    );
  }

  const qrValue = generateQRData({
    ...booking,
    tokenTimestamp: qrTimestamp,
  });

  const handlePrintOrDownload = () => {
    showToast('Preparing digital ticket for print / download', 'info');
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const handleRegenerateQR = () => {
    setQrTimestamp(Date.now());
    showToast('QR code regenerated with fresh security token', 'success');
  };

  const handleEnterJourneyMode = () => {
    startJourney(booking);
    showToast('Entered Live Journey Mode', 'success');
    navigate('/journey');
  };

  const trainName =
    booking.trainName ?? booking.train?.name ?? 'Shinkansen Bharat Express';
  const trainNumber =
    booking.trainNumber ?? booking.train?.number ?? 'MAHSR 101';
  const travelClass =
    booking.travelClass ?? booking.selectedClass ?? 'Executive';

  return (
    <div className="page-wrapper bg-gray-50">
      <PageHeader title="Digital Ticket" subtitle={`PNR ${booking.pnr}`} />

      <div className="p-4 space-y-4">
        {/* Digital Ticket Card */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-md overflow-hidden">
          {/* MAHSR Connect Header */}
          <div className="bg-gradient-to-r from-primary-700 via-primary-600 to-accent-500 text-white px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <TrainIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-primary-100 font-medium">
                  MAHSR Connect
                </p>
                <h2 className="text-sm font-bold leading-tight">{trainName}</h2>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 text-xs font-semibold capitalize">
              {booking.status}
            </span>
          </div>

          <div className="p-5 space-y-5">
            {/* Route & Schedule */}
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-gray-400 font-medium">
                  From
                </p>
                <p className="text-base font-bold text-gray-900">
                  {booking.from ?? 'Mumbai (BKC)'}
                </p>
                <p className="text-xs text-primary-600 font-semibold mt-0.5">
                  {formatTime(booking.departureTime ?? '07:00')}
                </p>
              </div>

              <div className="flex flex-col items-center px-2">
                <span className="text-[10px] font-semibold text-gray-400">
                  {trainNumber}
                </span>
                <div className="w-14 h-[1px] bg-gray-300 my-1 relative">
                  <span className="absolute right-0 -top-1 text-gray-400 text-[10px]">
                    ▶
                  </span>
                </div>
                <span className="text-[10px] text-gray-500">{travelClass}</span>
              </div>

              <div className="text-right">
                <p className="text-[11px] uppercase tracking-wider text-gray-400 font-medium">
                  To
                </p>
                <p className="text-base font-bold text-gray-900">
                  {booking.to ?? 'Ahmedabad'}
                </p>
                <p className="text-xs text-primary-600 font-semibold mt-0.5">
                  {formatTime(booking.arrivalTime ?? '09:07')}
                </p>
              </div>
            </div>

            {/* Date & Time Row */}
            <div className="flex items-center justify-between text-xs text-gray-600 bg-gray-50 rounded-xl px-3.5 py-2.5">
              <span className="flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-primary-500" />
                {formatDate(booking.date)}
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-primary-500" />
                {formatTime(booking.departureTime ?? '07:00')}
              </span>
            </div>

            {/* QR Code Section */}
            <div className="flex flex-col items-center justify-center py-3 border-y border-dashed border-gray-200">
              <div className="p-3 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <QRCodeSVG
                  value={qrValue}
                  size={188}
                  level="M"
                  includeMargin
                />
              </div>

              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-50 text-success-600 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Secure QR • Verified for Boarding
              </div>
            </div>

            {/* Ticket Details Grid */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-gray-50 rounded-xl p-2.5">
                <p className="text-[11px] text-gray-400">Ticket ID</p>
                <p className="text-xs font-bold text-gray-900 mt-0.5 truncate">
                  {booking.id}
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-2.5">
                <p className="text-[11px] text-gray-400">PNR</p>
                <p className="text-xs font-bold text-gray-900 mt-0.5 truncate">
                  {booking.pnr}
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-2.5">
                <p className="text-[11px] text-gray-400">Class</p>
                <p className="text-xs font-bold text-gray-900 mt-0.5 truncate">
                  {travelClass}
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-2.5 col-span-1">
                <p className="text-[11px] text-gray-400">Coach</p>
                <p className="text-xs font-bold text-gray-900 mt-0.5">
                  {booking.coach}
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-2.5 col-span-2">
                <p className="text-[11px] text-gray-400">Seat(s)</p>
                <p className="text-xs font-bold text-gray-900 mt-0.5 truncate">
                  {booking.seats?.join(', ') || 'Assigned'}
                </p>
              </div>
            </div>

            {/* Passenger List */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                Passengers ({booking.passengers.length})
              </h3>
              <div className="space-y-2">
                {booking.passengers.map((pax, index) => (
                  <div
                    key={pax.id ?? `${pax.name}-${index}`}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-900 truncate">
                          {pax.name}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          {pax.age} yrs • {pax.gender} • {pax.idType}:{' '}
                          {pax.idNumber}
                        </p>
                      </div>
                    </div>
                    <span className="badge-primary shrink-0">
                      {pax.seat ?? booking.seats[index] ?? booking.coach}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handlePrintOrDownload}
              className="btn-secondary py-3 px-3 text-xs flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              Download / Print
            </button>
            <button
              type="button"
              onClick={handleRegenerateQR}
              className="btn-secondary py-3 px-3 text-xs flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" />
              Regenerate QR
            </button>
          </div>

          <button
            type="button"
            onClick={handleEnterJourneyMode}
            className="w-full btn-primary py-3 text-sm flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4" />
            Enter Journey Mode
          </button>
        </div>
      </div>
    </div>
  );
}
