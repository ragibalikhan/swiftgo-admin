// src/pages/UsersPage.js
import React, { useState, useEffect, useCallback } from "react";
// REMOVE THIS LINE: import { Link, useNavigate } from 'react-router-dom';
import { getUsers, deleteUser } from "../../services/api";
import "./UsersPage.css";

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  // REMOVE THIS LINE: const navigate = useNavigate();

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getUsers();
      setUsers(response.data.data || response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to fetch users"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDelete = async (userId, username) => {
    if (window.confirm(`Are you sure you want to delete user: ${username}?`)) {
      setIsLoading(true);
      setError(null);
      try {
        await deleteUser(userId);
        setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
      } catch (err) {
        setError(
          err.response?.data?.message || err.message || "Failed to delete user"
        );
        fetchUsers();
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>All Users (Base)</h1>
      </header>
      <div className="page-content-wrapper users-page-content">
        {isLoading && users.length === 0 && (
          <p className="loading-message">Loading users...</p>
        )}
        {error && <p className="error-message">{error}</p>}

        {!isLoading && users.length === 0 && !error && <p>No users found.</p>}
        {users.length > 0 && (
          <table className="users-table">
            <thead>
              <tr>
                <th className="id-column">ID</th>
                <th className="username-column">Username</th>
                <th className="role-column">Role</th>
                <th className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id || user.username}>
                  <td>{user.id || "N/A"}</td>
                  <td>{user.username}</td>
                  <td>{user.role || "N/A"}</td>
                  <td className="actions-cell">
                    {/* Edit BaseUser link removed as UserFormPage is deleted */}
                    <button
                      onClick={() => handleDelete(user.id, user.username)}
                      className="button-danger"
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

export default UsersPage;
