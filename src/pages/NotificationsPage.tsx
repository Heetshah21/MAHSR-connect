import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Bell, Settings, Check, Train, AlertTriangle, Info, ArrowRightLeft, Accessibility, Utensils, Luggage } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { useTranslation } from '../hooks/useTranslation'
import type { Notification } from '../types'

const ICON_MAP: Record<string, { icon: typeof Bell, color: string, bg: string }> = {
  boarding: { icon: Train, color: 'text-blue-600', bg: 'bg-blue-100' },
  platform: { icon: Info, color: 'text-purple-600', bg: 'bg-purple-100' },
  delay: { icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100' },
  journey: { icon: Train, color: 'text-green-600', bg: 'bg-green-100' },
  seat: { icon: ArrowRightLeft, color: 'text-teal-600', bg: 'bg-teal-100' },
  accessibility: { icon: Accessibility, color: 'text-indigo-600', bg: 'bg-indigo-100' },
  luggage: { icon: Luggage, color: 'text-amber-600', bg: 'bg-amber-100' },
  food: { icon: Utensils, color: 'text-orange-600', bg: 'bg-orange-100' },
}

function timeAgo(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function NotificationsPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppStore()
  const [filter, setFilter] = useState<'all' | 'journey' | 'service' | 'alerts'>('all')

  const filtered = notifications.filter(n => {
    if (filter === 'all') return true
    if (filter === 'journey') return n.category === 'journey'
    if (filter === 'service') return n.category === 'service'
    if (filter === 'alerts') return n.category === 'alerts'
    return true
  })

  const today = filtered.filter(n => n.isToday)
  const earlier = filtered.filter(n => !n.isToday)
  const unreadCount = notifications.filter(n => !n.read).length

  const renderNotification = (n: Notification) => {
    const iconInfo = ICON_MAP[n.type] || { icon: Bell, color: 'text-gray-600', bg: 'bg-gray-100' }
    const Icon = iconInfo.icon
    return (
      <button
        key={n.id}
        className={`w-full text-left p-3 rounded-xl flex gap-3 transition-all ${!n.read ? 'bg-primary-50/50' : 'hover:bg-gray-50'}`}
        onClick={() => { markNotificationRead(n.id); if (n.actionUrl) navigate(n.actionUrl) }}
      >
        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${iconInfo.bg}`}>
          <Icon size={18} className={iconInfo.color} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <span className="font-semibold text-sm line-clamp-1">{n.title}</span>
            <span className="text-[10px] text-gray-400 whitespace-nowrap">{timeAgo(n.timestamp)}</span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
        </div>
        {!n.read && <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0" />}
      </button>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b sticky top-0 z-30">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => navigate(-1)}><ChevronLeft size={24} /></button>
          <h1 className="font-bold text-lg flex-1">{t('notifications', 'notifications')}</h1>
          {unreadCount > 0 && (
            <button onClick={() => markAllNotificationsRead()} className="text-xs text-primary-500 font-medium">
              {t('notifications', 'markAllRead')}
            </button>
          )}
          <button><Settings size={18} className="text-gray-400" /></button>
        </div>

        <div className="flex gap-2 px-4 pb-3">
          {(['all', 'journey', 'service', 'alerts'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all ${
                filter === f ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {f === 'all' ? t('notifications', 'all') : f === 'journey' ? t('notifications', 'journeyAlerts') : f === 'service' ? t('notifications', 'serviceAlerts') : t('notifications', 'alerts')}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <Bell size={48} className="text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">{t('notifications', 'noNotifications')}</p>
            <p className="text-xs text-gray-400 mt-1">You'll see journey alerts and updates here</p>
          </div>
        ) : (
          <>
            {today.length > 0 && (
              <>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{t('notifications', 'today')}</h3>
                <div className="space-y-1 mb-6">{today.map(renderNotification)}</div>
              </>
            )}
            {earlier.length > 0 && (
              <>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{t('notifications', 'earlier')}</h3>
                <div className="space-y-1">{earlier.map(renderNotification)}</div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

