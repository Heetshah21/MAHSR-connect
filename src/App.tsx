import { Routes, Route, useLocation } from 'react-router-dom'
import MobileFrame from './components/layout/MobileFrame'
import BottomNav from './components/layout/BottomNav'
import HomePage from './pages/HomePage'
import SearchResultsPage from './pages/SearchResultsPage'
import BookingPage from './pages/BookingPage'
import JourneyPage from './pages/JourneyPage'
import TicketDetailPage from './pages/TicketDetailPage'
import StationMapPage from './pages/StationMapPage'
import AssistantPage from './pages/AssistantPage'
import ExplorePage from './pages/ExplorePage'
import FoodPage from './pages/FoodPage'
import LuggagePage from './pages/LuggagePage'
import AccessibilityPage from './pages/AccessibilityPage'
import SeatExchangePage from './pages/SeatExchangePage'
import NotificationsPage from './pages/NotificationsPage'
import ProfilePage from './pages/ProfilePage'
import { useAppStore } from './store/useAppStore'
import OnboardingFlow from './components/onboarding/OnboardingFlow'

function AppContent() {
  const location = useLocation()
  const fontSize = useAppStore(s => s.fontSize)
  const highContrast = useAppStore(s => s.highContrast)
  const hasCompletedOnboarding = useAppStore(s => s.hasCompletedOnboarding)
  const setOnboardingCompleted = useAppStore(s => s.setOnboardingCompleted)

  const showBottomNav =
    hasCompletedOnboarding &&
    ['/', '/journey', '/explore', '/assistant', '/profile'].includes(location.pathname)

  const fontClass = fontSize === 'large' ? 'text-lg' : fontSize === 'xlarge' ? 'text-xl' : ''
  const contrastClass = highContrast ? 'contrast-125 font-medium' : ''

  return (
    <div className={`${fontClass} ${contrastClass}`}>
      <MobileFrame>
        {!hasCompletedOnboarding ? (
          <OnboardingFlow onComplete={() => setOnboardingCompleted(true)} />
        ) : (
          <>
            <div className={showBottomNav ? 'pb-20' : ''}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchResultsPage />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="/journey" element={<JourneyPage />} />
                <Route path="/ticket/:id" element={<TicketDetailPage />} />
                <Route path="/station-map" element={<StationMapPage />} />
                <Route path="/assistant" element={<AssistantPage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/food" element={<FoodPage />} />
                <Route path="/luggage" element={<LuggagePage />} />
                <Route path="/accessibility" element={<AccessibilityPage />} />
                <Route path="/seat-exchange" element={<SeatExchangePage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Routes>
            </div>
            {showBottomNav && <BottomNav />}
          </>
        )}
      </MobileFrame>
    </div>
  )
}

export default function App() {
  return <AppContent />
}
