// src/pages/kyc/KycPage.js
import React, { useState, useEffect, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getUserKycDocuments,
  getPendingKycDocuments,
} from "../../services/api";
import "./KycPage.css";

const KycPage = () => {
  const { userId: routeUserId } = useParams();

  const [isLoading, setIsLoading] = useState({ getUserDocs: false, getPending: false });
  const [error, setError] = useState({ getUserDocs: null, getPending: null });
  const [viewUserId, setViewUserId] = useState(routeUserId || "");
  const [userDocuments, setUserDocuments] = useState([]);
  const [pendingDocuments, setPendingDocuments] = useState([]);

  const setLoading = (key, value) => setIsLoading((prev) => ({ ...prev, [key]: value }));
  const setErr = (key, value) => setError((prev) => ({ ...prev, [key]: value }));

  const fetchUserDocuments = useCallback(async (idToFetch) => {
    // FIX: Removed the default parameter to ensure we only fetch when an ID is explicitly passed.
    if (!idToFetch) {
      setErr("getUserDocs", "Please enter a User ID to fetch documents.");
      setUserDocuments([]);
      return;
    }
    setLoading("getUserDocs", true);
    setErr("getUserDocs", null);
    setUserDocuments([]);
    try {
      const data = await getUserKycDocuments(idToFetch);
      setUserDocuments(data || []);
    } catch (err) {
      setErr("getUserDocs", err.message || `Failed to fetch documents for user ${idToFetch}`);
    } finally {
      setLoading("getUserDocs", false);
    }
  }, []);

  const fetchPendingDocuments = useCallback(async () => {
    if (routeUserId) {
      setPendingDocuments([]);
      return;
    }
    setLoading("getPending", true);
    setErr("getPending", null);
    setPendingDocuments([]);
    try {
      const data = await getPendingKycDocuments();
      setPendingDocuments(data || []);
    } catch (err) {
      setErr("getPending", err.message || "Failed to fetch pending documents");
    } finally {
      setLoading("getPending", false);
    }
  }, [routeUserId]);

  // FIX: This useEffect is now smarter.
  useEffect(() => {
    // This effect now ONLY runs when the URL parameter itself changes.
    // It correctly sets the state for viewing a specific user's docs from the URL.
    if (routeUserId) {
      setViewUserId(routeUserId);
      fetchUserDocuments(routeUserId);
    } else {
      // When on the main /kyc page, it fetches the pending list.
      // It no longer resets viewUserId, allowing the user to type freely.
      fetchPendingDocuments();
    }
  }, [routeUserId, fetchUserDocuments, fetchPendingDocuments]);

  const handleViewUserIdInputChange = (e) => {
    setViewUserId(e.target.value);
    if (!e.target.value) {
      setUserDocuments([]);
      setErr("getUserDocs", null);
    }
  };

  const handleFetchClick = () => {
    fetchUserDocuments(viewUserId);
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>{routeUserId ? `KYC Docs for User: ...${routeUserId.slice(-8)}` : "KYC Document Management"}</h1>
      </header>
      <div className="page-content-wrapper kyc-main-page-content">
        <Link to="/kyc/upload" className="button-style button-success margin-bottom-medium">Upload New Document</Link>

        <div className="kyc-section">
          <h2>View a Specific User's KYC Documents</h2>
          {error.getUserDocs && <p className="error-message">{error.getUserDocs}</p>}
          <div className="view-user-docs-controls">
            <label htmlFor="viewUserIdInputKyc">User ID:</label>
            <input type="text" id="viewUserIdInputKyc" value={viewUserId} onChange={handleViewUserIdInputChange} placeholder="Enter User ID here..." />
            <button onClick={handleFetchClick} className="button-secondary" disabled={isLoading.getUserDocs || !viewUserId}>
              {isLoading.getUserDocs ? "Fetching..." : "Fetch Documents"}
            </button>
          </div>
          {isLoading.getUserDocs && <p className="loading-message">Loading documents...</p>}
          {!isLoading.getUserDocs && userDocuments.length > 0 && (
            <table className="kyc-table">
              <thead><tr><th>Doc ID</th><th>Type</th><th>File URL</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {userDocuments.map((doc) => (
                  <tr key={doc.id}>
                    <td>{doc.id?.substring(0, 8)}...</td>
                    <td>{doc.documentType?.name || 'N/A'}</td>
                    <td><a href={doc.documentUrl} target="_blank" rel="noopener noreferrer">View Document</a></td>
                    <td>{doc.status}</td>
                    <td><Link to={`/kyc/review/${doc.id}`} className="button-style button-edit">Review</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!isLoading.getUserDocs && userDocuments.length === 0 && viewUserId && !error.getUserDocs && <p>No documents found for this user.</p>}
        </div>
        
        {!routeUserId && (
          <div className="kyc-section">
            <h2>KYC Documents Pending Review</h2>
            {error.getPending && <p className="error-message">{error.getPending}</p>}
            {isLoading.getPending && <p className="loading-message">Loading pending documents...</p>}
            {!isLoading.getPending && pendingDocuments.length === 0 && !error.getPending && <p>No documents currently pending review.</p>}
            {!isLoading.getPending && pendingDocuments.length > 0 && (
              <table className="kyc-table">
                <thead><tr><th>Doc ID</th><th>User Name</th><th>Type</th><th>File URL</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {pendingDocuments.map((doc) => (
                    <tr key={doc.id}>
                      <td>{doc.id?.substring(0, 8)}...</td>
                      <td>{doc.user?.fullName || 'N/A'}</td>
                      <td>{doc.documentType?.name || 'N/A'}</td>
                      <td><a href={doc.documentUrl} target="_blank" rel="noopener noreferrer">View Document</a></td>
                      <td>{doc.status}</td>
                      <td><Link to={`/kyc/review/${doc.id}`} className="button-style button-edit">Review</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default KycPage;