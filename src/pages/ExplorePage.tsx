import { useNavigate } from 'react-router-dom'
import { Map, Utensils, Luggage, Repeat, Accessibility, Bell, Navigation, Globe, Search, ChevronRight } from 'lucide-react'
import { useTranslation } from '../hooks/useTranslation'
import PageHeader from '../components/layout/PageHeader'

const features = [
  { title: 'Station Map', desc: 'Navigate the station with 2D/3D maps', icon: Map, path: '/station-map', color: 'bg-blue-50 text-blue-600' },
  { title: 'Food & Dining', desc: 'Discover food at station & on board', icon: Utensils, path: '/food', color: 'bg-orange-50 text-orange-600' },
  { title: 'Smart Luggage QR', desc: 'Tag, track & recover your luggage', icon: Luggage, path: '/luggage', color: 'bg-purple-50 text-purple-600' },
  { title: 'Seat Exchange', desc: 'Swap seats with fellow passengers', icon: Repeat, path: '/seat-exchange', color: 'bg-teal-50 text-teal-600' },
  { title: 'Accessibility', desc: 'Inclusive travel support & assistance', icon: Accessibility, path: '/accessibility', color: 'bg-indigo-50 text-indigo-600' },
  { title: 'Notifications', desc: 'Journey alerts, platform & delay updates', icon: Bell, path: '/notifications', color: 'bg-red-50 text-red-600' },
  { title: 'Journey Mode', desc: 'Real-time journey tracking & status', icon: Navigation, path: '/journey', color: 'bg-green-50 text-green-600' },
  { title: 'Language & Settings', desc: 'Change language & preferences', icon: Globe, path: '/profile', color: 'bg-amber-50 text-amber-600' },
]

export default function ExplorePage() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="gradient-header text-white px-5 pt-6 pb-8">
        <h1 className="text-xl font-bold mb-1">Explore</h1>
        <p className="text-sm opacity-80">Discover all MAHSR Connect features</p>
      </div>

      <div className="px-4 -mt-4">
        <div className="relative mb-4">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-11" placeholder="Search features..." />
        </div>

        <div className="space-y-3">
          {features.map(f => (
            <button
              key={f.path}
              onClick={() => navigate(f.path)}
              className="w-full card-elevated flex items-center gap-4 hover:shadow-md transition-all active:scale-[0.98]"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${f.color}`}>
                <f.icon size={24} />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm">{f.title}</div>
                <div className="text-xs text-gray-500">{f.desc}</div>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </button>
          ))}
        </div>

        <div className="text-center py-6">
          <p className="text-xs text-gray-400">MAHSR Connect • Simulated Prototype</p>
        </div>
      </div>
    </div>
  )
}

