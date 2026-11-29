import React, { useState, useEffect } from "react";
import { PlusCircle } from "lucide-react";
import axiosInstance from "../../../../components/ui/reusable/axiosInstance";
import { notifySuccess } from "../../../../components/ui/reusable/toast";

const initialState = {
  name: "",
  description: "",
  priceMonthly: "",
  priceYearly: "",
  userLimit: "",
  modulesIncluded: [],
  status: "Active",
  trialAvailable: false,
  trialDays: 30,
};

const defaultModules = [
  { moduleName: "Attendance", enabled: false },
  { moduleName: "Payroll", enabled: false },
  { moduleName: "Leave Tracker", enabled: false },
  { moduleName: "Time Tracker", enabled: false },
  { moduleName: "HR Letters", enabled: false },
  { moduleName: "Live Location", enabled: false },
  { moduleName: "Chat bot", enabled: false },
];

const PlanModal = ({ isOpen, onClose, onSave, existingPlan }) => {
  const [form, setForm] = useState(initialState);
  const [moduleOptions, setModuleOptions] = useState(defaultModules);
  const [newModuleName, setNewModuleName] = useState("");
  const [showInput, setShowInput] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (existingPlan && typeof existingPlan === "string") {
      setLoading(true);
      axiosInstance
        .get(`/plan/get-plan/${existingPlan}`, { withCredentials: true })
        .then((res) => {
          const plan = res.data.data;

          setForm({
            name: plan.planName || "",
            description: plan.planDescription || "",
            priceMonthly: plan.monthlyPrice ? plan.monthlyPrice.toString() : "",
            priceYearly: plan.yearlyPrice ? plan.yearlyPrice.toString() : "",
            userLimit: plan.userLimit ? plan.userLimit.toString() : "",
            modulesIncluded: plan.modulesIncluded || [],
            status: plan.status ? capitalizeFirstLetter(plan.status) : "Active",
            trialAvailable: plan.trialAvailable || false,
            trialDays: plan.trialDays ? plan.trialDays : 30,
          });

          setModuleOptions((prevModules) =>
            prevModules.map((mod) => ({
              moduleName: mod.moduleName,
              enabled: plan.modulesIncluded.some(
                (includedMod) =>
                  includedMod.moduleName === mod.moduleName &&
                  includedMod.enabled
              ),
            }))
          );
        })
        .catch((err) => {
          console.error("Failed to fetch plan details", err);
          setForm(initialState);
          setModuleOptions(defaultModules);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setForm(initialState);
      setModuleOptions(defaultModules);
    }
  }, [existingPlan]);

  const capitalizeFirstLetter = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleModule = (moduleName) => {
    setModuleOptions((prev) =>
      prev.map((mod) =>
        mod.moduleName === moduleName ? { ...mod, enabled: !mod.enabled } : mod
      )
    );
  };

  const addNewModule = () => {
    const trimmedName = newModuleName.trim();
    if (
      trimmedName &&
      !moduleOptions.some(
        (mod) => mod.moduleName.toLowerCase() === trimmedName.toLowerCase()
      )
    ) {
      const newMod = { moduleName: trimmedName, enabled: true };
      setModuleOptions((prev) => [...prev, newMod]);
      setForm((prev) => ({
        ...prev,
        modulesIncluded: [...prev.modulesIncluded, newMod],
      }));
      setNewModuleName("");
      setShowInput(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const enabledModules = moduleOptions.filter((mod) => mod.enabled);

    const payload = {
      planName: form.name,
      planDescription: form.description,
      monthlyPrice: Number(form.priceMonthly),
      yearlyPrice: Number(form.priceYearly),
      userLimit: Number(form.userLimit),
      modulesIncluded: enabledModules,
      status: form.status.toLowerCase(),
      trialAvailable: form.trialAvailable,
      trialDays: Number(form.trialDays),
    };

    try {
      let response;

      if (existingPlan && typeof existingPlan === "string") {
        response = await axiosInstance.put(
          `/plan/update-plan/${existingPlan}`,
          payload,
          {
            withCredentials: true,
          }
        );
      } else {
        response = await axiosInstance.post(`/plan/create-plan`, payload, {
          withCredentials: true,
        });
      }

      if (response.data.success) {
        notifySuccess(response.data.message);
        setForm(initialState);
        setModuleOptions(defaultModules);
        if (onSave) onSave(response.data);
        if (onClose) onClose();
      }
    } catch (error) {
      const message = error?.response?.data?.message || "Something went wrong";
      console.error(message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-box-dark h-screen max-w-2xl p-6 rounded shadow-lg relative overflow-y-auto">
        <h2 className="text-xl font-semibold mb-4">
          {existingPlan ? "Edit Plan" : "Create Plan"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium">Plan Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
              required
            />
          </div>

          <div>
            <label className="block font-medium">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-medium">Monthly Price</label>
              <input
                type="number"
                name="priceMonthly"
                value={form.priceMonthly}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />
            </div>
            <div>
              <label className="block font-medium">Yearly Price</label>
              <input
                type="number"
                name="priceYearly"
                value={form.priceYearly}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium">User Limit</label>
            <input
              type="number"
              name="userLimit"
              value={form.userLimit}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
              placeholder="e.g., 50"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Modules Included</label>

            <div className="grid grid-cols-2 gap-2">
              {moduleOptions.map(({ moduleName, enabled }) => (
                <label key={moduleName} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => toggleModule(moduleName)}
                  />
                  <span>{moduleName}</span>
                </label>
              ))}
            </div>

            {showInput ? (
              <div className="flex items-center space-x-2 mt-2">
                <input
                  type="text"
                  value={newModuleName}
                  onChange={(e) => setNewModuleName(e.target.value)}
                  placeholder="Enter module name"
                  className="border px-2 py-1 rounded"
                />
                <button
                  type="button"
                  onClick={addNewModule}
                  className="bg-blue-600 text-white px-3 py-1 rounded"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowInput(false)}
                  className="text-red-500 px-2"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowInput(true)}
                className="flex items-center space-x-1 mt-3 text-blue-600 hover:underline"
              >
                <PlusCircle size={16} />
                <span>Add a field</span>
              </button>
            )}
          </div>

          <div className="mt-4">
            <label className="inline-flex items-center space-x-2">
              <input
                type="checkbox"
                name="trialAvailable"
                checked={form.trialAvailable || false}
                onChange={(e) =>
                  handleChange({
                    target: {
                      name: "trialAvailable",
                      value: e.target.checked,
                    },
                  })
                }
                className="form-checkbox"
              />
              <span className="font-medium">Enable 1 Month Free Trial</span>
            </label>
          </div>

          {form.trialAvailable && (
            <div>
              <label className="block font-medium">Trial Days</label>
              <input
                type="number"
                name="trialDays"
                min={1}
                max={31}
                value={form.trialDays || 30}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />
            </div>
          )}

          <div>
            <label className="block font-medium">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Save & Publish
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PlanModal;
