import React from "react";

const ViewDetailsModal = ({ plan, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center  bg-opacity-40 backdrop-blur-sm">
      <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-md relative bg-box-dark">
        <button
          className="absolute top-2 right-3 text-2xl font-bold text-gray-500 hover:text-gray-800"
          onClick={onClose}
        >
          &times;
        </button>

        <h2 className="text-xl font-semibold mb-4">Subscription Details</h2>

        <div className="space-y-2">
          <p>
            <strong>Name:</strong> {plan.name}
          </p>
          <p>
            <strong>Price:</strong>{" "}
            {plan.billingCycle === "monthly"
              ? `$${plan.price}/mo`
              : `$${plan.price}/yr`}
          </p>
          <p>
            <strong>Billing Cycle:</strong> {plan.billingCycle}
          </p>
          <div>
            <strong>Features:</strong>
            <ul className="list-disc list-inside mt-1 text-sm text-gray-700">
              {plan.features.map((feature, idx) => (
                <li key={idx}>{feature}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewDetailsModal;
