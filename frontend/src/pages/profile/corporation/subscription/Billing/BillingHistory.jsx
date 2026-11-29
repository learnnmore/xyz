import { useEffect, useState } from "react";

import BillingRow from "./BillingRow";
import BillingFilters from "./BillingFilters";

const BillingHistory = () => {
  const [payments, setPayments] = useState([]);
  const [filtered, setFiltered] = useState([]);

  useEffect(() => {
    const mockPayments = [
      {
        id: 1,
        date: "2025-03-12",
        amount: 49.99,
        method: "Credit Card",
        status: "Success",
      },
      {
        id: 2,
        date: "2024-12-01",
        amount: 29.99,
        method: "PayPal",
        status: "Failed",
      },
    ];
    setPayments(mockPayments);
    setFiltered(mockPayments);
  }, []);

  const handleFilter = (year) => {
    if (!year) {
      setFiltered(payments);
      return;
    }
    const filteredResults = payments.filter(
      (payment) => new Date(payment.date).getFullYear().toString() === year
    );
    setFiltered(filteredResults);
  };

  return (
    <div className="h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white p-6">
      <div>
        <h1 className="text-2xl font-bold mb-4">Billing & Payment History</h1>

        <BillingFilters onFilter={handleFilter} />

        {filtered.length === 0 ? (
          <div className="text-gray-500 mt-6">No payment records found.</div>
        ) : (
          <table className="min-w-full border mt-4 text-left">
            <thead className="">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Method</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((payment) => (
                <BillingRow key={payment.id} payment={payment} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default BillingHistory;
