// src/pages/trip/TripFormPage.js
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
// --- THIS IS THE CRITICAL FIX ---
import {
  getTripById,
  createTrip,
  updateTrip,
  getRoutes,
  getVehicles,
  getDrivers, // We MUST import getDrivers, NOT getUsers
} from "../../services/api";
import "./TripFormPage.css";

const initialFormState = {
  routeId: "",
  vehicleId: "",
  driverId: "",
  departureDateTime: "",
  estimatedArrivalDateTime: "",
  pricePerSeat: "",
  status: "SCHEDULED",
  repeatDays: "1", // Default to 1 day
};

const tripStatuses = ["SCHEDULED", "ACTIVE", "COMPLETED", "CANCELLED", "FULL", "DELAYED"];

const TripFormPage = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(tripId);

  const [formData, setFormData] = useState(initialFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingData, setIsFetchingData] = useState(false);
  const [error, setError] = useState(null);
  const [pageTitle, setPageTitle] = useState("Add New Trip");
  const [availableRoutes, setAvailableRoutes] = useState([]);
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [availableDrivers, setAvailableDrivers] = useState([]);

  const formatDateTimeForInput = useCallback((iso) => {
    if (!iso) return "";
    try {
      return new Date(iso).toISOString().slice(0, 16);
    } catch (e) {
      return "";
    }
  }, []);

  const fetchTrip = useCallback(async (id) => {
      setIsFetchingData(true);
      setError(null);
      try {
        const tripData = await getTripById(id);
        setFormData({
          routeId: tripData.routeId || "",
          vehicleId: tripData.vehicleId || "",
          driverId: tripData.driverId || "",
          departureDateTime: formatDateTimeForInput(tripData.departureDateTime),
          estimatedArrivalDateTime: formatDateTimeForInput(tripData.estimatedArrivalDateTime),
          pricePerSeat: tripData.pricePerSeat || "",
          status: tripData.status.toUpperCase() || "SCHEDULED",
          pickupStopId: "",
          dropoffStopId: "",
          repeatDays: "1", // Always reset to 1 when fetching an existing trip
        });
        setPageTitle(`Edit Trip: ${tripData.id.substring(0,8)}...`);
      } catch (err) {
        setError(err.message || "Failed to fetch trip data");
      } finally {
        setIsFetchingData(false);
      }
    }, [formatDateTimeForInput]
  );

  const fetchDropdownData = useCallback(async () => {
    setIsFetchingData(true);
    try {
      // --- AND THIS IS THE CRITICAL FIX ---
      const [routesData, vehiclesData, driversData] = await Promise.all([
        getRoutes(),
        getVehicles(),
        getDrivers(), // We call getDrivers(), NOT getUsers({ role: 'driver' })
      ]);
      setAvailableRoutes(routesData || []);
      setAvailableVehicles(vehiclesData || []);
      setAvailableDrivers(driversData || []);
    } catch (err) {
      setError("Could not load dropdown data. " + (err.message || ""));
    } finally {
        setIsFetchingData(false);
    }
  }, []);

  useEffect(() => {
    fetchDropdownData();
    if (isEditing) {
      fetchTrip(tripId);
    }
  }, [tripId, isEditing, fetchTrip, fetchDropdownData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    // --- PAYLOAD IS UPDATED HERE ---
    const payload = {
      routeId: formData.routeId,
      vehicleId: formData.vehicleId,
      driverId: formData.driverId,
      departureDateTime: new Date(formData.departureDateTime).toISOString(),
      estimatedArrivalDateTime: new Date(formData.estimatedArrivalDateTime).toISOString(),
      pricePerSeat: parseFloat(formData.pricePerSeat),
      status: formData.status.toLowerCase(),
      // Add the repeatDays, ensuring it's a number
      repeatDays: parseInt(formData.repeatDays, 10),
    };

    try {
      // The repeat logic is only for creation, not editing.
      // The 'repeatDays' field will be ignored by the update endpoint.
      if (isEditing) {
        // We remove repeatDays for update to be safe, as it's not used.
        const { repeatDays, ...updatePayload } = payload;
        await updateTrip(tripId, updatePayload);
      } else {
        await createTrip(payload);
      }
      navigate("/trips");
    } catch (err) {
      const apiError = err.response?.data?.message || err.message || "Operation failed";
      setError(Array.isArray(apiError) ? apiError.join(", ") : apiError);
    } finally {
      setIsLoading(false);
    }
  };

  const formDisabled = isLoading || isFetchingData;

  return (
    <div className="page-container">
      <header className="page-header"><h1>{pageTitle}</h1></header>
      <div className="page-content-wrapper trip-form-page-content">
        {isFetchingData && <p className="loading-message">Loading form data...</p>}
        {error && <p className="error-message">{error}</p>}
        {!isFetchingData && (
          <form onSubmit={handleSubmit} className="trip-form">
            <div className="form-section">
              <h3>Trip Details</h3>
              <div>
                <label htmlFor="routeId">Route:</label>
                <select id="routeId" name="routeId" value={formData.routeId} onChange={handleInputChange} required disabled={formDisabled}>
                  <option value="">-- Select Route --</option>
                  {availableRoutes.map((route) => (<option key={route.id} value={route.id}>{route.name}</option>))}
                </select>
              </div>
              <div>
                <label htmlFor="vehicleId">Vehicle:</label>
                <select id="vehicleId" name="vehicleId" value={formData.vehicleId} onChange={handleInputChange} required disabled={formDisabled}>
                  <option value="">-- Select Vehicle --</option>
                  {availableVehicles.map((vehicle) => (<option key={vehicle.id} value={vehicle.id}>{vehicle.registrationNumber} ({vehicle.modelName})</option>))}
                </select>
              </div>
              <div>
                <label htmlFor="driverId">Driver:</label>
                <select id="driverId" name="driverId" value={formData.driverId} onChange={handleInputChange} required disabled={formDisabled}>
                  <option value="">-- Select Driver --</option>
                  {availableDrivers.map((driver) => (<option key={driver.id} value={driver.id}>{driver.fullName || `Driver ID: ${driver.id.substring(0,8)}...`}</option>))}
                </select>
              </div>
              <div>
                <label htmlFor="departureDateTime">Departure Time:</label>
                <input type="datetime-local" id="departureDateTime" name="departureDateTime" value={formData.departureDateTime} onChange={handleInputChange} required disabled={formDisabled}/>
              </div>
              <div>
                <label htmlFor="estimatedArrivalDateTime">Estimated Arrival Time:</label>
                <input type="datetime-local" id="estimatedArrivalDateTime" name="estimatedArrivalDateTime" value={formData.estimatedArrivalDateTime} onChange={handleInputChange} required disabled={formDisabled}/>
              </div>
              <div>
                <label htmlFor="pricePerSeat">Price Per Seat:</label>
                <input type="number" step="0.01" id="pricePerSeat" name="pricePerSeat" value={formData.pricePerSeat} onChange={handleInputChange} required disabled={formDisabled}/>
              </div>
              <div>
                <label htmlFor="repeatDays">Repeat for (days):</label>
                <input
                  type="number"
                  id="repeatDays"
                  name="repeatDays"
                  value={formData.repeatDays}
                  onChange={handleInputChange}
                  min="1"
                  max="30"
                  required
                  disabled={formDisabled || isEditing}
                />
              </div>
            </div>

            {isEditing && (
              <div className="form-section">
                <h3>Update Status</h3>
                <div>
                  <label htmlFor="status">Status:</label>
                  <select id="status" name="status" value={formData.status} onChange={handleInputChange} required disabled={formDisabled}>
                    {tripStatuses.map((s) => (<option key={s} value={s}>{s}</option>))}
                  </select>
                </div>
              </div>
            )}

            <div className="form-actions">
              <button type="button" className="button-secondary" onClick={() => navigate("/trips")} disabled={isLoading}>Cancel</button>
              <button type="submit" className="button-primary" disabled={isLoading}>{isLoading ? "Saving..." : isEditing ? "Save Changes" : "Create Trip"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default TripFormPage;