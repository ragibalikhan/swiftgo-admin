// src/pages/kyc/KycDocumentTypesPage.js
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
// NOTE: These functions are already in our api.js and ready to use.
import { getKycDocumentTypes, deleteKycDocumentType } from "../../services/api";
import "./KycDocumentTypesPage.css";

const KycDocumentTypesPage = () => {
  const [documentTypes, setDocumentTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDocumentTypes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // FIX: Our api.js now returns the data array directly.
      const data = await getKycDocumentTypes();
      setDocumentTypes(data || []);
    } catch (err) {
      setError(err.message || "Failed to fetch document types");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocumentTypes();
  }, [fetchDocumentTypes]);

  const handleDelete = async (typeId, typeName) => {
    if (window.confirm(`Are you sure you want to delete document type: ${typeName}?`)) {
      setIsLoading(true);
      setError(null);
      try {
        await deleteKycDocumentType(typeId);
        fetchDocumentTypes(); // Refresh list from the server
      } catch (err) {
        setError(err.message || "Failed to delete document type");
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>KYC Document Types</h1>
      </header>
      <div className="page-content-wrapper kyc-document-types-list-page-content">
        <Link to="/kyc-document-types/new" className="button-style button-success margin-bottom-medium">
          Add New Document Type
        </Link>

        {isLoading && <p className="loading-message">Loading document types...</p>}
        {error && <p className="error-message">{error}</p>}

        {!isLoading && documentTypes.length === 0 && !error && (
          <p>No document types found.</p>
        )}
        {!isLoading && documentTypes.length > 0 && (
          <table className="kyc-document-types-table">
            <thead>
              <tr>
                {/* FIX: Using the correct field names from our backend entity */}
                <th className="name-column">Name</th>
                <th className="required-column">Is Required</th>
                <th className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {documentTypes.map((type) => (
                <tr key={type.id}>
                  <td>{type.name}</td>
                  <td>{type.isRequired ? "Yes" : "No"}</td>
                  <td className="actions-cell">
                    <Link to={`/kyc-document-types/edit/${type.id}`} className="button-style button-edit">
                      Edit
                    </Link>
                    <button onClick={() => handleDelete(type.id, type.name)} className="button-danger" disabled={isLoading}>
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

export default KycDocumentTypesPage;