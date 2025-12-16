// src/pages/vehicle/VehiclesPage.js
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
// NOTE: These API functions are already defined in our api.js
import { getVehicles, deleteVehicle } from "../../services/api";
import "./VehiclesPage.css";

const VehiclesPage = () => {
  const [vehicles, setVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchVehicles = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // FIX: Our api.js getVehicles function returns the array directly.
      const data = await getVehicles();
      setVehicles(data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch vehicles");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const handleDelete = async (vehicleId, licensePlate) => {
    if (window.confirm(`Are you sure you want to delete vehicle: ${licensePlate}?`)) {
      setIsLoading(true);
      try {
        await deleteVehicle(vehicleId);
        // Refresh the list from the server to be sure it's up to date
        fetchVehicles();
      } catch (err) {
        setError(err.message || "Failed to delete vehicle");
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Vehicle Management</h1>
      </header>
      <div className="page-content-wrapper vehicles-page-content">
        <Link to="/vehicles/new" className="button-style button-success margin-bottom-medium">
          Add New Vehicle
        </Link>
        {isLoading && <p className="loading-message">Loading vehicles...</p>}
        {error && <p className="error-message">{error}</p>}

        {!isLoading && vehicles.length === 0 && !error && <p>No vehicles found.</p>}
        
        {!isLoading && vehicles.length > 0 && (
          <table className="vehicles-table">
            <thead>
              <tr>
                {/* FIX: Updating columns to match our Vehicle entity */}
                <th className="license-column">Registration #</th>
                <th className="make-model-column">Model</th>
                <th className="type-column">Type</th>
                <th className="seats-column">Capacity</th>
                <th className="status-column">Status</th>
                <th className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id}>
                  {/* FIX: Using fields from our backend Vehicle entity */}
                  <td>{v.registrationNumber}</td>
                  <td>{v.modelName}</td>
                  <td>{v.vehicleType?.name || 'N/A'}</td>
                  <td className="text-center">{v.effectivePassengerCapacity}</td>
                  <td>
                    <span className={`status-badge status-${v.status?.toLowerCase() || 'inactive'}`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <Link to={`/vehicles/edit/${v.id}`} className="button-style button-edit">
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(v.id, v.registrationNumber)}
                      className="button-danger"
                      disabled={isLoading}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default VehiclesPage;  