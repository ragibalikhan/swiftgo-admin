// src/pages/bankAccount/BankAccountFormPage.js
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
// **CORRECTION**: Import corrected functions from api.js
import { getBankAccountById, updateBankAccount } from "../../services/api";
import "./BankAccountFormPage.css"; // Create this

// UpdateBankAccountDto includes: iban, bankName, accountHolderName, vatId (all optional)
const initialFormState = {
  iban: "",
  bankName: "",
  accountHolderName: "",
  vatId: "",
};

const BankAccountFormPage = () => {
  // **CORRECTION**: Path param ID is number based on spec /bank-accounts/{id}
  const { accountId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialFormState);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingData, setIsFetchingData] = useState(false);
  const [error, setError] = useState(null);
  const [pageTitle, setPageTitle] = useState("Edit Bank Account");
  const [driverId, setDriverId] = useState(null); // To display associated driver ID

  // Fetch the existing bank account data for editing
  const fetchBankAccountData = useCallback(async (id) => {
    setIsFetchingData(true);
    setError(null);
    try {
      // **CORRECTION**: Use the corrected getBankAccountById endpoint
      // Spec path is number ID, so useParams gives string, need to parse if API expects number
      const response = await getBankAccountById(id); // Assuming API handles string or number path param
      const accountData = response.data; // Assuming it returns the BankAccount object directly

      setFormData({
        iban: accountData.iban || "",
        bankName: accountData.bankName || "",
        accountHolderName: accountData.accountHolderName || "",
        vatId: accountData.vatId || "",
      });
      setDriverId(accountData.driverId || null); // Assuming driverId is returned in BankAccount object

      setPageTitle(`Edit Bank Account ID: ${accountData.id}`); // Use number ID in title
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch bank account data"
      );
    } finally {
      setIsFetchingData(false);
    }
  }, []);

  useEffect(() => {
    if (accountId) {
      fetchBankAccountData(accountId); // Fetch existing bank account data if editing
    } else {
      // This page is for editing, so navigating to /bank-accounts/new should theoretically not happen.
      // If it does, redirect or show an error.
      setError(
        "Invalid route: This page is for editing existing bank accounts."
      );
      // navigate('/bank-accounts'); // Optional: redirect away
    }
  }, [accountId, fetchBankAccountData]);

  // --- Input Handler ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  // --- Form Submission ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Update Bank Account - UpdateBankAccountDto fields are optional
      const updatePayload = { ...formData };

      // Clean up empty fields if API expects null or absence
      Object.keys(updatePayload).forEach((key) => {
        if (updatePayload[key] === "") {
          delete updatePayload[key]; // Remove empty optional fields
        }
      });

      // **CORRECTION**: Use the corrected updateBankAccount endpoint
      // Spec path is number ID, so useParams gives string, need to parse if API expects number
      await updateBankAccount(accountId, updatePayload); // Call PATCH /bank-accounts/:id

      // Success! Navigate back to the bank accounts list
      navigate("/bank-accounts");
    } catch (err) {
      const apiError =
        err.response?.data?.message || err.message || "Operation failed";
      setError(Array.isArray(apiError) ? apiError.join(", ") : apiError);
      console.error("Submission Error:", err.response?.data || err);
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
      <div className="page-content-wrapper bank-account-form-page-content">
        {(isLoading || isFetchingData) && !error && (
          <p className="loading-message">Loading form data...</p>
        )}
        {error && <p className="error-message">{error}</p>}

        {!isFetchingData &&
          accountId && ( // Only show form if fetching is done and accountId exists
            <form onSubmit={handleSubmit} className="bank-account-form">
              {/* Display read-only Driver ID for context */}
              {driverId && (
                <div className="form-field-readonly">
                  <label>Associated Driver ID:</label>
                  <span>{`...${driverId.substring(0, 8)}`}</span>{" "}
                  {/* Assuming driverId is string UUID */}
                </div>
              )}
              {/* Bank Account Update Fields */}
              <div className="form-section">
                <h3>Bank Account Details</h3>
                {/* Note: UpdateBankAccountDto fields are all optional */}
                <div>
                  <label htmlFor="iban">IBAN:</label>
                  <input
                    type="text"
                    id="iban"
                    name="iban"
                    value={formData.iban}
                    onChange={handleInputChange}
                    disabled={formDisabled}
                  />
                </div>
                <div>
                  <label htmlFor="bankName">Bank Name:</label>
                  <input
                    type="text"
                    id="bankName"
                    name="bankName"
                    value={formData.bankName}
                    onChange={handleInputChange}
                    disabled={formDisabled}
                  />
                </div>
                <div>
                  <label htmlFor="accountHolderName">
                    Account Holder Name:
                  </label>
                  <input
                    type="text"
                    id="accountHolderName"
                    name="accountHolderName"
                    value={formData.accountHolderName}
                    onChange={handleInputChange}
                    disabled={formDisabled}
                  />
                </div>
                <div>
                  <label htmlFor="vatId">VAT ID (Optional):</label>
                  <input
                    type="text"
                    id="vatId"
                    name="vatId"
                    value={formData.vatId}
                    onChange={handleInputChange}
                    disabled={formDisabled}
                  />
                </div>
              </div>

              {/* --- Form Actions --- */}
              <div className="form-actions">
                <button
                  type="button"
                  className="button-secondary"
                  onClick={() => navigate("/bank-accounts")}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="button-primary"
                  disabled={isLoading}
                >
                  {isLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        {/* Message if accountId is missing or fetch failed */}
        {!isFetchingData && !accountId && !error && (
          <p className="error-message">
            No Bank Account ID provided for editing.
          </p>
        )}
      </div>
    </div>
  );
};

export default BankAccountFormPage;
