// src/pages/HomePage.js
import React from "react";
import "./HomePage.css"; // Create this CSS file

const HomePage = () => {
  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Welcome to RideShare Admin</h1>
      </header>
      <div className="page-content-wrapper home-page-content">
        <p className="home-intro">
          This dashboard provides comprehensive tools to manage and oversee all
          aspects of the ride-sharing platform.
        </p>
        <div className="home-features">
          <div className="feature-card">
            <h3>User Management</h3>
            <p>Administer user accounts, roles, and permissions.</p>
          </div>
          <div className="feature-card">
            <h3>Route Planning</h3>
            <p>Create, update, and manage service routes and stops.</p>
          </div>
          <div className="feature-card">
            <h3>Vehicle Fleet</h3>
            <p>Oversee vehicle details, assignments, and ownership.</p>
          </div>
          <div className="feature-card">
            <h3>Trip Scheduling</h3>
            <p>Manage trip assignments, statuses, and logs.</p>
          </div>
          <div className="feature-card">
            <h3>Booking System</h3>
            <p>View and manage customer bookings and seat reservations.</p>
          </div>
          <div className="feature-card">
            <h3>KYC Verification</h3>
            <p>Handle Know Your Customer document uploads and reviews.</p>
          </div>
        </div>
        <p className="home-footer">
          Use the sidebar navigation to access specific management sections.
        </p>
      </div>
    </div>
  );
};

export default HomePage;
