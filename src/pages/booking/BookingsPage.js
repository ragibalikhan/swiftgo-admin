import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getBookings, deleteBooking } from "../../services/api";
import "./BookingsPage.css";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const BookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    dateRange: 'all',
    driver: '',
    location: '',
  });

  const fetchBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getBookings();
      setBookings(data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to fetch bookings"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleDelete = async (bookingId) => {
    if (window.confirm(`Are you sure you want to delete booking ID: ${bookingId.substring(0, 8)}...?`)) {
      setIsLoading(true);
      setError(null);
      try {
        await deleteBooking(bookingId);
        fetchBookings();
      } catch (err) {
        setError(
          err.response?.data?.message || err.message || "Failed to delete booking"
        );
        setIsLoading(false);
      }
    }
  };
  
  const formatDateTimeSafe = (isoString) => {
    if (!isoString) return 'N/A';
    try {
        return new Date(isoString).toLocaleString();
    } catch {
        return 'Invalid Date';
    }
  };

  const mockDailyData = [
    { date: 'Mon', bookings: 45 },
    { date: 'Tue', bookings: 52 },
    { date: 'Wed', bookings: 38 },
    { date: 'Thu', bookings: 61 },
    { date: 'Fri', bookings: 78 },
    { date: 'Sat', bookings: 89 },
    { date: 'Sun', bookings: 67 },
  ];

  const mockStatusData = [
    { name: 'Confirmed', value: 45 },
    { name: 'Pending', value: 20 },
    { name: 'Completed', value: 85 },
    { name: 'Cancelled', value: 12 },
  ];

  const mockWeeklyData = [
    { week: 'Week 1', bookings: 320 },
    { week: 'Week 2', bookings: 380 },
    { week: 'Week 3', bookings: 290 },
    { week: 'Week 4', bookings: 410 },
  ];

  const filteredBookings = bookings.filter(b => {
    if (filters.status !== 'all' && b.status?.toLowerCase() !== filters.status) return false;
    return true;
  });

  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter(b => b.status === 'CONFIRMED').length;
  const pendingBookings = bookings.filter(b => b.status === 'PENDING').length;

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Booking Management</h1>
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
              <h3>Total Bookings</h3>
              <p className="stat-value">{totalBookings || 162}</p>
            </div>
            <div className="stat-card confirmed">
              <h3>Confirmed</h3>
              <p className="stat-value">{confirmedBookings || 85}</p>
            </div>
            <div className="stat-card pending">
              <h3>Pending</h3>
              <p className="stat-value">{pendingBookings || 32}</p>
            </div>
          </div>

          <div className="charts-row">
            <div className="chart-card">
              <h3>Daily Bookings (This Week)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockDailyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="bookings" fill="#0088FE" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-card">
              <h3>Booking Status Distribution</h3>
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
            <div className="chart-card">
              <h3>Weekly Trend</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={mockWeeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="bookings" stroke="#00C49F" strokeWidth={2} />
                </LineChart>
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
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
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
          placeholder="Filter by location..."
          value={filters.location}
          onChange={(e) => setFilters({...filters, location: e.target.value})}
          className="filter-input"
        />
      </div>

      <div className="page-content-wrapper bookings-page-content">
        <Link to="/bookings/new" className="button-style button-success margin-bottom-medium">
          Add New Booking
        </Link>

        {isLoading && <p className="loading-message">Loading bookings...</p>}
        {error && <p className="error-message">{error}</p>}

        {!isLoading && filteredBookings.length === 0 && !error && <p>No bookings found.</p>}
        
        {!isLoading && filteredBookings.length > 0 && (
          <table className="bookings-table">
            <thead>
              <tr>
                <th className="id-column">Booking CRN</th>
                <th className="customer-column">Customer Name</th>
                <th className="trip-column">Trip Route</th>
                <th className="trip-column">Departure</th>
                <th className="seat-column">Seats</th>
                <th className="price-column">Fare Paid</th>
                <th className="status-column">Status</th>
                <th className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.crn || b.id.substring(0, 8) + '...'}</td>
                  <td>{b.user?.fullName || 'N/A'}</td>
                  <td>{b.scheduledTrip?.route?.name || 'N/A'}</td>
                  <td>{formatDateTimeSafe(b.tripDepartureDateTime)}</td>
                  <td className="text-center">{b.numberOfSeatsBooked || 'N/A'}</td>
                  <td className="price-cell">{b.totalFarePaid} {b.currency}</td>
                  <td>
                    <span className={`status-badge status-${b.status?.toLowerCase().replace(/_/g, '-') || 'pending'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <Link to={`/bookings/edit/${b.id}`} className="button-style button-edit">
                      Edit/Details
                    </Link>
                    <button onClick={() => handleDelete(b.id)} className="button-danger" disabled={isLoading}>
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

export default BookingsPage;
