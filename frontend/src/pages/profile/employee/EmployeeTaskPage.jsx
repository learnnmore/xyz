import React, { useState } from "react";
import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";
import CreateTaskForm from "./CreateTaskForm";
import MyTaskList from "./MyTaskList";

const tabs = [
  { id: "create", label: "✍️ Create Task Summary" },
  { id: "list", label: "📋 My Task List" },
];

const EmployeeTaskPage = () => {
  const [activeTab, setActiveTab] = useState("create");
  return (
    // <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0a192f] py-4 px-2 sm:px-4 md:px-0">
      <SidebarLayoutEmployee>
        <div className="max-w-4xl mx-auto p-4 sm:p-8 bg-box-dark rounded-2xl shadow-2xl border border-gray-400/30 mt-4 mb-8 animate-fade-in">
          <h1 className="text-2xl sm:text-3xl font-extrabold mb-6 text-gray-300 tracking-tight text-center drop-shadow-lg">
            Task Summary
          </h1>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-6 border-b-2 border-gray-600 mb-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-t-lg sm:rounded-t-xl text-base sm:text-lg font-semibold transition-all duration-200 ease-in-out focus:outline-none shadow-md
                  ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-gray-800 via-gray-900 to-gray-950 text-white border-b-4 border-gray-600 scale-105 border-t-2 border-t-gray-600 border-l-4 border-l-gray-600"
                      : "bg-sidebar-dark text-gray-300 hover:bg-gray-900/60 hover:text-blue-200 border-b-4  border-gray-600 border-transparent"
                  }
                `}
                style={{ minWidth: 10 }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full animate-slide-up">
            {activeTab === "create" ? <CreateTaskForm /> : <MyTaskList />}
          </div>
        </div>
      </SidebarLayoutEmployee>
    // </div>
  );
};

export default EmployeeTaskPage;
