import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Search, Star, Plus, Minus, ShoppingCart, X, Leaf, Check } from 'lucide-react'
import { foodItems, foodOutlets, foodCategories } from '../data/food'
import { stations } from '../data/stations'
import { useTranslation } from '../hooks/useTranslation'
import { formatCurrency } from '../utils/helpers'
import type { FoodItem } from '../types'

export default function FoodPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [tab, setTab] = useState<'station' | 'onboard'>('station')
  const [category, setCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStation, setSelectedStation] = useState(stations[0].id)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [showCart, setShowCart] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)

  const filteredItems = foodItems.filter(item => {
    if (category === 'Jain' && !item.isJain) return false
    if (category === 'Veg' && !item.isVeg) return false
    if (category === 'Vegan' && !item.isVegan) return false
    if (category === 'Quick Bites' && item.category !== 'Snacks' && item.category !== 'Beverages') return false
    if (category === 'Beverages' && item.category !== 'Beverages') return false
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      return item.name.toLowerCase().includes(q) || item.outletName.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
    }
    return true
  })

  const addToCart = (itemId: string) => setCart(prev => ({ ...prev, [itemId]: (prev[itemId] || 0) + 1 }))
  const removeFromCart = (itemId: string) => setCart(prev => {
    const next = { ...prev }
    if (next[itemId] > 1) next[itemId]--
    else delete next[itemId]
    return next
  })

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0)
  const cartTotal = Object.entries(cart).reduce((total, [id, qty]) => {
    const item = foodItems.find(f => f.id === id)
    return total + (item ? item.price * qty : 0)
  }, 0)

  const handleOrder = () => {
    setOrderPlaced(true)
    setTimeout(() => { setOrderPlaced(false); setCart({}); setShowCart(false) }, 3000)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b sticky top-0 z-30">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => navigate(-1)}><ChevronLeft size={24} /></button>
          <h1 className="font-bold text-lg flex-1">{t('food', 'foodDiscovery')}</h1>
        </div>

        {/* Tab toggle */}
        <div className="flex mx-4 mb-3 bg-gray-100 rounded-lg p-0.5">
          <button onClick={() => setTab('station')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${tab === 'station' ? 'bg-primary-500 text-white' : 'text-gray-500'}`}>
            {t('food', 'atStation')}
          </button>
          <button onClick={() => setTab('onboard')} className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${tab === 'onboard' ? 'bg-primary-500 text-white' : 'text-gray-500'}`}>
            {t('food', 'onBoard')}
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input-field pl-11"
            placeholder={t('food', 'searchFood')}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Station selector */}
        <select className="input-field text-sm" value={selectedStation} onChange={e => setSelectedStation(e.target.value)}>
          {stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>

        {/* Category filters */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {foodCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                category === cat ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {(cat === 'Veg' || cat === 'Jain' || cat === 'Vegan') && <Leaf size={12} />}
              {cat}
            </button>
          ))}
        </div>

        {/* Food outlets */}
        <div className="space-y-3">
          {foodOutlets.map(outlet => {
            const outletItems = filteredItems.filter(i => i.outletName === outlet.name)
            if (outletItems.length === 0) return null
            return (
              <div key={outlet.id} className="card-elevated">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-bold text-sm">{outlet.name}</div>
                    <div className="text-xs text-gray-500">{outlet.type} • {outlet.walkTime}</div>
                  </div>
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star size={14} fill="currentColor" />
                    <span className="text-sm font-semibold">{outlet.rating}</span>
                  </div>
                </div>
                {outlet.dietaryTags && (
                  <div className="flex gap-1 mb-3">
                    {outlet.dietaryTags.map(tag => (
                      <span key={tag} className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded-full">{tag}</span>
                    ))}
                  </div>
                )}
                <div className="space-y-2">
                  {outletItems.slice(0, 4).map(item => (
                    <div key={item.id} className="flex items-center justify-between py-2 border-t border-gray-50">
                      <div className="flex-1">
                        <div className="flex items-center gap-1">
                          {item.isVeg && <span className="w-3 h-3 border border-green-600 flex items-center justify-center rounded-sm"><span className="w-1.5 h-1.5 bg-green-600 rounded-full" /></span>}
                          {!item.isVeg && <span className="w-3 h-3 border border-red-600 flex items-center justify-center rounded-sm"><span className="w-1.5 h-1.5 bg-red-600 rounded-full" /></span>}
                          <span className="text-sm font-medium">{item.name}</span>
                        </div>
                        {item.isJain && <span className="text-[10px] text-green-600 ml-4">Jain</span>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold">{formatCurrency(item.price)}</span>
                        {cart[item.id] ? (
                          <div className="flex items-center gap-2 bg-primary-50 rounded-lg px-1">
                            <button onClick={() => removeFromCart(item.id)} className="w-7 h-7 flex items-center justify-center text-primary-600"><Minus size={14} /></button>
                            <span className="text-sm font-bold text-primary-600 w-4 text-center">{cart[item.id]}</span>
                            <button onClick={() => addToCart(item.id)} className="w-7 h-7 flex items-center justify-center text-primary-600"><Plus size={14} /></button>
                          </div>
                        ) : (
                          <button onClick={() => addToCart(item.id)} className="w-8 h-8 border border-primary-500 rounded-lg flex items-center justify-center text-primary-500 hover:bg-primary-50">
                            <Plus size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <div className="text-4xl mb-2">🍽️</div>
            <p className="text-gray-500 text-sm">No items match your filter</p>
          </div>
        )}
      </div>

      {/* Cart bar */}
      {cartCount > 0 && (
        <div className="sticky bottom-0 bg-white border-t p-4 shadow-lg animate-slide-up">
          {orderPlaced ? (
            <div className="bg-green-50 rounded-xl p-4 text-center">
              <Check size={32} className="text-green-600 mx-auto mb-2" />
              <p className="font-semibold text-green-700">Order Placed! (Simulated)</p>
              <p className="text-xs text-gray-500 mt-1">Your food will be ready at the station</p>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="font-bold">{cartCount} item{cartCount > 1 ? 's' : ''}</div>
                <div className="text-primary-600 font-semibold">{formatCurrency(cartTotal)}</div>
              </div>
              <button onClick={handleOrder} className="btn-primary flex items-center gap-2">
                <ShoppingCart size={18} /> Pre-order Now (Simulated)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

