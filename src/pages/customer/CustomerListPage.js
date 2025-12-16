// src/pages/customer/CustomerListPage.js
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { getUsers, deleteUser } from "../../services/api";
import "./CustomerListPage.css";

const CustomerListPage = () => {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCustomers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // FIX: Use the correct role 'passenger' which is defined in the backend enum.
      const data = await getUsers({ role: 'passenger' });
      setCustomers(data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch customers");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleDelete = async (customerId, customerName) => {
    if (window.confirm(`Are you sure you want to delete customer: ${customerName}?`)) {
      setIsLoading(true);
      try {
        await deleteUser(customerId);
        fetchCustomers();
      } catch (err) {
        setError(err.message || "Failed to delete customer");
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Customer Management</h1>
      </header>
      <div className="page-content-wrapper customer-list-page-content">
        <Link to="/customers/new" className="button-style button-success margin-bottom-medium">
          Add New Customer
        </Link>

        {isLoading && <p className="loading-message">Loading customers...</p>}
        {error && <p className="error-message">{error}</p>}

        {!isLoading && customers.length === 0 && !error && <p>No customers found.</p>}
        
        {!isLoading && customers.length > 0 && (
          <table className="customers-table">
            <thead>
              <tr>
                <th className="name-column">Full Name</th>
                <th className="username-column">Email</th>
                <th className="phone-column">Phone</th>
                <th className="status-column">Status</th>
                <th className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.fullName || 'N/A'}</td>
                  <td>{customer.email || 'N/A'}</td>
                  <td>{customer.mobileNumber || 'N/A'}</td>
                  <td>
                    <span className={`status-badge ${customer.isActive ? 'status-active' : 'status-inactive'}`}>
                      {customer.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <Link to={`/customers/edit/${customer.id}`} className="button-style button-edit">
                      Edit
                    </Link>
                    <Link to={`/kyc/users/${customer.id}/documents`} className="button-style button-secondary">
                      Verify KYC
                    </Link>
                    <button
                      onClick={() => handleDelete(customer.id, customer.fullName || 'this user')}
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

export default CustomerListPage;