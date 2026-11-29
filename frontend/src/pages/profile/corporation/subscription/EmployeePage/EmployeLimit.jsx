import { useState } from "react";
import PlanLimitNotice from "./PlanLimitNotice";

const EmployeLimit = () => {
  const currentEmployeeCount = 10;
  const employeeLimit = 10;

  return (
    <div className="bg-gradient-to-br from-black via-gray-900 to-black text-white p-6 w-full text-center ">
      <h2 className="text-2xl font-semibold mb-4">Employees</h2>

      <PlanLimitNotice
        type="Employee"
        currentCount={currentEmployeeCount}
        limit={employeeLimit}
      />
    </div>
  );
};
export default EmployeLimit;
