// src/pages/driver/DriverFormPage.js
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
// FIX: Import our unified user API functions
import {
  getUserById,
  createUser,
  updateUser,
  getVehicles,
  updateVehicle,
  getKycDocumentTypes,
  submitUserKycDocument,
} from "../../services/api";
import "./DriverFormPage.css";

// NOTE: All your initial state objects are preserved
const initialDriverFormState = {
  username: "",
  firstName: "",
  lastName: "",
  password: "",
  primaryPhoneNumber: "",
  primaryCountryCode: "",
  nationality: "",
  dateOfBirth: "",
  address: "",
  languages: "",
  profilePhotoUrl: "",
  driverLicenseNumber: "",
};

const initialBankAccountFormState = {
  iban: "",
  bankName: "",
  accountHolderName: "",
  vatId: "",
};

const initialKycFormState = {
  documentTypeId: "",
  documentUrl: "",
};

const DriverFormPage = () => {
  const { driverId } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(driverId);

  // NOTE: All your state variables are preserved
  const [driverFormData, setDriverFormData] = useState(initialDriverFormState);
  const [bankAccountFormData, setBankAccountFormData] = useState(initialBankAccountFormState);
  const [kycFormData, setKycFormData] = useState(initialKycFormState);
  const [assignedVehicleId, setAssignedVehicleId] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingData, setIsFetchingData] = useState(false);
  const [error, setError] = useState(null);
  const [pageTitle, setPageTitle] = useState("Add New Driver");

  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [kycDocumentTypes, setKycDocumentTypes] = useState([]);

  const formatDateForInput = (isoString) => {
    if (!isoString) return "";
    return new Date(isoString).toISOString().split("T")[0];
  };

  // NOTE: All your data fetching logic is preserved
  const fetchDriverData = useCallback(async (id) => {
    setIsFetchingData(true);
    setError(null);
    try {
      // FIX: Use unified getUserById
      const driverData = await getUserById(id);

      // Map the User entity data back to your form's state
      setDriverFormData({
        username: driverData.email || "",
        firstName: driverData.fullName?.split(" ")[0] || "",
        lastName: driverData.fullName?.split(" ").slice(1).join(" ") || "",
        password: "", // Clear password for edit
        primaryPhoneNumber: driverData.mobileNumber || "",
        dateOfBirth: formatDateForInput(driverData.dateOfBirth),
        address: driverData.address || "",
        profilePhotoUrl: driverData.profilePhotoUrl || "",
        // Preserving other fields in state
        primaryCountryCode: driverData.primaryCountryCode || "",
        nationality: driverData.nationality || "",
        languages: driverData.languages || "",
        driverLicenseNumber: driverData.driverLicenseNumber || "",
      });

      // NOTE: Your logic for bank accounts and vehicles is preserved.
      // This might error if the user object doesn't have a 'bankAccount' or vehicles are not set up.
      // We will address that if it becomes a problem.
      if (driverData.bankAccount) {
        setBankAccountFormData({
          iban: driverData.bankAccount.iban || "",
          bankName: driverData.bankAccount.bankName || "",
          accountHolderName: driverData.bankAccount.accountHolderName || "",
          vatId: driverData.bankAccount.vatId || "",
        });
      }

      const vehiclesRes = await getVehicles();
      const allVehicles = vehiclesRes || []; // getVehicles returns array directly
      setAvailableVehicles(allVehicles.filter((v) => !v.ownerId || v.ownerId === id));
      const currentlyAssignedVehicle = allVehicles.find((v) => v.ownerId === id);
      setAssignedVehicleId(currentlyAssignedVehicle?.id || "");

      setPageTitle(`Edit Driver: ${driverData.fullName}`);
    } catch (err) {
      setError(err.message || "Failed to fetch driver data");
    } finally {
      setIsFetchingData(false);
    }
  }, []);

  const fetchDropdownData = useCallback(async () => {
    // This is the same logic as the customer form and preserved
    setIsFetchingData(true);
    try {
      const kycTypesRes = await getKycDocumentTypes();
      setKycDocumentTypes(kycTypesRes || []);

      const vehiclesRes = await getVehicles();
      const allVehicles = vehiclesRes || [];
      if (!driverId) {
        setAvailableVehicles(allVehicles.filter((v) => !v.ownerId));
      } else {
        setAvailableVehicles(allVehicles.filter((v) => !v.ownerId || v.ownerId === driverId));
      }
    } catch (err) {
      console.error("Failed to fetch dropdown data", err);
      setError("Could not load selection field data. " + (err.message || ""));
    } finally {
      setIsFetchingData(false);
    }
  }, [driverId]);

  useEffect(() => {
    fetchDropdownData();
    if (isEditing) {
      fetchDriverData(driverId);
    } else {
      setPageTitle("Add New Driver");
      setDriverFormData(initialDriverFormState);
      setBankAccountFormData(initialBankAccountFormState);
      setKycFormData(initialKycFormState);
      setAssignedVehicleId("");
    }
  }, [driverId, isEditing, fetchDropdownData, fetchDriverData]);

  // NOTE: All your input handlers are preserved
  const handleDriverInputChange = (e) => {
    const { name, value } = e.target;
    setDriverFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };
  const handleBankAccountInputChange = (e) => {
    const { name, value } = e.target;
    setBankAccountFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };
  const handleKycInputChange = (e) => {
    const { name, value } = e.target;
    setKycFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };
  const handleVehicleAssignChange = (e) => {
    setAssignedVehicleId(e.target.value);
    if (error) setError(null);
  };

  // NOTE: Your full submit handler is preserved and adapted
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      let currentDriverId = driverId;

      // 1. Create or Update the User (as a Driver)
      // FIX: Prepare a payload that matches our User DTO
      const userPayload = {
        fullName: `${driverFormData.firstName} ${driverFormData.lastName}`.trim(),
        email: driverFormData.username,
        mobileNumber: driverFormData.primaryPhoneNumber,
        // These fields would need to be added to the User entity & DTO to be saved
        // driverLicenseNumber: driverFormData.driverLicenseNumber, 
        // bankAccount: bankAccountFormData, 
        role: 'driver', // CRITICAL: Set the role to driver
      };
      
      if (isEditing) {
        if (driverFormData.password) {
          userPayload.password = driverFormData.password; // Only include password if changed
        }
        await updateUser(driverId, userPayload);
      } else {
        if (!driverFormData.password) {
            setError("Password is required for new drivers.");
            setIsLoading(false);
            return;
        }
        userPayload.password = driverFormData.password;
        const newDriver = await createUser(userPayload);
        currentDriverId = newDriver.id;
      }

      // 2. Your KYC logic is preserved.
      if (kycFormData.documentTypeId && kycFormData.documentUrl && currentDriverId) {
        await submitUserKycDocument({
          documentUrl: kycFormData.documentUrl,
          userId: currentDriverId,
          documentTypeId: kycFormData.documentTypeId,
        });
      }

      // 3. Your Vehicle Assignment logic is preserved.
      // This part requires Vehicles API to be fully working.
      const allVehiclesAtLoadTime = await getVehicles() || [];
      const previouslyAssignedVehicle = allVehiclesAtLoadTime.find((v) => v.ownerId === driverId);
      const selectedVehicleId = assignedVehicleId;

      if (previouslyAssignedVehicle?.id !== selectedVehicleId) {
        if (previouslyAssignedVehicle) {
          await updateVehicle(previouslyAssignedVehicle.id, { ownerId: null });
        }
        if (selectedVehicleId) {
          await updateVehicle(selectedVehicleId, { ownerId: currentDriverId });
        }
      }
      
      navigate("/drivers");
    } catch (err) {
      const apiError = err.response?.data?.message || err.message || "Operation failed";
      setError(Array.isArray(apiError) ? apiError.join(", ") : apiError);
    } finally {
      setIsLoading(false);
    }
  };

  const formDisabled = isLoading || isFetchingData;

  // NOTE: Your entire form JSX is preserved.
  return (
    <div className="page-container">
      <header className="page-header"><h1>{pageTitle}</h1></header>
      <div className="page-content-wrapper driver-form-page-content">
        {(isLoading || isFetchingData) && !error && (<p className="loading-message">Loading form data...</p>)}
        {error && <p className="error-message">{error}</p>}
        {!isFetchingData && (
          <form onSubmit={handleSubmit} className="driver-form">
            {/* Driver Details Section */}
            <div className="form-section">
                <h3>Driver Information</h3>
                <div><label htmlFor="username">Username (Email):</label><input type="email" id="username" name="username" value={driverFormData.username} onChange={handleDriverInputChange} required disabled={formDisabled || driverId} /></div>
                {!driverId && <div><label htmlFor="password">Password:</label><input type="password" id="password" name="password" value={driverFormData.password} onChange={handleDriverInputChange} required disabled={formDisabled} /></div>}
                {driverId && <div><label htmlFor="password">Password (Optional):</label><input type="password" id="password" name="password" value={driverFormData.password} onChange={handleDriverInputChange} placeholder="Leave blank to keep current" disabled={formDisabled} /></div>}
                <div><label htmlFor="firstName">First Name:</label><input type="text" id="firstName" name="firstName" value={driverFormData.firstName} onChange={handleDriverInputChange} required disabled={formDisabled} /></div>
                <div><label htmlFor="lastName">Last Name:</label><input type="text" id="lastName" name="lastName" value={driverFormData.lastName} onChange={handleDriverInputChange} required disabled={formDisabled} /></div>
                <div><label htmlFor="primaryPhoneNumber">Phone Number:</label><input type="text" id="primaryPhoneNumber" name="primaryPhoneNumber" value={driverFormData.primaryPhoneNumber} onChange={handleDriverInputChange} disabled={formDisabled} /></div>
                <div><label htmlFor="primaryCountryCode">Country Code:</label><input type="text" id="primaryCountryCode" name="primaryCountryCode" value={driverFormData.primaryCountryCode} onChange={handleDriverInputChange} disabled={formDisabled} /></div>
                <div><label htmlFor="nationality">Nationality:</label><input type="text" id="nationality" name="nationality" value={driverFormData.nationality} onChange={handleDriverInputChange} disabled={formDisabled} /></div>
                <div><label htmlFor="dateOfBirth">Date of Birth:</label><input type="date" id="dateOfBirth" name="dateOfBirth" value={driverFormData.dateOfBirth} onChange={handleDriverInputChange} disabled={formDisabled} /></div>
                <div><label htmlFor="address">Address:</label><textarea id="address" name="address" value={driverFormData.address} onChange={handleDriverInputChange} disabled={formDisabled} /></div>
                <div><label htmlFor="languages">Languages (comma-separated):</label><input type="text" id="languages" name="languages" value={driverFormData.languages} onChange={handleDriverInputChange} disabled={formDisabled} /></div>
                <div><label htmlFor="profileImageUrl">Profile Image URL:</label><input type="url" id="profileImageUrl" name="profileImageUrl" value={driverFormData.profileImageUrl} onChange={handleDriverInputChange} disabled={formDisabled} /></div>
                <div><label htmlFor="driverLicenseNumber">Driver License Number:</label><input type="text" id="driverLicenseNumber" name="driverLicenseNumber" value={driverFormData.driverLicenseNumber} onChange={handleDriverInputChange} disabled={formDisabled} /></div>
            </div>
            {/* Bank Account Section */}
            <div className="form-section">
                <h3>Bank Account Details {driverId ? "(Optional Update)" : "(Required for New Driver)"}</h3>
                {driverId && bankAccountFormData.iban && (<div className="form-field-readonly"><label>Existing IBAN:</label><span>{bankAccountFormData.iban}</span></div>)}
                {driverId && !bankAccountFormData.iban && (<p><small className="form-text-muted">No bank account on record. Fill the fields below to add one.</small></p>)}
                <div><label htmlFor="iban">IBAN:</label><input type="text" id="iban" name="iban" value={bankAccountFormData.iban} onChange={handleBankAccountInputChange} required={!driverId} disabled={formDisabled} /></div>
                <div><label htmlFor="bankName">Bank Name:</label><input type="text" id="bankName" name="bankName" value={bankAccountFormData.bankName} onChange={handleBankAccountInputChange} required={!driverId} disabled={formDisabled} /></div>
                <div><label htmlFor="accountHolderName">Account Holder Name:</label><input type="text" id="accountHolderName" name="accountHolderName" value={bankAccountFormData.accountHolderName} onChange={handleBankAccountInputChange} required={!driverId} disabled={formDisabled} /></div>
                <div><label htmlFor="vatId">VAT ID (Optional):</label><input type="text" id="vatId" name="vatId" value={bankAccountFormData.vatId} onChange={handleBankAccountInputChange} disabled={formDisabled} /></div>
            </div>
            {/* KYC Section */}
            <div className="form-section">
              <h3>Submit Initial/New KYC Document (Optional)</h3>
              <div><label htmlFor="kycDocumentTypeId">Document Type:</label><select id="kycDocumentTypeId" name="documentTypeId" value={kycFormData.documentTypeId} onChange={handleKycInputChange} disabled={formDisabled || kycDocumentTypes.length === 0}><option value="">-- Select Document Type --</option>{kycDocumentTypes.map((type) => (<option key={type.id} value={type.id}>{type.name} {type.isRequired ? "(Required)" : ""}</option>))}</select></div>
              {kycFormData.documentTypeId && (<div><label htmlFor="documentUrl">Document File URL:</label><input type="url" id="documentUrl" name="documentUrl" value={kycFormData.documentUrl} onChange={handleKycInputChange} required disabled={formDisabled}/></div>)}
            </div>
            {/* Vehicle Assignment Section */}
            <div className="form-section">
              <h3>Assign Vehicle (Optional)</h3>
              <div><label htmlFor="assignedVehicleId">Vehicle:</label><select id="assignedVehicleId" name="assignedVehicleId" value={assignedVehicleId} onChange={handleVehicleAssignChange} disabled={formDisabled || availableVehicles.length === 0}><option value="">-- No Vehicle Assigned --</option>{availableVehicles.map((vehicle) => (<option key={vehicle.id} value={vehicle.id}>{vehicle.make} {vehicle.model} ({vehicle.licensePlate}) {vehicle.ownerId === driverId ? "(Current)" : ""}</option>))}</select></div>
            </div>
            {/* Form Actions */}
            <div className="form-actions">
                <button type="button" className="button-secondary" onClick={() => navigate("/drivers")} disabled={isLoading}>Cancel</button>
                <button type="submit" className="button-primary" disabled={isLoading}>{isLoading ? "Saving..." : driverId ? "Save Changes" : "Create Driver"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default DriverFormPage;