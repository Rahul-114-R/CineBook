import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { BookingProvider } from './context/BookingContext';
import { ToastProvider } from './components/Toast';
import { CartProvider } from './components/Cart/CartContext';

import RootLayout from './layouts/RootLayout';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingScreen from './components/LoadingScreen';

import Home from './pages/Home';
import Movies from './pages/Movies';
import MovieDetail from './pages/MovieDetail';
import Theatres from './pages/Theatres';
import TheatreDetail from './pages/TheatreDetail';
import Search from './pages/Search';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

import SelectShow from './pages/booking/SelectShow';
import SelectSeats from './pages/booking/SelectSeats';
import FoodCourt from './pages/booking/FoodCourt';
import Checkout from './pages/booking/Checkout';
import Confirmation from './pages/booking/Confirmation';

import Profile from './pages/profile/Profile';
import MyBookings from './pages/profile/MyBookings';
import BookingDetail from './pages/profile/BookingDetail';
import Favorites from './pages/profile/Favorites';
import Reviews from './pages/profile/Reviews';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMovies from './pages/admin/AdminMovies';
import AdminTheatres from './pages/admin/AdminTheatres';
import AdminShows from './pages/admin/AdminShows';
import AdminUsers from './pages/admin/AdminUsers';
import AdminReports from './pages/admin/AdminReports';
import AdminCoupons from './pages/admin/AdminCoupons';

import ManagerLayout from './pages/manager/ManagerLayout';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import ManagerBookings from './pages/manager/ManagerBookings';

import NotFound from './pages/NotFound';

function LandingGate() {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="py-28"><LoadingScreen label="Rolling the reels…" /></div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  return <Home />;
}

function AppInner() {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        <Route index element={<LandingGate />} />
        <Route path="movies" element={<Movies />} />
        <Route path="movies/:id" element={<MovieDetail />} />
        <Route path="theatres" element={<Theatres />} />
        <Route path="theatres/:id" element={<TheatreDetail />} />
        <Route path="search" element={<Search />} />

        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />

        <Route path="book/movie/:id" element={<SelectShow />} />
        <Route path="book/seats/:showId" element={<SelectSeats />} />
        <Route path="book/food/:showId" element={<FoodCourt />} />
        <Route path="book/checkout/:showId" element={<Checkout />} />
        <Route path="book/confirmation/:bookingId" element={<Confirmation />} />

        <Route path="profile" element={<Profile />} />
        <Route path="profile/bookings" element={<MyBookings />} />
        <Route path="profile/bookings/:id" element={<BookingDetail />} />
        <Route path="profile/favorites" element={<Favorites />} />
        <Route path="profile/reviews" element={<Reviews />} />

        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="movies" element={<AdminMovies />} />
          <Route path="theatres" element={<AdminTheatres />} />
          <Route path="shows" element={<AdminShows />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>

        <Route path="manager" element={<ManagerLayout />}>
          <Route index element={<ManagerDashboard />} />
          <Route path="bookings" element={<ManagerBookings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <LocationProvider>
          <CartProvider>
            <BookingProvider>
              <BrowserRouter>
                <ErrorBoundary>
                  <AppInner />
                </ErrorBoundary>
              </BrowserRouter>
            </BookingProvider>
          </CartProvider>
        </LocationProvider>
      </ToastProvider>
    </AuthProvider>
  );
}