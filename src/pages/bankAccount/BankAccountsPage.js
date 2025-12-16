// src/pages/bankAccount/BankAccountsPage.js
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom"; // For linking to edit page (if created)
import { getBankAccounts, deleteBankAccount } from "../../services/api";
import "./BankAccountsPage.css"; // Create this CSS file

const BankAccountsPage = () => {
  const [bankAccounts, setBankAccounts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Based on spec, GET /bank-accounts returns GetManyBankAccountResponseDto
  // which has data, count, total, page, pageCount
  const fetchBankAccounts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getBankAccounts();
      setBankAccounts(response.data.data || []); // Access the inner data array
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch bank accounts"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBankAccounts();
  }, [fetchBankAccounts]);

  // Based on spec, DELETE /bank-accounts/{id} exists
  const handleDelete = async (accountId, iban) => {
    if (
      window.confirm(`Are you sure you want to delete bank account: ${iban}?`)
    ) {
      setIsLoading(true);
      setError(null);
      try {
        // Based on spec, /bank-accounts/{id} path uses number ID. Verify this!
        await deleteBankAccount(accountId); // Using the dedicated deleteBankAccount endpoint
        setBankAccounts((prev) => prev.filter((acc) => acc.id !== accountId)); // Optimistic update
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to delete bank account"
        );
        fetchBankAccounts(); // Re-fetch in case of error
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Bank Account Management</h1>
      </header>
      <div className="page-content-wrapper bank-accounts-list-page-content">
        {/* No generic "Add New" button here, as creation requires driverId in DTO.
            Creation happens within the Driver form as per spec. */}
        {/* If you need to add BAs separately, this would need a driver selection step. */}

        {isLoading && bankAccounts.length === 0 && (
          <p className="loading-message">Loading bank accounts...</p>
        )}
        {error && <p className="error-message">{error}</p>}

        {!isLoading && bankAccounts.length === 0 && !error && (
          <p>No bank accounts found.</p>
        )}
        {bankAccounts.length > 0 && (
          <table className="bank-accounts-table">
            <thead>
              <tr>
                <th className="id-column">ID</th>
                <th className="driver-id-column">Driver ID</th>{" "}
                {/* Assuming driverId is returned */}
                <th className="iban-column">IBAN</th>
                <th className="bank-name-column">Bank Name</th>
                <th className="account-holder-column">Account Holder</th>
                <th className="vat-id-column">VAT ID</th> {/* Optional */}
                <th className="actions-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bankAccounts.map((account) => (
                // ASSUMPTION: BankAccount object schema includes: id (number based on spec path?), iban, bankName, accountHolderName, vatId?, driverId (string UUID?)
                <tr key={account.id}>
                  <td>{account.id}</td> {/* Using number ID as per spec path */}
                  {/* Assuming driverId is present and is a string UUID */}
                  <td>
                    {account.driverId
                      ? `...${account.driverId.substring(0, 8)}`
                      : "N/A"}
                  </td>
                  <td>{account.iban}</td>
                  <td>{account.bankName}</td>
                  <td>{account.accountHolderName}</td>
                  <td>{account.vatId || "N/A"}</td>
                  <td className="actions-cell">
                    {/* Link to edit page (if implemented). Path uses number ID */}
                    {/* <Link to={`/bank-accounts/edit/${account.id}`} className="button-style button-edit">Edit</Link> */}
                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(account.id, account.iban)}
                      className="button-danger"
                    >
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

export default BankAccountsPage;
