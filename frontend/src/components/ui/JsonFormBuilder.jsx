import { useEffect, useState } from "react";
import Select from "react-select";
import axiosInstanceManager from "./reusable/axiosInstanceManager";
import { notifyError, notifySuccess } from "@ui/reusable/toast";
import { customSelectClassNames } from "../../utils/reactSelectStyles";

const PayrollFormBuilder = () => {
  const [countries, setCountries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [schema, setSchema] = useState(null);
  const [formData, setFormData] = useState({});
  const [customFields, setCustomFields] = useState([]);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await axiosInstanceManager.get("/country/all-country");
        const formattedCountries = res.data.countryData.map((country) => ({
          label: `${country.flag} ${country.name}`,
          value: country.name,
        }));
        setCountries(formattedCountries);
      } catch (err) {}
    };
    fetchCountries();
  }, []);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await axiosInstanceManager.get("/manager/get-all-employee");

        const formattedEmployees = res.data.employees.map((emp) => ({
          label: emp.name,
          value: emp.id,
        }));
        setEmployees(formattedEmployees);
      } catch (err) {
        notifyError("Error fetching employees");
      }
    };
    fetchEmployees();
  }, []);

  const handleCountryChange = async (selectedOption) => {
    setSelectedCountry(selectedOption);
    setSchema(null);
    setFormData({});
    setCustomFields([]);
    setSelectedEmployee(null);
    if (!selectedOption) return;

    try {
      const res = await axiosInstanceManager.get(
        `/country/payroll-structure/${selectedOption.value}`
      );
      setSchema(res.data.data);
    } catch (err) {
      notifyError("Schema not found for this country");
      setSchema(null);
    }
  };

  const handleEmployeeChange = (selectedOption) => {
    setSelectedEmployee(selectedOption);
    setFormData({});
    setCustomFields([]);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddCustomField = () => {
    setCustomFields([
      ...customFields,
      { key: "", type: "text", required: false },
    ]);
  };

  const handleCustomFieldChange = (index, field, value) => {
    const updatedFields = [...customFields];
    updatedFields[index][field] = value;
    if (field === "key") {
      updatedFields[index].label = generateLabelFromKey(value);
    }
    setCustomFields(updatedFields);
  };

  const generateLabelFromKey = (key) => {
    if (!key) return "";
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedEmployee) {
      alert("Please select an employee first");
      return;
    }

    const convertNumericValues = (obj) => {
      const result = {};
      for (let key in obj) {
        const value = obj[key];
        result[key] = isNaN(value) ? value : Number(value);
      }
      return result;
    };

    const customData = Object.fromEntries(
      customFields
        .filter((field) => field.key.trim() !== "")
        .map((field) => [field.key, formData[field.key] || ""])
    );

    const allFields = {
      employeeId: selectedEmployee.value,
      country: selectedCountry.value,
      data: convertNumericValues({
        ...formData,
        ...customData,
      }),
    };

    try {
      const { data } = await axiosInstanceManager.post(
        "/country/create-payroll",
        allFields
      );

      if (data.success) {
        notifySuccess(data.message);
        setFormData({});
        setCustomFields([]);
        setSelectedCountry(null);
        setSelectedEmployee(null);
        setSchema(null);
      } else {
        notifyError(data.message);
      }
    } catch (error) {
      notifyError(error?.response?.data?.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-sidebar-dark shadow-xl rounded-xl">
      <h2 className="text-2xl font-bold mb-6">Payroll Input Form</h2>

      <label className="block mb-2 text-gray-600 font-medium">
        Select Country
      </label>
      <Select
        options={countries}
        value={selectedCountry}
        onChange={handleCountryChange}
        placeholder="Search for a country..."
        isClearable
        classNames={customSelectClassNames}
        styles={{
          control: () => ({}),
          menu: () => ({}),
          option: () => ({}),
          multiValue: () => ({}),
          multiValueLabel: () => ({}),
          multiValueRemove: () => ({}),
          input: (base) => ({ ...base, color: "white" }),
          placeholder: (base) => ({ ...base, color: "#9ca3af" }), // Tailwind: text-gray-400
          singleValue: (base) => ({ ...base, color: "white" }),
        }}
      />

      {selectedCountry && (
        <>
          <label className="block mb-2 text-gray-600 font-medium">
            Select Employee
          </label>
          <Select
            options={employees}
            onChange={handleEmployeeChange}
            value={selectedEmployee}
            placeholder="Search for an employee..."
            className="mb-6"
            classNames={customSelectClassNames}
            styles={{
              control: () => ({}),
              menu: () => ({}),
              option: () => ({}),
              multiValue: () => ({}),
              multiValueLabel: () => ({}),
              multiValueRemove: () => ({}),
              input: (base) => ({ ...base, color: "white" }),
              placeholder: (base) => ({ ...base, color: "#9ca3af" }), // Tailwind gray-400
              singleValue: (base) => ({ ...base, color: "white" }),
            }}
          />
        </>
      )}

      {schema && selectedEmployee && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <h3 className="text-xl font-semibold text-blue-600 mb-4">
            {schema.schemaName}
          </h3>

          {schema.fields.map((field) => (
            <div key={field.key}>
              <label className="block text-md text-gray-500 mb-1">
                {field.label}
              </label>
              <input
                type={field.type}
                name={field.key}
                required={field.required}
                value={formData[field.key] || ""}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded"
              />
            </div>
          ))}

          {customFields.map((field, index) => (
            <div key={index} className="border border-gray-200 p-3 rounded">
              <div className="grid grid-cols-2 gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Field Label (auto)"
                  value={field.label}
                  readOnly
                  className="p-2 border rounded bg-gray-900"
                />
                <input
                  type="text"
                  placeholder="Field Key"
                  value={field.key}
                  onChange={(e) =>
                    handleCustomFieldChange(index, "key", e.target.value)
                  }
                  className="p-2 border rounded"
                />
              </div>
              <input
                type={field.type}
                name={field.key}
                placeholder="Enter value"
                value={formData[field.key] || ""}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={handleAddCustomField}
            className="bg-gray-600 hover:bg-gray-700 hover:cursor-pointer text-gray-300 px-3 py-1 rounded"
          >
            + Add Field
          </button>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow block mt-4"
          >
            Submit Payroll Data
          </button>
        </form>
      )}
    </div>
  );
};

export default PayrollFormBuilder;
