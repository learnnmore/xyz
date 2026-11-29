import { useState } from "react";
import IntegrationTab from "./IntegrationTab";
import ConfirmSaveModal from "./ConfirmSaveModal";
import ViewLogsModal from "./ViewLogsModal";
import SidebarLayoutAdmin from "../../../layout/SidebarLayoutAdmin";

export default function PaymentIntegrationPage() {
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);

  return (
    
   <SidebarLayoutAdmin>

     <div className="p-6 text-white bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Payment Gateway Integration</h1>
        <button
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white"
          onClick={() => setShowSaveModal(true)}
        >
          Save Settings
        </button>
      </div>

      {/* Integration Tabs */}
      <IntegrationTab />

      {/* Modals */}
      {showSaveModal && (
        <ConfirmSaveModal onClose={() => setShowSaveModal(false)} />
      )}
      {showLogsModal && (
        <ViewLogsModal onClose={() => setShowLogsModal(false)} />
      )}
    </div>
   </SidebarLayoutAdmin>
  );
}
