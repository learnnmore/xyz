import { useState } from "react";
import { HiOutlineX } from "react-icons/hi";

const AddCompanyModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: "",
    logo: "",
    isActive: true,
    managerCount: 0,
    employeeCount: 0,
    departmentCount: 0,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      id: Date.now(),
      createdDate: new Date().toISOString(),
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      {" "}
      <div className="bg-page rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-fadeIn text-white fluffy-border">
        <div className="p-6 border-b border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-bold">Add New Company</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <HiOutlineX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Company Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Logo URL
              </label>
              <input
                type="text"
                name="logo"
                value={formData.logo}
                onChange={handleChange}
                className="input w-full"
                placeholder="https://example.com/logo.png"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="h-5 w-5 rounded border-gray-600 text-secondary focus:ring-secondary"
              />
              <label
                htmlFor="isActive"
                className="ml-2 text-sm font-medium text-gray-400"
              >
                Active Company
              </label>
            </div>
          </div>

          <div className="border-t border-gray-700 pt-6 mb-6">
            <h3 className="text-md font-medium mb-4">
              Initial Company Structure
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Managers
                </label>
                <input
                  type="number"
                  name="managerCount"
                  value={formData.managerCount}
                  onChange={handleChange}
                  min="0"
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Employees
                </label>
                <input
                  type="number"
                  name="employeeCount"
                  value={formData.employeeCount}
                  onChange={handleChange}
                  min="0"
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Departments
                </label>
                <input
                  type="number"
                  name="departmentCount"
                  value={formData.departmentCount}
                  onChange={handleChange}
                  min="0"
                  className="input w-full"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn bg-gray-700 hover:bg-gray-600 text-white"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Company
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCompanyModal;
