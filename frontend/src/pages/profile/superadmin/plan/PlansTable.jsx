import React, { useState } from "react";
import PlanModal from "./PlanModal";
import ConfirmToggleModal from "./ConfirmToogleModal";
import axiosInstance from "../../../../components/ui/reusable/axiosInstance";
import { useEffect } from "react";
import { notifyError } from "../../../../components/ui/reusable/toast";

const PlansTable = () => {
  const [plans, setPlans] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "" });
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingTogglePlan, setPendingTogglePlan] = useState(null);

  const itemsPerPage = 5;

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const { data } = await axiosInstance.get("/plan/all-plan", {
          withCredentials: true,
        });

        if (data.success && Array.isArray(data.data)) {
          setPlans(data.data);
        }
      } catch (error) {
        console.error("Error fetching plans:", error);
      }
    };

    fetchPlans();
  }, []);

  const openModal = (plan) => {
    setSelectedPlan(plan);
    setModalOpen(true);
  };

  const sortBy = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }

    const sorted = [...plans].sort((a, b) => {
      const valA = a[key];
      const valB = b[key];
      if (typeof valA === "number") {
        return direction === "asc" ? valA - valB : valB - valA;
      }
      return direction === "asc"
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });

    setSortConfig({ key, direction });
    setPlans(sorted);
  };

  const toggleStatus = (id) => {
    const updated = plans.map((plan) =>
      plan._id === id
        ? {
            ...plan,
            status: plan.status === "active" ? "inactive" : "active",
          }
        : plan
    );
    setPlans(updated);
  };

  const totalPages = Math.ceil(plans.length / itemsPerPage);
  const paginatedPlans = plans.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="max-w-7xl mx-auto p-4 bg-box-dark">
      <h2 className="text-2xl font-bold mb-4">Plans Table</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto border border-gray-200">
          <thead className="bg-gray-200 bg-box-dark">
            <tr>
              {[
                { label: "Plan Name", key: "" },
                { label: "Price (Monthly / Yearly)", key: "" },
                { label: "User Limit", key: "" },
                { label: "Modules Included", key: "" },
                { label: "Status", key: "" },
                // { label: "Assigned Companies", key: "" },
                { label: "Actions", key: "" },
              ].map(({ label, key }, index) => (
                <th
                  key={index}
                  onClick={() => key && sortBy(key)}
                  className={`px-4 py-2 text-left border-b ${
                    key ? "cursor-pointer hover:bg-gray-200" : ""
                  }`}
                >
                  <div className="flex items-center">
                    {label}
                    {sortConfig.key === key && (
                      <span className="ml-1 text-xs">
                        {sortConfig.direction === "asc" ? "▲" : "▼"}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedPlans.map((plan) => (
              <tr key={plan._id} className="hover:bg-box-light">
                <td className="px-4 py-2 border-b">{plan.planName}</td>
                <td className="px-4 py-2 border-b">
                  ${plan.monthlyPrice} / ${plan.yearlyPrice}
                </td>
                <td className="px-4 py-2 border-b">
                  Up to {plan.userLimit} users
                </td>
                <td className="px-4 py-2 border-b">
                  {plan.modulesIncluded && plan.modulesIncluded.length > 0 ? (
                    <div className="space-y-1">
                      {plan.modulesIncluded.map((mod) => (
                        <div key={mod._id} className="text-sm">
                          {mod.moduleName}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-gray-500">No modules</span>
                  )}
                </td>

                <td className="px-4 py-2 border-b">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      plan.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {plan.status}
                  </span>
                </td>
                {/* <td className="px-4 py-2 border-b">{plan.companiesAssigned}</td> */}
                <td className="px-4 py-2 border-b space-x-2">
                  <button
                    onClick={() => openModal(plan._id)}
                    className="text-blue-600 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setPendingTogglePlan(plan);
                      setIsConfirmOpen(true);
                    }}
                    className="text-gray-600 hover:underline"
                  >
                    {plan.status === "Active" ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-4">
        <p className="text-sm text-gray-600">
          Page {currentPage} of {totalPages}
        </p>
        <div className="space-x-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Prev
          </button>
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(prev + 1, totalPages))
            }
            disabled={currentPage === totalPages}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
      <PlanModal
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        onSave={(newPlan) => console.log("Saved Plan:", newPlan)}
        existingPlan={selectedPlan}
      />
      <ConfirmToggleModal
        isOpen={isConfirmOpen}
        plan={pendingTogglePlan}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={(id) => toggleStatus(id)}
      />
    </div>
  );
};

export default PlansTable;
