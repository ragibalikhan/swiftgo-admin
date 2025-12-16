import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getTrips, deleteTrip } from "../../services/api";
import "./TripsPage.css";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const TripsPage = () => {
  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    dateRange: 'all',
    driver: '',
    route: '',
  });

  const formatDateTimeSafe = useCallback((isoString) => {
    if (!isoString) return "N/A";
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return "Invalid Date";
      return date.toLocaleString();
    } catch (e) {
      console.error("Error formatting date:", isoString, e);
      return "Error Formatting";
    }
  }, []);

  const fetchTrips = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getTrips();
      setTrips(data || []);
    } catch (err) {
      console.error("Error fetching trips:", err.response?.data || err);
      setError(err.message || "Failed to fetch trips");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const handleDelete = async (tripId) => {
    if (window.confirm(`Are you sure you want to delete trip ID: ${tripId.substring(0, 8)}...?`)) {
      setIsLoading(true);
      setError(null);
      try {
        await deleteTrip(tripId);
        fetchTrips();
      } catch (err) {
        setError(err.message || "Failed to delete trip");
        setIsLoading(false);
      }
    }
  };

  const mockStatusData = [
    { name: 'Scheduled', value: 35 },
    { name: 'In Progress', value: 15 },
    { name: 'Completed', value: 120 },
    { name: 'Cancelled', value: 8 },
  ];

  const mockDailyData = [
    { hour: '6AM', trips: 8 },
    { hour: '8AM', trips: 25 },
    { hour: '10AM', trips: 18 },
    { hour: '12PM', trips: 22 },
    { hour: '2PM', trips: 15 },
    { hour: '4PM', trips: 28 },
    { hour: '6PM', trips: 35 },
    { hour: '8PM', trips: 20 },
  ];

  const filteredTrips = trips.filter(trip => {
    if (filters.status !== 'all' && trip.status?.toLowerCase() !== filters.status) return false;
    if (filters.driver && !trip.driver?.fullName?.toLowerCase().includes(filters.driver.toLowerCase())) return false;
    if (filters.route && !trip.route?.name?.toLowerCase().includes(filters.route.toLowerCase())) return false;
    return true;
  });

  const totalTrips = trips.length;
  const completedTrips = trips.filter(t => t.status === 'COMPLETED').length;
  const ongoingTrips = trips.filter(t => t.status === 'IN_PROGRESS').length;

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Trip Management</h1>
        <button 
          className="toggle-analytics-btn"
          onClick={() => setShowAnalytics(!showAnalytics)}
        >
          {showAnalytics ? 'Hide Analytics' : 'Show Analytics'}
        </button>
      </header>

      {showAnalytics && (
        <div className="analytics-section">
          <div className="stats-cards">
            <div className="stat-card">
              <h3>Total Trips</h3>
              <p className="stat-value">{totalTrips || 178}</p>
            </div>
            <div className="stat-card completed">
              <h3>Completed</h3>
              <p className="stat-value">{completedTrips || 120}</p>
            </div>
            <div className="stat-card ongoing">
              <h3>Ongoing</h3>
              <p className="stat-value">{ongoingTrips || 15}</p>
            </div>
          </div>

          <div className="charts-row">
            <div className="chart-card">
              <h3>Trips by Hour (Today)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockDailyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="trips" fill="#0088FE" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-card">
              <h3>Trip Status Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={mockStatusData}
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {mockStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <div className="filters-section">
        <select 
          value={filters.status} 
          onChange={(e) => setFilters({...filters, status: e.target.value})}
          className="filter-select"
        >
          <option value="all">All Statuses</option>
          <option value="scheduled">Scheduled</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select 
          value={filters.dateRange} 
          onChange={(e) => setFilters({...filters, dateRange: e.target.value})}
          className="filter-select"
        >
          <option value="all">All Time</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
        </select>
        <input
          type="text"
          placeholder="Filter by driver..."
          value={filters.driver}
          onChange={(e) => setFilters({...filters, driver: e.target.value})}
          className="filter-input"
        />
        <input
          type="text"
          placeholder="Filter by route..."
          value={filters.route}
          onChange={(e) => setFilters({...filters, route: e.target.value})}
          className="filter-input"
        />
      </div>

      <div className="page-content-wrapper trips-page-content">
        <Link to="/trips/new" className="button-style button-success margin-bottom-medium">
          Add New Trip
        </Link>
        {isLoading && <p className="loading-message">Loading trips...</p>}
        {error && <p className="error-message">{error}</p>}
        {!isLoading && filteredTrips.length === 0 && !error && <p>No trips found.</p>}
        {!isLoading && filteredTrips.length > 0 && (
          <table className="trips-table">
            <thead>
              <tr>
                <th className="id-column">ID</th>
                <th className="route-column">Route</th>
                <th className="vehicle-column">Vehicle</th>
                <th className="driver-column">Driver</th>
                <th className="start-time-column">Departure</th>
                <th className="status-column">Status</th>
                <th className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrips.map((trip) => (
                <tr key={trip.id}>
                  <td>{trip.id?.substring(0, 8)}...</td>
                  <td>{trip.route?.name || "N/A"}</td>
                  <td>{trip.vehicle?.registrationNumber || "N/A"}</td>
                  <td>{trip.driver?.fullName || "N/A"}</td>
                  <td>{formatDateTimeSafe(trip.departureDateTime)}</td>
                  <td>
                    <span className={`status-badge status-${trip.status?.toLowerCase() || 'scheduled'}`}>
                        {trip.status}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <Link to={`/trips/edit/${trip.id}`} className="button-style button-edit">
                      Edit
                    </Link>
                    <button onClick={() => handleDelete(trip.id)} className="button-danger" disabled={isLoading}>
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

export default TripsPage;
