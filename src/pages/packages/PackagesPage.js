import React, { useState, useEffect } from 'react';
import Modal from '../../components/Modal';
import './PackagesPage.css';

const PackagesPage = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    duration: '30',
    features: '',
    isActive: true,
    discount: '',
  });

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setPackages([
        { id: 1, name: 'Basic Plan', description: 'Perfect for casual riders', price: 9.99, duration: 30, features: ['5 rides per month', 'Standard support', 'Basic booking'], isActive: true, subscribers: 156, discount: 0 },
        { id: 2, name: 'Premium Plan', description: 'For regular commuters', price: 29.99, duration: 30, features: ['Unlimited rides', 'Priority support', 'Advance booking', 'No surge pricing'], isActive: true, subscribers: 89, discount: 10 },
        { id: 3, name: 'Business Plan', description: 'For corporate users', price: 99.99, duration: 30, features: ['Unlimited rides', '24/7 support', 'Expense tracking', 'Multiple users', 'Priority pickup'], isActive: true, subscribers: 23, discount: 15 },
        { id: 4, name: 'Student Plan', description: 'Special rates for students', price: 4.99, duration: 30, features: ['10 rides per month', 'Standard support', 'ID verification required'], isActive: true, subscribers: 312, discount: 50 },
        { id: 5, name: 'Annual Basic', description: 'Basic plan - annual billing', price: 99.99, duration: 365, features: ['5 rides per month', 'Standard support', 'Basic booking', '2 months free'], isActive: false, subscribers: 45, discount: 17 },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  const handleAdd = () => {
    setEditingPackage(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      duration: '30',
      features: '',
      isActive: true,
      discount: '',
    });
    setShowModal(true);
  };

  const handleEdit = (pkg) => {
    setEditingPackage(pkg);
    setFormData({
      name: pkg.name,
      description: pkg.description,
      price: pkg.price.toString(),
      duration: pkg.duration.toString(),
      features: pkg.features.join('\n'),
      isActive: pkg.isActive,
      discount: pkg.discount.toString(),
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this package?')) {
      setPackages(packages.filter(p => p.id !== id));
    }
  };

  const handleToggleStatus = (id) => {
    setPackages(packages.map(p => 
      p.id === id ? { ...p, isActive: !p.isActive } : p
    ));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const featuresArray = formData.features.split('\n').filter(f => f.trim());
    
    if (editingPackage) {
      setPackages(packages.map(p => 
        p.id === editingPackage.id 
          ? { 
              ...p, 
              name: formData.name,
              description: formData.description,
              price: parseFloat(formData.price),
              duration: parseInt(formData.duration),
              features: featuresArray,
              isActive: formData.isActive,
              discount: parseFloat(formData.discount) || 0,
            }
          : p
      ));
    } else {
      const newPackage = {
        id: Date.now(),
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        duration: parseInt(formData.duration),
        features: featuresArray,
        isActive: formData.isActive,
        subscribers: 0,
        discount: parseFloat(formData.discount) || 0,
      };
      setPackages([...packages, newPackage]);
    }
    setShowModal(false);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  if (loading) {
    return <div className="packages-page"><div className="loading">Loading packages...</div></div>;
  }

  return (
    <div className="packages-page">
      <div className="page-header">
        <h1>Packages & Subscriptions</h1>
        <button className="btn-add" onClick={handleAdd}>
          + Add New Package
        </button>
      </div>

      <div className="packages-grid">
        {packages.map(pkg => (
          <div key={pkg.id} className={`package-card ${!pkg.isActive ? 'inactive' : ''}`}>
            <div className="package-header">
              <h3>{pkg.name}</h3>
              {pkg.discount > 0 && (
                <span className="discount-badge">{pkg.discount}% OFF</span>
              )}
            </div>
            <p className="package-description">{pkg.description}</p>
            <div className="package-price">
              <span className="price">{formatCurrency(pkg.price)}</span>
              <span className="duration">/ {pkg.duration} days</span>
            </div>
            <ul className="features-list">
              {pkg.features.map((feature, idx) => (
                <li key={idx}>{feature}</li>
              ))}
            </ul>
            <div className="package-stats">
              <span className="subscribers">{pkg.subscribers} subscribers</span>
              <span className={`status ${pkg.isActive ? 'active' : 'inactive'}`}>
                {pkg.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="package-actions">
              <button className="btn-edit" onClick={() => handleEdit(pkg)}>Edit</button>
              <button 
                className={`btn-toggle ${pkg.isActive ? 'deactivate' : 'activate'}`}
                onClick={() => handleToggleStatus(pkg.id)}
              >
                {pkg.isActive ? 'Deactivate' : 'Activate'}
              </button>
              <button className="btn-delete" onClick={() => handleDelete(pkg.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          <div className="modal-content">
            <h2>{editingPackage ? 'Edit Package' : 'Add New Package'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Package Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Duration (days)</label>
                  <select
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: e.target.value})}
                  >
                    <option value="7">7 days</option>
                    <option value="30">30 days</option>
                    <option value="90">90 days</option>
                    <option value="365">365 days</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.discount}
                  onChange={(e) => setFormData({...formData, discount: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Features (one per line)</label>
                <textarea
                  value={formData.features}
                  onChange={(e) => setFormData({...formData, features: e.target.value})}
                  rows={4}
                  placeholder="Enter features, one per line"
                />
              </div>
              <div className="form-group checkbox">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                  />
                  Active
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-save">
                  {editingPackage ? 'Save Changes' : 'Create Package'}
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default PackagesPage;
