import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ onLogout }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h3>SwiftGo Admin</h3>
      </div>
      <nav className="sidebar-nav">
        <ul>
          <li>
            <NavLink to="/" end>
              Dashboard
            </NavLink>
          </li>
          <li className="nav-section">Analytics & Finance</li>
          <li>
            <NavLink to="/earnings">Earnings</NavLink>
          </li>
          <li>
            <NavLink to="/settlements">Driver Settlements</NavLink>
          </li>
          <li>
            <NavLink to="/ride-analysis">Ride Analysis</NavLink>
          </li>
          <li className="nav-section">Operations</li>
          <li>
            <NavLink to="/drivers">Drivers</NavLink>
          </li>
          <li>
            <NavLink to="/customers">Customers</NavLink>
          </li>
          <li>
            <NavLink to="/vehicles">Vehicles</NavLink>
          </li>
          <li>
            <NavLink to="/routes">Routes</NavLink>
          </li>
          <li>
            <NavLink to="/trips">Trips</NavLink>
          </li>
          <li>
            <NavLink to="/bookings">Bookings</NavLink>
          </li>
          <li className="nav-section">Management</li>
          <li>
            <NavLink to="/packages">Packages</NavLink>
          </li>
          <li>
            <NavLink to="/sos-alerts" className="sos-link">
              SOS Alerts
            </NavLink>
          </li>
          <li>
            <NavLink to="/kyc">KYC Management</NavLink>
          </li>
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button onClick={onLogout} className="logout-button">
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
