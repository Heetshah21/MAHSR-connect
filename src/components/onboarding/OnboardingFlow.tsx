import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface OnboardingFlowProps {
  onComplete: () => void;
}

const SLIDES = [
  {
    title: 'Experience the Speed of Tomorrow',
    subtitle: 'Book, manage and track your MAHSR journey — all in one place.',
  },
  {
    title: 'Navigate Stations Effortlessly',
    subtitle: 'Interactive 2D & 3D station maps, live platform updates and step-free routes.',
  },
  {
    title: 'Your Smart Travel Companion',
    subtitle: 'Meet Saarthi AI, QR luggage recovery, seat exchange and onboard dining.',
  },
];

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [phase, setPhase] = useState<'splash' | 'intro'>('splash');
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    if (phase !== 'splash') return;
    const timer = window.setTimeout(() => {
      setPhase('intro');
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === 'splash') {
    return (
      <div
        onClick={() => setPhase('intro')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') setPhase('intro');
        }}
        aria-label="Continue to onboarding"
        className="min-h-screen md:min-h-full flex flex-col justify-between bg-gradient-to-b from-[#06173d] via-[#0c2d73] to-[#1a56db] text-white relative overflow-hidden cursor-pointer select-none animate-fade-in"
      >
        {/* Ambient twilight glow */}
        <div className="absolute inset-x-0 top-1/3 h-64 bg-blue-400/20 blur-3xl rounded-full pointer-events-none" />

        {/* Top Logo & Tagline */}
        <div className="relative z-10 flex flex-col items-center text-center pt-16 px-6">
          {/* MAHSR Connect Brand Mark */}
          <div className="mb-3 animate-slide-up">
            <svg
              viewBox="0 0 140 76"
              className="w-32 h-20 drop-shadow-[0_8px_20px_rgba(37,99,235,0.45)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="mArch" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#bfdbfe" />
                </linearGradient>
                <linearGradient id="noseGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
              </defs>
              {/* Stylized M Arch */}
              <path
                d="M14 62 L32 14 Q36 6 44 12 L70 36 L96 12 Q104 6 108 14 L126 62 L106 62 L96 32 L70 54 L44 32 L34 62 Z"
                fill="url(#mArch)"
              />
              {/* Integrated Bullet Train Nose */}
              <path
                d="M22 60 Q68 42 114 48 Q122 50 116 56 Q90 62 32 64 Z"
                fill="url(#noseGrad)"
              />
              <path
                d="M84 48 L108 50 Q114 51 110 54 L88 54 Z"
                fill="#0f172a"
                opacity="0.85"
              />
              <path
                d="M36 58 Q74 47 110 52"
                stroke="#1d4ed8"
                strokeWidth="2"
                fill="none"
              />
            </svg>
          </div>

          <div className="tracking-tight leading-none">
            <span className="block text-4xl font-extrabold italic tracking-wide text-white drop-shadow-sm">
              MAHSR
            </span>
            <span className="block text-sm font-semibold tracking-[0.38em] text-blue-200 mt-1.5">
              CONNECT
            </span>
          </div>

          <p className="mt-7 text-base font-medium text-blue-100 leading-relaxed">
            Book &bull; Travel &bull; Track
            <span className="block text-sm text-blue-200/90 mt-0.5">
              on India&apos;s High-Speed Rail
            </span>
          </p>
        </div>

        {/* Bottom Bullet Train Illustration */}
        <div className="relative z-10 mt-auto pt-8">
          <svg
            viewBox="0 0 430 250"
            className="w-full h-auto block"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="skyHorizon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0" />
                <stop offset="60%" stopColor="#60a5fa" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.65" />
              </linearGradient>
              <linearGradient id="trainBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="60%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>
              <linearGradient id="trackSweep" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="50%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
            </defs>

            <rect width="430" height="250" fill="url(#skyHorizon)" />

            {/* Subtle speed lines */}
            <path d="M0 115 Q160 85 360 95" stroke="#93c5fd" strokeWidth="1.5" strokeOpacity="0.35" fill="none" />
            <path d="M0 132 Q180 100 390 110" stroke="#bfdbfe" strokeWidth="1" strokeOpacity="0.25" fill="none" />

            {/* Curved Elevated Track */}
            <path d="M0 215 Q190 140 430 185 L430 250 L0 250 Z" fill="url(#trackSweep)" />
            <path d="M0 228 Q200 158 430 202 L430 250 L0 250 Z" fill="#071940" opacity="0.8" />

            {/* High-Speed Bullet Train */}
            <g transform="translate(0, 12)">
              {/* Body & Nose */}
              <path
                d="M-10 135 L155 98 Q228 84 268 112 Q284 124 274 138 Q242 154 172 162 L-10 186 Z"
                fill="url(#trainBody)"
              />
              {/* Blue aerodynamic stripe */}
              <path
                d="M-10 162 L180 134 Q244 124 270 134 Q244 148 175 156 L-10 178 Z"
                fill="#1d4ed8"
              />
              {/* Cockpit Windshield */}
              <path
                d="M190 98 Q225 94 252 110 Q232 118 192 116 Z"
                fill="#0f172a"
              />
              <path
                d="M196 101 Q220 98 242 108"
                stroke="#60a5fa"
                strokeWidth="1.5"
                fill="none"
                opacity="0.7"
              />
              {/* Passenger Windows */}
              <g fill="#1e293b" opacity="0.88">
                <rect x="20" y="138" width="24" height="10" rx="3" transform="rotate(-11 20 138)" />
                <rect x="52" y="132" width="24" height="10" rx="3" transform="rotate(-11 52 132)" />
                <rect x="84" y="126" width="24" height="10" rx="3" transform="rotate(-11 84 126)" />
                <rect x="116" y="120" width="22" height="10" rx="3" transform="rotate(-11 116 120)" />
                <rect x="146" y="114" width="20" height="9" rx="3" transform="rotate(-10 146 114)" />
              </g>
              {/* Headlight glow */}
              <ellipse cx="242" cy="129" rx="7" ry="3.5" fill="#e0f2fe" />
              <ellipse cx="268" cy="126" rx="4" ry="2" fill="#bae6fd" />
            </g>
          </svg>

          {/* Bottom progress pill */}
          <div className="bg-[#071940] pb-6 pt-2 flex justify-center">
            <div className="w-32 h-1.5 bg-white/25 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full animate-[splashProgress_2.1s_ease-out_forwards]" />
            </div>
          </div>
        </div>

        <style>{`
          @keyframes splashProgress {
            from { width: 15%; }
            to { width: 100%; }
          }
        `}</style>
      </div>
    );
  }

  const currentSlide = SLIDES[slideIndex];

  return (
    <div className="min-h-screen md:min-h-full bg-white flex flex-col justify-between animate-fade-in">
      {/* Top Bar with Skip */}
      <div className="relative bg-gradient-to-b from-[#eff6ff] via-[#f8fafc] to-white pt-4">
        <div className="flex justify-end px-5 relative z-20">
          <button
            type="button"
            onClick={onComplete}
            className="text-sm font-medium text-gray-500 hover:text-primary-600 px-3 py-1.5 rounded-full hover:bg-white/80 transition-colors"
          >
            Skip
          </button>
        </div>

        {/* High-Speed Rail Daylight Illustration */}
        <div className="mt-1 overflow-hidden">
          <svg
            viewBox="0 0 430 290"
            className="w-full h-auto block"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="daySky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>
              <linearGradient id="viaduct" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>
            </defs>

            <rect width="430" height="290" fill="url(#daySky)" />

            {/* Distant Mountain / Horizon */}
            <path
              d="M170 155 L265 55 L360 155 Z"
              fill="#bfdbfe"
              opacity="0.55"
            />
            <path
              d="M238 83 L265 55 L292 83 Q278 88 265 82 Q252 88 238 83 Z"
              fill="#ffffff"
              opacity="0.85"
            />

            {/* City Skyline Silhouette */}
            <g fill="#cbd5e1" opacity="0.65">
              <rect x="18" y="88" width="24" height="82" rx="2" />
              <rect x="48" y="68" width="28" height="102" rx="2" />
              <rect x="82" y="96" width="22" height="74" rx="2" />
              <rect x="110" y="76" width="30" height="94" rx="2" />
              <rect x="148" y="102" width="26" height="68" rx="2" />
              <rect x="332" y="92" width="26" height="78" rx="2" />
              <rect x="364" y="72" width="32" height="98" rx="2" />
              <rect x="402" y="98" width="22" height="72" rx="2" />
            </g>

            {/* Green Tree Line */}
            <g fill="#4ade80" opacity="0.45">
              <circle cx="28" cy="182" r="22" />
              <circle cx="66" cy="176" r="26" />
              <circle cx="110" cy="184" r="20" />
              <circle cx="380" cy="178" r="24" />
              <circle cx="412" cy="186" r="20" />
            </g>

            {/* Elevated Viaduct Pillars */}
            <g fill="#e2e8f0">
              <rect x="28" y="218" width="18" height="72" rx="2" />
              <rect x="88" y="200" width="20" height="90" rx="2" />
              <rect x="152" y="182" width="20" height="108" rx="2" />
              <rect x="218" y="166" width="18" height="124" rx="2" />
            </g>

            {/* Elevated Track Deck */}
            <path d="M0 222 L430 105 L430 132 L0 264 Z" fill="url(#viaduct)" />
            <path d="M0 222 L430 105" stroke="#64748b" strokeWidth="2.5" />

            {/* Sleek Daylight Bullet Train */}
            <g>
              <path
                d="M150 162 Q142 152 162 140 L430 62 L430 106 L192 170 Q162 174 150 162 Z"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1"
              />
              {/* Blue Speed Stripe */}
              <path
                d="M155 156 L430 82 L430 92 L166 164 Z"
                fill="#1a56db"
              />
              {/* Cockpit Glass */}
              <path
                d="M174 142 Q196 130 226 124 L212 136 Q188 144 174 142 Z"
                fill="#0f172a"
              />
              {/* Windows */}
              <g fill="#334155" opacity="0.85">
                <rect x="246" y="114" width="20" height="8" rx="2" transform="rotate(-15 246 114)" />
                <rect x="274" y="106" width="20" height="8" rx="2" transform="rotate(-15 274 106)" />
                <rect x="302" y="98" width="20" height="8" rx="2" transform="rotate(-15 302 98)" />
                <rect x="330" y="90" width="20" height="8" rx="2" transform="rotate(-15 330 90)" />
                <rect x="358" y="82" width="20" height="8" rx="2" transform="rotate(-15 358 82)" />
                <rect x="386" y="74" width="20" height="8" rx="2" transform="rotate(-15 386 74)" />
              </g>
              {/* Headlight */}
              <circle cx="163" cy="153" r="3.5" fill="#93c5fd" />
            </g>
          </svg>
        </div>
      </div>

      {/* Bottom Copy & CTA */}
      <div className="px-7 pt-4 pb-10 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          <h1 className="text-[28px] font-extrabold text-gray-900 leading-[1.18] tracking-tight">
            {currentSlide.title}
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            {currentSlide.subtitle}
          </p>

          {/* Progress Indicator Dots */}
          <div className="flex items-center gap-2 pt-3">
            {SLIDES.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setSlideIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === slideIndex
                    ? 'w-7 bg-primary-500'
                    : 'w-1.5 bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="pt-8">
          <button
            type="button"
            onClick={onComplete}
            className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#1a56db] to-[#1e40af] hover:from-[#1e40af] hover:to-[#1e3a8a] text-white font-semibold text-base shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default OnboardingFlow;
