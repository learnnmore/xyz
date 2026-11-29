import React, { useEffect, useState } from "react";
import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";
import {motion} from "framer-motion";

import Loader from "../../../components/ui/Loader";
import { notifyError, notifySuccess } from "../../../components/ui/reusable/toast";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";
import usePagination from "../../../hooks/usePagination";
import PaginationControls from "../../../components/ui/PaginationControls";

// Add shimmer effect for skeleton loader
const shimmerStyle = `
  .shimmer {
    position: relative;
    overflow: hidden;
  }
  .shimmer::after {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: linear-gradient(90deg, rgba(55,65,81,0) 0%, rgba(255,255,255,0.13) 50%, rgba(55,65,81,0) 100%);
    animation: shimmer-move 1.2s infinite;
  }
  @keyframes shimmer-move {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
`;

const ApplyLeave = () => {
  const [leaveType, setLeaveType] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [file, setFile] = useState(null);



   const [remainingLeave, setRemainingLeave] = useState(null);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axiosInstanceEmployee.get(`/onboarding/leave-count`, {
          withCredentials: true,
        });
     
        setRemainingLeave(res.data);
      
      } catch (err) {
       notifyError("Failed to fetch remaining leave data ");
      }
    };

    fetchData();
  }, []);

  useEffect(()=>{
    console.log(" ")
  
  },[remainingLeave])


  const [leaveData, setLeaveData] = useState([]);
  const [loading, setLoading] = useState(false);

const [loadingLeave, setLoadingLeave] = useState(false);
  useEffect(()=>{
    console.log("")
   
  },[leaveData])

  useEffect(() => {
    const getLeaves = async () => {
      try {
        const data = await fetchLeaveRequests();
        setLeaveData(data);
      } catch (err) {
        
         notifyError("Failed to load leave data");
      } finally {
        setLoading(false);
      }
    };

    getLeaves();
  }, []);
 const fetchLeaveRequests = async () => {
  try {
    const response = await axiosInstanceEmployee.get(`/leave/my-leaves`,{withCredentials:true});
   
    return response.data.leaves; // return the actual leaves array
  } catch (error) {
    notifyError("Error fetching leave requests:", error);
    throw error;
  }
};


const handleCancelLeave = async (leaveId) => {
  // if (!window.confirm("Are you sure you want to cancel this leave request?")) return;

  try {
    const res = await axiosInstanceEmployee.put(`/leave/cancel/${leaveId}`, {
      withCredentials: true,
    });

    if (res.data.success) {
      notifySuccess("Leave request cancelled successfully ✅");
      // Refresh leave data
      const updatedData = await fetchLeaveRequests();
      setLeaveData(updatedData);

    }
  } catch (error) {
    // console.error("Error cancelling leave request:", error.response?.data || error.message);
   notifyError("Failed to cancel leave request ❌");
  }
};


  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!leaveType || !fromDate || !toDate || !reason) {
      notifySuccess("Please fill in all required fields.");
      return;
    }
  
   
    try {
      const formData = new FormData();
      formData.append("leaveType", leaveType);
      formData.append("fromDate", fromDate);
      formData.append("toDate", toDate);
      formData.append("reason", reason);
  
      if (file) {
        formData.append("document", file);
      }
      
      setLoadingLeave(true);
  
      const res = await axiosInstanceEmployee.post(
        `/leave/apply`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true, 
        }
      );
  
      if (res.data.success) {
      notifySuccess("Leave request submitted successfully ✅");
        // Optional: Reset form
        setLeaveType("");
        setFromDate("");
        setToDate("");
        setReason("");
        setFile(null);
      }
    } catch (err) {
      // notifyError("Leave request failed:", err.response?.data || err.message);
      notifyError("Failed to submit leave request ❌");
    }
    setLoadingLeave(false);
  };
  
  const { currentPage,
    totalPages,
    nextPage,
    prevPage,
    paginatedData,
   } = usePagination(leaveData,5);

  let previousLeave = ()=>{
    return( <div>
      {/* Leave History Table */}
      <h3 className="text-xl font-semibold text-gray-300 mb-3">My Leave Requests</h3>
      <div className="overflow-x-auto bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] border border-gray-700 rounded-2xl shadow-lg">
   

    { paginatedData.length === 0 ? (<div className="text-center text-gray-300 p-2">no requests found</div>):
       (
        <table className="w-full text-sm">
        <thead className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] text-gray-300">
          <tr>
            <th className="p-3 text-left">Leave Type</th>
            <th className="p-3 text-left">From</th>
            <th className="p-3 text-left">To</th>
            <th className="p-3 text-left">Status</th>
            <th className="p-3 text-left">Action</th>
          </tr>
        </thead>
        <tbody>
          {paginatedData.map((leave, index) => (
            <tr key={index} className="border-t border-gray-700 hover:bg-[#292929]">
              <td className="p-3">{leave.leaveType }</td>
              <td className="p-3">{leave.fromDate.slice(0,10)}</td>
              <td className="p-3">{leave.toDate.slice(0,10)}</td>
              <td className="p-3">
                <span
                  className={`text-xs px-3 py-1 rounded-full font-medium ${
                    leave.status === "Pending"
                      ? "bg-yellow-800 text-yellow-300"
                      : leave.status === "Approved"
                      ? "bg-green-800 text-green-300"
                      : "bg-red-800 text-red-300"
                  }`}
                >
                  {leave.status}
                </span>
              </td>
              <td className="p-3">
                {leave.status === "Pending" ? (
                  <button  onClick={() => handleCancelLeave(leave._id)} className="text-red-400 border border-red-500 px-3 py-1 rounded-md hover:bg-red-900">
                    Cancel
                  </button>
                ) : (
                  <span className="text-gray-500">Not Allowed</span>
                )}
              </td>
            </tr>
          ))}
  
         
        </tbody>
      </table>
       )

     
       }

        
  </div>

    <motion.div
          className="flex justify-center space-x-3 mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
         {totalPages > 1 && (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          nextPage={nextPage}
          prevPage={prevPage}
        />
      )}
        </motion.div>
  </div>)
  }




let loader = ()=>{
  return(<div>

    <Loader/>
  </div>);
}

// Skeleton loader component for leave count
const LeaveCountSkeleton = () => (
  <div className="animate-pulse">
    <div className="h-8 w-8 mx-auto rounded bg-gray-700/60 shimmer"></div>
  </div>
);

  return (
    <>
      <style>{shimmerStyle}</style>
      <SidebarLayoutEmployee>
        <div className="p-4 md:p-6 text-white h-full">
          <h2 className="text-2xl font-bold mb-6 text-gray-300">Remaining leaves</h2>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] border border-gray-700 shadow-xl rounded-2xl p-6 text-center backdrop-blur-sm">
            <h4 className="text-gray-400 text-sm font-medium mb-2">Sick leaves</h4>
            <p className="text-3xl font-semibold text-green-400">
              {remainingLeave?.remainingLeaves?.sick !== undefined && remainingLeave?.remainingLeaves?.sick !== null
                ? remainingLeave.remainingLeaves.sick
                : <LeaveCountSkeleton />}
            </p>
          </div>
          <div className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] border border-gray-700 shadow-xl rounded-2xl p-6 text-center backdrop-blur-sm">
            <h4 className="text-gray-400 text-sm font-medium mb-2">Casual leaves</h4>
            <p className="text-3xl font-semibold text-red-400">
              {remainingLeave?.remainingLeaves?.casual !== undefined && remainingLeave?.remainingLeaves?.casual !== null
                ? remainingLeave.remainingLeaves.casual
                : <LeaveCountSkeleton />}
            </p>
          </div>
          <div className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] border border-gray-700 shadow-xl rounded-2xl p-6 text-center backdrop-blur-sm">
            <h4 className="text-gray-400 text-sm font-medium mb-2">Personal leaves</h4>
            <p className="text-3xl font-semibold text-yellow-300">
              {remainingLeave?.remainingLeaves?.personal !== undefined && remainingLeave?.remainingLeaves?.personal !== null
                ? remainingLeave.remainingLeaves.personal
                : <LeaveCountSkeleton />}
            </p>
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-6 text-gray-300">Apply for Leave</h2>

        {/* Leave Application Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-box-dark border border-gray-700 shadow-xl rounded-2xl p-6 mb-10 backdrop-blur-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Leave Type</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
                className="w-full bg-transparent border  border-gray-600 p-2 rounded-lg text-sm focus:outline-none focus:ring-2  focus:ring-blue-500"
                required
              >
                <option className="p-2   hover:bg-gray-200 cursor-pointer text-black" value="">-- Select --</option>
                <option className="p-2  hover:bg-gray-200 cursor-pointer text-black" value="sick">Sick</option>
                <option className="p-2  hover:bg-gray-200 cursor-pointer text-black" value="casual">Casual</option>
                <option className="p-2  hover:bg-gray-200 cursor-pointer text-black" value="personal">Personal</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">From Date</label>
              <input
                type="date"
                className="w-full bg-transparent border border-gray-600 p-2 rounded-lg text-sm text-white"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">To Date</label>
              <input
                type="date"
                className="w-full bg-transparent border border-gray-600 p-2 rounded-lg text-sm text-white"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-300 mb-1">Reason</label>
            <textarea
              rows="3"
              className="w-full bg-transparent border border-gray-600 p-2 rounded-lg text-sm"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Upload Document (Optional)
            </label>
            <input
              type="file"
              className="w-full border border-gray-600 bg-transparent p-2 rounded-lg text-sm file:bg-gray-800 file:border-0 file:text-white file:px-4 file:py-2 file:rounded-md"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </div>

          <button
            type="submit"
            className={`bg-gradient-to-r ${loadingLeave?"from-blue-300 to-indigo-500 hover:from-blue-600 hover:to-indigo-400 cursor-wait pointer-events-none":"from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"}  text-white font-semibold px-6 py-2 rounded-lg shadow-md transition-all`}
          >
           {loadingLeave?"submitting":"Submit Request"} 
          </button>
        </form>


    {(previousLeave()) }
  
      </div>
    </SidebarLayoutEmployee>
  </>
  );
};

export default ApplyLeave;
