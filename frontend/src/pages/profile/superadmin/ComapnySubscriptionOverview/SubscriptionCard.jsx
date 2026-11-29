// SubscriptionCard.jsx
import React from "react";

const SubscriptionCard = ({
  planName = "Pro Plan",
  price = "$29.99",
  billingCycle = "Monthly",
  status = "Active",
  assignedOn = "2025-04-10",
  nextBillingDate = "2025-05-10",
  paymentMethod = "Stripe",
  showDetailsButton = true,
}) => {
  const isActive = status.toLowerCase() === "active";

  return (
    <div className="max-w-md mx-auto bg-white shadow-md rounded-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold mb-4">Current Subscription</h2>

      <div className="space-y-2 text-gray-700">
        <div>
          <span className="font-medium">Plan Name:</span> {planName}
        </div>
        <div>
          <span className="font-medium">Price:</span> {price} / {billingCycle}
        </div>
        <div>
          <span className="font-medium">Status:</span>{" "}
          <span
            className={`inline-block px-2 py-1 rounded text-sm ${
              isActive
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {status}
          </span>
        </div>
        <div>
          <span className="font-medium">Billing Cycle:</span> {billingCycle}
        </div>
        <div>
          <span className="font-medium">Assigned On:</span> {assignedOn}
        </div>
        <div>
          <span className="font-medium">Next Billing Date:</span>{" "}
          {nextBillingDate}
        </div>
        <div>
          <span className="font-medium">Payment Method:</span> {paymentMethod}
        </div>
      </div>

      {showDetailsButton && (
        <div className="mt-4">
          <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
            View Plan Details
          </button>
        </div>
      )}
    </div>
  );
};

export default SubscriptionCard;
