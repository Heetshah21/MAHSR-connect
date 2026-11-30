import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Globe, Bell, Accessibility, Info, LogOut, ChevronRight,
  Check, User, Award, Ticket, Navigation, Eye, Type
} from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { useTranslation } from '../hooks/useTranslation'
import { supportedLanguages } from '../i18n/translations'
import Modal from '../components/common/Modal'
import { useToast } from '../components/common/Toast'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { showToast } = useToast()
  const {
    userProfile, setUserProfile,
    language, setLanguage,
    fontSize, setFontSize,
    highContrast, setHighContrast,
    bookings,
  } = useAppStore()

  const [showLangModal, setShowLangModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showAboutModal, setShowAboutModal] = useState(false)
  const [editName, setEditName] = useState(userProfile.name)
  const [editEmail, setEditEmail] = useState(userProfile.email)
  const [editPhone, setEditPhone] = useState(userProfile.phone)
  const [notifPrefs, setNotifPrefs] = useState({
    boarding: true,
    delays: true,
    platform: true,
    promotions: false,
  })

  const currentLang = supportedLanguages.find(l => l.code === language) || supportedLanguages[0]

  const handleOpenEdit = () => {
    setEditName(userProfile.name)
    setEditEmail(userProfile.email)
    setEditPhone(userProfile.phone)
    setShowEditModal(true)
  }

  const handleSaveProfile = () => {
    const trimmedName = editName.trim()
    if (!trimmedName) {
      showToast('Name cannot be empty', 'warning')
      return
    }
    setUserProfile({
      name: trimmedName,
      email: editEmail.trim() || userProfile.email,
      phone: editPhone.trim() || userProfile.phone,
    })
    setShowEditModal(false)
    showToast('Profile updated successfully', 'success')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="gradient-header text-white px-5 pt-6 pb-10">
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-xl font-bold">{t('profile', 'profile')}</h1>
          <button
            onClick={handleOpenEdit}
            className="text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-full font-medium transition-colors"
          >
            {t('profile', 'editProfile')}
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white text-primary-600 flex items-center justify-center text-2xl font-bold shadow-md">
            {userProfile.name.trim().charAt(0).toUpperCase() || 'P'}
          </div>
          <div>
            <h2 className="text-lg font-bold">{userProfile.name}</h2>
            <p className="text-xs opacity-80">{userProfile.email}</p>
            <span className="inline-flex items-center gap-1 mt-1.5 text-[11px] bg-white/20 px-2.5 py-0.5 rounded-full font-medium">
              <Award size={12} /> MAHSR Member • {userProfile.memberId}
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="px-4 -mt-5">
        <div className="card-elevated grid grid-cols-3 gap-2 text-center py-4">
          <div>
            <div className="flex items-center justify-center gap-1 text-primary-600 font-bold text-lg">
              <Navigation size={16} /> {userProfile.journeysCount}
            </div>
            <div className="text-[11px] text-gray-500">Journeys</div>
          </div>
          <div className="border-x border-gray-100">
            <div className="flex items-center justify-center gap-1 text-primary-600 font-bold text-lg">
              <Ticket size={16} /> {bookings.length}
            </div>
            <div className="text-[11px] text-gray-500">Tickets</div>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-amber-500 font-bold text-lg">
              <Award size={16} /> {userProfile.points}
            </div>
            <div className="text-[11px] text-gray-500">Points (Sim)</div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Language */}
        <div className="card-elevated">
          <button
            onClick={() => setShowLangModal(true)}
            className="w-full flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Globe size={20} />
              </div>
              <div className="text-left">
                <div className="font-semibold text-sm">{t('profile', 'language')}</div>
                <div className="text-xs text-gray-500">{currentLang.flag} {currentLang.nativeName} ({currentLang.name})</div>
              </div>
            </div>
            <ChevronRight size={18} className="text-gray-400" />
          </button>
        </div>

        {/* Accessibility Settings */}
        <div className="card-elevated space-y-4">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <Accessibility size={18} className="text-indigo-600" />
            {t('profile', 'accessibilitySettings')}
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
              <span className="flex items-center gap-1.5"><Type size={14} /> {t('profile', 'fontSize')}</span>
              <span className="capitalize font-medium text-primary-600">{fontSize}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['normal', 'large', 'xlarge'] as const).map(size => (
                <button
                  key={size}
                  onClick={() => setFontSize(size)}
                  className={`py-2 rounded-lg text-xs font-medium capitalize transition-all ${
                    fontSize === size
                      ? 'bg-primary-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {size === 'xlarge' ? 'Extra Large' : size}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <Eye size={16} className="text-gray-500" />
              <span>{t('profile', 'highContrast')}</span>
            </div>
            <button
              onClick={() => setHighContrast(!highContrast)}
              className={`w-11 h-6 rounded-full transition-all ${highContrast ? 'bg-primary-500' : 'bg-gray-300'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${highContrast ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="card-elevated space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Bell size={18} className="text-amber-600" />
              {t('profile', 'notificationPrefs')}
            </div>
            <button onClick={() => navigate('/notifications')} className="text-xs text-primary-500 font-medium">
              View All
            </button>
          </div>

          {[
            { key: 'boarding', label: 'Boarding & Gate Reminders' },
            { key: 'delays', label: 'Smart Delay & ETA Alerts' },
            { key: 'platform', label: 'Platform Change Updates' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-1">
              <span className="text-xs text-gray-600">{item.label}</span>
              <button
                onClick={() => setNotifPrefs(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))}
                className={`w-10 h-5 rounded-full transition-all ${
                  notifPrefs[item.key as keyof typeof notifPrefs] ? 'bg-primary-500' : 'bg-gray-300'
                }`}
              >
                <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${
                  notifPrefs[item.key as keyof typeof notifPrefs] ? 'translate-x-5' : 'translate-x-0.5'
                }`} />
              </button>
            </div>
          ))}
        </div>

        {/* About & Logout */}
        <div className="card-elevated divide-y divide-gray-100">
          <button
            onClick={() => setShowAboutModal(true)}
            className="w-full py-2.5 flex items-center justify-between text-sm"
          >
            <span className="flex items-center gap-3">
              <Info size={18} className="text-gray-500" />
              {t('profile', 'about')}
            </span>
            <span className="text-xs text-gray-400">v1.0.0</span>
          </button>

          <button
            onClick={() => showToast('Simulated logout — session preserved for prototype demo', 'info')}
            className="w-full py-2.5 flex items-center gap-3 text-sm text-red-600 font-medium"
          >
            <LogOut size={18} />
            {t('profile', 'logout')}
          </button>
        </div>
      </div>

      {/* Language Modal */}
      <Modal isOpen={showLangModal} onClose={() => setShowLangModal(false)} title={t('profile', 'language')}>
        <div className="space-y-2">
          {supportedLanguages.map(lang => (
            <button
              key={lang.code}
              onClick={() => {
                setLanguage(lang.code)
                setShowLangModal(false)
                showToast(`Language changed to ${lang.nativeName}`, 'success')
              }}
              className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                language === lang.code ? 'border-primary-500 bg-primary-50' : 'border-gray-100 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{lang.flag}</span>
                <div className="text-left">
                  <div className="font-semibold text-sm">{lang.nativeName}</div>
                  <div className="text-xs text-gray-500">{lang.name}</div>
                </div>
              </div>
              {language === lang.code && <Check size={18} className="text-primary-600" />}
            </button>
          ))}
        </div>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title={t('profile', 'editProfile')}>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Full Name</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input className="input-field pl-9" value={editName} onChange={e => setEditName(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Email</label>
            <input className="input-field" value={editEmail} onChange={e => setEditEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Phone</label>
            <input className="input-field" value={editPhone} onChange={e => setEditPhone(e.target.value)} />
          </div>
          <button onClick={handleSaveProfile} className="btn-primary w-full">
            {t('common', 'save')}
          </button>
        </div>
      </Modal>

      {/* About Modal */}
      <Modal isOpen={showAboutModal} onClose={() => setShowAboutModal(false)} title={t('profile', 'about')}>
        <div className="space-y-3 text-sm text-gray-600">
          <div className="text-center py-2">
            <div className="text-3xl mb-1">🚄</div>
            <div className="font-bold text-gray-900">MAHSR Connect</div>
            <div className="text-xs text-gray-400">NavUtkarsh × Leo Hackathon 2026 Prototype</div>
          </div>
          <p className="text-xs leading-relaxed">
            MAHSR Connect is an integrated digital passenger platform prototype for India's High-Speed Rail corridor (Mumbai – Ahmedabad), unifying journey planning, ticketing, station navigation, accessibility, AI assistance, and QR luggage recovery.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
            Note: All train schedules, fares, live statuses, seat availability, and notifications in this prototype use simulated data for demonstration purposes.
          </div>
        </div>
      </Modal>
    </div>
  )
}

