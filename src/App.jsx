import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import DashboardPage from './pages/DashboardPage';
import CreateTripPage from './pages/CreateTripPage';
import MyTripsPage from './pages/MyTripsPage';
import TripDetailPage from './pages/TripDetailPage';
import ItineraryPage from './pages/ItineraryPage';
import DiscoverPage from './pages/DiscoverPage';
import BudgetPage from './pages/BudgetPage';
import PackingPage from './pages/PackingPage';
import SharedTripPage from './pages/SharedTripPage';
import ProfilePage from './pages/ProfilePage';
import NotesPage from './pages/NotesPage';
import AdminPage from './pages/AdminPage';
import FavoritesPage from './pages/FavoritesPage';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Auth */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Dashboard */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

          {/* Trips */}
          <Route path="/trips" element={<ProtectedRoute><MyTripsPage /></ProtectedRoute>} />
          <Route path="/trips/new" element={<ProtectedRoute><CreateTripPage /></ProtectedRoute>} />
          <Route path="/trips/:id" element={<ProtectedRoute><TripDetailPage /></ProtectedRoute>} />
          <Route path="/trips/:id/edit" element={<ProtectedRoute><CreateTripPage /></ProtectedRoute>} />
          <Route path="/trips/:id/itinerary" element={<ProtectedRoute><ItineraryPage /></ProtectedRoute>} />
          <Route path="/trips/:id/budget" element={<ProtectedRoute><BudgetPage /></ProtectedRoute>} />
          <Route path="/trips/:id/packing" element={<ProtectedRoute><PackingPage /></ProtectedRoute>} />
          <Route path="/trips/:id/notes" element={<ProtectedRoute><NotesPage /></ProtectedRoute>} />

          {/* Discover */}
          <Route path="/discover" element={<ProtectedRoute><DiscoverPage /></ProtectedRoute>} />

          {/* Profile & Favorites */}
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />

          {/* Public shared trip (no auth required) */}
          <Route path="/shared/:token" element={<SharedTripPage />} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
