import { useState } from "react";

import { MdOutlineClose } from "react-icons/md";

const SubscriptionModal = ({ plan, isEditing, onClose, onSave, onDelete }) => {
  const [formData, setFormData] = useState({
    name: plan.name || "",
    price: plan.price || "",
    billingCycle: plan.billingCycle || "monthly",
    features: plan.features || [],
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFeatureChange = (e, index) => {
    const updatedFeatures = [...formData.features];
    updatedFeatures[index] = e.target.value;
    setFormData({ ...formData, features: updatedFeatures });
  };

  const handleAddFeature = () => {
    setFormData({ ...formData, features: [...formData.features, ""] });
  };

  const handleRemoveFeature = (index) => {
    const updatedFeatures = formData.features.filter((_, i) => i !== index);
    setFormData({ ...formData, features: updatedFeatures });
  };

  const handleSubmit = () => {
    const updatedPlan = { ...plan, ...formData };
    onSave(updatedPlan);
    onClose();
  };

  const handleDelete = () => {
    onDelete(plan.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-opacity-40 backdrop-blur-sm">
      <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-md relative bg-box-dark">
        <button
          className="absolute top-2 right-3 text-2xl font-bold text-gray-500 hover:text-gray-800"
          onClick={onClose}
        >
          &times;
        </button>

        <h2 className="text-xl font-semibold mb-4">
          {isEditing ? "Edit Subscription Plan" : "Add Subscription Plan"}
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full p-2 border rounded focus:outline-none focus:ring focus:border-blue-300"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Price ($)</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              className="w-full p-2 border rounded focus:outline-none focus:ring focus:border-blue-300"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Billing Cycle</label>
            <select
              name="billingCycle"
              value={formData.billingCycle}
              onChange={handleChange}
              className="w-full p-2 border rounded"
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>

          {/* Feature List Section */}
          <div>
            <label className="block text-sm font-medium">Features</label>
            {formData.features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-2 mb-2">
                <input
                  type="text"
                  value={feature}
                  onChange={(e) => handleFeatureChange(e, index)}
                  className="w-full p-2 border rounded focus:outline-none focus:ring focus:border-blue-300"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveFeature(index)}
                  className="text hover:text-red-600"
                >
                  <MdOutlineClose></MdOutlineClose>
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={handleAddFeature}
              className="text-blue-600 hover:text-blue-700"
            >
              + Add Feature
            </button>
          </div>
        </div>

        <div className="mt-6 flex justify-between">
          <button
            onClick={handleSubmit}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {isEditing ? "Save Changes" : "Add Plan"}
          </button>

          {isEditing && (
            <button
              onClick={handleDelete}
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionModal;
