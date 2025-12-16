// src/pages/customer/CustomerFormPage.js
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getUserById,
  createUser,
  updateUser,
  getKycDocumentTypes,
  submitUserKycDocument,
} from "../../services/api";
import "./CustomerFormPage.css";

const initialCustomerFormState = {
  username: "",
  firstName: "",
  lastName: "",
  primaryPhoneNumber: "",
  primaryCountryCode: "",
  nationality: "",
  dateOfBirth: "",
  address: "",
  languages: "",
  profilePhotoUrl: "",
  loyaltyPoints: 0,
  password: "",
};

const initialKycFormState = {
  documentTypeId: "",
  documentUrl: "",
};

const CustomerFormPage = () => {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(customerId);

  const [customerFormData, setCustomerFormData] = useState(initialCustomerFormState);
  const [kycFormData, setKycFormData] = useState(initialKycFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingData, setIsFetchingData] = useState(false);
  const [error, setError] = useState(null);
  const [pageTitle, setPageTitle] = useState("Add New Customer");
  const [kycDocumentTypes, setKycDocumentTypes] = useState([]);

  const formatDateForInput = (isoString) => {
    if (!isoString) return "";
    return new Date(isoString).toISOString().split("T")[0];
  };

  const fetchCustomerData = useCallback(async (id) => {
    setIsFetchingData(true);
    setError(null);
    try {
      const customerData = await getUserById(id);
      setCustomerFormData({
        username: customerData.email || "",
        firstName: customerData.fullName?.split(' ')[0] || "",
        lastName: customerData.fullName?.split(' ').slice(1).join(' ') || "",
        primaryPhoneNumber: customerData.mobileNumber || "",
        dateOfBirth: formatDateForInput(customerData.dateOfBirth),
        address: customerData.address || "",
        profilePhotoUrl: customerData.profilePhotoUrl || "",
        primaryCountryCode: customerData.primaryCountryCode || "",
        nationality: customerData.nationality || "",
        languages: customerData.languages || "",
        loyaltyPoints: customerData.loyaltyPoints || 0,
        password: "",
      });
      setPageTitle(`Edit Customer: ${customerData.fullName}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to fetch customer data");
    } finally {
      setIsFetchingData(false);
    }
  }, []);

  const fetchDropdownData = useCallback(async () => {
    setIsFetchingData(true);
    setError(null);
    try {
      const kycTypesRes = await getKycDocumentTypes();
      setKycDocumentTypes(kycTypesRes.data || kycTypesRes || []);
    } catch (err) {
      console.error("Failed to fetch dropdown data", err);
      setError("Could not load data for selection fields. " + (err.message || ""));
    } finally {
      setIsFetchingData(false);
    }
  }, []);

  useEffect(() => {
    fetchDropdownData();
    if (isEditing) {
      fetchCustomerData(customerId);
    } else {
      setPageTitle("Add New Customer");
      setCustomerFormData(initialCustomerFormState);
      setKycFormData(initialKycFormState);
    }
  }, [customerId, isEditing, fetchDropdownData, fetchCustomerData]);

  const handleCustomerInputChange = (e) => {
    const { name, value, type } = e.target;
    setCustomerFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
    if (error) setError(null);
  };

  const handleKycInputChange = (e) => {
    const { name, value } = e.target;
    setKycFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      let currentCustomerId = customerId;
      const userPayload = {
        fullName: `${customerFormData.firstName} ${customerFormData.lastName}`.trim(),
        email: customerFormData.username,
        mobileNumber: customerFormData.primaryPhoneNumber,
        // FIX: Use the correct role 'passenger' which is defined in the backend enum.
        role: 'passenger',
      };

      if (isEditing) {
        await updateUser(customerId, userPayload);
      } else {
        userPayload.password = customerFormData.password;
        const newUser = await createUser(userPayload);
        currentCustomerId = newUser.id;
      }

      if (kycFormData.documentTypeId && kycFormData.documentUrl && currentCustomerId) {
        const kycSubmitPayload = {
          documentUrl: kycFormData.documentUrl,
          userId: currentCustomerId,
          documentTypeId: kycFormData.documentTypeId,
        };
        await submitUserKycDocument(kycSubmitPayload);
      }

      navigate("/customers");
    } catch (err) {
      const apiError = err.response?.data?.message || err.message || "Operation failed";
      setError(Array.isArray(apiError) ? apiError.join(", ") : apiError);
    } finally {
      setIsLoading(false);
    }
  };

  const formDisabled = isLoading || isFetchingData;

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>{pageTitle}</h1>
      </header>
      <div className="page-content-wrapper customer-form-page-content">
        {(isLoading || isFetchingData) && !error && (
          <p className="loading-message">Loading form data...</p>
        )}
        {error && <p className="error-message">{error}</p>}

        {!isFetchingData && (
          <form onSubmit={handleSubmit} className="customer-form">
            <div className="form-section">
              <h3>Customer Information</h3>
              <div><label htmlFor="username">Username (Email):</label><input type="email" id="username" name="username" value={customerFormData.username} onChange={handleCustomerInputChange} required disabled={formDisabled} /></div>
              {!isEditing && (<div><label htmlFor="password">Password:</label><input type="password" id="password" name="password" value={customerFormData.password} onChange={handleCustomerInputChange} required disabled={formDisabled} /></div>)}
              <div><label htmlFor="firstName">First Name:</label><input type="text" id="firstName" name="firstName" value={customerFormData.firstName} onChange={handleCustomerInputChange} required disabled={formDisabled} /></div>
              <div><label htmlFor="lastName">Last Name:</label><input type="text" id="lastName" name="lastName" value={customerFormData.lastName} onChange={handleCustomerInputChange} required disabled={formDisabled} /></div>
              <div><label htmlFor="primaryPhoneNumber">Phone Number:</label><input type="text" id="primaryPhoneNumber" name="primaryPhoneNumber" value={customerFormData.primaryPhoneNumber} onChange={handleCustomerInputChange} disabled={formDisabled} /></div>
              <div><label htmlFor="primaryCountryCode">Country Code:</label><input type="text" id="primaryCountryCode" name="primaryCountryCode" value={customerFormData.primaryCountryCode} onChange={handleCustomerInputChange} disabled={formDisabled} /></div>
              <div><label htmlFor="nationality">Nationality:</label><input type="text" id="nationality" name="nationality" value={customerFormData.nationality} onChange={handleCustomerInputChange} disabled={formDisabled} /></div>
              <div><label htmlFor="dateOfBirth">Date of Birth:</label><input type="date" id="dateOfBirth" name="dateOfBirth" value={customerFormData.dateOfBirth} onChange={handleCustomerInputChange} disabled={formDisabled} /></div>
              <div><label htmlFor="address">Address:</label><textarea id="address" name="address" value={customerFormData.address} onChange={handleCustomerInputChange} disabled={formDisabled} /></div>
              <div><label htmlFor="languages">Languages (comma-separated):</label><input type="text" id="languages" name="languages" value={customerFormData.languages} onChange={handleCustomerInputChange} disabled={formDisabled} /></div>
              <div><label htmlFor="profileImageUrl">Profile Image URL:</label><input type="url" id="profileImageUrl" name="profileImageUrl" value={customerFormData.profileImageUrl} onChange={handleCustomerInputChange} disabled={formDisabled} /></div>
              <div><label htmlFor="loyaltyPoints">Loyalty Points:</label><input type="number" id="loyaltyPoints" name="loyaltyPoints" value={customerFormData.loyaltyPoints} onChange={handleCustomerInputChange} disabled={formDisabled} /></div>
            </div>

            <div className="form-section">
              <h3>Submit Initial/New KYC Document (Optional)</h3>
              {!customerId && (<p><small className="form-text-muted">Provide one document during creation. Additional documents can be submitted later via the KYC dashboard linked from the list page.</small></p>)}
              {customerId && (<p><small className="form-text-muted">You can submit an *additional* document here if needed. To view/review existing documents, use the link on the Customer List page.</small></p>)}
              <div><label htmlFor="kycDocumentTypeId">Document Type:</label><select id="kycDocumentTypeId" name="documentTypeId" value={kycFormData.documentTypeId} onChange={handleKycInputChange} disabled={formDisabled || kycDocumentTypes.length === 0}><option value="">-- Select Document Type --</option>{kycDocumentTypes.map((type) => (<option key={type.id} value={type.id}>{type.name} {type.isRequired ? "(Required)" : ""}</option>))}</select>{kycDocumentTypes.length === 0 && !isFetchingData && (<small className="form-text-muted">No document types found. Please add types in KYC management.</small>)}</div>
              {kycFormData.documentTypeId && (<div><label htmlFor="documentUrl">Document File URL:</label><input type="url" id="documentUrl" name="documentUrl" value={kycFormData.documentUrl} onChange={handleKycInputChange} required disabled={formDisabled}/></div>)}
            </div>

            <div className="form-actions">
              <button type="button" className="button-secondary" onClick={() => navigate("/customers")} disabled={isLoading}>Cancel</button>
              <button type="submit" className="button-primary" disabled={isLoading}>{isLoading ? "Saving..." : isEditing ? "Save Changes" : "Create Customer"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CustomerFormPage;