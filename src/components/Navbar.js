// src/components/Navbar.js
import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav
      style={{ marginBottom: "20px", padding: "10px", background: "#f0f0f0" }}
    >
      <Link to="/" style={{ marginRight: "10px" }}>
        Home
      </Link>
      <Link to="/users" style={{ marginRight: "10px" }}>
        Users
      </Link>
      <Link to="/routes" style={{ marginRight: "10px" }}>
        Routes
      </Link>
      <Link to="/vehicles" style={{ marginRight: "10px" }}>
        Vehicles
      </Link>
      <Link to="/trips" style={{ marginRight: "10px" }}>
        Trips
      </Link>
      <Link to="/bookings" style={{ marginRight: "10px" }}>
        Bookings
      </Link>
      <Link to="/kyc" style={{ marginRight: "10px" }}>
        KYC
      </Link>
      {/* Add links for other resources */}
    </nav>
  );
};

export default Navbar;
