import React, { useState, useEffect, useCallback } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { format, subDays, subWeeks, subMonths, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import './EarningsPage.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const EarningsPage = () => {
  const [dateFilter, setDateFilter] = useState('weekly');
  const [earnings, setEarnings] = useState([]);
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    driverPayouts: 0,
    companyEarnings: 0,
    pendingSettlements: 0,
    completedTrips: 0,
  });
  const [loading, setLoading] = useState(true);

  const generateMockData = useCallback(() => {
    const data = [];
    let days = 7;
    if (dateFilter === 'monthly') days = 30;
    if (dateFilter === 'yearly') days = 365;

    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const revenue = Math.floor(Math.random() * 5000) + 1000;
      const driverPayout = revenue * 0.75;
      const companyEarning = revenue * 0.25;
      
      data.push({
        date: format(date, dateFilter === 'yearly' ? 'MMM' : 'MMM dd'),
        revenue,
        driverPayout: Math.floor(driverPayout),
        companyEarning: Math.floor(companyEarning),
        trips: Math.floor(Math.random() * 50) + 10,
      });
    }

    if (dateFilter === 'yearly') {
      const monthlyData = [];
      for (let i = 11; i >= 0; i--) {
        const date = subMonths(new Date(), i);
        const revenue = Math.floor(Math.random() * 50000) + 10000;
        const driverPayout = revenue * 0.75;
        const companyEarning = revenue * 0.25;
        
        monthlyData.push({
          date: format(date, 'MMM yyyy'),
          revenue,
          driverPayout: Math.floor(driverPayout),
          companyEarning: Math.floor(companyEarning),
          trips: Math.floor(Math.random() * 500) + 100,
        });
      }
      return monthlyData;
    }

    return data;
  }, [dateFilter]);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const mockData = generateMockData();
      setEarnings(mockData);
      
      const totalRevenue = mockData.reduce((sum, d) => sum + d.revenue, 0);
      const driverPayouts = mockData.reduce((sum, d) => sum + d.driverPayout, 0);
      const companyEarnings = mockData.reduce((sum, d) => sum + d.companyEarning, 0);
      const completedTrips = mockData.reduce((sum, d) => sum + d.trips, 0);
      
      setSummary({
        totalRevenue,
        driverPayouts,
        companyEarnings,
        pendingSettlements: Math.floor(driverPayouts * 0.15),
        completedTrips,
      });
      setLoading(false);
    }, 500);
  }, [dateFilter, generateMockData]);

  const pieData = [
    { name: 'Company Earnings', value: summary.companyEarnings },
    { name: 'Driver Payouts', value: summary.driverPayouts },
  ];

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  if (loading) {
    return <div className="earnings-page"><div className="loading">Loading earnings data...</div></div>;
  }

  return (
    <div className="earnings-page">
      <div className="page-header">
        <h1>Earnings & Analytics</h1>
        <div className="filter-controls">
          <select 
            value={dateFilter} 
            onChange={(e) => setDateFilter(e.target.value)}
            className="filter-select"
          >
            <option value="weekly">This Week</option>
            <option value="monthly">This Month</option>
            <option value="yearly">This Year</option>
          </select>
        </div>
      </div>

      <div className="summary-cards">
        <div className="summary-card revenue">
          <h3>Total Revenue</h3>
          <p className="amount">{formatCurrency(summary.totalRevenue)}</p>
          <span className="label">Gross earnings from all rides</span>
        </div>
        <div className="summary-card company">
          <h3>Company Earnings</h3>
          <p className="amount">{formatCurrency(summary.companyEarnings)}</p>
          <span className="label">After driver settlements (25%)</span>
        </div>
        <div className="summary-card driver">
          <h3>Driver Payouts</h3>
          <p className="amount">{formatCurrency(summary.driverPayouts)}</p>
          <span className="label">Total paid to drivers (75%)</span>
        </div>
        <div className="summary-card pending">
          <h3>Pending Settlements</h3>
          <p className="amount">{formatCurrency(summary.pendingSettlements)}</p>
          <span className="label">Awaiting payment to drivers</span>
        </div>
        <div className="summary-card trips">
          <h3>Completed Trips</h3>
          <p className="amount">{summary.completedTrips.toLocaleString()}</p>
          <span className="label">Total trips completed</span>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-container">
          <h3>Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={earnings}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#0088FE" name="Total Revenue" strokeWidth={2} />
              <Line type="monotone" dataKey="companyEarning" stroke="#00C49F" name="Company Earnings" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3>Revenue Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container full-width">
          <h3>Daily Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={earnings}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Bar dataKey="companyEarning" fill="#00C49F" name="Company Earnings" />
              <Bar dataKey="driverPayout" fill="#0088FE" name="Driver Payouts" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default EarningsPage;
