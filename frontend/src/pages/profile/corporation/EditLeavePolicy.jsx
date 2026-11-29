import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@ui/Dialog";
import SidbarForCompany from "../../layout/SidbarForCompany";
import { notifyError, notifySuccess } from "../../../components/ui/reusable/toast";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import { useSelector } from "react-redux";

const EditLeavePolicy = () => {

 const leaveData = useSelector((state) => state.company.profile).leavePolicy;
 
  const [leavePolicy, setLeavePolicy] = useState({
    sick: leaveData.sick,
    casual: leaveData.casual,
    personal: leaveData.personal,
  });
  const [form, setForm] = useState({ sick: "", casual: "", personal: "" });
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch current leave policy

  // Update handler
  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { data } = await axiosInstance.patch("/company/leave-policy", form, {
        withCredentials: true,
      });
      console.log(data)
      notifySuccess(data.message);
      setLeavePolicy(data.leavePolicy);
      setOpen(false);
    } catch (err) {
        console.log(err)
      notifyError(err?.response?.data?.message || "Failed to update leave policy");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidbarForCompany>
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-box-dark border border-gray-700 rounded-2xl p-6 text-white shadow-xl w-full"
      >
        <h2 className="text-2xl font-bold mb-6">🏖️ Leave Policy Settings</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {["sick", "casual", "personal"].map((type) => (
            <div
              key={type}
              className="bg-box-dark-light border border-gray-600 rounded-xl p-4"
            >
              <p className="text-sm text-gray-400 capitalize">{type} Leave</p>
              <p className="text-xl font-semibold">{leavePolicy[type]}</p>
            </div>
          ))}
        </div>

        <button
          onClick={() => setOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md text-sm"
        >
          Edit Leave Limits
        </button>

        {/* Edit Modal */}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="bg-[#1f1f1f] border border-gray-700 text-white">
            <DialogHeader className="bg-box-dark">
              <DialogTitle className="text-blue-400">Edit Leave Policy</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              {["sick", "casual", "personal"].map((type) => (
                <input
                  key={type}
                  type="number"
                  placeholder={`${type.charAt(0).toUpperCase() + type.slice(1)} Leave`}
                  value={form[type]}
                  onChange={(e) =>
                    setForm({ ...form, [type]: parseInt(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md"
                />
              ))}
            </div>

            <div className="mt-6 space-y-3">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md"
              >
                {loading ? "Updating..." : "Update"}
              </button>
              <button
                onClick={() => setOpen(false)}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 rounded-md"
              >
                Cancel
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>
    </SidbarForCompany>
  );
};

export default EditLeavePolicy;
