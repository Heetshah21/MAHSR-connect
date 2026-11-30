import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const toastStyles: Record<
  ToastType,
  { container: string; icon: typeof CheckCircle2; iconColor: string }
> = {
  success: {
    container: 'bg-white border-success-500/30 text-gray-900',
    icon: CheckCircle2,
    iconColor: 'text-success-500',
  },
  error: {
    container: 'bg-white border-danger-500/30 text-gray-900',
    icon: AlertCircle,
    iconColor: 'text-danger-500',
  },
  info: {
    container: 'bg-white border-primary-500/30 text-gray-900',
    icon: Info,
    iconColor: 'text-primary-500',
  },
  warning: {
    container: 'bg-white border-warning-500/30 text-gray-900',
    icon: AlertTriangle,
    iconColor: 'text-warning-500',
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        removeToast(id);
      }, 3000);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed top-4 md:top-14 left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-2rem)] max-w-[398px] flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((toast) => {
          const style = toastStyles[toast.type];
          const Icon = style.icon;
          return (
            <div
              key={toast.id}
              role="alert"
              className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg backdrop-blur-md animate-fade-in ${style.container}`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${style.iconColor}`} />
              <p className="text-sm font-medium flex-1 leading-snug">
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
