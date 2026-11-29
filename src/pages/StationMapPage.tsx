import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Navigation, Eye, Accessibility, MapPin, Coffee, Bath, Elevator, Info, ArrowUp, ChevronRight } from 'lucide-react'
import { stations } from '../data/stations'
import { useTranslation } from '../hooks/useTranslation'

interface Landmark {
  id: string
  name: string
  x: number
  y: number
  w: number
  h: number
  color: string
  icon: string
  level: string
}

const LANDMARKS: Landmark[] = [
  { id: 'entrance', name: 'Main Entrance', x: 150, y: 520, w: 200, h: 40, color: '#6366f1', icon: '🚪', level: 'G' },
  { id: 'security', name: 'Security Check', x: 160, y: 450, w: 180, h: 35, color: '#ef4444', icon: '🛡️', level: 'G' },
  { id: 'ticket-gate', name: 'Ticket Gates', x: 140, y: 380, w: 220, h: 30, color: '#8b5cf6', icon: '🎫', level: 'L1' },
  { id: 'info-desk', name: 'Info Desk', x: 50, y: 380, w: 70, h: 30, color: '#0ea5e9', icon: 'ℹ️', level: 'L1' },
  { id: 'restroom1', name: 'Restroom', x: 400, y: 380, w: 50, h: 30, color: '#14b8a6', icon: '🚻', level: 'L1' },
  { id: 'elevator1', name: 'Elevator', x: 60, y: 310, w: 40, h: 40, color: '#3b82f6', icon: '🛗', level: 'L1' },
  { id: 'escalator1', name: 'Escalator', x: 400, y: 310, w: 50, h: 40, color: '#a855f7', icon: '↗', level: 'L1' },
  { id: 'waiting', name: 'Waiting Lounge', x: 120, y: 290, w: 120, h: 50, color: '#f59e0b', icon: '💺', level: 'L2' },
  { id: 'food-court', name: 'Food Court', x: 270, y: 290, w: 110, h: 50, color: '#f97316', icon: '🍽️', level: 'L2' },
  { id: 'restroom2', name: 'Restroom', x: 400, y: 240, w: 50, h: 30, color: '#14b8a6', icon: '🚻', level: 'L2' },
  { id: 'platform1', name: 'Platform 1', x: 50, y: 100, w: 400, h: 35, color: '#1a56db', icon: '🚄', level: 'PL' },
  { id: 'platform2', name: 'Platform 2', x: 50, y: 150, w: 400, h: 35, color: '#1a56db', icon: '🚄', level: 'PL' },
  { id: 'platform3', name: 'Platform 3', x: 50, y: 200, w: 400, h: 35, color: '#1a56db', icon: '🚄', level: 'PL' },
]

const FILTERS = ['All', 'Platforms', 'Food', 'Restrooms', 'Elevators', 'Info Desk']

function getRoute(from: string, to: string, accessible: boolean): { path: string, distance: string, time: string, steps: string[] } {
  const steps: string[] = []
  const fromLm = LANDMARKS.find(l => l.id === from)
  const toLm = LANDMARKS.find(l => l.id === to)
  if (!fromLm || !toLm) return { path: '', distance: '0 m', time: '0 min', steps: [] }

  steps.push(`Start from ${fromLm.name}`)
  if (fromLm.id === 'entrance') steps.push('Proceed through Security Checkpoint')
  if (toLm.level === 'L2' || toLm.level === 'PL') {
    steps.push(accessible ? 'Take the Elevator to upper level' : 'Take the Escalator to upper level')
  }
  if (toLm.id.includes('platform')) steps.push('Follow signs to ' + toLm.name)
  steps.push(`Arrive at ${toLm.name}`)

  const dx = toLm.x - fromLm.x
  const dy = toLm.y - fromLm.y
  const dist = Math.round(Math.sqrt(dx * dx + dy * dy) * 0.4)

  const midX = (fromLm.x + fromLm.w / 2 + toLm.x + toLm.w / 2) / 2
  const path = `M ${fromLm.x + fromLm.w / 2} ${fromLm.y + fromLm.h / 2} Q ${midX} ${(fromLm.y + toLm.y) / 2} ${toLm.x + toLm.w / 2} ${toLm.y + toLm.h / 2}`

  return { path, distance: `${dist} m`, time: `${Math.max(1, Math.round(dist / 70))} min`, steps }
}

export default function StationMapPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d')
  const [selectedStation, setSelectedStation] = useState(stations[0].id)
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null)
  const [accessible, setAccessible] = useState(false)
  const [filter, setFilter] = useState('All')

  const route = selectedDestination ? getRoute('entrance', selectedDestination, accessible) : null

  const filteredLandmarks = LANDMARKS.filter(l => {
    if (filter === 'All') return true
    if (filter === 'Platforms') return l.id.includes('platform')
    if (filter === 'Food') return l.id === 'food-court'
    if (filter === 'Restrooms') return l.id.includes('restroom')
    if (filter === 'Elevators') return l.id === 'elevator1'
    if (filter === 'Info Desk') return l.id === 'info-desk'
    return true
  })

  const render2DMap = () => (
    <div className="card-elevated overflow-hidden">
      <svg viewBox="0 0 500 580" className="w-full" style={{ maxHeight: '55vh' }}>
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f5f9" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="500" height="580" fill="url(#grid)" />

        {/* Level labels */}
        <text x="15" y="115" fontSize="10" fill="#6b7280" fontWeight="600">PL</text>
        <text x="15" y="310" fontSize="10" fill="#6b7280" fontWeight="600">L2</text>
        <text x="15" y="390" fontSize="10" fill="#6b7280" fontWeight="600">L1</text>
        <text x="15" y="480" fontSize="10" fill="#6b7280" fontWeight="600">G</text>

        {/* Separators */}
        <line x1="40" y1="250" x2="460" y2="250" stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4" />
        <line x1="40" y1="360" x2="460" y2="360" stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4" />
        <line x1="40" y1="430" x2="460" y2="430" stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4" />

        {/* Landmarks */}
        {filteredLandmarks.map(lm => {
          const isSelected = selectedDestination === lm.id
          return (
            <g key={lm.id} onClick={() => setSelectedDestination(lm.id)} className="cursor-pointer">
              <rect
                x={lm.x} y={lm.y} width={lm.w} height={lm.h} rx={6}
                fill={isSelected ? lm.color : lm.color + '22'}
                stroke={lm.color}
                strokeWidth={isSelected ? 3 : 1.5}
                className="transition-all duration-300"
              />
              <text
                x={lm.x + lm.w / 2} y={lm.y + lm.h / 2 + 1}
                textAnchor="middle" dominantBaseline="middle"
                fontSize="10" fill={isSelected ? '#fff' : '#374151'} fontWeight={isSelected ? '700' : '500'}
              >
                {lm.icon} {lm.name}
              </text>
            </g>
          )
        })}

        {/* Train silhouettes on platforms */}
        {['platform1', 'platform2'].map(pid => {
          const p = LANDMARKS.find(l => l.id === pid)!
          return (
            <g key={pid + '-train'}>
              <rect x={p.x + 10} y={p.y + 5} width={120} height={p.h - 10} rx={8} fill="#1a56db33" stroke="#1a56db" strokeWidth="0.5" />
              <text x={p.x + 70} y={p.y + p.h / 2 + 1} textAnchor="middle" dominantBaseline="middle" fontSize="8" fill="#1e40af" fontWeight="600">🚄 MAHSR</text>
              {/* Coach labels */}
              {['A1','A2','A3','A4','A5'].map((c, i) => (
                <text key={c} x={p.x + 160 + i * 45} y={p.y + p.h / 2 + 1} textAnchor="middle" dominantBaseline="middle" fontSize="8" fill="#6b7280">{c}</text>
              ))}
            </g>
          )
        })}

        {/* Route */}
        {route && route.path && (
          <path d={route.path} fill="none" stroke="#1a56db" strokeWidth="3" strokeDasharray="8 4" strokeLinecap="round">
            <animate attributeName="stroke-dashoffset" from="24" to="0" dur="1s" repeatCount="indefinite" />
          </path>
        )}

        {/* Accessible path indicator */}
        {accessible && (
          <g>
            <circle cx={75} cy={325} r={12} fill="#3b82f6" />
            <text x={75} y={329} textAnchor="middle" fontSize="12" fill="white">♿</text>
          </g>
        )}
      </svg>
    </div>
  )

  const render3DView = () => {
    const levels = [
      { name: 'Platform Level', code: 'PL', color: 'bg-primary-500', items: ['Platform 1-4', 'Coach Alignment (A1-A5)', 'Boarding Gates'] },
      { name: 'Concourse (L2)', code: 'L2', color: 'bg-orange-500', items: ['Food Court', 'Executive Lounge', 'Retail Shops', 'Restrooms'] },
      { name: 'Ticketing & Services (L1)', code: 'L1', color: 'bg-purple-500', items: ['Ticket Gates', 'Help Desk', 'Luggage Counter', 'Elevators'] },
      { name: 'Ground Level (G)', code: 'G', color: 'bg-indigo-500', items: ['Main Entrance', 'Security Screening', 'Parking & Drop-off', 'Metro Connect'] },
    ]

    return (
      <div className="space-y-3 px-1">
        <div className="text-center py-3">
          <div className="text-5xl mb-2">🏗️</div>
          <p className="text-sm text-gray-500">3D-Layered Station View</p>
        </div>
        {levels.map((level, i) => (
          <div key={level.code}
            className={`relative rounded-xl overflow-hidden border-2 transition-all ${
              selectedDestination && LANDMARKS.find(l => l.id === selectedDestination)?.level === level.code
                ? 'border-primary-500 shadow-lg scale-[1.02]'
                : 'border-gray-100'
            }`}
            style={{ transform: `perspective(800px) rotateX(${3 - i}deg)` }}
          >
            <div className={`${level.color} text-white px-4 py-2 flex items-center justify-between`}>
              <span className="font-bold text-sm">{level.code}</span>
              <span className="font-medium text-sm">{level.name}</span>
            </div>
            <div className="bg-white p-3">
              <div className="flex flex-wrap gap-2">
                {level.items.map(item => (
                  <span key={item} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-md">{item}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-30">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => navigate(-1)}><ChevronLeft size={24} /></button>
          <h1 className="font-bold text-lg flex-1">{t('station', 'stationMap')}</h1>
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('2d')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === '2d' ? 'bg-primary-500 text-white' : 'text-gray-500'}`}
            >
              {t('station', 'map2D')}
            </button>
            <button
              onClick={() => setViewMode('3d')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === '3d' ? 'bg-primary-500 text-white' : 'text-gray-500'}`}
            >
              {t('station', 'view3D')}
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Station selector */}
        <select
          className="input-field"
          value={selectedStation}
          onChange={e => setSelectedStation(e.target.value)}
        >
          {stations.map(s => (
            <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
          ))}
        </select>

        {/* Accessible Route Toggle */}
        <div className="flex items-center justify-between bg-blue-50 rounded-xl px-4 py-3">
          <span className="flex items-center gap-2 text-sm font-medium text-blue-700">
            <Accessibility size={18} /> Wheelchair / Step-Free Route
          </span>
          <button
            onClick={() => setAccessible(!accessible)}
            className={`w-11 h-6 rounded-full transition-all ${accessible ? 'bg-primary-500' : 'bg-gray-300'}`}
          >
            <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${accessible ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                filter === f ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Map */}
        {viewMode === '2d' ? render2DMap() : render3DView()}

        {/* Route Info Card */}
        {route && selectedDestination && (
          <div className="card-elevated animate-slide-up">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                <Navigation size={20} className="text-primary-600" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-sm">
                  To {LANDMARKS.find(l => l.id === selectedDestination)?.name}
                </div>
                <div className="text-xs text-gray-500">~{route.time} ({route.distance})</div>
              </div>
              <ArrowUp size={20} className="text-primary-500" />
            </div>
            <div className="space-y-2 pl-2 border-l-2 border-primary-200 ml-4">
              {route.steps.map((step, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-gray-600">
                  <div className="w-2 h-2 rounded-full bg-primary-400 mt-1 -ml-[5px]" />
                  {step}
                </div>
              ))}
            </div>
            <button onClick={() => navigate('/assistant')} className="text-xs text-primary-500 font-medium mt-3 flex items-center gap-1">
              <Info size={12} /> Ask Saarthi for Help <ChevronRight size={12} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

