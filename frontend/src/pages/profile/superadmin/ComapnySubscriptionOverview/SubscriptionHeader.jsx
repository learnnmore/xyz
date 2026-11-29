import React from "react";

const SubscriptionHeader = ({ showUpgradeButton = true, onUpgradeClick }) => {
  return (
    <div className="flex items-center justify-between border-b pb-4 mb-6">
      <h1 className="text-2xl font-semibold text-gray-800">
        Subscription Overview
      </h1>

      {showUpgradeButton && (
        <button
          onClick={onUpgradeClick}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Upgrade Plan
        </button>
      )}
      <SubscriptionHeader></SubscriptionHeader>
    </div>
  );
};

export default SubscriptionHeader;
