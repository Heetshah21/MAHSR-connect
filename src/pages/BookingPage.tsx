import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import { useTranslation } from '../hooks/useTranslation'
import { formatCurrency, generateBookingId, generatePNR, generateQRData } from '../utils/helpers'
import { QRCodeSVG } from 'qrcode.react'
import { ChevronLeft, Check, Users, CreditCard, Armchair, Info, Download, Share2, PartyPopper } from 'lucide-react'
import type { Booking, Passenger, Seat } from '../types'

const STEPS = ['Class', 'Passengers', 'Seats', 'Summary', 'Confirmed']

function generateCoachSeats(coachId: string, classType: string): Seat[] {
  const cols = classType === 'standard' ? 5 : 4
  const rows = 8
  const seats: Seat[] = []
  const letters = classType === 'standard' ? ['A','B','C','D','E'] : ['A','B','C','D']
  for (let r = 1; r <= rows; r++) {
    for (let c = 0; c < cols; c++) {
      const num = `${r}${letters[c]}`
      const isOccupied = Math.random() < 0.35
      const isSpecial = r === 1 && (c === 0 || c === cols - 1)
      let seatType: 'window' | 'middle' | 'aisle' = 'middle'
      if (c === 0 || c === cols - 1) seatType = 'window'
      else if (c === 1 || c === cols - 2) seatType = 'aisle'
      seats.push({
        id: `${coachId}-${num}`,
        number: num,
        row: r,
        col: c,
        type: seatType,
        status: isSpecial ? 'special' : isOccupied ? 'occupied' : 'available',
        coach: coachId,
      })
    }
  }
  return seats
}

export default function BookingPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const {
    selectedTrain, selectedClass, setSelectedClass,
    selectedSeats, setSelectedSeats,
    searchParams, addBooking, addNotification, setActiveBooking,
    userProfile,
  } = useAppStore()

  const [step, setStep] = useState(0)
  const [passengers, setPassengers] = useState<Passenger[]>([{
    name: userProfile.name, age: 25, gender: 'Male', idType: 'Aadhaar', idNumber: '9876-5432-1012', seatPreference: 'window'
  }])
  const [selectedCoach, setSelectedCoach] = useState('A1')
  const [coachSeats, setCoachSeats] = useState<Record<string, Seat[]>>({})
  const [promoCode, setPromoCode] = useState('')
  const [promoApplied, setPromoApplied] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)

  const train = selectedTrain
  if (!train) {
    return (
      <div className="p-6 text-center mt-20">
        <p className="text-gray-500">No train selected</p>
        <button onClick={() => navigate('/')} className="btn-primary mt-4">Go Home</button>
      </div>
    )
  }

  const classInfo = train.classes.find(c => c.type === selectedClass) || train.classes[0]
  const coaches = selectedClass === 'business' ? ['A1', 'A2'] : selectedClass === 'firstClass' ? ['B1', 'B2'] : ['C1', 'C2', 'C3']

  const getSeatsForCoach = (coach: string) => {
    if (!coachSeats[coach]) {
      const seats = generateCoachSeats(coach, selectedClass)
      setCoachSeats(prev => ({ ...prev, [coach]: seats }))
      return seats
    }
    return coachSeats[coach]
  }

  const toggleSeat = (seatId: string) => {
    const seats = getSeatsForCoach(selectedCoach)
    const seat = seats.find(s => s.id === seatId)
    if (!seat || seat.status === 'occupied') return
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seatId))
    } else if (selectedSeats.length < searchParams.passengers) {
      setSelectedSeats([...selectedSeats, seatId])
    }
  }

  const baseFare = classInfo.fare * searchParams.passengers
  const gst = Math.round(baseFare * 0.05)
  const convFee = 30
  const discount = promoApplied ? Math.round(baseFare * 0.1) : 0
  const totalFare = baseFare + gst + convFee - discount

  const handleConfirm = () => {
    const bookingId = generateBookingId()
    const pnr = generatePNR()
    const seatNumbers = selectedSeats.map(s => s.split('-')[1]).join(', ')
    const booking: Booking = {
      id: bookingId,
      pnr,
      train,
      passengers,
      selectedClass: selectedClass as Booking['selectedClass'],
      coach: selectedCoach,
      seats: selectedSeats.map(s => s.split('-')[1]),
      totalFare,
      status: 'confirmed',
      bookedAt: new Date().toISOString(),
      qrData: generateQRData({ bookingId, pnr, train: train.name, from: train.origin, to: train.destination, coach: selectedCoach, seats: seatNumbers, class: selectedClass }),
      date: searchParams.date,
    }
    addBooking(booking)
    setActiveBooking(booking)
    setConfirmedBooking(booking)
    addNotification({
      id: `notif-${Date.now()}`,
      type: 'boarding',
      title: 'Booking Confirmed! 🎉',
      message: `Your ${train.name} ticket from ${train.origin} to ${train.destination} is confirmed. PNR: ${pnr}`,
      timestamp: new Date().toISOString(),
      read: false,
      actionUrl: `/ticket/${bookingId}`,
      category: 'journey',
      isToday: true,
    })
    setStep(4)
  }

  const renderStepIndicator = () => (
    <div className="flex items-center justify-between px-4 py-3 bg-white border-b">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
            i < step ? 'bg-green-500 text-white' : i === step ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-500'
          }`}>
            {i < step ? <Check size={14} /> : i + 1}
          </div>
          {i < STEPS.length - 1 && <div className={`w-6 h-0.5 mx-0.5 ${i < step ? 'bg-green-500' : 'bg-gray-200'}`} />}
        </div>
      ))}
    </div>
  )

  const renderStep0 = () => (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="card-elevated">
        <div className="text-xs text-gray-400 uppercase tracking-wide mb-2">Selected Train</div>
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="font-bold text-lg">{train.name}</div>
            <div className="text-sm text-gray-500">{train.number}</div>
          </div>
          <span className={`badge ${train.status === 'On Time' ? 'badge-success' : 'badge-warning'}`}>{train.status}</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span>{train.departureTime}</span>
          <span className="flex-1 border-t border-dashed border-gray-300 relative">
            <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-white px-2 text-xs text-gray-400">{train.duration}</span>
          </span>
          <span>{train.arrivalTime}</span>
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>{train.origin}</span>
          <span>{train.destination}</span>
        </div>
      </div>

      <div>
        <h3 className="section-title mb-3">{t('booking', 'class')}</h3>
        <div className="space-y-3">
          {train.classes.map(cls => (
            <button
              key={cls.type}
              onClick={() => setSelectedClass(cls.type)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                selectedClass === cls.type
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-100 hover:border-gray-200'
              }`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-semibold">{cls.name}</div>
                  <div className="text-sm text-gray-500">{cls.available} seats available</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-primary-600">{formatCurrency(cls.fare)}</div>
                  <div className="text-xs text-gray-400">per person</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  const renderStep1 = () => (
    <div className="p-4 space-y-4 animate-fade-in">
      <h3 className="section-title flex items-center gap-2"><Users size={20} /> {t('booking', 'passengerDetails')}</h3>
      {Array.from({ length: searchParams.passengers }).map((_, i) => (
        <div key={i} className="card-elevated space-y-3">
          <div className="text-sm font-semibold text-gray-600">Passenger {i + 1}</div>
          <input
            className="input-field"
            placeholder={t('booking', 'passengerName')}
            value={passengers[i]?.name || ''}
            onChange={e => {
              const p = [...passengers]
              p[i] = { ...p[i] || { name: '', age: 25, gender: 'Male', idType: 'Aadhaar', idNumber: '', seatPreference: 'window' }, name: e.target.value }
              setPassengers(p)
            }}
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              className="input-field"
              type="number"
              placeholder={t('booking', 'age')}
              value={passengers[i]?.age || ''}
              onChange={e => {
                const p = [...passengers]
                p[i] = { ...p[i] || { name: '', age: 25, gender: 'Male', idType: 'Aadhaar', idNumber: '', seatPreference: 'window' }, age: parseInt(e.target.value) || 0 }
                setPassengers(p)
              }}
            />
            <select
              className="input-field"
              value={passengers[i]?.gender || 'Male'}
              onChange={e => {
                const p = [...passengers]
                p[i] = { ...p[i] || { name: '', age: 25, gender: 'Male', idType: 'Aadhaar', idNumber: '', seatPreference: 'window' }, gender: e.target.value as Passenger['gender'] }
                setPassengers(p)
              }}
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select
              className="input-field"
              value={passengers[i]?.idType || 'Aadhaar'}
              onChange={e => {
                const p = [...passengers]
                p[i] = { ...p[i] || { name: '', age: 25, gender: 'Male', idType: 'Aadhaar', idNumber: '', seatPreference: 'window' }, idType: e.target.value as Passenger['idType'] }
                setPassengers(p)
              }}
            >
              <option>Aadhaar</option>
              <option>PAN Card</option>
              <option>Passport</option>
            </select>
            <input
              className="input-field"
              placeholder={t('booking', 'idNumber')}
              value={passengers[i]?.idNumber || ''}
              onChange={e => {
                const p = [...passengers]
                p[i] = { ...p[i] || { name: '', age: 25, gender: 'Male', idType: 'Aadhaar', idNumber: '', seatPreference: 'window' }, idNumber: e.target.value }
                setPassengers(p)
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )

  const renderStep2 = () => {
    const seats = getSeatsForCoach(selectedCoach)
    const cols = selectedClass === 'standard' ? 5 : 4
    const letters = selectedClass === 'standard' ? ['A','B','C','D','E'] : ['A','B','C','D']
    const aisleAfter = selectedClass === 'standard' ? 1 : 1

    return (
      <div className="p-4 space-y-4 animate-fade-in">
        <h3 className="section-title flex items-center gap-2"><Armchair size={20} /> {t('booking', 'selectSeat')}</h3>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {coaches.map(c => (
            <button
              key={c}
              onClick={() => setSelectedCoach(c)}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                selectedCoach === c ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              Coach {c}
            </button>
          ))}
        </div>

        <div className="card-elevated">
          <div className="bg-primary-500 text-white text-center py-2 rounded-t-lg text-sm font-medium">
            🚄 Coach {selectedCoach} — Front
          </div>

          <div className="p-3">
            <div className="flex justify-center gap-1 mb-2 text-xs text-gray-400">
              {letters.map((l, i) => (
                <div key={l} className="flex">
                  <div className="w-9 text-center">{l}</div>
                  {i === aisleAfter && <div className="w-6" />}
                </div>
              ))}
            </div>

            {Array.from({ length: 8 }).map((_, row) => (
              <div key={row} className="flex justify-center gap-1 mb-1.5">
                {Array.from({ length: cols }).map((_, col) => {
                  const seat = seats.find(s => s.row === row + 1 && s.col === col)
                  if (!seat) return null
                  const isSelected = selectedSeats.includes(seat.id)
                  const isOccupied = seat.status === 'occupied'
                  const isSpecial = seat.status === 'special'

                  return (
                    <div key={seat.id} className="flex">
                      <button
                        onClick={() => toggleSeat(seat.id)}
                        disabled={isOccupied}
                        className={`w-9 h-9 rounded-lg text-xs font-medium transition-all ${
                          isSelected
                            ? 'bg-primary-500 text-white shadow-md scale-105'
                            : isOccupied
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : isSpecial
                            ? 'bg-amber-100 border-2 border-amber-400 text-amber-700 hover:bg-amber-200'
                            : 'bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100'
                        }`}
                      >
                        {seat.number}
                      </button>
                      {col === aisleAfter && <div className="w-6 flex items-center justify-center text-gray-300 text-[10px]">│</div>}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>

          <div className="flex gap-4 justify-center py-3 border-t text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-4 h-4 bg-blue-50 border border-blue-200 rounded" /> Available</span>
            <span className="flex items-center gap-1"><span className="w-4 h-4 bg-primary-500 rounded" /> Selected</span>
            <span className="flex items-center gap-1"><span className="w-4 h-4 bg-gray-200 rounded" /> Occupied</span>
            <span className="flex items-center gap-1"><span className="w-4 h-4 bg-amber-100 border border-amber-400 rounded" /> Special</span>
          </div>
        </div>

        {selectedSeats.length > 0 && (
          <div className="bg-primary-50 rounded-xl p-3 text-sm">
            <span className="font-medium text-primary-700">Selected: </span>
            {selectedSeats.map(s => s.split('-')[1]).join(', ')} in Coach {selectedCoach}
          </div>
        )}
      </div>
    )
  }

  const renderStep3 = () => (
    <div className="p-4 space-y-4 animate-fade-in">
      <h3 className="section-title flex items-center gap-2"><CreditCard size={20} /> {t('booking', 'fareBreakdown')}</h3>
      <div className="card-elevated space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Base Fare ({classInfo.name} × {searchParams.passengers})</span>
          <span className="font-medium">{formatCurrency(baseFare)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">GST (5%)</span>
          <span>{formatCurrency(gst)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Convenience Fee</span>
          <span>{formatCurrency(convFee)}</span>
        </div>
        {promoApplied && (
          <div className="flex justify-between text-sm text-green-600">
            <span>Promo Discount (10%)</span>
            <span>-{formatCurrency(discount)}</span>
          </div>
        )}
        <div className="border-t pt-3 flex justify-between font-bold text-lg">
          <span>{t('booking', 'totalFare')}</span>
          <span className="text-primary-600">{formatCurrency(totalFare)}</span>
        </div>
      </div>

      <div className="card">
        <div className="text-sm font-medium mb-2">Promo Code</div>
        <div className="flex gap-2">
          <input
            className="input-field flex-1"
            placeholder="Enter code (try MAHSR10)"
            value={promoCode}
            onChange={e => setPromoCode(e.target.value)}
          />
          <button
            className="btn-primary text-sm px-4"
            onClick={() => {
              if (promoCode.toUpperCase() === 'MAHSR10') setPromoApplied(true)
            }}
          >
            Apply
          </button>
        </div>
        {promoApplied && <p className="text-green-600 text-xs mt-1">✓ MAHSR10 applied — 10% off!</p>}
      </div>

      <div className="card-elevated">
        <div className="text-xs text-gray-400 uppercase tracking-wide mb-2">Journey Summary</div>
        <p className="text-sm"><strong>{train.name}</strong> ({train.number})</p>
        <p className="text-sm text-gray-600">{train.origin} → {train.destination}</p>
        <p className="text-sm text-gray-600">{searchParams.date} • {train.departureTime} – {train.arrivalTime}</p>
        <p className="text-sm text-gray-600">Coach {selectedCoach} • Seat {selectedSeats.map(s => s.split('-')[1]).join(', ')}</p>
        <p className="text-sm text-gray-600">{classInfo.name} • {searchParams.passengers} Passenger(s)</p>
      </div>
    </div>
  )

  const renderStep4 = () => {
    if (!confirmedBooking) return null
    return (
      <div className="p-4 space-y-4 animate-fade-in">
        <div className="text-center py-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <PartyPopper size={32} className="text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-green-700">{t('booking', 'bookingConfirmed')}</h2>
          <p className="text-sm text-gray-500 mt-1">Your ticket has been booked successfully</p>
        </div>

        <div className="card-elevated text-center">
          <div className="bg-primary-500 text-white py-3 rounded-t-xl -mt-4 -mx-4 mb-4">
            <div className="text-xs opacity-80">MAHSR CONNECT</div>
            <div className="font-bold">{train.name}</div>
          </div>

          <div className="flex items-center justify-center gap-4 mb-3">
            <div className="text-center">
              <div className="font-bold">{train.departureTime}</div>
              <div className="text-xs text-gray-500">{train.origin}</div>
            </div>
            <div className="text-primary-500">→</div>
            <div className="text-center">
              <div className="font-bold">{train.arrivalTime}</div>
              <div className="text-xs text-gray-500">{train.destination}</div>
            </div>
          </div>

          <div className="text-sm text-gray-600 mb-4">{searchParams.date}</div>

          <div className="flex justify-center mb-4">
            <QRCodeSVG value={confirmedBooking.qrData || ''} size={160} level="H" />
          </div>

          <div className="text-xs text-gray-400 mb-3">
            <div>Booking ID: <span className="font-mono font-medium text-gray-700">{confirmedBooking.id}</span></div>
            <div>PNR: <span className="font-mono font-medium text-gray-700">{confirmedBooking.pnr}</span></div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center border-t pt-3">
            <div>
              <div className="text-xs text-gray-400">{t('booking', 'coach')}</div>
              <div className="font-bold">{selectedCoach}</div>
            </div>
            <div>
              <div className="text-xs text-gray-400">{t('booking', 'seat')}</div>
              <div className="font-bold">{confirmedBooking.seats.join(', ')}</div>
            </div>
            <div>
              <div className="text-xs text-gray-400">{t('booking', 'class')}</div>
              <div className="font-bold">{classInfo.name}</div>
            </div>
          </div>

          <div className="mt-3 inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full">
            <Check size={12} /> Secure QR • Verified for Boarding
          </div>
        </div>

        <div className="flex gap-3">
          <button className="btn-secondary flex-1 flex items-center justify-center gap-2" onClick={() => window.print()}>
            <Download size={16} /> {t('booking', 'downloadTicket')}
          </button>
          <button className="btn-secondary flex-1 flex items-center justify-center gap-2">
            <Share2 size={16} /> {t('booking', 'shareTicket')}
          </button>
        </div>

        <button className="btn-primary w-full" onClick={() => navigate('/journey')}>
          Go to My Journey →
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="sticky top-0 z-30 bg-white shadow-sm">
        <div className="flex items-center gap-3 px-4 py-3">
          <button onClick={() => step > 0 && step < 4 ? setStep(step - 1) : navigate(-1)}>
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-bold text-lg">{step === 4 ? 'Booking Confirmed' : STEPS[step]}</h1>
        </div>
        {step < 4 && renderStepIndicator()}
      </div>

      {step === 0 && renderStep0()}
      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
      {step === 4 && renderStep4()}

      {step < 4 && (
        <div className="sticky bottom-0 bg-white border-t p-4">
          {step === 3 ? (
            <button className="btn-primary w-full" onClick={handleConfirm}>
              <span className="flex items-center justify-center gap-2"><Info size={16} /> Confirm & Pay (Simulated)</span>
            </button>
          ) : (
            <button
              className="btn-primary w-full"
              disabled={step === 2 && selectedSeats.length < searchParams.passengers}
              onClick={() => setStep(step + 1)}
            >
              Continue →
            </button>
          )}
        </div>
      )}
    </div>
  )
}

