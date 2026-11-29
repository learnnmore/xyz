import React, { useState, useEffect } from "react";
import { Button } from "@ui/Button";
import { CheckCircle, XCircle } from "lucide-react";
import axiosInstanceManager from "@ui/reusable/axiosInstanceManager";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";

const documents = [
  {
    name: "Signed Offer Letter",
    status: "uploaded",
    link: "/path/to/offerletter.pdf",
  },
  { name: "Certificates", status: "missing", link: "#" },
  { name: "Resume", status: "uploaded", link: "/path/to/resume.pdf" },
  {
    name: "Government ID",
    status: "uploaded",
    link: "/path/to/government-id.pdf",
  },
];

const Stepper = () => {
  const steps = [
    "Job & Payroll Info",
    "Form Status",
    "Verify Details",
    "Send Verification Mail",
    "Finalize Payroll",
  ];

  const [currentStep, setCurrentStep] = useState(1); // starts at step 0
  const [employeeStatus, setEmployeeStatus] = useState("pending"); // "pending" or "completed"

  let [onboardingId, setOnboardingId] = useState("");

  const [formData2, setFormData2] = useState({
    name: "",
    employeeId: "",
    designation: "",
    department: "",
    joiningDate: "",
    workLocation: "",
    email: "",
  });

  const [formData4, setFormData4] = useState({
    subject: "Welcome to  codexus - Your Onboarding is Complete!",
    employeeId: "",
    fullName: "",
    role: "",
    managerName: "",
    department: "",
    workLocation: "",
    workEmail: "",
  });

  const generateEmployeeId = async () => {
    try {
      const { data } = await axiosInstance.get("/company/generate-id");

      if (data.success) {
        const generatedId = data.id;

        setFormData2((prev) => ({
          ...prev,
          employeeId: generatedId,
        }));
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      console.error(message);
      notifyError(message);
    }
  };

  const [isFormComplete, setIsFormComplete] = useState(true);

  const handleChange2 = (e) => {
    setFormData2({ ...formData2, [e.target.name]: e.target.value });
  };

  const handleSendEmail = () => {
    // Your email send logic goes here
    notifySuccess(
      `Welcome email sent to ${formData2.fullName} (${formData2.workEmail})`
    );
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleSecond = async () => {
    try {
      const res = await axiosInstanceManager.post(
        "manager/onboarding/step1",
        { jobInfo: formData2 },
        { withCredentials: true }
      );

      if (res.status === 201) {
        notifySuccess(res.data.message);
        handleNext();
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const [formData3, setFormData3] = useState({
    salary: "",
    bankAccount: "",
    taxInfo: "",
    healthPlan: "",
    retirementPlan: "",
    otherBenefits: "",
    taxConfirmed: false,
  });

  const [canSubmit2, setCanSubmit2] = useState(false);

  const handleChange3 = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData3({
      ...formData3,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="max-w-5xl mx-auto bg-sidebar-dark text-white p-8 rounded-2xl shadow-lg mt-12 border border-gray-700">
            <form className="space-y-6 max-w-xl mx-auto">
              <h3 className="text-2xl font-bold text-blue-300 mb-4">
                Personal Info (HR Input Form)
              </h3>

              <input
                type="text"
                name="name"
                placeholder="Enter full legal name"
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-[#2a2a2a] border border-gray-600 px-4 py-2 rounded text-white placeholder-gray-400"
              />

              <input
                type="email"
                name="email"
                placeholder="Enter company/personal email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-[#2a2a2a] border border-gray-600 px-4 py-2 rounded text-white placeholder-gray-400"
              />

              <input
                type="text"
                name="phoneNumber"
                placeholder="Enter phone number"
                value={formData.phoneNumber}
                onChange={handleChange}
                className="w-full bg-[#2a2a2a] border border-gray-600 px-4 py-2 rounded text-white placeholder-gray-400"
              />

              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                className="w-full bg-[#2a2a2a] border border-gray-600 px-4 py-2 rounded text-white"
              />

              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full bg-[#2a2a2a] border border-gray-600 px-4 py-2 rounded text-white"
              >
                <option value="">Choose Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>

              <select
                name="maritalStatus"
                value={formData.maritalStatus}
                onChange={handleChange}
                className="w-full bg-[#2a2a2a] border border-gray-600 px-4 py-2 rounded text-white"
              >
                <option value="">Choose Marital Status</option>
                <option value="single">Single</option>
                <option value="married">Married</option>
              </select>

              <button
                type="button"
                onClick={handleFirst}
                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition duration-300"
              >
                Submit Info
              </button>
            </form>
          </div>
        );

      case 1:
        return (
          <div className="max-w-5xl mx-auto bg-sidebar-dark text-white sm:p-8 rounded-2xl shadow-lg -mt-4 ">
            <form className="space-y-6 max-w-xl mx-auto">
              <h3 className="text-2xl font-bold text-blue-300 mb-4">
                Job & Payroll Info
              </h3>

              {/* Employee ID with Generate button */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Employee ID
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="employeeId"
                    placeholder="Employee ID"
                    value={formData2.employeeId}
                    onChange={handleChange2}
                    className="w-full bg-box-dark border border-gray-600 px-4 py-2 pr-20 rounded text-white placeholder-gray-400"
                  />
                  <button
                    type="button"
                    onClick={generateEmployeeId}
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer border-0 outline-none bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                  >
                    Generate
                  </button>
                </div>
              </div>

              {/* Other Fields */}
              {[
                {
                  label: "Employee Name",
                  name: "name",
                  type: "text",
                  value: formData2.name,
                },
                {
                  label: "Employee Email",
                  name: "email",
                  type: "email",
                  value: formData2.email,
                },
                {
                  label: "Designation / Role",
                  name: "designation",
                  type: "text",
                  value: formData2.designation,
                },
                {
                  label: "Department",
                  name: "department",
                  type: "text",
                  value: formData2.department,
                },
                {
                  label: "Joining Date",
                  name: "joiningDate",
                  type: "date",
                  value: formData2.joiningDate,
                },
                {
                  label: "Work location",
                  name: "workLocation",
                  type: "text",
                  value: formData2.workLocation,
                },
              ].map(({ label, name, type, value }) => (
                <div key={name}>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    {label}
                  </label>
                  <input
                    type={type}
                    name={name}
                    placeholder={label}
                    value={value}
                    onChange={handleChange2}
                    className="w-full bg-box-dark border border-gray-600 px-4 py-2 rounded text-white placeholder-gray-400"
                  />
                </div>
              ))}

              {/* Work Location Dropdown */}
              {/* <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Work Location
                </label>
                <select
                  name="workLocation"
                  value={formData2.workLocation}
                  onChange={handleChange2}
                  className="w-full bg-box-dark border border-gray-600 px-4 py-2 rounded text-white"
                >
                  <option className="bg-gray-800" value="">
                    Select
                  </option>
                  <option className="bg-gray-800" value="Bangalore">
                    Bangalore
                  </option>
                  <option className="bg-gray-800" value="Pune">
                    Pune
                  </option>
                  <option className="bg-gray-800" value="Remote">
                    Remote
                  </option>
                  <option className="bg-gray-800" value="Remote">
                    office
                  </option>
                </select>
              </div> */}

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleSecond}
                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition duration-300"
              >
                Submit Info
              </button>
            </form>
          </div>
        );

      case 2:
        return (
          <div className="max-w-5xl mx-auto bg-sidebar-dark text-white p-8 rounded-2xl shadow-lg mt-12 border border-gray-700">
            <h3 className="text-2xl font-bold text-blue-300 mb-4">
              Form Status
            </h3>

            <p className="mb-4 text-gray-400">
              We've sent the onboarding form to the employee via email. Please
              wait for them to complete it.
            </p>

            <div className="flex items-center gap-3 mb-6">
              <span className="font-medium text-gray-300">Status:</span>
              {employeeStatus === "completed" ? (
                <span className="px-3 py-2 bg-green-800 text-green-200 rounded-full text-sm">
                  Completed by Employee
                </span>
              ) : (
                <span className="px-3 py-2 bg-yellow-800 text-yellow-200 rounded-full text-sm">
                  Pending from Employee
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleNext}
              disabled={employeeStatus !== "completed"}
              className={`w-full py-2 rounded transition duration-300 ${
                employeeStatus === "completed"
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-gray-700 text-gray-400 cursor-not-allowed"
              }`}
            >
              {employeeStatus === "completed"
                ? "Proceed to Next Step"
                : "Waiting for Employee Response"}
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6 h-full  w-full max-w-4xl mx-auto bg-box-dark text-white rounded-2xl shadow-lg border border-gray-700">
      {/* Stepper UI */}

      <div className="hidden lg:block">
        <div className="relative flex items-center justify-between w-full mb-12 px-4">
          {/* Progress Pipe (Behind Circles) */}
          <div className="absolute top-4 left-4 right-4 h-2 bg-gray-700 rounded-full z-0" />

          {/* Progress Fill (Dynamic) */}
          <div
            className="absolute top-4 left-4 h-2 bg-blue-500 rounded-full z-10 transition-all duration-500"
            style={{
              width: `calc((100% - 2rem) * ${
                currentStep / (steps.length - 1)
              })`,
            }}
          />

          {/* Step Circles */}
          {steps.map((step, index) => (
            <div className="flex flex-col items-center z-20" key={index}>
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full border-2 text-sm font-semibold transition-all duration-300 ${
                  index < currentStep
                    ? "bg-blue-600 border-blue-600 text-white"
                    : index === currentStep
                    ? "bg-[#1f1f1f] border-blue-500 text-blue-400"
                    : "bg-[#2a2a2a] border-gray-600 text-gray-500"
                }`}
              >
                {index < currentStep ? "✔" : index + 1}
              </div>
              <p className="text-xs text-center mt-2 w-24 text-gray-300">
                {step}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Step Form */}
      {renderStepContent()}

      {/* Navigation Buttons */}
      <div className="flex justify-center mt-10 gap-4">
        {currentStep > 1 && (
          <button
            onClick={handlePrevious}
            className="px-4 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600 transition duration-300"
          >
            Previous
          </button>
        )}
        {currentStep < steps.length - 3 && currentStep !== -1 && (
          <button
            onClick={handleNext}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition duration-300"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
};

export default Stepper;
