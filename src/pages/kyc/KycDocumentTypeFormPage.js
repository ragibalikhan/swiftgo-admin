// src/pages/kyc/KycDocumentTypeFormPage.js
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
// NOTE: These functions are in api.js and ready.
import {
  getKycDocumentTypeById,
  createKycDocumentType,
  updateKycDocumentType,
} from "../../services/api";
import "./KycDocumentTypeFormPage.css";

// FIX: Simplified to match our backend entity
const initialFormState = {
  name: "",
  isRequired: false,
};

const KycDocumentTypeFormPage = () => {
  const { typeId } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(typeId);

  // NOTE: Your state variables are preserved, but simplified
  const [formData, setFormData] = useState(initialFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pageTitle, setPageTitle] = useState("Add New KYC Document Type");

  // NOTE: Your fetch function is preserved and adapted
  const fetchDocumentTypeData = useCallback(async (id) => {
    setIsLoading(true);
    setError(null);
    try {
      const typeData = await getKycDocumentTypeById(id);
      setFormData({
        name: typeData.name || "",
        isRequired: typeData.isRequired ?? false,
      });
      setPageTitle(`Edit KYC Document Type: ${typeData.name}`);
    } catch (err) {
      setError(err.message || "Failed to fetch document type data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // NOTE: Your useEffect is preserved
  useEffect(() => {
    if (isEditing) {
      fetchDocumentTypeData(typeId);
    } else {
      setPageTitle("Add New KYC Document Type");
      setFormData(initialFormState);
    }
  }, [typeId, isEditing, fetchDocumentTypeData]);

  // NOTE: Your input handler is preserved
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // NOTE: Your submit handler is preserved and adapted
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError("Name is required.");
      return;
    }
    setError(null);
    setIsLoading(true);
    
    // The payload now perfectly matches our simple DTO
    const payload = {
      name: formData.name,
      isRequired: formData.isRequired,
    };

    try {
      if (isEditing) {
        await updateKycDocumentType(typeId, payload);
      } else {
        await createKycDocumentType(payload);
      }
      navigate("/kyc-document-types");
    } catch (err) {
      const apiError = err.response?.data?.message || err.message || "Operation failed";
      setError(Array.isArray(apiError) ? apiError.join(", ") : apiError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>{pageTitle}</h1>
      </header>

      <div className="page-content-wrapper kyc-document-type-form-page-content">
        {isLoading && <p className="loading-message">Loading form...</p>}
        {error && <p className="error-message">{error}</p>}

        {!isLoading && (
          <form onSubmit={handleSubmit} className="kyc-document-type-form">
            <div className="form-section">
              <h3>Type Details</h3>
              <label htmlFor="name">Name:</label>
              <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} required disabled={isLoading} />
              
              <div className="checkbox-group">
                <div>
                  <input type="checkbox" id="isRequired" name="isRequired" checked={formData.isRequired} onChange={handleInputChange} disabled={isLoading} />
                  <label htmlFor="isRequired">Is Required</label>
                </div>
              </div>
              
              <div className="form-actions">
                <button type="button" onClick={() => navigate('/kyc-document-types')} className="button-secondary" disabled={isLoading}>Cancel</button>
                <button type="submit" className="button-primary" disabled={isLoading}>{isEditing ? "Update" : "Create"}</button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default KycDocumentTypeFormPage;