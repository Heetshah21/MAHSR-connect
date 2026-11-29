import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Accessibility,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  DoorOpen,
  Eye,
  MapPin,
  PhoneCall,
  ShieldAlert,
  Sparkles,
  Type,
  UserCheck,
  Users,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Modal } from '../components/common/Modal';
import { useToast } from '../components/common/Toast';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../hooks/useTranslation';
import { stations } from '../data/stations';
import type { AssistanceRequest } from '../types';

interface AssistanceTypeOption {
  id: string;
  title: string;
  description: string;
  icon: typeof Accessibility;
  colorClass: string;
  bgClass: string;
}

const ASSISTANCE_TYPES: AssistanceTypeOption[] = [
  {
    id: 'Wheelchair Assistance',
    title: 'Wheelchair Assistance',
    description: 'Dedicated wheelchair & escort from gate to coach seat.',
    icon: Accessibility,
    colorClass: 'text-primary-600',
    bgClass: 'bg-primary-50',
  },
  {
    id: 'Staff Support',
    title: 'Staff Support',
    description: 'Trained station staff for elderly or solo travelers.',
    icon: Users,
    colorClass: 'text-accent-500',
    bgClass: 'bg-indigo-50',
  },
  {
    id: 'Guided Navigation',
    title: 'Guided Navigation',
    description: 'Audio & visual step-by-step escort to your platform.',
    icon: Compass,
    colorClass: 'text-success-600',
    bgClass: 'bg-success-50',
  },
  {
    id: 'Entry/Exit Assistance',
    title: 'Entry/Exit Assistance',
    description: 'Priority boarding ramp & luggage handoff at doors.',
    icon: DoorOpen,
    colorClass: 'text-warning-600',
    bgClass: 'bg-warning-50',
  },
];

const STATUS_STEPS: {
  key: AssistanceRequest['status'];
  label: string;
  description: string;
}[] = [
  {
    key: 'submitted',
    label: 'Submitted',
    description: 'Request logged with station accessibility desk',
  },
  {
    key: 'accepted',
    label: 'Accepted by Staff',
    description: 'Dedicated coordinator assigned to your booking',
  },
  {
    key: 'on-the-way',
    label: 'Assistance On The Way',
    description: 'Staff member is heading to your meeting point',
  },
  {
    key: 'completed',
    label: 'Completed',
    description: 'Assistance successfully fulfilled',
  },
];

const STAFF_NAMES = [
  'Rajesh Kumar',
  'Sunita Verma',
  'Vikram Patel',
  'Meera Deshmukh',
];

export default function AccessibilityPage() {
  const { showToast } = useToast();
  const { t } = useTranslation();

  const fontSize = useAppStore((state) => state.fontSize);
  const highContrast = useAppStore((state) => state.highContrast);
  const setFontSize = useAppStore((state) => state.setFontSize);
  const setHighContrast = useAppStore((state) => state.setHighContrast);
  const assistanceRequests = useAppStore((state) => state.assistanceRequests);
  const addAssistanceRequest = useAppStore(
    (state) => state.addAssistanceRequest
  );
  const updateAssistanceStatus = useAppStore(
    (state) => state.updateAssistanceStatus
  );
  const addNotification = useAppStore((state) => state.addNotification);

  const [selectedType, setSelectedType] = useState<string>(
    ASSISTANCE_TYPES[0].id
  );
  const [station, setStation] = useState<string>(
    stations[0]?.name ?? 'Mumbai (BKC)'
  );
  const [dateTime, setDateTime] = useState<string>('2026-12-05T06:30');
  const [notes, setNotes] = useState<string>('');
  const [isSosOpen, setIsSosOpen] = useState<boolean>(false);

  const isLargeText = fontSize !== 'normal';

  const handleToggleHighContrast = () => {
    const next = !highContrast;
    setHighContrast(next);
    showToast(
      next ? 'High Contrast Mode enabled' : 'High Contrast Mode disabled',
      'info'
    );
  };

  const handleToggleLargerText = () => {
    const next = isLargeText ? 'normal' : 'large';
    setFontSize(next);
    showToast(
      next === 'large' ? 'Larger Text enabled' : 'Normal Text restored',
      'info'
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const assignedStaff =
      STAFF_NAMES[assistanceRequests.length % STAFF_NAMES.length];
    const newRequest: AssistanceRequest = {
      id: `assist-${Date.now()}`,
      type: selectedType,
      station,
      dateTime,
      status: 'submitted',
      notes: notes.trim() || 'Standard step-free boarding support requested.',
      assignedStaff,
      createdAt: new Date().toISOString(),
    };

    addAssistanceRequest(newRequest);

    addNotification({
      id: `notif-assist-${Date.now()}`,
      type: 'accessibility',
      title: `${selectedType} Requested`,
      message: `Your ${selectedType.toLowerCase()} request at ${station} has been submitted. Assigned coordinator: ${assignedStaff}.`,
      timestamp: 'Just now',
      read: false,
      actionUrl: '/accessibility',
      category: 'service',
      isToday: true,
    });

    setNotes('');
    showToast(t('assistance', 'requestSubmitted'), 'success');
  };

  const handleSimulateNextStep = (req: AssistanceRequest) => {
    const currentIndex = STATUS_STEPS.findIndex((s) => s.key === req.status);
    if (currentIndex === -1 || currentIndex >= STATUS_STEPS.length - 1) {
      return;
    }
    const nextStep = STATUS_STEPS[currentIndex + 1];
    updateAssistanceStatus(req.id, nextStep.key);
    showToast(`Status updated: ${nextStep.label}`, 'success');
  };

  const latestRequest = assistanceRequests[0] ?? null;

  return (
    <div
      className={`page-wrapper min-h-screen transition-colors ${
        highContrast ? 'bg-slate-950 text-white' : 'bg-gray-50 text-gray-900'
      } ${fontSize === 'xlarge' ? 'text-lg' : fontSize === 'large' ? 'text-base' : 'text-sm'}`}
    >
      <PageHeader
        title="Accessibility Suite"
        subtitle="Step-free support & inclusive travel"
        rightAction={
          <button
            type="button"
            onClick={() => setIsSosOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-danger-500 hover:bg-danger-600 text-white text-xs font-semibold shadow-sm active:scale-95 transition-all"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            SOS
          </button>
        }
      />

      <main className="px-4 py-4 space-y-5">
        {/* Quick Accessibility Toggles */}
        <section
          className={`rounded-2xl p-4 border ${
            highContrast
              ? 'bg-slate-900 border-yellow-400 text-white'
              : 'bg-white border-gray-100 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary-500" />
              Display & Comfort Controls
            </h2>
            <span className="badge-primary">Synced</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleToggleHighContrast}
              aria-pressed={highContrast}
              className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                highContrast
                  ? 'bg-yellow-400 text-slate-950 border-yellow-300 font-bold'
                  : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-800'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Eye className="w-4 h-4 shrink-0" />
                <span className="text-xs font-semibold truncate">
                  High Contrast
                </span>
              </div>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                  highContrast
                    ? 'bg-slate-950 text-yellow-300'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {highContrast ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleLargerText}
              aria-pressed={isLargeText}
              className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                isLargeText
                  ? 'bg-primary-500 text-white border-primary-600 font-bold'
                  : highContrast
                    ? 'bg-slate-800 border-slate-700 text-white'
                    : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-800'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Type className="w-4 h-4 shrink-0" />
                <span className="text-xs font-semibold truncate">
                  Larger Text
                </span>
              </div>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                  isLargeText
                    ? 'bg-white/20 text-white'
                    : highContrast
                      ? 'bg-slate-700 text-gray-200'
                      : 'bg-gray-200 text-gray-600'
                }`}
              >
                {isLargeText ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        </section>

        {/* Quick Links: Step-Free Map & Emergency SOS */}
        <section className="grid grid-cols-2 gap-3">
          <Link
            to="/station-map"
            className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all active:scale-[0.98] ${
              highContrast
                ? 'bg-slate-900 border-slate-700 text-white hover:border-yellow-400'
                : 'bg-white border-gray-100 shadow-sm hover:border-primary-200'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">Step-Free Map</p>
              <p
                className={`text-[11px] truncate ${
                  highContrast ? 'text-gray-300' : 'text-gray-500'
                }`}
              >
                Lifts & ramps
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setIsSosOpen(true)}
            className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all active:scale-[0.98] ${
              highContrast
                ? 'bg-red-950 border-red-400 text-white'
                : 'bg-danger-50 border-danger-500/20 hover:bg-red-100/70'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-danger-500 text-white flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p
                className={`text-xs font-bold truncate ${
                  highContrast ? 'text-white' : 'text-danger-600'
                }`}
              >
                Emergency SOS
              </p>
              <p
                className={`text-[11px] truncate ${
                  highContrast ? 'text-red-200' : 'text-red-500'
                }`}
              >
                24/7 rapid help
              </p>
            </div>
          </button>
        </section>

        {/* 4 Assistance Type Cards */}
        <section>
          <h2 className="text-sm font-bold mb-2.5">Select Assistance Type</h2>
          <div className="grid grid-cols-2 gap-3">
            {ASSISTANCE_TYPES.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedType(item.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all active:scale-[0.98] ${
                    isSelected
                      ? highContrast
                        ? 'bg-slate-800 border-yellow-400 ring-2 ring-yellow-400/40'
                        : 'bg-primary-50/60 border-primary-500 ring-2 ring-primary-500/20 shadow-sm'
                      : highContrast
                        ? 'bg-slate-900 border-slate-700 hover:border-slate-500'
                        : 'bg-white border-gray-100 shadow-sm hover:border-gray-200'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl ${item.bgClass} ${item.colorClass} flex items-center justify-center mb-2.5`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold leading-snug">{item.title}</p>
                  <p
                    className={`text-[11px] mt-1 leading-relaxed ${
                      highContrast ? 'text-gray-300' : 'text-gray-500'
                    }`}
                  >
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Request Form */}
        <section
          className={`rounded-2xl p-4 border ${
            highContrast
              ? 'bg-slate-900 border-slate-700'
              : 'bg-white border-gray-100 shadow-sm'
          }`}
        >
          <h2 className="text-sm font-bold mb-3">
            Book Special Assistance ({selectedType})
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label
                htmlFor="assist-station"
                className={`block text-xs font-semibold mb-1.5 ${
                  highContrast ? 'text-gray-200' : 'text-gray-700'
                }`}
              >
                Station
              </label>
              <select
                id="assist-station"
                value={station}
                onChange={(e) => setStation(e.target.value)}
                className={`input-field text-sm py-2.5 ${
                  highContrast
                    ? 'bg-slate-800 border-slate-600 text-white'
                    : ''
                }`}
              >
                {stations.map((st) => (
                  <option key={st.id} value={st.name}>
                    {st.name} ({st.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="assist-datetime"
                className={`block text-xs font-semibold mb-1.5 ${
                  highContrast ? 'text-gray-200' : 'text-gray-700'
                }`}
              >
                Date & Time
              </label>
              <input
                id="assist-datetime"
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                required
                className={`input-field text-sm py-2.5 ${
                  highContrast
                    ? 'bg-slate-800 border-slate-600 text-white'
                    : ''
                }`}
              />
            </div>

            <div>
              <label
                htmlFor="assist-notes"
                className={`block text-xs font-semibold mb-1.5 ${
                  highContrast ? 'text-gray-200' : 'text-gray-700'
                }`}
              >
                Additional Notes
              </label>
              <textarea
                id="assist-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="E.g., Arrival at Gate 2, need ramp access to Coach E1..."
                className={`input-field text-sm py-2.5 resize-none ${
                  highContrast
                    ? 'bg-slate-800 border-slate-600 text-white placeholder-gray-400'
                    : ''
                }`}
              />
            </div>

            <button type="submit" className="btn-primary w-full text-sm">
              Submit Assistance Request
            </button>
          </form>
        </section>

        {/* Active Request Status Timeline */}
        <section
          className={`rounded-2xl p-4 border ${
            highContrast
              ? 'bg-slate-900 border-slate-700'
              : 'bg-white border-gray-100 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold">Active Request Timeline</h2>
              <p
                className={`text-[11px] ${
                  highContrast ? 'text-gray-300' : 'text-gray-500'
                }`}
              >
                Live staff coordination status
              </p>
            </div>
            {latestRequest && (
              <span className="badge-primary capitalize">
                {latestRequest.status.replace(/-/g, ' ')}
              </span>
            )}
          </div>

          {!latestRequest ? (
            <div
              className={`rounded-xl p-4 text-center border border-dashed ${
                highContrast
                  ? 'border-slate-700 text-gray-300'
                  : 'border-gray-200 text-gray-500 bg-gray-50/60'
              }`}
            >
              <Clock className="w-6 h-6 mx-auto mb-1.5 opacity-60" />
              <p className="text-xs font-medium">
                Submit a request above to track live assistance progression.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className={`p-3 rounded-xl text-xs space-y-1 ${
                  highContrast ? 'bg-slate-800' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between font-semibold">
                  <span>{latestRequest.type}</span>
                  <span>{latestRequest.station}</span>
                </div>
                <div
                  className={`flex items-center gap-1.5 ${
                    highContrast ? 'text-gray-300' : 'text-gray-500'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5 text-primary-500" />
                  <span>Assigned Staff: {latestRequest.assignedStaff}</span>
                </div>
              </div>

              <div className="space-y-3 pl-1">
                {STATUS_STEPS.map((step, index) => {
                  const activeIndex = STATUS_STEPS.findIndex(
                    (s) => s.key === latestRequest.status
                  );
                  const isDone = index <= activeIndex;
                  const isCurrent = index === activeIndex;

                  return (
                    <div key={step.key} className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                            isDone
                              ? 'bg-success-500 text-white'
                              : highContrast
                                ? 'bg-slate-800 text-gray-400 border border-slate-600'
                                : 'bg-gray-100 text-gray-400 border border-gray-200'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            index + 1
                          )}
                        </div>
                        {index < STATUS_STEPS.length - 1 && (
                          <div
                            className={`w-0.5 h-6 mt-1 ${
                              index < activeIndex
                                ? 'bg-success-500'
                                : highContrast
                                  ? 'bg-slate-700'
                                  : 'bg-gray-200'
                            }`}
                          />
                        )}
                      </div>
                      <div className="pt-0.5">
                        <p
                          className={`text-xs font-bold ${
                            isCurrent
                              ? 'text-primary-500'
                              : isDone
                                ? ''
                                : highContrast
                                  ? 'text-gray-400'
                                  : 'text-gray-400'
                          }`}
                        >
                          {step.label}
                        </p>
                        <p
                          className={`text-[11px] ${
                            highContrast ? 'text-gray-300' : 'text-gray-500'
                          }`}
                        >
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => handleSimulateNextStep(latestRequest)}
                disabled={latestRequest.status === 'completed'}
                className="btn-secondary w-full text-xs py-2.5 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-primary-500" />
                {latestRequest.status === 'completed'
                  ? 'Assistance Completed'
                  : 'Simulate Next Step'}
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Emergency SOS Modal */}
      <Modal
        isOpen={isSosOpen}
        onClose={() => setIsSosOpen(false)}
        title="Emergency SOS Help"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-danger-50 border border-danger-500/20">
            <AlertTriangle className="w-5 h-5 text-danger-600 shrink-0 mt-0.5" />
            <div className="text-xs text-gray-700 leading-relaxed">
              <p className="font-bold text-danger-600 mb-0.5">
                Prototype SOS Simulation
              </p>
              In a live emergency, this immediately alerts the Train Captain,
              RPF Security, and nearest MAHSR station medical desk.
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
              <span className="font-semibold text-gray-800">
                MAHSR Security Desk
              </span>
              <span className="font-bold text-primary-600">139 / 182</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
              <span className="font-semibold text-gray-800">
                On-Board Medical Aid
              </span>
              <span className="font-bold text-primary-600">Coach E1 Desk</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsSosOpen(false);
              showToast('SOS alert simulated — Station desk notified', 'warning');
            }}
            className="w-full py-3 px-4 rounded-xl bg-danger-500 hover:bg-danger-600 text-white text-sm font-bold transition-colors"
          >
            Trigger Simulated SOS Alert
          </button>
        </div>
      </Modal>
    </div>
  );
}
