import React, { useState } from "react";
import SubscriptionModal from "./Modal/SubscriptionModal";
import ViewDetailsModal from "./Modal/ViewDetailModel";

const initialPlans = [
  {
    id: 1,
    name: "Basic Plan",
    price: 10,
    billingCycle: "monthly",
    features: ["Feature A", "Feature B"],
  },
  {
    id: 2,
    name: "Pro Plan",
    price: 100,
    billingCycle: "yearly",
    features: ["Feature A", "Feature B", "Feature C"],
  },
  {
    id: 3,
    name: "Enterprise Plan",
    price: 200,
    billingCycle: "yearly",
    features: ["Feature A", "Feature B", "Feature C", "Feature D"],
  },
];

const SubscriptionPlans = () => {
  const [plans, setPlans] = useState(initialPlans);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewPlan, setViewPlan] = useState(null);

  // const handleEdit = (updatedPlan) => {
  //   const updatedPlans = plans.map((p) =>
  //     p.id === updatedPlan.id ? updatedPlan : p
  //   );
  //   setPlans(updatedPlans);
  // };

  const handleDelete = (planId) => {
    const updatedPlans = plans.filter((p) => p.id !== planId);
    setPlans(updatedPlans);
  };
  const handleSave = (planData) => {
    if (isEditing) {
      const updatedPlans = plans.map((p) =>
        p.id === planData.id ? planData : p
      );
      setPlans(updatedPlans);
    } else {
      const newPlan = {
        ...planData,
        id: Date.now(),
        features: [],
      };
      setPlans([...plans, newPlan]);
    }

    setSelectedPlan(null);
    setIsEditing(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto ">
      <div className="flex justify-between items-center mb-4 bg-gray-800">
        <h2 className="text-xl font-bold">Active Subscription Plans</h2>
        <button
          onClick={() => {
            setSelectedPlan({ name: "", price: "", billingCycle: "monthly" });
            setIsEditing(false);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition mx-3"
        >
          Add Subscription Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="bg-white border rounded shadow p-4 bg-box-dark"
          >
            <h3 className="text-xl font-semibold">{plan.name}</h3>
            <p className="text-gray-200 mb-2">
              {plan.billingCycle === "monthly"
                ? `$${plan.price}/mo`
                : `$${plan.price}/yr`}
            </p>
            <p className="text-sm text-gray-200">
              {plan.features.length} Features
              <button
                onClick={() => setViewPlan(plan)}
                className="ml-2 text-blue-600 text-sm hover:underline"
              >
                View Details
              </button>
            </p>
            <div className="mt-4 flex space-x-2">
              <button
                onClick={() => {
                  setSelectedPlan(plan);
                  setIsEditing(true);
                }}
                className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(plan.id)}
                className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedPlan && (
        <SubscriptionModal
          plan={selectedPlan}
          isEditing={isEditing}
          onClose={() => {
            setSelectedPlan(null);
            setIsEditing(false);
          }}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}

      {viewPlan && (
        <ViewDetailsModal plan={viewPlan} onClose={() => setViewPlan(null)} />
      )}
    </div>
  );
};

export default SubscriptionPlans;
