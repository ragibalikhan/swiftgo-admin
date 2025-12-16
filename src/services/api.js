// src/services/api.js
import axios from 'axios';
import { API_BASE_URL } from '../config';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error.response?.data?.message || error.message);
    return Promise.reject(error);
  }
);

// USER & CUSTOMER SERVICES
export const getUsers = (params) => apiClient.get('/admin/users', { params });
export const getUserById = (id) => apiClient.get(`/admin/users/${id}`);
export const createUser = (userData) => apiClient.post('/admin/users', userData);
export const updateUser = (id, userData) => apiClient.patch(`/admin/users/${id}`, userData);
export const deleteUser = (id) => apiClient.delete(`/admin/users/${id}`);
export const getCustomers = () => getUsers({ role: 'passenger' });
export const createCustomer = (customerData) => createUser({ ...customerData, role: 'passenger' });
export const getCustomerById = (id) => getUserById(id);
export const updateCustomer = (id, customerData) => updateUser(id, customerData);
export const deleteCustomer = (id) => deleteUser(id);


// --- DRIVER SERVICES ---
export const getDrivers = () => apiClient.get('/admin/drivers');
export const getDriverById = (id) => apiClient.get(`/admin/drivers/${id}`);
export const approveDriver = (id) => apiClient.patch(`/admin/drivers/${id}/approve`);
export const rejectDriver = (id, reason) => apiClient.patch(`/admin/drivers/${id}/reject`, { rejectionReason: reason });
export const createDriver = (driverData) => createUser({ ...driverData, role: 'driver' });
export const updateDriver = (id, driverData) => updateUser(id, driverData);
export const deleteDriver = (id) => deleteUser(id);
export const getDriverCommission = (id) => apiClient.get(`/admin/drivers/${id}/commission`);
export const updateDriverCommission = (id, commissionData) => apiClient.patch(`/admin/drivers/${id}/commission`, commissionData);


// ROUTE SERVICE
export const getRoutes = (params) => apiClient.get('/admin/routes', { params });
export const getRouteById = (id) => apiClient.get(`/admin/routes/${id}`);
export const createRoute = (routeData) => apiClient.post('/admin/routes', routeData);
export const updateRoute = (id, routeData) => apiClient.patch(`/admin/routes/${id}`, routeData);
export const deleteRoute = (id) => apiClient.delete(`/admin/routes/${id}`);
export const getRouteAnalytics = (params) => apiClient.get('/admin/routes/analytics', { params });

// VEHICLE SERVICE
export const getVehicles = (params) => apiClient.get('/admin/vehicles', { params });
export const getVehicleById = (id) => apiClient.get(`/admin/vehicles/${id}`);
export const createVehicle = (vehicleData) => apiClient.post('/admin/vehicles', vehicleData);
export const updateVehicle = (id, vehicleData) => apiClient.patch(`/admin/vehicles/${id}`, vehicleData);
export const deleteVehicle = (id) => apiClient.delete(`/admin/vehicles/${id}`);
export const getVehicleTypes = () => apiClient.get('/admin/vehicle-types');

// TRIP SERVICE
export const getTrips = (params) => apiClient.get('/admin/trips', { params });
export const getTripById = (id) => apiClient.get(`/admin/trips/${id}`);
export const createTrip = (tripData) => apiClient.post('/admin/trips', tripData);
export const updateTrip = (id, tripData) => apiClient.patch(`/admin/trips/${id}`, tripData);
export const deleteTrip = (id) => apiClient.delete(`/admin/trips/${id}`);
export const getTripAnalytics = (params) => apiClient.get('/admin/trips/analytics', { params });
export const reassignTrip = (tripId, newDriverId) => apiClient.patch(`/admin/trips/${tripId}/reassign`, { driverId: newDriverId });
export const getOngoingTrips = () => apiClient.get('/admin/trips', { params: { status: 'ongoing' } });

// BOOKING SERVICE
export const getBookings = (params) => apiClient.get('/admin/bookings', { params: { ...params, cache: 0 } });
export const getBookingById = (id) => apiClient.get(`/admin/bookings/${id}`);
export const createBooking = (bookingData) => apiClient.post('/admin/bookings', bookingData);
export const updateBooking = (id, bookingData) => apiClient.patch(`/admin/bookings/${id}`, bookingData);
export const deleteBooking = (id) => apiClient.delete(`/admin/bookings/${id}`);
export const getBookingAnalytics = (params) => apiClient.get('/admin/bookings/analytics', { params });

// BANK ACCOUNT SERVICE
export const getBankAccounts = (params) => apiClient.get('/admin/bank-accounts', { params });
export const getBankAccountById = (id) => apiClient.get(`/admin/bank-accounts/${id}`);
export const createBankAccount = (bankAccountData) => apiClient.post('/admin/bank-accounts', bankAccountData);
export const updateBankAccount = (id, bankAccountData) => apiClient.patch(`/admin/bank-accounts/${id}`, bankAccountData);
export const deleteBankAccount = (id) => apiClient.delete(`/admin/bank-accounts/${id}`);

// KYC SERVICES
export const submitUserKycDocument = (kycData) => apiClient.post('/admin/kyc/users/documents', kycData);
export const reviewUserKycDocument = (documentId, reviewData) => apiClient.patch(`/admin/kyc/documents/${documentId}/review`, reviewData);
export const getUserKycDocuments = (userId) => apiClient.get(`/admin/kyc/users/${userId}/documents`);
export const getPendingKycDocuments = () => apiClient.get('/admin/kyc/documents/pending-review');
export const getKycDocumentById = (documentId) => apiClient.get(`/admin/kyc/document/${documentId}`);
export const getKycDocumentTypes = () => apiClient.get('/admin/kyc-document-types');
export const getKycDocumentTypeById = (id) => apiClient.get(`/admin/kyc-document-types/${id}`);
export const createKycDocumentType = (typeData) => apiClient.post('/admin/kyc-document-types', typeData);
export const updateKycDocumentType = (id, typeData) => apiClient.patch(`/admin/kyc-document-types/${id}`, typeData);
export const deleteKycDocumentType = (id) => apiClient.delete(`/admin/kyc-document-types/${id}`);

// Admin Service
export const getAdmins = () => apiClient.get("/admin/users", { params: { role: 'admin' } });

// EARNINGS SERVICE
export const getEarnings = (params) => apiClient.get('/admin/earnings', { params });
export const getEarningsAnalytics = (params) => apiClient.get('/admin/earnings/analytics', { params });
export const getEarningsSummary = (params) => apiClient.get('/admin/earnings/summary', { params });

// SETTLEMENT SERVICE
export const getSettlements = (params) => apiClient.get('/admin/settlements', { params });
export const getSettlementById = (id) => apiClient.get(`/admin/settlements/${id}`);
export const createSettlement = (settlementData) => apiClient.post('/admin/settlements', settlementData);
export const getDriverPayouts = (driverId, params) => apiClient.get(`/admin/drivers/${driverId}/payouts`, { params });
export const settleDriverPayment = (driverId, payoutData) => apiClient.post(`/admin/drivers/${driverId}/settle`, payoutData);
export const getDriverSettlementHistory = (driverId) => apiClient.get(`/admin/drivers/${driverId}/settlements`);

// PACKAGES/SUBSCRIPTIONS SERVICE
export const getPackages = (params) => apiClient.get('/admin/packages', { params });
export const getPackageById = (id) => apiClient.get(`/admin/packages/${id}`);
export const createPackage = (packageData) => apiClient.post('/admin/packages', packageData);
export const updatePackage = (id, packageData) => apiClient.patch(`/admin/packages/${id}`, packageData);
export const deletePackage = (id) => apiClient.delete(`/admin/packages/${id}`);

// SOS SERVICE
export const getSosAlerts = (params) => apiClient.get('/admin/sos', { params });
export const getSosAlertById = (id) => apiClient.get(`/admin/sos/${id}`);
export const acknowledgeSosAlert = (id) => apiClient.patch(`/admin/sos/${id}/acknowledge`);
export const resolveSosAlert = (id, resolution) => apiClient.patch(`/admin/sos/${id}/resolve`, { resolution });

// RIDE ANALYSIS SERVICE
export const getRideAnalysis = (params) => apiClient.get('/admin/rides/analysis', { params });
export const getDriversNotStarted = () => apiClient.get('/admin/rides/drivers-not-started');
export const getAvailableDrivers = () => apiClient.get('/admin/drivers', { params: { status: 'available' } });

export default apiClient;
