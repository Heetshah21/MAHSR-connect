import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Navigation, Compass, MessageCircle, User } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useAppStore } from '../../store/useAppStore';

interface NavItem {
  path: string;
  labelKey: string;
  fallbackLabel: string;
  icon: typeof Home;
  isJourney?: boolean;
}

const navItems: NavItem[] = [
  { path: '/', labelKey: 'home', fallbackLabel: 'Home', icon: Home },
  {
    path: '/journey',
    labelKey: 'journey',
    fallbackLabel: 'My Journey',
    icon: Navigation,
    isJourney: true,
  },
  {
    path: '/explore',
    labelKey: 'services',
    fallbackLabel: 'Explore',
    icon: Compass,
  },
  {
    path: '/assistant',
    labelKey: 'saarthi',
    fallbackLabel: 'Saarthi',
    icon: MessageCircle,
  },
  { path: '/profile', labelKey: 'profile', fallbackLabel: 'Profile', icon: User },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const journeyActive = useAppStore((state) => state.journeyActive);

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 md:sticky md:bottom-0 z-40 bg-white/95 backdrop-blur-lg border-t border-gray-200/80 px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.04)]"
    >
      <div className="max-w-[430px] mx-auto flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);

          const translated = t('nav', item.labelKey);
          const label =
            item.path === '/explore'
              ? translated === 'Services' || translated === 'services'
                ? item.fallbackLabel
                : translated
              : translated === item.labelKey
                ? item.fallbackLabel
                : translated;

          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-200 min-w-[60px] ${
                isActive
                  ? 'text-primary-500'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {/* Subtle active pill indicator */}
              <div
                className={`relative flex items-center justify-center w-10 h-7 rounded-full transition-all duration-200 ${
                  isActive ? 'bg-primary-50' : 'bg-transparent'
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-transform duration-200 ${
                    isActive ? 'scale-105 stroke-[2.25]' : 'stroke-[1.75]'
                  }`}
                />
                {item.isJourney && journeyActive && (
                  <span
                    className="absolute top-0.5 right-1.5 flex h-2.5 w-2.5"
                    aria-label="Active journey"
                  >
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success-500 ring-2 ring-white" />
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] mt-0.5 leading-tight truncate max-w-[64px] ${
                  isActive ? 'font-semibold text-primary-500' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}


export default BottomNav;
