import React, { useState } from "react";
import PlansTable from "./PlansTable";
import PlanModal from "./PlanModal";
import SidebarLayoutAdmin from "@layout/SidebarLayoutAdmin";

const SubscriptionHeader = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [plans, setPlans] = useState([]);

  const handleAddNewPlan = () => {
    setIsModalOpen(true);
  };

  const handleSaveNewPlan = (newPlan) => {
    const updatedPlans = [
      ...plans,
      { ...newPlan, id: Date.now(), companiesAssigned: 0 },
    ];
    setPlans(updatedPlans);
    setIsModalOpen(false);
  };

  return (
    <SidebarLayoutAdmin>
      <div className="h-screen">
        <div className="flex flex-col md:flex-row md:items-center justify-between px-4 py-6 border-b border-gray-200 bg-box-dark">
          <h1 className="text-2xl font-semibold text-gray-200">
            Subscription and Plan
          </h1>

          <div className="mt-4 md:mt-0 flex flex-col md:flex-row gap-2">
            <button
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition"
              onClick={handleAddNewPlan}
            >
              Add new Plan
            </button>
          </div>
        </div>

        <PlansTable plans={plans} setPlans={setPlans} />

        <PlanModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveNewPlan}
          existingPlan={null}
        />
      </div>
    </SidebarLayoutAdmin>
  );
};

export default SubscriptionHeader;
