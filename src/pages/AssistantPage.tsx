import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bot,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { stations } from '../data/stations';
import { trains } from '../data/trains';
import { foodOutlets } from '../data/food';
import type { Booking, ChatMessage, JourneyStatus, Station, Train } from '../types';

const DEFAULT_QUICK_ACTIONS: string[] = [
  'Where is my train?',
  'How much time?',
  'How do I get to my platform?',
  'Where can I find vegetarian food?',
  'Where is the nearest restroom?',
  'I need wheelchair assistance',
  'Can I request a seat exchange?',
  'What should I do if I lose my luggage?',
];

const SAMPLE_VOICE_QUERIES: string[] = [
  'Where is my train?',
  'How much time is left to reach my destination?',
  'Where can I find vegetarian or Jain food?',
  'How do I get to my platform?',
  'I need wheelchair assistance at the station',
];

interface EngineContext {
  activeBooking: Booking | null;
  journeyStatus: JourneyStatus | null;
  stationsList: Station[];
  trainsList: Train[];
}

interface EngineReply {
  text: string;
  quickActions: string[];
}

function findMatchedStation(query: string, stationsList: Station[], fallbackName?: string): Station | undefined {
  const lower = query.toLowerCase();
  const byQuery = stationsList.find(
    (s) =>
      lower.includes(s.name.toLowerCase()) ||
      lower.includes(s.city.toLowerCase()) ||
      lower.includes(s.code.toLowerCase()) ||
      lower.includes(s.id.toLowerCase())
  );
  if (byQuery) return byQuery;

  if (fallbackName) {
    const fbLower = fallbackName.toLowerCase();
    return stationsList.find(
      (s) =>
        s.name.toLowerCase() === fbLower ||
        s.city.toLowerCase() === fbLower ||
        s.id.toLowerCase() === fbLower ||
        fbLower.includes(s.city.toLowerCase())
    );
  }
  return stationsList[0];
}

function findActiveTrain(activeBooking: Booking | null, trainsList: Train[]): Train | undefined {
  if (!activeBooking) return trainsList[0];
  return (
    activeBooking.train ??
    trainsList.find(
      (t) =>
        t.id === activeBooking.trainId ||
        t.number === activeBooking.trainNumber ||
        t.trainNumber === activeBooking.trainNumber
    ) ??
    trainsList[0]
  );
}

function formatMessageTime(isoOrText: string): string {
  const parsed = new Date(isoOrText);
  if (Number.isNaN(parsed.getTime())) return 'Just now';
  return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function generateSaarthiResponse(rawQuery: string, ctx: EngineContext): EngineReply {
  const q = rawQuery.trim().toLowerCase();
  const { activeBooking, journeyStatus, stationsList, trainsList } = ctx;
  const activeTrain = findActiveTrain(activeBooking, trainsList);
  const trainLabel = activeBooking?.trainNumber || activeTrain?.number || 'MAHSR 101';
  const trainName = activeBooking?.trainName || activeTrain?.name || 'Sabarmati Express Bullet';
  const originName = activeBooking?.from || 'Mumbai (BKC)';
  const destName = activeBooking?.to || 'Ahmedabad';

  // 1. Greetings
  if (/^(hi|hello|hey|namaste|good morning|good afternoon|good evening|hola)\b/.test(q)) {
    const bookingLine = activeBooking
      ? `Your active booking is ${trainLabel} (${trainName}) from ${originName} to ${destName}, Seat ${activeBooking.seats.join(', ')} in Coach ${activeBooking.coach}.`
      : 'You currently have no active trip selected, but I can still help with schedules, stations, and amenities.';
    return {
      text: `Namaste! I am Saarthi, your local MAHSR Connect travel companion. ${bookingLine} How can I help you today?`,
      quickActions: [
        'Where is my train?',
        'How do I get to my platform?',
        'Where can I find vegetarian food?',
        'How much time?',
      ],
    };
  }

  // 2. Delays
  if (/\b(delay|delayed|late|on time|ontime|schedule)\b/.test(q)) {
    const delayMins = journeyStatus?.delayMinutes ?? activeTrain?.delayMinutes ?? 0;
    const delayedTrains = trainsList.filter((t) => (t.delayMinutes ?? 0) > 0 || t.status.toLowerCase().includes('delay'));
    if (delayMins > 0) {
      return {
        text: `${trainLabel} (${trainName}) is currently experiencing a minor delay of ${delayMins} minutes. Next stop: ${journeyStatus?.nextStation || destName}. Real-time corridor signals are being monitored to recover time on the high-speed stretch.`,
        quickActions: ['Where is my train?', 'How much time?', 'Where can I find vegetarian food?'],
      };
    }
    const otherDelayNote =
      delayedTrains.length > 0
        ? ` Note: ${delayedTrains[0].number} (${delayedTrains[0].name}) is running ${delayedTrains[0].status}.`
        : '';
    return {
      text: `Good news! ${trainLabel} (${trainName}) is running On Time with 0 minutes delay.${otherDelayNote}`,
      quickActions: ['Where is my train?', 'How much time?', 'How do I get to my platform?'],
    };
  }

  // 3. Train status / location
  if (/\b(where is my train|train status|location|live|speed|running|track)\b/.test(q)) {
    if (journeyStatus) {
      const speed = journeyStatus.currentSpeedKmh ?? journeyStatus.currentSpeed ?? 305;
      const distLeft = journeyStatus.distanceLeftKm ?? journeyStatus.distanceLeft ?? 240;
      const loc = journeyStatus.currentLocation ? `near ${journeyStatus.currentLocation}` : `en route to ${journeyStatus.nextStation}`;
      return {
        text: `${trainLabel} (${trainName}) is currently ${loc} cruising at ${speed} km/h (${journeyStatus.progressPercent}% complete). Next station: ${journeyStatus.nextStation}. Distance remaining: ${distLeft} km. Status: ${journeyStatus.status === 'delayed' ? `Delayed by ${journeyStatus.delayMinutes}m` : 'On Time'}.`,
        quickActions: ['How much time?', 'Any delays?', 'Where can I find vegetarian food?'],
      };
    }
    const dep = activeBooking?.departureTime || activeTrain?.departureTime || '06:00';
    const arr = activeBooking?.arrivalTime || activeTrain?.arrivalTime || '07:58';
    return {
      text: `Your booked train ${trainLabel} (${trainName}) from ${originName} to ${destName} is ${activeTrain?.status || 'On Time'}. Scheduled departure is ${dep} and arrival is ${arr}. Start your live journey from the Home or Journey tab for real-time speed and GPS tracking.`,
      quickActions: ['How do I get to my platform?', 'How much time?', 'Where is the nearest restroom?'],
    };
  }

  // 4. Time / ETA
  if (/\b(how much time|eta|time left|reach|arrive|arrival|duration)\b/.test(q)) {
    if (journeyStatus) {
      const minsLeft = journeyStatus.timeLeftMinutes;
      const timeStr =
        journeyStatus.timeLeft ||
        (typeof minsLeft === 'number'
          ? minsLeft >= 60
            ? `${Math.floor(minsLeft / 60)}h ${minsLeft % 60}m`
            : `${minsLeft} mins`
          : '1h 15m');
      return {
        text: `Estimated time remaining on ${trainLabel} is ${timeStr}. Next stop is ${journeyStatus.nextStation}${journeyStatus.eta ? ` (ETA ${journeyStatus.eta})` : ''}, and final arrival at ${destName} is scheduled for ${activeBooking?.arrivalTime || activeTrain?.arrivalTime || '09:07'}.`,
        quickActions: ['Where is my train?', 'Can I request a seat exchange?', 'Where can I find vegetarian food?'],
      };
    }
    const duration = activeTrain?.duration || '2h 05m';
    const dep = activeBooking?.departureTime || activeTrain?.departureTime || '07:00';
    const arr = activeBooking?.arrivalTime || activeTrain?.arrivalTime || '09:07';
    return {
      text: `The ${originName} to ${destName} high-speed run on ${trainLabel} takes ${duration} (Departs ${dep}, Arrives ${arr}).`,
      quickActions: ['Where is my train?', 'How do I get to my platform?', 'Any delays?'],
    };
  }

  // 5. Platform directions
  if (/\b(platform|gate|boarding|board|directions|how do i get)\b/.test(q)) {
    const station = findMatchedStation(q, stationsList, originName);
    const stopInfo = activeTrain?.stops.find(
      (s) => s.station === station?.id || s.station.toLowerCase() === originName.toLowerCase()
    );
    const platformNo = stopInfo?.platform ?? 1;
    const hasElevator = station?.facilities.includes('Elevator') ? 'Elevators and escalators' : 'Ramps and stairs';
    return {
      text: `At ${station?.name || originName} (${station?.code || 'BKC'}), ${trainLabel} departs from Platform ${platformNo}. Enter via the Main Concourse, scan your QR ticket at the automated e-gates, and follow the blue overhead signage for Platform ${platformNo}. ${hasElevator} are available near the central atrium. Coach ${activeBooking?.coach || 'E1'} boards at Zone B.`,
      quickActions: ['Where is the nearest restroom?', 'Where can I find vegetarian food?', 'I need wheelchair assistance'],
    };
  }

  // 6. Restrooms
  if (/\b(restroom|toilet|washroom|bathroom|loo)\b/.test(q)) {
    const targetName = journeyStatus?.nextStation || originName;
    const station = findMatchedStation(q, stationsList, targetName);
    const hasAccessible = station?.facilities.includes('Wheelchair Access');
    return {
      text: `At ${station?.name || targetName} (${station?.code || 'STN'}), clean restrooms and baby-care rooms are located on the Concourse Level near Gate 2 and at the center of Platforms 1–${station?.platforms ?? 4}.${hasAccessible ? ' Step-free wheelchair-accessible washrooms are available at both locations.' : ''} Onboard the train, accessible washrooms are between Coaches E1 and C2.`,
      quickActions: ['Where can I find vegetarian food?', 'I need wheelchair assistance', 'How do I get to my platform?'],
    };
  }

  // 7. Food / Vegetarian / Jain / Vegan
  if (/\b(food|eat|hungry|veg|vegetarian|jain|vegan|meal|snack|chai|coffee|breakfast|lunch|dinner)\b/.test(q)) {
    const wantsJain = /\bjain\b/.test(q);
    const wantsVegan = /\bvegan\b/.test(q);
    const matchingOutlets = foodOutlets.filter((outlet) => {
      const tags = outlet.dietaryTags.join(' ').toLowerCase();
      if (wantsJain) return tags.includes('jain') || outlet.items.some((i) => i.isJain);
      if (wantsVegan) return tags.includes('vegan') || outlet.items.some((i) => i.isVegan);
      return tags.includes('veg') || outlet.items.some((i) => i.isVeg);
    });

    const topOutlets = (matchingOutlets.length > 0 ? matchingOutlets : foodOutlets).slice(0, 3);
    const summary = topOutlets
      .map((o) => {
        const st = stationsList.find((s) => s.id === o.stationId);
        const sampleItem = o.items[0]?.name ? ` (try ${o.items[0].name})` : '';
        return `• ${o.name} at ${st?.name || o.stationId} — ${o.type}, ${o.walkTime}${sampleItem}`;
      })
      .join('\n');

    return {
      text: `Here are the top ${wantsJain ? 'Jain & Pure Veg' : wantsVegan ? 'Vegan-friendly' : 'Vegetarian & Jain'} dining options on the corridor:\n${summary}\n\nYou can also pre-order meals for seat delivery from the Food tab.`,
      quickActions: ['Where is the nearest restroom?', 'How much time?', 'Can I request a seat exchange?'],
    };
  }

  // 8. Wheelchair / Accessibility
  if (/\b(wheelchair|accessibility|accessible|disabled|elderly|assistance|mobility|escort)\b/.test(q)) {
    const station = findMatchedStation(q, stationsList, originName);
    return {
      text: `Wheelchair & Priority Mobility Assistance is available at ${station?.name || originName} and all ${stationsList.length} MAHSR stations (step-free boarding, tactile paths, and dedicated elevators). You can book a station escort in the Assistance tab—our staff will meet you at the drop-off bay 15 minutes before departure.`,
      quickActions: ['How do I get to my platform?', 'Where is the nearest restroom?', 'Can I request a seat exchange?'],
    };
  }

  // 9. Seat exchange
  if (/\b(seat|exchange|swap|change seat|window|aisle)\b/.test(q)) {
    const currentSeat = activeBooking?.seats.join(', ') || 'E1-12A';
    return {
      text: `Your current seat on ${trainLabel} is ${currentSeat} (Coach ${activeBooking?.coach || 'E1'}). You can browse or post a peer-to-peer seat swap in the Seat Exchange section under Services—requests are matched by coach and preference without extra fees.`,
      quickActions: ['Where is my train?', 'What should I do if I lose my luggage?', 'Where can I find vegetarian food?'],
    };
  }

  // 10. Luggage / Lost & Found
  if (/\b(luggage|bag|baggage|lost|lose|missing|suitcase|trolley)\b/.test(q)) {
    return {
      text: `If you misplace luggage, report it immediately at the Station Info Desk or via the Luggage Tracker in MAHSR Connect using your smart bag tag (e.g. BAG-MUM-7741). All MAHSR coaches and concourses have RFID bag tracking and 24/7 Lost & Found recovery desks at Mumbai (BKC), Surat, and Ahmedabad.`,
      quickActions: ['Where is my train?', 'I need wheelchair assistance', 'How do I get to my platform?'],
    };
  }

  // Fallback deterministic response
  return {
    text: `I can help with your ${originName} → ${destName} trip on ${trainLabel}. Try asking about live train status, ETA, platform directions, restrooms, vegetarian/Jain food, wheelchair assistance, seat exchange, or lost luggage.`,
    quickActions: [
      'Where is my train?',
      'How much time?',
      'How do I get to my platform?',
      'Where can I find vegetarian food?',
    ],
  };
}

export default function AssistantPage() {
  const navigate = useNavigate();
  const chatMessages = useAppStore((s) => s.chatMessages);
  const addChatMessage = useAppStore((s) => s.addChatMessage);
  const activeBooking = useAppStore((s) => s.activeBooking);
  const journeyStatus = useAppStore((s) => s.journeyStatus);

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [voiceSampleIdx, setVoiceSampleIdx] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const voiceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) window.clearTimeout(typingTimerRef.current);
      if (voiceTimerRef.current !== null) window.clearTimeout(voiceTimerRef.current);
    };
  }, []);

  const sendQuery = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMsg);
    setInput('');
    setIsTyping(true);

    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }

    typingTimerRef.current = window.setTimeout(() => {
      const reply = generateSaarthiResponse(trimmed, {
        activeBooking,
        journeyStatus,
        stationsList: stations,
        trainsList: trains,
      });

      const botMsg: ChatMessage = {
        id: `saarthi-${Date.now()}`,
        sender: 'saarthi',
        text: reply.text,
        timestamp: new Date().toISOString(),
        quickActions: reply.quickActions,
      };

      addChatMessage(botMsg);
      setIsTyping(false);
    }, 650);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendQuery(input);
  };

  const handleSimulatedMic = () => {
    if (isListening) {
      if (voiceTimerRef.current !== null) window.clearTimeout(voiceTimerRef.current);
      setIsListening(false);
      return;
    }

    setIsListening(true);
    const sampleQuery = SAMPLE_VOICE_QUERIES[voiceSampleIdx % SAMPLE_VOICE_QUERIES.length];
    setVoiceSampleIdx((prev) => prev + 1);

    voiceTimerRef.current = window.setTimeout(() => {
      setInput(sampleQuery);
      setIsListening(false);
    }, 1100);
  };

  const handleVoiceModalPrompt = (promptText: string) => {
    setVoiceModalOpen(false);
    setIsListening(false);
    sendQuery(promptText);
  };

  return (
    <div className="flex flex-col h-full min-h-[calc(100vh-4rem)] md:min-h-0 bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100 px-4 py-3 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="w-9 h-9 rounded-xl bg-gray-50 hover:bg-gray-100 active:scale-95 flex items-center justify-center text-gray-700 transition-all shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white shadow-sm shrink-0">
              <Bot className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-base font-bold text-gray-900 truncate">Saarthi</h1>
                <Sparkles className="w-3.5 h-3.5 text-primary-500 shrink-0" />
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <p className="text-xs font-medium text-emerald-600 truncate">
                  Online • Local AI Prototype
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setVoiceModalOpen((prev) => !prev)}
            aria-label="Toggle voice assistant"
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all active:scale-95 shrink-0 ${
              voiceModalOpen
                ? 'bg-primary-500 text-white shadow-sm'
                : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
            }`}
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {chatMessages.map((msg, index) => {
          const isUser = msg.sender === 'user';
          const chips =
            !isUser && msg.quickActions && msg.quickActions.length > 0
              ? msg.quickActions
              : !isUser && index === 0
                ? DEFAULT_QUICK_ACTIONS.slice(0, 4)
                : [];

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`flex items-end gap-2 max-w-[88%] ${
                  isUser ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shrink-0 mb-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line shadow-xs ${
                    isUser
                      ? 'bg-primary-500 text-white rounded-br-sm'
                      : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                  <div
                    className={`text-[10px] mt-1 ${
                      isUser ? 'text-primary-100 text-right' : 'text-gray-400'
                    }`}
                  >
                    {formatMessageTime(msg.timestamp)}
                  </div>
                </div>
              </div>

              {chips.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2 pl-9 max-w-[92%]">
                  {chips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => sendQuery(chip)}
                      className="text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-primary-200 text-primary-600 hover:bg-primary-50 active:scale-95 transition-all shadow-2xs"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-end gap-2">
            <div className="w-7 h-7 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-600 shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-xs flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.3s]" />
              <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.15s]" />
              <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action Bar above Input */}
      <div className="px-3 py-2 bg-gray-50/90 border-t border-gray-100 overflow-x-auto flex items-center gap-1.5 shrink-0">
        {DEFAULT_QUICK_ACTIONS.map((action) => (
          <button
            key={action}
            type="button"
            onClick={() => sendQuery(action)}
            className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-primary-300 hover:text-primary-600 active:scale-95 transition-all"
          >
            {action}
          </button>
        ))}
      </div>

      {/* Simulated Listening Banner */}
      {isListening && (
        <div className="px-4 py-2 bg-primary-50 border-t border-primary-100 flex items-center justify-between text-xs text-primary-700 shrink-0">
          <div className="flex items-center gap-2 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            <span>Listening... (Simulated)</span>
          </div>
          <button
            type="button"
            onClick={handleSimulatedMic}
            className="text-primary-600 font-semibold hover:underline"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border-t border-gray-100 px-3 py-2.5 flex items-center gap-2 shrink-0"
      >
        <button
          type="button"
          onClick={handleSimulatedMic}
          aria-label={isListening ? 'Stop listening' : 'Simulate voice input'}
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-95 shrink-0 ${
            isListening
              ? 'bg-red-50 text-red-600 border border-red-200 animate-pulse'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Saarthi about your journey..."
          className="flex-1 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
        />

        <button
          type="submit"
          disabled={!input.trim() || isTyping}
          aria-label="Send message"
          className="w-10 h-10 rounded-xl bg-primary-500 hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center transition-all active:scale-95 shadow-xs shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Simulated Voice Listening Modal */}
      {voiceModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Saarthi Voice Mode"
          onClick={() => setVoiceModalOpen(false)}
        >
          <div
            className="w-full max-w-[380px] bg-white rounded-3xl shadow-2xl border border-gray-100 p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h2 className="text-base font-bold text-gray-900">
                  Saarthi Voice Mode
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setVoiceModalOpen(false)}
                aria-label="Close voice modal"
                className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center py-4 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-primary-50 border-4 border-primary-100 flex items-center justify-center text-primary-600 animate-pulse">
                <Mic className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Listening... (Simulated)
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Tap a voice prompt below to test Saarthi hands-free
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {SAMPLE_VOICE_QUERIES.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleVoiceModalPrompt(prompt)}
                  className="w-full text-left text-xs font-medium px-3.5 py-2.5 rounded-xl bg-gray-50 hover:bg-primary-50 text-gray-700 hover:text-primary-700 border border-gray-200/80 transition-all"
                >
                  “{prompt}”
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
