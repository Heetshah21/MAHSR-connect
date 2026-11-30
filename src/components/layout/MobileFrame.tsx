import type { ReactNode } from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';

interface MobileFrameProps {
  children: ReactNode;
}

export function MobileFrame({ children }: MobileFrameProps) {
  return (
    <div className="min-h-screen w-full bg-slate-100 md:bg-gradient-to-br md:from-slate-900 md:via-slate-800 md:to-primary-900 md:py-6 md:px-4 md:flex md:flex-col md:items-center md:justify-center">
      {/* Subtle desktop prototype header */}
      <div className="hidden md:flex items-center gap-2 mb-3 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white/85 text-xs font-medium tracking-wide">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>MAHSR Connect &bull; Interactive Mobile Prototype</span>
      </div>

      {/* Phone device bezel on md+, full screen on mobile */}
      <div className="w-full min-h-screen md:min-h-0 md:w-full md:max-w-[430px] md:rounded-[48px] md:p-3 md:bg-slate-950 md:shadow-[0_25px_70px_-15px_rgba(0,0,0,0.65)] md:ring-1 md:ring-white/15 relative">
        {/* Inner screen */}
        <div
          className="w-full min-h-screen md:min-h-0 md:h-[860px] lg:h-[900px] md:max-h-[calc(100vh-5rem)] bg-gray-50 md:rounded-[38px] md:overflow-hidden flex flex-col relative"
          style={{ transform: 'translateZ(0)' }}
        >
          {/* Realistic iOS-style status bar (desktop prototype frame only) */}
          <div className="hidden md:flex items-center justify-between px-7 pt-3 pb-2 bg-white/95 backdrop-blur-md border-b border-gray-100/80 shrink-0 z-50 select-none">
            <span className="text-[13px] font-semibold text-gray-900 tracking-tight">
              9:41
            </span>
            {/* Dynamic Island / Speaker notch */}
            <div className="w-24 h-5 bg-slate-950 rounded-full flex items-center justify-end pr-2">
              <div className="w-2 h-2 rounded-full bg-slate-800 ring-1 ring-slate-700" />
            </div>
            <div className="flex items-center gap-1.5 text-gray-900">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <Battery className="w-4 h-4" />
            </div>
          </div>

          {/* Scrollable app viewport */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden relative flex flex-col">
            {children}
          </div>

          {/* Home indicator bar on desktop */}
          <div className="hidden md:flex items-center justify-center py-1.5 bg-white border-t border-gray-100 shrink-0">
            <div className="w-32 h-1 rounded-full bg-gray-300" />
          </div>
        </div>
      </div>
    </div>
  );
}


export default MobileFrame;
