import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, QrCode, ScanLine, Briefcase, Plus, Phone, Mail, Download, Eye, Check, Camera, Search } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useAppStore } from '../store/useAppStore'
import { useTranslation } from '../hooks/useTranslation'
import type { LuggageItem } from '../types'
import Modal from '../components/common/Modal'

const CATEGORIES = ['Suitcase', 'Backpack', 'Duffle', 'Briefcase', 'Other']
const COLORS = ['Black', 'Blue', 'Red', 'Brown', 'Gray', 'Green', 'Other']

export default function LuggagePage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { luggageItems, addLuggageItem, userProfile } = useAppStore()

  const [activeTab, setActiveTab] = useState<'my' | 'register' | 'scan'>('my')
  const [showRecovery, setShowRecovery] = useState<LuggageItem | null>(null)
  const [showQR, setShowQR] = useState<LuggageItem | null>(null)
  const [scanning, setScanning] = useState(false)
  const [scanResult, setScanResult] = useState<LuggageItem | null>(null)

  // Registration form
  const [form, setForm] = useState({
    name: '', category: 'Suitcase', color: 'Black', description: '',
    ownerName: userProfile.name, contactMethod: 'Phone', contactInfo: userProfile.phone || '+91 9876543210', shareLimited: true,
  })

  const handleRegister = () => {
    if (!form.name) return
    const item: LuggageItem = {
      id: `LUG-${Date.now().toString(36).toUpperCase()}`,
      name: form.name,
      category: form.category,
      color: form.color,
      description: form.description,
      ownerName: form.ownerName,
      contactMethod: form.contactMethod.toLowerCase() as LuggageItem['contactMethod'],
      contactInfo: form.contactInfo,
      shareLimited: form.shareLimited,
      qrCode: `MAHSR-LUGGAGE-${Date.now().toString(36).toUpperCase()}`,
      registeredAt: new Date().toISOString(),
    }
    addLuggageItem(item)
    setForm({ name: '', category: 'Suitcase', color: 'Black', description: '', ownerName: userProfile.name, contactMethod: 'Phone', contactInfo: userProfile.phone || '+91 9876543210', shareLimited: true })
    setActiveTab('my')
  }

  const simulateScan = () => {
    setScanning(true)
    setTimeout(() => {
      setScanning(false)
      const bag = luggageItems.length > 0 ? luggageItems[0] : null
      if (bag) setScanResult(bag)
    }, 2500)
  }

  const maskContact = (info: string) => {
    if (info.startsWith('+91')) {
      return info.slice(0, 7) + '***' + info.slice(-4)
    }
    const [name, domain] = info.split('@')
    if (domain) return name.slice(0, 2) + '***@' + domain
    return info.slice(0, 4) + '***'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b sticky top-0 z-30">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => navigate(-1)}><ChevronLeft size={24} /></button>
          <h1 className="font-bold text-lg flex-1">{t('luggage', 'luggageTracker')}</h1>
        </div>

        <div className="flex mx-4 mb-3 bg-gray-100 rounded-lg p-0.5">
          {(['my', 'register', 'scan'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-md text-xs font-medium transition-all ${
                activeTab === tab ? 'bg-primary-500 text-white' : 'text-gray-500'
              }`}
            >
              {tab === 'my' ? 'My Luggage' : tab === 'register' ? 'Register Bag' : 'Scan Found'}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* My Luggage */}
        {activeTab === 'my' && (
          <>
            {luggageItems.length === 0 ? (
              <div className="text-center py-16">
                <Briefcase size={48} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm font-medium">No luggage registered yet</p>
                <p className="text-gray-400 text-xs mt-1">Register your bags to get QR recovery tags</p>
                <button onClick={() => setActiveTab('register')} className="btn-primary mt-4">
                  <Plus size={16} className="inline mr-1" /> Register Your First Bag
                </button>
              </div>
            ) : (
              luggageItems.map(item => (
                <div key={item.id} className="card-elevated">
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center text-2xl">
                      {item.category === 'Suitcase' ? '🧳' : item.category === 'Backpack' ? '🎒' : item.category === 'Briefcase' ? '💼' : '👜'}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">{item.name}</div>
                      <div className="text-xs text-gray-500">{item.category} • {item.color}</div>
                      <div className="text-xs text-gray-400 mt-0.5">ID: {item.id}</div>
                    </div>
                    <span className="badge-success text-[10px]">Registered</span>
                  </div>
                  {item.description && <p className="text-xs text-gray-500 mt-2">{item.description}</p>}

                  <div className="flex gap-2 mt-3">
                    <button onClick={() => setShowQR(item)} className="btn-secondary text-xs flex-1 flex items-center justify-center gap-1 py-2">
                      <QrCode size={14} /> View QR
                    </button>
                    <button onClick={() => setShowRecovery(item)} className="btn-secondary text-xs flex-1 flex items-center justify-center gap-1 py-2">
                      <Eye size={14} /> Preview Recovery
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        )}

        {/* Register */}
        {activeTab === 'register' && (
          <div className="space-y-4">
            <div className="card-elevated">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><Plus size={18} /> Register New Bag</h3>
              <div className="space-y-3">
                <input className="input-field" placeholder="Bag Name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <select className="input-field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                  <select className="input-field" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })}>
                    {COLORS.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <textarea className="input-field" rows={2} placeholder="Description (optional)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                <input className="input-field" placeholder="Owner Name" value={form.ownerName} onChange={e => setForm({ ...form, ownerName: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <select className="input-field" value={form.contactMethod} onChange={e => setForm({ ...form, contactMethod: e.target.value })}>
                    <option value="Phone">Phone</option>
                    <option value="Email">Email</option>
                  </select>
                  <input className="input-field" placeholder="Contact Info" value={form.contactInfo} onChange={e => setForm({ ...form, contactInfo: e.target.value })} />
                </div>

                <div className="flex items-center justify-between bg-blue-50 rounded-xl px-4 py-3">
                  <span className="text-xs text-blue-700">Share limited privacy-safe contact</span>
                  <button
                    onClick={() => setForm({ ...form, shareLimited: !form.shareLimited })}
                    className={`w-10 h-5 rounded-full transition-all ${form.shareLimited ? 'bg-primary-500' : 'bg-gray-300'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${form.shareLimited ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </div>
                <p className="text-[10px] text-gray-400">Contact is shared with consent only for luggage recovery</p>
              </div>
            </div>

            <button onClick={handleRegister} className="btn-primary w-full" disabled={!form.name}>
              {t('luggage', 'registerLuggage')} & {t('luggage', 'generateQR')}
            </button>
          </div>
        )}

        {/* Scan */}
        {activeTab === 'scan' && (
          <div className="space-y-4">
            <div className="card-elevated text-center">
              <div className="relative w-56 h-56 mx-auto bg-gray-900 rounded-2xl overflow-hidden flex items-center justify-center mb-4">
                {scanning ? (
                  <>
                    <div className="absolute inset-4 border-2 border-white/40 rounded-lg" />
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary-400 animate-bounce" style={{ animationDuration: '1.5s' }} />
                    <ScanLine size={80} className="text-primary-400 animate-pulse" />
                  </>
                ) : (
                  <div className="text-center">
                    <Camera size={48} className="text-gray-500 mx-auto mb-2" />
                    <p className="text-gray-400 text-xs">Camera viewfinder</p>
                  </div>
                )}
              </div>
              <p className="text-sm text-gray-500 mb-3">{scanning ? 'Scanning...' : 'Point camera at luggage QR code'}</p>
              <button onClick={simulateScan} className="btn-primary" disabled={scanning}>
                {scanning ? '🔍 Scanning...' : '📷 Simulate Scan'}
              </button>
            </div>

            {/* Manual lookup */}
            <div className="card">
              <div className="text-sm font-medium mb-2">Or enter Bag ID manually</div>
              <div className="flex gap-2">
                <input className="input-field flex-1" placeholder="e.g. LUG-ABC123" />
                <button className="btn-secondary" onClick={() => { if (luggageItems[0]) setScanResult(luggageItems[0]) }}>
                  <Search size={18} />
                </button>
              </div>
            </div>

            {/* Scan Result = Recovery Profile */}
            {scanResult && (
              <div className="card-elevated animate-slide-up">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Check size={32} className="text-green-600" />
                  </div>
                  <h3 className="font-bold text-green-700 text-lg">{t('luggage', 'luggageFound')}</h3>
                  <p className="text-xs text-gray-500">You scanned a MAHSR luggage tag</p>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Bag</span><span className="font-medium">{scanResult.name}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Type</span><span>{scanResult.category}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Color</span><span>{scanResult.color}</span></div>
                  {scanResult.description && <div className="flex justify-between"><span className="text-gray-500">Description</span><span className="text-right max-w-[60%]">{scanResult.description}</span></div>}
                </div>

                <div className="mt-4 p-3 bg-blue-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center text-white font-bold">
                      {(scanResult.ownerName || 'P').charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold">{(scanResult.ownerName || 'Passenger').split(' ')[0]} {(scanResult.ownerName || '').split(' ')[1]?.charAt(0) || ''}.</div>
                      <div className="text-xs text-gray-500">{maskContact(scanResult.contactInfo || '')}</div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button className="btn-primary flex-1 flex items-center justify-center gap-2">
                    <Phone size={16} /> {t('luggage', 'callOwner')}
                  </button>
                  <button className="btn-secondary flex-1 flex items-center justify-center gap-2">
                    <Mail size={16} /> {t('luggage', 'messageOwner')}
                  </button>
                </div>

                <p className="text-[10px] text-gray-400 text-center mt-3">
                  🔒 No home address or full personal details are exposed. Contact shared only for luggage recovery with owner's consent.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* QR Modal */}
      <Modal isOpen={!!showQR} onClose={() => setShowQR(null)} title="Luggage QR Tag">
        {showQR && (
          <div className="text-center space-y-4">
            <div className="bg-white p-4 inline-block rounded-xl border">
              <QRCodeSVG
                value={JSON.stringify({ type: 'MAHSR-LUGGAGE', id: showQR.id, bag: showQR.name, owner: (showQR.ownerName || 'Passenger').split(' ')[0], qr: showQR.qrCode })}
                size={200}
                level="H"
              />
            </div>
            <p className="text-xs text-gray-500 font-mono">{showQR.qrCode}</p>
            <p className="text-xs text-gray-400">Print this QR and attach to your {(showQR.category || 'luggage').toLowerCase()}</p>
            <button onClick={() => window.print()} className="btn-primary w-full flex items-center justify-center gap-2">
              <Download size={16} /> Download / Print QR Tag
            </button>
          </div>
        )}
      </Modal>

      {/* Recovery Preview Modal */}
      <Modal isOpen={!!showRecovery} onClose={() => setShowRecovery(null)} title="Recovery Profile Preview">
        {showRecovery && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Check size={24} className="text-green-600" />
              </div>
              <p className="font-semibold text-green-700">What a finder would see</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-sm space-y-2">
              <div className="flex justify-between"><span className="text-gray-500">Bag</span><span className="font-medium">{showRecovery.name}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Type</span><span>{showRecovery.category}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Color</span><span>{showRecovery.color}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Owner</span><span>{(showRecovery.ownerName || 'Passenger').split(' ')[0]} {(showRecovery.ownerName || '').split(' ')[1]?.charAt(0) || ''}.</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Contact</span><span>{showRecovery.shareLimited ? maskContact(showRecovery.contactInfo || '') : (showRecovery.contactInfo || '')}</span></div>
            </div>
            <p className="text-[10px] text-gray-400 text-center">🔒 Privacy-conscious: No full address or sensitive information exposed</p>
          </div>
        )}
      </Modal>
    </div>
  )
}

