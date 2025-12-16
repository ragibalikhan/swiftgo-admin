import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getRoutes, deleteRoute } from "../../services/api";
import "./RoutesPage.css";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const RoutesPage = () => {
  const [routes, setRoutes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    search: '',
  });

  const fetchRoutes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getRoutes();
      setRoutes(data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch routes");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  const handleDelete = async (routeId, routeName) => {
    if (
      window.confirm(`Are you sure you want to delete route: ${routeName}?`)
    ) {
      setIsLoading(true);
      try {
        await deleteRoute(routeId);
        fetchRoutes();
      } catch (err) {
        setError(err.message || "Failed to delete route");
        setIsLoading(false);
      }
    }
  };

  const mockPopularRoutes = [
    { name: 'Downtown-Airport', trips: 450 },
    { name: 'Suburb-City Center', trips: 380 },
    { name: 'University-Mall', trips: 290 },
    { name: 'Beach-Downtown', trips: 220 },
    { name: 'Station-Business Park', trips: 180 },
  ];

  const mockStatusData = [
    { name: 'Active', value: 12 },
    { name: 'Inactive', value: 3 },
  ];

  const filteredRoutes = routes.filter(route => {
    if (filters.status !== 'all') {
      const isActive = filters.status === 'active';
      if (route.isActive !== isActive) return false;
    }
    if (filters.search && !route.name?.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const totalRoutes = routes.length;
  const activeRoutes = routes.filter(r => r.isActive).length;
  const totalStops = routes.reduce((sum, r) => sum + (r.stops?.length || 0), 0);

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Route Management</h1>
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
              <h3>Total Routes</h3>
              <p className="stat-value">{totalRoutes || 15}</p>
            </div>
            <div className="stat-card active">
              <h3>Active Routes</h3>
              <p className="stat-value">{activeRoutes || 12}</p>
            </div>
            <div className="stat-card stops">
              <h3>Total Stops</h3>
              <p className="stat-value">{totalStops || 78}</p>
            </div>
          </div>

          <div className="charts-row">
            <div className="chart-card">
              <h3>Most Popular Routes (By Trips)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockPopularRoutes} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={120} />
                  <Tooltip />
                  <Bar dataKey="trips" fill="#0088FE" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-card">
              <h3>Route Status</h3>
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
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <input
          type="text"
          placeholder="Search routes..."
          value={filters.search}
          onChange={(e) => setFilters({...filters, search: e.target.value})}
          className="filter-input"
        />
      </div>

      <div className="page-content-wrapper routes-page-content">
        <Link
          to="/routes/new"
          className="button-style button-success margin-bottom-medium"
        >
          Add New Route
        </Link>
        {isLoading && <p className="loading-message">Loading routes...</p>}
        {error && <p className="error-message">{error}</p>}

        {!isLoading && filteredRoutes.length === 0 && !error && <p>No routes found. Click "Add New Route" to create one.</p>}
        
        {!isLoading && filteredRoutes.length > 0 && (
          <table className="routes-table">
            <thead>
              <tr>
                <th className="id-column">Name</th>
                <th className="description-column">Description</th>
                <th className="stops-column">Stops</th>
                <th className="status-column">Status</th>
                <th className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRoutes.map((route) => (
                <tr key={route.id}>
                  <td>{route.name}</td>
                  <td>{route.description}</td>
                  <td className="text-center">{route.stops?.length || 0}</td>
                  <td>
                    <span className={`status-badge ${route.isActive ? 'status-active' : 'status-inactive'}`}>
                      {route.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <Link
                      to={`/routes/edit/${route.id}`}
                      className="button-style button-edit"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(route.id, route.name)}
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

export default RoutesPage;
