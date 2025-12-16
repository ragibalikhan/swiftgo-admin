// src/pages/kyc/KycReviewPage.js
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getKycDocumentById, reviewUserKycDocument, getUsers } from "../../services/api"; // FIX: Use getUsers for admins
import "./KycReviewPage.css";

const initialReviewForm = { status: "", rejectionReason: "", reviewedById: "" };
const reviewStatusOptions = ["pending", "approved", "rejected"];

const KycReviewPage = () => {
  const { documentId } = useParams();
  const navigate = useNavigate();
  // NOTE: All your state is preserved
  const [documentDetails, setDocumentDetails] = useState(null);
  const [formData, setFormData] = useState(initialReviewForm);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingData, setIsFetchingData] = useState(true);
  const [isFetchingAdmins, setIsFetchingAdmins] = useState(true);
  const [error, setError] = useState(null);
  const [pageTitle, setPageTitle] = useState("Review KYC Document");
  const [availableAdmins, setAvailableAdmins] = useState([]);

  // NOTE: Your fetch functions are preserved and adapted
  const fetchDocument = useCallback(async (id) => {
    setIsFetchingData(true);
    try {
      // FIX: API returns data directly
      const docData = await getKycDocumentById(id);
      setDocumentDetails(docData);
      setFormData({
        status: docData.status || "pending",
        rejectionReason: docData.rejectionReason || "",
        reviewedById: docData.reviewedById || "",
      });
      setPageTitle(`Review Doc: ...${docData.id?.substring(0, 8)}`);
    } catch (err) {
      setError(err.message || "Failed to fetch document details");
    } finally {
      setIsFetchingData(false);
    }
  }, []);

  const fetchAdmins = useCallback(async () => {
    setIsFetchingAdmins(true);
    try {
      // FIX: Use getUsers with admin role
      const allAdmins = await getUsers({ role: 'admin' });
      setAvailableAdmins(allAdmins || []);
    } catch (err) {
      console.error("Failed to fetch admins", err);
    } finally {
      setIsFetchingAdmins(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
    if (documentId) { fetchDocument(documentId); } 
    else { setError("No Document ID provided."); setPageTitle("Invalid Request"); setIsFetchingData(false); }
  }, [documentId, fetchDocument, fetchAdmins]);

  // NOTE: Your handlers are preserved
  const handleInputChange = (e) => { const { name, value } = e.target; setFormData((prev) => ({ ...prev, [name]: value })); };
  const handleAdminSelectChange = (e) => { setFormData((prev) => ({ ...prev, reviewedById: e.target.value })); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (formData.status === "rejected" && !formData.rejectionReason.trim()) { setError("Rejection reason is required."); return; }
    if (!formData.reviewedById) { setError("Reviewer (Admin) must be selected."); return; }
    setIsLoading(true);
    try {
      const payload = {
        status: formData.status,
        reviewedById: formData.reviewedById,
        ...(formData.status === "rejected" && { rejectionReason: formData.rejectionReason }),
      };
      await reviewUserKycDocument(documentId, payload);
      alert("Document review submitted successfully!");
      navigate("/kyc");
    } catch (err) {
      setError(err.message || "Submission failed");
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetchingData || isFetchingAdmins) return <div className="page-container"><p className="loading-message">Loading data...</p></div>;
  if (error && !documentDetails) return <div className="page-container"><p className="error-message">{error}</p></div>;
  if (!documentDetails) return <div className="page-container"><p>Document details not found.</p></div>;

  // NOTE: Your full JSX is preserved
  return (
    <div className="page-container">
      <header className="page-header"><h1>{pageTitle}</h1></header>
      <div className="page-content-wrapper kyc-review-page-content">
        {error && <p className="error-message">{error}</p>}
        <div className="document-info">
          <h3>Document Information</h3>
          <p><strong>User:</strong> {documentDetails.user?.fullName || "N/A"}</p>
          <p><strong>Document Type:</strong> {documentDetails.documentType?.name || "N/A"}</p>
          <p><strong>File URL:</strong> <a href={documentDetails.documentUrl} target="_blank" rel="noopener noreferrer">View Document</a></p>
          <p><strong>Current Status:</strong> {documentDetails.status}</p>
        </div>
        <hr className="section-divider" />
        <form onSubmit={handleSubmit} className="kyc-review-form">
          <h3>Submit Review</h3>
          <div>
            <label htmlFor="status">New Status:</label>
            <select id="status" name="status" value={formData.status} onChange={handleInputChange} required disabled={isLoading}>
              {reviewStatusOptions.map((s) => (<option key={s} value={s}>{s.replace("_", " ").toUpperCase()}</option>))}
            </select>
          </div>
          {formData.status === "rejected" && (<div><label htmlFor="rejectionReason">Rejection Reason:</label><textarea id="rejectionReason" name="rejectionReason" value={formData.rejectionReason} onChange={handleInputChange} required disabled={isLoading}></textarea></div>)}
          <div>
            <label htmlFor="reviewedById">Reviewed By (Admin):</label>
            <select id="reviewedById" name="reviewedById" value={formData.reviewedById} onChange={handleAdminSelectChange} required disabled={isLoading || availableAdmins.length === 0}>
              <option value="">-- Select Admin --</option>
              {availableAdmins.map((admin) => (<option key={admin.id} value={admin.id}>{admin.fullName || admin.email}</option>))}
            </select>
          </div>
          <div className="form-actions">
            <button type="button" className="button-secondary" onClick={() => navigate("/kyc")} disabled={isLoading}>Cancel</button>
            <button type="submit" className="button-primary" disabled={isLoading}>{isLoading ? "Submitting..." : "Submit Review"}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default KycReviewPage;