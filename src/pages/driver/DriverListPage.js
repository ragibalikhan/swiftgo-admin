import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDrivers, deleteDriver } from '../../services/api';
import './DriverListPage.css';

const StatusBadge = ({ status }) => {
  const statusClass = status ? status.toLowerCase().replace(/_/g, '-') : 'default';
  return <span className={`status-badge ${statusClass}`}>{status ? status.replace(/_/g, ' ') : 'N/A'}</span>;
};

const DriverListPage = () => {
  const [drivers, setDrivers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();

  const fetchDrivers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getDrivers();
      setDrivers(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch drivers.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  const handleViewDetails = (driverId) => {
    navigate(`/drivers/${driverId}/details`);
  };

  const handleDeleteDriver = async (driver) => {
    const confirmMessage = driver.status === 'APPROVED' 
      ? `Are you sure you want to delete the APPROVED driver "${driver.fullName}"? This action cannot be undone.`
      : `Are you sure you want to delete driver "${driver.fullName}"?`;
    
    if (window.confirm(confirmMessage)) {
      setIsLoading(true);
      try {
        await deleteDriver(driver.id);
        await fetchDrivers();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete driver.');
        setIsLoading(false);
      }
    }
  };

  const filteredDrivers = drivers.filter(driver => {
    const matchesSearch = 
      driver.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.mobileNumber?.includes(searchTerm);
    
    const matchesStatus = statusFilter === 'all' || 
      driver.status?.toLowerCase() === statusFilter.toLowerCase();
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Driver Management</h1>
        <button onClick={() => navigate('/drivers/new')} className="button-primary">
          Add New Driver
        </button>
      </header>

      <div className="filters-section">
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="filter-input search-input"
        />
        <select 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <div className="page-content-wrapper">
        {isLoading && <p className="loading-message">Loading drivers...</p>}
        {error && <p className="error-message">{error}</p>}
        {!isLoading && !error && (
          <div className="table-container">
            <table className="data-table driver-list-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Mobile Number</th>
                  <th>Email</th>
                  <th className="status-column">Status</th>
                  <th className="actions-column">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDrivers.length > 0 ? (
                  filteredDrivers.map((driver) => (
                    <tr key={driver.id}>
                      <td>{driver.fullName || 'Not Provided'}</td>
                      <td>{driver.mobileNumber}</td>
                      <td>{driver.email || 'N/A'}</td>
                      <td className="status-cell">
                        <StatusBadge status={driver.status} />
                      </td>
                      <td className="actions-cell">
                        <button
                          onClick={() => handleViewDetails(driver.id)}
                          className="button-secondary"
                        >
                          View & Approve
                        </button>
                        <button
                          onClick={() => handleDeleteDriver(driver)}
                          className="button-danger"
                          disabled={isLoading}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center">No drivers found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverListPage;
