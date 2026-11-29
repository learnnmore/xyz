import React from "react";

const InvoiceModel = ({ isOpen, onClose, invoice }) => {
  if (!isOpen || !invoice) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 backdrop-blur-sm bg-opacity-50 overflow-auto">
      <div className="bg-white w-full max-w-2xl rounded shadow-lg p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-600 hover:text-black text-xl"
        >
          ×
        </button>

        <h2 className="text-xl font-bold mb-4">Invoice Details</h2>

        <div className="space-y-4">
          <div>
            <p>
              <span className="font-semibold">Invoice No:</span>{" "}
              {invoice.invoiceNo}
            </p>
            <p>
              <span className="font-semibold">Company Name:</span>{" "}
              {invoice.companyName}
            </p>
            <p>
              <span className="font-semibold">Billing Address:</span> 123 Main
              St, Example City
            </p>
          </div>

          <div>
            <p>
              <span className="font-semibold">Plan:</span> {invoice.planName}
            </p>
            <p>
              <span className="font-semibold">Billing Period:</span>{" "}
              {invoice.billingPeriod}
            </p>
          </div>

          <div>
            <p>
              <span className="font-semibold">Amount:</span> $
              {invoice.amount.toFixed(2)}
            </p>
            <p>
              <span className="font-semibold">Tax:</span> $
              {(invoice.amount * 0.1).toFixed(2)}
            </p>
            <p>
              <span className="font-semibold">Total:</span> $
              {(invoice.amount * 1.1).toFixed(2)}
            </p>
          </div>

          <div>
            <p>
              <span className="font-semibold">Payment Status:</span>{" "}
              <span
                className={`px-2 py-1 rounded text-white text-xs ${
                  invoice.paymentStatus === "Paid"
                    ? "bg-green-500"
                    : invoice.paymentStatus === "Pending"
                    ? "bg-yellow-500"
                    : "bg-red-500"
                }`}
              >
                {invoice.paymentStatus}
              </span>
            </p>
            <p>
              <span className="font-semibold">Payment Method:</span>{" "}
              {invoice.paymentMethod}
            </p>
            <p>
              <span className="font-semibold">Date Issued:</span>{" "}
              {new Date(invoice.dateIssued).toLocaleDateString()}
            </p>
          </div>

          <div className="pt-4">
            <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
              Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModel;
