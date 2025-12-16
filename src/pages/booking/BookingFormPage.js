import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
// --- FIX #1: IMPORT getCustomers INSTEAD OF getUsers ---
import {
  getBookingById,
  updateBooking,
  getTrips,
  getCustomers, // Use our fixed helper function
  getRouteById,
} from "../../services/api";
import "./BookingFormPage.css";

const initialFormState = {
  tripId: "",
  customerId: "",
  seatNumber: "",
  price: "",
  pickupStopId: "",
  dropoffStopId: "",
  status: "pending_payment", 
};

const bookingStatuses = ["pending_payment", "confirmed", "ongoing", "completed", "cancelled_by_user", "cancelled_by_admin", "no_show"];

const BookingFormPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(bookingId);

  const [formData, setFormData] = useState(initialFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingData, setIsFetchingData] = useState(false);
  const [isFetchingDropdownData, setIsFetchingDropdownData] = useState(false);
  const [error, setError] = useState(null);
  const [pageTitle, setPageTitle] = useState("Add New Booking");
  const [availableTrips, setAvailableTrips] = useState([]);
  const [availableCustomers, setAvailableCustomers] = useState([]);
  const [availableStops, setAvailableStops] = useState([]);

  const formatDateTimeSafeDisplay = useCallback((isoString) => { if (!isoString) return "N/A"; try { const d = new Date(isoString); return isNaN(d.getTime()) ? "Invalid" : d.toLocaleString(); } catch { return "Error"; } }, []);
  const formatDateTimeForInput = useCallback((iso) => { if (!iso) return ""; try { return new Date(iso).toISOString().slice(0, 16); } catch { return ""; } }, []);
  const formatDateTimeForPayload = useCallback((local) => { if (!local) return null; try { return new Date(local).toISOString(); } catch { return null; } }, []);

  const fetchStopsForRoute = useCallback(async (routeId) => { if (!routeId) { setAvailableStops([]); return; } try { const d = await getRouteById(routeId); setAvailableStops(d.stops || []); } catch (err) { setAvailableStops([]); } }, [getRouteById]);

  const fetchBooking = useCallback(async (id) => {
    setIsFetchingData(true);
    setError(null);
    try {
      const bookingData = await getBookingById(id);
      setFormData({
        tripId: bookingData.scheduledTripId || "",
        customerId: bookingData.userId || "",
        seatNumber: bookingData.bookedSeatIds?.join(', ') || "",
        price: bookingData.totalFarePaid?.toString() || "",
        pickupStopId: bookingData.pickupStopId || "",
        dropoffStopId: bookingData.dropOffStopId || "",
        status: bookingData.status || "pending_payment",
      });
      setPageTitle(`Edit Booking: ${bookingData.crn}`);
      if (bookingData.scheduledTrip?.routeId) {
        fetchStopsForRoute(bookingData.scheduledTrip.routeId);
      }
    } catch (err) {
      setError(err.message || "Failed to fetch booking data");
    } finally {
      setIsFetchingData(false);
    }
  }, [fetchStopsForRoute]);

  const fetchDropdownData = useCallback(async () => {
    setIsFetchingDropdownData(true);
    try {
      // --- FIX #2: CALL getCustomers() DIRECTLY ---
      const [tripsData, customersData] = await Promise.all([
        getTrips(), 
        getCustomers() // This now uses the correct API call
      ]);
      setAvailableTrips(tripsData || []);
      setAvailableCustomers(customersData || []);
    } catch (err) {
      setError("Could not load dropdown data.");
    } finally {
      setIsFetchingDropdownData(false);
    }
  }, []); // Removed dependencies as they are not needed here

  useEffect(() => {
    fetchDropdownData();
    if (bookingId) {
      fetchBooking(bookingId);
    } else {
      setPageTitle("Add New Booking");
      setFormData(initialFormState);
    }
  }, [bookingId, fetchDropdownData, fetchBooking]);

  useEffect(() => {
    if (!bookingId && formData.tripId) {
      const selectedTrip = availableTrips.find((trip) => trip.id === formData.tripId);
      if (selectedTrip?.route?.id) { fetchStopsForRoute(selectedTrip.route.id); } 
      else { setAvailableStops([]); }
    }
  }, [formData.tripId, availableTrips, fetchStopsForRoute, bookingId]);
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newState = { ...prev, [name]: value };
      if (name === "tripId") { newState.pickupStopId = ""; newState.dropoffStopId = ""; }
      return newState;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isEditing) {
      setError("Admin booking creation is not supported via this form.");
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      await updateBooking(bookingId, { status: formData.status });
      navigate("/bookings");
    } catch (err) {
      const apiError = err.response?.data?.message || err.message || "Operation failed";
      setError(Array.isArray(apiError) ? apiError.join(", ") : apiError);
    } finally {
      setIsLoading(false);
    }
  };

  const formDisabled = isLoading || isFetchingData || isFetchingDropdownData;

  return (
    <div className="page-container">
      <header className="page-header"><h1>{pageTitle}</h1></header>
      <div className="page-content-wrapper booking-form-page-content">
        {(isFetchingData || isFetchingDropdownData) && <p className="loading-message">Loading form data...</p>}
        {error && <p className="error-message">{error}</p>}
        {!isFetchingData && (
          <form onSubmit={handleSubmit} className="booking-form">
            <h3>Booking Details</h3>
            {!isEditing ? (
              <div className="admin-notice"><p>Admin creation of bookings is disabled. Please use the user application.</p></div>
            ) : (
              <>
                <div className="form-field-readonly"><label>Trip:</label><span>{availableTrips.find(t => t.id === formData.tripId)?.route?.name || '...'}</span></div>
                <div className="form-field-readonly"><label>Customer:</label><span>{availableCustomers.find(c => c.id === formData.customerId)?.fullName || '...'}</span></div>
              </>
            )}
            <div><label htmlFor="seatNumber">Seat Number:</label><input type="text" id="seatNumber" name="seatNumber" value={formData.seatNumber} readOnly disabled /></div>
            <div><label htmlFor="price">Price (Optional):</label><input type="number" id="price" name="price" value={formData.price} readOnly disabled /></div>
            
            <div className="form-section">
              <h3>Stops (Determined by Trip Route)</h3>
              <div><label htmlFor="pickupStopId">Pickup Stop:</label><select id="pickupStopId" name="pickupStopId" value={formData.pickupStopId} disabled={true}><option value={formData.pickupStopId}>{availableStops.find(s=>s.id === formData.pickupStopId)?.name || formData.pickupStopId}</option></select></div>
              <div><label htmlFor="dropoffStopId">Dropoff Stop:</label><select id="dropoffStopId" name="dropoffStopId" value={formData.dropoffStopId} disabled={true}><option value={formData.dropoffStopId}>{availableStops.find(s=>s.id === formData.dropoffStopId)?.name || formData.dropoffStopId}</option></select></div>
            </div>
            
            {isEditing && (
              <div className="form-section">
                <h3>Update Specifics</h3>
                <div>
                  <label htmlFor="status">Status:</label>
                  <select id="status" name="status" value={formData.status} onChange={handleInputChange} required disabled={formDisabled}>
                    {bookingStatuses.map((s) => (<option key={s} value={s}>{s.replace(/_/g, " ").toUpperCase()}</option>))}
                  </select>
                </div>
              </div>
            )}
            
            <div className="form-actions">
              <button type="button" className="button-secondary" onClick={() => navigate("/bookings")} disabled={isLoading}>Cancel</button>
              <button type="submit" className="button-primary" disabled={!isEditing || isLoading}>{isLoading ? "Saving..." : "Save Changes"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BookingFormPage;