import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/Modal';
import './SettlementPage.css';

const SettlementPage = () => {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [showCommissionModal, setShowCommissionModal] = useState(false);
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [commissionRate, setCommissionRate] = useState(25);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const mockDrivers = [
        { id: 1, name: 'John Smith', email: 'john@email.com', phone: '+1234567890', completedRides: 156, totalEarnings: 4680, pendingAmount: 850, commissionRate: 25, status: 'active', lastSettlement: '2024-01-10' },
        { id: 2, name: 'Sarah Johnson', email: 'sarah@email.com', phone: '+1234567891', completedRides: 203, totalEarnings: 6090, pendingAmount: 1200, commissionRate: 20, status: 'active', lastSettlement: '2024-01-08' },
        { id: 3, name: 'Michael Brown', email: 'michael@email.com', phone: '+1234567892', completedRides: 89, totalEarnings: 2670, pendingAmount: 450, commissionRate: 25, status: 'active', lastSettlement: '2024-01-12' },
        { id: 4, name: 'Emily Davis', email: 'emily@email.com', phone: '+1234567893', completedRides: 312, totalEarnings: 9360, pendingAmount: 2100, commissionRate: 15, status: 'active', lastSettlement: '2024-01-05' },
        { id: 5, name: 'David Wilson', email: 'david@email.com', phone: '+1234567894', completedRides: 45, totalEarnings: 1350, pendingAmount: 350, commissionRate: 25, status: 'inactive', lastSettlement: '2024-01-01' },
      ];
      setDrivers(mockDrivers);
      setLoading(false);
    }, 500);
  }, []);

  const handleSetCommission = (driver) => {
    setSelectedDriver(driver);
    setCommissionRate(driver.commissionRate);
    setShowCommissionModal(true);
  };

  const handleSettlePayment = (driver) => {
    setSelectedDriver(driver);
    setShowSettleModal(true);
  };

  const saveCommission = () => {
    setDrivers(drivers.map(d => 
      d.id === selectedDriver.id 
        ? { ...d, commissionRate: commissionRate }
        : d
    ));
    setShowCommissionModal(false);
    setSelectedDriver(null);
  };

  const confirmSettlement = () => {
    setDrivers(drivers.map(d => 
      d.id === selectedDriver.id 
        ? { ...d, pendingAmount: 0, lastSettlement: new Date().toISOString().split('T')[0] }
        : d
    ));
    setShowSettleModal(false);
    setSelectedDriver(null);
    alert('Payment settled successfully!');
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const filteredDrivers = drivers.filter(driver => {
    const matchesFilter = filter === 'all' || 
      (filter === 'pending' && driver.pendingAmount > 0) ||
      (filter === 'active' && driver.status === 'active');
    const matchesSearch = driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      driver.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalPending = drivers.reduce((sum, d) => sum + d.pendingAmount, 0);
  const totalPaid = drivers.reduce((sum, d) => sum + (d.totalEarnings - d.pendingAmount), 0);

  if (loading) {
    return <div className="settlement-page"><div className="loading">Loading driver settlements...</div></div>;
  }

  return (
    <div className="settlement-page">
      <div className="page-header">
        <h1>Driver Settlements</h1>
        <div className="header-stats">
          <div className="stat-badge pending">
            <span>Pending: {formatCurrency(totalPending)}</span>
          </div>
          <div className="stat-badge paid">
            <span>Total Paid: {formatCurrency(totalPaid)}</span>
          </div>
        </div>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search drivers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
          <option value="all">All Drivers</option>
          <option value="pending">With Pending Payments</option>
          <option value="active">Active Drivers</option>
        </select>
      </div>

      <div className="drivers-table-container">
        <table className="drivers-table">
          <thead>
            <tr>
              <th>Driver</th>
              <th>Completed Rides</th>
              <th>Total Earnings</th>
              <th>Commission Rate</th>
              <th>Pending Amount</th>
              <th>Last Settlement</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDrivers.map(driver => (
              <tr key={driver.id}>
                <td>
                  <div className="driver-info">
                    <span className="driver-name">{driver.name}</span>
                    <span className="driver-email">{driver.email}</span>
                  </div>
                </td>
                <td>{driver.completedRides}</td>
                <td>{formatCurrency(driver.totalEarnings)}</td>
                <td>
                  <span className="commission-badge">{driver.commissionRate}%</span>
                </td>
                <td>
                  <span className={`pending-amount ${driver.pendingAmount > 0 ? 'has-pending' : ''}`}>
                    {formatCurrency(driver.pendingAmount)}
                  </span>
                </td>
                <td>{driver.lastSettlement}</td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn-commission"
                      onClick={() => handleSetCommission(driver)}
                    >
                      Set Commission
                    </button>
                    <button 
                      className="btn-settle"
                      onClick={() => handleSettlePayment(driver)}
                      disabled={driver.pendingAmount === 0}
                    >
                      Settle Payment
                    </button>
                    <button 
                      className="btn-view"
                      onClick={() => navigate(`/drivers/${driver.id}/details`)}
                    >
                      View Details
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCommissionModal && selectedDriver && (
        <Modal onClose={() => setShowCommissionModal(false)}>
          <div className="modal-content">
            <h2>Set Commission Rate</h2>
            <p>Set commission rate for <strong>{selectedDriver.name}</strong></p>
            <div className="form-group">
              <label>Commission Rate (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={commissionRate}
                onChange={(e) => setCommissionRate(Number(e.target.value))}
              />
              <span className="helper-text">This is the percentage the company earns from each ride</span>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowCommissionModal(false)}>Cancel</button>
              <button className="btn-save" onClick={saveCommission}>Save Commission</button>
            </div>
          </div>
        </Modal>
      )}

      {showSettleModal && selectedDriver && (
        <Modal onClose={() => setShowSettleModal(false)}>
          <div className="modal-content">
            <h2>Settle Payment</h2>
            <p>You are about to settle payment for <strong>{selectedDriver.name}</strong></p>
            <div className="settlement-summary">
              <div className="summary-row">
                <span>Pending Amount:</span>
                <span className="amount">{formatCurrency(selectedDriver.pendingAmount)}</span>
              </div>
              <div className="summary-row">
                <span>Completed Rides:</span>
                <span>{selectedDriver.completedRides}</span>
              </div>
              <div className="summary-row">
                <span>Commission Rate:</span>
                <span>{selectedDriver.commissionRate}%</span>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowSettleModal(false)}>Cancel</button>
              <button className="btn-confirm" onClick={confirmSettlement}>Confirm Settlement</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SettlementPage;
