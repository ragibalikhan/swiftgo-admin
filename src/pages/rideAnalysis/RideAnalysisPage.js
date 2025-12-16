import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Modal from '../../components/Modal';
import './RideAnalysisPage.css';

const COLORS = ['#00C49F', '#FFBB28', '#FF8042', '#0088FE', '#8884d8'];

const RideAnalysisPage = () => {
  const [ongoingRides, setOngoingRides] = useState([]);
  const [driversNotStarted, setDriversNotStarted] = useState([]);
  const [availableDrivers, setAvailableDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [selectedRide, setSelectedRide] = useState(null);
  const [selectedNewDriver, setSelectedNewDriver] = useState('');
  const [stats, setStats] = useState({
    ongoing: 0,
    completed: 0,
    pending: 0,
    cancelled: 0,
  });

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setOngoingRides([
        { id: 1, customer: 'Alice Brown', driver: 'John Smith', driverId: 1, pickup: '123 Main St', dropoff: '456 Oak Ave', startTime: '10:30 AM', status: 'in_progress', estimatedArrival: '11:00 AM' },
        { id: 2, customer: 'Bob Wilson', driver: 'Sarah Johnson', driverId: 2, pickup: '789 Pine Rd', dropoff: '321 Elm St', startTime: '10:45 AM', status: 'in_progress', estimatedArrival: '11:15 AM' },
        { id: 3, customer: 'Carol Davis', driver: 'Michael Brown', driverId: 3, pickup: '567 Cedar Ln', dropoff: '890 Maple Dr', startTime: '11:00 AM', status: 'waiting_pickup', estimatedArrival: '11:45 AM' },
      ]);

      setDriversNotStarted([
        { id: 4, name: 'Emily Davis', phone: '+1234567893', scheduledTime: '10:00 AM', customer: 'Dan White', tripId: 4, reason: 'Vehicle issue reported' },
        { id: 5, name: 'David Wilson', phone: '+1234567894', scheduledTime: '10:15 AM', customer: 'Eve Black', tripId: 5, reason: 'Driver not responding' },
      ]);

      setAvailableDrivers([
        { id: 6, name: 'Frank Miller', rating: 4.8, completedRides: 245 },
        { id: 7, name: 'Grace Lee', rating: 4.9, completedRides: 312 },
        { id: 8, name: 'Henry Clark', rating: 4.7, completedRides: 178 },
      ]);

      setStats({
        ongoing: 15,
        completed: 89,
        pending: 12,
        cancelled: 3,
      });

      setLoading(false);
    }, 500);
  }, []);

  const handleReassign = (ride) => {
    setSelectedRide(ride);
    setShowReassignModal(true);
  };

  const confirmReassign = () => {
    if (!selectedNewDriver) {
      alert('Please select a driver');
      return;
    }
    const newDriver = availableDrivers.find(d => d.id === parseInt(selectedNewDriver));
    setOngoingRides(ongoingRides.map(r => 
      r.id === selectedRide.id 
        ? { ...r, driver: newDriver.name, driverId: newDriver.id }
        : r
    ));
    setShowReassignModal(false);
    setSelectedRide(null);
    setSelectedNewDriver('');
    alert(`Ride reassigned to ${newDriver.name} successfully!`);
  };

  const handleReassignFromNotStarted = (notStartedDriver) => {
    const ride = {
      id: notStartedDriver.tripId,
      customer: notStartedDriver.customer,
      driver: notStartedDriver.name,
      driverId: notStartedDriver.id,
    };
    setSelectedRide(ride);
    setShowReassignModal(true);
  };

  const pieData = [
    { name: 'Ongoing', value: stats.ongoing },
    { name: 'Completed', value: stats.completed },
    { name: 'Pending', value: stats.pending },
    { name: 'Cancelled', value: stats.cancelled },
  ];

  const hourlyData = [
    { hour: '6AM', rides: 5 },
    { hour: '7AM', rides: 12 },
    { hour: '8AM', rides: 28 },
    { hour: '9AM', rides: 35 },
    { hour: '10AM', rides: 22 },
    { hour: '11AM', rides: 18 },
    { hour: '12PM', rides: 25 },
    { hour: '1PM', rides: 30 },
    { hour: '2PM', rides: 20 },
    { hour: '3PM', rides: 15 },
    { hour: '4PM', rides: 32 },
    { hour: '5PM', rides: 40 },
  ];

  if (loading) {
    return <div className="ride-analysis-page"><div className="loading">Loading ride analysis...</div></div>;
  }

  return (
    <div className="ride-analysis-page">
      <div className="page-header">
        <h1>Ride Analysis Dashboard</h1>
        <button className="btn-refresh" onClick={() => window.location.reload()}>
          Refresh Data
        </button>
      </div>

      <div className="stats-row">
        <div className="stat-card ongoing">
          <h3>Ongoing Rides</h3>
          <p className="count">{stats.ongoing}</p>
        </div>
        <div className="stat-card completed">
          <h3>Completed Today</h3>
          <p className="count">{stats.completed}</p>
        </div>
        <div className="stat-card pending">
          <h3>Pending</h3>
          <p className="count">{stats.pending}</p>
        </div>
        <div className="stat-card cancelled">
          <h3>Cancelled</h3>
          <p className="count">{stats.cancelled}</p>
        </div>
      </div>

      <div className="charts-row">
        <div className="chart-container">
          <h3>Rides by Hour</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="rides" fill="#0088FE" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-container">
          <h3>Ride Status Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="section">
        <h2>Ongoing Rides</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Driver</th>
                <th>Pickup</th>
                <th>Dropoff</th>
                <th>Start Time</th>
                <th>ETA</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {ongoingRides.map(ride => (
                <tr key={ride.id}>
                  <td>{ride.customer}</td>
                  <td>{ride.driver}</td>
                  <td>{ride.pickup}</td>
                  <td>{ride.dropoff}</td>
                  <td>{ride.startTime}</td>
                  <td>{ride.estimatedArrival}</td>
                  <td>
                    <span className={`status-badge ${ride.status}`}>
                      {ride.status === 'in_progress' ? 'In Progress' : 'Waiting Pickup'}
                    </span>
                  </td>
                  <td>
                    <button className="btn-reassign" onClick={() => handleReassign(ride)}>
                      Reassign
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="section alert-section">
        <h2>Drivers Not Started Rides</h2>
        <div className="alert-cards">
          {driversNotStarted.map(driver => (
            <div key={driver.id} className="alert-card">
              <div className="alert-header">
                <span className="driver-name">{driver.name}</span>
                <span className="scheduled-time">Scheduled: {driver.scheduledTime}</span>
              </div>
              <div className="alert-body">
                <p><strong>Customer:</strong> {driver.customer}</p>
                <p><strong>Reason:</strong> {driver.reason}</p>
                <p><strong>Contact:</strong> {driver.phone}</p>
              </div>
              <div className="alert-actions">
                <button className="btn-contact">Contact Driver</button>
                <button className="btn-reassign" onClick={() => handleReassignFromNotStarted(driver)}>
                  Reassign Ride
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showReassignModal && selectedRide && (
        <Modal onClose={() => setShowReassignModal(false)}>
          <div className="modal-content">
            <h2>Reassign Ride</h2>
            <p>Select a new driver for this ride:</p>
            <div className="ride-details">
              <p><strong>Customer:</strong> {selectedRide.customer}</p>
              <p><strong>Current Driver:</strong> {selectedRide.driver}</p>
            </div>
            <div className="form-group">
              <label>Select Available Driver</label>
              <select 
                value={selectedNewDriver} 
                onChange={(e) => setSelectedNewDriver(e.target.value)}
              >
                <option value="">-- Select Driver --</option>
                {availableDrivers.map(driver => (
                  <option key={driver.id} value={driver.id}>
                    {driver.name} (Rating: {driver.rating}, Rides: {driver.completedRides})
                  </option>
                ))}
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowReassignModal(false)}>Cancel</button>
              <button className="btn-confirm" onClick={confirmReassign}>Confirm Reassignment</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default RideAnalysisPage;
