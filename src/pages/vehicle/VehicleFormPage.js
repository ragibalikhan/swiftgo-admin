// src/pages/vehicle/VehicleFormPage.js
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
// FIX: Import the new getVehicleTypes function
import {
  getVehicleById,
  createVehicle,
  updateVehicle,
  getVehicleTypes,
} from "../../services/api";
import "./VehicleFormPage.css";

const initialFormState = {
  registrationNumber: "",
  modelName: "",
  color: "",
  vehicleTypeId: "",
  actualPassengerCapacity: "",
  status: "active",
};

const VehicleFormPage = () => {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(vehicleId);

  const [formData, setFormData] = useState(initialFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pageTitle, setPageTitle] = useState("Add New Vehicle");
  const [vehicleTypes, setVehicleTypes] = useState([]);

  // FIX: This function now works
  const fetchVehicleTypes = useCallback(async () => {
    try {
        console.log("Fetching vehicle types...");
        const types = await getVehicleTypes();
        setVehicleTypes(types || []);
    } catch (err) {
        console.error("Failed to fetch vehicle types:", err);
        // We won't set a blocking error, just log it. The form can still be used.
    }
  }, []);

  const fetchVehicle = useCallback(async (id) => {
    setIsLoading(true);
    try {
      const vehicleData = await getVehicleById(id);
      setFormData({
        registrationNumber: vehicleData.registrationNumber || "",
        modelName: vehicleData.modelName || "",
        color: vehicleData.color || "",
        vehicleTypeId: vehicleData.vehicleTypeId || "",
        actualPassengerCapacity: vehicleData.actualPassengerCapacity || "",
        status: vehicleData.status || "active",
      });
      setPageTitle(`Edit Vehicle: ${vehicleData.registrationNumber}`);
    } catch (err) {
      setError(err.message || "Failed to fetch vehicle data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVehicleTypes(); // Fetch types for the dropdown
    if (isEditing) {
      fetchVehicle(vehicleId);
    } else {
      setPageTitle("Add New Vehicle");
      setFormData(initialFormState);
    }
  }, [vehicleId, isEditing, fetchVehicle, fetchVehicleTypes]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const payload = {
      ...formData,
      actualPassengerCapacity: formData.actualPassengerCapacity 
        ? parseInt(formData.actualPassengerCapacity, 10) 
        : null,
    };
    if (!payload.actualPassengerCapacity) {
        delete payload.actualPassengerCapacity;
    }

    try {
      if (isEditing) {
        await updateVehicle(vehicleId, payload);
      } else {
        await createVehicle(payload);
      }
      navigate("/vehicles");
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
      <div className="page-content-wrapper vehicle-form-page-content">
        {isLoading && <p className="loading-message">Loading form...</p>}
        {error && <p className="error-message">{error}</p>}
        {!isLoading && (
          <form onSubmit={handleSubmit} className="vehicle-form">
            <div><label>Registration Number:</label><input type="text" name="registrationNumber" value={formData.registrationNumber} onChange={handleInputChange} required disabled={isLoading}/></div>
            <div><label>Model Name:</label><input type="text" name="modelName" value={formData.modelName} onChange={handleInputChange} required disabled={isLoading}/></div>
            <div><label>Color:</label><input type="text" name="color" value={formData.color} onChange={handleInputChange} disabled={isLoading}/></div>
            <div>
              <label>Vehicle Type:</label>
              <select name="vehicleTypeId" value={formData.vehicleTypeId} onChange={handleInputChange} required disabled={isLoading || vehicleTypes.length === 0}>
                <option value="">-- Select a Type --</option>
                {vehicleTypes.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}
              </select>
              {vehicleTypes.length === 0 && <small>No vehicle types found. You can add them in the (future) Vehicle Types admin page.</small>}
            </div>
            <div><label>Actual Passenger Capacity:</label><input type="number" name="actualPassengerCapacity" value={formData.actualPassengerCapacity} onChange={handleInputChange} placeholder="Optional, overrides type capacity" disabled={isLoading}/></div>
            <div>
                <label>Status:</label>
                <select name="status" value={formData.status} onChange={handleInputChange} required disabled={isLoading}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="under_maintenance">Under Maintenance</option>
                </select>
            </div>
            
            <div className="form-actions">
              <button type="button" className="button-secondary" onClick={() => navigate("/vehicles")} disabled={isLoading}>Cancel</button>
              <button type="submit" className="button-primary" disabled={isLoading}>{isLoading ? "Saving..." : isEditing ? "Save Changes" : "Create Vehicle"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default VehicleFormPage;