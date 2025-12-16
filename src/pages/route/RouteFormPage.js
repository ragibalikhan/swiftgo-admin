// ride-sharing-app-admin-main/src/pages/route/RouteFormPage.js

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getRouteById, createRoute, updateRoute } from "../../services/api";
import "./RouteFormPage.css";

// Helper to create a new, blank stop object for our form state
const createNewStop = () => ({
  id: `temp_${Date.now()}_${Math.random()}`,
  name: "",
  latitude: "",  // Keep as string for the input field
  longitude: "", // Keep as string for the input field
});

const initialFormState = {
  name: "",
  description: "",
  isActive: true,
  stops: [createNewStop()],
};

const RouteFormPage = () => {
  const { routeId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pageTitle, setPageTitle] = useState("Add New Route");

  // Fetch existing route data if in "edit" mode
  const fetchRoute = useCallback(async (id) => {
    setIsLoading(true);
    try {
      const routeData = await getRouteById(id);
      setFormData({
        name: routeData.name || "",
        description: routeData.description || "",
        isActive: routeData.isActive,
        // Populate all fields from the backend data
        stops: routeData.stops.map((stop) => ({
          id: stop.id || `temp_${Math.random()}`,
          name: stop.name,
          latitude: stop.latitude || "",
          longitude: stop.longitude || "",
        })),
      });
      setPageTitle(`Edit Route: ${routeData.name}`);
    } catch (err) {
      setError(err.message || "Failed to fetch route data.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (routeId) {
      fetchRoute(routeId);
    } else {
      setPageTitle("Add New Route");
      setFormData(initialFormState);
    }
  }, [routeId, fetchRoute]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (error) setError(null);
  };

  const handleStopChange = (index, e) => {
    const { name, value } = e.target;
    const newStops = [...formData.stops];
    newStops[index] = { ...newStops[index], [name]: value };
    setFormData((prev) => ({ ...prev, stops: newStops }));
  };

  const addStopField = () => {
    setFormData((prev) => ({
      ...prev,
      stops: [...prev.stops, createNewStop()],
    }));
  };

  const removeStopField = (index) => {
    if (formData.stops.length <= 1) {
      setError("A route must have at least one stop.");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      stops: prev.stops.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.stops.some((stop) => !stop.name.trim())) {
      setError("Stop names cannot be empty. Please fill in all stop names.");
      return;
    }
    if (formData.stops.length < 2) {
      setError("A route must have at least two stops.");
      return;
    }

    setIsLoading(true);

    const payload = {
      name: formData.name,
      description: formData.description,
      isActive: formData.isActive,
      originAreaName: formData.stops[0].name,
      destinationAreaName: formData.stops[formData.stops.length - 1].name,
      stops: formData.stops.map((stop, index) => {
        let type = "pickup_dropoff";
        if (index === 0) type = "pickup";
        if (index === formData.stops.length - 1) type = "dropoff";

        return {
          name: stop.name.trim(),
          latitude: Number(stop.latitude) || 0,
          longitude: Number(stop.longitude) || 0,
          sequence: index + 1,
          type: type,
          isActive: true,
        };
      }),
    };

    try {
      if (routeId) {
        await updateRoute(routeId, payload);
      } else {
        await createRoute(payload);
      }
      navigate("/routes");
    } catch (err) {
      const apiError = err.response?.data?.message || err.message || "Operation failed";
      setError(Array.isArray(apiError) ? apiError.join(", ") : apiError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>{pageTitle}</h1>
      </header>
      <div className="page-content-wrapper route-form-page-content">
        {isLoading && <p className="loading-message">Loading form...</p>}
        {error && <p className="error-message">{error}</p>}
        {!isLoading && (
          <form onSubmit={handleSubmit} className="route-form">
            <div>
              <label htmlFor="name">Route Name</label>
              <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} required disabled={isLoading} placeholder="e.g., Morning Shuttle to Tech Park"/>
            </div>
            <div>
              <label htmlFor="description">Description (Optional)</label>
              <textarea id="description" name="description" value={formData.description} onChange={handleInputChange} disabled={isLoading}/>
            </div>

            <div className="stops-form-section">
              <h3>Stops</h3>
              <p className="instructions">Enter the name for each stop. Coordinates are optional.</p>
              
              {formData.stops.map((stop, index) => (
                <div key={stop.id} className="stop-entry-card">
                  {/* === THE FIX IS HERE === */}
                  {/* The button is now outside the header div, allowing correct absolute positioning */}
                  <button type="button" className="button-danger remove-stop-button" onClick={() => removeStopField(index)} disabled={isLoading || formData.stops.length <= 1}>×</button>
                  
                  <div className="stop-header">
                      <span className="stop-sequence-number">{index + 1}</span>
                      <div className="stop-field-full">
                          <label>Stop Name</label>
                          <input type="text" name="name" value={stop.name} onChange={(e) => handleStopChange(index, e)} required disabled={isLoading} placeholder="e.g., Central Station"/>
                      </div>
                  </div>
                  <div className="stop-coords">
                      <div className="stop-field-half">
                          <label>Latitude (Optional)</label>
                          <input type="number" step="any" name="latitude" value={stop.latitude} onChange={(e) => handleStopChange(index, e)} disabled={isLoading} placeholder="e.g., 34.0522"/>
                      </div>
                      <div className="stop-field-half">
                          <label>Longitude (Optional)</label>
                          <input type="number" step="any" name="longitude" value={stop.longitude} onChange={(e) => handleStopChange(index, e)} disabled={isLoading} placeholder="e.g., -118.2437"/>
                      </div>
                  </div>
                </div>
              ))}
              <button type="button" onClick={addStopField} className="button-secondary add-stop-button" disabled={isLoading}>+ Add Another Stop</button>
            </div>

            <div className="checkbox-container">
              <input type="checkbox" id="isActive" name="isActive" checked={formData.isActive} onChange={handleInputChange} disabled={isLoading}/>
              <label htmlFor="isActive">Mark route as active</label>
            </div>

            <div className="form-actions">
              <button type="button" className="button-secondary" onClick={() => navigate("/routes")} disabled={isLoading}>Cancel</button>
              <button type="submit" className="button-primary" disabled={isLoading}>{isLoading ? "Saving..." : routeId ? "Save Changes" : "Create Route"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default RouteFormPage;