import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosInstanceEmployee from "../../components/ui/reusable/axiosInstanceEmployee";
import { notifyError, notifySuccess } from "../../components/ui/reusable/toast";

const EmployeeResignationPage = () => {
  const [reason, setReason] = useState("");
  const [lastDay, setLastDay] = useState("");
  const [loading, setLoading] = useState(false);
  const [resignationExists, setResignationExists] = useState(false);
  const [resignationData, setResignationData] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const navigate = useNavigate();





  useEffect(() => {
    const checkResignation = async () => {
      try {
        const res = await axiosInstanceEmployee.get("/resignation/status");
        if (res.data.exists) {
          setResignationExists(true);
          setResignationData(res.data.resignation);
        }
      } catch (err) {
        console.error("Error checking resignation status:", err);
      } finally {
        setInitialLoading(false);
      }
    };
    checkResignation();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axiosInstanceEmployee.post("/resignation/submit", {
        resignationReason: reason,
        resignationDate: lastDay,
      });

      alert("✅ Resignation submitted successfully!");
       navigate("/employee-setting/resignation-success", {
      state: {
      
        lastDay
     
      },
    });
      setResignationExists(true);
      setResignationData(response.data.resignation);
    } catch (error) {
      const message = error?.response?.data?.message || "Something went wrong";
      alert(`❌ Failed to submit resignation: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleResubmit = async () => {
  try {
    setLoading(true);
    const response = await axiosInstanceEmployee.put(`/resignation/resubmit/${resignationData._id}`);
    notifySuccess("✅ Resignation resubmitted successfully!");
    // Refresh data
    setResignationData(response.data.updatedResignation);
  } catch (error) {
    console.error("Error resubmitting resignation:", error);
    notifyError("❌ Failed to resubmit resignation.");
  } finally {
    setLoading(false);
  }
};


  if (initialLoading) {
    return <div className="text-center text-white p-8">Loading...</div>;
  }

  return (
  
      <div className=" flex items-center justify-center bg-gradient-to-br from-black via-[#111827] to-black text-white px-4 py-12">
        <motion.div
          className="max-w-lg w-full bg-box-dark border border-gray-700 rounded-3xl shadow-2xl p-8 backdrop-blur-lg"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {resignationExists ? (
            <div>
              <div className="flex justify-center mb-4 text-blue-400">
                <Send size={48} />
              </div>
              <h2 className="text-2xl font-semibold text-center mb-6">
                Resignation Status
              </h2>
              <div className="space-y-2">
                <p><span className="text-gray-400">Status:</span> {resignationData?.status}</p>
                <p><span className="text-gray-400">Last Working Day:</span> {new Date(resignationData?.resignationDate).toLocaleDateString()}</p>
                <p><span className="text-gray-400">Reason:</span> {resignationData?.resignationReason}</p>
              </div>
             <div className="">
  {(
    resignationData?.status === "rejected_by_company" ||
    resignationData?.status === "rejected_by_manager" ||
    resignationData?.status === "rejected_by_reporting"
  ) && (
    <button
      onClick={handleResubmit}
      className="bg-green-500 p-2 text-white font-bold rounded-md mt-4"
      disabled={loading}
    >
      {loading ? "Resubmitting..." : "Resubmit"}
    </button>
  )}
</div>

            </div>
          ) : (
            <>
              <div className="flex justify-center mb-4 text-blue-400">
                <Send size={48} />
              </div>
              <h2 className="text-2xl font-semibold text-center mb-6">
                Submit Resignation
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm text-gray-300">Last Working Day</label>
                  <input
                    type="date"
                    value={lastDay}
                    onChange={(e) => setLastDay(e.target.value)}
                    className="w-full bg-[#0f172a] text-white border border-gray-600 p-2 rounded-lg focus:outline-none mt-1"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-300">Reason for Resignation</label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={4}
                    className="w-full bg-[#0f172a] text-white border border-gray-600 p-2 rounded-lg focus:outline-none mt-1"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 rounded-lg mt-2 transition"
                >
                  {loading ? "Submitting..." : "Submit Resignation"}
                </button>
              </form>
            </>
          )}
        </motion.div>
      </div>
  
  );
};

export default EmployeeResignationPage;
