import React, { useState, useEffect } from 'react';
import Modal from '../../components/Modal';
import './SosAlertsPage.css';

const SosAlertsPage = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setAlerts([
        {
          id: 1,
          tripId: 'TRIP-001',
          customer: { name: 'Alice Brown', phone: '+1234567890', email: 'alice@email.com' },
          driver: { name: 'John Smith', phone: '+1234567891', email: 'john@email.com' },
          currentLocation: { lat: 40.7128, lng: -74.0060, address: '123 Main St, New York, NY' },
          pickup: '456 Oak Ave, New York, NY',
          dropoff: '789 Pine Rd, Brooklyn, NY',
          triggeredAt: '2024-01-15T10:30:00Z',
          status: 'active',
          type: 'emergency',
          notes: '',
        },
        {
          id: 2,
          tripId: 'TRIP-002',
          customer: { name: 'Bob Wilson', phone: '+1234567892', email: 'bob@email.com' },
          driver: { name: 'Sarah Johnson', phone: '+1234567893', email: 'sarah@email.com' },
          currentLocation: { lat: 40.7589, lng: -73.9851, address: '789 Broadway, New York, NY' },
          pickup: '321 Elm St, Manhattan, NY',
          dropoff: '654 Cedar Ln, Queens, NY',
          triggeredAt: '2024-01-15T10:15:00Z',
          status: 'acknowledged',
          type: 'safety_concern',
          notes: 'Driver contacted, situation being monitored',
        },
        {
          id: 3,
          tripId: 'TRIP-003',
          customer: { name: 'Carol Davis', phone: '+1234567894', email: 'carol@email.com' },
          driver: { name: 'Michael Brown', phone: '+1234567895', email: 'michael@email.com' },
          currentLocation: { lat: 40.7484, lng: -73.9857, address: '350 5th Ave, New York, NY' },
          pickup: '100 Park Ave, Manhattan, NY',
          dropoff: '200 West St, Manhattan, NY',
          triggeredAt: '2024-01-15T09:45:00Z',
          status: 'resolved',
          type: 'accident',
          notes: 'Minor fender bender, both parties safe. Police report filed.',
        },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  const handleAcknowledge = (alertId) => {
    setAlerts(alerts.map(a => 
      a.id === alertId ? { ...a, status: 'acknowledged' } : a
    ));
  };

  const handleResolve = (alertId, resolution) => {
    setAlerts(alerts.map(a => 
      a.id === alertId ? { ...a, status: 'resolved', notes: resolution } : a
    ));
    setShowDetailsModal(false);
  };

  const handleViewDetails = (alert) => {
    setSelectedAlert(alert);
    setShowDetailsModal(true);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins} mins ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${Math.floor(diffHours / 24)} days ago`;
  };

  const getAlertTypeLabel = (type) => {
    const types = {
      emergency: 'Emergency',
      safety_concern: 'Safety Concern',
      accident: 'Accident',
      harassment: 'Harassment',
      medical: 'Medical Emergency',
    };
    return types[type] || type;
  };

  const filteredAlerts = filter === 'all' 
    ? alerts 
    : alerts.filter(a => a.status === filter);

  const activeCount = alerts.filter(a => a.status === 'active').length;

  if (loading) {
    return <div className="sos-page"><div className="loading">Loading SOS alerts...</div></div>;
  }

  return (
    <div className="sos-page">
      <div className="page-header">
        <div className="header-left">
          <h1>SOS Alerts</h1>
          {activeCount > 0 && (
            <span className="active-badge pulse">{activeCount} Active</span>
          )}
        </div>
        <div className="filter-controls">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
            <option value="all">All Alerts</option>
            <option value="active">Active</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="alerts-list">
        {filteredAlerts.map(alert => (
          <div key={alert.id} className={`alert-card ${alert.status}`}>
            <div className="alert-status-indicator"></div>
            <div className="alert-content">
              <div className="alert-header">
                <div className="alert-info">
                  <span className={`alert-type ${alert.type}`}>{getAlertTypeLabel(alert.type)}</span>
                  <span className="trip-id">{alert.tripId}</span>
                  <span className="time-ago">{getTimeAgo(alert.triggeredAt)}</span>
                </div>
                <span className={`status-badge ${alert.status}`}>
                  {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                </span>
              </div>
              
              <div className="alert-details">
                <div className="detail-row">
                  <div className="detail-item">
                    <span className="label">Customer</span>
                    <span className="value">{alert.customer.name}</span>
                    <span className="sub-value">{alert.customer.phone}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Driver</span>
                    <span className="value">{alert.driver.name}</span>
                    <span className="sub-value">{alert.driver.phone}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Current Location</span>
                    <span className="value location">{alert.currentLocation.address}</span>
                  </div>
                </div>
              </div>

              <div className="alert-actions">
                {alert.status === 'active' && (
                  <button 
                    className="btn-acknowledge"
                    onClick={() => handleAcknowledge(alert.id)}
                  >
                    Acknowledge
                  </button>
                )}
                <button 
                  className="btn-view"
                  onClick={() => handleViewDetails(alert)}
                >
                  View Details
                </button>
                <a 
                  href={`tel:${alert.customer.phone}`} 
                  className="btn-call customer"
                >
                  Call Customer
                </a>
                <a 
                  href={`tel:${alert.driver.phone}`} 
                  className="btn-call driver"
                >
                  Call Driver
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showDetailsModal && selectedAlert && (
        <Modal onClose={() => setShowDetailsModal(false)}>
          <div className="modal-content sos-modal">
            <div className="modal-header">
              <h2>SOS Alert Details</h2>
              <span className={`status-badge ${selectedAlert.status}`}>
                {selectedAlert.status.charAt(0).toUpperCase() + selectedAlert.status.slice(1)}
              </span>
            </div>

            <div className="detail-section">
              <h3>Alert Information</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="label">Trip ID</span>
                  <span className="value">{selectedAlert.tripId}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Type</span>
                  <span className="value">{getAlertTypeLabel(selectedAlert.type)}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Triggered At</span>
                  <span className="value">{formatTime(selectedAlert.triggeredAt)}</span>
                </div>
              </div>
            </div>

            <div className="detail-section">
              <h3>Customer</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="label">Name</span>
                  <span className="value">{selectedAlert.customer.name}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Phone</span>
                  <span className="value">{selectedAlert.customer.phone}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Email</span>
                  <span className="value">{selectedAlert.customer.email}</span>
                </div>
              </div>
            </div>

            <div className="detail-section">
              <h3>Driver</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="label">Name</span>
                  <span className="value">{selectedAlert.driver.name}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Phone</span>
                  <span className="value">{selectedAlert.driver.phone}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Email</span>
                  <span className="value">{selectedAlert.driver.email}</span>
                </div>
              </div>
            </div>

            <div className="detail-section">
              <h3>Trip Details</h3>
              <div className="detail-grid">
                <div className="detail-item full-width">
                  <span className="label">Current Location</span>
                  <span className="value">{selectedAlert.currentLocation.address}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Pickup</span>
                  <span className="value">{selectedAlert.pickup}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Dropoff</span>
                  <span className="value">{selectedAlert.dropoff}</span>
                </div>
              </div>
            </div>

            {selectedAlert.notes && (
              <div className="detail-section">
                <h3>Notes</h3>
                <p className="notes-text">{selectedAlert.notes}</p>
              </div>
            )}

            <div className="modal-actions">
              {selectedAlert.status !== 'resolved' && (
                <button 
                  className="btn-resolve"
                  onClick={() => {
                    const resolution = prompt('Enter resolution notes:');
                    if (resolution) handleResolve(selectedAlert.id, resolution);
                  }}
                >
                  Mark as Resolved
                </button>
              )}
              <button className="btn-close" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SosAlertsPage;
