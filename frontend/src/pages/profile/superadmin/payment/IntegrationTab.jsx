import { useState } from "react";
import GatewayForm from "./GatewayForm";

const gateways = ["Stripe", "Razorpay"];

export default function IntegrationTab() {
  const [activeTab, setActiveTab] = useState("Stripe");

  return (
    <div>
      {/* Tabs */}
      <div className="flex space-x-4 border-b border-gray-700 mb-4">
        {gateways.map((g) => (
          <button
            key={g}
            onClick={() => setActiveTab(g)}
            className={`px-4 py-2 ${
              activeTab === g ? "border-b-2 border-blue-500 font-semibold" : "text-gray-400"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Gateway Form */}
      <GatewayForm gateway={activeTab} />
    </div>
  );
}
