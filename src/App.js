import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
  useNavigate,
} from 'react-router-dom';

import Sidebar from './components/Sidebar';

import LoginPage from './pages/login/LoginPage';
import HomePage from './pages/homePage/HomePage';
import UsersPage from './pages/user/UsersPage';
import DriverListPage from './pages/driver/DriverListPage';
import DriverFormPage from './pages/driver/DriverFormPage';
import DriverDetailsPage from './pages/driver/DriverDetailsPage';
import CustomerListPage from './pages/customer/CustomerListPage';
import CustomerFormPage from './pages/customer/CustomerFormPage';
import RoutesPage from './pages/route/RoutesPage';
import RouteFormPage from './pages/route/RouteFormPage';
import VehiclesPage from './pages/vehicle/VehiclesPage';
import VehicleFormPage from './pages/vehicle/VehicleFormPage';
import TripsPage from './pages/trip/TripsPage';
import TripFormPage from './pages/trip/TripFormPage';
import BookingsPage from './pages/booking/BookingsPage';
import BookingFormPage from './pages/booking/BookingFormPage';
import KycPage from './pages/kyc/KycPage';
import KycUploadPage from './pages/kyc/KycUploadPage';
import KycReviewPage from './pages/kyc/KycReviewPage';

import EarningsPage from './pages/earnings/EarningsPage';
import SettlementPage from './pages/settlement/SettlementPage';
import RideAnalysisPage from './pages/rideAnalysis/RideAnalysisPage';
import PackagesPage from './pages/packages/PackagesPage';
import SosAlertsPage from './pages/sos/SosAlertsPage';

import './App.css';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = sessionStorage.getItem('isAuthenticated');
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const MainLayout = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem('isAuthenticated');
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-container">
      <Sidebar onLogout={handleLogout} />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<HomePage />} />
          <Route path="users" element={<UsersPage />} />

          <Route path="earnings" element={<EarningsPage />} />
          <Route path="settlements" element={<SettlementPage />} />
          <Route path="ride-analysis" element={<RideAnalysisPage />} />
          <Route path="packages" element={<PackagesPage />} />
          <Route path="sos-alerts" element={<SosAlertsPage />} />

          <Route path="drivers" element={<DriverListPage />} />
          <Route path="drivers/new" element={<DriverFormPage />} />
          <Route path="drivers/edit/:driverId" element={<DriverFormPage />} />
          <Route path="drivers/:driverId/details" element={<DriverDetailsPage />} />

          <Route path="customers" element={<CustomerListPage />} />
          <Route path="customers/new" element={<CustomerFormPage />} />
          <Route path="customers/edit/:customerId" element={<CustomerFormPage />} />

          <Route path="routes" element={<RoutesPage />} />
          <Route path="routes/new" element={<RouteFormPage />} />
          <Route path="routes/edit/:routeId" element={<RouteFormPage />} />

          <Route path="vehicles" element={<VehiclesPage />} />
          <Route path="vehicles/new" element={<VehicleFormPage />} />
          <Route path="vehicles/edit/:vehicleId" element={<VehicleFormPage />} />

          <Route path="trips" element={<TripsPage />} />
          <Route path="trips/new" element={<TripFormPage />} />
          <Route path="trips/edit/:tripId" element={<TripFormPage />} />

          <Route path="bookings" element={<BookingsPage />} />
          <Route path="bookings/new" element={<BookingFormPage />} />
          <Route path="bookings/edit/:bookingId" element={<BookingFormPage />} />

          <Route path="kyc" element={<KycPage />} />
          <Route path="kyc/upload" element={<KycUploadPage />} />
          <Route path="kyc/review/:documentId" element={<KycReviewPage />} />
          <Route path="kyc/users/:userId/documents" element={<KycPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
