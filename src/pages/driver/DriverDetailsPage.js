// src/pages/driver/DriverDetailsPage.js

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDriverById, approveDriver, rejectDriver } from '../../services/api';
import './DriverDetailsPage.css';
// API_BASE_URL is no longer needed here as we aren't constructing URLs

const StatusBadge = ({ status }) => {
    const statusClass = status ? status.toLowerCase().replace(/_/g, '-') : 'default';
    return <span className={`status-badge ${statusClass}`}>{status ? status.replace(/_/g, ' ') : 'N/A'}</span>;
};

// --- THIS COMPONENT IS NOW FIXED TO MEET YOUR EXACT REQUIREMENT ---
const DocumentStatus = ({ label, url }) => {
    // If no URL, display "Not Uploaded" text
    if (!url) {
        return (
            <div className="document-item">
                <strong>{label}:</strong>
                <span className="not-uploaded">Not Uploaded</span>
            </div>
        );
    }

    // If a URL exists, display "Uploaded" text (non-clickable)
    return (
        <div className="document-item">
            <strong>{label}:</strong>
            <span className="uploaded-status">Uploaded</span>
        </div>
    );
};

const DriverDetailsPage = () => {
    const { driverId } = useParams();
    const navigate = useNavigate();

    const [driver, setDriver] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [showRejectionForm, setShowRejectionForm] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');

    const fetchDriverDetails = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await getDriverById(driverId);
            setDriver(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch driver details.');
        } finally {
            setIsLoading(false);
        }
    }, [driverId]);

    useEffect(() => {
        fetchDriverDetails();
    }, [fetchDriverDetails]);

    // ... handleApprove and handleConfirmReject logic remains unchanged ...
    const handleApprove = async () => {
        if (!window.confirm(`Are you sure you want to approve this driver?`)) return;
        setIsSubmitting(true);
        setError(null);
        try {
            await approveDriver(driverId);
            fetchDriverDetails();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to approve driver.');
        } finally {
            setIsSubmitting(false);
        }
    };
    const handleConfirmReject = async () => {
        if (!rejectionReason.trim()) {
            alert('A reason is required to reject a driver.');
            return;
        }
        setIsSubmitting(true);
        setError(null);
        try {
            await rejectDriver(driverId, rejectionReason);
            setShowRejectionForm(false);
            fetchDriverDetails();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reject driver.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <p className="loading-message">Loading driver details...</p>;
    if (error && !driver) return <p className="error-message">{error}</p>;
    if (!driver) return <p>Driver not found.</p>;

    const isPending = driver.status === 'pending_approval';

    return (
        <div className="page-container">
            <header className="page-header">
                <h1>Driver Details</h1>
                <button className="button-secondary" onClick={() => navigate('/drivers')}>
                    ← Back to Driver List
                </button>
            </header>
            <div className="page-content-wrapper driver-details-page">
                {error && <p className="error-message">{error}</p>}
                
                <div className="details-card">
                    <h3>{driver.fullName || 'Unnamed Driver'} <StatusBadge status={driver.status} /></h3>
                    <div className="details-grid">
                        <p><strong>Phone:</strong> {driver.mobileNumber}</p>
                        <p><strong>Email:</strong> {driver.email || 'N/A'}</p>
                        {driver.status === 'rejected' && (
                            <p><strong>Rejection Reason:</strong> {driver.rejectionReason || 'N/A'}</p>
                        )}
                    </div>
                </div>

                <div className="documents-card">
                    <h3>Uploaded Documents</h3>
                    <div className="document-list">
                        <DocumentStatus label="Selfie / Profile Photo" url={driver.profilePhotoUrl} />
                        <DocumentStatus label="Driver's License" url={driver.driversLicenseUrl} />
                        <DocumentStatus label="Vehicle RC" url={driver.vehicleRcUrl} />
                        <DocumentStatus label="Vehicle Insurance" url={driver.vehicleInsuranceUrl} />
                    </div>
                </div>

                {isPending && !showRejectionForm && (
                    <div className="actions-card">
                        <h3>Actions</h3>
                        <p>Review the document statuses above before making a decision.</p>
                        <div className="action-buttons">
                            <button onClick={handleApprove} className="button-success" disabled={isSubmitting}>
                                {isSubmitting ? 'Approving...' : 'Approve Driver'}
                            </button>
                            <button onClick={() => setShowRejectionForm(true)} className="button-danger" disabled={isSubmitting}>
                                Reject Driver
                            </button>
                        </div>
                    </div>
                )}
                
                {isPending && showRejectionForm && (
                     <div className="rejection-form-card">
                        <h3>Reason for Rejection</h3>
                        <p>This may be shown to the driver.</p>
                        <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="e.g., Invalid license, unclear selfie..."
                            rows="4"
                        />
                        <div className="action-buttons">
                            <button className="button-secondary" onClick={() => setShowRejectionForm(false)} disabled={isSubmitting}>Cancel</button>
                            <button className="button-danger" onClick={handleConfirmReject} disabled={isSubmitting}>
                                {isSubmitting ? 'Submitting...' : 'Confirm & Reject'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DriverDetailsPage;