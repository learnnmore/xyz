import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import SidebarLayout from '@layout/SidebarLayout';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function PendingEmployee() {
  const location = useLocation();
  const navigate = useNavigate();
  const employee = location.state?.employee;

  const handleBack = () => navigate(-1);

  const handleMoveToNext = () => {
    // logic to move to next step, or navigate
    // navigate('/admin/onboarding/step4', { state: { employee } });
  };

  return (
    <SidebarLayout>
      <div className="max-w-4xl mx-auto mt-6 px-4 relative border border-gray-400 rounded-md">

        {/* Back Button */}
   

        <div className="bg-box-dark p-8 rounded-2xl shadow-lg mt-8">
        <button
          onClick={handleBack}
          className="absolute top-4 left-6 bg-slate-500 px-2 py-1 cursor-pointer rounded-2xl   flex items-center text-lg text-white "
        >
          <ArrowLeft className="w-4 h-4 m-1" /> Back
        </button>
          <h2 className="text-3xl font-semibold text-gray-300 mb-6 border-b pb-2">Employee Details</h2>

          <div className="space-y-6 text-gray-400">

            {/* Personal Info */}
            <section>
              <h3 className="text-xl font-semibold mb-2 text-gray-300 ">Personal Information</h3>
              <div className="space-y-1">
                <p><span className="font-medium">Full Name:</span> {employee?.jobInfo.name || "N/A"}</p>
                <p><span className="font-medium">Email:</span> {employee?.jobInfo.email || "N/A"}</p>
              </div>
            </section>

            {/* Job Info */}
            <section>
              <h3 className="text-xl font-semibold mb-2 text-gray-300 ">Job & Payroll Information</h3>
              <div className="space-y-1">
                <p><span className="font-medium">Designation:</span> {employee?.jobInfo.designation || "N/A"}</p>
                <p><span className="font-medium">Department:</span> {employee?.jobInfo.department || "N/A"}</p>
                <p><span className="font-medium">Joining Date:</span> {employee?.jobInfo.joiningDate || "N/A"}</p>
           
              </div>
            </section>

            {/* Other Info */}
            <section>
              <h3 className="text-xl font-semibold mb-2 text-gray-300">Other Details</h3>
              <div className="space-y-1">
                <p><span className="font-medium">Employee ID:</span> {employee?.employeeId || "N/A"}</p>
                <p><span className="font-medium">Status:</span> {
                  employee?.statusCompleted === 2 ? "HR Verified" : "Pending from Employee"
                }</p>
              </div>
            </section>
          </div>

          {/* Move to Next Step Button */}
          {true
          && (
            <div className="mt-8 flex justify-end">
              <button
               disabled
                className="bg-gray-400 hover:bg-gray-500 text-white font-bold px-6 py-2 rounded-lg transition duration-200 flex items-center gap-2"
              >
                Waiting for  employee response 
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
}
