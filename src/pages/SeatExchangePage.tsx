import { useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  Info,
  PlusCircle,
  Sparkles,
  TrainFront,
  User,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../components/common/Toast';
import { useAppStore } from '../store/useAppStore';
import type { SeatExchangeRequest } from '../types';

type TabKey = 'browse' | 'my';

export default function SeatExchangePage() {
  const { showToast } = useToast();

  const activeBooking = useAppStore((state) => state.activeBooking);
  const userProfile = useAppStore((state) => state.userProfile);
  const seatExchangeRequests = useAppStore(
    (state) => state.seatExchangeRequests
  );
  const addSeatExchangeRequest = useAppStore(
    (state) => state.addSeatExchangeRequest
  );
  const updateSeatExchangeStatus = useAppStore(
    (state) => state.updateSeatExchangeStatus
  );
  const addNotification = useAppStore((state) => state.addNotification);

  const [activeTab, setActiveTab] = useState<TabKey>('browse');
  const [desiredCoach, setDesiredCoach] = useState<string>('A3');
  const [desiredSeat, setDesiredSeat] = useState<string>('');
  const [reason, setReason] = useState<string>('');

  const currentCoach = activeBooking?.coach ?? 'A3';
  const currentSeatNumber =
    activeBooking?.seats?.[0]?.replace(`${currentCoach}-`, '') ?? '12A';
  const currentSeatLabel = `Coach ${currentCoach} • Seat ${currentSeatNumber}`;

  const browseRequests = seatExchangeRequests.filter((req) => !req.isMine);
  const myRequests = seatExchangeRequests.filter((req) => req.isMine);

  const handleAcceptSwap = (req: SeatExchangeRequest) => {
    updateSeatExchangeStatus(req.id, 'accepted');
    addNotification({
      id: `notif-swap-${Date.now()}`,
      type: 'seat',
      title: 'Seat Swap Accepted',
      message: `You accepted ${req.requesterName ?? 'passenger'}'s swap for ${req.currentSeat ?? req.fromSeat ?? 'their seat'}.`,
      timestamp: 'Just now',
      read: false,
      actionUrl: '/seat-exchange',
      category: 'service',
      isToday: true,
    });
    showToast(
      `Swap accepted with ${req.requesterName ?? 'passenger'} (Simulation)`,
      'success'
    );
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSeat = desiredSeat.trim().toUpperCase();
    const cleanedCoach = desiredCoach.trim().toUpperCase() || currentCoach;

    if (!cleanedSeat) {
      showToast('Please enter a desired seat number', 'error');
      return;
    }

    const newReq: SeatExchangeRequest = {
      id: `sex-${Date.now()}`,
      pnr: activeBooking?.pnr ?? 'PNR48291034',
      requesterName: userProfile.name || 'Pratham Shah',
      currentSeat: `${currentCoach}-${currentSeatNumber}`,
      requestedSeat: `${cleanedCoach}-${cleanedSeat}`,
      fromCoach: currentCoach,
      toCoach: cleanedCoach,
      reason: reason.trim() || 'Prefer adjacent seating with travel companion',
      status: 'pending',
      isMine: true,
      createdAt: new Date().toISOString(),
    };

    addSeatExchangeRequest(newReq);
    setDesiredSeat('');
    setReason('');
    setActiveTab('my');
    showToast('Seat exchange request posted!', 'success');
  };

  const renderStatusBadge = (status: SeatExchangeRequest['status']) => {
    if (status === 'accepted') {
      return <span className="badge-success">Accepted</span>;
    }
    if (status === 'declined') {
      return <span className="badge-danger">Declined</span>;
    }
    return <span className="badge-warning">Pending</span>;
  };

  return (
    <div className="page-wrapper bg-gray-50 min-h-screen">
      <PageHeader
        title="Seat Exchange"
        subtitle="Peer-to-peer seat swap board"
      />

      <main className="px-4 py-4 space-y-4">
        {/* Prototype Simulation Disclaimer */}
        <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-warning-50 border border-warning-500/30">
          <Info className="w-4 h-4 text-warning-600 shrink-0 mt-0.5" />
          <p className="text-xs font-semibold text-warning-600 leading-snug">
            Prototype Simulation — Not an official railway approval
          </p>
        </div>

        {/* Current Booked Seat Card */}
        <section className="card-elevated gradient-header text-white border-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium text-white/80 uppercase tracking-wider">
              Current Booked Seat
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold">
              <TrainFront className="w-3 h-3" />
              {activeBooking?.trainNumber ?? 'MAHSR 101'}
            </span>
          </div>
          <p className="text-lg font-bold">{currentSeatLabel}</p>
          <p className="text-xs text-white/80 mt-1">
            {activeBooking
              ? `${activeBooking.from} → ${activeBooking.to} • PNR ${activeBooking.pnr}`
              : 'Mumbai (BKC) → Ahmedabad • Sample Booking'}
          </p>
        </section>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-white rounded-t-2xl px-2">
          <button
            type="button"
            onClick={() => setActiveTab('browse')}
            className={`flex-1 py-3 text-xs transition-colors ${
              activeTab === 'browse' ? 'tab-active' : 'tab-inactive'
            }`}
          >
            Browse Requests ({browseRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('my')}
            className={`flex-1 py-3 text-xs transition-colors ${
              activeTab === 'my' ? 'tab-active' : 'tab-inactive'
            }`}
          >
            My Requests ({myRequests.length})
          </button>
        </div>

        {activeTab === 'browse' ? (
          <section className="space-y-3">
            {browseRequests.length === 0 ? (
              <EmptyState
                icon={<ArrowLeftRight className="w-6 h-6" />}
                title="No Swap Requests Yet"
                description="There are currently no passenger seat exchange offers on your train."
              />
            ) : (
              browseRequests.map((req) => (
                <div key={req.id} className="card space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">
                          {req.requesterName ?? req.fromPassenger ?? 'Passenger'}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          PNR: {req.pnr ?? 'MHSR-SIM'}
                        </p>
                      </div>
                    </div>
                    {renderStatusBadge(req.status)}
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-gray-50 text-xs">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold block">
                        Current Seat
                      </span>
                      <span className="font-bold text-gray-900">
                        {req.currentSeat ?? req.fromSeat ?? 'E1-14C'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold block">
                        Desired Seat
                      </span>
                      <span className="font-bold text-primary-600">
                        {req.requestedSeat ?? req.toSeat ?? 'E1-12A'}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed">
                    <span className="font-semibold text-gray-800">Reason: </span>
                    {req.reason}
                  </p>

                  {req.status === 'pending' ? (
                    <button
                      type="button"
                      onClick={() => handleAcceptSwap(req)}
                      className="btn-primary w-full py-2.5 text-xs flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Accept Swap
                    </button>
                  ) : (
                    <div className="text-center py-2 rounded-xl bg-success-50 text-success-600 text-xs font-semibold">
                      Swap {req.status} (Simulated)
                    </div>
                  )}
                </div>
              ))
            )}
          </section>
        ) : (
          <section className="space-y-4">
            {/* Submit New Request Form */}
            <div className="card space-y-3">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-primary-500" />
                <h2 className="text-sm font-bold text-gray-900">
                  Submit New Swap Request
                </h2>
              </div>

              <form onSubmit={handleSubmitRequest} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="desired-coach"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Desired Coach
                    </label>
                    <input
                      id="desired-coach"
                      type="text"
                      value={desiredCoach}
                      onChange={(e) => setDesiredCoach(e.target.value)}
                      placeholder="e.g. A3 or E1"
                      className="input-field text-sm py-2.5"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="desired-seat"
                      className="block text-xs font-semibold text-gray-700 mb-1"
                    >
                      Desired Seat
                    </label>
                    <input
                      id="desired-seat"
                      type="text"
                      value={desiredSeat}
                      onChange={(e) => setDesiredSeat(e.target.value)}
                      placeholder="e.g. 14F"
                      className="input-field text-sm py-2.5"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="swap-reason"
                    className="block text-xs font-semibold text-gray-700 mb-1"
                  >
                    Reason
                  </label>
                  <textarea
                    id="swap-reason"
                    rows={2}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="E.g., Prefer window seat or sitting near family..."
                    className="input-field text-sm py-2.5 resize-none"
                  />
                </div>

                <button type="submit" className="btn-primary w-full text-xs py-2.5">
                  Submit Swap Request
                </button>
              </form>
            </div>

            {/* User's Submitted Requests */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
                Your Submitted Requests
              </h3>
              {myRequests.length === 0 ? (
                <EmptyState
                  icon={<Sparkles className="w-6 h-6" />}
                  title="No Personal Requests"
                  description="Use the form above to request a seat swap with another passenger."
                />
              ) : (
                myRequests.map((req) => (
                  <div key={req.id} className="card space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900">
                        {req.currentSeat} → {req.requestedSeat}
                      </span>
                      {renderStatusBadge(req.status)}
                    </div>
                    <p className="text-xs text-gray-600">{req.reason}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
