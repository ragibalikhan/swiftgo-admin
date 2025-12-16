// src/pages/KycUploadPage.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { submitUserKycDocument } from "../../services/api"; // <--- Ensure this import is correct
import "./KycUploadPage.css";

// Note: field name changed to 'documentUrl' in the DTO based on the updated spec
const initialUploadForm = { userId: "", documentTypeId: "", documentUrl: "" };

const KycUploadPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialUploadForm);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
    if (successMessage) setSuccessMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessMessage("");
    try {
      // submitUserKycDocument expects CreateUserKycDocumentDto { documentUrl, userId, documentTypeId }
      // based on the updated spec POST /kyc/users/documents
      await submitUserKycDocument({
        // <--- Ensure this function call uses the correct name
        userId: formData.userId,
        documentTypeId: formData.documentTypeId,
        documentUrl: formData.documentUrl,
      });
      setSuccessMessage("Document submitted successfully! Redirecting...");
      setFormData(initialUploadForm); // Reset form
      setTimeout(() => navigate("/kyc"), 2000); // Redirect after a delay
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Submission failed"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Upload KYC Document</h1>
      </header>
      <div className="page-content-wrapper kyc-upload-page-content">
        {error && <p className="error-message">{error}</p>}
        {successMessage && <p className="success-message">{successMessage}</p>}
        <form onSubmit={handleSubmit} className="kyc-upload-form">
          <div>
            <label htmlFor="userId">User ID:</label>
            <input
              type="text"
              id="userId"
              name="userId"
              value={formData.userId}
              onChange={handleInputChange}
              required
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="documentTypeId">Document Type ID:</label>
            <input
              type="text"
              id="documentTypeId"
              name="documentTypeId"
              value={formData.documentTypeId}
              onChange={handleInputChange}
              required
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="documentUrl">File URL (mocked):</label>
            <input
              type="url"
              id="documentUrl"
              name="documentUrl"
              value={formData.documentUrl}
              onChange={handleInputChange}
              required
              placeholder="https://example.com/doc.pdf"
              disabled={isLoading}
            />
          </div>
          <div className="form-actions">
            <button
              type="button"
              className="button-secondary"
              onClick={() => navigate("/kyc")}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="button-primary"
              disabled={isLoading}
            >
              {isLoading ? "Submitting..." : "Submit Document"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default KycUploadPage;
